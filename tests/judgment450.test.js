// ✨ v450 아르세우스 전용 기술 「심판의뭉치」 (2026-12-08 진우 요청 — 🐸 기술 그림에 아르세우스가 나오는 김에)
//  강한 기술 이름만 바뀐다(데미지 표 그대로) · 확실한 기술은 노말 그대로 · ⚔️ 배틀·🚀 파트너·🎈 게임기·🗺️ 대여행이 같은 이름을 쓴다.
// node --test tests/judgment450.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { movesOf, MOVES, SIGNATURE, typeOf } from '../js/battle.js';
import { APP_VERSION } from '../js/version.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('✨ 아르세우스(493)의 강한 기술은 심판의뭉치(PokeAPI judgment 449 · 노말) · 확실한 기술은 노말 그대로', () => {
  assert.deepEqual(SIGNATURE[493], { strong: '심판의뭉치', emoji: '✨' });
  assert.equal(typeOf(493), 'normal');
  const m = movesOf(493);
  assert.deepEqual([m[0].key, m[0].name, m[0].emoji, m[1].key, m[1].name, m[1].emoji],
    ['strong', '심판의뭉치', '✨', 'safe', MOVES.normal.safe, MOVES.normal.emoji]);
  assert.ok(src('js/battle.js').includes('judgment 449'), 'PokeAPI로 확인한 이름');
});

test('✨ 다른 노말 포켓몬은 그대로 몸통박치기 · 전에 있던 전용 기술 셋도 그대로', () => {
  for (const id of [52, 133, 143]) assert.equal(movesOf(id)[0].name, MOVES.normal.strong, String(id));
  assert.equal(movesOf(888)[0].name, '거수참');
  assert.equal(movesOf(889)[0].name, '거수탄');
  assert.equal(movesOf(658)[0].name, '물수리검');
});

test('✨ 앱 판 v450부터 — sw.js와 같은 판 (판 글자는 그 판 시험이 못 박는다 — v451 house451)', () => {
  assert.ok(Number(APP_VERSION.slice(1)) >= 450, APP_VERSION);
  assert.match(src('sw.js'), new RegExp(`const CACHE_VERSION = '${APP_VERSION}';`));
});
