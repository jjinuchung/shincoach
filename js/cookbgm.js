// 🍳 주방 음악 — 언제 소리가 나는가 (v468 · 2026-12-20 아버님 「요리할 때 음악이 없어 밋밋」 → 기본안 「추천대로」)
// 곡과 소리는 cooksong.js(순수) · 여기는 틀고 멈추기만 (섬 음악 islebgm.js와 같은 틀 — 자연 소리·축하 소리는 없다):
//   · 🍳 주방 창이 열린 동안(cookview가 cookMusicStart(probe) · 닫을 때 cookMusicStop) · probe() → { scene: 'prep' | 'cook' } | null
//   · 장면 바뀜(🔪 고르기 ↔ 🍳 요리 중)은 **다음 마디부터** 악기만 바뀐다(곡이 끊기지 않게)
//   · ⚙ 이벤트 배경음악(settings.bgm)을 끄면 안 남 — 설정을 이 파일이 직접 읽는다
//   · 🔊 낱말을 읽는 동안에는 뺐다가 끝나면 끊긴 다음 마디부터 이어서 (v491 — voicehold.js)
//   · 주방 위 🎵 단추로 진우가 끄고 켬(이 기기에 기억 · 못 읽으면 켬) · 앱을 내리면 바로 뺌 · 끊긴 4마디 덩이 처음부터 이어서
// ★ 지킴이: "멈춰야 하나"는 0.1초마다 처음부터 다시 따진다(islebgm.js·gamebgm.js와 같이 — 켜는 신호·끄는 신호의 짝을 맞추지 않는다)
// ★ 화면(DOM)을 만지지 않는다 — 🎵 단추 모양은 cookview가 cookMusicOn()으로 그린다
// 📤 기록: 소리가 난 초(cookMusicSec — 소리 장치 시계로 · 기기 음량·음소거는 모름) · 🎵로 끈 수(cookMusicOff)·켠 수(cookMusicOn) → 🍳🎵 줄

import { COOK_SONG, barSec, makeBus, scheduleBar } from './cooksong.js';
import { audioContext, unlockMusic } from './sfx.js';
import { applyDailyDelta } from './db.js';
import { VOICE, makeVoiceHold, makeHeard } from './voicehold.js'; // 🔊 말소리가 나올 때 멈춤 (v491)
import { isleMusicState } from './islebgm.js'; // 🏝️ 섬 창이 열려 있으면 양보 — 두 음악이 함께 나지 않게 (Codex 316 P2)

const ON_KEY = 'shincoach.cookMusicOn';
const POS_KEY = 'shincoach.cookMusicPos';

/** 정해 둔 값 — 시험이 tick을 0으로 두면 저절로 돌지 않는다(cookMusicTick을 직접 부른다) */
export const COOK_BGM = {
  volume: 0.18,  // 음악 전체 — 게임기·섬 음악과 같은 크기(효과음 한 음 0.14~0.2보다 작게 · 재기 `.context/v468/measure468.mjs`)
  fadeIn: 1.0,   // 들어올 때(초)
  fadeOut: 0.7,  // 빠질 때(초)
  tick: 100,     // 따지기·예약 주기(ms)
  ahead: 0.3,    // 이만큼 앞의 마디까지 미리 예약(초) — 짧게 두어 장면이 바뀌면 바로 다음 마디부터
  phrase: 4,     // 이어서 틀 때 이 마디 덩이의 처음부터
  secMax: 3600,  // 한 번 틀어 둔 동안 세는 윗값(초)
};
/** 날 기록 칸 (db.js DAILY_KEYS에도) */
export const COOK_MUSIC_DAY = { sec: 'cookMusicSec', off: 'cookMusicOff', on: 'cookMusicOn' };

const hold = makeVoiceHold();
const tails = new Set(); // 천천히 빠지는 중인 음악
const heard = makeHeard(COOK_BGM.secMax); // 낱말마다 끊겨도 들린 초가 안 새게
const st = {
  open: false,    // 주방 창이 열려 있나
  probe: null,    // () => { scene } | null
  on: loadOn(),   // 🎵 진우가 켜 두었나
  timer: null,
  run: null,      // 소리가 나는 중이면 { ctx, master, bus, scene, nextAt, live, c0, day }
  pos: loadPos(), // 다음에 낼 마디
  mid: false,     // 🔊 말소리 때문에 끊겼나 — 4마디 덩이 처음이 아니라 다음 마디부터 잇는다
  hooked: false,
  allowAt: -1,    // ⚙ 설정을 마지막으로 읽은 때(ms)
  allowed: true,
};

function loadOn() {
  try { return localStorage.getItem(ON_KEY) !== '0'; } catch { return true; }
}
function loadPos() {
  try {
    const v = Number(localStorage.getItem(POS_KEY));
    return Number.isInteger(v) && v >= 0 && v < 1000 ? v : 0;
  } catch { return 0; }
}
function savePos() {
  try { localStorage.setItem(POS_KEY, String(st.pos)); } catch { /* 저장 못 해도 음악은 나온다 */ }
}
function todayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
/** 📤 하루 기록에 더하기 — 못 적어도 음악은 그대로 · day를 주면 그날에(자정을 넘긴 들린 초는 전날 몫을 전날에) */
function note(delta, day = todayKey()) {
  applyDailyDelta(day, delta).catch(() => {});
}
const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

/** ⚙ 이벤트 배경음악 — 이 기기 설정을 2초마다 다시 읽는다(없거나 못 읽으면 켬) */
export function cookMusicAllowed() {
  const t = nowMs();
  if (st.allowAt < 0 || t - st.allowAt > 2000) {
    st.allowAt = t;
    try {
      const s = JSON.parse(localStorage.getItem('shincoach.settings') || '{}');
      st.allowed = !(s && s.bgm === false);
    } catch { st.allowed = true; }
  }
  return st.allowed;
}
/** 🎵 단추 모양 — 켜 두었나 */
export function cookMusicOn() {
  return st.on;
}
/** 지금 상태 (시험·진단용) */
export function cookMusicState() {
  const r = st.run;
  return { open: st.open, on: st.on, allowed: st.allowed, playing: !!r, scene: r ? r.scene : '', pos: st.pos, timer: st.timer !== null };
}

function isleOpen() {
  try { return !!isleMusicState().open; } catch { return false; }
}
function probeNow() {
  try {
    const p = st.probe ? st.probe() : null;
    if (!p || typeof p !== 'object') return null;
    return { scene: p.scene === 'cook' ? 'cook' : 'prep' };
  } catch { return null; }
}
/** 멈춰야 하는 까닭 — 없으면 '' */
export function cookMusicBlock(p = probeNow()) {
  if (!st.open) return 'idle';
  if (isleOpen()) return 'isle'; // 섬 탐험을 누르고 열리는 사이에 주방을 열었으면 — 늦게 열린 섬 창이 위에 덮인다 (Codex 316 P2)
  if (!cookMusicAllowed()) return 'setting';
  if (!st.on) return 'off';
  if (typeof document !== 'undefined' && document.hidden) return 'hidden';
  if (!p) return 'over';
  if (hold.look()) return 'voice';
  return '';
}

// ── 틀기 ──

function start(ctx, scene) {
  const t0 = ctx.currentTime + 0.03;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, t0);
  master.gain.exponentialRampToValueAtTime(COOK_BGM.volume, t0 + COOK_BGM.fadeIn);
  master.connect(ctx.destination);
  const b = st.pos % COOK_SONG.bars.length;
  st.pos = st.mid ? b : b - (b % COOK_BGM.phrase); // 덩이 가운데서 시작하면 어색하다 · 🔊 말소리 뒤에는 그 자리에서
  st.mid = false;
  st.run = { ctx, master, bus: makeBus(ctx, master), scene, nextAt: t0 + 0.02, live: [], c0: ctx.currentTime, day: todayKey() };
}

/** 앞으로 ahead초 안에 시작할 마디를 예약 — 마디마다 지금 장면의 악기로 · 곡 끝이면 처음으로 */
function pump(ctx) {
  const r = st.run;
  if (r.nextAt < ctx.currentTime) r.nextAt = ctx.currentTime + 0.05; // 타이머가 오래 멈췄다 돌면 놓친 마디를 쌓지 않고 지금부터
  while (r.nextAt < ctx.currentTime + COOK_BGM.ahead) {
    const b = st.pos;
    r.last = { b, at: Math.max(r.nextAt, ctx.currentTime + 0.02) };
    r.live.push(...scheduleBar(ctx, r.bus, r.scene, b, r.last.at));
    r.nextAt += barSec();
    st.pos = (b + 1) % COOK_SONG.bars.length;
    savePos();
  }
  r.live = r.live.filter((x) => x.end > ctx.currentTime);
}

/** 한 곡의 소리를 sec 초에 걸쳐 줄이고 예약해 둔 음을 그때 끈다 */
function damp(r, sec) {
  const t = r.ctx.currentTime;
  try {
    const g = r.master.gain;
    if (typeof g.cancelAndHoldAtTime === 'function') g.cancelAndHoldAtTime(t);
    else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(v, 0.0001), t); }
    g.exponentialRampToValueAtTime(0.0001, t + sec);
  } catch { /* 이미 닫힌 컨텍스트 */ }
  for (const { o } of r.live) {
    try { o.stop(t + sec + 0.05); } catch { /* 이미 끝난 것 */ }
  }
}
/** 🔊 천천히 빠지는 중인 음악도 말소리가 나면 바로 빠지게 (v491 Codex 374차) */
function hushTails() {
  for (const r of tails) damp(r, VOICE.fade / 1000);
  tails.clear();
}

/** 소리를 빼고 예약해 둔 음을 끈다 (자리는 기억) */
function fadeOut(sec = COOK_BGM.fadeOut) {
  const r = st.run;
  if (!r) return;
  st.run = null;
  const played = heard.add(r.ctx.currentTime - r.c0, r.day);
  if (played > 0) note({ [COOK_MUSIC_DAY.sec]: played }, r.day);
  damp(r, sec);
  if (sec > VOICE.fade / 1000) tails.add(r);
  setTimeout(() => { tails.delete(r); try { r.master.disconnect(); } catch { /* 이미 끊김 */ } }, (sec + 0.3) * 1000);
  savePos();
}

/** 0.1초마다 — 멈출 까닭이 있으면 빼고, 없으면 틀고 앞 마디를 예약한다 */
export function cookMusicTick() {
  const p = probeNow();
  const ctx = audioContext();
  const why = cookMusicBlock(p);
  if (why === 'voice') {
    hushTails();
    const r = st.run;
    if (r) {
      st.mid = true;
      if (r.last && r.last.at > r.ctx.currentTime) st.pos = r.last.b; // 아직 안 난 마디 — 말소리 뒤에 그 마디부터 (Codex 373차)
    }
  } else if (why) st.mid = false;
  if (why || !ctx || ctx.state !== 'running') { fadeOut(why === 'voice' ? VOICE.fade / 1000 : undefined); return; }
  if (!st.run || st.run.ctx !== ctx) { fadeOut(); start(ctx, p.scene); }
  st.run.scene = p.scene; // 장면 바뀜 — 다음 마디부터 그 장면의 악기로
  const day = todayKey();
  if (day !== st.run.day) { // 자정 — 그때까지 들린 초는 전날에 적고 새 날로
    const r = st.run;
    const sec = heard.add(ctx.currentTime - r.c0, r.day);
    if (sec > 0) note({ [COOK_MUSIC_DAY.sec]: sec }, r.day);
    r.c0 = ctx.currentTime; // 셈 기준은 지금으로 — 윗값에 잘린 전날 몫이 새 날로 넘어가지 않게 (Codex 316 P3)
    r.day = day;
  }
  pump(ctx);
}

function hook() {
  if (st.hooked) return;
  st.hooked = true;
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => { if (document.hidden) fadeOut(); });
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', () => fadeOut());
    window.addEventListener('shincoach:ttsstart', () => { hushTails(); if (st.open) { hold.start(); cookMusicTick(); } }); // 🔊 첫 낱말이 음악에 묻히지 않게 바로
  }
}

// ── 주방 창이 부르는 것 ──

/** 주방 창이 열렸다 (요리하기를 누른 손길 안) — probe() → { scene } | null */
export function cookMusicStart(probe) {
  hook();
  st.open = true;
  st.probe = typeof probe === 'function' ? probe : null;
  st.allowAt = -1;
  st.mid = false;
  hold.reset();
  if (cookMusicAllowed() && st.on) unlockMusic(); // 누른 손길 안 — 창을 여는 사이 손길이 끝나도 소리가 나게
  if (st.timer === null && COOK_BGM.tick > 0) {
    st.timer = setInterval(cookMusicTick, COOK_BGM.tick);
    if (st.timer && typeof st.timer.unref === 'function') st.timer.unref();
  }
  cookMusicTick();
}
/**
 * 주방을 누를 때마다 — 앱을 내렸다 돌아와 소리 장치가 잠든 채여도 누른 손길 안에서 깨운다 (Codex 316 P2 · 섬 isleMusicWake와 같음)
 * 창이 열려 있고 ⚙·🎵가 켜져 있을 때만
 */
export function cookMusicWake() {
  if (st.open && st.on && cookMusicAllowed()) unlockMusic();
}
/** 주방 창을 닫았다 — 몇 번 불러도 된다 */
export function cookMusicStop() {
  st.open = false;
  st.probe = null;
  if (st.timer !== null) { clearInterval(st.timer); st.timer = null; }
  fadeOut();
}
/** 🎵 진우가 눌렀다 — 끄기·켜기 · 이 기기에 기억 → 새 상태 */
export function toggleCookMusic() {
  st.on = !st.on;
  try { localStorage.setItem(ON_KEY, st.on ? '1' : '0'); } catch { /* 이번만 */ }
  note(st.on ? { [COOK_MUSIC_DAY.on]: 1 } : { [COOK_MUSIC_DAY.off]: 1 });
  if (st.on && cookMusicAllowed()) unlockMusic(); // 누른 손길 안 — 다시 켜도 소리가 나게
  cookMusicTick();
  return st.on;
}
