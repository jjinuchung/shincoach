// 💎 테라스탈 (테라 판 · 2026-11-30 아버님 「추천대로」 = 테라 C) — node --test tests/tera.test.js
//   ① 순수 규칙(tera.js) — 처음 타입 · 깨진 값 · 고정 종 · 바꾸는 값 · 공격 ×4/3·×1.5(위 1.6) · 버팀 ½·0 · 스텔라
//   ② 저장 — 바꾸기 트랜잭션(두 창이 같은 피스로 둘 다 못 바꿈) · 진화하면 이어받음 · 🔮·◇ 물건 규칙 · 이기면 ◇ 세 곳
//   ③ 배틀을 가짜 화면으로 **실제로** 돌린다(fakebattle.js) — 턴 안 씀 · 맞힌 턴에만 · 버팀은 맞힌 턴 뒤 내가 맞을 때만 · 테라버스트 · 테라파고스 · 한 배틀에 하나 · 📤
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { appended, msgs, setReduceMotion, tick, until, fastTimers, realTimers, makeBattle } from './fakebattle.js'; // ★ battle.js보다 먼저 — 가짜 화면

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const T = await import('../js/tera.js');
const Z = await import('../js/ztera.js');
const B = await import('../js/battle.js');
const I = await import('../js/items.js');
const xp = await import('../js/xp.js');
const db = await import('../js/db.js');
const { typesOf, TYPES } = await import('../js/journey.js');
const { ROSTER, formIdOf, TERA_FORMS } = await import('../js/pokemon.js');
const { MON_TYPES } = await import('../js/montypes.js');
const { lvMult, MAX_LV } = await import('../js/evolve.js');
const { itemSellPrice } = await import('../js/sell.js');

// ───────────────────── ① 순수 규칙 ─────────────────────
test('💎 이름·고정 — 18타입 + 스텔라 · 오거폰 풀 · 테라파고스 스텔라 · 물건 id는 items와 같음 · 스텔라폼 그림 10277', () => {
  assert.equal(TYPES.length, 18);
  assert.equal(T.TERA_KO.stellar, '스텔라');
  for (const t of TYPES) assert.ok(T.TERA_KO[t], t);
  assert.deepEqual(T.TERA_FIXED, { 1017: 'grass', 1024: 'stellar' });
  assert.equal(I.TERA_ORB.id, T.TERA_ORB_ID);
  assert.equal(I.TERA_SHARD.id, T.TERA_SHARD_ID);
  assert.deepEqual(TERA_FORMS, { 1024: { stellar: 10277 } });
  assert.equal(formIdOf(1024, 'stellar'), 10277);
  assert.equal(formIdOf(6, 'stellar'), 0);
  assert.ok(src('js/pokemon.js').includes('for (const t of Object.values(TERA_FORMS)) for (const fid of Object.values(t)) known.add(fid);'), '오프라인에서도 뜨게 불러 둔다');
  assert.equal(T.TERA_SHARDS, 10);
});

test('💎 처음 테라스탈타입 — 배틀 기술 타입이 원래 타입 안이면 그것(621 + 고정 2 — 🎂 생일 선물 셋 v453 · 🏆 명예의 전당 셋 v490) · 아니면 원래 첫 타입(55 · 버터플 벌레) · 저장 없이 셈', () => {
  let same = 0;
  let other = 0;
  for (const r of ROSTER) {
    if (!MON_TYPES[r.id] || T.TERA_FIXED[r.id]) continue;
    const d = T.teraDefault(r.id, B.typeOf(r.id));
    assert.ok(typesOf(r.id).includes(d), `${r.id} 처음 타입은 원래 타입 가운데 하나`);
    if (d === B.typeOf(r.id)) same++; else other++;
  }
  assert.deepEqual([same, other], [621, 55]);
  assert.equal(T.teraDefault(6, 'fire'), 'fire');
  assert.equal(T.teraDefault(12, 'normal'), 'bug', '버터플 — 몸통박치기(노말)는 원래 타입 밖');
  assert.equal(T.teraDefault(1017, 'grass'), 'grass');
  assert.equal(T.teraDefault(1024, 'normal'), 'stellar');
});

test('💎 지금 테라스탈타입 — 바꾼 기록 · 깨진 값(bad·42·스텔라를 다른 종에)은 처음 타입 · 고정 종은 기록이 있어도 고정', () => {
  assert.equal(T.teraTypeOf(6, 'fire', { tera: 'dragon' }), 'dragon');
  for (const bad of ['bad', 42, 'stellar', null, undefined, ['fire']]) assert.equal(T.teraTypeOf(6, 'fire', { tera: bad }), 'fire', String(bad));
  assert.equal(T.teraTypeOf(6, 'fire', null), 'fire');
  assert.equal(T.teraTypeOf(1017, 'grass', { tera: 'fire' }), 'grass');
  assert.equal(T.teraTypeOf(1024, 'normal', { tera: 'fire' }), 'stellar');
  assert.equal(T.teraChanged(6, 'fire', { tera: 'dragon' }), true);
  assert.equal(T.teraChanged(6, 'fire', { tera: 'fire' }), false, '처음 타입과 같으면 바꾼 것이 아님');
  assert.equal(T.teraChanged(6, 'fire', {}), false);
});

test('💎 바꾸는 값 — 자기 타입 공짜 · 다른 타입 ◇10 · 지금과 같음·고정·18타입 밖은 못 바꿈', () => {
  assert.equal(T.teraCost(6, 'fire', {}, 'flying'), 0, '리자몽 불꽃 → 비행 공짜');
  assert.equal(T.teraCost(6, 'fire', {}, 'dragon'), 10);
  assert.equal(T.teraCost(6, 'fire', { tera: 'dragon' }, 'fire'), 0, '피스로 바꾼 뒤 자기 타입으로는 공짜(되돌리면 다시 하려면 또 피스)');
  assert.equal(T.teraCost(6, 'fire', {}, 'fire'), null);
  assert.equal(T.teraCost(6, 'fire', {}, 'stellar'), null, '스텔라는 앱에서 테라파고스만');
  assert.equal(T.teraCost(1017, 'grass', {}, 'fire'), null);
  const c = T.teraChoices(6, 'fire', {});
  assert.deepEqual([c.now, c.fixed, c.free], ['fire', false, ['flying']]);
  assert.equal(c.paid.length, 16);
  assert.ok(!c.paid.includes('fire') && !c.paid.includes('flying') && !c.paid.includes('stellar'));
  assert.deepEqual(T.teraChoices(25, 'electric', {}).free, [], '피카츄 — 자기 타입 하나');
  assert.deepEqual(T.teraChoices(1024, 'normal', {}), { now: 'stellar', fixed: true, free: [], paid: [] });
});

test('💎 공격 배율(맞힌 턴) — 원래 타입이면 ×4/3 · 상대에게 굉장하면 ×1.5 · 위 1.6 · 다른 타입은 강한 기술(테라버스트)만 · 스텔라 ×4/3', () => {
  assert.deepEqual(T.teraAtk('fire', 'fire', 'strong', 6, 16), { mult: 4 / 3, super: false }, '리자몽 불꽃 vs 구구');
  assert.deepEqual(T.teraAtk('fire', 'fire', 'safe', 6, 16), { mult: 4 / 3, super: false }, '같은 타입이면 두 기술 모두');
  assert.deepEqual(T.teraAtk('fire', 'fire', 'strong', 6, 1), { mult: 1.6, super: true }, '4/3 × 1.5 = 2 → 위 1.6');
  assert.deepEqual(T.teraAtk('flying', 'fire', 'safe', 6, 1), { mult: 1, super: false }, '다른 타입이면 확실한 기술은 그대로(불꽃)');
  assert.deepEqual(T.teraAtk('flying', 'fire', 'strong', 6, 1), { mult: 1.6, super: true }, '비행 테라버스트(원래 타입) vs 풀·독');
  assert.deepEqual(T.teraAtk('water', 'electric', 'strong', 25, 4), { mult: 1.5, super: true }, '피카츄 물 테라(원래 타입 밖) vs 파이리 — 굉장만');
  assert.deepEqual(T.teraAtk('water', 'electric', 'strong', 25, 16), { mult: 1, super: false });
  assert.deepEqual(T.teraAtk('stellar', 'normal', 'safe', 1024, 92), { mult: 4 / 3, super: false }, '스텔라 — 두 기술 모두 · 굉장 없음');
  assert.equal(T.teraSuperVs('fire', 1), true);
  assert.equal(T.teraSuperVs('stellar', 1), false);
  assert.equal(T.teraStrongName('water', 'electric'), '테라버스트');
  assert.equal(T.teraStrongName('fire', 'fire'), null);
  assert.equal(T.teraStrongName('stellar', 'normal'), '테라클러스터');
  for (let lv = 1; lv <= MAX_LV; lv++) assert.ok(Math.round(40 * T.TERA_CAP * lvMult(lv)) < B.BATTLE.hp, `🌟 Lv${lv} 한 방 아님`);
  assert.equal(Math.round(40 * T.TERA_CAP * lvMult(MAX_LV)), 96);
});

test('💎 버팀 — 상대 기술이 내 테라스탈타입에 별로면 ½ · 효과 없음 0 · 굉장해도 손해 없음(1) · 스텔라 1', () => {
  assert.equal(T.teraGuard('ghost', 'normal'), 0);
  assert.equal(T.teraGuard('fire', 'grass'), 0.5);
  assert.equal(T.teraGuard('fire', 'water'), 1, '약점은 안 넣는다(틀림 덜 무섭게)');
  assert.equal(T.teraGuard('fire', 'normal'), 1, '보통 상성은 그대로(거의 모든 맞대결이 버팀이 되지 않게)');
  assert.equal(T.teraGuard('stellar', 'ghost'), 1);
});

// ───────────────────── ② 저장 ─────────────────────
test('💎 바꾸기 트랜잭션 — 자기 타입 공짜 · 다른 타입 ◇10(모자라면 거절) · 같음 · 고정·스텔라 거절 · 데리고 있어야 · 두 창이 10개로 둘 다 못 바꿈', async () => {
  await xp.initProfile();
  await xp.houseDo((p) => { p.caught = { ...(p.caught || {}), 6: 1, 1024: 1 }; p.mons = { ...(p.mons || {}), 6: {}, 26: {} }; p.items.terashard = 10; return { ok: true }; });
  assert.deepEqual(await xp.setTeraType(6, 'flying', 'fire'), { ok: true, cost: 0 });
  assert.equal(xp.teraTypeNow(6, 'fire'), 'flying');
  assert.deepEqual(await xp.setTeraType(6, 'flying', 'fire'), { ok: true, same: true });
  assert.equal((await xp.setTeraType(1024, 'fire', 'normal')).why, 'fixed');
  assert.equal((await xp.setTeraType(6, 'stellar', 'fire')).why, 'bad');
  assert.equal((await xp.setTeraType(26, 'water', 'electric')).why, 'caught', '라이츄를 데리고 있지 않음');
  const two = await Promise.all([xp.setTeraType(6, 'dragon', 'fire'), xp.setTeraType(6, 'ghost', 'fire')]);
  assert.equal(two.filter((r) => r.ok).length, 1, '◇ 10개로 둘 다 바꾸지 못한다');
  assert.equal(two.find((r) => !r.ok).why, 'shards');
  assert.equal(xp.getProfileSnapshot().items.terashard || 0, 0);
  assert.ok(['dragon', 'ghost'].includes(xp.teraTypeNow(6, 'fire')));
  const r = db.teraRule({ items: { terashard: 3 }, caught: { 6: 1 }, mons: { 6: {} } }, 6, 'dragon', 'fire');
  assert.deepEqual(r, { ok: false, why: 'shards' });
  // 처음 타입으로 되돌리면 칸을 지운다 — 「저장된 값 = 바꾼 것」(진화 때 바꾼 것만 이어진다 · 내부 리뷰)
  const back = { items: {}, caught: { 6: 1 }, mons: { 6: { lv: 3, tera: 'flying' } } };
  assert.deepEqual(db.teraRule(back, 6, 'fire', 'fire'), { ok: true, cost: 0 });
  assert.deepEqual(back.mons[6], { lv: 3 }, '다른 칸은 그대로 · tera만 지움');
  const evo = { items: {}, caught: { 4: 1 }, mons: { 4: { lv: 16, tera: 'water' } }, partner: null };
  db.teraRule(evo, 4, 'fire', 'fire');
  db.evolveRule(evo, 4, 5);
  assert.equal(evo.mons[5].tera, undefined, '되돌린 뒤 진화하면 이어줄 것이 없다');
});

test('💎 진화하면 바꾼 테라스탈타입을 이어받는다 — 진화형에 바꾼 기록이 없을 때만 · 옛 종 기록은 그대로 · 고정 종엔 안 줌', () => {
  const base = () => ({ items: {}, caught: { 4: 1 }, mons: { 4: { lv: 16, tera: 'water' } }, partner: null });
  const p = base();
  assert.equal(db.evolveRule(p, 4, 5).ok, true);
  assert.equal(p.mons[5].tera, 'water');
  assert.equal(p.mons[4].tera, 'water', '옛 종 기록 남음');
  const q = base();
  q.mons[5] = { tera: 'grass' };
  db.evolveRule(q, 4, 5);
  assert.equal(q.mons[5].tera, 'grass', '진화형에 이미 있으면 그대로');
  const r = base();
  r.mons[4].tera = 'bad';
  db.evolveRule(r, 4, 5);
  assert.equal(r.mons[5].tera, undefined, '깨진 값은 안 옮김');
});

test('💎 🔮·◇ 물건 — 🔮 💰600 + 🔷🔶🟩 · 한 번만 · 못 팖 · 스톤 상점에 · ◇는 못 삼·못 팖·🎁 상자 밖 · 📦 구호품 됨', async () => {
  assert.deepEqual([I.TERA_ORB.price, I.TERA_ORB.stones, I.TERA_ORB.kind, I.TERA_ORB.once], [600, { stone_math: 1, stone_english: 1, stone_korean: 1 }, 'tera', true]);
  assert.deepEqual([I.TERA_SHARD.price, I.TERA_SHARD.kind], [0, 'tera']);
  assert.ok(I.STONE_SHOP.includes(I.TERA_ORB));
  assert.ok(!I.STONE_SHOP.includes(I.TERA_SHARD));
  for (let i = 0; i <= 200; i++) assert.ok(!['teraorb', 'terashard'].includes(I.lootBox(() => i / 200)), '🎁 상자 밖');
  assert.equal(itemSellPrice('teraorb'), 0);
  assert.equal(itemSellPrice('terashard'), 0);
  assert.ok(I.parcelOf({ id: 't', items: { terashard: 5 } }));
  await xp.initProfile();
  xp.gainCoins(5000);
  for (const s of ['stone_math', 'stone_english', 'stone_korean']) xp.addItem(s, 5);
  await xp.houseDo((p) => { p.items.teraorb = 0; return { ok: true }; });
  assert.deepEqual(await xp.buyItemWhy('teraorb'), { ok: true });
  assert.deepEqual(await xp.buyItemWhy('teraorb'), { ok: false, why: 'owned' });
  assert.equal(await xp.buyItem('terashard'), false, '◇는 못 산다');
  const n = xp.getProfileSnapshot().items.terashard || 0;
  assert.equal(xp.gainTeraShard(), n + 1);
});

test('💎 이기면 ◇ 하나 — 영어·수학·국어/논술 세 곳 모두(🔁 다시 대결도 — rematch 갈래 밖) · 글 꼬리 같음', () => {
  for (const [f, toast] of [['js/player.js', 'showPlayerMessage'], ['js/math.js', 'mathToast'], ['js/korbattleview.js', 'toast']]) {
    const s = src(f);
    const win = s.slice(s.indexOf("  if (r.outcome === 'win') {"), s.indexOf('  } else if (r.my && !lossCounts(r.opponent, r.my)) {'));
    assert.ok(win.includes('    gainTeraShard();'), `${f} 이긴 갈래`);
    assert.ok(win.includes(`${toast}(\`\${winLine(r.opponent, !!(w && w.first))} · \${TERA_SHARD_LINE}\``), `${f} 글`);
    assert.ok(!/rematch \? null : battleWin[^\n]*gainTeraShard/.test(win), `${f} 다시 대결도`);
  }
  assert.equal(T.TERA_SHARD_LINE, '◇ 테라피스를 얻었어요');
});

// ───────────────────── ③ 배틀을 실제로 돌린다 ─────────────────────
const { $, fight, btn, zBtn, teraBtn, enemyHp, myHp, palHp, ended, press, finishTo, setBag } = makeBattle({ B, xp });
const BULBA = { id: 1, ko: '이상해씨' }; // 풀·독 · 배틀 기술 풀
const PIDGEY = { id: 16, ko: '구구' };  // 노말·비행 · 배틀 기술 노말
const CHARM = { id: 4, ko: '파이리' };  // 불꽃
async function setMons(mons) {
  await xp.houseDo((p) => { for (const [k, v] of Object.entries(mons)) { p.mons[k] = v; p.caught[k] = Math.max(1, Number(p.caught[k]) || 0); } return { ok: true }; });
}

test('⚔️ 🔮 없으면 테라 없음 · 있으면 고르는 칸에 「◆ 불꽃」 · 단추 밑말 「불꽃 타입으로 · 효과가 굉장할 것 같다!」', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 0, zring: 0 });
  fastTimers();
  try {
    let st = await fight({ id: 6, ko: '리자몽', foe: BULBA });
    assert.ok(!st.badges.some((b) => b.startsWith('◆')), st.badges.join('|'));
    assert.equal(teraBtn(), null);
    B.abortBattle();
    await setBag({ teraorb: 1 });
    await setMons({ 6: {} });
    st = await fight({ id: 6, ko: '리자몽', foe: BULBA });
    assert.ok(st.badges.includes('◆ 불꽃'), st.badges.join('|'));
    assert.equal(teraBtn().querySelector('.hint').textContent, '불꽃 타입으로 · 효과가 굉장할 것 같다!');
    B.abortBattle();
    st = await fight({ id: 6, ko: '리자몽', foe: PIDGEY });
    assert.equal(teraBtn().querySelector('.hint').textContent, '불꽃 타입으로', '굉장하지 않은 상대');
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 테라스탈! — 턴을 안 씀 · 결정 모습(테두리·무늬·보석관 · .formed 빛 없음) · 다른 힘 단추 사라짐 · 맞힌 턴 ×1.6(굉장) · 틀린 턴 그대로', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1, zring: 1, zc_fire: 1 });
  await setMons({ 6: {} });
  fastTimers();
  try {
    const st = await fight({ id: 6, ko: '리자몽', canMega: true, foe: BULBA, answers: [true, false] });
    assert.ok(zBtn() && btn('메가진화!') && teraBtn());
    teraBtn().click();
    await until(() => !$('battle-actions').hidden && !teraBtn(), '테라스탈');
    assert.equal(st.quiz, 0, '턴을 안 쓴다');
    const fig = $('battle-my-fig');
    assert.ok(fig.className.includes('tera') && !fig.className.includes('formed'), fig.className);
    assert.equal(fig.querySelectorAll('.tera-gem').length, 1);
    assert.equal(fig.querySelectorAll('.tera-facets').length, 1);
    assert.equal(fig.style['--tera'], '#ee8130', '불꽃 색 테두리');
    assert.equal(st.made('tera-bit'), 6, '◆ 조각 여섯 한 번');
    assert.ok(appended.filter((e) => e.className === 'tera-bit').slice(-6).every((b) => b.parent === null || b.parent === fig), '조각은 내 그림 칸에서 (줄 한가운데가 아니라)');
    assert.ok(!/ id=/.test(fig.querySelector('.tera-gem').innerHTML), 'SVG에 id 없음');
    assert.ok(st.said().includes('◆ 리자몽, 불꽃 타입으로 테라스탈했어요! — 맞히면 불꽃 기술이 더 세져요'), st.said().slice(-3).join(' | '));
    assert.equal(zBtn(), null);
    assert.equal(btn('메가진화!'), null, '한 배틀에 하나');
    await press(btn('화염방사'), '맞힘');
    assert.equal(enemyHp(), 60, '🎯 25 × 1.6 = 40');
    assert.ok(st.said().includes('🎯 정답! → 화염방사 데미지 40 · 효과가 굉장했다!'), st.said().slice(-4).join(' | '));
    await press(btn('화염방사'), '틀림');
    assert.equal(enemyHp(), 52, '🔁 8 그대로');
    const r = await finishTo(st, '화염방사');
    assert.equal(r.power, 'tera');
  } finally { realTimers(); }
});

test('⚔️ 버팀 — 맞힌 턴 뒤 상대 공격만 ½·0 · 틀린 턴 뒤·물약 턴 뒤는 그대로', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1, zring: 0 });
  await setMons({ 6: {}, 25: { tera: 'ghost' } });
  fastTimers();
  try {
    // 리자몽 불꽃 테라 vs 이상해씨(풀 기술): 맞힌 턴 뒤 20 → 10 · 물약 턴 뒤 20
    let st = await fight({ id: 6, ko: '리자몽', foe: BULBA, answers: [true], potions: [{ id: 'potion', n: 1 }] });
    teraBtn().click();
    await until(() => !teraBtn(), '테라');
    await press(btn('화염방사'), '맞힘');
    assert.equal(myHp(), 90, '별로 — 20의 ½');
    assert.ok(st.said().some((m) => m.endsWith('효과가 별로인 듯하다…')));
    await press(btn('물약 +30'), '물약');
    assert.equal(myHp(), 80, '물약 턴 뒤는 그대로 20 (100 → 80)');
    B.abortBattle();
    // 피카츄 고스트 테라(바꾼 것) vs 구구(노말 기술): 맞힌 턴 뒤 0 · 틀린 턴 뒤 20
    st = await fight({ id: 25, foe: PIDGEY, answers: [true, false] });
    teraBtn().click();
    await until(() => !teraBtn(), '테라');
    assert.ok(st.said().includes('◆ 피카츄, 고스트 타입으로 테라스탈했어요! — 강한 기술이 ◆ 테라버스트가 됐어요'));
    assert.ok(btn('테라버스트') && btn('전광석화'), '강한 기술 이름만 바뀜');
    await press(btn('테라버스트'), '맞힘');
    assert.equal(myHp(), 100, '효과 없음 0');
    assert.ok(st.said().some((m) => m.endsWith('효과가 없는 것 같다…')));
    assert.equal(st.made('battle-dmg'), 1, '효과 없음(0)이면 「-0」이 안 뜬다 — 뜬 것은 내 테라버스트 하나');
    assert.equal(enemyHp(), 75, '테라버스트(고스트) vs 구구 — 원래 타입 밖·굉장 아님 → 25');
    await press(btn('테라버스트'), '틀림');
    assert.equal(myHp(), 80, '틀린 턴 뒤는 그대로');
    B.abortBattle();
    void st;
  } finally { realTimers(); }
});

test('⚔️ 다른 타입 테라버스트 — 피카츄 물 테라 vs 파이리: 테라버스트 맞히면 25 × 1.5 = 38 · 굉장 · 확실한 기술(전기)은 그대로', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1 });
  await setMons({ 25: { tera: 'water' } });
  fastTimers();
  try {
    const st = await fight({ id: 25, foe: CHARM, answers: [true, true] });
    assert.ok(st.badges.includes('◆ 물'));
    teraBtn().click();
    await until(() => !teraBtn(), '테라');
    await press(btn('테라버스트'), '맞힘');
    assert.equal(enemyHp(), 62);
    await press(btn('전광석화'), '맞힘(🌟 2연속 28)');
    assert.equal(enemyHp(), 34, '전기 기술은 테라가 아니라 28 그대로');
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 테라파고스 — 스텔라 고정 · 테라클러스터 · 두 기술 ×4/3 · 버팀 없음 · 그림을 못 받아도 결정 모습', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1 });
  await setMons({ 1024: {} });
  fastTimers();
  try {
    const st = await fight({ id: 1024, ko: '테라파고스', foe: { id: 92, ko: '고오스' }, answers: [true] });
    assert.ok(st.badges.includes('◆ 스텔라'));
    teraBtn().click();
    await until(() => !teraBtn() && st.said().some((m) => m.includes('스텔라폼')), '테라');
    assert.ok(st.said().includes('◆ 테라파고스, 스텔라 타입으로 테라스탈했어요! 스텔라폼! — 강한 기술이 테라클러스터가 됐어요 (모습 그림을 아직 못 받았어요)'));
    assert.ok(/<polygon points="17,17/.test($('battle-my-fig').querySelector('.tera-gem').innerHTML), '여섯 색 면 보석');
    await press(btn('테라클러스터'), '맞힘');
    assert.equal(enemyHp(), 67, '🎯 25 × 4/3 = 33');
    assert.equal(myHp(), 80, '스텔라는 받는 상성을 안 바꿈 — 고스트 기술 그대로 20');
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 🔮가 있어도 테라를 안 누르면 그대로 — 배율·버팀·「효과가 굉장했다!」 없음', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1 });
  await setMons({ 6: {} });
  fastTimers();
  try {
    const st = await fight({ id: 6, ko: '리자몽', foe: BULBA, answers: [true] });
    await press(btn('화염방사'), '맞힘');
    assert.deepEqual([enemyHp(), myHp()], [75, 80]);
    assert.ok(!st.said().some((m) => m.includes('효과가')), st.said().join(' | '));
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 원래 타입 밖 테라(버터플 노말 — ◇로 바꿈) — 글에 「더 세져요」 없음 · 맞혀도 그대로 25 (내부 리뷰)', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1 });
  await setMons({ 12: { tera: 'normal' } });
  fastTimers();
  try {
    const st = await fight({ id: 12, ko: '버터플', foe: BULBA, answers: [true] });
    teraBtn().click();
    await until(() => !teraBtn(), '테라');
    assert.ok(st.said().includes('◆ 버터플, 노말 타입으로 테라스탈했어요!'), st.said().slice(-2).join(' | '));
    await press(btn('몸통박치기'), '맞힘');
    assert.equal(enemyHp(), 75);
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 📣 동료가 맞는 턴엔 버팀이 없다 — 맞힌 턴 뒤라도 동료는 그대로 20', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1 });
  await setMons({ 6: {} });
  fastTimers();
  try {
    await fight({ id: 6, ko: '리자몽', foe: BULBA, answers: [false, false, false, false, true], pals: [{ id: 4, ko: '파이리' }] });
    teraBtn().click();
    await until(() => !teraBtn(), '테라');
    for (let i = 0; i < 4; i++) await press(btn('화염방사'), `틀림 ${i + 1}`);
    assert.deepEqual([myHp(), enemyHp()], [20, 68]);
    await press(btn('동료 부르기'), '📣');
    assert.equal(palHp(), 80);
    await press(btn('불꽃세례'), '맞힘(동료가 섬)');
    assert.equal(enemyHp(), 11, '🎯 22 × 1.6 = 35 · 동료 함께 22');
    assert.deepEqual([myHp(), palHp()], [20, 60], '동료는 별로 버팀 없이 20 그대로');
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 🟢 지가르데가 테라스탈한 뒤 스웜체인지 — 퍼펙트폼 그림으로 바뀜 · 보석관 그대로 · .formed 빛 없음 (Codex 262차)', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1 });
  await setMons({ 718: {} });
  fastTimers();
  try {
    const st = await fight({ id: 718, ko: '지가르데', zyg: { perfect: true, perfectUrl: 'perfect.png' }, foe: PIDGEY, answers: [] });
    teraBtn().click();
    await until(() => !teraBtn(), '테라');
    while (!st.said().some((m) => m.includes('퍼펙트폼!'))) await press(btn(B.movesOf(718)[1].name), '틀림');
    const fig = $('battle-my-fig');
    assert.equal(fig.querySelector('img').src, 'perfect.png');
    assert.ok(fig.className.includes('tera') && !fig.className.includes('formed'), fig.className);
    assert.equal(fig.querySelectorAll('.tera-gem').length, 1);
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 「누르기만」 막힘(테라) — 시드 여럿: 고스트 테라(구구 노말 기술을 0으로) · 다 틀리면 0승 · 찍기 25%로 거의 다 이기지는 못한다', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1 });
  await setMons({ 25: { tera: 'ghost' } });
  fastTimers();
  try {
    const lcg = (seed) => { let s = seed; return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); };
    const once = async (p, seed) => {
      Math.random = lcg(seed);
      const ans = lcg(seed + 9973);
      const st = await fight({ id: 25, foe: PIDGEY, answers: Array.from({ length: 12 }, () => ans() < p) });
      teraBtn().click();
      await until(() => !teraBtn(), '테라');
      return (await finishTo(st, '전광석화')).outcome === 'win';
    };
    const N = Number(process.env.ZMOVE_SEEDS) || 8;
    let w0 = 0;
    for (let i = 0; i < N; i++) if (await once(0, 501 + i)) w0++;
    assert.equal(w0, 0, '다 틀림');
    let w = 0;
    for (let i = 0; i < N; i++) if (await once(0.25, 501 + i)) w++;
    assert.ok(w < N * 0.9, `찍기 25% ${w}/${N} — 버팀이 늘 걸리면 거의 다 이긴다`);
  } finally { realTimers(); }
});

test('⚔️ 「누르기만」 막힘 — 테라하고 확실한 기술만 누르며 다 틀리면 진다 · 버팀도 안 걸림', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1 });
  await setMons({ 6: {} });
  fastTimers();
  try {
    const st = await fight({ id: 6, ko: '리자몽', foe: BULBA, answers: [] });
    teraBtn().click();
    await until(() => !teraBtn(), '테라');
    await press(btn('불꽃세례'), '틀림');
    assert.equal(enemyHp(), 85, '틀린 턴은 15 그대로');
    assert.equal(myHp(), 80, '틀린 턴 뒤는 버팀 없음');
    const r = await finishTo(st, '불꽃세례');
    assert.deepEqual([r.outcome, r.rightTurns, r.power], ['lose', 0, 'tera']);
  } finally { realTimers(); }
});

test('⚔️ 새 배틀은 지난 결정 모습을 치운다 · 움직임 줄이기면 ◆ 조각 없음 · 📤 ◆ 칸', async () => {
  await xp.initProfile();
  await setBag({ teraorb: 1 });
  await setMons({ 6: {} });
  fastTimers();
  setReduceMotion(true);
  try {
    const st0 = await fight({ id: 6, ko: '리자몽', foe: PIDGEY });
    teraBtn().click();
    await until(() => !teraBtn(), '테라');
    assert.equal(st0.made('tera-bit'), 0, '조각 없음');
    // 1초 안에 닫힌 배틀의 조각이 남아 있어도 새 배틀이 치운다
    const left = document.createElement('span');
    left.className = 'tera-bit';
    $('battle-my-fig').appendChild(left);
    await fight({ id: 6, ko: '리자몽', foe: PIDGEY });
    const fig = $('battle-my-fig');
    assert.equal(fig.querySelectorAll('.tera-gem').length + fig.querySelectorAll('.tera-facets').length + fig.querySelectorAll('.tera-bit').length, 0);
    assert.ok(!fig.className.includes('tera') && fig.style['--tera'] === undefined);
    B.abortBattle();
  } finally { setReduceMotion(false); realTimers(); }
  for (let i = 0; i < 5; i++) await tick();
  assert.deepEqual(Z.battleDayDelta({ outcome: 'win', power: 'tera', rightTurns: 2 }), { battleEnds: 1, battleWins: 1, battleTera: 1 });
  assert.ok(Z.BATTLE_DAILY.includes('battleTera'));
  assert.equal(db.emptyDaily('2026-11-30').battleTera, 0);
  assert.equal(Z.battleDayLine({ battleEnds: 1, battleWins: 1, battleTera: 1 }), '⚔️ 배틀 끝까지 1판(이김 1) · 특별한 힘 ◆ 1');
  assert.ok(src('js/upload.js').includes('·◆ 테라스탈을 쓴 판'));
  void ended;
});

// ───────────────────── ④ 도감 칸·글·CSS ─────────────────────
test('🎒 도감 ⭐ 칸 테라줄 — 🔮가 있으면 잡은 포켓몬 모두 · 자기 타입 공짜 · 다른 타입 18칸 → 「한 번 더」 · 피스 타입 버릴 때도 확인 · 고정 종 글 · 진화 경고', () => {
  const s = src('js/shop.js');
  const body = s.slice(s.indexOf('function renderForms('), s.indexOf('function option('));
  assert.ok(body.includes('const teraOpen = !!mon && mon.caught !== false && hasTeraOrb();'));
  assert.ok(body.includes("if (!hasTeraOrb()) { notes.push('🔮 테라스탈오브가 있으면 테라스탈할 수 있어요 — 🛒 스톤 상점'); return; }"));
  assert.ok(body.includes("'◆ 테라스탈타입 스텔라 — 테라파고스는 스텔라로만 테라스탈해요'"), '스텔라는 테라파고스만의 타입이라고 말하지 않는다(원작은 다른 포켓몬도 — 대조 점검 1절 #5)');
  assert.ok(body.includes('가면 타입으로 정해져 있어요'));
  assert.ok(body.includes('if (haveCount(id) <= 0)'), '바꾸기는 데리고 있을 때만');
  assert.ok(body.includes('한 번 더 누르면 바꿔요'));
  assert.ok(body.includes('테라피스를 또 써야 해요'), '피스로 바꾼 타입을 버릴 때');
  assert.ok(body.includes('  const paidNow = !typesOf(id).includes(ch.now);') && body.includes('      if (paidNow && !asking(t)) {'), '피스 타입을 버리는 자기 타입 단추도 첫 누름은 묻기만 (변이: 확인을 빼도 글은 남아 통과했다)');
  assert.ok(body.includes('      if (!asking(t)) {\n        teraAsk = { id, to: t, at: Date.now() };\n        renderMon(`테라피스'), '18칸도 첫 누름은 묻기만');
  assert.ok(body.includes('스텔라는 아직 앱에서 고를 수 없어요'));
  assert.ok(body.includes('if (shards < TERA_SHARDS) b.disabled = true;'));
  assert.ok(body.includes('const r = await setTeraType(m.id, t, typeOf(m.id));'));
  assert.ok(!/confirm\(/.test(body), '브라우저 확인 창 대신 두 번 누르기');
  assert.ok(body.includes('Date.now() - teraAsk.at < 5000'), '「한 번 더」는 5초 안에만 (⚪ 이로치 빼기 꼴)');
  for (const f of ['export function openMon(', 'export function closeMon(']) {
    const fb = s.slice(s.indexOf(f), s.indexOf('\n}\n', s.indexOf(f)));
    assert.ok(fb.includes('teraAsk = null;') && fb.includes('teraPickOpen = null;'), `${f} — 닫았다 열면 한 번 눌러 피스가 나가던 길 (Codex 262차)`);
  }
  assert.ok(s.includes('  if (hasTeraOrb()) teraOptions(box, notes);'), '🔮 안내는 변신 표 포켓몬 칸에만');
  assert.ok(s.includes('const blank = g.evo.filter((e) => !(mons[e.to] && mons[e.to].tera)).length;') && s.includes("blank === g.evo.length ? '◆ 바꾼 테라스탈타입은 진화한 포켓몬이 이어받아요' : '◆ 바꾼 테라스탈타입은 진화한 포켓몬에 바꾼 기록이 없으면 이어받아요'"), '진화형에 기록이 없을 때만 · 갈래 진화는 조건을 붙여 (Codex 263차)');
  assert.ok(src('js/battle.js').includes("    if ($('battle-msg').textContent !== said) return;"), '테라파고스 그림이 늦게 와도 그 사이 뜬 글(끊긴 턴 등)을 덮지 않는다 (Codex 263차)');
  assert.ok(s.includes("'◆ 바꾼 테라스탈타입은 진화한 포켓몬이 이어받아요'"));
  assert.ok(s.includes("if (it.id === 'teraorb') ensureForm(1024, 'stellar')"), '🔮를 사면 스텔라폼 그림을 받아 둔다');
  assert.ok(src('index.html').includes('⭐ 변신 · Z기술 · 테라스탈 <span id="mon-form-now"'));
  assert.match(src('sw.js'), /'\.\/js\/tera\.js',/);
});

test('🎨 CSS — 테라에 filter·끝없는 움직임·will-change 없음 · 움직임 줄이기 · 💠 .formed를 안 붙임', () => {
  const css = src('css/style.css');
  const blk = css.slice(css.indexOf('/* 💎 테라스탈 (테라 판)'), css.indexOf('@media (prefers-reduced-motion: reduce) { .tera-bit')).replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(blk.length > 200);
  assert.ok(!/filter|infinite|will-change|box-shadow|mix-blend/.test(blk), '2 GB 규칙');
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce) { .tera-bit { animation: none; display: none; } }'));
  const b = src('js/battle.js');
  const on = b.slice(b.indexOf('async function teraOn('), b.indexOf('/** 💎 ◆ 조각 여섯'));
  assert.ok(!/classList\.add\([^)]*'formed'/.test(on), '테라는 .formed를 붙이지 않는다');
  assert.ok(on.includes("fig.classList.remove('formed');"), '🟢 퍼펙트폼이 먼저 붙인 빛도 뗀다');
  assert.ok(b.includes("for (const sel of ['.tera-gem', '.tera-facets', '.tera-bit']) for (const b of $('battle-my-fig').querySelectorAll(sel)) b.remove();"));
});

test('👀 아이 글 — 테라 글에 셈 글·비공식 「테라타입」·영어 이름이 없다 · 공식 「테라스탈타입」', () => {
  const lines = [src('js/tera.js'), src('js/battle.js').slice(src('js/battle.js').indexOf('function teraTag('), src('js/battle.js').indexOf('/**\n * ⚡ Z 띠')),
    src('js/shop.js').slice(src('js/shop.js').indexOf('function teraNow('), src('js/shop.js').indexOf('/** 💎 테라스탈타입 바꾸기 —'))].join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  for (const bad of [/\d+\/\d+/, /남은 /, /앞으로 /, /\d+\s*번 더/, /테라타입/, /Terastal|Tera Type|Stellar|Tera Blast/]) assert.ok(!bad.test(lines), String(bad)); // 영어 이름은 대문자로 시작하는 것(코드 값 'stellar'은 빼고)
  assert.ok(lines.includes('테라스탈타입'));
});
