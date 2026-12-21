// 🍳 v465 주방 — 🧂 양념(마트에서 한 번 사면 계속) · 🌶️ 매콤한 맛 · 요리 그림(img/cook) · 🌀 뒤죽박죽 요리 · 🍱 보관·😋 먹기 — node --test tests/kitchen465.test.js
// 2026-12-20 진우 「양념·소스도 넣고 싶다」 · 아버님 「요리 그림을 진짜처럼」 「만든 요리를 갖고 있다가 나중에 먹기」 「잘못 섞으면 이상한 요리」 → 「추천대로」
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { BASE, BOARD_MAX, SEASON_MAX, BOX_MAX, FLAVORS, ODD_FLAVOR, flavorOf, TOOL_IDS, RECIPES, TYPE_FLAVOR, MESS_ID, MESS_KO, dishImg, seasonById, isSeason, splitIds, ingById, recipeById, prepOf, canUse, usableIngs, matchRecipe, mixDish, dishOf, isMess, favFlavor, hintIng, cookOf, mergeCook, cookRule, cookGiveRule, cookKeepRule, cookEatRule, cookGiveBoxRule, TOP_OVER } from '../js/cook.js';
import { FOODS, SPICES, TOPS, spiceById, foodById, zoneOwned } from '../js/food.js';
import { KITCHEN_ID, FRIDGE_ID, spiceBuyCheck, spiceBuyRule, foodBuyCheck, houseStartRule, houseBuyRule, placeRule } from '../js/house.js';
import { bondOf } from '../js/homeplay.js';
import { dayNum } from '../js/korean.js';
import { emptyProfile, cloneProfile, mergeStatRecord } from '../js/db.js';
import { newerIn } from './emojiver.js';
import { initProfile, reloadProfile, houseDo, getProfileSnapshot, cookDone, cookKeep, cookEat, cookGiveBox } from '../js/xp.js';

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const R1 = 'r1';
const DAY = 86400000;
const NOW = Date.UTC(2026, 11, 20, 3);
const PIKA = 25; // ⚡ 전기 → 새콤
const CHAR = 6; // 🔥 불꽃 → 매콤(v465)
const E = 'food_egg';
const M = 'food_milk';
const RICE = 'base_rice';
const KET = 'spice_ketchup';
const MAYO = 'spice_mayo';
const SOY = 'spice_soy';
const GOCHU = 'spice_gochujang';
/** 조리대가 놓인 집 */
const home = ({ items = {}, placed = true, partner = PIKA, cook, coins = 0, started = true } = {}) => cloneProfile({
  ...emptyProfile(),
  coins,
  items: { [FRIDGE_ID]: 1, [KITCHEN_ID]: 1, ...items },
  ...(partner ? { partner, caught: { [partner]: 1 } } : {}),
  house: { started, seq: 5, rooms: [{ id: R1, wall: '', floor: '', items: placed ? [{ u: 1, id: KITCHEN_ID, x: 1, y: 1, f: 0 }] : [] }] },
  ...(cook ? { cook } : {}),
});

test('🧂 양념 자료 — 열 가지(뿌리기 넷 💰100 · 짜기 여섯 💰150) · 맛은 여섯 맛 안 · 색 #rrggbb · 그림 글자는 Emoji 12 이하(없으면 그림 파일만) · 🧂 소금·🍯 꿀도 양념', () => {
  assert.equal(SPICES.length, 10);
  assert.equal(new Set(SPICES.map((s) => s.id)).size, 10);
  for (const s of SPICES) {
    assert.match(s.id, /^spice_[a-z]+$/, s.id);
    assert.ok(s.ko, s.id);
    assert.equal(s.price, s.act === 'shake' ? 100 : 150, s.id);
    assert.ok(['shake', 'squeeze'].includes(s.act), s.id);
    assert.ok(FLAVORS[s.fl], s.id);
    assert.match(s.c, /^#[0-9a-f]{6}$/, s.id);
    assert.equal(s.img, `img/cook/sp_${s.id.slice(6)}.webp`);
    if (s.emoji) assert.deepEqual(newerIn(s.emoji), [], s.id);
    assert.equal(spiceById(s.id), s);
    assert.equal(foodById(s.id), null, '음식 목록에는 없다(냉장고 칸을 안 쓴다)');
    assert.equal(isSeason(s.id), true);
    assert.equal(prepOf(s.id), '', '손질 없이 바로');
  }
  assert.deepEqual(SPICES.filter((s) => s.act === 'shake').map((s) => s.ko), ['마늘', '고춧가루', '민트', '카레 가루']);
  assert.deepEqual(SPICES.filter((s) => s.act === 'squeeze').map((s) => s.ko), ['케첩', '마요네즈', '간장', '고추장', '초코 시럽', '레몬즙']);
  assert.deepEqual(BASE.filter((b) => b.sea).map((b) => b.id), ['base_salt', 'base_honey']);
  assert.deepEqual([seasonById('base_salt').fl, seasonById('base_honey').fl], ['salty', 'sweet']);
  for (const x of [E, RICE, 'nope', 'constructor', null, 3]) assert.equal(seasonById(x), null, String(x));
  assert.equal(spiceById('constructor'), null);
  assert.deepEqual(splitIds([E, KET, RICE, 'base_salt']), { main: [E, RICE], seas: [KET, 'base_salt'] });
  assert.equal(SEASON_MAX, 2);
  assert.equal(BOX_MAX, 12);
});

test('🌶️ 맛 여섯 — 매콤은 불꽃이 좋아한다 · 🌀 뒤죽박죽 맛은 아무도 안 좋아한다', () => {
  assert.equal(FLAVORS.spicy.ko, '매콤한 맛');
  assert.deepEqual(newerIn(FLAVORS.spicy.emoji), []);
  assert.equal(TYPE_FLAVOR.fire, 'spicy');
  assert.deepEqual(Object.keys(TYPE_FLAVOR).filter((t) => TYPE_FLAVOR[t] === 'spicy'), ['fire']);
  assert.equal(TYPE_FLAVOR.dragon, 'salty');
  assert.equal(favFlavor(CHAR), 'spicy');
  assert.equal(flavorOf('odd'), ODD_FLAVOR);
  assert.equal(flavorOf('constructor'), ODD_FLAVOR);
  assert.equal(flavorOf('cool'), FLAVORS.cool);
  assert.ok(!Object.values(TYPE_FLAVOR).includes('odd'));
});

test('🧂 마트 — 조리대가 있어야 · 한 번만(있으면 「벌써 있어요」) · 💰 모자라면 몇 개 · 사면 가방에 하나 · 냉장고 칸과 상관없음', () => {
  const rich = (items, more = {}) => home({ items, coins: 1000, ...more });
  assert.deepEqual(spiceBuyCheck(rich({}), 'spice_nope'), { ok: false, why: 'unknown' });
  assert.deepEqual(spiceBuyCheck(rich({}), E), { ok: false, why: 'unknown' }, '음식은 양념 가게에서 안 판다');
  assert.deepEqual(spiceBuyCheck(rich({}, { started: false }), KET), { ok: false, why: 'gift' });
  assert.deepEqual(spiceBuyCheck(home({ items: { [KITCHEN_ID]: 0 }, coins: 1000 }), KET), { ok: false, why: 'nokitchen' });
  assert.deepEqual(spiceBuyCheck(home({ items: { [KITCHEN_ID]: 1 }, coins: 1000, placed: false }), KET), { ok: true }, '조리대가 서랍에 있어도 산다');
  assert.deepEqual(spiceBuyCheck(home({ coins: 149 }), KET), { ok: false, why: 'short', shortCoins: 1 });
  const p = rich({});
  assert.deepEqual(spiceBuyRule(p, KET), { ok: true });
  assert.equal(p.coins, 850);
  assert.equal(p.items[KET], 1);
  assert.deepEqual(spiceBuyRule(p, KET), { ok: false, why: 'have' }, '한 번만');
  assert.equal(p.coins, 850);
  assert.deepEqual(spiceBuyRule(p, 'spice_garlic'), { ok: true });
  assert.equal(p.coins, 750);
  assert.equal(zoneOwned(p.items, 'cold') + zoneOwned(p.items, 'frozen'), 0, '냉장고 칸을 안 쓴다');
  assert.equal(foodBuyCheck(rich({}), E).ok, true, '음식 사기는 그대로');
  assert.equal(canUse(p.items, KET), true);
  assert.equal(canUse(p.items, MAYO), false);
  assert.deepEqual(usableIngs(p.items).seas, ['base_salt', 'base_honey', 'spice_garlic', KET], '소금·꿀 다음 산 양념(마트 차례)');
});

test('🍳 양념 요리 — 열네 가지 제 재료로 바로 · 양념이 빠지면 재료만 맞는 요리 · 더 넣은 양념은 이름 앞에 · 맛은 마지막 양념', () => {
  const added = RECIPES.slice(30, 44); // v465 양념 요리 열넷 (v471 새 요리 넷은 kitchen471)
  assert.deepEqual(added.map((r) => r.id), ['chocomilk', 'lemonade', 'bibimbap', 'soyeggrice', 'omurice', 'teriyaki', 'spicychicken', 'bulgogi', 'garlicshrimp', 'garlicbread', 'pizzatoast', 'curryrice', 'chocobanana', 'mintbar']);
  for (const r of added) {
    const { main, seas } = splitIds(r.need);
    assert.ok(main.length >= 1 && main.length <= BOARD_MAX && seas.length >= 1 && seas.length <= SEASON_MAX, r.id);
    assert.equal(matchRecipe(r.tool, r.need), r, r.id);
    assert.equal(matchRecipe(r.tool, [...r.need].reverse()), r, `${r.id} 거꾸로`);
    assert.equal(isMess(r.tool, r.need), false, `${r.id}는 뒤죽박죽이 아니다`);
  }
  for (const r of RECIPES.filter((x) => x.need)) assert.equal(isMess(r.tool, r.need), false, r.id);
  assert.deepEqual(['bibimbap', 'spicychicken', 'bulgogi'].map((id) => recipeById(id).fl), ['spicy', 'spicy', 'spicy'], '🔥 불꽃 파트너가 ✨ 받을 매콤 요리');
  assert.equal(dishOf('pan', [RICE, E, KET]).ko, '오므라이스');
  assert.equal(dishOf('pan', [RICE, E]).ko, '달걀볶음밥', '케첩이 없으면');
  const d = dishOf('pan', [E, KET]);
  assert.deepEqual([d.kind, d.recipe.id, d.ko, d.fl, d.img, d.extra], ['recipe', 'friedegg', '케첩 달걀프라이', 'sour', 'img/cook/friedegg.webp', [KET]]);
  const two = dishOf('pan', [E, KET, SOY]);
  assert.deepEqual([two.ko, two.fl], ['케첩·간장 달걀프라이', 'salty'], '맛은 마지막에 넣은 양념');
  const om = dishOf('pan', [RICE, E, KET, MAYO]);
  assert.deepEqual([om.recipe.id, om.ko, om.fl, om.extra], ['omurice', '마요네즈 오므라이스', 'savory', [MAYO]], '표의 양념을 다 넣은 요리가 먼저');
  assert.equal(dishOf('pot', ['food_chicken', 'base_honey', SOY]).ko, '간장 닭다리 조림');
  const fs = dishOf('bowl', ['food_apple', 'food_grape', MAYO]);
  assert.deepEqual([fs.recipe.id, fs.ko, fs.fl, fs.tops], ['fruitsalad', '마요네즈 과일 샐러드', 'savory', []]);
  assert.equal(dishOf('pan', ['food_fish']).kind, 'mix', '생선구이는 소금이 있어야(그대로)');
  assert.equal(dishOf('pan', ['food_fish', 'base_salt']).recipe.id, 'grillfish');
  assert.equal(dishOf('pan', ['food_fish', 'base_salt', 'spice_lemon']).ko, '레몬즙 생선구이');
  // 나만의 요리 — 양념 이름이 앞에 · 맛은 양념
  assert.deepEqual(mixDish('pot', ['food_carrot', 'food_tomato', GOCHU]), { ko: '고추장 당근 토마토 국', fl: 'spicy' });
  const mx = dishOf('pot', ['food_carrot', 'food_tomato', GOCHU]);
  assert.deepEqual([mx.kind, mx.img, mx.extra, mx.tops], ['mix', 'img/cook/mix_pot.webp', [GOCHU], ['food_carrot', 'food_tomato']]);
  // 꼴 — 양념만은 안 됨 · 양념 셋은 안 됨 · 재료 다섯은 안 됨 · 재료 넷 + 양념 둘은 됨
  assert.equal(dishOf('pan', [KET]), null, '양념만으로는 요리하지 않는다');
  assert.equal(dishOf('pan', ['base_salt', 'base_honey']), null);
  assert.equal(dishOf('pan', [E, KET, SOY, MAYO]), null, '양념은 두 가지까지');
  assert.equal(dishOf('pan', [E, M, 'food_apple', 'food_banana', 'food_grape']), null);
  assert.ok(dishOf('pan', [E, M, 'food_apple', 'food_banana', KET, SOY]));
  assert.equal(dishOf('pan', [E, KET, KET]), null, '겹침');
});

test('🌀 뒤죽박죽 — 디저트 + 고기·생선 · 얼리면 안 되는 것 얼리기 · 아이스크림·빙수 굽기·끓이기 · 그 밖은 나만의 요리', () => {
  assert.equal(isMess('bowl', ['food_cake', 'food_fish']), true);
  assert.equal(isMess('pan', ['food_pudding', 'food_steak']), true);
  assert.equal(isMess('bowl', ['food_chicken', 'spice_choco']), true, '초코 시럽도 디저트');
  for (const id of ['food_chicken', 'food_steak', 'food_meat', 'food_fish', 'food_shrimp', E, 'food_dumpling', 'food_pizza']) assert.equal(isMess('ice', [id]), true, `얼리기 ${id}`);
  for (const id of ['food_icecream', 'food_softcream', 'food_bingsu']) for (const t of ['pan', 'pot']) assert.equal(isMess(t, [id]), true, `${t} ${id}`);
  assert.equal(isMess('bowl', ['food_icecream']), false, '그릇엔 괜찮다');
  assert.equal(isMess('ice', ['food_grape', 'food_apple']), false);
  assert.equal(isMess('pot', ['food_fish', 'food_strawberry']), false, '이상하지만 나만의 요리');
  const d = dishOf('ice', [E]);
  assert.deepEqual(d, { kind: 'mess', recipe: null, ko: MESS_KO, fl: 'odd', img: dishImg(MESS_ID), extra: [], tops: [], book: MESS_ID });
  assert.equal(matchRecipe('ice', [E]), null);
  assert.equal(dishOf('pan', ['food_cake', 'food_fish', KET]).kind, 'mess', '양념을 넣어도');
  const p = home({ items: { food_cake: 1, food_fish: 1 } });
  assert.deepEqual(cookRule(p, 'bowl', ['food_cake', 'food_fish'], NOW), { ok: true, rid: MESS_ID, isNew: true });
  assert.equal(p.cook.book[MESS_ID], dayNum(NOW), '📖 숨은 칸');
  assert.deepEqual(cookRule(p, 'bowl', ['food_fish', 'food_cake'], NOW + DAY), { ok: true, rid: MESS_ID, isNew: false });
  const g = cookGiveRule(p, 'bowl', ['food_cake', 'food_fish'], NOW);
  assert.deepEqual([g.ok, g.star, g.fl, g.heart, g.mess, g.known], [true, false, 'odd', true, true, false], '✨ 없음 · 💗 하루 한 번은 그대로');
  assert.equal(cookOf({ book: { mess: 5, junk: 1 } }).book.mess, 5, '저장 칸으로 읽힌다');
});

test('🌶️ 좋아하는 맛 다시 알기 — fv 없는(v464까지) 기록의 불꽃 포켓몬은 모르는 것으로 · fv 2부터는 그대로 · 매콤 요리를 주면 다시 알게 된다', () => {
  assert.deepEqual(cookOf({ fav: { [CHAR]: 5, [PIKA]: 4 } }).fav, { [PIKA]: 4 });
  assert.deepEqual(cookOf({ fv: 2, fav: { [CHAR]: 5, [PIKA]: 4 } }).fav, { [CHAR]: 5, [PIKA]: 4 });
  assert.deepEqual(mergeCook({ fav: { [CHAR]: 3 } }, { fv: 2, fav: { [CHAR]: 9 } }).fav, { [CHAR]: 9 }, '옛 쪽의 짭짤 기록은 빠지고 새 쪽만');
  const p = home({ partner: CHAR, items: { food_steak: 1, [GOCHU]: 1 }, cook: { fav: { [CHAR]: 3 }, day: 0 } });
  const salt = cookGiveRule(p, 'pan', ['food_steak', 'base_salt'], NOW);
  assert.deepEqual([salt.star, salt.known], [false, false], '짭짤은 이제 불꽃이 좋아하는 맛이 아니다');
  const r = cookGiveRule(p, 'pan', ['food_steak', GOCHU], NOW + 1000);
  assert.deepEqual([r.star, r.fl, r.known], [true, 'spicy', true], '고추장 불고기 = 매콤 → ✨ · 다시 알려 준다');
  assert.equal(p.cook.fv, 2);
  assert.equal(p.cook.fav[CHAR], dayNum(NOW));
});

test('🍱 보관 — 12개까지 · 보관한 때가 열쇠(겹치면 한 칸 뒤) · 바꾼 횟수 · 꼴이 틀리면 막음', () => {
  const p = home();
  assert.deepEqual(cookKeepRule(p, 'pan', [E, KET], NOW), { ok: true, at: NOW, n: 1 });
  assert.deepEqual(cookKeepRule(p, 'pan', [E], NOW), { ok: true, at: NOW + 1, n: 2 }, '같은 때면 한 칸 뒤');
  assert.deepEqual(p.cook.box, [{ t: 'pan', ids: [E, KET], at: NOW }, { t: 'pan', ids: [E], at: NOW + 1 }]);
  assert.equal(p.cook.rev, 2);
  assert.deepEqual(cookKeepRule(p, 'oven', [E], NOW), { ok: false, why: 'bad' });
  assert.deepEqual(cookKeepRule(p, 'pan', [KET], NOW), { ok: false, why: 'bad' });
  for (let i = 2; i < BOX_MAX; i++) assert.equal(cookKeepRule(p, 'pot', [E], NOW + 100 + i).ok, true);
  assert.deepEqual(cookKeepRule(p, 'pot', [E], NOW + 999), { ok: false, why: 'full' });
  assert.equal(p.cook.box.length, BOX_MAX);
  assert.equal(cookKeepRule(home(), 'pan', [E], 'x').at, 1, '깨진 시각은 1');
  assert.equal(cookKeepRule(home({ placed: false }), 'pan', [E], NOW).ok, true, '보관은 조리대 자리와 상관없음(이미 만든 요리)');
});

test('🍱 보관함 읽기 — 모르는 도구·꼴이 틀린 요리·깨진 때·겹친 때는 뺀다 · 때 차례 · 12개까지 · 바꾼 횟수는 0~10억', () => {
  const box = [
    { t: 'pan', ids: [E], at: 30 }, { t: 'oven', ids: [E], at: 31 }, { t: 'pan', ids: [KET], at: 32 }, { t: 'pan', ids: [E], at: 30 },
    { t: 'pot', ids: [E], at: -1 }, { t: 'pot', ids: [E], at: 1.5 }, 'x', null, { t: 'bowl', ids: ['food_apple', 'food_grape'], at: 10 },
  ];
  assert.deepEqual(cookOf({ box, rev: 7 }).box, [{ t: 'bowl', ids: ['food_apple', 'food_grape'], at: 10 }, { t: 'pan', ids: [E], at: 30 }]);
  assert.equal(cookOf({ rev: 7 }).rev, 7);
  for (const bad of [-1, 1.5, 'x', 2e9]) assert.equal(cookOf({ rev: bad }).rev, 0, String(bad));
  const many = Array.from({ length: 20 }, (_, i) => ({ t: 'pan', ids: [E], at: 100 - i }));
  assert.deepEqual(cookOf({ box: many }).box.map((e) => e.at), Array.from({ length: 12 }, (_, i) => 81 + i), '이른 때부터 12개');
});

test('😋 먹기 · 🤝 보관했다 주기 — 꺼내면 바꾼 횟수가 오른다 · 없으면 gone · 파트너가 없으면 보관함 그대로 · 💗는 요리하고 주기와 같은 하루 한 번', () => {
  const p = home({ items: { [E]: 1 } });
  cookKeepRule(p, 'pan', [E, KET], NOW);
  cookKeepRule(p, 'bowl', ['food_orange', 'food_grape'], NOW + 5);
  assert.deepEqual(cookEatRule(p, NOW), { ok: true, t: 'pan', ids: [E, KET] });
  assert.equal(p.cook.box.length, 1);
  assert.equal(p.cook.rev, 3);
  assert.deepEqual(cookEatRule(p, NOW), { ok: false, why: 'gone' });
  assert.deepEqual(cookEatRule(p, 'x'), { ok: false, why: 'gone' });
  assert.equal(bondOf(p.homePlay, PIKA), 0, '먹기는 보상 없음');
  const nopal = home({ partner: 0, cook: p.cook });
  assert.deepEqual(cookGiveBoxRule(nopal, NOW + 5, NOW), { ok: false, why: 'nopal' });
  assert.equal(nopal.cook.box.length, 1, '보관함 그대로');
  const g = cookGiveBoxRule(p, NOW + 5, NOW + 10);
  assert.deepEqual([g.ok, g.mon, g.star, g.fl, g.heart, g.known, g.t], [true, PIKA, true, 'sour', true, true, 'bowl'], '과일 샐러드 = 새콤 → 피카츄 ✨ · 💗');
  assert.equal(p.cook.box.length, 0);
  assert.equal(bondOf(p.homePlay, PIKA), 1);
  assert.equal(cookGiveRule(p, 'pan', [E], NOW + 20).heart, false, '같은 날 요리하고 주기로 또 받지 않는다');
  assert.deepEqual(cookGiveBoxRule(p, NOW + 5, NOW), { ok: false, why: 'gone' });
});

test('🍱 병합 — 보관함은 바꾼 횟수가 큰 쪽 통째로(먹은 요리가 옛 백업으로 되살아나지 않게) · 같으면 앞쪽 · 요리책은 합집합 그대로', () => {
  const old = { book: { friedegg: 3 }, box: [{ t: 'pan', ids: [E], at: 10 }, { t: 'pot', ids: [E], at: 11 }], rev: 2 };
  const now = { book: { omurice: 5 }, box: [{ t: 'pot', ids: [E], at: 11 }], rev: 3 };
  const m = mergeCook(now, old);
  assert.deepEqual(m.box, now.box);
  assert.equal(m.rev, 3);
  assert.deepEqual(m.book, { friedegg: 3, omurice: 5 });
  assert.deepEqual(mergeCook(old, now).box, now.box, '어느 쪽에서 합쳐도');
  assert.deepEqual(mergeCook({ box: [{ t: 'pan', ids: [E], at: 1 }], rev: 1 }, { box: [{ t: 'pot', ids: [E], at: 2 }], rev: 1 }).box, [{ t: 'pan', ids: [E], at: 1 }], '같으면 앞쪽');
  const newer = { ...home({ cook: now }), updatedAt: 20 };
  const older = { ...home({ cook: old }), updatedAt: 10 };
  assert.deepEqual(mergeStatRecord('profile', older, newer).cook.box, now.box);
  const c = cloneProfile(home({ cook: now }));
  c.cook.box[0].ids.push(KET);
  assert.deepEqual(now.box[0].ids, [E], '깊게 복사');
});

test('💾 xp 잇기 — 양념을 사서 오므라이스 · 보관 · 다시 읽어도 남음 · 먹으면 빠짐 · 보관했다 주기', async () => {
  await initProfile();
  await houseDo(houseStartRule);
  await houseDo((p) => { p.coins = 1e5; p.items.stone_math = 1e3; p.items.stone_english = 1e3; p.items[E] = 1; p.partner = PIKA; p.caught = { ...(p.caught || {}), [PIKA]: 1 }; return { ok: true }; });
  assert.deepEqual(await houseDo((p) => spiceBuyRule(p, KET)), { ok: false, why: 'nokitchen' });
  assert.equal((await houseDo((p) => houseBuyRule(p, FRIDGE_ID))).ok, true);
  assert.equal((await houseDo((p) => houseBuyRule(p, KITCHEN_ID))).ok, true);
  assert.equal((await houseDo((p) => placeRule(p, R1, KITCHEN_ID, 0, 3))).ok, true);
  assert.deepEqual(await cookDone('pan', [RICE, E, KET]), { ok: false, why: 'none' }, '케첩을 아직 안 샀다');
  assert.deepEqual(await houseDo((p) => spiceBuyRule(p, KET)), { ok: true });
  assert.deepEqual(await cookDone('pan', [RICE, E, KET]), { ok: true, rid: 'omurice', isNew: true });
  const k1 = await cookKeep('pan', [RICE, E, KET]);
  const k2 = await cookKeep('bowl', ['food_cake', 'food_fish']);
  assert.equal(k1.ok && k2.ok, true);
  await reloadProfile();
  let c = cookOf(getProfileSnapshot().cook);
  assert.deepEqual(c.box.map((e) => e.ids), [[RICE, E, KET], ['food_cake', 'food_fish']]);
  assert.equal(getProfileSnapshot().items[KET], 1, '양념은 줄지 않는다');
  assert.deepEqual(await cookEat(k1.at), { ok: true, t: 'pan', ids: [RICE, E, KET] });
  const g = await cookGiveBox(k2.at);
  assert.deepEqual([g.ok, g.mess, g.star], [true, true, false]);
  await reloadProfile();
  c = cookOf(getProfileSnapshot().cook);
  assert.deepEqual(c.box, []);
  assert.equal(c.rev, 4);
  assert.deepEqual(await cookEat(k1.at), { ok: false, why: 'gone' });
});

test('🖼️ 그림 — 표의 요리·뒤죽박죽·나만의 요리 바탕·양념 그림이 img/cook에 다 있다(남는 것 없음) · webp · 크기 작게 · 서비스워커가 미리 받는다', () => {
  const dir = new URL('../img/cook/', import.meta.url);
  const have = readdirSync(dir).filter((f) => !f.startsWith('.')).sort();
  let want = [...RECIPES.map((r) => r.id), MESS_ID, ...TOOL_IDS.map((t) => `mix_${t}`), ...SPICES.map((s) => `sp_${s.id.slice(6)}`), 'sp_salt', 'sp_honey',
    // 🎣 생선 요리 꼴 일곱 · 🍜 라면 그릇 꼴 일곱 + 생라면 과자 (v467)
    ...['grill', 'butter', 'braise', 'spicy', 'clear', 'sukhoe', 'stir'].map((f) => `fish_${f}`), ...['red', 'white', 'jjajang', 'fried', 'bibim', 'udon', 'cream', 'raw'].map((b) => `ramen_${b}`)];
  // 😋 다 먹은 그림 — 양념 그림 말고 요리 그림마다 하나 (v470)
  want.push(...want.filter((k) => !k.startsWith('sp_')).map((k) => `${k}_e`));
  // 🧅 라면·떡볶이 재료 그림(통째 · 썬 것) · 라면 위 고명 · 냄비 손놀이(면 덩이·풀린 면·수프 봉지) (v471)
  want.push(...TOPS.flatMap((t) => [`tp_${t.key}`, ...(t.cut ? [`tp_${t.key}_cut`] : [])]), ...[...new Set(Object.values(TOP_OVER))].map((k) => `to_${k}`), 'rm_block', 'rm_noodle', 'rm_soup');
  want = want.map((k) => `${k}.webp`).sort();
  assert.deepEqual(have, want);
  for (const f of have) {
    const buf = readFileSync(new URL(f, dir));
    assert.equal(buf.subarray(0, 4).toString('latin1'), 'RIFF', f);
    assert.equal(buf.subarray(8, 12).toString('latin1'), 'WEBP', f);
    assert.ok(statSync(new URL(f, dir)).size < 60 * 1024, `${f} 60KB 아래`);
  }
  for (const b of BASE.filter((x) => x.sea)) assert.ok(have.includes(b.img.slice(9)), b.id);
  const sw = src('sw.js');
  for (const f of have) assert.ok(sw.includes(`'./img/cook/${f}'`), `앱 셸에 ${f}`);
});

test('🖐️ 화면 조각 — 넣은 양념 그림(짜기 줄 · 뿌리기 점 · 민트 잎 · 밝은 양념은 테두리) · 요리 그림(주소는 img/cook만 · 그림자엔 양념 없음) · 재료 그림 · 힌트 · 완성 말', async () => {
  const { toppingSvg, dishPicHtml, ingIconHtml, hintLine, doneLine, COOK_WHY, SHAKE_PX, SQUEEZE_MS, BITES } = await import('../js/cookview.js');
  assert.equal(toppingSvg([]), '');
  assert.equal(toppingSvg(['nope', E]), '', '양념이 아니면 안 그린다');
  const k = toppingSvg([KET]);
  assert.match(k, /<path d="M27 40 [^"]+" fill="none" stroke="#d62828"/);
  assert.doesNotMatch(k, /#b08a4a/, '진한 소스는 테두리 없음');
  assert.match(toppingSvg([MAYO]), /stroke="#b08a4a"/, '마요네즈는 테두리');
  assert.equal((toppingSvg(['spice_chili']).match(/<circle /g) || []).length, 14);
  assert.equal((toppingSvg(['spice_mint']).match(/<ellipse /g) || []).length, 14);
  assert.match(toppingSvg(['base_salt']), /fill="#ffffff" stroke="#b08a4a"/, '흰 소금도 보이게');
  const two = toppingSvg([KET, SOY, MAYO]);
  assert.equal((two.match(/stroke="#d62828"|stroke="#4a2a14"/g) || []).length, 2);
  assert.doesNotMatch(two, /#fff1bf/, '두 개까지만');
  const pic = dishPicHtml(dishOf('pan', [E, KET]));
  assert.match(pic, /^<span class="ck-pic"><img src="img\/cook\/friedegg\.webp" alt="" draggable="false" decoding="async"><svg class="ck-top"/);
  assert.doesNotMatch(dishPicHtml({ img: 'img/cook/friedegg.webp', extra: [KET] }, true), /ck-top/, '그림자엔 양념 없음');
  assert.doesNotMatch(dishPicHtml({ img: 'https://x/y.webp' }), /<img/);
  assert.doesNotMatch(dishPicHtml({ img: 'img/cook/../x.webp' }), /<img/);
  assert.equal(dishPicHtml(null), '<span class="ck-pic"></span>');
  assert.match(dishPicHtml(dishOf('pot', ['food_fish', 'food_strawberry'])), /<span class="ck-tops"><b>🐟<\/b><b>🍓<\/b><\/span>/);
  assert.equal(ingIconHtml(KET), '<img class="ck-fimg" src="img/cook/sp_ketchup.webp" alt="" draggable="false" decoding="async">');
  assert.equal(ingIconHtml('base_salt'), '<img class="ck-fimg" src="img/cook/sp_salt.webp" alt="" draggable="false" decoding="async">');
  assert.equal(ingIconHtml(E), '<span class="ck-fe">🥚</span>');
  assert.equal(hintLine(recipeById('omurice'), { [E]: 1 }), '케첩이 들어가요 · 🛒 마트', '그림 글자 없는 양념은 이름만');
  assert.deepEqual(hintIng(recipeById('omurice'), { [E]: 1, [KET]: 1 }), { id: RICE, shop: false });
  assert.equal(doneLine(dishOf('ice', [E])), '앗, 뒤죽박죽 요리가 됐어요! 어울리지 않는 재료끼리 섞였나 봐요');
  assert.ok(COOK_WHY.full && COOK_WHY.gone);
  assert.deepEqual([SHAKE_PX, SQUEEZE_MS, BITES], [260, 700, 4], '😋 v470부터 네 입(꼴·자국은 cookeat.js)');
  assert.equal(ingById(KET).sea, true);
  assert.equal(ingById(E).sea, false);
});

test('🔗 잇기 — 주방(양념 접시 · 🍱 내 요리 · 보관하기 · 먹기 · 양념 손놀이) · 마트 양념 묶음 · CSS · 판 v465', () => {
  const cv = src('js/cookview.js');
  const fn = (s, head) => s.slice(s.indexOf(head), s.indexOf('\n}\n', s.indexOf(head)));
  assert.match(cv, /<button type="button" class="btn ck-boxbtn">🍱 내 요리<\/button><button type="button" class="btn ck-bookbtn">📖 요리책<\/button>/);
  assert.match(cv, /<div class="ck-seas" aria-label="양념 접시"><\/div>/);
  assert.match(fn(cv, 'function addItem('), /if \(isSeason\(id\)\) \{ addSea\(id\); return; \}/);
  assert.match(fn(cv, 'async function cook('), /let ids = \[\.\.\.main, \.\.\.seas\];/);
  assert.match(fn(cv, 'async function cook('), /if \(sp\.act === 'shake'\) \{[^\n]*await waitShake\(\); \} else \{[^\n]*await waitPress\(SQUEEZE_MS\); \}/);
  assert.match(fn(cv, 'function doneButtons('), /data-do="keep">🍱 보관하기/);
  assert.match(fn(cv, 'async function onBoxTap('), /if \(ea\.anim \|\| ea\.bites >= BITES\) return;/, '😋 v470 — 한 입 그림 중·다 먹은 뒤엔 그대로');
  assert.match(fn(cv, 'async function onBoxTap('), /\[r\] = await Promise\.all\(\[Promise\.resolve\(\)\.then\(\(\) => cookEat\(at\)\)\.catch\(\(\) => null\), anim\]\);/);
  assert.match(fn(cv, 'async function onBoxTap('), /r = await cookGiveBox\(at\);/);
  assert.match(fn(cv, 'function waitPress('), /if \(!ui\.open \|\| ui\.seq !== seq \|\| ui\.gest !== g \|\| t0 === null\) return;/, '그림 틀은 제 차례·제 손놀이만');
  assert.match(fn(cv, 'function showGive('), /r\.mess \? '으음…\? 그래도 고마워!'/);
  // Codex 308차 — ① 꽉 찬 보관함: 완성 카드를 잠깐 숨기고 🍱 내 요리 → 닫으면 같은 카드(다시 보관) ② 덮개 안 말 줄 ③ 덮개 동안 뒤는 inert · 다시 그린 뒤 초점
  assert.match(fn(cv, 'async function onKeep('), /if \(r && r\.why === 'full'\) \{ openBox\(true\);/);
  const ob = fn(cv, 'function openBox(');
  assert.match(ob, /if \(ui\.phase === 'done' && !fromDone\) return;/);
  assert.match(ob, /if \(ui\.boxFromDone\) \$q\('\.ck-done'\)\.hidden = true;/);
  assert.match(ob, /setInert\(true\);/);
  const cb = fn(cv, 'function closeBox(');
  assert.match(cb, /const back = ui\.boxFromDone && ui\.phase === 'done' && ui\.dish;/);
  assert.match(cb, /if \(back\) \$q\('\.ck-done'\)\.hidden = false;/);
  assert.match(cb, /focusOn\(back \? '\[data-do="keep"\]' : '\.ck-boxbtn'\);/);
  assert.match(fn(cv, 'function say('), /querySelectorAll\('\.ck-msg, \.ck-omsg'\)/);
  assert.match(fn(cv, 'function drawBox('), /<p class="ck-omsg" aria-live="polite">/);
  assert.match(fn(cv, 'function drawBook('), /<p class="ck-omsg" aria-live="polite">/);
  for (const f of ['function closeBox(', 'function openBook(', 'function closeBook(', 'export function closeCook(']) assert.match(fn(cv, f), /setInert\((true|false)\);/, f);
  assert.equal((fn(cv, 'async function onBoxTap(').match(/focusBox\(/g) || []).length, 4, '그만 먹기 · 다 먹음 · 못 먹음 · 못 줌 뒤 초점');
  // Codex 309차 — 덮개가 열렸으면 초점 가두기는 덮개의 [닫기]로 · 다시 읽어 덮개를 다시 그리면 같은 단추로
  assert.match(cv, /if \(ui\.open && ui\.box && !ui\.box\.contains\(e\.target\)\) focusOn\(overlayClose\(\)\);/);
  assert.match(cv, /if \(!\$q\('\.ck-box'\)\.hidden && !ui\.eat\) drawBox\(\);[^\n]*\n {6}if \(keep\) refocus\(keep\);/);
  // 아이 화면에 셈 글 없음
  const strings = cv.match(/'[^'\n]*'|`[^`]*`/g) || [];
  for (const s of strings) assert.doesNotMatch(s, /남았|남은|개 더|\d+\s*\/\s*\d+/, s);
  const hv = src('js/houseview.js');
  const mart = fn(hv, 'function martBox(');
  assert.match(mart, /el\('h3', 'house-h', '🧂 양념 — 한 번 사면 계속 써요'\)/);
  assert.match(mart, /for \(const sp of SPICES\) \{/);
  assert.match(fn(hv, 'async function martTap('), /const isSpice = !!spiceById\(id\);/);
  const { martWhy } = { martWhy: null };
  void martWhy;
  const css = src('css/style.css');
  for (const c of ['.ck-pic', '.ck-top', '.ck-seas', '.ck-ss', '.ck-spx', '.ck-box', '.ck-kg', '.ck-eatf', '.ck-boxbtn', '.house-mart-img']) assert.ok(css.includes(`\n${c} {`), c);
  assert.match(css, /\.ck-pic\.is-sil img \{ filter: brightness\(0\) opacity\(0\.16\); \}/);
  const ver = (t, re) => Number((re.exec(t) || [])[1]);
  assert.ok(ver(src('sw.js'), /const CACHE_VERSION = 'v(\d+)';/) >= 465);
  assert.ok(ver(src('js/version.js'), /export const APP_VERSION = 'v(\d+)';/) >= 465);
});

test('🔗 가게 말 — 양념은 조리대 먼저 · 벌써 있음 · 모자란 코인(그림 글자 없는 양념은 이름만)', async () => {
  const { martWhy, MART_HINT } = await import('../js/houseview.js');
  assert.equal(martWhy({ why: 'nokitchen' }, spiceById(KET)), '🍳 조리대가 있어야 양념을 살 수 있어요 — 🪑 가구의 📺 기기에서 조리대를 먼저 사요');
  assert.equal(martWhy({ why: 'have' }, spiceById(KET)), '케첩은 벌써 있어요 — 🍳 주방의 🧂 양념에서 써요');
  assert.equal(martWhy({ why: 'short', shortCoins: 30 }, spiceById('spice_garlic')), '🧄 마늘 — 코인 30개가 모자라요. 배우고 다시 와요!');
  assert.match(MART_HINT, /🧂 양념은 🍳 주방에 있어요/);
  assert.equal(FOODS.length, 30, '음식 목록은 그대로');
});
