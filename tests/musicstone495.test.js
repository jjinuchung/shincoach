// 🟪 v495 음악스톤 (2027-01-02 아버님 「음악 스톤도 만들어줘」) — node --test tests/musicstone495.test.js
//   ① 얻기 — 📖 책 곡 「곡 전체」를 🎉로 끝냄 · 🎧 진짜 피아노 + 어른 확인 · 하루 STONE_DAY · 같은 곡·손·도움은 하루 한 번 · 🎼 연습곡·한 줄·👏🎺는 없음
//   ② 지난 몫 — 남은 연습 기록에서 같은 규칙으로 한 번만 · 새 판이 지난 몫에 또 세이지 않는다
//   ③ 병합·복사 — 옛 백업으로 그날 몫을 다시 열지 못한다
//   ④ 쓰기 — 음악 포켓몬은 🟪로 큰다 · 건틀릿·상점·📤에 보인다
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MUSIC_STONE, STONE_DAY, PIANO_DAILY, BEAT, KEEP_DAYS, tapRule, listenRule, stoneDueRule, monsDueRule, pianoOf, copyPiano, mergePiano, pianoDayLine, pianoMd, dayKeyOf,
} from '../js/piano.js';
import { STONE_MUSIC, STONES, itemById, lootBox } from '../js/items.js';
import { STONE_ID, stoneIdFor } from '../js/evolve.js';
import { initProfile, getProfileSnapshot, houseDo, pianoTap, pianoListen, pianoStoneDue, growInfo, levelUpMon, itemCount } from '../js/xp.js';
import { itemSellPrice } from '../js/sell.js';

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const NOW = new Date('2027-01-02T18:00:00').getTime();
const DAY = 86400000;
const play = (more = {}) => ({ song: 'bk', line: -1, hand: 'L', lv: 1, sp: 1, ok: 95, bad: 5, g: 85, book: true, ...more });
const have = (p) => Number((p.items || {})[MUSIC_STONE]) || 0;
/** 지난 몫을 이미 센 빈 프로필 — 얻는 규칙만 볼 때 */
const fresh = () => ({ piano: { st0: { n: 0, at: 1 } } });

test('① 🎉로 끝낸 책 곡 전체 → 하나 · 가방에 바로 · 연습 기록 줄에 표시', () => {
  const p = fresh();
  const r = tapRule(p, play(), NOW);
  assert.deepEqual([r.ok, r.stone, r.stoneWhy], [true, 1, undefined]);
  assert.equal(have(p), 1);
  assert.equal(pianoOf(p.piano).log.at(-1).z, 1);
  assert.deepEqual(pianoOf(p.piano).days['2027-01-02'].st, ['t|bk|L|1']);
});

test('① 문턱 — 박자 점수 great에서 딱 · 맞게 누른 비율이 모자라면 점수가 높아도 없음 · 점수를 모르면 없음', () => {
  for (const [more, want] of [[{ g: BEAT.great }, 1], [{ g: BEAT.great - 1 }, 0], [{ g: 100, ok: 6, bad: 4 }, 0], [{ g: undefined }, 0], [{ g: 85.5 }, 0]]) {
    const p = fresh();
    const r = tapRule(p, play(more), NOW);
    assert.equal(r.ok, true);
    assert.equal(r.stone || 0, want, JSON.stringify(more));
    assert.equal(have(p), want, JSON.stringify(more));
    assert.equal(r.stoneWhy, undefined, '🎉가 아니면 까닭도 말하지 않는다');
  }
});

test('① 🎼 연습곡 · 한 줄 연습은 없음 (🎹 칸과 같은 까닭)', () => {
  for (const more of [{ book: false }, { book: 1 }, { line: 0 }]) {
    const p = fresh();
    assert.equal(tapRule(p, play(more), NOW).stone, undefined, JSON.stringify(more));
    assert.equal(have(p), 0);
  }
});

test('① 같은 곡·손·도움은 하루 한 번 → same · 손·곡·도움 가운데 하나만 달라도 둘째 · 셋째는 cap · 다음 날 다시', () => {
  assert.equal(STONE_DAY, 2);
  for (const other of [{ hand: 'R' }, { song: 'bk2' }, { lv: 2 }]) {
    const p = fresh();
    tapRule(p, play(), NOW);
    const again = tapRule(p, play({ sp: 0.8 }), NOW + 1000);
    assert.deepEqual([again.stone, again.stoneWhy], [undefined, 'same'], '빠르기만 바꾼 것은 같은 줄');
    assert.equal(tapRule(p, play(other), NOW + 2000).stone, 1, JSON.stringify(other));
    const third = tapRule(p, play({ song: 'bk3' }), NOW + 3000);
    assert.deepEqual([third.stone, third.stoneWhy], [undefined, 'cap']);
    assert.equal(have(p), 2);
    assert.equal(tapRule(p, play(), NOW + DAY).stone, 1, '다음 날');
    assert.equal(have(p), 3);
  }
});

test('① 💰를 다 받은 날에도 · 🎹 칸을 다 채운 날에도 스톤은 따로', () => {
  const p = fresh();
  p.piano.days = { '2027-01-02': { paid: 5, coins: 75, notes: 0, won: 1, book: { n: 10 } } };
  const r = tapRule(p, play(), NOW);
  assert.deepEqual([r.coins, r.slot, r.stone], [0, 'cap', 1]);
  assert.deepEqual(pianoOf(p.piano).days['2027-01-02'].st, ['t|bk|L|1'], '그날 줄도 저장된다(또 받지 않게)');
  assert.equal(tapRule(p, play(), NOW + 1).stone, undefined);
});

test('① 🎧 진짜 피아노 — 책 곡 전체면 하나 · 태블릿 치기와 하루 몫을 함께 · 음표 칸이 다 찬 날에도 · 한 줄·연습곡은 없음', () => {
  const p = fresh();
  const L = { song: 'bk', line: -1, hand: 'L', lv: 1, sp: 1, book: true };
  assert.equal(listenRule(p, { ...L, line: 0 }, NOW).stone, undefined);
  assert.equal(listenRule(p, { ...L, book: false }, NOW).stone, undefined);
  assert.equal(listenRule(p, { ...L, book: undefined }, NOW).stone, undefined);
  const r = listenRule(p, L, NOW + 1);
  assert.deepEqual([r.counted, r.why, r.stone], [false, 'cap', 1], '음표 칸은 다 찼어도');
  assert.deepEqual([pianoOf(p.piano).notes, pianoOf(p.piano).days['2027-01-02'].notes], [3, 3], '음표 칸은 그대로 셋');
  assert.equal(listenRule(p, L, NOW + 2).stone, undefined, '같은 줄');
  assert.equal(tapRule(p, play(), NOW + 3).stone, 1, '태블릿 치기는 다른 줄');
  assert.equal(listenRule(p, { ...L, hand: 'R' }, NOW + 4).stone, undefined, '하루 둘');
  assert.equal(have(p), 2);
  assert.equal(pianoOf(p.piano).log.filter((x) => x.z === 1).length, 2);
  // 차례가 거꾸로여도 — 태블릿으로 받은 줄을 🎧가 지우지 않는다
  const q = fresh();
  tapRule(q, play(), NOW);
  assert.equal(listenRule(q, L, NOW + 1).stone, 1);
  assert.deepEqual(pianoOf(q.piano).days['2027-01-02'].st, ['t|bk|L|1', 'l|bk|L|1']);
  assert.equal(listenRule(q, { ...L, hand: 'B' }, NOW + 2).stone, undefined);
});

test('① 시계가 뒤로 간 판은 아무것도 안 준다', () => {
  const p = fresh();
  p.piano.days = { '2027-01-05': { paid: 1, coins: 15, notes: 0 } };
  assert.deepEqual(tapRule(p, play(), NOW), { ok: false, why: 'clock' });
  assert.deepEqual(listenRule(p, { song: 'bk', line: -1, hand: 'L', lv: 1, sp: 1, book: true }, NOW), { ok: false, why: 'clock' });
  assert.equal(have(p), 0);
});

// ───────────── ② 지난 몫 ─────────────
const row = (at, more = {}) => ({ at, m: 't', s: 'bk', n: -1, h: 'L', lv: 1, sp: 1, ok: 95, bad: 5, c: 15, x: 1, g: 85, k: 1, ...more });

test('② 지난 몫 — 하루 둘 · 같은 줄은 하루 한 번 · 🎉·책 곡·곡 전체만 · 한 번만', () => {
  const log = [
    row(NOW - 3 * DAY), row(NOW - 3 * DAY + 1), row(NOW - 3 * DAY + 2, { h: 'R' }), row(NOW - 3 * DAY + 3, { h: 'B' }), // 그날 2
    row(NOW - 2 * DAY), // 1
    row(NOW - DAY, { g: 79 }), row(NOW - DAY + 1, { k: 0 }), row(NOW - DAY + 2, { n: 0 }), row(NOW - DAY + 3, { ok: 5, bad: 5 }), { ...row(NOW - DAY + 4), m: 'l' }, { ...row(NOW - DAY + 5), g: undefined }, // 0
  ];
  const p = { piano: { log }, items: { stone_english: 4 } };
  assert.deepEqual(stoneDueRule(p, NOW), { ok: true, n: 3 });
  assert.deepEqual([have(p), p.items.stone_english], [3, 4]);
  assert.deepEqual(pianoOf(p.piano).st0, { n: 3, at: NOW });
  assert.deepEqual(stoneDueRule(p, NOW + 1), { ok: true, n: 0 }, '한 번만');
  assert.equal(have(p), 3);
  assert.match(pianoMd(p.piano, '2027-01-02'), /🟪 음악스톤이 생기기 전 🎉 판 몫 3개를 2027-01-02에 받음/);
});

test('② 오늘 친 지난 몫은 오늘 줄에도 — 같은 날 또 받지 않는다', () => {
  const p = { piano: { log: [row(NOW - 3600000)], days: { '2027-01-02': { paid: 1, coins: 15, notes: 2 } }, notes: 2 } };
  assert.equal(stoneDueRule(p, NOW).n, 1);
  assert.deepEqual(pianoOf(p.piano).days['2027-01-02'], { paid: 1, coins: 15, notes: 2, st: ['t|bk|L|1'] }, '그날 다른 칸은 그대로');
  assert.equal(tapRule(p, play(), NOW).stoneWhy, 'same');
  assert.equal(tapRule(p, play({ hand: 'R' }), NOW).stone, 1);
  assert.equal(tapRule(p, play({ hand: 'B' }), NOW).stoneWhy, 'cap');
  assert.equal(have(p), 2);
});

test('② 지난 날 몫은 그날 줄에도 — 시계를 그날로 돌려도 또 받지 않는다 (Codex 384차) · 같은 줄 둘뿐인 날은 하나', () => {
  const old = NOW - 2 * DAY;
  const p = { piano: { log: [row(old), row(old + 1, { h: 'R' })], days: { '2026-12-31': { paid: 2, coins: 30, notes: 1 } }, notes: 1 } };
  assert.equal(stoneDueRule(p, NOW).n, 2);
  assert.deepEqual(pianoOf(p.piano).days['2026-12-31'], { paid: 2, coins: 30, notes: 1, st: ['t|bk|L|1', 't|bk|R|1'] });
  const back = tapRule(p, play(), old + 5000);
  assert.deepEqual([back.ok, back.stone, back.stoneWhy], [true, undefined, 'same']);
  assert.equal(tapRule(p, play({ hand: 'B' }), old + 6000).stoneWhy, 'cap');
  assert.equal(have(p), 2);
  const q = { piano: { log: [row(old), row(old + 1, { sp: 0.8 })] } };
  assert.equal(stoneDueRule(q, NOW).n, 1);
});

test('② 들어올 때 못 셌어도 새 판이 먼저 지난 몫을 센다 — 새 판이 지난 몫에 또 세이지 않는다', () => {
  const p = { piano: { log: [row(NOW - DAY)] } };
  assert.equal(tapRule(p, play(), NOW).stone, 1);
  assert.equal(have(p), 2, '지난 몫 1 + 새 판 1');
  assert.deepEqual(stoneDueRule(p, NOW + 1), { ok: true, n: 0 });
  assert.equal(have(p), 2);
  const q = { piano: { log: [row(NOW - DAY)] } };
  listenRule(q, { song: 'bk', line: -1, hand: 'L', lv: 1, sp: 1, book: true }, NOW);
  assert.equal(have(q), 2);
  const r = {};
  tapRule(r, play(), NOW); // 첫 판 — 기록이 없던 아이
  assert.deepEqual([have(r), stoneDueRule(r, NOW + 1).n], [1, 0], '첫 판도 나중에 또 세이지 않는다');
});

test('② 남은 기록이 없으면 프로필을 안 건드린다', () => {
  const p = { coins: 3 };
  assert.deepEqual(stoneDueRule(p, NOW), { ok: true, n: 0 });
  assert.deepEqual(p, { coins: 3 });
});

// ───────────── ③ 병합·복사 ─────────────
test('③ 병합 — 그날 받은 줄은 합집합 · 지난 몫을 센 표시는 한쪽이라도 있으면 · 옛 백업으로 다시 못 받는다', () => {
  const old = { log: [row(NOW - DAY)] };
  const p = { piano: copyPiano(old) };
  stoneDueRule(p, NOW);
  tapRule(p, play(), NOW);
  for (const m of [mergePiano(old, p.piano), mergePiano(p.piano, old)]) {
    assert.deepEqual(m.st0, { n: 1, at: NOW });
    const q = { piano: m };
    assert.equal(stoneDueRule(q, NOW + 1).n, 0);
    assert.equal(tapRule(q, play(), NOW + 2).stoneWhy, 'same');
  }
  const a = { st0: { n: 0, at: 1 }, days: { '2027-01-02': { paid: 1, coins: 15, notes: 0, st: ['t|bk|L|1'] } } };
  const b = { st0: { n: 2, at: 5 }, days: { '2027-01-02': { paid: 1, coins: 15, notes: 0, st: ['t|bk|R|1', 't|bk|L|1'] } } };
  for (const m of [mergePiano(a, b), mergePiano(b, a)]) {
    assert.deepEqual([...m.days['2027-01-02'].st].sort(), ['t|bk|L|1', 't|bk|R|1']);
    assert.deepEqual(m.st0, { n: 2, at: 5 });
  }
});

test('③ 고쳐 읽기·복사 — 깨진 줄·겹친 줄은 빼고 · 하루 몫으로 자르지 않는다 · 복사본을 고쳐도 원본 그대로 · 스톤만 받은 날도 남는다', () => {
  const raw = { days: { '2027-01-02': { st: ['t|bk|L|1', 't|bk|L|1', 'x|bk|L|1', 't|bk|Q|1', 't|bk|L|9', 5, 't|bk|R|1', 'l|bk|B|4'] } }, st0: { n: 2, at: 9 } };
  assert.deepEqual(pianoOf(raw).days['2027-01-02'].st, ['t|bk|L|1', 't|bk|R|1', 'l|bk|B|4'], '셋 — 하루 몫(둘)로 자르지 않는다');
  const c = copyPiano(raw);
  c.days['2027-01-02'].st.push('t|z|L|1');
  c.st0.n = 99;
  assert.equal(pianoOf(raw).days['2027-01-02'].st.length, 3);
  assert.equal(raw.st0.n, 2);
  assert.equal('st' in (pianoOf({ days: { '2027-01-02': { paid: 1, st: 'junk' } } }).days['2027-01-02']), false, '없으면 옛 꼴 그대로');
  assert.equal('st0' in pianoOf({ st0: { n: 3 } }), false, '때가 없는 표시는 표시가 아니다');
  assert.ok(KEEP_DAYS >= 2);
});

// ───────────── ④ 쓰기 · 보이기 ─────────────
test('④ 아이템 — id가 한 이름 · 못 팖 · 🎁 상자에 안 나옴 · 논술은 그대로 🟩 · 편지는 그대로 🔶', () => {
  assert.equal(STONE_MUSIC.id, MUSIC_STONE);
  assert.equal(STONE_ID.music, MUSIC_STONE);
  assert.equal(itemById(MUSIC_STONE), STONE_MUSIC);
  assert.ok(STONES.includes(STONE_MUSIC));
  assert.deepEqual(['music', 'nonsul', 'letter', 'gift'].map(stoneIdFor), ['stone_music', 'stone_korean', 'stone_english', 'stone_english']);
  assert.ok(!(itemSellPrice(STONE_MUSIC) > 0), '못 판다');
  for (let i = 0; i < 400; i++) { const b = lootBox(() => (i + 0.5) / 400); assert.notEqual(b && (b.id || (b.item && b.item.id)), MUSIC_STONE); }
});

test('④ 저장된 프로필로 — 받은 스톤이 가방에 · 음악 포켓몬을 🟪로 키운다(🔶는 안 준다)', async () => {
  await initProfile();
  await houseDo((p) => { p.piano = { log: [row(Date.now() - 2 * DAY), row(Date.now() - 2 * DAY + 1, { h: 'R' })] }; p.caught = { 433: 1 }; p.coins = 500; p.items = { stone_english: 5 }; return { ok: true }; });
  const d = await pianoStoneDue();
  assert.equal(d.n, 2);
  assert.equal(itemCount(MUSIC_STONE), 2, '화면이 읽는 가방에도');
  assert.equal((await pianoTap(play())).stone, 1);
  assert.equal((await pianoListen({ song: 'bk', line: -1, hand: 'B', lv: 1, sp: 1, book: true })).stone, 1);
  const g = growInfo(433);
  assert.deepEqual([g.stone, g.stones, g.canLevel], [MUSIC_STONE, 4, true]);
  const r = await levelUpMon(433);
  assert.equal(r.ok, true);
  const it = getProfileSnapshot().items;
  assert.deepEqual([it[MUSIC_STONE], it.stone_english], [3, 5]);
});

test('④ 📤 — 하루 칸 · 하루 줄 · 음악 기록 줄 · 받은 것만 한 날도', () => {
  assert.ok(PIANO_DAILY.includes('pnStone'));
  assert.equal(pianoDayLine({ pnStone: 2 }), '🟪 음악스톤 2');
  const p = fresh();
  tapRule(p, play(), NOW);
  listenRule(p, { song: 'bk', line: -1, hand: 'L', lv: 1, sp: 1, book: true }, NOW + 60000);
  const md = pianoMd(p.piano, dayKeyOf(NOW), () => '곡');
  assert.match(md, /🎹 치기 · 곡 곡 전체 · 왼손 .*🎹 칸 · 🟪 · 박자 85점 🎉/);
  assert.match(md, /🎧 따라 치기 · 곡 곡 전체 · 왼손 .*음표 한 칸 · 🟪/);
  assert.ok(!/생기기 전/.test(md), '지난 몫이 없으면 그 줄도 없다');
  assert.equal(monsDueRule(p, NOW).ok, true);
});

test('④ 화면 — 곡 목록에 칸 · 알림 한 줄 · 들어올 때 지난 몫 · 확인받은 🎧에 책 곡 표시를 넘긴다', () => {
  const v = src('js/pianoview.js');
  assert.match(v, /wrap\.appendChild\(stoneBox\(\)\);/);
  assert.match(v, /\.then\(\(\) => dueMons\(\)\)\.then\(\(\) => dueStones\(\)\);/);
  const save = v.slice(v.indexOf('function saveListen()'), v.indexOf('pianoListen(req)'));
  assert.match(save, /book: S\.song\.book === true/);
  assert.match(v, /S\.stoneMsg = ''; .*\n  S\.song = song;/);
  assert.ok(src('js/shop.js').includes("stone_music: '🎹 음악을'"));
  assert.ok(src('js/rewardlog.js').includes("'stone_music'"));
  assert.match(src('js/db.js'), /const DB_VERSION = 1[2-9];/);
});
