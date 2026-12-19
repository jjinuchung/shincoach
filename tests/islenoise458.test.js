// 🏝️ 섬 소리 잡음 고침 (v458 · 2026-12-18 아버님 「바람소리도 아니고 빗소리도 아니고 잡음 같은 게 계속 들려 거슬려」) — node --test tests/islenoise458.test.js
// ① 잡음을 만드는 식이 0.22초마다 되풀이되던 것 → 되풀이 없는 고른 잡음 ② 늘 깔리던 바람·파도·비 잡음은 뺌(새·물방울만 가끔)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { noiseData, AMB, AMB_LEVEL } from '../js/islesong.js';
import * as song from '../js/islesong.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('🔈 잡음 값 — 3초(48kHz) 안에서 되풀이되지 않고 고르게 -1~1 · 같은 씨앗이면 늘 같음', () => {
  const n = 48000 * 3;
  const d = noiseData(n);
  assert.equal(d.length, n);
  assert.ok(d.every((v) => v >= -1 && v < 1));
  // v457 식은 서로 다른 값이 1만 남짓뿐이었다(0.22초마다 되풀이) — 이제는 거의 모두 다르다
  assert.ok(new Set(d).size > n * 0.99, `서로 다른 값 ${new Set(d).size}`);
  // 0.22초(10466칸) 뒤에 같은 자리가 되풀이되지 않는다
  let same = 0;
  for (let i = 0; i + 10466 < n; i++) if (d[i] === d[i + 10466]) same++;
  assert.ok(same < 50, `되풀이 ${same}`);
  // 고르게 — 평균은 0 가까이 · 양수·음수가 반쯤씩 · 위·아래 반쪽 구간이 다 쓰인다
  const mean = d.reduce((a, v) => a + v, 0) / n;
  assert.ok(Math.abs(mean) < 0.01, `평균 ${mean}`);
  const pos = d.filter((v) => v > 0).length / n;
  assert.ok(pos > 0.48 && pos < 0.52, `양수 ${pos}`);
  for (const [lo, hi] of [[-1, -0.5], [-0.5, 0], [0, 0.5], [0.5, 1]]) {
    const k = d.filter((v) => v >= lo && v < hi).length / n;
    assert.ok(k > 0.23 && k < 0.27, `${lo}~${hi}: ${k}`);
  }
  assert.deepEqual(Array.from(noiseData(20)), Array.from(noiseData(20)));
  assert.notDeepEqual(Array.from(noiseData(20, 1)), Array.from(noiseData(20, 2)));
  assert.equal(noiseData(5, 0).every((v) => Number.isFinite(v)), true, '씨앗 0도 멈추지 않음');
  // 상태가 0xffffffff가 되는 씨앗 — 옛 나눗셈은 Float32에서 1로 올림됐다 (Codex 296 P3)
  assert.ok(noiseData(1, 1584200935)[0] < 1, '끝값 1은 안 나온다');
});

test('🌿 늘 깔리는 바람·파도·비 잡음은 없다 — 새·물방울만 가끔 · 판 만들기 함수도 없다', () => {
  for (const sc of Object.keys(AMB)) assert.deepEqual(Object.keys(AMB[sc]).sort(), ['birds', 'drips'], sc);
  assert.deepEqual(Object.keys(AMB_LEVEL).sort(), ['bird', 'drip']);
  assert.equal('makeAmbience' in song, false);
  const src = read('js/islesong.js') + read('js/islebgm.js');
  assert.equal(/\.loop\s*=\s*true/.test(src), false, '늘 도는 소리 없음');
  assert.equal(/x = \(x \* 1103515245/.test(read('js/islesong.js')), false, '되풀이되던 옛 식은 없다');
  // 셰이커(날기 뒷박)만 잡음을 쓴다 — 0.07초씩
  assert.match(read('js/islesong.js'), /s\.stop\(at \+ 0\.07\)/);
});
