// 🖼️ v473 그림 받기 — 같은 포켓몬 그림을 동시에 두 번 불러도 한 번만 받는다 (Codex 329 P3)
//  수학 문제 속 그림·파트너 손맛이 한 문항에서 같은 그림을 함께 부를 수 있다 — 두 번 받아 주소를 하나 버리던 것
import { fakeIdb } from './fakeidb.js'; // ★ db.js·pokemon.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ensureArt, artUrl } from '../js/pokemon.js';

void fakeIdb;

test('🖼️ ensureArt — 받는 중이면 같은 약속을 기다린다 · 실패하면 다음 부름이 다시 시도 · 받은 뒤엔 저장된 주소', async () => {
  const realFetch = globalThis.fetch;
  const realWarn = console.warn;
  let calls = 0;
  console.warn = () => {}; // 일부러 실패시키는 받기의 알림은 숨긴다
  try {
    globalThis.fetch = async () => { calls += 1; await new Promise((r) => setTimeout(r, 30)); return { ok: false, status: 404 }; };
    const [a, b, c] = await Promise.all([ensureArt(990001), ensureArt(990001), ensureArt('990001')]);
    assert.deepEqual([a, b, c], [null, null, null]);
    assert.equal(calls, 1, '동시에 세 번 불러도 한 번만 받는다');
    assert.equal(await ensureArt(990001), null);
    assert.equal(calls, 2, '실패한 뒤 다음 부름은 다시 받아 본다(받는 중 표시가 남지 않음)');
    assert.equal(await ensureArt(0), null, '0번은 받지 않는다');
    assert.equal(calls, 2);
    assert.equal(artUrl(990001), null);
  } finally {
    globalThis.fetch = realFetch;
    console.warn = realWarn;
  }
});
