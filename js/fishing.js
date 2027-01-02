// 🎣 학습 낚시터 — 순수 규칙 (v366 · 2026-10-30 아버님 「진우가 낚시를 엄청 좋아해 — 학습을 도울 수 있게」 → 기본안 「물고기 16종으로 · 나머지 이대로」)
// 🎣 잉어킹 낚시(gamefish.js · 게임기 미니 게임)와는 따로인 새 놀이 — 하루 20분 저수지 나들이.
// 한 마리 = ① 찌 던지기 ② 기다리기(밑밥) ③ 입질·챔질 ④ 사투 ⑤ 뜰채 — 단계마다 네 과목(수학·영어·국어·논술) 「이미 배운 문제」 4지선다:
//   ① 맞히면 그날 열린 자리 중 가장 먼 곳(먼 곳일수록 큰 별 몫) · 틀리면 가까운 물가
//   ② 맞히면 큰 별 몫이 오름 · 물가 1문제, 수초 밭·깊은 곳 2문제 — 맞히든 틀리든 그 뒤엔 입질이 온다
//   ③ 찌가 쏙 들어가면 톡(늦으면 감점 없이 다시 입질) → 바늘 걸기 문제: 맞히면 깊이 걸림(장력이 덜 오름) · 틀리면 얕게(사투 문제 하나 더)
//   ④ 줄 장력·남은 거리(레퍼런스 ⑶) — 거리 표시점마다 문제 · 맞히면 몇 m 끌어옴 · 틀리면 조금 달아남 · **놓치지 않음**
//      장력이 꽉 차면 줄이 끊기는 대신 드랙이 풀려 멀어진다(아버님 기본안 「이대로」)
//   ⑤ 뜰채 3m → 0 — 맞힐 때마다 한 걸음 · 틀리면 그 자리(물러나지 않음)
// 문제에는 시간 제한이 없다 — 카드가 떠 있는 동안 물고기도 멈춘다(화면 쪽) · 같은 과목은 셋 넘게 내리 나오지 않는다
// 과목 비율: 그날 처음 들어올 때 지난 7일 기록(오늘 빼고)으로 한 번 — 덜 한 과목이 더 자주 · 한 과목 10%~50%
// 물고기 길이는 FishBase 최대·보통 길이(2026-10-30 확인)를 넘지 않게 · 무게는 길이로 어림(무게 = a × 길이³)
// v368 (2단계 ② 원고 「이대로」): 🏞️ 강 — 강 물고기 8종(home 'river') · 자리 셋(여울·바위 밑·깊은 소 — 열리는 수·별 몫은 저수지와 같다) ·
//   저수지의 강 물고기 넷(끄리·누치·쏘가리·강준치)은 강에서도 가끔(같은 별 안에서 몫 1 · 도감 칸은 저수지 쪽) · 저수지 도감 10종이면 열림 ·
//   📸 어름치(천연기념물)는 사진만 찍고 놓아줌(도감·💰는 다른 물고기와 같게) · 🎒 채비 가게(GEAR — 한 번 사면 계속 · 가방 items에 · 미끼만 같은 별 안에서 ×2 · 날씨와 곱해 최대 ×3) ·
//   고른 물가·미끼·낚싯대 색은 fishing.pick(바꾼 시각 at — 병합은 늦은 쪽)
// v369 (2단계 ③ 원고 「추천대로」): 🌊 바다 방파제 — 바다 물고기 9종(home 'sea' · 별마다 두 종 짝 — 미끼가 같은 별 안에서만 기울어서 감성돔 짝으로 농어) ·
//   자리 셋(방파제 안쪽·테트라포드·먼 바다) · 강 도감 6종이면 열림 · 🦐 크릴(감성돔·볼락 — 바다가 열린 뒤에 팖) · 루어는 바다에서 농어·조피볼락 ·
//   🏅 감성돔 40 cm 「4짜」 · 바다 날씨 줄(비·바람은 안전 한 줄) · 열릴 때 안전 한 줄(SEA_SAFE)
// v378 (난이도 기본안 「추천대로」 — 아버님 「문제가 너무 쉽다 · 물고기가 클수록 어렵게」): 물고기가 문 뒤(③ 바늘 · ④ 사투 · ⑤ 뜰채) 문제는
//   물고기 별로 단계(levelOf — ★1·2 지금 그대로 · ★3 2단계 · ★4·5 3단계) · 과목마다 꼴은 lakelevel.js · 틀려도 안 놓침·💰는 그대로 · 단계별 낸·맞힌 칸 FISH_LV_Q
// v386 (진우 제안 「배를 타고 나가면 더 다양한 물고기」 → 기본안 「추천대로」 · 원고·시안 「이대로」): 🚤 배 낚시 — 넷째 물가 · 바다 도감 BOAT_NEED종이면 열림 ·
//   새 11종(home 'boat' · 별마다 🐙 문어 무리 하나 + 물고기 — soft 'octo' 문어는 다리까지 길이 · 'squid' 오징어 무리는 몸통 길이) · 포인트 셋(모래 바닥 · 물속 바위 · 깊은 바다 —
//   열리는 수·별 몫은 다른 물가와 같다) · 🦑 에기(배가 열린 뒤 · 문어 무리 같은 별 안 ×2) · 루어는 갈치·넙치·방어·부시리에도 · 🌬️ 바람 부는 날은 배가 쉼(boatRest — 화면이 바다로) ·
//   그날 배에서 낚은 마리 daily fishBoat
// v387 (낚시터 문제 손보기 기본안 「추천대로」): 🔁 틀린 배운 수학 칸 다시 풀기 — 다음 물고기의 첫 수학 차례에 같은 칸 한 번(redoQueue) · 또 틀리면
//   다음 낚시 날 처음에 한 번(redoPlan — 하루 기록 fishRedoKeys로) · 그래도 틀리면 멈춤(📊 「거듭 틀린 칸」) · 🎚️ 과목 단계(subjectSteps — 그날 처음 열 때 과목마다
//   −2~+2 · 지금 단계로 STEP_NEED문제 넘게 쌓이면 STEP_UP 넘게 맞힘 → +1 · STEP_DOWN 아래 → −1 · 문제 단계 = 물고기 단계 + 과목 단계(stepLevel · 1~3 안))
//   Codex 190차 「추천대로」: 안 푼 다음 날 몫은 7일 안에서 이어 감 · 틀린 칸의 단계·문제 글 지문(fishRedoWait)으로 다시 열어도 같은 단계·다른 문제 ·
//   다음 날 몫 상한은 하루에 · 다음 날 몫 카드 머리 「지난번」 · 자정을 넘긴 창 처리는 lakeview(stepLines)
// v416 (2026-11-11 아버님 「낚시터 영어에 한 단계 어려운 꼴」 → 「추천대로」): 🔶 영어만 맨 위 단계 4(lvTop — 🎬 대사 빈칸 · lakelevel.js) · 단계별 칸 FISH_LV_Q[4]
// v477 (2026-12-22 품질 점검 ④ 기본안 「추천대로」 — 옛 표는 한 마리에 문제 5~11개): 한 마리 문제 3~5개 —
//   ① 던지기 문제는 그대로(맞히면 먼 자리 + 밑밥까지 chumOf) · ② 밑밥 문제 없앰 · ③ 바늘 걸기 문제 대신 챔질 손맛(hookDeep — HOOK_FAST_MS 안이면 깊이) ·
//   ④⑤ STARS 새 표 · 자리 열리는 수 3·8 · 🥅 뜰채 수학은 써서 NET_TRIES번 틀리면 풀이를 보고 다가감(netFree — 🤷는 안 셈) ·
//   🎯 오늘의 대물(bigTargetOf — 날짜·그날 앞 도감으로 ★3 위 한 종 · 못 낚은 종 먼저 · ×2 · 낚으면 BIG_COINS 하루 한 번, 하루 40과 따로 · bigDay) ·
//   📤 한 마리에 문제 · ⚡ 빠른 챔질 · 🎯 · 🥅 넘김
// ★ 이 파일은 아무것도 import하지 않는다 — 시험이 DOM·IndexedDB 없이 부른다 · 난수는 rng() 인자로

/** 하루 낚시 시간(분) · 손을 이만큼(ms) 안 대면 시간을 안 셈(⏳ 과목 시계와 같은 셈) */
export const FISH_DAY_MIN = 20;
export const FISH_IDLE_MS = 120000;
/**
 * 별마다 사투 표시점 수 · 뜰채 걸음 수 — v477(품질 점검 ④ 「추천대로」): 한 마리 문제를 5~11개에서 3~5개로
 * (옛 표 ★1 1·1 · ★2 2·1 · ★3 2·2 · ★4 3·2 · ★5 4·3 — 큰 물고기가 조금 더 버티는 맛은 남김)
 */
export const STARS = {
  1: { fight: 1, net: 1 },
  2: { fight: 1, net: 1 },
  3: { fight: 2, net: 1 },
  4: { fight: 2, net: 1 },
  5: { fight: 2, net: 2 },
};
/**
 * 저수지 물고기 16종 — key · 이름 · 별 · 길이 범위(cm, 전장) · 무게 계수 a(무게 g = a × cm³) · 같은 별 안에서 나오는 몫 · 외래종
 * 길이 끝은 FishBase 최대 길이 아래로(괄호 = 최대 · 보통): 참붕어(12.5·8) 납자루(13.1) 피라미(22.5·13) 블루길(41·19.1) 붕어(48·10) 떡붕어(35 SL)
 * 동자개(34.5) 끄리(44.4) 누치(67·33) 배스(97·40) 잉어(129·31) 강준치(102·47) 메기(130·37) 가물치(100) 쏘가리(37.4 · 소양호 조사 10.7~32.1) 뱀장어(150·40)
 */
const LAKE_LIST = [
  { key: 'chambung', ko: '참붕어', star: 1, min: 4, max: 11, a: 0.010, w: 3 },
  { key: 'napjaru', ko: '납자루', star: 1, min: 5, max: 12, a: 0.011, w: 2 },
  { key: 'pirami', ko: '피라미', star: 1, min: 8, max: 20, a: 0.009, w: 3 },
  { key: 'bluegill', ko: '블루길', star: 1, min: 8, max: 30, a: 0.025, w: 3, alien: true },
  { key: 'bungeo', ko: '붕어', star: 2, min: 10, max: 45, a: 0.0145, w: 5 },
  { key: 'ttokbung', ko: '떡붕어', star: 2, min: 15, max: 42, a: 0.017, w: 2, alien: true },
  { key: 'dongjagae', ko: '동자개', star: 2, min: 10, max: 30, a: 0.0073, w: 3 },
  { key: 'kkeuri', ko: '끄리', star: 3, min: 15, max: 40, a: 0.0082, w: 2 },
  { key: 'nuchi', ko: '누치', star: 3, min: 20, max: 60, a: 0.010, w: 2 },
  { key: 'bass', ko: '배스', star: 3, min: 20, max: 65, a: 0.014, w: 3, alien: true },
  { key: 'ingeo', ko: '잉어', star: 3, min: 30, max: 100, a: 0.017, w: 3 },
  { key: 'gangjun', ko: '강준치', star: 4, min: 30, max: 95, a: 0.0085, w: 2 },
  { key: 'megi', ko: '메기', star: 4, min: 30, max: 100, a: 0.009, w: 3 },
  { key: 'gamulchi', ko: '가물치', star: 4, min: 35, max: 90, a: 0.0095, w: 2 },
  { key: 'ssogari', ko: '쏘가리', star: 5, min: 15, max: 40, a: 0.012, w: 1 },
  { key: 'jangeo', ko: '뱀장어', star: 5, min: 40, max: 100, a: 0.0011, w: 1 },
];
/**
 * 🏞️ 강 물고기 8종 (v368 원고 — 공개 자료로 확인한 최대 길이 아래로) — 버들치(FishBase 17.2) · 참갈겨니(2005 신종 고유종) · 모래무지(150 mm SL) ·
 * 참마자(200~250 mm SL) · 꺽지(FishBase 18.0) · 동사리(FishBase 20.2) · 산천어(동해 북부 하천 상류 20~25 cm) · 어름치(천연기념물 제259호 · 📸 photo)
 */
const RIVER_LIST = [
  { key: 'beodeulchi', ko: '버들치', star: 1, min: 5, max: 15, a: 0.009, w: 3 },
  { key: 'chamgal', ko: '참갈겨니', star: 1, min: 6, max: 15, a: 0.009, w: 3 },
  { key: 'moraemuji', ko: '모래무지', star: 2, min: 7, max: 17, a: 0.008, w: 3 },
  { key: 'chammaja', ko: '참마자', star: 2, min: 10, max: 24, a: 0.008, w: 2 },
  { key: 'kkeokji', ko: '꺽지', star: 3, min: 7, max: 17, a: 0.016, w: 3 },
  { key: 'dongsari', ko: '동사리', star: 3, min: 7, max: 19, a: 0.011, w: 2 },
  { key: 'sancheoneo', ko: '산천어', star: 4, min: 15, max: 28, a: 0.010, w: 2 },
  { key: 'eoreumchi', ko: '어름치', star: 5, min: 15, max: 38, a: 0.009, w: 2, photo: true },
];
/**
 * 🌊 바다 물고기 9종 (v369 원고 「추천대로」 — 공개 자료로 확인한 최대 길이 아래로) — 문절망둑(FishBase 30) · 전갱이(50) · 고등어(64) · 노래미(30 SL) ·
 * 볼락(35.9) · 조피볼락(65) · 감성돔(50 SL · 40 cm 🏅 4짜) · 농어(102) · 참돔(100 SL)
 */
const SEA_LIST = [
  { key: 'munjeol', ko: '문절망둑', star: 1, min: 8, max: 25, a: 0.009, w: 3 },
  { key: 'jeongaeng', ko: '전갱이', star: 1, min: 10, max: 32, a: 0.011, w: 3 },
  { key: 'godeung', ko: '고등어', star: 2, min: 18, max: 45, a: 0.010, w: 3 },
  { key: 'noraemi', ko: '노래미', star: 2, min: 12, max: 28, a: 0.012, w: 2 },
  { key: 'bollak', ko: '볼락', star: 3, min: 10, max: 30, a: 0.017, w: 2 },
  { key: 'jopi', ko: '조피볼락', star: 3, min: 18, max: 55, a: 0.016, w: 2 },
  { key: 'gamseong', ko: '감성돔', star: 4, min: 20, max: 48, a: 0.020, w: 2 },
  { key: 'nongeo', ko: '농어', star: 4, min: 30, max: 85, a: 0.010, w: 2 },
  { key: 'chamdom', ko: '참돔', star: 5, min: 30, max: 90, a: 0.017, w: 1 },
];
/**
 * 🚤 배 낚시 11종 (v386 원고 「이대로」 — 확인한 최대 길이 아래로) — 주꾸미(SeaLifeBase 전체 20 · 100 g) · 말쥐치(FishBase 37.4) · 갑오징어(몸통 18 · 600 g) ·
 * 문치가자미(45 SL · 1.9 kg) · 창꼴뚜기(몸통 50 · 흔히 15~25) · 갈치(213) · 넙치(103 · 9.1 kg) · 참문어(O. sinensis 최대 약 3 kg — Codex 189차) · 방어(150 · 40 kg) ·
 * 대문어(300 · 동해 약 3 m · 50 kg 넘게) · 부시리(250 · 흔히 80)
 * soft = 문어 무리(물고기가 아님) — 'octo' 문어는 다리 끝까지 전체 길이 · 'squid' 오징어 무리는 몸통 길이(진짜 재는 법) · 무게는 다른 물고기처럼 a × cm³
 */
const BOAT_LIST = [
  { key: 'jukkumi', ko: '주꾸미', star: 1, min: 8, max: 20, a: 0.0125, w: 3, soft: 'octo' },
  { key: 'maljwi', ko: '말쥐치', star: 1, min: 12, max: 33, a: 0.0125, w: 3 },
  { key: 'gabojing', ko: '갑오징어', star: 2, min: 8, max: 18, a: 0.1, w: 3, soft: 'squid' },
  { key: 'munchi', ko: '문치가자미', star: 2, min: 15, max: 40, a: 0.011, w: 2 },
  { key: 'changkkol', ko: '창꼴뚜기', star: 3, min: 12, max: 40, a: 0.012, w: 2, soft: 'squid' },
  { key: 'galchi', ko: '갈치', star: 3, min: 50, max: 130, a: 0.00066, w: 2 },
  { key: 'neopchi', ko: '넙치', star: 3, min: 25, max: 90, a: 0.0085, w: 3 },
  { key: 'chammuneo', ko: '참문어', star: 4, min: 40, max: 104, a: 0.0026, w: 2, soft: 'octo' }, // 104 cm ≈ 2.9 kg — 우리나라 참문어(O. sinensis) 재기재 논문 최대 약 3 kg (Codex 189차)
  { key: 'bangeo', ko: '방어', star: 4, min: 40, max: 110, a: 0.012, w: 2 },
  { key: 'daemuneo', ko: '대문어', star: 5, min: 80, max: 300, a: 0.0018, w: 1, soft: 'octo' },
  { key: 'busiri', ko: '부시리', star: 5, min: 50, max: 150, a: 0.009, w: 1 },
];
/**
 * 🛳️ 섬 둘레 바다 6종 (v498 배 키우기 — 유람선을 만들면 열림) — 길이·무게식(W = a × L^b)은 FishBase 요약 쪽: 자리돔 17 cm · 용치놀래기 34 · 쏨뱅이 36.2 · 벵에돔 50 ·
 * 삼치 113(8.0 kg) · 돌돔 80(6.4 kg) — 끝 길이는 식으로 셈한 무게가 기록된 최대 무게를 넘지 않는 데까지 · 돌돔은 24 cm 이하를 못 잡게 되어 있어(수산자원관리법 시행령) 25 cm부터
 */
const ISLET_LIST = [
  { key: 'jaridom', ko: '자리돔', star: 1, min: 7, max: 16, a: 0.01622, b: 3.04, w: 3 },
  { key: 'yongchi', ko: '용치놀래기', star: 1, min: 10, max: 30, a: 0.01096, b: 3.11, w: 3 },
  { key: 'ssombaengi', ko: '쏨뱅이', star: 2, min: 10, max: 33, a: 0.01122, b: 3.11, w: 3 },
  { key: 'bengedom', ko: '벵에돔', star: 3, min: 18, max: 47, a: 0.01585, b: 3.12, w: 2 },
  { key: 'samchi', ko: '삼치', star: 4, min: 40, max: 105, a: 0.00347, b: 3.14, w: 2 },
  { key: 'doldom', ko: '돌돔', star: 5, min: 25, max: 66, a: 0.01995, b: 3.01, w: 1 },
];
/**
 * 🚢 먼 큰 바다 6종 (v498 — 컨테이너선을 만들면 열림) — FishBase: 날치 35 cm · 가다랑어 110(34.5 kg) · 만새기 210(40 kg) · 개복치 333(1,300 kg · 국내 55~271 cm) ·
 * 황새치 455(650 kg) · 태평양참다랑어 300(450 kg) — 끝 길이는 섬 둘레 바다와 같은 규칙
 */
const OCEAN_LIST = [
  { key: 'nalchi', ko: '날치', star: 1, min: 18, max: 34, a: 0.00646, b: 3.04, w: 3 },
  { key: 'gadarang', ko: '가다랑어', star: 2, min: 35, max: 95, a: 0.01072, b: 3.11, w: 3 },
  { key: 'mansaegi', ko: '만새기', star: 2, min: 50, max: 150, a: 0.01175, b: 2.88, w: 3 },
  { key: 'gaebokchi', ko: '개복치', star: 3, min: 60, max: 270, a: 0.03548, b: 3.06, w: 2 },
  { key: 'hwangsaechi', ko: '황새치', star: 4, min: 130, max: 400, a: 0.0038, b: 3.14, w: 2 },
  { key: 'chamdarang', ko: '참다랑어', star: 5, min: 80, max: 280, a: 0.01349, b: 3.03, w: 1 },
];
/** 낚시터 여섯 곳 (v368 강 · v369 바다 · v386 배 낚시 · v498 섬 둘레 바다·먼 큰 바다) */
export const PLACES = ['lake', 'river', 'sea', 'boat', 'islet', 'ocean'];
export const PLACE_KO = { lake: '저수지', river: '강', sea: '바다', boat: '배 낚시', islet: '섬 둘레 바다', ocean: '먼 큰 바다' };
export const PLACE_EMOJI = { lake: '🏞️', river: '🏞️', sea: '🌊', boat: '🚤', islet: '🛳️', ocean: '🚢' };
/** 모든 물고기 (도감 차례 = 저수지 16 → 강 8 → 바다 9 → 배 11 → 섬 둘레 6 → 먼 바다 6) · home = 사는 낚시터 */
export const SPECIES = [['lake', LAKE_LIST], ['river', RIVER_LIST], ['sea', SEA_LIST], ['boat', BOAT_LIST], ['islet', ISLET_LIST], ['ocean', OCEAN_LIST]].flatMap(([home, list]) => list.map((s) => ({ ...s, home })));
export const SPECIES_KEYS = SPECIES.map((s) => s.key);
/** 강에서도 가끔 나오는 저수지 물고기 넷 — 같은 별 안에서 몫 VISIT_W (도감 칸은 저수지 쪽) */
export const RIVER_VISITORS = ['kkeuri', 'nuchi', 'ssogari', 'gangjun'];
export const VISIT_W = 1;
/** 물가마다 들르는 다른 물가 물고기 (v498 — 섬 둘레엔 노래미·볼락 · 먼 바다엔 전갱이·고등어도) · 별 안에서 몫 VISIT_W */
const VISITORS = { river: RIVER_VISITORS, islet: ['noraemi', 'bollak'], ocean: ['jeongaeng', 'godeung'] };
/** 강이 열리는 저수지 도감 종 수 */
export const RIVER_NEED = 10;
/** 바다가 열리는 강 도감 종 수 (v369 — 기본안 「이대로」) */
export const SEA_NEED = 6;
/** 🚤 배 낚시가 열리는 바다 도감 종 수 (v386 — 기본안 「추천대로」) */
export const BOAT_NEED = 6;
const BY_KEY = Object.fromEntries(SPECIES.map((s) => [s.key, s]));
export function speciesOf(key) {
  return Object.prototype.hasOwnProperty.call(BY_KEY, key) ? BY_KEY[key] : null;
}
/** 🐙 문어 무리인가 (v386) — 'octo' 문어 · 'squid' 오징어 무리 · 물고기면 '' */
export function softOf(key) {
  const sp = speciesOf(key);
  return (sp && sp.soft) || '';
}
/** 길이 앞말 (v386) — 문어 「다리까지」 · 오징어 무리 「몸통」 · 물고기 '' */
export function lenLabel(key) {
  const s = softOf(key);
  return s === 'octo' ? '다리까지' : s === 'squid' ? '몸통' : '';
}
/** 결과 카드 크기 줄 (v386) — 물고기 「31.2cm · 412g」 · 문어 무리는 무게 먼저 「1.05kg · 다리까지 74.0cm」 */
export function sizeText(key, cm, g) {
  const c = `${(Math.round((Number(cm) || 0) * 10) / 10).toFixed(1)}cm`;
  const lb = lenLabel(key);
  return lb ? `${weightText(g)} · ${lb} ${c}` : `${c} · ${weightText(g)}`;
}
/** 이름 앞 그림 글자 (v386) — 🐙 문어 · 🦑 오징어 무리 · 🐟 물고기 */
export function kindEmoji(key) {
  const s = softOf(key);
  return s === 'octo' ? '🐙' : s === 'squid' ? '🦑' : '🐟';
}
/** 도감 칸 · 문어 무리 한 줄 (v386 원고) */
export const SOFT_NOTE = '🐙 물고기가 아니에요 — 조개·달팽이와 같은 연체동물 무리예요.';
/** 🐙 문어 셋의 사투 첫 표시점 카드 머리 · 🐙 떼어 낸 뒤 한 줄 (v386 원고) */
export const STICK_HEAD = '🐙 바위에 딱 붙었어요! 맞히면 떼어 내요';
export const STICK_OFF = '🐙 떼어 냈어요! 꾹 감아요';
/** 💨 문어 무리가 사투에서 오답 (v386 원고) — 「갑오징어가 조금 멀어졌어요」 */
export function inkLine(key) {
  const sp = speciesOf(key);
  const ko = sp ? sp.ko : '';
  return `💨 먹물 찍! ${ko}${josaOf(ko, '이', '가')} 조금 멀어졌어요`;
}
/** 🏅 붕어·떡붕어 한 자(30.3cm) = 월척 · 40cm = 4짜 */
export const WOLCHEOK = 30.3;
export const SAJJA = 40;

/**
 * 그날 자리 셋 — 거리(m) · 열리는 그날 정답 수 · 별마다 몫 · 밑밥 몫(v477부터 문제 수가 아니라 ① 던지기를 맞히면 들어가는 밑밥 — chumOf)
 * 처음엔 물가만 → 그날 맞힌 문제가 쌓이면 수초 밭 → 깊은 곳 (다음 날은 다시 물가부터) ·
 * v477: 한 마리 문제가 반쯤으로 줄어 열리는 수도 6·16 → 3·8(지금처럼 첫 물고기 뒤에 둘째 자리 · 두세 마리 뒤에 셋째 자리)
 */
export const SPOTS = [
  { key: 'shore', ko: '물가', m: 8, need: 0, chum: 1, w: { 1: 10, 2: 5, 3: 1, 4: 0, 5: 0 } },
  { key: 'weed', ko: '수초 밭', m: 14, need: 3, chum: 2, w: { 1: 4, 2: 6, 3: 4, 4: 1, 5: 0 } },
  { key: 'deep', ko: '깊은 곳', m: 20, need: 8, chum: 2, w: { 1: 2, 2: 4, 3: 5, 4: 3, 5: 1 } },
];
/** 🏞️ 강의 자리 셋 (v368) — 거리·열리는 정답 수·별 몫·밑밥 문제 수는 저수지 자리와 같다 */
export const RIVER_SPOTS = [
  { key: 'riffle', ko: '여울', m: 8, need: 0, chum: 1, w: { ...SPOTS[0].w } },
  { key: 'rock', ko: '바위 밑', m: 14, need: 3, chum: 2, w: { ...SPOTS[1].w } },
  { key: 'pool', ko: '깊은 소', m: 20, need: 8, chum: 2, w: { ...SPOTS[2].w } },
];
/** 🌊 바다의 자리 셋 (v369) — 거리·열리는 정답 수·별 몫·밑밥 문제 수는 저수지 자리와 같다 */
export const SEA_SPOTS = [
  { key: 'harbor', ko: '방파제 안쪽', m: 8, need: 0, chum: 1, w: { ...SPOTS[0].w } },
  { key: 'tetra', ko: '테트라포드', m: 14, need: 3, chum: 2, w: { ...SPOTS[1].w } },
  { key: 'offshore', ko: '먼 바다', m: 20, need: 8, chum: 2, w: { ...SPOTS[2].w } },
];
/** 🚤 배 낚시의 포인트 셋 (v386) — 거리·열리는 정답 수·별 몫·밑밥 문제 수는 저수지 자리와 같다 */
export const BOAT_SPOTS = [
  { key: 'sandbed', ko: '모래 바닥', m: 8, need: 0, chum: 1, w: { ...SPOTS[0].w } },
  { key: 'reef', ko: '물속 바위', m: 14, need: 3, chum: 2, w: { ...SPOTS[1].w } },
  { key: 'abyss', ko: '깊은 바다', m: 20, need: 8, chum: 2, w: { ...SPOTS[2].w } },
];
/** 🛳️ 섬 둘레 바다 · 🚢 먼 큰 바다의 자리 셋 (v498) — 거리·열리는 정답 수·별 몫·밑밥은 저수지 자리와 같다 */
export const ISLET_SPOTS = [
  { key: 'cliff', ko: '갯바위 앞', m: 8, need: 0, chum: 1, w: { ...SPOTS[0].w } },
  { key: 'kelp', ko: '바닷말 숲', m: 14, need: 3, chum: 2, w: { ...SPOTS[1].w } },
  { key: 'lee', ko: '섬 뒤 깊은 곳', m: 20, need: 8, chum: 2, w: { ...SPOTS[2].w } },
];
export const OCEAN_SPOTS = [
  { key: 'wake', ko: '배 옆', m: 8, need: 0, chum: 1, w: { ...SPOTS[0].w } },
  { key: 'log', ko: '떠다니는 통나무', m: 14, need: 3, chum: 2, w: { ...SPOTS[1].w } },
  { key: 'blue', ko: '깊고 푸른 바다', m: 20, need: 8, chum: 2, w: { ...SPOTS[2].w } },
];
const SPOTS_OF = { lake: SPOTS, river: RIVER_SPOTS, sea: SEA_SPOTS, boat: BOAT_SPOTS, islet: ISLET_SPOTS, ocean: OCEAN_SPOTS };
/** 그 낚시터의 자리 셋 */
export function spotsOf(place) {
  return Object.prototype.hasOwnProperty.call(SPOTS_OF, place) ? SPOTS_OF[place] : SPOTS;
}
/** 자리가 어느 낚시터 것인가 */
export function placeOfSpot(spot) {
  const k = spot && spot.key;
  return PLACES.find((pl) => SPOTS_OF[pl].some((s) => s.key === k)) || 'lake';
}
/** 그날 맞힌 수로 열린 자리 수 (1~3) */
export function openSpots(okToday) {
  const n = nz(okToday);
  return SPOTS.filter((s) => n >= s.need).length;
}
/** ① 던지기 문제 결과 → 자리 (맞히면 열린 곳 중 가장 먼 곳 · 틀리면 가까운 자리) · place = 낚시터(v368) */
export function castSpot(correct, okToday, place = 'lake') {
  const list = spotsOf(place);
  return correct ? list[openSpots(okToday) - 1] : list[0];
}
/** ② 밑밥 (v477 — 문제 없이) — ① 던지기를 맞혔으면 그 자리 밑밥이 다 들어감(옛 「밑밥 문제를 다 맞힘」과 같은 몫) · 틀렸으면 0 */
export function chumOf(castOk, spot) {
  return castOk ? nz(spot && spot.chum) : 0;
}
/** ③ 챔질 손맛 (v477 — 바늘 걸기 문제 대신) — 찌가 쏙 들어간 뒤 이만큼(ms · 게임 시계) 안에 누르면 깊이 걸림 · 늦으면 얕게(사투 표시점 하나 더) */
export const HOOK_FAST_MS = 700;
export function hookDeep(delayMs) {
  const d = Number(delayMs);
  return Number.isFinite(d) && d >= 0 && d <= HOOK_FAST_MS;
}
export const HOOK_FAST = '⚡ 빠른 챔질! 바늘이 깊이 걸렸어요 — 꾹 감아요';
export const HOOK_SLOW = '🎣 살짝 걸렸어요 — 다음엔 찌가 쏙 들어가자마자 톡!';
/** ② 밑밥 c개일 때 별 몫의 배수 — ★1은 줄고 ★3 위로는 는다(c=2면 ★5 두 배) */
export function chumFactor(star, c) {
  return Math.max(0.3, 1 + (0.5 * nz(c) * (star - 2)) / 3);
}
/** 이 자리·밑밥에서 별마다 나올 몫 (합 1) */
export function starOdds(spot, chum) {
  const sp = PLACES.flatMap((pl) => SPOTS_OF[pl]).find((s) => s.key === (spot && spot.key)) || SPOTS[0];
  const raw = [1, 2, 3, 4, 5].map((s) => sp.w[s] * chumFactor(s, chum));
  const sum = raw.reduce((a, b) => a + b, 0) || 1;
  return Object.fromEntries(raw.map((v, i) => [i + 1, v / sum]));
}
/** 가중치로 하나 고르기 — items = [[값, 무게]] */
export function weighted(items, rng = Math.random) {
  const total = items.reduce((a, [, w]) => a + Math.max(0, w), 0);
  if (!(total > 0)) return items.length ? items[0][0] : null;
  let r = rng() * total;
  for (const [v, w] of items) { r -= Math.max(0, w); if (r < 0) return v; }
  return items[items.length - 1][0];
}
/** 길이 (cm, 소수 한 자리) — 보통은 작은 쪽으로 쏠리고, 연달아 맞힌 수(streak · 10까지)만큼 큰 쪽으로 */
export function lengthOf(sp, streak, rng = Math.random) {
  const k = 1 + 0.15 * Math.min(10, nz(streak));
  const q = Math.pow(rng(), 1.6 / k);
  return Math.round((sp.min + (sp.max - sp.min) * q) * 10) / 10;
}
/** 무게 (g, 정수) — 길이로 어림 · b = 길이의 거듭제곱(없으면 3 · v498 새 종은 FishBase 식 그대로) */
export function weightOf(sp, cm) {
  return Math.max(1, Math.round(sp.a * Math.pow(Math.max(0, Number(cm) || 0), sp.b || 3)));
}
/** 🏅 붙는 이름 — 붕어·떡붕어(월척·4짜) · 🌊 감성돔은 40 cm 「4짜」만 (v369) */
export function badgesOf(key, cm) {
  if (key === 'gamseong') return cm >= SAJJA ? ['sajja'] : [];
  if (key !== 'bungeo' && key !== 'ttokbung') return [];
  if (cm >= SAJJA) return ['sajja'];
  if (cm >= WOLCHEOK) return ['wolcheok'];
  return [];
}
export const BADGE_KO = { wolcheok: '🏅 월척', sajja: '🏅 4짜' };
/** 그 낚시터·별에서 나오는 물고기와 몫 [[종, 몫]] — 저수지·바다·배는 그곳 물고기만 · 강은 강 물고기 + 저수지의 강 물고기 넷(몫 VISIT_W) · 섬 둘레·먼 바다도 들르는 종 둘(v498) */
export function poolAt(place, star) {
  const home = PLACES.includes(place) ? place : 'lake';
  const out = SPECIES.filter((x) => x.home === home && x.star === star).map((x) => [x, x.w]);
  for (const k of VISITORS[home] || []) { const v = BY_KEY[k]; if (v.star === star) out.push([v, VISIT_W]); }
  return out;
}
/**
 * ③ 입질 때 물고기 정하기 → { key, star, cm, g, badges, place } · tilt = { 종: 배 } 같은 별 안에서만 기울임(🌦️ 날씨 · 🎒 미끼 — mixTilt로 곱해 최대 ×3)
 * 별을 먼저 뽑으므로 별 몫·별 하나에 💰1·하루 40은 그대로 — 다만 흐린 날 깊은 곳에서 붕어가 늘면 🏅 월척 +5는 조금 잦아질 수 있다(Codex 171차 · 그대로 둠)
 * 낚시터는 자리로 안다(placeOfSpot — 강 자리면 강 물고기)
 */
export function rollFish(spot, chum, streak, rng = Math.random, tilt = null, wantStar = 0) {
  const place = placeOfSpot(spot);
  const odds = starOdds(spot, chum);
  // wantStar = 헤드리스 시험용 별 (`?nosw=1&star=5` — v378 · 보통은 0이라 별 몫대로)
  const star = [1, 2, 3, 4, 5].includes(wantStar) ? wantStar : weighted([1, 2, 3, 4, 5].map((s) => [s, odds[s]]), rng);
  const tw = (x) => (tilt && Object.prototype.hasOwnProperty.call(tilt, x.key) && Number(tilt[x.key]) > 0 ? Number(tilt[x.key]) : 1);
  const sp = weighted(poolAt(place, star).map(([x, w]) => [x, w * tw(x)]), rng);
  const cm = lengthOf(sp, streak, rng);
  return { key: sp.key, star: sp.star, cm, g: weightOf(sp, cm), badges: badgesOf(sp.key, cm), place };
}
// 🚢 배 키우기 (v498 · 2027-01-02 설계안 「추천대로 해」) — 조선소에서 열 문제를 풀 때마다 공사 하나(부품 하나)가 끝나고, 부품이 다 모이면 다음 배가 된다 ·
//   저장은 fishing.ship = { q 지금까지 넘어간 문제 수(줄지 않음), days { 날: 그날 끝낸 공사 수 } } 둘뿐 — 배·부품·이어 할 자리는 모두 q로 셈한다(두 기기를 합쳐도 큰 쪽)
/** 공사 하나의 문제 수 · 하루에 끝낼 수 있는 공사 수 */
export const WORK_Q = 10;
export const WORK_DAY = 2;
/** 배 차례 — works = 이 배가 되기까지 공사 수(앞 배에서부터) · place = 그 배로 가는 바다 */
export const SHIPS = [
  { key: 'skiff', ko: '낚싯배', emoji: '🚤', works: 0, place: 'boat' },
  { key: 'tour', ko: '유람선', emoji: '🛳️', works: 3, place: 'islet' },
  { key: 'cargo', ko: '컨테이너선', emoji: '🚢', works: 4, place: 'ocean' },
];
/** 저장해 두는 문제 수의 끝 — 뒤 판이 배를 더해도(크루즈선·우주 항공모함) 이 판이 그 수를 깎지 않게 넉넉히 */
const SHIP_Q_MAX = 1000;
const SHIP_WORKS = SHIPS.reduce((a, s) => a + s.works, 0);
/** 고쳐 읽은 배 장부 (순수) — { q, days } */
export function shipOf(raw) {
  const s = isObj(raw) && isObj(raw.ship) ? raw.ship : {};
  const src = isObj(s.days) ? s.days : {};
  const days = {};
  for (const k of Object.keys(src).filter((d) => isDay(d) && nz(src[d])).sort().slice(-PAID_DAYS)) days[k] = Math.min(99, nz(src[k]));
  return { q: Math.min(SHIP_Q_MAX, nz(s.q)), days };
}
/** 병합 (순수) — 문제 수·날마다 공사 수 모두 큰 쪽 (옛 백업이 배를 되돌리거나 그날 공사를 더 열지 않게) */
function mergeShip(a, b) {
  const x = shipOf({ ship: a });
  const y = shipOf({ ship: b });
  const days = { ...x.days };
  for (const k of Object.keys(y.days)) days[k] = Math.max(nz(days[k]), y.days[k]);
  return shipOf({ ship: { q: Math.max(x.q, y.q), days } });
}
const shipPart = (s) => (s.q || Object.keys(s.days).length ? { ship: s } : {});
/**
 * 문제 수 → 지금 배 (순수) — { level 지금 배 번호, work 지금 공사 번호(0부터 · 모두 통틀어), at 그 공사에서 넘어간 문제 수, next 만드는 배 번호(-1 = 다 만듦), part 그 배의 몇째 부품(0부터) }
 */
export function shipAt(q) {
  const work = Math.min(SHIP_WORKS, Math.floor(nz(q) / WORK_Q));
  let level = 0;
  let base = 0;
  while (level + 1 < SHIPS.length && work >= base + SHIPS[level + 1].works) { level += 1; base += SHIPS[level].works; }
  const top = level >= SHIPS.length - 1;
  return { level, work, at: top ? 0 : nz(q) % WORK_Q, next: top ? -1 : level + 1, part: top ? 0 : work - base };
}
/** 그 물가에 가는 배 번호 (배로 안 가는 물가는 -1) */
export function shipForPlace(place) {
  return SHIPS.findIndex((s) => s.place === place);
}
/** 배를 타고 나가는 물가인가 (⚓ 출항 장면) */
export const isShipPlace = (place) => shipForPlace(place) >= 0;
/** 오늘 공사를 할 수 있나 (순수) → 'ok' · 'locked' 배 낚시가 아직 안 열림 · 'top' 다 만듦 · 'day' 오늘 공사를 다 함(하다 만 공사는 이어 할 수 있다) */
export function workState(raw, day) {
  if (!boatOpen(raw)) return 'locked';
  const s = shipOf(raw);
  const cur = shipAt(s.q);
  if (cur.next < 0) return 'top';
  return cur.at === 0 && nz(s.days[day]) >= WORK_DAY ? 'day' : 'ok';
}
/**
 * 🔨 문제 하나를 넘어감 (프로필 규칙 — houseDo 안에서 저장된 프로필로) — from = 화면이 본 문제 수(다른 창이 먼저 넘겼으면 'changed' — 한 문제로 두 칸이 안 가게)
 * → { ok, q, done? 공사 하나가 끝남, launched? 새 배 번호 } · why: 'changed' · workState의 'locked'·'top'·'day'
 */
export function workRule(p, from, now) {
  const lk = lakeOf(p.fishing);
  const s = shipOf(lk);
  if (nz(from) !== s.q) return { ok: false, why: 'changed', q: s.q };
  const today = dayKeyOf(now);
  const st = workState(lk, today);
  if (st !== 'ok') return { ok: false, why: st, q: s.q };
  const was = shipAt(s.q);
  const next = { q: s.q + 1, days: { ...s.days } };
  const now1 = shipAt(next.q);
  const done = now1.work > was.work;
  if (done) next.days[today] = nz(next.days[today]) + 1;
  lk.ship = shipOf({ ship: next });
  p.fishing = lk;
  return { ok: true, q: lk.ship.q, ...(done ? { done: true } : {}), ...(now1.level > was.level ? { launched: now1.level } : {}) };
}
/** 그날 앞까지의 배 번호 (🎯 오늘의 대물 — 그날 새 배가 나와도 그날 대물이 안 바뀌게) */
function levelBefore(lk, day) {
  const s = shipOf(lk);
  const late = Object.keys(s.days).filter((k) => k >= day).reduce((a, k) => a + s.days[k], 0);
  return shipAt(Math.max(0, Math.min(SHIP_WORKS, Math.floor(s.q / WORK_Q)) - late) * WORK_Q).level;
}
// 🟢 지가르데 셀 (v371 · 2026-10-30 아버님 「낚시하다가도 셀을 낚게 — 2% 정도」 → 기본안 「추천대로」) —
//   입질마다 CELL_ODDS로 물고기 대신 셀이 걸린다 · 사투·뜰채 문제는 ★3 물고기와 같다 · 📖 도감·💰·그날 낚은 마리에는 안 든다 ·
//   걸려도 되는지(오늘 낚시 셀을 아직 안 찾았나 · 큐브가 덜 찼나)는 화면이 zygarde.zygCanFish로 묻는다 — 이 파일은 지가르데 장부를 모른다
/** 입질마다 셀이 걸릴 확률 */
export const CELL_ODDS = 0.02;
const CELL_STAR = 3;
const CELL_CM = 40; // 걸린 셀을 그릴 크기 몫(물고기 길이처럼 — 그림만)
/** 이 입질이 셀인가 (순수 — 확률만 · odds는 시험용으로 바꿀 수 있다 · 0~1 밖은 끝으로) */
export function cellRoll(rng = Math.random, odds = CELL_ODDS) {
  const p = Number.isFinite(Number(odds)) ? Math.max(0, Math.min(1, Number(odds))) : CELL_ODDS;
  return Number(rng()) < p;
}
/** 셀이 걸린 「물고기」 — rollFish와 같은 꼴(사투·그림이 그대로 쓴다) · cell: true · 낚시터는 자리로 */
export function cellFish(spot) {
  return { key: 'zygcell', star: CELL_STAR, cm: CELL_CM, g: 0, badges: [], place: placeOfSpot(spot), cell: true };
}
// 🧸 낚시터 친구 (v482 — 비공개 저장소 사진 · lakefriend.js) — 셀처럼 물고기 대신 걸린다 · 하루 한 번
/** 입질마다 친구가 올 확률 · 한 번도 못 만난 친구가 있으면 더 자주 */
export const FRIEND_ODDS = 0.06;
export const FIRST_ODDS = 0.25;
const PAL_ID = /^[a-z0-9]{1,20}$/;
const PAL_MAX = 40;
/** 만난 친구 장부 고쳐 읽기 (순수) — { id: { n, d, l } } */
export function palsOf(raw) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const k of Object.keys(raw).filter((x) => PAL_ID.test(x)).sort().slice(0, PAL_MAX)) {
    const e = raw[k];
    if (!isObj(e) || !isDay(e.d) || !isDay(e.l)) continue;
    out[k] = { n: Math.max(1, Math.min(99999, nz(e.n))), d: e.d < e.l ? e.d : e.l, l: e.d < e.l ? e.l : e.d };
  }
  return out;
}
/** 병합 (순수) — 만난 수는 큰 쪽 · 처음 날은 이른 쪽 · 마지막 날은 늦은 쪽(그날 또 만나지 않게) */
export function mergePals(a, b) {
  const x = palsOf(a);
  const y = palsOf(b);
  for (const k of Object.keys(y)) x[k] = hasOwn(x, k) ? { n: Math.max(x[k].n, y[k].n), d: x[k].d < y[k].d ? x[k].d : y[k].d, l: x[k].l > y[k].l ? x[k].l : y[k].l } : y[k];
  return palsOf(x);
}
/** 오늘 이미 친구를 만났나 (순수 — 시계가 뒤로 갔어도 또 오지 않게 「오늘이거나 뒤」) */
export function friendMet(raw, day) {
  return Object.values(palsOf(raw && raw.pals)).some((e) => e.l >= day);
}
/** 이 입질에 올 친구 id ('' = 안 옴 · 순수) — ids = 사진까지 받은 친구들 · 못 만난 친구 먼저, 다 만났으면 오래 안 만난 친구부터 */
export function friendRoll(raw, ids, day, rng = Math.random, odds) {
  const list = (Array.isArray(ids) ? ids : []).filter((x) => typeof x === 'string' && PAL_ID.test(x));
  if (!list.length || !isDay(day) || friendMet(raw, day)) return '';
  const pals = palsOf(raw && raw.pals);
  const fresh = list.filter((x) => !hasOwn(pals, x));
  if (!cellRoll(rng, odds === undefined ? (fresh.length ? FIRST_ODDS : FRIEND_ODDS) : odds)) return '';
  if (fresh.length) return fresh[Math.min(fresh.length - 1, Math.floor(rng() * fresh.length))];
  return list.slice().sort((a, b) => (pals[a].l < pals[b].l ? -1 : pals[a].l > pals[b].l ? 1 : 0))[0];
}
/** 친구가 걸린 「물고기」 — 셀과 같은 꼴 · friend = 친구 id */
export function friendFish(spot, id) {
  return { key: 'friend', star: CELL_STAR, cm: 60, g: 0, badges: [], place: placeOfSpot(spot), friend: id };
}
/** 🧸 친구를 만남 (프로필 규칙 — 저장된 프로필로 · 하루 한 번) → { ok, first, n } · why 'day' 오늘 이미 · 'bad' */
export function friendRule(p, id, now) {
  if (typeof id !== 'string' || !PAL_ID.test(id)) return { ok: false, why: 'bad' };
  const today = dayKeyOf(now);
  const lk = lakeOf(p.fishing);
  if (friendMet(lk, today)) return { ok: false, why: 'day' };
  const pals = palsOf(lk.pals);
  const e = hasOwn(pals, id) ? pals[id] : null;
  pals[id] = { n: (e ? e.n : 0) + 1, d: e ? e.d : today, l: today };
  lk.pals = palsOf(pals);
  p.fishing = lk;
  return { ok: true, first: !e, n: pals[id].n };
}
// 🔮 신비한 생물 (v484 · 2026-12-25 시안 「추천대로」) — 물가마다 하나 · 그날 MYTH_NEED문제를 맞힌 뒤 가끔 · 하루 한 마리 · 문제는 ★5 물고기와 같다(5문제) ·
//   틀려도 안 도망감 · 낚지 않고 사진만 찍고 놓아준다(greet = 줄을 안 걸고 스스로 다가와 인사) · 💰 MYTH_COINS는 하루 40과 따로 · 물고기 도감·그날 마리에는 안 든다
//   real = 진짜 살았던 생물(m 몸길이) · 아니면 전설(크기를 적지 않는다) — 이름 옆에 늘 갈래를 붙여 헷갈리지 않게
//   근거: 네시 2019 오타고대 호숫물 DNA · 스피노사우루스 시카고대(약 50피트 가까이) · 신지께 경향신문 2011-02-17 · 메갈로돈 2025 드폴대(최대 24.3m 추정)
export const MYTH_NEED = 10;
export const MYTH_ODDS = 0.08;
export const MYTH_FIRST = 0.25;
export const MYTH_COINS = 10;
export const MYTHS = [
  { id: 'nessie', ko: '네시', place: 'lake', real: false, m: 0, big: '스코틀랜드 네스호의 전설', hint: '저수지 깊은 곳에…', say: '스코틀랜드의 깊은 호수에 산다고 전해지는 목이 긴 괴물이에요. 2019년에 과학자들이 호숫물 속 DNA를 조사했더니 공룡 시대 파충류의 흔적은 없고, 뱀장어 DNA가 아주 많았대요.' },
  { id: 'spino', ko: '스피노사우루스', place: 'river', real: true, m: 14, big: '몸길이 약 14m', hint: '강 어딘가에…', say: '등에 커다란 돛이 있는 진짜 공룡이에요. 긴 주둥이와 뾰족한 이빨로 물고기를 잡아먹었어요. 헤엄을 얼마나 잘 쳤는지는 과학자마다 생각이 달라요.' },
  { id: 'sinji', ko: '신지께', place: 'sea', real: false, m: 0, greet: true, big: '거문도의 전설', hint: '바다 어딘가에…', say: '남해 거문도에 전해 오는 인어예요. 거센 물결이 일 것 같은 날이면 돌을 던지거나 휘파람을 불어 어부들이 바다에 나가지 못하게 알려 줬대요. 섬사람들을 지켜 준 고마운 인어예요.' },
  { id: 'megal', ko: '메갈로돈', place: 'boat', real: true, m: 15, big: '몸길이 약 15m · 최대 24m로 짐작', hint: '먼 바다 깊은 곳에…', say: '아주 먼 옛날 바다에 살았던 거대한 상어예요. 2025년 연구에서는 생각보다 날씬하고, 가장 큰 것은 24m쯤이었을 거라고 봤어요. 몸 전체 화석이 없어서 진짜 크기는 아직 연구하고 있어요.' },
];
export const MYTH_KIND = { real: '진짜 살았던 생물', myth: '전설' };
/** id로 찾기 (없으면 null) */
export function mythById(id) {
  return MYTHS.find((m) => m.id === id) || null;
}
/** 만난 장부 고쳐 읽기 (순수) — 🧸 친구와 같은 꼴 { id: { n, d 처음, l 마지막 } } · 모르는 id도 맡아 둔다(뒤 판이 더한 생물) */
export const mythsOf = palsOf;
export const mergeMyths = mergePals;
/** 오늘 이미 만났나 (순수 — 시계가 뒤로 갔어도 「오늘이거나 뒤」면 안 옴) */
export function mythMet(raw, day) {
  return Object.values(mythsOf(raw && raw.myths)).some((e) => e.l >= day);
}
/** 이번에 던진 자리에 올 생물 id ('' = 안 옴 · 순수) — ok = 그날 맞힌 문제 수 · 그 물가의 생물을 아직 못 만났으면 더 자주 · odds는 시험용 */
export function mythRoll(raw, place, day, ok, rng = Math.random, odds) {
  const m = MYTHS.find((x) => x.place === place);
  if (!m || !isDay(day) || nz(ok) < MYTH_NEED || mythMet(raw, day)) return '';
  const p = odds === undefined ? (hasOwn(mythsOf(raw && raw.myths), m.id) ? MYTH_ODDS : MYTH_FIRST) : odds;
  return cellRoll(rng, p) ? m.id : '';
}
/** 걸린 「물고기」 — 셀·친구와 같은 꼴 · myth = id · 문제 단계·수는 ★5 */
export function mythFish(spot, id) {
  const m = mythById(id);
  return { key: 'myth', star: 5, cm: 100, g: 0, badges: [], place: placeOfSpot(spot), myth: id, greet: !!(m && m.greet) };
}
/** 🔮 만남 (프로필 규칙 — 저장된 프로필로 · 하루 한 마리) → { ok, first, coins } · why 'day' 오늘 이미 · 'bad' */
export function mythRule(p, id, now) {
  if (!mythById(id)) return { ok: false, why: 'bad' };
  const today = dayKeyOf(now);
  const lk = lakeOf(p.fishing);
  if (mythMet(lk, today)) return { ok: false, why: 'day' };
  const my = mythsOf(lk.myths);
  const e = hasOwn(my, id) ? my[id] : null;
  my[id] = { n: (e ? e.n : 0) + 1, d: e ? e.d : today, l: today };
  lk.myths = mythsOf(my);
  p.fishing = lk;
  p.coins = nz(p.coins) + MYTH_COINS;
  p.coinsEarned = nz(p.coinsEarned) + MYTH_COINS; // 문제를 풀어 번 코인
  return { ok: true, first: !e, coins: MYTH_COINS };
}
/** 🔮 신비 도감 줄 — 열린 물가의 생물만 { …MYTHS 한 줄, met, d 처음 만난 날 } */
export function mythRows(raw) {
  const my = mythsOf(raw && raw.myths);
  return MYTHS.filter((m) => hasOwn(my, m.id) || placeOpen(raw, m.place)).map((m) => ({ ...m, met: hasOwn(my, m.id), d: hasOwn(my, m.id) ? my[m.id].d : '' }));
}
/** 아이 화면 글 — 다가오는 차례(omen 물빛 · pass 그림자 · hook 걸림 · net 물 위로 · ok/no 답한 뒤) */
export const MYTH_SAY = {
  line: { omen: '🔮 물빛이 이상해요…', pass: '엄청나게 큰 그림자가 지나가요!', early: '아직이에요 — 찌가 쏙 들어갈 때 눌러요', miss: '아직 가까이 있어요 — 찌를 잘 봐요', hook: '🔮 무언가 엄청난 게 걸렸어요! 꾹 감아요', ok: '💪 확 끌어왔어요!', no: '조금 멀어졌어요 — 다시 감아요', net: '🔮 거의 다 왔어요! 문제를 맞히면 물 위로 올라와요', fightHead: '🔮 힘껏 당기기', netHead: '🔮 물 위로 부르기' },
  greet: { omen: '🔮 어? 어디선가 휘파람 소리가 들려요…', pass: '물속에 누가 있어요!', early: '아직이에요 — 작은 돌이 퐁당 떨어질 때 눌러요', miss: '아직 가까이 있어요 — 돌이 또 날아올 거예요', hook: '👋 손을 봤나 봐요! 천천히 다가와요', ok: '🎵 휘파람 소리가 가까워져요!', no: '잠깐 멈췄어요 — 다시 불러 봐요', net: '🔮 바로 앞까지 왔어요! 문제를 맞히면 물 위로 올라와요', fightHead: '🎵 휘파람에 답하기', netHead: '👋 물 위로 부르기' },
};
/**
 * 셀을 큐브에 넣은 결과 → 'ok' · 'gone'(다른 창이 오늘 낚시 셀을 먼저 받았거나 큐브가 다 참 — 물속으로) ·
 * 'retry'(저장 실패·모르는 까닭 — 뜰채에 둔 채 🔁 · 모르는 까닭으로 셀을 놓아주지 않게, Codex 175차)
 */
export function cellFate(r) {
  if (r && r.ok === true) return 'ok';
  return r && (r.why === 'day' || r.why === 'full') ? 'gone' : 'retry';
}
/** 무게 글 — 1kg 아래는 g, 넘으면 kg 소수 둘 */
export function weightText(g) {
  const n = nz(g);
  return n < 1000 ? `${n}g` : `${(n / 1000).toFixed(2)}kg`;
}

// ───────────── 사투 (레퍼런스 ⑶ 장력·거리 — 끊김 대신 드랙) ─────────────

/** 사투 숫자 — 별마다 감는 빠르기(m/s) · 감을 때 장력 오름(/s) · 「!!」 사이(s) · 「!!」 길이(s) */
export const FIGHT = {
  netM: 3, // 이만큼 가까워지면 ⑤ 뜰채
  slack: 55, // 놓으면 장력이 내려가는 빠르기(/s)
  drift: 0.6, // 놓으면 멀어지는 빠르기(m/s) · 「!!」면 surgeDrift
  surgeDrift: 2.6,
  surgeK: 3, // 「!!」 때 감으면 장력이 이만큼 배로
  surgeReel: 0.3, // 「!!」 때 감으면 감는 빠르기가 이만큼 배로
  dragAt: 100, // 장력이 여기에 닿으면 드랙이 풀림
  dragTo: 68,
  dragBack: 2, // 드랙이 풀리면 멀어지는 거리(m)
  slipS: 1, // 드랙이 풀리면 이만큼(초) 안 감긴다 — 「!!」 때 손을 떼는 편이 빠르게
  tire: 0.12, // 드랙이 한 번 풀릴 때마다 「!!」 힘·끌려가는 거리·안 감기는 때가 이만큼씩 준다
  tireMin: 0.25, // …여기까지만
  maxOver: 6, // 처음 거리보다 이만큼 넘게는 안 멀어짐(놓치지 않음)
  deepK: 0.8, // 바늘이 깊이 걸리면 장력이 이만큼 배로 덜 오름
  pullK: 0.5, // 사투 정답이면 표시점 사이의 이만큼을 확 끌어옴(나머지 반은 손으로 감기)
  wrongBack: 1.5, // 사투 오답이면 멀어지는 거리(m)
  byStar: {
    1: { reel: 4.0, rise: 26, gap: [2.4, 4.2], len: [0.5, 0.9] },
    2: { reel: 3.6, rise: 30, gap: [2.0, 3.6], len: [0.6, 1.0] },
    3: { reel: 3.2, rise: 34, gap: [1.6, 3.0], len: [0.6, 1.1] },
    4: { reel: 2.8, rise: 38, gap: [1.3, 2.5], len: [0.7, 1.2] },
    5: { reel: 2.6, rise: 42, gap: [1.0, 2.2], len: [0.7, 1.3] },
  },
};
const span = ([a, b], rng) => a + (b - a) * rng();

/** 사투 시작 상태 — fish = rollFish 결과 · m = 자리 거리 · deep = 바늘이 깊이 걸렸나 */
export function fightStart(fish, m, deep, rng = Math.random) {
  const n = STARS[fish.star].fight + (deep ? 0 : 1);
  const start = Math.max(FIGHT.netM + 2, Number(m) || 8);
  const marks = [];
  for (let i = 1; i <= n; i++) marks.push(FIGHT.netM + (start - FIGHT.netM) * (1 - i / (n + 1)));
  const c = FIGHT.byStar[fish.star];
  return { star: fish.star, deep: !!deep, start, dist: start, ten: 10, marks, next: 0, surge: 0, nextSurge: span(c.gap, rng), t: 0, drags: 0, slip: 0 };
}
/**
 * 사투 한 걸음 (순수 · 상태를 바꿔 돌려준다) — dt초 · hold = 감기 단추를 누르고 있나
 * → { s, ev } · ev: null | 'mark'(표시점 → 문제) | 'drag'(드랙이 풀림) | 'net'(뜰채로)
 */
export function fightStep(s0, dt, hold, rng = Math.random) {
  const s = { ...s0, marks: s0.marks };
  const c = FIGHT.byStar[s.star];
  const d = Math.max(0, Math.min(0.1, Number(dt) || 0));
  s.t += d;
  // 「!!」 — 물고기가 확 당기는 때
  if (s.surge > 0) { s.surge -= d; if (s.surge <= 0) { s.surge = 0; s.nextSurge = span(c.gap, rng); } } else {
    s.nextSurge -= d;
    if (s.nextSurge <= 0) s.surge = span(c.len, rng);
  }
  const surging = s.surge > 0;
  // 드랙이 풀릴 때마다 물고기가 지친다 — 「!!」가 약해지고 끌려가는 거리도 준다(꾹 누르기만 해도 언젠가는 끝나게)
  const tired = Math.max(FIGHT.tireMin, 1 - FIGHT.tire * s.drags);
  const rise = c.rise * (s.deep ? FIGHT.deepK : 1) * (surging ? 1 + (FIGHT.surgeK - 1) * tired : 1);
  if (s.slip > 0) {
    // 드랙이 풀리는 동안은 눌러도 안 감긴다 — 물고기가 줄을 끌고 간다
    s.slip = Math.max(0, s.slip - d);
    s.dist += FIGHT.surgeDrift * tired * d;
    s.ten -= FIGHT.slack * d;
  } else if (hold) {
    s.dist -= c.reel * (surging ? FIGHT.surgeReel : 1) * d;
    s.ten += rise * d;
  } else {
    s.dist += (surging ? FIGHT.surgeDrift : FIGHT.drift) * d;
    s.ten -= FIGHT.slack * d;
  }
  s.ten = Math.max(0, s.ten);
  s.dist = Math.min(s.start + FIGHT.maxOver, s.dist);
  let ev = null;
  if (s.ten >= FIGHT.dragAt) {
    s.ten = FIGHT.dragTo;
    s.dist = Math.min(s.start + FIGHT.maxOver, s.dist + FIGHT.dragBack * tired);
    s.slip = FIGHT.slipS * tired;
    s.drags += 1;
    ev = 'drag';
  }
  // 표시점이 남았으면 그 아래로는 안 감김(문제부터) · 다 지났으면 뜰채 거리에서 끝
  if (s.next < s.marks.length) {
    if (s.dist <= s.marks[s.next]) { s.dist = s.marks[s.next]; ev = 'mark'; }
  } else if (s.dist <= FIGHT.netM) { s.dist = FIGHT.netM; ev = 'net'; }
  return { s, ev };
}
/** 사투 문제 결과 — 맞히면 다음 표시점 쪽으로 확(표시점 사이의 pullK) · 틀리면 조금 멀어짐 · 어느 쪽이든 그 표시점은 지남 */
export function fightAnswer(s0, correct) {
  const s = { ...s0 };
  const gap = (s.start - FIGHT.netM) / (s.marks.length + 1);
  s.next = Math.min(s.marks.length, s.next + 1);
  if (correct) { s.dist = Math.max(FIGHT.netM, s.dist - gap * FIGHT.pullK); s.ten = Math.max(0, s.ten - 20); } else s.dist = Math.min(s.start + FIGHT.maxOver, s.dist + FIGHT.wrongBack);
  return s;
}
/** ⑤ 뜰채 — 남은 걸음(처음 STARS[star].net) · 맞히면 하나 줄고 0이면 뜬다 */
export function netAnswer(left, correct) {
  const n = nz(left);
  return correct ? Math.max(0, n - 1) : n;
}

// ───────────── 난이도 (v378 · 2026-11-01 기본안 「추천대로」) ─────────────

/** 물고기 별 → 문제 단계 — ★1·2 지금 그대로(1) · ★3 → 2 · ★4·5 → 3 */
export const LEVEL_OF_STAR = { 1: 1, 2: 1, 3: 2, 4: 3, 5: 3 };
export function levelOf(star) {
  return Object.prototype.hasOwnProperty.call(LEVEL_OF_STAR, star) ? LEVEL_OF_STAR[star] : 1;
}
/** 물고기 별을 따르는 단계 — 물고기가 문 뒤뿐(① 던지기·② 밑밥은 아직 어떤 물고기인지 모를 때라 1) */
export const BIG_STAGES = ['hook', 'fight', 'net'];
/** 이 단계에서 낼 문제 단계 (🟢 셀은 ★3이라 2) */
export function stageLevel(stage, fish) {
  return fish && BIG_STAGES.includes(stage) ? levelOf(fish.star) : 1;
}
/** 문제 카드 머리 표시 — 숫자·셈 없음 · 별 개수는 낚을 때까지 비밀 그대로 */
export const LV_BADGE = { 2: '🐠 제법 큰 물고기 문제', 3: '🐋 큰 물고기 문제' };
/** 카드 머리 표시 글 ('' = 안 띄움) — 🟢 셀은 정체가 드러난 뒤(사투·뜰채)엔 물고기라고 하지 않는다 */
export function lvBadge(stage, fish) {
  const lv = stageLevel(stage, fish);
  if (lv < 2) return '';
  if (fish.myth) return '🔮 신비한 문제';
  if (fish.friend && stage !== 'hook') return '🧸 반가운 친구 문제';
  if (fish.cell && stage !== 'hook') return '🟢 반짝이는 손님 문제';
  return LV_BADGE[lv] || '';
}

// ───────────── 과목 비율 ─────────────

/** 문제를 내는 과목 (대여행과 같은 차례) */
export const SUBJECTS = ['math', 'english', 'korean', 'nonsul'];
/** 「지난 7일 얼마나 했나」 0~1 의 기준 — 과목 화면 시간(초) · 논술은 한 날 수 */
export const DONE_GOAL = { sec: 140 * 60, nonsulDays: 4 };
/** 한 과목 몫의 바닥·천장 */
export const SHARE_MIN = 0.1;
export const SHARE_MAX = 0.5;
const DAY_MS = 86400000;
/** 'YYYY-MM-DD'를 날 번호(UTC 기준 정수)로 — 깨지면 NaN */
export function dayIndex(key) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
  return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY_MS) : NaN;
}
/**
 * 지난 7일(오늘 빼고) 과목마다 0~1 (순수)
 * days = [{ date: 'YYYY-MM-DD', mathTime, enTime, korTime }] · nonsulDays = 논술 한 날 'YYYY-MM-DD' 목록 · today = 'YYYY-MM-DD'
 */
export function doneOf(days, nonsulDays, today) {
  const t = dayIndex(today);
  const inWeek = (key) => { const d = dayIndex(key); return Number.isFinite(d) && Number.isFinite(t) && d < t && d >= t - 7; };
  const sec = { math: 0, english: 0, korean: 0 };
  for (const r of Array.isArray(days) ? days : []) {
    if (!r || !inWeek(r.date)) continue;
    sec.math += nz(r.mathTime);
    sec.english += nz(r.enTime);
    sec.korean += nz(r.korTime);
  }
  const nd = new Set((Array.isArray(nonsulDays) ? nonsulDays : []).filter(inWeek)).size;
  const cap = (v) => Math.min(1, Math.max(0, v));
  return { math: cap(sec.math / DONE_GOAL.sec), english: cap(sec.english / DONE_GOAL.sec), korean: cap(sec.korean / DONE_GOAL.sec), nonsul: cap(nd / DONE_GOAL.nonsulDays) };
}
/**
 * 과목 몫 (순수 · 합 1) — 무게 = 1.2 − 했나 · 낼 문제가 있는 과목(avail)만 · 한 과목은 바닥~천장 안으로(물 채우듯 나눠 맞춤)
 * 과목이 적으면 천장을 올린다 — 남은 과목마다 25%를 비워 두고 나머지까지(넷·셋 50% · 둘 75% · 하나면 그 과목만 · 50/50으로 굳지 않게)
 */
export function subjectShares(done, avail = SUBJECTS) {
  const list = SUBJECTS.filter((s) => (avail || []).includes(s));
  if (!list.length) return {};
  const n = list.length;
  const lo = Math.min(SHARE_MIN, 1 / n);
  const hi = Math.max(SHARE_MAX, 1 - (n - 1) * 0.25);
  const w = Object.fromEntries(list.map((s) => [s, 1.2 - Math.min(1, Math.max(0, Number(done && done[s]) || 0))]));
  const out = {};
  let free = [...list];
  let left = 1;
  for (let round = 0; round < n + 1; round++) {
    const sum = free.reduce((a, s) => a + w[s], 0);
    let fixed = false;
    for (const s of free) {
      const v = (w[s] / sum) * left;
      if (v > hi || v < lo) { out[s] = v > hi ? hi : lo; fixed = true; }
    }
    if (!fixed) { for (const s of free) out[s] = (w[s] / sum) * left; break; }
    free = free.filter((s) => out[s] === undefined);
    left = 1 - list.filter((s) => out[s] !== undefined).reduce((a, s) => a + out[s], 0);
    if (!free.length) break;
  }
  // 반올림 찌꺼기 — 합을 1로
  const tot = list.reduce((a, s) => a + (out[s] || 0), 0) || 1;
  for (const s of list) out[s] = (out[s] || 0) / tot;
  return out;
}
/** 다음 문제 과목 — 몫으로 뽑되 같은 과목이 셋 내리 나왔으면 다른 과목(다른 과목이 있을 때) · recent = 최근 과목들(뒤가 최근) */
function banOf(list, recent) {
  const r = Array.isArray(recent) ? recent.slice(-3) : [];
  return r.length === 3 && r.every((x) => x === r[0]) && list.length > 1 ? r[0] : null;
}
export function pickSubject(shares, recent, rng = Math.random) {
  const list = SUBJECTS.filter((s) => shares && shares[s] > 0);
  if (!list.length) return null;
  const ban = banOf(list, recent);
  return weighted(list.filter((s) => s !== ban).map((s) => [s, shares[s]]), rng);
}
/**
 * 문제를 물어볼 과목 차례 (순수) — 고른 과목 먼저 · 그 과목이 문제를 못 만들면 몫이 큰 과목부터 ·
 * 셋 내리 나온 과목은 맨 끝(다른 과목이 다 못 만들 때만 — 문제 없이 넘어가는 것보다는 낫게)
 */
export function askOrder(shares, recent, first) {
  const list = SUBJECTS.filter((s) => shares && shares[s] > 0);
  const ban = banOf(list, recent);
  const rest = list.filter((s) => s !== first && s !== ban).sort((a, b) => shares[b] - shares[a]);
  return [...(first && list.includes(first) ? [first] : []), ...rest, ...(ban && ban !== first ? [ban] : [])];
}

// ───────────── 하루 20분 ─────────────

/** 이 걸음에 셀 시간(ms) — 화면이 보이고 마지막 손댐이 FISH_IDLE_MS 안일 때만 · 한 걸음은 1초까지(앱을 내렸다 오면 크게 안 뜀) */
export function activeStep(dtMs, sinceTouchMs, visible = true) {
  if (!visible) return 0;
  if (!(Number(sinceTouchMs) <= FISH_IDLE_MS)) return 0;
  return Math.max(0, Math.min(1000, Number(dtMs) || 0));
}
/** ⚙ 하루 낚시 분 — 고르는 보기 안에서만 · 비었거나 이상하면 20 */
export const FISH_MIN_CHOICES = [10, 15, 20, 30, 40, 60];
export function fishMinOf(v) {
  const n = Math.floor(Number(v));
  return FISH_MIN_CHOICES.includes(n) ? n : FISH_DAY_MIN;
}
/** 오늘 남은 낚시 초 — usedSec(오늘 쓴 초) · minutes(⚙ · 비면 20) · bonusMin(🔒 오늘만 더) */
export function dayLeftSec(usedSec, minutes = FISH_DAY_MIN, bonusMin = 0) {
  const m = Math.floor(Number(minutes));
  const total = ((Number.isFinite(m) && m > 0 ? Math.min(120, m) : FISH_DAY_MIN) + Math.min(60, nz(bonusMin))) * 60;
  return Math.max(0, total - nz(usedSec));
}

// ───────────── 낚시 도감 · 💰 (프로필 profile.fishing) ─────────────

/** 💰 — 별 하나에 1 · 도감에 새로 +5 · 🏅 월척·4짜 +5 · 하루 40까지 (아버님 기본안 「이대로」) */
export const FISH_COINS = { perStar: 1, newKind: 5, badge: 5, dayMax: 40 };
/** 지역 날 'YYYY-MM-DD' */
export function dayKeyOf(ms) {
  const d = new Date(Number(ms) || 0);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** 날마다 받은 💰를 남겨 두는 날 수 — 기기 날짜를 잘못 맞췄다 되돌려도 그날 40 한도가 다시 열리지 않게(Codex 170차) · 늦은 날부터 */
export const PAID_DAYS = 14;
function paidOf(src) {
  const out = {};
  for (const k of Object.keys(src).filter((d) => isDay(d) && nz(src[d])).sort().slice(-PAID_DAYS)) out[k] = Math.min(FISH_COINS.dayMax, nz(src[k])); // 0코인 날을 먼저 빼고 자른다 — 받은 날이 밀려나지 않게 (v396 · Codex 199차)
  return out;
}
/** 모르는 종 칸을 맡아 두는 수 끝 (v386 · Codex 189차) — 깨진 저장값이 끝없이 불어나지 않게 */
export const MORE_MAX = 64;
const isKindKey = (k) => /^[a-z][a-z0-9_]{0,23}$/.test(k);
const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** 도감 한 칸 고쳐 읽기 — 잡은 수가 없거나 꼴이 틀리면 null · best는 max 안으로 */
function entryOf(e, max) {
  if (!isObj(e)) return null;
  const n = nz(e.n);
  if (!n) return null;
  return { n, best: Math.min(max, Math.max(0, Math.round((Number(e.best) || 0) * 10) / 10)), d: isDay(e.d) ? e.d : '' };
}
/** 두 칸 합치기 — 잡은 수·가장 긴 cm는 큰 쪽 · 처음 잡은 날은 이른 쪽 */
function joinEntry(p, q) {
  if (!p) return { ...q };
  const days = [p.d, q.d].filter(Boolean).sort();
  return { n: Math.max(p.n, q.n), best: Math.max(p.best, q.best), d: days[0] || '' };
}
/**
 * 고쳐 읽은 낚시 저장값 (새 객체) — { dex: { 종: { n 잡은 수, best 가장 긴 cm, d 처음 잡은 날 } }, paid: { 날: 그날 받은 💰 }, more? }
 * 깨진 칸은 버린다 · best는 그 종의 길이 끝 안으로 · paid는 늦은 날 PAID_DAYS개 (시안 때의 day·coins 한 칸도 읽어 들임)
 * more (v386 · Codex 189차) = 이 판이 모르는 종의 칸(뒤 판에서 더한 물가·종) — 지우지 않고 맡아 두기만 한다(도감·열림·💰 셈에는 안 씀) ·
 *   뒤 판이 그 종을 알면 다시 dex로 옮긴다(dex·more 어느 쪽에 있든 아는 종은 dex · 모르는 종은 more)
 */
export function lakeOf(raw) {
  const r = isObj(raw) ? raw : {};
  const dex = {};
  const more = {};
  for (const src of [isObj(r.dex) ? r.dex : {}, isObj(r.more) ? r.more : {}]) {
    for (const k of Object.keys(src)) {
      const sp = speciesOf(k);
      if (sp) {
        const e = entryOf(src[k], sp.max);
        if (e) dex[k] = joinEntry(hasOwn(dex, k) ? dex[k] : null, e);
      } else if (isKindKey(k)) {
        const e = entryOf(src[k], 10000);
        if (e) more[k] = joinEntry(hasOwn(more, k) ? more[k] : null, e);
      }
    }
  }
  const mk = Object.keys(more).sort().slice(0, MORE_MAX);
  const paid = isObj(r.paid) ? { ...r.paid } : {};
  if (isDay(r.day)) paid[r.day] = Math.max(nz(paid[r.day]), nz(r.coins));
  const pick = pickRawOf(r.pick);
  // bigDay = 🎯 오늘의 대물 💰를 마지막으로 받은 날 (v477 — 하루 한 번)
  const pals = palsOf(r.pals); // 🧸 만난 친구 (v482)
  const myths = mythsOf(r.myths); // 🔮 만난 신비한 생물 (v484)
  const ship = shipOf(r); // 🚢 배 키우기 (v498)
  return { dex, paid: paidOf(paid), ...(pick ? { pick } : {}), ...(mk.length ? { more: Object.fromEntries(mk.map((k) => [k, more[k]])) } : {}), ...(isDay(r.bigDay) ? { bigDay: r.bigDay } : {}), ...(Object.keys(pals).length ? { pals } : {}), ...(Object.keys(myths).length ? { myths } : {}), ...shipPart(ship) };
}
export function copyLake(raw) {
  return lakeOf(raw);
}
/**
 * 병합 (순수) — 종마다 잡은 수·가장 긴 cm는 큰 쪽 · 처음 잡은 날은 이른 쪽(옛 백업이 도감 칸을 지우거나 「새로」를 또 받게 하지 않게) ·
 * 날마다 받은 💰는 날마다 큰 쪽(옛 백업이나 다른 날짜 기록이 섞여도 그날 💰 한도를 되살리지 않게) · 둘 다 없으면 null ·
 * 모르는 종 칸(more — v386)도 종마다 같은 셈으로 함께
 */
export function mergeLake(a, b) {
  if (!isObj(a) && !isObj(b)) return null;
  const x = lakeOf(a);
  const y = lakeOf(b);
  const dex = { ...x.dex };
  for (const k of Object.keys(y.dex)) dex[k] = joinEntry(hasOwn(dex, k) ? dex[k] : null, y.dex[k]);
  const more = { ...(x.more || {}) };
  for (const k of Object.keys(y.more || {})) more[k] = joinEntry(hasOwn(more, k) ? more[k] : null, y.more[k]);
  const paid = { ...x.paid };
  for (const k of Object.keys(y.paid)) paid[k] = Math.max(nz(paid[k]), y.paid[k]);
  // 고른 물가·미끼·낚싯대 색은 나중에 바꾼 쪽 (같으면 앞쪽) — 산 채비는 가방(items)이라 💰와 같은 쪽을 따른다
  const pick = !x.pick ? y.pick : !y.pick ? x.pick : y.pick.at > x.pick.at ? y.pick : x.pick;
  const mk = Object.keys(more).sort().slice(0, MORE_MAX);
  // 🎯 대물 받은 날은 늦은 쪽 (v477 — 옛 백업이 오늘 받은 것을 지워 한 번 더 받게 하지 않게)
  const pals = mergePals(x.pals, y.pals); // 🧸 (v482)
  const myths = mergeMyths(x.myths, y.myths); // 🔮 (v484)
  const ship = mergeShip(x.ship, y.ship); // 🚢 (v498)
  const bigDay = [x.bigDay, y.bigDay].filter(Boolean).sort().pop() || '';
  return { dex, paid: paidOf(paid), ...(pick ? { pick: { ...pick } } : {}), ...(mk.length ? { more: Object.fromEntries(mk.map((k) => [k, more[k]])) } : {}), ...(bigDay ? { bigDay } : {}), ...(Object.keys(pals).length ? { pals } : {}), ...(Object.keys(myths).length ? { myths } : {}), ...shipPart(ship) };
}
/**
 * 🐟 한 마리 낚음 (프로필 규칙 — xp.houseDo 안에서 저장된 프로필로) — 도감 · 💰(하루 한도까지) · 날은 트랜잭션 안의 시각으로
 * fish = { key, cm } (별·🏅는 여기서 다시 셈) → { ok, first, best, coins, big? } · 모르는 종·범위 밖 길이는 { ok:false, why:'bad' } ·
 * big = 🎯 그날 대물을 처음 낚아 BIG_COINS를 받았다(v477 — coins 안에 듦)
 */
export function catchRule(p, fish, now) {
  const sp = speciesOf(fish && fish.key);
  const cm = Math.round((Number(fish && fish.cm) || 0) * 10) / 10;
  if (!sp || !(cm >= sp.min && cm <= sp.max)) return { ok: false, why: 'bad' };
  const today = dayKeyOf(now);
  const lk = lakeOf(p.fishing);
  const target = bigTargetOf(lk, today); // 🎯 그날 대물 (v477 — 이 한 마리를 넣기 전 도감으로 · 그날 앞 도감만 보므로 넣은 뒤와 같다)
  const wasOpen = riverOpen(lk);
  const wasSea = seaOpen(lk);
  const wasBoat = boatOpen(lk);
  const had = lk.dex[sp.key];
  const first = !had;
  const best = !!had && cm > had.best;
  // 처음 낚은 날을 모르는 옛 칸은 다시 낚아도 모르는 채로 — 오늘로 채우면 「그날 앞 도감」에서 빠져 그날 대물이 중간에 바뀐다 (v477 Codex 346 P2-3)
  lk.dex[sp.key] = { n: (had ? had.n : 0) + 1, best: Math.max(had ? had.best : 0, cm), d: had ? had.d : today };
  const opened = !wasOpen && riverOpen(lk); // 🏞️ 이 한 마리로 강이 열렸다 (v368 — 트랜잭션 안이라 두 창이 둘 다 「열렸어요」를 받지 않는다)
  const seaOpened = !wasSea && seaOpen(lk); // 🌊 이 한 마리로 바다가 열렸다 (v369 — 강 도감 6종째)
  const boatOpened = !wasBoat && boatOpen(lk); // 🚤 이 한 마리로 배 낚시가 열렸다 (v386 — 바다 도감 6종째)
  const paid = nz(lk.paid[today]); // 그날 이미 받은 💰 — 다른 날로 갔다 와도 그대로
  const want = sp.star * FISH_COINS.perStar + (first ? FISH_COINS.newKind : 0) + (badgesOf(sp.key, cm).length ? FISH_COINS.badge : 0);
  const kept = Object.keys(lk.paid);
  const noRoom = kept.length >= PAID_DAYS && kept.every((k) => k > today); // 시계가 크게 뒤로 — 오늘 몫을 적어도 paidOf가 바로 버려 한도를 못 지킨다 → 💰 없이 도감만 (v396)
  const capped = noRoom ? 0 : Math.max(0, Math.min(want, FISH_COINS.dayMax - paid));
  if (capped) lk.paid = paidOf({ ...lk.paid, [today]: paid + capped });
  // 🎯 오늘의 대물 (v477) — 하루 한 번 BIG_COINS · 하루 40 한도(paid)와 따로 · 시계가 크게 뒤로 간 때는 💰처럼 안 줌
  // 받은 날이 오늘이거나 그 뒤면 안 줌 — 시계를 하루 앞뒤로 오가며 같은 날을 또 받지 않게 · 받은 날은 뒤로 안 감 (Codex 346 P2-1)
  const big = !noRoom && !!target && target.key === sp.key && !(lk.bigDay && lk.bigDay >= today);
  if (big) lk.bigDay = today;
  const coins = capped + (big ? BIG_COINS : 0);
  p.fishing = lk;
  if (coins) { p.coins = nz(p.coins) + coins; p.coinsEarned = nz(p.coinsEarned) + coins; } // 문제를 풀어 번 코인 (📊 공부로 번 💰)
  return { ok: true, first, best, coins, ...(big ? { big: true } : {}), ...(opened ? { opened: true } : {}), ...(seaOpened ? { seaOpened: true } : {}), ...(boatOpened ? { boatOpened: true } : {}), ...(sp.photo ? { photo: true } : {}) }; // 🎯·🏞️·🌊·🚤·📸는 그럴 때만 (v477 · v368 · v369 · v386)
}

// ───────────── 🏞️ 강 열림 · 🎒 채비 가게 · 고른 물가 (v368 · 원고 「이대로」) ─────────────

/** 강이 열렸나 — 저수지 도감 RIVER_NEED종 · 강 물고기를 한 번이라도 낚았으면 계속 열림(도감은 줄지 않는다) */
export function riverOpen(raw) {
  const lk = lakeOf(raw);
  const keys = Object.keys(lk.dex);
  return keys.some((k) => BY_KEY[k].home === 'river') || keys.filter((k) => BY_KEY[k].home === 'lake').length >= RIVER_NEED;
}
/** 바다가 열렸나 (v369) — 강 도감 SEA_NEED종 · 바다 물고기를 한 번이라도 낚았으면 계속 열림 */
export function seaOpen(raw) {
  const keys = Object.keys(lakeOf(raw).dex);
  return keys.some((k) => BY_KEY[k].home === 'sea') || keys.filter((k) => BY_KEY[k].home === 'river').length >= SEA_NEED;
}
/** 🚤 배 낚시가 열렸나 (v386) — 바다 도감 BOAT_NEED종 · 배 물고기를 한 번이라도 낚았으면 계속 열림 */
export function boatOpen(raw) {
  const keys = Object.keys(lakeOf(raw).dex);
  return keys.some((k) => BY_KEY[k].home === 'boat') || keys.filter((k) => BY_KEY[k].home === 'sea').length >= BOAT_NEED;
}
/** 🛳️ 섬 둘레 바다 · 🚢 먼 큰 바다가 열렸나 (v498) — 그 배를 만들었으면 · 그곳 물고기를 한 번이라도 낚았으면 계속 열림 */
function shipPlaceOpen(raw, place, level) {
  return level >= shipForPlace(place) || Object.keys(lakeOf(raw).dex).some((k) => BY_KEY[k].home === place);
}
export function isletOpen(raw) {
  return shipPlaceOpen(raw, 'islet', shipAt(shipOf(raw).q).level);
}
export function oceanOpen(raw) {
  return shipPlaceOpen(raw, 'ocean', shipAt(shipOf(raw).q).level);
}
/** 그 물가가 열렸나 — 저수지는 늘 (🌬️ 바람 부는 날 배가 쉬는 것은 그날 일이라 화면이 boatRest로 따로 본다) */
export function placeOpen(raw, place) {
  return place === 'lake' || (place === 'river' && riverOpen(raw)) || (place === 'sea' && seaOpen(raw)) || (place === 'boat' && boatOpen(raw))
    || (place === 'islet' && isletOpen(raw)) || (place === 'ocean' && oceanOpen(raw));
}
/** 🌊 바다가 열린 순간 결과 카드에 한 번 (v369 「추천대로」 — 안전 한 줄) */
export const SEA_SAFE = '🦺 진짜 바다 낚시는 어른과 함께, 구명조끼를 입고 해요.';
/** 🚤 배 낚시 글 (v386 원고 「이대로」) — 열릴 때 한 번 · 출항(배로 갈 때마다) · 출항 때 안전 한 줄 · 🌬️ 바람 부는 날 */
export const BOAT_OPENED = '🚤 배 낚시가 열렸어요! 🗺️ 물가에서 가 봐요';
export const BOAT_GO = '⚓ 출항! 배를 타고 먼 바다로 나가요';
export const BOAT_SAFE = '🦺 배에서는 늘 구명조끼를 입어요.';
export const BOAT_REST = '🌬️ 파도가 높아 오늘은 배가 쉬어요. 진짜 낚싯배도 바람이 세면 뜨지 않아요.';
/** ⚓ 출항 한 줄 (v498 — 배마다) */
export const SHIP_GO = { boat: BOAT_GO, islet: '⚓ 출항! 유람선을 타고 섬 둘레 바다로 나가요', ocean: '⚓ 출항! 컨테이너선을 타고 먼 큰 바다로 나가요' };
/** 🔒 아직 못 가는 바다 한 줄 (v498) */
export const SHIP_LOCK = { islet: '🔒 조선소에서 유람선을 만들면 갈 수 있어요', ocean: '🔒 조선소에서 컨테이너선을 만들면 갈 수 있어요' };
/** 🌬️ 오늘 배가 쉬나 (v386 「추천대로」 — 바람 부는 날 · 열흘에 하루) */
export function boatRest(wkey) {
  return wkey === 'wind';
}
/**
 * 🎒 채비 (원고 표 그대로) — kind: bait 미끼(같은 별 안에서 tilt 종 ×2) · float 찌(꾸미기) · rod 낚싯대 색(꾸미기) · wear 옷(👕 옷장 — avatar.js WEAR의 lake 옷과 같은 값)
 * free = 처음부터 있음 · 산 것은 가방 profile.items[id] = 1 (💰·가방과 같은 쪽으로 병합 — 옷과 같다) · 써서 없어지는 것은 없다
 * 🪱는 옛 기기 글꼴에 없어 🐛로
 */
export const GEAR = [
  { id: 'worm', kind: 'bait', ko: '지렁이', emoji: '🐛', price: 0, free: true, say: '처음부터 있어요 · 아무 물고기나' },
  { id: 'g_corn', kind: 'bait', ko: '옥수수 미끼', emoji: '🌽', price: 200, tilt: ['bungeo', 'ttokbung', 'ingeo'], say: '붕어 · 떡붕어 · 잉어가 같은 별 안에서 두 배쯤' },
  { id: 'g_lure', kind: 'bait', ko: '루어(가짜 물고기)', emoji: '🐟', price: 300, tilt: ['bass', 'gamulchi', 'ssogari', 'kkeuri', 'gangjun', 'kkeokji', 'dongsari', 'nongeo', 'jopi', 'galchi', 'neopchi', 'bangeo', 'busiri', 'samchi', 'gadarang', 'mansaegi', 'hwangsaechi', 'chamdarang'], say: '사냥하는 물고기 — 배스 · 가물치 · 쏘가리 · 끄리 · 강준치 · 꺽지 · 동사리 · 농어 · 조피볼락 · 갈치 · 넙치 · 방어 · 부시리 · 삼치 · 가다랑어 · 만새기 · 황새치 · 참다랑어가 같은 별 안에서 두 배쯤' },
  { id: 'g_krill', kind: 'bait', ko: '크릴', emoji: '🦐', price: 300, tilt: ['gamseong', 'bollak', 'bengedom'], sea: true, say: '바다에서 감성돔 · 볼락 · 벵에돔이 같은 별 안에서 두 배쯤' },
  { id: 'g_egi', kind: 'bait', ko: '에기(가짜 새우 미끼)', emoji: '🦑', price: 300, tilt: ['jukkumi', 'gabojing', 'changkkol', 'chammuneo', 'daemuneo'], boat: true, say: '배에서 주꾸미 · 갑오징어 · 창꼴뚜기 · 참문어 · 대문어가 같은 별 안에서 두 배쯤' },
  { id: 'g_glow', kind: 'float', ko: '야광 찌', emoji: '✨', price: 150, say: '노을 · 흐린 날 · 비 오는 날에 찌가 빛나요' },
  { id: 'rod', kind: 'rod', ko: '나무 낚싯대', emoji: '🎣', price: 0, free: true, say: '처음부터 있어요', butt: '#3b2a1c', tip: '#5a3f28' },
  { id: 'g_rod_blue', kind: 'rod', ko: '파란 낚싯대', emoji: '🎣', price: 150, say: '꾸미기 · 가진 색 가운데 골라 써요', butt: '#1d3f7a', tip: '#3b7be0' },
  { id: 'g_rod_green', kind: 'rod', ko: '초록 낚싯대', emoji: '🎣', price: 150, say: '꾸미기 · 가진 색 가운데 골라 써요', butt: '#1d5a33', tip: '#3aa865' },
  { id: 'g_rod_gold', kind: 'rod', ko: '금색 낚싯대', emoji: '🎣', price: 150, say: '꾸미기 · 가진 색 가운데 골라 써요', butt: '#7a5a12', tip: '#e0b43a' },
  { id: 'a_hat_fish', kind: 'wear', ko: '낚시 모자', emoji: '🧢', price: 300, say: '옷장에 들어가요 · 사면 바로 써요' },
  { id: 'a_top_fishvest', kind: 'wear', ko: '낚시 조끼', emoji: '🦺', price: 300, say: '옷장에 들어가요 · 사면 바로 입어요' },
];
const GEAR_BY = Object.fromEntries(GEAR.map((g) => [g.id, g]));
export function gearOf(id) {
  return Object.prototype.hasOwnProperty.call(GEAR_BY, id) ? GEAR_BY[id] : null;
}
/**
 * 받침에 맞는 조사 (순수 · v369 — 🦐 「크릴을」) — 끝 괄호는 빼고 본다(「루어(가짜 물고기)」→ 루어) · 한글이 아니면 받침 없는 쪽 ·
 * rieulNone = ㄹ 받침을 받침 없는 쪽으로(「으로/로」 — 「…줄로」)
 */
export function josaOf(word, withB, withoutB, rieulNone = false) {
  const w = String(word || '').replace(/\s*\([^)]*\)\s*$/, '');
  const code = w.charCodeAt(w.length - 1) - 0xac00;
  if (!(code >= 0 && code <= 11171)) return withoutB;
  const jong = code % 28;
  return jong === 0 || (rieulNone && jong === 8) ? withoutB : withB;
}
/** 미끼·날씨 기울임을 곱해도 같은 별 안에서 이만큼까지 */
export const TILT_MAX = 3;
/** 미끼 기울임 { 종: 2 } — 지렁이·모르는 미끼면 null */
export function baitTilt(id) {
  const g = gearOf(id);
  return g && g.kind === 'bait' && Array.isArray(g.tilt) ? Object.fromEntries(g.tilt.map((k) => [k, 2])) : null;
}
/** 기울임 곱하기 (순수) — 종마다 곱해 TILT_MAX까지 · 둘 다 없으면 null */
export function mixTilt(...tilts) {
  const out = {};
  for (const t of tilts) {
    if (!isObj(t)) continue;
    for (const [k, v] of Object.entries(t)) if (Number(v) > 0) out[k] = Math.min(TILT_MAX, (out[k] || 1) * Number(v));
  }
  return Object.keys(out).length ? out : null;
}
/** 가방에 있나 (처음부터 있는 채비는 늘 있음) */
export function hasGear(p, id) {
  const g = gearOf(id);
  return !!g && (!!g.free || nz(p && p.items && p.items[id]) > 0);
}
/** 저장된 고른 값 고쳐 읽기 — { place, bait, rod, at } · 모르는 값은 기본으로 · 꼴이 틀리면 null */
function pickRawOf(v) {
  if (!isObj(v)) return null;
  const g = (id, kind, d) => { const x = gearOf(id); return x && x.kind === kind ? id : d; };
  return { place: PLACES.includes(v.place) ? v.place : 'lake', bait: g(v.bait, 'bait', 'worm'), rod: g(v.rod, 'rod', 'rod'), at: Math.max(0, Number(v.at) || 0) };
}
/**
 * 지금 쓰는 물가·미끼·낚싯대 (순수 · 프로필로) — 저장된 고른 값을 가진 것·열린 곳으로 다시 고친다(병합으로 안 가진 채비가 골라져 있어도) ·
 * → { place, bait, rod, glow } · glow = ✨ 야광 찌를 가졌나
 */
export function pickOf(p) {
  const pk = lakeOf(p && p.fishing).pick || pickRawOf({});
  return {
    place: placeOpen(p && p.fishing, pk.place) ? pk.place : 'lake',
    bait: hasGear(p, pk.bait) ? pk.bait : 'worm',
    rod: hasGear(p, pk.rod) ? pk.rod : 'rod',
    glow: hasGear(p, 'g_glow'),
  };
}
/**
 * 낚시터 화면의 고른 값 맞추기 (순수 · Codex 172차) — pick { bait, rod, glow } · owned { id: true } · pend = 가게에서 늦게 온 바꿈 { bait?, rod? } ·
 * ready(던지기 전)일 때만 pend를 얹고 안 가진 채비는 기본으로 — 던지는 중이면 고른 값을 그대로 두고 pend는 다음 ready까지 남긴다 → { pick, pend }
 */
export function syncPick(pick, owned, pend, ready) {
  const pk = isObj(pick) ? pick : {};
  const pd = isObj(pend) ? pend : {};
  if (!ready) return { pick: { bait: pk.bait, rod: pk.rod, glow: !!pk.glow }, pend: { ...pd } };
  const own = isObj(owned) ? owned : {};
  const ok = (id, kind) => { const g = gearOf(id); return g && g.kind === kind && (g.free || own[id]) ? id : null; };
  return {
    pick: { bait: ok(pd.bait, 'bait') || ok(pk.bait, 'bait') || 'worm', rod: ok(pd.rod, 'rod') || ok(pk.rod, 'rod') || 'rod', glow: !!own.g_glow },
    pend: {},
  };
}
/**
 * 🗺️ 물가 · 미끼 칩 · 낚싯대 색 바꾸기 (프로필 규칙 — houseDo 안에서) — want = { place?, bait?, rod? } 바꿀 칸만
 * why: 'locked' 아직 안 열린 강·바다 · 'none' 안 가진 채비 · 'bad' 모르는 값
 */
export function pickRule(p, want, now) {
  const w = isObj(want) ? want : {};
  const next = pickOf(p);
  if (w.place !== undefined) {
    if (!PLACES.includes(w.place)) return { ok: false, why: 'bad' };
    if (!placeOpen(p.fishing, w.place)) return { ok: false, why: 'locked' };
    next.place = w.place;
  }
  for (const [k, kind] of [['bait', 'bait'], ['rod', 'rod']]) {
    if (w[k] === undefined) continue;
    const g = gearOf(w[k]);
    if (!g || g.kind !== kind) return { ok: false, why: 'bad' };
    if (!hasGear(p, w[k])) return { ok: false, why: 'none' };
    next[k] = w[k];
  }
  const lk = lakeOf(p.fishing);
  lk.pick = { place: next.place, bait: next.bait, rod: next.rod, at: Math.max(Number(now) || 0, ((lk.pick && lk.pick.at) || 0) + 1) }; // 바꾼 시각은 늘 앞으로(병합 늦은 쪽)
  p.fishing = lk;
  return { ok: true, pick: pickOf(p) };
}
/**
 * 🎒 채비 사기 (프로필 규칙 — houseDo 안에서 저장된 프로필로) — 미끼·찌·낚싯대 색만(옷은 avatar.wearBuyRule — 옷장 규칙 그대로) ·
 * 산 미끼·낚싯대 색은 바로 쓴다 · why: 'unknown' 파는 채비가 아님 · 'owned' 이미 있음 · 'locked' 바다(🦐 크릴 · v369)·배 낚시(🦑 에기 · v386)가 열려야 파는 채비 · 'short' 💰 모자람(shortCoins)
 */
export function gearBuyRule(p, id, now) {
  const g = gearOf(id);
  if (!g || g.free || g.kind === 'wear') return { ok: false, why: 'unknown' };
  if (hasGear(p, id)) return { ok: false, why: 'owned' };
  if (g.sea && !seaOpen(p.fishing)) return { ok: false, why: 'locked' }; // 🦐 크릴은 바다가 열린 뒤에 (v369)
  if (g.boat && !boatOpen(p.fishing)) return { ok: false, why: 'locked' }; // 🦑 에기는 배 낚시가 열린 뒤에 (v386)
  const have = Number(p.coins) || 0;
  if (have < g.price) return { ok: false, why: 'short', shortCoins: g.price - have };
  p.coins = have - g.price;
  if (!isObj(p.items)) p.items = {};
  p.items[id] = 1;
  if (g.kind === 'bait' || g.kind === 'rod') pickRule(p, { [g.kind]: id }, now);
  return { ok: true, pick: pickOf(p) };
}

// ───────────── 🌦️ 오늘 날씨 (v367 · 2단계 기본안 「이대로」) ─────────────

/** 날씨 넷 — 열흘마다 맑음 다섯 · 흐림 셋 · 비 하나 · 바람 하나(n) · line은 낚시터에 들어설 때 한 줄 */
export const WEATHER = [
  { key: 'sun', emoji: '☀️', ko: '맑은 날', n: 5, line: '☀️ 맑은 날이에요. 해 질 녘엔 노을이 져요.' },
  { key: 'cloud', emoji: '☁️', ko: '흐린 날', n: 3, line: '☁️ 흐린 날엔 깊은 곳에서 큰 물고기가 잘 나온대요.', river: '☁️ 흐린 날엔 깊은 소에서 큰 물고기가 잘 나온대요.', sea: '☁️ 흐린 날엔 먼 바다에서 큰 물고기가 잘 나온대요.', boat: '☁️ 흐린 날엔 깊은 바다에서 큰 녀석들이 잘 나온대요.', islet: '☁️ 흐린 날엔 섬 뒤 깊은 곳에서 큰 물고기가 잘 나온대요.', ocean: '☁️ 흐린 날엔 깊고 푸른 바다에서 큰 물고기가 잘 나온대요.' },
  { key: 'rain', emoji: '🌧️', ko: '비 오는 날', n: 1, line: '🌧️ 비 오는 날엔 메기와 뱀장어가 잘 나온대요.', river: '🌧️ 비 오는 날이에요. 빗방울 사이로 찌를 잘 봐요.', sea: '🌧️ 비 오는 날이에요. 진짜 방파제는 미끄러우니 천천히 걸어요.', boat: '🌧️ 비 오는 날이에요. 배 위는 미끄러우니 앉아서 낚아요.', islet: '🌧️ 비 오는 날이에요. 젖은 갑판은 미끄러우니 난간을 잡아요.', ocean: '🌧️ 비 오는 날이에요. 젖은 갑판은 미끄러우니 난간을 잡아요.' },
  { key: 'wind', emoji: '🌬️', ko: '바람 부는 날', n: 1, line: '🌬️ 바람 부는 날이에요. 찌가 흔들려도 진짜 입질을 잘 봐요.', sea: '🌬️ 바람 부는 날엔 파도가 높아요. 진짜 바다에선 테트라포드에 올라가지 않아요.', boat: BOAT_REST, islet: '🌬️ 바람 부는 날이에요. 섬이 바람을 막아 주는 쪽에 배를 세웠어요.', ocean: '🌬️ 바람 부는 날이에요. 큰 배는 작은 배보다 덜 흔들려요.' },
];
/** 들어설 때 날씨 한 줄 — 강·바다·배면 그 물가 말(있을 때 · 메기·뱀장어는 강에 안 나오니 v368 · 바다는 비·바람에 안전 한 줄 v369 · 배 v386) */
export function weatherLine(w, place) {
  if (!w) return '';
  return (place !== 'lake' && PLACES.includes(place) && w[place]) || w.line || '';
}
const WX_BY = Object.fromEntries(WEATHER.map((w) => [w.key, w]));
/**
 * 그날 날씨 (순수) — 날짜로만 정한다(인터넷·위치 안 씀 · 두 기기가 같은 날 같은 날씨) · 'YYYY-MM-DD' → WEATHER 한 줄
 * 열흘을 한 묶음으로 맑음 5·흐림 3·비 1·바람 1을 섞어 놓는다 — 열흘마다 몫이 정확히 맞게(묶음 안에선 비가 하루뿐 · 묶음 경계에선 이틀 이어질 수 있다) · 꼴이 틀리면 맑음
 */
export function weatherOf(dayKey) {
  if (!isDay(dayKey)) return WX_BY.sun;
  const [y, m, d] = dayKey.split('-').map(Number);
  const dn = Math.round(Date.UTC(y, m - 1, d) / 86400000);
  if (!Number.isFinite(dn)) return WX_BY.sun;
  const block = Math.floor(dn / 10);
  const slots = WEATHER.flatMap((w) => Array(w.n).fill(w.key));
  let a = (Math.imul(block, 0x9e3779b1) ^ 0x5eed) >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
  return WX_BY[slots[((dn % 10) + 10) % 10]];
}
/** 별마다 가장 큰 물고기(길이 끝이 가장 긴 종 · 같으면 앞) — ☁️ 흐린 날 깊은 곳에서 기우는 종 · 저수지 물고기 가운데 */
const bigOf = (home) => [1, 2, 3, 4, 5].map((s) => SPECIES.filter((x) => x.home === home && x.star === s).reduce((m, x) => (x.max > m.max ? x : m)).key);
export const BIG_KIND = bigOf('lake');
/** 🏞️ 강 물고기 가운데 별마다 가장 큰 물고기 — ☁️ 흐린 날 깊은 소에서 (v368) */
export const BIG_KIND_RIVER = bigOf('river');
/** 🌊 바다 물고기 가운데 별마다 가장 큰 물고기 — ☁️ 흐린 날 먼 바다에서 (v369) */
export const BIG_KIND_SEA = bigOf('sea');
/** 🚤 배 낚시 가운데 별마다 길이 끝이 가장 긴 것 — ☁️ 흐린 날 깊은 바다에서 (v386 · ★4는 방어 110 > 참문어 104) */
export const BIG_KIND_BOAT = bigOf('boat');
/** ☁️ 흐린 날 그 물가의 가장 먼 자리에서 기우는 종 (v498 — 섬 뒤 깊은 곳 · 깊고 푸른 바다) */
const FAR_KIND = { deep: BIG_KIND, pool: BIG_KIND_RIVER, offshore: BIG_KIND_SEA, abyss: BIG_KIND_BOAT, lee: bigOf('islet'), blue: bigOf('ocean') };
/** 날씨가 기우는 종 (같은 별 안에서 ×2 · rollFish tilt — 별 몫은 그대로) — 🌧️ 메기·뱀장어(저수지) · ☁️ 깊은 곳·깊은 소·먼 바다·깊은 바다에서만 별마다 가장 큰 것 · 맑음·바람은 없음 */
export function weatherTilt(wkey, spotKey) {
  if (wkey === 'rain') return { megi: 2, jangeo: 2 };
  if (wkey === 'cloud' && hasOwn(FAR_KIND, String(spotKey))) return Object.fromEntries(FAR_KIND[spotKey].map((k) => [k, 2]));
  return null;
}
/** 🌬️ 바람 부는 날은 속임 입질(찌 떨림)이 한 번 더 */
export function nibbleExtra(wkey) {
  return wkey === 'wind' ? 1 : 0;
}

// ───────────── 🎯 오늘의 대물 (v477 · 품질 점검 ④ 「추천대로」 — 날마다 바뀌어 다시 올 까닭) ─────────────

/** 대물 후보의 가장 작은 별 · 낚으면 💰(하루 한 번 · 하루 40 한도와 따로) · 그날 같은 별 안에서 기우는 배(미끼·날씨와 곱해 TILT_MAX까지) */
export const BIG_STAR_MIN = 3;
export const BIG_COINS = 10;
export const BIG_TILT = 2;
/** 그날 앞까지 낚은 도감 칸 (처음 낚은 날이 그날 앞이거나 모름) — 그날 낚아도 그날 대물·열린 물가가 바뀌지 않게 */
function dexBefore(lk, day) {
  const out = {};
  for (const [k, e] of Object.entries(lk.dex)) if (!e.d || e.d < day) out[k] = e;
  return out;
}
/** 그날 대물 후보 — 그날 앞에 열린 물가의 ★3 위 (🌬️ 배가 쉬는 날은 배 물고기 빼고) · 아직 못 낚은 종이 있으면 그것만 · 차례 = SPECIES */
function bigPool(lk, day) {
  const before = { dex: dexBefore(lk, day) };
  const lv = levelBefore(lk, day); // 🚢 그날 앞까지 만든 배 (v498 — 큰 배는 바람 부는 날에도 나간다)
  const open = { lake: true, river: riverOpen(before), sea: seaOpen(before), boat: boatOpen(before) && !boatRest(weatherOf(day).key), islet: shipPlaceOpen(before, 'islet', lv), ocean: shipPlaceOpen(before, 'ocean', lv) };
  const cand = SPECIES.filter((s) => s.star >= BIG_STAR_MIN && open[s.home]);
  const fresh = cand.filter((s) => !hasOwn(before.dex, s.key));
  return fresh.length ? fresh : cand;
}
/** 날 번호로 고른 자리 (섞은 수 — 이웃 날이 몰리지 않게) */
function bigIndex(n, dn) {
  let a = (Math.imul(dn, 0x9e3779b1) ^ 0xb16f15) >>> 0;
  a = Math.imul(a ^ (a >>> 16), 0x45d9f3b) >>> 0;
  return ((a ^ (a >>> 16)) >>> 0) % n;
}
/**
 * 그날 🎯 오늘의 대물 (순수 · 날짜와 그날 앞의 도감으로만 — 두 기기·두 창이 같은 날 같은 대물) → { key, ko, star, place } | null(날짜가 이상하면)
 * 어제와 같은 종이면 다음 종(후보가 둘 이상일 때)
 */
export function bigTargetOf(raw, day) {
  const dn = dayIndex(day);
  if (!Number.isFinite(dn)) return null;
  const lk = lakeOf(raw);
  const pool = bigPool(lk, day);
  if (!pool.length) return null;
  let i = bigIndex(pool.length, dn);
  if (pool.length > 1) {
    const yd = new Date((dn - 1) * DAY_MS).toISOString().slice(0, 10);
    const yp = bigPool(lk, yd);
    if (yp.length && yp[bigIndex(yp.length, dn - 1)].key === pool[i].key) i = (i + 1) % pool.length;
  }
  const sp = pool[i];
  return { key: sp.key, ko: sp.ko, star: sp.star, place: sp.home };
}
/** 그날 대물 💰를 이미 받았나 */
export function bigDone(raw, day) {
  return isDay(day) && lakeOf(raw).bigDay === day;
}
/** 대물이 같은 별 안에서 기우는 몫 (rollFish tilt — 그 종이 나오는 물가에서만 먹는다 · 셀·다른 별은 그대로) */
export function bigTilt(target) {
  return target && speciesOf(target.key) ? { [target.key]: BIG_TILT } : null;
}
/** 아이 화면 글 — 홈 띠·낚시터 칩·결과 칩 (셈·숫자 없음) */
export function bigHomeLine(target, done) {
  if (!target) return '';
  return done ? '🏅 오늘의 대물을 낚았어요 — 내일은 누가 올까?' : `🎯 오늘의 대물은 ${target.ko}! ${PLACE_KO[target.place] || PLACE_KO.lake}에서 기다려요`;
}
export function bigChip(target, done, place) {
  if (!target) return '';
  if (done) return '🏅 대물 낚음!';
  return `🎯 대물 ${target.ko}${place && place !== target.place ? ` · ${PLACE_KO[target.place] || ''}` : ''}`;
}
export const BIG_GOT = '🎯 오늘의 대물!';

// ───────────── 📖 내 물고기 도감 (v367 · 원고 「이대로」) ─────────────

/** 도감 소개 한 줄 — 원고(2단계 기본안 10번)에서 공개 자료로 확인한 것 · 낚은 칸에만 보인다 */
export const INTRO = {
  chambung: '이름은 붕어지만 붕어와는 다른 물고기예요. 수컷이 돌 밑에 붙은 알을 지켜요.',
  napjaru: '민물조개 속에 알을 낳아요. 조개 안에서 알이 깨어나고, 어린 물고기로 자란 뒤 밖으로 나와요.', // 「3~4주」는 뺌 — 찾은 공공 자료가 칼납자루 것(Codex 171차)
  pirami: '맑은 냇물에 떼 지어 살아요. 알 낳을 때가 되면 수컷 지느러미가 붉은빛으로 물들어요.',
  bluegill: '북아메리카에서 들어온 물고기예요. 우리 물고기를 위협해서 「생태계교란 생물」로 정해졌어요.',
  bungeo: '우리나라 어디서나 사는 민물고기예요. 한 자(30.3 cm)가 넘으면 「월척」이라고 불러요.',
  ttokbung: '1972년에 일본에서 들여온 붕어예요. 붕어보다 몸이 높고 넓적해요.',
  dongjagae: '「빠가사리」라고도 불러요. 가슴지느러미 가시를 비벼서 소리를 내요.',
  kkeuri: 'W자처럼 굽은 입으로 작은 물고기를 잡아먹는 사냥꾼이에요.',
  nuchi: '입가에 수염이 한 쌍 있어요. 모래와 자갈이 깔린 큰 강 바닥 가까이에서 무리 지어 살아요.',
  bass: '정식 이름은 「큰입배스」예요. 입이 아주 커서 우리 물고기를 많이 잡아먹어요.',
  ingeo: '입가에 수염이 두 쌍 있어요. 수염이 없는 붕어와는 이걸로 가려요.',
  gangjun: '몸이 길고 은빛이에요. 입이 하늘 쪽을 향해 있어서 영어로는 「하늘을 보는 물고기(skygazer)」라고도 해요.',
  megi: '어른 메기는 수염이 두 쌍이에요(어릴 땐 세 쌍). 밤에 수염으로 먹이를 찾아요.',
  gamulchi: '물 밖 공기를 들이마셔 숨 쉴 수 있어요. 엄마 아빠가 함께 새끼를 지켜요.',
  ssogari: '표범 같은 무늬가 있고 맑은 강에 살아요. 「한강의 황쏘가리」는 천연기념물이에요.', // 지정 이름 그대로 (국가유산포털 · Codex 171차)
  jangeo: '먼 남쪽 바다(마리아나 제도 근처)에서 태어나 강으로 올라와 자라요. 다 크면 다시 바다로 가서 알을 낳아요.',
  // 🏞️ 강 (v368 원고 11번 — 「더 확인」 셋은 Codex 172차가 원문으로 확인 · 모래무지·산천어는 그때 더 정확히 고침)
  beodeulchi: '물이 차고 산소가 많은 산골짜기 냇물에 살아요.',
  chamgal: '우리나라에만 사는 물고기로, 2005년에 새 종으로 이름이 붙었어요. 물살이 빠른 곳을 좋아해요.',
  moraemuji: '먹이를 모래와 함께 입에 넣고, 모래는 아가미 덮개 밖으로 내보내요. 모래 속으로 쏙 파고들어 숨기도 해요.',
  chammaja: '누치와 같은 무리(누치속)예요. 맑게 흐르는 강의 모래·자갈 바닥 가까이에 살아요.',
  kkeokji: '우리나라에만 사는 물고기예요. 큰 돌 밑에 붙인 알을 수컷이 지켜요.',
  dongsari: '우리나라에만 사는 물고기예요. 바닥을 따라 헤엄치며 작은 물고기를 잡아먹어요.',
  sancheoneo: '차고 맑은 산골짜기 냇물에 살아요. 같은 종 가운데 바다에서 자라다가 알을 낳으러 강으로 돌아오는 무리는 「송어」라고 불러요.',
  eoreumchi: '우리나라에만 사는 천연기념물이에요. 여울 바닥에 자갈을 쌓아 알을 지키는 「산란탑」을 만들어요.',
  // 🌊 바다 (v369 원고 12번 「추천대로」 — FishBase·국립수산과학원·국립해양생물자원관 등 · Codex 173차: 표준어 「망둥이」로 · 볼락은 공공 자료에 맞게 「바위가 많은 바닷가」)
  munjeol: '바닷물과 민물이 만나는 강어귀나 바닷가의 펄·모래 바닥에 살아요. 흔히 「망둥이」라고 불러요.',
  jeongaeng: '우리나라 바다 어디에나 살아요. 옆줄을 따라 단단한 비늘(모비늘)이 한 줄로 늘어서 있어요.',
  godeung: '등은 푸르고 검은 물결무늬가 있어요. 떼를 지어 빠르게 헤엄쳐요.',
  noraemi: '바닷가 바위 사이 해초 숲에 살아요. 닮은 쥐노래미는 옆줄이 다섯 줄인데, 노래미는 한 줄이에요.',
  bollak: '눈이 아주 커요. 밤에 먹이를 찾고, 바위가 많은 바닷가에 살아요.',
  jopi: '흔히 「우럭」이라고 불러요. 알을 낳지 않고, 배 속에서 깨어난 새끼를 낳아요.',
  gamseong: '어릴 때는 수컷이다가 자라면서 암컷으로 바뀌는 것이 많아요. 50 cm까지 크는 데 10년쯤 걸려요.',
  nongeo: '바닷물과 민물을 오가요. 어린 농어는 강을 거슬러 오르기도 해요.',
  chamdom: '붉은 몸에 파란 점이 반짝여요. 26년을 산 기록도 있어요.',
  // 🚤 배 낚시 (v386 원고 「이대로」 — SeaLifeBase·FishBase·국립수산과학원 연구자 글·인천 수산자원연구소·기사 원문으로 대조 · 대문어 「붉은빛」은 원문에 없어 뺌)
  jukkumi: '다리가 시작되는 곳 양쪽에 금빛 고리 무늬가 있어요. 빈 소라 껍데기 속에 들어가 살며 알을 낳아요.',
  maljwi: '쥐포를 만드는 물고기예요. 눈 위에 단단한 가시가 하나 우뚝 서 있어요.',
  gabojing: '몸속에 배처럼 생긴 단단한 껍데기(갑)가 있어요. 그 모양이 갑옷 같다고 해서 붙은 이름이에요.', // 갑은 몸속 껍데기 — 「뼈」가 아님 (Codex 189차 「추천대로」)
  munchi: '두 눈이 몸 오른쪽에 있어요. 시장에서는 흔히 「도다리」라고 부르지만, 진짜 도다리는 따로 있는 물고기예요.',
  // 🛳️ 섬 둘레 바다 · 🚢 먼 큰 바다 (v498)
  jaridom: '엄마가 바위에 알을 붙여 놓으면, 알이 깨어날 때까지 아빠가 곁을 지켜요.',
  yongchi: '겨울에 물이 차가워지면 모래 속에 들어가 겨울잠을 자요. 암컷으로 살다가 자라면서 수컷으로 바뀌기도 해요.',
  ssombaengi: '알이 아니라 새끼를 낳아요. 지느러미 가시에 독이 있어서 손으로 만지면 안 돼요.',
  bengedom: '바닷말도 먹고 작은 새우나 게도 먹어요. 겨울에는 바닷말을 주로 먹어요.',
  samchi: '작은 물고기를 쫓는 사냥꾼이에요. 많은 물고기와 달리 부레가 없어요.',
  doldom: '이빨이 새의 부리처럼 단단해서 성게와 소라도 깨물어 먹어요.',
  nalchi: '커다란 가슴지느러미를 활짝 펴고 물 위를 미끄러지듯 날아요. 날갯짓은 하지 않아요.',
  gadarang: '배에 머리에서 꼬리 쪽으로 난 줄무늬가 여러 개 있어요. 삶아서 연기를 쐬어 말린 것이 가쓰오부시예요. 얇게 깎아서 국물을 내요.',
  mansaegi: '바다에 떠다니는 통나무나 배를 따라다녀요. 날치를 잘 잡아먹어요.',
  gaebokchi: '꼬리지느러미 대신 배의 키처럼 생긴 것이 있어요. 몸속에 알이 3억 개나 들어 있었다는 기록도 있어요.',
  hwangsaechi: '칼처럼 긴 주둥이를 좌우로 휘둘러 먹이를 기절시키거나 다치게 한 다음 먹어요.',
  chamdarang: '몸이 바닷물보다 따뜻해서 차가운 바다에서도 힘차게 헤엄쳐요. 태평양을 55일 만에 건넌 기록도 있어요.',
  changkkol: '흔히 「한치」라고 불러요. 다리가 한 치(약 3 cm)밖에 안 될 만큼 짧다고 해서 붙은 이름이라고 전해져요.',
  galchi: '꼬리지느러미와 배지느러미가 없고, 몸이 칼처럼 길어요. 몸을 덮은 은빛 가루는 예전에 가짜 진주를 만드는 데 썼어요.',
  neopchi: '흔히 「광어」라고 불러요. 두 눈이 몸 왼쪽에 있어서, 눈이 오른쪽에 있는 문치가자미와 「좌광우도」로 가려요.', // 가자미 무리 전체로 넓히지 않음 (Codex 189차)
  chammuneo: '심장이 셋이고 피는 파란색이에요. 서해와 남해에 살고, 「돌문어」라고도 불러요.',
  bangeo: '떼를 지어 넓은 바다를 오가요. 어린 방어는 바다에 떠다니는 해초 밑에 모여 살아요.',
  daemuneo: '세계에서 가장 큰 문어예요. 우리나라에서는 차가운 동해에 살고, 3 m 가까이 자라요.',
  busiri: '방어와 아주 닮았어요. 방어는 가슴지느러미와 배지느러미 끝이 거의 나란하고, 부시리는 배지느러미 끝이 더 뒤쪽에 있어요.',
};
/** 안 낚은 칸 힌트 — 별마다 (지금 자리 몫 SPOTS.w 그대로) · 남은 수는 쓰지 않는다 */
export const DEX_HINT = {
  1: '물가에서 자주 보여요.',
  2: '물가와 수초 밭에서 보여요.',
  3: '수초 밭이나 깊은 곳에서 만나요.',
  4: '깊은 곳에 살아요.',
  5: '깊은 곳에서 아주 가끔 나와요.',
};
/** 🏞️ 강 물고기 안 낚은 칸 힌트 (v368 — 강 자리 몫은 저수지와 같아서 자리 이름만 바꿈) */
export const DEX_HINT_RIVER = {
  1: '여울에서 자주 보여요.',
  2: '여울과 바위 밑에서 보여요.',
  3: '바위 밑이나 깊은 소에서 만나요.',
  4: '깊은 소에 살아요.',
  5: '깊은 소에서 아주 가끔 나와요.',
};
/** 🌊 바다 물고기 안 낚은 칸 힌트 (v369 — 바다 자리 몫도 저수지와 같아서 자리 이름만 바꿈) */
export const DEX_HINT_SEA = {
  1: '방파제 안쪽에서 자주 보여요.',
  2: '방파제 안쪽과 테트라포드에서 보여요.',
  3: '테트라포드나 먼 바다에서 만나요.',
  4: '먼 바다에 살아요.',
  5: '먼 바다에서 아주 가끔 나와요.',
};
/** 🚤 배 낚시 안 낚은 칸 힌트 (v386 원고 — 배 포인트 몫도 저수지와 같아서 포인트 이름만 바꿈) */
export const DEX_HINT_BOAT = {
  1: '모래 바닥에서 자주 보여요.',
  2: '모래 바닥과 물속 바위에서 보여요.',
  3: '물속 바위나 깊은 바다에서 만나요.',
  4: '깊은 바다에 살아요.',
  5: '깊은 바다에서 아주 가끔 나와요.',
};
/** 🛳️ 섬 둘레 바다 · 🚢 먼 큰 바다 안 낚은 칸 힌트 (v498) */
export const DEX_HINT_ISLET = {
  1: '갯바위 앞에서 자주 보여요.',
  2: '갯바위 앞과 바닷말 숲에서 보여요.',
  3: '바닷말 숲이나 섬 뒤 깊은 곳에서 만나요.',
  4: '섬 뒤 깊은 곳에 살아요.',
  5: '섬 뒤 깊은 곳에서 아주 가끔 나와요.',
};
export const DEX_HINT_OCEAN = {
  1: '배 옆에서 자주 보여요.',
  2: '배 옆과 떠다니는 통나무 둘레에서 보여요.',
  3: '떠다니는 통나무 둘레나 깊고 푸른 바다에서 만나요.',
  4: '깊고 푸른 바다에 살아요.',
  5: '깊고 푸른 바다에서 아주 가끔 나와요.',
};
const HINT_OF = { lake: DEX_HINT, river: DEX_HINT_RIVER, sea: DEX_HINT_SEA, boat: DEX_HINT_BOAT, islet: DEX_HINT_ISLET, ocean: DEX_HINT_OCEAN };
/** 📸 사진만 찍고 놓아주는 물고기 카드 말 (v368 — 어름치) */
export const PHOTO_SAY = '우리나라에만 사는 천연기념물이라 놓아줘요.';
/**
 * 도감 칸 (순수 · 그리는 차례 = SPECIES 차례 — 저수지 16 → 강 8 → 바다 9 → 배 11 → 섬 둘레 6 → 먼 바다 6) — 낚은 칸 { caught: true, n, best, d, intro } · 안 낚은 칸 { caught: false, hint }
 * home = 낚시터(화면이 나눠 그린다 · 강·바다·배는 열린 뒤에만) · photo = 📸 사진만 찍고 놓아주는 물고기 · soft = 🐙 문어 무리(v386 — 'octo' | 'squid' | '')
 */
export function dexRows(raw) {
  const lk = lakeOf(raw);
  return SPECIES.map((sp) => {
    const e = lk.dex[sp.key];
    const base = { key: sp.key, ko: sp.ko, star: sp.star, alien: !!sp.alien, home: sp.home, photo: !!sp.photo, soft: sp.soft || '' };
    const hint = (HINT_OF[sp.home] || DEX_HINT)[sp.star] || '';
    return e ? { ...base, caught: true, n: e.n, best: e.best, d: e.d, intro: INTRO[sp.key] || '' } : { ...base, caught: false, hint };
  });
}

// ───────────── 하루 기록 칸 (db daily — 병합은 큰 쪽) ─────────────

/** 과목 → 그날 낸 문제·맞힌 문제 칸 */
export const FISH_DAY_Q = { math: ['fishMathQ', 'fishMathOk'], english: ['fishEnQ', 'fishEnOk'], korean: ['fishKorQ', 'fishKorOk'], nonsul: ['fishNsQ', 'fishNsOk'] };
/** 그날 맞힌 문제 (자리 열기용) */
export function okOfDay(daily) {
  return SUBJECTS.reduce((a, s) => a + nz(daily && daily[FISH_DAY_Q[s][1]]), 0);
}
/** 그날 🐟 물고기 수학 낸·맞힌 칸 (v367 — 수학 칸 안에 든 몫 · 따로 더하지 않는다) */
export const FISH_FM_Q = ['fishFmQ', 'fishFmOk'];
/** 그날 🏞️ 강에서 낚은 마리 칸 (v368 — fishCatch 안에 든 몫) */
export const FISH_RIVER = 'fishRiver';
/** 그날 🌊 바다에서 낚은 마리 칸 (v369 — fishCatch 안에 든 몫) */
export const FISH_SEA = 'fishSea';
/** 그날 🚤 배에서 낚은 마리 칸 (v386 — fishCatch 안에 든 몫) */
export const FISH_BOAT = 'fishBoat';
/** 그날 🛳️ 섬 둘레 바다 · 🚢 먼 큰 바다에서 낚은 마리 칸 (v498 — fishCatch 안에 든 몫) */
export const FISH_ISLET = 'fishIslet';
export const FISH_OCEAN = 'fishOcean';
/** 물가 → 그날 마리 칸 (저수지는 따로 안 센다) */
export const FISH_PLACE = { river: FISH_RIVER, sea: FISH_SEA, boat: FISH_BOAT, islet: FISH_ISLET, ocean: FISH_OCEAN };
/** 그날 2·3단계 문제로 낸·맞힌 칸 (v378 — 과목 칸 안에 든 몫 · 1단계는 나머지 · 못 만들어 내려간 문제는 실제 낸 단계로 센다) */
export const FISH_LV_Q = { 2: ['fishLv2Q', 'fishLv2Ok'], 3: ['fishLv3Q', 'fishLv3Ok'], 4: ['fishLv4Q', 'fishLv4Ok'] }; // 4 = 🎬 영어 대사 빈칸 (v416)
/** 그날 🔁 다시 풀기로 낸·맞힌 칸 (v387 — 수학 칸 안에 든 몫) */
export const FISH_REDO_Q = ['fishRedoQ', 'fishRedoOk'];
/** 그날 ✍️ 숫자판으로 직접 쓴 수학 — 낸·맞힌·🤷 모르겠어요 칸 (v418 — 수학 칸 안에 든 몫) */
export const FISH_PAD_Q = ['fishPadQ', 'fishPadOk', 'fishPadIdk'];
/** 그날 「이미 배운 수학」 차례 줄에서 넘긴 자리 (v418 — 숫자로 못 내 건너뛴 칸까지 · 다시 열면 그 뒤부터 · 📤엔 안 씀 · Codex 221차) */
export const FISH_MATH_AT = 'fishMathAt';
/** 그날 🥅 뜰채에서 못 푼 숫자판 수학을 같은 칸·다른 수로 한 번 더 낸 수 (v419 — 수학 칸 안의 몫 · 다시 열 때 차례 자리에서 뺀다) */
export const FISH_AGAIN_Q = 'fishAgainQ';
/** 그날 💡 푸는 법을 보고 푼 숫자판 수학 — 낸·맞힌 (v486 — 수학 칸 안의 몫 · ✍️ 직접 쓰기 칸·과목 단계 셈에서는 뺀다) */
export const FISH_TIP_Q = ['fishTipQ', 'fishTipOk'];
export const AGAIN_BADGE = '🔁 숫자만 바꿔 한 번 더';
/** 그날 ③ 챔질 수 · 그 가운데 ⚡ 빠른 챔질(깊이 걸림) 수 (v477 — 바늘 걸기 문제 대신 손맛) */
export const FISH_HOOK = ['fishHookN', 'fishHookFast'];
/** 그날 🥅 뜰채에서 써서 두 번 틀려 풀이를 보고 넘어간 수 (v477) */
export const FISH_NET_FREE = 'fishNetFree';
/** 그날 🎯 오늘의 대물을 낚았나 (v477 — 0·1) */
export const FISH_BIG = 'fishBig';
/** 하루 기록 칸 — 🔮 신비한 생물을 만났나 (0·1 · v484) */
export const FISH_MYTH = 'fishMyth';
/**
 * 🥅 뜰채에서 숫자판 수학을 못 풀면 다음 문제도 수학 (v419 — 2026-11-12 아버님 「추천대로」 · 🤷 하고 다른 과목 보기를 찍어 넘길 수 있던 길) — 순수
 * owe = null | { again } · 수학을 맞히면 null · 뜰채에서 숫자판 수학을 틀리거나 🤷 → 배운 칸(m:)이면 같은 칸·다른 수(again) ·
 * 그 한 번 더도 못 풀었거나 🐟 물고기 수학이면 다른 수학(again null) · 그 밖의 답은 owe 그대로
 */
/**
 * 🥅 뜰채가 한 걸음 다가오나 (v419 Codex 222차 P2-3 · 순수) — ok = ask 결과(true · false · null 문제 없음) · owe = 답한 뒤의 netOwe ·
 * 못 푼 수학이 남았으면 수학을 맞혀야만(수학을 못 만들어 다른 과목을 맞혀도 안 다가옴) · 문제 없음(null)은 빚이 없을 때만 예전처럼 다가옴
 */
export function netGain(ok, owe) {
  return ok !== false && !owe;
}
export const NET_MATH_FIRST = '🔢 수학을 맞혀야 뜰채가 다가와요';
/**
 * v477(품질 점검 ④ 「추천대로」): owe.tries = 숫자판에 써서 틀린 수(how 'typed'만 — 🤷 모르겠어요는 안 셈) ·
 * NET_TRIES번 써서 틀리면 풀이를 읽은 뒤(「알겠어요」) 뜰채가 다가간다(netFree — 맞힐 때까지 수학만 이어지던 것) · 🤷로 다른 과목에 넘기는 길은 그대로 막힘
 */
export const NET_TRIES = 2;
export const NET_FREE = '🥅 풀이를 봤으니 이번엔 뜰채가 다가가요';
export function netOwe(owe, stage, subj, q, ok, how = '') {
  if (subj === 'math' && ok) return null;
  if (stage !== 'net' || subj !== 'math' || ok || !q || !q.pad) return owe || null;
  const id = String(q.id || '');
  const tries = nz(owe && owe.tries) + (how === 'typed' ? 1 : 0);
  return { again: !q.again && /^m:[A-Za-z0-9_.-]{1,40}$/.test(id) ? { id, lv: q.lv, qk: q.qk } : null, tries };
}
/** 써서 NET_TRIES번 틀렸나 (v477) — 그러면 창이 빚을 풀고 한 걸음 다가간다 */
export function netFree(owe) {
  return !!owe && nz(owe.tries) >= NET_TRIES;
}
/**
 * 🔢 낚시터 「이미 배운 수학」 한 문제의 칸별 기록 줄 (v377 — 2026-11-01 기본안 「추천대로」) — 'frac.add|1|시각36진수+무작위' · 문제 id가 m:칸이 아니면 ''
 * (줄마다 달라 합집합 병합에서 같은 문제를 두 번 세지 않는다 · 🐟 물고기 수학은 칸이 없어 안 적는다)
 */
export function fishMathKey(qid, ok, now, rand = Math.random) {
  const m = /^m:([A-Za-z0-9_.-]{1,40})$/.exec(String(qid || ''));
  if (!m) return '';
  return `${m[1]}|${ok ? 1 : 0}|${Math.max(0, Math.floor(Number(now) || 0)).toString(36)}${Math.floor((Number(rand()) || 0) * 1296).toString(36).padStart(2, '0')}`;
}
/** 칸별로 묶기 — [{ id, ok, n }] 틀린 것이 많은 칸부터(같으면 낸 수가 많은 칸) · 이상한 줄은 버림 */
export function fishMathByConcept(keys) {
  const by = new Map();
  for (const k of Array.isArray(keys) ? keys : []) {
    const m = /^([A-Za-z0-9_.-]{1,40})\|([01])\|[0-9a-z]+$/.exec(String(k || ''));
    if (!m) continue;
    const g = by.get(m[1]) || { id: m[1], ok: 0, n: 0 };
    g.n += 1;
    g.ok += Number(m[2]);
    by.set(m[1], g);
  }
  return [...by.values()].sort((a, b) => (b.n - b.ok) - (a.n - a.ok) || b.n - a.n || (a.id < b.id ? -1 : 1));
}

// ───────────── 🔁 틀린 수학 칸 다시 풀기 (v387) ─────────────

/** 다시 풀기 차례 — 1 같은 날(다음 물고기) · 2 다음 낚시 날(처음) */
export const REDO_SAME = 1;
export const REDO_NEXT = 2;
/** 다음 날 몫은 많아야 이만큼 (하루치가 밀려 낚시가 다시 풀기로만 채워지지 않게) */
export const REDO_NEXT_MAX = 12;
/** 카드 머리(같은 날 · 다음 낚시 날 — Codex 190차) · 다시 맞혔을 때 (셈 없음) */
export const REDO_BADGE = '🔁 아까 그 문제, 다시 한 번!';
export const REDO_BADGE_NEXT = '🔁 지난번 그 문제, 다시 한 번!';
export const REDO_OK = '🔁 이번엔 맞혔어요!';
export const redoBadge = (step) => (step === REDO_NEXT ? REDO_BADGE_NEXT : REDO_BADGE);
const CONCEPT_RE = /^[A-Za-z0-9_.-]{1,40}$/;
/** 다시 풀기 한 줄 'frac.add|1|0|시각36진수+무작위' — 칸 | 차례 | 맞음 0·1 (fishMathKey처럼 줄마다 달라 합집합에서 두 번 안 셈) · 칸이나 차례가 이상하면 '' */
export function redoKey(id, step, ok, now, rand = Math.random) {
  if (!CONCEPT_RE.test(String(id || '')) || (step !== REDO_SAME && step !== REDO_NEXT)) return '';
  return `${id}|${step}|${ok ? 1 : 0}|${Math.max(0, Math.floor(Number(now) || 0)).toString(36)}${Math.floor((Number(rand()) || 0) * 1296).toString(36).padStart(2, '0')}`;
}
/** 다시 풀기 줄 읽기 → [{ id, step, ok }] · 이상한 줄은 버림 */
export function redoRows(keys) {
  const out = [];
  for (const k of Array.isArray(keys) ? keys : []) {
    const m = /^([A-Za-z0-9_.-]{1,40})\|([12])\|([01])\|[0-9a-z]+$/.exec(String(k || ''));
    if (m) out.push({ id: m[1], step: Number(m[2]), ok: m[3] === '1' });
  }
  return out;
}
/** 문제 글 지문 — 짧은 36진수(같은 글이면 같음) · 다시 풀기가 똑같은 문제를 피하려고 (Codex 190차 — 다시 열어도 알게 하루 기록에 적음) */
export function qFingerprint(text) {
  const s = String(text || '');
  if (!s) return '';
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
/** 틀린 배운 칸 한 줄 'frac.add|2|지문|시각' — 칸 | 그 문제의 단계 | 그 문제 글 지문 (fishRedoWait · 다시 열어도 같은 단계·다른 문제로) · 이상하면 '' */
export function waitKey(id, lv, fp, now, rand = Math.random) {
  if (!CONCEPT_RE.test(String(id || ''))) return '';
  const l = [1, 2, 3].includes(lv) ? lv : 1;
  const f = /^[0-9a-z]{1,8}$/.test(String(fp || '')) ? fp : '';
  return `${id}|${l}|${f}|${Math.max(0, Math.floor(Number(now) || 0)).toString(36)}${Math.floor((Number(rand()) || 0) * 1296).toString(36).padStart(2, '0')}`;
}
/** 틀린 칸 줄 읽기 → Map 칸 → { lv, avoid } (그날 처음 틀린 것) · 이상한 줄은 버림 */
export function waitInfo(keys) {
  const best = new Map();
  for (const k of Array.isArray(keys) ? keys : []) {
    const m = /^([A-Za-z0-9_.-]{1,40})\|([123])\|([0-9a-z]{0,8})\|([0-9a-z]{3,})$/.exec(String(k || ''));
    if (!m) continue;
    const at = parseInt(m[4].slice(0, -2), 36) || 0;
    if (!best.has(m[1]) || at < best.get(m[1]).at) best.set(m[1], { lv: Number(m[2]), avoid: m[3], at });
  }
  return new Map([...best.entries()].map(([id, x]) => [id, { lv: x.lv, avoid: x.avoid }]));
}
/** 그날 배운 수학 칸 가운데 틀린 칸 — 처음 틀린 때 차례 · 한 번씩 (fishMathKeys 줄 '칸|0|시각') */
export function wrongIds(keys) {
  const first = new Map();
  for (const k of Array.isArray(keys) ? keys : []) {
    const m = /^([A-Za-z0-9_.-]{1,40})\|0\|([0-9a-z]{3,})$/.exec(String(k || ''));
    if (!m) continue;
    const at = parseInt(m[2].slice(0, -2), 36) || 0;
    if (!first.has(m[1]) || at < first.get(m[1])) first.set(m[1], at);
  }
  return [...first.entries()].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).map((e) => e[0]);
}
/** 그날 다음 날 다시 풀기까지 틀린 칸 (📊 「거듭 틀린 칸」) */
export function stuckIds(d) {
  return [...new Set(redoRows(d && d.fishRedoKeys).filter((r) => r.step === REDO_NEXT && !r.ok).map((r) => r.id))];
}
/**
 * 창을 열 때 다시 풀기 계획 (순수) → { next, same, done, meta }
 *   next = 다음 낚시 날 몫 — 오늘 앞 7일의 낚시 날을 옛날부터 훑어, 같은 날 다시 풀기도 틀렸거나 틀렸는데 다시 풀 틈 없이 끝난 칸을 「빚」으로 들고 가다가
 *   다음 날 다시 풀기(2)를 한 날(맞든 틀리든) 지움 — 아직 안 푼 빚은 다음 날로 이어 감(Codex 190차 #1 — 가장 가까운 날만 보면 하나만 풀고 닫은 날 남은 칸이 사라졌다) ·
 *   하루 REDO_NEXT_MAX까지(오늘 이미 낸 다음 날 몫을 빼고 — #3)
 *   same = 오늘 틀렸는데 아직 다시 안 푼 칸(앞 창에서 틀린 것 — 이미 다음 물고기가 지났다) · done = 오늘 이미 다시 푼 칸(오늘은 더 안 냄)
 *   meta = 칸 → { lv, avoid } 그 칸을 처음 틀린 문제의 단계·글 지문(fishRedoWait — #2 · 없으면 1단계·피할 글 없음)
 *   한 칸은 하루 한 번만 다시 낸다 · 다음 날 다시 풀기(2)를 마친 칸은 그걸로 끝
 *   allow = 지금 낼 수 있는 칸(Set — 「이미 배운 수학」 원천 keys · v439) · 없으면 다 — 밖의 칸(🥚·🌱 쉬는 학년)은 next·same에서 빼되 빚은 그대로
 *   (다음 날 몫 REDO_NEXT_MAX 자리를 못 낼 칸이 막지 않게 · 🌱를 끄면 7일 안의 빚은 돌아온다)
 */
export function redoPlan(days, today, allow = null) {
  const can = (id) => !(allow instanceof Set) || allow.has(id);
  const t = dayIndex(today);
  const list = (Array.isArray(days) ? days : []).filter((r) => r && r.date);
  const mine = list.find((r) => r.date === today) || null;
  const rowsToday = redoRows(mine && mine.fishRedoKeys);
  const doneToday = new Set(rowsToday.map((r) => r.id));
  const nextToday = new Set(rowsToday.filter((r) => r.step === REDO_NEXT).map((r) => r.id)).size;
  const prev = list
    .filter((r) => { const i = dayIndex(r.date); return Number.isFinite(i) && Number.isFinite(t) && i < t && i >= t - 7; })
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const owed = new Map(); // 칸 → { lv, avoid } (넣은 차례 = 다음 날 차례)
  for (const r of prev) {
    const rows = redoRows(r.fishRedoKeys);
    for (const x of rows) if (x.step === REDO_NEXT) owed.delete(x.id);
    const redone = new Set(rows.map((x) => x.id));
    const info = waitInfo(r.fishRedoWait);
    const failed = rows.filter((x) => x.step === REDO_SAME && !x.ok).map((x) => x.id);
    const missed = wrongIds(r.fishMathKeys).filter((id) => !redone.has(id));
    for (const id of [...failed, ...missed]) if (!owed.has(id)) owed.set(id, info.get(id) || { lv: 1, avoid: '' });
  }
  const room = Math.max(0, REDO_NEXT_MAX - nextToday);
  const nextAll = [...owed.keys()].filter((id) => !doneToday.has(id) && can(id));
  const next = nextAll.slice(0, room);
  const infoToday = waitInfo(mine && mine.fishRedoWait);
  const same = wrongIds(mine && mine.fishMathKeys).filter((id) => !doneToday.has(id) && !next.includes(id) && can(id));
  const meta = {};
  for (const id of next) meta[id] = owed.get(id);
  for (const id of same) meta[id] = infoToday.get(id) || { lv: 1, avoid: '' };
  return { next, same, done: [...doneToday], meta };
}
/**
 * 창 하나 동안의 다시 풀기 차례 (순수 · 상태는 안에) — plan = redoPlan
 *   at(n) 지금 물고기 번호(던질 때마다 늘어남) · take(n) 이 물고기의 첫 수학 차례면 낼 칸 { id, step, lv, avoid } | null(물고기마다 하나 · 이번 물고기에서 틀린 칸은 다음 물고기부터 ·
 *   꺼낸 칸은 못 만들어도 다시 안 넣는다) · wrong(id, lv, avoid) 지금 물고기에서 배운 칸을 틀림 — 오늘 아직 안 낸 칸이면 다음 물고기에 같은 단계로(avoid = 틀린 문제 글 지문 · 똑같은 문제는 피함)
 *   계획 몫은 meta의 단계·지문으로 (Codex 190차 #2)
 */
export function redoQueue(plan) {
  const p = plan || {};
  const m = (id) => { const x = p.meta && hasOwn(p.meta, id) ? p.meta[id] : null; return { lv: x && [1, 2, 3].includes(x.lv) ? x.lv : 1, avoid: x && x.avoid ? String(x.avoid).slice(0, 12) : '' }; };
  const due = [...(p.next || []).map((id) => ({ id, step: REDO_NEXT, ...m(id), from: -1 })), ...(p.same || []).map((id) => ({ id, step: REDO_SAME, ...m(id), from: -1 }))];
  const used = new Set([...(p.next || []), ...(p.same || []), ...(p.done || [])]);
  let fish = 0;
  let took = -1;
  const at = (n) => { const v = Math.floor(Number(n)); if (Number.isFinite(v)) fish = v; };
  return {
    at,
    take(n) {
      if (n !== undefined) at(n);
      if (took === fish) return null;
      const i = due.findIndex((x) => x.from < fish);
      if (i < 0) return null;
      took = fish;
      const [x] = due.splice(i, 1);
      return { id: x.id, step: x.step, lv: x.lv, avoid: x.avoid || '' };
    },
    wrong(id, lv = 1, avoid = '') {
      if (!CONCEPT_RE.test(String(id || '')) || used.has(id)) return false;
      used.add(id);
      due.push({ id, step: REDO_SAME, lv: [1, 2, 3].includes(lv) ? lv : 1, from: fish, avoid: String(avoid || '').slice(0, 12) });
      return true;
    },
    left: () => due.map((x) => x.id),
  };
}

// ───────────── 🎚️ 과목 단계 (v387) ─────────────

/** 과목 단계를 바꾸려면 지금 단계로 쌓인 문제 수 · 올림(넘게 맞힘)·내림(아래) 비율 · 위아래 끝 */
export const STEP_NEED = 30;
export const STEP_UP = 0.9;
export const STEP_DOWN = 0.6;
export const STEP_MAX = 2;
const SUBJ_KO = { math: '수학', english: '영어', korean: '국어', nonsul: '논술' };
const STEP_RE = /^(math|english|korean|nonsul):(-2|-1|0|1|2)$/;
const TOP_RE = /^top:(math|english|korean|nonsul)$/;
/** 그날 기록의 과목 단계 { 과목: 단계 } — fishSteps 줄 'english:1' (적힌 과목만 · 같은 과목이 둘이면 앞의 것) */
export function stepsOfDay(d) {
  const out = {};
  for (const k of Array.isArray(d && d.fishSteps) ? d.fishSteps : []) {
    const m = STEP_RE.exec(String(k || ''));
    if (m && !hasOwn(out, m[1])) out[m[1]] = Number(m[2]);
  }
  return out;
}
/** 그날 「맨 위 단계도 쉬움」 과목 (fishSteps 'top:english') */
export function topsOfDay(d) {
  const out = [];
  for (const k of Array.isArray(d && d.fishSteps) ? d.fishSteps : []) {
    const m = TOP_RE.exec(String(k || ''));
    if (m && !out.includes(m[1])) out.push(m[1]);
  }
  return out;
}
/**
 * 오늘 과목 단계 (순수) → { steps: { 과목: −2~2 }, write: [오늘 적을 줄], up: [오른 과목] }
 * 오늘 기록에 적힌 과목은 그대로(하루 한 번 — 처음 연 때 정함) · 안 적힌 과목만 셈:
 *   지난 단계 = 오늘 앞의 가장 가까운 날에 적힌 단계(없으면 0) · 오늘 앞 7일 안에서 그 단계로 낚시한 날들(가까운 날부터 · 다른 단계 날에서 멈춤 ·
 *   단계가 안 적힌 날은 낚시 문제가 있으면 0단계 날, 없으면 건너뜀)의 그 과목 낸·맞힌 수 → STEP_NEED 넘게 쌓였을 때만 바꿈
 *   맨 위(+STEP_MAX)에서도 STEP_UP 넘게 맞히면 'top:과목'도 적는다(📊 「맨 위 단계도 쉬움」)
 */
export function subjectSteps(days, today) {
  const t = dayIndex(today);
  const list = (Array.isArray(days) ? days : []).filter((r) => r && r.date);
  const have = stepsOfDay(list.find((r) => r.date === today));
  const prev = list
    .filter((r) => { const i = dayIndex(r.date); return Number.isFinite(i) && Number.isFinite(t) && i < t; })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const fished = (r) => SUBJECTS.some((s) => nz(r[FISH_DAY_Q[s][0]]) > 0);
  const steps = {};
  const write = [];
  const tops = [];
  const up = [];
  for (const s of SUBJECTS) {
    if (hasOwn(have, s)) { steps[s] = have[s]; continue; }
    let cur = 0;
    for (const r of prev) { const st = stepsOfDay(r); if (hasOwn(st, s)) { cur = st[s]; break; } }
    let q = 0;
    let ok = 0;
    for (const r of prev) {
      if (dayIndex(r.date) < t - 7) break;
      const st = stepsOfDay(r);
      if (!hasOwn(st, s) && !fished(r)) continue;
      if ((hasOwn(st, s) ? st[s] : 0) !== cur) break;
      q += nz(r[FISH_DAY_Q[s][0]]) - (s === 'math' ? nz(r[FISH_TIP_Q[0]]) : 0); // 💡 도움을 받은 답은 단계 셈에 안 넣는다 (v486)
      ok += nz(r[FISH_DAY_Q[s][1]]) - (s === 'math' ? nz(r[FISH_TIP_Q[1]]) : 0);
    }
    let next = cur;
    if (q >= STEP_NEED) {
      if (ok > q * STEP_UP) next = Math.min(STEP_MAX, cur + 1);
      else if (ok < q * STEP_DOWN) next = Math.max(-STEP_MAX, cur - 1);
      if (cur === STEP_MAX && ok > q * STEP_UP) tops.push(s);
    }
    steps[s] = next;
    if (next > cur) up.push(s);
    write.push(`${s}:${next}`);
  }
  return { steps, write: write.length ? [...write, ...tops.map((s) => `top:${s}`)] : [], up };
}
/** 과목 단계 → 하루 기록 줄 (네 과목 모두 · 이상한 값은 0) — 자정을 넘겨 낚을 때 새 날에도 적는다 (Codex 190차 #5) */
export function stepLines(steps) {
  return SUBJECTS.map((s) => {
    const v = steps && hasOwn(steps, s) ? steps[s] : 0;
    return `${s}:${Number.isInteger(v) && Math.abs(v) <= STEP_MAX ? v : 0}`;
  });
}
/** 과목마다 맨 위 문제 단계 (v416 — 🔶 영어만 4 🎬 대사 빈칸 · 나머지 3) */
export const LV_TOP = { english: 4 };
export function lvTop(subj) {
  return hasOwn(LV_TOP, subj) ? LV_TOP[subj] : 3;
}
/** 문제 단계 = 물고기 단계 + 과목 단계 (1~맨 위 안 — top은 lvTop · 3·4 밖이면 3) */
export function stepLevel(base, step, top = 3) {
  const b = [1, 2, 3].includes(base) ? base : 1;
  const s = Number.isInteger(step) ? step : 0;
  return Math.min(top === 4 ? 4 : 3, Math.max(1, b + s));
}
/** 오른 과목 → 낚시터를 열 때 한 줄 ('' = 없음 · 셈 없음) */
export function stepUpLine(subjs) {
  const ko = (Array.isArray(subjs) ? subjs : []).filter((s) => hasOwn(SUBJ_KO, s)).map((s) => SUBJ_KO[s]);
  if (!ko.length) return '';
  return ko.length === 1 ? `⬆️ ${ko[0]} 실력이 늘었어요! 이제 한 단계 위 ${ko[0]} 문제가 나와요` : `⬆️ ${ko.join('·')} 실력이 늘었어요! 이제 한 단계 위 문제가 나와요`;
}
/** 📤 사용 기록 한 줄 (순수 · 없으면 '') — 낚시 시간 · 잡은 마리(그 가운데 🏞️ 강 · 🌊 바다 · 🚤 배) · 과목마다 맞힌/낸(수학은 그 안의 🐟 물고기 수학도) · 🐋 2·3·4단계 맞힌/낸(v378 · 4는 v416) · 🔁 다시 풀기 맞힌/낸(v387) · 🔢 배운 칸별(v377) · 거듭 틀린 칸·🎚️ 과목 단계(v387) · 🔒 더 준 분 */
export function lakeDayLine(d, fmtMin) {
  const f = typeof fmtMin === 'function' ? fmtMin : (s) => `${Math.round(nz(s) / 60)}분`;
  const asked = SUBJECTS.filter((s) => nz(d && d[FISH_DAY_Q[s][0]]) > 0);
  if (!nz(d && d.fishSec) && !nz(d && d.fishCatch) && !asked.length && !nz(d && d.fishBonus)) return '';
  const KO = { math: '수학', english: '영어', korean: '국어', nonsul: '논술' };
  // 수학 칸 안의 몫 — 🐟 물고기 수학 · ✍️ 직접 쓰기(v418 · 🤷 모르겠어요 수) · 🔁 뜰채에서 숫자만 바꿔 한 번 더 낸 수(v419)
  const fm = (s) => {
    if (s !== 'math') return '';
    const parts = [nz(d[FISH_FM_Q[0]]) ? `🐟 ${nz(d[FISH_FM_Q[1]])}/${nz(d[FISH_FM_Q[0]])}` : '', nz(d[FISH_PAD_Q[0]]) ? `✍️ 직접 쓰기 ${nz(d[FISH_PAD_Q[1]])}/${nz(d[FISH_PAD_Q[0]])} · 🤷 ${nz(d[FISH_PAD_Q[2]])}` : '', nz(d[FISH_AGAIN_Q]) ? `🔁 뜰채 한 번 더 ${nz(d[FISH_AGAIN_Q])}` : '', nz(d[FISH_NET_FREE]) ? `🥅 두 번 써서 틀려 넘김 ${nz(d[FISH_NET_FREE])}` : ''].filter(Boolean);
    return parts.length ? `(${parts.join(' · ')})` : '';
  };
  const q = asked.map((s) => `${KO[s]} ${nz(d[FISH_DAY_Q[s][1]])}/${nz(d[FISH_DAY_Q[s][0]])}${fm(s)}`).join(' · ');
  const away = [nz(d && d[FISH_RIVER]) ? `🏞️ 강 ${nz(d[FISH_RIVER])}` : '', nz(d && d[FISH_SEA]) ? `🌊 바다 ${nz(d[FISH_SEA])}` : '', nz(d && d[FISH_BOAT]) ? `🚤 배 ${nz(d[FISH_BOAT])}` : '', nz(d && d[FISH_ISLET]) ? `🛳️ 섬 둘레 ${nz(d[FISH_ISLET])}` : '', nz(d && d[FISH_OCEAN]) ? `🚢 먼 바다 ${nz(d[FISH_OCEAN])}` : ''].filter(Boolean);
  // v477 — 챔질 손맛을 쓴 날만(옛 날 줄은 그대로): 한 마리에 낸 문제(낸 문제 ÷ 낚은 마리 · 셀·끝내지 못한 물고기의 문제도 듦) · ⚡ 빠른 챔질 · 🎯 오늘의 대물
  const hookN = nz(d && d[FISH_HOOK[0]]);
  const allQ = SUBJECTS.reduce((a, s) => a + nz(d && d[FISH_DAY_Q[s][0]]), 0);
  const per = hookN && nz(d.fishCatch) ? ` · 한 마리에 문제 ${(allQ / nz(d.fishCatch)).toFixed(1)}` : '';
  const hk = hookN ? ` · ⚡ 빠른 챔질 ${nz(d[FISH_HOOK[1]])}/${hookN}` : '';
  const bg = nz(d && d[FISH_BIG]) ? ' · 🎯 오늘의 대물 낚음' : '';
  const my = nz(d && d[FISH_MYTH]) ? ' · 🔮 신비한 생물 만남' : '';
  const rv = `${away.length ? `(${away.join(' · ')})` : ''}${per}${hk}${bg}${my}`;
  const by = fishMathByConcept(d && d.fishMathKeys);
  const cm = by.length ? ` · 🔢 배운 칸별 ${by.slice(0, 8).map((g) => `${g.id} ${g.ok}/${g.n}`).join(' · ')}${by.length > 8 ? ` 외 ${by.length - 8}칸` : ''}` : '';
  const lvs = [2, 3, 4].filter((l) => nz(d && d[FISH_LV_Q[l][0]])).map((l) => `${l}단계 ${nz(d[FISH_LV_Q[l][1]])}/${nz(d[FISH_LV_Q[l][0]])}`);
  const lv = lvs.length ? ` · 🐋 큰 물고기 문제 ${lvs.join(' · ')}` : '';
  // v387 — 🔁 다시 풀기 · 거듭 틀린 칸 · 🎚️ 그날 과목 단계(0이 아닌 것) · 맨 위 단계도 쉬움
  const rd = nz(d && d[FISH_REDO_Q[0]]) ? ` · 🔁 다시 풀기 ${nz(d[FISH_REDO_Q[1]])}/${nz(d[FISH_REDO_Q[0]])}` : '';
  const stuck = stuckIds(d);
  const st = stepsOfDay(d);
  const moved = SUBJECTS.filter((s) => hasOwn(st, s) && st[s] !== 0).map((s) => `${SUBJ_KO[s]} ${st[s] > 0 ? '+' : '−'}${Math.abs(st[s])}`);
  const tops = topsOfDay(d).map((s) => SUBJ_KO[s]);
  const sl = `${stuck.length ? ` · 거듭 틀린 칸 ${stuck.join(' · ')}` : ''}${moved.length ? ` · 🎚️ 과목 단계 ${moved.join(' · ')}` : ''}${tops.length ? ` · ⬆️ ${tops.join('·')} 맨 위 단계도 쉬움` : ''}`;
  return `🎣 낚시터 ${f(d.fishSec)} · 물고기 ${nz(d.fishCatch)}마리${rv}${q ? ` · 맞힘/낸 문제 ${q}` : ''}${lv}${rd}${cm}${sl}${nz(d.fishBonus) ? ` · 🔒 부모 +${nz(d.fishBonus)}분` : ''}`;
}

function nz(v) {
  const n = Math.floor(Number(v) || 0);
  return n > 0 ? n : 0;
}
