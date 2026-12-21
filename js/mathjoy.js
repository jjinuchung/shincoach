// 🎉 수학 손맛 (v473 · 2026-12-21 아버님 「진행해」) — 순수 규칙만 (화면은 math.js · 시험 tests/mathjoy473.test.js)
//  · 맞히면 파트너가 문제 카드 옆에서 통통 + 별 반짝 + ⚡가 윗줄 칩으로 날아감 / 틀리면 파트너가 「괜찮아!」
//    ⚡는 숫자 없이 아이콘만 — 문항 ⚡💰는 편이 끝날 때 한꺼번에 주고(같은 날 몇 번째 편인지에 따라 반·없음) 끝 화면 보상 줄이 진짜 셈
//  · 문제 속 포켓몬 그림 — 문제 글에 잡은 포켓몬 이름이 나오면 그 그림을 글 옆에
//  보상·문제 내용·학습 단계는 그대로다

/** 파트너 말풍선이 떠 있는 시간(ms) */
export const JOY_MS = 1500;
/** 맞혔을 때 파트너 말 */
export const OK_SAY = ['잘했어!', '멋져!', '최고야!', '바로 그거야!'];
/** 틀렸을 때 파트너 말 — 다그치지 않는다 */
export const NO_SAY = ['괜찮아!', '다시 해 보자!', '천천히 해도 돼!'];

/** n번째 말 (돌려 가며 — 같은 말이 연달아 나오지 않게) */
export function joySay(ok, n) {
  const L = ok ? OK_SAY : NO_SAY;
  const k = Math.floor(Number(n) || 0);
  return L[((k % L.length) + L.length) % L.length];
}

/**
 * 문제 글에서 처음 나오는 포켓몬 하나 — 그림을 붙일 대상.
 * 글자 경계는 보지 않는다(한글은 「산호르곤은」처럼 조사가 바로 붙는다) · 같은 자리면 긴 이름이 먼저(이름 속 이름) ·
 * 한 글자 이름은 다른 낱말 속에 우연히 들기 쉬워 뺀다(그림만 안 붙을 뿐 문제는 그대로)
 * @param {string} text 문제 글
 * @param {Array<{ko:string}>} mons 그림이 있는 잡은 포켓몬
 * @returns {object|null} mons의 그 항목
 */
export function castMonOf(text, mons) {
  const t = typeof text === 'string' ? text : '';
  if (!t || !Array.isArray(mons)) return null;
  let best = null;
  let at = Infinity;
  for (const m of mons) {
    const ko = m && typeof m.ko === 'string' ? m.ko.trim() : '';
    if (ko.length < 2) continue;
    const i = t.indexOf(ko);
    if (i < 0) continue;
    if (i < at || (i === at && ko.length > best.ko.trim().length)) { best = m; at = i; }
  }
  return best;
}
