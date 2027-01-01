// 🍜 라면이 많아짐 (v491) — 목록 끝 150 · 마트·요리책 묶음 — node --test tests/ramenmore491.test.js
// ⛔ 라면 상표 이름은 공개 저장소에 두지 않는다 — 여기 이름은 지어낸 것
import { fakeIdb } from './fakeidb.js'; // ★ db.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RAMEN_BOWLS, RAMEN_GROUPS, RAMEN_MAX, ramenGroups, ramenList, ramenRows } from '../js/ramenlist.js';
import { forgetRamen, loadRamen, syncRamen, bagUrl, GET_LANES, SYNC_MS } from '../js/ramen.js';

void fakeIdb;
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const rows = (n) => Array.from({ length: n }, (_, i) => ({ id: `r${i}`, ko: `가나 ${i}`, fl: 'salty', bowl: RAMEN_BOWLS[i % RAMEN_BOWLS.length], file: `cook/ramen/r${i}.webp`, v: 1 }));

test('🍜 목록 — 백 가지가 넘어도 다 읽고 숨은 짝도 그대로', () => {
  const r = ramenRows([...rows(120), { pair: 'p', a: 'r0', b: 'r119', ko: '짝', fl: 'salty', bowl: 'red' }]);
  assert.deepEqual([r.ramen.length, r.pairs.length, r.bad], [120, 1, 0]);
  assert.equal(RAMEN_MAX, 150);
});

test('🍜 묶음 — 그릇 꼴마다 꼭 한 묶음 · 하나도 안 빠지고 안 겹침 · 묶음 안은 목록 차례 · 빈 묶음은 없음', () => {
  const all = RAMEN_GROUPS.flatMap((g) => g.bowls);
  assert.deepEqual([...all].sort(), [...RAMEN_BOWLS].sort());
  const list = ramenRows(rows(70)).ramen;
  const gs = ramenGroups(list);
  assert.equal(gs.length, RAMEN_GROUPS.length);
  assert.deepEqual(gs.flatMap((g) => g.list.map((r) => r.key)).sort(), list.map((r) => r.key).sort());
  for (const g of gs) assert.deepEqual(g.list, list.filter((r) => g.list.includes(r)), g.ko);
  assert.deepEqual(ramenGroups(list.filter((r) => r.bowl === 'udon')).map((g) => g.ko), ['🥣 하얀 국물·우동']);
  assert.deepEqual(ramenGroups([]), []);
});

const webp = () => new Blob([new Uint8Array([82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80, 1])], { type: 'image/webp' });
test('📥 봉지 예순여섯 장 — 네 장씩 함께 · 하나씩 꼭 한 번 · 도중에 꺼졌다 켜면 남은 것을 바로 이어 받음 · 다 받으면 10분', async () => {
  const T0 = 1000000000000;
  const list = rows(66);
  const quiet = console.warn;
  console.warn = () => {};
  const go = async (now, ok = () => true) => {
    const c = { read: 0, raw: [], live: 0, top: 0 };
    c.n = await syncRamen(false, {
      now: () => now, readList: async () => { c.read += 1; return list; }, noteCheck: async () => {},
      getRaw: async (f) => { c.raw.push(f); c.live += 1; c.top = Math.max(c.top, c.live); await new Promise((r) => setImmediate(r)); c.live -= 1; return ok(c.raw.length) ? webp() : null; },
    });
    return c;
  };
  const a = await go(T0, (n) => n <= 20); // 스무 장 뒤에 끊김
  assert.deepEqual([a.n, a.read, a.top, new Set(a.raw).size, a.raw.length], [20, 1, 4, 66, 66], '네 장씩');
  assert.equal(GET_LANES, 4);
  forgetRamen(); // 「지금 바꾸기」로 다시 켬
  assert.equal(await loadRamen(), 20);
  assert.equal(ramenList().length, 66);
  const b = await go(T0 + 15000);
  assert.deepEqual([b.n, b.raw.length, new Set(b.raw).size], [46, 46, 46], '10분을 기다리지 않고 남은 것만');
  assert.ok(ramenList().every((r) => bagUrl(r.key)), '모두 그림으로');
  assert.deepEqual([(await go(T0 + 20000)).read, (await go(T0 + 15000 + SYNC_MS)).read], [0, 1], '다 받았으면 10분에 한 번');
  const url = bagUrl('r0');
  const again = await go(T0 + 15000 + 2 * SYNC_MS);
  assert.deepEqual([again.read, again.raw.length, bagUrl('r0') === url], [1, 0, true], '받아 둔 봉지는 그대로(주소도 새로 안 만듦)');
  forgetRamen(); // 그림 저장소를 미처 못 읽은 채로 받기가 먼저 돌아도
  const late = await go(T0 + 15000 + 3 * SYNC_MS);
  assert.deepEqual([late.raw.length, late.n, !!bagUrl('r65')], [0, 0, true], '저장된 봉지는 다시 안 받음');
  // 목록을 못 읽었으면(와이파이가 잠깐 끊김) 봉지가 다 있어도 다음에 바로 다시
  assert.equal(await syncRamen(false, { now: () => T0 + 15000 + 5 * SYNC_MS, readList: async () => { throw new Error('끊김'); }, noteCheck: async () => {} }), 0);
  assert.equal(ramenList().length, 66, '받아 둔 것은 그대로');
  assert.equal((await go(T0 + 20000 + 5 * SYNC_MS)).read, 1);
  console.warn = quiet;
});

test('🔌 잇기 — 마트와 요리책이 같은 묶음을 씀', () => {
  const h = read('js/houseview.js');
  assert.ok(h.includes('for (const g of ramenGroups(rl)) {') && h.includes('for (const r of g.list) rgrid.appendChild(ramenItem(pf, r));'));
  const css = read('css/style.css');
  assert.match(css, /\.ck-fi\.is-ramen \.ck-fn \{[^}]*-webkit-line-clamp: 2;[^}]*white-space: normal;/, '재료 칸 이름은 두 줄까지 — 앞이 같은 라면이 안 헷갈리게');
  assert.match(css, /\.house-card:has\(\.house-mart\) #house-msg:not\(:empty\) \{ position: sticky; top: 0;/, '아래 묶음을 눌러도 안내가 보임');
  const c = read('js/cookview.js');
  assert.match(c, /const y = \(\$q\('\.ck-bkb'\) \|\| \{\}\)\.scrollTop \|\| 0;\n      drawBook\(\);\n      if \(keep\) refocus\(keep\);\n      if \(\$q\('\.ck-bkb'\)\) \$q\('\.ck-bkb'\)\.scrollTop = y;/, '봉지를 다 받아도 요리책이 맨 위로 안 튐');
  assert.ok(c.indexOf('<p class="ck-sl">🧅 라면·떡볶이 재료</p>') < c.indexOf('<p class="ck-sl">🍜 라면</p>'), '라면이 많아져도 재료가 아래로 안 밀림');
  assert.ok(c.includes('const groups = ramenGroups(rl).map(') && c.includes("${g.list.map(cell).join('')}") && c.includes("${groups.join('')}"));
});
