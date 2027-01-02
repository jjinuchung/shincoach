// 🔨 v498 조선소 화면을 가짜 화면으로 처음부터 끝까지 (yardview.js) — node --test tests/yardflow498.test.js
//   문제 파일을 못 받은 기기(과목 원천 없음)에서는 🚢 배 이야기로만 공사한다 — 그래서 이 시험은 문제 자료 없이 진짜 길을 걷는다
//   맞힘·틀림 → 한 번 더 → 같이 풀기(숫자판) · 문제마다 저장 · 도중에 닫고 이어 하기 · 하루 두 번 · 진수식 · 저장 실패 · 다른 창이 먼저 넘김
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// ───────────── 가짜 화면 (필요한 만큼만) ─────────────
const VOID = new Set(['br', 'img', 'input']);
class El {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.nodes = []; this.parent = null; this.on = {}; this.attrs = {}; this.style = {}; this.dataset = {}; this.hidden = false; this.disabled = false; this.id = ''; this.cls = new Set(); this.width = 300; this.height = 150; }
  get className() { return [...this.cls].join(' '); }
  set className(v) { this.cls = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get classList() { const c = this.cls; return { add: (...a) => a.forEach((x) => c.add(x)), remove: (...a) => a.forEach((x) => c.delete(x)), contains: (x) => c.has(x), toggle: (x, f) => { const on = f === undefined ? !c.has(x) : !!f; if (on) c.add(x); else c.delete(x); return on; } }; }
  get children() { return this.nodes.filter((n) => n instanceof El); }
  get textContent() { return this.nodes.map((n) => (n instanceof El ? n.textContent : n.data)).join(''); }
  set textContent(v) { this.nodes = String(v) ? [{ data: String(v) }] : []; }
  get innerHTML() { return this.textContent; }
  set innerHTML(html) {
    this.nodes = [];
    let at = this;
    for (const m of String(html).matchAll(/<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi)) {
      if (m[4] !== undefined) { if (m[4].trim()) at.nodes.push({ data: m[4] }); continue; }
      if (m[1]) { at = at.parent || this; continue; }
      const e = new El(m[2]);
      for (const a of m[3].matchAll(/([a-z-]+)(?:="([^"]*)")?/gi)) { if (a[1] === 'class') e.className = a[2]; else if (a[1] === 'id') e.id = a[2]; else if (a[1] === 'hidden') e.hidden = true; else e.attrs[a[1]] = a[2] || ''; }
      at.appendChild(e);
      if (!VOID.has(m[2].toLowerCase())) at = e;
    }
  }
  appendChild(c) { if (c instanceof El) { if (c.parent) c.parent.nodes = c.parent.nodes.filter((n) => n !== c); c.parent = this; } this.nodes.push(c); return c; }
  append(...a) { for (const c of a) this.appendChild(typeof c === 'string' ? { data: c } : c); }
  addEventListener(t, f) { (this.on[t] ||= []).push(f); }
  click() { if (this.disabled) return; const e = { preventDefault() {}, stopPropagation() {}, target: this }; for (const f of this.on.click || []) f(e); if (typeof this.onclick === 'function') this.onclick(e); }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  removeAttribute(k) { delete this.attrs[k]; }
  focus() {} blur() {} scrollIntoView() {} remove() { if (this.parent) this.parent.nodes = this.parent.nodes.filter((n) => n !== this); }
  getContext() { return CTX; }
  getBoundingClientRect() { return { top: 0, left: 0, width: 600, height: 300, right: 600, bottom: 300 }; }
  get clientWidth() { return 640; }
  walk(f) { for (const c of this.children) { f(c); c.walk(f); } }
  hit(one) { const m = /^([a-z0-9]*)((?:[.#][\w-]+)*)$/i.exec(one); if (!m) return false; if (m[1] && this.tagName !== m[1].toUpperCase()) return false; return (m[2].match(/[.#][\w-]+/g) || []).every((p) => (p[0] === '.' ? this.cls.has(p.slice(1)) : this.id === p.slice(1))); }
  querySelectorAll(sel) {
    const parts = String(sel).trim().split(/\s+/);
    const out = [];
    this.walk((e) => { if (!e.hit(parts[parts.length - 1])) return; let k = parts.length - 2; for (let p = e.parent; p && k >= 0; p = p.parent) if (p.hit(parts[k])) k -= 1; if (k < 0) out.push(e); });
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}
const CTX = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'drawImage' ? (im) => { if (!im) throw new TypeError('그림 없음'); } : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
const body = new El('body');
globalThis.document = { hidden: false, body, documentElement: new El('html'), createElement: (t) => new El(t), createElementNS: (_, t) => new El(t), createTextNode: (t) => ({ data: String(t) }), getElementById: (id) => body.querySelector(`#${id}`), querySelector: (s) => body.querySelector(s), querySelectorAll: (s) => body.querySelectorAll(s), addEventListener() {} };
globalThis.window = globalThis;
globalThis.addEventListener = (t, f) => { (winOn[t] ||= []).push(f); };
const winOn = {};
globalThis.location = { search: '?nosw=1', href: 'http://x/', protocol: 'http:' };
let calmOn = false; // 움직임 줄이기
globalThis.matchMedia = () => ({ get matches() { return calmOn; }, addEventListener() {} });
globalThis.Path2D = class { moveTo() {} lineTo() {} closePath() {} ellipse() {} arc() {} quadraticCurveTo() {} bezierCurveTo() {} addPath() {} rect() {} };
let frame = null;
let tick = 1e6; // 그림 시계 (늘 앞으로만)
globalThis.requestAnimationFrame = (f) => { frame = f; return 1; };
globalThis.cancelAnimationFrame = () => { frame = null; };
let files = false; // true면 공개 문제 파일을 읽는다
globalThis.fetch = async (u) => { const p = new URL(`../${String(u).replace('./', '').split('?')[0]}`, import.meta.url); if (!files || !existsSync(p)) throw new Error('인터넷 없음'); return new Response(readFileSync(p), { status: 200 }); };
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
// 답한 뒤 쉬는 시간(0.8~2초)을 짧게 — 차례는 그대로
const realTimeout = globalThis.setTimeout;
globalThis.setTimeout = (f, ms, ...a) => realTimeout(f, Math.min(4, Number(ms) || 0), ...a);

let yard;
let xp;
let F;
let db;
let day;
const settle = (ms = 5) => new Promise((r) => realTimeout(r, ms));
async function until(cond, what) { const t0 = Date.now(); for (;;) { const v = cond(); if (v) return v; if (Date.now() - t0 > 5000) throw new Error(`기다림 넘침: ${what} · ${text()}`); await settle(); } }
const win = () => body.querySelector('#yd-yard');
const text = () => (win() ? win().querySelector('.yd-side').textContent : '');
const btn = (t) => win().querySelectorAll('button').find((b) => b.textContent.includes(t));
const press = async (t) => (await until(() => btn(t), t)).click();
const card = () => win().querySelector('.yd-card');
const ship = () => F.shipOf(xp.lakeRaw());
const setShip = (q, days = {}) => xp.houseDo((p) => { p.fishing = { ...p.fishing, ship: { q, days } }; return { ok: true }; });
const pad = (on) => store.set('shincoach.settings', JSON.stringify({ mathPad: on }));
const today = async () => (await db.getDaily(day)) || {};
/** 지금 문제에 답한다 — 숫자판이면 눌러서, 보기면 골라서 */
function answer(good) {
  const q = globalThis.__yardQ;
  const c = card();
  if (!c.querySelector('.math-pad-ok')) { const i = q.choices.findIndex((x) => (good ? x.ok : !x.ok)); c.querySelectorAll('.lk-choice')[i].click(); return; }
  const v = good ? String(parseInt(q.choices.find((x) => x.ok).text, 10)) : '7777';
  for (const ch of v) c.querySelectorAll('.math-pad-key').find((k) => k.textContent === ch).click();
  c.querySelector('.math-pad-ok').click();
}
/** 아직 답하지 않은 새 문제가 뜰 때까지 */
let last = null;
const fresh = () => until(() => card() && globalThis.__yardQ && globalThis.__yardQ !== last && (last = globalThis.__yardQ), '새 문제');
async function open(opt) { last = null; globalThis.__yardQ = null; await yard.openYard(opt); await until(() => yard.isYardOpen() && text(), '열림'); }

before(async () => {
  console.warn = () => {};
  xp = await import('../js/xp.js');
  F = await import('../js/fishing.js');
  db = await import('../js/db.js');
  const tl = await import('../js/timelimit.js');
  await xp.initProfile();
  await tl.loadToday();
  day = tl.clockDay();
  const dex = Object.fromEntries(F.SPECIES.filter((s) => s.home === 'sea').slice(0, 6).map((s) => [s.key, { n: 1, best: s.min + 1, d: '2026-12-01' }]));
  await xp.houseDo((p) => { p.fishing = { dex, paid: {} }; return { ok: true }; });
  yard = await import('../js/yardview.js');
});
beforeEach(() => { if (yard.isYardOpen()) yard.closeYard(); pad(false); });

test('🔨 공사 하나 — 첫 화면에 부품 이름 · 문제마다 저장 · 부품이 조금씩 내려옴 · 열 문제면 다 붙음 · 아이 화면에 수 없음', async () => {
  await setShip(0);
  await open();
  assert.match(text(), /유람선을 만들고 있어요/);
  assert.match(text(), /지금 만드는 것: 배의 몸통/);
  assert.doesNotMatch(text(), /\d/, '첫 화면에 숫자 없음');
  await press('공사 시작');
  for (let i = 0; i < 10; i++) {
    await fresh();
    assert.match(card().querySelector('.lk-stage').textContent, /^🔨 /);
    if (i) { const s = globalThis.__yard(); assert.equal(s.q, i); assert.ok(Math.abs(s.goal - i / 10) < 1e-9); const k0 = s.k; for (let n = 0; n < 60; n++) frame(tick += 60); assert.ok(globalThis.__yard().k > k0 && Math.abs(globalThis.__yard().k - i / 10) < 0.01, '크레인이 그만큼 내려옴'); }
    answer(true);
  }
  await until(() => /배의 몸통, 다 붙였어요!/.test(text()), '다 붙임');
  assert.deepEqual(ship(), { q: 10, days: { [day]: 1 } });
  await press('좋아요!');
  assert.match(text(), /지금 만드는 것: 1층과 2층 객실/);
  await press('공사 시작'); // 이어서 둘째 공사도 시작된다
  await fresh();
  yard.closeYard();
  await settle(30);
  const d = await today();
  assert.deepEqual([d.yardMathQ, d.yardMathOk, d.yardStoryQ, d.yardWorks, d.yardAgainQ], [10, 10, 10, 1, 0]);
});

test('🔁 틀리면 정답·풀이 → 숫자만 바꿔 한 번 더 → 또 틀리면 🤝 같이 풀기 → 넘어감 · 첫 답만 셈 · 풀이를 읽기 전엔 안 넘어감', async () => {
  pad(true);
  await setShip(0);
  const d0 = await today();
  await open();
  await press('공사 시작');
  const a = await fresh();
  answer(false);
  await until(() => btn('숫자만 바꿔 한 번 더'), '풀이');
  assert.match(text(), /정답: \d+/);
  assert.match(text(), /②/, '풀이 두 줄');
  await settle(30);
  assert.equal(ship().q, 0, '읽는 동안 그대로');
  await press('숫자만 바꿔 한 번 더');
  const b = await fresh();
  assert.equal(b.id, a.id, '같은 꼴');
  assert.notEqual(b.qk, a.qk, '다른 수');
  answer(false);
  await press('같이 풀어 봐요');
  const c = await fresh();
  assert.equal(c.mode, 'coach');
  assert.equal(c.id, a.id);
  assert.match(text(), /①/);
  answer(true);
  await press('알겠어요!');
  await fresh();
  assert.equal(ship().q, 1, '같이 풀고 넘어감');
  yard.closeYard();
  await settle(30);
  const d = await today();
  const got = (k) => (d[k] || 0) - (d0[k] || 0);
  assert.deepEqual(['yardMathQ', 'yardMathOk', 'yardPadQ', 'yardAgainQ', 'yardAgainOk', 'yardCoach'].map(got), [1, 0, 1, 1, 0, 1]);
});

test('🔁 한 번 더에서 맞히면 바로 넘어감 · 🤷 모르겠어요도 풀이부터', async () => {
  pad(true);
  await setShip(4);
  await open();
  assert.ok(btn('이어서 만들기'), '하다 만 공사');
  await press('이어서 만들기');
  await fresh();
  card().querySelector('.math-pad-idk').click();
  await press('숫자만 바꿔 한 번 더');
  await fresh();
  answer(true);
  await fresh();
  assert.equal(ship().q, 5);
});

test('🚪 도중에 닫으면 푼 데까지 · 닫은 뒤에는 아무것도 저장 안 함 · onClose는 한 번', async () => {
  await setShip(0);
  const closed = [];
  await open({ onClose: (go) => closed.push(go) });
  await press('공사 시작');
  await fresh(); answer(true);
  await fresh(); answer(true);
  yard.closeYard(); // 맞힌 바로 뒤, 저장하기 전
  await settle(60);
  assert.equal(ship().q, 1);
  assert.deepEqual(closed, [null]);
  assert.equal(win().hidden, true);
  await open();
  await press('이어서 만들기');
  await fresh();
});

test('🎨 하루 두 번이면 쉼 · 하다 만 공사는 이어 함 · 배 낚시 전엔 잠금 · 다 만들면 끝 글', async () => {
  await setShip(20, { [day]: 2 });
  await open();
  assert.match(text(), /페인트가 마르는 중/);
  assert.equal(btn('공사 시작'), undefined);
  yard.closeYard();
  await setShip(21, { [day]: 2 });
  await open();
  assert.ok(btn('이어서 만들기'));
  yard.closeYard();
  await setShip(70);
  await open();
  assert.match(text(), /모두 만들었어요/);
  assert.equal(win().querySelectorAll('.yd-side button').length, 0);
});

test('🎉 진수식 — 마지막 문제를 풀면 새 배 · 「타고 나가기」는 낚시 시간이 있을 때만 · 누르면 그 바다 이름을 넘김', async () => {
  for (const [q, place, name] of [[29, 'islet', '유람선'], [69, 'ocean', '컨테이너선']]) {
    for (const canSail of [true, false]) {
      await setShip(q);
      let went = 'x';
      await open({ canSail, onClose: (go) => { went = go; } });
      await press('이어서 만들기');
      await fresh();
      answer(true);
      await until(() => text().includes(`🎉 ${name} 진수식`), '진수식');
      assert.equal(ship().q, q + 1);
      assert.equal(!!btn('타고 나가기'), canSail);
      if (canSail) { await press('타고 나가기'); assert.equal(went, place); assert.equal(yard.isYardOpen(), false); } else { await press('조선소에 더 있기'); assert.match(text(), q === 29 ? /컨테이너선을 만들고/ : /모두 만들었어요/); }
      if (yard.isYardOpen()) yard.closeYard();
    }
  }
});

test('💾 저장이 안 되면 🔁 다시 적기 — 누르면 그 문제부터 이어 감(두 번 안 셈)', async () => {
  await setShip(0);
  await open();
  await press('공사 시작');
  await fresh();
  fakeIdb.failNext('profile');
  answer(true);
  await until(() => btn('다시 적기'), '다시 적기');
  assert.equal(ship().q, 0);
  await press('다시 적기');
  await fresh();
  assert.equal(ship().q, 1);
});

test('🪟 다른 창이 먼저 넘겼으면 저장된 자리로 다시 — 한 문제로 두 칸이 안 감', async () => {
  await setShip(0);
  await open();
  await press('공사 시작');
  await fresh();
  await setShip(6);
  answer(true);
  await until(() => btn('이어서 만들기'), '다시 첫 화면');
  assert.equal(ship().q, 6);
  assert.ok(Math.abs(globalThis.__yard().goal - 0.6) < 1e-9);
});

test('🪟 두 번 눌러도 하나만 · Escape로 닫힘', async () => {
  await setShip(0);
  const got = [];
  await Promise.all([yard.openYard({ onClose: () => got.push('a') }), yard.openYard({ onClose: () => got.push('b') })]);
  assert.deepEqual(got, ['b'], '둘째는 바로 돌아간다(낚시터 시계가 멈춘 채 남지 않게)');
  for (const f of winOn.keydown) f({ key: 'Escape', code: 'Escape', preventDefault() {} });
  assert.equal(yard.isYardOpen(), false);
  assert.deepEqual(got, ['b', 'a']);
});

test('🧘 움직임 줄이기 — 열리고 · 풀고 · 부품이 바로 내려오고 · 진수식까지 (Codex 394: 배경을 만들기 전에 그려 빈 창이 떴다)', async () => {
  calmOn = true;
  try {
    await setShip(28);
    await open();
    await press('이어서 만들기');
    await fresh();
    answer(true);
    await fresh();
    assert.ok(Math.abs(globalThis.__yard().k - 0.9) < 1e-9);
    answer(true);
    await until(() => text().includes('🎉 유람선 진수식'), '진수식');
  } finally { calmOn = false; }
});

test('📚 배운 낱말이 하나뿐 — 틀리면 정답을 읽고 넘어간다(같은 문제를 또 안 냄) · 기록은 국어 한 번', async () => {
  const { allWords } = await import('../js/korwords.js');
  const { korPool } = await import('../js/korbattle.js');
  const w = korPool(allWords(JSON.parse(readFileSync(new URL('../coach/korean/words.json', import.meta.url), 'utf8')), []))[0];
  files = true;
  try {
    await xp.houseDo((p) => { p.korWords = { ...(p.korWords || {}), [w.id]: { box: 1, due: 1, at: 1, miss: 0, d0: 1 } }; return { ok: true }; });
    await setShip(5); // 첫 공사의 여섯째 = 국어
    const d0 = await today();
    await open();
    await press('이어서 만들기');
    const q = await fresh();
    assert.equal(q.subj, 'korean');
    answer(false);
    await press('한 문제 더');
    const n = await fresh();
    assert.equal(n.subj, 'math', '국어를 또 내지 않고 다음 차례로');
    assert.equal(ship().q, 6);
    yard.closeYard();
    await settle(30);
    const d = await today();
    assert.deepEqual([(d.yardKorQ || 0) - (d0.yardKorQ || 0), (d.yardAgainQ || 0) - (d0.yardAgainQ || 0)], [1, 0]);
  } finally { files = false; }
});
