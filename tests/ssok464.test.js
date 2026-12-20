// 🌀 쏙쏙 보스 단계 🏅 → 🥈 → 🥇 + 🛸 노림탄 (v464 · 2026-12-20 아버님 「추천대로」 + 「하늘로 날아올라서 공격만 하니까 보스가 아래쪽만 공격 — 금방 깨더만」)
//  · 그 땅에서 보스를 이기면 다음 판부터 한 단계(진행 값 2 🏅 → 은 보스 · 3 🥈 → 금 보스 · 이기면 3 🥈 · 4 🥇) · 지면 그대로
//  · 은: 체력 ×1.5 · 40초 · 0.85초마다 · 빠르기 32 · 💢 뒤 0.7초 · 둥실 떠 있으면 못 빨아들이는 차례에 그 높이로 🛸
//  · 금: 체력 ×2 · 45초 · 0.75초 · 36 · 💢 뒤 0.65초 · 둥실 떠 있으면 모든 차례에 🛸(더 빠르게)
//  · 📤 보스 싸움 한 줄(땅 · 단계 · 끝 · 싸운 초 · 남은 ❤️)
// node --test tests/ssok464.test.js
import { fakeIdb } from './fakeidb.js'; // ★ db.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ssokStart, ssokStage, ssokTick, ssokLeft, ssokLeftUp, ssokRight, ssokRightUp, ssokShift, runSsok, ssokBossOf, ssokAimY,
  BOSS, BOSS_TIERS, AIM, ANGRY, SSOK_KINDS, PUFF_AFTER_MS,
} from '../js/gamessok.js';
import {
  SSOK_TOP, SSOK_TIER_MAX, SSOK_TIERS, SSOK_WORLDS, SSOK_DAILY, SSOK_DAY_LISTS, ssokTier, ssokWinV, ssokProgress, ssokLandRule, ssokEndLine,
  ssokBoutKey, ssokDayDelta, ssokDayLine, SSOK_MARK,
} from '../js/ssokworld.js';
import { GROUND, ME, ADV_H } from '../js/gameadv.js';
import { emptyDaily, mergeDailyDelta } from '../js/db.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
function play(s, ms, policy = null) {
  const evs = [];
  const end = s.last + ms;
  while (!s.done && s.last < end) {
    const t = s.last + 16;
    if (policy) policy(s, t);
    evs.push(ssokTick(s, t));
  }
  return evs;
}
const all = (evs, k) => evs.flatMap((e) => (Array.isArray(e[k]) ? e[k] : e[k] ? [e[k]] : []));
/** 싸움터 바로 앞에 세운다 — 길의 것은 치운다 · freed = 구한 친구 · ability = 들고 들어갈 능력 */
const toArena = (seed, world = 'grass', tier = 1, freed = [], ability = null) => {
  const s = ssokStart(0, seeded(seed), ['row'], world, tier);
  s.mechas = []; s.drones = []; s.volts = []; s.fruits = []; s.blocks = []; s.cages = []; s.flames = [];
  s.freed = [...freed];
  s.ability = ability;
  s.x = s.stage.arenaX + ME.screen - 2;
  play(s, 300);
  assert.ok(s.boss);
  return s;
};
/** 다음 굴림을 정한다 — seq 차례 · 지금 바로 */
const throwNext = (s, seq) => { s.boss.seq = seq; s.boss.odd = 0; s.boss.nextAt = s.last; };
/** 둥실 떠 있게 — 꾹 누른 채(held) 공중 · 그 높이에 붙잡아 둔다(시험 걸음마다 y를 되돌림) */
const hoverAt = (s, y) => { s.onGround = false; s.puffed = true; s.held = true; s.y = y; s.vy = 0; };
const fire = (x, t) => { if (x.sucking) ssokRightUp(x); else ssokRight(x, t); };
const starHand = (x, t) => {
  if (x.mouth) { if (x.sucking) ssokRightUp(x, t); else ssokRight(x, t); return; }
  if (!x.sucking) ssokRight(x, t);
};

// ───────────────────── 수치 · 단계 ─────────────────────
test('🔢 v464 단계 수치: 동 = v450 보스 그대로(tier 칸 없음) · 은 체력 ×1.5 · 40초 · 0.85초 · 32 · 💢 0.7초 · 🛸 못 빨아들이는 차례 · 금 ×2 · 45초 · 0.75초 · 36 · 0.65초 · 🛸 모든 차례 · 모르는 단계는 동', () => {
  assert.deepEqual(BOSS_TIERS, {
    2: { hpMul: 1.5, ms: 40000, every: 850, roll: 32, angryEvery: 700, aim: true, aimAll: false, aimV: 30 },
    3: { hpMul: 2, ms: 45000, every: 750, roll: 36, angryEvery: 650, aim: true, aimAll: true, aimV: 34 },
  });
  assert.deepEqual(AIM, { warn: 500, floor: 12 });
  assert.deepEqual(SSOK_KINDS.aim, { w: 8, h: 5, pts: 0 });
  assert.deepEqual(ssokBossOf('grass'), { ...BOSS, sup: [] }, '동 = v450 풀밭 보스');
  assert.deepEqual(ssokBossOf('fire', 1), { ...BOSS, hp: 24, sup: ['water', 'rock'] });
  for (const bad of [0, 4, '2', 2.5, null, undefined, -1]) assert.deepEqual(ssokBossOf('sea', bad), { ...BOSS, sup: ['elec'] }, `모르는 단계 ${bad}`);
  const hp = (w, t) => ssokBossOf(w, t).hp;
  assert.deepEqual([hp('grass', 2), hp('sea', 2), hp('fire', 2), hp('grass', 3), hp('sea', 3), hp('fire', 3)], [30, 30, 36, 40, 40, 48]);
  const g2 = ssokBossOf('grass', 2);
  assert.deepEqual([g2.ms, g2.every, g2.roll, g2.angryEvery, g2.aim, g2.aimAll, g2.aimV, g2.win, g2.tier, g2.hearts], [40000, 850, 32, 700, true, false, 30, 30, 2, 3]);
  const f3 = ssokBossOf('fire', 3);
  assert.deepEqual([f3.ms, f3.every, f3.roll, f3.angryEvery, f3.aimAll, f3.aimV, f3.win, f3.tier, f3.sup], [45000, 750, 36, 650, true, 34, 40, 3, ['water', 'rock']]);
  assert.ok(!('hpMul' in g2), '곱하는 값은 보스 수치에 안 남긴다');
  assert.deepEqual(ssokStage(seeded(1), null, 'sea', 2).boss, ssokBossOf('sea', 2));
  assert.equal(SSOK_TIER_MAX, 3);
  assert.equal(SSOK_TOP, 4);
  assert.deepEqual(Object.values(SSOK_TIERS).map((x) => x.medal), ['🏅', '🥈', '🥇']);
});

test('🪜 단계 고르기 · 진행: 0·1 → 동 · 🏅 → 은 · 🥈·🥇 → 금 · 이기면 그 단계 메달 · 늘기만 · 끝은 4 · 지면 그대로', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 9, -1, 1.5, '2', null].map(ssokTier), [1, 1, 2, 3, 3, 3, 1, 1, 1, 1]);
  assert.deepEqual([1, 2, 3, 0, 4, '2', null].map(ssokWinV), [2, 3, 4, 2, 2, 2, 2]);
  assert.deepEqual(ssokProgress({ ssokgrass: 4, ssoksea: 3, ssokfire: 9 }), { grass: 4, sea: 3, fire: 4 });
  // 🏅(2)인 땅 — 은 보스를 이기면 3 · 그다음 금 보스를 이기면 4 · 금을 또 이겨도 4
  let r = ssokLandRule({ [SSOK_MARK]: 1, ssokgrass: 2, ssoksea: 1 }, { id: 'grass', v: ssokWinV(ssokTier(2)) });
  assert.deepEqual([r.changed, r.best.ssokgrass, r.land.prev, r.land.now, r.land.opened], [true, 3, 2, 3, null]);
  r = ssokLandRule(r.best, { id: 'grass', v: ssokWinV(ssokTier(3)) });
  assert.deepEqual([r.best.ssokgrass, r.land.now], [4, 4]);
  r = ssokLandRule(r.best, { id: 'grass', v: ssokWinV(ssokTier(4)) });
  assert.deepEqual([r.changed, r.best.ssokgrass], [false, 4], '금은 끝 단계');
  // 지면(끝까지 = 1) 그대로 · 낮은 값은 안 내린다
  r = ssokLandRule({ [SSOK_MARK]: 1, ssoksea: 3 }, { id: 'sea', v: 1 });
  assert.deepEqual([r.changed, r.best.ssoksea, r.land.now], [false, 3, 3]);
  r = ssokLandRule({ [SSOK_MARK]: 1, ssoksea: 3 }, { id: 'sea', v: 2 });
  assert.deepEqual([r.changed, r.best.ssoksea], [false, 3]);
  // 옛 판 앱(v463까지)의 꼴 — 3·4를 2보다 크다고 그대로 둔다(늘기만 · 병합 큰 쪽)
  const oldLand = (best, land) => (land.v > (best[`ssok${land.id}`] || 0) ? land.v : best[`ssok${land.id}`]);
  assert.equal(oldLand({ ssokgrass: 4 }, { id: 'grass', v: 2 }), 4);
});

test('🏁 끝 줄: 🥈 은 · 🥇 금 보스를 이기면 그 메달 · 진 판엔 없음 · 단계를 안 넘기면 🏅(v463 꼴) · 셈 글 없음', () => {
  assert.equal(ssokEndLine('sea', true), '🌊 바다 🏅!');
  assert.equal(ssokEndLine('sea', true, null, 2), '🌊 바다 🥈!');
  assert.equal(ssokEndLine('fire', true, null, 3), '🌋 화산 🥇!');
  assert.equal(ssokEndLine('grass', true, 'sea', 2), '🌿 풀밭 🥈! · 🌊 바다가 열렸어요!');
  assert.equal(ssokEndLine('fire', false, null, 3), '');
  assert.equal(ssokEndLine('sea', true, null, 9), '🌊 바다 🏅!', '모르는 단계는 동');
  for (const w of SSOK_WORLDS) for (const tier of [1, 2, 3]) for (const win of [true, false]) assert.ok(!/\d|남은|몇 번|다음은|\//.test(ssokEndLine(w.id, win, 'sea', tier)), '아이 화면에 셈 글 금지');
});

test('📤 보스 싸움 한 줄: 열쇠 꼴 · 깨진 값은 그 줄만 뺌 · 두 판 합침(판 시작 시각이 달라 둘) · 판 시작 차례 · 맞아서 도망은 ❤️ 생략 · 열둘 넘으면 「외 N판」 · 읽는 법', () => {
  assert.deepEqual(SSOK_DAY_LISTS, ['ssokLands', 'ssokMedals', 'ssokBouts']);
  assert.equal(ssokBoutKey('sea', 1766000000123.7, { tier: 2, res: 'w', sec: 23.6, hearts: 2, max: 3 }), 'sea@1766000000123:2w:24:2:3');
  for (const [id, t0, b] of [
    ['moon', 1, { tier: 2, res: 'w', sec: 1, hearts: 1, max: 3 }],
    ['sea', 0, { tier: 2, res: 'w', sec: 1, hearts: 1, max: 3 }],
    ['sea', NaN, { tier: 2, res: 'w', sec: 1, hearts: 1, max: 3 }],
    ['sea', 5, { tier: 4, res: 'w', sec: 1, hearts: 1, max: 3 }],
    ['sea', 5, { tier: 2, res: 'x', sec: 1, hearts: 1, max: 3 }],
    ['sea', 5, { tier: 2, res: 'w', sec: 1000, hearts: 1, max: 3 }],
    ['sea', 5, { tier: 2, res: 'w', sec: 1, hearts: 4, max: 3 }],
    ['sea', 5, { tier: 2, res: 'toString', sec: 1, hearts: 1, max: 3 }],
    ['sea', 5, null],
  ]) assert.equal(ssokBoutKey(id, t0, b), null, JSON.stringify([id, t0, b]));
  // 하루 칸 — 끝까지 한 판 · 이긴 판(어느 단계든) · 보스 싸움 줄
  assert.deepEqual(ssokDayDelta({ id: 'sea', v: 3 }, 100, { tier: 2, res: 'w', sec: 24, hearts: 3, max: 3 }), { ssokPlays: 1, ssokLands: ['sea'], ssokWins: 1, ssokMedals: ['sea'], ssokBouts: ['sea@100:2w:24:3:3'] });
  assert.deepEqual(ssokDayDelta({ id: 'fire', v: 4 }), { ssokPlays: 1, ssokLands: ['fire'], ssokWins: 1, ssokMedals: ['fire'] }, '보스 줄 없이도(옛 부름)');
  assert.deepEqual(ssokDayDelta({ id: 'sea', v: 1 }, 100, { tier: 9 }), { ssokPlays: 1, ssokLands: ['sea'] }, '깨진 보스 줄은 그 줄만 뺀다');
  for (const bad of [{ id: 'sea', v: 5 }, { id: 'sea', v: 0 }, { id: 'sea', v: '3' }]) assert.equal(ssokDayDelta(bad), null);
  const D = '2026-12-20';
  let d = emptyDaily(D);
  d = mergeDailyDelta(d, D, ssokDayDelta({ id: 'grass', v: 1 }, 300, { tier: 2, res: 'k', sec: 18, hearts: 0, max: 3 }));
  d = mergeDailyDelta(d, D, ssokDayDelta({ id: 'sea', v: 3 }, 200, { tier: 2, res: 'w', sec: 24, hearts: 3, max: 3 }));
  d = mergeDailyDelta(d, D, ssokDayDelta({ id: 'fire', v: 1 }, 400, { tier: 3, res: 'f', sec: 45, hearts: 1, max: 3 }));
  assert.equal(ssokDayLine(d), '🌀 쏙쏙 3판(🏅 1) · 다녀온 땅 🌿🌊🌋 · 🏅 🌊 · 보스 싸움 🌊 은 이김 24초 ❤️3/3, 🌿 은 맞아서 도망 18초, 🌋 금 시간 끝 45초 ❤️1/3');
  assert.equal(ssokDayLine({ ssokPlays: 1, ssokBouts: ['sea@5:2w:24:3:3', 'bad', 7, 'moon@6:2w:1:1:3', 'sea@7:2w:1:4:3', 'sea@08:2w:1:1:3'] }), '🌀 쏙쏙 1판(🏅 0) · 보스 싸움 🌊 은 이김 24초 ❤️3/3', '깨진 줄은 뺀다');
  assert.equal(ssokDayLine({ ssokPlays: 2, ssokLands: ['sea'] }), '🌀 쏙쏙 2판(🏅 0) · 다녀온 땅 🌊', '옛 날(보스 줄 없음)은 v463 꼴 그대로');
  const many = Array.from({ length: 14 }, (_, i) => `grass@${i + 1}:1w:${10 + i}:3:3`);
  const line = ssokDayLine({ ssokPlays: 14, ssokWins: 14, ssokBouts: many });
  assert.ok(line.endsWith(' 외 2판') && (line.match(/동 이김/g) || []).length === 12 && line.includes('🌿 동 이김 10초') && !line.includes('24초'), line);
  assert.ok(read('js/upload.js').includes('(v464) 보스 단계 = 그 땅 보스를 이길 때마다 다음 판 보스가 한 단계'), '읽는 법');
  assert.deepEqual(SSOK_DAILY, ['ssokPlays', 'ssokWins']);
});

// ───────────────────── 엔진 ─────────────────────
test('🛣️ 길은 단계와 상관없이 같다: 세 땅 × 씨앗 40 — 조각·열매·메카·우리·구덩이·싸움터 자리 모두 같고 보스 수치만 다르다', () => {
  for (const w of SSOK_WORLDS) {
    for (let seed = 1; seed <= 40; seed++) {
      const strip = (st) => JSON.stringify({ ...st, boss: null });
      const a = ssokStage(seeded(seed), null, w.id, 1);
      for (const tier of [2, 3]) assert.equal(strip(ssokStage(seeded(seed), null, w.id, tier)), strip(a), `${w.id} ${seed} 단계 ${tier}`);
    }
  }
});

test('🛸 노림탄 (엔진): 은 — 둥실 떠 있으면 못 빨아들이는 차례에 그 높이를 노리고 0.5초 뒤 그 높이로(빠르기 30) · 볼트 차례·땅·톡 폴짝은 그대로 · 동은 안 노림 · 금은 모든 차례 · 땅 위 12칸 아래로는 안 내림', () => {
  // 은 · 둥실 · 못 빨아들이는 차례(1)
  let s = toArena(5, 'grass', 2);
  s.boss.nextAt = 1e12;
  hoverAt(s, GROUND + 26);
  throwNext(s, 1);
  let ev = ssokTick(s, s.last + 16);
  assert.equal(ev.aimLock.length, 1);
  assert.equal(ev.thrown.length, 0, '굴리는 대신 노린다');
  const lock = ev.aimLock[0];
  assert.ok(Math.abs(lock.y - (GROUND + 26 + (ME.h - SSOK_KINDS.aim.h) / 2)) < 1, `노린 높이 ${lock.y}`);
  assert.equal(lock.at, s.boss.aims[0].at);
  s.boss.nextAt = 1e12;
  let evs = play(s, AIM.warn - 40, (x) => hoverAt(x, GROUND + 40));
  assert.equal(all(evs, 'thrown').length, 0, '0.5초 동안은 노리기만');
  evs = play(s, 80, (x) => hoverAt(x, GROUND + 40));
  const shot = all(evs, 'thrown')[0];
  assert.deepEqual([shot.kind, shot.n, shot.y, shot.vx, shot.w, shot.h], ['aim', lock.n, lock.y, -30, 8, 5], '노린 높이 그대로 · 내가 움직였어도');
  assert.equal(s.boss.aims.length, 0);
  // 은 · 둥실이어도 볼트 차례(0)는 볼트
  s = toArena(5, 'grass', 2);
  s.boss.nextAt = 1e12;
  hoverAt(s, GROUND + 26);
  throwNext(s, 0);
  ev = ssokTick(s, s.last + 16);
  assert.deepEqual([ev.aimLock.length, ev.thrown.map((r) => r.kind)], [0, ['bolt']]);
  // 은 · 땅에 서 있으면 큰 것
  s = toArena(5, 'grass', 2);
  s.boss.nextAt = 1e12;
  throwNext(s, 1);
  ev = ssokTick(s, s.last + 16);
  assert.deepEqual([ev.aimLock.length, ev.thrown.map((r) => r.kind)], [0, ['ball']]);
  // 은 · 톡 폴짝(공중이지만 둥실 아님) — 볼트를 넘는 손은 노리지 않는다
  s = toArena(5, 'grass', 2);
  s.boss.nextAt = 1e12;
  ssokLeft(s, s.last);
  ssokLeftUp(s);
  play(s, 100);
  assert.ok(!s.onGround && !s.puffed);
  throwNext(s, 1);
  ev = ssokTick(s, s.last + 16);
  assert.deepEqual([ev.aimLock.length, ev.thrown.map((r) => r.kind)], [0, ['ball']]);
  // 꾹 누른 채 PUFF_AFTER_MS가 지나면 둥실 → 노린다
  s = toArena(5, 'grass', 2);
  s.boss.nextAt = 1e12;
  ssokLeft(s, s.last);
  play(s, PUFF_AFTER_MS + 60);
  assert.ok(s.puffed && !s.onGround);
  throwNext(s, 1);
  ev = ssokTick(s, s.last + 16);
  assert.equal(ev.aimLock.length, 1);
  // 동 — 둥실이어도 안 노린다(v450 판 그대로)
  s = toArena(5, 'grass', 1);
  s.boss.nextAt = 1e12;
  hoverAt(s, GROUND + 26);
  throwNext(s, 1);
  ev = ssokTick(s, s.last + 16);
  assert.deepEqual([ev.aimLock.length, ev.thrown.map((r) => r.kind)], [0, ['ball']]);
  // 금 — 볼트 차례도 노린다 · 노림탄 빠르기 34
  s = toArena(5, 'sea', 3);
  s.boss.nextAt = 1e12;
  hoverAt(s, GROUND + 30);
  throwNext(s, 0);
  ev = ssokTick(s, s.last + 16);
  assert.equal(ev.aimLock.length, 1);
  s.boss.nextAt = 1e12;
  evs = play(s, AIM.warn + 40, (x) => hoverAt(x, GROUND + 30));
  assert.equal(all(evs, 'thrown')[0].vx, -34);
  // 높이 끝 — 땅 가까이 둥실이면 땅 위 12칸 · 위 끝 안
  const low = toArena(5, 'grass', 2);
  hoverAt(low, GROUND + 1);
  assert.equal(ssokAimY(low), GROUND + AIM.floor);
  hoverAt(low, ADV_H);
  assert.equal(ssokAimY(low), ADV_H - SSOK_KINDS.aim.h - 1);
});

test('🛸 노림탄에 맞음: 서 있는 몸은 가장 낮은 노림탄(땅 위 12칸)도 머리 위로 지나감 · 그 높이에 떠 있으면 「aim」 꽈당 + ❤️ 하나 · ⚡ 고리·🔥·💧 탄으로도 못 부숨(Codex 306 P2) · 🪨 돌은 튕겨 냄 · ⭐ 별은 지나침 · 앱을 내리면 노린 때도 밀림', () => {
  const k = SSOK_KINDS.aim;
  // 서 있음 — 지나감
  let s = toArena(7, 'grass', 2);
  s.boss.nextAt = 1e12;
  s.rollers.push({ n: 9001, kind: 'aim', x: s.x + ME.w + 2, y: GROUND + AIM.floor, w: k.w, h: k.h, vx: -30, pull: false });
  let evs = play(s, 1800); // 내 몸을 지나 싸움터 왼쪽 밖까지(약 43칸)
  assert.deepEqual([s.bumps, s.boss.hearts, all(evs, 'rolledOff').some((r) => r.n === 9001)], [0, 3, true]);
  // 그 높이에 떠 있음 — 맞음
  s = toArena(7, 'grass', 2);
  s.boss.nextAt = 1e12;
  const y = GROUND + 24;
  s.rollers.push({ n: 9002, kind: 'aim', x: s.x + ME.w + 2, y: y + (ME.h - k.h) / 2, w: k.w, h: k.h, vx: -30, pull: false });
  evs = play(s, 400, (x) => hoverAt(x, y));
  assert.deepEqual([s.bumps, s.boss.hearts, all(evs, 'hurt').map((h) => h.kind)], [1, 2, ['aim']]);
  // 🔥 불꽃탄·💧 물줄기도 노림탄을 못 부순다(지나감) — 입 높이 = 노림 높이라 떠서 쏘기만 하면 늘 지워졌다 (Codex 306 P2) · 큰 공은 그대로 부숨
  for (const ab of ['fire', 'water']) {
    s = toArena(7, 'fire', 2, [], ab);
    s.boss.nextAt = 1e12;
    s.rollers.push({ n: 9003, kind: 'aim', x: s.x + 30, y: GROUND + 12, w: k.w, h: k.h, vx: -30, pull: false });
    s.rollers.push({ n: 9013, kind: 'ball', x: s.x + 30, y: GROUND + 12, w: 6, h: 6, vx: -30, pull: false });
    s.shots.push({ n: 9004, kind: ab, x: s.x + 20, y: GROUND + 12, w: 5, h: 4, vx: 55, from: s.x + 20 });
    evs = play(s, 300);
    assert.ok(!all(evs, 'killed').some((x) => x.o.n === 9003) && s.rollers.some((r) => r.n === 9003), `${ab} — 노림탄은 그대로`);
    assert.ok(all(evs, 'killed').some((x) => x.o.n === 9013), `${ab} — 큰 공은 부숨`);
  }
  // ⚡ 몸 둘레 고리도 못 부순다 — 떠서 번개를 누르는 그 순간 코앞에 와 있어도 그대로 맞는다 · 볼트는 그대로 부숨
  s = toArena(7, 'sea', 2, [], 'elec');
  s.boss.nextAt = 1e12;
  const hy = GROUND + 30;
  hoverAt(s, hy);
  s.rollers.push({ n: 9008, kind: 'aim', x: s.x + ME.w + 3, y: ssokAimY(s), w: k.w, h: k.h, vx: -30, pull: false });
  s.rollers.push({ n: 9009, kind: 'bolt', x: s.x + ME.w + 3, y: hy, w: 5, h: 5, vx: -1, pull: false });
  ssokRight(s, s.last);
  evs = play(s, 16, (x) => hoverAt(x, hy));
  assert.ok(evs.some((e) => e.ring), '⚡ 고리');
  assert.ok(!all(evs, 'killed').some((x) => x.o.n === 9008) && all(evs, 'killed').some((x) => x.o.n === 9009), '고리 — 볼트는 부수고 노림탄은 그대로');
  evs = play(s, 400, (x) => hoverAt(x, hy));
  assert.deepEqual([s.bumps, all(evs, 'hurt').map((h) => h.kind)], [1, ['aim']]);
  // 🪨 돌이 된 몸은 그대로 튕겨 낸다(돌인 동안은 안 다침 — 둥실이 아니라 쿵 떨어지는 때)
  s = toArena(7, 'grass', 2, [], 'rock');
  s.boss.nextAt = 1e12;
  s.stoneUntil = s.last + 600;
  s.rollers.push({ n: 9010, kind: 'aim', x: s.x + ME.w - 3, y: GROUND + 2, w: k.w, h: k.h, vx: -30, pull: false });
  evs = play(s, 100);
  assert.ok(all(evs, 'killed').some((x) => x.o.n === 9010 && x.by === 'stone') && s.bumps === 0, '🪨 돌');
  s = toArena(7, 'grass', 2);
  s.boss.nextAt = 1e12;
  s.rollers.push({ n: 9005, kind: 'aim', x: s.x + 30, y: GROUND + 12, w: k.w, h: k.h, vx: -30, pull: false });
  s.shots.push({ n: 9006, kind: 'star', x: s.x + 20, y: GROUND + 12, w: 5, h: 5, vx: 60, from: s.x + 20 });
  evs = play(s, 300);
  assert.ok(!all(evs, 'killed').some((x) => x.o.n === 9005), '⭐는 지나침');
  // 빨아들이지 못한다
  s = toArena(7, 'grass', 2);
  s.boss.nextAt = 1e12;
  s.rollers.push({ n: 9007, kind: 'aim', x: s.x + ME.w + 4, y: GROUND + 2, w: k.w, h: k.h, vx: -1, pull: false });
  ssokRight(s, s.last);
  play(s, 200);
  assert.ok(!s.mouth && s.rollers.find((r) => r.n === 9007 && !r.pull), '🛸는 바람에 안 끌려온다');
  // ssokShift
  s = toArena(7, 'grass', 2);
  s.boss.nextAt = 1e12;
  hoverAt(s, GROUND + 26);
  throwNext(s, 1);
  ssokTick(s, s.last + 16);
  const at = s.boss.aims[0].at;
  ssokShift(s, 5000);
  assert.equal(s.boss.aims[0].at, at + 5000);
});

test('💢 단계마다 화난 뒤 굴리는 사이: 동 0.8초(v450) · 은 0.7초 · 금 0.65초 · 화나기 전은 그 단계 every', () => {
  for (const [tier, calm, angry] of [[1, BOSS.every, ANGRY.every], [2, 850, 700], [3, 750, 650]]) {
    const s = toArena(9, 'grass', tier);
    throwNext(s, 0);
    let at = s.boss.nextAt;
    ssokTick(s, s.last + 16);
    assert.equal(s.boss.nextAt, at + calm, `단계 ${tier} 화나기 전`);
    s.boss.angry = true;
    throwNext(s, 0);
    at = s.boss.nextAt;
    ssokTick(s, s.last + 16);
    assert.equal(s.boss.nextAt, at + angry, `단계 ${tier} 화난 뒤`);
  }
});

// ───────────────────── 가짜 손 ─────────────────────
/** 진우 꼴 — ⚡를 들고 공중 띠(땅 위 26~36칸)에 둥실 떠서 번개만 */
const skyHand = (x, t) => {
  if (x.onGround) ssokLeft(x, t);
  else if (x.y < GROUND + 26 && !x.held) ssokLeft(x, t);
  else if (x.y > GROUND + 36 && x.held) ssokLeftUp(x);
  fire(x, t);
};
/** 땅 손 — 볼트는 빨아 별로(능력이 있으면 볼트도 폴짝) · 큰 공 1칸 앞 폴짝 · 🎾 가만히 */
const groundHand = (x, t) => {
  if (x.onGround) {
    for (const r of x.rollers) {
      if (r.pull || !(r.kind === 'ball' || (x.ability && r.kind === 'bolt'))) continue;
      const gap = r.x - (x.x + ME.w);
      if (gap < 1 && r.x + r.w > x.x + ME.w - 1 && !r.jumped) { r.jumped = true; ssokLeft(x, t); ssokLeftUp(x, t); break; }
    }
  }
  if (x.ability) fire(x, t); else starHand(x, t);
};
test('🧪 가짜 손 (아버님이 본 그대로): 동은 ⚡ 하늘 손이 세 땅 모두 한 대도 안 맞고 이김(v463 그대로 — 고치기 전 재현) · 은·금은 하늘 손이 모두 ❤️를 잃고 도망 · 땅에서 싸우면 은은 모두 이김(별 · ⚡)', () => {
  const run = (world, tier, hand, ab, seed) => { const s = toArena(seed, world, tier, [0, 1, 2], ab); play(s, 50000, hand); return s; };
  for (const world of ['grass', 'sea', 'fire']) {
    for (let seed = 1; seed <= 6; seed++) {
      const a = run(world, 1, skyHand, 'elec', seed);
      assert.ok(a.win && a.bumps === 0, `동 ${world} ${seed}: 하늘 손이 이김(재현)`);
      for (const tier of [2, 3]) {
        const b = run(world, tier, skyHand, 'elec', seed);
        assert.ok(b.knocked && !b.win, `단계 ${tier} ${world} ${seed}: 하늘 손은 ❤️를 다 잃는다 · 남은 체력 ${b.boss.hp}`);
      }
      const c = run(world, 2, groundHand, null, seed);
      assert.ok(c.win && c.bumps === 0, `은 ${world} ${seed}: 땅 · 별 손 이김 ${(c.doneAt - c.boss.t0) / 1000}초`);
      const d = run(world, 2, groundHand, 'elec', seed);
      assert.ok(d.win && d.bumps === 0, `은 ${world} ${seed}: 땅 · ⚡ 손(볼트도 폴짝) 이김`);
    }
  }
});

test('🧪 Codex 306 P2 손: 천장·가운데 높이로 둥실 떠서 들어가 왼손을 계속 누른 채 기술만 일정 간격(600~720ms · 위상 셋)으로 — 은·금 세 땅 · ⚡·🔥(·💧) 모두 이기지 못함', () => {
  const k = SSOK_KINDS.aim;
  let runs = 0;
  for (const world of ['grass', 'sea', 'fire']) {
    for (const tier of [2, 3]) {
      for (const ab of ['elec', 'fire', ...(world === 'fire' ? ['water'] : [])]) {
        for (const y0 of [ADV_H - ME.h - 6, GROUND + 14]) {
          for (const [gap, ph] of [[600, 0], [608, 150], [640, 300], [720, 450]]) {
            const s = ssokStart(0, seeded(3), ['row'], world, tier);
            s.mechas = []; s.drones = []; s.volts = []; s.fruits = []; s.blocks = []; s.cages = []; s.flames = [];
            s.freed = [0, 1, 2]; s.ability = ab;
            s.x = s.stage.arenaX + ME.screen - 2;
            hoverAt(s, y0);
            let next = ph;
            let up = false;
            while (!s.done && s.last < 60000) {
              const t = s.last + 16;
              if (!s.held) ssokLeft(s, t);
              if (s.boss && t - s.boss.t0 >= next) { ssokRight(s, t); up = true; next += gap; } else if (up) { ssokRightUp(s); up = false; }
              if (!s.boss) { s.y = y0; s.vy = 0; }
              ssokTick(s, t);
            }
            runs += 1;
            assert.ok(!s.win, `${world} 단계 ${tier} ${ab} 높이 ${y0} ${gap}/${ph}: 떠서 버티면 못 이김 · 남은 체력 ${s.boss.hp}`);
          }
        }
      }
    }
  }
  assert.equal(runs, 3 * 2 * 2 * 4 * 2 + 2 * 2 * 4); // 💧는 🌋만
  assert.equal(k.h, 5);
});

// ───────────────────── 화면 (가짜 DOM · 가짜 시계 — ssok450 본뜸) ─────────────────────
class FakeEl {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.className = ''; this.children = []; this.listeners = {}; this.style = {}; this.attrs = {}; this.dataset = {}; this.textContent = ''; this.html = ''; }
  get classList() {
    const list = () => this.className.split(/\s+/).filter(Boolean);
    const set = (a) => { this.className = a.join(' '); };
    return {
      add: (...c) => set([...new Set([...list(), ...c])]),
      remove: (...c) => set(list().filter((x) => !c.includes(x))),
      toggle: (c, on) => { const want = on === undefined ? !list().includes(c) : !!on; set(want ? [...new Set([...list(), c])] : list().filter((x) => x !== c)); return want; },
      contains: (c) => list().includes(c),
    };
  }
  set innerHTML(v) { this.html = String(v); this.children = []; }
  get innerHTML() { return this.html; }
  get offsetWidth() { return 100; }
  appendChild(c) { this.children.push(c); c.parent = this; return c; }
  append(...cs) { for (const c of cs) this.appendChild(c); }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, f) { (this.listeners[type] ||= []).push(f); }
  fire(type, extra = {}) { for (const f of this.listeners[type] || []) f({ preventDefault() {}, ...extra }); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 64 }; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((x) => x !== this); }
}
const find = (e, cls, out = []) => { for (const c of e.children) { if (c.className.split(/\s+/).includes(cls)) out.push(c); find(c, cls, out); } return out; };
function screen(t, o = {}) {
  const doc = { hidden: false, listeners: {}, createElement: (tag) => new FakeEl(tag),
    addEventListener(type, f) { (this.listeners[type] ||= []).push(f); },
    removeEventListener(type, f) { this.listeners[type] = (this.listeners[type] || []).filter((x) => x !== f); },
    fire(type, e) { for (const f of [...(this.listeners[type] || [])]) f(e); } };
  let clock = 1000;
  const realPerf = globalThis.performance;
  Object.defineProperty(globalThis, 'performance', { value: { now: () => clock }, configurable: true, writable: true });
  globalThis.document = doc;
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  t.after(() => { Object.defineProperty(globalThis, 'performance', { value: realPerf, configurable: true, writable: true }); delete globalThis.document; });
  const stage = new FakeEl('div');
  const h = runSsok(stage, { rng: seeded(21), hero: { html: '<img class="gd-pal-img">' }, ...o });
  const st = { over: null };
  h.done.then((r) => { st.over = r; });
  const adv = (ms) => { for (let k = 0; k < ms; k += 50) { clock += 50; t.mock.timers.tick(50); } };
  const flush = () => new Promise((r) => setImmediate(r));
  const root = stage.children[0];
  const field = root.children[1];
  const said = () => root.children[3].children.map((e) => e.textContent);
  return { stage, root, field, h, adv, flush, st, said };
}
const clearRoad = (s) => { s.mechas = []; s.drones = []; s.volts = []; s.fruits = []; s.blocks = []; s.cages = []; s.mballs = []; s.flames = []; s.x = s.stage.arenaX + ME.screen - 2; };

test('🖥️ 은 보스 화면: 「준비!」 밑 「🌿 풀밭 · 🥈 보스」 · 은빛 보스(is-tier-2) · 「더 강해진 로켓단」 · 🛸 노리면 빨간 줄(보스 빛남) → 노림탄 그림(그 땅 드론)으로 바뀜 · 이기면 진행 3(🥈)·끝 줄 🥈·보스 싸움 줄 재료', async (t) => {
  const w = screen(t, { world: 'grass', tier: 2 });
  const banner = w.root.children[4];
  assert.equal(find(banner, 'gs-land')[0].textContent, '🌿 풀밭 · 🥈 보스');
  w.adv(900);
  const s = w.h.state();
  assert.deepEqual([s.stage.boss.tier, s.stage.boss.hp], [2, 30]);
  clearRoad(s);
  w.adv(300);
  assert.ok(s.boss);
  const wld = w.field.children[2];
  const bossEl = find(wld, 'gs-boss')[0];
  assert.ok(bossEl.classList.contains('is-tier-2'));
  assert.ok(w.said().includes('🤖 더 강해진 로켓단 큰 메카가 나타났다!'), w.said().join(' / '));
  // 🛸 노림
  s.boss.nextAt = 1e12;
  hoverAt(s, GROUND + 26);
  throwNext(s, 1);
  w.adv(50);
  s.boss.nextAt = 1e12;
  const warn = find(wld, 'gs-aim-warn');
  assert.equal(warn.length, 1, '빨간 줄');
  assert.ok(bossEl.classList.contains('is-aiming'));
  for (let k = 0; k < 14; k++) { hoverAt(s, GROUND + 40); w.adv(50); }
  assert.equal(find(wld, 'gs-aim-warn').length, 0, '쏘면 줄은 사라짐');
  const shot = find(wld, 'gs-roller').find((e) => e.classList.contains('is-aim'));
  assert.ok(shot && shot.innerHTML.includes('<svg'), '노림탄 그림');
  assert.ok(!bossEl.classList.contains('is-aiming'));
  // 이김
  s.rollers = [];
  s.boss.hp = 1;
  const b = s.boss;
  s.shots.push({ n: 99101, kind: 'star', x: b.x - 6, y: GROUND + 3, w: 5, h: 5, vx: 60, from: b.x - 6 });
  w.adv(200);
  assert.ok(s.win);
  w.adv(4000);
  await w.flush();
  const r = w.st.over;
  assert.deepEqual([r.win, r.tier, r.land, r.line], [true, 2, { id: 'grass', v: 3 }, '🌿 풀밭 🥈!']);
  assert.deepEqual([r.bout.tier, r.bout.res, r.bout.hearts, r.bout.max], [2, 'w', 3, 3]);
  assert.ok(r.bout.sec > 0 && r.bout.sec < 40, `싸운 초 ${r.bout.sec}`);
  assert.equal(ssokBoutKey('grass', 1766000000000, r.bout), `grass@1766000000000:2w:${Math.round(r.bout.sec)}:3:3`);
});

test('🖥️ 금 보스 화면: 「🥇 보스」 · is-tier-3 · 「가장 강한 로켓단」 · 판이 끝나면 쏘지 못한 빨간 줄은 지움 · 시간 끝은 진행 1(끝까지 한 판) · 보스 싸움 줄 「시간 끝」', async (t) => {
  const w = screen(t, { world: 'sea', tier: 3 });
  assert.equal(find(w.root.children[4], 'gs-land')[0].textContent, '🌊 바다 · 🥇 보스');
  w.adv(900);
  const s = w.h.state();
  clearRoad(s);
  w.adv(300);
  const wld = w.field.children[2];
  assert.ok(find(wld, 'gs-boss')[0].classList.contains('is-tier-3'));
  assert.ok(w.said().includes('🚢 가장 강한 로켓단 잠수함이 나타났다!'), w.said().join(' / '));
  s.boss.nextAt = 1e12;
  hoverAt(s, GROUND + 26);
  throwNext(s, 0);
  w.adv(50);
  assert.equal(find(wld, 'gs-aim-warn').length, 1);
  s.boss.until = s.last + 10; // 시간 끝
  s.boss.nextAt = 1e12;
  w.adv(100);
  assert.ok(s.done && s.fled && !s.knocked);
  assert.equal(find(wld, 'gs-aim-warn').length, 0, '끝나면 빨간 줄 지움');
  w.adv(4000);
  await w.flush();
  const r = w.st.over;
  assert.deepEqual([r.win, r.tier, r.land, r.line, r.bout.res, r.bout.tier], [false, 3, { id: 'sea', v: 1 }, '', 'f', 3]);
});

test('🖥️ 은 보스에게 ❤️를 다 잃음: 「세 번 맞았다」 · 진행 1(끝까지 한 판 — 단계 그대로) · 끝 줄 없음 · 보스 싸움 줄 「맞아서 도망」(남은 ❤️ 0)', async (t) => {
  const w = screen(t, { world: 'grass', tier: 2 });
  w.adv(900);
  const s = w.h.state();
  clearRoad(s);
  w.adv(300);
  s.boss.nextAt = 1e12;
  s.boss.hearts = 1;
  const k = SSOK_KINDS.ball;
  s.rollers.push({ n: 99103, kind: 'ball', x: s.x + ME.w - 4, y: GROUND, w: k.w, h: k.h, vx: -32, pull: false });
  w.adv(100);
  assert.ok(s.knocked && s.done && !s.win);
  w.adv(4000);
  await w.flush();
  const r = w.st.over;
  assert.deepEqual([r.win, r.tier, r.land, r.line, r.bout.res, r.bout.hearts, r.bout.max], [false, 2, { id: 'grass', v: 1 }, '', 'k', 0, 3]);
  assert.match(ssokBoutKey('grass', 5, r.bout), /^grass@5:2k:\d+:0:3$/);
});

test('🖥️ 단계를 안 주면 동: 「준비!」 밑은 땅 이름만 · is-tier 없음 · 등장 글 그대로 · 이기면 🏅(진행 2)', async (t) => {
  const w = screen(t, { world: 'fire' });
  assert.equal(find(w.root.children[4], 'gs-land')[0].textContent, '🌋 화산');
  w.adv(900);
  const s = w.h.state();
  assert.deepEqual(s.stage.boss, ssokBossOf('fire', 1));
  clearRoad(s);
  w.adv(300);
  const bossEl = find(w.field.children[2], 'gs-boss')[0];
  assert.equal(bossEl.className, 'gs-boss');
  assert.ok(w.said().includes('⛏️ 로켓단 드릴 탱크가 나타났다!'));
  s.boss.hp = 1;
  const b = s.boss;
  s.shots.push({ n: 99102, kind: 'star', x: b.x - 6, y: GROUND + 3, w: 5, h: 5, vx: 60, from: b.x - 6 });
  w.adv(200);
  w.adv(4000);
  await w.flush();
  assert.deepEqual([w.st.over.tier, w.st.over.land, w.st.over.line], [1, { id: 'fire', v: 2 }, '🌋 화산 🏅!']);
});

// ───────────────────── 잇기 ─────────────────────
test('🔗 잇기 (v464): 판 번호 · 게임기가 진행으로 단계를 prep에 · 판 끝에 보스 싸움 줄·단계 메달 · CSS(은빛·금빛·메달·빨간 줄·노림탄 안 돎·움직임 줄이기) · 등장 글 세 땅 모두 「로켓단」을 품음', () => {
  const sw = /const CACHE_VERSION = 'v(\d+)'/.exec(read('sw.js'));
  const ap = /APP_VERSION = 'v(\d+)'/.exec(read('js/version.js'));
  assert.ok(Number(sw[1]) >= 464 && sw[1] === ap[1]);
  const gv = read('js/gameview.js');
  assert.ok(gv.includes('tier: ssokTier(lands[W.id])'));
  assert.ok(gv.includes('const dd = ssokDayDelta(res.land, t0, res.bout);'));
  assert.ok(gv.includes('res.line = ssokEndLine(res.world, res.win, end.land.opened, res.tier);'));
  const css = read('css/style.css');
  for (const c of ['.gs-boss.is-tier-2 svg', '.gs-boss.is-tier-3 svg', ".gs-boss.is-tier-2::before { content: '🥈'; }", ".gs-boss.is-tier-3::before { content: '🥇'; }", '.gs-boss.is-aiming svg', '.gs-aim-warn {', '.gs-roller.is-aim > * { animation: none; }', '.gs-boss.is-down::before, .gs-boss.is-flee::before']) assert.ok(css.includes(c), c);
  // 맞은 번쩍임 (Codex 306 P3) — 빛 규칙보다 뒤에 brightness와 빛을 함께 · 노리는 빛이 맨 뒤
  const at = (sel) => css.indexOf(sel);
  for (const sel of ['.gs-boss.is-tier-2.is-hit svg { filter: brightness(1.6) drop-shadow', '.gs-boss.is-tier-3.is-hit svg { filter: brightness(1.6) drop-shadow', '.gs-boss.is-aiming.is-hit svg { filter: brightness(1.6) drop-shadow']) assert.ok(at(sel) > 0, sel);
  assert.ok(at('.gs-boss.is-tier-2.is-hit svg') > at('.gs-boss.is-aiming svg') && at('.gs-boss.is-aiming.is-hit svg') > at('.gs-boss.is-tier-3.is-hit svg'), '차례');
  assert.match(css, /prefers-reduced-motion: reduce\) \{\n[^\n]*\.gs-aim-warn \{ animation: none; \}/);
  for (const w of SSOK_WORLDS) assert.ok(w.appear.includes('로켓단'), `${w.id} 등장 글 — 단계 글이 그 자리에 들어간다`);
});
