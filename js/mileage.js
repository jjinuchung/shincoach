// 💳 마일리지 — 순수 규칙 (화면·저장소 없음 · evolve.js만 import — db.js가 가져다 쓴다)
//
// 2027-01-02 아버님: 도감에 흔함·보통 포켓몬이 여러 마리씩 쌓였다 → 상점에서 팔고 코인 대신 마일리지로 받는다 · 10이 모이면 ✋ 엄마 손바닥(items.MOM_HAND)
//  · 두 마리 이상 데리고 있는 종만 — 마지막 한 마리는 꼭 남는다(5일장과 같은 규칙 · haveOf) · ⭐ 흔함·⭐⭐ 보통만
//  · 한 마리에 1 (등급과 상관없이) · 하루 MILE.perDay마리까지 — 한꺼번에 다 팔아 손바닥이 쏟아지지 않게(5일장의 장날 20마리와는 따로 센다)
//  · 마일리지는 가방 물건(items.MILE) — 살 때 스톤처럼 stones 칸으로 치른다(purchaseRule 한 트랜잭션)
// 저장: 판 마릿수는 mons[id].sold 단조 카운터(5일장과 같은 칸 — 도감 칸은 남는다) · miles[날][id] = 그날 판 수(하루 한도 · 병합은 큰 쪽)
import { haveOf } from './evolve.js';

export const MILE_ID = 'mile';
/** perDay — v495는 10, 2027-01-02 아버님 「하루에 20마리까지 팔 수 있게 … 한 마리는 꼭 남기고」 → 20 (v496) */
export const MILE = { perDay: 20, maxRarity: 2 };
/** 날 기록을 남겨 두는 날 수 */
const KEEP_DAYS = 60;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const int = (v) => Math.max(0, Math.floor(Number(v) || 0));

/** 저장된 기록 고쳐 읽기 → { 날: { id: 수 } } (새로 만든 객체 · 최근 KEEP_DAYS일) */
export function milesOf(raw) {
  const out = {};
  for (const day of Object.keys(isObj(raw) ? raw : {}).filter((d) => DAY_RE.test(d)).sort().slice(-KEEP_DAYS)) {
    const e = {};
    for (const [id, n] of Object.entries(isObj(raw[day]) ? raw[day] : {})) if (int(id) && int(n)) e[int(id)] = int(n);
    if (Object.keys(e).length) out[day] = e;
  }
  return out;
}

/** 백업 병합 — 날·포켓몬마다 큰 쪽 (옛 백업이 그날 한도를 다시 열지 못하게) */
export function mergeMiles(a, b) {
  const x = milesOf(a);
  const y = milesOf(b);
  const out = {};
  for (const day of new Set([...Object.keys(x), ...Object.keys(y)])) {
    out[day] = { ...x[day] };
    for (const [id, n] of Object.entries(y[day] || {})) out[day][id] = Math.max(out[day][id] || 0, n);
  }
  return milesOf(out);
}

/** 그날 마일리지로 판 마릿수 */
export function mileSoldOn(raw, day) {
  return Object.values(milesOf(raw)[day] || {}).reduce((a, n) => a + n, 0);
}

/** 📤 최근 7일에 마일리지로 판 마릿수 (today = YYYY-MM-DD) */
export function mileWeek(raw, today) {
  const from = new Date(`${today}T00:00:00`);
  from.setDate(from.getDate() - 6);
  const p = (n) => String(n).padStart(2, '0');
  const key = `${from.getFullYear()}-${p(from.getMonth() + 1)}-${p(from.getDate())}`;
  return Object.keys(milesOf(raw)).filter((d) => d >= key && d <= today).reduce((a, d) => a + mileSoldOn(raw, d), 0);
}

/** 그 종을 몇 마리까지 팔 수 있나 (한 마리는 남긴다 · 등급이 다르면 0) */
function spareOf(profile, id, ctx) {
  const r = Number(ctx.rarity(id));
  if (!(r >= 1 && r <= MILE.maxRarity)) return 0;
  return Math.max(0, haveOf((profile.caught || {})[id], (profile.mons || {})[id]) - 1);
}

/** 팔 수 있는 포켓몬 [{ id, have, rarity, spare }] — 많이 있는 것부터 */
export function mileMons(profile, ctx) {
  const out = [];
  for (const k of Object.keys((profile && profile.caught) || {})) {
    const id = Number(k);
    if (!id || (ctx.known && !ctx.known(id))) continue;
    const spare = spareOf(profile, id, ctx);
    if (spare > 0) out.push({ id, have: spare + 1, rarity: Number(ctx.rarity(id)), spare });
  }
  return out.sort((a, b) => b.have - a.have || a.rarity - b.rarity || a.id - b.id);
}

/**
 * 💳 팔기 (트랜잭션 안 — xp.houseDo) — 고른 것을 한꺼번에: 하나라도 안 되면 아무것도 안 판다
 * @param {{day:string, picks:Object<number, number>}} req picks = { 포켓몬 id: 마릿수 }
 * @param {{rarity:Function, known?:Function}} ctx
 * @returns {{ok:boolean, why?:'bad'|'have'|'limit', id?:number, n?:number}} n = 판 마릿수 = 받은 마일리지
 */
export function mileRule(p, req, ctx) {
  const picks = Object.entries((req && isObj(req.picks) && req.picks) || {}).map(([id, n]) => [Number(id), Number(n)]);
  if (!DAY_RE.test(String(req && req.day)) || !picks.length) return { ok: false, why: 'bad' };
  let total = 0;
  for (const [id, n] of picks) {
    if (!Number.isInteger(id) || id < 1 || !Number.isInteger(n) || n < 1 || (ctx.known && !ctx.known(id))) return { ok: false, why: 'bad' };
    if (spareOf(p, id, ctx) < n) return { ok: false, why: 'have', id };
    total += n;
  }
  if (mileSoldOn(p.miles, req.day) + total > MILE.perDay) return { ok: false, why: 'limit' };
  const miles = milesOf(p.miles);
  const today = { ...(miles[req.day] || {}) };
  const mons = { ...(p.mons || {}) };
  for (const [id, n] of picks) {
    mons[id] = { ...(mons[id] || {}), sold: int((mons[id] || {}).sold) + n };
    today[id] = (today[id] || 0) + n;
  }
  miles[req.day] = today;
  p.mons = mons;
  p.miles = milesOf(miles);
  p.items = { ...(p.items || {}), [MILE_ID]: int((p.items || {})[MILE_ID]) + total };
  return { ok: true, n: total };
}
