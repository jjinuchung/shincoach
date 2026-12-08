// 🌀 쏙쏙 보스 어렵게 (v450 · 2026-12-09 진우 「보스가 너무 약해 다섯 번 누르면 끝 · 한 대도 안 맞는다」 → 아버님 여쭘 셋 모두 「추천대로」)
//  ① 체력 두 배(🌿·🌊 20 · 🌋 24) · 싸우는 시간 30초 · 이기면 ⭐20  ② 1초마다 · 빠르기 28 · 못 빨아들이는 것 둘째마다 ·
//  체력 반 아래 「💢 화났다!」 — 0.8초마다 · 🎾 통통 튀는 공(가만히 있으면 머리 위로 · 코앞에서 폴짝하면 부딪힘)
//  ③ 보스 싸움에서만 ❤️3 — 다 잃으면 로켓단이 도망(🏅 없음 · 끝까지 한 판) · 맞은 뒤 1초 깜빡이는 동안은 안 다침
// node --test tests/ssok450.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ssokStart, ssokStage, ssokTick, ssokLeft, ssokLeftUp, ssokRight, ssokRightUp, ssokShift, ssokEndText, runSsok, ssokHopY,
  BOSS, ANGRY, GRACE_MS, STUMBLE_MS, SSOK_SEC, SSOK_KINDS, GRAVITY,
} from '../js/gamessok.js';
import { GROUND, ME } from '../js/gameadv.js';
import { GAMES } from '../js/minigame.js';

const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
function play(s, ms, policy = null) {
  const evs = [];
  const end = s.last + ms;
  while (!s.done && s.last < end) {
    const t = s.last + 16;
    if (policy) policy(s, t);
    evs.push(ssokTick(s, t));
  }
  return evs;
}
const all = (evs, k) => evs.flatMap((e) => (Array.isArray(e[k]) ? e[k] : e[k] ? [e[k]] : []));
/** 싸움터 바로 앞에 세운다 — 길의 것은 치운다 · freed = 구한 친구 */
const toArena = (seed, world = 'grass', freed = []) => {
  const s = ssokStart(0, seeded(seed), ['row'], world);
  s.mechas = []; s.drones = []; s.volts = []; s.fruits = []; s.blocks = []; s.cages = []; s.flames = [];
  s.freed = [...freed];
  s.x = s.stage.arenaX + ME.screen - 2;
  play(s, 300);
  assert.ok(s.boss);
  return s;
};
/** 다음 굴림을 정한다 — seq 차례 · 화남 · 지금 바로 */
const throwNext = (s, seq, angry = false) => { s.boss.seq = seq; s.boss.odd = 0; s.boss.angry = angry; s.boss.nextAt = s.last; };
/** ⭐ 별 한 방을 보스 코앞에 */
let nn = 5000;
const starAtBoss = (s) => { const b = s.boss; s.shots.push({ n: ++nn, kind: 'star', x: b.x - 6, y: GROUND + 3, w: 5, h: 5, vx: 60, from: b.x - 6 }); };
/** ⭐ 별만 — 꾹 빨아들이다 물면 떼고 톡 뱉기 */
const starHand = (x, t) => {
  if (x.mouth) { if (x.sucking) ssokRightUp(x, t); else ssokRight(x, t); return; }
  if (!x.sucking) ssokRight(x, t);
};

// ───────────────────── 수치 ─────────────────────
test('🔢 v450 수치: 체력 20(🌋 24) · 30초 · ⭐20 · 1초마다 · 빠르기 28 · 둘째마다 · ❤️3 · 💢 반 아래 0.8초 · 🎾 꼭대기 16칸 남짓 · 깜빡임 1초 · 한 판 70초', () => {
  assert.deepEqual([BOSS.hp, BOSS.ms, BOSS.win, BOSS.every, BOSS.roll, BOSS.ballEvery, BOSS.hearts], [20, 30000, 20, 1000, 28, 2, 3]);
  assert.deepEqual([BOSS.star, BOSS.move, BOSS.bonusMs, BOSS.first], [2, 1, 5000, 1200], '한 방 힘·덤·첫 굴림은 그대로');
  assert.deepEqual(ANGRY, { at: 0.5, every: 800, hopV: 98 });
  const apex = ANGRY.hopV ** 2 / (2 * 300);
  assert.ok(apex > ME.h + 4 && apex < 20, `🎾 꼭대기 ${apex.toFixed(1)}칸 — 내 키(${ME.h})보다 높게`);
  assert.deepEqual(SSOK_KINDS.hop, { w: 6, h: 6, pts: 0 });
  assert.deepEqual([ssokStage(seeded(1), null, 'grass').boss.hp, ssokStage(seeded(1), null, 'sea').boss.hp, ssokStage(seeded(1), null, 'fire').boss.hp], [20, 20, 24]);
  assert.equal(GRACE_MS, 1000);
  assert.equal(SSOK_SEC, 70);
  assert.equal(GAMES.find((g) => g.id === 'ssok').sec, 70);
});

// ───────────────────── 💢 화남 ─────────────────────
test('💢 화났다 (v450): 체력이 반(10) 이하로 깎이면 한 번만 · 그 뒤 0.8초마다 · 못 빨아들이는 차례는 🎾 튀는 공과 큰 것을 번갈아 · 마지막 한 방이면 안 화냄', () => {
  const s = toArena(3);
  s.boss.nextAt = 1e12;
  s.boss.hearts = 99; // 시험만 — 굴러온 것에 맞아도 끝나지 않게
  s.boss.hp = 12;
  starAtBoss(s);
  let evs = play(s, 100);
  assert.deepEqual([s.boss.hp, s.boss.angry, all(evs, 'angry').length], [10, true, 1], '10 = 반 → 화남');
  starAtBoss(s);
  evs = play(s, 100);
  assert.deepEqual([s.boss.hp, all(evs, 'angry').length], [8, 0], '두 번 화내지 않는다');
  throwNext(s, 0, true);
  const t0 = s.last;
  evs = play(s, 800 * 6 - 100);
  const thrown = all(evs, 'thrown');
  assert.deepEqual(thrown.map((r) => r.kind), ['bolt', 'hop', 'bolt', 'ball', 'bolt', 'hop'], '🎾 · 큰 것 번갈아');
  assert.equal(s.boss.nextAt - t0, 800 * 6, '0.8초마다');
  // 화나기 전엔 1초마다 볼트·큰 것
  const c = toArena(4);
  c.boss.hearts = 99;
  throwNext(c, 0, false);
  const c0 = c.last;
  evs = play(c, 1000 * 4 - 100);
  assert.deepEqual(all(evs, 'thrown').map((r) => r.kind), ['bolt', 'ball', 'bolt', 'ball']);
  assert.equal(c.boss.nextAt - c0, 4000);
  // 마지막 한 방 — 이기면서 화내지 않는다
  const w = toArena(5);
  w.boss.nextAt = 1e12;
  w.boss.hp = 2;
  starAtBoss(w);
  evs = play(w, 100);
  assert.ok(w.win && !w.boss.angry && all(evs, 'angry').length === 0);
  // 🤝 친구 몸통박치기로 반이 돼도 화낸다
  const f = toArena(6, 'grass', [0]);
  f.boss.nextAt = 1e12;
  f.boss.hp = 11;
  evs = play(f, 3000);
  assert.ok(f.boss.angry && all(evs, 'friendHit').length === 1 && all(evs, 'angry').length === 1);
});

// ───────────────────── 🎾 튀는 공 ─────────────────────
test('🎾 통통 튀는 공 (v450): 가만히 있으면 머리 위로 지나간다 · 코앞(3칸)에서 폴짝하면 부딪힌다 · 나오자마자 일찍 폴짝해도 피한다 · 못 빨아들인다 · 🪨 돌은 튕겨 낸다', () => {
  const run = (jump) => {
    const s = toArena(7);
    s.boss.hearts = 99;
    throwNext(s, 1, true);
    play(s, 20);
    s.boss.nextAt = 1e12;
    const hop = s.rollers.find((r) => r.kind === 'hop');
    assert.ok(hop && hop.age >= 0);
    let maxY = 0;
    let overMe = Infinity;
    const evs = play(s, 3000, (x, t) => {
      if (x.rollers.includes(hop)) {
        maxY = Math.max(maxY, hop.y);
        if (hop.x + 1 < x.x + ME.w - 2 && hop.x + hop.w - 1 > x.x + 2) overMe = Math.min(overMe, hop.y); // 부딪히는 몸(양옆을 조금 봐줌)끼리 겹칠 때
        const d = hop.x - (x.x + ME.w);
        if (jump === 'late' && x.onGround && d < 3 && d > 0) { ssokLeft(x, t); ssokLeftUp(x, t); }
        if (jump === 'early' && x.onGround && t - s.boss.t0 < 1e9 && !x._j) { x._j = true; ssokLeft(x, t); ssokLeftUp(x, t); }
      }
      if (!x.sucking) ssokRight(x, t); // 꾹 빨아들여도 🎾는 안 끌려온다
    });
    return { s, evs, maxY, overMe, hop };
  };
  const stay = run(null);
  assert.equal(all(stay.evs, 'hurt').length, 0, '가만히 → 안 맞음');
  assert.ok(stay.maxY > GROUND + 14 && stay.maxY < GROUND + 18, `꼭대기 ${stay.maxY}`);
  assert.ok(stay.overMe >= GROUND + ME.h - 1, `내 위를 지날 때 높이 ${stay.overMe}`);
  assert.ok(!stay.hop.pull && all(stay.evs, 'pulling').every((o) => o.kind !== 'hop'), '못 빨아들인다');
  const late = run('late');
  assert.deepEqual(all(late.evs, 'hurt').map((h) => h.kind), ['hop'], '코앞에서 폴짝 → 부딪힘');
  const early = run('early');
  assert.equal(all(early.evs, 'hurt').length, 0, '일찍 폴짝 → 피함');
  // 🪨 돌이면 닿아도 튕겨 낸다(다른 굴린 것과 같다)
  const s = toArena(8);
  s.boss.hearts = 99;
  throwNext(s, 1, true);
  play(s, 20);
  s.boss.nextAt = 1e12;
  const hop = s.rollers.find((r) => r.kind === 'hop');
  hop.x = s.x + ME.w - 4;
  hop.y = GROUND;
  hop.vy = 0;
  s.stoneUntil = s.last + 1000;
  const evs = play(s, 50);
  assert.ok(!s.rollers.includes(hop) && all(evs, 'hurt').length === 0, '🪨 돌이 튕겨 냄');
});

// ───────────────────── ❤️ ─────────────────────
test('❤️ 보스 싸움 목숨 (v450): 맞으면 하나씩 · 맞은 뒤 꽈당 1초 + 깜빡임 1초 동안은 지나간다 · 셋 다 잃으면 「도망」(knocked) · 시간이 남아도 · 끝 글 「세 번 맞았다」', () => {
  const s = toArena(9);
  assert.equal(s.boss.hearts, 3);
  s.boss.nextAt = 1e12;
  const k = SSOK_KINDS.ball;
  const ballAt = (dx) => { const r = { n: ++nn, kind: 'ball', x: s.x + ME.w + dx, y: GROUND, w: k.w, h: k.h, vx: -BOSS.roll, pull: false }; s.rollers.push(r); return r; };
  ballAt(-4); // 이미 닿는 자리
  let evs = play(s, 100);
  assert.deepEqual([all(evs, 'heart').length, s.boss.hearts, s.bumps], [1, 2, 1]);
  const hitAt = s.stumbleUntil - STUMBLE_MS;
  assert.equal(s.graceUntil, s.stumbleUntil + GRACE_MS);
  // 깜빡이는 동안(꽈당 끝 ~ +1초) 굴러온 것은 지나간다
  play(s, STUMBLE_MS + 200 - (s.last - hitAt));
  assert.ok(s.last >= s.stumbleUntil && s.last < s.graceUntil);
  const passing = ballAt(1);
  evs = play(s, 300);
  assert.deepEqual([all(evs, 'hurt').length, s.boss.hearts], [0, 2], '깜빡이는 동안 안 다침');
  assert.ok(s.rollers.includes(passing) || all(evs, 'rolledOff').includes(passing), '지나가기만');
  // 깜빡임이 끝나면 다시 맞는다 · 셋째에 도망
  play(s, s.graceUntil - s.last + 16);
  s.rollers = [];
  ballAt(-4);
  evs = play(s, 100);
  assert.equal(s.boss.hearts, 1);
  play(s, STUMBLE_MS + GRACE_MS + 16);
  ballAt(-4);
  evs = play(s, 100);
  assert.deepEqual([s.boss.hearts, s.done, s.fled, s.knocked, s.win], [0, true, true, true, false]);
  assert.deepEqual([all(evs, 'knocked').length, all(evs, 'fled').length], [1, 1]);
  assert.ok(s.doneAt < s.boss.until, '시간이 남아도 끝');
  assert.equal(ssokEndText(s), '💫 세 번 맞았다… 로켓단이 도망갔다! 다음엔 꼭!');
  assert.equal(ssokEndText({ ...s, knocked: false }), '🚀 로켓단이 도망갔다! 다음엔 꼭!', '시간이 다 된 도망은 그대로');
});

test('🎾 화면 박자와 상관없이 (Codex 270차 P2): 높이는 나이로 셈(한 번 튀는 동안 = 2·hopV/GRAVITY) · 16ms·60·120·144·30Hz·들쭉날쭉 모두 가만히 선 내 머리 위 2칸 넘게 위로 지나간다', () => {
  const T = (2 * ANGRY.hopV) / GRAVITY;
  assert.equal(ssokHopY(0), 0);
  assert.ok(Math.abs(ssokHopY(T / 2) - ANGRY.hopV ** 2 / (2 * GRAVITY)) < 1e-9, '꼭대기');
  assert.ok(Math.abs(ssokHopY(T * 3 + 0.1) - ssokHopY(0.1)) < 1e-9, '되풀이');
  for (const [name, step] of [['16ms', 16], ['60Hz', 1000 / 60], ['120Hz', 1000 / 120], ['144Hz', 1000 / 144], ['30Hz', 1000 / 30], ['들쭉날쭉', null]]) {
    for (let seed = 1; seed <= 4; seed++) {
      const s = toArena(seed);
      s.boss.hearts = 99;
      throwNext(s, 1, true);
      let t = s.last;
      let r = seed * 99991;
      let hop = null;
      let low = Infinity;
      const b0 = s.bumps;
      while (t < s.boss.t0 + 1e9 && (!hop || s.rollers.includes(hop))) {
        t += step || 4 + ((r = (r * 16807) % 2147483647) / 2147483647) * 30;
        ssokTick(s, t);
        if (!hop) { hop = s.rollers.find((x) => x.kind === 'hop') || null; if (hop) s.boss.nextAt = 1e12; }
        if (hop && hop.x + 1 < s.x + ME.w - 2 && hop.x + hop.w - 1 > s.x + 2) low = Math.min(low, hop.y - GROUND);
      }
      assert.equal(s.bumps - b0, 0, `${name} ${seed}: 안 맞음`);
      assert.ok(low > ME.h - 1 + 2 && low < Infinity, `${name} ${seed}: 내 위를 지날 때 가장 낮은 높이 ${low.toFixed(2)}`);
    }
  }
});

test('❤️ 땅이 ❤️ 수를 바꾸면 (Codex 270차 P3): 처음 수(heartsMax)대로 셈·끝 글 「네 번 맞았다」 · 동작 줄이기면 ❤️ 흔들림도 멈춤', () => {
  const s = ssokStart(0, seeded(12), ['row']);
  s.stage.boss = { ...s.stage.boss, hearts: 4 };
  s.mechas = []; s.drones = []; s.volts = []; s.fruits = []; s.blocks = []; s.cages = [];
  s.x = s.stage.arenaX + ME.screen - 2;
  play(s, 300);
  assert.deepEqual([s.boss.hearts, s.boss.heartsMax], [4, 4]);
  s.boss.nextAt = 1e12;
  const k = SSOK_KINDS.ball;
  for (let i = 0; i < 4; i++) {
    s.rollers.push({ n: ++nn, kind: 'ball', x: s.x + ME.w - 4, y: GROUND, w: k.w, h: k.h, vx: -BOSS.roll, pull: false });
    play(s, 100);
    if (!s.done) play(s, STUMBLE_MS + GRACE_MS + 16);
  }
  assert.ok(s.knocked && s.boss.heartsMax === 4);
  assert.equal(ssokEndText(s), '💫 네 번 맞았다… 로켓단이 도망갔다! 다음엔 꼭!');
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  const reduce = css.slice(css.indexOf('.gs-me-ball svg, .gs-pal > *'));
  assert.match(reduce.slice(0, reduce.indexOf('}')), /\.gs-hearts\.is-lost/, '동작 줄이기 목록에 ❤️ 흔들림');
});

test('❤️ 길에서는 꽈당만 (v450): 보스 전엔 ❤️가 없고 맞아도 셈하지 않는다 · 멈췄다 오면 깜빡임도 밀린다', () => {
  const s = ssokStart(0, seeded(10), ['row']);
  s.mechas = []; s.drones = []; s.fruits = []; s.blocks = []; s.cages = [];
  const k = SSOK_KINDS.volt;
  s.volts = [{ n: ++nn, x: s.x + ME.w - 4, y: GROUND, w: k.w, h: k.h }];
  const evs = play(s, 200);
  assert.equal(all(evs, 'hurt').length, 1);
  assert.deepEqual([all(evs, 'heart').length, s.graceUntil, s.boss], [0, 0, null]);
  const b = toArena(11);
  b.graceUntil = b.last + 500;
  const g = b.graceUntil;
  ssokShift(b, 4000);
  assert.equal(b.graceUntil, g + 4000);
});

// ───────────────────── 가짜 손으로 끝까지 ─────────────────────
/** 익힌 아이 — 큰 공만 1칸 앞에서 폴짝 · 🎾는 가만히 */
const kidHand = (x, t) => {
  if (x.onGround && x.rollers.some((r) => !r.pull && r.kind === 'ball' && r.x - (x.x + ME.w) < 1 && r.x + r.w > x.x + ME.w - 1)) { ssokLeft(x, t); ssokLeftUp(x, t); }
  starHand(x, t);
};
/** 예전처럼 — 못 빨아들이는 것이면 🎾도 3칸 앞에서 폴짝 */
const oldHand = (x, t) => {
  if (x.onGround && x.rollers.some((r) => !r.pull && r.kind !== 'bolt' && r.x > x.x && r.x - (x.x + ME.w) < 3)) { ssokLeft(x, t); ssokLeftUp(x, t); }
  starHand(x, t);
};
test('🧪 끝까지 (v450): 익힌 손(큰 공만 폴짝 · 🎾 가만히)은 세 땅 × 씨앗 12 모두 한 대도 안 맞고 이김(🌿·🌊 15~22초 · 🌋 18~26초) · 예전 손(🎾에도 폴짝)은 ❤️를 다 잃는다', () => {
  for (const world of ['grass', 'sea', 'fire']) {
    for (let seed = 1; seed <= 12; seed++) {
      const s = toArena(seed, world, [0, 1, 2]);
      const s0 = s.score;
      const evs = play(s, BOSS.ms + 2000, kidHand);
      const sec = (s.doneAt - s.boss.t0) / 1000;
      const [lo, hi] = world === 'fire' ? [18, 26] : [15, 22];
      assert.ok(s.win && s.bumps === 0 && sec > lo && sec < hi, `${world} ${seed}: 이김 ${s.win} · 꽈당 ${s.bumps} · ${sec}초`);
      assert.ok(s.boss.angry && all(evs, 'thrown').some((r) => r.kind === 'hop'), `${world} ${seed}: 화난 뒤 🎾`);
      assert.equal(s.score - s0, s.bossPts, '점수 증가 = 보스 몫');
    }
  }
  for (let seed = 1; seed <= 8; seed++) {
    const s = toArena(seed, 'grass', [0, 1, 2]);
    play(s, BOSS.ms + 2000, oldHand);
    assert.ok(s.knocked && !s.win, `${seed}: 예전 손은 도망 · 남은 체력 ${s.boss.hp}`);
  }
});

// ───────────────────── 화면 (가짜 DOM · 가짜 시계 — ssokfire 본뜸) ─────────────────────
class FakeEl {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.className = ''; this.children = []; this.listeners = {}; this.style = {}; this.attrs = {}; this.dataset = {}; this.textContent = ''; this.html = ''; }
  get classList() {
    const list = () => this.className.split(/\s+/).filter(Boolean);
    const set = (a) => { this.className = a.join(' '); };
    return {
      add: (...c) => set([...new Set([...list(), ...c])]),
      remove: (...c) => set(list().filter((x) => !c.includes(x))),
      toggle: (c, on) => { const want = on === undefined ? !list().includes(c) : !!on; set(want ? [...new Set([...list(), c])] : list().filter((x) => x !== c)); return want; },
      contains: (c) => list().includes(c),
    };
  }
  set innerHTML(v) { this.html = String(v); this.children = []; }
  get innerHTML() { return this.html; }
  get offsetWidth() { return 100; }
  appendChild(c) { this.children.push(c); c.parent = this; return c; }
  append(...cs) { for (const c of cs) this.appendChild(c); }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, f) { (this.listeners[type] ||= []).push(f); }
  fire(type, extra = {}) { for (const f of this.listeners[type] || []) f({ preventDefault() {}, ...extra }); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 64 }; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((x) => x !== this); }
}
const find = (e, cls, out = []) => { for (const c of e.children) { if (c.className.split(/\s+/).includes(cls)) out.push(c); find(c, cls, out); } return out; };
function screen(t, o = {}) {
  const doc = { hidden: false, listeners: {}, createElement: (tag) => new FakeEl(tag),
    addEventListener(type, f) { (this.listeners[type] ||= []).push(f); },
    removeEventListener(type, f) { this.listeners[type] = (this.listeners[type] || []).filter((x) => x !== f); },
    fire(type, e) { for (const f of [...(this.listeners[type] || [])]) f(e); } };
  let clock = 1000;
  const realPerf = globalThis.performance;
  Object.defineProperty(globalThis, 'performance', { value: { now: () => clock }, configurable: true, writable: true });
  globalThis.document = doc;
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  t.after(() => { Object.defineProperty(globalThis, 'performance', { value: realPerf, configurable: true, writable: true }); delete globalThis.document; });
  const stage = new FakeEl('div');
  const h = runSsok(stage, { rng: seeded(21), hero: { html: '<img class="gd-pal-img">' }, ...o });
  const st = { over: null };
  h.done.then((r) => { st.over = r; });
  const adv = (ms) => { for (let k = 0; k < ms; k += 50) { clock += 50; t.mock.timers.tick(50); } };
  const flush = () => new Promise((r) => setImmediate(r));
  const root = stage.children[0];
  const field = root.children[1];
  const said = () => root.children[3].children.map((e) => e.textContent);
  return { stage, root, field, h, adv, flush, st, said };
}

test('🖥️ ❤️·💢·🎾 화면 (v450): 보스가 나오면 ❤️❤️❤️ · 맞으면 ❤️❤️🤍 흔들림 · 깜빡임 · 「💢 화났다!」 빨간 보스 · 🎾는 찌리리공 그림 · 셋 다 잃으면 「세 번 맞았다」 끝 글 · 끝까지 한 판(🏅 없음)', async (t) => {
  const w = screen(t, { world: 'grass' });
  const top = w.root.children[0];
  const hearts = top.children[5];
  assert.ok(hearts.className === 'gs-hearts' && hearts.hidden, '길에서는 숨김');
  w.adv(900);
  const s = w.h.state();
  s.mechas = []; s.drones = []; s.volts = []; s.fruits = []; s.blocks = []; s.cages = []; s.mballs = [];
  s.x = s.stage.arenaX + ME.screen - 2;
  w.adv(300);
  assert.ok(s.boss);
  assert.deepEqual([hearts.hidden, hearts.textContent], [false, '❤️❤️❤️']);
  const wld = w.field.children[2];
  const me = find(wld, 'gs-me')[0];
  const bossEl = find(wld, 'gs-boss')[0];
  // 큰 것(찌리리공)에 맞기
  s.boss.nextAt = s.last;
  s.boss.seq = 1;
  w.adv(50);
  s.boss.nextAt = 1e12;
  for (let k = 0; k < 60 && !s.bumps; k++) w.adv(50);
  assert.equal(s.bumps, 1);
  assert.deepEqual([hearts.textContent, hearts.classList.contains('is-lost')], ['❤️❤️🤍', true]);
  assert.ok(w.said().includes('찌릿! 꽈당!'));
  w.adv(1100);
  assert.ok(s.last >= s.stumbleUntil && s.last < s.graceUntil && me.classList.contains('is-grace'), '꽈당 뒤 깜빡임');
  w.adv(1000);
  assert.ok(!me.classList.contains('is-grace'));
  // 💢 화났다
  s.boss.hp = 11;
  const b = s.boss;
  s.shots.push({ n: 99001, kind: 'star', x: b.x - 6, y: GROUND + 3, w: 5, h: 5, vx: 60, from: b.x - 6 });
  w.adv(100);
  assert.ok(b.angry && bossEl.classList.contains('is-angry'));
  assert.ok(w.said().includes('💢 화났다!'));
  // 🎾 — 큰 것과 같은 그림(풀밭은 찌리리공)
  s.boss.nextAt = s.last;
  s.boss.seq = 1;
  s.boss.odd = 0;
  w.adv(50);
  s.boss.nextAt = 1e12;
  const hop = find(wld, 'gs-roller').find((e) => e.classList.contains('is-hop'));
  assert.ok(hop && (hop.innerHTML.length > 0 || hop.children.length > 0), '🎾 그림');
  // 셋 다 잃기
  s.boss.hearts = 1;
  s.rollers = [];
  const k = SSOK_KINDS.ball;
  s.rollers.push({ n: 99002, kind: 'ball', x: s.x + ME.w - 4, y: GROUND, w: k.w, h: k.h, vx: -BOSS.roll, pull: false });
  w.adv(100);
  assert.ok(s.knocked && s.done);
  assert.equal(hearts.textContent, '🤍🤍🤍');
  assert.ok(bossEl.classList.contains('is-flee'));
  w.adv(1200);
  assert.match(w.root.children[4].textContent, /^💫 세 번 맞았다… 로켓단이 도망갔다! 다음엔 꼭!/);
  w.adv(2500);
  await w.flush();
  assert.deepEqual([w.st.over.quit, w.st.over.win, w.st.over.land], [false, false, { id: 'grass', v: 1 }], '끝까지 한 판 — 다음 땅은 열린다 · 🏅 없음');
});

test('🖥️ ❤️ 넷인 땅 (Codex 270차 P3): 처음 ❤️❤️❤️❤️ · 맞으면 ❤️❤️❤️🤍 (표시는 이 보스의 처음 수로)', async (t) => {
  const w = screen(t, { world: 'sea' });
  const hearts = w.root.children[0].children[5];
  w.adv(900);
  const s = w.h.state();
  s.stage.boss = { ...s.stage.boss, hearts: 4 };
  s.mechas = []; s.drones = []; s.volts = []; s.fruits = []; s.blocks = []; s.cages = []; s.mballs = [];
  s.x = s.stage.arenaX + ME.screen - 2;
  w.adv(300);
  assert.equal(hearts.textContent, '❤️❤️❤️❤️');
  s.boss.nextAt = 1e12;
  const k = SSOK_KINDS.ball;
  s.rollers.push({ n: 99003, kind: 'ball', x: s.x + ME.w - 4, y: GROUND, w: k.w, h: k.h, vx: -BOSS.roll, pull: false });
  w.adv(100);
  assert.equal(hearts.textContent, '❤️❤️❤️🤍');
});
