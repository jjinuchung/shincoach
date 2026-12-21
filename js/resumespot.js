// 📍 영상을 열 때 이어 볼 자리 (v474 — 2026-12-21 아버님: 「그전에 끝낸 부분부터 시작하지 않고 처음부터 시작된다」)
//
// 이어 볼 자리는 영상 기록의 lastCue(문장을 옮길 때마다 저장)다. 그런데 그 값이 어떤 까닭으로 앞으로 밀리면
// (재생 시각이 0으로 돌아간 채 다음 문장 맞추기가 0번을 저장하는 따위) 아이는 처음부터 문장을 눌러 가며 제자리를 찾아야 했다.
// → 끝낸 문장(track 기록 done)을 앞에서부터 이어 보아 「하던 곳」을 셈하고, 저장 자리가 그보다 두 문장 넘게 뒤처졌으면 하던 곳에서 연다.
//   · 멀리 떨어진 끝낸 문장 하나(좋아하는 장면으로 건너뛰어 한 문장)는 하던 곳으로 치지 않는다 — 끝내지 않은 문장이 RESUME_GAP개 넘게 이어지면 거기서 멈춘다
//   · 다 끝낸 영상은 저장 자리 그대로(일부러 처음부터 다시 보는 중일 수 있다)
//   · 한 문장 차이(끝낸 문장에서 따라 말하기를 하다 닫음)는 저장 자리 그대로 — 따라 말하기를 건너뛰게 하지 않는다
//   · 저장 자리가 아직 안 끝낸 문장이면 그대로 — 건너뛴 빈 곳을 일부러 공부하러 돌아간 자리일 수 있다(Codex 332 P2) ·
//     밀려난 자리(처음 따위)는 오래전에 끝낸 문장이다
// 순수 함수만 — 아무것도 import하지 않는다 (player.js가 부른다)

/** 끝내지 않은 문장이 이만큼 넘게 이어지면 그 뒤의 끝낸 문장은 「하던 곳」으로 치지 않는다 */
export const RESUME_GAP = 20;

/**
 * 하던 곳 — 앞에서부터 끝낸 문장을 이어 본 마지막 끝낸 문장의 다음 번호 (끝낸 문장이 없으면 0 · 다 끝냈으면 n)
 * @param {number} n 문장 수 · @param {(i:number) => boolean} isDone i번 문장을 끝냈나 · @param {number} [gap]
 */
export function frontierOf(n, isDone, gap = RESUME_GAP) {
  const len = Number.isInteger(n) && n > 0 ? n : 0;
  let last = -1;
  let run = 0;
  for (let i = 0; i < len; i++) {
    if (isDone(i)) { last = i; run = 0; continue; }
    run += 1;
    if (run > gap) break;
  }
  return last + 1;
}

/**
 * 열 때 시작할 문장 — { idx, moved } · moved = 저장 자리가 뒤처져 하던 곳으로 옮겼다(📤 영어 줄 「📍 하던 곳으로 옮겨 엶」)
 * @param {number} n 문장 수 · @param {number} lastCue 저장 자리 · @param {(i:number) => boolean} isDone
 */
export function resumeStart(n, lastCue, isDone) {
  if (!(Number.isInteger(n) && n > 0)) return { idx: 0, moved: false };
  const saved = Math.min(Math.max(Number.isInteger(lastCue) ? lastCue : 0, 0), n - 1);
  const f = frontierOf(n, isDone);
  if (f >= n) return { idx: saved, moved: false }; // 다 끝낸 영상
  if (f - saved >= 2 && isDone(saved)) return { idx: f, moved: true };
  return { idx: saved, moved: false };
}
