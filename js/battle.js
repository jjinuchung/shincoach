// ⚔️ 배틀 이벤트: 학습 중 아주 가끔 트레이너가 배틀을 걸어옴 → 내 포켓몬을 골라 싸움.
// 공격 = 문장 하나를 따라 말하기 → 얼마나 잘 말했는지가 데미지 (배틀이 곧 학습). 상대는 자동 공격.
// 이기면 상대 포켓몬을 얻고, 지면 그 포켓몬의 패배 수가 +1 (3번 지면 잃음 — xp.js battleLoss · 🎁 선물로 받은 포켓몬은 안 셈 v491). 참가는 선택.
// 못 잡은 상대가 없으면 이미 잡은 포켓몬과 🔁 다시 대결 — 이겨도 포켓몬 없이 ⚡💰만 (v434 pickFoe)
// 상대 레벨은 내보낸 포켓몬 레벨 ±2 · 상대 공격도 같은 레벨 배수 · 🔁 다시 대결에서 진 것은 패배로 안 센다 (v438 foeLevel·lossCounts)
// 위쪽은 순수 규칙(테스트 가능), 아래쪽은 화면(DOM)
// ⚡ Z기술(Z 판 · 2026-11-30) — 💠·🍲 옆 「Z」 단추 · 맞힌 턴에만(💠·🍲도 이제 맞힌 턴에만 — 아버님 「추천대로」) · 한 배틀에 특별한 힘 하나
// 💎 테라스탈(테라 판) — 「◆ 테라스탈!」 · 턴을 안 쓴다 · 맞힌 턴에 테라스탈타입 기술 ×4/3·굉장 ×1.5(위 1.6) · 맞힌 턴 뒤 상대 공격 별로 ½·없음 0 (tera.js)
import { rarityOf, shownRarity, RARITY, battlePowers } from './xp.js';
import { Z_MULT, battleDayDelta } from './ztera.js'; // ⚡ Z 표·⚔️ 하루 칸 (순수 — 아무것도 import하지 않음)
import { teraAtk, teraGuard, teraSuperVs, teraStrongName, TERA_KO, STELLAR } from './tera.js'; // 💎 테라스탈 (테라 판 · 순수 — journey·montypes만)
import { typesOf } from './journey.js'; // 💎 원래 타입 (테라 글 「더 세져요」는 원래 타입일 때만)
import { TYPE_COLOR, TYPE_DARK_TEXT } from './gamesort.js'; // 💎 타입 색 (🔀 타입 나누기와 같은 색)
import { applyDailyDelta } from './db.js'; // 📤 ⚔️ 하루 칸 (게임기 판 수와 같은 길 — gameview)
import { adoptDaily } from './timelimit.js';
import { todayKey } from './track.js'; // 📤 배틀이 끝난 순간의 날짜 (timelimit 시계는 1초마다 날을 넘겨 자정 직후엔 어제일 수 있다 — Codex 260차)
import * as bgm from './bgm.js';
import { POTION, CALL_PAL, MOM_HAND, itemById, makeFigure, setFigure } from './items.js';
import { sfx, vibrate, unlock } from './sfx.js';
import { burstConfetti, josa } from './catch.js';
import { ensureForm, gmaxWord, isUltraBeast, isLetterMon, isMusicMon, isGiftMon } from './pokemon.js'; // ⭐ 변신 그림 · 🌌 울트라비스트·📮 편지·🎹 음악 포켓몬은 상대로 안 나온다
import { animUrl, ensureAnim } from './sprite.js'; // 🕺 움직이는 도트 그림 (5세대 스프라이트)
import { playFx, syncFx, stopFx } from './battlefx.js'; // 🐸 기술 그림 (v306 — 비공개 저장소에서 받아 둔 장면)

// ── 규칙 ──
import { lvMult, lvOf, MAX_LV } from './evolve.js'; // 🧬 포켓몬 레벨 배수 (evolve.js는 아무것도 import하지 않는다 — 순환 없음)

export const BATTLE = {
  // 문장을 제대로 완료할 때마다 이 확률로 등장 (3% → 4% → 8%).
  // 4%에서는 하루 30문장이면 **셋 중 하루는 한 번도 못 만났다**(0.96^26 = 35%). 진우가 하루 종일 못 만난 날이 그것.
  // 8%면 30문장에 11%, 50문장이면 2%로 떨어진다.
  chance: 0.08,
  // 하루 최대 (1 → 3). 1번이면 아침에 만나고 나면 그날은 더 못 만나 오후 공부가 밋밋했다.
  // 8% × 3번이라 사이가 평균 12문장쯤 벌어진다 — 연달아 쏟아지지는 않는다.
  // ⚠️ 한 포켓몬으로 3번 지면 잃는다(lossesToLose) → 하루에 다 질 수도 있게 됐다는 뜻
  maxPerDay: 3,
  minDoneToday: 5,   // 오늘 이만큼 완료해야 등장 (대충 넘기기로는 못 만남)
  hp: 100,           // 양쪽 배틀 HP (파트너 HP와 별개)
  maxTurns: 8,       // 이 안에 못 끝내면 HP 많은 쪽 승 (맞힌 턴이 하나도 없으면 짐 — timeUpOutcome)
  enemyMin: 15, enemyMax: 25, // 상대 공격 데미지 (Lv1 기준 — 상대 레벨 배수를 곱한다 · v438)
  foeLvSpread: 2,    // 상대 레벨 = 내보낸 포켓몬 레벨 ± 이만큼 (v438)
  winXp: 40, winCoins: 15,
  lossesToLose: 3,   // 포켓몬마다 이만큼 지면 잃음
};

// 타입별 기술 2개: [강한 기술(잘 말하면 큼, 못 말하면 작음), 확실한 기술(고르게)]
// 데미지 표: 🌟완벽(일치 80%↑) / 🎯통과 / 미달 / 안 말함
export const MOVES = {
  electric: { emoji: '⚡', ko: '전기', strong: '백만볼트', safe: '전광석화' },
  fire: { emoji: '🔥', ko: '불꽃', strong: '화염방사', safe: '불꽃세례' },
  water: { emoji: '💧', ko: '물', strong: '하이드로펌프', safe: '물대포' },
  grass: { emoji: '🌿', ko: '풀', strong: '솔라빔', safe: '덩굴채찍' },
  normal: { emoji: '⭐', ko: '노말', strong: '몸통박치기', safe: '할퀴기' },
  psychic: { emoji: '🔮', ko: '에스퍼', strong: '사이코키네시스', safe: '염동력' },
  dragon: { emoji: '🐉', ko: '드래곤', strong: '용의숨결', safe: '드래곤클로' },
  ghost: { emoji: '👻', ko: '고스트', strong: '섀도볼', safe: '핥기' },
  fighting: { emoji: '👊', ko: '격투', strong: '파동탄', safe: '마하펀치' },
  ice: { emoji: '❄️', ko: '얼음', strong: '냉동빔', safe: '눈보라' },
  fairy: { emoji: '🧚', ko: '페어리', strong: '문포스', safe: '요정의바람' },
  dark: { emoji: '🌙', ko: '악', strong: '깨물어부수기', safe: '속임수' },
  rock: { emoji: '🗿', ko: '바위', strong: '스톤에지', safe: '돌떨구기' },
  ground: { emoji: '🏔️', ko: '땅', strong: '지진', safe: '진흙뿌리기' },
  steel: { emoji: '⚙️', ko: '강철', strong: '아이언헤드', safe: '메탈크로' },
};
/** ⭐ 변신 효과 (배틀에서만) — 메가는 배틀 내내, 거다이맥스는 3턴 */
export const FORM = {
  megaMult: 1.4,   // 메가진화: 공격 데미지 ×1.4
  gmaxMult: 1.6,   // 거다이맥스: ×1.6
  gmaxTurns: 3,    // 거다이맥스는 3턴만 (원작처럼)
  boostMult: 1.4,  // ⚡ 이브이Z 나인이볼부스트: 💠 메가와 같은 힘 · 턴을 안 쓴다 (원작은 턴을 쓰는 변화 Z — 앱 줄임)
};

/** 🟢 지가르데 스웜체인지 (v352) — 셀 100을 모은 지가르데는 HP가 절반 아래로 떨어지면 한 배틀에 한 번 퍼펙트폼으로 · HP가 오른다 */
export const ZYG = { perfectHp: 50 };

/** 스웜체인지가 일어나나 — 퍼펙트폼이 열렸고 · 이번 배틀에 아직 안 했고 · 살아 있고 HP가 절반 아래 */
export function swarmDue(zyg, done, hp) {
  return !!(zyg && zyg.perfect) && !done && hp > 0 && hp <= BATTLE.hp / 2;
}

/** 이번 턴 내 공격에 곱할 배율 (변신 안 했으면 1) */
export function formMult(form, turnsLeft) {
  if (form === 'mega') return FORM.megaMult;
  if (form === 'gmax' && turnsLeft > 0) return FORM.gmaxMult;
  if (form === 'boost') return FORM.boostMult;
  return 1;
}

/**
 * 맞힌 턴인가 — 💠·🍲·Z 같은 특별한 힘은 이때만 들어간다 (🌟·🎯 · 영어는 잘 말함 · 수학·국어·논술은 정답).
 * 전엔 틀린 턴에도 변신 배율을 곱해, 변신하고 확실한 기술만 누르면 다 틀려도 이겼다(Lv1 100% — 11-26 점검 묶음 ③ · Z 기본안 9절 3번)
 */
export function rightTier(tier) {
  return tier === 'star' || tier === 'pass';
}

/**
 * 💪 한 번은 맞혀야 이김 (11-30 아버님 「추천대로」) — 맞힌 턴(🎯·🌟)이 아직 없으면 상대는 HP 1로 버틴다(원작 「버티기」 꼴) · 8턴 끝 HP 비교도 진다.
 * 틀린 턴 확실한 기술 🔁15 × 7턴 = 105가 상대 HP 100을 넘어, 📣 동료·⚗️ 큰 물약으로 HP만 벌면 다 틀려도 8턴째에 이겼다(시뮬 24/24) ·
 * 한 번이라도 맞히면 지금까지와 같다
 */
export function enemyFloor(rightTurns) {
  return rightTurns > 0 ? 0 : 1;
}

/** 8턴 끝 — HP가 같거나 많으면 내 승 · 맞힌 턴이 하나도 없으면 진다 (위 enemyFloor와 같은 규칙) */
export function timeUpOutcome(myHp, enemyHp, rightTurns) {
  return rightTurns > 0 && myHp >= enemyHp ? 'win' : 'lose';
}

/** ⚡ Z기술 데미지(맞힌 턴) = 강한 기술 그 등급 × Z_MULT × 레벨 — 만렙 🌟 96(한 방 아님) · 카푸Z 알로라의수호자도 같은 힘(대조 점검 1절 #3) */
export function zDamage(tier, lv) {
  return Math.round(damageForTier('strong', tier) * Z_MULT * lvMult(lv));
}

/**
 * ⚔️ 이번 턴 내 공격에 곱할 배율 전부 — ⭐ 변신 × 🧬 레벨.
 * 레벨은 Lv12까지 한 칸에 +3%(×1.33) · 그 위로 한 칸에 +0.2%라 만렙(Lv100)이어도 ×1.506 — 거다이맥스와 겹쳐도 한 방에 못 이긴다 (v332).
 * 상대도 v438부터 레벨이 있다(foeLevel) — 상대 공격에 같은 배수(enemyDamage)
 */
export function attackMult(form, turnsLeft, lv) {
  return formMult(form, turnsLeft) * lvMult(lv);
}

export const DAMAGE = {
  strong: { star: 40, pass: 25, fail: 8, none: 0 },
  safe: { star: 28, pass: 22, fail: 15, none: 5 },
};

// 명단 60마리의 타입 (pokemon.js ROSTER 순서와 무관, id 기준. 없으면 normal)
export const TYPE_OF = {
  25: 'electric', 26: 'electric', 135: 'electric', 145: 'electric', 644: 'electric', 172: 'electric', 179: 'electric', 125: 'electric',
  4: 'fire', 6: 'fire', 58: 'fire', 59: 'fire', 136: 'fire', 146: 'fire', 155: 'fire', 250: 'fire', 643: 'fire', 5: 'fire', 37: 'fire', 257: 'fire',
  7: 'water', 9: 'water', 54: 'water', 129: 'water', 130: 'water', 134: 'water', 158: 'water', 382: 'water', 393: 'water', 484: 'water', 658: 'water', 8: 'water', 194: 'water', 116: 'water', 260: 'water', 91: 'water',
  1: 'grass', 3: 'grass', 152: 'grass', 251: 'grass', 2: 'grass', 187: 'grass',
  39: 'fairy', 175: 'fairy', 700: 'fairy', 716: 'fairy', 888: 'fairy', 35: 'fairy',
  52: 'normal', 113: 'normal', 133: 'normal', 143: 'normal', 493: 'normal', 12: 'normal', 19: 'normal', 123: 'normal', 137: 'normal',
  94: 'ghost', 487: 'ghost', 778: 'ghost', 92: 'ghost',
  131: 'ice', 144: 'ice', 220: 'ice', 646: 'ice',
  149: 'dragon', 384: 'dragon', 445: 'dragon', 147: 'dragon', 148: 'dragon', 373: 'dragon', 380: 'dragon', 381: 'dragon', 887: 'dragon', 890: 'dragon',
  150: 'psychic', 151: 'psychic', 196: 'psychic', 249: 'psychic', 282: 'psychic', 280: 'psychic', 63: 'psychic', 65: 'psychic', 386: 'psychic', 800: 'psychic',
  448: 'fighting', 68: 'fighting', 447: 'fighting', 66: 'fighting', 889: 'fighting',
  197: 'dark',
  95: 'rock', 248: 'rock', 246: 'rock', 142: 'rock',
  104: 'ground', 383: 'ground', 645: 'ground',
  483: 'steel', 212: 'steel', 376: 'steel',
  // 2026-09-20 추가 60마리 — 기술표에 벌레·독·비행이 없어 첫 타입이 그쪽이면 가까운 것으로 (캐터피·구구→노말, 헤라크로스→격투, 음뱃→드래곤, 누니머기→얼음)
  10: 'normal', 16: 'normal', 132: 'normal', 161: 'normal', 216: 'normal', 241: 'normal', 263: 'normal', 399: 'normal', 427: 'normal', 506: 'normal', 572: 'normal', 661: 'normal', 831: 'normal', 915: 'normal',
  81: 'electric', 311: 'electric', 312: 'electric', 403: 'electric', 417: 'electric', 587: 'electric', 702: 'electric', 777: 'electric', 835: 'electric', 877: 'electric', 921: 'electric', 940: 'electric',
  60: 'water', 79: 'water', 183: 'water', 258: 'water', 418: 'water', 501: 'water',
  255: 'fire', 390: 'fire', 653: 'fire', 725: 'fire', 813: 'fire', 909: 'fire',
  252: 'grass', 722: 'grass', 761: 'grass',
  74: 'rock', 185: 'rock', 744: 'rock',
  214: 'fighting', 674: 'fighting', 759: 'fighting',
  228: 'dark', 359: 'dark', 570: 'dark',
  443: 'dragon', 714: 'dragon', 885: 'dragon',
  607: 'ghost', 613: 'ice', 872: 'ice', 679: 'steel', 926: 'fairy', 957: 'fairy', 50: 'ground',
  // 🔢 수학 전용 150마리 (2026-09-22) — 첫 타입이 기술표에 없으면(벌레·독·비행) 두 번째 타입, 그것도 없으면 노말 (tools/math_roster.mjs)
  243: 'electric', 807: 'electric', 1008: 'electric', 181: 'electric', 405: 'electric', 849: 'electric', 100: 'electric', 404: 'electric', 595: 'electric', 938: 'electric',
  244: 'fire', 157: 'fire', 392: 'fire', 500: 'fire', 655: 'fire', 727: 'fire', 815: 'fire', 38: 'fire', 156: 'fire', 256: 'fire', 391: 'fire', 498: 'fire', 776: 'fire', 77: 'fire', 662: 'fire', 667: 'fire',
  245: 'water', 160: 'water', 395: 'water', 503: 'water', 730: 'water', 818: 'water', 914: 'water', 55: 'water', 159: 'water', 184: 'water', 199: 'water', 259: 'water', 319: 'water', 350: 'water', 394: 'water', 656: 'water', 657: 'water', 728: 'water', 816: 'water', 912: 'water', 120: 'water', 170: 'water', 320: 'water', 580: 'water', 833: 'water',
  492: 'grass', 254: 'grass', 908: 'grass', 387: 'grass', 470: 'grass', 43: 'grass', 191: 'grass', 420: 'grass',
  36: 'fairy', 468: 'fairy', 209: 'fairy', 742: 'fairy',
  115: 'normal', 128: 'normal', 127: 'normal', 169: 'normal', 17: 'normal', 20: 'normal', 21: 'normal', 41: 'normal', 163: 'normal', 204: 'normal', 206: 'normal', 276: 'normal', 287: 'normal', 293: 'normal', 300: 'normal', 396: 'normal', 415: 'normal', 431: 'normal', 507: 'normal', 519: 'normal', 627: 'normal', 659: 'normal', 731: 'normal', 736: 'normal', 819: 'normal', 924: 'normal',
  93: 'ghost', 710: 'ghost',
  471: 'ice', 614: 'ice', 361: 'ice',
  612: 'dragon', 706: 'dragon', 998: 'dragon', 371: 'dragon', 372: 'dragon', 444: 'dragon', 967: 'dragon',
  494: 'psychic', 791: 'psychic', 792: 'psychic', 64: 'psychic', 96: 'psychic', 201: 'psychic', 677: 'psychic', 856: 'psychic',
  1007: 'fighting', 701: 'fighting', 56: 'fighting', 453: 'fighting',
  491: 'dark', 717: 'dark', 893: 'dark', 635: 'dark', 229: 'dark', 461: 'dark', 571: 'dark', 625: 'dark', 634: 'dark', 261: 'dark', 262: 'dark', 509: 'dark', 827: 'dark',
  76: 'rock', 247: 'rock', 697: 'rock', 745: 'rock',
  34: 'ground', 330: 'ground', 105: 'ground', 27: 'ground', 111: 'ground', 231: 'ground', 328: 'ground', 449: 'ground', 551: 'ground', 749: 'ground',
  379: 'steel', 385: 'steel', 208: 'steel', 306: 'steel', 375: 'steel', 681: 'steel', 823: 'steel', 884: 'steel', 1000: 'steel', 304: 'steel',
  // 🌌 울트라비스트 (2026-09-27) — 벌레·독·비행은 기술표에 없어 둘째 타입으로 (베베놈은 독 단일이라 노말)
  793: 'rock', 794: 'fighting', 795: 'fighting', 796: 'electric', 797: 'steel', 798: 'grass', 799: 'dark', 803: 'normal', 804: 'dragon', 805: 'rock', 806: 'fire',
  // 🧬 줄기를 잇는 중간 단계 20 (2026-09-27) — 타입은 PokeAPI 그대로, 기술표에 없는 벌레·독·비행은 앞뒤와 같은 타입으로
  67: 'fighting', 11: 'normal', 42: 'normal', 281: 'psychic', 886: 'dragon', 75: 'rock', 180: 'electric',
  253: 'grass', 305: 'steel', 680: 'steel', 329: 'ground', 176: 'fairy',
  499: 'fire', 654: 'fire', 726: 'fire', 814: 'fire', 502: 'water', 729: 'water', 817: 'water', 913: 'water',
  // 📚 국어 전용 150 (2026-10-11) — tools/math_roster.mjs가 정한 기술표 타입(없는 타입은 가까운 것·노말)
  495: 'grass', 496: 'grass', 497: 'grass', 650: 'grass', 651: 'grass', 652: 'grass', 810: 'grass', 811: 'grass', 812: 'grass', 273: 'grass', 274: 'grass', 275: 'grass', 413: 'grass', 540: 'grass', 541: 'grass', 542: 'grass', 840: 'grass', 841: 'grass', 842: 'grass', 1011: 'grass', 1019: 'grass', 928: 'grass', 929: 'grass', 930: 'grass', 459: 'grass', 460: 'grass', 511: 'grass', 512: 'grass', 640: 'grass', 787: 'grass',
  270: 'water', 271: 'water', 272: 'water', 366: 'water', 367: 'water', 368: 'water', 535: 'water', 536: 'water', 537: 'water', 223: 'water', 224: 'water', 422: 'water', 423: 'water', 456: 'water', 457: 'water', 490: 'water', 788: 'water',
  363: 'ice', 364: 'ice', 365: 'ice', 582: 'ice', 583: 'ice', 584: 'ice', 225: 'ice',
  355: 'ghost', 356: 'ghost', 477: 'ghost', 292: 'ghost', 425: 'ghost', 426: 'ghost',
  290: 'ground', 31: 'ground',
  291: 'normal', 412: 'normal', 414: 'normal', 543: 'normal', 544: 'normal', 545: 'normal', 664: 'normal', 665: 'normal', 666: 'normal', 824: 'normal', 13: 'normal', 14: 'normal', 15: 'normal', 29: 'normal', 30: 'normal', 165: 'normal', 166: 'normal', 167: 'normal', 168: 'normal', 401: 'normal', 402: 'normal', 451: 'normal', 648: 'normal',
  532: 'fighting', 533: 'fighting', 534: 'fighting', 802: 'fighting',
  577: 'psychic', 578: 'psychic', 579: 'psychic', 574: 'psychic', 575: 'psychic', 576: 'psychic', 825: 'psychic', 826: 'psychic', 177: 'psychic', 178: 'psychic', 480: 'psychic', 481: 'psychic', 482: 'psychic', 488: 'psychic', 786: 'psychic',
  599: 'steel', 600: 'steel', 601: 'steel', 436: 'steel', 437: 'steel', 638: 'steel', 801: 'steel',
  602: 'electric', 603: 'electric', 604: 'electric', 785: 'electric',
  524: 'rock', 525: 'rock', 526: 'rock', 837: 'rock', 838: 'rock', 839: 'rock', 932: 'rock', 933: 'rock', 934: 'rock', 138: 'rock', 139: 'rock', 140: 'rock', 141: 'rock', 408: 'rock', 409: 'rock', 639: 'rock',
  669: 'fairy', 670: 'fairy', 671: 'fairy',
  782: 'dragon', 783: 'dragon', 784: 'dragon',
  859: 'dark', 860: 'dark', 861: 'dark', 434: 'dark', 435: 'dark', 452: 'dark',
  935: 'fire', 936: 'fire', 937: 'fire', 218: 'fire', 219: 'fire', 513: 'fire', 514: 'fire',
  // 🖊️ 논술 전용 100 (2026-10-20) — 첫 타입이 기술표에 없으면(벌레·독·비행) 두 번째 타입, 그것도 없으면 노말 (tools/math_roster.mjs와 같은 규칙)
  69: 'grass', 70: 'grass', 71: 'grass', 114: 'grass', 465: 'grass', 406: 'grass', 315: 'grass', 407: 'grass', 46: 'grass', 47: 'grass', 285: 'grass', 286: 'grass',
  108: 'normal', 463: 'normal', 193: 'normal', 469: 'normal', 265: 'normal', 266: 'normal', 267: 'normal', 268: 'normal', 269: 'normal', 441: 'normal', 23: 'normal', 24: 'normal', 48: 'normal', 49: 'normal', 84: 'normal', 85: 'normal', 88: 'normal', 89: 'normal', 109: 'normal', 110: 'normal', 333: 'normal', 504: 'normal', 505: 'normal', 327: 'normal', 486: 'normal', 641: 'normal',
  198: 'dark', 430: 'dark',
  207: 'ground', 472: 'ground', 343: 'ground', 344: 'ground',
  240: 'fire', 126: 'fire', 467: 'fire', 636: 'fire', 637: 'fire', 322: 'fire', 323: 'fire', 721: 'fire',
  439: 'psychic', 122: 'psychic', 325: 'psychic', 326: 'psychic', 360: 'psychic', 202: 'psychic', 517: 'psychic', 518: 'psychic', 605: 'psychic', 606: 'psychic', 720: 'psychic',
  866: 'ice', 378: 'ice',
  458: 'water', 226: 'water', 222: 'water', 369: 'water', 72: 'water', 73: 'water', 86: 'water', 87: 'water', 98: 'water', 99: 'water', 118: 'water', 119: 'water', 278: 'water', 279: 'water', 341: 'water', 342: 'water', 647: 'water',
  774: 'rock', 377: 'rock', 719: 'rock',
  864: 'ghost', 353: 'ghost', 354: 'ghost',
  227: 'steel',
  307: 'fighting', 308: 'fighting', 296: 'fighting', 297: 'fighting',
  309: 'electric', 310: 'electric', 642: 'electric',
  334: 'dragon', 718: 'dragon',
  684: 'fairy', 685: 'fairy',
  // 📮 편지 전용 30 (2026-10-27) — 같은 규칙
  235: 'normal', 313: 'normal', 314: 'normal', 351: 'normal', 352: 'normal', 335: 'normal', 676: 'normal', 765: 'normal', 775: 'normal', 780: 'normal', 931: 'normal',
  213: 'rock', 337: 'rock', 338: 'rock', 703: 'rock',
  357: 'grass', 556: 'grass',
  370: 'water', 594: 'water', 771: 'water', 845: 'water',
  479: 'electric',
  618: 'ground',
  621: 'dragon',
  631: 'fire', 741: 'fire',
  707: 'steel',
  764: 'fairy',
  875: 'ice',
  962: 'dark',
  // 🎹 음악 전용 50 (2026-11-09) — 같은 규칙(첫 타입이 기술표에 없으면 두 번째 · 그것도 없으면 노말)
  433: 'psychic', 527: 'psychic', 358: 'psychic', 528: 'psychic', 898: 'psychic',
  965: 'steel', 966: 'steel',
  753: 'grass', 548: 'grass', 754: 'grass', 549: 'grass', 1010: 'grass', 1017: 'grass',
  960: 'water', 692: 'water', 963: 'water', 961: 'water', 693: 'water', 964: 'water', 1009: 'water',
  531: 'normal', 919: 'normal', 917: 'normal', 918: 'normal', 734: 'normal', 735: 'normal', 1024: 'normal',
  974: 'ice', 975: 'ice', 991: 'ice',
  971: 'ghost', 972: 'ghost', 987: 'ghost',
  942: 'dark', 943: 'dark', 920: 'dark',
  843: 'ground', 844: 'ground', 984: 'ground', 990: 'ground',
  950: 'rock',
  985: 'fairy', 1006: 'fairy',
  870: 'fighting', 973: 'fighting', 891: 'fighting', 892: 'fighting',
  1005: 'dragon',
  1021: 'electric',
  1020: 'fire',
  // 🎂 생일 선물 전설 셋 (v453 — 첫 타입: 히드런 불꽃 · 파오젠 악 · 레지에레키 전기)
  485: 'fire', 1002: 'dark', 894: 'electric',
  // 🏆 명예의 전당 환상 셋 (v490 — 벌레·독은 기술표에 없어 둘째 타입으로: 게노세크트 강철 · 멜메탈 강철 · 복숭악동 고스트)
  649: 'steel', 809: 'steel', 1025: 'ghost',
};

export function typeOf(id) {
  return TYPE_OF[id] || 'normal';
}

/**
 * ⚔️ 전용 기술 — 그 포켓몬만 쓰는 강한 기술이 타입 공용 기술을 대신한다 (진우 요청, 2026-09-20).
 * 이름은 PokeAPI 한국어명으로 확인한 것만 (거수참 = behemoth-blade 781, 거수탄 = behemoth-bash 782 — 둘 다 강철 기술 ·
 * 물수리검 = water-shuriken 594 — 물 기술, v306 🐸 기술 그림과 함께 · 아버님 "이대로 진행" ·
 * 심판의뭉치 = judgment 449 — 노말 기술(아르세우스만 배움), v450 진우 요청).
 * 데미지 표는 그대로다 — 이름과 이모지만 그 포켓몬 것이 된다.
 */
export const SIGNATURE = {
  888: { strong: '거수참', emoji: '⚔️' }, // 자시안 — 검
  889: { strong: '거수탄', emoji: '🛡️' }, // 자마젠타 — 방패
  658: { strong: '물수리검', emoji: '💧' }, // 개굴닌자 — 지우개굴닌자의 큰 물수리검
  493: { strong: '심판의뭉치', emoji: '✨' }, // 아르세우스 — 하늘에서 빛 덩어리가 쏟아진다
};

/** 포켓몬의 기술 2개 → [{ key:'strong'|'safe', name, emoji }]. 전용 기술이 있으면 강한 기술 자리에 */
export function movesOf(id) {
  const m = MOVES[typeOf(id)] || MOVES.normal;
  const sig = SIGNATURE[id];
  return [
    { key: 'strong', name: sig ? sig.strong : m.strong, emoji: sig ? sig.emoji : m.emoji, hint: '잘 말하면 세게!' },
    { key: 'safe', name: m.safe, emoji: m.emoji, hint: '꾸준히' },
  ];
}

/** 기술 단추 밑 말 — 문제 풀기 턴(수학·⚔️ 국어·논술)이면 "잘 풀면" (v325 — 전엔 수학 배틀에도 "잘 말하면 세게!"가 나왔다) */
export function moveHint(mv, quiz) {
  return quiz && mv.key === 'strong' ? '잘 풀면 세게!' : mv.hint;
}

/** 졌을 때 다음 걸음 한마디 — 따라 말하기는 또렷하게, 문제 풀기는 차근차근 (v325 — 전엔 수학 배틀에도 "또렷하게 말해봐요"가 나왔다) */
export function loseTip(quiz) {
  return quiz ? '다음엔 차근차근 풀어 봐요' : '다음엔 더 또렷하게 말해봐요';
}

/** 말하기 결과 → 등급: star | pass | fail | none */
export function speakTier(result) {
  if (!result || result.method === 'cancelled') return 'none';
  if (result.method === 'none') return 'pass'; // 마이크를 못 쓰는 기기: 확인 없이 통과 취급
  if (!result.passed) return result.transcript || (result.spokenMs || 0) > 300 ? 'fail' : 'none';
  if (result.score && result.score.ratio >= 0.8) return 'star';
  return 'pass';
}

/**
 * 🔢 수학 턴의 등급 — 말하기 대신 **문제를 맞혔는가**로 정한다 (2026-09-23, 진우 요청 "수학에도 배틀").
 *
 * 시간 제한은 두지 않는다: 수학에 초시계를 붙이면 아는 문제도 틀린다.
 * 대신 **연속으로 맞히면** 🌟 — 기세를 주되 틀렸다고 벌하지는 않는다 (영어의 발음 일치 80%↑ 자리).
 *
 * @param {{correct:boolean, skipped:boolean, streak:number}} o streak = 이번 배틀에서 연속으로 맞힌 횟수(이 문항 포함)
 */
export function quizTier({ correct = false, skipped = false, streak = 0 } = {}) {
  if (skipped) return 'none';
  if (!correct) return 'fail';
  return streak >= 2 ? 'star' : 'pass';
}

/** 등급 → 데미지 (말하기·수학 공통) */
export function damageForTier(moveKey, tier) {
  const t = DAMAGE[moveKey] || DAMAGE.safe;
  return t[tier];
}

export function damageFor(moveKey, result) {
  return damageForTier(moveKey, speakTier(result));
}

/**
 * 📣 동료의 함께 공격 — **맞힌 턴에만**(🎯·🌟) 그 등급으로 동료의 확실한 기술 × 동료 레벨 · 틀린 턴(🔁·😶)은 0.
 * 진우가 잘 말하고 잘 풀수록 동료도 세게 — 동료에게 맡겨 두기만 해서는 이기지 못한다
 * (v324엔 틀린 턴에도 🔁15·😶5 × 레벨로 함께 때려 확실한 기술만 누르면 다 틀려도 이겼다 — 💠·🍲·Z와 같은 규칙으로 · 11-30 아버님 「추천대로」)
 */
export function palDamage(tier, lv) {
  return rightTier(tier) ? Math.round(damageForTier('safe', tier) * lvMult(lv)) : 0;
}

/** 상대 공격 데미지 — Lv1이면 15~25 그대로 · 상대 레벨이 있으면 내 공격과 같은 레벨 배수(lvMult)를 곱한다 (v438) */
export function enemyDamage(rng = Math.random, lv = 1) {
  const base = BATTLE.enemyMin + Math.floor(rng() * (BATTLE.enemyMax - BATTLE.enemyMin + 1));
  return Math.round(base * lvMult(lv));
}

/**
 * ⚔️ 상대 레벨 (v438, 2026-11-24 진우 「상대 레벨이 너무 낮아 재미없어요」 → 아버님 「비슷한 레벨로」 「이대로」)
 * 상대는 진우가 고르기 전에 나오므로, 고른 포켓몬 레벨 ± foeLvSpread 안에서 정한다 (Lv1 아래·만렙 위로는 안 감).
 * 레벨은 싸울 때만 — 이겨서 데려와도 레벨은 따라오지 않는다(battleWin은 마릿수만 +1 · 레벨은 진우 쪽 종 기록)
 */
export function foeLevel(myLv, rng = Math.random) {
  const s = BATTLE.foeLvSpread;
  const lv = lvOf({ lv: myLv }) - s + Math.min(2 * s, Math.floor(rng() * (2 * s + 1)));
  return Math.max(1, Math.min(MAX_LV, lv));
}

/**
 * 진 것을 패배로 세나 (v438 · 아버님 「이대로」) — 🔁 다시 대결은 이겨도 포켓몬을 안 주니 져도 패배가 늘지 않는다(세 번 지면 떠나는 규칙 밖).
 * 못 잡은 상대와의 배틀은 그대로 센다
 * 🎁 내보낸 포켓몬(my)이 선물로 받은 포켓몬(🎂 생일 · 🏆 명예의 전당)이면 안 센다 — 떠나면 다시 얻을 길이 없다 (v491 · 아버님 「그렇게 해」)
 */
export function lossCounts(opponent, my) {
  return !(opponent && opponent.rematch) && !(my && isGiftMon(my.id));
}

/** 패배로 안 세는 판(🔁 다시 대결 · 🎁 선물로 받은 포켓몬)에서 졌을 때 알림 한 줄 (영어·수학·국어 같은 말 · v438 · v491) */
export function rematchLoseLine(my) {
  if (isGiftMon(my.id)) return `😢 졌어요. 🎁 ${my.ko}${josa(my.ko, '은', '는')} 져도 떠나지 않는 친구예요`;
  return `😢 졌어요. 🔁 다시 대결이라 ${my.ko} 패배는 늘지 않아요`;
}

/** 오늘 배틀이 나올 차례인지 (문장을 제대로 완료한 시점에 호출) */
export function shouldBattle({ todayDone, todayBattles, rng = Math.random }) {
  if (todayBattles >= BATTLE.maxPerDay) return false;
  if (todayDone < BATTLE.minDoneToday) return false;
  return rng() < BATTLE.chance;
}

/**
 * 상대 포켓몬 고르기: 아직 못 잡은 것 중 하나 (희귀할수록 덜 나옴). 없으면 null
 * @param {Array<{id:number}>} unlocked 지금 레벨에서 열린 명단
 * @param {Object} caught { id: 마릿수 }
 */
export function pickOpponent(unlocked, caught, rng = Math.random) {
  const pool = [];
  for (const m of unlocked) {
    if (caught[m.id] > 0) continue;
    // 🌌 울트라비스트는 배틀 상대가 되지 않는다 — 이기면 그냥 얻게 되어 ⚪ 비스트볼 규칙이 무너진다
    //    (영어 배틀에서도 나오던 구멍, Codex 11차 #3)
    if (isUltraBeast(m.id)) continue;
    // 📮 편지 포켓몬도 — 이기면 얻게 되어 「편지에서만 친구가 된다」가 무너진다 (2026-10-27)
    if (isLetterMon(m.id) || isMusicMon(m.id)) continue; // 🎹 음악 포켓몬도 — 「음악에서만 온다」 (v404)
    if (isGiftMon(m.id)) continue; // 🎂 생일 선물 전설·🏆 명예의 전당 환상도 — 이기면 얻게 되어 「하나만 고른다」가 무너진다 (v453 · v490)
    const w = [0, 6, 4, 2, 1][rarityOf(m.id)] || 2; // 흔함 6 : 보통 4 : 희귀 2 : 전설 1
    for (let i = 0; i < w; i++) pool.push(m);
  }
  if (!pool.length) return null;
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
}

/**
 * ⚔️ 배틀에 나올 상대 (v434, 2026-11-18 진우 「배틀이 안 나와요」 → 아버님 「이미 잡은 포켓몬과 다시 배틀하기」)
 * 못 잡은 상대(pickOpponent)가 먼저. 그런 상대가 하나도 없으면 이미 잡은 포켓몬 중에서 🔁 다시 대결 — { ...상대, rematch: true }.
 * 다 잡은 아이는 pickOpponent가 늘 null이라 11-07부터 배틀이 하루도 안 나왔다(레벨 76에 명단이 다 열림 · 못 잡은 것은 🌌📮🎹뿐).
 * 다시 대결에도 🌌 울트라비스트·📮 편지·🎹 음악 포켓몬은 안 나온다(같은 거르기) · 무게도 같다(흔함 6 : 보통 4 : 희귀 2 : 전설 1) · 없으면 null
 * 받은 목록의 칸은 고치지 않는다(화면이 들고 있는 캐릭터 목록이다)
 */
export function pickFoe(unlocked, caught, rng = Math.random) {
  const fresh = pickOpponent(unlocked, caught, rng);
  if (fresh) return fresh;
  // 못 잡은 상대가 없다 = 🌌📮🎹를 거르고 남는 것은 모두 잡은 것 → 잡은 것을 안 보고(빈 caught) 같은 무게로 다시 고른다
  const again = pickOpponent(unlocked, {}, rng);
  return again ? { ...again, rematch: true } : null;
}

/** 이긴 뒤 알림 한 줄 — first = 처음 도감에 들어옴(battleWin) · 🔁 다시 대결은 포켓몬 없이 ⚡💰만 (영어·수학·국어 같은 말) */
export function winLine(opponent, first) {
  const ko = opponent.ko;
  const gain = `⚡+${BATTLE.winXp} 💰+${BATTLE.winCoins}`;
  if (opponent.rematch) return `🎉 ${ko}${josa(ko, '을', '를')} 이겼어요! ${gain}`;
  return first ? `🎉 ${ko}${josa(ko, '이', '가')} 도감에 들어왔어요! ${gain}` : `🎉 ${ko} 한 마리 더! ${gain}`;
}

/** 내가 내보낼 수 있는 포켓몬: 잡은 것 중 파트너·😴 제외 */
export function eligibleMine(caughtIds, partnerId, isTiredFn) {
  return caughtIds.filter((id) => id !== partnerId && !(isTiredFn && isTiredFn(id)));
}

/**
 * 📣 동료 부르기 (v324, 2026-10-23 진우 아이디어 → 아버님 "진행해") — 아이템은 items.CALL_PAL.
 * · 내 포켓몬 HP가 at 이하(막대가 빨개질 때 — renderHp의 low와 같은 선)일 때만, 한 배틀에 한 번
 * · 동료는 HP hp를 가지고 내 포켓몬 옆에 서서 상대 공격을 대신 맞고, 내가 맞힌 턴마다 함께 공격한다(palDamage)
 * · 동료가 쓰러지면 물러난다 — 도와주러 온 친구라 패배는 늘지 않는다(승패·패배는 처음 내보낸 포켓몬만, 지금 규칙 그대로)
 */
export const PAL = { at: 30, hp: 100 };

/**
 * 누가 올까 — 내보낼 수 있는 포켓몬(o.mine: 파트너·😴 지친 포켓몬은 이미 빠짐) 가운데 지금 싸우는 포켓몬을 빼고
 * **레벨이 같은** 동료, 없으면 레벨 차이가 가장 작은 동료. 여럿이면 그 가운데 하나를 고르게 (아버님 "같은 레벨의 급의 동료")
 * @param {Array<{id:number, lv?:number}>} mine
 * @param {{id:number, lv?:number}} my 지금 싸우는 포켓몬
 * @returns {object|null} 부를 동료가 없으면 null
 */
export function pickPal(mine, my, rng = Math.random) {
  const lvOfMon = (c) => Math.max(1, Number(c && c.lv) || 1);
  const pool = (mine || []).filter((c) => c && my && c.id !== my.id);
  if (!pool.length) return null;
  const gap = (c) => Math.abs(lvOfMon(c) - lvOfMon(my));
  const best = Math.min(...pool.map(gap));
  const near = pool.filter((c) => gap(c) === best);
  return near[Math.min(near.length - 1, Math.floor(rng() * near.length))];
}

/**
 * 📣 단추 상태 — show: 가방에 있고 이번 배틀에 아직 안 불렀으면 보인다 · ok: 지금 누를 수 있나 · why: 못 누르는 까닭
 *   'hp' HP가 아직 넉넉함 · 'none' 부를 동료가 없음
 */
export function palButton({ count = 0, used = false, myHp = PAL.hp, hasPal = false } = {}) {
  if (!(count > 0) || used) return { show: false, ok: false, why: used ? 'used' : 'bag' };
  if (!hasPal) return { show: true, ok: false, why: 'none' };
  if (myHp > PAL.at) return { show: true, ok: false, why: 'hp' };
  return { show: true, ok: true, why: '' };
}

/** ✋ 엄마 손바닥 (v495 · 2027-01-02 아버님 말씀 — 아이템은 items.MOM_HAND) — HP가 0이 되면 저절로 한 번 · 다 채우지 않고 60까지만 */
export const SLAP = { hp: 60 };
/** 손바닥 그림 (아버님 계정 Codex 그림 만들기 · 오른쪽에서 뻗어 나오는 손 · sw.js 미리 받기) */
export const SLAP_IMG = 'img/fx/momhand.webp';
/** 손이 나와 등에 닿을 때까지 (ms) — css의 battle-slap-in 60% 자리와 같아야 한다 (1.3초 × 0.6) */
const SLAP_HIT = 780;

/**
 * ✋ 지금 나오나 (순수) → 'go' 나온다 · 'keep' 가방에 있지만 아낀다 · '' 해당 없음
 * 마지막 턴(8턴)은 되살아나도 그 자리에서 HP를 견주어 끝난다 → 그래도 지는 판이면 쓰지 않고 아껴 둔다(물건만 없어지지 않게)
 */
export function slapDue({ count = 0, used = false, myHp = 0, turn = 0, enemyHp = 0, rightTurns = 0 } = {}) {
  if (!(count > 0) || used || myHp > 0) return '';
  return turn >= BATTLE.maxTurns && timeUpOutcome(SLAP.hp, enemyHp, rightTurns) !== 'win' ? 'keep' : 'go';
}

// ── 화면 ──
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const TRAINERS = ['🧢', '👧', '👦', '🤠', '🧙', '🧝', '🕵️', '👮']; // ZWJ 조합·최신 이모지 없이 (안드로이드 10) · ⚔️ 국어·논술 단추가 미리 고른다(o.trainer)
// 📣 pal = 불러온 동료(물러나도 기록은 남는다) · palHp = 동료 HP(0이면 물러남) · palUsed = 이번 배틀에 불렀나
const ui = { open: false, run: 0, o: null, my: null, myHp: 0, enemyHp: 0, foeLv: 1, turn: 0, busy: false, result: null, pal: null, palHp: 0, palUsed: false, slapUsed: false, slapKept: false };

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function initBattle() {
  $('battle-accept').addEventListener('click', () => { unlock(); showPick(); });
  $('battle-decline').addEventListener('click', () => finish({ outcome: 'declined' }));
  $('battle-continue').addEventListener('click', () => finish(ui.result));
  $('battle-speak-done').addEventListener('click', () => { if (ui.speakStop) ui.speakStop(); });
}

export function isBattleOpen() {
  return ui.open;
}

/**
 * 배틀 열기
 * @param {object} o
 * @param {{id:number, ko:string, url:string}} o.opponent 상대 포켓몬
 * @param {Array<{id:number, ko:string, url:string, look:object, losses:number}>} o.mine 내보낼 수 있는 내 포켓몬
 * @param {() => {id:string, n:number}[]} o.potions 가방의 물약 목록 (매번 새로 읽음)
 * @param {(potionId:string) => boolean} o.usePotion 물약 소모 (프로필에서 빼기)
 * @param {() => number} [o.palCount] 📣 동료 부르기가 가방에 몇 개 (없으면 단추가 안 나온다)
 * @param {() => boolean} [o.usePal] 📣 동료 부르기 소모 (연습은 늘 true — 줄지 않는다)
 * @param {() => number} [o.slapCount] ✋ 엄마 손바닥이 가방에 몇 개 (없으면 안 나온다 · v495)
 * @param {() => boolean|Promise<boolean>} [o.useSlap] ✋ 엄마 손바닥 소모 (연습은 늘 true)
 * @param {() => object|null} o.nextCue 이번 턴에 따라 말할 문장
 * @param {(cue:object, hooks:{onInterim:(t:string)=>void, onLevel:()=>void, register:(stop:()=>void)=>void}) => Promise<object>} o.speak 문장 들려주고 따라 말하기 → 말하기 결과
 * @param {boolean} [o.practice] 연습(결과 반영 없음)
 * @param {(box:HTMLElement, hooks:object) => Promise<{correct:boolean, skipped:boolean, interrupted:boolean}>} [o.quiz] 🔢 문제 풀기 턴(수학·⚔️ 국어·논술) — 있으면 따라 말하기 대신
 * @param {string} [o.trainer] 트레이너 이모지 (없으면 무작위)
 * @param {(result:{outcome:'win'|'lose'|'declined'|'quit', my?:object, opponent:object, turns:number}) => void} o.onDone
 */
export function openBattle(o) {
  closeBattle();
  bgm.play(); // 🎵 열릴 때마다 다른 곡 (v487 — 닫기 뒤에 튼다: 앞에서 틀면 닫기가 바로 꺼 버린다)
  ui.open = true;
  ui.run++;
  ui.o = o;
  ui.my = null;
  ui.turn = 0;
  ui.busy = false;
  ui.result = null;
  ui.speakStop = null;
  ui.streak = 0; // 🔢 수학 턴의 연속 정답 (🌟 판정)
  const trainer = o.trainer || TRAINERS[Math.floor(Math.random() * TRAINERS.length)]; // ⚔️ 국어·논술은 단추에 보인 그 트레이너
  $('battle-title').textContent = o.practice ? '⚔️ 배틀 연습' : '⚔️ 배틀!';
  $('battle-trainer').textContent = trainer;
  $('battle-msg').textContent = `"${o.opponent.ko}${josa(o.opponent.ko, '이', '가')} 나랑 있어. 배틀 할래?"`;
  const ef = $('battle-intro-fig');
  setFigure(ef, o.opponent.url || '', null);
  $('battle-intro-name').textContent = `${o.opponent.ko} · ${RARITY[shownRarity(o.opponent.id)].stars}`; // ⏳ 패러독스로 옮겼으면 ⏳ (v424)
  $('battle-intro').hidden = false;
  $('battle-pick').hidden = true;
  $('battle-stage').hidden = true;
  $('battle-speak').hidden = true;
  const qz = $('battle-quiz');
  if (qz) { qz.hidden = true; qz.innerHTML = ''; }
  $('battle-actions').hidden = true;
  $('battle-result').textContent = '';
  $('battle-continue').hidden = true;
  const gift = (o.mine || []).some((c) => isGiftMon(c.id)) ? ' · 🎁 표시가 있는 포켓몬은 안 떠나요' : ''; // 데리고 있을 때만 · 「선물로 받은」이라고 하면 📮 편지 선물도 안 떠나는 줄 안다 → 고르는 칸의 🎁 표시로 (v491)
  const lose = `지면 내보낸 포켓몬의 패배가 1 늘어요 (${BATTLE.lossesToLose}번 지면 떠나요${gift})`;
  const lvNote = '상대는 내보낸 포켓몬과 비슷한 레벨로 나와요'; // v438
  $('battle-note').textContent = o.practice ? `연습이라 결과가 남지 않아요. ${lvNote}`
    : o.opponent.rematch ? `🔁 다시 대결 — ${o.opponent.ko}${josa(o.opponent.ko, '은', '는')} 벌써 도감에 있어요. 이기면 ⚡+${BATTLE.winXp} 💰+${BATTLE.winCoins} · 져도 패배는 늘지 않아요. ${lvNote}` // v434 · v438
      : `이기면 ${o.opponent.ko}${josa(o.opponent.ko, '을', '를')} 데려와요(레벨은 따라오지 않아요). ${lose}. ${lvNote}`;
  $('battle').hidden = false;
  syncFx().catch(() => {}); // 🐸 기술 그림 받기(10분에 한 번까지 — 첫 공격 전에 오면 그때부터 나온다)
}

export function closeBattle() {
  if (!ui.open) return; // 열려 있지 않으면 다른 창의 음악도 건드리지 않는다 (v487)
  bgm.stop();
  ui.open = false;
  ui.run++;
  if (ui.speakStop) { try { ui.speakStop('cancel'); } catch (e) { /* 무시 */ } ui.speakStop = null; }
  stopFx(); // 🐸 틀던 기술 그림도 바로 끝 — 다시 연 배틀 무대에 남지 않게 (기다리던 턴은 alive()로 멈춘다)
  $('battle').hidden = true;
  ui.o = null;
}

/**
 * 강제로 닫힐 때 넘길 결과: 이미 확정된 승패가 있으면 그대로(Codex #1: '계속하기' 전에 닫아도 보상·패배가 사라지지 않게),
 * 싸우던 중이면 패배(quit), 아직 안 싸웠으면 거절
 */
export function abortOutcome({ my, result, turn, opponent }) {
  if (result && (result.outcome === 'win' || result.outcome === 'lose')) return { ...result };
  if (my) return { outcome: 'quit', my, opponent, turns: turn || 0 };
  return { outcome: 'declined', opponent, turns: 0 };
}

/** 배틀 중 강제로 닫힘(콘텐츠 닫기 등) */
export function abortBattle() {
  if (!ui.open) return;
  const o = ui.o;
  const r = abortOutcome({ my: ui.my, result: ui.result, turn: ui.turn, opponent: o.opponent });
  closeBattle();
  if (o && o.onDone) o.onDone(r);
}

function finish(result) {
  if (!ui.open) return;
  const o = ui.o;
  closeBattle();
  if (o && o.onDone) o.onDone({ outcome: 'declined', opponent: o.opponent, turns: 0, ...(result || {}) });
}

function showPick() {
  const o = ui.o;
  $('battle-intro').hidden = true;
  const pick = $('battle-pick');
  pick.innerHTML = '';
  pick.hidden = false;
  $('battle-msg').textContent = '누구를 내보낼까요?';
  if (!o.mine.length) {
    pick.appendChild(el('div', 'battle-empty', '내보낼 포켓몬이 없어요 (파트너는 못 내보내요)'));
    $('battle-continue').hidden = false;
    ui.result = { outcome: 'declined' };
    return;
  }
  for (const c of o.mine) {
    const btn = el('button', 'catch-cand');
    btn.type = 'button';
    btn.appendChild(makeFigure(c.url, c.ko, c.look));
    btn.appendChild(el('span', 'nm', c.ko));
    const t = MOVES[typeOf(c.id)];
    btn.appendChild(el('span', 'rr', `${t.emoji} ${t.ko}`));
    if (c.lv > 1) btn.appendChild(el('span', 'own lv', `Lv${c.lv} · 공격 ×${lvMult(c.lv).toFixed(2)}`));
    if (c.losses && lossCounts(o.opponent, c)) btn.appendChild(el('span', 'own lose', `패배 ${c.losses}/${BATTLE.lossesToLose}`)); // 🔁 다시 대결·🎁 선물로 받은 포켓몬엔 안 보임 (v438 · v491)
    if (isGiftMon(c.id) && !(o.opponent && o.opponent.rematch)) btn.appendChild(el('span', 'own keep', '🎁 져도 안 떠나요')); // v491
    if (c.zyg && c.zyg.perfect) btn.appendChild(el('span', 'own mega', c.canMega ? '🟢 퍼펙트폼 · 💠 메가진화' : '🟢 퍼펙트폼'));
    else if (c.canMega) btn.appendChild(el('span', 'own mega', '💠 메가진화'));
    else if (c.canGmax) btn.appendChild(el('span', 'own mega', `🍲 ${gmaxWord(c.id)}`));
    const pow = battlePowers(c.id, typeOf(c.id)); // ⚡ Z기술 — 💍와 맞는 크리스탈이 있으면 (배틀은 startFight에서 다시 셈 — 같은 가방)
    if (pow.z) btn.appendChild(el('span', 'own mega zmove', `Z ${pow.z.move}`));
    if (pow.tera) btn.appendChild(teraTag('span', 'own tera', pow.tera.type)); // 💎 「◆ 불꽃」 — 상대를 보고 누구를 테라스탈시킬지 여기서 고른다
    btn.addEventListener('click', () => startFight(c));
    pick.appendChild(btn);
  }
}

function startFight(c) {
  const o = ui.o;
  ui.my = c;
  ui.form = null;        // ⭐ 지금 변신한 모습 ('mega' | 'gmax' | 'boost' — ⚡ 이브이Z 나인이볼부스트)
  ui.formUsed = false;   // 이번 배틀에서 변신했는지 — 거다이맥스가 끝나도 그대로 (v394 · 배틀당 한 번) · ⚡ Z를 맞혀 쓴 것도 (특별한 힘은 한 배틀에 하나)
  ui.pow = battlePowers(c.id, typeOf(c.id)); // ⚡ 이 배틀의 Z기술 (💍 + 맞는 크리스탈 · 전용이 먼저)
  ui.power = null;       // 📤 이 배틀에 쓴 특별한 힘 ('mega' | 'gmax' | 'z' | 'boost')
  ui.rightTurns = 0;     // 📤 맞힌 턴 수 (「맞힌 턴 없이 이긴 판」)
  ui.lastRight = false;  // 💎 방금 내 턴이 맞힌 턴이었나 — 테라 버팀은 그 뒤 상대 공격에만
  ui.teraArt = false;    // 💎 테라파고스 스텔라폼 그림으로 바꿨나 (늦게 온 도트가 덮지 않게)
  ui.gmaxLeft = 0;       // 거다이맥스 남은 턴
  ui.zPerfect = false;   // 🟢 지가르데 퍼펙트폼이 됐는지 (v352 — 변신(form)과 따로: 퍼펙트폼 뒤에 💠 메가가 열린다)
  ui.myHp = BATTLE.hp;
  ui.enemyHp = BATTLE.hp;
  ui.foeLv = foeLevel(c.lv); // ⚔️ 상대 레벨 — 고른 포켓몬 ±2 (v438)
  ui.turn = 0;
  ui.pal = null;         // 📣 아직 아무도 안 불렀다
  ui.palHp = 0;
  ui.palUsed = false;
  palBox(false);
  ui.slapUsed = false;   // ✋ 한 배틀에 한 번 (v495)
  ui.slapKept = false;   // ✋ 마지막 턴이라 아껴 둔 판
  if (slapCount() > 0) { try { new Image().src = SLAP_IMG; } catch { /* 그림이 없어도 */ } } // 나올 때 바로 보이게
  $('battle-pick').hidden = true;
  const stage = $('battle-stage');
  stage.hidden = false;
  nameWithLv($('battle-enemy-name'), o.opponent.ko, ui.foeLv); // 레벨을 나란히 (v438)
  nameWithLv($('battle-my-name'), c.ko, lvOf(c));
  $('battle-enemy-fig').className = 'mon-figure battle-fig';
  $('battle-my-fig').className = 'mon-figure battle-fig';
  for (const b of stage.querySelectorAll('.battle-zband')) b.remove(); // ⚡ 지난 배틀의 Z 띠가 1초 안에 닫혔으면
  for (const b of stage.querySelectorAll('.battle-slap')) b.remove(); // ✋ 지난 배틀의 손바닥이 나오던 중에 닫혔으면 (v495)
  for (const sel of ['.tera-gem', '.tera-facets', '.tera-bit']) for (const b of $('battle-my-fig').querySelectorAll(sel)) b.remove(); // 💎 지난 배틀의 보석관·결정 무늬·1초 안에 닫힌 배틀의 ◆ 조각 (className만 되돌리면 자식이 남는다 — 대조 점검 1절 #8)
  $('battle-my-fig').style.removeProperty('--tera');
  showBattleMon($('battle-enemy-fig'), o.opponent, null);
  showBattleMon($('battle-my-fig'), c, c.look);
  fetchDot($('battle-enemy-fig'), o.opponent, null);
  fetchDot($('battle-my-fig'), c, c.look);
  renderHp();
  $('battle-msg').textContent = `${c.ko}, 가자! 기술을 골라요`;
  sfx.whoosh();
  renderActions();
}

/** 무대 이름 칸 — 이름 뒤에 작은 「Lv41」 (v438) */
function nameWithLv(box, ko, lv) {
  box.textContent = ko;
  box.appendChild(el('span', 'blv', `Lv${lv}`));
}

function renderHp() {
  $('battle-enemy-hp').style.width = `${(ui.enemyHp / BATTLE.hp) * 100}%`;
  $('battle-my-hp').style.width = `${(ui.myHp / BATTLE.hp) * 100}%`;
  $('battle-enemy-hp').classList.toggle('low', ui.enemyHp <= 30);
  $('battle-my-hp').classList.toggle('low', ui.myHp <= 30);
  $('battle-enemy-hpt').textContent = ui.enemyHp;
  $('battle-my-hpt').textContent = ui.myHp;
  const ph = $('battle-pal-hp');
  if (ph && ui.pal) {
    ph.style.width = `${(ui.palHp / PAL.hp) * 100}%`;
    ph.classList.toggle('low', ui.palHp <= PAL.at);
    $('battle-pal-hpt').textContent = ui.palHp;
  }
}

/** 📣 동료가 지금 옆에 서 있나 (불렀고 아직 안 쓰러졌다) */
function palOn() {
  return !!ui.pal && ui.palHp > 0;
}

/** 📣 동료 자리 보이기·숨기기 — 숨길 때는 지난 배틀의 흔적(쓰러진 모습·이름)을 지운다 */
function palBox(on) {
  const box = $('battle-pal');
  if (!box) return;
  box.hidden = !on;
  $('battle-my').classList.toggle('with-pal', on);
  if (!on) {
    $('battle-pal-fig').className = 'mon-figure battle-fig pal';
    $('battle-pal-name').textContent = '';
  }
}

/** ⭐ 변신! (배틀당 한 번, 턴을 쓰지 않는다 — 원작처럼 "이번 턴에 변신하고 바로 공격") */
/**
 * ⭐ 메가진화 · 거다이맥스.
 *
 * ★ 아이가 기대하는 건 **모습이 바뀌는 것**이다 (진우 신고 2026-09-25: "아이템을 썼는데 아무 변화가 없었어요").
 *   예전에는 받아 둔 그림이 없으면 `if (url)`에서 조용히 넘어가 **메시지만 뜨고 그림은 그대로**였다.
 *   변신 그림을 받는 곳이 "💠 메가스톤을 끼우는 그 순간" 한 번뿐이라, 그때 인터넷이 잠깐 안 되면 영영 없었다
 *   (🌈 이로치에서 Codex 8차가 잡았던 것과 같은 문제 — 그때 메가는 같이 안 고쳤다).
 *   이제 ① 없으면 그 자리에서 받아 보고 ② 끝내 못 받아도 **번쩍하며 커지는 연출은 반드시** 한다.
 */
async function transform(kind) {
  if (ui.form || ui.formUsed) return;
  if (kind === 'boost' && !(ui.pow && ui.pow.z && ui.pow.z.kind === 'boost')) return;
  if (kind === 'tera' && !(ui.pow && ui.pow.tera)) return;
  ui.form = kind;
  ui.formUsed = true;
  ui.power = kind;
  ui.gmaxLeft = kind === 'gmax' ? FORM.gmaxTurns : 0;
  const fig = $('battle-my-fig');
  const my = ui.my;
  const run = ui.run;

  if (kind === 'tera') { await teraOn(fig, my, run); return; }
  if (kind === 'boost') {
    // ⚡ 이브이Z 나인이볼부스트 — 모습은 그대로(번쩍만) · `.formed`(filter 빛)는 안 붙인다(2 GB 태블릿 — 대조 점검 1절 #8) · 턴을 안 쓴다
    $('battle-msg').textContent = `Z ${my.ko}의 ${ui.pow.z.move}! 이 배틀 동안 ${ui.o.quiz ? '맞히면' : '잘 말하면'} 공격이 세져요`;
    try { if (ui.o.sfx) ui.o.sfx.levelUp(); } catch { /* 소리는 없어도 */ }
    fig.classList.add('morphing');
    zBand(ui.pow.z.move);
    setTimeout(() => fig.classList.remove('morphing'), 900);
    try { renderActions(); } catch (e) { console.warn('변신 뒤 기술 버튼 그리기 실패:', e); }
    return;
  }

  $('battle-msg').textContent = kind === 'mega' ? `💠 ${my.ko}, 메가진화!` : `🍲 ${my.ko}, ${gmaxWord(my.id)}!`;
  try { if (ui.o.sfx) ui.o.sfx.levelUp(); } catch { /* 소리는 없어도 */ }
  fig.classList.add('morphing');                 // 번쩍 + 커졌다 작아졌다 (그림이 없어도 이건 보인다)
  // ★ 여기서 무엇이 터져도 변신은 끝나야 한다 — 중간에 멈추면 포켓몬이 흐릿한 채로 남는다
  try { renderActions(); } catch (e) { console.warn('변신 뒤 기술 버튼 그리기 실패:', e); }

  let url = kind === 'mega' ? my.megaUrl : my.gmaxUrl;
  if (!url) {
    // 받아 둔 그림이 없다 → 지금 받아 본다 (3초만 기다린다. 배틀 중이라 오래 못 세운다)
    url = await Promise.race([
      ensureForm(my.id, kind).catch(() => null),
      new Promise((res) => setTimeout(() => res(null), 3000)),
    ]).catch(() => null);
    if (url) { if (kind === 'mega') my.megaUrl = url; else my.gmaxUrl = url; }
  }
  if (ui.run !== run || ui.form !== kind) return; // 그 사이 배틀이 끝났거나 다시 시작됐다

  if (url) { fig.classList.remove('dot'); setFigure(fig, url, null); } // 변신한 모습 (일러스트 — 5세대 도트엔 메가가 없다)
  fig.classList.toggle('gmax', kind === 'gmax'); // 거다이맥스는 거대하게
  fig.classList.add('formed');                   // 변신 중에는 빛나는 테두리 (그림을 못 받아도 달라 보인다)
  setTimeout(() => fig.classList.remove('morphing'), 900);
  const right = ui.o.quiz ? '맞히면' : '잘 말하면'; // 💠·🍲도 맞힌 턴에만 (Z 판)
  $('battle-msg').textContent = kind === 'mega'
    ? `💠 ${my.ko} 메가진화! ${right} 공격이 강해져요${url ? '' : ' (모습 그림을 아직 못 받았어요)'}`
    : `🍲 ${my.ko} ${gmaxWord(my.id)}! ${FORM.gmaxTurns}턴 동안 ${right} 아주 강해져요${url ? '' : ' (모습 그림을 아직 못 받았어요)'}`;
}

/** 💎 타입 색 이름표 「◆ 불꽃」 (밝은 색은 진한 글씨 · 스텔라는 무지개 대신 하늘색) */
function teraTag(tag, cls, type) {
  const t = el(tag, cls, `◆ ${TERA_KO[type] || type}`);
  t.style.background = TYPE_COLOR[type] || '#38bdf8';
  t.style.color = TYPE_DARK_TEXT.has(type) ? '#1f2937' : '#fff';
  return t;
}

/** 💎 머리 위 테라스탈 주얼 — 정지 SVG 육각 보석(타입 색 두 톤 · 스텔라는 여섯 색 면) · id 없음 */
function teraGemSvg(type) {
  if (type === STELLAR) {
    const cs = ['#ef4444', '#f59e0b', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
    const pts = [[17, 2], [31, 11], [31, 23], [17, 32], [3, 23], [3, 11]];
    const faces = pts.map((p, i) => { const q = pts[(i + 1) % 6]; return `<polygon points="17,17 ${p[0]},${p[1]} ${q[0]},${q[1]}" fill="${cs[i]}"/>`; }).join('');
    return `<svg viewBox="0 0 34 34" aria-hidden="true">${faces}<polygon points="17,2 31,11 31,23 17,32 3,23 3,11" fill="none" stroke="#fff" stroke-width="2"/></svg>`;
  }
  const c = TYPE_COLOR[type] || '#38bdf8';
  return `<svg viewBox="0 0 34 34" aria-hidden="true"><polygon points="17,2 31,11 31,23 17,32 3,23 3,11" fill="${c}" stroke="#fff" stroke-width="2"/><polygon points="17,2 31,11 17,17 3,11" fill="#fff" opacity=".45"/><polygon points="17,17 31,23 17,32" fill="#000" opacity=".15"/></svg>`;
}

/** 💎 결정 무늬 — 흰 선만(면 채움 없음 · 폭 1.5) · 그림 위에 얹는 정지 SVG */
const TERA_FACETS = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M18 32 L50 8 L82 32 M18 32 L50 56 L82 32 M50 56 L50 92 M18 32 L30 78 M82 32 L70 78 M30 78 L50 92 L70 78" fill="none" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke" opacity=".75"/></svg>';

/**
 * 💎 테라스탈! — 턴을 안 쓴다 · 그림은 그대로(테라파고스만 스텔라폼 — 없으면 3초 받아 보고, 못 받아도 결정 모습은 한다) ·
 * 타입 색 테두리 + 결정 무늬 + 머리 위 보석관(정지) · ◆ 조각 여섯이 한 번 튀었다 사라짐(0.7초 · 움직임 줄이기면 없음) · filter·끝없는 움직임 없음(2 GB)
 */
async function teraOn(fig, my, run) {
  const type = ui.pow.tera.type;
  const ko = TERA_KO[type];
  const moveType = typeOf(my.id);
  const said = `◆ ${my.ko}, 테라스탈!`;
  $('battle-msg').textContent = said;
  try { if (ui.o.sfx) ui.o.sfx.levelUp(); } catch { /* 소리는 없어도 */ }
  fig.classList.add('morphing', 'tera');
  fig.classList.remove('formed'); // 🟢 퍼펙트폼이 먼저 붙였으면 — 테라엔 filter 빛을 안 쓴다
  fig.style.setProperty('--tera', TYPE_COLOR[type] || '#38bdf8');
  const facets = el('span', 'tera-facets');
  facets.innerHTML = TERA_FACETS;
  fig.appendChild(facets);
  const gem = el('span', 'tera-gem');
  gem.innerHTML = teraGemSvg(type);
  fig.appendChild(gem);
  teraBits(type);
  setTimeout(() => fig.classList.remove('morphing'), 900);
  try { renderActions(); } catch (e) { console.warn('테라스탈 뒤 기술 버튼 그리기 실패:', e); }
  const right = ui.o.quiz ? '맞히면' : '잘 말하면';
  if (type === STELLAR) {
    let url = my.teraUrl || null;
    if (!url) {
      url = await Promise.race([
        ensureForm(my.id, 'stellar').catch(() => null),
        new Promise((res) => setTimeout(() => res(null), 3000)),
      ]).catch(() => null);
      if (url) my.teraUrl = url;
    }
    if (ui.run !== run || ui.form !== 'tera') return; // 그 사이 배틀이 끝났거나 다시 시작됐다
    if (url) { fig.classList.remove('dot'); setFigure(fig, url, null); ui.teraArt = true; }
    if ($('battle-msg').textContent !== said) return; // 그림을 기다리는 사이 다른 글이 떴다(테라클러스터를 눌렀거나 그 턴이 끊김) — 덮지 않는다 (내부 리뷰 · Codex 263차)
    $('battle-msg').textContent = `◆ ${my.ko}, 스텔라 타입으로 테라스탈했어요! 스텔라폼! — 강한 기술이 테라클러스터가 됐어요${url ? '' : ' (모습 그림을 아직 못 받았어요)'}`;
    return;
  }
  // 테라스탈타입은 원래 가진 값 — 「○ 타입으로 테라스탈했어요」(원작 「테라스탈해서 ○타입이 되었다」 꼴) · ×4/3은 원래 타입일 때만이라 「더 세져요」도 그때만 (내부 리뷰)
  const head = `◆ ${my.ko}, ${ko} 타입으로 테라스탈했어요!`;
  $('battle-msg').textContent = type !== moveType ? `${head} — 강한 기술이 ◆ 테라버스트가 됐어요`
    : typesOf(my.id).includes(type) ? `${head} — ${right} ${ko} 기술이 더 세져요` : head;
}

/** 💎 ◆ 조각 여섯 — 내 그림 칸 가운데에서 한 번 튀었다 사라짐 (끝나면 지움 · 움직임 줄이기면 없음) */
function teraBits(type) {
  try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch { /* 없어도 */ }
  const side = $('battle-my-fig'); // 그림 가운데에서 튄다 (.battle-side 한가운데가 아니라 — 내부 리뷰)
  if (!side) return;
  const c = TYPE_COLOR[type] || '#38bdf8';
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6;
    const b = el('span', 'tera-bit', '◆');
    b.style.color = c;
    b.style.setProperty('--dx', `${Math.round(Math.cos(a) * 46)}px`);
    b.style.setProperty('--dy', `${Math.round(Math.sin(a) * 46)}px`);
    side.appendChild(b);
    setTimeout(() => b.remove(), 800);
  }
}

/**
 * ⚡ Z 띠 — 기술 이름이 큰 글자로 옆으로 한 번 지나간다(1초 · transform·opacity만 · 끝나면 지움).
 * 화면을 덮는 반투명 막은 없다(대여행 배너의 a.dim은 따라 하지 않음 — 대조 점검 1절 #10) · 움직임 줄이기면 띄우지 않는다(글만)
 */
function zBand(name) {
  try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch { /* 없어도 */ }
  const stage = $('battle-stage');
  if (!stage) return;
  const b = el('div', 'battle-zband', `${name}!`);
  stage.appendChild(b);
  setTimeout(() => b.remove(), 1100);
}

/**
 * 🟢 스웜체인지 (v352) — 셀이 모여들어 퍼펙트폼으로: 모습 그림(없으면 3초만 받아 봄 · 못 받아도 번쩍하는 연출은 한다) · HP +ZYG.perfectHp ·
 * 그 뒤로 💠 메가진화 단추가 열린다(renderActions — 부르는 쪽이 턴 끝에 다시 그린다)
 */
async function swarmChange(run) {
  const my = ui.my;
  const z = my.zyg;
  ui.zPerfect = true;
  const fig = $('battle-my-fig');
  $('battle-msg').textContent = `🟢 셀이 모여들어요… ${my.ko}, 퍼펙트폼!`;
  try { if (ui.o.sfx) ui.o.sfx.levelUp(); } catch { /* 소리는 없어도 */ }
  fig.classList.add('morphing');
  let url = z.perfectUrl;
  if (!url) {
    url = await Promise.race([
      ensureForm(my.id, 'perfect').catch(() => null),
      new Promise((res) => setTimeout(() => res(null), 3000)),
    ]).catch(() => null);
    if (url) z.perfectUrl = url;
  }
  if (!ui.open || ui.run !== run) return;
  // 💎 테라·⚡ 부스트는 그림을 안 바꾸는 힘이라 퍼펙트폼 그림으로 바꾼다(보석관·무늬는 setFigure가 안 건드려 그대로) · 테라엔 .formed 빛(filter)을 안 붙인다 (Codex 262차)
  if (url && (!ui.form || ui.form === 'tera' || ui.form === 'boost')) { fig.classList.remove('dot'); setFigure(fig, url, null); }
  if (ui.form !== 'tera') fig.classList.add('formed');
  setTimeout(() => fig.classList.remove('morphing'), 900);
  ui.myHp = Math.min(BATTLE.hp, ui.myHp + ZYG.perfectHp);
  renderHp();
  $('battle-msg').textContent = `🟢 ${my.ko} 퍼펙트폼! HP가 ${ZYG.perfectHp} 올랐어요${url ? '' : ' (모습 그림을 아직 못 받았어요)'}`;
  await sleep(1300);
}

/** 거다이맥스 3턴이 끝나면 원래 모습으로 */
function revertForm() {
  ui.form = null;
  const fig = $('battle-my-fig');
  fig.classList.remove('gmax', 'formed', 'morphing');
  showBattleMon(fig, ui.my, ui.my.look); // 도트로 돌아온다
}

function renderActions() {
  const box = $('battle-actions');
  box.innerHTML = '';
  box.hidden = false;
  // ⭐ 아직 변신 안 했으면 변신 버튼을 맨 앞에 · ⚡ Z도 같은 줄(특별한 힘은 한 배틀에 하나 — formUsed를 넷이 함께)
  if (!ui.form && !ui.formUsed) {
    const right = ui.o.quiz ? '맞히면' : '잘 말하면'; // 특별한 힘은 맞힌 턴에만 (Z 판)
    const z = ui.pow && ui.pow.z;
    const tera = ui.pow && ui.pow.tera;
    const zHint = !z ? '' : z.kind === 'boost' ? `이 배틀 동안 ${right} ×${FORM.boostMult}` : `한 번 · 잘 ${ui.o.quiz ? '풀수록' : '말할수록'} 아주 세게`;
    for (const [kind, ok, emoji, name, hint] of [
      ['mega', ui.my.canMega && (!ui.my.zyg || ui.zPerfect), '💠', '메가진화!', `${right} 공격 ×${FORM.megaMult}`], // 🟢 지가르데는 퍼펙트폼이 된 뒤에만 (원작 · v352)
      ['gmax', ui.my.canGmax, '🍲', `${gmaxWord(ui.my.id)}!`, `${FORM.gmaxTurns}턴 동안 ${right} ×${FORM.gmaxMult}`],
      ['z', !!z, 'Z', z ? `${z.move}!` : '', zHint], // ⚡ 맞히면 크게 · 틀리면 Z가 남는다 · 이브이Z는 💠처럼 턴을 안 쓴다
      ['tera', !!tera, '◆', '테라스탈!', tera ? `${TERA_KO[tera.type]} 타입으로${teraSuperVs(tera.type, ui.o.opponent.id) ? ' · 효과가 굉장할 것 같다!' : ''}` : ''], // 💎 턴을 안 쓴다
    ]) {
      if (!ok) continue;
      const btn = el('button', 'btn battle-move form' + (kind === 'z' ? ' zmove' : kind === 'tera' ? ' teramove' : ''));
      btn.type = 'button';
      btn.appendChild(el('span', 'em', emoji));
      btn.appendChild(el('span', 'nm', name));
      btn.appendChild(el('span', 'hint', hint));
      btn.addEventListener('click', () => (kind !== 'z' ? transform(kind) : z.kind === 'boost' ? transform('boost') : playerTurn('z')));
      box.appendChild(btn);
    }
  }
  for (const base of movesOf(ui.my.id)) {
    const mv = moveOf(base.key); // 💎 테라 동안엔 강한 기술이 테라버스트·테라클러스터
    const btn = el('button', 'btn battle-move');
    btn.type = 'button';
    btn.appendChild(el('span', 'em', mv.emoji));
    btn.appendChild(el('span', 'nm', mv.name));
    btn.appendChild(el('span', 'hint', moveHint(mv, !!ui.o.quiz)));
    btn.addEventListener('click', () => playerTurn(mv.key));
    box.appendChild(btn);
  }
  for (const pt of ui.o.potions()) {
    const it = itemById(pt.id);
    if (!it) continue;
    const btn = el('button', 'btn battle-move potion');
    btn.type = 'button';
    btn.appendChild(el('span', 'em', it.emoji));
    btn.appendChild(el('span', 'nm', `${it.ko} +${it.heal}`));
    btn.appendChild(el('span', 'hint', `가방 ${pt.n}개`));
    btn.disabled = ui.myHp >= BATTLE.hp;
    btn.addEventListener('click', () => potionTurn(pt.id));
    box.appendChild(btn);
  }
  // 📣 동료 부르기 — 가방에 있으면 보이고, HP가 PAL.at 이하일 때만 눌린다 (한 배틀에 한 번)
  const n = ui.o.palCount ? ui.o.palCount() : 0;
  const pb = palButton({ count: n, used: ui.palUsed, myHp: ui.myHp, hasPal: !!pickPal(ui.o.mine, ui.my, () => 0) });
  if (pb.show) {
    const btn = el('button', 'btn battle-move pal');
    btn.type = 'button';
    btn.appendChild(el('span', 'em', CALL_PAL.emoji));
    btn.appendChild(el('span', 'nm', CALL_PAL.ko));
    btn.appendChild(el('span', 'hint', pb.ok ? `가방 ${n}개` : pb.why === 'none' ? '부를 동료가 없어요' : `HP ${PAL.at} 이하일 때`));
    btn.disabled = !pb.ok;
    btn.addEventListener('click', () => palTurn());
    box.appendChild(btn);
  }
  // ✋ 엄마 손바닥 (v495) — 누르는 단추가 아니라 알림: 가지고 있으면 HP가 0이 될 때 저절로 나온다
  const sn = slapCount();
  if (sn > 0 && !ui.slapUsed) {
    const c = el('div', 'battle-move slap');
    c.appendChild(el('span', 'em', MOM_HAND.emoji));
    c.appendChild(el('span', 'nm', MOM_HAND.ko));
    c.appendChild(el('span', 'hint', `HP가 0이 되면 저절로${ui.o.practice ? '' : ` · 가방 ${sn}개`}`));
    box.appendChild(c);
  }
}

/** ✋ 가방에 있는 수 (여는 쪽이 안 주면 0) */
function slapCount() {
  return ui.o && ui.o.slapCount && ui.o.useSlap ? Number(ui.o.slapCount()) || 0 : 0;
}

/**
 * ✋ 등짝 스매싱! (v495) — 쓰러지는 순간 엄마 손바닥이 오른쪽에서 나와 내 포켓몬 등을 짝! → 벌떡 일어나 HP SLAP.hp.
 * 혼나는 느낌이 아니라 웃긴 느낌으로 — 말은 「정신 차려! 넌 할 수 있어!」 · 손은 등에 닿게 그림 자리를 재서 놓는다 ·
 * 움직임 줄이기면 손이 그 자리에 잠깐 나타났다 사라진다 · 턴은 안 쓴다 · 💪 「한 번은 맞혀야 이김」은 그대로
 */
async function momSlap(run) {
  const alive = () => ui.open && ui.run === run;
  const my = ui.my;
  const fig = $('battle-my-fig');
  const stage = $('battle-stage');
  ui.slapUsed = true;
  fig.classList.remove('hit');
  fig.classList.add('down');
  $('battle-msg').textContent = `${my.ko}${josa(my.ko, '이', '가')} 쓰러지려는 순간…!`;
  await sleep(700); if (!alive()) return;
  const wrap = el('div', 'battle-slap');
  const s = stage.getBoundingClientRect();
  const f = $('battle-my').getBoundingClientRect(); // 그림은 쓰러져 기울어 있어 그림 칸 대신 내 줄의 높이로
  const x = Math.round(fig.offsetLeft + $('battle-my').offsetLeft + fig.offsetWidth * 0.7) || 0;
  const w = Math.max(150, Math.round(s.width - x) + 12);
  wrap.style.setProperty('--x', `${x}px`);
  wrap.style.setProperty('--y', `${Math.round(f.top - s.top + f.height / 2)}px`);
  wrap.style.setProperty('--w', `${w}px`);
  const hand = el('img', 'battle-slap-hand');
  hand.src = SLAP_IMG;
  hand.alt = '';
  wrap.appendChild(hand);
  stage.appendChild(wrap);
  $('battle-msg').textContent = `${MOM_HAND.emoji} ${MOM_HAND.ko}이 나타났다!`;
  sfx.whoosh();
  await sleep(SLAP_HIT); if (!alive()) return;
  wrap.appendChild(el('span', 'battle-slap-pop', '짝!'));
  fig.classList.remove('down');
  fig.classList.add('slapped');
  sfx.slap(); vibrate([30, 40, 90]);
  $('battle-msg').textContent = `${MOM_HAND.emoji} 짝!! “정신 차려! 넌 할 수 있어!”`;
  await sleep(900); if (!alive()) return;
  wrap.remove();
  fig.classList.remove('slapped');
  ui.myHp = SLAP.hp;
  renderHp();
  sfx.ding();
  $('battle-msg').textContent = `✨ ${my.ko}, 정신이 번쩍! HP가 ${SLAP.hp}까지 차서 다시 일어났어요`;
  await sleep(1300);
}

/**
 * 📣 동료 부르기 턴 — 동료를 골라(같은 레벨 → 가장 가까운 레벨) 내 포켓몬 옆에 세우고, 상대 공격은 동료가 맞는다.
 * 물약처럼 턴을 하나 쓴다. 누가 왔는지 이름·레벨로 보여 준다 (아이가 쓰는 순간엔 무엇이 일어났는지 이름으로)
 */
async function palTurn() {
  if (!ui.open || ui.busy || ui.palUsed) return;
  const run = ui.run;
  const alive = () => ui.open && ui.run === run;
  const pal = pickPal(ui.o.mine, ui.my);
  if (!pal || ui.myHp > PAL.at || !ui.o.usePal || !ui.o.usePal()) return;
  ui.busy = true;
  ui.palUsed = true;
  ui.lastRight = false; // 💎 동료 부르기 턴은 맞힌 턴이 아니다(테라 버팀 없음)
  ui.pal = pal;
  ui.palHp = PAL.hp;
  ui.turn++;
  $('battle-actions').hidden = true;
  palBox(true);
  $('battle-pal-name').textContent = `${pal.ko}${pal.lv > 1 ? ` Lv${pal.lv}` : ''}`;
  const fig = $('battle-pal-fig');
  showBattleMon(fig, pal, pal.look);
  fetchDot(fig, pal, pal.look, true);
  fig.classList.add('pal-in');
  setTimeout(() => fig.classList.remove('pal-in'), 700);
  renderHp();
  $('battle-msg').textContent = `${CALL_PAL.emoji} "도와줘!" — ${pal.ko}${josa(pal.ko, '이', '가')} 달려왔어요! 이제 ${pal.ko}${josa(pal.ko, '이', '가')} 대신 맞고, ${ui.o.quiz ? '맞히면' : '잘 말하면'} 함께 공격해요`;
  sfx.whoosh();
  await sleep(1500); if (!alive()) return;
  await enemyTurn(); if (!alive()) return;
  if (ui.myHp <= 0) { endFight('lose'); return; }
  if (ui.turn >= BATTLE.maxTurns) { endFight(timeUpOutcome(ui.myHp, ui.enemyHp, ui.rightTurns)); return; }
  ui.busy = false;
  $('battle-msg').textContent = '기술을 골라요';
  renderActions();
}

/**
 * 상대 HP 깎기(내 공격·📣 동료 공격 모두 여기로) — 맞힌 턴이 아직 없으면 HP 1에서 멈춘다(enemyFloor)
 * → { hit: 실제로 깎은 양, held: 쓰러질 공격을 버텼나 }
 */
function hitEnemy(dmg) {
  const before = ui.enemyHp;
  ui.enemyHp = Math.max(enemyFloor(ui.rightTurns), before - dmg);
  return { hit: before - ui.enemyHp, held: before - dmg < ui.enemyHp && ui.enemyHp > 0 };
}

/** 💪 버텼을 때 한 줄 — 왜 안 쓰러지는지(문제 풀기 「맞혀야」 · 따라 말하기 「잘 말해야」) */
function holdLine() {
  const ko = ui.o.opponent.ko;
  return `💪 ${ko}${josa(ko, '이', '가')} 버텼어요! 한 번은 ${ui.o.quiz ? '맞혀야' : '잘 말해야'} 이길 수 있어요`;
}

/**
 * 📣 동료의 함께 공격 — 내 공격 뒤에(상대가 아직 서 있으면) · 맞힌 턴에만(palDamage) ·
 * 틀린 턴엔 때리지 않고 한 줄로 까닭을 보여 준다(옆에 선 동료가 가만있어도 고장 난 줄 알지 않게)
 * @param {'star'|'pass'|'fail'|'none'} tier 그 턴 내 등급
 */
async function palAttack(tier) {
  if (!palOn() || ui.enemyHp <= 0) return;
  const run = ui.run;
  const alive = () => ui.open && ui.run === run;
  const dmg = palDamage(tier, ui.pal.lv);
  if (dmg <= 0) {
    $('battle-msg').textContent = `${CALL_PAL.emoji} ${ui.pal.ko}${josa(ui.pal.ko, '은', '는')} ${ui.o.quiz ? '맞히면' : '잘 말하면'} 함께 공격해요`;
    await sleep(1000);
    return;
  }
  const t = MOVES[typeOf(ui.pal.id)] || MOVES.normal;
  $('battle-msg').textContent = `${CALL_PAL.emoji} ${ui.pal.ko}도 함께! ${t.emoji} ${t.safe} 데미지 ${dmg}`;
  hitEnemy(dmg); // 맞힌 턴 뒤라 버팀은 없다(rightTurns ≥ 1) — 깎는 곳은 한 곳으로
  hitFx('enemy', dmg, false, 'pal');
  sfx.hit(); vibrate(20);
  renderHp();
  await sleep(1000); if (!alive()) return;
}

/** 이번 턴 기술 → { key, name, emoji } — 'strong'|'safe' · ⚡ 'z' = 이 배틀의 Z기술 (movesOf는 그대로 — 로켓단·게임기도 빌려 쓴다) */
function moveOf(key) {
  if (key === 'z') return { key: 'z', name: ui.pow.z.move, emoji: ui.pow.z.emoji };
  const mv = movesOf(ui.my.id).find((m) => m.key === key);
  const tn = ui.form === 'tera' && key === 'strong' ? teraStrongName(ui.pow.tera.type, typeOf(ui.my.id)) : null;
  return tn ? { ...mv, name: tn, emoji: '◆' } : mv;
}

/** ⚡ Z 턴을 시작해도 되나 — 이 배틀의 Z가 있고(이브이Z 부스트는 턴이 아님) 특별한 힘을 아직 안 썼을 때만 (Z가 아니면 늘 true) */
function zOk(key) {
  if (key !== 'z') return true;
  const z = ui.pow && ui.pow.z;
  return !!z && z.kind !== 'boost' && !ui.form && !ui.formUsed;
}

/**
 * 이번 턴 데미지와 메시지 뒤쪽 → { dmg, line } — 💠·🍲·이브이Z 배율과 ⚡ Z는 **맞힌 턴에만**(틀린 턴은 기술 그대로 × 레벨) ·
 * Z를 맞히면 그때 특별한 힘을 쓴 것(formUsed) · 틀리면 강한 기술로 나가고 Z가 그대로 남는다
 */
function turnDamage(moveKey, tier, mv) {
  const lv = ui.my && ui.my.lv;
  const right = rightTier(tier);
  if (right) ui.rightTurns = (ui.rightTurns || 0) + 1;
  if (moveKey === 'z' && right) {
    ui.formUsed = true;
    ui.power = 'z';
    const dmg = zDamage(tier, lv);
    return { dmg, line: `Z ${mv.name} 데미지 ${dmg}` };
  }
  ui.lastRight = right;
  const key = moveKey === 'z' ? 'strong' : moveKey;
  const ta = right && ui.form === 'tera' ? teraAtk(ui.pow.tera.type, typeOf(ui.my.id), key, ui.my.id, ui.o.opponent.id) : null; // 💎 맞힌 턴에만
  const dmg = Math.round(damageForTier(key, tier) * attackMult(right ? ui.form : null, ui.gmaxLeft, lv) * (ta ? ta.mult : 1));
  if (moveKey !== 'z') return { dmg, line: `${mv.name} 데미지 ${dmg}${ta && ta.super ? ' · 효과가 굉장했다!' : ''}` };
  const strong = movesOf(ui.my.id).find((m) => m.key === 'strong');
  // 「다음 턴에 또」는 쓰지 않는다 — 마지막 턴이거나 📣 동료의 뒤이은 공격·상대 반격으로 그 턴에 끝날 수도 있다 (내부 리뷰 · Codex 261차)
  return { dmg, line: `Z파워가 모이지 않았어요 · ${strong.name} 데미지 ${dmg} · Z파워는 그대로예요` };
}

/**
 * 🔢 수학 턴: 기술 선택 → 문제 풀기 → 데미지.
 * 문항은 math.js가 그린다 (문제 생성기·그림·분수 표기가 전부 거기 있다) — 여기서는 자리와 등급만 맡는다.
 */
async function quizTurn(moveKey) {
  if (!ui.open || ui.busy || !zOk(moveKey)) return;
  const run = ui.run;
  const alive = () => ui.open && ui.run === run;
  ui.busy = true;
  ui.turn++;
  $('battle-actions').hidden = true;
  const mv = moveOf(moveKey);
  const box = $('battle-quiz');
  box.hidden = false;
  box.innerHTML = '';
  $('battle-msg').textContent = moveKey === 'z' ? `💍 Z파워! ${ui.my.ko}의 ${mv.name}! 문제를 맞히면 공격!` : `${ui.my.ko}의 ${mv.emoji} ${mv.name}! 문제를 맞히면 공격!`;
  if (moveKey === 'z') { try { if (ui.o.sfx) ui.o.sfx.levelUp(); } catch { /* 소리는 없어도 */ } }
  let res = null;
  try { res = await ui.o.quiz(box, { register: (stop) => { ui.speakStop = stop; } }); }
  catch (e) { res = null; }
  ui.speakStop = null;
  if (!alive()) return;
  box.hidden = true;
  box.innerHTML = '';
  // 화면이 꺼지는 등으로 중단된 턴은 없던 것으로 — 데미지·턴 소모 없이 다시 고르기 (말하기 턴과 같은 규칙)
  if (res && res.interrupted) {
    ui.turn--;
    ui.busy = false;
    $('battle-msg').textContent = '📵 잠깐 멈췄어요. 이 턴은 다시 해요 — 기술을 골라요';
    renderActions();
    return;
  }
  const correct = !!(res && res.correct);
  ui.streak = correct ? (ui.streak || 0) + 1 : 0;
  const tier = quizTier({ correct, skipped: !!(res && res.skipped), streak: ui.streak });
  const { dmg, line } = turnDamage(moveKey, tier, mv);
  if (ui.form === 'gmax' && ui.gmaxLeft > 0) {
    ui.gmaxLeft--;
    if (ui.gmaxLeft === 0) revertForm();
  }
  const tierMsg = { star: `🌟 ${ui.streak}연속 정답!`, pass: '🎯 정답!', fail: '🔁 아쉬워요', none: '😶 안 풀었어요' }[tier];
  $('battle-msg').textContent = `${tierMsg} → ${line}`;
  if (moveKey === 'z' && rightTier(tier)) { zBand(mv.name); await sleep(700); if (!alive()) return; } // ⚡ Z 띠 → 기술 그림 → 맞는 연출
  if (dmg > 0) { await moveFx(tier === 'star'); if (!alive()) return; } // 🐸 기술 그림 (v306)
  let held = false;
  if (dmg > 0) {
    const h = hitEnemy(dmg);
    held = h.held;
    if (h.hit > 0) hitFx('enemy', held ? h.hit : dmg, tier === 'star'); // 💪 버텼으면 실제로 깎은 만큼 · HP 1에서 또 버티면 숫자 없음
    sfx.hit(); vibrate(30);
  } else { sfx.wrong(); }
  renderHp();
  await sleep(1300); if (!alive()) return;
  if (ui.enemyHp <= 0) { endFight('win'); return; }
  if (held) { $('battle-msg').textContent = holdLine(); await sleep(1300); if (!alive()) return; } // 💪 한 번은 맞혀야 이김
  await palAttack(tier); if (!alive()) return; // 📣 동료가 옆에 있으면 함께 공격
  if (ui.enemyHp <= 0) { endFight('win'); return; }
  await enemyTurn(); if (!alive()) return;
  ui.busy = false;
  if (ui.myHp <= 0) { endFight('lose'); return; }
  if (ui.turn >= BATTLE.maxTurns) { endFight(timeUpOutcome(ui.myHp, ui.enemyHp, ui.rightTurns)); return; }
  renderActions();
}

/** 내 턴: 기술 선택 → 문장 따라 말하기 → 데미지 */
async function playerTurn(moveKey) {
  if (ui.o && ui.o.quiz) { await quizTurn(moveKey); return; } // 🔢 수학 배틀은 문제 풀기 턴
  if (!ui.open || ui.busy || !zOk(moveKey)) return;
  const run = ui.run;
  const alive = () => ui.open && ui.run === run;
  ui.busy = true;
  ui.turn++;
  $('battle-actions').hidden = true;
  const cue = ui.o.nextCue();
  const mv = moveOf(moveKey);
  const sp = $('battle-speak');
  sp.hidden = false;
  $('battle-sentence').textContent = cue ? cue.en : '';
  $('battle-speak-status').textContent = '🔊 듣고 나서 따라 말해요…';
  $('battle-speak-done').textContent = '⏭ 듣기 건너뛰기'; // 듣는 중 / 말하는 중에 버튼 뜻이 다름 (Codex #8)
  $('battle-msg').textContent = moveKey === 'z' ? `💍 Z파워! ${ui.my.ko}의 ${mv.name}! 문장을 따라 말하면 공격!` : `${ui.my.ko}의 ${mv.emoji} ${mv.name}! 문장을 따라 말하면 공격!`;
  if (moveKey === 'z') { try { if (ui.o.sfx) ui.o.sfx.levelUp(); } catch { /* 소리는 없어도 */ } }
  let result = null;
  try {
    result = await ui.o.speak(cue, {
      onInterim: (t) => { $('battle-speak-status').textContent = `🗣 ${t}`; },
      onListening: () => { $('battle-speak-status').textContent = '🎤 지금 따라 말해요!'; $('battle-speak-done').textContent = '다 말했어요 ✓'; },
      onLevel: (level, spokenMs) => { if (spokenMs > 300) $('battle-speak-status').textContent = '🗣 듣고 있어요…'; }, // 소리 길이 판정 기기에서도 반응 표시
      register: (stop) => { ui.speakStop = stop; },
    });
  } catch (e) { result = null; }
  ui.speakStop = null;
  if (!alive()) return;
  sp.hidden = true;
  // 화면이 꺼지는 등으로 중단된 턴은 없던 것으로 — 데미지·턴 소모 없이 다시 고르기 (Codex #3)
  if (result && result.method === 'interrupted') {
    ui.turn--;
    ui.busy = false;
    $('battle-msg').textContent = '📵 잠깐 멈췄어요. 이 턴은 다시 해요 — 기술을 골라요';
    renderActions();
    return;
  }
  const tier = speakTier(result);
  const { dmg, line } = turnDamage(moveKey, tier, mv);
  if (ui.form === 'gmax' && ui.gmaxLeft > 0) {
    ui.gmaxLeft--;
    if (ui.gmaxLeft === 0) revertForm(); // 3턴이 지나면 원래 모습으로
  }
  const tierMsg = { star: '🌟 완벽해요!', pass: '🎯 잘했어요!', fail: '🔁 조금 아쉬워요', none: '😶 말소리가 없었어요' }[tier];
  const heard = result && result.transcript ? ` "${result.transcript}"` : '';
  $('battle-msg').textContent = `${tierMsg}${heard} → ${line}`;
  if (moveKey === 'z' && rightTier(tier)) { zBand(mv.name); await sleep(700); if (!alive()) return; } // ⚡ Z 띠 → 기술 그림 → 맞는 연출
  if (dmg > 0) { await moveFx(tier === 'star'); if (!alive()) return; } // 🐸 기술 그림 (v306)
  let held = false;
  if (dmg > 0) {
    const h = hitEnemy(dmg);
    held = h.held;
    if (h.hit > 0) hitFx('enemy', held ? h.hit : dmg, tier === 'star'); // 💪 버텼으면 실제로 깎은 만큼 · HP 1에서 또 버티면 숫자 없음
    sfx.hit(); vibrate(30);
  } else { sfx.wrong(); }
  renderHp();
  await sleep(1300); if (!alive()) return;
  if (ui.enemyHp <= 0) { endFight('win'); return; }
  if (held) { $('battle-msg').textContent = holdLine(); await sleep(1300); if (!alive()) return; } // 💪 한 번은 맞혀야 이김
  await palAttack(tier); if (!alive()) return; // 📣 동료가 옆에 있으면 함께 공격
  if (ui.enemyHp <= 0) { endFight('win'); return; }
  await enemyTurn(); if (!alive()) return;
  if (ui.myHp <= 0) { endFight('lose'); return; }
  if (ui.turn >= BATTLE.maxTurns) { endFight(timeUpOutcome(ui.myHp, ui.enemyHp, ui.rightTurns)); return; }
  ui.busy = false;
  $('battle-msg').textContent = '기술을 골라요';
  renderActions();
}

/** 물약 턴: 회복하고 상대가 공격 */
async function potionTurn(potionId) {
  if (!ui.open || ui.busy) return;
  const run = ui.run;
  const alive = () => ui.open && ui.run === run;
  const it = itemById(potionId);
  if (!it || !ui.o.usePotion(potionId)) return;
  ui.busy = true;
  ui.turn++;
  $('battle-actions').hidden = true;
  ui.lastRight = false; // 💎 물약 턴은 맞힌 턴이 아니다(테라 버팀 없음)
  const before = ui.myHp;
  ui.myHp = Math.min(BATTLE.hp, ui.myHp + it.heal);
  $('battle-msg').textContent = `${it.emoji} ${it.ko}! ${ui.my.ko} HP ${before} → ${ui.myHp}`;
  sfx.ding();
  renderHp();
  await sleep(1000); if (!alive()) return;
  await enemyTurn(); if (!alive()) return;
  if (ui.myHp <= 0) { endFight('lose'); return; }
  if (ui.turn >= BATTLE.maxTurns) { endFight(timeUpOutcome(ui.myHp, ui.enemyHp, ui.rightTurns)); return; }
  ui.busy = false;
  $('battle-msg').textContent = '기술을 골라요';
  renderActions();
}

async function enemyTurn() {
  const run = ui.run;
  const alive = () => ui.open && ui.run === run;
  const o = ui.o;
  const t = MOVES[typeOf(o.opponent.id)];
  const dmg = enemyDamage(Math.random, ui.foeLv); // 상대 레벨 배수 (v438)
  const pal = palOn() ? ui.pal : null; // 📣 동료가 서 있으면 동료가 대신 맞는다
  // 💎 테라 버팀 — 맞힌 턴 뒤 · 내가 맞을 때만 · 상대 기술 타입이 내 테라스탈타입에 별로면 ½ · 효과 없음이면 0 (손해 쪽 약점은 안 넣음)
  const guard = !pal && ui.form === 'tera' && ui.lastRight ? teraGuard(ui.pow.tera.type, typeOf(o.opponent.id)) : 1;
  ui.lastRight = false;
  const got = Math.round(dmg * guard);
  $('battle-msg').textContent = `상대 ${o.opponent.ko}의 ${t.emoji} ${t.safe}!${pal ? ` ${pal.ko}${josa(pal.ko, '이', '가')} 막아요!` : guard === 0 ? ' 효과가 없는 것 같다…' : guard < 1 ? ' 효과가 별로인 듯하다…' : ''}`;
  await sleep(700); if (!alive()) return;
  if (pal) {
    ui.palHp = Math.max(0, ui.palHp - dmg);
    hitFx('pal', dmg, false);
  } else {
    ui.myHp = Math.max(0, ui.myHp - got);
    if (got > 0) hitFx('my', got, false); // 💎 효과 없음(0)이면 「-0」·흔들림 없음 (내부 리뷰)
  }
  if (pal || got > 0) { sfx.hit(); vibrate(40); }
  renderHp();
  await sleep(1100); if (!alive()) return;
  // ✋ 엄마 손바닥 (v495) — 내 HP가 깎이는 자리는 여기뿐이라, 쓰러지는 것도 여기서만 막으면 된다 (동료가 서 있으면 나는 안 맞는다)
  const slap = pal ? '' : slapDue({ count: slapCount(), used: ui.slapUsed, myHp: ui.myHp, turn: ui.turn, enemyHp: ui.enemyHp, rightTurns: ui.rightTurns });
  ui.slapKept = slap === 'keep';
  if (slap === 'go') {
    const used = await Promise.resolve(o.useSlap()).catch(() => false); if (!alive()) return;
    if (used) { await momSlap(run); if (!alive()) return; }
  }
  if (!pal && swarmDue(ui.my.zyg, ui.zPerfect, ui.myHp)) await swarmChange(run);
  if (pal && ui.palHp <= 0) {
    // 동료는 물러난다 — 패배는 늘지 않는다 (도와주러 온 친구) · 모습은 흐리게 남겨 누가 도왔는지 보이게
    $('battle-pal-fig').classList.add('down');
    $('battle-msg').textContent = `${pal.ko}${josa(pal.ko, '이', '가')} 힘을 다해 돌아갔어요. 고마워, ${pal.ko}!`;
    await sleep(1200);
  }
}

/**
 * 🐸 기술 그림 (v306) — 내 포켓몬의 장면 그림을 받아 두었으면 공격이 들어가기 전에 무대 위에 한 번(누르면 바로 넘어감) ·
 * 🌟면 🌟 장면 · 그림이 없으면 바로 끝(지금 연출 그대로). 공격이 안 나간 턴(데미지 0)은 부르지 않는다
 */
function moveFx(star) {
  return playFx($('battle-stage'), ui.my && ui.my.id, star).catch(() => false);
}

/**
 * 맞는 연출 — side = 맞는 쪽 'enemy' | 'my' | 'pal'(📣 동료) · by = 때린 쪽을 따로 정할 때('pal' — 동료의 함께 공격)
 */
function hitFx(side, dmg, big, by) {
  lunge(side, by); // 때린 쪽이 먼저 튀어나간다
  const ids = { enemy: ['battle-enemy-hp', 'battle-enemy-fig', 'battle-enemy'], my: ['battle-my-hp', 'battle-my-fig', 'battle-my'], pal: ['battle-pal-hp', 'battle-pal-fig', 'battle-pal'] }[side];
  const bar = $(ids[0]).parentElement;
  if (bar) { bar.classList.remove('shake'); void bar.offsetWidth; bar.classList.add('shake'); }
  const fig = $(ids[1]);
  fig.classList.remove('hit');
  void fig.offsetWidth;
  fig.classList.add('hit');
  const fx = el('span', 'battle-dmg' + (big ? ' big' : ''), `-${dmg}`);
  const box = $(ids[2]);
  box.appendChild(fx);
  setTimeout(() => fx.remove(), 1200);
}

/**
 * 🕺 배틀에 세울 그림 — **움직이는 도트**가 있으면 그걸로, 없으면 평소 일러스트.
 *
 * 아버님: "정적인 이미지만 많고 역동감이 없다"(2026-09-25). 배틀은 두 마리가 마주 보고 싸우는 자리인데
 * 그림이 완전히 정지해 있었다. 명단 311마리 중 289마리에 5세대 도트 애니메이션이 있다(한 장 43KB).
 * 🎀 장식·🎨 염색은 도트에 얹지 않는다 — 비율이 달라 자리가 안 맞는다 (🔤 무대와 같은 규칙).
 */
function showBattleMon(fig, mon, look) {
  const dot = animUrl(mon.id);
  fig.classList.toggle('dot', !!dot);
  setFigure(fig, dot || mon.url || '', dot ? null : look);
}

/** 도트를 아직 안 받았으면 받아서 바꿔 끼운다 (배틀을 세우지 않는다 — 오면 그때 바뀐다) */
function fetchDot(fig, mon, look, anyForm = false) {
  if (animUrl(mon.id)) return;
  const run = ui.run;
  ensureAnim(mon.id).then((u) => {
    // 변신 중이면(🟢 퍼펙트폼도 — 늦게 온 50%폼 도트가 덮지 않게 · Codex 157차) 내 포켓몬 그림은 건드리지 않는다 · 📣 동료(anyForm)는 내 변신과 상관없이
    // ⚡ 이브이Z 부스트·💎 테라(테라파고스 빼고)는 모습을 안 바꾸니 도트를 받으면 바꿔 끼운다(일러스트로 멈춘 채 남지 않게 — 대조 점검 1절 #8)
    if (u && ui.open && ui.run === run && (anyForm || ((!ui.form || ui.form === 'boost' || (ui.form === 'tera' && !ui.teraArt)) && !ui.zPerfect))) showBattleMon(fig, mon, look);
  }).catch(() => {});
}

/**
 * ⚔️ 때리는 순간 — 맞는 쪽은 흔들리고, **때린 쪽은 앞으로 돌진**한다.
 * 돌진이 없으면 "누가 때렸는지"가 안 보여서 숫자만 뜨는 화면이 된다.
 */
function lunge(side, by) {
  const fig = by === 'pal' ? $('battle-pal-fig') : $(side === 'enemy' ? 'battle-my-fig' : 'battle-enemy-fig'); // 맞는 쪽의 반대가 때린 쪽 (📣 동료가 때리면 동료가)
  if (!fig) return;
  const cls = side === 'enemy' ? 'lunge-up' : 'lunge-down';
  fig.classList.remove('lunge-up', 'lunge-down');
  void fig.offsetWidth;
  fig.classList.add(cls);
  setTimeout(() => fig.classList.remove(cls), 450);
}

function endFight(outcome) {
  const o = ui.o;
  ui.busy = true;
  $('battle-actions').hidden = true;
  const res = $('battle-result');
  if (outcome === 'win') {
    $('battle-enemy-fig').classList.add('down');
    $('battle-my-fig').classList.add('win-jump'); // 🏆 이겼으면 폴짝
    if (palOn()) $('battle-pal-fig').classList.add('win-jump'); // 📣 서 있던 동료도 같이
    $('battle-msg').textContent = '🏆 이겼다!';
    res.textContent = o.practice ? `(연습) ${o.opponent.ko}${josa(o.opponent.ko, '을', '를')} 데려왔을 거예요`
      : o.opponent.rematch ? winLine(o.opponent, false) // 🔁 다시 대결 — 데려오지 않는다 (v434)
        : `🎉 ${o.opponent.ko}${josa(o.opponent.ko, '이', '가')} 우리 편이 됐어요! ⚡+${BATTLE.winXp} 💰+${BATTLE.winCoins}`;
    sfx.success(); vibrate([40, 60, 40, 60, 160]); burstConfetti();
  } else {
    $('battle-my-fig').classList.add('down');
    // 💪 내 HP가 남았는데 진 판 = 8턴 끝 · 맞힌 턴이 없으면 HP가 많아도 진다(timeUpOutcome) — 까닭을 한마디
    const why = ui.myHp > 0 && !ui.rightTurns ? ` 한 번은 ${o.quiz ? '맞혀야' : '잘 말해야'} 이길 수 있어요` : '';
    const kept = ui.slapKept ? ` ${MOM_HAND.emoji} 마지막 턴이라 ${MOM_HAND.ko}은 아껴 뒀어요` : ''; // v495
    $('battle-msg').textContent = `😢 졌어요…${why}${kept}`;
    const losses = (ui.my.losses || 0) + 1;
    const tip = loseTip(!!o.quiz);
    res.textContent = o.practice ? (lossCounts(o.opponent, ui.my) ? '(연습) 진짜 배틀이면 패배가 1 늘어요' : isGiftMon(ui.my.id) ? '(연습) 이 포켓몬은 져도 떠나지 않아요' : '(연습) 다시 대결은 져도 패배가 늘지 않아요') // v438 · v491
      : isGiftMon(ui.my.id) ? `🎁 ${ui.my.ko}${josa(ui.my.ko, '은', '는')} 져도 떠나지 않는 친구예요 — ${tip}` // v491
      : !lossCounts(o.opponent, ui.my) ? `🔁 다시 대결이라 ${ui.my.ko} 패배는 늘지 않아요 — ${tip}` // v438
      : losses >= BATTLE.lossesToLose ? `${ui.my.ko}${josa(ui.my.ko, '이', '가')} ${BATTLE.lossesToLose}번 져서 떠났어요… ${tip}` : `${ui.my.ko} 패배 ${losses}/${BATTLE.lossesToLose} — ${tip}`;
    sfx.fail(); vibrate(200);
  }
  // 📣 pal = 불러온 동료(id·ko) — 결과 반영(패배·보상)은 my만 본다. 동료는 패배가 늘지 않는다
  ui.result = { outcome, my: ui.my, opponent: o.opponent, turns: ui.turn, power: ui.power || null, rightTurns: ui.rightTurns || 0, pal: ui.pal ? { id: ui.pal.id, ko: ui.pal.ko } : null, ...(ui.slapUsed ? { slap: true } : {}) };
  $('battle-continue').hidden = false;
  if (!o.practice) recordDay(ui.result); // 📤 ⚔️ 하루 칸 (연습은 안 셈)
}

/** 📤 끝난 배틀 하나를 오늘 기록에 (실패해도 배틀은 그대로 — 📤 한 줄만 빠진다) */
function recordDay(r) {
  const d = battleDayDelta(r);
  if (!d) return;
  const day = todayKey();
  applyDailyDelta(day, d).then((saved) => { if (saved) adoptDaily(saved); }).catch(() => {});
}
