// 📍 v474 영상 이어 보기 — 열 때 저장 자리(lastCue)가 끝낸 문장보다 두 문장 넘게 뒤처졌으면 하던 곳에서 연다 ·
//  끝낸 문장은 듣기 먼저여도 목록에 영어 · 한글 없는 가린 줄은 「👂 들으면 보여요」 · 📤 영어 줄 「📍 하던 곳으로 옮겨 엶」
//  (2026-12-21 아버님 「추천대로」 — 한글 자막이 없는 영상에서 다시 열면 처음부터 · 가린 줄이 빈칸이라 하던 곳을 못 찾았다)
//  목록 그리기(revealed·hold)는 tests/player.logic.test.js · 여기는 자리 셈·열 때 배선·기록·📤·셸
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RESUME_GAP, frontierOf, resumeStart } from '../js/resumespot.js';
import { emptyDaily, mergeDailyDelta } from '../js/db.js';
import { englishFiles } from '../js/upload.js';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const doneSet = (...ranges) => {
  const s = new Set();
  for (const [a, b] of ranges) for (let i = a; i <= b; i++) s.add(i);
  return (i) => s.has(i);
};

test('📍 frontierOf — 앞에서부터 끝낸 문장을 이어 본 마지막 다음 · 없으면 0 · 다 끝냈으면 n', () => {
  assert.equal(frontierOf(10, () => false), 0);
  assert.equal(frontierOf(10, doneSet([0, 4])), 5);
  assert.equal(frontierOf(10, doneSet([0, 9])), 10, '다 끝냄');
  assert.equal(frontierOf(0, () => true), 0);
  assert.equal(frontierOf(-3, () => true), 0);
  assert.equal(frontierOf(2.5, () => true), 0, '정수가 아닌 문장 수');
  // 사이에 끝내지 않은 줄이 조금 있어도(넘긴 줄) 이어 본다
  assert.equal(frontierOf(100, doneSet([0, 9], [13, 30])), 31);
});

test('📍 frontierOf — 끝내지 않은 줄이 RESUME_GAP개 넘게 이어지면 그 뒤의 끝낸 문장은 치지 않는다 (멀리 건너뛰어 한 문장)', () => {
  assert.equal(RESUME_GAP, 20);
  const n = 200;
  assert.equal(frontierOf(n, doneSet([0, 9], [30, 30])), 31, '빈 줄 20개 — 이어 본다');
  assert.equal(frontierOf(n, doneSet([0, 9], [31, 31])), 10, '빈 줄 21개 — 거기서 멈춘다');
  assert.equal(frontierOf(n, doneSet([0, 49], [150, 150])), 50, '멀리 떨어진 한 문장');
  assert.equal(frontierOf(n, doneSet([0, 9], [31, 31]), 30), 32, 'gap을 넓히면 이어 본다');
  assert.equal(frontierOf(n, doneSet([0, 9], [20, 20], [36, 36])), 37, '빈 줄 수는 끝낸 문장을 만나면 처음부터 (10 + 15를 더하지 않는다)');
});

test('📍 resumeStart — 저장 자리가 두 문장 넘게 뒤처졌을 때만 하던 곳 · 한 문장 차이·앞선 자리·다 끝낸 영상은 저장 자리', () => {
  const d = doneSet([0, 59]); // 하던 곳 = 60
  assert.deepEqual(resumeStart(100, 0, d), { idx: 60, moved: true }, '처음으로 밀린 자리');
  assert.deepEqual(resumeStart(100, 58, d), { idx: 60, moved: true }, '두 문장 차이');
  assert.deepEqual(resumeStart(100, 59, d), { idx: 59, moved: false }, '한 문장 차이 — 끝낸 문장에서 따라 말하기 중 닫음');
  assert.deepEqual(resumeStart(100, 60, d), { idx: 60, moved: false });
  assert.deepEqual(resumeStart(100, 80, d), { idx: 80, moved: false }, '하던 곳보다 앞선 자리(⏭로 넘겨 간 곳)');
  assert.deepEqual(resumeStart(100, 0, () => false), { idx: 0, moved: false }, '처음 보는 영상');
  assert.deepEqual(resumeStart(100, 3, doneSet([0, 99])), { idx: 3, moved: false }, '다 끝낸 영상 — 다시 보는 중일 수 있다');
  assert.deepEqual(resumeStart(100, 0, doneSet([0, 9], [40, 40])), { idx: 10, moved: true }, '멀리 건너뛴 한 문장은 치지 않는다');
  // 건너뛴 빈 곳(10~19)을 일부러 공부하러 돌아간 자리 — 아직 안 끝낸 문장이면 그대로 (Codex 332 P2)
  const gapStudy = doneSet([0, 9], [20, 39]);
  assert.deepEqual(resumeStart(100, 10, gapStudy), { idx: 10, moved: false }, '안 끝낸 저장 자리는 그대로');
  assert.deepEqual(resumeStart(100, 5, gapStudy), { idx: 40, moved: true }, '끝낸 문장에 밀려난 자리는 옮긴다');
});

test('📍 resumeStart — 저장 자리 꼴 고치기(없음·음수·넘침·글자) · 문장이 없으면 0', () => {
  const d = () => false;
  assert.deepEqual(resumeStart(10, undefined, d), { idx: 0, moved: false });
  assert.deepEqual(resumeStart(10, -5, d), { idx: 0, moved: false });
  assert.deepEqual(resumeStart(10, 99, d), { idx: 9, moved: false });
  assert.deepEqual(resumeStart(10, '7', d), { idx: 0, moved: false });
  assert.deepEqual(resumeStart(10, 2.5, d), { idx: 0, moved: false });
  assert.deepEqual(resumeStart(0, 5, () => true), { idx: 0, moved: false });
  assert.deepEqual(resumeStart(undefined, 5, () => true), { idx: 0, moved: false });
});

/** player.js 메타데이터 뒤 시작 자리 부분을 떼어 돌린다 — 저장 자리·끝낸 문장·opts에 따라 goTo·📤 셈·안내 */
function runStart({ lastCue = 0, done = () => false, opts = {}, parentMode = false, n = 100 } = {}) {
  const src = read('js/player.js');
  const from = src.indexOf('    const spot = resumeStart(');
  const to = src.indexOf('    goTo(startIdx, { play: false });', from);
  assert.ok(from > 0 && to > from, '시작 자리 부분');
  const body = src.slice(from, to) + '    goTo(startIdx, { play: false });\n';
  const log = { goTo: [], moves: 0, msg: [] };
  const state = { parentMode, cues: Array.from({ length: n }, (_, i) => ({ start: i * 2, end: i * 2 + 1 })) };
  const fn = new Function('state', 'item', 'opts', 'resumeStart', 'isDoneCue', 'track', 'showPlayerMessage', 'goTo', body);
  fn(state, { lastCue }, opts, resumeStart, done, { markResumeMove: () => { log.moves++; } }, (m, ms) => log.msg.push([m, ms]), (i, o) => log.goTo.push([i, o]));
  return log;
}

test('📍 열 때 배선 — 뒤처졌으면 하던 곳으로 goTo · 📤 셈 · 「📍 하던 곳부터 이어요」 · 아니면 저장 자리 그대로', () => {
  const d = doneSet([0, 39]);
  assert.deepEqual(runStart({ lastCue: 0, done: d }), { goTo: [[40, { play: false }]], moves: 1, msg: [['📍 하던 곳부터 이어요', 4000]] });
  assert.deepEqual(runStart({ lastCue: 39, done: d }), { goTo: [[39, { play: false }]], moves: 0, msg: [] });
  assert.deepEqual(runStart({ lastCue: 12, done: () => false }), { goTo: [[12, { play: false }]], moves: 0, msg: [] });
});

test('📍 열 때 배선 — 📊에서 문장을 눌러 온 것(startTime)은 그 문장 · 📝 시험으로 들어오면 셈만(안내는 시험 창 뒤라 안 띄움) · 그냥 보기는 저장 자리', () => {
  const d = doneSet([0, 39]);
  assert.deepEqual(runStart({ lastCue: 0, done: d, opts: { startTime: 20.2 } }), { goTo: [[10, { play: false }]], moves: 0, msg: [] }, '그 시각에 가장 가까운 문장');
  assert.deepEqual(runStart({ lastCue: 0, done: d, opts: { test: true } }), { goTo: [[40, { play: false }]], moves: 1, msg: [] });
  assert.deepEqual(runStart({ lastCue: 5, done: d, parentMode: true }), { goTo: [[5, { play: false }]], moves: 0, msg: [] }, '그냥 보기는 아이 기록을 보지 않는다');
});

test('📍 배선(소스) — import 줄(끝에 주석 없음) · 시작 자리 부분 다음에 📝 시험 줄이 바로 · 목록 revealed·hold · CSS', () => {
  const src = read('js/player.js');
  assert.ok(src.includes("\nimport { resumeStart } from './resumespot.js';\n"), 'import 줄 끝에 주석 없음 (시험 틀이 import를 지운다)');
  assert.ok(src.includes("    const spot = resumeStart(state.cues.length, item.lastCue, state.parentMode ? () => false : (i) => isDoneCue(i));\n    let startIdx = spot.idx;\n"));
  assert.ok(src.includes("    if (spot.moved && typeof opts.startTime !== 'number') {\n      track.markResumeMove();\n      if (!opts.test && !opts.film) showPlayerMessage('📍 하던 곳부터 이어요', 4000); // 열자마자 뜨는 창(선물·편지)에 가려 못 볼 수 있어 조금 길게\n    }\n    state.openSeek = state.cues[startIdx] ? { idx: startIdx, t: state.cues[startIdx].start, tries: 0 } : null; // 📍 열 때 옮긴 자리 — 영상이 닿았나 본다 (v474 · fixOpenSeek)\n    goTo(startIdx, { play: false });\n"));
  const sy = src.slice(src.indexOf('function syncToTime() {'), src.indexOf('function syncToTime() {') + 400);
  assert.ok(sy.startsWith('function syncToTime() {\n  if (state.wordPlayUntil) return false;'), '단어 다시 듣기 중에는 맞추기를 쉰다 (Codex 334)');
  assert.ok(sy.includes('\n  if (fixOpenSeek()) return true;'), '그다음 열 때 자리부터 본다');
  assert.ok(src.includes("  state.idx = -1;\n  state.openSeek = null;"), '영상을 열 때 앞 영상 것을 버린다');
  assert.ok(src.includes('    if (mergeChanged && state.open && state.item) { // 영상이 닫혀 있으면') && src.includes('      rebuildCues(); // 문장 합치기 설정이 바뀌면 큐 다시 구성\n    }\n'), '⚙ 문장 합치기는 rebuildCues로 (Codex 335 P3)');
  assert.ok(src.includes("video.addEventListener('seeked', () => { state.seeking = false; syncToTime(); });"), 'seeked도 syncToTime을 거친다');
  assert.ok(!src.includes('item.lastCue || 0'), '옛 시작 자리 셈은 없다');
  const rl = src.slice(src.indexOf('function renderScriptList() {'), src.indexOf('// ───────────────────── 💖 내 문장'));
  assert.ok(rl.includes("li.className = 'script-item' + (track.isMastered(cue) ? ' star' : '') + (isDoneCue(i) ? ' revealed' : '');"));
  assert.ok(rl.includes("hold.className = 'hold';") && rl.includes("hold.textContent = '👂 들으면 보여요';"));
  const css = read('css/style.css');
  assert.ok(css.includes('.script-item .hold { display: none; color: var(--muted); font-size: 0.9rem; }\n.script-list.listen-first .script-item:not(.revealed) .hold { display: block; }\n'));
  assert.ok(css.includes('.script-list.listen-first .script-item:not(.revealed) .en { display: none; }'), '가리는 규칙은 그대로');
});

test('📍 하루 기록 칸 — resumeMoves (빈 날 0 · 더하기) · track.markResumeMove', () => {
  const T = '2026-12-21';
  assert.equal(emptyDaily(T).resumeMoves, 0);
  const m = mergeDailyDelta(mergeDailyDelta(emptyDaily(T), T, { resumeMoves: 1 }), T, { resumeMoves: 1 });
  assert.equal(m.resumeMoves, 2);
  assert.match(read('js/track.js'), /export function markResumeMove\(\) \{\n  bump\('resumeMoves'\);\n\}/);
  assert.match(read('js/track.js'), /export function markSeekRetry\(\) \{\n  bump\('seekRetries'\);\n\}/);
  assert.equal(mergeDailyDelta(emptyDaily(T), T, { seekRetries: 2 }).seekRetries, 2);
});

test('📤 영어 요약 — 옮겨 연 날만 줄 끝에 「📍 하던 곳으로 옮겨 엶 N」 · 그것만 있는 날도 줄이 선다 · 머리에 뜻', () => {
  const days = [
    { date: '2026-12-21', doneKeys: ['a'], speakPass: 1, speakAttempts: 1, resumeMoves: 2 },
    { date: '2026-12-20', doneKeys: ['b'], speakPass: 0, speakAttempts: 0 },
    { date: '2026-12-19', doneKeys: [], resumeMoves: 1 },
  ];
  const [f] = englishFiles(days, [], '2026-12-21');
  assert.ok(f.text.includes('- 12-21: 한 문장 1 · 🔁 복습 문장 0 · 🎤 말하기 통과 1/1 · ⏭ 직접 넘김 0 · 3번 해 보고 넘어감 0 · 🎤 연속 보너스 0번 · 📍 하던 곳으로 옮겨 엶 2\n'));
  assert.ok(f.text.includes('- 12-20: 한 문장 1 · 🔁 복습 문장 0 · 🎤 말하기 통과 0/0 · ⏭ 직접 넘김 0 · 3번 해 보고 넘어감 0 · 🎤 연속 보너스 0번\n'), '없는 날은 옛 줄 그대로');
  assert.ok(f.text.includes('- 12-19: 한 문장 0 ·') && f.text.includes('· 📍 하던 곳으로 옮겨 엶 1\n'), '그것만 있는 날');
  assert.ok(f.text.split('\n')[0].endsWith(' · 📍 하던 곳으로 옮겨 엶(v474) = 영상을 열 때 저장된 이어 볼 자리가 끝낸 문장보다 두 문장 넘게 뒤처져 하던 곳에서 연 수 · 📍 열 때 자리 다시 맞춤(v474) = 열 때 옮긴 자리에 영상이 못 닿고 앞쪽에 남아 다시 옮긴 수(두 번 다 안 되면 멈추고 ▶를 다시 하게 함) — 있는 날만'));
  const g = englishFiles([{ date: '2026-12-21', doneKeys: ['a'], seekRetries: 2 }, { date: '2026-12-20', resumeMoves: 1, seekRetries: 1 }, { date: '2026-12-19', seekRetries: 1 }], [], '2026-12-21')[0];
  assert.ok(g.text.includes('- 12-19: 한 문장 0 ·') && g.text.includes('· 🎤 연속 보너스 0번 · 📍 열 때 자리 다시 맞춤 1\n'), '다시 맞춤만 있는 날도 줄이 선다');
  assert.ok(g.text.includes('· 🎤 연속 보너스 0번 · 📍 열 때 자리 다시 맞춤 2\n'), '다시 맞춤만 있는 날');
  assert.ok(g.text.includes('· 📍 하던 곳으로 옮겨 엶 1 · 📍 열 때 자리 다시 맞춤 1\n'), '둘 다 — 그것만 있는 날도 줄이 선다');
});

test('📍 셸·판 — resumespot.js가 오프라인 목록에 · 앱 판 = sw 판 (474 이상)', () => {
  const sw = read('sw.js');
  assert.ok(sw.includes("  './js/resumespot.js', // 📍 영상을 열 때 이어 볼 자리 (v474)\n"));
  const swv = Number((sw.match(/const CACHE_VERSION = 'v(\d+)';/) || [])[1]);
  const ver = Number((read('js/version.js').match(/APP_VERSION = 'v(\d+)'/) || [])[1]);
  assert.ok(swv >= 474 && ver === swv, `sw v${swv} · 앱 v${ver}`);
  assert.ok(!/import /.test(read('js/resumespot.js')), '순수 — 아무것도 import하지 않는다');
});
