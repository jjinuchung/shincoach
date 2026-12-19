// ❄️🌧️ 날씨 이벤트 화면 (v462 · 아버님 「추천대로 해」 — 시안 HocZsgKc3aSio685sPzbqh)
// 홈 맨 위 띠(이벤트 날에만) → 퍼즐 창 · 아홉 조각마다 옷 받기 창 · 오늘 날씨 받기(Open-Meteo — 열쇠 없음 · ⚙ 도시 가운데 자리만)
// 규칙은 wx.js(순수) · 저장은 xp.houseDo(한 트랜잭션 — 두 창이 같은 날을 두 번 열거나 같은 옷을 두 번 받지 않게) · 창은 열 때 만들고 닫으면 지운다(2 GB 태블릿)
// 아이 화면엔 셈 글자 없음 — 「몇 조각 남음」 대신 퍼즐 덮개가 걷힌다 · 수는 ⚙ 줄(부모)과 📤 usage/weather.md에만
import { WX_KINDS, WX_KO, WX_EMOJI, DAY_MAX, PIECES, RECHECK_MS, RETRY_MS, cityById, forecastUrl, kindOfHourly, wxOf, openDayRule, totalsOf, puzzleOf, earnedOf, claimRule, pendingOf, seenRule, dayPieces, piecesOf } from './wx.js';
import { fireWhy, FIRE_ROWS } from './fire.js';
import { avatarSvg } from './avatarart.js';
import { avatarOf, wearById, wxOutfit, wxOutfitId, outfitRule } from './avatar.js';
import { getDaily, getProfile } from './db.js';
import { getProfileSnapshot, onProfileReload, profileLoading, profileReady, houseDo } from './xp.js';
import { todayKey, todayDoneKeys } from './track.js';
import { sfx } from './sfx.js';

const KEY_CHECK = 'shincoach.wxCheck'; // 이 기기의 오늘 날씨 받은 기록 { day, city, at, ok, kind, why }
const KEY_SHOWN = 'shincoach.wxShown'; // 이 기기 띠에 그려 보인 조각 { snow, rain } — 새로 온 조각만 반짝이게
const KEY_SETTINGS = 'shincoach.settings';
/** 조각을 주는 공부 — 🔥 기준 이름표 그대로(fire.js FIRE_ROWS) */
export const WX_CHIPS = FIRE_ROWS.map(([k, ko]) => ({ k, ko }));
const VERB = { snow: '눈이 와요', rain: '비가 와요' };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const readJSON = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : null; } catch { return null; } };
const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 못 해도 화면은 그대로 */ } };
const enLive = () => { try { return todayDoneKeys().length; } catch { return 0; } };
/** ⚙ 고른 도시 id (기기별 설정 — player.js와 같은 저장소) */
export function settingsCity() {
  const s = readJSON(KEY_SETTINGS);
  return s && typeof s.wxCity === 'string' ? s.wxCity : '';
}

// ───────────────────── 그림 (순수 — HTML 글자) ─────────────────────

/** 그 날씨 set번째 옷을 입은 모습 — 진우가 만든 얼굴·머리 그대로(만들기 전이면 처음 모습) · 바지·가방·망토는 그대로 */
export function wxLook(kind, set, baseLook) {
  const o = wxOutfit(kind, set);
  const look = { ...(baseLook || {}) }; // 빈 칸은 avatarSvg(lookOf)가 처음 모습으로
  if (o) for (const [slot, id] of Object.entries(o.wear)) look[slot] = id;
  return look;
}
/** 그 벌 옷 이름 줄 */
export function setNames(kind, set) {
  const o = wxOutfit(kind, set);
  return o ? Object.values(o.wear).filter(Boolean).map((id) => wearById(id).ko).join(' · ') : '';
}
const dots = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('');
/** 퍼즐 그림 — 300×300 장면 안에 그 날씨 옷을 입은 진우 */
export function sceneSvg(kind, set, look, uid) {
  const me = avatarSvg(wxLook(kind, set, look), { uid: `${uid}${kind}${set}`, shadow: false }).replace('<svg', '<svg x="88" y="58" width="158" height="196"');
  if (kind === 'rain') {
    const drops = Array.from({ length: 34 }, (_, i) => `<path d="M${(i * 83) % 300} ${(i * 47) % 210} l-5 13" stroke="#e8f1fa" stroke-width="2" stroke-linecap="round" opacity="0.75"/>`).join('');
    return `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${uid}rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7593ad"/><stop offset="1" stop-color="#c6d6e3"/></linearGradient></defs>`
      + `<rect width="300" height="300" fill="url(#${uid}rs)"/>`
      + '<g fill="#5d7a93"><ellipse cx="60" cy="30" rx="70" ry="30"/><ellipse cx="150" cy="18" rx="80" ry="30"/><ellipse cx="255" cy="34" rx="75" ry="32"/></g>'
      + '<path d="M0 206 Q80 186 150 200 Q230 186 300 202 V300 H0 Z" fill="#6f9a6a"/><path d="M0 238 Q100 226 170 236 Q240 228 300 236 V300 H0 Z" fill="#5c8857"/>'
      + '<ellipse cx="170" cy="262" rx="96" ry="18" fill="#8fb0cc" stroke="#c9dceb" stroke-width="2"/>'
      + '<ellipse cx="120" cy="262" rx="18" ry="4" fill="none" stroke="#e8f1fa" stroke-width="1.6"/><ellipse cx="226" cy="266" rx="14" ry="3.4" fill="none" stroke="#e8f1fa" stroke-width="1.6"/>'
      + '<g transform="translate(40 232)"><ellipse cx="0" cy="12" rx="22" ry="13" fill="#4caf50" stroke="#2e6b31" stroke-width="2"/><circle cx="-9" cy="-1" r="7" fill="#4caf50" stroke="#2e6b31" stroke-width="2"/><circle cx="9" cy="-1" r="7" fill="#4caf50" stroke="#2e6b31" stroke-width="2"/><circle cx="-9" cy="-1" r="3.4" fill="#fff"/><circle cx="9" cy="-1" r="3.4" fill="#fff"/><circle cx="-8.4" cy="-0.6" r="1.8" fill="#1b2a1b"/><circle cx="9.6" cy="-0.6" r="1.8" fill="#1b2a1b"/><path d="M-8 12 Q0 17 8 12" fill="none" stroke="#2e6b31" stroke-width="2" stroke-linecap="round"/></g>'
      + drops + me + '</svg>';
  }
  return `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${uid}ss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc4ee"/><stop offset="1" stop-color="#dcefff"/></linearGradient></defs>`
    + `<rect width="300" height="300" fill="url(#${uid}ss)"/>`
    + '<path d="M0 190 Q70 150 150 182 Q230 150 300 176 V300 H0 Z" fill="#eef6ff"/><path d="M0 232 Q90 206 170 226 Q240 212 300 224 V300 H0 Z" fill="#ffffff"/>'
    + '<path d="M0 232 Q90 206 170 226 Q240 212 300 224 V236 Q240 224 170 238 Q90 218 0 244 Z" fill="#cfe2f6"/>'
    + '<g transform="translate(48 168)"><circle cx="0" cy="40" r="24" fill="#fff" stroke="#bcd3ea" stroke-width="2"/><circle cx="0" cy="8" r="16" fill="#fff" stroke="#bcd3ea" stroke-width="2"/><circle cx="-5" cy="5" r="2" fill="#2a1a14"/><circle cx="5" cy="5" r="2" fill="#2a1a14"/><path d="M0 10 l9 3 l-9 2 Z" fill="#f08a3c"/><path d="M-14 20 Q0 26 14 20 L14 25 Q0 31 -14 25 Z" fill="#e8604c"/></g>'
    + dots([[30, 40, 3], [70, 90, 2], [120, 30, 2.5], [250, 50, 3], [270, 120, 2], [40, 160, 2.5], [210, 20, 2], [160, 80, 1.8], [20, 230, 2], [280, 200, 2.6]])
    + me + '</svg>';
}
/** 퍼즐 그림 주소 — 장면(진우 그림 포함 약 24 KB · 요소 260개)을 <img> 한 장으로 · (날씨·벌·모습)마다 최근 여덟을 담아 둔다(홈에 올 때마다 다시 만들지 않게) */
const sceneCache = new Map();
function sceneSrc(kind, set, look) {
  const key = JSON.stringify([kind, set, look || null]);
  let src = sceneCache.get(key);
  if (!src) {
    src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sceneSvg(kind, set, look, 'wx'))}`;
    sceneCache.set(key, src);
    if (sceneCache.size > 8) sceneCache.delete(sceneCache.keys().next().value);
  }
  return src;
}
/** 퍼즐 판 — got = 이 퍼즐에 모은 조각(앞에서부터 한 줄씩) · fresh = 방금 온 조각 자리 · 셈 글자 없음 */
export function puzzleHtml(kind, set, got, look, { fresh = [], mini = false } = {}) {
  const tiles = Array.from({ length: PIECES }, (_, i) => `<span class="wx-tile${i < got ? ' is-got' : ''}${fresh.includes(i) ? ' is-new' : ''}"></span>`).join('');
  return `<div class="wx-pz wx-${kind}${mini ? ' is-mini' : ''}"><div class="wx-pz-pic"><img src="${sceneSrc(kind, set, look)}" alt="" draggable="false"></div><div class="wx-pz-tiles" aria-hidden="true">${tiles}</div></div>`;
}
/** 띠 아래 말 (순수) */
export function bandSub(kind, cityKo, { fresh = false, all = false, dayFull = false } = {}) {
  if (all) return `오늘 ${cityKo}에 ${VERB[kind]} — 옷을 다 모았어요! 👕 옷장에서 골라 입어요`;
  if (fresh) return '🧩 퍼즐 조각이 왔어요! 눌러서 맞춰 봐요';
  if (dayFull) return `오늘 한 줄 다 채웠어요! 다음 ${WX_KO[kind]}에 또 만나요`;
  return `오늘 ${cityKo}에 ${VERB[kind]} — 공부하면 퍼즐 조각이 와요`;
}
/** 🏠 홈 띠 (이벤트 날에만) */
export function bandHtml(kind, cityKo, total, look, opts = {}) {
  const pz = puzzleOf(total);
  return `<button type="button" class="lk-home wx-home wx-${kind}" aria-label="신코치의 ${WX_KO[kind]} — 퍼즐 보기">`
    + `<span class="lk-home-art wx-home-art">${puzzleHtml(kind, pz.set, pz.got, look, { fresh: opts.fresh || [], mini: true })}</span>`
    + `<span class="lk-home-body"><b class="lk-home-title">${WX_EMOJI[kind]} 신코치의 ${WX_KO[kind]}</b><span class="lk-home-sub">${esc(bandSub(kind, cityKo, { fresh: !!(opts.fresh && opts.fresh.length), all: pz.all, dayFull: !!opts.dayFull }))}</span></span></button>`;
}
/** 🧩 퍼즐 창 안 (순수) — why = 오늘 채운 🔥 기준 · fresh = 방금 온 조각 자리 */
export function windowHtml(kind, cityKo, total, why, look, { fresh = [] } = {}) {
  const pz = puzzleOf(total);
  const todayGot = piecesOf(why);
  const chips = WX_CHIPS.map((c) => {
    const done = why.includes(c.k);
    return `<li class="wx-chip${done ? ' is-done' : ''}"><span>${c.ko}</span><i aria-hidden="true">${done ? '🧩' : ''}</i></li>`;
  }).join('');
  const note = pz.all ? `이 날씨 옷을 다 모았어요! 👕 옷장에서 골라 입어요 ${WX_EMOJI[kind]}`
    : todayGot >= DAY_MAX ? `오늘 한 줄 다 채웠어요! 다음 ${WX_KO[kind]}에 또 만나요 ${WX_EMOJI[kind]}`
      : `${WX_KO[kind]}마다 퍼즐을 한 줄까지 채울 수 있어요`;
  const side = pz.all ? `<div class="wx-side"><p class="wx-note">${note}</p></div>`
    : `<div class="wx-side"><b class="wx-side-t">🧩 오늘 퍼즐 조각을 주는 공부</b><ul class="wx-chips">${chips}</ul><p class="wx-note">${note}</p><p class="wx-prize">👕 다 맞추면 그림 속 옷을 받아요</p></div>`;
  return `<div class="wx-win wx-${kind}">`
    + `<div class="wx-win-head"><b>${WX_EMOJI[kind]} 신코치의 ${WX_KO[kind]}</b><span>오늘 ${esc(cityKo)}에 ${VERB[kind]}</span><button type="button" class="wx-x" aria-label="닫기">✕</button></div>`
    + `<div class="wx-win-body">${puzzleHtml(kind, pz.set, pz.got, look, { fresh })}${side}</div></div>`;
}
/** 🎉 옷 받기 창 안 (순수) */
export function rewardHtml(kind, set, look) {
  const me = avatarSvg(wxLook(kind, set, look), { uid: `wxr${kind}${set}` });
  return `<div class="wx-win wx-${kind} wx-reward">`
    + `<b class="wx-reward-t">🎉 ${WX_KO[kind]} 옷을 받았어요!</b><div class="wx-reward-me">${me}</div>`
    + `<p class="wx-reward-names">${esc(setNames(kind, set))}</p><p class="wx-reward-small">👕 옷장 「한 번에 입기」에도 들어가요</p>`
    + '<p class="wx-reward-msg" hidden></p>'
    + '<div class="wx-btns"><button type="button" class="wx-btn is-main" data-act="wear">지금 입기</button><button type="button" class="wx-btn" data-act="later">나중에</button></div></div>';
}

// ───────────────────── 오늘 날씨 받기 ─────────────────────

let inflight = null; // { key: '도시|날', p } — 같은 도시·같은 날 받기만 함께 기다린다 (Codex 302 P2)
async function fetchKind(city, day) {
  const ac = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ac ? setTimeout(() => ac.abort(), 8000) : 0;
  try {
    const r = await fetch(forecastUrl(city), { cache: 'no-store', ...(ac ? { signal: ac.signal } : {}) });
    if (!r.ok) return null;
    return kindOfHourly(await r.json(), day);
  } catch {
    return null;
  } finally {
    if (t) clearTimeout(t);
  }
}
/**
 * 오늘 이벤트 날씨 — 'snow' | 'rain' | '' · 도시를 안 골랐으면 '' · 한 번 열린 날은 그대로 ·
 * 안 열린 날은 3시간마다(받기 실패면 30분 뒤) 다시 본다 · 같은 도시·같은 날을 두 번 부르면 한 번만 받는다 ·
 * 받는 사이 도시가 바뀌었거나 자정이 넘었으면 그 답은 버린다(다른 도시 날씨·어제 날씨로 오늘을 열지 않게 — Codex 302 P2)
 */
export async function todayKind() {
  const day = todayKey();
  const city = cityById(settingsCity());
  if (!city) return '';
  const cur = wxOf(getProfileSnapshot().wx);
  if (cur.days[day]) return cur.days[day];
  const c = readJSON(KEY_CHECK);
  const now = Date.now();
  const at = Number(c && c.at) || 0;
  if (c && c.day === day && c.city === city.id && now >= at && now - at < (c.ok ? RECHECK_MS : RETRY_MS)) return '';
  const key = `${city.id}|${day}`;
  if (inflight && inflight.key === key) return inflight.p;
  const same = () => settingsCity() === city.id && todayKey() === day; // 받는 사이 도시를 바꾸거나 자정이 넘지 않았나
  const p = (async () => {
    const kind = await fetchKind(city, day);
    if (!same()) return ''; // 그 사이 바뀜 — 적지도 열지도 않는다
    const rec = { day, city: city.id, at: Date.now(), ok: kind !== null, kind: kind || '', why: '' };
    let out = '';
    if (kind) {
      // 트랜잭션은 앞선 저장을 기다렸다가 돈다 — 그 안에서도 다시 본다(그사이 도시를 바꾸거나 자정이 넘으면 열지 않게 — Codex 303 P2)
      const r = await houseDo((p) => (same() ? openDayRule(p, day, kind) : { ok: false, why: 'stale' }));
      if (r && r.why === 'stale') return '';
      if (r && r.ok) out = r.kind;
      else { rec.why = (r && r.why) || 'save'; if (rec.why !== 'week') rec.ok = false; }
    }
    if (!same()) return out; // 옛 받기가 새 도시·새 날의 받은 기록을 덮지 않게
    writeJSON(KEY_CHECK, rec);
    return out;
  })().finally(() => { if (inflight && inflight.p === p) inflight = null; });
  inflight = { key, p };
  return p;
}

// ───────────────────── 조각 셈 ─────────────────────

/** 지난 이벤트 날의 조각(그날이 지나면 바뀌지 않는다) — 프로필을 다시 읽으면 비운다 */
const pastPieces = new Map();
async function totalsNow(wx, day) {
  const by = new Map();
  const want = Object.keys(wx.days);
  await Promise.all(want.map(async (d) => {
    if (d !== day && pastPieces.has(d)) { by.set(d, pastPieces.get(d)); return; }
    let rec = null;
    try { rec = await getDaily(d); } catch { rec = null; }
    by.set(d, rec);
    if (d < day) pastPieces.set(d, rec);
  }));
  return { tot: totalsOf(wx, by, day, enLive()), todayRec: by.get(day) || null };
}

// ───────────────────── 홈 띠 · 창 ─────────────────────

let box = null;
let gen = 0;
let dlg = null;
let retryT = 0;
let showing = false; // 🎉 옷 받기 창을 띄우는 중(잠금을 잡고 저장된 프로필을 읽는 사이도)
/** 🎉 이 창에서 닫은 벌 — 날씨마다 몇 번째까지 · 「본 것」 저장이 실패해도 이번엔 다시 안 띄우고, 저장은 30초마다 다시 (Codex 303 P2) ·
 *  다시 열면 비므로 저장 못 한 벌은 다시 뜬다 · 다른 창이 이미 본 것으로 적은 것도 여기로 옮긴다 */
const acked = {};
let ackT = 0;
const S = { kind: '', tot: null, fresh: [] };

/**
 * 홈이 맨 위에 보이나 — 홈 화면이고, 화면 가운데를 덮은 창(대화상자·🏡 집·🏝️ 섬 같은 겹친 창)이 없을 때만 ·
 * 옷 받기 창이 공부 화면이나 다른 창 위에 뜨지 않게(백업을 받아 프로필을 다시 읽는 때 등)
 */
function homeFree() {
  if (typeof document === 'undefined' || document.hidden) return false; // 내려간 창(다른 앱·다른 탭)은 띄우지 않는다 (Codex 304 P2)
  const v = document.getElementById('view-home');
  if (!v || v.hidden || document.querySelector('dialog[open]')) return false;
  const e = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  return !!e && v.contains(e);
}
const meLook = () => {
  const a = avatarOf(getProfileSnapshot());
  return a.made ? a.look : null;
};
/** <html data-wx> — 계절 꾸미기(season.js)의 떨어지는 것이 그날 날씨를 따른다(CSS) */
function setRootWx(kind) {
  const el = typeof document !== 'undefined' ? document.documentElement : null;
  if (!el) return;
  if (kind) el.dataset.wx = kind; else delete el.dataset.wx;
}

/** 🏠 홈 띠 붙이기 (home.renderHome이 부른다) — 날씨 받기 · 조각 셈 · 새 옷 받기 · 띠 그리기 */
export async function mountWx(b) {
  box = b || box;
  if (!box) return;
  const my = ++gen;
  if (profileLoading()) {
    box.hidden = true;
    try { await profileReady(); } catch { return; }
    if (my !== gen) return;
  }
  try { await todayKind(); } catch { /* 못 받아도 아래는 저장된 것으로 */ }
  if (my !== gen) return;
  // 띠는 저장된 오늘 이벤트로만 — 받기 결과가 아니라(자정을 넘긴 받기·바뀐 도시의 받기가 오늘 띠를 그리지 않게)
  const day = todayKey();
  const wx = wxOf(getProfileSnapshot().wx);
  const kind = cityById(settingsCity()) ? (wx.days[day] || '') : '';
  if (!Object.keys(wx.days).length) { setRootWx(''); box.hidden = true; box.replaceChildren(); showReward(); return; }
  const { tot, todayRec } = await totalsNow(wx, day);
  if (my !== gen) return;
  // 👕 아홉 조각마다 옷 — 받은 벌 수를 늘리는 것은 한 트랜잭션 · 🎉 창은 본 벌 수(seen)가 따라올 때까지 띄운다(showReward)
  for (const k of WX_KINDS) {
    const e = earnedOf(tot[k]);
    if (e > wx.sets[k]) await houseDo((p) => claimRule(p, k, e));
  }
  if (my !== gen) return;
  setRootWx(kind);
  paintBand(kind, tot, todayRec);
  showReward();
}

function paintBand(kind, tot, todayRec) {
  const city = cityById(settingsCity());
  if (!kind || !city) { box.hidden = true; box.replaceChildren(); S.kind = ''; return; }
  const total = tot[kind];
  const pz = puzzleOf(total);
  // 새로 온 조각 — 이 기기 띠에 마지막으로 그린 뒤 늘어난 만큼(이 퍼즐 안 자리만) · 처음 보는 기기는 반짝임 없이
  const shown = readJSON(KEY_SHOWN) || {};
  const prev = Number(shown[kind]);
  const base = (pz.set - 1) * PIECES;
  const fresh = [];
  if (Number.isFinite(prev) && !pz.all) for (let g = Math.max(prev, base); g < total; g++) fresh.push(g - base);
  if (prev !== total) writeJSON(KEY_SHOWN, { ...shown, [kind]: total });
  S.kind = kind; S.tot = tot;
  if (fresh.length) S.fresh = fresh; // 창을 열 때도 한 번 더 반짝이게
  const look = meLook();
  const dayFull = dayPieces(todayRec, enLive()) >= DAY_MAX;
  // 지난번과 같으면 그대로 둔다 — 홈에 올 때마다 띠를 다시 만들지 않게
  const key = JSON.stringify([kind, city.id, total, fresh, dayFull, look]);
  if (box.dataset.k !== key || !box.firstElementChild) {
    box.dataset.k = key;
    box.innerHTML = bandHtml(kind, city.ko, total, look, { fresh, dayFull });
    box.firstElementChild.addEventListener('click', () => { openWin().catch(() => {}); });
  }
  box.hidden = false;
  if (fresh.length) { try { sfx.twinkle(); } catch { /* 소리 없이 */ } }
}

function closeDlg() {
  if (dlg) { try { dlg.close(); } catch { /* 이미 닫힘 */ } }
}
function makeDlg(cls, html, label) {
  closeDlg();
  const d = document.createElement('dialog');
  d.className = `dialog wx-dlg${cls ? ` ${cls}` : ''}`;
  d.id = 'dlg-wx';
  d.setAttribute('aria-label', label);
  d.innerHTML = html;
  d.addEventListener('close', () => {
    d.remove();
    if (dlg === d) dlg = null;
    if (!d.classList.contains('is-reward')) setTimeout(showReward, 300); // 퍼즐 창을 닫으면 기다리던 옷 받기 창 (옷 받기 창은 본 것을 적은 뒤에 스스로)
  });
  document.body.appendChild(d);
  dlg = d;
  d.showModal();
  return d;
}

/** 🧩 퍼즐 창 — 오늘 기록을 다시 읽어 칩을 채운다 */
async function openWin() {
  const kind = S.kind;
  const city = cityById(settingsCity());
  if (!kind || !city) return;
  let rec = null;
  try { rec = await getDaily(todayKey()); } catch { rec = null; }
  const why = fireWhy(rec, enLive());
  const d = makeDlg('', windowHtml(kind, city.ko, S.tot ? S.tot[kind] : 0, why, meLook(), { fresh: S.fresh }), `신코치의 ${WX_KO[kind]} 퍼즐`);
  S.fresh = [];
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.wx-x')) d.close(); });
}

/** 아직 안 띄운 벌 — 저장된 본 벌 수와 이 창에서 닫은 벌을 함께 본다 */
const pendingNow = (wx) => pendingOf(wx).filter((r) => r.set > (acked[r.kind] || 0));
/** 이 창에서 닫은 벌을 「본 것」으로 저장 — 실패하면 30초 뒤 다시 */
function flushAcks() {
  if (ackT) { clearTimeout(ackT); ackT = 0; }
  const cur = wxOf(getProfileSnapshot().wx);
  const todo = WX_KINDS.filter((k) => (acked[k] || 0) > cur.seen[k]);
  if (!todo.length) return Promise.resolve(true);
  return Promise.all(todo.map((k) => houseDo((p) => seenRule(p, k, acked[k])).catch(() => null))).then((rs) => {
    const ok = rs.every((r) => r && r.ok);
    if (!ok) { if (ackT) clearTimeout(ackT); ackT = setTimeout(() => { flushAcks().catch(() => {}); }, 30000); } // 겹친 저장이 둘 다 실패해도 타이머는 하나 (Codex 304 P3)
    return ok;
  });
}

/**
 * 🎉 옷 받기 창 — 아직 안 본 벌(profile.wx.seen < sets)을 받은 차례대로 하나씩 · 닫으면(지금 입기·나중에·뒤로) 본 것으로 적는다 ·
 * 다른 창이 홈을 덮고 있으면 홈에 있는 동안 3초마다 다시 본다(그 창을 닫은 뒤에 뜨게 — Codex 302 P2) · 다른 화면이면 다음 홈 그리기 때 ·
 * 한 기기의 두 창(홈 화면 앱·Chrome 탭)은 Web Locks로 한 번에 하나만 — 잠금을 잡은 뒤 저장된 프로필로 다시 보고, 닫고 적을 때까지 쥔다 (Codex 303 P2)
 */
function showReward() {
  if (retryT) { clearTimeout(retryT); retryT = 0; }
  if (typeof document === 'undefined' || profileLoading()) return;
  if (!pendingNow(getProfileSnapshot().wx)[0] || dlg || showing) return;
  if (!homeFree()) {
    const v = document.getElementById('view-home');
    if (v && !v.hidden && !document.hidden) retryT = setTimeout(showReward, 3000); // 내려간 동안은 쉬고 다시 보일 때(visibilitychange)
    return;
  }
  showing = true;
  const run = async () => {
    let saved = null;
    try { saved = await getProfile(); } catch { saved = null; }
    const wx = wxOf((saved || getProfileSnapshot()).wx);
    for (const k of WX_KINDS) acked[k] = Math.max(acked[k] || 0, wx.seen[k]); // 다른 창이 이미 본 것
    const r = pendingNow(wx)[0];
    if (!r || dlg || !homeFree()) return;
    await present(r);
  };
  const locks = typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function' ? navigator.locks : null;
  const job = locks ? locks.request('shincoach.wxReward', { ifAvailable: true }, (lock) => (lock ? run() : 'busy')) : run();
  Promise.resolve(job).then((res) => {
    showing = false;
    if (res === 'busy') retryT = setTimeout(showReward, 3000); // 다른 창이 띄우는 중 — 그 창이 적은 뒤에 다시 본다
    else setTimeout(showReward, 300);
  }, () => { showing = false; });
}

/** 옷 받기 창 하나 — 닫히고 「본 것」 적기를 해 본 뒤에 풀린다 */
function present(r) {
  return new Promise((resolve) => {
    const d = makeDlg('is-reward', rewardHtml(r.kind, r.set, meLook()), `${WX_KO[r.kind]} 옷 받기`);
    try { sfx.levelUp(); } catch { /* 소리 없이 */ }
    const msg = d.querySelector('.wx-reward-msg');
    // 띄운 채 창이 내려가면 본 것으로 적지 않고 닫아 잠금을 푼다 — 다른 창이 막히지 않게 · 다시 보이면 다시 뜬다 (Codex 304 P2)
    let away = false;
    let worn = false; // 「지금 입기」가 된 뒤엔 내려가도 본 것(0.9초 뒤 저절로 닫히며 적는다)
    const onHide = () => { if (document.hidden && d.open && !worn) { away = true; d.close(); } };
    document.addEventListener('visibilitychange', onHide);
    d.addEventListener('close', () => {
      document.removeEventListener('visibilitychange', onHide);
      if (away) { resolve(); return; }
      acked[r.kind] = Math.max(acked[r.kind] || 0, r.set);
      flushAcks().then(() => resolve(), () => resolve());
    });
    d.addEventListener('click', async (e) => {
      const b = e.target.closest('button[data-act]');
      if (!b) return;
      if (b.dataset.act !== 'wear') { d.close(); return; } // 나중에 · 닫기
      b.disabled = true;
      const res = await houseDo((p) => outfitRule(p, wxOutfitId(r.kind, r.set), Date.now()));
      if (res && res.ok) {
        worn = true;
        msg.textContent = '👕 입었어요!';
        msg.hidden = false;
        setTimeout(() => d.close(), 900);
        return;
      }
      msg.textContent = res && res.why === 'made' ? '🧑 캐릭터를 만들면 옷장에서 입을 수 있어요' : '지금은 못 입었어요 — 👕 옷장에서 입어 봐요';
      msg.hidden = false;
      const btns = d.querySelector('.wx-btns');
      btns.innerHTML = '<button type="button" class="wx-btn is-main" data-act="close">닫기</button>';
    });
  });
}

// 창이 다시 보이면 기다리던 옷 받기 창 (내려가 있는 동안 닫았거나 못 띄운 것)
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden && box) setTimeout(showReward, 500); });

onProfileReload(() => {
  pastPieces.clear();
  if (box && !dlg && homeFree()) mountWx(box).catch(() => {}); // 홈이 맨 위일 때만 — 다른 화면에선 다음 홈 그리기 때
});

// ───────────────────── ⚙ 부모 설정 ─────────────────────

const hm = (ms) => { const t = new Date(Number(ms) || 0); return `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`; };
/** ⚙ 칸 아래 한 줄 (부모만 봄) — 오늘 받은 날씨 · 날씨마다 모은 조각·받은 옷 */
export async function wxParentLine() {
  const city = cityById(settingsCity());
  if (!city) return '도시를 고르면 켜져요 — 고르기 전엔 이벤트가 없어요';
  if (profileLoading()) { try { await profileReady(); } catch { return ''; } }
  const day = todayKey();
  const wx = wxOf(getProfileSnapshot().wx);
  const { tot } = await totalsNow(wx, day);
  const c = readJSON(KEY_CHECK);
  let now = '오늘 날씨는 홈 화면에서 받아요';
  if (wx.days[day]) now = `오늘 ${WX_EMOJI[wx.days[day]]} ${WX_KO[wx.days[day]]} 열림`;
  else if (c && c.day === day && c.city === city.id) {
    if (c.why === 'week') now = `오늘 ${WX_KO[c.kind] || '이벤트'} 예보지만 이번 주 두 번을 채워 쉬어요`;
    else if (c.ok) now = `오늘은 이벤트 없음 (${hm(c.at)}에 받음 · 3시간마다 다시 봐요)`;
    else now = `날씨를 아직 못 받았어요 (${hm(c.at)} · 인터넷을 확인해 주세요)`;
  }
  return `${now} · 모은 조각 ${WX_KINDS.map((k) => `${WX_EMOJI[k]} ${tot[k]}`).join(' · ')} · 받은 옷 ${WX_KINDS.map((k) => `${WX_EMOJI[k]} ${wx.sets[k]}벌`).join(' · ')}`;
}
/** ⚙ 저장 뒤 — 도시가 바뀌었으면 오늘 받은 기록을 지우고 띠를 다시 */
export function wxSettingsSaved() {
  const c = readJSON(KEY_CHECK);
  if (c && c.city !== settingsCity()) { try { localStorage.removeItem(KEY_CHECK); } catch { /* 없음 */ } }
  if (box) mountWx(box).catch(() => {});
}
