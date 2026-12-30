// 🤝 낚시터 수학 같이 풀기 (v486) — 차례(두 번 틀림 → 같이 → 혼자 → 사흘 뒤) · 풀이 빈칸 · 기록 · 잇기
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeIdb } from './fakeidb.js';
import {
  HELP_DAY, HELP_WAIT, HELP_REST, HELP_ROUNDS, HELP_BADGE, HELP_OK, BLANK, MID_IDS, MID_SPEC,
  helpKey, helpRows, helpEvents, helpState, helpTurn, coachSteps, firstTip, midOk, helpDayText, helpNowLine,
} from '../js/lakehelp.js';
import { fishMathKey, subjectSteps, redoQueue, redoPlan, qFingerprint, lakeDayLine } from '../js/fishing.js';
import { readTyped, textVal } from '../js/mathpad.js';
import { STEM_ORDER, STEMS, stemOf } from '../js/mathprog.js';
import { learnedPad, lakeTyped } from '../js/lakepad.js';

void fakeIdb;
const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const { helpMake, helpSrcs, redoAsker, padDelta, startOf } = await import('../js/lakeview.js');
const { mergeDailyDelta, emptyDaily } = await import('../js/db.js');

const D = (n) => new Date(Date.UTC(2026, 11, n)).toISOString().slice(0, 10); // 12월 n일(넘으면 1월)
const T = (n, k = 0) => Date.UTC(2026, 11, n, 3) + k * 60000;
const mk = (id, ok, n, k = 0) => fishMathKey(`m:${id}`, ok, T(n, k), () => 0);
const hk = (id, kind, ok, n, k = 0, line = 0, fp = '') => helpKey(id, kind, ok, line, fp, T(n, k), () => 0);
const day = (n, math = [], help = []) => ({ date: D(n), fishMathKeys: math, fishHelpKeys: help });
const st = (days, n) => helpState(helpEvents(days, D(n)), D(n));
const ALL = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l']);

test('📝 한 줄 — 적고 읽기 · 이상한 것은 버림', () => {
  const k = helpKey('frac.mul', 'c', false, 2, 'ab1', 1000000, () => 0.5);
  assert.deepEqual(helpRows([k]), [{ id: 'frac.mul', kind: 'c', ok: false, line: 2, fp: 'ab1', tk: '', at: 1000000 }]);
  assert.deepEqual(helpRows([helpKey('a', 'c', true, 0, 'ab1', 5000, () => 0, 'k9')]).map((r) => [r.fp, r.tk]), [['ab1', 'k9']]);
  assert.deepEqual(helpRows([helpKey('a', 'c', true, 0, '', 5000, () => 0, 'k9')]).map((r) => [r.fp, r.tk]), [['', 'k9']]);
  assert.equal(helpKey('나쁜 칸', 'c', 1, 0, '', 1), '');
  assert.equal(helpKey('a', 'x', 1, 0, '', 1), '');
  assert.equal(helpKey('a', 'constructor', 1, 0, '', 1), '');
  assert.deepEqual(helpRows(['a|c|1|0|', null, 'a|z|1|0||abc', 'x']), []);
  assert.equal(helpRows([helpKey('a', 's', true, 99, '!!', 5000)])[0].line, 9);
});

test('🔢 내리 두 번 틀려야 — 사이에 맞히면 처음부터 · 날이 달라도 이어짐 · 60일 밖은 안 봄', () => {
  assert.equal(st([day(20, [mk('a', false, 20)])], 20).size, 0);
  assert.equal(st([day(20, [mk('a', false, 20)]), day(22, [mk('a', false, 22)])], 22).get('a').st, 'need');
  assert.equal(st([day(20, [mk('a', false, 20), mk('a', true, 20, 1), mk('a', false, 20, 2)])], 20).size, 0);
  // 줄 차례가 뒤섞여도 때 차례로
  assert.equal(st([day(20, [mk('a', false, 20), mk('a', false, 20, 2), mk('a', true, 20, 1)])], 20).size, 0);
  assert.equal(st([day(1, [mk('a', false, 1), mk('a', false, 1, 1)])], 61).get('a').st, 'need');
  assert.equal(st([day(1, [mk('a', false, 1), mk('a', false, 1, 1)])], 62).size, 0);
  assert.equal(st([day(25, [mk('a', false, 25), mk('a', false, 25, 1)])], 20).size, 0, '앞날 기록은 안 봄');
});

test('🤝 → 💪 → 사흘 뒤 🔁 → 끝 · 틀리면 다시 · 세 번이면 14일 쉼', () => {
  const base = [day(1, [mk('a', false, 1), mk('a', false, 1, 1)], [hk('a', 'c', false, 1, 2, 2, 'f1')])];
  assert.deepEqual([st(base, 1).get('a').st, st(base, 1).get('a').fp, st(base, 1).get('a').lines], ['solo', 'f1', [2]]);
  // 바로 혼자는 틀려도 사흘 뒤로 — 함께 적히는 보통 답(m)이 다시 세지 않는다
  base[0].fishHelpKeys.push(hk('a', 's', false, 1, 3, 0, 'f2')); base[0].fishMathKeys.push(mk('a', false, 1, 3));
  assert.deepEqual([st(base, 1).get('a').st, st(base, 1).get('a').fp], ['wait', 'f2']);
  const good = [...base, day(4, [mk('a', true, 4)], [hk('a', 'k', true, 4)])];
  assert.equal(st(good, 4).size, 0, '확인을 맞히면 끝');
  assert.equal(st([...good, day(5, [mk('a', false, 5)])], 5).size, 0, '끝난 뒤엔 처음부터 셈');
  const bad = [...base, day(4, [mk('a', false, 4)], [hk('a', 'k', false, 4)])];
  assert.deepEqual([st(bad, 4).get('a').st, st(bad, 4).get('a').rounds], ['need', 1]);
  const days = [day(1, [mk('a', false, 1), mk('a', false, 1, 1)])];
  for (let r = 0; r < HELP_ROUNDS; r++) days.push(day(2 + r * 4, [], [hk('a', 'c', false, 2 + r * 4, 0, r + 1), hk('a', 's', true, 2 + r * 4, 1)]), day(5 + r * 4, [mk('a', false, 5 + r * 4)], [hk('a', 'k', false, 5 + r * 4)]));
  const rest = st(days, 13).get('a');
  assert.deepEqual([rest.st, rest.lines, rest.day], ['rest', [1, 2, 3], helpEvents([day(13, [mk('z', true, 13)])], D(13))[0].day]);
  assert.equal(st(days, 13 + HELP_REST - 1).get('a').st, 'rest');
  assert.equal(st(days, 13 + HELP_REST).size, 0, '다 쉬면 돌아옴');
  assert.match(helpNowLine(days, D(14)), /3번 같이 풀고도 틀려 14일 쉬는 칸 a\(막힌 줄 1 → 2 → 3\)/);
  const back = [...days, day(27, [mk('a', false, 27)]), day(28, [mk('a', false, 28)])];
  assert.deepEqual([st(back, 28).get('a').st, st(back, 28).get('a').rounds], ['need', 0], '쉰 뒤엔 새로');
});

test('🎣 차례 — 물고기 하나에 하나 · 이번에 두 번째 틀린 칸은 다음 물고기 · 혼자는 바로 · 하루 세 번', () => {
  const h = helpTurn([], D(20), ALL);
  h.take(1);
  h.event({ id: 'a', kind: 'm', ok: false, at: T(20) });
  h.event({ id: 'a', kind: 'm', ok: false, at: T(20, 1) });
  assert.equal(h.take(1), null, '같은 물고기에선 아직');
  assert.equal(h.off('a'), true, '보통 문제로도 안 냄');
  assert.deepEqual(h.take(2), { id: 'a', kind: 'c', avoid: '', tk: '' });
  h.event({ id: 'a', kind: 'c', ok: true, at: T(20, 2), fp: 'q1', tk: 'key' });
  assert.deepEqual(h.take(2, true), { id: 'a', kind: 's', avoid: 'q1', tk: 'key' }, '자정을 넘긴 창이라도 · 같은 물고기라도 혼자 풀기는 바로');
  h.event({ id: 'a', kind: 's', ok: true, at: T(20, 3), fp: 'q2' });
  assert.equal(h.take(3), null);
  // 늦게 온 답도 때 차례로 끼움
  const re = helpTurn([day(20, [], [helpKey('a', 'c', true, 0, 'q1', T(20), () => 0, 'key')])], D(20), ALL);
  assert.deepEqual(re.take(1), { id: 'a', kind: 's', avoid: 'q1', tk: 'key' }, '다시 열어도 같은 꼴');
  const need2 = [day(19, [mk('b', false, 19), mk('b', false, 19, 1)])];
  assert.equal(helpTurn(need2, D(20), ALL).take(1, true), null, '자정 뒤엔 새로 같이 풀지 않음');
  const noPad = helpTurn(need2, D(20), ALL, false);
  assert.deepEqual([noPad.take(1), noPad.off('b')], [null, false], '숫자판을 끄면 안 냄 · 보통 문제로는 나옴');
  const early = helpTurn([], D(20), ALL);
  early.event({ id: 'a', kind: 'm', ok: false, at: T(20, 6) });
  early.event({ id: 'a', kind: 'm', ok: false, at: T(20, 1) });
  early.event({ id: 'a', kind: 'm', ok: true, at: T(20, 5) });
  assert.equal(early.off('a'), false, '틀림·맞힘·틀림');
  // 하루 세 번
  const ids = ['b', 'c', 'd', 'e'];
  const g = helpTurn([day(19, ids.flatMap((x, i) => [mk(x, false, 19, i), mk(x, false, 19, 10 + i)]))], D(20), ALL);
  let fish = 0;
  for (const x of ids.slice(0, HELP_DAY)) {
    assert.deepEqual([g.take(++fish).id, g.take(fish)], [x, null]);
    g.event({ id: x, kind: 'c', ok: true, at: T(20, fish * 2) });
    g.event({ id: x, kind: 's', ok: true, at: T(20, fish * 2 + 1) });
  }
  assert.equal(g.take(9), null, '네 번째는 내일');
  const past = helpTurn([day(18, [], ids.slice(0, 3).map((x, i) => hk(x, 'c', true, 18, i))), day(19, [mk('e', false, 19), mk('e', false, 19, 1)])], D(20), new Set(['e', 'x', 'y']));
  assert.equal(past.take(1).id, 'e', '그제 세 번은 오늘 셈에 안 듦');
  const next = helpTurn([day(19, ids.flatMap((x, i) => [mk(x, false, 19, i), mk(x, false, 19, 10 + i)])), day(20, [], ids.slice(0, 3).flatMap((x, i) => [hk(x, 'c', true, 20, i * 2), hk(x, 's', true, 20, i * 2 + 1)]))], D(20), ALL);
  assert.equal(next.take(1), null, '다시 열어도 하루 세 번');
});

test('🔁 확인은 사흘 지난 날부터 · 같이 풀기보다 먼저 · 낼 수 없는 칸은 안 냄 · bad는 이 창에서 뺌', () => {
  const days = [day(20, [mk('a', false, 20), mk('a', false, 20, 1)], [hk('a', 'c', true, 20, 2), hk('a', 's', true, 20, 3, 0, 'zz')]), day(21, [mk('b', false, 21), mk('b', false, 21, 1)])];
  assert.equal(helpTurn(days, D(20 + HELP_WAIT - 1), ALL).take(1).id, 'b');
  const h = helpTurn(days, D(20 + HELP_WAIT), ALL);
  assert.deepEqual(h.take(1), { id: 'a', kind: 'k', avoid: 'zz', tk: '' });
  h.bad('a');
  assert.equal(h.off('a'), false, '못 만드는 칸은 보통 길로');
  assert.deepEqual([h.take(1).id, h.recent('a'), h.recent('b')], ['b', true, false]);
  assert.equal(helpTurn(days, D(23), new Set(['x'])).take(1), null);
  // 낼 칸이 적으면 쉬는 칸만 막는다
  assert.equal(helpTurn(days, D(23), new Set(['a', 'b', 'x'])).off('b'), false);
  const resting = [day(20, [], [hk('a', 'c', false, 20), hk('a', 's', false, 20, 1), hk('a', 'k', false, 20, 2), hk('a', 'c', false, 20, 3), hk('a', 's', false, 20, 4), hk('a', 'k', false, 20, 5), hk('a', 'c', false, 20, 6), hk('a', 's', false, 20, 7), hk('a', 'k', false, 20, 8)])];
  const rs = helpTurn(resting, D(21), new Set(['a']));
  assert.deepEqual([rs.off('a'), rs.take(1)], [true, null], '쉬는 칸은 칸이 하나뿐이어도 안 냄');
  assert.equal(helpTurn(resting, D(21), ALL, false).off('a'), true, '숫자판을 꺼도 쉰다');
});

const contents = Object.fromEntries(STEM_ORDER.map((k) => [k, JSON.parse(src(STEMS[k].file.replace(/^\.\//, '')))]));
const nums = (t) => [...String(t).matchAll(/\d+(?:\.\d+)?(?:\/\d+)?/g)].map((m) => m[0]);
test('📖 모든 줄기 — 풀이마다 정답 빈칸 하나는 있고, 답이 미리 안 보인다(문제 글에 있는 수·약분 전 분수 빼고)', () => {
  let seen = 0;
  for (const k of STEM_ORDER) for (const c of STEMS[k].list) for (let s = 1; s <= 40; s++) {
    const q = STEMS[k].gen.makeQuestion(c.id, 'calc', s * 7919, { content: contents[k], recent: [] });
    if (!q || !learnedPad(q, k)) continue;
    const a = q.choices.find((x) => x.ok).text;
    const steps = coachSteps(c.id, q.solve.steps, a, q.q);
    if (!q.solve.steps.length) { assert.equal(steps, null); continue; }
    seen += 1;
    assert.equal(steps.filter((x) => x.final).length, 1);
    assert.ok(steps.at(-1).final && steps.at(-1).ask.includes(BLANK), `${c.id} 정답 빈칸`);
    assert.deepEqual(steps.map((x) => x.full), q.solve.steps.map((x) => String(x).trim()));
    const v = textVal(a);
    const inQ = new Set([...nums(q.q), ...nums(q.q).flatMap((n) => n.split('/'))]); // 「3/5통씩」의 3은 문제에 있는 수
    for (const x of steps) {
      if (x.ans) assert.ok(x.ask.includes(BLANK) && textVal(x.ans), `${c.id} 중간 빈칸`);
      for (const n of x.ans || x.final ? [] : nums(x.cover || x.full)) { const w = textVal(n); assert.ok(!(v && v.form === 'num' && w && w.form === 'num' && v.v.n * w.v.d === w.v.n * v.v.d) || inQ.has(n), `${c.id} 답 ${a}와 같은 값 ${n}: ${x.cover || x.full} | ${q.q}`); }
      for (const n of nums(x.ask || x.cover || x.full)) assert.ok(n !== a || inQ.has(n), `${c.id} 답 ${a}가 미리 보임: ${x.ask || x.cover || x.full} | ${q.q}`);
      for (const n of x.final ? nums(x.ask) : []) { const w = textVal(n); assert.ok(!(v && v.form === 'num' && w && w.form === 'num' && v.v.n * w.v.d === w.v.n * v.v.d) || inQ.has(n), `${c.id} 같은 값 ${n}`); }
    }
    // 마지막 줄 빈칸 뒤에 답이 비치지 않는다 — 분모·몫과 나머지·대분수 조각까지
    const parts = new Set(String(a).split(/[^0-9.]+/).filter(Boolean));
    const tail = steps.at(-1).ask.split(BLANK).slice(1).join(' ');
    for (const n of tail.match(/\d+(?:\.\d+)?/g) || []) assert.ok(!parts.has(n) || inQ.has(n), `${c.id} 빈칸 뒤에 ${n} — ${steps.at(-1).ask}`);
    const tip = firstTip(steps);
    assert.ok(tip && (!nums(tip).includes(a) || inQ.has(a)), `${c.id} 💡`);
  }
  assert.ok(seen > 3000, `${seen}`);
});

test('🧩 거듭 틀린 일곱 칸 — 중간 셈도 빈칸이고 그 수가 맞다', () => {
  assert.deepEqual(MID_IDS, ['frac.mulnat', 'frac.mul', 'fac.lcm', 'big.apply', 'are.units', 'are.rhom', 'are.perimeter']);
  const make = (id, s) => { const sx = stemOf(id); const q = sx.gen.makeQuestion(id, 'calc', s * 7919, { content: contents[sx.key], recent: [] }); return [q, coachSteps(id, q.solve.steps, q.choices.find((c) => c.ok).text, q.q)]; };
  for (const id of MID_IDS) {
    let mids = 0;
    for (let s = 1; s <= 80; s++) {
      const [q, steps] = make(id, s);
      for (const x of steps.filter((y) => y.ans)) {
        mids += 1;
        if (id === 'fac.lcm') { const [a, b] = nums(x.ask); const g = (m, n) => (n ? g(n, m % n) : m); assert.equal(+x.ans, g(+a, +b)); }
        if (id === 'big.apply') assert.equal(x.ans, q.choices.find((c) => c.ok).text[0]);
        const eq = /(\d+) × (\d+) = \uE000/.exec(x.ask);
        if (eq) assert.equal(+x.ans, eq[1] * eq[2], x.ask);
      }
    }
    assert.ok(mids > 20, `${id} ${mids}`);
  }
  const typed = (x) => readTyped('num', { sign: '', x }, MID_SPEC);
  assert.equal(midOk({ ans: '12' }, typed('12')), true);
  assert.equal(midOk({ ans: '12' }, typed('13')), false);
  assert.equal(midOk({}, typed('13')), false);
  const show = (steps) => steps.map((x) => (x.ask || x.cover || x.full).replaceAll(BLANK, '▢')).join(' / ');
  assert.equal(show(coachSteps('frac.mulnat', ['① 7/8 × 6은 7/8을 6번 더한 거예요', '② 개수(분자)만 6배: 7 × 6 = 42', '③ 답: 42/8 = 21/4 (약분)'], '21/4', '7/8통씩 6마리')), '① 7/8 × 6은 7/8을 6번 더한 거예요 / ② 개수(분자)만 6배: 7 × 6 = ▢ / ③ 답: 42/8 = ▢ (약분)');
  assert.equal(show(coachSteps('dat.wave', ['① 가운데쯤: (22 + 26) ÷ 2 = 24', '② 약 24도'], '24', '11시 30분')), '① 가운데쯤: (22 + 26) ÷ 2 = ▢ / ② 약 ▢도');
  assert.equal(show(coachSteps('x', ['① 첫 줄', '② 꼴이 달라요'], '5', '')), '① 첫 줄 / ② 답은 ▢');
  assert.equal(coachSteps('x', [], '5'), null);
});

test('📖 분수·섞인 계산도 모르는 실수로 틀리면 풀이가 나온다', () => {
  for (const k of STEM_ORDER) for (const c of STEMS[k].list) for (let s = 1; s <= 12; s++) {
    const q = STEMS[k].gen.makeQuestion(c.id, 'calc', s * 7919, { content: contents[k], recent: [] });
    const pad = q && learnedPad(q, k);
    if (pad && q.solve.steps.length) assert.ok(pad.why, `${c.id} 풀이 줄`);
  }
  const sx = stemOf('frac.mulnat');
  const q = sx.gen.makeQuestion('frac.mulnat', 'calc', 7919, { content: contents[sx.key], recent: [] });
  q.pad = learnedPad(q, sx.key);
  const r = lakeTyped(q, readTyped('num', { x: '999' }, q.pad.spec));
  assert.match(r.hint, /^풀이: ① .* ③ 답: /);
  assert.ok(!r.hint.includes('**'));
});

const maker = () => { const calls = []; return { calls, keys: [...ALL], make: (id, seed) => { calls.push(id); return { id: `m:${id}`, qk: `글${seed % 5}`, tk: seed % 3 ? 'B' : 'A', pad: { spec: {} }, steps: [{ full: 'x' }], choices: [{ ok: true }, { ok: false }] }; } }; };
test('🏭 문제 만들기 — 지난 문제와 다른 수 · 혼자는 같은 꼴 먼저 · 숫자판 아니면 null', () => {
  for (let seed = 0; seed < 30; seed++) {
    const q = helpMake(maker(), { id: 'a', kind: 's', avoid: qFingerprint('글1'), tk: qFingerprint('A') }, seed);
    assert.deepEqual([q.tk, q.qk !== '글1', q.help], ['A', true, { id: 'a', kind: 's' }]);
  }
  assert.equal(helpMake(maker(), { id: 'a', kind: 's', avoid: '', tk: '없는 꼴' }, 1).help.kind, 's', '같은 꼴이 없으면 다른 꼴');
  assert.equal(helpMake({ make: () => ({ choices: [{ ok: true }, {}] }) }, { id: 'a', kind: 'c' }, 1), null);
  assert.equal(helpMake({ make: () => ({ steps: [{}], choices: [{ ok: true }, {}] }) }, { id: 'a', kind: 'c' }, 1), null, '보기 문제로는 안 냄');
  assert.equal(helpMake({ make: () => null }, { id: 'a', kind: 'c' }, 1), null);
  assert.equal(helpMake(null, { id: 'a' }, 1), null);
});

test('🔀 내는 차례 — 뜰채 한 번 더 → 🤝 → 🔁 다시 풀기 → 보통 · 못 만들면 다음 칸 · 자정 뒤엔 안 냄', () => {
  const days = [day(20, ['a', 'b'].flatMap((x, i) => [mk(x, false, 20, i), mk(x, false, 20, 5 + i)]))];
  const ht = helpTurn(days, D(21), ALL);
  const m = maker();
  const broken = { ...m, make: (id, seed) => (id === 'a' ? null : m.make(id, seed)) };
  const rq = redoQueue({ next: ['a', 'c'], same: [], done: [], meta: {} });
  const base = () => ({ base: 1 });
  const ask = redoAsker(base, broken, rq, () => true, ht);
  assert.deepEqual(ask('math', 1, 1, { fish: 1 }).help, { id: 'b', kind: 'c' }, 'a는 못 만들어 b');
  assert.equal(ask('english', 1, 1, { fish: 1 }).base, 1);
  assert.ok(ask('math', 1, 1, { fish: 2, again: { id: 'm:d', lv: 1, qk: '글9' } }).again, '뜰채 한 번 더가 먼저');
  assert.ok(!ask('math', 1, 1, { fish: 2, again: { id: 'm:b', lv: 1, qk: '글9' } }).again, '🤝 길에 든 칸은 뜰채 한 번 더로도 안 냄');
  const off = redoAsker(base, maker(), redoQueue({ next: ['c'], same: [], done: [], meta: {} }), () => false, helpTurn(days, D(21), ALL));
  assert.equal(off('math', 1, 1, { fish: 1 }).base, 1, '자정 뒤');
  // 🔁 다시 풀기 줄에 있던 칸이 🤝 길에 들면 다시 풀기로는 안 냄
  const h2 = helpTurn(days, D(21), ALL); h2.take(1); // a를 이미 꺼낸 물고기
  assert.equal(redoAsker(base, maker(), redoQueue({ next: ['b'], same: [], done: [], meta: {} }), () => true, h2)('math', 1, 1, { fish: 1 }).base, 1);
  const s = helpSrcs({ math: maker(), english: 1 }, h2);
  assert.deepEqual([s.math.make('a', 1), !!s.math.make('c', 1), s.english, s.math.keys.length], [null, true, 1, ALL.size]);
  const same = { math: 1 }; assert.equal(helpSrcs(same, null), same);
});

test('📊 셈 — 💡 본 답은 직접 쓰기에서 빼고 따로 · 단계 셈에서도 뺌 · 차례 자리 · 병합 · 📤', () => {
  assert.deepEqual(padDelta('math', true, { how: 'typed', tip: true }), { fishTipQ: 1, fishTipOk: 1 });
  assert.deepEqual(padDelta('math', false, { how: 'idk', tip: true }), { fishTipQ: 1, fishTipOk: 0 });
  assert.deepEqual(padDelta('math', true, { how: 'typed' }), { fishPadQ: 1, fishPadOk: 1 });
  const y = { date: D(20), fishMathQ: 40, fishMathOk: 38 };
  assert.equal(subjectSteps([y], D(21)).steps.math, 1);
  assert.equal(subjectSteps([{ ...y, fishTipQ: 20, fishTipOk: 20 }], D(21)).steps.math, 0, '도움 받은 답을 빼면 30문제가 안 됨');
  assert.equal(startOf({ fishMathQ: 10, fishHelpKeys: [hk('a', 'c', true, 1), hk('a', 's', true, 1, 1), hk('b', 'k', true, 1, 2)] }).math, 8);
  const k1 = hk('a', 'c', false, 1, 0, 2);
  let d = mergeDailyDelta(emptyDaily(D(1)), D(1), { fishHelpKeys: [k1], fishTipQ: 1 });
  d = mergeDailyDelta(d, D(1), { fishHelpKeys: [k1, hk('a', 's', true, 1, 1)], fishTipQ: 1, fishTipOk: 1 });
  assert.deepEqual([d.fishHelpKeys.length, d.fishTipQ, d.fishTipOk], [2, 2, 1]);
  const t = helpDayText({ ...d, fishHelpKeys: [...d.fishHelpKeys, hk('b', 'k', false, 1, 5)] });
  assert.equal(t, '🤝 같이 풀기 1(a 2째 줄에서 막힘) · 💪 바로 혼자 1/1(a O) · 🔁 사흘 뒤 확인 0/1(b X) · 💡 푸는 법 보고 1/2');
  assert.equal(helpDayText({}), '');
  assert.equal(helpNowLine([], D(1)), '');
  assert.ok(!lakeDayLine({ fishSec: 60, fishHelpKeys: [k1] }).includes('🤝'), '옛 줄 그대로');
});

test('🔁 옛 빚 — 같이 풀어 본 칸은 다시 풀기로 또 안 낸다', () => {
  const days = [day(20, [mk('a', false, 20), mk('a', false, 20, 1), mk('b', false, 20, 2)], [hk('a', 'c', true, 20, 3), hk('a', 's', true, 20, 4)])];
  const ht = helpTurn(days, D(21), ALL);
  assert.deepEqual(redoPlan(days, D(21), new Set([...ALL].filter((id) => !ht.off(id) && !ht.recent(id)))).next, ['b']);
});

test('🧷 잇기 — 원천·창·기록·저장소', () => {
  const v = src('js/lakeview.js'); const f = src('js/fishview.js'); const m = src('js/math.js');
  assert.match(m, /\.\.\.\(pad \? \{ pad, \.\.\.coachOf\(id, q\) \} : \{\}\)/);
  assert.match(v, /const ht = mathKeys\.size \? helpTurn\(days, today, mathKeys, mathPadOn\(\)\) : null;/);
  assert.match(v, /if \(q && q\.help && q\.help\.kind !== 'c'\) noteHelp\(q, q\.help\.kind, ok, 0\);/);
  assert.match(v, /onHelp: \(q, stuck\) => noteHelp\(q, 'c', !stuck, stuck\)/);
  assert.match(f, /end: \(stuck\) => \{ ui\.soloNext = true; ui\.owe = null;/);
  assert.match(f, /if \(q\.steps && !q\.help && firstTip\(q\.steps\)\)/, '혼자·확인엔 💡 없음');
  assert.match(src('sw.js'), /'\.\/js\/lakehelp\.js'/);
  assert.match(src('js/upload.js'), /helpDayText\(d\)[\s\S]*parts\.push\(help\)/);
  assert.match(src('js/stats.js'), /helpNowLine\(daily, todayKey\(\)\)/);
  for (const t of [...Object.values(HELP_BADGE), ...Object.values(HELP_OK)]) assert.doesNotMatch(t, /\d|틀/, '아이 글에 셈·틀림 없음');
});
