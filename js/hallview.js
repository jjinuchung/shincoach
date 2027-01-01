// 🏆 명예의 전당 화면 (v490 · 2027-01-01 아버님 「명예의 전당, 코인 1,000, 환상의 포켓몬 고르기 로 하자」) — 규칙은 hall.js(순수) · 저장은 xp.hallOpen·hallPick(한 트랜잭션)
// 홈: 레벨 100이 된 뒤 홈이 비었을 때 한 번 저절로 열린다 · 고르기 전에 닫으면 「명예의 전당이 기다려요」 칩 · 그 전에는 아무것도 안 보인다(미리 알리지 않는다)
// 흐름: 🚪 문 → 🧢 트레이너 → 포켓몬 한 마리씩 → 모두 함께 → 💰 → 몬스터볼 셋 → 하나 고르기 → 📷 기념사진
// 💰·트로피·본 때는 문이 보이는 순간 함께 저장된다 — 💰 장면은 보여 주기만 한다(저장이 안 됐으면 「받았어요」라고 하지 않는다)
// 다시 보기(집의 🏆 트로피)는 그날 적어 둔 재료로 똑같이 그린다 · 📊 미리 보기는 아무것도 저장하지 않는다
// 음악·소리는 진짜 게임의 것이 아니라 이 앱을 위해 새로 쓴 곡(evsongs.HALL_SONG) — ⚙ 음악을 끄면 안 나온다
import { HALL_MONS, HALL_COINS, TEAM_MAX, hallOf, hallNow, needTrophy } from './hall.js';
import { hallOpen, hallPick, getLevelInfo, getLook, getPartner, getProfileSnapshot, monLv, onProfileReload, ownedMonIds, profileLoading, profileReady, rocketCurrent } from './xp.js';
import { ROSTER, characterUrl, artUrl, ensureArt } from './pokemon.js';
import { MON_TYPES } from './montypes.js';
import { TYPE_KO } from './journey.js';
import { makeFigure, setFigure } from './items.js';
import { avatarOf } from './avatar.js';
import { TROPHY_ID } from './house.js';
import { avatarSrc } from './avatarart.js';
import { callName } from './bday.js';
import { iga, ro, palIds, bdayKick } from './bdayview.js';
import { burstConfetti } from './catch.js';
import { hallBlob } from './bgm.js';
import { homeFree } from './homefree.js';
import { setScene } from './blackbox.js';
import { sfx, unlock as sfxUnlock, unlockMusic } from './sfx.js';

/** 홈이 비기를 기다리며 다시 보는 간격 · 비고 나서 잠깐 뒤에 연다 */
const LOOK_MS = 3000;
const SETTLE_MS = 700;
/** 막 켰을 때 이어 갈 🚀 로켓단이 있으면 이만큼은 양보한다 */
const ROCKET_MS = 12000;
/** 포켓몬 한 마리를 보여 주는 시간 — 지나면 저절로 다음으로 */
const MON_MS = 3600;
const DOOR_MS = 1500;
/** 장면이 막 바뀐 뒤 이만큼은 단추를 안 받는다 — 단추가 늘 같은 자리라 두 번 톡톡 누르면 장면 하나(💰·새 친구)가 통째로 지나갔다 */
const FRESH_MS = 400;
/** 홈에서 무언가를 누른 뒤 이만큼은 저절로 열지 않는다 — 누른 창이 준비 중이면 그 위를 덮는다 (오래 걸리는 🎣·🏝️는 homefree의 holdHome이 끝날 때까지) */
const TOUCH_MS = 5000;
const VOLUME = 0.26;
/** 환상 셋 한 줄 소개 — 도감 글(PokeAPI 한국어)에서만(진우는 포켓몬 전문가) */
export const HALL_BLURB = {
  649: '3억 년 전에 살았던 환상의 포켓몬 — 등에 대포가 달려 있어요',
  809: '빙글 돌려 날리는 주먹이 가장 강하다고 전해지는 환상의 포켓몬',
  1025: '복숭아처럼 생긴 껍질에 독을 모아 두는 환상의 포켓몬',
};
/** 타입 빛깔 — 소개할 때 뒤에서 비추는 빛 */
const GLOW = {
  normal: '#d7ccc8', fire: '#ff8a50', water: '#4fc3f7', electric: '#ffd54f', grass: '#81c784', ice: '#80deea', fighting: '#ef7d6b', poison: '#ce93d8', ground: '#d7b26d',
  flying: '#a5c8ff', psychic: '#f48fb1', bug: '#c0ca33', rock: '#c8b188', ghost: '#9f8fe0', dragon: '#7c8cff', dark: '#90a4ae', steel: '#b0c4d4', fairy: '#f8a5d0',
};
const STEP_KO = { door: '문', me: '트레이너', mon: '포켓몬 소개', team: '모두 함께', coin: '코인', balls: '몬스터볼', friend: '새 친구', photo: '기념사진' };

const ui = {
  box: null, open: false, wired: false, seq: 0, step: '', i: 0, preview: false, shot: null, saved: '', had: false, pick: 0, shown: [], choose: 0, fresh: 0,
  timers: [], busy: false, goAt: -1e9, onClose: null, lastFocus: null,
};
let autoDone = false; // 이번에 켠 동안 저절로 열었나 — 저장이 실패해도 홈에 올 때마다 다시 열지 않게
let lookT = 0;
let mountedAt = 0;
let touchAt = 0; // 홈의 단추·띠를 마지막으로 누른 때

const $q = (sel) => (ui.box ? ui.box.querySelector(sel) : null);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const koOf = (id) => (ROSTER.find((r) => r.id === Number(id)) || {}).ko || '';
const urlOf = (id) => characterUrl(id) || artUrl(id) || '';
const typesOf = (id) => MON_TYPES[id] || [];
const typeLine = (id) => typesOf(id).map((t) => TYPE_KO[t] || t).join(' · ');
const stateNow = () => hallNow(getProfileSnapshot(), getLevelInfo().level);
const dialogUp = () => !!document.querySelector('dialog[open]');

// ───────────────────── 홈 칩 · 저절로 열기 ─────────────────────

/** 홈 칩 — 열 것이나 고를 것이 있을 때만 · 레벨이 모자라면 아무것도 안 그린다 */
export function drawChip() {
  const st = stateNow();
  const on = st === 'show' || st === 'gift';
  let box = document.getElementById('home-hall');
  if (!box) {
    if (!on) return st;
    const main = document.querySelector('#view-home .home-main');
    if (!main) return st;
    box = document.createElement('div');
    box.id = 'home-hall';
    const bd = document.getElementById('home-bday');
    main.insertBefore(box, bd && bd.parentNode === main ? bd.nextSibling : main.firstChild);
    box.addEventListener('click', (e) => { if (e.target.closest('.hl-chip')) openHall(); });
  }
  box.innerHTML = on ? '<button type="button" class="btn hl-chip">🏆 명예의 전당이 기다려요!</button>' : '';
  return st;
}

/** 지금 저절로 열면 안 되는 까닭이 있나 — 홈 위에 뜬 창 · 지나가는 축하·알림 · 막 이어 갈 로켓단 */
function blocked() {
  if (!homeFree()) return true;
  if (Date.now() - touchAt < TOUCH_MS) return true;
  const bd = document.getElementById('bday');
  if (bd && !bd.hidden) return true;
  if (document.querySelector('.fire-cele, .math-toast, .confetti-layer')) return true; // 가운데를 안 가려도 단추와 겹친다
  return !!rocketCurrent() && Date.now() - mountedAt < ROCKET_MS;
}
/** 홈에 있는 동안 비기를 기다렸다가 한 번 연다 — 다른 화면·꺼진 화면이면 다음 홈 그리기·다시 보일 때 */
function maybeAuto() {
  if (lookT) { clearTimeout(lookT); lookT = 0; }
  if (ui.open || autoDone || profileLoading() || stateNow() !== 'show') return;
  const home = document.getElementById('view-home');
  if (!home || home.hidden || document.hidden) return;
  if (blocked()) { lookT = setTimeout(maybeAuto, LOOK_MS); return; }
  lookT = setTimeout(() => {
    lookT = 0;
    if (ui.open || autoDone || profileLoading() || stateNow() !== 'show') return;
    if (blocked()) { maybeAuto(); return; }
    autoDone = true; // 정말 여는 순간에만 — 미룬 것이 그대로 사라지지 않게
    openHall();
  }, SETTLE_MS);
}

let chipWired = false;
/** 홈을 그릴 때마다 (home.renderHome) */
export async function mountHall() {
  if (!mountedAt) mountedAt = Date.now();
  if (!chipWired) {
    chipWired = true;
    // 다시 읽은 프로필로 — profileReady는 처음 한 번만 기다려 주므로, 앱으로 돌아와 다시 읽은 뒤에는 이 신호로 본다
    onProfileReload(() => { drawChip(); maybeAuto(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(maybeAuto, 500); });
    document.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('#view-home button, #view-home a, #view-home [role="button"]')) touchAt = Date.now(); }, true);
  }
  if (profileLoading()) { try { await profileReady(); } catch { return; } }
  if (profileLoading()) return;
  const st = drawChip();
  maybeAuto();
  refillTrophy(st);
  if (st === 'show' || st === 'gift' || getLevelInfo().level >= 95) warm();
}
/** 문이 열릴 즈음부터 그림·곡을 이 기기에 받아 둔다 (그날 인터넷이 느려도 보이게 · 화면에는 아무 말도 안 한다) — 켠 동안 한 번 */
let warmed = false;
function warm() {
  if (warmed) return;
  warmed = true;
  setTimeout(() => {
    for (const id of HALL_MONS) ensureArt(id).catch(() => null);
    hallBlob().catch(() => null);
  }, 15000);
}
/** 🏆 본 뒤인데 집에 트로피가 없으면 하나 — 집을 나중에 차렸거나 백업 병합으로 가방만 옛것이 된 때 (규칙이 판정 · 켠 동안 한 번) */
let refilled = false;
function refillTrophy(st) {
  if (refilled || ui.open || (st !== 'gift' && st !== 'done') || !needTrophy(getProfileSnapshot())) return;
  refilled = true;
  hallOpen(shotNow()).catch(() => null);
}

// ───────────────────── 판 만들기 · 열기 · 닫기 ─────────────────────

/** 지금 모습으로 기념사진 재료 — 파트너가 맨 앞 · 그다음 레벨 높은 차례 */
function shotNow() {
  const mate = getPartner() || 0;
  const a = avatarOf(getProfileSnapshot());
  return { at: Date.now(), mate, team: palIds(ownedMonIds(), mate, monLv, () => true, TEAM_MAX).map((id) => ({ id, lv: monLv(id) })), look: a.made ? a.look : null };
}

function ensureBox() {
  if (ui.box) return;
  const box = document.createElement('div');
  box.id = 'hall';
  box.className = 'hl';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', '명예의 전당');
  box.innerHTML = '<div class="hl-bg" aria-hidden="true"><i class="hl-rays"></i><i class="hl-pil is-a"></i><i class="hl-pil is-b"></i><i class="hl-pil is-c"></i><i class="hl-pil is-d"></i><i class="hl-floor"></i></div>'
    + '<button type="button" class="btn btn-icon hl-x" aria-label="닫기">✕</button>'
    + '<div class="hl-card"><p class="hl-pre" hidden>🔍 미리 보기 — 아무것도 저장하지 않아요</p><div class="hl-stage"></div><p class="hl-msg" aria-live="polite"></p><div class="hl-btns"></div></div>';
  document.body.appendChild(box);
  ui.box = box;
  $q('.hl-x').addEventListener('click', () => closeHall());
  $q('.hl-btns').addEventListener('click', (e) => { const b = e.target.closest('button[data-do]'); if (b && performance.now() - ui.goAt >= FRESH_MS) onDo(b.dataset.do); });
  $q('.hl-stage').addEventListener('click', onStageTap);
  if (ui.wired) return;
  ui.wired = true;
  // 새 판 창 같은 대화상자가 위에 떠 있으면 Esc는 그 창의 것
  window.addEventListener('keydown', (e) => { if (ui.open && e.key === 'Escape' && !dialogUp()) { e.preventDefault(); closeHall(); } });
  document.addEventListener('focusin', (e) => { if (ui.open && !dialogUp() && !ui.box.contains(e.target)) focusFirst(); });
  document.addEventListener('visibilitychange', () => { if (ui.open) { if (document.hidden) musicHold(); else musicBack(); } });
  // 다른 창에서 이미 골랐으면 — 고르던 판을 고른 친구로
  onProfileReload(() => {
    if (!ui.open || ui.preview || ui.pick) return;
    const e = hallOf(getProfileSnapshot().hall);
    if (!e.pick) return;
    ui.pick = e.pick;
    if (ui.step === 'coin' || ui.step === 'balls') go('friend');
  });
}
function focusFirst() {
  const n = ui.box.querySelector('.hl-btns .hl-go') || ui.box.querySelector('.hl-btns button') || ui.box.querySelector('.hl-stage button') || ui.box.querySelector('.hl-x');
  if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
}

/**
 * 🏆 열기 — opts.preview(📊 미리 보기 · 저장 안 함 · 레벨과 상관없이) · opts.onClose
 * 아직 열 때가 아니면(레벨이 모자라고 본 적도 없음) false
 */
export function openHall(opts = {}) {
  const preview = !!opts.preview;
  const st = preview ? 'show' : stateNow();
  if (!st) return false;
  ensureBox();
  if (ui.open) return true;
  const e = hallOf(getProfileSnapshot().hall);
  ui.open = true;
  ui.seq += 1;
  ui.preview = preview;
  ui.onClose = opts.onClose || null;
  ui.lastFocus = document.activeElement;
  ui.busy = false;
  ui.had = !preview && !!e.seen && !!e.coin;
  ui.pick = preview ? 0 : e.pick;
  ui.shot = (!preview && e.shot) || shotNow();
  ui.saved = preview || ui.had ? 'ok' : '';
  ui.shown = [];
  ui.choose = 0;
  ui.fresh = 0;
  ui.i = 0;
  ui.box.hidden = false;
  ui.box.classList.toggle('is-calm', reduced());
  $q('.hl-pre').hidden = !preview;
  sfxUnlock();
  unlockMusic();
  go('door');
  if (!ui.saved) save();
  for (const m of ui.shot.team) needArt(m.id);
  for (const id of ui.pick ? [ui.pick] : HALL_MONS) needArt(id);
  musicLoad(ui.seq);
  return true;
}
/** 본 때·💰·트로피 저장 — 실패하면 💰 장면에서 한 번 더 */
async function save() {
  const seq = ui.seq;
  ui.saved = 'wait';
  let r = null;
  try { r = await hallOpen(ui.shot); } catch { r = null; }
  if (seq !== ui.seq) return;
  ui.saved = r && (r.ok || r.why === 'already') ? 'ok' : 'fail';
  if (ui.saved === 'ok') { // 다른 창이 먼저 열었으면 그 창이 적은 사진으로
    const e = hallOf(getProfileSnapshot().hall);
    if (e.shot) ui.shot = e.shot;
    if (e.pick) ui.pick = e.pick;
  }
  drawChip();
  if (ui.step === 'coin') go('coin');
}

/** 닫기 — 소리·시간 재기를 끄고 안을 비운다 */
export function closeHall() {
  if (!ui.open) return;
  ui.open = false;
  ui.seq += 1;
  for (const t of ui.timers) clearTimeout(t);
  ui.timers = [];
  musicEnd();
  ui.box.hidden = true;
  for (const sel of ['.hl-stage', '.hl-btns']) $q(sel).innerHTML = '';
  $q('.hl-msg').textContent = '';
  ui.step = '';
  ui.shot = null;
  drawChip();
  // 이 창 때문에 미룬 것들을 이제 — 🔥 연속 공부 축하 · 📦 구호품(홈이 맨 위일 때만)
  import('./fireview.js').then((m) => m.fireKick()).catch(() => {});
  if (homeFree()) import('./parcel.js').then((m) => m.retryParcel()).catch(() => {});
  const back = ui.lastFocus;
  ui.lastFocus = null;
  const cb = ui.onClose;
  ui.onClose = null;
  if (back && typeof back.focus === 'function') { try { back.focus({ preventScroll: true }); } catch { /* 없음 */ } }
  if (cb) cb();
  bdayKick(); // 🎂 이 창 때문에 미룬 생일 파티 — 집에서 다시 보던 중이어도 (맨 끝: 파티가 초점을 가져가게)
}
export function isHallOpen() {
  return ui.open;
}
setScene('hall', () => (ui.open ? `${STEP_KO[ui.step] || ''}${ui.step === 'mon' ? ` ${ui.i + 1}` : ''}${ui.preview ? ' · 미리 보기' : ''}` : ''));

/** 이 판(seq)에서만 도는 시간 재기 */
function later(fn, ms) {
  const seq = ui.seq;
  const t = setTimeout(() => { ui.timers = ui.timers.filter((x) => x !== t); if (seq === ui.seq && ui.open) fn(); }, ms);
  ui.timers.push(t);
}
function say(text) { $q('.hl-msg').textContent = text; }
function btns(html) { $q('.hl-btns').innerHTML = html; }
const goBtn = (act, text) => `<button type="button" class="btn btn-primary hl-go" data-do="${act}">${text}</button>`;
const sideBtn = (act, text) => `<button type="button" class="btn hl-go2" data-do="${act}">${text}</button>`;
function party(n) { if (!ui.box.classList.contains('is-calm')) burstConfetti(n); }

// ───────────────────── 그림 ─────────────────────

/** 포켓몬 그림틀 — 장식·이로치까지 · 지쳐 있어도 서 있는 모습으로 · 그림을 아직 못 받았으면 ✨ 자리(받는 대로 바꿔 끼운다) */
function figure(id, cls) {
  const url = urlOf(id);
  const f = makeFigure(url, koOf(id), { ...getLook(id), hp: 100 }, `hl-fig ${cls}`);
  f.dataset.mon = String(id);
  f.classList.toggle('is-wait', !url);
  return f;
}
function needArt(id) {
  if (urlOf(id)) return;
  ensureArt(id).then(() => {
    const url = urlOf(id);
    if (!url || !ui.open) return;
    for (const f of ui.box.querySelectorAll(`.hl-fig[data-mon="${id}"]`)) { setFigure(f, url, { ...getLook(id), hp: 100 }); f.classList.remove('is-wait'); }
  }).catch(() => null);
}
/** 자리(data-fig="번호")에 그림틀을 끼운다 */
function fillFigs() {
  for (const n of ui.box.querySelectorAll('[data-fig]')) { n.appendChild(figure(Number(n.dataset.fig), n.dataset.cls || '')); n.removeAttribute('data-fig'); }
}
function meHtml(cls) {
  const look = ui.shot.look;
  return look ? `<img class="hl-me ${cls}" src="${esc(avatarSrc(look, { uid: 'hl' }))}" alt="내 캐릭터" draggable="false">` : `<span class="hl-me is-cup ${cls}" aria-hidden="true">🏆</span>`;
}
/** 모두 함께 선 모습 — 앞줄 파트너·트레이너·새 친구 · 뒷줄 나머지 (기념사진과 같이 쓴다) */
function groupHtml(pick) {
  const [first, ...rest] = ui.shot.team;
  const cell = (id, cls) => `<span class="hl-gm ${cls}" data-fig="${id}"></span>`;
  return `<div class="hl-group"><div class="hl-row is-back">${rest.map((m) => cell(m.id, '')).join('')}</div>`
    + `<div class="hl-row is-front">${first ? cell(first.id, 'is-mate') : ''}${meHtml('is-group')}${pick ? cell(pick, 'is-new') : ''}</div></div>`;
}
function dayText(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

// ───────────────────── 단계 ─────────────────────

function go(step) {
  if (!ui.open) return;
  for (const t of ui.timers) clearTimeout(t); // 앞 장면의 저절로 넘기기
  ui.timers = [];
  ui.step = step;
  ui.goAt = performance.now();
  ui.busy = false;
  const stage = $q('.hl-stage');
  const a = avatarOf(getProfileSnapshot());
  if (step === 'door') {
    stage.innerHTML = '<div class="hl-gate"><h2 class="hl-title">🏆 명예의 전당</h2>'
      + '<button type="button" class="hl-door" aria-label="명예의 전당 문"><i class="hl-light"></i><i class="hl-leaf is-l"></i><i class="hl-leaf is-r"></i></button></div>';
    say(ui.had ? '다시 온 걸 환영해요!' : '레벨 100 트레이너를 위한 문이에요');
    btns(goBtn('enter', '🚪 문 열기') + (ui.pick ? sideBtn('photo', '📷 기념사진 보기') : ui.had || ui.preview ? sideBtn('gift', '🎁 선물로 가기') : ''));
  } else if (step === 'me') {
    const who = callName(a.name);
    stage.innerHTML = `<div class="hl-solo">${meHtml('is-solo')}<i class="hl-podium"></i><div class="hl-plate"><span class="hl-tag">포켓몬 트레이너</span>`
      + `<h2 class="hl-title">${esc(a.name || '명예의 트레이너')}</h2><b class="hl-lv">레벨 100 달성</b></div></div>`;
    say(who ? `${who}, 명예의 전당에 온 걸 축하해!` : '명예의 전당에 온 걸 축하해!');
    btns(goBtn('next', ui.shot.team.length ? '함께한 친구들 ▶' : '다음 ▶'));
  } else if (step === 'mon') {
    const m = ui.shot.team[ui.i];
    if (!m) { go('team'); return; }
    const t = typesOf(m.id)[0];
    stage.innerHTML = `<div class="hl-solo is-mon" style="--glow:${GLOW[t] || '#ffe082'}"><i class="hl-halo"></i><span class="hl-show" data-fig="${m.id}"></span><i class="hl-podium"></i>`
      + `<div class="hl-plate"><span class="hl-tag">${m.id === ui.shot.mate ? '🤝 파트너' : '⭐ 함께한 친구'}</span><h2 class="hl-title">${esc(koOf(m.id))}</h2>`
      + `<b class="hl-lv">Lv. ${m.lv}</b><span class="hl-type">${esc(typeLine(m.id))}</span></div></div>`;
    say('');
    btns(goBtn('next', '다음 ▶'));
    sfx.whoosh();
    if (!ui.box.classList.contains('is-calm')) later(autoNext, MON_MS);
  } else if (step === 'team') {
    stage.innerHTML = `<div class="hl-all">${groupHtml(0)}<h2 class="hl-title">🏆 명예의 전당에 이름을 올렸어요!</h2></div>`;
    say('');
    btns(ui.pick ? goBtn('photo', '📷 기념사진 보기') : goBtn('gift', '🎁 축하 선물 받기'));
    party(90);
  } else if (step === 'coin') {
    if (ui.pick) { go('photo'); return; }
    drawCoin(stage);
  } else if (step === 'balls') {
    if (ui.pick) { go('friend'); return; }
    stage.innerHTML = '<div class="hl-balls"></div>';
    drawBalls();
  } else if (step === 'friend') {
    const id = ui.pick;
    stage.innerHTML = `<div class="hl-solo is-mon" style="--glow:${GLOW[typesOf(id)[0]] || '#ffe082'}"><i class="hl-halo"></i><span class="hl-show" data-fig="${id}"></span><i class="hl-podium"></i>`
      + `<div class="hl-plate"><span class="hl-tag">🏆 환상의 포켓몬</span><h2 class="hl-title">${esc(iga(koOf(id)))} 친구가 됐어요!</h2>`
      + `<span class="hl-type">${ui.preview ? '미리 보기라 저장하지 않았어요' : '🎒 내 포켓몬에 🏆 표시와 함께 있어요'}</span></div></div>`;
    say('');
    btns(goBtn('photo', '📷 기념사진 찍기'));
    party(70);
  } else if (step === 'photo') {
    const cup = !ui.preview && Number((getProfileSnapshot().items || {})[TROPHY_ID]) > 0;
    stage.innerHTML = `<figure class="hl-photo"><div class="hl-pic">${groupHtml(ui.pick)}</div><figcaption>🏆 명예의 전당 <span>${dayText(ui.shot.at)}</span></figcaption><i class="hl-flash"></i></figure>`;
    say(ui.had && ui.pick && !ui.fresh ? '' : cup || ui.preview ? '🏠 집 서랍에 🏆 트로피가 있어요 — 방에 놓고 누르면 여기에 다시 올 수 있어요' : '오늘을 사진으로 남겼어요!');
    btns(goBtn('end', '🎉 좋아요!'));
    sfx.tick();
  }
  fillFigs();
  later(focusFirst, 30);
}
/** 저절로 다음 포켓몬으로 — 화면이 꺼졌거나 새 판 창이 위에 떠 있으면 기다린다(못 보고 지나가지 않게) */
function autoNext() {
  if (document.hidden || dialogUp()) { later(autoNext, 1000); return; }
  onDo('next');
}

function onDo(what) {
  if (!ui.open || ui.busy) return;
  sfxUnlock();
  if (what === 'enter') enter();
  else if (what === 'next') {
    if (ui.step === 'mon') ui.i += 1; else ui.i = 0;
    go(ui.i < ui.shot.team.length ? 'mon' : 'team');
  } else if (what === 'gift') { musicPlay(); go('coin'); }
  else if (what === 'again') { if (ui.saved === 'fail') { save(); go('coin'); } }
  else if (what === 'balls') go('balls');
  else if (what === 'back') { ui.choose = 0; drawBalls(); }
  else if (what === 'pick') confirmPick();
  else if (what === 'photo') { musicPlay(); go('photo'); }
  else if (what === 'end') closeHall();
}
function onStageTap(e) {
  if (!ui.open || ui.busy || performance.now() - ui.goAt < FRESH_MS) return;
  if (ui.step === 'door' && e.target.closest('.hl-door')) { onDo('enter'); return; }
  if (ui.step !== 'balls') return;
  const b = e.target.closest('[data-ball]');
  if (!b) return;
  const id = Number(b.dataset.ball);
  if (!ui.shown.includes(id)) { ui.shown.push(id); ui.fresh = id; sfx.success(); drawBalls(); } else if (ui.shown.length >= HALL_MONS.length) { ui.choose = id; drawBalls(); }
}
/** 🚪 문이 열린다 */
function enter() {
  musicPlay();
  ui.busy = true;
  say('');
  btns('');
  const d = $q('.hl-door');
  if (d) d.classList.add('is-open');
  later(() => sfx.boom(), 80); // 그날 첫 누름이면 소리가 막 깨어나는 중이라 바로 부르면 안 난다
  later(() => go('me'), ui.box.classList.contains('is-calm') ? 200 : DOOR_MS);
}

// ───────────────────── 💰 · 몬스터볼 ─────────────────────

function drawCoin(stage) {
  const num = HALL_COINS.toLocaleString('ko-KR');
  const ok = ui.saved === 'ok';
  stage.innerHTML = `<div class="hl-coin${ok ? ' is-on' : ''}"><span class="hl-sack" aria-hidden="true">💰</span><b class="hl-num">${ok ? num : '…'}</b></div>`;
  if (!ok) {
    const bad = ui.saved === 'fail';
    say(bad ? '선물을 저장하지 못했어요 — 한 번 더 눌러 볼까요?' : '잠깐만요…');
    btns(bad ? goBtn('again', '🔁 한 번 더') : '');
    return;
  }
  say(ui.had ? `${num} 코인은 벌써 받았어요 — 다음 선물을 골라요!` : `축하 선물 — ${num} 코인을 받았어요!`);
  btns(goBtn('balls', '🎁 다음 선물'));
  if (!ui.had) sfx.success();
  if (ui.had || ui.box.classList.contains('is-calm')) return;
  // 숫자가 올라간다 — 읽어 주는 글(say)은 처음부터 다 된 값
  const n = $q('.hl-num');
  const seq = ui.seq;
  const t0 = performance.now();
  const tick = (t) => {
    if (seq !== ui.seq || ui.step !== 'coin' || !n.isConnected) return;
    const k = Math.min(1, Math.max(0, (t - t0) / 1100));
    n.textContent = Math.round(HALL_COINS * (1 - (1 - k) ** 3)).toLocaleString('ko-KR');
    if (k < 1) requestAnimationFrame(tick);
  };
  n.textContent = '0';
  requestAnimationFrame(tick);
  later(() => { n.textContent = num; }, 1400); // 그리기가 쉬어도(화면 꺼짐) 끝 값으로
}

const BALL_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#fff" stroke="#263238" stroke-width="5"/><path d="M6 50 A44 44 0 0 1 94 50 Z" fill="#e53935" stroke="#263238" stroke-width="5"/>'
  + '<path d="M6 50 H94" stroke="#263238" stroke-width="7"/><circle cx="50" cy="50" r="14" fill="#fff" stroke="#263238" stroke-width="6"/><path d="M22 30 A34 34 0 0 1 42 14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>';
function drawBalls() {
  const wrap = $q('.hl-balls');
  if (!wrap) return;
  const all = ui.shown.length >= HALL_MONS.length;
  wrap.classList.toggle('is-all', all); // 다 열면 세 카드 키를 맞춘다
  wrap.innerHTML = HALL_MONS.map((id, i) => {
    if (!ui.shown.includes(id)) return `<button type="button" class="hl-ball" data-ball="${id}" style="--k:${i}" aria-label="몬스터볼 ${i + 1}">${BALL_SVG}</button>`;
    return `<button type="button" class="hl-mon${ui.fresh === id ? ' is-new' : ''}${all ? ' is-pickable' : ''}${ui.choose === id ? ' is-chosen' : ''}" data-ball="${id}" aria-pressed="${ui.choose === id}">`
      + `<span class="hl-mart" data-fig="${id}"></span><b class="hl-mname">${esc(koOf(id))}</b><span class="hl-mtype">${esc(typeLine(id))}</span><span class="hl-mblurb">${esc(HALL_BLURB[id])}</span></button>`;
  }).join('');
  ui.fresh = 0;
  fillFigs();
  if (!all) { say(ui.shown.length ? '다른 몬스터볼도 열어 봐요!' : '환상의 포켓몬이 들어 있어요 — 몬스터볼을 눌러 봐요!'); btns(''); return; }
  if (!ui.choose) { say('누구랑 함께할까? 한 마리를 골라요!'); btns(''); return; }
  say(`${ro(koOf(ui.choose))} 할까요? 한 번 고르면 바꿀 수 없어요`);
  btns(sideBtn('back', '다시 볼게요') + goBtn('pick', `⭐ ${esc(koOf(ui.choose))}, 너로 정했다!`));
}
async function confirmPick() {
  const id = ui.choose;
  if (!id) return;
  if (ui.preview) { ui.pick = id; ui.fresh = id; go('friend'); return; }
  ui.busy = true;
  const seq = ui.seq;
  say('잠깐만요…');
  let r = null;
  try { r = await hallPick(id); } catch { r = null; }
  if (seq !== ui.seq) { drawChip(); return; } // 저장하는 사이 닫았다 — 홈 칩만 고쳐 그린다
  ui.busy = false;
  if (ui.pick) return; // 기다리는 사이 다른 창에서 고른 것으로 이미 넘어갔다
  const got = r && r.ok ? r.mon : r && r.why === 'done' ? r.pick : 0;
  if (!got) { say('저장이 안 됐어요 — 한 번 더 눌러 볼까요?'); return; }
  ui.pick = got;
  ui.fresh = got;
  sfx.levelUp();
  drawChip();
  go('friend');
}

// ───────────────────── 🎵 ─────────────────────

const M = { el: null, url: '', want: false, fade: 0 };
/** 곡을 준비한다 — 못 받으면 소리 없이 */
async function musicLoad(seq) {
  let b = null;
  try { b = await hallBlob(); } catch { b = null; }
  if (!b || seq !== ui.seq || !ui.open) return;
  musicDrop();
  M.url = URL.createObjectURL(b);
  M.el = new Audio(M.url);
  M.el.loop = true;
  M.el.volume = VOLUME;
  if (M.want) musicBack();
}
/** 튼다 — 단추를 누른 자리에서(소리 허락) · 이미 나오면 그대로 */
function musicPlay() {
  M.want = true;
  musicBack();
}
function musicBack() {
  if (!M.want || !M.el || document.hidden || !M.el.paused) return;
  const p = M.el.play();
  if (p && p.catch) p.catch(() => { /* 막혔으면 소리 없이 */ });
}
function musicHold() {
  if (M.el) M.el.pause();
}
function musicDrop() {
  if (M.fade) { clearInterval(M.fade); M.fade = 0; }
  if (M.el) M.el.pause();
  if (M.url) URL.revokeObjectURL(M.url);
  M.el = null;
  M.url = '';
}
/** 닫을 때 — 0.5초 동안 빠지고 비운다 */
function musicEnd() {
  M.want = false;
  const el = M.el;
  if (!el || el.paused) { musicDrop(); return; }
  const t0 = performance.now();
  clearInterval(M.fade);
  M.fade = setInterval(() => {
    const k = (performance.now() - t0) / 500;
    if (k >= 1 || document.hidden) { musicDrop(); return; }
    el.volume = VOLUME * (1 - k);
  }, 40);
}

// ───────────────────── 📊 부모 줄 ─────────────────────

/** 📊 🏆 카드 한 줄 (부모 화면만 · 비밀번호 뒤) */
export function hallStatusLine() {
  const e = hallOf(getProfileSnapshot().hall);
  if (!e.seen) return `레벨 100이 된 뒤 홈에 오면 저절로 열려요 (지금 레벨 ${getLevelInfo().level} · 아이 화면에는 그때까지 아무것도 안 보여요)`;
  const d = new Date(e.seen);
  return `본 날 ${d.getMonth() + 1}/${d.getDate()} · ${e.coin ? `💰 ${HALL_COINS.toLocaleString('ko-KR')} 받음` : '💰 아직'} · ${e.pick ? `고른 친구 ${koOf(e.pick)}` : '포켓몬은 아직 안 골랐어요'}`;
}
