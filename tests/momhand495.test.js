// ✋ v495 엄마 손바닥 (2027-01-02 아버님 말씀 — 쓰러지는 순간 등짝을 짝! · HP 60까지만) — node --test tests/momhand495.test.js
//   ① 물건 — 💳 마일리지로만(팔아서 모으는 규칙은 mileage495.test.js) · 🎁 상자·🏪 5일장 안 됨 · 📦 구호품
//   ② 나오는 때(slapDue) — HP 0 · 한 배틀에 한 번 · 마지막 턴에 그래도 질 판이면 아낀다
//   ③ 배틀을 가짜 화면으로 실제로 — 저절로 · 하나만 씀 · 다시 이길 수 있음 · 다 틀리면 그래도 짐 · 동료가 막아 주면 안 나옴 · 끊겨도 탈 없음
//   ④ 여는 네 곳 · 그림 미리 받기 · 손이 닿는 때가 CSS와 같음 · 📤
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { until, fastTimers, realTimers, makeBattle } from './fakebattle.js'; // ★ battle.js보다 먼저 — 가짜 화면

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const B = await import('../js/battle.js');
const I = await import('../js/items.js');
const Z = await import('../js/ztera.js');
const xp = await import('../js/xp.js');
const { itemSellPrice } = await import('../js/sell.js');
const { POKE_GOODS } = await import('../js/mathpoke.js');
const F = makeBattle({ B, xp });
const { $, fight, acts, btn, enemyHp, myHp, palHp, ended, press } = F;
const chip = () => acts().find((b) => b.className.includes('battle-move slap')) || null;
const MOVE = '백만볼트';
const QUICK = (t) => async () => { fastTimers(); try { await t(); } finally { realTimers(); } };
await xp.initProfile();

test('① 물건 — 💳 마일리지 10으로만(코인으로는 못 삼) · 🎁 상자에 안 나옴 · 5일장에서 못 팖 · 구호품은 됨 · 수학 문장제 물건은 그대로', () => {
  const m = I.MOM_HAND;
  assert.deepEqual([m.id, m.price, m.stones, m.kind], ['momhand', 0, { mile: 10 }, 'battle']);
  assert.equal(I.itemById('momhand'), I.ITEMS.find((x) => x.id === 'momhand'));
  assert.deepEqual(I.canBuy('momhand', 99999, {}), { ok: false, short: 0, shortStones: [{ id: 'mile', emoji: '💳', ko: '마일리지', n: 10 }] });
  assert.equal(I.canBuy('momhand', 0, { mile: 9 }).ok, false);
  assert.equal(I.canBuy('momhand', 0, { mile: 10 }).ok, true);
  assert.equal(I.priceText(m), '💳10');
  assert.equal(I.priceText(I.CALL_PAL), '💰60', '코인 물건 값은 그대로');
  for (const id of ['mile', 'goldenball', 'stone_music', 'mushroom']) assert.equal(I.canBuy(id, 99999, { mile: 99 }).ok, false, `${id}는 파는 물건이 아니다`);
  for (let i = 0; i < 400; i++) assert.ok(!['momhand', 'mile'].includes(I.lootBox(() => (i + 0.5) / 400)));
  assert.deepEqual([itemSellPrice('momhand'), itemSellPrice('mile')], [0, 0]);
  assert.deepEqual(I.parcelOf({ id: 'g1', items: { momhand: 1 } }).items, { momhand: 1 });
  assert.ok(!POKE_GOODS.some((g) => g.ko === m.ko), '문장제 물건 목록이 바뀌면 지난 문제가 달라진다');
  assert.match(m.hint, /HP가 0이 되면 .*HP 60으로 .*저절로 · 한 배틀에 한 번/);
});

test('② slapDue — HP 0일 때만 · 없거나 이미 썼으면 안 나옴 · 마지막 턴은 되살아나서 이길 때만', () => {
  const on = { count: 1, used: false, myHp: 0, turn: 5, enemyHp: 90, rightTurns: 0 };
  assert.equal(B.SLAP.hp, 60);
  assert.equal(B.slapDue(on), 'go', '아직 맞힌 턴이 없어도 남은 턴에 맞히면 된다');
  assert.equal(B.slapDue({ ...on, myHp: 1 }), '');
  assert.equal(B.slapDue({ ...on, count: 0 }), '');
  assert.equal(B.slapDue({ ...on, used: true }), '');
  const last = { ...on, turn: B.BATTLE.maxTurns, rightTurns: 2 };
  assert.equal(B.slapDue({ ...last, turn: B.BATTLE.maxTurns - 1, enemyHp: 100 }), 'go');
  assert.equal(B.slapDue({ ...last, enemyHp: 60 }), 'go', '같으면 이긴다');
  assert.equal(B.slapDue({ ...last, enemyHp: 61 }), 'keep');
  assert.equal(B.slapDue({ ...last, enemyHp: 10, rightTurns: 0 }), 'keep', '맞힌 턴이 없으면 그래도 진다');
  assert.equal(B.slapDue({ ...last, enemyHp: 61, count: 0 }), '', '가지고 있지 않으면 아꼈다고 하지 않는다');
  assert.equal(B.slapDue(), '');
});

test('③ 다섯 번 틀려 HP 0 → 저절로 나와 HP 60 · 하나만 씀 · 그 뒤 맞혀서 이긴다 · 결과에 표시', QUICK(async () => {
  const slaps = { n: 2 };
  const st = await fight({ answers: [false, false, false, false, false, true, true], slaps });
  assert.match(chip().querySelector('.hint').textContent, /HP가 0이 되면 저절로 · 가방 2개/);
  assert.equal((chip().listeners.click || []).length, 0, '누르는 단추가 아니다');
  for (let i = 0; i < 4; i++) await press(btn(MOVE), `틀림 ${i}`);
  assert.deepEqual([myHp(), slaps.n], [20, 2], '쓰러지기 전엔 안 쓴다');
  await press(btn(MOVE), '쓰러지는 턴');
  assert.deepEqual([myHp(), slaps.n, ended()], [60, 1, false]);
  assert.equal($('battle-my-hp').style.width, '60%');
  assert.equal(chip(), null, '한 배틀에 한 번 — 쓴 뒤엔 알림도 없다');
  const said = st.said();
  for (const s of ['쓰러지려는 순간…!', '✋ 엄마 손바닥이 나타났다!', '✋ 짝!! “정신 차려! 넌 할 수 있어!”', '정신이 번쩍! HP가 60까지 차서 다시 일어났어요']) assert.ok(said.some((m) => m.includes(s)), s);
  assert.deepEqual([st.made('battle-slap'), st.made('battle-slap-hand'), st.made('battle-slap-pop')], [1, 1, 1]);
  assert.equal($('battle-stage').querySelectorAll('.battle-slap').length, 0, '다 나오면 치운다');
  assert.ok(!/down|slapped/.test($('battle-my-fig').className), '다시 선 모습');
  await press(btn(MOVE), '맞힘');
  await press(btn(MOVE), '또 맞힘');
  // 상대 100 − 8×5 − 25 − 40(2연속 🌟) = −5
  assert.ok(ended());
  $('battle-continue').click();
  const r = st.done.at(-1);
  assert.deepEqual([r.outcome, r.slap, r.turns], ['win', true, 7]);
  assert.equal(Z.battleDayDelta(r).battleSlap, 1);
}));

test('③ 둘을 가지고 있어도 한 배틀에 한 번 — 다 틀리면 되살아나도 진다(💪 한 번은 맞혀야 이김 그대로)', QUICK(async () => {
  const slaps = { n: 2 };
  const st = await fight({ answers: [], slaps });
  const r = await F.finishTo(st);
  assert.deepEqual([r.outcome, r.turns, slaps.n, r.slap], ['lose', 8, 1, true]);
  assert.ok(!st.said().some((m) => m.includes('아껴 뒀어요')), '쓴 판에는 아꼈다고 하지 않는다');
}));

test('③ 안 가지고 있으면 지금까지와 같다 — 알림 없음 · 다섯 턴째에 짐 · 결과에 칸 없음', QUICK(async () => {
  for (const slaps of [null, { n: 0 }]) {
    const st = await fight({ answers: [], slaps });
    assert.equal(chip(), null);
    const r = await F.finishTo(st);
    assert.deepEqual([r.outcome, r.turns, 'slap' in r], ['lose', 5, false]);
  }
}));

test('③ 마지막 턴에 쓰러지면 — 그래도 질 판은 아껴 두고 그 말을 한다 · 이길 수 있으면 나와서 이긴다', QUICK(async () => {
  const bag = () => [{ id: 'potion', n: 1 }, { id: 'potion_big', n: 1 }];
  const go = async (answers) => {
    const slaps = { n: 1 };
    const st = await fight({ answers, slaps, potions: bag() });
    const pot = (ko) => acts().find((b) => b.className.includes('potion') && b.querySelector('.nm').textContent.startsWith(ko));
    await press(btn(MOVE), '1');
    await press(pot('물약'), '2 물약');
    await press(btn(MOVE), '3');
    await press(pot('큰 물약'), '4 큰 물약');
    for (let i = 5; i <= 8; i++) { assert.ok(!ended(), `${i}턴 전에 안 끝남`); await press(btn(MOVE), String(i)); }
    assert.ok(ended());
    $('battle-continue').click();
    return { r: st.done.at(-1), slaps, said: st.said() };
  };
  const lost = await go([]);
  assert.deepEqual([lost.r.outcome, lost.r.turns, lost.slaps.n, 'slap' in lost.r], ['lose', 8, 1, false]);
  assert.ok(lost.said.some((m) => /졌어요….*✋ 마지막 턴이라 엄마 손바닥은 아껴 뒀어요/.test(m)));
  const won = await go([true]);
  assert.deepEqual([won.r.outcome, won.r.turns, won.slaps.n, won.r.slap], ['win', 8, 0, true]);
}));

test('③ 📣 동료가 대신 맞는 동안엔 안 나온다 · 동료가 물러난 뒤 내가 쓰러지면 나온다 · 🎤 따라 말하기 배틀에서도', QUICK(async () => {
  const slaps = { n: 1 };
  const st = await fight({ answers: [], slaps, pals: [{ id: 1, ko: '이상해씨' }] });
  for (let i = 0; i < 4; i++) await press(btn(MOVE), `틀림 ${i}`);
  await press(btn('동료 부르기'), '동료');
  assert.deepEqual([myHp(), palHp(), slaps.n], [20, 80, 1]);
  await F.finishTo(st);
  assert.equal(slaps.n, 1, '8턴까지 동료가 막아 줬다');
  const sp = { n: 1 };
  await fight({ speaks: [], slaps: sp });
  for (let i = 0; i < 5; i++) await press(btn(MOVE), `말하기 ${i}`);
  assert.deepEqual([myHp(), sp.n], [60, 0]);
  B.abortBattle();
}));

test('③ 손바닥이 나오는 동안 닫혀도 — 되살아난 글이 뒤늦게 안 쓰이고 · 다음 배틀 무대에 손이 안 남는다 · 가방에서 못 빼면 그냥 짐', QUICK(async () => {
  const slaps = { n: 1 };
  const st = await fight({ answers: [], slaps });
  for (let i = 0; i < 4; i++) await press(btn(MOVE), `틀림 ${i}`);
  btn(MOVE).click();
  await until(() => st.made('battle-slap') === 1, '손바닥');
  B.abortBattle();
  assert.equal(st.done.at(-1).outcome, 'quit');
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
  assert.ok(!st.said().some((m) => /짝!!|정신이 번쩍/.test(m)));
  // 짝! 소리가 난 뒤에 닫혀도
  const st2 = await fight({ answers: [], slaps: { n: 1 } });
  for (let i = 0; i < 4; i++) await press(btn(MOVE), `틀림 ${i}`);
  btn(MOVE).click();
  await until(() => st2.made('battle-slap-pop') === 1, '짝');
  B.abortBattle();
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
  assert.ok(!st2.said().some((m) => m.includes('정신이 번쩍')));
  const next = await fight({ answers: [], slaps: { n: 0 } });
  assert.equal($('battle-stage').querySelectorAll('.battle-slap').length, 0);
  await F.finishTo(next);
  // 세어 준 수는 있는데 빼기가 안 되면 — 공짜로 되살아나지 않는다
  const o = await fight({ answers: [], slaps: { n: 1, stuck: true } });
  const r = await F.finishTo(o);
  assert.deepEqual([r.outcome, r.turns, 'slap' in r], ['lose', 5, false]);
  assert.equal(o.made('battle-slap'), 0);
  // 빼기가 저장을 기다리는 동안(Promise)이어도 · 저장이 깨져도 멈추지 않는다
  for (const [use, hp] of [[async () => true, 60], [async () => { throw new Error('저장'); }, 0]]) {
    await fight({ answers: [], slaps: { n: 1, use } });
    for (let i = 0; i < 5; i++) await press(btn(MOVE), `틀림 ${i}`);
    assert.equal(myHp(), hp);
    assert.equal(ended(), hp === 0);
    B.abortBattle();
  }
}));

test('④ 여는 네 곳 — 영어·수학·국어·논술은 가방에서 · ⚙ 연습은 한 번 보여 줌(안 줄어듦) · 상점 ⚔️ 칸', () => {
  for (const f of ['js/player.js', 'js/math.js', 'js/korbattleview.js']) {
    const t = src(f);
    assert.ok(t.includes("    slapCount: () => inventory()[MOM_HAND.id] || 0, // ✋ 엄마 손바닥 (v495)\n    useSlap: () => useItem(MOM_HAND.id),"), f); // 저장된 가방에서 (Codex 385차)
    assert.match(t, /import \{[^}]*\buseItem\b[^}]*\} from '\.\/xp\.js'/, f);
    assert.match(t, /import \{[^}]*MOM_HAND[^}]*\} from '\.\/items\.js'/, f);
  }
  assert.ok(src('js/player.js').includes('slapCount: () => 1, useSlap: () => true,'));
  assert.match(src('js/shop.js'), /✋ 엄마 손바닥 — 배틀에서 내 포켓몬 HP가 0이 되면 저절로 .* \[MOM_HAND\], boughtId\)/);
});

test('④ 그림 미리 받기 · 손이 등에 닿는 때가 CSS와 같음 · 움직임 줄이기 · 📤 줄과 읽는 법', () => {
  assert.ok(src('sw.js').includes(`'./${B.SLAP_IMG}'`));
  assert.ok(statSync(new URL(`../${B.SLAP_IMG}`, import.meta.url)).size < 60000);
  const hit = Number(src('js/battle.js').match(/const SLAP_HIT = (\d+);/)[1]);
  const css = src('css/style.css');
  const sec = Number(css.match(/animation: battle-slap-in ([\d.]+)s/)[1]);
  const at = css.slice(css.indexOf('@keyframes battle-slap-in'), css.indexOf('.battle-slap-pop {')).match(/(\d+)% \{ transform: translateX\(0\)/);
  assert.equal(Math.round(sec * 1000 * (Number(at[1]) / 100)), hit);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\n  \.battle-slap-hand, \.battle-slap-pop, \.battle-fig\.slapped \{ animation: none; \}/);
  assert.match(css, /\.battle-slap \{[^}]*overflow: hidden;[^}]*pointer-events: none;/);
  assert.ok(Z.BATTLE_DAILY.includes('battleSlap'));
  assert.equal(Z.battleDayLine({ battleEnds: 2, battleWins: 1, battleSlap: 1 }), '⚔️ 배틀 끝까지 2판(이김 1) · ✋ 1');
  assert.equal(Z.battleDayLine({ battleEnds: 2, battleWins: 1, battlePal: 1, battleSlap: 2 }), '⚔️ 배틀 끝까지 2판(이김 1) · 📣 1 · ✋ 2');
  assert.equal('battleSlap' in Z.battleDayDelta({ outcome: 'lose', rightTurns: 0 }), false);
  assert.ok(src('js/upload.js').includes('✋ = 엄마 손바닥이 나와 다시 일어난 판(v495)'));
});
