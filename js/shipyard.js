// 🚢 조선소 공사 규칙 (v498, 2027-01-02 아버님 「낚싯배를 유람선·컨테이너선으로 키우게」 → 설계안 「추천대로 해」) — 순수 · 화면 없음
// 공사 하나 = 열 문제(수학 5 · 영어 2 · 국어 1 · 논술 2 — 섞어서) → 부품 하나 · 하루 두 번까지 · 낚시 시간도 💰도 안 든다
//   저장(넘어간 문제 수·날마다 끝낸 공사 수)과 배 단계는 fishing.js(shipOf·workRule) · 그림은 shipart.js · 화면은 yardview.js
// 수학 다섯 가운데 넷은 이미 배운 칸(복습할 때가 지난 칸부터) · 하나는 🚢 배 이야기(shipmath)
//   틀리면 풀이를 보고 숫자만 바꿔 한 번 더 → 또 틀리면 🤝 같이 풀기(lakehelp) → 넘어간다 · 다른 과목은 정답을 보고 같은 과목 한 문제 더
// 아이 화면에는 남은 문제 수·맞힌 수를 쓰지 않는다 — 크레인에 매달린 부품이 조금씩 내려온다
import { dayIndex, WORK_Q } from './fishing.js';

/** 공사마다 과목 차례 (넷이 돌아간다 · m 수학 e 영어 k 국어 n 논술 · 같은 과목이 셋 내리 안 온다) */
const PLANS = ['memnmkmenm', 'mnmemmkenm', 'emnmmkmnme', 'mkmenmmnem'];
const SUBJ = { m: 'math', e: 'english', k: 'korean', n: 'nonsul' };
export const WORK_PLANS = PLANS.map((p) => [...p].map((c) => SUBJ[c]));
/** 배 이야기를 내는 자리 — 그 공사의 셋째 수학 */
const STORY_NTH = 3;
/** 문제 수 q(지금까지 넘어간 수) → { subj, story } */
export function slotOf(q) {
  const n = Math.max(0, Math.floor(Number(q) || 0));
  const plan = WORK_PLANS[Math.floor(n / WORK_Q) % WORK_PLANS.length];
  const at = n % WORK_Q;
  const subj = plan[at];
  return { subj, story: subj === 'math' && plan.slice(0, at + 1).filter((s) => s === 'math').length === STORY_NTH };
}

/** 같은 문제인가 — 번호(id)가 있으면 번호로 · 없으면 글로 (낱말이 하나뿐이면 「한 문제 더」가 방금 그 문제로 돌아온다) */
export function sameQ(a, b) {
  if (!a || !b) return false;
  if (a.id && b.id) return a.id === b.id;
  return ['q', 'text', 'word', 'listen', 'sentence'].every((k) => String(a[k] || '') === String(b[k] || ''));
}

// ───────────── 수학 칸 차례 ─────────────
/** 며칠 안에 조선소에서 맞힌 칸을 뒤로 미루나 */
export const YARD_REST = 7;
const KEY_RE = /^([A-Za-z0-9_.-]{1,40})\|([01])\|([0-9a-z]{3,})$/;
/** 조선소 수학 줄 읽기 '칸|맞음|시각' → [{ id, ok }] */
export function yardMathRows(keys) {
  const out = [];
  for (const k of Array.isArray(keys) ? keys : []) { const m = KEY_RE.exec(String(k || '')); if (m) out.push({ id: m[1], ok: m[2] === '1' }); }
  return out;
}
/**
 * 배운 수학 칸 차례 (순수) — keys = 그날 섞은 줄(journey.orderOf) · due = 복습할 때가 지난 칸 Set · days = 하루 기록들 · off(id) = 🤝 같이 풀기 길에 있는 칸
 * ① 때가 지난 칸 → ② 나머지 → ③ 이레 안에 조선소에서 맞힌 칸 → ④ 오늘 벌써 낸 칸 · 같은 무리 안에서는 섞은 차례 그대로 · 길에 있는 칸은 뺀다(다 빠지면 그대로)
 */
export function yardMathOrder(keys, due, days, today, off = () => false) {
  const t = dayIndex(today);
  const asked = new Set();
  const fine = new Set();
  for (const d of Array.isArray(days) ? days : []) {
    const gap = t - dayIndex(d && d.date);
    if (!(gap >= 0 && gap < YARD_REST)) continue;
    for (const r of yardMathRows(d.yardMathKeys)) { if (gap === 0) asked.add(r.id); if (r.ok) fine.add(r.id); }
  }
  const isDue = (id) => !!(due && due.has(id));
  const rank = (id) => (asked.has(id) ? 3 : fine.has(id) ? 2 : isDue(id) ? 0 : 1);
  const list = (Array.isArray(keys) ? keys : []).map(String);
  const free = list.filter((id) => !off(id));
  const use = free.length ? free : list;
  return use.map((id, i) => [rank(id), i, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}

// ───────────── 하루 기록 ─────────────
/** 과목마다 낸·맞힌 첫 답 칸 (한 번 더·같이 풀기는 안 센다) */
export const YARD_DAY_Q = { math: ['yardMathQ', 'yardMathOk'], english: ['yardEnQ', 'yardEnOk'], korean: ['yardKorQ', 'yardKorOk'], nonsul: ['yardNsQ', 'yardNsOk'] };
/** 배 이야기(수학 칸 안의 몫) 낸·맞힌 · 숫자판 낸·맞힌·🤷 · 한 번 더 낸·맞힌 · 💡 푸는 법을 보고 푼 수(낸 것 안의 몫) · 끝낸 공사 수 · 과목마다 그날 차례 자리 */
export const YARD_STORY_Q = ['yardStoryQ', 'yardStoryOk'];
export const YARD_PAD_Q = ['yardPadQ', 'yardPadOk', 'yardPadIdk'];
export const YARD_AGAIN_Q = ['yardAgainQ', 'yardAgainOk'];
export const YARD_TIP = 'yardTipQ';
export const YARD_COACH = 'yardCoach';
export const YARD_WORKS = 'yardWorks';
export const YARD_AT = { english: 'yardEnAt', korean: 'yardKorAt', nonsul: 'yardNsAt' };
/** db.js 하루 수 칸으로 등록할 것 전부 */
export const YARD_DAILY = ['uYard', ...Object.values(YARD_DAY_Q).flat(), ...YARD_STORY_Q, ...YARD_PAD_Q, ...YARD_AGAIN_Q, YARD_TIP, YARD_COACH, YARD_WORKS, ...Object.values(YARD_AT)];
const nz = (v) => Math.max(0, Math.floor(Number(v) || 0));
/**
 * 첫 답 하나의 하루 증분 (순수) — a = { how: 'typed'|'idk'|'', tip, story }
 */
export function yardDelta(subj, ok, a = {}) {
  const f = Object.prototype.hasOwnProperty.call(YARD_DAY_Q, subj) ? YARD_DAY_Q[subj] : null;
  if (!f) return {};
  const on = ok ? 1 : 0;
  const pad = a.how === 'typed' || a.how === 'idk';
  return {
    [f[0]]: 1, [f[1]]: on,
    ...(a.story ? { [YARD_STORY_Q[0]]: 1, [YARD_STORY_Q[1]]: on } : {}),
    ...(pad ? { [YARD_PAD_Q[0]]: 1, [YARD_PAD_Q[1]]: on, ...(a.how === 'idk' ? { [YARD_PAD_Q[2]]: 1 } : {}) } : {}),
    ...(a.tip ? { [YARD_TIP]: 1 } : {}),
  };
}
/** 📤·📊 하루 한 줄 ('' = 안 감) */
export function yardDayLine(d, fmt = (s) => `${Math.round(nz(s) / 60)}분`) {
  if (!d || !(nz(d.uYard) || Object.values(YARD_DAY_Q).some((f) => nz(d[f[0]])) || nz(d[YARD_WORKS]))) return '';
  const KO = { math: '수학', english: '영어', korean: '국어', nonsul: '논술' };
  const qs = Object.keys(YARD_DAY_Q).filter((s) => nz(d[YARD_DAY_Q[s][0]])).map((s) => `${KO[s]} ${nz(d[YARD_DAY_Q[s][1]])}/${nz(d[YARD_DAY_Q[s][0]])}`);
  const miss = [...new Set(yardMathRows(d.yardMathKeys).filter((r) => !r.ok).map((r) => r.id))];
  return [
    `🚢 조선소${nz(d.uYard) ? ` ${fmt(d.uYard)}` : ''}`,
    nz(d[YARD_WORKS]) ? `끝낸 공사 ${nz(d[YARD_WORKS])}` : '',
    qs.length ? `첫 번에 맞힘/낸 문제 ${qs.join(' · ')}` : '',
    nz(d[YARD_STORY_Q[0]]) ? `그 가운데 🚢 배 이야기 ${nz(d[YARD_STORY_Q[1]])}/${nz(d[YARD_STORY_Q[0]])}` : '',
    nz(d[YARD_PAD_Q[0]]) ? `✍️ 직접 쓰기 ${nz(d[YARD_PAD_Q[1]])}/${nz(d[YARD_PAD_Q[0]])}${nz(d[YARD_PAD_Q[2]]) ? `(🤷 ${nz(d[YARD_PAD_Q[2]])})` : ''}` : '',
    nz(d[YARD_TIP]) ? `💡 푸는 법 본 문제 ${nz(d[YARD_TIP])}` : '',
    nz(d[YARD_AGAIN_Q[0]]) ? `🔁 한 번 더 ${nz(d[YARD_AGAIN_Q[1]])}/${nz(d[YARD_AGAIN_Q[0]])}` : '',
    nz(d[YARD_COACH]) ? `🤝 같이 풀기 ${nz(d[YARD_COACH])}` : '',
    miss.length ? `처음에 틀린 수학 칸 ${miss.join(' · ')}` : '',
  ].filter(Boolean).join(' · ');
}

// ───────────── 글 ─────────────
/** 배 만드는 이야기 한 줄 — 공사를 기다리는 화면에 (배·부품마다) */
export const YARD_SAY = {
  'tour:0': '큰 배는 쇠로 만들어요. 쇠는 물보다 무겁지만, 배 속이 비어 있어서 물에 떠요.',
  'tour:1': '유람선은 사람들이 타고 바다를 구경하는 배예요. 그래서 창문이 많아요.',
  'tour:2': '배를 모는 방을 조타실이라고 해요. 앞이 잘 보이게 높은 곳에 있어요.',
  'cargo:0': '큰 배는 커다란 쇳덩이 여러 개를 따로 만든 다음, 크레인으로 들어서 하나로 이어 붙여요.',
  'cargo:1': '배의 맨 앞을 뱃머리, 맨 뒤를 고물이라고 해요.',
  'cargo:2': '컨테이너선은 조타실이 높아요. 컨테이너를 높이 쌓아도 앞이 보여야 하니까요.',
  'cargo:3': '컨테이너는 크기가 정해져 있어요. 그래서 배에서 내려 기차나 트럭에 그대로 실을 수 있어요.',
};
export const LAUNCH_SAY = '새로 만든 배를 처음 물에 띄울 때 하는 잔치를 진수식이라고 해요.';
/** 새 배로 갈 수 있는 바다 한 줄 */
export const LAUNCH_GO = { tour: '🛳️ 유람선이 다 됐어요! 이제 섬 둘레 바다로 낚시하러 갈 수 있어요.', cargo: '🚢 컨테이너선이 다 됐어요! 이제 먼 큰 바다로 낚시하러 갈 수 있어요.' };
export const YARD_REST_SAY = '🎨 새로 칠한 페인트가 마르는 중이에요. 다음 공사는 내일 해요.';
export const YARD_TOP_SAY = '지금 만들 수 있는 배를 모두 만들었어요!';
