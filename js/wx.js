// ❄️🌧️ 날씨 이벤트 (v462 · 2026-12-19 아버님 「가끔 이벤트 — 이름은 날씨 따라 · 조건을 채울 때마다 퍼즐 한 조각 · 9개면 스킨 하나」
//   → 시안 HocZsgKc3aSio685sPzbqh → 「추천대로 해」 = 눈·비 둘 · 🔥 기준 하나마다 한 조각(하루 한 줄) · 다 모으면 색 다른 옷 한 벌 더(세 벌까지))
// 순수 규칙 — 화면·네트워크 없음 (날씨 받기·그리기는 wxview.js)
//
// 이벤트 날: ⚙에서 고른 도시(도시 가운데 자리 — 집 주소 아님)의 오늘 낮(7~21시) 날씨 예보가 눈이면 ❄️, 비가 5mm 이상이면 🌧️ (둘 다면 눈)
//   · 한 번 열리면 그날은 끝까지(profile.wx.days에 적는다) · 한 주(월~일)에 두 번까지 — 장마철에도 특별하게
// 조각: 그 날씨 날 그날의 🔥 기준(fire.js — 영어 20문장 · 수학 10문제 · 국어 글 한 편 · 논술 한 판)을 하나 채울 때마다 하나 · 하루 셋(퍼즐 한 줄)까지
//   ★ 조각 수는 저장하지 않는다 — 이벤트 날의 하루 기록으로 그때그때 센다(🔥와 같게 · 날씨를 받기 전에 한 공부도 친다)
// 옷: 아홉 조각마다 그 날씨 옷 한 벌(세 벌까지 · 색이 다르다) — 받은 벌 수만 profile.wx.sets에 적는다(줄지 않음 · 병합은 큰 쪽)
//   · 🎉 옷 받기 창을 본 벌 수는 profile.wx.seen(줄지 않음 · 병합은 큰 쪽) — sets보다 적으면 다음에 홈이 맨 위일 때 그 창을 띄운다
//     (받기와 창 보이기를 따로 적는다: 다른 창에 막힌 채 앱이 다시 시작돼도 축하 창을 잃지 않게 — Codex 302 P2)
//   · 입을 수 있나는 avatar.js canWear가 이 벌 수로 본다(가게에선 못 산다 · 가방 items에 넣지 않으니 옛 백업이 옷을 지울 일이 없다)
// 아이 화면에는 셈 글자를 쓰지 않는다(feedback-no-pressure-counts) — 퍼즐 그림만 드러난다 · 수는 ⚙ 줄과 📤 usage/weather.md에만
import { fireWhy } from './fire.js';

export const WX_KINDS = ['snow', 'rain'];
export const WX_KO = { snow: '눈 오는 날', rain: '비 오는 날' };
export const WX_EMOJI = { snow: '❄️', rain: '🌧️' };
/** 하루에 받는 조각 — 퍼즐 한 줄 */
export const DAY_MAX = 3;
/** 퍼즐 한 판 = 옷 한 벌 */
export const PIECES = 9;
/** 날씨마다 옷 벌 수 */
export const SETS = 3;
/** 한 주(월~일)에 열리는 이벤트 날 */
export const WEEK_MAX = 2;
/** 비 오는 날 — 낮 동안 비 양(mm) */
export const RAIN_MM = 5;
/** 낮 — 이 시각(포함) 사이의 예보만 본다 */
export const DAY_HOURS = [7, 21];
/** 이벤트가 안 열린 날 다시 보기 · 받기 실패 뒤 다시 보기 */
export const RECHECK_MS = 3 * 3600 * 1000;
export const RETRY_MS = 30 * 60 * 1000;
/** 눈 날씨 코드 (WMO — Open-Meteo) */
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);
/** 적어 두는 이벤트 날 수의 끝(약 30년 남짓) — 깨진 백업이 아주 크게 불지 않게 */
const DAYS_MAX = 1500;

/** ⚙ 도시 — 도시 가운데 자리(시청 둘레 · 소수 둘째 자리) · 공개 저장소엔 이 목록만, 고른 도시는 기기 설정에만 */
export const CITIES = [
  { id: 'seoul', ko: '서울', lat: 37.57, lon: 126.98 },
  { id: 'incheon', ko: '인천', lat: 37.46, lon: 126.71 },
  { id: 'suwon', ko: '수원', lat: 37.26, lon: 127.03 },
  { id: 'goyang', ko: '고양', lat: 37.66, lon: 126.83 },
  { id: 'yongin', ko: '용인', lat: 37.24, lon: 127.18 },
  { id: 'seongnam', ko: '성남', lat: 37.42, lon: 127.13 },
  { id: 'chuncheon', ko: '춘천', lat: 37.88, lon: 127.73 },
  { id: 'wonju', ko: '원주', lat: 37.34, lon: 127.92 },
  { id: 'gangneung', ko: '강릉', lat: 37.75, lon: 128.88 },
  { id: 'cheongju', ko: '청주', lat: 36.64, lon: 127.49 },
  { id: 'cheonan', ko: '천안', lat: 36.82, lon: 127.11 },
  { id: 'daejeon', ko: '대전', lat: 36.35, lon: 127.38 },
  { id: 'sejong', ko: '세종', lat: 36.48, lon: 127.29 },
  { id: 'jeonju', ko: '전주', lat: 35.82, lon: 127.15 },
  { id: 'gwangju', ko: '광주', lat: 35.16, lon: 126.85 },
  { id: 'mokpo', ko: '목포', lat: 34.81, lon: 126.39 },
  { id: 'yeosu', ko: '여수', lat: 34.76, lon: 127.66 },
  { id: 'daegu', ko: '대구', lat: 35.87, lon: 128.6 },
  { id: 'andong', ko: '안동', lat: 36.57, lon: 128.73 },
  { id: 'pohang', ko: '포항', lat: 36.02, lon: 129.34 },
  { id: 'ulsan', ko: '울산', lat: 35.54, lon: 129.31 },
  { id: 'busan', ko: '부산', lat: 35.18, lon: 129.08 },
  { id: 'changwon', ko: '창원', lat: 35.23, lon: 128.68 },
  { id: 'jeju', ko: '제주', lat: 33.5, lon: 126.53 },
];
const CITY_BY = Object.fromEntries(CITIES.map((c) => [c.id, c]));
/** 도시 (모르면 null) */
export function cityById(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(CITY_BY, id) ? CITY_BY[id] : null;
}
/** 날씨 서비스 주소 — 오늘 하루 시간별 날씨 코드·눈·비·소나기 (한국 시각) */
export function forecastUrl(city) {
  return `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&hourly=weather_code,snowfall,rain,showers&forecast_days=1&timezone=Asia%2FSeoul`;
}

const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const okDay = (s) => typeof s === 'string' && DAY_RE.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
const setN = (v) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(SETS, n)) : 0; };

/** 고쳐 읽기 (순수 · 새 객체) — { days: { 'YYYY-MM-DD': 'snow'|'rain' }, sets: { snow, rain }, seen: { snow, rain } } · seen은 sets를 넘지 않는다 */
export function wxOf(raw) {
  const r = isObj(raw) ? raw : {};
  const days = {};
  const src = isObj(r.days) ? r.days : {};
  for (const k of Object.keys(src).filter(okDay).sort().slice(-DAYS_MAX)) if (WX_KINDS.includes(src[k])) days[k] = src[k];
  const s = isObj(r.sets) ? r.sets : {};
  const v = isObj(r.seen) ? r.seen : {};
  const sets = Object.fromEntries(WX_KINDS.map((k) => [k, setN(s[k])]));
  return { days, sets, seen: Object.fromEntries(WX_KINDS.map((k) => [k, Math.min(sets[k], setN(v[k]))])) };
}
/** 복사 (프로필 읽기·쓰기) */
export function copyWx(raw) {
  return wxOf(raw);
}
/**
 * 백업 병합 — 이벤트 날은 합집합(같은 날 다른 날씨면 눈 — 차례가 정해져 있게) · 받은 옷 벌 수·창을 본 벌 수는 큰 쪽(옛 백업이 받은 옷을 되돌려 또 받거나 본 창을 또 띄우지 않게) ·
 * 둘 다 없으면 null(칸을 만들지 않는다)
 */
export function mergeWx(a, b) {
  if (!isObj(a) && !isObj(b)) return null;
  const x = wxOf(a);
  const y = wxOf(b);
  const days = { ...y.days };
  for (const [k, v] of Object.entries(x.days)) days[k] = days[k] && days[k] !== v ? WX_KINDS.find((w) => w === v || w === days[k]) : v;
  const sorted = Object.fromEntries(Object.keys(days).sort().slice(-DAYS_MAX).map((k) => [k, days[k]]));
  const sets = Object.fromEntries(WX_KINDS.map((k) => [k, Math.max(x.sets[k], y.sets[k])]));
  return { days: sorted, sets, seen: Object.fromEntries(WX_KINDS.map((k) => [k, Math.min(sets[k], Math.max(x.seen[k], y.seen[k]))])) };
}

/**
 * 오늘 낮 예보 → 'snow' | 'rain' | '' (순수) · 그날 낮 시각이 하나도 없으면 null(모름 — 다시 받는다)
 * json = Open-Meteo hourly { time: ['YYYY-MM-DDTHH:MM'…], weather_code, snowfall(cm), rain(mm), showers(mm) }
 */
export function kindOfHourly(json, day) {
  const h = isObj(json) && isObj(json.hourly) ? json.hourly : null;
  if (!h || !Array.isArray(h.time) || !okDay(day)) return null;
  const at = (arr, i) => (Array.isArray(arr) ? Number(arr[i]) || 0 : 0);
  let seen = 0;
  let snow = false;
  let rain = 0;
  for (let i = 0; i < h.time.length; i++) {
    const t = String(h.time[i] || '');
    if (t.slice(0, 10) !== day) continue;
    const hour = Number(t.slice(11, 13));
    if (!(hour >= DAY_HOURS[0] && hour <= DAY_HOURS[1])) continue;
    seen += 1;
    if (SNOW_CODES.has(at(h.weather_code, i)) || at(h.snowfall, i) > 0) snow = true;
    rain += Math.max(0, at(h.rain, i)) + Math.max(0, at(h.showers, i));
  }
  if (!seen) return null;
  if (snow) return 'snow';
  return rain >= RAIN_MM - 1e-9 ? 'rain' : '';
}

/** 그 주 월요일 ('YYYY-MM-DD') */
export function weekStart(day) {
  if (!okDay(day)) return '';
  const t = Date.parse(`${day}T00:00:00Z`);
  const dow = (new Date(t).getUTCDay() + 6) % 7; // 월 0 … 일 6
  return new Date(t - dow * 86400000).toISOString().slice(0, 10);
}
/** 같은 주에 이미 열린 이벤트 날 수 (그날은 빼고) */
export function weekCount(days, day) {
  const w = weekStart(day);
  return Object.keys(isObj(days) ? days : {}).filter((k) => k !== day && weekStart(k) === w).length;
}

/**
 * 오늘 이벤트 열기 (규칙 · xp.houseDo 안에서 — 두 창이 같은 날 두 번 세지 않게) — 이미 열렸으면 그 날씨 그대로 ·
 * why: 'bad' 모르는 값 · 'week' 이번 주 이미 두 번
 */
export function openDayRule(profile, day, kind) {
  if (!okDay(day) || !WX_KINDS.includes(kind)) return { ok: false, why: 'bad' };
  const cur = wxOf(profile && profile.wx);
  if (cur.days[day]) return { ok: true, kind: cur.days[day], already: true };
  if (weekCount(cur.days, day) >= WEEK_MAX) return { ok: false, why: 'week' };
  profile.wx = { ...cur, days: { ...cur.days, [day]: kind } };
  return { ok: true, kind, already: false };
}

/** 그날 받은 조각 (순수) — 그날 채운 🔥 기준 수 · 하루 셋까지 · enLive = 아직 저장 안 된 오늘 영어 문장 수 */
export function dayPieces(d, enLive = 0) {
  return Math.min(DAY_MAX, fireWhy(d, enLive).length);
}
/**
 * 날씨마다 모은 조각 (순수) — 이벤트 날의 하루 기록으로 센다 · 받은 옷 벌 수보다 적게 나오지 않게(하루 기록을 못 읽은 기기) · 끝은 세 벌어치
 * @param {object} wx wxOf · @param {Map|object} dailyBy 날 → 하루 기록 · today · enLive 오늘 영어 문장(플레이어가 들고 있는 수)
 */
export function totalsOf(wx, dailyBy, today = '', enLive = 0) {
  const w = wxOf(wx);
  const get = (k) => (dailyBy instanceof Map ? dailyBy.get(k) : isObj(dailyBy) ? dailyBy[k] : null);
  const out = Object.fromEntries(WX_KINDS.map((k) => [k, 0]));
  for (const [day, kind] of Object.entries(w.days)) out[kind] += dayPieces(get(day), day === today ? enLive : 0);
  for (const k of WX_KINDS) out[k] = Math.min(SETS * PIECES, Math.max(out[k], w.sets[k] * PIECES));
  return out;
}
/** 지금 맞추는 퍼즐 (순수) — set 몇 번째 옷 · got 이 퍼즐에 모은 조각 · all 세 벌 다 받음(마지막 그림이 다 드러난 채) */
export function puzzleOf(total) {
  const t = Math.max(0, Math.min(SETS * PIECES, Math.floor(Number(total) || 0)));
  if (t >= SETS * PIECES) return { set: SETS, got: PIECES, all: true };
  return { set: Math.floor(t / PIECES) + 1, got: t % PIECES, all: false };
}
/** 조각으로 받을 수 있는 옷 벌 수 */
export function earnedOf(total) {
  return Math.min(SETS, Math.floor(Math.max(0, Number(total) || 0) / PIECES));
}
/** 옷 받기 (규칙 · houseDo 안에서) — 받은 벌 수를 늘리기만 · from → to (같으면 새로 받은 것 없음) */
export function claimRule(profile, kind, earned) {
  if (!WX_KINDS.includes(kind)) return { ok: false, why: 'bad' };
  const cur = wxOf(profile && profile.wx);
  const from = cur.sets[kind];
  const to = Math.max(from, setN(earned));
  if (to > from) profile.wx = { ...cur, sets: { ...cur.sets, [kind]: to } };
  return { ok: true, kind, from, to };
}
/** 🎉 아직 안 띄운 옷 받기 창 (순수) — 받은 차례대로 [{ kind, set }] */
export function pendingOf(wx) {
  const w = wxOf(wx);
  const out = [];
  for (const kind of WX_KINDS) for (let set = w.seen[kind] + 1; set <= w.sets[kind]; set++) out.push({ kind, set });
  return out;
}
/** 🎉 옷 받기 창을 봤다 (규칙 · houseDo 안에서) — 본 벌 수를 늘리기만 · 받은 벌 수를 넘지 않는다 */
export function seenRule(profile, kind, set) {
  if (!WX_KINDS.includes(kind)) return { ok: false, why: 'bad' };
  const cur = wxOf(profile && profile.wx);
  const to = Math.min(cur.sets[kind], Math.max(cur.seen[kind], setN(set)));
  if (to > cur.seen[kind]) profile.wx = { ...cur, seen: { ...cur.seen, [kind]: to } };
  return { ok: true, kind, seen: to };
}

/** 받은 옷 벌 수 (avatar.js가 읽는다 — 그 날씨 옷 set번째를 입을 수 있나) */
export function wxSetOf(profile, kind) {
  const s = profile && isObj(profile.wx) && isObj(profile.wx.sets) ? profile.wx.sets : {};
  return setN(s[kind]);
}

/**
 * 📤 usage/weather.md (아버님만 보는 비공개 기록) — 날씨마다 모은 조각·받은 옷 · 이벤트 날마다 그날 조각과 채운 기준 · 도시는 적지 않는다
 * @param {object} wx profile.wx · @param {Array} days db.listDaily · today
 */
export function wxMd(wx, days, today) {
  const w = wxOf(wx);
  const by = new Map((Array.isArray(days) ? days : []).filter((d) => d && d.date).map((d) => [d.date, d]));
  const tot = totalsOf(w, by, '', 0);
  const KO = { en: '영어', math: '수학', kor: '국어', ns: '논술' };
  const lines = [`# 🌦️ 날씨 이벤트 (${today})`, '',
    `- 읽는 법: ⚙에서 고른 도시의 오늘 낮(7~21시) 예보가 눈이면 ❄️ 눈 오는 날, 비가 ${RAIN_MM}mm 이상이면 🌧️ 비 오는 날(둘 다면 눈) · 한 주(월~일) ${WEEK_MAX}번까지 · 조각 = 그날 🔥 기준(영어 20문장·수학 10문제·국어 글 한 편·논술 한 판) 하나마다 하나, 하루 ${DAY_MAX}개까지(퍼즐 한 줄) · ${PIECES}조각마다 그 날씨 옷 한 벌(${SETS}벌까지 · 색이 다름) · 진우 화면엔 수 없이 퍼즐 그림만`,
    ...WX_KINDS.map((k) => `- ${WX_EMOJI[k]} ${WX_KO[k]}: 이벤트 날 ${Object.values(w.days).filter((v) => v === k).length}일 · 모은 조각 ${tot[k]} · 받은 옷 ${w.sets[k]}벌`),
    '', '## 이벤트 날 (최근 40)'];
  const list = Object.keys(w.days).sort().reverse().slice(0, 40);
  if (!list.length) lines.push('- (아직 없음)');
  for (const day of list) {
    const why = fireWhy(by.get(day), 0);
    lines.push(`- ${day} ${WX_EMOJI[w.days[day]]} — 조각 ${Math.min(DAY_MAX, why.length)}${why.length ? ` (${why.map((x) => KO[x] || x).join('·')})` : ''}`);
  }
  return `${lines.join('\n')}\n`;
}
