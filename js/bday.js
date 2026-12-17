// 🎂 생일 파티 (v453 · 2026-12-16 아버님 「추천대로」) — 순수 규칙 (화면은 bdayview.js · 저장은 xp.houseDo 한 트랜잭션)
//
// 앱을 그날 처음 열면 파티: 🎉 풍선·꽃가루 → 🎂 촛불 끄기(「후~」 또는 누르기) → 🎵 생일 축하 노래 + 포켓몬 친구들 →
//   🎁 선물 상자 — 명단에 없던 전설 셋(pokemon.GIFT_IDS · subject 'gift') 가운데 하나를 진우가 고른다 → 💌 아빠·엄마 축하 글 → 🎈 숨은 선물
// ★ 날짜·이름·축하 글은 공개 저장소에 두지 않는다 — 비공개 저장소 BDAY_PATH(📤 열쇠로 받아 이 기기에 둔다 · familyview와 같은 길)
//   [ { id: 'b2026', date: 'YYYY-MM-DD', name: '이름', from: '아빠·엄마', msg: '축하 글', mons: [도감 번호 셋], candles: 촛불 수 } ]
// 그날 못 열면 BDAY_DAYS일 안에 처음 열 때 · 고르기 전에 닫았으면 선물은 기한 없이 기다린다(홈 칩)
// 저장 profile.bday = { [id]: { seen, pick, at, date, offer, deco } } — seen·at = 처음 본·고른 때(ms) · pick = 고른 도감 번호 ·
//   date·offer = 그해 생일과 보여 준 셋(🔥 연속 학습 v455 fire.js가 생일 날을 저절로 켜고, 고르지 않은 둘을 🔥 선물로 쓴다) · deco = 🎈 생일 풍선을 줬나 ·
//   f30·f60(+…at) = 🔥 30일·60일 선물로 받은 친구(v455 · 받았을 때만 칸이 있다)
// 병합(백업): 본 때는 이른 쪽 · 고른 것·🔥 선물은 먼저 고른 쪽(같은 때면 작은 번호) · 풍선은 준 쪽 — 어느 차례로 합쳐도 같다
import { houseOf, furnById } from './house.js';

/** 비공개 저장소 경로 (upload.PRIVATE_BDAY와 같다) */
export const BDAY_PATH = 'events/birthday.json';
/** 생일부터 며칠 안에 처음 열면 파티가 열리나 (그날 포함) */
export const BDAY_DAYS = 7;
/** 축하 글 글자 끝 · 보낸 이 글자 끝 · 이름 글자 끝 */
export const BDAY_MSG_LEN = 120;
const FROM_LEN = 12;
const NAME_LEN = 10;
/** 촛불 수 — 비공개 파일에 없으면 CANDLE_DEF (나이를 공개 코드에 쓰지 않는다) */
export const CANDLE_DEF = 3;
export const CANDLE_MAX = 12;
/** 🎈 생일 풍선 — 파티를 처음 볼 때 서랍에 하나 (house.FURN · 가게에서 안 판다) */
export const BALLOON_ID = 'f_balloon';
/** 한 사람이 가진 생일 기록 수 끝 (해마다 하나) */
const KEEP = 20;

const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ID_RE = /^[\w-]{1,40}$/;
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const okTime = (v) => (Number.isSafeInteger(v) && v > 0 ? v : 0);
const okMon = (v) => (Number.isInteger(v) && v >= 1 && v <= 1025 ? v : 0);
// eslint-disable-next-line no-control-regex
const clean = (v, n) => (typeof v === 'string' ? Array.from(v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, n).join('') : '');

/** 'YYYY-MM-DD' → 날 번호(1970-01-01부터) · 달력에 없는 날이면 NaN */
export function dayNumOf(key) {
  const m = DAY_RE.exec(String(key || ''));
  if (!m) return NaN;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return NaN;
  return Math.floor(t / 86400000);
}
const okDay = (v) => (typeof v === 'string' && Number.isFinite(dayNumOf(v)) ? v : '');

/**
 * 비공개 파일 → 설정 하나 (순수) — 꼴이 맞는 첫 줄 · 없으면 null
 * mons는 선물 후보(giftIds)에 든 번호만 · 셋이 안 되면 giftIds 앞에서 채운다 · candles 1~CANDLE_MAX
 * @param {Array} list 받은 목록 · @param {number[]} giftIds pokemon.GIFT_IDS
 */
export function bdayConfOf(list, giftIds) {
  const gifts = (Array.isArray(giftIds) ? giftIds : []).filter((v) => okMon(v));
  for (const raw of Array.isArray(list) ? list : []) {
    if (!isObj(raw)) continue;
    const id = typeof raw.id === 'string' && ID_RE.test(raw.id) ? raw.id : '';
    const date = okDay(raw.date);
    if (!id || !date) continue;
    const mons = [];
    for (const v of Array.isArray(raw.mons) ? raw.mons : []) if (gifts.includes(v) && !mons.includes(v) && mons.length < 3) mons.push(v);
    for (const v of gifts) if (mons.length < 3 && !mons.includes(v)) mons.push(v);
    if (!mons.length) continue;
    const c = raw.candles; // 수만(글자 '5'는 안 받는다)
    return {
      id,
      date,
      name: clean(raw.name, NAME_LEN),
      from: clean(raw.from, FROM_LEN) || '아빠·엄마',
      msg: clean(raw.msg, BDAY_MSG_LEN),
      mons,
      candles: Number.isInteger(c) && c >= 1 && c <= CANDLE_MAX ? c : CANDLE_DEF,
    };
  }
  return null;
}

/**
 * 오늘은 생일의 어디쯤인가 (순수) — 'before' 아직 · 'day' 그날 · 'after' 생일 뒤 BDAY_DAYS일 안 · 'gone' 지남 · '' 모름
 * @param {{date:string}|null} conf · @param {string} today 'YYYY-MM-DD'
 */
export function bdayPhase(conf, today) {
  const b = dayNumOf(conf && conf.date);
  const t = dayNumOf(today);
  if (!Number.isFinite(b) || !Number.isFinite(t)) return '';
  if (t < b) return 'before';
  if (t === b) return 'day';
  return t - b < BDAY_DAYS ? 'after' : 'gone';
}

/** 생일 기록 하나 고쳐 읽기 (모르는 칸은 버린 새 객체) */
function entryOf(raw) {
  const e = isObj(raw) ? raw : {};
  const offer = [];
  for (const v of Array.isArray(e.offer) ? e.offer : []) if (okMon(v) && !offer.includes(v) && offer.length < 3) offer.push(v);
  const pick = okMon(e.pick);
  const out = {
    seen: okTime(e.seen),
    pick,
    at: pick ? okTime(e.at) : 0,
    date: okDay(e.date),
    offer,
    deco: e.deco === 1 ? 1 : 0,
  };
  // 🔥 연속 학습 선물(v455 · fire.js) — 고르지 않은 둘 가운데 30일에 고른 친구(f30) · 60일에 받은 남은 친구(f60) · 받은 때(…at)
  //   보여 준 셋 안 · 고른 것과 다름 · 60일은 30일 뒤에만 — 어긋나면 버린다(깨진 기록을 「받은 선물」로 만들지 않게 — 🔍 Codex 288차 P2) · 없으면 칸을 만들지 않는다(옛 기록 꼴 그대로)
  //   (두 기기가 다르게 고른 생일을 합칠 때의 겹침은 mergeBday가 fitGifts로 먼저 고친다)
  const rest = pick ? offer.filter((v) => v !== pick) : [];
  const f30 = okMon(e.f30);
  if (f30 && rest.includes(f30)) {
    out.f30 = f30;
    out.f30at = okTime(e.f30at);
    const f60 = okMon(e.f60);
    if (f60 && f60 !== f30 && rest.includes(f60)) { out.f60 = f60; out.f60at = okTime(e.f60at); }
  }
  return out;
}

/**
 * 🔥 병합한 선물을 병합한 고른 친구에 맞춘다 (mergeBday 안에서만 · 두 쪽 모두 바른 기록이었을 때)
 * 두 기기가 생일에 다른 친구를 골랐으면 한쪽의 선물이 이긴 쪽의 고른 친구와 같을 수 있다 → 남은 친구로 바꿔 받은 수(30일·60일)를 지킨다
 * (그 경우 잡은 포켓몬은 두 기기를 합친 것이라 셋 다 가졌다 · 🔍 Codex 287차 P1) · 셋 밖 값이면 그대로 두어 entryOf가 버린다
 */
function fitGifts(g, pick, offer) {
  if (!g.f30 || !pick) return g;
  const got = [[g.f30, g.f30at || 0]];
  if (g.f60) got.push([g.f60, g.f60at || 0]);
  if (!got.every(([m]) => offer.includes(m)) || !got.some(([m]) => m === pick)) return g;
  const rest = offer.filter((v) => v !== pick);
  const free = rest.filter((v) => !got.some(([m]) => m === v));
  const fixed = got.map(([m, at]) => [m === pick ? free.shift() : m, at]).filter(([m]) => m);
  const out = {};
  if (fixed[0]) { out.f30 = fixed[0][0]; out.f30at = fixed[0][1]; }
  if (fixed[1]) { out.f60 = fixed[1][0]; out.f60at = fixed[1][1]; }
  return out;
}

/**
 * 🔥 선물 두 칸(f30·f60) 병합 — 한 덩이로, 정해진 차례에서 앞선 쪽을 통째로 (어느 차례로 몇 개를 합쳐도 같다)
 * 차례: 더 많이 받은 쪽(60일까지) → 30일을 먼저 받은 쪽 → 작은 번호 → 60일을 먼저 받은 쪽 → 작은 번호 (때를 모르면 맨 뒤)
 * (🔍 Codex 286차 P1: 칸마다 따로 고르면 60일 받은 표시가 지워졌다 · 287차 P2: 같은 30일 선물만 칸마다 섞으면 셋을 합칠 때 차례에 따라 달라졌다)
 */
function giftsOf(p, q) {
  const M = Number.MAX_SAFE_INTEGER;
  const key = (e) => [-((e.f30 ? 1 : 0) + (e.f30 && e.f60 ? 1 : 0)), e.f30 ? e.f30at || M : M, e.f30 || 0, e.f60 ? e.f60at || M : M, e.f60 || 0];
  const a = key(p);
  const b = key(q);
  let side = p;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { side = a[i] < b[i] ? p : q; break; }
  const out = {};
  if (side.f30) { out.f30 = side.f30; out.f30at = side.f30at || 0; }
  if (side.f30 && side.f60) { out.f60 = side.f60; out.f60at = side.f60at || 0; }
  return out;
}

/** profile.bday 고쳐 읽기 (순수) — { [id]: 기록 } · 열쇠 꼴이 틀리면 버림 · 많으면 열쇠 차례로 KEEP개 */
export function bdayOf(raw) {
  const out = {};
  if (!isObj(raw)) return out;
  const keys = Object.keys(raw).filter((k) => ID_RE.test(k) && isObj(raw[k])).sort().slice(-KEEP);
  for (const k of keys) out[k] = entryOf(raw[k]);
  return out;
}
/** 복사 (프로필 복사용) — 객체가 아니면 null */
export function copyBday(raw) {
  return isObj(raw) ? bdayOf(raw) : null;
}

/** 두 값 가운데 정해진 쪽 — 비교가 같으면 JSON 글이 작은 쪽 (차례와 상관없이 같게) */
const pickBy = (x, y) => (JSON.stringify(x) <= JSON.stringify(y) ? x : y);
const minPos = (a, b) => (a && b ? Math.min(a, b) : a || b);

/**
 * 백업 병합 (순수) — 열쇠 합집합 · 본 때는 이른 쪽 · 고른 것은 먼저 고른 쪽(때가 같으면 작은 번호, 때를 모르면 아는 쪽) ·
 * 보여 준 셋·날은 비어 있지 않은 쪽(둘 다 있으면 정해진 쪽) · 풍선은 준 쪽 · 둘 다 없으면 null
 */
export function mergeBday(a, b) {
  if (!isObj(a) && !isObj(b)) return null;
  const x = bdayOf(a);
  const y = bdayOf(b);
  const out = {};
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
    const p = own(x, k) ? x[k] : null;
    const q = own(y, k) ? y[k] : null;
    if (!p || !q) { out[k] = entryOf(p || q); continue; }
    let pick = 0;
    let at = 0;
    if (p.pick && q.pick) {
      const pa = p.at || Number.MAX_SAFE_INTEGER;
      const qa = q.at || Number.MAX_SAFE_INTEGER;
      const first = pa < qa || (pa === qa && p.pick <= q.pick) ? p : q;
      pick = first.pick;
      at = first.at;
    } else if (p.pick || q.pick) {
      const one = p.pick ? p : q;
      pick = one.pick;
      at = one.at;
    }
    const offer = p.offer.length && q.offer.length ? pickBy(p.offer, q.offer) : p.offer.length ? p.offer : q.offer;
    out[k] = entryOf({
      seen: minPos(p.seen, q.seen),
      pick,
      at,
      date: p.date && q.date ? pickBy(p.date, q.date) : p.date || q.date,
      offer,
      deco: p.deco || q.deco ? 1 : 0,
      ...fitGifts(giftsOf(p, q), pick, offer), // 🔥 선물(v455) — 옛 백업이 받은 선물을 지워 또 받지 않게 · 두 칸을 한 덩이로 · 이긴 고른 친구와 겹치면 남은 친구로
    });
  }
  return bdayOf(out);
}

/** 그해 생일 기록 (없으면 빈 기록) */
export function bdayEntry(profile, conf) {
  const all = bdayOf(profile && profile.bday);
  return conf && own(all, conf.id) ? all[conf.id] : entryOf(null);
}

/**
 * 이 생일 선물 전설을 보여도 되나 (순수 · 🎒 도감 칸) — 진우가 가졌거나(잡은 적이 있거나) 어느 해든 파티에서 보여 준 셋에 들었다
 * (생일 전에 도감 「???」 칸으로 미리 보이지 않게)
 */
export function giftShown(profile, id) {
  const n = Number(id);
  if (Number(profile && profile.caught && profile.caught[n]) > 0) return true;
  const all = bdayOf(profile && profile.bday);
  return Object.keys(all).some((k) => all[k].offer.includes(n));
}

/**
 * 파티를 열어야 하나 (순수) — 'party' 처음 열기 · 'gift' 선물만 기다림(본 뒤 고르기 전에 닫음 — 기한 없음) · 'again' 그날 다시 보기 칩 · '' 없음
 * @param {object|null} conf · @param {object} profile · @param {string} today
 */
export function bdayNow(conf, profile, today) {
  if (!conf) return '';
  const ph = bdayPhase(conf, today);
  const e = bdayEntry(profile, conf);
  if (!e.seen) return ph === 'day' || ph === 'after' ? 'party' : '';
  if (!e.pick) return ph === 'before' || ph === '' ? '' : 'gift';
  return ph === 'day' ? 'again' : '';
}

/** 집 기록이 있나 — 🎈 풍선을 서랍에 넣으려면 집이 시작돼야 한다(🛏️ 이사 선물 뒤 — 한도 셈이 어긋나지 않게) */
function houseReady(profile) {
  return !!houseOf(profile).started;
}

/**
 * 🎉 파티를 처음 봤다 (규칙 · profile을 고친다) — 본 때·그해 날·보여 준 셋을 적고, 🎈 생일 풍선을 서랍에 하나(집이 있으면 · 한 번)
 * 이미 봤고 풍선도 줬으면 { ok:false, why:'already' }(저장할 것 없음) · 시각이 틀리면 'save'
 * @returns {{ok:true, first:boolean, deco:boolean}|{ok:false, why:'already'|'save'|'bad'}}
 */
export function bdaySeenRule(profile, conf, now) {
  const t = okTime(now);
  if (!t) return { ok: false, why: 'save' };
  if (!conf || !ID_RE.test(String(conf.id || '')) || !okDay(conf.date)) return { ok: false, why: 'bad' };
  const all = bdayOf(profile.bday);
  const e = own(all, conf.id) ? all[conf.id] : entryOf(null);
  const first = !e.seen;
  const items = isObj(profile.items) ? profile.items : {};
  const have = Math.max(0, Math.floor(Number(items[BALLOON_ID])) || 0);
  // 집이 시작되기 전이면 다음에 볼 때 · 준 표시가 있어도 가방에 없으면(백업 병합으로 가방만 옛것 — 🔍 Codex 281차 P2) 다시 하나
  const giveDeco = (!e.deco || have < 1) && !!furnById(BALLOON_ID) && houseReady(profile);
  if (!first && !giveDeco) return { ok: false, why: 'already' };
  if (first) {
    e.seen = t;
    e.date = conf.date;
    e.offer = (Array.isArray(conf.mons) ? conf.mons : []).filter((v) => okMon(v)).slice(0, 3);
  }
  if (giveDeco) {
    if (have < 1) profile.items = { ...items, [BALLOON_ID]: have + 1 }; // 이미 있으면(다른 해) 더 주지 않는다 — 한 가구 한도 1
    e.deco = 1;
  }
  all[conf.id] = e;
  profile.bday = bdayOf(all);
  return { ok: true, first, deco: giveDeco };
}

/**
 * 🎁 선물 고르기 (규칙 · profile을 고친다) — 보여 준 셋 가운데 하나 · 한 번만
 * 아직 안 본 기록이면(본 때 저장이 실패했던 기기) 본 때도 함께 적는다 · 처음 얻은 포켓몬이면 🤝 파트너(잡기와 같은 규칙)
 * @returns {{ok:true, mon:number, had:boolean}|{ok:false, why:'save'|'bad'|'done', pick?:number}}
 */
export function bdayPickRule(profile, conf, mon, now) {
  const t = okTime(now);
  if (!t) return { ok: false, why: 'save' };
  if (!conf || !ID_RE.test(String(conf.id || '')) || !okDay(conf.date)) return { ok: false, why: 'bad' };
  const all = bdayOf(profile.bday);
  const e = own(all, conf.id) ? all[conf.id] : entryOf(null);
  if (e.pick) return { ok: false, why: 'done', pick: e.pick };
  const offer = e.offer.length ? e.offer : (Array.isArray(conf.mons) ? conf.mons : []).filter((v) => okMon(v)).slice(0, 3);
  const id = okMon(mon);
  if (!id || !offer.includes(id)) return { ok: false, why: 'bad' };
  if (!e.seen) { e.seen = t; e.date = conf.date; }
  e.offer = offer;
  e.pick = id;
  e.at = t;
  all[conf.id] = e;
  profile.bday = bdayOf(all);
  const caught = isObj(profile.caught) ? profile.caught : {};
  const had = Number(caught[id]) > 0;
  if (!had) profile.caught = { ...caught, [id]: 1 };
  if (!profile.partner) profile.partner = id;
  return { ok: true, mon: id, had };
}

/** 이름 뒤 부르는 말 — 받침이 있으면 「아」(민준아) · 없으면 「야」(진우야) · 이름이 없으면 '' */
export function callName(name) {
  const s = String(name || '');
  if (!s) return '';
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  return `${s}${c >= 0 && c < 11172 && c % 28 ? '아' : '야'}`;
}
/** 노래 가사의 「사랑하는 ○○의」 — 이름이 없으면 「우리」 */
export function songLines(name) {
  const who = String(name || '') || '우리';
  return ['생일 축하합니다', '생일 축하합니다', `사랑하는 ${who}의`, '생일 축하합니다'];
}

/**
 * 🎵 생일 축하 노래 (저작권 끝남 · Web Audio로 직접 연주) — [음 이름, 박] · 3/4박 · 줄마다 6~7음
 * 음 이름은 noteHz가 읽는다(C4 = 가운데 도)
 */
export const SONG = [
  [['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2]],
  [['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2]],
  [['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2]],
  [['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2]],
];
const NOTE_IX = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
/** 'A4' → 440 Hz (반음 #·b 없음 — 노래에 필요 없다) · 모르면 0 */
export function noteHz(n) {
  const m = /^([A-G])([0-8])$/.exec(String(n || ''));
  if (!m) return 0;
  const semi = NOTE_IX[m[1]] + (Number(m[2]) - 4) * 12;
  return 440 * 2 ** (semi / 12);
}
/** 노래 길이(박) */
export function songBeats() {
  return SONG.reduce((s, line) => s + line.reduce((t, [, b]) => t + b, 0), 0);
}

/**
 * 🌬️ 촛불 불기 판정 (순수) — 마이크 소리 크기(rms 0~1)를 한 번씩 받아 바람이 이어진 시간을 센다
 * 처음 FLOOR_N번은 조용한 바탕(바닥 소리)을 잰다 · 바닥의 BLOW_X배이면서 BLOW_MIN 이상이면 「후~」 ·
 * 이어 분 시간이 BLOW_STEP ms마다 촛불 하나 → { st, out }(이번에 꺼질 수)
 */
export const BLOW = { floorN: 8, x: 3, min: 0.06, step: 220 };
export function blowStep(st, rms, dtMs) {
  const s = isObj(st) ? st : {};
  const n = Number.isInteger(s.n) ? s.n : 0;
  const floor = Number.isFinite(s.floor) ? s.floor : 0;
  const run = Number.isFinite(s.run) ? s.run : 0;
  const r = Number.isFinite(rms) && rms > 0 ? Math.min(1, rms) : 0;
  const dt = Number.isFinite(dtMs) && dtMs > 0 ? Math.min(dtMs, 200) : 0;
  if (n < BLOW.floorN) return { st: { n: n + 1, floor: floor + r / BLOW.floorN, run: 0 }, out: 0 };
  const blowing = r >= Math.max(BLOW.min, floor * BLOW.x);
  if (!blowing) return { st: { n, floor, run: 0 }, out: 0 };
  const next = run + dt;
  const out = Math.floor(next / BLOW.step) - Math.floor(run / BLOW.step);
  return { st: { n, floor, run: next }, out };
}
