// 🔁 v472 윗줄 복습 단추 — 복습 창이 저절로 뜨지 않고, 이 영상에 복습할 문장이 있을 때만 윗줄 단추 · 하루 한 번 퍼즐 뒤 말풍선
//  (2026-12-21 아버님 「이대로」 · 저절로 뜨는 창은 따라 말하던 흐름을 끊었다)
//  화면 흐름(단추 보임·누름·알림·저절로 안 열림)은 tests/player.logic.test.js · 여기는 기록·📤·배선
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { emptyDaily, mergeDailyDelta } from '../js/db.js';
import { englishFiles } from '../js/upload.js';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const T = '2026-12-21';

test('🔁 하루 기록 칸 셋 — 말풍선 알림·단추 누름·복습 시작 (빈 날 0 · 더하기)', () => {
  const d = emptyDaily(T);
  for (const k of ['reviewNudges', 'reviewTaps', 'reviewStarts']) assert.equal(d[k], 0, k);
  const m = mergeDailyDelta(mergeDailyDelta(d, T, { reviewTaps: 1 }), T, { reviewTaps: 1, reviewStarts: 1, reviewNudges: 1 });
  assert.deepEqual([m.reviewNudges, m.reviewTaps, m.reviewStarts], [1, 2, 1]);
});

test('🔁 track — 알림은 하루 한 번을 셀 수 있게 읽기도 · 셋 다 제 칸에', () => {
  const src = read('js/track.js');
  assert.match(src, /export function todayReviewNudges\(\) \{\n  return t\.daily \? \(t\.daily\.reviewNudges \|\| 0\) : 0;\n\}/);
  assert.match(src, /export function markReviewNudge\(\) \{\n  bump\('reviewNudges'\);\n\}/);
  assert.match(src, /export function markReviewTap\(\) \{\n  bump\('reviewTaps'\);\n\}/);
  assert.match(src, /export function markReviewStart\(\) \{\n  bump\('reviewStarts'\);\n\}/);
});

test('📤 영어 요약 — 셈이 있는 날만 줄 끝에 「🔁 단추 알림 · 단추 누름 · 복습 시작 · 끝까지」 · 없는 날은 옛 줄 그대로', () => {
  const days = [
    { date: '2026-12-21', doneKeys: ['a', 'b'], reviewSentences: 3, speakPass: 2, speakAttempts: 3, reviewNudges: 1, reviewTaps: 2, reviewStarts: 1, reviewRounds: 1 },
    { date: '2026-12-20', doneKeys: ['c'], speakPass: 1, speakAttempts: 1 },
    { date: '2026-12-19', reviewTaps: 1 }, // 단추만 누르고 닫은 날도 영어를 한 날
  ];
  const [f] = englishFiles(days, [], T);
  assert.ok(f.text.includes('- 12-21: 한 문장 2 · 🔁 복습 문장 3 · 🎤 말하기 통과 2/3 · ⏭ 직접 넘김 0 · 3번 해 보고 넘어감 0 · 🎤 연속 보너스 0번 · 🔁 단추 알림 1 · 단추 누름 2 · 복습 시작 1 · 끝까지 1\n'));
  assert.ok(f.text.includes('- 12-20: 한 문장 1 · 🔁 복습 문장 0 · 🎤 말하기 통과 1/1 · ⏭ 직접 넘김 0 · 3번 해 보고 넘어감 0 · 🎤 연속 보너스 0번\n'), '셈이 없는 날은 옛 줄 그대로');
  assert.ok(f.text.includes('- 12-19: 한 문장 0 · 🔁 복습 문장 0 ·') && f.text.includes('· 🔁 단추 알림 0 · 단추 누름 1 · 복습 시작 0 · 끝까지 0\n'), '단추만 누른 날');
  assert.ok(f.text.split('\n')[0].includes('🔁 윗줄 복습 단추(v472'), '머리말에 읽는 법');
  assert.ok(!/진우/.test(f.text), '아이 이름 없이');
});

test('🔁 영어 목록 — ⚙에서 복습을 끄면 「🔁 0문장」 단추를 안 그린다 (눌러도 할 게 없는 막다른 길)', () => {
  const src = read('js/library.js');
  const at = src.indexOf('  const now = Math.min(pick.due, reviewRoundSize());\n');
  assert.ok(at > 0);
  const next = src.slice(at, at + 260);
  assert.match(next, /\n  if \(now <= 0\) return;/);
  assert.ok(next.indexOf('if (now <= 0) return;') < next.indexOf("document.createElement('button')"), '단추를 만들기 전에');
});

test('🔁 배선 — 윗줄 단추·말풍선 자리 · 숨김 CSS · 움직임 줄이기 · 판 v472', () => {
  const html = read('index.html');
  const top = html.slice(html.indexOf('<section id="view-player"'), html.indexOf('<div class="player-body">'));
  assert.ok(/<button type="button" id="review-top" class="review-top"[^>]* hidden>🔁 복습<\/button>/.test(top), '영상 화면 윗줄 · 처음엔 숨김');
  assert.ok(/<span id="review-top-tip" class="review-top-tip" role="status" hidden><\/span>/.test(top), '말풍선(읽어 주기 status)');
  assert.ok(top.indexOf('id="review-top"') < top.indexOf('id="goal-chip"'), '🔥 목표 칩 앞');
  const css = read('css/style.css');
  assert.ok(css.includes('.review-top[hidden] { display: none; }'));
  assert.ok(css.includes('.review-top-tip[hidden] { display: none; }'));
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce) { .review-top.is-nudge, .review-top-tip { animation: none; } }'));
  assert.equal((html.match(/id="review-top"/g) || []).length, 1, '같은 id 하나');
  const sw = Number((read('sw.js').match(/CACHE_VERSION = 'v(\d+)'/) || [])[1]);
  const ver = Number((read('js/version.js').match(/APP_VERSION = 'v(\d+)'/) || [])[1]);
  assert.ok(sw >= 472 && ver === sw, `판 v472 이상 · sw와 같게 (${sw}/${ver})`);
});
