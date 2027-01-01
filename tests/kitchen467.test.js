// 🍳 v467 주방 — 🎣 낚은 물고기 재료 · 생선 요리 꼴 · 🍜 라면(비공개 목록 · 봉지 그림 받기) · 📖 요리책 열쇠
// (2026-12-20 아버님 「생선 재료는 진우가 낚은 물고기로」 「진짜 라면 봉지로」 → 기본안 「추천대로」 + 「라면 여덟 가지 더」)
// ★ 라면 이름·봉지 그림은 공개 저장소에 두지 않는다 — 이 시험도 지어낸 이름(「가나라면」 같은)만 쓴다
// node --test tests/kitchen467.test.js
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { FISH_PRE, FISH_FORMS, fishKey, isFishId, fishFormsOf, fishForm, ramenDish, fishBookKey, ramenBookKey, RAMEN_SNACK, bookKeyOk, ingById, prepOf, canUse, usableIngs, dexOf, isMess, dishOf, matchRecipe, cookOf, mergeCook, cookRule, cookKeepRule, MESS_ID, dishImg } from '../js/cook.js';
import { RAMEN_PATH, RAMEN_PRICE, RAMEN_BOWLS, RAMEN_MAX, PAIR_MAX, ramenKey, isRamenId, ramenId, ramenRows, setRamen, ramenList, pairList, ramenInfo, pairOf, pairInfo } from '../js/ramenlist.js';
import { isWebp, loadRamen, forgetRamen, syncRamen, bagUrl, bagKey, SYNC_MS } from '../js/ramen.js';
import { SPECIES, speciesOf } from '../js/fishing.js';
import { KITCHEN_ID, FRIDGE_ID, ramenBuyCheck, ramenBuyRule } from '../js/house.js';
import { emptyProfile, cloneProfile, getCharacters } from '../js/db.js';
import * as UP from '../js/upload.js';

void fakeIdb;
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const R1 = 'r1';
const NOW = Date.UTC(2026, 11, 20, 3);
/** 지어낸 라면 목록 (진짜 이름은 비공개 저장소에만) */
const LIST = [
  { id: 'gana', ko: '가나라면', fl: 'spicy', bowl: 'red', file: 'cook/ramen/gana.webp', v: 1 },
  { id: 'dara', ko: '다라 짜장면', fl: 'savory', bowl: 'jjajang', file: 'cook/ramen/dara.webp', v: 1 },
  { id: 'maba', ko: '마바 우동', fl: 'salty', bowl: 'udon', file: 'cook/ramen/maba.webp', v: 2 },
  { pair: 'darama', a: 'dara', b: 'maba', ko: '다라마 짝', fl: 'savory', bowl: 'jjajang' },
];
const dex = (...keys) => Object.fromEntries(keys.map((k) => [k, { n: 1, best: 20, d: '2026-11-01' }]));
/** 조리대가 놓인 집 + 낚시 도감 */
const home = ({ items = {}, fish = [], coins = 0, started = true, placed = true, cook } = {}) => cloneProfile({
  ...emptyProfile(),
  coins,
  items: { [FRIDGE_ID]: 1, [KITCHEN_ID]: 1, ...items },
  house: { started, seq: 5, rooms: [{ id: R1, wall: '', floor: '', items: placed ? [{ u: 1, id: KITCHEN_ID, x: 1, y: 1, f: 0 }] : [] }] },
  fishing: { dex: dex(...fish) },
  ...(cook ? { cook } : {}),
});

test('🍜 ramenRows: 라면 줄 · 숨은 짝 줄 — 꼴이 틀린 줄·겹친 id·없는 라면 짝·같은 짝 두 번은 뺀다', () => {
  const r = ramenRows([
    ...LIST,
    { id: 'gana', ko: '겹침', fl: 'spicy', bowl: 'red', file: 'cook/ramen/x.webp' }, // 겹친 id
    { id: 'Big', ko: '대문자', fl: 'spicy', bowl: 'red', file: 'cook/ramen/big.webp' },
    { id: 'tag', ko: '<b>글</b>', fl: 'spicy', bowl: 'red', file: 'cook/ramen/tag.webp' },
    { id: 'fl', ko: '맛없음', fl: 'odd', bowl: 'red', file: 'cook/ramen/fl.webp' },
    { id: 'bw', ko: '그릇없음', fl: 'salty', bowl: 'raw', file: 'cook/ramen/bw.webp' },
    { id: 'pa', ko: '경로', fl: 'salty', bowl: 'red', file: 'fx/pa.webp' },
    { id: 'gif', ko: '움짤', fl: 'salty', bowl: 'red', file: 'cook/ramen/a.gif' },
    { pair: 'nope', a: 'gana', b: 'zzz', ko: '없는 짝', fl: 'salty', bowl: 'red' },
    { pair: 'again', a: 'maba', b: 'dara', ko: '거꾸로 같은 짝', fl: 'salty', bowl: 'red' },
    { pair: 'gana', a: 'dara', b: 'maba', ko: '라면과 같은 id', fl: 'salty', bowl: 'red' },
    { pair: 'self', a: 'gana', b: 'gana', ko: '혼자 짝', fl: 'salty', bowl: 'red' },
    'nope', null,
  ]);
  assert.deepEqual(r.ramen.map((x) => x.key), ['gana', 'dara', 'maba']);
  assert.deepEqual(r.ramen[2], { key: 'maba', ko: '마바 우동', fl: 'salty', bowl: 'udon', file: 'cook/ramen/maba.webp', v: 2 });
  assert.deepEqual(r.pairs, [{ key: 'darama', a: 'dara', b: 'maba', ko: '다라마 짝', fl: 'savory', bowl: 'jjajang' }]);
  assert.equal(r.bad, 13);
  assert.deepEqual(ramenRows(null), { ramen: [], pairs: [], bad: 0 });
  const many = Array.from({ length: RAMEN_MAX + 5 }, (_, i) => ({ id: `r${i}`, ko: `라${i}`, fl: 'salty', bowl: 'red', file: `cook/ramen/r${i}.webp` }));
  assert.equal(ramenRows(many).ramen.length, RAMEN_MAX, '목록 끝');
  assert.ok(PAIR_MAX >= 1 && RAMEN_BOWLS.length === 7 && RAMEN_PRICE === 80 && RAMEN_PATH === 'cook/ramen.json');
});

test('🍜 재료 열쇠 · 지금 아는 목록 — 열쇠 꼴만으로 라면 재료(목록과 상관없이) · 이름·맛·그릇은 목록에서', () => {
  setRamen(ramenRows(LIST));
  assert.equal(ramenKey('ramen_gana'), 'gana');
  assert.equal(ramenKey('ramen_Gana'), '');
  assert.equal(ramenKey('food_egg'), '');
  assert.equal(isRamenId('ramen_zz9'), true, '목록에 없어도 꼴은 맞다');
  assert.equal(ramenId('gana'), 'ramen_gana');
  assert.deepEqual(ramenList().map((r) => r.key), ['gana', 'dara', 'maba']);
  assert.equal(ramenInfo('dara').ko, '다라 짜장면');
  assert.equal(ramenInfo('zz'), null);
  assert.equal(pairOf('maba', 'dara').key, 'darama', '차례 상관없음');
  assert.equal(pairOf('gana', 'dara'), null);
  assert.equal(pairInfo('darama').ko, '다라마 짝');
  assert.deepEqual(pairList().length, 1);
  assert.deepEqual(ingById('ramen_gana'), { id: 'ramen_gana', emoji: '🍜', ko: '가나라면', base: false, sea: false, img: '', ramen: 'gana' });
  assert.equal(ingById('ramen_zz').ko, '라면', '목록에 없으면 이름만 「라면」');
  assert.equal(prepOf('ramen_gana'), '', '라면은 손질 없이');
});

test('🎣 낚은 물고기 재료 — 도감에 잡힌 종 · 📸 어름치는 빼고 · 쓱 한 번 손질 · 쓸 수 있는지는 도감으로', () => {
  assert.equal(FISH_PRE, 'fish_');
  assert.equal(fishKey('fish_ssogari'), 'ssogari');
  assert.equal(fishKey('fish_eoreumchi'), '', '천연기념물 — 사진만 찍고 놓아준다');
  assert.equal(fishKey('fish_nope'), '');
  assert.equal(fishKey('food_fish'), '', '마트 생선은 그대로 음식');
  assert.equal(isFishId('fish_chammuneo'), true);
  for (const sp of SPECIES) assert.equal(isFishId(`fish_${sp.key}`), !sp.photo, sp.key);
  assert.deepEqual(ingById('fish_ssogari'), { id: 'fish_ssogari', emoji: '🐟', ko: '쏘가리', base: false, sea: false, img: '', fish: 'ssogari' });
  assert.equal(ingById('fish_chammuneo').emoji, '🐙');
  assert.equal(ingById('fish_gabojing').emoji, '🦑');
  assert.equal(prepOf('fish_ssogari'), 'gut');
  const d = dex('ssogari', 'eoreumchi', 'jukkumi');
  assert.equal(canUse({}, 'fish_ssogari', d), true);
  assert.equal(canUse({}, 'fish_godeung', d), false, '안 낚은 종');
  assert.equal(canUse({}, 'fish_ssogari'), false, '도감을 안 주면 못 씀');
  assert.equal(canUse({}, 'fish_ssogari', { ssogari: { n: 0 } }), false, '0마리');
  assert.equal(canUse({}, 'fish_eoreumchi', d), false);
  const u = usableIngs({}, d);
  assert.deepEqual(u.fish, ['fish_ssogari', 'fish_jukkumi'], '도감 차례 · 어름치 빠짐');
  assert.deepEqual(usableIngs({}).fish, []);
  assert.deepEqual(dexOf({ fishing: { dex: d } }).ssogari, { n: 1, best: 20, d: '2026-11-01' });
});

test('🍜 가진 라면 줄 — 목록 차례 → 목록에 없는 라면은 id 차례 · 라면은 산 것만(한 번 사면 계속)', () => {
  setRamen(ramenRows(LIST));
  const items = { ramen_maba: 1, ramen_gana: 1, ramen_zz: 1, ramen_aa: 1, ramen_dara: 0 };
  assert.deepEqual(usableIngs(items).ramen, ['ramen_gana', 'ramen_maba', 'ramen_aa', 'ramen_zz']);
  assert.equal(canUse(items, 'ramen_gana'), true);
  assert.equal(canUse(items, 'ramen_dara'), false);
  setRamen({ ramen: [], pairs: [] });
  assert.deepEqual(usableIngs(items).ramen, ['ramen_aa', 'ramen_gana', 'ramen_maba', 'ramen_zz'], '목록을 못 받았어도 가진 라면은 그대로');
});

test('🎣 생선 요리 꼴 — 🍳 구이·버터구이·(문어 무리) 볶음 · 🍲 매운탕·조림·맑은 국·(문어 무리) 숙회 · 꼴에 쓴 양념은 이름에 안 붙음', () => {
  const show = (t, ids) => { const d = dishOf(t, ids); return d && [d.kind, d.ko, d.fl, d.img, d.book, d.fish || '']; };
  assert.deepEqual(show('pan', ['fish_ssogari']), ['fish', '쏘가리 구이', 'salty', 'img/cook/fish_grill.webp', 'fish:ssogari:grill', 'ssogari']);
  assert.deepEqual(show('pan', ['fish_ssogari', 'base_salt']), ['fish', '쏘가리 구이', 'salty', 'img/cook/fish_grill.webp', 'fish:ssogari:grill', 'ssogari'], '소금은 구이에 들어간다');
  assert.deepEqual(show('pan', ['food_butter', 'fish_ssogari', 'spice_garlic']), ['fish', '마늘 쏘가리 버터구이', 'savory', 'img/cook/fish_butter.webp', 'fish:ssogari:butter', 'ssogari']);
  assert.deepEqual(show('pan', ['fish_jukkumi', 'spice_gochujang']), ['fish', '주꾸미 볶음', 'spicy', 'img/cook/fish_stir.webp', 'fish:jukkumi:stir', 'jukkumi']);
  assert.deepEqual(show('pan', ['fish_godeung', 'spice_gochujang']), ['fish', '고추장 고등어 구이', 'spicy', 'img/cook/fish_grill.webp', 'fish:godeung:grill', 'godeung'], '물고기 + 고추장 팬은 볶음이 아니라 구이(고추장은 이름 앞에)');
  assert.deepEqual(show('pot', ['fish_ssogari']), ['fish', '쏘가리 맑은 국', 'cool', 'img/cook/fish_clear.webp', 'fish:ssogari:clear', 'ssogari']);
  assert.deepEqual(show('pot', ['fish_ssogari', 'spice_soy']), ['fish', '쏘가리 조림', 'salty', 'img/cook/fish_braise.webp', 'fish:ssogari:braise', 'ssogari']);
  assert.deepEqual(show('pot', ['fish_godeung', 'spice_chili']), ['fish', '고등어 매운탕', 'spicy', 'img/cook/fish_spicy.webp', 'fish:godeung:spicy', 'godeung']);
  assert.deepEqual(show('pot', ['fish_godeung', 'spice_gochujang', 'spice_chili']), ['fish', '고등어 매운탕', 'spicy', 'img/cook/fish_spicy.webp', 'fish:godeung:spicy', 'godeung'], '고추장·고춧가루 둘 다 매운탕에');
  assert.deepEqual(show('pot', ['fish_godeung', 'spice_soy', 'spice_gochujang']), ['fish', '간장 고등어 매운탕', 'salty', 'img/cook/fish_spicy.webp', 'fish:godeung:spicy', 'godeung'], '매운 양념이 먼저 · 남은 간장은 이름 앞(맛은 마지막 양념)');
  assert.deepEqual(show('pot', ['fish_chammuneo']), ['fish', '참문어 숙회', 'cool', 'img/cook/fish_sukhoe.webp', 'fish:chammuneo:sukhoe', 'chammuneo']);
  assert.deepEqual(show('pot', ['fish_ssogari', 'base_honey']), ['fish', '꿀 쏘가리 맑은 국', 'sweet', 'img/cook/fish_clear.webp', 'fish:ssogari:clear', 'ssogari']);
  assert.equal(dishOf('pot', ['fish_ssogari', 'food_carrot']).kind, 'mix', '다른 재료와 섞으면 나만의 요리');
  assert.equal(dishOf('pan', ['fish_ssogari', 'fish_godeung']).kind, 'mix', '물고기 둘');
  assert.equal(dishOf('bowl', ['fish_ssogari']).kind, 'mix');
  assert.equal(dishOf('ice', ['fish_ssogari']).kind, 'mess', '얼리면 뒤죽박죽');
  assert.equal(dishOf('pan', ['fish_ssogari', 'food_cake']).kind, 'mess', '디저트와 섞으면 뒤죽박죽');
  assert.equal(dishOf('pot', ['fish_eoreumchi']), null, '어름치는 재료가 아니다');
  assert.equal(matchRecipe('pan', ['fish_ssogari']), null, '생선 요리는 표의 요리가 아니다');
  assert.deepEqual(fishForm('pot', ['fish_ssogari'], ['spice_soy']), { key: 'ssogari', form: 'braise', used: ['spice_soy'] });
  assert.equal(fishForm('pan', ['fish_ssogari', 'food_egg'], []), null);
  assert.deepEqual(Object.keys(FISH_FORMS), ['grill', 'butter', 'braise', 'spicy', 'clear', 'sukhoe', 'stir']);
  assert.deepEqual(fishFormsOf('ssogari'), ['grill', 'butter', 'braise', 'spicy', 'clear']);
  assert.deepEqual(fishFormsOf('gabojing'), ['grill', 'butter', 'braise', 'spicy', 'sukhoe', 'stir']);
  // 그 종이 될 수 있는 꼴만 나온다 (요리책 칸과 같게)
  for (const sp of SPECIES.filter((x) => !x.photo)) {
    const id = `fish_${sp.key}`;
    const forms = new Set();
    for (const [t, seas] of [['pan', []], ['pan', ['spice_gochujang']], ['pot', []], ['pot', ['spice_soy']], ['pot', ['spice_chili']]]) forms.add(dishOf(t, [id, ...seas]).form);
    forms.add(dishOf('pan', [id, 'food_butter']).form);
    assert.deepEqual([...forms].sort(), fishFormsOf(sp.key).slice().sort(), sp.key);
  }
});

test('🍜 라면 요리 — 🍲 라면 하나(+ 재료는 이름 앞에) · 숨은 짝 · 짝 아닌 둘은 나만의 요리 · 🥣 생라면 과자 · 🧊·과일·디저트는 뒤죽박죽', () => {
  setRamen(ramenRows(LIST));
  const show = (t, ids) => { const d = dishOf(t, ids); return d && [d.kind, d.ko, d.fl, d.img, d.book]; };
  assert.deepEqual(show('pot', ['ramen_gana']), ['ramen', '가나라면', 'spicy', 'img/cook/ramen_red.webp', 'ramen:gana']);
  assert.deepEqual(show('pot', ['ramen_gana', 'food_egg', 'food_cheese']), ['ramen', '달걀 치즈 가나라면', 'spicy', 'img/cook/ramen_red.webp', 'ramen:gana']);
  assert.deepEqual(dishOf('pot', ['ramen_gana', 'food_egg']).tops, [], '🥚 달걀은 v471부터 진짜 고명 그림으로(재료 표엔 없음)');
  assert.deepEqual(dishOf('pot', ['ramen_gana', 'food_carrot']).tops, ['food_carrot'], '고명 그림이 없는 재료는 재료 표로');
  assert.equal(dishOf('pot', ['ramen_gana']).ramen, 'gana', '봉지 그림을 얹을 라면');
  assert.deepEqual(show('pot', ['ramen_gana', 'spice_mayo']), ['ramen', '마요네즈 가나라면', 'savory', 'img/cook/ramen_red.webp', 'ramen:gana'], '양념은 이름 앞 · 맛은 마지막 양념');
  assert.deepEqual(show('pot', ['ramen_maba', 'ramen_dara']), ['ramen', '다라마 짝', 'savory', 'img/cook/ramen_jjajang.webp', 'ramen:darama']);
  assert.deepEqual(show('pot', ['ramen_gana', 'ramen_dara']), ['mix', '가나라면 다라 짜장면 국', 'spicy', 'img/cook/mix_pot.webp', '']);
  assert.equal(dishOf('pot', ['ramen_gana', 'ramen_dara', 'ramen_maba']).kind, 'mix', '셋은 짝이 없다');
  assert.deepEqual(show('bowl', ['ramen_dara']), ['ramen', '부숴 먹는 다라 짜장면', 'savory', 'img/cook/ramen_raw.webp', RAMEN_SNACK]);
  assert.equal(dishOf('bowl', ['ramen_dara', 'food_milk']).kind, 'mix', '생라면 과자는 라면 하나만');
  assert.equal(dishOf('pan', ['ramen_gana']).kind, 'mix', '팬에 라면은 나만의 볶음');
  for (const [t, ids] of [['ice', ['ramen_gana']], ['pot', ['ramen_gana', 'food_banana']], ['pot', ['ramen_gana', 'food_icecream']], ['bowl', ['ramen_gana', 'food_pudding']]]) assert.equal(dishOf(t, ids).kind, 'mess', ids.join('+'));
  assert.equal(isMess('pot', ['ramen_gana', 'food_egg']), false);
  setRamen({ ramen: [], pairs: [] });
  assert.deepEqual(show('pot', ['ramen_gana']), ['ramen', '라면', 'salty', 'img/cook/ramen_red.webp', 'ramen:gana'], '목록이 없으면 이름만 「라면」 · 요리책 열쇠는 그대로');
  assert.equal(dishOf('pot', ['ramen_maba', 'ramen_dara']).kind, 'mix', '목록이 없으면 짝도 모른다');
  assert.equal(ramenDish('pot', ['food_egg']), null);
  for (const b of [...RAMEN_BOWLS, 'raw']) assert.equal(dishImg(`ramen_${b}`), `img/cook/ramen_${b}.webp`);
});

test('📖 요리책 열쇠 — 생선은 낚을 수 있는 종 + 그 종의 꼴만 · 라면은 열쇠 꼴만(목록과 상관없이) · 라면 칸 끝 · 병합은 이른 날', () => {
  assert.equal(fishBookKey('ssogari', 'grill'), 'fish:ssogari:grill');
  assert.equal(ramenBookKey('gana'), 'ramen:gana');
  assert.equal(bookKeyOk('fish:ssogari:clear'), true);
  assert.equal(bookKeyOk('fish:ssogari:sukhoe'), false, '물고기는 숙회가 없다');
  assert.equal(bookKeyOk('fish:chammuneo:sukhoe'), true);
  assert.equal(bookKeyOk('fish:chammuneo:clear'), false);
  assert.equal(bookKeyOk('fish:eoreumchi:grill'), false);
  assert.equal(bookKeyOk('fish:nope:grill'), false);
  assert.equal(bookKeyOk('ramen:gana'), true);
  assert.equal(bookKeyOk('ramen:Gana'), false);
  assert.equal(bookKeyOk(RAMEN_SNACK), true);
  assert.equal(bookKeyOk(MESS_ID), true);
  assert.equal(bookKeyOk('omurice'), true);
  assert.equal(bookKeyOk('fish:ssogari:grill:x'), false);
  const c = cookOf({ book: { 'fish:ssogari:clear': 5, 'ramen:gana': 6, ramensnack: 7, 'fish:zz:clear': 8, 'ramen:': 9, nope: 9, 'fish:ssogari:grill': 0 } });
  assert.deepEqual(c.book, { 'fish:ssogari:clear': 5, 'ramen:gana': 6, ramensnack: 7 });
  const many = Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`ramen:r${String(i).padStart(3, '0')}`, 10]));
  const kept = Object.keys(cookOf({ book: many }).book);
  assert.equal(kept.length, 240, '라면 칸 끝');
  assert.ok(240 > RAMEN_MAX + PAIR_MAX, '목록을 다 끓여도 넘치지 않음 (v491)');
  assert.equal(kept.sort()[0], 'ramen:r000', '열쇠 차례로 앞에서부터 — 병합 차례와 상관없이 같다');
  const m = mergeCook({ book: { 'fish:ssogari:clear': 9, 'ramen:gana': 3 } }, { book: { 'fish:ssogari:clear': 4, 'ramen:dara': 8 } });
  assert.deepEqual(m.book, { 'fish:ssogari:clear': 4, 'ramen:dara': 8, 'ramen:gana': 3 });
});

test('🍳 cookRule — 낚은 물고기는 도감에 있어야 · 생선 요리·라면·생라면 과자도 요리책에(처음이면 그날) · 🍱 보관은 목록을 못 받아도 그대로', () => {
  setRamen(ramenRows(LIST));
  let p = home({ fish: ['ssogari'] });
  assert.deepEqual(cookRule(p, 'pot', ['fish_godeung', 'spice_soy'], NOW), { ok: false, why: 'none' }, '안 낚은 물고기');
  assert.deepEqual(cookRule(p, 'pot', ['fish_ssogari', 'spice_soy'], NOW), { ok: false, why: 'none' }, '간장을 아직 안 샀다');
  p.items.spice_soy = 1;
  const r = cookRule(p, 'pot', ['fish_ssogari', 'spice_soy'], NOW);
  assert.deepEqual(r, { ok: true, rid: 'fish:ssogari:braise', isNew: true });
  assert.ok(cookOf(p.cook).book['fish:ssogari:braise'] > 0);
  assert.deepEqual(cookRule(p, 'pot', ['fish_ssogari', 'spice_soy'], NOW), { ok: true, rid: 'fish:ssogari:braise', isNew: false });
  assert.deepEqual(cookRule(p, 'pot', ['ramen_gana'], NOW), { ok: false, why: 'none' }, '라면을 아직 안 샀다');
  p.items.ramen_gana = 1;
  assert.deepEqual(cookRule(p, 'pot', ['ramen_gana', 'food_egg'], NOW), { ok: false, why: 'none' }, '달걀이 없다');
  assert.deepEqual(cookRule(p, 'pot', ['ramen_gana'], NOW), { ok: true, rid: 'ramen:gana', isNew: true });
  assert.deepEqual(cookRule(p, 'bowl', ['ramen_gana'], NOW), { ok: true, rid: RAMEN_SNACK, isNew: true });
  assert.deepEqual(cookRule(p, 'pan', ['ramen_gana'], NOW), { ok: true, rid: '', isNew: false }, '나만의 요리는 안 적는다');
  assert.equal(cookKeepRule(p, 'pot', ['fish_ssogari', 'spice_soy'], NOW).ok, true);
  assert.equal(cookKeepRule(p, 'pot', ['ramen_gana', 'food_egg'], NOW + 1).ok, true);
  setRamen({ ramen: [], pairs: [] }); // 목록을 못 받은 기기에서 다시 읽어도
  const again = cookOf(JSON.parse(JSON.stringify(p.cook)));
  assert.deepEqual(again.box.map((e) => e.ids), [['fish_ssogari', 'spice_soy'], ['ramen_gana', 'food_egg']]);
  assert.deepEqual(Object.keys(again.book).sort(), ['fish:ssogari:braise', 'ramen:gana', RAMEN_SNACK].sort());
  p = home({ placed: false, fish: ['ssogari'] });
  assert.deepEqual(cookRule(p, 'pan', ['fish_ssogari'], NOW), { ok: false, why: 'nokitchen' });
});

test('🥕 라면 사기 — 받아 둔 목록에 있는 라면만 · 이사 선물 전 · 조리대 · 한 번 사면 계속 · 💰80', () => {
  setRamen(ramenRows(LIST));
  assert.deepEqual(ramenBuyCheck(home({ coins: 500 }), 'ramen_zz'), { ok: false, why: 'unknown' });
  assert.deepEqual(ramenBuyCheck(home({ coins: 500 }), 'spice_soy'), { ok: false, why: 'unknown' });
  assert.deepEqual(ramenBuyCheck(home({ coins: 500, started: false }), 'ramen_gana'), { ok: false, why: 'gift' });
  const nok = home({ coins: 500 });
  delete nok.items[KITCHEN_ID];
  assert.deepEqual(ramenBuyCheck(nok, 'ramen_gana'), { ok: false, why: 'nokitchen' });
  assert.deepEqual(ramenBuyCheck(home({ coins: 50 }), 'ramen_gana'), { ok: false, why: 'short', shortCoins: 30 });
  assert.deepEqual(ramenBuyCheck(home({ coins: 500, items: { ramen_gana: 1 } }), 'ramen_gana'), { ok: false, why: 'have' });
  const p = home({ coins: 500 });
  assert.deepEqual(ramenBuyRule(p, 'ramen_dara'), { ok: true });
  assert.equal(p.coins, 420);
  assert.equal(p.items.ramen_dara, 1);
  assert.deepEqual(ramenBuyRule(p, 'ramen_dara'), { ok: false, why: 'have' });
  assert.equal(p.coins, 420, '못 사면 코인 그대로');
  setRamen({ ramen: [], pairs: [] });
  assert.deepEqual(ramenBuyCheck(home({ coins: 500 }), 'ramen_gana'), { ok: false, why: 'unknown' }, '목록을 못 받았으면 못 산다');
});

const webp = (tag) => new Blob([`RIFF0000WEBP${tag}`], { type: 'image/webp' });
const T0 = NOW;
function fakeDeps(list, files = {}) {
  const calls = { read: 0, raw: [], notes: [] };
  return {
    calls,
    deps: (now) => ({
      now: () => now,
      readList: async (p) => { calls.read++; assert.equal(p, RAMEN_PATH); return list; },
      getRaw: async (file) => { calls.raw.push(file); const f = files[file]; if (f instanceof Error) throw f; return f === undefined ? webp(file) : f; },
      noteCheck: async (c) => { calls.notes.push(c); },
    }),
  };
}

test('📥 라면 받기 — 목록을 받아 두고 봉지만 받는다 · webp가 아니면 안 넣음 · 10분에 한 번 · 판이 바뀐 봉지만 다시 · 다시 켜도 받아 둔 것', async () => {
  assert.equal(await isWebp(webp('a')), true);
  assert.equal(await isWebp(new Blob(['GIF89a'])), false);
  assert.equal(await isWebp(new Blob(['<html>'])), false);
  forgetRamen();
  store.clear();
  const f = fakeDeps(LIST, { 'cook/ramen/dara.webp': new Blob(['<html>not found</html>'], { type: 'text/html' }) });
  assert.equal(await syncRamen(false, f.deps(T0)), 2, '둘은 받고 하나(오류 글)는 안 넣음');
  assert.deepEqual(f.calls.raw, ['cook/ramen/gana.webp', 'cook/ramen/dara.webp', 'cook/ramen/maba.webp']);
  assert.deepEqual(f.calls.notes, [{ rows: 4, bad: 1 }]);
  assert.deepEqual(ramenList().map((r) => r.key), ['gana', 'dara', 'maba']);
  assert.equal(pairOf('dara', 'maba').key, 'darama');
  const recs = (await getCharacters()).filter((r) => r.id.startsWith('ramen:'));
  assert.deepEqual(recs.map((r) => r.id).sort(), [bagKey('cook/ramen/gana.webp'), bagKey('cook/ramen/maba.webp')].sort());
  assert.equal(recs.find((r) => r.id === bagKey('cook/ramen/maba.webp')).v, 2);
  // 덜 받았으면 10분을 기다리지 않는다 — 못 받은 봉지만 다시 (v491)
  assert.equal(await syncRamen(false, f.deps(T0 + 60000)), 0);
  assert.equal(f.calls.read, 2);
  assert.deepEqual(f.calls.raw.slice(3), ['cook/ramen/dara.webp']);
  // 다시 켜기 — 목록·봉지를 받아 둔 것에서
  forgetRamen();
  assert.equal(ramenList().length, 0);
  assert.equal(await loadRamen(), 2);
  assert.deepEqual(ramenList().map((r) => r.key), ['gana', 'dara', 'maba']);
  // 다음 받기 — 받아 둔 봉지는 다시 안 받고, 못 받은 봉지·판이 바뀐 봉지만
  const L2 = LIST.map((r) => (r.id === 'gana' ? { ...r, v: 2 } : r));
  const g = fakeDeps(L2);
  assert.equal(await syncRamen(false, g.deps(T0 + SYNC_MS + 1)), 2);
  assert.deepEqual(g.calls.raw, ['cook/ramen/gana.webp', 'cook/ramen/dara.webp']);
  assert.equal(await syncRamen(false, g.deps(T0 + 2 * SYNC_MS)), 0, '다 받았으면 10분 안엔 안 받음');
  assert.equal(g.calls.read, 1);
  // 빈 목록(열쇠 없음·인터넷 없음)이면 받아 둔 것 그대로
  const h = fakeDeps([]);
  assert.equal(await syncRamen(true, h.deps(T0 + 2 * SYNC_MS)), 0);
  assert.equal(ramenList().length, 3);
  // 쓸 줄이 하나도 없으면 받아 둔 목록을 지우지 않는다
  const bad = fakeDeps([{ id: 'X', ko: '틀림' }]);
  assert.equal(await syncRamen(true, bad.deps(T0 + 3 * SYNC_MS)), 0);
  assert.equal(ramenList().length, 3);
  assert.deepEqual(bad.calls.notes, [{ rows: 1, bad: 1 }]);
  assert.match(bagUrl('gana'), /^blob:/, '받아 둔 봉지는 그림 주소로');
  assert.equal(bagUrl('gana'), bagUrl('gana'), '한 번 만든 주소를 다시 쓴다');
  assert.equal(bagUrl('zz'), '', '목록에 없는 라면');
  forgetRamen();
  assert.equal(bagUrl('gana'), '', '목록이 없으면 그림도 없다(화면은 🍜 글자로)');
});

test('📥 받는 곳 이음 — 앱을 켤 때 · 마트·주방을 열 때 · 📊 받기 줄에 🍜 라면 · 서비스워커 셸', () => {
  assert.equal(UP.PRIVATE_RAMEN, RAMEN_PATH);
  assert.equal(UP.readSummary({ [RAMEN_PATH]: { at: 1, ok: true, n: 17 } }, () => '12/20'), '📥 받기: 🍜 라면 ✅ 12/20 (17개)');
  assert.equal(UP.readSummary({ [RAMEN_PATH]: { at: 1, ok: true, n: 17, check: { rows: 17, bad: 2, none: 0 } } }, () => '12/20'), '📥 받기: 🍜 라면 ⚠️ 12/20 (17개 — 받지 않은 그림 2 · Claude에게 "라면 목록 확인해 줘")');
  const app = src('js/app.js');
  assert.match(app, /loadRamen\(\)\.catch\(\(\) => 0\)\.then\(\(\) => setTimeout\(\(\) => \{ syncRamen\(\)\.catch\(\(\) => \{\}\); \}, 9000\)\);/);
  const hv = src('js/houseview.js');
  assert.match(hv, /if \(key === 'mart'\) martRamenSync\(\);/, '🥕 마트를 열 때');
  const cv = src('js/cookview.js');
  assert.match(cv, /syncRamen\(\)\.then\(\(n\) => \{/, '🍳 주방을 열 때');
  const sw = src('sw.js');
  for (const f of ['js/ramenlist.js', 'js/ramen.js']) assert.ok(sw.includes(`'./${f}'`), f);
  assert.match(src('js/ramenlist.js'), /아무것도 import하지 않는다/);
  assert.doesNotMatch(src('js/ramenlist.js'), /^import /m, 'cook.js·house.js가 그대로 node에서 돈다');
});

test('🔒 공개 저장소에 라면 상표 없음 — 진짜 라면 이름·봉지 그림은 비공개 목록에만(js·css·html·sw·시험)', () => {
  // 이름은 조각으로 맞춰 본다(이 시험 파일에도 그대로 적히지 않게)
  const names = [['신', '라면'], ['진', '라면'], ['짜파', '게티'], ['너구', '리'], ['안성', '탕면'], ['삼양', '라면'], ['불', '닭', '볶음면'], ['비빔', '면'], ['참깨', '라면'], ['열', '라면'], ['진', '짬뽕'], ['사리', '곰탕'], ['짜', '왕'], ['튀김', '우동'], ['까르', '보불', '닭'], ['짜파', '구리'],
    // v491에 더한 것 가운데 흔한 낱말이 아닌 이름
    ['무파', '마'], ['배홍', '동'], ['꼬꼬', '면'], ['나가사', '끼'], ['짜슐', '랭'], ['맵', '탱'], ['틈새', '라면'], ['오징어', '짬뽕'], ['스낵', '면'], ['오동', '통면'], ['훌', '라면'], ['장인', '라면'], ['새우', '탕면'], ['간', '짬뽕'], ['생생', '우동'], ['백제', '면'], ['한강', '라면'], ['설렁', '탕면'], ['진', '짜장'], ['진', '밀면']].map((x) => x.join(''));
  const files = [
    ...readdirSync(new URL('../js/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => `js/${f}`),
    ...readdirSync(new URL('../tests/', import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => `tests/${f}`),
    'css/style.css', 'index.html', 'sw.js',
  ];
  for (const f of files) {
    const s = src(f);
    for (const n of names) assert.ok(!s.includes(n), `${f}에 「${n}」`);
  }
  for (const f of readdirSync(new URL('../img/cook/', import.meta.url))) assert.doesNotMatch(f, /bag|pack|brand/, f);
  assert.ok(statSync(new URL('../img/cook/ramen_red.webp', import.meta.url)).size < 60 * 1024);
});

test('🔍 Codex 314차 — 물고기는 쓱 그어야 준비 · 목록 지문(이름·파일·짝이 바뀌면 다름) · 생선 칸 이름', async () => {
  const cv = src('js/cookview.js');
  assert.match(cv, /const ready = \(it\) => \(prepOf\(it\.id\) === 'cut' \|\| prepOf\(it\.id\) === 'gut' \? it\.st === 'piece'/, '올리자마자 준비 끝이 아니다');
  const { ramenSig } = await import('../js/ramenlist.js');
  setRamen(ramenRows(LIST));
  const a = ramenSig();
  setRamen(ramenRows(LIST.map((r) => (r.id === 'gana' ? { ...r, ko: '가나 새 이름' } : r))));
  assert.notEqual(ramenSig(), a, '이름만 바뀌어도');
  setRamen(ramenRows(LIST.filter((r) => !r.pair)));
  assert.notEqual(ramenSig(), a, '짝만 빠져도');
  setRamen(ramenRows(LIST));
  assert.equal(ramenSig(), a);
  assert.match(cv, /if \(!ui\.open \|\| ui\.seq !== seq \|\| ui\.drag \|\| \(n === 0 && ramenSig\(\) === before\)\) return;/);
  assert.match(src('js/houseview.js'), /if \(\(n > 0 \|\| ramenSig\(\) !== before\) && ui\.shopSub === 'mart'/);
  assert.match(cv, /aria-label="\$\{esc\(made \? nm : `\$\{nm\} — 아직 안 만들었어요`\)\}"/, '생선 칸 단추 이름 = 물고기 + 꼴');
});
