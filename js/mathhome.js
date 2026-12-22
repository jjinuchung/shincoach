// 🏠 수학 첫 화면 (v475) — ☀️ 큰 카드의 파트너 말풍선 · 놀이 작은 칸(⚡ 🐾 🧩 🕵️) · 칸의 상 그림 줄 · ✨ 보너스 칩
// 말과 칸 모양만 여기에 둔다 — 화면 그리기는 math.js와 각 놀이 화면(mathpokeview·mathpuzzleview·detectiveview)이 맡는다.
// 놀이 화면들이 함께 쓰므로 다른 모듈을 import하지 않는다(놀이 화면은 math.js를 import하지 않는다 — 같은 까닭).
// 아이 화면이라 셈 문구(몇 번 남음·몇 판째)는 쓰지 않는다.

/** ☀️ 카드 파트너 말풍선 — 날마다 하나씩 돌아가며 (아버님 「추천대로」 12-21) */
export const HOME_SAY = ['같이 풀어 보자!', '오늘도 해 보자!', '천천히 해도 괜찮아!', '하나씩 풀어 보자!', '나도 응원할게!', '오늘은 뭘 배울까?', '준비됐지?'];

/** 'YYYY-MM-DD' → 1970-01-01부터 날 수 (읽지 못하면 0) */
function dayNo(day) {
  const t = Date.parse(`${day}T00:00:00Z`);
  return Number.isFinite(t) ? Math.floor(t / 86400000) : 0;
}

/**
 * ☀️ 카드 말풍선 (순수) — 📬 답장이 왔으면 답장부터 · 오늘 완주했으면 칭찬 · ☀️ 다시 시작 판이면 「이것 하나면 끝」 · 아니면 날마다 돌아가며
 * @param {{day:string, done?:boolean, unread?:boolean, comeback?:boolean}} o
 */
export function homeSay({ day, done = false, unread = false, comeback = false } = {}) {
  if (unread) return '아빠 답장이 왔어!';
  if (done) return '오늘도 멋졌어!';
  if (comeback) return '오늘은 이것 하나면 ☀️ 끝!';
  const n = HOME_SAY.length;
  return HOME_SAY[((dayNo(day) % n) + n) % n];
}

/**
 * ⚡·🐾 칸 상 그림 줄 (순수) — 🎯가 남았으면 「다 맞히면 🎯」 · 다 받았고 오늘 한 판 했으면 「한 판 더」 · 아니면 「지금은 연습」
 * (⚡와 🐾의 🎯는 같은 하루 몫 — 🐾로 다 받으면 ⚡ 칸도 연습)
 */
export function quickPrize(left, done) {
  return left ? '다 맞히면 🎯' : done ? '한 판 더' : '지금은 연습';
}

/** 🧩·🕵️ 칸 상 그림 줄 (순수) — 오늘 끝낸 판이 있으면 「한 판 더」, 아니면 받을 것 그림만(🎯는 아직 기회가 있을 때만) */
export function stonePrize(got, prize) {
  if (got >= 1) return '한 판 더';
  return ['💰', prize && prize.left && !prize.won ? '🎯' : '', '🔷'].filter(Boolean).join(' · ');
}

/** ✨ 오늘의 보너스 칩 (순수) — 받았으면 받았다고 · 기회가 남았으면 ☀️에서 처음에 잘 맞히면 · 지났으면 내일 (v421 sunPrizeOf) */
export function bonusChip(sp, text) {
  if (sp && sp.won) return `✅ 보너스 ${text} 받았어요`;
  if (sp && sp.left) return `✨ 처음에 잘 맞히면 ${text}`;
  return `✨ 보너스 ${text} — 내일 또 기회가 있어요`;
}

/** ⚡ 첫 문제 맨 위 한 줄 (순수) — 사다리 칸에서 뺀 규칙 줄 (v475) */
export function quickRule(left) {
  return left ? '배운 것에서 3문제 — 다 맞히면 🎯 포켓몬 잡기!' : '오늘 🎯는 다 받았어요 — 지금은 연습이에요 (⚡💰)';
}

/** 🐾 첫 문제 맨 위 한 줄 (순수) — 사다리 칸에서 뺀 규칙 줄 (v475) */
export function pokeRule(left) {
  return left ? '내 포켓몬의 진짜 도감 숫자로 5문제 — 다 맞히면 🎯 포켓몬 잡기!' : '내 포켓몬의 진짜 도감 숫자로 5문제 — 오늘 🎯는 다 받았어요, 지금은 연습이에요';
}

function span(cls, text) {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = text;
  return s;
}

/**
 * 놀이 작은 칸 하나 (v475) — 큰 그림 · 이름 · 상 그림 줄 · 오늘 했으면 오른쪽 위에 ✅ 오늘
 * cls는 예전 단추 이름(math-quick-btn·mpk-btn·mpz-btn·dtv-btn)을 그대로 — 색과 걷기 검사가 그 이름을 쓴다
 * @param {{cls:string, icon:string, name:string, prize:string, done?:boolean, onClick:Function}} o
 */
export function homeTile({ cls, icon, name, prize, done = false, onClick }) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `mh-tile ${cls}${done ? ' is-done' : ''}`;
  if (done) b.appendChild(span('mh-tile-done', '✅ 오늘'));
  const i = span('mh-tile-icon', icon);
  i.setAttribute('aria-hidden', 'true');
  b.appendChild(i);
  b.appendChild(span('mh-tile-name', name));
  b.appendChild(span('mh-tile-prize', prize));
  b.addEventListener('click', onClick);
  return b;
}
