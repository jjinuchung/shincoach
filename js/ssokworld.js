// 🌀 쏙쏙 여섯 땅 여행 — 땅 표와 진행 규칙 (v440 · 2026-11-26 아버님 「매번 똑같은 스테이지 — 다음 판·적·보스·배경 바뀌게」 →
// 기본안 「추천대로」 → 시안 「이대로」) · 순수 — 아무것도 import하지 않는다(homeplay·db·upload·gameview가 함께 부른다)
// 한 판(60초) = 한 땅 · 🌿 풀밭(v373 판 그대로) → 🌊 바다(v440) → 🌋 화산(🌋 판) → ⛰️ 산 → ☁️ 하늘 → 🏭 로켓단 기지(뒤 판에서 한 줄씩)
// 끝까지 하면(보스를 이기든 로켓단이 도망가든) 다음 땅이 열린다 · 보스를 이기면 그 땅에 🏅 · ✕로 그만둔 판은 안 센다 · 막히는 땅이 없다
// 아이 화면엔 땅 이름·그림·🏅만 — 「2/6」 「남은 땅」 「다음은 ○○」 같은 셈 글은 쓰지 않는다(셈은 📤에만)
//
// 저장: profile.homePlay.best 안에 땅마다 열쇠 하나(landKey — 'ssok' + 땅 id · 소문자라 homeplay GAME_KEY 꼴) — 값 1 = 끝까지 · 2 = 🏅
//  · (v464 보스 단계 — 12-20 아버님 「추천대로」) 3 = 🥈 은 보스를 이김 · 4 = 🥇 금 보스를 이김 — 이번 판 보스 단계는 그 땅 값으로(ssokTier):
//    0·1 → 동(지금 보스) · 2 → 은 · 3·4 → 금 · 지면 그대로(잃는 것 없음) · 옛 판 앱은 2까지만 읽어 3·4도 🏅로 본다(값은 안 줄인다)
//  · 늘기만 한다 · 병합은 칸마다 큰 쪽(mergePlay 그대로) · 옛 판 앱의 playOf도 GAME_KEY 꼴 열쇠는 남긴다
//  · 옛 기록: 쏙쏙 최고 기록(ssokh)이 있으면 풀밭을 「끝까지 함」으로 읽는다(값을 옮겨 적지 않고 읽을 때 셈) — 단 v440으로 한 판이라도
//    저장되면 표지(SSOK_MARK)를 적고 그때 풀밭 열쇠로 옮긴다(그 뒤로는 ✕로 그만둔 판의 ssokh가 풀밭을 연 것처럼 읽히지 않게)
//  · 판 수·🏅 수·다녀온 땅은 📤 하루 기록에만(SSOK_DAILY · SSOK_DAY_LISTS)

/**
 * 땅 — id(소문자 · 열쇠에 붙는다) · 그림 글자 · 이름 · boss = 🤖 BOSS 덧씌울 수치(빈 것 = 풀밭과 같은 수치) · bossEmoji(길·체력 막대 끝) ·
 * appear = 보스가 나타날 때 글 · type = 보스 포켓몬 타입(null = 배지 없음) · typeEmoji = 가슴 배지 · sup = 맞으면 ×2인 능력 id(journey.CHART로 시험이 대조) ·
 * forced = 정해 둔 자리 덧씌움(FORCED) · friendIds = 우리에 갇힌 친구를 먼저 고를 포켓몬(그 땅 타입 · 시험이 MON_TYPES로 대조) ·
 * badge = 보스 그림 안 배지 자리(%) · ballZap = 셋째마다 굴리는 못 빨아들이는 것이 찌리리공인가(맞으면 「찌릿!」) ·
 * (🌋 판부터 · 없으면 지금 그대로) pitSay = 구덩이에서 피죤이 건너편으로 데려갈 때 피죤 위에 띄우는 짧은 글 · noAbFirst = 첫 조각엔 능력 조각을 안 냄
 */
export const SSOK_WORLDS = [
  {
    id: 'grass', emoji: '🌿', ko: '풀밭', boss: {}, bossEmoji: '🤖', appear: '🤖 로켓단 큰 메카가 나타났다!',
    type: null, typeEmoji: '', sup: [], forced: null, friendIds: [], badge: null, ballZap: true,
  },
  {
    // 처음 바뀐 땅이라 보스 수치는 풀밭과 같게(쉽게) · 💧 물 보스 ← ⚡ 굉장 · 둘째 조각 능력 메카는 늘 ⚡(굉장을 써 볼 수 있게)
    id: 'sea', emoji: '🌊', ko: '바다', boss: {}, bossEmoji: '🚢', appear: '🚢 로켓단 잠수함이 나타났다!',
    type: 'water', typeEmoji: '💧', sup: ['elec'], forced: { 1: 'elec' }, friendIds: [7, 54, 60, 79, 158, 183], badge: [30, 69], ballZap: false,
  },
  {
    // 🌋 판 — 🔥 불꽃 보스 ← 💧·🪨 굉장 · 체력 12 → 24(v450 두 배 · 🌊보다 조금 더 버팀) · 둘째 조각은 늘 💧 물 메카 + 불기둥 하나(hose) · 아홉째는 불기둥 셋 줄(vent3) ·
    //   첫 조각엔 능력 조각을 안 냄(noAbFirst — 💧 메카를 빈손으로 만나게) · 용암 구덩이는 엔진 그대로 · 구덩이 글만 pitSay
    id: 'fire', emoji: '🌋', ko: '화산', boss: { hp: 24 }, bossEmoji: '⛏️', appear: '⛏️ 로켓단 드릴 탱크가 나타났다!',
    type: 'fire', typeEmoji: '🔥', sup: ['water', 'rock'], forced: { 1: 'hose', 8: 'vent3' }, friendIds: [4, 155], badge: [38, 57], ballZap: false,
    pitSay: '앗 뜨거!', noAbFirst: true,
  },
];
export const SSOK_WORLD_IDS = SSOK_WORLDS.map((w) => w.id);
/** 능력 id → 포켓몬 타입 (상성 시험용 · 능력 id는 gamessok ABILITIES) */
export const SSOK_AB_TYPE = { fire: 'fire', elec: 'electric', rock: 'rock', water: 'water' };
/** 땅 진행 값의 끝 (v464 — 4 = 🥇 금 보스를 이김 · v440~v463은 2) */
export const SSOK_TOP = 4;
/** 보스 단계 끝 — 1 동(v450 보스) · 2 🥈 은 · 3 🥇 금 */
export const SSOK_TIER_MAX = 3;
/** 단계마다 — 이기면 받는 메달(아이 화면 · 끝 줄) · 📤 이름 */
export const SSOK_TIERS = { 1: { medal: '🏅', ko: '동' }, 2: { medal: '🥈', ko: '은' }, 3: { medal: '🥇', ko: '금' } };
/** v440 진행을 한 번이라도 적었다는 표지 열쇠 — 이 뒤로는 옛 기록(ssokh)을 풀밭으로 읽지 않는다 */
export const SSOK_MARK = 'ssokv';
/** 옛 쏙쏙 최고 기록 열쇠 (homeplay recKey('ssok')) */
const OLD_REC = 'ssokh';

const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const num = (v) => (Number.isSafeInteger(v) && v > 0 ? v : 0);

/** 땅 하나 — 모르는 id·빈 값이면 🌿 풀밭 (옛 호출·시험은 땅을 안 넘긴다) */
export function ssokWorld(id) {
  return SSOK_WORLDS.find((w) => w.id === id) || SSOK_WORLDS[0];
}
/** 땅 진행 열쇠 — homePlay.best 안 */
export function landKey(id) {
  return `ssok${id}`;
}

/** 땅마다 진행 (순수) — { 땅 id: 0 안 함 · 1 끝까지 · 2 🏅 · 3 🥈 · 4 🥇 } · best = homePlay.best (깨진 값은 0) */
export function ssokProgress(best) {
  const b = isObj(best) ? best : {};
  const out = {};
  for (const w of SSOK_WORLDS) out[w.id] = Math.min(SSOK_TOP, num(b[landKey(w.id)]));
  if (!num(b[SSOK_MARK]) && num(b[OLD_REC])) out[SSOK_WORLDS[0].id] = Math.max(out[SSOK_WORLDS[0].id], 1); // 옛 기록 → 풀밭 끝까지
  return out;
}
/** 열린 땅 (순수 · 차례대로) — 첫 땅은 늘 · 그 뒤는 앞 땅을 끝까지 했으면 */
export function ssokOpen(progress) {
  const p = isObj(progress) ? progress : {};
  const out = [];
  for (let i = 0; i < SSOK_WORLDS.length; i++) {
    if (i > 0 && !(num(p[SSOK_WORLDS[i - 1].id]) >= 1)) break;
    out.push(SSOK_WORLDS[i].id);
  }
  return out;
}
/**
 * 이번 판의 땅 (순수) — 안 가 본 열린 땅이 있으면 그 땅(새 판으로 땅이 늘면 그 새 땅) · 다 가 봤으면 열린 땅을 돌아가며
 * turn = 날짜 일수 + 오늘 쓴 게임 판 수(ssokTurn — 새로 저장하지 않는다)
 */
export function ssokPickLand(progress, turn = 0) {
  const p = isObj(progress) ? progress : {};
  const open = ssokOpen(p);
  const fresh = open.find((id) => !num(p[id]));
  if (fresh) return fresh;
  const n = Number.isSafeInteger(turn) && turn >= 0 ? turn : 0;
  return open[n % open.length];
}
/**
 * 이번 판 보스 단계 (순수 · v464) — 그 땅 진행 값으로: 0·1 → 1 동 · 2(🏅) → 2 🥈 은 · 3(🥈)·4(🥇) → 3 🥇 금 · 깨진 값은 1
 * 이기면 그 단계 메달(ssokWinV) · 지면 단계 그대로(진행은 늘기만)
 */
export function ssokTier(v) {
  const n = num(v);
  return n >= 3 ? 3 : n === 2 ? 2 : 1;
}
/** 그 단계 보스를 이긴 판의 진행 값 (순수) — 1 동 → 2 🏅 · 2 은 → 3 🥈 · 3 금 → 4 🥇 · 모르는 단계는 동으로 */
export function ssokWinV(tier) {
  const t = Number.isSafeInteger(tier) && tier >= 1 && tier <= SSOK_TIER_MAX ? tier : 1;
  return t + 1;
}
/** 돌림 수 (순수) — 'YYYY-MM-DD'의 날짜 일수 + 오늘 쓴 게임 판 수 */
export function ssokTurn(day, plays = 0) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(day || ''));
  const d = m ? Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 864e5) : 0;
  return (Number.isSafeInteger(d) && d > 0 ? d : 0) + num(plays);
}
/** 게임 카드 딱지 (순수) — 안 가 본 땅이 열려 있을 때만 「🆕 🌊」(첫 땅 풀밭은 빼고) · 없으면 '' */
export function ssokFresh(progress) {
  const p = isObj(progress) ? progress : {};
  const id = ssokOpen(p).slice(1).find((x) => !num(p[x]));
  return id ? `🆕 ${ssokWorld(id).emoji}` : '';
}

/**
 * 판 끝 진행 적기 (순수 · homeplay.gameEndRule이 같은 트랜잭션에서 부른다) — best = 이번 판 점수를 적기 **전**의 homePlay.best
 * land = 쏙쏙이 넘긴 { id, v } (v 1 끝까지 · 2 🏅 · 3 🥈 · 4 🥇 — 이긴 판은 그 단계의 ssokWinV · ✕로 그만둔 판은 null)
 * → { best: 새 best, changed, land: { id, prev, now, opened } | null } (opened = 이 판으로 새로 열린 다음 땅 id)
 */
export function ssokLandRule(best, land) {
  const b = { ...(isObj(best) ? best : {}) };
  const before = ssokProgress(b);
  let changed = false;
  if (!num(b[SSOK_MARK])) { // 처음 v440 판 — 옛 기록으로 읽던 풀밭을 열쇠로 옮기고 표지를 적는다
    const g = landKey(SSOK_WORLDS[0].id);
    if (before[SSOK_WORLDS[0].id] >= 1 && !num(b[g])) b[g] = 1;
    b[SSOK_MARK] = 1;
    changed = true;
  }
  const i = isObj(land) ? SSOK_WORLDS.findIndex((w) => w.id === land.id) : -1;
  const v = i >= 0 && Number.isSafeInteger(land.v) && land.v >= 1 && land.v <= SSOK_TOP ? land.v : 0;
  if (!v) return { best: b, changed, land: null };
  const id = SSOK_WORLDS[i].id;
  const k = landKey(id);
  if (v > num(b[k])) { b[k] = v; changed = true; }
  const after = ssokProgress(b);
  const next = SSOK_WORLDS[i + 1];
  const opened = next && before[id] < 1 && after[id] >= 1 ? next.id : null;
  return { best: b, changed, land: { id, prev: before[id], now: after[id], opened } };
}

/** 받침이 있으면 「이」, 없으면 「가」 */
const iGa = (word) => {
  const c = String(word).charCodeAt(String(word).length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0 ? '이' : '가';
};
/** 단계 고쳐 읽기 — 1~3이 아니면 1(동) */
const tierOf = (t) => (Number.isSafeInteger(t) && t >= 1 && t <= SSOK_TIER_MAX ? t : 1);
/**
 * 끝 화면 한 줄 (순수) — 「🌊 바다 🏅!」(🥈 은 · 🥇 금 보스를 이기면 그 메달 · v464) · 「🌋 화산이 열렸어요!」 · 둘 다면 「 · 」로 · 없으면 '' (셈 글 없음)
 * tier = 이번 판 보스 단계(없으면 동 — v463까지 부르던 꼴 그대로)
 */
export function ssokEndLine(worldId, win, openedId = null, tier = 1) {
  const parts = [];
  const w = SSOK_WORLDS.find((x) => x.id === worldId);
  if (w && win) parts.push(`${w.emoji} ${w.ko} ${SSOK_TIERS[tierOf(tier)].medal}!`);
  const o = openedId ? SSOK_WORLDS.find((x) => x.id === openedId) : null;
  if (o) parts.push(`${o.emoji} ${o.ko}${iGa(o.ko)} 열렸어요!`);
  return parts.join(' · ');
}

/**
 * 📤 하루 칸 — 끝까지 한 판 · 🏅 판(어느 단계든 이긴 판) (db DAILY_SUMS · 병합은 큰 쪽) · 그날 끝까지 한 땅 · 이긴 땅 ·
 * 🤖 보스 싸움 한 판마다 한 줄(ssokBouts · v464 — 단계·끝·싸운 초·남은 ❤️) (DAILY_LISTS · 합집합 — 줄마다 판 시작 시각이 있어 두 판이 겹치지 않는다)
 */
export const SSOK_DAILY = ['ssokPlays', 'ssokWins'];
export const SSOK_DAY_LISTS = ['ssokLands', 'ssokMedals', 'ssokBouts'];
/** 보스 싸움 끝 — w 이김 · k ❤️를 다 잃어 로켓단이 도망 · f 시간이 다 돼 로켓단이 도망 */
const BOUT_RES = { w: '이김', k: '맞아서 도망', f: '시간 끝' };
const BOUT_RE = /^([a-z]+)@([1-9]\d*):([1-3])([wkf]):(\d{1,3}):(\d):([1-9])$/;
/**
 * 🤖 보스 싸움 한 줄 열쇠 (순수 · v464) — 'sea@1766123456789:2w:24:3:3' = 땅@판 시작 시각:단계+끝:싸운 초:남은 ❤️:처음 ❤️ · 깨진 값이면 null
 * b = { tier, res('w'·'k'·'f'), sec, hearts, max } (runSsok 결과 bout)
 */
export function ssokBoutKey(id, t0, b) {
  if (!SSOK_WORLD_IDS.includes(id) || typeof t0 !== 'number' || !Number.isFinite(t0) || t0 < 1 || !isObj(b)) return null;
  const sec = Math.round(Number(b.sec));
  const ok = Number.isSafeInteger(b.tier) && b.tier >= 1 && b.tier <= SSOK_TIER_MAX && Object.hasOwn(BOUT_RES, b.res) &&
    sec >= 0 && sec <= 999 && Number.isSafeInteger(b.max) && b.max >= 1 && b.max <= 9 && Number.isSafeInteger(b.hearts) && b.hearts >= 0 && b.hearts <= b.max;
  return ok ? `${id}@${Math.floor(t0)}:${b.tier}${b.res}:${sec}:${b.hearts}:${b.max}` : null;
}
/**
 * 한 판의 하루 기록 증분 (순수) — 끝까지 한 판만(land · v 1~4) · 모르는 땅이면 null ·
 * t0·bout(v464)을 주면 🤖 보스 싸움 한 줄도 — 열쇠를 못 만들면 그 줄만 뺀다
 */
export function ssokDayDelta(land, t0 = 0, bout = null) {
  if (!isObj(land) || !SSOK_WORLD_IDS.includes(land.id) || !Number.isSafeInteger(land.v) || land.v < 1 || land.v > SSOK_TOP) return null;
  const key = bout ? ssokBoutKey(land.id, t0, bout) : null;
  return { ssokPlays: 1, ssokLands: [land.id], ...(land.v >= 2 ? { ssokWins: 1, ssokMedals: [land.id] } : {}), ...(key ? { ssokBouts: [key] } : {}) };
}
/** 📤 보스 싸움 줄을 몇 판까지 적나 (그 뒤는 「외 N판」) */
const BOUT_SHOW = 12;
/**
 * 📤 하루 한 줄 (순수) — 「🌀 쏙쏙 3판(🏅 1) · 다녀온 땅 🌿🌊 · 🏅 🌊 · 보스 싸움 🌊 은 이김 24초 ❤️3/3, 🌿 은 맞아서 도망 18초」 ·
 * 안 한 날은 '' · 땅은 표 차례 · 모르는 땅은 뺀다 · 보스 싸움은 판 시작 차례(v464 · 깨진 줄은 뺀다)
 */
export function ssokDayLine(d) {
  const g = (k) => (isObj(d) ? num(d[k]) : 0);
  const p = g('ssokPlays');
  const w = g('ssokWins');
  if (!p && !w) return '';
  const em = (k) => SSOK_WORLDS.filter((x) => isObj(d) && Array.isArray(d[k]) && d[k].includes(x.id)).map((x) => x.emoji).join('');
  const lands = em('ssokLands');
  const medals = em('ssokMedals');
  const bouts = (isObj(d) && Array.isArray(d.ssokBouts) ? d.ssokBouts : [])
    .map((k) => (typeof k === 'string' ? BOUT_RE.exec(k) : null))
    .filter((m) => m && SSOK_WORLD_IDS.includes(m[1]) && Number.isSafeInteger(Number(m[2])) && Number(m[6]) <= Number(m[7]))
    .sort((a, b) => Number(a[2]) - Number(b[2]))
    .map((m) => `${ssokWorld(m[1]).emoji} ${SSOK_TIERS[Number(m[3])].ko} ${BOUT_RES[m[4]]} ${Number(m[5])}초${m[4] === 'k' ? '' : ` ❤️${m[6]}/${m[7]}`}`);
  const more = bouts.length > BOUT_SHOW ? ` 외 ${bouts.length - BOUT_SHOW}판` : '';
  const boss = bouts.length ? ` · 보스 싸움 ${bouts.slice(0, BOUT_SHOW).join(', ')}${more}` : '';
  return `🌀 쏙쏙 ${p}판(🏅 ${w})${lands ? ` · 다녀온 땅 ${lands}` : ''}${medals ? ` · 🏅 ${medals}` : ''}${boss}`;
}
