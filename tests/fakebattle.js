// 🧪 ⚔️ 트레이너 배틀을 node에서 **실제로** 돌리는 가짜 화면 (⚡ Z 판 zmove · 💎 테라 판 tera 시험이 같이 쓴다 — 테스트 파일이 아니다)
// ★ fakeidb.js 다음, battle.js·xp.js보다 **먼저** import한다 — 이 파일이 document·window·localStorage·fetch를 깐다
// 가짜 화면은 battle.js가 쓰는 만큼만(.a.b 선택자 · 태그 선택자 · textContent · click · style.setProperty) — innerHTML 글은 안 읽는다
//   (소스 글자 시험만으로는 「틀린 턴에 배율」이 되살아나도 모른다 — fridgedrop443 전례)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/** index.html에 있는 id — 가짜 화면도 이 밖의 id엔 null(진짜 document.getElementById처럼) */
const HTML_IDS = new Set([...readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

/** 붙인 적 있는 요소 모두 (곧 지워지는 ⚡ Z 띠·💎 ◆ 조각도 셀 수 있게) */
export const appended = [];
/** #battle-msg에 쓴 글 차례 (곧 덮이는 글도 보게) */
export const msgs = [];
class El {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase(); this.children = []; this.parent = null; this.attrs = {}; this.listeners = {};
    this.hidden = false; this.className = ''; this.id = ''; this.own = '';
    this.disabled = false; this.offsetWidth = 0;
    this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } }; // 🎉 꽃가루(burstConfetti)·💎 --tera가 쓴다
  }
  get classList() {
    const set = () => new Set(this.className.split(/\s+/).filter(Boolean));
    const put = (s) => { this.className = [...s].join(' '); };
    return {
      add: (...cs) => { const s = set(); for (const c of cs) s.add(c); put(s); },
      remove: (...cs) => { const s = set(); for (const c of cs) s.delete(c); put(s); },
      toggle: (c, on) => { const s = set(); if (on === undefined ? !s.has(c) : !!on) s.add(c); else s.delete(c); put(s); },
      contains: (c) => set().has(c),
    };
  }
  get parentElement() { return this.parent; }
  appendChild(c) { if (c.parent) c.parent.children = c.parent.children.filter((x) => x !== c); c.parent = this; this.children.push(c); appended.push(c); return c; }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter((x) => x !== this); this.parent = null; } }
  set textContent(v) { if (this.id === 'battle-msg') msgs.push(String(v)); for (const c of this.children) c.parent = null; this.children = []; this.own = String(v); }
  get textContent() { return this.own + this.children.map((c) => c.textContent).join(''); }
  set innerHTML(v) { this.textContent = ''; this.html = String(v); }
  get innerHTML() { return this.html || ''; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); }
  removeEventListener() {}
  click() { if (this.disabled) return; for (const fn of this.listeners.click || []) fn({ target: this, preventDefault() {}, stopPropagation() {} }); }
  matches(sel) {
    if (sel.startsWith('.')) { const mine = new Set(this.className.split(/\s+/)); return sel.split('.').filter(Boolean).every((c) => mine.has(c)); }
    return this.tagName === sel.toUpperCase();
  }
  querySelectorAll(sel) { const out = []; const walk = (n) => { for (const c of n.children) { if (c.matches(sel)) out.push(c); walk(c); } }; walk(this); return out; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }; }
}
const byId = new Map();
const body = new El('body');
/** document.getElementById — index.html에 있는 id만 처음 부를 때 만든다(없으면 null) · 그림 칸 *-fig엔 img를 넣는다 — setFigure가 img를 찾는다 */
export function getEl(id) {
  if (!HTML_IDS.has(id)) return null;
  if (!byId.has(id)) {
    const e = new El('div');
    e.id = id;
    if (/-fig$/.test(id)) e.appendChild(new El('img'));
    body.appendChild(e);
    byId.set(id, e);
  }
  return byId.get(id);
}
let reduceMotion = false;
/** 「동작 줄이기」 켜기·끄기 */
export function setReduceMotion(on) { reduceMotion = !!on; }
globalThis.document = { body, getElementById: getEl, createElement: (t) => new El(t), addEventListener() {}, removeEventListener() {}, hidden: false, querySelector: (s) => body.querySelector(s) };
globalThis.window = { matchMedia: () => ({ matches: reduceMotion }), addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
globalThis.fetch = async () => new Response(null, { status: 404 }); // 시험에선 그림·기술 그림을 못 받는다 (못 받아도 배틀은 이어진다)

/** 이 파일을 불러올 때의 진짜 setTimeout (배틀 시험 동안 0 ms로 바꿔도 기다림엔 이것을 쓴다) */
export const realST = globalThis.setTimeout;
const realRandom = Math.random;
export const tick = () => new Promise((r) => realST(r, 0));
export async function until(pred, what) {
  for (let i = 0; i < 3000; i++) { if (pred()) return; await tick(); }
  throw new Error(`기다림 끝: ${what}`);
}
/** 배틀 시험 동안 — 기다림(sleep)은 0 ms · 상대 레벨·공격은 늘 가운데(Math.random 0.5) */
export function fastTimers() { globalThis.setTimeout = (fn, ms, ...a) => realST(fn, 0, ...a); Math.random = () => 0.5; }
export function realTimers() { globalThis.setTimeout = realST; Math.random = realRandom; }

/**
 * 진짜 battle.js·xp.js 위에서 배틀을 여는 도우미들
 * @param {{B: object, xp: object}} mods battle.js · xp.js 모듈 (이 파일 뒤에 import한 것)
 */
export function makeBattle({ B, xp }) {
  const $ = getEl;
  let inited = false;
  /**
   * 배틀 하나를 연다 — answers = 문제마다 맞힘(true)/틀림(false)/'cut'(화면이 꺼져 끊긴 턴) 차례 (모자라면 틀림) ·
   * speaks = 영어 따라 말하기 결과 차례(주면 따라 말하기 배틀) · foe = 상대 { id, ko } · mine = 내 포켓몬 칸에 더할 값
   */
  async function fight({ id = 25, ko = '피카츄', lv = 1, canMega = false, canGmax = false, zyg = null, answers = [], speaks = null, practice = false, foe = { id: 16, ko: '구구' }, potions = [], pals = [], losses = 0, slaps = null } = {}) {
    if (!inited) { B.initBattle(); inited = true; }
    // said() = 이 배틀에서 쓴 글만(앞 시험이 남긴 같은 글로 참이 되지 않게 — 내부 리뷰) · made(cls) = 이 배틀에서 붙인 그 class 요소 수
    const from = msgs.length;
    const from2 = appended.length;
    const st = { done: [], quiz: 0, levelUps: 0, said: () => msgs.slice(from), made: (cls) => appended.slice(from2).filter((e) => e.className === cls).length };
    const bag = potions.map((p) => ({ ...p }));
    B.openBattle({
      opponent: { id: foe.id, ko: foe.ko, url: '', ...(foe.rematch ? { rematch: true } : {}) },
      mine: [{ id, ko, url: '', look: null, losses, lv, canMega, canGmax, zyg }, ...pals.map((p) => ({ url: '', look: null, losses: 0, lv: 1, ...p }))],
      potions: () => bag.filter((p) => p.n > 0), usePotion: (pid) => { const p = bag.find((x) => x.id === pid); if (!p || p.n < 1) return false; p.n -= 1; return true; },
      palCount: () => (pals.length ? 1 : 0), usePal: () => true,
      ...(slaps ? { slapCount: () => slaps.n, useSlap: () => { if (slaps.use) return slaps.use(); if (slaps.n < 1 || slaps.stuck) return false; slaps.n -= 1; return true; } } : {}), // ✋ v495 — 가방 { n }
      nextCue: () => ({ en: 'hello' }),
      speak: async () => (speaks && speaks.length ? speaks.shift() : { method: 'speech', passed: false, transcript: 'uh' }),
      ...(speaks ? {} : { quiz: async () => { st.quiz++; const a = answers.length ? answers.shift() : false; return a === 'cut' ? { correct: false, skipped: false, interrupted: true } : { correct: !!a, skipped: false, interrupted: false }; } }),
      sfx: { levelUp: () => { st.levelUps++; } },
      practice, trainer: '🧢',
      onDone: (r) => st.done.push(r),
    });
    $('battle-accept').click();
    const pick = $('battle-pick').children[0];
    st.badges = pick.querySelectorAll('.own').map((e) => e.textContent);
    st.cells = $('battle-pick').children.map((c) => c.querySelectorAll('.own').map((e) => e.textContent)); // 칸마다 (v491)
    pick.click();
    return st;
  }
  const acts = () => $('battle-actions').children;
  const btn = (name) => acts().find((b) => b.querySelector('.nm') && b.querySelector('.nm').textContent === name) || null;
  const zBtn = () => acts().find((b) => b.className.includes('zmove')) || null;
  const teraBtn = () => acts().find((b) => b.className.includes('teramove')) || null;
  const enemyHp = () => Number($('battle-enemy-hpt').textContent);
  const myHp = () => Number($('battle-my-hpt').textContent);
  const palHp = () => Number($('battle-pal-hpt').textContent);
  const ended = () => !$('battle-continue').hidden;
  /** 단추 하나를 누르고 그 턴이 끝날 때까지 (다음 단추가 그려지거나 배틀이 끝남) */
  async function press(b, what) {
    assert.ok(b, `단추 없음: ${what}`);
    b.click();
    await until(() => ended() || !$('battle-actions').hidden, what);
  }
  /** 그 기술로 끝까지 눌러 배틀을 끝내고 「계속」 → 결과 */
  async function finishTo(st, move = '백만볼트') {
    while (!ended()) await press(btn(move), `${move}로 끝까지`);
    $('battle-continue').click();
    return st.done[st.done.length - 1];
  }
  /** 가방 칸을 바로 놓는다 (시험 준비) */
  async function setBag(items) {
    await xp.houseDo((p) => { for (const [k, v] of Object.entries(items)) p.items[k] = v; return { ok: true }; });
  }
  return { $, fight, acts, btn, zBtn, teraBtn, enemyHp, myHp, palHp, ended, press, finishTo, setBag };
}
