// 🔥 연속 학습 화면 (v455 · 2026-12-16 아버님 「과목 기준을 매일 채우면 화면 위에 🔥와 연속 날 수」 → 「추천대로」)
// 규칙은 fire.js(순수) · 선물 저장은 xp.fireGift(한 트랜잭션)
// 칩: [data-fire] 자리 모두 — 홈 제목 옆 · 수학·국어·논술·영어 화면 위 줄 · 「🔥 12」(오늘 아직이면 회색, 켜지면 주황 · 0일이면 숫자 없이 🔥만)
//   누르면 설명 창 — 기준 넷 · 🛡️ 불씨 지킴이 · 🎁 선물 · 남은 수·끊김·빠진 날 말은 쓰지 않는다
// 축하: 그날 켜진 것을 처음 보면 「🔥 13!」 — 하루 한 번(daily.fireLit 선점 · 두 창이어도 한 번) · 🎂 생일 파티·🎁 선물 창이 열려 있으면 다음 기회에
// 🎁 30일·60일 선물: 홈 맨 위 칩 → 고르기 창(생일에 고르지 않은 둘 · 60일은 남은 하나) — 창은 열 때 만들고 닫으면 지운다(v451)
// 지난 날(공부한 날 모음)은 하루에 한 번·프로필을 다시 읽을 때만 listDaily로 읽고, 그 밖엔 오늘 기록만 다시 읽는다(2 GB 태블릿)
import { SHIELD_EVERY, SHIELD_MAX, FIRE_GIFT_DAYS, fireOkDays, fireWalk, fireWhy, fireGiftNow, fireGiftLeft, giftEntry, bdayFireDays, FIRE_ROWS } from './fire.js';
import { dayNumOf } from './bday.js';
import { listDaily, getDaily, claimDailyCount } from './db.js';
import { getProfileSnapshot, onProfileReload, profileLoading, profileReady, fireGift } from './xp.js';
import { todayKey, todayDoneKeys } from './track.js';
import { ROSTER, characterUrl, artUrl, ensureArt } from './pokemon.js';
import { MON_TYPES } from './montypes.js';
import { TYPE_KO } from './journey.js';
import { sfx } from './sfx.js';

/** 지금 🔥 — fire.fireWalk 결과 + 오늘 채운 기준 */
const F = {
  ready: false, day: '', okBase: null, ok: null, rec: null, giftE: null, seq: 0,
  days: 0, base: 0, lit: false, shields: 0, best: 0, bestSince: 0, gotShield: false, why: [],
  celebDay: '', celebrating: false,
};
const subs = new Set();
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const koOf = (id) => (ROSTER.find((r) => r.id === Number(id)) || {}).ko || '';
const enLive = () => { try { return todayDoneKeys().length; } catch { return 0; } };

/** 지금 🔥 (다른 화면이 읽는다 — 영어 목표 칩·국어 끝 줄) · ready가 아니면 아직 못 셈 */
export function fireNow() {
  return { ready: F.ready, day: F.day, days: F.days, base: F.base, lit: F.lit, shields: F.shields, why: [...F.why] };
}
/** 🔥가 바뀌면 부른다 (영어 목표 칩) · 끊기 함수를 돌려준다 */
export function onFire(fn) {
  if (typeof fn === 'function') subs.add(fn);
  return () => subs.delete(fn);
}

// ───────────────────── 읽기 · 셈 ─────────────────────

/** 지난 날까지 다시 — 공부한 날 모음 · 오늘 기록 · 선물 생일 기록 */
async function loadPast() {
  const seq = ++F.seq;
  if (profileLoading()) { try { await profileReady(); } catch { return; } }
  const list = await listDaily();
  if (seq !== F.seq) return;
  const p = getProfileSnapshot();
  const today = todayKey();
  F.okBase = fireOkDays(list, p);
  F.day = today;
  F.rec = (Array.isArray(list) ? list : []).find((d) => d && d.date === today) || null;
  apply();
}
/** 오늘 기록만 다시 — 날이 바뀌었거나 아직 안 읽었으면 지난 날까지 */
async function loadToday() {
  const today = todayKey();
  if (!F.okBase || F.day !== today) return loadPast();
  const seq = F.seq;
  const rec = await getDaily(today);
  if (seq !== F.seq || F.day !== today) return;
  F.rec = rec || null;
  apply();
}
function apply() {
  // 생일 기록은 셀 때마다 지금 프로필에서 — 앱을 켠 채 파티를 보고 고르면 다시 읽기 알림이 없다(🔍 Codex 286차 P2: 옛 생일 기록으로 선물 날을 세면 너무 일찍 열렸다)
  const p = getProfileSnapshot();
  const ok = new Set(F.okBase || []);
  for (const k of bdayFireDays(p)) { const n = dayNumOf(k); if (Number.isFinite(n)) ok.add(n); }
  F.ok = ok;
  F.giftE = giftEntry(p);
  const why = fireWhy(F.rec, enLive());
  const w = fireWalk(F.ok, F.day, why.length > 0, F.giftE ? F.giftE.e.date : '');
  Object.assign(F, w, { why, ready: true });
  draw();
  for (const fn of subs) { try { fn(fireNow()); } catch { /* 한 곳이 깨져도 나머지는 */ } }
  drawGiftChip();
  maybeCelebrate();
}

/** 지금 다시 보기 — 영어 20문장을 채운 때(플레이어) · 하루 기록이 바뀐 때 · 앱으로 돌아온 때 */
export function fireKick() {
  return loadToday().catch(() => {});
}
function onDaily(e) {
  const d = e && e.detail && e.detail.date;
  const today = todayKey();
  if (d && d !== today) return;
  // 오늘은 이미 켜졌다 — 다시 읽지 않는다 · 생일 파티 때문에 미룬 축하만 다시(🔍 Codex 286차 P2)
  if (F.ready && F.lit && F.day === today) { maybeCelebrate(); return; }
  fireKick();
}

let wired = false;
/** 홈을 그릴 때마다 (home.renderHome) — 처음엔 듣기를 붙이고, 지금 🔥를 센다 */
export function mountFire() {
  if (!wired) {
    wired = true;
    window.addEventListener('shincoach:daily', onDaily);
    onProfileReload(() => { loadPast().catch(() => {}); }); // 생일 선물·다른 창·백업 — 지난 날까지 다시
    document.addEventListener('click', (e) => {
      const chip = e.target && e.target.closest ? e.target.closest('[data-fire]') : null;
      if (chip) { e.preventDefault(); openPop(chip); }
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') fireKick(); });
    // 앱을 켜 둔 채 자정을 넘기면 — 1분에 한 번 날만 본다(보일 때)
    setInterval(() => {
      if (document.visibilityState !== 'hidden' && F.ready && todayKey() !== F.day) loadPast().catch(() => {});
    }, 60000);
  }
  return (F.ready && F.day === todayKey() ? loadToday() : loadPast()).catch(() => {});
}

// ───────────────────── 칩 ─────────────────────

function chipHtml(withShield) {
  const n = F.days > 0 ? `<b class="fire-n">${F.days}</b>` : '';
  const sh = withShield && F.shields > 0 ? `<span class="fire-sh" aria-hidden="true">${'🛡️'.repeat(Math.min(SHIELD_MAX, F.shields))}</span>` : '';
  return `<span class="fire-ic" aria-hidden="true">🔥</span>${n}${sh}`;
}
function draw() {
  if (typeof document === 'undefined') return;
  const label = `연속 공부${F.days > 0 ? ` ${F.days}일` : ''}${F.lit ? ' — 오늘 불을 켰어요' : ''}`;
  for (const el of document.querySelectorAll('[data-fire]')) {
    const html = chipHtml(el.hasAttribute('data-fire-sh'));
    if (el.dataset.sig !== html) { el.innerHTML = html; el.dataset.sig = html; }
    el.classList.toggle('is-lit', F.lit);
    el.setAttribute('aria-label', label);
    el.hidden = false;
  }
}

// ───────────────────── 설명 창 ─────────────────────

const ROWS = FIRE_ROWS; // 🔥 기준 이름표는 fire.js 한 곳 (날씨 이벤트 칸과 함께)
let pop = null;
let popBack = null;
let popSeq = 0;
function closePop() {
  if (!pop) return;
  pop.remove();
  pop = null;
  const b = popBack;
  popBack = null;
  if (b && typeof b.focus === 'function') { try { b.focus({ preventScroll: true }); } catch { /* 없음 */ } }
}
function openPop(from) {
  const seq = ++popSeq;
  const view = from && from.closest ? from.closest('section.view') : null;
  // 오늘 기록을 다시 읽은 뒤 — 그 사이 다른 화면으로 갔거나(누른 칩의 화면이 숨음) 앱을 내렸으면 그리지 않는다(🔍 Codex 287차 P2)
  loadToday().catch(() => {}).then(() => {
    if (seq !== popSeq || document.visibilityState === 'hidden') return;
    if (from && (!from.isConnected || (view && view.hidden))) return;
    drawPop(from);
  });
}
function drawPop(from) {
  closePop();
  if (!F.ready) return;
  popBack = from || null;
  const p = getProfileSnapshot();
  const why = new Set(fireWhy(F.rec, enLive()));
  const head = F.days > 0 ? `🔥 ${F.days}일 연속 공부` : '🔥 연속 공부';
  const now = F.lit ? '오늘 불을 켰어요!' : '오늘 하나만 하면 불이 켜져요';
  const rows = ROWS.map(([k, t]) => `<li class="${why.has(k) ? 'is-done' : ''}">${t}${why.has(k) ? ' <span class="fire-ok">✔</span>' : ''}</li>`).join('');
  const sh = F.shields > 0
    ? `🛡️ 불씨 지킴이 ${F.shields}개 — 하루 쉬어도 불을 지켜 줘요`
    : `🛡️ 불씨 지킴이는 ${SHIELD_EVERY}일을 이을 때마다 하나 생겨요 (${SHIELD_MAX}개까지)`;
  const g = giftEntry(p);
  const gift = fireGiftLeft(p) && g
    ? (g.e.f30 ? `🎁 ${FIRE_GIFT_DAYS[1]}일이 되면 생일에 만난 마지막 친구가 찾아와요` : `🎁 ${FIRE_GIFT_DAYS[0]}일, ${FIRE_GIFT_DAYS[1]}일이 되면 생일에 만난 친구가 찾아와요`)
    : '';
  pop = document.createElement('div');
  pop.className = 'fire-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-modal', 'true');
  pop.setAttribute('aria-label', '연속 공부');
  pop.innerHTML = `<div class="fire-pop-card${F.lit ? ' is-lit' : ''}"><p class="fire-pop-h">${esc(head)}</p><p class="fire-pop-now">${esc(now)}</p>`
    + `<ul class="fire-pop-list">${rows}</ul><p class="fire-pop-line">${esc(sh)}</p>${gift ? `<p class="fire-pop-line">${esc(gift)}</p>` : ''}`
    + '<button type="button" class="btn btn-primary fire-pop-ok">알겠어요</button></div>';
  pop.addEventListener('click', (e) => { if (e.target === pop || (e.target.closest && e.target.closest('.fire-pop-ok'))) closePop(); });
  pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); closePop(); } else if (e.key === 'Tab') { e.preventDefault(); } });
  document.body.appendChild(pop);
  const ok = pop.querySelector('.fire-pop-ok');
  if (ok) { try { ok.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
}

// ───────────────────── 축하 ─────────────────────

/** 다른 큰 창이 열려 있나 — 🎂 생일 파티 · 🏆 명예의 전당 · 🎁 선물 창 (그 위에 축하를 겹치지 않는다) */
function busyScreen() {
  const h = document.getElementById('hall'); // 🏆 (v490)
  if (h && !h.hidden) return true;
  const b = document.getElementById('bday');
  return !!(b && !b.hidden) || !!G.box;
}
async function maybeCelebrate() {
  if (!F.ready || !F.lit || F.celebDay === F.day || F.celebrating) return;
  if (typeof document === 'undefined' || document.visibilityState === 'hidden' || busyScreen()) return; // 다음 기회에(오늘 기록이 또 바뀔 때·홈에 올 때)
  const day = F.day;
  F.celebrating = true;
  let won = false;
  try { won = (await claimDailyCount(day, 'fireLit', 1)).won; } catch { won = false; }
  F.celebrating = false;
  F.celebDay = day; // 받았든(다른 창이 먼저 보였든) 오늘은 다시 묻지 않는다
  if (won && F.day === day) showCelebrate(F.days, F.gotShield);
}
function showCelebrate(n, shield) {
  const box = document.createElement('div');
  box.className = 'fire-cele';
  box.setAttribute('role', 'status');
  box.innerHTML = `<span class="fire-cele-ic" aria-hidden="true">🔥</span><b class="fire-cele-n">${Number(n) || 1}!</b>`
    + `<span class="fire-cele-t">오늘 불을 켰어요</span>${shield ? '<span class="fire-cele-t">🛡️ 불씨 지킴이가 생겼어요!</span>' : ''}`;
  document.body.appendChild(box);
  try { sfx.success(); } catch { /* 소리 없이 */ }
  const done = () => { box.remove(); };
  box.addEventListener('click', done);
  setTimeout(done, shield ? 3600 : 2600);
}

// ───────────────────── 🎁 30일·60일 선물 ─────────────────────

function giftNow() {
  return F.ready ? fireGiftNow(getProfileSnapshot(), F.bestSince) : null;
}
/** 홈 맨 위 칩 칸 — 없으면 만든다(🎂 생일 칩 아래) */
function giftChipBox() {
  let box = document.getElementById('home-fire');
  if (box) return box;
  const main = document.querySelector('#view-home .home-main');
  if (!main) return null;
  box = document.createElement('div');
  box.id = 'home-fire';
  const bd = document.getElementById('home-bday');
  if (bd && bd.parentNode === main) bd.after(box); else main.insertBefore(box, main.firstChild);
  box.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.fire-gift-chip')) openGift(); });
  return box;
}
function drawGiftChip() {
  if (typeof document === 'undefined') return;
  const box = giftChipBox();
  if (!box) return;
  const g = giftNow();
  const sig = g ? `${g.id}:${g.step}` : '';
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.innerHTML = g ? `<button type="button" class="btn fire-gift-chip">🎁 🔥 ${g.step}일 선물이 왔어요!</button>` : '';
}

const G = { box: null, g: null, choose: 0, picked: 0, busy: false, seq: 0, back: null, blurb: {}, iga: (s) => s, ro: (s) => s };
const typeLine = (id) => (MON_TYPES[id] || []).map((t) => TYPE_KO[t] || t).join('·');
function artImg(id, cls) {
  const url = artUrl(id) || characterUrl(id);
  return url ? `<img class="${cls}" src="${esc(url)}" alt="${esc(koOf(id))}" draggable="false">` : `<span class="${cls} is-none" aria-hidden="true">✨</span>`;
}
function gq(sel) { return G.box ? G.box.querySelector(sel) : null; }
function gSay(t) { const n = gq('.fg-say'); if (n) n.textContent = t; }

/** 🎁 선물 창 열기 — 지금 받을 선물이 없으면 칩만 다시 */
export async function openGift() {
  const g = giftNow();
  if (!g || G.box) { drawGiftChip(); return; }
  const seq = ++G.seq;
  try {
    const bv = await import('./bdayview.js'); // 전설 한 줄 소개·조사(이/가 · 으로/로)는 생일 창과 같은 것
    if (seq !== G.seq) return;
    G.blurb = bv.GIFT_BLURB || {};
    G.iga = bv.iga || G.iga;
    G.ro = bv.ro || G.ro;
  } catch { /* 소개 없이 */ }
  G.g = g;
  G.choose = g.choices.length === 1 ? g.choices[0] : 0;
  G.picked = 0;
  G.busy = false;
  G.back = document.activeElement;
  const box = document.createElement('div');
  box.className = 'fire-gift';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', '연속 공부 선물');
  box.innerHTML = '<div class="fg-card"><button type="button" class="btn btn-icon fg-x" aria-label="닫기">✕</button>'
    + '<p class="fg-say" aria-live="polite"></p><div class="fg-mons"></div><div class="fg-btns"></div></div>';
  box.addEventListener('click', onGiftClick);
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); closeGift(); } });
  document.body.appendChild(box);
  G.box = box;
  drawGift();
  for (const id of g.choices) {
    if (!artUrl(id) && !characterUrl(id)) ensureArt(id).then(() => { if (G.box && G.seq === seq) drawGift(); }).catch(() => null);
  }
}
export function closeGift() {
  if (!G.box) return;
  G.seq += 1;
  G.box.remove();
  G.box = null;
  G.g = null;
  drawGiftChip();
  const b = G.back;
  G.back = null;
  if (b && typeof b.focus === 'function') { try { b.focus({ preventScroll: true }); } catch { /* 없음 */ } }
  maybeCelebrate(); // 선물 창 때문에 미뤘던 축하
}
function monCard(id) {
  const chosen = G.choose === id;
  return `<button type="button" class="fg-mon${chosen ? ' is-chosen' : ''}" data-mon="${id}" aria-pressed="${chosen ? 'true' : 'false'}">`
    + `${artImg(id, 'fg-mart')}<b class="fg-mname">${esc(koOf(id))}</b><span class="fg-mtype">${esc(typeLine(id))}</span>`
    + `<span class="fg-mblurb">${esc(G.blurb[id] || '전설의 포켓몬')}</span></button>`;
}
function drawGift() {
  if (!G.box || !G.g) return;
  const mons = gq('.fg-mons');
  const btns = gq('.fg-btns');
  if (G.picked) {
    mons.innerHTML = `<div class="fg-friend">${artImg(G.picked, 'fg-fart')}</div>`;
    gSay(`${G.iga(koOf(G.picked))} 친구가 됐어요! 🎒 내 포켓몬에서 만나요`);
    btns.innerHTML = '<button type="button" class="btn btn-primary" data-do="close">좋아요!</button>';
    focusGift();
    return;
  }
  mons.innerHTML = G.g.choices.map((id) => monCard(id)).join('');
  const name = koOf(G.choose);
  if (G.g.step === FIRE_GIFT_DAYS[0]) {
    if (!G.choose) {
      gSay(`🔥 ${FIRE_GIFT_DAYS[0]}일 연속 공부 선물! 생일에 만난 두 친구 가운데 한 마리를 골라요`);
      btns.innerHTML = '';
    } else {
      gSay(`${G.ro(name)} 할까요? 한 번 고르면 바꿀 수 없어요`);
      btns.innerHTML = `<button type="button" class="btn" data-do="back">다시 볼게요</button><button type="button" class="btn btn-primary" data-do="pick">⭐ ${esc(name)}, 너로 정했다!</button>`;
    }
  } else {
    gSay(`🔥 ${FIRE_GIFT_DAYS[1]}일 연속 공부 선물! 마지막 친구 ${G.iga(name)} 찾아왔어요`);
    btns.innerHTML = `<button type="button" class="btn btn-primary" data-do="pick">⭐ ${esc(name)}, 함께하자!</button>`;
  }
  focusGift();
}
function focusGift() {
  const n = G.box && (G.box.querySelector('.fg-btns button') || G.box.querySelector('.fg-mon') || G.box.querySelector('.fg-x'));
  if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
}
function onGiftClick(e) {
  const t = e.target;
  if (!t || !t.closest) return;
  if (t.closest('.fg-x')) { closeGift(); return; }
  const d = t.closest('button[data-do]');
  if (d) {
    if (d.dataset.do === 'close') closeGift();
    else if (d.dataset.do === 'back') { G.choose = 0; drawGift(); }
    else if (d.dataset.do === 'pick') confirmGift();
    return;
  }
  const m = t.closest('.fg-mon');
  if (m && !G.picked && !G.busy && G.g && G.g.choices.length > 1) {
    G.choose = Number(m.dataset.mon) || 0;
    try { sfx.plop(); } catch { /* 소리 없이 */ }
    drawGift();
  }
}
async function confirmGift() {
  if (!G.g || !G.choose || G.busy) return;
  const seq = G.seq;
  G.busy = true;
  gSay('잠깐만요…');
  let r = null;
  try { r = await fireGift(G.g.id, G.g.step, G.choose, F.bestSince); } catch { r = null; }
  if (seq !== G.seq) return;
  G.busy = false;
  if (r && r.ok) { G.picked = r.mon; try { sfx.levelUp(); } catch { /* 소리 없이 */ } drawGift(); drawGiftChip(); return; }
  if (r && r.why === 'done' && r.mon) { G.picked = r.mon; drawGift(); drawGiftChip(); return; } // 다른 창에서 이미 받았다
  if (r && r.why === 'wait') { closeGift(); loadPast().catch(() => {}); return; }
  gSay('저장이 안 됐어요 — 한 번 더 눌러 볼까요?');
}

/** 🧪 시험용 — 지금 상태 */
export function _fireState() {
  return { ...F, okBase: F.okBase ? [...F.okBase] : null, ok: F.ok ? [...F.ok] : null, why: [...F.why], gift: !!G.box };
}
