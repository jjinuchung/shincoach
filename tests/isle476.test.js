// 🏝️ v476 섬 — 날마다 다시 잠기는 수수께끼 동굴 · 🍎 바람 열매 · 🏆 오늘의 지킴이(문제 대결 · ❤️ 쓰임 · 🎯 한 번) · 홈 띠 소식 · 📤 줄
// (12-22 품질 점검 ③ 아버님 「추천대로」) — node --test tests/isle476.test.js
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CAVES, DAILY_CAVES, BOSS_HP, GUARDIANS, HEART_BASE, isleOf, mergeIsle, heartsOf, caveRule, caveOpen, fruitsOf, bossToday, bossHearts,
  guardianOf, bossAnswerRule, bossTakeRule, bossGiveBackRule, bossHeldRule, isleDayLine, ISLE_DAY, GUARD_ANCHOR,
} from '../js/isle.js';
import { ROSTER, isLegendary, isUltraBeast } from '../js/pokemon.js';
import { MON_TYPES } from '../js/montypes.js';

void fakeIdb;
const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const body = (s, head) => { const i = s.indexOf(head); assert.ok(i >= 0, head); return s.slice(i, s.indexOf('\n}\n', i)); };
const T = new Date(2026, 11, 22, 15, 0, 0).getTime();
const DAY = Math.floor(Date.UTC(2026, 11, 22) / 86400000);
const T2 = new Date(2026, 11, 23, 9, 0, 0).getTime();
const prof = (isle = {}) => ({ caught: { 25: 1, 4: 1 }, mons: {}, partner: 25, isle });
const lit = (extra = {}) => prof({ done: { w_lamp: DAY - 3 }, ...extra });

test('🧩 수수께끼 동굴은 날마다 다시 잠긴다 — 첫 문은 처음 연 날 그대로 · 오늘 연 것만 열림 · 바위 밀기 동굴은 한 번 열면 늘', () => {
  assert.deepEqual(DAILY_CAVES, ['w_cave1', 'w_cave3']);
  assert.ok(DAILY_CAVES.every((id) => CAVES.includes(id)) && !DAILY_CAVES.includes('w_cave2'));
  const p = prof();
  assert.deepEqual(caveRule(p, 'w_cave1', T), { ok: true, isNew: true, opened: true });
  assert.equal(p.isle.caves.w_cave1, DAY);
  assert.equal(p.isle.cday.w_cave1, DAY);
  assert.equal(caveOpen(p.isle, 'w_cave1', DAY), true);
  assert.deepEqual(caveRule(p, 'w_cave1', T + 1000), { ok: true, isNew: false, opened: false }, '같은 날 두 번은 안 셈');
  assert.equal(caveOpen(p.isle, 'w_cave1', DAY + 1), false, '다음 날은 다시 잠김');
  assert.deepEqual(caveRule(p, 'w_cave1', T2), { ok: true, isNew: false, opened: true }, '다음 날 다시 열기');
  assert.equal(p.isle.caves.w_cave1, DAY, '처음 연 날은 그대로(조개·지도)');
  assert.equal(p.isle.cday.w_cave1, DAY + 1);
  // 바위 밀기 동굴 — 문제가 없어 한 번 열면 그대로
  assert.deepEqual(caveRule(p, 'w_cave2', T), { ok: true, isNew: true, opened: true });
  assert.equal(p.isle.cday.w_cave2, undefined);
  assert.equal(caveOpen(p.isle, 'w_cave2', DAY + 30), true);
  assert.deepEqual(caveRule(p, 'w_cave2', T2), { ok: true, isNew: false, opened: false });
  // 옛 기록(v475까지 — cday 없음)은 오늘 잠김
  assert.equal(caveOpen({ caves: { w_cave1: DAY - 9 } }, 'w_cave1', DAY), false);
  assert.equal(caveOpen({ caves: { w_cave2: DAY - 9 } }, 'w_cave2', DAY), true);
  assert.deepEqual(caveRule(prof(), 'w_cave9', T), { ok: false, why: 'bad' });
  // 자물쇠를 어제 풀고 자정을 넘겨 문을 열면 — 오늘 문·열매를 주지 않는다 (Codex 340 P2)
  const late = prof({ caves: { w_cave1: DAY - 5 } });
  assert.deepEqual(caveRule(late, 'w_cave1', T2, DAY), { ok: false, why: 'late' });
  assert.equal(caveOpen(late.isle, 'w_cave1', DAY + 1), false);
  assert.deepEqual(caveRule(late, 'w_cave1', T2, DAY + 1), { ok: true, isNew: false, opened: true }, '그날 푼 자물쇠면 연다');
});

test('🍎 바람 열매 = 오늘 연 수수께끼 동굴 수 · 오늘 대결 ❤️ = 하트 칸 + 열매', () => {
  const isle = { cday: { w_cave1: DAY, w_cave3: DAY - 1 }, caves: { w_cave2: DAY - 5 } };
  assert.equal(fruitsOf(isle, DAY), 1);
  assert.equal(fruitsOf({ cday: { w_cave1: DAY, w_cave3: DAY } }, DAY), 2);
  assert.equal(fruitsOf({}, DAY), 0);
  assert.equal(bossHearts(isle, DAY), HEART_BASE + 1);
  const four = { w_beach: 1, w_cave1: 1, w_ledge: 1, w_ledge2: 1 };
  assert.equal(bossHearts({ shells: four, picks: { 1: { k: 'h', d: 1 } }, cday: { w_cave1: DAY, w_cave3: DAY } }, DAY), HEART_BASE + 1 + 2, '조개로 늘린 하트도');
  assert.equal(bossHearts({ shells: four, picks: { 1: { k: 's', d: 1 } } }, DAY), HEART_BASE, '💪 기력은 하트가 아니다');
});

test('🏆 지킴이 후보 — 명단에 있고 · 과목 전용 아님 · 전설·울트라비스트 아님 · 🔥 불꽃·🌿 풀·🐦 비행 · 겹치지 않음', () => {
  assert.equal(GUARDIANS.length, 11);
  assert.equal(new Set(GUARDIANS).size, GUARDIANS.length);
  for (const id of GUARDIANS) {
    const r = ROSTER.find((x) => x.id === id);
    assert.ok(r, `${id} 명단`);
    assert.ok(!r.subject, `${r.ko} 과목 전용 아님`);
    assert.ok(!isLegendary(id) && !isUltraBeast(id), `${r.ko} 전설 아님`);
    assert.ok((MON_TYPES[id] || []).some((t) => ['fire', 'grass', 'flying'].includes(t)), `${r.ko} 타입`);
  }
});

test('🏆 그날의 지킴이 — 같은 날은 같은 포켓몬 · 어제와 다르다 · 안 데리고 있는 포켓몬이 더 자주 · 열린 것만 · 하나도 없으면 0', () => {
  const none = () => false;
  assert.equal(GUARD_ANCHOR, Math.floor(Date.UTC(2026, 11, 1) / 86400000), '차례는 2026-12-01부터');
  for (let d = DAY; d < DAY + 60; d++) {
    const id = guardianOf(d, none);
    assert.ok(GUARDIANS.includes(id));
    assert.equal(guardianOf(d, none), id, '같은 날은 같다');
  }
  // 어제와 늘 다르다 — 고친 날(어제 날것과 같아 다음으로 넘긴 날) 뒤에도 · 데리고 있는 것·열린 것이 달라도 (Codex 340 P3 — 2027-04-18·19가 같았다)
  const sets = [[none, () => true], [(id) => id % 2 === 0, () => true], [(id) => [6, 3, 130].includes(id), (id) => id !== 12 && id !== 587], [none, (id) => [59, 136].includes(id)]];
  for (const [have, ok] of sets) {
    let prev = guardianOf(GUARD_ANCHOR - 1, have, ok);
    for (let d = GUARD_ANCHOR; d < GUARD_ANCHOR + 600; d++) {
      const id = guardianOf(d, have, ok);
      assert.notEqual(id, prev, `${d} 어제와 같음`);
      prev = id;
    }
  }
  const apr18 = Math.floor(Date.UTC(2027, 3, 18) / 86400000);
  assert.notEqual(guardianOf(apr18, none), guardianOf(apr18 + 1, none), '2027-04-18·19');
  assert.ok(GUARDIANS.includes(guardianOf(GUARD_ANCHOR - 40, none)), '시계가 첫날보다 앞이어도 하나는 고른다');
  const seen = new Set(Array.from({ length: 120 }, (_, k) => guardianOf(DAY + k, none)));
  assert.equal(seen.size, GUARDIANS.length, '넉 달이면 모두 한 번은 온다');
  // 셋만 안 데리고 있으면 — 그 셋이 넷 날 중 하나보다 훨씬 자주 (가중 3:1)
  const missing = new Set([6, 149, 373]);
  const have = (id) => !missing.has(id);
  let hits = 0;
  const N = 1000;
  for (let d = DAY; d < DAY + N; d++) if (missing.has(guardianOf(d, have))) hits += 1;
  assert.ok(hits / N > 0.35, `못 잡은 셋이 자주 (${hits}/${N} — 고르게면 3/11 ≈ 0.27)`);
  assert.equal(guardianOf(DAY, none, (id) => id === 12), 12, '열린 것이 하나면 그것(어제와 같아도)');
  assert.equal(guardianOf(DAY, none, () => false), 0);
});

test('⚔️ 대결 — 등불 뒤 · 첫 답에 지킴이를 박음 · 맞히면 체력 · 틀리면 ❤️ · 다 깎으면 이김 · ❤️를 다 쓰면 짐 · 하루 한 판', () => {
  const g = GUARDIANS[0];
  assert.deepEqual(bossAnswerRule(prof(), g, true, T), { ok: false, why: 'dark' }, '등불 전엔 없음');
  assert.deepEqual(bossAnswerRule(lit(), 25, true, T), { ok: false, why: 'bad' }, '지킴이가 아닌 포켓몬');
  const p = lit();
  let r = bossAnswerRule(p, g, true, T);
  assert.equal(r.ok, true);
  assert.deepEqual(r.boss, { d: DAY, id: g, hit: 1, miss: 0, r: '', c: 0, rv: '' });
  assert.equal(r.hearts, HEART_BASE);
  r = bossAnswerRule(p, GUARDIANS[1], false, T);
  assert.equal(r.boss.id, g, '박아 둔 지킴이 그대로(다른 창이 다른 포켓몬을 보고 있어도)');
  assert.equal(r.boss.miss, 1);
  for (let k = 0; k < BOSS_HP - 2; k++) bossAnswerRule(p, g, true, T);
  r = bossAnswerRule(p, g, true, T);
  assert.deepEqual(r.boss, { d: DAY, id: g, hit: BOSS_HP, miss: 1, r: 'w', c: 0, rv: '' }, '다섯 번 맞히면 이김');
  assert.deepEqual(bossAnswerRule(p, g, true, T), { ok: false, why: 'over', boss: r.boss }, '오늘은 끝');
  // 자정 — 화면이 연 날과 다르면 'late'(어제 지킴이로 오늘 판을 쓰지 않는다 · Codex 341 P2)
  assert.deepEqual(bossAnswerRule(lit(), g, true, T2, DAY), { ok: false, why: 'late' });
  assert.equal(bossAnswerRule(lit(), g, true, T2, DAY + 1).ok, true, '그날 연 판이면 그대로');
  // 다음 날은 새 판
  const r2 = bossAnswerRule(p, GUARDIANS[2], false, T2);
  assert.deepEqual(r2.boss, { d: DAY + 1, id: GUARDIANS[2], hit: 0, miss: 1, r: '', c: 0, rv: '' });
  // 짐 — 하트 셋(열매 없음)
  const q = lit();
  for (let k = 0; k < HEART_BASE - 1; k++) assert.equal(bossAnswerRule(q, g, false, T).boss.r, '');
  assert.equal(bossAnswerRule(q, g, false, T).boss.r, 'l', '❤️를 다 쓰면 짐');
  assert.equal(bossAnswerRule(q, g, true, T).why, 'over');
  // 🍎 열매 둘이면 다섯 번 틀려야 짐
  const f = lit({ cday: { w_cave1: DAY, w_cave3: DAY } });
  for (let k = 0; k < HEART_BASE + 1; k++) assert.equal(bossAnswerRule(f, g, false, T).boss.r, '', `${k}`);
  assert.equal(bossAnswerRule(f, g, false, T).boss.r, 'l');
});

test('🎯 이긴 판만 던질 기회 하나 — 예약 이름과 함께 빼면 c 1 · 두 번 못 뺌 · 같은 예약만 돌려줌 · 날이 바뀌면 그날로 끝 · 진 판·아직인 판은 없음', () => {
  const g = GUARDIANS[3];
  const p = lit();
  assert.deepEqual(bossTakeRule(p, T, 'r1'), { ok: false, why: 'none' }, '대결 전');
  for (let k = 0; k < BOSS_HP; k++) bossAnswerRule(p, g, true, T);
  assert.deepEqual(bossTakeRule(p, T, 'BAD NAME'), { ok: false, why: 'bad' }, '예약 이름 꼴');
  assert.deepEqual(bossTakeRule(p, T, 'r1'), { ok: true, id: g, d: DAY }, '저장된 기록의 지킴이·날');
  assert.equal(bossToday(p.isle, DAY).c, 1);
  assert.equal(bossToday(p.isle, DAY).rv, 'r1');
  assert.deepEqual(bossTakeRule(p, T, 'r2'), { ok: false, why: 'none' }, '두 번 못 뺌');
  assert.deepEqual(bossGiveBackRule(p, DAY, 'r9'), { ok: false, why: 'none' }, '다른 예약 이름으로는 못 돌려줌');
  assert.deepEqual(bossGiveBackRule(p, DAY), { ok: false, why: 'none' }, '이름 없이도 못 돌려줌');
  assert.deepEqual(bossGiveBackRule(p, DAY, 'r1'), { ok: true });
  assert.deepEqual([bossToday(p.isle, DAY).c, bossToday(p.isle, DAY).rv], [0, '']);
  assert.deepEqual(bossGiveBackRule(p, DAY, 'r1'), { ok: false, why: 'none' }, '돌려줄 게 없음');
  assert.deepEqual(bossTakeRule(p, T, 'r2'), { ok: true, id: g, d: DAY }, '돌려받은 뒤 다시');
  assert.deepEqual(bossGiveBackRule(p, DAY + 1, 'r2'), { ok: false, why: 'none' }, '다른 날 몫으로는 돌려주지 않는다');
  // 멈췄던 창 A의 옛 예약 — 다른 창 B가 되찾아(돌려받고) 다시 빼서 던진 뒤 A가 돌려줘도 B의 쓴 기회는 안 살아난다 (Codex 341 P1)
  const m = lit();
  for (let k = 0; k < BOSS_HP; k++) bossAnswerRule(m, g, true, T);
  assert.equal(bossTakeRule(m, T, 'a1').ok, true, 'A 뺌 — 창이 멈춤');
  assert.equal(bossGiveBackRule(m, DAY, 'a1').ok, true, 'B가 A의 묵은 줄을 돌려받음');
  assert.equal(bossTakeRule(m, T, 'b1').ok, true, 'B가 빼서 던짐(판정 — c 1 그대로)');
  assert.deepEqual(bossGiveBackRule(m, DAY, 'a1'), { ok: false, why: 'none' }, 'A가 깨어나 안 던지고 닫음 — 다른 예약');
  assert.deepEqual([bossToday(m.isle, DAY).c, bossToday(m.isle, DAY).rv], [1, 'b1']);
  assert.deepEqual(bossTakeRule(m, T, 'c1'), { ok: false, why: 'none' }, '세 번째 던지기 없음');
  // 깨어난 A가 던지기 전에 — 저장된 기록에서 예약이 그대로인지 (Codex 342 P1: 아니면 창을 닫는다)
  assert.deepEqual(bossHeldRule(m, DAY, 'b1'), { ok: true });
  assert.deepEqual(bossHeldRule(m, DAY, 'a1'), { ok: false, why: 'lost' }, 'A의 예약은 없어짐');
  assert.deepEqual(bossHeldRule(m, DAY + 1, 'b1'), { ok: false, why: 'lost' }, '다른 날');
  assert.deepEqual(bossHeldRule(lit(), DAY, ''), { ok: false, why: 'lost' });
  const before = JSON.stringify(m.isle);
  bossHeldRule(m, DAY, 'a1');
  assert.equal(JSON.stringify(m.isle), before, '보기만 하고 바꾸지 않는다');
  // 어제 뺀 기회가 늦게 돌아와도 오늘 던진 기회는 안 살아난다 (Codex 340 P1)
  const y = lit();
  for (let k = 0; k < BOSS_HP; k++) bossAnswerRule(y, g, true, T);
  assert.equal(bossTakeRule(y, T, 'y1').ok, true, '어제(DAY) 뺌 — 창은 열린 채');
  for (let k = 0; k < BOSS_HP; k++) bossAnswerRule(y, g, true, T2);
  assert.equal(bossTakeRule(y, T2, 'y2').ok, true, '오늘(DAY+1) 이기고 뺌');
  assert.deepEqual(bossGiveBackRule(y, DAY, 'y1'), { ok: false, why: 'none' }, '어제 몫 돌려주기 — 오늘 기록은 안 건드림');
  assert.equal(bossToday(y.isle, DAY + 1).c, 1);
  assert.deepEqual(bossTakeRule(y, T2, 'y3'), { ok: false, why: 'none' }, '오늘 두 번째 던지기 없음');
  assert.deepEqual(bossTakeRule(p, T2, 'r3'), { ok: false, why: 'none' }, '어제 이긴 판으로 오늘 던지지 못한다');
  const q = lit();
  for (let k = 0; k < HEART_BASE; k++) bossAnswerRule(q, g, false, T);
  assert.deepEqual(bossTakeRule(q, T, 'q1'), { ok: false, why: 'none' }, '진 판');
});

test('💾 고쳐 읽기·병합 — 깨진 지킴이 기록 · 이긴 판만 c · 체력을 다 깎았으면 이김 · 날은 늦은 쪽 · 같은 날은 이김>짐>아직·큰 수 · 동굴 연 날은 늦은 쪽 · 묶음·순서 같음', () => {
  assert.equal(isleOf({ boss: { d: 0, id: 6 } }).boss, null);
  assert.equal(isleOf({ boss: 'x' }).boss, null);
  assert.deepEqual(isleOf({ boss: { d: DAY, id: 6, hit: 99, miss: -3, r: 'z', c: 1, rv: 'ab1' } }).boss, { d: DAY, id: 6, hit: BOSS_HP, miss: 0, r: 'w', c: 1, rv: 'ab1' });
  assert.equal(isleOf({ boss: { d: DAY, id: 6, hit: 5, r: 'w', c: 1, rv: 'NOPE!' } }).boss.rv, '', '깨진 예약 이름');
  assert.equal(isleOf({ boss: { d: DAY, id: 6, hit: 5, r: 'w', c: 0, rv: 'ab1' } }).boss.rv, '', '기회를 안 뺐으면 이름 없음');
  const P = { boss: { d: DAY, id: 6, hit: 5, miss: 0, r: 'w', c: 1, rv: 'k2' } };
  const Q = { boss: { d: DAY, id: 6, hit: 5, miss: 0, r: 'w', c: 1, rv: 'k9' } };
  const R = { boss: { d: DAY, id: 6, hit: 5, miss: 0, r: 'w', c: 0 } };
  assert.equal(mergeIsle(mergeIsle(P, Q), R).boss.rv, 'k9');
  assert.deepEqual(mergeIsle(mergeIsle(P, Q), R).boss, mergeIsle(R, mergeIsle(Q, P)).boss, '예약 이름도 묶는 차례와 상관없이');
  assert.deepEqual(isleOf({ boss: { d: DAY, id: 6, hit: 2, miss: 1, r: 'l', c: 1, rv: '' } }).boss.c, 0, '진 판엔 기회가 없다');
  assert.deepEqual(isleOf({ cday: { w_cave1: DAY, w_cave2: DAY, w_x: DAY } }).cday, { w_cave1: DAY }, '수수께끼 동굴만');
  const a = { boss: { d: DAY, id: 6, hit: 3, miss: 2, r: '', c: 0 }, cday: { w_cave1: DAY - 1, w_cave3: DAY } };
  const b = { boss: { d: DAY, id: 6, hit: 1, miss: 3, r: 'l', c: 0 }, cday: { w_cave1: DAY } };
  const m = mergeIsle(a, b);
  assert.deepEqual(m.boss, { d: DAY, id: 6, hit: 3, miss: 3, r: 'l', c: 0, rv: '' }, '같은 날 — 짐이 아직보다 · 수는 큰 쪽(다른 기기로 한 판 더 못 함)');
  assert.deepEqual(m.cday, { w_cave1: DAY, w_cave3: DAY }, '연 날은 늦은 쪽');
  assert.deepEqual(mergeIsle(a, b), mergeIsle(b, a), '순서 바꿔도 같음');
  const old = { boss: { d: DAY - 1, id: 3, hit: 5, miss: 0, r: 'w', c: 0 } };
  assert.deepEqual(mergeIsle(old, a).boss, isleOf(a).boss, '늦은 날');
  const w = { boss: { d: DAY, id: 6, hit: 5, miss: 1, r: 'w', c: 1, rv: 'w1' } };
  assert.deepEqual(mergeIsle(b, w).boss.r, 'w', '이김이 짐보다');
  assert.equal(mergeIsle(b, w).boss.c, 1, '던진 기회는 다시 살아나지 않는다');
  const x = { boss: { d: DAY, id: 130, hit: 1, miss: 0, r: '', c: 0 } };
  const y = { boss: { d: DAY, id: 6, hit: 2, miss: 1, r: '', c: 0 } };
  assert.equal(mergeIsle(x, y).boss.id, 6, '박힌 번호 가운데 작은 쪽');
  assert.deepEqual(mergeIsle(x, y), mergeIsle(y, x));
  assert.deepEqual(mergeIsle(mergeIsle(a, b), x), mergeIsle(a, mergeIsle(b, x)), '묶어도 같음');
  // Codex 340 P2 — (6,3,0)·(3,0,2)·(130,4,0): 묶는 차례에 따라 지킴이가 6/130으로 갈렸다
  const A = { boss: { d: DAY, id: 6, hit: 3, miss: 0, r: '', c: 0 } };
  const B = { boss: { d: DAY, id: 3, hit: 0, miss: 2, r: '', c: 0 } };
  const C = { boss: { d: DAY, id: 130, hit: 4, miss: 0, r: '', c: 0 } };
  assert.deepEqual(mergeIsle(mergeIsle(A, B), C).boss, mergeIsle(A, mergeIsle(B, C)).boss);
  assert.deepEqual(mergeIsle(mergeIsle(C, A), B).boss, mergeIsle(A, mergeIsle(B, C)).boss);
  assert.equal(mergeIsle(A, mergeIsle(B, C)).boss.id, 3);
  assert.equal(mergeIsle({ boss: { d: DAY, id: 0, hit: 0, miss: 0 } }, C).boss.id, 130, '안 박힌 쪽은 빼고');
});

test('📤 섬 줄 — 지킴이 이김·짐 · 🎯 잡음·놓침 · 그것만 있는 날도 줄 · 하루 칸(DAILY_SUMS)', () => {
  const fm = (s) => `${Math.round(s / 60)}분`;
  assert.equal(ISLE_DAY.bossW, 'isleBossW');
  assert.equal(isleDayLine({ isleSec: 600, isleBossW: 1, isleCaught: 1 }, fm), '🏝️ 섬 탐험 10분 · 🏆 지킴이 이김 · 🎯 잡음');
  assert.equal(isleDayLine({ isleSec: 300, isleBossL: 1 }, fm), '🏝️ 섬 탐험 5분 · 🏆 지킴이 짐');
  assert.equal(isleDayLine({ isleBossW: 1, isleFled: 1 }, fm), '🏝️ 섬 탐험 0분 · 🏆 지킴이 이김 · 🎯 놓침');
  assert.equal(isleDayLine({ isleCave: 2, isleSec: 60 }, fm), '🏝️ 섬 탐험 1분 · 🧩 동굴 2');
  assert.match(src('js/db.js'), /'isleBossW', 'isleBossL', 'isleCaught', 'isleFled',/);
});

test('🔗 잇기 — 동굴(그날 자물쇠·연 날·🍎) · 등대 지킴이 칸 · 겨루기(답마다 저장·❤️·체력) · 🎯(띄우기 전에 빼고 · 안 던지면 돌려줌 · 열 때 정리) · 홈 띠 소식 · 키 · 잡기 창 층 · 판', () => {
  const v = src('js/isleview.js');
  const cave = body(v, 'async function openCave(id) {');
  assert.ok(cave.includes('if (caveOpen(me.isle, id, day)) { done(); return; }') && cave.includes('const lk = `${id}:${day}`;'), '그날 자물쇠 — 자정을 넘기면 새 자물쇠');
  assert.ok(cave.includes('if (r && r.ok && r.opened) me.log.put({ [ISLE_DAY.cave]: 1 });'), '📤 동굴은 그날 연 수');
  assert.ok(cave.includes('done(!!r.opened);') && cave.includes("'🍎 바람 열매를 챙겼어요 — 오늘 등대 지킴이와 겨룰 때 ❤️ 한 칸 더!'"));
  assert.ok(cave.includes("`${me.isle.caves[id] ? '새 수수께끼가 걸렸어요! ' : ''}수수께끼 ${LOCKS}개를 풀면 문이 열려요."));
  assert.ok(v.includes('caves: cavesNow(me.isle)') && body(v, 'function cavesNow(isle) {').includes('w_cave1: isle.cday.w_cave1 === d, w_cave2: !!isle.caves.w_cave2, w_cave3: isle.cday.w_cave3 === d'), '그림 — 수수께끼 동굴은 오늘 연 것만 열린 문');
  assert.ok(body(v, 'function openLight() {').includes('bossAt(card, paint); // 🏆 오늘의 지킴이 (v476)'), '등불을 켠 뒤 등대 카드에');
  const at = body(v, 'function bossAt(card, repaint) {');
  assert.ok(at.includes("btn('il-go il-boss-go', '⚔️ 지킴이와 겨루기', () => openBoss())") && at.includes("if (!b.c) card.appendChild(btn('il-go il-boss-go', '🎯 몬스터볼 던지기', () => throwBoss(repaint)));"));
  const ob = body(v, 'async function openBoss() {');
  assert.ok(ob.includes("for (let t = 0; t < 3 && !(r && (r.ok || r.why === 'over' || r.why === 'late')); t++)"), '답은 누른 때 저장 · 안 되면 두 번 더');
  assert.ok(ob.includes('me.log.put({ [ISLE_Q[s][0]]: 1, [ISLE_Q[s][1]]: good ? 1 : 0 });'), '과목마다 낸 문제·맞힌 문제');
  assert.ok(ob.includes("if (r && r.ok && r.boss.r && !b.r) me.log.put({ [r.boss.r === 'w' ? ISLE_DAY.bossW : ISLE_DAY.bossL]: 1 });"), '📤 이김·짐 — 결과가 난 그 답에서 한 번');
  assert.ok(ob.includes('const found = ready ? nextQ(me, 2) : null;'), '등대 옆 동굴과 같은 단계');
  assert.ok(ob.includes('`💨') && ob.includes('잃은 것은 없어요'), '져도 잃는 것 없음');
  const tb = body(v, 'async function throwBoss(after) {');
  assert.ok(tb.includes('const rid = newRid();') && tb.indexOf('taken = await isleBossTake(rid);') < tb.indexOf('openCatch({'), '띄우기 전에 예약 이름과 함께 뺀다');
  assert.ok(tb.includes('const day = taken.d;') && tb.includes('const id = taken.id;') && tb.includes('hold: holdsFor(day).track(rid)'), '저장된 기록의 지킴이·날로 장부·후보 (Codex 341 P2)');
  assert.ok(tb.indexOf('taken = await isleBossTake(rid);') < tb.indexOf('url = await ensureArt(id)'), '그림은 저장된 지킴이 것');
  assert.ok(v.includes('const giveBackFor = (day) => async (rid) => {') && v.includes('isleBossGiveBack(day, rid)'), '그 예약만 돌려준다');
  assert.ok(src('js/throwhold.js').split('r = await giveBack(rid);').length === 3, '장부가 줄 이름을 건넨다(돌려주기·정리 둘 다)');
  assert.ok(ob.includes("if (dayNo() !== day) { openBoss(); return; }") && ob.includes('r = await isleBossAnswer(gid, good, day);') && ob.includes("if (r && r.why === 'late') { if (alive()) openBoss(); return; }"), '겨루기 자정 — 오늘 지킴이로 새 판');
  assert.ok(tb.includes('st.hold.judged();') && tb.includes('const r = catchAttempt(cid, Math.random, opts);'), '판정 순간 장부 줄 지움');
  assert.ok(tb.includes('if (r && r.threw === false && !st.threw) st.hold.refund(giveBackFor(day))'), '안 던지고 닫으면 돌려줌 — 뺀 날 몫으로');
  assert.ok(tb.includes('const st = { threw: false, hold: holdsFor(day).track(rid), day, rid };'), '장부는 그날 것 · 예약 이름');
  const ch = body(v, 'async function checkHeld() {');
  assert.ok(ch.includes('r = await isleBossHeld(st.day, st.rid);') && ch.includes('closeCatch();') && ch.includes('st.lost = true;') && ch.includes("if (sheetGen === g && (me.sheet === 'light' || me.sheet === 'boss')) openLight();"), '깨어난 창 — 예약을 잃었으면 던지기 전에 창을 닫는다 (Codex 342 P1)');
  assert.ok(ch.includes("for (let t = 0; t < 3 && !(r && (r.ok || r.why === 'lost')); t++)") && ch.indexOf('closeCatch(); // 확인이 끝날 때까지') < ch.indexOf('r = await isleBossHeld('), '확인하는 동안은 창을 내린다 — 판정은 확인 뒤 다시 띄운 창에서만 (Codex 344 P2)');
  assert.ok(ch.includes('if (r && r.ok) {\n    if (U === me && !isCatchOpen()) { try { st.show(); return; }') && ch.includes('if (!me || U !== me) return;'), '내 예약이면 같은 예약으로 다시 띄움 · 다른 회차는 안 건드림 (Codex 344 P2)');
  assert.ok(body(v, 'function settleLostIsleCatch() {').includes('if (!catching || !st || st.checking || isCatchOpen()) return Promise.resolve();'), '확인하느라 내린 창은 잃은 것이 아니다');
  assert.ok(tb.includes('st.show = () => openCatch({') && tb.includes('    st.show();'), '창 띄우기를 다시 쓸 수 있게');
  assert.ok(ch.includes('if (lost) st.hold.judged();') && ch.includes('await st.hold.refund(giveBackFor(st.day))'), '잃었으면 장부 붙잡기만 놓고 · 확인을 못 했으면 내 예약을 돌려줌 (Codex 343 P3)');
  assert.ok(v.includes("if (document.hidden) markAway(); else wakeCheck(); });") && v.includes("window.addEventListener('focus', wakeCheck);") && body(v, 'function wakeCheck() {').includes('if (away >= AWAY_MS) checkHeld();'), '오래 떠났다 돌아올 때만(잠깐 오간 초점은 그대로)');
  assert.ok(tb.includes('if (now - st.lastTick >= AWAY_MS) checkHeld();'), '이벤트 없이 잠들었다 깨도 — 맥박 사이로');
  assert.ok(v.includes('if (!U || isCatchOpen() || (catchSt && catchSt.checking)) return;'), '확인하느라 창을 내린 동안 섬은 키를 안 받는다');
  assert.ok(tb.includes('if (st.lost) return { caught: false,') && tb.indexOf('if (st.lost)') < tb.indexOf('st.hold.judged();'), '잃은 예약은 판정·기록하지 않는다');
  assert.match(src('js/xp.js'), /export function isleBossHeld\(day, rid\) \{\n {2}return houseDo\(/);
  assert.ok(tb.includes('me.log.put(r && r.caught ? { [ISLE_DAY.caught]: 1 } : { [ISLE_DAY.fled]: 1 });'));
  assert.ok(tb.includes('candidates: [{ id, ko: monKo(id), url }]'), '후보는 지킴이 하나');
  assert.ok(v.includes("const HOLD_KEY = 'shincoach.isle.throwHolds.';") && v.includes('settleLostIsleCatch().then(() => settleIsleHolds()).catch(() => 0);'), '열 때 남은 기회 정리');
  const sh = body(v, 'function settleIsleHolds() {');
  assert.ok(sh.includes('key !== `${HOLD_KEY}${today}`) ls.removeItem(key);') && sh.includes('return holdsFor(today).settle(giveBackFor(today));'), '지난날 장부는 지우고 오늘 것만 돌려줌');
  assert.ok(src('js/xp.js').includes('return houseDo((p) => isleBossGiveBackRule(p, day, rid));'));
  assert.ok(cave.includes('try { r = await isleCave(id, day); }') && cave.includes("if (r && r.why === 'late') { if (alive()) openCave(id); return; }") && cave.includes("if (dayNo() !== day) { openCave(id); return; } // 자정"), '자정 — 새 날의 자물쇠부터');
  assert.ok(ob.includes("if (me.sheet === 'light') openLight();"), '「다음」을 안 누르고 내려가도 등대가 새 기록');
  assert.ok(tb.startsWith('async function throwBoss(after) {\n  await settleLostIsleCatch();') && tb.includes('catchSt = st;'), '소식 없이 닫힌 잡기 창 — 안 던졌으면 돌려줌');
  const hn = body(v, 'function homeNews() {');
  assert.ok(hn.includes("if (!isle.done.w_lamp) return '바람 섬이 기다려요 — 이어서 탐험해요';") && hn.includes('`🏆 오늘은 ${ga(monKo(gid))} 등대에 왔어요`'), '등불 뒤에 소식');
  assert.ok(!/\d+\s*(번|개|마리|판)\s*남|남은|남았/.test(hn + at + ob), '셈 문구 없음');
  assert.ok(v.includes("boss: '🏆 지킴이'"), '블랙박스 자리');
  const css = src('css/style.css');
  assert.ok(css.includes('body:has(> #il-isle:not([hidden])) #catch { z-index: 70; }'), '잡기 창은 섬 위(섬 66 · 잡기 62)');
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce) { .il-hit, .il-hurt { animation: none; } }'));
  assert.match(src('js/xp.js'), /export function isleBossAnswer\(want, right, day = 0\) \{\n {2}return houseDo\(/);
  const ver = (re, s) => Number((re.exec(s) || [])[1]);
  assert.ok(ver(/const CACHE_VERSION = 'v(\d+)';/, src('sw.js')) >= 476 && ver(/export const APP_VERSION = 'v(\d+)';/, src('js/version.js')) >= 476, 'v476 이상');
  for (const f of ['js/isle.js', 'js/isleview.js']) assert.doesNotMatch(src(f), /zelda|젤다|hyrule|하이랄|야생의 숨결/i, f);
});
