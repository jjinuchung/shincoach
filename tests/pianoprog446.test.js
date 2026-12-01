// 🎹 v446 진행바 (2026-12-01 진우 바람 「음악이 얼마나 진행됐는지」 → 아버님 「이대로」) — node --test tests/pianoprog446.test.js
//   건반 맨 위 분홍 선이 진행바 — 그 판에서 지나온 만큼 왼쪽부터 금빛으로 찬다 · 곡 시간으로(빠르기가 바뀌는 곡도 고르게) · 준비 박엔 비고 ·
//   🎹 치기에서 기다리는 동안은 같이 멈춘다 · 🎹·🎧 모두 · 숫자 없음 · 자유롭게 치기는 분홍 선 그대로 · 바로 위 88건반 작은 띠와 안 겹침
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { perform, progressOf } from '../js/piano.js';
import { initProfile } from '../js/xp.js';
import { loadToday } from '../js/timelimit.js';
import { songsOf, PUBLIC_SONGS } from '../js/pianosongs.js';

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const ODE = songsOf(PUBLIC_SONGS).songs.find((s) => s.id === 'ode'); // 풀어 읽은 곡(마디·빠르기)
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} ≠ ${b}`);

// ───────────────────── 순수 — progressOf ─────────────────────

test('progressOf — 준비 박 0 · 가운데 반 · 끝 1 · 끝 뒤도 1 · 이상한 값은 0', () => {
  const song = ODE;
  assert.ok(song && !Array.isArray(song.bpms), '빠르기가 하나인 곡');
  const perf = perform(song);
  assert.ok(perf.end > 0);
  assert.equal(progressOf(song, perf, -4), 0, '준비 박');
  assert.equal(progressOf(song, perf, 0), 0);
  near(progressOf(song, perf, perf.end / 2), 0.5, '가운데');
  near(progressOf(song, perf, perf.end / 4), 0.25, '사분의 일');
  assert.equal(progressOf(song, perf, perf.end), 1);
  assert.equal(progressOf(song, perf, perf.end + 0.6), 1, '끝 뒤(판 끝 0.6박)도 1');
  assert.equal(progressOf(song, perf, NaN), 0);
  assert.equal(progressOf(song, null, 3), 0);
  assert.equal(progressOf(null, perf, 3), 0);
  assert.equal(progressOf(song, { bars: [], notes: [], heads: [], end: 0 }, 3), 0, '빈 판');
});

test('progressOf — 박이 아니라 곡 시간 · 빠르기가 바뀌면 느린 마디가 더 길게 찬다', () => {
  const song = { bpm: 60, bpms: [60, 120] }; // 첫 마디 ♩60(4초) · 둘째 마디 ♩120(2초) — 모두 6초
  const perf = { bars: [{ src: 0, at: 0, len: 4 }, { src: 1, at: 4, len: 4 }], notes: [], heads: [], end: 8 };
  near(progressOf(song, perf, 2), 2 / 6, '첫 마디 가운데');
  near(progressOf(song, perf, 4), 4 / 6, '박으로는 반이지만 시간으로는 ⅔');
  near(progressOf(song, perf, 6), 5 / 6);
  assert.equal(progressOf(song, perf, 8), 1);
});

test('progressOf — 되풀이로 펼친 마디는 원래 마디(src)의 빠르기로 (펼친 차례 번호로 찾으면 틀림 · Codex 265차)', () => {
  const song = { bpm: 60, bpms: [60, 120] };
  // 펼친 차례 [1, 0, 1] — src로 찾으면 2초 + 4초 + 2초 = 8초 · 차례 번호(0,1,2)로 찾으면 4 + 2 + 4 = 10초
  const perf = { bars: [{ src: 1, at: 0, len: 4 }, { src: 0, at: 4, len: 4 }, { src: 1, at: 8, len: 4 }], notes: [], heads: [], end: 12 };
  near(progressOf(song, perf, 4), 2 / 8, '빠른 마디 하나 지남');
  near(progressOf(song, perf, 8), 6 / 8, '느린 마디까지');
  near(progressOf(song, perf, 10), 7 / 8);
});

test('progressOf — 한 줄 연습은 그 줄 길이로(끝에서 1) · 둘째 줄도 0부터', () => {
  const song = ODE;
  const whole = perform(song).end;
  for (const line of [0, 1]) {
    const one = perform(song, line);
    assert.ok(one.end > 0 && one.end < whole, `${line + 1}줄은 곡 전체보다 짧다`);
    assert.equal(one.bars[0].at, 0, `${line + 1}줄 판은 0박부터`);
    near(progressOf(song, one, one.end / 2), 0.5, `${line + 1}줄 가운데`);
    assert.equal(progressOf(song, one, one.end), 1);
  }
});

// ───────────────────── 화면 — 가짜 그림판으로 pianoview.js를 직접 (music413 틀 · 칠한 네모를 적는다) ─────────────────────

const all = [];
let rects = [];
let arcs = [];
let texts = [];
let ops = []; // 자르기·저장 차례 (빛 점 번짐이 띠로 안 올라가나)
class El {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = []; this.parent = null; this.on = {}; this.attrs = {}; this.style = {};
    this.hidden = false; this.disabled = false; this._text = ''; this._html = ''; this.className = ''; this.id = ''; this.value = ''; this.src = '';
    all.push(this);
  }
  get textContent() { return this._text + this.children.map((c) => c.textContent).join(''); }
  set textContent(v) { for (const c of this.children) c.parent = null; this.children = []; this._text = String(v); }
  get innerHTML() { return this._html; }
  set innerHTML(v) { this.textContent = ''; this._html = String(v); }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter((c) => c !== this); this.parent = null; } }
  addEventListener(t, f) { (this.on[t] ||= []).push(f); }
  click() { for (const f of this.on.click || []) f({ offsetX: 10, offsetY: 10 }); }
  fire(t, ev) { for (const f of this.on[t] || []) f(ev); }
  focus() {}
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  getContext() {
    const o = {};
    const fns = {
      createLinearGradient: () => ({ addColorStop() {} }),
      fillRect: (x, y, w, h) => { rects.push({ x, y, w, h, c: o.fillStyle }); },
      arc: (x, y, r) => { arcs.push({ x, y, r, c: o.fillStyle }); ops.push(['arc', o.fillStyle]); },
      fillText: (t) => { texts.push(String(t)); },
      rect: (x, y, w, h) => { ops.push(['rect', x, y, w, h]); },
      clip: () => { ops.push(['clip']); },
      save: () => { ops.push(['save']); },
      restore: () => { ops.push(['restore']); },
    };
    return new Proxy(o, { get: (x, k) => (k in x ? x[k] : fns[k] || (() => {})), set: (x, k, v) => { x[k] = v; return true; } });
  }
  getBoundingClientRect() { return { top: 80, left: 0, width: 1000, height: 600 }; }
  get clientWidth() { return 1000; }
  setPointerCapture() {}
}
const ROOT = new El('html');
const VIEW = new El('section');
VIEW.id = 'view-music';
ROOT.appendChild(VIEW);
for (const id of ['music-main', 'btn-music-back']) { const e = new El('div'); e.id = id; VIEW.appendChild(e); }
const attached = (e) => { for (let x = e; x; x = x.parent) if (x === ROOT) return true; return false; };
const byId = (id) => { for (let i = all.length - 1; i >= 0; i -= 1) if (all[i].id === id && attached(all[i])) return all[i]; return null; };
function button(text) {
  for (let i = all.length - 1; i >= 0; i -= 1) if (all[i].tagName === 'BUTTON' && all[i].textContent.trim() === text && attached(all[i])) return all[i];
  throw new Error(`단추 없음: ${text}`);
}
globalThis.document = { hidden: false, documentElement: ROOT, getElementById: byId, createElement: (t) => new El(t), addEventListener() {}, querySelectorAll: () => [] };
class Param { constructor(v = 1) { this.value = v; } setValueAtTime() {} exponentialRampToValueAtTime() {} linearRampToValueAtTime() {} setTargetAtTime() {} cancelScheduledValues() {} }
class FakeAC {
  constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; this.sampleRate = 8000; }
  createGain() { return { gain: new Param(1), connect() {}, disconnect() {} }; }
  createDynamicsCompressor() { return { connect() {} }; }
  createOscillator() { return { type: '', frequency: new Param(440), connect() {}, start() {}, stop() {}, onended: null }; }
  createBiquadFilter() { return { type: '', frequency: new Param(1000), Q: new Param(1), connect() {} }; }
  createBuffer(c, n) { const d = new Float32Array(n); return { getChannelData: () => d }; }
  createBufferSource() { return { buffer: null, connect() {}, start() {}, stop() {}, onended: null }; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
}
globalThis.window = { addEventListener() {}, innerHeight: 800, devicePixelRatio: 1, AudioContext: FakeAC };
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};
globalThis.fetch = () => Promise.reject(new Error('시험에선 그림을 안 받는다'));
Object.defineProperty(globalThis, 'navigator', { value: { wakeLock: { request: () => Promise.reject(new Error('없음')) } }, configurable: true });
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
};
store.set('shincoach.pianoSongsAt', String(Date.now()));
store.set('shincoach.pianoSongs', JSON.stringify([]));
store.set('shincoach.musicIntro', '5');
let P;

before(async () => {
  console.warn = () => {};
  await initProfile();
  await loadToday();
  const PV = await import('../js/pianoview.js');
  PV.initMusic({ showView: () => {} });
  await PV.enterMusic();
  P = globalThis.window.__piano;
});

const GOLD = '#ffd34d';
const TRACK = 'rgba(255,170,205,0.4)';
const PINK = 'rgba(255,170,205,0.85)';
/** 그 박에서 한 장 그리고 — 진행바 네모들 */
function paint(t) {
  if (t !== undefined) P.S.t = t;
  rects = []; arcs = []; texts = []; ops = [];
  P.draw(performance.now());
  const y = P.G.keysTop - 4;
  return {
    track: rects.filter((r) => r.c === TRACK && r.y === y && r.h === 4),
    gold: rects.filter((r) => r.c === GOLD),
    pink: rects.filter((r) => r.c === PINK),
  };
}
function stage(mode) {
  P.openSong('ode');
  button(mode).click();
  button('오른손').click();
  button('곡 전체').click();
  button('한 번').click();
}

test('🎹 치기 — 준비 박엔 흐린 선만 · 지나온 만큼 금빛(폭 = 그림판 폭 × 곡 시간 비율) · 끝이면 가득 · 맨 앞 빛 점', () => {
  stage('🎹 태블릿으로 치기');
  const W = P.G.W;
  const end = P.S.perf.end;
  let d = paint(-2);
  assert.deepEqual(d.track.map((r) => [r.x, r.w]), [[0, W]], '흐린 선은 건반 폭 그대로');
  assert.equal(d.gold.length, 0, '준비 박엔 안 참');
  assert.equal(d.pink.length, 0, '옛 분홍 선 대신');
  for (const f of [0.1, 0.5, 0.9]) {
    d = paint(end * f);
    assert.equal(d.gold.length, 1, `${f}`);
    const g = d.gold[0];
    near(g.w, W * progressOf(P.S.song, P.S.perf, end * f), `금빛 폭 ${f}`);
    assert.deepEqual([g.x, g.y, g.h], [0, P.G.keysTop - 4, 4], '왼쪽부터 · 건반 바로 위 4px');
    const head = arcs.find((a) => a.c === '#fff6d8');
    assert.ok(head && Math.abs(head.x - g.w) < 1e-9, '맨 앞 빛 점');
  }
  d = paint(end);
  near(d.gold[0].w, W, '끝이면 가득');
  const mapBottom = P.G.mapY + 7;
  assert.ok(P.G.keysTop - 4 >= mapBottom + 1, `88건반 작은 띠(아래 끝 ${mapBottom})와 안 겹침`);
  // 빛 점(번짐 6) — 띠 아래 ~ 건반 위만 칠하게 자른 뒤 그리고 되돌린다 (Codex 265차 P3)
  const hi = ops.findIndex((o) => o[0] === 'arc' && o[1] === '#fff6d8');
  const before = ops.slice(0, hi);
  const ci = before.map((o) => o[0]).lastIndexOf('clip');
  assert.ok(hi > 0 && ci > 0, '빛 점 앞에 자르기');
  assert.deepEqual(before[ci - 1], ['rect', 0, mapBottom, P.G.W, P.G.keysTop - mapBottom], '자르는 칸 = 띠 아래 끝 ~ 건반 위');
  assert.ok(before.slice(0, ci).some((o) => o[0] === 'save'), '자르기 전에 저장');
  assert.deepEqual(ops[hi + 1], ['restore'], '칠한 뒤 바로 되돌림(그림자·자르기가 뒤로 안 샘)');
  assert.ok(!texts.some((x) => /%|\d+\s*초|남은/.test(x)), '숫자·남은 시간 글 없음');
});

test('🎹 치기 — 맞는 건반을 기다리는 동안은 진행바도 멈춤 · 누르면 다시 참', () => {
  stage('🎹 태블릿으로 치기');
  P.S.running = true;
  P.toStart();
  let guard = 0;
  while (!P.S.waiting && guard < 500) { P.advance(0.25); guard += 1; }
  assert.ok(P.S.waiting, '첫 걸음에서 기다림');
  const w0 = paint().gold.reduce((s, r) => s + r.w, 0);
  for (let i = 0; i < 8; i += 1) P.advance(0.25);
  assert.equal(paint().gold.reduce((s, r) => s + r.w, 0), w0, '기다리는 동안 그대로');
  const st = P.S.steps[P.S.si];
  for (const m of st.need) P.press(m);
  for (let i = 0; i < 4 && !P.S.waiting; i += 1) P.advance(0.25);
  assert.ok(paint().gold[0].w > w0, '누른 뒤 다시 참');
  P.S.running = false;
});

test('🎧 듣고 따라 치기도 같은 진행바 · 한 줄 연습은 그 줄 안에서', () => {
  stage('🎧 듣고 따라 치기');
  assert.equal(P.S.mode, 'listen');
  const end = P.S.perf.end;
  const d = paint(end / 2);
  assert.equal(d.gold.length, 1);
  near(d.gold[0].w, P.G.W * 0.5, '🎧 가운데');
  P.openSong('ode');
  button('1줄').click();
  const one = P.S.perf.end;
  assert.ok(one < end, '한 줄 판');
  near(paint(one / 2).gold[0].w, P.G.W * 0.5, '한 줄 가운데 = 반');
  button('2줄').click();
  assert.equal(P.S.line, 1);
  near(paint(P.S.perf.end / 4).gold[0].w, P.G.W * 0.25, '둘째 줄도 그 줄 안에서');
});

test('🔁 계속 — 실제로 끝까지 가면 가득 찼다가 다음 판 준비 박에서 다시 빔 · 한 번이면 끝난 뒤 빔', () => {
  for (const loop of ['🔁 계속', '한 번']) {
    stage('🎧 듣고 따라 치기');
    button(loop).click();
    P.S.running = true;
    P.toStart();
    const end = P.S.perf.end;
    let full = false;
    for (let g = 0; g < 2000; g += 1) {
      const t0 = P.S.t;
      P.advance(0.25);
      if (P.S.t < t0) break; // 판이 끝나 처음으로
      if (P.S.t >= end) { near(paint().gold[0].w, P.G.W, '끝 뒤 0.6박 동안 가득'); full = true; }
    }
    assert.ok(full, `${loop} — 끝에서 가득`);
    assert.ok(P.S.t < 0, `${loop} — 처음(준비 박)으로`);
    assert.equal(paint().gold.length, 0, `${loop} — 다시 빔`);
    assert.equal(P.S.running, loop === '🔁 계속', '계속이면 이어 달림 · 한 번이면 멈춤');
    P.S.running = false;
  }
});

test('🎹 자유롭게 치기 — 곡이 없으니 옛 분홍 선 그대로 · 진행바 없음(앞에서 고른 곡이 남아 있어도)', () => {
  assert.ok(P.S.perf, '앞 시험에서 고른 곡의 판이 남아 있다');
  P.renderList();
  byId('pn-free').click();
  assert.equal(P.S.screen, 'free');
  const d = paint(5);
  assert.deepEqual(d.pink.map((r) => [r.x, r.y, r.w, r.h]), [[0, P.G.keysTop - 3, P.G.W, 3]]);
  assert.equal(d.gold.length + d.track.length, 0);
});

test('🔌 잇기 — 진행바 그림엔 글을 쓰지 않는다 · 색·높이 한 곳 · sw·앱 판 v446', () => {
  const pv = src('js/pianoview.js');
  const body = pv.slice(pv.indexOf('function drawProgress('), pv.indexOf('/** 건반 — names면'));
  assert.ok(body.length > 100);
  assert.doesNotMatch(body, /fillText/, '숫자·글 없음');
  assert.match(body, /progressOf\(S\.song, S\.perf, S\.t\)/);
  assert.match(pv, /const PROG = \{ h: 4, track: 'rgba\(255,170,205,0\.4\)', fill: '#ffd34d', head: '#fff6d8' \};/);
  assert.match(pv, /if \(S\.screen === 'free' \|\| !S\.perf\) \{\n {4}ctx\.fillStyle = 'rgba\(255,170,205,0\.85\)';\n {4}ctx\.fillRect\(0, top - 3, G\.W, 3\);\n {2}\} else drawProgress\(top\);/);
  const swv = Number((src('sw.js').match(/const CACHE_VERSION = 'v(\d+)';/) || [])[1]);
  const apv = Number((src('js/version.js').match(/export const APP_VERSION = 'v(\d+)';/) || [])[1]);
  assert.ok(swv >= 446 && swv === apv, `판 ${swv} · ${apv}`);
});
