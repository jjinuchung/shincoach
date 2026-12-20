// 📝 v469 요리 중 학습 문제 (2026-12-20 아버님 「요리할 때도 학습 문제가 가끔 — 빈도는 네가 제안」 → 기본안 「추천대로 진행해」)
// 그날 첫 요리 + 두 판에 한 번 · 하루 10문제 · 낚시터와 같은 원천 · 틀려도 요리는 그대로 · 맞히면 ✨ 정성 가득 · 틀린 배운 수학 칸은 숫자만 바꿔 한 번 더
// node --test tests/kitchenquiz469.test.js
import { fakeIdb } from './fakeidb.js'; // ★ db.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COOK_Q_MAX, COOK_Q_EVERY, COOK_Q_DAY, COOK_SUBJ_Q, COOK_AT, COOK_Q_KEYS, cookQDue, cookTurnDue, cookAnswerDelta, cookQDayLine, STAR_KO } from '../js/cookq.js';
import { getDaily, applyDailyDelta, emptyDaily } from '../js/db.js';
import { usageFiles } from '../js/upload.js';
import { PLACES } from '../js/usage.js';
import { clockDay } from '../js/timelimit.js';

void fakeIdb;
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('📝 차례 — 그날 첫 요리엔 꼭 · 두 판에 한 번 · 하루 10문제까지 · 기록이 없으면 첫 판', () => {
  assert.equal(COOK_Q_MAX, 10);
  assert.equal(COOK_Q_EVERY, 2);
  assert.equal(cookQDue(null), true);
  assert.equal(cookQDue({}), true);
  const due = (n, q = 0) => cookQDue({ cookN: n, cookQ: q });
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((n) => due(n)), [true, false, true, false, true, false]);
  assert.equal(due(20, 9), true);
  assert.equal(due(20, 10), false, '하루 10문제가 차면 요리만');
  assert.equal(due(22, 11), false);
  assert.equal(cookQDue({ cookN: 'x', cookQ: -3 }), true, '깨진 값은 0');
  assert.equal(cookQDue({ cookN: 2, cookQ: 3, cookSlot: 10 }), false, '잡아 둔 자리도 센다');
  // 판을 센 뒤의 차례 (Codex 318) — 센 뒤 1·3·5판(센 전 0·2·4)이 차례 · 못 낸 문제가 남았으면 다음 판도
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => cookTurnDue(n)), [true, false, true, false, true]);
  assert.equal(cookTurnDue(2, true), true);
  assert.equal(cookTurnDue(0), false);
});

test('📝 답 기록 · 📤 줄 · 하루 칸', () => {
  assert.deepEqual(cookAnswerDelta('math', true), { cookQ: 1, cookMathQ: 1, cookOk: 1, cookMathOk: 1 });
  assert.deepEqual(cookAnswerDelta('english', false), { cookQ: 1, cookEnQ: 1 });
  assert.deepEqual(cookAnswerDelta('nope', true), { cookQ: 1, cookOk: 1 });
  assert.equal(cookQDayLine(null), '');
  assert.equal(cookQDayLine({}), '');
  assert.equal(cookQDayLine({ cookN: 5, cookQ: 3, cookOk: 2, cookMathQ: 1, cookMathOk: 1, cookKorQ: 2, cookKorOk: 1 }), '🍳 요리 5판 · 📝 요리 문제 맞힘/낸 2/3 (수학 1/1 · 국어 1/2)');
  assert.equal(cookQDayLine({ cookN: 1 }), '🍳 요리 1판');
  const e = emptyDaily('2026-12-20');
  for (const k of COOK_Q_KEYS) assert.equal(e[k], 0, k);
  assert.equal(COOK_Q_KEYS.length, 4 + 8 + 4);
  assert.deepEqual(Object.keys(COOK_SUBJ_Q), Object.keys(COOK_AT));
  const day = '2026-12-20';
  const [f] = usageFiles([{ date: day, appOpens: 1, uHouse: 600, cookN: 4, cookQ: 2, cookOk: 1, cookEnQ: 2, cookEnOk: 1 }], day, PLACES);
  assert.match(f.text, /🍳 요리 4판 · 📝 요리 문제 맞힘\/낸 1\/2 \(영어 1\/2\)/);
  assert.match(f.text, /- 🍳 요리 = 🍳 주방에서 도구를 누른 판/);
  assert.equal(STAR_KO, '✨ 정성 가득');
  assert.equal(COOK_Q_DAY.n, 'cookN');
});

// ───────────────────── 📋 주문서 흐름 (가짜 화면 · 가짜 원천) ─────────────────────
class El {
  constructor(tag) { this.tagName = tag; this.children = []; this.attrs = {}; this.classes = new Set(); this.listeners = {}; this.disabled = false; this.text = ''; this.parent = null; }
  set className(v) { this.classes = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get className() { return [...this.classes].join(' '); }
  get classList() { const c = this.classes; return { add: (...a) => a.forEach((x) => c.add(x)), remove: (...a) => a.forEach((x) => c.delete(x)), contains: (x) => c.has(x) }; }
  set textContent(v) { this.text = String(v); this.children = []; }
  get textContent() { return this.text + this.children.map((c) => c.textContent || '').join(''); }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k]; }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  replaceChildren(...cs) { this.children = []; cs.forEach((c) => this.appendChild(c)); }
  addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); }
  click() { if (this.disabled) return; (this.listeners.click || []).forEach((fn) => fn({})); }
  focus() { El.focused = this; }
  all() { return [this, ...this.children.flatMap((c) => (c.all ? c.all() : []))]; }
  querySelectorAll(sel) { const t = sel.toLowerCase(); return this.all().slice(1).filter((n) => n.tagName === t || n.classes?.has(sel.replace(/^\./, ''))); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}
globalThis.document = { createElement: (t) => new El(t), createTextNode: (t) => ({ textContent: String(t), all: () => [] }) };
const flush = () => new Promise((r) => setTimeout(r, 20));
const choices = (box) => box.querySelectorAll('.lk-choice');
const goBtn = (box) => box.querySelector('.ck-qgo');
const made = [];
const SRC = {
  math: { keys: ['a', 'b', 'c'], make(k, seed) { const q = { id: `m:${k}`, label: '🔢 수학', q: `${k} 문제 ${seed % 97}`, qk: `${k}:${seed % 97}`, choices: [{ text: '맞는 답', ok: true }, { text: '틀린 답' }, { text: '또 틀린 답' }, { text: '세 번째 틀린 답' }] }; made.push(q); return q; } },
};
const sources = async () => SRC;
/** 카드가 뜨거나 판이 끝날 때까지 — 가짜 저장소가 느려도 멈추지 않게 → 'card' | 'done' */
async function cardOrDone(box, p) {
  let done = false;
  p.then(() => { done = true; }, () => { done = true; });
  for (let i = 0; i < 1500; i++) { if (choices(box).length) return 'card'; if (done) return 'done'; await flush(); }
  return 'timeout';
}

test('📋 주문서 — 첫 판엔 문제 · 맞히면 ✨ · 다음 판은 없음 · 틀리면 풀이 + 그 칸을 숫자만 바꿔 한 번 더 · 닫히면 그대로 · 10문제 뒤엔 요리만', async () => {
  const cq = await import('../js/cookquiz.js');
  const day = clockDay();
  cq.cookQuizOpen({ sources }); await cq.cookQuizIdle();
  // ① 그날 첫 요리 — 문제
  const box1 = new El('div');
  const p1 = cq.cookQuizTurn(box1);
  await cardOrDone(box1, p1);
  assert.equal(choices(box1).length, 4, '네 보기');
  assert.match(box1.textContent, /📋 주문서/);
  assert.match(box1.textContent, /맞히면 ✨ 정성 가득 요리가 돼요 — 틀려도 요리는 그대로!/);
  choices(box1)[0].click();
  assert.ok(choices(box1).every((b) => b.disabled), '한 번만');
  for (const fn of choices(box1)[2].listeners.click) fn({}); // 꺼진 단추를 억지로 눌러도 두 번 적지 않는다
  assert.equal(box1.querySelectorAll('.ck-qgo').length, 1, '다음 단추도 하나');
  assert.match(box1.textContent, /딩동! ✨ 정성 가득/);
  goBtn(box1).click();
  assert.deepEqual(await p1, { asked: true, ok: true });
  await flush();
  let d = ((await getDaily(day)) || {});
  assert.deepEqual([d.cookN, d.cookQ, d.cookOk, d.cookMathQ, d.cookMathOk], [1, 1, 1, 1, 1]);
  assert.ok(d.cookMathAt >= 1, '차례 줄 자리');
  // ② 둘째 판 — 문제 없음(두 판에 한 번)
  const box2 = new El('div');
  assert.deepEqual(await cq.cookQuizTurn(box2), { asked: false, ok: false });
  assert.equal(choices(box2).length, 0);
  // ③ 셋째 판 — 틀림 → 풀이(정답 표시) · 요리는 그대로
  const box3 = new El('div');
  const p3 = cq.cookQuizTurn(box3);
  await cardOrDone(box3, p3);
  const wrongQ = made.at(-1);
  choices(box3)[1].click();
  assert.ok(choices(box3)[1].classList.contains('is-no'));
  assert.ok(choices(box3)[0].classList.contains('is-ans'), '정답 칸 표시');
  assert.match(box3.textContent, /정답은 맞는 답/);
  goBtn(box3).click();
  assert.deepEqual(await p3, { asked: true, ok: false });
  // ④ 넷째 판 없음 · ⑤ 다섯째 판 — 틀린 칸을 숫자만 바꿔 (같은 칸 · 다른 글)
  await cq.cookQuizTurn(new El('div'));
  const box5 = new El('div');
  const p5 = cq.cookQuizTurn(box5);
  await cardOrDone(box5, p5);
  const againQ = made.at(-1);
  assert.equal(againQ.id, wrongQ.id, '같은 칸');
  choices(box5)[0].click();
  goBtn(box5).click();
  assert.deepEqual(await p5, { asked: true, ok: true });
  await flush();
  d = ((await getDaily(day)) || {});
  assert.deepEqual([d.cookN, d.cookQ, d.cookOk], [5, 3, 2]);
  // ⑥ 문제 중에 주방이 닫힘 — 답을 눌러도 요리로 안 감
  await cq.cookQuizTurn(new El('div'));
  const box7 = new El('div');
  let open = true;
  const p7 = cq.cookQuizTurn(box7, () => open);
  await cardOrDone(box7, p7);
  open = false;
  choices(box7)[0].click();
  assert.deepEqual(await p7, { asked: true, ok: false, closed: true });
  // ⑦ 하루 10문제가 차면 요리만
  await applyDailyDelta(day, { cookSlot: COOK_Q_MAX });
  await applyDailyDelta(day, { cookN: ((await getDaily(day)) || {}).cookN % 2 });
  const box8 = new El('div');
  assert.deepEqual(await cq.cookQuizTurn(box8), { asked: false, ok: false });
  cq.cookQuizClose();
  assert.deepEqual(await cq.cookQuizTurn(new El('div')), { asked: false, ok: false }, '닫힌 뒤엔 아무것도');
});

test('🔍 Codex 318 — 창 둘이 함께 눌러도 하루 10자리를 넘지 않음 · 원천이 늦으면 다음 판에 · 「한 번 더」는 한 번만 · 닫으면 읽던 소리 멈춤', async () => {
  const cq = await import('../js/cookquiz.js');
  const db = await import('../js/db.js');
  const day = clockDay();
  // ① 자리가 하나 남았을 때 두 판이 함께 — 카드는 하나
  const d0 = ((await getDaily(day)) || {});
  await applyDailyDelta(day, { cookSlot: COOK_Q_MAX - 1 - (d0.cookSlot || 0), cookQ: COOK_Q_MAX - 1 - (d0.cookQ || 0) }); // 답한 문제 9 · 자리 9
  cq.cookQuizOpen({ sources }); await cq.cookQuizIdle();
  const a = new El('div');
  const b = new El('div');
  const pa = cq.cookQuizTurn(a);
  const pb = cq.cookQuizTurn(b);
  let settled = 0;
  pa.then(() => { settled += 1; }); pb.then(() => { settled += 1; });
  const seen = new Set();
  for (let i = 0; i < 200 && settled < 2; i++) { // 늦게 뜬 카드도 눌러 준다(멈추지 않게) · 뜬 카드 수를 센다
    for (const x of [a, b]) if (choices(x).length && !seen.has(x)) { seen.add(x); choices(x)[0].click(); goBtn(x).click(); }
    await flush();
  }
  assert.equal(settled, 2);
  assert.ok(seen.size <= 1, '두 창이어도 마지막 자리 카드는 하나');
  assert.ok(((await getDaily(day)) || {}).cookSlot <= COOK_Q_MAX, '하루 10자리');
  cq.cookQuizClose();
  // ② 원천이 늦음 — 첫 차례는 문제 없이, 다음 판에 낸다
  { const dd = ((await getDaily(day)) || {}); await db.applyDailyDelta(day, { cookSlot: -(dd.cookSlot || 0), cookQ: -(dd.cookQ || 0) }); }
  const n0 = ((await getDaily(day)) || {}).cookN || 0;
  if (n0 % 2) await applyDailyDelta(day, { cookN: 1 });
  let release;
  const slow = () => new Promise((r) => { release = () => r(SRC); });
  cq.cookQuizOpen({ sources: slow, wait: 30 }); // 원천이 늦게 온다(기다리지 않는다)
  assert.deepEqual(await cq.cookQuizTurn(new El('div')), { asked: false, ok: false }, '늦으면 이번엔 요리만');
  release();
  await flush();
  const late = new El('div');
  const pl = cq.cookQuizTurn(late);
  await cardOrDone(late, pl);
  assert.equal(choices(late).length, 4, '못 낸 문제는 다음 판에(홀수 판이어도)');
  // ③ 틀림 → 「한 번 더」(같은 칸) → 또 틀려도 그 다음엔 새 칸
  const lateQ = made.at(-1);
  choices(late)[1].click(); goBtn(late).click(); await pl;
  const ids = [];
  for (let k = 0; k < 4; k++) {
    const x = new El('div');
    const p = cq.cookQuizTurn(x);
    if ((await cardOrDone(x, p)) !== 'card') { await p; continue; }
    ids.push(made.at(-1));
    choices(x)[1].click(); goBtn(x).click(); await p;
  }
  assert.ok(ids.length >= 2);
  assert.equal(ids[0].id, lateQ.id, '틀린 칸은 숫자만 바꿔 한 번 더');
  assert.notEqual(ids[1].id, lateQ.id, '「한 번 더」를 또 틀려도 끝없이 되풀이하지 않는다');
  // ④ 닫으면 읽어 주던 소리 멈춤
  let cancel = 0;
  globalThis.window = { speechSynthesis: { cancel: () => { cancel += 1; } } };
  cq.cookQuizClose();
  assert.ok(cancel >= 1);
  delete globalThis.window;
});

test('📋 원천이 없으면 문제 없이 요리(막다른 길 없음) — 판은 센다', async () => {
  const cq = await import('../js/cookquiz.js');
  cq.cookQuizOpen({ sources: async () => null }); await cq.cookQuizIdle();
  const before = ((await getDaily(clockDay())) || {}).cookN || 0;
  const r = await cq.cookQuizTurn(new El('div'));
  assert.equal(r.asked, false);
  await flush();
  assert.equal(((await getDaily(clockDay())) || {}).cookN, before + 1);
  cq.cookQuizClose();
});

test('🔗 잇기 — 도구를 누르면 손놀이 앞에 주문서 · 🎵 주문서 동안은 고르기 장면 · 맞히면 ✨ 완성 카드 · 열고 닫을 때 · 📤 · sw · 판', () => {
  const v = read('js/cookview.js');
  assert.match(v, /import \{ cookQuizOpen, cookQuizClose, cookQuizTurn \} from '\.\/cookquiz\.js';/);
  assert.match(v, /  \$q\('\.ck-tools'\)\.classList\.remove\('is-ready'\);\n  const alive = \(\) => ui\.open && ui\.seq === seq && ui\.phase === 'cook';\n/);
  assert.match(v, /try \{ r = await cookQuizTurn\(\$q\('\.ck-qwrap'\), alive\); \} catch \{ r = \{ asked: false, ok: false \}; \}\n    if \(!alive\(\)\) return;[^\n]*\n    ui\.quiz = false;\n    ui\.star = !!\(r\.asked && r\.ok\);/, '늦게 끝난 옛 판은 먼저 그만둔다 (Codex 318)');
  assert.ok(v.indexOf('cookQuizTurn($q(') < v.indexOf("st.innerHTML = `<div class=\"ck-sw\">"), '주문서가 손놀이보다 먼저');
  assert.match(v, /scene: ui\.phase === 'cook' && !ui\.quiz \? 'cook' : 'prep'/);
  assert.match(v, /  cookQuizOpen\(\); \/\/ 📝 \(v469\)/);
  assert.match(v, /  cookQuizClose\(\); \/\/ 📝 \(v469\)/);
  assert.match(v, /\$\{star \? `<p class="ck-dnew is-star">\$\{STAR_KO\} 요리!<\/p>` : ''\}/);
  assert.match(v, /say\(why \|\| \(star && dish\.kind !== 'mess' \? `\$\{STAR_KO\} \$\{doneLine\(dish\)\}` : doneLine\(dish\)\)\);/);
  assert.match(read('js/db.js'), /'cookN', 'cookQ', 'cookOk', 'cookSlot', 'cookMathQ', 'cookMathOk', 'cookEnQ', 'cookEnOk', 'cookKorQ', 'cookKorOk', 'cookNsQ', 'cookNsOk',\n  'cookMathAt', 'cookEnAt', 'cookKorAt', 'cookNsAt',/);
  const sw = read('sw.js');
  for (const f of ['cookq', 'cookquiz']) assert.match(sw, new RegExp(`^  '\\./js/${f}\\.js',`, 'm'), f);
  const ver = (v) => Number(String(v || '').slice(1));
  assert.ok(ver((/CACHE_VERSION = '(v\d+)'/.exec(sw) || [])[1]) >= 469, '판 v469부터');
  assert.ok(ver((/APP_VERSION = '(v\d+)'/.exec(read('js/version.js')) || [])[1]) >= 469);
  assert.doesNotMatch(read('js/cookq.js'), /^import /m, 'cookq는 아무것도 import하지 않는다');
});

test('🔍 Codex 319 — 답 없이 닫으면 자리를 돌려주고 다음 판에 · 못 낸 문제는 닫았다 열어도 그날 남는다', async () => {
  const cq = await import('../js/cookquiz.js');
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
  const day = clockDay();
  await flush(); await flush(); // 앞 시험이 시작한 되살리기가 끝나게
  const db = await import('../js/db.js');
  while ((((await getDaily(day)) || {}).cookSlot || 0) > 0) await db.releaseDailyCount(day, 'cookSlot');
  if ((((await getDaily(day)) || {}).cookN || 0) % 2) await applyDailyDelta(day, { cookN: 1 });
  // ① 답하기 전에 닫기 — 열 번 해도 자리가 쌓이지 않는다
  for (let k = 0; k < 3; k++) {
    cq.cookQuizOpen({ sources }); await cq.cookQuizIdle();
    const x = new El('div');
    const p = cq.cookQuizTurn(x);
    await cardOrDone(x, p);
    assert.equal(choices(x).length, 4, `${k + 1}번째`);
    cq.cookQuizClose(); // 단추를 누르지 않고 닫기(Esc)
    assert.deepEqual(await p, { asked: true, ok: false, closed: true }, '기다림이 끝난다');
    await flush();
    assert.equal(((await getDaily(day)) || {}).cookSlot || 0, 0, '자리를 돌려준다');
    assert.equal(mem.get('shincoach.cookQPending'), day, '못 낸 문제로 남는다');
  }
  // ② 다시 열면 그 판(홀짝 상관없이)에 낸다
  cq.cookQuizOpen({ sources }); await cq.cookQuizIdle();
  const y = new El('div');
  const py = cq.cookQuizTurn(y);
  await cardOrDone(y, py);
  assert.equal(choices(y).length, 4, '닫았다 열어도 그날 남은 문제');
  assert.equal(mem.get('shincoach.cookQPending'), undefined, '냈으면 지운다');
  // ③ 답은 눌렀는데 [요리 시작] 전에 닫기 — 기다림이 끝나고 자리는 그대로(답은 적힘)
  choices(y)[0].click();
  cq.cookQuizClose();
  assert.deepEqual(await py, { asked: true, ok: false, closed: true });
  await flush();
  assert.equal(((await getDaily(day)) || {}).cookSlot, 1, '답한 문제 자리는 그대로');
  delete globalThis.localStorage;
});

test('🔍 Codex 320 — 카드가 떠 있을 때 새로고침해 남은 자리는 다음에 열 때 돌려받고 다음 판에 낸다 · 다른 창이 남긴 못 낸 문제도', async () => {
  const cq = await import('../js/cookquiz.js');
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
  const day = clockDay();
  const d0 = ((await getDaily(day)) || {});
  // 새로고침으로 답 없이 남은 자리 셋(잡은 자리 = 답한 수 + 3)
  await applyDailyDelta(day, { cookSlot: (d0.cookQ || 0) + 3 - (d0.cookSlot || 0) });
  if ((((await getDaily(day)) || {}).cookN || 0) % 2 === 0) await applyDailyDelta(day, { cookN: 1 }); // 홀짝으로는 차례가 아닌 판
  cq.cookQuizOpen({ sources }); await cq.cookQuizIdle();
  for (let i = 0; i < 30; i++) { await flush(); const d = ((await getDaily(day)) || {}); if ((d.cookSlot || 0) === (d.cookQ || 0)) break; }
  const d1 = ((await getDaily(day)) || {});
  assert.equal(d1.cookSlot || 0, d1.cookQ || 0, '남은 자리를 돌려받는다');
  assert.equal(mem.get('shincoach.cookQPending'), day, '못 낸 문제로 남긴다');
  const x = new El('div');
  const px = cq.cookQuizTurn(x);
  await cardOrDone(x, px);
  assert.equal(choices(x).length, 4, '그 판에 낸다');
  choices(x)[0].click(); goBtn(x).click(); await px;
  // 다른 창이 남긴 못 낸 문제 — 열려 있던 이 창도 다음 판에
  if ((((await getDaily(day)) || {}).cookN || 0) % 2 === 0) await applyDailyDelta(day, { cookN: 1 });
  mem.set('shincoach.cookQPending', day);
  const y = new El('div');
  const py = cq.cookQuizTurn(y);
  await cardOrDone(y, py);
  assert.equal(choices(y).length, 4, '다른 창이 남긴 것도');
  choices(y)[0].click(); goBtn(y).click(); await py;
  cq.cookQuizClose();
  delete globalThis.localStorage;
});

test('🔍 Codex 321 — 열자마자 누른 첫 판도 되살리기를 기다린다 · 다른 창이 이미 낸 문제는 이 창도 지운다', async () => {
  const cq = await import('../js/cookquiz.js');
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
  const day = clockDay();
  const d0 = ((await getDaily(day)) || {});
  await applyDailyDelta(day, { cookSlot: (d0.cookQ || 0) + 2 - (d0.cookSlot || 0) });
  if ((((await getDaily(day)) || {}).cookN || 0) % 2 === 0) await applyDailyDelta(day, { cookN: 1 });
  cq.cookQuizOpen({ sources });
  const x = new El('div');
  const px = cq.cookQuizTurn(x); // 열자마자 바로 — 되살리기가 끝나기 전
  await cardOrDone(x, px);
  assert.equal(choices(x).length, 4, '되살린 못 낸 문제가 바로 그 판에');
  choices(x)[0].click(); goBtn(x).click(); await px;
  cq.cookQuizClose();
  // 이 창이 못 낸 문제를 들고 있는데(원천이 늦어 놓침) 다른 창이 그 문제를 이미 냈다(기억이 지워짐) — 홀짝으로도 차례가 아니면 이 창은 안 낸다
  { const dd = (await getDaily(day)) || {}; await applyDailyDelta(day, { cookSlot: -(dd.cookSlot || 0), cookQ: -(dd.cookQ || 0) }); } // 그날 자리를 비운다(상한에 걸려 우연히 통과하지 않게)
  let release;
  cq.cookQuizOpen({ sources: () => new Promise((r) => { release = () => r(SRC); }), wait: 30 });
  if ((((await getDaily(day)) || {}).cookN || 0) % 2) await applyDailyDelta(day, { cookN: 1 }); // 이번 판은 홀짝으로 차례
  assert.deepEqual(await cq.cookQuizTurn(new El('div')), { asked: false, ok: false }, '원천이 늦어 놓침 — 이 창이 못 낸 문제를 든다');
  assert.equal(mem.get('shincoach.cookQPending'), day);
  release();
  await cq.cookQuizIdle();
  mem.delete('shincoach.cookQPending'); // 다른 창이 냈다
  assert.deepEqual(await cq.cookQuizTurn(new El('div')), { asked: false, ok: false }, '이 창도 지운다(홀수 판)');
  cq.cookQuizClose();
  delete globalThis.localStorage;
});
