// 🏠 홈이 맨 위에 보이나 — 저절로 뜨는 창(❄️ 날씨 옷 받기 wxview · 🏆 명예의 전당 hallview)이 함께 본다 (v490에서 wxview.js 것을 옮김)
// 홈 화면이고, 화면 가운데를 덮은 창(대화상자·🏡 집·🏝️ 섬 같은 겹친 창)이 없을 때만 — 공부 화면이나 다른 창 위에 뜨지 않게.
// 창 이름 목록이 아니라 「화면 가운데에 무엇이 보이나」로 봐서, 새 창이 생겨도 빠뜨리지 않는다
let opening = 0;
/** 누른 창이 준비 중 — 🎣 낚시터·🏝️ 섬은 기록을 다 읽은 뒤에야 떠서, 그동안은 홈이 비어 보인다 (v490 · Codex 371) · 돌려준 함수를 끝날 때(실패해도) 부른다 */
export function holdHome() {
  opening += 1;
  let done = false;
  return () => { if (!done) { done = true; opening -= 1; } };
}

export function homeFree() {
  if (typeof document === 'undefined' || document.hidden) return false; // 내려간 창(다른 앱·다른 탭)은 띄우지 않는다 (Codex 304 P2)
  if (opening > 0) return false;
  const v = document.getElementById('view-home');
  if (!v || v.hidden || document.querySelector('dialog[open]')) return false;
  const e = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  return !!e && v.contains(e);
}
