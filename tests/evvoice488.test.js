// 🔊 말소리가 나올 때 창 음악 멈춤 · 음악 크기 (v488)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const winL = {}; const docL = {}; const capture = {};
globalThis.window = { addEventListener: (t, f) => { winL[t] = f; } };
globalThis.document = { hidden: false, addEventListener: (t, f, c) => { docL[t] = f; capture[t] = c; } };
// 말소리는 진짜 길(voiceNow)로 본다 — 가짜인 것은 화면의 영상과 음성 합성뿐
const voice = { video: false, tts: false, muted: false };
globalThis.document.querySelectorAll = (q) => (q === 'video' ? [{ paused: !voice.video, ended: false, muted: voice.muted, volume: 1 }] : []);
globalThis.window.speechSynthesis = { get speaking() { return voice.tts; }, pending: false };

const { EV_SONGS, ROCKET_SONGS } = await import('../js/evsongs.js');
const { EV, voiceNow, setBgmDeps, play, stop, bgmState, setBgmEnabled } = await import('../js/bgm.js');
const rd = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setImmediate(r)); };

// ── 가짜 브라우저 — 타이머는 제 간격대로 돈다 ──
let clock = 1e6; const timers = new Set(); let a = null;
class FakeAudio {
  constructor() { this.paused = true; this.currentTime = 0; this.volume = 1; this.l = {}; this.plays = 0; a = this; }
  addEventListener(t, f) { this.l[t] = f; }
  set src(v) { this._s = v; this.currentTime = 0; this.paused = true; } get src() { return this._s; }
  play() { this.paused = false; this.plays += 1; if (this.l.playing) this.l.playing(); return Promise.resolve(); }
  pause() { this.paused = true; }
}
setBgmDeps({
  audio: () => new FakeAudio(), caches: () => null, now: () => clock, rng: () => 0.4, url: () => 'blob:x', revoke: () => {},
  fetch: async (u) => new Response(new Uint8Array([...EV_SONGS, ...ROCKET_SONGS].find((s) => u.endsWith(s.file)).bytes)),
  every: (f, ms) => { const t = { f, ms, at: clock + ms }; timers.add(t); return t; }, unevery: (t) => timers.delete(t),
});
const pass = (ms) => { for (let i = 0; i < ms; i += 20) { clock += 20; if (a && !a.paused) a.currentTime += 0.02; for (const t of [...timers]) if (timers.has(t) && clock >= t.at) { t.at = clock + t.ms; t.f(); } } };
const open = async () => { play(); await settle(); pass(600); };
const shut = () => { voice.video = false; voice.tts = false; stop(); pass(600); };
const video = (on) => { voice.video = on; if (on) docL.play(); };

test('말소리 알아보기 — 도는 영상만(멈춤·끝남·소리 끔은 아님) · 음성 합성이 읽는 중이거나 기다리는 중 · 없는 기기도', () => {
  const v = (o) => ({ paused: false, ended: false, muted: false, volume: 1, ...o });
  const d = (...l) => ({ querySelectorAll: (q) => { assert.equal(q, 'video'); return l; } });
  assert.deepEqual(voiceNow(d(v({ paused: true }), v({})), {}), { video: true, tts: false });
  for (const o of [{ paused: true }, { ended: true }, { muted: true }, { volume: 0 }]) assert.equal(voiceNow(d(v(o)), {}).video, false, JSON.stringify(o));
  assert.equal(voiceNow(d(), { speechSynthesis: { speaking: true } }).tts, true);
  assert.equal(voiceNow(d(), { speechSynthesis: { speaking: false, pending: true } }).tts, true);
  assert.equal(voiceNow(d(), { speechSynthesis: { speaking: false, pending: false } }).tts, false);
  assert.deepEqual(voiceNow(null, null), { video: false, tts: false });
});

test('🎬 문장 소리가 나오면 바로 빠지고 · 나오는 내내 조용하고 · 끝나고 잠깐 뒤 그 곡 그 자리에서 스르르', async () => {
  await open(); const k = bgmState().cur; assert.equal(a.volume, EV.volume); pass(3000);
  video(true); assert.equal(a.paused, false, '뚝 끊지 않음'); pass(160); assert.equal(a.paused, true, '0.16초 안에');
  const at = a.currentTime; const n = a.plays;
  pass(6000); assert.equal(a.paused, true); assert.equal(a.plays, n);
  video(false); pass(EV.voiceRest - 200); assert.equal(a.paused, true, '끝나자마자 튀어나오지 않음');
  pass(400); assert.deepEqual([a.paused, bgmState().cur, a.plays], [false, k, n + 1]);
  assert.ok(Math.abs(a.currentTime - at) < 0.4, '그 자리'); assert.ok(a.volume < EV.volume, '스르르'); pass(600); assert.equal(a.volume, EV.volume);
  shut();
});

test('신호를 놓쳐도 0.1초마다 보고 안다 · 이어서 또 들으면 그 사이에 음악이 끼지 않음', async () => {
  await open(); voice.video = true; pass(260); assert.equal(a.paused, true);
  const n = a.plays;
  for (let i = 0; i < 4; i++) { voice.video = false; pass(900); video(true); pass(1500); }
  assert.equal(a.plays, n); shut();
  // 시작 신호는 0.1초 보기를 기다리지 않는다 (보기가 막 지나간 때여도) · 소리를 끈 영상이 돌면 그대로
  for (let d = 0; d < 100; d += 20) { await open(); pass(d); video(true); pass(140); assert.equal(a.paused, true, `${d}`); shut(); }
  await open(); voice.muted = true; video(true); pass(1000); assert.equal(a.paused, false, '소리 끈 영상'); voice.muted = false; shut();
});

test('🔊 낱말 읽기 — 누르는 순간 빠짐 · 음성이 없는 기기면 잠깐 뒤 다시 · 안 끝나는 읽기는 고장으로 보고 다시', async () => {
  await open(); winL['shincoach:ttsstart'](); pass(160); assert.equal(a.paused, true);
  pass(EV.voiceRest); assert.equal(a.paused, false, '말이 안 나와도 돌아옴');
  pass(600); voice.tts = true; pass(260); assert.equal(a.paused, true); pass(EV.ttsMax - 1000); assert.equal(a.paused, true);
  pass(1000 + EV.voiceRest + 200); assert.equal(a.paused, false, '고장 지킴이');
  // 끊고 바로 다음 낱말 — 「읽는 중」이 꺼진 틈이 안 보여도 그 낱말이 끝날 때까지
  for (let i = 0; i < 3; i++) { winL['shincoach:ttsstart'](); pass(160); assert.equal(a.paused, true); pass(4000); assert.equal(a.paused, true, `이어 누른 낱말 ${i}`); }
  const n = a.plays; for (let i = 0; i < 12; i++) { winL['shincoach:ttsstart'](); pass(3000); } assert.equal(a.plays, n, '36초 동안 쉬지 않고 눌러도');
  voice.tts = false; pass(EV.voiceRest + 200); assert.equal(a.paused, false); shut();
});

test('말소리가 나오는 중에 열린 창은 끝난 뒤에 · 퍼즐은 문장이 끝나고 0.7초 뒤 닫힘 → 음악이 잠깐 튀어나오지 않음', async () => {
  voice.video = true; const n = a.plays; play(); await settle(); pass(2000); assert.equal(a.plays, n);
  voice.video = false; pass(EV.voiceRest + 200); await settle(); assert.equal(a.plays, n + 1); pass(600);
  video(true); pass(3000); video(false); pass(700); stop(); pass(3000); assert.equal(a.plays, n + 1); assert.equal(a.paused, true);
  assert.equal(timers.size, 0, '닫힌 뒤엔 보는 타이머도 없음');
  await open(); assert.equal(a.paused, false); video(true); pass(1000); video(false); pass(300); stop();
  const m = a.plays; play(); await settle(); assert.equal(a.plays, m + 1, '말소리가 막 끝났어도 다음 창은 바로');
  play(); play(); shut(); assert.equal(timers.size, 0, '여러 번 불러도 타이머는 하나');
});

test('창이 닫혀 빠지는 중에 영상이 돌면 더 빨리 · 닫힌 창의 음악은 말소리가 끝나도 안 돌아옴', async () => {
  await open(); stop(); pass(60); assert.equal(a.paused, false); const n = a.plays;
  video(true); pass(140); assert.equal(a.paused, true); video(false); pass(5000); assert.equal(a.plays, n);
});

test('🎤·화면 꺼짐과 겹쳐도 — 까닭이 다 풀려야 다시', async () => {
  await open(); let n = a.plays;
  video(true); pass(2000); video(false); winL['shincoach:micstart'](); pass(3000); assert.equal(a.plays, n, '말하는 동안');
  winL['shincoach:micend'](); pass(100); assert.equal(a.plays, n + 1, '말하기가 끝나면 바로'); pass(600);
  n = a.plays; winL['shincoach:micstart'](); pass(200); video(true); winL['shincoach:micend'](); pass(1000); assert.equal(a.plays, n, '마이크가 끝나도 말소리 중');
  document.hidden = true; docL.visibilitychange(); video(false); pass(3000); assert.equal(a.plays, n, '꺼진 화면');
  document.hidden = false; docL.visibilitychange(); assert.equal(a.plays, n + 1); pass(600);
  n = a.plays; document.hidden = true; docL.visibilitychange(); video(true); document.hidden = false; docL.visibilitychange(); pass(500); assert.equal(a.plays, n, '돌아와도 말소리 중');
  video(false); pass(EV.voiceRest + 200); assert.equal(a.plays, n + 1); shut();
});

test('곡을 받는 사이·곡이 바뀌는 사이 말소리가 시작돼도 그 위로 안 나옴 · ⚙ 끄면 말소리 뒤에도 조용', async () => {
  let n = a.plays; play(); video(true); await settle(); pass(500); assert.equal(a.plays, n);
  video(false); pass(EV.voiceRest + 200); await settle(); assert.equal(a.plays, n + 1); pass(600);
  n = a.plays; const k = bgmState().cur; video(true); a.paused = true; a.l.ended(); await settle(); pass(500); assert.equal(a.plays, n);
  video(false); pass(EV.voiceRest + 200); await settle(); assert.equal(a.plays, n + 1); assert.notEqual(bgmState().cur, k); pass(600);
  n = a.plays; video(true); pass(300); setBgmDeps({ caches: () => null }); setBgmEnabled(false); video(false); pass(3000); assert.equal(a.plays, n); setBgmEnabled(true); shut();
});

test('🔌 잇기 — 음악은 v487보다 작게 · 영상 신호는 capture로 · 낱말 읽기 셋은 먼저 알림 · ⚙ 글 · 판', () => {
  assert.ok(EV.volume <= 0.18 && EV.volume >= 0.12); assert.ok(EV.voiceRest > Number(rd('js/puzzle.js').match(/function onSolvedPlayEnd\(\)[\s\S]*?setTimeout\(autoFinish, (\d+)\)/)[1]) + 2 * EV.voiceLook, '퍼즐이 닫힌 뒤까지'); assert.ok(EV.voiceFade <= 150);
  assert.equal(capture.play, true);
  for (const f of ['journeyview', 'moveview', 'rocketquiz']) { const t = rd(`js/${f}.js`); const i = t.indexOf("CustomEvent('shincoach:ttsstart')"); assert.ok(i > 0 && i < t.indexOf('speechSynthesis.speak('), f); }
  assert.match(rd('index.html'), /id="set-bgm">[\s\S]{0,200}말소리가 나올 때와 따라 말할 때는 잠깐 멈춰요/);
  for (const [f, re] of [['js/version.js', /APP_VERSION = 'v(\d+)'/], ['sw.js', /CACHE_VERSION = 'v(\d+)'/]]) assert.ok(Number(re.exec(rd(f))[1]) >= 488, f);
});
