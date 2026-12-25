// 🎵 섬 탐험 음악 (v457 · 2026-12-18 아버님 「음악이 없어서 밋밋하다」 → 기본안 → 「바로 구현해」) — node --test tests/islemusic457.test.js
// 곡 원고(마디마다 4박 · 음 범위 · 밝은 장조) · 장면마다 악기 · 떨림·압축기 없음 · 크기 · 틀고 멈추기(가짜 소리 장치) · 기록 · 잇기
import { fakeIdb } from './fakeidb.js'; // ★ db.js보다 먼저
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ISLE_SONGS, ARRANGE, SCENES, arrangeFor, songOf, barSec, parseMelody, barEvents, noteFreq, JINGLES, jingleEvents, AMB, ambFor, AMB_LEVEL, LEVEL, scheduleBar, makeBus, scheduleJingle } from '../js/islesong.js';
import { getDaily, emptyDaily } from '../js/db.js';
import { isleDayLine, ISLE_DAY } from '../js/isle.js';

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

test('🎼 곡 둘 — 바람 섬(G 116 · 16마디) · 수수께끼 동굴(C 96 · 8마디) · 마디마다 4박 · 음 꼴 · 멜로디는 너무 높지도 낮지도 않게', () => {
  assert.deepEqual(Object.values(ISLE_SONGS).map((s) => [s.id, s.title, s.bpm, s.bars.length]), [['wind', '바람 섬', 116, 16], ['cave', '수수께끼 동굴', 96, 8], ['storm', '태풍 섬', 126, 16]]);
  for (const song of Object.values(ISLE_SONGS)) {
    song.bars.forEach(([chord, mel], i) => {
      const m = parseMelody(mel);
      assert.ok(m.length > 0, `${song.id} ${i + 1}마디 멜로디 꼴`);
      assert.ok(near(m.reduce((a, n) => a + n.beats, 0), 4), `${song.id} ${i + 1}마디 4박`);
      for (const n of m) if (n.note !== 'r') { const f = noteFreq(n.note); assert.ok(f >= noteFreq('G4') - 0.01 && f <= noteFreq('D6') + 0.01, `${song.id} ${n.note} 범위`); }
      const tones = chord.split(/\s+/);
      assert.ok(tones.length >= 4 && tones.every((t) => noteFreq(t) > 0), `${song.id} ${i + 1}마디 화음`);
      assert.ok(noteFreq(tones[0]) < 120, '첫 음은 베이스');
    });
  }
  // 밝은 장조 — 바람 섬은 G장조 음만(F#), 동굴도 C장조 음만(♯·♭ 없음) · 단조로 끝나지 않게 마지막 화음은 으뜸·딸림
  const notes = (s) => s.bars.flatMap(([c, m]) => [...c.split(/\s+/), ...parseMelody(m).map((n) => n.note)]).filter((n) => n !== 'r');
  assert.ok(notes(ISLE_SONGS.wind).every((n) => !/b|#/.test(n) || /^F#/.test(n)), 'G장조');
  assert.ok(notes(ISLE_SONGS.cave).every((n) => !/b|#/.test(n)), 'C장조');
  assert.ok(notes(ISLE_SONGS.storm).every((n) => !/b|#/.test(n) || /^[FC]#/.test(n)), '태풍 섬은 D장조 (v483)');
  assert.ok(ISLE_SONGS.storm.bars.at(-1)[0].startsWith('D2'), '태풍 섬도 으뜸화음으로 끝남');
  assert.ok(ISLE_SONGS.wind.bars.at(-1)[0].startsWith('G2'), '바람 섬은 으뜸화음으로 끝나 처음으로');
  assert.ok(ISLE_SONGS.cave.bars.at(-1)[0].startsWith('G1'), '동굴은 딸림화음으로 끝나 처음(C)으로 이어짐');
  assert.deepEqual(parseMelody('A4:1 x'), []);
  assert.equal(noteFreq('H4'), 0);
  assert.ok(near(noteFreq('A4'), 440) && near(noteFreq('F#5'), 739.9888454232688, 1e-6));
});

test('🎻 장면마다 부르는 법 — 들판 피아노 · 오르기 피치카토(조용) · 날기 플루트(시원 · 셰이커) · 동굴 종소리 · 모르는 장면은 들판', () => {
  assert.deepEqual(SCENES, ['walk', 'climb', 'glide', 'cave', 't_walk', 't_climb', 't_glide', 't_battle']);
  assert.deepEqual(SCENES.map((s) => songOf(s).id), ['wind', 'wind', 'wind', 'cave', 'storm', 'storm', 'storm', 'storm'], '들판·오르기·날기는 한 곡 — 장면이 바뀌어도 이어진다');
  assert.equal(arrangeFor('mars'), ARRANGE.walk);
  for (const sc of SCENES) {
    const a = arrangeFor(sc);
    for (let i = 0; i < songOf(sc).bars.length; i++) {
      const ev = barEvents(sc, i);
      assert.ok(ev.every((e) => Number.isFinite(e.at) && e.at >= 0 && e.at + e.d <= 4.000001 && (e.v === 'shaker' || e.f > 0)), `${sc} ${i} 박 안`);
      assert.equal(ev.filter((e) => e.v === a.arpV).length, a.arp, `${sc} 아르페지오 수`);
      assert.ok(ev.some((e) => e.v === a.lead), `${sc} 멜로디`);
      assert.equal(ev.some((e) => e.v === 'shaker'), a.perc === 'shaker');
    }
  }
  const walk = barEvents('walk', 0);
  const climb = barEvents('climb', 0);
  const glide = barEvents('glide', 0);
  assert.ok(climb.length < walk.length && walk.length < glide.length, '오르기는 조용히 · 날기는 촘촘히');
  assert.deepEqual(walk.filter((e) => e.v === 'bass').map((e) => e.at), [0, 2]);
  assert.deepEqual(climb.filter((e) => e.v === 'bass').map((e) => e.at), [0]);
  assert.equal(glide.filter((e) => e.v === 'bass').length, 8);
  // 아르페지오는 같은 음을 연달아 내지 않는다(올라갔다 내려옴)
  const arpF = walk.filter((e) => e.v === 'pluck').map((e) => e.f);
  assert.deepEqual(arpF, ['G3', 'B3', 'D4', 'B3', 'G3', 'B3', 'D4', 'B3'].map(noteFreq), '올라갔다 내려오는 차례');
  assert.deepEqual(glide.filter((e) => e.v === 'shaker').map((e) => e.at), [0.5, 1.5, 2.5, 3.5], '날기엔 뒷박 셰이커');
  assert.equal(walk.some((e) => e.v === 'shaker') || climb.some((e) => e.v === 'shaker'), false);
  for (let k = 1; k < arpF.length; k++) assert.notEqual(arpF[k], arpF[k - 1]);
  assert.ok(near(barSec(ISLE_SONGS.wind), 240 / 116));
  // 마디 번호는 돌아간다
  assert.deepEqual(barEvents('walk', 16), barEvents('walk', 0));
  assert.deepEqual(barEvents('walk', -1), barEvents('walk', 15));
});

test('🎉 축하 소리 · 🌿 자연 소리 몫 — 동굴엔 물방울 · 들판엔 새 · 모르는 것은 빈 것/들판 (늘 깔리는 바람·파도·비는 v458에 뺌)', () => {
  assert.deepEqual(Object.keys(JINGLES), ['open', 'power', 'pick', 'dusk']);
  for (const k of Object.keys(JINGLES)) {
    const ev = jingleEvents(k);
    assert.ok(ev.length >= 3 && ev.every((e) => e.v === 'bell' && e.f > 0 && e.d > 0), k);
    assert.ok(ev.reduce((a, e) => a + e.d, 0) <= 5, `${k} 짧게`);
  }
  assert.deepEqual(jingleEvents('nope'), []);
  assert.deepEqual(ambFor('cave'), { birds: false, drips: true });
  assert.equal(ambFor('walk').birds, true);
  assert.equal(ambFor('mars'), AMB.walk);
  assert.ok(Object.values(AMB_LEVEL).every((v) => v > 0 && v <= 0.08), '자연 소리는 작게');
});

test('🔇 떨림 없음 · 압축기 없음 · 크기 — 음악 소리는 음높이를 한 번만 정한다 · 축하 소리도 · 효과음보다 작게', () => {
  const ctx = new FakeCtx();
  const bus = makeBus(ctx, ctx.destination); // 압축기를 쓰면 가짜 장치에 그 함수가 없어 던진다
  for (const sc of SCENES) for (let i = 0; i < songOf(sc).bars.length; i++) scheduleBar(ctx, bus, sc, i, 0.1 + i);
  scheduleJingle(ctx, bus, 'open', 0.5);
  assert.ok(ctx.oscs.length > 500);
  for (const o of ctx.oscs) {
    assert.equal(o.frequency.ev.length, 1, '음높이는 처음에 한 번 — 비브라토 없음');
    assert.equal(o.frequency.ev[0][0], 'set');
    assert.ok(o.t1 > o.t0, '멈출 때가 정해짐');
  }
  assert.equal(ctx.oscs.some((o) => o.detune.ev.length), false, '어긋난 튜닝 없음(웅웅 울림 없이)');
  // 가장 큰 한 소리도 효과음 한 음(0.14)보다 작게 — 섬 음악 크기 0.18 · bus 1.2
  assert.ok(0.18 * 1.2 * Math.max(...Object.values(LEVEL)) < 0.14);
});

// ───────────────────── 틀고 멈추기 (islebgm.js) ─────────────────────

const mem = new Map();
const docL = {};
const winL = {};
let mb;
let sfx;
before(async () => {
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
  mem.set('shincoach.isleMusicPos', JSON.stringify({ wind: 6, cave: 'x' })); // 지난번에 바람 섬 7마디에서 끊겼다 · 깨진 값은 버림
  globalThis.window = { AudioContext: FakeCtx, addEventListener: (t, fn) => { winL[t] = fn; } };
  globalThis.document = { hidden: false, addEventListener: (t, fn) => { docL[t] = fn; } };
  await getDaily('2000-01-01');
  sfx = await import('../js/sfx.js');
  mb = await import('../js/islebgm.js');
  mb.ISLE_BGM.tick = 0; // 저절로 돌지 않게 — isleMusicTick을 직접 부른다
});
const ctxNow = () => sfx.audioContext();
const masters = (ctx) => ctx.gains.filter((g) => g.out[0] === ctx.destination);
let scene = 'walk';
let rain = false;
let over = false;
const probe = () => (over ? null : { scene, rain });
const todayKey = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const settle = () => new Promise((r) => setTimeout(r, 30));

test('🎵 창이 없으면 조용 · 열면 바람 섬 — 지난번 끊긴 4마디 덩이 처음부터 · 천천히 들어옴 · 자연 소리도', () => {
  assert.deepEqual(mb.isleMusicState().pos, { wind: 6 }, '깨진 자리는 버린다');
  assert.equal(mb.isleMusicBlock(), 'idle');
  mb.isleMusicStart(probe);
  const s = mb.isleMusicState();
  assert.deepEqual([s.open, s.playing, s.song, s.scene, s.timer], [true, true, 'wind', 'walk', false]);
  assert.equal(s.pos.wind, 5, '7마디(6)에서 끊겼으면 5마디(4)부터 — 한 마디를 예약해 다음은 5');
  const ctx = ctxNow();
  const ms = masters(ctx);
  assert.ok(ms.length >= 2, '음악 길 · 자연 소리 길');
  const music = ms[0];
  assert.deepEqual(music.gain.ev.slice(0, 2).map((e) => e[0]), ['set', 'exp']);
  assert.ok(near(music.gain.ev[1][1], mb.ISLE_BGM.volume) && near(music.gain.ev[1][2] - music.gain.ev[0][2], mb.ISLE_BGM.fadeIn));
  assert.equal(ctx.srcs.filter((x) => x.loop).length, 0, '늘 깔리는 잡음 없음 (v458)');
});

test('🎵 장면 바뀜 — 같은 곡이면 다음 마디부터 악기만(새로 틀지 않음) · 동굴이면 지난 곡을 빼고 새 곡 · 비·새·물방울', async () => {
  const ctx = ctxNow();
  const m0 = masters(ctx).length;
  scene = 'climb';
  ctx.currentTime += barSec(ISLE_SONGS.wind);
  mb.isleMusicTick();
  assert.equal(mb.isleMusicState().scene, 'climb');
  assert.equal(masters(ctx).length, m0, '같은 곡 — 새 길을 안 만든다');
  scene = 'glide';
  ctx.currentTime += barSec(ISLE_SONGS.wind);
  mb.isleMusicTick();
  assert.equal(mb.isleMusicState().song, 'wind');
  // 비 오는 날 — 빗소리 잡음도 새도 없다 (v458)
  rain = true;
  scene = 'walk';
  const r0 = ctx.oscs.length;
  ctx.currentTime += 12;
  mb.isleMusicTick();
  assert.equal(ctx.oscs.slice(r0).some((o) => o.frequency.ev.some((e) => e[0] === 'exp' && e[1] > 2500)), false, '비 오면 새 안 욺');
  assert.equal(ctx.srcs.filter((x) => x.loop).length, 0, '빗소리 잡음 없음');
  rain = false;
  // 들판엔 가끔 새
  const o0 = ctx.oscs.length;
  ctx.currentTime += 12;
  mb.isleMusicTick();
  assert.ok(ctx.oscs.slice(o0).some((o) => o.frequency.ev.some((e) => e[0] === 'exp' && e[1] > 2500)), '🐦 새');
  // 동굴 — 새 곡 · 지난 길은 빠짐 · 물방울
  const old = masters(ctx).slice(-2);
  scene = 'cave';
  ctx.currentTime += 0.1;
  mb.isleMusicTick();
  assert.equal(mb.isleMusicState().song, 'cave');
  assert.ok(old.every((g) => g.gain.ev.some((e) => e[0] === 'exp' && e[1] <= 0.0001)), '지난 곡·자연 소리는 빠짐');
  const o1 = ctx.oscs.length;
  ctx.currentTime += 5;
  mb.isleMusicTick();
  assert.ok(ctx.oscs.slice(o1).some((o) => o.frequency.ev.some((e) => e[0] === 'exp' && e[1] < 1400 && e[1] > 800)), '💧 물방울');
  await settle();
  const d = await getDaily(todayKey());
  assert.ok(d.isleMusicSec > 0, '📤 들린 초');
});

test('🎵 하루 끝(probe null) · 🎵 끄기·켜기(기억·기록) · ⚙ 이벤트 배경음악 끔 · 앱을 내림 · 축하 소리 · 닫기', async () => {
  const ctx = ctxNow();
  over = true;
  mb.isleMusicTick();
  assert.equal(mb.isleMusicBlock(), 'over');
  assert.equal(mb.isleMusicState().playing, false);
  over = false;
  scene = 'walk';
  mb.isleMusicTick();
  assert.equal(mb.isleMusicState().playing, true);
  const j0 = ctx.oscs.length;
  assert.equal(mb.isleJingle('pick'), true, '켜져 있으면 축하 소리');
  const jing = ctx.oscs.slice(j0);
  assert.ok(jing.length >= 5);
  assert.equal(mb.toggleIsleMusic(), false);
  assert.ok(jing.every((o) => o.t1 <= ctx.currentTime + 0.05), '🎵 끄면 울리던 축하 소리도 멈춤 (Codex 294 P3)');
  assert.equal(mem.get('shincoach.isleMusicOn'), '0');
  assert.equal(mb.isleMusicBlock(), 'off');
  assert.equal(mb.isleMusicState().playing, false);
  assert.equal(mb.isleJingle('open'), false, '꺼 두면 축하 소리도 없음');
  assert.equal(mb.toggleIsleMusic(), true);
  assert.equal(mb.isleMusicState().playing, true);
  await settle();
  const d = await getDaily(todayKey());
  assert.equal(d.isleMusicOff, 1);
  assert.equal(d.isleMusicOn, 1);
  // ⚙ 이벤트 배경음악 끔 — 이 기기 설정을 읽는다(2초마다)
  mem.set('shincoach.settings', JSON.stringify({ bgm: false }));
  mb.isleMusicStart(probe); // 다시 열면 바로 다시 읽음
  assert.equal(mb.isleMusicAllowed(), false);
  assert.equal(mb.isleMusicBlock(), 'setting');
  assert.equal(mb.isleMusicState().playing, false);
  mem.set('shincoach.settings', JSON.stringify({ bgm: true }));
  mb.isleMusicStart(probe);
  assert.equal(mb.isleMusicState().playing, true);
  // 앱을 내림 — 바로 뺌 · 돌아오면 다시
  document.hidden = true;
  docL.visibilitychange();
  assert.equal(mb.isleMusicState().playing, false);
  assert.equal(mb.isleJingle('open'), false, '내린 동안 축하 소리 없음');
  mb.isleMusicTick();
  assert.equal(mb.isleMusicBlock(), 'hidden');
  document.hidden = false;
  mb.isleMusicTick();
  assert.equal(mb.isleMusicState().playing, true);
  // 소리 장치가 잠들면(전화 등) 뺌
  ctx.state = 'suspended';
  mb.isleMusicTick();
  assert.equal(mb.isleMusicState().playing, false);
  ctx.state = 'running';
  // 닫기 — 몇 번 불러도 된다 · 예약한 음은 모두 멈출 때가 정해짐
  mb.isleMusicTick();
  mb.isleMusicStop();
  mb.isleMusicStop();
  const s = mb.isleMusicState();
  assert.deepEqual([s.open, s.playing, s.timer], [false, false, false]);
  assert.equal(mb.isleMusicBlock(), 'idle');
  assert.equal(mb.isleJingle('open'), false, '창이 닫혔으면 축하 소리 없음');
  assert.equal(ctx.srcs.filter((x) => x.loop).length, 0, '늘 도는 소리가 하나도 없다 (v458)');
  // 저장소가 막혀도 던지지 않는다
  const ls = globalThis.localStorage;
  globalThis.localStorage = { getItem() { throw new Error('막힘'); }, setItem() { throw new Error('막힘'); } };
  try {
    assert.doesNotThrow(() => { mb.isleMusicStart(probe); ctx.currentTime += 3; mb.isleMusicTick(); mb.toggleIsleMusic(); mb.toggleIsleMusic(); mb.isleMusicStop(); });
  } finally { globalThis.localStorage = ls; }
});

test('📤 🏝️ 줄에 🎵 — 들린 시간 · 끈 수 · 다시 켠 수 · 하루 칸', () => {
  const e = emptyDaily('2026-12-18');
  for (const k of [ISLE_DAY.music, ISLE_DAY.musicOff, ISLE_DAY.musicOn]) assert.equal(e[k], 0, k);
  const fm = (s) => `${Math.round(s / 60)}분`;
  assert.equal(isleDayLine({ ...e, isleSec: 600, isleMusicSec: 540, isleMusicOff: 1, isleMusicOn: 1 }, fm), '🏝️ 섬 탐험 10분 · 🎵 음악 9분 · 🔇 끔 1번 · 다시 켬 1번');
  assert.equal(isleDayLine({ ...e, isleMusicSec: 60 }, fm), '🏝️ 섬 탐험 0분 · 🎵 음악 1분');
});

test('🔗 잇기 — 섬 화면이 음악을 틀고(장면) 닫을 때 멈춤 · 띠를 누른 손길에서 깨움 · 🎵 단추 · 축하 소리 · sw 셸 · 판 v457 · 그 게임 이름 없음', () => {
  const v = read('js/isleview.js');
  assert.match(v, /import \{ isleMusicStart, isleMusicStop, isleMusicWake, toggleIsleMusic, isleMusicOn, isleMusicAllowed, isleJingle \} from '\.\/islebgm\.js';/);
  assert.match(v, /isleMusicStart\(musicProbe\);/);
  assert.match(v, /const sc = U\.sheet && \(U\.sheet\.startsWith\('cave:'\) \|\| U\.sheet === 'push'\) \? 'cave' : U\.scene === 'climb' \? 'climb' : U\.P\.st === 'glide' \|\| U\.P\.st === 'carry' \? 'glide' : 'walk';/);
  assert.match(v, /if \(!U \|\| U\.ended\) return null;/, '하루가 끝나면 뺀다');
  assert.match(v, /  isleMusicStop\(\);\n  me\.imgs\.clear\(\);/, '닫을 때 멈춤');
  assert.match(v, /isleMusicWake\(\); openIsleNow\(\)/, '띠를 누른 손길 안에서 깨움');
  assert.match(v, /U\.touchAt = performance\.now\(\); isleMusicWake\(\);/, '섬을 누를 때마다 소리 장치를 깨움 (Codex 294 P2)');
  assert.match(v, /function onKey\(e\) \{\n  if \(!U \|\| isCatchOpen\(\)[^\n]*\) return;[^\n]*\n  U\.touchAt = performance\.now\(\);\n  isleMusicWake\(\);/); // v476 — 🎯 잡기 창이 떠 있으면 키는 그 창 몫
  assert.match(v, /btn\('il-hb il-music', '🎵'/);
  for (const k of ['open', 'power', 'pick', 'dusk']) assert.match(v, new RegExp(`isleJingle\\('${k}'\\)`), k);
  const sw = read('sw.js');
  for (const f of ['islesong', 'islebgm']) assert.match(sw, new RegExp(`^  '\\./js/${f}\\.js',`, 'm'), f);
  const ver = (s) => Number(String(s).slice(1));
  assert.ok(ver((/CACHE_VERSION = '(v\d+)'/.exec(sw) || [])[1]) >= 457);
  assert.ok(ver((/APP_VERSION = '(v\d+)'/.exec(read('js/version.js')) || [])[1]) >= 457);
  assert.match(read('js/db.js'), /'isleMusicSec', 'isleMusicOff', 'isleMusicOn',/);
  assert.doesNotMatch(read('js/player.js'), /islebgm/, 'player.js 시험 틀이 정적 import를 지운다 — 설정은 islebgm이 직접 읽는다');
  for (const f of ['js/islesong.js', 'js/islebgm.js']) assert.doesNotMatch(read(f), /zelda|젤다|hyrule|하이랄|야생의 숨결|kondo|콘도/i, f);
  assert.doesNotMatch(read('js/islesong.js'), /^import /m, 'islesong은 아무것도 import하지 않는다');
});
