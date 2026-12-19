// 🔥 연속 학습 하나로 (v455 · 2026-12-16 아버님 「과목 기준을 매일 채우면 화면 위에 🔥와 연속 날 수」 → 「추천대로」)
// 순수 규칙 — 화면 없음 (그리기·축하·선물 창은 fireview.js · 저장은 xp.fireGift 한 트랜잭션)
//
// 공부한 날 = 넷 가운데 하나만 채우면 된다: 🎬 영어 20문장 · 🔢 수학 10문제 · 📚 국어 글 한 편 · 🖊️ 논술 한 판
//   (그날 하루 기록 doneKeys · mathQ · korReads · nsRounds — 국어·논술은 korday.korDayOk와 같은 판정 + 하루 기록에 칸이 생기기 전 날은 프로필의 읽은 날)
// 🎂 생일 파티를 본 해의 생일 날은 공부를 안 해도 켜진다(생일 선물) — profile.bday[id].date (파티를 본 기록에만 있다)
// 🛡️ 불씨 지킴이 — 이어 온 날이 7의 배수가 될 때 하나(둘까지) · 공부하지 않은 날이 지나가면 하나를 저절로 써서 불을 지킨다(날 수는 늘지 않음)
//   지킴이가 없으면 아무 말 없이 다음 날 1부터 — 아이 화면에 끊김·빠진 날·남은 수 말은 쓰지 않는다(feedback-no-pressure-counts)
// ★ 날 수·지킴이는 저장하지 않는다 — 하루 기록으로 그때그때 센다(두 창·백업 병합이 어긋날 일이 없고, 처음부터 지난 기록을 거슬러 센 날 수가 나온다)
// 🎁 30일·60일 선물 — 그해 생일 파티에서 고르지 않은 둘 · 그 생일 날부터 센 가장 긴 연속이 30일이면 둘 가운데 하나를 고르고, 60일이면 남은 하나
//   받은 것은 생일 기록 안 f30·f60(bday.js — 병합도 거기서)
import { korDayOk, profileKorDays } from './korday.js';
import { bdayOf, dayNumOf } from './bday.js';

/** 공부한 날로 치는 기준 — 넷 가운데 하나 */
export const FIRE_NEED = { en: 20, math: 10, kor: 1, ns: 1 };
/** 🛡️ 불씨 지킴이 — 이어 온 날 몇 일마다 하나 · 한꺼번에 가질 수 있는 수 */
export const SHIELD_EVERY = 7;
export const SHIELD_MAX = 2;
/** 🎁 선물 날 — 생일에 고르지 않은 둘 */
export const FIRE_GIFT_DAYS = [30, 60];
/** 거슬러 세는 날 수의 끝(약 11년) — 깨진 아주 옛 날 하나로 오래 돌지 않게 */
const WALK_MAX = 4000;

const num = (v) => Math.max(0, Number(v) || 0);
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const okTime = (v) => (Number.isSafeInteger(v) && v > 0 ? v : 0);

/**
 * 그날 어떤 기준을 채웠나 (순수) — ['en','math','kor','ns'] 가운데 채운 것 · enLive = 아직 저장 안 된 오늘 영어 문장 수(플레이어가 들고 있는 수)
 * 국어 칸은 국어 글 · 논술 칸은 논술 판 · 둘 다 아니어도 🔥 국어 보너스를 받은 날(korStreak)이면 국어로 친다(korDayOk와 같게)
 */
export function fireWhy(d, enLive = 0) {
  const out = [];
  const x = isObj(d) ? d : {};
  const en = Math.max(Array.isArray(x.doneKeys) ? x.doneKeys.length : 0, num(enLive));
  if (en >= FIRE_NEED.en) out.push('en');
  if (num(x.mathQ) >= FIRE_NEED.math) out.push('math');
  if (num(x.korReads) >= FIRE_NEED.kor) out.push('kor');
  if (num(x.nsRounds) >= FIRE_NEED.ns) out.push('ns');
  if (!out.includes('kor') && !out.includes('ns') && korDayOk(x)) out.push('kor');
  return out;
}
/** 그날 공부한 날인가 */
export function fireDayOk(d, enLive = 0) {
  return fireWhy(d, enLive).length > 0;
}

/** 생일 파티를 본 해의 생일 날들 ('YYYY-MM-DD') */
export function bdayFireDays(profile) {
  const all = bdayOf(profile && profile.bday);
  return Object.keys(all).filter((k) => all[k].seen && all[k].date).map((k) => all[k].date);
}

/**
 * 공부한 날(🔥가 켜진 날) 모음 (순수) — 하루 기록 + 국어 옛 날 + 생일 날 · 날 번호의 Set
 * @param {Array} list db.listDaily · @param {object} profile
 */
export function fireOkDays(list, profile) {
  const out = new Set();
  const add = (k) => { const n = dayNumOf(k); if (Number.isFinite(n)) out.add(n); };
  for (const d of Array.isArray(list) ? list : []) if (d && fireDayOk(d)) add(d.date);
  for (const k of profileKorDays(profile)) add(k);
  for (const k of bdayFireDays(profile)) add(k);
  return out;
}

/**
 * 🔥 지금 날 수 (순수) — 가장 이른 공부한 날부터 어제까지 걸으며 센다
 *  공부한 날: 날 수 +1 · 7의 배수가 되면 🛡️ +1(둘까지)
 *  공부 안 한 날: 이어 오던 중이면 🛡️ 하나를 써서 지킨다(날 수 그대로) · 없으면 0부터
 *  오늘: 켜졌으면(lit) +1 — 아직이면 어제까지의 수 그대로(회색 🔥)
 * @param {Set<number>} okDays fireOkDays · @param {string} today 'YYYY-MM-DD' · @param {boolean} [todayOk] 오늘 켜졌나(저장 전 영어 문장까지 본 것)
 * @param {string} [since] 이 날부터 센 가장 긴 연속(bestSince — 🎁 선물은 그 생일부터) · 비면 처음부터
 * @returns {{days:number, base:number, lit:boolean, shields:number, best:number, bestSince:number, gotShield:boolean}} gotShield = 오늘 켜면서 🛡️가 새로 생겼나
 */
export function fireWalk(okDays, today, todayOk = false, since = '') {
  const t = dayNumOf(today);
  const ok = okDays instanceof Set ? okDays : new Set();
  if (!Number.isFinite(t)) return { days: 0, base: 0, lit: false, shields: 0, best: 0, bestSince: 0, gotShield: false };
  const s = since ? dayNumOf(since) : -Infinity;
  const sinceN = Number.isFinite(s) ? s : (since ? Infinity : -Infinity); // 깨진 since면 선물 셈은 0
  let first = Infinity;
  for (const n of ok) if (Number.isFinite(n) && n < t && n < first) first = n;
  let streak = 0;
  let shields = 0;
  let best = 0;
  let bestSince = 0;
  if (Number.isFinite(first)) {
    for (let n = Math.max(first, t - WALK_MAX); n < t; n++) {
      if (ok.has(n)) {
        streak += 1;
        if (streak % SHIELD_EVERY === 0 && shields < SHIELD_MAX) shields += 1;
      } else if (streak > 0) {
        if (shields > 0) shields -= 1; else streak = 0;
      }
      if (streak > best) best = streak;
      if (n >= sinceN && streak > bestSince) bestSince = streak;
    }
  }
  const base = streak;
  const lit = !!todayOk || ok.has(t);
  const days = base + (lit ? 1 : 0);
  let gotShield = false;
  if (lit) {
    if (days % SHIELD_EVERY === 0 && shields < SHIELD_MAX) { shields += 1; gotShield = true; } // 내일 걸을 때와 같은 수(오늘 7일을 채운 순간 생긴다)
    if (days > best) best = days;
    if (t >= sinceN && days > bestSince) bestSince = days;
  }
  return { days, base, lit, shields, best, bestSince, gotShield };
}

/** 선물을 줄 생일 기록 — 고른 것이 있는 가장 늦은 해 (없으면 null) */
export function giftEntry(profile) {
  const all = bdayOf(profile && profile.bday);
  const keys = Object.keys(all).filter((k) => all[k].pick && all[k].offer.length > 1).sort();
  if (!keys.length) return null;
  const id = keys[keys.length - 1];
  return { id, e: all[id] };
}

/**
 * 🎁 지금 받을 선물 (순수) — { id, step: 30|60, choices: [도감 번호] } · 없으면 null
 * best = 그 생일 날부터 센 가장 긴 연속(fireWalk bestSince) · 30일 선물을 받아야 60일 선물이 온다
 */
export function fireGiftNow(profile, best) {
  const g = giftEntry(profile);
  if (!g) return null;
  const { id, e } = g;
  const rest = e.offer.filter((m) => m !== e.pick);
  const b = num(best);
  if (!e.f30) return b >= FIRE_GIFT_DAYS[0] && rest.length ? { id, step: FIRE_GIFT_DAYS[0], choices: rest } : null;
  const last = rest.filter((m) => m !== e.f30);
  if (!e.f60) return b >= FIRE_GIFT_DAYS[1] && last.length ? { id, step: FIRE_GIFT_DAYS[1], choices: last } : null;
  return null;
}

/** 🎁 아직 받을 선물이 남았나 (순수 — 🔥 설명 창의 한 줄) — 생일에 고른 뒤 · 60일 선물까지 받기 전 */
export function fireGiftLeft(profile) {
  const g = giftEntry(profile);
  return !!g && !g.e.f60;
}

/**
 * 🎁 선물 받기 (규칙 · profile을 고친다) — step의 선물이 지금 받을 차례이고 mon이 고를 수 있는 것일 때만 · 한 번만
 * 처음 얻은 포켓몬이면 친구 칸에 · 파트너가 없으면 파트너로(생일 선물과 같은 규칙)
 * @returns {{ok:true, mon:number, had:boolean, step:number}|{ok:false, why:'save'|'bad'|'done'|'wait', mon?:number}}
 */
export function fireGiftRule(profile, id, step, mon, best, now) {
  const t = okTime(now);
  if (!t) return { ok: false, why: 'save' };
  const all = bdayOf(profile && profile.bday);
  const e = Object.prototype.hasOwnProperty.call(all, id) ? all[id] : null;
  if (!e || !e.pick) return { ok: false, why: 'bad' };
  const field = step === FIRE_GIFT_DAYS[0] ? 'f30' : step === FIRE_GIFT_DAYS[1] ? 'f60' : '';
  if (!field) return { ok: false, why: 'bad' };
  if (e[field]) return { ok: false, why: 'done', mon: e[field] }; // 다른 창에서 이미 받았다
  const g = fireGiftNow(profile, best);
  if (!g || g.id !== id || g.step !== step) return { ok: false, why: 'wait' };
  const m = Number(mon);
  if (!g.choices.includes(m)) return { ok: false, why: 'bad' };
  e[field] = m;
  e[`${field}at`] = t;
  all[id] = e;
  profile.bday = bdayOf(all);
  const caught = isObj(profile.caught) ? profile.caught : {};
  const had = Number(caught[m]) > 0;
  if (!had) profile.caught = { ...caught, [m]: 1 };
  if (!profile.partner) profile.partner = m;
  return { ok: true, mon: m, had, step };
}

/** 그날 채운 기준 → 한국말 (📤 기록 줄 · 🔥 설명 창) */
export const FIRE_KO = { en: '영어', math: '수학', kor: '국어', ns: '논술' };
/** 🔥 기준 이름표 (설명 창 · ❄️🌧️ 날씨 이벤트 칸) — 수는 FIRE_NEED에서 */
export const FIRE_ROWS = [['en', `🎬 영어 ${FIRE_NEED.en}문장`], ['math', `🔢 수학 ${FIRE_NEED.math}문제`], ['kor', '📚 국어 글 한 편'], ['ns', '🖊️ 논술 한 판']];

/** 지금 🔥 한 번에 (순수) — 하루 기록 목록 + 프로필 + 오늘 영어 문장 수(저장 전) → fireWalk 결과 + 오늘 채운 기준 · 선물 생일 기록 */
export function fireState(list, profile, today, enLive = 0) {
  const ok = fireOkDays(list, profile);
  const rec = (Array.isArray(list) ? list : []).find((d) => d && d.date === today) || null;
  const why = fireWhy(rec, enLive);
  const g = giftEntry(profile);
  const w = fireWalk(ok, today, why.length > 0, g ? g.e.date : '');
  return { ...w, why, ok, gift: g };
}

/** 📤 🕒 사용 기록 머리 한 줄 (순수 · 아버님만 보는 비공개 기록) — 날 수·오늘 켰나·지킴이·선물 */
export function fireMdLine(list, profile, today) {
  const s = fireState(list, profile, today);
  const parts = [`🔥 연속 공부 ${s.days}일 (오늘 ${s.lit ? `켬 — ${s.why.map((k) => FIRE_KO[k]).join('·') || '생일'}` : '아직'})`, `🛡️ 불씨 지킴이 ${s.shields}개`];
  if (s.gift) {
    const e = s.gift.e;
    parts.push(e.f60 ? '🎁 30일·60일 선물 다 받음' : `🎁 ${e.f30 ? '30일 선물 받음 · ' : ''}생일부터 센 가장 긴 연속 ${s.bestSince}일 (선물 ${FIRE_GIFT_DAYS.join('·')}일)`);
  }
  return parts.join(' · ');
}
