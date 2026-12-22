// 🍜 v471 라면 고명 (2026-12-21 아버님 「라면에 달걀 풀기·파 썰기·양파 같은 것도」 → 기본안 「재료 여섯 · 요리 넷 · 먹기 효과 먼저」)
// 🧅 라면·떡볶이 재료 여섯(마트 💰50 한 번 사면 계속 · 냉장고 칸 안 씀) · 손질 · 🥚 푼 달걀 · 새 요리 넷 · 라면 위 고명 그림 · 라면 끓이는 차례 · 그림·셸
// node --test tests/kitchen471.test.js
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { TOPS, topById, FOODS, zoneOwned } from '../js/food.js';
import { RECIPES, EGG_BEAT, TOP_OVER, RAMEN_DRY, ramenOver, ingById, prepOf, canUse, usableIngs, isMess, dishOf, matchRecipe, hintIng, cookRule, cookKeepRule, cookOf, recipeById, FLAVORS } from '../js/cook.js';
import { ramenRows, setRamen } from '../js/ramenlist.js';
import { KITCHEN_ID, FRIDGE_ID, topBuyCheck, topBuyRule, spiceBuyCheck, foodBuyCheck } from '../js/house.js';
import { emptyProfile, cloneProfile } from '../js/db.js';
import { eatStyle, isHot, eatImg } from '../js/cookeat.js';

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const NOW = Date.UTC(2026, 11, 21, 3);
const LIST = [
  { id: 'gana', ko: '가나라면', fl: 'spicy', bowl: 'red', file: 'cook/ramen/gana.webp', v: 1 },
  { id: 'dara', ko: '다라 짜장면', fl: 'savory', bowl: 'jjajang', file: 'cook/ramen/dara.webp', v: 1 },
];
const T = (k) => `top_${k}`;
const home = ({ items = {}, coins = 0, started = true, placed = true } = {}) => cloneProfile({
  ...emptyProfile(),
  coins,
  items: { [FRIDGE_ID]: 1, [KITCHEN_ID]: 1, ...items },
  house: { started, seq: 5, rooms: [{ id: 'r1', wall: '', floor: '', items: placed ? [{ u: 1, id: KITCHEN_ID, x: 1, y: 1, f: 0 }] : [] }] },
});

test('🧅 재료 여섯 — 대파·양파·콩나물·김치·떡·어묵 · 💰50 · 대파·양파·김치·어묵은 쓱 그어 썬다(썬 그림) · 맛은 여섯 맛 안 · 음식·양념과 겹치지 않음', () => {
  assert.deepEqual(TOPS.map((t) => [t.id, t.ko, t.price, t.prep]), [
    [T('scallion'), '대파', 50, 'cut'], [T('onion'), '양파', 50, 'cut'], [T('sprout'), '콩나물', 50, ''],
    [T('kimchi'), '김치', 50, 'cut'], [T('tteok'), '떡', 50, ''], [T('fishcake'), '어묵', 50, 'cut'],
  ]);
  for (const t of TOPS) {
    assert.equal(topById(t.id), t);
    assert.ok(Object.prototype.hasOwnProperty.call(FLAVORS, t.fl), t.id);
    assert.equal(t.img, `img/cook/tp_${t.key}.webp`);
    assert.equal(t.cut, t.prep === 'cut' ? `img/cook/tp_${t.key}_cut.webp` : '');
    assert.equal(prepOf(t.id), t.prep);
    assert.deepEqual(ingById(t.id), { id: t.id, emoji: '', ko: t.ko, base: false, sea: false, img: t.img, top: t.key });
    assert.ok(!FOODS.some((f) => f.id === t.id));
  }
  assert.equal(topById('food_egg'), null);
  assert.equal(topById(null), null);
  assert.deepEqual(ingById(EGG_BEAT), { id: EGG_BEAT, emoji: '🥚', ko: '푼 달걀', base: false, sea: false, img: '' });
  assert.equal(prepOf(EGG_BEAT), '');
});

test('🥕 마트 — 조리대가 있어야 · 한 번만 · 💰 모자라면 몇 개 · 사면 가방에 하나 · 냉장고 칸과 상관없음 · 쓸 수 있는 재료 줄(마트 차례)', () => {
  const rich = (items, more = {}) => home({ items, coins: 1000, ...more });
  assert.deepEqual(topBuyCheck(rich({}), 'top_nope'), { ok: false, why: 'unknown' });
  assert.deepEqual(topBuyCheck(rich({}), 'food_egg'), { ok: false, why: 'unknown' });
  assert.deepEqual(topBuyCheck(rich({}, { started: false }), T('onion')), { ok: false, why: 'gift' });
  assert.deepEqual(topBuyCheck(home({ items: { [KITCHEN_ID]: 0 }, coins: 1000 }), T('onion')), { ok: false, why: 'nokitchen' });
  assert.deepEqual(topBuyCheck(home({ coins: 49 }), T('onion')), { ok: false, why: 'short', shortCoins: 1 });
  const p = rich({});
  assert.deepEqual(topBuyRule(p, T('tteok')), { ok: true });
  assert.deepEqual([p.coins, p.items[T('tteok')]], [950, 1]);
  assert.deepEqual(topBuyRule(p, T('tteok')), { ok: false, why: 'have' }, '한 번만');
  assert.equal(p.coins, 950);
  assert.deepEqual(topBuyRule(p, T('scallion')), { ok: true });
  assert.equal(zoneOwned(p.items, 'cold') + zoneOwned(p.items, 'frozen'), 0, '냉장고 칸을 안 쓴다');
  assert.equal(spiceBuyCheck(rich({}), T('onion')).why, 'unknown', '양념 가게에서 안 판다');
  assert.equal(foodBuyCheck(rich({}), T('onion')).ok, false, '음식 가게에서 안 판다');
  assert.deepEqual(usableIngs(p.items).tops, [T('scallion'), T('tteok')], '마트 차례');
  assert.equal(canUse(p.items, T('tteok')), true);
  assert.equal(canUse(p.items, T('kimchi')), false);
  assert.equal(canUse({}, EGG_BEAT), false, '푼 달걀은 달걀이 있어야');
  assert.equal(canUse({ food_egg: 1 }, EGG_BEAT), true);
  assert.equal(usableIngs({ food_egg: 1 }).foods.includes(EGG_BEAT), false, '재료 줄엔 없다');
});

test('🍳 새 요리 넷 — 떡볶이(🍲 떡·어묵·고추장) · 김치볶음밥(🍳 밥·김치) · 어묵탕(🍲 어묵·대파) · 콩나물국(🍲 콩나물·대파·소금) · 재료가 없으면 마트로 · 과일·디저트와 섞거나 얼리면 뒤죽박죽', () => {
  const want = { tteokbokki: ['pot', [T('tteok'), T('fishcake'), 'spice_gochujang'], '떡볶이', 'spicy'], kimchirice: ['pan', ['base_rice', T('kimchi')], '김치볶음밥', 'spicy'],
    eomuktang: ['pot', [T('fishcake'), T('scallion')], '어묵탕', 'salty'], kongnamulguk: ['pot', [T('sprout'), T('scallion'), 'base_salt'], '콩나물국', 'cool'] };
  for (const [id, [tool, ids, ko, fl]] of Object.entries(want)) {
    const r = recipeById(id);
    assert.deepEqual([r.tool, r.ko, r.fl], [tool, ko, fl], id);
    assert.equal(matchRecipe(tool, ids).id, id);
    assert.equal(matchRecipe(tool, [...ids].reverse()).id, id, '차례 상관없음');
    assert.deepEqual([dishOf(tool, ids).kind, dishOf(tool, ids).img, dishOf(tool, ids).book], ['recipe', `img/cook/${id}.webp`, id]);
    assert.deepEqual(hintIng(r, {}), { id: r.need.find((x) => !x.startsWith('base_')), shop: true }, '없는 재료는 마트로(밥·소금은 늘 있다)');
  }
  assert.equal(dishOf('pot', [T('tteok'), T('fishcake'), 'spice_gochujang', 'spice_soy']).ko, '간장 떡볶이', '더 넣은 양념은 이름 앞');
  assert.equal(dishOf('pot', [T('tteok'), T('fishcake')]).kind, 'mix', '고추장이 없으면 나만의 요리');
  for (const [t, ids] of [['bowl', [T('kimchi'), 'food_apple']], ['bowl', [T('onion'), 'food_cake']], ['pot', [T('fishcake'), 'food_banana']], ['ice', [T('tteok')]], ['ice', [T('sprout')]]]) assert.equal(isMess(t, ids), true, ids.join('+'));
  assert.equal(isMess('bowl', [T('tteok'), 'food_apple']), false, '떡은 과일과 괜찮다(떡 과일 무침)');
  assert.equal(isMess('pot', [T('kimchi'), T('tteok')]), false);
  // 먹는 꼴 · 김 (😋 v470 먹기) · 다 먹은 그림
  assert.deepEqual(['tteokbokki', 'kimchirice', 'eomuktang', 'kongnamulguk'].map((k) => [eatStyle(k), isHot(k)]), [['pick', true], ['scoop', true], ['soup', true], ['soup', true]]);
  for (const k of Object.keys(want)) assert.ok(statSync(new URL(`../${eatImg(k)}`, import.meta.url)).size > 1000, `${k}_e`);
});

test('🍜 라면 고명 — 이름 「달걀 푼 대파 ○○라면」 · 고명 그림(푼 달걀 아래 · 덩이는 넣은 차례 · 🥚·🧀 가운데 · 송송 파 맨 위) · 그림 없는 재료만 재료 표 · 국물 없는 라면', () => {
  setRamen(ramenRows(LIST));
  const d = dishOf('pot', ['ramen_gana', EGG_BEAT, T('scallion'), T('onion')]);
  assert.deepEqual([d.kind, d.ko, d.bowl, d.book, d.tops], ['ramen', '달걀 푼 대파 가나라면', 'red', 'ramen:gana', []]);
  assert.deepEqual(d.over.map((o) => o.k), ['eggbeat', 'onion', 'scallion'], '푼 달걀 맨 아래 · 송송 파 맨 위');
  assert.equal(dishOf('pot', ['ramen_gana', 'food_egg']).ko, '달걀 가나라면', '그대로 넣은 달걀은 「달걀」');
  const e = dishOf('pot', ['ramen_gana', 'food_cheese', T('kimchi'), 'food_egg']);
  assert.deepEqual(e.over.map((o) => o.k), ['kimchi', 'egg', 'cheese']);
  assert.equal(e.ko, '치즈 김치 가나라면', '앞 둘이 이름 앞에');
  assert.deepEqual(dishOf('pot', ['ramen_gana', 'food_carrot', T('tteok')]).tops, ['food_carrot'], '고명 그림이 없는 당근만 재료 표');
  assert.equal(dishOf('pot', ['ramen_dara', T('onion')]).bowl, 'jjajang');
  assert.deepEqual([...RAMEN_DRY].sort(), ['bibim', 'cream', 'fried', 'jjajang'], '국물 없는 라면 = 물을 따라 버리고 비빈다');
  // 고명 그림 꼴 · 자리
  assert.deepEqual([...new Set(Object.values(TOP_OVER))].sort(), ['cheese', 'dumpling', 'egg', 'eggbeat', 'fishcake', 'kimchi', 'onion', 'scallion', 'shrimp', 'sprout', 'tteok']);
  for (const bowl of ['pot', 'red', 'white', 'udon', 'jjajang', 'fried', 'bibim', 'cream', 'nope']) {
    const all = ramenOver(bowl, Object.keys(TOP_OVER));
    for (const o of all) for (const v of [o.x, o.y, o.w]) assert.ok(Number.isFinite(v) && v > 0 && v < 100, `${bowl} ${o.k}`);
    assert.equal(all[0].k, 'eggbeat');
    assert.equal(all[all.length - 1].k, 'scallion');
  }
  // 덩이 고명은 서로 다른 자리 · 넓게 흩어진 것은 가운데
  const four = ramenOver('red', [T('onion'), T('kimchi'), T('tteok'), T('fishcake')]);
  assert.equal(new Set(four.map((o) => `${o.x},${o.y}`)).size, 4);
  const sp = ramenOver('red', [T('scallion')])[0];
  assert.ok(sp.w > 60 && Math.abs(sp.x - 50) < 1, '송송 파는 면 위에 넓게');
  assert.deepEqual(ramenOver('red', ['food_carrot', null, 3]), [], '고명 그림 없는 재료는 빼고');
  setRamen({ ramen: [], pairs: [] });
});

test('🍱 푼 달걀 라면 — 요리책(라면 칸 그대로) · 보관했다 꺼내도 같은 요리 · 달걀이 없으면 못 만듦', () => {
  setRamen(ramenRows(LIST));
  const p = home({ items: { ramen_gana: 1, food_egg: 1, [T('scallion')]: 1 } });
  const ids = ['ramen_gana', EGG_BEAT, T('scallion')];
  assert.deepEqual(cookRule(p, 'pot', ids, NOW), { ok: true, rid: 'ramen:gana', isNew: true });
  const k = cookKeepRule(p, 'pot', ids, NOW);
  assert.equal(k.ok, true);
  const box = cookOf(p.cook).box;
  assert.deepEqual(box[0].ids, ids, '푼 달걀 그대로 보관');
  assert.equal(dishOf(box[0].t, box[0].ids).ko, '달걀 푼 대파 가나라면');
  // 🥚 같은 달걀 둘(그대로 + 푼 것)은 틀린 목록 — 요리·보관·고쳐 읽기 모두 (Codex 325 P3)
  const two = ['ramen_gana', 'food_egg', EGG_BEAT];
  assert.equal(dishOf('pot', two), null);
  assert.deepEqual(cookRule(home({ items: { ramen_gana: 1, food_egg: 1 } }), 'pot', two, NOW), { ok: false, why: 'bad' });
  assert.deepEqual(cookOf({ rev: 1, box: [{ t: 'pot', ids: two, at: 5 }, { t: 'pot', ids, at: 6 }] }).box.map((b) => b.at), [6], '고쳐 읽을 때 뺀다');
  const q = home({ items: { ramen_gana: 1, [T('scallion')]: 1 } });
  assert.deepEqual(cookRule(q, 'pot', ids, NOW), { ok: false, why: 'none' }, '달걀이 없으면');
  setRamen({ ramen: [], pairs: [] });
});

test('🖼️ 화면 조각 — 고명 그림(꼴·숫자 거르기 · 방금 넣은 것) · 완성 그림·먹는 그림에 고명(먹는 그림은 가림 안) · 재료 그림 정사각', async () => {
  setRamen(ramenRows(LIST));
  const { overHtml, dishPicHtml, eatPicHtml, ingIconHtml } = await import('../js/cookview.js');
  assert.equal(overHtml([{ k: 'egg', x: 50, y: 40, w: 30 }], 'egg'), '<img class="ck-tpo is-new" src="img/cook/to_egg.webp" style="left:50%;top:40%;width:30%" alt="" draggable="false" decoding="async">');
  assert.equal(overHtml([{ k: '../x', x: 1, y: 1, w: 1 }, { k: 'egg', x: NaN, y: 1, w: 1 }, { k: 'egg', x: 1, y: 1, w: 120 }, null]), '', '이상한 꼴·숫자는 뺀다');
  assert.equal(overHtml('x'), '');
  const d = dishOf('pot', ['ramen_gana', 'food_egg', T('scallion')]);
  const pic = dishPicHtml(d);
  assert.ok(pic.indexOf('to_egg.webp') > pic.indexOf('ramen_red.webp') && pic.indexOf('to_scallion.webp') > pic.indexOf('to_egg.webp'), '라면 그림 위에 달걀 · 그 위에 파');
  assert.doesNotMatch(dishPicHtml(d, true), /ck-tpo/, '그림자엔 고명 없음');
  const eat = eatPicHtml(d, 1, null);
  const f0 = eat.indexOf('class="ck-eatf"');
  const f1 = eat.indexOf('</span>', eat.indexOf('to_scallion.webp'));
  assert.ok(f0 > 0 && eat.indexOf('to_egg.webp') > f0 && f1 > 0 && eat.indexOf('class="ck-eatfx"') > f1, '고명은 가림 안(먹으면 함께 줄어든다)');
  assert.equal(ingIconHtml(T('onion')), '<img class="ck-fimg is-top" src="img/cook/tp_onion.webp" alt="" draggable="false" decoding="async">');
  setRamen({ ramen: [], pairs: [] });
});

test('🔗 잇기 — 라면 끓이는 차례 · 푼 달걀은 보관·주기에도 · 재료 줄·도마(썬 그림) · 마트 묶음 · 그림·셸 · CSS · 판 v471', () => {
  const cv = src('js/cookview.js');
  const fn = (head) => cv.slice(cv.indexOf(head), cv.indexOf('\n}\n', cv.indexOf(head)));
  const cook = fn('async function cook(tool)');
  assert.match(cook, /const isRamen = tool === 'pot' && !!pre && pre\.kind === 'ramen';/);
  assert.match(cook, /if \(r\.beat\) \{ ids = ids\.map\(\(id\) => \(id === 'food_egg' \? EGG_BEAT : id\)\); ui\.ids = ids; \}/, '푼 달걀은 보관·주기에도');
  // 차례 — 끓이기 → 봉지 → 수프 → 고명 → 면 풀기 → 물 버리기·소스·비비기 → 달걀 → 치즈 → 파
  const rm = fn('async function cookRamen(');
  const at = (re) => { const m = re.exec(rm); assert.ok(m, String(re)); return m.index; };
  const order = [/await fill\(COOK_MS\.boil\)/, /봉지를 아래로 쓱/, /수프 봉지를 좌우로/, /퐁당!`\); await wait\(420\)/, /젓가락으로 면을 휘휘 풀어요/, /물을 따라 버려요/, /소스를 넣어요/, /빙글빙글 비벼요/, /달걀은 어떻게 넣을까요/, /치즈 한 장/, /송송 썬 파를/].map(at);
  assert.deepEqual(order, [...order].sort((a, b) => a - b), '라면 끓이는 차례');
  assert.match(rm, /if \(!dry\) \{\n    await shakeIn\('img\/cook\/rm_soup\.webp'/, '국물 라면만 수프');
  assert.match(rm, /const LATE = new Set\(\['food_egg', 'food_cheese', 'top_scallion'\]\);/, '달걀·치즈·파는 나중에');
  assert.match(fn('function waitEgg('), /res\(b\.dataset\.egg\);/);
  assert.match(cv, /data-egg="whole">🍳 톡 깨서 그대로/);
  assert.match(cv, /data-egg="beat">🥢 휘휘 풀어서/);
  assert.match(fn('function drawStrip('), /<p class="ck-sl">🧅 라면·떡볶이 재료<\/p>\$\{tops\.length \?/, '재료 줄 제목(주석 말고)');
  assert.match(fn('function pieces('), /return `<span class="ck-pc is-pic">\$\{pic\(it\.st === 'piece' && t && t\.cut \? t\.cut : g\.img\)\}<\/span>`;/, '다 썰면 썬 그림');
  const hv = src('js/houseview.js');
  assert.match(hv, /🧅 라면·떡볶이 재료 — 한 번 사면 계속 써요/);
  assert.match(hv, /\(rk \? ramenBuyRule : tp \? topBuyRule : isSpice \? spiceBuyRule : foodBuyRule\)\(p, id\)/);
  // 그림 · 셸
  const sw = src('sw.js');
  const files = [...TOPS.flatMap((t) => [t.img, ...(t.cut ? [t.cut] : [])]), ...[...new Set(Object.values(TOP_OVER))].map((k) => `img/cook/to_${k}.webp`),
    'img/cook/rm_block.webp', 'img/cook/rm_noodle.webp', 'img/cook/rm_soup.webp', ...['tteokbokki', 'kimchirice', 'eomuktang', 'kongnamulguk'].flatMap((k) => [`img/cook/${k}.webp`, `img/cook/${k}_e.webp`])];
  for (const f of files) {
    const buf = readFileSync(new URL(`../${f}`, import.meta.url));
    assert.equal(buf.subarray(8, 12).toString('latin1'), 'WEBP', f);
    assert.ok(buf.length < 60 * 1024, `${f} 60KB 아래`);
    assert.ok(sw.includes(`'./${f}'`), `앱 셸에 ${f}`);
  }
  const css = src('css/style.css');
  for (const c of ['.ck-rp', '.ck-rw', '.ck-rn', '.ck-rs', '.ck-rts .ck-tpo', '.ck-rbag', '.ck-eggq', '.ck-pic img.ck-tpo', '.ck-pc.is-pic .ck-fimg.is-top']) assert.ok(css.includes(`\n${c} {`), c);
  assert.doesNotMatch(css.slice(css.indexOf('/* 🍜 라면 냄비 (v471)'), css.indexOf('/* 🍜 라면 냄비 (v471)') + 4000), /infinite/, '라면 냄비 움직임은 끝난다');
  const ver = (v) => Number(String(v || '').slice(1));
  assert.ok(ver((/CACHE_VERSION = '(v\d+)'/.exec(sw) || [])[1]) >= 471);
  assert.ok(ver((/APP_VERSION = '(v\d+)'/.exec(src('js/version.js')) || [])[1]) >= 471);
  assert.equal(RECIPES.length, 48);
  assert.ok(Number((/const DB_VERSION = (\d+);/.exec(src('js/db.js')) || [])[1]) >= 6, '옛 v470 창은 새 판이 열리면 닫힌다(새 재료·요리 칸을 지우지 못하게 · Codex 325 P2 · v477에서 7)');
});
