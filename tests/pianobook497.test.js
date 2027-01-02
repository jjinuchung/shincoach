// 🎼 v497 책 악보 곡 — 조표(key)가 있는 원고 (2027-01-02 아버님 「이거까지 해서 음악 학습자료 만들어줘」) — node --test tests/pianobook497.test.js
//   읽기(묶음·꾸밈음·두 성부·음자리표 바꿈·마디 안 8va) → 연주판(소리·칠 걸음) → 악보 자리 셈 → 그리기 · 옛 곡은 글자까지 그대로
//   (곡은 모두 시험용으로 새로 쓴 짧은 것 — 진우 책 곡은 공개 저장소에 두지 않는다)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { readSong, perform, stepsOf, tripletGroups, keyAcc, parseNote, solOf, pressAt, pressKind, leadPulse, ORN, SPEED, secsOf } from '../js/piano.js';
import { layoutSheet, drawBook, clefAt, tails, dotted, headW } from '../js/pianosheet.js';
import { PUBLIC_SONGS, MAX_SONGS, songsOf } from '../js/pianosongs.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const near = (a, b, what = '') => assert.ok(Math.abs(a - b) < 1e-6, `${what} ${a} ≠ ${b}`);
/** 한 마디 곡 — 오른손·왼손 글만 */
const mk = (right, left = 'R:2', more = {}) => ({ id: 'try497', ko: '연습 497', key: 0, beats: 2, bpm: 60, right: [].concat(right), left: [].concat(left), ...more });
const ok = (raw) => { const r = readSong(raw); assert.equal(r.ok, true, JSON.stringify(r.bad)); return r.song; };
const badOf = (raw) => { const r = readSong(raw); assert.equal(r.ok, false, '깨진 원고인데 읽힘'); return r.bad.join(' · '); };
const sheet = (raw, names) => { const s = ok(raw); const p = perform(s); return { s, p, L: layoutSheet(s, p, names) }; };
/** 그 손·성부의 머리 자리(치는 음만) */
const its = (L, hand = 'R', v = 1) => L.items.filter((it) => it.h.hand === hand && it.h.v === v && !it.h.rest && !it.h.grace);

// ───────────────────── 읽기 ─────────────────────

test('조표가 없는 곡은 읽기·연주·걸음이 전과 글자까지 같다 (v496 엔진으로 잰 값)', () => {
  const E4 = { id: 't8', ko: '팔', den: 8, beats: 12, bpm: 120, ottava: [{ hand: 'R', from: 1, to: 1, shift: 1 }], right: ['R:1.5 A4:0.5 A4:0.5 B4:0.5:2 B4:1.5~ B4:1.5', 'G4:6'], left: ['A2:1.5 A2:1.5 A2:1.5 A2:1.5', 'G2+D3:6:5+1'] };
  const list = [...PUBLIC_SONGS, E4].map((r) => {
    const q = readSong(r);
    assert.equal(q.ok, true);
    assert.equal(!!perform(q.song).eng, false);
    const a = perform(q.song);
    const b = perform(q.song, 0);
    return [a, b, stepsOf(a, 'B'), stepsOf(b, 'R'), tripletGroups(a.heads).length];
  });
  assert.equal(createHash('sha1').update(JSON.stringify(list)).digest('hex'), '4082d55b308154187aa0e3a1fe9163f4392005c3');
  // 새 표기는 조표가 있는 곡에서만 — 옛 꼴에서는 깨진 원고
  const { key, ...old } = mk('[ C4:1 D4:1 ]');
  void key;
  assert.equal(readSong(old).ok, false);
});

test('한 칸 읽기 — 분수 박 · 손가락 0은 없음 · 임시표 꼭 그림(n) · 겹올림표 · 묶음과 기둥 · 표시', () => {
  const s = ok(mk('[^ C4:1/6:1 D4:1/6 E4:1/6:3 ] C4+E4n+G4:0.5:0+2+5:.> F##5:0.5::^v R:0.5'));
  const g = s.bars.R[0];
  near(g[1].t, 1 / 6);
  near(g[3].t, 0.5);
  assert.deepEqual(g.slice(0, 3).map((x) => [x.beam, x.up]), [[1, 1], [1, 1], [1, 1]]);
  assert.deepEqual(g[3].notes.map((n) => n.finger), [0, 2, 5]);
  assert.deepEqual(g[3].notes.map((n) => !!n.show), [false, true, false]);
  assert.equal(g[3].beam, 0);
  assert.deepEqual([g[3].st, g[3].ac, g[3].mc], [true, true, false]);
  assert.deepEqual([g[4].st, g[4].ac, g[4].mc, g[4].up], [false, false, true, -1]);
  assert.equal(g[4].notes[0].midi, 79); // 파5 겹올림 = 솔5 건반
  assert.equal(solOf(parseNote('F##5')), '파♯♯');
  assert.equal(parseNote('Fb#5'), null);
  assert.deepEqual(ok(mk('[ C5:0::g D5:1 E5:1 ]')).bars.R[0].map((x) => x.beam), [0, 1, 1]); // 꾸밈음은 묶음에 안 든다
});

test('깨진 원고는 까닭과 함께 안 받는다', () => {
  for (const [raw, re] of [
    [mk('C4:2', 'R:2', { key: 8 }), /조표/],
    [mk('C4:2', 'R:2', { key: '2' }), /조표/],
    [mk('[ C4:1 ] D4:1'), /하나뿐/],
    [mk('[ C4:1 D4:1'), /안 닫힌/],
    [mk('[ C4:0.5 [ D4:0.5 E4:1 ] ]'), /묶음 안에 묶음/],
    [mk('C4:1::q D4:1'), /표시/],
    [mk('C4:1::.. D4:1'), /표시/],
    [mk('C4:1::uv D4:1'), /기둥/],
    [mk('C4:1:6 D4:1'), /손가락/],
    [mk('C4+E4:1:5 D4:1'), /손가락 수/],
    [mk('E4+C4:2'), /낮은 음부터/],
    [mk('C4:0 D4:2'), /박/],
    [mk('C4:0.5::g D4:1.5'), /박/],
    [mk('D4:2 C4:0::g'), /꾸밈음 뒤에/],
    [mk('C4:0::g R:2'), /쉼표 자리/],
    [mk('C4+E4:2::p'), /꾸밈/],
    [mk('R:2~'), /붙임줄/],
    [mk('C4:1'), /박 합/],
    [mk('C4:2', 'R:2', { right2: { 1: 'C4:1' } }), /둘째 성부 1마디 박 합/],
    [mk('C4:2', 'R:2', { right2: { 2: 'C4:2' } }), /둘째 성부 2마디/],
    [mk('C4:2', 'R:2', { clefs: [{ hand: 'L', bar: 1, at: 2, clef: 'G' }] }), /음자리표/],
    [mk('C4:2', 'R:2', { clefs: [{ hand: 'L', bar: 1, clef: 'C' }] }), /음자리표/],
    [mk('C4:2', 'R:2', { dyn: { 1: 'p@2' } }), /셈여림/],
    [mk('C4:2', 'R:2', { ottava: [{ hand: 'R', from: 1, to: 1, shift: 1, at: 1, end: 1 }] }), /옥타브 자리/],
    [mk('C4:2', 'R:2', { ottava: [{ hand: 'R', from: 1, to: 1, shift: 1, end: 1.5 }, { hand: 'R', from: 1, to: 1, shift: 1, at: 1 }] }), /겹침/],
    [mk('C4:2', 'R:2', { tempo: { 1: 60 } }), /못 쓰는 칸 tempo/],
  ]) assert.match(badOf(raw), re);
  for (const k of ['pickup', 'pickupBar', 'meter', 'tempo', 'segno', 'fine', 'dsAlFine', 'endings', 'chords']) assert.match(badOf(mk('C4:2', 'R:2', { [k]: 1 })), new RegExp(`못 쓰는 칸 ${k}`));
  // 이어 붙은 두 8va는 겹침이 아니다
  ok(mk('C4:1 D4:1', 'R:2', { ottava: [{ hand: 'R', from: 1, to: 1, shift: 1, end: 1 }, { hand: 'R', from: 1, to: 1, shift: 1, at: 1 }] }));
});

test('8va는 마디 안 그 박부터 그 박까지만 — 소리만 옮기고 오선 자리는 그대로', () => {
  const s = ok(mk(['C5:0.5 D5:0.5 E5:0.5 F5:0.5', 'C5:0.5 D5:0.5 E5:0.5 F5:0.5'], ['R:2', 'R:2'], { ottava: [{ hand: 'R', from: 1, to: 2, shift: 1, at: 0.5, end: 1 }] }));
  assert.deepEqual(s.bars.R.flat().map((g) => g.notes[0].midi), [72, 86, 88, 89, 84, 86, 76, 77]);
  assert.deepEqual(s.bars.R.flat().map((g) => g.notes[0].d), [35, 36, 37, 38, 35, 36, 37, 38]);
});

test('8분음표 박자 3/8 — 책 악보 곡만 · 셈여림은 그 박에 · 빈칸은 _', () => {
  const s = ok({ ...mk('C4:1.5', 'R:1.5', { dyn: { 1: 'p_dolce sf@0.5' } }), den: 8, beats: 3 });
  assert.equal(s.beats, 1.5);
  assert.equal(s.bpm, 90);
  assert.deepEqual(s.dyns, { 1: [{ at: 0, text: 'p dolce' }, { at: 0.5, text: 'sf' }] });
  const { key, ...old } = { ...mk('C4:1.5', 'R:1.5'), den: 8, beats: 3 };
  void key;
  assert.match(badOf(old), /박자/);
});

// ───────────────────── 연주판 ─────────────────────

test('꾸밈음 하나 — 박에 맞춰 치고 본음이 바로 뒤 · 둘이면 박 앞에서 치고 본음이 박에', () => {
  const one = perform(ok(mk('C4:1 D5:0::g E5:1')));
  const [, g, m] = one.notes;
  near(g.t, 1); near(m.t, 1 + ORN.on); near(m.dur, 1 - ORN.on); near(g.dur, ORN.on);
  assert.deepEqual(one.heads.filter((h) => h.grace).map((h) => [h.gk, h.gn, h.t, h.pt]), [[0, 1, 1, 1]]);
  near(one.heads.find((h) => h.pt > 1).t, 1, '그림 자리는 박 그대로');
  const two = perform(ok(mk('C4:1 D5:0::g E5:0::g F5:1')));
  near(two.notes[1].t, 1 - 2 * ORN.before); near(two.notes[2].t, 1 - ORN.before); near(two.notes[3].t, 1);
  // 짧은 음 바로 뒤면 앞 음과 이 음 사이에 고르게 — 차례가 뒤집히지 않는다
  const tight = perform(ok(mk('C4:1 [ D4:0.125 E4:0.125 ] D5:0::g E5:0::g F5:0.75')));
  const t = tight.notes.map((s) => s.t);
  assert.deepEqual(t, t.slice().sort((a, b) => a - b));
  near(tight.notes[3].t, 1.125 + 0.125 / 3);
});

test('프랄트릴러 — 본음·윗음·본음 · 윗음은 조표대로 · 칠 걸음은 본음 하나 · 윗음을 눌러도 틀림이 아님', () => {
  const p = perform(ok(mk('E5:1::p B4:1::p', 'R:2', { key: 2 }))); // 라장조 — 미의 윗음은 파♯ · 시의 윗음은 도♯
  assert.deepEqual(p.notes.slice(0, 3).map((s) => [s.midi, !!s.orn]), [[76, false], [78, true], [76, true]]);
  assert.deepEqual(p.notes.slice(3).map((s) => s.midi), [71, 73, 71]);
  near(p.notes[1].t, ORN.prall); near(p.notes[2].t, 2 * ORN.prall); near(p.notes[2].dur, 1 - 2 * ORN.prall);
  const st = stepsOf(p, 'R');
  assert.deepEqual(st.map((x) => x.need), [[76], [71]]);
  assert.deepEqual(st[0].free, [78, 76]);
  assert.ok(st[1].free.includes(78), '다음 걸음에서도 앞 꾸밈의 윗음은 봐준다');
  assert.equal(pressKind({ ...st[0], got: new Set() }, 0, true, 78), 'plain');
  assert.equal(pressKind({ ...st[0], got: new Set() }, 0, true, 77), 'bad');
});

test('스타카토는 소리만 짧게(막대 길이는 그대로) · 두 성부가 같은 건반이면 긴 것 하나 · 붙임줄은 한 소리', () => {
  const p = perform(ok(mk('C5:1:1:. D5:1', 'C3:1 E3:1', { left2: { 1: 'C3:2:5' } })));
  const c5 = p.notes.find((s) => s.midi === 72);
  near(c5.dur, 1); near(c5.snd, 0.5);
  const c3 = p.notes.filter((s) => s.midi === 48);
  assert.equal(c3.length, 1); near(c3[0].dur, 2); assert.equal(c3[0].finger, 5);
  assert.deepEqual(stepsOf(p, 'L').map((x) => x.need), [[48], [52]]);
  assert.equal(p.heads.filter((h) => h.hand === 'L' && !h.rest).length, 3, '머리는 둘 다');
  const q = perform(ok(mk(['C5:2~', 'C5:2'], ['R:2', 'R:2'])));
  assert.equal(q.notes.length, 1); near(q.notes[0].dur, 4);
  assert.deepEqual(q.heads.filter((h) => h.hand === 'R').map((h) => [h.tie, !!h.tied]), [[true, false], [false, true]]);
});

test('빠른 음 — 지금 걸음을 미리 다 눌렀으면 다음 음도 미리 · 아니면 전처럼 틀림', () => {
  const st = (t, need, got = []) => ({ t, need, got: new Set(got) });
  const a = [st(1, [60], [60]), st(1.125, [62]), st(1.25, [64])];
  assert.deepEqual(pressAt(a, 0, 0.9, false, 62), { k: 1, kind: 'ok' });
  assert.deepEqual(pressAt(a, 0, 0.9, false, 60), { k: 0, kind: 'plain' });
  assert.deepEqual(pressAt([a[0], st(1.125, [62], [62]), a[2]], 0, 0.9, false, 62), { k: 1, kind: 'plain' }, '미리 누른 음을 또 눌러도 틀림이 아님');
  assert.deepEqual(pressAt(a, 0, 0.9, false, 64), { k: 0, kind: 'bad' }); // 하나 건너뛴 음
  assert.deepEqual(pressAt([st(1, [60])], 0, 0.9, false, 62), { k: 0, kind: 'bad' });
  assert.deepEqual(pressAt([st(1, [60], [60]), st(3, [62])], 0, 0.9, false, 62), { k: 0, kind: 'bad' }, '다음 걸음이 멀면 그대로');
  assert.deepEqual(pressAt([], 0, 0, false, 60), { k: 0, kind: 'plain' });
});

test('준비 박 — 한 박이 3초를 넘게 느리면 반으로 · 빠르기 막대는 0.2배까지', () => {
  assert.equal(leadPulse({ den: 4 }, 1), 1);
  assert.equal(leadPulse({ den: 4 }, 3.2), 0.5);
  assert.equal(leadPulse({ den: 8 }, 1), 1.5);
  assert.equal(leadPulse({ den: 8 }, 2.5), 0.75);
  assert.equal(leadPulse({ den: 4 }, 1000), 0.25);
  assert.equal(SPEED.min, 0.2);
  near(SPEED.def, 0.75);
});

// ───────────────────── 악보 자리 셈 ─────────────────────

test('작은 셈 — 조표 · 꼬리 수 · 점 · 그 자리의 음자리표', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((li) => keyAcc(2, li)), [1, 0, 0, 1, 0, 0, 0]);    // 라장조 도♯ 파♯
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((li) => keyAcc(-3, li)), [0, 0, -1, 0, 0, -1, -1]); // 내림마장조 시♭ 미♭ 라♭
  assert.equal(keyAcc(7, 6), 1); assert.equal(keyAcc(-7, 3), -1); assert.equal(keyAcc(0, 3), 0);
  assert.deepEqual([1, 0.5, 0.25, 0.125, 1 / 3, 1 / 6, 0.75, 0.375].map(tails), [0, 1, 2, 3, 1, 2, 1, 2]);
  assert.deepEqual([1.5, 0.75, 3, 1, 1 / 3].map(dotted), [true, true, true, false, false]);
  const s = ok(mk(['C4:2', 'C4:2'], ['C4:1 C3:1', 'C3:2'], { clefs: [{ hand: 'L', bar: 1, at: 1, clef: 'G' }, { hand: 'L', bar: 2, clef: 'F' }] }));
  assert.deepEqual([[0, 0], [0, 0.5], [0, 1], [0, 1.5], [1, 0]].map(([b, at]) => clefAt(s, 'L', b, at)), ['F', 'F', 'G', 'G', 'F']);
  assert.equal(clefAt(s, 'R', 1, 0), 'G');
});

test('임시표 — 조표에서 시작해 앞 표를 따라간다 · 마디가 바뀌면 다시 · n은 꼭 · 붙임줄로 이어진 머리는 안 그림', () => {
  const { L } = sheet(mk(['F#5:0.5 F5:0.5 F5:0.5 F#5:0.5', 'F#5:0.5 F#5n:0.5 C5:1', 'G#5:2~', 'G#5:2'], ['R:2', 'R:2', 'R:2', 'R:2'], { key: 1 }));
  assert.deepEqual(its(L).map((it) => it.notes[0].acc), [null, 0, null, 1, null, 1, null, 1, null]);
  assert.deepEqual(its(sheet(mk(['F5:2', 'F#5:2'], ['R:2', 'R:2'], { key: 1 })).L).map((it) => it.notes[0].acc), [0, null]);
  // 두 손이 같은 보표를 쓰면(x) 같은 표를 본다
  const x = sheet(mk('R:1 F#4:1', 'F#4:1::x R:1')).L;
  assert.deepEqual([its(x, 'L')[0].notes[0].acc, its(x)[0].notes[0].acc], [1, null]);
  // 겹올림표
  assert.equal(its(sheet(mk('F##5:2')).L)[0].notes[0].acc, 2);
});

test('기둥 방향 — 가운데 줄에서 가장 먼 음 · 표시가 먼저 · 둘째 성부가 있는 동안은 첫째 위 둘째 아래(쉼표도)', () => {
  const dir = (r, l = 'R:2', more) => its(sheet(mk(r, l, more)).L).map((it) => it.dir);
  assert.deepEqual(dir('A4:0.5 C5:0.5 B4:0.5 G4:0.5'), [1, -1, -1, 1]);
  assert.deepEqual(dir('[ E4:0.5 C5:0.5 ] [ C6:0.5 A4:0.5 ]'), [1, 1, -1, -1]);
  assert.deepEqual(dir('[_ E4:0.5 C5:0.5 ] [^ C6:0.5 A4:0.5 ]'), [-1, -1, 1, 1]);
  assert.deepEqual(dir('E4:1::v C6:1::u'), [-1, 1]);
  const V = sheet(mk('[ F5:0.5 G5:0.5 ] [ F5:0.5 G5:0.5 ]', 'R:2', { right2: { 1: 'B4:1 R:1' } })).L;
  assert.deepEqual(its(V).map((it) => it.dir), [1, 1, 1, 1]);
  assert.deepEqual(its(V, 'R', 2).map((it) => it.dir), [-1]);
  const rest = V.items.find((it) => it.h.rest && it.h.hand === 'R');
  assert.equal(rest.dy, 1.5, '둘째 성부 쉼표는 아래로 비킨다');
  // 안 그리는 빈자리(-)는 겹침이 아니다
  assert.deepEqual(dir('C6:1 C6:1', 'R:2', { right2: { 1: 'B4:1 -:1' } }), [1, -1]);
});

test('왼손이 위 보표로 건너온 동안 — 왼손 묶음은 아래 · 오른손 기둥은 위 · 오른손 점은 기둥 쪽', () => {
  const raw = mk(['[ C6:0.5::. C6:0.5::. ] C6:1', 'C6:2::.'], ['[ E4:0.5::x G4:0.5::x ] C3:1', 'C3:2']);
  const { L } = sheet(raw);
  const [a, , c, d] = its(L);
  assert.equal(a.dir, 1); assert.equal(c.dir, -1, '왼손이 내려가면 그대로'); assert.equal(d.dir, -1);
  assert.deepEqual(its(L, 'L').slice(0, 2).map((it) => it.dir), [-1, -1]);
  const beam = L.beams.find((b) => b.hand === 'R');
  const dot = a.marks.find((m) => m.kind === 'st');
  assert.ok(dot.y < Math.min(beam.yOf(beam.x0), beam.yOf(beam.x1)), '점이 묶음 줄보다 위');
  assert.ok(d.marks[0].y < 0 && d.marks[0].y > -3.5, '다음 마디는 머리 바로 위');
  // 두 보표에 걸친 묶음은 꼬리를 아래 보표에
  const two = sheet(mk('C6:2', '[ C3:0.5 E3:0.5 E4:0.5::x G4:0.5::x ]')).L;
  assert.equal(two.beams[0].staff, 'L');
  assert.ok(two.beams[0].segs[0].ya > 4, '아래 보표 아래에');
  assert.deepEqual(its(two, 'L').map((it) => [it.h.staff, it.stem.staff1]), [['L', 'L'], ['L', 'L'], ['R', 'L'], ['R', 'L']]);
});

test('두 성부 — 첫 머리를 같이 쓰면 점은 머리 쪽 · 서로 다른 머리면 기둥 쪽 · 온음표만 빈 머리로', () => {
  const share = sheet(mk('R:2', '[ C3:0.5 E3+G3:0.5::. E3+G3:0.5::. G3:0.5 ]', { left2: { 1: 'C3:2' } })).L;
  const s1 = its(share, 'L')[1];
  assert.ok(s1.dir > 0 && s1.marks[0].y > Math.max(...s1.notes.map((q) => q.y)), '기둥은 위 · 점은 머리 아래');
  const low = its(share, 'L')[0];
  assert.equal(low.notes[0].skip, true, '같은 머리는 긴 쪽(빈 머리)만');
  const apart = sheet(mk('R:2', 'R:1 E3+G3:1::.', { left2: { 1: 'C3:2' } })).L;
  const s2 = its(apart, 'L')[0];
  assert.ok(s2.marks[0].y < s2.stem.y1, '점이 기둥 끝 너머');
  // 첫째 성부 쉼표는 둘째 성부의 높은 머리를 비켜 위로
  const high = sheet(mk('R:2', 'R:1 G4:1', { left2: { 1: 'F3:2' } })).L.items.find((it) => it.h.rest && it.h.hand === 'L');
  assert.ok(high.dy <= its(sheet(mk('R:2', 'F3:2')).L, 'L')[0].notes[0].y - 4 + 1e-6);
});

test('화음 2도는 옆으로 · 손가락은 오른손 위·왼손 아래로 두 성부를 모아 높은 음이 위 · 마르카토는 맨 위', () => {
  const { L } = sheet(mk('C5+D5:2:1+2', 'R:2', { right2: { 1: 'A4:2:0' } }));
  const ch = its(L)[0];
  assert.deepEqual(ch.notes.map((q) => q.dx), [0, 1.22]);
  const F = (r, l, more) => sheet(mk(r, l, more)).L.fingers.slice().sort((a, b) => a.y - b.y).map((f) => f.text).join('');
  assert.equal(F('F5:2:3', 'R:2', { right2: { 1: 'D5:2:2' } }), '32');
  assert.equal(F('R:2', 'E3:2:2', { left2: { 1: 'C3:2:4' } }), '24');
  const fs = sheet(mk('F5:2:3', 'R:2', { right2: { 1: 'D5:2:2' } })).L.fingers;
  assert.ok(fs.every((f) => f.y < 0), '오른손은 모두 오선 위');
  assert.ok(sheet(mk('R:2', 'E3:2:2', { left2: { 1: 'C3:2:4' } })).L.fingers.every((f) => f.y > 4));
  const m = its(sheet(mk('C4:2::^')).L)[0];
  assert.equal(m.marks[0].kind, 'mc');
  assert.ok(m.dir > 0 && m.marks[0].y < m.stem.y1, '기둥이 위여도 ∧는 그 위');
  const ac = its(sheet(mk('C4:2::>')).L)[0];
  assert.ok(ac.marks[0].y > ac.notes[0].y, '>는 머리 쪽');
});

test('가로 — 같은 오선의 머리끼리 안 겹치고 · 시간 차례대로 · 꾸밈음·음자리표·마디 줄 자리가 난다', () => {
  const { s, p, L } = sheet(mk(
    ['[ C5:1/6 D5:1/6 E5:1/6 ] [ F5:0.125 E5:0.125 D#5:0.125 C#5:0.125 ] G5:0::g A5:0::g B5:1', 'C5:0::g D5:2'],
    ['C3:1 C4:1', '[ C4:0.5 D4:0.5 E4:0.5 F4:0.5 ]'],
    { clefs: [{ hand: 'L', bar: 1, at: 1, clef: 'G' }], repeats: [{ from: 1, to: 2 }], play: [[1, 2], [1, 2]] },
  ));
  const r = L.items.filter((it) => it.h.hand === 'R' && !it.h.rest).sort((a, b) => a.x - b.x);
  for (let i = 1; i < r.length; i += 1) assert.ok(r[i].x - r[i - 1].x > 0.95, `${i}째 머리 사이 ${r[i].x - r[i - 1].x}`);
  assert.deepEqual(r.map((it) => it.h), L.items.filter((it) => it.h.hand === 'R' && !it.h.rest).sort((a, b) => a.h.t - b.h.t || (b.h.grace ? 1 : 0) - (a.h.grace ? 1 : 0) || a.h.gk - b.h.gk).map((it) => it.h));
  assert.ok(L.X(1) > L.X(0.5) && Math.abs(L.X(p.end) - L.width) < 1e-6);
  const G = L.items.find((it) => it.h.grace && it.h.bi === 1);
  assert.ok(G.x > L.bars[1].x0 + 0.5, '꾸밈음은 마디 줄 오른쪽');
  assert.equal(L.bars.length, 4);
  assert.deepEqual(L.bars.map((b) => b.num), [1, 2, 1, 2]);
  assert.ok(s.clefs.length === 1);
});

test('첫 마디 번호 — 꾸밈음으로 시작해도 머리(음자리표) 뒤로 숨지 않는다 · 다른 마디는 마디 줄 자리', () => {
  const { L } = sheet(mk(['B5:0::g C6:0::g D6:1 D6:1', 'B5:0::g C6:0::g D6:2'], ['R:2', 'R:2']));
  assert.ok(L.bars[0].x0 < L.X(0) - 4, '마디 줄은 숨는 자리');
  assert.ok(L.bars[0].tx >= L.X(0) - 4 + 0.2);
  assert.equal(L.bars[1].tx, L.bars[1].x0);
  const plain = sheet(mk('C5:2')).L.bars[0];
  assert.equal(plain.tx, plain.x0);
});

test('셋잇단 3 — 앞 마디에 이미 있었으면 안 쓴다 · 계이름은 고른 손만 · 두 오선은 부딪치는 만큼 벌어진다', () => {
  const T = '[ C5:1/3 D5:1/3 E5:1/3 ] C5:1';
  const { L } = sheet(mk([T, T, 'C5:2', T], ['R:2', 'R:2', 'R:2', 'R:2']));
  assert.deepEqual(L.threes.map((t) => t.h.bi), [0, 3]);
  assert.equal(L.sols.length, 0);
  const n = sheet(mk('C5:1 F#5:1', 'C3:2'), 'R').L;
  assert.deepEqual(n.sols.map((q) => q.text), ['도', '파♯']);
  assert.equal(sheet(mk('C5:1 F#5:1', 'C3:2'), 'B').L.sols.length, 3);
  assert.deepEqual(sheet(mk(['C5:0::g D5:2~', 'D5:2'], ['R:2', 'R:2']), 'R').L.sols.map((q) => q.text), ['레'], '꾸밈음·이어진 머리엔 안 쓴다');
  const wide = sheet(mk('C3:2', 'C6:2')).L;
  assert.ok(wide.gap > sheet(mk('C5:2', 'E3:2')).L.gap + 5);
});

// ───────────────────── 그리기 ─────────────────────

/** 글자·선만 모으는 가짜 캔버스 */
function fakeCtx() {
  const got = { text: [], n: 0 };
  const ctx = new Proxy({}, {
    get: (o, k) => (k in o ? o[k] : (...a) => { got.n += 1; if (k === 'fillText') got.text.push({ t: a[0], x: a[1], y: a[2], font: o.font }); for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)} ${a}`); }),
    set: (o, k, v) => { o[k] = v; return true; },
  });
  return { ctx, got };
}
const OPT = { W: 1000, H: 300, t: 0, font: 'X', glow: 0.3, color: () => '#f00', rgb: () => '1,2,3', alpha: () => 1, past: () => false, ok: () => false, ring: () => 0.3 };

test('그리기 — 조표·박자·손가락·번호가 나오고 숫자 아닌 자리는 없다 · 먼 마디는 안 그린다 · 손가락 글꼴은 처지지 않는 숫자', () => {
  const bars = 30;
  const raw = mk(
    Array(bars).fill('[ C#5:0.5:3:. D5:0.5::> ] E5:0::g F5:0.5:4:^ G5:0.5::p'),
    Array(bars).fill('C3+E3:1:5+3 R:1'),
    { key: -3, left2: { 1: 'C3:2' }, dyn: { 1: 'p' }, ottava: [{ hand: 'R', from: 1, to: 2, shift: 1, end: 1 }] },
  );
  const { L } = sheet(raw, 'R');
  const a = fakeCtx();
  drawBook(a.ctx, L, OPT);
  const texts = a.got.text.map((q) => q.t);
  assert.equal(texts.filter((t) => t === '♭').length, 6, '조표 셋이 두 보표에');
  assert.ok(texts.includes('♯') && texts.includes('8va') && texts.includes('p') && texts.includes('1'));
  assert.equal(a.got.text.filter((q) => q.t === '2' && /^800/.test(q.font)).length, 2, '박자표');
  const f = a.got.text.find((q) => q.t === '3' && /^700 \d/.test(q.font));
  assert.ok(f && !/Georgia/.test(f.font));
  assert.ok(!texts.includes('30'), '먼 마디 번호는 안 그린다');
  const b = fakeCtx();
  drawBook(b.ctx, L, { ...OPT, t: bars * 2 - 2 });
  assert.ok(b.got.text.some((q) => q.t === '30') && !b.got.text.some((q) => q.t === '1' && /italic/.test(q.font)));
  assert.ok(headW({ key: -3 }) > headW({ key: 0 }));
});

test('화면 연결 — 조표 곡만 새 그림 · 오프라인 묶음 · 곡 상한 · 막대에 꾸밈 윗음은 안 나온다', () => {
  const v = src('js/pianoview.js');
  assert.match(v, /function drawSheet\(now\) \{\n {2}if \(S\.perf\.eng\) \{ drawBookSheet\(now\); return; \}/);
  assert.match(v, /S\.perf = perform\(S\.song, S\.line\);\n {2}S\.sheets\.clear\(\);/);
  assert.match(v, /const r = s\.orn \? null : keyRect\(s\.midi\);/);
  assert.match(src('sw.js'), /'\.\/js\/pianosheet\.js'/);
  assert.ok(MAX_SONGS >= 60);
  const s = ok(mk('C5:1:1:. D5:1'));
  near(secsOf(s, perform(s), 0, 0.5), 0.5);
});

test('준비 박은 좁게 — 시작 전 화면에 첫 마디들이 보인다', () => {
  const { L } = sheet({ id: 'lead497', ko: '준비', key: 0, beats: 2, bpm: 60, lines: [1], right: ['[ C5:0.125 D5:0.125 E5:0.125 F5:0.125 ] G5:0.5 C5:1'], left: ['C3:2'] }, '');
  assert.ok(L.ppb > 6, `빽빽한 곡 ${L.ppb}`);
  assert.ok(Math.abs(L.X(0) - L.X(-4) - 24) < 1e-9);
});

// ───────────────────── Codex 389·390차에서 짚인 것 ─────────────────────

test('붙임줄로 이어진 〰·스타카토 — 이어진 끝까지 소리가 난다 · 꾸밈음은 이어진 음으로 안 친다', () => {
  const p = perform(ok(mk(['C5:2::p~', 'C5:2'], ['R:2', 'R:2'])));
  assert.deepEqual(p.notes.map((s) => s.midi), [72, 74, 72]);
  near(p.notes[0].snd, ORN.prall);
  near(p.notes[2].t + p.notes[2].snd, 4);
  const q = perform(ok(mk(['C5:2::.~', 'C5:2'], ['R:2', 'R:2'])));
  near(q.notes[0].dur, 4);
  assert.equal(q.notes[0].snd, undefined);
  assert.match(readSong(mk('C5:1~ C5:0::g D5:1')).bad.join(), /붙임줄이 같은 음으로/);
});

test('두 성부가 같은 건반 — 한쪽이 스타카토여도 누르고 있는 쪽만큼 울린다', () => {
  const one = (r1, r2) => { const p = perform(ok(mk(r1, 'R:2', { right2: { 1: r2 } }))); return p.notes.filter((s) => s.midi === 72).map((s) => [s.dur, s.snd || s.dur]); };
  assert.deepEqual(one('C5:2::.', 'C5:2'), [[2, 2]]);
  assert.deepEqual(one('C5:2', 'C5:2::.'), [[2, 2]]);
  assert.deepEqual(one('C5:2::.', 'C5:1 D5:1'), [[2, 1]]);
  assert.deepEqual(one('C5:2::.', 'C5:2::.'), [[2, 1]]);
});

test('두 성부가 같은 건반 — 한쪽에만 〰가 있어도 윗음을 틀림으로 세지 않는다', () => {
  const st = stepsOf(perform(ok(mk('C5:2', 'R:2', { right2: { 1: 'C5:1::p D5:1' } }))), 'R');
  assert.equal(pressKind({ ...st[0], got: new Set() }, 0, true, 74), 'plain');
  assert.equal(pressKind({ ...st[0], got: new Set() }, 0, true, 75), 'bad');
});

test('건반 밖으로 나가는 〰 · 글이 아닌 마디는 안 받는다 · 이상한 원고 하나가 목록을 멈추지 않는다', () => {
  assert.match(readSong(mk('C8:2::p')).bad.join(), /꾸밈/);
  const up = { ottava: [{ hand: 'R', from: 1, to: 1, shift: 1 }] };
  assert.match(readSong(mk('C7:2::p', 'R:2', up)).bad.join(), /건반 밖/, '8va로 올린 뒤의 윗음도');
  ok(mk('C7:2', 'R:2', up));
  const odd = JSON.parse('{"1":{"toString":null}}');
  assert.match(readSong(mk('C5:2', 'R:2', { right2: odd })).bad.join(), /빈 마디/);
  const good = mk('C5:2');
  const r = songsOf([{ ...mk('C5:2'), id: { toString: null } }, good]);
  assert.deepEqual([r.songs.length, r.bad], [1, 1]);
});

test('아주 긴 곡도 자리 셈이 된다 — 칸 수만큼 펼쳐 넘기지 않는다', () => {
  const bar = '[ C5:0.0625 D5:0.0625 ] C5:0.125 D5:0.25 E5:0.5 R:1 R:2';
  const s = ok(mk(Array(200).fill(bar), Array(200).fill('R:4'), { beats: 4, play: [[1, 200], [1, 200], [1, 200]] }));
  const p = perform(s);
  assert.equal(p.bars.length, 600);
  const L = layoutSheet(s, p, '');
  assert.ok(Number.isFinite(L.units) && L.units > 10 && L.units < 60, `${L.units}`);
});
