// 🌀 쏙쏙! 파트너 모험 — 🎮 게임기 미니 게임 열여섯째 (v373 · 2026-10-31 아버님 「진우가 스위치로 하는 『별의 커비』 같은 게임」 → 여쭘
// (디스커버리 · 빨아들이기·날기·보스·친구 모두 좋아함 · 새 게임 · 60초 두 엄지) → 기본안 「추천대로」)
// 장르의 재미만 가져온다 — 원작의 캐릭터·이름·그림·소리·스테이지는 쓰지 않는다(공개 저장소) · 주인공은 🤝 파트너(없으면 내 캐릭터) ·
//   메카·찌리리공·피죤·열매는 🗺️ 대모험과 같은 세계
// 두 엄지 — 마당 왼쪽 반: 톡 폴짝 · 공중에서 꾹 둥실(누르는 동안 천천히 떠오르고, 떼면 천천히 내려온다)
//          마당 오른쪽 반: 꾹 빨아들이기(떼면 그침) · 입에 물었으면 누르는 순간 ⭐ 별 뱉기 · 능력이 있으면 누르는 순간 기술
// 능력은 포켓몬 타입 셋 — 가슴에 타입 그림이 붙은 능력 메카를 빨아들이면 바로 그 능력(삼키는 손짓 없음)
//   🔥 불꽃: 불꽃탄 — 🌿 덤불을 태운다 · ⚡ 전기: 몸 둘레 번개 + 앞의 첫 적에 번개 — 높이 나는 🛸 드론도 ·
//   🪨 바위: 돌이 되어 쿵(그동안 안 다침) → 내려앉으면 바위가 굴러가 금 간 바위를 깬다 · 🔥🪨⚡ 모두 보스가 굴린 것을 부순다(⭐ 별은 지나침)
//   능력이 없어도 빨아들이기·뱉기만으로 끝까지 — 능력은 숨은 ✨와 빠른 보스의 덤 · 능력 칸을 톡 하면 내려놓는다
// 저절로 천천히 걷는다(대모험의 절반) · 길 약 40초 → 🤖 로켓단 큰 메카(체력 20칸 · 30초 — 못 이기면 「도망갔다!」 · v450 전엔 10칸 · 20초) ·
//   길에는 목숨·게임 오버 없음 · 보스 싸움에서만 ❤️3(v450 — 다 잃으면 도망 · 🏅 없음 · 끝까지 한 판이라 다음 땅은 열린다)
//   (꽈당 1초 — 능력은 별이 되어 튀어나가고 3초 안에 빨아들이거나 닿으면 돌아온다 · 구덩이는 🐦 피죤) · 💰·스톤·경험치 없음(다른 게임과 같게)
// 1단계 = 빨아들이기·뱉기·능력 셋·둥실·보스 · 2단계(10-31 아버님 「다음 2단계 가자」 — 같은 v373에) =
//   🔒 로켓단 우리(한 판에 셋 · 별·기술·번개로 맞히면 열림 · 우리 앞에 늘 보통 메카 하나 = 뱉을 별) → 갇혔던 포켓몬이 친구가 되어 뒤따라옴(셋까지 ·
//   1·2세대 작은 포켓몬 20마리 가운데 · 도감엔 안 듦) → 🤖 보스에서 친구마다 한 번 몸통박치기(1칸) ·
//   🔴 큰 몬스터볼 머금기(디스커버리의 「머금기」를 우리 물건으로) — 빨아들이면 3초 동안 데굴데굴 빨리 굴러가며 메카·덤불·금 간 바위·우리를 부수고 연다(그동안 안 다침)
// 🌋 화산 (🌋 판 · 2026-11-29 아버님 「쏙쏙 다음 땅 기본안 만들어」 → 「추천대로」) — 💧 물(넷째 능력 · 둘째 조각 메카에서만 · 줄 선 것을 뚫는 물줄기) ·
//   🔥 불기둥(1.5초 켜짐 · 2.5초 꺼짐 · 켜진 때 닿으면 꽈당 + 그 기둥 꺼짐 · 💧로 끄면 ✨ · 벽이 아니다) · 용암 구덩이(엔진은 지금 구덩이 그대로)
//
// 위쪽(엔진)은 순수 — 시각(ms)과 rng만 받는다(길은 시작할 때 rng로 한 번 만든다 · node 시험이 가짜 시계로 끝까지) · 아래쪽(runSsok)이 화면
// 자리는 🗺️ 대모험과 같은 "칸"(화면 너비 100칸 · 높이 64칸 · y는 아래에서 위로 · 땅 윗면 8) · 누름은 다음 걸음(16ms)에 한다(s.act)
import { sfx, vibrate } from './sfx.js';
import { musicMode } from './gamesong.js';
import { ART as RUN_ART } from './gamerun.js';
import { FALLBACK as DIG_FALLBACK } from './gamedig.js';
import { ADV_W, ADV_H, GROUND, ME, ADV_ART, ART as ADV_DRAW } from './gameadv.js';
import { ssokWorld, ssokEndLine, ssokWinV, SSOK_TIERS, SSOK_TIER_MAX } from './ssokworld.js'; // 🌀 여섯 땅 (v440) — 땅 표(순수) · 땅을 안 넘기면 🌿 풀밭 = v373 판 그대로 · 🥈🥇 보스 단계(v464)

/** 한 판 길이(초) — 길 약 40초 + 🤖 보스 30초 (게임 목록에 적는 값 · 끝은 보스 · v450 보스 20 → 30초) */
export const SSOK_SEC = 70;
/** 앞으로 걷기(칸/초) — 🗺️ 대모험(26)의 절반: 빨아들이고 뱉을 틈 */
export const WALK_V = 13;
/** 뛰기 — 중력 · 처음 힘(톡 약 17칸) */
export const GRAVITY = 300;
export const JUMP_V = 100;
/** 🫧 둥실 — 누르는 동안 이 빠르기까지 천천히 오른다 · 거기까지 붙는 힘 · 떼면 이 빠르기로 천천히 내려온다 · 꼭대기(위 줄 아래) */
export const HOVER_UP = 16;
export const HOVER_ACC = 240;
export const FALL_SLOW = 9;
export const CEIL = ADV_H - ME.h - 6;
/** 뛰고 나서 꾹 누른 채 이만큼(ms) 지나면 둥실 — 톡(짧게)은 그냥 폴짝 */
export const PUFF_AFTER_MS = 220;
/** 발판 끝에서 떨어진 바로 뒤에도 폴짝(ms) */
export const COYOTE_MS = 100;
/** 꽈당 · 피죤이 구덩이에서 건너편으로 · 앞이 이만큼 막히면 피죤이 넘겨 줌 · 넘겨 주는 모습 (ms) */
export const STUMBLE_MS = 1000;
/** ❤️ 보스 싸움에서 맞은 뒤 꽈당이 끝나고도 깜빡이며 안 다치는 때(ms · v450) — 일어나자마자 굴러온 것에 또 맞지 않게 */
export const GRACE_MS = 1000;
export const RESCUE_MS = 1200;
export const HELP_MS = 2000;
export const HELP_ANIM_MS = 600;
/** 메카를 위에서 밟으면 튀어 오르는 힘 */
export const BOUNCE_V = 70;
/** 🌀 빨아들이기 — 바람이 닿는 앞(칸) · 위아래로 몸보다 이만큼 더 · 끌려오는 빠르기(칸/초) */
export const SUCK_LEN = 20;
export const SUCK_PAD = 3;
export const SUCK_V = 45;
/** 날아가는 것 — ⭐ 별 · 🔥 불꽃탄 · 🪨 굴러가는 바위 빠르기(칸/초) · 날아가는 끝(칸) · ⚡ 번개가 닿는 앞(칸) */
export const SPIT_V = 60;
export const FIRE_V = 55;
export const ROCK_V = 45;
export const SHOT_RANGE = 60;
export const ZAP_RANGE = 50;
/** ⚡ 몸 둘레 번개가 닿는 넓이(칸 — 몸 둘레로) */
export const ZAP_RING = 8;
/** 💧 물줄기 (🌋 판) — 빠르기(칸/초 · 가장 빠름) · 날아가는 끝(칸 — 싸움터에 선 입에서 보스까지 앞끝 37칸이라 닿는다) */
export const WATER_V = 70;
export const WATER_RANGE = 44;
/**
 * 🔥 불기둥 (🌋 판) — 켜짐·꺼짐(ms · 한 바퀴 4초 · 판 시작 t0부터 셈해 저장하지 않는다) ·
 * 화면 알림 — 켜짐·꺼짐이 끝나기 이만큼(ms) 전부터 모습만 바뀐다(판정은 그대로 · 그림 = 판정)
 */
export const FLAME = { on: 1500, off: 2500 };
export const FLAME_WARN_MS = 400;
/**
 * 🔥 잇달아 꽈당 막기 (🌋 판 · 내부 리뷰) — 켜진 기둥에 닿거나 🐦 피죤이 구덩이 건너편에 내려놓으면 그 앞 이만큼(칸) 안의 기둥도 꺼진다(김이 보인다 · 그림 = 판정)
 * (셋 줄에선 1초 꽈당만큼 늦어져 둘째 기둥이 아직 켜져 있어 안 누르는 판 25%가 두 번 넘어졌고 · 용암 구조 뒤 17칸 기둥은 누르는 때가 흩어진 아이에게 위상과 상관없이 40%쯤 닿았다)
 */
export const FLAME_CALM_LEN = 24;
/**
 * 기술 사이(ms — 🪨는 더 길게: 돌인 동안은 안 다쳐서, 짧으면 늘 돌이었다) · 🪨 돌인 동안(ms — 걷기는 그대로: 멈추면 바위를 잇달아 누를 때 판이 100초를 넘었다) ·
 * 공중에서 돌이 되면 떨어지는 빠르기
 */
export const MOVE_CD_MS = 600;
export const ROCK_CD_MS = 1200;
export const STONE_MS = 600;
export const STONE_FALL = 150;
/** 꽈당하거나 내려놓아 튀어나간 능력 별 — 이 안에(ms) 빨아들이거나 닿으면 돌아온다 */
export const LOST_MS = 3000;
/**
 * 능력 — 포켓몬 타입 · emoji는 떠오르는 글에만(🪨는 옛 기기 글꼴에 없을 수 있어 그림은 화면의 abIcon이 그린다) ·
 * 💧 물(🌋 판 — 기술 이름 물대포 · 화면엔 타입 이름 「물」)은 🌋 둘째 조각(hose) 메카에서만 — 줄 선 것을 뚫는 굵은 물줄기
 */
export const ABILITIES = {
  fire: { emoji: '🔥', ko: '불꽃' },
  elec: { emoji: '⚡', ko: '전기' },
  rock: { emoji: '', ko: '바위' },
  water: { emoji: '💧', ko: '물' },
};
/** 무작위로 고르는 능력 — 💧는 넣지 않는다(Object.keys로 두면 🌿·🌊 길의 능력 메카가 바뀐다 · 시험이 해시로 지킨다) */
const AB_IDS = ['fire', 'elec', 'rock'];
/** 물건 — 크기(칸) · ⭐ (움직이는 것은 빠르기도) · bolt/ball = 보스가 굴리는 볼트·찌리리공 · ab = 튀어나간 능력 별 */
export const SSOK_KINDS = {
  berry: { w: 5, h: 5, pts: 1 },
  gold: { w: 5, h: 5, pts: 3 },
  mecha: { w: 8, h: 8, pts: 2, v: 5 },
  drone: { w: 8, h: 5, pts: 2, v: 6 },
  volt: { w: 6, h: 6, pts: 0 },
  bush: { w: 7, h: 7, pts: 2 },
  crack: { w: 7, h: 7, pts: 2 },
  bolt: { w: 5, h: 5, pts: 0 },
  ball: { w: 6, h: 6, pts: 0 },
  hop: { w: 6, h: 6, pts: 0 }, // 💢 화난 보스가 굴리는 통통 튀는 공 (v450) — 큰 것과 같은 그림 · 못 빨아들인다
  aim: { w: 8, h: 5, pts: 0 }, // 🛸 🥈·🥇 보스의 노림탄 (v464) — 둥실 뜬 내 높이로 곧게 날아온다 · 그 땅 드론 그림 · 못 빨아들이고 ⚡ 고리·🔥🪨💧 탄으로도 못 부순다(피하기만 · 🪨 돌이 된 몸은 그대로 튕겨 냄)
  ab: { w: 6, h: 6, pts: 0 },
  star: { w: 5, h: 5 },
  fire: { w: 5, h: 4 },
  rock: { w: 6, h: 6 },
  water: { w: 8, h: 6 }, // 💧 물줄기 (🌋 판) — 🔥보다 굵게
  flame: { w: 4, h: 16, pts: 0 }, // 🔥 불기둥 (🌋 판) — 몸(9×11)보다 높게 · 기둥 ⭐0(💧로 끄면 ✨ 금 열매 ⭐3)
  cage: { w: 8, h: 10, pts: 3 }, // 🔒 로켓단 우리 — 그루터기처럼 막는다(밟고 넘을 수도) · 열면 친구 ⭐3
  mball: { w: 9, h: 9, pts: 0 }, // 🔴 큰 몬스터볼 — 길에 놓여 있다(막지 않는다) · 빨아들이면 머금고 데굴데굴
};
/** 🤝 친구가 될 포켓몬 — 1·2세대의 작은 포켓몬 20마리(앱 명단 ROSTER에 있는 것 · 이름도 같게 — 시험이 대조) · 한 판에 셋을 고른다 */
export const FRIENDS = [
  { id: 1, ko: '이상해씨' }, { id: 4, ko: '파이리' }, { id: 7, ko: '꼬부기' }, { id: 25, ko: '피카츄' }, { id: 35, ko: '삐삐' },
  { id: 39, ko: '푸린' }, { id: 43, ko: '뚜벅쵸' }, { id: 54, ko: '고라파덕' }, { id: 60, ko: '발챙이' }, { id: 79, ko: '야돈' },
  { id: 104, ko: '탕구리' }, { id: 133, ko: '이브이' }, { id: 152, ko: '치코리타' }, { id: 155, ko: '브케인' }, { id: 158, ko: '리아코' },
  { id: 161, ko: '꼬리선' }, { id: 172, ko: '피츄' }, { id: 175, ko: '토게피' }, { id: 179, ko: '메리프' }, { id: 183, ko: '마릴' },
];
/** 한 판의 우리 수 = 따라오는 친구 끝 */
export const FRIEND_MAX = 3;
/** 🤖 보스에서 친구 몸통박치기 — 처음(ms) · 친구 사이(ms) · 한 방(칸) */
export const FRIEND_HELP = { first: 2500, gap: 3500, dmg: 1 };
/** 🔴 머금고 굴러가는 동안(ms) · 빠르기(칸/초 — 걷기의 두 배 반 남짓 · 3초에 102칸) */
export const MOUTHFUL_MS = 3000;
export const BALL_V = 34;
/**
 * 🤖 보스 — 체력 칸 · 싸우는 시간(ms) · ⭐ 별 한 방(칸) · 기술 한 방(칸) · 이기면 ⭐ · 남은 이만큼(ms)마다 ⭐1 더 · 굴리는 사이(ms) · 첫 굴리기(ms) ·
 * 굴러오는 빠르기 · 크기 · 셋째마다 ⚡ 찌리리공(못 빨아들인다 — 폴짝·둥실로 넘는다) · 깎은 칸마다 ⭐1
 * 🌀 여섯 땅(v440): 🌿 풀밭 보스 = 이 수치 그대로 · 다른 땅은 ssokworld 땅 표의 boss로 덧씌워 길(stage.boss)에 싣는다 —
 *   s.boss는 싸움터에 들어선 뒤의 보스 상태라(그 전엔 null) 수치는 늘 s.stage.boss에서 읽는다(bossOf)
 * v450 어렵게(진우 「너무 쉽다」 — 별 다섯 번이면 끝 · 한 대도 안 맞음 → 아버님 「추천대로」):
 *   체력 10 → 20 · 시간 20 → 30초 · 이기면 ⭐10 → ⭐20 · 굴리기 1.5 → 1초 · 빠르기 20 → 28 · 못 빨아들이는 것 셋째마다 → 둘째마다 ·
 *   hearts = 보스 싸움에서만 ❤️ 수(다 잃으면 로켓단이 도망 — 🏅 없음 · 끝까지 한 판) · 💢 화남은 ANGRY
 * 친구 셋 + 별만(큰 것만 코앞 1칸에서 폴짝 · 🎾는 가만히): 🌿·🌊 17~19초 · 🌋 21초쯤 · 한 대도 안 맞음 — 🎾에도 폴짝하는 손은 ❤️를 다 잃는다 ·
 *   🔥 불꽃이면 10초쯤 · 굉장(🌊 ⚡ · 🌋 💧)이면 6초쯤 — 시험(ssok450)이 풀어 본다
 */
export const BOSS = { hp: 20, ms: 30000, star: 2, move: 1, win: 20, bonusMs: 5000, every: 1000, first: 1200, roll: 28, w: 20, h: 22, ballEvery: 2, hearts: 3 };
/**
 * 💢 화난 보스 (v450) — 체력이 처음의 at 이하로 깎이면 「화났다!」(한 번) · 그 뒤로 굴리는 사이(ms) · 못 빨아들이는 차례는 🎾 통통 튀는 공과 큰 것을 번갈아 ·
 * 튀는 공 처음 힘(칸/초 — 꼭대기 약 16칸: 내 키 11칸보다 높아 그 밑으로 지나가거나 폴짝 타이밍을 맞춰야)
 */
export const ANGRY = { at: 0.5, every: 800, hopV: 98 };
/**
 * 🥈🥇 보스 단계 (v464 · 12-20 아버님 「추천대로」 + 「하늘로 날아올라서 공격만 하니까 보스가 아래쪽만 공격 — 금방 깨더만」) —
 *   1 동 = 지금 보스(BOSS + 땅 덧씌움 그대로 · 이 표에 없음) · 그 땅에서 보스를 이기면 다음 판부터 한 단계(ssokworld ssokTier · 지면 그대로)
 *   hpMul = 체력·이기면 ⭐에 곱함(🌿·🌊 20 → 은 30 · 금 40 · 🌋 24 → 36 · 48) · ms 싸우는 시간 · every 굴리는 사이 · roll 빠르기 · angryEvery 💢 뒤 굴리는 사이 ·
 *   aim = 🛸 노림탄 — 굴리는 차례에 내가 둥실 떠 있으면 못 빨아들이는 차례(aimAll = 금은 모든 차례)를 그 높이 노림탄으로 · aimV 노림탄 빠르기
 * 재현(v463 엔진 · 가짜 손): ⚡를 들고 공중에 떠서 번개만 누르면 🌿 9.9초 · 🌊 5.6초 · 🌋 12.3초에 20판 모두 한 대도 안 맞고 이겼다 —
 *   ⚡ 번개는 높이 상관없이 보스에 닿는데(zapNow) 보스는 땅으로만 굴렸다 · 🔥·💧·⭐는 공중에서 보스에 안 닿는다
 * (기본안의 금 「⚡ 땅 번쩍」은 오히려 공중으로 보내고, 「☁️ 하늘 번쩍」은 둥실을 떼도 1초에 9칸만 내려와(FALL_SLOW) 예고를 봐도 못 피해 넣지 않았다 —
 *   금은 노림탄이 모든 차례 · 더 빠르게)
 */
export const BOSS_TIERS = {
  2: { hpMul: 1.5, ms: 40000, every: 850, roll: 32, angryEvery: 700, aim: true, aimAll: false, aimV: 30 },
  3: { hpMul: 2, ms: 45000, every: 750, roll: 36, angryEvery: 650, aim: true, aimAll: true, aimV: 34 },
};
/**
 * 🛸 노림탄 (v464) — 노린 뒤 이만큼(ms) 지나 쏜다(그동안 그 높이에 빨간 줄 · 보스가 빛남) ·
 * floor = 가장 낮은 높이(땅 위 칸) — 서 있는 내 몸(땅 위 1~10칸) 위로 지나가게: 땅에 내려오면 늘 피한다
 */
export const AIM = { warn: 500, floor: 12 };
/**
 * 🎾 튀는 공 높이(땅 위 칸 · 순수) — 던진 뒤 지난 나이(초)로 바로 센다: 한 번 튀는 동안 = 2·hopV/GRAVITY ·
 * 걸음마다 더해 가면 땅에 닿을 때 남은 시간을 버려 박자가 화면 주사율마다 달라졌다(144Hz면 가만히 서도 닿음 · 🔍 Codex 270차 P2)
 */
export function ssokHopY(age) {
  const T = (2 * ANGRY.hopV) / GRAVITY;
  const p = ((Number(age) % T) + T) % T;
  return ANGRY.hopV * p - (GRAVITY * p * p) / 2;
}
/** 싸움터 — 넓이(한 화면) · 보스 자리(싸움터 왼쪽 끝에서 칸) · 나는 싸움터 왼쪽 끝에서 ME.screen칸에 선다 */
export const ARENA = { len: ADV_W, bossX: 74 };
/** 길 — 처음 평지 · 조각 수 · 처음 서 있는 자리 · 싸움터 앞 평지 */
export const START_LEN = 30;
export const CHUNK_N = 9;
/** 정해 둔 자리의 조각 — 둘째는 능력 메카 · 셋째·다섯째·여덟째는 🔒 우리 · 일곱째는 🔴 몬스터볼(바로 뒤 우리까지 굴러가 열 수 있게) */
export const FORCED = { 1: 'ab', 2: 'cage', 4: 'cage', 6: 'mball', 7: 'cage' };
export const START_X = 10;
export const END_LEN = 24;
/** 받을 그림 — ⚡ 찌리리공 · 🐦 피죤 (🗺️ 대모험과 같은 번호) */
export const SSOK_ART = ADV_ART;
/** 혹시 몰라 둔 끝(ms) — 안 눌러도 보통 70초 안에 끝난다 */
export const MAX_MS = 150000;
const STEP_MS = 16;
const EPS = 0.01;

const nz = (v) => {
  const n = Math.floor(Number(v) || 0);
  return n > 0 ? n : 0;
};
const overlap = (a0, a1, b0, b1) => a0 < b1 && a1 > b0;
const pickAb = (rng) => {
  const r = Number(rng());
  return AB_IDS[Math.min(AB_IDS.length - 1, Math.max(0, Math.floor((r >= 0 && r < 1 ? r : 0) * AB_IDS.length)))];
};

/**
 * 길 조각 — 앞뒤 끝은 늘 평지 · lv 0 쉬움 → 2 어려움(뒤로 갈수록) · ab = 능력 메카가 나오는 조각(둘째 조각은 늘 이 가운데 하나)
 * 덤불·금 간 바위는 그루터기처럼 밟고 넘을 수 있다 — 🔥·🪨로 깨면 숨은 ✨ (능력이 없어도 지나간다)
 * forced = 정해 둔 자리(FORCED)에만 나온다(🔒 우리 · 🔴 몬스터볼) — 우리 앞에는 늘 보통 메카 하나(빨아들여 뱉을 별)
 */
export const CHUNKS = [
  { id: 'row', lv: 0, len: 44, make: (c) => { for (const dx of [10, 17, 24, 31]) c.item('berry', dx, GROUND + 2); } },
  { id: 'mecha', lv: 0, len: 50, make: (c) => { c.item('berry', 12, GROUND + 2); c.mecha(32, 14, 38); } },
  { id: 'stump', lv: 0, len: 40, make: (c) => { c.solid(16, 7, 7); c.item('berry', 17, GROUND + 9); } },
  { id: 'fire', lv: 0, ab: 'fire', len: 62, make: (c) => { c.mecha(26, 16, 30, 'fire'); c.block('bush', 48); } },
  { id: 'rock', lv: 1, ab: 'rock', len: 62, make: (c) => { c.mecha(26, 16, 30, 'rock'); c.block('crack', 48); } },
  { id: 'elec', lv: 1, ab: 'elec', len: 70, make: (c) => { c.mecha(22, 14, 26, 'elec'); c.drone(52, 30, 44, 62); } },
  { id: 'pit', lv: 1, len: 48, make: (c) => { c.pit(14, 30); c.item('berry', 17, GROUND + 18); c.item('berry', 24, GROUND + 20); } },
  { id: 'volt', lv: 1, len: 44, make: (c) => { c.volt(20); c.item('gold', 21, GROUND + 22); } },
  { id: 'drones', lv: 1, len: 60, make: (c) => { c.drone(24, 28, 16, 34); c.drone(46, 36, 38, 56); } },
  { id: 'widepit', lv: 2, len: 56, make: (c) => { c.pit(12, 40); for (const dx of [18, 25, 32]) c.item('berry', dx, GROUND + 22); } },
  { id: 'mechas', lv: 2, len: 72, make: (c, rng) => { c.mecha(28, 12, 32); c.mecha(56, 44, 62, pickAb(rng)); } },
  { id: 'blocks', lv: 2, len: 56, make: (c) => { c.block('bush', 16); c.block('crack', 36); } },
  { id: 'pitmecha', lv: 2, len: 64, make: (c) => { c.pit(10, 24); c.mecha(46, 36, 52); } },
  { id: 'cage', lv: 0, forced: true, len: 56, make: (c) => { c.mecha(12, 8, 16); c.cage(40); } },
  // 🔴 3초에 102칸 — 짧게 두어 다음 조각(우리 · 덤불·금 간 바위)까지 굴러간다(84칸일 때는 1칸 모자랐고, 바람 끝에서 빨아들이면 머금는 자리가 6칸쯤 뒤가 된다)
  { id: 'mball', lv: 1, forced: true, len: 52, make: (c) => { c.mball(6); c.mecha(20, 16, 24); c.mecha(34, 30, 38); c.volt(44); } },
  // 🌊 바다 조각 (v440) — world = 그 땅에서만 나온다(풀밭 길 고르기에서 빠져 풀밭 판이 v373 그대로) · 지금 maker로만 짠다 · rng를 쓰지 않는다
  //   잔교 = 바닷물 구덩이 위에 땅 높이 판자(solid 높이 0 — 판자 사이 틈은 몸보다 좁아 걸어서 건넌다 · 화면은 나무 말뚝으로) ·
  //   징검다리 = 작은 바닷물 구덩이 셋(10칸 — 발 너비 7칸보다 넓어야 빠진다 · 톡 폴짝이면 넘는다) 위에 열매 줄(폴짝·둥실로 줄줄이 · 빠지면 피죤) ·
  //   섬은 9칸(빠진 자리가 앞 구덩이 끝+ME.w 안이면 구조가 앞 구덩이 건너편 = 같은 섬으로 되돌려 고리가 된다 — 5.5칸보다 넓게)
  { id: 'pier', lv: 0, world: 'sea', len: 56, make: (c) => { c.pit(8, 48); for (const dx of [8, 21, 34]) c.solid(dx, 9, 0); for (const dx of [12, 25, 38]) c.item('berry', dx, GROUND + 2); c.mecha(30, 22, 40); } },
  { id: 'stones', lv: 1, world: 'sea', len: 70, make: (c) => { for (const a of [8, 27, 46]) { c.pit(a, a + 10); c.item('berry', a + 2, GROUND + 12); } } },
  // 🌋 화산 조각 (🌋 판) — rng를 쓰지 않는다 · 불기둥 위상(ms)은 여기 고정(판 시작부터 셈) · 배우기(hose) → 응용(vent·lavavent) → 놀라움(vent3)
  //   hose·vent3 = 정해 둔 자리 전용(🌋 땅 표 forced) — ab 칸이 없어 풀밭·바다의 둘째 자리 고르기에 끼지 않는다
  //   vent3 = 셋이 10칸씩 · 위상을 걷는 0.769초(10칸 ÷ 13칸/초)씩 늦춰 「같이 감」(걷는 아이에게 셋이 같은 모습) — 💧 한 방이면 셋 다
  //   위상은 진짜 엔진에 박자가 늘 같은 손 흉내(안 누름·가끔·0.5초·0.3초 늦음 · 300판)를 돌려 골랐다 — 한 조각 꽈당 ≤ 50%(hose 0이면 가끔 누르는 손 52% → 3000)
  //   누르는 때가 흩어진 진짜 아이에겐 위상 효과가 작다 — 셋 줄 잇단 꽈당 · 용암 구조 바로 뒤 꽈당은 위상이 아니라 FLAME_CALM_LEN(앞 기둥도 꺼짐)으로 막는다
  { id: 'hose', lv: 0, forced: true, len: 64, make: (c) => { c.mecha(26, 16, 30, 'water'); c.flame(50, 3000); } },
  { id: 'vent', lv: 1, world: 'fire', len: 50, make: (c) => { c.flame(30, 1000); c.item('berry', 27, GROUND + 21); c.item('berry', 33, GROUND + 21); } },
  { id: 'lavavent', lv: 2, world: 'fire', len: 64, make: (c) => { c.pit(8, 24); c.flame(42, 1000); } },
  { id: 'vent3', lv: 2, forced: true, len: 64, make: (c) => { c.flame(20, 0); c.flame(30, 3231); c.flame(40, 2462); } },
];
/** 조각 차례의 어려움 — 처음 셋은 쉬운 것 · 다섯째까지 보통 · 그 뒤 어려운 것도 */
export function chunkLevel(i) {
  return i < 3 ? 0 : i < 5 ? 1 : 2;
}

/**
 * 🤝 이번 판 친구 셋 (순수) — FRIENDS에서 겹치지 않게 k마리
 * prefer = 먼저 고를 포켓몬 id(🌀 그 땅 타입 — 바다 = 물 · v440) — 그 가운데서 먼저, 모자라면 나머지에서 · 없으면 v373 그대로(rng도 같은 수만큼)
 */
export function ssokFriendPick(rng = Math.random, k = FRIEND_MAX, prefer = null) {
  const like = Array.isArray(prefer) && prefer.length ? FRIENDS.filter((f) => prefer.includes(f.id)) : [];
  const pools = like.length ? [like, FRIENDS.filter((f) => !prefer.includes(f.id))] : [FRIENDS.slice()];
  const out = [];
  for (const pool of pools) {
    while (out.length < k && pool.length) {
      const r = Number(rng());
      out.push(pool.splice(Math.min(pool.length - 1, Math.max(0, Math.floor((r >= 0 && r < 1 ? r : 0) * pool.length))), 1)[0]);
    }
  }
  return out;
}

/**
 * 🥈🥇 이 땅·이 단계 보스 수치 (순수 · v464) — 단계 1(또는 모르는 값)이면 BOSS + 땅 덧씌움 + 굉장 그대로(v450~v463 판과 같은 꼴 · tier 칸 없음) ·
 * 2·3이면 BOSS_TIERS를 덧씌우고 체력·이기면 ⭐는 땅 체력에 곱한다 + tier
 */
export function ssokBossOf(world, tier = 1) {
  const W = ssokWorld(world);
  const base = { ...BOSS, ...(W.boss || {}), sup: [...W.sup] };
  const T = Number.isSafeInteger(tier) && tier >= 2 && tier <= SSOK_TIER_MAX ? BOSS_TIERS[tier] : null;
  if (!T) return base;
  const { hpMul, ...rest } = T;
  return { ...base, ...rest, hp: Math.round(base.hp * hpMul), win: Math.round(base.win * hpMul), tier };
}

/**
 * 길 하나 만들기 (순수) → { len, arenaX, pits, ground, solids, blocks, fruits, mechas, drones, volts, cages, mballs, chunks, seq, world, boss }
 * 처음 평지 → 조각 열(둘째는 늘 능력 메카 조각 · 같은 조각이 잇달아 나오지 않게 · 그 어려움의 조각을 두 배로) → 평지 → 🤖 싸움터
 * ids를 주면 그 조각들로만(시험이 조각 하나씩 볼 때)
 * world = 🌀 땅 id(v440) — 없거나 모르면 🌿 풀밭(조각 고르기·rng 쓰는 수까지 v373과 같다 — 시험이 씨앗 400개로 대조) ·
 *   다른 땅: 그 땅 조각(world)도 고르는 자리에 넣고 두 배 더 자주 · 정해 둔 자리 덧씌움(forced) · stage.boss = BOSS + 땅 보스 덧씌움 + 굉장(sup)
 * tier = 🥈🥇 보스 단계(v464 · ssokBossOf) — 보스 수치만 바뀌고 길(조각·rng 쓰는 수)은 단계와 상관없이 같다
 */
export function ssokStage(rng = Math.random, ids = null, world = null, tier = 1) {
  const W = ssokWorld(world);
  const st = { len: 0, arenaX: 0, pits: [], ground: [], solids: [], blocks: [], fruits: [], mechas: [], drones: [], volts: [], cages: [], mballs: [], chunks: [], seq: 0, world: W.id, boss: ssokBossOf(W.id, tier), flames: [] };
  const forced = W.forced ? { ...FORCED, ...W.forced } : FORCED;
  const here = (c) => !c.world || c.world === W.id; // 그 땅에서 나오는 조각 — 땅 표시가 없는 조각은 모든 땅
  const maker = (x0) => ({
    item: (kind, dx, y) => { const k = SSOK_KINDS[kind]; st.fruits.push({ n: ++st.seq, kind, x: x0 + dx, y, w: k.w, h: k.h }); },
    solid: (dx, w, h) => { st.solids.push({ n: ++st.seq, x: x0 + dx, w, top: GROUND + h }); },
    block: (kind, dx) => { const k = SSOK_KINDS[kind]; st.blocks.push({ n: ++st.seq, kind, x: x0 + dx, y: GROUND, w: k.w, h: k.h }); },
    pit: (a, b) => { st.pits.push([x0 + a, x0 + b]); },
    mecha: (dx, a, b, ab = null) => { const k = SSOK_KINDS.mecha; st.mechas.push({ n: ++st.seq, x: x0 + dx, y: GROUND, w: k.w, h: k.h, a: x0 + a, b: x0 + b, ab }); },
    drone: (dx, y, a, b) => { const k = SSOK_KINDS.drone; st.drones.push({ n: ++st.seq, x: x0 + dx, y: GROUND + y, w: k.w, h: k.h, a: x0 + a, b: x0 + b }); },
    volt: (dx) => { const k = SSOK_KINDS.volt; st.volts.push({ n: ++st.seq, x: x0 + dx, y: GROUND, w: k.w, h: k.h }); },
    cage: (dx) => { const k = SSOK_KINDS.cage; st.cages.push({ n: ++st.seq, x: x0 + dx, y: GROUND, w: k.w, h: k.h, fi: st.cages.length }); }, // fi = 몇째 친구
    mball: (dx) => { const k = SSOK_KINDS.mball; st.mballs.push({ n: ++st.seq, x: x0 + dx, y: GROUND, w: k.w, h: k.h }); },
    flame: (dx, ph = 0) => { const k = SSOK_KINDS.flame; st.flames.push({ n: ++st.seq, x: x0 + dx, y: GROUND, w: k.w, h: k.h, ph }); }, // 🔥 ph = 위상(ms)
  });
  let x = START_LEN;
  let prev = '';
  const order = Array.isArray(ids) ? ids.map((id) => CHUNKS.find((c) => c.id === id)).filter(Boolean) : null;
  for (let i = 0; i < (order ? order.length : CHUNK_N); i++) {
    let ch = order && order[i];
    if (!ch) {
      const lv = chunkLevel(i);
      const f = forced[i];
      // noAbFirst(🌋) — 첫 조각엔 능력 조각을 안 낸다(🔥를 든 채 💧 메카를 만나면 빨아들이지 못한다) · rng는 자리마다 한 번 그대로
      const pool = f === 'ab' ? CHUNKS.filter((c) => c.ab && here(c)) : f ? CHUNKS.filter((c) => c.id === f) : CHUNKS.filter((c) => !c.forced && here(c) && c.lv <= lv && c.id !== prev && !(i === 0 && W.noAbFirst && c.ab));
      const weighted = f ? pool : pool.flatMap((c) => Array((c.lv === lv ? 2 : 1) * (c.world ? 2 : 1)).fill(c));
      const r = Number(rng());
      ch = weighted[Math.min(weighted.length - 1, Math.max(0, Math.floor((r >= 0 && r < 1 ? r : 0) * weighted.length)))];
    }
    ch.make(maker(x), rng);
    st.chunks.push(ch.id);
    prev = ch.id;
    x += ch.len;
  }
  st.arenaX = x + END_LEN;
  st.len = st.arenaX + ARENA.len;
  // 땅 = 처음부터 끝까지에서 구덩이를 뺀 것
  let at = 0;
  for (const [a, b] of [...st.pits].sort((p, q) => p[0] - q[0])) {
    if (a > at) st.ground.push([at, a]);
    at = Math.max(at, b);
  }
  st.ground.push([at, st.len]);
  return st;
}

/** 새 판 (순수) — now = 시작 시각(ms) · 길은 rng로 한 번 만든다 (ids — 시험용 조각 차례 · world — 🌀 땅 id, 없으면 풀밭 · tier — 🥈🥇 보스 단계 v464, 없으면 동) */
export function ssokStart(now, rng = Math.random, ids = null, world = null, tier = 1) {
  const stage = ssokStage(rng, ids, world, tier);
  return {
    t0: now, last: now, end: now + MAX_MS, stage, seq: stage.seq,
    x: START_X, y: GROUND, vy: 0, onGround: true,
    held: false, jumpAt: 0, offAt: 0, puffed: false,
    sucking: false, mouth: null, ability: null, act: null, cdUntil: 0, stoneUntil: 0, stoneRolled: true,
    stumbleUntil: 0, graceUntil: 0, rescueUntil: 0, blockedMs: 0, helpAt: 0,
    fruits: stage.fruits.map((o) => ({ ...o, pull: false })),
    blocks: stage.blocks.map((o) => ({ ...o })),
    mechas: stage.mechas.map((m) => ({ ...m, vx: -SSOK_KINDS.mecha.v, pull: false })),
    drones: stage.drones.map((d) => ({ ...d, y0: d.y, vx: -SSOK_KINDS.drone.v, pull: false })),
    volts: stage.volts.map((v) => ({ ...v })),
    cages: stage.cages.map((c) => ({ ...c })),
    mballs: stage.mballs.map((b) => ({ ...b, pull: false })),
    flames: (stage.flames || []).map((f) => ({ ...f, out: false, wet: false })), // 🔥 out = 판 끝까지 꺼짐(닿음 · 💧) · wet = 💧로 끔
    shots: [], rollers: [], lost: null, zap: null, rollUntil: 0, freed: [],
    boss: null,
    score: 0, berries: 0, golds: 0, sucked: 0, spits: 0, hits: 0, abilities: 0, moves: 0, opened: 0, stomps: 0, bumps: 0, rescues: 0, helps: 0, bossDmg: 0, rolls: 0, doused: 0,
    done: false, win: false, fled: false, knocked: false, doneAt: 0, bossPts: 0,
  };
}

/** 화면 왼쪽 끝(칸) (순수) — 나를 왼쪽에서 ME.screen칸에 두고 따라간다 · 싸움터에 들어서면 멈춘다 */
export function ssokCam(s) {
  return Math.max(0, Math.min(s.stage.arenaX, s.x - ME.screen));
}

/** 🤖 이 판 보스 수치 — 길(stage.boss · v440)에 실린 것 · 시험이 손으로 만든 길엔 없을 수 있어 BOSS로 */
const bossOf = (s) => (s && s.stage && s.stage.boss) || BOSS;

/** 🔥 불기둥 박자 안 자리(ms · 0 = 켜짐 시작) — 판 시작(t0)부터 셈 · ssokShift가 t0를 밀어 앱을 내렸다 와도 박자 그대로 */
const flamePhase = (s, f, t) => {
  const c = FLAME.on + FLAME.off;
  return (((t - s.t0 + (Number(f.ph) || 0)) % c) + c) % c;
};
/** 🔥 켜졌나 (순수 · 🌋 판) — 닿음 판정은 이것 하나 · 판 끝까지 꺼진 것(out)은 거짓 */
export function ssokFlameLit(s, f, t) {
  return !f.out && flamePhase(s, f, t) < FLAME.on;
}
/** 🔥 화면 모습 (순수 · 🌋 판) — 'on' · 'dim'(곧 꺼짐 — 아직 켜짐) · 'off' · 'warm'(곧 켜짐 — 아직 꺼짐) · 'out'(판 끝까지 꺼짐) */
export function ssokFlameLook(s, f, t) {
  if (f.out) return 'out';
  const p = flamePhase(s, f, t);
  if (p < FLAME.on) return p >= FLAME.on - FLAME_WARN_MS ? 'dim' : 'on';
  return p >= FLAME.on + FLAME.off - FLAME_WARN_MS ? 'warm' : 'off';
}

/** 🎵 음악이 서두를 때 (순수) — 🤖 보스와 싸우는 동안 */
export function ssokHurry(s) {
  return !!s && !s.done && !!s.boss;
}

/** 밟고 설 수 있는 것들 (땅 · 그루터기 · 아직 안 깬 덤불·금 간 바위 · 아직 안 연 🔒 우리) → [{ x, w, top, bottom, ref? }] — ref = 🔴 굴러가며 깰 수 있는 것 */
function boxes(s) {
  const out = [];
  for (const [a, b] of s.stage.ground) out.push({ x: a, w: b - a, top: GROUND, bottom: -100 });
  for (const o of s.stage.solids) out.push({ x: o.x, w: o.w, top: o.top, bottom: -100 });
  for (const o of s.blocks) out.push({ x: o.x, w: o.w, top: o.y + o.h, bottom: -100, ref: o });
  for (const o of s.cages) out.push({ x: o.x, w: o.w, top: o.y + o.h, bottom: -100, ref: o });
  return out;
}

/** 🔒 우리를 엶 — 갇혔던 친구가 나온다(⭐3) · 셋까지 뒤따라오고(s.freed 차례) · 보스에서 한 번씩 돕는다 */
function openCage(s, c, by, ev) {
  const i = s.cages.indexOf(c);
  if (i < 0) return;
  s.cages.splice(i, 1);
  const pts = SSOK_KINDS.cage.pts;
  s.score += pts;
  s.freed.push(c.fi);
  ev.freed.push({ c, fi: c.fi, pts, by });
}

/** 지금 발밑의 가장 높은 윗면 (없으면 -Infinity) — 발 양쪽 1칸은 봐준다 */
function footTop(s, list, y) {
  let top = -Infinity;
  for (const b of list) if (overlap(s.x + 1, s.x + ME.w - 1, b.x, b.x + b.w) && b.top <= y + EPS && b.top > top) top = b.top;
  return top;
}

function jumpNow(s, t, v = JUMP_V) {
  s.vy = v;
  s.onGround = false;
  s.puffed = false;
  s.jumpAt = t;
  s.offAt = 0;
}

/** 입·몸 앞 — 빨려 오는 것이 닿는 자리 · 날아가는 것이 나가는 자리 */
const mouthX = (s) => s.x + ME.w - 2;
const mouthY = (s) => s.y + 3;

/** ✨ 숨은 황금 열매 — 덤불·금 간 바위를 깨면 그 자리에 */
function openBlock(s, b, ev) {
  s.blocks = s.blocks.filter((o) => o !== b);
  const pts = SSOK_KINDS[b.kind].pts;
  s.score += pts;
  s.opened += 1;
  const k = SSOK_KINDS.gold;
  const gold = { n: ++s.seq, kind: 'gold', x: b.x + (b.w - k.w) / 2, y: GROUND + 1, w: k.w, h: k.h, pull: false };
  s.fruits.push(gold);
  ev.opened.push({ b, pts, gold });
}

/** 💧 불기둥을 끔 (🌋 판) — 켜졌든 꺼졌든 판 끝까지 꺼짐 · 그 자리에 ✨ 숨은 황금 열매(⭐3 — 기둥 자체는 ⭐0) */
function douse(s, f, ev) {
  f.out = true;
  f.wet = true;
  s.doused += 1;
  const k = SSOK_KINDS.gold;
  const gold = { n: ++s.seq, kind: 'gold', x: f.x + (f.w - k.w) / 2, y: GROUND + 1, w: k.w, h: k.h, pull: false };
  s.fruits.push(gold);
  ev.doused.push({ f, gold });
}

/** 적을 쓰러뜨림 (별·기술·돌·밟기) — 메카·드론 ⭐2 · 굴러오는 것은 ⭐ 없이 */
function defeat(s, list, o, by, ev) {
  const i = list.indexOf(o);
  if (i < 0) return;
  list.splice(i, 1);
  const pts = list === s.rollers ? 0 : SSOK_KINDS[list === s.drones ? 'drone' : 'mecha'].pts;
  s.score += pts;
  if (by !== 'stomp') s.hits += 1;
  ev.killed.push({ o, pts, by });
  if (list === s.mechas) dropWater(s, o);
}

/**
 * 💧 메카가 빨려 들지 않고 사라짐(별·기술·밟기·옆 부딪힘 · 🌋 판) — 그 자리에 💧 능력 별을 남긴다(빨아들이거나 닿으면 💧 · 처음 얻는 것이라 「💧 물 능력!」)
 * 💧는 이 땅에 메카 하나뿐이라 사라지지 않는다 — 첫 조각 메카를 빨아 뱉은 ⭐가 58칸 앞 💧 메카를 늘 쓰러뜨려, 그 판(🌋 길의 35%)엔 💧가 없었다(내부 리뷰)
 */
function dropWater(s, o) {
  if (o.ab !== 'water' || s.lost) return;
  const k = SSOK_KINDS.ab;
  s.lost = { n: ++s.seq, ab: 'water', x: o.x + (o.w - k.w) / 2, y: o.y + 4, w: k.w, h: k.h, vy: 40, until: Infinity, pull: false, fresh: true };
}
/** 튀어나간 능력 별을 잡음 — 💧 메카가 남긴 별(fresh)은 처음 얻는 능력 · 그 밖엔 되찾음 */
function takeLost(s, l, ev) {
  s.ability = l.ab;
  s.lost = null;
  if (l.fresh) { s.abilities += 1; ev.ability.push({ o: l, ab: l.ab, pts: 0 }); } else ev.regained = l.ab;
}
/** 🔥 앞 기둥 끄기 — x0부터 앞 FLAME_CALM_LEN칸 안의 켜질 수 있는 기둥을 판 끝까지 끈다(💧로 끈 것이 아니라 ✨ 없음) */
function calmFlames(s, x0) {
  for (const f of s.flames || []) if (!f.out && f.x >= x0 && f.x - x0 <= FLAME_CALM_LEN) f.out = true;
}

/**
 * 🤖 보스에 한 방 — 깎은 칸마다 ⭐1(바로 보이게) · 다 깎으면 이김: 보스 몫이 모두 ⭐10 + 남은 5초마다 1이 되게 모자란 만큼만 더한다
 * (깎은 ⭐에 ⭐10을 또 얹어 이긴 판이 ⭐20+였다 — 기본안은 「이기면 ⭐10 · 못 이기면 깎은 만큼」 · 🔍 Codex 177차 P1)
 * ev.won = 보스 몫 전체(⭐10+) · ev.wonAdd = 이길 때 더한 것(빨리 이긴 덤)
 * by = 맞힌 능력 id(🔥 fire · ⚡ elec · 🪨 rock — ⭐ 별·친구 박치기는 null) · 🌀 땅 보스 타입에 맞는 능력이면(stage.boss.sup) ×2 +
 *   ev.great 「효과가 굉장했다!」(v440 — 더하기만 · ×½·×0 없음 · 굉장은 깎은 칸이 아니라 맞힌 능력으로 가른다: 마지막 한 칸도 굉장)
 */
function bossHit(s, t, dmg, ev, by = null) {
  const b = s.boss;
  if (!b || s.done) return;
  const B = bossOf(s);
  const great = !!by && Array.isArray(B.sup) && B.sup.includes(by);
  const d = Math.min(b.hp, great ? dmg * 2 : dmg);
  b.hp -= d;
  b.hitAt = t;
  s.bossDmg += d;
  s.score += d;
  ev.bossHit.push(d);
  if (great) (ev.great || (ev.great = [])).push({ d, by });
  if (!b.angry && b.hp > 0 && b.hp <= b.max * ANGRY.at) { b.angry = true; ev.angry = true; } // 💢 (v450) — 한 번만 · 마지막 한 방이면 안 화낸다
  if (b.hp <= 0) {
    s.win = true;
    s.done = true;
    s.doneAt = t;
    // 보스 몫 = ⭐win + 남은 시간 덤 · 깎은 칸보다 작지 않게(🌋 체력 12 > win 10 — 몫이 ev.won과 어긋나 「점수 증가 = 보스 몫」이 깨졌다 · 🌿·🌊는 체력 = win이라 그대로)
    s.bossPts = Math.max(B.win + Math.floor(Math.max(0, b.until - t) / B.bonusMs), s.bossDmg);
    const add = Math.max(0, s.bossPts - s.bossDmg);
    s.score += add;
    ev.won = s.bossPts;
    ev.wonAdd = add;
  }
}

/**
 * 꽈당 — 1초 멈칫 · 능력은 별이 되어 앞으로 튀어나간다(3초 안에 빨아들이거나 닿으면 돌아온다) · 입에 문 것은 놓친다 ·
 * ❤️ (v450) 🤖 보스 싸움에서는 ❤️ 하나를 잃는다 — 다 잃으면 로켓단이 도망(knocked · 🏅 없음 · 끝까지 한 판) · 길에서는 꽈당만
 */
function hurt(s, t, what, ev) {
  s.stumbleUntil = t + STUMBLE_MS;
  s.bumps += 1;
  s.puffed = false;
  if (s.ability) popAbility(s, t, ev);
  if (s.mouth) { s.mouth = null; ev.spilled = true; }
  ev.hurt.push(what);
  const b = s.boss;
  if (!b || s.done) return;
  b.hearts = Math.max(0, b.hearts - 1);
  ev.heart = true;
  s.graceUntil = s.stumbleUntil + GRACE_MS;
  if (b.hearts > 0) return;
  s.done = true;
  s.fled = true;
  s.knocked = true;
  s.doneAt = t;
  ev.fled = true;
  ev.knocked = true;
}
function popAbility(s, t, ev) {
  const k = SSOK_KINDS.ab;
  s.lost = { n: ++s.seq, ab: s.ability, x: s.x + ME.w + 4, y: s.y + 4, w: k.w, h: k.h, vy: 40, until: t + LOST_MS, pull: false };
  ev.lost = s.ability;
  s.ability = null;
  s.stoneUntil = 0;
}

/** 날아가는 것 하나 내보내기 — ⭐ 별 · 🔥 불꽃탄 · 💧 물줄기 · 🪨 굴러가는 바위(땅 위로) */
function shoot(s, kind) {
  const k = SSOK_KINDS[kind];
  const v = kind === 'star' ? SPIT_V : kind === 'fire' ? FIRE_V : kind === 'water' ? WATER_V : ROCK_V;
  const y = kind === 'rock' ? GROUND : mouthY(s);
  s.shots.push({ n: ++s.seq, kind, x: mouthX(s), y, w: k.w, h: k.h, vx: v, from: mouthX(s) });
}

/**
 * ⚡ 번개 — ① 몸 둘레(ZAP_RING칸)의 것을 모두 친다(보스가 굴린 것도 · 능력이 있으면 빨아들일 수 없으니 막을 길) ·
 * ② 앞(ZAP_RANGE칸 안)의 가장 가까운 적 하나 — 높이는 상관없다(높이 나는 드론도) · 🤖 보스도 · 없으면 헛방
 */
function zapNow(s, t, ev) {
  const ring = (o) => overlap(s.x - ZAP_RING, s.x + ME.w + ZAP_RING, o.x, o.x + o.w) && overlap(s.y - ZAP_RING, s.y + ME.h + ZAP_RING, o.y, o.y + o.h);
  // 🛸 노림탄(v464)은 부수지 않는다 — 고리가 부수면 떠서 번개만 누르는 손이 박자만 맞으면 다 지워 하늘 버티기가 다시 통했다(🔍 Codex 306차 P2)
  for (const lst of [s.mechas, s.drones, s.rollers]) for (const o of lst.filter((x) => !x.pull && x.kind !== 'aim' && ring(x))) defeat(s, lst, o, 'zap', ev);
  ev.ring = true;
  const x0 = s.x + ME.w - 1;
  let best = null;
  const near = (list, o) => {
    if (o.pull || o.x + o.w < x0 || o.x > x0 + ZAP_RANGE) return;
    if (!best || o.x < best.o.x) best = { list, o };
  };
  for (const m of s.mechas) near(s.mechas, m);
  for (const d of s.drones) near(s.drones, d);
  for (const c of s.cages) near(s.cages, c); // 🔒 우리 자물쇠도 번개로 열린다
  const b = s.boss;
  const bossFirst = b && !s.done && b.x <= x0 + ZAP_RANGE && (!best || b.x < best.o.x);
  if (bossFirst) {
    s.zap = { x: b.x + b.w / 2, y: b.y + b.h * 0.7, t };
    bossHit(s, t, bossOf(s).move, ev, 'elec');
  } else if (best) {
    s.zap = { x: best.o.x + best.o.w / 2, y: best.o.y + best.o.h / 2, t };
    if (best.list === s.cages) openCage(s, best.o, 'zap', ev); else defeat(s, best.list, best.o, 'zap', ev);
  } else s.zap = { x: x0 + ZAP_RANGE * 0.6, y: GROUND, t, miss: true };
  ev.zap = s.zap;
}

/** 🪨 돌이 내려앉음 — 앞으로 바위가 굴러간다(한 번) */
function rollRock(s, ev) {
  s.stoneRolled = true;
  shoot(s, 'rock');
  ev.rocked = true;
}

/** 누른 것 하기 (걸음 처음에) — 'spit' · 'move'(능력 기술) · 'drop'(능력 내려놓기) */
function doAct(s, t, ev) {
  const a = s.act;
  s.act = null;
  if (a === 'spit' && s.mouth) {
    s.mouth = null;
    s.spits += 1;
    shoot(s, 'star');
    ev.spat = true;
  } else if (a === 'move' && s.ability) {
    s.moves += 1;
    ev.move = s.ability;
    if (s.ability === 'fire' || s.ability === 'water') shoot(s, s.ability);
    else if (s.ability === 'elec') zapNow(s, t, ev);
    else if (s.ability === 'rock') {
      s.stoneUntil = t + STONE_MS;
      s.stoneRolled = false;
      s.puffed = false;
      if (!s.onGround) s.vy = -STONE_FALL;
      else rollRock(s, ev);
    }
  } else if (a === 'drop' && s.ability) {
    popAbility(s, t, ev);
    ev.dropped = true;
  }
}

/**
 * ⭐·🔥·🪨 날아가는 것 — 덤불·금 간 바위 · 메카·드론 · 🤖 보스 가운데 먼저 닿는 것 하나에서 멈춘다 (보스가 굴린 것은 ⭐ 지나침 · 🔥🪨 부수며 지나감)
 * 💧 물줄기(🌋 판) — 덤불·금 간 바위(툭)·🔒 우리(엶)·보스에서는 멈추고, 메카·드론·불기둥·굴린 것은 닿은 것을 모두 뚫고 간다(빨려 오는 것은 빼고)
 */
function moveShots(s, t, dt, ev) {
  for (let i = s.shots.length - 1; i >= 0; i--) {
    const sh = s.shots[i];
    sh.x += sh.vx * dt;
    const hit = (o) => overlap(sh.x, sh.x + sh.w, o.x, o.x + o.w) && overlap(sh.y, sh.y + sh.h, o.y, o.y + o.h);
    let gone = false;
    for (const b of s.blocks) {
      if (!hit(b)) continue;
      if ((sh.kind === 'fire' && b.kind === 'bush') || (sh.kind === 'rock' && b.kind === 'crack')) openBlock(s, b, ev);
      else ev.thud = true; // 별·맞지 않는 기술은 막힌다
      gone = true;
      break;
    }
    if (!gone) {
      const c = s.cages.find((x) => hit(x)); // 🔒 우리 — 별·불꽃·바위 무엇이든 맞으면 열린다
      if (c) { openCage(s, c, sh.kind, ev); gone = true; }
    }
    if (!gone && sh.kind === 'water') {
      for (const list of [s.mechas, s.drones]) for (const o of list.filter((x) => !x.pull && hit(x))) defeat(s, list, o, 'water', ev);
      for (const f of s.flames || []) if (!f.out && hit(f)) douse(s, f, ev);
    } else if (!gone) {
      for (const [list, ok] of [[s.mechas, true], [s.drones, sh.kind !== 'rock']]) {
        if (!ok) continue;
        const o = list.find((x) => !x.pull && hit(x));
        if (o) { defeat(s, list, o, sh.kind, ev); gone = true; break; }
      }
    }
    // 보스가 굴린 볼트·찌리리공 — ⭐ 별은 그냥 지나친다(막히면 보스에 못 닿고, 부수면 빨아들일 볼트가 반으로 줄었다) ·
    //   🔥 불꽃탄·🪨 바위는 부수며 지나간다(능력이 있으면 빨아들일 수 없으니 막을 길이 있어야) · 🛸 노림탄(v464)은 못 부순다 — 피하기만(입 높이 = 노림 높이라 떠서 🔥만 쏘면 늘 지워졌다)
    if (!gone && sh.kind !== 'star') for (const r of s.rollers.filter((x) => !x.pull && x.kind !== 'aim' && hit(x))) defeat(s, s.rollers, r, sh.kind, ev);
    if (!gone && s.boss && !s.done && hit(s.boss)) {
      bossHit(s, t, sh.kind === 'star' ? bossOf(s).star : bossOf(s).move, ev, sh.kind === 'star' ? null : sh.kind); // 🔥 fire · 🪨 rock = 능력 id
      gone = true;
    }
    if (!gone && sh.x - sh.from > (sh.kind === 'water' ? WATER_RANGE : SHOT_RANGE)) { gone = true; ev.fizz.push(sh); }
    if (gone) { s.shots.splice(i, 1); ev.shotGone.push(sh); }
  }
}

/** 🛸 노림탄 높이 (순수 · v464) — 내 몸 가운데에 맞춘 높이 · 땅 위 AIM.floor칸 아래로는 안 내린다(서 있으면 머리 위로) · 위 끝 안 */
export function ssokAimY(s) {
  const k = SSOK_KINDS.aim;
  return Math.max(GROUND + AIM.floor, Math.min(ADV_H - k.h - 1, s.y + (ME.h - k.h) / 2));
}

/**
 * 🤖 보스 — 굴리기 · 시간이 다 되면 「도망갔다!」 · 굴러오는 것은 싸움터 왼쪽 밖으로 나가면 사라진다
 * 🛸 (v464 🥈·🥇) 굴리는 차례에 내가 둥실 떠 있으면(puffed — 톡 폴짝은 아님 · aim — 못 빨아들이는 차례 · aimAll — 모든 차례) 굴리는 대신
 *   지금 내 높이를 노린다(ev.aimLock) → AIM.warn 뒤 그 높이로 노림탄(kind 'aim')을 쏜다 · 노린 뒤 내가 움직이면 그 높이 그대로 지나간다
 *   (공중이면 다 노리던 처음 식은 볼트를 톡 폴짝으로 넘는 것까지 노려, 능력을 들고 땅에서 싸우는 손이 잇달아 맞았다 — 가짜 손으로 잼)
 */
function bossStep(s, t, dt, ev) {
  const b = s.boss;
  if (!b) return;
  if (t >= b.nextAt) {
    const B = bossOf(s);
    // 못 빨아들이는 차례(ballEvery째마다) — 💢 화나면 🎾 통통 튀는 공과 큰 것을 번갈아 (v450)
    const odd = b.seq % B.ballEvery === B.ballEvery - 1;
    if (B.aim && s.puffed && !s.onGround && (B.aimAll || odd)) {
      const lock = { n: ++s.seq, y: ssokAimY(s), at: t + AIM.warn };
      (b.aims || (b.aims = [])).push(lock);
      ev.aimLock.push(lock);
    } else {
      const kind = !odd ? 'bolt' : b.angry && b.odd++ % 2 === 0 ? 'hop' : 'ball';
      const k = SSOK_KINDS[kind];
      const r = { n: ++s.seq, kind, x: b.x - k.w, y: GROUND, w: k.w, h: k.h, vx: -B.roll, pull: false };
      if (kind === 'hop') { // 🎾 내 자리 바로 위에서 꼭대기가 되게 박자를 맞춰 던진다 — 가만히 있으면 늘 머리 위로(여유 2칸쯤 · 싸움터에선 나는 옆으로 안 움직인다)
        const T = (2 * ANGRY.hopV) / GRAVITY;
        const tc = (r.x + r.w / 2 - (s.x + ME.w / 2)) / B.roll; // 공 가운데가 내 가운데에 오는 때(초)
        r.age = (((T / 2 - tc) % T) + T) % T;
        r.y = GROUND + ssokHopY(r.age);
      }
      s.rollers.push(r);
      ev.thrown.push(r);
    }
    b.seq += 1;
    b.nextAt += b.angry ? B.angryEvery || ANGRY.every : B.every;
  }
  // 🛸 노린 때가 되면 쏜다 (v464) — 노린 차례대로 · 번호는 노릴 때 받은 것(화면이 빨간 줄을 노림탄으로 바꾼다)
  while (b.aims && b.aims.length && t >= b.aims[0].at) {
    const a = b.aims.shift();
    const k = SSOK_KINDS.aim;
    const r = { n: a.n, kind: 'aim', x: b.x - k.w, y: a.y, w: k.w, h: k.h, vx: -(bossOf(s).aimV || bossOf(s).roll), pull: false };
    s.rollers.push(r);
    ev.thrown.push(r);
  }
  for (let i = s.rollers.length - 1; i >= 0; i--) {
    const r = s.rollers[i];
    if (r.pull) continue;
    r.x += r.vx * dt;
    if (r.kind === 'hop') { r.age += dt; r.y = GROUND + ssokHopY(r.age); } // 🎾 땅에 닿으면 같은 힘으로 다시 튄다(나이로 셈)
    if (r.x + r.w < s.stage.arenaX - 4) { s.rollers.splice(i, 1); ev.rolledOff.push(r); }
  }
  // 🤝 친구 몸통박치기 — 구한 친구마다 한 번(정해 둔 때에)
  for (const h of b.helps) {
    if (h.done || t < h.at || s.done) continue;
    h.done = true;
    ev.friendHit.push({ fi: h.fi, k: h.k });
    bossHit(s, t, FRIEND_HELP.dmg, ev);
  }
  if (s.done) return;
  if (t >= b.until && !s.done) {
    s.done = true;
    s.fled = true;
    s.doneAt = t;
    ev.fled = true;
  }
}

/** 빨려 오는 것들 — [list, o, what] (⚡ 찌리리공은 무거워서 안 빨려 온다) */
function suckables(s) {
  const out = [];
  for (const m of s.mechas) out.push([s.mechas, m, 'mecha']);
  for (const d of s.drones) out.push([s.drones, d, 'drone']);
  for (const f of s.fruits) out.push([s.fruits, f, 'fruit']);
  for (const r of s.rollers) if (r.kind === 'bolt') out.push([s.rollers, r, 'bolt']);
  if (s.lost) out.push([null, s.lost, 'ab']);
  for (const b of s.mballs) out.push([s.mballs, b, 'mball']);
  return out;
}

/** 놓아줌 — 빨려 오다 만 것은 제자리로 (메카는 땅에 · 드론은 제 높이 · 다니던 길에 지금 자리를 넣는다) */
function release(s) {
  for (const [, o, what] of suckables(s)) {
    if (!o.pull) continue;
    o.pull = false;
    if (what === 'mecha' || what === 'bolt' || what === 'mball') o.y = GROUND;
    if (what === 'drone') o.y = o.y0;
    if (what === 'mecha' || what === 'drone') { o.a = Math.min(o.a, o.x); o.b = Math.max(o.b, o.x); }
  }
}

/** 입에 들어옴 — 열매는 바로 ⭐ · 능력 메카는 바로 능력(⭐2) · 튀어나간 능력 별은 돌아옴 · 🔴 몬스터볼은 머금고 굴러감 · 보통 메카·드론(⭐2)·볼트는 입에 문다 */
function swallow(s, t, list, o, what, ev) {
  if (list) { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); }
  s.sucked += 1;
  if (what === 'fruit') {
    const pts = SSOK_KINDS[o.kind].pts;
    s.score += pts;
    if (o.kind === 'gold') s.golds += 1; else s.berries += 1;
    ev.got.push({ o, pts, sucked: true });
    return;
  }
  if (what === 'ab') {
    takeLost(s, o, ev);
    return;
  }
  if (what === 'mball') { // 🔴 머금고 데굴데굴 — 3초
    s.rollUntil = t + MOUTHFUL_MS;
    s.rolls += 1;
    s.puffed = false;
    ev.mouthful = true;
    return;
  }
  const pts = what === 'bolt' ? 0 : SSOK_KINDS[what].pts;
  s.score += pts;
  if (what === 'mecha' && o.ab) {
    s.ability = o.ab;
    s.abilities += 1;
    ev.ability.push({ o, ab: o.ab, pts });
    return;
  }
  s.mouth = what;
  ev.mouthed.push({ o, what, pts });
}

function step(s, t, dt, ev) {
  if (s.done) return;
  if (s.act) doAct(s, t, ev);
  // 🤖 메카·🛸 드론 — 정해진 사이를 오간다(내가 멈춰도 · 빨려 오는 동안은 바람 쪽으로)
  for (const m of [...s.mechas, ...s.drones]) {
    if (m.pull) continue;
    m.x += m.vx * dt;
    if (m.x <= m.a) { m.x = m.a; m.vx = Math.abs(m.vx); }
    if (m.x >= m.b) { m.x = m.b; m.vx = -Math.abs(m.vx); }
  }
  moveShots(s, t, dt, ev);
  if (s.done) return;
  bossStep(s, t, dt, ev);
  if (s.done) return;
  // 튀어나간 능력 별 — 땅에 떨어져 기다리다 3초 지나면 사라진다
  if (s.lost && !s.lost.pull) {
    const l = s.lost;
    if (t >= l.until) { s.lost = null; ev.lostGone = true; } else {
      l.vy -= GRAVITY * dt;
      l.y = Math.max(GROUND, l.y + l.vy * dt);
      if (l.y <= GROUND) l.vy = 0;
    }
  }
  // 🔴 머금고 굴러가기가 끝남(3초)
  if (s.rollUntil && t >= s.rollUntil) { s.rollUntil = 0; ev.mouthfulEnd = true; }
  if (t < s.rescueUntil) return; // 🐦 피죤이 구덩이에서 건너편으로 데려가는 동안
  let list = boxes(s);
  const stone = t < s.stoneUntil;
  const rolling = t < s.rollUntil;
  // ➡️ 걷기(꽈당·보스 동안은 멈춤 — 🪨 돌이어도 걷는다 · 🔴 굴러가면 빨리) — 앞을 막는 것이 있으면 멈춘다 · 오래 막히면 피죤이 넘겨 준다 · 싸움터에 들어서면 🤖
  if (!s.boss && t >= s.stumbleUntil) {
    const nx = Math.min(s.x + (rolling ? BALL_V : WALK_V) * dt, s.stage.arenaX + ME.screen);
    const front = s.x + ME.w - 1;
    let wall = null;
    for (const b of list) {
      if (b.x >= front - EPS && b.x < nx + ME.w - 1 && s.y < b.top - EPS && s.y + ME.h > b.bottom + EPS && (!wall || b.x < wall.x)) wall = b;
    }
    // 🔴 굴러가면 덤불·금 간 바위는 깨고, 🔒 우리는 열고 그대로 지나간다(그루터기는 그대로 막는다)
    if (wall && rolling && wall.ref) {
      if (s.cages.includes(wall.ref)) openCage(s, wall.ref, 'ball', ev); else openBlock(s, wall.ref, ev);
      list = boxes(s);
      wall = null;
    }
    if (wall) {
      s.x = wall.x - ME.w + 1;
      s.blockedMs += dt * 1000;
      if (s.blockedMs >= HELP_MS && s.onGround) {
        s.blockedMs = 0;
        jumpNow(s, t, Math.sqrt(2 * GRAVITY * Math.max(4, wall.top - s.y + 3)));
        s.helps += 1;
        s.helpAt = t;
        ev.helped = true;
      }
    } else {
      s.x = nx;
      s.blockedMs = 0;
    }
    if (s.x >= s.stage.arenaX + ME.screen - EPS) {
      // 🤝 구한 친구마다 한 번 몸통박치기 — 정해 둔 때(처음 2.5초 · 3.5초 사이)
      const helps = s.freed.slice(0, FRIEND_MAX).map((fi, k) => ({ fi, k, at: t + FRIEND_HELP.first + k * FRIEND_HELP.gap, done: false }));
      const B = bossOf(s); // 🌀 땅 보스 수치 (v440 — 풀밭 = BOSS) · max = 처음 체력(체력 막대)
      const b = { hp: B.hp, max: B.hp, x: s.stage.arenaX + ARENA.bossX, y: GROUND, w: B.w, h: B.h, t0: t, until: t + B.ms, nextAt: t + B.first, seq: 0, hitAt: 0, helps, hearts: B.hearts || BOSS.hearts, heartsMax: B.hearts || BOSS.hearts, angry: false, odd: 0, aims: [] }; // ❤️·💢 (v450 · 최대 수는 표시·끝 글에) · 🛸 노려 둔 것(v464)
      s.boss = b;
      if (s.rollUntil) { s.rollUntil = 0; ev.mouthfulEnd = true; } // 싸움터에서는 몬스터볼을 내려놓는다
      ev.boss = true;
    }
  }
  // 발밑이 사라졌으면 떨어지기 시작(조금은 폴짝할 수 있다)
  if (s.onGround && footTop(s, list, s.y) < s.y - EPS) { s.onGround = false; s.vy = 0; s.offAt = t; }
  // ⬆️⬇️ 폴짝·둥실·떨어지기 (🪨 돌이면 쿵 떨어진다)
  const prevY = s.y;
  if (!s.onGround) {
    if (stone) s.vy = -STONE_FALL;
    else if (s.puffed && !rolling) {
      if (s.held) s.vy = s.vy > HOVER_UP ? Math.max(HOVER_UP, s.vy - GRAVITY * dt) : Math.min(HOVER_UP, s.vy + HOVER_ACC * dt);
      else s.vy = Math.max(s.vy - GRAVITY * dt, -FALL_SLOW);
    } else {
      s.vy -= GRAVITY * dt;
      if (!rolling && s.held && (s.vy <= HOVER_UP || t - s.jumpAt >= PUFF_AFTER_MS)) { s.puffed = true; ev.puffed = true; } // 🔴 머금은 동안은 둥실 없음
    }
    let ny = s.y + s.vy * dt;
    if (ny > CEIL) { ny = CEIL; if (s.vy > 0) s.vy = 0; }
    if (s.vy <= 0) {
      const top = footTop(s, list, s.y);
      if (top > -Infinity && ny <= top) {
        ny = top;
        s.vy = 0;
        s.onGround = true;
        s.offAt = 0;
        s.puffed = false;
        if (stone && !s.stoneRolled) rollRock(s, ev);
      }
    }
    s.y = ny;
  }
  // 🕳️ 구덩이 아래로 — 피죤이 건너편 땅에 내려 준다
  if (s.y < GROUND - ME.h - 2) {
    const mid = s.x + ME.w / 2;
    const pit = s.stage.pits.find(([a, b]) => mid >= a - ME.w && mid <= b + ME.w) || null;
    s.x = pit ? pit[1] + 1 : s.x;
    calmFlames(s, s.x); // 🌋 피죤 날갯바람 — 내려놓은 자리 앞 기둥이 꺼진다(구조되자마자 꽈당 없게)
    s.y = GROUND;
    s.vy = 0;
    s.onGround = true;
    s.puffed = false;
    s.stoneUntil = 0;
    if (s.rollUntil) { s.rollUntil = 0; ev.mouthfulEnd = true; }
    s.rescues += 1;
    s.rescueUntil = t + RESCUE_MS;
    release(s);
    ev.rescued = true;
    return;
  }
  // 🌀 빨아들이기 — 오른쪽 엄지를 누르는 동안 · 입이 비고 능력이 없을 때 · 바람 안의 것이 입 쪽으로 끌려와 닿으면 입에
  const canSuck = s.sucking && !s.mouth && !s.ability && t >= s.stumbleUntil && t >= s.stoneUntil && t >= s.rollUntil;
  if (canSuck) {
    const x0 = s.x + ME.w - 1;
    const x1 = x0 + SUCK_LEN;
    const y0 = s.y - SUCK_PAD;
    const y1 = s.y + ME.h + SUCK_PAD;
    const mx = mouthX(s);
    const my = mouthY(s);
    for (const [lst, o, what] of suckables(s)) {
      if (s.mouth || s.ability || t < s.rollUntil) break; // 입이 찼다(능력을 얻었다 · 몬스터볼을 머금었다) — 나머지는 다음에
      if (!o.pull) {
        if (!overlap(x0, x1, o.x, o.x + o.w) || !overlap(y0, y1, o.y, o.y + o.h)) continue;
        o.pull = true;
        ev.pulling.push(o);
      }
      o.x = Math.max(mx, o.x - SUCK_V * dt);
      const dy = my - o.y;
      o.y += Math.sign(dy) * Math.min(Math.abs(dy), SUCK_V * dt);
      if (o.x <= mx + EPS) swallow(s, t, lst, o, what, ev);
    }
    if (s.mouth || s.ability || t < s.rollUntil) release(s);
  } else release(s);
  // 부딪히는 몸은 양옆·위아래를 조금 봐준다
  const hx0 = s.x + 2;
  const hx1 = s.x + ME.w - 2;
  const hy0 = s.y + 1;
  const hy1 = s.y + ME.h - 1;
  const touch = (o) => overlap(hx0, hx1, o.x + 1, o.x + o.w - 1) && overlap(hy0, hy1, o.y, o.y + o.h - 1);
  const stoneNow = t < s.stoneUntil;
  const ballNow = t < s.rollUntil; // 🔴 굴러가는 동안도 안 다치고 닿는 것을 쓰러뜨린다
  // 🤖 메카·🛸 드론 — 🪨 돌·🔴 굴러가기면 닿기만 해도 펑 · 위에서 밟으면 펑 · 옆이면 꽈당
  for (const lst of [s.mechas, s.drones]) {
    for (let i = lst.length - 1; i >= 0; i--) {
      const m = lst[i];
      if (m.pull || !touch(m)) continue;
      const fromTop = s.vy < 0 && prevY >= m.y + m.h - 3;
      if (stoneNow || ballNow) defeat(s, lst, m, ballNow ? 'ball' : 'stone', ev);
      else if (fromTop) {
        defeat(s, lst, m, 'stomp', ev);
        s.stomps += 1;
        s.vy = BOUNCE_V;
        s.onGround = false;
        s.puffed = false;
        s.jumpAt = t;
      } else if (t >= s.stumbleUntil) {
        lst.splice(i, 1);
        hurt(s, t, { o: m, kind: lst === s.drones ? 'drone' : 'mecha' }, ev);
        if (lst === s.mechas) dropWater(s, m);
      }
    }
  }
  // ⚡ 찌리리공 — 닿으면 찌릿 꽈당 · 🪨 돌이면 데굴데굴 굴러간다
  for (let i = s.volts.length - 1; i >= 0; i--) {
    const v = s.volts[i];
    if (!touch(v)) continue;
    s.volts.splice(i, 1);
    if (stoneNow || ballNow) { ev.rolled.push(v); continue; }
    if (t >= s.stumbleUntil) hurt(s, t, { o: v, kind: 'volt' }, ev); else ev.rolled.push(v);
  }
  // 🔥 불기둥 (🌋 판) — 켜진 때 닿으면 꽈당(감점 없음) + 그 기둥과 앞 FLAME_CALM_LEN칸 안 기둥은 판 끝까지 꺼짐 · 벽이 아니다(걷기·피죤 도움에 안 섞는다) ·
  //   🪨 돌·🔴 굴러가기·꽈당 중엔 안 다치고 기둥 그대로 (🐦 피죤이 나르는 동안은 위 rescueUntil에서 걸음이 끝난다)
  for (const f of s.flames || []) {
    if (f.out || stoneNow || ballNow || t < s.stumbleUntil || !touch(f) || !ssokFlameLit(s, f, t)) continue;
    f.out = true;
    calmFlames(s, f.x);
    hurt(s, t, { o: f, kind: 'flame' }, ev);
  }
  // 🤖 보스가 굴린 것 — 닿으면 꽈당 · 🪨 돌이면 튕겨 낸다
  for (let i = s.rollers.length - 1; i >= 0; i--) {
    const r = s.rollers[i];
    if (r.pull || !touch(r)) continue;
    if (stoneNow) { defeat(s, s.rollers, r, 'stone', ev); continue; }
    if (t >= s.stumbleUntil && t >= s.graceUntil) { s.rollers.splice(i, 1); hurt(s, t, { o: r, kind: r.kind }, ev); } // ❤️ 깜빡이는 동안은 지나간다 (v450)
  }
  // 🍓 열매 — 닿아도 먹는다(조금 넉넉히)
  for (let i = s.fruits.length - 1; i >= 0; i--) {
    const o = s.fruits[i];
    if (o.pull || !overlap(s.x - 1, s.x + ME.w + 1, o.x, o.x + o.w) || !overlap(s.y - 1, s.y + ME.h + 1, o.y, o.y + o.h)) continue;
    s.fruits.splice(i, 1);
    const pts = SSOK_KINDS[o.kind].pts;
    s.score += pts;
    if (o.kind === 'gold') s.golds += 1; else s.berries += 1;
    ev.got.push({ o, pts, sucked: false });
  }
  // 튀어나간 능력 별 — 닿아도 돌아온다(꽈당 바로 뒤 1초는 빼고)
  if (s.lost && !s.lost.pull && t >= s.stumbleUntil && !s.ability && !s.mouth) {
    const l = s.lost;
    if (overlap(s.x - 1, s.x + ME.w + 1, l.x, l.x + l.w) && overlap(s.y - 1, s.y + ME.h + 1, l.y, l.y + l.h)) takeLost(s, l, ev);
  }
}

/**
 * 시계 (순수) — 지난번부터 now까지 16ms씩 나눠 움직인다 · 보스를 이기거나 보스가 도망가면 멈춘다
 * → { got, pulling, mouthed, ability, regained, lost, lostGone, dropped, spat, move, zap, rocked, killed, opened, hurt, spilled, rolled,
 *     thrown, rolledOff, shotGone, fizz, bossHit, boss, won(⭐|0), fled, rescued, helped, puffed, jumped, thud,
 *     freed(🔒 우리를 엶 { c, fi, pts, by }), friendHit(🤝 { fi, k }), mouthful(🔴 머금음), mouthfulEnd,
 *     great(💥 { d, by } 땅 보스 타입에 맞는 능력 — 「효과가 굉장했다!」 · v440),
 *     doused(💧 { f, gold } 불기둥을 끔 · 🌋 판),
 *     angry(💢 보스가 화남 · v450), heart(❤️ 하나 잃음 · 남은 수는 s.boss.hearts), knocked(❤️를 다 잃어 도망 — fled와 함께),
 *     aimLock(🛸 노림 { n, y, at } — at에 같은 n의 노림탄이 thrown으로 나온다 · v464) } ·
 *     hurt의 kind 'flame' = 켜진 불기둥에 닿음(그 기둥은 out) · 'hop' = 🎾 통통 튀는 공 · 'aim' = 🛸 노림탄
 */
export function ssokTick(s, now) {
  const ev = {
    freed: [], friendHit: [], mouthful: false, mouthfulEnd: false, great: [], doused: [],
    got: [], pulling: [], mouthed: [], ability: [], regained: null, lost: null, lostGone: false, dropped: false, spat: false, move: null, zap: null, rocked: false,
    killed: [], opened: [], hurt: [], spilled: false, rolled: [], thrown: [], rolledOff: [], shotGone: [], fizz: [], bossHit: [], boss: false, won: 0, wonAdd: 0, fled: false, ring: false, angry: false, heart: false, knocked: false, aimLock: [],
    rescued: false, helped: false, puffed: false, jumped: false, thud: false,
  };
  const to = Math.min(Number(now) || 0, s.end);
  while (s.last < to && !s.done) {
    const dt = Math.min(STEP_MS, to - s.last);
    s.last += dt;
    step(s, s.last, dt / 1000, ev);
  }
  if (!s.done && s.last >= s.end) { s.done = true; s.doneAt = s.last; } // 혹시 몰라 둔 끝
  return ev;
}

/**
 * 왼쪽 엄지 누름 (순수) → 'jump'(땅에서 · 발판 끝에서 막 떨어진 바로 뒤도) | 'puff'(공중 — 누르는 동안 둥실) | 'stone' | 'stumble' | 'over'
 * 화면은 먼저 ssokTick(s, now)으로 now까지 움직인 뒤에 부른다
 */
export function ssokLeft(s, now) {
  if (s.done) return 'over';
  s.held = true;
  if (now < s.stumbleUntil || now < s.rescueUntil) return 'stumble';
  if (now < s.stoneUntil) return 'stone';
  if (s.onGround || (s.offAt && now - s.offAt <= COYOTE_MS && s.vy <= 0)) { jumpNow(s, now); return 'jump'; }
  if (now < s.rollUntil) return 'roll'; // 🔴 머금은 동안은 폴짝만(둥실 없음)
  s.puffed = true;
  return 'puff';
}

/** 왼쪽 엄지 뗌 (순수) — 둥실이면 천천히 내려오기 시작 */
export function ssokLeftUp(s) {
  s.held = false;
}

/**
 * 오른쪽 엄지 누름 (순수) → 'spit'(입에 물었으면 ⭐ 별) | 'move'(능력 기술) | 'wait'(기술 사이) | 'suck'(누르는 동안 빨아들이기) | 'stone' | 'stumble' | 'over'
 * 뱉기·기술은 다음 걸음(16ms)에 한다(s.act) — 걸음 안에서 맞힌 것·⭐를 함께 알린다
 */
export function ssokRight(s, now) {
  if (s.done) return 'over';
  s.sucking = true;
  if (now < s.stumbleUntil || now < s.rescueUntil) return 'stumble';
  if (now < s.stoneUntil) return 'stone';
  if (now < s.rollUntil) return 'roll'; // 🔴 머금은 동안은 굴러가기만
  if (s.mouth) { s.act = 'spit'; return 'spit'; }
  if (s.ability) {
    if (now < s.cdUntil) return 'wait';
    s.cdUntil = now + (s.ability === 'rock' ? ROCK_CD_MS : MOVE_CD_MS);
    s.act = 'move';
    return 'move';
  }
  return 'suck';
}

/** 오른쪽 엄지 뗌 (순수) — 빨아들이기 그침(끌려오던 것은 제자리로) */
export function ssokRightUp(s) {
  s.sucking = false;
}

/** 능력 내려놓기 (순수 · 위 줄 능력 칸을 톡) → 'drop' | 'none' | 'over' — 별이 되어 앞으로 튀어나간다(3초 안에 다시 빨아들이면 돌아온다) */
export function ssokDrop(s) {
  if (s.done) return 'over';
  if (!s.ability) return 'none';
  s.act = 'drop';
  return 'drop';
}

/** ❤️ 수 → 「세 번」의 앞말 (v450) */
const KO_TIMES = ['', '한', '두', '세', '네', '다섯'];
/** 끝 글 (순수) — 이김 · 도망 · (혹시 몰라 둔 끝) + 🤝 오늘 구한 친구 이름(도감엔 안 든다) · friends = 이번 판 친구 [{ ko }] */
export function ssokEndText(s, friends = []) {
  const n = (s.boss && s.boss.heartsMax) || BOSS.hearts; // ❤️ 수만큼 맞았다 (땅이 ❤️ 수를 바꿔도 맞게 · Codex 270차 P3)
  const times = `${KO_TIMES[n] || n} 번`;
  const head = s.win ? '🎉 이겼다!' : s.knocked ? `💫 ${times} 맞았다… 로켓단이 도망갔다! 다음엔 꼭!` : s.fled ? '🚀 로켓단이 도망갔다! 다음엔 꼭!' : '끝!';
  const met = s.freed.map((fi) => (friends[fi] && friends[fi].ko) || '친구');
  return met.length ? `${head} · 오늘 구한 친구: ${met.join(' · ')}` : head;
}

/** 멈췄던 만큼 뒤로 민다 (순수) — 앱을 내렸다 돌아오면 그대로 이어서 */
export function ssokShift(s, ms) {
  const d = nz(ms);
  if (!d) return;
  s.t0 += d; s.end += d; s.last += d;
  for (const k of ['stumbleUntil', 'graceUntil', 'rescueUntil', 'stoneUntil', 'cdUntil', 'jumpAt', 'offAt', 'helpAt', 'doneAt', 'rollUntil']) if (s[k]) s[k] += d;
  if (s.lost) s.lost.until += d;
  if (s.zap) s.zap.t += d;
  if (s.boss) {
    for (const k of ['t0', 'until', 'nextAt', 'hitAt']) if (s.boss[k]) s.boss[k] += d;
    for (const h of s.boss.helps) h.at += d;
    for (const a of s.boss.aims || []) a.at += d; // 🛸 노려 둔 것 (v464)
  }
}

// ───────────────────── 화면 (여기부터 브라우저) ─────────────────────

/** 코드로 그린 것 — 인터넷 없이도 (메카·⭐ 별은 🗺️ 대모험 그림 · 열매는 🏃 달리기 그림) */
export const ART = {
  drone: '<svg viewBox="0 0 40 25" aria-hidden="true"><ellipse cx="20" cy="15" rx="18" ry="6" fill="#adb5bd" stroke="#495057" stroke-width="2"/><path d="M9 13a11 9 0 0 1 22 0z" fill="#74c0fc" stroke="#495057" stroke-width="2"/><circle cx="20" cy="17" r="3.2" fill="#e8413b" stroke="#fff" stroke-width="1"/><text x="20" y="19.2" font-size="4.5" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text><circle cx="8" cy="16" r="1.6" fill="#ffd43b"/><circle cx="32" cy="16" r="1.6" fill="#ffd43b"/></svg>',
  bush: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 38c-2-9 4-15 10-14-1-8 8-13 13-8 5-5 14 0 11 9 4 3 3 10 0 13z" fill="#2f9e44" stroke="#1b5e20" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 30l4-6 3 7 4-8 4 8" fill="none" stroke="#69db7c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  crack: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="5" fill="#ced4da" stroke="#495057" stroke-width="3"/><path d="M20 3l-4 10 6 6-5 9 4 9M22 19l9-4M16 13l-9 3" fill="none" stroke="#343a40" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bolt: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l14.7 8.5v17L20 37 5.3 28.5v-17z" fill="#adb5bd" stroke="#495057" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="20" r="7" fill="#f1f3f5" stroke="#495057" stroke-width="3"/></svg>',
  fire: '<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M2 16C10 4 22 2 38 16 22 30 10 28 2 16z" fill="#ff922b"/><path d="M12 16c5-6 12-7 20 0-8 7-15 6-20 0z" fill="#ffd43b"/></svg>',
  rock: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 30L4 18l8-11 15-2 9 10 0 14-9 8H15z" fill="#a9a29a" stroke="#5c544c" stroke-width="3" stroke-linejoin="round"/><path d="M14 14l7 3 6-4M17 26l6-3" fill="none" stroke="#5c544c" stroke-width="2" stroke-linecap="round"/></svg>',
  // 💧 물줄기 (🌋 판 · 8×6칸) — 굵은 물방울 몸통 + 흰 빛줄 + 꼬리 물방울 둘 · 움직임 없음(mover로만 날아간다)
  water: '<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M8 15C14 7 25 5.5 32 8.5a6.5 6.5 0 0 1 0 13C25 24.5 14 23 8 15z" fill="#4dabf7" stroke="#1864ab" stroke-width="2" stroke-linejoin="round"/><path d="M15 12c4.5-2.6 10-3.2 15-1.7" fill="none" stroke="#e7f5ff" stroke-width="2.4" stroke-linecap="round"/><circle cx="4.5" cy="9.5" r="2.6" fill="#74c0fc" stroke="#1864ab" stroke-width="1.3"/><circle cx="3.5" cy="21" r="2.1" fill="#74c0fc" stroke="#1864ab" stroke-width="1.3"/></svg>',
  boss: '<svg viewBox="0 0 80 88" aria-hidden="true"><rect x="36" y="2" width="4" height="12" fill="#868e96"/><circle cx="38" cy="3" r="3.5" fill="#e8413b"/><rect x="6" y="12" width="68" height="52" rx="12" fill="#868e96" stroke="#343a40" stroke-width="3"/><rect x="14" y="20" width="52" height="18" rx="5" fill="#212529"/><path d="M20 26l9 4M60 26l-9 4" stroke="#ff6b6b" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="31" r="4" fill="#ff6b6b"/><circle cx="52" cy="31" r="4" fill="#ff6b6b"/><circle cx="40" cy="51" r="9" fill="#e8413b" stroke="#fff" stroke-width="2.5"/><text x="40" y="56" font-size="13" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text><rect x="-2" y="34" width="10" height="22" rx="4" fill="#495057"/><rect x="72" y="34" width="10" height="22" rx="4" fill="#495057"/><rect x="12" y="64" width="20" height="18" rx="3" fill="#495057"/><rect x="48" y="64" width="20" height="18" rx="3" fill="#495057"/><rect x="8" y="80" width="28" height="7" rx="3" fill="#343a40"/><rect x="44" y="80" width="28" height="7" rx="3" fill="#343a40"/></svg>',
};

/** 🤝 뒤따라오는 친구 — 사이(칸) · 크기(칸) · 보스까지 갔다 오는 시간(ms) */
const PAL_GAP = 7;
const PAL_W = 7;
const PAL_H = 8;
const PAL_ATK_MS = 700;
/** 🔒 로켓단 우리의 창살(친구 그림 위에 겹친다) · 🔴 큰 몬스터볼 */
const CAGE_SVG = '<svg viewBox="0 0 40 50" preserveAspectRatio="none" aria-hidden="true"><rect x="1.5" y="1.5" width="37" height="47" rx="4" fill="none" stroke="#495057" stroke-width="3"/><path d="M10 2v46M20 2v46M30 2v46" stroke="#495057" stroke-width="2.6"/><rect x="1.5" y="1.5" width="37" height="7" fill="#868e96"/><circle cx="20" cy="30" r="5" fill="#e8413b" stroke="#fff" stroke-width="1.5"/><text x="20" y="32.6" font-size="7" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text></svg>';
const MBALL_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fff" stroke="#212529" stroke-width="3"/><path d="M2 20a18 18 0 0 1 36 0z" fill="#e8413b" stroke="#212529" stroke-width="3"/><rect x="2" y="18" width="36" height="4" fill="#212529"/><circle cx="20" cy="20" r="6" fill="#fff" stroke="#212529" stroke-width="3"/></svg>';
/**
 * 🌀 땅 옷 (v440 · 시안 「이대로」) — 크기·움직임은 그대로 옷만(코드 그림 · 그림 파일 0장) · 없는 칸은 풀밭 그림
 * mecha 메카 · drone 드론 · bush 🔥로 태우는 것(덤불 자리) · bolt 보스가 굴리는 작은 것(빨아들임) · ball 셋째마다 큰 것(못 빨아들임) · boss 보스
 * 🌊 바다 = 잠수 헬멧 메카 · R 보트 드론 · 잔교 말뚝 · 작은 R 깡통 · 큰 R 부표 · 🚢 로켓단 잠수함 (고래·로봇 가재·게·야자나무 꼴은 쓰지 않는다)
 */
const WORLD_ART = {
  sea: {
    mecha: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="12" width="32" height="20" rx="6" fill="#9fb3c8" stroke="#495057" stroke-width="2.5"/><circle cx="20" cy="14" r="11" fill="#c9a227" stroke="#7a5c00" stroke-width="2"/><circle cx="20" cy="14" r="7.5" fill="#d0ebff" stroke="#7a5c00" stroke-width="1.5"/><circle cx="17" cy="14.5" r="1.9" fill="#f59f00"/><circle cx="23" cy="14.5" r="1.9" fill="#f59f00"/><circle cx="10.5" cy="9" r="1.2" fill="#7a5c00"/><circle cx="29.5" cy="9" r="1.2" fill="#7a5c00"/><circle cx="20" cy="3.6" r="1.2" fill="#7a5c00"/><circle cx="30" cy="27" r="5" fill="#e8413b" stroke="#fff" stroke-width="1.5"/><text x="30" y="30" font-size="7" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text><circle cx="11" cy="35" r="4.5" fill="#495057"/><circle cx="29" cy="35" r="4.5" fill="#495057"/></svg>',
    drone: '<svg viewBox="0 0 40 25" aria-hidden="true"><path d="M2 12h36l-6 9H8z" fill="#495057" stroke="#212529" stroke-width="1.8" stroke-linejoin="round"/><rect x="3" y="12" width="34" height="3" fill="#e8413b"/><rect x="14" y="4" width="14" height="8" rx="2" fill="#adb5bd" stroke="#495057" stroke-width="1.6"/><rect x="17" y="6" width="8" height="3" rx="1" fill="#74c0fc"/><circle cx="30" cy="17.5" r="2.8" fill="#e8413b" stroke="#fff" stroke-width="1"/><text x="30" y="19" font-size="4" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text><path d="M0 24q3-2.4 6 0t6 0M28 24q3-2.4 6 0t6 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
    bush: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="10" y="6" width="20" height="33" rx="3" fill="#a0673a" stroke="#5c3d1e" stroke-width="2.5"/><ellipse cx="20" cy="6.5" rx="10" ry="3.5" fill="#c08552" stroke="#5c3d1e" stroke-width="2"/><path d="M10 17q10 5 20 0M10 26q10 5 20 0" fill="none" stroke="#e9c46a" stroke-width="2.4"/></svg>',
    bolt: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="4" width="26" height="32" rx="5" fill="#ced4da" stroke="#495057" stroke-width="2.5"/><rect x="7" y="14" width="26" height="12" fill="#e8413b"/><text x="20" y="24" font-size="10" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text></svg>',
    ball: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fff" stroke="#495057" stroke-width="2.5"/><path d="M4 12h32a18 18 0 0 0-32 0zM2.5 24h35a18 18 0 0 1-2 6H4.5a18 18 0 0 1-2-6z" fill="#e8413b"/><circle cx="20" cy="18" r="6" fill="#e8413b" stroke="#fff" stroke-width="1.6"/><text x="20" y="21" font-size="8" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text></svg>',
    boss: '<svg viewBox="0 0 80 88" aria-hidden="true"><path d="M47 18V6h-8" fill="none" stroke="#495057" stroke-width="3" stroke-linejoin="round"/><rect x="34" y="3" width="6" height="6" rx="1" fill="#212529"/><path d="M32 46V26a6 6 0 0 1 6-6h14a6 6 0 0 1 6 6v20z" fill="#868e96" stroke="#343a40" stroke-width="3"/><rect x="36" y="26" width="18" height="9" rx="3" fill="#212529"/><circle cx="41" cy="30.5" r="2.6" fill="#ff6b6b"/><circle cx="49" cy="30.5" r="2.6" fill="#ff6b6b"/><path d="M2 60c0-10 10-16 22-16h40c8 0 14 6 14 16s-6 16-14 16H24C12 76 2 70 2 60z" fill="#868e96" stroke="#343a40" stroke-width="3"/><rect x="8" y="57" width="68" height="5" fill="#e8413b"/><circle cx="21" cy="51" r="3.2" fill="#ffd43b" stroke="#495057" stroke-width="1.5"/><circle cx="31" cy="51" r="3.2" fill="#ffd43b" stroke="#495057" stroke-width="1.5"/><circle cx="7" cy="64" r="3.6" fill="#343a40"/><circle cx="60" cy="64" r="8" fill="#e8413b" stroke="#fff" stroke-width="2.5"/><text x="60" y="68.3" font-size="12" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text><path d="M78 52v16" stroke="#495057" stroke-width="3.5" stroke-linecap="round"/><path d="M0 76q5-4 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0V88H0z" fill="#1c7ed6"/><path d="M0 76q5-4 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0" fill="none" stroke="#d0ebff" stroke-width="2"/></svg>',
  },
  // 🌋 화산 (🌋 판) = 내열 장갑 메카 · 주황 띠 R 드론 · 마른 덤불 · 작은 현무암 돌(내 🪨 탄과 갈리게 검게) · 뜨거운 큰 돌 · ⛏️ 로켓단 드릴 탱크
  //   (불 머리 꼬마 적 · 드릴을 머금는 장치는 쓰지 않는다 · 드릴 끝은 viewBox 안 1.5 — 밖이면 잘렸다)
  fire: {
    mecha: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="2" width="3" height="7" fill="#868e96"/><circle cx="10.5" cy="2.5" r="2.5" fill="#e8413b"/><rect x="4" y="8" width="32" height="24" rx="6" fill="#e9ecef" stroke="#868e96" stroke-width="2.5"/><rect x="9" y="13" width="22" height="9" rx="3" fill="#f59f00" stroke="#b35c00" stroke-width="1.2"/><circle cx="15" cy="17.5" r="2.4" fill="#5c2a00"/><circle cx="25" cy="17.5" r="2.4" fill="#5c2a00"/><rect x="5.3" y="24" width="18" height="3.2" fill="#ff922b"/><circle cx="30" cy="27" r="5" fill="#e8413b" stroke="#fff" stroke-width="1.5"/><text x="30" y="29.52" font-size="7" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text><circle cx="11" cy="35" r="4.5" fill="#495057"/><circle cx="29" cy="35" r="4.5" fill="#495057"/></svg>',
    drone: '<svg viewBox="0 0 40 25" aria-hidden="true"><ellipse cx="20" cy="15" rx="18" ry="6" fill="#adb5bd" stroke="#495057" stroke-width="2"/><path d="M3 14.5h34v2.4H3z" fill="#ff922b"/><path d="M9 13a11 9 0 0 1 22 0z" fill="#ffc078" stroke="#495057" stroke-width="2"/><circle cx="20" cy="18" r="3" fill="#e8413b" stroke="#fff" stroke-width="1.5"/><text x="20" y="19.548" font-size="4.3" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text></svg>',
    bush: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 38c-2-9 4-15 10-14-1-8 8-13 13-8 5-5 14 0 11 9 4 3 3 10 0 13z" fill="#c9a26b" stroke="#7c5a2c" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 30l4-6 3 7 4-8 4 8" fill="none" stroke="#e9cf9a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bolt: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 30L4 18l8-11 15-2 9 10 0 14-9 8H15z" fill="#495057" stroke="#212529" stroke-width="3" stroke-linejoin="round"/><path d="M14 14l7 3 6-4M17 26l6-3" fill="none" stroke="#ff922b" stroke-width="2" stroke-linecap="round"/></svg>',
    ball: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 30L4 18l8-11 15-2 9 10 0 14-9 8H15z" fill="#e8590c" stroke="#7a2a05" stroke-width="3" stroke-linejoin="round"/><path d="M14 14l7 3 6-4M17 26l6-3" fill="none" stroke="#ffd43b" stroke-width="2" stroke-linecap="round"/></svg>',
    boss: '<svg viewBox="0 0 80 88" aria-hidden="true"><rect x="14" y="68" width="64" height="17" rx="8.5" fill="#343a40"/><circle cx="23" cy="76.5" r="5" fill="#868e96"/><circle cx="35" cy="76.5" r="5" fill="#868e96"/><circle cx="47" cy="76.5" r="5" fill="#868e96"/><circle cx="59" cy="76.5" r="5" fill="#868e96"/><circle cx="70" cy="76.5" r="5" fill="#868e96"/><path d="M18 68V44a8 8 0 0 1 8-8h42a8 8 0 0 1 8 8v24z" fill="#adb5bd" stroke="#343a40" stroke-width="3"/><rect x="20" y="60" width="54" height="5" fill="#ff922b"/><path d="M40 36V22a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v14z" fill="#868e96" stroke="#343a40" stroke-width="3"/><rect x="44" y="21" width="20" height="9" rx="3" fill="#212529"/><circle cx="50" cy="25.5" r="2.6" fill="#ff6b6b"/><circle cx="58" cy="25.5" r="2.6" fill="#ff6b6b"/><rect x="70" y="20" width="5" height="16" fill="#495057"/><circle cx="58" cy="48" r="8" fill="#e8413b" stroke="#fff" stroke-width="2.5"/><text x="58" y="52.32" font-size="12" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">R</text><rect x="12" y="45" width="10" height="12" rx="2" fill="#495057"/><path d="M15 39v24L1.5 51z" fill="#ffd43b" stroke="#b07d00" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 44l-8 4M15 51l-11 1M15 58l-8-3" stroke="#b07d00" stroke-width="2" stroke-linecap="round"/></svg>',
  },
};
/**
 * 🔥 불기둥 그림 (🌋 판 · 4×16칸 = viewBox 20×80) — id 없는 단색 세 겹 · 모습은 class만 바꾼다(.gs-flame.is-on/dim/off/warm/out · is-wet)
 * gs-fl-on 큰 불 · gs-fl-dim 곧 꺼짐(같은 키 — 그림 = 판정) · gs-fl-warm 곧 켜짐(점선) · gs-fl-slit 쇠창살 틈 · gs-fl-wet 💧로 끈 물웅덩이 · gs-fl-steam 김 한 번
 */
const FLAME_SVG = '<svg viewBox="0 0 20 80" aria-hidden="true"><g class="gs-fl-on"><path d="M2 73.6C1.2 56 2.4 41.6 3.2 28.8C4.8 33.6 5.6 24 6.8 14.4C8 20.8 8.8 11.2 10 2.4C11.2 11.2 12 19.2 13.6 12.8C14.4 24 15.6 32 16.8 27.2C17.6 41.6 18.8 57.6 18 73.6Z" fill="#e8590c" stroke="#5c1504" stroke-width="1.2" stroke-linejoin="round"/><path d="M4.8 73.6C4 60.8 5.2 49.6 6 41.6C7.2 45.6 8 36.8 8.8 30.4C9.6 36.8 10.4 40 11.6 33.6C12.4 43.2 13.6 48 14.4 44.8C15.2 56 15.6 64 15.2 73.6Z" fill="#ffa94d"/><path d="M8 73.6C7.6 67.2 8.4 62.4 10 52.8C11.6 62.4 12.4 67.2 12 73.6Z" fill="#fff3bf"/></g><g class="gs-fl-dim"><path d="M2 73.6C1.2 56 2.4 41.6 3.2 28.8C4.8 33.6 5.6 24 6.8 14.4C8 20.8 8.8 11.2 10 2.4C11.2 11.2 12 19.2 13.6 12.8C14.4 24 15.6 32 16.8 27.2C17.6 41.6 18.8 57.6 18 73.6Z" fill="#c92a2a" stroke="#5c1504" stroke-width="1.2" stroke-linejoin="round"/><path d="M4.8 73.6C4 60.8 5.2 49.6 6 41.6C7.2 45.6 8 36.8 8.8 30.4C9.6 36.8 10.4 40 11.6 33.6C12.4 43.2 13.6 48 14.4 44.8C15.2 56 15.6 64 15.2 73.6Z" fill="#e8590c"/><path d="M6.8 12c-1.3-2.4 1.3-4 0-6.4M16.8 24.8c-1.3-2.4 1.3-4 0-6.4" fill="none" stroke="#dee2e6" stroke-width="1.2" stroke-linecap="round"/></g><g class="gs-fl-warm"><path d="M2 73.6C1.2 56 2.4 41.6 3.2 28.8C4.8 33.6 5.6 24 6.8 14.4C8 20.8 8.8 11.2 10 2.4C11.2 11.2 12 19.2 13.6 12.8C14.4 24 15.6 32 16.8 27.2C17.6 41.6 18.8 57.6 18 73.6Z" fill="none" stroke="#ffe8cc" stroke-width="1.2" stroke-dasharray="3 2.4" stroke-linejoin="round"/></g><rect x="0.7" y="72" width="18.6" height="8" rx="1.2" fill="#343a40" stroke="#141010" stroke-width="1"/><path class="gs-fl-slit" d="M5.3 74.4v3.2M10 74.4v3.2M14.7 74.4v3.2" stroke-width="1.4" stroke-linecap="round"/><g class="gs-fl-wet"><ellipse cx="10" cy="72" rx="8" ry="2.2" fill="#4dabf7" stroke="#1864ab" stroke-width="0.8"/><path d="M10 63c-1.4 2.4-1.7 3.6-1.7 4.4a1.7 1.7 0 0 0 3.4 0c0-.8-.3-2-1.7-4.4z" fill="#74c0fc" stroke="#1864ab" stroke-width="0.8"/></g><g class="gs-fl-steam"><path d="M6.7 68.8c-2-4 2-6.4 0-10.4M13.3 68.8c-2-4.8 2.7-7.2 0-12" fill="none" stroke="#f1f3f5" stroke-width="1.6" stroke-linecap="round"/></g></svg>';

/** 능력 그림(HTML) — 🔥·⚡는 그림 글자 · 바위는 코드로 그린 돌(옛 기기 글꼴에 🪨가 없을 수 있다) · 떠오르는 글에는 abName */
const abIcon = (ab) => (ab === 'rock' ? `<span class="gs-ico">${ART.rock}</span>` : ABILITIES[ab].emoji);
const abName = (ab) => [ABILITIES[ab].emoji, ABILITIES[ab].ko].filter(Boolean).join(' ');
/** 🌀 빨아들이는 바람 — 입에서 앞으로 퍼지는 점선 셋(점선이 입 쪽으로 흐른다) */
const WIND_SVG = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M2 20Q50 2 98 3"/><path d="M2 20H98"/><path d="M2 20Q50 38 98 37"/></svg>';

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
/** 애니메이션 다시 틀기 — 꼴을 뗐다가 다시 붙인다 */
function replay(node, cls) {
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
}
const pctX = (x) => `${x}%`;
const pctY = (y) => `${((y / ADV_H) * 100).toFixed(3)}%`;
/** 가만히 있는 것을 % 자리에 — 화면 크기가 바뀌어도 다시 잴 것 없다 */
function place(e, x, y, w, h) {
  e.style.left = pctX(x);
  e.style.bottom = pctY(y);
  e.style.width = pctX(w);
  e.style.height = pctY(h);
}

/**
 * 한 판 돌리기 → { done: Promise<{ score, quit, world, win, land, line }>, stop(), music() }
 * stage = 그릴 자리(비워서 쓴다) · o.hero = 주인공 { html } (파트너 그림 또는 캐릭터) · o.art = { 100: 찌리리공, 17: 피죤 그림 주소|null } · o.rng
 * o.world = 🌀 이번 판 땅 id (v440 — gameview ssokPrep이 고른다 · 없으면 🌿 풀밭) · o.tier = 🥈🥇 보스 단계(v464 — ssokPrep이 그 땅 진행으로 · 없으면 동)
 * done: land = 끝까지 한 판이면 { id, v: 1 끝까지 · 이기면 그 단계 메달(ssokWinV — 2 🏅 · 3 🥈 · 4 🥇) } (보스를 이기든 도망가든 — ✕로 판 도중 그만두면 null) ·
 *   line = 끝 화면 한 줄(「🌊 바다 🥈!」) · tier · bout = 📤 보스 싸움 한 줄 재료 { tier, res, sec, hearts, max } (끝까지 한 판만 · v464)
 * stop()은 ✕·집을 닫을 때 — 그 자리에서 끝(quit)
 */
export function runSsok(stage, o = {}) {
  const now = () => performance.now();
  const rng = typeof o.rng === 'function' ? o.rng : Math.random;
  const W = ssokWorld(o.world); // 🌀 이번 판 땅 (v440)
  const WA = WORLD_ART[W.id] || {};
  const tier = Number.isSafeInteger(o.tier) && o.tier >= 1 && o.tier <= SSOK_TIER_MAX ? o.tier : 1; // 🥈🥇 보스 단계 (v464)
  stage.innerHTML = '';
  const root = el('div', 'gd ga gs');
  const top = el('div', 'gd-top');
  const scoreEl = el('span', 'gd-score', '⭐ 0');
  // 능력 칸 — 톡 하면 내려놓는다 (능력이 있을 때만 보인다)
  const abBtn = el('button', 'btn gs-ab');
  abBtn.type = 'button';
  abBtn.hidden = true;
  const prog = el('div', 'ga-prog');
  const progIn = el('i');
  prog.append(progIn, el('span', 'ga-prog-flag', W.bossEmoji));
  // 🤖 보스 체력 — 싸움터에 들어서면 길 막대 대신 (끝 그림은 그 땅 보스 — 풀밭 🤖 · 바다 🚢)
  const hp = el('div', 'gs-hp');
  const hpIn = el('i');
  hp.append(hpIn, el('span', 'gs-hp-ico', W.bossEmoji));
  hp.hidden = true;
  // ❤️ 내 목숨 — 보스 싸움에서만 (v450 · 길에서는 꽈당만이라 숨김)
  const heartsEl = el('span', 'gs-hearts');
  heartsEl.hidden = true;
  const showHearts = (n, max) => { heartsEl.textContent = '❤️'.repeat(n) + '🤍'.repeat(Math.max(0, max - n)); }; // max = 이 보스의 처음 ❤️ 수 (Codex 270차 P3)
  // 🤝 구한 친구 수 — 처음엔 숨김
  const palsEl = el('span', 'gs-pals');
  palsEl.hidden = true;
  top.append(scoreEl, palsEl, abBtn, prog, hp, heartsEl);
  const field = el('div', `ga-field gs-field is-w-${W.id}`); // 🌀 땅 배경은 css .gs-field.is-w-* 안에서만(🗺️ 대모험과 같이 쓰는 .ga-* 꼴은 그대로)
  field.setAttribute('aria-label', '왼쪽 엄지: 톡 하면 폴짝, 꾹 누르면 둥실 · 오른쪽 엄지: 꾹 누르면 빨아들이기, 톡 하면 뱉기나 기술');
  const far = el('div', 'ga-far');
  const near = el('div', 'ga-near');
  const world = el('div', 'ga-world');
  // 두 엄지 자리 — 처음 3초는 크게, 그 뒤엔 흐리게 늘
  const zoneL = el('span', 'gs-zone is-l', '👈 톡 폴짝 · 꾹 둥실');
  const zoneR = el('span', 'gs-zone is-r', '꾹 빨아들이기 · 톡 뱉기 👉');
  field.append(far, near, world, zoneL, zoneR);
  const hint = el('p', 'ga-hint', '왼쪽 엄지 톡 폴짝 · 꾹 둥실 — 오른쪽 엄지 꾹 빨아들이기 · 톡 뱉기·기술');
  const fx = el('div', 'gd-fx');
  const banner = el('div', 'gd-banner', '준비!');
  banner.appendChild(el('small', 'gs-land', `${W.emoji} ${W.ko}${tier > 1 ? ` · ${SSOK_TIERS[tier].medal} 보스` : ''}`)); // 「준비!」 밑에 이번 판 땅 이름 (v440 — 셈 글 없이 이름만) · 🥈🥇 보스면 그 메달 (v464)
  root.append(top, field, hint, fx, banner);
  stage.appendChild(root);

  let unit = 3; // 한 칸 = px (마당 너비 ÷ 100)
  const measure = () => {
    const w = field.getBoundingClientRect().width;
    if (w > 0) unit = w / ADV_W;
    far.style.backgroundSize = `${50 * unit}px 100%`;
    near.style.backgroundSize = `${30 * unit}px 100%`;
  };
  // 그림 — 받은 그림이 깨지면 코드로 그린 모습으로
  let volt = (o.art && o.art[SSOK_ART.volt]) || '';
  const bird = (o.art && o.art[SSOK_ART.bird]) || '';
  const voltEl = (e) => {
    if (volt) {
      const img = el('img');
      img.alt = '';
      img.draggable = false;
      img.addEventListener('error', () => { volt = ''; e.innerHTML = DIG_FALLBACK.voltorb; });
      img.src = volt;
      e.appendChild(img);
    } else e.innerHTML = DIG_FALLBACK.voltorb;
  };

  let s = null;
  let timer = 0;
  let frame = 0;
  let pausedAt = 0;
  let finished = false;
  let endTimer = 0;
  let introTimer = 0;
  let warned = false;
  let resolveDone;
  const done = new Promise((r) => { resolveDone = r; });
  const els = new Map(); // 물건 n → 그림
  const warns = new Map(); // 🛸 노림 n → 빨간 줄 (v464 — 같은 n의 노림탄이 나오면 지운다)
  let me = null;
  let meIn = null;
  let meAb = null;
  let birdEl = null;
  let bossEl = null;
  let zapEl = null;
  let lostN = 0; // 그려 둔 능력 별의 번호
  let ballEl = null; // 🔴 머금은 몬스터볼(내 몸 위)
  // 🤝 이번 판 친구 셋 { id, ko, art? } — 게임기가 준비해 준다(gameview prep · 그림은 미리 받음) · 없으면(시험) 여기서 고른다(길 rng는 안 씀)
  const friends = (Array.isArray(o.friends) && o.friends.length ? o.friends : ssokFriendPick(Math.random, FRIEND_MAX, W.friendIds)).slice(0, FRIEND_MAX);
  const pals = []; // 뒤따라오는 친구 그림 [{ fi, e, atkAt }]
  /** 친구 그림 — 받은 그림 · 깨지거나 없으면 🐾 */
  const palArt = (e, fi) => {
    const f = friends[fi] || {};
    if (f.art) {
      const img = el('img');
      img.alt = f.ko || '';
      img.draggable = false;
      img.addEventListener('error', () => { e.innerHTML = '<span class="gs-pal-emoji">🐾</span>'; });
      img.src = f.art;
      e.appendChild(img);
    } else e.innerHTML = '<span class="gs-pal-emoji">🐾</span>';
  };
  const palName = (fi) => (friends[fi] && friends[fi].ko) || '친구';

  /** 움직이는 것 하나 그리기 (메카·드론·굴러오는 것·날아가는 것·능력 별) — 자리는 draw에서 transform으로 */
  const mover = (n, cls, html, w, h) => {
    const e = el('span', cls);
    if (html) e.innerHTML = html;
    place(e, 0, 0, w, h);
    world.appendChild(e);
    els.set(n, e);
    return e;
  };
  const mechaEl = (m) => {
    const e = mover(m.n, `ga-mecha gs-mecha${m.ab ? ` is-${m.ab}` : ''}`, WA.mecha || ADV_DRAW.mecha, m.w, m.h);
    if (m.ab) { const g = el('span', 'gs-badge'); g.innerHTML = abIcon(m.ab); e.appendChild(g); } // 머리 위 타입 그림 = 능력 메카
  };
  const fruitEl = (it) => {
    const e = el('span', `ga-obj is-${it.kind}`);
    e.innerHTML = RUN_ART[it.kind];
    place(e, it.x, it.y, it.w, it.h);
    world.appendChild(e);
    els.set(it.n, e);
    return e;
  };

  /** 길 그리기 — 판을 시작할 때 한 번 (가만히 있는 것은 %로) */
  const build = () => {
    const st = s.stage;
    world.innerHTML = '';
    els.clear();
    for (const [a, b] of st.ground) {
      const g = el('span', 'ga-ground');
      place(g, a, 0, b - a, GROUND);
      world.appendChild(g);
    }
    for (const b of st.solids) {
      const e = el('span', 'ga-solid');
      place(e, b.x, 0, b.w, b.top);
      world.appendChild(e);
    }
    for (const b of s.blocks) {
      const e = el('span', `ga-obj gs-block is-${b.kind}`);
      e.innerHTML = WA[b.kind] || ART[b.kind];
      place(e, b.x, b.y, b.w, b.h);
      world.appendChild(e);
      els.set(b.n, e);
    }
    // 🔥 불기둥 (🌋 판) — 가만히(%로 한 번) · 열매·메카보다 먼저 붙여 그 뒤에 깔린다 · 모습은 draw가 class로
    for (const f of s.flames || []) {
      const e = el('span', 'ga-obj gs-flame is-off');
      e.innerHTML = FLAME_SVG;
      place(e, f.x, f.y, f.w, f.h);
      world.appendChild(e);
      els.set(f.n, e);
    }
    for (const it of s.fruits) fruitEl(it);
    for (const v of s.volts) {
      const e = el('span', 'ga-obj is-volt');
      voltEl(e);
      place(e, v.x, v.y, v.w, v.h);
      world.appendChild(e);
      els.set(v.n, e);
    }
    for (const m of s.mechas) mechaEl(m);
    for (const d of s.drones) mover(d.n, 'ga-mecha gs-drone', WA.drone || ART.drone, d.w, d.h);
    // 🔒 로켓단 우리 — 갇힌 친구 그림 위에 창살 · 🔴 큰 몬스터볼
    for (const c of s.cages) {
      const e = el('span', 'gs-cage');
      const mon = el('span', 'gs-cage-mon');
      palArt(mon, c.fi);
      const bars = el('span', 'gs-bars');
      bars.innerHTML = CAGE_SVG;
      e.append(mon, bars);
      place(e, c.x, c.y, c.w, c.h);
      world.appendChild(e);
      els.set(c.n, e);
    }
    for (const b of s.mballs) {
      const e = el('span', 'ga-obj gs-mball');
      e.innerHTML = MBALL_SVG;
      place(e, b.x, b.y, b.w, b.h);
      world.appendChild(e);
      els.set(b.n, e);
    }
    // 🤖 싸움터 — 보스는 처음부터 서 있다(멀리서 보인다)
    bossEl = el('span', `gs-boss${tier > 1 ? ` is-tier-${tier}` : ''}`); // 🥈🥇 강해진 보스 — 은빛·금빛 테두리와 머리 위 메달 (v464 · css)
    bossEl.innerHTML = WA.boss || ART.boss;
    const BB = st.boss || BOSS; // 🌀 땅 보스 수치 (v440 — 이때 s.boss는 아직 null)
    place(bossEl, st.arenaX + ARENA.bossX, GROUND, BB.w, BB.h);
    if (W.type && W.typeEmoji && Array.isArray(W.badge)) {
      // 가슴 타입 배지 — 그림 글자만(svg를 넣으면 .gs-boss svg 맞음·쓰러짐 움직임이 배지에도 걸린다) · 맞는 능력이면 「효과가 굉장했다!」
      const g = el('span', `gs-badge gs-boss-type is-t-${W.type}`, W.typeEmoji);
      g.style.left = `${W.badge[0]}%`;
      g.style.top = `${W.badge[1]}%`;
      bossEl.appendChild(g);
    }
    world.appendChild(bossEl);
    me = el('div', 'ga-me gs-me');
    meIn = el('div', 'ga-me-in');
    meIn.innerHTML = (o.hero && o.hero.html) || '<span class="gd-pal-emoji">🐾</span>';
    const wind = el('span', 'gs-wind');
    wind.innerHTML = WIND_SVG;
    me.append(wind, meIn);
    meAb = el('span', 'gs-me-ab');
    meAb.hidden = true;
    me.appendChild(meAb);
    ballEl = el('span', 'gs-me-ball');
    ballEl.innerHTML = MBALL_SVG;
    me.appendChild(ballEl); // 🔴 머금은 동안만 보인다(is-ball)
    place(me, 0, 0, ME.w, ME.h);
    world.appendChild(me);
    birdEl = el('div', 'ga-bird');
    if (bird) {
      const img = el('img');
      img.alt = '';
      img.draggable = false;
      img.addEventListener('error', () => { birdEl.innerHTML = '<span>🐦</span>'; });
      img.src = bird;
      birdEl.appendChild(img);
    } else birdEl.innerHTML = '<span>🐦</span>';
    birdEl.hidden = true;
    place(birdEl, 0, 0, 14, 14);
    world.appendChild(birdEl);
    zapEl = el('span', 'gs-zap');
    zapEl.hidden = true;
    world.appendChild(zapEl);
  };
  const drop = (n, cls, ms = 450) => {
    const e = els.get(n);
    els.delete(n);
    if (!e) return;
    if (!cls) { e.remove(); return; }
    e.classList.add(cls);
    setTimeout(() => e.remove(), ms);
  };
  /** 떠오르는 글 — 길 위의 자리(칸)를 지금 화면 자리로 */
  const fly = (text, x, y, cls) => {
    const a = field.getBoundingClientRect();
    const b = root.getBoundingClientRect();
    const cam = s ? ssokCam(s) : 0;
    const f = el('span', `gd-fly ${cls || ''}`, text);
    f.style.left = `${a.left - b.left + (x - cam) * unit}px`;
    f.style.top = `${a.top - b.top + (ADV_H - y) * unit - 12}px`;
    fx.appendChild(f);
    setTimeout(() => f.remove(), 900);
  };
  const at = (e, x, y) => { e.style.transform = `translate3d(${(x * unit).toFixed(1)}px, ${(-y * unit).toFixed(1)}px, 0)`; };

  const syncAb = () => {
    const ab = s && s.ability;
    abBtn.hidden = !ab;
    if (ab) {
      abBtn.innerHTML = `${abIcon(ab)} ${ABILITIES[ab].ko} · 놓기`;
      abBtn.setAttribute('aria-label', `${ABILITIES[ab].ko} 능력 내려놓기`);
    }
    if (meAb) {
      meAb.hidden = !ab;
      if (ab && meAb.dataset.ab !== ab) { meAb.innerHTML = abIcon(ab); meAb.dataset.ab = ab; }
    }
  };

  const draw = () => {
    if (!s) return;
    const t = s.last;
    const cam = ssokCam(s);
    world.style.transform = `translate3d(${(-cam * unit).toFixed(1)}px, 0, 0)`;
    far.style.transform = `translate3d(${(-((cam * 0.2) % 50) * unit).toFixed(1)}px, 0, 0)`;
    near.style.transform = `translate3d(${(-((cam * 0.5) % 30) * unit).toFixed(1)}px, 0, 0)`;
    for (const lst of [s.mechas, s.drones, s.rollers, s.shots]) {
      for (const m of lst) {
        const e = els.get(m.n);
        if (!e) continue;
        at(e, m.x, m.y);
        if (m.vx !== undefined) e.classList.toggle('is-r', m.vx > 0 && lst !== s.shots);
        e.classList.toggle('is-pull', !!m.pull);
      }
    }
    for (const f of s.fruits) if (f.pull) { const e = els.get(f.n); if (e) place(e, f.x, f.y, f.w, f.h); }
    // 🔥 불기둥 모습 — 엔진과 같은 셈(ssokFlameLook) · 바뀔 때만 class를 다시 쓴다(기둥마다 4초에 네 번 · 끝없는 CSS 움직임 없음)
    for (const f of s.flames || []) {
      const e = els.get(f.n);
      if (!e) continue;
      const k = ssokFlameLook(s, f, t);
      if (e.dataset.look !== k) { e.dataset.look = k; e.className = `ga-obj gs-flame is-${k}`; }
    }
    // 🔴 몬스터볼은 늘 — 빨아들이다 놓으면 엔진은 땅으로 되돌리는데(release) 그림은 끌려오던 높이에 남았다 (🔍 Codex 178차 P1)
    for (const b of s.mballs) { const e = els.get(b.n); if (e) place(e, b.x, b.y, b.w, b.h); }
    if (s.lost) { const e = els.get(s.lost.n); if (e) at(e, s.lost.x, s.lost.y); }
    at(me, s.x, s.y);
    me.classList.toggle('is-ball', t < s.rollUntil);
    // 🤝 뒤따라오는 친구 — 내 뒤로 줄지어(땅이면 땅에 · 내가 뜨면 조금 아래로) · 🤖 보스에서 몸통박치기 때는 보스까지 갔다가 돌아온다
    //   몸통박치기 시각은 화면 시계(now) — 마지막 일격이면 게임 시계(s.last)가 멈춰 친구가 제자리에 서 있었다 (🔍 Codex 178차 P1) · 숨은 동안은 onVis가 민다
    const wall = now();
    for (const p of pals) {
      const k = pals.indexOf(p);
      let x = s.x - (k + 1) * PAL_GAP;
      let y = Math.max(GROUND, s.y - (k + 1) * 2);
      if (p.atkAt && s.boss && wall - p.atkAt < PAL_ATK_MS) {
        const q = (wall - p.atkAt) / PAL_ATK_MS;
        const go = q < 0.5 ? q * 2 : (1 - q) * 2; // 갔다가 돌아오기
        x += (s.boss.x - PAL_W - x) * go;
        y = GROUND;
      }
      at(p.e, x, y);
    }
    me.classList.toggle('is-air', !s.onGround);
    me.classList.toggle('is-puff', s.puffed);
    me.classList.toggle('is-suck', s.sucking && !s.mouth && !s.ability && t >= s.stumbleUntil && t >= s.stoneUntil && t >= s.rollUntil); // 엔진 canSuck과 같게(굴러가는 동안엔 바람 없음)
    me.classList.toggle('is-full', !!s.mouth);
    me.classList.toggle('is-stone', t < s.stoneUntil);
    me.classList.toggle('is-grace', t >= s.stumbleUntil && t < s.graceUntil); // ❤️ 맞은 뒤 깜빡이는 동안은 안 다친다 (v450)
    const carried = t < s.rescueUntil || (s.helpAt > 0 && t - s.helpAt < HELP_ANIM_MS);
    birdEl.hidden = !carried;
    if (carried) at(birdEl, s.x, s.y + ME.h + 1);
    me.classList.toggle('is-carried', carried);
    zapEl.hidden = !s.zap || t - s.zap.t > 260;
    if (!zapEl.hidden) place(zapEl, s.zap.x - 2, s.zap.y, 4, ADV_H - s.zap.y);
    if (s.boss) {
      hpIn.style.transform = `scaleX(${(s.boss.hp / (s.boss.max || BOSS.hp)).toFixed(3)})`;
      if (bossEl) bossEl.classList.toggle('is-hit', t - s.boss.hitAt < 220);
      if (bossEl) bossEl.classList.toggle('is-aiming', !s.done && !!(s.boss.aims && s.boss.aims.length)); // 🛸 노리는 동안 빛남 (v464)
    } else progIn.style.transform = `scaleX(${Math.max(0, Math.min(1, (s.x - START_X) / (s.stage.arenaX + ME.screen - START_X))).toFixed(3)})`;
  };
  const apply = (ev) => {
    if (!s) return;
    const head = (text, cls) => fly(text, s.x + ME.w / 2, s.y + ME.h + 4, cls);
    for (const g of ev.got) {
      drop(g.o.n, g.sucked ? '' : 'is-got');
      head(`+${g.pts}`, g.pts > 1 ? 'is-big' : '');
      if (g.pts > 1) sfx.twinkle(); else sfx.ding();
    }
    if (ev.pulling.length) sfx.drag();
    for (const m of ev.mouthed) { drop(m.o.n, ''); head(m.pts ? `쏙! +${m.pts}` : '쏙!', ''); sfx.plop(); }
    for (const a of ev.ability) {
      drop(a.o.n, '');
      head(`${abName(a.ab)} 능력!`, 'is-big');
      sfx.levelUp();
    }
    if (ev.regained) { head(`${abName(ev.regained)} 다시 내 능력!`, 'is-big'); sfx.twinkle(); }
    // 튀어나간 능력 별 — 하나뿐(새로 튀어나가면 옛것은 지운다) · 사라지면 반짝 · 되찾으면 바로
    if (lostN && (!s.lost || s.lost.n !== lostN)) { drop(lostN, ev.lostGone ? 'is-got' : ''); lostN = 0; }
    if (s.lost && !lostN) {
      lostN = s.lost.n;
      const g = el('span', 'gs-badge');
      g.innerHTML = abIcon(s.lost.ab);
      mover(lostN, 'gs-lost', ADV_DRAW.star, s.lost.w, s.lost.h).appendChild(g);
    }
    if (ev.dropped) head('능력을 내려놓았어요', '');
    // 날아가는 것 — 새로 나간 것은 그림을 만들고, 끝난 것은 지운다
    for (const sh of s.shots) if (!els.has(sh.n)) mover(sh.n, `gs-shot is-${sh.kind}`, sh.kind === 'star' ? ADV_DRAW.star : ART[sh.kind], sh.w, sh.h);
    for (const sh of ev.shotGone) drop(sh.n, ev.fizz.includes(sh) ? 'is-got' : '');
    if (ev.spat) sfx.whoosh();
    if (ev.move === 'fire' || ev.move === 'water') sfx.whoosh();
    if (ev.zap) sfx.zap();
    if (ev.ring) replay(me, 'is-ring'); // ⚡ 몸 둘레 번개
    if (ev.rocked) { sfx.boom(); vibrate(40); }
    for (const k of ev.killed) {
      drop(k.o.n, k.by === 'stomp' ? 'is-squash' : 'is-knock');
      if (k.pts) fly(`${k.by === 'water' ? '첨벙' : '펑'}! +${k.pts}`, k.o.x + k.o.w / 2, k.o.y + k.o.h + 2, 'is-big');
      sfx.boom();
    }
    for (const b of ev.opened) {
      drop(b.b.n, 'is-knock');
      fly(`${b.b.kind === 'bush' ? '활활' : '와장창'}! +${b.pts}`, b.b.x + b.b.w / 2, b.b.y + b.b.h + 2, 'is-big');
      if (s.fruits.includes(b.gold)) fruitEl(b.gold).classList.add('is-pop'); // 같은 걸음에 먹었으면(덤불에 붙어 선 채 🔥) 그리지 않는다 — 먹은 ✨ 그림이 남았다(Codex 258차)
      sfx.twinkle();
    }
    // 💧 불기둥을 끔 (🌋 판) — 쇠창살·물웅덩이는 남긴다(꺼짐과 끔이 달라 보여야 「다시 켜질까」 기다리지 않는다) · ✨ 금 열매
    const flameOut = (f, cls) => {
      const e = els.get(f.n);
      els.delete(f.n);
      if (e) { e.dataset.look = 'out'; e.className = `ga-obj gs-flame ${cls}`; }
    };
    for (const d of ev.doused) {
      flameOut(d.f, 'is-out is-wet');
      fly('치익!', d.f.x + d.f.w / 2, d.f.y + d.f.h + 2, 'is-big');
      if (s.fruits.includes(d.gold)) fruitEl(d.gold).classList.add('is-pop'); // 기둥 바로 앞에서 끄면 같은 걸음에 먹는다
      sfx.twinkle();
    }
    if (ev.thud) sfx.tick();
    for (const h of ev.hurt) {
      if (h.kind === 'flame') flameOut(h.o, 'is-out'); // 🔥 켜진 불기둥에 닿음 — 그 기둥은 김을 내며 꺼진다
      else drop(h.o.n, 'is-knock');
      head(h.kind === 'flame' ? '앗 뜨거! 꽈당!' : h.kind === 'aim' ? '슝! 꽈당!' : h.kind === 'volt' || ((h.kind === 'ball' || h.kind === 'hop') && W.ballZap) ? '찌릿! 꽈당!' : '꽈당!', 'is-zap'); // 🌊 큰 R 부표는 전기가 아니다 · 🛸 노림탄(v464)
      replay(me, 'is-bonk');
      sfx.hit();
      vibrate(80);
    }
    if (ev.heart && s.boss) { showHearts(s.boss.hearts, s.boss.heartsMax); replay(heartsEl, 'is-lost'); vibrate(160); } // ❤️ 하나 잃음 (v450)
    if (ev.spilled) head('앗, 놓쳤다!', 'is-zap');
    for (const v of ev.rolled) drop(v.n, 'is-roll');
    // 🛸 노림 (v464) — 노린 높이에 싸움터를 가로지르는 빨간 줄(보스 쪽 끝에 🎯) · 그 노림탄이 나오면 줄을 지우고 그 땅 드론 그림으로 날아온다
    for (const a of ev.aimLock) {
      const e = el('span', 'gs-aim-warn');
      const x0 = s.stage.arenaX;
      place(e, x0, a.y + SSOK_KINDS.aim.h / 2 - 1, (s.boss ? s.boss.x : x0 + ARENA.bossX) - x0, 1); // 1칸 높이 칸의 윗변(점선) = 노림탄 가운데
      world.appendChild(e);
      warns.set(a.n, e);
      sfx.tick();
    }
    for (const r of ev.thrown) {
      if (r.kind === 'aim') {
        const w = warns.get(r.n);
        if (w) { w.remove(); warns.delete(r.n); }
        mover(r.n, 'ga-obj gs-roller is-aim', WA.drone || ART.drone, r.w, r.h);
        sfx.whoosh();
        continue;
      }
      mover(r.n, `ga-obj gs-roller is-${r.kind}`, r.kind === 'bolt' ? WA.bolt || ART.bolt : WA.ball || '', r.w, r.h);
      if (r.kind !== 'bolt' && !WA.ball) voltEl(els.get(r.n)); // 큰 것·🎾 튀는 공 (v450)
    }
    for (const r of ev.rolledOff) drop(r.n, '');
    // 🐦 구덩이 — 🌋는 땅 표 pitSay(「앗 뜨거!」)를 피죤 그림 위에(긴 글은 왼쪽이 잘린다 · 빨강·흔들림 없이 흰 글) · 다른 땅은 그대로
    if (ev.rescued) { if (W.pitSay) fly(W.pitSay, s.x + ME.w / 2, s.y + ME.h + 22, ''); else head('피죤이 건너편으로!', ''); sfx.whoosh(); }
    if (ev.helped) { head('영차! 피죤이 올려 줬어요', ''); sfx.whoosh(); }
    if (ev.boss) {
      prog.hidden = true;
      hp.hidden = false;
      heartsEl.hidden = false;
      showHearts(s.boss.hearts, s.boss.heartsMax);
      fly(tier > 1 ? W.appear.replace('로켓단', tier === SSOK_TIER_MAX ? '가장 강한 로켓단' : '더 강해진 로켓단') : W.appear, s.stage.arenaX + ADV_W / 2, ADV_H - 14, 'is-big'); // 🥈🥇 (v464)
      sfx.siren();
    }
    for (const d of ev.bossHit) { fly(`쾅! +${d}`, s.boss.x + s.boss.w / 2, s.boss.y + s.boss.h + 2, 'is-big'); sfx.boom(); }
    // 💥 땅 보스 타입에 맞는 능력 (v440) — 싸움터 가운데 마당 위쪽(위에서 6칸 · 등장·도망 글 14칸 · 친구 글 20칸보다 위 ·
    //   보스 머리 위 「쾅!」(32칸)·「🎉 이겼다!」(36칸)와 겹치지 않게 — 마지막 한 방이 ⚡면 셋이 한 걸음에 뜬다) · 한 걸음에 한 번만
    if (ev.great && ev.great.length) fly('효과가 굉장했다!', s.stage.arenaX + ADV_W / 2, ADV_H - 6, 'is-big is-great');
    // 💢 화났다! (v450) — 등장 글 자리(싸움터 가운데 · 위에서 14칸 — 보스 머리 위는 오른쪽 끝이라 줄이 꺾여 「쾅!」과 겹쳤다) ·
    //   보스는 빨갛게 빛나고 💢 · 이 뒤로 🎾 튀는 공이 섞인다
    if (ev.angry && !ev.won) { fly('💢 화났다!', s.stage.arenaX + ADV_W / 2, ADV_H - 14, 'is-big is-zap'); if (bossEl) bossEl.classList.add('is-angry'); sfx.siren(); vibrate(60); }
    if (s.boss && !warned && !s.done && s.boss.until - s.last <= 5000) {
      warned = true;
      fly('로켓단이 도망가려 해요!', s.stage.arenaX + ADV_W / 2, ADV_H - 14, 'is-zap');
    }
    if (ev.won) { fly(ev.wonAdd ? `🎉 이겼다! 빨리 +${ev.wonAdd}` : '🎉 이겼다!', s.boss.x + s.boss.w / 2, s.boss.y + s.boss.h + 6, 'is-big'); if (bossEl) bossEl.classList.add('is-down'); sfx.success(); }
    if (ev.fled) { if (bossEl) bossEl.classList.add('is-flee'); sfx.whoosh(); }
    // 🔒 우리를 엶 → 친구가 나와 뒤따라온다
    for (const f of ev.freed) {
      drop(f.c.n, 'is-open', 500);
      fly(`🤝 ${palName(f.fi)} 구했다! +${f.pts}`, f.c.x + f.c.w / 2, f.c.y + f.c.h + 3, 'is-big');
      if (pals.length < FRIEND_MAX) {
        const e = el('span', 'gs-pal');
        palArt(e, f.fi);
        place(e, 0, 0, PAL_W, PAL_H);
        world.appendChild(e);
        pals.push({ fi: f.fi, e, atkAt: 0 });
      }
      palsEl.hidden = false;
      palsEl.textContent = `🤝 ${s.freed.length}`;
      sfx.levelUp();
    }
    // 🤝 보스에 몸통박치기
    for (const h of ev.friendHit) {
      const p = pals.find((x) => x.fi === h.fi);
      if (p) p.atkAt = now();
      fly(`${palName(h.fi)} 몸통박치기!`, s.stage.arenaX + ADV_W / 2, ADV_H - 20, 'is-big');
    }
    // 🔴 몬스터볼 머금기 — 길에 있던 공은 지운다
    if (ev.mouthful) {
      for (const [n, e] of els) if (e.classList.contains('gs-mball') && !s.mballs.some((b) => b.n === n)) drop(n, '');
      head('🔴 데굴데굴!', 'is-big');
      sfx.whoosh();
    }
    if (ev.mouthfulEnd && !ev.boss) head('퐁!', '');
    if (ev.got.length || ev.mouthed.length || ev.ability.length || ev.killed.length || ev.opened.length || ev.bossHit.length || ev.won || ev.freed.length) scoreEl.textContent = `⭐ ${s.score}`;
    if (s.done && warns.size) { for (const w of warns.values()) w.remove(); warns.clear(); } // 🛸 판이 끝나면 쏘지 못한 노림 줄은 지운다
    syncAb();
  };

  const onVis = () => {
    if (!s || finished) return;
    if (document.hidden) { pausedAt = now(); root.classList.add('is-paused'); letGo('L'); letGo('R'); return; } // 숨으면 두 엄지 모두 뗀다(숨은 동안 뗌이 안 올 수 있다)
    if (pausedAt) {
      const d = now() - pausedAt;
      ssokShift(s, d);
      for (const p of pals) if (p.atkAt) p.atkAt += d; // 몸통박치기 도중 앱을 내렸다 돌아와도 이어서
      pausedAt = 0;
      root.classList.remove('is-paused');
    }
  };
  const hasWin = typeof window !== 'undefined' && typeof window.addEventListener === 'function';
  // 끝을 알리는 것은 한 번만 — 끝 글을 보여 주는 동안 ✕·집 닫기가 오면 기다리지 않고 바로(끝난 판이라 점수 그대로 · 🗺️ 대모험과 같게)
  let settled = false;
  let settleTimer = 0;
  const settle = (r) => {
    if (settled) return;
    settled = true;
    clearTimeout(settleTimer);
    resolveDone(r);
  };
  /**
   * 끝 결과 (v440) — 땅 셈은 quit이 아니라 「끝까지 갔나」(이김·도망)로 가른다: 끝 글을 보는 동안의 ✕(quit:false) ·
   * 보스 쪽을 보는 1초 안의 ✕(quit:true)도 끝까지 한 판이다 · 판 도중 ✕만 land null(진행에 안 셈)
   */
  const result = (quit) => {
    const win = !!(s && s.win);
    const land = s && (s.win || s.fled) ? { id: W.id, v: win ? ssokWinV(tier) : 1 } : null; // 🥈🥇 이기면 그 단계 메달 (v464)
    // 📤 보스 싸움 한 줄 재료 (v464) — 끝까지 한 판만 · 싸운 초 = 싸움터에 들어선 때부터 끝난 때까지(앱을 내린 시간은 ssokShift가 뺀다)
    const b = s && s.boss;
    const bout = land && b ? { tier, res: win ? 'w' : s.knocked ? 'k' : 'f', sec: Math.max(0, (s.doneAt - b.t0) / 1000), hearts: b.hearts, max: b.heartsMax } : null;
    return { score: s ? s.score : 0, quit, world: W.id, tier, win, land, bout, line: ssokEndLine(W.id, win, null, tier) };
  };
  const finish = (quit) => {
    if (finished) { if (quit) settle(result(false)); return; }
    finished = true;
    clearInterval(timer);
    clearTimeout(endTimer);
    clearTimeout(introTimer);
    if (frame && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange', onVis);
    document.removeEventListener('pointerup', up);
    document.removeEventListener('pointercancel', up);
    document.removeEventListener('keyup', onKeyUp);
    if (hasWin) window.removeEventListener('resize', measure);
    if (quit) { settle(result(true)); return; }
    // 🤝 친구가 있으면 끝 글을 조금 더 오래 보여 준다
    banner.textContent = s ? ssokEndText(s, friends) : '끝!';
    banner.classList.add('is-on');
    settleTimer = setTimeout(() => settle(result(false)), s && s.freed.length ? 2400 : 1400);
  };
  const loop = () => {
    if (!s || pausedAt || finished) return;
    apply(ssokTick(s, now()));
    draw();
    if (s.done && !endTimer) endTimer = setTimeout(() => finish(false), 1000); // 보스 쪽을 잠깐 보고
  };
  // 그림이 부드럽게 — 브라우저면 화면 그릴 때마다, 아니면(시험) 33ms마다
  const startLoop = () => {
    if (typeof requestAnimationFrame === 'function') {
      const f = () => {
        if (finished) return;
        loop();
        if (!finished) frame = requestAnimationFrame(f);
      };
      frame = requestAnimationFrame(f);
    } else timer = setInterval(loop, 33);
  };
  // 두 엄지 — 마당 왼쪽 반·오른쪽 반에 손가락 하나씩 기억한다 · 키보드는 'kl'·'kr'
  //   같은 쪽에 새 손가락이 오면 그 손가락이 이어받는다 · 앱이 숨으면 두 엄지 모두 뗀 것으로 · 키 뗌은 문서 어디서든 · 마당을 떠나면 키 엄지를 뗀다
  //   (앞 손가락·키의 뗌을 놓치면 그쪽 엄지가 판 끝까지 먹통이었다 — 입에 별을 물고도 못 뱉음 · 🔍 Codex 177차 P1)
  let leftId = null;
  let rightId = null;
  /** 그쪽 엄지를 뗀다 — 숨은 동안이면 멈춘 때를 뗀 때로 */
  const letGo = (side) => {
    if (side === 'L') { if (leftId === null) return; leftId = null; } else { if (rightId === null) return; rightId = null; }
    if (!s || finished) return;
    const t = pausedAt || now();
    if (!pausedAt) apply(ssokTick(s, t));
    if (side === 'L') ssokLeftUp(s, t); else ssokRightUp(s, t);
  };
  const press = (side, id) => {
    if (!s || finished || pausedAt) return;
    const owner = side === 'L' ? leftId : rightId;
    if (owner === id) return;
    if (owner !== null) letGo(side); // 이어받기
    const t = now();
    apply(ssokTick(s, t)); // 누른 때까지 움직이고 나서
    if (side === 'L') {
      leftId = id;
      if (ssokLeft(s, t) === 'jump') sfx.tick();
    } else {
      rightId = id;
      const r = ssokRight(s, t);
      if (r === 'suck') sfx.whoosh();
      else if (r === 'wait') sfx.tick();
    }
    draw();
  };
  function up(e) {
    const id = !e ? null : e.pointerId !== undefined ? e.pointerId : 'touch';
    if (id === null) return;
    if (id === leftId) letGo('L');
    else if (id === rightId) letGo('R');
  }
  const sideOf = (e) => {
    const r = field.getBoundingClientRect();
    return e.clientX - r.left < r.width / 2 ? 'L' : 'R';
  };
  field.addEventListener('pointerdown', (e) => { e.preventDefault(); press(sideOf(e), e.pointerId !== undefined ? e.pointerId : 'touch'); });
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', up);
  abBtn.addEventListener('click', () => {
    if (!s || finished || pausedAt) return;
    if (ssokDrop(s) === 'drop') sfx.tick();
  });
  // ⌨️ 마당에 포커스가 있을 때만 — 스페이스·↑ = 왼쪽 엄지 · X·→ = 오른쪽 엄지 · C = 능력 내려놓기
  field.tabIndex = 0;
  field.setAttribute('role', 'application');
  const keySide = (k) => (k === ' ' || k === 'ArrowUp' ? 'L' : k === 'x' || k === 'X' || k === 'ArrowRight' ? 'R' : '');
  field.addEventListener('keydown', (e) => {
    if ((e.key === 'c' || e.key === 'C') && !e.repeat) { e.preventDefault(); if (s && !finished && !pausedAt) ssokDrop(s); return; }
    const side = keySide(e.key);
    if (!side) return;
    e.preventDefault();
    if (!e.repeat) press(side, side === 'L' ? 'kl' : 'kr');
  });
  function onKeyUp(e) {
    const side = keySide(e.key);
    if (!side) return;
    up({ pointerId: side === 'L' ? 'kl' : 'kr' });
  }
  document.addEventListener('keyup', onKeyUp);
  field.addEventListener('blur', () => { if (leftId === 'kl') letGo('L'); if (rightId === 'kr') letGo('R'); });
  root.addEventListener('animationend', (e) => {
    if (e.animationName === 'ga-bonk' && me) me.classList.remove('is-bonk');
    if (e.animationName === 'gs-ring' && me) me.classList.remove('is-ring');
  });

  // 준비! → 시작 · 앱이 내려간 것은 「준비!」 때부터 듣는다
  document.addEventListener('visibilitychange', onVis);
  if (hasWin) window.addEventListener('resize', measure);
  field.classList.add('is-intro');
  setTimeout(() => {
    if (finished) return;
    banner.classList.remove('is-on');
    measure();
    s = ssokStart(now(), rng, null, W.id, tier);
    build();
    root.classList.add('is-go');
    if (document.hidden) { pausedAt = now(); root.classList.add('is-paused'); }
    draw();
    startLoop();
    introTimer = setTimeout(() => field.classList.remove('is-intro'), 3000);
    if (typeof field.focus === 'function') { try { field.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
  }, 800);
  banner.classList.add('is-on');
  measure();
  sfx.tick();

  // 🎵 게임 음악 — 보스와 싸우는 동안 서두른다 · 끝나면 stop(끝 소리가 들리게)
  // state — 시험용(가짜 DOM 시험이 판 상태를 만져 본다 · 화면은 쓰지 않는다)
  return { done, stop: () => finish(true), music: () => musicMode({ over: finished || !!(s && s.done), hurry: ssokHurry(s) }), state: () => s };
}
