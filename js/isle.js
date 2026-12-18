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
import { dayNum } from './korean.js';
import { haveOf } from './evolve.js';
import { MON_TYPES } from './montypes.js';

/** 바람 섬 반짝 조개 여덟 — 넷마다 하나 늘리기 */
export const SHELLS = ['w_beach', 'w_cave1', 'w_ledge', 'w_ledge2', 'w_cave2', 'w_rock', 'w_lamp', 'w_cave3'];
/** 동굴 셋 — 1·3은 수수께끼 문(공부 문제) · 2는 바위 밀기(문제 없음 · 쉬어 가는 방) */
export const CAVES = ['w_cave1', 'w_cave2', 'w_cave3'];
/** 한 번 하면 남는 일 — 🌿 덩굴 · 🔥 모닥불 · 🔥 등불(지도) */
export const DONES = ['w_vine', 'w_fire', 'w_lamp'];
/** 자리(지도 그림·이어 하기) — 가 본 자리만 지도에 칠해진다(몇 % 같은 셈 글은 없음) */
export const SPOTS = ['w_beach', 'w_cave1', 'w_cliff', 'w_top', 'w_cave2', 'w_rock', 'w_light', 'w_cave3', 'w_dock'];
/** 조개 몇 개마다 하나 늘리나 */
export const SET = 4;
export const HEART_BASE = 3;
export const ST_BASE = 100;
export const ST_STEP = 25;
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
  const out = { shells: daysOf(r.shells, SHELLS), caves: daysOf(r.caves, CAVES), done: daysOf(r.done, DONES), seen: daysOf(r.seen, SPOTS), picks: {}, mates: null, pos: null };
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
/** 🧩 동굴 풀기 → { ok, isNew } */
export function caveRule(profile, id, now) {
  if (!CAVES.includes(id)) return { ok: false, why: 'bad' };
  const i = isleOf(profile.isle);
  if (i.caves[id]) return { ok: true, isNew: false };
  i.caves[id] = today(now);
  profile.isle = i;
  return { ok: true, isNew: true };
}
/**
 * 🌿🔥 한 번 하면 남는 일 → { ok, isNew, mon } · 덩굴은 🌿, 모닥불·등불은 🔥 힘을 쓸 포켓몬이 있어야
 * why 'bad' 모르는 일 · 'nopower' 그 타입 힘을 쓸 포켓몬이 없음(동료를 바꾸면 됨)
 */
export function doneRule(profile, id, now) {
  if (!DONES.includes(id)) return { ok: false, why: 'bad' };
  const i = isleOf(profile.isle);
  const mon = powerMon(profile, id === 'w_vine' ? 'grass' : 'fire');
  if (i.done[id]) return { ok: true, isNew: false, mon };
  if (!mon) return { ok: false, why: 'nopower' };
  i.done[id] = today(now);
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
export const ISLE_DAY = { u: 'uIsle', sec: 'isleSec', bonus: 'isleBonus', shell: 'isleShell', cave: 'isleCave', music: 'isleMusicSec', musicOff: 'isleMusicOff', musicOn: 'isleMusicOn' };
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
  if (!sec && !qs.length && !shell && !cave && !bonus && !mus && !mOff && !mOn) return '';
  const parts = [`🏝️ 섬 탐험 ${fmtMin(sec)}`];
  if (qs.length) parts.push(`맞힘/낸 문제 ${qs.join(' · ')}`);
  if (cave) parts.push(`🧩 동굴 ${cave}`);
  if (shell) parts.push(`🐚 조개 ${shell}`);
  if (bonus) parts.push(`🔒 부모 +${bonus}분`);
  // 🎵 섬 음악(v457) — 들린 시간 · 진우가 🎵로 끈 수·다시 켠 수
  if (mus || mOff || mOn) parts.push(`🎵 음악 ${fmtMin(mus)}${mOff ? ` · 🔇 끔 ${mOff}번` : ''}${mOn ? ` · 다시 켬 ${mOn}번` : ''}`);
  return parts.join(' · ');
}
