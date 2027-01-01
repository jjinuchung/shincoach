// 🎂 생일 파티 (v453 · 2026-12-16 아버님 「추천대로」) — node --test tests/bday453.test.js
// 그날 처음 열면 파티 · 🎂 촛불 끄기 · 🎵 노래 · 🎁 명단에 없던 전설 셋 가운데 하나 고르기 · 💌 아빠·엄마 글 · 🎈 생일 풍선
// 날짜·이름·축하 글은 비공개 저장소 파일로만(공개 코드에 없다)
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BDAY_PATH, BDAY_DAYS, BDAY_MSG_LEN, CANDLE_DEF, CANDLE_MAX, BALLOON_ID, dayNumOf, bdayConfOf, bdayPhase, bdayOf, copyBday, mergeBday, bdayEntry, giftShown, bdayNow, bdaySeenRule, bdayPickRule, callName, songLines, SONG, noteHz, songBeats, BLOW, blowStep } from '../js/bday.js';
import { ROSTER, GIFT_IDS, isGiftMon, isLegendary, subjectOf, forSubject, isLetterMon, isMusicMon } from '../js/pokemon.js';
import { rarityOf, RARITY_IDS, initProfile, reloadProfile, houseDo, getProfileSnapshot, bdaySeen, bdayPick, tradeCtx } from '../js/xp.js';
import { pickOpponent, typeOf } from '../js/battle.js';
import { MON_TYPES } from '../js/montypes.js';
import { giftPoolOf } from '../js/grammar.js';
import { FURN, furnById, houseBuyCheck, houseStartRule, leftOf } from '../js/house.js';
import { emptyProfile, cloneProfile, mergeStatRecord } from '../js/db.js';
import { PRIVATE_BDAY } from '../js/upload.js';
import { newerIn, stringsOf } from './emojiver.js';

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const HEAT = 485;
const PAO = 1002;
const REGI = 894;
const T0 = Date.UTC(2026, 2, 14, 7); // 시험용 날 — 실제 생일 날짜는 공개 저장소에 쓰지 않는다
const CONF = bdayConfOf([{ id: 'b2026', date: '2026-03-14', name: '진우', from: '아빠·엄마', msg: '사랑해!', mons: [HEAT, PAO, REGI], candles: 4 }], GIFT_IDS);
/** 집이 시작된 프로필 (🎈 풍선을 받을 수 있다) */
const home = (o = {}) => cloneProfile({ ...emptyProfile(), house: { started: true, seq: 1, rooms: [{ id: 'r1', wall: '', floor: '', items: [] }] }, partner: 25, caught: { 25: 1 }, ...o });
/** 작은 씨앗 난수 */
const rngOf = (seed) => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

test('🎂 명단 — 생일 선물 셋(히드런·파오젠·레지에레키)은 원작 전설 · 전설 등급 · 타입 표 · 과목 gift(영어로 읽히지 않는다)', () => {
  assert.deepEqual(GIFT_IDS, [HEAT, PAO, REGI]);
  for (const id of GIFT_IDS) {
    assert.equal(isGiftMon(id), true, `${id}`);
    assert.equal(subjectOf(id), 'gift', `${id} 과목`);
    assert.equal(isLegendary(id), true, `${id} 원작 전설`);
    assert.equal(rarityOf(id), 4, `${id} 전설 등급`);
    assert.ok(Array.isArray(MON_TYPES[id]) && MON_TYPES[id].length, `${id} 타입`);
    assert.ok(MON_TYPES[id].includes(typeOf(id)), `${id} 배틀 타입은 원래 타입 안`);
  }
  assert.deepEqual([MON_TYPES[HEAT], MON_TYPES[PAO], MON_TYPES[REGI]], [['fire', 'steel'], ['dark', 'ice'], ['electric']], 'PokeAPI 실측');
  assert.equal(isGiftMon(25), false);
  assert.equal(isGiftMon('485'), true, '글자 번호도');
  assert.deepEqual(RARITY_IDS[4].filter((id) => isGiftMon(id)), [...GIFT_IDS, 649, 809, 1025], '🎂 셋 + 🏆 명예의 전당 셋(v490)');
});

test('🎂 잡는 길에서 안 나온다 — 과목 잡기 후보 · ⚔️ 배틀 상대 · 🤝 5일장 · 📝 문법 🎁 · 🎒 대여행·이사(전설이라)', () => {
  for (const s of ['english', 'math', 'korean', 'nonsul', 'letter', 'music']) {
    assert.equal(forSubject(ROSTER, s).some((r) => isGiftMon(r.id)), false, `${s} 잡기 후보`);
  }
  // ⚔️ 배틀 상대 — 셋만 안 잡았을 때 상대가 없다(null) · 다른 것이 남으면 그것만
  const onlyGifts = ROSTER.filter((r) => isGiftMon(r.id));
  for (let i = 0; i < 50; i++) assert.equal(pickOpponent(onlyGifts, {}, rngOf(i + 1)), null);
  const mixed = [...onlyGifts, { id: 25 }];
  for (let i = 0; i < 50; i++) assert.equal(pickOpponent(mixed, {}, rngOf(i + 1)).id, 25);
  // 🤝 5일장 — 상인이 안 가져오고 진우도 못 준다
  const ctx = tradeCtx(home({ caught: { [PAO]: 2 } }), null);
  for (const id of GIFT_IDS) assert.equal(ctx.allowed(id), false, `${id} 교환`);
  // 📝 문법 🎁 — 영어 포켓몬만
  assert.equal(giftPoolOf(ROSTER, subjectOf, [], () => true).some((id) => isGiftMon(id)), false);
  // 대여행·이사 손님 고르기는 isLegendary로 뺀다 — 셋 다 전설
  for (const f of ['js/journeyview.js', 'js/moveview.js']) assert.match(src(f), /!isLegendary\(id\)/, f);
  assert.match(src('js/battle.js'), /if \(isGiftMon\(m\.id\)\) continue;/);
  assert.equal(isLetterMon(PAO) || isMusicMon(PAO), false);
});

test('🎂 그림자·타입 놀이와 🎒 도감 — 가진 것만 · 도감 칸은 파티에서 본 셋만(생일 전에 미리 보이지 않게)', () => {
  assert.match(src('js/gameview.js'), /return ROSTER\.filter\(\(r\) => !isGiftMon\(r\.id\) \|\| mine\.has\(r\.id\)\);/);
  assert.match(src('js/pokedex.js'), /\.filter\(\(m\) => !isGiftMon\(m\.id\) \|\| giftShown\(p, m\.id\)\)/);
  assert.match(src('js/pokedex.js'), /subjectOf\(m\.id\) === 'gift'\) cell\.appendChild\(el\('div', 'subj', '🎂'\)\)/);
  const p0 = home();
  for (const id of GIFT_IDS) assert.equal(giftShown(p0, id), false, `${id} 생일 전`);
  const p1 = home();
  bdaySeenRule(p1, CONF, T0);
  for (const id of GIFT_IDS) assert.equal(giftShown(p1, id), true, `${id} 파티 뒤(고르지 않은 둘도 — 🔥 선물로 다시 만날 친구)`);
  assert.equal(giftShown(home({ caught: { [REGI]: 1 } }), REGI), true, '가졌으면');
  assert.equal(giftShown(p1, 1), false, '보여 준 셋 밖(안 가진 것)');
  for (const bad of [null, undefined, {}, { bday: 'x' }, { caught: 3 }]) assert.equal(giftShown(bad, PAO), false);
});

test('📥 설정 고쳐 읽기 — 꼴이 맞는 첫 줄 · 후보는 선물 셋 안에서 셋(모자라면 앞에서 채움) · 촛불 1~12(없으면 3) · 글은 한 줄로 자름', () => {
  assert.equal(BDAY_PATH, PRIVATE_BDAY, '📊 받기 줄과 같은 경로');
  assert.equal(BDAY_PATH, 'events/birthday.json');
  assert.deepEqual(CONF, { id: 'b2026', date: '2026-03-14', name: '진우', from: '아빠·엄마', msg: '사랑해!', mons: [HEAT, PAO, REGI], candles: 4 });
  const one = (o) => bdayConfOf([{ id: 'b', date: '2026-03-14', ...o }], GIFT_IDS);
  assert.deepEqual(one({}).mons, GIFT_IDS, '없으면 셋 다');
  assert.deepEqual(one({ mons: [REGI, 25, REGI, 'x'] }).mons, [REGI, HEAT, PAO], '명단 밖·겹침은 빼고 채운다');
  assert.equal(one({}).candles, CANDLE_DEF);
  assert.equal(one({ candles: CANDLE_MAX }).candles, CANDLE_MAX);
  for (const c of [0, CANDLE_MAX + 1, 2.5, '5', -1]) assert.equal(one({ candles: c }).candles, CANDLE_DEF, `${c}`);
  assert.equal(one({}).from, '아빠·엄마');
  assert.equal(one({ msg: 'a\n\tb   c' }).msg, 'a b c');
  assert.equal([...one({ msg: '가'.repeat(BDAY_MSG_LEN + 30) }).msg].length, BDAY_MSG_LEN);
  assert.equal(one({ name: '가나다라마바사아자차카' }).name, '가나다라마바사아자차', '이름 10자까지');
  // 깨진 줄은 건너뛰고 다음 줄
  const list = [null, 7, { id: 'bad id!', date: '2026-03-14' }, { id: 'b1', date: '2026-02-30' }, { id: 'b2', date: '2026-03-15', msg: 'ok' }];
  assert.equal(bdayConfOf(list, GIFT_IDS).id, 'b2');
  for (const bad of [null, undefined, {}, 'x', [], [{}]]) assert.equal(bdayConfOf(bad, GIFT_IDS), null);
  assert.equal(bdayConfOf([{ id: 'b', date: '2026-03-14' }], []), null, '선물 후보가 없으면 없음');
  assert.ok(Number.isNaN(dayNumOf('2026-13-01')) && Number.isNaN(dayNumOf('x')));
  assert.equal(dayNumOf('2026-03-15') - dayNumOf('2026-03-14'), 1);
});

test('📅 생일의 어디쯤 — 전날 before · 그날 day · 엿새 뒤까지 after · 이레째 gone · 날 모름 ""', () => {
  assert.equal(BDAY_DAYS, 7);
  assert.equal(bdayPhase(CONF, '2026-03-13'), 'before');
  assert.equal(bdayPhase(CONF, '2026-03-14'), 'day');
  assert.equal(bdayPhase(CONF, '2026-03-15'), 'after');
  assert.equal(bdayPhase(CONF, '2026-03-20'), 'after');
  assert.equal(bdayPhase(CONF, '2026-03-21'), 'gone');
  assert.equal(bdayPhase(CONF, '2027-03-14'), 'gone', '다음 해는 새 설정 줄로');
  assert.equal(bdayPhase(CONF, 'x'), '');
  assert.equal(bdayPhase(null, '2026-03-14'), '');
});

test('🏠 홈 상태 — 처음이면 party(그날·며칠 안) · 본 뒤 고르기 전엔 gift(기한 없이) · 고른 뒤 그날은 again · 그 밖엔 없음', () => {
  const p = home();
  assert.equal(bdayNow(CONF, p, '2026-03-13'), '', '전날엔 아무것도');
  assert.equal(bdayNow(CONF, p, '2026-03-14'), 'party');
  assert.equal(bdayNow(CONF, p, '2026-03-18'), 'party', '그날 못 열었으면 며칠 안 처음');
  assert.equal(bdayNow(CONF, p, '2026-03-21'), '', '이레째부터는 파티 없음');
  bdaySeenRule(p, CONF, T0);
  assert.equal(bdayNow(CONF, p, '2026-03-14'), 'gift');
  assert.equal(bdayNow(CONF, p, '2027-01-01'), 'gift', '선물은 기한 없이 기다린다');
  bdayPickRule(p, CONF, PAO, T0 + 1000);
  assert.equal(bdayNow(CONF, p, '2026-03-14'), 'again');
  assert.equal(bdayNow(CONF, p, '2026-03-15'), '');
  assert.equal(bdayNow(null, p, '2026-03-14'), '');
});

test('🎉 처음 봤다 — 본 때·그해 날·보여 준 셋 · 🎈 생일 풍선 서랍에 하나(집이 있을 때 한 번) · 두 번째는 already · 집이 나중에 생기면 그때 풍선만', () => {
  assert.equal(BALLOON_ID, 'f_balloon');
  const p = home();
  assert.deepEqual(bdaySeenRule(p, CONF, T0), { ok: true, first: true, deco: true });
  assert.deepEqual(bdayOf(p.bday), { b2026: { seen: T0, pick: 0, at: 0, date: '2026-03-14', offer: [HEAT, PAO, REGI], deco: 1 } });
  assert.equal(p.items[BALLOON_ID], 1);
  assert.deepEqual(leftOf(p), { [BALLOON_ID]: 1 }, '서랍에서 방으로 놓을 수 있다');
  assert.deepEqual(bdaySeenRule(p, CONF, T0 + 5), { ok: false, why: 'already' });
  assert.equal(p.items[BALLOON_ID], 1, '또 주지 않는다');
  // 집이 아직 없으면(🛏️ 이사 선물 전) 풍선은 다음에
  const q = cloneProfile({ ...emptyProfile() });
  assert.deepEqual(bdaySeenRule(q, CONF, T0), { ok: true, first: true, deco: false });
  assert.equal(q.items[BALLOON_ID], undefined);
  houseStartRule(q);
  assert.deepEqual(bdaySeenRule(q, CONF, T0 + 9), { ok: true, first: false, deco: true });
  assert.equal(bdayEntry(q, CONF).seen, T0, '본 때는 처음 그대로');
  assert.equal(q.items[BALLOON_ID], 1);
  // 준 표시가 있는데 가방에 없으면(백업 병합으로 가방만 옛것 — Codex 281차 P2) 다시 하나 · 있으면 already
  const lost = home({ bday: { b2026: { seen: T0, pick: 0, at: 0, date: '2026-03-14', offer: [HEAT, PAO, REGI], deco: 1 } } });
  assert.deepEqual(bdaySeenRule(lost, CONF, T0 + 50), { ok: true, first: false, deco: true });
  assert.equal(lost.items[BALLOON_ID], 1);
  assert.deepEqual(bdaySeenRule(lost, CONF, T0 + 60), { ok: false, why: 'already' });
  // 이미 풍선이 있으면(다른 해) 더 주지 않는다 — 한도 1
  const r = home({ items: { [BALLOON_ID]: 1 } });
  assert.deepEqual(bdaySeenRule(r, CONF, T0), { ok: true, first: true, deco: true });
  assert.equal(r.items[BALLOON_ID], 1);
  // 틀린 값
  assert.deepEqual(bdaySeenRule(home(), CONF, 0), { ok: false, why: 'save' });
  assert.deepEqual(bdaySeenRule(home(), null, T0), { ok: false, why: 'bad' });
  assert.deepEqual(bdaySeenRule(home(), { ...CONF, date: 'x' }, T0), { ok: false, why: 'bad' });
});

test('🎁 고르기 — 보여 준 셋 가운데 하나만 · 한 번(done) · 처음이면 도감에 1 · 파트너는 그대로(없을 때만) · 본 때가 없던 기기도', () => {
  const p = home();
  bdaySeenRule(p, CONF, T0);
  assert.deepEqual(bdayPickRule(p, CONF, 25, T0 + 1), { ok: false, why: 'bad' }, '셋 밖');
  assert.deepEqual(bdayPickRule(p, CONF, 'x', T0 + 1), { ok: false, why: 'bad' });
  assert.deepEqual(bdayPickRule(p, CONF, PAO, T0 + 2), { ok: true, mon: PAO, had: false });
  assert.equal(p.caught[PAO], 1);
  assert.equal(p.caught[HEAT], undefined, '고르지 않은 것은 안 온다');
  assert.equal(p.partner, 25, '파트너는 그대로');
  assert.deepEqual(bdayPickRule(p, CONF, HEAT, T0 + 3), { ok: false, why: 'done', pick: PAO });
  assert.equal(p.caught[HEAT], undefined);
  const e = bdayEntry(p, CONF);
  assert.deepEqual([e.pick, e.at], [PAO, T0 + 2]);
  // 파트너가 없으면 고른 친구가 파트너 · 본 때 저장이 실패했던 기기 — 고르면서 함께 적는다
  const q = cloneProfile({ ...emptyProfile() });
  assert.deepEqual(bdayPickRule(q, CONF, REGI, T0), { ok: true, mon: REGI, had: false });
  assert.equal(q.partner, REGI);
  assert.equal(bdayEntry(q, CONF).seen, T0);
  // 이미 가진 종(다른 길로 — 거의 없음)이면 수는 그대로
  const r = home({ caught: { 25: 1, [REGI]: 2 } });
  assert.deepEqual(bdayPickRule(r, CONF, REGI, T0), { ok: true, mon: REGI, had: true });
  assert.equal(r.caught[REGI], 2);
  assert.deepEqual(bdayPickRule(home(), CONF, PAO, 0), { ok: false, why: 'save' });
});

test('🔀 병합 — 어느 차례로 합쳐도 같다 · 본 때는 이른 쪽 · 먼저 고른 쪽 · 풍선 OR · 옛 백업이 고른 것을 지우지 않는다 · 깨진 쪽은 없는 것으로', () => {
  const a = home();
  bdaySeenRule(a, CONF, T0 + 100);
  const b = home();
  bdaySeenRule(b, CONF, T0);
  bdayPickRule(b, CONF, REGI, T0 + 50);
  const m = mergeBday(a.bday, b.bday);
  assert.deepEqual(m, mergeBday(b.bday, a.bday));
  assert.deepEqual(m.b2026, { seen: T0, pick: REGI, at: T0 + 50, date: '2026-03-14', offer: [HEAT, PAO, REGI], deco: 1 });
  const noDeco = { b2026: { ...bdayOf(b.bday).b2026, deco: 0 } };
  assert.equal(mergeBday(noDeco, a.bday).b2026.deco, 1, '풍선은 한쪽이라도 줬으면 줌(OR)');
  assert.equal(mergeBday(a.bday, noDeco).b2026.deco, 1);
  // 둘 다 고름(두 기기) — 먼저 고른 쪽 · 때가 같으면 작은 번호
  const c = home();
  bdayPickRule(c, CONF, HEAT, T0 + 10);
  assert.equal(mergeBday(b.bday, c.bday).b2026.pick, HEAT);
  const d = home();
  bdayPickRule(d, CONF, PAO, T0 + 10);
  assert.equal(mergeBday(c.bday, d.bday).b2026.pick, HEAT);
  assert.equal(mergeBday(d.bday, c.bday).b2026.pick, HEAT);
  for (const bad of [null, 'x', 3, []]) {
    assert.deepEqual(mergeBday(bad, b.bday), bdayOf(b.bday));
    assert.deepEqual(mergeBday(b.bday, bad), bdayOf(b.bday));
  }
  assert.equal(mergeBday(null, undefined), null);
  // 무작위 — 교환·결합·같은 것 두 번
  const r = rngOf(453);
  const rnd = (n) => Math.floor(r() * n);
  const one = () => {
    const out = {};
    for (const k of ['b2025', 'b2026', 'b2027']) {
      if (rnd(3) === 0) continue;
      const pick = [0, HEAT, PAO, REGI][rnd(4)];
      out[k] = { seen: rnd(3) ? T0 + rnd(50) : 0, pick, at: pick && rnd(4) ? T0 + rnd(50) : 0, date: ['', '2026-03-14', '2026-03-15'][rnd(3)], offer: [[], [HEAT, PAO, REGI], [REGI, HEAT, PAO]][rnd(3)], deco: rnd(2) };
    }
    return out;
  };
  for (let i = 0; i < 400; i++) {
    const x = one();
    const y = one();
    const z = one();
    assert.deepEqual(mergeBday(x, y), mergeBday(y, x), `교환 ${i}`);
    assert.deepEqual(mergeBday(mergeBday(x, y), z), mergeBday(x, mergeBday(y, z)), `결합 ${i}`);
    assert.deepEqual(mergeBday(x, x), bdayOf(x), `같은 것 ${i}`);
  }
});

test('💾 프로필 복사·백업 병합에 생일이 따라간다 (db.cloneProfile · mergeStatRecord)', () => {
  const p = home();
  bdaySeenRule(p, CONF, T0);
  bdayPickRule(p, CONF, PAO, T0 + 1);
  const c = cloneProfile(p);
  assert.deepEqual(c.bday, p.bday);
  assert.notEqual(c.bday, p.bday, '복사본');
  c.bday.b2026.pick = 0;
  assert.equal(p.bday.b2026.pick, PAO);
  const old = cloneProfile({ ...home(), updatedAt: T0 + 9999 }); // 생일 전 백업(코인은 이쪽이 최근)
  const m = mergeStatRecord('profile', { id: 'profile', ...old }, { id: 'profile', ...p, updatedAt: T0 });
  assert.equal(m.bday && m.bday.b2026.pick, PAO, '옛 백업이 고른 선물을 지우지 않는다');
  const m2 = mergeStatRecord('profile', { id: 'profile', ...p, updatedAt: T0 }, { id: 'profile', ...old });
  assert.deepEqual(m2.bday, m.bday);
  const seenOnly = home();
  bdaySeenRule(seenOnly, CONF, T0 + 5);
  const m3 = mergeStatRecord('profile', { id: 'profile', ...p, updatedAt: T0 }, { id: 'profile', ...seenOnly, updatedAt: T0 + 99999 });
  assert.equal(m3.bday.b2026.pick, PAO, '최근 쪽이 고르기 전 사본이어도 고른 것은 남는다(통째로 덮지 않는다)');
  assert.equal(m3.bday.b2026.seen, T0, '본 때는 이른 쪽');
  const none = mergeStatRecord('profile', { id: 'profile', ...home(), updatedAt: 1 }, { id: 'profile', ...home(), updatedAt: 2 });
  assert.equal('bday' in none, false, '둘 다 없으면 칸도 없음');
});

test('💾 xp 잇기 — 파티를 보고 고르면 저장되고 다시 읽어도 남는다 · 또 고르기는 done · 🎈 풍선은 서랍에', async () => {
  await initProfile();
  await houseDo(houseStartRule);
  const s = await bdaySeen(CONF);
  assert.equal(s.ok, true);
  assert.equal(s.deco, true);
  assert.deepEqual(await bdaySeen(CONF), { ok: false, why: 'already' });
  assert.deepEqual(await bdayPick(CONF, 25), { ok: false, why: 'bad' });
  const k = await bdayPick(CONF, HEAT);
  assert.equal(k.ok, true);
  assert.deepEqual(await bdayPick(CONF, PAO), { ok: false, why: 'done', pick: HEAT });
  await reloadProfile();
  const pf = getProfileSnapshot();
  assert.equal(pf.caught[HEAT], 1);
  assert.equal(pf.caught[PAO], undefined);
  assert.equal(bdayEntry(pf, CONF).pick, HEAT);
  assert.equal(pf.items[BALLOON_ID], 1);
});

test('🎈 생일 풍선 — 가게에서 안 판다(unknown · 가게 목록 밖) · 값 0 · 한도 1 · 이모지 하나(태블릿 글꼴)', () => {
  const f = furnById(BALLOON_ID);
  assert.deepEqual([f.emoji, f.ko, f.price, f.gift, f.max, f.at], ['🎈', '생일 풍선', 0, true, 1, 'floor']);
  const rich = home({ coins: 1e6, items: { stone_math: 99, stone_english: 99 } });
  assert.deepEqual(houseBuyCheck(rich, BALLOON_ID), { ok: false, why: 'unknown' });
  assert.match(src('js/houseview.js'), /FURN\.filter\(\(f\) => f\.group === g\.key && !f\.gift\)/);
  assert.deepEqual(FURN.filter((x) => x.gift).map((x) => x.id), [BALLOON_ID, 'f_trophy'], '🏆 명예의 전당 트로피도(v490)');
});

test('🎵 노래 · 🌬️ 불기 · 부르는 말 (순수)', () => {
  assert.equal(noteHz('A4'), 440);
  assert.equal(Math.round(noteHz('C5')), 523);
  assert.equal(Math.round(noteHz('G4')), 392);
  assert.equal(noteHz('H4'), 0);
  assert.equal(songBeats(), 25);
  for (const line of SONG) for (const [n, b] of line) { assert.ok(noteHz(n) > 0, n); assert.ok(b > 0); }
  assert.deepEqual(songLines('진우'), ['생일 축하합니다', '생일 축하합니다', '사랑하는 진우의', '생일 축하합니다']);
  assert.equal(songLines('')[2], '사랑하는 우리의');
  assert.deepEqual([callName('진우'), callName('민준'), callName('')], ['진우야', '민준아', '']);
  // 불기 — 처음 FLOOR_N번은 바닥 소리 · 큰 소리가 이어지면 220ms마다 하나 · 끊기면 처음부터
  let st = null;
  let out = 0;
  for (let i = 0; i < BLOW.floorN; i++) ({ st, out } = blowStep(st, 0.01, 16));
  assert.equal(out, 0);
  let total = 0;
  for (let i = 0; i < 30; i++) { const r = blowStep(st, 0.3, 50); st = r.st; total += r.out; }
  assert.equal(total, Math.floor((30 * 50) / BLOW.step), '1.5초 불면 여섯');
  const quiet = blowStep(st, 0.01, 50);
  assert.equal(quiet.st.run, 0, '쉬면 이어 분 시간은 처음부터');
  // 시끄러운 방(바닥 0.1)에서는 0.25로는 안 꺼진다 · 0.35면 꺼진다
  let loud = null;
  for (let i = 0; i < BLOW.floorN; i++) loud = blowStep(loud, 0.1, 16).st;
  assert.equal(blowStep({ ...loud, run: 200 }, 0.25, 50).out, 0);
  assert.equal(blowStep({ ...loud, run: 200 }, 0.35, 50).out, 1);
  // 깨진 값
  assert.equal(blowStep(null, NaN, NaN).out, 0);
  assert.equal(blowStep({ n: BLOW.floorN, floor: 0, run: 0 }, 5, 1e9).out, 0, '한 번에 200ms까지만 — 멈췄던 화면이 한꺼번에 끄지 않게');
});

test('🔗 화면 잇기 — 홈이 mountBday · 📊 🎂 미리 보기 카드 · 받기 줄 이름 · sw 앱 셸 · 판 v453 · CSS', () => {
  assert.match(src('js/home.js'), /import\('\.\/bdayview\.js'\)\.then\(\(m\) => m\.mountBday\(\)\)/);
  const st = src('js/stats.js');
  assert.match(st, /renderBdayCard\(main\); \/\/ 🎂/);
  assert.match(st, /m\.openBday\(\{ preview: true \}\)/);
  assert.match(src('js/upload.js'), /\[PRIVATE_BDAY\]: '🎂 생일 파티'/);
  const sw = src('sw.js');
  assert.match(sw, /'\.\/js\/bday\.js'/);
  assert.match(sw, /'\.\/js\/bdayview\.js'/);
  // v453부터 — 다음 판이 올라가도 이 시험은 그대로 (판 번호는 새 판 시험이 박는다)
  const ver = (t, re) => Number((re.exec(t) || [])[1]);
  assert.ok(ver(sw, /const CACHE_VERSION = 'v(\d+)';/) >= 453);
  assert.ok(ver(src('js/version.js'), /export const APP_VERSION = 'v(\d+)';/) >= 453);
  const css = src('css/style.css');
  for (const c of ['.bd {', '.bd-chip', '.bd-cake', '.bd-balls', '.bd-letter', '#home-bday:empty']) assert.ok(css.includes(c), c);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\n\s*\.bd-bal/);
  assert.match(src('js/db.js'), /const bd = mergeBday\(cur\.bday, rec\.bday\);/);
  assert.match(src('js/db.js'), /\.\.\.\(cur\.bday \? \{ bday: copyBday\(cur\.bday\) \} : \{\}\)/);
  assert.match(src('js/xp.js'), /\.\.\.\(p\.bday \? \{ bday: copyBday\(p\.bday\) \} : \{\}\)/);
});

test('🖐️ 파티 화면 — 닫으면 마이크·노래·시간 재기를 끄고 안을 비운다 · Esc · 초점 가두기 · 프로필을 다 읽은 뒤에 · 한 번 켠 동안 저절로는 한 번 · 미리 보기는 저장 안 함', () => {
  const v = src('js/bdayview.js');
  const close = v.slice(v.indexOf('export function closeBday()'), v.indexOf('export function isBdayOpen()'));
  for (const s of ['stopMic();', 'stopSong();', 'clearTimeout(t)', "'.bd-stage', '.bd-btns', '.bd-balloons', '.bd-confetti', '.bd-flags'"]) assert.ok(close.includes(s), s);
  assert.match(v, /e\.key === 'Escape'\) \{ e\.preventDefault\(\); closeBday\(\); \}/);
  assert.match(v, /document\.addEventListener\('focusin'/);
  assert.match(v, /if \(profileLoading\(\)\) \{ try \{ await profileReady\(\); \} catch \{ return; \} \}/);
  assert.match(v, /autoDone === conf\.id/);
  assert.match(v, /if \(!preview\) markSeen\(conf, ui\.seq\);/);
  assert.match(v, /if \(ui\.preview\) \{ ui\.picked = id; go\('friend'\); return; \}/);
  // 🔍 Codex 281차 — 마이크 기다림을 끊지 않고(늦게 온 마이크는 아래 단계 확인에서 끔) · 효과음을 껐으면 노래도 소리 없이 · 풍선 되채우기
  assert.equal(v.includes('MIC_WAIT_MS'), false);
  assert.match(v, /if \(seq !== ui\.seq \|\| ui\.step !== 'cake' \|\| !ui\.open\) \{ stream\.getTracks\(\)\.forEach\(\(t\) => t\.stop\(\)\); return; \}/);
  assert.match(v, /const c = sfxEnabled\(\) \? audioContext\(\) : null;/);
  assert.match(v, /if \(!e\.seen \|\| Number\(p\.items && p\.items\[BALLOON_ID\]\) > 0 \|\| !houseOf\(p\)\.started\) return;/);
  const mount = v.slice(v.indexOf('export async function mountBday()'), v.indexOf('function maybeAuto('));
  assert.ok(mount.includes('refillBalloon();'), '홈에 올 때마다(한 번 켠 동안 한 번) 풍선 되채우기');
  assert.match(src('js/sfx.js'), /export function sfxEnabled\(\) \{ return soundOn; \}/);
  // 마이크는 스피커로 잇지 않고, 끌 때 트랙을 멈춘다
  assert.match(v, /src\.connect\(an\); \/\/ 스피커로는 잇지 않는다/);
  assert.match(v, /m\.stream\.getTracks\(\)\.forEach\(\(t\) => t\.stop\(\)\)/);
  // 아이 화면 글 — 셈 문구 없음 · Emoji 13 이후 없음
  const words = stringsOf(v).join(' ');
  for (const bad of ['남았', '몇 번', '/3', '일째', '밀린']) assert.equal(words.includes(bad), false, bad);
  assert.deepEqual(newerIn(words), []);
  assert.deepEqual(newerIn(stringsOf(src('js/bday.js')).join(' ')), []);
});

test('🔒 공개 코드에 생일 날짜·축하 글이 없다 — 날·이름·글은 비공개 저장소 파일로만 · 미리 보기 본보기는 빈 글', () => {
  for (const f of ['js/bday.js', 'js/bdayview.js']) {
    const words = stringsOf(src(f)).join(' ');
    assert.equal(/\d{4}-\d{2}-\d{2}/.test(words), false, `${f}: 날짜 글`);
  }
  assert.match(src('js/bdayview.js'), /conf = \{ id: 'preview', date: todayKey\(\), name: '', from: '아빠·엄마', msg: '', mons: GIFT_IDS\.slice\(0, 3\), candles: 3 \};/);
});
