// 🚢 v498 낚시터 배 키우기 (2027-01-02 설계안 「추천대로 해」) — 공사 규칙 · 새 바다 둘 · 배 이야기 수학 · 등록 자리 — node --test tests/ship498.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as F from '../js/fishing.js';
import * as Y from '../js/shipyard.js';
import { SHIP_STORIES, shipStory, shipStoryFor } from '../js/shipmath.js';
import { SHIP_PARTS, partName } from '../js/shipart.js';
import { LOOKS } from '../js/fishart.js';
import { lakeTyped } from '../js/lakepad.js';
import { readTyped } from '../js/mathpad.js';
import { emptyDaily, mergeDailyDelta } from '../js/db.js';
import { usageFiles } from '../js/upload.js';
import { PLACES, OVERLAYS, placeNow } from '../js/usage.js';
import { OVERLAY_KO } from '../js/blackbox.js';
import { SPOT_EMOJI, SPOT_OPEN } from '../js/fishview.js';
import { newerIn } from './emojiver.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const DAY = '2027-01-02';
const NEXT = '2027-01-03';
const T = new Date(`${DAY}T10:00:00`).getTime();
const T2 = new Date(`${NEXT}T10:00:00`).getTime();
const keysOf = (home) => F.SPECIES.filter((s) => s.home === home).map((s) => s.key);
const dexOf = (keys) => Object.fromEntries(keys.map((k) => [k, { n: 1, best: F.speciesOf(k).min + 1, d: '2026-12-01' }]));
/** 배 낚시까지 열린 프로필 */
const player = (ship) => ({ coins: 5, fishing: { dex: dexOf([...keysOf('river').slice(0, 6), ...keysOf('sea').slice(0, 6)]), ...(ship ? { ship } : {}) } });
const isletKeys = keysOf('islet');
const oceanKeys = keysOf('ocean');

test('🔨 공사 규칙 — 열 문제가 공사 하나 · 하루 두 번까지 · 하다 만 공사는 이어서 · 셋이면 유람선, 넷 더면 컨테이너선 · 그 뒤는 끝', () => {
  assert.deepEqual([F.WORK_Q, F.WORK_DAY], [10, 2]);
  assert.deepEqual(F.SHIPS.map((s) => [s.key, s.works, s.place]), [['skiff', 0, 'boat'], ['tour', 3, 'islet'], ['cargo', 4, 'ocean']]);
  for (const s of F.SHIPS.slice(1)) assert.equal(SHIP_PARTS[s.key].length, s.works, `${s.key} 부품 수 = 공사 수`);
  const p = player();
  const seen = [];
  let day = 0;
  let q = 0;
  while (F.workState(p.fishing, F.dayKeyOf(T + day * 86400000)) !== 'top') {
    const now = T + day * 86400000;
    const st = F.workState(p.fishing, F.dayKeyOf(now));
    if (st === 'day') { assert.deepEqual(F.workRule(p, q, now), { ok: false, why: 'day', q }); day += 1; continue; }
    const r = F.workRule(p, q, now);
    assert.equal(r.ok, true);
    q += 1;
    assert.equal(r.q, q);
    assert.equal(!!r.done, q % 10 === 0, `${q} 부품 끝`);
    if (r.launched) seen.push([q, r.launched, day]);
  }
  assert.deepEqual(seen, [[30, 1, 1], [70, 2, 3]], '하루 두 번이면 유람선은 이틀째 · 컨테이너선은 나흘째');
  assert.equal(p.coins, 5, '💰는 안 준다');
  assert.deepEqual(F.workRule(p, 70, T + 9 * 86400000), { ok: false, why: 'top', q: 70 });
  assert.equal(Object.values(p.fishing.ship.days).reduce((a, b) => a + b, 0), 7);
});

test('🔨 한 문제로 두 칸이 안 간다 · 배 낚시 전엔 잠김 · 하다 만 공사는 그날 몫을 다 써도 이어 할 수 있다', () => {
  const p = player({ q: 12, days: { [DAY]: 1 } });
  assert.deepEqual(F.workRule(p, 11, T), { ok: false, why: 'changed', q: 12 });
  assert.equal(p.fishing.ship.q, 12, '다른 창이 먼저 넘겼으면 그대로');
  assert.equal(F.workRule(p, 12, T).q, 13);
  const lock = { coins: 0, fishing: { dex: dexOf(keysOf('sea').slice(0, 5)) } };
  assert.equal(F.workState(lock.fishing, DAY), 'locked');
  assert.deepEqual(F.workRule(lock, 0, T), { ok: false, why: 'locked', q: 0 });
  assert.equal(F.workState(player({ q: 20, days: { [DAY]: 2 } }).fishing, DAY), 'day');
  assert.equal(F.workState(player({ q: 20, days: { [DAY]: 2 } }).fishing, NEXT), 'ok', '내일은 다시');
  assert.equal(F.workState(player({ q: 23, days: { [DAY]: 2 } }).fishing, DAY), 'ok', '자정 앞뒤로 걸친 공사');
});

test('🔨 문제 수 → 배·부품 — 이어 할 자리 · 다 만든 뒤 · 이상한 값', () => {
  const at = (q) => { const s = F.shipAt(q); return [s.level, s.next, s.part, s.at]; };
  assert.deepEqual([0, 9, 10, 29, 30, 69, 70, 95].map(at), [[0, 1, 0, 0], [0, 1, 0, 9], [0, 1, 1, 0], [0, 1, 2, 9], [1, 2, 0, 0], [1, 2, 3, 9], [2, -1, 0, 0], [2, -1, 0, 0]]);
  assert.deepEqual(F.shipOf({ ship: { q: '12.9', days: { [DAY]: 2, nope: 3, '2027-01-01': -1 } } }), { q: 12, days: { [DAY]: 2 } });
  for (const bad of [null, {}, { ship: 3 }, { ship: { q: NaN, days: [] } }]) assert.deepEqual(F.shipOf(bad), { q: 0, days: {} });
  assert.equal(F.shipOf({ ship: { q: 500 } }).q, 500, '뒤 판이 배를 더해 만든 수를 옛 판이 깎지 않는다');
});

test('🔁 두 기기 병합 — 문제 수·그날 공사 수 모두 큰 쪽 · 없으면 칸도 없음 · 낚아도 배가 그대로', () => {
  const a = { ...player().fishing, ship: { q: 31, days: { [DAY]: 1, '2027-01-01': 2 } } };
  const b = { ...player().fishing, ship: { q: 24, days: { [DAY]: 2 } } };
  const want = { q: 31, days: { '2027-01-01': 2, [DAY]: 2 } };
  assert.deepEqual(F.mergeLake(a, b).ship, want);
  assert.deepEqual(F.mergeLake(b, a).ship, want);
  assert.deepEqual(F.mergeLake(a, { dex: {} }).ship, a.ship);
  assert.equal(F.mergeLake({ dex: {} }, { dex: {} }).ship, undefined);
  const p = { coins: 0, fishing: a };
  F.catchRule(p, { key: 'bungeo', cm: 20 }, T);
  assert.deepEqual(p.fishing.ship, a.ship, '낚시가 배 장부를 지우지 않는다');
  assert.equal(F.pickRule(p, { place: 'islet' }, T).ok, true);
  assert.deepEqual(F.copyLake(p.fishing).ship, a.ship);
});

test('🔓 바다 열림 — 그 배를 만들면 · 거기 물고기를 낚았으면 계속 · 배가 없으면 고를 수 없음 · 바람 부는 날도 큰 배는 나간다', () => {
  const at = (q) => player({ q, days: {} }).fishing;
  assert.deepEqual([29, 30, 69, 70].map((q) => [F.isletOpen(at(q)), F.oceanOpen(at(q))]), [[false, false], [true, false], [true, false], [true, true]]);
  assert.equal(F.isletOpen({ dex: dexOf(['jaridom']) }), true);
  assert.equal(F.oceanOpen({ dex: dexOf(['nalchi']) }), true);
  assert.equal(F.placeOpen(at(30), 'islet'), true);
  assert.equal(F.placeOpen(at(30), 'ocean'), false);
  const p = player({ q: 30, days: {} });
  assert.deepEqual(F.pickRule(p, { place: 'ocean' }, T), { ok: false, why: 'locked' });
  assert.equal(F.pickRule(p, { place: 'islet' }, T).ok, true);
  assert.deepEqual(['lake', 'sea', 'boat', 'islet', 'ocean'].map(F.isShipPlace), [false, false, true, true, true]);
  assert.match(src('js/fishview.js'), /const rested = h\.place === 'boat' && boatOk && boatRest\(wx0\);/, '바람 날 쉬는 것은 작은 낚싯배만');
});

test('🎯 오늘의 대물 — 그날 나온 새 배의 바다는 그날 대물에 안 들고(하루 가운데 대물이 안 바뀌게) 다음 날부터 든다', () => {
  const before = player({ q: 29, days: { '2027-01-01': 2 } }).fishing;
  const p = { coins: 0, fishing: JSON.parse(JSON.stringify(before)) };
  F.workRule(p, 29, T);
  assert.equal(F.isletOpen(p.fishing), true);
  assert.deepEqual(F.bigTargetOf(p.fishing, DAY), F.bigTargetOf(before, DAY), '그날은 그대로');
  let hit = 0;
  for (let i = 1; i <= 400; i++) { const d = new Date(T + i * 86400000); const t = F.bigTargetOf(p.fishing, F.dayKeyOf(d.getTime())); if (t && isletKeys.includes(t.key)) hit += 1; assert.ok(!t || !oceanKeys.includes(t.key), '아직 없는 배의 바다는 안 든다'); }
  assert.ok(hit > 5, `섬 둘레 바다 대물 ${hit}`);
});

test('🐟 새 물고기 열둘 — 바다마다 여섯 · 별 다섯이 다 있음 · 확인한 기록 안 · 그림·소개·힌트 · 무게가 기록을 안 넘음', () => {
  assert.deepEqual(F.SPECIES.slice(44).map((s) => [s.home, s.ko, s.star, s.min, s.max]), [
    ['islet', '자리돔', 1, 7, 16], ['islet', '용치놀래기', 1, 10, 30], ['islet', '쏨뱅이', 2, 10, 33], ['islet', '벵에돔', 3, 18, 47], ['islet', '삼치', 4, 40, 105], ['islet', '돌돔', 5, 25, 66],
    ['ocean', '날치', 1, 18, 34], ['ocean', '가다랑어', 2, 35, 95], ['ocean', '만새기', 2, 50, 150], ['ocean', '개복치', 3, 60, 270], ['ocean', '황새치', 4, 130, 400], ['ocean', '참다랑어', 5, 80, 280],
  ]);
  const G = { jaridom: 120, yongchi: 500, ssombaengi: 900, bengedom: 3000, samchi: 11000, doldom: 8000, nalchi: 600, gadarang: 20000, mansaegi: 40000, gaebokchi: 1100000, hwangsaechi: 650000, chamdarang: 460000 };
  for (const k of [...isletKeys, ...oceanKeys]) {
    const s = F.speciesOf(k);
    assert.ok(LOOKS[k], `${s.ko} 그림`);
    assert.match(F.INTRO[k], /요\.$/, `${s.ko} 소개`);
    const g = F.weightOf(s, s.max);
    assert.ok(g > 0 && g <= G[k], `${s.ko} 가장 무거울 때 ${g} g`);
  }
  for (const pl of ['islet', 'ocean']) {
    const all = new Set();
    for (const sp of F.spotsOf(pl)) for (let i = 0; i < 4000; i++) { const f = F.rollFish(sp, 0, 0); all.add(f.key); assert.equal(f.place, pl); }
    for (const k of keysOf(pl)) assert.ok(all.has(k), `${k} 나옴`);
    for (const s of [1, 2, 3, 4, 5]) assert.ok(F.poolAt(pl, s).length, `${pl} ★${s}`);
    for (const r of F.dexRows({ dex: {} }).filter((x) => x.home === pl)) { assert.ok(r.hint); assert.doesNotMatch(r.hint, /\d/, '힌트에 숫자 없음'); }
  }
  assert.ok(!/3배|쉽게 놀라|더 긴 배/.test(Object.values(F.INTRO).join()), '확인 안 된 말은 안 쓴다');
});

test('🗺️ 물가 표가 빠짐없다 — 포인트마다 그림 글자 · 물가마다 열림 글·날씨 글·하루 칸 (v498 걷기: 빠진 표 때문에 던지다 멈췄다)', () => {
  for (const pl of F.PLACES) {
    for (const s of F.spotsOf(pl)) { assert.ok(SPOT_EMOJI[s.key], `${pl} ${s.key}`); assert.deepEqual(newerIn(SPOT_EMOJI[s.key]), [], s.key); }
    assert.deepEqual(Object.keys(SPOT_OPEN[pl]), ['2', '3'], pl);
    for (const w of F.WEATHER) assert.ok(F.weatherLine(w, pl), `${pl} ${w.key}`);
    assert.ok(F.PLACE_KO[pl] && F.PLACE_EMOJI[pl]);
    if (pl !== 'lake') assert.ok(Object.prototype.hasOwnProperty.call(emptyDaily(DAY), F.FISH_PLACE[pl]), pl);
  }
  for (const s of F.SHIPS) assert.match(F.SHIP_GO[s.place], /^⚓ 출항! /);
  for (const pl of ['islet', 'ocean']) assert.match(F.SHIP_LOCK[pl], /^🔒 조선소에서/);
  assert.match(F.lakeDayLine({ fishSec: 300, fishCatch: 5, fishIslet: 2, fishOcean: 1 }), /🛳️ 섬 둘레 2 · 🚢 먼 바다 1/);
});

/** 배 이야기를 글만 보고 따로 푼다 (만드는 쪽 식을 베끼지 않는다) */
const SOLVE = {
  plate: (n) => (n[0] - n[1]) / n[2],
  pipe: (n) => (n[0] - n[1]) / n[2],
  window: (n) => n[0] * n[1] - n[2],
  seat: (n) => n[0] * n[2] + n[1] * n[3],
  vest: (n) => (n[0] + n[1]) / n[2],
  paint: (n) => (n[1] * 2) / n[0],
  crane: (n) => n[0] * n[1] + n[2],
  box: (n) => n[0] * n[2] + n[1] * n[3],
  stack: (n) => n[0] * n[1] - n[2],
  trip: (n) => n[1] - n[0] * n[2],
};
test('🚢 배 이야기 수학 — 글만 보고 따로 푼 답과 같음 · 보기 넷이 다름 · 정답 하나 · 숫자판 채점 · 같이 풀기 두 줄 · 나머지 없음', () => {
  assert.deepEqual([...SHIP_STORIES].sort(), Object.keys(SOLVE).sort());
  for (const key of SHIP_STORIES) {
    const texts = new Set();
    for (let s = 1; s <= 1500; s++) {
      const q = shipStory(key, s * 7919);
      assert.ok(q, `${key} ${s}`);
      const clean = q.text.replace(/m²/g, 'm').replace(/한 (통|사람|벌|곳|줄|층|상자|시간)/g, '');
      const nums = (clean.match(/\d+/g) || []).map(Number);
      const want = SOLVE[key](nums);
      const ok = q.choices.filter((c) => c.ok);
      assert.equal(ok.length, 1);
      assert.ok(Number.isInteger(want) && want > 0, `${q.text} → ${want}`);
      assert.equal(parseInt(ok[0].text, 10), want, q.text);
      assert.equal(new Set(q.choices.map((c) => c.text)).size, 4);
      for (const c of q.choices) if (!c.ok) assert.ok(c.hint && parseInt(c.text, 10) > 0, '오답마다 까닭');
      if (s <= 150) {
        assert.equal(lakeTyped(q, readTyped('num', { x: String(want) }, q.pad.spec)).ok, true, JSON.stringify(q.pad));
        assert.equal(lakeTyped(q, readTyped('num', { x: String(want + 1000) }, q.pad.spec)).ok, false);
        assert.equal(q.steps.length, 2);
        assert.ok(q.steps[1].final && q.steps[1].full.endsWith(`= ${want}`) && !q.steps[1].ask.includes(`= ${want}`), q.steps[1].full);
        assert.ok(!q.steps[0].ask, '첫 줄은 보여 준다');
      }
      texts.add(q.text);
    }
    assert.ok(texts.size > 80, `${key} ${texts.size}가지`);
  }
});
test('🚢 부품마다 어울리는 이야기 — 두 가지 이상 · 바로 앞 문제는 피함 · 한 번 더는 같은 꼴', () => {
  for (const s of F.SHIPS.slice(1)) {
    for (let p = 0; p < s.works; p++) {
      const at = `${s.key}:${p}`;
      const ids = new Set();
      for (let i = 1; i < 200; i++) ids.add(shipStoryFor(at, i * 31).id);
      assert.ok(ids.size >= 2, `${at} ${[...ids]}`);
      assert.ok(Y.YARD_SAY[at] && partName(s.key, p), at);
    }
  }
  for (let i = 1; i < 300; i++) {
    const a = shipStoryFor('tour:1', i);
    const b = shipStoryFor('tour:1', i, { avoid: a.qk, only: a.id.slice(2) });
    assert.equal(b.id, a.id);
    assert.notEqual(b.qk, a.qk);
  }
});

test('📚 과목 차례 — 공사마다 수학 5 · 영어 2 · 국어 1 · 논술 2 · 셋째 수학이 배 이야기 · 같은 과목 셋 내리 없음', () => {
  for (const plan of Y.WORK_PLANS) {
    const n = (s) => plan.filter((x) => x === s).length;
    assert.deepEqual([n('math'), n('english'), n('korean'), n('nonsul')], [5, 2, 1, 2]);
  }
  const all = Array.from({ length: 80 }, (_, q) => Y.slotOf(q));
  for (let w = 0; w < 8; w++) assert.equal(all.slice(w * 10, w * 10 + 10).filter((s) => s.story).length, 1);
  for (let i = 2; i < all.length; i++) assert.ok(!(all[i].subj === all[i - 1].subj && all[i].subj === all[i - 2].subj), `${i}`);
  assert.ok(all.every((s) => !s.story || s.subj === 'math'));
});
test('🧮 배운 칸 차례 — 때가 지난 칸 먼저 · 이레 안에 맞힌 칸은 뒤 · 오늘 낸 칸은 맨 뒤 · 같이 풀기 길에 있는 칸은 뺌(다 빠지면 그대로)', () => {
  const keys = ['a', 'b', 'c', 'd', 'e'];
  const days = [
    { date: DAY, yardMathKeys: [F.fishMathKey('m:a', false, T)] },
    { date: '2026-12-29', yardMathKeys: [F.fishMathKey('m:b', true, T - 4 * 86400000), F.fishMathKey('m:c', false, T - 4 * 86400000)] },
    { date: '2026-12-26', yardMathKeys: [F.fishMathKey('m:d', true, T - 7 * 86400000)] },
  ];
  assert.deepEqual(Y.yardMathOrder(keys, new Set(['a', 'b', 'e']), days, DAY), ['e', 'c', 'd', 'b', 'a']);
  assert.deepEqual(Y.yardMathOrder(keys, new Set(), [], DAY, (id) => id !== 'c'), ['c']);
  assert.deepEqual(Y.yardMathOrder(keys, new Set(), [], DAY, () => true), keys);
  assert.deepEqual(Y.yardMathOrder(null, null, null, DAY), []);
});

test('📊 하루 기록 — 첫 답만 셈 · 직접 쓰기·🤷·💡·배 이야기 몫 · 한 줄 · db 칸 · 📤 글', () => {
  assert.deepEqual(Y.yardDelta('math', true, { how: 'typed', story: true, tip: true }), { yardMathQ: 1, yardMathOk: 1, yardStoryQ: 1, yardStoryOk: 1, yardPadQ: 1, yardPadOk: 1, yardTipQ: 1 });
  assert.deepEqual(Y.yardDelta('math', false, { how: 'idk' }), { yardMathQ: 1, yardMathOk: 0, yardPadQ: 1, yardPadOk: 0, yardPadIdk: 1 });
  assert.deepEqual(Y.yardDelta('korean', false), { yardKorQ: 1, yardKorOk: 0 });
  assert.deepEqual(Y.yardDelta('music', true), {});
  const e = emptyDaily(DAY);
  for (const k of Y.YARD_DAILY) assert.equal(e[k], 0, k);
  let d = mergeDailyDelta(e, DAY, { uYard: 300, ...Y.yardDelta('math', false, { how: 'typed' }), yardMathKeys: [F.fishMathKey('m:dec.add', false, T)], yardWorks: 1 });
  d = mergeDailyDelta(d, DAY, { ...Y.yardDelta('english', true), yardAgainQ: 1, yardAgainOk: 1, yardCoach: 1 });
  assert.equal(Y.yardDayLine(d), '🚢 조선소 5분 · 끝낸 공사 1 · 첫 번에 맞힘/낸 문제 수학 0/1 · 영어 1/1 · ✍️ 직접 쓰기 0/1 · 🔁 한 번 더 1/1 · 🤝 같이 풀기 1 · 처음에 틀린 수학 칸 dec.add');
  assert.equal(d.yardMathKeys.length, 1);
  assert.equal(mergeDailyDelta(d, DAY, { yardMathKeys: d.yardMathKeys }).yardMathKeys.length, 1, '같은 줄은 한 번만');
  assert.equal(Y.yardDayLine(e), '');
  assert.equal(Y.yardDayLine(null), '');
  const txt = usageFiles([{ ...d, appOpens: 1 }], DAY, PLACES)[0].text;
  assert.match(txt, /🚢 조선소 5분[^\n]*끝낸 공사 1/);
});

test('🗂️ 등록 — 자리·겹친 창·꺼짐 이름·창을 안 겹치는 목록·서비스워커·판', () => {
  assert.ok(PLACES.some((p) => p.field === 'uYard'));
  assert.ok(OVERLAYS.some((o) => o.ids.includes('yd-yard')));
  const on = (...ids) => (id) => ids.includes(id);
  assert.equal(placeNow('home', on('yd-yard', 'lk-lake')), 'yard', '낚시터 위에 뜬 조선소는 조선소로 센다');
  assert.ok(OVERLAY_KO.some(([id]) => id === 'yd-yard'));
  for (const f of ['js/hatch.js', 'js/korbattleview.js', 'js/parcel.js']) assert.ok(src(f).includes("'yd-yard'"), f);
  const sw = src('sw.js');
  for (const f of ['shipart', 'shipmath', 'shipyard', 'yardview']) assert.ok(sw.includes(`'./js/${f}.js'`), f);
  const v = Number(/APP_VERSION = 'v(\d+)'/.exec(src('js/version.js'))[1]);
  assert.ok(v >= 498);
});

test('👀 아이 화면 글 — 남은 문제·맞힌 수·밀린 셈이 없다 · 옛 기기에 없는 그림 글자 없음', () => {
  const words = [...Object.values(Y.YARD_SAY), Y.LAUNCH_SAY, ...Object.values(Y.LAUNCH_GO), Y.YARD_REST_SAY, Y.YARD_TOP_SAY, ...Object.values(F.SHIP_GO), ...Object.values(F.SHIP_LOCK)].join('\n');
  assert.doesNotMatch(words, /남았|남은|몇 문제|밀린|아직 못|\d+\s*(문제|개|번)/);
  const yv = src('js/yardview.js').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
  assert.doesNotMatch(yv, /남은 문제|남았어요|문제 중|\/ ?\$\{WORK_Q\}/);
  for (const t of [words, yv]) assert.deepEqual(newerIn(t), []);
});

test('🔁 같은 문제인가 — 번호가 있으면 번호로 · 없으면 글로 · 비면 아님 / 같이 풀기 길에 벌써 있는 칸은 조선소가 차례를 안 되돌린다 (Codex 393·394)', () => {
  assert.equal(Y.sameQ({ id: 'e:cat', word: 'cat' }, { id: 'e:cat', word: 'cat' }), true);
  assert.equal(Y.sameQ({ id: 'e:cat' }, { id: 'e:dog' }), false);
  assert.equal(Y.sameQ({ q: '뜻은?', text: 'a' }, { q: '뜻은?', text: 'a' }), true);
  assert.equal(Y.sameQ({ q: '뜻은?', listen: 'a' }, { q: '뜻은?', listen: 'b' }), false);
  assert.equal(Y.sameQ(null, { id: 'e:cat' }), false);
  assert.match(src('js/yardview.js'), /if \(!m \|\| y\.help\.has\(m\[1\]\)\) return;/);
  const lv = src('js/lakeview.js');
  assert.match(lv, /if \(ui\.busy \|\| yardBusy \|\| isLakeOpen\(\)\) return;\n {2}ui\.busy = true;/, '낚시터와 조선소를 함께 열지 않는다');
  assert.match(lv, /\.catch\(\(\) => end\(null\)\)\.finally\(\(\) => \{ yardBusy = false; \}\)/, '못 열면 낚시터 시계를 되돌린다');
});
