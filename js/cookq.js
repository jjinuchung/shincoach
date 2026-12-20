// 📝 요리 중 학습 문제 — 규칙 (v469 · 2026-12-20 아버님 「요리할 때도 학습 문제가 가끔 — 빈도는 네가 제안」 → 기본안 「추천대로 진행해」)
// 언제: 🍳 도구를 누른 뒤 손놀이 바로 앞에 📋 주문서 한 문제 — 그날 첫 요리엔 꼭 · 그 뒤로는 두 판에 한 번 · 하루 COOK_Q_MAX문제까지(그 뒤엔 요리만)
// 문제: 낚시터·섬 수수께끼와 같은 원천(journeyview.loadSources · lakeview.asker · 덜 한 과목이 더 자주) — 화면은 cookquiz.js
// 틀려도 요리는 그대로(실패 화면 없음 · 풀이를 보여 줌) · 맞히면 ✨ 정성 가득 요리(그림이 반짝 · 보상은 없음 — 💗는 지금처럼 하루 한 번)
// 기록: 하루 칸(db.js) — 도구를 누른 판 · 낸 문제 · 맞힌 문제 · 과목마다 낸·맞힌 · 과목마다 그날 차례 줄에서 넘긴 자리 → 📤 🍳📝 줄
// ★ 이 파일은 아무것도 import하지 않는다 — 시험이 그대로 부른다

/** 하루 문제 수 끝 · 몇 판에 한 번 */
export const COOK_Q_MAX = 10;
export const COOK_Q_EVERY = 2;
/** 하루 칸 — 도구를 누른 판 · 낸 문제(답한 것) · 맞힌 문제 · 잡아 둔 문제 자리(하루 COOK_Q_MAX — 창 둘이어도 넘지 않게 · Codex 318 P2) */
export const COOK_Q_DAY = { n: 'cookN', q: 'cookQ', ok: 'cookOk', slot: 'cookSlot' };
/** 과목마다 낸 문제·맞힌 문제 */
export const COOK_SUBJ_Q = { math: ['cookMathQ', 'cookMathOk'], english: ['cookEnQ', 'cookEnOk'], korean: ['cookKorQ', 'cookKorOk'], nonsul: ['cookNsQ', 'cookNsOk'] };
/** 과목마다 그날 차례 줄에서 넘긴 자리(다시 열면 그 뒤부터 · 📤엔 안 씀) */
export const COOK_AT = { math: 'cookMathAt', english: 'cookEnAt', korean: 'cookKorAt', nonsul: 'cookNsAt' };
/** db.js 하루 칸에 더할 열쇠 모두 */
export const COOK_Q_KEYS = [...Object.values(COOK_Q_DAY), ...Object.values(COOK_SUBJ_Q).flat(), ...Object.values(COOK_AT)];

const nz = (v) => Math.max(0, Math.floor(Number(v) || 0));

/**
 * 이번 판에 문제를 낼 차례인가 (순수) — d = 그날 하루 기록(이번 판을 세기 전)
 * 그날 첫 판(0) · 두 판에 한 번(0·2·4…) · 그날 잡은 문제 자리가 COOK_Q_MAX 아래일 때
 * (화면은 판 세기·자리 잡기를 db.claimDailyCount로 한 번에 — cookTurnDue)
 */
export function cookQDue(d) {
  const n = nz(d && d[COOK_Q_DAY.n]);
  const q = Math.max(nz(d && d[COOK_Q_DAY.q]), nz(d && d[COOK_Q_DAY.slot]));
  return q < COOK_Q_MAX && n % COOK_Q_EVERY === 0;
}
/**
 * 판을 센 뒤의 차례 (순수 · Codex 318 P2) — nAfter = 이번 판을 센 뒤의 판 수(선점 결과) · pending = 지난번에 차례였는데 못 낸 문제가 남았나
 * 차례면 문제 자리를 따로 잡는다(하루 COOK_Q_MAX까지)
 */
export function cookTurnDue(nAfter, pending = false) {
  const before = nz(nAfter) - 1;
  return !!pending || (before >= 0 && before % COOK_Q_EVERY === 0);
}

/** 답 하나를 적을 증분 (순수) — 낸 문제 · 과목 칸 · 맞혔으면 맞힌 칸도 */
export function cookAnswerDelta(subj, ok) {
  const k = COOK_SUBJ_Q[subj];
  if (!k) return { [COOK_Q_DAY.q]: 1, ...(ok ? { [COOK_Q_DAY.ok]: 1 } : {}) };
  return { [COOK_Q_DAY.q]: 1, [k[0]]: 1, ...(ok ? { [COOK_Q_DAY.ok]: 1, [k[1]]: 1 } : {}) };
}

/** 📤 사용 기록 한 줄 (순수) — 그날 요리를 안 했으면 '' · 「🍳 요리 5판 · 📝 요리 문제 맞힘/낸 3/3 (수학 1/1 · 영어 2/2)」 */
export function cookQDayLine(d) {
  if (!d) return '';
  const n = nz(d[COOK_Q_DAY.n]);
  const q = nz(d[COOK_Q_DAY.q]);
  if (!n && !q) return '';
  const KO = { math: '수학', english: '영어', korean: '국어', nonsul: '논술' };
  const per = Object.keys(COOK_SUBJ_Q).filter((s) => nz(d[COOK_SUBJ_Q[s][0]])).map((s) => `${KO[s]} ${nz(d[COOK_SUBJ_Q[s][1]])}/${nz(d[COOK_SUBJ_Q[s][0]])}`);
  const parts = [`🍳 요리 ${n}판`];
  if (q) parts.push(`📝 요리 문제 맞힘/낸 ${nz(d[COOK_Q_DAY.ok])}/${q}${per.length ? ` (${per.join(' · ')})` : ''}`);
  return parts.join(' · ');
}

/** ✨ 정성 가득 요리 이름표 (순수) */
export const STAR_KO = '✨ 정성 가득';
