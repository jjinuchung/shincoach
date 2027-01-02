// ⚡ 경험치·레벨·포켓몬 잡기 규칙 + 아이 프로필(IndexedDB 'profile' 스토어, 백업에 포함)
// 프로필에는 💰 코인·🎒 가방(items)·포켓몬별 꾸밈(mons: gear·dye)도 들어 있음 (규칙·카탈로그는 items.js)
// 위쪽은 순수 규칙(테스트 가능), 아래쪽은 프로필 저장/갱신
import {
  getProfile, applyProfileDelta, applyHpChange, applyBattleLoss, applyPurchase, claimUnlockBase, markGiftGiven, giftGivenRule, applyBuyEgg, applyEggDay, applyEggSeen, applyShiny,
  applyLevelUp, applyEvolve, applyGear, applyPartner, updateMathAndProfile, mergeProfileDelta,
  hpChangeRule, battleLossRule, purchaseRule, normalizeUnlockBase, gearRule,
  applyTakeMons, applyTakenSeen, // 🔒 부모가 데려가기 (2026-09-28)
  applyExtend, // ⏳ 시간 연장권 (2026-10-01)
  applyUnshiny, // ⚪ 이로치 빼기 (2026-10-04)
  applyFuse, applyUnfuse, applyRenameFusion, // 🔀 퓨전 (2026-10-04, 🏪 5일장)
  applyTrade, // 🤝 교환 상인 (2026-10-05, 🏪 2단계)
  applyParcel, // 📦 아빠의 구호품 (2026-10-05)
  applyVideoStones, // 🏁 영상 끝까지 → 🔶 (2026-10-06)
  applySpeakStone, // 🎤 따라 말하기 → 🔶 (2026-10-15 v263)
  applyEssaySayStone, // ✍️ 에세이 고친 문장 🎤 통과 → 🔶 (2026-10-22 v318)
  applySell, // 💰 5일장 팔기 (2026-10-05)
  applyCandyLevelUp, // 🍬 사탕으로 레벨업 (2026-10-17)
  applyUnmega, unmegaRule, applyDyeTx, dyeRule, // 💠 메가스톤 빼기 · 🎨 염색 — 저장된 기록으로 (Codex 32차 #1·#2)
  applyTeraTx, teraRule, // 💎 테라스탈타입 바꾸기 (테라 판)
  applyRocketSteal, applyRocketWin, applyRocketAdmit, applyRocketStep, // 🚀 로켓단 습격 (2026-10-09) — 저장이 안 되면 메모리로 잇지 않는다 (Codex 43차 #2)
  applyHouseRule, copyHouse, // 🏠 진우네 집 (2026-10-10)
  applyDailyDelta, // 📈 국어 읽기 날마다 합계 (2026-10-22 v314)
  evolveRule, copyRestsDone, // 💊 회복 캡슐 — 깜짝 진화 · 받은 휴식 (2026-10-10)
} from './db.js';
import { houseOf, leftOf, houseShape, furnMax } from './house.js'; // 🏠 진우네 집 규칙 (순수)
import { copyAvatar, wearBuyRule } from './avatar.js'; // 🧑 진우 캐릭터 (순수) · 🎒 낚시 채비 가게 옷 사기(v368)
import { copyPlay, playRule, gameEndRule, bestOf, fastOf, recKey, playOf } from './homeplay.js'; // 🎮 일상 행동 · 미니 게임 끝(v307) · ⏱️ 가장 빠른 시간(v339) (순수)
import { ssokProgress } from './ssokworld.js'; // 🌀 쏙쏙 여섯 땅 진행 읽기 (v440 — 순수)
import { copyPhotos, photosOf, takePhotoRule, hangRule } from './photo.js'; // 📸 액자 사진 (v384 · 순수)
import { copyGuest, arriveRule, guestPlayRule, guestNow as guestNowOf } from './guest.js'; // 🐾 손님 포켓몬 (v385 · 순수)
import { copyCook, cookRule, cookGiveRule, cookKeepRule, cookEatRule, cookGiveBoxRule } from './cook.js'; // 🍳 주방 요리 (v452 · 🍱 보관 v465 · 순수)
import { copyIsle, shellRule as isleShellRule, caveRule as isleCaveRule, doneRule as isleDoneRule, spotRule as isleSpotRule, pickRule as islePickRule, matesRule as isleMatesRule } from './isle.js'; // 🏝️ 섬 탐험 (v456 · 순수)
import { bossAnswerRule as isleBossAnswerRule, bossTakeRule as isleBossTakeRule, bossGiveBackRule as isleBossGiveBackRule, bossHeldRule as isleBossHeldRule } from './isle.js'; // 🏆 섬 지킴이 대결 (v476)
import { copyWx } from './wx.js'; // ❄️🌧️ 날씨 이벤트 (v462 · 순수)
import { copyBday, bdaySeenRule, bdayPickRule } from './bday.js'; // 🎂 생일 파티 (v453 · 순수)
import { copyHall, hallOpenRule, hallPickRule } from './hall.js'; // 🏆 명예의 전당 (v490 · 순수)
import { fireGiftRule } from './fire.js'; // 🔥 30일·60일 선물 (v455 · 순수)
import { moveBlocksTrip, moveStartRule, moveAnswerRule, moveSwapRule, moveEventRule, moveGiftRule, movePickRule, moveFurnRule, moveEndRule } from './moveday.js'; // 🚚 이사 대작전 (v397 — 순수)
import { copyJourney, startRule as jrStartRule, answerRule as jrAnswerRule, swapRule as jrSwapRule, homeRule as jrHomeRule, pickRule as jrPickRule, eventRule as jrEventRule } from './journey.js'; // 🎒 포켓몬 대여행 (v341, 순수) · 구역 이벤트 (v362)
import { copyAqua, aquaTierRule, aquaBuyRule, aquaPutRule, aquaTakeRule, aquaSlotRule } from './aquarium.js'; // 🐠 진우 아쿠아리움 (v399 — 순수)
import { copyTour, tourEndRule, bookRule as tourBookRule } from './aquatour.js'; // 🎟️ 아쿠아리움 손님 맞이 (v401 — 순수)
import { copyPiano, pianoOf, tapRule as pianoTapRule, listenRule as pianoListenRule, monsDueRule as pianoMonsDueRule, stoneDueRule as pianoStoneDueRule, musicTakeRule, musicGiveBackRule, musicJudgedRule, musicThrowsLeft } from './piano.js'; // 🎹 음악 과목 (v402 — 순수 · v404 음악 포켓몬 · v429 🎯 잡기 기회)
import { copyLake, catchRule as lakeCatchRule, friendRule as lakeFriendRule, mythRule as lakeMythRule, workRule as lakeWorkRule, gearBuyRule as lakeGearRule, pickRule as lakePickRule, gearOf as lakeGearOf } from './fishing.js'; // 🎣 학습 낚시터 도감·💰 · 🎒 채비·고른 물가(v368) (순수)
import { copyEnTest, enTestOf, enTestRule, enTakeRule, enGiveBackRule, enThrowsLeft as enLeftOf, enDayKey } from './entest.js'; // 🎬 영어 영상 시험 칸·💰·🎯 영어 잡기 장부 (v430 — 순수)
import { copyFilm, filmOf, draftRule as filmDraftRule, finishRule as filmFinishRule } from './film.js'; // 🎬 영화 감상문 (v485 — 순수)
import { enTestsNow } from './entestsync.js'; // 🎬 시험이 있는 영상 제목 (v430 — 받아 둔 사본 · 화면 없음)
import { restStartRule, restCancelRule, restClaimRule, rollLuck, expOf } from './rest.js'; // 💊 회복 캡슐 규칙 (순수)
import { korFinishRule, missOf, qMissOf, readsOf, throwsOf, pendingOf, korTakeRule, korGiveBackRule, korDayDelta } from './korean.js'; // 📚 국어 별·💰 규칙 · 📈 날마다 합계(v314) (순수)
import { korWordsRule, wordsOf, wordDaysOf } from './korwords.js'; // 🔤 국어 낱말 칸·보상 (순수)
import { ballOf, wordsToday, korPrizeKey } from './korwords.js'; // 🎯 오늘 판 기회 그리기용 · 📤 별 받은 글 판정 칸 (v422)
import { mergeWordDays } from './korwords.js'; // 🖊️ 논술 한 날 = 생활·📰 신문 합집합 (v428)
import { dayNum } from './korean.js'; // 🎯 오늘 판 기회 그리기용 (v422)
import { spellFinishRule, spellSeenOf } from './spell.js'; // 🔤 진우 철자 노트 — 진도·💰 (v356 · 순수)
import { korPuzzleRule } from './korpuzzle.js'; // 🧩 국어 글 퍼즐 칸·보상 (순수 — 낱말 칸과 같은 꼴)
import { matchedOf, korMatchRule } from './kormatch.js'; // 🔤 국어 낱말 이어 주기 — 이은 낱말 (v329, 순수)
import { dripOf, dripStartRule } from './kordrip.js'; // 📦 새 국어 글 하루 두 편 — 묶음 시작 날 (v320, 순수)
import { nonsulRule, nonsulTakeRule, nonsulGiveBackRule, reasonAddRule } from './nonsul.js'; // 🖊️ 논술 칸·보상·잡기 기회 (v303 — 퍼즐과 같은 꼴, 잡기 기회는 따로) · 💡 내 이유 한 줄 (v355)
import { lettersOf, letterStartRule, letterSeenRule, letterSendRule, letterReplyRule, letterReadRule, letterOpenRule } from './letters.js'; // 📮 포켓몬 편지 (v351 — 순수 · v360 선물 열기)
import { grammarRule, knownOf, seenOf, gMissOf, diagOf, giftOf, rngFrom, videoSeenOf } from './grammar.js'; // 📝 영어 문법 칸·💰·🎁 깜짝 포켓몬 (v348 — 순수 · v349 영상 사이 쪽지 — 진단 칸은 옛 기록 병합에만)
import { writeAddRule, writeReplyRule, writeReadRule, writesOf } from './korwrite.js'; // ✍️ 국어 서술형 (순수)
import { copyFusions, fusionHeld, parseFusionId, byFusionNo } from './fusion.js';
import { copyTrades, offerFor, tradesOn, TRADER_COUNT } from './trade.js';
import { milesOf, mileMons, mileRule, mileSoldOn, MILE } from './mileage.js'; // 💳 마일리지 (v495 — 순수)
import { copySales, sellableMons, sellableItems, monsSoldOn, salesOn, SELL_MON_MAX } from './sell.js';
import { itemById, HP, GOLDEN, POKEBALL, KEYSTONE, MEGASTONE, MUSHROOM, SOUP_MUSHROOMS, costOf, STONES, SHINY_STONE, STONE_MATH, extenderOf, videoOwed, shinyUsesLeft, TRUE_GOLD, TRUE_GOLD_CHANCE } from './items.js';
import { activeEgg, newEgg, unseenHatched } from './egg.js';
import { canEvolve, capReason, evoOf, evoAt, haveOf, levelCapOf, lvOf, nextCost, soleEvo, stoneIdFor, takenOf, takenUnseen, fusedOf, fledOf, tradedOf, soldOf, rocketHeldOf, candyOf, candyCost, MAX_LV } from './evolve.js';
import { stealables, pickTarget, hideout } from './rocket.js'; // 🚀 로켓단 습격 규칙 (순수)
import { anchorFor, shinyUrl, subjectOf, isUltraBeast, isLegendary, isUnlocked, ROSTER, isLetterMon, isMusicMon, formsOf, formUrl } from './pokemon.js';
import { ZYG_ID, zygOf, zygFindRule, zygFormRule, zygFormOf, zygPerfect, CORE_FORM_URL } from './zygarde.js'; // 🟢 지가르데 셀 모으기 (v352 — 순수)
import { zMoveOf, ZRING_ID } from './ztera.js'; // ⚡ Z기술 — 💍·Z크리스탈로 이 포켓몬이 쓸 Z (Z 판 · 순수, 아무것도 import하지 않음)
import { teraTypeOf, TERA_ORB_ID, TERA_SHARD_ID } from './tera.js'; // 💎 테라스탈타입 (테라 판 · 순수 — journey·montypes만)
import { setNoDot } from './sprite.js'; // 🟢 10%폼 지가르데는 도트 대신 일러스트 (5세대 도트는 50%폼뿐 — v352)
import { findVoucher, GIVEN_BY_DAD } from './unlock.js';

// ── 경험치 ──
export const XP = {
  puzzle: [30, 20, 10], // 퍼즐 정답: 틀린 횟수 0/1/2번
  match: [30, 20, 10],  // 🔤 단어 이어 주기: 틀린 횟수 0번 / 1~2번 / 3번 이상 (다섯 쌍이라 계단을 넓게)
  puzzleRevealed: 3,    // 3번 틀려 정답 공개
  done: 2,              // 문장 하나 완료 (하루에 문장당 한 번)
  speak: 3,             // 말하기 통과
  speakStar: 5,         // 말하기 ⭐(80%↑) 통과
  recatch: 10,          // 이미 잡은 포켓몬을 또 잡음 (보너스)
  goal: 30,             // 오늘의 목표(문장 수) 달성
  journey: 50,          // 🏁 콘텐츠 마지막 문장까지 도착 (콘텐츠당 한 번)
};

// ── 연속 학습일(스트릭) ──
export const STREAK_MIN_DONE = 5; // 하루에 문장 5개 이상 완료해야 "학습한 날"

/** 날짜 문자열 YYYY-MM-DD → 하루 전 */
function prevDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d - 1);
  const p = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
}

/** 어제까지의 연속 학습일 수 (오늘은 제외 — 오늘 채웠는지는 호출하는 쪽이 더함) */
export function streakBefore(dailyList, today, minDone = STREAK_MIN_DONE) {
  const ok = new Set((dailyList || []).filter((d) => d && d.date !== today && (d.doneKeys || []).length >= minDone).map((d) => d.date));
  let n = 0;
  let day = prevDay(today);
  while (ok.has(day)) { n++; day = prevDay(day); }
  return n;
}

/** 오늘까지 n일 연속일 때 보너스 XP: 10, 15, 20 … 최대 40 */
export function streakBonus(streak) {
  return Math.min(40, 10 + 5 * (Math.max(1, streak) - 1));
}

/** level → level+1 에 필요한 XP: Lv1→2 100, 레벨마다 +40 */
export function xpForLevel(level) {
  return 100 + 40 * (Math.max(1, level) - 1);
}

/** 레벨 L에 도달하는 데 필요한 누적 XP (Lv1 = 0) */
export function xpToReach(level) {
  let sum = 0;
  for (let l = 1; l < level; l++) sum += xpForLevel(l);
  return sum;
}

/** 누적 XP → { level, into(이번 레벨에서 쌓은 XP), need(레벨업까지 필요 총량) } */
export function levelFromXp(totalXp) {
  let level = 1;
  let rest = Math.max(0, Math.floor(totalXp || 0));
  while (rest >= xpForLevel(level)) { rest -= xpForLevel(level); level++; }
  return { level, into: rest, need: xpForLevel(level) };
}

/** 퍼즐 결과 → XP */
export function puzzleXp(result) {
  if (!result || !result.solved) return XP.puzzleRevealed;
  return XP.puzzle[Math.min(result.wrong || 0, XP.puzzle.length - 1)];
}

/** 🔤 단어 이어 주기 결과 → 경험치 (한 번에 다 맞추면 가장 많이) */
export function matchXp(wrong) {
  const w = Math.max(0, Math.floor(Number(wrong) || 0));
  return XP.match[w === 0 ? 0 : (w <= 2 ? 1 : 2)];
}

// ── 희귀도 ──
export const RARITY = [
  null,
  { stars: '⭐', label: '흔함', base: 0.45 },
  { stars: '⭐⭐', label: '보통', base: 0.30 },
  { stars: '⭐⭐⭐', label: '희귀', base: 0.15 },
  { stars: '⭐⭐⭐⭐', label: '전설', base: 0.03 },
  // 🌌 울트라비스트 — 별이 아니라 **따로 선 등급**이다 (아버님 2026-09-27: "울트라비스트만 따로 관리").
  // 다른 차원에서 온 존재라 ⭐ 체계 밖에 둔다. base는 희귀와 같지만 실제 확률은 ⚪ 비스트볼이 정한다
  // (보통 볼 ×0.1 = 2.6% / 비스트볼 ×5 = 90%, xp.ballChance)
  { stars: '🌌', label: '울트라비스트', base: 0.15, ub: true },
  // ⏳ 패러독스 (v424 — 진우 신청 · 아버님 「추천대로」) — 🌌처럼 ⭐ 밖에 선 칸이지만 **보여 주는 칸**이다.
  // 아빠가 옮긴 포켓몬만 들고(mons[id].para), 도감 칸·이름표만 바뀐다. 잡기 확률·값·교환·배틀은 원래 ⭐ 등급(rarityOf) 그대로 —
  // 옮기기만으로 잡기가 쉬워지거나 어려워지지 않게. 그래서 base가 없다(셈에 안 씀 · rarityOf는 이 번호를 돌려주지 않는다)
  { stars: '⏳', label: '패러독스', para: true },
];

/** 🌌 울트라비스트 등급 번호 — "희귀 이상"류 규칙이 이 등급을 빨아들이지 않게 이름으로 쓴다 */
export const RARITY_UB = 5;
/** ⏳ 패러독스 칸 번호 (v424) — 보여 주는 등급(shownRarity)에만 나온다 */
export const RARITY_PARA = 6;
/** ⭐ 별로 매기는 보통 등급인가 (아이가 등급을 신청할 수 있는 범위) */
export const STAR_RARITIES = [1, 2, 3, 4];
// 명단(pokemon.js ROSTER) 확장 시 여기도 추가. 등급 없으면 보통(2)
// 등급은 "잡기 어려움" — 아래로 갈수록 적어야 한다 (흔함 36 > 보통 32 > 희귀 24 > 전설 8).
// 전설을 26마리나 두면 전설이 흔해져서 특별하지 않다 (아버님 지적) → 상징적인 8마리만 남기고
// 준전설은 희귀로, 나머지는 보통으로 내렸다. 명단에서 빼지는 않았으므로 잡은 포켓몬은 그대로 있다.
export const RARITY_IDS = {
  1: [1, 4, 7, 152, 155, 158, 393, 39, 52, 54, 58, 104, 129,
      172, 194, 280, 179, 37, 35, 63, 92, 66, 116, 187, 220, 19,
      // 1세대 인기 최종진화·이브이 6형제 — 아이가 자주 보는 얼굴이라 쉽게 만나게
      134, 135, 136, 196, 197, 700, 59, 68, 65, 142,
      // 2026-09-20 추가분 — PokeAPI 포획률 120 이상 (캐터피·구구·디그다·마릴·비버니·요테리·우르…)
      10, 16, 50, 60, 74, 79, 81, 161, 183, 216, 228, 263, 311, 312, 399, 403, 417, 418, 427, 506, 572, 587, 607, 613,
      661, 674, 679, 702, 714, 744, 759, 761, 777, 831, 835, 872, 877, 915, 921, 926, 940, 957,
      // 🔢 수학 전용 (2026-09-22) 포획률 ≥120 60
      17, 20, 21, 27, 41, 43, 56, 77, 96, 100, 111, 120, 163, 170, 191, 201, 204, 206, 209, 231, 261, 262, 276, 287, 293, 300, 304, 320, 328, 361, 396, 404, 415, 420, 431, 449, 453, 507, 509, 519, 551, 580, 595, 627, 659, 662, 667, 677, 710, 731, 736, 742, 749, 819, 827, 833, 856, 924, 938, 967,
      // 🧬 줄기를 잇는 중간 단계 중 포획률 ≥120 (2026-09-27)
      11, 75, 180, 281, 329,
      // 📚 국어 전용 (2026-10-11) 흔함 60
      270, 271, 273, 274, 363, 364, 355, 290, 291, 366, 412, 532, 535, 536, 540, 541, 543, 544, 577, 574, 582, 583, 599, 602, 524, 525, 664, 665, 669, 670, 824, 825, 837, 838, 859, 860, 840, 928, 929, 932, 933, 13, 14, 29, 30, 165, 167, 177, 218, 223, 401, 422, 425, 434, 436, 451, 456, 459, 511, 513,
      // 🖊️ 논술 전용 (2026-10-20) 흔함 40
      69, 70, 265, 266, 268, 406, 315, 439, 23, 46, 48, 72, 84, 86, 88, 98, 109, 118, 278, 285, 307, 309, 325, 333, 343, 353, 360, 517, 605, 296, 297, 322, 323, 341, 342, 504, 505, 684, 685, 327,
      // 📮 편지 전용 (2026-10-27) 흔함 9
      213, 313, 314, 352, 357, 370, 556, 676, 931,
      // 🎹 음악 전용 (2026-11-09) 흔함 20
      433, 527, 965, 753, 960, 531, 548, 692, 963, 919, 974, 971, 942, 917, 918, 734, 735, 843, 844, 950],
  2: [25, 133, 175, 143, 131, 94, 26, 95, 113,
      2, 5, 8, 447, 12, 147, 246, 123, 125, 137, 148, 91,
      212, 257, 260,
      // 전설에서 내려온 것 (준전설보다 한 단계 아래)
      888, 889, 380, 381, 386, 645, 646, 800, 890,
      // 2026-09-20 추가분 — 포획률 45~119 (스타터·꼬지모·헤라크로스·밀탱크·딥상어동·조로아·드라꼰…)
      185, 214, 241, 252, 255, 258, 390, 443, 501, 570, 653, 722, 725, 813, 885, 909,
      // 🔢 수학 전용 (2026-09-22) 포획률 45~119 45
      38, 55, 64, 105, 115, 128, 127, 93, 156, 159, 169, 184, 199, 229, 247, 256, 259, 319, 350, 371, 372, 387, 391, 394, 444, 461, 470, 471, 498, 571, 625, 634, 614, 656, 657, 697, 701, 728, 745, 776, 816, 884, 849, 912, 1000,
      // 🧬 줄기를 잇는 중간 단계 중 포획률 45~119 (2026-09-27)
      42, 67, 176, 253, 305, 499, 502, 654, 680, 726, 729, 814, 817, 886, 913,
      // 📚 국어 전용 (2026-10-11) 보통 45
      495, 496, 650, 651, 810, 811, 356, 292, 367, 368, 413, 414, 533, 578, 575, 600, 603, 782, 783, 841, 842, 1011, 935, 166, 168, 178, 219, 224, 402, 423, 426, 435, 437, 452, 457, 460, 512, 514, 138, 139, 140, 141, 408, 409, 225,
      // 🖊️ 논술 전용 (2026-10-20) 보통 30
      108, 114, 193, 207, 240, 126, 122, 636, 222, 24, 47, 49, 73, 85, 87, 89, 99, 110, 119, 279, 286, 308, 310, 326, 334, 344, 354, 202, 518, 606,
      // 📮 편지 전용 (2026-10-27) 보통 20
      235, 351, 479, 337, 338, 335, 594, 618, 621, 631, 703, 707, 741, 764, 765, 771, 775, 780, 845, 875,
      // 🎹 음악 전용 (2026-11-09) 보통 15
      358, 528, 966, 754, 961, 985, 870, 549, 693, 964, 975, 972, 943, 973, 991],
  3: [6, 9, 3, 130, 448, 658, 778, 248, 282, 445, 149, 373, 376, 887, // 149 망나뇽은 전설이 아니라 600족(마기라스·한카리아스급) — 아이 지적으로 수정
      // 전설조(3신조·기타 전설) — 전설만큼은 아니어도 귀하게
      144, 145, 146, 251, 483, 484, 487, 643, 644, 716,
      132, 359, // 2026-09-20 추가분 중 포획률 45 미만 — 메타몽(35)·앱솔(30)
      // 🔢 수학 전용 (2026-09-22) 포획률 <45 또는 3단계 최종형(스타터·600족) 30
      34, 36, 76, 157, 160, 181, 208, 254, 330, 306, 375, 392, 395, 405, 468, 500, 503, 635, 612, 655, 681, 706, 727, 730, 815, 818, 823, 908, 914, 998,
      // 📚 국어 전용 (2026-10-11) 희귀 30
      497, 652, 812, 272, 275, 365, 477, 534, 537, 542, 545, 579, 576, 584, 601, 604, 526, 666, 671, 784, 826, 839, 861, 1019, 930, 934, 936, 937, 15, 31,
      // 🖊️ 논술 전용 (2026-10-20) 희귀 20
      71, 463, 465, 469, 198, 430, 472, 467, 267, 269, 407, 866, 441, 458, 226, 637, 774, 864, 227, 369,
      // 📮 편지 전용 (2026-10-27) 희귀 1
      962,
      // 🎹 음악 전용 (2026-11-09) 희귀 10
      1005, 1021, 920, 984, 987, 990, 1006, 1009, 1010, 1020
],
  // 🌌 울트라비스트 11 (2026-09-27) — ⭐ 등급 밖의 제 등급. 원작에서도 전설이 아니다(is_legendary: false)
  5: [793, 794, 795, 796, 797, 798, 799, 803, 804, 805, 806],
  4: [150, 151, 384, 249, 250, 382, 383, 493, // 가장 상징적인 8마리만 전설
      // 🔢 수학 전용 (2026-09-22) 전설·환상 15 — 수학에서만 만나는 전설이 있어야 도감이 수학으로 끈다
      243, 244, 245, 379, 385, 491, 492, 494, 717, 791, 792, 807, 893, 1007, 1008,
      // 📚 국어 전용 (2026-10-11) 전설·환상 15
      480, 481, 482, 488, 490, 648, 638, 639, 640, 785, 786, 787, 788, 801, 802,
      // 🖊️ 논술 전용 (2026-10-20) 전설·환상 10
      377, 378, 486, 641, 642, 647, 718, 719, 720, 721,
      // 🎹 음악 전용 (2026-11-09) 전설·환상 5
      891, 892, 898, 1017, 1024,
      // 🎂 생일 선물 (2026-12-16 v453) 전설 3
      485, 1002, 894,
      // 🏆 명예의 전당 (2027-01-01 v490) 환상 3
      649, 809, 1025],
};
const rarityById = {};
for (const r of Object.keys(RARITY_IDS)) for (const id of RARITY_IDS[r]) rarityById[id] = Number(r);

/** 포켓몬 id → 희귀도 1~4 (명단에 없으면 2) */
export function rarityOf(id) {
  return rarityIn(profile, id);
}

/** 그 프로필에서의 등급 — 부모가 옮긴 등급(mons[id].rarity)까지. 🤝 교환 판정은 저장된 프로필로 이것을 쓴다 (Codex 31차 #1) */
export function rarityIn(pf, id) {
  const fixed = pf && pf.mons && pf.mons[id] && pf.mons[id].rarity;
  return isRarity(fixed) ? fixed : (rarityById[id] || 2);
}

function isRarity(r) {
  return Number.isInteger(r) && r >= 1 && r <= 4;
}
/** 아이가 신청할 수 있는 값 — ⭐ 넷 + ⏳ 패러독스 (v424) */
function isAsk(r) {
  return isRarity(r) || r === RARITY_PARA;
}

/** 보여 주는 등급 (v424) — 아빠가 ⏳ 패러독스로 옮겼으면 RARITY_PARA, 아니면 rarityOf. 도감 칸·이름표에만 쓰고 셈(확률·값·교환)엔 rarityOf */
export function shownRarity(id) {
  return shownIn(profile, id);
}
export function shownIn(pf, id) {
  const m = pf && pf.mons && pf.mons[id];
  return m && m.para === 1 ? RARITY_PARA : rarityIn(pf, id);
}

// ── ⭐ 등급 옮기기: 아이가 신청하고 부모가 📊에서 승인한다 ──
// 등급은 곧 잡기 확률이라(흔함 45% … 전설 3%) 아이 마음대로 내리면 잡기의 긴장감이 사라진다.
// 그래서 아이는 "이건 다른 등급 같아요"를 남기고, 부모가 보고 결정한다.

/** 아이가 등급 신청 (같은 등급이면 신청을 지운다) · ⏳ 패러독스(RARITY_PARA)도 — 패러독스에 든 포켓몬이 ⭐를 고르면 패러독스에서 빼 달라는 신청 (v424) */
export function askRarity(id, rarity) {
  if (!isAsk(rarity)) return null;
  const m = profile.mons[id] || (profile.mons[id] = {});
  if (rarity === shownRarity(id)) delete m.rarityAsk;
  else m.rarityAsk = rarity;
  addDelta({ mons: { [id]: { rarityAsk: m.rarityAsk || null } } });
  return m.rarityAsk || null;
}

/** 이 포켓몬에 대해 아이가 신청해 둔 등급 (없으면 null) */
export function rarityAskOf(id) {
  const m = profile.mons && profile.mons[id];
  return m && isAsk(m.rarityAsk) ? m.rarityAsk : null;
}

/** 지금 신청 중인 것 [{ id, from, to }] (부모 화면용) — from은 보여 주는 등급(⏳ 패러독스면 RARITY_PARA) */
export function listRarityAsks() {
  const out = [];
  for (const [id, m] of Object.entries(profile.mons || {})) {
    if (m && isAsk(m.rarityAsk)) out.push({ id: Number(id), from: shownRarity(Number(id)), to: m.rarityAsk });
  }
  return out.sort((a, b) => a.id - b.id);
}

/**
 * 부모가 결정: ok면 그 등급으로 옮기고, 아니면 신청만 지운다.
 * ⏳ 패러독스로 옮기면 para만 — ⭐(셈)는 그대로 · 패러독스에서 ⭐로 옮기면 para를 빼고 그 ⭐로 (v424)
 */
export function decideRarity(id, ok) {
  const m = profile.mons[id];
  if (!m || !isAsk(m.rarityAsk)) return null;
  const to = m.rarityAsk;
  delete m.rarityAsk;
  // 바뀌는 칸만 저장한다 — 오래된 창의 거절이 다른 창에서 승인한 ⏳·⭐를 그 창이 기억하는 옛 값으로 덮지 않게 (Codex 227차 P2-1)
  //   거절 = 신청만 지움 · ⏳ 승인 = para만(옮긴 ⭐는 안 건드림) · ⭐ 승인 = 그 ⭐ + para 빼기
  const patch = { rarityAsk: null };
  if (ok && to === RARITY_PARA) { m.para = 1; patch.para = 1; }
  else if (ok) { delete m.para; m.rarity = to; patch.para = null; patch.rarity = to; }
  addDelta({ mons: { [id]: patch } });
  return ok ? to : null;
}

// ── ⭐ 메가진화 · 거다이맥스 ──
// 메가진화: 🔑 키스톤(트레이너, 하나면 충분) + 💠 메가스톤(포켓몬에게 끼움, 빼면 가방으로 돌아옴)
// 거다이맥스: 🍄 다이버섯 10개로 만든 🍲 다이스프를 먹인 포켓몬만 (한 번 먹으면 계속)

/** 🔑 키스톤을 가지고 있는지 (메가진화의 전제) */
export function hasKeystone() {
  return itemCount(KEYSTONE.id) > 0;
}

/** 💠 이 포켓몬이 메가스톤을 끼고 있는지 */
export function hasMegaStone(id) {
  const m = profile.mons[id];
  return !!(m && m.mega);
}

/** 🍲 이 포켓몬이 다이스프를 먹었는지 (거다이맥스 가능) */
export function hasGmax(id) {
  const m = profile.mons[id];
  return !!(m && m.gmax);
}

/** 💠 메가스톤 끼우기 / 빼기 (가방에서 빠지고, 빼면 돌아온다 — 장식과 같은 규칙) */
export async function equipMega(id, on) {
  const m = profile.mons[id] || (profile.mons[id] = {});
  if (on) {
    if (m.mega) return true;
    if (itemCount(MEGASTONE.id) <= 0) return false; // 빠른 거르기
    // 💠 메가스톤 하나로 두 창에서 둘 다 끼우지 않게 트랜잭션 안에서 판정
    const cost = { items: { [MEGASTONE.id]: 1 } };
    const gain = { mons: { [id]: { mega: true } }, monOnce: { id, key: 'mega' } };
    const r = await runProfileOp(() => applyPurchase(cost, gain), (pf) => purchaseRule(pf, cost, gain));
    return r.ok || r.why === 'owned';
  }
  if (!m.mega) return true;
  // 💠 빼기도 저장된 기록으로 (Codex 32차 #1) — 다른 창이 먼저 뺐으면 돌려주지 않는다 (메가스톤 복제 → 💰 팔기로 300씩 끝없이)
  const r = await runProfileOp(() => applyUnmega(id), (pf) => unmegaRule(pf, id));
  return !!(r && (r.ok || r.why === 'none'));
}

/** 🍄 다이버섯 얻기 (하루 상한은 부르는 쪽에서 — track이 날짜를 안다) */
export function gainMushroom(n = 1) {
  if (n <= 0) return itemCount(MUSHROOM.id);
  addDelta({ items: { [MUSHROOM.id]: n } });
  profile.items[MUSHROOM.id] = (profile.items[MUSHROOM.id] || 0) + n;
  return itemCount(MUSHROOM.id);
}

/** 🍲 다이스프 만들어 먹이기 — 버섯 10개 소모, 그 포켓몬은 계속 거다이맥스할 수 있다 */
export async function makeSoup(id) {
  if (itemCount(MUSHROOM.id) < SOUP_MUSHROOMS) return false; // 빠른 거르기
  const m = profile.mons[id] || (profile.mons[id] = {});
  if (m.gmax) return false;
  // 🍄 열 개를 두 창에서 나눠 쓰지 못하게 트랜잭션 안에서 판정
  const cost = { items: { [MUSHROOM.id]: SOUP_MUSHROOMS } };
  const gain = { mons: { [id]: { gmax: true } }, monOnce: { id, key: 'gmax' } };
  const r = await runProfileOp(() => applyPurchase(cost, gain), (pf) => purchaseRule(pf, cost, gain));
  return r.ok || r.why === 'owned';
}

/** ⚙ 등급 초기화: 옮긴 것과 신청을 모두 없앰 (원래 등급으로) · ⏳ 패러독스로 옮긴 것도 (v424) */
export function resetRarity() {
  let n = 0;
  for (const [id, m] of Object.entries(profile.mons || {})) {
    if (!m || (!isRarity(m.rarity) && !isAsk(m.rarityAsk) && m.para !== 1)) continue;
    delete m.rarity;
    delete m.rarityAsk;
    delete m.para;
    addDelta({ mons: { [id]: { rarity: null, rarityAsk: null, para: null } } });
    n++;
  }
  return n;
}

/**
 * 잡힐 확률 = 기본 확률 × 볼 배율 × (1 + 레벨×5%), 최대 90%
 * (🌟 황금 볼은 배율 2배 + 상한도 95% — 희귀·전설에서 티가 나야 "황금"이다)
 */
export function catchChance(rarity, level, mult = 1, cap = 0) {
  const base = (RARITY[rarity] || RARITY[2]).base;
  const limit = cap || (mult > 1 ? 0.95 : 0.9);
  return Math.min(limit, base * mult * (1 + 0.05 * Math.max(1, level)));
}

/**
 * 🌌 울트라비스트에게 보통 볼을 던졌을 때의 배수 — 원작 그대로 "거의 안 통한다"(약 0.1배).
 * ⚪ 비스트볼(it.ub)만 제대로 든다. 이게 울트라비스트를 특별하게 만드는 장치다 (등급이 아니라 **잡는 방식**)
 */
export const UB_PENALTY = 0.1;

/**
 * 이 볼로 던졌을 때 잡힐 확률 (마스터볼은 반드시 잡는다).
 * @param {boolean} [isUB] 🌌 울트라비스트인가 — 보통 볼은 ×0.1, ⚪ 비스트볼은 ×5
 */
export function ballChance(ballId, rarity, level, isUB = false) {
  const b = itemById(ballId) || POKEBALL;
  if (b.sure) return 1; // 🟣 마스터볼은 울트라비스트도 확실히 잡는다 (원작도 그렇다)
  const mult = (b.mult || 1) * (isUB ? (b.ub || UB_PENALTY) : 1);
  return catchChance(rarity, level, mult, b.cap || 0);
}

export function rollCatch(chance, rng = Math.random) {
  return rng() < chance;
}

// ── 프로필 (아이 한 명) ──

// coins: 지금 가진 코인 / coinsEarned: 지금까지 번 코인(통계) / items: { 아이템id: 개수 } / mons: { 포켓몬id: { gear, dye, hp } } / partner: 🤝 파트너 포켓몬 id
const EMPTY = () => ({ id: 'me', xp: 0, caught: {}, throws: 0, catches: 0, coins: 0, coinsEarned: 0, items: {}, mons: {}, partner: null, eggs: [], fusions: {}, trades: {}, parcels: {}, sales: {}, rocketWon: 0, rocketLost: 0, rocketCur: null, rocketDone: {}, rocketLast: {}, restsDone: {}, korDone: {}, korMiss: {}, korQMiss: {}, korReads: [], korThrow: { earned: 0, used: 0, refunded: 0 }, korWords: {}, korWordDay: {}, korPuzzle: {}, korPuzzleDay: {}, korWrites: {}, nonsul: {}, nonsulDay: {}, nonsulNewsDay: {}, nonsulThrow: { earned: 0, used: 0, refunded: 0 }, grammar: {}, grammarDay: {}, grammarKnown: {}, grammarSeen: {}, grammarMiss: {}, grammarDiag: 0, grammarGift: { n: 0, day: 0, id: 0 }, grammarVideo: {}, letters: { start: 0, seen: {}, sent: [], star: 0 }, zyg: zygOf(null), updatedAt: 0 });
let profile = EMPTY();
/** 🟢 진우가 가진 지가르데의 모습 — '1' | '10' | '50' · 도감에 없으면 '50'(야생·상대 지가르데는 원작 그대로 · v359) */
function myZygForm() {
  return Number(profile.caught && profile.caught[ZYG_ID]) > 0 ? zygFormOf(profile.zyg) : '50';
}
setNoDot((id) => id === ZYG_ID && myZygForm() !== '50'); // 🟢 지금 프로필을 그때그때 본다 (5세대 도트는 50%폼뿐 — 1%·10%폼은 그림으로)
let loaded = false;
// 저장은 "증분"으로: 메모리에는 바로 반영하고, 아직 안 쓴 증분을 모아 한 트랜잭션에서 최신 저장값에 더함 (다른 창이 쓴 것도 보존)
// 수치(xp·coins…)와 개수(caught·items)는 더하고, mons는 포켓몬별로 덮어씀, partner는 정해지면 그 값으로
const emptyDelta = () => ({ xp: 0, throws: 0, catches: 0, coins: 0, coinsEarned: 0, caught: {}, items: {}, mons: {}, partner: undefined });
let pending = emptyDelta();
let flushChain = Promise.resolve();

function mergeDelta(into, d) {
  into.xp += d.xp || 0;
  into.throws += d.throws || 0;
  into.catches += d.catches || 0;
  into.coins += d.coins || 0;
  into.coinsEarned += d.coinsEarned || 0;
  for (const id of Object.keys(d.caught || {})) into.caught[id] = (into.caught[id] || 0) + d.caught[id];
  for (const id of Object.keys(d.items || {})) into.items[id] = (into.items[id] || 0) + d.items[id];
  for (const id of Object.keys(d.mons || {})) into.mons[id] = { ...(into.mons[id] || {}), ...d.mons[id] };
  if (d.partner !== undefined) into.partner = d.partner;
}

function isEmptyDelta(d) {
  return !d.xp && !d.throws && !d.catches && !d.coins && !d.coinsEarned && d.partner === undefined
    && !Object.keys(d.caught).length && !Object.keys(d.items).length && !Object.keys(d.mons).length;
}

/** 아직 저장소에 못 쓴 증분이 있나 — flushProfile이 실패하면 증분을 되돌려 두므로, 그 뒤 남아 있으면 저장이 안 된 것 (🆕 v425 Codex 228차 P2-1) */
export function profileUnsaved() {
  return !isEmptyDelta(pending);
}

function addDelta(d) {
  mergeDelta(pending, d);
  if (loaded) flushProfile();
}

function fromStored(p) {
  return { ...EMPTY(), ...p, ...(p.house ? { house: copyHouse(p.house) } : {}), ...(p.avatar ? { avatar: copyAvatar(p.avatar) } : {}), ...(p.homePlay ? { homePlay: copyPlay(p.homePlay) } : {}), ...(p.homePhotos ? { homePhotos: copyPhotos(p.homePhotos) } : {}), ...(p.homeGuest ? { homeGuest: copyGuest(p.homeGuest) } : {}), ...(p.cook ? { cook: copyCook(p.cook) } : {}), ...(p.bday ? { bday: copyBday(p.bday) } : {}), ...(p.hall ? { hall: copyHall(p.hall) } : {}), ...(p.isle ? { isle: copyIsle(p.isle) } : {}), ...(p.wx ? { wx: copyWx(p.wx) } : {}), ...(p.journey ? { journey: copyJourney(p.journey) } : {}), ...(p.fishing ? { fishing: copyLake(p.fishing) } : {}), ...(p.aquarium ? { aquarium: copyAqua(p.aquarium) } : {}), ...(p.aquaTour ? { aquaTour: copyTour(p.aquaTour) } : {}), ...(p.piano ? { piano: copyPiano(p.piano) } : {}), ...(p.enTest ? { enTest: copyEnTest(p.enTest) } : {}), ...(p.film ? { film: copyFilm(p.film) } : {}), ...(p.enThrow ? { enThrow: throwsOf(p.enThrow) } : {}), caught: { ...(p.caught || {}) }, items: { ...(p.items || {}) }, mons: { ...(p.mons || {}) }, eggs: (p.eggs || []).map((e) => ({ ...e, days: [...((e && e.days) || [])] })), giftsGiven: { ...(p.giftsGiven || {}) }, fusions: copyFusions(p.fusions), trades: copyTrades(p.trades), parcels: { ...(p.parcels || {}) }, restsDone: copyRestsDone(p.restsDone), korDone: copyRestsDone(p.korDone), korMiss: missOf(p.korMiss), korQMiss: qMissOf(p.korQMiss), korReads: readsOf(p.korReads), korThrow: throwsOf(p.korThrow), korWords: wordsOf(p.korWords), korWordDay: wordDaysOf(p.korWordDay), korPuzzle: wordsOf(p.korPuzzle), korPuzzleDay: wordDaysOf(p.korPuzzleDay), korWrites: writesOf(p.korWrites), nonsul: wordsOf(p.nonsul), nonsulDay: wordDaysOf(p.nonsulDay), nonsulNewsDay: wordDaysOf(p.nonsulNewsDay), nonsulThrow: throwsOf(p.nonsulThrow), grammar: wordsOf(p.grammar), grammarDay: wordDaysOf(p.grammarDay), grammarKnown: knownOf(p.grammarKnown), grammarSeen: seenOf(p.grammarSeen), grammarMiss: gMissOf(p.grammarMiss), grammarDiag: diagOf(p.grammarDiag), grammarGift: giftOf(p.grammarGift), grammarVideo: videoSeenOf(p.grammarVideo), letters: lettersOf(p.letters), zyg: zygOf(p.zyg), sales: copySales(p.sales), ...(p.miles ? { miles: milesOf(p.miles) } : {}) };
}

/** 저장소가 준 프로필을 메모리로 — 아직 못 쓴 몫은 얹어 둔다: 쓴 물건이 되살아나거나 번 코인이 사라져 보이지 않게 (v396 · Codex 199차) */
function adoptProfile(p) {
  profile = fromStored(p);
  if (!isEmptyDelta(pending)) mergeProfileDelta(profile, pending);
}

/** 모아둔 증분을 저장소에 더해 쓰고, 메모리 프로필을 저장소의 최신값으로 맞춤. 실패하면 증분을 되돌려 다음에 재시도 */
export function flushProfile() {
  flushChain = flushChain.then(async () => {
    const d = pending;
    if (isEmptyDelta(d)) return;
    pending = emptyDelta();
    try {
      const next = await applyProfileDelta(d);
      adoptProfile(next);
    } catch (e) {
      console.warn('프로필 저장 실패 (다음에 재시도):', e);
      const p = pending; pending = d; mergeDelta(pending, p);
    }
  });
  return flushChain;
}

/**
 * 프로필 연산 하나(❤️ HP·⚔️ 패배·💰 구매)를 **저장소에서 판정해** 실행한다.
 * 두 창이 서로를 덮어쓰지 않으려면 판정이 트랜잭션 안에 있어야 한다.
 * 모아둔 증분을 먼저 쓰고(순서 보존) 연산을 실행한 뒤, 메모리 프로필을 결과로 맞춘다.
 *
 * 저장이 안 되면(오프라인·저장소 오류) **같은 순수 규칙을 메모리 프로필에** 돌려 이어간다.
 * 폴백을 손으로 따로 짜면 저장될 때와 규칙이 갈라진다 (실제로 usePotion이 그래서 어긋나 있었다).
 * @param {() => Promise<object>} op       저장소 연산 (db.apply*)
 * @param {((p:object) => object)|null} fallback 같은 일을 하는 순수 규칙. 메모리에 이미 반영했으면 null
 */
function runProfileOp(op, fallback) {
  const p = flushProfile().then(async () => {
    try {
      const r = await op();
      if (r && r.profile) adoptProfile(r.profile);
      return r;
    } catch (e) {
      console.warn('프로필 저장 실패 (메모리로만 이어감):', e);
      return fallback ? fallback(profile) : { ok: true };
    }
  });
  flushChain = p.then(() => {}, () => {}); // 뒤이은 저장이 이 연산 뒤에 오도록
  return p;
}

let readyResolve = null;
const readyP = new Promise((r) => { readyResolve = r; });
/** 🚀 프로필을 처음 다 읽었을 때 풀린다 — 앱을 열자마자 "끝나지 않은 로켓단 배틀"을 볼 때 (그 전엔 메모리 프로필이 비어 있다) */
export function profileReady() {
  return readyP;
}

/** 프로필을 (다시) 다 읽은 뒤 부를 함수들 — 열린 화면이 새 프로필로 다시 그리게 (🏠 Codex 46차 #1) */
const reloadHooks = [];
/** 다 읽은 뒤 부를 함수를 건다 → 떼는 함수를 돌려준다 */
export function onProfileReload(fn) {
  if (typeof fn === 'function' && !reloadHooks.includes(fn)) reloadHooks.push(fn);
  return () => {
    const k = reloadHooks.indexOf(fn);
    if (k >= 0) reloadHooks.splice(k, 1);
  };
}
/** 읽는 중인가 — 그동안 메모리 프로필은 빈 것이다(그것으로 그리거나 자리를 셈하지 않게) */
export function profileLoading() {
  return !loaded;
}

export async function initProfile(kept = null) {
  try {
    const p = await getProfile();
    if (p || kept) adoptProfile(p || EMPTY()); // 다시 읽기는 저장된 줄이 없어도 못 쓴 몫을 얹는다 (v396 · Codex 199차)
  } catch { if (kept) profile = kept; /* 저장소 문제면 메모리로만 — 다시 읽기였으면 보이던 값 그대로 (v396) */ }
  loaded = true;
  ensurePartner();
  if (readyResolve) { readyResolve(); readyResolve = null; }
  for (const fn of [...reloadHooks]) {
    try { fn(); } catch (e) { console.warn('다시 읽은 뒤 그리기 실패:', e); }
  }
  return profile;
}

/** 🤝 파트너가 없는데 잡은 포켓몬이 있으면(파트너 기능 이전에 잡은 아이) 가장 많이 잡은 포켓몬을 파트너로 */
function ensurePartner() {
  // 🧬 진화로 보냈거나 백업 병합으로 어긋난 파트너는 고쳐 준다 — 없는 포켓몬이 파트너로 남으면
  //    ❤️ HP 칩·배틀 후보가 계속 엉킨다 (Codex 10차 #4)
  if (profile.partner && haveCount(profile.partner) < 1) {
    profile.partner = null;
  }
  if (profile.partner) return;
  const ids = Object.keys(profile.caught).filter((k) => haveCount(k) > 0); // 🧬 진화로 내보낸 것은 뺀다
  if (!ids.length) return;
  const best = ids.reduce((a, b) => (haveCount(b) > haveCount(a) ? b : a));
  profile.partner = Number(best);
  addDelta({ partner: profile.partner });
}

export function getProfileSnapshot() {
  return { ...profile, caught: { ...profile.caught }, items: { ...profile.items }, mons: { ...profile.mons }, eggs: (profile.eggs || []).map((e) => ({ ...e })) };
}

// ── 🥚 알 (egg.js 규칙, 저장은 db 트랜잭션) ──
/** 지금 품는 알 (없으면 null) */
export function eggFor(subject) {
  return activeEgg(profile, subject);
}
/**
 * 🥚 알 사기 — 부화할 종은 여기서 정해 저장한다.
 * @param {object} item 상점 물건 (kind:'egg')
 * @param {{id:number, target:number}} pick egg.pickHatch가 고른 것 — id = 부화할 **시작형**, target = 자라면 되는 종
 * @returns {Promise<{ok:boolean, why?:string}>}
 */
export async function buyEgg(item, pick) {
  const monId = Number(pick && pick.id) || 0;
  const target = Number(pick && pick.target) || monId;
  if (!item || item.kind !== 'egg' || !monId) return { ok: false };
  if (activeEgg(profile, item.subject)) return { ok: false, why: 'active' };
  const cost = costOf(item);
  if ((profile.coins || 0) < cost.coins) return { ok: false };
  for (const sid of Object.keys(cost.items)) if ((profile.items[sid] || 0) < cost.items[sid]) return { ok: false };
  const egg = newEgg(item.subject, monId, Date.now(), item.id, target);
  const r = await runProfileOp(() => applyBuyEgg(cost, egg), () => ({ ok: false }));
  return { ok: !!(r && r.ok), why: r && r.why };
}
/** 🥚 완주한 날 적기 (+부화) — 품는 알이 없으면 {ok:false}. @returns {Promise<{ok:boolean, ticked?:boolean, hatched?:boolean, egg?:object}>} */
export async function tickEgg(subject, dateKey) {
  // 메모리의 "알 없음"을 믿지 않는다 — 다른 창에서 산 알을 이 창은 모를 수 있다 (Codex 7차 #2). 없으면 eggRule이 싸게 ok:false
  const r = await runProfileOp(() => applyEggDay(subject, dateKey), () => ({ ok: false }));
  return r || { ok: false };
}
/** 🐣 아직 안 보여 준 부화 */
export function hatchedUnseen() {
  return unseenHatched(profile);
}
export async function markEggSeen(eggId) {
  const r = await runProfileOp(() => applyEggSeen(eggId), () => ({ ok: false }));
  return !!(r && r.ok);
}

export function getLevelInfo() {
  return { ...levelFromXp(profile.xp), xp: profile.xp };
}

/** XP 획득 → { gained, leveledUp, from, to, info } */
export function gainXp(amount) {
  const from = levelFromXp(profile.xp).level;
  const n = Math.max(0, Math.floor(amount || 0));
  profile.xp += n;
  const info = getLevelInfo();
  addDelta({ xp: n });
  return { gained: amount, leveledUp: info.level > from, from, to: info.level, info };
}

/** 몬스터볼 던지기 (기록됨) → { caught, chance, count(잡은 뒤 마릿수), first(처음 잡음), bonusXp } */
export function catchAttempt(id, rng = Math.random, opts = {}) {
  const level = levelFromXp(profile.xp).level;
  // 🔴 어떤 볼로 던지는가 — 몬스터볼은 언제나 쓸 수 있고, 나머지는 가방에 있을 때만 쓰고 바로 소모한다
  const wanted = opts.ball || (opts.golden ? GOLDEN.id : POKEBALL.id);
  const ballItem = itemById(wanted) || POKEBALL;
  // 🌕 세상에 하나뿐인 볼은 미리 저장소에서 쓴 것(opts.paid)만 — 창이 기억하는 가방으로는 쓰지 않는다 (spendUniqueBall, Codex 29차 #1)
  // 🔴 가방 볼도 던지기 전에 저장소에서 먼저 쓴다(opts.paid, spendBall — Codex 32차 ⑨). 미리 안 쓴 호출만 창의 가방에서 (🌕는 늘 미리)
  const spent = ballItem.free || (opts.paid ? opts.paid === ballItem.id : (!ballItem.unique && consumeItem(ballItem.id)));
  const used = spent ? ballItem : POKEBALL; // 가방에 없으면 그냥 몬스터볼
  const chance = ballChance(used.id, rarityOf(id), level, isUltraBeast(id)); // 🌌 울트라비스트는 ⚪ 비스트볼이라야 제대로 든다
  const caught = rollCatch(chance, rng);
  const golden = used.id === GOLDEN.id;
  profile.throws++;
  let first = false;
  let bonusXp = 0;
  const delta = { throws: 1, catches: 0, xp: 0, caught: {} };
  let partnerSet = false;
  if (caught) {
    profile.catches++;
    delta.catches = 1;
    first = !profile.caught[id];
    profile.caught[id] = (profile.caught[id] || 0) + 1;
    delta.caught[id] = 1;
    if (!first) { bonusXp = XP.recatch; profile.xp += bonusXp; delta.xp = bonusXp; }
    if (!profile.partner) { profile.partner = id; delta.partner = id; partnerSet = true; } // 🤝 처음 잡은 포켓몬이 자동으로 파트너
  }
  addDelta(delta);
  return { caught, chance, count: profile.caught[id] || 0, first, bonusXp, partnerSet, golden, ball: used.id, info: getLevelInfo() };
}

/** ⚙ 잡기 연습용: 기록하지 않고 판정만 (확률은 실제와 같음) */
export function previewAttempt(id, rng = Math.random, opts = {}) {
  const level = levelFromXp(profile.xp).level;
  const ball = opts.ball || (opts.golden ? GOLDEN.id : POKEBALL.id);
  const chance = ballChance(ball, rarityOf(id), level, isUltraBeast(id));
  return { caught: rollCatch(chance, rng), chance, count: profile.caught[id] || 0, first: false, bonusXp: 0, golden: ball === GOLDEN.id, ball, info: null };
}

/** 도감에 적힌 누적 마릿수 (🧬 진화로 내보낸 것도 포함 — 도감은 줄지 않는다) */
export function caughtCount(id) {
  return profile.caught[id] || 0;
}

/** 📊 레벨업에 실제로 쓴 🔷🔶 스톤 누적 (레벨에서 역산하면 물려받은 레벨을 두 번 센다) */
export function stonesSpent() {
  return Math.max(0, Math.floor(Number(profile.stonesSpent) || 0));
}

/** 지금 데리고 있는 마릿수 (누적 − 🧬 진화로 내보낸 수 − 🔒 부모가 데려간 수) */
export function haveCount(id) {
  return haveOf(profile.caught[id], profile.mons[id]);
}

/** 🔀 퓨전에 들어가 있는 마릿수 (분리하면 돌아온다) */
export function fusedCount(id) {
  return fusedOf(profile.mons[id]);
}

/** ⚔️ 배틀에서 져서 떠난 마릿수 (다시 잡으면 데리고 있는 수가 돌아온다) */
export function fledCount(id) {
  return fledOf(profile.mons[id]);
}

/**
 * 🔀 퓨전 도감 — 만든 적 있는 퓨전 [{ fid, a, b, made, split, held, name, at }] (🏷️ 띠부실 번호 순 — 모양 번호 → 색 번호 · v424, 그전엔 처음 만든 순)
 * name은 아이가 지은 이름 (없으면 null — 화면이 앞 두 글자 + 끝 한 글자로 지어 보인다)
 */
export function fusionList() {
  return Object.keys(profile.fusions || {}).map((fid) => {
    const f = profile.fusions[fid] || {};
    const ids = parseFusionId(fid);
    return ids && (Number(f.made) || 0) > 0 ? { fid, a: ids.a, b: ids.b, made: Number(f.made) || 0, split: Number(f.split) || 0, held: fusionHeld(f), name: f.name || null, at: Number(f.at) || 0 } : null;
  }).filter(Boolean).sort(byFusionNo);
}

/** 🔀 섞기 — 한 트랜잭션 (장날·두 마리·스톤). 저장이 안 되면 못 한 것 */
export async function fuseMons(a, b, dateKey) {
  const r = await runProfileOp(() => applyFuse(a, b, dateKey), () => ({ ok: false, why: 'save' }));
  if (r && r.ok) ensurePartner(); // 마지막 파트너를 넣었으면 다른 포켓몬이 파트너가 된다
  return r || { ok: false, why: 'save' };
}

/** 🔀 분리 — 장날에만, 두 마리가 돌아온다 */
export async function unfuseMon(fid, dateKey) {
  const r = await runProfileOp(() => applyUnfuse(fid, dateKey), () => ({ ok: false, why: 'save' }));
  if (r && r.ok) ensurePartner(); // 마지막 파트너를 넣었다가 나눴으면 다시 파트너가 생긴다 (Codex 30차 #4)
  return r || { ok: false, why: 'save' };
}

/** 🔀 이름 바꾸기 — 언제든 */
export async function renameFusion(fid, name) {
  const r = await runProfileOp(() => applyRenameFusion(fid, name), () => ({ ok: false, why: 'save' }));
  return r || { ok: false, why: 'save' };
}

// ── 🤝 5일장 교환 상인 (2026-10-05, 🏪 2단계 — 규칙은 trade.js, 트랜잭션은 db.tradeRule) ──

const ROSTER_IDS = ROSTER.map((m) => m.id);
const rosterSet = new Set(ROSTER_IDS);

/**
 * 교환 판정에 쓰는 명단의 사실 — 등급(부모가 옮긴 등급 포함) · 과목 · 원작 전설·환상·🌌 아님 · 진우 레벨로 열렸나.
 * 게이트는 이 한 곳에서 만들어 상인이 가져올 것(offerFor)과 트랜잭션 판정(tradeRule) 둘 다 이것을 쓴다
 */
// ★ 등급(부모가 옮긴 것)·레벨은 **넘겨받은 프로필**에서 읽는다 — 판정은 트랜잭션 안의 저장된 프로필로 만든다.
//   창의 프로필로 만들면 다른 창에서 아빠가 등급을 옮긴 뒤에도 옛 등급으로 판정했다 (Codex 31차 #1)
export function tradeCtx(pf, art) {
  const level = levelFromXp(Number(pf && pf.xp) || 0).level;
  return {
    rarity: (id) => rarityIn(pf, Number(id)),
    subject: (id) => subjectOf(Number(id)),
    allowed: (id) => rosterSet.has(Number(id)) && !isLegendary(id) && !isUltraBeast(id) && !isLetterMon(id) && !isMusicMon(id), // 📮 편지·🎹 음악 포켓몬은 상인이 안 가져오고 진우도 못 준다 (2026-10-27 · v404)
    unlocked: (id) => isUnlocked(Number(id), level),
    ...(art ? { art } : {}),
  };
}

/**
 * 그 장날 상인 셋이 가져온 것 [{ slot, tier, who, get, subject, gives, done }] — done은 오늘 이미 바꾼 기록
 * @param {string} dateKey
 * @param {Set<number>} [art] 기기에 그림이 있는 포켓몬 id (상인은 그림이 있는 것만 가져온다)
 */
export function tradeOffers(dateKey, art) {
  const ctx = tradeCtx(profile, art);
  const done = tradesOn(profile.trades, dateKey);
  return Array.from({ length: TRADER_COUNT }, (_, slot) => ({ ...offerFor(profile, dateKey, slot, ROSTER_IDS, ctx), done: done[slot] || null }));
}

/** 🤝 상인에게 보낸 마릿수 (도감 칸은 남는다) */
export function tradedCount(id) {
  return tradedOf(profile.mons[id]);
}

/** 🤝 바꾸기 — 한 트랜잭션 (장날·그 상인 오늘 한 번·2마리 이상·아직 없는 종·같은 등급·같은 과목). 저장이 안 되면 못 한 것 */
export async function tradeMon(req) {
  const r = await runProfileOp(() => applyTrade(req, (stored) => tradeCtx(stored)), () => ({ ok: false, why: 'save' }));
  if (r && r.ok) ensurePartner();
  return r || { ok: false, why: 'save' };
}

/** 💰 팔기 판정 ctx — 저장된 프로필의 등급(아빠가 옮긴 것까지)·명단에 있는 종만 (교환과 같은 원칙, Codex 31차 #1) */
export function sellCtx(pf) {
  return { rarity: (id) => rarityIn(pf, Number(id)), known: (id) => rosterSet.has(Number(id)) };
}

/** 💰 그 장날 팔 수 있는 것 { mons: [{id, have, rarity, price}], items: [{id, n, price}], left: 오늘 더 팔 수 있는 포켓몬 수, sold: 오늘 판 것 } */
export function sellOffers(dateKey) {
  const sold = salesOn(profile.sales, dateKey);
  return {
    mons: sellableMons(profile, sellCtx(profile)),
    items: sellableItems(profile.items),
    left: Math.max(0, SELL_MON_MAX - monsSoldOn(profile.sales, dateKey)),
    sold,
  };
}

/** 💰 팔기 — 한 트랜잭션 (장날·2마리 이상·장날 한도·가방에 있는 것). 저장이 안 되면 못 판 것 */
export async function sellThing(req) {
  const r = await runProfileOp(() => applySell(req, (stored) => sellCtx(stored)), () => ({ ok: false, why: 'save' }));
  return r || { ok: false, why: 'save' };
}

/** 💳 마일리지로 팔 수 있는 포켓몬 { mons: [{id, have, rarity, spare}], left: 오늘 더 팔 수 있는 마릿수 } (v495) */
export function mileOffers(day) {
  return { mons: mileMons(profile, sellCtx(profile)), left: Math.max(0, MILE.perDay - mileSoldOn(profile.miles, day)) };
}
/** 💳 고른 포켓몬을 한꺼번에 팔기 — 판정·마릿수·마일리지를 한 트랜잭션에서 → { ok, why?, n? } */
export function mileSell(req) {
  return houseDo((p) => mileRule(p, req, sellCtx(p)));
}

/** 💰 5일장에서 판 마릿수 (도감 칸은 남는다 · v495부터 💳 마일리지로 판 것도) */
export function soldCount(id) {
  return soldOf(profile.mons[id]);
}

/** 💰 판 기록 { 장날: [{ key, kind, id, coins, at }] } — 📊 부모 화면 */
export function salesByDay() {
  const out = {};
  for (const day of Object.keys(profile.sales || {})) {
    const list = salesOn(profile.sales, day);
    if (list.length) out[day] = list;
  }
  return out;
}

/** 🔒 부모가 데려간 마릿수 */
export function takenCount(id) {
  return takenOf(profile.mons[id]);
}

/** 🔒 지금 데리고 있는 종 목록 — 부모 화면이 "무엇을 데려갈 수 있나"를 그릴 때 (id 오름차순) */
export function ownedIds() {
  return Object.keys(profile.caught)
    .map(Number)
    .filter((id) => haveOf(profile.caught[id], profile.mons[id]) > 0)
    .sort((a, b) => a - b);
}

/**
 * 🔒 부모가 포켓몬을 데려간다 — 도감 칸은 남고 보유만 빠진다. 다시 잡으면 돌아온다.
 * @param {number[]} ids
 * @returns {Promise<{ok:boolean, results:Array}>}
 */
export async function takeMons(ids) {
  await flushProfile();                       // 밀려 있던 증분을 먼저 (트랜잭션이 최신 프로필을 읽게)
  const r = await applyTakeMons(ids);
  if (r && r.profile) adoptProfile(r.profile);
  return { ok: !!(r && r.ok), results: (r && r.results) || [] };
}

/** 🔒 아이에게 아직 안 알려 준 "데려감" → [{ id, n }] */
export function unseenTaken() {
  return Object.keys(profile.mons || {})
    .map((id) => ({ id: Number(id), n: takenUnseen(profile.mons[id]) }))
    .filter((x) => x.n > 0);
}

/** 🔒 알림을 보여 줬다고 적는다 */
export async function markTakenSeen() {
  const r = await applyTakenSeen();
  if (r && r.profile) adoptProfile(r.profile);
  return !!(r && r.ok);
}

/** 서로 다른 포켓몬 몇 마리 잡았는지 */
export function caughtKinds() {
  return Object.keys(profile.caught).filter((k) => profile.caught[k] > 0).length;
}

// ── 💰 코인 · 🎒 가방 · 꾸미기 ──

export function coins() {
  return profile.coins || 0;
}

/** 코인 획득 → { gained, coins } */
export function gainCoins(amount) {
  const n = Math.max(0, Math.floor(amount || 0));
  profile.coins = (profile.coins || 0) + n;
  profile.coinsEarned = (profile.coinsEarned || 0) + n;
  if (n) addDelta({ coins: n, coinsEarned: n });
  return { gained: n, coins: profile.coins };
}

export function itemCount(id) {
  return profile.items[id] || 0;
}

/** 🧤 스톤 개수 — { math: n, english: m } (가방의 stone_* 아이템) */
export function stones() {
  const out = {};
  for (const s of STONES) out[s.subject] = profile.items[s.id] || 0;
  return out;
}

/** 가방: { 아이템id: 개수 } (0개는 뺌) */
/** 🎟️ 직전 교환권을 산 시점의 학습 누적치 (없으면 null — 아직 기준선을 안 잡음) */
export function unlockBase() {
  return profile.unlockBase || null;
}

/**
 * 🎟️ 기준선이 없을 때 한 번만 박는다 (있으면 아무 일도 안 함).
 * 교환권 기능 전부터 쓰던 아이용 — 자세한 이유는 db.claimUnlockBase 주석.
 */
export function ensureUnlockBase(base) {
  if (profile.unlockBase) return Promise.resolve(false);
  return runProfileOp(() => claimUnlockBase(base), (pf) => {
    if (!pf.unlockBase) pf.unlockBase = normalizeUnlockBase(base);
    return { ok: true };
  }).then((r) => !!(r && r.ok));
}

/** 🎁 아빠가 건넨 선물 { id: 날짜 } */
export function giftsGiven() {
  return { ...GIVEN_BY_DAD, ...(profile.giftsGiven || {}) }; // 🎁 아빠가 대화로 알려 준 것도 (📊에서 누른 날이 있으면 그 날)
}

/** 🎁 선물을 건넸다고 표시 (📊, 비밀번호 뒤) — 한 번 표시하면 아이 화면의 "아빠에게 보여 주세요"와 📊 알림이 사라진다 */
export function markGiven(id, day) {
  // 이미 건넨 것(다른 📊 창에서 먼저 누름)도 성공 — 안 그러면 그 창의 "사 줘야 할 선물" 카드가 안 사라진다 (Codex 28차 #4)
  return runProfileOp(() => markGiftGiven(id, day), (pf) => giftGivenRule(pf, id, day)).then((r) => !!(r && (r.ok || r.why === 'already')));
}

export function inventory() {
  const out = {};
  for (const id of Object.keys(profile.items)) if (profile.items[id] > 0) out[id] = profile.items[id];
  return out;
}

/** 아이템 얻기 (🎁 상자 등, 코인 안 씀) */
export function addItem(id, n = 1) {
  if (!itemById(id) || n <= 0) return false;
  profile.items[id] = (profile.items[id] || 0) + n;
  addDelta({ items: { [id]: n } });
  return true;
}

/**
 * 가방에서 하나를 **트랜잭션 안에서** 쓴다 — 두 창이 같은 하나를 둘 다 쓰지 못한다 (🧭 레이더처럼 하나로 큰 효과가 나는 것, Codex 6차 #2).
 * consumeItem은 메모리 판정 뒤 증분이라 두 창이 둘 다 true가 된다. 저장 실패 시 폴백 없이 false.
 * @returns {Promise<boolean>}
 */
export async function useItem(id) {
  if (!itemById(id) || (profile.items[id] || 0) < 1) return false;
  const cost = { items: { [id]: 1 } };
  const r = await runProfileOp(() => applyPurchase(cost, {}), () => ({ ok: false }));
  return !!(r && r.ok);
}

/**
 * ⏳ 시간 연장권 쓰기 — 가방에서 하나 빼고 오늘 그 과목 수(field)를 +1, **한 트랜잭션에서** (db.applyExtend).
 * 저장이 안 되면 시간도 안 늘린다(메모리로만 늘리면 가방과 기록이 어긋난다).
 * @param {'math'|'english'} subject · @param {string} date 시계의 날 · @param {string} field daily 필드 · @param {number} max 하루 최대
 * @returns {Promise<{ok:boolean, why?:string, daily?:object}>}
 */
export async function useExtend(subject, date, field, max) {
  const it = extenderOf(subject);
  if (!it) return { ok: false, why: 'item' };
  if ((profile.items[it.id] || 0) < 1) return { ok: false, why: 'none' };
  const r = await runProfileOp(() => applyExtend(date, field, it.id, max), () => ({ ok: false, why: 'save' }));
  return r || { ok: false, why: 'save' };
}

/** 가방에서 하나 소모 (⚔️ 배틀 물약처럼 포켓몬 HP와 무관하게 쓰는 경우). 없으면 false */
export function consumeItem(id) {
  if ((profile.items[id] || 0) < 1) return false;
  profile.items[id] -= 1;
  addDelta({ items: { [id]: -1 } });
  return true;
}

/** 🛒 구매: 코인(과 스톤)이 모자라면 false. 차감과 가방 추가를 한 증분으로 */
export async function buyItem(id) {
  return (await buyItemWhy(id)).ok;
}

/**
 * 🛒 구매 + 못 산 까닭 → { ok, why? } — why 'owned' = 한 번만 사는 물건(once · ⚡ 💍·Z크리스탈)이 **저장된** 가방에 벌써 있음
 * (두 창에서 같이 눌러도 하나 · 화면의 가방은 그 창이 기억하는 옛 것이라 트랜잭션 안에서 판정 — 🎟️ 교환권과 같은 꼴) · 그 밖엔 💰·스톤 모자람
 */
export async function buyItemWhy(id) {
  const it = itemById(id);
  if (!it || (it.price <= 0 && !it.stones)) return { ok: false }; // 🌟 황금 볼·🧤 스톤은 파는 물건이 아님 (학습으로만) · ✋는 💳 마일리지로만 (v495)
  if (it.once && (profile.items[id] || 0) > 0) return { ok: false, why: 'owned' }; // 빠른 거르기
  const cost = costOf(it); // 🧤 스톤이 드는 물건은 코인 + 스톤 (purchaseRule이 둘 다 한 트랜잭션에서 판정)
  if ((profile.coins || 0) < cost.coins) return { ok: false }; // 빠른 거르기 (진짜 판정은 트랜잭션 안에서)
  for (const sid of Object.keys(cost.items)) if ((profile.items[sid] || 0) < cost.items[sid]) return { ok: false };
  const gain = { items: { [id]: 1 }, ...(it.once ? { once: id } : {}) };
  const r = await runProfileOp(() => applyPurchase(cost, gain), (pf) => purchaseRule(pf, cost, gain));
  return { ok: !!(r && r.ok), ...(r && r.why ? { why: r.why } : {}) };
}

/**
 * 🏠 진우네 집 — 규칙 하나(house.js: houseBuyRule·houseStartRule·placeRule·moveRule·flipRule·storeRule·paintRule)를
 * **저장된 프로필로** 한 트랜잭션에서 판정한다. 두 창이 같은 코인으로 두 번 사거나, 서랍의 마지막 가구를 두 번 놓지 않게.
 * 저장이 안 되면 없던 일로 한다(메모리로 "성공"하지 않는다 — 다음에 열면 가구가 사라져 있으면 아이가 억울하다).
 * @param {(p:object) => {ok:boolean, why?:string}} rule 프로필 복사본을 고치는 규칙
 * @returns {Promise<{ok:boolean, why?:string, u?:number}>}
 */
export async function houseDo(rule) {
  const r = await runProfileOp(() => applyHouseRule(rule), () => ({ ok: false, why: 'save' }));
  const { profile: _p, ...rest } = r || {};
  return { ok: false, ...rest };
}
/** 💊 캡슐 u에 포켓몬 넣기 — 행운은 지금 뽑아 **넣을 때** 정해 둔다(두 창·저장 실패로 다시 뽑지 못하게) · 시각은 트랜잭션 안에서 */
export function restStart(u, monId, luck = rollLuck(Math.random())) {
  return houseDo((p) => restStartRule(p, u, monId, Date.now(), luck));
}
/** 💊 일찍 꺼내기 — 보상 없음 · want = 진우가 본 휴식 id(다르면 'changed' — Codex 47차 #2) */
export function restCancel(u, want) {
  return houseDo((p) => restCancelRule(p, u, Date.now(), want));
}
/** 💊 다 쉰 포켓몬 받기 — decide: 깜짝 진화일 때 진우가 고른 갈래(0 = 그대로 두기) · 진화는 evolveRule(레벨이 모자라도) ·
 *  want = 진우가 본 휴식 id(다르면 'changed' — 옛 창의 "그대로 두기"가 새 휴식을 받지 않게, Codex 47차 #2) */
export function restClaim(u, decide, want) {
  return houseDo((p) => restClaimRule(p, u, Date.now(), decide, HP.max, evolveRule, want));
}
/** 🎮 방의 기기로 놀기 — 💗는 저장된 프로필로 한 트랜잭션에서(두 창이 같은 날 두 번 받지 못하게) · 날은 트랜잭션 안의 시각으로 */
export function homePlay(roomId, u) {
  return houseDo((p) => playRule(p, roomId, u, Date.now()));
}
/** 📸 사진 찍기 (v384) — 찍은 때는 트랜잭션 안에서 · drop = 앨범이 가득 찼을 때 진우가 고른 뺄 사진 id */
export function takePhoto(rec, drop = '') {
  return houseDo((p) => takePhotoRule(p, rec, Date.now(), drop));
}
/** 🖼️ 액자에 사진 걸기 (v384) — id ''면 빈 액자로 */
export function hangPhoto(roomId, u, id) {
  return houseDo((p) => hangRule(p, roomId, u, id, Date.now()));
}
/** 📷 지금 앨범 (v384 — 고쳐 읽은 새 객체) */
export function photosNow() {
  return photosOf(profile && profile.homePhotos);
}
/** 🚪 손님 도착 (v385) — 집을 열 때 · 날은 트랜잭션 안에서 · sec = 그날 공부한 초(화면이 센 것) */
export function guestArrive(sec) {
  return houseDo((p) => arriveRule(p, Date.now(), sec));
}
/** 🐾 손님과 놀기 (v385) — u = 좋아하는 가구 번호(0이면 🤝 인사하기) · 손님 💗는 그날 한 번 */
export function guestPlay(roomId, u) {
  return houseDo((p) => guestPlayRule(p, roomId, u, Date.now()));
}
/** 🍳 요리 다 만듦 (v452) — 표에 있는 요리면 요리책에 (처음 만든 날은 트랜잭션 안에서) · ids = 도마에서 넣은 재료 */
export function cookDone(tool, ids) {
  return houseDo((p) => cookRule(p, tool, ids, Date.now()));
}
/** 🤝 만든 요리를 파트너에게 (v452) — 💗는 그날 한 번 · 좋아하는 맛이면 ✨ */
export function cookGive(tool, ids) {
  return houseDo((p) => cookGiveRule(p, tool, ids, Date.now()));
}
/** 🍱 다 만든 요리를 보관함에 (v465) — 개수 제한 없음(v480) · 보관한 때는 트랜잭션 안에서 */
export function cookKeep(tool, ids) {
  return houseDo((p) => cookKeepRule(p, tool, ids, Date.now()));
}
/** 😋 보관한 요리 먹기 (v465) — 보상 없음 · at = 보관한 때(열쇠) */
export function cookEat(at) {
  return houseDo((p) => cookEatRule(p, at));
}
/** 🤝 보관한 요리를 지금 파트너에게 (v465) — 💗는 그날 한 번 · 좋아하는 맛이면 ✨ */
export function cookGiveBox(at) {
  return houseDo((p) => cookGiveBoxRule(p, at, Date.now()));
}
/** 🎂 생일 파티를 처음 봤다 (v453) — 본 때·보여 준 셋 · 🎈 생일 풍선 서랍에 하나 (한 트랜잭션) */
export function bdaySeen(conf) {
  return houseDo((p) => bdaySeenRule(p, conf, Date.now()));
}
/** 🎂 생일 선물 고르기 (v453) — 보여 준 셋 가운데 하나 · 한 번만 (한 트랜잭션) */
export function bdayPick(conf, mon) {
  return houseDo((p) => bdayPickRule(p, conf, mon, Date.now()));
}
/** 🏆 명예의 전당 문을 열었다 (v490) — 본 때·기념사진 재료 · 💰 1,000 · 🏆 트로피 (한 트랜잭션 · 한 번) · 레벨은 저장된 경험치로 다시 센다 */
export function hallOpen(shot) {
  return houseDo((p) => hallOpenRule(p, levelFromXp(Number(p.xp) || 0).level, shot, Date.now()));
}
/** 🏆 환상의 포켓몬 고르기 (v490) — 셋 가운데 하나 · 한 번만 (한 트랜잭션) */
export function hallPick(mon) {
  return houseDo((p) => hallPickRule(p, mon, Date.now()));
}
/** 🎁 🔥 30일·60일 선물 받기 (v455) — 생일에 고르지 않은 둘 · 차례가 맞고 한 번만 (한 트랜잭션) · best = 그 생일부터 센 가장 긴 연속 */
export function fireGift(id, step, mon, best) {
  return houseDo((p) => fireGiftRule(p, id, step, mon, best, Date.now()));
}

/** 🐾 오늘 와 있는 손님 { mon, heart } | null (v385 — 메모리 프로필로 · 그리기용) */
export function guestHere() {
  return guestNowOf(profile, Date.now());
}
/**
 * 🎮 미니 게임 한 판 끝(v307) — 💗(하루 한 번) + 최고 점수(⏱️ sec면 가장 빠른 시간도 — v339)를 한 트랜잭션에서 · 판은 시작할 때 이미 썼다(daily gamePlays)
 * land = 🌀 쏙쏙 땅 결과(v440 — 끝까지 한 판이면 { id, v } · 그 밖은 null) — 진행 열쇠도 같은 트랜잭션에서
 */
export function gameEnd(roomId, u, gameId, score, sec = 0, land = null) {
  return houseDo((p) => gameEndRule(p, roomId, u, gameId, score, Date.now(), sec, land));
}
/** 🌀 쏙쏙 땅마다 진행 { 땅 id: 0 · 1 끝까지 · 2 🏅 · 3 🥈 · 4 🥇 } (v440 — 게임 카드 🆕 · 이번 판 땅 고르기용 · v464 이번 판 보스 단계 · 지금 프로필) */
export function ssokLandsNow() {
  return ssokProgress(playOf(profile && profile.homePlay).best);
}
/** 🎮 그 게임의 최고 점수 (게임기 화면용 — 지금 프로필 · v351부터 새 난이도 기록) */
export function gameBest(gameId) {
  return bestOf(profile && profile.homePlay, recKey(gameId));
}
/** ⏱️ 그 게임의 가장 빠른 시간(초 · 없으면 0 — v339 🖼️ 그림 맞추기 · v351부터 새 난이도 기록) */
export function gameFast(gameId) {
  return fastOf(profile && profile.homePlay, recKey(gameId));
}
/** 🎮 쉬울 때(v350까지) 세운 최고 점수·가장 빠른 시간 — 게임 카드에 작게 (v351) */
export function gameEasyBest(gameId) {
  return bestOf(profile && profile.homePlay, gameId);
}
export function gameEasyFast(gameId) {
  return fastOf(profile && profile.homePlay, gameId);
}
// 🎒 포켓몬 대여행 (v341) — 바꾸기는 모두 저장된 프로필로 한 트랜잭션(houseDo — 저장이 안 되면 없던 일 { ok:false, why:'save' }) · 시각은 트랜잭션 안에서
/** 🚚 이사 대작전 (v397) — 대여행과 같이 저장된 프로필로 한 트랜잭션에서 (moveday.js 규칙) */
export const moveStart = (req) => houseDo((p) => moveStartRule(p, req, Date.now()));
export const moveAnswer = (req) => houseDo((p) => moveAnswerRule(p, req, Date.now(), subjectOf));
export const moveSwap = (req) => houseDo((p) => moveSwapRule(p, req));
export const moveEvent = (req) => houseDo((p) => moveEventRule(p, req));
export const moveGift = (req) => houseDo((p) => moveGiftRule(p, req));
export const movePick = (req) => houseDo((p) => movePickRule(p, req));
export const moveFurn = (req) => houseDo((p) => moveFurnRule(p, req));
export const moveEnd = (req) => houseDo((p) => moveEndRule(p, req, Date.now()));

/** 🎒 대여행 저장값 (지금 프로필 — 화면은 journey.stateOf로 읽는다) */
export function journeyRaw() {
  return profile && profile.journey;
}
/** 🎒 떠나기 — { id, party, route } */
export function journeyStart(req) {
  return houseDo((p) => (moveBlocksTrip(p, Date.now()) ? { ok: false, why: 'move' } : jrStartRule(p, req, Date.now()))); // 🚚 이사가 이 자리에 있으면 (v397)
}
/** ✏️ 답 하나 — { id, qn, mon, subj, correct } (끝까지 가면 보상, ❤️를 다 잃으면 잃기까지 같은 트랜잭션에서) */
export function journeyAnswer(req) {
  return houseDo((p) => jrAnswerRule(p, req, Date.now(), subjectOf));
}
/** 🔄 다른 문제 — 만남마다 한 번 · { id, qn } */
export function journeySwap(req) {
  return houseDo((p) => jrSwapRule(p, req));
}
/** 🏃 집으로 — { id } */
export function journeyHome(req) {
  return houseDo((p) => jrHomeRule(p, req, Date.now()));
}
/** 🎁 데려올 포켓몬 — { id, mon } */
export function journeyPick(req) {
  return houseDo((p) => jrPickRule(p, req, Date.now()));
}
/** 🎁🧑‍🔬🔀 구역 이벤트 하나 — { id, qn, kind, subj?, correct?, pick?, skip? } (❤️·💰·만날 야생까지 같은 트랜잭션에서, v362) */
export function journeyEvent(req) {
  return houseDo((p) => jrEventRule(p, req, Date.now()));
}
// 🏝️ 섬 탐험 (v456) — 조개·동굴·덩굴·모닥불·등불·자리·고르기·동료는 저장된 프로필로 한 트랜잭션(houseDo — 두 창이 같은 조개로 두 번 늘리지 않게 · 저장이 안 되면 없던 일)
/** 🐚 반짝 조개 줍기 → { ok, isNew, pend } */
export function isleShell(id) {
  return houseDo((p) => isleShellRule(p, id, Date.now()));
}
/** 🧩 동굴 풀기 → { ok, isNew, opened } · day: 자물쇠를 푼 날(자정을 넘겼으면 'late' — v476 Codex 340) */
export function isleCave(id, day = 0) {
  return houseDo((p) => isleCaveRule(p, id, Date.now(), day));
}
/** 🌿🔥 덩굴·모닥불·등불 → { ok, isNew, mon } · 'nopower' 그 타입 힘을 쓸 친구가 없음 */
export function isleDone(id) {
  return houseDo((p) => isleDoneRule(p, id, Date.now()));
}
/** 📍 자리에 닿음(지도·이어 하기) → { ok, isNew } */
export function isleSpot(id) {
  return houseDo((p) => isleSpotRule(p, id, Date.now()));
}
/** ❤️/💪 조개 넷으로 하나 늘리기 → { ok, k, hearts, stMax } */
export function islePick(k) {
  return houseDo((p) => islePickRule(p, k, Date.now()));
}
/** 🎒 함께 갈 친구 둘 → { ok, ids } */
export function isleMates(ids) {
  return houseDo((p) => isleMatesRule(p, ids, Date.now()));
}
/** ⚔️ 지킴이 대결 답 하나 → { ok, boss, hearts } · 'dark' 'over' 'bad' (v476 — 하루 한 판 · 맞히면 지킴이 체력 · 틀리면 ❤️) */
export function isleBossAnswer(want, right, day = 0) {
  return houseDo((p) => isleBossAnswerRule(p, want, right, Date.now(), day));
}
/** 🎯 이긴 지킴이에게 던질 기회 빼기 — rid: 예약 이름(장부 줄) → { ok, id, d } · 'none' (v476) */
export function isleBossTake(rid) {
  return houseDo((p) => isleBossTakeRule(p, Date.now(), rid));
}
/** 🎯 안 던지고 닫았다 → 기회 돌려주기 — 뺀 날(day)의 그 예약(rid)만 → { ok } · 'none' (v476 · Codex 340·341 P1) */
export function isleBossGiveBack(day, rid) {
  return houseDo((p) => isleBossGiveBackRule(p, day, rid));
}
/** 🎯 그 예약이 아직 내 것인가 → { ok } · 'lost' (저장된 기록으로 · 바꾸지 않는다 · v476 Codex 342) */
export function isleBossHeld(day, rid) {
  return houseDo((p) => isleBossHeldRule(p, day, rid));
}
// 🎣 학습 낚시터 (v366) — 도감·💰는 저장된 프로필로 한 트랜잭션(houseDo — 두 창이 같은 날 한도를 넘겨 받지 않게 · 저장이 안 되면 없던 일)
/** 🎣 낚시 저장값 (그리기용 복사본) */
export function lakeRaw() {
  return copyLake(profile && profile.fishing);
}
/** 🐟 한 마리 낚음 — { key, cm } → { ok, first, best, coins } · 날은 트랜잭션 안의 시각으로 */
export function lakeCatch(fish) {
  return houseDo((p) => lakeCatchRule(p, fish, Date.now()));
}
/** 🧸 낚시터 친구를 만남 (v482) — 하루 한 번 · 저장된 프로필로 한 트랜잭션 */
export function lakeFriend(id) {
  return houseDo((p) => lakeFriendRule(p, id, Date.now()));
}
/** 🔮 신비한 생물을 만남 (v484) — 하루 한 마리 · 💰까지 저장된 프로필로 한 트랜잭션 */
export function lakeMyth(id) {
  return houseDo((p) => lakeMythRule(p, id, Date.now()));
}
/** 🚢 조선소 문제 하나를 넘어감 (v498) — from = 화면이 본 문제 수(다른 창이 먼저 넘겼으면 'changed') · 저장된 프로필로 한 트랜잭션 */
export function lakeWork(from) {
  return houseDo((p) => lakeWorkRule(p, from, Date.now()));
}
/** 🎒 채비 사기 (v368) — 미끼·찌·낚싯대 색은 낚시 규칙 · 모자·조끼는 옷장 규칙(wearBuyRule — 사면 바로 입음) · 저장된 프로필로 한 트랜잭션(두 창이 두 번 사지 않게) */
export function lakeBuy(id) {
  const g = lakeGearOf(id);
  if (g && g.kind === 'wear') return houseDo((p) => wearBuyRule(p, id, Date.now()));
  return houseDo((p) => lakeGearRule(p, id, Date.now()));
}
/** 🗺️ 물가 · 🐛 미끼 · 🎣 낚싯대 색 고르기 (v368) — want = { place?, bait?, rod? } · 바꾼 시각은 트랜잭션 안에서 */
export function lakePick(want) {
  return houseDo((p) => lakePickRule(p, want, Date.now()));
}
// 🐠 진우 아쿠아리움 (v399) — 💰·가방·놓은 자리는 저장된 프로필로 한 트랜잭션(houseDo — 저장 실패면 { ok: false, why: 'save' })
/** ⬆️ 수조 단계 올리기 — want = 화면이 보여 준 단계 */
export function aquaUpTier(want) {
  return houseDo((p) => aquaTierRule(p, want));
}
/** 🛒 장식 사기 */
export function aquaBuy(id) {
  return houseDo((p) => aquaBuyRule(p, id));
}
/** 🐟 물고기 넣기 · 빼기 */
export function aquaPut(key) {
  return houseDo((p) => aquaPutRule(p, key, Date.now()));
}
export function aquaTake(key) {
  return houseDo((p) => aquaTakeRule(p, key, Date.now()));
}
/** 🐚 장식 칸에 놓기 · 빼기(id '') */
export function aquaSlot(slot, id) {
  return houseDo((p) => aquaSlotRule(p, slot, id, Date.now()));
}
// 🎟️ 아쿠아리움 손님 맞이 (v401) — 정산·장부 💰는 저장된 프로필로 한 트랜잭션(두 창이 같은 무리를 두 번 받지 않게 · 저장 실패면 { ok: false, why: 'save' })
/** 🧾 한 무리 정산 — req = { n, t, good, sec, likes, visitors } · 날은 트랜잭션 안의 시각으로 */
export function tourEnd(req) {
  return houseDo((p) => tourEndRule(p, req, Date.now()));
}
/** 📊 지난주 장부를 봤다 — req = { week, good } */
export function tourBook(req) {
  return houseDo((p) => tourBookRule(p, req, Date.now()));
}
/** 🎹 태블릿으로 치기 한 판 끝 (v402) — 💰는 저장된 프로필로 한 트랜잭션에서(두 창이어도 하루 TAP_DAY번) · 날은 트랜잭션 안의 시각으로 ·
 *  📖 책 곡 열 번이 차면 🎯 잡기 기회도 같은 트랜잭션에서(v413 음악 포켓몬 → v429 기회 — chances) */
export function pianoTap(req) {
  return houseDo((p) => pianoTapRule(p, req, Date.now()));
}
/** 🎧 「다 쳤어요 ✋」 (v402) — 음표 칸은 저장된 프로필로 한 트랜잭션에서(하루 세 칸) · 다섯 칸이 차면 🎯 잡기 기회도 같은 트랜잭션에서(v404 음악 포켓몬 → v429 기회 — chances) */
export function pianoListen(req) {
  return houseDo((p) => pianoListenRule(p, req, Date.now()));
}
/** 🎹 밀린 몫 (v404) — 음악 화면에 들어올 때 · 업데이트 전·저장 실패로 못 받은 몫 → { ok, chances } (v429부터 🎯 잡기 기회로 바뀐다) */
export function pianoMonsDue() {
  return houseDo((p) => pianoMonsDueRule(p, Date.now()));
}
/** 🟪 음악스톤이 생기기 전 🎉 판 몫 (v495) — 음악 화면에 들어올 때 한 번 → { ok, n } */
export function pianoStoneDue() {
  return houseDo((p) => pianoStoneDueRule(p, Date.now()));
}
/** 🎯 음악 잡기 기회 하나 빼기 (v429) — 잡기 화면을 띄우기 전에(두 창이 같은 기회를 두 번 던지지 못하게) */
export function pianoTakeThrow() {
  return houseDo((p) => musicTakeRule(p));
}
/** 🎯 뺐는데 한 번도 안 던지고 닫았다 → 돌려준다 (v429) */
export function pianoGiveBackThrow() {
  return houseDo((p) => musicGiveBackRule(p));
}
/** 🎯 던져서 판정이 났다 — 📤 기록 줄에 잡음·놓침과 포켓몬 (v429 · 기록만 · 잡기 저장과 따로) */
export function pianoJudged(id, caught) {
  return houseDo((p) => musicJudgedRule(p, id, caught, Date.now()));
}
/** 🎯 남은 음악 잡기 기회 (v429 · 그리기용 — 메모리 프로필) */
export function pianoThrowsLeft() {
  return musicThrowsLeft(profile && profile.piano);
}
/** 🎹 지금 음악 기록 (그리기용 — 고쳐 읽은 새 객체) */
export function pianoNow() {
  return pianoOf(profile && profile.piano);
}
/**
 * 🎬 영어 영상 시험 한 판 끝 (v430) — 💰(그 단계에서 더 높은 칸을 처음 넘을 때 차액만)·넘은 단계·🎯 영어 잡기 기회(그 단계 100점을 처음)를
 * **저장된 프로필로** 한 트랜잭션에서(두 창이 같은 칸을 두 번 받지 못하게) · 시각은 트랜잭션 안에서 · 저장 실패는 {ok:false, why:'save'}
 * args = { title 영상 제목, stage 1~5, correct 처음 낸 답으로 맞힌 수, wrong { 유형: 틀린 수 }, known? 시험이 있는 제목들(안 주면 받아 둔 사본 — entestsync.enTestsNow) }
 * 받은 뒤 그날 하루 칸(📤)에 판 · 넘은 판 · 생긴 기회 (프로필 저장 뒤 따로라 드물게 못 적으면 그 한 판만 빠진다 — 💰·기회와는 상관없다)
 * @returns {Promise<object>} entest.enTestRule의 돌려줌 (ok·why·coins·tier·passed·firstPass·opened·chance·best·s·left·day …)
 */
export async function enTestFinish(args) {
  const a = args && typeof args === 'object' ? args : {};
  const known = a.known || Object.keys(enTestsNow().tests);
  const r = await houseDo((p) => enTestRule(p, { ...a, known, now: Date.now() }));
  if (r && r.ok) await applyDailyDelta(r.day, { enTestRuns: 1, ...(r.passed ? { enTestPass: 1 } : {}), ...(r.chance ? { enTestBall: 1 } : {}) }).catch(() => {});
  return r;
}
/** 🎯 영어 잡기 기회 하나 빼기 (v430) — 잡기 화면을 띄우기 전에(두 창이 같은 기회를 두 번 던지지 못하게) */
export function enTakeThrow() {
  return houseDo((p) => enTakeRule(p));
}
/** 🎯 뺐는데 한 번도 안 던지고 닫았다 → 돌려준다 (v430) */
export function enGiveBackThrow() {
  return houseDo((p) => enGiveBackRule(p));
}
/** 🎯 남은 영어 잡기 기회 (v430 · 그리기용 — 메모리 프로필) */
export function enThrowsLeft() {
  return enLeftOf(profile && profile.enThrow);
}
/** 🎯 던져서 판정이 났다 (v430) — 그날 하루 칸(📤)에 잡음·놓침 하나 · 기록만(잡기 저장·도감과 따로) · id = 포켓몬 번호 → {ok} */
export async function enJudged(id, caught) {
  if (!/^\d{1,4}$/.test(String(id))) return { ok: false, why: 'id' };
  try {
    await applyDailyDelta(enDayKey(Date.now()), caught ? { enTestCaught: 1 } : { enTestFled: 1 });
    return { ok: true };
  } catch {
    return { ok: false, why: 'save' };
  }
}
/** 🎬 영화 감상문 (v485) — 쓰던 글 저장 · 다 씀(글 + 💰 + 🔶) 모두 저장된 프로필로 한 트랜잭션 · 저장 실패는 {ok:false, why:'save'} */
export const filmDraft = (a) => houseDo((p) => filmDraftRule(p, { ...a, now: Date.now(), day: enDayKey() }));
export const filmFinish = (a) => houseDo((p) => filmFinishRule(p, { ...a, now: Date.now() })); // day는 essays에 적은 날 그대로
export const filmMap = () => filmOf(profile && profile.film);
/** 🎬 지금 시험 기록 { 영상 제목: 칸 } (v430 · 그리기용 — 고쳐 읽은 새 객체 · 칸 꼴은 entest.js 머리) */
export function enTestMap() {
  return enTestOf(profile && profile.enTest);
}
/** 📚 국어 글 한 편을 다 읽었다 — 잘못 읽기 횟수 + 받을 별이 있으면 별·💰를 저장된 프로필로 한 트랜잭션에서(houseDo = applyHouseRule = mutateProfile)
 *  ids = 지금 있는 카드 id · 날은 트랜잭션 안의 시각으로 센다(창을 연 날이 아니라) */
export async function korFinish(cardId, misses, ids, evMiss = 0, opts = {}) {
  const r = await houseDo((p) => korFinishRule(p, cardId, Date.now(), misses, ids, evMiss, opts)); // evMiss — 🟩 "한 번에 다 맞힘" 판정 · opts.noStone 🎧 글로 읽고 풀었다
  // 📈 읽은 기록 줄이 새로 생겼으면 그날 하루 기록에도 (v314 — 📈 주간 흐름 국어 줄) · 프로필 저장 뒤 따로라 드물게 못 적으면 그 한 편만 빠진다(별·💰와는 상관없다 — 수학 푼 문제 수와 같은 꼴)
  const dd = r && r.ok && r.newRead ? korDayDelta(r.newRead) : null;
  // 📤 별을 받은 글의 🎯 판정 (v422 — 국어 요약에만 · 같은 날 기록에 함께 · 같은 읽기는 한 칸)
  if (dd && dd.date && r.star) dd.delta = { ...dd.delta, korPrize: [korPrizeKey('read', r.newRead.t, r.star, r.newRead.f, r.newRead.n, r.noCatch ? 'm' : 'w')] };
  if (dd && dd.date) await applyDailyDelta(dd.date, dd.delta).catch(() => {});
  return r;
}
/** 🎯 국어 잡기 기회 하나 빼기 — 잡기 화면을 띄우기 전에(두 창이 같은 기회를 두 번 던지지 못하게) */
export function korTakeThrow() {
  return houseDo((p) => korTakeRule(p));
}
/** 🎯 뺐는데 한 번도 안 던지고 닫았다 → 돌려준다 */
export function korGiveBackThrow() {
  return houseDo((p) => korGiveBackRule(p));
}
/** 🎯 남은 국어 잡기 기회 (그리기용) */
export function korThrowsLeft() {
  return pendingOf(profile.korThrow);
}
/** 🔤 오늘의 낱말 한 판을 끝냈다 — 낱말 칸 + 그날 처음이면 💰·🎯(·🟩)를 한 트랜잭션에서 · answers = [{ id, ok }] (낱말마다 처음 고른 것) · ids = 지금 있는 낱말 id */
export function korWordsFinish(answers, ids) {
  return houseDo((p) => korWordsRule(p, answers, Date.now(), ids));
}
/** 🧩 오늘의 퍼즐 한 판을 끝냈다 — 퍼즐 칸 + 그날 처음이면 💰·🎯(·🟩)를 한 트랜잭션에서 · answers = [{ id, ok, from }] (퍼즐마다 처음 낸 것) · ids = 지금 있는 퍼즐 id */
export function korPuzzleFinish(answers, ids) {
  return houseDo((p) => korPuzzleRule(p, answers, Date.now(), ids));
}
/** 🖊️ 논술 한 판을 끝냈다 — 그 주제의 칸 + 그날 처음이면 💰·🎯 논술 잡기 기회 (한 트랜잭션) · ans = { id, ok, from } · ids = 지금 있는 주제 id(📰 신문 주제도 — 그 판의 💰·🎯 몫은 규칙이 id로 가른다, v428) */
export function nonsulFinish(ans, ids) {
  return houseDo((p) => nonsulRule(p, ans, Date.now(), ids));
}
/** 🎯 논술 잡기 기회 하나 빼기 — 잡기 화면을 띄우기 전에(두 창이 같은 기회를 두 번 던지지 못하게) */
export function nonsulTakeThrow() {
  return houseDo((p) => nonsulTakeRule(p));
}
/** 🎯 뺐는데 한 번도 안 던지고 닫았다 → 돌려준다 */
export function nonsulGiveBackThrow() {
  return houseDo((p) => nonsulGiveBackRule(p));
}
/** 🎯 남은 논술 잡기 기회 (그리기용) */
export function nonsulThrowsLeft() {
  return pendingOf(profile.nonsulThrow);
}
/** 🖊️ 논술 칸 { id: { box, due, at, miss, d0 } } (그리기용 복사본) */
export function nonsulMap() {
  return wordsOf(profile.nonsul);
}
/** 🖊️ 논술 보상 받은 날 { 날 번호: 1 } (그리기용 복사본) — 생활·📖 주제 판만 (📰 신문 판은 nonsulNewsDayMap, v428) */
export function nonsulDayMap() {
  return wordDaysOf(profile.nonsulDay);
}
/** 📰 신문 논술 보상 받은 날 { 날 번호: 1 } (그리기용 복사본, v428 — 생활 논술과 하루 몫이 따로) */
export function nonsulNewsDayMap() {
  return wordDaysOf(profile.nonsulNewsDay);
}
/** 🖊️ 논술 한 날 { 날 번호: 1 } (그리기용 · v428) — 생활·신문 어느 쪽이든 그날 판을 끝냈으면 (🎣 낚시터·🐠 여행 과목 몫) */
export function nonsulDoneDayMap() {
  return mergeWordDays(profile.nonsulDay, profile.nonsulNewsDay);
}
/** 🔤 철자 노트 진도 { 낱말: { box, due, at, miss, d0 } } (그리기용 복사본, v356) */
export function spellMap() {
  return wordsOf(profile.spell);
}
/** 🔤 마지막으로 풀 때 본 틀린 수 { 낱말: n } (그리기용 복사본, v356 · Codex 161차 #3) */
export function spellSeenMap() {
  return spellSeenOf(profile.spellSeen);
}
/** 🔤 철자 쪽지 보상 받은 날 { 날 번호: 1 } (그리기용 복사본, v356) */
export function spellDayMap() {
  return wordDaysOf(profile.spellDay);
}
/** 🔤 철자 쪽지 끝 (v356) — 낱말마다 진도 + 그날 처음 끝낸 쪽지 💰10을 한 트랜잭션에서(두 창·다시 저장에도 💰 한 번) · rows = 받아 둔 낱말 */
export function spellFinish(results, rows) {
  return houseDo((p) => spellFinishRule(p, results, Date.now(), rows));
}
/**
 * 📝 문법 쪽지 한 장을 끝냈다 — 그 단원 칸·본 문제·오개념 수 · 처음 ⭐면 💰 · 🎁 깜짝 포켓몬 (한 트랜잭션, v348 → v349 ⚡💰 계단은 player.js)
 * ans = { id, ok, from, qs, miss } · ids = 지금 있는 단원 id · pool = 깜짝 포켓몬 후보(영어 명단 — 못 잡은 것은 규칙이 고른다) ·
 * rolls = 쪽지를 열 때 뽑아 둔 수(다시 저장해도 같은 추첨 — 🔍 Codex 152차 #2 · 난수는 규칙이 불릴 때마다 새로 만든다)
 */
export function grammarFinish(ans, ids, pool, rolls) {
  return houseDo((p) => grammarRule(p, ans, Date.now(), ids, { pool, rng: rngFrom(rolls) }));
}
/** 📝 문법 칸 (그리기용 복사본) */
export function grammarMap() {
  return wordsOf(profile.grammar);
}
/** 📝 v348 진단으로 건너뛴 단원 (그리기용 복사본 — 쪽지 단원 고르기가 건너뛴다) */
export function grammarKnownMap() {
  return knownOf(profile.grammarKnown);
}
/** 📝 단원마다 본 문제 (그리기용 복사본) */
export function grammarSeenMap() {
  return seenOf(profile.grammarSeen);
}
/** 🎬 낸 영상 문제 { V###: { d, w } } (그리기용 복사본 — 쉬는 문제를 건너뛸 때, v350) */
export function grammarVideoMap() {
  return videoSeenOf(profile.grammarVideo);
}
/** 📮 편지 장부 (그리기용 복사본, v351) */
export function lettersMap() {
  return lettersOf(profile.letters);
}
/** 📮 이 판을 처음 연 날 적기 (첫 편지는 그날 바로(v358) — 이미 있으면 그대로) */
export function letterStart() {
  return houseDo((p) => letterStartRule(p, Date.now()));
}
/** 📮 편지를 열었다 (빨간 점 끄기 — 그 편지가 저장된 프로필에서도 지금 편지일 때만) · list = 원고 편지 목록 */
export function letterSeen(mon, list) {
  return houseDo((p) => letterSeenRule(p, mon, Date.now(), list));
}
/** ✉️ 답장 보내기 — 한 트랜잭션에서 지금 편지·봉투를 다시 보고 이름표(at)를 정한다 (두 창이 같이 눌러도 하나) */
export function letterSend(mon, text, list) {
  return houseDo((p) => letterSendRule(p, mon, text, Date.now(), list));
}
/** 📮 비공개 저장소의 답장 붙이기 — 그 글에 한 번만 · 🌟·👍·🙂 선물까지 (한 트랜잭션) */
export function letterApply(rows, list) {
  return houseDo((p) => letterReplyRule(p, rows, Date.now(), list));
}
/** 📮 답장을 읽었다 (그 글의 id — 화면에서 [다 읽었어요]를 눌렀을 때) */
export function letterRead(id) {
  return houseDo((p) => letterReadRule(p, id, Date.now()));
}
/** 🎁 고친 글을 따라 읽고 선물 열기 (v360 — 선물·읽음을 한 트랜잭션 · 두 창이 같이 눌러도 한 번) · say = { n, ok } */
export function letterOpen(id, say) {
  return houseDo((p) => letterOpenRule(p, id, Date.now(), say));
}
/** ✍️ 서술형 글 보내기 — 한 트랜잭션에서 "답장 기다리는 글 하나"를 저장된 프로필로 다시 보고, 이름표(at)를 정하고, 첫 글이면 💰5 (두 창이 같이 눌러도 하나) · cards = 지금 있는 카드 */
export function korWriteAdd(cardId, text, cards) {
  return houseDo((p) => writeAddRule(p, cardId, text, Date.now(), cards));
}
/** 💡 논술 내 이유 한 줄 보내기 (v355) — 한 트랜잭션에서 판을 끝낸 주제인지·답장 기다리는 글이 있는지 저장된 프로필로 다시 보고, 처음이면 💰5 · t = 주제 · side = 판에서 고른 편 · cards = 내 이유 카드 */
export function nonsulReasonAdd(t, side, line, cards) {
  return houseDo((p) => reasonAddRule(p, t, side, line, Date.now(), cards));
}
/** 📬 비공개 저장소의 답장 붙이기 — 그 글에 한 번만 · 보상은 카드마다 평생 한도까지 · 💡 내 이유 ✅면 🎯 논술 잡기 (한 트랜잭션) */
export function korWriteApply(replies, cards) {
  return houseDo((p) => writeReplyRule(p, replies, Date.now(), cards));
}
/** 📬 답장을 읽었다 (그 글의 id — 화면에 실제로 보였을 때만, korwriteview.watchRead) */
export function korWriteRead(cardId, id) {
  return houseDo((p) => writeReadRule(p, cardId, id, Date.now())); // 📬 읽은 시각(v314) — 트랜잭션 안의 규칙이 적는다
}
/** ✍️ 서술형 기록 (그리기용 복사본) */
export function korWritesMap() {
  return writesOf(profile.korWrites);
}
/** 🔤 낱말 칸 { id: { box, due, at, miss } } (그리기용 복사본) */
export function korWordsMap() {
  return wordsOf(profile.korWords);
}
/** 🔤 낱말 보상 받은 날 { 날 번호: 1 | 2 } (그리기용 복사본) */
export function korWordDayMap() {
  return wordDaysOf(profile.korWordDay);
}
/** 🧩 퍼즐 칸 { id: { box, due, at, miss, d0 } } (그리기용 복사본) */
export function korPuzzleMap() {
  return wordsOf(profile.korPuzzle);
}
/** 🧩 퍼즐 보상 받은 날 { 날 번호: 1 | 2 } (그리기용 복사본) */
export function korPuzzleDayMap() {
  return wordDaysOf(profile.korPuzzleDay);
}
/** 🎯 오늘 판 기회 (v422 · 그리기용) — kind 'word'|'pz'|'ns'|'nn'(📰 신문 논술, v428) → { won, left } (korwords.ballOf · 오늘 💰를 받은 판이 있나도 함께 본다) */
export function korBallToday(kind, now = Date.now()) {
  const f = { word: ['korWordBall', 'korWordDay'], pz: ['korPuzzleBall', 'korPuzzleDay'], ns: ['nonsulBall', 'nonsulDay'], nn: ['nonsulNewsBall', 'nonsulNewsDay'] }[kind];
  if (!f) return { won: false, left: true };
  return ballOf(profile[f[0]], dayNum(now), wordsToday(profile[f[1]], now) > 0);
}
/** 📚 받은 별 { '카드id:별': 날 } (그리기용 복사본) */
export function korDoneMap() {
  return copyRestsDone(profile.korDone);
}
/** 📦 새 국어 글 묶음 시작 날 { 묶음: 'YYYY-MM-DD' } (그리기용 복사본, v320) */
export function korDripMap() {
  return dripOf(profile.korDrip);
}
/** 📦 묶음 시작 날 정하기 — 원고에 묶음 글이 있고 아직 시작 날이 없을 때만 오늘로 · 저장된 프로필로 한 트랜잭션 (v320) */
export function korDripStart(ids, today) {
  return houseDo((p) => dripStartRule(p, today, ids));
}
/** 🔤 이은 낱말 { 'p:카드:낱말': 날 번호 } (그리기용 복사본, v329) */
export function korMatchMap() {
  return matchedOf(profile.korMatch);
}
/** 🔤 낱말 이어 주기 한 판을 다 이었다 — 그 판 낱말을 저장된 프로필로 한 트랜잭션에서 표시 → { ok, n 새로 표시한 수 } (n 0 = 다른 창이 먼저, v329) */
export function korMatchMark(ids) {
  return houseDo((p) => korMatchRule(p, ids, Date.now()));
}
/** 💊 고르기 창 — 데리고 있는 포켓몬 id (한 마리 이상) */
export function ownedMonIds() {
  return Object.keys(profile.caught || {}).map(Number).filter((id) => id > 0 && haveCount(id) > 0);
}
/** 💊 💤 막대 { have, need, full } */
export function monExp(id) {
  return expOf(profile.mons[id]);
}
/** 🏠 한 가지 가구를 가질 수 있는 수 (💊 캡슐은 2) */
export function houseFurnMax(id) {
  return furnMax(profile, id);
}
/** 🏠 지금 집 (이 창의 프로필로 고쳐 읽은 것 — 그리기용) */
export function houseNow() {
  return houseOf(profile);
}
/** 🏠 서랍에 남은 가구 { 가구id: 개수 } (그리기용) */
export function houseLeft() {
  return leftOf(profile);
}
/** 🏠 지금 집의 모양 { size, rooms, max } — 넓히기(📐·🏗️)에서 셈한 방 크기·있는 방·가구 한도 (그리기용) */
export function houseShapeNow() {
  return houseShape(profile);
}

/**
 * 🎟️ 다음 영상 교환권 사기.
 * 가격은 카탈로그에서 가져오고(호출부가 못 정함), 이미 가진 것은 거절하고,
 * 학습 조건은 verify()로 **여기서 다시** 확인한다. 교환권은 가방에 들어가고
 * 아빠가 파일을 넣어 줄 때까지 남아 있다.
 * @param {() => Promise<boolean>} verify 지금도 조건을 채우는지 (저장소에서 새로 계산)
 */
export async function buyTicket(contentId, verify, base) {
  const c = findVoucher(contentId); // 🎬 영상이든 🎁 선물이든 같은 줄의 교환권
  if (!c) return false;
  const price = c.price;                                     // 가격은 카탈로그가 정한다 (호출부가 못 정함)
  if (itemCount(`ticket_${contentId}`) > 0) return false;     // 이미 가진 교환권은 또 안 산다
  if ((profile.coins || 0) < price) return false;            // 빠른 거르기
  // 학습 조건은 **구매 경로 안에서** 다시 확인한다 — 화면의 버튼을 억지로 켜도 통과 못 한다
  if (verify && !(await verify())) return false;
  const cost = { coins: price };
  // 🎟️ 지금 누적치를 기준선으로 함께 넘긴다 → 다음 영상 조건은 0부터 다시 센다.
  // 코인을 못 치르면 purchaseRule이 기준선도 안 건드린다 (한 트랜잭션이라 갈라지지 않는다)
  const gain = { items: { [`ticket_${contentId}`]: 1 }, unlockBase: base || null, once: `ticket_${contentId}` }; // once = 저장된 가방에 이미 있으면 거절 (두 창)
  const r = await runProfileOp(() => applyPurchase(cost, gain), (pf) => purchaseRule(pf, cost, gain));
  return r.ok;
}

/** 포켓몬의 꾸밈·상태 → { gear, dye, hp } (없으면 null 필드, hp는 기본 100) */
export function getLook(monId) {
  const m = profile.mons[monId] || {};
  // anchor = 그림에서 자동으로 찾은 머리 위치 / gearPos = 아이가 직접 끌어다 놓은 자리(있으면 우선)
  // shiny = 🌈 이로치(영구) · shinyUrl = 받아 둔 이로치 그림(없으면 null → 일반 그림 + ✨ 배지)
  // formUrl = 🟢 지가르데 모습 그림 — 10%폼(v352 — 받아 둔 것만 · 없으면 null → 50%폼 그림) · 1%폼(v359 — 앱이 그린 코어 그림) — setFigure가 이로치보다 먼저 본다
  const zf = Number(monId) === ZYG_ID ? myZygForm() : '50';
  const formArt = zf === '10' ? formUrl(ZYG_ID, 'ten') : zf === '1' ? CORE_FORM_URL : null;
  return { gear: m.gear || null, dye: m.dye || null, hp: hpOf(monId), anchor: anchorFor(monId), gearPos: m.gearPos || null, shiny: !!m.shiny, shinyUrl: m.shiny ? shinyUrl(monId) : null, formUrl: formArt };
}

/** 🟢 지가르데 큐브 장부 (그리기용 복사본, v352) */
export function zygMap() {
  return zygOf(profile.zyg);
}
/** 🟢 셀(또는 코어) 찾기 — 저장된 프로필로 그날 몫·과목을 다시 본다 (두 창이 같이 눌러도 하나) */
export function zygFind(sub) {
  return houseDo((p) => zygFindRule(p, sub, Date.now()));
}
/** 🟢 도감에서 지가르데 모습 고르기 ('10' | '50') */
export function zygForm(form) {
  return houseDo((p) => zygFormRule(p, form, Date.now()));
}
/** 💠 배틀에서 메가진화할 수 있나 — 🔑 + 💠를 낀 포켓몬 · 지가르데는 셀 100(퍼펙트폼)일 때만 (원작 규칙 · v352) */
export function megaReady(id) {
  const f = formsOf(id);
  const has = f && f.mega ? true : Number(id) === ZYG_ID && zygPerfect(profile.zyg);
  return !!(has && hasKeystone() && hasMegaStone(id));
}
/** ⚡ 💍 Z링을 가지고 있는지 (Z기술의 전제 · Z 판) */
export function hasZRing() {
  return itemCount(ZRING_ID) > 0;
}
/**
 * ⚔️ 배틀의 특별한 힘 — 💠·🍲 말고 새로 더한 것을 한 곳에서 (세 과목의 「내보낼 포켓몬」 목록 세 벌은 그대로 · 기본안 1-4 #16)
 * → { z: { crystal, ko, move, emoji, kind, sig } | null } · moveType = 앱 기술 타입(battle.typeOf — battle.js가 넘긴다 · xp.js는 battle.js를 안 부른다)
 */
export function battlePowers(id, moveType) {
  return { z: zMoveOf(id, moveType, profile.items), tera: hasTeraOrb() ? { type: teraTypeOf(id, moveType, profile.mons[id]) } : null };
}
/** 💎 🔮 테라스탈오브를 가지고 있는지 (테라스탈의 전제 · 테라 판) */
export function hasTeraOrb() {
  return itemCount(TERA_ORB_ID) > 0;
}
/** 💎 이 포켓몬의 지금 테라스탈타입 (moveType = 앱 기술 타입 — 부르는 쪽이 넘긴다) */
export function teraTypeNow(id, moveType) {
  return teraTypeOf(id, moveType, profile.mons[id]);
}
/** 💎 ◇ 테라피스 하나 — ⚔️ 트레이너 배틀을 이기면(🔁 다시 대결도 · 연습은 결과를 안 반영해 이 길을 안 탄다) */
export function gainTeraShard() {
  addDelta({ items: { [TERA_SHARD_ID]: 1 } });
  profile.items[TERA_SHARD_ID] = (profile.items[TERA_SHARD_ID] || 0) + 1;
  return itemCount(TERA_SHARD_ID);
}
/**
 * 💎 테라스탈타입 바꾸기 — 저장된 기록으로 한 트랜잭션(◇를 두 창이 나눠 쓰지 못하게) · 저장이 안 되면 같은 규칙을 메모리에
 * @returns {Promise<{ok:boolean, why?:string, cost?:number}>}
 */
export async function setTeraType(monId, to, moveType) {
  const r = await runProfileOp(() => applyTeraTx(monId, to, moveType), (pf) => teraRule(pf, monId, to, moveType));
  const { profile: _p, ...rest } = r || {};
  return { ok: false, ...rest };
}
/** 🟢 배틀의 지가르데 — { perfect } (지가르데가 아니면 null) · 퍼펙트폼 = 셀 100 → HP 절반 아래에서 스웜체인지 */
export function zygBattle(id) {
  if (Number(id) !== ZYG_ID) return null;
  return { perfect: zygPerfect(profile.zyg), perfectUrl: formUrl(ZYG_ID, 'perfect') };
}

/** 🌈 이로치를 입힐 수 있는 남은 횟수 (스톤 하나 = 3번) */
export function shinyLeft() {
  return shinyUsesLeft(profile.items);
}

/** 🌈 이로치 입히기 — 트랜잭션(횟수 1번 + shiny 표시 한 번에). @returns {Promise<{ok:boolean, why?:string}>} */
export async function useShinyStone(monId) {
  if (shinyLeft() < 1) return { ok: false, why: 'item' };
  const r = await runProfileOp(() => applyShiny(monId, SHINY_STONE.id), () => ({ ok: false, why: 'save' }));
  return { ok: !!(r && r.ok), why: r && r.why };
}

/** 📦 받은 구호품 id → 받은 때 */
export function parcelsReceived() {
  return { ...(profile.parcels || {}) };
}

/**
 * 📦 아빠의 구호품 받기 — 저장된 프로필에서 판정하는 트랜잭션(db.applyParcel). 저장이 안 되면 없던 일:
 * 메모리에만 넣고 "받았어요"를 띄우면 다시 열 때 가방에 없다 (Codex 29차 #2와 같은 함정). 다음에 앱을 열면 다시 온다
 * @returns {Promise<{ok:boolean, why?:string, items?:Object}>} why: 'bad' | 'done' | 'save'
 */
export async function receiveParcel(raw) {
  const r = await runProfileOp(() => applyParcel(raw), () => ({ ok: false, why: 'save' }));
  return { ok: !!(r && r.ok), why: r && r.why, items: r && r.items };
}

/** 🎤 이 영상에서 지금 받을 💰·🔶이 있나 — 말해 본 문장 눈금(v263) (메모리 프로필 — 최종 판정은 db.videoStoneRule이 저장된 기록으로) */
export function videoStoneOwed(v) {
  const o = videoOwed(v, profile.parcels);
  return o.stones > 0 || o.coins > 0;
}

/**
 * 🏁 영상 끝까지 → 🔶 받기 — 저장된 프로필에서 판정하는 트랜잭션(db.applyVideoStones). 저장이 안 되면 없던 일 (구호품과 같다):
 * "받았어요"를 띄우고 가방에 없으면 안 된다. 놓친 영상은 다음에 앱을 열 때 📦 창이 다시 챙긴다
 * @param {Array<{id:string, total:number}>} list 영상 id와 문장 수 (길이별 보상)
 * @returns {Promise<{ok:boolean, why?:string, ids:string[], items?:Object, coins:number}>} why: 'done' | 'save'
 */
export async function receiveVideoStones(list) {
  const r = await runProfileOp(() => applyVideoStones(list), () => ({ ok: false, why: 'save' }));
  return { ok: !!(r && r.ok), why: r && r.why, ids: (r && r.ids) || [], items: r && r.items, coins: (r && r.coins) || 0 };
}

/**
 * 🎤 따라 말하기 → 🔶 받기 (v263) — 오늘 기록의 문턱 다시 보기·받은 수 +1·가방 🔶 +1을 **한 트랜잭션에서** (db.applySpeakStone).
 * 선점만 되고 가방에 안 들어가는 틈이 없다 (Codex 74차 #4). 저장이 안 되면 안 준다 — 셈은 저장된 채라 다음에 다시 본다
 * @returns {Promise<{ok:boolean, why?:string, daily?:object}>} why: 'none'(받을 몫 없음) | 'save'
 */
export async function receiveSpeakStone(date, every, max) {
  const r = await runProfileOp(() => applySpeakStone(date, every, max), () => ({ ok: false, why: 'save' }));
  return r || { ok: false, why: 'save' };
}

/**
 * ✍️ 에세이 고친 문장을 🎤로 따라 읽어 통과 → 🔶 받기 (v318) — 문장(key)마다 한 번 · 하루 max개 · 가방과 오늘 기록과 그 글(entry {date, id})의 받은 표시를 한 트랜잭션에서 (db.applyEssaySayStone)
 * @returns {Promise<{ok:boolean, why?:string, daily?:object}>} why: 'none'(이미 받은 문장·하루 상한) | 'save'
 */
export async function receiveEssaySayStone(date, key, max, entry = null) {
  const r = await runProfileOp(() => applyEssaySayStone(date, key, max, entry), () => ({ ok: false, why: 'save' }));
  return r || { ok: false, why: 'save' };
}

/** ⚪ 이로치 빼기 — 원래 색으로 (공짜, 쓴 횟수는 안 돌아온다). @returns {Promise<{ok:boolean, why?:string}>} */
export async function undoShiny(monId) {
  if (!isShiny(monId)) return { ok: false, why: 'not' };
  const r = await runProfileOp(() => applyUnshiny(monId), () => ({ ok: false, why: 'save' }));
  return { ok: !!(r && r.ok), why: r && r.why };
}

/**
 * 🌕 진짜 황금 몬스터볼 — 잡기 화면이 열릴 때 한 번 굴린다 (TRUE_GOLD_CHANCE = 0.1%).
 * 세상에 하나뿐: 가지고 있으면 굴리지 않고, 저장은 once로 — 두 창이 같은 순간에 뽑아도 하나만 (purchaseRule)
 * @returns {Promise<boolean>} 이번에 새로 찾았나
 */
export async function rollTrueGold(rng = Math.random) {
  if (!trueGoldHit(profile.items, rng)) return false;
  const cost = { coins: 0 };
  const gain = { items: { [TRUE_GOLD.id]: 1 }, once: TRUE_GOLD.id };
  // ★ 저장이 안 되면 없던 일 — 메모리에만 넣고 "찾았다!"를 띄우면 다시 열 때 볼이 사라진다 (Codex 29차 #2)
  const r = await runProfileOp(() => applyPurchase(cost, gain), () => ({ ok: false }));
  return !!(r && r.ok);
}

/** 🌕 이번에 나오나 (순수) — 가지고 있으면 굴리지도 않는다 (세상에 하나뿐) */
export function trueGoldHit(bag, rng = Math.random) {
  if (((bag || {})[TRUE_GOLD.id] || 0) > 0) return false;
  return rng() < TRUE_GOLD_CHANCE;
}

/**
 * 🌕 세상에 하나뿐인 볼은 던지는 순간 **저장소에서** 먼저 쓴다 (한 트랜잭션).
 * 창이 기억하는 가방으로 쓰면 두 창이 같은 볼로 두 번 무조건 잡았고, 늦은 창의 −1이 새로 나온 볼을 지웠다 (Codex 29차 #1).
 * 저장이 안 되면 못 쓴 것 (메모리에서만 빼면 다시 열 때 돌아와 또 쓴다)
 * @returns {Promise<boolean>} 썼나 — false면 다른 창에서 이미 썼거나 저장 실패
 */
export async function spendUniqueBall(ballId) {
  const it = itemById(ballId);
  if (!it || !it.unique) return false;
  const r = await runProfileOp(() => applyPurchase({ coins: 0, items: { [ballId]: 1 } }, {}), () => ({ ok: false }));
  return !!(r && r.ok);
}

/**
 * 🔴 가방 볼을 **저장소에서 먼저** 쓴다 (Codex 32차 ⑨) — 🌕와 같은 길. 창이 기억하는 가방으로 쓰면
 * 다른 창에서 판 하이퍼볼(💰300)·마스터볼(💰600)을 또 던졌다. 저장이 안 되면 못 쓴 것
 */
export async function spendBall(ballId) {
  const it = itemById(ballId);
  if (!it || it.kind !== 'ball' || it.free) return false;
  if (it.unique) return spendUniqueBall(ballId);
  const r = await runProfileOp(() => applyPurchase({ coins: 0, items: { [ballId]: 1 } }, {}), () => ({ ok: false }));
  return !!(r && r.ok);
}

/** 🔴 미리 쓴 볼을 못 던졌을 때 돌려준다 (🌕는 세상에 하나뿐 — refundUniqueBall) */
export async function refundBall(ballId) {
  const it = itemById(ballId);
  if (!it || it.kind !== 'ball' || it.free) return false;
  if (it.unique) return refundUniqueBall(ballId);
  const r = await runProfileOp(() => applyPurchase({ coins: 0 }, { items: { [ballId]: 1 } }), () => ({ ok: false }));
  return !!(r && r.ok);
}

/** 🌕 미리 쓴 볼을 못 던졌을 때(던지는 사이 잡기 화면이 닫힘) 돌려준다 — 그 사이 새로 하나 생겼으면 그대로 (세상에 하나뿐) */
export async function refundUniqueBall(ballId) {
  const gain = { items: { [ballId]: 1 }, once: ballId };
  const r = await runProfileOp(() => applyPurchase({ coins: 0 }, gain), () => ({ ok: false }));
  return !!(r && r.ok);
}
/**
 * 💎 스페셜 한 회차 — 진도 기록과 **보상 지급을 한 트랜잭션**에서 끝낸다 (Codex 11차 #1).
 *
 * 따로 하면 🏅 배지·🏆 플래그만 저장되고 마스터볼·코인이 날아간다. 🏆는 한 번뿐이라 되찾을 길이 없다.
 * @param {(m:object) => {result:object, reward:{xp:number, coin:number, items:Object}}} rule
 *        수학 레코드를 고치고 **그 결과로 정해진 보상**을 돌려주는 순수 함수
 * @returns {Promise<{ok:boolean, result?:object, reward?:object, level?:object, math?:object}>}
 */
export async function commitSpecialRound(rule) {
  await flushProfile(); // 밀려 있던 증분을 먼저 (그래야 트랜잭션이 최신 프로필을 읽는다)
  try {
    const r = await updateMathAndProfile((m, p) => {
      const { result, reward } = rule(m) || {};
      const rw = reward || { xp: 0, coin: 0, items: {} };
      const before = levelFromXp(p.xp || 0).level;
      // 보상을 **같은 트랜잭션에서** 프로필에 적는다 (증분 규칙을 그대로 쓴다)
      mergeProfileDelta(p, { xp: rw.xp || 0, coins: rw.coin || 0, coinsEarned: rw.coin || 0, items: rw.items || {} });
      const after = levelFromXp(p.xp || 0).level;
      return { result, reward: rw, level: { from: before, to: after, leveledUp: after > before } };
    });
    adoptProfile(r.profile); // 저장된 값을 메모리에 (다시 더하지 않는다 — 이미 들어 있다)
    return { ok: true, ...r.out, math: r.math };
  } catch (e) {
    console.warn('💎 스페셜 저장 실패:', e);
    return { ok: false, why: 'save' };
  }
}

/**
 * 🎯 도전 문제 한 회차 — 진도와 보상을 **한 트랜잭션**에서 (2026-09-28).
 * 💎 스페셜과 같은 모양이다: 기록만 커밋되고 보상이 날아가면 "푼 문제는 남았는데 보상이 없는"
 * 상태가 영구히 남는다(처음 맞힌 표시는 한 번뿐이라 다시 받을 수 없다 — Codex 11차 P1).
 * @param {(m:object)=>{result:object, reward:object}} rule cloneMath된 진도를 받아 결과와 보상을 돌려준다
 */
export async function commitChalRound(rule) {
  await flushProfile();
  try {
    const r = await updateMathAndProfile((m, p) => {
      const { result, reward } = rule(m) || {};
      const rw = reward || { xp: 0, coin: 0, items: {}, stone: 0, throws: 0 };
      const before = levelFromXp(p.xp || 0).level;
      // 🔷 스톤은 가방(items)에 같이 실어 보낸다 — 따로 저장하면 그게 실패할 수 있다.
      // ★ 🎯 던지기는 me 프로필이 아니라 **수학 진도**의 카운터(m.throws)라 rule 쪽에서 addPending으로 올린다
      const items = { ...(rw.items || {}) };
      if (rw.stone) items[STONE_MATH.id] = (items[STONE_MATH.id] || 0) + rw.stone;
      mergeProfileDelta(p, { xp: rw.xp || 0, coins: rw.coin || 0, coinsEarned: rw.coin || 0, items });
      const after = levelFromXp(p.xp || 0).level;
      return { result, reward: rw, level: { from: before, to: after, leveledUp: after > before } };
    });
    adoptProfile(r.profile);
    return { ok: true, ...r.out, math: r.math };
  } catch (e) {
    console.warn('🎯 도전 문제 저장 실패:', e);
    return { ok: false, why: 'save' };
  }
}

// ── 🧬 레벨업 · 진화 ──
// ★ `level`·`getLevelInfo`는 **아이의 레벨**(잡기 확률·포켓몬 해금)이다. 포켓몬 한 마리의 레벨은 여기 `monLv` 쪽 —
//   두 개를 섞으면 "아이가 레벨업했는데 꼬부기가 진화"하는 식으로 조용히 어긋난다.

/** 이 포켓몬의 지금 레벨 (Lv1~MAX_LV) */
export function monLv(id) {
  return lvOf(profile.mons[id]);
}

/** 이 포켓몬을 키우는 데 쓰는 스톤 id (🔢 수학 포켓몬은 🔷, 나머지는 🔶 — 진화로 과목이 바뀌면 스톤도 바뀐다) */
export function growStone(id) {
  return stoneIdFor(subjectOf(id));
}

/**
 * 🎒 도감 화면이 필요한 것 한 뭉치 →
 * { lv, max, have, next, stone, stones, coins, canLevel, why, evoAt, evo, ready }
 *  - next: 다음 한 칸의 값 { toLv, stones, coins } (만렙이면 null)
 *  - why:  못 올리는 까닭 'max' | 'none'(한 마리도 없음) | 'stone' | 'coins'
 *  - ready: 지금 진화할 수 있는가 (갈래 고르기는 화면이 한다)
 */
export function growInfo(id) {
  const lv = monLv(id);
  const have = haveCount(id);
  const next = nextCost(lv, id); // 진화하는 종은 진화 레벨에서 멈춘다
  const stone = growStone(id);
  const stones = profile.items[stone] || 0;
  const at = evoAt(id);
  // 까닭의 순서: **데리고 있지 않은 것**이 가장 중요한 정보다 (진화로 다 보낸 모습에 "진화해야 더 큰다"는 엉뚱하다)
  let why = null;
  if (have < 1) why = 'none';
  else if (!next) why = capReason(id, lv) || 'max'; // 'max'(만렙) | 'evolve'(진화해야 더 큰다)
  else if (stones < next.stones) why = 'stone';
  else if ((profile.coins || 0) < next.coins) why = 'coins';
  // 🍬 그 종의 사탕 (2026-10-17) — have: 가진 사탕 · next: 사탕으로 한 칸 { toLv, candies } · ok: 지금 사탕으로 올릴 수 있나
  const candyHave = candyOf(profile.mons[id]);
  const candyNext = candyCost(lv, id);
  return {
    lv, max: MAX_LV, cap: levelCapOf(id), have, next, stone, stones, coins: profile.coins || 0,
    canLevel: !why, why,
    evoAt: at, evo: evoOf(id),
    ready: at !== null && lv >= at && have > 0,
    candy: { have: candyHave, next: candyNext, ok: have > 0 && !!candyNext && candyHave >= candyNext.candies },
  };
}

/** ⬆️ 레벨업 — 값은 트랜잭션 안에서 다시 계산한다 (다른 창이 먼저 올렸으면 값이 다르다) */
export async function levelUpMon(id) {
  const r = await runProfileOp(() => applyLevelUp(id, growStone(id)), () => ({ ok: false, why: 'save' }));
  return r && r.ok ? { ok: true, from: r.from, to: r.to, cost: r.cost } : { ok: false, why: (r && r.why) || 'save' };
}

/** 🍬 사탕으로 레벨업 (2026-10-17) — 값은 트랜잭션 안에서 다시 계산한다 (levelUpMon과 같다) */
export async function candyLevelUpMon(id) {
  const r = await runProfileOp(() => applyCandyLevelUp(id), () => ({ ok: false, why: 'save' }));
  return r && r.ok ? { ok: true, from: r.from, to: r.to, candies: r.candies } : { ok: false, why: (r && r.why) || 'save' };
}

/** 🍬 가진 사탕을 모두 더한 수 (도감의 가방 줄) */
export function candyTotal() {
  return Object.keys(profile.mons || {}).reduce((a, id) => a + candyOf(profile.mons[id]), 0);
}

/**
 * 🧬 진화 — 갈래가 하나면 toId를 안 줘도 된다 (이브이만 골라야 한다).
 * @returns {Promise<{ok:boolean, why?:string, to?:number, lv?:number, first?:boolean, gearBack?:string|null, partnerMoved?:boolean}>}
 */
export async function evolveMon(fromId, toId) {
  const to = toId === undefined || toId === null ? soleEvo(fromId) : Number(toId);
  if (!to) return { ok: false, why: 'to' };
  const check = canEvolve(fromId, monLv(fromId), haveCount(fromId), to);
  if (!check.ok) return check;
  const r = await runProfileOp(() => applyEvolve(fromId, to, HP.max), () => ({ ok: false, why: 'save' }));
  return r && r.ok
    ? { ok: true, to, lv: r.lv, first: r.first, last: r.last, gearBack: r.gearBack, partnerMoved: r.partnerMoved }
    : { ok: false, why: (r && r.why) || 'save' };
}

export function isShiny(monId) {
  const m = profile.mons[monId];
  return !!(m && m.shiny);
}

/**
 * 🎀 장식 위치를 아이가 정한 자리로 저장 (그림 크기에 대한 0~1 비율, 이모지 중심 기준).
 * 자동 추정은 머리 꼭대기만 알 뿐이라 포켓몬에 따라 손·등에 얹히기도 한다 — 그럴 때 직접 옮긴다.
 * pos가 null이면 자동 위치로 되돌림.
 */
export function setGearPos(monId, pos) {
  const m = profile.mons[monId] || (profile.mons[monId] = {});
  if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
    m.gearPos = { x: +pos.x.toFixed(3), y: +pos.y.toFixed(3) };
  } else {
    delete m.gearPos;
  }
  addDelta({ mons: { [monId]: { gearPos: m.gearPos || null } } });
  return m.gearPos || null;
}

// ── ❤️ HP · 🤝 파트너 · 🧪 물약 ──

export function getPartner() {
  return profile.partner || null;
}

/**
 * 🤝 파트너 지정 — **데리고 있는** 포켓몬만, 판정은 트랜잭션 안에서 (Codex 10차 #4).
 * 메모리로 정하면 진화가 옮겨 놓은 파트너를 옛 창이 되돌린다.
 */
export async function setPartner(monId) {
  if (haveCount(monId) < 1) return false;
  profile.partner = Number(monId);                  // 화면에 바로 (❤️ 칩)
  await runProfileOp(() => applyPartner(monId), null); // 저장은 트랜잭션 — 보유 0이면 거기서 거부된다
  return true;
}

/** 포켓몬 HP (기록이 없으면 가득) */
export function hpOf(monId) {
  const m = profile.mons[monId];
  const hp = m && typeof m.hp === 'number' ? m.hp : HP.max;
  return Math.max(0, Math.min(HP.max, hp));
}

export function isTired(monId) {
  return hpOf(monId) === 0;
}

/**
 * HP 더하기/빼기 (0~max로 잘라 저장) → { from, to }
 * 화면에는 바로 보여 주고(메모리), 저장은 **바뀐 만큼**을 트랜잭션 안에서 더한다
 * — 절대값으로 쓰면 두 창이 각각 −20·−10 한 것이 −10만 남는다.
 */
export function changeHp(monId, delta) {
  const r = hpChangeRule(profile, monId, delta, HP.max); // 메모리에 먼저 (화면에 바로 보여 준다)
  if (r.to !== r.from) runProfileOp(() => applyHpChange(monId, r.to - r.from, HP.max), null);
  return { from: r.from, to: r.to };
}

/** 🧪 물약 먹이기 (가방에서 하나 소모 — 소모와 회복이 한 트랜잭션) → { ok, from, to } */
export function usePotion(monId, potionId) {
  const it = itemById(potionId);
  if (!it || it.kind !== 'potion') return { ok: false, from: hpOf(monId), to: hpOf(monId) };
  const r = hpChangeRule(profile, monId, it.heal, HP.max, potionId); // 소모·회복을 한 규칙으로 (메모리)
  if (r.ok) runProfileOp(() => applyHpChange(monId, it.heal, HP.max, potionId), null);
  return r;
}

/**
 * 🎀 장식 장착(gearId) / 벗기(null) — 이전 장식은 가방으로, 새 장식은 가방에서. **한 트랜잭션**.
 *
 * ★ 메모리에서 "지금 낀 것"을 읽어 환불하면 두 창에서 장식이 복제된다(Codex 10차 #1):
 *   창 A에서 진화해 왕관이 이미 가방으로 돌아갔는데, 아직 낀 줄 아는 창 B가 벗기면 왕관이 하나 더 생긴다.
 */
export async function equipGear(monId, gearId) {
  if (gearId) {
    const it = itemById(gearId);
    if (!it || it.kind !== 'gear') return false;
  }
  const mem = gearRule(profile, monId, gearId); // 메모리에 먼저 (화면이 바로 바뀐다)
  if (!mem.ok) return false;
  await runProfileOp(() => applyGear(monId, gearId), null); // 저장은 **저장된 기록** 기준으로 다시 판정 → 복제 없음
  return true;
}

/**
 * 🎨 염색(dyeId, 염색약 한 개 소모) / 원래 색으로(null, 무료). 염색약이 없으면 false.
 * 판정·소모는 **저장된 기록으로** 한 트랜잭션 (Codex 32차 #2) — 창이 기억하는 가방으로 쓰면 다른 창에서 판 염색약을 또 썼다
 * @returns {Promise<boolean>}
 */
export async function applyDye(monId, dyeId) {
  if (getLook(monId).dye === (dyeId || null)) return true;
  if (dyeId && isShiny(monId)) return false; // 🌈 이로치는 제 색이 볼거리 — 염색 필터를 끄므로 염색약만 없어진다 (Codex 8차 #1)
  if (dyeId) { // 빠른 거르기 (진짜 판정은 트랜잭션 안에서)
    const it = itemById(dyeId);
    if (!it || it.kind !== 'dye' || (profile.items[dyeId] || 0) < 1) return false;
  }
  const r = await runProfileOp(() => applyDyeTx(monId, dyeId), (pf) => dyeRule(pf, monId, dyeId));
  return !!(r && r.ok);
}

// ── ⚔️ 배틀 ──

/** 포켓몬의 누적 패배 수 (3번이면 떠남) */
export function lossesOf(monId) {
  const m = profile.mons[monId];
  return m && m.losses ? m.losses : 0;
}

/** 배틀 승리: 상대 포켓몬을 얻음 → { first } */
export function battleWin(opponentId) {
  const first = !profile.caught[opponentId];
  profile.caught[opponentId] = (profile.caught[opponentId] || 0) + 1;
  addDelta({ caught: { [opponentId]: 1 } });
  return { first };
}

/**
 * 배틀 패배: 그 포켓몬의 패배 +1, 정해진 횟수(lossesToLose)면 한 마리 잃고 패배 수 초기화.
 * **누적과 판정을 트랜잭션 안에서** 한다 — 밖에서 세면 두 창이 각각 "3이니 잃음"으로 판정해
 * 두 마리를 잃거나, 반대로 패배 2가 1로 줄어든다.
 * @returns {Promise<{losses:number, lost:boolean}>}
 */
export async function battleLoss(monId, lossesToLose = 3) {
  const r = await runProfileOp(
    () => applyBattleLoss(monId, lossesToLose),
    (pf) => battleLossRule(pf, monId, lossesToLose),
  );
  return { losses: r.losses, lost: r.lost };
}

// ── 🚀 로켓단 습격 (2026-10-09) ──

/** 🚀 빼앗기 판정 ctx — 저장된 프로필의 등급(아빠가 옮긴 것까지)·명단에 있는 종만·🌌 울트라비스트는 빼고 (팔기·교환과 같은 원칙, Codex 31차 #1) */
export function rocketCtx(pf) {
  return { rarity: (id) => rarityIn(pf, Number(id)), known: (id) => rosterSet.has(Number(id)) && !isUltraBeast(Number(id)) };
}

/** 🚀 지금 노릴 수 있는 포켓몬 [{ id, tier }] — 화면용(창의 프로필). 비어 있으면 로켓단이 안 나온다 */
export function rocketTargets() {
  return stealables(profile, rocketCtx(profile));
}

/** 🚀 노릴 포켓몬 하나 (흔함 50 · 보통 35 · 희귀 15) — 없으면 null */
export function rocketPick(rng = Math.random) {
  return pickTarget(rocketTargets(), rng);
}

/** 🚀 로켓단 아지트에 갇힌 포켓몬 [{ id, n }] — 이기면 이 중 하나를 되찾는다 */
export function rocketHideout() {
  return hideout(profile);
}

/** 🚀 아지트에 갇혀 있는 마릿수 (도감 🚀 표시) */
export function rocketHeldCount(id) {
  return rocketHeldOf(profile.mons[id]);
}

/** 🚀 그 과목에서 로켓단이 마지막으로 나온 시각(ms, 없으면 0) — 20분 간격 */
export function rocketLastAt(subject) {
  return Number((profile.rocketLast || {})[subject]) || 0;
}

/** 🚀 물리친 수·진 수 (📊) */
export function rocketRecord() {
  return { won: Number(profile.rocketWon) || 0, lost: Number(profile.rocketLost) || 0 };
}

// 🚀 로켓단 저장은 **저장이 안 되면 메모리로 잇지 않는다** — { ok:false, why:'save' }를 돌려주고 화면이 "다시 저장·나중에"를 묻는다.
// 메모리로 이어 가면 다음 저장이 메모리를 저장된 값으로 덮어 맞힌 답이 사라지거나, 끝내기만 실패하고 보상은 저장돼
// 다시 연 앱에서 같은 배틀로 보상을 두 번 받았다 (Codex 43차 #2). 배틀은 저장된 데까지 남아 다음에 이어진다

/**
 * 🚀 졌다 — 노리던 포켓몬을 빼앗긴다. 판정은 **저장된 프로필로** 한 트랜잭션에서(그 사이 팔았거나 파트너가 됐으면 빈손).
 * @param {string} battleId 배틀 id — 저장된 진행 중 배틀이 진 상태여야(같은 배틀은 한 번만, 이미 끝났으면 ok:false·why:'done')
 * @returns {Promise<{ok:boolean, why?:string, stolen:boolean, id:number}>} why:'save'면 저장이 안 됐다(다시)
 */
export async function rocketLose(targetId, battleId = null) {
  const req = { id: Number(targetId), ...(battleId ? { battle: String(battleId) } : {}) };
  const r = await runProfileOp(() => applyRocketSteal(req, (stored) => rocketCtx(stored)), () => ({ ok: false, why: 'save' }));
  ensurePartner();
  if (!r || r.ok === false) return { ok: false, why: (r && r.why) || 'save', stolen: false, id: req.id };
  return { ok: true, stolen: !!r.stolen, id: req.id };
}

/**
 * 🚀 이겼다 — 물리친 수 +1 · 아지트에서 고른 한 마리 되찾기 · ⚡ 야생 배틀과 같게 · 💰20 — 모두 **한 트랜잭션**(db.rocketWinRule, Codex 43차 #1)
 * @param {number|null} backId 되찾을 포켓몬 (아지트가 비었으면 null)
 * @param {string} battleId 배틀 id — 같은 배틀은 한 번만(이미 끝났으면 보상 없이 ok:false·why:'done')
 * @returns {Promise<{ok:boolean, why?:string, back:number|null}>} why:'save'면 저장이 안 됐다(다시)
 */
export async function rocketWin(backId = null, battleId = null) {
  const req = { backId: backId ? Number(backId) : null, ...(battleId ? { battle: String(battleId) } : {}) };
  const r = await runProfileOp(() => applyRocketWin(req), () => ({ ok: false, why: 'save' }));
  if (!r || r.ok === false) return { ok: false, why: (r && r.why) || 'save', back: null }; // 이미 끝난 배틀 — 보상을 두 번 주지 않는다
  return { ok: true, back: r.back ? Number(r.back) : null };
}

/** 🚀 진행 중인 배틀 (없으면 null) — 앱을 다시 열면 이걸로 이어 간다 */
export function rocketCurrent() {
  const cur = profile.rocketCur;
  return cur && cur.id && !(profile.rocketDone || {})[cur.id] ? cur : null;
}

/**
 * 🚀 배틀 시작 + 오늘 몫을 한 트랜잭션에서 (Codex 43차 #3) — 진행 중인 배틀이 있으면(다른 창·앞 배틀) 몫을 쓰지 않고 그것을 돌려준다(busy).
 * 하루 몫을 다 썼거나(cap) 그 과목의 20분 간격 안이면(gap — 저장된 시각으로) 열지 않는다. 저장이 안 되면 열지 않는다(save — 몫도 안 쓴다)
 * @param {string} date 오늘 기록 날짜 · @param {string} field rocketMath | rocketEn · @param {number} max 하루 몫
 * @returns {Promise<{ok:boolean, why?:string, cur:object|null, daily?:object}>} daily: 저장된 오늘 기록(열었을 때)
 */
export async function rocketAdmit(date, field, max, cur) {
  const r = await runProfileOp(() => applyRocketAdmit(date, field, max, cur), () => ({ ok: false, why: 'save' }));
  return { ok: !!(r && r.ok), why: r && r.why, cur: (r && r.cur) || null, ...(r && r.ok ? { daily: r.daily } : {}) };
}

/** 🚀 문제 하나의 결과를 저장된 배틀에 더한다 → { ok, st } (다른 창이 이미 끝냈으면 ok:false · 저장이 안 되면 why:'save') */
export async function rocketSaveStep(battleId, correct) {
  const r = await runProfileOp(() => applyRocketStep(battleId, correct), () => ({ ok: false, why: 'save' }));
  return { ok: !!(r && r.ok), why: r && r.why, st: (r && r.st) || null };
}

/**
 * 백업 가져오기 뒤·앱으로 돌아올 때 다시 읽기
 * ★ pending은 비우지 않는다 — flushProfile은 실패를 삼키고 못 쓴 증분을 pending에 되돌려 둔다. 여기서 비우면 번 코인이 사라졌다 (v396)
 */
export async function reloadProfile() {
  await flushProfile();
  loaded = false;
  const kept = profile;
  profile = EMPTY();
  return initProfile(kept);
}
