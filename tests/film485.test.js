// 🎬 영화 감상문 (v485 — 2026-12-30 시안 「추천대로 가자」) — 95% 열림 · 다섯 문장 · 쓴 날은 에세이 쉼 · 영화마다 처음 한 번 💰40 + 🔶1
//  ★ 영상 제목·글은 모두 지어낸 것이다
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as F from '../js/film.js';
import { correct, matchFixes } from '../js/essay.js';
import { coachPick, coachState, coachGone, feedbackMd } from '../js/feedback.js';
import { topicDayText, topicWeekLine } from '../js/essaytopic.js';
import { cloneProfile, emptyProfile, mergeStatRecord, applyDailyDelta, listEssays, applyEssayFixes, markEssayRead, putFilmShot, getFilmShot, exportStats } from '../js/db.js';
import { initProfile, filmDraft, filmFinish, filmMap, coins, getProfileSnapshot } from '../js/xp.js';

void fakeIdb;
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const T = 'Moon Test Movie';
const D = '2026-12-30';
const NOW = new Date(2026, 11, 30, 15).getTime();
const TEXT = ['a brave otter', 'the light went out', 'momo turn on the light', 'he did not give up', 'like the ocean'];
const S0 = [0, 1, 0, 0, 0];
const res = () => F.FILM_QS.map((q, i) => correct(q.s[S0[i]], TEXT[i]));
const fin = (x = {}) => ({ title: T, s: S0, t: TEXT, f: res().map((r) => r.fixed), now: NOW, day: D, ...x });
before(() => initProfile());

test('🎬 열림 — 「한 문장」 95%부터 · 문장이 없으면 안 열림', () => {
  assert.equal(F.filmOpen(95, 100), true);
  assert.equal(F.filmOpen(94, 100), false);
  assert.equal(F.filmOpen(19, 20), true);
  for (const [a, b] of [[0, 0], [5, 0], [NaN, 10], [undefined, undefined]]) assert.equal(F.filmOpen(a, b), false);
  assert.equal(F.filmBtn(true, null), '🎬 감상문');
  assert.equal(F.filmBtn(false, null), '');
  assert.equal(F.filmBtn(false, { at: 0 }), '🎬 감상문 이어 쓰기', '쓰던 글은 문턱 아래로 내려가도');
  assert.equal(F.filmBtn(true, { at: 5 }), '', '다 쓴 영화는 내 영화관에만');
});

test('✍️ 한 칸 — 빈칸·한글·너무 짧은 글은 못 넘어감', () => {
  assert.equal(F.lineWhy('  '), 'empty');
  assert.equal(F.lineWhy('수달 otter'), 'ko');
  assert.equal(F.lineWhy('a b'), 'short');
  assert.equal(F.lineWhy('fun'), '');
  assert.equal(F.FILM_N, 5);
  for (const q of F.FILM_QS) { assert.equal(q.s.length, 2); assert.equal(q.w.length, 4); }
});

test('💾 쓰던 글 — 저장·이어 쓰기 · 같은 글은 안 씀 · 빈 글은 안 만듦 · 다 쓴 영화는 안 고침', () => {
  const p = {};
  const a = { title: T, s: [1, 0, 0, 0, 0], t: ['a kind robot', '', '', '', ''], now: NOW, day: D };
  assert.equal(F.draftRule(p, { ...a, t: ['', ' ', '', '', ''] }).why, 'empty');
  assert.equal(p.film, undefined);
  assert.equal(F.draftRule(p, a).ok, true);
  assert.deepEqual(F.filmRecFor(p.film, T), { s: [1, 0, 0, 0, 0], t: ['a kind robot', '', '', '', ''], u: NOW, w: D, at: 0, d: '', f: ['', '', '', '', ''] });
  assert.equal(F.draftRule(p, { ...a, now: NOW + 1, day: '2026-12-31' }).why, 'same', '열었다 닫기만 한 날은 쓴 날이 아니다');
  assert.equal(p.film[T].w, D);
  const gone = structuredClone(p);
  assert.equal(F.draftRule(gone, { ...a, t: ['', '', '', '', ''] }).ok, true, '다 지우면 지운 대로');
  assert.equal(F.filmRecFor(gone.film, T), null);
  assert.equal(F.draftRule(p, { ...a, title: '__proto__' }).why, 'bad');
  assert.equal(F.draftRule(p, { ...a, day: '' }).why, 'bad');
  assert.equal(F.finishRule(p, fin()).ok, true);
  assert.equal(F.draftRule(p, a).why, 'done');
  assert.ok(p.film[T].at);
});

test('🏁 다 씀 — 영화마다 처음 한 번 💰40 + 🔶1 · 다른 영화는 또 · 덜 쓴 글은 안 됨', () => {
  const p = { coins: 7, coinsEarned: 100, items: { stone_english: 2, potion: 1 } };
  for (const t of [['', ...TEXT.slice(1)], [...TEXT.slice(0, 4), '좋아요']]) assert.equal(F.finishRule(p, fin({ t })).why, 'text');
  for (const x of [{ title: ' ' }, { day: 'x' }, { now: 0 }, { t: null }, { f: null }, { f: ['a'] }]) assert.equal(F.finishRule(p, fin(x)).why, 'bad', JSON.stringify(x));
  assert.equal(p.coins, 7);
  assert.deepEqual(F.finishRule(p, fin()), { ok: true, coins: 40, stone: 1 });
  assert.deepEqual([p.coins, p.coinsEarned, p.items], [47, 140, { stone_english: 3, potion: 1 }]);
  assert.equal(F.finishRule(p, fin({ now: NOW + 9e8, day: '2027-01-09' })).why, 'done');
  assert.equal(p.coins, 47);
  assert.equal(F.finishRule(p, fin({ title: 'Second Film', now: NOW + 5 })).ok, true);
  assert.equal(p.coins, 87);
  assert.deepEqual(F.postersOf(p.film).map((x) => x.title), ['Second Film', T], '나중에 쓴 것부터');
  assert.equal(p.film[T].f[2], 'My favorite part was when momo turn on the light.');
});

test('✍️ 감상문을 쓴 날 — 쓰는 중이어도 그날만', () => {
  const p = {};
  F.draftRule(p, { title: T, s: S0, t: ['a dog', '', '', '', ''], now: NOW, day: D });
  assert.equal(F.wroteOn(p.film, D), true);
  assert.equal(F.wroteOn(p.film, '2026-12-31'), false);
  assert.equal(F.wroteOn(null, D), false);
  assert.equal(F.wroteOn({ [T]: { ...p.film[T], w: '' } }, ''), false);
  const pl = src('js/player.js');
  assert.ok(/function maybeEssay\(\) \{[\s\S]{0,700}state\.filmPending \|\| wroteOn\(filmMap\(\), track\.dailyDate\(\)\)/.test(pl));
  assert.ok(pl.indexOf('    maybeFilm(); ') > 0 && pl.indexOf('    maybeFilm(); ') < pl.indexOf('    maybeEssay(); '), '감상문을 먼저 본다');
});

test('🔗 병합 — 다 쓴 쪽이 이김(보상 다시 없음) · 쓰는 중끼리는 나중 것 · 깨진 값', () => {
  const done = {}; F.finishRule(done, fin());
  const draft = {}; F.draftRule(draft, { title: T, s: S0, t: ['new text', '', '', '', ''], now: NOW + 9e7, day: '2026-12-31' });
  for (const m of [F.mergeFilm(done.film, draft.film), F.mergeFilm(draft.film, done.film)]) {
    assert.equal(m[T].at, NOW); assert.equal(m[T].t[0], TEXT[0]); assert.equal(m[T].w, '2026-12-31');
  }
  const late = {}; F.finishRule(late, fin({ now: NOW + 5000, t: ['other one', ...TEXT.slice(1)] }));
  for (const m of [F.mergeFilm(done.film, late.film), F.mergeFilm(late.film, done.film)]) assert.equal(m[T].at, NOW, '먼저 쓴 것');
  const d2 = {}; F.draftRule(d2, { title: T, s: S0, t: ['old text', '', '', '', ''], now: NOW, day: D });
  for (const m of [F.mergeFilm(d2.film, draft.film), F.mergeFilm(draft.film, d2.film)]) assert.equal(m[T].t[0], 'new text');
  assert.equal(F.mergeFilm(null, undefined), null);
  assert.equal(F.mergeFilm({ x: 5, y: { at: 3 } }, []), null);
  assert.equal(F.filmRecOf({ t: TEXT, at: NOW, d: D, f: ['a'] }).at, 0, '다듬은 글이 빠진 다 쓴 기록은 쓰는 중으로');
  const me = mergeStatRecord('profile', { ...emptyProfile(), film: done.film, updatedAt: 1 }, { ...emptyProfile(), film: draft.film, updatedAt: 2 });
  assert.equal(me.film[T].at, NOW);
  assert.ok(!('film' in mergeStatRecord('profile', emptyProfile(), emptyProfile())));
  const c = cloneProfile({ ...emptyProfile(), film: done.film });
  c.film[T].t[0] = 'x';
  assert.equal(done.film[T].t[0], TEXT[0], '깊은 복사');
});

test('📮 하루 기록 다섯 줄 → 교정 붙이기 → 포스터 글이 바뀜 · 에세이 뒤 차례에는 안 끼고 지나가지 않음', () => {
  const p = {}; F.finishRule(p, fin());
  const rec = p.film[T];
  const lines = F.filmLines(T, S0, res());
  assert.equal(new Set(lines.map((e) => e.id)).size, 5);
  assert.ok(lines.every((e) => F.isFilmLine(e) && e.origin.includes(T)));
  assert.equal(lines[2].written, 'My favorite part was when momo turn on the light');
  assert.equal(lines[1].keep, 'Everything changed when');
  let essays = lines.map((e) => ({ ...e, date: D }));
  assert.deepEqual(F.posterOf(T, rec, essays, NOW), { lines: rec.f, fresh: [] });
  const fixed = 'My favorite part was when Momo turned on the light.';
  assert.deepEqual(matchFixes(essays, [{ date: D, written: lines[2].written, fixed }]), [{ id: F.filmId(T, 2), date: D, fixed }]);
  essays = essays.map((e, i) => (i === 2 ? { ...e, coachFix: fixed, fixedAt: NOW } : e));
  const later = NOW + 30 * 864e5;
  assert.equal(coachGone(essays[2], later), false);
  assert.equal(coachState(essays[2], later), 'queue');
  assert.deepEqual(coachPick(essays, NOW + 1), [], '에세이 뒤 차례 밖');
  const own = { id: 'x|1', written: 'i am', coachFix: 'I am.', fixedAt: NOW, date: D };
  assert.deepEqual(coachPick([...essays, own], NOW + 1), [own]);
  let q = F.posterOf(T, rec, essays, later);
  assert.equal(q.lines[2], rec.f[2], '읽기 전엔 내 글 그대로');
  assert.deepEqual(q.fresh.map((e) => e.id), [F.filmId(T, 2)]);
  q = F.posterOf(T, rec, essays.map((e) => ({ ...e, readAt: e.coachFix ? NOW + 5 : 0 })), later);
  assert.deepEqual([q.lines[2], q.fresh.length], [fixed, 0]);
  q = F.posterOf(T, rec, essays.map((e) => (e.coachFix ? { ...e, coachQuiet: true } : e)), later);
  assert.deepEqual([q.lines[2], q.fresh.length], [fixed, 0], '확인만은 바로');
  assert.equal(F.posterOf(T, rec, essays.map((e) => ({ ...e, written: `${e.written} x` })), later).fresh.length, 0, '다른 글에 온 교정은 아님');
  // 저장이 안 돼 다음 날 다시 완성 — 두 날에 같은 줄, 교정은 어느 쪽에 와도 보인다 (Codex 359)
  const next = lines.map((e) => ({ ...e, date: '2026-12-31' }));
  for (const both of [[...next, ...essays], [...essays, ...next]]) {
    assert.deepEqual(F.posterOf(T, rec, both, later).fresh.map((e) => e.date), [D]);
    assert.equal(F.posterOf(T, rec, both.map((e) => ({ ...e, readAt: e.coachFix ? NOW + 5 : 0 })), later).lines[2], fixed);
  }
  const day = { date: D, essays };
  assert.match(topicDayText(day), /^ · 🎬 영화 감상문 씀$/);
  assert.match(topicDayText({ date: D, essays: [...essays, own] }), /에세이 1 .*감상문 씀$/);
  assert.equal(topicWeekLine([day], D), '', '글감 셈에는 안 듦');
  const md = feedbackMd({ days: [day], writes: {}, asks: [], today: D, now: NOW + 1 });
  assert.match(md, /12-30에 쓴 🎬 감상문 .*내 영화관의 그 포스터에서/);
  assert.ok(!/글 5 · 🎤/.test(md));
});

test('🔤 눌러 본 낱말 — 이 영화 문장에서 눌러 본 것만 · 많이 눌러 본 것부터 물음마다 많아야 넷', () => {
  const v = (word, taps, x = {}) => ({ word, kind: 'word', taps, lastAt: 1, sentence: 'The  otter sails.', meaning: '뜻, 다른 뜻', ...x });
  const list = [v('otter', 3), v('sail', 9), v('nope', 0), v('far', 9, { sentence: 'Another film.' }), v('give up', 9), v('brave', 9), v('idiom', 9, { kind: 'phrase' })];
  const w = F.filmWords(list, ['The otter\nsails.']);
  assert.deepEqual(w, [[['sail', '뜻']], [['otter', '뜻']], [], [], []]);
  const many = F.filmWords(Array.from({ length: 60 }, (_, i) => v(`w${'abcdefghijklmnopqrstuvwxyz'[i % 26]}${'xyz'[Math.floor(i / 26)]}`, 60 - i)), ['The otter sails.']);
  assert.ok(many.every((x) => x.length === 4));
  assert.deepEqual(F.filmWords(null, null), [[], [], [], [], []]);
});

test('💾 저장소 — 저장·두 번 눌러도 한 번 · 장면 그림은 이 기기에만(내보내기에 없음) · 교정 → 읽음', async () => {
  const before0 = coins();
  await filmDraft({ title: T, s: S0, t: TEXT });
  assert.equal(filmMap()[T].at, 0);
  await applyDailyDelta(D, { essays: F.filmLines(T, S0, res()) });
  await applyDailyDelta(D, { essays: F.filmLines(T, S0, res()) });
  assert.equal((await listEssays()).length, 5, '다시 눌러도 다섯 줄');
  const both = await Promise.all([filmFinish(fin()), filmFinish(fin())]);
  assert.deepEqual(both.map((r) => r.ok).sort(), [false, true]);
  assert.equal(coins(), before0 + 40);
  assert.equal(getProfileSnapshot().items.stone_english, 1);
  await applyEssayFixes([{ id: F.filmId(T, 0), date: D, fixed: 'This movie is about a very brave otter.' }]);
  await markEssayRead(F.filmId(T, 0), D, 'pass');
  assert.equal(F.posterOf(T, filmMap()[T], await listEssays()).lines[0], 'This movie is about a very brave otter.');
  await putFilmShot(T, 'PICTURE');
  assert.equal(await getFilmShot(T), 'PICTURE');
  assert.equal(await getFilmShot('no'), null);
  const out = JSON.stringify(await exportStats());
  assert.ok(!out.includes('PICTURE') && out.includes('Everything changed when'));
});

test('🧷 잇기 — 창·목록·오프라인 파일 · 장면 찾는 동안 재생 고리·열쇠판·시간이 쉼 · 압박 문구 없음', () => {
  const html = src('index.html');
  for (const id of ['film', 'library-film']) assert.equal(html.split(`id="${id}"`).length, 2);
  for (const f of ['film', 'filmview']) assert.ok(src('sw.js').includes(`'./js/${f}.js'`));
  for (const f of ['hatch', 'parcel', 'taken', 'korbattleview', 'blackbox']) assert.ok(src(`js/${f}.js`).includes("'film'"), f);
  const pl = src('js/player.js');
  for (const fn of ['onTick', 'syncToTime', 'onVideoEnded', 'onKeyDown']) assert.ok(new RegExp(`function ${fn}\\([^)]*\\) \\{[\\s\\S]{0,420}?if \\(state\\.filmOpen\\) return`).test(pl), fn);
  assert.ok(pl.includes('state.filmAsked = filmReady();'), '열 때 이미 다 공부한 영상은 안 묻는다');
  assert.equal(pl.split('startFilm(true,').length, 4, '넘어갈 때 · 문장 끝 · 마지막 문장(lastFilm)');
  const view = src('js/filmview.js');
  // v493 — 장면 고르기가 영화 보는 창이 되지 않게: 트는 길이 없고, 밖에서 틀어도 멈춘다 · 창이 닫히면 그 지킴이도 거둔다
  assert.ok(!/\.play\(|▶ 보기|requestAnimationFrame/.test(view), '재생 없음');
  assert.ok(view.includes("vid.addEventListener('play', pause);") && view.includes("vid.removeEventListener('play', pause);"));
  assert.ok(!/innerHTML/.test(view), '아이 글은 textContent로만');
  assert.ok(!/남은|밀린|아직 안 쓴/.test(view.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')));
});
