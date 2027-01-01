// 🏆 명예의 전당 (v490 · 2027-01-01 아버님 「명예의 전당, 코인 1,000, 환상의 포켓몬 고르기 로 하자」) — node --test tests/hall490.test.js
// 레벨 100이 된 뒤 홈에 오면 한 번 열린다 · 💰 1,000과 🏆 트로피는 본 때와 한 트랜잭션 · 환상 셋 가운데 하나 · 기념사진은 그날 재료로
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HALL_LV, HALL_COINS, HALL_MONS, TEAM_MAX, hallOf, copyHall, mergeHall, hallNow, needTrophy, hallOpenRule, hallPickRule, hallMdLine } from '../js/hall.js';
import { ROSTER, GIFT_IDS, FORMS, isGiftMon, isHallMon, isLegendary, subjectOf, forSubject, nextUnlockLevel } from '../js/pokemon.js';
import { rarityOf, initProfile, reloadProfile, houseDo, getProfileSnapshot, hallOpen, hallPick, levelFromXp, gainXp, flushProfile, tradeCtx, coins } from '../js/xp.js';
import { bdayConfOf, giftShown } from '../js/bday.js';
import { pickOpponent, typeOf } from '../js/battle.js';
import { MON_TYPES } from '../js/montypes.js';
import { FILL_IDS } from '../js/gamediff.js';
import { FURN, TROPHY_ID, furnById, houseBuyCheck, houseStartRule, leftOf } from '../js/house.js';
import { emptyProfile, cloneProfile, mergeStatRecord } from '../js/db.js';
import { OVERLAY_KO } from '../js/blackbox.js';
import { newerIn, stringsOf } from './emojiver.js';

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const T0 = Date.UTC(2030, 0, 5, 7);
const [GENE, MEL, PECHA] = HALL_MONS;
const LOOK = { skin: 's1', hair: 'h1' };
const SHOT = { mate: 25, team: [{ id: 25, lv: 50 }, { id: 6, lv: 40 }], look: LOOK };
/** 집이 시작된 프로필 */
const home = (o = {}) => cloneProfile({ ...emptyProfile(), house: { started: true, seq: 1, rooms: [{ id: 'r1', wall: '', floor: '', items: [] }] }, partner: 25, caught: { 25: 1 }, coins: 70, coinsEarned: 500, ...o });
const bare = (o = {}) => cloneProfile({ ...emptyProfile(), caught: { 25: 1 }, ...o });
const rngOf = (seed) => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

// ───────────────────── 포켓몬 셋 ─────────────────────

test('🏆 명단 — 게노세크트·멜메탈·복숭악동은 원작 환상 · 전설 등급 · 타입은 PokeAPI 실측 · 멜메탈은 거다이맥스 · 과목 gift', () => {
  assert.deepEqual(HALL_MONS.map((id) => (ROSTER.find((r) => r.id === id) || {}).ko), ['게노세크트', '멜메탈', '복숭악동']);
  assert.deepEqual(HALL_MONS.map((id) => MON_TYPES[id]), [['bug', 'steel'], ['steel'], ['poison', 'ghost']]);
  for (const id of HALL_MONS) {
    assert.ok(isHallMon(id) && isHallMon(String(id)) && isGiftMon(id), `${id}`);
    assert.equal(subjectOf(id), 'gift');
    assert.equal(isLegendary(id), true);
    assert.equal(rarityOf(id), 4);
    assert.notEqual(typeOf(id), 'normal', `${id} 배틀 기술 타입`);
    assert.ok(MON_TYPES[id].includes(typeOf(id)), `${id} 배틀 타입은 원래 타입 안`);
  }
  assert.deepEqual(FORMS[MEL], { gmax: 10208 });
  assert.equal(isHallMon(485), false);
});

test('🤫 미리 새지 않는다 — 레벨 칸 없음 · 잡기·배틀 상대·5일장·생일 후보에 없음 · 도감은 가진 것만 · 트로피는 가게·다른 그림 찾기에 없음', () => {
  for (const id of HALL_MONS) {
    assert.equal(ROSTER.find((r) => r.id === id).unlock, undefined, '「Lv.100에 열려요」가 도감에 뜨지 않게');
    for (const s of ['english', 'math', 'korean', 'nonsul', 'letter', 'music']) assert.ok(!forSubject(ROSTER, s).some((r) => r.id === id), `${id} ${s}`);
    assert.equal(pickOpponent([{ id }], {}, () => 0.5), null);
    assert.equal(tradeCtx(home(), null).allowed(id), false);
    assert.equal(giftShown(home(), id), false);
    assert.equal(giftShown(home({ caught: { [id]: 1 } }), id), true);
  }
  assert.equal(nextUnlockLevel(15), 0, '15 다음에 열릴 포켓몬이 없다 그대로');
  assert.deepEqual(GIFT_IDS, [485, 1002, 894], '생일 후보 그대로');
  assert.deepEqual(bdayConfOf([{ id: 'b', date: '2030-03-14', mons: HALL_MONS }], GIFT_IDS).mons, GIFT_IDS, '설정 파일에 적어도 생일엔 안 나온다');
  const f = furnById(TROPHY_ID);
  assert.deepEqual([f.emoji, f.price, f.gift, f.max, f.at], ['🏆', 0, true, 1, 'floor']);
  assert.deepEqual(houseBuyCheck(home({ coins: 1e6 }), TROPHY_ID), { ok: false, why: 'unknown' });
  assert.equal(FILL_IDS.includes(TROPHY_ID), false);
  assert.ok(FURN.some((d) => d.id === TROPHY_ID));
  const pl = src('js/player.js');
  assert.equal((pl.match(/pickCharacters\(practiceCharacters\(\)/g) || []).length, 2, '⚙ 연습 둘 다');
  assert.match(pl, /function practiceCharacters\(\) \{\n\s*return unlockedCharacters\(\)\.filter\(\(c\) => !isGiftMon\(c\.id\) \|\| haveCount\(c\.id\) > 0\);/, '데려간 것도 안 나온다');
  assert.match(pl, /r\.ok - \(r\.quiet \|\| 0\) > 0 && state\.open/, '「새 포켓몬 N마리가 도착했어요」에 세지 않는다');
  const pk = src('js/pokemon.js');
  assert.match(pk, /onProgress\(i, todo\.length, isGiftMon\(r\.id\) \? '' : r\.ko\)/, '받는 중 글에 이름이 안 나온다');
  assert.match(pk, /if \(isGiftMon\(r\.id\)\) quiet\+\+;/);
});

// ───────────────────── 규칙 ─────────────────────

test('🚪 열리는 때 — 레벨 100부터(101·120이어도) · 99는 아직 · 본 뒤엔 레벨을 다시 묻지 않는다 · 고르면 끝', () => {
  assert.deepEqual([99, 100, 101, 120].map((lv) => hallNow(home(), lv)), ['', 'show', 'show', 'show']);
  assert.equal(hallNow(home({ hall: { seen: T0 } }), 1), 'gift', '다시 읽는 동안 레벨 1로 보여도');
  assert.equal(hallNow(home({ hall: { seen: T0, pick: MEL, at: T0 } }), 1), 'done');
  for (const bad of [null, undefined, {}, { hall: 7 }, { hall: [] }, { hall: { seen: 'x', pick: 485 } }]) assert.equal(hallNow(bad, 1), '');
});

test('💰🏆 문을 열면 — 본 때·코인 1,000(번 돈에도)·트로피·기념사진이 한 번에 · 두 번째는 already · 레벨이 모자라면 아무것도 안 바뀐다', () => {
  const p = home({ items: { f_bed: 2 } });
  const before = JSON.stringify(p);
  assert.deepEqual(hallOpenRule(p, 99, SHOT, T0), { ok: false, why: 'level' });
  for (const lv of [undefined, null, NaN, 'x']) assert.equal(hallOpenRule(p, lv, SHOT, T0).why, 'level');
  for (const t of [0, -1, NaN, undefined, 1.5]) assert.equal(hallOpenRule(p, 100, SHOT, t).why, 'save');
  assert.equal(JSON.stringify(p), before);
  assert.deepEqual(hallOpenRule(p, 100, SHOT, T0), { ok: true, first: true, coin: true, trophy: true });
  assert.deepEqual([p.coins, p.coinsEarned, p.items[TROPHY_ID]], [1070, 1500, 1]);
  assert.deepEqual([p.hall.seen, p.hall.coin, p.hall.pick, p.hall.shot.at, p.hall.shot.mate, p.hall.shot.team], [T0, 1, 0, T0, 25, SHOT.team]);
  assert.equal(leftOf(p)[TROPHY_ID], 1, '서랍에');
  assert.equal(p.items.f_bed, 2, '다른 가구는 그대로');
  assert.equal(TROPHY_ID, 'f_trophy', '저장된 이름 — 바꾸면 이미 놓은 트로피가 사라진다');
  const half = home({ hall: { seen: T0, coin: 0 }, items: { [TROPHY_ID]: 1 } }); // 본 때만 있고 코인 표시가 없는 기록
  assert.deepEqual([hallOpenRule(half, 1, SHOT, T0 + 9), half.coins, half.hall.seen], [{ ok: true, first: false, coin: true, trophy: false }, 1070, T0]);
  const after = JSON.stringify(p);
  assert.deepEqual(hallOpenRule(p, 120, { mate: 6, team: [] }, T0 + 5), { ok: false, why: 'already' });
  assert.equal(JSON.stringify(p), after);
});

test('🏠 집이 아직 없으면 트로피만 미룬다 — 집이 생긴 뒤 다시 부르면 트로피만 · 코인을 다 써도 다시 안 준다', () => {
  const p = bare();
  assert.equal(needTrophy(p), false);
  assert.deepEqual(hallOpenRule(p, 100, SHOT, T0), { ok: true, first: true, coin: true, trophy: false });
  p.coins = 0;
  assert.equal(hallOpenRule(p, 100, SHOT, T0 + 1).why, 'already');
  Object.assign(p, { house: home().house });
  assert.equal(needTrophy(p), true);
  assert.deepEqual(hallOpenRule(p, 1, null, T0 + 2), { ok: true, first: false, coin: false, trophy: true });
  assert.deepEqual([p.coins, p.items[TROPHY_ID], p.hall.seen, p.hall.shot.at], [0, 1, T0, T0]);
  assert.equal(hallOpenRule(p, 100, null, T0 + 3).why, 'already');
});

test('⭐ 고르기 — 문을 연 뒤 셋 가운데 하나 · 한 번만 · 이미 있으면 수는 그대로 · 파트너가 없을 때만 파트너', () => {
  const p = home();
  assert.equal(hallPickRule(p, GENE, T0).why, 'seen');
  hallOpenRule(p, 100, SHOT, T0);
  for (const bad of [25, 485, '649', 0, null, undefined]) assert.equal(hallPickRule(p, bad, T0).why, 'bad', String(bad));
  assert.equal(hallPickRule(p, GENE, 0).why, 'save');
  assert.deepEqual(hallPickRule(p, GENE, T0 + 9), { ok: true, mon: GENE });
  assert.deepEqual([p.hall.pick, p.hall.at, p.caught[GENE], p.caught[25], p.partner], [GENE, T0 + 9, 1, 1, 25]);
  assert.deepEqual(hallPickRule(p, MEL, T0 + 10), { ok: false, why: 'done', pick: GENE });
  assert.equal(p.caught[MEL], undefined);
  const q = home({ caught: { [MEL]: 1 }, partner: null, hall: { seen: T0, coin: 1 } });
  hallPickRule(q, MEL, T0);
  assert.deepEqual([q.caught[MEL], q.partner], [1, MEL]);
  const two = home({ caught: { [MEL]: 3 }, hall: { seen: T0, coin: 1 } });
  hallPickRule(two, MEL, T0);
  assert.equal(two.caught[MEL], 3);
});

test('🧹 고쳐 읽기 — 깨진 칸은 버린다 · 팀은 여섯까지 겹치지 않게 · 캐릭터를 안 만들었으면 null · 원본은 그대로', () => {
  assert.deepEqual(hallOf(null), { seen: 0, coin: 0, pick: 0, at: 0, shot: null });
  assert.equal(copyHall(null), null);
  assert.equal(copyHall([]), null);
  const raw = { seen: T0, coin: true, pick: 485, at: T0, shot: { at: T0, mate: 'x', look: null, team: [{ id: 25, lv: 3 }, { id: 25, lv: 9 }, { id: 0 }, null, { id: 6, lv: -2 }, ...[1, 2, 3, 4, 5, 7].map((id) => ({ id, lv: 10 }))] } };
  const keep = JSON.stringify(raw);
  const e = copyHall(raw);
  assert.deepEqual([e.coin, e.pick, e.at, e.shot.mate, e.shot.look], [0, 0, 0, 0, null]);
  assert.deepEqual(e.shot.team, [{ id: 25, lv: 3 }, { id: 6, lv: 1 }, { id: 1, lv: 10 }, { id: 2, lv: 10 }, { id: 3, lv: 10 }, { id: 4, lv: 10 }]);
  assert.equal(e.shot.team.length, TEAM_MAX);
  assert.equal(JSON.stringify(raw), keep);
  assert.deepEqual(copyHall(e), e, '두 번 고쳐 읽어도 같다');
  e.shot.team[0].lv = 99;
  assert.equal(raw.shot.team[0].lv, 3, '복사본은 따로');
  assert.equal(hallOf({ pick: MEL, at: T0 }).seen, T0, '고른 것이 있으면 본 것');
});

test('🔀 병합 — 어느 차례로 합쳐도 같다 · 옛 백업이 받은 것·고른 것을 지우지 않는다 · 깨진 쪽은 없는 것으로', () => {
  const rng = rngOf(7);
  const any = (a) => a[Math.floor(rng() * a.length)];
  const one = () => any([null, 5, {}, {
    seen: any([0, T0, T0 + 1, T0 + 2]), coin: any([0, 1]), pick: any([0, ...HALL_MONS]), at: any([0, T0 + 3, T0 + 4]),
    shot: any([null, { at: any([T0, T0 + 1]), mate: any([25, 6]), team: any([[], [{ id: 25, lv: any([1, 2]) }]]), look: any([null, LOOK]) }]),
  }]);
  const S = (v) => JSON.stringify(v);
  for (let i = 0; i < 3000; i++) {
    const [a, b, c] = [one(), one(), one()];
    assert.equal(S(mergeHall(a, b)), S(mergeHall(b, a)), '차례');
    assert.equal(S(mergeHall(mergeHall(a, b), c)), S(mergeHall(a, mergeHall(b, c))), '묶음');
    assert.equal(S(mergeHall(a, a)), S(copyHall(a)), '같은 것');
    const m = hallOf(mergeHall(a, b));
    assert.equal(m.coin, hallOf(a).coin || hallOf(b).coin);
    assert.equal(!!m.pick, !!(hallOf(a).pick || hallOf(b).pick));
  }
  assert.equal(mergeHall(undefined, null), null);
  // 먼저 고른 친구 · 먼저 찍은 사진이 남는다 (나중 것으로 바뀌면 고른 친구와 기록이 어긋난다)
  const early = { seen: T0, coin: 1, pick: GENE, at: T0 + 5, shot: { at: T0, mate: 25, team: [], look: null } };
  const late = { seen: T0 + 9, coin: 1, pick: PECHA, at: T0 + 20, shot: { at: T0 + 9, mate: 6, team: [], look: null } };
  for (const m of [mergeHall(early, late), mergeHall(late, early)]) assert.deepEqual([m.seen, m.pick, m.at, m.shot.mate], [T0, GENE, T0 + 5, 25]);
  // 쓰던 기기에 옛 백업(문을 열기 전)을 되살려도 다시 받지 않는다
  const now = home({ xp: 300000 });
  hallOpenRule(now, 100, SHOT, T0);
  hallPickRule(now, PECHA, T0 + 1);
  for (const [cur, rec] of [[now, home({ xp: 100 })], [home({ xp: 100 }), now]]) {
    const out = mergeStatRecord('profile', { ...cur, id: 'me', updatedAt: 1 }, { ...rec, id: 'me', updatedAt: 2 });
    assert.deepEqual(out.hall, now.hall);
    assert.equal(hallNow(out, 100), 'done');
    assert.ok(out.caught[PECHA] >= 1);
  }
  // 💰는 최근 쪽을 통째로 쓴다 — 최근 쪽이 아직 못 받은 기록이면 표시만 남고 1,000이 사라지지 않게 · 다시 합쳐도 한 번
  const got = { ...home({ coins: 70 }), id: 'me', updatedAt: 5 };
  hallOpenRule(got, 100, SHOT, T0);
  const not = { ...home({ coins: 80 }), id: 'me', updatedAt: 9 };
  for (const [a, b] of [[got, not], [not, got]]) {
    const m = mergeStatRecord('profile', a, b);
    assert.deepEqual([m.coins, m.hall.coin], [1080, 1]);
    for (const again of [got, not]) assert.equal(mergeStatRecord('profile', m, again).coins, 1080, '같은 백업을 또 되살려도');
  }
  assert.equal(mergeStatRecord('profile', { ...got, updatedAt: 9 }, { ...not, updatedAt: 5 }).coins, 1070, '받은 쪽이 최근이면 그대로');
  assert.equal('hall' in mergeStatRecord('profile', { ...home(), id: 'me' }, { ...home(), id: 'me' }), false, '없으면 칸도 없다');
});

test('💾 xp 잇기 — 레벨은 저장된 경험치로(방금 얻은 몫까지) · 동시에 두 번 열어도 코인 한 번 · 고르고 다시 읽어도 남는다 · 복사본은 따로', async () => {
  await initProfile();
  await houseDo(houseStartRule);
  assert.deepEqual(await hallOpen(SHOT), { ok: false, why: 'level' });
  assert.equal(getProfileSnapshot().hall, undefined, '아무것도 안 적는다');
  let need = 0;
  while (levelFromXp(need).level < HALL_LV) need += 1000;
  gainXp(need); // 아직 저장 전 — 여는 규칙이 먼저 저장하고 센다
  const had = coins();
  const [a, b] = await Promise.all([hallOpen(SHOT), hallOpen({ ...SHOT, mate: 6 })]);
  assert.deepEqual([a.ok, b.ok].sort(), [false, true], '한쪽만');
  assert.equal(coins(), had + HALL_COINS);
  assert.equal(getProfileSnapshot().items[TROPHY_ID], 1);
  const [c, d] = await Promise.all([hallPick(GENE), hallPick(MEL)]);
  assert.equal([c, d].filter((r) => r.ok).length, 1);
  assert.equal([c, d].find((r) => !r.ok).pick, [c, d].find((r) => r.ok).mon);
  await flushProfile();
  await reloadProfile();
  const p = getProfileSnapshot();
  assert.equal(hallNow(p, 1), 'done');
  assert.equal(HALL_MONS.filter((id) => p.caught[id] > 0).length, 1);
  const copy = cloneProfile(p);
  copy.hall.shot.team[0].lv = 1;
  assert.notEqual(p.hall.shot.team[0].lv, 1);
});

test('📤 기록 줄 — 아직이면 없음 · 본 뒤 한 줄(받은 코인·고른 친구)', () => {
  const ko = (id) => ROSTER.find((r) => r.id === id).ko;
  assert.equal(hallMdLine(undefined, ko), '');
  assert.match(hallMdLine({ seen: T0, coin: 1 }, ko), /^🏆 명예의 전당: .*💰 1000 받음.* · 아직 안 고름$/);
  assert.match(hallMdLine({ seen: T0, coin: 1, pick: MEL, at: T0 }, ko), /멜메탈 고름\(/);
  assert.match(src('js/upload.js'), /hl\.hallMdLine\(p && p\.hall, /);
});

// ───────────────────── 잇는 자리 ─────────────────────

test('🔌 잇는 자리 — 홈 · 집 트로피 · 집을 닫으면 함께 · 겹침 목록 · 🔥 축하 · 블랙박스 · 📊 미리 보기 · 앱 묶음', () => {
  assert.match(src('js/home.js'), /import\('\.\/hallview\.js'\)\.then\(\(m\) => m\.mountHall\(\)\)\.catch\(\(\) => \{\}\);/);
  const hv = src('js/houseview.js');
  assert.match(hv, /if \(it\.id === TROPHY_ID\) \{[^\n]*\n[^\n]*'🏆 다시 보기'\);/);
  assert.match(hv, /openHall\(\{ onClose: /);
  assert.match(hv, /export function closeHouse\(\) \{[\s\S]{0,1200}?\n\s*closeHall\(\);/);
  // 폰에서 트로피를 누르면 안내 글이 사라지며 방이 밀려, 뒤따라온 click이 바닥에 떨어져 고른 것이 풀렸다
  assert.match(hv, /if \(performance\.now\(\) - ui\.tapAt < TAP_ECHO_MS\) return;[^\n]*\n\s*if \(e\.target\.closest\('\.house-item'\)/);
  assert.match(hv, /function tap\(d\) \{\n\s*ui\.tapAt = performance\.now\(\);/);
  assert.match(hv, /box\.addEventListener\('pointerdown', \(\) => \{ ui\.tapAt = -1e9; \}\);/, '서랍에서 고르고 바로 방을 눌러도 놓인다');
  for (const f of ['hatch', 'korbattleview', 'parcel', 'taken']) assert.match(src(`js/${f}.js`), /\['catch', 'en-test', [^\]]*'film', 'hall', /, f);
  assert.match(src('js/fireview.js'), /const h = document\.getElementById\('hall'\);[^\n]*\n\s*if \(h && !h\.hidden\) return true;/);
  assert.match(src('js/bdayview.js'), /if \(hall && !hall\.hidden\) return;/);
  const ids = OVERLAY_KO.map(([id]) => id);
  assert.ok(ids.indexOf('hall') >= 0 && ids.indexOf('hall') < ids.indexOf('house'));
  assert.match(src('js/stats.js'), /renderHallCard\(main\);/);
  assert.match(src('js/stats.js'), /m\.openHall\(\{ preview: true \}\)/);
  for (const f of ['hall', 'hallview', 'homefree']) assert.match(src('sw.js'), new RegExp(`'\\./js/${f}\\.js'`));
  assert.match(src('js/pokedex.js'), /isHallMon\(m\.id\)\) cell\.appendChild\(el\('div', 'subj', '🏆'\)\);[^\n]*\n\s*else if \(subjectOf\(m\.id\) === 'gift'\)/);
});

test('🖥️ 화면 — 저절로 열기는 홈이 비었을 때 · 정말 열 때만 표시 · 미리 보기는 저장 안 함 · 저장이 안 되면 받았다고 하지 않음 · 닫으면 미룬 것들을', () => {
  const v = src('js/hallview.js');
  assert.match(v, /onProfileReload\(\(\) => \{ drawChip\(\); maybeAuto\(\); \}\);/, '다시 읽은 뒤에도');
  assert.match(v, /document\.addEventListener\('visibilitychange', \(\) => \{ if \(!document\.hidden\) setTimeout\(maybeAuto, 500\); \}\);/, '다시 보일 때도');
  assert.match(v, /if \(blocked\(\)\) \{ lookT = setTimeout\(maybeAuto, LOOK_MS\); return; \}/);
  assert.match(v, /if \(blocked\(\)\) \{ maybeAuto\(\); return; \}\n\s*autoDone = true;[^\n]*\n\s*openHall\(\);/);
  assert.equal((v.match(/autoDone = true/g) || []).length, 1);
  assert.match(v, /function blocked\(\) \{\n\s*if \(!homeFree\(\)\) return true;/);
  assert.match(v, /if \(!ui\.saved\) save\(\);/);
  assert.match(v, /ui\.saved = preview \|\| ui\.had \? 'ok' : '';/);
  assert.match(v, /if \(ui\.preview\) \{ ui\.pick = id;[^\n]*go\('friend'\); return; \}\n\s*ui\.busy = true;/);
  assert.match(v, /if \(document\.hidden \|\| dialogUp\(\)\) \{ later\(autoNext, 1000\); return; \}/, '새 판 창 아래에서 지나가 버리지 않게');
  assert.match(v, /m\.fireKick\(\)/);
  assert.match(v, /if \(cb\) cb\(\);\n\s*bdayKick\(\);[^\n]*\n\}\nexport function isHallOpen/, '이 창 때문에 미룬 생일 파티 — 집에서 다시 보던 중이어도');
  for (const f of ['lakeview', 'isleview']) {
    const s = src(`js/${f}.js`);
    assert.match(s, /const ready = holdHome\(\);/, f);
    assert.match(s, /finally \{\s*ready\(\);/, `${f} — 실패해도 풀린다`);
  }
  assert.match(src('js/bdayview.js'), /export function bdayKick\(\) \{\n\s*maybeAuto\(drawChip\(\)\);/);
  // 단추가 늘 같은 자리 — 두 번 톡톡에 장면 하나가 지나가지 않게 · 누른 창이 준비 중일 때 그 위를 덮지 않게
  assert.match(v, /if \(b && performance\.now\(\) - ui\.goAt >= FRESH_MS\) onDo\(b\.dataset\.do\);/);
  assert.match(v, /if \(!ui\.open \|\| ui\.busy \|\| performance\.now\(\) - ui\.goAt < FRESH_MS\) return;/);
  assert.match(v, /ui\.step = step;\n\s*ui\.goAt = performance\.now\(\);/);
  assert.match(v, /if \(Date\.now\(\) - touchAt < TOUCH_MS\) return true;/);
  assert.match(v, /addEventListener\('pointerdown', \(e\) => \{[^\n]*#view-home button[^\n]*touchAt = Date\.now\(\); \}, true\);/);
  assert.match(v, /if \(seq !== ui\.seq\) \{ drawChip\(\); return; \}/, '고르는 저장 중에 닫아도 홈 칩이 안 남는다');
  assert.match(v, /for \(const id of ui\.pick \? \[ui\.pick\] : HALL_MONS\) needArt\(id\);/, '고른 친구의 그림도 다시 받는다');
  assert.match(v, /later\(\(\) => sfx\.boom\(\), 80\);/);
  assert.match(v, /if \(homeFree\(\)\) import\('\.\/parcel\.js'\)\.then\(\(m\) => m\.retryParcel\(\)\)/);
  assert.equal((v.match(/getLook\(id\)/g) || []).length, 2);
  assert.equal((v.match(/\{ \.\.\.getLook\(id\), hp: 100 \}/g) || []).length, 2, '쉬는 포켓몬도 서 있는 모습으로');
  const w = src('js/wxview.js');
  assert.match(w, /import \{ homeFree \} from '\.\/homefree\.js';/);
  assert.doesNotMatch(w, /function homeFree/);
});

test('🏠 홈이 비었나 — 누른 창이 준비 중이면 안 비었다 · 겹쳐 준비해도 다 끝나야 · 끝내는 함수를 두 번 불러도 한 번', async () => {
  const { homeFree, holdHome } = await import('../js/homefree.js');
  const old = { d: globalThis.document, w: globalThis.window };
  const el = {};
  const home = { hidden: false, contains: (x) => x === el };
  let dlg = null; let mid = el;
  globalThis.window = { innerWidth: 100, innerHeight: 100 };
  globalThis.document = { hidden: false, getElementById: () => home, querySelector: () => dlg, elementFromPoint: () => mid };
  try {
    assert.equal(homeFree(), true);
    const a = holdHome(); const b = holdHome();
    assert.equal(homeFree(), false);
    a(); a();
    assert.equal(homeFree(), false, '다른 창은 아직 준비 중');
    b();
    assert.equal(homeFree(), true);
    dlg = {}; assert.equal(homeFree(), false); dlg = null;
    mid = {}; assert.equal(homeFree(), false, '가운데를 다른 창이 덮음'); mid = el;
    home.hidden = true; assert.equal(homeFree(), false); home.hidden = false;
    globalThis.document.hidden = true; assert.equal(homeFree(), false);
  } finally { globalThis.document = old.d; globalThis.window = old.w; }
});

test('🗣️ 아이 글 — 남은 수·압박 말 없음 · 이름을 박지 않음 · Emoji 12까지 · 전설이라고 하지 않는다(환상)', () => {
  for (const f of ['js/hallview.js', 'js/hall.js', 'js/house.js']) assert.deepEqual(newerIn(stringsOf(src(f)).join(' ')), [], f);
  const words = stringsOf(src('js/hallview.js')).join(' ');
  for (const bad of ['남았', '까지 앞으로', '아직도', '놓치', '전설', '진우', '황금']) assert.ok(!words.includes(bad), bad);
  assert.ok(words.includes('환상의 포켓몬'));
});

test('🎨 꾸밈 — 움직임 줄이기에서 모두 멈춤 · 끝 모습이 보인다 · filter·그림자 움직임 없음', () => {
  const css = src('css/style.css');
  const part = css.slice(css.indexOf('/* 🏆 명예의 전당 (v490'), css.indexOf('\n.closet { display: grid'));
  assert.ok(part.length > 3000);
  assert.ok(part.includes('.hl-row.is-back:empty + .hl-row.is-front { margin-top: 0; }'));
  const calm = part.slice(part.indexOf('prefers-reduced-motion'));
  for (const m of part.slice(0, part.indexOf('prefers-reduced-motion')).matchAll(/^(\.[^{]+) \{[^}]*animation: (?!none)/gm)) assert.ok(calm.includes(m[1].trim()), m[1]);
  for (const k of part.matchAll(/@keyframes hl-\w+ \{(.*)\}\n/g)) assert.doesNotMatch(k[1], /filter|shadow|width|height|left|top|margin/, k[0].slice(0, 40));
});
