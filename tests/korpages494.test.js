// 📖 천천히 넘겨 읽기 (v494, 2027-01-01 아버님 「지문을 천천히 보여 주면서 넘겨 읽게 하고 문제는 나중에」 → 「추천대로 진행해」)
// 글은 두세 문장씩 · 아직 별이 없는 글은 읽을 만큼 지나야 [다음] · 물음만 먼저 → 「생각했어요」 → 보기 · 틀리면 그 대목을 밝게 · 서두른 글은 📤 기록에만
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isListen, lineCount, lineText, readOf, mergeReads, dayNum, TYPES, READ_L_MAX } from '../js/korean.js';
import { STEP, hangul, readSteps, stepMs, thinkMs, needOpts, optsShut, backMs, stepsOf, hurried, hurryRun } from '../js/korstep.js';
import { readLines } from '../js/korreport.js';

void fakeIdb;
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const CARDS = JSON.parse(read('coach/korean/reading.json')).cards;
const by = (id) => CARDS.find((c) => c.id === id);
const src = read('js/koreanview.js');
const body = (head) => { const i = src.indexOf(head); assert.ok(i >= 0, head); return src.slice(i, src.indexOf('\n}\n', i)); };
const para = (n, k = 30) => ({ lines: Array.from({ length: n }, () => `${'가'.repeat(k)}.`) });

test('📖 조각 나누기: 공개 글 모두 — 줄이 차례대로 빠짐·겹침 없이 · 산문은 두 문장 이상 · 시는 연을 안 자름 · 많아야 STEP.max · 문장이 안 끝난 줄로 끝나지 않음', () => {
  for (const c of CARDS) {
    const S = readSteps(c);
    assert.deepEqual(S.flat(), Array.from({ length: lineCount(c) }, (_, i) => i + 1), c.id);
    assert.ok(S.length >= 1 && S.length <= STEP.max, c.id);
    if (!c.stanzas) assert.ok(S.every((s) => s.length >= 2), `${c.id} 두 문장 이상`);
    else {
      const ends = []; let n = 0; for (const st of c.stanzas) { n += st.length; ends.push(n); }
      assert.ok(S.every((s) => ends.includes(s[s.length - 1])), `${c.id} 연을 자르지 않는다`);
    }
  }
  const four = CARDS.filter((c) => !isListen(c)).map((c) => readSteps(c).length).sort((a, b) => a - b);
  assert.ok(four[Math.floor(four.length / 2)] >= 3 && four[Math.floor(four.length / 2)] <= 5, '보통 글 한 편이 네 조각쯤');
  assert.deepEqual(readSteps(by('K7')), [[1, 2], [3, 4], [5, 6], [7, 8, 9]]);
  const open = CARDS.filter((c) => !c.stanzas && readSteps(c).slice(0, -1).some((s) => !/[.?!…"'”’」』)\]~]\s*$/.test(lineText(c, s[s.length - 1])))).map((c) => c.id);
  assert.deepEqual(open, ['K88', 'K98', 'K191', 'K196', 'K224'], '조각 끝은 문장 끝 — 이 다섯은 마침표 없이 끝나는 메모·목록 줄이라 그대로(새 글이 걸리면 눈으로 보고 더한다)');
});

test('📖 조각 나누기: 짧은 글은 통째로 · 긴 글은 고르게 · 줄 없는 카드는 빈 목록', () => {
  assert.deepEqual(readSteps(para(1)), [[1]], '한 문장짜리 글 (Codex 382차 — 멈췄다)');
  assert.deepEqual(readSteps(para(1, 300)), [[1]]);
  assert.deepEqual(readSteps(para(3, 300)), [[1, 2, 3]]);
  assert.deepEqual(readSteps({ stanzas: [['가'.repeat(200)]] }), [[1]]);
  assert.deepEqual(readSteps({ stanzas: [['가'.repeat(40), '가'.repeat(30)], ['가'.repeat(70)]] }), [[1, 2], [3]], '시는 연 하나로도 한 조각');
  assert.deepEqual(readSteps(para(2)), [[1, 2]]);
  assert.deepEqual(readSteps(para(3)), [[1, 2, 3]], '세 문장을 둘로 나누면 한 문장이 남는다');
  assert.deepEqual(readSteps(para(8)), [[1, 2], [3, 4], [5, 6], [7, 8]]);
  assert.equal(readSteps(para(60)).length, STEP.max);
  assert.deepEqual(readSteps({ lines: [] }), []);
  assert.deepEqual(readSteps({}), []);
  // 문장이 안 끝난 줄(제목)이 조각 끝에 안 오게
  assert.deepEqual(readSteps({ lines: [`${'가'.repeat(30)}.`, '작은 제목', `${'가'.repeat(40)}.`, `${'가'.repeat(50)}.`, `${'가'.repeat(20)}.`] }).map((s) => s[0]).includes(3), false);
});

test('⏳ 기다리는 시간: 한글 1초 9.5자 · 한 조각은 8초까지 · 사진 설명도 셈 · 물음은 2~4초 · 숫자·띄어쓰기는 안 셈', () => {
  assert.equal(hangul('가 나, 12 ab 다.'), 3);
  const c = para(4, 19);
  assert.equal(stepMs(c, [1]), 2000);
  assert.equal(stepMs(c, [1, 2]), 4000);
  assert.equal(stepMs(c, [1], '가'.repeat(19)), 4000, '마지막 조각과 함께 나오는 글');
  assert.equal(stepMs(para(4, 90), [1, 2]), STEP.waitMax);
  assert.equal(stepMs(c, null), 0);
  assert.equal(thinkMs('가'), STEP.thinkMin);
  assert.equal(thinkMs('가'.repeat(28)), 2947);
  assert.equal(thinkMs('가'.repeat(99)), STEP.thinkMax);
  assert.ok(STEP.waitMax === 8000 && STEP.thinkMin === 2000 && STEP.thinkMax === 4000 && STEP.cps === 9.5, '기본안의 값');
  const all = CARDS.filter((x) => !isListen(x)).map((x) => readSteps(x).reduce((a, s) => a + stepMs(x, s), 0) / 1000).sort((a, b) => a - b);
  assert.ok(all[Math.floor(all.length / 2)] > 20 && all[Math.floor(all.length / 2)] < 35, `글 한 편 30초쯤 — 가운데 값 ${all[Math.floor(all.length / 2)]}`);
});

test('💭 보기를 봐야 답할 수 있는 물음은 바로 연다 — 고친 문장·다음 가운데·짝·차례·견준 것·친구 고르기·알 수 있는 것 · 까닭·마음·중심 생각은 먼저 떠올린다', () => {
  const Q = (q) => needOpts({ q });
  for (const t of ['④를 바르게 고친 문장은 무엇인가요?', '다음 가운데 글쓴이의 생각이 드러난 문장은 무엇인가요?', '알맞게 짝 지은 것은 무엇인가요?', '일어난 일을 차례대로 늘어놓은 것은 무엇인가요?', '두 사람의 말을 바르게 견준 것은 무엇인가요?',
    '시에 알맞게 말한 친구는 누구인가요?', '이 글에서 알 수 있는 것은 무엇인가요?', '이 광고에 쓰여 있는 것은 무엇인가요?', '가장 알맞게 간추린 것은 무엇인가요?', '글쓴이의 생각(의견)을 말한 것은 무엇인가요?', '설명으로 가장 알맞은 것은 무엇인가요?',
    '뜻은 그대로 두고 알맞게 고친 것을 눌러 보세요.', '자기 경험과 견주어 말한 친구는 누구인가요?', '다음 가운데 같은 무리의 악기끼리 묶은 것은 무엇인가요?', '제목만 보고 친구들이 질문을 했어요. 시를 읽으면 답을 찾을 수 있는 질문은 무엇인가요?']) assert.equal(Q(t), true, t);
  for (const t of ['민재가 먼저 올라간 까닭으로 가장 알맞은 것은 무엇인가요?', '까닭으로 짐작할 수 있는 것은 무엇인가요?', '하준이의 마음으로 가장 알맞은 것은 무엇인가요?', '이 글의 중심 생각으로 가장 알맞은 것은 무엇인가요?', '이 글에서 가장 하고 싶은 말은 무엇인가요?', '하준이가 제안한 것은 무엇인가요?']) assert.equal(Q(t), false, t);
  assert.equal(needOpts(null), false);
  assert.equal(needOpts({}), false);
  const all = CARDS.filter((c) => !isListen(c)).flatMap((c) => c.qs);
  const n = all.filter(needOpts).length / all.length;
  assert.ok(n > 0.1 && n < 0.3, `넷에 셋은 먼저 떠올린다 — 바로 여는 물음 ${Math.round(n * 100)}%`);
});

test('💭 보기가 숨은 때(optsShut): 「생각했어요」 전 · 📍 근거부터는 찾고 🔊 읽기가 끝날 때까지 · 한 번 고른 뒤·맞힌 뒤·보기를 봐야 하는 물음·🎧 듣고 푸는 중은 아님', () => {
  const q = { q: '까닭은 무엇인가요?', ev: [1] };
  const st = (o) => ({ answered: false, wrong: [], open: false, gate: false, evFirst: false, sayOn: false, ...o });
  const r = { ls: null };
  assert.equal(optsShut(r, q, st()), true);
  assert.equal(optsShut(r, q, st({ open: true })), false);
  assert.equal(optsShut(r, q, st({ answered: true })), false);
  assert.equal(optsShut(r, q, st({ wrong: [2] })), false, '이미 본 보기');
  assert.equal(optsShut(r, { q: '바르게 고친 문장은 무엇인가요?' }, st()), false);
  assert.equal(optsShut(r, { q: '이 글에서 알 수 있는 것은 무엇인가요?', ev: [1] }, st({ gate: true })), false, '근거부터여도 보기를 모르면 어느 줄을 찾을지 모른다 — 흐리게 보여 준다');
  assert.equal(optsShut(r, q, st({ gate: true, open: true })), true, '근거부터는 단추가 아니라 근거 찾기로 열린다');
  assert.equal(optsShut(r, q, st({ gate: true, evFirst: true, sayOn: true })), true, '「다 들으면 보기가 열려요」');
  assert.equal(optsShut(r, q, st({ gate: true, evFirst: true })), false);
  assert.equal(optsShut({ ls: { text: false, heard: true } }, q, st()), false, '🎧 듣기는 지금처럼');
  assert.equal(optsShut({ ls: { text: true, heard: true } }, q, st()), false, '다 듣고 물음이 나온 뒤 글을 연 것');
  assert.equal(optsShut({ ls: { text: true, heard: false } }, q, st()), true, '듣기 전에 글로 읽고 풀기');
  assert.equal(optsShut(null, q, st()), false);
});

test('📖 틀린 뒤 볼 대목: 근거가 든 조각 · 셋 넘게 흩어졌거나 글 전체면 없음 · 읽을 만큼(적어도 2초 · 8초까지) · 근거를 찾았으면 그 줄 · 둘 다 없으면 물음만큼', () => {
  const S = [[1, 2], [3, 4], [5, 6], [7, 8]];
  assert.deepEqual(stepsOf(S, [3]), [1]);
  assert.deepEqual(stepsOf(S, [2, 7]), [0, 3]);
  assert.deepEqual(stepsOf(S, [1, 3, 5]), []);
  assert.deepEqual(stepsOf([[1, 2]], [1]), [], '조각이 하나뿐');
  assert.deepEqual(stepsOf([[1, 2], [3, 4]], [1, 4]), [], '글 전체');
  assert.deepEqual(stepsOf(S, undefined), []);
  assert.deepEqual(stepsOf(undefined, [1]), []);
  const c = para(8, 19); const q = { q: '가'.repeat(28), ev: [3] };
  assert.equal(backMs(c, S, q, { look: [1], evDone: false }), 4000);
  assert.equal(backMs(c, S, q, { look: [0, 1, 2], evDone: false }), STEP.waitMax);
  assert.equal(backMs(c, S, { ...q, ev: [3, 4] }, { look: [], evDone: true }), 4000);
  assert.equal(backMs(para(8, 3), S, q, { look: [], evDone: true }), STEP.thinkMin, '짧은 줄도 2초');
  assert.equal(backMs(c, S, q, { look: [], evDone: false }), 2947);
});

test('📤 서두른 글: 넘긴 조각의 반보다 많이 켜지자마자 · 세 편 이어질 때만 · 기다림이 없던 글은 건너뜀 · 마지막 토막', () => {
  const x = (l, r, c = 'K1') => ({ c, l, r });
  assert.equal(hurried(x(4, 2)), false);
  assert.equal(hurried(x(4, 3)), true);
  assert.equal(hurried(x(0, 0)), false);
  assert.equal(hurried(null), false);
  const Y = x(4, 4); const N = x(4, 0); const Z = { c: 'K9' };
  assert.deepEqual(hurryRun([Y, Y]), []);
  assert.equal(hurryRun([Y, Y, Y]).length, 3);
  assert.equal(hurryRun([Y, Z, Y, Z, Y]).length, 3, '다시 읽은 글은 세지도 끊지도 않는다');
  assert.deepEqual(hurryRun([Y, Y, N, Y]), []);
  assert.deepEqual(hurryRun([x(4, 4, 'K1'), Y, Y, N, x(4, 4, 'K2'), Y, Y, Y]).map((a) => a.c)[0], 'K2');
  assert.deepEqual(hurryRun(null), []);
  assert.equal(STEP.run, 3);
});

test('📤 읽은 기록 l·r: 기다림을 지나 넘긴 글만 · 옛 줄은 꼴 그대로 · 깨진 값은 뺌 · r은 l까지 · 옛 앱이 지운 사본과 합쳐도 남음', async () => {
  const { readLog } = await import('../js/koreanview.js');
  const st = { wrong: [], evFirst: false, hint2: false };
  const r = { card: { qs: [{ opts: [1, 2] }] }, qs: [st], t0: 5, sec: 50, firstSec: 40, askAt: 30, ls: null, laps: 4, rush: 1 };
  assert.deepEqual(Object.keys(readLog(r)).slice(-3), ['q', 'l', 'r']);
  assert.equal(readLog(r).l, 4); assert.equal(readLog(r).r, 1);
  assert.ok(!('l' in readLog({ ...r, laps: 0 })) && !('r' in readLog({ ...r, laps: 0 })));
  const T0 = new Date(2027, 0, 2, 12).getTime();
  const base = { c: 'K1', t: T0, d: dayNum(T0), s: 60, a: 50, n: 3, f: 2, x: 0, e: 0, h: 0, g: 1, m: '', q: 30 };
  assert.deepEqual(readOf({ ...base, l: 4, r: 1 }), { ...base, l: 4, r: 1 });
  assert.deepEqual(readOf(base), base);
  for (const l of [0, -1, '4', null, NaN]) assert.deepEqual(readOf({ ...base, l, r: 1 }), base, `l ${String(l)}`);
  assert.equal(readOf({ ...base, l: 4, r: 9 }).r, 4);
  assert.equal(readOf({ ...base, l: 4 }).r, 0);
  assert.equal(readOf({ ...base, l: 999, r: 0 }).l, READ_L_MAX);
  assert.ok(READ_L_MAX >= STEP.max);
  const full = readOf({ ...base, l: 4, r: 1 });
  assert.deepEqual(mergeReads([full], [base]), [full]);
  assert.deepEqual(mergeReads([base], [full]), [full]);
});

test('📤 국어 요약: 📖 넘겨 읽은 줄이 있을 때만 · 켜지자마자 셈 · 세 편 이어지면 아버님께 여쭤보시라는 한 줄 · 글마다 · 머리말에 뜻', () => {
  const T0 = new Date(2027, 0, 2, 12).getTime();
  const row = (i, o) => ({ c: 'K1', t: T0 + i, d: dayNum(T0), s: 90, a: 50, n: 3, f: 2, x: 0, e: 0, h: 0, g: 1, m: '', q: 20, ...o });
  const A = readLines([row(0, { l: 4, r: 3 }), row(1, { l: 4, r: 1, c: 'K2' }), row(2, {})], CARDS, '2027-01-02');
  assert.match(A[1], /📖 넘겨 읽기\(v494부터\) = 글이 두세 문장씩 나오고.*한글 1초 9\.5자 — 한 조각 길어야 8초.*켜지자마자 = 단추가 켜지고 1초 안에 누른 조각/);
  assert.equal(A[3], '- 📖 넘겨 읽은 새 글 2번 · 켜지자마자 누른 조각 4/8 · 서두른 글(조각의 반보다 많이 켜지자마자) 1번');
  assert.ok(!A.some((x) => x.startsWith('- ⚠️')));
  assert.ok(A.some((x) => x.includes(' K1 ') && x.endsWith(' · 📖 켜지자마자 3/4')));
  const B = readLines([row(0, { l: 4, r: 3 }), row(1, { l: 4, r: 4, c: 'K2' }), row(2, { l: 2, r: 2, c: 'K4' })], CARDS, '2027-01-02');
  assert.equal(B[4], `- ⚠️ 서두른 글이 3편 이어졌어요 — K1「${by('K1').title}」 · K2「${by('K2').title}」 · K4「${by('K4').title}」 · 아버님이 「이 글 무슨 얘기였어?」 하고 물어봐 주시면 좋아요`);
  const C = readLines([row(0, {})], CARDS, '2027-01-02');
  assert.ok(!C.slice(2).some((x) => x.includes('넘겨') || x.includes('켜지자마자')), '적은 줄이 없으면 말도 없다');
});

test('🔌 글 넘기기 배선: 별이 아직 없는 글만 기다림 · 시계는 waitClock · 누름은 때가 되어야·두 번 톡톡은 한 번 · 켜지자마자 셈 · 줄은 지우지 않고 가림 · 마지막 조각에서 사진 설명·작품 정보 · 단추는 그대로(초점) · 아이에게 초 숫자 없음', () => {
  const open = body('function openCard(id) {');
  for (const t of ['steps: readSteps(card),', 'at: 0,', 'slow: starNow === 1,', 'goAt: -1,', 'laps: 0,', 'rush: 0,', 'open: false, openTo: -1, openMs: 0, seenAt: -1, look: [], lookTo: 0, lookMs: 0,']) assert.ok(open.includes(t), t);
  const start = body('function startStep(r) {');
  assert.ok(start.includes('r.goAt = waitClock();') && start.includes("r.goMs = r.slow ? stepMs(r.card, r.steps[r.at], last && r.card.deco ? JSON.stringify(r.card.deco) : '') : 0;") && start.includes('r.goTo = r.goAt + r.goMs;'));
  const go = body('function goNext() {');
  const at = (s) => { const i = go.indexOf(s); assert.ok(i >= 0, s); return i; };
  assert.ok(at('if (!readFirst(r)) return;') < at('if (now < r.goTo || now < r.goAt + STEP.tap) return;') && at('if (now < r.goTo || now < r.goAt + STEP.tap) return;') < at('if (r.slow) { r.laps += 1; if (now - r.goTo < STEP.quick) r.rush += 1; }'));
  assert.ok(at('r.rush += 1;') < at('if (r.at >= r.steps.length - 1) { showAsks(); return; }') && at('{ showAsks(); return; }') < at('r.at += 1;') && at('r.at += 1;') < at('startStep(r);'));
  assert.ok(!go.includes('renderRead()') && !go.includes('.remove();'), '글 상자를 다시 그리거나 줄을 지우지 않는다');
  const paint = body('function paintSteps(box, r) {');
  assert.ok(paint.includes('const last = !readFirst(r) || r.at >= r.steps.length - 1;') && paint.includes("t.classList.toggle('is-later', Number(t.dataset.n) > end);") && paint.includes("box.querySelectorAll('.kor-deco, .kor-facts, .kor-source')) t.classList.toggle('is-later', !last);"));
  assert.ok(paint.includes('if (go && text && !last && go.previousElementSibling !== text) text.after(go);') && paint.includes('if (go && last && box.lastElementChild !== go) box.appendChild(go);'), '글 바로 아래 → 마지막엔 상자 맨 끝');
  const rr = body('function renderRead() {');
  assert.ok(rr.includes('if (r.goAt < 0) startStep(r);'), '🎒를 다녀와 다시 그려도 기다림이 처음부터가 아니다');
  const arm = body('function armBtn(b, to, ms) {');
  assert.ok(arm.includes("b.setAttribute('aria-disabled', 'true');") && arm.includes("b.removeAttribute('aria-disabled')") && arm.includes('fill.style.animationDelay = `${left - ms}ms`;') && arm.includes('b.dataset.to === String(to)'), '앞 조각의 늦은 끝이 새 조각을 켜지 않는다');
  for (const f of ['function syncGo(box, card) {', 'function waitBtn(cls, onGo) {', 'function armBtn(b, to, ms) {', 'function thinkEl(r, q, st) {', 'function lookEl(r, q, st, unit) {', 'function startStep(r) {', 'function lookBack(r, q, st) {']) {
    assert.ok(!/Date\.now\(\)|초/.test(body(f).replace(/초점/g, '')), `${f} — 기기 시계·초 글자 없음`);
  }
  assert.ok(body('function renderQ() {').includes("r.steps.length > 1 ? '글 아래 [다음]을 누르면"), '한 조각짜리 시에는 [다음]이 없다');
  assert.ok(src.includes("last ? `📝 다 읽었어요 · 물음 보기 (${card.qs.length}개)` : '다음 ▼'"));
});

test('🔌 물음 먼저·틀린 뒤 배선: 생각 단추 · 숨은 보기·쉬는 동안·두 번 톡톡은 안 골라짐 · 틀리면 밝힘, 새 글만 쉼, 🔍 근거 먼저면 안 쉼 · 🎧는 그대로 · 쉼이 끝나면 그 물음만 다시', () => {
  const rq = body('function renderQ() {');
  assert.ok(rq.includes('const shut = optsShut(r, q, st);') && rq.includes('if (!shut) card.appendChild(opts);\n  else if (!st.gate) card.appendChild(thinkEl(r, q, st));'));
  assert.ok(rq.includes('const resting = !st.answered && lookLeft(st) > 0;') && rq.includes('const locked = evFirst || st.sayOn || resting;') && rq.includes('if (!shut && !locked && st.seenAt < 0) st.seenAt = waitClock();'));
  assert.ok(rq.includes("(locked || shut) ? 'head' : 'opt'"), '고를 보기가 없으면 초점은 물음으로');
  assert.ok(rq.includes("if (m && !st.evDone) m.classList.add('is-look');") && rq.includes("m.classList.remove('is-look');"), '밝힌 대목은 그릴 때마다 새로');
  assert.ok(rq.includes('if (!st.answered && !evFirst && !st.sayOn && st.wrong.length > Math.max(0, st.wrongAtEv) && !(r.ls && !r.ls.text)) {'), '새로 틀린 뒤에만');
  const pick = body('function pick(k) {');
  const guard = 'if (optsShut(r, q, st) || lookLeft(st) > 0 || waitClock() < st.seenAt + STEP.tap) return;';
  assert.ok(pick.includes(guard) && pick.indexOf(guard) < pick.indexOf('stopEvSay();') && pick.indexOf(guard) < pick.indexOf('st.wrong.push(k);'));
  assert.ok(pick.indexOf('lookBack(r, q, st);') > pick.indexOf('st.wrong.push(k);') && pick.indexOf('bringLook(r, st);') > pick.indexOf('renderQ();'));
  const back = body('function lookBack(r, q, st) {');
  assert.ok(back.includes('if (r.ls && !r.ls.text) return;') && back.includes('st.look = st.evDone ? [] : stepsOf(r.steps, q.ev);') && back.includes('if (!r.slow || evFirstNow(q, st)) return;'));
  assert.ok(back.indexOf('st.look =') < back.indexOf('if (!r.slow') && back.includes('st.lookTo = waitClock() + st.lookMs;') && back.includes('if (ui.read !== r || r.qs[r.qi] !== st || st.answered) return;') && back.includes("if (!a || a === document.body || a.closest('.kor-qcol')) r.focus = 'answer';\n    renderQ();"));
  const think = body('function thinkEl(r, q, st) {');
  assert.ok(think.includes('if (st.openTo < 0) { st.openMs = r.slow ? thinkMs(q.q) : 0; st.openTo = waitClock() + st.openMs; }') && think.includes("'생각했어요 · 보기 열기'") && think.includes('보기를 열기 전에 먼저 답을 떠올려 봐요.'));
  const oo = body('function openOpts() {');
  assert.ok(oo.includes('if (!optsShut(r, q, st) || st.gate || waitClock() < st.openTo) return;') && oo.includes('st.open = true;'));
});

test('🎨 모양·말: 안 나온 줄은 줄마다 나뉘는 글에서도 가려짐 · 인쇄하면 글 전체 · 대목 칸은 좁은 화면에서만 · 「다른 때」 힌트 · 오프라인 목록 · 판', () => {
  const css = read('css/style.css');
  assert.ok(css.includes('.kor-passage .is-later, .kor-classic .is-later { display: none !important; }'), 'is-rows의 display: block보다 세게 (걷기에서 잡음)');
  assert.ok(css.includes('@media print { .kor-passage .is-later, .kor-classic .is-later { display: revert !important; }'));
  assert.ok(css.includes('@media (min-width: 900px) { .kor-look-copy { display: none; } }'));
  for (const c of ['.kor-wait-btn[aria-disabled="true"] {', '.kor-wait-fill.is-run { animation: korFill linear both; }', '.kor-sent.is-look, .kor-line.is-look {', '.kor-think {', '.kor-askgo:not(.is-last) .kor-catch-rule { display: none; }']) assert.ok(css.includes(c), c);
  assert.equal(TYPES.time.hint, '그건 다른 때의 일이에요. 언제라고 쓰여 있는지 다시 보세요.');
  const sw = read('sw.js');
  assert.ok(sw.includes("'./js/korstep.js'"));
  const v = Number((/const CACHE_VERSION = 'v(\d+)';/.exec(sw) || [])[1]);
  assert.ok(v >= 494);
  assert.equal(read('js/version.js').match(/APP_VERSION = 'v(\d+)'/)[1], String(v));
});
