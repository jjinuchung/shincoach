// 🏝️ 섬 탐험 1판 — 바람 섬 (v456 · 2026-12-17 아버님 「기본안 → 추천대로 → 시안 → 추천대로」) — node --test tests/isle456.test.js
// 저장 규칙(조개·동굴·일·자리·고르기·동료) · 병합(바꿔도·묶어도 같음) · 진짜 저장 경로(두 창 · 저장 실패) · 하루 기록 칸 · 📤 🏝️ 줄 ·
// 세계(걷기·오르기·날기·바람 기둥·바다에 빠지면 돌아옴·바위 밀기) · 잇기(소스)
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SHELLS, CAVES, DONES, SPOTS, SET, HEART_BASE, ST_BASE, ST_STEP, isleOf, copyIsle, mergeIsle, heartsOf, stMaxOf, pendingPicks, shellSlots,
  partnerIn, matesNow, powerMon, ownedIds, shellRule, caveRule, doneRule, spotRule, pickRule, matesRule, isleMinOf, isleDayLine, ISLE_Q, ISLE_AT, ISLE_DAY,
} from '../js/isle.js';
import {
  WALK, CLIMB, VW, groundAt, landAt, walkStart, stepWalk, hop, doorAt, spotAt, atCliff, climbStart, ledgeAt, stepClimb, climbDir, pushStart, pushMove, pushDone, PUSH,
} from '../js/isleworld.js';
import { emptyProfile, emptyDaily, mergeStatRecord } from '../js/db.js';
import { fishMinOf } from '../js/fishing.js';
import { initProfile, flushProfile, reloadProfile, getProfileSnapshot, isleShell, islePick, isleDone, isleMates } from '../js/xp.js';
import { usageFiles } from '../js/upload.js';
import { PLACES, OVERLAYS } from '../js/usage.js';
import { OVERLAY_KO } from '../js/blackbox.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const T = new Date(2026, 11, 17, 15, 0, 0).getTime();
const DAYN = Math.floor(Date.UTC(2026, 11, 17) / 86400000);
// 25 피카츄(전기 · 파트너) · 4 파이리(불꽃) · 1 이상해씨(풀) · 7 꼬부기(물) · 6 리자몽(불꽃)
const prof = (extra = {}) => ({ caught: { 25: 1, 4: 1, 1: 1, 7: 1 }, mons: {}, partner: 25, ...extra });

test('🐚 조개 줍기 · 넷마다 고를 것 · ❤️ 하트 / 💪 기력 · 다른 창에서 이미 골랐으면 none · 모르는 id는 bad', () => {
  const p = prof();
  assert.deepEqual(shellRule(p, 'nope', T), { ok: false, why: 'bad' });
  for (const [i, id] of SHELLS.slice(0, 3).entries()) assert.deepEqual(shellRule(p, id, T), { ok: true, isNew: true, pend: 0 }, `${i}`);
  assert.deepEqual(shellRule(p, SHELLS[0], T), { ok: true, isNew: false, pend: 0 }, '같은 조개는 한 번');
  assert.equal(shellSlots(p.isle), 3);
  assert.deepEqual(shellRule(p, SHELLS[3], T), { ok: true, isNew: true, pend: 1 });
  assert.equal(shellSlots(p.isle), SET);
  assert.deepEqual(pickRule(p, 'x', T), { ok: false, why: 'bad' });
  assert.deepEqual(pickRule(p, 'h', T), { ok: true, k: 'h', hearts: HEART_BASE + 1, stMax: ST_BASE });
  assert.equal(shellSlots(p.isle), 0, '고르면 조개 칸이 빈다');
  assert.deepEqual(pickRule(p, 's', T), { ok: false, why: 'none' }, '고를 것이 없으면');
  for (const id of SHELLS.slice(4, 8)) shellRule(p, id, T);
  assert.equal(pendingPicks(p.isle), 1);
  assert.deepEqual(pickRule(p, 's', T), { ok: true, k: 's', hearts: HEART_BASE + 1, stMax: ST_BASE + ST_STEP });
  assert.equal(heartsOf(p.isle), 4);
  assert.equal(stMaxOf(p.isle), 125);
  assert.equal(p.isle.shells.w_beach, DAYN, '주운 날');
});

test('🧩 동굴 · 📍 자리(지도·이어 하기) · 🌿🔥 덩굴·모닥불·등불은 그 타입 친구가 있어야(없는 타입이면 파트너가 대신)', () => {
  const p = prof();
  assert.deepEqual(caveRule(p, 'w_cave9', T), { ok: false, why: 'bad' });
  assert.deepEqual(caveRule(p, 'w_cave1', T), { ok: true, isNew: true, opened: true }); // v476 — opened: 오늘 문을 새로 열었다
  assert.deepEqual(caveRule(p, 'w_cave1', T), { ok: true, isNew: false, opened: false });
  assert.deepEqual(spotRule(p, 'w_top', T), { ok: true, isNew: true });
  assert.deepEqual(spotRule(p, 'w_top', T + 5), { ok: true, isNew: false });
  assert.deepEqual(p.isle.pos, { id: 'w_top', at: T + 5 }, '마지막 자리는 늘 새로');
  assert.deepEqual(spotRule(p, 'mars', T), { ok: false, why: 'bad' });
  // 파트너 피카츄(전기)만 — 파이리·이상해씨를 데리고 있으니 대신하지 않는다
  assert.deepEqual(doneRule(p, 'w_fire', T), { ok: false, why: 'nopower' });
  assert.deepEqual(doneRule(p, 'w_vine', T), { ok: false, why: 'nopower' });
  assert.deepEqual(doneRule(p, 'w_x', T), { ok: false, why: 'bad' });
  assert.deepEqual(matesRule(p, [4, 1], T), { ok: true, ids: [4, 1] });
  assert.deepEqual(doneRule(p, 'w_fire', T), { ok: true, isNew: true, mon: 4 });
  assert.deepEqual(doneRule(p, 'w_vine', T), { ok: true, isNew: true, mon: 1 });
  assert.deepEqual(doneRule(p, 'w_lamp', T), { ok: true, isNew: true, mon: 4 });
  assert.deepEqual(doneRule(p, 'w_lamp', T), { ok: true, isNew: false, mon: 4 });
  // 불꽃 타입을 하나도 안 데리고 있으면 파트너가 대신(막다른 길 없음)
  const q = { caught: { 25: 1, 7: 1 }, mons: {}, partner: 25 };
  assert.equal(powerMon(q, 'fire'), 25);
  assert.equal(doneRule(q, 'w_fire', T).ok, true);
  // 파트너가 없으면 첫 동료가 대신(일부러 — 막다른 길 없게 · Codex 290 P2 받아들임)
  const nop = { caught: { 7: 1, 25: 1 }, mons: { 25: { evo: 1 } }, partner: 25, isle: { mates: { ids: [7], at: 1 } } };
  assert.equal(partnerIn(nop), 0);
  assert.equal(powerMon(nop, 'fire'), 7);
  // 파트너도 동료도 없으면 못 한다
  assert.equal(powerMon({ caught: {}, mons: {} }, 'fire'), 0);
  // 진화로 내보낸 친구는 동료에서 빠진다
  const r = prof({ mons: { 4: { evo: 1 } } });
  matesRule(r, [1], T);
  r.isle.mates.ids = [4, 1];
  assert.deepEqual(matesNow(r), [1]);
  const r2 = prof();
  matesRule(r2, [1], T);
  r2.isle.mates.ids = [25, 1];
  assert.deepEqual(matesNow(r2), [1], '동료에 파트너는 안 섞임');
  assert.equal(partnerIn({ caught: { 25: 1 }, mons: { 25: { evo: 1 } }, partner: 25 }), 0);
});

test('🎒 동료 고르기 — 둘까지 · 겹침·파트너·안 데리고 있는 것은 bad · 데리고 있는 목록은 파트너 빼고', () => {
  const p = prof();
  assert.deepEqual(ownedIds(p), [1, 4, 7]);
  assert.equal(matesRule(p, [4, 1, 7], T).why, 'bad');
  assert.equal(matesRule(p, [4, 4], T).why, 'bad');
  assert.equal(matesRule(p, [25], T).why, 'bad');
  assert.equal(matesRule(p, [6], T).why, 'bad');
  assert.equal(matesRule(p, 'x', T).why, 'bad');
  assert.deepEqual(matesRule(p, [], T), { ok: true, ids: [] });
  assert.deepEqual(matesRule(p, [7], T + 1), { ok: true, ids: [7] });
  assert.deepEqual(p.isle.mates, { ids: [7], at: T + 1 });
});

test('📖 고쳐 읽기 — 모르는 id·깨진 날·조개보다 많은 차례·끊긴 차례·깨진 동료·자리는 뺀다 · 복사는 객체만', () => {
  const raw = {
    shells: { w_beach: 5, w_rock: 6, w_cave1: 7, w_lamp: 8, mars: 9, w_ledge: -1, w_cave3: 1.5 },
    caves: { w_cave1: 3, nope: 3 }, done: { w_fire: 4, w_vine: 'x' }, seen: { w_top: 2, sky: 3 },
    picks: { 1: { k: 'h', d: 9 }, 2: { k: 's', d: 9 } },
    mates: { ids: [4, 4, 1, 99, 'x'], at: 10 }, pos: { id: 'w_top', at: 11 },
  };
  const i = isleOf(raw);
  assert.deepEqual(i.shells, { w_beach: 5, w_rock: 6, w_cave1: 7, w_lamp: 8 });
  assert.deepEqual(i.caves, { w_cave1: 3 });
  assert.deepEqual(i.done, { w_fire: 4 });
  assert.deepEqual(i.seen, { w_top: 2 });
  assert.deepEqual(i.picks, { 1: { k: 'h', d: 9 } }, '조개 넷 → 하나까지');
  assert.deepEqual(i.mates, { ids: [4, 1], at: 10 }, '둘까지 · 겹침 없이');
  assert.deepEqual(i.pos, { id: 'w_top', at: 11 });
  assert.deepEqual(isleOf({ shells: Object.fromEntries(SHELLS.map((s) => [s, 1])), picks: { 2: { k: 'h', d: 1 } } }).picks, {}, '1이 빠지면 뒤도 버림');
  assert.deepEqual(isleOf({ pos: { id: 'mars', at: 1 }, mates: { ids: [1], at: 0 } }).pos, null);
  assert.equal(isleOf(null).mates, null);
  assert.equal(copyIsle([1]), null);
  assert.equal(copyIsle('x'), null);
  assert.deepEqual(copyIsle({}), isleOf({}));
});

// 병합 — 무작위 상태로 바꿔도·묶어도·두 번 해도 같은지
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function randIsle(r) {
  const o = { shells: {}, caves: {}, done: {}, seen: {}, picks: {} };
  for (const id of SHELLS) if (r() < 0.6) o.shells[id] = 1 + Math.floor(r() * 5);
  for (const id of CAVES) if (r() < 0.5) o.caves[id] = 1 + Math.floor(r() * 5);
  for (const id of DONES) if (r() < 0.5) o.done[id] = 1 + Math.floor(r() * 5);
  for (const id of SPOTS) if (r() < 0.5) o.seen[id] = 1 + Math.floor(r() * 5);
  const n = Math.floor(r() * 3);
  for (let k = 1; k <= n; k++) o.picks[k] = { k: r() < 0.5 ? 'h' : 's', d: 1 + Math.floor(r() * 3) };
  if (r() < 0.7) o.mates = { ids: [[4, 1], [7], [1, 4], []][Math.floor(r() * 4)], at: 1 + Math.floor(r() * 3) };
  if (r() < 0.7) o.pos = { id: SPOTS[Math.floor(r() * SPOTS.length)], at: 1 + Math.floor(r() * 3) };
  return r() < 0.1 ? null : o;
}
test('🔀 병합 — 합집합(이른 날) · 고른 것은 차례마다 먼저(같은 날이면 h) · 동료·자리는 늦은 쪽 · 바꿔도·묶어도·두 번 해도 같다', () => {
  const a = { shells: { w_beach: 5, w_rock: 2 }, picks: {}, mates: { ids: [4], at: 3 }, pos: { id: 'w_top', at: 9 } };
  const b = { shells: { w_beach: 3, w_cave1: 4, w_lamp: 6 }, mates: { ids: [1], at: 7 }, pos: { id: 'w_beach', at: 2 } };
  const m = mergeIsle(a, b);
  assert.deepEqual(m.shells, { w_beach: 3, w_rock: 2, w_cave1: 4, w_lamp: 6 });
  assert.deepEqual(m.mates, { ids: [1], at: 7 });
  assert.deepEqual(m.pos, { id: 'w_top', at: 9 });
  const four = Object.fromEntries(SHELLS.slice(0, 4).map((s) => [s, 1]));
  assert.deepEqual(mergeIsle({ shells: four, picks: { 1: { k: 's', d: 5 } } }, { shells: four, picks: { 1: { k: 'h', d: 5 } } }).picks, { 1: { k: 'h', d: 5 } });
  assert.deepEqual(mergeIsle({ shells: four, picks: { 1: { k: 's', d: 4 } } }, { shells: four, picks: { 1: { k: 'h', d: 5 } } }).picks, { 1: { k: 's', d: 4 } });
  assert.equal(mergeIsle(null, undefined), null);
  assert.deepEqual(mergeIsle(null, b), isleOf(b));
  const r = rnd(456);
  const eq = (x, y, why) => assert.deepEqual(x, y, why);
  for (let i = 0; i < 400; i++) {
    const x = randIsle(r);
    const y = randIsle(r);
    const z = randIsle(r);
    if (!x && !y) continue;
    eq(mergeIsle(x, y), mergeIsle(y, x), '바꿔도');
    if (x) eq(mergeIsle(x, x), isleOf(x), '두 번');
    if (x || y || z) {
      const l = mergeIsle(mergeIsle(x, y) || null, z);
      const rr = mergeIsle(x, mergeIsle(y, z) || null);
      eq(l, rr, '묶어도');
    }
  }
  // 프로필 병합 길로도
  const pm = mergeStatRecord('profile', { ...emptyProfile(), isle: a, updatedAt: 5 }, { ...emptyProfile(), isle: b, updatedAt: 9 });
  assert.deepEqual(pm.isle, m);
  const none = mergeStatRecord('profile', { ...emptyProfile(), updatedAt: 1 }, { ...emptyProfile(), updatedAt: 2 });
  assert.equal('isle' in none, false);
});

test('💾 진짜 저장 경로 — 두 창이 같은 조개로 두 번 늘리지 않음 · 저장 실패면 없던 일 · 동료·불', async () => {
  await initProfile();
  await flushProfile();
  const stored = () => fakeIdb.get('profile', 'me');
  const cur = stored() || emptyProfile();
  fakeIdb.put('profile', { ...cur, caught: { 25: 1, 4: 1, 1: 1 }, mons: {}, partner: 25, isle: { shells: Object.fromEntries(SHELLS.slice(0, 3).map((s) => [s, 1])) }, updatedAt: (cur.updatedAt || 0) + 1 });
  await reloadProfile();
  const rs = await Promise.all([isleShell(SHELLS[3]), isleShell(SHELLS[3])]);
  assert.equal(rs.filter((x) => x.isNew).length, 1, '두 창이어도 한 번');
  const ps = await Promise.all([islePick('h'), islePick('s')]);
  assert.equal(ps.filter((x) => x.ok).length, 1, '조개 넷으로 하나만');
  assert.equal(heartsOf(stored().isle) + stMaxOf(stored().isle) / ST_STEP, HEART_BASE + ST_BASE / ST_STEP + 1);
  fakeIdb.failNext('profile');
  assert.deepEqual(await isleShell(SHELLS[4]), { ok: false, why: 'save' });
  assert.equal(stored().isle.shells[SHELLS[4]], undefined);
  assert.equal((await isleDone('w_fire')).why, 'nopower');
  assert.deepEqual((await isleMates([4, 1])).ids, [4, 1]);
  const f = await isleDone('w_fire');
  assert.equal(f.ok && f.mon, 4);
  assert.ok(getProfileSnapshot().isle.done.w_fire, '창의 프로필도');
  assert.equal(fakeIdb.failsLeft(), 0);
});

test('🗓️ 하루 기록 칸 — 더하기 · 병합 큰 쪽 · ⚙ 분 보기 · 📤 🏝️ 줄과 읽는 법 · 🕒 머문 자리 · 🛑 창 이름', () => {
  const e = emptyDaily('2026-12-17');
  for (const k of [ISLE_DAY.u, ISLE_DAY.sec, ISLE_DAY.bonus, ISLE_DAY.shell, ISLE_DAY.cave, ...Object.values(ISLE_Q).flat(), ...Object.values(ISLE_AT)]) assert.equal(e[k], 0, k);
  const m = mergeStatRecord('daily', { ...e, isleSec: 900, isleEnOk: 2 }, { ...e, isleSec: 300, isleEnOk: 5 });
  assert.equal(m.isleSec, 900);
  assert.equal(m.isleEnOk, 5);
  assert.equal(isleMinOf(30), 30);
  assert.equal(isleMinOf(25), 20);
  assert.equal(isleMinOf('x'), 20);
  const fm = (s) => `${Math.round(s / 60)}분`;
  assert.equal(isleDayLine(e, fm), '');
  assert.equal(isleDayLine({ ...e, isleSec: 1200, isleMathQ: 4, isleMathOk: 3, isleNsQ: 1, isleNsOk: 0, isleCave: 1, isleShell: 2, isleBonus: 10 }, fm),
    '🏝️ 섬 탐험 20분 · 맞힘/낸 문제 수학 3/4 · 논술 0/1 · 🧩 동굴 1 · 🐚 조개 2 · 🔒 부모 +10분');
  const txt = usageFiles([{ ...e, isleSec: 600 }], '2026-12-17', PLACES)[0].text;
  assert.match(txt, /🏝️ 섬 탐험 10분/);
  assert.match(txt, /- 🏝️ 섬 탐험 = /);
  assert.ok(PLACES.some((p) => p.key === 'isle' && p.field === 'uIsle'));
  assert.ok(OVERLAYS.some((o) => o.place === 'isle' && o.ids.includes('il-isle')));
  assert.equal(OVERLAY_KO.find(([id]) => id === 'il-isle')[1], '🏝️ 섬 탐험');
});

// ───────────── 세계 ─────────────
const DT = 1 / 60;
function run(P, sFn, ctx, sec, stop) {
  const evs = [];
  for (let t = 0; t < sec; t += DT) {
    const ev = stepWalk(P, sFn(P, t), DT, ctx);
    if (Object.keys(ev).length) evs.push(ev);
    if (stop && stop(P, ev)) break;
  }
  return evs;
}
test('🗺️ 땅 — 해변·절벽(높은 쪽)·바다 · 자리·문·절벽 앞', () => {
  assert.ok(Math.abs(groundAt(300) - (610 - (300 / 420) * 10)) < 1e-9, '해변 비탈');
  assert.equal(groundAt(1300), 250, '절벽 x에서는 위');
  assert.equal(groundAt(1299), 565);
  assert.equal(groundAt(2800), null, '바다');
  assert.equal(groundAt(3250), 590);
  assert.equal(landAt(5000), 'far');
  assert.equal(landAt(2800), '');
  for (const [id, x] of Object.entries(WALK.spots)) { assert.ok(SPOTS.includes(id)); assert.notEqual(groundAt(x), null, `${id} 자리는 땅 위`); }
  for (const id of SPOTS.filter((s) => s.startsWith('w_'))) assert.ok(id in WALK.spots);
  for (const id of Object.keys(WALK.shells)) assert.ok(SHELLS.includes(id));
  for (const id of Object.keys(CLIMB.shells)) assert.ok(SHELLS.includes(id));
  const mine = (list) => list.filter((s) => s.startsWith('w_')); // v483부터 태풍 섬(t_) 것도 같은 목록에
  assert.equal(mine(SHELLS).length, 8, '조개 여덟 = 고르기 둘');
  // 땅 위 조개 둘 + 오르기 둘 + 동굴 셋 + 등대 하나 — 모두 주울 자리가 있다
  assert.deepEqual([...Object.keys(WALK.shells), ...Object.keys(CLIMB.shells), ...mine(CAVES), 'w_lamp'].sort(), mine(SHELLS).sort());
  const P = walkStart('w_beach');
  run(P, () => 1, { st: 100, stMax: 100, fire: false }, 10, (q) => q.wall);
  assert.ok(P.wall && atCliff(P), '절벽 앞에서 막힘');
  assert.ok(P.x < WALK.cliff.x);
  assert.equal(doorAt(walkStart('w_light')), 'w_light');
  assert.equal(spotAt(walkStart('w_dock')), 'w_dock');
  assert.equal(walkStart('mars').x, WALK.spots.w_beach);
});

test('🧗 오르기 — 기력은 움직일 때만 · 다 되면 아래 턱으로 · 매끈한 바위는 덩굴 없이 모자람 · 덩굴로 꼭대기', () => {
  const P = climbStart();
  const ctx = { st: 100, stMax: 100, vine: false, rain: false };
  const up = { x: 0, y: -1 };
  let slid = false;
  for (let t = 0; t < 30 && !slid; t += DT) slid = !!stepClimb(P, up, DT, ctx).slid;
  assert.ok(slid, '쭉 오르면 기력이 다 됨');
  for (let t = 0; t < 5; t += DT) stepClimb(P, null, DT, ctx);
  assert.equal(P.y, 1760, '바위 턱 A로 미끄러짐');
  assert.equal(ctx.st, 100, '턱에서 쉬면 다 참');
  const st0 = ctx.st;
  for (let t = 0; t < 2; t += DT) stepClimb(P, null, DT, ctx);
  assert.equal(ctx.st, st0, '가만히 있으면 안 줄어듦');
  // A → B
  slid = false;
  for (let t = 0; t < 30 && !slid; t += DT) slid = !!stepClimb(P, up, DT, ctx).slid;
  for (let t = 0; t < 4; t += DT) stepClimb(P, null, DT, ctx);
  assert.equal(P.y, 1080, '바위 턱 B');
  // 덩굴 없이 B → 꼭대기: 모자람
  slid = false;
  let top = false;
  for (let t = 0; t < 30 && !slid && !top; t += DT) { const e = stepClimb(P, up, DT, ctx); slid = !!e.slid; top = !!e.top; }
  assert.ok(slid && !top, '덩굴 없이는 미끄러짐');
  for (let t = 0; t < 6; t += DT) stepClimb(P, null, DT, ctx);
  assert.equal(P.y, 1080);
  // 덩굴 쪽으로 걸어가 덩굴로
  ctx.vine = true;
  for (let t = 0; t < 3 && P.x > 480; t += DT) stepClimb(P, { x: -1, y: 0 }, DT, ctx);
  assert.equal(P.y, 1080, '턱 위에서는 걷기(기력 안 씀)');
  assert.equal(ctx.st, 100);
  for (let t = 0; t < 30 && !top; t += DT) top = !!stepClimb(P, up, DT, ctx).top;
  assert.ok(top && P.y === CLIMB.top && ctx.st > 0, '덩굴로 꼭대기');
  assert.ok(ctx.st >= 60, `덩굴은 덜 힘듦 (남은 기력 ${Math.round(ctx.st)})`);
  assert.equal(climbDir(P, P.x, P.y - 66), null, '몸 가운데를 누르면 가만히');
  assert.equal(ledgeAt(600, 1760).y, 1760);
});

test('🧗 바위 턱 — 턱 바로 위에서 아래를 누르면 턱에 딱 맞춰 섬 · 🪁 빨리 날면 더 빨리 내려감', () => {
  const P = climbStart();
  P.y = 1760;
  P.x = 560;
  const ctx = { st: 100, stMax: 100, vine: false, rain: false };
  stepClimb(P, { x: 0, y: -1 }, DT, ctx);
  assert.ok(P.y < 1760 && P.y > 1757, `한 걸음 위 ${P.y}`);
  for (let i = 0; i < 10; i++) stepClimb(P, { x: 0, y: 1 }, DT, ctx);
  assert.equal(P.y, 1760, '턱에 딱 맞춤');
  const slow = walkStart('w_top');
  const fast = walkStart('w_top');
  for (const Q of [slow, fast]) { Q.x = 2290; hop(Q, false); }
  const c1 = { st: 100, stMax: 100, fire: false };
  const c2 = { st: 100, stMax: 100, fire: false };
  for (let t = 0; t < 3; t += DT) { stepWalk(slow, 0, DT, c1); stepWalk(fast, 1, DT, c2); }
  assert.ok(fast.x > slow.x, '빠른 쪽이 멀리');
  assert.ok(fast.y > slow.y + 20, `빠른 쪽이 더 내려감 ${Math.round(fast.y)} > ${Math.round(slow.y)}`);
});

test('🧗 비 오는 날 — 바위에서 가끔 미끄러짐(바위 턱에서 멈춤) · 덩굴은 안 미끄러짐', () => {
  const P = climbStart();
  const ctx = { st: 100, stMax: 100, vine: false, rain: true, rnd: () => 0 };
  let slips = 0;
  for (let t = 0; t < 7; t += DT) if (stepClimb(P, { x: 0, y: -1 }, DT, ctx).slip) slips += 1;
  assert.ok(slips >= 2, `미끄러짐 ${slips}`);
  assert.ok(P.y <= CLIMB.ground);
  // 비 오는 날에도 바위 턱 A에서 B까지 곧장 오른다 (v457 — v456 규칙이면 기력이 모자라 막혔다) · 가장 자주 미끄러지는 경우로
  const Q = climbStart();
  Q.y = 1760;
  const c2 = { st: 100, stMax: 100, vine: false, rain: true, rnd: () => 0 };
  let slid = false;
  let n = 0;
  for (let t = 0; t < 20 && Q.y > 1080 && !slid; t += DT) { const e = stepClimb(Q, { x: 0, y: -1 }, DT, c2); slid = !!e.slid; if (e.slip) n += 1; }
  assert.ok(!slid && Q.y <= 1080, `비 오는 날 A→B (남은 기력 ${Math.round(c2.st)} · 미끄러짐 ${n})`);
  assert.ok(n >= 1, '비는 비 — 한 번은 미끄러짐');
});

test('🪁 날기 — 절벽 위 끝에서 걸어 나가면 방패연 → 모닥불 바위 · 불 없이 바다 → 뛰어내린 곳으로 · 불 켜면 바람 기둥 → 등대 섬', () => {
  const ctx = { st: 100, stMax: 100, fire: false };
  const P = walkStart('w_top');
  const ev1 = run(P, (q) => (q.st === 'stand' ? 1 : 0), ctx, 20, (q, e) => !!e.landed);
  assert.ok(ev1.some((e) => e.kite), '방패연');
  assert.equal(ev1[ev1.length - 1].landed, 'rock', '그냥 날면 모닥불 바위에 내림');
  assert.ok(ctx.st < 100 && ctx.st > 0);
  run(P, () => 0, ctx, 3);
  assert.equal(ctx.st, 100, '땅에 서 있으면 기력이 다시 참');
  ctx.st = 75;
  // 불 없이 바위에서 뛰면 바다 → 바위로 돌아옴
  const home = { ...P.home };
  ctx.st = 100;
  assert.ok(hop(P, false));
  const ev2 = run(P, () => 0, ctx, 30, (q, e) => !!e.rescued || !!e.landed);
  assert.ok(ev2.some((e) => e.splash), '풍덩');
  assert.ok(ev2[ev2.length - 1].rescued, '돌아옴');
  assert.deepEqual({ x: P.x, y: P.y }, home, '뛰어내린 곳으로');
  // 불을 켜고 기둥 안에서 뛰면 꼭대기까지 → 등대 섬
  ctx.fire = true;
  run(P, (q) => (q.x > 3250 ? -1 : 0), ctx, 3, (q) => q.x <= 3250);
  stepWalk(P, 0.05, DT, ctx);
  assert.equal(P.face, 1);
  assert.ok(hop(P, true));
  assert.equal(P.vx, 0, '기둥 안이면 앞으로 안 밂');
  let minY = P.y;
  const ev3 = run(P, (q) => { minY = Math.min(minY, q.y); return 0; }, ctx, 40, (q, e) => !!e.landed || !!e.splash);
  assert.ok(ev3.some((e) => e.col));
  assert.ok(minY <= WALK.cap + 6, `꼭대기까지 ${minY}`);
  assert.equal(ev3[ev3.length - 1].landed, 'far', '등대 섬');
  // 불 없이는 절벽 위에서 어떻게 날아도 등대 섬에 못 감
  for (const s of [-1, -0.5, 0, 0.25, 0.5, 0.75, 1]) {
    const Q = walkStart('w_top');
    const c = { st: 100, stMax: 100, fire: false };
    run(Q, (q) => (q.st === 'stand' ? 1 : s), c, 60, (q, e) => !!e.splash || !!e.landed && q.x > 2400);
    assert.notEqual(landAt(Q.x), 'far', `불 없이 s=${s}`);
  }
});

test('🧩 바위 밀기 — 풀 수 있음(가장 짧은 길) · 벽·바위 둘은 못 밂', () => {
  const G0 = pushStart();
  assert.equal(G0.rocks.length, 2);
  assert.equal(G0.plates.length, 2);
  const key = (G) => `${G.me}|${G.rocks.map(String).sort().join(';')}`;
  const seen = new Set([key(G0)]);
  let q = [G0];
  let found = null;
  for (let depth = 0; depth < 80 && !found && q.length; depth++) {
    const nq = [];
    for (const G of q) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const N = pushMove(G, dx, dy);
        if (N === G || seen.has(key(N))) continue;
        seen.add(key(N));
        if (pushDone(N)) { found = N; break; }
        nq.push(N);
      }
      if (found) break;
    }
    q = nq;
  }
  assert.ok(found, '풀 수 있다');
  assert.ok(found.moves <= 40, `짧은 길 ${found.moves}`);
  // 벽 쪽으로는 그대로
  const W = { ...G0, me: [0, 1] };
  assert.equal(pushMove({ ...W, walls: [[1, 1]] }, 1, 0).me[0], 0);
  // 바위 둘을 한꺼번에 밀지 못함
  const two = { ...G0, me: [0, 0], rocks: [[1, 0], [2, 0]] };
  assert.equal(pushMove(two, 1, 0), two);
  assert.equal(PUSH.length, G0.h);
});

test('🔗 잇기 — 홈 띠 · 창 id · ⚙ 설정 · houseDo · 복사·병합 · 겹친 창 목록 · 블랙박스 · sw 셸 · 판 v456 · 아이 화면 글', () => {
  assert.match(src('js/home.js'), /import\('\.\/isleview\.js'\)\.then\(\(m\) => m\.mountIsleCard\(\$\('home-isle'\)\)\)/);
  const html = src('index.html');
  assert.match(html, /<div id="home-isle" class="home-isle" hidden><\/div>/);
  assert.doesNotMatch(html, /id="il-isle"/, '창 id는 isleview가 만든다');
  for (const id of ['set-isle-min', 'set-isle-bonus', 'set-isle-today']) assert.match(html, new RegExp(`id="${id}"`));
  const view = src('js/isleview.js');
  assert.match(view, /root\.id = 'il-isle';/);
  assert.match(view, /setScene\('il-isle', sceneLine\)/);
  const pl = src('js/player.js');
  assert.match(pl, /isleMin: fishMinOf\(settings\.isleMin\)/);
  assert.doesNotMatch(pl, /from '\.\/isle\.js'/, 'player.js 시험 틀이 정적 import를 지운다 — 새 모듈은 부르지 않는다');
  for (const v of [5, 10, 15, 20, 25, 30, 40, 60, 'x']) assert.equal(isleMinOf(v), fishMinOf(v), `분 보기가 낚시터와 같다 ${v}`);
  assert.match(pl, /grantIsleTime\(\)/);
  const xp = src('js/xp.js');
  for (const f of ['isleShell', 'isleCave', 'isleDone', 'isleSpot', 'islePick', 'isleMates']) assert.match(xp, new RegExp(`export function ${f}\\([^)]*\\) \\{\\n  return houseDo\\(`), f);
  assert.match(xp, /\.\.\.\(p\.isle \? \{ isle: copyIsle\(p\.isle\) \} : \{\}\)/);
  const db = src('js/db.js');
  assert.match(db, /\.\.\.\(cur\.isle \? \{ isle: copyIsle\(cur\.isle\) \} : \{\}\)/);
  assert.match(db, /const il = mergeIsle\(cur\.isle, rec\.isle\);\n {4}if \(il\) out\.isle = il; else delete out\.isle;/);
  for (const f of ['js/hatch.js', 'js/parcel.js', 'js/korbattleview.js']) assert.match(src(f), /'catch', 'en-test', 'il-isle', /, `${f} 겹침 목록`);
  const sw = src('sw.js');
  for (const f of ['isle', 'isleworld', 'isleart', 'isleview']) assert.match(sw, new RegExp(`^  '\\./js/${f}\\.js',`, 'm'), f);
  const ver = (s) => Number(String(s).slice(1));
  assert.ok(ver((/CACHE_VERSION = '(v\d+)'/.exec(sw) || [])[1]) >= 456);
  assert.ok(ver((/APP_VERSION = '(v\d+)'/.exec(src('js/version.js')) || [])[1]) >= 456);
  assert.match(src('css/style.css'), /^\.il \{ position: fixed;/m);
  // 아이 화면 글 — 남은 수·끊김·빠진 날 말 없음 · Emoji 13+ 없음 · 그 게임 이름 없음
  const strs = (t) => [...t.matchAll(/'([^'\n]*)'|`([^`]*)`/g)].map((m) => m[1] ?? m[2]);
  const said = [...strs(view), ...strs(src('js/isle.js')).filter((s) => /[가-힣]/.test(s))].join('\n');
  assert.doesNotMatch(said, /남은|남았|끊|빠진|몇 %/);
  for (const e of ['🪨', '🪵', '🛖', '🪜', '🪃', '🪄', '🪴', '🪶', '🪣', '🪤', '🪝', '🪙']) assert.ok(!said.includes(e), `Emoji 13+ ${e}`);
  for (const f of ['js/isle.js', 'js/isleworld.js', 'js/isleart.js', 'js/isleview.js']) assert.doesNotMatch(src(f), /zelda|젤다|hyrule|하이랄|링크의|야생의 숨결|paraglider|패러글라이더/i, f);
  assert.ok(VW === 1333);
});
