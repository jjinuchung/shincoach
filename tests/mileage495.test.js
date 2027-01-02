// 💳 v495 마일리지 (2027-01-02 아버님 「흔한 거나 보통인 애들을 아이템샵에서 팔아 코인 말고 마일리지로 · 10개면 엄마 손바닥」) — node --test tests/mileage495.test.js
//   ① 고를 수 있는 것 — ⭐·⭐⭐만 · 한 마리는 남김 · 많은 것부터
//   ② 팔기 — 한꺼번에 · 하나라도 안 되면 아무것도 · 하루 스무 마리(v496) · 마일리지 = 마릿수 · 코인은 그대로
//   ③ 저장·병합·복사 · 진짜 프로필로 모아서 엄마 손바닥 사기
//   ④ 화면 연결 · 📤
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MILE, MILE_ID, mileMons, mileRule, mileSoldOn, mileWeek, milesOf, mergeMiles } from '../js/mileage.js';
import { MILE as MILE_ITEM, MOM_HAND, itemById } from '../js/items.js';
import { haveOf } from '../js/evolve.js';
import { initProfile, getProfileSnapshot, houseDo, mileOffers, mileSell, buyItemWhy, useItem, itemCount, haveCount, rarityIn, soldCount } from '../js/xp.js';
import { ROSTER } from '../js/pokemon.js';
import { rewardText } from '../js/rewardlog.js';

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const D = '2027-01-02';
const RAR = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 1, 7: 2 };
const ctx = { rarity: (id) => RAR[id], known: (id) => id in RAR };
const pf = (more = {}) => ({ caught: { 1: 4, 2: 9, 3: 9, 4: 9, 5: 9, 6: 1, 7: 3, 99: 9 }, mons: { 2: { sold: 2, lv: 5 }, 7: { evo: 1 } }, coins: 7, items: { stone_math: 2 }, ...more });

test('① 팔 수 있는 것 — ⭐·⭐⭐만 · 두 마리부터(진화·이미 판 것 뺀 수) · 모르는 포켓몬 빼고 · 많이 있는 것부터', () => {
  assert.deepEqual(mileMons(pf(), ctx), [
    { id: 2, have: 7, rarity: 2, spare: 6 }, { id: 1, have: 4, rarity: 1, spare: 3 }, { id: 7, have: 2, rarity: 2, spare: 1 },
  ]);
  assert.deepEqual(mileMons({}, ctx), []);
  // 등급은 있어도 명단에 없는 번호는 안 나온다
  assert.deepEqual(mileMons({ caught: { 1: 3, 6: 3 } }, { rarity: () => 1, known: (id) => id !== 6 }).map((m) => m.id), [1]);
  assert.deepEqual([MILE.perDay, MILE.maxRarity], [20, 2]); // v496 — 아버님 「하루에 20마리까지」
});

test('② 팔기 — 여러 종을 한꺼번에 · 마일리지 = 마릿수 · 코인·도감(잡은 수) 그대로 · 레벨 그대로 · 그날 기록', () => {
  const p = pf();
  const caught = { ...p.caught };
  assert.deepEqual(mileRule(p, { day: D, picks: { 1: 3, 2: 2 } }, ctx), { ok: true, n: 5 });
  assert.deepEqual([p.items.mile, p.items.stone_math, p.coins], [5, 2, 7]);
  assert.deepEqual(p.caught, caught);
  assert.deepEqual(p.mons[2], { sold: 4, lv: 5 });
  assert.equal(haveOf(p.caught[1], p.mons[1]), 1, '한 마리는 남는다');
  assert.deepEqual(p.miles, { [D]: { 1: 3, 2: 2 } });
  assert.equal(mileRule(p, { day: D, picks: { 1: 1 } }, ctx).why, 'have', '마지막 한 마리는 못 판다');
  assert.deepEqual(mileRule(p, { day: D, picks: { 2: 1 } }, ctx), { ok: true, n: 1 });
  assert.deepEqual([p.items.mile, p.miles[D][2], mileSoldOn(p.miles, D)], [6, 3, 6]);
});

test('② 하나라도 안 되면 아무것도 안 판다 — 남길 한 마리 · ⭐⭐⭐부터 · 모르는 것 · 이상한 수·날', () => {
  for (const [picks, why] of [[{ 1: 1, 2: 7 }, 'have'], [{ 1: 1, 3: 1 }, 'have'], [{ 4: 1 }, 'have'], [{ 5: 1 }, 'have'], [{ 6: 1 }, 'have'], [{ 1: 1, 99: 1 }, 'bad'],
    [{}, 'bad'], [null, 'bad'], [{ 1: 0 }, 'bad'], [{ 1: -1 }, 'bad'], [{ 1: 1.5 }, 'bad'], [{ 1: 'x' }, 'bad'], [{ x: 1 }, 'bad'], [[1], 'bad']]) {
    const p = pf();
    const before = JSON.stringify(p);
    const r = mileRule(p, { day: D, picks }, ctx);
    assert.deepEqual([r.ok, r.why], [false, why], JSON.stringify(picks));
    assert.equal(JSON.stringify(p), before, '아무것도 안 바뀐다');
  }
  assert.equal(mileRule(pf(), { day: '오늘', picks: { 1: 1 } }, ctx).why, 'bad');
  assert.equal(mileRule(pf(), null, ctx).why, 'bad');
});

test('② 하루 스무 마리까지 — 딱 스물은 되고 넘으면 안 된다 · 다음 날 다시', () => {
  const p = pf({ caught: { 1: 30, 2: 30 }, mons: {} });
  assert.equal(mileRule(p, { day: D, picks: { 1: 11, 2: 10 } }, ctx).why, 'limit');
  assert.equal(mileRule(p, { day: D, picks: { 1: 11, 2: 9 } }, ctx).ok, true);
  assert.equal(mileRule(p, { day: D, picks: { 1: 1 } }, ctx).why, 'limit');
  assert.equal(mileRule(p, { day: '2027-01-03', picks: { 1: 1 } }, ctx).ok, true);
  assert.equal(p.items.mile, 21);
});

test('③ 고쳐 읽기·병합 — 깨진 칸 빼기 · 60일 · 날·포켓몬마다 큰 쪽(옛 백업이 그날 몫을 다시 열지 못하게) · 최근 7일', () => {
  assert.deepEqual(milesOf({ [D]: { 1: 2, x: 3, 2: 'a', 3: -1 }, 어제: { 1: 1 }, '2027-01-01': 5 }), { [D]: { 1: 2 } });
  assert.deepEqual([milesOf(null), milesOf([1])], [{}, {}]);
  const many = Object.fromEntries(Array.from({ length: 70 }, (_, i) => [new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10), { 1: 1 }]));
  assert.equal(Object.keys(milesOf(many)).length, 60);
  assert.ok(!('2026-10-01' in milesOf(many)), '오래된 날부터 지운다');
  const a = { [D]: { 1: 3, 2: 1 } };
  const b = { [D]: { 2: 4 }, '2027-01-01': { 1: 1 } };
  for (const m of [mergeMiles(a, b), mergeMiles(b, a)]) assert.deepEqual(m, { [D]: { 1: 3, 2: 4 }, '2027-01-01': { 1: 1 } });
  const w = { '2026-12-26': { 1: 5 }, '2026-12-27': { 1: 2 }, [D]: { 2: 1 }, '2027-01-03': { 1: 9 } };
  assert.equal(mileWeek(w, D), 3);
});

test('③ 진짜 프로필로 — 모아서 엄마 손바닥을 산다 · 모자라면 못 삼 · 겹쳐 눌러도 한 번 · 쓸 때도 저장된 가방에서', async () => {
  await initProfile();
  const pf0 = getProfileSnapshot();
  const low = ROSTER.map((r) => r.id).filter((id) => [1, 2].includes(rarityIn(pf0, id)));
  const high = ROSTER.map((r) => r.id).find((id) => rarityIn(pf0, id) === 3);
  const [x, y] = low;
  await houseDo((p) => { p.caught = { [x]: 19, [y]: 9, [high]: 9 }; p.coins = 50; p.items = { mile: 1 }; return { ok: true }; });
  const of = mileOffers(D);
  assert.deepEqual(of.mons.map((m) => m.id).sort((a, b) => a - b), [x, y].sort((a, b) => a - b));
  assert.equal(of.left, 20);
  assert.equal((await buyItemWhy('momhand')).ok, false);
  assert.deepEqual(await mileSell({ day: D, picks: { [x]: 5, [y]: 4 } }), { ok: true, n: 9 });
  assert.deepEqual([itemCount('mile'), haveCount(x), haveCount(y), soldCount(x), mileOffers(D).left], [10, 14, 5, 5, 11]);
  // 마일리지 10 — 두 번 겹쳐 눌러도 하나
  const two = await Promise.all([buyItemWhy('momhand'), buyItemWhy('momhand')]);
  assert.deepEqual(two.map((r) => r.ok).sort(), [false, true]);
  assert.deepEqual([itemCount('momhand'), itemCount('mile'), getProfileSnapshot().coins], [1, 0, 50], '코인은 안 든다');
  const used = await Promise.all([useItem('momhand'), useItem('momhand')]);
  assert.deepEqual(used.sort(), [false, true], '마지막 하나로 두 번 살아나지 못한다');
  assert.deepEqual(await mileSell({ day: D, picks: { [x]: 10 } }), { ok: true, n: 10 });
  assert.equal(mileOffers(D).left, 1);
  const both = await Promise.all([mileSell({ day: D, picks: { [x]: 1 } }), mileSell({ day: D, picks: { [y]: 1 } })]);
  assert.deepEqual(both.map((r) => r.ok).sort(), [false, true], '하루 몫도 저장된 기록으로');
});

test('④ 물건 · 화면 연결 · 📤', () => {
  assert.equal(MILE_ITEM.id, MILE_ID);
  assert.equal(itemById(MILE_ID), MILE_ITEM);
  assert.deepEqual(MOM_HAND.stones, { [MILE_ID]: 10 });
  const shop = src('js/shop.js');
  assert.ok(shop.includes('list.appendChild(mileSection(boughtId));'));
  assert.match(shop, /b\.id = 'shop-mile';\n  b\.addEventListener\('click', openMile\);/);
  const v = src('js/mileview.js');
  assert.ok(v.includes('mileSell({ day: todayKey(), picks:'), '날은 누를 때마다 (Codex 386차)');
  assert.ok(v.includes('if (!wrap.isConnected) { o.onLate(r.ok ? r.n : 0); return; }'));
  // 저장 중 표시는 화면이 바뀌어도 이어지고, 저장이 깨져도 풀린다 (Codex 387차)
  assert.match(v, /\nlet busy = false;\n/);
  assert.match(v, /try \{ r = await mileSell\(.*\); \} finally \{ busy = false; \}/);
  assert.ok(shop.includes("if ($('shop').hidden || ballCtx) return; if ($('shop-list').querySelector('.ml')) { openMile(); say(got(n)); } else renderShop(got(n)); };"));
  for (const f of ['./js/mileage.js', './js/mileview.js']) assert.ok(src('sw.js').includes(`'${f}'`), f);
  const db = src('js/db.js');
  assert.ok(db.includes('if (cur.miles || rec.miles) out.miles = mergeMiles(cur.miles, rec.miles);'));
  const txt = rewardText({ profile: pf({ miles: { [D]: { 1: 3 } } }), snaps: {}, days: [], today: D });
  assert.match(txt, /- 💳 마일리지로 판 포켓몬: 최근 7일 3마리/);
  assert.match(src('js/rewardlog.js'), /\['sold', '🏪·💳 판 포켓몬'\]/, '5일장과 마일리지를 함께 센 수 (Codex 386차)');
  assert.ok(!/마일리지로 판/.test(rewardText({ profile: pf(), snaps: {}, days: [], today: D })));
});
