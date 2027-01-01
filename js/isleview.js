// 🏝️ 섬 탐험 화면 (v456) — 홈 띠 · 겹친 창 #il-isle(낚시터처럼 body에 붙는다) · 캔버스 하나 · 동굴·등대·지도·친구 고르기는 창 안의 카드
// 규칙·저장은 isle.js(+ xp.houseDo) · 세계·움직임은 isleworld.js · 그림은 isleart.js
// 하루 20분은 낚시터와 같은 셈(화면이 보이고 2분 안에 손댄 때만 — fishing.activeStep) · 아이 화면에 남은 시간·수는 쓰지 않는다(하늘이 저물 뿐)
// 문제는 낚시터와 같은 원천(journeyview.loadSources · lakeview.asker) · 요즘 덜 한 과목이 더 자주(sharesOf) · 틀려도 잃는 것 없음
import { getDaily, applyDailyDelta, listDaily } from './db.js';
import { clockDay, limitConf } from './timelimit.js';
import { getProfileSnapshot, profileReady, profileLoading, onProfileReload, nonsulDoneDayMap, isleShell, isleCave, isleDone, isleSpot, islePick, isleMates } from './xp.js';
import { isleBossAnswer, isleBossTake, isleBossGiveBack, isleBossHeld, catchAttempt, getLevelInfo, inventory } from './xp.js'; // 🏆 지킴이 대결·🎯 잡기 (v476)
import { ROSTER, loadCharacters, characterUrl, artUrl, ensureArt, isUnlocked } from './pokemon.js';
import { openCatch, isCatchOpen, closeCatch } from './catch.js';
import { bgmState } from './bgm.js';
import { holdStore, refundOutcome, newRid } from './throwhold.js'; // 🎯 뺀 기회 장부 (피아노·국어와 같은 도구)
import { dayNum } from './korean.js';
import { haveOf } from './evolve.js';
import { SUBJECTS, pickSubject, askOrder, activeStep, dayLeftSec, weatherOf } from './fishing.js';
import { asker, sharesOf, dailyQueue, canListen } from './lakeview.js';
import { lvFor } from './lakelevel.js';
import { setScene } from './blackbox.js';
import { sfx } from './sfx.js';
import { avatarOf } from './avatar.js';
import { avatarSvg } from './avatarart.js';
import { isleOf, heartsOf, stMaxOf, shellSlots, pendingPicks, partnerIn, matesNow, powerMon, typesOf, ownedIds, isleMinOf, ISLE_Q, ISLE_AT, ISLE_DAY, SPOTS, SET } from './isle.js';
import { caveOpen, bossToday, bossHearts, guardianOf, BOSS_HP } from './isle.js'; // 🧩 날마다 잠기는 동굴 · 🏆 오늘의 지킴이 (v476)
import { VW, VH, WALK, NEAR, walkOf, climbOf, isleIdOf, gustAt, colIn, groundAt, landAt, walkStart, stepWalk, hop, doorAt, spotAt, atCliff, climbStart, ledgeAt, climbDir, stepClimb, vineSeen, climbCam, walkCam, pushStart, pushMove, pushDone, PUSH, PUSH_T } from './isleworld.js';
import { GIANT_HP, DAILY_CAVES } from './isle.js'; // 🌀 태풍 섬 (v483)
import { paletteOf, drawWalk, drawClimb } from './isleart.js';
import { drawStorm, drawGiant } from './islestorm.js'; // 🌀 태풍 섬 그림 (v483)
import { holdHome } from './homefree.js';
import { isleMusicStart, isleMusicStop, isleMusicWake, toggleIsleMusic, isleMusicOn, isleMusicAllowed, isleJingle } from './islebgm.js'; // 🎵 섬 음악 (v457)
import { voiceSoon } from './voicehold.js'; // 🔊 낱말을 읽기 전에 음악이 먼저 빠지게 (v491)

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; };
const nz = (v) => Math.max(0, Math.floor(Number(v) || 0));
const monKo = (id) => { const r = ROSTER.find((x) => x.id === Number(id)); return r ? r.ko : '친구'; };
const monUrl = (id) => { try { return characterUrl(id) || artUrl(id) || ''; } catch { return ''; } };
const jong = (w) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 !== 0; };
const ga = (w) => `${w}${jong(w) ? '이' : '가'}`;
const eul = (w) => `${w}${jong(w) ? '을' : '를'}`;
const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** 오늘 날 번호 — 섬 규칙(isle.js)이 트랜잭션 안에서 쓰는 것과 같은 셈(dayNum) */
const dayNo = () => dayNum(Date.now());
/** 🏆 오늘의 지킴이 — 오늘 대결을 시작했으면 그 포켓몬, 아니면 그날 고르기(아직 안 데리고 있는 포켓몬 먼저 · 레벨에 열린 것) · 없으면 0 (v476) */
function guardianNow(p = getProfileSnapshot()) {
  const isle = isleOf(p && p.isle);
  const day = dayNo();
  const b = bossToday(isle, day);
  if (b && b.id) return b.id;
  let lv = 1;
  try { lv = getLevelInfo().level || 1; } catch { lv = 1; }
  return guardianOf(day, (id) => haveOf(((p && p.caught) || {})[id], ((p && p.mons) || {})[id]) > 0, (id) => isUnlocked(id, lv));
}
/** 자리 이름 (지도) */
export const SPOT_KO = { w_beach: '해변', w_cave1: '수수께끼 동굴', w_cliff: '절벽 아래', w_top: '절벽 위 들판', w_cave2: '바위 밀기 동굴', w_rock: '모닥불 바위', w_light: '등대', w_cave3: '등대 옆 동굴', w_dock: '나루터',
  t_dock: '태풍 나루터', t_cave1: '수수께끼 동굴', t_giant: '돌탑 길', t_cliff: '높은 절벽 아래', t_top: '높은 절벽 위', t_cave2: '바위 밀기 동굴', t_rock: '회오리 바위', t_rock2: '둘째 회오리 바위', t_bell: '하늘 종', t_port: '종 너머 나루터' };
/** 지도 위 그림 표시 (Emoji 12 이하) */
export const SPOT_ICON = { w_beach: '🏖️', w_cave1: '🧩', w_cliff: '🧗', w_top: '⛰️', w_cave2: '🧩', w_rock: '🔥', w_light: '💡', w_cave3: '🧩', w_dock: '⛵',
  t_dock: '⛵', t_cave1: '🧩', t_giant: '🗿', t_cliff: '🧗', t_top: '⛰️', t_cave2: '🧩', t_rock: '🌪️', t_rock2: '🌪️', t_bell: '🔔', t_port: '⛵' };
/** 섬 이름 (v483) */
export const ISLE_KO = { w: '바람 섬', t: '태풍 섬' };
const isleKo = () => ISLE_KO[(U && U.isleId) || 'w'];
/** 지금 섬의 땅·절벽 자료 */
const LAND = () => walkOf(U.isleId);
const ROCK = () => climbOf(U.isleId);
/** 🌀 오늘 하늘 종을 울렸나 — 울린 날은 태풍 섬이 잠잠하다(비·돌풍·번개 구름 없음) */
const stormOff = () => U.isle.cday.t_bell === dayNo();
/** 지금 비가 오나 — 태풍 섬은 잠잠한 날 말고 늘 · 바람 섬은 그날 날씨 */
const rainNow = () => (U.isleId === 't' ? !stormOff() : U.rain);
/** 💨 지금 돌풍 { warn, k } — 태풍 섬에서만 */
const NO_GUST = { warn: false, k: 0 };
const gustNow = () => (U.isleId === 't' && !stormOff() ? gustAt(U.t) : NO_GUST);
/** 이 섬의 🌿 덩굴 일 id */
const vineKey = () => (U.isleId === 't' ? 't_vine' : 'w_vine');
/** 수수께끼 문 자물쇠 수 */
export const LOCKS = 4;

// ───────────── 하루 시간 ─────────────
/** ⚙ 하루 탐험 분 (부모 설정 — timeLimitConf().isleMin · 비면 20) */
export function isleMinNow() {
  const c = (typeof limitConf === 'function' && limitConf()) || {};
  return isleMinOf(c.isleMin);
}
/** 오늘 남은 탐험 초 (그날 기록으로) */
export function isleLeft(daily) {
  return dayLeftSec(nz(daily && daily[ISLE_DAY.sec]), isleMinNow(), nz(daily && daily[ISLE_DAY.bonus]));
}

// ───────────── 홈 띠 ─────────────
let cardBox = null;
/** 홈 화면 띠 — box는 index.html #home-isle (홈을 그릴 때마다 부른다) */
export async function mountIsleCard(box) {
  cardBox = box || cardBox;
  const b = cardBox;
  if (!b) return;
  if (profileLoading()) { b.hidden = true; profileReady().then(() => mountIsleCard(b)).catch(() => {}); return; }
  let d = null;
  try { d = await getDaily(clockDay()); } catch { d = null; }
  const done = isleLeft(d) <= 0;
  const been = Object.keys(isleOf(getProfileSnapshot().isle).seen).length > 0;
  const card = el(done ? 'div' : 'button', `lk-home il-home${done ? ' is-closed' : ''}`);
  if (!done) { card.type = 'button'; card.addEventListener('click', () => { isleMusicWake(); openIsleNow().catch(() => {}); }); } // 🎵 누른 손길 안에서 소리 장치를 깨운다
  card.appendChild(el('span', 'lk-home-art il-home-art', '🏝️'));
  const body = el('span', 'lk-home-body');
  body.appendChild(el('b', 'lk-home-title', '섬 탐험'));
  body.appendChild(el('span', 'lk-home-sub', done ? '오늘 탐험은 끝 — 내일 또 와요' : been ? homeNews() : '바람 섬에 가 볼까요? 절벽을 오르고 방패연으로 날아요'));
  card.appendChild(body);
  b.replaceChildren(card);
  b.hidden = false;
}
onProfileReload(() => { if (cardBox && !isIsleOpen()) mountIsleCard(cardBox).catch(() => {}); });
/** 홈 띠 한 줄 — 등불을 켠 뒤엔 오늘의 지킴이 소식(날마다 바뀐다 · v476) · 셈 글 없음 */
function homeNews() {
  const p = getProfileSnapshot();
  const isle = isleOf(p.isle);
  if (!isle.done.w_lamp) return '바람 섬이 기다려요 — 이어서 탐험해요';
  if (!isle.seen.t_dock) return '⛵ 바람 섬 나루터의 나룻배가 새 섬으로 떠나요 — 🌀 태풍 섬!';
  const b = bossToday(isle, dayNo());
  if (b && b.r === 'w') return b.c ? '오늘 지킴이를 이겼어요 — 내일은 누가 올까?' : `오늘 지킴이 ${monKo(b.id)}에게 🎯 몬스터볼을 던지러 가요`;
  if (b && b.r === 'l') return '오늘 지킴이는 바람이 셌어요 — 내일 또 겨뤄요';
  const gid = guardianNow(p);
  return gid ? `🏆 오늘은 ${ga(monKo(gid))} 등대에 왔어요` : '바람 섬이 기다려요 — 이어서 탐험해요';
}

/** 🔒 오늘 +10분 (⚙ 설정 — 비밀번호 뒤) → 새 오늘 기록 */
export async function grantIsleTime() {
  const d = await applyDailyDelta(clockDay(), { [ISLE_DAY.bonus]: 10 });
  if (cardBox && !isIsleOpen()) mountIsleCard(cardBox).catch(() => {});
  return d;
}
/** ⚙ 아래 한 줄 (부모만 봄) — 오늘 탐험 분 · 과목마다 맞힘/낸 문제 */
export async function isleTodayLine(minutes) {
  let d = null;
  try { d = await getDaily(clockDay()); } catch { d = null; }
  const total = isleMinOf(minutes) + Math.min(60, nz(d && d[ISLE_DAY.bonus]));
  const KO = { math: '수학', english: '영어', korean: '국어', nonsul: '논술' };
  const q = SUBJECTS.map((s) => `${KO[s]} ${nz(d && d[ISLE_Q[s][1]])}/${nz(d && d[ISLE_Q[s][0]])}`).join(' · ');
  return `오늘 — 탐험 ${Math.floor(nz(d && d[ISLE_DAY.sec]) / 60)}분 / ${total}분${nz(d && d[ISLE_DAY.bonus]) ? ` (🔒 +${nz(d[ISLE_DAY.bonus])})` : ''} · 맞힘/낸 문제 ${q}`;
}

// ───────────── 창 ─────────────
let root = null;
let U = null; // 열려 있는 동안의 상태 (닫으면 null — 그림·이미지를 함께 놓는다)
let opening = false;
let sheetGen = 0;
const $r = (sel) => root.querySelector(sel);

/** 창이 열려 있나 */
export function isIsleOpen() {
  return !!root && !root.hidden;
}

function build() {
  if (root) return;
  root = el('div', 'il');
  root.id = 'il-isle';
  root.hidden = true;
  root.tabIndex = -1;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', '섬 탐험');
  const cv = el('canvas', 'il-cv');
  cv.setAttribute('aria-hidden', 'true');
  root.appendChild(cv);
  const hud = el('div', 'il-hud');
  const hl = el('div', 'il-hl');
  hl.appendChild(el('span', 'il-chip il-name', '🏝️ 바람 섬'));
  const hearts = el('span', 'il-hearts');
  hearts.setAttribute('aria-label', '하트');
  hl.appendChild(hearts);
  const shells = el('span', 'il-shells');
  shells.setAttribute('aria-label', '반짝 조개');
  hl.appendChild(shells);
  const hr = el('div', 'il-hr');
  const mu = btn('il-hb il-music', '🎵', () => { toggleIsleMusic(); if (U) U.hudKey = ''; });
  mu.setAttribute('aria-label', '음악');
  hr.appendChild(mu);
  hr.appendChild(btn('il-hb il-mapbtn', '🗺️ 지도', () => openMap()));
  hr.appendChild(btn('il-hb il-team', '🎒 친구', () => openTeam(false)));
  hr.appendChild(btn('il-hb il-x', '나가기', () => closeIsle()));
  hud.append(hl, hr);
  root.appendChild(hud);
  root.appendChild(el('div', 'il-mates'));
  const act = btn('il-act', '');
  act.hidden = true;
  act.addEventListener('click', () => { if (U && U.actFn) U.actFn(); try { root.focus({ preventScroll: true }); } catch { /* 무시 */ } });
  root.appendChild(act);
  const msg = el('p', 'il-msg off');
  msg.setAttribute('aria-live', 'polite');
  root.appendChild(msg);
  const sheet = el('div', 'il-sheet');
  sheet.hidden = true;
  root.appendChild(sheet);
  document.body.appendChild(root);
  // 손댄 때(하루 시간은 손댄 지 2분 안일 때만 센다)
  // 누를 때마다 소리 장치도 깨운다 — 다른 앱에 다녀와 잠들었으면 다음 따지기에서 음악이 돌아온다 (Codex 294 P2)
  root.addEventListener('pointerdown', () => { if (U) { U.touchAt = performance.now(); isleMusicWake(); } }, true);
  cv.addEventListener('pointerdown', (e) => {
    if (!U || U.sheet) return;
    if (U.pan >= 0) { U.pan = 99; return; }
    U.ptr = toScene(e);
    try { cv.setPointerCapture(e.pointerId); } catch { /* 무시 */ }
  });
  cv.addEventListener('pointermove', (e) => { if (U && U.ptr) U.ptr = toScene(e); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(ev, () => { if (U) U.ptr = null; });
  root.addEventListener('keydown', onKey);
  // 다시 그린 단추가 사라져 초점이 body로 빠져도 Tab·화살표·Esc는 창이 받는다 (Codex 291 P2)
  //  출처는 이벤트가 지나온 길로 — 창 안 처리기가 단추를 지워도 같은 키를 두 번 받지 않게 (Codex 292 P2)
  document.addEventListener('keydown', (e) => { if (U && !root.hidden && !e.composedPath().includes(root)) onKey(e); });
  // 키 떼기는 문서 전체에서 — 초점이 창 밖에 있어도 걷기가 멈춘다 · 창을 떠나면 다 뗀 것으로 (Codex 292 P2)
  document.addEventListener('keyup', (e) => { if (U && KEYS[e.code]) U.keys[KEYS[e.code]] = 0; });
  window.addEventListener('blur', () => { if (U) U.keys = { up: 0, down: 0, left: 0, right: 0 }; });
  window.addEventListener('resize', () => { if (U) U.sized = false; });
  document.addEventListener('visibilitychange', () => { if (U) U.last = 0; if (document.hidden) markAway(); else wakeCheck(); });
  window.addEventListener('blur', markAway);
  window.addEventListener('focus', wakeCheck); // 🎯 오래 떠났다 돌아오면 지킴이 예약을 다시 본다 (v476 Codex 342)
  setScene('il-isle', sceneLine);
}
const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
function onKey(e) {
  if (!U || isCatchOpen() || (catchSt && catchSt.checking)) return; // 🎯 잡기 창이 위에 떠 있으면(예약을 확인하느라 잠시 내린 동안도) Esc·Tab·화살표는 그 창 몫 (v476)
  U.touchAt = performance.now();
  isleMusicWake();
  if (e.key === 'Tab') { trapTab(e); return; } // 창 밖으로 초점이 나가지 않게 (Codex 290 P3)
  if (e.code === 'Escape') { e.preventDefault(); if (U.sheet) { if (U.sheet !== 'end') closeSheet(); } else closeIsle(); return; }
  if (U.sheet === 'push' && KEYS[e.code]) { e.preventDefault(); const k = KEYS[e.code]; pushStep(k === 'left' ? -1 : k === 'right' ? 1 : 0, k === 'up' ? -1 : k === 'down' ? 1 : 0); return; }
  if (U.sheet || (e.target !== root && e.target.tagName === 'BUTTON')) return;
  if (KEYS[e.code]) { U.keys[KEYS[e.code]] = 1; e.preventDefault(); } else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (U.actFn) U.actFn(); }
}
/** Tab — 떠 있는 카드(없으면 창) 안에서만 돈다 */
function trapTab(e) {
  const box = U.sheet ? $r('.il-sheet') : root;
  const f = [...box.querySelectorAll('button:not([disabled])')].filter((x) => x.offsetParent !== null && x.tabIndex !== -1);
  e.preventDefault();
  if (!f.length) return;
  const i = f.indexOf(document.activeElement);
  const next = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i < 0 || i === f.length - 1 ? 0 : i + 1);
  try { f[next].focus(); } catch { /* 무시 */ }
}
function toScene(e) {
  const r = root.querySelector('.il-cv').getBoundingClientRect();
  return { x: (e.clientX - r.left - U.ox) / U.K, y: (e.clientY - r.top - U.oy) / U.K };
}

/** 🛑 블랙박스 한 줄 — 「섬 탐험 안 어디였나」 (닫혀 있으면 '') */
export function sceneLine() {
  if (!U) return '';
  const where = U.scene === 'climb' ? '🧗 오르기' : U.P.st === 'glide' ? '🪁 날기' : U.P.st === 'carry' ? '💧 돌아가기' : '🚶 걷기';
  const sh = U.sheet ? ` · ${{ map: '🗺️ 지도', team: '🎒 친구', light: '💡 등대', boat: '⛵ 나룻배', giant: '🗿 와르르', bell: '🔔 하늘 종', boss: '🏆 지킴이', push: '🧩 바위 밀기', pick: '🐚 고르기', end: '🌅 끝' }[U.sheet] || '🧩 수수께끼'}` : '';
  return `🏝️ ${isleKo()} · ${where} x${Math.round(U.P.x)}${sh}`.slice(0, 80);
}

/** 🏝️ 열기 (홈 띠) — 오늘 시간이 남았을 때만 */
export async function openIsleNow() {
  if (opening || isIsleOpen()) return;
  opening = true;
  const ready = holdHome(); // 준비하는 사이 🏆·❄️ 창이 저절로 뜨지 않게 (v490)
  try {
    await profileReady();
    const day = clockDay();
    let d = null;
    try { d = await getDaily(day); } catch { d = null; }
    if (isleLeft(d) <= 0) { if (cardBox) mountIsleCard(cardBox).catch(() => {}); return; }
    await loadCharacters().catch(() => null);
    build();
    start(day, d);
  } finally { ready(); opening = false; }
}

function start(day, d) {
  const p = getProfileSnapshot();
  const isle = isleOf(p.isle);
  const sec = nz(d && d[ISLE_DAY.sec]);
  U = {
    day, d, used: sec * 1000, unsent: 0, total: (isleMinNow() + Math.min(60, nz(d && d[ISLE_DAY.bonus]))) * 60,
    touchAt: performance.now(), log: dayQueue(day), saveAt: 0, from: document.activeElement,
    isle, isleId: isleIdOf(isle.pos ? isle.pos.id : ''), giant: { t: -1, hit: 0, miss: 0 }, ring: 0, scene: 'walk', P: walkStart(isle.pos ? isle.pos.id : 'w_beach'), camX: 0, camY: 0,
    st: stMaxOf(isle), stMax: stMaxOf(isle), hearts: heartsOf(isle), pal: paletteOf(avatarOf(p).look), look: avatarOf(p).look,
    imgs: new Map(), parts: [], zard: null, helper: null, sheet: '', busy: new Set(), said: {}, msgT: 0, show: 0,
    rain: weatherOf(day).key === 'rain', lastSpot: '', fade: 1, t: 0, ended: false, ptr: null, keys: { up: 0, down: 0, left: 0, right: 0 },
    pan: isle.pos ? -1 : 0, locks: {}, push: null, src: undefined, days: null, shares: null, recent: [], ask: null,
    actKey: '', actFn: null, hudKey: '', teamKey: '', sized: false, K: 1, ox: 0, oy: 0, dpr: 1, last: 0, raf: 0, calm: reduce(),
  };
  if (U.calm) U.pan = -1;
  U.camX = walkCam(U.P);
  U.lastSpot = ''; // 첫 장면에서 선 자리도 가 본 곳으로 적는다(처음 해변이 지도에 빠지지 않게)
  root.hidden = false;
  try { root.focus({ preventScroll: true }); } catch { /* 무시 */ }
  hud();
  if (!isle.mates && ownedIds(p).length) openTeam(true);
  else say(isle.pos ? `${isleKo()}이에요! 가고 싶은 쪽을 누르고 있으면 걸어가요` : '바람 섬에 왔어요! 가고 싶은 쪽을 누르고 있으면 걸어가요', 4.5);
  U.raf = requestAnimationFrame(loop);
  isleMusicStart(musicProbe); // 🎵 섬 음악 (v457) — 장면은 musicProbe가 0.1초마다 알린다
  settleLostIsleCatch().then(() => settleIsleHolds()).catch(() => 0); // 🎯 지난번에 뺐는데 판정 전에 꺼진 지킴이 기회 — 돌려준다 (v476)
}
/** 🎵 지금 장면 — 동굴 카드(수수께끼·바위 밀기) · 오르기 · 날기(바다에서 돌아가는 동안도) · 들판 · 하루가 끝났으면 null(음악을 뺀다) */
function musicProbe() {
  if (!U || U.ended) return null;
  if (isCatchOpen() && bgmState().enabled) return null; // 🎯 지킴이 잡기 창은 제 음악이 있다 — 두 곡이 겹치지 않게 (v491)
  const sc = U.sheet && (U.sheet.startsWith('cave:') || U.sheet === 'push') ? 'cave' : U.scene === 'climb' ? 'climb' : U.P.st === 'glide' || U.P.st === 'carry' ? 'glide' : 'walk';
  return { scene: U.isleId === 't' && sc !== 'cave' ? (U.sheet === 'giant' ? 't_battle' : `t_${sc}`) : sc, rain: rainNow() }; // 태풍 섬은 제 곡으로 (v483)
}

/** 닫기 — 시간을 적고 그림을 놓는다(2 GB 태블릿 · 닫을 때 비우기) */
export function closeIsle() {
  if (!U) return;
  const me = U;
  U = null;
  cancelAnimationFrame(me.raf);
  sheetGen += 1;
  pushDraw = null;
  flushTime(me);
  me.log.flush().then(() => (cardBox ? mountIsleCard(cardBox) : null), () => (cardBox ? mountIsleCard(cardBox) : null)).then(() => {
    // 초점은 홈 띠로 (Codex 290 P3)
    const a = document.activeElement;
    if (cardBox && (!a || a === document.body)) { const b = cardBox.querySelector('button'); if (b) try { b.focus({ preventScroll: true }); } catch { /* 무시 */ } }
  }).catch(() => {});
  isleMusicStop();
  me.imgs.clear();
  me.parts = [];
  try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch { /* 무시 */ }
  const cv = $r('.il-cv');
  cv.width = 1;
  cv.height = 1;
  $r('.il-sheet').replaceChildren();
  $r('.il-sheet').hidden = true;
  $r('.il-mates').replaceChildren();
  root.hidden = true;
}

// ───────────── 말 ─────────────
function say(t, sec = 3.6) {
  if (!U) return;
  const m = $r('.il-msg');
  m.textContent = t;
  m.classList.remove('off');
  U.msgT = sec;
}
function once(key, t) { if (!U || U.said[key]) return; U.said[key] = 1; say(t); }

// ───────────── 포켓몬 그림 ─────────────
function imgOf(id) {
  if (!U || !id) return null;
  if (U.imgs.has(id)) return U.imgs.get(id);
  const im = new Image();
  U.imgs.set(id, im);
  const url = monUrl(id);
  if (url) im.src = url;
  else ensureArt(id).then((u) => { if (u) im.src = u; }).catch(() => {});
  return im;
}
/** 프로필 사본 — 매 장면마다 복사하지 않게 1초에 한 번 (저장한 뒤에는 바로 다시) */
function prof() {
  if (!U.profC || U.t - U.profAt > 1) { U.profC = getProfileSnapshot(); U.profAt = U.t; }
  return U.profC;
}
function team() {
  const p = prof();
  return [partnerIn(p), ...matesNow(p)].filter(Boolean);
}
const POWER_ICON = (id) => { const t = typesOf(id); return t.includes('fire') ? '🔥' : t.includes('grass') ? '🌿' : t.includes('water') ? '💧' : ''; };

// ───────────── 돌리기 ─────────────
function loop(now) {
  if (!U) return;
  const me = U;
  me.raf = requestAnimationFrame(loop);
  const rawMs = me.last ? Math.max(0, now - me.last) : 0;
  me.last = now;
  if (document.hidden) { me.last = 0; return; }
  const dt = Math.min(0.05, rawMs / 1000); // 움직임은 한 걸음 0.05초까지 · 하루 시간은 실제 흐른 시간(activeStep이 1초로 자름 — 느린 태블릿에서 덜 세지 않게 · Codex 290 P2)
  tickTime(rawMs, now);
  if (U !== me) return;
  if (!me.sheet && !me.ended) step(dt);
  if (U !== me) return;
  me.t += dt;
  for (const p of me.parts) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }
  me.parts = me.parts.filter((p) => p.l > 0);
  if (me.msgT > 0) { me.msgT -= dt; if (me.msgT <= 0) $r('.il-msg').classList.add('off'); }
  if (me.show > 0) me.show -= dt;
  draw(dt);
  hud();
}
/** 그날에 묶인 하루 기록 줄 — 자정을 넘겨도 다시 적는 옛 증분이 새 날로 가지 않게 (Codex 290 P2) */
const dayQueue = (day) => dailyQueue(applyDailyDelta, () => day);
/** 이 창이 센 초 가운데 아직 안 적은 것을 그날에 */
function flushTime(me) {
  const sec = Math.floor(me.unsent / 1000);
  if (sec > 0) { me.log.put({ [ISLE_DAY.sec]: sec }); me.unsent -= sec * 1000; }
}
/** 저장된 그날 기록으로 맞추기 — 다른 창이 쓴 시간·🔒 +10분까지 (Codex 290 P2) · 이 창이 센 것보다 적게 보지 않는다 */
function syncDay(me) {
  const day = me.day;
  getDaily(day).then((d) => {
    if (U !== me || me.day !== day || !d) return;
    me.used = Math.max(me.used, nz(d[ISLE_DAY.sec]) * 1000 + me.unsent);
    me.total = (isleMinNow() + Math.min(60, nz(d[ISLE_DAY.bonus]))) * 60;
  }).catch(() => {});
}
/** 자정 — 전날 남은 초는 전날에 · 새 날은 그날 저장된 기록에서 · 문제 차례는 새 날 것으로(원천은 그대로) */
function rollDay(me, today) {
  flushTime(me);
  me.log.flush();
  me.day = today;
  me.log = dayQueue(today);
  me.used = 0;
  me.unsent = 0;
  me.overAt = 0;
  me.total = isleMinNow() * 60;
  me.rain = weatherOf(today).key === 'rain';
  me.shares = null;
  me.ask = null;
  syncDay(me);
}
function tickTime(rawMs, now) {
  const me = U;
  const today = clockDay();
  if (today !== me.day) rollDay(me, today);
  const add = activeStep(rawMs, now - me.touchAt, !document.hidden);
  me.used += add;
  me.unsent += add;
  if (now - me.saveAt > 5000) {
    me.saveAt = now;
    flushTime(me);
    syncDay(me);
  }
  // 시간이 다 되면 내려앉은 뒤에 끝낸다 — 단 바람 기둥 곁을 오가며 계속 떠 있지 못하게, 다 된 뒤 15초가 지나면 날던 중이라도
  if (!me.ended && me.used / 1000 >= me.total) {
    if (!me.overAt) me.overAt = now;
    if (!(me.P.st === 'glide' || me.P.st === 'carry' || me.P.slide) || now - me.overAt > 15000) endDay();
  }
}
const dusk = () => Math.max(0, Math.min(1, (U.used / 1000 / U.total - 0.6) / 0.4));
const fireOn = () => !!U.isle.done.w_fire && (!U.zard || U.zard.t >= 1.15);
const vineProg = () => (U.isle.done[vineKey()] ? (U.helper ? Math.min(1, U.helper.t / 1.8) : 1) : 0);
const fireSeen = () => U.isleId === 'w' && WALK.fire > U.camX + 60 && WALK.fire < U.camX + VW - 60 && U.scene === 'walk';

function steerNow() {
  let s = U.keys.right - U.keys.left;
  if (U.ptr) { const d = U.ptr.x - (U.P.x - U.camX); s = Math.abs(d) > 40 ? Math.max(-1, Math.min(1, d / 320)) : 0; }
  return s;
}
function climbDirNow() {
  if (U.ptr) return climbDir(U.P, U.ptr.x, U.ptr.y + U.camY);
  const dx = U.keys.right - U.keys.left;
  const dy = U.keys.down - U.keys.up;
  if (!dx && !dy) return null;
  const l = Math.hypot(dx, dy);
  return { x: dx / l, y: dy / l };
}
function sparkle(x, y, c = '#fff3a8', n = 14) {
  for (let i = 0; i < n; i++) U.parts.push({ x, y: y - 14, vx: (Math.random() - 0.5) * 220, vy: -60 - Math.random() * 160, l: 0.8, c });
}

function step(dt) {
  if (U.pan >= 0) { U.pan += dt; if (U.pan >= 3.4) { U.pan = -1; } return; }
  if (U.scene === 'climb') { stepC(dt); return; }
  const P = U.P;
  if (U.ring > 0) U.ring = Math.max(0, U.ring - dt / 3);
  if (giantWaking(dt)) return;
  const L = LAND();
  const gust = gustNow();
  const ctx = { st: U.st, stMax: U.stMax, fire: fireOn(), t: U.t, gust: gust.k, block: L.giant && !U.isle.done.t_giant ? L.giant.block : 0, clear: U.isleId === 't' && stormOff() };
  const ev = stepWalk(P, steerNow(), dt, ctx);
  U.st = ctx.st;
  if (U.st < U.stMax) U.show = 1.2;
  if (ev.kite) say('방패연을 펼쳤어요! 가고 싶은 쪽을 누르고 있어요');
  if (gust.warn && P.st === 'glide') once('gustfly', '💨 잎이 날리면 곧 돌풍! 앞에서 세게 불어요');
  if (ev.zap) { say('⚡ 앗, 번개 구름! 아래로 밀렸어요 — 구름이 비킬 때 지나가요'); sparkle(P.x, P.y - 80, '#ffd23f', 16); try { sfx.whoosh(); } catch { /* 무시 */ } }
  if (ev.col) once(`col_${U.isleId}`, U.isleId === 't' ? '회오리를 타고 위로! 번개 구름을 잘 보고 떠나요' : '바람 기둥을 타고 위로!');
  if (ev.tired) once('tired', '기력이 다 됐어요. 살짝 내려앉아요');
  if (ev.splash) {
    sparkle(P.x, L.sea, '#e8f7ff', 16);
    const pal = partnerIn(prof());
    say(pal ? `풍덩! ${ga(monKo(pal))} 뛰어내린 곳으로 데려다줄게요` : '풍덩! 뛰어내린 곳으로 돌아가요');
    try { sfx.whoosh(); } catch { /* 무시 */ }
  }
  if (U.isleId === 't') {
    if (ev.landed === 'rock' || ev.landed === 'rock2') say('회오리가 다가올 때 올라타요. 쉬면 기력이 다시 차요');
    else if (ev.landed === 'far') once('tfar', '바다를 건넜어요! 저기 큰 종이 보여요');
  } else if (ev.landed === 'rock') say('바위 위에서 쉬면 기력이 다시 차요');
  else if (ev.landed === 'far') once('far', '등대 섬에 내렸어요! 등대를 찾아가요');
  if (!U.isle.done.w_fire && fireSeen()) once('fire', '바위 위에 모닥불 자리가 있어요. 🔥 친구를 눌러요');
  if (U.zard) {
    U.zard.t += dt;
    if (U.zard.t > 0.75 && U.zard.t < 1.25) for (let n = 0; n < 3; n++) U.parts.push({ x: WALK.fire + 62, y: 400, vx: -150 - Math.random() * 60, vy: 330 + Math.random() * 90, l: 0.5, c: Math.random() < 0.5 ? '#ff8a3d' : '#ffd23f' });
    if (U.zard.t >= 1.8) U.zard = null;
  }
  if (P.st === 'stand') {
    const sp = spotAt(P);
    if (sp && sp !== U.lastSpot) visitSpot(sp);
    for (const [id, x] of Object.entries(L.shells)) if (!U.isle.shells[id] && Math.abs(P.x - x) <= NEAR.shell) takeShell(id, x, groundAt(x, L));
    if (L.giant && !U.isle.done.t_giant && U.giant.t < 0 && P.x >= L.giant.wake) wakeGiant();
  } else if (P.st === 'glide' && L.sky) for (const [id, p] of Object.entries(L.sky)) if (!U.isle.shells[id] && Math.hypot(P.x - p.x, P.y - p.y) <= NEAR.sky) takeShell(id, p.x, p.y - 76);
  const want = walkCam(P);
  U.camX += (want - U.camX) * Math.min(1, dt * 2.6);
}
function stepC(dt) {
  const P = U.P;
  if (U.helper) { U.helper.t += dt; if (U.helper.t >= 2.4) U.helper = null; }
  const ctx = { st: U.st, stMax: U.stMax, vine: vineProg() >= 1, rain: rainNow(), rnd: Math.random, gust: gustNow().k };
  const ev = stepClimb(P, climbDirNow(), dt, ctx);
  U.st = ctx.st;
  if (U.st < U.stMax) U.show = 1.2;
  if (ev.slid) say('기력이 다 됐어요. 바위 턱까지 주르륵—', 2.6);
  if (ev.landed) say('바위 턱에서 쉬면 기력이 다시 차요');
  if (gustNow().warn) once('gustclimb', '💨 잎이 날려요! 돌풍이 불면 손을 떼고 꼭 붙어 있어요');
  if (ev.blown) once(`blown${Math.floor(U.t / 27)}`, '돌풍이에요! 손을 떼면 꼭 붙어 있을 수 있어요');
  if (ev.slip && U.isleId !== 't') say('미끄덩! 비 오는 날은 바위가 미끄러워요', 2.2);
  const R = ROCK();
  const stand = ledgeAt(P.x, P.y, R);
  if (stand && stand === R.ledges[1]) once('rest', '바위 턱에서 쉬면 기력이 다시 차요');
  if (stand && stand === R.ledges[R.ledges.length - 1] && !U.isle.done[vineKey()]) once('slab', '위쪽은 매끈한 바위예요. 🌿 친구가 덩굴을 키워 줄 수 있어요');
  if (stand) for (const [id, s] of Object.entries(R.shells)) if (!U.isle.shells[id] && Math.abs(P.x - s.x) <= NEAR.shell && Math.abs(P.y - s.y) < 4) takeShell(id, s.x, s.y);
  U.camY += (climbCam(P) - U.camY) * Math.min(1, dt * 4);
  if (ev.top) toTop();
}

// ───────────── 장면 바꾸기 ─────────────
function enterClimb() {
  U.scene = 'climb';
  U.P = climbStart(U.isleId);
  U.camY = climbCam(U.P);
  U.fade = 1;
  U.ptr = null;
  once('climb', '절벽을 꾹 눌러 봐요. 누른 쪽으로 올라가요. 떼면 매달려 있어요');
}
function toTop() {
  if (U.isleId === 't') { travel('t_top'); say('높은 절벽을 다 올랐어요! 저 끝에서 바다로 날아요'); return; }
  travel('w_top');
  say('절벽 위 들판이에요! 저 끝에서 방패연으로 날 수 있어요');
}
function travel(id) {
  U.isleId = isleIdOf(id);
  U.lastSpot = '';
  if (U.giant.hit < GIANT_HP) U.giant = { t: -1, hit: 0, miss: 0 };
  U.scene = 'walk';
  U.P = walkStart(id);
  U.camX = walkCam(U.P);
  U.fade = 1;
  U.ptr = null;
  U.st = U.stMax;
}
function doHop() {
  if (hop(U.P, fireOn(), U.t)) say('방패연을 펼쳤어요! 가고 싶은 쪽을 누르고 있어요');
}
function actNow() {
  const P = U.P;
  if (U.pan >= 0) return null;
  if (U.scene === 'climb') {
    const l = !P.slide && ledgeAt(P.x, P.y, ROCK());
    return l && l.ground ? ['↩ 절벽 아래로', () => { travel(U.isleId === 't' ? 't_cliff' : 'w_cliff'); }] : null;
  }
  if (P.st !== 'stand') return null;
  if (U.giant.t >= 0 && U.giant.t < WAKE_SEC) return null;
  if (atCliff(P)) return ['🧗 절벽 오르기', enterClimb];
  if (U.isleId === 't') return actStorm(P);
  const door = doorAt(P);
  if (door === 'w_cave1' || door === 'w_cave2' || door === 'w_cave3') return ['🧩 동굴 들어가기', () => openCave(door)];
  if (door === 'w_light') return ['💡 등대 들어가기', openLight];
  if (door === 'w_dock') return ['⛵ 나룻배 타기', openBoat];
  const land = landAt(P.x);
  if (land === 'rock') return ['🪁 날아오르기', doHop];
  if (land === 'main' && Math.abs(P.y - WALK.cliff.high) < 2 && P.x > 2150) return ['🪁 뛰어내리기', doHop];
  return null;
}

/** 🌀 태풍 섬의 단추 (v483) */
function actStorm(P) {
  const L = LAND();
  const door = doorAt(P);
  if (door === 't_dock') return ['⛵ 바람 섬으로', () => { travel('w_dock'); say('나룻배를 타고 바람 섬 나루터에 왔어요'); }];
  if (door === 't_port') return ['⛵ 처음 나루터로', () => { travel('t_dock'); say('나룻배를 타고 처음 나루터에 왔어요'); }];
  if (door === 't_cave1' || door === 't_cave2') return ['🧩 동굴 들어가기', () => openCave(door)];
  if (door === 't_bell') return ['🔔 하늘 종 앞으로', openBell];
  if (!U.isle.done.t_giant && P.x > L.giant.wake - 130 && P.x <= L.giant.block + 1 && U.giant.t >= WAKE_SEC) return ['⚔️ 와르르와 겨루기', openGiant];
  if (U.isle.done.t_giant && !U.isle.shells.t_giant && Math.abs(P.x - L.giant.x - GIANT_ASIDE) <= 110) return ['🗿 와르르와 인사하기', openGiantHello]; // 조개를 안 줍고 나왔어도 다시
  const land = landAt(P.x, L);
  if ((land === 'rock' || land === 'rock2') && colIn(L, P.x, { t: U.t })) return ['🌪️ 회오리에 올라타기', doHop];
  if (land === 'main' && Math.abs(P.y - L.cliff.high) < 2 && P.x > 2560) return ['🪁 뛰어내리기', doHop];
  return null;
}
/** ⛵ 나루터 나룻배 — 태풍 섬으로 · 처음 해변으로 (v483 · 12-25 아버님 「그 배로 다음 섬에」) */
function openBoat() {
  const card = openSheet('boat');
  card.appendChild(el('h3', 'il-title', '⛵ 나룻배를 타고 어디로 갈까요?'));
  card.appendChild(el('p', 'il-say', '🌀 태풍 섬은 비바람이 몰아치는 섬이에요. 바람 섬보다 훨씬 어려워요!'));
  const row = el('div', 'il-row');
  const go = btn('il-go', '🌀 태풍 섬으로', () => {
    const first = !U.isle.seen.t_dock;
    closeSheet();
    travel('t_dock');
    say(first ? '태풍 섬이에요! 섬 끝의 하늘 종을 울리면 태풍이 잠든대요' : '태풍 섬에 왔어요!', 4.5);
    if (first && !U.calm) U.pan = 0;
  });
  row.append(go, btn('il-go il-out', '🏖️ 처음 해변으로', () => { closeSheet(); travel('w_beach'); say('나룻배를 타고 처음 해변에 왔어요'); }));
  card.appendChild(row);
  card.appendChild(btn('il-go il-out', '↩ 내리기', () => closeSheet()));
  go.focus();
}

// ───────────── 🗿 돌탑 괴물 와르르 (v483 · 12-25 아버님 「바위에서 갑자기 바위 괴물이」) ─────────────
/** 비켜 준 와르르가 서 있는 자리(원래 자리에서 오른쪽으로) */
const GIANT_ASIDE = 70;
/** 바위 더미가 벌떡 일어서는 시간(초) */
const WAKE_SEC = 1.7;
function wakeGiant() {
  U.giant.t = U.calm ? WAKE_SEC : 0; // 움직임 줄이기면 벌써 일어선 채로
  U.ptr = null;
  U.keys = { up: 0, down: 0, left: 0, right: 0 };
  say('어? 바위가 움직여요…!', 2.2);
  try { sfx.whoosh(); } catch { /* 무시 */ }
  if (U.calm) openGiant();
}
/** 일어서는 동안 — 아이는 뒤로 물러서고 · 다 일어서면 겨루기 창 → 아직 일어서는 중인가 */
function giantWaking(dt) {
  const g = U.giant;
  if (g.t < 0 || g.t >= WAKE_SEC || U.isleId !== 't') return false;
  g.t += dt;
  const P = U.P;
  if (P.st === 'stand' && g.t > 0.4) { P.face = 1; P.x = Math.max(LAND().giant.wake - 90, P.x - 110 * dt); P.y = groundAt(P.x, LAND()); P.home = { x: P.x, y: P.y }; P.vx = 0; }
  if (Math.random() < 0.4) U.parts.push({ x: LAND().giant.x + (Math.random() - 0.5) * 150, y: 540, vx: (Math.random() - 0.5) * 160, vy: -120 - Math.random() * 120, l: 0.7, c: '#9a9ea8' });
  U.camX += (walkCam(P) - U.camX) * Math.min(1, dt * 2.6);
  if (g.t >= WAKE_SEC) openGiant();
  return true;
}
/** 섬에 그릴 와르르 — 비켜 준 뒤엔 길가에서 웃고 있다 */
function giantLook() {
  if (U.isle.done.t_giant) return { up: 1, hp: GIANT_HP, mood: 'happy', aside: GIANT_ASIDE };
  const t = U.giant.t;
  if (t < 0) return { up: 0 };
  return { up: Math.min(1, Math.max(0, (t - 0.5) / 0.9)), shake: t < 0.7 ? 1 : 0, hp: GIANT_HP - Math.min(GIANT_HP - 1, U.giant.hit), mood: 'awake' };
}
/** 창 안 와르르 그림 한 장 */
function giantPic(hp, mood) {
  const cv = el('canvas', 'il-giantcv');
  cv.width = 360;
  cv.height = 340;
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', '돌탑 괴물 와르르');
  const paint = (n, m) => { const C = cv.getContext('2d'); C.clearRect(0, 0, 360, 340); drawGiant(C, 180, 322, { up: 1, hp: n, mood: m }, 0, true, 1.12); };
  paint(hp, mood);
  return { cv, paint };
}
/** 와르르를 이긴 것 적기 — 마지막 답을 맞힌 그때 바로(「다음」을 안 누르고 나가도 남게 · Codex 354) → 적혔나 */
async function saveGiant(me) {
  let r = null;
  for (let t = 0; t < 3 && !(r && r.ok); t++) {
    try { r = await isleDone('t_giant'); } catch { r = null; }
    if (r && r.ok && r.isNew) me.log.put({ [ISLE_DAY.giantW]: 1 }); // 창이 닫혔어도 적는다
  }
  if (U === me && r && r.ok) { me.isle = isleOf(getProfileSnapshot().isle); me.isle.done.t_giant = me.isle.done.t_giant || dayNo(); }
  return !!(r && r.ok);
}
async function openGiant() {
  const me = U;
  const card = openSheet('giant');
  const g = sheetGen;
  const alive = () => U === me && sheetGen === g;
  const G = me.giant;
  if (G.miss >= heartsOf(me.isle)) { G.hit = 0; G.miss = 0; } // 다시 겨룸 — 처음부터
  card.classList.add('il-boss');
  card.appendChild(el('h3', 'il-title', '🗿 돌탑 괴물 와르르'));
  const pal = team()[0] || 0;
  const arena = el('div', 'il-bs il-bs-storm');
  const foe = el('div', 'il-bs-foe');
  const pic = giantPic(GIANT_HP - G.hit, 'awake');
  foe.appendChild(pic.cv);
  const mine = el('div', 'il-bs-me');
  if (pal) mine.appendChild(monPic('il-bs-mepic', pal));
  const hr = el('div', 'il-bs-hearts');
  hr.setAttribute('aria-label', '하트');
  mine.appendChild(hr);
  arena.append(mine, foe);
  card.appendChild(arena);
  const hearts = heartsOf(me.isle);
  let saving = null;
  const bars = () => { pic.paint(GIANT_HP - G.hit, G.hit >= GIANT_HP ? 'happy' : 'awake'); hr.textContent = '❤️'.repeat(Math.max(0, hearts - G.miss)) + '🤍'.repeat(Math.min(hearts, G.miss)); };
  bars();
  const qbox = el('div', 'il-qbox');
  card.appendChild(qbox);
  const out = btn('il-go il-out', '↩ 물러서기', () => closeSheet());
  card.appendChild(out);
  qbox.appendChild(el('p', 'il-say', '바위인 줄 알았는데 돌탑 괴물이었어요! 맞히면 돌이 하나씩 떨어져요.'));
  while (alive() && G.hit < GIANT_HP && G.miss < hearts) {
    const ready = await ensureSrc(me);
    if (!alive()) return;
    if (!ready) { qbox.replaceChildren(el('p', 'il-say', '문제를 꺼내지 못했어요 — 물러섰다 다시 와요')); return; }
    const found = nextQ(me, 2);
    if (!found) { G.hit = GIANT_HP; break; } // 낼 문제가 정말 없으면 그냥 비켜 준다(막다른 길이 없게)
    qbox.replaceChildren();
    const s = found.s;
    await askCard(qbox, found.q, {
      head: '⚔️ 와르르와 겨루기',
      okSay: pal ? `${monKo(pal)}의 공격! 돌이 하나 떨어졌어요!` : '명중! 돌이 하나 떨어졌어요!',
      next: '다음 →',
      nextNo: '다음 →',
      onAnswer: (good) => {
        me.log.put({ [ISLE_Q[s][0]]: 1, [ISLE_Q[s][1]]: good ? 1 : 0 });
        if (good) G.hit += 1; else G.miss += 1;
        if (G.hit >= GIANT_HP) saving = saveGiant(me);
        if (G.miss >= hearts && G.hit < GIANT_HP) me.log.put({ [ISLE_DAY.giantL]: 1 });
        if (U !== me) return;
        bars();
        if (good) { jolt(foe, 'il-hit'); try { sfx.success(); } catch { /* 무시 */ } } else jolt(mine, 'il-hurt');
      },
    }, alive);
    if (!alive()) return;
  }
  if (!alive()) return;
  qbox.replaceChildren();
  if (G.hit < GIANT_HP) {
    qbox.appendChild(el('p', 'il-say', '💨 와르르의 돌바람이 셌어요! 잃은 것은 없어요. 숨을 고르고 또 겨뤄 봐요.'));
    const again = btn('il-go il-boss-go', '⚔️ 다시 겨루기', () => { G.hit = 0; G.miss = 0; openGiant(); });
    qbox.appendChild(again);
    again.focus();
    return;
  }
  const saved = (await saving) || (await saveGiant(me));
  if (!alive()) return;
  if (!saved) { qbox.appendChild(el('p', 'il-say', '이긴 것을 못 적었어요 — 물러섰다 다시 와요')); return; } // hit이 다 찬 채라 다시 열면 바로 적는다
  bars();
  isleJingle('open');
  try { sfx.levelUp(); } catch { /* 무시 */ }
  qbox.appendChild(el('p', 'il-say il-bs-win', '🎉 이겼어요! 와르르가 껄껄 웃으며 길을 비켜 줬어요. 이제 친구예요!'));
  shellBtn(qbox, 't_giant');
  out.textContent = '🚶 길을 지나가기';
}

function openGiantHello() {
  const card = openSheet('giant');
  card.appendChild(el('h3', 'il-title', '🗿 와르르'));
  const pic = giantPic(GIANT_HP, 'happy').cv;
  pic.style.alignSelf = 'center';
  card.appendChild(pic);
  card.appendChild(el('p', 'il-say', '와르르가 반짝이는 것을 들고 기다렸어요!'));
  shellBtn(card, 't_giant');
  card.appendChild(btn('il-go il-out', '👋 또 만나요', () => closeSheet()));
}

// ───────────── 🔔 하늘 종 (v483) ─────────────
function openBell() {
  const me = U;
  const card = openSheet('bell');
  const g = sheetGen;
  let shown = false;
  const paint = (fresh = false) => {
    if (U !== me || sheetGen !== g) return;
    const off = stormOff();
    shown = off;
    card.replaceChildren(el('h3', 'il-title', '🔔 하늘 종'));
    card.appendChild(el('div', `il-lamp${off ? ' on' : ''}`, '🔔'));
    if (!off) {
      card.appendChild(el('p', 'il-say', me.isle.done.t_bell ? '태풍이 또 왔어요! 종을 울려 오늘도 재워 볼까요?' : '이 종을 울리면 태풍이 잠든대요. 힘껏 울려 볼까요?'));
      const b = btn('il-go', '🔔 종 울리기', async () => {
        b.disabled = true;
        let r = null;
        try { r = await isleDone('t_bell'); } catch { r = null; }
        if (r && r.ok && r.rang) me.log.put({ [ISLE_DAY.bell]: 1 });
        if (U !== me) return;
        if (r && r.ok) {
          me.isle = isleOf(getProfileSnapshot().isle);
          me.isle.done.t_bell = me.isle.done.t_bell || dayNo();
          me.ring = 1;
          me.fade = 1;
          try { sfx.success(); } catch { /* 무시 */ }
          isleJingle('pick');
          paint(true);
        } else if (sheetGen === g) { b.disabled = false; say('저장이 안 됐어요 — 다시 눌러 봐요'); }
      });
      card.appendChild(b);
    } else {
      card.appendChild(el('p', 'il-say', fresh ? '댕— 댕— 🌈 태풍이 잠들고 무지개가 떴어요!' : '🌈 오늘 태풍은 잠들었어요. 내일은 또 바람이 불지 몰라요.'));
      shellBtn(card, 't_bell');
      card.appendChild(btn('il-go', '🗺️ 지도 보기', () => openMap()));
    }
    card.appendChild(btn('il-go il-out', '↩ 돌아가기', () => closeSheet()));
  };
  paint();
  // 카드를 연 채 자정을 넘기면 태풍이 돌아온다 → 카드도 새 날로 (Codex 354)
  const tick = setInterval(() => { if (U !== me || sheetGen !== g) clearInterval(tick); else if (stormOff() !== shown) paint(); }, 1000);
}

// ───────────── 저장하는 일 ─────────────
function takeShell(id, x, y) {
  if (U.busy.has(id)) return;
  U.profAt = -9;
  const me = U;
  me.busy.add(id);
  isleShell(id).then((r) => {
    if (r && r.ok && r.isNew) me.log.put({ [ISLE_DAY.shell]: 1 }); // 창이 닫혔어도 적는다 (Codex 290 P2)
    if (U !== me) return;
    if (r && r.ok) {
      me.isle = isleOf(getProfileSnapshot().isle);
      me.isle.shells[id] = me.isle.shells[id] || 1;
      sparkle(x, y);
      try { sfx.ding(); } catch { /* 무시 */ }
      if (r.pend > 0 && !me.sheet && !me.ended) openPick(); else say('반짝 조개를 찾았어요!'); // 다른 카드가 떠 있으면 그 카드를 닫을 때 (closeSheet)
    } else {
      say('조개를 못 담았어요 — 조금 뒤에 다시 가 봐요');
      setTimeout(() => { if (U === me) me.busy.delete(id); }, 3000);
    }
  }).catch(() => { if (U === me) setTimeout(() => { if (U === me) me.busy.delete(id); }, 3000); });
}
const FIRST_SAY = { w_top: '절벽 위 들판이에요! 여기에도 동굴이 있어요', w_light: '등대예요! 들어가 꼭대기 등불을 켜 봐요', w_dock: '나루터예요. 나룻배가 🌀 태풍 섬으로도 떠나요!', t_cave1: '수수께끼 동굴이에요. 바람 섬 것보다 어려워요', t_cliff: '아주 높은 절벽이에요. 바위 턱마다 쉬어 가요', t_cave2: '바위 밀기 동굴이에요. 이번엔 바위가 셋!', t_bell: '하늘 종이에요! 울리면 태풍이 잠든대요', t_port: '나루터예요. 나룻배로 처음 나루터에 돌아가요', w_cave1: '수수께끼 동굴이에요. 들어가 볼까요?' };
function visitSpot(id) {
  const me = U;
  me.lastSpot = id;
  const retry = () => setTimeout(() => { if (U === me && me.lastSpot === id) me.lastSpot = ''; }, 3000);
  isleSpot(id).then((r) => {
    if (U !== me) return;
    if (!r || !r.ok) { retry(); return; }
    // 저장될 때마다 지도에 (다른 창이 먼저 가 봤어도 — Codex 290 P2)
    me.isle = isleOf(getProfileSnapshot().isle);
    me.isle.seen[id] = me.isle.seen[id] || 1;
    if (r.isNew && FIRST_SAY[id]) say(FIRST_SAY[id], 4);
  }).catch(() => { if (U === me) retry(); });
}
async function doPower(id, kind) {
  const key = kind === 'vine' ? vineKey() : 'w_fire';
  if (U.busy.has(key)) return;
  const me = U;
  me.busy.add(key);
  let r = null;
  try { r = await isleDone(key); } catch { r = null; }
  if (U !== me) return;
  me.busy.delete(key);
  me.profAt = -9;
  if (r && r.ok) {
    me.isle = isleOf(getProfileSnapshot().isle);
    me.isle.done[key] = me.isle.done[key] || 1;
    if (kind === 'vine') { me.helper = { t: 0, im: imgOf(id) }; say(`${ga(monKo(id))} 덩굴을 키웠어요! 덩굴은 덜 힘들어요`); } else { me.zard = { t: 0, im: imgOf(id) }; say(`${ga(monKo(id))} 모닥불을 켰어요! 따뜻한 바람이 위로 불어요`); }
    try { sfx.success(); } catch { /* 무시 */ }
    isleJingle('power'); // 🎵 짧은 축하 소리(음악을 켜 두었을 때만)
  } else say(r && r.why === 'nopower' ? (kind === 'vine' ? '🌿 풀 타입 친구가 필요해요 — 🎒 친구에서 바꿔요' : '🔥 불꽃 타입 친구가 필요해요 — 🎒 친구에서 바꿔요') : '저장이 안 됐어요 — 다시 눌러 봐요');
}
/** 동료를 누름 — 쓸 자리면 타입 힘 · 아니면 한마디 */
function useMate(id) {
  if (!U || U.sheet) return;
  const p = prof();
  const t = typesOf(id);
  const can = (type) => t.includes(type) || powerMon(p, type) === id;
  if (U.scene === 'climb' && !U.isle.done[vineKey()] && vineSeen(U.camY, ROCK()) && can('grass')) { doPower(id, 'vine'); return; }
  if (U.scene === 'walk' && !U.isle.done.w_fire && fireSeen() && can('fire')) { doPower(id, 'fire'); return; }
  const line = t.includes('fire') ? '불을 붙일 곳을 찾아볼까?' : t.includes('grass') ? '덩굴을 키울 자리를 찾아볼까?' : t.includes('water') ? '물에 빠지면 내가 구해 줄게!' : '같이 가자!';
  say(`${monKo(id)}: ${line}`);
}

// ───────────── 화면 위 글·단추 ─────────────
function hud() {
  const me = U;
  if (!me) return;
  const a = me.sheet || me.ended ? null : actNow();
  const ak = a ? a[0] : '';
  if (ak !== me.actKey) {
    me.actKey = ak;
    const b = $r('.il-act');
    b.hidden = !a;
    b.textContent = ak;
  }
  me.actFn = a ? a[1] : null;
  const ids = team();
  const tk = ids.join(',');
  if (tk !== me.teamKey) {
    me.teamKey = tk;
    const box = $r('.il-mates');
    box.replaceChildren(...ids.map((id) => {
      const b = btn('il-mate', '', () => { useMate(id); try { root.focus({ preventScroll: true }); } catch { /* 무시 */ } });
      b.dataset.id = String(id);
      b.setAttribute('aria-label', `${monKo(id)}${POWER_ICON(id) ? ` ${POWER_ICON(id)}` : ''}`);
      const u = monUrl(id);
      const im = el('img');
      im.alt = '';
      if (u) im.src = u; else ensureArt(id).then((x) => { if (x) im.src = x; }).catch(() => {});
      b.appendChild(im);
      if (POWER_ICON(id)) b.appendChild(el('b', '', POWER_ICON(id)));
      return b;
    }));
  }
  if (me.t - (me.hudT || -1) < 0.2 && me.hudKey) return;
  me.hudT = me.t;
  const p = prof();
  const vineOn = me.scene === 'climb' && !me.isle.done[vineKey()] && vineSeen(me.camY, ROCK());
  const fOn = me.scene === 'walk' && !me.isle.done.w_fire && fireSeen() && me.pan < 0;
  const glow = (id) => (vineOn && (typesOf(id).includes('grass') || powerMon(p, 'grass') === id)) || (fOn && (typesOf(id).includes('fire') || powerMon(p, 'fire') === id));
  const mOn = isleMusicOn();
  const mOk = isleMusicAllowed();
  const key = [heartsOf(me.isle), shellSlots(me.isle), ids.map(glow).join(''), mOn, mOk, me.isleId].join('|');
  if (key === me.hudKey) return;
  me.hudKey = key;
  $r('.il-name').textContent = `${me.isleId === 't' ? '🌀' : '🏝️'} ${isleKo()}`;
  const mu = $r('.il-music');
  mu.hidden = !mOk; // ⚙ 이벤트 배경음악을 끄면 단추도 숨긴다(게임기와 같음)
  mu.textContent = mOn ? '🎵' : '🔇';
  mu.setAttribute('aria-pressed', String(mOn));
  mu.setAttribute('aria-label', mOn ? '음악 끄기' : '음악 켜기');
  $r('.il-hearts').textContent = '❤️'.repeat(heartsOf(me.isle));
  const n = shellSlots(me.isle);
  $r('.il-shells').replaceChildren(...Array.from({ length: SET }, (_, i) => el('i', i < n ? 'got' : '', i < n ? '🐚' : '')));
  for (const b of $r('.il-mates').children) b.classList.toggle('on', glow(Number(b.dataset.id)));
}

function draw(dt) {
  const me = U;
  const cv = $r('.il-cv');
  if (!me.sized) {
    const w = root.clientWidth;
    const h = root.clientHeight;
    me.dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(w * me.dpr));
    cv.height = Math.max(1, Math.round(h * me.dpr));
    me.K = Math.min(w / VW, h / VH);
    me.ox = (w - VW * me.K) / 2;
    me.oy = (h - VH * me.K) / 2;
    me.sized = true;
  }
  const C = cv.getContext('2d');
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.fillStyle = me.scene === 'climb' ? (me.isleId === 't' ? '#4a5261' : '#82684d') : me.isleId === 't' && !stormOff() ? '#22404f' : '#0e6a95';
  C.fillRect(0, 0, cv.width, cv.height);
  C.setTransform(me.dpr * me.K, 0, 0, me.dpr * me.K, me.dpr * me.ox, me.dpr * me.oy);
  C.save();
  C.beginPath(); C.rect(0, 0, VW, VH); C.clip();
  const common = { pal: me.pal, taken: me.isle.shells, rain: rainNow(), gust: gustNow(), t: me.t, calm: me.calm, st: me.st, stMax: me.stMax, show: me.show > 0, dusk: dusk(), parts: me.parts };
  if (me.scene === 'climb') drawClimb(C, { ...common, camY: me.camY, P: me.P, vine: vineProg(), helper: me.helper && me.helper.t < 2.4 ? me.helper : null });
  else {
    const camX = me.pan >= 0 ? panX(me.pan, me.camX) : me.camX;
    if (me.isleId === 't') drawStorm(C, { ...common, camX, P: me.P, kidScale: LAND().kid, clear: stormOff(), giant: giantLook(), ring: me.ring, caves: cavesNow(me.isle), rescue: me.P.st === 'carry' ? imgOf(partnerIn(prof())) : null });
    else drawWalk(C, { ...common, camX, P: me.P, kidScale: WALK.kid, fire: fireOn(), lamp: !!me.isle.done.w_lamp, caves: cavesNow(me.isle), zard: me.zard, rescue: me.P.st === 'carry' ? imgOf(partnerIn(prof())) : null });
  }
  if (me.fade > 0) { C.fillStyle = `rgba(255,255,255,${me.fade})`; C.fillRect(0, 0, VW, VH); me.fade = Math.max(0, me.fade - dt * 2.2); }
  C.restore();
}
/** 문이 열린 동굴 — 수수께끼 동굴은 오늘 연 것만(날마다 다시 잠긴다 · v476) */
function cavesNow(isle) {
  const d = dayNo();
  return { w_cave1: isle.cday.w_cave1 === d, w_cave2: !!isle.caves.w_cave2, w_cave3: isle.cday.w_cave3 === d, t_cave1: !!isle.caves.t_cave1, t_cave2: !!isle.caves.t_cave2 };
}
/** 처음 한 번 — 등대(태풍 섬은 하늘 종)가 있는 곳까지 보여 주기 */
function panX(p, base) {
  const e = (u) => u * u * (3 - 2 * u);
  const M = U.isleId === 't' ? 5600 : 4300;
  if (p < 1.4) return base + e(p / 1.4) * (M - base);
  if (p < 2.2) return M;
  return M + (base - M) * e(Math.min(1, (p - 2.2) / 1.2));
}

// ───────────── 창 안 카드 ─────────────
function openSheet(name) {
  sheetGen += 1;
  pushDraw = null; // 바위 밀기 카드가 남긴 그림 함수를 놓는다 (Codex 290 P2)
  U.sheet = name;
  U.ptr = null;
  U.keys = { up: 0, down: 0, left: 0, right: 0 };
  const s = $r('.il-sheet');
  s.replaceChildren();
  s.hidden = false;
  const card = el('div', 'il-card');
  card.setAttribute('role', 'group');
  s.appendChild(card);
  return card;
}
function closeSheet() {
  if (!U) return;
  sheetGen += 1;
  pushDraw = null;
  U.sheet = '';
  const s = $r('.il-sheet');
  s.replaceChildren();
  s.hidden = true;
  try { root.focus({ preventScroll: true }); } catch { /* 무시 */ }
  if (!U.ended && pendingPicks(U.isle) > 0) openPick();
}
function shellBtn(card, id, after) {
  if (U.isle.shells[id]) return;
  const g = sheetGen;
  const b = btn('il-go il-shellbtn', '🐚 반짝 조개 줍기', () => {
    if (!U) return;
    b.disabled = true;
    const me = U;
    isleShell(id).then((r) => {
      if (r && r.ok && r.isNew) me.log.put({ [ISLE_DAY.shell]: 1 }); // 창이 닫혔어도 적는다 (Codex 290 P2)
      if (U !== me) return;
      if (r && r.ok) {
        me.isle = isleOf(getProfileSnapshot().isle);
        me.isle.shells[id] = me.isle.shells[id] || 1;
        try { sfx.ding(); } catch { /* 무시 */ }
        if (sheetGen !== g) return;
        b.textContent = '🐚 주웠어요!';
        if (after) after();
      } else { b.disabled = false; b.textContent = '🐚 다시 줍기'; }
    }).catch(() => { b.disabled = false; });
  });
  card.appendChild(b);
}

/** 🐚 넷 → ❤️ / 💪 */
function openPick() {
  if (!U || U.sheet === 'pick' || U.ended) return;
  const card = openSheet('pick');
  const g = sheetGen;
  isleJingle('pick');
  card.appendChild(el('h3', 'il-title', '반짝 조개 넷!'));
  card.appendChild(el('p', 'il-say', '조개 넷을 모으면 하나를 늘릴 수 있어요.'));
  const row = el('div', 'il-row');
  const go = (k) => async () => {
    row.querySelectorAll('button').forEach((x) => { x.disabled = true; });
    const me = U;
    let r = null;
    try { r = await islePick(k); } catch { r = null; }
    if (U !== me) return;
    me.isle = isleOf(getProfileSnapshot().isle);
    me.stMax = stMaxOf(me.isle);
    if (sheetGen !== g) return; // 그사이 다른 카드(🌅 끝 등)가 떴으면 그 카드를 닫지 않는다 (Codex 290 P2)
    if (r && r.ok) {
      if (k === 's') me.st = me.stMax;
      closeSheet();
      say(k === 'h' ? '하트가 한 칸 늘었어요!' : '기력 반달이 한 칸 커졌어요!');
      try { sfx.levelUp(); } catch { /* 무시 */ }
    } else if (r && r.why === 'none') { me.isle = isleOf(getProfileSnapshot().isle); closeSheet(); } else { row.querySelectorAll('button').forEach((x) => { x.disabled = false; }); say('저장이 안 됐어요 — 다시 골라요'); }
  };
  row.append(btn('il-go', '❤️ 하트 한 칸', go('h')), btn('il-go', '💪 기력 한 칸', go('s')));
  card.appendChild(row);
  row.querySelector('button').focus();
}

/** 🌅 오늘 시간이 다 됨 */
function endDay() {
  const me = U;
  isleJingle('dusk'); // 🌅 음악이 빠지면서 짧게 마무리
  me.ended = true;
  flushTime(me);
  const card = openSheet('end');
  card.appendChild(el('h3', 'il-title', '🌅 해가 지고 있어요'));
  card.appendChild(el('p', 'il-say', `오늘 탐험은 여기까지! ${isleKo()}이 내일도 기다려요.`));
  const b = btn('il-go', '🏠 집으로', () => closeIsle());
  card.appendChild(b);
  b.focus();
}

// ───────────── 🧩 수수께끼 동굴 ─────────────
function speak(word) {
  try {
    if (!('speechSynthesis' in window)) return;
    voiceSoon(); // 🎵 음악이 먼저 빠지게 (v491)
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  } catch { /* 소리 없이 */ }
}
function qText(box, q) {
  const t = String(q.q || q.text || '');
  const i = q.em ? t.indexOf(q.em) : -1;
  if (i < 0) { box.appendChild(document.createTextNode(t)); return; }
  box.appendChild(document.createTextNode(t.slice(0, i)));
  box.appendChild(el('u', 'lk-em', q.em));
  box.appendChild(document.createTextNode(t.slice(i + q.em.length)));
}
/** 문제 한 장 → true(맞힘) | false | null(카드를 닫음) — 꼴은 낚시터·손님 맞이와 같다(qNode · word 🔊 · listen · q · sentence · tip · hint) */
function askCard(card, q, { head, okSay, next, nextNo = '다른 수수께끼', onAnswer }, alive) {
  const top = el('div', 'lk-card-head');
  if (head) top.appendChild(el('span', 'lk-stage', head));
  top.appendChild(el('span', 'lk-subj', q.label || ''));
  card.appendChild(top);
  const qBox = el('div', 'lk-q');
  const hear = (word) => { qBox.appendChild(btn('lk-hear', '🔊', () => speak(word))).setAttribute('aria-label', '다시 듣기'); speak(word); };
  if (typeof q.qNode === 'function') qBox.appendChild(q.qNode());
  else if (q.listen) { qText(qBox, q); hear(q.listen); } else if (q.word) { qBox.appendChild(el('span', 'lk-word', q.word)); qBox.appendChild(document.createTextNode(' 의 뜻은?')); hear(q.word); } else qText(qBox, q);
  if (q.sentence) qBox.appendChild(el('div', 'lk-sent', q.sentence));
  card.appendChild(qBox);
  if (q.tip) card.appendChild(el('p', 'lk-tip', q.tip));
  const box = el('div', 'lk-choices');
  card.appendChild(box);
  try { if (/[?&]nosw=1/.test(location.search)) window.__isleQ = q; } catch { /* 무시 */ } // 걷기용 (손님 맞이 __tourQ와 같은 꼴)
  return new Promise((resolve) => {
    let picked = false;
    q.choices.forEach((c, i) => {
      const b = el('button', 'lk-choice');
      b.type = 'button';
      if (typeof c.node === 'function') b.appendChild(c.node()); else b.textContent = c.text;
      b.setAttribute('aria-label', `${i + 1}번 ${c.text}`);
      b.addEventListener('click', () => {
        if (picked || !alive()) return;
        picked = true;
        box.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        const ok = !!c.ok;
        if (onAnswer) { try { onAnswer(ok); } catch { /* 무시 */ } } // 하루 기록은 누른 때 — 바로 나가도 빠지지 않게 (Codex 290)
        b.classList.add(ok ? 'is-ok' : 'is-no');
        if (!ok) box.querySelectorAll('button')[q.choices.findIndex((x) => x.ok)].classList.add('is-ans');
        try { (ok ? sfx.ding : sfx.wrong)(); } catch { /* 무시 */ }
        if (q.reveal) qBox.appendChild(el('div', 'lk-reveal', q.reveal));
        if (q.sayAfter) speak(q.sayAfter);
        if (ok) card.appendChild(el('p', 'aq-card-ok', okSay));
        else { const right = q.choices.find((x) => x.ok); card.appendChild(el('p', 'lk-hint', c.hint || (q.solve ? `정답은 ${right ? right.text : ''}. ${q.solve}` : `정답은 ${right ? right.text : ''}`))); }
        const go = btn('lk-go', ok ? next : nextNo, () => { go.disabled = true; resolve(ok); });
        card.appendChild(go);
        try { go.focus(); } catch { /* 무시 */ }
      });
      box.appendChild(b);
    });
    try { box.querySelector('button').focus(); } catch { /* 무시 */ }
  });
}
/** 문제 원천 — 처음 동굴에 들어갈 때 한 번 (그날 차례 자리는 하루 기록에서 이어서) */
/** → true(차례 줄이 섰음 — 원천이 없어도 빈 줄로 선다) | false(못 세움 · 창이 닫힘) — false면 문을 열지 않는다 */
async function ensureSrc(me) {
  if (me.src === undefined) {
    let src = null;
    try { const { loadSources } = await import('./journeyview.js'); src = await loadSources(); } catch { src = null; }
    if (U !== me) return false;
    if (me.src === undefined) me.src = src;
  }
  // 차례 줄은 그날 것 — 자정을 넘기면 rollDay가 ask를 비우고 여기서 새 날로 다시 만든다 ·
  // 다시 만드는 사이에 또 자정을 넘기면 그 날로 한 번 더(문이 그냥 열리지 않게 · Codex 290·291 P2)
  for (let t = 0; t < 3 && !me.ask; t++) {
    const day = me.day;
    let days = [];
    try { days = await listDaily(); } catch { days = []; }
    if (U !== me) return false;
    if (me.ask) break;
    if (me.day !== day) continue;
    me.days = days;
    const d = days.find((x) => x && x.date === me.day) || null;
    const start = Object.fromEntries(SUBJECTS.map((s) => [s, nz(d && d[ISLE_AT[s]])]));
    me.ask = asker(me.src || {}, me.day, start, 'isle', (s, step) => { me.log.put({ [ISLE_AT[s]]: step }); });
  }
  return !!me.ask;
}
/** 다음 수수께끼 → { q, s } | null — 몫으로 고른 과목 먼저, 못 만들면 다른 과목 */
function nextQ(me, lv) {
  const avail = SUBJECTS.filter((s) => me.src && me.src[s]);
  if (!avail.length || !me.ask) return null;
  if (!me.shares) { try { me.shares = sharesOf(me.days || [], nonsulDoneDayMap(), me.day, avail); } catch { me.shares = Object.fromEntries(avail.map((s) => [s, 1 / avail.length])); } }
  const first = pickSubject(me.shares, me.recent);
  for (const s of askOrder(me.shares, me.recent, first)) {
    let q = null;
    try { q = me.ask(s, (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, lvFor(s, lv, { listen: canListen() })); } catch { q = null; }
    if (q) { me.recent.push(s); if (me.recent.length > 6) me.recent.shift(); return { q, s }; }
  }
  return null;
}
function lockRow(n) {
  const row = el('div', 'il-locks');
  row.setAttribute('aria-label', '자물쇠');
  for (let i = 0; i < LOCKS; i++) row.appendChild(el('span', i < n ? 'open' : '', i < n ? '🔓' : '🔒'));
  return row;
}
async function openCave(id) {
  if (id === 'w_cave2' || id === 't_cave2') { openPush(id); return; }
  const daily = DAILY_CAVES.includes(id); // 태풍 섬 동굴은 한 번 풀면 늘 열려 있다 (v483)
  const me = U;
  const card = openSheet(`cave:${id}`);
  const g = sheetGen;
  const alive = () => U === me && sheetGen === g;
  card.classList.add('il-cave');
  card.appendChild(el('h3', 'il-title', '🧩 수수께끼 동굴'));
  // fresh: 방금 문을 열었다 — 🍎 바람 열매(오늘 지킴이 대결에서 ❤️ 한 칸 더 · v476)를 알린다
  const done = (fresh = false) => {
    card.replaceChildren(el('h3', 'il-title', '🧩 수수께끼 동굴'));
    card.appendChild(el('div', 'il-door is-open', '🚪'));
    if (!daily) card.appendChild(el('p', 'il-say', me.isle.shells[id] ? '문이 열려 있어요. 동굴 안은 다 둘러봤어요.' : '문이 열렸어요! 안쪽에 무언가 반짝여요.'));
    else if (fresh) {
      card.appendChild(el('p', 'il-say', me.isle.shells[id] ? '문이 열렸어요!' : '문이 열렸어요! 안쪽에 무언가 반짝여요.'));
      card.appendChild(el('p', 'il-say il-fruit', '🍎 바람 열매를 챙겼어요 — 오늘 등대 지킴이와 겨룰 때 ❤️ 한 칸 더!'));
    } else card.appendChild(el('p', 'il-say', me.isle.shells[id] ? '문이 열려 있어요. 오늘 수수께끼는 다 풀었어요 — 내일 새 수수께끼가 걸려요.' : '문이 열렸어요! 안쪽에 무언가 반짝여요.'));
    shellBtn(card, id);
    card.appendChild(btn('il-go il-out', '↩ 동굴 나가기', () => closeSheet()));
  };
  const day = dayNo();
  if (caveOpen(me.isle, id, day)) { done(); return; }
  const lk = `${id}:${day}`; // 자물쇠는 그날 것 — 자정을 넘기면 새 날의 자물쇠 넷 (v476)
  me.locks[lk] = me.locks[lk] || 0;
  let locks = lockRow(me.locks[lk]);
  card.appendChild(locks);
  card.appendChild(el('p', 'il-say', `${me.isle.caves[id] ? '새 수수께끼가 걸렸어요! ' : ''}수수께끼 ${LOCKS}개를 풀면 문이 열려요. 틀려도 괜찮아요 — 다른 수수께끼가 나와요.`));
  const qbox = el('div', 'il-qbox');
  card.appendChild(qbox);
  card.appendChild(btn('il-go il-out', '↩ 동굴 나가기', () => closeSheet()));
  qbox.appendChild(el('p', 'il-say', '수수께끼를 꺼내고 있어요…'));
  while (alive() && me.locks[lk] < LOCKS) {
    if (dayNo() !== day) { openCave(id); return; } // 자정을 넘겼다 — 새 날의 자물쇠 넷부터 (Codex 340 P2)
    const ready = await ensureSrc(me);
    if (!alive()) return;
    if (!ready) { qbox.replaceChildren(el('p', 'il-say', '수수께끼를 다시 꺼낼게요 — 나갔다 다시 들어와요')); return; } // 차례 줄을 못 세웠으면 문을 열지 않는다
    const found = nextQ(me, id === 't_cave1' ? 3 : id === 'w_cave3' ? 2 : 1); // 태풍 섬 동굴이 가장 어렵다 (v483)
    if (!found) break; // 낼 문제가 정말 없으면 문이 그냥 열린다(막다른 길이 없게)
    qbox.replaceChildren();
    const k = me.locks[lk];
    const s = found.s;
    const ok = await askCard(qbox, found.q, { head: `🔒 ${k + 1}번째 자물쇠`, okSay: '딸깍! 자물쇠가 열렸어요', next: k + 1 < LOCKS ? '다음 자물쇠' : '🚪 문 열기', onAnswer: (good) => me.log.put({ [ISLE_Q[s][0]]: 1, [ISLE_Q[s][1]]: good ? 1 : 0 }) }, alive);
    if (!alive()) return;
    if (ok) { me.locks[lk] = k + 1; const nl = lockRow(me.locks[lk]); locks.replaceWith(nl); locks = nl; }
    qbox.replaceChildren();
  }
  if (!alive()) return;
  if (dayNo() !== day) { openCave(id); return; }
  let r = null;
  for (let t = 0; t < 3 && !(r && (r.ok || r.why === 'late')); t++) {
    try { r = await isleCave(id, day); } catch { r = null; } // 자물쇠를 푼 날을 함께 — 트랜잭션의 오늘과 다르면 'late'(자정)
    if (r && r.ok && r.opened) me.log.put({ [ISLE_DAY.cave]: 1 }); // 창이 닫혔어도 적는다 (Codex 290 P2) · v476부터 그날 연 동굴(다시 잠긴 것도)
    if (U !== me) return;
  }
  if (r && r.why === 'late') { if (alive()) openCave(id); return; }
  if (r && r.ok) { me.isle = isleOf(getProfileSnapshot().isle); me.isle.caves[id] = me.isle.caves[id] || day; if (daily) me.isle.cday[id] = Math.max(me.isle.cday[id] || 0, day); }
  if (!alive()) return;
  if (!r || !r.ok) { qbox.replaceChildren(el('p', 'il-say', '문을 여는 소리를 못 적었어요 — 나갔다 다시 들어와요')); return; }
  try { sfx.success(); } catch { /* 무시 */ }
  isleJingle('open'); // 🎵 짧은 축하 소리(음악을 켜 두었을 때만)
  done(!!r.opened);
}

// ───────────── 🧩 바위 밀기 동굴 ─────────────
let pushDraw = null;
function pushStep(dx, dy) {
  if (!U || U.sheet !== 'push' || !U.push || U.push.won) return;
  U.push = pushMove(U.push, dx, dy);
  if (pushDraw) pushDraw();
  try { if (!root.contains(document.activeElement)) root.focus({ preventScroll: true }); } catch { /* 무시 */ } // 칸을 다시 그려 초점이 빠졌으면 창으로
}
function openPush(id = 'w_cave2') {
  const me = U;
  const map = id === 't_cave2' ? PUSH_T : PUSH;
  const card = openSheet('push');
  const g = sheetGen;
  card.classList.add('il-pushcard');
  card.appendChild(el('h3', 'il-title', '🧩 바위 밀기 동굴'));
  const done = () => {
    card.replaceChildren(el('h3', 'il-title', '🧩 바위 밀기 동굴'));
    card.appendChild(el('div', 'il-door is-open', '🚪'));
    card.appendChild(el('p', 'il-say', me.isle.shells[id] ? '문이 열려 있어요. 동굴 안은 다 둘러봤어요.' : '바위가 발판을 꾹 눌러 문이 열렸어요!'));
    shellBtn(card, id);
    card.appendChild(btn('il-go il-out', '↩ 동굴 나가기', () => closeSheet()));
  };
  if (me.isle.caves[id]) { done(); return; }
  card.appendChild(el('p', 'il-say', id === 't_cave2' ? '이번엔 바위 셋! 동그란 발판에 모두 밀어 올려요. 막히면 ↺ 다시 — 잃는 것은 없어요.' : '바위 둘을 동그란 발판에 밀어 올려요. 막히면 ↺ 다시 — 잃는 것은 없어요.'));
  me.push = me.push && !me.push.won && me.pushId === id ? me.push : pushStart(map);
  me.pushId = id;
  const grid = el('div', 'il-grid');
  grid.style.setProperty('--w', String(me.push.w));
  card.appendChild(grid);
  const me1 = avatarSvg(me.look, { shadow: false });
  pushDraw = () => {
    if (U !== me || sheetGen !== g) return;
    const G = me.push;
    const cells = [];
    for (let y = 0; y < G.h; y++) {
      for (let x = 0; x < G.w; x++) {
        const isWall = G.walls.some((p) => p[0] === x && p[1] === y);
        const isRock = G.rocks.some((p) => p[0] === x && p[1] === y);
        const isPlate = G.plates.some((p) => p[0] === x && p[1] === y);
        const isMe = G.me[0] === x && G.me[1] === y;
        const c = btn(`il-cell${isWall ? ' wall' : ''}${isPlate ? ' plate' : ''}${isRock ? ' rock' : ''}${isRock && isPlate ? ' set' : ''}`, '');
        c.setAttribute('aria-label', isMe ? '나' : isWall ? '벽' : isRock ? (isPlate ? '발판 위 바위' : '바위') : isPlate ? '발판' : '빈칸');
        if (isMe) c.innerHTML = me1;
        const dx = x - G.me[0];
        const dy = y - G.me[1];
        if (Math.abs(dx) + Math.abs(dy) === 1) c.addEventListener('click', () => pushStep(dx, dy)); else c.tabIndex = -1;
        cells.push(c);
      }
    }
    grid.replaceChildren(...cells);
    if (pushDone(G) && !G.won) {
      G.won = true;
      (async () => {
        let r = null;
        for (let t = 0; t < 3 && !(r && r.ok); t++) { try { r = await isleCave(id); } catch { r = null; } if (r && r.ok && r.isNew) me.log.put({ [ISLE_DAY.cave]: 1 }); }
        if (U !== me) return;
        if (r && r.ok) { me.isle = isleOf(getProfileSnapshot().isle); me.isle.caves[id] = me.isle.caves[id] || 1; }
        if (sheetGen !== g) return;
        if (!r || !r.ok) { G.won = false; say('문이 열린 것을 못 적었어요 — ↺ 다시 해 봐요'); return; }
        try { sfx.success(); } catch { /* 무시 */ }
        isleJingle('open'); // 🎵 짧은 축하 소리(음악을 켜 두었을 때만)
        done();
      })();
    }
  };
  pushDraw();
  const pad = el('div', 'il-pad');
  pad.append(btn('il-go', '◀', () => pushStep(-1, 0)), btn('il-go', '▲', () => pushStep(0, -1)), btn('il-go', '▼', () => pushStep(0, 1)), btn('il-go', '▶', () => pushStep(1, 0)), btn('il-go il-redo', '↺ 다시', () => { me.push = pushStart(map); pushDraw(); }));
  for (const [b, l] of [[pad.children[0], '왼쪽'], [pad.children[1], '위'], [pad.children[2], '아래'], [pad.children[3], '오른쪽']]) b.setAttribute('aria-label', l);
  card.appendChild(pad);
  card.appendChild(btn('il-go il-out', '↩ 동굴 나가기', () => closeSheet()));
}

// ───────────── 🗼 등대 · 🗺️ 지도 ─────────────
function openLight() {
  const me = U;
  const card = openSheet('light');
  const g = sheetGen;
  const paint = () => {
    if (U !== me || sheetGen !== g) return;
    const lit = !!me.isle.done.w_lamp;
    card.replaceChildren(el('h3', 'il-title', '💡 등대 꼭대기'));
    card.appendChild(el('div', `il-lamp${lit ? ' on' : ''}`, lit ? '💡' : ''));
    if (!lit) {
      card.appendChild(el('p', 'il-say', '꼭대기 등불이 꺼져 있어요.'));
      const fm = powerMon(getProfileSnapshot(), 'fire');
      if (fm) {
        const b = btn('il-go', `🔥 ${monKo(fm)}, 등불을 켜 줘!`, async () => {
          b.disabled = true;
          let r = null;
          try { r = await isleDone('w_lamp'); } catch { r = null; }
          if (U !== me) return;
          if (r && r.ok) {
            me.isle = isleOf(getProfileSnapshot().isle);
            me.isle.done.w_lamp = me.isle.done.w_lamp || 1;
            try { sfx.success(); } catch { /* 무시 */ }
            isleJingle('open'); // 🎵 짧은 축하 소리(음악을 켜 두었을 때만)
            paint();
          } else if (sheetGen === g) { b.disabled = false; say('저장이 안 됐어요 — 다시 눌러 봐요'); }
        });
        card.appendChild(b);
      } else {
        card.appendChild(el('p', 'il-say', '🔥 불꽃 타입 친구가 있으면 켤 수 있어요.'));
        card.appendChild(btn('il-go', '🎒 친구 바꾸기', () => openTeam(false)));
      }
    } else {
      card.appendChild(el('p', 'il-say', '등불이 반짝여요. 바람 섬 지도가 그려졌어요!'));
      shellBtn(card, 'w_lamp');
      card.appendChild(btn('il-go', '🗺️ 지도 보기', () => openMap()));
      bossAt(card, paint); // 🏆 오늘의 지킴이 (v476)
    }
    card.appendChild(btn('il-go il-out', '↩ 내려가기', () => closeSheet()));
  };
  paint();
}

// ───────────── 🏆 오늘의 지킴이 (v476 · 12-22 품질 점검 ③ 「추천대로」) ─────────────
// 등불을 켠 등대 꼭대기에 날마다 다른 큰 포켓몬(isle.guardianOf) · 문제로 겨룬다(하루 한 판 · 답마다 저장 — 나갔다 와도 이어서)
// 맞히면 파트너 공격 → 지킴이 체력 한 칸 · 틀리면 바람 → ❤️ 한 칸(하트 칸 + 그날 🍎 바람 열매) · ❤️를 다 쓰면 「내일 또」(잃는 것 없음)
// 이기면 🎯 몬스터볼 한 번(처음 정한 「섬 끝 큰 포켓몬 잡기」 · 보통 잡기 확률) — 피아노·국어와 같은 안전: 띄우기 전에 기회를 빼고, 안 던지고 닫으면 돌려준다
// 장부는 날마다 따로(키 끝에 날 번호) — 돌려주기는 뺀 그날 기록에만(어제 뺀 기회를 오늘 돌려주면 오늘 던진 기회가 살아났다 · Codex 340 P1)
const HOLD_KEY = 'shincoach.isle.throwHolds.';
const holdBook = new Map();
function holdsFor(day) {
  if (!holdBook.has(day)) holdBook.set(day, holdStore(`${HOLD_KEY}${day}`));
  return holdBook.get(day);
}
/** 그날 장부의 돌려주기 — 장부가 줄 이름(rid)을 건넨다 · 그 예약만 돌려준다(Codex 341 P1) */
const giveBackFor = (day) => async (rid) => {
  try { return refundOutcome(await isleBossGiveBack(day, rid)); } catch { return 'fail'; }
};
/** 섬을 열 때 — 오늘 장부의 남은 줄을 돌려주고, 지난날 장부는 지운다(그날의 기회는 그날로 끝) */
function settleIsleHolds() {
  const today = dayNo();
  try {
    const ls = globalThis.localStorage;
    for (let k = ls.length - 1; k >= 0; k--) { const key = ls.key(k); if (key && key.startsWith(HOLD_KEY) && key !== `${HOLD_KEY}${today}`) ls.removeItem(key); }
  } catch { /* 못 지워도 그 줄은 돌려줄 게 없다 */ }
  return holdsFor(today).settle(giveBackFor(today));
}
let catching = false;
let catchSt = null; // 지금 떠 있는 지킴이 잡기 { threw, hold } — 창이 소식 없이 닫혀도(catch.closeCatch는 onDone을 안 부른다) 정리하려고
/** 잡기 창이 소식 없이 닫혔다 — 안 던졌으면 기회를 돌려주고 단추를 다시 살린다 (피아노 settleLostMusicCatch와 같은 꼴) */
function settleLostIsleCatch() {
  const st = catchSt;
  if (!catching || !st || st.checking || isCatchOpen()) return Promise.resolve(); // 깨어난 창이 예약을 확인하느라 잠시 내린 창은 잃은 것이 아니다
  catchSt = null;
  catching = false;
  if (st.threw) return Promise.resolve(); // 판정이 났다 — 쓴 기회
  return st.hold.refund(giveBackFor(st.day)).then((ok) => { if (!ok && U) U.catchMsg = '🎯 던질 기회를 돌려주는 기록이 잠깐 저장되지 않았어요 — 섬에 다시 오면 돌려줘요'; });
}
/** 떠난 때 — 숨김·초점 잃음 · 돌아와서 오래 떠나 있었으면(다른 창이 예약을 되찾을 만큼) 확인한다 */
const AWAY_MS = 30 * 1000;
let awayAt = 0;
function markAway() { if (!awayAt) awayAt = Date.now(); }
function wakeCheck() {
  const away = awayAt ? Date.now() - awayAt : 0;
  awayAt = 0;
  if (away >= AWAY_MS) checkHeld(); // 잠깐 초점이 오간 것은 그대로(창을 내렸다 올리지 않는다)
}
/**
 * 🎯 잡기 창을 띄운 채 멈췄던 창이 다시 보인다 — 저장된 기록에서 내 예약이 그대로인지 본다 · 다른 창이 되찾아 썼으면 던지기 전에 창을 닫는다 (Codex 342 P1)
 * (잡기 판정 attempt는 동기라 그 순간 저장된 기록을 볼 수 없다 — 깨어나자마자 확인하는 것으로 막는다)
 */
async function checkHeld() {
  const st = catchSt;
  if (!st || st.threw || st.checking || !isCatchOpen()) return;
  st.checking = true;
  closeCatch(); // 확인이 끝날 때까지 던지지 못하게 잠시 내린다 — 판정은 확인 뒤 다시 띄운 창에서만 (Codex 344 P2)
  let r = null;
  for (let t = 0; t < 3 && !(r && (r.ok || r.why === 'lost')); t++) { try { r = await isleBossHeld(st.day, st.rid); } catch { r = null; } } // 안 되면 두 번 더
  st.checking = false;
  if (catchSt !== st) return;
  const me = st.me;
  if (r && r.ok) {
    if (U === me && !isCatchOpen()) { try { st.show(); return; } catch { /* 다시 못 띄웠다 — 아래에서 돌려준다(잃은 것이 아니라 돌려주는 쪽) */ } }
  }
  // 잃었거나(다른 창이 씀) 확인을 못 했다 — 다시 띄우지 않는다 (확인 못 한 채 던지게 두지 않는다 · Codex 343 P2)
  st.lost = true;
  if (st.tick) clearInterval(st.tick);
  catchSt = null;
  catching = false;
  const lost = !!(r && r.why === 'lost');
  const g = sheetGen;
  let msg = '🎯 다른 화면에서 이미 던졌어요';
  if (lost) st.hold.judged(); // 그 줄은 다른 창이 이미 치웠다 — 이 창의 장부 붙잡기(beat)만 놓는다 (Codex 343 P3)
  else msg = (await st.hold.refund(giveBackFor(st.day))) ? '🎯 기록을 확인하지 못했어요 — 다시 눌러 주세요 (던질 기회는 그대로 있어요)' : '🎯 기록을 확인하지 못했어요 — 던질 기회는 섬에 다시 오면 돌려줘요';
  if (!me || U !== me) return; // 그 사이 섬을 닫고 다시 열었다 — 새 회차를 건드리지 않는다 (Codex 344 P2)
  me.catchMsg = msg;
  me.isle = isleOf(getProfileSnapshot().isle);
  if (sheetGen === g && (me.sheet === 'light' || me.sheet === 'boss')) openLight(); // 겨루기 끝 카드에서 던졌으면 등대 카드로(알림 한 줄) · 그 사이 다른 카드를 열었으면 그대로
}
/** 포켓몬 그림 한 칸 (받아 둔 그림 → 없으면 받아 와서 · 못 받으면 칸 그대로) */
function monPic(cls, id) {
  const im = el('img', cls);
  im.alt = '';
  const u = monUrl(id);
  if (u) im.src = u; else ensureArt(id).then((x) => { if (x) im.src = x; }).catch(() => {});
  return im;
}
/** 등대 카드 안 지킴이 칸 — 오늘 상태에 따라 겨루기 · 🎯 던지기 · 끝 */
function bossAt(card, repaint) {
  const me = U;
  const gid = guardianNow(prof());
  if (!gid) return;
  const b = bossToday(me.isle, dayNo());
  const box = el('div', 'il-boss-at');
  box.appendChild(monPic('il-boss-pic', gid));
  const txt = el('div', 'il-boss-txt');
  box.appendChild(txt);
  card.appendChild(box);
  const name = monKo(gid);
  if (!b || !b.r) {
    txt.appendChild(el('p', 'il-say', b ? `🏆 지킴이 ${ga(name)} 기다리고 있어요 — 이어서 겨뤄요!` : `🏆 오늘은 ${ga(name)} 등대 꼭대기에 왔어요!`));
    card.appendChild(btn('il-go il-boss-go', '⚔️ 지킴이와 겨루기', () => openBoss()));
  } else if (b.r === 'w') {
    txt.appendChild(el('p', 'il-say', b.c ? `🏆 ${ga(name)} 인정했어요! 내일은 누가 올까?` : `🏆 ${eul(monKo(b.id))} 이겼어요! 몬스터볼을 던져 볼까요?`));
    if (!b.c) card.appendChild(btn('il-go il-boss-go', '🎯 몬스터볼 던지기', () => throwBoss(repaint)));
  } else txt.appendChild(el('p', 'il-say', `💨 오늘은 ${monKo(b.id)}의 바람이 셌어요 — 내일 또 겨뤄요!`));
  if (me.catchMsg) card.appendChild(el('p', 'il-say il-catchmsg', me.catchMsg));
}
/** ❤️ 줄 · 지킴이 체력 칸 그리기 */
function bossBars(box, b, hearts) {
  const hp = box.querySelector('.il-bs-hp');
  hp.replaceChildren(...Array.from({ length: BOSS_HP }, (_, i) => el('i', i < BOSS_HP - b.hit ? 'on' : '')));
  const left = Math.max(0, hearts - b.miss);
  box.querySelector('.il-bs-hearts').textContent = '❤️'.repeat(left) + '🤍'.repeat(Math.max(0, hearts - left));
}
/** 흔들기 한 번 (움직임 줄이기면 없이) */
function jolt(node, cls) {
  if (!node || (U && U.calm)) return;
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
  setTimeout(() => node.classList.remove(cls), 700);
}
async function openBoss() {
  const me = U;
  const card = openSheet('boss');
  const g = sheetGen;
  const alive = () => U === me && sheetGen === g;
  card.classList.add('il-boss');
  const day = dayNo();
  const gid = guardianNow(prof());
  const pal = team()[0] || 0;
  card.appendChild(el('h3', 'il-title', `⚔️ 지킴이 ${monKo(gid)}`));
  const arena = el('div', 'il-bs');
  const foe = el('div', 'il-bs-foe');
  foe.appendChild(monPic('il-bs-foepic', gid));
  const hpRow = el('div', 'il-bs-hp');
  hpRow.setAttribute('aria-label', '지킴이 체력');
  foe.appendChild(hpRow);
  const mine = el('div', 'il-bs-me');
  if (pal) mine.appendChild(monPic('il-bs-mepic', pal));
  const hr = el('div', 'il-bs-hearts');
  hr.setAttribute('aria-label', '하트');
  mine.appendChild(hr);
  arena.append(mine, foe);
  card.appendChild(arena);
  const qbox = el('div', 'il-qbox');
  card.appendChild(qbox);
  const out = btn('il-go il-out', '↩ 내려가기', () => openLight());
  card.appendChild(out);
  let b = bossToday(me.isle, day) || { d: day, id: gid, hit: 0, miss: 0, r: '', c: 0 };
  let hearts = bossHearts(me.isle, day);
  bossBars(arena, b, hearts);
  if (b.r) { openLight(); return; }
  qbox.appendChild(el('p', 'il-say', '맞히면 파트너가 공격하고, 틀리면 바람에 ❤️ 한 칸이 날아가요. 오늘 한 판이에요!'));
  while (alive() && !b.r) {
    if (dayNo() !== day) { openBoss(); return; } // 자정을 넘겼다 — 오늘 지킴이·오늘 판으로 (Codex 341 P2)
    const ready = await ensureSrc(me);
    if (!alive()) return;
    const found = ready ? nextQ(me, 2) : null;
    if (!found) { qbox.replaceChildren(el('p', 'il-say', '문제를 꺼내지 못했어요 — 내려갔다 다시 와요')); return; }
    qbox.replaceChildren();
    const s = found.s;
    let saved = null;
    await askCard(qbox, found.q, {
      head: '⚔️ 겨루기',
      okSay: pal ? `${monKo(pal)}의 공격! 명중이에요!` : '명중이에요!',
      next: '다음 →',
      nextNo: '다음 →',
      onAnswer: (good) => {
        me.log.put({ [ISLE_Q[s][0]]: 1, [ISLE_Q[s][1]]: good ? 1 : 0 });
        // 답은 누른 때 저장한다(나갔다 와도 이어서 · 두 창이 같은 판을 두 번 하지 못하게) — 안 되면 두 번 더
        saved = (async () => {
          let r = null;
          for (let t = 0; t < 3 && !(r && (r.ok || r.why === 'over' || r.why === 'late')); t++) { try { r = await isleBossAnswer(gid, good, day); } catch { r = null; } } // 연 날을 함께 — 다르면 'late'
          if (r && r.ok && r.boss.r && !b.r) me.log.put({ [r.boss.r === 'w' ? ISLE_DAY.bossW : ISLE_DAY.bossL]: 1 }); // 창이 닫혔어도 적는다
          if (U === me && r && (r.ok || r.why === 'over')) {
            me.isle = isleOf(getProfileSnapshot().isle); // 「다음」을 안 누르고 내려가도 등대가 이긴 판·던질 기회를 안다
            if (me.sheet === 'light') openLight();
          }
          return r;
        })();
        if (good) { jolt(foe, 'il-hit'); try { sfx.success(); } catch { /* 무시 */ } } else jolt(mine, 'il-hurt');
      },
    }, alive);
    const r = saved ? await saved : null;
    if (U !== me) return;
    if (r && r.why === 'late') { if (alive()) openBoss(); return; } // 자정 — 이 답은 어제 판에 안 적었다, 오늘 판을 새로
    if (r && (r.ok || r.why === 'over')) {
      me.isle = isleOf(getProfileSnapshot().isle);
      b = r.boss;
      hearts = r.hearts || bossHearts(me.isle, day);
    }
    if (!alive()) return;
    bossBars(arena, b, hearts);
    if (!r || !(r.ok || r.why === 'over')) { qbox.replaceChildren(el('p', 'il-say', '저장이 안 됐어요 — 내려갔다 다시 와서 이어서 겨뤄요')); return; }
  }
  if (!alive()) return;
  qbox.replaceChildren();
  out.remove();
  if (b.r === 'w') {
    isleJingle('open');
    try { sfx.levelUp(); } catch { /* 무시 */ }
    qbox.appendChild(el('p', 'il-say il-bs-win', `🏆 이겼어요! ${ga(monKo(b.id))} 고개를 끄덕여요.`));
    if (!b.c) qbox.appendChild(btn('il-go il-boss-go', '🎯 몬스터볼 던지기', () => throwBoss(() => openLight())));
  } else {
    qbox.appendChild(el('p', 'il-say', `💨 ${monKo(b.id)}의 바람이 셌어요! 오늘은 여기까지 — 내일 또 겨뤄요. 잃은 것은 없어요.`));
  }
  const back = btn('il-go il-out', '↩ 내려가기', () => openLight());
  qbox.appendChild(back);
  try { (qbox.querySelector('.il-boss-go') || back).focus(); } catch { /* 무시 */ }
}
/** 🎯 이긴 지킴이에게 몬스터볼 — 띄우기 전에 기회를 빼고 · 판정이 나는 순간 장부 줄을 지우고 · 안 던지고 닫으면 돌려준다 · after: 끝나면 다시 그릴 것 */
async function throwBoss(after) {
  await settleLostIsleCatch();
  const me = U;
  if (!me || catching || isCatchOpen()) return;
  catching = true;
  me.catchMsg = '';
  const fin = () => { catching = false; if (catchSt && catchSt.tick) clearInterval(catchSt.tick); catchSt = null; if (U === me) { me.isle = isleOf(getProfileSnapshot().isle); if (after) after(); } };
  const b = bossToday(me.isle, dayNo());
  if (!b || b.r !== 'w' || b.c) { fin(); return; }
  // 기회를 먼저 뺀다(예약 이름과 함께) — 지킴이·날은 저장된 기록이 돌려준 것으로(화면이 들고 있던 것이 아니라 · Codex 341 P2)
  const rid = newRid();
  let taken;
  try { taken = await isleBossTake(rid); } catch { taken = { ok: false, why: 'save' }; }
  if (!taken || !taken.ok) { if (U === me) me.catchMsg = taken && taken.why === 'none' ? '' : '🎯 기록이 잠깐 저장되지 않았어요 — 다시 눌러 주세요 (던질 기회는 그대로 있어요)'; fin(); return; }
  const day = taken.d;
  const id = taken.id;
  const st = { threw: false, hold: holdsFor(day).track(rid), day, rid };
  let url = monUrl(id);
  if (!url) { try { url = await ensureArt(id); } catch { url = ''; } }
  if (!url || U !== me || isCatchOpen()) {
    const back = await st.hold.refund(giveBackFor(day));
    if (!url && U === me) me.catchMsg = back ? '🎯 지킴이 그림을 아직 못 받았어요 — 인터넷이 되는 곳에서 다시 눌러 주세요 (던질 기회는 그대로 있어요)' : '🎯 지킴이 그림을 못 받았어요 — 던질 기회는 섬에 다시 오면 돌려줘요';
    fin();
    return;
  }
  st.me = me;
  // 창 띄우기 — 깨어난 창이 예약을 확인하는 동안 잠시 내렸다가 같은 예약으로 다시 띄울 수 있게(checkHeld)
  st.show = () => openCatch({
      candidates: [{ id, ko: monKo(id), url }], xpGain: 0, coinGain: 0, levelInfo: getLevelInfo(), levelUp: 0, ballCounts: inventory(),
      note: '🏆 등대 지킴이에게 몬스터볼을 던져요!',
      attempt: (cid, opts) => {
        if (st.lost) return { caught: false, chance: 0, count: 0, first: false, bonusXp: 0, info: getLevelInfo() }; // 다른 창이 쓴 예약 — 기록하지 않는다(창은 이미 닫혔어야 한다)
        st.threw = true;
        st.hold.judged(); // 판정이 난 순간 — 쓴 기회
        const r = catchAttempt(cid, Math.random, opts);
        me.log.put(r && r.caught ? { [ISLE_DAY.caught]: 1 } : { [ISLE_DAY.fled]: 1 });
        return r;
      },
      onDone: (r) => {
        if (r && r.threw === false && !st.threw) st.hold.refund(giveBackFor(day)).then((ok) => { if (!ok && U === me) me.catchMsg = '🎯 던질 기회를 돌려주는 기록이 잠깐 저장되지 않았어요 — 섬에 다시 오면 돌려줘요'; }).finally(fin);
        else fin();
      },
    });
  catchSt = st;
  // 멈춤 감지 — 이벤트 없이 기기가 잠들었다 깨어도(맥박 사이가 벌어짐) 예약을 다시 본다
  st.lastTick = Date.now();
  st.tick = setInterval(() => {
    const now = Date.now();
    if (catchSt !== st) { clearInterval(st.tick); return; }
    if (now - st.lastTick >= AWAY_MS) checkHeld();
    st.lastTick = now;
  }, 5000);
  try {
    st.show();
  } catch {
    const back = await st.hold.refund(giveBackFor(day));
    if (U === me) me.catchMsg = back ? '🎯 잡기 화면을 열지 못했어요 — 다시 눌러 주세요 (던질 기회는 돌려놨어요)' : '🎯 잡기 화면을 열지 못했어요 — 던질 기회는 섬에 다시 오면 돌려줘요';
    fin();
  }
}
/** 지도 그림 — 땅 꺾은선을 줄여 SVG로(가 본 자리만 칠함 · 셈 글 없음) */
/** 땅 높이 → 지도 세로 비율(0~1) — 위쪽에 표시 자리를 남긴다 */
const mapY = (y) => (y - 90) / (WALK.sea + 20 - 90);
function mapSvg(WALK) {
  const sx = (x) => (x / WALK.W) * 1000;
  const sy = (y) => mapY(y) * 200;
  const lands = WALK.lands.map((l) => {
    const pts = [[l.pts[0][0], WALK.sea + 20], ...l.pts, [l.pts[l.pts.length - 1][0], WALK.sea + 20]];
    return `<polygon points="${pts.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')}" fill="${WALK === walkOf('t') ? '#a9b4c4' : '#e9cf98'}" stroke="#6b5a4a" stroke-width="2"/>`;
  }).join('');
  return `<svg viewBox="0 0 1000 200" aria-hidden="true"><rect width="1000" height="200" fill="${WALK === walkOf('t') ? '#7fa3b8' : '#8fd3f4'}"/>${lands}</svg>`;
}
/** 🗺️ 지도 — which: 'w' | 't' (비우면 지금 섬) · 태풍 섬에 가 본 뒤로는 위에 두 섬 고르기 (v483) */
function openMap(which) {
  const me = U;
  const isle = which || me.isleId;
  const WALK = walkOf(isle);
  const card = openSheet('map');
  card.classList.add('il-mapcard');
  card.appendChild(el('h3', 'il-title', `🗺️ ${ISLE_KO[isle]} 지도`));
  if (me.isle.seen.t_dock || me.isleId === 't') {
    const tabs = el('div', 'il-tabs');
    for (const k of ['w', 't']) { const b = btn(`il-tab${k === isle ? ' on' : ''}`, `${k === 't' ? '🌀' : '🏝️'} ${ISLE_KO[k]}`, () => { openMap(k); refocus('.il-tab.on'); }); b.setAttribute('aria-pressed', String(k === isle)); tabs.appendChild(b); }
    card.appendChild(tabs);
  }
  if (!me.isle.done[isle === 't' ? 't_bell' : 'w_lamp']) {
    card.appendChild(el('div', 'il-fog', '☁️'));
    card.appendChild(el('p', 'il-say', isle === 't' ? '섬 끝의 하늘 종을 울리면 섬 지도가 그려져요.' : '등대 꼭대기에 불을 켜면 섬 지도가 그려져요.'));
    if (isle === 't') card.appendChild(btn('il-go', '⛵ 태풍 나루터로', () => { closeSheet(); travel('t_dock'); say('태풍 나루터에 왔어요'); }));
    else if (me.isleId === 't') card.appendChild(btn('il-go', '⛵ 바람 섬 나루터로', () => { closeSheet(); travel('w_dock'); say('바람 섬 나루터에 왔어요'); }));
    card.appendChild(btn('il-go il-out', '닫기', () => closeSheet()));
    return;
  }
  const map = el('div', 'il-map');
  map.innerHTML = mapSvg(WALK);
  const places = el('div', 'il-places');
  for (const id of SPOTS) {
    if (isleIdOf(id) !== isle) continue;
    const x = WALK.spots[id];
    const seen = !!me.isle.seen[id];
    const m = el('span', seen ? `il-mark${me.lastSpot === id ? ' here' : ''}` : 'il-dot', seen ? SPOT_ICON[id] : '');
    m.setAttribute('aria-hidden', 'true');
    m.style.left = `${((x / WALK.W) * 100).toFixed(1)}%`;
    m.style.top = `${(mapY(groundAt(x, WALK) || WALK.sea) * 100).toFixed(1)}%`;
    map.appendChild(m);
    if (seen) {
      const b = btn(`il-place${me.lastSpot === id ? ' here' : ''}`, `${SPOT_ICON[id]} ${SPOT_KO[id]}`, () => { closeSheet(); travel(id); say(`${SPOT_KO[id]}에 왔어요`); });
      places.appendChild(b);
    }
  }
  card.appendChild(map);
  card.appendChild(el('p', 'il-say', '가 본 곳을 누르면 그곳으로 가요.'));
  card.appendChild(places);
  card.appendChild(btn('il-go il-out', '닫기', () => closeSheet()));
}

// ───────────── 🎒 함께 갈 친구 ─────────────
/** 다시 그린 카드 안의 같은 단추로 초점 (없으면 창) */
function refocus(sel) {
  const b = root && root.querySelector(`.il-sheet ${sel}`);
  try { (b || root).focus({ preventScroll: true }); } catch { /* 무시 */ }
}
const TABS = [['fire', '🔥 불꽃'], ['grass', '🌿 풀'], ['water', '💧 물'], ['electric', '⚡ 전기'], ['other', '✨ 그 밖']];
function openTeam(first) {
  const me = U;
  const card = openSheet('team');
  card.classList.add('il-teamcard');
  const p = getProfileSnapshot();
  const owned = ownedIds(p);
  const pick = [...matesNow(p)];
  const g = sheetGen;
  card.appendChild(el('h3', 'il-title', '🎒 함께 갈 친구 둘'));
  card.appendChild(el('p', 'il-say', first ? '파트너와 함께 갈 친구 둘을 골라요. 🔥 불꽃 하나 · 🌿 풀 하나면 섬을 다 다닐 수 있어요.' : '🔥 불꽃 친구는 불을 켜고, 🌿 풀 친구는 덩굴을 키워요.'));
  const chosen = el('div', 'il-chosen');
  card.appendChild(chosen);
  const tabs = el('div', 'il-tabs');
  tabs.setAttribute('role', 'tablist');
  const grid = el('div', 'il-tgrid');
  const ofTab = (k) => owned.filter((id) => { const t = typesOf(id); return k === 'other' ? !['fire', 'grass', 'water', 'electric'].some((x) => t.includes(x)) : t.includes(k); });
  let cur = TABS.find(([k]) => ofTab(k).length)?.[0] || 'other';
  const paintChosen = () => {
    chosen.replaceChildren(el('span', 'il-chosen-lead', '함께:'), ...(pick.length ? pick.map((id) => { const s = el('span', 'il-chip2', `${POWER_ICON(id)} ${monKo(id)}`.trim()); return s; }) : [el('span', 'il-chosen-none', '아직 없어요')]));
    go.disabled = !pick.length;
  };
  const paintGrid = () => {
    tabs.replaceChildren(...TABS.map(([k, ko]) => { const t = btn(`il-tab${k === cur ? ' on' : ''}`, ko, () => { cur = k; paintGrid(); refocus('.il-tab.on'); }); t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', String(k === cur)); return t; }));
    const list = ofTab(cur);
    grid.replaceChildren(...(list.length ? list.map((id) => {
      const on = pick.includes(id);
      const b = btn(`il-tmon${on ? ' on' : ''}`, '', () => {
        const i = pick.indexOf(id);
        if (i >= 0) pick.splice(i, 1); else if (pick.length < 2) pick.push(id); else { pick.shift(); pick.push(id); }
        paintGrid(); paintChosen(); refocus(`.il-tmon[data-id="${id}"]`);
      });
      b.setAttribute('aria-pressed', String(on));
      b.dataset.id = String(id);
      const u = monUrl(id);
      if (u) { const im = el('img'); im.alt = ''; im.loading = 'lazy'; im.src = u; b.appendChild(im); }
      b.appendChild(el('span', '', monKo(id)));
      return b;
    }) : [el('p', 'il-say', '이 타입 친구가 아직 없어요.')]));
  };
  card.appendChild(tabs);
  card.appendChild(grid);
  const row = el('div', 'il-row');
  const go = btn('il-go', '함께 가기', async () => {
    go.disabled = true;
    let r = null;
    try { r = await isleMates(pick); } catch { r = null; }
    if (U !== me) return;
    me.profAt = -9;
    if (r && r.ok) {
      me.isle = isleOf(getProfileSnapshot().isle);
      me.teamKey = '';
      if (sheetGen === g) closeSheet(); // 그사이 다른 카드가 떴으면 그 카드를 닫지 않는다 (Codex 290 P2)
      say(pick.length ? `${pick.map(monKo).join(' · ')}와 함께 가요!` : '파트너와 함께 가요!');
    } else if (sheetGen === g) { go.disabled = false; say('저장이 안 됐어요 — 다시 골라요'); }
  });
  row.append(go, btn('il-go il-out', first ? '나중에' : '닫기', () => closeSheet()));
  card.appendChild(row);
  paintGrid();
  paintChosen();
}

/** 걷기·시험용 — 지금 상태 (닫혀 있으면 null · 화면은 바꾸지 않는다) */
export function _isleState() {
  if (!U) return null;
  return {
    isleId: U.isleId, giant: { ...U.giant }, gust: gustNow(), clear: stormOff(), rain: rainNow(), scene: U.scene, x: Math.round(U.P.x), y: Math.round(U.P.y), st: U.P.st || (U.P.slide ? 'slide' : ''), stam: Math.round(U.st), stMax: U.stMax,
    sheet: U.sheet, act: U.actKey, pan: U.pan, ended: U.ended, used: Math.floor(U.used / 1000), total: U.total, day: U.day, camX: Math.round(U.camX), camY: Math.round(U.camY),
    isle: isleOf(U.isle), msg: $r('.il-msg').textContent, team: team(), src: U.src === undefined ? 'unloaded' : U.src ? SUBJECTS.filter((s) => U.src[s]).join(',') : 'none',
  };
}
