// 🍳 주방 음악 — 곡(악보)과 소리 (v468 · 2026-12-20 아버님 「요리할 때 음악이 없어 밋밋 — 퀄리티 있는 배경음악」 → 기본안
//   「통통 튀는 요리 놀이 · 손놀이 때 신나게 · 음악 먼저 v468」)
// 틀고 멈추기는 cookbgm.js · 어느 장면인지는 cookview.js가 알린다
// 새로 쓴 곡 하나 「보글보글 주방」(F장조 · 112) — 남의 곡은 넣지 않는다(공개 저장소 · islesong.js·gamesong.js와 같은 까닭)
//   주제 하나를 장면마다 악기만 바꿔 부른다(마디가 바뀔 때 바뀌어 끊기지 않는다 — 섬 음악과 같은 방식)
//   🔪 고르기(prep): 마림바 멜로디 + 뒷박 「짝」 우쿨렐레 + 쿵(뿌리)·짝(5도) 베이스 — 가볍고 아늑하게
//   🍳 요리 중(cook): + 작은 종(멜로디 옥타브 위) · 8분 뒷박 우쿨렐레 · 8분 통통 베이스 · 셰이커 · 2·4박 나무 딱딱이 — 신나게
// 국어·게임기·섬 음악 때 배운 것: 느린 단조·오르골·웅웅 울림은 공포 게임처럼 들리고(v330), 음 떨림(비브라토)·압축기는
//   「테이프가 늘어지는 듯」 들린다(v335) → 모두 쓰지 않는다 · 밝은 장조 · 조금 빠르게 · 잡음은 xorshift32(v458 — 옛 식은 되풀이 잡음)
// 소리는 파일 없이 Web Audio로(파일 0개 · 오프라인 · 용량 0)
// ★ 이 파일은 아무것도 import하지 않는다 — 시험이 DOM 없이 부르고, 소리 재기 페이지가 그대로 붙여 쓴다

const A4 = 440;
const STEP = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
const BEATS = 4;

/** 음이름 → 주파수 ('F#5' · 'Bb2') · 꼴이 틀리면 0 */
export function noteFreq(name) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(String(name || ''));
  if (!m) return 0;
  const semis = STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) - 4) * 12;
  return A4 * Math.pow(2, semis / 12);
}

/**
 * 곡 — 마디 = [화음, 멜로디] · 화음: '베이스 화음 음 셋' · 멜로디: '음:박' (r = 쉼 · 한 마디 4박)
 * 열여섯 마디 = 여덟 마디 둘(F C Dm Bb F C Bb C · F Bb Gm C Am Dm Gm C → 다시 F로)
 */
export const COOK_SONG = {
  id: 'kitchen', title: '보글보글 주방', bpm: 112,
  bars: [
    ['F2 A3 C4 F4', 'A4:0.5 C5:0.5 F5:1 E5:0.5 F5:0.5 A5:1'],
    ['C2 G3 C4 E4', 'G5:1 E5:0.5 C5:0.5 D5:1 E5:1'],
    ['D2 A3 D4 F4', 'F5:0.5 E5:0.5 D5:1 A4:1 D5:1'],
    ['Bb1 Bb3 D4 F4', 'C5:0.5 D5:0.5 F5:1 D5:2'],
    ['F2 A3 C4 F4', 'A4:0.5 C5:0.5 F5:1 G5:0.5 A5:0.5 C6:1'],
    ['C2 G3 C4 E4', 'Bb5:1 A5:0.5 G5:0.5 E5:2'],
    ['Bb1 Bb3 D4 F4', 'D5:0.5 F5:0.5 Bb5:1 A5:0.5 G5:0.5 F5:1'],
    ['C2 G3 C4 E4', 'E5:1 D5:0.5 C5:0.5 G5:2'],
    ['F2 A3 C4 F4', 'F5:0.5 F5:0.5 A5:1 C6:1 A5:1'],
    ['Bb1 Bb3 D4 F4', 'Bb5:1 A5:0.5 G5:0.5 F5:1 D5:1'],
    ['G1 G3 Bb3 D4', 'G5:0.5 A5:0.5 Bb5:1 D5:1 G5:1'],
    ['C2 G3 C4 E4', 'E5:1.5 F5:0.5 G5:1 r:1'],
    ['A1 A3 C4 E4', 'A5:0.5 G5:0.5 E5:1 C5:1 E5:1'],
    ['D2 A3 D4 F4', 'F5:0.5 E5:0.5 D5:1 F5:1 A5:1'],
    ['G1 G3 Bb3 D4', 'Bb5:1 A5:0.5 G5:0.5 D5:1 E5:1'],
    ['C2 G3 C4 E4', 'G5:1 E5:1 C5:1 r:1'],
  ],
};

/**
 * 장면마다 부르는 법 — glock 멜로디 옥타브 위 작은 종 · strum 'two'(2·4박 「짝」) | 'off'(8분 뒷박) ·
 * bass 'pop'(1박 뿌리 · 3박 5도) | 'bounce'(8분 뿌리·옥타브) · shaker 8분 · block 2·4박 나무 딱딱이
 */
export const ARRANGE = {
  prep: { glock: false, strum: 'two', bass: 'pop', shaker: false, block: false },
  cook: { glock: true, strum: 'off', bass: 'bounce', shaker: true, block: true },
};
export const SCENES = Object.keys(ARRANGE);

/** 장면 → 부르는 법 (모르는 장면은 고르기) */
export function arrangeFor(scene) {
  return Object.prototype.hasOwnProperty.call(ARRANGE, scene) ? ARRANGE[scene] : ARRANGE.prep;
}
/** 한 마디 길이(초) */
export function barSec(song = COOK_SONG) {
  return (60 / song.bpm) * BEATS;
}

/** 멜로디 → [{ note, beats }] (꼴이 틀린 마디는 빈 배열) */
export function parseMelody(text) {
  const out = [];
  for (const tok of String(text || '').trim().split(/\s+/)) {
    const m = /^(r|[A-G][#b]?\d):(\d+(?:\.\d+)?)$/.exec(tok);
    if (!m) return [];
    out.push({ note: m[1], beats: Number(m[2]) });
  }
  return out;
}

/** 우쿨렐레 한 번 긁기 — 화음 음 셋을 아래에서 위로 조금씩 늦게(박의 몫) */
const STRUM_GAP = 0.03;

/**
 * 한 마디의 소리들 (순수) → [{ v, f, at, d }] (at·d는 박) — 그 장면의 악기로
 * 시험이 마디마다 박 수·음 범위를 보고, scheduleBar가 그대로 소리 낸다
 */
export function barEvents(scene, i) {
  const a = arrangeFor(scene);
  const n = COOK_SONG.bars.length;
  const [chord, mel] = COOK_SONG.bars[((i % n) + n) % n];
  const tones = chord.split(/\s+/);
  const rf = noteFreq(tones[0]);
  const upper = tones.slice(1).map(noteFreq);
  const out = [];
  let at = 0;
  for (const m of parseMelody(mel)) {
    if (m.note !== 'r') {
      out.push({ v: 'marimba', f: noteFreq(m.note), at, d: m.beats });
      if (a.glock) out.push({ v: 'glock', f: noteFreq(m.note) * 2, at, d: m.beats });
    }
    at += m.beats;
  }
  const strumAt = a.strum === 'off' ? [0.5, 1.5, 2.5, 3.5] : [1, 3];
  for (const s of strumAt) upper.forEach((f, k) => out.push({ v: 'uke', f, at: s + k * STRUM_GAP, d: a.strum === 'off' ? 0.4 : 0.8 }));
  if (a.bass === 'bounce') for (let k = 0; k < 8; k++) out.push({ v: 'bass', f: k % 2 ? rf * 2 : rf, at: k / 2, d: 0.42 });
  else out.push({ v: 'bass', f: rf, at: 0, d: 0.9 }, { v: 'bass', f: rf * 1.5, at: 2, d: 0.9 });
  if (a.shaker) for (let k = 0; k < 8; k++) out.push({ v: 'shaker', f: 0, at: k / 2, d: 0.1 });
  if (a.block) for (const b of [1, 3]) out.push({ v: 'block', f: 0, at: b, d: 0.1 });
  return out;
}

// ───────────────────── 소리 (여기부터 Web Audio) ─────────────────────

/**
 * 고른 잡음 값 n개 (-1~1 · 같은 씨앗 — 늘 같은 잡음) · xorshift32(주기 2^32−1 — islesong.js v458과 같은 식)
 */
export function noiseData(n, seed = 13579) {
  const d = new Float32Array(n);
  let x = (seed >>> 0) || 1;
  for (let i = 0; i < n; i++) {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    d[i] = (x >>> 8) / 0x800000 - 1;
  }
  return d;
}
let noiseBuf = null;
/** 잡음 0.5초 — 셰이커(한 번에 0.06초)만 쓴다 */
function noise(ctx) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const n = Math.floor(ctx.sampleRate * 0.5);
  noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  noiseBuf.getChannelData(0).set(noiseData(n));
  return noiseBuf;
}

/** 소리 크기 — 멜로디(마림바)가 가장 크고 반주는 작게 · bus에서 한 번 더 줄인다 (재기: `.context/v468/measure468.mjs`) */
export const LEVEL = { marimba: 0.26, glock: 0.05, uke: 0.06, bass: 0.19, shaker: 0.03, block: 0.075 };
/** 「톡 치고 사라짐」 길이(초) — 마림바·종·우쿨렐레·딱딱이는 저절로 사라지고 베이스만 이어진다 */
const DECAY = { marimba: 0.55, glock: 0.8, uke: 0.28, block: 0.06 };

/** 한 소리 (음높이는 처음부터 끝까지 그대로 — 떨림 없음) → [{ o, end }] */
function voice(ctx, out, e, at, dur) {
  const g = ctx.createGain();
  g.connect(out);
  const live = [];
  const peak = LEVEL[e.v] || 0.05;
  const osc = (type, f, to, t0 = at) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    o.connect(to);
    return o;
  };
  if (e.v === 'shaker') {
    const s = ctx.createBufferSource();
    s.buffer = noise(ctx);
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 6500;
    g.gain.setValueAtTime(peak, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);
    s.connect(f).connect(g);
    s.start(at, Math.random() * 0.4);
    s.stop(at + 0.06);
    live.push({ o: s, end: at + 0.06 });
    return live;
  }
  if (e.v === 'block') {
    // 나무 딱딱이 — 높은 소리가 아주 짧게 (「딱」) · 위 음을 조금 섞어 나무 느낌
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at + DECAY.block);
    const o1 = osc('sine', 1180, g);
    const g2 = ctx.createGain();
    g2.gain.value = 0.35;
    g2.connect(g);
    const o2 = osc('sine', 1180 * 2.7, g2);
    for (const o of [o1, o2]) { o.start(at); o.stop(at + DECAY.block + 0.02); live.push({ o, end: at + DECAY.block + 0.02 }); }
    return live;
  }
  const decay = DECAY[e.v] ? Math.min(DECAY[e.v], dur * 1.4 + 0.15) : 0;
  const end = decay ? at + decay + 0.05 : at + dur + 0.2;
  if (decay) {
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  } else {
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.01);
    g.gain.setValueAtTime(peak, at + Math.max(0.02, dur * 0.8));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.1);
  }
  let input = g;
  if (e.v === 'uke') {
    // 뜯는 줄 — 세모파를 조금 어둡게 (밝은 끝만 깎아 귀에 걸리지 않게)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2800;
    lp.connect(g);
    input = lp;
  }
  const main = osc(e.v === 'uke' || e.v === 'bass' ? 'triangle' : 'sine', e.f, input);
  main.start(at);
  main.stop(end);
  live.push({ o: main, end });
  if (e.v === 'marimba' || e.v === 'glock') {
    // 마림바는 네 배 음을 작게(나무 건반 「통」) · 종은 세 배 음(맑은 끝) — 어긋나게 튜닝하지 않는다(웅웅 울림 없이)
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(e.v === 'marimba' ? 0.18 : 0.22, at);
    g2.gain.exponentialRampToValueAtTime(0.001, at + Math.max(0.05, decay * 0.4));
    g2.connect(g);
    const o2 = osc('sine', e.f * (e.v === 'marimba' ? 4 : 3), g2);
    o2.start(at);
    o2.stop(end);
    live.push({ o: o2, end });
  }
  return live;
}

/**
 * 곡이 지나가는 길 — 높은 모서리만 조금 깎아(귀가 아프지 않게) 정해진 크기로 out에
 * 압축기는 쓰지 않는다(게임기 음악 시안 1판 — 울렁임) · 소리마다 크기를 낮춰 넘치지 않게(시험이 최고점을 잰다)
 */
export function makeBus(ctx, out) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 9000;
  lp.Q.value = 0.5;
  const g = ctx.createGain();
  g.gain.value = 1.2;
  lp.connect(g).connect(out);
  return lp;
}

/** 한 마디를 at(초)부터 그 장면의 악기로 예약 → [{ o, end }] (멈출 때 쓴다) */
export function scheduleBar(ctx, input, scene, i, at) {
  const beat = barSec() / BEATS;
  const live = [];
  for (const e of barEvents(scene, i)) live.push(...voice(ctx, input, e, at + e.at * beat, e.d * beat));
  return live;
}
