// 👆 문장 퍼즐 손가락 받기 (v489) — 가짜 화면에서 puzzle.js를 실제로 돌린다: node --test tests/puzzletouch489.test.js
// 신고: 조각이 가끔 눌리지도 끌리지도 않는다(다른 손가락이 닿아 있으면 브라우저가 pointer 신호를 끊는다 — touch 신호는 온다)
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// ── 가짜 화면 (puzzle.js·items.makeFigure가 쓰는 만큼만) ──
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.kids = []; this.parentNode = null; this.own = ''; this.id = ''; this.className = ''; this.dataset = {}; this.on = {}; this.hidden = false; this.disabled = false; this.attrs = {}; this.scrollTop = 0; this.scrollHeight = 100; this.clientHeight = 100; this.style = { setProperty() {} }; }
  get children() { return this.kids; }
  get classList() {
    const get = () => this.className.split(/\s+/).filter(Boolean); const put = (a) => { this.className = [...new Set(a)].join(' '); };
    return { add: (...c) => put([...get(), ...c]), remove: (...c) => put(get().filter((x) => !c.includes(x))), contains: (c) => get().includes(c), toggle: (c, f) => { const on = f === undefined ? !get().includes(c) : !!f; put(on ? [...get(), c] : get().filter((x) => x !== c)); return on; } };
  }
  get textContent() { return this.own + this.kids.map((k) => k.textContent).join(''); }
  set textContent(t) { for (const k of this.kids) k.parentNode = null; this.kids = []; this.own = String(t); }
  set innerHTML(t) { assert.equal(t, ''); this.textContent = ''; }
  get offsetWidth() { return 50; } get offsetHeight() { return 40; }
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return this.attrs[k] ?? null; }
  remove() { const p = this.parentNode; if (p) { p.kids.splice(p.kids.indexOf(this), 1); this.parentNode = null; } }
  insertBefore(el, ref) { el.remove(); el.parentNode = this; if (ref) { const i = this.kids.indexOf(ref); assert.ok(i >= 0, '없는 자리 앞에 넣음'); this.kids.splice(i, 0, el); } else this.kids.push(el); return el; }
  appendChild(el) { return this.insertBefore(el, null); }
  append(...els) { for (const e of els) this.appendChild(e); }
  replaceChild(el, old) { assert.equal(old.parentNode, this); this.insertBefore(el, old); old.remove(); return old; }
  get nextSibling() { const k = this.parentNode ? this.parentNode.kids : []; return k[k.indexOf(this) + 1] || null; }
  get previousSibling() { const k = this.parentNode ? this.parentNode.kids : []; return k[k.indexOf(this) - 1] || null; }
  contains(x) { for (let e = x; e; e = e.parentNode) if (e === this) return true; return false; }
  matches(sel) {
    return sel.split(',').some((one) => { const s = one.trim(); const tag = /^[a-z]+/.exec(s); if (tag && this.tagName !== tag[0].toUpperCase()) return false; const idx = /\[data-idx="(\d+)"\]/.exec(s); const id = /#([\w-]+)/.exec(s); const cls = [...s.matchAll(/\.([\w-]+)/g)].map((m) => m[1]); return (!idx || this.dataset.idx === idx[1]) && (!id || this.id === id[1]) && cls.every((c) => this.classList.contains(c)) && !!(tag || idx || id || cls.length); });
  }
  closest(sel) { for (let e = this; e; e = e.parentNode) if (e.matches(sel)) return e; return null; }
  all() { return this.kids.flatMap((k) => [k, ...k.all()]); }
  querySelectorAll(sel) { return this.all().filter((e) => e.matches(sel)); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  cloneNode() { const c = new El(this.tagName); c.className = this.className; c.own = this.own; return c; }
  addEventListener(t, f, o) { (this.on[t] ||= []).push(f); if (t.startsWith('touch')) this.opts = { ...this.opts, [t]: o }; }
  removeEventListener(t, f) { this.on[t] = (this.on[t] || []).filter((x) => x !== f); }
  getBoundingClientRect() { // 정답 칸 위(100~230) · 단어 모음 아래(250~400) · 조각은 60px마다
    const box = (left, top, w, h) => ({ left, top, width: w, height: h, right: left + w, bottom: top + h });
    if (this.id === 'puzzle-answer') return box(0, 100, 600, 130);
    if (this.id === 'puzzle-bank') return box(0, 250, 600, 150);
    if (this.parentNode && this.parentNode.id === 'puzzle-answer') return box(10 + this.parentNode.kids.indexOf(this) * 60, 110, 50, 40);
    const slot = this.closest('.puzzle-slot');
    return slot ? box(10 + slot.parentNode.kids.indexOf(slot) * 60, 260, 50, 40) : box(0, 0, 50, 40);
  }
}
const ids = {}; const mk = (id, cls = '') => { const e = new El('div'); e.id = id; e.className = cls; ids[id] = e; return e; };
const root = mk('puzzle', 'puzzle'); const card = new El('div'); card.className = 'puzzle-card'; root.append(card);
card.append(...['puzzle-msg', 'puzzle-ko', 'puzzle-answer', 'puzzle-bank', 'puzzle-listen', 'puzzle-check', 'puzzle-continue'].map((id) => mk(id)));
const bus = () => { const e = new El('x'); return { on: e.on, addEventListener: e.addEventListener.bind(e), removeEventListener: e.removeEventListener.bind(e) }; };
const doc = Object.assign(bus(), { hidden: false, getElementById: (id) => ids[id] || null, createElement: (t) => new El(t), querySelectorAll: () => [], querySelector: () => null, body: new El('body') });
const win = Object.assign(bus(), { ontouchstart: null, visualViewport: Object.assign(bus(), { scale: 1 }) });
let clock = 1e6; Object.defineProperty(globalThis, 'performance', { value: { now: () => clock }, configurable: true }); const pass = (ms) => { clock += ms; };
globalThis.document = doc; globalThis.window = win; globalThis.requestAnimationFrame = () => 1; globalThis.cancelAnimationFrame = () => {};
const P = await import('../js/puzzle.js');
P.initPuzzle();

// ── 손가락 ──
const held = new Map(); // 지금 닿은 손가락 번호 → { identifier, target, clientX, clientY }
const fire = (type, list, over = {}) => { const e = { type, cancelable: true, prevented: 0, touches: [...held.values()], changedTouches: list, preventDefault() { this.prevented++; }, ...over }; for (const f of root.on[type] || []) f(e); return e; };
const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + 20, r.top + 20]; };
const down = (id, target, [x, y] = mid(target), over) => { const t = { identifier: id, target, clientX: x, clientY: y }; held.set(id, t); return fire('touchstart', [t], over); };
const move = (id, [x, y]) => { const t = { ...held.get(id), clientX: x, clientY: y }; held.set(id, t); return fire('touchmove', [t]); };
const up = (id, over) => { const t = held.get(id); held.delete(id); return fire('touchend', [t], over); };
const tap = (id, el) => { down(id, el); return up(id); };
const mouse = (type, el, [x, y] = mid(el), over = {}) => { const e = { pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y, currentTarget: el, target: el, preventDefault() {}, ...over }; for (const f of [...(type === 'pointerdown' ? el.on[type] || [] : doc.on[type] || [])]) f(e); };

let plays; let closed; let onEnd;
const WORDS = ['We', 'went', 'to', 'the', 'park']; // 직접 지은 문장
const open = (chars = false) => P.openPuzzle({ en: WORDS.join(' '), ko: '' }, { onPlay: (f) => { plays++; onEnd = f; }, onClose: (r) => { closed.push(r); }, characters: chars ? WORDS.map((_, i) => ({ id: i + 1, ko: `친구${i}`, url: 'x' })) : null });
const chip = (i) => root.querySelectorAll(`.puzzle-chip[data-idx="${i}"]`).find((c) => !c.classList.contains('puzzle-drag'));
const placed = () => ids['puzzle-answer'].kids.filter((k) => k.classList.contains('puzzle-chip')).map((k) => k.textContent).join(' ');
const traces = () => root.querySelectorAll('.puzzle-drag').length + root.querySelectorAll('.puzzle-drop').length + root.querySelectorAll('.ghost').length;
const ANS = [300, 130];
beforeEach(() => { pass(5000); onEnd = undefined; P.closePuzzle(); held.clear(); plays = 0; closed = []; win.visualViewport.scale = 1; card.scrollHeight = 100; doc.hidden = false; win.ontouchstart = null; });
const end = () => P.closePuzzle(); // 정답 뒤 자동 닫기 타이머를 지운다

test('👆 손가락 하나: 톡 → 위 칸 · 또 톡 → 제자리(빈 자리 남김) · 끌기 → 위 칸', () => {
  open();
  assert.equal(tap(1, chip(0)).prevented, 0, 'touchend는 조각에서 막을 것이 없다');
  assert.equal(placed(), 'We');
  tap(1, chip(0));
  assert.equal(placed(), ''); assert.equal(root.querySelectorAll('.puzzle-gap').length, 1);
  down(1, chip(2)); move(1, [200, 200]); move(1, ANS);
  assert.equal(root.querySelectorAll('.puzzle-drag').length, 1);
  up(1);
  assert.equal(placed(), 'to'); assert.equal(traces(), 0);
  end();
});

test('👆 조각을 누르면 뒤따르는 click을 막는다 — 포켓몬 카드가 방금 올린 낱말을 도로 내리지 않게', () => {
  open(true);
  const e = down(1, chip(1));
  assert.equal(e.prevented, 1);
  up(1);
  assert.equal(placed(), 'went');
  // touch 신호가 없는 기기: pointer로 톡 → 바로 뒤의 click이 카드로 와도 그대로
  win.ontouchstart = undefined; delete win.ontouchstart;
  mouse('pointerdown', chip(3), undefined, { pointerType: 'touch' }); mouse('pointerup', chip(3));
  const slotOf = (i) => ids['puzzle-bank'].kids.find((s) => s.dataset.idx === String(i)); const click = (i) => { for (const f of slotOf(i).on.click) f({ target: slotOf(i), currentTarget: slotOf(i) }); };
  assert.equal(placed(), 'went the', 'touch 신호가 없는 기기의 손가락');
  pass(5); click(3);
  assert.equal(placed(), 'went the');
  click(4); assert.equal(placed(), 'went the park', '다른 카드는 바로 눌러도 된다');
  pass(500); click(3); assert.equal(placed(), 'went park', '나중에 누른 것은 누름');
  end();
});

test('👆 다른 손가락이 어디에 닿아 움직이고 있어도 누르기·끌기·단추가 된다', () => {
  open();
  down(9, root, [5, 500]); move(9, [5, 440]);
  tap(1, chip(0)); assert.equal(placed(), 'We');
  down(1, chip(1)); move(1, ANS); move(9, [5, 400]); up(1); assert.equal(placed(), 'We went');
  tap(1, ids['puzzle-listen']); assert.equal(plays, 1);
  for (const i of [2, 3, 4]) tap(1, chip(i));
  assert.equal(placed(), WORDS.join(' '));
  const e = tap(1, ids['puzzle-check']);
  assert.ok(root.classList.contains('solved')); assert.equal(e.prevented, 1, '뒤따르는 click으로 두 번 눌리지 않게');
  assert.equal(plays, 2);
  end();
});

test('👆 다른 손가락이 조각을 톡 눌러도 끌던 것이 취소되지 않는다', () => {
  open();
  down(1, chip(0)); move(1, [200, 200]);
  tap(9, chip(4));
  assert.equal(root.querySelectorAll('.puzzle-drag').length, 1);
  move(1, [500, 130]); up(1);
  assert.equal(placed(), 'park We'); assert.equal(traces(), 0);
  end();
});

test('👆 같은 조각을 다른 손가락이 쥐고 있으면 새 누름이 가져온다', () => {
  open();
  down(9, chip(0)); move(9, [30, 330]);
  down(1, chip(0)); up(1);
  assert.equal(placed(), 'We'); assert.equal(traces(), 0);
  up(9); assert.equal(placed(), 'We', '빼앗긴 손가락은 떼도 아무 일 없음');
  end();
});

test('👆 놓는 신호가 안 온 것: 다음 손댐·화면 꺼짐·창 가림·touchcancel이 치운다', () => {
  open();
  down(1, chip(0)); move(1, ANS); held.delete(1); // 놓는 신호 없이 사라짐
  down(2, root, [5, 500]); assert.equal(traces(), 0); assert.equal(placed(), ''); up(2);
  down(1, chip(0)); move(1, ANS); held.delete(1);
  down(1, root, [5, 500]); assert.equal(traces(), 0, '새 손가락이 옛 번호를 다시 써도'); up(1); assert.equal(placed(), '');
  down(1, chip(0)); move(1, ANS); for (const f of win.on.blur) f(); assert.equal(traces(), 0); up(1); assert.equal(placed(), '');
  down(1, chip(0)); move(1, ANS); doc.hidden = true; for (const f of doc.on.visibilitychange) f(); assert.equal(traces(), 0); doc.hidden = false; held.clear();
  down(1, chip(0)); move(1, ANS); fire('touchcancel', [held.get(1)]); held.clear(); assert.equal(traces(), 0); assert.equal(placed(), '');
  // 단추를 누르고 있던 것도 — 사라진 손가락이 나중에 눌린 것으로 살아나지 않는다
  down(3, ids['puzzle-listen']); for (const f of win.on.blur) f(); up(3); assert.equal(plays, 0);
  down(3, ids['puzzle-listen']); fire('touchcancel', [held.get(3)]); up(3); assert.equal(plays, 0);
  tap(1, chip(0)); assert.equal(placed(), 'We');
  end();
});

test('👆 단추: 밀리면 안 눌림 · 꺼진 확인은 안 눌림 · 누르는 동안 켜져도 안 눌림', () => {
  open();
  const L = ids['puzzle-listen'];
  down(1, L, [20, 20]); move(1, [20, 60]); move(1, [20, 20]); up(1); assert.equal(plays, 0, '밀었다 돌아와도');
  down(1, L, [20, 20]); held.set(1, { ...held.get(1), clientX: 60 }); up(1); assert.equal(plays, 0, '움직임 신호 없이 멀리서 뗌');
  down(1, L, [20, 20]); move(1, [26, 26]); up(1); assert.equal(plays, 1, '조금 흔들린 것은 누름');
  const C = ids['puzzle-check']; assert.equal(C.disabled, true);
  down(9, C); for (const i of [0, 1, 2, 3, 4]) tap(1, chip(i)); assert.equal(C.disabled, false);
  up(9); assert.ok(!root.classList.contains('solved'), '꺼져 있을 때부터 얹혀 있던 손바닥은 확인이 아니다');
  tap(1, C); assert.ok(root.classList.contains('solved'));
  end();
});

test('👆 판정하는 순간 다른 손가락이 쥔 조각은 제자리로 — 판정 뒤에 움직이지 않는다', () => {
  open();
  for (const i of [0, 1, 2, 3, 4]) tap(1, chip(i));
  down(9, chip(1)); move(9, [30, 350]); // 아래로 끌어내리는 중
  tap(1, ids['puzzle-check']);
  assert.ok(root.classList.contains('solved')); assert.equal(traces(), 0);
  up(9); tap(1, chip(0));
  assert.equal(placed(), WORDS.join(' '));
  end();
});

test('👆 포켓몬 카드: 그림을 톡 → 위로 · 또 톡 → 아래로 · 밀면 그대로 · 잠긴 뒤엔 안 움직임', () => {
  open(true);
  const pic = () => ids['puzzle-bank'].kids.find((s) => s.dataset.idx === '2').kids[1];
  tap(1, pic()); assert.equal(placed(), 'to');
  tap(1, pic()); assert.equal(placed(), '');
  down(1, pic(), [100, 300]); move(1, [100, 240]); up(1); assert.equal(placed(), '', '카드를 미는 것은 누름이 아니다');
  for (const i of [0, 1, 2, 3, 4]) tap(1, chip(i));
  tap(1, ids['puzzle-check']); tap(1, pic()); assert.equal(placed(), WORDS.join(' '));
  end();
});

test('👆 세 번 틀림 → 계속하기 한 번에 한 번만 닫힌다', () => {
  open();
  for (const i of [4, 3, 2, 1, 0]) tap(1, chip(i));
  for (let k = 0; k < 3; k++) tap(1, ids['puzzle-check']);
  assert.equal(ids['puzzle-continue'].hidden, false); assert.equal(placed(), WORDS.join(' '));
  const e = tap(1, ids['puzzle-continue']);
  assert.equal(closed.length, 1); assert.equal(closed[0].solved, false); assert.equal(e.prevented, 1);
  assert.equal(root.hidden, true);
});

test('👆 누르면서 손끝이 조금 밀려도 누른 것 — 마우스는 8px부터 끌기', () => {
  open();
  const [x, y] = mid(chip(0));
  down(1, chip(0), [x, y]); move(1, [x + 6, y + 6]); move(1, [x + 10, y + 10]); up(1); assert.equal(placed(), 'We');
  const [a, b] = mid(chip(1)); down(1, chip(1), [a, b]); move(1, [a, b + 18]); assert.equal(traces(), 2, '더 밀면 끌기'); up(1); assert.equal(placed(), 'We');
  down(1, chip(1), [a, b]); held.set(1, { ...held.get(1), clientX: ANS[0], clientY: ANS[1] }); up(1); assert.equal(placed(), 'We went', '움직임 신호 없이 멀리서 떼도 끌기');
  down(1, chip(3)); held.set(1, { ...held.get(1), clientX: 500, clientY: 380 }); up(1); assert.equal(placed(), 'We went', '아래 칸 멀리서 뗀 것은 누름이 아니다');
  const [c, d] = mid(chip(2)); mouse('pointerdown', chip(2), [c, d]); mouse('pointermove', chip(2), [c + 5, d + 5]); assert.equal(traces(), 2); mouse('pointerup', chip(2)); assert.equal(placed(), 'We went');
  end();
});

test('👆 얹혀만 있던 손가락은 떼도 아무 일 없음 — 잠깐 함께 누른 것은 둘 다 누름', () => {
  open(true);
  const pic = (i) => ids['puzzle-bank'].kids.find((s) => s.dataset.idx === String(i)).kids[1];
  down(9, chip(4)); down(8, pic(3)); pass(700); tap(1, chip(0)); pass(50); up(9); up(8); assert.equal(placed(), 'We');
  down(9, chip(1)); pass(100); tap(1, chip(2)); pass(50); up(9); assert.equal(placed(), 'We to went', '두 손으로 빨리 누르기');
  down(9, pic(3)); pass(2000); up(9); assert.equal(placed(), 'We to went the', '혼자 길게 누른 것은 누름');
  down(9, pic(0)); pass(700); tap(1, ids['puzzle-listen']); pass(10); up(9); assert.equal(placed(), 'We to went the', '단추를 누른 사이에도');
  end();
});

test('👆 한 낱말을 두 손가락이 만져도 한 번만 옮겨진다', () => {
  open(true);
  const pic = (i) => ids['puzzle-bank'].kids.find((s) => s.dataset.idx === String(i)).kids[1];
  down(1, chip(0)); down(2, pic(0)); up(1); up(2); assert.equal(placed(), 'We');
  down(1, chip(1)); down(2, pic(1)); up(2); up(1); assert.equal(placed(), 'We went');
  down(1, chip(4)); move(1, [250, 380]); tap(2, pic(4)); assert.equal(placed(), 'We went park'); up(1); assert.equal(placed(), 'We went park', '끌고 있던 것을 다른 손가락이 옮김'); assert.equal(traces(), 0); tap(1, chip(4)); assert.equal(placed(), 'We went');
  down(1, pic(2)); down(2, pic(2)); up(1); assert.equal(up(2).prevented, 1); assert.equal(placed(), 'We went to');
  end();
});

test('👆 미끄러지던 카드를 멈추려고 댄 것은 누름이 아니다 — 다른 손가락이 미는 중이면 누름', () => {
  open();
  down(1, ids['puzzle-listen'], undefined, { cancelable: false }); up(1); assert.equal(plays, 0);
  down(9, root, [5, 500]); down(1, ids['puzzle-listen'], undefined, { cancelable: false }); up(1); assert.equal(plays, 1);
  end();
});

test('👆 누르고 있는 사이 퍼즐이 닫히면 뒤따르는 click을 막는다 — 새로 뜬 잡기 창이 눌리지 않게', () => {
  open();
  down(1, root, [300, 300]); P.closePuzzle(); assert.equal(up(1).prevented, 1);
  open(); down(1, root, [300, 300]); assert.equal(up(1).prevented, 0, '열려 있을 땐 그대로');
  down(1, root, [300, 300]); P.closePuzzle(); assert.equal(up(1, { cancelable: false }).prevented, 0);
});

test('🖱️⌨️ 단추와 조각의 click 길(마우스·키보드) · 정답 뒤 다시 듣기는 끝나면 닫히게 이어진다', () => {
  open();
  const click = (el, detail = 1) => { for (const f of el.on.click) f({ target: el, currentTarget: el, detail }); };
  click(ids['puzzle-listen']); assert.equal(plays, 1); assert.equal(onEnd, undefined);
  click(chip(0)); assert.equal(placed(), '', '손가락·마우스의 click은 조각에서 안 센다'); click(chip(0), 0); assert.equal(placed(), 'We', 'Enter');
  for (const i of [1, 2, 3, 4]) click(chip(i), 0);
  click(ids['puzzle-check']); assert.ok(root.classList.contains('solved')); assert.equal(typeof onEnd, 'function');
  onEnd = undefined; click(ids['puzzle-listen']); assert.equal(typeof onEnd, 'function');
  click(chip(0), 0); assert.equal(placed(), WORDS.join(' '), '잠긴 뒤');
  click(ids['puzzle-continue']); assert.equal(closed.length, 1); assert.equal(closed[0].solved, true);
});

test('👆 잠긴 뒤·확인이 꺼진 뒤', () => {
  open();
  for (const i of [0, 1, 2, 3, 4]) tap(1, chip(i));
  const C = ids['puzzle-check']; down(9, C); tap(1, chip(4)); up(9); assert.equal(ids['puzzle-msg'].textContent, '단어를 순서대로 놓아봐요!', '누르는 사이 조각이 빠졌으면 판정하지 않는다');
  tap(1, chip(4)); tap(1, C);
  down(1, chip(0)); move(1, [100, 350]); assert.equal(traces(), 0); up(1); assert.equal(placed(), WORDS.join(' '));
  end();
});

test('👆 닫힌 뒤·막을 수 없는 신호에서도 탈 없음', () => {
  open();
  down(1, chip(0)); move(1, ANS); P.closePuzzle(); assert.equal(traces(), 0); up(1);
  open();
  assert.equal(down(1, chip(0), undefined, { cancelable: false }).prevented, 0); assert.equal(up(1, { cancelable: false }).prevented, 0);
  assert.equal(placed(), 'We');
  down(1, ids['puzzle-listen']); assert.equal(up(1, { cancelable: false }).prevented, 0); assert.equal(plays, 1);
  end();
});

test('🖱️ 마우스: 누르기·끌기 그대로 · 오른쪽 단추 안 됨 · 손가락이 pointer로도 오면 한 번만', () => {
  open();
  mouse('pointerdown', chip(0), undefined, { button: 2 }); mouse('pointerup', chip(0)); assert.equal(placed(), '');
  mouse('pointerdown', chip(0)); mouse('pointerup', chip(0)); assert.equal(placed(), 'We');
  mouse('pointerdown', chip(1)); mouse('pointermove', chip(1), ANS); mouse('pointerup', chip(1), ANS); assert.equal(placed(), 'We went');
  mouse('pointerdown', chip(2), undefined, { pointerType: 'touch' }); down(1, chip(2)); mouse('pointerup', chip(2), undefined, { pointerType: 'touch' }); up(1);
  assert.equal(placed(), 'We went to', '두 신호가 다 와도 한 번');
  // 놓는 신호 없이 남은 마우스 끌기는 다음 누름이 치운다 (v70)
  mouse('pointerdown', chip(3)); mouse('pointermove', chip(3), ANS);
  mouse('pointerdown', chip(4), undefined, { pointerId: 7 }); mouse('pointerup', chip(4), undefined, { pointerId: 7 });
  assert.equal(traces(), 0); assert.equal(placed(), 'We went to park');
  assert.equal(doc.on.pointermove.length, 0, '듣던 것을 다 뗀다');
  end();
});

test('👆 화면 밀기·확대: 카드가 길 때만 밀기 · 이미 확대돼 있으면 줄이기', () => {
  open(); assert.ok(!card.classList.contains('tall') && !root.classList.contains('zoomed'));
  card.scrollHeight = 300; for (const f of win.on.resize) f(); assert.ok(card.classList.contains('tall'));
  card.scrollHeight = 100; tap(1, chip(0)); assert.ok(!card.classList.contains('tall'), '조각이 옮겨지면 다시 잰다');
  win.visualViewport.scale = 2; for (const f of win.visualViewport.on.resize) f(); assert.ok(root.classList.contains('zoomed'));
  win.visualViewport.scale = 1; for (const f of win.visualViewport.on.resize) f(); assert.ok(!root.classList.contains('zoomed'));
  end();
  assert.equal(root.opts.touchstart.passive, false); assert.equal(root.opts.touchend.passive, false);
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rule = (sel) => (css.match(new RegExp(`(?:^|\\n)${sel.replace(/\./g, '\\.')} \\{([^}]*)\\}`)) || [])[1] || '';
  assert.match(rule('.puzzle'), /touch-action: none/); assert.match(rule('.puzzle-card'), /touch-action: none/); assert.match(rule('.puzzle-chip'), /touch-action: none/);
  assert.match(rule('.puzzle-card.tall'), /touch-action: pan-y/); assert.match(rule('.puzzle.zoomed, .puzzle.zoomed .puzzle-card'), /touch-action: auto/);
  assert.ok(css.indexOf('.puzzle-card.tall') < css.indexOf('.puzzle.zoomed'));
});
