// 🎼 책 악보 곡 그리기 (v497, 2027-01-02 · 아버님 「이거까지 해서 음악 학습자료 만들어줘」 체르니)
//
// 조표·음자리표 바꿈·꼬리 묶음·두 성부·꾸밈음·스타카토·악센트·마디 안 8va가 있는 곡(piano.readSong의 eng — 원고에 key가 있는 곡)만 여기서 그린다.
// key가 없는 옛 곡은 pianoview.drawSheet 그대로 — 모양이 바뀌지 않는다.
//
//   layoutSheet(song, perf, names) — 자리 셈만(순수 · 캔버스 없음) · 단위는 오선 한 칸(s) · 판마다·계이름 손마다 한 번
//   drawBook(ctx, L, o)            — 그 자리를 캔버스에 · 매 화면
//
// 가로 자리는 시간에 비례하되(짧은 음도 머리가 안 겹치게 곡마다 폭을 정함) 임시표·꾸밈음·음자리표·마디 줄이 들어갈 자리가 모자란 곳만 벌린다.
// 세로는 그 곡에서 실제로 차지하는 만큼(덧줄·손가락 번호·8va)을 재서 두 오선 사이와 위아래를 정한다.
import { shownDur, tripletGroups, solOf, keyAcc, barNum, timeSig } from './piano.js';

/** 음자리표의 맨 아랫줄 음(흰건반 차례) — G: 미4 · F: 솔2 */
const BASE = { G: 30, F: 18 };
/** 조표 자리(맨 아랫줄에서 몇 계단 위) — 파 도 솔 레 라 미 시 / 시 미 라 레 솔 도 파 · F는 두 계단 아래 */
const KEY_SHARP = [8, 5, 9, 6, 3, 7, 4];
const KEY_FLAT = [4, 7, 3, 6, 2, 5, 1];
const EPS = 1e-6;
const BIN = 0.5; // 차지한 높이를 재는 칸(s)
const INK = '#2a2f3c';
const LINE = '#3a3f4b';

/** 꼬리 수 — 8분 1 · 16분 2 · 32분 3 (보이는 길이로 · 점음표는 본음대로) */
export function tails(dur) {
  const d = shownDur(dur);
  return d <= 0.1875 + EPS ? 3 : d <= 0.375 + EPS ? 2 : d <= 0.75 + EPS ? 1 : 0;
}
/** 점을 찍는 길이인가 — 점16분 · 점8분 · 점4분 · 점2분 · 점온 */
export function dotted(dur) {
  return [0.375, 0.75, 1.5, 3, 6].some((v) => Math.abs(dur - v) < EPS);
}

/** 그 손의 음자리표 — 원고 차례 src 마디의 at박 (clefs는 마디·박 차례대로 정렬돼 있다) */
export function clefAt(song, hand, src, at) {
  const num = barNum(song, src);
  let c = hand === 'R' ? 'G' : 'F';
  for (const x of song.clefs || []) {
    if (x.hand !== hand) continue;
    if (x.bar < num || (x.bar === num && x.at <= at + EPS)) c = x.clef;
    else if (x.bar > num) break;
  }
  return c;
}

/** 한 보표의 위·아래로 얼마나 찼는지 (s 단위 · 위는 맨 윗줄 위로 · 아래는 맨 아랫줄 아래로) */
function skyline(width) {
  const n = Math.ceil(width / BIN) + 40;
  const up = new Float32Array(n);
  const down = new Float32Array(n);
  const idx = (x) => Math.max(0, Math.min(n - 1, Math.floor(x / BIN) + 20));
  return {
    up, down,
    add(x0, x1, y0, y1) {
      const a = idx(x0);
      const b = idx(x1);
      for (let i = a; i <= b; i += 1) {
        if (-y0 > up[i]) up[i] = -y0;
        if (y1 - 4 > down[i]) down[i] = y1 - 4;
      }
    },
    above(x0, x1) { let m = 0; for (let i = idx(x0); i <= idx(x1); i += 1) m = Math.max(m, up[i]); return m; },
    below(x0, x1) { let m = 0; for (let i = idx(x0); i <= idx(x1); i += 1) m = Math.max(m, down[i]); return m; },
  };
}

/**
 * 책 악보 곡의 자리 셈 (순수)
 * @param names 계이름을 쓸 손 — 'R'·'L'·'B' · ''이면 안 씀
 * @returns 단위는 모두 오선 한 칸 · y는 그 보표 맨 윗줄이 0, 맨 아랫줄이 4
 */
export function layoutSheet(song, perf, names = '') {
  const real = perf.heads.filter((h) => !h.grace);
  const short = Math.min(1, ...real.filter((h) => !h.rest).map((h) => h.dur));
  const ppb = Math.max(5.4, 2.1 / short);

  // ① 머리마다 보표·음자리표·오선 자리
  const items = perf.heads.map((h) => {
    const at = h.t - perf.bars[h.bi].at;
    const clef = clefAt(song, h.staff, h.src, at);
    const mid = BASE[clef] + 4;
    return { h, clef, mid, notes: h.notes.map((n) => ({ n, y: 4 - (n.d - BASE[clef]) / 2, dx: 0, acc: null, ax: 0, skip: false })) };
  });
  const byHead = new Map(items.map((it) => [it.h, it]));

  // ② 임시표 — 보표·마디마다 조표에서 시작해 앞에 나온 표를 따라간다 · n(show)이면 꼭 · 붙임줄로 이어진 머리는 안 그림
  for (const staff of ['R', 'L']) {
    let bi = -1;
    let st = new Map();
    for (const it of items) {
      if (it.h.staff !== staff || it.h.rest) continue;
      if (it.h.bi !== bi) { bi = it.h.bi; st = new Map(); }
      for (const q of it.notes) {
        const cur = st.has(q.n.d) ? st.get(q.n.d) : keyAcc(song.key, q.n.li);
        if (!it.h.tied && (q.n.acc !== cur || q.n.show)) q.acc = q.n.acc;
        st.set(q.n.d, q.n.acc);
      }
    }
  }

  // ③ 기둥 방향 — 표시(u·v) > 두 성부(첫째 위·둘째 아래) > 왼손이 올라와 있는 동안의 오른손은 위 · 올라온 왼손은 아래 > 묶음에서 가운데 줄과 가장 먼 음
  const voiceTwo = items.filter((it) => it.h.v === 2);
  const overlap = (a, b) => a.t < b.t + b.dur - EPS && b.t < a.t + a.dur - EPS;
  const groups = new Map();
  for (const it of items) {
    if (it.h.grace || it.h.rest) continue;
    const k = it.h.beam ? `${it.h.hand}${it.h.v}:${it.h.bi}:${it.h.beam}` : `one:${items.indexOf(it)}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(it);
  }
  // 왼손이 위 보표로 건너간 동안 — 이어진 x 머리를 한 구간으로
  const cross = [];
  for (const it of items) {
    if (!it.h.x) continue;
    const l = cross[cross.length - 1];
    if (l && it.h.t - l.to < 0.01) l.to = it.h.t + it.h.dur; else cross.push({ from: it.h.t, to: it.h.t + it.h.dur });
  }
  const two = new Map(); // 머리 → 다른 성부와 겹치나
  for (const it of items) two.set(it, it.h.v === 2 ? true : voiceTwo.some((o) => o.h.hand === it.h.hand && o.h.bi === it.h.bi && overlap(o.h, it.h)));
  // 두 성부가 첫 머리를 같이 쓰는 묶음 — 기둥만 둘이지 한 성부처럼 읽힌다(점은 머리 쪽)
  const same = new Set();
  for (const g of groups.values()) {
    if (g.some((a) => items.some((b) => b.h.v !== a.h.v && !b.h.rest && !b.h.grace && b.h.hand === a.h.hand && Math.abs(b.h.t - a.h.t) < EPS && a.notes.some((p) => b.notes.some((q) => q.n.d === p.n.d))))) for (const a of g) same.add(a);
  }
  const crossBars = new Set(items.filter((it) => it.h.x).map((it) => it.h.bi));
  for (const g of groups.values()) {
    const f = g.find((it) => it.h.up);
    let dir = 0;
    if (f) dir = f.h.up;
    else if (g[0].h.v === 2) dir = -1;
    else if (g.some((it) => two.get(it))) dir = 1;
    else if (g.some((it) => it.h.x)) dir = -1;
    else if (g[0].h.hand === 'R' && cross.some((c) => g[0].h.t > c.from - EPS && g[0].h.t < c.to - EPS)) dir = 1;
    else {
      let lo = 0;
      let hi = 0;
      for (const it of g) for (const q of it.notes) { lo = Math.min(lo, q.n.d - it.mid); hi = Math.max(hi, q.n.d - it.mid); }
      dir = -lo > hi ? 1 : -1;
    }
    for (const it of g) it.dir = dir;
  }

  // ④ 화음 안 2도는 하나를 옆으로 · 두 성부가 같은 머리를 쓰면 빈 머리(긴 음)만 그린다
  const sameT = new Map();
  for (const it of items) {
    if (it.h.rest || it.h.grace) continue;
    const order = it.dir > 0 ? it.notes : it.notes.slice().reverse();
    for (let i = 1; i < order.length; i += 1) if (Math.abs(order[i].n.d - order[i - 1].n.d) === 1 && !order[i - 1].dx) order[i].dx = it.dir * 1.22;
    const k = `${it.h.staff}:${it.h.t.toFixed(4)}`;
    if (!sameT.has(k)) sameT.set(k, []);
    sameT.get(k).push(it);
  }
  for (const list of sameT.values()) {
    for (const a of list) for (const b of list) {
      if (a === b || a.h.v !== 1 || b.h.v !== 2) continue;
      for (const p of a.notes) for (const q of b.notes) {
        if (p.n.d === q.n.d) { if (shownDur(a.h.dur) >= 2 && shownDur(b.h.dur) < 2) q.skip = true; else if (shownDur(b.h.dur) >= 2 && shownDur(a.h.dur) < 2) p.skip = true; } else if (Math.abs(p.n.d - q.n.d) === 1 && !b.shift) b.shift = 1.25; // 두 성부가 2도면 둘째를 오른쪽으로
      }
    }
    // 임시표 세로 줄 — 위에서부터, 세 칸 안에 붙으면 왼쪽 줄로
    const cols = [];
    const accs = list.flatMap((it) => it.notes.filter((q) => q.acc != null).map((q) => ({ it, q }))).sort((a, b) => a.q.y - b.q.y);
    const left = Math.min(0, ...list.flatMap((it) => it.notes.map((q) => q.dx)));
    for (const { it, q } of accs) {
      let c = cols.findIndex((y) => q.y - y >= 2.8);
      if (c < 0) { c = cols.length; cols.push(q.y); } else cols[c] = q.y;
      q.ax = left - 1.3 - c * 1.02;
      for (const o of list) o.accW = Math.max(o.accW || 0, -q.ax + 0.5);
      it.hasAcc = true;
    }
  }

  // ⑤ 음자리표가 바뀌는 자리 — 차례(되돌이)대로 견준다
  const marks = [];
  for (const hand of ['R', 'L']) {
    let cur = null;
    perf.bars.forEach((b, bi) => {
      const num = barNum(song, b.src);
      const c0 = clefAt(song, hand, b.src, 0);
      if (bi && c0 !== cur) marks.push({ t: b.at, hand, clef: c0, start: true });
      if (!bi) marks.push({ t: -Infinity, hand, clef: c0, first: true });
      cur = c0;
      for (const x of song.clefs || []) if (x.hand === hand && x.bar === num && x.at > 0 && x.clef !== cur) { marks.push({ t: b.at + x.at, hand, clef: x.clef, start: false }); cur = x.clef; }
    });
  }

  // ⑥ 가로 — 치는 때마다 왼쪽·오른쪽에 드는 자리를 재고, 시간 폭이 모자라면 벌린다
  const ext = new Map(); // t → { l, r }
  const at = (t) => { const k = t.toFixed(4); if (!ext.has(k)) ext.set(k, { t, l: 0.66, r: 0.66, bar: 0 }); return ext.get(k); };
  for (const it of items) {
    const e = at(it.h.t);
    if (it.h.grace) { e.g = Math.max(e.g || 0, 0.5 + graceX(it, items)); continue; }
    if (it.h.rest) { e.r = Math.max(e.r, 0.9); continue; }
    const dl = Math.min(0, ...it.notes.map((q) => q.dx));
    const dr = Math.max(0, ...it.notes.map((q) => q.dx)) + (it.shift || 0);
    e.l = Math.max(e.l, 0.66 - dl, it.accW || 0);
    e.r = Math.max(e.r, 0.66 + dr + (dotted(it.h.dur) ? 0.75 : 0), !it.h.beam && it.dir > 0 && tails(it.h.dur) ? 1.5 : 0);
  }
  for (const e of ext.values()) if (e.g) e.l += e.g;
  for (const m of marks) if (!m.start && !m.first) { const e = at(m.t); m.off = e.l + 1.15; e.l += 2.3; }
  const reps = song.repeats || [];
  perf.bars.forEach((b, bi) => {
    const e = at(b.at);
    const num = barNum(song, b.src);
    const from = reps.some((r) => r.from === num);
    const prevEnd = bi > 0 && reps.some((r) => r.to === barNum(song, perf.bars[bi - 1].src));
    e.bar = e.l + (from ? 1.5 : 0.75); // 마디 줄은 첫 음 왼쪽 이만큼
    e.l = e.bar + (prevEnd ? 1.15 : 0.3);
    for (const m of marks) if (m.start && Math.abs(m.t - b.at) < EPS) { m.off = e.l + 1.1; m.wide = true; }
    if (marks.some((m) => m.start && Math.abs(m.t - b.at) < EPS)) e.l += 2.2;
  });
  const end = at(perf.end);
  end.l = Math.max(end.l, 1.6);
  const ts = [...ext.values()].sort((a, b) => a.t - b.t);
  let x = 0;
  ts.forEach((e, i) => {
    if (i) x += Math.max(ppb * (e.t - ts[i - 1].t), ts[i - 1].r + e.l + 0.25);
    e.x = x;
  });
  const X = (t) => {
    if (t <= ts[0].t) return ts[0].x + (t - ts[0].t) * Math.min(ppb, 6); // 준비 박은 좁게 — 시작 전에 첫 마디들이 보이게
    const z = ts[ts.length - 1];
    if (t >= z.t) return z.x + (t - z.t) * ppb;
    let a = 0;
    let b = ts.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (ts[m].t <= t + EPS) a = m; else b = m; }
    return ts[a].x + ((t - ts[a].t) / (ts[b].t - ts[a].t)) * (ts[b].x - ts[a].x);
  };
  for (const it of items) it.x = X(it.h.t) + (it.h.grace ? -graceX(it, items) : it.shift || 0);

  // ⑦ 기둥·묶음 — 자리는 그 보표 안 y · 왼손이 두 보표에 걸친 묶음은 꼬리를 아래 보표에
  const sky = { R: skyline(x), L: skyline(x) };
  const beams = [];
  const sx = (it) => it.x + it.dir * 0.6;
  const outer = (it, up) => (up ? Math.min(...it.notes.map((q) => q.y)) : Math.max(...it.notes.map((q) => q.y)));
  for (const g of groups.values()) {
    const up = g[0].dir > 0;
    const sg = up ? -1 : 1; // y로 기둥이 뻗는 쪽
    if (!g[0].h.beam) {
      const it = g[0];
      if (shownDur(it.h.dur) >= 4 - EPS) continue;
      const n = tails(it.h.dur);
      const tip = outer(it, up) + sg * (3.4 + Math.max(0, n - 2) * 0.7);
      it.stem = { x: sx(it), y0: outer(it, !up), y1: up ? Math.min(tip, 2) : Math.max(tip, 2), staff1: it.h.staff, flags: n };
      continue;
    }
    const staffs = new Set(g.map((it) => it.h.staff));
    const staff1 = staffs.size > 1 ? 'L' : g[0].h.staff;
    const base = g.filter((it) => it.h.staff === staff1);
    const lv = g.map((it) => Math.max(1, tails(it.h.dur)));
    const need = [0, 2.8, 3.1, 3.7][Math.max(...lv)];
    const x0 = sx(g[0]);
    const x1 = sx(g[g.length - 1]);
    let rise;
    if (staffs.size > 1) rise = g[g.length - 1].notes[0].n.d > g[0].notes[0].n.d ? -0.5 : 0.5;
    else {
      const ya = outer(g[0], up);
      const yb = outer(g[g.length - 1], up);
      rise = Math.max(-1.1, Math.min(1.1, (yb - ya) * 0.5));
      // 가운데 음이 두 끝보다 꼬리 쪽으로 나와 있으면 눕힌다
      const mid = g.slice(1, -1).map((it) => outer(it, up));
      if (mid.some((y) => (up ? y < Math.min(ya, yb) - EPS : y > Math.max(ya, yb) + EPS))) rise *= 0.35;
    }
    const k = (rise || 0) / Math.max(EPS, x1 - x0);
    let b0 = up ? Infinity : -Infinity;
    for (const it of base) {
      const y = outer(it, up) + sg * need - k * (sx(it) - x0);
      b0 = up ? Math.min(b0, y) : Math.max(b0, y);
    }
    // 덧줄 음의 기둥은 가운데 줄까지
    const far = Math.max(0, rise * sg * -1);
    b0 = up ? Math.min(b0, 2.2 - far) : Math.max(b0, 1.8 + far);
    const yOf = (px) => b0 + k * (px - x0);
    g.forEach((it) => { it.stem = { x: sx(it), y0: outer(it, !up), y1: yOf(sx(it)), staff1, flags: 0 }; });
    const segs = [];
    for (let q = 1; q <= 3; q += 1) {
      for (let i = 0; i < g.length; i += 1) {
        if (lv[i] < q) continue;
        let j = i;
        while (j + 1 < g.length && lv[j + 1] >= q) j += 1;
        let xa = sx(g[i]);
        let xb = sx(g[j]);
        if (i === j) { if (i > 0) xa -= 1; else xb += 1; } // 혼자 짧은 음은 짧은 토막
        const off = -sg * (q - 1) * 0.75;
        segs.push({ xa, xb, ya: yOf(xa) + off, yb: yOf(xb) + off });
        i = j;
      }
    }
    beams.push({ items: g, staff: staff1, up, segs, x0, x1, hand: g[0].h.hand, yOf });
    sky[staff1].add(x0 - 0.1, x1 + 0.1, up ? Math.min(yOf(x0), yOf(x1)) - 0.3 : 2, up ? 2 : Math.max(yOf(x0), yOf(x1)) + 0.3);
  }
  for (const it of items) {
    const s = sky[it.h.staff];
    if (it.h.rest) continue;
    for (const q of it.notes) s.add(it.x + q.dx - 0.7, it.x + q.dx + 0.7, q.y - 0.5, q.y + 0.5);
    for (const q of it.notes) if (q.acc != null) s.add(it.x + q.ax - 0.5, it.x + q.ax + 0.5, q.y - 1.3, q.y + 1.1);
    if (it.stem && it.stem.staff1 === it.h.staff) s.add(it.stem.x - 0.1, it.stem.x + (it.stem.flags && it.dir > 0 ? 1.3 : 0.1), Math.min(it.stem.y0, it.stem.y1), Math.max(it.stem.y0, it.stem.y1));
    if (it.h.grace) s.add(it.x - 0.5, it.x + (it.h.gn === 1 ? 1.1 : 0.6), it.notes[0].y - 2.6, it.notes[0].y + 0.4);
  }
  for (const m of marks) if (!m.first) { m.x = X(m.t) - m.off; sky[m.hand].add(m.x - 1, m.x + 1, -0.9, 4.9); }

  // ⑧ 쉼표 — 두 성부면 첫째는 위로, 둘째는 아래로 비켜서 · 한 마디 내내 쉬면 마디 가운데
  for (const it of items) {
    if (!it.h.rest) continue;
    const b = perf.bars[it.h.bi];
    const other = items.some((o) => o !== it && o.h.hand === it.h.hand && o.h.bi === it.h.bi && o.h.v !== it.h.v && !o.h.rest && overlap(o.h, it.h));
    it.dy = other ? (it.h.v === 1 ? -1.5 : 1.5) : 0;
    if (other) { // 같은 때 치는 다른 성부 머리가 가까우면 더 비켜서
      const ys = items.filter((o) => o.h.v !== it.h.v && !o.h.rest && !o.h.grace && o.h.hand === it.h.hand && Math.abs(o.h.t - it.h.t) < EPS).flatMap((o) => o.notes.map((q) => q.y));
      if (ys.length) it.dy = it.h.v === 1 ? Math.min(it.dy, Math.min(...ys) - 4) : Math.max(it.dy, Math.max(...ys));
    }
    it.whole = Math.abs(it.h.dur - b.len) < EPS;
    if (it.whole) it.x = (X(b.at) + X(b.at + b.len) - at(b.at + b.len).l) / 2;
    sky[it.h.staff].add(it.x - 0.7, it.x + 0.9, 0.6 + it.dy, 3.4 + it.dy);
  }

  // ⑨ 스타카토·악센트·〰 — 머리 쪽(기둥 반대) · 두 성부이거나 왼손이 밑에 올라와 있으면 기둥 쪽
  for (const it of items) {
    const h = it.h;
    if (h.rest || h.grace || !(h.st || h.ac || h.mc || h.pr)) continue;
    const s = sky[h.staff];
    const far = (two.get(it) && !same.has(it)) || (h.hand === 'R' && it.dir > 0 && crossBars.has(h.bi)); // 기둥 쪽으로
    const upSide = far ? it.dir > 0 : it.dir < 0;
    it.marks = [];
    const put = (kind, up, tall) => {
      const wide = kind === 'st' ? 0.3 : 0.75;
      const headY = up ? Math.min(...it.notes.map((q) => q.y)) : Math.max(...it.notes.map((q) => q.y));
      let y;
      if (kind === 'st' && !far) {
        // 점은 머리 바로 옆 칸에(오선 안이어도) — 줄에 걸치지 않게 반 칸 자리로
        y = headY + (up ? -1 : 1);
        if (y > 0 && y < 4 && Math.abs(y - Math.round(y)) < 0.25) y += up ? -0.5 : 0.5;
      } else {
        const a = Math.min(it.x, far && it.stem ? it.stem.x : it.x) - wide; // 기둥 쪽이면 기둥 끝을 넘어서
        const b = Math.max(it.x, far && it.stem ? it.stem.x : it.x) + wide;
        y = up ? -(Math.max(0.15, s.above(a, b)) + tall / 2 + 0.2) : 4 + Math.max(0.15, s.below(a, b)) + tall / 2 + 0.2;
      }
      it.marks.push({ kind, x: it.x, y });
      s.add(it.x - wide, it.x + wide, y - tall / 2, y + tall / 2);
    };
    if (h.st) put('st', upSide, 0.3);
    if (h.pr) put('pr', true, 0.7);
    if (h.ac) put('ac', h.pr ? false : upSide, 0.7);
    if (h.mc) put('mc', true, 1);
  }

  // ⑩ 손가락 번호 — 오른손은 위 · 왼손은 아래(두 성부도 한데 모아) · 높은 음의 번호가 위
  const fingers = [];
  const byT = new Map();
  for (const it of items) {
    const k = it.h.grace ? `g${items.indexOf(it)}` : `${it.h.hand}:${it.h.t.toFixed(4)}`;
    for (const n of it.h.notes) if (n.finger) { if (!byT.has(k)) byT.set(k, []); byT.get(k).push({ it, n }); }
  }
  for (const set of byT.values()) {
    const it = set[0].it;
    const h = it.h;
    const fs = set.sort((a, b) => a.n.d - b.n.d).map((q) => q.n.finger); // 낮은 음부터
    const up = h.hand === 'R';
    const staff = it.stem ? it.stem.staff1 : h.staff;
    const s = sky[staff];
    const size = h.grace ? 0.95 : 1.25;
    const fx = it.stem && staff !== h.staff ? it.stem.x : it.x;
    const list = up ? fs : fs.slice().reverse();
    for (const f of list) {
      const y = up ? -(Math.max(0.1, s.above(fx - 0.35, fx + 0.35)) + size * 0.5 + 0.1) : 4 + Math.max(0.1, s.below(fx - 0.35, fx + 0.35)) + size * 0.5 + 0.1;
      fingers.push({ x: fx, y, text: String(f), size, staff, it });
      s.add(fx - 0.35, fx + 0.35, y - size * 0.45, y + size * 0.45);
    }
  }

  // ⑪ 셋잇단 3 — 책처럼 처음 나온 마디에만(앞 마디에 셋잇단이 없었을 때)
  const threes = [];
  for (const hand of ['R', 'L']) for (const v of [1, 2]) {
    const mine = real.filter((h) => h.hand === hand && h.v === v);
    const gs = tripletGroups(mine);
    const has = new Set(gs.map((g) => g[0].bi));
    for (const g of gs) {
      if (has.has(g[0].bi - 1)) continue;
      const a = byHead.get(g[0]);
      const z = byHead.get(g[g.length - 1]);
      const n = g.map((h) => byHead.get(h)).find((it) => !it.h.rest) || a;
      const up = n.dir > 0;
      const staff = n.stem ? n.stem.staff1 : n.h.staff;
      const cx = (a.x + z.x) / 2;
      const s = sky[staff];
      const y = up ? -(s.above(cx - 0.5, cx + 0.5) + 0.75) : 4 + s.below(cx - 0.5, cx + 0.5) + 0.75;
      threes.push({ x: cx, y, staff, hand, h: g[g.length - 1] });
      s.add(cx - 0.5, cx + 0.5, y - 0.6, y + 0.6);
    }
  }

  // ⑫ 계이름 — 마디마다 한 줄로 · 오른손은 위 보표 아래 · 왼손은 아래 보표 아래(건너간 왼손도)
  const sols = [];
  for (const hand of ['R', 'L']) {
    if (names !== 'B' && names !== hand) continue;
    perf.bars.forEach((b, bi) => {
      const mine = items.filter((it) => it.h.hand === hand && it.h.bi === bi && !it.h.rest && !it.h.grace && !it.h.tied);
      if (!mine.length) return;
      const s = sky[hand];
      const y0 = 4 + s.below(Math.min(...mine.map((it) => it.x)) - 0.7, Math.max(...mine.map((it) => it.x)) + 0.7) + 0.95;
      const rows = new Map(); // 같은 때의 두 성부는 이어서 쌓는다
      for (const it of mine.slice().sort((p, q) => p.h.v - q.h.v)) {
        for (const q of it.notes.slice().reverse()) {
          const k = it.h.t.toFixed(4);
          const list = rows.get(k) || [];
          if (list.includes(q.n.midi)) continue;
          const y = y0 + list.length * 1.4;
          list.push(q.n.midi);
          rows.set(k, list);
          sols.push({ x: it.x, y, text: solOf(q.n), it, hand });
          s.add(it.x - 0.8, it.x + 0.8, y - 0.7, y + 0.7);
        }
      }
    });
  }

  // ⑬ 마디 번호 · 8va(번호 위로) · 셈여림
  const bars = perf.bars.map((b, bi) => {
    const num = barNum(song, b.src);
    const e = at(b.at);
    const bx = e.x - e.bar;
    const nx = bi + 1 < perf.bars.length ? at(perf.bars[bi + 1].at) : null;
    const x1 = nx ? nx.x - nx.bar : end.x - 0.2;
    const s = sky.R;
    const tx = bi ? bx : Math.max(bx, e.x - 3.7); // 첫 마디가 꾸밈음으로 시작하면 마디 줄이 머리(음자리표) 뒤로 숨는다 — 번호는 보이는 데로
    const y = -(s.above(tx - 0.3, tx + 1.5) + 0.35);
    s.add(tx - 0.3, tx + 1.5, y - 1, y);
    return { num, tx, x0: bx, x1, y, from: reps.some((r) => r.from === num), to: reps.some((r) => r.to === num), last: bi === perf.bars.length - 1, first: bi === 0 };
  });
  const ottavas = [];
  for (const o of song.ottava || []) {
    let run = null;
    perf.bars.forEach((b, bi) => {
      const num = barNum(song, b.src);
      if (num < o.from || num > o.to) { run = null; return; }
      const t0 = b.at + (num === o.from ? o.at : 0);
      const t1 = b.at + (num === o.to ? o.end : b.len);
      if (run && perf.bars[bi - 1].src === b.src - 1) { run.t1 = t1; run.stop = num === o.to; } else { run = { hand: o.hand, shift: o.shift, t0, t1, stop: num === o.to }; ottavas.push(run); }
    });
  }
  for (const r of ottavas) {
    const mine = items.filter((it) => it.h.hand === r.hand && it.h.t > r.t0 - EPS && it.h.t < r.t1 - EPS);
    r.x0 = Math.min(...mine.map((it) => it.x), X(r.t0)) - 0.8;
    r.x1 = Math.max(...mine.map((it) => it.x), X(r.t0)) + 0.9;
    const s = sky[r.hand];
    r.y = r.shift > 0 ? -(s.above(r.x0, r.x1) + 0.75) : 4 + s.below(r.x0, r.x1) + 0.75;
    s.add(r.x0, r.x1, r.y - 0.7, r.y + 0.7);
  }
  const dyns = [];
  perf.bars.forEach((b) => {
    for (const d of (song.dyns || {})[barNum(song, b.src)] || []) {
      const loud = /^(p|pp|ppp|mp|mf|f|ff|fff|sf|sfz|fp)(?= |$)/.test(d.text);
      const w = d.text.length * 0.78 + 0.4;
      const x0 = X(b.at + d.at) - 0.7;
      const s = sky.R;
      const y = 4 + s.below(x0, x0 + w) + 1.05;
      dyns.push({ x: x0, y, text: d.text, loud, w });
      s.add(x0, x0 + w, y - 0.8, y + 0.7);
    }
  });

  // ⑭ 세로 — 두 오선 사이는 실제로 부딪치는 만큼
  let gap = 5;
  for (let i = 0; i < sky.R.up.length; i += 1) gap = Math.max(gap, sky.R.down[i] + sky.L.up[i] + 0.6);
  const most = (a) => a.reduce((m, v) => Math.max(m, v), 0); // 긴 곡이면 칸이 아주 많다 — 펼쳐 넘기면 넘친다
  const top = most(sky.R.up) + 0.5;
  const bottom = most(sky.L.down) + 0.5;
  return { song, perf, ppb, X, width: x, items, beams, marks, fingers, threes, sols, ottavas, bars, dyns, top, gap, bottom, units: top + 8 + gap + bottom, short };
}

/** 꾸밈음 머리가 본음에서 왼쪽으로 떨어진 거리 — 본음의 임시표 너머 · 뒤의 꾸밈음부터 */
function graceX(it, items) {
  if (it.gx != null) return it.gx;
  const sib = items.filter((o) => o.h.grace && o.h.hand === it.h.hand && o.h.v === it.h.v && Math.abs(o.h.t - it.h.t) < EPS).sort((a, b) => b.h.gk - a.h.gk);
  const main = items.find((o) => !o.h.grace && !o.h.rest && o.h.hand === it.h.hand && o.h.v === it.h.v && Math.abs(o.h.t - it.h.t) < EPS);
  let x = Math.max(0.66, (main && main.accW) || 0) + 0.65;
  for (const o of sib) {
    o.gx = x;
    x += 1.15 + (o.notes[0].acc != null ? 0.75 : 0);
  }
  // 바로 뒤(오른쪽) 꾸밈음의 임시표 자리까지 비킨다
  for (let i = 1; i < sib.length; i += 1) sib[i].gx = sib[i - 1].gx + 1.15 + (sib[i - 1].notes[0].acc != null ? 0.75 : 0);
  const tip = Math.min(...sib.map((o) => o.notes[0].y)) - 2.3;
  for (const o of sib) { o.tip = tip; o.last = sib[0]; } // 작은 기둥 끝 · 맨 오른쪽 꾸밈음
  return it.gx;
}

/** 머리말(음자리표·조표·박자표) 너비 — 오선 한 칸 단위 */
export const headW = (song) => 7.6 + Math.abs(song.key) * 1.02;

/**
 * 그리기 — o: { W, H 그림 높이, t 지금 박, past(h), alpha(hand), color(hand), rgb(hand), ring(h, n) → 0~1, ok(h), glow 0~1, font }
 */
export function drawBook(ctx, L, o) {
  const NUM = '"Noto Serif", "Times New Roman", serif'; // 숫자가 줄 아래로 처지지 않는 글꼴(Georgia는 3·4·5가 처져 점에 닿는다)
  const { song } = L;
  const s = (o.H - 14) / Math.max(L.units, 24);
  const spare = (o.H - 14 - L.units * s) / 2;
  const top = { R: 7 + spare + L.top * s };
  top.L = top.R + (4 + L.gap) * s;
  const clipX = 18 + headW(song) * s;
  const playX = clipX + 4 * s;
  const now = L.X(o.t);
  const px = (x) => playX + (x - now) * s;
  const lo = now - (playX - clipX) / s - 4;
  const hi = now + (o.W - playX) / s + 4;
  const seen = (x) => x > lo && x < hi;
  const Y = (staff, y) => top[staff] + y * s;
  const glyph = (ch, x, y, size, color) => {
    ctx.font = `${size}px ${o.font}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(ch, x, y);
  };
  const line = (x0, y0, x1, y1, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  const acc = (v, x, y, size, c) => {
    if (v === 2) { // 겹올림표
      const r = size * 0.19;
      for (const k of [-1, 1]) line(x - r, y - r * k, x + r, y + r * k, size * 0.075, c);
      ctx.fillStyle = c;
      for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) ctx.fillRect(x + a * r - size * 0.06, y + b * r - size * 0.06, size * 0.12, size * 0.12);
      return;
    }
    const ch = v > 0 ? '♯' : v < 0 ? '♭' : '♮';
    glyph(ch, x, y + size * 0.33, size, c);
    if (v <= 0) { ctx.strokeStyle = c; ctx.lineWidth = size * 0.03; ctx.lineJoin = 'round'; ctx.strokeText(ch, x, y + size * 0.33); } // ♭·♮은 획이 가늘어 조금 굵게
  };
  const clefG = (clef, x, staff, k) => (clef === 'G' ? glyph('\u{1D11E}', x, Y(staff, 3.0), s * 4.4 * k, INK) : glyph('\u{1D122}', x, Y(staff, k < 1 ? 2.6 : 2.9), s * 4.1 * k, INK));

  for (const st of ['R', 'L']) for (let i = 0; i < 5; i += 1) line(18, Y(st, i), o.W - 18, Y(st, i), Math.max(1, s * 0.1), LINE);
  line(18, Y('R', 0), 18, Y('L', 4), Math.max(2, s * 0.22), LINE);

  ctx.save();
  ctx.beginPath(); ctx.rect(clipX, 6, o.W - clipX - 10, o.H - 10); ctx.clip();

  // 마디 줄·도돌이표·번호
  for (const b of L.bars) {
    if (b.x1 < lo || b.x0 > hi) continue;
    const thick = b.last && !b.to;
    for (const st of ['R', 'L']) line(px(b.x1), Y(st, 0), px(b.x1), Y(st, 4), thick ? Math.max(2.5, s * 0.35) : Math.max(1, s * 0.12), LINE);
    if (b.to) repeat(px(b.x1), -1);
    if (b.from) repeat(px(b.x0), 1);
    ctx.fillStyle = '#8a8f9c';
    ctx.font = `italic ${Math.max(9, s * 1.05)}px ${NUM}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(String(b.num), px(b.tx) - 2, Y('R', b.y));
  }
  function repeat(x, dir) {
    for (const st of ['R', 'L']) {
      line(x + dir * 0.15 * s, Y(st, 0), x + dir * 0.15 * s, Y(st, 4), Math.max(2.5, s * 0.32), INK);
      line(x + dir * 0.55 * s, Y(st, 0), x + dir * 0.55 * s, Y(st, 4), Math.max(1, s * 0.12), INK);
      ctx.fillStyle = INK;
      for (const k of [1.5, 2.5]) { ctx.beginPath(); ctx.arc(x + dir * 0.9 * s, Y(st, k), s * 0.17, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  for (const m of L.marks) if (!m.first && seen(m.x)) clefG(m.clef, px(m.x), m.hand, 0.74);
  for (const r of L.ottavas) {
    if (r.x1 < lo || r.x0 > hi) continue;
    const y = Y(r.hand, r.y);
    ctx.setLineDash([s * 0.5, s * 0.4]);
    line(px(r.x0) + 2.3 * s, y, px(r.x1), y, Math.max(1, s * 0.1), INK);
    ctx.setLineDash([]);
    if (r.stop) line(px(r.x1), y, px(r.x1), y + (r.shift > 0 ? 0.8 : -0.8) * s, Math.max(1, s * 0.1), INK);
    ctx.fillStyle = INK;
    ctx.font = `700 italic ${Math.max(9, s * 1.1)}px ${NUM}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.shift > 0 ? '8va' : '8vb', px(r.x0), y);
  }
  for (const d of L.dyns) {
    if (d.x + d.w < lo || d.x > hi) continue;
    ctx.fillStyle = INK;
    ctx.font = `${d.loud ? '700 ' : ''}italic ${Math.max(10, s * (d.loud ? 1.55 : 1.35))}px ${NUM}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.text, px(d.x), Y('R', d.y));
  }

  // 지금 칠 자리
  ctx.fillStyle = `rgba(255,92,149,${o.glow})`;
  {
    const a = Y('R', -1.6);
    const h = Y('L', 5.6) - a;
    const w = s * 1.9;
    ctx.beginPath(); ctx.rect(playX - w / 2, a, w, h); ctx.fill();
  }

  // 붙임줄
  const lastOf = new Map();
  for (const it of L.items) {
    if (it.h.grace || it.h.rest) continue;
    const k = `${it.h.hand}${it.h.v}`;
    const p = lastOf.get(k);
    if (p && p.h.tie && it.h.tied && !(it.x < lo || p.x > hi)) {
      const up = p.dir < 0; // 기둥 반대쪽으로 휜다
      const y = Y(p.h.staff, up ? Math.min(...p.notes.map((q) => q.y)) - 0.85 : Math.max(...p.notes.map((q) => q.y)) + 0.85);
      ctx.strokeStyle = o.color(p.h.hand);
      ctx.lineWidth = Math.max(1.2, s * 0.16);
      ctx.beginPath(); ctx.moveTo(px(p.x) + s * 0.5, y); ctx.quadraticCurveTo((px(p.x) + px(it.x)) / 2, y + (up ? -s : s), px(it.x) - s * 0.5, y); ctx.stroke();
    }
    lastOf.set(k, it);
  }

  for (const it of L.items) if (seen(it.x)) head(it);
  for (const b of L.beams) {
    if (b.x1 < lo || b.x0 > hi) continue;
    ctx.globalAlpha = o.past(b.items[b.items.length - 1].h) ? 0.42 : o.alpha(b.hand);
    ctx.fillStyle = o.color(b.hand);
    const w = 0.24 * s;
    for (const g of b.segs) {
      const a = px(g.xa) - s * 0.06;
      const z = px(g.xb) + s * 0.06;
      ctx.beginPath();
      ctx.moveTo(a, Y(b.staff, g.ya) - w); ctx.lineTo(z, Y(b.staff, g.yb) - w); ctx.lineTo(z, Y(b.staff, g.yb) + w); ctx.lineTo(a, Y(b.staff, g.ya) + w);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of L.fingers) {
    if (!seen(f.x)) continue;
    ctx.globalAlpha = o.past(f.it.h) ? 0.42 : o.alpha(f.it.h.hand);
    ctx.fillStyle = INK;
    ctx.font = `700 ${Math.max(8, s * f.size)}px ${NUM}`;
    ctx.fillText(f.text, px(f.x), Y(f.staff, f.y));
  }
  for (const t of L.threes) {
    if (!seen(t.x)) continue;
    ctx.globalAlpha = o.past(t.h) ? 0.42 : o.alpha(t.hand);
    ctx.fillStyle = o.color(t.hand);
    ctx.font = `700 italic ${Math.max(9, s * 1.15)}px ${NUM}`;
    ctx.fillText('3', px(t.x), Y(t.staff, t.y));
  }
  for (const q of L.sols) {
    if (!seen(q.x)) continue;
    ctx.globalAlpha = o.past(q.it.h) ? 0.42 : 1;
    ctx.fillStyle = o.color(q.hand);
    const size = Math.max(10, s * 1.25);
    const sharp = q.text.slice(1);
    ctx.font = `700 ${size}px "Noto Sans KR", sans-serif`;
    ctx.fillText(q.text[0], px(q.x) - (sharp ? size * 0.16 : 0), Y(q.hand, q.y));
    if (sharp) { ctx.font = `700 ${size * 0.66}px "Noto Sans KR", sans-serif`; ctx.fillText(sharp, px(q.x) + size * 0.52, Y(q.hand, q.y) - size * 0.26); }
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // 머리말 — 지금 자리의 음자리표 · 조표 · 박자표
  const [a, b] = timeSig(song, song.beats);
  for (const st of ['R', 'L']) {
    let clef = st === 'R' ? 'G' : 'F';
    for (const m of L.marks) if (m.hand === st && m.t <= o.t + EPS) clef = m.clef;
    clefG(clef, 20 + s * 2.2, st, 1);
    const pos = song.key > 0 ? KEY_SHARP : KEY_FLAT;
    for (let i = 0; i < Math.abs(song.key); i += 1) acc(Math.sign(song.key), 20 + s * (4.6 + i * 1.02), Y(st, 4 - (pos[i] - (clef === 'F' ? 2 : 0)) / 2), s * 2.1, INK);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${s * 2.3}px ${NUM}`;
    const tx = clipX - 1.5 * s;
    ctx.fillText(String(a), tx, Y(st, 1.05));
    ctx.fillText(String(b), tx, Y(st, 3.0));
  }
  return { s, playX, top };

  function head(it) {
    const { h } = it;
    const c0 = o.color(h.hand);
    const x = px(it.x);
    const k = h.grace ? 0.62 : 1;
    ctx.globalAlpha = o.past(h) ? 0.42 : o.alpha(h.hand);
    if (h.rest) {
      const look = it.whole ? 4 : shownDur(h.dur);
      const y = Y(h.staff, 3.1 + it.dy);
      const ch = look >= 4 ? '\u{1D13B}' : look >= 2 ? '\u{1D13C}' : look >= 1 ? '\u{1D13D}' : '\u{1D13E}';
      const n = look < 1 ? tails(h.dur) : 1;
      // 16분·32분쉼표는 8분쉼표를 비스듬히 겹쳐 (글꼴에 그 글자가 없다)
      for (let i = 0; i < n; i += 1) glyph(ch, x + (n > 1 ? (0.16 - i * 0.3) * s : 0), y + i * s * 0.95 - (n > 1 ? 0.5 * s : 0), s * (n > 1 ? 2.9 : 3.2), LINE);
      if (!it.whole && dotted(h.dur)) { ctx.beginPath(); ctx.arc(x + s * 1.3, Y(h.staff, 1.5 + it.dy), s * 0.2, 0, Math.PI * 2); ctx.fill(); }
      return;
    }
    const c = o.ok(h) ? '#2fbf7a' : c0;
    for (const q of it.notes) {
      const r = o.ring(h, q.n);
      if (r > 0) { ctx.fillStyle = `rgba(${o.rgb(h.hand)},${r})`; ctx.beginPath(); ctx.arc(x + q.dx * s, Y(h.staff, q.y), s * 1.35 * k, 0, Math.PI * 2); ctx.fill(); }
    }
    const open = !h.grace && shownDur(h.dur) >= 2;
    for (const q of it.notes) {
      const hx = x + q.dx * s;
      const y = Y(h.staff, q.y);
      // 덧줄
      for (let l = -1; l >= q.y - EPS; l -= 1) line(hx - s * 0.95 * k, Y(h.staff, l), hx + s * 0.95 * k, Y(h.staff, l), Math.max(1, s * 0.11), '#30343f');
      for (let l = 5; l <= q.y + EPS; l += 1) line(hx - s * 0.95 * k, Y(h.staff, l), hx + s * 0.95 * k, Y(h.staff, l), Math.max(1, s * 0.11), '#30343f');
      if (q.acc != null) acc(q.acc, h.grace ? hx - s * 0.85 : x + q.ax * s, y, s * (h.grace ? 1.4 : 2.1), c0);
      if (q.skip) continue;
      ctx.save();
      ctx.translate(hx, y);
      ctx.rotate(-0.33);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.66 * k, s * 0.46 * k, 0, 0, Math.PI * 2);
      if (open) { ctx.lineWidth = s * 0.2; ctx.strokeStyle = c; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); }
      ctx.restore();
      if (dotted(h.dur)) {
        ctx.fillStyle = c0;
        ctx.beginPath(); ctx.arc(x + s * (1.1 + Math.max(0, ...it.notes.map((z) => z.dx))), y - (Math.abs(q.y - Math.round(q.y)) < EPS ? s * 0.5 : 0), s * 0.18, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (h.grace) {
      // 작은 기둥 — 하나면 빗금 · 둘 이상이면 작은 두 줄 묶음
      const y = Y(h.staff, it.notes[0].y);
      const gx = x + s * 0.37;
      const tip = Y(h.staff, it.tip);
      line(gx, y, gx, tip, Math.max(1, s * 0.1), c0);
      if (h.gn === 1) {
        ctx.lineWidth = Math.max(1, s * 0.14);
        ctx.beginPath(); ctx.moveTo(gx, tip); ctx.quadraticCurveTo(gx + s * 0.9, tip + s * 0.6, gx + s * 0.55, tip + s * 1.5); ctx.stroke();
        line(gx - s * 0.55, tip + s * 1.25, gx + s * 0.75, tip + s * 0.35, Math.max(1, s * 0.1), c0);
      } else if (h.gk === 0) {
        const gz = px(it.last.x) + s * 0.37;
        for (const d of [0.1, 0.55]) line(gx, tip + d * s, gz, tip + d * s, Math.max(1.2, s * 0.26), c0);
      }
      return;
    }
    if (it.stem) {
      const q = it.stem;
      const y1 = Y(q.staff1, q.y1);
      line(px(q.x), Y(h.staff, q.y0), px(q.x), y1, Math.max(1.1, s * 0.12), c0);
      const dir = it.dir;
      for (let f = 0; f < q.flags; f += 1) {
        const fy = y1 + dir * f * s * 0.8;
        const fx = px(q.x);
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.bezierCurveTo(fx + s * 0.2, fy + dir * s * 1.0, fx + s * 1.4, fy + dir * s * 1.2, fx + s * 0.95, fy + dir * s * 2.3);
        ctx.lineWidth = Math.max(1.3, s * 0.2);
        ctx.stroke();
      }
    }
    for (const m of it.marks || []) {
      const my = Y(h.staff, m.y);
      if (m.kind === 'st') { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, my, Math.max(1.3, s * 0.19), 0, Math.PI * 2); ctx.fill(); } else if (m.kind === 'ac') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1, s * 0.14);
        ctx.beginPath(); ctx.moveTo(x - s * 0.65, my - s * 0.33); ctx.lineTo(x + s * 0.65, my); ctx.lineTo(x - s * 0.65, my + s * 0.33); ctx.stroke();
      } else if (m.kind === 'mc') {
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1, s * 0.16);
        ctx.beginPath(); ctx.moveTo(x - s * 0.42, my + s * 0.5); ctx.lineTo(x, my - s * 0.5); ctx.lineTo(x + s * 0.42, my + s * 0.5); ctx.stroke();
      } else {
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.3, s * 0.24);
        ctx.beginPath();
        [[-1, 0.25], [-0.55, -0.25], [-0.15, 0.25], [0.3, -0.25], [0.7, 0.25], [1.1, -0.25]].forEach(([dx, dy], i) => { if (i) ctx.lineTo(x + dx * s, my + dy * s); else ctx.moveTo(x + dx * s, my + dy * s); });
        ctx.stroke();
      }
    }
  }
}
