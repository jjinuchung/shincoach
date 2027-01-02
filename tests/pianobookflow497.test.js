// 🎼 v497 책 악보 곡을 음악 화면에서 (2027-01-02) — pianoview.js를 가짜 화면으로 직접 돌린다 — node --test tests/pianobookflow497.test.js
//   받아 둔 조표 곡이 목록에 나오고 · 🎹로 처음부터 끝까지 · 한 화면에 여러 음이 지나가도 걸음을 건너뛰지 않는다 · 미리 누른 다음 음도 맞음 ·
//   꾸밈 윗음은 앱만 소리 낸다 · 계이름 손이 바뀌면 자리 셈을 다시 · 아주 느리면 준비 박을 반으로
//   (곡은 시험용으로 새로 쓴 짧은 것 — 진우 책 곡은 공개 저장소에 두지 않는다)
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { initProfile } from '../js/xp.js';
import { loadToday } from '../js/timelimit.js';

void fakeIdb;

// ───────────────────── 가짜 화면 ─────────────────────

let WIDE = 1000; // 그림판 너비 — 태블릿 · 폰
const all = [];
class El {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = []; this.parent = null; this.on = {}; this.attrs = {}; this.style = {};
    this.hidden = false; this._text = ''; this._html = ''; this.className = ''; this.id = ''; this.value = '';
    all.push(this);
  }
  get textContent() { return this._text + this.children.map((c) => c.textContent).join(''); }
  set textContent(v) { for (const c of this.children) c.parent = null; this.children = []; this._text = String(v); }
  get innerHTML() { return this._html; }
  set innerHTML(v) { this.textContent = ''; this._html = String(v); }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  addEventListener(t, f) { (this.on[t] ||= []).push(f); }
  fire(t, e = {}) { for (const f of this.on[t] || []) f(e); }
  click() { this.fire('click', { offsetX: 10, offsetY: 10 }); }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  getContext() { return CTX; }
  getBoundingClientRect() { return { top: 80, left: 0, width: 1000, height: 600 }; }
  get clientWidth() { return WIDE; }
  setPointerCapture() {}
}
const CTX = new Proxy({}, {
  get: (o, k) => (k in o ? o[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}),
  set: (o, k, v) => { o[k] = v; return true; },
});
const ROOT = new El('html');
for (const id of ['music-main', 'btn-music-back']) { const e = new El('div'); e.id = id; ROOT.appendChild(e); }
const attached = (e) => { for (let x = e; x; x = x.parent) if (x === ROOT) return true; return false; };
function byId(id) {
  for (let i = all.length - 1; i >= 0; i -= 1) if (all[i].id === id && attached(all[i])) return all[i];
  return null;
}
function button(text) {
  for (let i = all.length - 1; i >= 0; i -= 1) {
    const e = all[i];
    if (e.tagName === 'BUTTON' && e.textContent.trim() === text && attached(e)) return e;
  }
  throw new Error(`단추 없음: ${text}`);
}
const docOn = {};
globalThis.document = {
  hidden: false,
  documentElement: ROOT,
  getElementById: byId,
  createElement: (t) => new El(t),
  addEventListener: (t, f) => { (docOn[t] ||= []).push(f); },
  querySelectorAll: () => [],
};

// 소리 — 실제로 울리지 않고 노드만
class Param {
  constructor(v = 1) { this.value = v; }
  setValueAtTime() {} exponentialRampToValueAtTime() {} setTargetAtTime() {} cancelScheduledValues() {}
}
class FakeAC {
  constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; FakeAC.last = this; }
  createGain() { return { gain: new Param(1), connect() {}, disconnect() { this.cut = (this.cut || 0) + 1; } }; }
  createDynamicsCompressor() { return { connect() {} }; }
  createOscillator() { return { type: '', frequency: new Param(440), connect() {}, start() {}, stop(t) { this.stopAt = t; }, onended: null }; }
  resume() { return Promise.resolve(); }
}
globalThis.window = { addEventListener() {}, innerHeight: 800, devicePixelRatio: 1, AudioContext: FakeAC };
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};

// 화면 꺼짐 막기 — 요청이 언제 끝날지 시험이 정한다 · 놓으면 'release' 알림은 조금 뒤에(진짜 브라우저처럼)
const wakeReqs = [];
function sentinel() {
  return {
    released: false, on: {},
    addEventListener(t, f) { this.on[t] = f; },
    release() { this.released = true; setTimeout(() => { if (this.on.release) this.on.release(); }, 5); return Promise.resolve(); },
  };
}
Object.defineProperty(globalThis, 'navigator', {
  value: { wakeLock: { request: () => new Promise((ok) => { const s = sentinel(); wakeReqs.push({ s, done: () => ok(s) }); }) } },
  configurable: true,
});

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
};
store.set('shincoach.pianoSongsAt', String(Date.now())); // 곡 받기는 10분 안 — 묻지 않는다
const BOOK = {
  id: 'book497', ko: '책 악보 연습', key: 2, beats: 2, bpm: 120, lines: [1, 2],
  right: ['[ D5:0.125:1 E5:0.125 F#5:0.125 G5:0.125 ] [ A5:0.125 G5:0.125 F#5:0.125 E5:0.125 ] D5:1:1:.', 'E5:1:2:p C#5:0::g D5:1'],
  left: ['D3+F#3:1:5+3 R:1', '[ D3:0.5 A3:0.5 F#3:0.5 A3:0.5 ]'],
  left2: { 2: 'D3:2' },
};
store.set('shincoach.pianoSongs', JSON.stringify([BOOK]));

const settle = (ms = 30) => new Promise((r) => setTimeout(r, ms));
/** 저장은 프로필 저장 줄 뒤에 서므로 걸리는 때가 들쭉날쭉하다 — 될 때까지 기다린다 */
async function waitFor(cond, what, ms = 4000) {
  const t0 = Date.now();
  while (!cond()) {
    if (Date.now() - t0 > ms) throw new Error(`기다림 넘침: ${what}`);
    await settle(10);
  }
}
let P;
before(async () => {
  console.warn = () => {};
  await initProfile();
  await loadToday();
  const PV = await import('../js/pianoview.js');
  PV.initMusic({ showView: () => {}, requirePin: (f) => f() });
  await PV.enterMusic();
  P = globalThis.window.__piano;
});

function stage({ hand = '양손', mode = '🎹 태블릿으로 치기' } = {}) {
  P.openSong('book497');
  assert.equal(P.S.song.id, 'book497');
  assert.equal(P.S.perf.eng, true);
  button(mode).click();
  button(hand).click();
}
const go = () => byId('pn-go').click();

test('🎹 두 손으로 처음부터 끝까지 — 걸음을 하나도 안 건너뛰고 · 한 화면에 0.25박씩 지나가도', async () => {
  stage();
  go();
  await settle();
  assert.equal(P.S.running, true);
  const seen = [];
  const sum = { ok: 0, bad: 0, need: P.S.steps.reduce((s, x) => s + x.need.length, 0) }; // 판이 끝나면 세던 것을 비운다
  const count = P.S.steps.length;
  for (let g = 0; g < 2000 && P.S.running; g += 1) {
    const st = P.S.steps[P.S.si];
    if (P.S.waiting && st) { seen.push(P.S.si); assert.ok(Math.abs(P.S.t - st.t) < 1e-6, '기다리는 자리는 그 음'); for (const m of st.need) P.press(m); sum.ok = P.S.ok; sum.bad = P.S.bad; }
    P.advance(0.25);
    P.draw(g * 16);
  }
  assert.equal(P.S.running, false);
  assert.equal(sum.bad, 0);
  assert.deepEqual(seen, Array.from({ length: count }, (_, i) => i), '32분음표 걸음마다 한 번씩 기다렸다');
  assert.equal(sum.ok, sum.need);
});

test('미리 누른 다음 음도 맞음 — 손이 반 음 앞서도 틀림으로 세지 않는다', async () => {
  stage({ hand: '오른손' });
  go();
  await settle();
  P.advance(-P.S.t - 0.1); // 첫 음 바로 앞
  const need = P.S.steps.slice(0, 2).map((s) => s.need[0]);
  P.press(need[0]);
  P.press(need[1]);
  assert.deepEqual([P.S.ok, P.S.bad], [2, 0]);
  P.advance(0.5); // 한 화면에 첫 음·둘째 음을 지나 — 안 누른 셋째에서 멈춘다
  assert.deepEqual([P.S.si, P.S.waiting, P.S.t], [2, true, 0.25]);
  P.press(need[0]);
  assert.equal(P.S.bad, 1, '엉뚱한 건반은 그대로 틀림');
});

test('자리 셈은 판마다 한 번 · 계이름 손이 바뀌면 다시 · 곡을 새로 열면 비운다', () => {
  stage({ hand: '오른손' });
  P.draw(0);
  assert.deepEqual([...P.S.sheets.keys()], [''], '도움 1은 계이름을 막대에 — 악보에는 안 쓴다');
  button('2 계이름').click();
  P.S.sheets.clear();
  P.draw(0); P.draw(16);
  assert.deepEqual([...P.S.sheets.keys()], ['R']);
  const first = P.S.sheets.get('R');
  P.draw(32);
  assert.equal(P.S.sheets.get('R'), first);
  button('왼손').click();
  P.draw(48);
  assert.ok(P.S.sheets.has('L'));
  P.openSong('book497');
  assert.ok(!P.S.sheets.has('R') || P.S.sheets.get('R') !== first);
});

test('아주 느리면 준비 박을 반으로 — 보통 빠르기는 한 박 그대로', () => {
  stage();
  assert.equal(P.S.lead, 1);
  const was = P.S.sp;
  P.S.sp = 0.2;
  P.S.song.bpm = 30; // ♩30 × 0.2 = 한 박 10초
  P.toStart();
  assert.equal(P.S.lead, 0.25);
  assert.ok(Math.abs(P.S.t + 1) < 1e-9, '넷 × 반의반 박');
  P.S.sp = was;
  P.S.song.bpm = 120;
  P.toStart();
  assert.equal(P.S.lead, 1);
});

test('도움 1 — 악보를 크게 · 계이름은 막대에 · 건반이 아주 좁은 폰에서는 악보에', async () => {
  const names = (f) => { // 막대의 계이름은 테두리(strokeText)까지 그린다
    const out = [];
    CTX.strokeText = (t) => { if (/^[도레미파솔라시]$/.test(t)) out.push(t); };
    try { f(); } finally { delete CTX.strokeText; }
    return out;
  };
  stage();
  button('1 막대').click();
  const G = P.G;
  assert.deepEqual([G.H, G.keysH, G.sheetH], [710, 185, Math.round((710 - 185) * 0.62)]);
  go();
  await settle();
  assert.equal(P.S.running, true);
  assert.deepEqual([G.H, G.keysH, G.sheetH], [710, 256, Math.round((710 - 256) * 0.62)], '연주 중에는 늘어난 높이를 악보에도');
  P.S.t = 0;
  P.S.sheets.clear();
  const wide = names(() => P.draw(0));
  assert.ok(wide.includes('레') && wide.includes('파'), '두 손의 계이름이 막대에');
  assert.deepEqual([...P.S.sheets.keys()], ['']);
  go();

  WIDE = 360;
  try {
    stage();
    assert.equal(G.H, 540, '세로 화면은 너비의 1.5배까지');
    assert.ok(G.kw < 18, `폰 건반 ${G.kw}`);
    P.S.t = 0;
    P.S.sheets.clear();
    assert.deepEqual(names(() => P.draw(0)), []);
    assert.deepEqual([...P.S.sheets.keys()], ['B'], '좁으면 계이름을 악보에');
  } finally { WIDE = 1000; stage(); }
});

test('막대는 건반보다 좁아도 너비가 남는다 — 폰의 검은건반', () => {
  WIDE = 300;
  try {
    stage();
    button('1 막대').click();
    P.S.t = 0;
    // 둥근 네모는 모서리 넷을 quadraticCurveTo로 — 첫째의 x가 오른쪽 끝 · 셋째의 x가 왼쪽 끝
    const w = [];
    let c = [];
    CTX.beginPath = () => { c = []; };
    CTX.quadraticCurveTo = (x, y) => { c.push([x, y]); if (c.length === 4 && c[0][1] >= P.G.barsTop - 400 && c[2][1] > P.G.barsTop && c[2][1] <= P.G.keysTop) w.push(c[0][0] - c[2][0]); };
    try { P.draw(0); } finally { delete CTX.beginPath; delete CTX.quadraticCurveTo; }
    assert.ok(w.length > 3, '막대를 그렸다');
    assert.ok(Math.min(...w) > P.G.kw * 0.3, `건반 ${P.G.kw} · 막대 ${w}`);
  } finally { WIDE = 1000; stage(); }
});

test('〰 — 고른 손이어도 윗음·되돌아온 본음은 앱이 소리 낸다 · 불빛은 안 켠다', async () => {
  stage({ hand: '오른손' });
  go();
  await settle();
  const made = [];
  const was = FakeAC.prototype.createOscillator;
  FakeAC.prototype.createOscillator = function make() { const o = was.call(this); made.push(o); return o; };
  const heard = () => made.splice(0).map((o) => Math.round(69 + 12 * Math.log2(o.frequency.value / 440)));
  try {
    for (let g = 0; g < 200 && P.S.t < 2; g += 1) {
      const st = P.S.steps[P.S.si];
      if (P.S.waiting && st) { if (st.t === 2) break; for (const m of st.need) P.press(m); }
      P.advance(0.05);
    }
    assert.deepEqual([P.S.t, P.S.waiting], [2, true], '〰가 있는 음에서 기다린다');
    heard();
    P.press(76);
    P.advance(0.5);
    const now = heard();
    assert.ok(now.includes(78) && now.includes(76), `윗음 파♯과 본음 ${now}`);
    assert.ok(!P.S.sounding.has(78), '누르라는 불빛으로 보이지 않게');
    assert.equal(P.S.bad, 0);
  } finally { FakeAC.prototype.createOscillator = was; }
});

test('시작 전에 빠르기를 늦추면 준비 박도 새 빠르기로 · 연주 중에는 그대로', async () => {
  stage();
  P.S.song.bpm = 30;
  P.S.sp = 1;
  P.toStart();
  assert.equal(P.S.lead, 1);
  const range = all.filter((e) => e.type === 'range' && attached(e)).pop();
  range.value = '0.2';
  range.fire('input');
  assert.deepEqual([P.S.sp, P.S.lead, P.S.t], [0.2, 0.25, -1]);
  go();
  await settle();
  P.advance(0.3);
  const t = P.S.t;
  range.value = '1';
  range.fire('input');
  assert.deepEqual([P.S.lead, P.S.t], [0.25, t], '연주 중에 처음으로 돌아가지 않는다');
  P.S.song.bpm = 120;
  P.S.sp = 1;
  stage();
});
