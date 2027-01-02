// 플레이어 화면: 문장 단위 이동 / 반복 / 속도 / 이중 자막 / 섀도잉 / 단어 하이라이트 / 이어보기
import { getItem, getVideoBlob, updateItem, listDaily, listVocabViews, updateVocabReview, markVocabMatched, listEssays, markEssayRead, markEssaySaid, syncCoachFixes, getMath, applyDailyDelta } from './db.js';
import {
  parseSubtitle, mergeSubtitles, mergeIntoSentences,
  wordTimings, findCueIndex,
} from './srt.js';
import { isSpeakable, loadVocab } from './vocab.js';
import { soundOnly } from './sounds.js';
import { initDiag, renderDiag } from './diag.js';
import { runSpeakCheck, prepareMic, releaseMic, resetRecognition, wordResults, micFailReason } from './speak.js';
import { initPuzzle, openPuzzle, closePuzzle, pickPuzzle, PUZZLE_MIN_WORDS, PUZZLE_MAX_WORDS } from './puzzle.js';
import { loadCharacters, downloadCharacters, pickCharacters, isUnlocked, unlockCountAt, ROSTER, formsOf, formUrl, forSubject, forPuzzle, forHole, isUltraBeast, isGiftMon, favoriteFor } from './pokemon.js';
// 🕳 울트라홀은 하나다 — 💎 스페셜 배지 8개(수학)로 열리고, 그 뒤에 영어 쪽 울트라비스트도 나온다 (아버님 결정 2026-09-28)
import { gymClaimed } from './mathprog.js';
import { initProfile, getLevelInfo, gainXp, catchAttempt, previewAttempt, puzzleXp, matchXp, XP, streakBefore, streakBonus, STREAK_MIN_DONE, flushProfile, coins, gainCoins, addItem, getLook, getPartner, hpOf, isTired, changeHp, getProfileSnapshot, lossesOf, battleWin, battleLoss, consumeItem, useItem, inventory, resetRarity, gainMushroom, hasKeystone, hasMegaStone, hasGmax, caughtCount, tickEgg, haveCount, monLv, videoStoneOwed, receiveVideoStones, receiveSpeakStone, receiveEssaySayStone, megaReady, zygBattle } from './xp.js';
import { showHatchIfAny } from './hatch.js';
import { STONE_ENGLISH, VIDEO_STONE, VIDEO_STEPS, SPEAK_STONE, videoPct, videoTier, SPEAK_COMBO, COIN, HP, POTION, CALL_PAL, MOM_HAND, GOLDEN, puzzleCoins, matchCoins, streakCoins, lootBox, itemById, setFigure, MUSHROOM_PER_DAY, SOUP_MUSHROOMS } from './items.js';
import { initBattle, openBattle, abortBattle, BATTLE, shouldBattle, pickFoe, winLine, lossCounts, rematchLoseLine, eligibleMine } from './battle.js';
import { openMon, isShopOpen } from './shop.js';
import { initCatch, openCatch, closeCatch, burstConfetti } from './catch.js';
import { initReview, openReview, abortReview, isReviewOpen, pickReviews, pickWordReviews, quizChoices, reviewSummary, roundReward, reviewStones, schedule as reviewSchedule, reviewable, GRADUATED as REVIEW_GRADUATED, MAX_WORD_ITEMS, REWARD as REVIEW_REWARD, DEFAULT_COUNT as REVIEW_COUNT, pickFavExtra, FAV_ICON } from './review.js';
import {
  initEssay, openEssay, abortEssay, pickPrompts as pickEssayPrompts, readSeconds as essayReadSeconds,
  DEFAULT_MINUTES as ESSAY_MINUTES, DEFAULT_COUNT as ESSAY_COUNT,
  REWARD as ESSAY_REWARD, FINISH_REWARD as ESSAY_FINISH, SAY_STONE as ESSAY_SAY_STONE,
} from './essay.js';
import { coachPick } from './feedback.js'; // 👨‍👩‍👦 아빠 교정 차례 — 📊·📤 「지나감」과 같은 규칙 하나 (v381 · 순수)
import { dayTopics } from './essaytopic.js'; // 💡 오늘의 글감 셋 (v388 · 순수)
import { initMatch, openMatch, closeMatch, refreshStage, pickMatchRound, shuffle as shuffleMons } from './match.js';
import { ensureAnims, loadAnims, animUrl } from './sprite.js';
import { makeDictation } from './dictation.js';
import { sfx, unlock, setSfxEnabled, setVibrateEnabled } from './sfx.js';
import { DEFAULT_MIN as TIME_MIN, KOREAN_MIN, MUSIC_MIN, EXTEND_MAX, EXTEND_MIN, extMaxOf, statusOf, fmtUsed, todayDaily } from './timelimit.js'; // ⏳ 하루 시간 제한
import { GAME_MIN, GAME_CAP, gameMinOf, gameCapOf } from './minigame.js'; // 🎮 게임기 미니 게임 판 (v307)
import { STOCK_CAP, stockCapOf } from './stock.js'; // 🏦 포켓몬 증권시장 투자 한도 (v319)
import { FISH_DAY_MIN, fishMinOf } from './fishing.js'; // 🎣 학습 낚시터 하루 분 (v366 — 순수) · 🏝️ 섬 탐험(v456)도 같은 보기·같은 기본 20분(isle.isleMinOf와 같은 셈 — 이 파일 시험 틀이 정적 import를 지워 새 모듈은 안 부른다)
import { grantPlay, gameTodayLine } from './gameview.js'; // 🎮 ⚙ 오늘 한 줄 · 🔒 +1판 (v307)
import { setBgmEnabled } from './bgm.js';
import { setGameBgmEnabled } from './gamebgm.js'; // 🎮 미니 게임 음악도 ⚙ 이벤트 배경음악을 따른다 (v335)
import * as track from './track.js';
import { rocketPick, rocketAdmit, rocketCurrent, rocketTargets, rocketLastAt } from './xp.js'; // 🚀 로켓단 습격 — 영어 (2026-10-09)
import { ROCKET, shouldRocket, rocketNew } from './rocket.js';
import { playRocket } from './rocketplay.js';
import { wordQuiz, wordQuestion } from './rocketquiz.js';
import { isRocketOpen } from './rocketview.js';
import { noteDue, NOTE as GRAMMAR_NOTE } from './grammar.js'; // 📝 문법 쪽지 — 언제 낼까 (v349)
import { loadGrammar, prepareNote, openGrammarNote, closeGrammarNote } from './grammarnote.js'; // 📝 문법 쪽지 창 (v349)
import { spellReady, spellSlot, grammarCount } from './spell.js'; // 🔤 진우 철자 노트 — 언제 낼까 (v356)
import { syncSpellRows, spellRowsNow, spellWordsNow, openSpellNote, closeSpellNote } from './spellnote.js'; // 🔤 철자 쪽지 창 · 받아 둔 낱말 (v356)
import { spellMap, spellDayMap, spellSeenMap } from './xp.js'; // 🔤 철자 노트 진도·쪽지 💰 받은 날 (v356)
import { gainTeraShard } from './xp.js'; // 💎 ⚔️ 이기면 ◇ 테라피스 하나 (테라 판)
import { TERA_SHARD_LINE } from './tera.js';
import { wordsToday } from './korwords.js';
import { syncVideoQs, videoList, normSay } from './grammarvideo.js'; // 🎬 영상 문장 문제 — 비공개 원고 받기 · 받아 둔 원고 · 대사 맞추기 (v350)
import { addCell } from './zygview.js'; // 🟢 지가르데 셀 — 에세이·복습 끝 화면 구석 (v352)
import { getAllSentenceStats, listItems, sentenceKey } from './db.js'; // 🎬 끝낸 문장·영상 이름 (v350 — 쪽지에 끼울 영상 문제를 고를 때)
// 📝 영어 영상 시험 창 (v430) — 플레이어 위를 다 덮는 불투명 창 · 판·채점·보상·🎯 잡기는 그쪽 (이 파일은 열기·🔊 장면 소리·접기만)
import { openEnTest, closeEnTest } from './entestview.js';
import { openFilm, closeFilm } from './filmview.js';
import { filmOpen, filmRecFor, filmLines, filmWords, wroteOn } from './film.js';
import { filmDraft, filmFinish, filmMap } from './xp.js';
// 📍 열 때 이어 볼 자리 — 저장 자리가 끝낸 문장보다 뒤처지면 하던 곳에서 (v474)
import { resumeStart } from './resumespot.js';
// ⏳ 남은 시간 · 홈에서 이어 간 영어 배틀도 영어 시간으로 (Codex 43차 #7) — 마지막 import 줄 끝에는 주석을 달지 않는다(player.logic 테스트가 import를 줄 끝 ';'로 걸러 낸다)
import { status as rocketTimeStatus, setSubject as rocketTimeSubject, currentSubject as rocketTimeNow } from './timelimit.js';

const $ = (id) => document.getElementById(id);

const SPEEDS = [0.6, 0.8, 1.0, 1.25];
const REPEATS = [0, 3, 5, Infinity]; // 0 = 끔
const END_EPS = 0.02; // 문장 끝 판정 여유(초) — rAF 간격(~16ms)만큼만. 크면 마지막 음절이 잘림

const settings = loadSettings();

const state = {
  item: null,
  cues: [],
  idx: -1,
  open: false,       // 플레이어 화면이 열려 있는지 (비동기 작업 완료 후 확인용)
  seeking: false,    // video.seeking 중에는 문장 끝 판정 보류
  onMeta: null,      // loadedmetadata 핸들러 (닫을 때 제거)
  objectUrl: null,
  speedIdx: 2,
  repeatIdx: 3,       // 기본 ∞ 반복 (아이가 다음 문장을 직접 넘길 때까지 같은 문장)
  repeatCount: 0,
  shadow: false,
  showEn: true,
  showKo: true,
  listenCount: 0,     // 듣기 먼저: 현재 문장을 (영어 숨긴 채) 끝까지 들은 횟수
  enRevealed: true,   // 듣기 먼저: 현재 문장의 영어 자막 공개 여부
  shadowTimer: null,
  shadowRaf: null,
  shadowNext: 'next', // 따라 말하기 뒤 동작: 'repeat' | 'next'
  speakPassed: false, // 말하기 확인: 현재 문장 통과 여부
  rereadDone: false,  // 🎤 이 문장에서 "한 번 더 읽기"를 이미 했는지
  speakFails: 0,      // 말하기 확인: 현재 문장 실패 횟수 (3번이면 통과시킴)
  speakRun: null,     // 진행 중인 말하기 확인 { promise, stop }
  speakHideEn: 'none', // 따라 말하기 대기 중 영어 숨김 단계: 'full'(전부) | 'partial'(절반 힌트) | 'none' — 못 할수록 더 보여줌
  speakUnavailableAt: 0, // 🎤 마이크를 못 쓴다고 본 시각 (0이면 정상) — 영구가 아니라 잠시 뒤 다시 시도
  micPrepared: false,
  puzzlePool: [],     // 🧩 마지막 퍼즐 이후 "한" 문장들 (중복 없이) → N개 차면 그중 하나로 퍼즐
  puzzleCue: null,    // 퍼즐이 열려 있는 동안 그 문장 (열려 있으면 재생 루프/키보드가 플레이어 상태를 건드리지 않음)
  puzzlePlaying: false, // 퍼즐의 🔊 다시 듣기로 그 문장을 재생 중 (끝나면 멈춤)
  puzzleOnEnd: null,  // 퍼즐 다시 듣기가 끝났을 때 알릴 콜백 (정답 뒤 들려주기 → 닫기)
  characters: [],     // 🎮 기기에 받아둔 퍼즐 캐릭터 [{ id, ko, url }] (없으면 단어 조각만)
  charDownloading: false, // 캐릭터 받는 중 (자동·수동 중복 실행 방지)
  charTimer: null,    // 부족한 캐릭터를 조금씩 계속 받아오는 타이머
  catchOpen: false,   // 🎯 잡기 화면이 열려 있음 (키보드 무시)
  streakBase: 0,      // 🔥 어제까지의 연속 학습일 (오늘 5문장 채우면 +1)
  streakToday: false, // 오늘 5문장을 채워 스트릭에 들어갔는지
  streakDate: '',     // 위 두 값의 기준 날짜 (자정을 넘기면 다시 계산)
  journeyCelebrated: false, // 🏁 이번에 연 콘텐츠에서 도착 연출을 이미 했는지 (세션당 한 번)
  speakCombo: 0,      // 🎤 연달아 받은 말하기 보상 수 (v253 — ⏭·3번 못 함이면 0, 콘텐츠를 열 때 0)
  battlePending: null, // ⚔️ 다음 문장으로 넘어갈 때 걸어올 트레이너의 포켓몬 { id, ko, url } (markDone에서 확률로 정해짐)
  essayPending: false, // ✍️ 다음 문장으로 넘어갈 때 열 에세이 (오늘 학습 시간을 채우면 예약됨)
  essayOpen: false,    // ✍️ 에세이 화면이 열려 있음 (키보드 무시)
  essaySuggested: false, // 이번에 콘텐츠를 연 뒤로 한 번 제안했는지 (계속 묻지 않기)
  essayUsed: new Set(), // ✍️ 이 영상에서 이미 에세이로 쓴·나온 문장 id (한 번 나온 문장은 다시 안 낸다)
  coachFixDone: false, // 👨‍👩‍👦 아빠 교정문을 이번 콘텐츠에서 이미 보여줬는지
  essaySayRetry: [],   // ✍️ 🎤 통과했는데 저장이 안 돼 못 받은 🔶 [{key, entry}] — 에세이 창을 닫을 때 다시 (v318 · 🔍 Codex 124차 #2)
  battleOpen: false,   // ⚔️ 배틀 화면이 열려 있음 (키보드 무시)
  battleLastCue: null, // 배틀에서 방금 따라 말한 문장 (연달아 같은 문장 안 나오게)
  sentenceSpeakStop: null, // ⚔️ 배틀·🔁 복습에서 진행 중인 듣기·말하기를 밖에서 중단하는 함수 (화면 꺼짐 → 그 턴 무효)
  reviewOpen: false,   // 🔁 복습 화면이 열려 있음 (키보드 무시)
  practiceOpen: false, // ⚙ 연습 중 (퍼즐·복습·배틀·잡기) — 학습 시간·기록을 쌓지 않음
  wordPlayUntil: 0,    // 🎯 단어 하나만 다시 듣는 중이면 그 끝 시각(초) — 여기까지 재생하고 멈춤
  wordPlayGuard: null, // 단어 재생이 어떤 이유로 끝나지 않을 때를 대비한 안전장치
  resultDelay: null,   // 결과 화면의 자동 진행 타이머를 다시 세는 함수 (단어를 누를 때마다). 반복 신호인 state.shadowNext와는 다른 것
  reviewTipTimer: null, // 🔁 윗줄 복습 단추 말풍선을 거두는 타이머 (v472)
  vocabViews: [],      // 🔤 아이가 본 단어 기록 (복습 문항을 만들 때 씀. 콘텐츠를 열 때 한 번 읽음)
  matchPending: null,  // 🔤 다음 문장으로 넘어갈 때 열 단어 이어 주기 ({ items, consumed, mons })
  matchCooldown: 0,    // 🔤 한 판 뒤 이만큼 문장은 안 나옴 (연달아 뜨면 학습이 끊긴다)
  matchOpen: false,    // 🔤 단어 이어 주기가 열려 있음 (키보드 무시)
  grammarPending: false, // 📝 다음 문장으로 넘어갈 때 열 문법 쪽지가 걸려 있는지 (v349 — 🔁·🔤와 같은 방식)
  grammarOpen: false,  // 📝 문법 쪽지를 받는 중이거나 열려 있음 (키보드·이동 무시) — 🔤 철자 쪽지도 같은 깃발 (v356)
  spellPending: false, // 🔤 걸어 둔 쪽지가 철자 쪽지인지 (grammarPending과 함께 · maybeGrammar가 정한다, v356)
  filmPending: false,  // 🎬 다음 문장으로 넘어갈 때 열 영화 감상문 초대 (v485 — 이 영상을 방금 다 공부했다)
  filmAsked: false,    // 🎬 이 영상은 열 때 이미 다 공부했거나 초대를 했다 — 다시 묻지 않는다 (영상 목록의 단추로)
  filmOpen: false,     // 🎬 감상문 창이 떠 있음 (시험 창과 같다 — 키보드·이동·문장 학습 시간·재생 고리 무시 · 플레이어는 inert)
  testOpen: false,     // 📝 영상 시험 창이 떠 있음 (v430 — 키보드·이동·문장 학습 시간 무시 · 플레이어는 inert)
  parentMode: false,  // 👨‍👩‍👦 부모 모드(그냥 보기): 학습 장치(반복·듣기 먼저·따라 말하기·퍼즐)와 기록·XP 없이 끝까지 이어서 재생. 저장하지 않음 → 앱을 다시 열면 꺼짐
  raf: null,
  wordSpans: [],
  wordTimes: [],
  lastWordIdx: -1,
  saveTimer: null,
  wakeLock: null,
  vocab: null,        // 단어장 (비동기 로드)
};

let showView;
let video;

/** 반복/속도/섀도잉 선택을 기기에 저장해 다음에 열 때 유지 */
function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem('shincoach.prefs') || '{}');
    if (Number.isInteger(p.repeatIdx) && REPEATS[p.repeatIdx] !== undefined) state.repeatIdx = p.repeatIdx;
    if (Number.isInteger(p.speedIdx) && SPEEDS[p.speedIdx] !== undefined) state.speedIdx = p.speedIdx;
    if (typeof p.shadow === 'boolean') state.shadow = p.shadow;
  } catch { /* 무시 */ }
}
function savePrefs() {
  try {
    localStorage.setItem('shincoach.prefs', JSON.stringify({ repeatIdx: state.repeatIdx, speedIdx: state.speedIdx, shadow: state.shadow }));
  } catch { /* 무시 */ }
}

// ───────────────────── 초기화 ─────────────────────

let onTakeTool = null;

export function initPlayer(ctx) {
  showView = ctx.showView;
  // 🔒 "포켓몬 데려가기" 화면을 여는 함수 — app.js가 끼워 준다 (player.js ↔ taken.js 고리 방지)
  onTakeTool = typeof ctx.onTakeTool === 'function' ? ctx.onTakeTool : null;
  video = $('video');
  loadPrefs();
  refreshHole(); // 🕳 울트라홀 상태를 읽어 둔다 (실패해도 닫힌 채로 — 새어 나가지 않는 쪽)
  // ⏳ 다른 창에서 부모가 ⚙ 시간 제한·연장권 한도를 바꾸면 이 창도 바로 따른다 (Codex 21차 #6 — 열려 있던 창은
  // 옛 한도 2개로 계속 연장권을 썼다). storage 이벤트는 **다른 창**에서 바꿨을 때만 온다
  window.addEventListener('storage', (e) => {
    if (e.key !== 'shincoach.settings') return;
    let s = {};
    try { s = JSON.parse(e.newValue || '{}') || {}; } catch { return; }
    for (const k of ['timeLimit', 'timeWeekday', 'timeWeekend', 'timeKorean', 'timeMusic', 'timeExtMax']) if (s[k] !== undefined) settings[k] = s[k];
  });

  $('btn-back').addEventListener('click', closePlayer);
  $('btn-play').addEventListener('click', onPlayButton);
  // ⏭ 이건 넘길래 — 발음이 너무 어렵거나 영어가 아닌 대사일 때. 벌은 없고 보상도 없다
  // (상이 안 나오는 것 자체가 "그래도 해 보자"는 이유가 된다. 벌까지 주면 아이가 스트레스만 받는다)
  $('shadow-skip').addEventListener('click', (e) => { e.stopPropagation(); skipSpeaking(); });
  $('btn-prev').addEventListener('click', () => step(-1));
  $('btn-next').addEventListener('click', () => step(1));
  $('btn-repeat').addEventListener('click', cycleRepeat);
  $('btn-fav').addEventListener('click', () => toggleFav(state.idx)); // 💖 지금 문장을 내 문장으로
  $('btn-speed').addEventListener('click', cycleSpeed);
  $('btn-shadow').addEventListener('click', toggleShadow);
  $('btn-toggle-en').addEventListener('click', () => toggleSub('en'));
  $('btn-toggle-ko').addEventListener('click', () => toggleSub('ko'));
  $('btn-settings').addEventListener('click', openSettings);
  $('shadow-overlay').addEventListener('click', skipShadowWait);
  video.addEventListener('click', onPlayButton);

  video.addEventListener('play', () => { updatePlayIcon(); hidePlayerMessage(); startLoop(); acquireWakeLock(); $('journey').classList.add('playing'); });
  video.addEventListener('pause', () => { updatePlayIcon(); stopLoop(); releaseWakeLock(); scheduleSave(); $('journey').classList.remove('playing'); });
  video.addEventListener('ended', onVideoEnded);
  video.addEventListener('seeking', () => { state.seeking = true; });
  video.addEventListener('seeked', () => { state.seeking = false; syncToTime(); });
  video.addEventListener('error', () => {
    const code = video.error && video.error.code;
    // 4 = MEDIA_ERR_SRC_NOT_SUPPORTED (이 기기에서 못 여는 형식), 3 = 디코딩 오류
    const why = code === 4 ? '이 기기에서 재생할 수 없는 영상 형식이에요' : '영상을 재생하는 중 문제가 생겼어요';
    showPlayerMessage(`😢 ${why}`);
    warnIfVideoFileGone(); // 파일이 사라진 경우도 똑같이 "형식 오류"로 보인다 → 확인해서 제대로 안내
  });

  // 홈 화면 이동/화면 꺼짐 → 학습 일시정지 (백그라운드에서 rAF/타이머가 멈춰 문장 상태가 어긋나는 것 방지)
  document.addEventListener('visibilitychange', onVisibilityChange);
  document.addEventListener('keydown', onKeyDown);
  initSettingsDialog();
  initPinDialog();
  initVocabPanel();
  initDiag();
  initPuzzle();
  initCharacters();
  initCatch();
  initBattle();
  initReview();
  initEssay();
  initMatch();
  loadAnims().catch(() => {}); // 🕺 받아둔 움직이는 그림을 메모리에 (오프라인에서도 무대가 산다)
  initProfile().then(() => { updateLevelChip(); updatePartnerChip(); }).catch(() => {});
  $('level-chip').addEventListener('click', () => { closePlayer(); import('./pokedex.js').then((m) => m.openPokedex()); });
  $('coin-chip').addEventListener('click', () => { closePlayer(); import('./pokedex.js').then((m) => m.openPokedex({ shop: true })); });
  $('parent-chip').addEventListener('click', () => setParentMode(false)); // 끄는 건 비밀번호 없이 (학습 모드로 돌아가는 것이라 안전)
  $('btn-fs').addEventListener('click', (e) => { e.stopPropagation(); toggleBig(); }); // 📺 크게 보기 (v459 — 그냥 보기에서만)
  document.addEventListener('fullscreenchange', onBigChange);
  document.addEventListener('webkitfullscreenchange', onBigChange);
  $('partner-chip').addEventListener('click', openPartner);
  $('review-top').addEventListener('click', tapReviewChip); // 🔁 윗줄 복습 단추 (v472 — 저절로 뜨던 복습 창 대신)
  document.addEventListener('shincoach:profilechange', updatePartnerChip); // 상세 모달에서 물약·파트너 변경 → 칩 갱신
  // 학습 시간: 재생 중이거나 따라 말하는 중·퍼즐 푸는 중이면 1초씩 누적 (부모 모드는 학습이 아니므로 제외 → 세션도 저장되지 않음)
  setInterval(() => {
    if (!state.open || state.parentMode) return;
    if (state.practiceOpen) return; // ⚙ 연습(퍼즐·복습·배틀·잡기)은 기록하지 않는다 (Codex #9)
    if (state.testOpen) return; // 📝 영상 시험(v430) — 🔊 장면은 그 문장 공부가 아니다(문장 초를 쌓지 않는다 · 원고 시각으로 튼 장면은 자막 문장도 아니다)
    if (state.filmOpen) return; // 🎬 장면을 찾느라 튼 것은 문장 공부가 아니다 (v485)
    // 퍼즐·복습·배틀이 들려주는 문장은 화면의 현재 문장이 아니므로 그 문장에 시간을 쌓는다
    const cue = state.puzzleCue || state.cues[state.idx];
    if (cue && (!video.paused || state.speakRun || state.puzzleCue)) track.tick(cue, 1);
  }, 1000);
}

// ───────────────────── 👨‍👩‍👦 부모 모드 (그냥 보기) ─────────────────────

/**
 * 부모 모드 켜기/끄기. 켜면 진행 중인 따라 말하기·말하기 확인을 끝내고 영어를 바로 보여줌.
 * 끌 때 현재 문장은 이미 본 것이므로 공개 상태로 두고, 다음 문장부터 학습 장치가 다시 걸림
 */
function setParentMode(on) {
  on = !!on;
  if (state.parentMode === on) { updateChips(); return; }
  state.parentMode = on;
  cancelShadowWait();
  hidePlayerMessage();
  if (on) {
    state.enRevealed = true;
    state.speakHideEn = 'none';
    if (state.idx >= 0) markScriptRevealed();
  } else {
    exitBig(); // 📺 학습 모드는 크게 보기가 없다 — 퍼즐·말하기 같은 창이 영상 칸 밖에 뜬다
  }
  applySubVisibility();
  updateChips();
  updateReviewChip(); // 🔁 그냥 보기에선 숨김 · 학습 모드로 돌아오면 다시 (v472)
  if (state.open) showPlayerMessage(on ? '👀 그냥 보기: 자막 보면서 끝까지 이어서 재생돼요' : '🎓 다시 학습 모드예요', 3500);
}

// ───────────────────── 📺 크게 보기 (그냥 보기에서만 · v459) ─────────────────────
// 12-19 아버님: 「부모 보기 모드로 영상을 보여 줄 때 화면이 조그만 채로 봐야 한다 — 어떤 걸 눌렀을 때 전체 화면으로 키우고 줄이고」
//  · 저절로 커지지 않는다 — 📺 단추를 눌러야 커지고, 같은 단추(✕ 작게)·안드로이드 뒤로 단추로 작아진다
//  · 영상 칸(#video-wrap)만 화면 가득 — 오른쪽 자막 칸이 안 보이므로 지금 문장을 영상 위에 겹쳐 쓴다(EN·KO 단추를 그대로 따름)
//  · 학습 모드에선 단추가 없다 · 그냥 보기를 끄거나 영상을 닫으면 먼저 작게

/** 이 기기 브라우저가 한 요소만 화면 가득 보여 줄 수 있나 (아이폰 Safari는 못 함 → 단추를 안 보임) */
function bigSupported() {
  return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
}

/** 지금 영상 칸이 화면 가득인가 */
function isBig() {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
  return !!fsEl && fsEl === $('video-wrap');
}

/** 📺 / ✕ 단추 — 그냥 보기일 때만 키운다 (누른 손길 안에서 불러야 브라우저가 허락한다) */
function toggleBig() {
  if (isBig()) { exitBig(); return; }
  const wrap = $('video-wrap');
  if (!state.parentMode || !bigSupported() || !wrap) return;
  const fail = () => showPlayerMessage('😢 이 기기에서는 크게 볼 수 없어요', 3000);
  try {
    const p = wrap.requestFullscreen ? wrap.requestFullscreen({ navigationUI: 'hide' }) : wrap.webkitRequestFullscreen();
    if (p && p.catch) p.catch(fail);
  } catch { fail(); }
}

/** 작게 — 크게 보는 중이 아니면 아무것도 안 한다 */
function exitBig() {
  if (!isBig()) return;
  try {
    const p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen();
    if (p && p.catch) p.catch(() => {});
  } catch { /* 이미 작아짐 */ }
}

/** 커지고 작아질 때마다(단추·뒤로 단추·다른 앱으로 감) — 칸 모양·단추 글·겹친 자막 */
function onBigChange() {
  const big = isBig();
  $('video-wrap').classList.toggle('is-big', big);
  const b = $('btn-fs');
  b.textContent = big ? '✕ 작게' : '📺 크게';
  b.setAttribute('aria-label', big ? '작게 보기' : '크게 보기');
  syncBigSub();
}

/** 크게 볼 때 영상 위 자막 — 오른쪽 자막 칸과 같은 문장 · EN·KO 단추를 따른다 */
function syncBigSub() {
  const box = $('fs-sub');
  const cue = state.cues[state.idx];
  const en = cue && state.showEn && state.enRevealed && state.speakHideEn === 'none' ? cue.en || '' : '';
  const ko = cue && state.showKo ? cue.ko || '' : '';
  $('fs-en').textContent = en;
  $('fs-ko').textContent = ko;
  box.hidden = !isBig() || (!en && !ko);
}

// ───────────────────── ❤️ 파트너 HP ─────────────────────

/** 파트너 포켓몬 { id, ko, url } (없으면 null) */
function partnerInfo() {
  const id = getPartner();
  if (!id) return null;
  const r = ROSTER.find((m) => m.id === id);
  const c = state.characters.find((x) => x.id === id);
  return { id, ko: r ? r.ko : '파트너', url: c ? c.url : '' };
}

/** 상단 파트너 칩: 얼굴 + ❤️ HP. HP 기능이 꺼져 있거나 파트너가 없거나 부모 모드면 숨김 */
function updatePartnerChip() {
  updateJourneyWalker(); // 길 위의 캐릭터도 파트너·꾸밈 변화를 따라감 (HP 설정과 무관)
  const chip = $('partner-chip');
  const p = partnerInfo();
  if (!settings.hp || !p || state.parentMode) { chip.hidden = true; return; }
  const hp = hpOf(p.id);
  setFigure(chip.querySelector('.mon-figure'), p.url, getLook(p.id));
  $('partner-hp').textContent = hp === 0 ? '😴 0' : `❤️ ${hp}`;
  chip.classList.toggle('tired', hp === 0);
  chip.hidden = false;
}

function openPartner() {
  const p = partnerInfo();
  if (!p) return;
  if (!video.paused) video.pause();
  openMon(p);
}

/**
 * HP 깎기 — "틀림"이 아니라 "대충 넘김·안 함"에만 (정답 공개·말하기 넘김·하루 빠짐).
 * 0이 되면 😴 쉬는 중: 퍼즐·잡기에서 빠지고 물약을 먹여야 돌아옴 (잃거나 도망가지 않음)
 */
function hpPenalty(amount, why) {
  if (!settings.hp || state.parentMode) return null;
  const p = partnerInfo();
  if (!p || hpOf(p.id) === 0) return null;
  const r = changeHp(p.id, amount);
  updatePartnerChip();
  const chip = $('partner-chip');
  chip.classList.remove('hurt');
  void chip.offsetWidth;
  chip.classList.add('hurt');
  sfx.wrong();
  if (r.to === 0) showPlayerMessage(`😴 ${p.ko}${josaIga(p.ko)} 지쳤어요 (${why}). 🧪 물약을 먹여 주세요`, 6000);
  else showPlayerMessage(`😢 ${p.ko} HP ${amount} (${why}) — ❤️ ${r.to}`, 4500);
  return r;
}

/** HP 회복 (오늘 목표 달성 등). 쉬는 중이던 파트너도 깨어남 */
function hpHeal(amount) {
  if (!settings.hp || state.parentMode) return null;
  const p = partnerInfo();
  if (!p) return null;
  const r = changeHp(p.id, amount);
  updatePartnerChip();
  if (r.to !== r.from) pulseChip('partner-chip');
  return r;
}

/** 🎯 오늘 목표 보너스 — 선점한 창에서만 지급 (두 창을 열어 두 번 받는 길을 막는다) */
async function grantGoalBonus() {
  if (!await track.markGoalRewarded()) return;
  awardXp(XP.goal);
  awardCoins(COIN.goal);
  const h = hpHeal(HP.goalHeal);
  showPlayerMessage(`🎉 오늘 목표 ${settings.dailyGoal}문장 달성! ⚡+${XP.goal} 💰+${COIN.goal}${h && h.to > h.from ? ` ❤️+${h.to - h.from}` : ''}`, 5000);
  // 🥚 영어 알 — 오늘 목표 달성이 하루치 (markGoalRewarded가 하루 한 번을 선점했으니 여기도 한 번). 5일이면 부화 → 🐣
  try {
    const e = await tickEgg('english', track.todayKey());
    if (e && e.ok) {
      if (e.hatched) setTimeout(() => showHatchIfAny(), 1200);
      else showPlayerMessage(`🥚 영어 알 ${(e.egg.days || []).length}/5일 — 목표를 채운 날이 쌓여요`, 4000);
    }
  } catch { /* 알이 없거나 저장 실패 — 다음 완주에 */ }
}

/** 어제 학습을 안 했으면(5문장 미만) 오늘 처음 열 때 한 번 HP 감소. 앱을 처음 쓰는 아이(과거 학습일이 없음)는 제외 */
function checkMissedDay(dailyList, today) {
  if (!settings.hp || state.parentMode || !getPartner() || track.hpMissedApplied()) return;
  const yesterday = track.todayKey(new Date(Date.now() - 86400000));
  const learned = (d) => !!d && (d.doneKeys || []).length >= STREAK_MIN_DONE;
  const hadBefore = dailyList.some((d) => d.date < yesterday && learned(d));
  const yRec = dailyList.find((d) => d.date === yesterday);
  if (!hadBefore || learned(yRec)) return;
  // 두 창이 같이 열려 있어도 벌은 한 번만 — 선점에 성공한 쪽에서만 깎는다
  applyMissedDayPenalty();
}

async function applyMissedDayPenalty() {
  if (await track.markHpMissed()) hpPenalty(HP.missedDay, '어제 학습을 안 했어요');
}

/** 받침에 따라 이/가 */
function josaIga(word) {
  const code = String(word || '').slice(-1).charCodeAt(0) - 0xAC00;
  if (code < 0 || code > 11171) return '가';
  return code % 28 === 0 ? '가' : '이';
}

// ───────────────────── 🧩 문장 퍼즐 ─────────────────────

/** N문장이 차서 다음 문장으로 넘어가기 전에 퍼즐을 낼 차례인지 */
function puzzleReady() {
  if (settings.puzzleEvery <= 0 || state.parentMode) return false;
  // 오늘 첫 퍼즐은 5문장(하루 최소 학습량)에 한 번 → 조금만 해도 잡기 기회가 생김. 그 뒤로는 설정 간격대로
  const need = track.todayPuzzles() === 0 ? Math.min(STREAK_MIN_DONE, settings.puzzleEvery) : settings.puzzleEvery;
  return state.puzzlePool.length >= need;
}

/**
 * 퍼즐 열기. 모아둔 문장 중 낼 만한 것(3~8단어)이 없으면 바로 continueFn.
 * 끝나면(맞춤/정답 공개 후 계속하기) 결과를 기록하고 continueFn으로 원래 하려던 이동을 이어감
 */
function startPuzzle(continueFn) {
  const pool = state.puzzlePool;
  state.puzzlePool = [];
  const cue = pickPuzzle(pool);
  if (!cue) { continueFn(); return; }
  showPuzzle(cue, (result) => {
    track.puzzle(cue, result);
    const next = () => { continueFn(); nudgeReview(); }; // 🔁 퍼즐을 끝낸 쉼 자리 — 하루 한 번 윗줄 단추를 살짝 알린다 (v472)
    const g = awardXp(puzzleXp(result));
    const c = awardCoins(puzzleCoins(result));
    if (!result.solved) hpPenalty(HP.revealed, '퍼즐 정답을 봤어요');
    // 정답이면 몬스터볼 던지기 — 후보는 퍼즐에 나온 영어 포켓몬(캐릭터가 없었으면 그냥 이어감)
    // 🔢 수학 전용 포켓몬은 퍼즐에 놀러 올 수는 있어도 여기서 잡히진 않는다 — 영어 것만 남기고, 2마리가 안 되면 영어 풀에서 채운다(그래서 퍼즐에 없던 얼굴이 후보에 올 수 있다)
    const candidates = result.characters && result.characters.length ? englishCandidates(result.characters) : [];
    if (result.solved && candidates.length) {
      state.catchOpen = true;
      openCatch({
        candidates, xpGain: g.gained, coinGain: c, levelInfo: g.info, levelUp: g.leveledUp ? g.to : 0,
        ballCounts: inventory(), // 🔴 가방에 있는 볼 (몬스터볼은 언제나 쓸 수 있다)
        attempt: (id, opts) => catchAttempt(id, Math.random, opts),
        onDone: () => { state.catchOpen = false; updateLevelChip(); updatePartnerChip(); next(); },
      });
      return;
    }
    next();
  }, { favorite: true }); // 🐸 잡기가 걸린 퍼즐 — 단골(개굴닌자)이 3번에 1번꼴로 꼭 나온다 (v274)
}

// ───────────────────── ⚡ 경험치·레벨 ─────────────────────

function updateLevelChip() {
  const chip = $('level-chip');
  const i = getLevelInfo();
  chip.textContent = `Lv.${i.level} ⚡${i.into}/${i.need}`;
  chip.hidden = state.parentMode; // 부모 모드에서는 학습 칩 숨김 (안 쌓이니까)
  const cc = $('coin-chip');
  cc.textContent = `💰 ${coins()}`;
  cc.hidden = state.parentMode;
}

function pulseChip(id) {
  const chip = $(id);
  chip.classList.remove('pulse');
  void chip.offsetWidth;
  chip.classList.add('pulse');
}

/** XP 획득 + 칩 갱신 + 레벨업 알림(🎁 선물 상자로 아이템 하나) */
function awardXp(amount) {
  const g = gainXp(amount);
  track.flush(); // 완료·목표 기록을 XP와 같은 시점에 저장 (강제 종료돼도 중복 지급 안 되게)
  updateLevelChip();
  if (g.leveledUp) {
    sfx.levelUp();
    const fresh = unlockCountAt(g.to);
    const gift = itemById(lootBox());
    if (gift) addItem(gift.id);
    const giftMsg = gift ? ` 🎁 선물: ${gift.emoji} ${gift.ko}!` : '';
    showPlayerMessage((fresh ? `🎉 레벨 업! Lv.${g.to} — 새 포켓몬 ${fresh}마리가 나타났어요!` : `🎉 레벨 업! Lv.${g.to}`) + giftMsg, 7000);
    pulseChip('level-chip');
  }
  return g;
}

/** 💰 코인 획득 + 칩 갱신. 반환: 얻은 코인 */
function awardCoins(amount) {
  const r = gainCoins(amount);
  if (!r.gained) return 0;
  updateLevelChip();
  pulseChip('coin-chip');
  return r.gained;
}

/** 지금 레벨에서 열려 있는 캐릭터만 (마일스톤 해금, 😴 쉬는 중 제외), 장식·염색 상태 포함 */
function unlockedCharacters() {
  const level = getLevelInfo().level;
  return state.characters.filter((c) => isUnlocked(c.id, level) && !(settings.hp && isTired(c.id))).map((c) => ({ ...c, look: getLook(c.id) }));
}

/**
 * 🕳 울트라홀이 열렸나 — 💎 스페셜 배지 여덟 개(수학)로 **한 번 열리면 계속 열려 있다**(sp.gym은 단조).
 *
 * ★ 영어 화면은 수학 진도를 들고 있지 않아 읽어서 캐시해 둔다. 기본값은 **닫힘** — 못 읽었을 때
 *   울트라비스트가 새어 나오는 쪽이 아니라 안 나오는 쪽으로 틀리게 한다.
 *   (게이트를 수학에만 걸어 뒀다가 알·배틀·레이더로 샌 적이 있다 — 거는 자리를 전부 세는 것이 먼저다)
 */
let holeOpen = false;
async function refreshHole() {
  try { holeOpen = gymClaimed(await getMath()); } catch { /* 못 읽으면 닫힌 채로 둔다 */ }
}

/**
 * 🎯 영어 잡기 후보: 퍼즐에 나온 것 중 영어 포켓몬, 2마리가 안 되면 영어 풀에서 채운다 (수학 포켓몬은 수학에서만 잡힌다).
 * 🌌 울트라비스트는 🕳 울트라홀이 열려야 후보에 들어온다 — 열리기 전엔 아예 없다.
 */
function englishCandidates(shown) {
  const out = forHole(forSubject(shown || [], 'english'), holeOpen);
  if (out.length >= 2) return out;
  const have = new Set(out.map((c) => c.id));
  for (const c of pickCharacters(forHole(forSubject(unlockedCharacters(), 'english'), holeOpen), 4)) {
    if (out.length >= 4) break;
    if (!have.has(c.id)) { have.add(c.id); out.push(c); }
  }
  return out;
}

// ───────────────────── ⚔️ 배틀 ─────────────────────

/** 문장을 제대로 완료한 시점: 아주 가끔 다음 전환 때 배틀이 걸리게 예약 (HP 기능 켬·학습 모드에서만) */
function maybeBattle(todayDone) {
  if (!settings.hp || state.parentMode || state.battlePending || state.rocketPending || state.rocketOpen) return; // 🚀 로켓단과 한 번에 하나만
  if (!shouldBattle({ todayDone, todayBattles: track.todayBattles() })) return;
  const opponent = pickBattleOpponent();
  if (!opponent || !myBattleMons().length) return;
  state.battlePending = opponent;
}

/** 상대: 열린 명단 중 아직 못 잡은 포켓몬 (그림이 있는 것만) · 다 잡았으면 이미 잡은 포켓몬과 🔁 다시 대결 (v434) */
function pickBattleOpponent() {
  const level = getLevelInfo().level;
  const caught = getProfileSnapshot().caught;
  return pickFoe(state.characters.filter((c) => isUnlocked(c.id, level)), caught);
}

/** 내가 내보낼 수 있는 포켓몬: 잡은 것 중 파트너·😴 제외, 그림·꾸밈·패배 수 포함 */
function myBattleMons(includePartner) {
  const caught = getProfileSnapshot().caught;
  // 🧬 다 진화시켜 보낸 종은 못 내보낸다 — 도감 누적이 아니라 **지금 데리고 있는 수**로 고른다
  const ids = Object.keys(caught).filter((k) => haveCount(k) > 0).map(Number);
  const ok = eligibleMine(ids, includePartner ? null : getPartner(), (id) => settings.hp && isTired(id));
  return ok.map((id) => {
    const r = ROSTER.find((m) => m.id === id);
    const c = state.characters.find((x) => x.id === id);
    // ⭐ 변신: 메가는 🔑 키스톤 + 💠 메가스톤, 거다이맥스는 🍲 다이스프를 먹은 포켓몬만
    const f = formsOf(id) || {};
    const canMega = megaReady(id); // 🟢 지가르데는 셀 100(퍼펙트폼)일 때만 (v352)
    const canGmax = !!(f.gmax && hasGmax(id));
    return {
      id, ko: r ? r.ko : String(id), url: c ? c.url : '', look: getLook(id), losses: lossesOf(id), lv: monLv(id),
      canMega, canGmax, zyg: zygBattle(id), // 🟢 지가르데 퍼펙트폼 — 배틀에서 HP 절반 아래면 스웜체인지 (v352)
      megaUrl: canMega ? formUrl(id, 'mega') : null,
      gmaxUrl: canGmax ? formUrl(id, 'gmax') : null,
    };
  });
}

/** 가방의 물약 목록 [{ id, n }] */
function potionList() {
  const inv = inventory();
  return POTION.filter((p) => inv[p.id] > 0).map((p) => ({ id: p.id, n: inv[p.id] }));
}

/** 📣 가방의 동료 부르기 개수 (v324) */
function palCount() {
  return inventory()[CALL_PAL.id] || 0;
}

/** 배틀에서 따라 말할 문장: 모아둔 문장·근처 문장 중 퍼즐 낼 만한 것(3~8단어), 방금 것과 다른 것 · 따라 말하기를 확인하는 줄만 (v292 — 감탄사 줄로 공짜 공격이 되지 않게) */
function battleCue() {
  const near = state.cues.slice(Math.max(0, state.idx - 12), state.idx + 1).filter(speakableCue);
  const pool = [...state.puzzlePool, ...near].filter((c) => c !== state.battleLastCue && speakableCue(c));
  const cue = pickPuzzle(pool) || pickPuzzle(near) || nearestSpeakable() || state.cues[state.idx] || null;
  state.battleLastCue = cue;
  return cue;
}

/**
 * ⚔️ 낼 만한 문장이 없을 때 — 지금 자리에서 가장 가까운 확인하는 줄 (앞 먼저, 방금 것은 뒤로) (🔍 Codex 98차 ①).
 * 지금 줄이 감탄사면 말하지 않아도 통과(quietRun)해 공짜 공격이 된다. 확인하는 줄이 하나도 없으면 null (지금 줄로)
 */
function nearestSpeakable() {
  const n = state.cues.length;
  const at = Math.max(0, Math.min(state.idx, n - 1));
  let fallback = null;
  for (let d = 0; d < n; d++) {
    for (const i of [at - d, at + d]) {
      const c = state.cues[i];
      if (!c || !speakableCue(c)) continue;
      if (c !== state.battleLastCue) return c;
      if (!fallback) fallback = c;
    }
  }
  return fallback;
}

/**
 * ⚔️ 배틀 턴·🔁 복습 공용: 문장을 들려준 뒤(퍼즐의 🔊 재생 메커니즘) 말하기 확인 → 결과.
 * hooks.register(stop) 로 "다 말했어요"/취소를 받음. stop('cancel')이면 결과 null
 */
function speakSentence(cue, hooks) {
  return new Promise((resolve) => {
    if (!cue) { resolve(null); return; }
    let run = null;
    let done = false;
    const finishWith = (r) => {
      if (done) return;
      done = true;
      state.sentenceSpeakStop = null;
      state.puzzleCue = null; state.puzzlePlaying = false; state.puzzleOnEnd = null;
      if (!video.paused) video.pause();
      resolve(r);
    };
    const stop = (why) => {
      if (why === 'hidden') { if (run) run.cancel(); finishWith({ method: 'interrupted' }); return; } // 화면 꺼짐 → 턴 무효
      if (why === 'cancel') { if (run) run.cancel(); else finishWith(null); return; }
      if (run) run.stop();
      else if (state.puzzlePlaying) { video.pause(); endPuzzlePlayback(); } // 아직 듣는 중이면 건너뛰고 바로 말하기
    };
    state.sentenceSpeakStop = stop;
    hooks.register(stop);
    state.puzzleCue = cue; // onTick이 이 문장 끝에서 재생을 멈추게 (퍼즐과 같은 방식)
    playPuzzleSentence(cue, () => {
      if (done) return;
      if (hooks.onListening) hooks.onListening();
      // 🎤 확인하지 않는 줄(감탄사·영어가 아닌 대사, v292) — 마이크 없이 따라 해 볼 시간만 주고 통과 (🔁 복습 보상은 onSentence에서 뺀다)
      run = speakableCue(cue) ? runSpeakCheck({ target: cue.en, durationSec: cue.end - cue.start, onInterim: hooks.onInterim, onLevel: hooks.onLevel }) : quietRun(cue);
      run.promise.then(finishWith);
    });
  });
}

/**
 * 🎤 마이크 없이 따라 해 보기 (v292) — runSpeakCheck와 같은 손잡이 { promise, stop, cancel }.
 * 따라 말하기 대기와 같은 시간(⚙ shadowFactor)이 지나거나 "다 말했어요"를 누르면 통과 (method 'quiet' — 듣고 따라 해 본 것).
 * 감탄사("Huh?")·미니언즈어처럼 인식기가 글자로 못 바꾸는 줄에서 아이가 "다시 한번!"만 듣지 않게
 */
function quietRun(cue) {
  let resolveOuter = null;
  let over = false;
  let timer = null;
  const promise = new Promise((r) => { resolveOuter = r; });
  const end = (r) => { if (over) return; over = true; clearTimeout(timer); resolveOuter(r); };
  const ok = () => end({ passed: true, method: 'quiet', transcript: '', score: null, spokenMs: 0, reason: 'quiet', srError: '' });
  timer = setTimeout(ok, Math.max(1.5, (cue.end - cue.start) * settings.shadowFactor + 0.5) * 1000);
  return { promise, stop: ok, cancel: () => end({ passed: false, method: 'cancelled', transcript: '', score: null, spokenMs: 0, reason: 'cancel', srError: '' }) };
}

/** 배틀 열림/닫힘 표시: 키보드 단축키 차단 + 뒤 화면을 inert (Tab으로 뒤 버튼이 눌리지 않게, Codex #6) */
function setBattleOpen(on) {
  state.battleOpen = on;
  if (!on) state.sentenceSpeakStop = null;
  const view = $('view-player');
  if (view) view.inert = on;
}

/** 배틀 열기 (상대는 state.battlePending). 끝나면 결과 반영 후 continueFn */
async function startBattle(continueFn) {
  const opponent = state.battlePending;
  state.battlePending = null;
  // 거절해도 오늘 배틀 기회는 쓴 것. 다른 창이 이미 오늘 몫을 썼으면 등장하지 않는다
  if (!opponent || !await track.markBattle(BATTLE.maxPerDay) || !state.open) { continueFn(); return; }
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  setBattleOpen(true);
  openBattle({
    opponent,
    mine: myBattleMons(false),
    potions: potionList,
    usePotion: (id) => consumeItem(id),
    palCount, // 📣 동료 부르기 (v324)
    usePal: () => consumeItem(CALL_PAL.id),
    slapCount: () => inventory()[MOM_HAND.id] || 0, // ✋ 엄마 손바닥 (v495)
    useSlap: () => useItem(MOM_HAND.id), // 저장된 가방에서 확인하고 뺀다 — 창 두 개가 마지막 하나로 둘 다 살아나지 못하게 (Codex 385차)
    nextCue: battleCue,
    speak: speakSentence,
    onDone: (r) => {
      setBattleOpen(false);
      state.puzzleCue = null; state.puzzlePlaying = false; state.puzzleOnEnd = null;
      applyBattleResult(r); // 저장은 비동기지만 학습 이어가기를 막지 않는다
      if (state.open) continueFn();
    },
  });
}

// ───────────────────── 🚀 로켓단 습격 — 영어 (2026-10-09, 3단계) ─────────────────────
// 규칙은 rocket.js, 저장·화면은 rocketplay.js — 여기서는 언제 여는지와 영어 문제(본 단어의 뜻 고르기)만.
// 영어에는 수학처럼 "틀림"이 없어 문장을 연달아 처음 끝낸 수를 연속으로 센다 (로켓단이 나오면 0부터).
// 말하기 대신 단어 뜻: 태블릿 음성 인식이 불안정하다 — 그리고 영상 없이도 낼 수 있어 앱을 다시 열어도 이어 간다

/** 헤드리스 시험용 — ?nosw=1에서 window.__rocketForce면 확률·조건 없이 */
function rocketForcedEn() {
  return typeof location !== 'undefined' && /[?&]nosw=1/.test(location.search) && !!window.__rocketForce;
}

/** 문장을 처음 끝낼 때마다 — 차례가 맞으면 다음 전환에서 열 로켓단을 걸어 둔다 */
function maybeRocketEn(todayDone) {
  if (state.parentMode) return;
  state.rocketStreak = (state.rocketStreak || 0) + 1;
  if (state.rocketPending || state.rocketOpen || state.battlePending || state.battleOpen || isRocketOpen()) return;
  if (!rocketForcedEn()) {
    const t = rocketTimeStatus('english');
    const leftSec = t && !t.off ? t.left : null;
    if (!shouldRocket({ subject: 'en', doneToday: todayDone, streak: state.rocketStreak, todayCount: track.todayRocketsEn(), leftSec, lastAt: rocketLastAt('en') })) return;
  }
  if (!rocketTargets().length || !getPartner()) return;
  state.rocketPending = true;
}

/**
 * 걸어 둔 로켓단을 연다 — 낼 단어가 있고, 오늘 몫(영어 하루 3번)과 배틀 기록을 한 저장에서 잡은 뒤. 끝나면 continueFn.
 * 준비(단어 읽기·저장)를 기다리는 동안에도 **열린 것으로** 친다 — 그 사이 '다음'을 또 누르면 퍼즐이 먼저 열리고
 * 로켓단이 그 위에 또 열렸다 (Codex 43차 #4). 영상도 여기서 멈춘다. 못 열면 막은 것을 풀고 이어 간다(같은 영상일 때만)
 */
async function startRocketEn(continueFn) {
  state.rocketPending = false;
  state.rocketStreak = 0;
  state.rocketOpen = true;
  cancelShadowWait();
  if (!video.paused) video.pause();
  const item = state.item;
  const live = () => state.open && state.item === item;
  const skip = () => { state.rocketOpen = false; if (live()) continueFn(); };
  const target = rocketPick();
  const records = await listVocabViews().catch(() => []);
  if (!target || !getPartner() || !wordQuestion(records) || !live()) { skip(); return; }
  const cur = rocketNew({ subject: 'en', target: target.id });
  const b = await track.admitRocketEn(ROCKET.maxPerDay, (date, field, max) => rocketAdmit(date, field, max, cur));
  // 진행 중인 배틀이 있으면(다른 창·앞 배틀) 몫을 쓰지 않고 그것을 이어 간다 — 수학 배틀이면 수학에서 이어 가므로 여기서는 열지 않는다
  if (!b.cur || b.cur.subject !== 'en' || !live()) { skip(); return; }
  await runRocketEn(b.cur, !b.ok, continueFn);
}

/** 로켓단 화면 — 영상은 멈추고(뒤 화면은 못 누르게), 끝나면 이어서 */
async function runRocketEn(cur, resume, continueFn) {
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  setBattleOpen(true);
  state.rocketOpen = true;
  try {
    await playRocket({ cur, resume, chars: state.characters, quiz: wordQuiz(() => listVocabViews()) });
  } finally {
    state.rocketOpen = false;
    setBattleOpen(false);
    track.flush();
    updateLevelChip();
    updatePartnerChip();
    if (state.open) continueFn();
  }
}

/**
 * 🚀 끝나지 않은 영어 로켓단 배틀 이어 가기 — 앱을 열 때(app.js, 아버님 결정 (다)). 영상 없이 저장된 단어로 문제를 낸다.
 * 낼 단어가 없으면 다음에 (배틀은 저장된 채 남는다)
 * @returns {Promise<boolean>} 열었는지
 */
export async function resumeEnglishRocket() {
  const cur = rocketCurrent();
  if (!cur || cur.subject !== 'en' || state.rocketOpen || isRocketOpen()) return false;
  const records = await listVocabViews().catch(() => []);
  if (!wordQuestion(records)) return false;
  state.rocketOpen = true;
  // ⏳ 홈(시간을 안 세는 화면)에서 이어 가도 영어 배틀이니 영어 시간으로 센다 — 끝나면 원래대로 (Codex 43차 #7)
  const prevSubject = rocketTimeNow();
  rocketTimeSubject('english');
  try {
    await playRocket({ cur, resume: true, chars: state.characters, quiz: wordQuiz(() => listVocabViews()) });
  } finally {
    if (rocketTimeNow() === 'english') rocketTimeSubject(prevSubject);
    state.rocketOpen = false;
    updateLevelChip();
    updatePartnerChip();
  }
  return true;
}

/** 배틀 결과 반영: 승 → 상대 획득 + ⚡💰(🔁 다시 대결은 ⚡💰만), 패/도중 이탈 → 그 포켓몬 패배 +1 (3번이면 잃음 · 🔁 다시 대결은 안 셈 — v438) */
async function applyBattleResult(r) {
  if (!r || r.outcome === 'declined') return;
  if (r.outcome === 'win') {
    const w = r.opponent.rematch ? null : battleWin(r.opponent.id); // 🔁 이미 잡은 포켓몬은 또 주지 않는다 (v434)
    awardXp(BATTLE.winXp);
    awardCoins(BATTLE.winCoins);
    gainTeraShard(); // 💎 ◇ 테라피스 하나 (🔁 다시 대결도 · 연습은 이 길을 안 탄다)
    showPlayerMessage(`${winLine(r.opponent, !!(w && w.first))} · ${TERA_SHARD_LINE}`, 5000);
    setTimeout(() => dropMushroom('배틀에서 이겼어요'), 5200); // 🍄 승리 메시지 뒤에
  } else if (r.my && !lossCounts(r.opponent, r.my)) {
    showPlayerMessage(rematchLoseLine(r.my), 4500); // 🔁 다시 대결·🎁 선물로 받은 포켓몬은 패배로 안 센다 (v438 · v491)
  } else if (r.my) {
    // 패배 누적·판정은 저장소에서 (두 창이 각각 세면 두 마리를 잃는다)
    const l = await battleLoss(r.my.id, BATTLE.lossesToLose);
    if (l.lost) showPlayerMessage(`😢 ${r.my.ko}${josaIga(r.my.ko)} ${BATTLE.lossesToLose}번 져서 떠났어요…`, 6000);
    else showPlayerMessage(`😢 졌어요. ${r.my.ko} 패배 ${l.losses}/${BATTLE.lossesToLose}`, 4500);
  }
  track.flush();
  updatePartnerChip();
}

// ───────────────────── 🔁 복습 (간격 반복) ─────────────────────

// 🔁 복습은 **저절로 열지 않는다** (v472 · 2026-12-21 아버님 「이대로」).
//   예전(09-18~)에는 영상을 열 때 한 번 + 문장을 끝낼 때마다 30%로 화면 가득 복습 창을 열었다(하루 거절 5번까지).
//   저절로 뜨는 창은 따라 말하던 흐름을 끊고, 아이는 닫기만 했다.
//   → 윗줄 작은 단추 「🔁 복습」(이 영상에 복습할 문장이 있을 때만) · 누를 때만 열린다 ·
//     하루 한 번, 그날 처음 🧩 퍼즐을 끝낸 쉼 자리에서 단추가 통통 튀며 말풍선 3초(거절 단추 없음).
/** 말풍선이 떠 있는 시간 */
const REVIEW_TIP_MS = 3000;

/** 문장 기록의 시작 시각으로 지금 화면의 cue 찾기 (문장 합치기 설정이 달라졌으면 없을 수 있음) */
function cueForStart(start) {
  const key = Math.round(start * 10);
  return state.cues.find((c) => Math.round(c.start * 10) === key) || null;
}

/** 🔤 본 단어 기록을 다시 읽어둔다 (복습 문항을 만들기 직전에 — 오래된 캐시를 쓰지 않게, Codex #6) */
function refreshVocabViews() {
  return listVocabViews()
    .then((v) => { state.vocabViews = v || []; })
    .catch(() => { state.vocabViews = state.vocabViews || []; });
}

/** ⚙에 정한 한 회차 문항 수 (🎬 목록의 🔁 버튼이 "지금 몇 문장"을 적을 때 쓴다) */
export function reviewRoundSize() {
  const n = Number(settings.reviewCount);
  if (n === 0) return 0; // ⚙에서 껐다 — 홈·목록도 복습을 권하지 않아야 한다 (Codex 9차 E)
  return Math.max(1, n || REVIEW_COUNT);
}

/** 📊에서 "복습에 쓰기"를 바꿨을 때 — 열려 있는 영상에도 바로 반영한다 (다시 열기 전까지 옛 값을 보던 것, Codex 9차 #8) */
export function applyItemPatch(id, patch) {
  if (state.item && String(state.item.id) === String(id)) Object.assign(state.item, patch || {});
}

/** 이번 회차에 낼 복습 문장 (없으면 빈 배열) */
function reviewItems() {
  const per = settings.reviewCount;
  if (!per) return []; // ⚙에서 끔
  // 🚫 복습에 안 쓰는 콘텐츠(미니언즈처럼 미니언즈어·비명이 대부분)는 제안도 하지 않는다.
  // "빼 둔 것이 확실할 때만" 막는다 — 콘텐츠를 모르는 상태까지 막으면 다른 이유로 복습이 사라진다
  if (state.item && !reviewable(state.item)) return [];
  const today = track.todayKey();
  const remain = per - (track.todayReviewItems() % per); // 문장·단어를 함께 세야 회차 길이가 맞는다 (Codex #1)

  // 🔤 단어 문항 (회차당 최대 1개) — 아이가 여러 번 본 단어의 뜻을 물어본다.
  // 보기가 2개는 돼야 문제가 되므로, 만들어 본 뒤 실제 개수만큼만 문장 자리를 줄인다
  const words = remain > 1 ? pickWordReviews(state.vocabViews, today, MAX_WORD_ITEMS) : [];
  const wordItems = words.map((rec) => ({
    type: 'word', rec, word: rec.word, meaning: rec.meaning,
    choices: quizChoices(rec, state.vocabViews),
  })).filter((it) => it.choices.length >= 2);

  // 지금 자막에 없는 기록을 먼저 걸러낸다 — 나중에 거르면 그런 기록이 상위를 차지했을 때
  // 뒤의 멀쩡한 문장까지 가려서 복습이 아예 안 뜬다 (Codex #7)
  const usable = track.statsList().filter((rec) => cueForStart(rec.start));
  const sentences = pickReviews(usable, today, remain - wordItems.length)
    .map((rec) => ({ type: 'sentence', rec, cue: cueForStart(rec.start) }));
  if (!sentences.length) return []; // 문장이 없으면 단어만으로는 회차를 열지 않는다
  // 💖 차례가 아닌 내 문장 하나를 덤으로 맨 앞에 — 연습이라 복습 일정·회차 길이(reviewItems)는 안 바뀐다
  const fav = pickFavExtra(usable, today, sentences.map((it) => it.rec.key));
  const all = fav ? [{ type: 'sentence', rec: fav, cue: cueForStart(fav.start), extra: true }, ...sentences] : sentences;
  return [...withDictation(all), ...wordItems]; // 단어는 마지막에 (말하기로 시작해야 흐름이 자연스럽다)
}

/**
 * ✍️ 문장 문항 중 하나를 받아쓰기로 바꾼다 (회차당 최대 1개).
 * 처음 만나는 문장(box 0)은 따라 말하기가 맞고, 한 번 이상 맞힌 문장부터 듣고 채우게 한다.
 * 오답을 만들 수 없는 문장은 그대로 따라 말하기로 둔다.
 */
function withDictation(items) {
  if (!state.vocab) return items;
  const pool = [...state.vocab.known];
  const ok = (it) => (it.rec.box || 0) >= 1;
  let idx = items.findIndex((it) => it.rec.fav && ok(it)); // 💖 내 문장을 먼저 받아쓰기로
  if (idx < 0) idx = items.findIndex(ok);
  if (idx < 0) return items;
  const it = items[idx];
  const made = makeDictation(it.cue, {
    box: it.rec.box, known: state.vocab.known, pool, missed: it.rec.missed || {},
  });
  if (!made) return items;
  const out = items.slice();
  out[idx] = { type: 'dictation', rec: it.rec, cue: it.cue, words: made.words, blanks: made.blanks, ...(it.extra ? { extra: true } : {}) };
  return out;
}

// ───────────────────── ✍️ 에세이 (배운 문장을 내 이야기로) ─────────────────────

/** 에세이 화면 열림/닫힘 */
function setEssayOpen(on) {
  state.essayOpen = on;
  if (!on) state.sentenceSpeakStop = null;
  const view = $('view-player');
  if (view) view.inert = on;
}

/** 지금 자막에 있는 문장 중에서 바꿔 쓸 문장 고르기 */
/** 에세이 글 id = 영상 id|배운 문장 시각 (같은 문장으로 다른 날 쓴 글도 같다 — 교정은 날짜까지, essay.essayKey) */
function essayIdOf(r) {
  return `${(r && r.itemId) || (state.item && state.item.id) || ''}|${Math.round(((r && r.start) || 0) * 10)}`;
}

function essayPrompts() {
  const count = settings.essayCount || ESSAY_COUNT;
  // 이미 에세이로 쓴 문장도 "나온 것" — 화면에 뜬 때(essayAt)를 적기 전에 쓴 글까지 (콘텐츠를 열 때 state.essayUsed)
  const used = (r) => state.essayUsed.has(essayIdOf(r));
  // 오늘 이미 쓴 문장은 다 쓴 뒤에도 다시 안 낸다 — 같은 날·같은 id로 다시 쓰면 앞 글을 덮어쓴다 (Codex 35차 #4)
  const wroteToday = track.todayEssayIds();
  return pickEssayPrompts(track.statsList(), count, { cueOf: (r) => !!cueForStart(r.start), used, skip: (r) => wroteToday.has(essayIdOf(r)) })
    .map((p) => ({ ...p, cue: cueForStart(p.rec.start) }));
}

/**
 * 오늘 충분히 공부했으면 다음 전환에 에세이를 예약한다.
 * 하루 1번, 부모 모드 제외, 한 번 제안하면 이 콘텐츠를 다시 열기 전까지 또 묻지 않는다.
 */
function maybeEssay() {
  if (state.parentMode || state.essaySuggested || state.essayPending || state.essayOpen) return;
  if (!settings.essayMinutes) return;                  // ⚙에서 끔
  if (track.essayDoneToday()) return;
  if (state.filmPending || wroteOn(filmMap(), track.dailyDate())) return; // 🎬 영화 감상문을 쓴 날은 쉰다 — 하루에 글쓰기를 두 번 시키지 않는다 (v485 아버님 「추천대로」)
  if (track.todaySeconds() < settings.essayMinutes * 60) return;
  if (!essayPrompts().length) return;
  state.essaySuggested = true;
  state.essayPending = true;
}

/** 영상 없이 임의의 문장을 따라 말하기 (에세이로 만든 문장은 영상 소리가 없다) */
function speakText(text, hooks) {
  return new Promise((resolve) => {
    if (!text) { resolve(null); return; }
    let run = null;
    let done = false;
    const finishWith = (r) => {
      if (done) return;
      done = true;
      state.sentenceSpeakStop = null;
      resolve(r);
    };
    const stop = (why) => {
      if (why === 'hidden') { if (run) run.cancel(); finishWith({ method: 'interrupted' }); return; } // 화면 꺼짐
      if (why === 'cancel') { if (run) run.cancel(); else finishWith(null); return; }
      if (run) run.stop();
    };
    state.sentenceSpeakStop = stop;
    hooks.register(stop);
    if (hooks.onListening) hooks.onListening();
    run = runSpeakCheck({ target: text, durationSec: essayReadSeconds(text), onLevel: hooks.onLevel });
    run.promise.then(finishWith);
  });
}

/** 에세이 열기 (practice면 기록·보상 없음). 끝나면 보던 자리로 돌아가고 cont()를 이어감 */
function startEssay(practice, cont) {
  const prompts = essayPrompts();
  if (!prompts.length) {
    showPlayerMessage('✍️ 아직 쓸 문장이 없어요 — 문장을 몇 개 끝내면 생겨요', 4000);
    if (cont) cont();
    return;
  }
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  const spot = rememberSpot(); // 원문을 들려주므로 영상 위치가 바뀐다
  setEssayOpen(true);
  state.practiceOpen = !!practice;
  const myItem = state.item ? state.item.id : null;
  let coachNext = false; // 👨‍👩‍👦 오늘 몫을 다 써서(하루 한 번 선점) 닫으면 아빠 교정 한 문장 (v336)
  let finishing = null;  // 오늘 몫 선점을 기다리는 Promise (끝 화면을 선점 전에 닫아도 결과를 보고 정한다)
  openEssay({
    prompts,
    practice,
    topics: dayTopics(track.dailyDate()), // 💡 오늘의 글감 셋 — 날짜로 정해 다시 열어도 같은 셋 (v388)
    reward: ESSAY_FINISH,
    known: state.vocab ? state.vocab.known : new Set(),
    common: state.vocab ? state.vocab.basic : null,
    sfx,
    unlock,
    speak: speakText,
    // 🔊 배운 문장 다시 듣기 — 퍼즐과 같은 방식 (state.puzzleCue가 있어야 문장 끝에서 멈춘다)
    onPlay: (cue) => {
      if (!cue) return;
      state.puzzleCue = cue;
      playPuzzleSentence(cue, () => {});
    },
    // 문장을 쓰는 즉시 저장한다 — 중간에 그만둬도 글이 남고, 같은 문장으로 보상을 두 번 받지 않는다
    // ✍️ 문장이 화면에 떴다 — 다음부터 다른 문장 (연습은 essay.js가 안 부른다)
    onShown: (it) => { if (it.cue) track.essayShown(it.cue); state.essayUsed.add(essayIdOf(it.rec)); },
    onDoneShown: (host) => { addCell(host, 'english', { live: () => !host.hidden }); }, // 🟢 숨은 지가르데 셀 (v352)
    onWritten: (it) => {
      const id = essayIdOf(it.rec);
      it.essayDay = track.dailyDate(); // 🎤 기록·🔶 표시는 글이 적힌 날로 (자정을 넘겨 넘어가도 — 🔍 Codex 124차)
      const first = track.markEssayWritten({
        id,
        origin: it.frame.full, keep: it.frame.keep,
        written: it.result.raw, fixed: it.result.fixed,
        notes: it.result.notes.map((n) => n.why),
        ...(it.topic ? { topic: it.topic, tw: it.topicHits || [] } : {}), // 💡 고른 글감·쓴 글감 낱말 (v388 — 📊·📤)
      });
      track.flush();
      if (!first) return;
      awardXp(ESSAY_REWARD.xp);
      awardCoins(ESSAY_REWARD.coin);
    },
    // ✍️ 고친 문장을 🎤로 읽었나 (v318 · 📤 usage/feedback.md) · 통과하면 🔶
    onSaid: (it) => { markEssaySaid(essayIdOf(it.rec), it.essayDay || track.dailyDate(), it.said || 'skip').catch(() => {}); },
    onPass: (it) => {
      const day = it.essayDay || track.dailyDate();
      return essaySayStone(`self|${day}|${essayIdOf(it.rec)}`, { date: day, id: essayIdOf(it.rec) });
    },
    onFinished: () => {
      // 선점을 기다리는 Promise를 붙잡아 둔다 — 끝 화면을 바로 닫아도 결과를 보고 교정을 정한다 (🔍 Codex 140차 #2)
      finishing = (async () => {
        // 다른 창이 이미 오늘 몫을 끝냈으면 완주 보상은 없다 (글은 이미 문장마다 저장됨)
        if (!await track.markEssayDone()) return null;
        coachNext = !practice;
        awardXp(ESSAY_FINISH.xp);
        awardCoins(ESSAY_FINISH.coin);
        addItem(STONE_ENGLISH.id, 1); // 🔶 영어스톤 — 에세이 완주(하루 1번, markEssayDone이 선점)
        track.flush();
        return ESSAY_FINISH;
      })();
      return finishing;
    },
    onDone: () => {
      setEssayOpen(false);
      state.practiceOpen = false;
      retryEssaySay();
      state.puzzleCue = null; state.puzzlePlaying = false; state.puzzleOnEnd = null;
      restoreSpot(spot);
      if (!practice) track.flush();
      // 콘텐츠를 닫는 중이면 이어가지 않는다 — 정리 중에 goTo가 재생을 건드린다 (Codex #12)
      const here = () => state.open && (state.item ? state.item.id : null) === myItem;
      const next = () => { if (cont && here()) cont(); };
      // 👨‍👩‍👦 오늘 에세이를 다 쓰고 🎤로 읽은 바로 뒤 — 아빠가 고쳐 준 글 한 문장, 다 읽고 닫으면 보던 것을 이어 간다 (v336)
      const after = () => { if (coachNext && here()) { maybeCoachFix(next); return; } next(); };
      if (finishing) finishing.then(after, after); else after();
    },
  });
}

/**
 * 👨‍👩‍👦 아빠가 고쳐 준 글 보여주기 — 그날 에세이를 다 쓴 바로 뒤에 **한 문장** (v336 · 2026-10-25 아버님 "이대로")
 * 전에는 영상을 열 때 3개까지 떴다 — 보고 싶은 영상과 겹쳐 🎤 없이 넘기기 쉬웠다. 에세이 끝은 이미 🎤로 읽는 흐름이다.
 * v381: 고르기는 feedback.coachPick — 가장 최근에 붙은 안 읽은 교정 · 차례에 셋 이상 밀렸으면 두 문장 · 붙은 지 7일 지난 것은 차례 밖
 *   (화면엔 밀린 수·남은 수 없음 — 📊·📬에는 「지나감」으로 남는다)
 * 받아 오기(syncCoachFixes)는 앱을 켤 때·영상을 열 때 해 둔다 — 여기서 인터넷을 기다리며 멈춘 화면을 두지 않는다
 * @param {() => void} [then] 다 읽고 닫았을 때 · 보여 줄 게 없으면 바로
 * @returns {Promise<boolean>} 열었으면 true
 */
async function maybeCoachFix(then) {
  const go = () => { if (typeof then === 'function') then(); };
  if (state.parentMode || state.coachFixDone || state.essayOpen || state.reviewOpen) { go(); return false; }
  const item = state.item; // 이 회차 — 같은 영상을 닫았다 다시 열어도 새 객체라 갈린다
  let list = [];
  try {
    list = await listEssays();
  } catch (e) { list = []; }           // 기록을 못 읽어도 학습은 계속 (아래에서 이어 간다)
  // 기다리는 사이 다른 영상(또는 같은 영상을 다시)을 열었으면 그 회차는 건드리지 않는다 —
  // 새 영상 위에 교정이 떠 영상을 멈추고, 닫아도 옛 영상 것이라 이어 가지 않았다 (🔍 Codex 140차 #1)
  if (!state.open || state.item !== item) return false;
  // 그사이 다른 학습 창이 떴으면 그 창이 화면을 맡는다 — 이어 가기(영상 재생)도 하지 않는다
  if (state.essayOpen || state.reviewOpen) return false;
  const unread = coachPick(list, Date.now());
  if (!unread.length || state.parentMode || state.coachFixDone) { go(); return false; }
  state.coachFixDone = true;
  startCoachFix(unread, then);
  return true;
}

/**
 * 🔶 에세이 고친 문장을 🎤로 따라 읽어 통과 (v318) — 문장(key)마다 한 번 · 하루 ESSAY_SAY_STONE.maxPerDay개 ·
 * 가방 · 오늘 기록 · 그 글(entry {date, id})의 받은 표시를 한 트랜잭션에서 (날을 넘어도 같은 글은 한 번 — 🔍 Codex 124차 #1)
 * @returns {Promise<string|null>} 받았으면 보여 줄 이름 ("🔶 영어스톤 +1") · 받을 몫이 없으면 '' · 저장 실패면 null(다시 해 볼 목록에 — Codex 124차 #2)
 */
function essaySayStone(key, entry) {
  if (state.parentMode) return Promise.resolve('');
  const failed = () => {
    const list = (state.essaySayRetry ||= []);
    if (!list.some((x) => x.key === key) && list.length < 6) list.push({ key, entry });
    return null;
  };
  return receiveEssaySayStone((state.open && track.dailyDate()) || track.todayKey(), key, ESSAY_SAY_STONE.maxPerDay, entry).then((r) => {
    if (r && r.daily) track.adoptDaily(r.daily);
    if (r && r.ok) return `${STONE_ENGLISH.emoji} ${STONE_ENGLISH.ko} +1`;
    return r && r.why === 'save' ? failed() : '';
  }).catch(failed);
}

/** 🔶 저장이 안 돼 못 받은 몫을 에세이 창을 닫을 때 한 번 더 (받으면 말 칸에) — 또 실패하면 목록에 남는다 */
function retryEssaySay() {
  const list = state.essaySayRetry || [];
  state.essaySayRetry = [];
  for (const { key, entry } of list) {
    essaySayStone(key, entry).then((got) => {
      if (got) sayWhenFree(`✍️ 🎤 잘 읽었어요! ${got}`, 3500, () => sfx.success());
    });
  }
}

/** 아빠 교정문 회차: 쓰기 없이 "내 글 / 아빠 글"을 보고 소리 내어 읽는다 · then = 닫은 뒤 이어 갈 것(에세이 뒤 보던 영상) */
function startCoachFix(entries, then) {
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  const spot = rememberSpot();
  setEssayOpen(true);
  openEssay({
    mode: 'coach',
    prompts: entries.map((e) => ({
      id: e.id, date: e.date, written: e.written || '', coachFix: e.coachFix || '',
      rec: {}, frame: { full: e.origin || '', keep: '', blankWords: 0 }, cue: null,
    })),
    reward: ESSAY_REWARD,
    known: state.vocab ? state.vocab.known : new Set(),
    sfx,
    unlock,
    speak: speakText,
    onRead: (it) => {
      markEssayRead(it.id, it.date, it.said || 'skip').catch(() => {}); // 한 번 읽으면 다시 안 뜬다 (날짜를 주면 그 날만 연다) · 📬 🎤로 읽었나(v314)
      // ⚡💰는 🎤로 읽어 봤을 때만 (v318 아버님 "이대로 진행" — 그냥 넘기면 보상 없이 넘어간다 · 넘기는 것 자체는 막지 않는다)
      if (!it.said) return null;
      awardXp(ESSAY_REWARD.xp);
      return { xp: ESSAY_REWARD.xp, coin: awardCoins(ESSAY_REWARD.coin) }; // 실제로 준 것 — 교정 창 안에 잠깐·끝 화면에 합 (v409)
    },
    onPass: (it) => essaySayStone(`coach|${it.date || ''}|${it.id}`, { date: it.date, id: it.id }),
    onDone: () => {
      setEssayOpen(false);
      retryEssaySay();
      state.puzzleCue = null; state.puzzlePlaying = false; state.puzzleOnEnd = null;
      restoreSpot(spot);
      track.flush();
      if (typeof then === 'function') then();
    },
  });
}

// ───────────────────── 🎬 영화 감상문 (v485) ─────────────────────

/** 지금 이 영상을 다 공부했나 — 영상 목록(entest.openMapOf)과 같은 셈: 지금 문장 가운데 한 문장 */
function filmReady() {
  const keys = new Set();
  let n = 0;
  for (const c of state.cues) {
    const k = Math.round(c.start * 10);
    if (keys.has(k)) continue;
    keys.add(k);
    const r = track.statFor(c);
    if (r && r.done) n += 1;
  }
  return filmOpen(n, keys.size);
}

/** 문장을 끝낼 때마다 — 이 영상을 방금 다 공부했으면 다음 전환에 초대 (열 때 이미 다 공부한 영상·쓰던 영화는 안 묻는다) */
function maybeFilm() {
  if (state.filmAsked || state.parentMode || state.practiceOpen || !filmReady()) return;
  state.filmAsked = true;
  if (filmRecFor(filmMap(), state.item.title)) return;
  state.filmPending = true;
  if (state.essayPending) { state.essayPending = false; state.essaySuggested = false; } // 「나중에」를 고르면 에세이는 다음 문장에서 다시 걸린다
}

/** 마지막 문장에서 앞선 것(로켓단·배틀·쪽지·퍼즐)을 끝낸 바로 뒤에 — 다시 열면 이미 다 공부한 영상이라 묻지 않는다 (Codex 358 P2) */
function lastFilm() {
  if (state.filmPending) startFilm(true, null);
}

function setFilmOpen(on) {
  state.filmOpen = !!on;
  const view = $('view-player');
  if (view) view.inert = !!on;
}

/**
 * 🎬 감상문 창 — invite면 초대부터(방금 다 공부함), 아니면 영상 목록의 「🎬 감상문」으로 들어온 것(닫으면 목록으로)
 * cont = 닫은 뒤 이어 갈 것 (보던 문장 다음으로)
 */
function startFilm(invite, cont) {
  state.filmPending = false;
  const item = state.item;
  if (!state.open || !item || state.filmOpen) return;
  if (state.parentMode && invite) { if (cont) cont(); return; } // 걸린 뒤 그냥 보기를 켰다 — 묻지 않고 넘어간다
  if (state.parentMode) { showPlayerMessage('👀 그냥 보기 중에는 감상문이 쉬어요 — ⚙에서 그냥 보기를 끄면 쓸 수 있어요', 4000); return; }
  const rec = filmRecFor(filmMap(), item.title);
  if (rec && rec.at) { if (cont) cont(); return; }
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  const spot = rememberSpot();
  state.openSeek = null; // 장면을 찾느라 옮기는 것을 「열 때 자리」 확인이 되돌리지 않게 (닫을 때 restoreSpot이 다시 둔다)
  setFilmOpen(true);
  let saving = Promise.resolve();
  const fav = state.cues.find((c) => { const r = track.statFor(c); return !!(r && r.fav); }); // 💖 고른 문장의 장면부터 — 없으면 가운데쯤
  const opened = openFilm({
    title: item.title, rec, thumb: item.thumb || '', video, invite,
    startTime: fav ? (fav.start + fav.end) / 2 : (Number.isFinite(video.duration) ? video.duration * 0.5 : 0),
    words: filmWords(state.vocabViews, state.cues.map((c) => c.en)),
    known: state.vocab ? state.vocab.known : new Set(),
    draft: (a) => { saving = filmDraft(a).catch(() => {}); },
    finish: async ({ title, s, t, res }) => {
      // 글을 먼저 하루 기록에(📮·📤·아빠 교정이 여기를 본다), 그다음 다 쓴 기록 + 💰·🔶 — 사이에 꺼지면 다시 눌러 같은 글로 이어진다
      const day = track.todayKey(); // 완성한 오늘 — 창을 연 채 자정을 넘기면 dailyDate는 아직 어제다 (Codex 358·359 P2)
      track.adoptDaily(await applyDailyDelta(day, { essays: filmLines(title, s, res) }));
      const r = await filmFinish({ title, s, t, f: res.map((x) => x.fixed), day });
      if (r.ok) { updateLevelChip(); pulseChip('coin-chip'); }
      return r;
    },
    onClose: ({ later, done }) => {
      setFilmOpen(false);
      if (!state.open || state.item !== item) return;
      restoreSpot(spot);
      if (!invite) { saving.then(() => { if (state.open && state.item === item) closePlayer(); }); return; } // 영상 목록에서 왔으면 목록으로
      if (cont) cont();
      if (later) showPlayerMessage('🎬 괜찮아요! 영상 목록의 「감상문」 단추로 언제든 쓸 수 있어요', 5000);
      else if (!done) showPlayerMessage('🎬 쓴 데까지 남겨 뒀어요 — 영상 목록에서 이어 쓸 수 있어요', 5000);
    },
  });
  if (!opened) { setFilmOpen(false); restoreSpot(spot); if (cont) cont(); }
}

/** 🎬 내 영화관에서 고친 글 읽기 (영상을 열지 않은 채) — 아빠 교정과 같은 창·같은 보상 · then = 닫은 뒤 */
export function readFilmFixes(entries, then) {
  if (state.open || state.essayOpen || !entries.length) return;
  startCoachFix(entries, () => { releaseMic(); if (then) then(); });
}

/** ⚙ "지금 에세이 써보기": 시간이 안 찼어도 연습 (기록·보상 없음) */
function startEssayNow() {
  if (state.essayOpen || state.reviewOpen) return;
  if (!state.open || !state.cues.length) return;
  startEssay(true, null);
}

/** 복습 화면 열림/닫힘: 키보드 단축키 차단 + 뒤 화면 inert */
function setReviewOpen(on) {
  state.reviewOpen = on;
  if (!on) state.sentenceSpeakStop = null;
  const view = $('view-player');
  if (view) view.inert = on;
}

/**
 * 다른 창(퍼즐·잡기·배틀·복습·에세이·단어 잇기·쪽지·시험·로켓단·⏳ 시간 잠금)이 떠 있나 — 그동안 🔁 단추는 아무 일도 안 한다.
 * ⏳ 잠금 창(#timeup)은 손가락으로는 단추를 덮지만 영상 화면을 inert로 만들지 않아 키보드 Tab으로 닿는다 (Codex 327 P2)
 * 🐾 파트너 칩으로 연 포켓몬 상세·상점(#mon·#shop)도 같다 (Codex 328 P2 — shop.isShopOpen이 둘 다 본다)
 */
function overlayOpen() {
  if (state.puzzleCue || state.catchOpen || state.battleOpen || state.reviewOpen || state.essayOpen || state.matchOpen || state.grammarOpen || state.testOpen || state.filmOpen || state.rocketOpen) return true;
  if (isShopOpen()) return true;
  const tu = $('timeup');
  return !!(tu && !tu.hidden);
}

/** 🔁 말풍선 거두기 (단추 모양도 원래대로) */
function hideReviewTip() {
  if (state.reviewTipTimer) { clearTimeout(state.reviewTipTimer); state.reviewTipTimer = null; }
  const chip = $('review-top');
  if (!chip) return;
  chip.classList.remove('is-nudge');
  const tip = $('review-top-tip');
  if (tip) tip.hidden = true;
}

/**
 * 🔁 윗줄 복습 단추 — 이 영상에 오늘 복습할 문장이 있을 때만 보인다 (v472).
 * 영상을 열 때(본 단어 기록을 읽은 뒤) · 복습을 마친 뒤 · ⚙를 바꾼 뒤 · 그냥 보기를 켜고 끌 때 다시 본다.
 * 부모 모드(그냥 보기)는 학습이 아니라 숨긴다 · ⚙에서 복습을 끄면 reviewItems가 비어 숨는다.
 */
function updateReviewChip() {
  const chip = $('review-top');
  if (!chip) return;
  let show = false;
  // 단추는 덤이다 — 문항을 만들다 깨져도(단어장이 덜 읽힌 때 등) 부른 쪽(복습 끝·⚙ 저장·그냥 보기)을 멈추지 않고 단추만 숨긴다
  if (state.open && !state.parentMode) { try { show = reviewItems().length > 0; } catch { show = false; } }
  chip.hidden = !show;
  if (!show) hideReviewTip();
}

/** 🔁 단추를 눌렀다 — 아이가 고른 것이니 바로 진짜 회차 (끝나면 듣던 자리로) */
function tapReviewChip(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (!state.open || state.parentMode || overlayOpen()) return;
  hideReviewTip();
  let items = [];
  try { items = reviewItems(); } catch { items = []; }
  if (!items.length) { updateReviewChip(); return; } // 그사이 다 끝냈다(다른 창 등) — 단추만 거둔다
  track.markReviewTap();
  startReview(items, false);
}

/**
 * 🔁 하루 한 번 살짝 알리기 — 그날 처음 🧩 퍼즐을 끝낸 쉼 자리에서 (v472).
 * 단추가 보일 때만 · 오늘 아직 안 알렸을 때만 · 단추가 통통 튀며 말풍선 3초 → 저절로 사라짐(거절 단추 없음).
 * 단추가 없던 영상에서 퍼즐을 끝냈으면 알림은 아껴 두었다가, 단추가 있는 영상의 다음 퍼즐 뒤에.
 */
function nudgeReview() {
  const chip = $('review-top');
  if (!chip || chip.hidden || state.parentMode || overlayOpen()) return;
  if (track.todayReviewNudges() > 0) return;
  track.markReviewNudge();
  const tip = $('review-top-tip');
  if (tip) {
    tip.textContent = roundReward(track.reviewGoldenTaken()).golden ? '🔁 복습하면 🌟 황금 볼!' : '🔁 복습 문장이 기다려요';
    tip.hidden = false;
  }
  chip.classList.remove('is-nudge');
  void chip.offsetWidth; // 같은 날 다시 걸 일은 없지만, 클래스를 다시 붙여 움직임을 처음부터
  chip.classList.add('is-nudge');
  if (state.reviewTipTimer) clearTimeout(state.reviewTipTimer);
  state.reviewTipTimer = setTimeout(hideReviewTip, REVIEW_TIP_MS);
}

// ───────────────────── 🔤 단어 이어 주기 ─────────────────────

/** 🔤 한 판 뒤 이만큼 문장은 안 나옴 (쌓인 단어가 많으면 매 문장 열려 버린다) */
const MATCH_COOLDOWN = 20;
/** 🔤 하루 최대 판 수 */
const MATCH_MAX_PER_DAY = 3;

/**
 * 아이가 **새로 본 단어가 20개 모이면** 한 판 걸어 둔다 (다음 문장으로 넘어갈 때 열린다).
 * 🧩 퍼즐·⚔️ 배틀과 같은 자리를 쓰되 맨 마지막 순서 — 한 번에 하나만 열린다.
 *
 * ★ 쿨다운과 하루 상한이 **둘 다** 필요하다 (2026-09-19 아버님 신고: "2~3장면마다 뜬다").
 *   단어장에 이미 수백 개가 쌓여 있으면 20개를 써도 재고가 남아 **매 문장 조건을 통과한다**.
 *   "새 단어 20개"만으로는 간격이 전혀 보장되지 않는다.
 *
 * ★ 단어 기록은 track이 IndexedDB에 **직접** 쓴다 — `state.vocabViews`는 콘텐츠를 열 때 떠 온
 *   사본이라 오래됐다. 읽어서 다시 판단하지 않으면, 19개로 시작한 세션은 아무리 새 단어를 봐도
 *   그날 내내 게임이 안 열린다 (Codex 지적).
 */
function maybeMatch() {
  if (state.parentMode || state.matchPending || state.matchOpen) return;
  if (state.battlePending || state.rocketPending || state.essayPending || state.grammarPending) return; // 한 번에 하나만 (🚀 로켓단 · 📝 쪽지도)
  if (state.matchCooldown > 0) { state.matchCooldown--; return; }
  if (track.todayMatches() >= MATCH_MAX_PER_DAY) return;
  const myItem = state.item;
  refreshVocabViews().then(() => {
    // 읽는 사이에 콘텐츠가 닫혔거나 다른 이벤트가 걸렸으면 없던 일로
    if (!state.open || state.item !== myItem) return;
    if (state.matchPending || state.matchOpen) return;
    if (state.battlePending || state.rocketPending || state.essayPending || state.grammarPending) return;
    const round = pickMatchRound(state.vocabViews, { foreign: state.vocab && state.vocab.foreign });
    if (!round) return;
    round.mons = stageMons();
    state.matchPending = round;
    // 무대에 세울 **움직이는** 그림을 미리 받아 둔다 (못 받으면 평소 일러스트로 대신 춤춘다)
    ensureAnims(round.mons.map((m) => m.id)).catch(() => {});
  }).catch(() => { /* 저장소가 막히면 이번 문장은 건너뛴다 */ });
}

/**
 * 무대에서 춤출 포켓몬 — 아이가 잡은 것 중에서 (아직 하나도 없으면 피카츄).
 * 움직이는 도트 그림과 평소 일러스트를 **둘 다** 실어 보낸다: 도트를 아직 못 받았으면
 * 일러스트로라도 춤춰야 무대가 비지 않는다 (아버님 신고: "포켓몬이 나오지도 않는다").
 */
function stageMons() {
  // 🧬 진화로 보낸 모습은 무대에 안 세운다 (Codex 10차 #4)
  const caught = Object.keys(getProfileSnapshot().caught || {}).map(Number).filter((id) => id > 0 && haveCount(id) > 0);
  const pool = caught.length ? caught : [25];
  return shuffleMons(pool).slice(0, 3).map((id) => {
    const ch = (state.characters || []).find((c) => c.id === id);
    const look = getLook(id);
    // 🌈 이로치는 이로치 정지 그림으로 (도트 GIF는 일반 색이라 다른 모습이 된다 — Codex 8차 #4)
    if (look.formUrl) return { id, ko: ch ? ch.ko : '', art: look.formUrl, anim: null }; // 🟢 지가르데 모습 그림 (v359)
    if (look.shiny) return { id, ko: ch ? ch.ko : '', art: look.shinyUrl || (ch && ch.url) || '', anim: null };
    return { id, ko: ch ? ch.ko : '', art: (ch && ch.url) || '', anim: animUrl(id) };
  });
}

/** 무대에 올릴 모습 — 🌈 이로치면 도트 GIF 대신 정지 그림 (GIF는 일반 색이라 다른 포켓몬처럼 보인다) */
function withAnim(m) {
  const look = getLook(m.id);
  if (look && look.formUrl) return { ...m, art: look.formUrl, anim: null }; // 🟢 지가르데 모습 그림 (v359)
  if (look && look.shiny) return { ...m, art: look.shinyUrl || m.art, anim: null };
  return { ...m, anim: animUrl(m.id) };
}

/**
 * 단어 이어 주기 열기. 끝나면 보상을 주고 이번 묶음을 "썼다"고 표시한 뒤 원래 하려던 이동을 이어감.
 * 표시를 해야 다음 판이 **새 단어 20개**를 다시 기다린다 (안 하면 매 문장마다 열린다).
 */
function startMatch(continueFn) {
  const round = state.matchPending;
  state.matchPending = null;
  if (!round) { if (continueFn) continueFn(); return; }
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  const spot = rememberSpot();
  setMatchOpen(true);
  // 그새 그림을 받았을 수도 있으니 지금 값으로 다시 채운다.
  // ★ 🌈 이로치는 anim(도트 GIF)이 일반 색이라 **정지 그림**을 유지해야 한다 — 전에는 여기서 다시 덮어썼다 (Codex 9차 #7)
  const mons = (round.mons || stageMons()).map(withAnim);
  const token = openMatch({
    items: round.items,
    mons,
    // 보상을 게임 화면에서 바로 보여 준다 (아이가 "경험치 얘기가 없다"고 했다)
    reward: XP.match.map((xp, i) => ({ xp, coin: COIN.match[i] })),
    onDone: (result) => {
      setMatchOpen(false);
      state.matchCooldown = MATCH_COOLDOWN; // 끝나면 한동안 안 나온다
      // 묶음을 실제로 선점한 창만 보상을 준다 (두 창을 같이 열어도 한 번만)
      markVocabMatched(round.consumed)
        .then((n) => {
          refreshVocabViews();
          if (!n) return; // 다른 창이 먼저 끝낸 판
          track.markMatch(MATCH_MAX_PER_DAY);
          grantMatchReward(result.wrong);
        })
        .catch(() => { grantMatchReward(result.wrong); }); // 저장이 막혀도 아이 잘못은 아니다
      if (continueFn) continueFn(); else restoreSpot(spot);
    },
  });
  // 늦게 도착한 그림은 **무대만** 다시 그린다 (게임 진행은 건드리지 않는다)
  ensureAnims(mons.map((m) => m.id))
    .then(() => refreshStage(mons.map(withAnim), token))
    .catch(() => {});
}

/** 🔤 보상 지급 + 알림 (awardXp는 객체를 돌려준다 — .gained를 써야 숫자가 나온다) */
function grantMatchReward(wrong) {
  const xp = awardXp(matchXp(wrong)).gained;
  const coin = awardCoins(matchCoins(wrong));
  showPlayerMessage(`🔤 단어를 다 이었어요! ⚡+${xp} 💰+${coin}`, 3500);
}

function setMatchOpen(on) {
  state.matchOpen = on;
  const view = $('view-player');
  if (view) view.inert = on;
}

// ───────────────────── 📝 문법 쪽지 (v349) ─────────────────────

/**
 * 📝 그날 끝낸 문장이 8개 → 첫 쪽지, 그 뒤 15문장마다 · 하루 3장 (grammar.noteDue) — 다음 문장으로 넘어갈 때 열린다.
 * ★ 아버님 2026-10-27 "문법 문제를 만들자는 건 과목을 새롭게 만들자는 게 아니었다 — 기존 영어 과목 중간중간에" →
 *   🔁 복습·🔤 단어 이어 주기와 같은 자리 · 한 번에 하나만. 다른 것이 걸려 있으면 비켜 준다 — 조건이 "몇 문장 이상"이라 다음 문장에서 다시 걸린다.
 */
function maybeGrammar(todayDone) {
  if (state.parentMode || settings.grammarNote === false) return;
  if (state.grammarPending || state.grammarOpen) return;
  if (state.battlePending || state.rocketPending || state.essayPending || state.matchPending) return;
  // 🔤 철자 쪽지 (v356) — 그날 첫 쪽지 자리(8문장)를 쓴다 · 오늘 끝냈으면 📝 문법 쪽지는 한 자리(15문장) 뒤로 (spell.grammarCount)
  const now = Date.now();
  const days = spellDayMap();
  const spell = spellSlot(todayDone, spellReady(spellRowsNow(), spellMap(), days, now, spellSeenMap()), GRAMMAR_NOTE.first);
  if (!spell && !noteDue(grammarCount(todayDone, !!wordsToday(days, now), GRAMMAR_NOTE.every), track.todayGrammarNotes())) return;
  state.spellPending = spell;
  state.grammarPending = true;
  loadGrammar().catch(() => {}); // 원고를 미리 받아 둔다 (열 때도 못 받았으면 그냥 이어 간다)
  syncVideoQs().catch(() => {}); // 🎬 영상 문장 문제 원고도 (📤 열쇠가 있을 때 · 10분에 한 번까지 — v350)
}

/**
 * 📝 쪽지 열기 — 원고를 받고 낼 쪽지를 고른다(못 받았거나 낼 단원이 없으면 바로 이어 감) · [계속하기 ▶]를 누르면 원래 하려던 이동을 이어감.
 * 받는 사이에도 grammarOpen — 다른 이동·단축키가 끼지 않게 (🚀 로켓단을 준비할 때와 같다)
 */
function startGrammar(continueFn) {
  if (state.spellPending) { startSpell(continueFn); return; } // 🔤 이 자리는 철자 쪽지 (v356)
  state.grammarPending = false;
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  const spot = rememberSpot();
  const myItem = state.item;
  const go = () => { if (continueFn) continueFn(); else restoreSpot(spot); };
  setGrammarOpen(true);
  loadGrammar().then(async (ok) => {
    if (!state.open || state.item !== myItem || !state.grammarOpen) return; // 그 사이 영상을 닫았다 (closeMedia가 정리했다)
    const src = ok ? await grammarVideoSources(myItem) : null; // 🎬 진우가 끝낸 문장 (받아 둔 원고가 없으면 기록을 안 읽는다 — v350)
    if (!state.open || state.item !== myItem || !state.grammarOpen) return; // 기록을 읽는 사이 영상을 닫았다
    const note = ok ? prepareNote(Date.now(), src) : null;
    const opened = !!note && openGrammarNote(note, {
      onReward: grantGrammarReward,
      onListen: listenGrammarCue,
      onDone: () => { stopGrammarCue(); setGrammarOpen(false); go(); },
    });
    if (!opened) { setGrammarOpen(false); go(); }
  }).catch(() => { closeGrammarNote(); stopGrammarCue(); setGrammarOpen(false); go(); }); // 그리다 깨져도 반쯤 열린 창을 남기지 않는다 (🔍 Codex 153차 #3)
}

/**
 * 🔤 철자 쪽지 열기 (v356) — 📝 쪽지와 같은 자리·같은 깃발(grammarOpen) · 낼 낱말이 없으면 바로 이어 감 ·
 * 💰10은 쪽지를 끝낼 때 진도와 한 트랜잭션(xp.spellFinish) — 여기서는 칩만 바꾼다 · [계속하기 ▶]를 누르면 원래 하려던 이동을 이어감
 */
function startSpell(continueFn) {
  state.grammarPending = false;
  state.spellPending = false;
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  const spot = rememberSpot();
  const go = () => { if (continueFn) continueFn(); else restoreSpot(spot); };
  setGrammarOpen(true);
  let opened = false;
  try {
    const { rows, words } = spellWordsNow();
    opened = openSpellNote(words, rows, {
      onCoins: () => { updateLevelChip(); pulseChip('coin-chip'); },
      onDone: () => { setGrammarOpen(false); go(); },
    });
  } catch { closeSpellNote(); opened = false; } // 그리다 깨져도 반쯤 열린 창을 남기지 않는다
  if (!opened) { setGrammarOpen(false); go(); }
}

/**
 * 🎬 진우가 끝낸 문장 (v350) — 📝 쪽지에 끼울 영상 문장 문제를 고를 때 · 받아 둔 원고가 없으면 기록을 읽지 않는다(null) ·
 * now = 이 영상에서 오늘 끝낸 문장(최근 것부터 · 🔊 그 장면) · before = 이 기기에 남은 끝낸 문장 전부(영상 이름 · 마지막에 말한 때 · 이 영상이면 cue) ·
 * 기록을 못 읽으면 before 없이 (쪽지는 그대로 열린다)
 */
async function grammarVideoSources(item) {
  if (!item || !videoList().length) return null;
  const cueOf = new Map(state.cues.map((c) => [sentenceKey(item.id, c.start), c]));
  const now = track.todayDoneKeys().reverse().filter((k) => cueOf.has(k)).map((k) => ({ en: cueOf.get(k).en, title: item.title, cue: cueOf.get(k) }));
  let before = [];
  try {
    const [recs, items] = await Promise.all([getAllSentenceStats(), listItems()]);
    const title = new Map((items || []).filter((it) => it && it.id).map((it) => [it.id, it.title]));
    before = (recs || []).filter((r) => r && r.done && title.has(r.itemId))
      .map((r) => {
        // 열쇠에 영상 id가 들어 있어 지금 영상 문장만 cue가 있다 · 자막을 바꿔 같은 때의 글이 달라졌으면 🔊 없이 (🔍 Codex 154차 — 다른 장면을 틀지 않게)
        const c = cueOf.get(r.key);
        return { en: r.en, title: title.get(r.itemId), at: Number(r.lastAt) || 0, cue: c && normSay(c.en) === normSay(r.en) ? c : null };
      });
  } catch { before = []; }
  return { now, before };
}

/**
 * 🎬 「🔊 그 장면 다시 듣기」 (v350) — 🧩 퍼즐 🔊와 같은 길: 그 구간만 틀고 끝에서 멈춘다 ·
 * puzzleCue를 잡아 두어 onTick·seeked가 지금 문장을 그 장면으로 옮기지 않게 한다 — 쪽지를 닫을 때 stopGrammarCue가 놓는다
 */
function listenGrammarCue(cue) {
  if (!state.open || !state.grammarOpen || !cue || !state.cues.includes(cue)) return;
  state.puzzleCue = cue;
  playPuzzleSentence(cue, null);
}
/** 🎬 쪽지를 닫을 때 — 듣던 장면을 멈추고 잡아 둔 문장을 놓는다 (그다음 go가 제자리·다음 문장으로) */
function stopGrammarCue() {
  if (!state.puzzleCue) return;
  state.puzzleCue = null;
  state.puzzlePlaying = false;
  state.puzzleOnEnd = null;
  if (!video.paused) video.pause();
}

/**
 * 📝 ⚡💰 — 🔤 단어 이어 주기와 같은 계단(틀림 0 / 1~2 / 3 이상) · 오늘 몫(3장)을 선점한 쪽지만 (두 창이 같이 끝내도 넘지 않는다) ·
 * 받은 { xp, coin }을 돌려준다(쪽지 끝 화면에 한 줄) · 몫이 없으면 null
 */
async function grantGrammarReward(wrong) {
  if (!await track.markGrammarNote(GRAMMAR_NOTE.max)) return null;
  const xp = awardXp(matchXp(wrong)).gained;
  const coin = awardCoins(matchCoins(wrong));
  return { xp, coin };
}

function setGrammarOpen(on) {
  state.grammarOpen = on;
  const view = $('view-player');
  if (view) view.inert = on;
}

// ───────────────────── 📝 영어 영상 시험 (v430) ─────────────────────

/**
 * 📝 영상 시험 창 (영어 목록 「📝 시험」 → openPlayer(id, { test: true }) → 메타데이터 뒤) — 창은 플레이어 위를 다 덮는다(영상 그림이 안 보인다 —
 * 쿵푸팬더 4·수퍼 소닉 3은 화면에 한글이 박혀 있다) · 그동안 영상은 멈추고 플레이어는 inert(자막·단어 패널·단추가 시험 뒤로 새지 않게 — 📝 쪽지와 같다) ·
 * 아이가 「닫기」로 닫으면 보던 자리로 · 영상을 닫으면 closeMedia가 접는다(판 도중이면 결과 없음)
 */
function startTestNow() {
  if (!state.open || !state.item || state.testOpen) return;
  // 👀 그냥 보기(부모 모드)는 기록·보상이 없는 모드 — 시험은 진우 기록(넘은 단계·처음 넘을 때 💰·🎯)이라 쉰다 (🔍 v430 검토 · Codex 235차 #2)
  if (state.parentMode) { showPlayerMessage('👀 그냥 보기 중에는 시험이 쉬어요 — ⚙에서 그냥 보기를 끄면 볼 수 있어요', 4000); return; }
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  const spot = rememberSpot();
  const myItem = state.item;
  setTestOpen(true);
  let opened = false;
  try {
    opened = openEnTest(myItem.title, {
      listen: listenTestScene,
      onCoins: () => { updateLevelChip(); pulseChip('coin-chip'); },
      // 잡기(다시 잡은 XP·레벨 · 첫 파트너 · 잡기 창 🛒 볼)로 바뀐 칩도 — 같은 문장이면 restoreSpot이 goTo를 안 해 칩이 안 바뀐다 (퍼즐 잡기 onDone과 같다)
      onClose: () => { stopGrammarCue(); setTestOpen(false); updateLevelChip(); updatePartnerChip(); if (state.item === myItem) restoreSpot(spot); },
    });
  } catch { closeEnTest(); opened = false; } // 그리다 깨져도 반쯤 열린 창을 남기지 않는다
  if (!opened) {
    stopGrammarCue();
    setTestOpen(false);
    showPlayerMessage('📝 이 영상 시험은 지금 열 수 없어요 — 영상 목록에서 다시 눌러 주세요', 4000);
  }
}

function setTestOpen(on) {
  state.testOpen = !!on;
  const view = $('view-player');
  if (view) view.inert = !!on;
}

/**
 * 📝 🔊 듣기 문제의 그 장면 — 🧩 퍼즐 🔊와 같은 길(그 구간만 틀고 끝에서 멈춘다 · puzzleCue를 잡아 두어 지금 문장이 그 장면으로 옮겨 가지 않게 —
 * 창을 닫을 때 stopGrammarCue가 놓는다) · 소리만(그림은 시험 창이 덮는다) → 틀었나
 */
function listenTestScene(q) {
  if (!state.open || !state.testOpen) return false;
  const cue = testCueOf(q);
  if (!cue) return false;
  state.puzzleCue = cue;
  playPuzzleSentence(cue, null);
  return true;
}

/**
 * 원고 문제 → 틀 장면 — 원고 대사(say)와 같은 문장(normSay · 같은 글이 여럿이면 원고 시각에 가까운 것) ·
 * 없으면(⚙ 문장 합치기를 껐거나 자막 판이 달라 글이 다르면) 원고 시각 at~end를 그대로 (영상 길이 안일 때만) · 못 찾으면 null
 */
function testCueOf(q) {
  if (!q || typeof q !== 'object') return null;
  const want = normSay(q.say);
  const at = Number(q.at);
  let best = null;
  if (want) {
    for (const c of state.cues) {
      if (normSay(c.en) !== want) continue;
      if (!best || (Number.isFinite(at) && Math.abs(c.start - at) < Math.abs(best.start - at))) best = c;
    }
  }
  if (best) return best;
  const end = Number(q.end);
  if (!(Number.isFinite(at) && Number.isFinite(end) && at >= 0 && end > at)) return null;
  if (Number.isFinite(video.duration) && video.duration > 0 && at >= video.duration) return null;
  return { start: at, end, en: String(q.say || ''), ko: '', index: -1 };
}

/**
 * 🍄 다이버섯 하나 — 🔁 복습 완주 · ⚔️ 배틀 승리 · 🏁 여행 도착에서만 (하루 2개까지).
 * 돈으로 못 사는 것이라야 🍲 다이스프(거다이맥스)가 "모아서 얻는 것"이 된다.
 */
async function dropMushroom(why) {
  if (state.parentMode) return;
  // 하루 몫은 트랜잭션 안에서 선점 — 두 창이 같이 열려도 상한을 넘지 않는다
  if (!await track.markMushroom(MUSHROOM_PER_DAY)) return;
  const have = gainMushroom(1);
  track.flush();
  showPlayerMessage(`🍄 다이버섯을 얻었어요! (${have}/${SOUP_MUSHROOMS}) — ${why}`, 4000);
}

/** 회차 완주 보상: ⚡·💰 + (하루 첫 완주만) 🌟 황금 볼·❤️ 회복 */
async function grantReviewRound() {
  if (!(state.reviewN > 0)) return { quietOnly: true }; // 🗣 따라 해 보는 줄만 있었다 — 일정만 넘기고 완주·🌟·🔶·🍄 없음 (🔍 Codex 98차 ②, 끝 화면이 까닭을 말한다)
  track.markReviewRound();
  // 🌟 황금 볼은 하루 1개 — 트랜잭션 안에서 선점한 창만 받는다 (두 창을 열어도 2개가 안 나옴)
  const golden = await track.markReviewGolden();
  const reward = roundReward(!golden);
  awardXp(reward.xp);
  awardCoins(reward.coin);
  if (reward.golden) addItem(GOLDEN.id, reward.golden);
  // 🔶 영어스톤 — "제대로 배웠나": 회차의 문장·단어·받아쓰기를 **거의 다 통과**(문항이 셋 이상이면 하나까지, v263) 1 + ✍️🔤 받아쓰기·단어를 다 맞힘 +1 (review.reviewStones).
  //   회차마다 한 번·하루 2회차까지 트랜잭션 선점 (두 창이 같은 회차를 끝내도 한쪽만, Codex 6차 #6)
  const roundKey = state.reviewKey || ''; // await 전에 잡아 둔다 — 그 사이 다른 회차가 시작될 수 있다
  const st = reviewStones({ fails: state.reviewFails || 0, n: state.reviewN || 0, dw: state.reviewDw || 0, dwFails: state.reviewDwFails || 0 });
  const want = st.all + st.dw;
  const won = want > 0 && await track.claimReviewStone(roundKey);
  reward.stone = won ? want : 0;
  reward.stoneAll = won ? st.all : 0;
  reward.stoneNear = won && st.all > 0 && (state.reviewFails || 0) > 0; // 💪 하나 빼고 다 통과 — 끝 화면이 까닭을 그렇게 말한다
  reward.stoneDw = won ? st.dw : 0;
  reward.stoneCapped = want > 0 && !won; // 받을 만했는데 오늘 몫(하루 2회차)을 다 받았다 — 끝 화면이 말해 준다
  if (reward.stone) addItem(STONE_ENGLISH.id, reward.stone);
  if (reward.hp) hpHeal(reward.hp);
  dropMushroom('복습을 끝까지 했어요'); // 🍄 거다이맥스 재료
  track.flush();
  return reward;
}

/**
 * 🔶 영어스톤 "같은 회차는 한 번"의 열쇠 — 차례인 문항만(종류:열쇠, 정렬).
 * 💖 덤은 빼고, 받아쓰기·따라 말하기는 같은 문장으로 센다 — 덤이 끼거나 덤이 받아쓰기 자리를 가져가도 열쇠가 그대로 (Codex 20차 #5).
 */
function reviewKeyOf(items) {
  return JSON.stringify((items || [])
    .filter((it) => it && !it.extra)
    .map((it) => `${it.type === 'word' ? 'word' : 'sentence'}:${(it.rec && it.rec.key) || (it.cue && it.cue.en) || it.word || ''}`)
    .sort());
}

/**
 * 💖 덤으로 나온 내 문장을 끝냈을 때 — 연습: 복습 일정(track.review)·회차 길이를 안 건드리고 오늘 날짜만 적는다.
 * 🔶 영어스톤의 "전부 통과"에도 안 센다 (아이가 어려운 문장을 골라도 회차 보상을 잃지 않게). 맞히면 문장 하나 값 ⚡💰.
 */
function favExtraDone(cue, passed, practice) {
  if (practice) return null;
  track.favPractice(cue);
  // ⚡💰는 오늘 이 문장으로 처음 받는 창만 — 두 창을 열면 같은 덤이 두 번 나올 수 있다 (Codex 20차 #4)
  if (passed) track.claimFavExtra(cue).then((won) => { if (won) { awardXp(REVIEW_REWARD.xp); awardCoins(REVIEW_REWARD.coin); } }).catch(() => {});
  return null;
}

/** 복습 회차 열기 (practice면 기록·보상 없음). after를 주면 끝난 뒤 제자리 대신 그걸 부른다 (학습 중 제안) */
function startReview(items, practice, after) {
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  state.reviewFails = 0; // 🔶 이 회차에서 못 넘긴 문항 수 — 0이어야(문항이 셋 이상이면 하나까지, v263) 영어스톤
  // 🔶 💖 덤을 뺀 문항 수 (v263) · 확인하지 않는 줄(이름 외침·미니언즈어 — 말하지 않고 넘어간다)도 뺀다 (🔍 Codex 98차 ② — 그런 줄만 있는 회차는 완주 보상이 없다)
  state.reviewN = (items || []).filter((x) => x && !x.extra && !(x.type === 'sentence' && !speakableCue(x.cue))).length;
  state.reviewDw = 0; state.reviewDwFails = 0; // 🔶 +1 — 받아쓰기·단어 문항 수와 그중 못 넘긴 수 (💖 덤 빼고)
  state.reviewKey = reviewKeyOf(items); // 회차의 정체 — 같은 묶음은 스톤 한 번 (Codex 8차 #9)
  const p = practice ? null : partnerInfo();
  const summary = reviewSummary(track.statsList(), track.todayKey());
  const spot = rememberSpot(); // 복습은 다른 문장을 들려주므로 끝나고 제자리로
  setReviewOpen(true);
  state.practiceOpen = !!practice;
  openReview({
    items,
    practice,
    reward: roundReward(track.reviewGoldenTaken()),
    stoneLeft: practice ? null : track.reviewStoneRoundsLeft(), // 🔶 시작 화면 안내 — 오늘 다 받았으면 그렇게
    partner: p ? { url: p.url, ko: p.ko, look: getLook(p.id) } : null,
    waiting: practice ? 0 : summary.waiting,
    setFigure,
    sfx,
    unlock,
    speak: speakSentence,
    onSentence: (cue, passed, item) => {
      const said = speakableCue((item && item.cue) || cue); // 확인하는 줄인가 — 문항의 cue로 (review.js가 넘기는 cue와 같다)
      // 💖 덤도 확인하지 않는 줄은 들은 것으로만 — ⚡💰 없음 (🔍 Codex 98차 ③)
      if (item && item.extra) return favExtraDone(cue, passed && said, practice);
      if (!passed) state.reviewFails = (state.reviewFails || 0) + 1;
      if (practice) return null;
      const info = track.review(cue, passed);
      // 🎤 복습에서 따라 말하기를 통과하면 말해 본 문장 — 전에 ⏭로 넘긴 문장도 🏁 칸이 찬다 (Codex 65차 #2, 받아쓰기는 아님)
      if (passed) track.said(cue);
      // ⚡💰는 확인한 줄만 — 확인하지 않는 줄(감탄사·영어가 아닌 대사)은 듣고 따라 해 본 것으로 일정만 넘긴다 (v292, 본 학습과 같은 규칙)
      if (passed && said) { awardXp(REVIEW_REWARD.xp); awardCoins(REVIEW_REWARD.coin); }
      return info;
    },
    // ✍️ 받아쓰기: 그 문장만 들려준다. state.puzzleCue가 있어야 onTick이 문장 끝에서 멈춘다
    onPlay: (cue) => {
      if (!cue) return;
      state.puzzleCue = cue;
      playPuzzleSentence(cue, () => {});
    },
    onDictation: (item, passed) => {
      stopGrammarCue(); // 듣던 문장을 멈춘다 — 안 그러면 다음 문제까지 소리가 이어진다 (v394 · 덤 문장·연습 판도)
      if (item && item.extra) return favExtraDone(item.cue, passed, practice);
      if (!passed) state.reviewFails = (state.reviewFails || 0) + 1;
      state.reviewDw = (state.reviewDw || 0) + 1;
      if (!passed) state.reviewDwFails = (state.reviewDwFails || 0) + 1;
      if (practice) return null;
      const info = track.review(item.cue, passed); // 받아쓰기도 문장 복습이므로 같은 라이트너 규칙
      if (passed) { awardXp(REVIEW_REWARD.xp); awardCoins(REVIEW_REWARD.coin); }
      return info;
    },
    onWord: (item, passed) => {
      if (!passed) state.reviewFails = (state.reviewFails || 0) + 1;
      state.reviewDw = (state.reviewDw || 0) + 1;
      if (!passed) state.reviewDwFails = (state.reviewDwFails || 0) + 1;
      if (practice) return null;
      const today = track.todayKey();
      const rec = item.rec;
      // 횟수·다음 날짜는 **저장 시점의 최신 기록**으로 계산한다 (Codex #6).
      // 화면에는 지금 아는 값으로 단계를 먼저 보여주고, 저장 결과가 오면 메모리를 맞춘다.
      const shown = reviewSchedule(rec.box || 0, passed, today);
      updateVocabReview(rec.word, (cur) => {
        const next = reviewSchedule(cur.box || 0, passed, today);
        return {
          box: next.box, dueAt: next.dueAt,
          quizzes: (cur.quizzes || 0) + 1,
          quizPass: (cur.quizPass || 0) + (passed ? 1 : 0),
        };
      }).then((saved) => {
        if (!saved) return;
        Object.assign(rec, { box: saved.box, dueAt: saved.dueAt, quizzes: saved.quizzes, quizPass: saved.quizPass });
      }).catch(() => {});
      track.reviewWord();
      if (passed) { awardXp(REVIEW_REWARD.xp); awardCoins(REVIEW_REWARD.coin); }
      return { box: shown.box, graduated: shown.box >= REVIEW_GRADUATED };
    },
    onFinished: () => (practice ? null : grantReviewRound()),
    onDoneShown: (host) => { addCell(host, 'english', { live: () => !host.hidden }); }, // 🟢 숨은 지가르데 셀 (v352)
    onDone: (s) => {
      setReviewOpen(false);
      state.practiceOpen = false;
      state.puzzleCue = null; state.puzzlePlaying = false; state.puzzleOnEnd = null;
      if (after) after(); else restoreSpot(spot);
      if (!practice && !s.started && !s.done) track.markReviewSkip(); // 시작도 안 하고 닫음
      if (!practice && s.started) track.markReviewStart(); // 📤 「복습 시작」 (v472 — 단추·목록·홈 어느 길이든)
      if (!practice) track.flush();
      if (!practice) { updateSaidCounter(); maybeVideoStone(); } // 🎤 복습에서 말한 문장이 늘었을 수 있다 (Codex 65차 #2)
      updateReviewChip(); // 🔁 남은 복습이 없으면 단추를 거둔다 (v472)
    },
  });
}

/**
 * 🔁 복습을 지금 연다.
 *  - real=false — ⚙ "지금 복습 해보기": 때가 안 됐어도 최근에 한 문장으로 **연습** (기록·보상 없음)
 *  - real=true  — 🔁 오늘의 복습으로 이 영상을 열었을 때: 오늘 차례인 문장으로 **진짜** 회차.
 *    아이가 직접 고른 것이므로 30% 확률·하루 거절 횟수를 묻지 않는다.
 */
function startReviewNow(real = false) {
  if (state.reviewOpen) return;
  if (!state.open || !state.cues.length) return;
  refreshVocabViews().then(() => {
    if (!(state.open && !state.reviewOpen)) return;
    if (!real) { openPracticeReview(); return; }
    const items = reviewItems();
    if (items.length) startReview(items, false);
    else showPlayerMessage('🔁 오늘 이 영상에서 복습할 문장은 다 끝냈어요 — 새 문장을 배우면 내일 또 나와요', 4500);
  });
}

function openPracticeReview() {
  const per = settings.reviewCount || REVIEW_COUNT;
  // 쓸 수 있는 단어 문항을 먼저 만들고, 그 수만큼만 문장 자리를 줄인다 (Codex #8)
  const w = pickWordReviews(state.vocabViews, track.todayKey(), MAX_WORD_ITEMS)
    .map((rec) => ({ type: 'word', rec, word: rec.word, meaning: rec.meaning, choices: quizChoices(rec, state.vocabViews) }))
    .filter((it) => it.choices.length >= 2);
  const items = track.statsList()
    .filter((r) => r.done && cueForStart(r.start) && speakableCue(cueForStart(r.start))) // 자막에 없는 기록을 먼저 제외 (Codex #7) · 확인하지 않는 줄도 (v292)
    .sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0))
    .slice(0, Math.max(1, per - w.length))
    .map((rec) => ({ type: 'sentence', rec, cue: cueForStart(rec.start) }));
  items.push(...w);
  if (!items.length) { showPlayerMessage('🔁 아직 복습할 문장이 없어요 — 문장을 몇 개 끝내면 생겨요', 4000); return; }
  startReview(items, true);
}

/**
 * 지금 보고 있던 자리를 기억한다 — 퍼즐·복습·배틀은 다른 문장을 들려주므로 영상 위치가 바뀐다.
 * 끝나고 제자리로 돌려놓지 않으면, 아이가 배틀에 나왔던 문장 위치에서 학습을 이어가게 된다.
 */
function rememberSpot() {
  // 📍 열 때 옮기기가 아직 안 닿았으면(fixOpenSeek) 지금 시각 대신 가려던 시각 — 남은 틀린 시각(처음 근처)으로 돌아가 첫 문장을 저장했다 (v474 · Codex 333 P2)
  const o = state.openSeek;
  const pending = !!(o && o.idx === state.idx);
  return { itemId: state.item ? state.item.id : null, idx: state.idx, time: pending ? o.t : video.currentTime, openSeek: pending };
}

/** 기억해 둔 자리로 되돌림 (그 사이 콘텐츠가 바뀌었으면 아무것도 안 함) */
function restoreSpot(spot) {
  if (!spot || !state.open || !state.item || state.item.id !== spot.itemId) return;
  if (!state.cues[spot.idx]) return;
  state.wordPlayUntil = 0;
  if (state.idx !== spot.idx) {
    goTo(spot.idx, { play: false });
    if (spot.openSeek && state.idx === spot.idx) state.openSeek = { idx: spot.idx, t: state.cues[spot.idx].start, tries: 0 }; // 📍 그 옮기기도 닿았나 본다 (v474)
    return;
  }
  if (!video.paused) video.pause();
  if (!Number.isFinite(spot.time)) return;
  if (spot.openSeek) state.openSeek = { idx: spot.idx, t: spot.time, tries: 0 }; // 📍 열 때 옮기기가 덜 된 자리로 돌아간다 — 닿았나 다시 본다 (v474 · Codex 333 P2)
  video.currentTime = spot.time;
}

/** ⚙ 연습에 나올 포켓몬 — 🎁 선물로만 오는 포켓몬은 가진 것만 (생일·명예의 전당 깜짝 선물이 이름째 미리 나오지 않게 · v490) */
function practiceCharacters() {
  return unlockedCharacters().filter((c) => !isGiftMon(c.id) || haveCount(c.id) > 0);
}

/** ⚙ 배틀 연습: 아무 상대와 결과 반영 없이 (파트너도 내보낼 수 있음) */
function startBattlePractice() {
  if (state.battleOpen) return; // 진행 중인 배틀을 연습으로 덮어쓰지 않음 (Codex #6)
  if (!state.characters.length) { showPlayerMessage('🎮 먼저 설정에서 포켓몬 캐릭터를 받아 주세요', 4000); return; }
  if (!state.open || state.idx < 0) { showPlayerMessage('▶ 문장을 하나 연 뒤에 해 보세요 (따라 말할 문장이 필요해요)', 4000); return; }
  const mine = myBattleMons(true);
  if (!mine.length) { showPlayerMessage('🎯 먼저 포켓몬을 한 마리 잡아야 배틀을 해요', 4000); return; }
  const opponent = pickBattleOpponent() || pickCharacters(practiceCharacters(), 1)[0];
  if (!opponent) return;
  if (!video.paused) video.pause();
  cancelShadowWait();
  setBattleOpen(true);
  state.practiceOpen = true;
  const spot = rememberSpot();
  openBattle({
    opponent, mine, potions: potionList, usePotion: () => true, palCount, usePal: () => true, nextCue: battleCue, speak: speakSentence, practice: true,
    slapCount: () => 1, useSlap: () => true, // ✋ 연습은 안 가지고 있어도 한 번 나온다 — 어떤 것인지 볼 수 있게 (v495)
    onDone: () => { setBattleOpen(false); state.practiceOpen = false; state.puzzleCue = null; state.puzzlePlaying = false; state.puzzleOnEnd = null; restoreSpot(spot); },
  });
}

/** ⚙ 잡기 연습: 아무 캐릭터 4마리로 연출만 (기록 안 함) */
function startCatchPractice() {
  if (!state.characters.length) { showPlayerMessage('🎮 먼저 설정에서 포켓몬 캐릭터를 받아 주세요', 4000); return; }
  if (!video.paused) video.pause();
  cancelShadowWait();
  state.catchOpen = true;
  state.practiceOpen = true;
  openCatch({
    candidates: pickCharacters(practiceCharacters(), 4), levelInfo: getLevelInfo(), practice: true,
    ballCounts: inventory(),
    attempt: (id, opts) => previewAttempt(id, Math.random, opts),
    onDone: () => { state.catchOpen = false; state.practiceOpen = false; },
  });
}

/** ⚙ "지금 퍼즐 해보기": 현재 문장(안 되면 바로 앞 문장들 중)으로 바로 퍼즐. 기록하지 않고 모아둔 문장도 그대로 둠 */
function startPuzzleNow() {
  if (!state.open || state.idx < 0) return;
  const cue = pickPuzzle([state.cues[state.idx]]) || pickPuzzle(state.cues.slice(Math.max(0, state.idx - 10), state.idx));
  if (!cue) { showPlayerMessage(`🧩 이 근처에는 퍼즐로 낼 문장(${PUZZLE_MIN_WORDS}~${PUZZLE_MAX_WORDS}단어)이 없어요`, 4000); return; }
  state.practiceOpen = true;
  const spot = rememberSpot();
  showPuzzle(cue, () => { state.practiceOpen = false; restoreSpot(spot); });
}

/** 퍼즐 화면 열기 (재생 멈춤·따라 말하기 취소). 끝나면 onDone(result) · opts.favorite = 잡기가 걸린 퍼즐 — 🐸 단골이 비율만큼 꼭 나온다 (v274) */
function showPuzzle(cue, onDone, opts) {
  cancelShadowWait();
  hidePlayerMessage();
  if (!video.paused) video.pause();
  state.puzzleCue = cue;
  state.puzzlePlaying = false;
  // 영어 것 + 이미 잡은 수학 포켓몬. 🌌 울트라비스트는 🕳 울트라홀이 열리기 전엔 퍼즐에도 안 나온다
  // (이미 잡은 것은 어디든 놀러 온다 — 잡았다는 건 홀이 열렸었다는 뜻이다)
  const characters = forPuzzle(unlockedCharacters(), (id) => caughtCount(id) > 0)
    .filter((c) => holeOpen || !isUltraBeast(c.id) || caughtCount(c.id) > 0);
  openPuzzle(cue, {
    characters,
    must: opts && opts.favorite ? favoriteFor(characters) : null, // 🐸 개굴닌자 3번에 1번꼴 (⚙ 지금 퍼즐 해보기는 잡기가 없어 안 건다)
    onPlay: (onEnd) => playPuzzleSentence(cue, onEnd),
    onClose: (result) => {
      state.puzzleCue = null;
      state.puzzlePlaying = false;
      state.puzzleOnEnd = null;
      if (!video.paused) video.pause();
      onDone(result);
    },
  });
}

// ───────────────────── 🎮 퍼즐 캐릭터 (⚙에서 한 번 받아 기기에 보관) ─────────────────────

function initCharacters() {
  loadCharacters().then((chars) => { state.characters = chars; updateCharStatus(); updatePartnerChip(); autoDownloadCharacters(); startCharacterTopUp(); }).catch(() => {});
  $('char-download').addEventListener('click', () => runCharacterDownload(true)); // 수동은 한 번에 전부
  // 인터넷이 다시 연결되면 부족한 캐릭터를 조용히 받아옴 (명단을 늘려도 부모가 신경 안 쓰게)
  window.addEventListener('online', autoDownloadCharacters);
  // 인터넷이 돌아오면 음성 인식을 바로 다시 시도 (끊긴 동안 소리 길이 판정으로 빠져 있었을 수 있음)
  window.addEventListener('online', () => { resetRecognition(); });
}

/** 인터넷이 되고 부족한 캐릭터가 있으면 자동으로 받기 (앱 시작·온라인 전환 때 한 번씩 시도) */
/** 자동 받기는 한 번에 이만큼만 (느린 와이파이에서 끊겨도 받은 만큼은 남는다) */
const AUTO_CHAR_BATCH = 8;
/** 부족하면 이 간격으로 계속 조금씩 받아옴 */
const AUTO_CHAR_EVERY_MS = 3 * 60 * 1000;

function autoDownloadCharacters() {
  if (state.charDownloading || navigator.onLine === false) return;
  if (state.characters.length >= ROSTER.length) return;
  runCharacterDownload(false, AUTO_CHAR_BATCH);
}

/** 앱이 열려 있는 동안 부족한 캐릭터를 조금씩 계속 받아온다 (한 번 실패하면 끝나지 않게) */
function startCharacterTopUp() {
  if (state.charTimer) return;
  state.charTimer = setInterval(() => {
    if (state.characters.length >= ROSTER.length) { clearInterval(state.charTimer); state.charTimer = null; return; }
    autoDownloadCharacters();
  }, AUTO_CHAR_EVERY_MS);
}

function updateCharStatus(text) {
  const el = $('char-status');
  if (text) { el.textContent = text; return; }
  const n = state.characters.length;
  el.textContent = n >= ROSTER.length ? `✅ ${n}마리 준비됨` : n > 0 ? `${n}/${ROSTER.length}마리 (인터넷이 되면 자동으로 받아요)` : `아직 없음 (0/${ROSTER.length}) — 인터넷이 되면 자동으로 받아요`;
  $('char-download').hidden = n >= ROSTER.length;
}

/** 캐릭터 받기 (manual: ⚙ 버튼으로 눌렀는지 — 실패 안내를 보여줄지 결정) */
async function runCharacterDownload(manual, limit) {
  if (state.charDownloading) return;
  state.charDownloading = true;
  const btn = $('char-download');
  btn.disabled = true;
  try {
    const r = await downloadCharacters((done, total, name) => updateCharStatus(`받는 중… ${done}/${total} ${name}`), limit);
    state.characters = await loadCharacters();
    updateCharStatus();
    if (r.fail) {
      if (manual) updateCharStatus(`${r.ok}마리 받음, ${r.fail}마리 실패 — 인터넷 연결을 확인하고 다시 눌러 주세요`);
      else updateCharStatus(`${state.characters.length}/${ROSTER.length}마리 — 인터넷이 되면 나머지를 자동으로 받아요`);
    } else if (r.ok - (r.quiet || 0) > 0 && state.open) { // quiet = 🎁 선물 포켓몬 — 미리 말하지 않는다 (v490)
      showPlayerMessage(`🎮 새 포켓몬 ${r.ok - (r.quiet || 0)}마리가 도착했어요!`, 4000);
    }
  } catch (e) {
    if (manual) updateCharStatus(`받지 못했어요 (${e.message || e}) — 인터넷 연결을 확인해 주세요`);
    else updateCharStatus(`${state.characters.length}/${ROSTER.length}마리 — 인터넷이 되면 나머지를 자동으로 받아요`);
  } finally {
    btn.disabled = false;
    state.charDownloading = false;
  }
}

/** 퍼즐의 🔊 다시 듣기: 그 문장 구간만 재생 (끝은 onTick에서 판정해 멈춤). onEnd는 끝났을 때 한 번 호출 */
function playPuzzleSentence(cue, onEnd) {
  state.puzzlePlaying = true;
  state.puzzleOnEnd = onEnd || null;
  video.currentTime = cue.start;
  safePlay();
}

/** 퍼즐 다시 듣기 구간 끝 (또는 영상 끝) */
function endPuzzlePlayback() {
  state.puzzlePlaying = false;
  const cb = state.puzzleOnEnd;
  state.puzzleOnEnd = null;
  if (cb) cb();
}

// ───────────────────── 학습 기록 표시 (⭐, 오늘의 목표) ─────────────────────

/** 문장을 영어 공개 상태로 끝까지 들음 → 기록 + 오늘의 목표 갱신 */
function markDone(cue) {
  if (state.parentMode) return; // 그냥 보기는 학습이 아님 → 기록·XP·코인·퍼즐 후보 전부 없음
  const before = track.todayDone();
  track.done(cue);
  // 🎤 말하기 확인을 안 하는 줄(영어가 아닌 대사·마이크를 못 씀·⚙ 말하기 확인 끔)은 말해 본 문장으로 (v253) — 하는 줄은 통과·3번 해 봄에서
  if (!speakNeeded(cue)) track.said(cue);
  updateSaidCounter();
  const after = track.todayDone();
  maybeVideoStone(); // 🏁 이 영상 문장의 90%를 따라 말해 보면 💰·🔶 영어스톤 (영상마다 한 번)
  if (after !== before) {
    ensureStreakDate(); // 자정을 넘겼으면 스트릭 상태를 오늘 기준으로
    awardXp(XP.done); // 오늘 처음 완료한 문장 → 경험치
    awardCoins(COIN.done);
    maybeBattle(after); // ⚔️ 아주 가끔 트레이너가 걸어옴 (다음 문장으로 넘어갈 때 열림)
    maybeRocketEn(after); // 🚀 문장을 연달아 끝내면 로켓단이 탐을 낸다 (다음 문장으로 넘어갈 때 열림)
    maybeFilm();        // 🎬 이 영상을 다 공부했으면 감상문 초대 (에세이보다 먼저 본다 — 함께 걸리지 않게, v485)
    maybeEssay();       // ✍️ 오늘 공부 시간을 채웠으면 에세이 (다음 문장으로 넘어갈 때 열림)
    maybeGrammar(after); // 📝 그날 8문장 → 첫 쪽지, 그 뒤 15문장마다 · 하루 3장 (다음 문장으로 넘어갈 때 열림, v349)
    // 🔁 복습은 저절로 걸지 않는다 — 윗줄 단추 (v472)
    maybeMatch();      // 🔤 새 단어가 20개 모였으면 단어 이어 주기 (맨 마지막 순서)
    // ⚡ 오늘 5문장을 채우면 영어 보너스 (영어를 이어 온 날일수록 큼 — 얼마는 그대로)
    //   v455부터 🔥 날 수는 과목을 합친 하나(fire.js)라 이 말에는 날 수를 쓰지 않는다(두 숫자가 어긋나 보이지 않게)
    if (!state.streakToday && after >= STREAK_MIN_DONE) {
      state.streakToday = true;
      const days = state.streakBase + 1;
      const bonus = streakBonus(days);
      awardXp(bonus);
      const sc = awardCoins(streakCoins(days));
      showPlayerMessage(`🎁 오늘 영어 보너스! ⚡+${bonus} 💰+${sc}`, 4500);
    }
    // 🔥 영어 20문장 = 오늘 불 켜기 (v455 — fire.FIRE_NEED.en와 같은 수) · 저장 전 문장 수로 바로 본다
    if (before < FIRE_EN && after >= FIRE_EN) import('./fireview.js').then((m) => m.fireKick()).catch(() => {});
    updateGoalChip();
    if (settings.dailyGoal > 0) {
      const left = settings.dailyGoal - after;
      if (left <= 0 && !track.goalRewarded()) grantGoalBonus(); // 목표 수치를 바꿔도 하루 한 번만
      else if (left === 3 && !track.goalRewarded()) showPlayerMessage(`3문장만 더 하면 목표 보너스 ⚡+${XP.goal} 💰+${COIN.goal}!`, 3500);
    }
  }
  // 🧩 퍼즐 후보로 모아둠 (같은 문장을 반복해도 한 번만)
  if (settings.puzzleEvery > 0 && !state.puzzlePool.some((c) => c.start === cue.start)) state.puzzlePool.push(cue);
  // 🏁 마지막 문장을 완료하면 여행 끝
  if (state.cues.length && cue === state.cues[state.cues.length - 1]) celebrateJourney(false);
}

/** 현재 문장 ⭐ 정복 표시 (목록) */
function markStar() {
  const cur = $('script-list').querySelector(`.script-item[data-idx="${state.idx}"]`);
  if (cur) cur.classList.add('star');
}

function updateGoalChip() {
  const chip = $('goal-chip');
  if (!chip) return;
  if (!settings.dailyGoal || state.parentMode) { chip.hidden = true; return; } // 부모 모드에서는 학습 칩 숨김 (안 쌓이니까)
  const n = track.todayDone();
  chip.hidden = false;
  // 🔥 날 수는 과목을 합친 하나(v455 · fireview) — 아직 못 셌으면 예전 영어 날 수
  const f = fireSnap && fireSnap.ready && fireSnap.day === track.todayKey() ? fireSnap : null;
  const days = f ? f.days : state.streakBase + (state.streakToday ? 1 : 0);
  const streak = days > 0 ? `${days}일 · ` : ' ';
  chip.textContent = n >= settings.dailyGoal ? `🎉${streak}${n}/${settings.dailyGoal}` : `🔥${streak}${n}/${settings.dailyGoal}`;
  chip.classList.toggle('reached', n >= settings.dailyGoal);
}

/** 🔥 과목을 합친 연속 학습(v455 · fire.FIRE_NEED.en) — 영어는 20문장이면 그날 불이 켜진다 */
const FIRE_EN = 20;
let fireSnap = null; // fireview.fireNow() — 목표 칩이 같은 숫자를 쓴다
let fireWatched = false;
/** 🔥가 바뀌면 목표 칩도 — 한 번만 듣는다(못 불러왔으면 다음에 다시) */
function watchFire() {
  if (fireWatched) return;
  fireWatched = true;
  import('./fireview.js').then((m) => {
    m.onFire((s) => { fireSnap = s; updateGoalChip(); });
    fireSnap = m.fireNow();
    m.fireKick();
  }).catch(() => { fireWatched = false; });
}

/** 🔥 어제까지의 연속 학습일을 기록에서 계산 (콘텐츠를 열 때, 그리고 날짜가 바뀌었을 때) */
function loadStreak() {
  watchFire();
  const today = track.todayKey();
  state.streakDate = today;
  state.streakToday = track.todayDone() >= STREAK_MIN_DONE;
  state.streakBase = 0;
  listDaily().then((list) => {
    if (state.streakDate !== today) return; // 그새 또 날짜가 바뀜
    state.streakBase = streakBefore(list, today);
    updateGoalChip();
    if (state.open) checkMissedDay(list, today);
  }).catch(() => {});
}

/** 플레이어를 켜둔 채 자정을 넘기면 스트릭 상태를 오늘 기준으로 다시 */
function ensureStreakDate() {
  if (state.streakDate !== track.todayKey()) loadStreak();
}

// ───────────────────── 단어 패널 ─────────────────────

function initVocabPanel() {
  const panel = $('vocab-panel');
  try { panel.open = localStorage.getItem('shincoach.vocabOpen') === '1'; } catch { /* 무시 */ }
  panel.addEventListener('toggle', () => {
    try { localStorage.setItem('shincoach.vocabOpen', panel.open ? '1' : '0'); } catch { /* 무시 */ }
    if (panel.open && state.vocabItems && !state.parentMode) track.vocab(state.cues[state.idx], state.vocabItems, true); // 직접 눌러 펼침
  });
  loadVocab().then((v) => { state.vocab = v; renderVocab(); });
}

/** 현재 문장의 모를 만한 단어·표현을 패널에 표시 (듣기 먼저 중에는 영어 공개 전까지 숨김) */
function renderVocab() {
  const panel = $('vocab-panel');
  const cue = state.cues[state.idx];
  if (!state.vocab || !cue || !state.enRevealed) { panel.hidden = true; return; }
  const items = state.vocab.lookup(cue.en);
  state.vocabItems = items;
  if (items.length === 0) { panel.hidden = true; return; }
  if (panel.open && state.vocabLoggedStart !== cue.start) { // 열린 채 보임 (문장당 1번만)
    if (!state.parentMode) track.vocab(cue, items, false);
    state.vocabLoggedStart = cue.start;
  }
  const list = $('vocab-list');
  list.innerHTML = '';
  for (const it of items) {
    // 🔊 문장 안에서 이 단어가 있는 자리를 찾으면 눌러서 그 부분만 다시 들을 수 있게
    const range = state.vocab.findRange ? state.vocab.findRange(cue.en, it.term, it.kind) : null;
    const el = document.createElement(range ? 'button' : 'span');
    if (range) el.type = 'button';
    el.className = `vocab-item ${it.kind}${range ? ' playable' : ''}`;
    const b = document.createElement('b');
    b.textContent = it.term;
    el.appendChild(b);
    el.appendChild(document.createTextNode(it.meaning));
    if (range) {
      el.title = '눌러서 이 단어만 다시 듣기';
      el.addEventListener('click', (e) => {
        e.stopPropagation(); // 패널 접기(details toggle)로 번지지 않게
        e.preventDefault();
        unlock();
        playVocabWord(cue, range);
      });
    }
    list.appendChild(el);
  }
  $('vocab-count').textContent = String(items.length);
  panel.hidden = false;
}

function onVisibilityChange() {
  if (state.open && !document.hidden) { ensureStreakDate(); updateGoalChip(); }
  // 🎬 내 영화관에서 고친 글을 읽던 중(영상 없이) — 화면이 꺼지면 듣기를 거둔다 (v485)
  if (!state.open && document.hidden && state.essayOpen && state.sentenceSpeakStop) { state.sentenceSpeakStop('hidden'); releaseMic(); }
  if (!state.open || !document.hidden) return;
  const wasShadowWaiting = !!state.shadowTimer || !!state.speakRun;
  track.flush();
  cancelShadowWait();
  if (state.sentenceSpeakStop) state.sentenceSpeakStop('hidden'); // ⚔️ 배틀 턴 중이면 그 턴을 무효로 (복귀하면 다시 고름)
  if (!video.paused) video.pause();
  if (wasShadowWaiting) showPlayerMessage('▶ 를 눌러 이어서 연습해요', 0);
  releaseMic(); // 백그라운드에서 마이크 표시등이 켜져 있지 않도록
  state.micPrepared = false;
  releaseWakeLock();
  scheduleSave(true);
}

// ───────────────────── 열기/닫기 ─────────────────────

/** 콘텐츠 열기. opts.startTime(초)을 주면 그 시각의 문장에서 시작 (학습 기록에서 이동) */
export async function openPlayer(id, opts = {}) {
  refreshHole(); // 🕳 그 사이 수학에서 여덟 배지를 모았을 수 있다 (한 번 열리면 계속 열려 있다)
  // 저장이 깨진 영상(자막 곁 파일 유실)은 읽는 것 자체가 실패한다 — 📊에서 문장을 탭해 들어올 수도 있으므로 여기서 막는다
  let item = null;
  try {
    item = await getItem(id);
  } catch (err) {
    console.warn('영상 정보를 읽지 못했어요:', id, err);
    alert('이 영상은 저장이 깨져서 열 수 없어요.\n🎬 목록에서 🗑로 지운 다음 다시 가져와 주세요.\n(공부한 기록·코인·포켓몬은 그대로 있어요)');
    return;
  }
  if (!item) return;
  const blob = await getVideoBlob(id).catch(() => null);
  if (!blob) { alert('영상 파일을 찾을 수 없어요.'); return; }
  state.videoBlob = blob; // 재생이 실패했을 때 "파일이 사라진 것"인지 확인하는 용도

  closeMedia();
  state.open = true;
  state.item = item;
  state.cues = buildCues(item);
  await track.open(item).catch((e) => console.warn('기록 로드 실패:', e));
  // ✍️ 이 영상에서 이미 에세이로 쓴 문장 — 한 번 나온 문장은 다시 안 낸다 (못 읽으면 빈 채로: essayAt만으로 거른다)
  state.essayUsed = new Set();
  listEssays().then((list) => {
    if (state.item !== item) return;
    for (const e of list) if (e && typeof e.id === 'string' && e.id.startsWith(`${item.id}|`)) state.essayUsed.add(e.id);
  }).catch(() => {});
  resetRecognition(); // 콘텐츠를 열 때마다 음성 인식을 다시 시도 (인터넷이 돌아왔을 수 있음)
  loadStreak();
  state.idx = -1;
  state.openSeek = null; // 📍 앞 영상에서 열 때 옮긴 자리는 버린다 (v474)
  state.repeatCount = 0;
  state.puzzlePool = [];
  state.journeyCelebrated = false;
  state.speakCombo = 0;
  $('review-top').hidden = true; // 🔁 본 단어 기록을 읽은 뒤 이 영상 것으로 다시 본다 (v472)
  hideReviewTip();
  state.speakUnavailableAt = 0; // 영상을 새로 열면 마이크를 다시 시도한다
  state.matchPending = null;
  state.matchOpen = false;
  state.matchCooldown = 0;
  state.grammarPending = false; // 📝 걸어 둔 쪽지도 (다른 영상에서 열리지 않게 — 조건은 그날 문장 수라 곧 다시 걸린다)
  state.grammarOpen = false;
  state.essayPending = false;
  state.essaySuggested = false;
  state.filmPending = false;
  state.filmAsked = true; // 자막이 영상 길이에 맞춰진 뒤(onMeta) 정한다
  state.coachFixDone = false;
  state.battlePending = null;
  state.battleLastCue = null;
  state.rocketPending = false; // 🚀 걸어 둔 로켓단도 (다른 영상에서 열리지 않게 — 연달아 끝낸 수도 처음부터)
  state.rocketStreak = 0;
  cancelShadowWait();
  hidePlayerMessage();

  $('player-title').textContent = item.title;
  if (!state.parentMode && settings.grammarNote !== false) syncVideoQs().catch(() => {}); // 🎬 영상 문장 문제 원고 받기 — 첫 쪽지(8문장) 전에 (📤 열쇠가 있을 때 · 10분에 한 번까지, v350)
  if (!state.parentMode && settings.grammarNote !== false) syncSpellRows().catch(() => {}); // 🔤 철자 노트 낱말 받기 — 비공개 essay/fixes.json의 spell 칸 (같은 열쇠 · 10분에 한 번까지, v356)
  state.objectUrl = URL.createObjectURL(blob);
  video.src = state.objectUrl;
  video.defaultPlaybackRate = SPEEDS[state.speedIdx];
  video.playbackRate = SPEEDS[state.speedIdx];

  renderScriptList();
  renderJourney();
  applySubVisibility();
  updateChips();
  updateGoalChip();
  showView('player');
  checkSpeakStone(); // 🔶 저장을 놓쳐 남은 따라 말하기 몫 (Codex 74차 #4)

  state.onMeta = () => {
    state.onMeta = null;
    // 미디어 로드 과정에서 속도가 초기화될 수 있으므로 다시 적용
    video.playbackRate = SPEEDS[state.speedIdx];
    // 영상 길이를 벗어난 자막은 제외 (자막 파일이 다른 편이면 전부 벗어남 → 안내)
    if (Number.isFinite(video.duration) && video.duration > 0) {
      const inRange = state.cues.filter((c) => c.start < video.duration);
      if (inRange.length !== state.cues.length) {
        state.cues = inRange.map((c, i) => ({ ...c, index: i }));
        renderScriptList();
        renderJourney();
        showPlayerMessage(inRange.length === 0
          ? '😢 자막 시간이 영상과 맞지 않아요. 자막 파일을 확인해 주세요'
          : `자막 ${state.cues.length}개만 영상 길이 안에 있어요`, 4000);
      }
    }
    // 📍 이어 볼 자리 (v474) — 저장 자리(lastCue)가 끝낸 문장보다 두 문장 넘게 뒤처졌으면 하던 곳에서 연다
    //    (12-21 아버님: 「그전에 끝낸 부분부터 시작하지 않고 처음부터」 — 뒤처진 까닭을 다 못 굳혀 열 때 바로잡는다) · 그냥 보기는 저장 자리 그대로
    const spot = resumeStart(state.cues.length, item.lastCue, state.parentMode ? () => false : (i) => isDoneCue(i));
    let startIdx = spot.idx;
    if (typeof opts.startTime === 'number') {
      let best = 0;
      state.cues.forEach((c, i) => { if (Math.abs(c.start - opts.startTime) < Math.abs(state.cues[best].start - opts.startTime)) best = i; });
      startIdx = best;
    }
    // 📊에서 문장을 눌러 온 것은 그 문장 그대로 · 옮겼으면 📤 영어 줄 「📍 하던 곳으로 옮겨 엶」(얼마나 자주 뒤처지는지 본다)
    if (spot.moved && typeof opts.startTime !== 'number') {
      track.markResumeMove();
      if (!opts.test && !opts.film) showPlayerMessage('📍 하던 곳부터 이어요', 4000); // 열자마자 뜨는 창(선물·편지)에 가려 못 볼 수 있어 조금 길게
    }
    state.openSeek = state.cues[startIdx] ? { idx: startIdx, t: state.cues[startIdx].start, tries: 0 } : null; // 📍 열 때 옮긴 자리 — 영상이 닿았나 본다 (v474 · fixOpenSeek)
    goTo(startIdx, { play: false });
    // 📝 영어 목록 「📝 시험」으로 들어왔다 (v430) — 메타데이터 뒤(🔊 장면을 틀 수 있게) 바로 시험 창
    if (opts.test) startTestNow();
    state.filmAsked = filmReady(); // 🎬 이미 다 공부한 영상은 묻지 않는다 — 영상 목록에 단추만 (v485)
    // 🔤 단어 문항을 만들려면 본 단어 기록이 필요하다 — 읽고 나서 복습을 제안
    const myItem = state.item;
    // 👨‍👩‍👦 아빠 교정은 받아만 둔다 — 보여 주기는 그날 에세이를 다 쓴 바로 뒤에 한 문장(v336 · maybeCoachFix)
    syncCoachFixes().catch(() => {});
    refreshVocabViews().then(() => {
      if (!(state.open && state.item === myItem)) return;
      // 🔁 저절로 열지 않고 윗줄 단추만 (v472) — 📝 시험으로 들어와도 단추는 그린다(시험 창이 떠 있는 동안은 overlayOpen이 막고, 닫은 뒤엔 쓸 수 있게 · Codex 327 P2)
      updateReviewChip();
      if (opts.film) { startFilm(false, null); return; } // 🎬 본 낱말을 읽은 뒤에 (v485)
      if (opts.test) return; // 📝 시험으로 들어왔다 — 복습 회차는 바로 열지 않는다 (v430)
      // 🔁 "오늘의 복습"으로 들어온 것 — 아이가 직접 고른 것이므로 바로 연다
      if (opts.review) startReviewNow(true);
    });
  };
  video.addEventListener('loadedmetadata', state.onMeta, { once: true });
}

async function closePlayer() {
  scheduleSave(true);
  hideReviewTip(); // 🔁 말풍선 타이머를 거둔다 (v472)
  // 🎟️ 다음 영상 카드가 방금 공부한 것까지 반영되려면 **저장이 끝난 뒤에** 목록을 그려야 한다
  // (마지막 문장을 끝내고 돌아왔는데 숫자가 그대로면 아이가 가장 크게 실망한다)
  await track.close().catch(() => {});
  await flushProfile().catch(() => {});
  // 🛟 방금 공부한 것까지 사본에 남긴다 (기다리지 않는다 — 목록으로 돌아가는 게 먼저)
  import('./backup.js').then((m) => m.saveMirror()).catch(() => {});
  updateGoalChip();
  closeMedia();
  showView('library');
}

function closeMedia() {
  state.open = false;
  exitBig(); // 📺 크게 보던 중에 닫으면 먼저 작게 (v459)
  cancelShadowWait();
  closePuzzle();
  closeCatch();
  abortBattle(); // 배틀 중이었으면 결과 반영/패배 취급 (onDone에서 처리)
  setBattleOpen(false);
  abortReview();
  abortEssay();
  closeMatch();      // 🔤 단어 잇기 중에 콘텐츠를 닫으면 그냥 접는다 (보상 없음 — 끝낸 게 아니다)
  closeGrammarNote(); // 📝 쪽지도 그냥 접는다 (저장·보상 없음 — 끝낸 게 아니다, v349)
  closeSpellNote(); // 🔤 철자 쪽지도 (v356)
  closeEnTest(); // 📝 영상 시험 창도 그냥 접는다 (판 도중이면 결과·보상 없음 — 끝낸 게 아니다, v430)
  closeFilm(); // 🎬 감상문도 접는다 — 쓰던 글은 저장된다 (v485)
  setFilmOpen(false);
  state.filmPending = false;
  setReviewOpen(false);
  setMatchOpen(false);
  setGrammarOpen(false);
  setTestOpen(false);
  state.grammarPending = false;
  state.matchPending = null;
  state.battlePending = null;
  state.rocketPending = false; // 🚀 닫는 중에 걸어 둔 로켓단은 없던 것으로 (열린 배틀은 저장돼 있어 다음에 이어 간다)
  state.catchOpen = false;
  state.practiceOpen = false;
  state.puzzleCue = null;
  state.puzzlePlaying = false;
  state.puzzleOnEnd = null;
  releaseMic();
  state.micPrepared = false;
  stopLoop();
  releaseWakeLock();
  if (video) {
    if (state.onMeta) { video.removeEventListener('loadedmetadata', state.onMeta); state.onMeta = null; }
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  if (state.objectUrl) {
    URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = null;
  }
  // 🧹 전체 대사 목록도 비운다 (v451 — 12-11 집 꺼짐 조사: 대사마다 요소 넷이라 영화 한 편이면 수천 개가 영상을 닫은 뒤에도 숨은 채 남았다) · 열 때 renderScriptList가 다시 만든다
  const list = $('script-list');
  if (list) list.innerHTML = '';
}

function buildCues(item) {
  let en = parseSubtitle(item.enText);
  // 영어를 먼저 문장 단위로 합친 뒤 한글을 매칭해야, 긴 한글 큐가 두 번 붙지 않음
  if (settings.mergeSentences) en = mergeIntoSentences(en);
  const ko = item.koText ? parseSubtitle(item.koText) : [];
  return mergeSubtitles(en, ko);
}

// ───────────────────── 이동/재생 ─────────────────────

/** i번째 문장으로 이동 */
/**
 * 🎤 지금 마이크를 못 쓰는 상태인가.
 *
 * ★ 한 번 실패했다고 **세션 내내 꺼 두면 안 된다**. 예전에는 boolean 하나를 켜고 끄는 데가 없어서,
 * 다른 앱이 마이크를 잠깐 잡았거나 화면이 꺼지던 참이었을 뿐인데도 그 뒤로 말하기 확인이 영영 사라졌고,
 * 아이는 **앱을 껐다 켜야** 다시 됐다 (2026-09-18 신고: "잘 되다가 어느 순간부터 안 돼요").
 * 시각을 적어 두고 잠시 뒤 다시 시도한다.
 */
const MIC_RETRY_MS = 3 * 60 * 1000;

function speakOff() {
  if (!state.speakUnavailableAt) return false;
  if (Date.now() - state.speakUnavailableAt < MIC_RETRY_MS) return true;
  state.speakUnavailableAt = 0; // 시간이 지났으면 다시 해 본다
  state.micPrepared = false;    // 마이크도 다시 준비
  return false;
}

/** 마이크를 못 썼다고 표시 (잠시 뒤 자동으로 다시 시도한다) */
function markMicUnavailable(why) {
  state.speakUnavailableAt = Date.now();
  console.warn('🎤 마이크를 쓸 수 없어요 — 잠시 뒤 다시 시도합니다:', why || '');
}

/** 말하기 확인이 켜져 있고 아직 통과 못 했으면 앞으로 못 넘어감 */
function speakGateBlocks(targetIdx) {
  if (!settings.speakCheck || speakOff() || state.parentMode) return false;
  if (state.idx < 0 || state.speakPassed) return false;
  if (targetIdx <= state.idx) return false;
  // ★ 이미 끝낸 문장(영어 자막이 풀린 곳)으로는 자유롭게 간다.
  // 예전에는 앞으로 가는 걸 무조건 막아서, 실수로 지난 자막을 눌러 되돌아가면
  // **이미 따라 말한 문장을 처음부터 다시** 해야 제자리로 올 수 있었다 (2026-09-18 아버님).
  if (isDoneCue(targetIdx)) return false;
  // 지금 문장도 영어가 아니면(따라 말할 수 없는 줄이면) 막을 이유가 없다
  return speakableCue(state.cues[state.idx]);
}

/** 그 문장을 오늘까지 한 번이라도 끝냈는가 (영어 자막이 공개된 문장) */
function isDoneCue(i) {
  const cue = state.cues[i];
  if (!cue) return false;
  const rec = track.statFor(cue);
  return !!(rec && rec.done);
}

/** 새 문장에 들어갈 때 문장별 상태 초기화 (goTo와 연속 재생 자동 이동 모두 여기를 거침) */
function resetSentenceState() {
  state.repeatCount = 0;
  state.listenCount = 0;
  state.enRevealed = settings.listenFirst === 0 || state.parentMode; // 듣기 먼저 모드면 새 문장은 영어 숨김으로 시작 (부모 모드는 항상 공개)
  state.speakPassed = false;
  state.speakFails = 0;
  state.rereadDone = false;
}

function goTo(i, { play = true, force = false } = {}) {
  if (state.cues.length === 0) return;
  i = Math.max(0, Math.min(i, state.cues.length - 1));
  if (!force && speakGateBlocks(i)) {
    showPlayerMessage('🎤 따라 말해야 다음으로 넘어갈 수 있어요');
    return;
  }
  // 🚀 로켓단을 준비하거나 여는 중에는 넘어가지 않는다 — 끝나면 로켓단이 가려던 문장으로 데려간다(force) (Codex 43차 #4)
  if (!force && state.rocketOpen) return;
  // 📝 문법 쪽지를 받거나 푸는 중에도 (v349 — [계속하기 ▶]가 가려던 문장으로 데려간다)
  if (!force && state.grammarOpen) return;
  // 📝 영상 시험 창이 떠 있는 동안에도 (v430 — 창을 닫으면 보던 자리로)
  if (!force && (state.testOpen || state.filmOpen)) return;
  // 🚀 로켓단이 걸려 있으면 앞으로 넘어가기 전에 먼저 (배틀보다 먼저 — 따라 말하기 흐름은 이 goTo를 탄다)
  if (!force && i > state.idx && state.rocketPending) {
    startRocketEn(() => goTo(i, { play, force: true }));
    return;
  }
  // ⚔️ 배틀이 걸려 있으면 앞으로 넘어가기 전에 먼저 (퍼즐보다 먼저, 퍼즐은 다음 전환에)
  if (!force && i > state.idx && state.battlePending) {
    startBattle(() => goTo(i, { play, force: true })); // 배틀 뒤에는 같은 전환에서 퍼즐을 또 내지 않음 (다음 전환에)
    return;
  }
  // 📝 문법 쪽지가 걸려 있으면 (배틀 다음 · 퍼즐보다 먼저 — 끝나면 force로 이어 가 퍼즐·에세이·복습은 다음 전환에, v349)
  if (!force && i > state.idx && state.grammarPending) {
    startGrammar(() => goTo(i, { play, force: true }));
    return;
  }
  // 🧩 앞으로 넘어갈 때 N문장이 차 있으면 먼저 퍼즐 → 끝나면 이 이동을 이어감 (퍼즐이 열리면서 모아둔 문장은 비워짐)
  if (!force && i > state.idx && puzzleReady()) {
    startPuzzle(() => goTo(i, { play }));
    return;
  }
  // 🎬 영화 감상문 초대 (v485 — 에세이와 함께 걸리지 않는다)
  if (!force && i > state.idx && state.filmPending) {
    startFilm(true, () => goTo(i, { play, force: true }));
    return;
  }
  // ✍️ 에세이가 걸려 있으면 (배틀·퍼즐 다음 순서로) 넘어가기 전에
  if (!force && i > state.idx && state.essayPending) {
    state.essayPending = false;
    startEssay(false, () => goTo(i, { play, force: true }));
    return;
  }
  // 🔤 단어 이어 주기 (복습 다음 순서 — 한 전환에 하나만 열린다)
  if (!force && i > state.idx && state.matchPending) {
    startMatch(() => goTo(i, { play, force: true }));
    return;
  }
  cancelShadowWait();
  state.idx = i;
  resetSentenceState();
  video.currentTime = state.cues[i].start;
  renderSubtitle();
  applySubVisibility();
  updateProgress();
  highlightScript();
  updateChips();
  scheduleSave();
  if (play) safePlay();
  else if (!video.paused) video.pause();
}

function step(delta) {
  const base = state.idx < 0 ? 0 : state.idx;
  goTo(base + delta, { play: true });
}

function safePlay() {
  const p = video.play();
  if (!p || !p.catch) return;
  p.catch((err) => {
    if (err.name === 'AbortError') return; // 영상 전환 중 정상적으로 취소된 경우
    if (err.name === 'NotAllowedError') showPlayerMessage('▶ 버튼을 눌러 주세요', 0);
    else showPlayerMessage(`😢 재생할 수 없어요 (${err.name})`);
  });
}

/** 영상 위에 안내 문구 표시. ms=0이면 재생 시작까지 유지 */
/**
 * 영상이 재생되지 않을 때, 그게 "형식 문제"가 아니라 **파일이 사라진 것**인지 확인한다.
 * 저장 공간이 정리되면서 IndexedDB의 영상 파일만 없어져도 브라우저는 그냥 형식 오류(code 4)로 알려 준다.
 * 몇 바이트만 읽어 보면 구분된다 (없으면 NotFoundError). FileReader를 쓰는 이유는 구형 태블릿 호환.
 */
function warnIfVideoFileGone() {
  const blob = state.videoBlob;
  if (!blob) return;
  const fr = new FileReader();
  fr.onerror = () => {
    console.warn('영상 파일이 사라졌어요:', fr.error);
    showPlayerMessage('😢 영상 파일이 사라졌어요 — 🎬 목록에서 🗑로 지우고 다시 가져와 주세요 (공부한 기록은 그대로예요)', 8000);
  };
  try {
    fr.readAsArrayBuffer(blob.slice(0, 16));
  } catch (err) {
    console.warn('영상 파일 확인 실패:', err);
  }
}

function showPlayerMessage(text, ms = 3000) {
  const el = $('player-msg');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(state.msgTimer);
  if (ms > 0) state.msgTimer = setTimeout(hidePlayerMessage, ms);
}

function hidePlayerMessage() {
  clearTimeout(state.msgTimer);
  $('player-msg').hidden = true;
}

function onPlayButton() {
  unlock(); // 첫 터치에서 효과음 오디오 준비
  if (state.shadowTimer || state.speakRun) { skipShadowWait(); return; }
  // 첫 재생(사용자 터치) 때 마이크 권한을 미리 받아 둠 (부모 모드는 말하기 확인이 없으니 안 물어봄)
  if (settings.speakCheck && !speakOff() && !state.micPrepared && !state.parentMode) {
    state.micPrepared = true;
    prepareMic().then((stream) => {
      if (stream) return;
      // 인식이 마이크를 넘겨받느라 취소된 것이면 기능을 끄면 안 된다 — 다음 재생 때 다시 준비한다
      if (micFailReason() === 'released') { state.micPrepared = false; return; }
      markMicUnavailable(micFailReason());
      showPlayerMessage('🎤 마이크를 쓸 수 없어 잠깐 말하기 확인 없이 진행해요', 4000);
    });
  }
  if (video.paused) {
    if (state.idx < 0) goTo(0);
    else {
      // 문장 끝에서 멈춘 상태면 그 문장을 처음부터 다시
      const cue = state.cues[state.idx];
      if (cue && video.currentTime >= cue.end - END_EPS) video.currentTime = cue.start;
      safePlay();
    }
  } else {
    video.pause();
  }
}

function updatePlayIcon() {
  $('btn-play').textContent = video.paused ? '▶' : '❚❚';
}

// ───────────────────── 재생 루프 (문장 끝 판정 + 단어 하이라이트) ─────────────────────

function startLoop() {
  stopLoop();
  const tick = () => {
    state.raf = requestAnimationFrame(tick);
    onTick();
  };
  state.raf = requestAnimationFrame(tick);
}

function stopLoop() {
  if (state.raf) cancelAnimationFrame(state.raf);
  state.raf = null;
}

function onTick() {
  if (state.filmOpen) return; // 🎬 장면을 찾는 중 (v485)
  if (state.seeking) return; // 탐색 완료 전에는 시간이 신뢰할 수 없음
  const t = video.currentTime;
  // 🎯 단어 하나만 다시 듣는 중: 그 끝에서 멈추기만 하고 문장 상태는 건드리지 않음
  if (state.wordPlayUntil) {
    if (t >= state.wordPlayUntil) endWordPlay();
    return;
  }
  // 🧩 퍼즐이 열려 있는 동안: 🔊 다시 듣기 구간이 끝나면 멈추기만 하고 문장 상태는 건드리지 않음
  if (state.puzzleCue) {
    if (state.puzzlePlaying && t >= state.puzzleCue.end - END_EPS) {
      video.pause();
      endPuzzlePlayback();
    }
    return;
  }
  const cue = state.cues[state.idx];
  if (!cue) return;

  // 현재 문장 범위를 크게 벗어났으면 (외부 탐색/백그라운드 복귀) 먼저 동기화 — 문장 끝 판정보다 앞서야 함
  if (t < cue.start - 0.5 || t > cue.end + 0.5) {
    if (syncToTime()) return;
  }

  // 문장 끝 도달
  if (t >= cue.end - END_EPS) {
    onCueEnd();
    return;
  }
  updateWordHighlight(t);
}

/**
 * 📍 열 때 옮긴 자리에 영상이 실제로 닿았나 (v474) — 못 닿고 앞쪽(처음 근처)에 남았으면 그 자리로 다시 옮긴다(두 번까지) ·
 *    두 번 다 안 되면 첫 문장으로 맞추지 않고 영상을 멈춰 「▶를 다시」 — 저장 자리를 지킨다(멈춤이 지금 문장을 저장) · 다시 ▶면 또 두 번 (Codex 332 P2).
 *    멈춘 동안은 옮기지 않고 기다리기만 한다 — 멈춘 채 옮기기가 안 먹으면 seeked마다 또 옮기는 되풀이가 된다.
 *    닿음 기준은 syncToTime과 같은 0.5초 — 넓으면 그 틈에서 첫 문장을 잡았다(Codex 332 P2).
 * 안 그러면 다음 맞추기(syncToTime)가 남은 시각의 문장(첫 문장)을 지금 문장으로 잡아 저장 자리까지 처음으로 덮었다
 * (12-21 아버님: 「그전에 끝낸 부분부터 시작하지 않고 처음부터」 — 큰 영화 파일에서 열 때 옮기기가 가끔 안 먹는 것으로 본다).
 * 닿았거나 · 지나갔거나 · 아이가 다른 문장으로 갔거나 · 퍼즐 다시 듣기로 시각을 옮긴 뒤면 그만 본다(단어 다시 듣기는 syncToTime이 먼저 쉬어 이 자리를 남긴다). 다시 옮겼으면 true
 */
function fixOpenSeek() {
  const o = state.openSeek;
  if (!o) return false;
  const t = video.currentTime;
  if (state.idx !== o.idx || state.puzzleCue || !(t < o.t - 0.5)) { state.openSeek = null; return false; }
  if (o.hold) {
    if (video.paused) return true; // ▶를 기다린다
    o.hold = false;
  }
  if (o.tries >= 2) {
    o.tries = 0;
    o.hold = true;
    if (!video.paused) video.pause();
    showPlayerMessage('📍 영상을 하던 곳으로 못 옮겼어요 — ▶를 다시 눌러 주세요', 4000);
    return true;
  }
  o.tries += 1;
  if (!state.parentMode) track.markSeekRetry(); // 📤 영어 줄 「열 때 자리 다시 맞춤」 — 정말 이것이 까닭인지 본다
  video.currentTime = o.t;
  return true;
}

/**
 * ⚙ 문장 합치기 설정이 바뀌면 큐를 다시 만들고 지금 시각의 문장으로 간다 — 열 때 옮기기가 덜 됐으면 남은 틀린 시각(처음 근처) 대신 가려던 시각으로,
 * 그 옮기기도 닿았나 다시 본다 (v474 · Codex 335 P3 — 아니면 첫 문장으로 가 저장했다)
 */
function rebuildCues() {
  const o = state.openSeek;
  const pending = !!(o && o.idx === state.idx);
  const t = pending ? o.t : video.currentTime;
  state.cues = buildCues(state.item);
  renderScriptList();
  renderJourney();
  const j = findCueIndex(state.cues, t);
  const target = j >= 0 ? j : 0;
  goTo(target, { play: false, force: true }); // 같은 자리를 새 문장 묶음에서 다시 짚는 것 — 따라 말하기 관문·걸린 창(퍼즐·배틀…)을 지나지 않는다 (Codex 336 P2)
  if (pending && state.idx === target && state.cues[target]) state.openSeek = { idx: target, t: state.cues[target].start, tries: 0 };
}

/** video.currentTime 기준으로 현재 문장 인덱스를 맞춘다. 바뀌었으면 true */
function syncToTime() {
  if (state.wordPlayUntil) return false; // 🎯 단어 하나 다시 듣는 중 — 지금 문장은 그대로 · 열 때 자리 확인도 남겨 두고 다 들은 뒤에 (v474 · Codex 334 P2)
  if (state.filmOpen) return false; // 🎬 장면을 찾는 중 — 지금 문장은 그대로 (v485)
  if (fixOpenSeek()) return true; // 📍 열 때 옮긴 자리에 못 닿은 채 재생됐다 — 첫 문장으로 맞추지 않고 다시 옮긴다 (v474)
  if (state.puzzleCue) return false; // 퍼즐의 다시 듣기로 탐색한 것 → 현재 문장은 그대로
  const t = video.currentTime;
  const cue = state.cues[state.idx];
  if (cue && t >= cue.start - 0.5 && t <= cue.end + 0.5) return false;
  const j = findCueIndex(state.cues, t);
  if (j < 0 || j === state.idx) return false;
  state.idx = j;
  state.repeatCount = 0;
  renderSubtitle();
  updateProgress();
  highlightScript();
  updateChips();
  scheduleSave();
  return true;
}

function onVideoEnded() {
  updatePlayIcon();
  stopLoop();
  releaseWakeLock();
  if (state.filmOpen) return; // 🎬 (v485)
  if (state.puzzleCue) { endPuzzlePlayback(); return; } // 퍼즐 다시 듣기가 영상 끝까지 간 경우
  // rAF가 마지막 문장 끝을 놓친 경우: 남은 반복/섀도잉을 여기서 처리
  const cue = state.cues[state.idx];
  if (!cue || state.parentMode) return; // 부모 모드: 영상이 끝나면 그냥 멈춤
  const repeatMax = REPEATS[state.repeatIdx];
  const repeatLeft = repeatMax > 0 && state.repeatCount < repeatMax - 1;
  if (repeatLeft || state.shadow) onCueEnd();
}

function onCueEnd() {
  const repeatMax = REPEATS[state.repeatIdx];
  const cue = state.cues[state.idx];

  // 👨‍👩‍👦 부모 모드: 기록 없이 다음 문장으로 이어서, 마지막이면 멈춤
  if (state.parentMode) {
    if (state.idx >= state.cues.length - 1) { video.pause(); celebrateJourney(true); return; }
    advanceContinuous();
    return;
  }
  track.play(cue, state.idx);

  // 듣기 먼저: 영어를 숨긴 채 N번 들을 때까지 같은 문장을 반복, N번째가 끝나면 영어 공개
  if (settings.listenFirst > 0 && !state.enRevealed) {
    state.listenCount++;
    track.listen(cue);
    applySubVisibility(); // EN 버튼의 👂 n/N 갱신
    video.currentTime = cue.start;
    if (state.listenCount < settings.listenFirst) {
      if (video.paused || video.ended) safePlay();
      return;
    }
    state.enRevealed = true;
    state.repeatCount = 0; // 반복 횟수는 공개 이후부터 셈
    applySubVisibility();
    markScriptRevealed();
    markDone(cue); // N번 다 들었으면 "한 문장"으로 인정 (반복 끔이면 이 뒤로 markDone을 거치지 않으므로)
    updateChips();
    if (state.shadow || speakCheckActive(cue)) { // 섀도잉/말하기 확인이면 바로 따라 말하기 (영어 보면서) → 반복 설정대로 이어감
      video.pause();
      startShadowWait(cue, { repeat: repeatMax > 0 });
      return;
    }
    video.pause();
    showPlayerMessage('👀 이제 영어를 보면서 따라 말해봐요', 0);
    return;
  }

  markDone(cue);
  const repeatLeft = repeatMax > 0 && state.repeatCount < repeatMax - 1;

  // 섀도잉/말하기 확인: 매 재생이 끝날 때마다 멈추고 따라 말할 시간 → 반복이 남았으면 같은 문장, 아니면 다음 문장
  if (state.shadow || speakCheckActive(cue)) {
    video.pause();
    startShadowWait(cue, { repeat: repeatLeft });
    return;
  }

  // 반복 남았으면 같은 문장 처음으로
  if (repeatLeft) {
    replayCurrent();
    return;
  }

  // 마지막 문장이면 멈춤 (배틀·퍼즐이 걸려 있으면 내고, 끝난 자리에 그대로)
  if (state.idx >= state.cues.length - 1) {
    video.pause();
    if (state.rocketPending) startRocketEn(lastFilm); // 🚀 로켓단이 먼저 (함께 걸린 것은 다음 기회에)
    else if (state.battlePending) startBattle(lastFilm);
    else if (state.grammarPending) startGrammar(state.filmPending ? lastFilm : null); // 📝 끝났으니 제자리로 돌아오면 된다 (v349)
    else if (puzzleReady()) startPuzzle(lastFilm);
    else if (state.filmPending) lastFilm(); // 🎬 (v485)
    else if (state.essayPending) { state.essayPending = false; startEssay(false, null); }
    else if (state.matchPending) startMatch(null); // 🔤 끝났으니 제자리로 돌아오면 된다
    return;
  }

  // 🚀 로켓단이 걸려 있으면 다음 문장으로 가기 전에 (배틀과는 같이 걸리지 않는다 — maybeRocketEn이 피한다)
  if (state.rocketPending) {
    const nextIdx = state.idx + 1;
    startRocketEn(() => goTo(nextIdx, { force: true }));
    return;
  }

  // ⚔️ 배틀이 걸려 있으면 다음 문장으로 가기 전에
  if (state.battlePending) {
    const nextIdx = state.idx + 1;
    startBattle(() => goTo(nextIdx, { force: true }));
    return;
  }

  // 📝 문법 쪽지가 걸려 있으면 다음 문장으로 가기 전에 (배틀 다음 · 퍼즐보다 먼저 — goTo와 같은 순서, v349)
  if (state.grammarPending) {
    const nextIdx = state.idx + 1;
    startGrammar(() => goTo(nextIdx, { force: true }));
    return;
  }

  // 🎬 영화 감상문 초대 (v485)
  if (state.filmPending && !puzzleReady()) {
    const nextIdx = state.idx + 1;
    startFilm(true, () => goTo(nextIdx, { force: true }));
    return;
  }

  // ✍️ 에세이가 걸려 있으면 다음 문장으로 가기 전에
  if (state.essayPending && !puzzleReady()) {
    const nextIdx = state.idx + 1;
    state.essayPending = false;
    startEssay(false, () => goTo(nextIdx, { force: true }));
    return;
  }

  // 🧩 N문장이 찼으면 다음 문장으로 가기 전에 퍼즐
  if (puzzleReady()) {
    const nextIdx = state.idx + 1;
    startPuzzle(() => goTo(nextIdx));
    return;
  }

  // 🔤 단어 이어 주기 (맨 마지막 — 🔁 복습은 v472부터 윗줄 단추라 여기 걸리지 않는다)
  if (state.matchPending) {
    const nextIdx = state.idx + 1;
    startMatch(() => goTo(nextIdx, { force: true }));
    return;
  }

  advanceContinuous();
}

/** 연속 재생: 다음 문장으로 — 문장별 상태(듣기 먼저·말하기 확인)는 goTo와 똑같이 초기화, 재생은 끊지 않음 */
function advanceContinuous() {
  state.idx++;
  resetSentenceState();
  const next = state.cues[state.idx];
  // 문장 사이 간격이 길면 건너뛰기
  if (next.start - video.currentTime > 1.0) video.currentTime = next.start;
  renderSubtitle();
  applySubVisibility();
  updateProgress();
  highlightScript();
  updateChips();
  scheduleSave();
}

/** 같은 문장을 처음부터 다시 (반복 횟수 +1) */
function replayCurrent() {
  const cue = state.cues[state.idx];
  state.repeatCount++;
  updateChips();
  video.currentTime = cue.start;
  if (video.paused || video.ended) safePlay(); // 멈춘 상태(영상 끝/섀도잉 뒤)면 다시 재생
}

// ───────────────────── 섀도잉 대기 ─────────────────────

/**
 * 따라 말하기 대기. 끝나면(또는 탭하면) opts.repeat 이면 같은 문장 다시, 아니면 다음 문장
 */
/**
 * 이 문장을 따라 말하라고 시킬 수 있는가.
 *
 * 미니언즈어("Bello! Poopaye!")나 포켓몬 이름 외침("Gengar!")은 영어가 아니라서
 * 아이가 아무리 잘 따라 해도 인식기가 못 알아듣고 "틀렸다"만 나온다.
 * 발음하기도 어렵고 배울 것도 없는데 계속 다시 하라고 하니 아이가 지친다 (2026-09-18 아버님).
 * 미니언즈 자막 1,408줄 중 12%, 토이스토리5는 2%만 해당한다 (실제 자막으로 재 봄).
 */
function speakableCue(cue) {
  if (!cue || !cue.en) return false;
  if (soundOnly(cue.en)) return false; // 🎤 감탄사만 있는 줄 — 단어장 없이도 안다 (🔍 Codex 98차 ⑤)
  if (!state.vocab || !state.vocab.known || !state.vocab.known.size) return true; // 단어장을 못 읽었으면 평소대로
  return isSpeakable(cue.en, state.vocab);
}

/** 이 문장은 따라 말하기를 확인하는 줄인가 (설정 켬 + 마이크 가능 + 영어 문장) — 아니면 🏁 셈에서 말해 본 것으로 친다 (v253) */
function speakNeeded(cue) {
  return !!settings.speakCheck && !speakOff() && speakableCue(cue);
}

/** 말하기 확인을 실제로 수행할 상황인지 (말하기를 확인하는 줄 + 아직 통과 전) */
function speakCheckActive(cue) {
  return speakNeeded(cue) && !state.speakPassed;
}

function startShadowWait(cue, opts = {}) {
  if (state.shadowTimer || state.speakRun) return; // rAF와 ended가 동시에 호출해도 하나만
  state.shadowNext = opts.repeat ? 'repeat' : 'next';
  setSpeakHide(true); // 따라 말하는 동안은 영어를 가림 (결과가 나오거나 대기가 끝나면 다시 보임)
  if (speakCheckActive(cue)) { startSpeakWait(cue); return; }
  const dur = Math.max(1.5, (cue.end - cue.start) * settings.shadowFactor + 0.5) * 1000;
  const overlay = $('shadow-overlay');
  const fill = $('shadow-ring-fill');
  overlay.hidden = false;
  overlay.classList.remove('speaking');
  $('shadow-msg').textContent = '🗣 따라 말해보세요!';
  $('shadow-sub').textContent = '';
  fill.style.width = '100%';
  const started = performance.now();

  const anim = () => {
    const ratio = Math.max(0, 1 - (performance.now() - started) / dur);
    fill.style.width = `${ratio * 100}%`;
    state.shadowRaf = requestAnimationFrame(anim);
  };
  state.shadowRaf = requestAnimationFrame(anim);

  state.shadowTimer = setTimeout(afterShadowWait, dur);
}

/** 따라 말하기가 끝난 뒤: 반복이면 같은 문장, 아니면 다음 문장 */
function afterShadowWait() {
  const next = state.shadowNext;
  cancelShadowWait();
  if (next === 'repeat') { replayCurrent(); return; }
  if (state.idx >= state.cues.length - 1) { // 마지막 문장: 배틀이 걸려 있으면 배틀, 아니면 퍼즐 (Codex #4)
    if (state.rocketPending) startRocketEn(lastFilm); // 🚀 로켓단이 먼저 — onCueEnd 마지막 문장과 같게 (따라 말하기 길에 빠져 있었다, Codex 43차 #5)
    else if (state.battlePending) startBattle(lastFilm);
    else if (state.grammarPending) startGrammar(state.filmPending ? lastFilm : null); // 📝 onCueEnd 마지막 문장과 같게 (v349)
    else if (puzzleReady()) startPuzzle(lastFilm);
    else if (state.filmPending) lastFilm(); // 🎬 (v485)
    else if (state.matchPending) startMatch(null); // 🔤 끝났으니 제자리로 돌아오면 된다
    return;
  }
  goTo(state.idx + 1);
}

function cancelShadowWait() {
  if (state.shadowTimer) clearTimeout(state.shadowTimer);
  if (state.shadowRaf) cancelAnimationFrame(state.shadowRaf);
  state.shadowTimer = null;
  state.shadowRaf = null;
  state.resultDelay = null;
  state.wordPlayUntil = 0;
  clearTimeout(state.wordPlayGuard);
  state.wordPlayGuard = null;
  $('shadow-words').hidden = true;
  if (state.speakRun) { const r = state.speakRun; state.speakRun = null; r.cancelled = true; r.cancel(); }
  const overlay = $('shadow-overlay');
  overlay.hidden = true;
  overlay.classList.remove('speaking');
  setSpeakHide(false);
}

/**
 * 따라 말하기 대기 중 영어 숨김 켜기/끄기 (설정이 꺼져 있으면 항상 보임).
 * 켤 때의 단계는 이 문장에서 못 한 횟수로: 처음엔 전부 숨김 → 1번 못 하면 절반 힌트 → 2번 못 하면 전부 보여줌
 */
function setSpeakHide(on) {
  let level = 'none';
  if (on && settings.hideEnWhileSpeaking) level = state.speakFails === 0 ? 'full' : state.speakFails === 1 ? 'partial' : 'none';
  if (state.speakHideEn === level) return;
  state.speakHideEn = level;
  applySubVisibility();
}

/**
 * ⏭ 따라 말하기를 건너뛴다 (아이가 직접 누름).
 * HP는 깎지 않는다 — 벌을 주면 미니언즈어처럼 못 따라 하는 줄에서 아이만 손해를 본다.
 * 대신 ⚡·💰도 안 나오고 기록에는 "넘김"으로 남아 📊에서 부모가 본다.
 */
function skipSpeaking() {
  const cue = state.cues[state.idx];
  if (!cue || !state.speakRun) return;
  const run = state.speakRun;
  state.speakRun = null;
  run.cancelled = true;
  run.cancel();
  $('shadow-skip').hidden = true;
  $('shadow-overlay').classList.remove('speaking');
  state.speakPassed = true;
  state.speakCombo = 0; // 🎤 연속만 끊는다 (벌 없음, v253)
  track.speak(cue, { passed: false, skipped: true, btn: true, score: null }); // ⏭ 직접 넘김 — 말해 본 문장이 아니다(🏁 칸이 안 참)
  showPlayerMessage('⏭ 이 문장은 넘어갈게요', 2000);
  afterShadowWait();
}

/**
 * 🎤 연속 성공 (2026-10-14 v253, 영어 ⏭ 넘기기) — 그 문장의 오늘 첫 말하기 보상이 SPEAK_COMBO.every번 연달아 나오면 💰 (하루 maxPerDay번, 선점).
 * ⏭·3번 못 함은 연속만 끊는다(벌 없음). ◀▶로 돌아와 다시 말한 문장은 보상이 없으니 늘지 않는다
 */
function bumpSpeakCombo() {
  if (state.parentMode) return;
  state.speakCombo = (state.speakCombo || 0) + 1;
  if (state.speakCombo % SPEAK_COMBO.every) return;
  const n = state.speakCombo;
  track.claimSpeakCombo(SPEAK_COMBO.maxPerDay).then((won) => {
    if (!won) return;
    const c = awardCoins(SPEAK_COMBO.coin);
    if (!c) return;
    sayWhenFree(`🎤 ${n}문장 연속 성공! 💰+${c}`, 3500);
  }).catch(() => {});
}

/**
 * 🔶 따라 말하기로 매일 (2026-10-15 v263, 아버님 결정) — 그 문장의 오늘 첫 말하기 보상(통과)을 오늘 기록의 문장 목록에 적어
 * (track.claimSpeakFirst — 두 창·두 기기가 같은 문장을 적어도 한 번, Codex 74차 #3) SPEAK_STONE.every개마다 🔶1, 하루 maxPerDay개.
 * ⏭·3번 못 함·◀▶로 다시 말한 문장은 여기 안 온다
 */
function bumpSpeakStone(cue) {
  if (state.parentMode) return;
  track.claimSpeakFirst(cue).then((won) => { if (won) checkSpeakStone(); }).catch(() => {});
}

/**
 * 🔶 따라 말하기 몫 받기 — 문턱 확인·받은 수·가방 🔶을 한 트랜잭션에서 (xp.receiveSpeakStone, Codex 74차 #4).
 * 문장을 적은 뒤와 영상을 열 때 부른다 — 저장을 놓쳐 남은 몫도 다음 문장 없이 챙긴다. 하나 받으면 또 남았는지 다시 본다.
 * 말은 까닭이 보이게 "오늘 처음 통과한 문장" (같은 문장을 다시 말하면 안 는다)
 */
function checkSpeakStone() {
  if (state.parentMode || state.speakStoneBusy || !track.speakStoneDue(SPEAK_STONE.every, SPEAK_STONE.maxPerDay)) return;
  state.speakStoneBusy = true;
  let again = false;
  receiveSpeakStone(track.dailyDate(), SPEAK_STONE.every, SPEAK_STONE.maxPerDay).then((r) => {
    if (r && r.daily) track.adoptDaily(r.daily);
    if (!r || !r.ok) return;
    again = true;
    const n = SPEAK_STONE.every * (Number(r.daily && r.daily.speakStones) || 1);
    sayWhenFree(`🎤 오늘 처음 통과한 문장 ${n}개! ${STONE_ENGLISH.emoji} ${STONE_ENGLISH.ko} +1`, 4500, () => sfx.success());
  }).catch(() => {}).finally(() => { state.speakStoneBusy = false; if (again) checkSpeakStone(); });
}

/**
 * 🎁 보상 알림 — 말 칸이 비면 띄운다(1초마다 보고 8번까지 — 그래도 차 있으면 그냥). 🎤 연속 보너스와 🏁가 한 문장에서 같이 나와도
 * 서로 덮지 않게 · 그 사이 영상을 닫거나 다른 영상을 열면 안 띄운다 (Codex 65차 #6)
 */
function sayWhenFree(text, ms, onShow) {
  const it = state.item;
  let tries = 0;
  const go = () => {
    if (!state.open || state.item !== it) return;
    if (!$('player-msg').hidden && tries++ < 8) { setTimeout(go, 1000); return; }
    showPlayerMessage(text, ms);
    if (onShow) onShow();
  };
  go();
}

/**
 * 🎤 말해 본 문장 칸 (여행 길 옆) — 🏁 영상 보상을 이것으로 센다 (v253). 부모 모드는 안 쌓이니 숨김.
 * 옆 막대(said-bar)에 🔶 눈금 25·50·75·90% (v263) — 채운 만큼 · 넘은 눈금은 켜져 다음 🔶이 어디서 나오는지 보인다.
 * 🔶이 안 나오는 눈금(짧은 영상의 25%)은 숨긴다 (Codex 74차 #6 — 눈금마다 나온다고 보이지 않게)
 */
function updateSaidCounter() {
  const c = $('said-counter');
  if (!c) return;
  const n = state.cues.length;
  const said = track.saidCount(state.cues);
  c.hidden = !n || state.parentMode;
  c.textContent = `🎤 말한 문장 ${said}/${n}`;
  c.title = `따라 말해 본 문장(말하기 확인을 안 하는 줄도 세요) — 막대의 눈금을 넘을 때마다 🔶, ${VIDEO_STONE.pct}% 이상이면 🏁 영상 보상 (⏭로 넘긴 문장은 안 세요)`;
  const wrap = $('said-wrap');
  if (wrap) wrap.hidden = c.hidden;
  const bar = $('said-bar');
  if (!bar) return;
  const pct = videoPct(said, n);
  bar.hidden = c.hidden;
  const fill = $('said-fill');
  if (fill) fill.style.width = `${Math.min(100, pct)}%`;
  const steps = videoTier(n).steps;
  VIDEO_STEPS.forEach((s, i) => {
    const tk = $(`said-tick-${s}`);
    if (!tk) return;
    tk.hidden = !steps[i];
    tk.classList.toggle('on', pct >= s);
  });
}

function skipShadowWait() {
  if (state.speakRun) { state.speakRun.stop(); return; } // 탭 = "다 말했어요" → 바로 판정
  if (!state.shadowTimer) return;
  afterShadowWait();
}

// ───────────────────── 말하기 확인 (마이크) ─────────────────────

/** 따라 말하기 시간에 마이크로 듣고 판정. 통과하면 다음(또는 반복), 미달이면 원문 다시 듣고 재시도 (3번 미달 시 통과) */
function startSpeakWait(cue) {
  const overlay = $('shadow-overlay');
  const fill = $('shadow-ring-fill');
  const msg = $('shadow-msg');
  const sub = $('shadow-sub');
  overlay.hidden = false;
  overlay.classList.add('speaking');
  msg.textContent = '🎤 따라 말해보세요!';
  // ⏭는 한 번 해 본 뒤에 (v253) — 못 해도 한 번 말해 보면 나타나 세 번 틀릴 때까지 기다리지 않아도 된다
  $('shadow-skip').hidden = state.speakFails === 0;
  // 못 한 횟수에 따라 힌트 단계 안내 (영어 숨김 설정이 켜져 있을 때: 절반 힌트 → 전부 보임)
  if (state.speakFails === 0) sub.textContent = '';
  else if (settings.hideEnWhileSpeaking && state.speakFails === 1) sub.textContent = `다시 한번! 빈칸은 기억해서 말해봐요 (${state.speakFails + 1}/3)`;
  else if (settings.hideEnWhileSpeaking && state.speakFails === 2) sub.textContent = `다시 한번! 이번엔 영어를 보면서 (${state.speakFails + 1}/3)`;
  else sub.textContent = `다시 한번! (${state.speakFails + 1}/3)`;
  fill.style.width = '0%';

  const run = runSpeakCheck({
    target: cue.en,
    durationSec: cue.end - cue.start,
    onLevel: (level, spokenMs) => {
      fill.style.width = `${Math.round(level * 100)}%`;
      if (spokenMs > 300 && !sub.textContent.startsWith('🗣')) sub.textContent = '🗣 듣고 있어요…';
    },
    onInterim: (text) => { sub.textContent = `🗣 ${text}`; },
  });
  state.speakRun = run;
  run.promise.then((result) => {
    if (run.cancelled || state.speakRun !== run) return; // 문장 이동 등으로 취소됨
    state.speakRun = null;
    overlay.classList.remove('speaking');
    onSpeakResult(cue, result);
  });
}

/**
 * 🎤 한 번 더 정확히 읽기.
 *
 * 한 번 통과하고 바로 넘어가면 "어디를 못 말했는지" 본 것이 그냥 지나간다.
 * 못 말한 단어가 표시된 문장을 **보면서** 한 번 더 읽게 해서, 아이가 그 자리를
 * 스스로 고쳐 읽게 하는 단계. 판정은 하지만 XP·통과 횟수에는 넣지 않는다
 * (연습 반복이지 시험이 아니다 — 통계가 부풀면 부모가 실력을 잘못 읽는다).
 */
function shouldReread(result) {
  if (state.parentMode || state.rereadDone) return false;
  if (settings.rereadMode === 'off') return false;
  if (!result || result.method !== 'speech' || !result.score) return false; // 인식이 안 된 판정이면 보여줄 게 없다
  if (settings.rereadMode === 'missed') return result.score.matched < result.score.total;
  return true;
}

function startReread(cue) {
  state.rereadDone = true;
  const overlay = $('shadow-overlay');
  const msg = $('shadow-msg');
  const sub = $('shadow-sub');
  const fill = $('shadow-ring-fill');
  overlay.hidden = false;
  overlay.classList.add('speaking');
  setSpeakHide(false);            // 이번엔 영어를 보고 읽는 단계
  msg.textContent = '🎤 이번엔 정확히 한 번 더!';
  sub.textContent = cue.en;
  fill.style.width = '0%';
  // 단어 칩은 그대로 두되 누를 수 없게 — 인식 중에 영상 소리가 나면 마이크가 그걸 듣는다
  for (const b of $('shadow-words').querySelectorAll('button')) b.disabled = true;

  const run = runSpeakCheck({
    target: cue.en,
    durationSec: cue.end - cue.start,
    onLevel: (level) => { fill.style.width = `${Math.round(level * 100)}%`; },
    onInterim: (text) => { sub.textContent = `🗣 ${text}`; },
  });
  state.speakRun = run;
  run.promise.then((result) => {
    if (run.cancelled || state.speakRun !== run) return;
    state.speakRun = null;
    overlay.classList.remove('speaking');
    const score = result && result.score;
    if (score && score.total) {
      track.rereadScore(cue, score); // 더 잘 읽었으면 ⭐ 기준(bestRatio)만 갱신
      msg.textContent = score.ratio >= 0.8 ? '🌟 이번엔 완벽해요!' : `🎯 ${score.matched}/${score.total} 단어 맞음`;
      sub.textContent = cue.en;
      renderSpeakWords(cue, result); // 두 번째 결과로 다시 표시 (어디가 나아졌는지 보인다)
    } else {
      msg.textContent = '👍 읽어봤어요!';
      sub.textContent = cue.en;
    }
    scheduleAfterResult(afterShadowWait, resultPauseMs());
  });
}

/** 음성 인식 없이 판정됐을 때 그 이유를 짧게 (부모가 원인을 볼 수 있게, ⚙ 진단과 같은 오류명) */
function srNote(result) {
  if (!result || result.method !== 'energy') return '';
  const why = { unsupported: '브라우저 미지원', offline: '인터넷 없음', 'start-failed': '인식 시작 실패', 'no-result': '결과 없음', 'audio-capture': '마이크 못 잡음', network: '인터넷이 잠깐 끊김', 'not-allowed': '권한 거부', 'service-not-allowed': '음성 서비스 사용 불가', 'no-speech': '말소리 못 들음', 'no-ctor': '브라우저 미지원', aborted: '중단됨' }[result.srError] || result.srError || '결과 없음';
  return `🎙 인식 안 됨(${why}) — 말소리 길이로 판정`;
}

/**
 * 🎯 단어 하나만 다시 듣기 — 못 말한 단어를 눌렀을 때.
 * 노래는 실제 단어 시간(VTT 노래방 태그), 영화는 글자 수 비례 추정이라 앞뒤로 조금 여유를 준다.
 */
function playWord(cue, idx, endIdx) {
  const times = wordTimings(cue);
  const w = times[idx];
  const last = times[endIdx === undefined ? idx : endIdx] || w;
  if (!w) return;
  const pad = 0.12;
  const from = Math.max(cue.start, w.start - pad);
  const to = Math.min(cue.end, (last.end || last.start + 0.4) + pad);
  state.wordPlayUntil = to;
  video.currentTime = from;
  safePlay();
  startLoop(); // 결과 화면에서는 rAF 루프가 멈춰 있을 수 있음
  // 다 들을 때까지 자동 진행을 아예 멈춘다 — 탭 시점부터 세면 긴 단어·느린 속도에서 도중에 넘어간다 (Codex #2)
  if (state.shadowTimer) { clearTimeout(state.shadowTimer); state.shadowTimer = null; }
  // 재생이 시작되지 않거나 영상이 끝나 onTick이 안 도는 경우를 대비한 안전장치
  clearTimeout(state.wordPlayGuard);
  const budget = ((to - from) / (video.playbackRate || 1)) * 1000 + 2500;
  state.wordPlayGuard = setTimeout(() => { endWordPlay(); }, budget);
}

/** 단어 다시 듣기 끝 — 멈추고, 그제서야 자동 진행 대기를 다시 센다 */
function endWordPlay() {
  clearTimeout(state.wordPlayGuard);
  state.wordPlayGuard = null;
  state.wordPlayUntil = 0;
  if (!video.paused) video.pause();
  if (state.resultDelay) state.resultDelay();
}

/**
 * 📖 단어 패널에서 그 단어(표현)만 다시 듣기.
 * 재생 중이던 문장은 멈추고 그 구간만 들려준 뒤 다시 멈춘다.
 */
function playVocabWord(cue, range) {
  cancelShadowWait();
  playWord(cue, range[0], range[1]);
}

/** 말하기 결과를 보여주는 시간 (⚙에서 1~5초, 기본 3초) */
function resultPauseMs() {
  const sec = Number(settings.resultPause);
  return (Number.isFinite(sec) ? Math.min(5, Math.max(1, sec)) : 3) * 1000;
}

/** 결과 화면에서 "잠시 뒤 자동 진행" 타이머 — 단어를 누를 때마다 다시 센다 */
function scheduleAfterResult(fn, ms) {
  state.resultDelay = () => {
    if (state.shadowTimer) clearTimeout(state.shadowTimer);
    state.shadowTimer = setTimeout(() => { state.resultDelay = null; fn(); }, ms);
  };
  state.resultDelay();
}

/**
 * 🎯 말하기 결과를 단어별로 보여준다. 못 말한 단어는 흐리게 + 누르면 그 부분만 다시 재생.
 * 어느 단어가 안 됐는지 알려주면 문장 전체를 다시 하는 것보다 빨리 교정된다.
 */
function renderSpeakWords(cue, result) {
  const box = $('shadow-words');
  box.innerHTML = '';
  if (!cue || !result || result.method !== 'speech' || !result.score || !result.score.total) { box.hidden = true; return; }
  const words = wordResults(cue.en, result.transcript || '');
  const missedNorm = []; // 기록용: "well-known"이 아니라 실제로 못 말한 "known" (Codex #5)
  words.forEach((w, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `sw-word${w.sound ? ' sound' : w.ok ? ' ok' : ' miss'}`; // 🎤 감탄사는 채점 안 함 — 흐리게 (v292)
    b.textContent = w.text;
    if (!w.ok && !w.skip) {
      for (const n of w.missed) missedNorm.push(n);
      b.title = '눌러서 이 부분만 다시 듣기';
      // 결과 화면(shadow-overlay)에는 "탭하면 건너뛰기" 핸들러가 있다 —
      // 전파를 막지 않으면 단어를 누르는 순간 다음 문장으로 넘어간다 (Codex #1)
      b.addEventListener('click', (e) => { e.stopPropagation(); unlock(); playWord(cue, i); });
    } else {
      b.disabled = true;
    }
    box.appendChild(b);
  });
  box.hidden = false;
  if (missedNorm.length) track.missedWords(cue, missedNorm); // 📊 자주 놓치는 단어
}

function onSpeakResult(cue, result) {
  $('shadow-skip').hidden = true;
  const msg = $('shadow-msg');
  const sub = $('shadow-sub');
  const fill = $('shadow-ring-fill');
  fill.style.width = '100%';
  setSpeakHide(false); // 결과를 볼 때는 영어를 다시 보여줌 (들린 말과 비교)

  if (result.method === 'none') {
    // 'released'는 인식이 마이크를 넘겨받느라 취소된 것 — 고장이 아니므로 기능을 끄지 않는다
    if (result.micReason !== 'released') {
      markMicUnavailable(result.micReason || result.reason);
      showPlayerMessage('🎤 마이크를 쓸 수 없어 잠깐 말하기 확인 없이 진행해요', 4000);
    }
    state.speakPassed = true;
    track.said(cue); // 🎤 마이크를 못 쓰면 지금처럼 인정 (v253)
    updateSaidCounter();
    maybeVideoStone();
    afterShadowWait();
    return;
  }

  if (result.passed) {
    state.speakPassed = true;
    track.speak(cue, { passed: true, skipped: false, score: result.score });
    const star = !!(result.score && result.score.ratio >= track.MASTER_RATIO);
    if (star) markStar();
    // 보상은 하루에 문장당 한 번 (◀▶로 돌아와 다시 말해도 연습은 되지만 코인은 안 나온다)
    if (track.claimSpeakReward(cue)) {
      awardXp(star ? XP.speakStar : XP.speak);
      awardCoins(star ? COIN.speakStar : COIN.speak);
      bumpSpeakCombo(); // 🎤 오늘 처음 받는 말하기 보상만 연속으로 센다 (v253)
      bumpSpeakStone(cue); // 🔶 오늘 처음 통과한 문장 30개마다 (v263)
    }
    updateSaidCounter();
    maybeVideoStone(); // 🏁 말해 본 문장이 늘었다
    if (result.method === 'speech' && result.score) {
      msg.textContent = result.score.ratio >= 0.8 ? '🌟 완벽해요!' : '🎯 잘했어요!';
      sub.textContent = `${result.score.matched}/${result.score.total} 단어 맞음: "${result.transcript}"`;
      renderSpeakWords(cue, result);
    } else {
      msg.textContent = '👍 잘했어요!';
      sub.textContent = srNote(result); // 인식 없이 소리 길이로만 통과했음을 부모가 알 수 있게
    }
    // 잘 말했어도 한 번 더 정확히 읽게 (틀린 자리를 보고 스스로 고쳐 읽는 단계)
    scheduleAfterResult(shouldReread(result) ? () => startReread(cue) : afterShadowWait, resultPauseMs());
    return;
  }

  state.speakFails++;
  if (state.speakFails >= 3) {
    state.speakPassed = true;
    track.speak(cue, { passed: true, skipped: true, score: result.score }); // 3번 해 보고 넘어감 — 말해 본 문장 (v253)
    state.speakCombo = 0;
    updateSaidCounter();
    maybeVideoStone();
    hpPenalty(HP.speakSkipped, '따라 말하기를 넘겼어요');
    msg.textContent = '👍 괜찮아요, 넘어갈게요';
    sub.textContent = result.transcript ? `들린 말: "${result.transcript}"` : '';
    renderSpeakWords(cue, result);
    scheduleAfterResult(shouldReread(result) ? () => startReread(cue) : afterShadowWait, resultPauseMs());
    return;
  }
  track.speak(cue, { passed: false, skipped: false, score: result.score });
  msg.textContent = `🔁 다시 한번! (${state.speakFails}/3)`;
  renderSpeakWords(cue, result); // 어느 단어가 안 됐는지 보고 다시 하게
  const missed = result.method === 'speech' && result.score && result.score.matched < result.score.total;
  sub.textContent = result.method === 'speech'
    ? (missed ? '🔊 표시된 단어를 눌러 그 부분만 다시 들어봐요'
      : result.transcript ? `들린 말: "${result.transcript}" — 잘 듣고 따라 해봐요` : '말소리를 못 들었어요 — 조금 더 크게, 또렷하게')
    : `조금 더 크게, 길게 말해봐요 ${srNote(result)}`;
  // 잠시 보여준 뒤 원문 다시 들려주기 → 끝나면 다시 말하기 확인
  // (못 말한 단어를 눌러보는 동안은 넘어가지 않는다 — scheduleAfterResult가 타이머를 다시 센다)
  scheduleAfterResult(() => {
    state.shadowTimer = null;
    state.wordPlayUntil = 0;
    const ov = $('shadow-overlay');
    ov.hidden = true;
    ov.classList.remove('speaking');
    $('shadow-words').hidden = true;
    video.currentTime = cue.start;
    safePlay();
  }, resultPauseMs()); // 누르기 시작하면 타이머가 계속 미뤄진다
}

// ───────────────────── 자막 렌더링 ─────────────────────

function renderSubtitle() {
  const cue = state.cues[state.idx];
  const enEl = $('sub-en');
  const koEl = $('sub-ko');
  if (!cue) { enEl.textContent = ''; koEl.textContent = ''; syncBigSub(); return; }

  // 영어: 단어별 span (하이라이트용)
  state.wordTimes = wordTimings(cue); // 노래방 태그가 있으면 실제 단어 시간, 없으면 글자 수 비례 추정
  enEl.innerHTML = '';
  state.wordSpans = state.wordTimes.map((w, i) => {
    const span = document.createElement('span');
    span.className = 'w';
    span.textContent = w.word;
    enEl.appendChild(span);
    if (i < state.wordTimes.length - 1) enEl.appendChild(document.createTextNode(' '));
    return span;
  });
  state.lastWordIdx = -1;
  koEl.textContent = cue.ko || '';
  syncBigSub(); // 📺 크게 볼 때 영상 위 자막도 같은 문장으로
}

function updateWordHighlight(t) {
  const times = state.wordTimes;
  if (times.length === 0) return;
  let cur = -1;
  for (let i = 0; i < times.length; i++) {
    if (t >= times[i].start) cur = i; else break;
  }
  if (cur === state.lastWordIdx) return;
  state.lastWordIdx = cur;
  state.wordSpans.forEach((span, i) => {
    span.classList.toggle('on', i === cur);
    span.classList.toggle('done', i < cur);
  });
}

function toggleSub(which) {
  if (which === 'en') {
    if (!state.enRevealed) { // 듣기 먼저 진행 중에는 열 수 없음
      showPlayerMessage(`👂 ${settings.listenFirst}번 듣고 나면 영어가 보여요 (지금 ${state.listenCount}번)`);
      return;
    }
    state.showEn = !state.showEn;
  } else {
    state.showKo = !state.showKo;
  }
  applySubVisibility();
}

function applySubVisibility() {
  const enOn = state.showEn && state.enRevealed;
  $('sub-en').hidden = !enOn;
  const hide = state.speakHideEn;
  $('sub-en').classList.toggle('speak-hide', hide === 'full'); // 자리는 남기고 글자만 가림 (레이아웃 안 튀게)
  $('sub-en').classList.toggle('speak-hide-partial', hide === 'partial');
  state.wordSpans.forEach((span, i) => span.classList.toggle('masked', hide === 'partial' && i % 2 === 1)); // 절반 힌트: 홀수 번째 단어만 가림
  $('sub-ko').hidden = !state.showKo;
  const enBtn = $('btn-toggle-en');
  enBtn.classList.toggle('is-on', state.showEn && state.enRevealed);
  enBtn.dataset.state = state.enRevealed ? 'off' : 'on'; // 숨김 진행 중이면 주황색
  enBtn.textContent = state.enRevealed ? 'EN' : `👂 ${state.listenCount}/${settings.listenFirst}`;
  $('btn-toggle-ko').classList.toggle('is-on', state.showKo);
  // 전체 대사 목록에도 EN/KO 토글 반영 (듣기 먼저 모드에서는 아직 안 들은 문장의 영어를 가림)
  const list = $('script-list');
  list.classList.toggle('hide-en', !state.showEn);
  list.classList.toggle('hide-ko', !state.showKo);
  list.classList.toggle('listen-first', settings.listenFirst > 0 && !state.parentMode); // 부모 모드는 목록 영어도 전부 보임
  list.classList.toggle('speak-hide', hide !== 'none'); // 목록의 현재 문장 영어도 가림 (절반 힌트 때도 목록은 통째로)
  renderVocab();
  syncBigSub(); // 📺 크게 볼 때 영상 위 자막도 EN·KO를 따른다
}

/** 듣기 먼저: 현재 문장이 공개되면 목록에서도 영어를 보여줌 (지나간 문장은 계속 보임) */
function markScriptRevealed() {
  const cur = $('script-list').querySelector(`.script-item[data-idx="${state.idx}"]`);
  if (cur) cur.classList.add('revealed');
}

function updateProgress() {
  const n = state.cues.length;
  $('cue-counter').textContent = `${state.idx + 1} / ${n}`;
  updateSaidCounter();
  // 🗺️ 여행 길: 지나온 길 색칠, 캐릭터 이동, 앞쪽 풍경은 안개
  const pct = n ? ((state.idx + 1) / n) * 100 : 0;
  $('journey-done').style.width = `${pct}%`;
  $('journey-walker').style.left = `calc(30px + (100% - 60px) * ${pct / 100})`;
  for (const el of $('journey-scenery').children) el.classList.toggle('ahead', Number(el.dataset.pos) > pct);
}

// ───────────────────── 🗺️ 여행 길 ─────────────────────

// 풍경 이모지 (전부 Emoji 5.0 이하 — 안드로이드 10 태블릿에서 보임)
const SCENERY = ['🌳', '🌲', '🏔️', '⛰️', '🌾', '🌻', '🌊', '🏝️', '🌉', '🏕️', '🌈', '🌴', '🌋', '🏞️', '🌵', '🏰'];

/** 문자열 → 32비트 시드 → 0~1 난수 (같은 콘텐츠는 항상 같은 지도) */
function seededRandom(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => {
    h += 0x6D2B79F5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 콘텐츠를 열 때: 길 위에 풍경 8~10개를 문장 위치에 비례해 배치 (콘텐츠 id로 고정) */
function renderJourney() {
  const box = $('journey-scenery');
  box.innerHTML = '';
  const n = state.cues.length;
  if (!n || !state.item) { updateProgress(); return; }
  const rng = seededRandom(String(state.item.id));
  const count = Math.max(6, Math.min(10, Math.round(n / 25))); // 문장이 많을수록 풍경도 조금 더 (6~10개)
  let prev = -1;
  for (let i = 0; i < count; i++) {
    let idx = Math.floor(rng() * SCENERY.length);
    if (idx === prev) idx = (idx + 1) % SCENERY.length; // 같은 풍경 연달아 안 나오게
    prev = idx;
    const pos = ((i + 0.5) / count) * 100 + (rng() - 0.5) * (60 / count); // 균등 간격 + 살짝 흔들기
    const el = document.createElement('span');
    el.textContent = SCENERY[idx];
    el.style.left = `${Math.max(4, Math.min(96, pos)).toFixed(1)}%`;
    el.dataset.pos = String(pos);
    box.appendChild(el);
  }
  updateJourneyWalker();
  updateProgress();
}

/** 길 위의 캐릭터 = 파트너 포켓몬(장식·염색·😴 그대로). 파트너가 없으면 🚶 */
function updateJourneyWalker() {
  const p = partnerInfo();
  const mon = $('journey-mon');
  const fb = $('journey-fallback');
  if (p && p.url) {
    setFigure(mon, p.url, getLook(p.id));
    mon.hidden = false;
    fb.hidden = true;
  } else {
    mon.hidden = true;
    fb.hidden = false;
  }
}

/**
 * 🏁 영상 보상 → 💰 + 🔶 영어스톤 (2026-10-06 v197 🔶3 → v201 길이별 items.VIDEO_TIERS: 짧은 💰50 🔶3 · 중간 💰100 🔶5 · 긴 💰200 🔶8
 * → v263 🎤 말해 본 문장이 눈금(VIDEO_STEPS 25·50·75·90%)을 넘을 때마다 🔶을 나눠, 💰는 90%에 한 번 — items.videoOwed).
 * 마지막 문장만 끝내도 뜨는 🏁 여행 끝과 다르다. 받기는 저장된 프로필로 판정하는 트랜잭션(눈금마다 한 번).
 * 저장이 안 되면 말없이 넘어가고 다음 문장에서 다시 — 앱을 닫으면 다음에 열 때 📦 창이 챙긴다.
 * 다른 말(🔥·목표·🏁·🎤 연속)이 떠 있으면 비고 나서(sayWhenFree) — 말 칸은 하나라 덮이면 아이가 못 본다
 */
function maybeVideoStone() {
  const it = state.item;
  if (!it || state.parentMode || state.videoStoneBusy) return;
  const v = { id: it.id, total: state.cues.length, pct: videoPct(track.saidCount(state.cues), state.cues.length) }; // 🎤 말해 본 문장으로 (v253 — ⏭로 넘긴 문장은 빠진다)
  const step = VIDEO_STEPS.filter((s) => v.pct >= s).pop() || 0;
  const at = `${it.id}:${step}`;
  if (!step || state.videoStoneFor === at) return;
  if (!videoStoneOwed(v)) { state.videoStoneFor = at; return; }
  state.videoStoneBusy = true;
  receiveVideoStones([v]).then((r) => {
    if (r.ok || r.why === 'done') state.videoStoneFor = at;
    if (!r.ok) return;
    const n = (r.items && r.items[STONE_ENGLISH.id]) || 0;
    const got = [r.coins ? `💰 +${r.coins}` : '', n ? `${STONE_ENGLISH.emoji} ${STONE_ENGLISH.ko} +${n}` : ''].filter(Boolean).join(' · ');
    if (r.coins) { updateLevelChip(); pulseChip('coin-chip'); } // 코인은 저장된 프로필에 이미 들어갔다 — 칩만 새로
    updateSaidCounter(); // 받은 눈금을 🔶로
    // 말하기 확인을 안 하는 줄로 채웠을 수도 있으니 "따라 했어요" · 기준은 이상 (Codex 65차 #7)
    if (step >= VIDEO_STONE.pct) sayWhenFree(`🏁 「${it.title}」 영상 보상! 문장의 ${VIDEO_STONE.pct}% 이상을 따라 했어요 ${got}`, 6000, () => sfx.success());
    else sayWhenFree(`🎤 「${it.title}」 문장의 ${step}%를 따라 했어요! ${got}`, 5000, () => sfx.success());
  }).catch(() => {}).finally(() => { state.videoStoneBusy = false; });
}

/** 🏁 마지막 문장을 완료 → 도착 연출 (세션당 한 번). 보너스 ⚡·💰는 콘텐츠당 한 번, 부모 모드는 연출만 */
function celebrateJourney(showOnly) {
  if (state.journeyCelebrated || !state.item) return;
  state.journeyCelebrated = true;
  burstConfetti();
  sfx.success();
  if (showOnly || state.parentMode || state.item.journeyDone) {
    showPlayerMessage('🏁 여행 끝! 끝까지 다 봤어요', 5000);
    return;
  }
  state.item.journeyDone = Date.now();
  updateItem(state.item.id, { journeyDone: state.item.journeyDone }).catch(() => {});
  awardXp(XP.journey);
  awardCoins(COIN.journey);
  showPlayerMessage(`🏁 여행 끝! 끝까지 다 봤어요 ⚡+${XP.journey} 💰+${COIN.journey}`, 6000);
  setTimeout(() => dropMushroom('여행을 끝까지 했어요'), 6200);
}

// ───────────────────── 전체 대사 목록 ─────────────────────

function renderScriptList() {
  const ol = $('script-list');
  ol.innerHTML = '';
  state.cues.forEach((cue, i) => {
    const li = document.createElement('li');
    // 📍 끝낸 문장은 듣기 먼저여도 목록에 영어를 늘 보인다 (v474 — 영상을 다시 열면 지난번에 끝낸 문장까지 가려져 하던 곳을 못 찾았다)
    li.className = 'script-item' + (track.isMastered(cue) ? ' star' : '') + (isDoneCue(i) ? ' revealed' : '');
    li.dataset.idx = i;
    const en = document.createElement('div');
    en.className = 'en';
    en.textContent = cue.en;
    li.appendChild(en);
    if (cue.ko) {
      const ko = document.createElement('div');
      ko.className = 'ko';
      ko.textContent = cue.ko;
      li.appendChild(ko);
    } else {
      // 한글 자막이 없는 영상은 가린 줄이 통째로 빈칸이었다 — 듣기 먼저로 가린 동안만 이 한 줄 (v474 · CSS가 보이고 숨긴다)
      const hold = document.createElement('div');
      hold.className = 'hold';
      hold.textContent = '👂 들으면 보여요';
      li.appendChild(hold);
    }
    // 💖 줄마다 고르기 — 줄을 누르면 그 문장으로 가므로 버튼 클릭은 줄까지 올라가지 않게
    const fav = document.createElement('button');
    fav.type = 'button';
    fav.className = 'script-fav';
    fav.title = '내 문장';
    paintFav(fav, track.isFav(cue));
    fav.addEventListener('click', (e) => { e.stopPropagation(); toggleFav(i); });
    li.appendChild(fav);
    li.addEventListener('click', () => goTo(i));
    ol.appendChild(li);
  });
}

// ───────────────────── 💖 내 문장 ─────────────────────

/** 💖 버튼 하나 칠하기 — 고른 문장은 💖, 아니면 ♡ (Emoji 12 이하 태블릿에서도 보이는 글자) */
function paintFav(btn, on) {
  btn.dataset.state = on ? 'on' : 'off';
  btn.textContent = on ? FAV_ICON : '♡';
}

/** 영상 화면 💖 칩 — 지금 문장 기준 (문장이 바뀔 때마다 highlightScript가 부른다) */
function updateFavChip() {
  const cue = state.cues[state.idx];
  const b = $('btn-fav');
  const on = !!cue && track.isFav(cue);
  b.dataset.state = on ? 'on' : 'off';
  b.textContent = `${on ? FAV_ICON : '♡'} 내 문장`;
}

/**
 * 💖 i번 문장을 내 문장으로 고르기/빼기 — 고르는 것 자체에는 보상이 없다(눌러서 캐는 길이 없게).
 * 고른 문장은 🔁 복습·✍️ 받아쓰기·에세이에 먼저 나온다. 👀 부모 모드는 아이 기록이 아니라 쉰다.
 */
function toggleFav(i) {
  const cue = state.cues[i];
  if (!cue) { showPlayerMessage('▶ 문장을 틀면 그 문장을 💖 담을 수 있어요', 2500); return; } // 영상을 열고 아직 안 튼 때(idx -1)
  if (state.parentMode) { showPlayerMessage('👀 그냥 보기 중에는 💖 고르기가 쉬어요', 2500); return; }
  const on = track.setFav(cue, !track.isFav(cue));
  track.flush(); // 5초를 기다리지 않는다 — 고르고 바로 앱을 닫아도 남게
  updateFavChip();
  const mark = $('script-list').querySelector(`.script-item[data-idx="${i}"] .script-fav`);
  if (mark) paintFav(mark, on);
  showPlayerMessage(on ? `${FAV_ICON} 내 문장에 담았어요 — 복습·받아쓰기·에세이에 먼저 나와요` : '내 문장에서 뺐어요', 2500);
}

function highlightScript() {
  updateFavChip();
  const ol = $('script-list');
  const prev = ol.querySelector('.script-item.active');
  if (prev) prev.classList.remove('active');
  const cur = ol.querySelector(`.script-item[data-idx="${state.idx}"]`);
  if (cur) {
    cur.classList.add('active');
    if (state.enRevealed) cur.classList.add('revealed');
    // scrollIntoView는 페이지 전체를 스크롤시켜 화면이 튀므로 목록 컨테이너만 스크롤
    const top = cur.offsetTop; // .script-list이 position:relative 라서 목록 기준 좌표
    const bottom = top + cur.offsetHeight;
    if (top < ol.scrollTop || bottom > ol.scrollTop + ol.clientHeight) {
      ol.scrollTo({ top: top - ol.clientHeight / 2 + cur.offsetHeight / 2, behavior: 'smooth' });
    }
  }
}

// ───────────────────── 반복/속도/섀도잉 버튼 ─────────────────────

function cycleRepeat() {
  if (state.parentMode) { showPlayerMessage('👀 그냥 보기 중에는 반복이 쉬어요', 2500); return; }
  state.repeatIdx = (state.repeatIdx + 1) % REPEATS.length;
  state.repeatCount = 0;
  updateChips();
  savePrefs();
}

function cycleSpeed() {
  state.speedIdx = (state.speedIdx + 1) % SPEEDS.length;
  video.playbackRate = SPEEDS[state.speedIdx];
  updateChips();
  savePrefs();
}

function toggleShadow() {
  if (state.parentMode) { showPlayerMessage('👀 그냥 보기 중에는 섀도잉이 쉬어요', 2500); return; }
  state.shadow = !state.shadow;
  if (!state.shadow) cancelShadowWait();
  updateChips();
  savePrefs();
}

function updateChips() {
  const r = REPEATS[state.repeatIdx];
  const repeatBtn = $('btn-repeat');
  repeatBtn.dataset.state = r > 0 ? 'on' : 'off';
  if (r === 0) $('repeat-label').textContent = '끔';
  else if (r === Infinity) $('repeat-label').textContent = '∞';
  else $('repeat-label').textContent = `${state.repeatCount + 1}/${r}`;

  const sp = SPEEDS[state.speedIdx];
  $('speed-label').textContent = `${sp === 1 ? '1.0' : String(sp)}x`;
  $('btn-speed').firstChild.textContent = sp < 1 ? '🐢 ' : sp > 1 ? '🐇 ' : '🚶 ';

  $('btn-shadow').dataset.state = state.shadow ? 'on' : 'off';
  // 👨‍👩‍👦 부모 모드: 상단에 칩, 반복·섀도잉 칩은 흐리게
  $('parent-chip').hidden = !state.parentMode;
  $('btn-fs').hidden = !state.parentMode || !bigSupported(); // 📺 크게 보기는 그냥 보기에서만 (v459)
  updateGoalChip();
  updateLevelChip();
  updatePartnerChip();
  repeatBtn.classList.toggle('parent-off', state.parentMode);
  $('btn-shadow').classList.toggle('parent-off', state.parentMode);
}

// ───────────────────── 키보드 (PC 테스트용) ─────────────────────

function onKeyDown(e) {
  if ($('view-player').hidden) return;
  if (state.puzzleCue || state.catchOpen || state.battleOpen || state.reviewOpen || state.essayOpen || state.matchOpen || state.grammarOpen) return; // 퍼즐·잡기·배틀·복습·에세이·단어 잇기·📝 쪽지 화면 중에는 플레이어 단축키 무시
  if (state.testOpen) return; // 📝 영상 시험 창(v430)이 떠 있는 동안에도 — Space·←→·Esc가 창 뒤 영상을 움직이지 않게
  if (state.filmOpen) return; // 🎬 (v485)
  // 버튼·요약·링크에 포커스가 있으면 그 요소의 기본 동작(Space/Enter로 누르기)을 살린다 (Codex #5)
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SUMMARY' || tag === 'A') return;
  if (e.target && e.target.isContentEditable) return;
  switch (e.key) {
    case ' ': e.preventDefault(); onPlayButton(); break;
    case 'ArrowLeft': e.preventDefault(); step(-1); break;
    case 'ArrowRight': e.preventDefault(); step(1); break;
    case 'r': case 'R': cycleRepeat(); break;
    case 's': case 'S': cycleSpeed(); break;
    case 'd': case 'D': toggleShadow(); break;
    case 'Escape': closePlayer(); break;
    default: break;
  }
}

// ───────────────────── 진행 저장 / 화면 꺼짐 방지 ─────────────────────

function scheduleSave(immediate = false) {
  if (!state.item || state.idx < 0) return;
  clearTimeout(state.saveTimer);
  const doSave = () => updateItem(state.item.id, { lastCue: state.idx }).catch(() => {});
  if (immediate) doSave();
  else state.saveTimer = setTimeout(doSave, 1500);
}

async function acquireWakeLock() {
  if (!('wakeLock' in navigator) || state.wakeLock || state.wakeLockPending) return;
  state.wakeLockPending = true;
  try {
    const lock = await navigator.wakeLock.request('screen');
    // 요청이 끝나기 전에 플레이어가 닫히거나 정지됐으면 바로 해제
    if (!state.open || video.paused) { lock.release().catch(() => {}); return; }
    state.wakeLock = lock;
    lock.addEventListener('release', () => { if (state.wakeLock === lock) state.wakeLock = null; });
  } catch { /* 지원 안 하거나 거부 */ } finally {
    state.wakeLockPending = false;
  }
}

function releaseWakeLock() {
  if (state.wakeLock) { state.wakeLock.release().catch(() => {}); state.wakeLock = null; }
}

// ───────────────────── 설정 ─────────────────────

function loadSettings() {
  const defaults = { mergeSentences: true, shadowFactor: 2, resultPause: 3, listenFirst: 3, speakCheck: true, hideEnWhileSpeaking: true, dailyGoal: 20, puzzleEvery: 10, grammarNote: true, sfx: true, vibrate: true, bgm: true, hp: true, reviewCount: REVIEW_COUNT, essayMinutes: ESSAY_MINUTES, essayCount: ESSAY_COUNT, rereadMode: 'missed',
    // ⏳ 하루 과목별 시간 제한 (2026-09-27, 아버님) — 켜짐이 기본. 지워도 이 값으로 돌아올 뿐 시간이 늘지 않는다
    timeLimit: true, timeWeekday: TIME_MIN.weekday, timeWeekend: TIME_MIN.weekend, timeKorean: KOREAN_MIN.weekday, timeMusic: MUSIC_MIN.weekday, // 🎹 음악 40분 (v402)
    // ⏳ 시간 연장권 — 과목마다 하루 최대 (2026-10-01, 아버님 "이대로 진행"). 0이면 아이가 못 쓴다
    timeExtMax: EXTEND_MAX,
    // 🎮 게임기 미니 게임 판 (v307 → 2026-10-23 v328, 아버님) — 과목을 합친 공부 15분에 1판 · 하루 12판까지
    gameMin: GAME_MIN, gameCap: GAME_CAP,
    fishMin: FISH_DAY_MIN, // 🎣 학습 낚시터 하루 분 (v366, 아버님 기본안 20분)
    isleMin: FISH_DAY_MIN, // 🏝️ 섬 탐험 하루 분 (v456, 아버님 「추천대로」 20분 — 낚시터와 같은 값)
    stockOn: true, stockCap: STOCK_CAP, // 🏦 포켓몬 증권시장 (v319) — 🔒 부모가 끄기·투자 한도
    seasonOn: true, // ❄️ 계절 꾸미기 (v461) — 홈 화면만 · 태블릿이 느리면 끈다 · season.js가 같은 localStorage에서 읽는다
    vietOn: false, // 🏮 베트남 꾸미기 (v480) — 홈 화면만 · 켜면 계절 대신 · season.js가 같은 localStorage에서 읽는다
    wxCity: '', // 🌦️ 날씨 이벤트 도시 (v462) — ''면 꺼짐 · wx.js CITIES id · wxview.js가 같은 localStorage에서 읽는다(도시만 — 집 주소 아님)
    cloudBackup: false, // ☁️ 이 기기를 매일 백업 (v361) — 처음엔 꺼짐 · 진우 태블릿에서만 켠다 · cloudbackup.js가 같은 localStorage에서 읽는다
    // 🔢 수학 숫자판 (2026-10-01) — 켜짐이 기본. math.js가 같은 localStorage에서 읽는다
    mathPad: true };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('shincoach.settings') || '{}') || {}; } catch { saved = {}; }
  const s = { ...defaults, ...saved };
  // 🔁 복습 회차를 3 → 5문항으로 **한 번만** 올린다 (2026-09-23).
  // ⚙ 설정은 기기별 localStorage라, 기본값만 바꾸면 이미 저장된 태블릿에는 아무 일도 안 일어난다.
  // 그렇다고 매번 덮으면 아버님이 3으로 되돌려도 다시 5가 되므로, 올렸다는 표시를 남기고 한 번만.
  if (!s.reviewBumped) {
    if (s.reviewCount === 3) s.reviewCount = 5;
    s.reviewBumped = true;
    try { localStorage.setItem('shincoach.settings', JSON.stringify(s)); } catch { /* 무시 */ }
  }
  // 🎮 게임 판 규칙을 바꾼다 (2026-10-23 v328, 아버님 "15분에 한 판 · 하루 12판") — 옛 기본값(20분 · 과목마다 2판)이 저장된 태블릿도 **한 번만** 새 값으로.
  //   분은 옛 기본값 20일 때만(일부러 고친 값은 그대로) · 상한은 뜻이 바뀌어(과목마다 → 하루) 0판(게임기 쉼)만 두고 새 값으로
  if (!s.gameRule328) {
    if (Number(s.gameMin) === 20) s.gameMin = GAME_MIN;
    if (Number(s.gameCap) !== 0) s.gameCap = GAME_CAP;
    s.gameRule328 = true;
    try { localStorage.setItem('shincoach.settings', JSON.stringify(s)); } catch { /* 무시 */ }
  }
  // 🏦 투자 한도 기본값 30 → 40% (v351, 아버님 「가진 것의 40%로 늘려서 디폴트 값으로」) — 옛 기본값 30이 저장된 태블릿도 **한 번만** 40으로
  //   (다른 값을 고른 것은 그대로 · 그 뒤 아버님이 ⚙에서 30으로 되돌리면 그대로 30)
  if (!s.stockCap351) {
    if (Number(s.stockCap) === 30) s.stockCap = STOCK_CAP;
    s.stockCap351 = true;
    try { localStorage.setItem('shincoach.settings', JSON.stringify(s)); } catch { /* 무시 */ }
  }
  return s;
}

function saveSettings() {
  try { localStorage.setItem('shincoach.settings', JSON.stringify(settings)); } catch { /* 무시 */ }
}

/**
 * ⏳ 시계(timelimit.js)가 읽어 가는 ⚙ 설정 — app.js가 끼워 준다.
 * ★ 제한값은 기기별 localStorage다. 아이가 지워도 **기본값(평일 60·주말 120)** 으로 돌아올 뿐 시간이 늘지 않는다.
 * ★ 👨‍👩‍👦 부모 모드(그냥 보기)에서는 세지 않는다 — 아버님이 같이 보신 30분이 아이 시간에서 깎이면 억울하다.
 *   (부모 모드는 ⚙ 설정 → 🔒 비밀번호로만 켜진다 — 아이가 이걸로 시간을 늘릴 수는 없다)
 */
export function timeLimitConf() {
  return {
    off: settings.timeLimit === false || state.parentMode === true,
    min: { weekday: Number(settings.timeWeekday), weekend: Number(settings.timeWeekend) },
    minKorean: { weekday: Number(settings.timeKorean), weekend: Number(settings.timeKorean) }, // 📚 국어 — 날마다 같은 값
    minMusic: { weekday: Number(settings.timeMusic ?? MUSIC_MIN.weekday), weekend: Number(settings.timeMusic ?? MUSIC_MIN.weekday) }, // 🎹 음악 — 날마다 같은 값 (v402)
    extMax: extMaxOf(settings.timeExtMax),
    gameMin: gameMinOf(settings.gameMin), gameCap: gameCapOf(settings.gameCap), // 🎮 게임 판 (v307)
    fishMin: fishMinOf(settings.fishMin), // 🎣 학습 낚시터 하루 분 (v366 — lakeview.fishMinNow가 읽는다)
    isleMin: fishMinOf(settings.isleMin), // 🏝️ 섬 탐험 하루 분 (v456 — isleview.isleMinNow가 읽는다 · 낚시터와 같은 보기)
  };
}

/** 🏦 포켓몬 증권시장 설정 (v319) — 꺼 두면 홈의 🏦가 숨고 주문을 못 낸다(가진 주식은 그대로) · 투자 한도 %는 정한 보기 가운데서만 */
export function stockConf() {
  return { on: settings.stockOn !== false, cap: stockCapOf(settings.stockCap) };
}

/** ⏳ 분 입력 — 0~600만 받고, 비었거나 이상하면 기본값 */
function clampMin(v, fallback) {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(600, n);
}

/** ⏳ ⚙ 설정 아래 "오늘 얼마나 했는지" 한 줄 — 부모가 제일 먼저 보고 싶은 것 */
function renderTimeToday() {
  const p = $('set-time-today');
  if (!p) return;
  const d = todayDaily();
  const t = new Date();
  const key = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  const min = { weekday: clampMin($('set-time-weekday').value, TIME_MIN.weekday), weekend: clampMin($('set-time-weekend').value, TIME_MIN.weekend) };
  const kor = clampMin($('set-time-korean').value, KOREAN_MIN.weekday);
  const mus = clampMin($('set-time-music').value, MUSIC_MIN.weekday);
  const parts = [];
  for (const [s, ko] of [['math', '🔢 수학'], ['english', '🎤 영어'], ['korean', '📚 국어'], ['music', '🎹 음악']]) {
    const st = statusOf(d, s, key, s === 'korean' ? { weekday: kor, weekend: kor } : s === 'music' ? { weekday: mus, weekend: mus } : min);
    const more = [st.bonus ? `+${Math.round(st.bonus / 60)}분 더 줌` : '', st.extN ? `⏳ 연장권 ${st.extN}개 +${st.extN * EXTEND_MIN}분` : ''].filter(Boolean);
    const extra = more.length ? ` (${more.join(' · ')})` : '';
    parts.push(`${ko} ${fmtUsed(st.used)} / ${fmtUsed(st.total)}${extra}`);
  }
  p.textContent = `오늘 — ${parts.join(' · ')}`;
}

/** 🎮 ⚙ 설정 아래 게임 판 한 줄 (v307) — 지금 칸에 적힌 분·판으로 셈한다(저장 전에도 바로 보이게) */
function renderGameToday() {
  const p = $('set-game-today');
  if (!p) return;
  try { p.textContent = gameTodayLine({ min: gameMinOf($('set-game-min').value), cap: gameCapOf($('set-game-cap').value) }); } catch { p.textContent = ''; }
}
/** 🎣 ⚙ 설정 아래 낚시터 한 줄 (v366) — 지금 칸에 적힌 분으로 셈한다 · 화면 모듈은 이때 불러온다 */
function renderLakeToday() {
  const p = $('set-fish-today');
  if (!p) return;
  import('./lakeview.js').then((m) => m.lakeTodayLine(fishMinOf($('set-fish-min').value))).then((t) => { p.textContent = t; }).catch(() => { p.textContent = ''; });
}

/** 🏝️ ⚙ 설정 아래 섬 탐험 한 줄 (v456) — 지금 칸에 적힌 분으로 셈한다 · 화면 모듈은 이때 불러온다 */
function renderIsleToday() {
  const p = $('set-isle-today');
  if (!p) return;
  import('./isleview.js').then((m) => m.isleTodayLine(fishMinOf($('set-isle-min').value))).then((t) => { p.textContent = t; }).catch(() => { p.textContent = ''; });
}

function initSettingsDialog() {
  $('set-merge').checked = settings.mergeSentences;
  $('set-shadow-factor').value = String(Number(settings.shadowFactor)); // 옵션 value와 표기를 맞춘다 ("2.0"이면 선택이 안 됨)
  $('set-result-pause').value = String(Number(settings.resultPause));
  $('set-listen-first').value = String(settings.listenFirst);
  $('set-goal').value = String(settings.dailyGoal);
  $('set-puzzle').value = String(settings.puzzleEvery);
  $('set-grammar').checked = settings.grammarNote !== false;
  $('set-review').value = String(settings.reviewCount);
  $('set-essay').value = String(Number(settings.essayMinutes));
  $('set-reread').value = String(settings.rereadMode);
  $('set-sfx').checked = settings.sfx;
  $('set-bgm').checked = settings.bgm;
  $('set-vibrate').checked = settings.vibrate;
  $('set-hp').checked = settings.hp;
  setSfxEnabled(settings.sfx);
  setBgmEnabled(settings.bgm);
  setGameBgmEnabled(settings.bgm);
  setVibrateEnabled(settings.vibrate);
  $('set-speak').checked = settings.speakCheck;
  $('set-hide-en').checked = settings.hideEnWhileSpeaking;
  $('set-close').addEventListener('click', () => $('dlg-settings').close());
  // 🎮 게임 판 (v307) — 칸을 바꾸면 한 줄을 바로 다시 · 🔒 오늘 +1판(이미 비밀번호를 지나 설정에 들어왔다 · 두 번 눌러 두 판 주지 않게 끈다)
  for (const id of ['set-game-min', 'set-game-cap']) $(id).addEventListener('change', renderGameToday);
  $('set-game-bonus').addEventListener('click', async () => {
    const b = $('set-game-bonus');
    b.disabled = true;
    try { await grantPlay(); } catch { /* 저장 실패 — 한 줄이 그대로 */ } finally { b.disabled = false; renderGameToday(); }
  });
  // 🎣 학습 낚시터 (v366) — 분을 바꾸면 한 줄을 바로 다시 · 🔒 오늘 +10분(두 번 눌러 20분 주지 않게 끈다)
  $('set-fish-min').addEventListener('change', renderLakeToday);
  $('set-fish-bonus').addEventListener('click', async () => {
    const b = $('set-fish-bonus');
    b.disabled = true;
    try { await (await import('./lakeview.js')).grantLakeTime(); } catch { /* 저장 실패 — 한 줄이 그대로 */ } finally { b.disabled = false; renderLakeToday(); }
  });
  // 🏝️ 섬 탐험 (v456) — 낚시터와 같은 꼴 · 🔒 오늘 +10분(두 번 눌러 20분 주지 않게 끈다)
  $('set-isle-min').addEventListener('change', renderIsleToday);
  $('set-isle-bonus').addEventListener('click', async () => {
    const b = $('set-isle-bonus');
    b.disabled = true;
    try { await (await import('./isleview.js')).grantIsleTime(); } catch { /* 저장 실패 — 한 줄이 그대로 */ } finally { b.disabled = false; renderIsleToday(); }
  });
  $('set-puzzle-try').addEventListener('click', () => { $('dlg-settings').close(); startPuzzleNow(); });
  $('set-review-try').addEventListener('click', () => { $('dlg-settings').close(); startReviewNow(); });
  $('set-essay-try').addEventListener('click', () => { $('dlg-settings').close(); startEssayNow(); });
  // 🔒 포켓몬 데려가기 — 이미 비밀번호를 지나 설정에 들어왔지만, 되돌릴 수 없는 일이라 taken.js에서 한 번 더 묻는다
  $('set-take').addEventListener('click', () => { $('dlg-settings').close(); if (onTakeTool) onTakeTool(); });
  $('set-rarity-reset').addEventListener('click', () => {
    const n = resetRarity();
    $('dlg-settings').close();
    showPlayerMessage(n ? `⭐ 포켓몬 ${n}마리의 등급을 원래대로 되돌렸어요` : '⭐ 옮긴 등급이 없어요', 4000);
  });
  $('set-catch-try').addEventListener('click', () => { unlock(); $('dlg-settings').close(); startCatchPractice(); });
  $('set-battle-try').addEventListener('click', () => { unlock(); $('dlg-settings').close(); startBattlePractice(); });
  // 🔊 한국어 읽어 주기 확인 (v244 — 📚 🎧 듣고 답하기 준비 · 기록 안 함 · 창은 그대로 두고 결과를 아래 줄에)
  // 확인하는 동안 단추를 끄고, 마지막 확인의 결과만 적는다(겹친 확인·창을 닫았다 연 뒤의 옛 결과가 새 결과를 덮지 않게, Codex 56차)
  $('set-tts-try').addEventListener('click', () => {
    const btn = $('set-tts-try');
    const note = $('set-tts-note');
    const seq = ++ttsSeq;
    const mine = () => seq === ttsSeq;
    btn.disabled = true;
    note.textContent = '🔊 읽는 중…';
    import('./speakko.js').then((m) => m.ttsCheck().then((r) => { if (mine()) note.textContent = m.ttsCheckLine(r); }))
      .catch((e) => { if (mine()) note.textContent = `⚠️ 확인하지 못했어요 — ${(e && e.message) || e}`; })
      .finally(() => { if (mine()) btn.disabled = false; });
  });
  $('form-settings').addEventListener('submit', (e) => {
    e.preventDefault();
    setParentMode($('set-parent').checked); // 저장하지 않음 (앱을 다시 열면 학습 모드)
    const mergeChanged = settings.mergeSentences !== $('set-merge').checked;
    settings.mergeSentences = $('set-merge').checked;
    settings.shadowFactor = Number($('set-shadow-factor').value);
    settings.resultPause = Number($('set-result-pause').value);
    settings.listenFirst = Number($('set-listen-first').value);
    settings.dailyGoal = Number($('set-goal').value);
    updateGoalChip();
    settings.puzzleEvery = Number($('set-puzzle').value);
    settings.grammarNote = $('set-grammar').checked; // 📝 문법 쪽지 (v349)
    if (!settings.grammarNote) state.grammarPending = false;
    settings.reviewCount = Number($('set-review').value);
    updateReviewChip(); // 🔁 ⚙에서 복습을 끄면 윗줄 단추도 바로 숨는다 (v472)
    settings.essayMinutes = Number($('set-essay').value);
    settings.rereadMode = $('set-reread').value;
    if (settings.puzzleEvery === 0) state.puzzlePool = [];
    settings.sfx = $('set-sfx').checked;
    settings.bgm = $('set-bgm').checked;
    settings.vibrate = $('set-vibrate').checked;
    settings.hp = $('set-hp').checked;
    setSfxEnabled(settings.sfx);
    setBgmEnabled(settings.bgm); // 저장하면 바로 (전에는 앱을 다시 켜야 들었다 — v335에서 함께)
    setGameBgmEnabled(settings.bgm);
    setVibrateEnabled(settings.vibrate);
    settings.speakCheck = $('set-speak').checked;
    settings.hideEnWhileSpeaking = $('set-hide-en').checked;
    // ⏳ 시간 제한 — 0분도 뜻이 있어서(오늘은 쉬는 날) 0은 그대로 두고, 비었거나 이상한 값만 기본값으로
    settings.timeLimit = $('set-timelimit').checked;
    settings.timeWeekday = clampMin($('set-time-weekday').value, TIME_MIN.weekday);
    settings.timeWeekend = clampMin($('set-time-weekend').value, TIME_MIN.weekend);
    settings.timeKorean = clampMin($('set-time-korean').value, KOREAN_MIN.weekday);
    settings.timeMusic = clampMin($('set-time-music').value, MUSIC_MIN.weekday); // 🎹 음악 (v402)
    settings.timeExtMax = extMaxOf($('set-time-ext').value);
    settings.gameMin = gameMinOf($('set-game-min').value); // 🎮 게임 판 (v307)
    settings.gameCap = gameCapOf($('set-game-cap').value);
    settings.fishMin = fishMinOf($('set-fish-min').value); // 🎣 학습 낚시터 (v366)
    settings.isleMin = fishMinOf($('set-isle-min').value); // 🏝️ 섬 탐험 (v456)
    settings.stockOn = $('set-stock-on').checked; // 🏦 증권시장 (v319)
    settings.stockCap = stockCapOf($('set-stock-cap').value);
    settings.seasonOn = $('set-season-on').checked; // ❄️ 계절 꾸미기 (v461)
    settings.vietOn = $('set-viet-on').checked; // 🏮 베트남 꾸미기 (v480)
    settings.wxCity = $('set-wx-city').value; // 🌦️ 날씨 이벤트 도시 (v462 — 목록에 없는 값이면 wx.cityById가 꺼짐으로 읽는다)
    settings.mathPad = $('set-mathpad').checked;
    const cloudWasOn = settings.cloudBackup === true;
    settings.cloudBackup = $('set-cloud').checked; // ☁️ 자동 백업 (v361)
    if (!settings.hideEnWhileSpeaking) state.speakHideEn = 'none'; // 끄면 대기 중이던 숨김도 해제
    if (settings.listenFirst === 0) state.enRevealed = true;
    applySubVisibility();
    updateChips();
    saveSettings();
    $('dlg-settings').close();
    import('./season.js').then((m) => m.mountSeason()).catch(() => {}); // ❄️ 켜고 끈 것을 바로 홈에 (저장한 설정을 읽어 간다 · v461)
    import('./wxview.js').then((m) => m.wxSettingsSaved()).catch(() => {}); // 🌦️ 도시를 바꿨으면 오늘 날씨를 다시 (v462)
    // ☁️ 방금 켰으면 바로 한 번 (저장한 설정을 읽어 간다 · 실패해도 조용히 — 까닭은 📊·⚙에)
    if (!cloudWasOn && settings.cloudBackup) import('./cloudbackup.js').then((m) => m.autoBackup()).catch(() => {});
    if (mergeChanged && state.open && state.item) { // 영상이 닫혀 있으면 다음에 열 때 새 설정으로 만든다 — 비운 대사 목록을 닫힌 채 다시 채우지 않게 (v451)
      rebuildCues(); // 문장 합치기 설정이 바뀌면 큐 다시 구성
    }
  });
}

// ───────────────────── 설정 비밀번호 ─────────────────────

// 비밀번호는 평문 대신 SHA-256 해시로 보관 (코드가 공개 저장소에 있으므로)
const SETTINGS_PIN_HASH = 'e614c56a130dd5c63280ed4f4fce9a3aa8e9dc875840db6bdea32aaf29abc0cf';

async function sha256Hex(text) {
  if (window.crypto && window.crypto.subtle && window.TextEncoder) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return null; // 구형 브라우저: 해시 불가
}

async function checkPin(pin) {
  const h = await sha256Hex(pin);
  if (h !== null) return h === SETTINGS_PIN_HASH;
  // 해시를 못 만드는 환경에서는 간단한 변형 비교 (평문 노출 최소화)
  return pin.split('').reverse().join('') === '7190';
}

let pinCallback = null;
let pinBad = null; // 틀릴 때마다 (🎹 「다 쳤어요」 어른 확인 — 📤 비밀번호 틀림 · v417)
let pinReq = 0; // 요청 번호 — 비밀번호를 견주는(비동기) 사이 취소·Esc·다른 요청이 오면 옛 결과는 버린다 (Codex 221차 P2-2)
const PIN_TITLE = '🔒 부모님 비밀번호';

/**
 * 부모 비밀번호 확인 후 onOk 실행 (설정·학습 기록 공용)
 * opt (v417 — 🎹 「✋ 피아노로 다 쳤어요」 어른 확인): title·lead 창 머리 글 · onBad 비밀번호가 틀릴 때마다 — 없으면 늘 그대로
 */
export function requirePin(onOk, opt = {}) {
  pinReq += 1;
  pinCallback = onOk;
  pinBad = typeof opt.onBad === 'function' ? opt.onBad : null;
  const dlg = $('dlg-pin');
  const input = $('pin-input');
  const err = $('pin-error');
  $('pin-title').textContent = opt.title || PIN_TITLE;
  const lead = $('pin-lead');
  lead.textContent = opt.lead || '';
  lead.hidden = !opt.lead;
  input.value = '';
  err.textContent = '';
  dlg.showModal();
  setTimeout(() => input.focus(), 50);
}

function openSettings() {
  requirePin(() => {
    renderDiag();
    $('set-parent').checked = state.parentMode;
    // ⏳ 여는 순간의 값으로 — initSettingsDialog는 앱 시작 때 한 번뿐이라 "오늘"이 0분으로 굳는다
    $('set-timelimit').checked = settings.timeLimit !== false;
    $('set-time-weekday').value = String(Number(settings.timeWeekday));
    $('set-time-weekend').value = String(Number(settings.timeWeekend));
    $('set-time-korean').value = String(Number(settings.timeKorean ?? KOREAN_MIN.weekday));
    $('set-time-music').value = String(Number(settings.timeMusic ?? MUSIC_MIN.weekday)); // 🎹 음악 (v402)
    $('set-time-ext').value = String(extMaxOf(settings.timeExtMax));
    $('set-game-min').value = String(gameMinOf(settings.gameMin)); // 🎮 게임 판 (v307)
    $('set-game-cap').value = String(gameCapOf(settings.gameCap));
    $('set-fish-min').value = String(fishMinOf(settings.fishMin)); // 🎣 학습 낚시터 (v366)
    $('set-isle-min').value = String(fishMinOf(settings.isleMin)); // 🏝️ 섬 탐험 (v456)
    $('set-stock-on').checked = settings.stockOn !== false; // 🏦 증권시장 (v319)
    $('set-stock-cap').value = String(stockCapOf(settings.stockCap));
    $('set-season-on').checked = settings.seasonOn !== false; // ❄️ 계절 꾸미기 (v461)
    $('set-viet-on').checked = settings.vietOn === true; // 🏮 베트남 꾸미기 (v480)
    $('set-wx-city').value = typeof settings.wxCity === 'string' ? settings.wxCity : ''; // 🌦️ 날씨 이벤트 (v462 — 목록에 없는 값이면 빈 칸)
    if ($('set-wx-city').value !== (settings.wxCity || '')) $('set-wx-city').value = '';
    $('set-wx-line').textContent = '';
    import('./wxview.js').then((m) => m.wxParentLine()).then((t) => { $('set-wx-line').textContent = t; }).catch(() => {}); // 🌦️ 오늘 받은 날씨 · 모은 조각 · 받은 옷 (부모만)
    $('set-mathpad').checked = settings.mathPad !== false;
    $('set-cloud').checked = settings.cloudBackup === true; // ☁️ 자동 백업 (v361) — 아래 한 줄은 이 기기의 마지막 백업
    $('set-cloud-note').textContent = '';
    import('./cloudbackup.js').then((m) => {
      const p2 = (n) => String(n).padStart(2, '0');
      $('set-cloud-note').textContent = m.backupLineNow((t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; });
    }).catch(() => {});
    renderTimeToday();
    renderGameToday();
    renderLakeToday();
    renderIsleToday();
    ttsSeq++; // 🔊 아직 안 끝난 지난 확인은 결과를 적지 않는다
    $('set-tts-note').textContent = ''; // 🔊 지난번 확인 결과는 지운다
    $('set-tts-try').disabled = false;
    $('dlg-settings').showModal();
  });
}
/** 🔊 한국어 읽어 주기 확인의 차례 — 마지막 확인만 결과 줄에 (Codex 56차) */
let ttsSeq = 0;

function initPinDialog() {
  $('pin-cancel').addEventListener('click', () => { pinReq += 1; $('dlg-pin').close(); });
  $('dlg-pin').addEventListener('cancel', () => { pinReq += 1; }); // Esc로 닫음 — 견주던 결과도 버린다
  $('form-pin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('pin-input');
    // 누른 때의 요청 · 그 요청의 콜백 — 견주는 사이 바뀌면 버린다(옛 비밀번호로 새 요청을 승인하거나 새 요청의 틀림으로 세지 않게 · 두 번 눌러도 한 번)
    const req = pinReq;
    const cb = pinCallback;
    const bad = pinBad;
    const ok = await checkPin(input.value.trim());
    if (req !== pinReq || !$('dlg-pin').open) return;
    if (!ok) {
      $('pin-error').textContent = '비밀번호가 틀렸어요';
      input.value = '';
      input.focus();
      if (bad) { try { bad(); } catch { /* 기록만 */ } }
      return;
    }
    pinReq += 1;
    pinCallback = null;
    pinBad = null;
    $('dlg-pin').close();
    if (cb) cb();
  });
}
