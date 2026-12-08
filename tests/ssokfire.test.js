// 🌀 쏙쏙 셋째 땅 🌋 화산 (🌋 판 · 2026-11-29 아버님 「쏙쏙 다음 땅 기본안 만들어」 → 기본안·대조 점검 → 「추천대로」) — node --test tests/ssokfire.test.js
//  💧 물(넷째 능력 · 둘째 조각 메카에서만 · 줄 선 것을 뚫는 물줄기) · 🔥 불기둥(1.5초 켜짐 · 2.5초 꺼짐 · 켜진 때 닿으면 꽈당 + 그 기둥 꺼짐 · 💧로 끄면 ✨) ·
//  용암 구덩이(엔진 그대로 · 글만 「앗 뜨거!」) · ⛏️ 로켓단 드릴 탱크(🔥 불꽃 · 체력 12 → v450 24 · 💧·🪨 굉장) — 🌿 풀밭·🌊 바다는 한 칸도 안 바뀐다(고치기 전 코드로 뽑은 해시 · v450부터 보스 전까지만)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import {
  ssokStart, ssokStage, ssokTick, ssokLeft, ssokLeftUp, ssokRight, ssokRightUp, ssokDrop, ssokShift, runSsok, ssokFlameLit, ssokFlameLook,
  CHUNKS, CHUNK_N, BOSS, SSOK_KINDS, FORCED, MAX_MS, START_LEN, chunkLevel, ABILITIES, ART, FLAME, FLAME_WARN_MS, WATER_V, WATER_RANGE, MOVE_CD_MS,
} from '../js/gamessok.js';
import { GROUND, ME } from '../js/gameadv.js';
import { SSOK_WORLDS, SSOK_AB_TYPE, ssokWorld, ssokProgress, ssokFresh, ssokPickLand, ssokEndLine, ssokDayDelta, ssokDayLine } from '../js/ssokworld.js';
import { mult } from '../js/journey.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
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
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const med = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const overlap = (a0, a1, b0, b1) => a0 < b1 && a1 > b0;
/** 빈 길 — 시험이 물건을 손으로 놓는다 */
const lane = (ids = ['row'], world = 'fire', seed = 5) => {
  const s = ssokStart(0, seeded(seed), ids, world);
  s.mechas = []; s.drones = []; s.volts = []; s.fruits = []; s.blocks = []; s.cages = []; s.mballs = [];
  return s;
};
let nn = 5000;
const mechaAt = (x, y = GROUND, extra = {}) => ({ n: ++nn, x, y, w: 8, h: 8, a: x, b: x, ab: null, vx: 0, pull: false, ...extra });
/** 💧 한 방 — 누르고 바로 뗀다 */
const squirt = (s) => { const r = ssokRight(s, s.last); ssokRightUp(s, s.last); return r; };
/** 박자 안 자리를 맞춘 위상 — 지금(s.last)에 박자 자리 p(ms)가 되게 */
const phaseFor = (s, p) => (((p - (s.last - s.t0)) % 4000) + 4000) % 4000;

// ───────────────────── 🌿·🌊는 그대로 ─────────────────────
const OLD = ['len', 'arenaX', 'pits', 'ground', 'solids', 'blocks', 'fruits', 'mechas', 'drones', 'volts', 'cages', 'mballs', 'chunks', 'seq'];
const pick = (st) => Object.fromEntries(OLD.map((k) => [k, st[k]]));
/** 누르는 손 — 오른쪽 0.9초마다 0.4초 꾹(빨아들이기·뱉기·기술) · 왼쪽 1.3초마다 0.3초(폴짝·둥실) */
function pressPlay(st, untilBoss = false) {
  let r = false;
  let l = false;
  while (!st.done && st.last < MAX_MS && !(untilBoss && st.boss)) {
    const t = st.last + 16;
    ssokTick(st, t);
    if (untilBoss && st.boss) break; // v450 — 보스가 나온 때까지(길)만
    const k = t - st.t0;
    const rw = k % 900 < 400;
    if (rw && !r) { ssokRight(st, t); r = true; } else if (!rw && r) { ssokRightUp(st); r = false; }
    const lw = k % 1300 < 300;
    if (lw && !l) { ssokLeft(st, t); l = true; } else if (!lw && l) { ssokLeftUp(st); l = false; }
  }
  return untilBoss
    ? [st.last, st.score, st.rescues, st.helps, st.bumps, st.hits, st.moves, st.spits, st.abilities, st.freed.length]
    : [st.doneAt, st.score, st.rescues, st.helps, st.bumps, st.hits, st.moves, st.spits, st.abilities, st.win, st.bossDmg];
}
test('🌊🌿 그대로 (🌋 판): 🌊 길 400·안 누르는 120판 · 🌿·🌊 누르는 손 120판(쏘기·맞히기·기술을 거침)의 보스 전까지가 고치기 전 코드로 뽑은 해시와 같다(보스는 v450 새 값)', () => {
  const path = [];
  for (let s = 1; s <= 400; s++) path.push(pick(ssokStage(seeded(s), null, 'sea')));
  assert.equal(sha(path), 'a359b266f44c9bab1c5e6828d8b735dcf88206a5', '🌊 길 해시');
  // v450 보스 어렵게 — 보스가 나오기 전까지는 v449 코드로 뽑은 값(pre) 그대로 · 판 끝까지(full)는 v450 코드로 뽑은 값
  //   (v449 판 끝 해시 b29b03de… · 8f9074a9… · 126d2990…를 같은 꼴로 옛 코드에서 다시 뽑아 맞는지 확인한 뒤 나눔)
  const idlePre = [];
  const idle = [];
  for (let s = 1; s <= 120; s++) {
    const st = ssokStart(0, seeded(s), null, 'sea');
    while (!st.done && !st.boss && st.last < MAX_MS) ssokTick(st, st.last + 16);
    idlePre.push([s, st.last, st.score, st.rescues, st.helps]);
    while (!st.done && st.last < MAX_MS) ssokTick(st, st.last + 16);
    idle.push([s, st.doneAt, st.score, st.rescues, st.helps]);
  }
  assert.equal(sha(idlePre), 'ec34e1180752a8e5870ace193ce5e5aff1b95820', '🌊 안 누르는 판 — 보스 전까지 해시(v449)');
  assert.equal(sha(idle), 'bb3d959c6964faf63c6ccb5f85ef99491cce9f9d', '🌊 안 누르는 판 해시(v450)');
  for (const [w, wantPre, want] of [['grass', 'd704585c3667c3ad0042946c4d53c182ed8df98d', 'f1c330e01a5a43efa2aa02e9f869cf9fea7accf9'], ['sea', '78da31525aebc591ee69562430a69a3a48ff9022', '5f3116efc57584aee08b4c51d2659adbd394fff5']]) {
    const pre = [];
    for (let s = 1; s <= 120; s++) pre.push([s, ...pressPlay(ssokStart(0, seeded(s), null, w), true)]);
    assert.equal(sha(pre), wantPre, `${w} 누르는 손 — 보스 전까지 해시(v449)`);
    assert.ok(pre.reduce((a, r) => a + r[7], 0) > 2000, `${w}: 보스 전에 기술을 충분히 썼다(쏘기·맞히기를 거침)`);
    const out = [];
    for (let s = 1; s <= 120; s++) out.push([s, ...pressPlay(ssokStart(0, seeded(s), null, w))]);
    assert.equal(sha(out), want, `${w} 누르는 손 해시(v450)`);
    assert.ok(out.reduce((a, r) => a + r[7], 0) > 3000, `${w}: 기술을 충분히 썼다(쏘기·맞히기를 거침)`);
  }
});

test('🎲 💧는 무작위 능력이 아님 (🌋 판): 세 땅 × 400길의 능력 메카 — 🌿·🌊는 🔥⚡🪨만 · 🌋는 둘째 조각(hose)의 💧 하나 + 🔥⚡🪨 · 🌋 조각은 🌿·🌊 길에 없음 · 🌿·🌊 땅 줄엔 새 칸 없음', () => {
  const fireIds = ['hose', 'vent', 'lavavent', 'vent3'];
  for (const w of ['grass', 'sea', 'fire']) {
    for (let s = 1; s <= 400; s++) {
      const st = ssokStage(seeded(s), null, w);
      const abs = st.mechas.filter((m) => m.ab).map((m) => m.ab);
      if (w === 'fire') {
        assert.equal(abs.filter((a) => a === 'water').length, 1, `${s}: 💧 메카는 하나`);
        const water = st.mechas.find((m) => m.ab === 'water');
        let x = START_LEN;
        for (let i = 0; i < 1; i++) x += CHUNKS.find((c) => c.id === st.chunks[i]).len;
        assert.ok(water.a >= x && water.b <= x + CHUNKS.find((c) => c.id === 'hose').len, `${s}: 💧 메카는 둘째 조각 안`);
      } else {
        assert.ok(!abs.includes('water'), `${w} ${s}`);
        assert.ok(!st.chunks.some((id) => fireIds.includes(id)), `${w} ${s}: 🌋 조각이 없다`);
        assert.equal(st.flames.length, 0);
      }
      assert.ok(abs.every((a) => a in ABILITIES), `${w} ${s}`);
    }
  }
  for (const id of ['grass', 'sea']) assert.ok(!('pitSay' in ssokWorld(id)) && !('noAbFirst' in ssokWorld(id)), `${id} 땅 줄 그대로`);
});

// ───────────────────── 땅 표 ─────────────────────
test('🗺️ 🌋 땅 표 (🌋 판): 셋째 땅 · ⛏️ 드릴 탱크 · 🔥 불꽃 배지 → 💧·🪨 ×2(journey 상성) · 체력 24(v450 — 전엔 12) · 둘째 hose · 아홉째 vent3 · 친구 파이리·브케인 · 💧 = 물 타입 「물」', () => {
  assert.deepEqual(SSOK_WORLDS.map((w) => w.id), ['grass', 'sea', 'fire']);
  const w = ssokWorld('fire');
  assert.deepEqual(
    [w.emoji, w.ko, w.bossEmoji, w.appear, w.type, w.typeEmoji, [...w.sup].sort(), w.forced, w.friendIds, w.badge, w.ballZap, w.pitSay, w.noAbFirst, w.boss],
    ['🌋', '화산', '⛏️', '⛏️ 로켓단 드릴 탱크가 나타났다!', 'fire', '🔥', ['rock', 'water'], { 1: 'hose', 8: 'vent3' }, [4, 155], [38, 57], false, '앗 뜨거!', true, { hp: 24 }],
  );
  assert.equal(mult('water', ['fire']), 2);
  assert.equal(mult('rock', ['fire']), 2);
  assert.ok(mult('fire', ['fire']) < 1 && mult('electric', ['fire']) === 1, '🔥·⚡는 ×2가 아니다(깎지도 않는다)');
  assert.equal(SSOK_AB_TYPE.water, 'water');
  assert.deepEqual(ABILITIES.water, { emoji: '💧', ko: '물' });
  assert.deepEqual(ssokStage(seeded(1), null, 'fire').boss, { ...BOSS, hp: 24, sup: ['water', 'rock'] });
  assert.deepEqual([SSOK_KINDS.water, SSOK_KINDS.flame], [{ w: 8, h: 6 }, { w: 4, h: 16, pts: 0 }]);
  assert.deepEqual([WATER_V, WATER_RANGE, FLAME, FLAME_WARN_MS], [70, 44, { on: 1500, off: 2500 }, 400]);
});

test('🗺️ 🌋 길 (🌋 판): 씨앗 400개 — 둘째 hose · 아홉째 vent3 · 첫 조각엔 능력 조각 없음 · 우리·몬스터볼 자리 그대로 · 같은 조각 잇달아 없음 · 구덩이·불기둥은 싸움터 10칸 앞 · 구조가 기둥 안에 내려놓지 않음', () => {
  let vent = 0;
  let lava = 0;
  for (let s = 1; s <= 400; s++) {
    const st = ssokStage(seeded(s), null, 'fire');
    assert.equal(st.world, 'fire');
    assert.equal(st.chunks.length, CHUNK_N);
    assert.equal(st.chunks[1], 'hose');
    assert.equal(st.chunks[8], 'vent3');
    for (const i of [2, 4, 6, 7]) assert.equal(st.chunks[i], FORCED[i], `${s}: ${i}째`);
    assert.ok(!CHUNKS.find((c) => c.id === st.chunks[0]).ab, `${s}: 첫 조각 ${st.chunks[0]}`);
    for (let i = 0; i < CHUNK_N; i++) {
      const c = CHUNKS.find((x) => x.id === st.chunks[i]);
      if (![1, 2, 4, 6, 7, 8].includes(i)) assert.ok(!c.forced && c.lv <= chunkLevel(i), `${s}: ${i}째 ${c.id}`);
      if (i >= 1) assert.notEqual(st.chunks[i], st.chunks[i - 1]);
    }
    assert.ok(st.flames.length >= 4 && st.flames.length <= 6, `${s}: 불기둥 ${st.flames.length}`);
    assert.ok(st.pits.every(([, b]) => b < st.arenaX - 10));
    assert.ok(st.flames.every((f) => f.x + f.w < st.arenaX - 10));
    for (const f of st.flames) {
      assert.ok(!st.pits.some(([a, b]) => overlap(a, b, f.x, f.x + f.w)), `${s}: 불기둥이 구덩이 위`);
      assert.ok(Number.isInteger(f.ph) && f.ph >= 0 && f.ph < FLAME.on + FLAME.off);
    }
    // 피죤은 구덩이 끝 + 1칸에 내려놓는다(gamessok 구조) — 거기 불기둥이 있으면 내려앉자마자 다친다
    for (const [, b] of st.pits) assert.ok(!st.flames.some((f) => overlap(b + 1, b + 1 + ME.w, f.x, f.x + f.w)), `${s}: 구조 자리에 불기둥`);
    vent += st.chunks.includes('vent') ? 1 : 0;
    lava += st.chunks.includes('lavavent') ? 1 : 0;
  }
  assert.ok(vent > 80 && lava > 40, `400판에 vent ${vent} · lavavent ${lava}`);
});

test('⏱️ 🌋 안 눌러도 늘 끝 (🌋 판): 씨앗 120개 모두 보스까지 가서 도망 · 가장 긴 판 100초 안 · 불기둥 하나에서 꽈당은 많아야 한 번', () => {
  let worst = 0;
  for (let s = 1; s <= 120; s++) {
    const st = ssokStart(0, seeded(s), null, 'fire');
    const evs = play(st, MAX_MS);
    assert.ok(st.done && st.boss && st.fled && !st.win, `씨앗 ${s}`);
    const hit = all(evs, 'hurt').filter((h) => h.kind === 'flame').map((h) => h.o.n);
    assert.equal(new Set(hit).size, hit.length, `${s}: 같은 기둥에 두 번`);
    worst = Math.max(worst, st.doneAt);
  }
  assert.ok(worst < 100000, `가장 긴 판 ${worst}ms`);
});

// ───────────────────── 🔥 불기둥 ─────────────────────
test('🔥 박자 (🌋 판 · 순수): 1.5초 켜짐 · 2.5초 꺼짐 · 곧 꺼짐 0.4초는 아직 켜짐 · 곧 켜짐 0.4초는 아직 꺼짐(그림 = 판정) · 판 끝까지 꺼진 것은 out · 앱을 내렸다 와도(ssokShift) 박자 그대로', () => {
  const s = { t0: 1000 };
  for (const ph of [0, 1000, 2462, 3000, 3231]) {
    const f = { ph, out: false };
    const seq = [];
    for (let t = 1000; t < 9000; t += 16) {
      const k = ssokFlameLook(s, f, t);
      assert.equal(ssokFlameLit(s, f, t), k === 'on' || k === 'dim', `ph ${ph} t ${t}`);
      if (seq[seq.length - 1] !== k) seq.push(k);
    }
    const next = { on: 'dim', dim: 'off', off: 'warm', warm: 'on' };
    for (let i = 1; i < seq.length; i++) assert.equal(seq[i], next[seq[i - 1]], `ph ${ph} 차례 ${seq.join('→')}`);
  }
  const f = { ph: 0, out: false };
  const at = (p) => ssokFlameLook(s, f, 1000 + p);
  assert.deepEqual([0, 1099, 1100, 1499, 1500, 3599, 3600, 3999, 4000].map(at), ['on', 'on', 'dim', 'dim', 'off', 'off', 'warm', 'warm', 'on']);
  assert.ok(ssokFlameLit(s, f, 1000 + 1499) && !ssokFlameLit(s, f, 1000 + 1500));
  f.out = true;
  assert.equal(ssokFlameLook(s, f, 1000), 'out');
  assert.equal(ssokFlameLit(s, f, 1000), false);
  const st = ssokStart(500, seeded(4), ['vent3'], 'fire');
  play(st, 777);
  const before = st.flames.map((x) => ssokFlameLook(st, x, st.last));
  const t = st.last;
  ssokShift(st, 2345);
  assert.deepEqual(st.flames.map((x) => ssokFlameLook(st, x, t + 2345)), before, '멈춘 만큼 밀려 같은 모습');
});

test('🔥 닿기 (🌋 판): 걸어서 지나면 켜진 때만 꽈당 1 + 그 기둥 out(✨ 없음) · 꺼진 때는 그냥 · 벽이 아니라 늘 지나감(피죤 도움 0) · 꾹 둥실이면 0 · 🪨 돌·🔴 굴러가기·꽈당 중·피죤이 나르는 동안은 안 다치고 기둥 그대로', () => {
  const walk = (ph, mode = 'none') => {
    const s = lane(['vent']);
    const f = s.flames[0];
    f.ph = ph;
    if (mode === 'stone') { s.stoneUntil = 1e12; s.stoneRolled = true; }
    if (mode === 'ball') s.rollUntil = 1e12;
    let held = false;
    const evs = play(s, 15000, (x, t) => {
      if (mode === 'hold' && !held && x.x + ME.w >= f.x - 10) { ssokLeft(x, t); held = true; }
      if (mode === 'hold' && held && x.x > f.x + 6) ssokLeftUp(x, t);
      if (x.x > f.x + 12) x.done = true;
    });
    return { s, f, flame: all(evs, 'hurt').filter((h) => h.kind === 'flame'), golds: s.fruits.length };
  };
  let hit = 0;
  let miss = 0;
  for (let ph = 0; ph < 4000; ph += 250) {
    const r = walk(ph);
    assert.ok(r.s.x > r.f.x + 12, `ph ${ph}: 지나감(벽 아님)`);
    assert.equal(r.s.helps, 0, `ph ${ph}: 피죤 도움 없음`);
    assert.ok(r.flame.length <= 1);
    if (r.flame.length) { hit += 1; assert.ok(r.f.out && !r.f.wet && r.s.bumps === 1 && r.golds === 0, `ph ${ph}`); } else { miss += 1; assert.ok(!r.f.out && r.s.bumps === 0); }
    assert.equal(walk(ph, 'hold').flame.length, 0, `ph ${ph}: 꾹 둥실이면 넘는다`);
    // 🪨 돌·🔴 굴러가기 — 빠르기가 달라 닿는 때가 다르니 위상마다 모두(켜진 때를 반드시 지나간다)
    for (const mode of ['stone', 'ball']) {
      const m = walk(ph, mode);
      assert.ok(m.flame.length === 0 && !m.f.out, `${mode} ph ${ph}: 안 다치고 기둥 그대로`);
    }
  }
  assert.ok(hit >= 3 && miss >= 3, `켜진 때 ${hit} · 꺼진 때 ${miss}`);
  // 「곧 꺼짐」(dim)은 아직 켜짐 — 겹쳐 서면 다친다(그림 = 판정)
  const dm = lane(['vent']);
  dm.flames[0].ph = phaseFor(dm, FLAME.on - FLAME_WARN_MS + 100);
  assert.equal(ssokFlameLook(dm, dm.flames[0], dm.last), 'dim');
  dm.x = dm.flames[0].x - ME.w + 4;
  assert.equal(all(play(dm, 32), 'hurt').filter((h) => h.kind === 'flame').length, 1, '곧 꺼짐도 다침');
  // 꽈당 중 · 피죤이 나르는 동안 — 켜진 기둥에 겹쳐 있어도
  for (const k of ['stumbleUntil', 'rescueUntil']) {
    const s = lane(['vent']);
    const f = s.flames[0];
    f.ph = phaseFor(s, 0);
    s.x = f.x - ME.w + 4;
    s[k] = s.last + 600;
    const evs = play(s, 500);
    assert.ok(!all(evs, 'hurt').length && !f.out, k);
  }
});

test('🔥 잇달아 꽈당 막기 (🌋 판 · 내부 리뷰): 켜진 기둥에 닿으면 앞 24칸 안 기둥도 꺼짐(셋 줄 — ✨ 없음 · 💧로 다시 안 꺼짐) · 피죤이 구덩이 건너편에 내려놓으면 앞 24칸 안 기둥이 꺼짐 · 그 밖의 기둥은 그대로', () => {
  const s = lane(['vent3']);
  for (const f of s.flames) f.ph = phaseFor(s, 200); // 셋 다 켜짐
  s.x = s.flames[0].x - ME.w + 4;
  const evs = play(s, 32);
  assert.equal(all(evs, 'hurt').filter((h) => h.kind === 'flame').length, 1);
  assert.ok(s.flames.every((f) => f.out && !f.wet), '셋 줄이 함께 꺼진다');
  assert.equal(s.fruits.length, 0, '닿아서 꺼진 것은 ✨ 없음');
  play(s, 4000);
  assert.equal(s.bumps, 1, '꽈당 뒤 걸어가도 다시 안 다친다');
  // 구조 — 용암 구덩이에 빠지면 건너편 끝 + 1칸 · 17칸 앞 기둥이 꺼진다
  const r = lane(['lavavent', 'vent']);
  const [lavaFlame, far] = r.flames;
  const [, b] = r.stage.pits[0];
  r.x = b - 12;
  r.y = -20;
  r.onGround = false;
  const re = play(r, 32);
  assert.ok(re.some((e) => e.rescued) && r.x === b + 1);
  assert.ok(lavaFlame.out && !lavaFlame.wet && lavaFlame.x - r.x <= 24, '내려놓은 자리 앞 기둥은 꺼짐');
  assert.ok(!far.out && far.x - r.x > 24, '멀리 있는 기둥은 그대로');
  // 경계 (Codex 259차) — 내려놓은 자리 L에서 [L, L+24]만 · 뒤(L−1)·바로 밖(L+24.01)은 그대로 · 💧로 끈 것은 wet 그대로
  const k = lane(['lavavent']);
  const L = k.stage.pits[0][1] + 1;
  const mk = (x, extra = {}) => ({ n: ++nn, x, y: GROUND, w: 4, h: 16, ph: 0, out: false, wet: false, ...extra });
  const fl = [mk(L - 1), mk(L), mk(L + 24), mk(L + 24.01), mk(L + 5, { out: true, wet: true })];
  k.flames = fl;
  k.x = L - 13;
  k.y = -20;
  k.onGround = false;
  play(k, 32);
  assert.deepEqual(fl.map((f) => [f.out, f.wet]), [[false, false], [true, false], [true, false], [false, false], [true, true]]);
});

// ───────────────────── 💧 물 ─────────────────────
test('💧 물줄기 (🌋 판): 기술 사이 0.6초 · 끝 44칸(70칸/초) · 줄 선 메카 둘을 한 방에(첨벙 = by water · ⭐2씩) · 입 높이 드론은 펑 · 높이 나는 드론은 못 맞힘', () => {
  const c = lane();
  c.ability = 'water';
  assert.equal(squirt(c), 'move');
  assert.equal(ssokRight(c, c.last + 100), 'wait');
  ssokRightUp(c);
  assert.equal(ssokRight(c, c.last + MOVE_CD_MS), 'move');
  const r = lane();
  r.ability = 'water';
  squirt(r);
  const t0 = r.last;
  const evs = play(r, 2000);
  const fz = all(evs, 'fizz');
  assert.equal(fz.length, 1);
  assert.ok(fz[0].x - fz[0].from > WATER_RANGE && fz[0].x - fz[0].from <= WATER_RANGE + WATER_V * 0.016 + 0.01);
  const gone = evs.findIndex((e) => e.fizz.length);
  assert.ok(gone * 16 >= 600 && gone * 16 <= 700, `끝까지 ${gone * 16}ms`);
  assert.ok(r.last > t0);
  const p = lane();
  p.ability = 'water';
  const m1 = mechaAt(p.x + 20);
  const m2 = mechaAt(p.x + 33);
  const low = { n: ++nn, x: p.x + 40, y: GROUND + 2, w: 8, h: 5, a: p.x + 40, b: p.x + 40, vx: 0, pull: false, y0: GROUND + 2 };
  const high = { n: ++nn, x: p.x + 30, y: GROUND + 28, w: 8, h: 5, a: p.x + 30, b: p.x + 30, vx: 0, pull: false, y0: GROUND + 28 };
  p.mechas = [m1, m2];
  p.drones = [low, high];
  const s0 = p.score;
  squirt(p);
  const k = all(play(p, 1000), 'killed');
  assert.deepEqual(k.map((x) => [x.o, x.by, x.pts]), [[m1, 'water', 2], [m2, 'water', 2], [low, 'water', 2]]);
  assert.deepEqual([p.mechas, p.drones, p.moves, p.score - s0, p.hits], [[], [high], 1, 6, 3]);
});

test('💧 물줄기 높이·끌려오는 것 (🌋 판): 입 높이로 나가 뛰어서 쏘면 기둥 위로 지나감(땅에서 쏘면 끔) · 💧를 내려놓고 빨아들이는 중인 메카는 날아가던 물줄기에 안 맞는다', () => {
  for (const [dy, want] of [[0, 1], [20, 0]]) {
    const s = lane(['vent']);
    s.ability = 'water';
    s.x = s.flames[0].x - 25;
    s.y = GROUND + dy;
    s.onGround = dy === 0;
    s.vy = 0;
    squirt(s);
    assert.equal(all(play(s, 32 * 8), 'doused').length, want, `높이 +${dy}`);
  }
  const p = lane();
  p.ability = 'water';
  const m = mechaAt(p.x + 20);
  p.mechas = [m];
  squirt(p);
  play(p, 16); // 물줄기가 나감
  assert.equal(ssokDrop(p), 'drop');
  play(p, 16); // 💧 내려놓음(별로 튐)
  p.lost = null; // 튀어나간 💧 별이 먼저 빨려 들면 빨아들이기가 멈춰 메카가 풀린다 — 메카만 본다
  ssokRight(p, p.last); // 꾹 — 빨아들이기
  const evs = play(p, 600);
  assert.ok(evs.some((e) => e.pulling.includes(m)), '메카가 끌려온다');
  assert.ok(!all(evs, 'killed').some((k) => k.o === m), '끌려오는 메카는 물줄기가 지나친다');
});

test('💧 별 남김 (🌋 판 · 내부 리뷰): 💧 메카가 빨려 들지 않고 사라지면(⭐에 맞음 · 옆 부딪힘) 💧 능력 별이 남고 사라지지 않음 · 잡으면 「처음 얻음」(되찾음 아님) · 첫 조각이 메카인 판도 빨아서 곧 뱉는 손이 늘 💧를 얻는다', () => {
  // ⭐에 맞음 — 입에 문 것을 뱉어 30칸 앞 💧 메카를 쓰러뜨림
  const s = lane(['hose']);
  const water = mechaAt(s.x + 30, GROUND, { ab: 'water' });
  s.mechas = [water];
  s.mouth = 'mecha';
  ssokRight(s, s.last);
  ssokRightUp(s);
  const evs = play(s, 1000);
  assert.ok(all(evs, 'killed').some((k) => k.o === water && k.by === 'star'));
  assert.ok(s.lost && s.lost.ab === 'water' && s.lost.fresh && s.lost.until === Infinity, '💧 별이 남는다');
  play(s, 6000, (x) => { if (!x.lost) x.done = true; });
  assert.equal(s.ability, 'water', '걸어가 닿으면 💧');
  // 옆 부딪힘 — 걸어가 💧 메카에 닿음 → 꽈당 · 💧 별 → 일어나면 닿아서 💧
  const bump = lane(['hose']);
  bump.mechas = [mechaAt(bump.x + ME.w - 1, GROUND, { ab: 'water' })];
  const be = play(bump, 400);
  assert.ok(all(be, 'hurt').some((h) => h.kind === 'mecha') && bump.lost && bump.lost.ab === 'water', '옆으로 부딪혀도 💧 별');
  play(bump, 3000);
  assert.equal(bump.ability, 'water', '일어나서 닿으면 💧');
  // 경계 (Codex 259차) — 멈춤(ssokShift) 뒤에도 사라지지 않음 · 피죤이 나르는 동안엔 못 잡음 · 다른 능력 별이 있으면 그 별을 지움 없이 둠 · 얻은 뒤 다시 놓으면 보통 3초 별
  const e = lane(['hose']);
  e.lost = { n: ++nn, ab: 'water', x: e.x + ME.w, y: GROUND, w: 6, h: 6, vy: 0, until: Infinity, pull: false, fresh: true };
  ssokShift(e, 3000);
  assert.equal(e.lost.until, Infinity);
  e.rescueUntil = e.last + 500;
  ssokRight(e, e.last);
  play(e, 400);
  assert.ok(e.lost && !e.ability, '피죤이 나르는 동안엔 못 잡음');
  ssokRightUp(e);
  const other = lane(['hose']);
  const fireStar = { n: ++nn, ab: 'fire', x: other.x + 40, y: GROUND, w: 6, h: 6, vy: 0, until: other.last + 3000, pull: false };
  other.lost = fireStar;
  other.mechas = [mechaAt(other.x + 30, GROUND, { ab: 'water' })];
  other.mouth = 'mecha';
  ssokRight(other, other.last);
  ssokRightUp(other);
  play(other, 700);
  assert.equal(other.lost, fireStar, '이미 있는 능력 별은 그대로(💧 별로 덮지 않음)');
  const again = lane(['hose']);
  again.ability = 'water';
  ssokDrop(again);
  play(again, 32);
  assert.ok(again.lost && again.lost.ab === 'water' && !again.lost.fresh && Number.isFinite(again.lost.until), '얻은 뒤 놓으면 보통 3초 별');
  // 「처음 얻음」 — ev.ability(「💧 물 능력!」) · regained 아님
  const t = lane(['hose']);
  t.lost = { n: ++nn, ab: 'water', x: t.x + ME.w, y: GROUND, w: 6, h: 6, vy: 0, until: Infinity, pull: false, fresh: true };
  const te = play(t, 32);
  assert.deepEqual([all(te, 'ability').map((a) => a.ab), all(te, 'regained'), t.ability, t.abilities], [['water'], [], 'water', 1]);
  // 첫 조각이 mecha인 판 — 빨아서 곧 뱉는 손(왼손 없음)도 보스 전에 💧를 얻는다
  let n = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const st = ssokStart(0, seeded(seed), null, 'fire');
    if (st.stage.chunks[0] !== 'mecha') continue;
    n += 1;
    let water = false;
    while (!st.done && !st.boss && st.last < MAX_MS) {
      const now = st.last + 16;
      if (st.mouth) { if (st.sucking) ssokRightUp(st); else ssokRight(st, now); } else if (!st.ability && !st.sucking) ssokRight(st, now);
      const ev = ssokTick(st, now);
      if (ev.ability.some((a) => a.ab === 'water')) water = true;
    }
    assert.ok(water, `씨앗 ${seed}: 💧를 얻는다`);
  }
  assert.ok(n > 60, `첫 조각 mecha 판 ${n}`);
});

test('💧 멈춤·부숨 (🌋 판): 덤불·금 간 바위에 툭(✨ 없음 · 겹친 메카·뒤 메카 그대로) · 🔒 우리는 엶(by water · 겹친 메카 그대로) · 보스가 굴린 볼트·큰 돌은 부수며 지나감', () => {
  for (const kind of ['bush', 'crack']) {
    const s = lane();
    s.ability = 'water';
    const b = { n: ++nn, kind, x: s.x + 20, y: GROUND, w: 7, h: 7 };
    const m = mechaAt(s.x + 32);
    const over = mechaAt(s.x + 20); // 덤불 앞을 지나던 메카 — 같은 걸음에 함께 닿아도 물줄기는 덤불에서 멈춘다
    s.blocks = [b];
    s.mechas = [m, over];
    squirt(s);
    const evs = play(s, 1000);
    assert.ok(evs.some((e) => e.thud), kind);
    assert.deepEqual([all(evs, 'opened').length, all(evs, 'killed').length, s.blocks, s.mechas], [0, 0, [b], [m, over]], kind);
  }
  const c = lane();
  c.ability = 'water';
  c.cages = [{ n: ++nn, x: c.x + 20, y: GROUND, w: 8, h: 10, fi: 0 }];
  const behind = mechaAt(c.x + 32);
  const inCage = mechaAt(c.x + 20);
  c.mechas = [behind, inCage];
  squirt(c);
  const ce = play(c, 1000);
  assert.deepEqual(all(ce, 'freed').map((f) => f.by), ['water']);
  assert.deepEqual(c.mechas, [behind, inCage], '우리에서 멈춘다');
  const r = lane();
  r.ability = 'water';
  const bolt = { n: ++nn, kind: 'bolt', x: r.x + 20, y: GROUND, w: 5, h: 5, vx: 0, pull: false };
  const ball = { n: ++nn, kind: 'ball', x: r.x + 30, y: GROUND, w: 6, h: 6, vx: 0, pull: false };
  r.rollers = [bolt, ball];
  squirt(r);
  const re = play(r, 1000);
  assert.deepEqual(all(re, 'killed').map((x) => [x.o.kind, x.by, x.pts]), [['bolt', 'water', 0], ['ball', 'water', 0]]);
});

test('💧 불기둥 끄기 (🌋 판): 셋 줄을 한 방에 ✨✨✨(켜졌든 꺼졌든) · 끈 기둥은 판 끝까지 안 켜지고 지나가도 안 다침 · 닿아서 꺼진 기둥은 다시 안 끔(✨ 없음)', () => {
  const s = lane(['vent3']);
  s.ability = 'water';
  s.x = s.flames[0].x - 25;
  s.flames[0].ph = phaseFor(s, 2000); // 꺼짐
  s.flames[1].ph = phaseFor(s, 300); // 켜짐
  assert.deepEqual([ssokFlameLit(s, s.flames[0], s.last), ssokFlameLit(s, s.flames[1], s.last)], [false, true]);
  const g0 = s.score;
  squirt(s);
  const evs = play(s, 700); // 물줄기는 0.36초에 셋째까지 — 걸어가서 ✨를 먹기 전에 본다
  const d = all(evs, 'doused');
  assert.deepEqual(d.map((x) => x.f), s.flames, '한 방에 셋');
  assert.ok(s.flames.every((f) => f.out && f.wet) && s.doused === 3 && s.moves === 1);
  assert.deepEqual(s.fruits.filter((f) => f.kind === 'gold'), d.map((x) => x.gold), '기둥마다 ✨ 하나');
  assert.equal(s.score, g0, '기둥 자체는 ⭐0 — ✨를 먹어야 ⭐3');
  for (let t = s.last; t < s.last + 8000; t += 50) assert.ok(s.flames.every((f) => !ssokFlameLit(s, f, t) && ssokFlameLook(s, f, t) === 'out'));
  play(s, 12000, (x) => { if (x.x > s.flames[2].x + 12) x.done = true; });
  assert.equal(s.bumps, 0, '끈 기둥은 지나가도 안 다친다');
  assert.equal(s.golds, 3, '지나가며 ✨ 셋을 먹는다');
  const o = lane(['vent']);
  o.ability = 'water';
  o.x = o.flames[0].x - 25;
  o.flames[0].out = true; // 닿아서 꺼진 기둥
  squirt(o);
  assert.equal(all(play(o, 1000), 'doused').length, 0);
  assert.equal(o.flames[0].wet, false);
});

// ───────────────────── ⛏️ 보스 ─────────────────────
const toArena = (seed, freed = []) => {
  const s = lane(['row'], 'fire', seed);
  s.freed = [...freed];
  s.x = s.stage.arenaX + ME.screen - 2;
  play(s, 300);
  assert.ok(s.boss);
  return s;
};
const dodge = (x, t) => {
  if (x.onGround && x.rollers.some((r) => r.kind === 'ball' && r.x > x.x && r.x - (x.x + ME.w) < 3)) { ssokLeft(x, t); ssokLeftUp(x, t); }
};
test('⛏️ 드릴 탱크 (🌋 판 · v450 체력 24): 💧·🪨는 2칸 「효과가 굉장했다!」 · 🔥·⚡는 1칸(깎지 않음) · 별만으로 30초 안 · 💧로는 더 빨리 · 둘째마다 못 빨아들이는 큰 돌', () => {
  assert.deepEqual([toArena(3).boss.max, toArena(3).boss.hp], [24, 24]);
  for (const [ab, d, great, ms] of [['water', 2, true, 1000], ['rock', 2, true, 1500], ['fire', 1, false, 1500], ['elec', 1, false, 200]]) {
    const z = toArena(14);
    z.boss.nextAt = 1e12;
    z.ability = ab;
    ssokRight(z, z.last);
    ssokRightUp(z);
    const evs = play(z, ms);
    assert.deepEqual(all(evs, 'bossHit'), [d], ab);
    assert.deepEqual(all(evs, 'great'), great ? [{ d, by: ab }] : [], ab);
  }
  const s = toArena(8);
  play(s, BOSS.ms + 2000, (x, t) => {
    dodge(x, t);
    if (x.mouth) { if (x.sucking) ssokRightUp(x, t); else ssokRight(x, t); return; }
    if (!x.sucking) ssokRight(x, t);
  });
  assert.ok(s.win && s.doneAt - s.boss.t0 < 28000 && s.bumps === 0, `별만 · ${s.doneAt - s.boss.t0}ms · 꽈당 ${s.bumps}`);
  const w = toArena(9);
  w.ability = 'water';
  const ev = play(w, BOSS.ms + 2000, (x, t) => { dodge(x, t); if (t >= x.cdUntil && x.ability) { ssokRight(x, t); ssokRightUp(x, t); } });
  assert.ok(w.win && w.doneAt - w.boss.t0 < 9000, `💧 · ${w.doneAt - w.boss.t0}ms`);
  assert.ok(all(ev, 'great').length >= 5 && all(ev, 'great').every((x) => x.by === 'water'));
  assert.equal(w.bossDmg, 24);
  // 보스 몫 — 점수 증가 = bossPts(ev.won) · 체력 24 > win 20이라 몫은 깎은 칸보다 작지 않게(내부 리뷰 · v450 두 배)
  for (const [seed, slow] of [[21, 0], [22, 9000]]) {
    const b = toArena(seed);
    b.boss.nextAt = 1e12; // 시험만 — 굴리기 없이 보스 몫 셈만 본다(v450 ❤️ — 9초 기다리는 손은 굴러온 것에 맞아 도망간다)
    b.ability = 'water';
    const s0 = b.score;
    const be = play(b, BOSS.ms + 2000, (x, t) => { dodge(x, t); if (!x.ability) x.ability = 'water'; if (t - x.boss.t0 >= slow && t >= x.cdUntil) { ssokRight(x, t); ssokRightUp(x, t); } });
    assert.ok(b.win, `씨앗 ${seed}`);
    assert.equal(b.score - s0, b.bossPts, `점수 증가 = 보스 몫 (${b.doneAt - b.boss.t0}ms)`);
    assert.deepEqual([all(be, 'won')[0], b.bossPts >= 24], [b.bossPts, true]);
    assert.equal(b.bossPts, Math.max(BOSS.win + Math.floor((b.boss.until - b.doneAt) / BOSS.bonusMs), 24));
  }
  const n = toArena(10);
  const ne = play(n, BOSS.ms + 2000);
  assert.ok(n.fled && n.knocked && !n.win);
  assert.deepEqual(all(ne, 'thrown').slice(0, 6).map((r) => r.kind), ['bolt', 'ball', 'bolt', 'ball', 'bolt', 'ball'], '둘째마다 큰 돌 (v450 — 전엔 셋째마다)');
});

// ───────────────────── ⭐ · 시간 ─────────────────────
test('⭐ 길 ⭐ (🌋 판): 🌋 길에서 얻을 수 있는 ⭐ 중간값(불기둥마다 ✨3 셈)이 풀밭의 0.8~1.1배 · 💧만 계속 눌러도 판이 80초 안', () => {
  const avail = (st) => st.fruits.reduce((a, f) => a + SSOK_KINDS[f.kind].pts, 0) + (st.mechas.length + st.drones.length) * 2 + st.blocks.length * (2 + SSOK_KINDS.gold.pts)
    + st.cages.length * SSOK_KINDS.cage.pts + st.flames.length * SSOK_KINDS.gold.pts;
  const g = [];
  const f = [];
  for (let k = 1; k <= 400; k++) { g.push(avail(ssokStage(seeded(k)))); f.push(avail(ssokStage(seeded(k), null, 'fire'))); }
  assert.ok(med(f) <= med(g) * 1.1 && med(f) >= med(g) * 0.8, `풀밭 ${med(g)} · 화산 ${med(f)}`);
  // gamessok373 「능력을 계속 눌러도」와 같은 꼴 — 💧를 늘 쥐고 기술 사이가 풀릴 때마다 누름
  for (let s = 1; s <= 20; s++) {
    const st = ssokStart(0, seeded(s), null, 'fire');
    st.ability = 'water';
    play(st, MAX_MS, (x, t) => { if (!x.ability) x.ability = 'water'; if (t >= x.cdUntil) { ssokRight(x, t); ssokRightUp(x, t); } });
    assert.ok(st.done && st.doneAt < 80000, `씨앗 ${s}: ${st.doneAt}ms`);
  }
});

// ───────────────────── 🎯 위상 기준 (진짜 엔진) ─────────────────────
/** 가끔 누름 — 평균 1.2초마다 아무 데나 한 번(왼쪽 톡 40% · 왼쪽 꾹 0.8초 20% · 오른쪽 꾹 0.5초 40%) · 목적 없음 (기본안 놀이 조사의 손) */
class Lazy {
  constructor(seed) { this.rng = seeded(seed * 7919 + 13); this.Lup = 0; this.Rup = 0; }
  step(s, t) {
    if (this.Lup && t >= this.Lup) { ssokLeftUp(s, t); this.Lup = 0; }
    if (this.Rup && t >= this.Rup) { ssokRightUp(s, t); this.Rup = 0; }
    if (this.Lup || this.Rup) return;
    if (this.rng() < 16 / 1200) {
      const r = this.rng();
      if (r < 0.4) { ssokLeft(s, t); this.Lup = t + 100; } else if (r < 0.6) { ssokLeft(s, t); this.Lup = t + 800; } else { ssokRight(s, t); this.Rup = t + 500; }
    }
  }
}
/** 🌋 한 판 끝까지 — 조각 자리마다 불기둥 꽈당 수 · 구조(피죤) 끝난 뒤 3초 안 불기둥 꽈당 수 · off = 박자를 민 ms(누르는 때가 흩어진 아이 흉내) */
function fireRound(seed, name, off = 0) {
  const s = ssokStart(0, seeded(seed), null, 'fire');
  s.t0 -= off; // 박자만 민다(t0는 불기둥 셈과 ssokShift만 쓴다)
  const hand = name === 'lazy' ? new Lazy(seed) : null;
  const at = [];
  let x = START_LEN;
  for (const id of s.stage.chunks) { const c = CHUNKS.find((k) => k.id === id); at.push([x, x + c.len]); x += c.len; }
  const cnt = {};
  let afterRescue = 0;
  let rescueEnd = -1e9;
  while (!s.done && s.last < s.end) {
    const t = s.last + 16;
    if (hand) hand.step(s, t);
    const ev = ssokTick(s, t);
    if (ev.rescued) rescueEnd = s.rescueUntil;
    for (const h of ev.hurt) {
      if (h.kind !== 'flame') continue;
      const i = at.findIndex(([a, b]) => h.o.x >= a && h.o.x < b);
      cnt[i] = (cnt[i] || 0) + 1;
      if (s.last - rescueEnd < 3000) afterRescue += 1;
    }
  }
  return { chunks: s.stage.chunks, cnt, afterRescue };
}
test('🎯 불기둥 위상 (🌋 판 · 대조 점검 기준): 안 누름·가끔 누름 300판 — 어느 조각이든 그 조각에서 꽈당한 판 ≤ 50%(박자가 늘 같은 손) · 용암 구조 바로 뒤 불기둥 꽈당 0 · 셋 줄은 한 판에 많아야 한 번', () => {
  const ids = ['hose', 'vent', 'lavavent', 'vent3'];
  for (const name of ['none', 'lazy']) {
    const per = Object.fromEntries(ids.map((id) => [id, { n: 0, hit: 0 }]));
    for (let seed = 1; seed <= 300; seed++) {
      const r = fireRound(seed, name);
      r.chunks.forEach((id, i) => { if (per[id]) { per[id].n += 1; if (r.cnt[i]) per[id].hit += 1; } });
      assert.equal(r.afterRescue, 0, `${name} ${seed}: 구조 바로 뒤 꽈당`);
      assert.ok((r.cnt[r.chunks.indexOf('vent3')] || 0) <= 1, `${name} ${seed}: 셋 줄 두 번 꽈당`);
    }
    for (const id of ids) assert.ok(per[id].n > 30 && per[id].hit / per[id].n <= 0.5, `${name} ${id}: ${per[id].hit}/${per[id].n}`);
  }
});
test('🎯 박자가 흩어진 손 (🌋 판 · 내부 리뷰): 박자를 1·2·3초 밀어도(누르는 때가 흩어진 아이) 구조 바로 뒤 불기둥 꽈당 0 · 셋 줄은 한 판에 많아야 한 번 — 위상이 아니라 「앞 기둥도 꺼짐」이 지킨다', () => {
  for (const name of ['none', 'lazy']) {
    for (const off of [1000, 2000, 3000]) {
      for (let seed = 1; seed <= 120; seed++) {
        const r = fireRound(seed, name, off);
        assert.equal(r.afterRescue, 0, `${name} +${off} ${seed}`);
        assert.ok((r.cnt[r.chunks.indexOf('vent3')] || 0) <= 1, `${name} +${off} ${seed}: 셋 줄`);
      }
    }
  }
});

// ───────────────────── 화면 (가짜 DOM · 가짜 시계 — ssok440 본뜸) ─────────────────────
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
  const h = runSsok(stage, { rng: seeded(21), hero: { html: '<img class="gd-pal-img">' }, world: 'fire', ...o });
  const st = { over: null };
  h.done.then((r) => { st.over = r; });
  const adv = (ms) => { for (let k = 0; k < ms; k += 50) { clock += 50; t.mock.timers.tick(50); } };
  const flush = () => new Promise((r) => setImmediate(r));
  const root = stage.children[0];
  const field = root.children[1];
  const down = (side, id) => field.fire('pointerdown', { pointerId: id, clientX: side === 'L' ? 20 : 80 });
  const up = (id) => doc.fire('pointerup', { pointerId: id });
  const said = () => root.children[3].children.map((e) => e.textContent);
  return { stage, root, field, h, doc, adv, flush, st, down, up, said };
}
const flameEl = (w, f) => find(w.field.children[2], 'gs-flame').find((e) => e.style.left === `${f.x}%`);

test('🖥️ 🌋 화면 (🌋 판): 마당 is-w-fire · 「준비!」 밑 「🌋 화산」 · 막대 끝 ⛏️ · 드릴 탱크(드릴 끝 viewBox 안)·🔥 배지 38%/57% · 내열 메카·💧 메카 · 불기둥 그림 = 기둥 수 · 마당 자식 차례 그대로', async (t) => {
  const w = screen(t);
  const [top, field, , , banner] = w.root.children;
  assert.ok(field.classList.contains('is-w-fire') && field.classList.contains('gs-field'));
  assert.deepEqual(banner.children.map((c) => c.textContent), ['🌋 화산']);
  assert.equal(top.children[3].children[1].textContent, '⛏️');
  assert.equal(top.children[4].children[1].textContent, '⛏️');
  w.adv(900);
  const wld = field.children[2];
  assert.ok(wld.classList.contains('ga-world'), '마당 자식 차례 그대로(불씨는 ::before)');
  const boss = find(wld, 'gs-boss')[0];
  assert.ok(boss.innerHTML.includes('M15 39v24L1.5 51z') && !boss.innerHTML.includes('L-1 51z'), '드릴 끝이 viewBox 안');
  const badge = find(boss, 'gs-boss-type')[0];
  assert.ok(badge.textContent === '🔥' && badge.classList.contains('is-t-fire'));
  assert.deepEqual([badge.style.left, badge.style.top], ['38%', '57%']);
  const mechas = find(wld, 'gs-mecha');
  assert.ok(mechas.length > 0 && mechas.every((m) => m.innerHTML.includes('#f59f00')), '내열 장갑 메카');
  const wm = mechas.filter((m) => m.classList.contains('is-water'));
  assert.equal(wm.length, 1);
  assert.equal(find(wm[0], 'gs-badge')[0].innerHTML, '💧');
  const s = w.h.state();
  assert.equal(find(wld, 'gs-flame').length, s.flames.length);
  assert.ok(s.flames.every((f) => flameEl(w, f)), '기둥마다 그림 하나');
  w.h.stop();
  await w.flush();
  assert.deepEqual([w.st.over.world, w.st.over.land], ['fire', null]);
});

test('🖥️ 🔥 불기둥 모습 (🌋 판): 화면 class = 엔진 ssokFlameLook(켜짐 → 곧 꺼짐 → 꺼짐 → 곧 켜짐) · 앱을 숨겼다 돌아와도 박자가 이어짐(멈춘 3초를 건너뛰지 않음)', async (t) => {
  const w = screen(t);
  w.adv(900);
  const s = w.h.state();
  const f = s.flames[s.flames.length - 1]; // 아홉째 셋 줄의 끝 — 판 앞쪽에선 닿지 않는다
  const e = flameEl(w, f);
  const seq = [];
  for (let k = 0; k < 100; k++) {
    w.adv(50);
    assert.equal(e.dataset.look, ssokFlameLook(s, f, s.last));
    assert.equal(e.className, `ga-obj gs-flame is-${e.dataset.look}`);
    if (seq[seq.length - 1] !== e.dataset.look) seq.push(e.dataset.look);
  }
  assert.ok(['on', 'dim', 'off', 'warm'].every((k) => seq.includes(k)), seq.join('→'));
  const game = s.last - s.t0;
  w.doc.hidden = true;
  w.doc.fire('visibilitychange');
  w.adv(3000);
  w.doc.hidden = false;
  w.doc.fire('visibilitychange');
  w.adv(100);
  assert.ok(s.last - s.t0 - game < 400, `멈춘 동안 박자가 안 감 (${s.last - s.t0 - game}ms)`);
  assert.equal(e.dataset.look, ssokFlameLook(s, f, s.last));
  w.h.stop();
  await w.flush();
});

test('🖥️ 💧·🔥 글 (🌋 판): 💧로 끄면 「치익!」·✨ · 그림은 is-out is-wet로 남음 · 켜진 기둥에 닿으면 「앗 뜨거! 꽈당!」 · 그림은 is-out(물웅덩이 없음) · 💧로 메카 「첨벙! +2」 · 「💧 물 능력!」', async (t) => {
  const w = screen(t);
  w.adv(900);
  const s = w.h.state();
  s.mechas = []; s.drones = []; s.volts = []; s.cages = []; s.blocks = [];
  const a = s.flames[s.flames.length - 1]; // 셋 줄 끝(💧) — 같은 물줄기에 앞 둘도 꺼진다
  const b = s.flames[0]; // 둘째 조각 기둥(닿기)
  s.x = a.x - 25;
  s.ability = 'water';
  w.down('R', 5);
  w.adv(100);
  w.up(5);
  w.adv(600);
  assert.ok(a.out && a.wet);
  const ea = flameEl(w, a);
  assert.equal(ea.className, 'ga-obj gs-flame is-out is-wet');
  assert.ok(w.said().includes('치익!'));
  assert.ok(find(w.field.children[2], 'is-gold').some((x) => x.classList.contains('is-pop')), '✨ 금 열매');
  w.adv(4000);
  assert.equal(ea.className, 'ga-obj gs-flame is-out is-wet', '끈 기둥 그림은 그대로');
  // 켜진 기둥에 닿음
  s.ability = null;
  for (let k = 0; k < 100 && ssokFlameLook(s, b, s.last) !== 'on'; k++) w.adv(50);
  assert.equal(ssokFlameLook(s, b, s.last), 'on');
  s.x = b.x - ME.w + 4;
  s.y = GROUND;
  s.stumbleUntil = 0;
  w.adv(50);
  assert.ok(b.out && !b.wet);
  assert.equal(flameEl(w, b).className, 'ga-obj gs-flame is-out');
  assert.ok(w.said().includes('앗 뜨거! 꽈당!'));
  // 💧로 메카
  w.adv(1500);
  s.ability = 'water';
  s.cdUntil = 0;
  s.mechas = [mechaAt(s.x + 20)];
  w.down('R', 6);
  w.adv(100);
  w.up(6);
  w.adv(400);
  assert.ok(w.said().includes('첨벙! +2'));
  w.h.stop();
  await w.flush();
});

test('🖥️ 셋 줄 함께 꺼짐 (🌋 판 · Codex 259차): 켜진 첫 기둥에 닿으면 셋 그림이 모두 is-out(김)으로 바뀌고 다음 갱신에도 그대로', async (t) => {
  const w = screen(t);
  w.adv(900);
  const s = w.h.state();
  s.mechas = []; s.drones = []; s.volts = []; s.cages = []; s.blocks = [];
  const trio = s.flames.slice(-3);
  for (const f of trio) f.ph = phaseFor(s, 200);
  s.x = trio[0].x - ME.w + 4;
  s.y = GROUND;
  w.adv(50);
  assert.ok(trio.every((f) => f.out));
  assert.deepEqual(trio.map((f) => flameEl(w, f).className), Array(3).fill('ga-obj gs-flame is-out'));
  w.adv(1500);
  assert.deepEqual(trio.map((f) => flameEl(w, f).className), Array(3).fill('ga-obj gs-flame is-out'));
  w.h.stop();
  await w.flush();
});
for (const world of ['fire', 'grass']) {
  test(`🖥️ 먹은 ✨ 그림 (🌋 판 · Codex 258차): ${world === 'fire' ? '기둥 바로 앞에서 💧로 끔' : '🌿 덤불에 붙어 선 채 🔥로 태움'} — 같은 걸음에 ✨를 먹어도 화면 금 열매 그림 수 = 엔진 금 열매 수(먹은 그림이 남지 않음)`, async (t) => {
    const w = screen(t, { world });
    w.adv(900);
    const s = w.h.state();
    s.mechas = []; s.drones = []; s.volts = []; s.cages = []; s.blocks = [];
    if (world === 'fire') {
      const f = s.flames[0];
      f.ph = phaseFor(s, 2000); // 꺼짐 — 닿아도 안 다침
      s.x = f.x - 9;
      s.ability = 'water';
    } else {
      s.blocks = [{ n: ++nn, kind: 'bush', x: s.x + ME.w - 1, y: GROUND, w: 7, h: 7 }]; // 바로 앞 덤불(막혀 선다)
      s.ability = 'fire';
    }
    const g0 = s.golds;
    w.down('R', 5);
    w.adv(50);
    w.up(5);
    w.adv(1000);
    assert.equal(s.golds, g0 + 1, '같은 걸음에 ✨를 먹었다');
    const shown = find(w.field.children[2], 'is-gold').filter((e) => !e.classList.contains('is-got')).length;
    assert.equal(shown, s.fruits.filter((f) => f.kind === 'gold').length, '먹은 ✨ 그림이 남지 않는다');
    w.h.stop();
    await w.flush();
  });
}
for (const [world, want, not] of [['fire', '앗 뜨거!', '피죤이 건너편으로!'], ['grass', '피죤이 건너편으로!', '앗 뜨거!'], ['sea', '피죤이 건너편으로!', '앗 뜨거!']]) {
  test(`🖥️ 구덩이 글 (🌋 판): ${world} — 피죤이 건너편으로 데려가면 「${want}」 (🌋만 땅 표 pitSay · 🌿·🌊는 그대로)`, async (t) => {
    const w = screen(t, { world });
    w.adv(900);
    const s = w.h.state();
    s.y = -20;
    s.onGround = false;
    w.adv(100);
    assert.ok(s.rescues === 1 && w.said().includes(want) && !w.said().includes(not), `${world}: ${w.said().join(' / ')}`);
    w.h.stop();
    await w.flush();
  });
}
test('🖥️ 보스 (🌋 판): 「⛏️ 로켓단 드릴 탱크가 나타났다!」 · 💧로 이기면 「효과가 굉장했다!」 · land { fire, 2 } · 「🌋 화산 🏅!」', async (t) => {
  const w = screen(t);
  w.adv(900);
  const s = w.h.state();
  s.mechas = []; s.drones = []; s.volts = []; s.fruits = []; s.blocks = []; s.cages = []; s.mballs = []; s.flames = [];
  s.x = s.stage.arenaX + ME.screen - 2;
  w.adv(300);
  assert.ok(s.boss && w.said().includes('⛏️ 로켓단 드릴 탱크가 나타났다!'));
  s.boss.nextAt = 1e12;
  s.boss.hp = 2;
  s.ability = 'water';
  w.down('R', 5);
  w.adv(100);
  w.up(5);
  w.adv(900);
  assert.ok(s.win);
  assert.ok(w.said().includes('효과가 굉장했다!'));
  w.adv(3000);
  await w.flush();
  assert.deepEqual([w.st.over.quit, w.st.over.win, w.st.over.land, w.st.over.line], [false, true, { id: 'fire', v: 2 }, '🌋 화산 🏅!']);
});

// ───────────────────── 그림·CSS · 아이 글 · 이름 ─────────────────────
test('🎨 CSS·그림 (🌋 판): .gs-field.is-w-fire 덩이 · 🌋 규칙에 끝없는 움직임·filter·큰 놀이판 선택자 없음 · 글 색 덮어쓰기 넷 · 배지 테두리 · 움직임 줄이기에 김 · 쏙쏙 그림에 id 없음 · 💧 그림', () => {
  const css = read('css/style.css');
  assert.match(css, /\.gs-field\.is-w-fire \{ background-color: #8f2d14; background-image: linear-gradient\(180deg, #3a130c 0%/);
  assert.match(css, /\.gs-field\.is-w-fire::before \{ content: ''; position: absolute;/);
  const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);
  const mine = rules.filter(([sel]) => /is-w-fire|gs-flame|gs-fl-/.test(sel));
  assert.ok(mine.length >= 15, `🌋 규칙 ${mine.length}`);
  for (const [sel, body] of mine) {
    assert.ok(!/infinite|filter|will-change/.test(body), sel);
    assert.ok(!/\.gm\.is-play|\.gm-stage\[data-game|body\.is-gaming/.test(sel), sel);
  }
  for (const [k, c] of [['', '#fff'], ['.is-big', '#ffe066'], ['.is-zap', '#fff3bf'], ['.is-great', '#fff']]) {
    assert.ok(mine.some(([sel, body]) => sel === `.gs-field.is-w-fire ~ .gd-fx .gd-fly${k}` && new RegExp(`color: ${c};`).test(body)), `글 색 ${k} ${c}`);
  }
  // 모습 짝 — 켜짐=큰 불 · 곧 꺼짐=흐린 불 · 곧 켜짐=점선 · 💧=물웅덩이 · 끔=김 (짝이 바뀌면 그림 ≠ 판정)
  assert.ok(mine.some(([sel, body]) => sel === '.gs-flame.is-on .gs-fl-on, .gs-flame.is-dim .gs-fl-dim, .gs-flame.is-warm .gs-fl-warm, .gs-flame.is-wet .gs-fl-wet, .gs-flame.is-out .gs-fl-steam' && /display: inline;/.test(body)), '모습 짝');
  assert.ok(mine.some(([sel, body]) => sel === '.gs-flame.is-on .gs-fl-slit, .gs-flame.is-dim .gs-fl-slit, .gs-flame.is-warm .gs-fl-slit' && /stroke: #ff922b;/.test(body)), '켜질 수 있는 동안 쇠창살 틈 주황');
  assert.ok(rules.some(([sel, body]) => sel === '.gs-boss .gs-boss-type.is-t-fire' && body.includes('#f76707')), '🔥 배지 테두리');
  assert.ok(rules.some(([sel, body]) => sel.includes('.gs-flame.is-out .gs-fl-steam') && sel.includes('.gs-me-ball svg') && /animation: none/.test(body)), '움직임 줄이기');
  assert.ok(!/\sid="/.test(read('js/gamessok.js')), '쏙쏙 그림에 id 없음(같은 id가 여럿이면 하나를 지울 때 다른 그림이 깨진다)');
  assert.ok(ART.water.includes('viewBox="0 0 40 30"') && !/animation/.test(ART.water), '💧 8×6칸 그림 · 움직임 없음');
  assert.match(read('js/gamessok.js'), /const FLAME_SVG = '<svg viewBox="0 0 20 80"/);
});

test('🧒 아이 글 · 📤 · 이름 (🌋 판): 「🌋 화산 🏅!」 · 🌊를 처음 끝내면 「🌋 화산이 열렸어요!」 · 🆕 🌋 · 셈 글 없음 · 📤 다녀온 땅 🌿🌊🌋 · 원작 불·물 이름 없음', () => {
  assert.equal(ssokEndLine('fire', true), '🌋 화산 🏅!');
  assert.equal(ssokEndLine('sea', false, 'fire'), '🌋 화산이 열렸어요!');
  assert.equal(ssokEndLine('fire', true, null), '🌋 화산 🏅!');
  const two = ssokProgress({ ssokgrass: 1, ssoksea: 1, ssokv: 1 });
  assert.equal(ssokFresh(two), '🆕 🌋');
  assert.equal(ssokPickLand(two, 7), 'fire');
  const w = ssokWorld('fire');
  for (const txt of [w.appear, w.pitSay, ssokEndLine('fire', true), ssokEndLine('sea', true, 'fire'), ssokFresh(two).replace('🆕', '')]) assert.ok(!/\d|남은|몇 번|다음은|\//.test(txt), txt);
  const d = ssokDayDelta({ id: 'fire', v: 2 });
  assert.deepEqual(d, { ssokPlays: 1, ssokLands: ['fire'], ssokWins: 1, ssokMedals: ['fire'] });
  assert.equal(ssokDayLine({ ssokPlays: 3, ssokWins: 1, ssokLands: ['fire', 'grass', 'sea'], ssokMedals: ['fire'] }), '🌀 쏙쏙 3판(🏅 1) · 다녀온 땅 🌿🌊🌋 · 🏅 🌋');
  assert.ok(read('js/upload.js').includes('(🌿 풀밭 · 🌊 바다 · 🌋 화산 …)'));
  // 원작 불·물 세계 이름(기본안 규칙 조사 3-4) — 「대포」는 「물대포」가 걸려 「도화선」만 · mouthful은 엔진이 쓰는 낱말이라 뺌
  const BAD = /hot\s?head|\bflamer\b|burnin'?\s?leo|\bgalbo\b|pyribbit|grand\s?doomer|water\s?(crown|balloon)|도화선/i;
  const css = read('css/style.css').split('\n').filter((l) => /gs-|is-w-/.test(l)).join('\n');
  for (const [name, txt] of [['ssokworld', read('js/ssokworld.js')], ['gamessok', read('js/gamessok.js')], ['css', css]]) assert.ok(!BAD.test(txt), name);
});

test('🛡️ 손으로 만든 판 (🌋 판): 불기둥 목록이 없어도(옛 상태·시험이 만든 상태) 걸음·💧가 깨지지 않는다', () => {
  const s = lane(['vent']);
  delete s.flames;
  s.ability = 'water';
  squirt(s);
  assert.doesNotThrow(() => play(s, 3000));
  assert.ok(s.last >= 3000);
});
