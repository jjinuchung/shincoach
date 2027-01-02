// 🎵 이벤트 음악 — 🧩 퍼즐 · ⚔️ 배틀 · 🎯 잡기 · 🔤 짝 맞추기 · 🚀 로켓단 창이 열릴 때 깔린다.
//
// v493 (2027-01-01 아버님 「로켓단이 나타났을 때는 어떠한 배경음악도 나오지 않던데 … 긴박한 전투의 음악 같은」): 🚀 로켓단 화면은 처음부터 음악이 없었다 →
//   전투곡을 따로 묶어(ROCKET_SONGS) play('rocket') — 차례·이어 듣기도 따로 기억 · 못 받았으면(인터넷 없음) 받아 둔 열 곡에서
//
// v487 (2026-12-31): 네모파 합성 곡 하나(「비프음 같고 늘 똑같다」)를 **새로 쓴 열 곡**으로 — 실제 악기 소리로 연주한 파일(evsongs.js · audio/ev/).
//   진짜 포켓몬 음악은 저작물이라 공개 저장소에 둘 수 없어, 곡은 모두 이 앱을 위해 새로 썼다.
//
// · 창이 열릴 때마다 **다른 곡** — 열 곡을 섞어 한 번씩 다 틀고 다시 섞는다(바뀌는 곳에서도 같은 곡이 연달아 안 나옴) · 앱을 껐다 켜도 차례가 이어진다
// · 다시 그 곡 차례가 오면 지난번에 끊긴 곳의 **다음 구간**부터 — 늘 같은 도입부만 듣지 않게 (예전 「이어서」 약속 그대로)
// · 곡이 끝나면 다음 곡
// · 파일은 앱을 켠 뒤 뒤에서 하나씩 받아 이 기기에 둔다(EV_CACHE — 새 판이 와도 다시 받지 않음 · sw.js는 audio/를 건드리지 않음).
//   아직 하나도 못 받았으면 그 자리에서 받아 튼다 · 인터넷이 없으면 소리 없이 지나간다(옛 합성음을 대신 틀지 않는다)
//
// 🔊 말소리가 나오는 동안에는 멈춘다 (v488, 2027-01-01 아버님 「영어 말소리가 나올 때 음악이 동시에 들려서 듣기 불편해」)
//   말소리 = 🎬 영상에서 나오는 문장(퍼즐·배틀의 다시 듣기) · 낱말 읽기(음성 합성 — 국어·논술 곡이 없는 기기의 🎒 여행·🚚 이사). 창이 열린 동안 0.1초마다 **처음부터 다시** 따진다 —
//   켜는 신호·끄는 신호의 짝을 믿지 않으니 말이 어떻게 끝나든(끝까지·멈춤·창 닫힘) 혼자 풀린다. 시작은 신호(영상 play · 'shincoach:ttsstart')로 바로 안다.
//
// 🎤 말하기 확인(음성 인식)이 도는 동안에는 멈춘다 — 음악이 마이크로 들어가면 인식률이 떨어진다.
//   speak.js가 'shincoach:micstart' / 'shincoach:micend'를 쏘고 여기서 받는다.
//   끝 신호를 놓쳐도 스스로 다시 시작하도록 지킴이를 둔다 (v70·v80에서 배운 것 —
//   전역 상태는 꼬여도 혼자 풀려야 한다. 안 그러면 아이가 앱을 껐다 켜야 한다).

import { EV_SONGS, EV_DIR, HALL_SONG, ROCKET_SONGS } from './evsongs.js';
import { VOICE, voiceNow } from './voicehold.js'; // 🔊 섬·주방 음악과 같은 규칙 (v491)
export { voiceNow };

/** 정해 둔 값 — volume: 파일이 -19 LUFS · v487의 0.25에서 4dB 줄임(v488 아버님 「음악 소리도 약간 줄여줘」) */
export const EV = {
  volume: 0.16,
  fadeIn: 500,          // 가운데서 시작할 때 (ms)
  fadeOut: 450,         // 창이 닫힐 때
  micFade: 120,         // 🎤 마이크가 켜질 때는 빨리
  voiceFade: VOICE.fade, // 🔊 말소리가 나올 때도 빨리
  voiceLook: 100,       // 🔊 말소리가 나오나 보는 간격
  voiceRest: VOICE.rest, // 🔊 말소리가 끝나고 다시 들어오기까지 — 퍼즐은 문장이 끝나고 0.7초 뒤 닫힌다(그 사이 음악이 잠깐 튀어나오지 않게)
  ttsMax: VOICE.ttsMax,  // 🔊 낱말 읽기가 이만큼 넘게 안 끝나면 고장으로 보고 무시 (음악이 영영 안 나오지 않게)
  step: 40,             // 음량을 바꾸는 간격
  tries: 3,             // 못 읽는 곡이 이만큼 이어지면 이번 창은 조용히
  tail: 15,             // 이만큼(초)도 안 남은 곳에서 끊겼으면 다음엔 처음부터
  micResume: 25000,     // 말하기 끝 신호를 놓쳤을 때 스스로 다시 시작하는 시간
  warmAfter: 20000,     // 앱을 켜고 이만큼 뒤에 곡을 받기 시작 (켜는 동안 느려지지 않게)
};
export const EV_CACHE = 'shinmusic-ev'; // ★ 'shincoach-'로 시작하면 새 판이 올 때 sw.js가 지운다
/** 창마다 쓰는 곡 묶음 — ev 섞어 트는 열 곡 · rocket 🚀 로켓단 전투곡 (v493) · key = 차례를 적어 두는 이름 · 곡 이름표(key)는 두 묶음을 통틀어 겹치지 않게 */
const POOLS = { ev: { songs: EV_SONGS, key: 'shincoach.evMusic' }, rocket: { songs: ROCKET_SONGS, key: 'shincoach.rocketMusic' } };
const ALL = [...ROCKET_SONGS, ...EV_SONGS]; // 받아 두는 차례 — 열 곡을 이미 받은 기기는 로켓단 곡부터

const byKey = (k) => ALL.find((s) => s.key === k) || null;
const poolOf = (k) => (POOLS.rocket.songs.some((s) => s.key === k) ? POOLS.rocket : POOLS.ev);

// ── 순수 ──

/** 저장한 차례 고쳐 읽기 → { bag: [남은 곡], last: 마지막에 튼 곡, at: { 곡: 다음에 시작할 초 } } · songs = 그 묶음의 곡(v493) */
export function evState(raw, songs = EV_SONGS) {
  const o = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const at = {};
  const mine = (k) => songs.some((s) => s.key === k);
  for (const s of songs) {
    const v = o.at && Object.prototype.hasOwnProperty.call(o.at, s.key) ? o.at[s.key] : 0;
    if (s.marks.includes(v) && v > 0) at[s.key] = v;
  }
  return { bag: [...new Set(Array.isArray(o.bag) ? o.bag : [])].filter(mine), last: mine(o.last) ? o.last : '', at };
}

/** 묶음의 곡 섞기 — last가 맨 앞에 오지 않게 */
export function evShuffle(last, rng = Math.random, songs = EV_SONGS) {
  const a = songs.map((s) => s.key);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a[0] === last) a.push(a.shift());
  return a;
}

/**
 * 다음 곡 고르기 → { key, state } · have = 이 기기에 받아 둔 곡(없으면 아무 곡이나 — 그 자리에서 받는다)
 * 받아 둔 곡이 남은 차례에 없으면 새로 섞어 받아 둔 곡으로 (방금 튼 곡은 다른 곡이 있으면 피한다)
 */
export function evNext(state, have, rng = Math.random, songs = EV_SONGS) {
  const some = songs.some((s) => have.has(s.key));
  const ok = (k) => !some || have.has(k);
  let bag = state.bag.slice();
  let key = bag.find((k) => ok(k) && k !== state.last);
  if (!key) {
    bag = evShuffle(state.last, rng, songs);
    key = bag.find((k) => ok(k) && k !== state.last) || bag.find(ok) || bag[0];
  }
  return { key, state: { ...state, bag: bag.filter((k) => k !== key), last: key } };
}

/** 끊긴 곳(초) → 다음에 시작할 초: 그다음 구간의 첫 박 · 얼마 안 남았으면 처음부터(0) */
export function evResume(song, sec) {
  const m = song.marks.find((x) => x > sec + 0.5);
  return m && song.sec - m > EV.tail ? m : 0;
}

// ── 브라우저 ──

const deps = {
  voice: () => voiceNow(typeof document === 'undefined' ? null : document, typeof window === 'undefined' ? null : window),
  audio: () => new Audio(),
  fetch: (u) => fetch(u),
  caches: () => (typeof caches === 'undefined' ? null : caches),
  url: (b) => URL.createObjectURL(b),
  revoke: (u) => URL.revokeObjectURL(u),
  now: () => performance.now(),
  rng: () => Math.random(),
  every: (f, ms) => { const t = setInterval(f, ms); if (t && t.unref) t.unref(); return t; }, // unref = 시험(node)에서만 — 창을 못 닫고 실패한 시험이 안 끝나지 않게
  unevery: (t) => clearInterval(t),
};
/** 시험용 — 가짜 <audio>·저장소·시계 */
export function setBgmDeps(d) { Object.assign(deps, d); }

let enabled = true;
let wanted = false;       // 이벤트가 "틀어 달라"고 한 상태인가
let micHold = false;      // 🎤 말하기 때문에 멈춘 상태인가
let micTimer = null;
let voiceHold = false;    // 🔊 말소리 때문에 멈춘 상태인가
let voiceAt = 0;          // 마지막으로 말소리가 난 때
let ttsFrom = null;       // 낱말 읽기가 시작된 때 (고장 지킴이)
let watch = null;         // 창이 열린 동안 말소리를 보는 타이머
let el = null;            // <audio> 하나
let src = '';             // 지금 걸린 곡의 blob 주소
let cur = '';             // 지금 걸린 곡
let pool = POOLS.ev;      // 지금 창이 쓰는 곡 묶음 (v493)
let turn = 0;             // 부를 때마다 오르는 번호 — 늦게 온 받기·재생이 새 일을 덮지 않게
let fade = null;
let broken = 0;           // 이번 창에서 이어서 못 읽은 곡 수
let scanned = null;       // 받아 둔 곡을 한 번 훑는 일
let warming = null;
let warmTimer = null;
const have = new Set();   // 이 기기에 받아 둔 곡

function load(p = poolOf(cur)) {
  try { return evState(JSON.parse(localStorage.getItem(p.key) || 'null'), p.songs); } catch { return evState(null, p.songs); }
}
function save(s, p = poolOf(cur)) {
  try { localStorage.setItem(p.key, JSON.stringify(s)); } catch { /* 저장 못 해도 음악은 나온다 */ }
}

/** 지금 상태 (시험·진단용) */
export function bgmState() {
  return { playing: !!(el && !el.paused && cur), cur, at: el ? el.currentTime : 0, volume: el ? el.volume : 0, have: [...have], micHold, voiceHold, wanted, enabled };
}

export function setBgmEnabled(on) {
  enabled = !!on;
  if (!enabled) { stop(); return; }
  if (warmTimer === null && deps.caches()) warmTimer = setTimeout(() => { warmBgm(); }, EV.warmAfter);
}

const hidden = () => typeof document !== 'undefined' && !!document.hidden;

/** 앱을 켜고 처음 한 번 — 받아 둔 곡이 무엇인지 훑는다 (인터넷이 없을 때 받아 둔 곡을 고르게) */
function scan() {
  if (!scanned) {
    scanned = (async () => {
      try {
        const c = deps.caches();
        if (!c) return;
        const names = new Set((await (await c.open(EV_CACHE)).keys()).map((r) => String(r.url).split('/').pop()));
        for (const s of ALL) if (names.has(s.file)) have.add(s.key);
      } catch { /* 저장소를 못 쓰는 창 — 그 자리에서 받는다 */ }
    })();
  }
  return scanned;
}

/** 받아 둔 곡으로 적기 — 두 묶음의 곡만 (🏆 명예의 전당 곡이 차례에 끼지 않게 · v490) */
const mark = (song) => { if (byKey(song.key)) have.add(song.key); };

/** 곡 하나 꺼내기 — 받아 둔 것이 있으면 그것 · 없으면 받아서 둔다(net = false면 안 받는다) → Blob 또는 null */
async function blobOf(song, net = true) {
  const u = EV_DIR + song.file;
  let box = null;
  try { const c = deps.caches(); box = c ? await c.open(EV_CACHE) : null; } catch { box = null; }
  if (box) {
    try {
      const hit = await box.match(u);
      if (hit) { const b = await hit.blob(); if (b.size === song.bytes) { mark(song); return b; } await box.delete(u); have.delete(song.key); } // 반쯤 받은 파일은 버리고 다시
    } catch { /* 아래에서 받는다 */ }
  }
  if (!net) return null;
  try {
    const res = await deps.fetch(u);
    if (!res || !res.ok) return null;
    const b = await res.blob();
    if (b.size !== song.bytes) return null;
    if (box) { try { await box.put(u, new Response(b, { headers: { 'Content-Type': 'audio/mp4' } })); mark(song); } catch { /* 저장 공간이 없으면 이번만 */ } }
    return b;
  } catch { return null; }
}

/** 🏆 명예의 전당 곡 꺼내기 (v490) — ⚙ 음악을 껐거나 못 받으면 null · 받은 것은 열 곡과 같은 곳에 둔다 */
export function hallBlob() {
  return enabled ? blobOf(HALL_SONG) : Promise.resolve(null);
}

/** 두 묶음의 곡을 뒤에서 하나씩 받아 둔다 · 목록에 없는 옛 파일은 지운다 — 못 받은 곡은 다음에 창이 열리거나 앱을 켤 때 다시 */
export function warmBgm() {
  if (warming || !enabled || !deps.caches()) return warming || Promise.resolve();
  warming = (async () => {
    try {
      await scan();
      const box = await deps.caches().open(EV_CACHE);
      const names = new Set([...ALL, HALL_SONG].map((s) => s.file));
      for (const r of await box.keys()) if (!names.has(String(r.url).split('/').pop())) await box.delete(r);
      for (const s of ALL) {
        if (!enabled) break;
        if (!have.has(s.key) && !(await blobOf(s))) break; // 인터넷이 없으면 그만 (다음에 다시)
      }
    } catch { /* 저장소를 못 쓰는 창 */ }
    warming = null;
  })();
  return warming;
}

function endFade() {
  if (fade !== null) { deps.unevery(fade); fade = null; }
}
/** 음량을 ms 동안 옮긴다 — 횟수가 아니라 흐른 시간으로 (늦은 타이머에도 제때 끝나게 — v340에서 배운 것) */
function fadeTo(to, ms, done) {
  endFade();
  const from = el.volume;
  const t0 = deps.now();
  const step = () => {
    const k = ms > 0 ? Math.min(1, (deps.now() - t0) / ms) : 1;
    el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k < 1) return;
    endFade();
    if (done) done();
  };
  fade = deps.every(step, EV.step);
  step();
}

function ensureEl() {
  if (el) return el;
  el = deps.audio();
  el.preload = 'auto';
  el.addEventListener('ended', () => {
    if (!cur) return;
    const s = load();
    delete s.at[cur];
    save(s);
    cur = '';
    if (wanted && enabled && !micHold) startNext();
  });
  el.addEventListener('playing', () => { broken = 0; }); // 제대로 나오면 「이어서 못 읽은 수」는 새로
  // 못 읽는 파일이면 받아 둔 것을 버리고 넘어간다 (다음에 다시 받게)
  el.addEventListener('error', () => {
    if (!cur) return;
    const song = byKey(cur);
    cur = '';
    have.delete(song.key);
    broken += 1;
    const id = turn; // 지우는 사이 창이 닫혔다 다시 열렸으면 그 창의 곡을 건드리지 않는다
    const next = () => { if (id === turn && wanted && enabled && !micHold) startNext(); };
    const c = deps.caches();
    if (!c) { next(); return; }
    c.open(EV_CACHE).then((b) => b.delete(EV_DIR + song.file)).catch(() => {}).then(next);
  });
  return el;
}

function run(from) {
  const id = turn;
  endFade();
  el.volume = from > 0 ? 0 : EV.volume;
  let p;
  try { p = el.play(); } catch { return; }
  if (from > 0) fadeTo(EV.volume, EV.fadeIn);
  // 아직 화면을 안 만져 막혔으면 조용히 — 다음 창에서 다시
  if (p && p.catch) p.catch(() => { if (id === turn) endFade(); });
}

/** 다음 곡을 걸고 튼다 */
async function startNext() {
  if (broken >= EV.tries) return;
  const id = ++turn;
  await scan();
  const live = () => id === turn && wanted && enabled && !micHold && !voiceHold && !hidden(); // 받는 사이 창이 닫히거나 화면이 꺼지면 그만
  let pick = null; let song = null; let b = null; let p = pool;
  // 받아 둔 곡이 먼저다: 이 묶음 → (🚀 전투곡이 없으면) 열 곡 → 그것도 없을 때만 받아서 튼다 — 느린 인터넷에서 받기를 기다리느라 내내 조용하지 않게(Codex 379·380)
  // 깨진 파일은 have에서 빠진다 → 받아 둔 다른 곡으로 · 못 받은 곡은 아래 warmBgm이 뒤에서 · 받기도 안 되면(인터넷 없음) 그만
  const tries = async (net) => {
    for (let i = 0; i < p.songs.length && !b && live(); i++) {
      pick = evNext(load(p), have, deps.rng, p.songs);
      song = byKey(pick.key);
      b = await blobOf(song, net);
      if (!b) { have.delete(song.key); if (!p.songs.some((s) => have.has(s.key))) break; }
    }
  };
  const got = (o) => o.songs.some((s) => have.has(s.key));
  if (got(p)) await tries(false);
  if (!b && p !== POOLS.ev && got(POOLS.ev)) { p = POOLS.ev; await tries(false); }
  if (!b) { p = pool; await tries(true); }
  if (!b || !live()) return;
  save(pick.state, p); // 정말 트는 곡만 차례에서 뺀다
  const a = ensureEl();
  endFade();
  a.pause();
  if (src) deps.revoke(src);
  src = deps.url(b);
  cur = song.key;
  a.src = src;
  const from = pick.state.at[song.key] || 0;
  if (from) { try { a.currentTime = from; } catch { /* 처음부터 */ } }
  run(from);
  warmBgm(); // 나머지도 (다 받았으면 아무 일도 안 한다)
}

/**
 * 이벤트가 열릴 때 부른다 — 부를 때마다 다른 곡 · name = 곡 묶음(없으면 열 곡 · 'rocket' 🚀 로켓단 전투곡)
 * 사용자 터치 안에서(또는 한 번이라도 만진 뒤에) 불려야 소리가 난다(모바일 정책)
 */
export function play(name = 'ev') {
  const was = wanted;
  const p = POOLS[name] || POOLS.ev;
  if (p !== pool) {
    if (was) { halt(0); cur = ''; } // 다른 창의 음악이 나오던 중이면 그 자리를 적고 바꾼다
    pool = p;
  }
  wanted = true;
  if (!was) broken = 0;
  if (watch === null) watch = deps.every(look, EV.voiceLook);
  look(); // 말소리가 나오는 중에 열렸으면 끝난 뒤에
  if (!enabled || micHold || voiceHold || hidden()) return; // 풀리면 back()이 튼다
  if (was && cur && el && !el.paused) return; // 이미 나오는 중
  startNext();
}

/** 아직 화면을 안 만져 막혔던 곡을 다시 (v493 — 앱을 열자마자 이어 가는 🚀 로켓단 배틀: 첫 탭에서) · 나오는 중이면 아무 일도 안 한다 */
export function kick() {
  if (wanted && cur && el && el.paused) back();
}

/** 이벤트가 끝날 때 — 끊긴 곳을 기억해 두고 빠진다 */
export function stop() {
  if (!wanted && !(el && !el.paused)) return;
  wanted = false;
  voiceHold = false; // 다음 창은 바로
  ttsFrom = null;
  if (watch !== null) { deps.unevery(watch); watch = null; }
  halt(EV.fadeOut);
  cur = ''; // 다음 창은 (🎤·화면 꺼짐 중에 열려도) 새 곡으로
}

function halt(ms) {
  turn += 1;
  if (!el || el.paused) return;
  if (cur) { // 창이 닫혀 빠지는 중(cur 없음)이면 자리는 이미 적었다 — 소리만 더 빨리 뺀다 (🎤·화면 꺼짐)
    const s = load();
    const at = evResume(byKey(cur), el.currentTime);
    if (at) s.at[cur] = at; else delete s.at[cur];
    save(s);
  }
  fadeTo(0, ms, () => el.pause());
}

/** 멈춘 까닭(🎤 · 🔊 말소리 · 화면 꺼짐)이 풀림 — 창이 아직 열려 있으면 그 곡 그 자리에서 이어서 */
function back() {
  if (!wanted || !enabled || micHold || voiceHold || hidden()) return;
  if (cur && el) { turn += 1; run(el.currentTime || 0.01); } else startNext();
}

/** 🔊 말소리 때문에 뺀다 */
function hush() {
  voiceAt = deps.now();
  if (voiceHold) return;
  voiceHold = true;
  halt(EV.voiceFade);
}

/** 🔊 창이 열린 동안 0.1초마다 — 말소리가 나오면 빼고, 끝나고 잠깐 뒤에 그 자리에서 이어서 */
function look() {
  const now = deps.now();
  const v = deps.voice();
  if (!v.tts) ttsFrom = null; else if (ttsFrom === null) ttsFrom = now;
  if (v.video || (v.tts && now - ttsFrom < EV.ttsMax)) { hush(); return; }
  if (!voiceHold || now - voiceAt < EV.voiceRest) return;
  voiceHold = false;
  back();
}

/** 🔊 말소리가 막 시작됨(또는 곧) — 기다리지 않고 바로 · 창이 닫혀 빠지는 중이던 소리도 더 빨리 */
function onVoiceStart() {
  if (wanted) hush(); else halt(EV.voiceFade);
}

/** 🎤 말하기 확인이 시작됨 — 음악을 멈춘다 (마이크에 음악이 들어가지 않게) */
function onMicStart() {
  micHold = true;
  clearTimeout(micTimer);
  // 끝 신호를 못 받아도 혼자 풀린다 (그렇지 않으면 음악이 영영 안 나온다)
  micTimer = setTimeout(onMicEnd, EV.micResume);
  halt(EV.micFade);
}

/** 🎤 말하기 확인이 끝남 */
function onMicEnd() {
  clearTimeout(micTimer);
  micTimer = null;
  if (!micHold) return;
  micHold = false;
  back();
}

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('shincoach:micstart', onMicStart);
  window.addEventListener('shincoach:micend', onMicEnd);
  // 낱말 읽기를 누름 — 앞 낱말이 안 끝난 채여도 이 낱말부터 새로 잰다 (끊고 바로 읽으면 0.1초 보기가 그 틈을 못 본다 — Codex 366)
  window.addEventListener('shincoach:ttsstart', () => { ttsFrom = null; onVoiceStart(); });
  document.addEventListener('play', () => { if (deps.voice().video) onVoiceStart(); }, true); // 영상이 돌기 시작 (이 신호는 위로 안 올라와 capture로)
  // 화면이 꺼지거나 다른 앱으로 가면 소리를 멈추고, 돌아왔을 때 창이 아직 열려 있으면 이어서
  document.addEventListener('visibilitychange', () => { if (document.hidden) halt(0); else back(); });
  window.addEventListener('pagehide', () => halt(0));
}
