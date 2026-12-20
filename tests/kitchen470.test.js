// 😋 v470 먹기 효과 (2026-12-20 아버님 「먹을 때 종이 자르듯 사라져 디테일이 없다 — 실감 나게」 → 기본안 「빈 그릇까지 제대로」 · 12-21 「먹기 효과 먼저」)
// 꼴(요리 그림마다 빠짐없이) · 다 먹은 그림 · 자국이 입마다 늘기만 · 남은 음식 가장자리부터 · 잡음 거르기 · 가림 SVG · 화면 조각 · 잇기
// node --test tests/kitchen470.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { BITES, EAT_MS, EAT_STYLES, EAT_KEYS, EAT_WORD, EAT_GUIDE, EAT_DONE, EAT_TINT, UTENSIL, UTENSIL_SVG, STRAW_SVG, GRID_N, imgKey, eatImg, eatStyle, isHot, eatSound, eatSeed, foodGrid, eatPlan, eatShapes, eatSpot, eatMaskSvg, eatMaskCss } from '../js/cookeat.js';
import { RECIPES, MESS_ID, TOOL_IDS, FISH_FORMS, dishOf } from '../js/cook.js';
import { sfx } from '../js/sfx.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const DISH_KEYS = [...RECIPES.map((r) => r.id), MESS_ID, ...TOOL_IDS.map((t) => `mix_${t}`), ...Object.keys(FISH_FORMS).map((f) => `fish_${f}`),
  ...['red', 'white', 'jjajang', 'fried', 'bibim', 'udon', 'cream', 'raw'].map((b) => `ramen_${b}`)];
const SEEDS = [1, 7, 12345, 0x9e3779b9, eatSeed(1766000000000), eatSeed(1766000001000)];

// ── 모양 안인가 (시험 쪽 셈 — 앱은 SVG로 그린다) ──
const inPoly = (pts, x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]; const [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const inShape = (s, x, y) => (s.c === 'circle' ? Math.hypot(x - s.x, y - s.y) <= s.r
  : s.c === 'ellipse' ? ((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2 <= 1 : inPoly(s.pts, x, y));
/** 남은 음식 몫(0~1) — 칸 grid(0/1 · N×N) 위에서 보이는 칸 × 불투명도 */
function shown(g, cells) {
  let v = 0;
  for (const [x, y] of cells) {
    const hidden = g.keep ? !g.keep.some((s) => inShape(s, x, y)) : g.holes.some((s) => inShape(s, x, y));
    if (!hidden) v += 1;
  }
  return (v / cells.length) * g.op;
}
const allCells = (step = 4) => { const c = []; for (let y = 2; y < 100; y += step) for (let x = 2; x < 100; x += step) c.push([x, y]); return c; };

// ── 가짜 음식 칸 ──
function diskGrid(N, cx, cy, r) {
  const g = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) { const x = ((i % N) + 0.5) / N * 100; const y = (Math.floor(i / N) + 0.5) / N * 100; if (Math.hypot(x - cx, y - cy) <= r) g[i] = 1; }
  return { grid: g, N };
}
const gridCells = (f) => { const out = []; for (let i = 0; i < f.grid.length; i++) if (f.grid[i]) out.push([((i % f.N) + 0.5) / f.N * 100, (Math.floor(i / f.N) + 0.5) / f.N * 100]); return out; };

test('📋 꼴 — 요리 그림마다 빠짐없이(남는 열쇠 없음) · 다 먹은 그림이 다 있다(webp · 60KB 아래 · 서비스워커가 미리 받음) · 꼴마다 말·안내·도구·색', () => {
  assert.equal(BITES, 4);
  assert.deepEqual([...EAT_KEYS].sort(), [...DISH_KEYS].sort(), '새 요리 그림을 더하면 cookeat.js GROUPS에도');
  assert.deepEqual([...EAT_STYLES].sort(), ['bar', 'fork', 'hand', 'pick', 'scoop', 'sip', 'slurp', 'soup']);
  const dir = new URL('../img/cook/', import.meta.url);
  const have = new Set(readdirSync(dir));
  const sw = read('sw.js');
  for (const k of DISH_KEYS) {
    assert.equal(imgKey(`img/cook/${k}.webp`), k);
    const f = eatImg(k).slice('img/cook/'.length);
    assert.ok(have.has(f), `${f} 있음`);
    const buf = readFileSync(new URL(f, dir));
    assert.equal(buf.subarray(8, 12).toString('latin1'), 'WEBP', f);
    assert.ok(statSync(new URL(f, dir)).size < 60 * 1024, `${f} 60KB 아래`);
    assert.ok(sw.includes(`'./img/cook/${f}'`), `앱 셸에 ${f}`);
    assert.ok(EAT_STYLES.includes(eatStyle(k)));
    assert.equal(typeof sfx[eatSound(k)], 'function', `${k} 소리 ${eatSound(k)}`);
  }
  // 꼴 몇 가지 — 국·면·마실 것·아이스바·손·젓가락·숟가락·포크
  const want = { strawmilk: 'sip', lemonade: 'sip', strawbar: 'bar', mix_ice: 'bar', ramen_red: 'slurp', ramen_jjajang: 'slurp', ramen_raw: 'scoop', manduguk: 'soup', fish_spicy: 'soup', hwachae: 'soup',
    cheesetoast: 'hand', chickenjorim: 'hand', gunmandu: 'pick', fish_grill: 'pick', bibimbap: 'scoop', eggrice: 'scoop', steak: 'fork', mess: 'fork' };
  for (const [k, s] of Object.entries(want)) assert.equal(eatStyle(k), s, k);
  assert.deepEqual([eatSound('cheesetoast'), eatSound('chickenjorim'), eatSound('ramen_raw'), eatSound('ramen_red'), eatSound('strawmilk'), eatSound('strawbar'), eatSound('steak')],
    ['crunch', 'munch', 'crunch', 'slurp', 'sip', 'crunch', 'munch'], '토스트는 바삭 · 닭다리는 냠냠 · 생라면 과자는 바삭');
  assert.deepEqual([isHot('ramen_red'), isHot('manduguk'), isHot('ramen_bibim'), isHot('strawmilk'), isHot('steak')], [true, true, false, false, false], '김은 국·면·뜨거운 것만(비빔 라면은 차갑다)');
  // 모르는 그림 · 이상한 주소 · 다 먹은 그림 주소는 열쇠가 아니다
  assert.equal(eatStyle('nope'), 'fork');
  assert.deepEqual([imgKey('img/cook/steak_e.webp'), imgKey('img/cook/../x.webp'), imgKey('x'), imgKey(null), eatImg(''), eatImg('a/b')], ['', '', '', '', '', '']);
  for (const s of EAT_STYLES) {
    assert.ok(EAT_WORD[s] && EAT_GUIDE[s] && /^#[0-9a-f]{6}$/i.test(EAT_TINT[s]), s);
    assert.ok(s in UTENSIL && (!UTENSIL[s] || UTENSIL_SVG[UTENSIL[s]]), s);
  }
  assert.deepEqual(Object.fromEntries(EAT_STYLES.map((s) => [s, UTENSIL[s]])), { sip: '', bar: '', slurp: 'chop', soup: 'spoon', scoop: 'spoon', hand: '', pick: 'chop', fork: 'fork' });
  for (const k of Object.keys(UTENSIL_SVG)) assert.match(UTENSIL_SVG[k], /class="ck-ld[ "]/, `${k} 떠 간 음식`);
  assert.match(UTENSIL_SVG.chop, /ck-ldn/); assert.match(UTENSIL_SVG.chop, /ck-ldp/);
  assert.match(STRAW_SVG, /^<svg class="ck-straw"/);
  assert.equal(EAT_DONE, '잘 먹었습니다!');
  assert.ok(EAT_MS.lock >= EAT_MS.come + EAT_MS.grow, '다음 톡은 자국이 다 자란 뒤');
});

test('🧮 자국 — 첫 입 전엔 가림 없음 · 입마다(사이 값까지) 남은 음식이 줄기만 · 다 먹으면 안 보임 · 덩이 꼴만 마지막 입에 흐려진다', () => {
  const cells = allCells(2);
  const fine = allCells(1);
  for (const st of EAT_STYLES) {
    for (const sd of SEEDS) {
      const plan = eatPlan(st, sd, null);
      assert.deepEqual(eatShapes(st, 0, plan), { holes: [], keep: null, blur: eatShapes(st, 0, plan).blur, op: 1 }, `${st} 첫 입 전`);
      assert.equal(eatMaskSvg(st, 0, plan), '');
      assert.equal(eatShapes(st, BITES, plan).op, 0);
      let prev = 1.0001;
      let gone = new Set();
      const pts = st === 'bar' ? fine : cells;
      for (let t = 0; t <= BITES - 0.01; t += st === 'bar' ? 0.125 : 0.25) {
        const g = eatShapes(st, t, plan);
        const v = shown(g, pts);
        assert.ok(v <= prev + 1e-9, `${st} 씨앗 ${sd} t=${t}: ${v} > ${prev}`);
        prev = v;
        // 칸마다 — 가려진 칸은 다음 t에도 가려져 있다 (Codex 323 — 합만 보면 한쪽이 되살아나도 놓친다)
        const now = new Set();
        pts.forEach(([x, y], i) => { if (g.keep ? !g.keep.some((q) => inShape(q, x, y)) : g.holes.some((q) => inShape(q, x, y))) now.add(i); });
        for (const i of gone) assert.ok(now.has(i), `${st} 씨앗 ${sd} t=${t}: 칸 ${pts[i]} 되살아남`);
        gone = now;
      }
      const full = shown(eatShapes(st, 0, plan), cells);
      const one = shown(eatShapes(st, 1, plan), cells);
      assert.ok(one < full, `${st} 한 입이면 줄어든다`);
      for (const t of [1, 2, 3, 3.5]) {
        const g = eatShapes(st, t, plan);
        if (['fork', 'pick', 'hand', 'scoop'].includes(st)) assert.equal(g.op, t <= 3 ? 1 : 0.5, `${st} t=${t} 불투명도`);
        else assert.equal(g.op, 1, `${st}은 모양으로 줄어든다`);
      }
    }
  }
  // 새 덩이는 자란다 — 사이 값에서 지울 모양이 다 자란 것보다 작다
  const p = eatPlan('fork', 7, null);
  const r = (t) => eatShapes('fork', t, p).holes.slice(-6)[0].r;
  assert.ok(r(0.2) < r(0.6) && r(0.6) < r(1), '자라는 중');
  assert.equal(eatShapes('fork', 2, p).holes.length, eatShapes('fork', 1.5, p).holes.length, '둘째 입 덩이 수');
  // 같은 씨앗이면 같은 자국 · 다른 씨앗이면 다른 쪽부터
  assert.deepEqual(eatShapes('steak' && 'fork', 2, eatPlan('fork', 5, null)), eatShapes('fork', 2, eatPlan('fork', 5, null)));
  assert.notDeepEqual(eatPlan('fork', 2, null).chunks[0][0].x, eatPlan('fork', 3, null).chunks[0][0].x);
  // 이상한 값
  for (const t of [NaN, -3, Infinity, '2', null]) assert.doesNotThrow(() => eatMaskSvg('fork', t, p));
  assert.equal(eatShapes('fork', -1, p).op, 1);
  assert.equal(eatShapes('nope', 1, null).holes.length > 0, true, '모르는 꼴은 포크로');
});

test('🗺️ 먹는 길 — 남은 음식 가장자리부터(접시 가운데에 구멍부터 뚫리지 않게) · 덩이마다 다른 쪽 · 셋이면 절반 넘게 · ✋ 이빨 자국은 가장자리를 초승달로 · 국·마실 것은 음식 크기에 맞춤', () => {
  const N = GRID_N;
  const food = diskGrid(N, 50, 50, 28);
  const cells = gridCells(food);
  for (const st of ['fork', 'pick', 'scoop', 'hand']) {
    for (const sd of SEEDS) {
      const plan = eatPlan(st, sd, food);
      assert.equal(plan.chunks.length, BITES - 1);
      assert.equal(plan.chunks[0].length, st === 'pick' ? 2 : 1);
      const first = plan.chunks[0][0];
      const d = Math.hypot(first.x - 50, first.y - 50);
      assert.ok(d > 28 * 0.45, `${st} 씨앗 ${sd} 첫 입이 가장자리(${d.toFixed(1)})`);
      // 첫 입 자국은 가장자리를 걸친다 — 자국 안에 음식 밖 칸도 음식 칸도 있다(접시 가운데 구멍이 아니다)
      const own = eatShapes(st, 1, plan).holes;
      const pts = allCells(1).filter(([x, y]) => own.some((q) => inShape(q, x, y)));
      const outside = pts.filter(([x, y]) => Math.hypot(x - 50, y - 50) > 28).length;
      assert.ok(outside >= pts.length * (st === 'hand' ? 0.3 : 0.1) && outside <= pts.length * 0.9, `${st} 씨앗 ${sd} 첫 입 바깥 몫 ${outside}/${pts.length}`);
      // 셋째 입까지 음식 칸의 절반 넘게
      const v = shown(eatShapes(st, 3, plan), cells);
      assert.ok(v < 0.5, `${st} 씨앗 ${sd} 셋째 입 뒤 남은 몫 ${v.toFixed(2)}`);
      // 덩이마다 다른 쪽 — 앞 두 덩이 사이가 넉넉히 떨어져 있다
      const a = plan.chunks[0][0]; const b = plan.chunks[1][0];
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > first.R * 0.8, `${st} 둘째 입은 다른 쪽`);
      // 입들이 여러 쪽에서 — 음식 가운데에서 본 각도가 넓게 벌어진다(한쪽에서만 파고들지 않게)
      const ang = plan.chunks.flat().map((q) => Math.atan2(q.y - 50, q.x - 50));
      let spread = 0;
      for (const u of ang) for (const v of ang) { const dd = Math.abs(u - v) % (Math.PI * 2); spread = Math.max(spread, Math.min(dd, Math.PI * 2 - dd)); }
      assert.ok(spread > Math.PI / 2, `${st} 씨앗 ${sd} 입 각도 폭 ${(spread * 180 / Math.PI).toFixed(0)}°`);
      assert.deepEqual(eatPlan(st, sd, food), plan, '같은 씨앗 같은 길');
      // 도구·부스러기 자리는 음식 위(✋도 음식 쪽 가장자리)
      const [sx, sy] = eatSpot(st, 1, plan);
      assert.ok(Math.hypot(sx - 50, sy - 50) <= 28 + 2, `${st} 자리 ${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
  }
  // 작은 음식은 한 입도 작게
  const small = eatPlan('fork', 7, diskGrid(N, 50, 50, 12));
  const big = eatPlan('fork', 7, food);
  assert.ok(small.chunks[0][0].R < big.chunks[0][0].R);
  // 🥄🥢 국·면 — 음식 둘레에 맞춘 둥근 줄이 가운데로 줄어든다
  const bowl = diskGrid(N, 50, 40, 30);
  const sp = eatPlan('soup', 9, bowl);
  assert.ok(Math.abs(sp.cx - 50) < 2 && Math.abs(sp.cy - 40) < 2 && sp.rx > 30 && sp.rx < 36, JSON.stringify(sp));
  const kept = (t) => eatShapes('soup', t, sp).keep[0].pts;
  const width = (pts) => Math.max(...pts.map((q) => q[0])) - Math.min(...pts.map((q) => q[0]));
  assert.ok(width(kept(1)) > width(kept(2)) && width(kept(2)) > width(kept(3)));
  assert.deepEqual(eatShapes('soup', 3.999, sp).keep, [], '마지막엔 다 비운다');
  // 🥤 마실 것 — 음식 위 끝에서 아래 끝으로
  const glass = { grid: new Uint8Array(N * N), N };
  for (let i = 0; i < N * N; i++) { const x = i % N; const y = Math.floor(i / N); if (x >= 16 && x < 32 && y >= 10 && y < 44) glass.grid[i] = 1; }
  const sip = eatPlan('sip', 3, glass);
  assert.ok(Math.abs(sip.top - 20.8) < 3 && Math.abs(sip.bottom - 91.7) < 3, JSON.stringify(sip));
  const lvl = (t) => Math.min(...eatShapes('sip', t, sip).keep[0].pts.slice(0, 5).map((q) => q[1]));
  assert.ok(lvl(1) < lvl(2) && lvl(2) < lvl(3));
  // 🍡 아이스바 — 위에서부터
  const bar = eatPlan('bar', 3, glass);
  const cut = (t) => eatShapes('bar', t, bar).holes[0].pts[2][1];
  assert.ok(cut(1) < cut(2) && cut(2) < cut(3));
  assert.ok(cut(1.1) - cut(1) < (cut(2) - cut(1)) * 0.5 && cut(1.1) > cut(1), '윗선은 한 입 동안 천천히 내려온다');
  assert.equal(eatShapes('bar', 2.5, bar).holes.filter((q) => q.c === 'circle' && q.r > 4).length, 3, '앞 자국 둘도 남고 셋째 자국이 자라는 중');
  // 그림을 못 견주면 정해 둔 자리
  assert.deepEqual(eatPlan('soup', 1, null).rx, 50);
  assert.equal(eatPlan('fork', 1, { grid: null, N }).chunks.length, BITES - 1);
});

test('🧹 음식 자리 — 두 그림이 다른 칸 · 그릇이 조금 어긋난 외톨이 점 · 음식 밖에 떠 있는 김은 뺀다 · 만두 여러 개는 다 · 너무 적으면 null', () => {
  const N = 32;
  const mk = () => new Uint8ClampedArray(N * N * 4);
  const a = mk(); const b = mk();
  const set = (arr, x, y, rgba) => arr.set(rgba, (y * N + x) * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { set(a, x, y, [240, 240, 240, 255]); set(b, x, y, [240, 240, 240, 255]); } // 같은 접시
  assert.equal(foodGrid(a, b, N), null, '다른 곳이 없으면 null');
  // 만두 셋(5×5) — 음식
  for (const [ox, oy] of [[6, 14], [14, 14], [22, 14]]) for (let y = oy; y < oy + 5; y++) for (let x = ox; x < ox + 5; x++) set(a, x, y, [200, 150, 60, 255]);
  // 외톨이 점(어긋난 테두리) · 위에 떠 있는 김(3×3 — 만두 둘레 밖)
  set(a, 2, 2, [0, 0, 0, 255]); set(a, 29, 30, [0, 0, 0, 255]);
  for (let y = 1; y < 4; y++) for (let x = 14; x < 17; x++) set(a, x, y, [255, 255, 255, 255]);
  for (let y = 1; y < 4; y++) for (let x = 14; x < 17; x++) set(b, x, y, [120, 120, 120, 255]);
  const g = foodGrid(a, b, N);
  assert.ok(g && g.N === N);
  const on = (x, y) => g.grid[y * N + x] === 1;
  assert.ok(on(8, 16) && on(16, 16) && on(24, 16), '만두 셋 다');
  assert.ok(!on(2, 2) && !on(29, 30), '외톨이 점은 버림');
  assert.ok(!on(15, 2), '떠 있는 김은 버림');
  // 투명 바탕에서 생긴 음식(알파만 다름 — 어두운 초콜릿이 투명 바탕 위에)도 음식
  const c = mk(); const d = mk();
  for (let y = 8; y < 20; y++) for (let x = 8; x < 20; x++) set(c, x, y, [10, 10, 10, 255]);
  const g2 = foodGrid(c, d, N);
  assert.ok(g2 && g2.grid[12 * N + 12] === 1);
  assert.equal(foodGrid(a, null, N), null);
  assert.equal(foodGrid(a.slice(0, 10), b, N), null);
});

test('🖼️ 가림 SVG — 꼴마다 · 입마다 숫자가 다 맞는 SVG(빈 값·NaN 없음) · 흐림은 이빨 자국 말고 · data: 주소는 따옴표 없이', () => {
  for (const st of EAT_STYLES) {
    for (const sd of SEEDS.slice(0, 3)) {
      const plan = eatPlan(st, sd, sd === 7 ? diskGrid(GRID_N, 50, 48, 30) : null);
      for (const t of [0.3, 1, 1.7, 2, 3, 3.6]) {
        const s = eatMaskSvg(st, t, plan);
        assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="100" height="100" viewBox="0 0 100 100" preserveAspectRatio="none"><defs>/);
        assert.match(s, /<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">/);
        assert.match(s, /<rect width="100" height="100" fill="#000" mask="url\(#m\)"\/><\/svg>$/);
        assert.doesNotMatch(s, /NaN|undefined|Infinity/, `${st} t=${t}`);
        assert.equal(/<filter id="b"/.test(s), !['hand', 'bar'].includes(st), `${st} 흐림`);
        const keepMode = ['soup', 'slurp', 'sip'].includes(st);
        assert.equal(s.includes('<rect x="-10" y="-10" width="120" height="120" fill="#fff"/>'), !keepMode, `${st} 지울 모양 꼴`);
        const css = eatMaskCss(st, t, plan);
        assert.match(css.image, /^url\("data:image\/svg\+xml,[^"']+"\)$/);
        assert.equal(decodeURIComponent(css.image.slice(24, -2)), s);
      }
    }
  }
  assert.deepEqual(eatMaskCss('fork', 0, null), { image: '', op: 1 });
  assert.deepEqual(eatMaskCss('fork', BITES, null), { image: '', op: 0 });
});

test('🍽️ 화면 조각 — 아래 다 먹은 그림 · 위 요리(가림·불투명도) · 넣은 재료·봉지 표는 가림 밖 · 🥤 빨대 · 김은 뜨거운 요리만(먹을수록 옅게) · 도구 자리', async () => {
  const { eatPicHtml, BITES: B2 } = await import('../js/cookview.js');
  assert.equal(B2, BITES, 'cookview도 같은 입 수');
  const steak = dishOf('pan', ['food_steak', 'base_salt']);
  const h0 = eatPicHtml(steak, 0, null);
  assert.match(h0, /^<span class="ck-pic ck-eatp is-fork"><img class="ck-eate" src="img\/cook\/steak_e\.webp" alt="" draggable="false" decoding="async"><span class="ck-eatf" style="opacity:1"><img src="img\/cook\/steak\.webp"/);
  assert.match(h0, /<span class="ck-eatfx" aria-hidden="true"><\/span><\/span>$/);
  assert.doesNotMatch(h0, /ck-steam|ck-straw/);
  const h2 = eatPicHtml(steak, 2, eatPlan('fork', 7, null));
  assert.match(h2, /<span class="ck-eatf" style="-webkit-mask-image:url\(&#34;data:image\/svg\+xml,[^"]+&#34;\);mask-image:url\(&#34;data:image\/svg\+xml,[^"]+&#34;\);opacity:1">/);
  // 넣은 재료 표는 가림 밖(요리 위에 남지 않게 다 먹으면 CSS가 흐린다)
  const mix = dishOf('pot', ['food_carrot', 'food_tomato']);
  const hm = eatPicHtml(mix, 1, null);
  assert.ok(hm.indexOf('class="ck-tops"') > hm.indexOf('</span>', hm.indexOf('class="ck-eatf"')), '재료 표는 .ck-eatf 밖');
  assert.match(hm, /is-soup/);
  assert.match(hm, /<span class="ck-steam" style="opacity:0\.75" aria-hidden="true"><i><\/i><i><\/i><i><\/i><\/span>/, '국은 김 · 한 입 먹으면 옅게');
  assert.doesNotMatch(eatPicHtml(mix, BITES, null), /ck-steam/, '다 먹으면 김 없음');
  const milk = dishOf('bowl', ['food_strawberry', 'food_milk']);
  assert.match(eatPicHtml(milk, 0, null), /is-sip.*<svg class="ck-straw"/);
  const bar = dishOf('ice', ['food_strawberry', 'food_milk']);
  assert.match(eatPicHtml(bar, 0, null), /is-bar/);
  // 이상한 그림 주소면 그림 없이(다 먹은 그림도 없음)
  const bad = eatPicHtml({ img: 'img/cook/../x.webp' }, 1, null);
  assert.doesNotMatch(bad, /<img/);
  assert.doesNotMatch(eatPicHtml(null, 0, null), /<img/);
});

test('🔗 잇기 — 먹기 흐름(첫 입에 길을 정해 그대로 · 그림 중엔 안 셈 · 마지막 입은 저장과 함께 · 「잘 먹었습니다!」 뒤 목록) · 소리 넷 · CSS(계속 도는 움직임 없음) · sw · 판 v470', () => {
  const cv = read('js/cookview.js');
  const fn = (head) => cv.slice(cv.indexOf(head), cv.indexOf('\n}\n', cv.indexOf(head)));
  const tap = fn('async function onBoxTap(');
  assert.match(tap, /const ea = \{ at, bites: 0, key, style: eatStyle\(key\), seed: eatSeed\(at\), plan: null, anim: false \};/);
  assert.match(tap, /eatPrep\(ea\);/);
  assert.match(tap, /if \(ea\.anim \|\| ea\.bites >= BITES\) return;/);
  assert.match(tap, /if \(!ea\.plan\) ea\.plan = eatPlan\(ea\.style, ea\.seed, null\);/);
  assert.match(tap, /const anim = eatBite\(b, ea, step\);/);
  assert.match(tap, /await Promise\.all\(\[anim, wait\(reduceMo\(\) \? 120 : EAT_MS\.lock\)\]\);[^\n]*\n      if \(ui\.eat === ea\) ea\.anim = false;/, '앞 입 그림이 끝나야 다음 입 (Codex 323 P2)');
  assert.match(fn('function growMask('), /if \(food\.isConnected && mine\(\)\) setEatMask\(food, style, to, plan\);/, '옛 그림은 새 가림을 덮지 않는다');
  assert.match(tap, /if \(stopBtn\) stopBtn\.hidden = true;/);
  assert.match(tap, /if \(!ui\.open \|\| ui\.seq !== seq \|\| ui\.eat !== ea\) return;\n    if \(!r \|\| !r\.ok\) \{ ui\.eat = null; say\(COOK_WHY\[r && r\.why\] \|\| COOK_WHY\.save\); drawBox\(\); focusBox\(at\); return; \}\n    eatClean\(b\);/);
  assert.match(tap, /await wait\(EAT_MS\.clean\);[^\n]*\n    if \(!ui\.open \|\| ui\.seq !== seq \|\| ui\.eat !== ea\) return;\n    ui\.eat = null;\n    drawBox\(\);/);
  assert.match(fn('async function eatPrep('), /if \(ui\.eat === e && !e\.plan && e\.bites === 0\) e\.plan = eatPlan\(e\.style, e\.seed, g\);/, '첫 입 뒤엔 길을 바꾸지 않는다');
  assert.match(fn('async function eatGridOf('), /if \(g\) eatGrids\.set\(key, g\);/, '못 읽은 것은 담지 않는다');
  assert.match(fn('function drawBox('), /\$\{eatPicHtml\(dish, ui\.eat\.bites, ui\.eat\.plan\)\}/);
  assert.match(fn('function drawBox('), /<p class="ck-eatg">\$\{esc\(EAT_GUIDE\[st\]\)\}<\/p>/);
  assert.match(fn('function drawBox('), /im\.addEventListener\('error', \(\) => im\.remove\(\), \{ once: true \}\)/);
  assert.match(fn('function eatBite('), /sound\(eatSound\(e\.key\)\);/);
  assert.match(fn('function eatBite('), /growMask\(food, e\.style, step - 1, step, e\.plan, still \? 0 : step >= BITES \? EAT_MS\.last : EAT_MS\.grow\)\.then\(res\);/);
  assert.match(fn('function growMask('), /setTimeout\(end, ms \+ 250\);/, '숨은 탭에서도 끝난다');
  assert.match(fn('function steamAgain('), /if \(step >= BITES\) \{ s\.remove\(\); return; \}/);
  assert.match(cv, /^export \{ BITES \};$/m);
  // 소리 넷
  for (const k of ['munch', 'crunch', 'slurp', 'sip']) assert.equal(typeof sfx[k], 'function', k);
  assert.doesNotThrow(() => { sfx.munch(); sfx.crunch(); sfx.slurp(); sfx.sip(); }, '소리 장치가 없어도 조용히');
  // CSS
  const css = read('css/style.css');
  for (const c of ['.ck-eatf', '.ck-eatfx', '.ck-ut', '.ck-ut .ck-utsvg', '.ck-bit', '.ck-steam', '.ck-steam i', '.ck-eatok', '.ck-eatok b', '.ck-pic .ck-straw']) assert.ok(css.includes(`\n${c} {`), c);
  assert.match(css, /\.ck-steam i \{[^}]*animation: ck-steam 2\.6s ease-out 3 both;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.ck-steam \{ display: none; \} \.ck-eatok b \{ animation: none; \} \}/);
  assert.doesNotMatch(css, /\.ck-eat[a-z]*[^{\n]*\{[^}]*infinite/, '먹기에 계속 도는 움직임 없음');
  assert.doesNotMatch(css, /\.ck-eatpic\.is-b[12]/, '옛 둥근 구멍 가림은 없앴다');
  // sw · 판
  const sw = read('sw.js');
  assert.match(sw, /^ {2}'\.\/js\/cookeat\.js',/m);
  const ver = (v) => Number(String(v || '').slice(1));
  assert.ok(ver((/CACHE_VERSION = '(v\d+)'/.exec(sw) || [])[1]) >= 470);
  assert.ok(ver((/APP_VERSION = '(v\d+)'/.exec(read('js/version.js')) || [])[1]) >= 470);
  assert.doesNotMatch(read('js/cookeat.js'), /^import /m, 'cookeat는 아무것도 import하지 않는다');
});

test('🧹 음식 자리 ② — 큰 음식 하나 위에 떠 있는 김(가장 큰 덩어리 둘레 밖)은 빼고 · 음식 둘레 안의 작은 잡음 덩이(6칸 아래)도 뺀다', () => {
  const N = 40;
  const mk = () => new Uint8ClampedArray(N * N * 4);
  const set = (arr, x, y, rgba) => arr.set(rgba, (y * N + x) * 4);
  const a = mk(); const b = mk();
  // 도넛 꼴 음식(16×16 · 두께 4) — 가운데 구멍 8×8
  for (let y = 12; y < 28; y++) for (let x = 12; x < 28; x++) if (x < 16 || x >= 24 || y < 16 || y >= 24) set(a, x, y, [200, 120, 50, 255]);
  // 구멍 한가운데 3×3 잡음 — 깎고 불리면 5칸(6칸 아래) · 둘레 안
  for (let y = 19; y < 22; y++) for (let x = 19; x < 22; x++) set(a, x, y, [90, 90, 90, 255]);
  // 위에 떠 있는 김 4×4 — 둘레 밖 · 크기는 6칸 넘게
  for (let y = 2; y < 6; y++) for (let x = 18; x < 22; x++) set(a, x, y, [235, 235, 245, 255]);
  const g = foodGrid(a, b, N);
  const on = (x, y) => g.grid[y * N + x] === 1;
  assert.ok(on(13, 13) && on(26, 26), '도넛은 음식');
  assert.ok(!on(20, 20), '둘레 안 작은 잡음은 버림');
  assert.ok(!on(19, 3) && !on(20, 4), '떠 있는 김은 버림');
});

test('🗺️ 먹는 길 ② — 새 입은 아직 안 먹은 음식을 먹는다(먹은 칸은 지워 가며 가장자리를 다시 찾는다)', () => {
  const N = GRID_N;
  const bar = { grid: new Uint8Array(N * N), N };
  for (let i = 0; i < N * N; i++) { const x = i % N; const y = Math.floor(i / N); if (x >= 5 && x < 43 && y >= 21 && y < 27) bar.grid[i] = 1; }
  const cells = gridCells(bar);
  for (const st of ['fork', 'scoop', 'hand', 'pick']) {
    for (const sd of [...SEEDS, 3, 4, 5, 6, 8, 9, 10, 11]) {
      const plan = eatPlan(st, sd, bar);
      let before = [];
      for (let k = 1; k < BITES; k++) {
        const all = eatShapes(st, k, plan).holes;
        const mineShapes = all.slice(before.length);
        const eatenBefore = (q) => before.some((o) => inShape(o, q[0], q[1]));
        const left = cells.filter((q) => !eatenBefore(q));
        if (left.length >= cells.length * 0.25) {
          const mine = cells.filter((q) => mineShapes.some((o) => inShape(o, q[0], q[1])));
          const fresh = mine.filter((q) => !eatenBefore(q));
          assert.ok(mine.length > 0 && fresh.length >= mine.length * 0.3, `${st} 씨앗 ${sd} ${k}입: 새 음식 ${fresh.length}/${mine.length}`);
        }
        before = all;
      }
    }
  }
});
