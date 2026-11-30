// ⚔️ 「다 틀려도 이김」 막기 (11-30 아버님 「추천대로」 · 💠·🍲·Z 「맞힌 턴에만」 다음) — node --test tests/nohitwin.test.js
//   ① 📣 동료 「함께 공격」은 맞힌 턴에만 — v324부터 틀린 턴에도 🔁15·😶5 × 레벨로 함께 때렸다 · 대신 맞아 주기·이미 산 📣는 그대로
//   ② 💪 한 번은 맞혀야 이김 — ①만으로는 안 막혔다: 동료가 HP 100만큼 대신 맞아 주거나 ⚗️ 큰 물약(+100)으로 HP만 벌면
//      틀린 턴 확실한 기술 🔁15 × 7턴 = 105로 8턴째에 이겼다(시뮬 24/24) → 맞힌 턴이 없으면 상대가 HP 1로 버티고 8턴 끝 HP 비교도 진다
//   배틀을 가짜 화면으로 **실제로** 돌린다(소스 글자 시험만으로는 되살아나도 모른다 — fridgedrop443 전례)
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { appended, fastTimers, realTimers, makeBattle } from './fakebattle.js'; // ★ battle.js보다 먼저 — 가짜 화면

void fakeIdb;

const B = await import('../js/battle.js');
const xp = await import('../js/xp.js');
const { $, fight, btn, enemyHp, myHp, palHp, ended, press, finishTo } = makeBattle({ B, xp });
const FIRE = { id: 4, ko: '파이리' };
const BIG = { id: 'potion_big', n: 1 };
const FAIL = { method: 'speech', passed: false, transcript: 'uh' };
const last = (st) => st.done[st.done.length - 1];

// ───────────────────── 순수 규칙 ─────────────────────

test('💪 순수 규칙: 맞힌 턴이 없으면 상대는 HP 1에서 멈춤 · 8턴 끝 HP 비교도 짐 · 한 번이라도 맞히면 그대로', () => {
  assert.equal(B.enemyFloor(0), 1);
  assert.equal(B.enemyFloor(1), 0);
  assert.equal(B.enemyFloor(5), 0);
  assert.equal(B.timeUpOutcome(50, 40, 1), 'win');
  assert.equal(B.timeUpOutcome(40, 40, 1), 'win', '같으면 내 승(전과 같음)');
  assert.equal(B.timeUpOutcome(39, 40, 1), 'lose');
  assert.equal(B.timeUpOutcome(100, 1, 0), 'lose', '맞힌 턴 없음 — HP가 많아도 짐');
  assert.equal(B.timeUpOutcome(100, 100, 0), 'lose');
  for (const tier of ['fail', 'none']) assert.equal(B.palDamage(tier, 50), 0, tier);
  assert.ok(B.palDamage('pass', 1) > 0 && B.palDamage('star', 1) > B.palDamage('pass', 1));
});

test('💪 거는 자리를 전부 — 8턴 끝 네 곳(동료 부르기·문제·말하기·물약 턴)이 timeUpOutcome · 상대 HP는 hitEnemy 한 곳에서만 깎는다', () => {
  const b = readFileSync(new URL('../js/battle.js', import.meta.url), 'utf8');
  assert.equal(b.split('if (ui.turn >= BATTLE.maxTurns) { endFight(timeUpOutcome(ui.myHp, ui.enemyHp, ui.rightTurns)); return; }').length - 1, 4);
  assert.equal(b.split('BATTLE.maxTurns)').length - 1, 4, '다른 8턴 끝 판정 없음');
  assert.ok(!b.includes("ui.myHp >= ui.enemyHp ? 'win'") && !b.includes("ui.enemyHp <= ui.myHp ? 'win'"), '옛 HP 비교 없음');
  assert.equal(b.split('ui.enemyHp = ').length - 1, 2, '상대 HP를 쓰는 곳 = startFight 처음 값 + hitEnemy');
  assert.equal(b.split('hitEnemy(dmg);').length - 1, 3, '문제·말하기·📣 동료 (정의 줄 `hitEnemy(dmg) {`는 빼고)');
});

// ───────────────────── ① 📣 함께 공격 ─────────────────────

test('⚔️ 📣 틀린 턴엔 동료가 때리지 않고 까닭 한 줄 · 맞힌 턴엔 함께 22 · 대신 맞아 주기는 그대로 (문제 풀기)', async () => {
  await xp.initProfile();
  fastTimers(); // 상대 Lv1 · 공격 늘 20
  try {
    const st = await fight({ answers: [false, false, false, false, false, true], pals: [FIRE] });
    for (let i = 0; i < 4; i++) await press(btn('전광석화'), `틀림 ${i + 1}`);
    assert.deepEqual([myHp(), enemyHp()], [20, 40], '🔁 15 × 4 · 상대 20 × 4');
    await press(btn('동료 부르기'), '📣');
    assert.ok(st.said().includes('📣 "도와줘!" — 파이리가 달려왔어요! 이제 파이리가 대신 맞고, 맞히면 함께 공격해요'), st.said().slice(-3).join(' | '));
    assert.equal(palHp(), 80, '상대 공격은 동료가 대신');
    await press(btn('전광석화'), '틀림(동료가 섬)');
    assert.equal(enemyHp(), 25, '내 🔁 15만 — 동료 0 (v324엔 15 더해 10)');
    assert.deepEqual([myHp(), palHp()], [20, 60], '대신 맞아 주기는 그대로');
    assert.ok(st.said().includes('📣 파이리는 맞히면 함께 공격해요'), st.said().slice(-3).join(' | '));
    assert.ok(!st.said().some((m) => m.startsWith('📣 파이리도 함께!')), '틀린 턴에 함께 공격 글 없음');
    await press(btn('전광석화'), '맞힘(동료가 섬)');
    assert.ok(st.said().includes('📣 파이리도 함께! 🔥 불꽃세례 데미지 22'), st.said().slice(-3).join(' | '));
    assert.ok(ended());
    $('battle-continue').click();
    assert.equal(last(st).outcome, 'win', '🎯 22 → 3 · 동료 22 → 이김');
    assert.deepEqual(last(st).pal, { id: 4, ko: '파이리' });
  } finally { realTimers(); }
});

test('⚔️ 📣 영어 따라 말하기도 — 🔁·😶 턴엔 동료 0 · 글은 「잘 말하면」', async () => {
  await xp.initProfile();
  fastTimers();
  try {
    const quiet = { method: 'speech', passed: false, transcript: '', spokenMs: 0 };
    const st = await fight({ speaks: [FAIL, FAIL, FAIL, FAIL, quiet], pals: [FIRE] });
    for (let i = 0; i < 4; i++) await press(btn('전광석화'), `🔁 ${i + 1}`);
    await press(btn('동료 부르기'), '📣');
    assert.ok(st.said().includes('📣 "도와줘!" — 파이리가 달려왔어요! 이제 파이리가 대신 맞고, 잘 말하면 함께 공격해요'));
    await press(btn('전광석화'), '😶 말소리 없음');
    assert.equal(enemyHp(), 35, '내 😶 5만 — 동료 0 (v324엔 5 더해 30)');
    assert.ok(st.said().includes('📣 파이리는 잘 말하면 함께 공격해요'));
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 📣 동료를 안 불렀으면 틀린 턴에도 까닭 글 없음', async () => {
  await xp.initProfile();
  fastTimers();
  try {
    const st = await fight({ answers: [], pals: [FIRE] });
    const r = await finishTo(st, '전광석화'); // 다 틀림 · 동료 안 부름
    assert.equal(r.pal, null);
    assert.ok(!st.said().some((m) => m.includes('함께 공격해요')), '안 부른 배틀엔 까닭 글 없음');
    assert.equal(r.outcome, 'lose');
    assert.ok(st.said().includes('😢 졌어요…'), '내 HP가 0이 되어 진 판엔 「한 번은 맞혀야」 글 없음');
  } finally { realTimers(); }
});

// ───────────────────── ② 💪 한 번은 맞혀야 이김 ─────────────────────

test('⚔️ 💪 다 틀림 + 📣 — 상대가 HP 1로 버팀(실제로 깎은 9만) · 8턴 끝 짐 · 진 글에 까닭 (전엔 8턴째 105로 이김)', async () => {
  await xp.initProfile();
  fastTimers();
  try {
    const st = await fight({ answers: [], pals: [FIRE] });
    for (let i = 0; i < 4; i++) await press(btn('전광석화'), `틀림 ${i + 1}`);
    await press(btn('동료 부르기'), '📣');
    await press(btn('전광석화'), '6턴');
    let from = appended.length;
    const dmgs = () => appended.slice(from).filter((e) => e.className === 'battle-dmg').map((e) => e.textContent);
    await press(btn('전광석화'), '7턴');
    assert.equal(enemyHp(), 10);
    assert.deepEqual(dmgs(), ['-15', '-20'], '상대에게 15 · 동료가 20 맞음');
    from = appended.length;
    await press(btn('전광석화'), '8턴 — 15면 쓰러질 공격');
    assert.deepEqual(dmgs(), ['-9', '-20'], '버텼으면 실제로 깎은 9만 보인다');
    assert.ok(ended());
    assert.equal(enemyHp(), 1, '맞힌 턴이 없어 HP 1에서 멈춤');
    assert.ok(st.said().includes('💪 구구가 버텼어요! 한 번은 맞혀야 이길 수 있어요'), st.said().slice(-4).join(' | '));
    assert.ok(st.said().includes('😢 졌어요… 한 번은 맞혀야 이길 수 있어요'), st.said().slice(-2).join(' | '));
    assert.ok(myHp() > enemyHp(), '내 HP가 많아도');
    $('battle-continue').click();
    assert.equal(last(st).outcome, 'lose');
    assert.equal(last(st).rightTurns, 0);
  } finally { realTimers(); }
});

test('⚔️ 💪 다 틀림 + ⚗️ 큰 물약 — 영어도 같은 규칙 · 글은 「잘 말해야」', async () => {
  await xp.initProfile();
  fastTimers();
  try {
    const st = await fight({ speaks: [], potions: [BIG] });
    for (let i = 0; i < 4; i++) await press(btn('전광석화'), `🔁 ${i + 1}`);
    await press(btn('큰 물약 +100'), '⚗️');
    assert.equal(myHp(), 80);
    for (let i = 0; i < 3; i++) await press(btn('전광석화'), `🔁 ${i + 6}`);
    assert.ok(ended());
    assert.equal(enemyHp(), 1);
    assert.ok(st.said().includes('💪 구구가 버텼어요! 한 번은 잘 말해야 이길 수 있어요'));
    assert.ok(st.said().includes('😢 졌어요… 한 번은 잘 말해야 이길 수 있어요'));
    $('battle-continue').click();
    assert.equal(last(st).outcome, 'lose');
  } finally { realTimers(); }
});

test('⚔️ 💪 한 번 맞히면 지금과 같다 — 마지막 틀린 턴 🔁15로도 쓰러뜨림 · 버팀 글 없음 · 진 글에 까닭 없음', async () => {
  await xp.initProfile();
  fastTimers();
  try {
    let st = await fight({ answers: [true], potions: [BIG] });
    await press(btn('전광석화'), '🎯 22');
    for (let i = 0; i < 3; i++) await press(btn('전광석화'), `틀림 ${i + 2}`);
    await press(btn('큰 물약 +100'), '⚗️');
    for (let i = 0; i < 3; i++) await press(btn('전광석화'), `틀림 ${i + 6}`);
    $('battle-continue').click();
    assert.equal(last(st).outcome, 'win', '22 + 15 × 6 = 112');
    assert.equal(last(st).rightTurns, 1);
    assert.ok(!st.said().some((m) => m.includes('버텼어요')));
    // 맞힌 턴이 있고 HP에서 져서 진 판(쓰러짐) — 까닭 글 없음
    st = await fight({ answers: [true] });
    const r = await finishTo(st, '전광석화');
    assert.equal(r.outcome, 'lose');
    assert.ok(st.said().includes('😢 졌어요…'), st.said().slice(-2).join(' | '));
  } finally { realTimers(); }
});

test('⚔️ 💪 8턴째가 📣 부르기 턴 — 정답 0번이면 HP가 많아도 짐 · 정답 1번이면 HP 비교로 이김 (Codex 264차 P3)', async () => {
  await xp.initProfile();
  fastTimers();
  Math.random = () => 0; // 상대 Lv1 · 공격 늘 15
  try {
    for (const first of [false, true]) {
      const st = await fight({ answers: [first], pals: [FIRE], potions: [{ id: 'potion', n: 1 }] });
      for (let i = 0; i < 3; i++) await press(btn('전광석화'), `${i + 1}턴`);
      await press(btn('물약 +30'), '4턴 🧪');
      for (let i = 0; i < 3; i++) await press(btn('전광석화'), `${i + 5}턴`);
      assert.deepEqual([myHp(), enemyHp()], first ? [25, 3] : [25, 10]);
      await press(btn('동료 부르기'), '8턴 📣');
      assert.ok(ended());
      $('battle-continue').click();
      assert.equal(last(st).outcome, first ? 'win' : 'lose', first ? '맞힌 턴 1 · 25 ≥ 3' : '맞힌 턴 0 · 25 > 10이어도 짐');
      assert.equal(st.said().includes('😢 졌어요… 한 번은 맞혀야 이길 수 있어요'), !first);
    }
  } finally { realTimers(); }
});

test('⚔️ 💪 맞힌 턴이 있는데 8턴 끝 HP가 모자라 진 판 — 까닭 글 없이 「😢 졌어요…」만 (변이 「까닭이 맞힌 턴을 안 봄」)', async () => {
  await xp.initProfile();
  fastTimers();
  Math.random = () => 0; // 상대 공격 늘 15
  try {
    const st = await fight({ answers: [true], pals: [FIRE] });
    await press(btn('전광석화'), '🎯 22');
    for (let i = 0; i < 4; i++) await press(btn('백만볼트'), `🔁 8 · ${i + 2}턴`);
    await press(btn('동료 부르기'), '6턴 📣');
    for (let i = 0; i < 2; i++) await press(btn('백만볼트'), `🔁 8 · ${i + 7}턴`);
    assert.ok(ended());
    assert.deepEqual([myHp(), enemyHp()], [25, 30]);
    $('battle-continue').click();
    assert.equal(last(st).outcome, 'lose');
    assert.equal(last(st).rightTurns, 1);
    assert.ok(st.said().includes('😢 졌어요…'));
    assert.ok(!st.said().some((m) => m.includes('한 번은')), '맞힌 턴이 있으면 「한 번은 맞혀야」 글 없음');
  } finally { realTimers(); }
});

test('⚔️ 💪 8턴째가 ⚗️ 물약 턴 — 정답 0번이면 HP 100이어도 짐 · 정답 1번이면 이김 (Codex 264차 P3)', async () => {
  await xp.initProfile();
  fastTimers();
  Math.random = () => 0;
  try {
    for (const first of [false, true]) {
      const st = await fight({ answers: [first], pals: [FIRE], potions: [{ ...BIG }] });
      for (let i = 0; i < 5; i++) await press(btn('전광석화'), `${i + 1}턴`);
      await press(btn('동료 부르기'), '6턴 📣');
      await press(btn('전광석화'), '7턴');
      assert.deepEqual([myHp(), enemyHp()], first ? [25, 3] : [25, 10]);
      await press(btn('큰 물약 +100'), '8턴 ⚗️');
      assert.ok(ended());
      assert.equal(myHp(), 100, '동료가 대신 맞아 물약 뒤 그대로');
      $('battle-continue').click();
      assert.equal(last(st).outcome, first ? 'win' : 'lose');
    }
  } finally { realTimers(); }
});

test('⚔️ 💪 시드 여럿: 확실한 기술만 누르고 다 틀리면 📣·⚗️·둘 다 모두 0승 (전엔 📣·⚗️ 24/24) · 문제·영어', async () => {
  await xp.initProfile();
  fastTimers();
  try {
    const lcg = (seed) => { let s = seed; return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); };
    const once = async ({ seed, lv, pal, pot, speak }) => {
      Math.random = lcg(seed); // 상대 레벨·공격
      const st = await fight({ lv, answers: [], speaks: speak ? [] : null, pals: pal ? [{ ...FIRE, lv }] : [], potions: pot ? [{ ...BIG }] : [] });
      while (!ended()) {
        const pb = btn('동료 부르기');
        if (pb && !pb.disabled) { await press(pb, '📣'); continue; }
        const pt = btn('큰 물약 +100');
        if (pt && !pt.disabled && myHp() <= 30) { await press(pt, '⚗️'); continue; }
        await press(btn('전광석화'), '틀림');
      }
      $('battle-continue').click();
      return last(st).outcome === 'win';
    };
    const N = Number(process.env.NOHIT_SEEDS) || 6; // 판 하나가 수백 ms — 넓게 보려면 NOHIT_SEEDS=24
    for (const c of [{ pal: true }, { pot: true }, { pal: true, pot: true }, { pal: true, speak: true }, { pal: true, lv: 50 }]) {
      let w = 0;
      for (let i = 0; i < N; i++) if (await once({ seed: 101 + i * 7, lv: 1, ...c })) w++;
      assert.equal(w, 0, JSON.stringify(c));
    }
  } finally { realTimers(); }
});
