// 📖 천천히 넘겨 읽기 규칙 (순수, v494 — 2027-01-01 아버님 「지문을 천천히 보여 주면서 넘겨 읽게 하고 문제는 나중에」 → 「추천대로 진행해」)
//   글은 두세 문장(시는 연)씩 → 다 나오면 물음만 먼저 → 「생각했어요」를 누르면 보기 · 틀리면 답이 든 대목을 밝게
//   ★ 기다림은 아직 별이 없는 글에만(다시 읽는 날은 넘기기만) — v260 「일부러 기다리게 하지 않는다」를 이 말씀으로 바꿨다 · 남은 초는 아이에게 숫자로 보이지 않는다
//   시간은 아주 빨리 읽는 아이에게 맞춘 짧은 값이라 제대로 읽으면 거의 기다리지 않는다. 화면은 koreanview.js
import { lineCount, lineText } from './korean.js';

export const STEP = {
  cps: 9.5,        // 한글을 1초에 이만큼 읽는다고 보고 「다음」을 켠다
  size: 65,        // 한 조각의 한글 수(어림) — 7초쯤
  max: 10,         // 긴 글도 이만큼까지만 나눈다
  waitMax: 8000,   // 한 조각을 기다리는 시간의 끝 (ms)
  thinkMin: 2000,  // 💭 물음을 읽고 떠올리는 시간 (ms)
  thinkMax: 4000,
  tap: 350,        // 새로 나온 단추·보기를 이 안에는 안 누른다 (ms) — 두 번 톡톡이 다음 것까지 누르지 않게
  quick: 1000,     // 켜지고 이 안에 누르면 「켜지자마자」 (ms) — 📤 기록에만
  run: 3,          // 서두른 글이 이만큼 이어지면 📤 기록에 한 줄
};

/** 한글 글자 수 (순수) — 숫자·기호·띄어쓰기는 안 센다 */
export const hangul = (t) => (String(t || '').match(/[가-힣]/g) || []).length;
const ends = (t) => /[.?!…"'”’」』)\]~]\s*$/.test(t);

/**
 * 글을 조각으로 (순수) → [[1,2,3],[4,5],…] 줄 번호 — 차례대로 · 빠지거나 겹치는 줄 없음
 * 시는 연을 안 자른다(짧은 시는 통째로) · 산문은 한 조각에 두 문장 이상 · 조각마다 글자 수가 고르게 · 문장이 안 끝난 줄(제목·말한이)은 되도록 조각 끝에 안 둔다
 */
export function readSteps(card) {
  const n = lineCount(card);
  if (!(n > 0)) return [];
  const poem = Array.isArray(card.stanzas);
  const units = []; // 더 안 쪼개는 덩이 — 시는 연, 산문은 줄
  if (poem) { let k = 0; for (const st of card.stanzas) { units.push(st.map(() => ++k)); } } else for (let i = 1; i <= n; i++) units.push([i]);
  const size = units.map((u) => u.reduce((s, i) => s + hangul(lineText(card, i)), 0));
  const all = size.reduce((a, b) => a + b, 0);
  const least = poem ? 1 : 2;
  if (units.length < least * 2) return [units.flat()]; // 나눌 수 없는 짧은 글은 통째로 (한 문장짜리 글도 — 🔍 Codex 382차)
  const k = Math.max(1, Math.min(STEP.max, Math.round(all / STEP.size), Math.floor(units.length / least)));
  // 조각 크기가 고르게 — 작은 셈이라 모두 견준다 (줄 40 × 조각 10)
  const sum = [0]; for (const s of size) sum.push(sum[sum.length - 1] + s);
  const want = all / k;
  const best = Array.from({ length: k + 1 }, () => new Array(units.length + 1).fill(null));
  best[0][0] = { cost: 0, from: 0 };
  for (let p = 1; p <= k; p++) {
    for (let to = p * least; to <= units.length; to++) {
      for (let from = (p - 1) * least; from <= to - least; from++) {
        const b = best[p - 1][from];
        if (!b) continue;
        const last = units[to - 1][units[to - 1].length - 1];
        const cost = b.cost + (sum[to] - sum[from] - want) ** 2 + (!poem && to < units.length && !ends(lineText(card, last)) ? want ** 2 : 0);
        if (!best[p][to] || cost < best[p][to].cost) best[p][to] = { cost, from };
      }
    }
  }
  const out = [];
  for (let p = k, to = units.length; p > 0; p--) { const { from } = best[p][to]; out.unshift(units.slice(from, to).flat()); to = from; }
  return out;
}

/** 그 조각을 읽을 만한 시간 (ms, 순수) — extra 마지막 조각과 함께 나오는 글(📰 사진 설명·상자) */
export function stepMs(card, step, extra = '') {
  const h = (Array.isArray(step) ? step : []).reduce((s, i) => s + hangul(lineText(card, i)), 0) + hangul(extra);
  return Math.min(STEP.waitMax, Math.round((h / STEP.cps) * 1000));
}
/** 물음을 읽고 떠올릴 시간 (ms, 순수) */
export const thinkMs = (text) => Math.max(STEP.thinkMin, Math.min(STEP.thinkMax, Math.round((hangul(text) / STEP.cps) * 1000)));

/** 보기를 봐야 답할 수 있는 물음인가 (순수) — 「바르게 고친 문장은」·「다음 가운데」·짝·차례·간추리기 … 떠올려 보라고 할 수 없다 → 보기를 바로 연다 */
const OPEN_ASK = new RegExp([
  '고친 (것|문장)', '고쳐 쓴 것', '바르게 [가-힣 ]{1,8}(것은|것을|친구|문장)', '다음 (중|가운데)', '문장은 (무엇|어느)', '짝 ?지은', '차례로 (가장 )?(알맞|쓴)', '차례대로', '늘어놓은',
  '간추린 것', '맞게 말한', '친구는 누구', '친구를 고르', '(예|설명)(로|으로) (가장 )?알맞', '비슷한 [가-힣 ]+(것은|친구)', '줄은 어느', '아닌 것', '(않은|않는|없는) 것', '(사실|의견|생각|느낌)\\)?을 말한 것', '것을 고르',
  '(알|짐작할) 수 있는 (것은|일로|내용)', '(쓰여|나와) 있는 (것은|내용)', '맞는 것은', '방법[^ ]{0,3} 쓴 것', '질문으로 가장', '수 있는 질문은', '바꾼 것으로', '줄 말로',
].join('|'));
export const needOpts = (q) => { const t = String((q && q.q) || ''); return OPEN_ASK.test(t) && !t.includes('까닭으로'); }; // 까닭은 보기 없이도 떠올릴 수 있다

/**
 * 물음만 보이고 보기는 아직 숨은 때인가 (순수) — 「생각했어요」를 누르기 전 · 📍 근거부터 물음은 근거를 찾고 🔊 읽기가 끝날 때까지(근거 찾기가 떠올리기다)
 *   🎧 듣고 푸는 글은 지금까지처럼 바로 · 한 번이라도 골랐으면 이미 본 보기라 숨기지 않는다
 *   보기를 봐야 하는 물음(「이 글에서 알 수 있는 것은?」)은 📍 근거부터여도 흐리게 보여 준다 — 보기를 모르면 어느 줄을 찾을지 알 수 없다(v273 모습 그대로)
 */
export function optsShut(r, q, st) {
  if (!r || !q || !st || st.answered || st.wrong.length || needOpts(q)) return false;
  if (r.ls && (!r.ls.text || r.ls.heard)) return false;
  return st.gate ? !st.evFirst || st.sayOn : !st.open;
}

/** 틀린 뒤 글로 돌아가 읽을 시간 (ms, 순수) — 밝힌 대목(look 조각 번호) · 이미 찾은 근거 줄 · 둘 다 없으면 물음을 다시 읽을 만큼 */
export function backMs(card, steps, q, st) {
  const at = st.look.length ? st.look.flatMap((i) => steps[i]) : st.evDone ? q.ev : null;
  return at ? Math.max(STEP.thinkMin, stepMs(card, at)) : thinkMs(q.q);
}

/** 답이 든 조각들의 차례 번호 (순수) — 근거 줄이 든 조각 · 근거가 없거나 · 셋 넘게 흩어졌거나 · 글 전체면 빈 목록(짚어 줄 대목이 없다) */
export function stepsOf(steps, ev) {
  const has = (Array.isArray(steps) ? steps : []).map((s, i) => (Array.isArray(ev) && ev.some((n) => s.includes(n)) ? i : -1)).filter((i) => i >= 0);
  return has.length <= 2 && has.length < (steps || []).length ? has : [];
}

/** 서두른 글인가 (순수) — 기다림이 있던 글에서 넘긴 조각의 반보다 많이 켜지자마자 눌렀다 · x = 📤 읽은 기록 한 줄(l 넘긴 조각 · r 켜지자마자) */
export const hurried = (x) => !!x && x.l > 0 && x.r * 2 > x.l;
/** 서두른 글이 STEP.run편 넘게 이어진 마지막 토막 (순수) — 기다림이 있던 글만 차례로 본다 · 없으면 [] */
export function hurryRun(reads) {
  let cur = []; let out = [];
  for (const x of (Array.isArray(reads) ? reads : []).filter((y) => y.l > 0)) { cur = hurried(x) ? [...cur, x] : []; if (cur.length >= STEP.run) out = cur; }
  return out;
}
