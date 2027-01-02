// 🔊 효과음(파일 없이 Web Audio로 합성) + 📳 진동. 설정에서 끌 수 있음.
// 오디오 컨텍스트는 사용자 터치 안에서 만들어야 소리가 나므로, 버튼 핸들러에서 unlock()을 먼저 부른다.

let ctx = null;
let noiseBuf = null;
let soundOn = true;
let vibrateOn = true;

export function setSfxEnabled(on) { soundOn = !!on; }
/** 효과음을 켜 두었나 (🎂 생일 노래 v453 — 효과음을 끄면 노래도 소리 없이) */
export function sfxEnabled() { return soundOn; }
export function setVibrateEnabled(on) { vibrateOn = !!on; }

/** 사용자 제스처 안에서 호출: 오디오 컨텍스트 생성/재개 */
export function unlock() {
  if (!soundOn) return;
  unlockMusic();
}

/** 🌿 잔잔한 배경 음악(calm.js, v317)용 — 효과음 설정과 상관없이 컨텍스트를 만들고 깨운다 (음악은 🎵 단추가 정한다) */
export function unlockMusic() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx || ctx.state === 'closed') ctx = new AC();
    // 'suspended'뿐 아니라 'interrupted'(전화·다른 앱이 소리를 가져감)도 누를 때 다시 깨운다 (🔍 Codex 123차 #2)
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { /* 오디오 불가 */ }
}

function ac() {
  if (!soundOn || !ctx || ctx.state !== 'running') return null;
  return ctx;
}

/**
 * 🎵 배경음악(bgm.js)이 같은 오디오 컨텍스트를 쓰도록 내준다.
 * 안드로이드는 컨텍스트를 여러 개 만들면 소리가 안 나는 기기가 있어 하나를 나눠 쓴다.
 * 효과음 설정과는 별개로 돌아가야 하므로 soundOn 여부는 보지 않는다 (BGM은 자기 설정이 따로 있다).
 */
export function audioContext() {
  return ctx && ctx.state !== 'closed' ? ctx : null;
}

/** 단순 음: 주파수(시작→끝), 파형, 길이, 세기 */
function tone(c, { freq, freqEnd, type = 'sine', at = 0, dur = 0.15, gain = 0.18 }) {
  const o = c.createOscillator();
  const g = c.createGain();
  const t0 = c.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

/** 바람 소리용 백색소음 (한 번 만들어 재사용) */
function noise(c) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource();
  s.buffer = noiseBuf;
  return s;
}

export const sfx = {
  /** 몬스터볼 날아감: 슝 (소음 + 필터 스윕) */
  whoosh() {
    const c = ac(); if (!c) return;
    const s = noise(c);
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.2;
    const g = c.createGain();
    const t0 = c.currentTime;
    f.frequency.setValueAtTime(400, t0);
    f.frequency.exponentialRampToValueAtTime(2200, t0 + 0.35);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
    s.connect(f).connect(g).connect(c.destination);
    s.start(t0);
    s.stop(t0 + 0.5);
  },
  /** 맞음: 퍽 */
  hit() {
    const c = ac(); if (!c) return;
    tone(c, { freq: 220, freqEnd: 60, type: 'square', dur: 0.12, gain: 0.2 });
  },
  /** ✋ 등짝 스매싱: 짝! (v495 — 아주 짧은 소음 두 번 + 낮은 퉁) */
  slap() {
    const c = ac(); if (!c) return;
    for (const [at, peak] of [[0, 0.55], [0.018, 0.3]]) {
      const s = noise(c);
      const f = c.createBiquadFilter();
      const g = c.createGain();
      const t0 = c.currentTime + at;
      f.type = 'bandpass';
      f.frequency.value = 1900;
      f.Q.value = 0.7;
      g.gain.setValueAtTime(peak, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      s.connect(f).connect(g).connect(c.destination);
      s.start(t0);
      s.stop(t0 + 0.13);
    }
    tone(c, { freq: 190, freqEnd: 70, type: 'sine', dur: 0.12, gain: 0.22 });
  },
  /** 볼 흔들림: 톡 */
  tick() {
    const c = ac(); if (!c) return;
    tone(c, { freq: 900, freqEnd: 500, type: 'sine', dur: 0.07, gain: 0.15 });
  },
  /** 잡힘: 띠링♪ (도→미→솔→도) */
  success() {
    const c = ac(); if (!c) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(c, { freq: f, at: i * 0.11, dur: i === 3 ? 0.5 : 0.14, gain: 0.16 }));
  },
  /** 도망감: 뿌웅 (내려가는 두 음) */
  fail() {
    const c = ac(); if (!c) return;
    tone(c, { freq: 330, freqEnd: 260, type: 'triangle', dur: 0.22, gain: 0.15 });
    tone(c, { freq: 262, freqEnd: 180, type: 'triangle', at: 0.22, dur: 0.4, gain: 0.15 });
  },
  /** 레벨 업: 올라가는 팡파르 */
  levelUp() {
    const c = ac(); if (!c) return;
    [392, 523, 659, 784, 1047].forEach((f, i) => tone(c, { freq: f, at: i * 0.09, dur: i === 4 ? 0.6 : 0.12, gain: 0.16, type: 'triangle' }));
  },
  /** 퍼즐 정답: 딩동 */
  ding() {
    const c = ac(); if (!c) return;
    tone(c, { freq: 880, dur: 0.12, gain: 0.14 });
    tone(c, { freq: 1175, at: 0.12, dur: 0.3, gain: 0.14 });
  },
  /** 퍼즐 오답: 삐 (짧고 부드럽게) */
  wrong() {
    const c = ac(); if (!c) return;
    tone(c, { freq: 200, freqEnd: 150, type: 'triangle', dur: 0.25, gain: 0.12 });
  },
  /** 🚀 로켓단 경보: 삐뽀삐뽀 (두 음을 번갈아) */
  siren() {
    const c = ac(); if (!c) return;
    for (let i = 0; i < 6; i++) tone(c, { freq: i % 2 ? 620 : 880, at: i * 0.2, dur: 0.18, gain: 0.09, type: 'square' });
  },
  /** ⚡ 공격: 지지직 (높은 소음을 짧게) */
  zap() {
    const c = ac(); if (!c) return;
    const s = noise(c);
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    const g = c.createGain();
    const t0 = c.currentTime;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
    s.connect(f).connect(g).connect(c.destination);
    s.start(t0);
    s.stop(t0 + 0.3);
    tone(c, { freq: 1200, freqEnd: 300, type: 'sawtooth', dur: 0.25, gain: 0.07 });
  },
  /** 💥 폭발: 쾅 (낮은 소음 + 내려가는 음) */
  boom() {
    const c = ac(); if (!c) return;
    const s = noise(c);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    const g = c.createGain();
    const t0 = c.currentTime;
    f.frequency.setValueAtTime(900, t0);
    f.frequency.exponentialRampToValueAtTime(120, t0 + 0.7);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.4, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.8);
    s.connect(f).connect(g).connect(c.destination);
    s.start(t0);
    s.stop(t0 + 0.85);
    tone(c, { freq: 140, freqEnd: 40, type: 'sine', dur: 0.6, gain: 0.25 });
  },
  /** 🎹 피아노 건반 한 음 (🏠 일상 행동, 2026-10-18) — hz는 건반 주파수 · 맑은 배음을 조금 얹는다 */
  key(hz) {
    const c = ac(); if (!c) return;
    const f = Number(hz);
    if (!(f >= 100 && f <= 2000)) return;
    tone(c, { freq: f, type: 'triangle', dur: 0.55, gain: 0.2 });
    tone(c, { freq: f * 2, type: 'sine', dur: 0.3, gain: 0.04 });
  },
  /** ✨ 반짝: 높은 음 셋 (하늘 저편의 별) */
  twinkle() {
    const c = ac(); if (!c) return;
    [1568, 2093, 2637, 3136].forEach((f, i) => tone(c, { freq: f, at: i * 0.07, dur: i === 3 ? 0.6 : 0.1, gain: 0.08 }));
  },
  // ── 🎣 학습 낚시터 (v366) ──
  /** 찌가 물에 퐁당 */
  plop() {
    const c = ac(); if (!c) return;
    tone(c, { freq: 520, freqEnd: 150, type: 'sine', dur: 0.16, gain: 0.22 });
    burst(c, 'bandpass', 1400, 0.12, 0.08);
  },
  /** 릴 감는 짤깍 하나 (감는 동안 자주 부른다 — 작게) */
  reel() {
    const c = ac(); if (!c) return;
    burst(c, 'highpass', 3200, 0.025, 0.06);
  },
  /** 드랙이 풀리는 지이익 */
  drag() {
    const c = ac(); if (!c) return;
    tone(c, { freq: 1100, freqEnd: 700, type: 'sawtooth', dur: 0.35, gain: 0.05 });
    burst(c, 'highpass', 2400, 0.35, 0.08);
  },
  /** 물고기가 물을 튀김 */
  splash() {
    const c = ac(); if (!c) return;
    burst(c, 'lowpass', 2200, 0.4, 0.22);
    tone(c, { freq: 240, freqEnd: 90, type: 'sine', dur: 0.2, gain: 0.1 });
  },
  // ── 😋 먹기 (v470 — 한 입마다 꼴에 맞는 소리) ──
  /** 냠냠 씹기 — 낮게 거른 짧은 잡음 셋 */
  munch() {
    const c = ac(); if (!c) return;
    [0, 0.11, 0.21].forEach((at, i) => burst(c, 'lowpass', 760 - i * 130, 0.075, 0.52 - i * 0.1, at));
  },
  /** 바삭·아삭 — 높게 거른 아주 짧은 잡음 넷 */
  crunch() {
    const c = ac(); if (!c) return;
    [0, 0.05, 0.11, 0.18].forEach((at, i) => burst(c, 'bandpass', 2600 + (i % 2) * 900, 0.04, 0.44 - i * 0.07, at));
  },
  /** 후루룩 — 거름틀을 올리며 잡음을 잘게 끊어 */
  slurp() {
    const c = ac(); if (!c) return;
    for (let i = 0; i < 7; i++) burst(c, 'bandpass', 700 + i * 260, 0.055, 0.24 + i * 0.03, i * 0.05);
  },
  /** 쪼옥 빨대 — 바람 잡음 + 작은 뽀글 셋 */
  sip() {
    const c = ac(); if (!c) return;
    burst(c, 'bandpass', 1500, 0.24, 0.15);
    [0.05, 0.12, 0.19].forEach((at, i) => tone(c, { freq: 340 + i * 70, freqEnd: 520 + i * 60, at, dur: 0.05, gain: 0.12 }));
  },
  /** 🎒 대여행 기술 소리 (v375) — kind는 효과 꼴(jrscene.fxKindOf(타입).k) · 모르는 꼴은 노말 */
  move(kind) {
    const c = ac(); if (!c) return;
    (MOVE_SFX[kind] || MOVE_SFX.normal)(c);
  },
};

/** 🎒 기술 소리 열두 가지 (v375) — 지브리 곡 위에 작게(세기 0.16 아래 · 맞음 「퍽」 0.2보다 작게) */
export const MOVE_SFX = {
  fire: (c) => { burst(c, 'lowpass', 900, 0.4, 0.14); tone(c, { freq: 160, freqEnd: 80, type: 'sawtooth', dur: 0.3, gain: 0.04 }); },
  water: (c) => { burst(c, 'bandpass', 1300, 0.3, 0.12); tone(c, { freq: 620, freqEnd: 280, dur: 0.2, gain: 0.07 }); },
  electric: (c) => { burst(c, 'highpass', 2200, 0.25, 0.09); tone(c, { freq: 1200, freqEnd: 300, type: 'sawtooth', dur: 0.22, gain: 0.04 }); },
  grass: (c) => { for (let i = 0; i < 3; i++) burst(c, 'bandpass', 2600 + i * 400, 0.08, 0.08, i * 0.09); },
  ice: (c) => { [2093, 2637, 3136].forEach((f, i) => tone(c, { freq: f, at: i * 0.06, dur: 0.12, gain: 0.05 })); },
  rock: (c) => { tone(c, { freq: 120, freqEnd: 50, dur: 0.3, gain: 0.15 }); burst(c, 'lowpass', 420, 0.25, 0.12); },
  ghost: (c) => { tone(c, { freq: 520, freqEnd: 240, dur: 0.45, gain: 0.07 }); tone(c, { freq: 540, freqEnd: 250, dur: 0.45, gain: 0.05 }); },
  psychic: (c) => { tone(c, { freq: 320, freqEnd: 960, dur: 0.4, gain: 0.07 }); tone(c, { freq: 480, freqEnd: 1440, type: 'triangle', dur: 0.4, gain: 0.03 }); },
  fairy: (c) => { [1568, 2093, 2637].forEach((f, i) => tone(c, { freq: f, at: i * 0.06, dur: i === 2 ? 0.35 : 0.1, gain: 0.06 })); },
  dragon: (c) => { tone(c, { freq: 110, freqEnd: 70, type: 'sawtooth', dur: 0.45, gain: 0.06 }); burst(c, 'lowpass', 600, 0.4, 0.1); },
  flying: (c) => { sweep(c, 600, 2600, 0.32, 0.12); },
  normal: (c) => { tone(c, { freq: 220, freqEnd: 60, type: 'square', dur: 0.12, gain: 0.12 }); },
};

/** 바람 소리 — 거름틀 높이를 올리며 (🎒 비행 기술) */
function sweep(c, from, to, dur, gain) {
  const s = noise(c);
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.2;
  const g = c.createGain();
  const t0 = c.currentTime;
  f.frequency.setValueAtTime(from, t0);
  f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.06);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f).connect(g).connect(c.destination);
  s.start(t0);
  s.stop(t0 + dur + 0.02);
}

/** 짧은 물소리 — 백색소음을 거름틀 하나로 (🎣) · at초 뒤에 (🎒 풀 기술은 세 번) */
function burst(c, type, hz, dur, gain, at = 0) {
  const s = noise(c);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = hz;
  const g = c.createGain();
  const t0 = c.currentTime + at;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f).connect(g).connect(c.destination);
  s.start(t0);
  s.stop(t0 + dur + 0.02);
}

/** 진동 (지원 기기에서만, 설정 꺼져 있으면 무시) */
export function vibrate(pattern) {
  if (!vibrateOn || !navigator.vibrate) return;
  try { navigator.vibrate(pattern); } catch { /* 무시 */ }
}
