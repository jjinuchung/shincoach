// 🍳 주방 요리 (v452 · 2026-12-15 진우 바람 → 아버님 「추천대로」 · 시안 → 「추천대로 진행해」) — node --test tests/kitchen452.test.js
// 찾기 + 📖 요리책 · 재료는 줄지 않음 · 파트너에게 주면 좋아하는 맛 ✨ · 💗 하루 한 번 · 도구 옆 영어 한 단어 · 🍳 조리대 💰2,500 🔷5 🔶1(냉장고 먼저)
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE, BOARD_MAX, SEASON_MAX, FLAVORS, TOOLS, TOOL_IDS, CHOP_EN, RECIPES, TYPE_FLAVOR, ingById, recipeById, prepOf, canUse, usableIngs, matchRecipe, mixDish, dishOf, favFlavor, hintIng, cookOf, copyCook, mergeCook, kitchenPlaced, cookRule, cookGiveRule } from '../js/cook.js';
import { FOODS } from '../js/food.js';
import { FURN, KITCHEN_ID, FRIDGE_ID, furnById, houseCost, houseBuyCheck, houseBuyRule, houseStartRule, placeRule, storeRule, canTurn } from '../js/house.js';
import { FURN_ART, FURN_ART_TURN } from '../js/furnart.js';
import { houseSceneLine } from '../js/housescene.js';
import { playOf, bondOf } from '../js/homeplay.js';
import { dayNum } from '../js/korean.js';
import { emptyProfile, cloneProfile, mergeStatRecord } from '../js/db.js';
import { newerIn } from './emojiver.js';
import { initProfile, reloadProfile, houseDo, getProfileSnapshot, cookDone, cookGive } from '../js/xp.js';

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const R1 = 'r1';
const DAY = 86400000;
const NOW = Date.UTC(2026, 11, 16, 3);
const PIKA = 25; // ⚡ 전기 → 새콤한 맛
const FROG = 658; // 💧 물 → 시원한 맛
/** 조리대가 놓인(placed) 집 — 가방 · 파트너(데리고 있음) · 요리 기록 */
const home = ({ items = {}, placed = true, partner = PIKA, cook, homePlay } = {}) => cloneProfile({
  ...emptyProfile(),
  items: { [FRIDGE_ID]: 1, [KITCHEN_ID]: 1, ...items },
  ...(partner ? { partner, caught: { [partner]: 1 } } : {}),
  house: { started: true, seq: 5, rooms: [{ id: R1, wall: '', floor: '', items: placed ? [{ u: 1, id: KITCHEN_ID, x: 1, y: 1, f: 0 }] : [] }] },
  ...(cook ? { cook } : {}),
  ...(homePlay ? { homePlay } : {}),
});
const E = 'food_egg';
const M = 'food_milk';
const S = 'food_strawberry';

test('🍳 자료 — 요리 서른(그릇 7 · 팬 13 · 냄비 5 · 얼음틀 5 · v465부터 양념 요리 14가지 더) · id 겹침 없음 · 재료는 아는 것 · 맛(v465부터 여섯) · 그림은 Emoji 12 이하 · 도구 넷 영어 한 단어', () => {
  assert.equal(RECIPES.length, 44);
  assert.deepEqual(TOOL_IDS.map((t) => RECIPES.filter((r) => r.tool === t).length), [11, 20, 6, 7]);
  assert.deepEqual(TOOL_IDS.map((t) => RECIPES.slice(0, 30).filter((r) => r.tool === t).length), [7, 13, 5, 5], 'v452 서른 그대로 앞에');
  assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
  assert.deepEqual(Object.keys(FLAVORS), ['sweet', 'sour', 'savory', 'salty', 'spicy', 'cool']);
  assert.deepEqual(TOOL_IDS, ['bowl', 'pan', 'pot', 'ice']);
  assert.deepEqual(TOOL_IDS.map((t) => TOOLS[t].en), ['mix', 'fry', 'boil', 'freeze']);
  assert.equal(CHOP_EN, 'chop');
  assert.equal(BOARD_MAX, 4);
  assert.deepEqual(BASE.map((b) => b.id), ['base_rice', 'base_bread', 'base_salt', 'base_honey']);
  for (const r of RECIPES) {
    assert.match(r.id, /^[a-z]+$/, r.id);
    assert.ok(r.ko && FLAVORS[r.fl] && TOOLS[r.tool], r.id);
    assert.ok(!!r.need !== !!r.any, `${r.id}: need 또는 any 하나`);
    if (r.need) {
      assert.ok(r.need.length >= 1 && r.need.length <= BOARD_MAX + SEASON_MAX && new Set(r.need).size === r.need.length, r.id);
      for (const id of r.need) assert.ok(ingById(id), `${r.id}: ${id}`);
    } else assert.ok(['fruit', 'veg'].includes(r.any), r.id);
    assert.equal(recipeById(r.id), r);
  }
  for (const t of TOOL_IDS) assert.deepEqual(newerIn(TOOLS[t].emoji), [], t);
  for (const f of Object.values(FLAVORS)) assert.deepEqual(newerIn(f.emoji), [], f.ko);
  for (const b of BASE) assert.deepEqual(newerIn(b.emoji), [], b.ko);
  assert.equal(recipeById('nope'), null);
  assert.equal(recipeById('constructor'), null, '프로토타입 이름은 요리가 아니다');
});

test('🍳 찾기 — 요리마다 제 재료로 바로 그 요리(겹침 없음 · 차례 상관없음) · 같은 재료도 도구가 다르면 다른 요리', () => {
  for (const r of RECIPES.filter((x) => x.need)) {
    assert.equal(matchRecipe(r.tool, r.need), r, r.id);
    assert.equal(matchRecipe(r.tool, [...r.need].reverse()), r, `${r.id} 거꾸로`);
  }
  assert.equal(dishOf('pan', [E]).ko, '달걀프라이');
  assert.equal(dishOf('pot', [E]).ko, '삶은 달걀');
  assert.equal(dishOf('pan', ['food_dumpling']).ko, '군만두');
  assert.equal(dishOf('pot', ['food_dumpling']).ko, '만둣국');
  assert.equal(dishOf('bowl', [S, M]).ko, '딸기우유');
  assert.equal(dishOf('ice', [M, S]).ko, '딸기우유 아이스바');
  assert.equal(dishOf('pan', ['base_bread', M, E]).ko, '프렌치토스트');
  // 재료가 하나라도 더 있으면 다른 요리 — 꼭 그 재료만
  assert.equal(matchRecipe('pan', [E, 'food_cheese', M]), null);
});

test('🍳 과일만·채소만 요리 — 두 가지 이상 그 무리만이면 샐러드 · 꼭 그 재료 요리가 먼저 · 하나뿐이거나 섞이면 나만의 요리', () => {
  assert.equal(matchRecipe('bowl', ['food_apple', 'food_banana']).id, 'fruitsalad');
  assert.equal(matchRecipe('bowl', ['food_apple', 'food_banana', 'food_grape', 'food_watermelon']).id, 'fruitsalad');
  assert.equal(matchRecipe('bowl', ['food_carrot', 'food_cucumber']).id, 'vegsalad');
  assert.equal(matchRecipe('bowl', ['food_apple']), null, '하나는 샐러드가 아니다');
  assert.equal(matchRecipe('bowl', ['food_apple', 'food_carrot']), null, '과일 + 채소');
  assert.equal(matchRecipe('pan', ['food_apple', 'food_banana']), null, '샐러드는 그릇에서만');
  assert.equal(matchRecipe('bowl', [S, M]).id, 'strawmilk');
  assert.equal(dishOf('bowl', ['food_apple', 'food_carrot']).recipe, null);
});

test('🍳 나만의 요리 — 앞 두 재료 + 도구 끝말 · 맛은 많은 쪽(같으면 먼저 넣은 쪽) · 꼴이 틀리면 null(겹침 · 다섯 · 모르는 재료 · 빈 도마 · 모르는 도구)', () => {
  assert.deepEqual(mixDish('pot', ['food_fish', S]), { ko: '생선 딸기 국', fl: 'salty' });
  assert.equal(mixDish('pan', [S, 'food_banana', 'food_fish']).ko, '딸기 바나나 볶음');
  assert.equal(mixDish('pan', [S, 'food_banana', 'food_fish']).fl, 'sweet', '달콤 둘 · 짭짤 하나');
  assert.equal(mixDish('bowl', ['food_orange', 'food_banana']).fl, 'sour', '같으면 먼저 넣은 쪽');
  assert.equal(mixDish('ice', ['food_grape', 'food_apple']).ko, '포도 사과 얼음과자');
  for (const f of FOODS) assert.ok(FLAVORS[mixDish('pan', [f.id]).fl], f.id);
  for (const bad of [[E, E], [E, M, S, 'food_apple', 'food_banana'], ['food_nope'], [], 'food_egg', null, [1]]) {
    assert.equal(mixDish('pan', bad), null, JSON.stringify(bad));
    assert.equal(dishOf('pan', bad), null, JSON.stringify(bad));
  }
  assert.equal(dishOf('oven', [E]), null);
  assert.equal(dishOf('constructor', [E]), null);
});

test('🔪 손질 — 쓱 두 번 자를 재료 열하나 · 🥚 톡 · 나머지는 바로 · 기본 재료도 바로', () => {
  const cut = FOODS.filter((f) => prepOf(f.id) === 'cut').map((f) => f.id.slice(5)).sort();
  assert.deepEqual(cut, ['apple', 'banana', 'broccoli', 'carrot', 'cheese', 'cucumber', 'orange', 'steak', 'strawberry', 'tomato', 'watermelon']);
  assert.equal(prepOf(E), 'crack');
  assert.equal(prepOf(M), '');
  for (const b of BASE) assert.equal(prepOf(b.id), '');
  assert.equal(prepOf('nope'), '');
});

test('🧊 재료 — 가진 음식(넣은 것 + 바구니)만 · 기본 재료는 늘 · 줄지 않는다(요리해도 가방 그대로)', () => {
  const items = { [E]: 1, [M]: 0, food_apple: 2, f_bed: 1 };
  assert.deepEqual(usableIngs(items), { foods: ['food_apple', E], base: ['base_rice', 'base_bread'], seas: ['base_salt', 'base_honey'] }, '마트 차례 · 0개·가구는 뺀다 · 🧂 소금·🍯 꿀은 v465부터 양념 줄');
  assert.equal(canUse(items, E), true);
  assert.equal(canUse(items, M), false);
  assert.equal(canUse({}, 'base_salt'), true);
  assert.equal(canUse(items, 'f_bed'), false);
  assert.deepEqual(usableIngs(null).foods, []);
  const p = home({ items: { [E]: 1 } });
  assert.equal(cookRule(p, 'pan', [E], NOW).ok, true);
  assert.equal(p.items[E], 1, '줄지 않음');
});

test('📖 힌트 재료 — 아직 없는 재료가 있으면 그것 + 🛒 · 다 있으면 첫 재료 · 과일만 요리는 null', () => {
  assert.deepEqual(hintIng(recipeById('steak'), { food_steak: 0 }), { id: 'food_steak', shop: true });
  assert.deepEqual(hintIng(recipeById('steak'), { food_steak: 1 }), { id: 'food_steak', shop: false });
  assert.deepEqual(hintIng(recipeById('frenchtoast'), { [E]: 1 }), { id: M, shop: true }, '식빵은 늘 있다');
  assert.equal(hintIng(recipeById('fruitsalad'), {}), null);
  assert.equal(hintIng(null, {}), null);
});

test('🤝 좋아하는 맛 — 첫 타입 열여덟 모두 맛 다섯 중 하나 · 표에 없으면 노말(달콤)', () => {
  const types = ['normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
  assert.deepEqual(Object.keys(TYPE_FLAVOR).sort(), [...types].sort());
  for (const t of types) assert.ok(FLAVORS[TYPE_FLAVOR[t]], t);
  for (const f of Object.keys(FLAVORS)) assert.ok(types.some((t) => TYPE_FLAVOR[t] === f), `${f}를 좋아하는 타입이 있다`);
  assert.equal(favFlavor(PIKA), 'sour');
  assert.equal(favFlavor(FROG), 'cool');
  assert.equal(favFlavor(6), 'spicy', '🔥 불꽃 = 매콤 (v465부터 — 그 전엔 짭짤)');
  assert.equal(favFlavor(999999), 'sweet');
  assert.equal(favFlavor('x'), 'sweet');
});

test('💾 저장 꼴 — 모르는 요리·깨진 날·포켓몬 번호는 뺀다 · 복사는 새 객체 · 병합은 합집합(이른 날) · 💗 날은 큰 쪽 · 둘 다 없으면 null', () => {
  assert.deepEqual(cookOf({ book: { friedegg: 5, junk: 3, steak: -1, omelet: 1.5, constructor: 2 }, fav: { 25: 4, x: 3, 658: 0, '1234567': 2 }, day: 'x' }), { book: { friedegg: 5 }, fav: { 25: 4 }, fv: 2, day: 0, box: [], rev: 0 });
  assert.deepEqual(cookOf(null), { book: {}, fav: {}, fv: 2, day: 0, box: [], rev: 0 });
  assert.deepEqual(cookOf([1]), { book: {}, fav: {}, fv: 2, day: 0, box: [], rev: 0 });
  assert.equal(copyCook('x'), null);
  const raw = { book: { friedegg: 5 }, fav: {}, day: 3 };
  const c = copyCook(raw);
  c.book.steak = 9;
  assert.deepEqual(raw.book, { friedegg: 5 }, '복사본을 고쳐도 원본 그대로');
  assert.deepEqual(mergeCook({ book: { friedegg: 5 }, day: 7 }, { book: { friedegg: 3, steak: 9 }, fav: { 25: 4 }, day: 9 }), { book: { friedegg: 3, steak: 9 }, fav: { 25: 4 }, fv: 2, day: 9, box: [], rev: 0 });
  assert.deepEqual(mergeCook({ book: { friedegg: 2 }, fav: { 25: 1 }, day: 12 }, null), { book: { friedegg: 2 }, fav: { 25: 1 }, fv: 2, day: 12, box: [], rev: 0 });
  assert.deepEqual(mergeCook(null, { day: 4 }), { book: {}, fav: {}, fv: 2, day: 4, box: [], rev: 0 });
  assert.equal(mergeCook(null, 'x'), null);
  assert.deepEqual(cookOf({ fav: { '000025': 3, 0: 3, 25: 4, '-5': 1, '1.5': 1 } }).fav, { 25: 4 }, '0으로 시작하는 열쇠·0·음수·소수는 뺀다 (Codex 274차)');
  // 칸 끝(2,000)에서도 어느 쪽에서 합쳐도 같다 — 자르기 전에 번호 차례로 (Codex 274차)
  const big = (from) => ({ fv: 2, fav: Object.fromEntries(Array.from({ length: 1500 }, (_, i) => [String(from + i), 5])) }); // fv 2 — 불꽃 포켓몬도 그대로(v465)
  const m1 = mergeCook(big(1), big(5001));
  const m2 = mergeCook(big(5001), big(1));
  assert.deepEqual(m1, m2);
  assert.equal(Object.keys(m1.fav).length, 2000);
  assert.equal(m1.fav['1'], 5);
  assert.equal(m1.fav['5500'], 5);
  assert.equal(m1.fav['5501'], undefined, '큰 번호부터 잘린다');
  const a = { book: { steak: 4 }, day: 2 };
  const b = { book: { omelet: 1 }, fav: { 658: 3 }, day: 5 };
  assert.deepEqual(mergeCook(a, b), mergeCook(b, a), '어느 쪽에서 합쳐도 같다');
  assert.deepEqual(mergeCook(mergeCook(a, b), b), mergeCook(a, b), '두 번 합쳐도 늘지 않는다');
});

test('💾 프로필 — cloneProfile이 깊게 복사 · 백업 병합은 옛 쪽 요리책도 남기고 💗 날은 큰 쪽', () => {
  const p = home({ cook: { book: { friedegg: 3 }, day: 8 } });
  const c = cloneProfile(p);
  c.cook.book.steak = 9;
  assert.deepEqual(p.cook.book, { friedegg: 3 });
  const newer = { ...home({ cook: { book: { omelet: 9 }, day: 5 } }), updatedAt: 20 };
  const older = { ...home({ cook: { book: { friedegg: 3 }, fav: { 25: 2 }, day: 8 } }), updatedAt: 10 };
  const m = mergeStatRecord('profile', older, newer);
  assert.deepEqual(m.cook, { book: { friedegg: 3, omelet: 9 }, fav: { 25: 2 }, fv: 2, day: 8, box: [], rev: 0 });
  const none = mergeStatRecord('profile', { ...emptyProfile(), updatedAt: 1 }, { ...emptyProfile(), updatedAt: 2 });
  assert.equal('cook' in none, false, '둘 다 없으면 칸을 두지 않는다');
});

test('🍳 요리 다 만듦 — 표에 있는 요리는 처음일 때만 요리책에(그날) · 두 번째는 그대로 · 나만의 요리는 적을 것 없음 · 막는 까닭', () => {
  const p = home({ items: { [E]: 1, [S]: 1 } });
  assert.deepEqual(cookRule(p, 'pan', [E], NOW), { ok: true, rid: 'friedegg', isNew: true });
  assert.deepEqual(p.cook, { book: { friedegg: dayNum(NOW) }, fav: {}, fv: 2, day: 0, box: [], rev: 0 });
  assert.deepEqual(cookRule(p, 'pan', [E], NOW + 3 * DAY), { ok: true, rid: 'friedegg', isNew: false });
  assert.equal(p.cook.book.friedegg, dayNum(NOW), '처음 만든 날 그대로');
  assert.deepEqual(cookRule(p, 'pot', [S, E], NOW), { ok: true, rid: '', isNew: false });
  assert.deepEqual(Object.keys(p.cook.book), ['friedegg']);
  assert.deepEqual(cookRule(home({ items: { [E]: 1 }, placed: false }), 'pan', [E], NOW), { ok: false, why: 'nokitchen' }, '조리대가 서랍에');
  assert.deepEqual(cookRule(p, 'pan', [M], NOW), { ok: false, why: 'none' }, '없는 재료(다른 화면에서 버림)');
  assert.deepEqual(cookRule(p, 'oven', [E], NOW), { ok: false, why: 'bad' });
  assert.deepEqual(cookRule(p, 'pan', [E, E], NOW), { ok: false, why: 'bad' });
  assert.deepEqual(cookRule(p, 'pan', [], NOW), { ok: false, why: 'bad' });
  assert.equal(cookRule(home({ items: {} }), 'pan', ['base_rice'], NOW).rid, '', '밥만 볶아도 된다(기본 재료) — 나만의 요리');
  assert.equal(kitchenPlaced(home()), true);
  assert.equal(kitchenPlaced(home({ placed: false })), false);
});

test('🤝 파트너에게 주기 — 💗 하루 한 번(다음 날 또) · 시계를 되돌려도 또 안 받음 · 좋아하는 맛이면 ✨ · 맛을 처음 알면 적는다 · 파트너 없으면 막음', () => {
  const p = home({ items: { [E]: 1 } });
  const r1 = cookGiveRule(p, 'pan', [E], NOW);
  assert.deepEqual(r1, { ok: true, mon: PIKA, star: false, fl: 'savory', heart: true, bond: 1, known: false, mess: false });
  assert.equal(bondOf(p.homePlay, PIKA), 1);
  assert.equal(p.cook.day, dayNum(NOW));
  const r2 = cookGiveRule(p, 'bowl', ['food_orange', 'food_grape'], NOW + 1000);
  assert.deepEqual(r2, { ok: true, mon: PIKA, star: true, fl: 'sour', heart: false, bond: 1, known: true, mess: false }, '과일 샐러드 = 새콤 → 피카츄 ✨');
  assert.deepEqual(p.cook.fav, { [PIKA]: dayNum(NOW) });
  assert.equal(cookGiveRule(p, 'bowl', ['food_orange', 'food_grape'], NOW + 2000).known, false, '두 번째는 이미 안다');
  assert.equal(cookGiveRule(p, 'pan', [E], NOW - 3 * DAY).heart, false, '시계를 되돌려도');
  const r3 = cookGiveRule(p, 'pan', [E], NOW + DAY);
  assert.equal(r3.heart, true, '다음 날');
  assert.equal(bondOf(p.homePlay, PIKA), 2);
  assert.equal(cookGiveRule(p, 'pan', [E], (3e6 + 10) * DAY).heart, false, '깨진 먼 앞날(날 번호 3,000,010 — 읽히는 날)엔 주지 않는다');
  assert.equal(cookGiveRule(p, 'pan', [E], 1e16).heart, false, '날로 못 읽는 시각도');
  assert.deepEqual(cookGiveRule(home({ partner: 0 }), 'pan', [E], NOW), { ok: false, why: 'nopal' });
  assert.deepEqual(cookGiveRule(p, 'pan', [E, E], NOW + 2 * DAY), { ok: false, why: 'bad' });
  // 💗는 가구 놀이(homePlay.days)와 따로 — 가구 놀이 날을 건드리지 않는다
  assert.deepEqual(playOf(p.homePlay).days, {});
});

test('🍳 조리대 가구 — 기기 · 💰2,500 🔷5 🔶1 · 바닥 두 칸(세로로도) · 🧊 냉장고를 가져야(서랍이어도) 산다 · 그림 가로·세로', () => {
  const k = furnById(KITCHEN_ID);
  assert.equal(KITCHEN_ID, 'f_kitchen');
  assert.deepEqual([k.group, k.price, k.w, k.at, k.art, k.need, k.emoji], ['device', 2500, 2, 'floor', 'kitchen', FRIDGE_ID, '🍳']);
  assert.deepEqual(houseCost(KITCHEN_ID), { coins: 2500, items: { stone_math: 5, stone_english: 1 } }, '냉장고와 같은 값');
  assert.equal(canTurn(k), true);
  assert.equal(FURN_ART.kitchen.shape, 'wide');
  assert.equal(FURN_ART_TURN.f_kitchen.shape, 'turn');
  assert.equal(FURN.filter((f) => f.id === KITCHEN_ID).length, 1);
  const rich = (items) => cloneProfile({ ...emptyProfile(), coins: 1e5, items: { stone_math: 99, stone_english: 99, ...items }, house: { started: true, seq: 1, rooms: [{ id: R1, wall: '', floor: '', items: [] }] } });
  assert.deepEqual(houseBuyCheck(rich({}), KITCHEN_ID), { ok: false, why: 'need', have: 0, need: FRIDGE_ID });
  assert.deepEqual(houseBuyRule(rich({}), KITCHEN_ID), { ok: false, why: 'need' });
  assert.deepEqual(houseBuyCheck(rich({ [FRIDGE_ID]: 1 }), KITCHEN_ID), { ok: true, have: 0 }, '냉장고가 서랍에 있어도');
  assert.equal(houseBuyCheck(rich({}), FRIDGE_ID).ok, true, '다른 기기는 그대로');
  const poor = cloneProfile({ ...rich({ [FRIDGE_ID]: 1 }), coins: 10 });
  assert.equal(houseBuyCheck(poor, KITCHEN_ID).why, 'short');
});

test('💾 xp 잇기 — 조리대를 사서 놓고 요리하면 요리책이 저장되고 다시 읽어도 남는다 · 주기는 💗 저장 · 서랍에 넣으면 막힌다', async () => {
  await initProfile();
  await houseDo(houseStartRule);
  await houseDo((p) => { p.coins = 1e5; p.items.stone_math = 1e3; p.items.stone_english = 1e3; p.items[E] = 1; p.partner = PIKA; p.caught = { ...(p.caught || {}), [PIKA]: 1 }; return { ok: true }; });
  assert.deepEqual(await houseDo((p) => houseBuyRule(p, KITCHEN_ID)), { ok: false, why: 'need' });
  assert.deepEqual(await houseDo((p) => houseBuyRule(p, FRIDGE_ID)), { ok: true });
  assert.deepEqual(await houseDo((p) => houseBuyRule(p, KITCHEN_ID)), { ok: true });
  assert.deepEqual(await cookDone('pan', [E]), { ok: false, why: 'nokitchen' }, '아직 서랍에');
  const put = await houseDo((p) => placeRule(p, R1, KITCHEN_ID, 0, 3));
  assert.equal(put.ok, true, JSON.stringify(put));
  assert.deepEqual(await cookDone('pan', [E]), { ok: true, rid: 'friedegg', isNew: true });
  assert.deepEqual(await cookDone('pan', [E]), { ok: true, rid: 'friedegg', isNew: false });
  const g = await cookGive('pan', [E]);
  assert.equal(g.ok, true);
  assert.equal(g.heart, true);
  await reloadProfile();
  const pf = getProfileSnapshot();
  assert.deepEqual(Object.keys(cookOf(pf.cook).book), ['friedegg']);
  assert.ok(cookOf(pf.cook).day > 0);
  assert.equal(bondOf(pf.homePlay, PIKA) >= 1, true);
  assert.equal(pf.items[E], 1, '달걀은 그대로');
  const u = pf.house.rooms.flatMap((r) => r.items).find((i) => i.id === KITCHEN_ID).u;
  assert.equal((await houseDo((p) => storeRule(p, R1, u))).ok, true);
  assert.deepEqual(await cookDone('pan', [E]), { ok: false, why: 'nokitchen' });
});

test('🛑 블랙박스 — 주방이 떠 있으면 「🍳 주방」', () => {
  assert.equal(houseSceneLine({ tab: 'room', cook: true }), '🏠 방 · 🍳 주방');
  assert.equal(houseSceneLine({ tab: 'room', fridge: true, cook: true }), '🏠 방 · 🧊 냉장고 · 🍳 주방');
  assert.equal(houseSceneLine({ tab: 'room', cook: 'yes' }), '🏠 방 · 🍳 주방', '참 같은 값');
  assert.equal(houseSceneLine({ tab: 'room' }), '🏠 방');
});

test('🔗 화면 잇기 — 조리대 도구 [🍳 요리하기] · 집을 닫으면 주방도 · 블랙박스 · 가게 카드(쓸 곳 · 냉장고 먼저) · sw 앱 셸 · 판 v452부터', () => {
  const hv = src('js/houseview.js');
  const fn = (s, head) => s.slice(s.indexOf(head), s.indexOf('\n}\n', s.indexOf(head)));
  assert.match(hv, /import \{ openCook, closeCook, isCookOpen \} from '\.\/cookview\.js';/);
  assert.match(fn(hv, 'function toolsEl('), /if \(it\.id === KITCHEN_ID\) \{[^\n]*\n {4}const cook = el\('button', 'btn btn-primary house-tool', '🍳 요리하기'\);[\s\S]*?openCook\(\{ onClose:/);
  assert.match(fn(hv, 'export function closeHouse('), /closeFridge\(\);[^\n]*\n {2}closeCook\(\);/);
  assert.match(fn(hv, 'function houseScene('), /cook: isCookOpen\(\)/);
  const card = fn(hv, 'function shopCard(');
  assert.match(card, /if \(it\.id === KITCHEN_ID\) b\.appendChild\(el\('span', 'house-shop-what', KITCHEN_HINT\)\);/);
  assert.match(card, /c\.why === 'need' \? ' is-short'|c\.why === 'need' \? ' is-short' : ''|\|\| c\.why === 'need' \? ' is-short'/);
  assert.match(card, /c\.why === 'need' \? furnById\(c\.need\)/);
  assert.match(fn(hv, 'async function shopTap('), /needD \? needLine\(it, needD\)/);
  const sw = src('sw.js');
  for (const f of ['./js/cook.js', './js/cookview.js']) assert.ok(sw.includes(`'${f}'`), f);
  // v452부터 — 다음 판이 올라가도 이 시험은 그대로 (판 번호는 새 판 시험이 박는다)
  const ver = (t, re) => Number((re.exec(t) || [])[1]);
  assert.ok(ver(sw, /const CACHE_VERSION = 'v(\d+)';/) >= 452);
  assert.ok(ver(src('js/version.js'), /export const APP_VERSION = 'v(\d+)';/) >= 452);
});

test('🔗 가게 말 — 「🍳 조리대는 🧊 냉장고가 있어야 살 수 있어요 — 🧊 냉장고부터 사요」 · 카드 한 줄', async () => {
  const { needLine, KITCHEN_HINT } = await import('../js/houseview.js');
  assert.equal(needLine(furnById(KITCHEN_ID), furnById(FRIDGE_ID)), '🍳 조리대는 🧊 냉장고가 있어야 살 수 있어요 — 🧊 냉장고부터 사요');
  assert.equal(KITCHEN_HINT, '놓으면 🍳 요리하기 — 냉장고 음식으로 요리해요');
});

test('🖐️ 주방 화면 — 닫으면 안을 비운다 · Esc · 초점 가두기 · 다시 읽으면 조리대가 없을 때 닫힘 · 계속 도는 움직임은 요리할 때만 · 아이 화면에 셈 글 없음', async () => {
  const cv = src('js/cookview.js');
  const fn = (s, head) => s.slice(s.indexOf(head), s.indexOf('\n}\n', s.indexOf(head)));
  const close = fn(cv, 'export function closeCook(');
  assert.match(close, /for \(const s of \['\.ck-strip', '\.ck-tools', '\.ck-slots', '\.ck-seas', '\.ck-stage', '\.ck-book', '\.ck-box', '\.ck-done'\]\) \$q\(s\)\.innerHTML = '';/, '🧂 양념 접시·🍱 내 요리도 (v465)');
  assert.match(close, /ui\.seq \+= 1;/, '늦게 끝난 손놀이는 버린다');
  assert.match(cv, /window\.addEventListener\('keydown', \(e\) => \{ if \(ui\.open && e\.key === 'Escape'\)/);
  assert.match(cv, /document\.addEventListener\('focusin'/);
  assert.match(cv, /if \(!kitchenPlaced\(getProfileSnapshot\(\)\)\) \{ closeCook\(\); return; \}/);
  // 요리책을 적는 길은 하나(cookDone) — 표에 있고 아직 없는 요리일 때만
  assert.equal((cv.match(/cookDone\(/g) || []).length, 1);
  assert.match(fn(cv, 'async function finish('), /const rid = dish\.kind === 'mess' \? MESS_ID : dish\.recipe \? dish\.recipe\.id : '';[\s\S]*if \(rid && !cookOf\(getProfileSnapshot\(\)\.cook\)\.book\[rid\]\)/, '🌀 뒤죽박죽도 요리책에 (v465)');
  // 셈 글 없음 — 몇 개 · 남은 · n/m 같은 말을 쓰지 않는다
  const strings = cv.match(/'[^'\n]*'|`[^`]*`/g) || [];
  for (const s of strings) assert.doesNotMatch(s, /남았|남은|개 더|\d+\s*\/\s*\d+/, s);
  const css = src('css/style.css');
  const ck = css.split('\n').filter((l) => l.startsWith('.ck'));
  for (const l of ck.filter((x) => /infinite/.test(x))) assert.match(l, /^\.ck-sv\.(is-hot|is-pan\.is-hot|is-askup) /, `계속 도는 움직임은 요리 무대에서만: ${l}`);
  assert.match(css, /\.ck-tools\.is-ready \.ck-tool \{[^}]*animation: ck-ready 0\.7s ease-in-out 2 alternate;/, '준비 반짝임은 두 번만');
  // Codex 274차 — 주는 중엔 [다시 만들기]를 안 받고 · 판을 비우면 잠금·그림 틀도 푼다 · 꾹 누르기 틀은 제 차례·제 손놀이만 · 다시 읽으면 주기 단추도 지금 파트너로
  assert.match(cv, /b\.dataset\.do === 'again' && !ui\.busy\) backToBoard\(/);
  assert.match(fn(cv, 'async function onKeep('), /if \(ui\.phase !== 'done' \|\| ui\.busy \|\| !ui\.dish\) return;/, '🍱 보관도 저장 중엔 한 번만 (v465)');
  const back = fn(cv, 'function backToBoard(');
  assert.match(back, /ui\.seq \+= 1;[^\n]*\n {2}ui\.busy = false;/);
  assert.match(back, /cancelAnimationFrame\(ui\.raf\);/);
  assert.match(close, /cancelAnimationFrame\(ui\.raf\);/);
  assert.match(fn(cv, 'function waitHold('), /if \(!ui\.open \|\| ui\.seq !== seq \|\| ui\.gest !== g \|\| t0 === null\) return;/);
  assert.match(cv, /if \(ui\.phase === 'done'\) \{ const db = \$q\('\.ck-db'\); if \(db\) db\.innerHTML = doneButtons\(\); \}/);
  // 빙글빙글은 한쪽으로 돈 만큼(stirStep) — 앞뒤로 흔들면 도로 빠지고 가운데를 지나는 곧은 줄은 안 센다
  const stir = fn(cv, 'function waitStir(');
  assert.match(stir, /st = stirStep\(st, a, near\);/);
  assert.match(stir, /const p = stirProgress\(st, need, path, pathNeed\(\)\);\n {8}setBar\(p\);\n {8}if \(p >= 1\)/);
  assert.match(stir, /turns \* Math\.PI \* sv\.getBoundingClientRect\(\)\.width \* STIR_RING \* STIR_PATH_X/);
  assert.match(stir, /up: \(\) => \{ st = stirRelease\(st\);/);
  assert.match(stir, /< r\.width \* STIR_CORE\]/);
  const { dishPicHtml, hintLine, doneLine, COOK_WHY, angleStep, stirStep, stirRelease, stirTurned, stirDone, stirProgress, STIR_JUMP, STIR_CORE_JUMP, STIR_PATH_X } = await import('../js/cookview.js');
  // 🛟 진행 = 원으로 돈 몫과 저은 길이 가운데 큰 쪽 · 1에서 멈춤 · 원 두 바퀴면 끝 · 다른 모양은 고리 둘레의 세 배씩 (Codex 279차 — 실패 없음)
  const st0 = { last: null, acc: 0, run: 0, skip: false };
  assert.equal(STIR_PATH_X, 3);
  assert.equal(stirProgress(st0, 4 * Math.PI, 0, 100), 0);
  assert.equal(stirProgress(st0, 4 * Math.PI, 50, 100), 0.5, '저은 길이만으로도 찬다');
  assert.equal(stirProgress(st0, 4 * Math.PI, 300, 100), 1, '1에서 멈춤');
  assert.equal(stirProgress({ ...st0, acc: 2 * Math.PI }, 4 * Math.PI, 10, 100), 0.5, '큰 쪽');
  assert.equal(stirProgress({ ...st0, acc: 4 * Math.PI - 1e-9 }, 4 * Math.PI, 0, 100), 1, '딱 두 바퀴면 끝(여유)');
  assert.equal(stirProgress(st0, 4 * Math.PI, NaN, 100), 0);
  // 🥄 stirStep 걸음 — 실제 손가락 길처럼 점을 따라 (Codex 275차: 가운데를 지나는 곧은 줄 오가기)
  // 점 하나가 null이면 손을 뗐다 다시 댄 것
  const walkSt = (pts, cx = 100, cy = 70, core = 14) => pts.reduce((st, pt) => (pt ? stirStep(st, Math.atan2(pt[1] - cy, pt[0] - cx), Math.hypot(pt[0] - cx, pt[1] - cy) < core) : stirRelease(st)), { last: null, acc: 0, run: 0 });
  const walk = (pts, cx, cy, core) => stirTurned(walkSt(pts, cx, cy, core));
  const circle = (turns, dir = 1) => Array.from({ length: Math.round(turns * 36) + 1 }, (_, k) => [100 + 60 * Math.cos(dir * k * Math.PI / 18), 70 + 60 * Math.sin(dir * k * Math.PI / 18)]);
  assert.ok(Math.abs(walk(circle(2)) - 4 * Math.PI) < 1e-6, '시계 방향 두 바퀴');
  assert.ok(Math.abs(walk(circle(2, -1)) - 4 * Math.PI) < 1e-6, '반대 방향 두 바퀴(어느 쪽이든 된다)');
  const line = [];
  for (let r = 0; r < 6; r++) for (const x of [160, 130, 100, 70, 40, 70, 100, 130]) line.push([x, 70]);
  assert.ok(Math.abs(walk(line)) < Math.PI / 2, '가운데를 지나는 곧은 줄을 여섯 번 오가도 바퀴가 안 된다');
  const sparse = [];
  for (let r = 0; r < 6; r++) sparse.push([160, 70], [40, 70], [160, 71]);
  assert.ok(Math.abs(walk(sparse)) < Math.PI / 2, '점이 드문 빠른 가로지르기도(한 걸음 반 바퀴는 안 센다)');
  const wiggle = [];
  for (let r = 0; r < 24; r++) wiggle.push(...[0, 1, 2, 3, 2, 1].map((k) => [100 + 60 * Math.cos(k * 0.3), 70 + 60 * Math.sin(k * 0.3)]));
  assert.ok(Math.abs(walk(wiggle)) < Math.PI, '한쪽에서 앞뒤로 흔들기');
  assert.deepEqual(stirStep({ last: 1, acc: 2, run: 1 }, 1 + STIR_JUMP + 0.1, false), { last: 1 + STIR_JUMP + 0.1, acc: 2, run: 0, skip: false }, '크게 건너뛰면 아직 확정 안 된 몫을 버린다');
  assert.deepEqual(stirStep({ last: 1, acc: 2, run: 1 }, 0, true), { last: 1, acc: 2, run: 1, skip: true }, '가운데 둘레 안의 점은 안 쓴다 — 기준 각·돌던 몫 그대로 (Codex 277·278차)');
  assert.deepEqual(stirStep(null, 0.5, false), { last: 0.5, acc: 0, run: 0, skip: false });
  assert.deepEqual(stirRelease({ last: 1, acc: 7, run: 3, skip: true }), { last: null, acc: 7, run: 0, skip: false }, '손을 떼도');
  // 가운데를 건넌 걸음만 162°까지 — 넘으면 건너뜀(한가운데를 곧게 가로지름) · 가운데를 안 건넌 걸음은 90°까지
  assert.ok(Math.abs(stirStep({ last: 0, acc: 0, run: 0.5, skip: true }, 2, false).run - 2.5) < 1e-12, '가운데를 건넌 115° 걸음은 센다');
  assert.equal(stirStep({ last: 0, acc: 0, run: 0.5, skip: false }, 2, false).run, 0, '안 건넌 115° 걸음은 건너뜀');
  assert.equal(stirStep({ last: 0, acc: 0, run: 0.5, skip: true }, STIR_CORE_JUMP + 0.05, false).run, 0, '162°를 넘으면 건너뜀');
  // Codex 276차 — 촘촘히 긋고 한 번에 휙 되돌아오기 · 긋고 떼고 다시 대기를 되풀이해도 바퀴가 안 된다
  const outBack = [];
  for (let r = 0; r < 8; r++) { for (let x = 0; x <= 200; x += 10) outBack.push([x, 100]); outBack.push([0, 100]); }
  assert.ok(walk(outBack) < Math.PI, '촘촘히 긋고 휙 되돌아오기 여덟 번');
  const lifts = [];
  for (let r = 0; r < 8; r++) { for (let x = 0; x <= 200; x += 10) lifts.push([x, 100]); lifts.push(null); }
  assert.ok(walk(lifts) < Math.PI, '긋고 떼고 다시 대기 여덟 번');
  // 다 돈 바퀴는 끊겨도 남는다 — 한 바퀴 반을 돌고 손을 떼면 한 바퀴
  // Codex 277차 — 딱 한 바퀴를 돌고 손을 떼기를 네 번 = 네 바퀴(소수 끝자리로 사라지지 않게) · 점 수가 달라도
  for (const per of [24, 36, 48, 60]) {
    const one = Array.from({ length: per + 1 }, (_, k) => [100 + 60 * Math.cos(k * 2 * Math.PI / per), 70 + 60 * Math.sin(k * 2 * Math.PI / per)]);
    assert.ok(walk([...one, null, ...one, null, ...one, null, ...one, null]) > 8 * Math.PI - 1e-6, `한 바퀴씩 떼며 네 번 (${per}점)`);
    assert.equal(stirDone(walkSt([...one, null, ...one]), 4 * Math.PI), true, `딱 두 바퀴면 그릇 끝 (${per}점 · Codex 278차)`);
  }
  // 가운데를 스치는 원(반지름 60 · 가운데에서 50 비껴 — 가운데 둘레 14 안을 지난다)도 몇 바퀴 돌면 두 바퀴가 찬다
  const off = Array.from({ length: 10 * 72 + 1 }, (_, k) => [150 + 60 * Math.cos(k * Math.PI / 36), 70 + 60 * Math.sin(k * Math.PI / 36)]);
  assert.ok(walk(off.slice(0, 1 * 72 + 1)) > 0, '한 바퀴 돌면 조금이라도 찬다');
  assert.ok(walk(off) >= 4 * Math.PI, '가운데를 스치는 원 열 바퀴면 두 바퀴가 넘는다');
  // Codex 278차 — 가운데 가까이(10)를 지나는 곧은 줄을 촘촘히 긋고 가운데를 거쳐 되돌아오기를 스무 번 해도 바퀴가 안 된다
  const viaCore = [];
  for (let r = 0; r < 20; r++) { for (let x = 0; x <= 200; x += 10) viaCore.push([x, 80]); viaCore.push([100, 80], [0, 80]); }
  assert.ok(walk(viaCore) < Math.PI, '가운데를 거쳐 되돌아오는 곧은 줄');
  const kept = (v) => v > 2 * Math.PI - 1e-6 && v < 2 * Math.PI + 0.3; // 한 바퀴(소수 끝자리로 한 걸음 늦게 확정될 수 있다)
  assert.ok(kept(walk([...circle(1.5), null])), '다 돈 한 바퀴는 남고 반 바퀴는 버린다');
  assert.ok(kept(walk([...circle(1.25), [100 + 60 * Math.cos(Math.PI / 2 + 2.5), 70 + 60 * Math.sin(Math.PI / 2 + 2.5)]])), '크게 건너뛰어도 다 돈 바퀴는 남는다');
  assert.ok(Math.abs(angleStep(3, -3) - (2 * Math.PI - 6)) < 1e-9, '-π 쪽으로 넘어가도 짧은 쪽');
  assert.ok(Math.abs(angleStep(-3, 3) + (2 * Math.PI - 6)) < 1e-9);
  assert.equal(angleStep(1, 1.5), 0.5);
  let acc = 0; let last = 0;
  for (let k = 1; k <= 48; k++) { const a = ((k % 2 ? 0.4 : 0) - Math.PI) % Math.PI; acc += angleStep(last, a); last = a; }
  assert.ok(Math.abs(acc) < Math.PI, '한 자리에서 앞뒤로 흔들기는 한 바퀴가 안 된다');
  acc = 0; last = 0;
  for (let k = 1; k <= 48; k++) { const a = Math.atan2(Math.sin(k * Math.PI / 12), Math.cos(k * Math.PI / 12)); acc += angleStep(last, a); last = a; }
  assert.ok(Math.abs(Math.abs(acc) - 4 * Math.PI) < 1e-9, '한쪽으로 두 바퀴 = 4π');
  assert.equal(hintLine(recipeById('steak'), {}), '🥩 고기가 들어가요 · 🛒 마트');
  assert.equal(hintLine(recipeById('omelet'), { [E]: 1, food_cheese: 1 }), '🥚 달걀이 들어가요');
  assert.equal(hintLine(recipeById('fruitsalad'), {}), '🍎 과일만 여러 가지');
  assert.equal(doneLine(dishOf('pan', [E])), '달걀프라이 완성!');
  assert.equal(doneLine(dishOf('pan', [S])), '요리책엔 없는 조합이에요 — 다른 도구로도 해 볼까요?');
  // v465부터 그릇 모양 + 그림 글자 대신 요리 그림 파일(img/cook) — 자세한 것은 kitchen465 시험
  assert.match(dishPicHtml(dishOf('pan', [E])), /<img src="img\/cook\/friedegg\.webp"/);
  assert.doesNotMatch(dishPicHtml({ img: 'x" onerror="1' }), /onerror/, '그림 주소는 img/cook 안 것만');
  assert.match(dishPicHtml(dishOf('pot', ['food_fish', S])), /🐟<\/b><b>🍓/, '나만의 요리는 넣은 재료 그림');
  assert.ok(COOK_WHY.nokitchen && COOK_WHY.none && COOK_WHY.nopal && COOK_WHY.save);
});
