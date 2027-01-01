// 🔊 말소리가 나오는 동안 음악을 멈출까 — 🧩⚔️ 이벤트 음악(bgm.js · v488)의 규칙을 🏝️ 섬(islebgm.js)·🍳 주방(cookbgm.js)도 함께 쓴다
// (v491 · 2027-01-01 아버님 「영어 말소리가 나올 때 음악이 동시에 들려서 듣기 불편해」 → 섬·주방도 「그렇게 해」)
// ★ 켜는 신호·끄는 신호의 짝을 믿지 않는다 — look()이 부를 때마다(0.1초) 처음부터 다시 따진다. 시작만 신호(voiceSoon)로 먼저 안다
// 화면을 만지지 않는다 · 음악을 빼고 들이는 일은 부르는 쪽이

/** 정해 둔 값 (ms) — fade: 뺄 때 빨리 · rest: 말소리가 끝나고 다시 들어오기까지 · ttsMax: 이만큼 넘게 안 끝나는 읽기는 고장으로 보고 무시(음악이 영영 안 나오지 않게) */
export const VOICE = { fade: 120, rest: 1200, ttsMax: 20000 };

/**
 * 🎧 들린 초 모으기 — 낱말을 읽을 때마다 끊겨도 1초 아래를 버리지 않고 다음 도막에 잇는다 (📤 들린 초 · v491 Codex 373차)
 * add(들린 초, 날) → 지금 적을 초(정수) · 날이 바뀌면 남은 1초 아래는 버린다
 */
export function makeHeard(max) {
  let left = 0;
  let day = '';
  return {
    add(sec, d) {
      if (d !== day) { left = 0; day = d; }
      left += Math.max(0, Math.min(max, sec));
      const n = Math.floor(left + 1e-6);
      left = Math.max(0, left - n);
      return n;
    },
  };
}

/**
 * 지금 말소리가 나오고 있나 → { video, tts }
 * video = 화면의 영상이 소리를 내며 도는 중 (멈춤·끝남·소리 끔은 아님) · tts = 음성 합성이 읽는 중(또는 곧 읽음)
 */
export function voiceNow(doc, win) {
  let video = false; let tts = false;
  try { for (const v of doc.querySelectorAll('video')) if (!v.paused && !v.ended && !v.muted && v.volume > 0) video = true; } catch { /* 화면 없이 */ }
  try { const s = win.speechSynthesis; tts = !!(s && (s.speaking || s.pending)); } catch { /* 음성 합성이 없는 기기 */ }
  return { video, tts };
}

/** 🔊 이제 낱말을 읽는다 — 음악이 먼저 빠지게 (읽기 바로 앞에서 부른다 · 못 알려도 읽기는 그대로) */
export function voiceSoon() {
  try { window.dispatchEvent(new CustomEvent('shincoach:ttsstart')); } catch { /* 0.1초 보기가 안다 */ }
}

/** 말소리 지킴이 하나 — 음악마다 따로 만든다 */
export function makeVoiceHold(deps = {}) {
  const voice = deps.voice || (() => voiceNow(typeof document === 'undefined' ? null : document, typeof window === 'undefined' ? null : window));
  const now = deps.now || (() => performance.now());
  let hold = false;  // 지금 멈춰 있어야 하나
  let at = 0;        // 마지막으로 말소리가 난 때
  let from = null;   // 읽기가 시작된 때 (고장 지킴이)
  return {
    /** 지금 멈춰야 하나 */
    look() {
      const t = now();
      const v = voice();
      if (!v.tts) from = null; else if (from === null) from = t;
      if (v.video || (v.tts && t - from < VOICE.ttsMax)) { hold = true; at = t; } else if (hold && t - at >= VOICE.rest) hold = false;
      return hold;
    },
    /** 낱말 읽기를 누름 — 앞 낱말이 안 끝난 채여도 이 낱말부터 새로 잰다 */
    start() { from = null; hold = true; at = now(); },
    /** 창을 새로 열 때 */
    reset() { hold = false; from = null; },
  };
}
