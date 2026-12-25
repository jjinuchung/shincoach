// 🌀 v483 태풍 섬 — 나룻배로 가는 둘째 섬 · 돌풍·회오리·번개 구름 · 높은 절벽 · 돌탑 괴물 와르르 · 하늘 종(그날만 잠잠) · 두 섬 지도 · 📤 줄
// (12-25 아버님 「바람섬 맨 끝 나룻배로 … 태풍섬 · 더 어렵게 · 바위 괴물」) — node --test tests/storm483.test.js
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SHELLS, CAVES, DONES, SPOTS, DAILY_CAVES, SET, GIANT_HP, isleOf, mergeIsle, doneRule, caveRule, caveOpen, spotRule, shellRule, stormCalm, fruitsOf, pendingPicks, isleDayLine, ISLE_DAY } from '../js/isle.js';
import {
  WALK, WALK_T, CLIMB_T, PUSH_T, GUST, BOLT, NEAR, VW, walkOf, climbOf, isleIdOf, gustAt, colsAt, colIn, boltsAt, groundAt, landAt, walkStart, stepWalk, hop, doorAt, spotAt, atCliff,
  climbStart, stepClimb, climbDir, ledgeAt, pushStart, pushMove, pushDone,
} from '../js/isleworld.js';
import { emptyDaily } from '../js/db.js';

void fakeIdb;
const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const body = (s, head) => { const i = s.indexOf(head); assert.ok(i >= 0, head); return s.slice(i, s.indexOf('\n}\n', i)); };
const T = new Date(2026, 11, 25, 15, 0, 0).getTime();
const DAY = Math.floor(Date.UTC(2026, 11, 25) / 86400000);
const T2 = new Date(2026, 11, 26, 9, 0, 0).getTime();
const DT = 1 / 60;
const t_ = (l) => l.filter((s) => s.startsWith('t_'));
const prof = (isle = {}, extra = {}) => ({ caught: { 25: 1, 4: 1 }, mons: {}, partner: 25, isle, ...extra });

test('🗺️ 두 섬 자료가 따로 — 자리·문은 땅 위 · 조개 여덟이 모두 주울 자리가 있음 · 바람 섬은 그대로', () => {
  assert.equal(walkOf('t'), WALK_T);
  assert.equal(walkOf('w'), WALK);
  assert.equal(walkOf('mars'), WALK);
  assert.equal(climbOf('t'), CLIMB_T);
  assert.equal(isleIdOf('t_bell'), 't');
  assert.equal(isleIdOf(''), 'w');
  assert.deepEqual(Object.keys(WALK_T.spots).sort(), t_(SPOTS).sort());
  for (const [id, x] of Object.entries(WALK_T.spots)) assert.notEqual(groundAt(x, WALK_T), null, id);
  for (const [id, x] of Object.entries(WALK_T.doors)) assert.equal(WALK_T.spots[id], x, id);
  assert.deepEqual([...Object.keys(WALK_T.shells), ...Object.keys(WALK_T.sky), ...Object.keys(CLIMB_T.shells), ...t_(CAVES), 't_giant', 't_bell'].sort(), t_(SHELLS).sort());
  assert.equal(t_(SHELLS).length, SET * 2);
  const xs = Object.values(WALK_T.spots).sort((a, b) => a - b);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] > NEAR.spot * 2, '자리끼리 안 겹침');
  for (const [id, s] of Object.entries(CLIMB_T.shells)) assert.ok(ledgeAt(s.x, s.y, CLIMB_T), `${id} 턱 위`);
  const P = walkStart('t_bell');
  assert.equal(P.isle, 't');
  assert.equal(doorAt(P), 't_bell');
  assert.equal(spotAt(P), 't_bell');
  assert.equal(doorAt(walkStart('w_dock')), 'w_dock');
  assert.equal(walkStart('t_nope').x, WALK_T.spots.t_dock);
});

test('💨 돌풍 — 박자가 늘 같다(잠잠 → 조짐 → 붊) · 걷기는 앞으로만 느려짐 · 날면 뒤로 밀림', () => {
  assert.deepEqual(gustAt(1), { warn: false, k: 0 });
  assert.deepEqual(gustAt(GUST.warn + 0.1), { warn: true, k: 0 });
  assert.equal(gustAt(GUST.blow + 1).k, 1);
  assert.deepEqual(gustAt(1 + GUST.cycle * 3), gustAt(1));
  assert.ok(GUST.blow - GUST.warn >= 1, '아이가 알아챌 조짐이 1초는 있다');
  const dist = (s, gust) => { const P = walkStart('t_cave1'); const x0 = P.x; for (let t = 0; t < 1; t += DT) stepWalk(P, s, DT, { st: 100, stMax: 100, gust }); return P.x - x0; };
  assert.ok(dist(1, 1) < dist(1, 0) * 0.6 && dist(1, 1) > 0, '맞바람');
  assert.ok(Math.abs(dist(-1, 1) - dist(-1, 0)) < 1e-9, '돌아갈 땐 그대로');
  const fly = (gust) => { const P = walkStart('t_top'); P.x = 2690; hop(P, false, 0); for (let t = 0; t < 2; t += DT) stepWalk(P, 0.5, DT, { st: 100, stMax: 100, t: 0, gust }); return P.x; };
  assert.ok(fly(1) < fly(0) - 100);
});

test('🧗 높은 절벽 — 돌풍 때 손을 떼면 기력 100으로 구간마다 언제 떠나도 닿고 · 막 오르면 자주 미끄러짐 · 매끈한 바위는 덩굴', () => {
  const goals = [[840, 2360], [560, 1810], [860, 1250], [1020, 250]];
  const from = [[CLIMB_T.start, CLIMB_T.ground], [840, 2360], [560, 1810], [1020, 1250]];
  goals.forEach(([gx, gy], g) => assert.ok(g === 3 || ledgeAt(gx, gy, CLIMB_T), `구간 ${g + 1} 턱`));
  const go = (g, careful, t0, vine = true) => {
    const P = climbStart('t');
    const [gx, gy] = goals[g];
    [P.x, P.y] = from[g];
    const ctx = { st: 100, stMax: 100, vine, rain: true, rnd: () => 0 };
    let t = t0;
    for (let i = 0; i < 3600; i++) {
      t += DT;
      ctx.gust = gustAt(t).k;
      const e = stepClimb(P, careful && ctx.gust > 0 ? null : climbDir(P, gx, gy - 200), DT, ctx);
      if (e.slid) return false;
      if (P.y <= gy + 1) return true;
    }
    return false;
  };
  for (let g = 0; g < 4; g++) {
    let blind = 0;
    for (let k = 0; k < 30; k++) { assert.ok(go(g, true, k * 0.3), `살피면 닿음 구간 ${g + 1} · 출발 ${k * 0.3}`); if (go(g, false, k * 0.3)) blind += 1; }
    if (g < 3) assert.ok(blind < 20, `막 오르면 어렵다 구간 ${g + 1}: ${blind}/30`);
  }
  assert.equal(go(3, true, 0, false), false, '덩굴 없이는 꼭대기에 못 닿음');
  // 매달려만 있으면 돌풍에도 그대로 · 바위 턱 위에서는 안 밀림
  const P = climbStart('t');
  P.y = 2600;
  const ctx = { st: 60, stMax: 100, gust: 1, rain: true };
  for (let i = 0; i < 120; i++) stepClimb(P, null, DT, ctx);
  assert.deepEqual([P.x, P.y, ctx.st], [CLIMB_T.start, 2600, 60]);
  const Q = climbStart('t');
  for (let i = 0; i < 60; i++) stepClimb(Q, { x: 1, y: 0 }, DT, { st: 100, stMax: 100, gust: 1 });
  assert.ok(Math.abs(Q.x - CLIMB_T.start - 95) < 2, '턱(땅) 위에서는 돌풍이 안 밂');
});

test('🌪️ 회오리는 좌우로 움직이고 아이를 데려감 · ⛈️ 번개 구름에 닿으면 아래로(쉬는 동안 다시 안 닿음) · 잠잠한 날엔 구름 없음', () => {
  assert.equal(colsAt(WALK, { fire: false }).length, 0);
  assert.equal(colsAt(WALK, { fire: true }).length, 1);
  assert.equal(boltsAt(WALK, 3).length, 0);
  const a = colsAt(WALK_T, { t: 0 });
  assert.equal(a.length, 2);
  assert.notEqual(a[0].x1, colsAt(WALK_T, { t: 2 })[0].x1);
  for (const [i, land] of [[0, 'rock'], [1, 'rock2']]) for (let t = 0; t < 30; t += 0.3) { const c = colsAt(WALK_T, { t })[i]; assert.equal(landAt((c.x1 + c.x2) / 2, WALK_T), land, '바위섬 위에서만 돈다'); }
  // 올라타면 꼭대기까지
  const P = walkStart('t_rock');
  P.x = WALK_T.cols[0].x;
  const ctx = { st: 100, stMax: 100, t: 0 };
  assert.ok(hop(P, false, 0));
  assert.equal(P.vx, 0);
  let min = 999;
  for (let i = 0; i < 60 * 5; i++) { ctx.t += DT; stepWalk(P, 0, DT, ctx); min = Math.min(min, P.y); }
  assert.ok(min <= WALK_T.cap + 6, `꼭대기까지 ${min}`);
  const zap = (clear) => {
    const b = boltsAt(WALK_T, 0)[0];
    const Q = walkStart('t_top');
    Q.x = b.x - 60; Q.y = b.y + 100; Q.st = 'glide'; Q.vx = 120;
    const c = { st: 100, stMax: 100, t: 0, clear };
    let n = 0;
    for (let i = 0; i < 60; i++) if (stepWalk(Q, 0.3, DT, c).zap) n += 1;
    return { n, y: Q.y - b.y - 100, st: c.st };
  };
  const z = zap(false);
  assert.equal(z.n, 1, '한 번만');
  assert.ok(z.y > zap(true).y + 60, '아래로 밀림');
  assert.ok(z.st < 100 - BOLT.st);
  assert.equal(zap(true).n, 0);
});

test('🪁 바다 건너기 — 막 누르면 가끔 빠지지만 어떤 박자에도 막다른 길은 아님 · 빠지면 뛰어내린 곳으로', () => {
  const fly = (x0, s, t0, stop) => {
    const P = walkStart('t_top');
    P.x = x0;
    P.y = groundAt(x0, WALK_T);
    P.home = { x: P.x, y: P.y };
    const ctx = { st: 100, stMax: 100, t: t0 };
    let gone = false;
    for (let i = 0; i < 60 * 60; i++) {
      ctx.t += DT;
      ctx.gust = gustAt(ctx.t).k;
      if (!gone) { if (P.y < 300 || colIn(WALK_T, P.x, ctx)) { hop(P, false, ctx.t); gone = true; } else continue; }
      const e = stepWalk(P, P.y < 590 && x0 > 3000 && !P.colDone && P.x < x0 + 200 ? 0 : s, DT, ctx);
      if (e.landed) return e.landed;
      if (e.rescued) { assert.deepEqual([P.x, P.y], [P.home.x, P.home.y]); return 'sea'; }
    }
    return '?';
  };
  for (const [x0, need] of [[2690, ['rock', 'rock2', 'far']], [WALK_T.cols[0].x, ['rock2', 'far']], [WALK_T.cols[1].x, ['far']]]) {
    let ok = 0;
    let n = 0;
    for (const s of [0.3, 0.5, 1]) for (let k = 0; k < 12; k++) { n += 1; if (need.includes(fly(x0, s, k * 1.7))) ok += 1; }
    assert.ok(ok >= n * 0.3, `${x0}에서 ${ok}/${n} — 몇 번 해 보면 건넘`);
    assert.ok(ok < n * 0.95, `${x0}에서 ${ok}/${n} — 거저는 아님`);
  }
});

test('🗿 와르르가 비켜 주기 전에는 못 지나감 · 비켜 주면 절벽까지', () => {
  const G = WALK_T.giant;
  assert.ok(G.wake < G.block && G.block < G.x && G.x < WALK_T.cliff.x);
  assert.ok(WALK_T.spots.t_giant + NEAR.spot < G.wake + 40, '지도 자리에서 바로 깨지 않는다');
  assert.ok(WALK_T.spots.t_giant < G.wake);
  const P = walkStart('t_giant');
  for (let i = 0; i < 300; i++) stepWalk(P, 1, DT, { st: 100, stMax: 100, block: G.block });
  assert.equal(P.x, G.block);
  assert.equal(P.wall, true);
  for (let i = 0; i < 600; i++) stepWalk(P, 1, DT, { st: 100, stMax: 100, block: 0 });
  assert.ok(atCliff(P));
  assert.equal(GIANT_HP, 5);
});

test('🧩 바위 셋 — 풀 수 있고 바람 섬 것보다 길다', () => {
  const G0 = pushStart(PUSH_T);
  assert.equal(G0.rocks.length, 3);
  assert.equal(G0.plates.length, 3);
  assert.ok(PUSH_T.every((r) => r.length === PUSH_T[0].length));
  // 찾아 둔 답을 그대로 걷는다 — 답은 너비 우선으로 구한 가장 짧은 길
  const key = (G) => (G.me[1] * 8 + G.me[0]) + '|' + G.rocks.map((r) => r[1] * 8 + r[0]).sort((a, b) => a - b).join();
  const seen = new Set([key(G0)]);
  let q = [G0];
  let found = null;
  while (q.length && !found) {
    const nq = [];
    for (const G of q) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const N = pushMove(G, dx, dy);
        if (N === G) continue;
        const k = key(N);
        if (seen.has(k)) continue;
        seen.add(k);
        if (pushDone(N)) { found = N; break; }
        nq.push(N);
      }
      if (found) break;
    }
    q = nq;
  }
  assert.ok(found && found.moves > 17 && found.moves <= 50, `가장 짧은 길 ${found && found.moves}`);
});

test('💾 저장 규칙 — 와르르·종은 힘 없이 · 덩굴은 🌿 · 종은 날마다(처음 울린 날은 그대로) · 동굴은 한 번 풀면 늘 · 🍎엔 안 듦', () => {
  assert.deepEqual(t_(DONES), ['t_vine', 't_giant', 't_bell']);
  const p = prof({}, { caught: { 25: 1, 4: 1, 1: 1 } }); // 이상해씨가 있는데 안 데려왔으면 덩굴은 nopower
  assert.equal(doneRule(p, 't_vine', T).why, 'nopower');
  assert.deepEqual(doneRule(p, 't_giant', T), { ok: true, isNew: true, mon: 0 });
  assert.deepEqual(doneRule(p, 't_giant', T2), { ok: true, isNew: false, mon: 0 });
  assert.equal(p.isle.done.t_giant, DAY);
  assert.equal(stormCalm(p.isle, DAY), false);
  assert.deepEqual(doneRule(p, 't_bell', T), { ok: true, isNew: true, mon: 0, rang: true });
  assert.deepEqual(doneRule(p, 't_bell', T), { ok: true, isNew: false, mon: 0, rang: false });
  assert.equal(stormCalm(p.isle, DAY), true);
  assert.equal(stormCalm(p.isle, DAY + 1), false, '다음 날 태풍이 다시');
  assert.equal(doneRule(p, 't_bell', T2).rang, true);
  assert.equal(p.isle.done.t_bell, DAY);
  assert.equal(p.isle.cday.t_bell, DAY + 1);
  assert.deepEqual(DAILY_CAVES, ['w_cave1', 'w_cave3']);
  assert.equal(caveRule(p, 't_cave1', T).opened, true);
  assert.equal(caveOpen(p.isle, 't_cave1', DAY + 5), true);
  assert.equal(fruitsOf(p.isle, DAY), 0);
  for (const id of t_(SHELLS)) assert.equal(shellRule(p, id, T).ok, true);
  assert.equal(pendingPicks(p.isle), 2);
  spotRule(p, 't_bell', T);
  const back = isleOf(JSON.parse(JSON.stringify(p.isle)));
  assert.deepEqual(back, isleOf(p.isle));
  assert.equal(back.pos.id, 't_bell');
  // 병합 — 종은 늦은 날 · 처음 날은 이른 날
  const a = { cday: { t_bell: DAY }, done: { t_bell: DAY } };
  const b = { cday: { t_bell: DAY + 2 }, done: { t_bell: DAY + 2, t_giant: DAY } };
  for (const m of [mergeIsle(a, b), mergeIsle(b, a)]) { assert.equal(m.cday.t_bell, DAY + 2); assert.equal(m.done.t_bell, DAY); assert.equal(m.done.t_giant, DAY); }
});

test('📤 기록 줄 — 와르르 이김·짐 · 하늘 종 · 그것만 한 날도 줄이 있음 · 하루 칸', () => {
  const e = emptyDaily('2026-12-25');
  for (const k of ['giantW', 'giantL', 'bell']) assert.equal(e[ISLE_DAY[k]], 0, k);
  const fm = (s) => `${Math.round(s / 60)}분`;
  assert.equal(isleDayLine({ ...e, isleGiantW: 1, isleGiantL: 2, isleBell: 1 }, fm), '🏝️ 섬 탐험 0분 · 🌀 와르르 이김·짐 2 · 🔔 하늘 종');
  assert.equal(isleDayLine({ ...e, isleGiantL: 1 }, fm), '🏝️ 섬 탐험 0분 · 🌀 와르르 짐 1');
  assert.match(src('js/upload.js'), /🌀 와르르 = 태풍 섬/);
});

test('🔗 잇기 — 나룻배 · 그림 파일 · sw · 판 · 저장소 판 · 두 섬 지도 · 음악 · 아이 화면 글', () => {
  const v = src('js/isleview.js');
  assert.ok(v.includes("if (door === 'w_dock') return ['⛵ 나룻배 타기', openBoat];"));
  const boat = body(v, 'function openBoat() {');
  assert.ok(boat.includes("travel('t_dock');") && boat.includes("'🏖️ 처음 해변으로'") && boat.includes("travel('w_beach');"), '처음 해변으로도 그대로 간다');
  assert.ok(body(v, 'function actStorm(P) {').includes("travel('w_dock');"), '돌아오는 배');
  assert.ok(body(v, 'function actStorm(P) {').includes('!U.isle.shells.t_giant'), '조개를 안 줍고 나와도 다시');
  assert.ok(v.includes("block: L.giant && !U.isle.done.t_giant ? L.giant.block : 0"));
  const og = body(v, 'async function openGiant() {');
  assert.ok(og.includes('if (!found) { G.hit = GIANT_HP; break; }'), '문제가 없으면 막다른 길이 아니다');
  assert.ok(og.includes('saveGiant(me)') && og.includes('me.log.put({ [ISLE_DAY.giantL]: 1 });'));
  assert.ok(og.includes('me.log.put({ [ISLE_Q[s][0]]: 1, [ISLE_Q[s][1]]: good ? 1 : 0 });'));
  assert.ok(v.includes("const rainNow = () => (U.isleId === 't' ? !stormOff() : U.rain);"));
  assert.ok(v.includes("nextQ(me, id === 't_cave1' ? 3 : id === 'w_cave3' ? 2 : 1);"));
  assert.ok(body(v, 'function openMap(which) {').includes('if (isleIdOf(id) !== isle) continue;'));
  assert.ok(body(v, 'function musicProbe() {').includes("U.sheet === 'giant' ? 't_battle'"));
  assert.match(src('sw.js'), /^ {2}'\.\/js\/islestorm\.js',/m);
  const ver = (re, f) => Number((re.exec(src(f)) || [])[1]);
  assert.ok(ver(/CACHE_VERSION = 'v(\d+)'/, 'sw.js') >= 483 && ver(/APP_VERSION = 'v(\d+)'/, 'js/version.js') >= 483);
  assert.ok(ver(/const DB_VERSION = (\d+);/, 'js/db.js') >= 10, '옛 창이 태풍 섬 기록을 지우지 못하게');
  assert.doesNotMatch(src('js/islestorm.js'), /zelda|젤다|hyrule|하이랄|야생의 숨결/i);
  assert.doesNotMatch(src('js/islestorm.js'), /🪨|🪵/);
  assert.ok(VW === 1333);
});

test('🔬 작은 규칙 — 태풍 섬 덩굴은 🌿 힘 · 돌풍은 옆뿐 아니라 아래로도 밂 · 구름에 닿으면 뒤로 튕김 · 하늘 조개는 손이 닿을 만큼', () => {
  const duo = { caught: { 1: 1, 4: 1 }, partner: 25 }; // 🌿·🔥를 다 가졌으니 파트너가 대신하지 않는다 — 데리고 있는 친구의 타입으로만
  assert.deepEqual(doneRule(prof({ mates: { ids: [4], at: T } }, duo), 't_vine', T), { ok: false, why: 'nopower' });
  assert.equal(doneRule(prof({ mates: { ids: [1], at: T } }, duo), 't_vine', T).mon, 1);
  const up = (gust) => { const P = climbStart('t'); P.y = 2700; for (let i = 0; i < 30; i++) stepClimb(P, { x: 0, y: -1 }, DT, { st: 100, stMax: 100, gust }); return P; };
  assert.ok(up(1).y > up(0).y + 15, '아래로');
  assert.ok(up(1).x < up(0).x - 25, '옆으로');
  const b = boltsAt(WALK_T, 0)[0];
  const Q = walkStart('t_top');
  Q.x = b.x; Q.y = b.y + 100; Q.st = 'glide'; Q.vx = 120;
  assert.equal(stepWalk(Q, 0.3, DT, { st: 100, stMax: 100, t: 0 }).zap, true);
  assert.ok(Q.vx < 0 && Q.x < b.x, '뒤로');
  assert.ok(NEAR.sky >= 60 && NEAR.sky <= 110);
});

test('💾 Codex 354 — 와르르는 마지막 답을 맞힌 그때 적는다(「다음」 전에 나가도) · 종 카드는 자정을 넘기면 새 날로', () => {
  const v = src('js/isleview.js');
  const g = body(v, 'async function openGiant()');
  const on = g.slice(g.indexOf('onAnswer:'), g.indexOf('}, alive);'));
  assert.ok(on.includes('if (G.hit >= GIANT_HP) saving = saveGiant(me);'));
  assert.ok(on.indexOf('saveGiant') < on.indexOf('if (U !== me) return;'));
  assert.ok(g.includes('(await saving) || (await saveGiant(me))'));
  assert.ok(body(v, 'async function saveGiant(me)').includes('r.isNew) me.log.put({ [ISLE_DAY.giantW]: 1 })'), '이김은 한 번만');
  assert.ok(body(v, 'async function saveGiant(me)').includes("r = await isleDone('t_giant');"));
  const b = body(v, 'function openBell()');
  assert.ok(b.includes('clearInterval(tick)') && b.includes('stormOff() !== shown) paint()'));
});
