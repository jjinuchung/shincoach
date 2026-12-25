// 🏝️ 섬 탐험 (v456 · 2026-12-17 아버님 요청 → 기본안 「추천대로」 → 시안 「추천대로」)
// 순수 자료·규칙 — 화면 없음(node 시험이 그대로 돈다). 세계·움직임은 isleworld.js, 화면은 isleview.js, 저장은 xp.houseDo(저장된 프로필로 한 트랜잭션).
//
// 아버님 결정:
//  · 홈 띠 「🏝️ 섬 탐험」(낚시터처럼 따로 노는 곳) · 하루 20분(⚙에서 바꾸고 🔒 +10분 — 낚시터와 같은 꼴)
//  · 보상은 탐험 안에서만 — 반짝 조개 넷마다 ❤️ 하트 한 칸이나 💪 기력 한 칸(진우가 고름) · 등대에 불을 켜면 섬 지도 · 💰·스톤 없음
//  · 다른 게임의 놀이 방식만(오르기·날기·동굴) — 그 게임의 인물·이름·그림·음악·지도는 넣지 않는다
//  · 시안 「추천대로」: 누른 쪽으로 오르기 · 섬은 옆에서 보며 걷기(절벽 앞에서 오르기 화면) · 기력은 시안 양으로 시작
// 1판 = 🌿 바람 섬 하나: 해변 → 수수께끼 동굴 → 절벽 오르기(🌿 덩굴) → 바위 밀기 동굴 → 방패연 → 모닥불 바위(🔥) → 등대(🔥 등불 · 지도) → 수수께끼 동굴 → 나루터
//
// 저장: profile.isle = {
//   shells: { 조개 id: 주운 날 }, caves: { 동굴 id: 푼 날 }, done: { 일 id: 한 날 }(덩굴·모닥불·등불), seen: { 자리 id: 처음 간 날 },
//   picks: { 차례 n(1부터): { k: 'h'|'s', d: 고른 날 } }, mates: { ids: [동료 둘], at }, pos: { id: 마지막 자리, at } }
//  · 조개·동굴·일·자리는 더하기만 — 병합은 합집합(날은 이른 쪽: 옛 백업이 주운 조개를 지워 또 줍지 않게)
//  · 고른 것은 차례마다 먼저 고른 쪽(같은 날이면 'h' — 어느 차례로 합쳐도 같게) · 조개 수보다 많은 차례는 읽을 때 뺀다
//  · 동료·자리는 바꾼 때가 늦은 쪽(같은 때면 글자 차례가 앞인 쪽)
// v476 (12-22 품질 점검 ③ 「추천대로」 — 날마다 바뀌는 것 + ❤️ 쓰임):
//   cday: { 수수께끼 동굴 id: 마지막으로 연 날 } — 동굴이 날마다 다시 잠긴다(새 수수께끼) · 병합은 늦은 날
//   boss: { d: 날, id: 오늘의 지킴이, hit: 맞힌 수, miss: 틀린 수, r: ''|'w'|'l', c: 0|1 } — 등대 꼭대기 문제 대결(하루 한 판) ·
//         맞히면 지킴이 체력 한 칸 · 틀리면 ❤️ 한 칸(그날 동굴을 연 수만큼 🍎 바람 열매로 ❤️ 한 칸씩 더) · 이기면 🎯 한 번(c — 던지기 기회를 썼나)
//         병합은 늦은 날 · 같은 날이면 결과는 이김 > 짐 > 아직, 수는 큰 쪽(두 기기가 같은 날 두 번 대결하지 못하게)
// v483 🌀 태풍 섬(12-25 아버님 「바람섬 맨 끝 나룻배로 … 태풍섬 같은 걸로 · 더 어렵게 · 바위에서 갑자기 바위 괴물이」) — 자리·조개·일의 id가 t_로 시작:
//   나루터 → 수수께끼 동굴 → 돌탑 괴물 「와르르」(새로 지음 · 문제로 겨룸) → 높은 절벽(🌿) → 바위 밀기 → 회오리·번개 구름 → 하늘 종
//   와르르는 이기면 비켜 준 채로 남는다(done.t_giant) · 져도 잃는 것 없이 바로 다시 · 겨루는 동안의 수는 저장하지 않는다(창 안에서만)
//   하늘 종(t_bell)은 울린 그날만 태풍이 잠든다 — cday.t_bell(날마다 다시 분다) · done.t_bell은 처음 울린 날(섬 지도)
import { dayNum } from './korean.js';
import { haveOf } from './evolve.js';
import { MON_TYPES } from './montypes.js';

/** 반짝 조개 — 바람 섬 여덟 · 태풍 섬 여덟(v483) · 넷마다 하나 늘리기 */
export const SHELLS = ['w_beach', 'w_cave1', 'w_ledge', 'w_ledge2', 'w_cave2', 'w_rock', 'w_lamp', 'w_cave3',
  't_beach', 't_cave1', 't_giant', 't_ledge', 't_ledge2', 't_cave2', 't_isle', 't_bell'];
/** 동굴 — 바람 섬 1·3과 태풍 섬 1은 수수께끼 문(공부 문제) · 2는 바위 밀기(문제 없음 · 쉬어 가는 방) */
export const CAVES = ['w_cave1', 'w_cave2', 'w_cave3', 't_cave1', 't_cave2'];
/** 한 번 하면 남는 일 — 🌿 덩굴 · 🔥 모닥불 · 🔥 등불(지도) · 태풍 섬 🌿 덩굴 · 돌탑 괴물 와르르 · 🔔 하늘 종(지도) */
export const DONES = ['w_vine', 'w_fire', 'w_lamp', 't_vine', 't_giant', 't_bell'];
/** 그 일에 쓰는 타입 힘 (없으면 힘 없이) */
export const DONE_POWER = { w_vine: 'grass', w_fire: 'fire', w_lamp: 'fire', t_vine: 'grass' };
/** 자리(지도 그림·이어 하기) — 가 본 자리만 지도에 칠해진다(몇 % 같은 셈 글은 없음) */
export const SPOTS = ['w_beach', 'w_cave1', 'w_cliff', 'w_top', 'w_cave2', 'w_rock', 'w_light', 'w_cave3', 'w_dock',
  't_dock', 't_cave1', 't_giant', 't_cliff', 't_top', 't_cave2', 't_rock', 't_rock2', 't_bell', 't_port'];
/** 조개 몇 개마다 하나 늘리나 */
export const SET = 4;
export const HEART_BASE = 3;
export const ST_BASE = 100;
export const ST_STEP = 25;
/** 날마다 다시 잠기는 수수께끼 동굴 (v476) — 바위 밀기(w_cave2)는 문제가 없어 한 번 열면 그대로 */
export const DAILY_CAVES = ['w_cave1', 'w_cave3'];
/** 날마다 다시 하는 것의 마지막 날(cday) — 수수께끼 동굴 둘 · 🔔 하늘 종(그날만 태풍이 잠든다 · v483) */
const CDAY_KEYS = [...DAILY_CAVES, 't_bell'];
/** 돌탑 괴물 와르르의 돌 수 — 맞힐 때마다 하나씩 떨어진다 (v483) */
export const GIANT_HP = 5;
/** 🏆 지킴이 체력 칸 */
export const BOSS_HP = 5;
/** 틀린 수의 끝(❤️ 3 + 조개 둘 + 🍎 둘보다 넉넉히) */
const MISS_MAX = 20;
/**
 * 🏆 오늘의 지킴이 후보 — 바람 섬에 어울리는 🔥 불꽃·🌿 풀·🐦 비행 타입 · 전설·울트라비스트 아님 · 과목 전용이 아닌(영어 퍼즐에서도 만나는) 포켓몬 ·
 * 최종 진화(12-22 PokeAPI 진화 사슬로 확인 — 명단 진화표는 명단 안 링크만 있어 첫 모습도 「끝」으로 보였다)
 * 리자몽 · 이상해꽃 · 갸라도스 · 망나뇽 · 윈디 · 부스터 · 버터플 · 프테라 · 번치코 · 보만다 · 에몽가
 */
export const GUARDIANS = [6, 3, 130, 149, 59, 136, 12, 142, 257, 373, 587];
/** 파트너 말고 함께 가는 동료 수 */
export const MATE_MAX = 2;
/** 타입 힘 — 섬에서 쓰는 셋(💧는 바다에 빠졌을 때 파트너가 늘 데려다주므로 힘이 아니라 맛) */
export const POWERS = { fire: '🔥', grass: '🌿', water: '💧' };

const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** 날 번호의 끝(서기 9999년쯤 · homeplay·cook과 같은 값) */
const DAY_MAX = 3e6;
const dayOk = (v) => (Number.isSafeInteger(v) && v > 0 && v <= DAY_MAX ? v : 0);
/** 시각(ms)의 끝 — 깨진 큰 시각이 영영 「나중」이 되지 않게(서기 2200년쯤) */
const TS_MAX = 7.3e12;
const tsOk = (v) => (Number.isSafeInteger(v) && v > 0 && v <= TS_MAX ? v : 0);
const monOk = (v) => (Number.isSafeInteger(v) && v > 0 && v < 100000 ? v : 0);

function daysOf(raw, keys) {
  const out = {};
  if (isObj(raw)) for (const k of keys) { const d = own(raw, k) ? dayOk(raw[k]) : 0; if (d) out[k] = d; }
  return out;
}
const count = (o) => Object.keys(o).length;

/** 저장된 섬 기록 고쳐 읽기 (새 객체) — 모르는 id·깨진 날·조개보다 많은 차례는 뺀다 */
export function isleOf(raw) {
  const r = isObj(raw) ? raw : {};
  const out = { shells: daysOf(r.shells, SHELLS), caves: daysOf(r.caves, CAVES), done: daysOf(r.done, DONES), seen: daysOf(r.seen, SPOTS), picks: {}, mates: null, pos: null, cday: daysOf(r.cday, CDAY_KEYS), boss: bossOf(r.boss) };
  const max = Math.floor(count(out.shells) / SET);
  if (isObj(r.picks)) {
    // 1부터 끊김 없이 — 빠진 차례 뒤의 것은 버린다(늘린 수와 차례가 어긋나지 않게)
    for (let n = 1; n <= max; n++) {
      const v = r.picks[String(n)];
      if (!isObj(v) || (v.k !== 'h' && v.k !== 's') || !dayOk(v.d)) break;
      out.picks[String(n)] = { k: v.k, d: v.d };
    }
  }
  if (isObj(r.mates) && Array.isArray(r.mates.ids) && tsOk(r.mates.at)) {
    const ids = [];
    for (const v of r.mates.ids.slice(0, 8)) { const id = monOk(v); if (id && !ids.includes(id) && ids.length < MATE_MAX) ids.push(id); }
    out.mates = { ids, at: r.mates.at };
  }
  if (isObj(r.pos) && SPOTS.includes(r.pos.id) && tsOk(r.pos.at)) out.pos = { id: r.pos.id, at: r.pos.at };
  return out;
}
/** 지킴이 기록 고쳐 읽기 — 날이 깨졌으면 null · 이긴 판만 던지기 기회(c)가 있다 · 체력을 다 깎았는데 결과가 비었으면 이김 */
function bossOf(raw) {
  if (!isObj(raw) || !dayOk(raw.d)) return null;
  const n = (v, max) => Math.min(max, Math.max(0, Number.isSafeInteger(v) ? v : 0));
  const hit = n(raw.hit, BOSS_HP);
  let r = raw.r === 'w' || raw.r === 'l' ? raw.r : '';
  if (!r && hit >= BOSS_HP) r = 'w';
  const c = r === 'w' && raw.c === 1 ? 1 : 0;
  return { d: raw.d, id: monOk(raw.id), hit, miss: n(raw.miss, MISS_MAX), r, c, rv: c && typeof raw.rv === 'string' && RV.test(raw.rv) ? raw.rv : '' };
}
/** 던지기 예약 이름 꼴 (throwhold 줄 이름과 같다) */
const RV = /^[a-z0-9]{1,40}$/;
const RANK = { '': 0, l: 1, w: 2 };
/**
 * 지킴이 기록 합치기 — 늦은 날 · 같은 날이면 결과 이김 > 짐 > 아직 · 수는 큰 쪽 · 지킴이는 박힌 번호 가운데 작은 쪽
 * (모두 최댓값·최솟값이라 어떤 차례로 묶어 합쳐도 같다 — 싸운 수로 고르면 묶는 차례에 따라 지킴이가 바뀌었다 · Codex 340 P2)
 */
function mergeBoss(x, y) {
  if (!x) return y;
  if (!y) return x;
  if (x.d !== y.d) return x.d > y.d ? x : y;
  const id = !x.id ? y.id : !y.id ? x.id : Math.min(x.id, y.id);
  const rv = [x, y].filter((b) => b.c && b.rv).map((b) => b.rv).sort().pop() || ''; // 예약 이름은 c가 선 쪽 가운데 글자 차례가 뒤인 것(묶는 차례와 상관없이 같게)
  return bossOf({ d: x.d, id, hit: Math.max(x.hit, y.hit), miss: Math.max(x.miss, y.miss), r: RANK[x.r] >= RANK[y.r] ? x.r : y.r, c: Math.max(x.c, y.c), rv });
}
/** 복사 (프로필 복사용) — 객체가 아니면 null */
export function copyIsle(raw) {
  return isObj(raw) ? isleOf(raw) : null;
}

/** 둘 가운데 늦은 쪽(같으면 글자 차례가 앞인 쪽 — 합치는 차례가 달라도 같은 답) */
function later(x, y) {
  if (!x) return y;
  if (!y) return x;
  if (x.at !== y.at) return x.at > y.at ? x : y;
  return JSON.stringify(x) <= JSON.stringify(y) ? x : y;
}
/** 백업 병합 (순수) — 조개·동굴·일·자리 합집합(이른 날) · 고른 것은 차례마다 먼저 고른 쪽 · 동료·자리는 늦은 쪽 · 둘 다 없으면 null */
export function mergeIsle(a, b) {
  if (!isObj(a) && !isObj(b)) return null;
  const x = isleOf(a);
  const y = isleOf(b);
  for (const f of ['shells', 'caves', 'done', 'seen']) for (const k of Object.keys(y[f])) x[f][k] = x[f][k] ? Math.min(x[f][k], y[f][k]) : y[f][k];
  for (const k of Object.keys(y.cday)) x.cday[k] = Math.max(x.cday[k] || 0, y.cday[k]); // 마지막으로 연 날 — 늦은 쪽
  x.boss = mergeBoss(x.boss, y.boss);
  for (const n of Object.keys(y.picks)) {
    const p = x.picks[n];
    const q = y.picks[n];
    if (!p || q.d < p.d || (q.d === p.d && q.k === 'h')) x.picks[n] = q;
  }
  x.mates = later(x.mates, y.mates);
  x.pos = later(x.pos, y.pos);
  return isleOf(x);
}

/** ❤️ 하트 칸 수 */
export function heartsOf(isle) {
  return HEART_BASE + Object.values(isleOf(isle).picks).filter((p) => p.k === 'h').length;
}
/** 💪 기력 반달 크기 */
export function stMaxOf(isle) {
  return ST_BASE + ST_STEP * Object.values(isleOf(isle).picks).filter((p) => p.k === 's').length;
}
/** 조개 넷을 모았는데 아직 안 고른 수 */
export function pendingPicks(isle) {
  const i = isleOf(isle);
  return Math.max(0, Math.floor(count(i.shells) / SET) - count(i.picks));
}
/** 모은 조개 가운데 아직 고르기에 안 쓴 수(조개 칸에 보일 것 · 0~3, 고를 것이 남았으면 4) */
export function shellSlots(isle) {
  const i = isleOf(isle);
  return Math.min(SET, count(i.shells) - SET * count(i.picks));
}

/** 그 포켓몬을 지금 데리고 있나 */
function have(profile, id) {
  return haveOf((profile.caught || {})[id], (profile.mons || {})[id]) > 0;
}
/** 🤝 파트너 (데리고 있을 때만) */
export function partnerIn(profile) {
  const id = monOk(Number(profile && profile.partner));
  return id && have(profile, id) ? id : 0;
}
/** 함께 가는 동료 — 고른 둘 가운데 지금 데리고 있고 파트너가 아닌 것만 */
export function matesNow(profile) {
  const i = isleOf(profile && profile.isle);
  const pal = partnerIn(profile);
  return (i.mates ? i.mates.ids : []).filter((id) => id !== pal && have(profile, id));
}
/** 그 포켓몬의 타입들 */
export function typesOf(id) {
  return MON_TYPES[id] ? [...MON_TYPES[id]] : [];
}
/** 데리고 있는 포켓몬 가운데 그 타입이 하나라도 있나 */
function ownsType(profile, type) {
  return Object.keys(profile.caught || {}).some((k) => typesOf(Number(k)).includes(type) && have(profile, Number(k)));
}
/**
 * 그 타입 힘을 쓸 포켓몬 — 파트너·동료 가운데 그 타입(파트너 먼저) · 없으면 0
 * 그 타입을 하나도 안 데리고 있으면 파트너가 대신(막다른 길이 없게) · 파트너가 없으면 첫 동료가 대신 · 아무도 없으면 0
 *  (Codex 290 P2 「파트너만」 지적 — 일부러 이렇게 둔다: 바람 섬은 🔥·🌿 없이는 끝까지 못 가므로 데려간 누구든 대신하게)
 */
export function powerMon(profile, type) {
  const team = [partnerIn(profile), ...matesNow(profile)].filter(Boolean);
  const hit = team.find((id) => typesOf(id).includes(type));
  if (hit) return hit;
  return !ownsType(profile, type) && team.length ? team[0] : 0;
}

/** 공통: 하루 번호(트랜잭션 안의 시각) */
const today = (now) => dayOk(dayNum(now)) || 1;

/** 🐚 반짝 조개 줍기 → { ok, isNew, pend } · why 'bad' 모르는 조개 */
export function shellRule(profile, id, now) {
  if (!SHELLS.includes(id)) return { ok: false, why: 'bad' };
  const i = isleOf(profile.isle);
  if (i.shells[id]) return { ok: true, isNew: false, pend: pendingPicks(i) };
  i.shells[id] = today(now);
  profile.isle = i;
  return { ok: true, isNew: true, pend: pendingPicks(i) };
}
/**
 * 🧩 동굴 풀기 → { ok, isNew, opened } — isNew: 처음 연 동굴 · opened: 오늘 문을 새로 열었다(수수께끼 동굴은 날마다 다시 잠긴다 · v476)
 * day: 화면이 자물쇠를 푼 날(주면 트랜잭션의 오늘과 같아야 — 다르면 'late')
 */
export function caveRule(profile, id, now, day = 0) {
  if (!CAVES.includes(id)) return { ok: false, why: 'bad' };
  const i = isleOf(profile.isle);
  const t = today(now);
  if (day && day !== t) return { ok: false, why: 'late' }; // 자물쇠를 푼 날과 문을 여는 날이 다르다(자정) — 새 날의 자물쇠부터 (Codex 340 P2)
  const isNew = !i.caves[id];
  const daily = DAILY_CAVES.includes(id);
  if (!isNew && !(daily && i.cday[id] !== t)) return { ok: true, isNew: false, opened: false };
  if (isNew) i.caves[id] = t;
  if (daily) i.cday[id] = t;
  profile.isle = i;
  return { ok: true, isNew, opened: true };
}
/** 그 동굴 문이 오늘 열려 있나 — 수수께끼 동굴은 오늘 연 것만 · 바위 밀기 동굴은 한 번 열면 늘 (v476) */
export function caveOpen(isle, id, day) {
  const i = isleOf(isle);
  return DAILY_CAVES.includes(id) ? i.cday[id] === day : !!i.caves[id];
}
/** 🌀 태풍 섬이 오늘 잠잠한가 — 오늘 하늘 종을 울렸나 (v483) */
export function stormCalm(isle, day) {
  return !!day && isleOf(isle).cday.t_bell === day;
}
/** 🍎 오늘 모은 바람 열매 — 오늘 연 수수께끼 동굴마다 하나 · 오늘 지킴이 대결에서 ❤️ 한 칸씩 더 (v476) */
export function fruitsOf(isle, day) {
  const i = isleOf(isle);
  return DAILY_CAVES.filter((id) => i.cday[id] === day).length;
}

// ───────────── 🏆 오늘의 지킴이 (v476) ─────────────
/** 오늘 지킴이 기록 (없으면 null) */
export function bossToday(isle, day) {
  const b = isleOf(isle).boss;
  return b && b.d === day ? b : null;
}
/** 오늘 대결의 ❤️ — 하트 칸 + 🍎 바람 열매 */
export function bossHearts(isle, day) {
  return heartsOf(isle) + fruitsOf(isle, day);
}
/** 날 번호 → 섞인 정수 (지킴이 고르기 · 같은 날은 늘 같은 값) */
function mixDay(d) {
  let h = (Math.floor(Number(d) || 0) ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
/** 지킴이 차례를 세기 시작한 날 (2026-12-01) — 그날부터 하루씩 「어제 지킴이를 빼고」 골라 이어 간다 */
export const GUARD_ANCHOR = 20788;
/**
 * 그날의 지킴이 (순수) — 후보(GUARDIANS) 가운데 열린 것(ok — 레벨) · 아직 안 데리고 있는 포켓몬이 세 배 자주 · 어제 지킴이와 늘 다르다 · 없으면 0
 * 어제 지킴이를 빼려면 어제도 같은 식으로 골라야 해서 GUARD_ANCHOR부터 이어 고른다(어제 고른 「날것」만 빼면 이틀 같은 날이 생겼다 · Codex 340 P3) —
 * 데리고 있는 것·열린 것이 그 사이 바뀌면 지난날을 지금 기준으로 다시 고르므로 드물게 겹칠 수 있다(그날 지킴이는 첫 답에 박힌다)
 * @param {number} day 날 번호 @param {(id:number)=>boolean} have 데리고 있나 @param {(id:number)=>boolean} [ok] 열렸나
 */
export function guardianOf(day, have, ok = () => true) {
  const list = GUARDIANS.filter((id) => ok(id));
  if (!list.length) return 0;
  const w = (id) => (have(id) ? 1 : 3);
  const pick = (d, not) => {
    const can = list.length > 1 ? list.filter((id) => id !== not) : list;
    let x = mixDay(d) % can.reduce((a, id) => a + w(id), 0);
    for (const id of can) { x -= w(id); if (x < 0) return id; }
    return can[0];
  };
  const end = Math.floor(Number(day) || 0);
  if (end < GUARD_ANCHOR) return pick(end, 0); // 시계가 첫날보다 앞 — 그날 것 하나만
  let id = pick(GUARD_ANCHOR - 1, 0);
  for (let d = GUARD_ANCHOR; d <= end; d++) id = pick(d, id);
  return id;
}
/**
 * ⚔️ 지킴이 대결 답 하나 → { ok, boss, hearts } — 등불을 켠 뒤 · 하루 한 판(결과가 나면 'over') · 첫 답에 지킴이를 박아 둔다(want)
 * 맞히면 지킴이 체력 한 칸 → 다 깎으면 이김 · 틀리면 ❤️ 한 칸 → 오늘 ❤️(하트 + 🍎)를 다 쓰면 짐(잃는 것은 없다 — 내일 또)
 * why 'dark' 등불이 꺼짐 · 'over' 오늘 대결이 끝남 · 'bad' 지킴이 번호가 틀림 · 'late' 화면이 연 날(day)과 트랜잭션의 오늘이 다름(자정 — 어제 지킴이로 오늘 판을 쓰지 않게 · Codex 341 P2)
 */
export function bossAnswerRule(profile, want, right, now, day = 0) {
  const i = isleOf(profile.isle);
  if (!i.done.w_lamp) return { ok: false, why: 'dark' };
  const t = today(now);
  if (day && day !== t) return { ok: false, why: 'late' };
  const b = bossToday(i, t) || { d: t, id: 0, hit: 0, miss: 0, r: '', c: 0, rv: '' };
  if (b.r) return { ok: false, why: 'over', boss: { ...b } };
  if (!b.id) { const id = monOk(want); if (!GUARDIANS.includes(id)) return { ok: false, why: 'bad' }; b.id = id; }
  if (right) b.hit = Math.min(BOSS_HP, b.hit + 1); else b.miss = Math.min(MISS_MAX, b.miss + 1);
  const hearts = bossHearts(i, t);
  if (b.hit >= BOSS_HP) b.r = 'w'; else if (b.miss >= hearts) b.r = 'l';
  i.boss = b;
  profile.isle = i;
  return { ok: true, boss: { ...b }, hearts };
}
/**
 * 🎯 이긴 지킴이에게 던질 기회를 뺀다(잡기 창을 띄우기 전 — 두 창이 두 번 던지지 못하게) → { ok, id, d } · why 'none' 'bad'
 * rid: 이 예약의 이름(장부 줄 이름) — 돌려줄 때 같은 이름이어야 한다 · id·d는 저장된 기록의 것(화면이 들고 있던 것이 아니라 · Codex 341 P2)
 */
export function bossTakeRule(profile, now, rid) {
  if (typeof rid !== 'string' || !RV.test(rid)) return { ok: false, why: 'bad' };
  const i = isleOf(profile.isle);
  const b = bossToday(i, today(now));
  if (!b || b.r !== 'w' || b.c) return { ok: false, why: 'none' };
  b.c = 1;
  b.rv = rid;
  i.boss = b; // bossToday는 고쳐 읽은 사본을 준다 — 기록에 다시 단다
  profile.isle = i;
  return { ok: true, id: b.id, d: b.d };
}
/**
 * 🎯 그 예약이 아직 내 것인가 (바꾸지 않는다) → { ok } · why 'lost' — 잡기 창을 띄운 채 멈췄던 창이 깨어났을 때,
 * 다른 창이 그 예약을 되찾아 썼으면 던지기 전에 창을 닫으려고 (Codex 342 P1)
 */
export function bossHeldRule(profile, day, rid) {
  const b = isleOf(profile.isle).boss;
  return b && b.d === day && b.c === 1 && !!rid && b.rv === rid ? { ok: true } : { ok: false, why: 'lost' };
}
/**
 * 🎯 뺐는데 한 번도 안 던지고 닫았다 → 돌려준다 — 뺀 날(day)의 그 예약(rid)만 · 아니면 'none'
 * (어제 뺀 기회를 오늘 돌려주면 오늘 던진 기회가 살아났다 · Codex 340 P1 / 멈췄던 창의 옛 예약이 다른 창이 되찾아 던진 기회를 다시 살렸다 · Codex 341 P1)
 */
export function bossGiveBackRule(profile, day, rid) {
  const i = isleOf(profile.isle);
  const b = i.boss;
  if (!b || b.d !== day || !b.c || !rid || b.rv !== rid) return { ok: false, why: 'none' };
  b.c = 0; // b는 i.boss 그 자체(사본 아님)
  b.rv = '';
  profile.isle = i;
  return { ok: true };
}
/**
 * 🌿🔥 한 번 하면 남는 일 → { ok, isNew, mon } · 덩굴은 🌿, 모닥불·등불은 🔥 힘을 쓸 포켓몬이 있어야(와르르·하늘 종은 힘 없이 · mon 0)
 * 🔔 하늘 종은 날마다 — rang: 오늘 처음 울렸나 (v483)
 * why 'bad' 모르는 일 · 'nopower' 그 타입 힘을 쓸 포켓몬이 없음(동료를 바꾸면 됨)
 */
export function doneRule(profile, id, now) {
  if (!DONES.includes(id)) return { ok: false, why: 'bad' };
  const i = isleOf(profile.isle);
  const need = DONE_POWER[id];
  const mon = need ? powerMon(profile, need) : 0;
  const t = today(now);
  if (id === 't_bell') {
    const isNew = !i.done.t_bell;
    const rang = i.cday.t_bell !== t;
    if (isNew) i.done.t_bell = t;
    i.cday.t_bell = t;
    profile.isle = i;
    return { ok: true, isNew, mon, rang };
  }
  if (i.done[id]) return { ok: true, isNew: false, mon };
  if (need && !mon) return { ok: false, why: 'nopower' };
  i.done[id] = t;
  profile.isle = i;
  return { ok: true, isNew: true, mon };
}
/** 📍 자리에 닿음 — 가 본 자리(지도) + 마지막 자리(이어 하기) → { ok, isNew } */
export function spotRule(profile, id, now) {
  if (!SPOTS.includes(id)) return { ok: false, why: 'bad' };
  const i = isleOf(profile.isle);
  const isNew = !i.seen[id];
  if (isNew) i.seen[id] = today(now);
  i.pos = { id, at: tsOk(now) || 1 };
  profile.isle = i;
  return { ok: true, isNew };
}
/** ❤️/💪 하나 늘리기 → { ok, k, hearts, stMax } · why 'bad' 'none'(고를 것이 없음 — 다른 창에서 이미 골랐을 때) */
export function pickRule(profile, k, now) {
  if (k !== 'h' && k !== 's') return { ok: false, why: 'bad' };
  const i = isleOf(profile.isle);
  if (pendingPicks(i) < 1) return { ok: false, why: 'none' };
  i.picks[String(count(i.picks) + 1)] = { k, d: today(now) };
  profile.isle = i;
  return { ok: true, k, hearts: heartsOf(i), stMax: stMaxOf(i) };
}
/** 🎒 함께 갈 동료 둘 고르기 → { ok, ids } · why 'bad'(꼴이 틀림·안 데리고 있음·파트너) */
export function matesRule(profile, ids, now) {
  if (!Array.isArray(ids) || ids.length > MATE_MAX) return { ok: false, why: 'bad' };
  const pal = partnerIn(profile);
  const list = [];
  for (const v of ids) {
    const id = monOk(v);
    if (!id || list.includes(id) || id === pal || !have(profile, id)) return { ok: false, why: 'bad' };
    list.push(id);
  }
  const i = isleOf(profile.isle);
  i.mates = { ids: list, at: tsOk(now) || 1 };
  profile.isle = i;
  return { ok: true, ids: list };
}

/** 데리고 있는 포켓몬 번호들(파트너 빼고 · 번호 차례) — 🎒 친구 고르기 */
export function ownedIds(profile) {
  const pal = partnerIn(profile);
  return Object.keys((profile && profile.caught) || {}).map(Number).filter((id) => monOk(id) && id !== pal && have(profile, id)).sort((a, b) => a - b);
}

// ───────────── 하루 기록 (daily — db.js DAILY_SUMS) ─────────────
/** 하루 탐험 분(⚙ 보기는 낚시터와 같다 · 비면 20) */
export const ISLE_DAY_MIN = 20;
export const ISLE_MIN_CHOICES = [10, 15, 20, 30, 40, 60];
export function isleMinOf(v) {
  const n = Math.floor(Number(v));
  return ISLE_MIN_CHOICES.includes(n) ? n : ISLE_DAY_MIN;
}
/** 과목마다 낸 문제·맞힌 문제 */
export const ISLE_Q = { math: ['isleMathQ', 'isleMathOk'], english: ['isleEnQ', 'isleEnOk'], korean: ['isleKorQ', 'isleKorOk'], nonsul: ['isleNsQ', 'isleNsOk'] };
/** 과목마다 그날 차례 줄에서 넘긴 자리(다시 열면 그 뒤부터 · 📤엔 안 씀) */
export const ISLE_AT = { math: 'isleMathAt', english: 'isleEnAt', korean: 'isleKorAt', nonsul: 'isleNsAt' };
/** 창에 머문 초(🕒) · 탐험 초(하루 20분 셈) · 🔒 부모가 더 준 분 · 그날 주운 조개 · 그날 푼 동굴 */
export const ISLE_DAY = { u: 'uIsle', sec: 'isleSec', bonus: 'isleBonus', shell: 'isleShell', cave: 'isleCave', music: 'isleMusicSec', musicOff: 'isleMusicOff', musicOn: 'isleMusicOn',
  bossW: 'isleBossW', bossL: 'isleBossL', caught: 'isleCaught', fled: 'isleFled',
  giantW: 'isleGiantW', giantL: 'isleGiantL', bell: 'isleBell' }; // 🏆 지킴이 이김·짐 · 🎯 잡음·놓침 (v476 · 동굴은 v476부터 그날 연 수 — 다시 잠긴 동굴도)
const nz = (v) => Math.max(0, Math.floor(Number(v) || 0));
/** 📤 사용 기록 한 줄 (순수) — 그날 아무것도 안 했으면 '' · fmtMin(초) → 「N분」 */
export function isleDayLine(d, fmtMin) {
  if (!d) return '';
  const sec = nz(d[ISLE_DAY.sec]);
  const KO = { math: '수학', english: '영어', korean: '국어', nonsul: '논술' };
  const qs = Object.keys(ISLE_Q).filter((s) => nz(d[ISLE_Q[s][0]])).map((s) => `${KO[s]} ${nz(d[ISLE_Q[s][1]])}/${nz(d[ISLE_Q[s][0]])}`);
  const shell = nz(d[ISLE_DAY.shell]);
  const cave = nz(d[ISLE_DAY.cave]);
  const bonus = nz(d[ISLE_DAY.bonus]);
  const mus = nz(d[ISLE_DAY.music]);
  const mOff = nz(d[ISLE_DAY.musicOff]);
  const mOn = nz(d[ISLE_DAY.musicOn]);
  const bw = nz(d[ISLE_DAY.bossW]);
  const bl = nz(d[ISLE_DAY.bossL]);
  const cg = nz(d[ISLE_DAY.caught]);
  const fl = nz(d[ISLE_DAY.fled]);
  const gw = nz(d[ISLE_DAY.giantW]); // 🌀 태풍 섬 (v483) — 와르르와 겨뤄 이김·짐 · 🔔 하늘 종
  const gl = nz(d[ISLE_DAY.giantL]);
  const bell = nz(d[ISLE_DAY.bell]);
  if (!sec && !qs.length && !shell && !cave && !bonus && !mus && !mOff && !mOn && !bw && !bl && !cg && !fl && !gw && !gl && !bell) return '';
  const parts = [`🏝️ 섬 탐험 ${fmtMin(sec)}`];
  if (qs.length) parts.push(`맞힘/낸 문제 ${qs.join(' · ')}`);
  if (cave) parts.push(`🧩 동굴 ${cave}`);
  if (shell) parts.push(`🐚 조개 ${shell}`);
  if (bw || bl) parts.push(`🏆 지킴이 ${bw ? '이김' : '짐'}`); // 하루 한 판 (v476)
  if (cg || fl) parts.push(`🎯 ${cg ? '잡음' : '놓침'}`);
  if (gw || gl) parts.push(`🌀 와르르 ${[gw ? '이김' : '', gl ? `짐 ${gl}` : ''].filter(Boolean).join('·')}`);
  if (bell) parts.push('🔔 하늘 종');
  if (bonus) parts.push(`🔒 부모 +${bonus}분`);
  // 🎵 섬 음악(v457) — 들린 시간 · 진우가 🎵로 끈 수·다시 켠 수
  if (mus || mOff || mOn) parts.push(`🎵 음악 ${fmtMin(mus)}${mOff ? ` · 🔇 끔 ${mOff}번` : ''}${mOn ? ` · 다시 켬 ${mOn}번` : ''}`);
  return parts.join(' · ');
}
