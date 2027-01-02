// 📏 보기만 보고 찍어도 맞는 물음을 막는다 (v492) — 정답만 길거나, 오답이 지나친 말이라 저절로 빠지는 일
//  · 고친 글(FIXED)은 규칙을 지키고, 아직 안 고친 글은 지금보다 나빠지지 않게(새 글은 FIXED 규칙으로 쓴다)
//  · checkCard에는 넣지 않는다 — 길이 때문에 글이 아이 화면에서 통째로 사라지면 안 되니까
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const CARDS = JSON.parse(readFileSync(new URL('../coach/korean/reading.json', import.meta.url), 'utf8')).cards;
/** v492(33편)·v493(65편)에서 보기를 고친 글 */
const FIXED = [135, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255, 256].map((n) => `K${n}`);
const len = (t) => [...String(t).replace(/\s/g, '')].length;
const okAt = (q) => q.opts.findIndex((o) => o.ok);
/** 정답이 혼자 가장 긴가(1) · 혼자 가장 짧은가(-1) */
const stand = (q) => {
  const L = q.opts.map((o) => len(o.t));
  const k = okAt(q);
  const rest = L.filter((_, i) => i !== k);
  return L[k] > Math.max(...rest) ? 1 : L[k] < Math.min(...rest) ? -1 : 0;
};
/** 글을 안 읽고 가장 긴 보기만 고르면 맞을 몫(같은 길이가 여럿이면 나눠서) */
const pickLong = (qs) => qs.reduce((n, q) => {
  const L = q.opts.map((o) => len(o.t));
  const m = Math.max(...L);
  return n + (L[okAt(q)] === m ? 1 / L.filter((x) => x === m).length : 0);
}, 0) / qs.length;
const EXTREME = /(^|\s)(모두(가|를|의|에게|는|도|와|들)?|전혀|절대(로)?|언제나|항상|아예|하나도|아무도|무조건)(?=\s|[,.!?」』”’)]|$)/;
const fixed = CARDS.filter((c) => FIXED.includes(c.id));
const rest = CARDS.filter((c) => !FIXED.includes(c.id));

test('📏 셈이 맞다 — 가장 긴 보기·가장 짧은 보기·같은 길이', () => {
  const q = (...t) => ({ opts: t.map((x, i) => ({ t: x, ...(i === 0 ? { ok: true } : {}) })) });
  assert.equal(stand(q('가나다라마', '가나', '가나다', '가')), 1);
  assert.equal(stand(q('가', '가나', '가나다', '가나')), -1);
  assert.equal(stand(q('가나다', '가나다', '가', '가나')), 0);
  assert.equal(stand(q('가 나 다', '가나다', '가', '가나')), 0, '띄어쓰기는 세지 않는다');
  assert.equal(pickLong([q('가나다', '가나다', '가', '나')]), 0.5);
  assert.equal(pickLong([q('가나다', '가', '가', '나'), q('가', '가나다', '가', '나')]), 0.5);
});

test('📏 지나친 말 찾기 — 조사가 붙어도(모두가·모두를) 잡고, 비슷한 글자(모두부·절대적)는 안 잡음 (Codex 376차)', () => {
  for (const t of ['모두가 좋아한다', '모두를 도와준다', '친구들 모두', '절대로 안 된다', '「모두」가 아니라 모두, 함께', '전혀 모른다', '하나도 없다']) assert.ok(EXTREME.test(t), t);
  for (const t of ['모두부를 샀다', '절대적인 힘', '하나도라지', '다 같이 했다', '둘 다 바뀌었다']) assert.ok(!EXTREME.test(t), t);
});

test('📏 고친 글 (v492): 가장 긴 보기만 골라서는 못 맞힘 · 정답이 혼자 튀는 물음은 글마다 하나까지 · 오답에만 지나친 말 없음', () => {
  assert.equal(fixed.length, FIXED.length, '고친 글이 원고에 모두 있다');
  const qs = fixed.flatMap((c) => c.qs);
  assert.ok(pickLong(qs) <= 0.33, `가장 긴 보기만 고르면 ${(pickLong(qs) * 100).toFixed(0)}%`);
  assert.ok(pickLong(qs) >= 0.12, `가장 긴 보기가 답인 때가 너무 드물면 그것도 단서 ${(pickLong(qs) * 100).toFixed(0)}%`);
  for (const c of fixed) {
    const s = c.qs.map(stand);
    assert.ok(s.filter((x) => x === 1).length <= 1, `${c.id} 정답이 혼자 가장 긴 물음`);
    assert.ok(s.filter((x) => x === -1).length <= 1, `${c.id} 정답이 혼자 가장 짧은 물음`);
    for (const q of c.qs) {
      const right = q.opts[okAt(q)].t;
      if (!EXTREME.test(right)) for (const o of q.opts) assert.ok(!EXTREME.test(o.t), `${q.id} 오답의 지나친 말: ${o.t}`);
      const L = q.opts.map((o) => len(o.t));
      const other = Math.max(...L.filter((_, i) => i !== okAt(q)));
      assert.ok(L[okAt(q)] <= other + 3, `${q.id} 정답이 가장 긴 오답보다 세 자 넘게 김 ${L}`);
    }
  }
});

test('📏 아직 안 고친 글: 지금보다 나빠지지 않는다 · 새 글은 고친 글 규칙으로(FIXED에 넣기)', () => {
  const qs = rest.flatMap((c) => c.qs);
  assert.ok(pickLong(qs) <= 0.6, `가장 긴 보기만 고르면 ${(pickLong(qs) * 100).toFixed(1)}%`);
  assert.ok(rest.every((c) => +c.id.slice(1) <= 256), 'v492 뒤에 쓴 글은 FIXED에 넣어 규칙을 지킨다');
});
