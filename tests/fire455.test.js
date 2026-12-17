// 🔥 연속 학습 하나로 (v455 · 2026-12-16 아버님 「과목 기준을 매일 채우면 화면 위에 🔥와 연속 날 수」 → 「추천대로」) — node --test tests/fire455.test.js
// 넷 가운데 하나(영어 20문장 · 수학 10문제 · 국어 글 한 편 · 논술 한 판) · 🛡️ 불씨 지킴이(7일마다 하나 · 둘까지) · 🎂 생일 날은 저절로 ·
// 🎁 30일·60일 선물 = 생일 파티에서 고르지 않은 둘 · 아이 화면에 끊김·빠진 날·남은 수 말은 없다
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIRE_NEED, SHIELD_EVERY, SHIELD_MAX, FIRE_GIFT_DAYS, FIRE_KO, fireWhy, fireDayOk, bdayFireDays, fireOkDays, fireWalk, giftEntry, fireGiftNow, fireGiftLeft, fireGiftRule, fireState, fireMdLine } from '../js/fire.js';
import { bdayConfOf, bdayOf, mergeBday, bdaySeenRule, bdayPickRule, dayNumOf } from '../js/bday.js';
import { GIFT_IDS } from '../js/pokemon.js';
import { initProfile, reloadProfile, houseDo, getProfileSnapshot, bdaySeen, bdayPick, fireGift } from '../js/xp.js';
import { houseStartRule } from '../js/house.js';
import { emptyProfile, cloneProfile, mergeStatRecord, emptyDaily, applyDailyDelta, getDaily } from '../js/db.js';
import { usageFiles } from '../js/upload.js';
import { streakLine } from '../js/korday.js';
import { newerIn, stringsOf } from './emojiver.js';

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const HEAT = 485;
const PAO = 1002;
const REGI = 894;
const T0 = Date.UTC(2026, 2, 14, 7); // 시험용 날 — 실제 생일 날짜는 공개 저장소에 쓰지 않는다
const CONF = bdayConfOf([{ id: 'b2026', date: '2026-03-14', name: '진우', from: '아빠·엄마', msg: '사랑해!', mons: [HEAT, PAO, REGI], candles: 4 }], GIFT_IDS);
/** 'YYYY-MM-DD'에서 k일 뒤 */
const plus = (key, k) => new Date((dayNumOf(key) + k) * 86400000).toISOString().slice(0, 10);
/** 날 목록 → 날 번호 Set */
const daysOf = (...keys) => new Set(keys.map((k) => dayNumOf(k)));
/** start부터 n일 이어진 날 */
const run = (start, n) => Array.from({ length: n }, (_, i) => plus(start, i));
/** 수학 10문제를 푼 하루 기록 */
const mathDay = (date) => ({ ...emptyDaily(date), mathQ: 10 });
/** 생일을 보고 고른 프로필 */
function picked(mon = PAO) {
  const p = cloneProfile({ ...emptyProfile(), partner: 25, caught: { 25: 1 } });
  bdaySeenRule(p, CONF, T0);
  bdayPickRule(p, CONF, mon, T0 + 1);
  return p;
}

test('🔥 기준 — 넷 가운데 하나: 영어 20문장 · 수학 10문제 · 국어 글 한 편 · 논술 한 판 (모자라면 아님) · 저장 전 영어 문장 수도', () => {
  assert.deepEqual(FIRE_NEED, { en: 20, math: 10, kor: 1, ns: 1 });
  const d = emptyDaily('2026-12-01');
  assert.deepEqual(fireWhy(d), []);
  assert.equal(fireDayOk(d), false);
  assert.deepEqual(fireWhy({ ...d, doneKeys: Array.from({ length: 19 }, (_, i) => `k${i}`) }), []);
  assert.deepEqual(fireWhy({ ...d, doneKeys: Array.from({ length: 20 }, (_, i) => `k${i}`) }), ['en']);
  assert.deepEqual(fireWhy(d, 19), []);
  assert.deepEqual(fireWhy(d, 20), ['en'], '플레이어가 들고 있는 오늘 문장 수(저장 전)');
  assert.deepEqual(fireWhy({ ...d, mathQ: 9 }), []);
  assert.deepEqual(fireWhy({ ...d, mathQ: 10 }), ['math']);
  assert.deepEqual(fireWhy({ ...d, korReads: 1 }), ['kor']);
  assert.deepEqual(fireWhy({ ...d, nsRounds: 1 }), ['ns']);
  assert.deepEqual(fireWhy({ ...d, korStreak: 1 }), ['kor'], '🔥 국어 보너스를 받은 날(옛 기록)도 국어로');
  assert.deepEqual(fireWhy({ ...d, mathQ: 12, korReads: 2, nsRounds: 1 }), ['math', 'kor', 'ns']);
  assert.deepEqual(fireWhy({ ...d, matches: 5, puzzles: 9, korMatches: 3 }), [], '🔤 낱말·🧩 퍼즐만 한 날은 아니다');
  assert.deepEqual(fireWhy(null), []);
  assert.deepEqual(fireWhy({ mathQ: '10' }), ['math'], '글자 수도 수로');
  assert.deepEqual(Object.keys(FIRE_KO), ['en', 'math', 'kor', 'ns']);
});

test('🔥 날 수 — 어제까지 이어 온 날 + 오늘 켜졌으면 1 · 오늘 아직이면 회색(어제까지) · 0일이면 0 · 깨진 날은 0', () => {
  const today = '2026-12-10';
  const ok = daysOf(...run('2026-12-07', 3)); // 7·8·9
  assert.deepEqual({ ...fireWalk(ok, today, false) }, { days: 3, base: 3, lit: false, shields: 0, best: 3, bestSince: 3, gotShield: false });
  const lit = fireWalk(ok, today, true);
  assert.equal(lit.days, 4);
  assert.equal(lit.lit, true);
  assert.equal(lit.base, 3);
  assert.equal(fireWalk(new Set(), today, false).days, 0);
  assert.equal(fireWalk(new Set(), today, true).days, 1);
  assert.equal(fireWalk(daysOf('2026-12-08'), today, false).days, 0, '어제 공부 안 했고 지킴이도 없으면 0부터');
  assert.equal(fireWalk(daysOf(today), today, false).lit, true, '오늘이 공부한 날 모음에 있으면(생일·국어 옛 날) 켜짐');
  assert.equal(fireWalk(ok, 'bad', true).days, 0);
  assert.equal(fireWalk(daysOf('2026-12-11', '2026-12-12'), today, false).days, 0, '오늘 뒤 날은 세지 않는다');
  assert.equal(fireWalk(daysOf(...run('2026-11-28', 12)), today, false).days, 12, '달을 넘겨도');
  assert.equal(fireWalk(daysOf(...run('2025-12-25', 10)), '2026-01-03', true).days, 10, '해를 넘겨도');
});

test('🛡️ 불씨 지킴이 — 7일마다 하나(둘까지) · 공부 안 한 날이 지나가면 하나를 써서 날 수를 지킨다(늘지는 않음) · 없으면 0부터', () => {
  assert.equal(SHIELD_EVERY, 7);
  assert.equal(SHIELD_MAX, 2);
  const s = '2026-11-01';
  // 7일 → 🛡️1 · 8일째 쉼 → 🛡️0, 7 그대로 · 9일째 공부 → 8
  const ok = daysOf(...run(s, 7), plus(s, 8));
  const w = fireWalk(ok, plus(s, 9), false);
  assert.equal(w.days, 8);
  assert.equal(w.shields, 0);
  // 지킴이 없이 쉬면 0부터
  const w2 = fireWalk(daysOf(...run(s, 6), plus(s, 7 + 1)), plus(s, 9), false);
  assert.equal(w2.days, 1, '6일 뒤 하루 쉼(지킴이 없음) → 다음 날 1부터');
  // 21일 → 🛡️ 둘에서 멈춤
  assert.equal(fireWalk(daysOf(...run(s, 21)), plus(s, 21), false).shields, 2);
  // 🛡️ 둘이면 이틀 쉬어도 지킨다 · 사흘째엔 0부터
  const two = daysOf(...run(s, 14));
  assert.equal(fireWalk(two, plus(s, 16), false).days, 14, '이틀 쉼 — 지킴이 둘을 씀');
  assert.equal(fireWalk(two, plus(s, 16), false).shields, 0);
  assert.equal(fireWalk(two, plus(s, 17), false).days, 0, '사흘 쉼 — 0부터');
  assert.equal(fireWalk(daysOf(...run(s, 14), plus(s, 17)), plus(s, 18), false).days, 1, '사흘 쉰 뒤 다시 공부 → 1');
  // 오늘 켜서 7일 → 그 자리에서 🛡️ (내일 걸을 때와 같은 수)
  const six = daysOf(...run(s, 6));
  const t7 = fireWalk(six, plus(s, 6), true);
  assert.equal(t7.days, 7);
  assert.equal(t7.shields, 1);
  assert.equal(t7.gotShield, true);
  assert.equal(fireWalk(daysOf(...run(s, 7)), plus(s, 7), false).shields, 1, '다음 날 걸어도 같은 수');
  assert.equal(fireWalk(six, plus(s, 6), false).gotShield, false);
  assert.equal(fireWalk(daysOf(...run(s, 13)), plus(s, 13), true).gotShield, true, '14일째');
  assert.equal(fireWalk(daysOf(...run(s, 20)), plus(s, 20), true).gotShield, false, '21일째 — 이미 둘');
  // 날 수는 지킴이로 지킨 날을 세지 않는다
  const kept = daysOf(...run(s, 7), ...run(plus(s, 8), 3));
  assert.equal(fireWalk(kept, plus(s, 11), false).days, 10);
});

test('🔥 공부한 날 모음 — 하루 기록 · 국어 옛 날(프로필 읽은 기록) · 🎂 파티를 본 해의 생일 날(공부 안 해도)', () => {
  const list = [mathDay('2026-03-12'), emptyDaily('2026-03-13'), { ...emptyDaily('2026-03-10'), nsRounds: 1 }];
  const p = cloneProfile({ ...emptyProfile(), korReads: [{ c: 'K1', t: T0, d: dayNumOf('2026-03-09'), n: 3, s: 10 }] });
  const ok = fireOkDays(list, p);
  assert.equal(ok.has(dayNumOf('2026-03-12')), true);
  assert.equal(ok.has(dayNumOf('2026-03-13')), false);
  assert.equal(ok.has(dayNumOf('2026-03-10')), true);
  assert.equal(ok.has(dayNumOf('2026-03-09')), true, '국어 옛 날');
  assert.deepEqual(bdayFireDays(p), []);
  const q = picked();
  assert.deepEqual(bdayFireDays(q), ['2026-03-14']);
  assert.equal(fireOkDays([], q).has(dayNumOf('2026-03-14')), true, '생일 날은 저절로');
  assert.equal(fireWalk(fireOkDays(list, q), '2026-03-14', false).lit, true, '생일 당일 — 공부 안 해도 켜짐');
  const notSeen = cloneProfile({ ...emptyProfile(), bday: { b2026: { date: '2026-03-14' } } });
  assert.deepEqual(bdayFireDays(notSeen), [], '파티를 안 본 기록은 아님');
  assert.equal(fireOkDays(null, null).size, 0);
});

test('🎁 선물 날 셈은 그 생일부터 — 생일 전 이어 온 날도 이어 센다 · since가 깨지면 0', () => {
  const ok = daysOf(...run('2026-03-01', 20)); // 3/1~3/20
  const w = fireWalk(ok, '2026-03-21', false, '2026-03-14');
  assert.equal(w.best, 20);
  assert.equal(w.bestSince, 20, '생일 전 13일 + 생일부터 7일 = 이어진 20');
  const old = daysOf(...run('2026-01-01', 40), ...run('2026-03-14', 3));
  const w2 = fireWalk(old, '2026-03-17', false, '2026-03-14');
  assert.equal(w2.best, 40);
  assert.equal(w2.bestSince, 3, '생일 전에 끝난 40일은 선물에 안 친다');
  assert.equal(fireWalk(old, '2026-03-17', false, 'bad').bestSince, 0);
  assert.equal(fireWalk(old, '2026-03-17', true, '2026-03-14').bestSince, 4, '오늘 켜면 오늘까지');
});

test('🎁 30일·60일 선물 — 생일에 고른 뒤에만 · 30일에 남은 둘 가운데 하나 · 60일에 마지막 하나 · 차례 · 한 번', () => {
  assert.deepEqual(FIRE_GIFT_DAYS, [30, 60]);
  const none = cloneProfile(emptyProfile());
  assert.equal(giftEntry(none), null);
  assert.equal(fireGiftNow(none, 99), null);
  assert.equal(fireGiftLeft(none), false);
  const seenOnly = cloneProfile({ ...emptyProfile() });
  bdaySeenRule(seenOnly, CONF, T0);
  assert.equal(fireGiftNow(seenOnly, 99), null, '아직 안 골랐으면 선물도 기다린다');
  const p = picked(PAO);
  assert.equal(fireGiftLeft(p), true);
  assert.equal(fireGiftNow(p, 29), null);
  assert.deepEqual(fireGiftNow(p, 30), { id: 'b2026', step: 30, choices: [HEAT, REGI] });
  assert.deepEqual(fireGiftRule(p, 'b2026', 30, HEAT, 29, T0 + 5), { ok: false, why: 'wait' });
  assert.deepEqual(fireGiftRule(p, 'b2026', 60, HEAT, 99, T0 + 5), { ok: false, why: 'wait' }, '60일은 30일 선물 뒤');
  assert.deepEqual(fireGiftRule(p, 'b2026', 30, PAO, 30, T0 + 5), { ok: false, why: 'bad' }, '생일에 고른 친구는 아님');
  assert.deepEqual(fireGiftRule(p, 'b2026', 30, 25, 30, T0 + 5), { ok: false, why: 'bad' });
  assert.deepEqual(fireGiftRule(p, 'b2026', 45, HEAT, 99, T0 + 5), { ok: false, why: 'bad' });
  assert.deepEqual(fireGiftRule(p, 'nope', 30, HEAT, 99, T0 + 5), { ok: false, why: 'bad' });
  assert.deepEqual(fireGiftRule(p, 'b2026', 30, HEAT, 30, 0), { ok: false, why: 'save' });
  const r = fireGiftRule(p, 'b2026', 30, REGI, 31, T0 + 5);
  assert.deepEqual(r, { ok: true, mon: REGI, had: false, step: 30 });
  assert.equal(p.caught[REGI], 1);
  assert.equal(p.partner, 25, '파트너는 그대로');
  assert.equal(p.bday.b2026.f30, REGI);
  assert.equal(p.bday.b2026.f30at, T0 + 5);
  assert.deepEqual(fireGiftRule(p, 'b2026', 30, HEAT, 31, T0 + 6), { ok: false, why: 'done', mon: REGI });
  assert.equal(fireGiftNow(p, 59), null);
  assert.deepEqual(fireGiftNow(p, 60), { id: 'b2026', step: 60, choices: [HEAT] });
  assert.equal(fireGiftLeft(p), true);
  assert.deepEqual(fireGiftRule(p, 'b2026', 60, HEAT, 60, T0 + 7), { ok: true, mon: HEAT, had: false, step: 60 });
  assert.equal(p.bday.b2026.f60, HEAT);
  assert.equal(fireGiftNow(p, 999), null);
  assert.equal(fireGiftLeft(p), false);
  const nop = cloneProfile({ ...emptyProfile() });
  bdaySeenRule(nop, CONF, T0);
  bdayPickRule(nop, CONF, HEAT, T0 + 1);
  nop.partner = null;
  fireGiftRule(nop, 'b2026', 30, PAO, 30, T0 + 2);
  assert.equal(nop.partner, PAO, '파트너가 없으면 선물 친구가 파트너(생일 선물과 같은 규칙)');
});

test('🎂 생일 기록 고쳐 읽기 — f30·f60은 보여 준 셋 안·고른 것과 다름·60은 30 뒤에만 · 없으면 칸을 만들지 않는다(옛 꼴 그대로)', () => {
  const base = { seen: T0, pick: PAO, at: T0 + 1, date: '2026-03-14', offer: [HEAT, PAO, REGI], deco: 1 };
  assert.deepEqual(bdayOf({ b2026: base }).b2026, base, '선물이 없으면 v453 꼴 그대로');
  assert.equal(bdayOf({ b2026: { ...base, f30: PAO, f30at: 5 } }).b2026.f30, undefined, '보통 읽기 — 고른 것과 같으면 버림(깨진 기록을 받은 선물로 만들지 않게 · Codex 288 P2 · 겹침 고치기는 병합 안에서만)');
  assert.equal(bdayOf({ b2026: { ...base, f30: 25, f30at: 5 } }).b2026.f30, undefined, '셋 밖이면 버림');
  assert.equal(bdayOf({ b2026: { ...base, f60: HEAT, f60at: 5 } }).b2026.f60, undefined, '30 없이 60만이면 버림');
  assert.equal(bdayOf({ b2026: { ...base, f30: HEAT, f60: HEAT } }).b2026.f60, undefined, '30과 같은 60은 버림');
  assert.equal(bdayOf({ b2026: { ...base, pick: 0, f30: HEAT } }).b2026.f30, undefined, '고르기 전 선물은 버림');
  const full = bdayOf({ b2026: { ...base, f30: HEAT, f30at: 7, f60: REGI, f60at: 9 } }).b2026;
  assert.deepEqual([full.f30, full.f30at, full.f60, full.f60at], [HEAT, 7, REGI, 9]);
});

test('🔀 병합 — 선물은 먼저 받은 쪽 · 한쪽만 받았으면 그쪽 · 어느 차례로 합쳐도 같다 · 옛 백업이 받은 선물을 지우지 않는다 · 💾 프로필 백업 병합에도', () => {
  const base = { seen: T0, pick: PAO, at: T0 + 1, date: '2026-03-14', offer: [HEAT, PAO, REGI], deco: 0 };
  const a = { b2026: { ...base, f30: HEAT, f30at: 100 } };
  const b = { b2026: { ...base, f30: REGI, f30at: 50 } };
  const old = { b2026: { ...base } };
  assert.equal(mergeBday(a, b).b2026.f30, REGI);
  assert.deepEqual(mergeBday(a, b), mergeBday(b, a));
  assert.equal(mergeBday(a, old).b2026.f30, HEAT, '옛 백업이 지우지 않는다');
  assert.deepEqual(mergeBday(old, a), mergeBday(a, old));
  const tie = { b2026: { ...base, f30: REGI, f30at: 100 } };
  assert.equal(mergeBday(a, tie).b2026.f30, HEAT, '같은 때면 작은 번호');
  assert.deepEqual(mergeBday(a, tie), mergeBday(tie, a));
  const a60 = { b2026: { ...base, f30: HEAT, f30at: 100, f60: REGI, f60at: 200 } };
  assert.equal(mergeBday(a60, a).b2026.f60, REGI);
  assert.deepEqual(mergeBday(a60, old), mergeBday(old, a60));
  const p = picked(PAO);
  fireGiftRule(p, 'b2026', 30, HEAT, 30, T0 + 5);
  const before = cloneProfile({ ...picked(PAO), updatedAt: T0 + 99999 }); // 선물 전 백업(코인은 이쪽이 최근)
  const m = mergeStatRecord('profile', { id: 'profile', ...before }, { id: 'profile', ...p, updatedAt: T0 });
  assert.equal(m.bday.b2026.f30, HEAT, '옛 백업이 받은 선물을 지우지 않는다');
  const c = cloneProfile(p);
  assert.equal(c.bday.b2026.f30, HEAT, '복사에도 따라간다');
});

test('💾 xp 잇기 — 생일에 고른 뒤 30일 선물을 받으면 저장되고 다시 읽어도 남는다 · 또 받기는 done · 날이 모자라면 wait', async () => {
  await initProfile();
  await houseDo(houseStartRule);
  assert.equal((await bdaySeen(CONF)).ok, true);
  assert.equal((await bdayPick(CONF, PAO)).ok, true);
  assert.deepEqual(await fireGift('b2026', 30, HEAT, 12), { ok: false, why: 'wait' });
  const r = await fireGift('b2026', 30, HEAT, 30);
  assert.equal(r.ok, true);
  assert.equal(r.mon, HEAT);
  assert.deepEqual(await fireGift('b2026', 30, REGI, 30), { ok: false, why: 'done', mon: HEAT });
  await reloadProfile();
  const pf = getProfileSnapshot();
  assert.equal(pf.caught[HEAT], 1);
  assert.equal(pf.bday.b2026.f30, HEAT);
  assert.deepEqual(fireGiftNow(pf, 60), { id: 'b2026', step: 60, choices: [REGI] });
});

test('🗄️ 하루 기록 — 축하 칸 fireLit(병합 큰 쪽) · 쓰고 나면 shincoach:daily 알림(창이 있을 때만)', async () => {
  assert.equal(emptyDaily('2026-12-01').fireLit, 0);
  const got = [];
  const had = globalThis.window;
  globalThis.window = { dispatchEvent: (e) => { got.push(e); return true; } };
  try {
    await applyDailyDelta('2026-12-02', { mathQ: 10 });
  } finally {
    if (had === undefined) delete globalThis.window; else globalThis.window = had;
  }
  assert.equal(got.length, 1);
  assert.equal(got[0].type, 'shincoach:daily');
  assert.deepEqual(got[0].detail, { date: '2026-12-02' });
  const d = await getDaily('2026-12-02');
  assert.equal(fireDayOk(d), true);
  await applyDailyDelta('2026-12-03', { mathQ: 1 }); // 창이 없으면 조용히
  const m = mergeStatRecord('daily', { ...emptyDaily('2026-12-04'), fireLit: 1 }, { ...emptyDaily('2026-12-04') });
  assert.equal(m.fireLit, 1, '옛 백업으로 축하를 또 보이지 않는다');
});

test('📤 기록 — 🕒 사용 기록 머리에 🔥 줄 · 날마다 채운 기준 · 아버님 줄(날 수·오늘·지킴이·선물)', () => {
  const today = '2026-03-20';
  const list = [...run('2026-03-10', 10).map((k) => mathDay(k)), { ...emptyDaily(today), korReads: 1, doneKeys: Array.from({ length: 20 }, (_, i) => `k${i}`) }];
  const p = picked(PAO);
  const s = fireState(list, p, today);
  assert.equal(s.days, 11);
  assert.equal(s.lit, true);
  assert.deepEqual(s.why, ['en', 'kor']);
  assert.equal(s.shields, 1);
  const line = fireMdLine(list, p, today);
  assert.match(line, /^🔥 연속 공부 11일 \(오늘 켬 — 영어·국어\) · 🛡️ 불씨 지킴이 1개 · 🎁 생일부터 센 가장 긴 연속 \d+일 \(선물 30·60일\)$/);
  assert.match(fireMdLine([], cloneProfile(emptyProfile()), today), /^🔥 연속 공부 0일 \(오늘 아직\) · 🛡️ 불씨 지킴이 0개$/);
  const files = usageFiles(list, today, [], '앱 판 v455', line);
  const text = files[0].text;
  assert.equal(text.split('\n')[2], line, '🏷️ 줄 바로 아래');
  assert.match(text, /- 🔥 = 과목을 합친 연속 공부\(v455\)/);
  assert.match(text, /- 03-20: .*🔥 영어·국어$/m);
  assert.match(text, /- 03-19: .*🔥 수학$/m);
  assert.doesNotMatch(usageFiles(list, today, [], '').at(0).text, /^🔥 연속/m, '줄을 못 만들면 머리 줄 없이');
});

test('📚 국어·논술 끝 줄 — 날 수는 과목을 합친 🔥(fire) · 없으면 옛 국어 날 수 · 끊김 말 없음', () => {
  assert.equal(streakLine({ days: 3, xp: 20, coin: 15, fire: 12 }), '🔥 12일 연속 공부! ⚡+20 💰+15');
  assert.equal(streakLine({ days: 3, xp: 20, coin: 15 }), '🔥 3일 연속 공부! ⚡+20 💰+15');
  assert.equal(streakLine({ days: 1, xp: 10, coin: 5, fire: 1 }), '🔥 오늘 불을 켰어요! ⚡+10 💰+5 (내일도 하면 더 많이)');
  assert.equal(streakLine({ days: 1, xp: 10, coin: 5, fire: 9 }), '🔥 9일 연속 공부! ⚡+10 💰+5', '국어는 첫날이어도 합친 🔥가 9일');
  assert.equal(streakLine(null), '');
});

test('🔗 화면 잇기 — 홈 제목 옆 칩(🛡️까지) · 수학·국어·논술·영어 위 줄 칩 · 홈이 mountFire · sw 앱 셸 · 판 v455 · CSS', () => {
  const html = src('index.html');
  assert.equal((html.match(/<button type="button" class="fire-chip" data-fire[ >]/g) || []).length, 5, '칩 다섯');
  assert.equal((html.match(/data-fire-sh/g) || []).length, 1, '🛡️는 홈 칩에만');
  const home = html.slice(html.indexOf('<section id="view-home"'), html.indexOf('</header>', html.indexOf('<section id="view-home"')));
  assert.match(home, /<h1 class="topbar-title">🏫 신코치 <small id="home-ver" class="home-ver"><\/small><\/h1>\n\s*<!--[^\n]*-->\n\s*<button type="button" class="fire-chip" data-fire data-fire-sh aria-label="연속 공부" hidden><\/button>\n\s*<button id="btn-house"/, '제목 바로 옆');
  for (const v of ['view-math', 'view-korean', 'view-nonsul', 'view-library']) {
    const at = html.indexOf(`<section id="${v}"`);
    const head = html.slice(at, html.indexOf('</header>', at));
    assert.match(head, /class="fire-chip" data-fire aria-label="연속 공부" hidden/, v);
  }
  assert.match(src('js/home.js'), /import\('\.\/fireview\.js'\)\.then\(\(m\) => m\.mountFire\(\)\)\.catch\(\(\) => \{\}\);/);
  const sw = src('sw.js');
  assert.match(sw, /^ {2}'\.\/js\/fire\.js',/m, '앱 셸 줄 머리부터(주석이 아님)');
  assert.match(sw, /^ {2}'\.\/js\/fireview\.js',/m);
  const ver = (s) => Number((/v(\d+)/.exec(s) || [])[1]);
  assert.ok(ver((/CACHE_VERSION = '(v\d+)'/.exec(sw) || [])[1]) >= 455, 'v455부터');
  assert.ok(ver((/APP_VERSION = '(v\d+)'/.exec(src('js/version.js')) || [])[1]) >= 455);
  const css = src('css/style.css');
  for (const sel of ['.fire-chip {', '.fire-chip.is-lit {', '.fire-chip[hidden]', '#view-home .topbar-title { flex: 0 1 auto; min-width: 0; }', '#view-home .topbar > .fire-chip { margin-right: auto; }', '.fire-pop {', '.fire-cele {', '#home-fire:empty', '.fire-gift {', '.fg-mon.is-chosen']) assert.ok(css.includes(sel), sel);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.fire-cele \{ animation: none; \} \}/);
  assert.match(css, /\.fire-cele \{[^}]*pointer-events: none;/, '축하는 누르기를 막지 않는다');
});

test('🔗 다른 화면 — 영어 20문장(fire와 같은 수)에 fireKick · 목표 칩은 합친 날 수 · 5문장 보너스 말에 날 수 없음 · 🎒 줄 · 국어 끝 줄 · 📤 머리 줄', () => {
  const pl = src('js/player.js');
  assert.match(pl, /const FIRE_EN = 20;/);
  assert.equal(FIRE_NEED.en, 20, 'player.js FIRE_EN와 같다');
  assert.match(pl, /if \(before < FIRE_EN && after >= FIRE_EN\) import\('\.\/fireview\.js'\)\.then\(\(m\) => m\.fireKick\(\)\)\.catch\(\(\) => \{\}\);/);
  assert.match(pl, /const days = f \? f\.days : state\.streakBase \+ \(state\.streakToday \? 1 : 0\);/);
  assert.match(pl, /showPlayerMessage\(`🎁 오늘 영어 보너스! ⚡\+\$\{bonus\} 💰\+\$\{sc\}`, 4500\);/);
  assert.doesNotMatch(pl, /일 연속 학습!/);
  assert.match(pl, /function loadStreak\(\) \{\n\s*watchFire\(\);/);
  const pd = src('js/pokedex.js');
  assert.match(pd, /const streak = fireState\(daily, p, today, /);
  assert.match(pd, /🔥 \$\{streak\}일 연속 공부 중/);
  assert.match(src('js/kordayview.js'), /const fire = safe\(\(\) => fireWalk\(fireOkDays\(list, getProfileSnapshot\(\)\), today, true\)\.days, 0\);\n\s*out\.streak = \{ days, xp: sx, coin: sc, fire \};/);
  const up = src('js/upload.js');
  assert.match(up, /getEnTest: enTestMdNow, listDaily, getFire: fireNowMd, mathReportText:/, '다른 시험이 박은 조각(entestreport430·reward278)을 건드리지 않는 자리');
  assert.match(up, /usageFiles\(days, today, usagePlaces, verLine, typeof fireLine === 'string' \? fireLine : ''\)/);
});

test('🖐️ 칩·창 — 0일이면 숫자 없이 · 하루 한 번 축하(fireLit 선점) · 생일 파티·선물 창 위엔 안 겹침 · 선물 창은 닫으면 지움 · 아이 글에 끊김·빠진 날·남은 수 없음 · Emoji 12 이하', () => {
  const fv = src('js/fireview.js');
  assert.match(fv, /const n = F\.days > 0 \? `<b class="fire-n">\$\{F\.days\}<\/b>` : '';/);
  assert.match(fv, /won = \(await claimDailyCount\(day, 'fireLit', 1\)\)\.won;/);
  assert.match(fv, /return !!\(b && !b\.hidden\) \|\| !!G\.box;/);
  assert.match(fv, /G\.box\.remove\(\);\n\s*G\.box = null;/);
  assert.match(fv, /window\.addEventListener\('shincoach:daily', onDaily\);/);
  assert.match(fv, /if \(F\.ready && F\.lit && F\.day === today\) \{ maybeCelebrate\(\); return; \}/, '오늘 켜진 뒤엔 다시 읽지 않는다(미룬 축하만)');
  const words = stringsOf(fv).join(' ');
  for (const bad of ['남았', '남은', '끊', '빠진', '놓친', '못 했', '안 했']) assert.equal(words.includes(bad), false, bad);
  assert.deepEqual(newerIn(words), []);
  assert.deepEqual(newerIn(stringsOf(src('js/fire.js')).join(' ')), []);
  assert.deepEqual(newerIn(src('index.html').match(/data-fire[^>]*>/g).join(' ')), []);
});

test('🔍 Codex 286차 P1 — 30일 선물이 서로 다른 두 기기를 합쳐도 60일 받은 표시가 지워지지 않는다(두 칸을 한 덩이로) · 어느 차례로든 같다', () => {
  const base = { seen: T0, pick: PAO, at: T0 + 1, date: '2026-03-14', offer: [HEAT, PAO, REGI], deco: 0 };
  const a = { b2026: { ...base, f30: HEAT, f30at: 200, f60: REGI, f60at: 300 } }; // 이 기기는 60일까지
  const b = { b2026: { ...base, f30: REGI, f30at: 100 } }; // 다른 기기는 더 먼저 30일 선물로 레지에레키
  const m1 = mergeBday(a, b).b2026;
  const m2 = mergeBday(b, a).b2026;
  assert.deepEqual(m1, m2);
  assert.deepEqual([m1.f30, m1.f60], [HEAT, REGI], '더 많이 받은 쪽을 통째로 — 다 받은 표시가 남는다');
  assert.equal(fireGiftNow({ bday: { b2026: m1 } }, 999), null, '선물이 다시 열리지 않는다');
  const c = { b2026: { ...base, f30: REGI, f30at: 100 } };
  const d = { b2026: { ...base, f30: HEAT, f30at: 50 } };
  assert.equal(mergeBday(c, d).b2026.f30, HEAT, '둘 다 30일만 — 먼저 받은 쪽');
  assert.deepEqual(mergeBday(c, d), mergeBday(d, c));
  const e = { b2026: { ...base, f30: HEAT, f30at: 50, f60: REGI, f60at: 70 } };
  const f = { b2026: { ...base, f30: HEAT, f30at: 40 } };
  assert.deepEqual([mergeBday(e, f).b2026.f30at, mergeBday(e, f).b2026.f60], [50, REGI], '같은 30일 선물이어도 한 덩이로 — 더 많이 받은 쪽(Codex 287 P2)');
  assert.deepEqual(mergeBday(e, f), mergeBday(f, e));
});

test('🔍 Codex 286차 P2 셋 — 생일 기록은 셀 때마다 지금 프로필에서 · 켜진 뒤 알림엔 미룬 축하만 다시 · 설명 창은 오늘 기록을 다시 읽고 그림 · 생일 파티를 닫으면 🔥를 다시 본다', () => {
  const fv = src('js/fireview.js');
  const ap = fv.slice(fv.indexOf('function apply() {'), fv.indexOf('\n}\n', fv.indexOf('function apply() {')));
  assert.match(ap, /const p = getProfileSnapshot\(\);\n\s*const ok = new Set\(F\.okBase \|\| \[\]\);\n\s*for \(const k of bdayFireDays\(p\)\) \{ const n = dayNumOf\(k\); if \(Number\.isFinite\(n\)\) ok\.add\(n\); \}\n\s*F\.ok = ok;\n\s*F\.giftE = giftEntry\(p\);/);
  assert.ok(ap.indexOf('F.giftE = giftEntry(p);') < ap.indexOf('fireWalk('), '선물 생일을 먼저 고치고 센다');
  assert.equal((fv.match(/F\.giftE = /g) || []).length, 1, '선물 생일 기록을 들고 다니는 곳은 apply 하나');
  assert.match(fv, /if \(F\.ready && F\.lit && F\.day === today\) \{ maybeCelebrate\(\); return; \}/);
  const op = fv.slice(fv.indexOf('function openPop(from) {'), fv.indexOf('\nfunction drawPop(from) {'));
  assert.match(op, /const seq = \+\+popSeq;/);
  assert.match(op, /loadToday\(\)\.catch\(\(\) => \{\}\)\.then\(\(\) => \{/, '오늘 기록을 다시 읽은 뒤');
  assert.match(op, /if \(seq !== popSeq \|\| document\.visibilityState === 'hidden'\) return;/);
  assert.match(op, /if \(from && \(!from\.isConnected \|\| \(view && view\.hidden\)\)\) return;\n\s*drawPop\(from\);/, '누른 칩의 화면이 숨었으면 그리지 않는다(Codex 287 P2)');
  const bv = src('js/bdayview.js');
  const close = bv.slice(bv.indexOf('export function closeBday() {'), bv.indexOf('export function isBdayOpen() {'));
  assert.match(close, /import\('\.\/fireview\.js'\)\.then\(\(m\) => m\.fireKick\(\)\)\.catch\(\(\) => \{\}\);/);
});

test('🔍 Codex 287차 — 다르게 고른 생일을 합쳐도 받은 선물 수가 남는다(P1) · 선물 병합은 셋 이상을 어느 차례로 합쳐도 같다(P2)', () => {
  const offer = [HEAT, PAO, REGI];
  const a = { b2026: { seen: T0, pick: PAO, at: 100, date: '2026-03-14', offer, deco: 0 } }; // 먼저 파오젠을 고른 기기(선물 없음)
  const b = { b2026: { seen: T0, pick: HEAT, at: 200, date: '2026-03-14', offer, deco: 0, f30: PAO, f30at: 300, f60: REGI, f60at: 400 } }; // 늦게 히드런을 고르고 30·60일 선물까지
  const m = mergeBday(a, b).b2026;
  assert.deepEqual(mergeBday(b, a).b2026, m);
  assert.equal(m.pick, PAO, '먼저 고른 쪽');
  assert.ok(m.f30 && m.f60, `받은 수 둘이 남는다 ${JSON.stringify(m)}`);
  assert.deepEqual([m.f30, m.f60].sort(), [HEAT, REGI].sort(), '고른 친구와 겹치지 않게');
  assert.equal(fireGiftNow({ bday: { b2026: m } }, 999), null, '선물이 다시 열리지 않는다');
  // 287 P2 예 — A·B·C 셋
  const base = { seen: T0, pick: PAO, at: 1, date: '2026-03-14', offer, deco: 0 };
  const A = { b2026: { ...base, f30: HEAT, f30at: 100, f60: REGI, f60at: 200 } };
  const B = { b2026: { ...base, f30: REGI, f30at: 50, f60: HEAT, f60at: 150 } };
  const C = { b2026: { ...base, f30: HEAT, f30at: 10 } };
  const r1 = mergeBday(mergeBday(A, B), C);
  for (const r of [mergeBday(mergeBday(A, C), B), mergeBday(mergeBday(B, C), A), mergeBday(A, mergeBday(B, C)), mergeBday(C, mergeBday(B, A))]) assert.deepEqual(r, r1);
  // 같은 고른 친구 · 선물 상태 여럿을 셋씩 — 어느 차례로든 같다 · 받은 수는 가장 많은 쪽
  const states = [{}];
  for (const g30 of [HEAT, REGI]) for (const t30 of [0, 10, 50]) {
    states.push({ f30: g30, f30at: t30 });
    const g60 = g30 === HEAT ? REGI : HEAT;
    for (const t60 of [0, 20, 60]) states.push({ f30: g30, f30at: t30, f60: g60, f60at: t60 });
  }
  const E = (st) => ({ b2026: { ...base, ...st } });
  const cnt = (e) => (e.f30 ? 1 : 0) + (e.f60 ? 1 : 0);
  for (const x of states) for (const y of states) for (const z of states) {
    const one = mergeBday(mergeBday(E(x), E(y)), E(z));
    assert.deepEqual(mergeBday(E(x), mergeBday(E(y), E(z))), one);
    assert.deepEqual(mergeBday(mergeBday(E(z), E(x)), E(y)), one);
    assert.equal(cnt(one.b2026), Math.max(cnt(x), cnt(y), cnt(z)));
  }
});
