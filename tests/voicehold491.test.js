// 🔊 섬·주방 음악도 낱말을 읽는 동안 멈춤 (v491 · v488 이벤트 음악과 같은 규칙) — node --test tests/voicehold491.test.js
import { fakeIdb } from './fakeidb.js'; // ★ db.js보다 먼저
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VOICE, voiceNow, voiceSoon, makeVoiceHold, makeHeard } from '../js/voicehold.js';
import { barSec as isleBar, ISLE_SONGS } from '../js/islesong.js';
import { barSec as cookBar } from '../js/cooksong.js';
import { getDaily } from '../js/db.js';
import { todayKey } from '../js/track.js';

void fakeIdb;
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

// ── 지킴이 하나 ──
function rig() {
  const r = { t: 1000, video: false, tts: false };
  r.h = makeVoiceHold({ now: () => r.t, voice: () => ({ video: r.video, tts: r.tts }) });
  /** ms 동안 0.1초마다 보기 → 본 값들 */
  r.pass = (ms) => { const out = []; for (let i = 0; i < ms; i += 100) { r.t += 100; out.push(r.h.look()); } return out; };
  return r;
}

test('🔊 지킴이 — 말소리가 나는 내내 멈춤 · 끝나고 잠깐 뒤 풀림 · 이어서 또 들으면 그 사이에 안 풀림', () => {
  const r = rig();
  assert.equal(r.h.look(), false, '처음엔 조용하지 않음');
  for (const k of ['video', 'tts']) {
    r[k] = true;
    assert.ok(r.pass(5000).every(Boolean), k);
    r[k] = false;
    const after = r.pass(VOICE.rest + 300);
    assert.equal(after.filter(Boolean).length, VOICE.rest / 100 - 1, `${k} — 끝나고 1.2초`);
    assert.equal(after.at(-1), false);
  }
  r.tts = true; r.pass(500); r.tts = false; assert.ok(r.pass(900).every(Boolean)); r.tts = true; assert.ok(r.pass(600).every(Boolean), '틈에 안 풀림');
});

test('🔊 지킴이 — 누른 순간 바로 · 말이 안 나오는 기기면 잠깐 뒤 풀림 · 안 끝나는 읽기는 고장으로 보고 풀림 · 새 낱말이면 새로 잼 · 새 창은 바로', () => {
  const r = rig();
  r.h.start();
  assert.equal(r.h.look(), true);
  assert.equal(r.pass(VOICE.rest).at(-1), false, '말이 안 나와도 풀림');
  r.tts = true;
  const stuck = r.pass(VOICE.ttsMax + VOICE.rest + 200);
  assert.equal(stuck[VOICE.ttsMax / 100 - 2], true);
  assert.equal(stuck.at(-1), false, '고장 지킴이');
  r.h.start();
  assert.ok(r.pass(3000).every(Boolean), '고장 난 채여도 새로 누른 낱말은 그만큼 기다림');
  for (let i = 0; i < 10; i++) { r.h.start(); assert.ok(r.pass(3000).every(Boolean), `30초 동안 이어 눌러도 ${i}`); }
  r.tts = false;
  r.h.reset();
  assert.equal(r.h.look(), false, '새 창');
});

test('🔊 알아보기·알리기 — 화면도 음성도 없는 곳에서 던지지 않음 · 알림은 한 이름', () => {
  assert.deepEqual(voiceNow(null, null), { video: false, tts: false });
  const w = globalThis.window;
  globalThis.window = undefined;
  assert.doesNotThrow(voiceSoon);
  const got = [];
  globalThis.window = { dispatchEvent: (e) => got.push(e.type) };
  voiceSoon();
  globalThis.window = w;
  assert.deepEqual(got, ['shincoach:ttsstart']);
});

// ── 섬·주방 음악 — 가짜 소리 장치 ──
class Param {
  constructor(v = 0) { this.value = v; this.ev = []; }
  setValueAtTime(v, t) { this.ev.push(['set', v, t]); return this; }
  linearRampToValueAtTime(v, t) { this.ev.push(['lin', v, t]); return this; }
  exponentialRampToValueAtTime(v, t) { if (!(v > 0)) throw new RangeError('0으로는 못 감'); this.ev.push(['exp', v, t]); return this; }
  setTargetAtTime(v, t) { this.ev.push(['target', v, t]); return this; }
  cancelScheduledValues(t) { this.ev.push(['cancel', 0, t]); return this; }
  cancelAndHoldAtTime(t) { this.ev.push(['hold', 0, t]); return this; }
}
const node = () => ({ out: [], connect(n) { this.out.push(n); return n; }, disconnect() {} });
class FakeCtx {
  constructor() { this.currentTime = 0; this.sampleRate = 8000; this.state = 'running'; this.destination = node(); this.gains = []; this.notes = []; }
  createGain() { const n = node(); n.gain = new Param(1); this.gains.push(n); return n; }
  #src() { const n = node(); n.start = (t) => { n.t0 = t; }; n.stop = (t) => { n.t1 = t; }; this.notes.push(n); return n; }
  createOscillator() { return Object.assign(this.#src(), { frequency: new Param(440), detune: new Param(0), type: 'sine' }); }
  createBufferSource() { return Object.assign(this.#src(), { buffer: null, loop: false }); }
  createBiquadFilter() { const n = node(); n.frequency = new Param(350); n.Q = new Param(1); return n; }
  createBuffer(ch, len) { const d = new Float32Array(len); return { getChannelData: () => d }; }
  resume() { this.state = 'running'; return Promise.resolve(); }
}

const mem = new Map();
const winL = {};
const say = { on: false };
let ctx;
let clock = 5000;
const M = {}; // 섬·주방을 같은 꼴로
before(async () => {
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
  globalThis.window = {
    AudioContext: FakeCtx,
    addEventListener: (t, fn) => { (winL[t] = winL[t] || []).push(fn); },
    dispatchEvent: (e) => { for (const f of winL[e.type] || []) f(e); },
    speechSynthesis: { get speaking() { return say.on; }, pending: false },
  };
  globalThis.document = { hidden: false, addEventListener() {}, querySelectorAll: () => [] };
  await getDaily('2000-01-01');
  const sfx = await import('../js/sfx.js');
  const isle = await import('../js/islebgm.js');
  const cook = await import('../js/cookbgm.js');
  isle.ISLE_BGM.tick = 0; cook.COOK_BGM.tick = 0; // 저절로 돌지 않게
  Object.defineProperty(globalThis.performance, 'now', { value: () => clock, configurable: true });
  ctx = () => sfx.audioContext();
  M.섬 = {
    open: () => isle.isleMusicStart(() => ({ scene: M.섬.scene, rain: false })), shut: isle.isleMusicStop, tick: isle.isleMusicTick, block: () => isle.isleMusicBlock(), jingle: () => isle.isleJingle('open'),
    playing: () => isle.isleMusicState().playing, pos: () => isle.isleMusicState().pos[isle.isleMusicState().song || 'wind'], toggle: isle.toggleIsleMusic, bar: isleBar(ISLE_SONGS.wind), bars: ISLE_SONGS.wind.bars.length, posOf: () => isle.isleMusicState().pos.wind, scene: 'walk',
  };
  M.주방 = {
    open: () => cook.cookMusicStart(() => ({ scene: 'prep' })), shut: cook.cookMusicStop, tick: cook.cookMusicTick, block: () => cook.cookMusicBlock(),
    playing: () => cook.cookMusicState().playing, pos: () => cook.cookMusicState().pos, posOf: () => cook.cookMusicState().pos, toggle: cook.toggleCookMusic, bar: cookBar(), bars: 16,
  };
});
beforeEach(() => { say.on = false; });
/** ms 동안 — 화면 시계와 소리 시계가 함께 · 0.1초마다 보기 */
function pass(m, ms) { for (let i = 0; i < ms; i += 100) { clock += 100; ctx().currentTime += 0.1; m.tick(); } }
/** 네 마디 덩이의 가운데까지 튼다 — 「덩이 처음부터」인지 「그 자리」인지 갈리게 */
function toMiddle(m) { for (let i = 0; i < 400 && m.posOf() % 4 !== 2; i++) pass(m, 100); assert.equal(m.posOf() % 4, 2); }
/** 막 튼 곡이 덩이 처음 마디를 걸었나 */
const fromPhrase = (m) => (m.posOf() - 1 + m.bars) % 4 === 0;
const outs = () => ctx().gains.filter((g) => g.out[0] === ctx().destination);
/** 지금 때에 아직 울리거나 앞으로 울릴 소리 */
const ringing = (t) => ctx().notes.filter((n) => n.t1 > t).length;

for (const name of ['섬', '주방']) {
  test(`🎵 ${name} — 낱말을 누르는 순간 빠짐 · 읽는 내내 조용 · 끝나고 잠깐 뒤 그다음 마디부터 스르르`, () => {
    const m = M[name];
    m.open();
    assert.equal(m.playing(), true);
    pass(m, m.bar * 1000 * 5 + 300); // 다섯 마디 남짓 — 4마디 덩이의 가운데
    const at = m.posOf();
    assert.notEqual(at % 4, 0, '덩이 가운데에서 끊어 본다');
    const gs = outs();
    const t = ctx().currentTime;
    voiceSoon(); // 0.1초 보기를 기다리지 않는다
    assert.equal(m.playing(), false, '바로');
    assert.equal(m.block(), 'voice');
    const last = gs.at(-1).gain.ev.at(-1);
    assert.ok(last[0] === 'exp' && last[1] <= 0.0001 && last[2] - t <= VOICE.fade / 1000 + 1e-9, '0.12초 안에 빠짐');
    assert.equal(ringing(t + VOICE.fade / 1000 + 0.06), 0, '예약해 둔 음도 안 남음');
    say.on = true;
    const n = ctx().notes.length;
    pass(m, 4000);
    assert.deepEqual([m.playing(), ctx().notes.length], [false, n], '읽는 내내 새 소리 없음');
    say.on = false;
    pass(m, VOICE.rest - 200);
    assert.equal(m.playing(), false, '끝나자마자 튀어나오지 않음');
    pass(m, 400);
    assert.equal(m.playing(), true);
    assert.equal(m.posOf(), (at + 1) % m.bars, '끊긴 마디 다음부터 — 네 마디 앞으로 돌아가지 않음');
    m.shut();
  });

  test(`🎵 ${name} — 알림을 놓쳐도 0.1초마다 보고 안다 · 🎵로 끈 음악은 말소리 뒤에도 안 나옴 · 닫았다 다시 열면 바로 · 덩이 처음부터`, () => {
    const m = M[name];
    m.open();
    toMiddle(m);
    say.on = true;
    pass(m, 100);
    assert.equal(m.playing(), false);
    m.toggle();
    say.on = false;
    pass(m, VOICE.rest + 500);
    assert.equal(m.playing(), false, '🎵 끔');
    assert.equal(m.block(), 'off');
    m.toggle();
    assert.equal(m.playing(), true);
    assert.ok(fromPhrase(m), '끄고 켠 음악은 여느 때처럼 덩이 처음부터');
    toMiddle(m);
    voiceSoon();
    m.shut();
    assert.equal(m.playing(), false);
    m.open();
    assert.equal(m.playing(), true, '말소리가 막 끝났어도 다음 창은 바로');
    assert.ok(fromPhrase(m), '새로 연 창은 네 마디 덩이 처음부터');
    toMiddle(m);
    voiceSoon(); pass(m, 100); m.toggle(); m.toggle(); // 말소리 동안 껐다 켜도 말소리가 먼저
    assert.equal(m.playing(), false);
    m.shut();
    voiceSoon();
    assert.deepEqual([m.playing(), m.block()], [false, 'idle'], '닫힌 창은 알림에 안 깨어남');
  });
}

for (const name of ['섬', '주방']) {
  test(`🎵 ${name} — 미리 걸어 두고 아직 안 난 마디에서 끊기면 그 마디부터 · 이미 난 마디에서 끊기면 그다음부터`, () => {
    const m = M[name];
    for (const early of [true, false]) {
      m.open();
      toMiddle(m);
      const b0 = m.posOf();
      for (let i = 0; i < 400 && m.posOf() === b0; i++) pass(m, 100); // 막 다음 마디를 걸었다 — 0.3초 앞이라 아직 안 났다
      if (!early) pass(m, 500);
      const at = m.posOf();
      voiceSoon();
      pass(m, VOICE.rest + 200);
      assert.equal(m.playing(), true);
      assert.equal(m.posOf(), early ? at : (at + 1) % m.bars, early ? '안 들은 마디를 건너뛰지 않음' : '들은 마디는 다음으로');
      m.shut();
    }
  });
}

test('🔊 천천히 빠지는 중이던 앞 곡도 말소리가 나면 바로 빠짐 — 동굴에 들어가자마자 첫 낱말 · 🎵를 막 껐을 때 · 한 번만(다음 보기가 더 끌지 않음)', () => {
  const soft = VOICE.fade / 1000 + 0.06;
  for (const by of ['누름', '보기']) {
    const say1 = (m) => { if (by === '누름') voiceSoon(); else { say.on = true; m.tick(); } };
    const isle = M.섬;
    isle.scene = 'walk';
    isle.open();
    toMiddle(isle);
    isle.scene = 'cave';
    pass(isle, 100); // 들판 곡이 0.8초에 걸쳐 빠지기 시작 · 동굴 곡이 들어옴
    assert.equal(isle.playing(), true);
    assert.ok(ringing(ctx().currentTime + soft) > 0, '아직 빠지는 중');
    say1(isle);
    const t = ctx().currentTime;
    assert.equal(ringing(t + soft), 0, `섬 ${by} — 앞 곡도 0.12초 안에`);
    say.on = true;
    pass(isle, 500);
    assert.equal(ringing(t + soft), 0, '뒤의 보기가 다시 늘리지 않음');
    say.on = false;
    isle.scene = 'walk';
    isle.shut();
    clock += 30000; ctx().currentTime += 30;
  }
  for (const name of ['섬', '주방']) {
    const m = M[name];
    m.open();
    toMiddle(m);
    m.toggle(); // 🎵 끔 — 천천히 빠진다
    assert.equal(m.playing(), false);
    assert.ok(ringing(ctx().currentTime + soft) > 0, name);
    voiceSoon();
    assert.equal(ringing(ctx().currentTime + soft), 0, `${name} — 끄는 중에도`);
    m.toggle();
    m.shut();
    clock += 30000; ctx().currentTime += 30;
  }
});

test('🎧 들린 초 — 낱말마다 끊겨도 새지 않음 · 날이 바뀌면 나머지는 버림 · 윗값', async () => {
  const h = makeHeard(100);
  let n = 0;
  for (let i = 0; i < 10; i++) n += h.add(0.8, 'a');
  assert.equal(n, 8);
  assert.equal(h.add(0.9, 'a'), 0);
  assert.equal(h.add(0.9, 'b'), 0, '어제 나머지를 오늘에 더하지 않음');
  assert.equal(h.add(0.1, 'b'), 1);
  assert.equal(h.add(500, 'b'), 100);
  assert.equal(h.add(-5, 'b'), 0);
  for (const [name, key] of [['섬', 'isleMusicSec'], ['주방', 'cookMusicSec']]) {
    const m = M[name];
    const day = todayKey();
    const before = Number((await getDaily(day))[key]) || 0;
    m.open();
    for (let i = 0; i < 10; i++) { pass(m, 800); voiceSoon(); pass(m, VOICE.rest); } // 0.8초씩 열 번 (풀리는 때에 맞춰 다시 튼다)
    m.shut();
    for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r));
    const got = (Number((await getDaily(day))[key]) || 0) - before;
    assert.ok(got >= 7 && got <= 9, `${name} — 8초쯤 들었는데 ${got}초`);
  }
});

test('🏝️ 섬 — 읽는 동안 동굴에서 나왔으면 그 곡은 덩이 처음부터 · 짧은 축하 소리는 효과음처럼 그대로', () => {
  const m = M.섬;
  m.scene = 'walk';
  m.open();
  toMiddle(m);
  m.scene = 'cave';
  pass(m, 300);
  const n0 = ctx().notes.length;
  assert.equal(m.jingle(), true);
  const bells = ctx().notes.slice(n0);
  const ends = bells.map((b) => b.t1);
  voiceSoon(); pass(m, 200);
  assert.deepEqual(bells.map((b) => b.t1), ends, '울리던 축하 소리를 뚝 끊지 않음');
  assert.equal(m.jingle(), true, '말소리 동안에도 효과음처럼');
  m.scene = 'walk';
  pass(m, VOICE.rest + 300);
  assert.equal(m.playing(), true);
  assert.ok(fromPhrase(m), '끊긴 것은 동굴 곡 — 들판 곡은 여느 때처럼');
  m.shut();
});

test('🔌 잇기 — 읽기 바로 앞에서 알림(섬·주방) · 이벤트 음악도 같은 값 · sw 셸 · 판', async () => {
  for (const f of ['isleview', 'cookquiz']) {
    const t = read(`js/${f}.js`);
    const i = t.indexOf('    voiceSoon();');
    assert.ok(i > 0 && i < t.indexOf('speechSynthesis.speak('), f);
    assert.equal(t.split('speechSynthesis.speak(').length, 2, `${f} — 읽는 자리는 하나`);
  }
  assert.ok(read('js/isleview.js').includes('if (isCatchOpen() && bgmState().enabled) return null;'), '잡기 창 음악과 겹치지 않음');
  const b = read('js/bgm.js');
  for (const s of ['voiceFade: VOICE.fade,', 'voiceRest: VOICE.rest,', 'ttsMax: VOICE.ttsMax,']) assert.ok(b.includes(s), s);
  assert.ok(read('sw.js').includes("'./js/voicehold.js',"));
  for (const [f, re] of [['js/version.js', /APP_VERSION = 'v(\d+)'/], ['sw.js', /CACHE_VERSION = 'v(\d+)'/]]) assert.ok(Number(re.exec(read(f))[1]) >= 491, f);
});
