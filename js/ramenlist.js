// 🍜 라면 목록 (v467 · 2026-12-20 아버님 「시중에서 파는 진짜 라면 봉지 그림으로 재료에」 → 기본안 「추천대로」 + 「여덟 가지 더」)
// 라면 이름·봉지 그림은 남의 상표라 공개 저장소(앱 사이트)에 두지 않는다 → 비공개 저장소 cook/ramen.json(목록)과 cook/ramen/*.webp(봉지)를
// 📤 열쇠로 받아 둔다(🐸 기술 그림 battlefx.js와 같은 길 — 받기는 ramen.js). 이 파일은 목록 고쳐 읽기와 지금 아는 목록만 — 순수 · 아무것도 import하지 않는다.
// 목록 줄 두 가지:
//  · 라면 { id, ko, fl, bowl, file, v } — id = 소문자·숫자(재료 열쇠 'ramen_<id>') · fl = 맛 여섯 가운데 · bowl = 완성 그림 꼴(RAMEN_BOWLS) · file = cook/ramen/<이름>.webp
//  · 숨은 짝 { pair, a, b, ko, fl, bowl } — 두 라면을 한 냄비에 같이 끓이면 나오는 요리 · a·b는 위 라면 id
// 목록을 아직 못 받았어도 가진 라면(가방 'ramen_<id>')은 그대로 남는다 — 재료가 맞는지는 열쇠 꼴로만 본다(이름·그림만 목록에서)

/** 비공개 저장소 목록 경로 */
export const RAMEN_PATH = 'cook/ramen.json';
/** 🥕 마트 값 — 한 번 사면 계속(양념과 같은 길) */
export const RAMEN_PRICE = 80;
/** 가방·재료 열쇠 머리 */
export const RAMEN_PRE = 'ramen_';
/** 완성 그림 꼴 일곱 — img/cook/ramen_<꼴>.webp · 생라면 과자는 'raw' */
export const RAMEN_BOWLS = ['red', 'white', 'jjajang', 'fried', 'bibim', 'udon', 'cream'];
/** 목록 줄 수 끝 — 깨진 큰 목록이 화면을 덮지 않게 (v491 · 60 → 150: 아버님 마트 사진의 라면을 더함) */
export const RAMEN_MAX = 150;
export const PAIR_MAX = 30;

/** 🥕 마트·📖 요리책에서 나눠 보이는 묶음 — 완성 그림 꼴로 (v491 · 라면이 많아져 찾기 쉽게) */
export const RAMEN_GROUPS = [
  { ko: '🌶️ 빨간 국물', bowls: ['red'] },
  { ko: '🥣 하얀 국물·우동', bowls: ['white', 'udon'] },
  { ko: '🖤 짜장·간장', bowls: ['jjajang'] },
  { ko: '🔥 볶음·비빔', bowls: ['fried', 'bibim'] },
  { ko: '🧀 크림', bowls: ['cream'] },
];
/** 라면 줄들 → 묶음마다 [{ ko, list }] — 빈 묶음은 뺀다 · 묶음 안은 목록 차례 그대로 (순수) */
export const ramenGroups = (list) => RAMEN_GROUPS.map((g) => ({ ko: g.ko, list: list.filter((r) => g.bowls.includes(r.bowl)) })).filter((g) => g.list.length);

const KEY_RE = /^[a-z0-9]{1,20}$/;
const FILE_RE = /^cook\/ramen\/[a-z0-9_-]{1,40}\.webp$/;
const KO_RE = /^[가-힣A-Za-z0-9 ·]{1,16}$/;
const FLS = ['sweet', 'sour', 'savory', 'salty', 'spicy', 'cool'];
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);

/** 재료 열쇠 → 라면 id (아니면 '') — 'ramen_shin' → 'shin' */
export function ramenKey(id) {
  if (typeof id !== 'string' || !id.startsWith(RAMEN_PRE)) return '';
  const k = id.slice(RAMEN_PRE.length);
  return KEY_RE.test(k) ? k : '';
}
/** 라면 재료 열쇠인가 (목록과 상관없이 꼴만) */
export const isRamenId = (id) => !!ramenKey(id);
/** 라면 id → 재료 열쇠 */
export const ramenId = (key) => `${RAMEN_PRE}${key}`;

/**
 * 목록 → 쓸 줄 (순수) — 꼴이 틀린 줄·겹친 id·없는 라면을 짝지은 줄은 뺀다 (bad = 뺀 줄 수)
 * @returns {{ ramen: Array<{key:string, ko:string, fl:string, bowl:string, file:string, v:number}>, pairs: Array<{key:string, a:string, b:string, ko:string, fl:string, bowl:string}>, bad:number }}
 */
export function ramenRows(list) {
  const ramen = [];
  const pairsRaw = [];
  let bad = 0;
  const seen = new Set();
  for (const r of Array.isArray(list) ? list : []) {
    if (!isObj(r)) { bad++; continue; }
    if (r.pair !== undefined) { pairsRaw.push(r); continue; }
    const v = Number(r.v);
    const ok = typeof r.id === 'string' && KEY_RE.test(r.id) && !seen.has(r.id) && typeof r.ko === 'string' && KO_RE.test(r.ko)
      && FLS.includes(r.fl) && RAMEN_BOWLS.includes(r.bowl) && typeof r.file === 'string' && FILE_RE.test(r.file) && ramen.length < RAMEN_MAX;
    if (!ok) { bad++; continue; }
    seen.add(r.id);
    ramen.push({ key: r.id, ko: r.ko, fl: r.fl, bowl: r.bowl, file: r.file, v: Number.isSafeInteger(v) && v > 0 ? v : 1 });
  }
  const pairs = [];
  const both = new Set();
  for (const r of pairsRaw) {
    const ab = typeof r.a === 'string' && typeof r.b === 'string' ? [r.a, r.b].sort().join('+') : '';
    const ok = typeof r.pair === 'string' && KEY_RE.test(r.pair) && !seen.has(r.pair) && r.a !== r.b
      && ramen.some((x) => x.key === r.a) && ramen.some((x) => x.key === r.b) && !both.has(ab)
      && typeof r.ko === 'string' && KO_RE.test(r.ko) && FLS.includes(r.fl) && RAMEN_BOWLS.includes(r.bowl) && pairs.length < PAIR_MAX;
    if (!ok) { bad++; continue; }
    seen.add(r.pair);
    both.add(ab);
    pairs.push({ key: r.pair, a: r.a, b: r.b, ko: r.ko, fl: r.fl, bowl: r.bowl });
  }
  return { ramen, pairs, bad };
}

// ── 지금 아는 목록 (받기 ramen.js가 넣는다 · 시험은 setRamen으로) ──
let state = { ramen: [], pairs: [] };

/** 지금 아는 목록을 바꾼다 — ramenRows 결과(또는 같은 꼴) */
export function setRamen(rows) {
  const r = isObj(rows) ? rows : {};
  state = { ramen: Array.isArray(r.ramen) ? r.ramen.slice() : [], pairs: Array.isArray(r.pairs) ? r.pairs.slice() : [] };
}
/** 지금 아는 목록의 지문 — 이름·그림 파일·판·짝 무엇이 바뀌어도 달라진다(열린 마트·주방을 다시 그릴지 볼 때 · Codex 314차) */
export const ramenSig = () => JSON.stringify(state);
/** 지금 아는 라면 (목록 차례) */
export const ramenList = () => state.ramen;
/** 지금 아는 숨은 짝 */
export const pairList = () => state.pairs;
/** 라면 하나 (모르면 null) */
export function ramenInfo(key) {
  return state.ramen.find((r) => r.key === key) || null;
}
/** 두 라면의 숨은 짝 (차례 상관없음 · 없으면 null) */
export function pairOf(a, b) {
  return state.pairs.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a)) || null;
}
/** 숨은 짝 하나 (모르면 null) */
export function pairInfo(key) {
  return state.pairs.find((p) => p.key === key) || null;
}
