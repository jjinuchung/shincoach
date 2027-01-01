// 🎂 생일 파티 화면 (v453 · 2026-12-16 아버님 「추천대로」) — 규칙·노래·불기 판정은 bday.js(순수) · 저장은 xp.bdaySeen·bdayPick(한 트랜잭션)
// 받기: 비공개 저장소 bday.BDAY_PATH를 📤 열쇠로 — 홈에 올 때 10분에 한 번까지 · 받은 것은 이 기기에 둔다(그날 인터넷이 없어도 열린다)
// 홈: 생일(또는 그 뒤 며칠 안)에 처음 오면 파티가 저절로 열린다 · 고르기 전에 닫으면 「🎁 생일 선물이 기다려요」 칩 · 그날은 「🎂 파티 다시 보기」
// 흐름: 🎉 축하 → 🎂 촛불 끄기(🎤 「후~」 또는 촛불 누르기) → 🎵 노래 + 포켓몬 친구들 → 🎁 상자 → 몬스터볼 셋 → 하나 고르기 → 💌 아빠·엄마 글 → 🎈 숨은 선물
// 📊(비밀번호 뒤) 「🎂 미리 보기」는 아무것도 저장하지 않는다
// 그림판은 처음 열 때 만들어 body에 붙이고, 닫으면 안을 비운다(v451 — 숨은 채 남지 않게) · 마이크·소리도 닫을 때 끈다
import { BDAY_PATH, BALLOON_ID, bdayConfOf, bdayNow, bdayEntry, callName, songLines, SONG, noteHz, blowStep } from './bday.js';
import { bdaySeen, bdayPick, getProfileSnapshot, getPartner, onProfileReload, ownedMonIds, profileLoading, profileReady } from './xp.js';
import { GIFT_IDS, ROSTER, characterUrl, artUrl, ensureArt } from './pokemon.js';
import { MON_TYPES } from './montypes.js';
import { TYPE_KO } from './journey.js';
import { lvOf } from './evolve.js';
import { sfx, unlock as sfxUnlock, unlockMusic, audioContext, sfxEnabled } from './sfx.js';
import { todayKey } from './track.js';
import { houseOf } from './house.js'; // 🎈 풍선은 집이 시작된 뒤에만 (순수)

/** 이 기기에 둔 받은 목록 · 받은 때 */
const KEY = { list: 'shincoach.bdayList', at: 'shincoach.bdayAt' };
/** 받기 간격 */
export const SYNC_MS = 10 * 60 * 1000;
/** 노래 한 박(초) */
export const BEAT_S = 0.5;
/** 선물 상자를 몇 번 눌러야 열리나 */
export const BOX_TAPS = 3;
/** 노래 때 케이크 둘레의 포켓몬 수(파트너 포함) */
const PALS_MAX = 6;
/** 전설 셋 한 줄 소개 — 원작 사실만(진우는 포켓몬 전문가) */
export const GIFT_BLURB = {
  485: '화산 동굴 깊은 곳에 사는 전설의 포켓몬',
  1002: '재앙의 보물 넷 가운데 하나인 전설의 포켓몬',
  894: '모든 포켓몬 가운데 가장 빠른 전설의 포켓몬',
};
const COLORS = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#c77dff', '#ff9f1c', '#ff70a6'];

const ui = {
  box: null, open: false, wired: false, seq: 0, step: '', conf: null, preview: false, onClose: null, lastFocus: null,
  candles: [], blow: null, mic: null, song: null, timers: [], taps: 0, shown: [], fresh: 0, choose: 0, picked: 0, deco: false, busy: false,
};
let autoDone = ''; // 이번에 켠 동안 저절로 연 생일 id — 저장이 실패해도 홈에 올 때마다 다시 열지 않게

const $q = (sel) => (ui.box ? ui.box.querySelector(sel) : null);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function load(k, d) {
  try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch { return d; }
}
function save(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; }
}
const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const koOf = (id) => (ROSTER.find((r) => r.id === Number(id)) || {}).ko || '';
/** 「○○이/가」 — 받침이 있으면 이 */
export function iga(name) {
  const s = String(name || '');
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  return `${s}${c >= 0 && c < 11172 && c % 28 ? '이' : '가'}`;
}
/** 「○○으로/로」 — 받침이 있으면 으로(ㄹ 받침은 로) */
export function ro(name) {
  const s = String(name || '');
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  const jong = c >= 0 && c < 11172 ? c % 28 : 0;
  return `${s}${jong && jong !== 8 ? '으로' : '로'}`;
}

// ───────────────────── 받기 · 설정 ─────────────────────

/** 받아 둔 설정 (없으면 null) */
export function confNow() {
  return bdayConfOf(load(KEY.list, []), GIFT_IDS);
}

/**
 * 받기 — 10분에 한 번까지(force면 바로) · 받은 목록이 있으면 받아 둔 것을 바꾼다 → 바뀌었으면 true
 * 빈 목록(파일이 아직 없음·인터넷 없음·열쇠 없음)이면 받아 둔 것을 그대로 — 그날 인터넷이 끊겨도 파티는 열린다
 */
export async function syncBday(force = false, deps = {}) {
  const now = (deps.now || Date.now)();
  const at = Number(load(KEY.at, 0)) || 0;
  if (!force && now - at >= 0 && now - at < SYNC_MS) return false;
  save(KEY.at, now);
  const readList = deps.readList || (async (p) => (await import('./upload.js')).readPrivateList(p));
  let list = [];
  try { list = await readList(BDAY_PATH); } catch { list = []; }
  if (!Array.isArray(list) || !list.length || !bdayConfOf(list, GIFT_IDS)) return false; // 쓸 만한 줄이 없으면 받아 둔 것을 그대로
  const before = JSON.stringify(load(KEY.list, []));
  save(KEY.list, list);
  return JSON.stringify(list) !== before;
}

// ───────────────────── 홈 칩 · 저절로 열기 ─────────────────────

/** 홈 맨 위 칸 — 없으면 만든다(index.html을 고치지 않게) */
function chipBox(doc = document) {
  let box = doc.getElementById('home-bday');
  if (box) return box;
  const main = doc.querySelector('#view-home .home-main');
  if (!main) return null;
  box = doc.createElement('div');
  box.id = 'home-bday';
  main.insertBefore(box, main.firstChild);
  box.addEventListener('click', (e) => { if (e.target.closest('.bd-chip')) openBday(); });
  return box;
}

/** 홈 칩 그리기 → 지금 상태('party'|'gift'|'again'|'') */
export function drawChip() {
  const box = chipBox();
  const conf = confNow();
  const st = bdayNow(conf, getProfileSnapshot(), todayKey());
  if (!box) return st;
  box.innerHTML = st === 'gift' ? '<button type="button" class="btn bd-chip is-gift">🎁 생일 선물이 기다려요!</button>'
    : st === 'again' || st === 'party' ? '<button type="button" class="btn bd-chip">🎂 생일 파티 다시 보기</button>' : '';
  return st;
}

/** 홈을 그릴 때마다 (home.renderHome) — 칩을 그리고, 생일에 처음이면 파티를 연다 · 받아 와서 바뀌면 다시 */
let chipWired = false;
export async function mountBday() {
  if (!chipWired) { chipWired = true; onProfileReload(() => { drawChip(); }); } // 다른 창에서 골랐으면 칩도
  // 프로필을 다 읽기 전이면 기다린다 — 빈 프로필로 보면 「아직 안 봤다」로 읽혀 켤 때마다 파티가 다시 열린다
  if (profileLoading()) { try { await profileReady(); } catch { return; } }
  const st = drawChip();
  maybeAuto(st);
  preloadArt();
  refillBalloon();
  let changed = false;
  try { changed = await syncBday(); } catch { changed = false; }
  if (changed) { maybeAuto(drawChip()); preloadArt(); }
}
/** 🏆 명예의 전당이 닫힌 뒤 — 그동안 미룬 파티가 있으면 (v490) */
export function bdayKick() {
  maybeAuto(drawChip());
}
function maybeAuto(st) {
  const conf = confNow();
  if (st !== 'party' || !conf || ui.open || autoDone === conf.id) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const home = document.getElementById('view-home');
  if (home && home.hidden) return; // 그새 다른 화면으로 갔다
  const hall = document.getElementById('hall');
  if (hall && !hall.hidden) return; // 🏆 명예의 전당을 보는 중 — 닫히면 bdayKick (v490)
  autoDone = conf.id;
  openBday();
}
/**
 * 🎈 파티를 봤는데 가방에 풍선이 없으면 하나 — 규칙(bdaySeenRule)이 판정 · 집이 시작된 뒤에만 · 한 번 켠 동안 한 번
 * ① 준 표시는 있는데 없음 = 백업을 되살리는 어떤 차례에서 가방만 옛것이 됐다(가구는 팔거나 줄 수 없다 — 🔍 Codex 281차 P2)
 * ② 집을 차리기 전에 파티를 봤다 = 그때는 못 줬다(🔍 Codex 282차 P2 — 생일이 지나면 파티가 다시 안 열려 받을 길이 없었다)
 */
let refilled = '';
function refillBalloon() {
  const conf = confNow();
  if (!conf || refilled === conf.id || ui.open) return;
  const p = getProfileSnapshot();
  const e = bdayEntry(p, conf);
  if (!e.seen || Number(p.items && p.items[BALLOON_ID]) > 0 || !houseOf(p).started) return;
  refilled = conf.id;
  bdaySeen(conf).then(() => drawChip(), () => null);
}
/** 생일 전부터 전설 셋 그림을 기기에 받아 둔다(그날 인터넷이 느려도 보이게) — 이번에 켠 동안 한 번 */
let preloaded = '';
function preloadArt() {
  const conf = confNow();
  if (!conf || preloaded === conf.id) return;
  preloaded = conf.id;
  for (const id of conf.mons) ensureArt(id).catch(() => null);
}

// ───────────────────── 판 만들기 · 열기 · 닫기 ─────────────────────

function ensureBox() {
  if (ui.box) return ui.box;
  let box = document.getElementById('bday');
  if (!box) {
    box = document.createElement('div');
    box.id = 'bday';
    box.className = 'bd';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '생일 파티');
    box.innerHTML = '<div class="bd-sky" aria-hidden="true"><svg class="bd-flags" viewBox="0 0 1000 70" preserveAspectRatio="none"></svg><div class="bd-balloons"></div><div class="bd-confetti"></div></div>'
      + '<button type="button" class="btn btn-icon bd-x" aria-label="닫기">✕</button>'
      + '<div class="bd-card"><p class="bd-pre" hidden>🔍 미리 보기 — 아무것도 저장하지 않아요</p><div class="bd-stage"></div><p class="bd-msg" aria-live="polite"></p><div class="bd-btns"></div></div>';
    document.body.appendChild(box);
  }
  ui.box = box;
  $q('.bd-x').addEventListener('click', () => closeBday());
  $q('.bd-btns').addEventListener('click', (e) => { const b = e.target.closest('button[data-do]'); if (b) onDo(b.dataset.do); });
  $q('.bd-stage').addEventListener('click', onStageTap);
  if (!ui.wired) {
    ui.wired = true;
    window.addEventListener('keydown', (e) => { if (ui.open && e.key === 'Escape') { e.preventDefault(); closeBday(); } });
    document.addEventListener('focusin', (e) => { if (ui.open && ui.box && !ui.box.contains(e.target)) focusFirst(); });
    // 다른 창에서 골랐으면 — 고르는 중이던 판을 고른 친구로
    onProfileReload(() => {
      if (!ui.open || ui.preview || !ui.conf) return;
      const e = bdayEntry(getProfileSnapshot(), ui.conf);
      if (e.pick && !ui.picked && (ui.step === 'gift' || ui.step === 'balls')) { ui.picked = e.pick; go('friend'); }
    });
  }
  return box;
}
function focusFirst() {
  const n = ui.box && (ui.box.querySelector('.bd-btns button') || ui.box.querySelector('.bd-stage button') || ui.box.querySelector('.bd-x'));
  if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
}

/**
 * 🎂 파티 열기 — opts.preview(📊 미리 보기 · 저장 안 함) · opts.onClose
 * 설정이 없으면(받기 전) 미리 보기만 본보기 설정으로 연다
 */
export function openBday(opts = {}) {
  const preview = !!opts.preview;
  let conf = confNow();
  if (!conf && preview) conf = { id: 'preview', date: todayKey(), name: '', from: '아빠·엄마', msg: '', mons: GIFT_IDS.slice(0, 3), candles: 3 };
  if (!conf) return false;
  ensureBox();
  if (ui.open) return true;
  ui.open = true;
  ui.seq += 1;
  ui.conf = conf;
  ui.preview = preview;
  ui.onClose = opts.onClose || null;
  ui.lastFocus = document.activeElement;
  ui.busy = false;
  ui.taps = 0;
  ui.shown = [];
  ui.fresh = 0;
  ui.choose = 0;
  ui.deco = false;
  const e = preview ? { pick: 0 } : bdayEntry(getProfileSnapshot(), conf);
  ui.picked = e.pick || 0;
  ui.box.hidden = false;
  ui.box.classList.toggle('is-calm', reduced());
  $q('.bd-pre').hidden = !preview;
  drawFlags();
  sfxUnlock();
  unlockMusic();
  go('hello');
  if (!preview) markSeen(conf, ui.seq);
  for (const id of conf.mons) ensureArt(id).catch(() => null);
  return true;
}
async function markSeen(conf, seq) {
  let r = null;
  try { r = await bdaySeen(conf); } catch { r = null; }
  if (seq !== ui.seq) return;
  if (r && r.ok && r.deco) ui.deco = true;
  drawChip();
}

/** 닫기 — 마이크·노래·시간 재기를 끄고 안을 비운다 */
export function closeBday() {
  if (!ui.open) return;
  ui.open = false;
  ui.seq += 1;
  stopMic();
  stopSong();
  for (const t of ui.timers) clearTimeout(t);
  ui.timers = [];
  ui.box.hidden = true;
  for (const sel of ['.bd-stage', '.bd-btns', '.bd-balloons', '.bd-confetti', '.bd-flags']) { const n = $q(sel); if (n) n.innerHTML = ''; }
  const msg = $q('.bd-msg'); if (msg) msg.textContent = '';
  ui.step = '';
  ui.conf = null;
  drawChip();
  // 🔥 연속 학습(v455) — 파티에서 고른 생일 기록으로 다시 세고, 파티 때문에 미룬 「🔥 N!」 축하를 이제 (🔍 Codex 286차 P2)
  import('./fireview.js').then((m) => m.fireKick()).catch(() => {});
  const back = ui.lastFocus;
  ui.lastFocus = null;
  const cb = ui.onClose;
  ui.onClose = null;
  if (back && typeof back.focus === 'function') { try { back.focus({ preventScroll: true }); } catch { /* 없음 */ } }
  if (cb) cb();
}
export function isBdayOpen() {
  return ui.open;
}

/** 이 판(seq)에서만 도는 시간 재기 */
function later(fn, ms) {
  const seq = ui.seq;
  const t = setTimeout(() => { ui.timers = ui.timers.filter((x) => x !== t); if (seq === ui.seq && ui.open) fn(); }, ms);
  ui.timers.push(t);
}
function say(text) {
  const m = $q('.bd-msg');
  if (m) m.textContent = text;
}
function btns(html) {
  const b = $q('.bd-btns');
  if (b) b.innerHTML = html;
}

// ───────────────────── 꾸밈: 깃발 · 풍선 · 꽃가루 ─────────────────────

function drawFlags() {
  const svg = $q('.bd-flags');
  if (!svg) return;
  let h = '<path d="M0 6 Q500 46 1000 6" fill="none" stroke="#8d6e63" stroke-width="3"/>';
  const n = 14;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (1000 / n);
    const t = x / 1000;
    const y = 6 + 4 * 40 * t * (1 - t); // 줄의 높이(이차 곡선)
    h += `<path d="M${x - 26} ${y} L${x + 26} ${y} L${x} ${y + 44} Z" fill="${COLORS[i % COLORS.length]}"/>`;
  }
  svg.innerHTML = h;
}
function balloons(n = 8) {
  const wrap = $q('.bd-balloons');
  if (!wrap || ui.box.classList.contains('is-calm')) return;
  let h = '';
  for (let i = 0; i < n; i++) {
    const c = COLORS[(i * 3) % COLORS.length];
    h += `<span class="bd-bal" style="--x:${5 + Math.round(Math.random() * 88)}%;--d:${(7 + Math.random() * 4).toFixed(1)}s;--w:${(Math.random() * 2.5).toFixed(1)}s;--c:${c}"></span>`;
  }
  wrap.innerHTML = h;
}
function confetti(n = 46) {
  const wrap = $q('.bd-confetti');
  if (!wrap || ui.box.classList.contains('is-calm')) return;
  let h = '';
  for (let i = 0; i < n; i++) {
    h += `<i style="--x:${Math.round(Math.random() * 100)}%;--d:${(2.2 + Math.random() * 1.8).toFixed(1)}s;--w:${(Math.random() * 0.8).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--c:${COLORS[i % COLORS.length]}"></i>`;
  }
  wrap.innerHTML = h;
  later(() => { const w = $q('.bd-confetti'); if (w) w.innerHTML = ''; }, 4600);
}

// ───────────────────── 단계 ─────────────────────

function go(step) {
  if (!ui.open) return;
  ui.step = step;
  stopMic();
  if (step !== 'song') stopSong();
  const stage = $q('.bd-stage');
  const conf = ui.conf;
  const who = callName(conf.name);
  if (step === 'hello') {
    stage.innerHTML = `<div class="bd-hello"><span class="bd-big" aria-hidden="true">🎉</span><h2 class="bd-title">${esc(who ? `${who}, 생일 축하해!` : '생일 축하해!')}</h2>`
      + '<p class="bd-sub">포켓몬 친구들이 생일 파티를 준비했어요!</p></div>';
    say('');
    // 전에 본 파티(고르기 전에 닫았거나 다시 보기)면 선물로 바로 갈 수도 — 촛불부터 다시 하지 않아도 되게
    const seen = ui.preview || bdayEntry(getProfileSnapshot(), conf).seen; // 📊 미리 보기도 선물로 바로 갈 수 있게
    btns('<button type="button" class="btn btn-primary bd-go" data-do="cake">🎂 케이크 보기</button>'
      + (seen ? `<button type="button" class="btn bd-go2" data-do="gift">${ui.picked ? '🎁 내 선물 보기' : '🎁 선물 열기'}</button>` : ''));
    balloons();
    confetti();
    sfx.levelUp();
  } else if (step === 'cake') {
    ui.candles = Array.from({ length: conf.candles }, () => true);
    stage.innerHTML = `<div class="bd-cakewrap">${cakeSvg(ui.candles)}</div>`;
    say('촛불을 「후~」 불어서 꺼 봐요! 촛불을 눌러도 꺼져요');
    btns('');
    startMic(ui.seq);
  } else if (step === 'song') {
    stage.innerHTML = `<div class="bd-party"><div class="bd-pals">${palsHtml()}</div><div class="bd-cakewrap is-small">${cakeSvg(ui.candles)}</div>`
      + `<ol class="bd-lyrics">${songLines(conf.name).map((l) => `<li>${esc(l)} ♪</li>`).join('')}</ol></div>`;
    say('');
    btns('<button type="button" class="btn bd-go2" data-do="sing">🎵 한 번 더</button><button type="button" class="btn btn-primary bd-go" data-do="gift">🎁 선물 열기</button>');
    playSong();
  } else if (step === 'gift') {
    if (ui.picked) { go('friend'); return; }
    ui.taps = 0;
    stage.innerHTML = `<button type="button" class="bd-box" aria-label="선물 상자">${boxSvg()}</button>`;
    say('선물 상자를 눌러 봐요!');
    btns('');
  } else if (step === 'balls') {
    if (ui.picked) { go('friend'); return; }
    stage.innerHTML = `<div class="bd-balls">${conf.mons.map((id, i) => ballHtml(id, i)).join('')}</div>`;
    say('몬스터볼 셋 — 하나씩 눌러서 열어 봐요!');
    btns('');
  } else if (step === 'friend') {
    const id = ui.picked;
    const ko = koOf(id);
    stage.innerHTML = `<div class="bd-friend"><span class="bd-ribbon" aria-hidden="true">🎀</span>${artImg(id, 'bd-fart')}`
      + `<h2 class="bd-title">${esc(`🎂 ${iga(ko)} ${who ? `${conf.name}의` : ''} 친구가 됐어요!`.replace('  ', ' '))}</h2>`
      + `<p class="bd-sub">${ui.preview ? '미리 보기라 저장하지 않았어요' : '🎒 내 포켓몬에 🎂 생일 표시와 함께 있어요'}</p>`
      + `<p class="bd-note">남은 친구들도 🔥 연속 학습을 이어 가면 만날 수 있어요</p></div>`;
    say('');
    btns(conf.msg ? '<button type="button" class="btn btn-primary bd-go" data-do="letter">💌 편지가 와 있어요</button>' : '<button type="button" class="btn btn-primary bd-go" data-do="more">🎈 다음</button>');
    confetti(30);
  } else if (step === 'letter') {
    stage.innerHTML = `<div class="bd-letter"><p class="bd-lfrom">💌 ${esc(iga(conf.from))} 보낸 말</p>`
      + `<p class="bd-ltext">${esc(conf.msg)}</p></div>`;
    say('');
    btns('<button type="button" class="btn btn-primary bd-go" data-do="more">💗 고마워요</button>');
    sfx.twinkle();
  } else if (step === 'more') {
    const items = [];
    const p = getProfileSnapshot();
    const hasBalloon = ui.deco || Number(p.items && p.items.f_balloon) > 0;
    if (hasBalloon || ui.preview) items.push('🏠 집 서랍에 🎈 생일 풍선이 들어 있어요 — 방에 놓아 봐요');
    items.push('🎒 내 포켓몬에서 새 친구를 파트너로 고를 수 있어요');
    if (ui.conf && !ui.preview && ui.conf.date === todayKey()) items.push('🎂 오늘은 홈에서 파티를 다시 볼 수 있어요');
    stage.innerHTML = `<div class="bd-more"><h2 class="bd-title">🎈 오늘의 숨은 선물</h2><ul>${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
    say('');
    btns('<button type="button" class="btn btn-primary bd-go" data-do="end">🎉 파티 끝!</button>');
  }
  later(focusFirst, 30);
}

function onDo(what) {
  if (ui.busy) return;
  sfxUnlock();
  if (what === 'cake') go('cake');
  else if (what === 'sing') { stopSong(); playSong(); }
  else if (what === 'gift') go('gift');
  else if (what === 'pick') confirmPick();
  else if (what === 'back') { ui.choose = 0; drawBalls(); }
  else if (what === 'letter') go('letter');
  else if (what === 'more') go('more');
  else if (what === 'end') closeBday();
}

function onStageTap(e) {
  if (!ui.open || ui.busy) return;
  if (ui.step === 'cake') {
    const c = e.target.closest('[data-candle]');
    if (c) blowOut(1, Number(c.dataset.candle));
    return;
  }
  if (ui.step === 'gift' && e.target.closest('.bd-box')) { tapBox(); return; }
  if (ui.step === 'balls') {
    const b = e.target.closest('[data-ball]');
    if (!b) return;
    const id = Number(b.dataset.ball);
    if (!ui.shown.includes(id)) { openBall(id); return; }
    if (ui.shown.length >= ui.conf.mons.length) { ui.choose = id; ui.fresh = 0; drawBalls(); }
  }
}

// ───────────────────── 🎂 케이크 · 촛불 ─────────────────────

/** 케이크 그림 — 촛불 n개(켜짐 true) · 촛불마다 누를 자리 */
export function cakeSvg(lit) {
  const n = lit.length;
  const x0 = 88;
  const x1 = 212;
  let candles = '';
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 150 : x0 + ((x1 - x0) * i) / (n - 1);
    const c = COLORS[(i * 2) % COLORS.length];
    candles += `<g class="bd-candle${lit[i] ? '' : ' is-out'}" data-candle="${i}">`
      + `<rect x="${x - 18}" y="16" width="36" height="84" fill="transparent"/>`
      + `<rect x="${x - 5}" y="58" width="10" height="38" rx="3" fill="${c}"/><rect x="${x - 5}" y="66" width="10" height="5" fill="#fff" opacity=".7"/><rect x="${x - 5}" y="80" width="10" height="5" fill="#fff" opacity=".7"/>`
      + `<line x1="${x}" y1="58" x2="${x}" y2="52" stroke="#5d4037" stroke-width="2"/>`
      + `<path class="bd-flame" d="M${x} 30 C${x + 9} 42 ${x + 7} 52 ${x} 53 C${x - 7} 52 ${x - 9} 42 ${x} 30 Z" fill="#ffb300"/>`
      + `<path class="bd-flame" d="M${x} 39 C${x + 4} 45 ${x + 3} 51 ${x} 51 C${x - 3} 51 ${x - 4} 45 ${x} 39 Z" fill="#fff59d"/>`
      + `<circle class="bd-smoke" cx="${x}" cy="44" r="5" fill="#cfd8dc"/></g>`;
  }
  return '<svg class="bd-cake" viewBox="0 0 300 260" role="img" aria-label="생일 케이크">'
    + '<ellipse cx="150" cy="238" rx="138" ry="16" fill="#e3e9f3"/>'
    + '<rect x="40" y="150" width="220" height="84" rx="14" fill="#f8bbd0"/>'
    + '<path d="M40 162 Q55 182 70 162 Q85 182 100 162 Q115 182 130 162 Q145 182 160 162 Q175 182 190 162 Q205 182 220 162 Q235 182 250 162 L260 162 L260 158 Q260 150 252 150 L48 150 Q40 150 40 158 Z" fill="#fff"/>'
    + '<rect x="40" y="204" width="220" height="10" fill="#f48fb1"/>'
    + '<rect x="70" y="96" width="160" height="62" rx="12" fill="#ffe0b2"/>'
    + '<path d="M70 106 Q82 122 94 106 Q106 122 118 106 Q130 122 142 106 Q154 122 166 106 Q178 122 190 106 Q202 122 214 106 Q222 118 230 106 L230 104 Q230 96 222 96 L78 96 Q70 96 70 104 Z" fill="#fff"/>'
    + '<circle cx="62" cy="152" r="9" fill="#e53935"/><circle cx="238" cy="152" r="9" fill="#e53935"/><circle cx="150" cy="190" r="8" fill="#e53935"/><circle cx="100" cy="192" r="6" fill="#43a047"/><circle cx="200" cy="192" r="6" fill="#43a047"/>'
    + candles + '</svg>';
}
/** 촛불 끄기 — k개(왼쪽부터 켜진 것) 또는 그 촛불(i) */
function blowOut(k, i) {
  if (ui.step !== 'cake') return;
  let n = 0;
  if (Number.isInteger(i) && i >= 0 && i < ui.candles.length) {
    if (ui.candles[i]) { ui.candles[i] = false; n = 1; }
  } else {
    for (let j = 0; j < ui.candles.length && n < k; j++) if (ui.candles[j]) { ui.candles[j] = false; n += 1; }
  }
  if (!n) return;
  sfx.whoosh();
  ui.candles.forEach((on, j) => { const g = $q(`[data-candle="${j}"]`); if (g) g.classList.toggle('is-out', !on); });
  if (ui.candles.every((on) => !on)) {
    stopMic();
    ui.busy = true;
    say('와아! 촛불을 다 껐어요! 🎉');
    confetti();
    sfx.boom();
    later(() => { ui.busy = false; go('song'); }, 1400);
  }
}

// 🎤 「후~」 — 마이크 소리 크기로(bday.blowStep) · 못 열면 누르기만 · 단계가 바뀌거나 닫으면 바로 끈다
async function startMic(seq) {
  const md = typeof navigator !== 'undefined' && navigator.mediaDevices;
  if (!md || typeof md.getUserMedia !== 'function') return;
  // 기다림을 끊지 않는다 — 허락 창이 오래 떠 있어도 촛불은 누르면 꺼지고, 늦게 허락되면 아래에서 그때 단계를 보고 쓰거나 바로 끈다
  // (4초로 끊었더니 늦게 온 마이크를 아무도 안 꺼서 켜진 채 남았다 — 🔍 Codex 281차 P1)
  let stream = null;
  try { stream = await md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch { stream = null; }
  if (!stream) return;
  if (seq !== ui.seq || ui.step !== 'cake' || !ui.open) { stream.getTracks().forEach((t) => t.stop()); return; }
  unlockMusic();
  const c = audioContext();
  if (!c) { stream.getTracks().forEach((t) => t.stop()); return; }
  let src = null;
  let an = null;
  try {
    src = c.createMediaStreamSource(stream);
    an = c.createAnalyser();
    an.fftSize = 1024;
    src.connect(an); // 스피커로는 잇지 않는다(울림 없게)
  } catch { stream.getTracks().forEach((t) => t.stop()); return; }
  const buf = new Float32Array(an.fftSize);
  ui.mic = { stream, src, raf: 0 };
  ui.blow = null;
  const ear = $q('.bd-ear');
  if (!ear) { const s = $q('.bd-cakewrap'); if (s) s.insertAdjacentHTML('beforeend', '<span class="bd-ear">🎤 듣고 있어요</span>'); }
  let last = performance.now();
  const tick = (t) => {
    if (!ui.mic || seq !== ui.seq || ui.step !== 'cake') return;
    an.getFloatTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const r = blowStep(ui.blow, Math.sqrt(sum / buf.length), t - last);
    last = t;
    ui.blow = r.st;
    if (r.out > 0) blowOut(r.out);
    if (ui.mic) ui.mic.raf = requestAnimationFrame(tick);
  };
  ui.mic.raf = requestAnimationFrame(tick);
}
function stopMic() {
  const m = ui.mic;
  ui.mic = null;
  ui.blow = null;
  if (!m) return;
  try { cancelAnimationFrame(m.raf); } catch { /* 없음 */ }
  try { m.src.disconnect(); } catch { /* 없음 */ }
  try { m.stream.getTracks().forEach((t) => t.stop()); } catch { /* 없음 */ }
}

// ───────────────────── 🎵 노래 · 친구들 ─────────────────────

/** 케이크 둘레 친구들 — 파트너 먼저 · 그다음 레벨 높은 차례 · 그림이 기기에 있는 것만 */
export function palIds(owned, partner, levelOf, hasArt, max = PALS_MAX) {
  const out = [];
  if (partner && hasArt(partner)) out.push(partner);
  const rest = (owned || []).filter((id) => id !== partner && hasArt(id)).sort((a, b) => levelOf(b) - levelOf(a) || a - b);
  for (const id of rest) { if (out.length >= max) break; out.push(id); }
  return out;
}
function palsHtml() {
  const p = getProfileSnapshot();
  const url = (id) => characterUrl(id) || artUrl(id);
  const ids = palIds(ownedMonIds(), getPartner(), (id) => lvOf(p.mons && p.mons[id]), (id) => !!url(id));
  if (!ids.length) return '<span class="bd-pal is-none" aria-hidden="true">🎈</span>';
  return ids.map((id, i) => `<span class="bd-pal" style="--k:${i}"><span class="bd-hat" aria-hidden="true"></span><img src="${esc(url(id))}" alt="${esc(koOf(id))}" draggable="false"></span>`).join('');
}
function playSong() {
  stopSong();
  unlockMusic();
  const c = sfxEnabled() ? audioContext() : null; // ⚙ 효과음을 껐으면 노래도 소리 없이(가사·파티는 그대로 — 🔍 Codex 281차 P2)
  const lines = Array.from(ui.box.querySelectorAll('.bd-lyrics li'));
  const nodes = [];
  let t = 0;
  const t0 = c ? c.currentTime + 0.15 : 0;
  SONG.forEach((line, li) => {
    const start = t;
    later(() => { lines.forEach((n, j) => n.classList.toggle('is-on', j === li)); }, Math.round(start * 1000) + 150);
    for (const [name, beats] of line) {
      const dur = beats * BEAT_S;
      if (c) {
        try {
          const hz = noteHz(name);
          const o = c.createOscillator();
          const o2 = c.createOscillator();
          const g = c.createGain();
          o.type = 'triangle';
          o2.type = 'sine';
          o.frequency.value = hz;
          o2.frequency.value = hz * 2;
          const a = t0 + t;
          g.gain.setValueAtTime(0.0001, a);
          g.gain.exponentialRampToValueAtTime(0.16, a + 0.03);
          g.gain.exponentialRampToValueAtTime(0.06, a + Math.max(0.08, dur * 0.6));
          g.gain.exponentialRampToValueAtTime(0.0001, a + dur * 0.95);
          const g2 = c.createGain();
          g2.gain.value = 0.25;
          o.connect(g);
          o2.connect(g2).connect(g);
          g.connect(c.destination);
          o.start(a);
          o2.start(a);
          o.stop(a + dur);
          o2.stop(a + dur);
          nodes.push(o, o2);
        } catch { /* 소리 없이 가사만 */ }
      }
      t += dur;
    }
  });
  later(() => { lines.forEach((n) => n.classList.remove('is-on')); confetti(24); }, Math.round(t * 1000) + 300);
  ui.song = { nodes };
}
function stopSong() {
  const s = ui.song;
  ui.song = null;
  if (!s) return;
  for (const o of s.nodes) { try { o.stop(); } catch { /* 이미 끝남 */ } }
}

// ───────────────────── 🎁 선물 ─────────────────────

function boxSvg() {
  return '<svg viewBox="0 0 200 200" aria-hidden="true"><rect x="30" y="80" width="140" height="100" rx="8" fill="#4d96ff"/>'
    + '<rect x="22" y="62" width="156" height="30" rx="6" fill="#6aa9ff"/><rect x="90" y="62" width="20" height="118" fill="#ffd93d"/>'
    + '<path d="M100 62 C70 30 50 40 62 58 C70 66 90 64 100 62 Z" fill="#ff6b6b"/><path d="M100 62 C130 30 150 40 138 58 C130 66 110 64 100 62 Z" fill="#ff6b6b"/>'
    + '<circle cx="100" cy="62" r="9" fill="#ff8e8e"/><circle cx="55" cy="125" r="6" fill="#fff" opacity=".6"/><circle cx="145" cy="150" r="6" fill="#fff" opacity=".6"/></svg>';
}
function tapBox() {
  ui.taps += 1;
  const b = $q('.bd-box');
  if (b) { b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); }
  sfx.plop();
  if (ui.taps < BOX_TAPS) { say(ui.taps === 1 ? '움직였어요! 한 번 더!' : '거의 열려요! 한 번 더!'); return; }
  ui.busy = true;
  say('짜잔!');
  sfx.boom();
  confetti();
  later(() => { ui.busy = false; go('balls'); }, 900);
}
function typeLine(id) {
  return (MON_TYPES[id] || []).map((t) => TYPE_KO[t] || t).join('·');
}
function artImg(id, cls) {
  const url = artUrl(id) || characterUrl(id);
  return url ? `<img class="${cls}" src="${esc(url)}" alt="${esc(koOf(id))}" draggable="false">` : `<span class="${cls} is-none" aria-hidden="true">✨</span>`;
}
function ballHtml(id, i) {
  const open = ui.shown.includes(id);
  const all = ui.shown.length >= ui.conf.mons.length;
  const chosen = ui.choose === id;
  if (!open) {
    return `<button type="button" class="bd-ball" data-ball="${id}" style="--k:${i}" aria-label="몬스터볼 ${i + 1}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#fff" stroke="#263238" stroke-width="6"/><path d="M6 50 A44 44 0 0 1 94 50 Z" fill="#e53935" stroke="#263238" stroke-width="6"/><circle cx="50" cy="50" r="13" fill="#fff" stroke="#263238" stroke-width="6"/></svg></button>`;
  }
  return `<button type="button" class="bd-mon${ui.fresh === id ? ' is-new' : ''}${all ? ' is-pickable' : ''}${chosen ? ' is-chosen' : ''}" data-ball="${id}" aria-pressed="${chosen ? 'true' : 'false'}">`
    + `${artImg(id, 'bd-mart')}<b class="bd-mname">${esc(koOf(id))}</b><span class="bd-mtype">${esc(typeLine(id))}</span>`
    + `<span class="bd-mblurb">${esc(GIFT_BLURB[id] || '전설의 포켓몬')}</span></button>`;
}
function drawBalls() {
  const wrap = $q('.bd-balls');
  if (!wrap) return;
  wrap.innerHTML = ui.conf.mons.map((id, i) => ballHtml(id, i)).join('');
  const all = ui.shown.length >= ui.conf.mons.length;
  if (!all) { say('몬스터볼을 눌러서 열어 봐요!'); btns(''); return; }
  if (!ui.choose) { say('누구랑 함께할까? 한 마리를 골라요!'); btns(''); return; }
  say(`${ro(koOf(ui.choose))} 할까요? 한 번 고르면 바꿀 수 없어요`);
  btns(`<button type="button" class="btn bd-go2" data-do="back">다시 볼게요</button><button type="button" class="btn btn-primary bd-go" data-do="pick">⭐ ${esc(koOf(ui.choose))}, 너로 정했다!</button>`);
}
function openBall(id) {
  ui.shown.push(id);
  sfx.success();
  ui.fresh = id; // 방금 연 카드만 「뿅」 — 다시 그릴 때 다른 카드가 또 움직이지 않게
  drawBalls();
  ui.fresh = 0;
  // 그림이 늦게 왔으면 받는 대로 바꿔 끼운다
  if (!artUrl(id) && !characterUrl(id)) ensureArt(id).then(() => { if (ui.open && ui.step === 'balls') drawBalls(); }).catch(() => null);
}
async function confirmPick() {
  const id = ui.choose;
  if (!id || ui.busy) return;
  if (ui.preview) { ui.picked = id; go('friend'); return; }
  ui.busy = true;
  const seq = ui.seq;
  say('잠깐만요…');
  let r = null;
  try { r = await bdayPick(ui.conf, id); } catch { r = null; }
  if (seq !== ui.seq) return;
  ui.busy = false;
  if (r && r.ok) { ui.picked = r.mon; sfx.levelUp(); go('friend'); drawChip(); return; }
  if (r && r.why === 'done' && r.pick) { ui.picked = r.pick; go('friend'); drawChip(); return; } // 다른 창에서 이미 골랐다
  say('저장이 안 됐어요 — 한 번 더 눌러 볼까요?');
}

// ───────────────────── 📊 아버님 줄 ─────────────────────

/** 📊 🎂 카드 한 줄 — 받은 설정·본 때·고른 친구 (부모 화면만 · 비밀번호 뒤) */
export function bdayStatusLine() {
  const conf = confNow();
  if (!conf) return '아직 생일 설정을 받지 않았어요 — 열쇠가 있고 인터넷이 되면 홈에 갈 때 받아요 (미리 보기는 본보기로 열려요)';
  const p2 = (n) => String(n).padStart(2, '0');
  const fmt = (t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const [, m, d] = conf.date.split('-').map(Number);
  const e = bdayEntry(getProfileSnapshot(), conf);
  const parts = [`받은 설정: ${m}/${d} · 선물 후보 ${conf.mons.map(koOf).join('·')} · 촛불 ${conf.candles}개${conf.msg ? ' · 축하 글 있음' : ''}`];
  parts.push(e.seen ? `파티 본 때 ${fmt(e.seen)}` : '파티: 아직');
  if (e.pick) parts.push(`고른 친구 ${koOf(e.pick)}${e.at ? ` (${fmt(e.at)})` : ''}`);
  else if (e.seen) parts.push('선물은 아직 안 골랐어요');
  return parts.join(' · ');
}
