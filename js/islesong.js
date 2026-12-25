// 🏝️ 섬 탐험 음악 — 곡(악보)과 소리 (v457 · 2026-12-18 아버님 「음악 같은 게 나오지 않아서 너무 밋밋하고 재미가 반감」 → 기본안 → 「바로 구현해」)
// 틀고 멈추기는 islebgm.js · 어느 장면인지는 isleview.js가 알린다
// 새로 쓴 곡 둘 — 그 게임의 음악은 저작물이라 넣지 않는다(공개 저장소 · bgm.js·calmsong.js·gamesong.js와 같은 까닭). 장르의 느낌(넓은 들판의 맑은 소리 + 자연 소리)만
//   ① 바람 섬 (G장조 · 116) — 주제 하나를 장면마다 악기만 바꿔 부른다(마디가 바뀔 때 바뀌어 끊기지 않는다)
//        🚶 들판: 피아노 + 8분 기타 아르페지오 + 2분 베이스 · 🧗 오르기: 피치카토 + 4분 아르페지오(조용하고 또박또박) ·
//        🪁 날기: 플루트 + 16분 작은 종소리 + 8분 옥타브 베이스 + 셰이커(시원하게)
//   ② 수수께끼 동굴 (C장조 · 96) — 7화음(Cmaj7·Fmaj7)으로 신비롭게 · 단조로 가라앉지 않게 · 종소리 + 물방울
//   ③ 태풍 섬 (D장조 · 126 · v483) — 씩씩하고 힘차게(무섭지 않게 장조로) · 들판·오르기·날기·와르르와 겨루기를 악기만 바꿔
// 국어 음악·게임기 음악 때 배운 것: 아이에겐 느린 단조·오르골·웅웅 울리는 소리가 공포 게임처럼 들린다(v330) ·
//   음 떨림(비브라토)·압축기는 「테이프가 늘어지는 듯」 들린다(v335) → 모두 쓰지 않는다 · 밝은 장조 · 중간보다 조금 빠르게
// 소리는 파일 없이 Web Audio로(파일 0개 · 오프라인 · 용량 0) · 자연 소리는 가끔 우는 새 · 동굴 물방울만
// (v458 · 12-18 아버님 「바람소리도 아니고 빗소리도 아니고 잡음 같은 게 계속 들려 거슬려」 → 늘 깔리던 바람·파도·비 잡음을 뺐다
//   까닭: 잡음을 만드는 식이 큰 수 곱셈에서 자릿수를 잃어 0.22초마다 같은 소리가 되풀이 → 「드르륵」 하는 잡음으로 들렸다 · 식도 바로잡음)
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
 * 곡 — 마디 = [화음, 멜로디] · 화음: '베이스 아르페지오 음들' · 멜로디: '음:박' (r = 쉼 · 한 마디 4박)
 */
export const ISLE_SONGS = {
  wind: {
    id: 'wind', title: '바람 섬', bpm: 116,
    bars: [
      ['G2 G3 B3 D4', 'B4:1 D5:1 G5:1.5 F#5:0.5'],
      ['D2 F#3 A3 D4', 'E5:1 D5:1 A4:2'],
      ['E2 E3 G3 B3', 'B4:1 E5:1 G5:1 F#5:1'],
      ['C2 C4 E4 G4', 'E5:1.5 D5:0.5 C5:2'],
      ['G2 G3 B3 D4', 'D5:1 G5:1 B5:1.5 A5:0.5'],
      ['C2 C4 E4 G4', 'G5:1 E5:1 C5:2'],
      ['D2 F#3 A3 D4', 'D5:0.5 E5:0.5 F#5:1 A5:1 F#5:1'],
      ['G2 G3 B3 D4', 'G5:3 r:1'],
      ['E2 E3 G3 B3', 'E5:1 G5:1 B5:1 A5:1'],
      ['C2 C4 E4 G4', 'G5:1 E5:1 C5:1 E5:1'],
      ['G2 G3 B3 D4', 'D5:1 G5:1 B5:1 D6:1'],
      ['D2 F#3 A3 D4', 'C6:1 B5:1 A5:2'],
      ['C2 C4 E4 G4', 'E5:1 G5:1 C6:1.5 B5:0.5'],
      ['D2 F#3 A3 D4', 'A5:1 F#5:1 D5:2'],
      ['G2 G3 B3 D4', 'B5:1 A5:0.5 G5:0.5 D5:1 B4:1'],
      ['G2 G3 B3 D4', 'G4:2 r:2'],
    ],
  },
  cave: {
    id: 'cave', title: '수수께끼 동굴', bpm: 96,
    bars: [
      ['C2 C4 E4 G4 B4', 'E5:2 G5:1 B5:1'],
      ['F2 F4 A4 C5 E5', 'A5:2 G5:1 E5:1'],
      ['A1 A3 C4 E4 G4', 'C5:1 E5:1 G5:2'],
      ['G1 G3 B3 D4 G4', 'D5:2 B4:2'],
      ['C2 C4 E4 G4 B4', 'G5:1 E5:1 B5:2'],
      ['F2 F4 A4 C5 E5', 'C6:1 A5:1 F5:2'],
      ['D2 D4 F4 A4 C5', 'F5:1 A5:1 C6:1 A5:1'],
      ['G1 G3 B3 D4 G4', 'B5:2 G5:2'],
    ],
  },
  storm: {
    id: 'storm', title: '태풍 섬', bpm: 126,
    bars: [
      ['D2 D3 F#3 A3', 'D5:1 A4:0.5 D5:0.5 F#5:1.5 E5:0.5'],
      ['G2 G3 B3 D4', 'G5:1 F#5:0.5 E5:0.5 D5:2'],
      ['B1 F#3 B3 D4', 'B4:1 D5:1 F#5:1 E5:1'],
      ['A1 E3 A3 C#4', 'E5:1.5 C#5:0.5 A4:2'],
      ['D2 D3 F#3 A3', 'D5:1 F#5:1 A5:1.5 G5:0.5'],
      ['G2 G3 B3 D4', 'B5:1 A5:0.5 G5:0.5 F#5:1 G5:1'],
      ['A1 E3 A3 C#4', 'E5:0.5 F#5:0.5 G5:1 A5:1 C#5:1'],
      ['D2 D3 F#3 A3', 'D5:3 r:1'],
      ['G2 G3 B3 D4', 'B5:1.5 A5:0.5 G5:1 B5:1'],
      ['A1 E3 A3 C#4', 'A5:1.5 G5:0.5 E5:2'],
      ['D2 D3 F#3 A3', 'F#5:1 A5:1 D6:1.5 A5:0.5'],
      ['B1 F#3 B3 D4', 'B5:1 F#5:1 D5:2'],
      ['G2 G3 B3 D4', 'G5:0.5 A5:0.5 B5:1 D6:1 B5:1'],
      ['A1 E3 A3 C#4', 'C#6:1 A5:1 E5:2'],
      ['D2 D3 F#3 A3', 'D6:1 A5:0.5 F#5:0.5 G5:1 E5:1'],
      ['D2 D3 F#3 A3', 'D5:2 r:2'],
    ],
  },
};

/**
 * 장면마다 부르는 법 — song 곡 · lead 멜로디 악기 · arp 한 마디에 아르페지오 몇 번(4·8·16) · arpV 그 악기 ·
 * bass 'half'(1·3박) | 'one'(1박) | 'oct'(8분 뿌리·옥타브) · perc '' | 'shaker'(뒷박 8분)
 */
export const ARRANGE = {
  walk: { song: 'wind', lead: 'keys', arp: 8, arpV: 'pluck', bass: 'half', perc: '' },
  climb: { song: 'wind', lead: 'pizz', arp: 4, arpV: 'pluck', bass: 'one', perc: '' },
  glide: { song: 'wind', lead: 'flute', arp: 16, arpV: 'chime', bass: 'oct', perc: 'shaker' },
  cave: { song: 'cave', lead: 'bell', arp: 4, arpV: 'pluck', bass: 'one', perc: '' },
  // 🌀 태풍 섬 (v483)
  t_walk: { song: 'storm', lead: 'keys', arp: 8, arpV: 'pluck', bass: 'half', perc: 'shaker' },
  t_climb: { song: 'storm', lead: 'pizz', arp: 8, arpV: 'pluck', bass: 'half', perc: '' },
  t_glide: { song: 'storm', lead: 'flute', arp: 16, arpV: 'chime', bass: 'oct', perc: 'shaker' },
  t_battle: { song: 'storm', lead: 'keys', arp: 16, arpV: 'pluck', bass: 'oct', perc: 'shaker' },
};
export const SCENES = Object.keys(ARRANGE);

/** 장면 → 부르는 법 (모르는 장면은 들판) */
export function arrangeFor(scene) {
  return Object.prototype.hasOwnProperty.call(ARRANGE, scene) ? ARRANGE[scene] : ARRANGE.walk;
}
/** 장면 → 곡 */
export function songOf(scene) {
  return ISLE_SONGS[arrangeFor(scene).song];
}
/** 한 마디 길이(초) */
export function barSec(song) {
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

/**
 * 한 마디의 소리들 (순수) → [{ v, f, at, d }] (at·d는 박) — 그 장면의 악기로
 * 시험이 마디마다 박 수·음 범위를 보고, scheduleBar가 그대로 소리 낸다
 */
export function barEvents(scene, i) {
  const a = arrangeFor(scene);
  const song = ISLE_SONGS[a.song];
  const n = song.bars.length;
  const [chord, mel] = song.bars[((i % n) + n) % n];
  const tones = chord.split(/\s+/);
  const rf = noteFreq(tones[0]);
  const arp = tones.slice(1);
  const out = [];
  let at = 0;
  for (const m of parseMelody(mel)) {
    if (m.note !== 'r') out.push({ v: a.lead, f: noteFreq(m.note), at, d: m.beats });
    at += m.beats;
  }
  // 아르페지오 — 위로 올라갔다 내려오는 차례(1 2 3 4 3 2 …)라 같은 음이 연달아 두 번 나지 않는다
  const order = arp.length > 2 ? [...arp, ...arp.slice(1, -1).reverse()] : arp;
  const step = BEATS / a.arp;
  for (let k = 0; k < a.arp; k++) out.push({ v: a.arpV, f: noteFreq(order[k % order.length]), at: k * step, d: step * 0.9 });
  if (a.bass === 'half') out.push({ v: 'bass', f: rf, at: 0, d: 1.8 }, { v: 'bass', f: rf, at: 2, d: 1.8 });
  else if (a.bass === 'oct') for (let k = 0; k < 8; k++) out.push({ v: 'bass', f: k % 2 ? rf * 2 : rf, at: k / 2, d: 0.42 });
  else out.push({ v: 'bass', f: rf, at: 0, d: 3.6 });
  if (a.perc === 'shaker') for (let k = 0; k < 4; k++) out.push({ v: 'shaker', f: 0, at: k + 0.5, d: 0.1 });
  return out;
}

/**
 * 짧은 축하 소리 (박 · 빠르기 120) — 🚪 동굴 문·💡 등불(open) · 🔥🌿 타입 힘(power) · 🐚 조개 넷(pick) · 🌅 해 질 녘(dusk)
 * 음악을 꺼 두면 안 난다(효과음 sfx는 따로 그대로)
 */
export const JINGLES = {
  open: ['C5:0.25', 'E5:0.25', 'G5:0.25', 'C6:1'],
  power: ['G5:0.25', 'B5:0.25', 'D6:0.75'],
  pick: ['E5:0.25', 'G5:0.25', 'C6:0.25', 'E6:0.25', 'G6:1'],
  dusk: ['D6:0.75', 'B5:0.75', 'G5:0.75', 'D5:0.75', 'G4:2'],
};
export const JINGLE_BPM = 120;
/** 축하 소리 → [{ v: 'bell', f, at, d }] (모르는 것은 빈 배열) */
export function jingleEvents(kind) {
  const list = Object.prototype.hasOwnProperty.call(JINGLES, kind) ? JINGLES[kind] : [];
  const out = [];
  let at = 0;
  for (const tok of list) {
    const [n, b] = tok.split(':');
    out.push({ v: 'bell', f: noteFreq(n), at, d: Number(b) });
    at += Number(b);
  }
  return out;
}

/**
 * 자연 소리 — 가끔 나는 짧은 소리만(늘 깔리는 소리는 없다 · v458) · 새는 들판에서 비가 안 올 때 · 물방울은 동굴에서
 */
export const AMB = {
  walk: { birds: true, drips: false },
  climb: { birds: false, drips: false },
  glide: { birds: false, drips: false },
  cave: { birds: false, drips: true },
  t_walk: { birds: true, drips: false }, // 태풍이 잠든 날에만 (비 오는 동안은 안 운다)
  t_climb: { birds: false, drips: false },
  t_glide: { birds: false, drips: false },
  t_battle: { birds: false, drips: false },
};
export function ambFor(scene) {
  return Object.prototype.hasOwnProperty.call(AMB, scene) ? AMB[scene] : AMB.walk;
}
export const AMB_LEVEL = { bird: 0.05, drip: 0.06 };

// ───────────────────── 소리 (여기부터 Web Audio) ─────────────────────

/**
 * 고른 잡음 값 n개 (-1~1 · 같은 씨앗 — 늘 같은 잡음) · xorshift32(주기 2^32−1)
 * v457의 `x * 1103515245`는 곱이 2^53을 넘어 아래 자리를 잃었다 → 1만 남짓마다 되풀이(48kHz에서 0.22초) · 홀수가 거의 없음
 */
export function noiseData(n, seed = 24680) {
  const d = new Float32Array(n);
  let x = (seed >>> 0) || 1;
  for (let i = 0; i < n; i++) {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    d[i] = (x >>> 8) / 0x800000 - 1; // 위 24자리만 — Float32에 그대로 담겨 1로 올림되지 않는다 (Codex 296 P3)
  }
  return d;
}
let noiseBuf = null;
/** 잡음 0.5초 — 날기 셰이커(한 번에 0.07초)만 쓴다 */
function noise(ctx) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const n = Math.floor(ctx.sampleRate * 0.5);
  noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  noiseBuf.getChannelData(0).set(noiseData(n));
  return noiseBuf;
}

/** 소리 크기 — 멜로디가 가장 크고 아르페지오는 작게 · 효과음(sfx)보다 작게 섞이도록 bus에서 한 번 더 줄인다 */
// (v457 재기: 앱 크기로 RMS 들판 약 0.02 · 날기 약 0.023 — 🎮 게임기 음악 0.023과 비슷하게 · `.context/v457/measure457.mjs`)
export const LEVEL = { keys: 0.18, pizz: 0.17, flute: 0.12, bell: 0.14, chime: 0.06, pluck: 0.05, bass: 0.15, shaker: 0.03 };

/** 한 소리 (음높이는 처음부터 끝까지 그대로 — 떨림 없음) → [{ o, end }] */
function voice(ctx, out, e, at, dur) {
  const g = ctx.createGain();
  g.connect(out);
  const live = [];
  const peak = LEVEL[e.v] || 0.05;
  const osc = (type, f, gainTo) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    o.connect(gainTo);
    return o;
  };
  if (e.v === 'shaker') {
    const s = ctx.createBufferSource();
    s.buffer = noise(ctx);
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 6000;
    g.gain.setValueAtTime(peak, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    s.connect(f).connect(g);
    s.start(at, Math.random() * 0.4);
    s.stop(at + 0.07);
    live.push({ o: s, end: at + 0.07 });
    return live;
  }
  // 소리 모양: 피아노·종·피치카토·기타는 「톡 치고 저절로 사라짐」 · 플루트·베이스는 「불어서 이어짐」
  const decay = { keys: Math.min(1.6, dur * 1.2 + 0.3), bell: 1.2, chime: 0.5, pizz: 0.22, pluck: Math.min(0.35, dur + 0.1) }[e.v];
  const end = decay ? at + decay + 0.05 : at + dur + 0.2;
  if (decay) {
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  } else {
    const att = e.v === 'flute' ? 0.05 : 0.01;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + att);
    g.gain.setValueAtTime(peak, at + Math.max(att + 0.01, dur * 0.85));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.12);
  }
  let input = g;
  if (e.v === 'pluck') {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    lp.connect(g);
    input = lp;
  }
  const main = osc(e.v === 'flute' || e.v === 'bell' || e.v === 'chime' ? 'sine' : 'triangle', e.f, input);
  main.start(at);
  main.stop(end);
  live.push({ o: main, end });
  if (e.v === 'keys' || e.v === 'bell' || e.v === 'chime') {
    // 옥타브 위 배음을 작게 — 피아노·종의 맑은 끝 (어긋나게 튜닝하지 않는다 — 웅웅 울림 없이)
    const g2 = ctx.createGain();
    g2.gain.value = e.v === 'keys' ? 0.25 : 0.3;
    g2.connect(g);
    const o2 = osc('sine', e.f * 2, g2);
    o2.start(at);
    o2.stop(end);
    live.push({ o: o2, end });
  }
  return live;
}

/**
 * 곡이 지나가는 길 — 높은 모서리만 조금 깎아(귀가 아프지 않게) 정해진 크기로 out에
 * 압축기는 쓰지 않는다(게임기 음악 시안 1판 — 킥마다 울렁임) · 소리마다 크기를 낮춰 넘치지 않게(시험이 최고점을 잰다)
 */
export function makeBus(ctx, out) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 8000;
  lp.Q.value = 0.5;
  const g = ctx.createGain();
  g.gain.value = 1.2;
  lp.connect(g).connect(out);
  return lp;
}

/** 한 마디를 at(초)부터 그 장면의 악기로 예약 → [{ o, end }] (멈출 때 쓴다) */
export function scheduleBar(ctx, input, scene, i, at) {
  const beat = barSec(songOf(scene)) / BEATS;
  const live = [];
  for (const e of barEvents(scene, i)) live.push(...voice(ctx, input, e, at + e.at * beat, e.d * beat));
  return live;
}
/** 축하 소리를 at(초)부터 → [{ o, end }] */
export function scheduleJingle(ctx, input, kind, at) {
  const beat = 60 / JINGLE_BPM;
  const live = [];
  for (const e of jingleEvents(kind)) live.push(...voice(ctx, input, e, at + e.at * beat, e.d * beat));
  return live;
}

/** 🐦 새 — 짧게 두세 번 지저귐 (rnd = 0~1 무작위) → [{ o, end }] */
export function chirp(ctx, out, at, rnd = Math.random) {
  const live = [];
  const n = 2 + Math.floor(rnd() * 2);
  const base = 2600 + rnd() * 900;
  for (let k = 0; k < n; k++) {
    const t = at + k * (0.11 + rnd() * 0.05);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(base, t);
    o.frequency.exponentialRampToValueAtTime(base * 1.35, t + 0.06);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(AMB_LEVEL.bird, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.1);
    live.push({ o, end: t + 0.1 });
  }
  return live;
}
/** 💧 물방울 — 똑 (높은 음이 조금 내려가며 사라짐) → [{ o, end }] */
export function drip(ctx, out, at, rnd = Math.random) {
  const f0 = 1300 + rnd() * 500;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f0, at);
  o.frequency.exponentialRampToValueAtTime(f0 * 0.7, at + 0.1);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(AMB_LEVEL.drip, at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + 0.18);
  return [{ o, end: at + 0.18 }];
}
