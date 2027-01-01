// player.js 상태 로직 테스트 (DOM/미디어를 최소 스텁으로 대체해 vm에서 실행)
// node --test tests/player.logic.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { pickReviews, pickWordReviews, quizChoices, reviewSummary, wordSummary, isWordDue, roundReward, schedule as reviewSchedule, reviewable, GRADUATED as REVIEW_GRADUATED, MAX_WORD_ITEMS, REWARD, pickFavExtra, FAV_ICON, reviewStones } from '../js/review.js';
import { wordResults } from '../js/speak.js';
import { makeDictation } from '../js/dictation.js';
import { pickPrompts as pickEssayPrompts, readSeconds as essayReadSeconds, REWARD as ESSAY_REWARD, FINISH_REWARD as ESSAY_FINISH } from '../js/essay.js';
import { pickMatchRound, shuffle as shuffleMons, PAIRS as MATCH_PAIRS, NEED_NEW as MATCH_NEED } from '../js/match.js';
import { matchXp, XP as REAL_XP } from '../js/xp.js';
import { noteDue as realNoteDue, NOTE as REAL_NOTE } from '../js/grammar.js'; // 📝 문법 쪽지 규칙은 진짜 (v349)
import { normSay as realNormSay } from '../js/grammarvideo.js'; // 🎬 대사 맞추기는 진짜 (v350)
import { spellReady as realSpellReady, spellSlot as realSpellSlot, grammarCount as realGrammarCount, pickSpell as realPickSpell } from '../js/spell.js'; // 🔤 철자 쪽지 자리 규칙은 진짜 (v356)
import { wordsToday as realWordsToday } from '../js/korwords.js';
import { coachPick as realCoachPick, COACH_KEEP_DAYS, COACH_MAX } from '../js/feedback.js'; // 👨‍👩‍👦 아빠 교정 차례 (v381)
import { dayTopics as realDayTopics } from '../js/essaytopic.js'; // 💡 오늘의 글감 셋 (v388)
import { dayNum as realDayNum } from '../js/korean.js'; // 🔤 쪽지 💰 받은 날 열쇠 (v356)
import { matchCoins, COIN as REAL_COIN, VIDEO_STONE, VIDEO_STEPS, SPEAK_STONE, videoPct, videoOwed, videoTier, SPEAK_COMBO } from '../js/items.js';
import fsNode from 'node:fs';

// 받아쓰기 오답은 실제 사전에서 만들어지므로 테스트도 진짜 사전을 쓴다
const VOCAB_KNOWN = new Set([
  ...Object.keys(JSON.parse(fsNode.readFileSync(new URL('../vocab/words.json', import.meta.url), 'utf8'))),
  ...JSON.parse(fsNode.readFileSync(new URL('../vocab/basic.json', import.meta.url), 'utf8')),
]);
import { wordTimings as realWordTimings } from '../js/srt.js';
import { TERA_SHARD_LINE as REAL_SHARD_LINE } from '../js/tera.js'; // 💎 이긴 뒤 ◇ 글 꼬리는 진짜 (테라 판)
import { winLine as realWinLine, lossCounts as realLossCounts, rematchLoseLine as realRematchLoseLine } from '../js/battle.js'; // ⚔️ 이긴 뒤 알림 한 줄은 진짜 (v434) · 다시 대결 패배 안 셈도 진짜 (v438)
import { isSpeakable as realIsSpeakable, createVocab as realCreateVocab } from '../js/vocab.js';
import { soundOnly as realSoundOnly } from '../js/sounds.js';
import { resumeStart as realResumeStart } from '../js/resumespot.js';
import * as realFilm from '../js/film.js'; // 🎬 영화 감상문 규칙은 진짜 (v485)
// 외국어 표시(미니언 말·스페인어…)까지 있어야 제대로 판정된다 → 진짜 단어장을 쓴다
const REAL_VOCAB = realCreateVocab({
  basic: JSON.parse(fsNode.readFileSync(new URL('../vocab/basic.json', import.meta.url), 'utf8')),
  words: JSON.parse(fsNode.readFileSync(new URL('../vocab/words.json', import.meta.url), 'utf8')),
  phrases: {},
});

/**
 * 클릭이 부모(shadow-overlay)까지 전파되는 것을 모사한다.
 * 스텁의 _fire는 그 요소의 핸들러만 부르기 때문에, 전파로 생기는 버그를 놓친다 (Codex #1).
 */
function clickWithBubble(child, parent) {
  let stopped = false;
  const ev = { stopPropagation() { stopped = true; }, preventDefault() {} };
  child._fire('click', ev);
  if (!stopped) parent._fire('click', ev);
  return stopped;
}

function makeEl() {
  const listeners = {};
  const el = {
    hidden: false, textContent: '', className: '', dataset: {}, value: '', checked: false, children: [],
    style: {}, firstChild: { textContent: '' }, scrollTop: 0, clientHeight: 100, offsetTop: 0, offsetHeight: 20,
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, toggle(c, f) { const on = f === undefined ? !this._s.has(c) : !!f; if (on) this._s.add(c); else this._s.delete(c); return on; }, contains(c) { return this._s.has(c); } },
    addEventListener(t, fn) { (listeners[t] ||= []).push(fn); },
    removeEventListener() {},
    appendChild(c) { if (c) this.children.push(c); return c; }, querySelector() { return null; }, querySelectorAll() { return []; },
    scrollTo() {}, showModal() {}, close() {},
    _fire(t, ev) { (listeners[t] || []).forEach((fn) => fn(ev)); },
  };
  // innerHTML = '' 는 자식을 비우는 뜻으로만 쓴다 (실제 파싱은 안 함)
  Object.defineProperty(el, 'innerHTML', { get() { return ''; }, set(v) { if (!v) el.children.length = 0; }, configurable: true });
  return el;
}

function loadPlayer() {
  let src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  src = src.replace(/^import[\s\S]*?from .*?;\r?\n/gm, '').replace(/^export /gm, '');
  // 🔁 v472 — 복습은 윗줄 단추로만 열린다. 보상·문항을 보는 시험은 실제 단추 누름으로 회차를 연다
  src += '\nfunction openReviewNow() { state.open = true; tapReviewChip(); }\n';
  const els = {};
  const $ = (id) => (els[id] ||= makeEl());
  const video = makeEl();
  Object.assign(video, {
    currentTime: 0, paused: true, ended: false, seeking: false, duration: 100, playbackRate: 1, defaultPlaybackRate: 1,
    play() { this.paused = false; this.ended = false; this._fire('play'); return Promise.resolve(); },
    pause() { if (!this.paused) { this.paused = true; this._fire('pause'); } },
    removeAttribute() {}, load() {},
  });
  els.video = video;
  els.timeup = Object.assign(makeEl(), { hidden: true }); // ⏳ 잠금 창은 처음엔 숨김 (실제 index.html처럼 — 🔁 단추 막기 v472)
  const puzzleCalls = [];
  const xpLog = [];
  const catchCalls = [];
  const coinLog = [];
  const itemLog = [];
  const hpLog = [];
  const hpState = { partner: null, hp: {}, opened: null };
  const battleCalls = [];
  const battleState = { roll: false, caught: {}, won: [], lost: [], lv: {} };
  // 🚀 로켓단 스텁 (2026-10-09): shouldRocket은 rocketState.roll로, 열린 로켓단(playRocket)은 rocketState.played에
  // 시작은 몫과 배틀 기록을 한 저장에서(rocketAdmit, Codex 43차 #3) — busy면 진행 중인 배틀을 돌려준다 · subjects는 ⏳ 시간을 세는 과목이 바뀐 차례
  const rocketState = { roll: false, targets: [{ id: 7, tier: 1 }], played: [], words: true, claims: 0, claim: true, release: null, busy: null, subjects: [], timeSubject: 'english', current: null };
  const reviewCalls = [];
  const essayCalls = [];
  const matchCalls = [];
  const matchState = { marked: [], today: 0, claimed: false };
  // 📝 문법 쪽지 (v349): 열린 쪽지는 grammarCalls에 { note, onReward, onDone } · today = 오늘 끝낸 쪽지(track.markGrammarNote 선점) · full = 다른 창이 먼저 다 씀 ·
  //   load = 원고를 받았나 · note = prepareNote가 돌려줄 쪽지(undefined면 기본 쪽지, null이면 낼 단원 없음) · closed = closeGrammarNote 부른 수
  const grammarCalls = [];
  const grammarState = { today: 0, full: false, load: true, note: undefined, closed: 0, loads: 0 };
  const enTestCalls = [];
  const filmCalls = [];
  const filmState = { map: {}, closed: 0, finish: { ok: true }, drafts: [], writes: [] };
  const enTestState = { open: true, closed: 0 };
  // 🔤 철자 쪽지 (v356): rows = 받아 둔 낱말 · states = 진도 · days = 쪽지 💰 받은 날 · 열린 쪽지는 spellCalls에 { words, rows, onDone, onCoins } · closed = closeSpellNote 부른 수 · syncs = 받기를 부른 수
  const spellCalls = [];
  const spellState = { rows: [], states: {}, days: {}, closed: 0, syncs: 0, throwOpen: false };
  const essayState = { seconds: 0, done: false, saved: [] };
  const mushroomState = { today: 0, gained: 0 };
  const formState = { forms: {}, keystone: false, mega: {}, gmax: {} };
  const reviewState = { stats: [], sentences: 0, items: 0, words: 0, rounds: 0, golden: false, skips: 0, reviewed: [] };
  // 🏁 영상 끝까지 → 🔶 (2026-10-06): done = 이 영상에서 한 문장 수(track.doneCount) · got = 받은 기록(profile.parcels처럼 video:·videoplus:·videostep: 열쇠, v263) · calls = 받기 트랜잭션을 부른 기록
  const videoState = { done: 0, got: {}, calls: [], fail: false };
  // 🎤 v253 영어 ⏭: said = 이 영상에서 말해 본 문장 수(track.saidCount — 🏁 셈) · saidCues = track.said를 부른 문장 · speaks = track.speak 기록 · combos = 연속 보너스 선점 수(cap)
  // 🔶 v263: first = 오늘 문장 목록에 적힌 수(track.claimSpeakFirst) · firstCalls = 적기를 부른 문장 · firstDup = 다른 창이 먼저 적음 ·
  //   stones = 받은 🔶(xp.receiveSpeakStone — 가방과 한 트랜잭션 흉내) · stoneFail = 받기 저장 실패 · recv = 받기를 부른 날 · adopted = 보기값으로 받은 오늘 기록
  const speakState = { said: 0, saidCues: [], speaks: [], combos: 0, comboCap: SPEAK_COMBO.maxPerDay, claimFail: false, first: 0, firstCalls: [], firstDup: false, stones: 0, stoneFail: false, recv: [], adopted: [] };
  const missedLog = [];
  const vocabViewsStub = [];
  const vocabReviewLog = [];
  const ctx = vm.createContext({
    console, setTimeout, clearTimeout, setInterval() { return 0; }, clearInterval() {},
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    performance: { now: () => Date.now() },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: { onLine: true },
    document: { getElementById: $, addEventListener() {}, hidden: false, createElement: () => makeEl(), createTextNode: () => ({}) },
    window: { scrollTo() {}, addEventListener() {} },
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} },
    alert() {},
    resumeStart: realResumeStart, // 📍 열 때 이어 볼 자리 (v474) — 진짜
    // srt.js 의존 함수 스텁
    parseSubtitle: () => [], mergeSubtitles: (a) => a, mergeIntoSentences: (a) => a,
    wordTimings: () => [], findCueIndex: (cues, t) => cues.findIndex((c) => t >= c.start && t < c.end),
    getItem: async () => null, getVideoBlob: async () => null, updateItem: async () => null, listDaily: async () => [],
    loadVocab: async () => ({ lookup: () => [] }), isSpeakable: realIsSpeakable, soundOnly: realSoundOnly, // 🎤 감탄사 판정은 진짜 (v292)
    initDiag() {}, renderDiag() {},
    // ⏳ timelimit.js 스텁 — player.js는 기본값과 ⚙ 설정 표시에만 쓴다
    TIME_MIN: { weekday: 60, weekend: 120 },
    KOREAN_MIN: { weekday: 90, weekend: 90 }, // 📚 국어 하루 1시간 30분 (2026-10-11)
    MUSIC_MIN: { weekday: 40, weekend: 40 }, // 🎹 음악 하루 40분 (v402 · 공부 시간과 따로)
    statusOf: () => ({ used: 0, limit: 3600, bonus: 0, total: 3600, left: 3600, locked: false, warn: false, off: false }),
    fmtUsed: (sec) => `${Math.floor((Number(sec) || 0) / 60)}분`, todayDaily: () => null,
    EXTEND_MAX: 2, EXTEND_MIN: 15, extMaxOf: (v) => (Number.isFinite(Math.floor(Number(v))) && Number(v) >= 0 ? Math.min(3, Math.floor(Number(v))) : 2), // ⏳ 연장권 (2026-10-01)
    // 🎮 게임기 미니 게임 판 (v307) — ⚙ 설정 칸·오늘 한 줄·🔒 +1판은 화면 쪽(tests/minigame307)
    GAME_MIN: 15, GAME_CAP: 12, gameMinOf: (v) => Number(v) || 15, gameCapOf: (v) => (Number.isFinite(Number(v)) ? Number(v) : 12),
    grantPlay: async () => null, gameTodayLine: () => '',
    // 🕳 울트라홀 게이트 스텁 (2026-09-28) — 테스트 명단엔 울트라비스트가 없으니 걸러도 그대로다
    forHole: (list) => (list || []).slice(), isUltraBeast: () => false,
    gymClaimed: () => false, getMath: async () => ({}),
    runSpeakCheck: () => ({ promise: new Promise(() => {}), stop() {}, cancel() {} }), prepareMic: async () => null, releaseMic() {},
    // 하루 한 번(mark*)은 실제 코드에서 **트랜잭션 선점**이라 Promise<선점 성공 여부>를 준다 — 스텁도 같은 약속을 지킨다
    track: { open: async () => {}, close: async () => {}, flush: async () => {}, play() {}, listen() {}, done() {}, speak(cue, r) { speakState.speaks.push({ start: cue && cue.start, ...r }); }, said(cue) { speakState.saidCues.push(cue && cue.start); }, saidCount: () => speakState.said,
      async claimSpeakCombo(max) { if (speakState.claimFail || speakState.combos >= max) return false; speakState.combos++; return true; }, todaySpeakCombos: () => speakState.combos,
      // 🔶 따라 말하기 (v263) — 오늘 문장 목록에 적기(다른 창이 먼저 적었으면 false) · 보기값 · 몫이 남았나(실제와 같은 조건)
      async claimSpeakFirst(cue) { speakState.firstCalls.push(cue && cue.start); if (speakState.firstDup) return false; speakState.first++; return true; },
      todaySpeakFirst: () => speakState.first, todaySpeakStones: () => speakState.stones,
      speakStoneDue: (every, max) => speakState.stones < max && Math.floor(speakState.first / every) > speakState.stones,
      dailyDate: () => '2026-09-14', adoptDaily(d) { speakState.adopted.push(d); },
      tick() {}, vocab() {}, isMastered: () => false, doneCount: () => videoState.done, todayDone: () => 0, todayKey: () => '2026-09-14', todayPuzzles: () => 1, goalRewarded: () => false, markGoalRewarded: async () => true, hpMissedApplied: () => false,
      claimSpeakReward: () => true, markHpMissed: async () => true, todayBattles: () => 0, markBattle: async () => true, MASTER_RATIO: 0.8, puzzle() {},
      todayRocketsEn: () => rocketState.claims,
      admitRocketEn: async (max, admit) => { if (!rocketState.claim) return { ok: false, why: 'cap', cur: null }; const r = await admit('2026-09-14', 'rocketEn', max); if (r.ok) rocketState.claims++; return r; },
      // 🔁 복습 스텁: 문장 기록과 오늘 상태를 reviewState로 제어
      statsList: () => reviewState.stats,
      // 이 문장을 이미 끝냈는지 (없으면 null) — 끝낸 문장으로는 자유롭게 이동할 수 있어야 한다
      statFor: (cue) => (reviewState.stats || []).find((r) => r.start === cue.start) || null,
      review(cue, passed) { reviewState.reviewed.push({ start: cue.start, passed }); reviewState.items++; return { box: 1, graduated: false }; },
      todayReviewSentences: () => reviewState.sentences, todayReviewItems: () => reviewState.items,
      reviewWord() { reviewState.items++; reviewState.words++; },
      todayReviewRounds: () => reviewState.rounds, markReviewRound() { reviewState.rounds++; },
      reviewGoldenTaken: () => reviewState.golden,
      async markReviewGolden() { if (reviewState.golden) return false; reviewState.golden = true; return true; },
      reviewStoneRoundsLeft: () => Math.max(0, 2 - (reviewState.stoneKeys || []).length),
      async claimReviewStone(key) { reviewState.stoneKeys = reviewState.stoneKeys || []; if (reviewState.stoneKeys.includes(key) || reviewState.stoneKeys.length >= 2) return false; reviewState.stoneKeys.push(key); return true; }, // 🔶 회차당 한 번·하루 2회차 (트랜잭션 선점 흉내)
      todayReviewSkips: () => reviewState.skips, markReviewSkip() { reviewState.skips++; },
      // 🔁 윗줄 복습 단추 (v472) — 말풍선 알림 · 단추 누름 · 복습 시작
      todayReviewNudges: () => reviewState.nudges || 0, markReviewNudge() { reviewState.nudges = (reviewState.nudges || 0) + 1; },
      markReviewTap() { reviewState.taps = (reviewState.taps || 0) + 1; }, markReviewStart() { reviewState.starts = (reviewState.starts || 0) + 1; }, markResumeMove() { reviewState.resumeMoves = (reviewState.resumeMoves || 0) + 1; }, markSeekRetry() { reviewState.seekRetries = (reviewState.seekRetries || 0) + 1; },
      // ✍️ 에세이: 오늘 공부 시간·완료 여부 (essayState로 테스트가 조작)
      // 🍄 다이버섯: 하루 상한 확인용
      todayMushrooms: () => mushroomState.today,
      async markMushroom(max) { if (max !== undefined && mushroomState.today >= max) return false; mushroomState.today++; return true; },
      todaySeconds: () => essayState.seconds, essayDoneToday: () => essayState.done, todayEssayIds: () => new Set(essayState.wroteToday || []),
      markEssayWritten(entry) {
        const at = essayState.saved.findIndex((e) => e.id === entry.id);
        if (at >= 0) { essayState.saved[at] = entry; return false; } // 같은 문장 재작성 → 보상 없음
        essayState.saved.push(entry);
        return true;
      },
      async markEssayDone() { if (essayState.done) return false; essayState.done = true; return true; },
      // 🎯 못 말한 단어 기록
      missedWords(cue, words) { missedLog.push(words.slice()); },
      // 🔤 단어 이어 주기 하루 판 수
      todayMatches: () => matchState.today,
      async markMatch() { matchState.today++; return true; },
      // 📝 문법 쪽지 하루 장 수 (v349 — 실제는 claimDailyCount 선점)
      todayGrammarNotes: () => grammarState.today,
      todayDoneKeys: () => [...(grammarState.doneKeys || [])], // 🎬 오늘 끝낸 문장 열쇠 (v350)
      async markGrammarNote(max) { if (grammarState.full || grammarState.today >= max) return false; grammarState.today++; return true; },
      // 💖 내 문장 (2026-10-01) — 기록은 reviewState.stats의 fav, 덤으로 푼 문장은 reviewState.favDone
      isFav: (cue) => !!((reviewState.stats || []).find((r) => r.start === cue.start) || {}).fav,
      setFav(cue, on) { const r = (reviewState.stats || []).find((x) => x.start === cue.start); if (r) r.fav = !!on; return !!on; },
      favPractice(cue) { (reviewState.favDone ||= []).push(cue.start); },
      // 💖 덤 ⚡💰 선점 — 하루 한 문장 한 번 (두 창 흉내: reviewState.favClaimed를 테스트가 미리 채울 수 있다)
      async claimFavExtra(cue) { const c = (reviewState.favClaimed ||= []); if (c.includes(cue.start)) return false; c.push(cue.start); return true; } },
    // puzzle.js 스텁: 열린 퍼즐을 puzzleCalls에 기록 (onClose를 테스트에서 직접 호출)
    puzzleCalls,
    initPuzzle() {}, closePuzzle() {},
    openPuzzle(cue, opts) { puzzleCalls.push({ cue, opts }); },
    pickPuzzle: (cues) => (cues.length ? cues[0] : null),
    // pokemon.js 스텁
    loadCharacters: async () => [{ id: 25, ko: '피카츄', url: 'x' }, { id: 4, ko: '파이리', url: 'y' }], downloadCharacters: async () => ({ ok: 0, fail: 0 }), ROSTER: [{ id: 25, ko: '피카츄' }, { id: 4, ko: '파이리' }], pickCharacters: (a, n) => (a || []).slice(0, n), isUnlocked: () => true, unlockCountAt: () => 0,
    // 과목 가르기(2026-09-22): 스텁 명단은 전부 영어 — forSubject('english')는 그대로, forPuzzle도 그대로
    forSubject: (a, subj) => (!subj || subj === 'english' ? (a || []).slice() : []), forPuzzle: (a) => (a || []).slice(), isGiftMon: () => false, caughtCount: () => 0,
    // 🐸 단골(v274) — 스텁은 늘 25(피카츄)를 꼭 넣으라고 한다: 잡기가 걸린 퍼즐에만 must가 가는지 본다
    favoriteFor: (list) => ((list || []).some((c) => c.id === 25) ? 25 : null),
    // xp.js / catch.js 스텁: XP 획득과 잡기 화면 호출을 기록
    xpLog, catchCalls,
    initProfile: async () => ({}), getLevelInfo: () => ({ level: 1, into: 0, need: 100, xp: 0 }),
    gainXp: (n) => { xpLog.push(n); return { gained: n, leveledUp: false, from: 1, to: 1, info: { level: 1, into: 0, need: 100 } }; },
    catchAttempt: () => ({ caught: true }), previewAttempt: () => ({ caught: false }),
    puzzleXp: (r) => (r && r.solved ? [30, 20, 10][Math.min(r.wrong || 0, 2)] : 3),
    XP: { done: 2, speak: 3, speakStar: 5, goal: 30, journey: 50, match: REAL_XP.match }, streakBefore: () => 0, streakBonus: (n) => Math.min(40, 10 + 5 * (n - 1)), STREAK_MIN_DONE: 5, flushProfile() {},
    initCatch() {}, closeCatch() {}, openCatch(o) { catchCalls.push(o); }, burstConfetti() {},
    // items.js / 코인 스텁: 코인 획득과 🎁 상자 아이템을 기록
    coinLog, itemLog,
    coins: () => coinLog.reduce((a, b) => a + b, 0), gainCoins: (n) => { if (n) coinLog.push(n); return { gained: n, coins: 0 }; },
    addItem: (id, n = 1) => { for (let k = 0; k < n; k++) itemLog.push(id); return true; }, getLook: () => ({ gear: null, dye: null }), // addItem은 개수만큼 (🔶 회차 2개)
    MUSHROOM_PER_DAY: 2, SOUP_MUSHROOMS: 10,
    gainMushroom: (n) => { mushroomState.gained += n; return mushroomState.gained; },
    COIN: { done: 1, speak: 2, speakStar: 3, goal: 10, journey: 20, match: REAL_COIN.match }, puzzleCoins: (r) => (r && r.solved ? [5, 3, 2][Math.min(r.wrong || 0, 2)] : 0),
    streakCoins: (n) => Math.min(50, 5 * n), lootBox: () => 'cap', itemById: (id) => ({ id, emoji: '🧢', ko: '야구모자' }),
    // ❤️ 파트너 HP 스텁: hpState를 테스트가 직접 조작 (partner=null이면 HP 기능 없음)
    hpState, hpLog,
    getPartner: () => hpState.partner, hpOf: (id) => (hpState.hp[id] === undefined ? 100 : hpState.hp[id]), isTired: (id) => hpState.hp[id] === 0,
    changeHp: (id, d) => { const from = hpState.hp[id] === undefined ? 100 : hpState.hp[id]; const to = Math.max(0, Math.min(100, from + d)); hpState.hp[id] = to; hpLog.push(d); return { from, to }; },
    HP: { max: 100, revealed: -20, speakSkipped: -10, missedDay: -30, goalHeal: 20 }, setFigure() {}, openMon(m) { hpState.opened = m; }, isShopOpen: () => !!hpState.shopOpen, // 🐾 파트너 상세·상점이 떠 있나 (🔁 단추 막기 v472)
    // ⚔️ 배틀 스텁: 열린 배틀은 battleCalls에 기록, shouldBattle은 battleState.roll 로 제어
    battleCalls, battleState,
    initBattle() {}, abortBattle() {}, openBattle(o) { battleCalls.push(o); },
    BATTLE: { chance: 0.04, maxPerDay: 1, minDoneToday: 5, hp: 100, winXp: 40, winCoins: 15, lossesToLose: 3 },
    shouldBattle: ({ todayDone, todayBattles }) => battleState.roll && todayDone >= 5 && todayBattles < 1,
    rocketState,
    ROCKET: { maxPerDay: 3, chance: 0.3, streak: 3, minDone: { math: 5, en: 10 } },
    shouldRocket: (o) => !!rocketState.roll && o.subject === 'en' && o.streak >= 3 && o.todayCount < 3,
    rocketTargets: () => rocketState.targets, rocketPick: () => rocketState.targets[0] || null,
    rocketNew: (o) => ({ id: 'r1', subject: o.subject, target: o.target, st: { asked: 0, right: 0, wrong: 0, outcome: null } }),
    rocketAdmit: async (date, field, max, cur) => (rocketState.busy ? { ok: false, why: 'busy', cur: rocketState.busy } : { ok: true, cur }),
    rocketCurrent: () => rocketState.current, rocketLastAt: () => rocketState.lastAt || 0,
    rocketTimeSubject: (s) => { rocketState.subjects.push(s); rocketState.timeSubject = s; }, rocketTimeNow: () => rocketState.timeSubject,
    playRocket: (o) => { rocketState.played.push(o); return new Promise((res) => { rocketState.release = res; }); },
    wordQuiz: () => () => Promise.resolve({ correct: true, skipped: false, interrupted: false }),
    wordQuestion: () => (rocketState.words ? { word: 'a', meaning: 'b', choices: ['b', 'c', 'd'] } : null),
    isRocketOpen: () => false, rocketTimeStatus: () => null,
    pickOpponent: (list, caught) => list.find((m) => !caught[m.id]) || null, eligibleMine: (ids, partner, tired) => ids.filter((id) => id !== partner && !(tired && tired(id))),
    // 🔁 다 잡았으면 이미 잡은 것과 다시 대결 (v434 — 진짜 pickFoe는 battle434 시험이 본다)
    pickFoe: (list, caught) => list.find((m) => !caught[m.id]) || ((m) => (m ? { ...m, rematch: true } : null))(list.find((m) => caught[m.id] > 0)),
    winLine: realWinLine, lossCounts: realLossCounts, rematchLoseLine: realRematchLoseLine,
    getProfileSnapshot: () => ({ caught: battleState.caught }), lossesOf: () => 0,
    // 🧬 레벨업·진화 (2026-09-25): 배틀 후보는 **보유**(도감 누적 − 진화로 내보낸 수)로 고른다
    haveCount: (id) => battleState.caught[id] || 0, monLv: (id) => battleState.lv[id] || 1, // 종마다 레벨 (v438 — 상대 레벨이 이걸 따른다)
    gainTeraShard: () => { battleState.shards = (battleState.shards || 0) + 1; return battleState.shards; }, TERA_SHARD_LINE: REAL_SHARD_LINE, // 💎 이기면 ◇ 하나 (테라 판)
    battleWin: (id) => { battleState.won.push(id); return { first: true }; }, battleLoss: (id) => { battleState.lost.push(id); return { losses: 1, lost: false }; },
    consumeItem: () => true, inventory: () => ({}), POTION: [], GOLDEN: { id: 'goldenball', emoji: '🌟', ko: '황금 몬스터볼', mult: 2, kind: 'ball' },
    STONE_ENGLISH: { id: 'stone_english', emoji: '🔶', ko: '영어스톤', subject: 'english', kind: 'stone' }, // 🧤 스톤 (2026-09-22)
    // 🏁 영상 끝까지 → 🔶 (2026-10-06) — 규칙(VIDEO_STONE·videoPct)은 실제 모듈, 받기는 트랜잭션 흉내(영상마다 한 번)
    VIDEO_STONE, VIDEO_STEPS, SPEAK_STONE, videoPct, videoState, SPEAK_COMBO, speakState,
    // 🎤 받을 몫·받기는 실제 셈(videoOwed)으로 — 받은 기록은 videoState.got (v263 눈금)
    videoStoneOwed: (v) => { const o = videoOwed(v, videoState.got); return o.stones > 0 || o.coins > 0; },
    videoTier, // 🎤 막대에서 🔶이 안 나오는 눈금 숨기기 (Codex 74차 #6)
    // 🔶 따라 말하기 받기 — 실제처럼 문턱·하루 상한을 다시 보고, 받으면 가방(itemLog)과 받은 수를 같이 (Codex 74차 #4 — addItem을 따로 부르지 않는다)
    async receiveSpeakStone(date, every, max) {
      speakState.recv.push(date);
      if (speakState.stoneFail) return { ok: false, why: 'save' };
      if (speakState.stones >= max || Math.floor(speakState.first / every) <= speakState.stones) return { ok: false, why: 'none', daily: { date, speakStones: speakState.stones } };
      speakState.stones++;
      itemLog.push('stone_english');
      return { ok: true, daily: { date, speakStones: speakState.stones } };
    },
    async receiveVideoStones(list) {
      videoState.calls.push(list.map((v) => ({ ...v })));
      if (videoState.fail) return { ok: false, why: 'save', ids: [], coins: 0 };
      if (videoState.race) return { ok: false, why: 'done', ids: [], coins: 0 }; // 다른 창이 먼저 받았다 — 이 창의 메모리 프로필은 아직 모른다
      let stones = 0;
      let coins = 0;
      const ids = [];
      for (const v of list) {
        const o = videoOwed(v, videoState.got);
        if (!o.stones && !o.coins) continue;
        for (const k of o.keys) videoState.got[k] = 1;
        stones += o.stones; coins += o.coins; ids.push(v.id);
      }
      return ids.length ? { ok: true, ids, items: { stone_english: stones }, coins } : { ok: false, why: 'done', ids: [], coins: 0 };
    },
    // 🔁 복습 스텁: 열린 복습은 reviewCalls에 기록, 규칙(pickReviews 등)은 실제 모듈을 씀
    reviewCalls, reviewState,
    initReview() {}, abortReview() {}, isReviewOpen: () => false, openReview(o) { reviewCalls.push(o); },
    // 🔤 단어 이어 주기 스텁: 열린 판은 matchCalls에 기록 (규칙 pickMatchRound·보상은 실제 모듈)
    matchCalls, matchState,
    initMatch() {}, closeMatch() {}, openMatch(o) { matchCalls.push(o); },
    // 📝 문법 쪽지 스텁 (v349) — 규칙(noteDue·NOTE)은 진짜, 창은 grammarCalls에 기록
    grammarCalls, grammarState, noteDue: realNoteDue, GRAMMAR_NOTE: REAL_NOTE,
    loadGrammar: async () => { grammarState.loads++; return grammarState.load; },
    prepareNote: (now, src) => { grammarState.src = src; return grammarState.note === undefined ? { u: { id: 'G1', title: 't', qs: [] }, id: 'G1', from: 0, concept: true, deal: [{ i: 0, kind: 'pick', opts: [0] }], rolls: [0.5, 0.5] } : grammarState.note; },
    // 🎬 영상 문장 문제 (v350): videoList = 받아 둔 원고 · stats·items = 이 기기의 문장 기록·영상 · syncs = 받기를 부른 수 · statReads = 기록을 읽은 수
    syncVideoQs: async () => { grammarState.syncs = (grammarState.syncs || 0) + 1; return 0; },
    videoList: () => grammarState.videoList || [],
    getAllSentenceStats: async () => { grammarState.statReads = (grammarState.statReads || 0) + 1; if (grammarState.statWait) await grammarState.statWait; if (grammarState.statFail) throw new Error('기록 못 읽음 (시험)'); return grammarState.stats || []; },
    normSay: realNormSay,
    listItems: async () => grammarState.items || [],
    sentenceKey: (id, start) => `${id}|${Math.round(start * 10)}`,
    openGrammarNote(note, opts) { if (grammarState.throwOpen) throw new Error('그리다 깨짐 (시험)'); if (!note) return false; grammarCalls.push({ note, ...opts }); return true; },
    closeGrammarNote() { grammarState.closed++; },
    // 📝 영상 시험 창 스텁 (v430) — 열린 창은 enTestCalls에 { title, hooks } · enTestState.open = 열 수 있나 · closed = closeEnTest 부른 수
    // 🎬 감상문 창 스텁 (v485) — 열린 창은 filmCalls · 규칙은 진짜
    filmCalls, filmState, filmOpen: realFilm.filmOpen, filmRecFor: realFilm.filmRecFor, filmLines: realFilm.filmLines, filmWords: realFilm.filmWords, wroteOn: realFilm.wroteOn,
    filmMap: () => filmState.map, filmDraft: async (a) => { filmState.drafts.push(a); return { ok: true }; }, filmFinish: async (a) => { filmState.writes.push(['finish', a]); return filmState.finish; },
    applyDailyDelta: async (day, d) => { filmState.writes.push(['daily', day, d]); return { date: day }; },
    openFilm(o) { filmCalls.push(o); return true; }, closeFilm() { filmState.closed++; },
    enTestCalls, enTestState,
    openEnTest(title, hooks) { if (!enTestState.open) return false; enTestCalls.push({ title, hooks }); return true; },
    closeEnTest() { enTestState.closed++; },
    // 🔤 철자 쪽지 스텁 (v356) — 자리 규칙(spellReady·spellSlot·grammarCount·wordsToday)은 진짜, 창은 spellCalls에 기록
    spellCalls, spellState, spellReady: realSpellReady, spellSlot: realSpellSlot, grammarCount: realGrammarCount, wordsToday: realWordsToday,
    syncSpellRows: async () => { spellState.syncs++; return spellState.rows.length; },
    spellRowsNow: () => spellState.rows,
    spellMap: () => spellState.states,
    spellDayMap: () => spellState.days,
    spellSeenMap: () => spellState.seen || {}, // 🔤 마지막으로 풀 때 본 틀린 수 (Codex 161차 #3)
    spellWordsNow: (now = Date.now()) => ({ rows: spellState.rows, words: realPickSpell(spellState.rows, spellState.states, now, spellState.seen || {}) }),
    openSpellNote(words, rows, opts) { if (spellState.throwOpen) throw new Error('그리다 깨짐 (시험)'); if (!words || !words.length) return false; spellCalls.push({ words, rows, ...opts }); return true; },
    closeSpellNote() { spellState.closed++; },
    pickMatchRound, shuffleMons, matchXp, matchCoins,
    async markVocabMatched(words) {
      const fresh = words.filter((w) => !matchState.marked.includes(w));
      matchState.marked.push(...fresh);
      return matchState.claimed ? 0 : fresh.length; // claimed=true면 다른 창이 먼저 가져간 상황
    },
    async ensureAnims() { return []; }, async loadAnims() { return 0; }, animUrl: () => null, refreshStage() {},
    // ✍️ 에세이 스텁: 열린 에세이는 essayCalls에 기록, 규칙(pickPrompts·correct)은 실제 모듈을 씀
    essayCalls,
    initEssay() {}, abortEssay() {}, openEssay(o) { essayCalls.push(o); },
    pickEssayPrompts, essayReadSeconds, ESSAY_MINUTES: 30, ESSAY_COUNT: 3, ESSAY_REWARD, ESSAY_FINISH,
    // ⭐ 변신(메가·거다이맥스) 스텁 — 규칙은 실제 모듈, 상태는 formState로 조작
    formState,
    formsOf: (id) => formState.forms[id] || null,
    formUrl: (id, kind) => `url:${id}:${kind}`,
    hasKeystone: () => formState.keystone, hasMegaStone: (id) => !!formState.mega[id], hasGmax: (id) => !!formState.gmax[id],
    // 🟢 v352 — 메가 판정은 xp.megaReady 한 곳(변신 표 + 🔑 + 💠 · 지가르데는 셀 100) · 배틀의 지가르데 칸 · 끝 화면 셀
    megaReady: (id) => !!((formState.forms[id] || {}).mega && formState.keystone && formState.mega[id]), zygBattle: () => null, addCell: () => null,
    coachPick: realCoachPick, listEssays: async () => [], markEssayRead: async () => true, // 👨‍👩‍👦 아빠 교정 차례는 진짜 (v381)
    dayTopics: realDayTopics, // 💡 오늘의 글감 셋은 진짜 (v388)
    // ✍️ v318 — 내 에세이 🎤 기록 · 고친 문장 🎤 통과 → 🔶 (기록은 essayState.said · 받기는 essayState.sayKeys — 하루 2개 · 문장마다 한 번)
    syncCoachFixes: async () => 0, ESSAY_SAY_STONE: { maxPerDay: 2 },
    STOCK_CAP: 40, stockCapOf: (v) => ([10, 20, 30, 40, 50].includes(Number(v)) ? Number(v) : 40), // 🏦 증권시장 설정 (v319 · 기본 40%는 v351)
    FISH_DAY_MIN: 20, fishMinOf: (v) => ([10, 15, 20, 30, 40, 60].includes(Number(v)) ? Number(v) : 20), // 🎣 학습 낚시터 하루 분 (v366)
    async markEssaySaid(id, date, how) { (essayState.said ||= []).push({ id, date, how }); return true; },
    async receiveEssaySayStone(date, key, max, entry) {
      (essayState.sayEntries ||= []).push(entry);
      if (essayState.sayFail) return { ok: false, why: 'save' }; // 저장 실패 흉내 (Codex 124차 #2)
      const keys = (essayState.sayKeys ||= []);
      if (keys.includes(key) || keys.length >= max) return { ok: false, why: 'none', daily: { date, essaySayStones: keys.length } };
      keys.push(key);
      itemLog.push('stone_english');
      return { ok: true, daily: { date, essaySayStones: keys.length } };
    },
    pickReviews, pickWordReviews, quizChoices, reviewSummary, wordSummary, isWordDue, roundReward, reviewStones, reviewSchedule, reviewable, makeDictation, VOCAB_KNOWN, REAL_VOCAB, pickFavExtra, FAV_ICON,
    REVIEW_GRADUATED, MAX_WORD_ITEMS, REVIEW_REWARD: REWARD, DEFAULT_COUNT: 5, REVIEW_COUNT: 5,
    listVocabViews: async () => vocabViewsStub, updateVocabReview: async (w, updater) => { const cur = vocabViewsStub.find((x) => x.word === w) || { word: w }; const next = { ...cur, ...updater(cur) }; vocabReviewLog.push(next); return next; },
    // sfx.js 스텁
    sfx: { whoosh() {}, hit() {}, tick() {}, success() {}, fail() {}, levelUp() {}, ding() {}, wrong() {} }, unlock() {}, setSfxEnabled() {}, setVibrateEnabled() {}, setBgmEnabled() {}, setGameBgmEnabled() {},
    // 🎯 말하기 단어별 결과: 실제 모듈을 그대로 씀
    wordResults,
  });
  vm.runInContext(src, ctx);
  vm.runInContext('initPlayer({ showView() {} }); state.open = true; state.repeatIdx = 0; settings.speakCheck = false; settings.puzzleEvery = 0; settings.grammarNote = false; // 테스트 기준: 반복 끔, 말하기 확인 끔, 퍼즐 끔, 📝 쪽지 끔(쪽지 시험이 켠다)', ctx);
  return { ctx, video, els, videoState, speakState, essayCalls, essayState, mushroomState, formState, puzzleCalls, xpLog, catchCalls, coinLog, itemLog, hpLog, hpState, battleCalls, battleState, rocketState, reviewCalls, reviewState, matchCalls, matchState, grammarCalls, grammarState, spellCalls, spellState, enTestCalls, enTestState, missedLog, vocabViewsStub, vocabReviewLog, run: (code) => vm.runInContext(code, ctx) };
}

test('#2 앞으로 크게 탐색하면 반복을 소비하지 않고 해당 문장으로 동기화', () => {
  const { run, video } = loadPlayer();
  run('state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""},{start:20,end:22,en:"c",ko:""}]; state.idx = 0; state.repeatIdx = 1; state.repeatCount = 0;');
  video.paused = false;
  video.currentTime = 21;
  run('onTick()');
  assert.equal(run('state.idx'), 2);
  assert.equal(run('state.repeatCount'), 0);
  assert.equal(video.currentTime, 21);
});

test('#2 seeking 중에는 문장 끝 판정을 하지 않음', () => {
  const { run, video } = loadPlayer();
  run('state.cues = [{start:0,end:2,en:"a",ko:""},{start:2,end:4,en:"b",ko:""}]; state.idx = 0;');
  video.paused = false;
  video.currentTime = 1.999;
  run('state.seeking = true; onTick()');
  assert.equal(run('state.idx'), 0);
  run('state.seeking = false; onTick()');
  assert.equal(run('state.idx'), 1);
});

test('#7 goTo(play:false)는 재생 중인 영상을 멈춤', () => {
  const { run, video } = loadPlayer();
  run('state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = 0;');
  video.paused = false;
  run('goTo(1, { play: false })');
  assert.equal(video.paused, true);
  assert.equal(video.currentTime, 10);
});

test('#3 반복 중 영상이 끝나면(ended) 처음으로 되감고 다시 재생', () => {
  const { run, video } = loadPlayer();
  run('state.cues = [{start:98,end:100,en:"last",ko:""}]; state.idx = 0; state.repeatIdx = 1; state.repeatCount = 0;');
  video.paused = true; video.ended = true; video.currentTime = 100;
  run('onVideoEnded()');
  assert.equal(run('state.repeatCount'), 1);
  assert.equal(video.currentTime, 98);
  assert.equal(video.paused, false, '다시 재생됨');
});

test('#3 마지막 문장 섀도잉: rAF와 ended가 겹쳐도 대기 타이머는 하나', () => {
  const { run, video, els } = loadPlayer();
  run('state.cues = [{start:98,end:100,en:"last",ko:""}]; state.idx = 0; state.shadow = true;');
  video.paused = false; video.currentTime = 99.99;
  run('onTick()');                 // rAF 경로: 문장 끝 → 섀도잉 대기 시작
  const t1 = run('state.shadowTimer');
  assert.ok(t1, '타이머 생성');
  video.ended = true;
  run('onVideoEnded()');           // ended 경로: 중복 호출
  assert.equal(run('state.shadowTimer'), t1, '같은 타이머 유지');
  assert.equal(els['shadow-overlay'].hidden, false);
  run('cancelShadowWait()');
});

test('#1 화면이 숨겨지면 재생·섀도잉 대기를 멈추고 즉시 저장', async () => {
  const { run, video, ctx } = loadPlayer();
  let saved = null;
  ctx.updateItem = async (id, patch) => { saved = patch; return null; };
  run('state.item = { id: "x" }; state.cues = [{start:0,end:2,en:"a",ko:""},{start:2,end:4,en:"b",ko:""}]; state.idx = 1; state.shadow = true;');
  video.paused = false;
  run('startShadowWait(state.cues[1])');
  assert.ok(run('state.shadowTimer'));
  ctx.document.hidden = true;
  run('onVisibilityChange()');
  assert.equal(run('state.shadowTimer'), null, '섀도잉 대기 취소');
  assert.equal(video.paused, true, '영상 정지');
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(saved && saved.lastCue, 1, '즉시 저장'); // vm 객체라 deepEqual 대신 필드 비교
});

// ── 듣기 먼저 모드 ──

test('듣기 먼저: 3번 들을 때까지 영어 숨기고 반복, 3번째 끝나면 공개 + 멈춤', () => {
  const { run, video, els } = loadPlayer();
  run('settings.listenFirst = 3; state.cues = [{start:0,end:2,en:"a",ko:"가"},{start:10,end:12,en:"b",ko:"나"}]; state.idx = -1;');
  run('goTo(0)');
  assert.equal(run('state.enRevealed'), false);
  assert.equal(els['sub-en'].hidden, true, '영어 숨김');
  assert.equal(els['sub-ko'].hidden, false, '한글 표시');
  assert.equal(els['btn-toggle-en'].textContent, '👂 0/3');
  for (let n = 1; n <= 2; n++) {
    video.currentTime = 2; run('onCueEnd()');
    assert.equal(run('state.listenCount'), n);
    assert.equal(video.currentTime, 0, '처음으로 되감기');
    assert.equal(video.paused, false, '계속 재생');
    assert.equal(run('state.enRevealed'), false);
  }
  video.currentTime = 2; run('onCueEnd()');
  assert.equal(run('state.enRevealed'), true, '3번째 끝 → 공개');
  assert.equal(els['sub-en'].hidden, false, '영어 표시');
  assert.equal(video.paused, true, '멈춤');
  assert.equal(run('state.idx'), 0, '다음 문장으로 넘어가지 않음');
  assert.equal(els['btn-toggle-en'].textContent, 'EN');
});

test('듣기 먼저: 공개 전 EN 버튼은 열리지 않음, 다음 문장으로 가면 다시 숨김', () => {
  const { run, els } = loadPlayer();
  run('settings.listenFirst = 2; state.cues = [{start:0,end:2,en:"a",ko:"가"},{start:10,end:12,en:"b",ko:"나"}]; state.idx = -1;');
  run('goTo(0)');
  run('toggleSub("en")');
  assert.equal(els['sub-en'].hidden, true, '공개 전엔 토글 무시');
  run('state.enRevealed = true; applySubVisibility();');
  assert.equal(els['sub-en'].hidden, false);
  run('goTo(1)');
  assert.equal(run('state.enRevealed'), false, '새 문장 → 다시 숨김');
  assert.equal(run('state.listenCount'), 0);
});

test('듣기 먼저 + 섀도잉: 공개 시점에 따라 말하기 대기로 이어짐', () => {
  const { run, video } = loadPlayer();
  run('settings.listenFirst = 1; state.shadow = true; state.cues = [{start:0,end:2,en:"a",ko:"가"}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  assert.equal(run('state.enRevealed'), true);
  assert.ok(run('state.shadowTimer'), '섀도잉 대기 시작');
  run('cancelShadowWait()');
});

test('듣기 먼저 끔(0): 기존 동작 그대로 (영어 바로 표시)', () => {
  const { run, els } = loadPlayer();
  run('settings.listenFirst = 0; state.cues = [{start:0,end:2,en:"a",ko:"가"}]; state.idx = -1;');
  run('goTo(0)');
  assert.equal(run('state.enRevealed'), true);
  assert.equal(els['sub-en'].hidden, false);
});

// ── 반복 ∞ 기본값 + 섀도잉 순환 ──

test('반복 기본값은 ∞ (localStorage에 저장된 선택이 없을 때)', () => {
  const { run } = loadPlayer();
  run('state.repeatIdx = 3;'); // loadPlayer가 테스트용으로 0으로 바꾸므로 원래 초기값을 확인
  assert.equal(run('REPEATS[3]'), Infinity);
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  assert.match(src, /repeatIdx: 3,/, '초기 state.repeatIdx = 3 (∞)');
});

test('반복 ∞ + 섀도잉: 재생 → 따라 말하기 → 같은 문장 다시 (다음으로 안 넘어감)', () => {
  const { run, video } = loadPlayer();
  run('settings.listenFirst = 0; state.repeatIdx = 3; state.shadow = true; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  assert.ok(run('state.shadowTimer'), '따라 말하기 대기');
  assert.equal(run('state.shadowNext'), 'repeat');
  run('skipShadowWait()');
  assert.equal(run('state.idx'), 0, '같은 문장 유지');
  assert.equal(run('state.repeatCount'), 1);
  assert.equal(video.currentTime, 0);
  assert.equal(video.paused, false, '다시 재생');
});

test('반복 끔 + 섀도잉: 따라 말하기 뒤 다음 문장', () => {
  const { run, video } = loadPlayer();
  run('settings.listenFirst = 0; state.repeatIdx = 0; state.shadow = true; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  assert.equal(run('state.shadowNext'), 'next');
  run('skipShadowWait()');
  assert.equal(run('state.idx'), 1);
});

test('반복 3회 + 섀도잉: 세 번 재생·따라 말하기 후 다음 문장', () => {
  const { run, video } = loadPlayer();
  run('settings.listenFirst = 0; state.repeatIdx = 1; state.shadow = true; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  for (let n = 1; n <= 3; n++) {
    video.currentTime = 2; run('onCueEnd()');
    assert.ok(run('state.shadowTimer'), `${n}번째 재생 뒤 따라 말하기`);
    run('skipShadowWait()');
    if (n < 3) assert.equal(run('state.idx'), 0, `${n}번째 뒤 같은 문장`);
  }
  assert.equal(run('state.idx'), 1, '3번째 뒤 다음 문장');
});

test('반복/속도/섀도잉 선택은 savePrefs로 저장', () => {
  const { run, ctx } = loadPlayer();
  let saved = null;
  ctx.localStorage.setItem = (k, v) => { if (k === 'shincoach.prefs') saved = JSON.parse(v); };
  run('cycleRepeat(); cycleSpeed(); toggleShadow();');
  assert.equal(saved.repeatIdx, 1);
  assert.equal(saved.speedIdx, 3);
  assert.equal(saved.shadow, true);
});

// ── 말하기 확인 (마이크) ──

function loadPlayerWithSpeak(resultQueue) {
  const p = loadPlayer();
  // runSpeakCheck 스텁: 호출될 때마다 큐에서 결과를 꺼내 resolve (테스트가 제어)
  p.ctx.runSpeakCheck = () => {
    let resolveFn;
    const promise = new Promise((r) => { resolveFn = r; });
    const handle = { promise, stop() { resolveFn(resultQueue.shift()); }, cancel() {} };
    return handle;
  };
  p.run('settings.speakCheck = true; settings.listenFirst = 0; state.micPrepared = true;');
  return p;
}
const tick = () => new Promise((r) => setTimeout(r, 0));

test('말하기 확인: 통과 전엔 다음 문장으로 못 감, 이전은 됨', () => {
  const { run, els } = loadPlayerWithSpeak([]);
  run('state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""},{start:20,end:22,en:"c",ko:""}]; state.idx = -1;');
  run('goTo(1)');            // 처음 열 때(idx -1)는 허용
  assert.equal(run('state.idx'), 1);
  run('goTo(2)');            // 아직 안 말했음 → 차단
  assert.equal(run('state.idx'), 1);
  assert.match(els['player-msg'].textContent, /따라 말해야/);
  run('goTo(0)');            // 뒤로는 허용
  assert.equal(run('state.idx'), 0);
});

// 2026-09-18 아버님: 실수로 지난 자막을 눌러 되돌아가면, 이미 따라 말한 문장을 **또** 해야
// 제자리로 올 수 있어서 아이가 스트레스를 받는다. 이미 끝낸 문장까지는 자유롭게 오갈 수 있어야 한다.
test('🔓 이미 끝낸 문장으로는 자유롭게 간다 (되돌아갔다가 제자리로)', () => {
  const { run, els, reviewState } = loadPlayerWithSpeak([]);
  // 0·1·2번 문장은 이미 끝냈고(영어 공개), 3번은 아직
  reviewState.stats = [{ start: 0, done: true }, { start: 10, done: true }, { start: 20, done: true }];
  run('state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""},{start:20,end:22,en:"c",ko:""},{start:30,end:32,en:"d",ko:""}]; state.idx = -1;');
  run('goTo(2)');
  assert.equal(run('state.idx'), 2);
  run('goTo(0)');                        // 실수로 지난 자막 터치
  assert.equal(run('state.idx'), 0);
  els['player-msg'].textContent = '';
  run('goTo(2)');                        // 제자리로 — 이미 한 곳이니 막히면 안 된다
  assert.equal(run('state.idx'), 2, '이미 끝낸 문장으로는 다시 갈 수 있어야 한다');
  assert.equal(els['player-msg'].textContent, '', '"따라 말해야" 안내가 뜨면 안 된다');
  run('goTo(3)');                        // 아직 안 한 문장은 그대로 막힌다
  assert.equal(run('state.idx'), 2);
  assert.match(els['player-msg'].textContent, /따라 말해야/);
});

// 미니언즈어("Bello! Poopaye!")·포켓몬 이름 외침("Gengar!")은 영어가 아니라
// 아무리 잘 따라 해도 "틀렸다"만 나온다 → 아예 안 시킨다
test('🗣 영어가 아닌 대사는 따라 말하라고 하지 않는다', () => {
  const { run } = loadPlayerWithSpeak([]);
  run('state.vocab = REAL_VOCAB;');
  assert.equal(run('speakableCue({ en: "I really want to go there today" })'), true, '보통 영어 문장');
  assert.equal(run('speakableCue({ en: "But thankfully Ed intervened," })'), true, '사전에 없어도 영어답게 생긴 말');
  assert.equal(run('speakableCue({ en: "James and Henry!" })'), true, '이름이 섞여도 영어');
  assert.equal(run('speakableCue({ en: "Bello! Poopaye!" })'), false, '미니언즈어');
  assert.equal(run('speakableCue({ en: "Eh, bup, bup, bup, bup." })'), false, '미니언즈어');
  assert.equal(run('speakableCue({ en: "Gengar!" })'), false, '포켓몬 이름 외침');
  assert.equal(run('speakableCue({ en: "♪ ♪" })'), false, '가사 없는 음악 표시');
});

test('🗣 단어장을 못 읽었으면 평소대로 시킨다 (기능이 조용히 꺼지지 않게)', () => {
  const { run } = loadPlayerWithSpeak([]);
  run('state.vocab = null;');
  assert.equal(run('speakableCue({ en: "Bello! Poopaye!" })'), true, '판단할 근거가 없으면 막지 않는다');
});

test('말하기 확인: 문장 끝 → 마이크 대기 → 통과하면 다음으로', async () => {
  const { run, video } = loadPlayerWithSpeak([{ passed: true, method: 'speech', transcript: 'a', score: { matched: 1, total: 1, ratio: 1 } }]);
  run('settings.rereadMode = "off"; settings.resultPause = 1; state.repeatIdx = 0; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  assert.ok(run('state.speakRun'), '말하기 확인 진행 중');
  assert.equal(video.paused, true);
  run('skipShadowWait()');   // 탭 → 판정
  await tick();
  assert.equal(run('state.speakPassed'), true);
  assert.equal(run('state.speakRun'), null);
  await new Promise((r) => setTimeout(r, 1500)); // 결과 표시 뒤 다음 문장
  assert.equal(run('state.idx'), 1);
});

test('말하기 확인: 미달이면 원문 다시 재생 후 재시도, 3번 미달 시 통과', async () => {
  const fail = { passed: false, method: 'energy', transcript: '', score: null };
  const { run, video } = loadPlayerWithSpeak([fail, fail, fail]);
  run('settings.rereadMode = "off"; settings.resultPause = 1; state.repeatIdx = 0; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  for (let n = 1; n <= 2; n++) {
    video.currentTime = 2; run('onCueEnd()');
    run('skipShadowWait()'); await tick();
    assert.equal(run('state.speakFails'), n);
    assert.equal(run('state.speakPassed'), false);
    await new Promise((r) => setTimeout(r, 1300)); // 원문 다시 재생 (결과를 보는 시간 뒤)
    assert.equal(video.currentTime, 0, `${n}번째 미달 → 처음부터 다시`);
    assert.equal(video.paused, false);
  }
  video.currentTime = 2; run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.equal(run('state.speakFails'), 3);
  assert.equal(run('state.speakPassed'), true, '3번 미달 → 통과');
});

test('말하기 확인: 마이크 못 쓰면 확인 없이 진행', async () => {
  const { run, video } = loadPlayerWithSpeak([{ passed: true, method: 'none', transcript: '', score: null }]);
  run('state.repeatIdx = 0; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.ok(run('state.speakUnavailableAt') > 0, '마이크를 못 쓴 시각을 적어 둔다');
  assert.equal(run('speakOff()'), true, '지금은 말하기 확인을 쉰다');
  assert.equal(run('state.idx'), 1, '바로 다음 문장');
});

// 2026-09-18 신고: "평소엔 잘 되다가 어느 순간부터 인식이 안 되고, 앱을 껐다 켜면 다시 된다"
// 원인: 마이크를 한 번 못 쓰면 speakUnavailable이 켜진 채 **꺼 주는 데가 없었다**.
// 다른 앱이 마이크를 잠깐 잡거나 화면이 꺼지던 참이었을 뿐인데 그 뒤로 말하기 확인이 영영 사라졌다.
test('🎤 마이크를 한 번 못 써도 잠시 뒤 스스로 다시 시도한다 (앱을 껐다 켜지 않아도)', async () => {
  const { run, video } = loadPlayerWithSpeak([{ passed: true, method: 'none', transcript: '', score: null }]);
  run('state.repeatIdx = 0; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.equal(run('speakOff()'), true);

  // 3분이 지난 것처럼 시각을 되돌린다
  run('state.speakUnavailableAt = Date.now() - (MIC_RETRY_MS + 1000);');
  assert.equal(run('speakOff()'), false, '시간이 지나면 다시 시도한다');
  assert.equal(run('state.speakUnavailableAt'), 0, '표시가 지워진다');
  assert.equal(run('state.micPrepared'), false, '마이크도 다시 준비한다');
});

test('🎤 영상을 새로 열면 마이크를 다시 시도한다', () => {
  const { run } = loadPlayerWithSpeak([]);
  run('state.speakUnavailableAt = Date.now();');
  assert.equal(run('speakOff()'), true);
  run('state.speakUnavailableAt = 0;'); // openPlayer가 하는 일 (같은 줄)
  assert.equal(run('speakOff()'), false);
});

// 인식이 마이크를 넘겨받느라 취소된 것('released')은 고장이 아니다 —
// 이걸로 기능을 꺼 버리면 화면이 꺼질 때마다 말하기 확인이 사라진다 (v75에서 생길 뻔한 구멍)
test('🎤 인식에 마이크를 넘긴 경우는 고장으로 치지 않는다', async () => {
  const { run, video } = loadPlayerWithSpeak([{ passed: true, method: 'none', transcript: '', score: null, micReason: 'released' }]);
  run('state.repeatIdx = 0; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.equal(run('state.speakUnavailableAt'), 0, '말하기 확인을 끄지 않는다');
  assert.equal(run('speakOff()'), false);
});

test('말하기 확인 + 반복 ∞: 통과 후엔 같은 문장 반복(섀도잉 대기 없이)', async () => {
  const { run, video } = loadPlayerWithSpeak([{ passed: true, method: 'energy', transcript: '', score: null }]);
  run('settings.resultPause = 1; state.repeatIdx = 3; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal(run('state.idx'), 0, '반복이라 같은 문장');
  assert.equal(run('state.repeatCount'), 1);
  video.currentTime = 2; run('onCueEnd()');
  assert.equal(run('state.speakRun'), null, '이미 통과 → 마이크 확인 안 함');
  assert.equal(video.currentTime, 0, '바로 반복');
});

// ── Codex 2차 리뷰 회귀 테스트 ──

test('#1 연속 재생으로 자동 이동해도 다음 문장은 말하기 확인·듣기 먼저가 다시 걸림', async () => {
  const { run, video } = loadPlayerWithSpeak([{ passed: true, method: 'energy', transcript: '', score: null }]);
  run('settings.resultPause = 1; settings.listenFirst = 0; state.repeatIdx = 0; state.shadow = false; state.cues = [{start:0,end:2,en:"a",ko:""},{start:2.5,end:4,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');       // 말하기 확인
  run('skipShadowWait()'); await tick();          // 통과
  assert.equal(run('state.speakPassed'), true);
  await new Promise((r) => setTimeout(r, 1500));  // 반복 끔 → 다음 문장으로 (afterShadowWait → goTo)
  assert.equal(run('state.idx'), 1);
  assert.equal(run('state.speakPassed'), false, '다음 문장은 아직 통과 전');
  // 통과 뒤 ∞ 반복 없이 연속 재생 경로(onCueEnd에서 idx++)로도 초기화되는지
  run('state.idx = 0; state.speakPassed = true; state.enRevealed = true; settings.listenFirst = 3; settings.speakCheck = true;');
  video.paused = false; video.currentTime = 2; run('onCueEnd()');
  assert.equal(run('state.idx'), 1, '연속 재생으로 다음 문장');
  assert.equal(run('state.speakPassed'), false, '연속 이동 뒤에도 말하기 확인 초기화');
  assert.equal(run('state.enRevealed'), false, '연속 이동 뒤에도 듣기 먼저(영어 숨김) 초기화');
  assert.equal(run('state.listenCount'), 0);
});

test('#9 듣기 먼저 + 반복 끔: 영어 공개 시점에 "한 문장"으로 기록됨', () => {
  const { run, video, ctx } = loadPlayer();
  let doneCalls = 0;
  ctx.track.done = () => { doneCalls++; };
  run('settings.listenFirst = 1; settings.speakCheck = false; state.repeatIdx = 0; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');   // 1번 듣고 공개
  assert.equal(run('state.enRevealed'), true);
  assert.equal(doneCalls, 1, '공개 시점에 done 기록');
});

// ───────────────────── 🧩 문장 퍼즐 ─────────────────────

const FIVE_CUES = 'state.cues = [{start:0,end:2,en:"a b c",ko:""},{start:10,end:12,en:"d e f",ko:""},{start:20,end:22,en:"g h i",ko:""},{start:30,end:32,en:"j k l",ko:""},{start:40,end:42,en:"m n o",ko:""}];';

test('퍼즐: N문장을 "하면" 앞으로 넘어갈 때 퍼즐이 먼저 열리고, 끝나면 그 이동을 이어감', () => {
  const { run, puzzleCalls } = loadPlayer();
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 2; state.idx = 1;');
  run('markDone(state.cues[0]); markDone(state.cues[1]); markDone(state.cues[1]);'); // 같은 문장 반복은 한 번만
  assert.equal(run('state.puzzlePool.length'), 2);
  run('state.characters = [{ id: 25, ko: "피카츄", url: "x" }, { id: 4, ko: "파이리", url: "y" }];');
  run('goTo(2)');
  assert.equal(puzzleCalls.length, 1, '퍼즐이 열림');
  assert.equal(puzzleCalls[0].cue.en, 'a b c', '모아둔 문장 중에서 출제');
  assert.equal(puzzleCalls[0].opts.must, 25, '🐸 잡기가 걸린 퍼즐은 단골(favoriteFor)을 must로 넘긴다 (v274)');
  assert.equal(JSON.stringify(puzzleCalls[0].opts.characters.map((c) => c.id)), '[25,4]', '같은 목록에서');
  assert.equal(run('state.idx'), 1, '아직 이동 안 함');
  assert.equal(run('state.puzzleCue && state.puzzleCue.en'), 'a b c');
  assert.equal(run('state.puzzlePool.length'), 0, '출제하면서 비움');
  puzzleCalls[0].opts.onClose({ solved: true, wrong: 0 });
  assert.equal(run('state.puzzleCue'), null);
  assert.equal(run('state.idx'), 2, '퍼즐 뒤 원래 이동');
  run('goTo(3)');
  assert.equal(puzzleCalls.length, 1, '다시 차기 전에는 안 열림');
});

test('🐸 단골(v274): 😴 쉬는 중이거나 🕳 울트라홀이 닫힌 울트라비스트면 퍼즐 목록에서 먼저 빠져 must도 없다 (Codex 83차 E)', () => {
  const open = (setup) => {
    const { run, puzzleCalls, hpState, ctx } = loadPlayer();
    run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 2; state.idx = 1;');
    run('markDone(state.cues[0]); markDone(state.cues[1]);');
    run('state.characters = [{ id: 25, ko: "피카츄", url: "x" }, { id: 4, ko: "파이리", url: "y" }];');
    setup({ run, hpState, ctx });
    run('goTo(2)');
    assert.equal(puzzleCalls.length, 1);
    return puzzleCalls[0].opts;
  };
  const tired = open(({ run, hpState }) => { run('settings.hp = true;'); hpState.partner = 4; hpState.hp[25] = 0; });
  assert.equal(JSON.stringify(tired.characters.map((c) => c.id)), '[4]', '😴 쉬는 중이면 목록에 없다');
  assert.equal(tired.must, null, '그래서 단골도 안 건다');
  const ub = open(({ ctx }) => { ctx.isUltraBeast = (id) => id === 25; });
  assert.equal(JSON.stringify(ub.characters.map((c) => c.id)), '[4]', '닫힌 홀의 울트라비스트는 목록에 없다');
  assert.equal(ub.must, null);
  const ok = open(() => {});
  assert.equal(ok.must, 25, '그 밖엔 단골');
});

test('퍼즐: 뒤로 가기·퍼즐 끔·낼 만한 문장 없음이면 열리지 않음', () => {
  const { run, puzzleCalls, ctx } = loadPlayer();
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 2; state.idx = 2;');
  run('markDone(state.cues[1]); markDone(state.cues[2]);');
  run('goTo(1)');
  assert.equal(puzzleCalls.length, 0, '뒤로 가기는 퍼즐 없음');
  assert.equal(run('state.idx'), 1);
  run('settings.puzzleEvery = 0; goTo(2)');
  assert.equal(puzzleCalls.length, 0, '설정 끔');
  assert.equal(run('state.idx'), 2);
  // 낼 만한 문장이 없으면(pickPuzzle → null) 바로 이동
  ctx.pickPuzzle = () => null;
  run('settings.puzzleEvery = 1; state.puzzlePool = [state.cues[2]]; goTo(3)');
  assert.equal(puzzleCalls.length, 0);
  assert.equal(run('state.idx'), 3, '퍼즐 없이 바로 이동');
  assert.equal(run('state.puzzlePool.length'), 0, '모아둔 건 비움');
});

test('퍼즐: 연속 재생 자동 이동 직전에도 퍼즐이 열리고 영상은 멈춤', () => {
  const { run, video, puzzleCalls } = loadPlayer();
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 2; state.repeatIdx = 0; state.shadow = false; state.idx = 1; state.enRevealed = true;');
  run('markDone(state.cues[0]);');
  video.paused = false; video.currentTime = 12;
  run('onTick()'); // 문장 1 끝 → markDone → 2개 참 → 퍼즐
  assert.equal(puzzleCalls.length, 1);
  assert.equal(video.paused, true, '퍼즐 동안 영상 멈춤');
  assert.equal(run('state.idx'), 1);
  puzzleCalls[0].opts.onClose({ solved: false, wrong: 3 });
  assert.equal(run('state.idx'), 2, '퍼즐 뒤 다음 문장');
});

test('퍼즐: 열려 있는 동안 다시 듣기 구간이 끝나면 멈추고, 문장 상태는 그대로', () => {
  const { run, video, puzzleCalls } = loadPlayer();
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 1; state.idx = 3;');
  run('markDone(state.cues[3]); goTo(4)');
  assert.equal(puzzleCalls.length, 1);
  let ended = 0;
  puzzleCalls[0].opts.onPlay(() => { ended++; }); // 🔊 다시 듣기 → 문장 3(30~32초) 재생, 끝나면 콜백
  assert.equal(video.currentTime, 30);
  assert.equal(run('state.puzzlePlaying'), true);
  video.currentTime = 31; run('onTick()');
  assert.equal(run('state.idx'), 3, '탐색해도 현재 문장 유지');
  assert.equal(ended, 0);
  video.currentTime = 32; run('onTick()');
  assert.equal(video.paused, true, '구간 끝에서 멈춤');
  assert.equal(run('state.puzzlePlaying'), false);
  assert.equal(ended, 1, '끝나면 콜백 한 번');
  video.currentTime = 32; run('onTick()');
  assert.equal(ended, 1, '멈춘 뒤에는 다시 부르지 않음');
  video.currentTime = 0; run('syncToTime()');
  assert.equal(run('state.idx'), 3, '퍼즐 중에는 시간 동기화 안 함');
  puzzleCalls[0].opts.onClose({ solved: true, wrong: 1 });
  assert.equal(run('state.idx'), 4);
});

test('퍼즐: ⚙ "지금 퍼즐 해보기"는 현재 문장으로 바로 열고, 기록·모아둔 문장은 건드리지 않음', () => {
  const { run, puzzleCalls, ctx } = loadPlayer();
  let recorded = 0;
  ctx.track.puzzle = () => { recorded++; };
  run(FIVE_CUES + ' settings.puzzleEvery = 10; state.idx = 2; state.puzzlePool = [state.cues[0]];');
  run('state.characters = [{ id: 25, ko: "피카츄", url: "x" }, { id: 4, ko: "파이리", url: "y" }];');
  run('startPuzzleNow()');
  assert.equal(puzzleCalls.length, 1);
  assert.equal(puzzleCalls[0].opts.must, null, '🐸 연습 퍼즐(잡기 없음)엔 단골을 걸지 않는다 (v274)');
  assert.equal(puzzleCalls[0].cue.en, 'g h i', '현재 문장');
  assert.equal(run('state.puzzlePool.length'), 1, '모아둔 문장 유지');
  puzzleCalls[0].opts.onClose({ solved: true, wrong: 0 });
  assert.equal(recorded, 0, '테스트 퍼즐은 기록 안 함');
  assert.equal(run('state.idx'), 2, '문장 이동 없음');
  assert.equal(run('state.puzzleCue'), null);
});

test('영어 숨김 단계: 처음 전부 숨김 → 1번 못 하면 절반(홀수 번째 단어) → 2번 못 하면 전부 보임', () => {
  const { run, els, ctx } = loadPlayerWithSpeak([]);
  ctx.wordTimings = () => [{ word: 'I', start: 0 }, { word: 'am', start: 0.5 }, { word: 'a', start: 1 }, { word: 'toy.', start: 1.5 }];
  run('settings.hideEnWhileSpeaking = true; state.cues = [{start:0,end:2,en:"I am a toy.",ko:""}]; state.idx = -1; goTo(0)');
  const masked = () => run('state.wordSpans.map((s) => s.classList.contains("masked") ? 1 : 0).join("")');
  run('startShadowWait(state.cues[0])');
  assert.equal(run('state.speakHideEn'), 'full');
  assert.equal(els['sub-en'].classList.contains('speak-hide'), true);
  assert.equal(els['script-list'].classList.contains('speak-hide'), true, '목록도 가림');
  run('cancelShadowWait(); state.speakFails = 1; startShadowWait(state.cues[0])');
  assert.equal(run('state.speakHideEn'), 'partial');
  assert.equal(els['sub-en'].classList.contains('speak-hide'), false);
  assert.equal(els['sub-en'].classList.contains('speak-hide-partial'), true);
  assert.equal(masked(), '0101', '홀수 번째 단어만 빈칸');
  assert.equal(els['script-list'].classList.contains('speak-hide'), true, '절반 힌트 때도 목록은 가림');
  run('cancelShadowWait(); state.speakFails = 2; startShadowWait(state.cues[0])');
  assert.equal(run('state.speakHideEn'), 'none');
  assert.equal(masked(), '0000');
  assert.equal(els['script-list'].classList.contains('speak-hide'), false);
  run('cancelShadowWait()');
  // 설정이 꺼져 있으면 처음부터 보임
  run('settings.hideEnWhileSpeaking = false; state.speakFails = 0; startShadowWait(state.cues[0])');
  assert.equal(run('state.speakHideEn'), 'none');
  run('cancelShadowWait()');
});

// ───────────────────── ⚡ 경험치 · 🎯 잡기 ─────────────────────

test('XP: 오늘 처음 완료한 문장 +2, 퍼즐 정답 → +XP → 잡기 화면 → 끝나면 이동', () => {
  const { run, puzzleCalls, catchCalls, xpLog, ctx } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 1; state.idx = 0;');
  run('markDone(state.cues[0]); markDone(state.cues[0]);');
  assert.deepEqual(xpLog, [2], '같은 문장은 하루 한 번만 XP');
  run('goTo(1)');
  assert.equal(puzzleCalls.length, 1);
  puzzleCalls[0].opts.onClose({ solved: true, wrong: 0, characters: [{ id: 25, ko: '피카츄', url: 'x' }] });
  assert.deepEqual(xpLog, [2, 30]);
  assert.equal(catchCalls.length, 1, '정답이면 잡기 화면');
  assert.equal(catchCalls[0].candidates[0].id, 25);
  assert.equal(catchCalls[0].xpGain, 30);
  assert.equal(run('state.idx'), 0, '잡기 끝날 때까지 이동 안 함');
  assert.equal(run('state.catchOpen'), true);
  catchCalls[0].onDone();
  assert.equal(run('state.idx'), 1);
  assert.equal(run('state.catchOpen'), false);
  // 정답 공개(3번 틀림)면 +3, 잡기 없음
  run('markDone(state.cues[1]); goTo(2)');
  puzzleCalls[1].opts.onClose({ solved: false, wrong: 3, characters: [{ id: 1, ko: '이상해씨', url: 'x' }] });
  assert.equal(xpLog[xpLog.length - 1], 3);
  assert.equal(catchCalls.length, 1);
  assert.equal(run('state.idx'), 2);
  // 캐릭터를 안 받았으면(빈 목록) 잡기 없이 이동
  run('markDone(state.cues[2]); goTo(3)');
  puzzleCalls[2].opts.onClose({ solved: true, wrong: 1, characters: [] });
  assert.equal(xpLog[xpLog.length - 1], 20);
  assert.equal(catchCalls.length, 1);
  assert.equal(run('state.idx'), 3);
});

test('XP: 말하기 통과 +3, ⭐면 +5', async () => {
  const { run, video, xpLog } = loadPlayerWithSpeak([
    { passed: true, method: 'speech', transcript: 'a', score: { matched: 1, total: 1, ratio: 1 } },
    { passed: true, method: 'energy', transcript: '', score: null },
  ]);
  run('state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1; goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.ok(xpLog.includes(5), '⭐ 통과 +5');
  run('cancelShadowWait(); goTo(1, { force: true })');
  video.currentTime = 12; run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.ok(xpLog.includes(3), '통과 +3');
});

test('🔥 스트릭·오늘 목표: 5번째 문장에 스트릭 보너스, 목표 달성에 +30', async () => {
  const { run, xpLog, ctx } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  run('settings.dailyGoal = 7; state.streakBase = 2; state.streakToday = false; state.streakDate = "2026-09-14"; state.cues = Array.from({length: 8}, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a b c", ko: "" })); state.idx = 0;');
  for (let i = 0; i < 4; i++) run(`markDone(state.cues[${i}])`);
  assert.deepEqual(xpLog, [2, 2, 2, 2], '4문장까지는 문장 XP만');
  run('markDone(state.cues[4])');
  assert.deepEqual(xpLog.slice(4), [2, 20], '5번째 문장: 3일 연속(2+1) 보너스 20');
  assert.equal(run('state.streakToday'), true);
  run('markDone(state.cues[4]); markDone(state.cues[5])');
  assert.equal(xpLog.length, 7, '같은 문장 반복은 XP 없음, 보너스는 한 번만');
  let rewarded = false;
  ctx.track.goalRewarded = () => rewarded;
  ctx.track.markGoalRewarded = async () => { if (rewarded) return false; rewarded = true; return true; };
  run('markDone(state.cues[6])');
  await tick(); // 목표 보너스는 "하루 한 번"을 DB에서 선점한 뒤에 지급된다
  assert.deepEqual(xpLog.slice(7), [2, 30], '7번째 = 오늘 목표 달성 +30');
  // 목표를 올려도(7→8) 같은 날엔 다시 안 줌
  run('settings.dailyGoal = 8; markDone(state.cues[7])');
  await tick();
  assert.deepEqual(xpLog.slice(9), [2], '목표 보너스는 하루 한 번');
});

test('💰 코인: 문장 +1, 스트릭 5×일, 목표 +10, 퍼즐 5/3/2(정답 공개 0) → 잡기 화면에 coinGain, 레벨업엔 🎁 아이템', async () => {
  const { run, coinLog, itemLog, puzzleCalls, catchCalls, ctx, els } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  let rewarded = false;
  ctx.track.goalRewarded = () => rewarded;
  ctx.track.markGoalRewarded = async () => { if (rewarded) return false; rewarded = true; return true; };
  run('settings.dailyGoal = 6; settings.puzzleEvery = 1; settings.listenFirst = 0; state.streakBase = 1; state.streakToday = false; state.streakDate = "2026-09-14"; state.cues = Array.from({length: 8}, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a b c", ko: "" })); state.idx = 0;');
  for (let i = 0; i < 6; i++) run(`markDone(state.cues[${i}])`);
  await tick(); // 목표 보너스는 선점 뒤에 지급
  assert.deepEqual(coinLog, [1, 1, 1, 1, 1, 10, 1, 10], '5번째 문장에 2일 연속 스트릭 💰10, 6번째에 목표 💰10');
  assert.equal(els['coin-chip'].textContent, '💰 26', '칩에 잔액');
  run('goTo(1)');
  puzzleCalls[0].opts.onClose({ solved: true, wrong: 1, characters: [{ id: 25, ko: '피카츄', url: 'x', look: { gear: null, dye: null } }] });
  assert.equal(coinLog[coinLog.length - 1], 3, '한 번 틀리고 맞춤 💰3');
  assert.equal(catchCalls[0].coinGain, 3);
  catchCalls[0].onDone();
  run('markDone(state.cues[6]); goTo(2)');
  puzzleCalls[1].opts.onClose({ solved: false, wrong: 3, characters: [] });
  assert.equal(coinLog.length, 10, '정답 공개는 코인 없음(0은 기록 안 함)');
  // 레벨업 → 🎁 선물 상자로 아이템 하나
  ctx.gainXp = (n) => ({ gained: n, leveledUp: true, from: 1, to: 2, info: { level: 2, into: 0, need: 140 } });
  run('awardXp(100)');
  assert.deepEqual(itemLog, ['cap']);
  // 퍼즐·잡기에 넘기는 캐릭터에는 꾸밈 상태(look)가 붙음
  run('state.characters = [{ id: 25, ko: "피카츄", url: "x" }]');
  const c = run('unlockedCharacters()[0]');
  assert.equal(c.id, 25);
  assert.equal(c.look.gear, null);
  assert.equal(c.look.dye, null);
});

test('👨‍👩‍👦 부모 모드: 반복·듣기 먼저·말하기 확인·퍼즐 없이 이어서 재생, 기록·XP 없음, 마지막이면 멈춤', () => {
  const { run, video, els, xpLog, coinLog, puzzleCalls, ctx } = loadPlayer();
  const plays = []; const dones = [];
  ctx.track.play = (c) => plays.push(c.start);
  ctx.track.done = (c) => dones.push(c.start);
  run(FIVE_CUES + ' settings.listenFirst = 3; settings.speakCheck = true; settings.puzzleEvery = 1; state.repeatIdx = 3; state.shadow = true; state.idx = -1;');
  run('setParentMode(true)');
  assert.equal(run('state.parentMode'), true);
  assert.equal(els['parent-chip'].hidden, false, '상단 칩 표시');
  assert.ok(els['btn-repeat'].classList.contains('parent-off'), '반복 칩 흐림');
  run('goTo(0)');
  assert.equal(run('state.enRevealed'), true, '듣기 먼저여도 영어 바로 공개');
  video.paused = false; video.currentTime = 2;
  run('onCueEnd()');
  assert.equal(run('state.idx'), 1, '반복 ∞·섀도잉·말하기 확인이 켜져 있어도 다음 문장으로');
  assert.equal(video.paused, false, '재생 안 끊김');
  assert.equal(run('state.shadowTimer'), null);
  assert.equal(run('state.speakRun'), null);
  assert.deepEqual(plays, [], '재생 기록 없음');
  assert.deepEqual(dones, [], '완료 기록 없음');
  assert.deepEqual(xpLog, []); assert.deepEqual(coinLog, []);
  assert.equal(puzzleCalls.length, 0, '퍼즐 안 나옴');
  run('goTo(3)');
  assert.equal(run('state.idx'), 3, '말하기 확인 게이트 없이 앞으로 이동');
  run('goTo(4)'); video.currentTime = 42; run('onCueEnd()');
  assert.equal(run('state.idx'), 4, '마지막 문장은 그대로');
  assert.equal(video.paused, true, '마지막 문장 끝에서 멈춤');
  assert.equal(run('state.puzzlePool.length'), 0, '퍼즐 후보도 안 쌓임');
  // 끄면 다음 문장부터 학습 장치가 돌아옴
  run('setParentMode(false); goTo(0)');
  assert.equal(els['parent-chip'].hidden, true);
  assert.equal(run('state.enRevealed'), false, '듣기 먼저 다시 적용');
  video.currentTime = 2; run('onCueEnd()');
  assert.equal(run('state.idx'), 0, '듣기 먼저 반복으로 같은 문장');
  assert.deepEqual(plays, [0]);
});

test('📺 크게 보기(v459) — 그냥 보기에서만 단추 · 누르면 영상 칸만 화면 가득 · 영상 위 자막은 EN·KO를 따름 · 같은 단추·그냥 보기 끄기·닫기로 작게 · 저절로 커지지 않음', () => {
  const { run, els, ctx, video } = loadPlayer();
  const doc = ctx.document;
  doc.fullscreenEnabled = true; doc.fullscreenElement = null;
  const wrap = run("$('video-wrap')");
  const calls = { req: 0, exit: 0, opts: null };
  wrap.requestFullscreen = (o) => { calls.req++; calls.opts = o; doc.fullscreenElement = wrap; return Promise.resolve(); };
  doc.exitFullscreen = () => { calls.exit++; doc.fullscreenElement = null; return Promise.resolve(); };
  const btn = els['btn-fs'];
  btn.setAttribute = (k, v) => { btn[`attr:${k}`] = v; };
  const press = () => btn._fire('click', { stopPropagation() {} });
  run('state.cues = [{start:0,end:2,en:"a b c",ko:"가"},{start:10,end:12,en:"d e f",ko:"나"},{start:20,end:22,en:"g h i",ko:"다"}]; state.idx = -1;');

  // 학습 모드 — 단추 없음 · 눌러도(혹시) 안 커짐
  run('updateChips()');
  assert.equal(btn.hidden, true, '학습 모드에는 단추가 없다');
  press();
  assert.equal(calls.req, 0, '학습 모드에서는 안 커진다');

  // 그냥 보기 — 단추가 보이고, 이 기기가 못 하면 숨김
  run('setParentMode(true)');
  assert.equal(btn.hidden, false, '그냥 보기에서 단추');
  doc.fullscreenEnabled = false; run('updateChips()');
  assert.equal(btn.hidden, true, '화면 가득을 못 하는 기기(아이폰 Safari)는 단추를 안 보임');
  doc.fullscreenEnabled = true; run('updateChips()');
  assert.equal(btn.hidden, false);

  // 저절로 커지지 않는다 — 문장을 넘기고 이어서 재생해도
  run('goTo(1)'); video.paused = false; video.currentTime = 12; run('onCueEnd()');
  assert.equal(calls.req, 0, '단추를 누르기 전엔 안 커진다');
  assert.equal(els['fs-sub'].hidden, true, '작을 땐 영상 위 자막 없음(오른쪽 자막 칸이 보임)');

  // 누르면 영상 칸만 화면 가득 → 단추 글·칸 모양·영상 위 자막
  press(); run('onBigChange()');
  assert.equal(calls.req, 1);
  assert.equal(calls.opts && calls.opts.navigationUI, 'hide', '안드로이드 아래 단추 줄도 숨김');
  assert.ok(wrap.classList.contains('is-big'));
  assert.equal(btn.textContent, '✕ 작게');
  assert.equal(btn['attr:aria-label'], '작게 보기');
  assert.equal(els['fs-sub'].hidden, false);
  assert.deepEqual([els['fs-en'].textContent, els['fs-ko'].textContent], ['g h i', '다'], '지금 문장(이어서 재생된 셋째 문장)');
  run('goTo(0)');
  assert.deepEqual([els['fs-en'].textContent, els['fs-ko'].textContent], ['a b c', '가'], '문장이 바뀌면 영상 위 자막도');
  video.currentTime = 21; run('syncToTime()');
  assert.deepEqual([run('state.idx'), els['fs-en'].textContent, els['fs-ko'].textContent], [2, 'g h i', '다'], '건너뛰어 문장이 바뀌어도(syncToTime — EN·KO 다시 칠하기 없이 자막만 새로)');
  run('goTo(0)');

  // EN·KO 단추를 따른다 — 둘 다 끄면 자막 칸도 숨김
  run("toggleSub('ko')");
  assert.deepEqual([els['fs-en'].textContent, els['fs-ko'].textContent, els['fs-sub'].hidden], ['a b c', '', false]);
  run("toggleSub('en')");
  assert.equal(els['fs-sub'].hidden, true, 'EN·KO 둘 다 끄면 영상 위 자막 없음');
  run("toggleSub('en'); toggleSub('ko')");
  assert.equal(els['fs-sub'].hidden, false);

  // 같은 단추로 작게
  press(); run('onBigChange()');
  assert.equal(calls.exit, 1);
  assert.ok(!wrap.classList.contains('is-big'));
  assert.equal(btn.textContent, '📺 크게');
  assert.equal(btn['attr:aria-label'], '크게 보기');
  assert.equal(els['fs-sub'].hidden, true);

  // 안드로이드 뒤로 단추처럼 밖에서 작아져도 따라간다
  press(); run('onBigChange()');
  doc.fullscreenElement = null; run('onBigChange()');
  assert.ok(!wrap.classList.contains('is-big'));
  assert.equal(btn.textContent, '📺 크게');
  assert.equal(calls.exit, 1, '이미 작으니 따로 줄이지 않는다');

  // 그냥 보기를 끄면 먼저 작게 + 단추 숨김
  press(); run('onBigChange()');
  assert.equal(calls.req, 3);
  run('setParentMode(false)');
  assert.equal(calls.exit, 2, '그냥 보기를 끄면 작게');
  assert.equal(btn.hidden, true);

  // 영상을 닫으면 먼저 작게
  run('setParentMode(true)'); press(); run('onBigChange()');
  assert.equal(calls.req, 4);
  run('closeMedia()');
  assert.equal(calls.exit, 3, '닫으면 작게');

  // 다른 요소가 화면 가득이면(그럴 일은 없지만) 영상 칸으로 치지 않는다
  doc.fullscreenElement = {}; run('onBigChange()');
  assert.ok(!wrap.classList.contains('is-big'));
});

test('📺 크게 보기(v459) — 키우는 곳은 단추 하나뿐 · 영상 칸 안에 단추·자막 · 겹친 자막은 눌러도 영상이 받음', () => {
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  assert.equal((src.match(/requestFullscreen\(/g) || []).length, 1, '화면 가득을 부르는 곳은 toggleBig 하나');
  assert.equal((src.match(/toggleBig\(\)/g) || []).length, 2, 'toggleBig = 정의 + 📺 단추 하나');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const a = html.indexOf('<div id="video-wrap" class="video-wrap">');
  const b = html.indexOf('<div class="progress-row">');
  for (const id of ['id="video"', 'id="fs-sub"', 'id="btn-fs"', 'id="player-msg"']) {
    const i = html.indexOf(id);
    assert.ok(a >= 0 && i > a && i < b, `${id}는 영상 칸 안에 (크게 볼 때 함께 보이게)`);
  }
  assert.match(html, /<button type="button" id="btn-fs" class="fs-btn" aria-label="크게 보기" hidden>📺 크게<\/button>/, '처음엔 숨김');
  assert.match(html, /<div id="fs-sub" class="fs-sub" aria-hidden="true" hidden>/);
  const css = fs.readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.video-wrap\.is-big \{[^}]*max-height: none;[^}]*aspect-ratio: auto;/, '크게 볼 땐 가로 화면 높이 한도·16:9 틀을 푼다');
  assert.match(css, /\.fs-sub \{[^}]*pointer-events: none;/, '자막을 눌러도 영상이 멈춤·재생을 받는다');
  assert.match(css, /\.fs-btn\[hidden\] \{ display: none; \}/);
  assert.match(css, /\.fs-sub\[hidden\] \{ display: none; \}/);
  const catchSrc = fs.readFileSync(new URL('../js/catch.js', import.meta.url), 'utf8');
  assert.match(catchSrc, /\(document\.fullscreenElement \|\| document\.webkitFullscreenElement \|\| document\.body\)\.appendChild\(layer\)/, '🏁 여행 끝 꽃가루도 화면 가득 안에 — body면 가려 안 보인다(Codex 297 P3)');
});

test('❤️ HP: 정답 공개 −20, 말하기 넘김 −10, 목표 달성 +20, 첫 오답은 무벌, 0이면 😴 퍼즐·잡기에서 빠짐', async () => {
  const { run, els, hpLog, hpState, puzzleCalls, ctx } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 1; settings.dailyGoal = 0; state.idx = 0; state.characters = [{ id: 25, ko: "피카츄", url: "x" }, { id: 4, ko: "파이리", url: "y" }];');
  // 파트너가 없으면 HP 기능 없음: 칩 숨김, 벌 없음
  run('markDone(state.cues[0]); goTo(1)');
  puzzleCalls[0].opts.onClose({ solved: false, wrong: 3, characters: [] });
  assert.deepEqual(hpLog, [], '파트너 없으면 HP 안 깎임');
  assert.equal(els['partner-chip'].hidden, true);
  // 파트너 지정 → 칩 표시
  hpState.partner = 25;
  run('updateChips()');
  assert.equal(els['partner-chip'].hidden, false);
  assert.equal(els['partner-hp'].textContent, '❤️ 100');
  // 퍼즐: 한두 번 틀리고 맞추면 무벌, 3번 틀려 정답 공개면 −20
  run('markDone(state.cues[1]); goTo(2)');
  puzzleCalls[1].opts.onClose({ solved: true, wrong: 2, characters: [] });
  assert.deepEqual(hpLog, [], '틀렸어도 맞추면 무벌');
  run('markDone(state.cues[2]); goTo(3)');
  puzzleCalls[2].opts.onClose({ solved: false, wrong: 3, characters: [] });
  assert.deepEqual(hpLog, [-20]);
  assert.equal(els['partner-hp'].textContent, '❤️ 80');
  assert.ok(els['partner-chip'].classList.contains('hurt'));
  // 목표 달성(4문장) → +20
  let rewarded = false;
  ctx.track.goalRewarded = () => rewarded;
  ctx.track.markGoalRewarded = async () => { if (rewarded) return false; rewarded = true; return true; };
  run('settings.dailyGoal = 4; markDone(state.cues[3])');
  await tick(); // 목표 보너스(❤️ 회복 포함)는 선점 뒤에 지급
  assert.equal(hpLog[hpLog.length - 1], 20, '목표 달성 회복');
  assert.equal(hpState.hp[25], 100);
  // 0이 되면 😴: 칩 표시, 퍼즐·잡기 후보에서 빠짐 (다른 캐릭터는 남음)
  hpState.hp[25] = 10;
  run('markDone(state.cues[4]); goTo(4)');
  puzzleCalls[3].opts.onClose({ solved: false, wrong: 3, characters: [] });
  assert.equal(hpState.hp[25], 0);
  assert.equal(els['partner-hp'].textContent, '😴 0');
  assert.equal(run('unlockedCharacters().map((c) => c.id).join(",")'), '4', '쉬는 중인 파트너는 퍼즐에 안 나옴');
  puzzleCalls[3] = null; // 이미 0이면 더 안 깎임
  run('goTo(0); markDone(state.cues[0]); goTo(1)');
  const n = hpLog.length;
  puzzleCalls[puzzleCalls.length - 1].opts.onClose({ solved: false, wrong: 3, characters: [] });
  assert.equal(hpLog.length, n, '0에서는 더 안 깎임');
  // HP 설정 끄면 칩 숨김·벌 없음, 쉬는 중이어도 퍼즐에 나옴
  run('settings.hp = false; updateChips()');
  assert.equal(els['partner-chip'].hidden, true);
  assert.equal(run('unlockedCharacters().map((c) => c.id).join(",")'), '25,4');
  // 부모 모드에서도 벌 없음
  run('settings.hp = true; hpState.hp[25] = 50; setParentMode(true); markDone(state.cues[2]); goTo(3)');
  assert.equal(els['partner-chip'].hidden, true, '부모 모드는 칩 숨김');
  assert.equal(hpState.hp[25], 50);
});

test('❤️ 말하기 3번 미달로 넘기면 −10, 통과하면 무벌', async () => {
  const { run, video, hpLog, hpState } = loadPlayerWithSpeak([
    { passed: false, method: 'speech', transcript: '', score: null },
    { passed: false, method: 'speech', transcript: '', score: null },
    { passed: false, method: 'speech', transcript: '', score: null },
    { passed: true, method: 'energy', transcript: '', score: null },
  ]);
  hpState.partner = 25;
  run('state.cues = [{start:0,end:2,en:"a b",ko:""},{start:10,end:12,en:"c d",ko:""}]; state.idx = -1; goTo(0)');
  for (let i = 0; i < 3; i++) {
    video.currentTime = 2; run('onCueEnd()');
    run('skipShadowWait()'); await tick();
    if (i < 2) { run('cancelShadowWait(); state.speakRun = null;'); }
  }
  assert.deepEqual(hpLog, [-10], '3번째 미달로 넘길 때 한 번 −10');
  run('cancelShadowWait(); goTo(1, { force: true })');
  video.currentTime = 12; run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.deepEqual(hpLog, [-10], '통과는 무벌');
});

test('❤️ 어제 학습을 안 했으면 콘텐츠를 열 때 한 번 −30 (처음 쓰는 아이·어제 한 아이는 제외, 하루 한 번)', async () => {
  const { run, hpLog, hpState, ctx } = loadPlayer();
  hpState.partner = 25;
  const d = (date, n) => ({ date, doneKeys: Array.from({ length: n }, (_, i) => `k${i}`) });
  const pad = (n) => String(n).padStart(2, '0');
  const key = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  const today = key(new Date());
  const yest = key(new Date(Date.now() - 86400000));
  const before = key(new Date(Date.now() - 3 * 86400000));
  ctx.track.todayKey = (dt) => key(dt || new Date());
  // 어제 안 함(기록 없음) + 그 전엔 학습한 적 있음 → −30
  run(`checkMissedDay([${JSON.stringify(d(before, 7))}], "${today}")`);
  await tick(); // 벌은 "오늘 한 번"을 DB에서 선점한 뒤에 적용된다
  assert.deepEqual(hpLog, [-30]);
  // 어제 5문장 이상 했으면 없음
  run(`checkMissedDay([${JSON.stringify(d(before, 7))}, ${JSON.stringify(d(yest, 5))}], "${today}")`);
  await tick();
  assert.deepEqual(hpLog, [-30]);
  // 처음 쓰는 아이(과거 학습일 없음)는 없음
  run(`checkMissedDay([${JSON.stringify(d(yest, 2))}], "${today}")`);
  await tick();
  assert.deepEqual(hpLog, [-30]);
  // 오늘 이미 적용했으면 없음
  ctx.track.hpMissedApplied = () => true;
  run(`checkMissedDay([${JSON.stringify(d(before, 7))}], "${today}")`);
  await tick();
  assert.deepEqual(hpLog, [-30]);
  // 다른 창이 먼저 선점했으면(선점 실패) 벌이 두 번 가지 않는다
  ctx.track.hpMissedApplied = () => false;
  ctx.track.markHpMissed = async () => false;
  run(`checkMissedDay([${JSON.stringify(d(before, 7))}], "${today}")`);
  await tick();
  assert.deepEqual(hpLog, [-30], '선점에 진 창은 깎지 않음');
});

test('🏁 여행 끝: 마지막 문장을 완료하면 연출 + ⚡50 💰20 (콘텐츠당 한 번, 세션당 연출 한 번), 부모 모드는 연출만', () => {
  const { run, xpLog, coinLog, ctx, els } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  const saved = [];
  ctx.updateItem = async (id, patch) => { saved.push(patch); return null; };
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.dailyGoal = 0; state.item = { id: "it1", title: "t" }; state.idx = 4; state.journeyCelebrated = false;');
  run('markDone(state.cues[3])');
  assert.equal(xpLog.includes(50), false, '마지막 문장이 아니면 없음');
  run('markDone(state.cues[4])');
  assert.ok(xpLog.includes(50), '도착 ⚡50');
  assert.ok(coinLog.includes(20), '도착 💰20');
  assert.equal(saved.length, 1); assert.ok(saved[0].journeyDone > 0, 'journeyDone 저장');
  assert.equal(run('state.journeyCelebrated'), true);
  run('markDone(state.cues[4])');
  assert.equal(xpLog.filter((x) => x === 50).length, 1, '같은 세션에서 다시 없음');
  // 다음에 열었을 때(journeyDone 있음): 연출만
  run('state.journeyCelebrated = false; markDone(state.cues[4])');
  assert.equal(xpLog.filter((x) => x === 50).length, 1, '콘텐츠당 한 번');
  // 부모 모드: 연출만
  run('state.journeyCelebrated = false; state.item = { id: "it2", title: "t2" }; setParentMode(true); state.idx = 4;');
  els.video.currentTime = 42; run('onCueEnd()');
  assert.equal(run('state.journeyCelebrated'), true, '부모 모드도 도착 연출');
  assert.equal(xpLog.filter((x) => x === 50).length, 1, '부모 모드는 보너스 없음');
  assert.equal(saved.length, 1);
});

test('🗺️ 여행 길: 풍경은 콘텐츠 id로 고정, 진행에 따라 캐릭터 위치·앞쪽 풍경 안개', () => {
  const { run, els } = loadPlayer();
  const made = [];
  const sc = run("$('journey-scenery')"); // 요소는 처음 쓸 때 만들어지므로 먼저 만들어 둠
  sc.appendChild = (el) => { made.push(el); sc.children.push(el); };
  run('state.cues = Array.from({ length: 100 }, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a", ko: "" })); state.item = { id: "movie-1" }; state.idx = -1; renderJourney()');
  const first = made.map((e) => e.textContent + '@' + e.style.left).join('|');
  assert.ok(made.length >= 6 && made.length <= 10, `풍경 ${made.length}개`);
  made.length = 0; sc.children.length = 0;
  run('renderJourney()');
  assert.equal(made.map((e) => e.textContent + '@' + e.style.left).join('|'), first, '같은 콘텐츠는 같은 지도');
  made.length = 0; sc.children.length = 0;
  run('state.item = { id: "movie-2" }; renderJourney()');
  assert.notEqual(made.map((e) => e.textContent + '@' + e.style.left).join('|'), first, '다른 콘텐츠는 다른 지도');
  run('state.idx = 49; updateProgress()');
  assert.equal(els['journey-done'].style.width, '50%');
  assert.ok(els['journey-walker'].style.left.includes('0.5'), '캐릭터가 절반 지점');
  const ahead = made.filter((e) => e.classList.contains('ahead')).length;
  assert.ok(ahead > 0 && ahead < made.length, '앞쪽 풍경만 안개');
});

test('⚔️ 배틀: 문장 완료 때 추첨 → 다음 전환에서 열림(퍼즐보다 먼저) → 승/패 반영 → 이동 이어감. 부모 모드·HP 끔이면 없음', async () => {
  const { run, els, video, puzzleCalls, battleCalls, battleState, xpLog, coinLog, ctx } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  battleState.caught = { 25: 1, 4: 1 };
  run('settings.listenFirst = 0; settings.puzzleEvery = 1; settings.dailyGoal = 0; state.characters = [{ id: 25, ko: "피카츄", url: "x" }, { id: 4, ko: "파이리", url: "y" }, { id: 7, ko: "꼬부기", url: "z" }]; state.cues = Array.from({ length: 8 }, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a b c", ko: "" })); state.idx = 0;');
  for (let i = 0; i < 5; i++) run(`markDone(state.cues[${i}])`);
  assert.equal(run('state.battlePending'), null, '추첨에 안 걸리면 없음');
  battleState.roll = true;
  run('markDone(state.cues[5])');
  const pending = run('state.battlePending');
  assert.ok(pending && pending.id === 7, '못 잡은 꼬부기가 상대');
  run('goTo(6)');
  await tick(); // 오늘 배틀 자리를 DB에서 선점한 뒤에 열린다
  assert.equal(battleCalls.length, 1, '전환 시 배틀 열림');
  assert.equal(puzzleCalls.length, 0, '퍼즐보다 먼저');
  assert.equal(run('state.battleOpen'), true);
  assert.equal(run('state.idx'), 0, '끝날 때까지 이동 안 함');
  assert.equal(video.paused, true);
  const o = battleCalls[0];
  assert.equal(o.opponent.id, 7);
  assert.equal(o.mine.map((m) => m.id).sort().join(','), '25,4', '잡은 것 전부(파트너 없음)');
  assert.equal(typeof o.nextCue().en, 'string', '따라 말할 문장');
  // 승리 → 상대 획득 + ⚡40 💰15 → 이동 이어감
  o.onDone({ outcome: 'win', my: o.mine.find((m) => m.id === 25), opponent: o.opponent, turns: 3 });
  assert.deepEqual(battleState.won, [7]);
  assert.ok(xpLog.includes(40) && coinLog.includes(15));
  assert.equal(run('state.idx'), 6);
  assert.equal(run('state.battleOpen'), false);
  // 패배 → battleLoss
  run('state.battlePending = { id: 7, ko: "꼬부기", url: "z" }; goTo(7)');
  await tick();
  battleCalls[1].onDone({ outcome: 'lose', my: battleCalls[1].mine.find((m) => m.id === 4), opponent: battleCalls[1].opponent, turns: 5 });
  assert.deepEqual(battleState.lost, [4]);
  assert.equal(run('state.idx'), 7);
  // 파트너는 내보낼 수 없음
  ctx.getPartner = () => 25;
  run('state.battlePending = { id: 7, ko: "꼬부기", url: "z" }; state.idx = 0; goTo(1)');
  await tick();
  assert.equal(battleCalls[2].mine.map((m) => m.id).join(','), '4');
  battleCalls[2].onDone({ outcome: 'declined', opponent: battleCalls[2].opponent, turns: 0 });
  assert.equal(run('state.idx'), 1, '거절해도 이동은 이어감');
  // 부모 모드·HP 끔이면 추첨 없음
  run('setParentMode(true); markDone(state.cues[7]); setParentMode(false); settings.hp = false; markDone(state.cues[7])');
  assert.equal(run('state.battlePending'), null);
});

test('⚔️ 🔁 다시 대결(v434): 열린 포켓몬을 다 잡았어도 배틀이 걸린다 → 이미 잡은 포켓몬이 상대 · 이기면 ⚡40 💰15만(포켓몬은 안 늘림) · 알림 「…를 이겼어요!」', async () => {
  const { run, els, battleCalls, battleState, xpLog, coinLog, ctx } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  battleState.caught = { 25: 1, 4: 1, 7: 1 }; // 다 잡음 — v433까지는 여기서 배틀이 아예 안 걸렸다
  battleState.lv = { 4: 42 }; // 파이리만 Lv42 — 나머지는 Lv1
  run('settings.listenFirst = 0; settings.puzzleEvery = 1; settings.dailyGoal = 0; state.characters = [{ id: 25, ko: "피카츄", url: "x" }, { id: 4, ko: "파이리", url: "y" }, { id: 7, ko: "꼬부기", url: "z" }]; state.cues = Array.from({ length: 8 }, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a b c", ko: "" })); state.idx = 0;');
  for (let i = 0; i < 5; i++) run(`markDone(state.cues[${i}])`);
  battleState.roll = true;
  run('markDone(state.cues[5])');
  const pending = run('state.battlePending');
  assert.ok(pending && pending.id === 25 && pending.rematch === true, '이미 잡은 피카츄와 다시 대결');
  assert.equal(run('state.characters[0].rematch'), undefined, '화면의 캐릭터 목록은 고치지 않는다');
  run('goTo(6)');
  await tick();
  assert.equal(battleCalls.length, 1, '전환 때 배틀 열림');
  const o = battleCalls[0];
  assert.equal(o.opponent.rematch, true);
  // ⚔️ 내 포켓몬마다 제 레벨이 배틀로 넘어간다 — 상대 레벨(foeLevel)이 이걸 따른다 (v438)
  assert.equal(o.mine.find((m) => m.id === 4).lv, 42);
  assert.equal(o.mine.find((m) => m.id === 7).lv, 1);
  o.onDone({ outcome: 'win', my: o.mine.find((m) => m.id === 4), opponent: o.opponent, turns: 3 });
  assert.deepEqual(battleState.won, [], '이미 잡은 포켓몬은 또 주지 않는다');
  assert.ok(xpLog.includes(40) && coinLog.includes(15), '⚡💰는 그대로');
  assert.equal(els['player-msg'].textContent, '🎉 피카츄를 이겼어요! ⚡+40 💰+15 · ◇ 테라피스를 얻었어요'); // 💎 다시 대결도 ◇ 하나 (테라 판)
  assert.equal(battleState.shards, 1);
  // 🔁 다시 대결에서 지면 패배로 안 센다 (v438 — v434까지는 +1이었다)
  run('state.battlePending = { id: 7, ko: "꼬부기", url: "z", rematch: true }; goTo(7)');
  await tick();
  battleCalls[1].onDone({ outcome: 'lose', my: battleCalls[1].mine.find((m) => m.id === 4), opponent: battleCalls[1].opponent, turns: 5 });
  await tick();
  assert.deepEqual(battleState.lost, [], '다시 대결 패배는 battleLoss를 안 부른다');
  assert.deepEqual(battleState.won, []);
  assert.equal(els['player-msg'].textContent, '😢 졌어요. 🔁 다시 대결이라 파이리 패배는 늘지 않아요');
  // 도중에 그만둬도(quit) 다시 대결이면 안 센다
  run('state.idx = 5; state.battlePending = { id: 25, ko: "피카츄", url: "x", rematch: true }; goTo(6)'); // 배틀은 앞으로 넘어갈 때만 열린다
  await tick();
  battleCalls[2].onDone({ outcome: 'quit', my: battleCalls[2].mine.find((m) => m.id === 4), opponent: battleCalls[2].opponent, turns: 2 });
  await tick();
  assert.deepEqual(battleState.lost, []);
  // 못 잡은 상대에게 지면 지금처럼 패배 +1
  run('state.idx = 6; state.battlePending = { id: 7, ko: "꼬부기", url: "z" }; goTo(7)');
  await tick();
  battleCalls[3].onDone({ outcome: 'lose', my: battleCalls[3].mine.find((m) => m.id === 4), opponent: battleCalls[3].opponent, turns: 5 });
  await tick();
  assert.deepEqual(battleState.lost, [4]);
});

test('⚔️ Codex #3/#4/#6: 화면 꺼짐이면 배틀 턴 중단(interrupted), 마지막 문장 섀도잉 뒤에도 배틀, 배틀 중 연습 진입 무시', async () => {
  const { run, els, ctx, battleCalls, puzzleCalls, video } = loadPlayer();
  // #4 마지막 문장 섀도잉 완료 경로
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 1; state.idx = 4; state.puzzlePool = state.cues.slice(); state.shadowNext = "next"; state.battlePending = { id: 7, ko: "꼬부기", url: "z" }; afterShadowWait()');
  await tick(); // 배틀 자리 선점
  assert.equal(battleCalls.length, 1, '마지막 문장에서도 배틀이 열림');
  assert.equal(puzzleCalls.length, 0, '퍼즐은 안 열림');
  assert.equal(run('state.battleOpen'), true);
  assert.equal(els['view-player'].inert, true, '#6 뒤 화면 inert');
  // #6 진행 중 배틀을 연습으로 덮어쓰지 않음
  run('state.characters = [{ id: 25, ko: "피카츄", url: "x" }]; startBattlePractice()');
  assert.equal(battleCalls.length, 1);
  // #3 배틀 턴의 말하기 중 화면 꺼짐 → interrupted 로 끝나고 재생 상태 정리
  let resolved = null;
  const speakP = run('speakSentence(state.cues[0], { register() {}, onInterim() {} })');
  speakP.then((r) => { resolved = r; });
  assert.equal(run('state.puzzlePlaying'), true, '문장 듣기 시작');
  ctx.document.hidden = true;
  run('onVisibilityChange()');
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(resolved && resolved.method, 'interrupted');
  assert.equal(run('state.puzzleCue'), null);
  assert.equal(run('state.puzzlePlaying'), false);
  assert.equal(run('state.sentenceSpeakStop'), null);
  assert.equal(video.paused, true);
  ctx.document.hidden = false;
  // 배틀 끝나면 inert 해제
  battleCalls[0].onDone({ outcome: 'declined', opponent: battleCalls[0].opponent, turns: 0 });
  assert.equal(run('state.battleOpen'), false);
  assert.equal(els['view-player'].inert, false);
});

test('👨‍👩‍👦 부모 모드는 저장되지 않음 — 설정 저장에도 settings에 안 들어감', () => {
  const { run, ctx } = loadPlayer();
  const saved = [];
  ctx.localStorage.setItem = (k, v) => saved.push([k, v]);
  run('setParentMode(true); saveSettings()');
  const s = saved.find(([k]) => k === 'shincoach.settings');
  assert.ok(s, '설정은 저장됨');
  assert.equal(s[1].includes('parent'), false, '부모 모드는 설정 파일에 없음');
});

test('🔥 자정을 넘기면 스트릭 상태가 오늘 기준으로 다시 계산됨', () => {
  const { run, xpLog, ctx } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  run('settings.dailyGoal = 0; state.streakBase = 3; state.streakToday = true; state.streakDate = "2026-09-13"; state.cues = Array.from({length: 6}, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a b c", ko: "" })); state.idx = 0;');
  // 날짜가 바뀐 뒤(track은 새 날짜) 첫 문장 → 어제의 streakToday가 남아 있으면 안 됨
  run('markDone(state.cues[0])');
  assert.equal(run('state.streakDate'), '2026-09-14');
  assert.equal(run('state.streakToday'), false, '오늘은 아직 5문장 전');
  for (let i = 1; i < 5; i++) run(`markDone(state.cues[${i}])`);
  assert.equal(run('state.streakToday'), true);
  assert.ok(xpLog.includes(10), '새 날의 첫 스트릭 보너스(어제 기록은 listDaily 스텁이 비어 있어 1일째=10)');
});

test('🧩 마지막 문장에서 N문장이 차면 퍼즐이 나오고 이동 없이 끝남', () => {
  const { run, video, puzzleCalls } = loadPlayer();
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 2; state.repeatIdx = 0; state.shadow = false; state.idx = 4;');
  run('markDone(state.cues[3]);');
  video.paused = false; video.currentTime = 42;
  run('onTick()'); // 마지막 문장 끝 → markDone → 2개 참 → 퍼즐
  assert.equal(puzzleCalls.length, 1, '마지막 문장에서도 퍼즐');
  assert.equal(video.paused, true);
  puzzleCalls[0].opts.onClose({ solved: true, wrong: 0, characters: [] });
  assert.equal(run('state.idx'), 4, '이동 없이 마지막 문장에 머묾');
});

test('🧩 오늘 첫 퍼즐은 5문장에, 그 뒤엔 설정 간격(10)대로', () => {
  const { run, puzzleCalls, ctx } = loadPlayer();
  run('state.cues = Array.from({length: 20}, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a b c", ko: "" })); settings.listenFirst = 0; settings.puzzleEvery = 10; state.idx = 0;');
  ctx.track.todayPuzzles = () => 0;
  for (let i = 0; i < 4; i++) run(`markDone(state.cues[${i}])`);
  run('goTo(1)');
  assert.equal(puzzleCalls.length, 0, '4문장은 아직');
  run('markDone(state.cues[4]); goTo(2)');
  assert.equal(puzzleCalls.length, 1, '오늘 첫 퍼즐은 5문장에');
  puzzleCalls[0].opts.onClose({ solved: true, wrong: 0, characters: [] });
  ctx.track.todayPuzzles = () => 1;
  for (let i = 5; i < 12; i++) run(`markDone(state.cues[${i}])`);
  run('goTo(3)');
  assert.equal(puzzleCalls.length, 1, '두 번째부터는 10문장 필요 (지금 7)');
  for (let i = 12; i < 15; i++) run(`markDone(state.cues[${i}])`);
  run('goTo(4)');
  assert.equal(puzzleCalls.length, 2, '10문장 차면 퍼즐');
});

test('🎮 부족한 캐릭터는 인터넷이 되면 자동으로 받고, 오프라인이거나 다 있으면 안 받음', async () => {
  const { run, ctx } = loadPlayer();
  let calls = 0;
  ctx.ROSTER = [{ id: 1 }, { id: 2 }];
  ctx.downloadCharacters = async () => { calls++; return { ok: 2, fail: 0 }; };
  ctx.loadCharacters = async () => [{ id: 1, url: 'a' }, { id: 2, url: 'b' }];
  run('state.characters = []; autoDownloadCharacters()');
  await tick(); await tick();
  assert.equal(calls, 1, '부족하면 받음');
  assert.equal(run('state.characters.length'), 2, '받은 뒤 목록 갱신');
  run('autoDownloadCharacters()'); await tick();
  assert.equal(calls, 1, '다 있으면 안 받음');
  ctx.navigator.onLine = false;
  run('state.characters = []; autoDownloadCharacters()'); await tick();
  assert.equal(calls, 1, '오프라인이면 안 받음');
  ctx.navigator.onLine = true;
  run('state.charDownloading = true; autoDownloadCharacters()'); await tick();
  assert.equal(calls, 1, '이미 받는 중이면 중복 실행 안 함');
});

// ── 🔁 복습 연동 ──

/** 단어 기록 스텁 심기 */
function vocabStub(reviewState, list) {
  reviewState.vocab = list;
}

/** 복습 대상 문장 기록 하나 만들기 */
function due(start, patch = {}) {
  return { key: `x|${start * 10}`, itemId: 'x', start, en: 'Hello there, my friend.', ko: '안녕.', done: true, box: 0, dueAt: '2026-09-10', bestRatio: 0.5, speakSkipped: 0, lastAt: start, ...patch };
}

// 2026-09-18 아버님 지적(열 때 한 번만 묻고 「나중에」면 다시 기회가 없었다) → 09-18~12-20 확률로 다시 묻기 → v472 단추로 바꿈.
//   이제 「나중에 할래」로 닫아도 단추는 그대로 남아 아이가 마음을 바꾸면 언제든 다시 누를 수 있다.
const cues5 = 'state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""},{start:4,end:5,en:"d",ko:""},{start:5,end:6,en:"e",ko:""}];';

test('🔁 윗줄 단추를 누르면 오늘 할 복습이 열리고, 설정한 문장 수만큼만 낸다 (v472)', () => {
  const { run, els, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3), due(4), due(5)];
  run('state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""},{start:4,end:5,en:"d",ko:""},{start:5,end:6,en:"e",ko:""}]; settings.reviewCount = 3; state.open = true; updateReviewChip();');
  assert.equal(els['review-top'].hidden, false, '복습할 문장이 있으면 단추가 보인다');
  assert.equal(reviewCalls.length, 0, '단추만 — 저절로 열지 않는다');
  run('tapReviewChip();');
  assert.equal(reviewCalls.length, 1);
  assert.equal(reviewCalls[0].items.length, 3, '⚙ 3문장');
  assert.equal(reviewState.taps, 1, '📤 단추 누름');
  assert.equal(run('state.reviewOpen'), true);
  assert.equal(els['view-player'].inert, true, '뒤 화면은 눌리지 않게');
});

test('🔁 복습을 끄면·오늘 할 문장이 없으면·부모 모드면 단추가 숨고, 눌러도 안 열린다', () => {
  const setup = 'state.cues = [{start:1,end:2,en:"a",ko:""}]; state.open = true;';
  let p = loadPlayer();
  p.reviewState.stats = [due(1)];
  p.run(`${setup} settings.reviewCount = 0; updateReviewChip(); tapReviewChip();`);
  assert.deepEqual([p.els['review-top'].hidden, p.reviewCalls.length, p.reviewState.taps || 0], [true, 0, 0], '⚙ 끔');

  p = loadPlayer();
  p.reviewState.stats = [due(1, { dueAt: '2027-01-01' })];
  p.run(`${setup} settings.reviewCount = 3; updateReviewChip(); tapReviewChip();`);
  assert.deepEqual([p.els['review-top'].hidden, p.reviewCalls.length], [true, 0], '아직 때가 안 됨');

  p = loadPlayer();
  p.reviewState.stats = [due(1)];
  p.run(`${setup} settings.reviewCount = 3; state.parentMode = true; updateReviewChip(); tapReviewChip();`);
  assert.deepEqual([p.els['review-top'].hidden, p.reviewCalls.length], [true, 0], '👨‍👩‍👦 부모 모드(그냥 보기)');

  p = loadPlayer();
  p.reviewState.stats = [due(1)];
  p.run(`${setup} settings.reviewCount = 3; state.open = false; updateReviewChip();`);
  assert.equal(p.els['review-top'].hidden, true, '영상이 닫혀 있으면');
});

test('🔁 다른 창(퍼즐·잡기·배틀·에세이·단어 잇기·쪽지·시험·로켓단)이 떠 있으면 단추를 눌러도 아무 일 없다', () => {
  for (const k of ['state.puzzleCue = { start: 1 }', 'state.catchOpen = true', 'state.battleOpen = true', 'state.essayOpen = true', 'state.matchOpen = true', 'state.grammarOpen = true', 'state.testOpen = true', 'state.rocketOpen = true']) {
    const { run, reviewCalls, reviewState } = loadPlayer();
    reviewState.stats = [due(1), due(2), due(3)];
    run(`${cues5} settings.reviewCount = 3; state.open = true; updateReviewChip(); ${k}; tapReviewChip();`);
    assert.deepEqual([reviewCalls.length, reviewState.taps || 0], [0, 0], k);
  }
  // ⏳ 시간 잠금 창 — 손가락으론 덮이지만 키보드 Tab으로 단추에 닿는다 (Codex 327 P2)
  const p = loadPlayer();
  p.reviewState.stats = [due(1), due(2), due(3)];
  p.run(`${cues5} settings.reviewCount = 3; state.open = true; updateReviewChip();`);
  p.els.timeup.hidden = false;
  p.run('tapReviewChip();');
  assert.deepEqual([p.reviewCalls.length, p.reviewState.taps || 0], [0, 0], '⏳ 잠금 창');
  p.els.timeup.hidden = true;
  // 🐾 파트너 칩으로 연 포켓몬 상세·상점 — 키보드 Tab으로 단추에 닿는다 (Codex 328 P2)
  p.hpState.shopOpen = true;
  p.run('tapReviewChip();');
  assert.deepEqual([p.reviewCalls.length, p.reviewState.taps || 0], [0, 0], '🐾 포켓몬 상세·상점');
  p.hpState.shopOpen = false;
  p.run('tapReviewChip();');
  assert.equal(p.reviewCalls.length, 1, '잠금·상세가 닫히면 열린다');
});

test('🔁 단추를 다시 눌러도 이미 열린 복습 위에 또 열지 않는다', () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3)];
  run(`${cues5} settings.reviewCount = 3; state.open = true; updateReviewChip(); tapReviewChip(); tapReviewChip();`);
  assert.equal(reviewCalls.length, 1);
});

test('🔁 복습 창은 저절로 열리지 않는다 — 영상을 열 때도, 문장을 끝낼 때도 (v472)', () => {
  const { ctx, run, reviewCalls, reviewState, xpLog } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3)];
  const keys = new Set();
  ctx.track.done = (cue) => { keys.add(cue.start); }; // 오늘 처음 끝낸 문장이 실제로 늘어나야 「새 문장」 길(옛 30% 물음 자리)을 탄다
  ctx.track.todayDone = () => keys.size;
  run(`${cues5} settings.reviewCount = 3; state.open = true; Math.random = () => 0; goTo(0);`);
  for (let i = 0; i < 4; i++) run(`markDone(state.cues[${i}]); goTo(${i + 1});`);
  assert.ok(xpLog.length >= 4, '새 문장 길을 실제로 탔다(문장마다 ⚡)');
  assert.equal(reviewCalls.length, 0, '문장을 끝내고 넘어가도 열리지 않는다');
  assert.equal(run('typeof maybeReview'), 'undefined', '열 때 묻던 함수가 없다');
  assert.equal(run('typeof maybeReviewDuring'), 'undefined', '문장마다 30%로 묻던 함수가 없다');
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.equal((src.match(/reviewPending/g) || []).length, 0, '다음 전환에 열 복습을 거는 깃발도 없다');
  // 영상을 여는 자리 — 단추만 보이고, 🔁 오늘의 복습(목록·홈)으로 들어왔을 때만 바로 연다
  const open = src.slice(src.indexOf('    const myItem = state.item;\n    // 👨‍👩‍👦 아빠 교정은 받아만 둔다'), src.indexOf("  video.addEventListener('loadedmetadata', state.onMeta, { once: true });"));
  assert.ok(open.includes('updateReviewChip();') && open.includes('if (opts.review) startReviewNow(true);'));
  assert.ok(open.indexOf('updateReviewChip();') < open.indexOf('if (opts.test) return;'), '📝 시험으로 들어와도 단추는 그린다 — 시험을 닫은 뒤 쓸 수 있게 (Codex 327 P2)');
  assert.ok(!/startReview\(/.test(open), '열 때 startReview를 바로 부르지 않는다');
});

test('🚫 복습에서 뺀 콘텐츠(미니언즈)는 단추가 안 보인다 · 📊에서 다시 켜면 보인다', () => {
  const { run, els, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3)];
  const cues = 'state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""}]; settings.reviewCount = 3; state.open = true;';
  run(`${cues} state.item = { id: "min", title: "미니언즈와 몬스터즈" }; updateReviewChip();`);
  assert.equal(els['review-top'].hidden, true, '제목으로 기본 제외');
  run(`${cues} state.item = { id: "min", title: "미니언즈와 몬스터즈", noReview: false }; updateReviewChip();`);
  assert.equal(els['review-top'].hidden, false, '📊에서 다시 켜면 보인다');
  run(`${cues} state.item = { id: "moana", title: "모아나", noReview: true }; updateReviewChip();`);
  assert.equal(els['review-top'].hidden, true, '📊에서 뺀 다른 영상도 안 보인다');
});

test('🔁 단추로 연 복습이 끝나면 듣던 자리로 · 📤 복습 시작 · 남은 복습이 없으면 단추를 거둔다', () => {
  const { run, els, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3)];
  run(`${cues5} settings.reviewCount = 3; state.open = true; state.idx = 1; updateReviewChip(); tapReviewChip();`);
  assert.equal(reviewCalls.length, 1);
  reviewState.stats.forEach((r) => { r.dueAt = '2027-01-01'; }); // 다 끝냈다 — 다음 차례는 먼 뒤
  reviewCalls[0].onDone({ started: true, done: 3, passed: 3, finished: true });
  assert.equal(run('state.idx'), 1, '듣던 문장 그대로');
  assert.equal(reviewState.starts, 1, '📤 복습 시작');
  assert.equal(reviewState.skips, 0);
  assert.equal(els['review-top'].hidden, true, '남은 복습이 없으면 단추를 거둔다');
  assert.equal(run('state.reviewOpen'), false);
});

test('🔁 단추로 열고 「나중에」로 닫으면 건너뛴 것으로 세고 단추는 남는다 · 하다가 닫으면 안 센다', () => {
  const { run, els, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3)];
  run('state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""}]; settings.reviewCount = 3; state.open = true; updateReviewChip(); tapReviewChip();');
  reviewCalls[0].onDone({ started: false, done: 0, passed: 0, finished: false });
  assert.equal(reviewState.skips, 1);
  assert.equal(reviewState.starts || 0, 0, '시작 안 함');
  assert.equal(run('state.reviewOpen'), false);
  assert.equal(els['view-player'].inert, false, 'inert 해제');
  assert.equal(els['review-top'].hidden, false, '단추는 그대로 — 마음이 바뀌면 다시 누른다');

  run('tapReviewChip();');
  assert.equal(reviewCalls.length, 2, '다시 누르면 다시 열린다');
  reviewCalls[1].onDone({ started: true, done: 2, passed: 1, finished: false }); // 두 문장 하다가 닫음
  assert.equal(reviewState.skips, 1, '하다 만 것은 건너뛴 게 아님');
  assert.equal(reviewState.starts, 1);
});

test('🔁 하루 한 번 — 그날 처음 🧩 퍼즐을 끝낸 뒤 단추가 통통 튀며 말풍선 3초 (단추가 있을 때만 · v472)', async () => {
  const { run, els, reviewState, puzzleCalls, reviewCalls } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3)];
  run(`${cues5} settings.reviewCount = 3; state.open = true; updateReviewChip();`);
  let went = 0;
  run('state.puzzlePool = [state.cues[0]];');
  run('startPuzzle(() => { globalThis.__went = (globalThis.__went || 0) + 1; });');
  puzzleCalls[0].opts.onClose({ solved: false, wrong: 3 });
  went = run('globalThis.__went');
  assert.equal(went, 1, '원래 하려던 이동을 먼저 이어 간다');
  assert.equal(reviewState.nudges, 1, '📤 단추 알림');
  assert.ok(els['review-top'].classList.contains('is-nudge'), '단추가 통통');
  assert.equal(els['review-top-tip'].hidden, false, '말풍선');
  assert.match(els['review-top-tip'].textContent, /황금 볼/, '황금 볼을 아직 안 받은 날');
  assert.equal(reviewCalls.length, 0, '알림만 — 복습 창은 열지 않는다');
  await new Promise((r) => setTimeout(r, 3100));
  assert.equal(els['review-top-tip'].hidden, true, '3초 뒤 저절로 사라진다(거절 단추 없음)');
  assert.ok(!els['review-top'].classList.contains('is-nudge'));

  // 같은 날 둘째 퍼즐 — 다시 알리지 않는다
  run('state.puzzlePool = [state.cues[1]]; startPuzzle(() => {});');
  puzzleCalls[1].opts.onClose({ solved: false, wrong: 3 });
  assert.equal(reviewState.nudges, 1, '하루 한 번');
  assert.equal(els['review-top-tip'].hidden, true);
});

test('🔁 퍼즐 뒤 알림 — 단추가 없는 영상·그냥 보기면 아껴 두고, 황금 볼을 받은 날은 다른 말', () => {
  let p = loadPlayer();
  p.reviewState.stats = [due(1, { dueAt: '2027-01-01' })]; // 이 영상엔 복습할 문장이 없다
  p.run(`${cues5} settings.reviewCount = 3; state.open = true; updateReviewChip(); state.puzzlePool = [state.cues[0]]; startPuzzle(() => {});`);
  p.puzzleCalls[0].opts.onClose({ solved: false, wrong: 3 });
  assert.equal(p.reviewState.nudges || 0, 0, '단추가 없으면 알림을 쓰지 않는다(다음 퍼즐 몫으로 아낀다)');

  p = loadPlayer();
  p.reviewState.stats = [due(1), due(2)];
  p.reviewState.golden = true;
  p.run(`${cues5} settings.reviewCount = 3; state.open = true; updateReviewChip(); state.puzzlePool = [state.cues[0]]; startPuzzle(() => {});`);
  p.puzzleCalls[0].opts.onClose({ solved: false, wrong: 3 });
  assert.equal(p.reviewState.nudges, 1);
  assert.match(p.els['review-top-tip'].textContent, /복습 문장이 기다려요/, '황금 볼을 이미 받은 날');
  assert.doesNotMatch(p.els['review-top-tip'].textContent, /황금/);

  p = loadPlayer();
  p.reviewState.stats = [due(1), due(2)];
  p.run(`${cues5} settings.reviewCount = 3; state.open = true; updateReviewChip(); state.parentMode = true; state.puzzlePool = [state.cues[0]]; startPuzzle(() => {});`);
  p.puzzleCalls[0].opts.onClose({ solved: false, wrong: 3 });
  assert.equal(p.reviewState.nudges || 0, 0, '그냥 보기');
});

test('🔁 ⚙에서 복습을 끄고 저장하면·그냥 보기를 켜면 단추가 바로 숨는다', () => {
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const save = src.slice(src.indexOf("    settings.reviewCount = Number($('set-review').value);"), src.indexOf("    settings.essayMinutes = Number($('set-essay').value);"));
  assert.ok(save.includes('updateReviewChip();'), '⚙ 저장');
  const pm = src.slice(src.indexOf('function setParentMode(on) {'), src.indexOf('// ───────────────────── 📺 크게 보기'));
  assert.ok(pm.includes('updateReviewChip();'), '그냥 보기 켜고 끄기');
  const { run, els, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(2)];
  run(`${cues5} settings.reviewCount = 3; state.open = true; updateReviewChip();`);
  assert.equal(els['review-top'].hidden, false);
  run('setParentMode(true);');
  assert.equal(els['review-top'].hidden, true, '그냥 보기');
  run('setParentMode(false);');
  assert.equal(els['review-top'].hidden, false, '학습 모드로 돌아오면 다시');
});

test('🔁 문장을 통과하면 ⚡·💰, 회차를 끝내면 ❤️ 회복 (매번) + 🌟 황금 볼 (하루 한 번)', async () => {
  const { run, reviewCalls, reviewState, xpLog, coinLog, itemLog, hpLog, hpState } = loadPlayer();
  hpState.partner = 25;
  hpState.hp[25] = 50;
  reviewState.stats = [due(1), due(2), due(3)];
  run('state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""}]; settings.reviewCount = 3; settings.hp = true; openReviewNow();');
  const o = reviewCalls[0];

  o.onSentence({ start: 1, en: 'a' }, true);
  o.onSentence({ start: 2, en: 'b' }, false);
  assert.deepEqual(reviewState.reviewed, [{ start: 1, passed: true }, { start: 2, passed: false }]);
  assert.equal(xpLog.length, 1, '통과한 문장만 XP');
  assert.equal(coinLog.length, 1);
  o.onSentence({ start: 3, en: 'c' }, false); // 둘째로 못 넘김 — 하나까지만 괜찮다 (v263)

  const given = await o.onFinished(); // 🌟 황금 볼은 DB에서 선점한 뒤에 정해진다
  assert.ok(given.golden > 0, '하루 첫 완주 → 황금 볼');
  assert.ok(given.hp > 0);
  assert.equal(reviewState.rounds, 1);
  assert.equal(reviewState.golden, true);
  assert.ok(itemLog.includes('goldenball'), '가방에 황금 볼');
  assert.equal(itemLog.filter((x) => x === 'stone_english').length, 0, '🔶 영어스톤은 회차를 거의 다 통과해야 — 두 문장 못 넘겼으니 없음 (Codex 6차 #6 · 하나까지는 괜찮다 v263)');
  assert.ok(hpLog.some((d) => d > 0), 'HP 회복');

  // 같은 날 두 번째 회차: 황금 볼만 빠지고 ⚡·💰·❤️는 그대로 (하루에 여러 번 하게 바뀜)
  const before = itemLog.length;
  const hpBefore = hpLog.length;
  run('state.reviewFails = 0; state.reviewKey = "r2";'); // 이번엔 전부 통과한 다른 회차라고 치자
  const again = await o.onFinished();
  assert.equal(again.golden, 0, '황금 볼은 하루 하나');
  assert.equal(again.hp, REWARD.hp, '❤️ 회복은 매번');
  assert.equal(again.xp, REWARD.bonusXp);
  assert.equal(again.coin, REWARD.bonusCoin);
  assert.equal(itemLog.slice(before).filter((x) => x === 'goldenball').length, 0, '황금 볼을 또 주지 않음');
  assert.equal(itemLog.slice(before).filter((x) => x === 'stone_english').length, 1, '🔶 전부 통과한 회차 → 영어스톤 1 (하루 2개까지, 트랜잭션 선점)');
  run('state.reviewFails = 0; state.reviewKey = "r2";');
  const b1 = itemLog.length;
  await o.onFinished(); // 같은 회차(r2)를 다른 창이 또 끝냈다
  assert.equal(itemLog.slice(b1).filter((x) => x === 'stone_english').length, 0, '같은 회차는 한 번만 (Codex 7차 #6)');
  run('state.reviewFails = 0; state.reviewKey = "r3";');
  await o.onFinished(); // 2회차째
  const b2 = itemLog.length;
  run('state.reviewFails = 0; state.reviewKey = "r4";');
  await o.onFinished(); // 3회차째는 하루 상한
  assert.equal(itemLog.slice(b2).filter((x) => x === 'stone_english').length, 0, '하루 2회차까지 — 밀린 문장이 많아도 양으로 못 늘린다');
  assert.ok(hpLog.length > hpBefore, '회복은 실제로 한 번 더 들어간다');
});

test('🔁 중간에 그만뒀으면 남은 문장만 채우면 완주 (1문장만 냄)', () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3), due(4)];
  reviewState.items = 2; // 오늘 이미 2문항 했음 (3문항 회차 중 — 문장이든 단어든)
  run('state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""},{start:4,end:5,en:"d",ko:""}]; settings.reviewCount = 3; openReviewNow();');
  assert.equal(reviewCalls[0].items.length, 1, '한 문장만 더 하면 완주');
});

test('🔁 기록에만 있고 지금 자막에 없는 문장은 건너뛴다 (문장 합치기를 바꾼 경우)', () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(99)]; // 99초 문장은 지금 자막에 없음
  run('state.cues = [{start:1,end:2,en:"a",ko:""}]; settings.reviewCount = 3; openReviewNow();');
  assert.equal(reviewCalls[0].items.length, 1);
  assert.equal(reviewCalls[0].items[0].cue.start, 1);
});

test('🔁 [Codex #7] 자막에 없는 기록이 우선순위 상위를 차지해도 뒤의 멀쩡한 문장이 나온다', () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  // 앞 3개는 "넘긴 문장"이라 우선순위가 가장 높지만 지금 자막에 없다
  reviewState.stats = [
    due(90, { speakSkipped: 2 }), due(91, { speakSkipped: 2 }), due(92, { speakSkipped: 2 }),
    due(1), due(2),
  ];
  run('state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""}]; settings.reviewCount = 3; openReviewNow();');
  assert.equal(reviewCalls.length, 1, '복습이 아예 안 뜨면 안 됨');
  assert.deepEqual(Array.from(reviewCalls[0].items).map((x) => x.cue.start), [1, 2]); // vm 배열 복사 후 비교
});

test('🔁 [Codex #9] ⚙ 연습 중에는 학습 시간이 쌓이지 않는다', async () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1, { lastAt: 5 })];
  run('state.cues = [{start:1,end:2,en:"a",ko:""}]; settings.reviewCount = 3; startReviewNow();');
  await tick(); // 단어 목록을 다시 읽은 뒤에 열린다
  assert.equal(reviewCalls.length, 1);
  assert.equal(reviewCalls[0].practice, true);
  assert.equal(run('state.practiceOpen'), true, '연습 표시가 켜져야 시간·기록이 안 쌓임');
  reviewCalls[0].onDone({ started: true, done: 1, passed: 1, finished: true });
  assert.equal(run('state.practiceOpen'), false, '끝나면 꺼짐');
  assert.equal(reviewState.reviewed.length, 0, '연습은 복습 진도를 건드리지 않음');
});

test('🔁 복습 중에는 플레이어 단축키가 먹지 않는다', () => {
  const { run } = loadPlayer();
  run('state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = 0; state.reviewOpen = true;');
  run('onKeyDown({ key: "ArrowRight", target: { tagName: "BODY" }, preventDefault() {} })');
  assert.equal(run('state.idx'), 0);
});

// ── 🎯 말하기 단어별 결과 ──

test('🎯 미달이면 단어별 결과를 보여주고, 못 말한 단어만 누를 수 있다', async () => {
  const miss = { passed: false, method: 'speech', transcript: 'i walking the door', score: { matched: 4, total: 6, ratio: 0.66 } };
  const { run, els } = loadPlayerWithSpeak([miss]);
  run('state.cues = [{start:0,end:2,en:"I was walking through the door.",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  run('video.currentTime = 2; onCueEnd()');
  run('skipShadowWait()'); await tick();
  const box = els['shadow-words'];
  assert.equal(box.hidden, false, '단어별 결과가 보여야 함');
  assert.equal(box.children.length, 6);
  assert.deepEqual(box.children.map((c) => c.textContent), ['I', 'was', 'walking', 'through', 'the', 'door.']);
  // 맞은 단어는 누를 수 없고(disabled), 못 말한 단어만 누를 수 있다
  assert.deepEqual(box.children.map((c) => !!c.disabled), [true, false, true, false, true, true]);
  assert.ok(box.children[1].className.includes('miss'));
  assert.ok(box.children[0].className.includes('ok'));
});

test('🎯 못 말한 단어를 누르면 그 구간만 재생하고 자동 진행이 미뤄진다', async () => {
  const miss = { passed: false, method: 'speech', transcript: 'i the door', score: { matched: 3, total: 6, ratio: 0.5 } };
  const { run, els, video, ctx } = loadPlayerWithSpeak([miss]);
  ctx.wordTimings = realWordTimings; // 단어 시간은 실제 모듈로 (글자 수 비례 추정)
  run('state.cues = [{start:0,end:3,en:"I was walking through the door.",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  run('video.currentTime = 3; onCueEnd()');
  run('skipShadowWait()'); await tick();
  const box = els['shadow-words'];
  const before = run('state.shadowTimer');
  box.children[1]._fire('click', { stopPropagation() {}, preventDefault() {} }); // "was"
  assert.ok(run('state.wordPlayUntil') > 0, '그 단어 끝에서 멈추도록 예약');
  assert.ok(video.currentTime < 3, '문장 앞쪽 그 단어 위치로 이동');
  assert.equal(video.paused, false);
  assert.notEqual(run('state.shadowTimer'), before, '자동 진행 타이머가 다시 세어짐');

  // 단어 끝에 닿으면 멈추고, 문장 상태는 건드리지 않는다
  run(`video.currentTime = state.wordPlayUntil + 0.01; onTick();`);
  assert.equal(video.paused, true);
  assert.equal(run('state.wordPlayUntil'), 0);
  assert.equal(run('state.idx'), 0, '다음 문장으로 넘어가지 않음');
});

test('🎯 소리 길이로만 판정한 기기(인식 없음)에서는 단어별 결과를 숨긴다', async () => {
  const energy = { passed: false, method: 'energy', transcript: '', score: null };
  const { run, els } = loadPlayerWithSpeak([energy]);
  run('state.cues = [{start:0,end:2,en:"I was walking.",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  run('video.currentTime = 2; onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.equal(els['shadow-words'].hidden, true);
});

test('🎯 [Codex #1] 단어를 눌러도 결과 화면이 닫히거나 다음 문장으로 넘어가지 않는다', async () => {
  const miss = { passed: true, method: 'speech', transcript: 'i the door', score: { matched: 3, total: 6, ratio: 0.5 } };
  const { run, els, video, ctx } = loadPlayerWithSpeak([miss]);
  ctx.wordTimings = realWordTimings;
  run('state.cues = [{start:0,end:3,en:"I was walking through the door.",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  run('video.currentTime = 3; onCueEnd()');
  run('skipShadowWait()'); await tick();

  const box = els['shadow-words'];
  const overlay = els['shadow-overlay'];
  const stopped = clickWithBubble(box.children[1], overlay); // "was" — 부모까지 전파시켜 본다
  assert.equal(stopped, true, '전파를 막아야 함');
  assert.equal(run('state.idx'), 0, '다음 문장으로 넘어가면 안 됨');
  assert.ok(run('state.wordPlayUntil') > 0, '단어 재생이 살아 있어야 함');
});

test('🎯 [Codex #2] 단어를 다 들은 뒤에야 자동 진행 대기가 시작된다', async () => {
  const miss = { passed: true, method: 'speech', transcript: 'i the door', score: { matched: 3, total: 6, ratio: 0.5 } };
  const { run, els, video, ctx } = loadPlayerWithSpeak([miss]);
  ctx.wordTimings = realWordTimings;
  run('state.cues = [{start:0,end:3,en:"I was walking through the door.",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  run('video.currentTime = 3; onCueEnd()');
  run('skipShadowWait()'); await tick();

  els['shadow-words'].children[1]._fire('click', { stopPropagation() {}, preventDefault() {} });
  assert.equal(run('state.shadowTimer'), null, '듣는 동안에는 대기 타이머가 없어야 함');
  assert.ok(run('state.wordPlayGuard'), '재생이 끝나지 않을 때를 대비한 안전장치');

  run('video.currentTime = state.wordPlayUntil + 0.01; onTick();');
  assert.equal(video.paused, true, '단어 끝에서 멈춤');
  assert.equal(run('state.wordPlayUntil'), 0);
  assert.equal(run('state.wordPlayGuard'), null, '안전장치 정리');
  assert.ok(run('state.shadowTimer'), '이제서야 자동 진행 대기 시작');
  assert.equal(run('state.idx'), 0);
});

test('🎯 [Codex #5] 기록에는 화면 토큰이 아니라 실제로 못 말한 단어를 남긴다', async () => {
  const miss = { passed: false, method: 'speech', transcript: 'a well face', score: { matched: 3, total: 4, ratio: 0.75 } };
  const { run, missedLog } = loadPlayerWithSpeak([miss]);
  run('state.cues = [{start:0,end:2,en:"A well-known face.",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  run('video.currentTime = 2; onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.deepEqual(Array.from(missedLog[0]), ['known'], 'wellknown 같은 합성 단어가 아니라 실제 누락 단어'); // vm 배열이라 복사 후 비교
});

test('🔤 [Codex #1] 단어를 푼 회차도 문항 수에 세어 다음 회차가 짧아지지 않는다', () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3), due(4)];
  vocabStub(reviewState, [{ word: 'brave', meaning: '용감한', views: 3, box: 0, dueAt: '' }, { word: 'x', meaning: '느린', views: 3 }]);
  run('state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""},{start:4,end:5,en:"d",ko:""}]; settings.reviewCount = 3;');
  run('state.vocabViews = ' + JSON.stringify([{ word: 'brave', meaning: '용감한', views: 3, box: 0, dueAt: '' }, { word: 'x', meaning: '느린', views: 3, box: 0, dueAt: '' }]) + '; openReviewNow();');
  const o = reviewCalls[0];
  assert.equal(o.items.length, 3, '문장 2 + 단어 1');
  assert.equal(Array.from(o.items).filter((it) => it.type === 'word').length, 1);

  // 문장 2개 + 단어 1개를 끝내면 오늘 문항 수가 3이 되어야 한다
  o.onSentence({ start: 1, en: 'a' }, true);
  o.onSentence({ start: 2, en: 'b' }, true);
  o.onWord(Array.from(o.items).find((it) => it.type === 'word'), true);
  assert.equal(reviewState.items, 3, '단어도 회차 진행 수에 들어가야 함');
  assert.equal(run('track.todayReviewItems() % settings.reviewCount'), 0, '다음 회차는 처음부터 3문항');
});

// ── ✍️ 받아쓰기 ──

test('✍️ 익숙해진 문장(box 1+) 하나가 받아쓰기로 바뀐다', () => {
  const { run, ctx, reviewCalls, reviewState } = loadPlayer();
  ctx.state = ctx.state || {};
  reviewState.stats = [
    due(1, { box: 0, en: 'I was walking through the door.' }),
    due(2, { box: 2, en: 'He was very brave that day.', missed: { brave: 2 } }),
    due(3, { box: 1, en: 'She walked into the room.' }),
  ];
  run(`state.cues = [
    {start:1,end:4,en:"I was walking through the door.",ko:""},
    {start:2,end:5,en:"He was very brave that day.",ko:""},
    {start:3,end:6,en:"She walked into the room.",ko:""}
  ]; settings.reviewCount = 3; state.vocab = { known: VOCAB_KNOWN }; openReviewNow();`);
  assert.equal(reviewCalls.length, 1);
  const items = Array.from(reviewCalls[0].items);
  const dict = items.filter((it) => it.type === 'dictation');
  assert.equal(dict.length, 1, '회차당 최대 1개');
  assert.ok((dict[0].rec.box || 0) >= 1, '처음 만나는 문장(box 0)은 따라 말하기로 남는다');
  assert.ok(dict[0].blanks.length >= 1);
  assert.ok(Array.isArray(dict[0].words) && dict[0].words.length > 0);
});

test('✍️ 전부 처음 만나는 문장이면 받아쓰기를 내지 않는다', () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1, { box: 0, en: 'I was walking through the door.' }), due(2, { box: 0, en: 'He was very brave.' })];
  run(`state.cues = [{start:1,end:4,en:"I was walking through the door.",ko:""},{start:2,end:5,en:"He was very brave.",ko:""}];
    settings.reviewCount = 3; state.vocab = { known: VOCAB_KNOWN }; openReviewNow();`);
  const items = Array.from(reviewCalls[0].items);
  assert.equal(items.filter((it) => it.type === 'dictation').length, 0);
});

test('✍️ 단어장이 없으면 받아쓰기 없이 평소대로', () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1, { box: 3, en: 'He was very brave that day.' })];
  run(`state.cues = [{start:1,end:4,en:"He was very brave that day.",ko:""}];
    settings.reviewCount = 3; state.vocab = null; openReviewNow();`);
  const items = Array.from(reviewCalls[0].items);
  assert.equal(items.filter((it) => it.type === 'dictation').length, 0);
  assert.equal(items[0].type, 'sentence');
});

test('✍️ 받아쓰기 결과는 문장 복습과 같은 라이트너 규칙을 탄다', () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1, { box: 2, en: 'He was very brave that day.' })];
  run(`state.cues = [{start:1,end:4,en:"He was very brave that day.",ko:""}];
    settings.reviewCount = 3; state.vocab = { known: VOCAB_KNOWN }; openReviewNow();`);
  const o = reviewCalls[0];
  const dict = Array.from(o.items).find((it) => it.type === 'dictation');
  assert.ok(dict, '받아쓰기가 만들어져야 함');
  o.onDictation(dict, true);
  assert.deepEqual(reviewState.reviewed.map((r) => r.passed), [true], 'track.review로 기록');
});

// ── ⚙ 설정 ──

test('⚙ 따라 말하기 시간을 바꾸고 다시 열어도 선택이 유지된다', () => {
  const { run, els } = loadPlayer();
  // 2.0을 고르면 Number("2") = 2로 저장되고, 다시 열 때 String(2) = "2"로 복원된다.
  // 옵션 value가 "2.0"이면 여기서 선택이 풀려 아무것도 안 고른 것처럼 보였다.
  run('settings.shadowFactor = 2; initSettingsDialog();');
  assert.equal(els['set-shadow-factor'].value, '2');
  run('settings.shadowFactor = 1; initSettingsDialog();');
  assert.equal(els['set-shadow-factor'].value, '1');
  run('settings.shadowFactor = 1.5; initSettingsDialog();');
  assert.equal(els['set-shadow-factor'].value, '1.5');
});

test('⚙ 기본값: 따라 말하기 시간 ×2.0, 말하기 결과 3초', () => {
  const { run } = loadPlayer();
  assert.equal(run('loadSettings().shadowFactor'), 2);
  assert.equal(run('loadSettings().resultPause'), 3);
});

test('⚙ 말하기 결과 보는 시간은 1~5초로 제한된다', () => {
  const { run } = loadPlayer();
  run('settings.resultPause = 3;');
  assert.equal(run('resultPauseMs()'), 3000);
  run('settings.resultPause = 5;');
  assert.equal(run('resultPauseMs()'), 5000);
  run('settings.resultPause = 99;');
  assert.equal(run('resultPauseMs()'), 5000, '위로 잘림');
  run('settings.resultPause = 0;');
  assert.equal(run('resultPauseMs()'), 1000, '아래로 잘림');
  run('settings.resultPause = undefined;');
  assert.equal(run('resultPauseMs()'), 3000, '값이 없으면 기본 3초');
});

// ── 연습·복습 뒤 영상 자리 되돌리기 ──

test('⚔️ 배틀 연습이 끝나면 보던 자리로 돌아온다 (배틀 문장 위치가 아니라)', () => {
  const { run, video, battleCalls, ctx } = loadPlayer();
  ctx.battleState.caught = { 25: 1 };
  run(`state.cues = [
    {start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""},{start:20,end:22,en:"c",ko:""},
    {start:30,end:32,en:"d",ko:""},{start:40,end:42,en:"e",ko:""}
  ]; state.item = { id: "x" }; state.idx = -1;`);
  run('goTo(4)');                      // 아이는 5번째 문장에서 학습 중
  video.currentTime = 41;
  run('state.characters = [{ id: 25, ko: "피카츄", url: "x" }]; startBattlePractice()');
  assert.equal(battleCalls.length, 1);

  // 배틀이 앞쪽 문장을 들려줘서 영상이 과거로 갔다고 치고
  video.currentTime = 11;
  run('state.idx = 1;');
  battleCalls[0].onDone({ outcome: 'declined', opponent: battleCalls[0].opponent, turns: 0 });
  assert.equal(run('state.idx'), 4, '원래 문장으로');
  assert.equal(video.paused, true);
});

test('🧩 퍼즐 연습도 끝나면 보던 자리로', () => {
  const { run, video, puzzleCalls } = loadPlayer();
  run('state.cues = [{start:0,end:2,en:"one two three",ko:""},{start:10,end:12,en:"b",ko:""},{start:20,end:22,en:"c",ko:""}]; state.item = { id: "x" }; state.idx = -1;');
  run('goTo(2)');
  video.currentTime = 21;
  run('startPuzzleNow()');
  assert.equal(puzzleCalls.length, 1);
  video.currentTime = 1; run('state.idx = 0;'); // 퍼즐이 앞 문장을 들려줌
  puzzleCalls[0].opts.onClose({ solved: true, wrong: 0 });
  assert.equal(run('state.idx'), 2, '원래 문장으로');
});

test('🔁 복습이 끝나도 보던 자리로 (이어보기 위치가 복습 문장으로 바뀌지 않게)', () => {
  const { run, video, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3)];
  run(`state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""},{start:50,end:52,en:"z",ko:""}];
    settings.reviewCount = 3; state.item = { id: "x" }; state.idx = -1;`);
  run('goTo(3)');                      // 이어보기: 마지막 문장
  video.currentTime = 51;
  run('openReviewNow();');
  assert.equal(reviewCalls.length, 1);
  video.currentTime = 2; run('state.idx = 0;'); // 복습이 앞 문장들을 들려줌
  reviewCalls[0].onDone({ started: true, done: 3, passed: 3, finished: true });
  assert.equal(run('state.idx'), 3, '이어보던 문장으로');
});

test('자리 되돌리기: 그 사이 콘텐츠가 바뀌었으면 건드리지 않는다', () => {
  const { run, video } = loadPlayer();
  run('state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.item = { id: "A" }; state.idx = 1;');
  const spot = run('rememberSpot()');
  run('state.item = { id: "B" }; state.idx = 0;');
  run(`restoreSpot(${JSON.stringify({ itemId: 'A', idx: 1, time: 11 })})`);
  assert.equal(run('state.idx'), 0, '다른 콘텐츠면 그대로');
  assert.equal(spot.itemId, 'A');
});

test('✍️ v318 아빠 교정: ⚡💰는 🎤를 해 봤을 때만 · 🎤 통과 🔶는 문장마다 한 번·하루 2개 · 내 에세이: 넘어갈 때 🎤 했나 기록 · 통과 🔶', async () => {
  const { run, essayCalls, essayState, xpLog, coinLog, itemLog, ctx } = loadPlayer();
  const marks = [];
  const entries = [
    { id: 'e1', date: '2026-10-20', written: 'i like cat', coachFix: 'I like cats.', readAt: 0 },
    { id: 'e2', date: '2026-10-20', written: 'he go school', coachFix: 'He goes to school.', readAt: 0 },
    { id: 'e3', date: '2026-10-21', written: 'me happy', coachFix: 'I am happy.', readAt: 0 },
  ];
  ctx.markEssayRead = async (id, date, how) => { marks.push({ id, date, how }); return true; };
  // 보상 규칙은 회차 안에서 문장마다 — 세 문장 회차를 바로 연다 (v336부터 maybeCoachFix는 한 문장만 고른다 — 아래 v336 시험)
  run(`startCoachFix(${JSON.stringify(entries)})`);
  const o = essayCalls.at(-1);
  assert.equal(o.mode, 'coach');
  const [x0, c0] = [xpLog.length, coinLog.length];
  o.onRead({ ...o.prompts[0] }); // 🎤를 안 누르고 넘김
  assert.deepEqual(marks.at(-1), { id: 'e1', date: '2026-10-20', how: 'skip' });
  assert.deepEqual([xpLog.length, coinLog.length], [x0, c0], '그냥 넘기면 ⚡💰 없음');
  o.onRead({ ...o.prompts[1], said: 'try' });
  assert.equal(marks.at(-1).how, 'try');
  assert.deepEqual([xpLog.length, coinLog.length], [x0 + 1, c0 + 1], '🎤를 해 봤으면 ⚡💰');
  // 🔶 — 문장마다 한 번 · 하루 2개 · 받은 것은 이름으로
  const stones = () => itemLog.filter((x) => x === 'stone_english').length;
  const s0 = stones();
  assert.equal(await o.onPass(o.prompts[0]), '🔶 영어스톤 +1');
  assert.equal(await o.onPass(o.prompts[0]), '', '같은 문장은 한 번');
  assert.equal(await o.onPass(o.prompts[1]), '🔶 영어스톤 +1');
  assert.equal(await o.onPass(o.prompts[2]), '', '하루 2개까지');
  assert.equal(stones(), s0 + 2);
  assert.deepEqual(essayState.sayKeys, ['coach|2026-10-20|e1', 'coach|2026-10-20|e2']);
  assert.equal(JSON.stringify(essayState.sayEntries[0]), JSON.stringify({ date: '2026-10-20', id: 'e1' }), '그 글의 받은 표시를 남기도록 글을 넘긴다 (Codex 124차 #1)');
  // 저장 실패 → null(같은 문장을 다시 통과하면 다시) · 창을 닫을 때 한 번 더 (Codex 124차 #2)
  essayState.sayKeys = [];
  essayState.sayFail = true;
  assert.equal(await o.onPass(o.prompts[2]), null);
  assert.equal(JSON.stringify(run('state.essaySayRetry').map((x) => x.key)), JSON.stringify(['coach|2026-10-21|e3']));
  assert.equal(await o.onPass(o.prompts[2]), null);
  assert.equal(run('state.essaySayRetry').length, 1, '같은 몫은 한 번만 적어 둔다');
  essayState.sayFail = false;
  const s1 = stones();
  o.onDone({});
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(stones(), s1 + 1, '창을 닫을 때 다시 받는다');
  assert.equal(run('state.essaySayRetry').length, 0);
  // 내 에세이 — 넘어갈 때 🎤 했나를 오늘 날짜로 · 통과 🔶 열쇠는 self|날짜|글 id
  const cues = [
    { start: 0, end: 3, en: "I can't believe I just caught a Gengar in the tall grass!", ko: '내가 팬텀을 잡다니!' },
    { start: 10, end: 13, en: 'I want to play with my best friend at the playground today.', ko: '오늘 친구와 놀고 싶어.' },
    { start: 20, end: 23, en: 'We will go to the park after school and play soccer.', ko: '방과 후에 공원에 갈 거야.' },
  ];
  ctx.track.statsList = () => cues.map((c) => ({ ...c, done: true, box: 1, lastAt: 1 }));
  run(`state.cues = ${JSON.stringify(cues)}; state.idx = 0; startEssay(false, null);`);
  const e = essayCalls.at(-1);
  assert.notEqual(e.mode, 'coach');
  const it = { rec: e.prompts[0].rec, frame: e.prompts[0].frame, result: { raw: 'x', fixed: 'X.', notes: [] } };
  e.onWritten(it); // 글이 적힌 날을 들고 있다
  assert.equal(it.essayDay, '2026-09-14');
  ctx.track.dailyDate = () => '2026-09-15'; // 쓰고 나서 자정을 넘겼다 — 기록·🔶 표시는 쓴 날로 (Codex 124차)
  e.onSaid({ ...it });
  e.onSaid({ ...it, said: 'pass' });
  assert.deepEqual(essayState.said.map((s) => [s.date, s.how]), [['2026-09-14', 'skip'], ['2026-09-14', 'pass']]);
  assert.ok(essayState.said.every((s) => s.id && s.id === essayState.said[0].id));
  essayState.sayKeys = [];
  assert.equal(await e.onPass(it), '🔶 영어스톤 +1');
  assert.ok(essayState.sayKeys[0].startsWith('self|2026-09-14|'));
  assert.equal(essayState.sayEntries.at(-1).date, '2026-09-14');
  e.onDone({});
});

test('👨‍👩‍👦 v336 아빠 교정은 그날 에세이를 다 쓴 바로 뒤에 한 문장 — 가장 최근에 고친 안 읽은 글 · 읽은 글·교정 없는 글은 안 고름 · 닫으면 보던 것을 이어 감 · 없으면 바로 이어 감 · 한 콘텐츠에 한 번', async () => {
  const { run, essayCalls, ctx } = loadPlayer();
  const list = [
    { id: 'e1', date: '2026-10-20', written: 'i like cat', coachFix: 'I like cats.', readAt: 0 },
    { id: 'e2', date: '2026-10-21', written: 'he go school', coachFix: 'He goes to school.', readAt: 0 },
    { id: 'e3', date: '2026-10-22', written: 'me happy', coachFix: 'I am happy.', readAt: 5 },
    { id: 'e4', date: '2026-10-22', written: 'no fix yet', readAt: 0 },
  ];
  ctx.listEssays = async () => list;
  let cont = 0;
  ctx.__then = () => { cont += 1; };
  assert.equal(await run('maybeCoachFix(__then)'), true);
  const o = essayCalls.at(-1);
  assert.equal(o.mode, 'coach');
  assert.deepEqual(o.prompts.map((p) => p.id), ['e2'], '한 문장 — 가장 최근에 고친 안 읽은 글(읽은 e3·교정 없는 e4는 빼고)');
  assert.equal(cont, 0, '읽는 동안은 안 이어 감');
  o.onDone({});
  assert.equal(cont, 1, '닫으면 보던 것을 이어 감');
  assert.equal(await run('maybeCoachFix(__then)'), false, '한 콘텐츠에 한 번');
  assert.equal(cont, 2, '안 열면 바로 이어 감');
  const n = essayCalls.length;
  run('state.coachFixDone = false;');
  ctx.listEssays = async () => list.map((e) => ({ ...e, readAt: 9 }));
  assert.equal(await run('maybeCoachFix(__then)'), false);
  assert.deepEqual([essayCalls.length, cont], [n, 3], '안 읽은 교정이 없으면 열지 않고 이어 감');
  ctx.listEssays = async () => { throw new Error('막힘'); };
  assert.equal(await run('maybeCoachFix(__then)'), false);
  assert.equal(cont, 4, '기록을 못 읽어도 이어 감');
  // 영상을 열 때는 받아만 두고 띄우지 않는다
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const open = src.slice(src.indexOf('    const myItem = state.item;\n    // 👨‍👩‍👦 아빠 교정은 받아만 둔다'), src.indexOf("  video.addEventListener('loadedmetadata', state.onMeta, { once: true });"));
  assert.ok(open.includes('syncCoachFixes().catch(() => {});') && open.includes('updateReviewChip();'));
  assert.ok(!open.includes('maybeCoachFix('), '영상을 열 때는 안 띄운다');
  assert.equal((src.match(/maybeCoachFix\(/g) || []).length, 2, '부르는 곳은 에세이 끝 하나(+ 정의)');
});

test('👨‍👩‍👦 v381 밀린 아빠 교정 — 차례에 셋 이상이면 에세이 뒤 두 문장(가장 최근 둘 · 오래된 것부터) · 붙은 지 7일 지난 것은 차례 밖이라 셈에도 안 듦', async () => {
  const { run, essayCalls, ctx } = loadPlayer();
  const now = Date.now();
  const fx = (id, date, agoDays) => ({ id, date, written: `w ${id}`, coachFix: `W ${id}.`, fixedAt: now - agoDays * 86400000, readAt: 0 });
  ctx.listEssays = async () => [fx('a', '2026-10-28', 3), fx('b', '2026-10-29', 2), fx('c', '2026-10-30', 1), fx('d', '2026-10-30', 1)];
  ctx.__then = () => {};
  assert.equal(await run('maybeCoachFix(__then)'), true);
  assert.deepEqual(essayCalls.at(-1).prompts.map((p) => p.id), ['c', 'd'], `두 문장(COACH_MAX ${COACH_MAX})`);
  essayCalls.at(-1).onDone({});
  run('state.coachFixDone = false;');
  ctx.listEssays = async () => [fx('g1', '2026-10-20', COACH_KEEP_DAYS + 3), fx('g2', '2026-10-21', COACH_KEEP_DAYS + 2), fx('a', '2026-10-30', 1), fx('b', '2026-10-31', 0.5)];
  assert.equal(await run('maybeCoachFix(__then)'), true);
  assert.deepEqual(essayCalls.at(-1).prompts.map((p) => p.id), ['b'], '지나간 둘은 안 셈 → 한 문장');
  essayCalls.at(-1).onDone({});
  run('state.coachFixDone = false;');
  const n = essayCalls.length;
  ctx.listEssays = async () => [fx('g1', '2026-10-20', COACH_KEEP_DAYS + 3)];
  assert.equal(await run('maybeCoachFix(__then)'), false, '지나간 것뿐이면 안 띄움');
  assert.equal(essayCalls.length, n);
});

// v336 에세이 흐름 시험 틀 — 바꿔 쓸 문장 셋 · 안 읽은 아빠 교정 하나 · __cont = 에세이 뒤 영상 이어 가기(센다)
const CUES336 = [
  { start: 0, end: 3, en: "I can't believe I just caught a Gengar in the tall grass!", ko: '내가 팬텀을 잡다니!' },
  { start: 10, end: 13, en: 'I want to play with my best friend at the playground today.', ko: '오늘 친구와 놀고 싶어.' },
  { start: 20, end: 23, en: 'We will go to the park after school and play soccer.', ko: '방과 후에 공원에 갈 거야.' },
];
const FIX336 = [{ id: 'x1', date: '2026-10-24', written: 'i go park', coachFix: 'I went to the park.', readAt: 0 }];
function essayFlow336() {
  const p = loadPlayer();
  p.ctx.track.statsList = () => CUES336.map((c) => ({ ...c, done: true, box: 1, lastAt: 1 }));
  p.ctx.listEssays = async () => FIX336;
  p.ctx.__cont = () => { p.conts = (p.conts || 0) + 1; };
  p.run(`state.cues = ${JSON.stringify(CUES336)}; state.idx = 0; state.item = { id: 'vid' };`);
  return p;
}
const settle336 = () => new Promise((r) => setTimeout(r, 10));

test('👨‍👩‍👦 v336 에세이 흐름 — 오늘 몫을 다 쓰고 닫으면 아빠 교정 한 문장 → 닫으면 영상 이어 감 · 중간에 그만두면·다른 창이 먼저 끝냈으면·연습이면 교정 없이 바로 이어 감', async () => {
  const setup = essayFlow336;
  const settle = settle336;
  // ① 다 씀 → 닫음 → 교정 한 문장 → 닫음 → 이어 감
  const a = setup();
  a.run('startEssay(false, __cont);');
  const e1 = a.essayCalls.at(-1);
  assert.notEqual(e1.mode, 'coach');
  assert.ok(await e1.onFinished(), '오늘 몫 완주(하루 한 번 선점)');
  e1.onDone({});
  await settle();
  const c1 = a.essayCalls.at(-1);
  assert.equal(c1.mode, 'coach', '에세이를 닫자마자 아빠 교정');
  assert.deepEqual(c1.prompts.map((p) => p.id), ['x1']);
  assert.equal(a.conts || 0, 0, '교정을 읽는 동안은 영상 안 이어 감');
  c1.onDone({});
  assert.equal(a.conts, 1, '교정을 닫으면 영상 이어 감');
  // ② 중간에 그만둠(onFinished 없음) → 교정 없이 이어 감
  const b = setup();
  b.run('startEssay(false, __cont);');
  const n = b.essayCalls.length;
  b.essayCalls.at(-1).onDone({});
  await settle();
  assert.deepEqual([b.essayCalls.length, b.conts], [n, 1], '그만두면 교정 없이');
  // ③ 다른 창이 오늘 몫을 먼저 끝냄(선점 실패) → 교정 없이 이어 감
  const c = setup();
  c.run('startEssay(false, __cont);');
  const e3 = c.essayCalls.at(-1);
  c.essayState.done = true;
  assert.equal(await e3.onFinished(), null);
  e3.onDone({});
  await settle();
  assert.equal(c.essayCalls.at(-1), e3, '교정 안 뜸');
  assert.equal(c.conts, 1);
  // ④ ⚙ 연습 — 기록·보상·교정 없음
  const d = setup();
  d.run('startEssay(true, __cont);');
  const e4 = d.essayCalls.at(-1);
  e4.onDone({});
  await settle();
  assert.equal(d.essayCalls.at(-1), e4, '연습 뒤엔 교정 안 뜸');
  assert.equal(d.conts, 1);
});

test('🔍 Codex 140차: 교정 목록을 읽는 사이 같은 영상을 다시 열면(새 회차) 교정도 이어 가기도 없음 · 다른 학습 창이 떴으면 그 창이 맡음 · 끝 화면을 선점 전에 닫아도 선점이 되면 교정(안 되면 그냥 이어 감)', async () => {
  // #1 목록을 읽는 사이 새 회차 — 새 영상 위에 교정이 떠 멈춘 채 남지 않게
  const slow = (p) => { p.ctx.listEssays = () => new Promise((r) => { p.release = () => r(FIX336); }); };
  const a = essayFlow336();
  slow(a);
  a.run('startEssay(false, __cont);');
  const e1 = a.essayCalls.at(-1);
  await e1.onFinished();
  e1.onDone({});
  await settle336();
  assert.equal(typeof a.release, 'function', '교정 목록을 읽는 중');
  a.run("state.item = { id: 'vid' };"); // 같은 영상을 닫았다 다시 열었다 — 새 회차
  a.release();
  await settle336();
  assert.equal(a.essayCalls.at(-1), e1, '새 회차 위에 교정 안 뜸');
  assert.equal(a.conts || 0, 0, '옛 회차의 이어 가기 없음');
  // 그사이 다른 학습 창(복습)이 떴다 — 그 창이 화면을 맡는다(이어 가기로 영상을 틀지 않는다)
  const b = essayFlow336();
  slow(b);
  b.run('startEssay(false, __cont);');
  const e2 = b.essayCalls.at(-1);
  await e2.onFinished();
  e2.onDone({});
  await settle336();
  b.run('state.reviewOpen = true;');
  b.release();
  await settle336();
  assert.deepEqual([b.essayCalls.at(-1) === e2, b.conts || 0], [true, 0]);
  // #2 끝 화면을 선점 전에 닫음 → 선점 결과를 보고 한 번만 정한다
  const c = essayFlow336();
  let claim;
  c.ctx.track.markEssayDone = () => new Promise((r) => { claim = r; });
  c.run('startEssay(false, __cont);');
  const e3 = c.essayCalls.at(-1);
  const f = e3.onFinished();
  e3.onDone({});
  await settle336();
  assert.deepEqual([c.essayCalls.at(-1) === e3, c.conts || 0], [true, 0], '선점을 기다리는 동안은 아무것도 안 함');
  claim(true);
  assert.deepEqual(await f, { xp: 50, coin: 20 });
  await settle336();
  const k = c.essayCalls.at(-1);
  assert.equal(k.mode, 'coach', '선점이 되면 교정 한 문장');
  k.onDone({});
  assert.equal(c.conts, 1, '교정을 닫으면 한 번 이어 감');
  const d = essayFlow336();
  let claim2;
  d.ctx.track.markEssayDone = () => new Promise((r) => { claim2 = r; });
  d.run('startEssay(false, __cont);');
  const e4 = d.essayCalls.at(-1);
  const f2 = e4.onFinished();
  e4.onDone({});
  claim2(false); // 다른 창이 먼저
  assert.equal(await f2, null);
  await settle336();
  assert.deepEqual([d.essayCalls.at(-1) === e4, d.conts], [true, 1], '선점이 안 되면 교정 없이 한 번 이어 감');
});

test('✍️ 에세이: 공부 시간을 채우면 다음 전환에서 열림 (하루 1번, 부모 모드 제외, 보상은 ⚡·💰)', async () => {
  const { run, essayCalls, essayState, xpLog, coinLog, itemLog, video, ctx } = loadPlayer();
  const done = [];
  ctx.track.done = (c) => done.push(c);
  ctx.track.todayDone = () => done.length;
  // 문장 기록: 바꿔 쓸 수 있는 문장 3개 (자막에도 있어야 고른다)
  const cues = [
    { start: 0, end: 3, en: "I can't believe I just caught a Gengar in the tall grass!", ko: '내가 팬텀을 잡다니!' },
    { start: 10, end: 13, en: 'I want to play with my best friend at the playground today.', ko: '오늘 친구와 놀고 싶어.' },
    { start: 20, end: 23, en: 'We will go to the park after school and play soccer.', ko: '방과 후에 공원에 갈 거야.' },
    { start: 30, end: 33, en: 'a b c', ko: '' },
  ];
  ctx.track.statsList = () => cues.slice(0, 3).map((c) => ({ ...c, done: true, box: 1, lastAt: 1 }));
  run(`settings.listenFirst = 0; settings.puzzleEvery = 0; settings.dailyGoal = 0; settings.essayMinutes = 30;
       state.cues = ${JSON.stringify(cues)}; state.idx = 0;`);

  // 30분을 안 채웠으면 예약되지 않는다
  essayState.seconds = 20 * 60;
  run('markDone(state.cues[0])');
  assert.equal(run('state.essayPending'), false, '시간이 모자라면 없음');

  essayState.seconds = 30 * 60;
  run('markDone(state.cues[1])');
  assert.equal(run('state.essayPending'), true, '시간을 채우면 예약');

  run('goTo(2)');
  assert.equal(essayCalls.length, 1, '전환 때 열림');
  assert.equal(run('state.essayOpen'), true);
  assert.equal(run('state.idx'), 0, '에세이가 끝날 때까지 이동하지 않음');
  assert.equal(video.paused, true);

  const o = essayCalls[0];
  assert.equal(o.prompts.length, 3, '문장 3개');
  assert.ok(o.prompts[0].cue, '원문을 들려줄 수 있게 cue가 붙는다');
  assert.equal(typeof (o.known && o.known.has), 'function', '철자 교정용 단어 집합 전달 (vm realm이라 instanceof는 못 씀)');

  // 문장 하나 완성 → 즉시 저장 + ⚡10 💰5
  const wrote = { rec: o.prompts[0].rec, frame: o.prompts[0].frame, result: { raw: 'I got a new bike', fixed: 'I got a new bike.', notes: [{ why: '마침표' }] } };
  o.onWritten(wrote);
  assert.ok(xpLog.includes(10) && coinLog.includes(5), '문장마다 보상');
  assert.equal(essayState.saved.length, 1, '완주 전에도 글이 저장된다 (중간에 그만둬도 안 사라짐)');

  // 같은 문장을 다시 써도 보상은 한 번만 (Codex #2)
  const xpBefore = xpLog.length;
  o.onWritten(wrote);
  assert.equal(xpLog.length, xpBefore, '같은 문장으로 보상을 두 번 받지 않는다');
  assert.equal(essayState.saved.length, 1, '글은 덮어쓴다');

  // 전부 완성 → ⚡50 💰20 + 기록 저장
  const reward = await o.onFinished(); // 완주 보상도 "하루 한 번"을 선점한 뒤에 정해진다
  assert.deepEqual(reward, { xp: 50, coin: 20 });
  assert.ok(xpLog.includes(50) && coinLog.includes(20));
  assert.ok(itemLog.includes('stone_english'), '🔶 영어스톤 +1 (에세이 완주, 하루 1번)');
  assert.equal(essayState.done, true, '오늘 썼다고 기록');
  assert.equal(essayState.saved[0].fixed, 'I got a new bike.', '고친 글도 남긴다');

  o.onDone({ started: true, done: 3, finished: true });
  assert.equal(run('state.essayOpen'), false);
  await new Promise((r) => setTimeout(r, 10)); // (v336) 다 쓴 날은 아빠 교정이 있는지 저장소를 한 번 보고 나서 이어 간다
  assert.equal(run('state.idx'), 2, '끝나면 원래 가려던 문장으로 이어감');

  // 하루 1번 — 이미 썼으면 다시 예약되지 않는다
  run('state.essaySuggested = false; markDone(state.cues[2])');
  assert.equal(run('state.essayPending'), false);

  // 부모 모드에서는 아예 없음
  essayState.done = false;
  run('state.essaySuggested = false; state.parentMode = true; markDone(state.cues[3])');
  assert.equal(run('state.essayPending'), false, '👀 그냥 보기에서는 없음');
});

test('✍️ 에세이: ⚙에서 끄면 열리지 않고, 쓸 문장이 없어도 열리지 않는다', () => {
  const { run, essayCalls, essayState, ctx } = loadPlayer();
  ctx.track.done = () => {};
  ctx.track.todayDone = () => 3;
  ctx.track.statsList = () => [];
  essayState.seconds = 60 * 60;
  run('settings.listenFirst = 0; settings.puzzleEvery = 0; settings.dailyGoal = 0; settings.essayMinutes = 0; state.cues = [{start:0,end:2,en:"a b c",ko:""}]; state.idx = 0;');
  run('markDone(state.cues[0])');
  assert.equal(run('state.essayPending'), false, '끔이면 없음');

  run('settings.essayMinutes = 30; state.essaySuggested = false; markDone(state.cues[0])');
  assert.equal(run('state.essayPending'), false, '바꿔 쓸 문장이 없으면 없음');
  assert.equal(essayCalls.length, 0);
});

test('✍️ 에세이: 콘텐츠를 닫는 중이면 이어가기(goTo)를 하지 않는다', () => {
  const { run, essayCalls, essayState, ctx } = loadPlayer();
  const done = [];
  ctx.track.done = (c) => done.push(c);      // markDone은 "오늘 한 문장 수"가 늘어야 보상 단계로 간다
  ctx.track.todayDone = () => done.length;
  ctx.track.statsList = () => [
    { start: 0, end: 3, en: 'I want to play with my best friend at the playground today.', ko: '', done: true, box: 1, lastAt: 1 },
  ];
  essayState.seconds = 30 * 60;
  run(`settings.listenFirst = 0; settings.puzzleEvery = 0; settings.dailyGoal = 0; settings.essayMinutes = 30;
       state.cues = [{start:0,end:3,en:"I want to play with my best friend at the playground today.",ko:""},{start:10,end:13,en:"a b c",ko:""}]; state.idx = 0;`);
  run('markDone(state.cues[0])');
  run('goTo(1)');
  assert.equal(essayCalls.length, 1, '에세이가 열림');

  // 콘텐츠가 닫히는 상황 (closeMedia → abortEssay → onDone)
  run('state.open = false');
  essayCalls[0].onDone({ started: true, done: 0, finished: false });
  assert.equal(run('state.idx'), 0, '정리 중에는 문장을 옮기지 않는다');
  assert.equal(run('state.essayOpen'), false);
});

test('🎤 한 번 더 읽기: 통과해도 영어를 보여주며 다시 읽게 하고, 그 다음에 넘어간다', async () => {
  const first = { passed: true, method: 'speech', transcript: 'a b', score: { matched: 1, total: 2, ratio: 0.5 } };
  const second = { passed: true, method: 'speech', transcript: 'a b', score: { matched: 2, total: 2, ratio: 1 } };
  const { run, els, xpLog, ctx } = loadPlayerWithSpeak([first, second]);
  const reread = [];
  ctx.track.rereadScore = (cue, score) => reread.push(score.ratio);
  run('settings.rereadMode = "always"; settings.resultPause = 1; state.repeatIdx = 0; state.cues = [{start:0,end:2,en:"a b",ko:""},{start:10,end:12,en:"c",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  assert.equal(run('state.speakPassed'), true, '첫 판정은 통과');
  const xpAfterFirst = xpLog.length;

  await new Promise((r) => setTimeout(r, 1300)); // 결과를 본 뒤 → 한 번 더 읽기 시작
  assert.ok(run('state.speakRun'), '두 번째 읽기가 시작됨');
  assert.equal(run('state.rereadDone'), true);
  assert.equal(els['shadow-msg'].textContent, '🎤 이번엔 정확히 한 번 더!');
  assert.equal(els['shadow-sub'].textContent, 'a b', '영어 문장을 보여준다');
  assert.equal(run('state.idx'), 0, '아직 다음 문장으로 안 감');

  run('skipShadowWait()'); await tick();
  assert.deepEqual(reread, [1], '더 잘 읽은 점수만 기록에 반영 (시도 횟수는 그대로)');
  assert.equal(xpLog.length, xpAfterFirst, '두 번째 읽기에는 XP를 또 주지 않는다');

  await new Promise((r) => setTimeout(r, 1300));
  assert.equal(run('state.idx'), 1, '두 번째 읽기까지 끝나면 다음 문장');
});

test('🎤 한 번 더 읽기: 끔·부모 모드·인식 없는 판정에서는 안 나온다', async () => {
  const energy = { passed: true, method: 'energy', transcript: '', score: null };
  const { run } = loadPlayerWithSpeak([energy]);
  run('settings.rereadMode = "always"; settings.resultPause = 1; state.repeatIdx = 0; state.cues = [{start:0,end:2,en:"a b",ko:""},{start:10,end:12,en:"c",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  run('onCueEnd()');
  run('skipShadowWait()'); await tick();
  await new Promise((r) => setTimeout(r, 1300));
  assert.equal(run('state.idx'), 1, '소리 길이로만 판정됐으면 보여줄 게 없으니 바로 다음');
  assert.equal(run('state.rereadDone'), false);
});

// ───────────────────── 🔤 단어 이어 주기 (2026-09-19) ─────────────────────
// 규칙(몇 개 모이면 여는지·무엇을 내는지)은 match.test.js에서 본다.
// 여기서는 **학습 흐름에 제대로 걸리는지**만 본다 — 규칙이 맞아도 배선이 빠지면 영영 안 열린다
// (에세이 v50에서 실제로 겪었다: 규칙 테스트는 통과했는데 화면에서 버튼이 죽어 있었다).
//
// maybeMatch는 **비동기**다: 단어 기록은 track이 IndexedDB에 직접 쓰므로, 메모리 사본을 믿지 않고
// 저장소에서 다시 읽고 판단한다. 그래서 테스트도 한 틱 기다린다.

/** 게임에 쓸 수 있는 단어장 기록 n개 */
function vocabList(n, extra = {}) {
  const letter = (i) => String.fromCharCode(97 + Math.floor(i / 26)) + String.fromCharCode(97 + (i % 26));
  return Array.from({ length: n }, (_, i) => ({ word: `zz${letter(i)}`, meaning: `뜻${i}`, views: 3, ...extra }));
}
/** 저장소에 단어를 넣어 둔다 (refreshVocabViews가 여기서 읽어 간다) */
function setVocab(stub, list) {
  stub.length = 0;
  stub.push(...list);
}
// tick()은 파일 위쪽(411행)에 이미 있다 — 같은 용도로 쓴다

test('🔤 새 단어가 20개 모이면 문장을 끝낼 때 한 판이 걸린다', async () => {
  const { run, vocabViewsStub } = loadPlayer();
  setVocab(vocabViewsStub, vocabList(19));
  run(`${cues5} maybeMatch();`);
  await tick();
  assert.equal(run('state.matchPending'), null, '19개로는 안 걸린다');

  setVocab(vocabViewsStub, vocabList(20));
  run('maybeMatch();');
  await tick();
  assert.ok(run('state.matchPending'), '20개면 걸린다');
  assert.equal(run('state.matchPending.items.length'), MATCH_PAIRS);
  assert.equal(run('state.matchPending.consumed.length'), MATCH_NEED);
});

test('🔤 ★ 저장소에서 다시 읽는다 — 메모리 사본만 믿으면 그날 내내 안 열린다 (Codex 지적)', async () => {
  const { run, vocabViewsStub } = loadPlayer();
  // 콘텐츠를 열 때는 19개였고(메모리 사본), 학습 중에 20개가 됐다(저장소)
  run(`${cues5} state.vocabViews = ${JSON.stringify(vocabList(19))};`);
  setVocab(vocabViewsStub, vocabList(20));
  run('maybeMatch();');
  await tick();
  assert.ok(run('state.matchPending'), '저장소를 다시 읽으므로 걸린다');
});

test('🔤 ★ 한 판 뒤에는 한동안 안 나온다 (아버님 신고: 2~3장면마다 떴다)', async () => {
  const { run, matchCalls, vocabViewsStub } = loadPlayer();
  // 단어장에 재고가 잔뜩 있으면 20개를 써도 조건은 계속 통과한다 → 쿨다운이 유일한 방어선
  setVocab(vocabViewsStub, vocabList(200));
  run(`${cues5} state.idx = 1; maybeMatch();`);
  await tick();
  run('goTo(2);');
  assert.equal(matchCalls.length, 1);
  matchCalls[0].onDone({ wrong: 0, words: [] });
  await tick();
  assert.ok(run('state.matchCooldown') > 0, '끝나면 쿨다운이 걸린다');

  // 쿨다운이 흐르는 동안은 재고가 남아 있어도 안 걸린다
  for (let i = 0; i < 5; i++) { run('maybeMatch();'); await tick(); }
  assert.equal(run('state.matchPending'), null, '연달아 뜨지 않는다');
  assert.ok(run('state.matchCooldown') > 0);
});

test('🔤 ★ 하루 상한을 넘으면 그날은 그만 (쿨다운만으로는 하루 종일 나온다)', async () => {
  const { run, matchState, vocabViewsStub } = loadPlayer();
  setVocab(vocabViewsStub, vocabList(200));
  matchState.today = 3;
  run(`${cues5} maybeMatch();`);
  await tick();
  assert.equal(run('state.matchPending'), null, '오늘 3판을 했으면 더 안 나온다');
  matchState.today = 2;
  run('maybeMatch();');
  await tick();
  assert.ok(run('state.matchPending'), '아직 여유가 있으면 나온다');
});

test('🔤 한 번에 하나만 — 배틀·에세이·복습이 걸려 있으면 비켜 준다', async () => {
  const { run, vocabViewsStub } = loadPlayer();
  setVocab(vocabViewsStub, vocabList(20));
  run(`${cues5} state.battlePending = { id: 25 }; maybeMatch();`);
  await tick();
  assert.equal(run('state.matchPending'), null, '배틀이 먼저');
  run('state.battlePending = null; state.essayPending = true; maybeMatch();');
  await tick();
  assert.equal(run('state.matchPending'), null, '에세이가 먼저');
  run('state.essayPending = false; maybeMatch();'); // 🔁 복습은 v472부터 윗줄 단추라 여기 걸리지 않는다
  await tick();
  assert.ok(run('state.matchPending'), '아무것도 없으면 걸린다');
});

test('🔤 👨‍👩‍👦 부모 모드에서는 안 나온다', async () => {
  const { run, vocabViewsStub } = loadPlayer();
  setVocab(vocabViewsStub, vocabList(20));
  run(`${cues5} state.parentMode = true; maybeMatch();`);
  await tick();
  assert.equal(run('state.matchPending'), null);
});

test('🔤 넘어가기 전에 열리고, 끝나면 원래 가려던 문장으로 이어진다', async () => {
  const { run, matchCalls, matchState, xpLog, coinLog, vocabViewsStub } = loadPlayer();
  setVocab(vocabViewsStub, vocabList(20));
  run(`${cues5} state.idx = 1; maybeMatch();`);
  await tick();
  run('goTo(2);');
  assert.equal(matchCalls.length, 1, '다음 문장으로 가기 전에 열린다');
  assert.equal(run('state.idx'), 1, '끝날 때까지는 안 넘어감');
  assert.equal(run('state.matchPending'), null, '한 번 열었으면 플래그를 내린다');
  assert.equal(run('state.matchOpen'), true, '열려 있는 동안은 플레이어 단축키를 막는다');

  // 보상 표를 화면에 같이 넘긴다 (아이가 "경험치 얘기가 없다"고 했다)
  assert.ok(Array.isArray(matchCalls[0].reward) && matchCalls[0].reward.length === 3, '보상 표가 게임으로 전달된다');
  assert.equal(matchCalls[0].reward[0].xp, matchXp(0));

  const xpBefore = xpLog.length;
  matchCalls[0].onDone({ wrong: 0, words: [] });
  await tick();
  assert.equal(run('state.idx'), 2, '끝나면 원래 가려던 문장으로');
  assert.equal(run('state.matchOpen'), false);
  assert.equal(xpLog[xpBefore], matchXp(0), '한 번도 안 틀리면 가장 많은 경험치');
  assert.equal(coinLog[coinLog.length - 1], matchCoins(0));
  assert.equal(matchState.marked.length, MATCH_NEED, '이번 묶음 20개를 다 썼다고 표시');
  assert.equal(matchState.today, 1, '하루 판 수에 센다');
});

test('🔤 ★ 다른 창이 먼저 끝낸 판은 보상을 또 주지 않는다 (Codex 지적)', async () => {
  const { run, matchCalls, matchState, xpLog, vocabViewsStub } = loadPlayer();
  setVocab(vocabViewsStub, vocabList(20));
  run(`${cues5} state.idx = 1; maybeMatch();`);
  await tick();
  run('goTo(2);');
  matchState.claimed = true; // 저장소가 "이미 다른 창이 가져갔다"고 답한다
  const before = xpLog.length;
  matchCalls[0].onDone({ wrong: 0, words: [] });
  await tick();
  assert.equal(xpLog.length, before, '보상 없음');
  assert.equal(matchState.today, 0, '하루 판 수에도 안 센다');
  assert.equal(run('state.idx'), 2, '그래도 학습은 이어진다');
});

test('🔤 많이 틀리면 보상이 적다', async () => {
  const { run, matchCalls, xpLog, vocabViewsStub } = loadPlayer();
  setVocab(vocabViewsStub, vocabList(20));
  run(`${cues5} state.idx = 1; maybeMatch();`);
  await tick();
  run('goTo(2);');
  const before = xpLog.length;
  matchCalls[0].onDone({ wrong: 4, words: [] });
  await tick();
  assert.equal(xpLog[before], matchXp(4));
  assert.ok(matchXp(4) < matchXp(0), '한 번에 맞춘 쪽이 더 많이 받는다');
});

test('🔤 콘텐츠를 닫으면 걸려 있던 판도 접힌다 (보상 없이)', async () => {
  const { run, xpLog, vocabViewsStub } = loadPlayer();
  setVocab(vocabViewsStub, vocabList(20));
  run(`${cues5} maybeMatch();`);
  await tick();
  assert.ok(run('state.matchPending'));
  const before = xpLog.length;
  run('closeMedia();');
  assert.equal(run('state.matchPending'), null);
  assert.equal(run('state.matchOpen'), false);
  assert.equal(xpLog.length, before, '끝낸 게 아니므로 보상 없음');
});

test('🔤 무대에는 움직이는 그림이 없어도 평소 일러스트를 세운다 (빈 무대 금지)', async () => {
  const { run, matchCalls, vocabViewsStub } = loadPlayer();
  setVocab(vocabViewsStub, vocabList(20));
  run(`${cues5} state.idx = 1; maybeMatch();`);
  await tick();
  run('goTo(2);');
  const mons = matchCalls[0].mons;
  assert.ok(Array.isArray(mons) && mons.length > 0, '무대에 세울 포켓몬이 전달된다');
  for (const m of mons) assert.ok(m.art || m.anim, `${m.id}: 도트든 일러스트든 그림이 있어야 무대가 안 빈다`);
});

// ── 💖 내 문장 (2026-10-01) ──

test('💖 복습: 차례가 아닌 고른 문장 하나가 덤으로 맨 앞에 — 연습이라 일정(track.review)·🔶 실패 수를 안 건드리고, 맞히면 문장 값 ⚡', async () => {
  const { run, reviewCalls, reviewState, xpLog } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3, { fav: true, dueAt: '2026-09-20', box: 2 }), due(4, { fav: true, dueAt: '2026-09-20', favDay: '2026-09-14' })];
  run('state.cues = [1, 2, 3, 4].map((s) => ({ start: s, end: s + 0.5, en: "a" + s, ko: "" })); settings.reviewCount = 3; openReviewNow();');
  assert.equal(reviewCalls.length, 1);
  const o = reviewCalls[0];
  assert.equal(o.items[0].extra, true, '덤은 맨 앞');
  assert.equal(o.items[0].rec.start, 3);
  assert.equal(o.items.filter((it) => it.extra).length, 1, '덤은 하나 — 오늘 이미 덤으로 푼 4는 빠진다');
  assert.deepEqual(Array.from(o.items.slice(1), (it) => it.rec.start), [1, 2], '차례인 문장은 그대로 다 든다'); // vm 배열은 바깥 배열로 옮겨 비교
  const xp0 = xpLog.length;
  assert.equal(o.onSentence({ start: 3 }, false, o.items[0]), null);
  assert.equal(run('state.reviewFails'), 0, '덤을 못 해도 🔶 "전부 통과"는 안 깨진다');
  assert.equal(o.onSentence({ start: 3 }, true, o.items[0]), null, '덤은 단계 변화가 없다');
  assert.deepEqual(reviewState.reviewed, [], '덤은 복습 일정(track.review)을 부르지 않는다');
  assert.deepEqual(reviewState.favDone, [3, 3], '오늘 덤으로 풀었다고 적는다');
  await tick();
  assert.equal(xpLog.length - xp0, 1, '맞힌 한 번만 문장 값 (선점한 뒤에)');
  o.onSentence({ start: 3 }, true, o.items[0]);
  await tick();
  assert.equal(xpLog.length - xp0, 1, '오늘 이 덤으로 이미 받았으면(다른 창 포함) 또 안 준다 (Codex 20차 #4)');
  o.onSentence({ start: 1 }, false, o.items[1]);
  assert.equal(run('state.reviewFails'), 1, '차례 문장은 그대로 센다');
  assert.deepEqual(reviewState.reviewed, [{ start: 1, passed: false }]);
});

test('🔶 회차 열쇠: 💖 덤은 빼고 받아쓰기·따라 말하기는 같은 문장 — 덤이 끼어도 같은 묶음이면 같은 열쇠 (Codex 20차 #5)', () => {
  const { run } = loadPlayer();
  const k = (items) => run(`reviewKeyOf(${JSON.stringify(items)})`);
  const s1 = { type: 'sentence', rec: { key: 'v|10' } };
  const s2 = { type: 'sentence', rec: { key: 'v|20' } };
  const d2 = { type: 'dictation', rec: { key: 'v|20' } };
  const w = { type: 'word', rec: { key: 'apple' }, word: 'apple' };
  const fav = { type: 'sentence', rec: { key: 'v|30', fav: true }, extra: true };
  const favD = { type: 'dictation', rec: { key: 'v|30', fav: true }, extra: true };
  const base = k([s1, d2, w]);
  assert.equal(k([fav, s1, d2, w]), base, '덤이 끼어도 그대로');
  assert.equal(k([favD, s1, s2, w]), base, '덤이 받아쓰기를 가져가도 그대로');
  assert.equal(k([w, s2, s1]), base, '순서와 상관없다');
  assert.notEqual(k([s1, w]), base, '다른 묶음은 다른 열쇠');
  assert.notEqual(k([s1, s2, { type: 'word', rec: { key: 'v|20' }, word: 'v|20' }]), k([s1, s2, s2]), '단어와 문장은 갈린다');
});

test('💖 복습: 고른 문장이 없거나 다 차례 안이면 덤이 없다', () => {
  let p = loadPlayer();
  p.reviewState.stats = [due(1), due(2)];
  p.run('state.cues = [1, 2].map((s) => ({ start: s, end: s + 0.5, en: "a" + s, ko: "" })); settings.reviewCount = 3; openReviewNow();');
  assert.ok(!p.reviewCalls[0].items.some((it) => it.extra));
  p = loadPlayer();
  p.reviewState.stats = [due(1, { fav: true }), due(2)];
  p.run('state.cues = [1, 2].map((s) => ({ start: s, end: s + 0.5, en: "a" + s, ko: "" })); settings.reviewCount = 3; openReviewNow();');
  const items = p.reviewCalls[0].items;
  assert.ok(!items.some((it) => it.extra), '차례인 💖는 차례 문장으로 (덤 아님)');
  assert.equal(items[0].rec.start, 1, '차례 안에서는 💖가 먼저');
});

test('💖 고르기: 지금 문장 칩이 💖로 · 다시 누르면 ♡ · 👀 부모 모드는 쉰다 · 보상 없음', () => {
  const { run, els, reviewState, xpLog, coinLog } = loadPlayer();
  reviewState.stats = [due(1), due(2)];
  run('state.cues = [1, 2].map((s) => ({ start: s, end: s + 0.5, en: "a" + s, ko: "" })); state.idx = 0; highlightScript();');
  assert.equal(els['btn-fav'].textContent, '♡ 내 문장');
  run('toggleFav(0)');
  assert.equal(reviewState.stats[0].fav, true);
  assert.equal(els['btn-fav'].textContent, `${FAV_ICON} 내 문장`);
  assert.equal(els['btn-fav'].dataset.state, 'on');
  run('state.idx = 1; highlightScript();');
  assert.equal(els['btn-fav'].textContent, '♡ 내 문장', '문장이 바뀌면 그 문장 기준');
  run('toggleFav(0)');
  assert.equal(reviewState.stats[0].fav, false);
  run('state.parentMode = true; toggleFav(1)');
  assert.equal(!!reviewState.stats[1].fav, false, '부모 모드는 아이 기록이 아니다');
  assert.equal(xpLog.length + coinLog.length, 0, '고르기에는 보상이 없다');
});

// ── 🔶 영어스톤 늘리기 (2026-10-06, 진우 "영어 스톤 구하기가 너무 힘들다 — 수학 스톤은 남아돈다" → 아버님 9/22 결정 되살림, "이대로 진행") ──

test('🎤 영상 🔶 눈금마다(v263) — 말해 본 문장 25·50·75·90% · 짧은 영상은 25%에 없음 · 💰는 90%에 · 눈금마다 한 번 · 한 문장이 많아도 말해 본 문장으로 · 마지막 문장만 끝내도 안 나온다 · 부모 모드 없음 · 저장을 못 하면 다음 문장에서 다시', async () => {
  const { run, ctx, els, videoState, speakState } = loadPlayer();
  ctx.track.done = () => {};
  run('state.cues = Array.from({ length: 10 }, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a", ko: "" })); settings.listenFirst = 0; settings.dailyGoal = 0; state.journeyCelebrated = true; state.item = { id: "ep1", title: "피카츄의 모험" };');
  const said = async (n, i = 9) => { run("$('player-msg').hidden = true; $('player-msg').textContent = '';"); speakState.said = n; run(`markDone(state.cues[${i}])`); await tick(); };
  // 목록에서 마지막 줄만 눌러 끝냄(1/10) — 🏁 여행 끝은 뜰 수 있어도 🔶은 없다
  await said(1);
  assert.equal(videoState.calls.length, 0, '10%');
  await said(3);
  assert.equal(videoState.calls.length, 0, '30% — 짧은 영상은 25% 눈금에 🔶이 없어 부르지 않는다');
  await said(5, 4);
  assert.deepEqual(JSON.parse(JSON.stringify(videoState.calls)), [[{ id: 'ep1', total: 10, pct: 50 }]], '50% — 이 영상 id·문장 수·말해 본 문장 %로 받기 트랜잭션');
  assert.equal(els['player-msg'].textContent, '🎤 「피카츄의 모험」 문장의 50%를 따라 했어요! 🔶 영어스톤 +1');
  await said(6, 5);
  assert.equal(videoState.calls.length, 1, '같은 눈금은 다시 부르지 않는다');
  // ⏭로 넘긴 문장이 많으면 한 문장이 100%여도 그 눈금까지만
  videoState.done = 10; await said(8);
  assert.equal(videoState.calls.length, 2, '75%');
  assert.match(els['player-msg'].textContent, /문장의 75%를 따라 했어요! 🔶 영어스톤 \+1$/);
  assert.doesNotMatch(els['player-msg'].textContent, /💰/, '💰는 90%에');
  await said(9, 8);
  assert.deepEqual(JSON.parse(JSON.stringify(videoState.calls[2])), [{ id: 'ep1', total: 10, pct: 90 }]);
  assert.match(els['player-msg'].textContent, /「피카츄의 모험」/, '어느 영상인지 이름으로');
  assert.match(els['player-msg'].textContent, /^🏁 「피카츄의 모험」 영상 보상! 문장의 90% 이상을 따라 했어요 💰 \+50 · 🔶 영어스톤 \+1$/, '90% — 🏁 + 💰 + 마지막 눈금');
  assert.equal(els['player-msg'].hidden, false);
  await said(10);
  assert.equal(videoState.calls.length, 3, '다 받은 영상은 다시 부르지 않는다');
  // 옛 규칙으로 다 받은 영상(다른 창·📦 창에서) — 부르지도 않는다
  videoState.got['video:ep2'] = 1; videoState.got['videoplus:ep2'] = 1;
  run('state.item = { id: "ep2", title: "둘째" };'); await said(10);
  assert.equal(videoState.calls.length, 3, '이미 받은 영상');
  // 긴 영화(1200문장)를 열어 처음 말한 문장에서 이미 55% — 50% 눈금까지 한 번에 🔶4
  run('state.item = { id: "mv", title: "영화" }; state.cues = Array.from({ length: 1200 }, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a", ko: "" }));');
  await said(660, 5);
  assert.deepEqual(JSON.parse(JSON.stringify(videoState.calls[3])), [{ id: 'mv', total: 1200, pct: 55 }]);
  assert.equal(els['player-msg'].textContent, '🎤 「영화」 문장의 50%를 따라 했어요! 🔶 영어스톤 +4');
  run('state.cues = Array.from({ length: 10 }, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a", ko: "" }));');
  // 저장을 못 했다 — 말하지 않고, 다음 문장에서 다시 한다 (받았다고 적지 않는다)
  run("state.item = { id: 'ep3', title: '셋째' };");
  videoState.fail = true; await said(9, 8);
  assert.equal(videoState.calls.length, 5);
  assert.equal(els['player-msg'].textContent, '', '못 받았으면 "받았어요"가 없다');
  videoState.fail = false; await said(9);
  assert.equal(videoState.calls.length, 6, '다음 문장에서 다시');
  assert.match(els['player-msg'].textContent, /「셋째」/);
  assert.match(els['player-msg'].textContent, /🔶 영어스톤 \+3/, '50·75·90%를 한 번에');
  // 다른 말이 떠 있으면 바로 덮지 않는다 (말 칸은 하나)
  run("state.item = { id: 'ep4', title: '넷째' }; $('player-msg').textContent = '🔥 3일 연속 학습!'; $('player-msg').hidden = false;");
  speakState.said = 9; run('markDone(state.cues[8])'); await tick();
  assert.equal(videoState.calls.length, 7);
  assert.equal(els['player-msg'].textContent, '🔥 3일 연속 학습!', '떠 있던 말은 그대로 (조금 뒤에 🔶 말)');
  // 다른 창이 먼저 받았다('done') — 이 창은 같은 눈금을 문장마다 다시 부르지 않는다 (메모리 프로필은 아직 몰라도)
  run("state.item = { id: 'ep6', title: '여섯째' };"); videoState.race = true;
  await said(5, 4);
  assert.equal(videoState.calls.length, 8);
  assert.equal(els['player-msg'].textContent, '', '받지 않았으면 말도 없다');
  await said(6, 5);
  assert.equal(videoState.calls.length, 8, "'done'을 받은 눈금은 다시 안 부른다");
  videoState.race = false;
  // 👀 부모 모드는 아이 기록이 아니다
  run("state.item = { id: 'ep5', title: '다섯째' }; setParentMode(true);"); speakState.said = 10; run('markDone(state.cues[9])'); await tick();
  assert.equal(videoState.calls.length, 8, '부모 모드는 없음');
});

test('🔁 🔶 받아쓰기·단어 만점 +1 — 따라 말하기에서 미끄러져도 받는다 · 전부 통과면 2개 · 받은 까닭을 끝 화면에 · 오늘 몫(2회차)을 다 받으면 그렇게', async () => {
  const { run, reviewCalls, reviewState, itemLog } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3), due(4)];
  vocabStub(reviewState, [{ word: 'brave', meaning: '용감한', views: 3, box: 0, dueAt: '' }, { word: 'x', meaning: '느린', views: 3 }]);
  run('state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""},{start:4,end:5,en:"d",ko:""}]; settings.reviewCount = 3;');
  run('state.vocabViews = ' + JSON.stringify([{ word: 'brave', meaning: '용감한', views: 3, box: 0, dueAt: '' }, { word: 'x', meaning: '느린', views: 3, box: 0, dueAt: '' }]) + '; openReviewNow();');
  const o = reviewCalls[0];
  assert.equal(o.stoneLeft, 2, '시작 화면 안내 — 오늘 받을 수 있는 회차');
  const word = Array.from(o.items).find((it) => it.type === 'word');
  assert.ok(word, '단어 문항');
  o.onSentence({ start: 1, en: 'a' }, false); // 따라 말하기에서 미끄러짐
  o.onSentence({ start: 2, en: 'b' }, true);
  o.onWord(word, true); // 단어는 맞힘
  assert.deepEqual([run('state.reviewFails'), run('state.reviewDw'), run('state.reviewDwFails')], [1, 1, 0]);
  assert.equal(run('state.reviewN'), Array.from(o.items).filter((it) => !it.extra).length, '💖 덤을 뺀 문항 수');
  assert.ok(run('state.reviewN') >= 3);
  const g1 = await o.onFinished();
  assert.deepEqual([g1.stoneAll, g1.stoneNear], [1, true], '💪 셋 이상 회차에서 하나만 못 넘김 → 🔶 (하나 빼고 다 통과, v263)');
  assert.equal(g1.stoneDw, 1, '받아쓰기·단어 만점 +1');
  assert.equal(itemLog.filter((x) => x === 'stone_english').length, 2);
  // 전부 통과 + 단어 만점 → 2개 (다른 회차)
  run('state.reviewFails = 0; state.reviewDw = 2; state.reviewDwFails = 0; state.reviewKey = "r2";');
  const g2 = await o.onFinished();
  assert.deepEqual([g2.stoneAll, g2.stoneDw, g2.stone, g2.stoneNear], [1, 1, 2, false]);
  assert.equal(itemLog.filter((x) => x === 'stone_english').length, 4, '가방에 2개 더');
  // 3회차째 — 오늘 몫은 2회차까지 (밀린 문장이 많아도 양으로 못 늘린다)
  run('state.reviewFails = 0; state.reviewDw = 1; state.reviewDwFails = 0; state.reviewKey = "r3";');
  const g3 = await o.onFinished();
  assert.equal(g3.stone, 0);
  assert.equal(g3.stoneCapped, true, '끝 화면이 "오늘 다 받았어요"라고 말한다');
  assert.equal(itemLog.filter((x) => x === 'stone_english').length, 4);
  // 단어를 틀리면 +1이 없다 · 받아쓰기·단어가 없는 회차도 +1이 없다
  run('state.reviewDw = 0; state.reviewDwFails = 0;');
  o.onWord(word, false);
  assert.deepEqual([run('state.reviewDw'), run('state.reviewDwFails')], [1, 1]);
});

test('🔁 🔶 ✍️ 받아쓰기도 "받아쓰기·단어 만점"에 센다 — 틀리면 +1이 없다 · 💖 덤 받아쓰기는 세지 않는다', () => {
  const { run, reviewCalls, reviewState } = loadPlayer();
  reviewState.stats = [due(1, { box: 2, en: 'He was very brave that day.' })];
  run(`state.cues = [{start:1,end:4,en:"He was very brave that day.",ko:""}];
    settings.reviewCount = 3; state.vocab = { known: VOCAB_KNOWN }; openReviewNow();`);
  const o = reviewCalls[0];
  const dict = Array.from(o.items).find((it) => it.type === 'dictation');
  assert.ok(dict, '받아쓰기가 만들어져야 함');
  assert.deepEqual([run('state.reviewDw'), run('state.reviewDwFails')], [0, 0], '회차를 열 때 0');
  o.onDictation(dict, false);
  assert.deepEqual([run('state.reviewDw'), run('state.reviewDwFails'), run('state.reviewFails')], [1, 1, 1]);
  o.onDictation({ type: 'dictation', cue: { start: 9, en: 'x' }, rec: { key: 'v|90', fav: true }, extra: true }, true);
  assert.deepEqual([run('state.reviewDw'), run('state.reviewDwFails')], [1, 1], '💖 덤은 안 센다');
});


test('🚀 로켓단(영어): 문장을 연달아 처음 끝내면(세 번째에) 걸림 → 다음 문장으로 갈 때 열림(배틀보다 먼저) → 영상 멈춤 → 끝나면 그 문장으로 · 나오면 연달아 센 수는 처음부터', async () => {
  const { run, video, rocketState, battleState, battleCalls, hpState, ctx } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  hpState.partner = 25;
  run('settings.listenFirst = 0; settings.dailyGoal = 0; state.cues = Array.from({ length: 12 }, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a b c", ko: "" })); state.idx = 0;');
  run('markDone(state.cues[0])'); run('markDone(state.cues[1])');
  assert.equal(run('state.rocketPending'), undefined, '확률에 안 걸리면 없음');
  rocketState.roll = true;
  battleState.roll = true; battleState.caught = { 25: 1, 4: 1 }; // 배틀도 같은 문장에 걸릴 수 있는 상황
  run('markDone(state.cues[2])');
  assert.equal(run('state.rocketPending'), true, '세 번 연달아 끝냈으니 걸림');
  run('goTo(3)');
  await tick(); await tick();
  assert.equal(rocketState.played.length, 1, '다음 문장으로 가기 전에 열림');
  assert.equal(battleCalls.length, 0, '배틀보다 먼저(같이 열리지 않음)');
  const o = rocketState.played[0];
  assert.deepEqual([o.cur.subject, o.cur.target], ['en', 7]);
  assert.equal(typeof o.quiz, 'function', '영어 문제(단어 뜻)');
  assert.equal(video.paused, true, '영상은 멈춘다');
  assert.equal(run('state.idx'), 0, '끝날 때까지 이동 안 함');
  assert.equal(run('state.rocketOpen'), true);
  assert.equal(rocketState.claims, 1, '영어 하루 몫 하나');
  rocketState.release();
  await tick(); await tick();
  assert.equal(run('state.rocketOpen'), false);
  assert.equal(run('state.idx'), 3, '끝나면 가려던 문장으로');
  rocketState.roll = true;
  run('markDone(state.cues[3])');
  assert.equal(run('state.rocketPending'), false, '나오면 연달아 센 수는 0부터 — 바로 또 안 걸림');
});

test('🚀 로켓단(영어): 낼 단어가 없거나·오늘 몫을 못 잡거나·노릴 포켓몬이 없으면 안 열고 그대로 이동 · 영상을 닫으면 걸어 둔 것은 지운다', async () => {
  const { run, rocketState, hpState, ctx } = loadPlayer();
  const keys = new Set();
  ctx.track.done = (c) => keys.add(c.start);
  ctx.track.todayDone = () => keys.size;
  hpState.partner = 25;
  run('settings.listenFirst = 0; settings.dailyGoal = 0; state.cues = Array.from({ length: 12 }, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a b c", ko: "" })); state.idx = 0;');
  rocketState.roll = true;
  rocketState.words = false;
  for (let i = 0; i < 3; i++) run(`markDone(state.cues[${i}])`);
  assert.equal(run('state.rocketPending'), true);
  run('goTo(3)'); await tick(); await tick();
  assert.equal(rocketState.played.length, 0, '낼 단어가 없으면 안 연다');
  assert.equal(rocketState.claims, 0, '몫도 안 쓴다');
  assert.equal(run('state.idx'), 3, '그대로 이동');
  rocketState.words = true; rocketState.claim = false;
  for (let i = 3; i < 6; i++) run(`markDone(state.cues[${i}])`);
  run('goTo(6)'); await tick(); await tick();
  assert.equal(rocketState.played.length, 0, '오늘 몫을 못 잡으면(다른 창이 다 씀) 안 연다');
  assert.equal(run('state.idx'), 6);
  rocketState.claim = true; rocketState.targets = [];
  for (let i = 6; i < 9; i++) run(`markDone(state.cues[${i}])`);
  assert.notEqual(run('state.rocketPending'), true, '노릴 포켓몬이 없으면 걸지도 않는다');
  rocketState.targets = [{ id: 7, tier: 1 }];
  run('markDone(state.cues[9])');
  assert.equal(run('state.rocketPending'), true);
  run('closeMedia()');
  assert.equal(run('state.rocketPending'), false, '영상을 닫으면 걸어 둔 로켓단은 없던 것으로');
});

// ───────── 🔍 Codex 43차 (2026-10-09) — 영어 로켓단 흐름 ─────────

test('🚀 로켓단(영어): 여는 준비(단어 읽기·저장)를 하는 사이 다음 문장을 또 눌러도 퍼즐이 끼어들지 않는다 — 준비할 때부터 막고 영상도 멈춘다 (Codex 43차 #4)', async () => {
  const { run, video, rocketState, puzzleCalls, hpState, ctx } = loadPlayer();
  hpState.partner = 25;
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.puzzleEvery = 2; settings.dailyGoal = 0; state.idx = 1;');
  run('markDone(state.cues[0]); markDone(state.cues[1]);'); // 퍼즐도 찼다
  let release = null;
  ctx.listVocabViews = () => new Promise((r) => { release = () => r([]); }); // 단어 읽기가 늦다
  run('state.rocketPending = true;');
  video.paused = false;
  run('goTo(2)');
  assert.equal(video.paused, true, '준비할 때부터 영상을 멈춘다');
  assert.equal(run('state.rocketOpen'), true, '준비 중에도 열린 것으로 친다');
  run('goTo(2)'); // 두 번째 '다음'
  await tick(); await tick();
  assert.equal(puzzleCalls.length, 0, "Codex 재현: ['puzzle', 'rocket'] — 퍼즐이 먼저 열리던 것");
  assert.equal(run('state.idx'), 1, '아직 이동 안 함');
  release(); await tick(); await tick(); await tick();
  assert.equal(rocketState.played.length, 1, '준비가 끝나면 로켓단');
  assert.equal(puzzleCalls.length, 0);
  rocketState.release(); await tick(); await tick();
  assert.equal(run('state.rocketOpen'), false);
  assert.equal(run('state.idx'), 2, '끝나면 가려던 문장으로');
});

test('🚀 로켓단(영어): 준비하다 못 열면(낼 단어 없음) 막은 것을 풀고 그대로 이동 · 그 사이 영상을 닫았으면 이어 가지 않는다 (Codex 43차 #4)', async () => {
  const { run, rocketState, hpState, ctx } = loadPlayer();
  hpState.partner = 25;
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.dailyGoal = 0; state.idx = 1; state.open = true;');
  rocketState.words = false;
  run('state.rocketPending = true; goTo(2)');
  await tick(); await tick();
  assert.equal(run('state.rocketOpen'), false, '막은 것을 푼다');
  assert.equal(run('state.idx'), 2, '그대로 이동');
  rocketState.words = true;
  let release = null;
  ctx.listVocabViews = () => new Promise((r) => { release = () => r([]); });
  run('state.rocketPending = true; goTo(3)');
  run('closeMedia()');
  release(); await tick(); await tick(); await tick();
  assert.equal(rocketState.played.length, 0, '닫은 영상에서 로켓단을 열지 않는다');
  assert.equal(run('state.rocketOpen'), false);
  // 그 사이 다른 영상을 열었으면 — 그 영상에서 열거나 그 영상의 문장으로 옮기지 않는다
  run('state.open = true; state.item = { id: "a" }; state.idx = 1;');
  run('state.rocketPending = true; goTo(2)');
  run('state.item = { id: "b" }; state.idx = 0;');
  release(); await tick(); await tick(); await tick();
  assert.equal(rocketState.played.length, 0, '다른 영상에서 열지 않는다');
  assert.equal(run('state.idx'), 0, '다른 영상의 문장을 옮기지 않는다');
  assert.equal(run('state.rocketOpen'), false);
});

test('🚀 로켓단(영어): 따라 말하기를 켠 채 마지막 문장에서 걸린 로켓단도 열린다 — 배틀보다 먼저 (Codex 43차 #5)', async () => {
  const { run, rocketState, battleCalls, hpState } = loadPlayer();
  hpState.partner = 25;
  run(FIVE_CUES + ' settings.listenFirst = 0; settings.dailyGoal = 0; state.open = true;');
  run('state.idx = state.cues.length - 1; state.rocketPending = true; state.battlePending = { id: 4 }; state.shadowNext = null;');
  run('afterShadowWait()');
  await tick(); await tick();
  assert.equal(rocketState.played.length, 1, 'Codex 재현: 걸린 채 열리지 않던 것');
  assert.equal(battleCalls.length, 0, '배틀보다 먼저');
  assert.equal(run('state.rocketPending'), false);
  rocketState.release(); await tick(); await tick();
  assert.equal(run('state.idx'), 4, '마지막 문장 그대로');
});

test('🚀 로켓단(영어) 이어 가기: 앱을 다시 열어 홈에서 이어 간 배틀도 영어 시간으로 센다 — 끝나면 원래대로(홈은 안 셈) (Codex 43차 #7)', async () => {
  const { run, rocketState } = loadPlayer();
  rocketState.current = { id: 'r9', subject: 'en', target: 7, st: { asked: 1, right: 1, wrong: 0, outcome: null } };
  rocketState.timeSubject = null; // 홈
  const p = run('resumeEnglishRocket()');
  await tick(); await tick();
  assert.equal(rocketState.played.length, 1);
  assert.equal(rocketState.played[0].resume, true);
  assert.deepEqual(rocketState.subjects, ['english'], '배틀 동안 영어 시간');
  rocketState.release();
  assert.equal(await p, true);
  assert.deepEqual(rocketState.subjects, ['english', null], '끝나면 홈으로(안 셈)');
});

// ── 🎤 영어 ⏭ 넘기기 (2026-10-14 v253) — ⏭는 한 번 해 본 뒤 · ⏭/3번 넘어감 나눠 적기 · 말해 본 문장(🏁 셈) · 🎤 연속 보너스 · 한 번 더 읽기 기본값 ──
const PASS = { passed: true, method: 'energy', transcript: '', score: null };
const FAIL = { passed: false, method: 'energy', transcript: '', score: null };
const CUES5 = 'state.cues = Array.from({ length: 12 }, (_, i) => ({ start: i * 10, end: i * 10 + 2, en: "a", ko: "" }));';
/** 문장 i에서 말하기 결과 하나 (타이머는 바로 치운다 — 다음 문장으로 저절로 넘어가지 않게) */
const sayAt = (run, i, r) => run(`state.idx = ${i}; resetSentenceState(); onSpeakResult(state.cues[${i}], ${JSON.stringify(r)}); cancelShadowWait();`);

test('🎤 ⏭는 한 번 해 본 뒤에 — 첫 말하기에는 숨김, 한 번 못 하면 나타남 · 다음 문장에선 다시 숨김 (v253)', async () => {
  const { run, video, els } = loadPlayerWithSpeak([FAIL]);
  run('settings.rereadMode = "off"; settings.resultPause = 1; state.repeatIdx = 0; state.cues = [{start:0,end:2,en:"a",ko:""},{start:10,end:12,en:"b",ko:""}]; state.idx = -1;');
  run('goTo(0)');
  video.currentTime = 2; run('onCueEnd()');
  assert.ok(run('state.speakRun'), '말하기 확인 중');
  assert.equal(els['shadow-skip'].hidden, true, '첫 시도 전에는 ⏭ 없음');
  run('skipShadowWait()'); await tick();
  assert.equal(run('state.speakFails'), 1);
  await new Promise((r) => setTimeout(r, 1300)); // 원문 다시 → 다시 말하기
  video.currentTime = 2; run('onCueEnd()');
  assert.ok(run('state.speakRun'));
  assert.equal(els['shadow-skip'].hidden, false, '한 번 못 하면 ⏭가 보인다');
  run('cancelShadowWait(); resetSentenceState(); startSpeakWait(state.cues[1])');
  assert.equal(els['shadow-skip'].hidden, true, '새 문장은 다시 숨김');
  run('cancelShadowWait()');
});

test('🎤 ⏭ 직접 넘김은 btn으로 적고 말해 본 문장이 아니다 · 3번 해 보고 넘어감은 btn 없이 · 마이크를 못 쓰면 말해 본 것으로 (v253)', async () => {
  const { run, speakState, els } = loadPlayerWithSpeak([]);
  run(`settings.rereadMode = "off"; ${CUES5} state.idx = 0;`);
  // ⏭ 직접
  run('resetSentenceState(); state.speakFails = 1; startSpeakWait(state.cues[0]);');
  els['shadow-skip']._fire('click', { stopPropagation() {} });
  assert.deepEqual(speakState.speaks.map((x) => [x.start, x.passed, x.skipped, !!x.btn]), [[0, false, true, true]]);
  assert.deepEqual(speakState.saidCues, [], '⏭는 말해 본 문장이 아니다');
  run('cancelShadowWait()');
  // 3번 해 보고 넘어감
  run('state.idx = 1; resetSentenceState(); state.speakFails = 2;');
  run(`onSpeakResult(state.cues[1], ${JSON.stringify(FAIL)}); cancelShadowWait();`);
  const last = speakState.speaks[speakState.speaks.length - 1];
  assert.deepEqual([last.start, last.passed, last.skipped, !!last.btn], [10, true, true, false], '3번째 실패 — 넘어감(btn 없음)');
  // 마이크를 못 씀 — 지금처럼 인정
  run(`state.idx = 2; resetSentenceState(); onSpeakResult(state.cues[2], ${JSON.stringify({ passed: true, method: 'none', transcript: '', score: null, micReason: 'denied' })}); cancelShadowWait();`);
  assert.deepEqual(speakState.saidCues, [20], '마이크를 못 쓰면 말해 본 문장');
});

test('🎤 말하기 확인을 안 하는 줄(⚙ 끔·영어가 아닌 대사·마이크 쉼)은 문장을 끝낼 때 말해 본 문장으로 · 하는 줄은 아니다 (v253)', () => {
  const { run, speakState, ctx } = loadPlayer();
  ctx.track.done = () => {};
  run(`${CUES5} settings.listenFirst = 0; settings.dailyGoal = 0; state.journeyCelebrated = true; state.item = { id: 'ep1', title: 't' };`);
  run('settings.speakCheck = false; markDone(state.cues[0]);');
  assert.deepEqual(speakState.saidCues, [0], '⚙ 말하기 확인 끔');
  run('settings.speakCheck = true; state.speakUnavailableAt = 0; markDone(state.cues[1]);');
  assert.deepEqual(speakState.saidCues, [0], '말하기를 확인하는 영어 줄 — 통과·3번 해 봄에서만');
  run('state.speakUnavailableAt = Date.now(); markDone(state.cues[2]); state.speakUnavailableAt = 0;');
  assert.deepEqual(speakState.saidCues, [0, 20], '마이크를 쉬는 동안');
  ctx.REAL_VOCAB = REAL_VOCAB;
  run('state.vocab = REAL_VOCAB; state.cues[3].en = "Bello! Poopaye!"; markDone(state.cues[3]);');
  assert.deepEqual(speakState.saidCues, [0, 20, 30], '영어가 아닌 대사(미니언 말)');
  run('state.speakPassed = true; state.cues[4].en = "I like apples very much."; markDone(state.cues[4]);');
  assert.deepEqual(speakState.saidCues, [0, 20, 30], '⏭로 넘긴 뒤(speakPassed) 반복 재생으로 끝내도 말해 본 것이 아니다');
});

test('🎤 연속 성공 — 오늘 첫 말하기 보상이 5번 연달아면 💰5 · ⏭·3번 넘어감은 끊기만 · 다시 말한 문장(보상 없음)은 안 늘림 · 하루 상한 · 부모 모드 없음 (v253)', async () => {
  const { run, ctx, coinLog, speakState, els } = loadPlayerWithSpeak([]);
  run(`settings.rereadMode = "off"; ${CUES5} $('player-msg').hidden = true;`);
  const combo = () => coinLog.filter((c) => c === SPEAK_COMBO.coin).length;
  assert.deepEqual(SPEAK_COMBO, { every: 5, coin: 5, maxPerDay: 6 });
  for (let i = 0; i < 4; i++) sayAt(run, i, PASS);
  await tick();
  assert.equal(combo(), 0, '4번 — 아직');
  sayAt(run, 4, PASS); await tick();
  assert.equal(combo(), 1, '5번 연달아 → 💰5');
  assert.match(els['player-msg'].textContent, /🎤 5문장 연속 성공! 💰\+5/);
  // ⏭ → 끊김
  run('state.idx = 5; resetSentenceState(); state.speakFails = 1; startSpeakWait(state.cues[5]);');
  els['shadow-skip']._fire('click', { stopPropagation() {} }); run('cancelShadowWait()');
  assert.equal(run('state.speakCombo'), 0, '⏭는 연속만 끊는다');
  for (let i = 6; i < 10; i++) sayAt(run, i, PASS);
  // 3번 해 보고 넘어감 → 끊김
  run(`state.idx = 10; resetSentenceState(); state.speakFails = 2; onSpeakResult(state.cues[10], ${JSON.stringify(FAIL)}); cancelShadowWait();`);
  assert.equal(run('state.speakCombo'), 0, '3번 넘어감도 끊는다');
  await tick();
  assert.equal(combo(), 1, '끊긴 뒤 4번은 아직');
  // 다시 말한 문장(오늘 보상 이미 받음) — 늘지 않는다
  ctx.track.claimSpeakReward = () => false;
  for (let i = 0; i < 6; i++) sayAt(run, 0, PASS);
  assert.equal(run('state.speakCombo'), 0, '◀▶로 같은 문장을 다시 말해도 안 늘어난다');
  ctx.track.claimSpeakReward = () => true;
  // 하루 상한 — 선점이 안 되면 💰 없음
  speakState.combos = SPEAK_COMBO.maxPerDay;
  for (let i = 0; i < 5; i++) sayAt(run, i, PASS);
  await tick();
  assert.equal(combo(), 1, '하루 상한');
  // 부모 모드 — 연속을 세지 않는다
  speakState.combos = 0;
  run('state.speakCombo = 4; state.parentMode = true;');
  sayAt(run, 0, PASS); await tick();
  assert.equal(combo(), 1, '부모 모드는 없음');
  run('state.parentMode = false;');
});

test('🔶 따라 말하기로 매일(v263) — 오늘 처음 통과한 문장 30개마다 🔶1 · 하루 2개 · ⏭·3번 넘어감·다시 말한 문장·다른 창이 먼저 적은 문장은 안 셈 · 받기가 안 되면 다음 문장이나 영상을 열 때 다시 · 부모 모드 없음 (Codex 74차 #3·#4)', async () => {
  const { run, ctx, itemLog, speakState, els } = loadPlayerWithSpeak([]);
  run(`settings.rereadMode = "off"; ${CUES5} $('player-msg').hidden = true;`);
  const stones = () => itemLog.filter((x) => x === 'stone_english').length;
  assert.deepEqual(SPEAK_STONE, { every: 30, maxPerDay: 2 });
  for (let k = 0; k < 29; k++) sayAt(run, k % 12, PASS);
  await tick();
  assert.deepEqual([speakState.first, stones(), speakState.recv.length], [29, 0, 0], '29문장 — 아직 (받기를 부르지도 않는다)');
  // ⏭ · 3번 해 보고 넘어감은 세지 않는다
  run('state.idx = 5; resetSentenceState(); state.speakFails = 1; startSpeakWait(state.cues[5]);');
  els['shadow-skip']._fire('click', { stopPropagation() {} }); run('cancelShadowWait()');
  run(`state.idx = 6; resetSentenceState(); state.speakFails = 2; onSpeakResult(state.cues[6], ${JSON.stringify(FAIL)}); cancelShadowWait();`);
  await tick();
  assert.equal(speakState.firstCalls.length, 29, '⏭·3번 넘어감은 적지도 않는다');
  // 다시 말한 문장(오늘 보상 이미 받음)은 적지 않는다
  ctx.track.claimSpeakReward = () => false;
  sayAt(run, 0, PASS); await tick();
  assert.equal(speakState.firstCalls.length, 29, '◀▶로 같은 문장을 다시 말해도 안 는다');
  ctx.track.claimSpeakReward = () => true;
  // 다른 창이 먼저 적은 문장 — 목록에 이미 있으면 안 센다 (Codex 74차 #3)
  speakState.firstDup = true; sayAt(run, 1, PASS); await tick(); speakState.firstDup = false;
  assert.deepEqual([speakState.first, speakState.recv.length], [29, 0], '다른 창이 센 문장');
  run("$('player-msg').hidden = true;");
  sayAt(run, 1, PASS); await tick();
  assert.deepEqual([speakState.first, speakState.stones, stones()], [30, 1, 1], '30문장 → 🔶1 (가방은 받기 트랜잭션이 넣는다)');
  assert.equal(els['player-msg'].textContent, '🎤 오늘 처음 통과한 문장 30개! 🔶 영어스톤 +1', '까닭이 보이게 — 다시 말한 문장은 안 는다 (Codex 74차 PART 2)');
  assert.deepEqual([speakState.recv[0], speakState.adopted.at(-1).speakStones], ['2026-09-14', 1], '오늘 기록의 날로 받고, 받은 기록을 보기값으로');
  for (let k = 0; k < 29; k++) sayAt(run, k % 12, PASS);
  await tick();
  assert.equal(stones(), 1, '59문장 — 아직');
  // 받기 저장이 안 되면 없다 — 셈은 저장된 채라 다음 문장 없이도(영상을 열 때) 다시 받는다 (Codex 74차 #4)
  speakState.stoneFail = true;
  sayAt(run, 2, PASS); await tick();
  assert.deepEqual([speakState.first, stones()], [60, 1], '저장을 못 하면 안 준다');
  speakState.stoneFail = false;
  run("$('player-msg').hidden = true; checkSpeakStone();"); await tick();
  assert.equal(stones(), 2, '놓친 몫 — 문장을 더 말하지 않아도');
  assert.equal(els['player-msg'].textContent, '🎤 오늘 처음 통과한 문장 60개! 🔶 영어스톤 +1');
  // 하루 2개까지
  for (let k = 0; k < 40; k++) sayAt(run, k % 12, PASS);
  await tick();
  assert.equal(stones(), 2, '하루 2개');
  const recv = speakState.recv.length;
  run('checkSpeakStone();'); await tick();
  assert.equal(speakState.recv.length, recv, '상한이면 받기를 부르지도 않는다');
  // 부모 모드 — 적지도 받지도 않는다
  const f = speakState.firstCalls.length;
  speakState.stones = 0;
  run('state.parentMode = true;'); sayAt(run, 0, PASS); run('checkSpeakStone(); state.parentMode = false;'); await tick();
  assert.deepEqual([speakState.firstCalls.length, speakState.recv.length], [f, recv], '부모 모드는 없음');
});

test('🔶 따라 말하기 — 놓친 몫이 둘이면 하나 받고 또 본다 · 받는 중에는 겹쳐 부르지 않는다 · 다른 창이 먼저 받았으면(none) 말·가방 없이 보기값만 · 저장이 안 되면 되풀이하지 않는다 (Codex 74차 #4)', async () => {
  const { run, ctx, itemLog, speakState, els } = loadPlayer();
  run(`${CUES5} $('player-msg').hidden = true; $('player-msg').textContent = '';`);
  const stones = () => itemLog.filter((x) => x === 'stone_english').length;
  speakState.first = 65;
  run('checkSpeakStone(); checkSpeakStone();');
  assert.equal(speakState.recv.length, 1, '받는 중에는 하나만');
  for (let k = 0; k < 5; k++) await tick();
  assert.deepEqual([stones(), speakState.recv.length], [2, 2], '65문장 · 받은 것 0 → 둘 다 (하루 상한까지)');
  // 다른 창이 먼저 받았다 — 저장된 기록으로 다시 보면 몫이 없다(none): 말·가방 없이 받은 오늘 기록만 보기값으로
  speakState.first = 30; speakState.stones = 0;
  const other = { date: '2026-09-14', speakStones: 1 };
  ctx.receiveSpeakStone = async () => ({ ok: false, why: 'none', daily: other });
  run("$('player-msg').hidden = true; $('player-msg').textContent = ''; checkSpeakStone();");
  for (let k = 0; k < 3; k++) await tick();
  assert.deepEqual([stones(), els['player-msg'].textContent, speakState.adopted.at(-1)], [2, '', other]);
  // 저장이 안 되면(save) 그 자리에서 다시 부르지 않는다 — 다음 문장·영상을 열 때 다시
  let n = 0;
  ctx.receiveSpeakStone = async () => { n++; return { ok: false, why: 'save' }; };
  run('checkSpeakStone();');
  for (let k = 0; k < 3; k++) await tick();
  assert.equal(n, 1);
});

test('🎤 말해 본 문장 칸 — 여행 길 옆 "🎤 말한 문장 n/전체" · 부모 모드는 숨김 · 한 번 더 읽기 기본값은 못 말한 단어가 있을 때만 (v253)', () => {
  const { run, els, speakState } = loadPlayer();
  run(`${CUES5} state.idx = 0;`);
  speakState.said = 7;
  run('updateProgress()');
  assert.equal(els['said-counter'].textContent, '🎤 말한 문장 7/12');
  assert.equal(els['said-counter'].hidden, false);
  assert.match(els['said-counter'].title, /^따라 말해 본 문장\(말하기 확인을 안 하는 줄도 세요\) — 막대의 눈금을 넘을 때마다 🔶, 90% 이상이면 🏁 영상 보상 \(⏭로 넘긴 문장은 안 세요\)$/);
  // 🔶 눈금 막대 (v263) — 7/12 = 58% → 25·50 켜짐
  assert.equal(els['said-fill'].style.width, '58%');
  assert.deepEqual(VIDEO_STEPS.map((p) => els[`said-tick-${p}`].classList.contains('on')), [true, true, false, false]);
  assert.deepEqual([els['said-wrap'].hidden, els['said-bar'].hidden], [false, false]);
  // 눈금에 딱 닿으면 켜진다 — 6/12 = 50%
  speakState.said = 6; run('updateSaidCounter()');
  assert.equal(els['said-fill'].style.width, '50%');
  assert.deepEqual(VIDEO_STEPS.map((p) => els[`said-tick-${p}`].classList.contains('on')), [true, true, false, false], '50% — 50 눈금 켜짐');
  // 🔶이 안 나오는 눈금은 숨긴다 — 짧은 영상(12문장)은 25%에 없다 · 중간·긴 영상은 넷 다 (Codex 74차 #6)
  assert.deepEqual(VIDEO_STEPS.map((p) => els[`said-tick-${p}`].hidden), [true, false, false, false], '짧은 영상 — 25 눈금 숨김');
  run('state.cues = Array.from({ length: 500 }, (_, i) => ({ start: i, end: i + 1, en: "a", ko: "" })); updateSaidCounter();');
  assert.deepEqual(VIDEO_STEPS.map((p) => els[`said-tick-${p}`].hidden), [false, false, false, false], '중간 영상 — 넷 다');
  run('state.cues = Array.from({ length: 1200 }, (_, i) => ({ start: i, end: i + 1, en: "a", ko: "" })); updateSaidCounter();');
  assert.deepEqual(VIDEO_STEPS.map((p) => els[`said-tick-${p}`].hidden), [false, false, false, false], '긴 영상 — 넷 다');
  run('state.cues = Array.from({ length: 12 }, (_, i) => ({ start: i, end: i + 1, en: "a", ko: "" })); updateSaidCounter();');
  assert.equal(els['said-tick-25'].hidden, true, '다시 짧은 영상');
  run('state.parentMode = true; updateSaidCounter(); state.parentMode = false;');
  assert.equal(els['said-counter'].hidden, true, '부모 모드는 안 쌓이니 숨김');
  assert.deepEqual([els['said-wrap'].hidden, els['said-bar'].hidden], [true, true], '막대도 같이 숨김');
  assert.equal(run('loadSettings().rereadMode'), 'missed', '새 기기 기본값');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<span id="said-counter" class="said-counter" hidden>🎤 말한 문장 0\/0<\/span>/);
  assert.match(html, /<span id="said-wrap" class="said-wrap" hidden>\s*<span id="said-counter"/, '칸과 막대를 한 묶음으로 — 좁은 화면에서 같은 줄 (v263)');
  for (const p of VIDEO_STEPS) assert.match(html, new RegExp(`<i id="said-tick-${p}" class="said-tick" style="left:${p}%"></i>`), `눈금 ${p}`);
  assert.match(html, /<option value="missed">못 말한 단어가 있을 때만 \(기본\)<\/option>/);
});

// ── 🔍 Codex 65차 (v253) ──
test('🔍 Codex 65차 #2 — 🔁 복습에서 따라 말하기를 통과하면 말해 본 문장(전에 ⏭로 넘긴 문장도) · 못 하면·받아쓰기·연습 복습은 아님 · 복습을 닫으면 🎤 칸·🏁를 다시 봄', async () => {
  const { run, reviewCalls, reviewState, speakState, videoState, els } = loadPlayer();
  reviewState.stats = [due(1), due(2), due(3), due(4)];
  run('state.cues = [{start:1,end:2,en:"a",ko:""},{start:2,end:3,en:"b",ko:""},{start:3,end:4,en:"c",ko:""},{start:4,end:5,en:"d",ko:""}]; settings.reviewCount = 3; state.item = { id: "ep1", title: "t" }; openReviewNow();');
  const o = reviewCalls[0];
  o.onSentence({ start: 1, en: 'a' }, false);
  assert.deepEqual(speakState.saidCues, [], '못 하면 아니다');
  o.onSentence({ start: 2, en: 'b' }, true);
  assert.deepEqual(speakState.saidCues, [2], '통과 — 말해 본 문장');
  o.onDictation({ type: 'dictation', cue: { start: 3, en: 'c' }, rec: due(3) }, true);
  assert.deepEqual(speakState.saidCues, [2], '받아쓰기는 따라 말하기가 아니다');
  speakState.said = 4;
  run("$('player-msg').hidden = true;");
  o.onDone({ started: true, done: 3, passed: 2, finished: true });
  await tick();
  assert.equal(els['said-counter'].textContent, '🎤 말한 문장 4/4', '복습을 닫으면 칸을 새로');
  assert.deepEqual(JSON.parse(JSON.stringify(videoState.calls)), [[{ id: 'ep1', total: 4, pct: 100 }]], '복습을 닫으면 🏁를 다시 본다');
  // 연습 복습(⚙ 지금 복습 해보기)은 기록이 없다
  run('startReview([{ type: "sentence", rec: ' + JSON.stringify(due(4)) + ', cue: state.cues[3] }], true)');
  reviewCalls[reviewCalls.length - 1].onSentence({ start: 4, en: 'd' }, true);
  assert.deepEqual(speakState.saidCues, [2], '연습 복습');
});

test('🔍 Codex 65차 #6 — 보상 알림(sayWhenFree)은 말 칸이 빌 때 띄운다(덮지 않음) · 그 사이 다른 영상을 열거나 닫으면 안 띄운다 · 🎤 연속·🏁 둘 다 이것으로', async () => {
  const { run, els } = loadPlayer();
  run("state.item = { id: 'a' }; $('player-msg').textContent = '🔥 3일 연속 학습!'; $('player-msg').hidden = false; sayWhenFree('🎤 5문장 연속 성공! 💰+5', 3500);");
  assert.equal(els['player-msg'].textContent, '🔥 3일 연속 학습!', '떠 있는 말은 덮지 않는다');
  run('hidePlayerMessage()');
  await new Promise((r) => setTimeout(r, 1100));
  assert.equal(els['player-msg'].textContent, '🎤 5문장 연속 성공! 💰+5', '비고 나서 띄운다');
  assert.equal(els['player-msg'].hidden, false);
  // 기다리는 사이 다른 영상을 열었다
  run("$('player-msg').textContent = 'X'; $('player-msg').hidden = false; sayWhenFree('🏁 옛 영상', 6000); state.item = { id: 'b' }; hidePlayerMessage();");
  await new Promise((r) => setTimeout(r, 1100));
  assert.notEqual(els['player-msg'].textContent, '🏁 옛 영상', '다른 영상에서는 안 띄운다');
  // 닫은 뒤
  run("$('player-msg').hidden = true; state.open = false; sayWhenFree('🏁 닫음', 6000); state.open = true;");
  assert.notEqual(els['player-msg'].textContent, '🏁 닫음', '닫은 플레이어에는 안 띄운다');
  // 빈 칸이면 바로
  run("$('player-msg').hidden = true; sayWhenFree('바로', 3000);");
  assert.equal(els['player-msg'].textContent, '바로');
  run('hidePlayerMessage()');
  const pl = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  assert.ok(!pl.includes("if ($('player-msg').hidden) say(); else setTimeout(say, 3000);"), '덮을 수 있는 옛 꼴이 남지 않게');
  assert.match(pl, /sayWhenFree\(`🎤 \$\{n\}문장 연속 성공! 💰\+\$\{c\}`, 3500\);/);
});

// 🎤 v292 감탄사 줄 (2026-10-18 아버님 "진행하자") — "Huh?" "Whoa!"는 인식기가 글자로 못 바꿔 아무리 따라 해도 "다시 한번!"이었다
test('🎤 v292 감탄사만 있는 줄은 미니언즈어 줄처럼 — 마이크를 안 켜고 따라 말하기 대기만 · 끝까지 들으면 말해 본 문장(🏁) · 진짜 낱말이 있는 줄은 그대로 확인', () => {
  const { run, ctx, speakState } = loadPlayerWithSpeak([]);
  let calls = 0;
  ctx.runSpeakCheck = () => { calls++; return { promise: new Promise(() => {}), stop() {}, cancel() {} }; };
  ctx.REAL_VOCAB = REAL_VOCAB;
  run('state.vocab = REAL_VOCAB;');
  for (const s of ['Huh?', 'Whoa, whoa, whoa!', 'Hmm.', 'Ow! Ow! Ow!', 'Oh, Gengar!']) assert.equal(run(`speakableCue({ en: ${JSON.stringify(s)} })`), false, s);
  for (const s of ['Uh, Sheriff?', 'Uh… No?', 'Whoa! Look at that!', 'Hey!', 'Wow!']) assert.equal(run(`speakableCue({ en: ${JSON.stringify(s)} })`), true, s);
  run('state.cues = [{start:0,end:1,en:"Huh?",ko:""},{start:2,end:4,en:"Whoa! Look at that!",ko:""}]; state.idx = 0; state.speakPassed = false;');
  run('startShadowWait(state.cues[0])');
  assert.equal(calls, 0, '감탄사 줄 — 마이크(인식)를 안 켠다');
  assert.equal(run('!!state.speakRun'), false);
  assert.equal(run('!!state.shadowTimer'), true, '따라 말하기 대기 시간만');
  run('cancelShadowWait(); markDone(state.cues[0]);');
  assert.deepEqual(speakState.saidCues, [0], '끝까지 들으면 🎤 말해 본 문장 (확인하지 않는 줄)');
  run('state.idx = 1; state.speakPassed = false; startShadowWait(state.cues[1])');
  assert.equal(calls, 1, '섞인 줄은 그대로 확인');
  run('cancelShadowWait(); markDone(state.cues[1]);');
  assert.deepEqual(speakState.saidCues, [0], '확인하는 줄은 통과해야 말해 본 문장');
});

test('🎤 v292 🔁 복습·⚔️ 배틀의 따라 말하기(speakSentence) — 확인하지 않는 줄은 마이크 없이 기다렸다가 통과(quiet) · 다 말했어요·닫기 · 확인하는 줄은 그대로 인식', async () => {
  const { run, ctx } = loadPlayer();
  let calls = 0;
  ctx.runSpeakCheck = () => { calls++; let res; const promise = new Promise((r) => { res = r; }); return { promise, stop() { res({ passed: true, method: 'speech', transcript: 'look at that', score: { matched: 3, total: 3, ratio: 1 } }); }, cancel() {} }; };
  await tick(); // 켤 때 단어장 읽기(스텁)가 끝난 뒤에 진짜 단어장을 넣는다 — 안 그러면 스텁이 덮는다
  ctx.REAL_VOCAB = REAL_VOCAB;
  run('state.vocab = REAL_VOCAB; settings.shadowFactor = 0;');
  // ① 감탄사 줄 — 듣기 → (다 말했어요) → 통과
  let stop = null;
  let got = null;
  run('speakSentence')({ start: 0, end: 1, en: 'Huh?' }, { register(s) { stop = s; }, onListening() {} }).then((r) => { got = r; });
  assert.equal(run('state.puzzlePlaying'), true, '먼저 문장을 들려준다');
  stop(); // 듣기 건너뛰기 → 따라 하기
  assert.equal(calls, 0, '인식을 안 켠다');
  assert.equal(got, null, '바로 넘어가지 않는다 — 따라 해 볼 시간');
  stop(); // 다 말했어요
  await tick();
  assert.deepEqual([got.passed, got.method, got.score], [true, 'quiet', null]);
  // ② 시간이 지나도 통과 (shadowFactor 0 → 1.5초)
  got = null;
  run('speakSentence')({ start: 0, end: 1, en: 'Whoa!' }, { register(s) { stop = s; } }).then((r) => { got = r; });
  stop();
  await new Promise((r) => setTimeout(r, 1600));
  assert.equal(got && got.method, 'quiet', '기다리면 저절로');
  // ③ 닫기 — 결과 없음(cancelled)
  got = null;
  run('speakSentence')({ start: 0, end: 1, en: 'Hmm.' }, { register(s) { stop = s; } }).then((r) => { got = r; });
  stop(); stop('cancel');
  await tick();
  assert.equal(got && got.method, 'cancelled');
  // ④ 확인하는 줄은 인식
  got = null;
  run('speakSentence')({ start: 2, end: 4, en: 'Whoa! Look at that!' }, { register(s) { stop = s; } }).then((r) => { got = r; });
  stop(); stop();
  await tick();
  assert.deepEqual([calls, got.method], [1, 'speech']);
});

test('🎤 v292 🔁 복습 — 확인하지 않는 줄을 통과해도 ⚡💰는 없다(일정·말해 본 문장만) · 확인하는 줄은 그대로 · ⚔️ 배틀 문장은 확인하는 줄에서만 고른다', () => {
  const { run, ctx, reviewCalls, reviewState, speakState, xpLog, coinLog } = loadPlayer();
  ctx.REAL_VOCAB = REAL_VOCAB;
  reviewState.stats = [due(1, { en: 'Gengar, Haunter, Gastly!' }), due(2, { en: 'I like it.' })];
  run('state.vocab = REAL_VOCAB; state.cues = [{start:1,end:2,en:"Gengar, Haunter, Gastly!",ko:""},{start:2,end:3,en:"I like it.",ko:""}]; settings.reviewCount = 2; state.item = { id: "x", title: "t" }; openReviewNow();');
  const o = reviewCalls[0];
  assert.ok(o, '복습이 열림');
  o.onSentence({ start: 1, en: 'Gengar, Haunter, Gastly!' }, true);
  assert.deepEqual([xpLog.length, coinLog.length], [0, 0], '확인하지 않는 줄 — 보상 없음');
  assert.deepEqual(speakState.saidCues, [1], '일정·말해 본 문장은 넘긴다');
  o.onSentence({ start: 2, en: 'I like it.' }, true);
  assert.equal(xpLog.length, 1, '확인하는 줄은 ⚡');
  assert.equal(coinLog.length, 1, '확인하는 줄은 💰');
  // ⚔️ 배틀 — 모아 둔 문장 맨 앞이 감탄사 줄이어도 확인하는 줄을 고른다 (스텁 pickPuzzle은 맨 앞)
  run('state.cues = [{start:0,end:1,en:"Whoa, whoa, whoa!",ko:""},{start:2,end:4,en:"We have to go now.",ko:""}]; state.idx = 1; state.puzzlePool = [state.cues[0]]; state.battleLastCue = null;');
  assert.equal(run('battleCue().en'), 'We have to go now.');
  // 모아 둔 문장이 방금 것뿐이면 근처 문장에서 — 그때도 감탄사 줄은 안 고른다
  run('state.puzzlePool = []; state.cues = [{start:0,end:1,en:"Huh?",ko:""},{start:2,end:4,en:"We have to go now.",ko:""}]; state.idx = 1; state.battleLastCue = state.cues[1];');
  assert.equal(run('battleCue().en'), 'We have to go now.', '근처 문장 대비 길');
});

test('🎤 v292 ⚙ 지금 복습 해보기(연습) — 확인하지 않는 줄(이름 외침·미니언즈어)은 빼고 고른다', () => {
  const { run, ctx, reviewCalls, reviewState } = loadPlayer();
  ctx.REAL_VOCAB = REAL_VOCAB;
  reviewState.stats = [due(1, { en: 'Gengar, Haunter, Gastly!', lastAt: 9 }), due(2, { en: 'I like it.', lastAt: 1 })];
  run('state.vocab = REAL_VOCAB; state.vocabViews = []; state.cues = [{start:1,end:2,en:"Gengar, Haunter, Gastly!",ko:""},{start:2,end:3,en:"I like it.",ko:""}]; settings.reviewCount = 5; state.item = { id: "x", title: "t" }; openPracticeReview();');
  assert.deepEqual(reviewCalls[reviewCalls.length - 1].items.map((it) => it.cue.en), ['I like it.']);
});

test('🎤 v292 단어 칩 — 감탄사는 흐리게(sound) · 누를 수 없다 · 맞은 낱말·놓친 낱말은 전처럼', () => {
  const { run, els } = loadPlayer();
  run('renderSpeakWords({ start: 0, end: 2, en: "Whoa! Look at that!" }, { method: "speech", transcript: "look at", score: { matched: 2, total: 3, ratio: 0.67 } })');
  assert.deepEqual(els['shadow-words'].children.map((b) => [b.textContent, b.className, !!b.disabled]), [
    ['Whoa!', 'sw-word sound', true], ['Look', 'sw-word ok', true], ['at', 'sw-word ok', true], ['that!', 'sw-word miss', false],
  ]);
});

// 🔍 Codex 98차 (아버님 "모두 반영해") — 확인하지 않는 줄의 "조용히 통과"가 보상으로 이어지던 길 · 단어장이 없을 때
test('🔍 Codex 98차 ① ⚔️ 배틀 — 낼 만한 문장이 없어도 마지막 대비로 감탄사 줄을 고르지 않는다(가장 가까운 확인하는 줄) · 확인하는 줄이 하나도 없을 때만 지금 줄', () => {
  const { run, ctx } = loadPlayer();
  ctx.REAL_VOCAB = REAL_VOCAB;
  ctx.pickPuzzle = () => null; // 진짜 pickPuzzle은 3~8단어만 — 짧은 줄뿐이면 마지막 대비로 간다
  run('state.vocab = REAL_VOCAB; state.cues = [{start:0,end:1,en:"We have to go now.",ko:""},{start:2,end:3,en:"Huh?",ko:""},{start:4,end:5,en:"Whoa!",ko:""}]; state.idx = 2; state.puzzlePool = []; state.battleLastCue = null;');
  assert.equal(run('battleCue().en'), 'We have to go now.');
  run('state.cues = [{start:0,end:1,en:"Huh?",ko:""},{start:2,end:3,en:"Whoa!",ko:""},{start:4,end:5,en:"Stop right there!",ko:""}]; state.idx = 1;');
  assert.equal(run('battleCue().en'), 'Stop right there!', '앞에 없으면 뒤에서');
  run('state.cues = [{start:0,end:1,en:"Huh?",ko:""},{start:2,end:3,en:"Whoa!",ko:""}]; state.idx = 1;');
  assert.equal(run('battleCue().en'), 'Whoa!', '확인하는 줄이 하나도 없으면 지금 줄 (배틀이 멈추지 않게)');
});

test('🔍 Codex 98차 ② 🔁 복습 — 확인하지 않는 줄만 있는 회차는 끝내도 완주 보상(⚡💰·🌟·🍄·🔶)이 없다(일정만) · 섞인 회차의 🔶 셈은 확인하는 줄만', async () => {
  const { run, ctx, reviewCalls, reviewState, xpLog, coinLog, itemLog, mushroomState } = loadPlayer();
  await tick();
  ctx.REAL_VOCAB = REAL_VOCAB;
  reviewState.stats = [due(1, { en: 'Gengar, Haunter, Gastly!' }), due(2, { en: 'Pikachu, Raichu, Pichu!' })];
  run('state.vocab = REAL_VOCAB; state.vocabViews = []; state.cues = [{start:1,end:2,en:"Gengar, Haunter, Gastly!",ko:""},{start:2,end:3,en:"Pikachu, Raichu, Pichu!",ko:""}]; settings.reviewCount = 5; state.item = { id: "x", title: "t" }; openReviewNow();');
  let o = reviewCalls[reviewCalls.length - 1];
  assert.equal(o.items.length, 2, '회차에는 들어간다 (일정이 넘어가야 홈 숫자가 준다)');
  o.onSentence(o.items[0].cue, true, o.items[0]);
  o.onSentence(o.items[1].cue, true, o.items[1]);
  await o.onFinished();
  await tick();
  assert.deepEqual([xpLog.length, coinLog.length, itemLog.length, reviewState.rounds, mushroomState.today, (reviewState.stoneKeys || []).length], [0, 0, 0, 0, 0, 0], '말하지 않은 회차 — 보상 없음');
  // 섞인 회차: 확인하지 않는 줄 셋 + 확인하는 줄 하나를 못 함 → 🔶 셈은 확인하는 줄 하나뿐(하나까지 봐주기는 셋 이상일 때)
  reviewState.stats = [due(1, { en: 'Gengar, Haunter, Gastly!' }), due(2, { en: 'Pikachu, Raichu, Pichu!' }), due(3, { en: 'Eevee, Vaporeon, Jolteon!' }), due(4, { en: 'I like it.' })];
  reviewState.items = 0; reviewState.sentences = 0; // 오늘 복습 수를 비운다 — 안 그러면 회차 길이가 남은 수로 준다
  run('state.cues = [{start:1,end:2,en:"Gengar, Haunter, Gastly!",ko:""},{start:2,end:3,en:"Pikachu, Raichu, Pichu!",ko:""},{start:3,end:4,en:"Eevee, Vaporeon, Jolteon!",ko:""},{start:4,end:5,en:"I like it.",ko:""}]; state.reviewOpen = false; openReviewNow();');
  o = reviewCalls[reviewCalls.length - 1];
  assert.equal(o.items.length, 4);
  for (const it of o.items) o.onSentence(it.cue, it.cue.en !== 'I like it.', it);
  await o.onFinished();
  await tick();
  assert.equal(reviewState.rounds, 1, '말한 줄이 있으면 완주');
  assert.equal(xpLog.length > 0, true);
  assert.deepEqual(reviewState.stoneKeys || [], [], '확인하는 줄을 못 했으니 🔶 없음 (전엔 넷 중 하나 못 함으로 봐줬다)');
  // 끝 화면은 보상이 없는 까닭을 말한다 — ⚡💰 칩 대신
  const rv = fs.readFileSync(new URL('../js/review.js', import.meta.url), 'utf8');
  assert.match(rv, /given\.quietOnly\) box\.appendChild\(el\('div', 'review-done-note', '🗣 이번엔 따라 해 보는 문장만 있어서 보상은 없어요'\)\);\s*else if \(!o\.practice && given\) \{/);
});

test('🔍 Codex 98차 ③ 💖 덤 — 확인하지 않는 줄은 통과해도 ⚡💰 없음(오늘 덤으로 푼 것만 적음) · 확인하는 줄은 그대로', async () => {
  const { run, ctx, reviewCalls, reviewState, xpLog, coinLog } = loadPlayer();
  await tick();
  ctx.REAL_VOCAB = REAL_VOCAB;
  reviewState.stats = [due(4, { en: 'I like it.' })];
  run('state.vocab = REAL_VOCAB; state.vocabViews = []; state.cues = [{start:1,end:2,en:"Gengar, Haunter, Gastly!",ko:""},{start:4,end:5,en:"I like it.",ko:""}]; settings.reviewCount = 5; state.item = { id: "x", title: "t" }; openReviewNow();');
  const o = reviewCalls[reviewCalls.length - 1];
  o.onSentence({ start: 1, end: 2, en: 'Gengar, Haunter, Gastly!' }, true, { type: 'sentence', extra: true });
  await tick();
  assert.deepEqual([xpLog.length, coinLog.length], [0, 0], '말하지 않은 덤');
  assert.deepEqual(reviewState.favDone, [1], '덤으로 푼 날은 적는다');
  o.onSentence({ start: 4, end: 5, en: 'I like it.' }, true, { type: 'sentence', extra: true });
  await tick();
  assert.deepEqual([xpLog.length, coinLog.length], [1, 1]);
});

test('🔍 Codex 98차 ⑤ 단어장을 못 읽어도 감탄사만 있는 줄은 확인하지 않는다 — 다른 줄은 평소대로', () => {
  const { run } = loadPlayerWithSpeak([]);
  run('state.vocab = null;');
  assert.equal(run('speakableCue({ en: "Huh?" })'), false);
  assert.equal(run('speakableCue({ en: "Whoa, whoa, whoa!" })'), false);
  assert.equal(run('speakableCue({ en: "Wait!" })'), true);
  assert.equal(run('speakableCue({ en: "Bello! Poopaye!" })'), true, '판단할 근거가 없으면 막지 않는다 (옛 규칙 그대로)');
});

// ───────────────────── 📝 문법 쪽지 (v349, 2026-10-27) ─────────────────────
// 아버님 "문법 문제를 만들자는 건 과목을 새롭게 만들자는 게 아니었다 — 기존 영어 과목 중간중간에" → 🔁·🔤와 같은 자리
// 규칙(noteDue·dealNote·grammarRule)은 grammar348.test.js · 여기서는 **영상 흐름에 제대로 걸리는지**만 본다

/** 쪽지를 켠 플레이어 */
function loadGrammarPlayer() {
  const p = loadPlayer();
  p.run('settings.grammarNote = true; settings.listenFirst = 0;'); // 듣기 먼저를 끄면 onCueEnd가 바로 다음 길로 간다
  return p;
}

test('📝 그날 끝낸 문장 8개에 첫 쪽지 · 그 뒤 15문장마다 · 하루 3장 · 끔·부모 모드면 안 걸린다', () => {
  const { run, grammarState } = loadGrammarPlayer();
  run(`${cues5} maybeGrammar(7);`);
  assert.equal(run('state.grammarPending'), false, '7문장으로는 안 걸린다');
  run('maybeGrammar(8);');
  assert.equal(run('state.grammarPending'), true, '8문장이면 걸린다');
  assert.ok(grammarState.loads >= 1, '원고를 미리 받아 둔다');
  run('state.grammarPending = false;');
  grammarState.today = 1;
  run('maybeGrammar(22);');
  assert.equal(run('state.grammarPending'), false, '한 장 뒤엔 23문장부터');
  run('maybeGrammar(23);');
  assert.equal(run('state.grammarPending'), true);
  run('state.grammarPending = false;');
  grammarState.today = 3;
  run('maybeGrammar(500);');
  assert.equal(run('state.grammarPending'), false, '하루 3장까지');
  grammarState.today = 0;
  run('settings.grammarNote = false; maybeGrammar(8);');
  assert.equal(run('state.grammarPending'), false, '⚙ 끔');
  run('settings.grammarNote = true; state.parentMode = true; maybeGrammar(8);');
  assert.equal(run('state.grammarPending'), false, '부모 모드(그냥 보기)');
});

test('📝 한 번에 하나만 — 배틀·로켓단·에세이·단어 이어 주기가 걸려 있으면 비켜 주고, 쪽지가 걸려 있으면 🔤가 비켜 준다 (🔁 복습은 v472부터 단추)', async () => {
  const { run, vocabViewsStub } = loadGrammarPlayer();
  run(cues5);
  for (const k of ['state.battlePending = { id: 25 }', 'state.rocketPending = true', 'state.essayPending = true', 'state.matchPending = { items: [] }']) {
    run(`${k}; maybeGrammar(8);`);
    assert.equal(run('state.grammarPending'), false, k);
    run('state.battlePending = null; state.rocketPending = false; state.essayPending = false; state.matchPending = null;');
  }
  run('maybeGrammar(8);');
  assert.equal(run('state.grammarPending'), true, '아무것도 없으면 걸린다');
  setVocab(vocabViewsStub, vocabList(20));
  run('maybeMatch();');
  await tick();
  assert.equal(run('state.matchPending'), null, '🔤는 쪽지 다음 기회에');
});

test('📝 문장을 끝낼 때(markDone) 8번째 문장이면 걸리고 · 다음 문장으로 넘어갈 때 열린다 · 끝내면 원래 가려던 문장으로', async () => {
  const { ctx, run, grammarCalls, grammarState, xpLog, coinLog, els } = loadGrammarPlayer();
  const keys = new Set();
  ctx.track.done = (cue) => { keys.add(cue.start); };
  ctx.track.todayDone = () => keys.size + 7; // 오늘 다른 영상에서 7문장을 했다
  run(`${cues5} goTo(0);`);
  run('markDone(state.cues[0]);');
  assert.equal(run('state.grammarPending'), true, '그날 8번째 문장');
  run('goTo(1);');
  await tick();
  assert.equal(grammarCalls.length, 1, '넘어가기 전에 열린다');
  assert.equal(run('state.idx'), 0, '끝날 때까지는 안 넘어감');
  assert.equal(run('state.grammarPending'), false, '열었으면 플래그를 내린다');
  assert.equal(run('state.grammarOpen'), true);
  assert.equal(els['view-player'].inert, true, '영상 화면을 막는다');
  run('goTo(2);');
  assert.equal(run('state.idx'), 0, '쪽지 중에는 다른 이동이 끼지 않는다');
  const xpBefore = xpLog.length;
  const got = { ...(await grammarCalls[0].onReward(0)) }; // vm 안 객체 → 이 쪽 객체로
  assert.deepEqual(got, { xp: matchXp(0), coin: matchCoins(0) }, '🔤 단어 이어 주기와 같은 계단');
  assert.equal(xpLog[xpBefore], matchXp(0));
  assert.equal(coinLog[coinLog.length - 1], matchCoins(0));
  assert.equal(grammarState.today, 1, '오늘 장 수에 센다');
  grammarCalls[0].onDone();
  assert.equal(run('state.idx'), 1, '원래 가려던 문장으로');
  assert.equal(run('state.grammarOpen'), false);
  assert.equal(els['view-player'].inert, false);
});

test('📝 계단: 틀림 1~2는 가운데 · 3 이상은 가장 적게 · 오늘 몫을 다른 창이 먼저 다 썼으면 ⚡💰 없음(그래도 이어 감)', async () => {
  const { run, grammarCalls, grammarState, xpLog } = loadGrammarPlayer();
  run(`${cues5} state.idx = 1; state.grammarPending = true; goTo(2);`);
  await tick();
  assert.deepEqual({ ...(await grammarCalls[0].onReward(2)) }, { xp: matchXp(2), coin: matchCoins(2) });
  assert.ok(matchXp(2) < matchXp(0) && matchXp(5) < matchXp(2));
  grammarCalls[0].onDone();
  run('state.grammarPending = true; goTo(3);');
  await tick();
  grammarState.full = true;
  const before = xpLog.length;
  assert.equal(await grammarCalls[1].onReward(0), null, '몫이 없으면 null');
  assert.equal(xpLog.length, before, '⚡ 없음');
  grammarCalls[1].onDone();
  assert.equal(run('state.idx'), 3, '학습은 이어진다');
});

test('📝 원고를 못 받았거나 낼 단원이 없으면 열지 않고 바로 이어 간다', async () => {
  const { run, grammarCalls, grammarState } = loadGrammarPlayer();
  grammarState.load = false;
  run(`${cues5} state.idx = 1; state.grammarPending = true; goTo(2);`);
  await tick();
  assert.deepEqual([grammarCalls.length, run('state.idx'), run('state.grammarOpen')], [0, 2, false]);
  grammarState.load = true;
  grammarState.note = null;
  run('state.grammarPending = true; goTo(3);');
  await tick();
  assert.deepEqual([grammarCalls.length, run('state.idx'), run('state.grammarOpen')], [0, 3, false]);
  // 🔍 Codex 153차 #3: 그리다 깨지면 반쯤 열린 창을 닫고 이어 간다
  grammarState.note = undefined;
  grammarState.throwOpen = true;
  const closedBefore = grammarState.closed;
  run('state.grammarPending = true; goTo(4);');
  await tick();
  assert.deepEqual([run('state.idx'), run('state.grammarOpen'), grammarState.closed > closedBefore], [4, false, true], '창을 닫고 가려던 문장으로');
});

test('📝 onCueEnd 다음 문장 길 · 마지막 문장 길(두 곳) — 배틀 다음 · 퍼즐보다 먼저 · 마지막 문장이면 제자리로', async () => {
  const { run, grammarCalls } = loadGrammarPlayer();
  run(`${cues5} goTo(1); state.grammarPending = true; onCueEnd();`);
  await tick();
  assert.equal(grammarCalls.length, 1, 'onCueEnd 다음 문장 길');
  grammarCalls[0].onDone();
  assert.equal(run('state.idx'), 2);
  run('goTo(4); state.grammarPending = true; onCueEnd();');
  await tick();
  assert.equal(grammarCalls.length, 2, 'onCueEnd 마지막 문장 길');
  grammarCalls[1].onDone();
  assert.equal(run('state.idx'), 4, '끝났으니 제자리');
  run('state.grammarPending = true; state.shadowNext = "next"; afterShadowWait();');
  await tick();
  assert.equal(grammarCalls.length, 3, '따라 말하기 길의 마지막 문장');
  grammarCalls[2].onDone();
  assert.equal(run('state.idx'), 4);
  // 배틀이 같이 걸려 있으면 배틀이 먼저 — 쪽지는 다음 전환에
  run('goTo(1); state.battlePending = { id: 25 }; state.grammarPending = true; goTo(2);');
  await tick();
  assert.equal(grammarCalls.length, 3, '배틀이 먼저');
  assert.equal(run('state.grammarPending'), true, '쪽지는 남아 다음 전환에');
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  const goToBody = src.slice(src.indexOf('function goTo('), src.indexOf('function step('));
  assert.ok(goToBody.indexOf('state.grammarPending') > goToBody.indexOf('state.battlePending') && goToBody.indexOf('state.grammarPending') < goToBody.indexOf('puzzleReady()'), 'goTo: 배틀 → 쪽지 → 퍼즐');
});

test('📝 영상을 닫으면 쪽지를 접고(보상 없음) 걸린 것도 지운다 · 받는 사이 닫으면 열지 않는다 · 단축키 무시', async () => {
  const { run, grammarCalls, grammarState } = loadGrammarPlayer();
  run(`${cues5} state.idx = 1; state.grammarPending = true; goTo(2);`);
  run('closeMedia();');
  await tick();
  assert.equal(grammarCalls.length, 0, '받는 사이 닫으면 열지 않는다');
  assert.deepEqual([run('state.grammarOpen'), run('state.grammarPending')], [false, false]);
  assert.ok(grammarState.closed >= 1, 'closeGrammarNote');
  assert.equal(grammarState.today, 0, '끝낸 게 아니니 장 수에 안 센다');
  // 걸려만 있고 아직 안 열린 쪽지도 닫으면 지운다 (다른 영상에서 열리지 않게)
  run('state.open = true; state.grammarPending = true; closeMedia();');
  assert.equal(run('state.grammarPending'), false, '걸려 있던 쪽지도 지운다');
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  assert.ok(/state\.matchOpen \|\| state\.grammarOpen\) return; \/\/ 퍼즐/.test(src), '쪽지 화면 중에는 플레이어 단축키 무시');
});

test('📝 쪽지를 끝내면 force로 이어 간다 — 같이 걸린 에세이는 이번 전환에 안 열리고 다음 전환에 (한 전환에 하나)', async () => {
  const { run, grammarCalls, essayCalls } = loadGrammarPlayer();
  run(`${cues5} state.idx = 1; state.grammarPending = true; state.essayPending = true; goTo(2);`);
  await tick();
  assert.deepEqual([grammarCalls.length, essayCalls.length], [1, 0], '쪽지가 먼저(goTo 순서 — 배틀 다음 · 퍼즐·에세이보다 먼저)');
  grammarCalls[0].onDone();
  assert.deepEqual([run('state.idx'), essayCalls.length, run('state.essayPending')], [2, 0, true], '에세이는 다음 전환에');
});

// ───────────────────── 🔤 진우 철자 쪽지 (v356) ─────────────────────
// 📝 쪽지의 그날 첫 자리(8문장)를 쓴다 · 오늘 끝냈으면 📝 문법 쪽지는 한 자리(15문장) 뒤로 · 같은 깃발(grammarPending·grammarOpen)로 다른 것과 한 번에 하나
// (규칙·창은 tests/spell356.test.js — 낱말은 지어낸 것)
const SPELL_ROWS = [{ w: 'zebra', from: ['zebbra'], n: 2, day: 1, s: 'I saw a zebra.' }, { w: 'rabbit', from: ['rabit'], n: 1, day: 1, s: 'A rabbit ran.' }];

test('🔤 낼 낱말이 있으면 그날 첫 쪽지 자리(8문장)는 철자 쪽지 · 📝 쪽지는 안 열림 · 쪽지 중엔 이동이 안 끼임 · 끝내면 원래 가려던 문장으로', async () => {
  const { run, spellCalls, spellState, grammarCalls, els } = loadGrammarPlayer();
  spellState.rows = SPELL_ROWS;
  run(`${cues5} state.idx = 0; maybeGrammar(7);`);
  assert.equal(run('state.grammarPending'), false, '7문장으로는 안 걸린다');
  run('maybeGrammar(8);');
  assert.deepEqual([run('state.grammarPending'), run('state.spellPending')], [true, true]);
  run('goTo(1);');
  await tick();
  assert.deepEqual([spellCalls.length, grammarCalls.length], [1, 0]);
  assert.deepEqual(spellCalls[0].words.map((w) => w.w), ['zebra', 'rabbit'], '자주 틀린 것 먼저');
  assert.deepEqual([run('state.idx'), run('state.grammarOpen'), run('state.grammarPending'), run('state.spellPending')], [0, true, false, false]);
  assert.equal(els['view-player'].inert, true, '영상 화면을 막는다');
  run('goTo(2);');
  assert.equal(run('state.idx'), 0, '쪽지 중에는 다른 이동이 끼지 않는다');
  spellCalls[0].onDone();
  assert.deepEqual([run('state.idx'), run('state.grammarOpen'), els['view-player'].inert], [1, false, false], '원래 가려던 문장으로');
});

test('🔤 오늘 철자 쪽지를 끝냈으면 📝 문법 쪽지는 한 자리 뒤(23문장) · 낼 낱말이 없으면 8문장에 📝 · ⚙ 끔·부모 모드면 안 걸린다', () => {
  const { run, spellState } = loadGrammarPlayer();
  spellState.rows = SPELL_ROWS;
  spellState.days = { [realDayNum(Date.now())]: 1 };
  run(`${cues5} maybeGrammar(8);`);
  assert.equal(run('state.grammarPending'), false, '8문장 자리는 철자가 썼다');
  run('maybeGrammar(22);');
  assert.equal(run('state.grammarPending'), false);
  run('maybeGrammar(23);');
  assert.deepEqual([run('state.grammarPending'), run('state.spellPending')], [true, false], '📝 쪽지');
  run('state.grammarPending = false;');
  spellState.rows = [];
  spellState.days = {};
  run('maybeGrammar(8);');
  assert.deepEqual([run('state.grammarPending'), run('state.spellPending')], [true, false], '낱말이 없으면 📝 그대로');
  run('state.grammarPending = false;');
  spellState.rows = SPELL_ROWS;
  run('settings.grammarNote = false; maybeGrammar(8);');
  assert.equal(run('state.grammarPending'), false, '⚙ 끔');
  run('settings.grammarNote = true; state.parentMode = true; maybeGrammar(8);');
  assert.equal(run('state.grammarPending'), false, '부모 모드');
});

test('🔤 영상을 닫으면 철자 쪽지를 접는다(저장·보상 없음) · 그리다 깨지면 막은 것을 풀고 이어 감 · 낼 낱말이 그 사이 없어졌으면 그대로 이동', async () => {
  const { run, spellCalls, spellState } = loadGrammarPlayer();
  spellState.rows = SPELL_ROWS;
  run(`${cues5} maybeGrammar(8); goTo(1);`);
  await tick();
  assert.equal(spellCalls.length, 1);
  run('closeMedia();');
  assert.ok(spellState.closed >= 1, 'closeSpellNote');
  assert.deepEqual([run('state.grammarOpen'), run('state.grammarPending')], [false, false]);
  run(`state.open = true; ${cues5} state.idx = 0; state.grammarPending = false; state.grammarOpen = false;`);
  spellState.throwOpen = true;
  run('maybeGrammar(8); goTo(1);');
  await tick();
  assert.deepEqual([run('state.idx'), run('state.grammarOpen')], [1, false], '깨져도 이어 감');
  spellState.throwOpen = false;
  run('state.idx = 1; maybeGrammar(8);');
  spellState.states = { zebra: { box: 1, due: realDayNum(Date.now()) + 1, at: Date.now(), miss: 0, d0: 1 }, rabbit: { box: 1, due: realDayNum(Date.now()) + 1, at: Date.now(), miss: 0, d0: 1 } };
  run('goTo(2);');
  await tick();
  assert.deepEqual([spellCalls.length, run('state.idx'), run('state.grammarOpen')], [1, 2, false], '낼 낱말이 없으면 안 열고 이동');
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  assert.ok(src.includes('if (!state.parentMode && settings.grammarNote !== false) syncSpellRows().catch'), '영상을 열 때 낱말 받기');
});

// ───────────────────── 🎬 영상 문장 문제 (v350) ─────────────────────
// 쪽지를 열 때 진우가 끝낸 문장을 모아 prepareNote에 넘긴다 — 받아 둔 원고가 없으면 기록을 안 읽는다 · 🔊는 그 구간만 · 닫으면 제자리
// (고르기 규칙은 tests/grammarvideo350.test.js)

test('🎬 받아 둔 원고가 없으면 기록을 안 읽고 src 없이 — 있으면 지금 영상에서 오늘 끝낸 문장(최근 것부터 · cue)과 다른 기록(영상 이름 · 지금 영상이면 cue)', async () => {
  const { run, grammarCalls, grammarState } = loadGrammarPlayer();
  run(`${cues5} state.item = { id: 'v1', title: '영상1' }; state.idx = 1; state.grammarPending = true; goTo(2);`);
  await tick(); await tick();
  assert.equal(grammarCalls.length, 1);
  assert.equal(grammarState.src, null, '원고가 없으면 src 없음');
  assert.equal(grammarState.statReads || 0, 0, '기록을 읽지 않는다');
  grammarCalls[0].onDone();
  grammarState.videoList = [{ id: 'V001' }];
  grammarState.doneKeys = ['v1|10', 'v9|5', 'v1|30', 'v1|99'];
  grammarState.items = [{ id: 'v1', title: '영상1' }, { id: 'v2', title: '영상2' }];
  grammarState.stats = [
    { key: 'v1|20', itemId: 'v1', en: 'b', done: true, lastAt: 5 },
    { key: 'v2|10', itemId: 'v2', en: 'x', done: true, lastAt: 9 },
    { key: 'v2|20', itemId: 'v2', en: 'y', done: false, lastAt: 9 },
    { key: 'v3|10', itemId: 'v3', en: 'z', done: true, lastAt: 9 },
  ];
  run('state.grammarPending = true; goTo(3);');
  await tick(); await tick();
  assert.equal(grammarCalls.length, 2);
  const src = grammarState.src;
  assert.deepEqual(src.now.map((x) => [x.en, x.title, x.cue && x.cue.start]), [['c', '영상1', 3], ['a', '영상1', 1]], '이 영상에서 오늘 끝낸 것 — 최근 것부터 · 다른 영상·없는 문장은 뺀다');
  assert.deepEqual(src.before.map((x) => [x.en, x.title, x.at, x.cue ? x.cue.start : null]), [['b', '영상1', 5, 2], ['x', '영상2', 9, null]], '끝낸 기록만 · 목록에 없는 영상은 뺀다 · 지금 영상이면 cue');
  grammarCalls[1].onDone();
  grammarState.statFail = true;
  run('state.grammarPending = true; goTo(4);');
  await tick(); await tick();
  assert.equal(grammarCalls.length, 3, '기록을 못 읽어도 쪽지는 열린다');
  assert.equal(grammarState.src.before.length, 0, 'before 없이');
});

test('🎬 🔊 그 장면 다시 듣기 — 그 구간만 틀고(지금 문장은 그대로) · 닫으면 멈추고 제자리로 · 지금 영상의 문장이 아니면 안 튼다 · 영상을 열 때 원고 받기', async () => {
  const { run, ctx, grammarCalls, grammarState, els } = loadGrammarPlayer();
  run(`${cues5} state.item = { id: 'v1', title: '영상1' }; state.idx = 1; video.currentTime = 2.5; state.grammarPending = true; startGrammar(null);`);
  await tick(); await tick();
  const call = grammarCalls[0];
  assert.equal(typeof call.onListen, 'function', '🔊 길을 넘긴다');
  call.onListen({ start: 9, end: 10, en: 'nope' });
  assert.equal(run('state.puzzleCue'), null, '지금 영상의 문장이 아니면 안 튼다');
  run('globalThis.__cue = state.cues[3];');
  call.onListen(ctx.__cue);
  assert.equal(run('state.puzzleCue === state.cues[3]'), true, 'onTick·seeked가 지금 문장을 옮기지 않게 잡아 둔다');
  assert.equal(run('video.currentTime'), 4, '그 장면 처음부터');
  assert.equal(run('video.paused'), false, '튼다');
  assert.equal(run('state.idx'), 1, '지금 문장은 그대로');
  run('video.currentTime = 4.99; onTick();');
  assert.equal(run('video.paused'), true, '구간 끝에서 멈춘다');
  assert.equal(run('state.idx'), 1);
  call.onDone();
  assert.equal(run('state.puzzleCue'), null, '닫으면 놓는다');
  assert.equal(run('state.idx'), 1);
  assert.equal(run('video.currentTime'), 2.5, '제자리로');
  assert.equal(run('state.grammarOpen'), false);
  assert.equal(els['view-player'].inert, false);
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  assert.ok(/if \(!state\.parentMode && settings\.grammarNote !== false\) syncVideoQs\(\)\.catch/.test(src), '영상을 열 때 원고 받기 (아빠 보기·⚙ 끔이면 안 받음)');
  assert.ok(/state\.grammarPending = true;\s*loadGrammar\(\)\.catch\(\(\) => \{\}\);[^\n]*\n\s*syncVideoQs\(\)\.catch/.test(src), '쪽지가 걸릴 때도 받기');
  run('maybeGrammar(8);');
  assert.ok(grammarState.syncs >= 1);
});

test('🎬 옛 기록의 🔊는 지금 자막 글이 같을 때만 (자막을 바꿨으면 다른 장면을 틀지 않게 — 🔍 Codex 154차)', async () => {
  const { run, grammarCalls, grammarState } = loadGrammarPlayer();
  grammarState.videoList = [{ id: 'V001' }];
  grammarState.items = [{ id: 'v1', title: '영상1' }];
  grammarState.stats = [{ key: 'v1|20', itemId: 'v1', en: 'B!', done: true, lastAt: 5 }, { key: 'v1|30', itemId: 'v1', en: 'other line', done: true, lastAt: 6 }];
  run(`${cues5} state.item = { id: 'v1', title: '영상1' }; state.idx = 0; state.grammarPending = true; goTo(1);`);
  await tick(); await tick();
  assert.equal(grammarCalls.length, 1);
  const b = grammarState.src.before;
  assert.deepEqual(b.map((x) => [x.en, x.cue ? x.cue.start : null]), [['B!', 2], ['other line', null]], '글이 같으면(대소문자·문장부호 무시) cue · 다르면 없음');
});

test('🎬 기록을 읽는 사이 영상을 닫으면 쪽지를 열지 않는다 · 🔊 중에 닫아도 잡아 둔 문장을 놓는다 (🔍 Codex 154차)', async () => {
  const { run, grammarCalls, grammarState } = loadGrammarPlayer();
  grammarState.videoList = [{ id: 'V001' }];
  let release;
  grammarState.statWait = new Promise((r) => { release = r; });
  run(`${cues5} state.item = { id: 'v1', title: '영상1' }; state.idx = 1; state.grammarPending = true; goTo(2);`);
  await tick(); await tick();
  assert.equal(grammarState.statReads, 1, '기록을 읽는 중');
  run('closeMedia();');
  release();
  await tick(); await tick(); await tick();
  assert.equal(grammarCalls.length, 0, '닫은 뒤엔 열지 않는다');
  assert.deepEqual([run('state.grammarOpen'), run('state.grammarPending')], [false, false]);
  grammarState.statWait = null;
  run(`state.open = true; ${cues5} state.item = { id: 'v2', title: '영상2' }; state.idx = 1; state.grammarPending = true; goTo(2);`);
  await tick(); await tick();
  assert.equal(grammarCalls.length, 1);
  grammarCalls[0].onListen(run('state.cues[0]'));
  assert.equal(run('state.puzzleCue === state.cues[0]'), true);
  run('closeMedia();');
  assert.deepEqual([run('state.puzzleCue'), run('state.puzzlePlaying'), run('state.grammarOpen')], [null, false, false], '영상을 닫으면 다 놓는다');
});

test('📝 배선: 오늘 쪽지 수는 track의 grammarNotes 선점 · 영상을 열 때도 걸린 쪽지를 지운다 · ⚙ 저장', () => {
  const track = fs.readFileSync(new URL('../js/track.js', import.meta.url), 'utf8');
  assert.ok(track.includes("return claim('grammarNotes', max, true);") && track.includes('t.daily.grammarNotes'), 'track.markGrammarNote(저장이 안 되면 안 줌 — strict) · todayGrammarNotes');
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  const open = src.slice(src.indexOf('export async function openPlayer('), src.indexOf('function closeMedia('));
  assert.ok(open.includes('state.grammarPending = false;') && open.includes('state.grammarOpen = false;'), '영상을 열 때 지운다');
  assert.ok(src.includes("settings.grammarNote = $('set-grammar').checked;") && src.includes("$('set-grammar').checked = settings.grammarNote !== false;"), '⚙ 칸');
  assert.ok(src.includes('grammarNote: true,'), '기본은 켜짐');
});

test('📝 v430 영상 시험 창 — 열면 inert·이동 막기 · 🔊 같은 대사 장면(원고 시각에 가까운 것) · 글이 다르면 원고 시각 · 영상 밖이면 못 틂 · 닫으면 보던 자리로 · 못 열면 한 줄 · 영상을 닫으면 접는다', () => {
  const { run, video, els, enTestCalls, enTestState } = loadPlayer();
  run('state.open = true; state.item = { id: "v1", title: "Test Movie" }; state.cues = [{start:1,end:2,en:"Hello there.",ko:""},{start:5,end:7,en:"I like red apples.",ko:""},{start:30,end:32,en:"I like red apples!",ko:""}]; state.idx = 0;');
  video.currentTime = 1.5;
  run('startTestNow()');
  assert.equal(enTestCalls.length, 1);
  assert.equal(enTestCalls[0].title, 'Test Movie', '영상 열쇠 = 제목');
  assert.equal(run('state.testOpen'), true);
  assert.equal(els['view-player'].inert, true, '플레이어 단추·자막이 시험 뒤로 새지 않게');
  run('goTo(1)');
  assert.equal(run('state.idx'), 0, '시험 창이 떠 있으면 다음 문장으로 안 간다');
  run('startTestNow()');
  assert.equal(enTestCalls.length, 1, '두 번 열지 않는다');
  const h = enTestCalls[0].hooks;
  assert.equal(h.listen({ say: 'I like red apples', at: 29, end: 31 }), true);
  assert.equal(run('state.puzzleCue.start'), 30, '같은 대사가 둘이면 원고 시각에 가까운 장면');
  assert.deepEqual([video.currentTime, video.paused], [30, false]);
  video.currentTime = 31.99;
  run('onTick()');
  assert.equal(video.paused, true, '장면 끝에서 멈춘다');
  assert.equal(run('state.idx'), 0, '지금 문장은 그대로');
  assert.equal(h.listen({ say: 'Nothing like this line.', at: 50, end: 52 }), true);
  assert.deepEqual([run('state.puzzleCue.start'), run('state.puzzleCue.end'), run('state.puzzleCue.index')], [50, 52, -1], '글이 다르면 원고 시각 그대로');
  assert.equal(h.listen({ say: 'Nothing like this line.', at: 150, end: 152 }), false, '영상 길이 밖');
  assert.equal(h.listen(null), false);
  h.onClose();
  assert.deepEqual([run('state.testOpen'), els['view-player'].inert, run('state.puzzleCue'), run('state.idx'), video.currentTime], [false, false, null, 0, 1.5], '닫으면 보던 자리로');
  assert.equal(h.listen({ say: 'I like red apples', at: 29, end: 31 }), false, '닫은 뒤엔 틀지 않는다');
  // 원고가 없는 영상 — 창 없이 한 줄
  enTestState.open = false;
  run('startTestNow()');
  assert.deepEqual([run('state.testOpen'), els['view-player'].inert, enTestCalls.length], [false, false, 1]);
  // 영상을 닫으면 접는다
  enTestState.open = true;
  run('startTestNow()');
  const closed = enTestState.closed;
  run('closeMedia()');
  assert.equal(enTestState.closed, closed + 1);
  assert.deepEqual([run('state.testOpen'), els['view-player'].inert], [false, false]);
});

test('📝 v430 배선(소스) — 메타데이터 뒤 opts.test로 시험 창 · 복습 제안 안 함 · 키보드·문장 초 무시 · closeMedia가 접는다', () => {
  const src = fs.readFileSync(new URL('../js/player.js', import.meta.url), 'utf8');
  const open = src.slice(src.indexOf('export async function openPlayer('), src.indexOf('function closeMedia('));
  assert.ok(open.includes('goTo(startIdx, { play: false });\n    // 📝 영어 목록 「📝 시험」으로 들어왔다 (v430) — 메타데이터 뒤(🔊 장면을 틀 수 있게) 바로 시험 창\n    if (opts.test) startTestNow();'));
  assert.ok(open.includes('if (opts.test) return; // 📝 시험으로 들어왔다 — 복습 회차는 바로 열지 않는다 (v430)')); // v472 — 윗줄 🔁 단추는 그 앞에서 그린다
  assert.ok(src.includes('state.matchOpen || state.grammarOpen) return; // 퍼즐·잡기·배틀·복습·에세이·단어 잇기·📝 쪽지 화면 중에는 플레이어 단축키 무시\n  if (state.testOpen) return;'), '키보드');
  assert.ok(src.includes('    if (state.practiceOpen) return; // ⚙ 연습(퍼즐·복습·배틀·잡기)은 기록하지 않는다 (Codex #9)\n    if (state.testOpen) return;'), '문장 초');
  const cm = src.slice(src.indexOf('function closeMedia('), src.indexOf('function buildCues('));
  assert.ok(cm.includes('closeEnTest();') && cm.includes('setTestOpen(false);'));
  assert.ok(src.includes("import { openEnTest, closeEnTest } from './entestview.js';\n"), 'import 줄 끝에 주석 없음');
});

test('📍 v474 문장 목록 — 끝낸 문장은 revealed(듣기 먼저여도 영어가 보인다) · 한글 없는 줄엔 「👂 들으면 보여요」 · 한글 있는 줄은 그대로', () => {
  const { run, els, reviewState } = loadPlayer();
  reviewState.stats = [{ start: 1, done: true }, { start: 5, done: false }, { start: 9, done: true }];
  run('state.cues = [{start:1,end:2,en:"Hi.",ko:""},{start:5,end:7,en:"Go.",ko:""},{start:9,end:10,en:"Yes.",ko:"응."},{start:12,end:13,en:"No.",ko:""}]; renderScriptList();');
  const lis = els['script-list'].children;
  assert.deepEqual(lis.map((li) => li.className), ['script-item revealed', 'script-item', 'script-item revealed', 'script-item'], '끝낸 문장만 revealed (기록 없는 줄·끝내지 않은 줄은 가린 채)');
  assert.deepEqual(lis.map((li) => li.children.map((c) => c.className)), [['en', 'hold', 'script-fav'], ['en', 'hold', 'script-fav'], ['en', 'ko', 'script-fav'], ['en', 'hold', 'script-fav']], '한글이 없을 때만 hold 줄');
  assert.equal(lis[1].children[1].textContent, '👂 들으면 보여요');
  assert.equal(lis[2].children[1].textContent, '응.');
});

test('📍 v474 열 때 옮긴 자리에 영상이 못 닿으면(앞쪽에 남음) 첫 문장으로 맞추지 않고 다시 옮긴다 — 두 번까지 · 닿으면 그만', () => {
  const { run, video, reviewState, els, ctx } = loadPlayer();
  const updates = [];
  ctx.updateItem = async (id, patch) => { updates.push(patch); return null; };
  run('state.open = true; state.item = { id: "v1" }; state.cues = Array.from({ length: 30 }, (_, i) => ({ start: i * 2, end: i * 2 + 1.5, en: "Line " + i + ".", ko: "", index: i })); state.idx = 20; state.openSeek = { idx: 20, t: 40, tries: 0 };');
  video.currentTime = 0.2; // 옮기기가 안 먹었다
  assert.equal(run('syncToTime()'), true, '다시 옮겼다');
  assert.deepEqual([video.currentTime, run('state.idx'), run('state.openSeek.tries'), reviewState.seekRetries], [40, 20, 1, 1], '지금 문장은 그대로 · 📤 셈');
  video.currentTime = 0;
  assert.equal(run('syncToTime()'), true);
  assert.deepEqual([video.currentTime, run('state.idx'), reviewState.seekRetries], [40, 20, 2]);
  video.play(); video.currentTime = 0.1; // 두 번 다 안 먹었다 — 첫 문장으로 맞추지 않고 멈춰 ▶를 다시 (Codex 332 P2)
  assert.equal(run('syncToTime()'), true);
  assert.deepEqual([run('state.idx'), video.paused, video.currentTime, run('state.openSeek.tries'), run('state.openSeek.hold'), reviewState.seekRetries], [20, true, 0.1, 0, true, 2], '지금 문장 그대로 · 멈춤 · 셈은 두 번');
  assert.equal(els['player-msg'].textContent, '📍 영상을 하던 곳으로 못 옮겼어요 — ▶를 다시 눌러 주세요');
  assert.equal(run('syncToTime()'), true, '멈춘 동안은 기다리기만 — 맞추기는 막는다');
  assert.deepEqual([video.currentTime, reviewState.seekRetries, run('state.idx')], [0.1, 2, 20], '멈춘 채 옮기기를 되풀이하지 않는다');
  run('scheduleSave(true)');
  assert.deepEqual(updates.map((u) => u.lastCue), [20], '저장 자리를 처음으로 덮지 않는다');
  video.play(); video.currentTime = 0.3; // 다시 ▶ — 또 두 번까지
  assert.equal(run('syncToTime()'), true);
  assert.deepEqual([video.currentTime, run('state.openSeek.tries'), run('state.openSeek.hold'), reviewState.seekRetries], [40, 1, false, 3]);
  // 닿음 기준은 syncToTime과 같은 0.5초 — 그 틈에서 앞 문장을 잡지 않는다
  video.currentTime = 39.4;
  assert.equal(run('syncToTime()'), true, '0.6초 모자람 — 다시 옮긴다');
  assert.equal(video.currentTime, 40);
});

test('📍 v474 열 때 자리 — 닿았거나·지나갔거나·다른 문장으로 갔거나·퍼즐 다시 듣기 중이면 그만 본다 · 그냥 보기는 셈 없이 옮기기만', () => {
  const { run, video, reviewState } = loadPlayer();
  const setup = (extra = '') => run(`state.open = true; state.item = { id: "v1" }; state.puzzleCue = null; state.wordPlayUntil = 0; state.parentMode = false; state.cues = Array.from({ length: 30 }, (_, i) => ({ start: i * 2, end: i * 2 + 1.5, en: "Line " + i + ".", ko: "", index: i })); state.idx = 20; state.openSeek = { idx: 20, t: 40, tries: 0 }; ${extra}`);
  setup(); video.currentTime = 39.6;
  assert.equal(run('syncToTime()'), false, '닿았다(1.5초 안)');
  assert.equal(run('state.openSeek'), null);
  setup(); video.currentTime = 44.1;
  run('syncToTime()');
  assert.deepEqual([run('state.openSeek'), run('state.idx')], [null, 22], '지나갔다 — 옛대로 맞춘다');
  setup('state.idx = 5;'); video.currentTime = 0;
  run('syncToTime()');
  assert.deepEqual([run('state.openSeek'), video.currentTime], [null, 0], '아이가 다른 문장으로 갔다');
  setup('state.puzzleCue = state.cues[1];'); video.currentTime = 2.2;
  assert.equal(run('syncToTime()'), false);
  assert.deepEqual([run('state.openSeek'), video.currentTime], [null, 2.2], '퍼즐 다시 듣기로 옮긴 시각');
  // 못 말한 단어 다시 듣기 — 그동안은 맞추기를 쉬고 열 때 자리는 남긴다 · 다 들은 뒤 그 옮기기도 안 먹었으면 다시 (Codex 334 P2)
  setup('state.wordPlayUntil = 41.2;'); video.currentTime = 0.4;
  assert.equal(run('syncToTime()'), false);
  assert.deepEqual([run('state.idx'), run('state.openSeek && state.openSeek.t'), video.currentTime], [20, 40, 0.4], '단어 듣는 동안 첫 문장으로 안 맞춤 · 자리 남김');
  run('state.wordPlayUntil = 0;');
  assert.equal(run('syncToTime()'), true);
  assert.deepEqual([run('state.idx'), video.currentTime], [20, 40], '다 들은 뒤 다시 옮긴다');
  assert.equal(reviewState.seekRetries || 0, 1, '단어 뒤 다시 옮긴 한 번만 셈');
  setup('state.parentMode = true;'); video.currentTime = 0;
  assert.equal(run('syncToTime()'), true);
  assert.deepEqual([video.currentTime, reviewState.seekRetries || 0], [40, 1], '그냥 보기는 옮기되 아이 기록에 안 셈 (그대로 1)');
});

test('📍 v474 열 때 옮기기가 덜 된 채 📝 시험 창이 열렸다 닫혀도 첫 문장을 저장하지 않는다 — 가려던 시각을 기억 · 돌아갈 때 다시 본다 (Codex 333 P2)', () => {
  const { run, video, enTestCalls, ctx } = loadPlayer();
  const updates = [];
  ctx.updateItem = async (id, patch) => { updates.push(patch); return null; };
  run('state.open = true; state.item = { id: "movie", title: "Test Movie" }; state.cues = Array.from({ length: 30 }, (_, i) => ({ start: i * 2 + 0.5, end: i * 2 + 1.5, en: "Line " + i + ".", ko: "", index: i })); state.idx = 20; state.openSeek = { idx: 20, t: 40.5, tries: 0 };');
  video.currentTime = 0.8; // 열 때 옮기기가 아직 안 먹었다 — 첫 문장 안
  assert.deepEqual(JSON.parse(run('JSON.stringify(rememberSpot())')), { itemId: 'movie', idx: 20, time: 40.5, openSeek: true }, '가려던 시각을 기억');
  run('startTestNow()');
  const h = enTestCalls[0].hooks;
  assert.equal(h.listen({ say: 'Line 3.', at: 6.5, end: 7.5 }), true, '장면 다시 듣기');
  run('syncToTime()');
  assert.equal(run('state.openSeek'), null, '다시 듣기 중에는 열 때 자리를 그만 본다');
  h.onClose();
  assert.deepEqual([video.currentTime, run('state.idx'), run('state.openSeek && state.openSeek.t')], [40.5, 20, 40.5], '가려던 자리로 · 다시 본다');
  video.currentTime = 0.8; // 그 옮기기도 안 먹었다
  assert.equal(run('syncToTime()'), true);
  assert.deepEqual([video.currentTime, run('state.idx')], [40.5, 20], '첫 문장으로 맞추지 않고 다시 옮긴다');
  run('scheduleSave(true)');
  assert.deepEqual(updates.map((u) => u.lastCue), [20], '저장 자리는 하던 문장');
  // 열 때 자리가 이미 닿은 뒤(가드 없음)는 옛대로 지금 시각을 기억한다
  run('state.openSeek = null;');
  video.currentTime = 41;
  assert.deepEqual(JSON.parse(run('JSON.stringify(rememberSpot())')), { itemId: 'movie', idx: 20, time: 41, openSeek: false });
  run('state.openSeek = { idx: 5, t: 10.5, tries: 0 };');
  assert.equal(JSON.parse(run('JSON.stringify(rememberSpot())')).time, 41, '다른 문장의 열 때 자리는 치지 않는다');
  // 창이 그 사이 다른 문장으로 옮겼으면 goTo로 돌아가고 그 옮기기도 다시 본다
  run('state.openSeek = { idx: 20, t: 40.5, tries: 0 };');
  run('globalThis.__spot = rememberSpot(); state.openSeek = null; state.idx = 3;');
  run('restoreSpot(globalThis.__spot)');
  assert.deepEqual([run('state.idx'), run('state.openSeek && state.openSeek.idx'), run('state.openSeek && state.openSeek.t')], [20, 20, 40.5]);
});

test('📍 v474 ⚙ 문장 합치기를 바꿔 큐를 다시 만들 때 — 열 때 옮기기가 덜 됐으면 가려던 시각의 문장으로 · 그 옮기기도 다시 본다 (Codex 335 P3)', () => {
  const { run, video, ctx } = loadPlayer();
  // 합치기를 켜면 두 줄씩 한 문장 — 2초 문장 30개 → 4초 문장 15개
  run('state.open = true; state.item = { id: "movie" }; state.cues = Array.from({ length: 30 }, (_, i) => ({ start: i * 2 + 0.5, end: i * 2 + 1.5, en: "Line " + i + ".", ko: "", index: i })); state.idx = 20; state.openSeek = { idx: 20, t: 40.5, tries: 0 };');
  ctx.buildCues = () => Array.from({ length: 15 }, (_, i) => ({ start: i * 4 + 0.5, end: i * 4 + 3.5, en: 'Pair ' + i + '.', ko: '', index: i }));
  video.currentTime = 0.8; // 열 때 옮기기가 아직 안 먹었다 — 첫 문장 안
  run('rebuildCues()');
  assert.deepEqual([run('state.idx'), video.currentTime, run('state.openSeek && state.openSeek.idx'), run('state.openSeek && state.openSeek.t')], [10, 40.5, 10, 40.5], '첫 문장이 아니라 가려던 시각의 새 문장 · 그 문장으로 다시 본다');
  run('state.openSeek = null;');
  video.currentTime = 13; // 열 때 자리가 닿은 뒤면 옛대로 지금 시각
  run('rebuildCues()');
  assert.deepEqual([run('state.idx'), run('state.openSeek')], [3, null]);
});

test('📍 v474 ⚙ 문장 합치기를 끌 때(문장 번호가 커지는 쪽) — 따라 말하기 관문에 막히지 않고 같은 자리 · 열 때 옮기기도 그 문장으로 다시 본다 (Codex 336 P2)', () => {
  const { run, video, ctx } = loadPlayer();
  run('state.open = true; state.item = { id: "movie" }; state.cues = Array.from({ length: 15 }, (_, i) => ({ start: i * 4 + 0.5, end: i * 4 + 3.5, en: "Pair " + i + ".", ko: "", index: i })); state.idx = 10; state.openSeek = { idx: 10, t: 40.5, tries: 0 };');
  ctx.speakGateBlocks = () => true; // 따라 말하기를 아직 안 끝낸 문장 — 앞으로 가는 goTo는 막힌다
  ctx.buildCues = () => Array.from({ length: 30 }, (_, i) => ({ start: i * 2 + 0.5, end: i * 2 + 1.5, en: 'Line ' + i + '.', ko: '', index: i }));
  video.currentTime = 0.8; // 열 때 옮기기가 아직 안 먹었다
  run('rebuildCues()');
  assert.deepEqual([run('state.idx'), video.currentTime, run('state.openSeek && state.openSeek.idx'), run('state.openSeek && state.openSeek.t')], [20, 40.5, 20, 40.5], '관문에 막혀 옛 번호(새 묶음의 다른 자리)에 남지 않는다');
});

const FILM20 = 'state.open = true; state.parentMode = false; state.item = { id: "v1", title: "Test Movie", thumb: "t" }; state.cues = Array.from({ length: 20 }, (_, i) => ({ start: i * 5, end: i * 5 + 3, en: "I like red apples " + i + ".", ko: "", index: i })); state.idx = 3; state.filmAsked = filmReady();';
const film20 = (n) => Array.from({ length: n }, (_, i) => ({ start: i * 5, done: true }));

test('🎬 v485 감상문 초대 — 95%를 방금 넘으면 다음 전환에 한 번 · 이미 다 공부한 영상·그냥 보기·쓰던 영화는 안 물음 · 닫으면 가려던 문장으로', () => {
  const { run, video, els, ctx } = loadPlayer();
  ctx.reviewState.stats = film20(18);
  run(FILM20);
  run('maybeFilm()');
  assert.equal(run('state.filmPending'), false, '90%');
  ctx.reviewState.stats = film20(19);
  run('state.parentMode = true; maybeFilm(); state.parentMode = false;');
  assert.equal(run('state.filmPending'), false, '그냥 보기');
  run('state.essayPending = true; state.essaySuggested = true; maybeFilm();');
  assert.deepEqual([run('state.filmPending'), run('state.essayPending'), run('state.essaySuggested')], [true, false, false], '에세이는 물러났다가 다시 걸릴 수 있다');
  video.currentTime = 16;
  run('goTo(4)');
  assert.deepEqual([ctx.filmCalls.length, run('state.idx'), run('state.filmOpen'), els['view-player'].inert], [1, 3, true, true]);
  const o = ctx.filmCalls[0];
  assert.deepEqual([o.title, o.invite, o.rec, o.words.length], ['Test Movie', true, null, 5]);
  run('goTo(5)');
  assert.equal(run('state.idx'), 3, '창이 떠 있으면 안 넘어감');
  video.currentTime = 80; run('onTick(); syncToTime();');
  assert.equal(run('state.idx'), 3, '장면을 찾아도 지금 문장은 그대로');
  o.onClose({ later: true });
  assert.deepEqual([run('state.idx'), run('state.filmOpen'), els['view-player'].inert], [4, false, false]);
  run('maybeFilm()');
  assert.equal(run('state.filmPending'), false, '또 묻지 않음');
  // 열 때 이미 다 공부한 영상
  run(FILM20); run('maybeFilm()');
  assert.equal(run('state.filmPending'), false);
  // 쓰던 영화
  ctx.reviewState.stats = film20(18); run(FILM20);
  ctx.filmState.map = { 'Test Movie': { t: ['a dog', '', '', '', ''], s: [0, 0, 0, 0, 0], u: 1 } };
  ctx.reviewState.stats = film20(20); run('maybeFilm()');
  assert.equal(run('state.filmPending'), false, '쓰던 영화는 목록의 단추로');
});

test('🎬 v485 다 쓰면 글을 먼저 하루 기록에, 그다음 💰·🔶 — 글이 저장 안 되면 보상도 안 함 · 마지막 문장에서도 초대 · 영상을 닫으면 접음', async () => {
  const { run, ctx, els } = loadPlayer();
  ctx.reviewState.stats = film20(20); run(FILM20);
  run('state.filmPending = true; state.idx = 19; startFilm(true, null)');
  const res = [1, 2, 3, 4, 5].map((n) => ({ raw: `r${n}`, fixed: `F${n}.`, notes: [] }));
  const a = { title: 'Test Movie', s: [0, 0, 0, 0, 0], t: ['aaa', 'bbb', 'ccc', 'ddd', 'eee'], res };
  assert.equal((await ctx.filmCalls[0].finish(a)).ok, true);
  const [w1, w2] = ctx.filmState.writes;
  assert.deepEqual([w1[0], w1[1], w1[2].essays.map((e) => e.written).join()], ['daily', '2026-09-14', 'r1,r2,r3,r4,r5']);
  assert.deepEqual([w2[0], w2[1].day, w2[1].f.join()], ['finish', '2026-09-14', 'F1.,F2.,F3.,F4.,F5.']);
  ctx.filmState.writes.length = 0;
  ctx.applyDailyDelta = async () => { throw new Error('저장 못 함'); };
  await assert.rejects(ctx.filmCalls[0].finish(a));
  assert.equal(ctx.filmState.writes.length, 0);
  const n = ctx.filmState.closed;
  run('closeMedia()');
  assert.deepEqual([ctx.filmState.closed, run('state.filmOpen'), els['view-player'].inert], [n + 1, false, false]);
  // 마지막 문장 — 퍼즐·쪽지가 먼저 열려도 끝난 뒤 초대가 이어진다 (Codex 358) · 자정을 넘겨 완성하면 오늘 (dailyDate는 아직 어제)
  for (const [name, set] of [['startPuzzle', 'puzzleReady = () => true;'], ['startGrammar', 'puzzleReady = () => false; state.grammarPending = true;'], ['startBattle', 'state.grammarPending = false; state.battlePending = { id: 1 };'], ['startRocketEn', 'state.battlePending = null; state.rocketPending = true;']]) {
    run(FILM20);
    run(`${set} state.idx = 19; state.filmPending = true; globalThis.__f = null; ${name} = (f) => { globalThis.__f = f; }; state.repeatCount = 0; settings.listenFirst = 0; settings.speakCheck = false;`);
    const before = ctx.filmCalls.length;
    run('onCueEnd()');
    assert.equal(typeof run('globalThis.__f'), 'function', name);
    assert.equal(ctx.filmCalls.length, before);
    run('globalThis.__f()');
    assert.equal(ctx.filmCalls.length, before + 1, name);
    // 🎤 따라 말하기가 끝난 마지막 문장도 같다
    run(`setFilmOpen(false); ${set} state.filmPending = true; globalThis.__f = null; state.shadowNext = 'next'; afterShadowWait();`);
    assert.equal(typeof run('globalThis.__f'), 'function', `따라 말하기 — ${name}`);
    run('globalThis.__f(); setFilmOpen(false); state.grammarPending = false; state.battlePending = null; state.rocketPending = false; puzzleReady = () => false; state.filmPending = true; state.shadowNext = "next"; afterShadowWait();');
    assert.equal(ctx.filmCalls.length, before + 3, '걸린 것이 없으면 바로');
    run('setFilmOpen(false)');
  }
  ctx.track.dailyDate = () => '2026-09-13';
  ctx.applyDailyDelta = async (day) => { ctx.filmState.writes.push(day); return { date: day }; };
  await ctx.filmCalls.at(-1).finish(a);
  assert.deepEqual([ctx.filmState.writes[0], ctx.filmState.writes[1][1].day], ['2026-09-14', '2026-09-14']);
});
