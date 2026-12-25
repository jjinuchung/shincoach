// 🎣 v477 (2026-12-22 품질 점검 ④ 기본안 「추천대로」) — node --test tests/fish477.test.js
//   한 마리 문제 5~11개 → 3~5개: ① 던지기 그대로(맞히면 먼 자리 + 밑밥까지) · ② 밑밥 문제 없음 · ③ 바늘 걸기 문제 대신 챔질 손맛(0.7초 안이면 깊이) ·
//   ④⑤ 새 별 표 · 자리 열리는 수 3·8 · 🥅 뜰채 수학은 써서 두 번 틀리면 풀이를 보고 다가감(🤷는 안 셈) ·
//   🎯 오늘의 대물(날짜·그날 앞 도감 · ★3 위 · 못 낚은 종 먼저 · ×2 · 💰+10 하루 한 번, 하루 40과 따로) · 📤 한 마리에 문제 · ⚡ · 🎯 · 🥅
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  STARS, SPOTS, SPECIES, FISH_COINS, PAID_DAYS, openSpots, castSpot, starOdds, chumOf, HOOK_FAST_MS, hookDeep, HOOK_FAST, HOOK_SLOW,
  netOwe, netGain, netFree, NET_TRIES, NET_FREE, BIG_STAR_MIN, BIG_COINS, BIG_TILT, bigTargetOf, bigDone, bigTilt, bigHomeLine, bigChip, BIG_GOT,
  catchRule, lakeOf, mergeLake, weatherOf, dayKeyOf, mixTilt, weatherTilt, rollFish, lakeDayLine, FISH_HOOK, FISH_NET_FREE, FISH_BIG, PLACE_KO, TILT_MAX,
} from '../js/fishing.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const at = (y, m, d) => new Date(y, m - 1, d, 12).getTime(); // 그 지역 날 낮 — catchRule은 dayKeyOf(now)
const T = at(2026, 12, 22);
const DAY = dayKeyOf(T);
const nextDay = (key, k = 1) => { const [y, m, d] = key.split('-').map(Number); return dayKeyOf(new Date(y, m - 1, d + k, 12).getTime()); };
/** 도감 칸 만들기 — keys를 d 날에 처음 낚은 것으로 */
const dexOf = (keys, d = '2026-12-01') => Object.fromEntries(keys.map((k) => { const sp = SPECIES.find((s) => s.key === k); return [k, { n: 1, best: sp.min, d }]; }));
const keysOf = (home) => SPECIES.filter((s) => s.home === home).map((s) => s.key);
function mulberry(a) { return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ───────────── 한 마리 문제 수 ─────────────

test('🔢 한 마리 문제 — 다 맞히고 깊이 걸면 ★1·2 셋 · ★3·4 넷 · ★5 다섯 · 얕으면 사투 하나 더 (옛 5~11개)', () => {
  // ① 던지기 1 + ② 밑밥 0 + ③ 챔질 0 + ④ 사투 표시점 + ⑤ 뜰채 걸음
  const per = (star, deep = true) => 1 + STARS[star].fight + (deep ? 0 : 1) + STARS[star].net;
  assert.deepEqual([1, 2, 3, 4, 5].map((s) => per(s)), [3, 3, 4, 4, 5]);
  assert.deepEqual([1, 2, 3, 4, 5].map((s) => per(s, false)), [4, 4, 5, 5, 6]);
  for (let s = 1; s < 5; s++) assert.ok(per(s + 1) >= per(s), `★${s + 1}이 ★${s}보다 적지 않게`);
  // 깊은 곳 · 밑밥 둘(맞히고 던짐)에서 기댓값 — 옛 표는 약 8.2개였다
  const odds = starOdds(SPOTS[2], 2);
  const ev = [1, 2, 3, 4, 5].reduce((a, s) => a + odds[s] * per(s), 0);
  assert.ok(ev > 3.5 && ev < 4.2, `깊은 곳 한 마리 ${ev.toFixed(2)}`);
});

test('📍 자리 문턱 3·8 — 첫 물고기(맞힌 셋) 뒤 둘째 자리 · 두세 마리 뒤 셋째 자리 · 네 물가 같음', () => {
  assert.deepEqual(SPOTS.map((s) => s.need), [0, 3, 8]);
  assert.equal(openSpots(2), 1);
  assert.equal(openSpots(3), 2);
  assert.equal(openSpots(8), 3);
  for (const pl of ['lake', 'river', 'sea', 'boat']) {
    assert.equal(castSpot(true, 3, pl).m, 14, pl);
    assert.equal(castSpot(true, 8, pl).m, 20, pl);
    assert.equal(castSpot(false, 8, pl).m, 8, pl);
  }
});

test('🍚 밑밥 — ① 던지기를 맞히면 그 자리 밑밥이 다(물가 1 · 먼 자리 2) · 틀리면 0', () => {
  assert.equal(chumOf(true, SPOTS[0]), 1);
  assert.equal(chumOf(true, SPOTS[2]), 2);
  assert.equal(chumOf(false, SPOTS[2]), 0);
  assert.equal(chumOf(true, null), 0);
  assert.equal(chumOf(true, { chum: -3 }), 0);
});

test('⚡ 챔질 손맛 — 찌가 쏙 들어가고 0.7초 안이면 깊이 · 늦으면 얕게 · 이상한 값은 얕게', () => {
  assert.equal(HOOK_FAST_MS, 700);
  assert.equal(hookDeep(0), true);
  assert.equal(hookDeep(350), true);
  assert.equal(hookDeep(700), true);
  assert.equal(hookDeep(701), false);
  assert.equal(hookDeep(1500), false);
  assert.equal(hookDeep(-1), false);
  assert.equal(hookDeep(NaN), false);
  assert.equal(hookDeep(undefined), false);
  assert.match(HOOK_FAST, /⚡/);
  assert.match(HOOK_SLOW, /쏙 들어가자마자/);
});

// ───────────── 🥅 뜰채 수학 ─────────────

test('🥅 써서 두 번 틀리면 풀이를 보고 다가감 — 🤷는 안 셈 · 다른 과목 답은 셈 그대로 · 수학을 맞히면 풀림', () => {
  const q = { id: 'm:frac.add', lv: 1, qk: '1/4 + 2/4', pad: { spec: {} } };
  assert.equal(NET_TRIES, 2);
  let owe = netOwe(null, 'net', 'math', q, false, 'typed');
  assert.equal(owe.tries, 1);
  assert.equal(netFree(owe), false, '한 번은 아직');
  owe = netOwe(owe, 'net', 'english', { id: 'e' }, true, '');
  assert.equal(owe.tries, 1, '다른 과목을 맞혀도 셈 그대로');
  owe = netOwe(owe, 'net', 'math', { ...q, again: 1 }, false, 'typed');
  assert.equal(owe.tries, 2);
  assert.equal(netFree(owe), true, '두 번 써서 틀림');
  // 🤷만 누르면 셈이 안 늘어 수학이 이어진다 (v419 막은 길 그대로)
  let idk = netOwe(null, 'net', 'math', q, false, 'idk');
  idk = netOwe(idk, 'net', 'math', { ...q, again: 1 }, false, 'idk');
  idk = netOwe(idk, 'net', 'math', q, false, 'idk');
  assert.equal(idk.tries, 0);
  assert.equal(netFree(idk), false);
  assert.equal(netGain(true, idk), false, '🤷 뒤 다른 과목 정답으론 안 다가옴');
  // 써서 한 번 · 🤷 한 번은 아직
  assert.equal(netFree(netOwe(netOwe(null, 'net', 'math', q, false, 'typed'), 'net', 'math', q, false, 'idk')), false);
  assert.equal(netOwe(owe, 'net', 'math', q, true, 'typed'), null, '수학을 맞히면 풀림');
  assert.equal(netFree(null), false);
  assert.equal(netFree({ again: null, tries: 'x' }), false);
  assert.match(NET_FREE, /풀이를 봤으니/);
});

// ───────────── 🎯 오늘의 대물 ─────────────

test('🎯 대물 — 새 도감이면 저수지 ★3 위 · 날짜로 정해 두 번 불러도 같음 · 이상한 날은 null', () => {
  const t = bigTargetOf({}, DAY);
  assert.ok(t);
  const sp = SPECIES.find((s) => s.key === t.key);
  assert.equal(sp.home, 'lake', '강·바다·배가 안 열렸으면 저수지');
  assert.ok(sp.star >= BIG_STAR_MIN);
  assert.deepEqual(t, { key: sp.key, ko: sp.ko, star: sp.star, place: 'lake' });
  assert.deepEqual(bigTargetOf({}, DAY), t);
  assert.equal(bigTargetOf({}, 'nope'), null);
  assert.equal(bigTargetOf(null, '2026-1-1'), null);
  assert.equal(bigTargetOf({}, ''), null);
  // 여러 날에 걸쳐 고르게 — 저수지 ★3 위 아홉 가운데 여럿이 나온다
  const seen = new Set();
  for (let k = 0; k < 60; k++) seen.add(bigTargetOf({}, nextDay(DAY, k)).key);
  assert.ok(seen.size >= 7, `60일에 ${seen.size}종`);
});

test('🎯 대물 — 못 낚은 종 먼저 · 다 낚았으면 아무 종 · 어제와 같은 종은 안 냄 · 그날 낚아도 안 바뀜', () => {
  const big = SPECIES.filter((s) => s.home === 'lake' && s.star >= BIG_STAR_MIN).map((s) => s.key);
  // 하나만 못 낚았으면 그것
  const left = big[3];
  const raw = { dex: dexOf(keysOf('lake').filter((k) => k !== left)) };
  // 강이 열리지 않게 저수지 9종만 (RIVER_NEED 10)
  const lakeNine = { dex: dexOf(big.filter((k) => k !== left)) };
  assert.equal(bigTargetOf(lakeNine, DAY).key, left);
  // 그날 그 종을 낚아 도감에 들어가도(d = 오늘) 그날 대물은 그대로
  const after = { dex: { ...lakeNine.dex, [left]: { n: 1, best: 30, d: DAY } } };
  assert.equal(bigTargetOf(after, DAY).key, left);
  // 다음 날엔 「그날 앞」에 들어 다 낚은 셈 → 아무 종 (어제와 다르게)
  const nd = nextDay(DAY);
  const t2 = bigTargetOf(after, nd);
  assert.ok(big.includes(t2.key));
  assert.notEqual(t2.key, left, '어제(같은 도감) 대물과 다름');
  void raw;
  // 다 낚은 도감이면 이틀 이어지는 날이 드물다 (어제 첫 고름과 같으면 다음 종 — 한 단계만 보므로 아주 드물게 이어질 수 있음)
  const all = { dex: dexOf(big) };
  let same = 0;
  for (let k = 0; k < 120; k++) if (bigTargetOf(all, nextDay(DAY, k)).key === bigTargetOf(all, nextDay(DAY, k + 1)).key) same += 1;
  assert.ok(same <= 4, `120일 중 이어진 날 ${same}`);
});

test('🎯 대물 — 열린 물가만(그날 앞 도감으로) · 그날 강이 열려도 그날 대물은 그대로 · 🌬️ 바람 부는 날은 배 물고기 빼고', () => {
  // 저수지 다 + 강 다 + 바다 다 낚음 → 배까지 열림 · 못 낚은 것은 배 물고기뿐
  const dex = dexOf([...keysOf('lake'), ...keysOf('river'), ...keysOf('sea')]);
  let wind = '';
  let calm = '';
  for (let k = 0; k < 40 && (!wind || !calm); k++) {
    const d = nextDay(DAY, k);
    if (weatherOf(d).key === 'wind') wind = wind || d; else calm = calm || d;
  }
  assert.ok(wind && calm);
  assert.equal(bigTargetOf({ dex }, calm).place, 'boat', '못 낚은 배 물고기 먼저');
  assert.notEqual(bigTargetOf({ dex }, wind).place, 'boat', '배가 쉬는 날은 배 물고기 아님');
  // 오늘 처음 낚아 강이 열린 도감 — 그날 대물은 저수지(그날 앞 도감엔 강이 안 열림)
  const lakeTen = dexOf(keysOf('lake').slice(0, 9));
  const k10 = keysOf('lake')[9];
  const today = { dex: { ...lakeTen, [k10]: { n: 1, best: 30, d: DAY } } };
  assert.equal(bigTargetOf(today, DAY).place, 'lake');
});

test('🎯 대물 💰 — 낚으면 +10(하루 40을 다 받았어도) · 하루 한 번 · 다른 종은 없음 · 시계가 크게 뒤로 가면 없음', () => {
  const t = bigTargetOf({}, DAY);
  const sp = SPECIES.find((s) => s.key === t.key);
  const other = SPECIES.find((s) => s.home === 'lake' && s.key !== t.key && s.star === 1);
  const p = { coins: 0, fishing: { dex: {}, paid: { [DAY]: FISH_COINS.dayMax } } };
  const r = catchRule(p, { key: sp.key, cm: sp.min }, T);
  assert.equal(r.ok, true);
  assert.equal(r.big, true);
  assert.equal(r.coins, BIG_COINS, '하루 40을 다 받았어도 대물 💰는 따로');
  assert.equal(p.coins, BIG_COINS);
  assert.equal(p.coinsEarned, BIG_COINS);
  assert.equal(p.fishing.paid[DAY], FISH_COINS.dayMax, '하루 한도 장부는 그대로');
  assert.equal(p.fishing.bigDay, DAY);
  assert.equal(bigDone(p.fishing, DAY), true);
  assert.equal(bigDone(p.fishing, nextDay(DAY)), false);
  // 같은 날 또 낚으면 대물 💰 없음
  const r2 = catchRule(p, { key: sp.key, cm: sp.min }, T);
  assert.equal(r2.big, undefined);
  assert.equal(r2.coins, 0);
  // 다른 종은 대물 아님
  const q = { coins: 0, fishing: {} };
  const r3 = catchRule(q, { key: other.key, cm: other.min }, T);
  assert.equal(r3.big, undefined);
  assert.equal(r3.coins, other.star * FISH_COINS.perStar + FISH_COINS.newKind);
  // 한도가 남았으면 별 💰 + 새 종 + 대물
  const z = { coins: 0, fishing: {} };
  const r4 = catchRule(z, { key: sp.key, cm: sp.min }, T);
  assert.equal(r4.coins, sp.star * FISH_COINS.perStar + FISH_COINS.newKind + BIG_COINS);
  assert.equal(z.fishing.paid[DAY], sp.star * FISH_COINS.perStar + FISH_COINS.newKind, '대물 💰는 하루 한도에 안 듦');
  // 시계가 크게 뒤로(받은 날이 모두 오늘 뒤 · PAID_DAYS개) — 💰처럼 대물도 없음
  const later = Object.fromEntries(Array.from({ length: PAID_DAYS }, (_, i) => [nextDay(DAY, 30 + i), 5]));
  const w = { coins: 0, fishing: { paid: later } };
  const r5 = catchRule(w, { key: sp.key, cm: sp.min }, T);
  assert.equal(r5.coins, 0);
  assert.equal(r5.big, undefined);
  assert.equal(lakeOf(w.fishing).bigDay, undefined);
});

test('🎯 날짜 왕복 (Codex 346 P2-1) — 받은 날이 오늘이거나 그 뒤면 안 줌 · 받은 날은 뒤로 안 감', () => {
  const d2 = nextDay(DAY);
  const T2 = at(...d2.split('-').map(Number));
  const p = { coins: 0, fishing: {} };
  const t1 = bigTargetOf(p.fishing, DAY);
  const s1 = SPECIES.find((s) => s.key === t1.key);
  assert.equal(catchRule(p, { key: s1.key, cm: s1.min }, T).big, true, '12-22 받음');
  const t2 = bigTargetOf(p.fishing, d2);
  const s2 = SPECIES.find((s) => s.key === t2.key);
  assert.equal(catchRule(p, { key: s2.key, cm: s2.min }, T2).big, true, '12-23 받음');
  assert.equal(p.fishing.bigDay, d2);
  // 시계를 12-22로 돌려 그날 대물을 또 낚아도 — 안 줌 · 받은 날은 12-23 그대로
  const r = catchRule(p, { key: s1.key, cm: s1.min }, T);
  assert.equal(r.big, undefined);
  assert.equal(p.fishing.bigDay, d2, '받은 날이 뒤로 안 감');
  assert.equal(bigDone(p.fishing, DAY), false, '보이는 칩은 그날 받은 것만');
});

test('🎯 처음 낚은 날을 모르는 옛 칸 (Codex 346 P2-3) — 다시 낚아도 모르는 채 · 그날 대물이 안 바뀜', () => {
  const big = SPECIES.filter((s) => s.home === 'lake' && s.star >= BIG_STAR_MIN).map((s) => s.key);
  const raw = { dex: dexOf(keysOf('lake').slice(0, 9), '') };
  const p = { coins: 0, fishing: raw };
  const before = bigTargetOf(p.fishing, DAY);
  const again = SPECIES.find((s) => s.key === keysOf('lake').slice(0, 9).find((k) => k !== before.key));
  catchRule(p, { key: again.key, cm: again.min }, T);
  assert.equal(lakeOf(p.fishing).dex[again.key].d, '', '모르는 날은 그대로');
  assert.equal(lakeOf(p.fishing).dex[again.key].n, 2);
  assert.deepEqual(bigTargetOf(p.fishing, DAY), before, '그날 대물 그대로');
  void big;
  // 처음 낚는 종은 오늘 날짜
  const fresh = SPECIES.find((s) => s.home === 'lake' && !lakeOf(p.fishing).dex[s.key]);
  catchRule(p, { key: fresh.key, cm: fresh.min }, T);
  assert.equal(lakeOf(p.fishing).dex[fresh.key].d, DAY);
});

test('🎯 받은 날 장부 — 고쳐 읽기·병합은 늦은 날 · 이상한 값은 버림', () => {
  assert.equal(lakeOf({ bigDay: '2026-12-22' }).bigDay, '2026-12-22');
  assert.equal(lakeOf({ bigDay: 'x' }).bigDay, undefined);
  assert.equal(lakeOf({ bigDay: 20261222 }).bigDay, undefined);
  assert.equal(mergeLake({ bigDay: '2026-12-20' }, { bigDay: '2026-12-22' }).bigDay, '2026-12-22');
  assert.equal(mergeLake({ bigDay: '2026-12-22' }, { bigDay: '2026-12-20' }).bigDay, '2026-12-22');
  assert.equal(mergeLake({ bigDay: '2026-12-22' }, {}).bigDay, '2026-12-22', '옛 백업이 지우지 못함');
  assert.equal(mergeLake({}, { dex: {} }).bigDay, undefined);
});

test('🎯 기울임 — 대물 종만 ×2 · 미끼·날씨와 곱해 3에서 멈춤 · 그 별이 나오면 대물 쪽으로', () => {
  const t = bigTargetOf({}, DAY);
  assert.deepEqual(bigTilt(t), { [t.key]: BIG_TILT });
  assert.equal(bigTilt(null), null);
  assert.equal(bigTilt({ key: 'nope' }), null);
  assert.equal(mixTilt({ [t.key]: 2 }, bigTilt(t))[t.key], TILT_MAX);
  // 메기 대물 + 비 오는 날 = 3
  assert.equal(mixTilt(weatherTilt('rain', 'deep'), bigTilt({ key: 'megi' })).megi, 3);
  // 깊은 곳에서 대물 별이 나온 때 대물 종이 더 자주 (같은 별 안에서만 — 별 몫은 그대로)
  const sp = SPECIES.find((s) => s.key === t.key);
  const count = (tilt) => { const rng = mulberry(7); let n = 0; for (let i = 0; i < 3000; i++) if (rollFish(SPOTS[2], 2, 0, rng, tilt, sp.star).key === t.key) n += 1; return n; };
  assert.ok(count(bigTilt(t)) > count(null) * 1.3, '대물 쪽으로');
});

test('🎯 아이 화면 글 — 숫자·셈 없음 · 물가 이름 · 낚으면 🏅', () => {
  const t = { key: 'ssogari', ko: '쏘가리', star: 5, place: 'river' };
  assert.equal(bigHomeLine(t, false), `🎯 오늘의 대물은 쏘가리! ${PLACE_KO.river}에서 기다려요`);
  assert.equal(bigHomeLine(t, true), '🏅 오늘의 대물을 낚았어요 — 내일은 누가 올까?');
  assert.equal(bigHomeLine(null, false), '');
  assert.equal(bigChip(t, false, 'river'), '🎯 대물 쏘가리');
  assert.equal(bigChip(t, false, 'lake'), `🎯 대물 쏘가리 · ${PLACE_KO.river}`);
  assert.equal(bigChip(t, true, 'lake'), '🏅 대물 낚음!');
  assert.equal(bigChip(null, false, 'lake'), '');
  assert.equal(BIG_GOT, '🎯 오늘의 대물!');
  for (const s of [bigHomeLine(t, false), bigHomeLine(t, true), bigChip(t, false, 'lake')]) assert.doesNotMatch(s, /\d/, s);
});

// ───────────── 📤 ─────────────

test('📤 v477 날 줄 — 한 마리에 문제 · ⚡ 빠른 챔질 · 🎯 · 🥅 · 옛 날 줄은 그대로', () => {
  const d = { fishSec: 1200, fishCatch: 25, fishMathQ: 40, fishMathOk: 30, fishEnQ: 30, fishEnOk: 29, fishKorQ: 25, fishKorOk: 24, fishNsQ: 10, fishNsOk: 9,
    fishPadQ: 20, fishPadOk: 14, fishPadIdk: 1, [FISH_HOOK[0]]: 27, [FISH_HOOK[1]]: 21, [FISH_NET_FREE]: 2, [FISH_BIG]: 1 }; // 챔질 27 > 낚은 25(🟢 셀·끝내지 못한 물고기) — 한 마리 셈은 낚은 마리로
  const line = lakeDayLine(d);
  assert.match(line, /물고기 25마리 · 한 마리에 문제 4\.2 · ⚡ 빠른 챔질 21\/27 · 🎯 오늘의 대물 낚음 · 맞힘\/낸 문제/);
  assert.match(line, /🥅 두 번 써서 틀려 넘김 2\)/);
  const old = { fishSec: 1200, fishCatch: 17, fishMathQ: 40, fishMathOk: 30 };
  assert.equal(lakeDayLine(old), '🎣 낚시터 20분 · 물고기 17마리 · 맞힘/낸 문제 수학 30/40');
  // 마리가 없으면 한 마리 문제는 안 씀
  assert.doesNotMatch(lakeDayLine({ ...d, fishCatch: 0 }), /한 마리에 문제/);
  const up = src('js/upload.js');
  assert.match(up, /'- 🎣 v477부터 = 한 마리에 문제 = [^']*⚡ 빠른 챔질 = [^']*🎯 오늘의 대물 낚음 = [^']*🥅 두 번 써서 틀려 넘김 = /);
  const db = src('js/db.js');
  assert.match(db, /'fishHookN', 'fishHookFast', 'fishNetFree', 'fishBig',/, '하루 칸은 병합 큰 쪽');
});

// ───────────── 🔌 잇기 ─────────────

test('🔌 화면 잇기 — 밑밥·바늘 걸기 문제 없음 · 밑밥은 chumOf · 챔질은 게임 시계로 hookDeep · 뜰채 netFree · 대물 칩·기울임·결과 칩', () => {
  const fv = src('js/fishview.js');
  assert.doesNotMatch(fv, /ask\('chum'\)/);
  assert.doesNotMatch(fv, /ask\('hook'\)/);
  assert.doesNotMatch(fv, /chumLeft|hookq/);
  assert.equal((fv.match(/await ask\('/g) || []).length, 4, '① 던지기 · ④ 사투 · ⑤ 뜰채 · 🔮 v484 줄 없이 다가오는 만남(사투 대신)');
  assert.match(fv, /ui\.chum = chumOf\(ok !== false, ui\.spot\);/);
  const body = (name) => { const i = fv.indexOf(`function ${name}(`); assert.ok(i >= 0, name); return fv.slice(i, fv.indexOf('\n}\n', i)); };
  assert.match(body('hookSet'), /const deep = !!ui\.myth \|\| hookDeep\(ui\.gclock - ui\.biteAt\);[^\n]*\n\s+try \{ if \(!ui\.myth && ui\.host\.onHook\) ui\.host\.onHook\(deep\); \}/);
  assert.match(body('hookSet'), /ui\.fs = fightStart\(ui\.fish, ui\.spot\.m, deep\);/);
  assert.match(body('bite'), /ui\.biteAt = ui\.gclock;/);
  assert.match(body('chumGo'), /if \(ui\.chum > 0\) \{\n\s+for \(let i = 0; i < ui\.chum; i\+\+\) addShadow\(true\);/);
  assert.doesNotMatch(body('chumStep'), /ask\(/);
  assert.match(body('netStep'), /let gain = netGain\(ok, ui\.owe\);\n[^\n]*\n\s+const freed = netFree\(ui\.owe\);\n\s+if \(freed\) \{\n\s+ui\.owe = null;\n\s+gain = true;\n\s+try \{ ui\.host\.onNetFree && ui\.host\.onNetFree\(\); \}/);
  assert.match(body('netStep'), /if \(!ok && !freed\) \{ splash\(/, '넘어갈 때는 「버텨요」 대신 풀이 한 줄');
  assert.match(fv, /ui\.owe = netOwe\(ui\.owe, stage, subj, q, ok, info\.how\);/);
  assert.match(fv, /<span class="lk-wx" hidden><\/span>\n\s+<span class="lk-big" hidden><\/span>/);
  assert.match(fv, /big: h\.big && h\.big\.key \? h\.big : null,/);
  assert.match(fv, /bigDone: !!h\.bigDone,/);
  assert.match(body('bigShow'), /const t = bigChip\(ui\.big, ui\.bigDone, ui\.place\);/);
  assert.match(body('switchPlace'), /bigShow\(\);/, '물가를 바꾸면 칩의 물가 이름도');
  assert.match(body('rollDay'), /const w = typeof ui\.host\.weatherNow === 'function' \? ui\.host\.weatherNow\(\) : null;\n\s+if \(w && w\.key\) \{\n\s+ui\.host\.weather = w;\n\s+ui\.wx = w\.key;/, '새날 날씨도 (Codex 346 P2-4)');
  assert.ok(body('rollDay').indexOf('weatherNow') < body('rollDay').indexOf('bigNow'), '날씨 먼저 → 대물');
  assert.match(body('rollDay'), /ui\.skyStep = -1;[^\n]*\n\s+hidePlaces\(\);/, '펼쳐 둔 물가 메뉴를 닫음 (Codex 347 P3)');
  assert.match(body('rollDay'), /const b = typeof ui\.host\.bigNow === 'function' \? ui\.host\.bigNow\(\) : null;\n\s+ui\.big = b && b\.big && b\.big\.key \? b\.big : null;\n\s+ui\.bigDone = !!\(b && b\.done\);\n\s+bigShow\(\);/, '켜 둔 채 새날 — 새 대물');
  assert.match(body('showResult'), /if \(info\.big\) \{\n\s+chips\.appendChild\(el\('span', 'lk-chip is-gold', BIG_GOT\)\);\n\s+ui\.bigDone = true;\n\s+bigShow\(\);/);
  const css = src('css/style.css');
  assert.match(css, /\.lk-big \{[^}]*white-space: nowrap;/);
  assert.match(css, /\.lk-big\.is-done \{/);
});

test('🔌 낚시터 잇기 — 홈 띠 대물 한 줄 · 창에 big·bigDone · ⚡·🥅·🎯 하루 칸 · 판 v477', () => {
  const lv = src('js/lakeview.js');
  assert.match(lv, /const big = bigHomeLine\(bigTargetOf\(lakeRaw\(\), clockDay\(\)\), bigDone\(lakeRaw\(\), clockDay\(\)\)\);/);
  assert.match(lv, /done \? '오늘 낚시는 끝 — 내일 또 와요' : big \|\| \(/, '끝난 날은 예전 줄 · 대물을 못 정하면 예전 줄');
  assert.match(lv, /big: bigTargetOf\(lakeRaw\(\), today\),/);
  assert.match(lv, /bigDone: bigDone\(lakeRaw\(\), today\),/);
  assert.match(lv, /bigNow: \(\) => \(\{ big: bigTargetOf\(lakeRaw\(\), clockDay\(\)\), done: bigDone\(lakeRaw\(\), clockDay\(\)\) \}\),/);
  assert.match(lv, /weatherNow: \(\) => testWeather\(\) \|\| weatherOf\(clockDay\(\)\),/, '새날 날씨 (Codex 346 P2-4)');
  assert.ok(Number((/const DB_VERSION = (\d+);/.exec(src('js/db.js')) || [])[1]) >= 7, '옛 v476 창은 닫힘 — 대물 받은 날을 지우지 못하게 (Codex 346 P2-2)');
  assert.match(lv, /onHook: \(deep\) => log\.put\(\{ \[FISH_HOOK\[0\]\]: 1, \[FISH_HOOK\[1\]\]: deep \? 1 : 0 \}\),/);
  assert.match(lv, /onNetFree: \(\) => log\.put\(\{ \[FISH_NET_FREE\]: 1 \}\),/);
  assert.match(lv, /\.\.\.\(r\.big \? \{ big: true \} : \{\}\)/, '결과 카드에 🎯');
  const ver = (f, re) => Number((re.exec(src(f)) || [])[1]);
  assert.ok(ver('sw.js', /const CACHE_VERSION = 'v(\d+)';/) >= 477);
  assert.ok(ver('js/version.js', /export const APP_VERSION = 'v(\d+)';/) >= 477);
});
