// 🍳🎵 주방 음악 (v468 · 2026-12-20 아버님 「요리할 때 음악이 없어 밋밋」 → 기본안 「통통 튀는 요리 놀이 · 손놀이 때 신나게 · 음악 먼저」)
// 곡 원고(마디마다 4박 · 음 범위 · F장조) · 장면마다 악기(고르기 ↔ 요리 중) · 떨림·압축기 없음 · 크기 · 틀고 멈추기(가짜 소리 장치) · 기록 · 잇기
// node --test tests/kitchenmusic468.test.js
import { fakeIdb } from './fakeidb.js'; // ★ db.js보다 먼저
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COOK_SONG, ARRANGE, SCENES, arrangeFor, barSec, parseMelody, barEvents, noteFreq, LEVEL, scheduleBar, makeBus, noiseData } from '../js/cooksong.js';
import { getDaily, emptyDaily } from '../js/db.js';
import { usageFiles } from '../js/upload.js';
import { PLACES } from '../js/usage.js';

void fakeIdb;
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

// ───────────────────── 가짜 오디오 (minigame335와 같은 틀 — 진짜 브라우저처럼 잘못된 예약은 던진다) ─────────────────────
class Param {
  constructor(v = 0) { this.value = v; this.ev = []; }
  #chk(v, t) { if (!Number.isFinite(v) || !Number.isFinite(t) || t < 0) throw new RangeError(`bad automation ${v} @ ${t}`); }
  setValueAtTime(v, t) { this.#chk(v, t); this.ev.push(['set', v, t]); return this; }
  linearRampToValueAtTime(v, t) { this.#chk(v, t); this.ev.push(['lin', v, t]); return this; }
  exponentialRampToValueAtTime(v, t) { this.#chk(v, t); if (!(v > 0)) throw new RangeError('exp ramp to non-positive'); this.ev.push(['exp', v, t]); return this; }
  setTargetAtTime(v, t, c) { this.#chk(v, t); if (!(c > 0)) throw new RangeError('time constant'); this.ev.push(['target', v, t, c]); return this; }
  cancelScheduledValues(t) { this.ev.push(['cancel', 0, t]); return this; }
  cancelAndHoldAtTime(t) { this.#chk(0, t); this.ev.push(['hold', 0, t]); return this; }
}
function node(kind) {
  return { kind, out: [], cut: false, connect(n) { this.out.push(n); return n; }, disconnect() { this.cut = true; } };
}
class FakeCtx {
  constructor() { this.currentTime = 0; this.sampleRate = 8000; this.state = 'running'; this.destination = node('dest'); this.oscs = []; this.gains = []; this.srcs = []; this.filters = []; }
  createGain() { const n = node('gain'); n.gain = new Param(1); this.gains.push(n); return n; }
  createOscillator() {
    const n = node('osc');
    Object.assign(n, { frequency: new Param(440), detune: new Param(0), type: 'sine', t0: null, t1: null, stops: 0 });
    n.start = (t) => { if (n.t0 !== null) throw new Error('start twice'); n.t0 = t; };
    n.stop = (t) => { n.t1 = t; n.stops += 1; };
    this.oscs.push(n);
    return n;
  }
  createBufferSource() {
    const n = node('src');
    Object.assign(n, { buffer: null, loop: false, t0: null, t1: null, stops: 0 });
    n.start = (t) => { if (n.t0 !== null) throw new Error('start twice'); n.t0 = t; };
    n.stop = (t) => { n.t1 = t; n.stops += 1; };
    this.srcs.push(n);
    return n;
  }
  createBiquadFilter() { const n = node('filter'); n.frequency = new Param(350); n.Q = new Param(1); n.type = 'lowpass'; this.filters.push(n); return n; }
  createBuffer(ch, len, rate) { const d = Array.from({ length: ch }, () => new Float32Array(len)); return { numberOfChannels: ch, length: len, sampleRate: rate, getChannelData: (c) => d[c] }; }
  resume() { this.state = 'running'; return Promise.resolve(); }
}

// ───────────────────── 곡 원고 ─────────────────────

test('🎼 「보글보글 주방」 — F장조 112 · 16마디 · 마디마다 4박 · 음 꼴 · 멜로디는 A4~C6 · 베이스는 낮게 · 화음 음 셋', () => {
  assert.deepEqual([COOK_SONG.id, COOK_SONG.title, COOK_SONG.bpm, COOK_SONG.bars.length], ['kitchen', '보글보글 주방', 112, 16]);
  const F = (n) => noteFreq(n);
  COOK_SONG.bars.forEach(([chord, mel], i) => {
    const m = parseMelody(mel);
    assert.ok(m.length > 0, `${i + 1}마디 멜로디 꼴`);
    assert.ok(near(m.reduce((a, n) => a + n.beats, 0), 4), `${i + 1}마디 4박`);
    for (const n of m.filter((x) => x.note !== 'r')) assert.ok(F(n.note) >= F('A4') - 0.01 && F(n.note) <= F('C6') + 0.01, `${i + 1}마디 ${n.note}`);
    const t = chord.split(/\s+/);
    assert.equal(t.length, 4, `${i + 1}마디 화음 꼴`);
    assert.ok(t.every((x) => F(x) > 0), `${i + 1}마디 음 이름`);
    assert.ok(F(t[0]) < F('D3'), `${i + 1}마디 베이스는 낮게`);
  });
  // F장조 — 멜로디에 반음 올림(#)이 없다 · 내림은 Bb만
  const notes = COOK_SONG.bars.flatMap(([, mel]) => parseMelody(mel).map((x) => x.note)).filter((n) => n !== 'r');
  assert.equal(notes.some((n) => n.includes('#')), false);
  assert.deepEqual([...new Set(notes.filter((n) => n.includes('b')).map((n) => n[0]))], ['B']);
  assert.ok(near(barSec(), 60 / 112 * 4));
  assert.deepEqual(parseMelody('C5:1 X:1'), []);
  assert.equal(noteFreq('H4'), 0);
});

test('🎻 장면마다 부르는 법 — 고르기: 마림바 · 2·4박 우쿨렐레 · 쿵(뿌리)짝(5도) 베이스 / 요리 중: + 작은 종 · 8분 우쿨렐레 · 통통 베이스 · 셰이커 · 딱딱이', () => {
  assert.deepEqual(SCENES, ['prep', 'cook']);
  assert.equal(arrangeFor('모름'), ARRANGE.prep);
  for (let i = 0; i < 16; i++) {
    const p = barEvents('prep', i);
    const c = barEvents('cook', i);
    const kinds = (es) => [...new Set(es.map((e) => e.v))].sort();
    assert.deepEqual(kinds(p), ['bass', 'marimba', 'uke'], `${i + 1}마디 고르기`);
    assert.deepEqual(kinds(c), ['bass', 'block', 'glock', 'marimba', 'shaker', 'uke'], `${i + 1}마디 요리 중`);
    const mel = (es) => es.filter((e) => e.v === 'marimba').map((e) => [e.f, e.at, e.d]);
    assert.deepEqual(mel(c), mel(p), '멜로디는 그대로 — 악기만 더한다');
    assert.deepEqual(c.filter((e) => e.v === 'glock').map((e) => e.f), c.filter((e) => e.v === 'marimba').map((e) => e.f * 2), '작은 종은 옥타브 위');
    assert.equal(p.filter((e) => e.v === 'uke').length, 6, '2·4박에 화음 셋');
    assert.deepEqual([...new Set(p.filter((e) => e.v === 'uke').map((e) => Math.floor(e.at)))], [1, 3], '「짝」은 2·4박(쿵짝)');
    assert.deepEqual([...new Set(c.filter((e) => e.v === 'uke').map((e) => Math.floor((e.at % 1) * 10) / 10))], [0.5], '요리 중엔 8분 뒷박(긁는 차이 0.03박은 안에)');
    assert.equal(c.filter((e) => e.v === 'uke').length, 12, '8분 뒷박 넷에 화음 셋');
    assert.equal(p.filter((e) => e.v === 'bass').length, 2);
    assert.equal(c.filter((e) => e.v === 'bass').length, 8);
    assert.equal(c.filter((e) => e.v === 'shaker').length, 8);
    assert.deepEqual(c.filter((e) => e.v === 'block').map((e) => e.at), [1, 3]);
    for (const e of [...p, ...c]) assert.ok(e.at >= 0 && e.at < 4 && e.d > 0, `${i + 1}마디 박 안`);
  }
  assert.deepEqual(barEvents('prep', 16), barEvents('prep', 0), '곡 끝이면 처음으로');
  assert.deepEqual(barEvents('prep', -1), barEvents('prep', 15));
});

test('🔇 떨림 없음 · 압축기 없음 · 크기 — 음높이는 한 번만 · 어긋난 튜닝 없음 · 가장 큰 한 소리도 효과음보다 작게 · 잡음은 되풀이 없음', () => {
  const ctx = new FakeCtx();
  const bus = makeBus(ctx, ctx.destination); // 압축기를 쓰면 가짜 장치에 그 함수가 없어 던진다
  for (const sc of SCENES) for (let i = 0; i < 16; i++) scheduleBar(ctx, bus, sc, i, 0.1 + i);
  assert.ok(ctx.oscs.length > 500);
  for (const o of ctx.oscs) {
    assert.equal(o.frequency.ev.length, 1, '음높이는 처음에 한 번 — 비브라토 없음');
    assert.equal(o.frequency.ev[0][0], 'set');
    assert.ok(o.t1 > o.t0, '멈출 때가 정해짐');
  }
  assert.equal(ctx.oscs.some((o) => o.detune.ev.length), false, '어긋난 튜닝 없음(웅웅 울림 없이)');
  assert.equal(ctx.srcs.filter((x) => x.loop).length, 0, '늘 도는 잡음 없음');
  assert.ok(ctx.srcs.length > 0 && ctx.srcs.every((x) => x.t1 - x.t0 < 0.1), '셰이커는 짧게');
  assert.ok(0.18 * 1.2 * Math.max(...Object.values(LEVEL)) < 0.14, '효과음 한 음(0.14)보다 작게');
  // 재어 맞춘 크기(measure468 — 고르기 RMS 0.018 = 섬 들판 · 요리 중 0.022 ≈ 게임기 0.023) — 멜로디가 가장 크고 반주는 작게
  assert.equal(Math.max(...Object.values(LEVEL)), LEVEL.marimba);
  assert.ok(LEVEL.marimba <= 0.3 && LEVEL.bass <= 0.2 && LEVEL.uke <= 0.07, JSON.stringify(LEVEL));
  // xorshift32 — 0.22초(48kHz 1만 남짓)마다 되풀이되던 옛 식이 아니다
  const d = noiseData(24000);
  let same = 0;
  for (let i = 0; i < 2000; i++) if (d[i] === d[i + 10560]) same++;
  assert.ok(same < 5, '되풀이 없음');
  assert.ok(Math.min(...d) >= -1 && Math.max(...d) < 1);
});

// ───────────────────── 틀고 멈추기 (cookbgm.js) ─────────────────────

const mem = new Map();
const docL = {};
const winL = {};
let mb;
let sfx;
before(async () => {
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
  mem.set('shincoach.cookMusicPos', '6'); // 지난번에 7마디에서 끊겼다
  globalThis.window = { AudioContext: FakeCtx, addEventListener: (t, fn) => { winL[t] = fn; } };
  globalThis.document = { hidden: false, addEventListener: (t, fn) => { docL[t] = fn; } };
  await getDaily('2000-01-01');
  sfx = await import('../js/sfx.js');
  mb = await import('../js/cookbgm.js');
  mb.COOK_BGM.tick = 0; // 저절로 돌지 않게 — cookMusicTick을 직접 부른다
});
const ctxNow = () => sfx.audioContext();
const masters = (ctx) => ctx.gains.filter((g) => g.out[0] === ctx.destination);
let scene = 'prep';
let closed = false;
const probe = () => (closed ? null : { scene });
const todayKey = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const settle = () => new Promise((r) => setTimeout(r, 30));

test('🎵 창이 없으면 조용 · 열면 고르기 장면 — 지난번 끊긴 4마디 덩이 처음부터 · 천천히 들어옴', () => {
  assert.equal(mb.cookMusicBlock(), 'idle');
  assert.equal(mb.cookMusicState().playing, false);
  mb.cookMusicStart(probe);
  const s = mb.cookMusicState();
  assert.deepEqual([s.open, s.playing, s.scene, s.timer], [true, true, 'prep', false]);
  assert.equal(s.pos, 5, '7마디(6)에서 끊겼으면 5마디(4)부터 — 한 마디를 예약해 다음은 5');
  const ctx = ctxNow();
  const ms = masters(ctx);
  assert.equal(ms.length, 1, '음악 길 하나');
  assert.deepEqual(ms[0].gain.ev.slice(0, 2).map((e) => e[0]), ['set', 'exp']);
  assert.ok(near(ms[0].gain.ev[1][1], mb.COOK_BGM.volume) && near(ms[0].gain.ev[1][2] - ms[0].gain.ev[0][2], mb.COOK_BGM.fadeIn));
});

test('🍳 손놀이 — 다음 마디부터 요리 중 악기(새로 틀지 않음 · 곡 자리 그대로) · 끝나면 다시 고르기', () => {
  const ctx = ctxNow();
  const m0 = masters(ctx).length;
  const pos0 = mb.cookMusicState().pos;
  scene = 'cook';
  const s0 = ctx.srcs.length;
  ctx.currentTime += barSec();
  mb.cookMusicTick();
  assert.equal(mb.cookMusicState().scene, 'cook');
  assert.equal(masters(ctx).length, m0, '새 길을 안 만든다 — 곡이 끊기지 않는다');
  assert.equal(mb.cookMusicState().pos, (pos0 + 1) % 16, '다음 마디');
  assert.ok(ctx.srcs.length > s0, '셰이커가 들어옴');
  scene = 'prep';
  const s1 = ctx.srcs.length;
  ctx.currentTime += barSec();
  mb.cookMusicTick();
  assert.equal(mb.cookMusicState().scene, 'prep');
  assert.equal(ctx.srcs.length, s1, '고르기엔 셰이커 없음');
  // 타이머가 오래 멈췄다 돌면 — 놓친 마디를 쌓지 않는다
  const o0 = ctx.oscs.length;
  ctx.currentTime += 60;
  mb.cookMusicTick();
  assert.ok(ctx.oscs.length - o0 < 60, '한 마디 남짓만');
});

test('🎵 창 닫힘(probe null) · 🎵 끄기·켜기(기억·기록) · ⚙ 이벤트 배경음악 끔 · 앱을 내림 · 소리 장치 잠듦 · 닫기 · 저장소 막힘', async () => {
  const ctx = ctxNow();
  closed = true;
  mb.cookMusicTick();
  assert.equal(mb.cookMusicBlock(), 'over');
  assert.equal(mb.cookMusicState().playing, false);
  closed = false;
  mb.cookMusicTick();
  assert.equal(mb.cookMusicState().playing, true);
  assert.equal(mb.toggleCookMusic(), false);
  assert.equal(mem.get('shincoach.cookMusicOn'), '0');
  assert.equal(mb.cookMusicBlock(), 'off');
  assert.equal(mb.cookMusicState().playing, false);
  assert.equal(mb.cookMusicOn(), false);
  assert.equal(mb.toggleCookMusic(), true);
  assert.equal(mb.cookMusicState().playing, true);
  await settle();
  let d = await getDaily(todayKey());
  assert.equal(d.cookMusicOff, 1);
  assert.equal(d.cookMusicOn, 1);
  assert.ok(d.cookMusicSec >= 60, '📤 들린 초(소리 장치 시계)');
  mem.set('shincoach.settings', JSON.stringify({ bgm: false }));
  mb.cookMusicStart(probe); // 다시 열면 바로 다시 읽음
  assert.equal(mb.cookMusicAllowed(), false);
  assert.equal(mb.cookMusicBlock(), 'setting');
  assert.equal(mb.cookMusicState().playing, false);
  mem.set('shincoach.settings', JSON.stringify({ bgm: true }));
  mb.cookMusicStart(probe);
  assert.equal(mb.cookMusicState().playing, true);
  document.hidden = true;
  docL.visibilitychange();
  assert.equal(mb.cookMusicState().playing, false);
  mb.cookMusicTick();
  assert.equal(mb.cookMusicBlock(), 'hidden');
  document.hidden = false;
  mb.cookMusicTick();
  assert.equal(mb.cookMusicState().playing, true);
  ctx.state = 'suspended';
  mb.cookMusicTick();
  assert.equal(mb.cookMusicState().playing, false);
  ctx.state = 'running';
  mb.cookMusicTick();
  const live = masters(ctx).at(-1);
  mb.cookMusicStop();
  mb.cookMusicStop();
  const s = mb.cookMusicState();
  assert.deepEqual([s.open, s.playing, s.timer], [false, false, false]);
  assert.equal(mb.cookMusicBlock(), 'idle');
  assert.ok(live.gain.ev.some((e) => e[0] === 'exp' && e[1] <= 0.0001), '닫으면 천천히 빠짐');
  assert.equal(mem.get('shincoach.cookMusicPos'), String(s.pos), '자리는 기억');
  const ls = globalThis.localStorage;
  globalThis.localStorage = { getItem() { throw new Error('막힘'); }, setItem() { throw new Error('막힘'); } };
  try {
    assert.doesNotThrow(() => { mb.cookMusicStart(probe); ctx.currentTime += 3; mb.cookMusicTick(); mb.toggleCookMusic(); mb.toggleCookMusic(); mb.cookMusicStop(); });
  } finally { globalThis.localStorage = ls; }
});

test('📤 🍳🎵 줄 — 들린 시간 · 끈 수 · 다시 켠 수 · 하루 칸 · 읽는 법', () => {
  const e = emptyDaily('2026-12-20');
  for (const k of ['cookMusicSec', 'cookMusicOff', 'cookMusicOn']) assert.equal(e[k], 0, k);
  const day = '2026-12-20';
  const [f] = usageFiles([{ date: day, appOpens: 1, uHouse: 900, cookMusicSec: 540, cookMusicOff: 1, cookMusicOn: 1 }], day, PLACES);
  assert.match(f.text, /🍳🎵 주방 음악 9분 · 🔇 끔 1번 · 다시 켬 1번/);
  assert.match(f.text, /- 🍳🎵 주방 음악 = 🍳 주방 창이 열린 동안/);
  const [g] = usageFiles([{ date: day, appOpens: 1, uHouse: 900 }], day, PLACES);
  assert.doesNotMatch(g.text, /🍳🎵 주방 음악 \d/, '안 들었으면 줄 없음');
});

test('🔗 잇기 — 주방을 열면 음악(장면 = 손놀이 중이면 요리) · 닫으면 멈춤 · 🎵 단추(⚙ 끄면 숨김) · sw 셸 · 판 v468', () => {
  const v = read('js/cookview.js');
  assert.match(v, /import \{ cookMusicStart, cookMusicStop, toggleCookMusic, cookMusicOn, cookMusicAllowed, cookMusicWake \} from '\.\/cookbgm\.js';/);
  assert.match(v, /const musicProbe = \(\) => \(ui\.open \? \{ scene: ui\.phase === 'cook' && !ui\.quiz \? 'cook' : 'prep' \} : null\);/, '손놀이 중이면 요리 장면 · 📋 주문서 동안은 고르기 (v469)');
  assert.match(v, /  cookMusicStart\(musicProbe\);[^\n]*\n  drawMusic\(\);/, '설정을 다시 읽은 뒤에 단추를 그린다(⚙ 끄면 숨김)');
  assert.match(v, /export function closeCook\(\) \{\n  if \(!ui\.open\) return;\n  ui\.open = false;\n  cookMusicStop\(\);/);
  assert.match(v, /class="btn btn-icon ck-music" aria-pressed="true" aria-label="음악 끄기">🎵<\/button>/);
  assert.match(v, /\$q\('\.ck-music'\)\.addEventListener\('click', \(\) => \{ toggleCookMusic\(\); drawMusic\(\); \}\);/);
  assert.match(v, /b\.hidden = !cookMusicAllowed\(\);/);
  const sw = read('sw.js');
  for (const f of ['cooksong', 'cookbgm']) assert.match(sw, new RegExp(`^  '\\./js/${f}\\.js',`, 'm'), f);
  const ver = (t) => Number(String(t).slice(1));
  assert.ok(ver((/CACHE_VERSION = '(v\d+)'/.exec(sw) || [])[1]) >= 468);
  assert.ok(ver((/APP_VERSION = '(v\d+)'/.exec(read('js/version.js')) || [])[1]) >= 468);
  assert.match(read('js/db.js'), /'cookMusicSec', 'cookMusicOff', 'cookMusicOn',/);
  assert.doesNotMatch(read('js/player.js'), /cookbgm/, 'player.js 시험 틀이 정적 import를 지운다 — 설정은 cookbgm이 직접 읽는다');
  assert.doesNotMatch(read('js/cooksong.js'), /^import /m, 'cooksong은 아무것도 import하지 않는다');
});

test('🔍 Codex 316차 — 섬 창이 열려 있으면 주방 음악은 양보 · 누를 때마다 깨우기 · 자정 셈 기준은 지금으로', async () => {
  const ib = await import('../js/islebgm.js');
  ib.ISLE_BGM.tick = 0;
  mb.cookMusicStart(probe);
  assert.equal(mb.cookMusicState().playing, true);
  ib.isleMusicStart(() => ({ scene: 'walk', rain: false })); // 섬 탐험이 늦게 열렸다
  mb.cookMusicTick();
  assert.equal(mb.cookMusicBlock(), 'isle');
  assert.equal(mb.cookMusicState().playing, false, '두 음악이 함께 나지 않는다');
  ib.isleMusicStop();
  mb.cookMusicTick();
  assert.equal(mb.cookMusicState().playing, true, '섬을 닫으면 다시');
  assert.doesNotThrow(() => mb.cookMusicWake());
  mb.cookMusicStop();
  assert.doesNotThrow(() => mb.cookMusicWake(), '닫힌 뒤엔 아무것도 안 함');
  const v = read('js/cookview.js');
  assert.match(v, /box\.addEventListener\('pointerdown', \(\) => cookMusicWake\(\), true\);/);
  assert.match(v, /box\.addEventListener\('keydown', \(\) => cookMusicWake\(\), true\);/);
  const b = read('js/cookbgm.js');
  assert.match(b, /if \(sec > 0\) note\(\{ \[COOK_MUSIC_DAY\.sec\]: sec \}, r\.day\);\n    r\.c0 = ctx\.currentTime;/, '윗값에 잘린 전날 몫이 새 날로 넘어가지 않게');
});
