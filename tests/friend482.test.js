// 🧸 낚시터 친구 (v482 — 아버님이 주신 인형 사진을 낚시에서) · 이름·사진은 비공개 저장소에만
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './fakeidb.js';
import { FRIEND_ODDS, FIRST_ODDS, palsOf, mergePals, friendMet, friendRoll, friendFish, friendRule, lakeOf, mergeLake, copyLake, lvBadge, STARS } from '../js/fishing.js';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const F = await import('../js/lakefriend.js');
const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const T = new Date(2026, 11, 25, 10).getTime();
const DAY = 864e5;
const seq = (...v) => () => (v.length > 1 ? v.shift() : v[0]);

test('🧸 만나기 — 하루 한 번 · 다음 날 또 · 💰·물고기 도감은 그대로 · 틀린 id 거절', () => {
  const p = { coins: 70, fishing: null };
  assert.deepEqual(friendRule(p, 'f1', T), { ok: true, first: true, n: 1 });
  assert.deepEqual(p.fishing.pals, { f1: { n: 1, d: '2026-12-25', l: '2026-12-25' } });
  assert.deepEqual(friendRule(p, 'f1', T + 60000), { ok: false, why: 'day' });
  assert.deepEqual(friendRule(p, 'f2', T + 60000), { ok: false, why: 'day' }, '다른 친구도 오늘은 끝');
  assert.deepEqual(friendRule(p, 'f1', T + DAY), { ok: true, first: false, n: 2 });
  assert.deepEqual(p.fishing.pals.f1, { n: 2, d: '2026-12-25', l: '2026-12-26' });
  assert.deepEqual(friendRule(p, 'f1', T), { ok: false, why: 'day' }, '시계를 뒤로 돌려도');
  for (const x of ['', 'A', '../x', null, 'a'.repeat(21)]) assert.equal(friendRule(p, x, T + 9 * DAY).why, 'bad');
  assert.equal(p.coins, 70);
  assert.deepEqual(p.fishing.dex, {});
});

test('🎲 입질 — 사진 받은 친구만 · 처음은 더 자주 · 못 만난 친구 먼저 · 다 만났으면 오래된 친구 · 오늘 만났으면 안 옴', () => {
  assert.ok(FRIEND_ODDS < FIRST_ODDS && FIRST_ODDS <= 0.3);
  assert.equal(friendRoll(null, [], '2026-12-25', () => 0), '');
  assert.equal(friendRoll(null, ['f1'], '2026-12-25', () => FIRST_ODDS - 0.001), 'f1');
  assert.equal(friendRoll(null, ['f1'], '2026-12-25', () => FIRST_ODDS), '');
  const raw = { pals: { f1: { n: 1, d: '2026-12-20', l: '2026-12-22' }, f2: { n: 1, d: '2026-12-20', l: '2026-12-20' } } };
  assert.equal(friendRoll(raw, ['f1', 'f2'], '2026-12-25', () => FRIEND_ODDS), '');
  assert.equal(friendRoll(raw, ['f1', 'f2'], '2026-12-25', () => 0), 'f2');
  assert.equal(friendRoll(raw, ['f1', 'f2', 'f3'], '2026-12-25', () => 0.2), 'f3');
  assert.equal(friendRoll(null, ['f1', 'f2'], '2026-12-25', seq(0, 0.99)), 'f2');
  assert.equal(friendRoll(raw, ['f1', 'f2'], '2026-12-22', () => 0, 1), '');
  assert.equal(friendMet(raw, '2026-12-22'), true);
  assert.equal(friendMet(raw, '2026-12-23'), false);
});

test('💾 저장·병합 — 고쳐 읽기에 남고 · 수는 큰 쪽 · 처음은 이른 날 · 마지막은 늦은 날 · 깨진 칸은 뺌 · 없으면 칸도 없음', () => {
  const a = { pals: { f1: { n: 3, d: '2026-12-21', l: '2026-12-25' }, BAD: { n: 1, d: '2026-12-21', l: '2026-12-21' }, f9: { n: 1 } } };
  const b = { pals: { f1: { n: 1, d: '2026-12-20', l: '2026-12-22' }, f2: { n: 1, d: '2026-12-23', l: '2026-12-23' } } };
  const want = { f1: { n: 3, d: '2026-12-20', l: '2026-12-25' }, f2: { n: 1, d: '2026-12-23', l: '2026-12-23' } };
  assert.deepEqual(mergeLake(a, b).pals, want);
  assert.deepEqual(mergeLake(b, a).pals, want);
  assert.deepEqual(mergePals(null, null), {});
  assert.deepEqual(Object.keys(copyLake(a).pals), ['f1']);
  assert.ok(!('pals' in lakeOf({})) && !('pals' in mergeLake({}, {})));
  assert.deepEqual(palsOf({ f1: { n: -4, d: '2026-12-25', l: '2026-12-20' } }), { f1: { n: 1, d: '2026-12-20', l: '2026-12-25' } });
});

test('🐟 걸린 꼴 — 셀처럼 ★3 사투 · 정체는 사투부터 표시', () => {
  const f = friendFish({ m: 10 }, 'f1');
  assert.equal(f.friend, 'f1');
  assert.ok(STARS[f.star]);
  assert.equal(lvBadge('fight', f), '🧸 반가운 친구 문제');
  assert.ok(!f.cell);
});

const webp = () => new Blob([new Uint8Array([82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80, 1, 2])], { type: 'image/webp' });
const LIST = [{ id: 'f1', ko: '곰돌이', say: '안녕', file: 'friends/f1.webp', v: 1 }, { id: 'f2', ko: '토끼', file: 'friends/f2.webp', v: 1 }, { id: 'f1', ko: '겹침', file: 'friends/x.webp' }, { id: 'f3', ko: '<b>', file: 'friends/f3.webp' }, { id: 'f4', ko: '길', file: '../f4.webp' }, null];
test('📥 받기 — 꼴이 맞는 줄만 · 사진까지 받은 친구만 · 다시 켜도 남음 · 빈 목록이면 그대로 · 판이 바뀌면 다시', async () => {
  assert.deepEqual(F.friendRows(LIST).map((r) => r.id), ['f1', 'f2']);
  let calls = 0;
  const deps = { now: () => T, readList: async (p) => { assert.equal(p, F.FRIEND_PATH); return LIST; }, getRaw: async (f) => { calls++; return f.includes('f2') ? new Blob(['<html>']) : webp(); } };
  assert.equal(await F.syncFriends(true, deps), 1);
  assert.deepEqual(F.friendsReady().map((r) => r.id), ['f1'], '사진이 아닌 것은 안 나옴');
  assert.equal(calls, 2);
  const one = { ...deps, readList: async () => { calls += 10; return [LIST[0]]; } };
  assert.equal(await F.syncFriends(true, one), 0);
  assert.equal(await F.syncFriends(false, one), 0, '다 받았으면 10분 안엔 안 받음');
  assert.equal(calls, 12);
  assert.equal(await F.syncFriends(true, { ...deps, readList: async () => [] }), 0);
  assert.equal(F.friendsReady().length, 1);
  F.forgetFriends();
  assert.equal(F.friendsReady().length, 0);
  assert.equal(await F.loadFriends(), 1);
  assert.equal(F.friendById('f1').ko, '곰돌이');
  assert.equal(await F.syncFriends(true, { ...deps, readList: async () => [{ ...LIST[0], v: 2 }] }), 1);
});

test('📥 새 사진을 못 받아도 있던 친구는 남음 (Codex 353 P2-1) · 실패하면 바로 다시 받을 수 있음', async () => {
  const ok = { now: () => T + 5 * DAY, readList: async () => [{ ...LIST[0], v: 3 }], getRaw: async () => webp() };
  assert.equal(await F.syncFriends(true, ok), 1);
  const bad = { ...ok, readList: async () => [{ ...LIST[0], v: 4 }, LIST[1]], getRaw: async () => { throw new Error('끊김'); } };
  assert.equal(await F.syncFriends(true, bad), 0);
  assert.deepEqual(F.friendsReady().map((r) => [r.id, r.v]), [['f1', 3]]);
  F.forgetFriends();
  assert.equal(await F.loadFriends(), 1, '다시 켜도');
  assert.equal(await F.syncFriends(false, { ...bad, getRaw: ok.getRaw }), 2, '실패 뒤엔 10분을 기다리지 않는다');
  await F.syncFriends(true, { ...ok, readList: async () => { throw new Error('인터넷 없음'); } });
  assert.equal(await F.syncFriends(false, { ...ok, readList: async () => [{ ...LIST[0], v: 5 }] }), 1);
});

test('🔌 잇기 — 저장 길 · 옛 창 닫기 · 서비스워커 · 공개 코드에 그림 파일 없음 · 셀·물고기 길과 갈림', () => {
  assert.match(src('js/xp.js'), /return houseDo\(\(p\) => lakeFriendRule\(p, id, Date\.now\(\)\)\);/);
  assert.ok(Number((/const DB_VERSION = (\d+);/.exec(src('js/db.js')) || [])[1]) >= 9);
  assert.match(src('sw.js'), /'\.\/js\/lakefriend\.js'/);
  const v = src('js/fishview.js');
  assert.match(v, /if \(f\.friend\) \{ await keepFriend\(f\); return; \}\n\s*if \(f\.cell\)/);
  assert.match(v, /if \(ui !== me\) return;\n\s*if \(!r \|\| \(!r\.ok && r\.why !== 'day'\)\) \{ keepFailed\(f\); return; \}/);
  assert.match(src('js/app.js'), /loadFriends\(\)\.catch\(\(\) => 0\)\.then\(/);
  assert.match(src('js/lakeview.js'), /syncFriends\(\)\.catch\(\(\) => \{\}\);[^\n]*\n\s*openLake\(\{/);
  assert.match(v, /r\.ok \? '함께 놀다가[^']*사진을 남겼어요\.' : /);
  assert.match(src('js/lakeview.js'), /friendRoll\(lakeRaw\(\), friendsReady\(\)/);
});
