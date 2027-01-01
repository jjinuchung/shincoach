// 🏝️ 섬 탐험 음악 — 언제 소리가 나는가 (v457 · 2026-12-18 아버님 「음악이 없어서 밋밋하다」 → 기본안 → 「바로 구현해」)
// 곡과 소리는 islesong.js(순수) · 여기는 틀고 멈추기만 (gamebgm.js와 같은 틀):
//   · 섬 창이 열린 동안(isleview가 isleMusicStart(probe) · 닫을 때 isleMusicStop) · probe() → { scene, rain } | null(🌅 하루 끝 등 — 뺀다)
//   · 같은 곡 안의 장면 바뀜(🚶 들판 ↔ 🧗 오르기 ↔ 🪁 날기)은 **다음 마디부터** 악기만 바뀐다(곡이 끊기지 않게) ·
//     🧩 동굴처럼 곡이 바뀌면 지난 곡을 빼면서 새 곡을 천천히 들인다
//   · 자연 소리(새·물방울 — 가끔 짧게 · v458부터 늘 깔리는 바람·파도·비 잡음 없음)는 음악과 함께 · 🎵로 끄면 함께 꺼진다(효과음 sfx는 그대로)
//   · ⚙ 이벤트 배경음악(settings.bgm)을 끄면 안 남 — 설정을 이 파일이 직접 읽는다(player.js 시험 틀이 정적 import를 지워 거기서 부르지 않는다)
//   · 🔊 낱말을 읽는 동안에는 뺐다가 끝나면 끊긴 다음 마디부터 이어서 (v491 — voicehold.js · 짧은 축하 소리는 효과음처럼 그대로)
//   · 섬 위 🎵 단추로 진우가 끄고 켬(이 기기에 기억 · 못 읽으면 켬) · 앱을 내리면 바로 뺌 · 곡마다 끊긴 4마디 덩이 처음부터 이어서
// ★ 지킴이: "멈춰야 하나"는 0.1초마다 처음부터 다시 따진다(calm.js·gamebgm.js와 같이 — 켜는 신호·끄는 신호의 짝을 맞추지 않는다)
// ★ 화면(DOM)을 만지지 않는다 — 🎵 단추 모양은 isleview가 isleMusicOn()으로 그린다
// 📤 기록: 소리가 난 초(isleMusicSec — 소리 장치 시계로 · 기기 음량·음소거는 모름) · 🎵로 끈 수(isleMusicOff)·켠 수(isleMusicOn) → 🏝️ 줄

import { songOf, barSec, makeBus, scheduleBar, scheduleJingle, ambFor, chirp, drip } from './islesong.js';
import { audioContext, unlockMusic } from './sfx.js';
import { applyDailyDelta } from './db.js';
import { VOICE, makeVoiceHold, makeHeard } from './voicehold.js'; // 🔊 말소리가 나올 때 멈춤 (v491)

const ON_KEY = 'shincoach.isleMusicOn';
const POS_KEY = 'shincoach.isleMusicPos';

/** 정해 둔 값 — 시험이 tick을 0으로 두면 저절로 돌지 않는다(isleMusicTick을 직접 부른다) */
export const ISLE_BGM = {
  volume: 0.18,  // 음악 전체 — 게임기 음악과 같은 크기(효과음 한 음 0.14~0.2보다 작게)
  amb: 1,        // 자연 소리(새·물방울) 전체 (몫은 islesong AMB_LEVEL)
  fadeIn: 1.2,   // 들어올 때(초) — 섬은 오래 노니 천천히
  fadeOut: 0.8,  // 빠질 때(초)
  tick: 100,     // 따지기·예약 주기(ms)
  ahead: 0.3,    // 이만큼 앞의 마디까지 미리 예약(초) — 짧게 두어 장면이 바뀌면 바로 다음 마디부터
  phrase: 4,     // 이어서 틀 때 이 마디 덩이의 처음부터
  secMax: 3600,  // 한 번 틀어 둔 동안 세는 윗값(초)
  bird: [4, 10],     // 새가 우는 간격(초)
  drip: [1.2, 4],    // 물방울 간격(초)
};

const hold = makeVoiceHold();
const tails = new Set(); // 천천히 빠지는 중인 곡들
const heard = makeHeard(ISLE_BGM.secMax); // 낱말마다 끊겨도 들린 초가 안 새게
const st = {
  open: false,    // 섬 창이 열려 있나
  probe: null,    // () => { scene, rain } | null
  on: loadOn(),   // 🎵 진우가 켜 두었나
  timer: null,
  run: null,      // 소리가 나는 중이면 { ctx, master, bus, ambOut, song, scene, nextAt, live, c0, day, birdAt, dripAt }
  jingle: null,   // 축하 소리 길 { ctx, g } — 음악을 빼도 끝까지 들리게 따로
  pos: loadPos(), // { 곡 id: 다음에 낼 마디 }
  mid: '',        // 🔊 말소리 때문에 끊긴 곡 — 4마디 덩이 처음이 아니라 다음 마디부터 잇는다
  hooked: false,
  allowAt: -1,    // ⚙ 설정을 마지막으로 읽은 때(ms)
  allowed: true,
};

function loadOn() {
  try { return localStorage.getItem(ON_KEY) !== '0'; } catch { return true; }
}
function loadPos() {
  const out = {};
  try {
    const p = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
    if (p && typeof p === 'object' && !Array.isArray(p)) for (const [k, v] of Object.entries(p)) if (Number.isInteger(v) && v >= 0 && v < 1000) out[k] = v;
  } catch { /* 처음부터 */ }
  return out;
}
function savePos() {
  try { localStorage.setItem(POS_KEY, JSON.stringify(st.pos)); } catch { /* 저장 못 해도 음악은 나온다 */ }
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
const rand = (a, b) => a + Math.random() * (b - a);

/** ⚙ 이벤트 배경음악 — 이 기기 설정을 2초마다 다시 읽는다(없거나 못 읽으면 켬) */
export function isleMusicAllowed() {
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
export function isleMusicOn() {
  return st.on;
}
/** 지금 상태 (시험·진단용) */
export function isleMusicState() {
  const r = st.run;
  return { open: st.open, on: st.on, allowed: st.allowed, playing: !!r, song: r ? r.song.id : '', scene: r ? r.scene : '', pos: { ...st.pos }, timer: st.timer !== null };
}

function probeNow() {
  try {
    const p = st.probe ? st.probe() : null;
    if (!p || typeof p !== 'object') return null;
    return { scene: String(p.scene || 'walk'), rain: !!p.rain };
  } catch { return null; }
}
/** 멈춰야 하는 까닭 — 없으면 '' */
export function isleMusicBlock(p = probeNow()) {
  if (!st.open) return 'idle';
  if (!isleMusicAllowed()) return 'setting';
  if (!st.on) return 'off';
  if (typeof document !== 'undefined' && document.hidden) return 'hidden';
  if (!p) return 'over';
  if (hold.look()) return 'voice';
  return '';
}

// ── 틀기 ──

function start(ctx, song, scene) {
  const t0 = ctx.currentTime + 0.03;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, t0);
  master.gain.exponentialRampToValueAtTime(ISLE_BGM.volume, t0 + ISLE_BGM.fadeIn);
  master.connect(ctx.destination);
  const ambOut = ctx.createGain();
  ambOut.gain.setValueAtTime(0.0001, t0);
  ambOut.gain.exponentialRampToValueAtTime(ISLE_BGM.amb, t0 + ISLE_BGM.fadeIn);
  ambOut.connect(ctx.destination);
  const b = (st.pos[song.id] || 0) % song.bars.length;
  st.pos[song.id] = st.mid === song.id ? b : b - (b % ISLE_BGM.phrase); // 덩이 가운데서 시작하면 어색하다 · 🔊 말소리 뒤에는 그 자리에서 (읽을 때마다 같은 네 마디로 돌아가지 않게)
  st.mid = '';
  const now = ctx.currentTime;
  st.run = {
    ctx, master, bus: makeBus(ctx, master), ambOut, song, scene, nextAt: t0 + 0.02, live: [], c0: now, day: todayKey(),
    birdAt: now + rand(1, 3), dripAt: now + rand(0.3, 1.2),
  };
}

/** 앞으로 ahead초 안에 시작할 마디를 예약 — 마디마다 지금 장면의 악기로 · 곡 끝이면 처음으로 */
function pump(ctx) {
  const r = st.run;
  if (r.nextAt < ctx.currentTime) r.nextAt = ctx.currentTime + 0.05; // 타이머가 오래 멈췄다 돌면 놓친 마디를 쌓지 않고 지금부터
  while (r.nextAt < ctx.currentTime + ISLE_BGM.ahead) {
    const b = st.pos[r.song.id] || 0;
    r.last = { b, at: Math.max(r.nextAt, ctx.currentTime + 0.02) };
    r.live.push(...scheduleBar(ctx, r.bus, r.scene, b, r.last.at));
    r.nextAt += barSec(r.song);
    st.pos[r.song.id] = (b + 1) % r.song.bars.length;
    savePos();
  }
  r.live = r.live.filter((x) => x.end > ctx.currentTime);
}

/** 자연 소리 — 새·물방울만 가끔 (늘 깔리는 바람·파도·비 잡음은 v458에 뺐다 — 아버님 「잡음 같아 거슬려」) */
function ambTick(ctx, p) {
  const r = st.run;
  const a = ambFor(p.scene);
  const t = ctx.currentTime;
  if (a.birds && !p.rain && t >= r.birdAt) {
    r.birdAt = t + rand(ISLE_BGM.bird[0], ISLE_BGM.bird[1]);
    r.live.push(...chirp(ctx, r.ambOut, t + 0.05));
  }
  if (a.drips && t >= r.dripAt) {
    r.dripAt = t + rand(ISLE_BGM.drip[0], ISLE_BGM.drip[1]);
    r.live.push(...drip(ctx, r.ambOut, t + 0.05));
  }
}

/** 한 곡의 소리를 sec 초에 걸쳐 줄이고 예약해 둔 음을 그때 끈다 */
function damp(r, sec) {
  const t = r.ctx.currentTime;
  for (const node of [r.master, r.ambOut]) {
    try {
      const g = node.gain;
      if (typeof g.cancelAndHoldAtTime === 'function') g.cancelAndHoldAtTime(t);
      else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(v, 0.0001), t); }
      g.exponentialRampToValueAtTime(0.0001, t + sec);
    } catch { /* 이미 닫힌 컨텍스트 */ }
  }
  for (const { o } of r.live) {
    try { o.stop(t + sec + 0.05); } catch { /* 이미 끝난 것 */ }
  }
}
/** 🔊 천천히 빠지는 중인 앞 곡(동굴에 들어갈 때의 들판 곡)도 말소리가 나면 바로 빠지게 (v491 Codex 374차) */
function hushTails() {
  for (const r of tails) damp(r, VOICE.fade / 1000);
  tails.clear();
}

/** 소리를 빼고 예약해 둔 음·자연 소리를 끈다 (자리는 기억) */
function fadeOut(sec = ISLE_BGM.fadeOut) {
  const r = st.run;
  if (!r) return;
  st.run = null;
  const played = heard.add(r.ctx.currentTime - r.c0, r.day);
  if (played > 0) note({ isleMusicSec: played }, r.day);
  damp(r, sec);
  if (sec > VOICE.fade / 1000) tails.add(r);
  setTimeout(() => { tails.delete(r); try { r.master.disconnect(); r.ambOut.disconnect(); } catch { /* 이미 끊김 */ } }, (sec + 0.3) * 1000);
  savePos();
}

/** 0.1초마다 — 멈출 까닭이 있으면 빼고, 없으면 틀고 앞 마디를 예약하고 자연 소리를 맞춘다 */
export function isleMusicTick() {
  const p = probeNow();
  const ctx = audioContext();
  const why = isleMusicBlock(p);
  if (why && why !== 'over' && why !== 'voice') stopJingles(); // 🌅 하루 끝(over)의 노을 소리는 음악이 빠져도 끝까지 (Codex 294 P3) · 🔊 말소리 때도(효과음처럼)
  if (why === 'voice') {
    hushTails();
    const r = st.run;
    if (r) {
      st.mid = r.song.id;
      if (r.last && r.last.at > r.ctx.currentTime) st.pos[r.song.id] = r.last.b; // 미리 걸어 두기만 하고 아직 안 난 마디 — 말소리 뒤에 그 마디부터 (Codex 373차)
    }
  } else if (why) st.mid = '';
  if (why || !ctx || ctx.state !== 'running') { fadeOut(why === 'voice' ? VOICE.fade / 1000 : undefined); return; }
  const song = songOf(p.scene);
  if (!st.run || st.run.ctx !== ctx || st.run.song !== song) { fadeOut(); start(ctx, song, p.scene); }
  st.run.scene = p.scene; // 같은 곡 안의 장면 바뀜 — 다음 마디부터 그 장면의 악기로
  const day = todayKey();
  if (day !== st.run.day) { // 자정 — 그때까지 들린 초는 전날에 적고 새 날로 (Codex 294 P3)
    const r = st.run;
    const sec = heard.add(ctx.currentTime - r.c0, r.day);
    if (sec > 0) note({ isleMusicSec: sec }, r.day);
    r.c0 = ctx.currentTime;
    r.day = day;
  }
  pump(ctx);
  ambTick(ctx, p);
}

function hook() {
  if (st.hooked) return;
  st.hooked = true;
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => { if (document.hidden) { fadeOut(); stopJingles(); } });
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', () => fadeOut());
    window.addEventListener('shincoach:ttsstart', () => { hushTails(); if (st.open) { hold.start(); isleMusicTick(); } }); // 🔊 첫 낱말이 음악에 묻히지 않게 바로
  }
}

// ── 섬 창이 부르는 것 ──

/** 섬 띠를 누른 손길 안에서 — 창을 여는 사이 손길이 끝나도 소리가 나게 미리 깨운다 */
export function isleMusicWake() {
  if (isleMusicAllowed() && st.on) unlockMusic();
}
/** 섬 창이 열렸다 — probe() → { scene, rain } | null */
export function isleMusicStart(probe) {
  hook();
  st.open = true;
  st.probe = typeof probe === 'function' ? probe : null;
  st.allowAt = -1;
  st.mid = '';
  hold.reset();
  if (isleMusicAllowed() && st.on) unlockMusic();
  if (st.timer === null && ISLE_BGM.tick > 0) {
    st.timer = setInterval(isleMusicTick, ISLE_BGM.tick);
    if (st.timer && typeof st.timer.unref === 'function') st.timer.unref();
  }
  isleMusicTick();
}
/** 섬 창을 닫았다 — 몇 번 불러도 된다 */
export function isleMusicStop() {
  st.open = false;
  st.probe = null;
  if (st.timer !== null) { clearInterval(st.timer); st.timer = null; }
  fadeOut();
  stopJingles();
}
/** 🎵 진우가 눌렀다 — 끄기·켜기 · 이 기기에 기억 → 새 상태 */
export function toggleIsleMusic() {
  st.on = !st.on;
  if (!st.on) stopJingles();
  try { localStorage.setItem(ON_KEY, st.on ? '1' : '0'); } catch { /* 이번만 */ }
  note(st.on ? { isleMusicOn: 1 } : { isleMusicOff: 1 });
  if (st.on && isleMusicAllowed()) unlockMusic(); // 누른 손길 안 — 다시 켜도 소리가 나게
  isleMusicTick();
  return st.on;
}
/**
 * 짧은 축하 소리 — 음악이 켜져 있고 소리 장치가 깨어 있을 때만 · 음악을 빼는 중이어도 끝까지 들리게 따로 길을 낸다
 * (🌅 하루 끝처럼 곧 음악이 빠질 때도)
 */
export function isleJingle(kind) {
  if (!st.open || !isleMusicAllowed() || !st.on) return false;
  if (typeof document !== 'undefined' && document.hidden) return false; // 내린 동안 늦게 풀린 저장이 울리지 않게
  const ctx = audioContext();
  if (!ctx || ctx.state !== 'running') return false;
  if (!st.jingle || st.jingle.ctx !== ctx) {
    const g = ctx.createGain();
    g.gain.value = ISLE_BGM.volume * 1.8; // 효과음(0.14~)보다는 작게 · 음악 위에서 들리게
    g.connect(ctx.destination);
    st.jingle = { ctx, g, live: [] };
  }
  const j = st.jingle;
  j.live = j.live.filter((x) => x.end > ctx.currentTime);
  j.live.push(...scheduleJingle(ctx, j.g, kind, ctx.currentTime + 0.03));
  return true;
}
/** 축하 소리 멈춤 — 🎵 끄기·창 닫기·앱 내림·⚙ 끔 (Codex 294 P3) · 다음 축하 소리는 새 길로 */
function stopJingles() {
  const j = st.jingle;
  if (!j) return;
  st.jingle = null;
  const t = j.ctx.currentTime;
  try { j.g.gain.cancelScheduledValues(t); j.g.gain.setValueAtTime(0.0001, t); } catch { /* 닫힌 장치 */ }
  for (const { o } of j.live) { try { o.stop(t + 0.02); } catch { /* 이미 끝남 */ } }
  setTimeout(() => { try { j.g.disconnect(); } catch { /* 이미 끊김 */ } }, 300);
}
