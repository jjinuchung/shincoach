// v466 (2026-12-20 아버님 「듣고 답하기 30문제 더」 → 「카드 30장」) — node --test tests/kordrip466.test.js   (kordrip411.test.js 본뜸)
//  📦 🎧 듣기 묶음 셋 bl466a·bl466b·bl466c(열씩)는 b411b가 다 열린 다음 날부터 차례로 하루 두 편
//  · 한꺼번에 받아도 하루 두 편 · 앞 묶음이 다 열린 지 오래면 처음 받은 날부터 · 읽은(들은) 글은 잠그지 않는다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DRIP, NEWS_ORDER, startsOf, lockedIds, visibleCards, opensTomorrow, freshIds as freshIdsAll, withFirst, mergeDrip } from '../js/kordrip.js';
const freshIds = (...a) => freshIdsAll(...a).filter((id) => !NEWS_ORDER.includes(id)); // 📰 신문 묶음은 따로 하루 두 편(news428)

const ord = (k) => DRIP.bundles.find((b) => b.key === k).order;
const A = ord('bl466a');
const B = ord('bl466b');
const C = ord('bl466c');
const ALL = ['K1', 'K118', ...DRIP.bundles.flatMap((b) => b.order)].map((id) => ({ id }));
const seen = (list) => (state, today, read) => visibleCards(ALL, state, today, read).map((c) => c.id).filter((id) => list.includes(id));
const day = (m, d, y = 2026) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
// 태블릿이 v466을 12/21에 받는다고 치면 — b411b는 12/10~12/15에 다 열렸다(11/20에 v411을 받은 그대로)
const S = { b320: day(10, 23), b322: day(10, 24), b347: day(10, 26), b372: day(10, 31), b380: day(11, 2), b382: day(11, 3), b389: day(11, 10), b411a: day(11, 20), b411b: day(11, 20), bl466a: day(12, 21), bl466b: day(12, 21), bl466c: day(12, 21) };

test('📦 듣기 묶음 셋 — 열씩 K227~K236 · K237~K246 · K247~K256 · b411b → bl466a → bl466b → bl466c · 겹치는 글 없음 · 열쇠는 바꾸지 않는다', () => {
  assert.deepEqual(DRIP.bundles.map((b) => b.key), ['b320', 'b322', 'b347', 'b372', 'b380', 'b382', 'b389', 'b411a', 'b411b', 'bl466a', 'bl466b', 'bl466c', 'bnews']);
  assert.deepEqual([A, B, C], [0, 1, 2].map((k) => Array.from({ length: 10 }, (_, i) => `K${227 + k * 10 + i}`)));
  const ids = DRIP.bundles.flatMap((b) => b.order);
  assert.equal(new Set(ids).size, ids.length);
});

test('🔗 받은 날부터 — b411b는 오래전에 다 열림 → bl466a는 12/21부터 · 12/25 모두 → bl466b는 12/26부터 · bl466c는 12/31부터 · 1/4에 모두 · 날마다 두 편', () => {
  const st = startsOf(S, day(12, 21));
  assert.deepEqual([st.bl466a, st.bl466b, st.bl466c], [day(12, 21), day(12, 26), day(12, 31)]);
  assert.deepEqual(seen(A)(S, day(12, 20)), [], '받기 전날 — 아직');
  assert.deepEqual(seen(A)(S, day(12, 21)), ['K227', 'K228'], '12/21 — 도서관에 같이 갈래? · 스케이트장 안내 방송');
  assert.deepEqual(seen(A)(S, day(12, 25)), A);
  assert.deepEqual(seen(B)(S, day(12, 25)), []);
  assert.deepEqual(seen(B)(S, day(12, 26)), ['K237', 'K238']);
  assert.deepEqual(seen(C)(S, day(12, 31)), ['K247', 'K248']);
  assert.deepEqual(seen(C)(S, day(1, 4, 2027)), C, '해가 바뀌어도 이어서');
  const all = (d) => [A, B, C].reduce((n, l) => n + seen(l)(S, d).length, 0);
  let prev = 0;
  for (let t = Date.UTC(2026, 11, 21); t <= Date.UTC(2027, 0, 4); t += 86400000) {
    const d = new Date(t).toISOString().slice(0, 10);
    assert.equal(all(d) - prev, 2, `${d} — 하루 두 편`);
    prev = all(d);
  }
  assert.deepEqual(freshIds(S, day(12, 21)), ['K227', 'K228']);
  assert.deepEqual(freshIds(S, day(1, 5, 2027)), [], '다 열린 다음 날은 새 글 없음');
  assert.equal(opensTomorrow(ALL, S, day(1, 3, 2027)), true);
  assert.equal(opensTomorrow(ALL, S, day(1, 4, 2027)), false, '1/4 모두 열림');
});

test('📅 b411b가 아직 열리는 중에 받으면 b411b 다음 날부터 · 시작 날이 없으면 오늘 시작으로 · 날이 깨지면 열지 않음 · 시계를 뒤로', () => {
  const early = { ...S, b411b: day(12, 10), bl466a: day(12, 12), bl466b: day(12, 12), bl466c: day(12, 12) };
  assert.equal(startsOf(early, day(12, 12)).bl466a, day(12, 16), 'b411b(12/10~12/15) 다음 날');
  assert.deepEqual(seen(A)(early, day(12, 15)), [], '그 전에는 한 편도');
  assert.deepEqual(seen(A)(early, day(12, 16)), ['K227', 'K228']);
  assert.deepEqual(seen(A)({}, 'nope'), [], '날이 깨지면 열지 않음');
  assert.deepEqual(seen(A)(S, day(10, 1)), [], '시계를 뒤로 돌리면');
});

test('⏪ 들은 글은 늘 보임 · 🚩 처음 받은 날 적기 · 🔀 두 기기 병합은 이른 날', () => {
  assert.deepEqual(seen(C)(S, day(12, 21), ['K256']), ['K256'], '이미 들은 글(두 기기·백업)은 보인다');
  assert.ok(lockedIds(S, day(12, 21)).has('K256'));
  assert.ok(!lockedIds(S, day(12, 21), new Set(['K256'])).has('K256'));
  const before = { b320: day(10, 23), b322: day(10, 24), b347: day(10, 26), b372: day(10, 31), b380: day(11, 2), b382: day(11, 3), b389: day(11, 10), b411a: day(11, 20), b411b: day(11, 20), bnews: day(11, 20) };
  assert.deepEqual(withFirst(before, day(12, 21)), { ...before, bl466a: day(12, 21), bl466b: day(12, 21), bl466c: day(12, 21) }, '새 묶음 셋은 처음 받은 날을 적는다');
  assert.deepEqual(mergeDrip({ bl466a: day(12, 22), bl466c: day(12, 21) }, { bl466a: day(12, 21), bl466b: day(12, 23) }), { bl466a: day(12, 21), bl466b: day(12, 23), bl466c: day(12, 21) });
});
