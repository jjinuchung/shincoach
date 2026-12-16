// 🍳 주방 요리 (v452 · 2026-12-15 진우 바람 「집에 주방 — 도마 같은 요리 공간 · 냉장고 재료로 여러 음식」 →
//   레퍼런스 모음(놀이 꼴만 참고 — 남의 게임 그림·이름은 안 씀) → 아버님 「추천대로」(12-16) · 시안 → 「추천대로 진행해」)
// 순수 자료·규칙 — 화면 없음(node 시험이 그대로 돈다). 화면은 cookview.js, 저장은 xp.houseDo(저장된 프로필로 한 트랜잭션).
//
// 아버님 결정:
//  ① 놀이 꼴 = 찾기 + 📖 요리책 — 재료와 도구를 고르면 맞는 요리를 「찾고」, 처음 만든 요리가 요리책에 실린다.
//     표에 없는 조합은 「○○ 볶음」 같은 나만의 요리(실패 없음 · 요리책엔 안 실림)
//  ② 재료는 줄지 않는다(v436 「음식은 줄지 않는다」 그대로) — 가진 음식(냉장고에 넣은 것 + 🧺 바구니) + 늘 있는 기본 재료 넷
//  ③ 만든 요리는 🤝 파트너에게 — 좋아하는 맛이면 ✨ 「최고야!」 · 💗는 하루 한 번 +1 (💰·스톤·경험치 없음 — 공부보다 쉬운 벌이가 되지 않게)
//  ④ 도구 옆 영어 한 단어(chop · mix · fry · boil · freeze)
//  ⑤ 🍳 조리대 = 기기 · 💰2,500 🔷5 🔶1 · 🧊 냉장고가 있어야 산다(house.js FURN need)
//  · 자를 재료는 꼭 잘라야 도구에 넣는다(도마가 진우가 바란 놀이) · 요리 표·맛 표는 진우가 고치면 이 표만 바꾼다
// 저장: profile.cook = { book: { 요리 id: 처음 만든 날 }, fav: { 포켓몬 id: 좋아하는 맛을 처음 안 날 }, day: 마지막으로 💗를 받은 날 }
//  · 요리책·안 맛은 더하기만 — 병합은 합집합(날은 이른 쪽) · 💗 날은 큰 쪽(옛 백업으로 그날 💗를 또 받지 않게)
//  · 💗는 homePlay.bond에 (가구 놀이·손님과 같은 칸 — 진화해도 이어진다)
import { FOODS, foodById, foodOwned } from './food.js';
import { MON_TYPES } from './montypes.js';
import { houseOf, KITCHEN_ID } from './house.js';
import { playOf, bondOf, partnerOf, BOND_MAX } from './homeplay.js';
import { dayNum } from './korean.js';

/** 늘 있는 기본 재료 — 쌀·빵·양념 (사지 않는다 · 그림은 Emoji 12 이하) */
export const BASE = [
  { id: 'base_rice', emoji: '🍚', ko: '밥' },
  { id: 'base_bread', emoji: '🍞', ko: '식빵' },
  { id: 'base_salt', emoji: '🧂', ko: '소금' },
  { id: 'base_honey', emoji: '🍯', ko: '꿀' },
];
/** 도마에 올릴 수 있는 수 */
export const BOARD_MAX = 4;

/** 맛 다섯 — 파트너가 좋아하는 맛(첫 타입)과 견준다 */
export const FLAVORS = {
  sweet: { emoji: '🍯', ko: '달콤한 맛' },
  sour: { emoji: '🍋', ko: '새콤한 맛' },
  savory: { emoji: '🥜', ko: '고소한 맛' },
  salty: { emoji: '🧂', ko: '짭짤한 맛' },
  cool: { emoji: '❄️', ko: '시원한 맛' },
};
/** 도구 넷 — act = 하는 일 · en = 도구 옆 영어 한 단어(아버님 ④) */
export const TOOLS = {
  bowl: { emoji: '🥣', ko: '그릇', en: 'mix', act: '섞기' },
  pan: { emoji: '🍳', ko: '팬', en: 'fry', act: '굽기' },
  pot: { emoji: '🍲', ko: '냄비', en: 'boil', act: '끓이기' },
  ice: { emoji: '🧊', ko: '얼음틀', en: 'freeze', act: '얼리기' },
};
export const TOOL_IDS = ['bowl', 'pan', 'pot', 'ice'];
/** 🔪 도마의 영어 한 단어 */
export const CHOP_EN = 'chop';

const F = (s) => `food_${s}`;
/** 쓱 그어 두 번 잘라야 하는 재료(통째 → 반 → 조각) · 🥚 달걀은 톡 눌러 깬다 · 나머지는 올리면 바로 준비 */
const CUT = new Set(['apple', 'banana', 'strawberry', 'orange', 'watermelon', 'carrot', 'broccoli', 'tomato', 'cucumber', 'cheese', 'steak'].map(F));
const CRACK = new Set([F('egg')]);
const FRUIT = new Set(['apple', 'banana', 'grape', 'strawberry', 'orange', 'watermelon'].map(F));
const VEG = new Set(['carrot', 'broccoli', 'tomato', 'cucumber'].map(F));
/** 재료마다 맛 — 표에 없는 조합(나만의 요리)의 맛을 정할 때 */
const ING_FLAVOR = {
  [F('apple')]: 'sweet', [F('banana')]: 'sweet', [F('strawberry')]: 'sweet', [F('watermelon')]: 'cool', [F('grape')]: 'sour', [F('orange')]: 'sour',
  [F('tomato')]: 'sour', [F('carrot')]: 'sweet', [F('broccoli')]: 'savory', [F('cucumber')]: 'cool', [F('milk')]: 'sweet', [F('juice')]: 'sweet',
  [F('egg')]: 'savory', [F('cheese')]: 'savory', [F('butter')]: 'savory', [F('pudding')]: 'sweet', [F('onigiri')]: 'savory', [F('sandwich')]: 'savory',
  [F('chicken')]: 'savory', [F('steak')]: 'savory', [F('fish')]: 'salty', [F('cake')]: 'sweet', [F('icecream')]: 'sweet', [F('softcream')]: 'sweet',
  [F('bingsu')]: 'cool', [F('ice')]: 'cool', [F('dumpling')]: 'salty', [F('pizza')]: 'salty', [F('shrimp')]: 'salty', [F('meat')]: 'savory',
  base_rice: 'savory', base_bread: 'savory', base_salt: 'salty', base_honey: 'sweet',
};
/** 얼음틀에 부은 색 · 나만의 얼음과자 색 (첫 재료) */
export const ICE_COLOR = { [F('grape')]: '#b28ae0', [F('orange')]: '#ffa94d', [F('strawberry')]: '#ffb8cc', [F('watermelon')]: '#ff8787', [F('milk')]: '#fff8ec', [F('banana')]: '#ffe58a', [F('apple')]: '#ffd8a8', base_honey: '#ffd43b' };

/**
 * 요리 표 (첫 안 29가지 — 실제 쉬운 요리 40개 중 냉장고 음식 30가지로 되는 것) — 같은 재료도 도구가 다르면 다른 요리(🥚 팬 달걀프라이 · 냄비 삶은 달걀)
 * need = 꼭 이 재료만(차례 상관없음) · any = 'fruit' | 'veg' 그 무리만 두 가지 이상 · fl = 맛 · art = 그릇 모양(v) + 색(c) + 위에 올린 그림(t · 'items'면 넣은 재료)
 */
export const RECIPES = [
  { id: 'strawmilk', ko: '딸기우유', tool: 'bowl', need: [F('strawberry'), F('milk')], fl: 'sweet', art: { v: 'cup', c: '#ffb8cc', t: ['🍓'] } },
  { id: 'bananamilk', ko: '바나나우유', tool: 'bowl', need: [F('banana'), F('milk')], fl: 'sweet', art: { v: 'cup', c: '#ffe58a', t: ['🍌'] } },
  { id: 'fruitsalad', ko: '과일 샐러드', tool: 'bowl', any: 'fruit', fl: 'sour', art: { v: 'bowl', c: '#ffffff', t: 'items' } },
  { id: 'vegsalad', ko: '채소 샐러드', tool: 'bowl', any: 'veg', fl: 'cool', art: { v: 'bowl', c: '#dff5d0', t: ['🥗'] } },
  { id: 'hwachae', ko: '수박화채', tool: 'bowl', need: [F('watermelon'), F('milk'), F('ice')], fl: 'cool', art: { v: 'bowl', c: '#ffc9c9', t: ['🍉', '🧊'] } },
  { id: 'orangeade', ko: '귤 에이드', tool: 'bowl', need: [F('orange'), F('ice')], fl: 'sour', art: { v: 'cup', c: '#ffc46b', t: ['🍊'] } },
  { id: 'shake', ko: '밀크셰이크', tool: 'bowl', need: [F('icecream'), F('milk')], fl: 'sweet', art: { v: 'cup', c: '#fff3e6', t: ['🍨'] } },
  { id: 'friedegg', ko: '달걀프라이', tool: 'pan', need: [F('egg')], fl: 'savory', art: { v: 'plate', t: ['🍳'] } },
  { id: 'omelet', ko: '치즈오믈렛', tool: 'pan', need: [F('egg'), F('cheese')], fl: 'savory', art: { v: 'plate', om: 1, t: ['🧀'] } },
  { id: 'tomegg', ko: '토마토달걀볶음', tool: 'pan', need: [F('tomato'), F('egg')], fl: 'sour', art: { v: 'plate', om: 1, t: ['🍅'] } },
  { id: 'frenchtoast', ko: '프렌치토스트', tool: 'pan', need: ['base_bread', F('egg'), F('milk')], fl: 'sweet', art: { v: 'plate', t: ['🍞', '🍯'] } },
  { id: 'cheesetoast', ko: '치즈토스트', tool: 'pan', need: ['base_bread', F('cheese')], fl: 'savory', art: { v: 'plate', t: ['🍞', '🧀'] } },
  { id: 'eggrice', ko: '달걀볶음밥', tool: 'pan', need: ['base_rice', F('egg')], fl: 'salty', art: { v: 'plate', om: 1, t: ['🍚'] } },
  { id: 'yakionigiri', ko: '구운 주먹밥', tool: 'pan', need: [F('onigiri')], fl: 'salty', art: { v: 'plate', t: ['🍘', '🍘'] } },
  { id: 'gunmandu', ko: '군만두', tool: 'pan', need: [F('dumpling')], fl: 'salty', art: { v: 'plate', t: ['🥟', '🥟'] } },
  { id: 'grillfish', ko: '생선구이', tool: 'pan', need: [F('fish'), 'base_salt'], fl: 'salty', art: { v: 'plate', t: ['🐟'] } },
  { id: 'steak', ko: '스테이크', tool: 'pan', need: [F('steak'), 'base_salt'], fl: 'savory', art: { v: 'plate', t: ['🥩'] } },
  { id: 'pancake', ko: '바나나 팬케이크', tool: 'pan', need: [F('banana'), F('egg')], fl: 'sweet', art: { v: 'plate', t: ['🥞', '🍌'] } },
  { id: 'shrimpbutter', ko: '새우버터구이', tool: 'pan', need: [F('shrimp'), F('butter')], fl: 'savory', art: { v: 'plate', t: ['🍤', '🍤'] } },
  { id: 'hotpizza', ko: '따끈 피자', tool: 'pan', need: [F('pizza')], fl: 'salty', art: { v: 'plate', t: ['🍕'] } },
  { id: 'boiledegg', ko: '삶은 달걀', tool: 'pot', need: [F('egg')], fl: 'savory', art: { v: 'bowl', c: '#ffffff', t: ['🥚', '🥚'] } },
  { id: 'manduguk', ko: '만둣국', tool: 'pot', need: [F('dumpling')], fl: 'salty', art: { v: 'soup', c: '#f3e2b3', t: ['🥟'] } },
  { id: 'eggjjim', ko: '달걀찜', tool: 'pot', need: [F('egg'), F('milk')], fl: 'savory', art: { v: 'soup', c: '#ffd84d', t: [] } },
  { id: 'chickenjorim', ko: '닭다리 조림', tool: 'pot', need: [F('chicken'), 'base_honey'], fl: 'salty', art: { v: 'plate', t: ['🍗', '🍗'] } },
  { id: 'broccoli', ko: '브로콜리 데침', tool: 'pot', need: [F('broccoli'), 'base_salt'], fl: 'savory', art: { v: 'plate', t: ['🥦', '🥦'] } },
  { id: 'grapejelly', ko: '포도 얼음젤리', tool: 'ice', need: [F('grape')], fl: 'cool', art: { v: 'cube', c: '#b28ae0', t: ['🍇'] } },
  { id: 'strawbar', ko: '딸기우유 아이스바', tool: 'ice', need: [F('strawberry'), F('milk')], fl: 'sweet', art: { v: 'bar', c: '#ffb8cc', t: [] } },
  { id: 'orangebar', ko: '귤 아이스바', tool: 'ice', need: [F('orange')], fl: 'cool', art: { v: 'bar', c: '#ffa94d', t: [] } },
  { id: 'melonbar', ko: '수박바', tool: 'ice', need: [F('watermelon')], fl: 'cool', art: { v: 'bar', c: '#ff6b6b', tip: '#51cf66', t: [] } },
  { id: 'milkbingsu', ko: '우유빙수', tool: 'ice', need: [F('milk'), 'base_honey'], fl: 'cool', art: { v: 'bowl', c: '#ffffff', t: ['🍧'] } },
];
/** 표에 없는 조합 = 나만의 요리 — 도구마다 이름 끝·그릇 모양 */
const MIX = {
  bowl: { tail: '무침', v: 'bowl' }, pan: { tail: '볶음', v: 'plate' }, pot: { tail: '국', v: 'soup' }, ice: { tail: '얼음과자', v: 'bar' },
};

/** 첫 타입 → 좋아하는 맛 (손님이 좋아하는 가구 guest.LIKES와 같은 꼴 — 앱 포켓몬엔 성격이 없다 · 진우가 고치면 이 표만) */
export const TYPE_FLAVOR = {
  normal: 'sweet', fairy: 'sweet', psychic: 'sweet', bug: 'sweet',
  grass: 'sour', poison: 'sour', electric: 'sour', ghost: 'sour',
  fighting: 'savory', rock: 'savory', ground: 'savory', steel: 'savory',
  fire: 'salty', dragon: 'salty', dark: 'salty',
  water: 'cool', ice: 'cool', flying: 'cool',
};

const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** 날 번호의 끝 — 깨진 큰 날이 영영 「오늘보다 뒤」가 되지 않게(서기 9999년쯤 · homeplay와 같은 값) */
const DAY_MAX = 3e6;
const dayOk = (v) => (Number.isSafeInteger(v) && v > 0 && v <= DAY_MAX ? v : 0);
/** 안 맛 칸 수의 끝 */
const FAV_MAX = 2000;

const BASE_BY = {};
for (const b of BASE) BASE_BY[b.id] = b;
const RECIPE_BY = {};
for (const r of RECIPES) RECIPE_BY[r.id] = r;

/** 재료 정의 { id, emoji, ko, base } — 음식(food.js) 또는 기본 재료 · 모르면 null */
export function ingById(id) {
  if (typeof id !== 'string') return null;
  if (own(BASE_BY, id)) return { ...BASE_BY[id], base: true };
  const f = foodById(id);
  return f ? { id: f.id, emoji: f.emoji, ko: f.ko, base: false } : null;
}
/** 요리 정의 (모르면 null) */
export function recipeById(id) {
  return typeof id === 'string' && own(RECIPE_BY, id) ? RECIPE_BY[id] : null;
}
/** 손질 — 'cut' 쓱 그어 두 번 · 'crack' 톡 깨기 · '' 바로 준비 */
export function prepOf(id) {
  return CUT.has(id) ? 'cut' : CRACK.has(id) ? 'crack' : '';
}
/** 그 재료를 쓸 수 있나 — 기본 재료는 늘 · 음식은 가졌으면(넣은 것 + 바구니 — 줄지 않는다) */
export function canUse(items, id) {
  if (own(BASE_BY, id)) return true;
  return !!foodById(id) && foodOwned(items, id) > 0;
}
/** 재료 줄 — 가진 음식(마트 차례) · 기본 재료 넷 */
export function usableIngs(items) {
  return { foods: FOODS.filter((f) => foodOwned(items, f.id) > 0).map((f) => f.id), base: BASE.map((b) => b.id) };
}

/** 도마에서 도구로 넣는 재료 꼴 — 아는 재료 · 1~4개 · 겹치지 않음 · 아니면 null (차례는 그대로) */
function idsOk(ids) {
  if (!Array.isArray(ids) || !ids.length || ids.length > BOARD_MAX) return null;
  if (new Set(ids).size !== ids.length) return null;
  return ids.every((id) => !!ingById(id)) ? ids.slice() : null;
}

/** 맞는 요리 (순수) — 꼭 그 재료만인 요리 먼저 · 다음은 과일만/채소만 두 가지 이상 · 없으면 null */
export function matchRecipe(tool, ids) {
  const list = idsOk(ids);
  if (!list || !own(TOOLS, tool)) return null;
  const key = [...list].sort().join(',');
  const exact = RECIPES.find((r) => r.tool === tool && r.need && [...r.need].sort().join(',') === key);
  if (exact) return exact;
  return RECIPES.find((r) => r.tool === tool && r.any && list.length >= 2 && list.every((id) => (r.any === 'fruit' ? FRUIT : VEG).has(id))) || null;
}

/** 나만의 요리 (순수) — 이름 = 앞 두 재료 + 도구 끝말 · 맛 = 재료 맛 가운데 많은 것(같으면 먼저 넣은 쪽) */
export function mixDish(tool, ids) {
  const list = idsOk(ids);
  const m = own(MIX, tool) ? MIX[tool] : null;
  if (!list || !m) return null;
  const tally = {};
  const order = [];
  for (const id of list) {
    const f = ING_FLAVOR[id] || 'savory';
    if (!tally[f]) order.push(f);
    tally[f] = (tally[f] || 0) + 1;
  }
  const fl = order.reduce((a, b) => (tally[b] > tally[a] ? b : a));
  const c = tool === 'pot' ? '#f3e2b3' : tool === 'ice' ? ICE_COLOR[list[0]] || '#cfe8ff' : '#ffffff';
  return { ko: `${list.slice(0, 2).map((id) => ingById(id).ko).join(' ')} ${m.tail}`, fl, art: { v: m.v, c, t: 'items' } };
}

/** 만든 요리 (순수) — { recipe: 요리 정의 | null(나만의 요리), ko, fl, art } · 꼴이 틀리면 null */
export function dishOf(tool, ids) {
  const r = matchRecipe(tool, ids);
  if (r) return { recipe: r, ko: r.ko, fl: r.fl, art: r.art };
  const m = mixDish(tool, ids);
  return m ? { recipe: null, ...m } : null;
}

/** 첫 타입 → 좋아하는 맛 (montypes 표 — 없으면 노말) */
export function favFlavor(monId) {
  const t = MON_TYPES[Number(monId)];
  const first = Array.isArray(t) && typeof t[0] === 'string' && own(TYPE_FLAVOR, t[0]) ? t[0] : 'normal';
  return TYPE_FLAVOR[first];
}

/** 못 만든 요리 힌트 재료 하나 (순수) — 아직 없는 재료가 있으면 그것(🛒 마트로) · 다 있으면 첫 재료 → { id, shop } · any 요리면 null */
export function hintIng(recipe, items) {
  if (!recipe || !recipe.need) return null;
  const miss = recipe.need.find((id) => !canUse(items, id));
  return { id: miss || recipe.need[0], shop: !!miss };
}

/** 저장된 요리 기록 고쳐 읽기 (새 객체) — 모르는 요리·깨진 날·포켓몬 번호는 뺀다 */
export function cookOf(raw) {
  const out = { book: {}, fav: {}, day: 0 };
  if (!isObj(raw)) return out;
  if (isObj(raw.book)) for (const r of RECIPES) { const d = own(raw.book, r.id) ? dayOk(raw.book[r.id]) : 0; if (d) out.book[r.id] = d; }
  if (isObj(raw.fav)) {
    // 열쇠는 0으로 시작하지 않는 번호만(「000025」 같은 깨진 열쇠가 같은 포켓몬으로 둘 생기지 않게) · 자르기 전에 번호 차례로(병합 차례에 따라 남는 것이 달라지지 않게 — Codex 274차)
    const keys = Object.keys(raw.fav).filter((k) => /^[1-9]\d{0,5}$/.test(k) && dayOk(raw.fav[k])).sort((a, b) => a - b).slice(0, FAV_MAX);
    for (const k of keys) out.fav[k] = raw.fav[k];
  }
  out.day = dayOk(raw.day);
  return out;
}
/** 복사 (프로필 복사용) — 객체가 아니면 null */
export function copyCook(raw) {
  return isObj(raw) ? cookOf(raw) : null;
}
/** 백업 병합 (순수) — 요리책·안 맛은 합집합(날은 이른 쪽 — 처음 만든·안 날) · 💗 날은 큰 쪽 · 둘 다 없으면 null */
export function mergeCook(a, b) {
  if (!isObj(a) && !isObj(b)) return null;
  const x = cookOf(a);
  const y = cookOf(b);
  for (const k of Object.keys(y.book)) x.book[k] = x.book[k] ? Math.min(x.book[k], y.book[k]) : y.book[k];
  for (const k of Object.keys(y.fav)) x.fav[k] = x.fav[k] ? Math.min(x.fav[k], y.fav[k]) : y.fav[k];
  x.day = Math.max(x.day, y.day);
  return cookOf(x);
}

/** 🍳 조리대가 방에 놓였나 (서랍에 있으면 요리할 곳이 없다) */
export function kitchenPlaced(profile) {
  return houseOf(profile).rooms.some((r) => r.items.some((i) => i.id === KITCHEN_ID));
}

/**
 * 🍳 요리 다 만듦 — 표에 있는 요리면 요리책에 적는다(처음이면 그날) · 나만의 요리는 적을 것 없음
 * why: 'nokitchen' 놓인 조리대가 없음(다른 화면에서 서랍에) · 'bad' 도구·재료 꼴이 틀림 · 'none' 없는 재료(다른 화면에서 🗑️ 버림)
 * → { ok, rid: 요리 id | '', isNew }
 */
export function cookRule(profile, tool, ids, now) {
  if (!kitchenPlaced(profile)) return { ok: false, why: 'nokitchen' };
  const list = idsOk(ids);
  if (!list || !own(TOOLS, tool)) return { ok: false, why: 'bad' };
  if (!list.every((id) => canUse(profile.items, id))) return { ok: false, why: 'none' };
  const r = matchRecipe(tool, list);
  if (!r) return { ok: true, rid: '', isNew: false };
  const c = cookOf(profile.cook);
  if (c.book[r.id]) return { ok: true, rid: r.id, isNew: false };
  const day = dayOk(dayNum(now)) || 1;
  c.book[r.id] = day;
  profile.cook = c;
  return { ok: true, rid: r.id, isNew: true };
}

/**
 * 🤝 만든 요리를 파트너에게 — 좋아하는 맛이면 star(처음이면 그 맛을 안 날을 적는다 — 화면에 「좋아하는 맛」이 보인다) ·
 * 오늘 아직 💗를 안 받았으면 +1(그날 한 번 — 지난 날보다 **뒤**인 날에만 · 시계를 되돌려도 또 받지 않게)
 * why: 'nopal' 데리고 있는 파트너가 없음 · 'bad' 도구·재료 꼴이 틀림 (재료가 있는지는 안 본다 — 이미 만든 요리)
 * → { ok, mon, star, fl, heart, bond, known }  (known = 좋아하는 맛을 이번에 처음 알았나)
 */
export function cookGiveRule(profile, tool, ids, now) {
  const mon = partnerOf(profile);
  if (!mon) return { ok: false, why: 'nopal' };
  const dish = dishOf(tool, ids);
  if (!dish) return { ok: false, why: 'bad' };
  const day = dayNum(now);
  const c = cookOf(profile.cook);
  const star = dish.fl === favFlavor(mon);
  const known = star && !c.fav[String(mon)] && !!dayOk(day);
  if (known) c.fav[String(mon)] = day;
  const hp = playOf(profile.homePlay);
  const before = bondOf(hp, mon);
  const heart = !!dayOk(day) && day > c.day;
  if (heart) {
    c.day = day;
    hp.bond[String(mon)] = Math.min(BOND_MAX, before + 1);
    profile.homePlay = hp;
  }
  if (heart || known) profile.cook = c;
  return { ok: true, mon, star, fl: dish.fl, heart, bond: heart ? hp.bond[String(mon)] : before, known };
}
