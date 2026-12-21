// 😋 먹기 — 꼴 · 자국 · 도구 (v470 · 2026-12-20 아버님 「먹을 때 종이 자르듯 사라져 디테일이 없다 — 실감 나게」 → 기본안 「빈 그릇까지 제대로」 · 12-21 「먹기 효과 먼저」)
// 요리 그림 아래에 「다 먹은 그림」(img/cook/<그림>_e.webp — 같은 그릇·같은 자리 · 아이스바는 막대만)을 깔고, 위 그림(음식)만 한 입씩 사라진다 — 그릇은 그대로 남는다
// (옛 판 v465는 그림 통째로 둥근 구멍이 두 번 뚫리고 세 번째에 사라졌다 — 접시까지 함께 잘려 종이를 오린 것 같았다)
//   🍴 fork  접시 요리 — 포크로 한 덩이씩(울퉁불퉁한 가장자리)      🥢 pick  집어 먹는 요리 — 젓가락으로 조각 둘씩
//   ✋ hand  손으로 드는 요리 — 가장자리부터 이빨 자국               🥄 scoop 숟가락 요리 — 한 숟갈씩
//   🥄 soup  국물 — 국 높이가 내려가듯 가운데로 줄어듦              🥢 slurp 면 — 후루룩, 가운데로 줄어듦
//   🥤 sip   마실 것 — 빨대로 위에서부터 내려감                      🍡 bar   아이스바 — 위에서부터 이빨 자국
// 가림은 SVG 한 장(eatMaskSvg) — 자국 모양(eatShapes)을 그려 data: 주소로 준다(화면은 mask-image) · 한 입은 사이 값(t = 1.4 …)으로 자라게 그린다
// ★ 이 파일은 아무것도 import하지 않는다 — 시험이 그대로 부른다

/** 다 먹는 데 드는 한 입 */
export const BITES = 4;
/** 움직임 시간(ms) — 도구가 오기 · 자국이 자라기 · 마지막 한 입(남은 것이 사라짐) · 도구가 떠나기 · 다음 톡까지 · 「잘 먹었습니다!」 보이기 */
export const EAT_MS = { come: 220, grow: 260, last: 420, lift: 380, lock: 480, clean: 1300 };

/** 꼴마다 요리 그림 열쇠 — 요리 그림이 늘면 여기에도 (시험이 빠짐없이 본다) */
const GROUPS = {
  sip: ['strawmilk', 'bananamilk', 'orangeade', 'shake', 'chocomilk', 'lemonade'],
  bar: ['strawbar', 'orangebar', 'melonbar', 'chocobanana', 'mintbar', 'mix_ice'],
  slurp: ['ramen_red', 'ramen_white', 'ramen_udon', 'ramen_jjajang', 'ramen_fried', 'ramen_cream', 'ramen_bibim'],
  soup: ['hwachae', 'manduguk', 'mix_pot', 'fish_spicy', 'fish_clear', 'eomuktang', 'kongnamulguk'],
  scoop: ['fruitsalad', 'vegsalad', 'boiledegg', 'eggjjim', 'milkbingsu', 'bibimbap', 'soyeggrice', 'grapejelly', 'curryrice', 'mix_bowl', 'ramen_raw', 'eggrice', 'omurice', 'kimchirice'],
  hand: ['cheesetoast', 'garlicbread', 'pizzatoast', 'hotpizza', 'yakionigiri', 'chickenjorim', 'teriyaki', 'spicychicken'],
  pick: ['gunmandu', 'bulgogi', 'broccoli', 'garlicshrimp', 'shrimpbutter', 'grillfish', 'fish_grill', 'fish_braise', 'fish_butter', 'fish_stir', 'fish_sukhoe', 'tomegg', 'mix_pan', 'tteokbokki'],
  fork: ['steak', 'omelet', 'friedegg', 'frenchtoast', 'pancake', 'mess'],
};
/** 먹는 꼴 여덟 */
export const EAT_STYLES = Object.freeze(Object.keys(GROUPS));
const STYLE_OF = {};
for (const s of EAT_STYLES) for (const k of GROUPS[s]) STYLE_OF[k] = s;
/** 꼴을 정해 둔 요리 그림 열쇠 */
export const EAT_KEYS = Object.freeze(Object.keys(STYLE_OF));
/** 먹는 동안 김이 나는 요리 */
const HOT = new Set(['manduguk', 'mix_pot', 'fish_spicy', 'fish_clear', 'fish_braise', 'eggjjim', 'curryrice', 'chickenjorim', 'gunmandu', 'hotpizza',
  'ramen_red', 'ramen_white', 'ramen_udon', 'ramen_jjajang', 'ramen_fried', 'ramen_cream', 'tteokbokki', 'kimchirice', 'eomuktang', 'kongnamulguk']);
/** 손으로 들지만 부드러운 것(바삭 대신 냠냠) · 그릇이지만 바삭한 것 */
const SOFT_HAND = new Set(['chickenjorim', 'teriyaki', 'spicychicken', 'yakionigiri']);
const CRISP = new Set(['ramen_raw']);

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/** 그림 주소 → 그림 열쇠 ('img/cook/eggrice.webp' → 'eggrice' · 다 먹은 그림·이상한 주소면 '') */
export function imgKey(img) {
  const m = /^img\/cook\/([a-z0-9_]+)\.webp$/.exec(String(img || ''));
  return m && !m[1].endsWith('_e') ? m[1] : '';
}
/** 다 먹은 그림 주소 (그림 열쇠가 없으면 '') */
export const eatImg = (key) => (/^[a-z0-9_]+$/.test(String(key || '')) ? `img/cook/${key}_e.webp` : '');
/** 먹는 꼴 (모르는 그림은 🍴 포크) */
export const eatStyle = (key) => (own(STYLE_OF, key) ? STYLE_OF[key] : 'fork');
/** 먹는 동안 김이 나나 */
export const isHot = (key) => HOT.has(key);
/** 한 입 소리 (sfx 이름) */
export function eatSound(key) {
  const s = eatStyle(key);
  if (CRISP.has(key)) return 'crunch';
  if (s === 'hand') return SOFT_HAND.has(key) ? 'munch' : 'crunch';
  return { fork: 'munch', pick: 'munch', scoop: 'munch', soup: 'slurp', slurp: 'slurp', sip: 'sip', bar: 'crunch' }[s];
}
/** 한 입 말 · 먹는 법 안내 · 다 먹은 말 */
export const EAT_WORD = { fork: '냠!', pick: '냠!', hand: '앙!', scoop: '냠냠!', soup: '호로록!', slurp: '후루룩!', sip: '쭈욱~', bar: '아삭!' };
export const EAT_GUIDE = {
  fork: '🍴 포크로 콕! 요리를 톡톡 눌러 먹어요',
  pick: '🥢 젓가락으로 집어 먹어요 — 요리를 톡톡',
  hand: '손으로 들고 앙! 요리를 톡톡 눌러 먹어요',
  scoop: '🥄 숟가락으로 떠먹어요 — 요리를 톡톡',
  soup: '🥄 숟가락으로 호로록 — 요리를 톡톡',
  slurp: '🥢 젓가락으로 후루룩 — 요리를 톡톡',
  sip: '빨대로 쭉 — 컵을 톡톡 눌러 마셔요',
  bar: '위에서부터 아삭! 톡톡 눌러 먹어요',
};
export const EAT_DONE = '잘 먹었습니다!';
/** 꼴마다 도구 ('' = 도구 없이 — 손·빨대·아이스바) */
export const UTENSIL = { fork: 'fork', pick: 'chop', hand: '', scoop: 'spoon', soup: 'spoon', slurp: 'chop', sip: '', bar: '' };
/** 그림에서 색을 못 읽을 때 부스러기·국물 색 */
export const EAT_TINT = { fork: '#c58b4e', pick: '#c0703a', hand: '#d9a25f', scoop: '#e2c48d', soup: '#d9b26a', slurp: '#e9c46a', sip: '#ffffff', bar: '#f1f3f5' };

// ── 도구 그림 (40×140 · 끝 = 아래 가운데 · 화면이 끝을 축으로 기울인다) — 떠 간 음식(.ck-ld)은 --ld 색 ──
const METAL = '<linearGradient id="ck-utm" x1="0" x2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".55" stop-color="#c5ccd4"/><stop offset="1" stop-color="#8f99a4"/></linearGradient>';
export const UTENSIL_SVG = {
  spoon: `<svg class="ck-utsvg" viewBox="0 0 40 140" aria-hidden="true"><defs>${METAL}</defs><path d="M17.2 2h5.6l1.3 84h-8.2z" fill="url(#ck-utm)" stroke="#7d8792" stroke-width=".8"/>`
    + '<ellipse cx="20" cy="114" rx="13" ry="23" fill="url(#ck-utm)" stroke="#7d8792" stroke-width=".8"/><ellipse class="ck-ld" cx="20" cy="118" rx="9.6" ry="15.5" style="fill:var(--ld,#d9b26a)"/></svg>',
  fork: `<svg class="ck-utsvg" viewBox="0 0 40 140" aria-hidden="true"><defs>${METAL}</defs><path d="M17.5 2h5l1 80h-7z" fill="url(#ck-utm)" stroke="#7d8792" stroke-width=".8"/>`
    + '<path d="M8.5 98Q9 84 20 82Q31 84 31.5 98z" fill="url(#ck-utm)" stroke="#7d8792" stroke-width=".8"/>'
    + [9, 15.1, 21.2, 27.3].map((x) => `<rect x="${x}" y="95" width="3.6" height="42" rx="1.8" fill="url(#ck-utm)" stroke="#7d8792" stroke-width=".6"/>`).join('')
    + '<path class="ck-ld" d="M7 110q13-9 26 0q-2 11-13 11q-11 0-13-11z" style="fill:var(--ld,#c58b4e)"/></svg>',
  chop: '<svg class="ck-utsvg" viewBox="0 0 40 140" aria-hidden="true" overflow="visible"><path d="M9.5 0h5.6l4.8 138h-1.5z" fill="#c8955a" stroke="#8a5a2b" stroke-width=".6"/>'
    + '<path d="M25.5 0h5.6l-8.8 138h-1.5z" fill="#d6a76c" stroke="#8a5a2b" stroke-width=".6"/>'
    + '<g class="ck-ld ck-ldn" fill="none" stroke-linecap="round" style="stroke:var(--ld,#e9c46a)"><path d="M17 132q-6 12 1 24q5 9-1 18" stroke-width="2.6"/><path d="M20.5 133q5 12-1 25q-5 9 2 17" stroke-width="2.6"/><path d="M23 132q7 10 1 22q-4 8 2 16" stroke-width="2.4"/></g>'
    + '<ellipse class="ck-ld ck-ldp" cx="20.5" cy="135" rx="7.5" ry="5.5" style="fill:var(--ld,#c0703a)"/></svg>',
};
/** 🥤 빨대 (마실 것 그림 위 · 100×100) */
export const STRAW_SVG = '<svg class="ck-straw" viewBox="0 0 100 100" aria-hidden="true"><path d="M62 -3L55 60" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round"/>'
  + '<path d="M62 -3L55 60" stroke="#ef5a6f" stroke-width="4.2" stroke-dasharray="4 4" stroke-linecap="butt"/><path d="M61.2 -3L54.3 60" stroke="#ffffff" stroke-width=".8" opacity=".7"/></svg>';

// ── 자국 모양 ──
/** 그 판의 씨앗 (보관한 시각 at → 32비트) — 같은 요리는 늘 같은 자국 · 요리마다 다른 쪽부터 */
export function eatSeed(at) {
  const n = Math.floor(Math.abs(Number(at) || 0));
  return ((n ^ Math.floor(n / 65536) ^ 0x9e3779b9) >>> 0) || 1;
}
function rng(seed) {
  let s = (seed >>> 0) || 0x2545f491;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const clampT = (t) => Math.max(0, Math.min(BITES, Number.isFinite(Number(t)) ? Number(t) : 0));
/** 사이 값 — arr[0..BITES] 를 t로 */
function lerpAt(arr, t) {
  const i = Math.max(0, Math.min(arr.length - 2, Math.floor(t)));
  return arr[i] + (arr[i + 1] - arr[i]) * (t - i);
}
const easeOut = (f) => 1 - (1 - f) * (1 - f);
const isChunk = (st) => st === 'fork' || st === 'pick' || st === 'hand' || st === 'scoop';
const styleOk = (style) => (EAT_STYLES.includes(style) ? style : 'fork');

// ── 음식 자리 — 요리 그림과 다 먹은 그림을 견주어(그림마다 음식 크기·자리가 달라서 · 접시 가운데에 구멍이 뚫리지 않게 가장자리부터) ──
/** 견줄 칸 수 (N×N) · 다르다고 볼 색 차이 */
export const GRID_N = 48;
const DIFF = 44;
const near4 = (g, N, i, all) => {
  const x = i % N;
  const y = (i - x) / N;
  const nb = [x > 0 ? g[i - 1] : all ? 1 : 0, x < N - 1 ? g[i + 1] : all ? 1 : 0, y > 0 ? g[i - N] : all ? 1 : 0, y < N - 1 ? g[i + N] : all ? 1 : 0];
  return all ? nb.every(Boolean) : nb.some(Boolean);
};
/**
 * 음식 자리 (순수) — 요리 그림 a와 다 먹은 그림 b의 RGBA(같은 N×N · 0~255)를 견주어 다른 칸 = 음식
 * 외톨이 칸(그릇이 조금 어긋난 곳)은 깎았다가 다시 불려 지운다 · 음식이 너무 적으면 null → { grid: Uint8Array(N*N) 0/1, N }
 */
export function foodGrid(a, b, N = GRID_N) {
  const len = N * N;
  if (!a || !b || a.length < len * 4 || b.length < len * 4) return null;
  const raw = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    const p = i * 4;
    const al = Math.max(a[p + 3], b[p + 3]) / 255;
    const col = Math.max(Math.abs(a[p] - b[p]), Math.abs(a[p + 1] - b[p + 1]), Math.abs(a[p + 2] - b[p + 2])) * al;
    raw[i] = col + Math.abs(a[p + 3] - b[p + 3]) > DIFF ? 1 : 0;
  }
  const er = raw.map((v, i) => (v && near4(raw, N, i, true) ? 1 : 0));
  const grid = keepBig(er.map((v, i) => (v || near4(er, N, i, false) ? 1 : 0)), N);
  let n = 0;
  for (const v of grid) n += v;
  return n >= len * 0.02 ? { grid, N } : null;
}
/**
 * 이어진 덩어리 가운데 작은 것(가장 큰 덩어리의 5% 아래 · 6칸 아래)은 버린다 — 그릇 테두리가 조금 어긋나 생긴 점이 「음식」으로 잡히지 않게
 * 큰 덩어리들(가장 큰 것의 30% 넘게 — 만두 여러 개도 다)의 둘레 밖에 따로 떠 있는 것(그림 속 김·「?」)도 버린다 — 첫 입에 김을 먹지 않게
 */
function keepBig(g, N) {
  const lab = new Int32Array(g.length).fill(-1);
  const comp = [];
  for (let i = 0; i < g.length; i++) {
    if (!g[i] || lab[i] >= 0) continue;
    const id = comp.length;
    const stack = [i];
    lab[i] = id;
    const c0 = { n: 0, x0: N, x1: -1, y0: N, y1: -1 };
    while (stack.length) {
      const c = stack.pop();
      const x = c % N;
      const y = (c - x) / N;
      c0.n += 1;
      c0.x0 = Math.min(c0.x0, x); c0.x1 = Math.max(c0.x1, x); c0.y0 = Math.min(c0.y0, y); c0.y1 = Math.max(c0.y1, y);
      for (const d of [x > 0 ? c - 1 : -1, x < N - 1 ? c + 1 : -1, c - N, c + N]) {
        if (d >= 0 && d < g.length && g[d] && lab[d] < 0) { lab[d] = id; stack.push(d); }
      }
    }
    comp.push(c0);
  }
  const big = comp.reduce((m, c) => Math.max(m, c.n), 0);
  const core = comp.filter((c) => c.n >= big * 0.3);
  const box = { x0: Math.min(...core.map((c) => c.x0)) - 2, x1: Math.max(...core.map((c) => c.x1)) + 2, y0: Math.min(...core.map((c) => c.y0)) - 2, y1: Math.max(...core.map((c) => c.y1)) + 2 };
  const ok = comp.map((c) => c.n >= Math.max(6, big * 0.05) && c.x1 >= box.x0 && c.x0 <= box.x1 && c.y1 >= box.y0 && c.y0 <= box.y1);
  return g.map((v, i) => (v && ok[lab[i]] ? 1 : 0));
}
/** 남은 음식 칸의 가운데·넓이(0~100 단위) · 바깥 둘레(칸 끝까지 — 어긋난 점은 keepBig이 이미 걸렀다 · 둘레가 작으면 첫 입에 가장자리가 한 줄 먼저 사라진다) */
function gridStat(grid, N) {
  const cell = 100 / N;
  const xs = [];
  const ys = [];
  for (let i = 0; i < grid.length; i++) if (grid[i]) { xs.push(((i % N) + 0.5) * cell); ys.push((Math.floor(i / N) + 0.5) * cell); }
  if (!xs.length) return null;
  const lo = (arr) => arr.reduce((p, v) => Math.min(p, v), Infinity) - cell / 2;
  const hi = (arr) => arr.reduce((p, v) => Math.max(p, v), -Infinity) + cell / 2;
  return { n: xs.length, area: xs.length * cell * cell, mx: xs.reduce((p, v) => p + v, 0) / xs.length, my: ys.reduce((p, v) => p + v, 0) / ys.length, x0: lo(xs), x1: hi(xs), y0: lo(ys), y1: hi(ys) };
}

/** 그림을 못 견줬을 때 덩이 자리(0~100) — 한 입마다 다른 자리 · 🥢 pick은 둘씩 */
const AT = {
  fork: [[66, 42], [40, 60], [42, 36]],
  pick: [[64, 38], [36, 58], [58, 62], [38, 36], [52, 50], [70, 56]],
  hand: [[86, 38], [15, 64], [50, 11]],
  scoop: [[60, 42], [40, 52], [50, 32]],
};
/** 덩이 꼴 — 한 입 크기(음식 넓이에 견준 몫) · 가장자리에서 안으로 들어간 몫(✋ 이빨 자국은 가장자리 바로 안 — 가장자리를 둥글게 물어 낸다) · 한 번에 덩이 수 · 못 견줬을 때 크기 · 가장자리를 걸친다고 볼 음식 몫 끝(물린 원 가운데 음식이 이만큼 아래) */
const BITE = {
  fork: { k: 1, in: 0.3, n: 1, r: 13, edge: 0.75 },
  pick: { k: 0.78, in: 0.2, n: 2, r: 9.3, edge: 0.75 },
  hand: { k: 1.05, in: 0.05, n: 1, r: 16.5, edge: 0.6 },
  scoop: { k: 0.95, in: 0.45, n: 1, r: 12, edge: 0.8 },
};
/** 🥄🥢 남은 국물·면 몫 · 🥤 마신 높이 몫 · 🍡 먹은 높이 몫 (t = 0 … BITES) */
const BOWL_F = [1, 0.78, 0.6, 0.4, 0];
const SIP_F = [0, 0.3, 0.52, 0.74, 1];
const BAR_F = [0, 0.3, 0.52, 0.74, 1];
/** 가장자리 흐림(SVG 흐림 크기) — 이빨 자국은 또렷하게 */
const BLUR = { fork: 0.6, pick: 0.5, hand: 0, scoop: 0.9, soup: 1.4, slurp: 0.8, sip: 0.6, bar: 0 };

/**
 * 먹는 길 (순수) — 한 판 동안 그대로 쓴다(자국이 중간에 튀지 않게)
 * food = foodGrid(...) | null(그림을 못 견줬으면 정해 둔 자리)
 * 덩이 꼴 → { style, seed, chunks: [[{ x, y, R, s }...] × (BITES−1)], mid } — 덩이마다 남은 음식의 가장자리(방향은 황금각으로 돌며) · 먹은 칸은 지워 가며
 * 🥄🥢 국물·면 → { cx, cy, rx, ry, dy } · 🥤🍡 → { top, bottom, cx, w }
 */
export function eatPlan(style, seed = 1, food = null) {
  const st = styleOk(style);
  const sd = (Number(seed) >>> 0) || 1;
  const f = food && food.grid && food.N ? food : null;
  const s0 = f ? gridStat(f.grid, f.N) : null;
  if (st === 'soup' || st === 'slurp') {
    if (!s0) return { style: st, seed: sd, cx: 50, cy: 44, rx: 50, ry: 37, dy: 12 };
    return { style: st, seed: sd, cx: (s0.x0 + s0.x1) / 2, cy: (s0.y0 + s0.y1) / 2, rx: ((s0.x1 - s0.x0) / 2) * 1.04 + 1, ry: ((s0.y1 - s0.y0) / 2) * 1.04 + 1, dy: (s0.y1 - s0.y0) * 0.2 };
  }
  if (st === 'sip' || st === 'bar') {
    if (!s0) return st === 'sip' ? { style: st, seed: sd, top: 6, bottom: 96, cx: 50, w: 40 } : { style: st, seed: sd, top: 0, bottom: 74, cx: 50, w: 36 };
    return { style: st, seed: sd, top: s0.y0 - 1, bottom: s0.y1 + 1, cx: (s0.x0 + s0.x1) / 2, w: Math.max(12, s0.x1 - s0.x0) };
  }
  const B = BITE[st];
  const r = rng((sd ^ 0x2c1b3c6d) >>> 0);
  const chunks = [];
  if (!s0) {
    const flip = (sd & 1) === 1;
    for (let k = 0; k < BITES - 1; k++) {
      const pts = st === 'pick' ? [AT.pick[k * 2], AT.pick[k * 2 + 1]] : [AT[st][k]];
      chunks.push(pts.map(([x, y]) => ({ x: (flip ? 100 - x : x) + (r() * 2 - 1) * 2.5, y: y + (r() * 2 - 1) * 2.5, R: B.r * (0.92 + r() * 0.16), s: (r() * 4294967296) >>> 0 })));
    }
    return { style: st, seed: sd, chunks, mid: [50, 50] };
  }
  const N = f.N;
  const cell = 100 / N;
  const left = Uint8Array.from(f.grid);
  const R0 = Math.max(6, Math.min(24, 0.373 * Math.sqrt(s0.area) * B.k));
  const th0 = r() * Math.PI * 2;
  let mid = [s0.mx, s0.my];
  for (let k = 0; k < BITES - 1; k++) {
    const bites = [];
    for (let m = 0; m < B.n; m++) {
      const st1 = gridStat(left, N);
      const R = R0 * (0.9 + r() * 0.2);
      const s = (r() * 4294967296) >>> 0;
      if (!st1) { bites.push({ x: mid[0], y: mid[1], R, s }); continue; }
      const th = th0 + (k * B.n + m) * 2.39996;
      const c = Math.cos(th);
      const sn = Math.sin(th);
      // 자리 고르기 — 음식 가장자리를 걸치는 자리(물린 원의 일부가 음식 밖 — 접시 가운데 구멍이 아니라 「베어 문」 자국) 가운데
      // 점수 = 아직 안 먹은 음식을 무는 칸 수 − 그 쪽 끝에서 들어간 깊이(칸마다 1.5) — 앞 입이 남긴 작은 귀퉁이보다 음식이 많은 곳을 · 걸치는 자리가 없으면 점수만으로
      const cx = (i) => ((i % N) + 0.5) * cell;
      const cy = (i) => (Math.floor(i / N) + 0.5) * cell;
      const proj = (i) => (cx(i) - st1.mx) * c + (cy(i) - st1.my) * sn;
      let best = -Infinity;
      for (let i = 0; i < left.length; i++) if (left[i]) best = Math.max(best, proj(i));
      // 그릴 자국 모양 그대로(본 — 가운데 0,0) 칸을 센다 · 지운다 (Codex 323 P3 — 원으로 셈하면 이빨·숟가락 자국 밖 칸이 남거나 안 먹은 칸이 지워졌다)
      const tpl = chunkShapes(st, { x: 0, y: 0, R, s }, 1);
      const ext = tpl.reduce((e, q) => Math.max(e, Math.hypot(q.x, q.y) + (q.c === 'ellipse' ? Math.max(q.rx, q.ry) : q.r)), 0);
      const covered = (bx, by, fn) => {
        const gx0 = Math.max(0, Math.floor((bx - ext) / cell));
        const gx1 = Math.min(N - 1, Math.ceil((bx + ext) / cell));
        const gy0 = Math.max(0, Math.floor((by - ext) / cell));
        const gy1 = Math.min(N - 1, Math.ceil((by + ext) / cell));
        for (let gy = gy0; gy <= gy1; gy++) {
          for (let gx = gx0; gx <= gx1; gx++) {
            const px = (gx + 0.5) * cell - bx;
            const py = (gy + 0.5) * cell - by;
            if (tpl.some((q) => inBite(q, px, py))) fn(gy * N + gx);
          }
        }
      };
      let full = 0;
      covered(50, 50, () => { full += 1; }); // 자국 넓이(칸) — 가운데에 두면 다 들어간다
      const bite = (bx, by) => {
        let got = 0;
        covered(bx, by, (i) => { if (left[i]) got += 1; });
        return got;
      };
      let x = st1.mx;
      let y = st1.my;
      let most = -Infinity;
      let edge = false;
      for (let i = 0; i < left.length; i++) {
        if (!left[i] || ((i % N) + Math.floor(i / N)) % 2) continue; // 자리 후보는 한 칸 걸러(셈을 반으로)
        const dx = st1.mx - cx(i);
        const dy = st1.my - cy(i);
        const d = Math.hypot(dx, dy) || 1;
        const bx = cx(i) + (dx / d) * R * B.in;
        const by = cy(i) + (dy / d) * R * B.in;
        const got = bite(bx, by);
        const isEdge = got <= full * B.edge;
        const score = got - (1.5 * (best - proj(i))) / cell;
        if ((isEdge && !edge) || (isEdge === edge && score > most)) { most = score; x = bx; y = by; edge = isEdge; }
      }
      bites.push({ x, y, R, s });
      covered(x, y, (i) => { left[i] = 0; });
    }
    chunks.push(bites);
    const st2 = gridStat(left, N);
    if (st2) mid = [st2.mx, st2.my];
  }
  return { style: st, seed: sd, chunks, mid };
}
const planOk = (plan, style) => (plan && plan.style === style ? plan : eatPlan(style, plan && plan.seed, null));

/** 자국 본 모양 안인가 (가운데 0,0 기준 · px,py) */
function inBite(q, px, py) {
  if (q.c === 'circle') return (px - q.x) ** 2 + (py - q.y) ** 2 <= q.r * q.r;
  return ((px - q.x) / q.rx) ** 2 + ((py - q.y) / q.ry) ** 2 <= 1;
}
/** 한 덩이(자란 몫 g) → 모양들 */
function chunkShapes(style, b, g) {
  const r = rng(b.s || 1);
  const j = () => r() * 2 - 1;
  const R = b.R;
  const out = [];
  const blob = (main, n, dist, rad) => {
    out.push({ c: 'circle', x: b.x, y: b.y, r: main * R * g });
    const a0 = r() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * Math.PI * 2) / n + j() * 0.4;
      const d = (dist + j() * 0.11) * R * g;
      out.push({ c: 'circle', x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d, r: Math.max(0.5, (rad + j() * 0.1) * R * g) });
    }
  };
  if (style === 'hand') {
    // 이빨 자국 — 큰 원 둘레에 작은 원(이) 열둘을 겹쳐 가장자리를 물결로
    out.push({ c: 'circle', x: b.x, y: b.y, r: R * g });
    const a0 = r() * 0.5;
    for (let i = 0; i < 12; i++) {
      const a = a0 + (i * Math.PI) / 6;
      out.push({ c: 'circle', x: b.x + Math.cos(a) * R * g, y: b.y + Math.sin(a) * R * g, r: 0.175 * R * g });
    }
  } else if (style === 'scoop') {
    const rx = R * g;
    const ry = 0.74 * R * g;
    out.push({ c: 'ellipse', x: b.x, y: b.y, rx, ry });
    for (let i = 0; i < 3; i++) {
      const a = r() * Math.PI * 2;
      out.push({ c: 'circle', x: b.x + Math.cos(a) * rx * 0.85, y: b.y + Math.sin(a) * ry * 0.85, r: Math.max(0.5, (0.38 + j() * 0.08) * R * g) });
    }
  } else if (style === 'pick') blob(0.75, 3, 0.47, 0.47);
  else blob(0.7, 5, 0.5, 0.43);
  return out;
}
/** 고르지 않은 둥근 줄(🥄🥢 남은 국물·면) — 꼭짓점마다 흔들림(씨앗마다 같고, 줄어들어도 모양은 그대로) */
function bowlBlob(seed, cx, cy, rx, ry, jit) {
  const r = rng((seed ^ 0x51ed270b) >>> 0);
  const N = 24;
  const raw = Array.from({ length: N }, () => r() * 2 - 1);
  const pts = [];
  for (let i = 0; i < N; i++) {
    const n = (raw[(i + N - 1) % N] + raw[i] * 2 + raw[(i + 1) % N]) / 4;
    const a = (i / N) * Math.PI * 2;
    const k = 1 + jit * n;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return { c: 'poly', pts, smooth: true };
}
/** 🥤 높이 · 🍡 먹은 높이 (t) */
const sipLevel = (p, t) => p.top + (p.bottom - p.top) * lerpAt(SIP_F, t);
const barLevel = (p, t) => p.top + (p.bottom - p.top) * lerpAt(BAR_F, t);

/**
 * 자국 모양 (순수) — t = 먹은 입 수(0~BITES · 사이 값이면 자라는 중) · plan = eatPlan(그 꼴)
 * → { holes: 지울 모양들, keep: 남길 모양들 | null(지울 모양으로), blur, op: 음식 그림 불투명도 }
 * 모양 = { c:'circle', x, y, r } | { c:'ellipse', x, y, rx, ry } | { c:'poly', pts, smooth } (0~100)
 */
export function eatShapes(style, t, plan = null) {
  const st = styleOk(style);
  const p = planOk(plan, st);
  const T = clampT(t);
  const out = { holes: [], keep: null, blur: BLUR[st], op: 1 };
  if (T <= 0) return out;
  if (T >= BITES) { out.op = 0; return out; }
  if (st === 'soup' || st === 'slurp') {
    const f = lerpAt(BOWL_F, T);
    out.keep = f * p.rx < 0.6 ? [] : [bowlBlob(p.seed, p.cx, p.cy + (p.dy * T) / BITES, p.rx * f, p.ry * f, st === 'soup' ? 0.04 : 0.09)];
    return out;
  }
  if (st === 'sip') {
    const L = sipLevel(p, T);
    const pts = [];
    for (let x = -5; x <= 105; x += 10) pts.push([x, L + 2.2 * (1 - ((x - 50) / 55) ** 2)]);
    out.keep = [{ c: 'poly', pts: [...pts, [105, 105], [-5, 105]], smooth: false }];
    return out;
  }
  if (st === 'bar') {
    // 입마다 자국(이빨 달린 원)은 제자리에서 자라고 · 평평한 윗선은 앞 자국 가운데에서 새 자국 가운데로 내려온다 — 먹은 곳이 되살아나지 않게(앞 자국도 남긴다)
    const br = Math.max(5, p.w * 0.34);
    const cyOf = (k) => (k <= 0 ? p.top - 2 : barLevel(p, k) - br * 0.75);
    const k = Math.ceil(T);
    const f = T - (k - 1);
    const cut = cyOf(k - 1) + (cyOf(k) - cyOf(k - 1)) * easeOut(f);
    out.holes.push({ c: 'poly', pts: [[-5, -5], [105, -5], [105, cut], [-5, cut]], smooth: false });
    for (let s = 1; s <= k; s++) {
      const side = (s % 2 ? 1 : -1) * ((p.seed & 1) ? -1 : 1);
      const cx = p.cx + side * p.w * 0.14;
      const cy = cyOf(s);
      const r = br * (s < k ? 1 : 0.3 + 0.7 * easeOut(f));
      out.holes.push({ c: 'circle', x: cx, y: cy, r });
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 9;
        out.holes.push({ c: 'circle', x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, r: r * 0.2 });
      }
    }
    return out;
  }
  // 덩이 꼴 — 앞 덩이는 다 자라 있고 · 새 덩이는 자라는 중 · 마지막 한 입은 남은 것이 사라진다
  const n = Math.min(BITES - 1, Math.ceil(T));
  for (let k = 0; k < n; k++) {
    const g = T >= k + 1 ? 1 : 0.3 + 0.7 * easeOut(T - k);
    for (const b of p.chunks[k] || []) out.holes.push(...chunkShapes(st, b, g));
  }
  if (T > BITES - 1) out.op = BITES - T;
  return out;
}
/** 도구·부스러기가 닿는 자리(0~100) — step = 지금 먹는 입(1~BITES) */
export function eatSpot(style, step, plan = null) {
  const st = styleOk(style);
  const p = planOk(plan, st);
  const s = Math.max(1, Math.min(BITES, Math.floor(Number(step) || 1)));
  if (st === 'soup' || st === 'slurp') return [p.cx + p.rx * (s % 2 ? 0.28 : -0.28), p.cy + (p.dy * (s - 0.5)) / BITES];
  if (st === 'sip') return [Math.min(90, p.cx + 6), Math.min(92, sipLevel(p, s - 1) + 7)];
  if (st === 'bar') return [p.cx, Math.max(4, barLevel(p, s) - Math.max(5, p.w * 0.34))];
  if (s >= BITES) return p.mid.slice();
  const b = (p.chunks[s - 1] || [])[0];
  if (!b) return p.mid.slice();
  if (st !== 'hand') return [b.x, b.y];
  // ✋ 이빨 자국은 가운데가 음식 바깥이라 — 부스러기는 남은 음식 쪽 자국 가장자리에서
  const dx = p.mid[0] - b.x;
  const dy = p.mid[1] - b.y;
  const d = Math.hypot(dx, dy) || 1;
  const k = Math.min(d, b.R * 0.75);
  return [b.x + (dx / d) * k, b.y + (dy / d) * k];
}

const f1 = (n) => String(Math.round(n * 10) / 10);
function polyPath(p) {
  const pts = p.pts;
  if (!p.smooth) return `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z`;
  const n = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M${f1(m0[0])} ${f1(m0[1])}`;
  for (let i = 0; i < n; i++) {
    const q = mid(pts[i], pts[(i + 1) % n]);
    d += `Q${f1(pts[i][0])} ${f1(pts[i][1])} ${f1(q[0])} ${f1(q[1])}`;
  }
  return `${d}Z`;
}
function shapeSvg(s, fill) {
  if (s.c === 'circle') return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${fill}"/>`;
  if (s.c === 'ellipse') return `<ellipse cx="${f1(s.x)}" cy="${f1(s.y)}" rx="${f1(s.rx)}" ry="${f1(s.ry)}" fill="${fill}"/>`;
  return `<path d="${polyPath(s)}" fill="${fill}"/>`;
}
function maskOf(g) {
  if (!g.keep && !g.holes.length) return '';
  const blur = g.blur ? `<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${g.blur}"/></filter>` : '';
  const fa = g.blur ? ' filter="url(#b)"' : '';
  const inner = g.keep
    ? `<g${fa}>${g.keep.map((s) => shapeSvg(s, '#fff')).join('')}</g>`
    : `<rect x="-10" y="-10" width="120" height="120" fill="#fff"/><g${fa}>${g.holes.map((s) => shapeSvg(s, '#000')).join('')}</g>`;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" preserveAspectRatio="none">'
    + `<defs>${blur}<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">${inner}</mask></defs><rect width="100" height="100" fill="#000" mask="url(#m)"/></svg>`;
}
/** 가림 SVG (순수 — 글자) — 남는 곳만 불투명 · 가림이 없으면 '' */
export const eatMaskSvg = (style, t, plan = null) => maskOf(eatShapes(style, t, plan));
/** 가림 CSS 값 (순수) — { image: 'url("data:…")' | '', op } */
export function eatMaskCss(style, t, plan = null) {
  const g = eatShapes(style, t, plan);
  const svg = maskOf(g);
  return { image: svg ? `url("data:image/svg+xml,${encodeURIComponent(svg)}")` : '', op: g.op };
}
