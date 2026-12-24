// ❄️🎄 계절 꾸미기 (v461 — 12-19 아버님 「겨울스럽게 … 크리스마스 분위기 … 계절에 따라서」 → 시안 「추천대로」: 홈만 · 12/1~25 · ⚙ 끄는 칸) — node --test tests/season461.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seasonOf, xmasOf, xmasDayOf, fallOf, seasonOn, mountSeason, unmountSeason, FALL_N, BULB_N, XMAS_HELLO, vietOn, VIET_WORDS, vietWordOf } from '../js/season.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const D = (m, d) => new Date(2026, m - 1, d, 10, 0, 0);

test('🗓️ 계절 — 3~5 봄 · 6~8 여름 · 9~11 가을 · 12~2 겨울', () => {
  const want = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
  for (let m = 1; m <= 12; m++) {
    assert.equal(seasonOf(D(m, 1)), want[m - 1], `${m}월 1일`);
    assert.equal(seasonOf(new Date(2026, m, 0, 23, 59)), want[m - 1], `${m}월 끝날`);
  }
});

test('🎄 크리스마스 꾸밈은 12/1~25 · 인사는 24·25일만', () => {
  assert.equal(xmasOf(D(11, 30)), false);
  assert.equal(xmasOf(D(12, 1)), true);
  assert.equal(xmasOf(D(12, 25)), true);
  assert.equal(xmasOf(D(12, 26)), false);
  assert.equal(xmasOf(D(1, 5)), false);
  assert.deepEqual([23, 24, 25, 26].map((d) => xmasDayOf(D(12, d))), [false, true, true, false]);
  assert.equal(xmasDayOf(D(11, 24)), false, '다른 달 24일은 아님');
});

test('❄️ 떨어지는 것 자리 — 20개 · 무작위 없이 늘 같음 · 화면 너비에 고르게', () => {
  const a = fallOf();
  assert.equal(a.length, FALL_N);
  assert.deepEqual(a, fallOf(), '부를 때마다 같은 자리');
  for (const p of a) {
    assert.ok(p.x >= 0 && p.x <= 100, `x ${p.x}`);
    assert.ok(p.s >= 0.6 && p.s <= 1.4, `크기 ${p.s}`);
    assert.ok(p.d >= 11 && p.d <= 20, `빠르기 ${p.d}`);
    assert.ok(p.dl <= 0 && p.dl >= -20, `늦춤 ${p.dl}`);
    assert.ok(Math.abs(p.dx) <= 60, `옆 ${p.dx}`);
    assert.ok(Number.isInteger(p.y) && p.y >= 5 && p.y <= 95, `멈춤 높이 ${p.y}`);
  }
  const xs = a.map((p) => p.x).sort((u, v) => u - v);
  const gaps = xs.slice(1).map((x, i) => x - xs[i]);
  assert.ok(Math.max(...gaps, xs[0], 100 - xs[xs.length - 1]) < 12, '한쪽에 몰리지 않는다');
  const ys = a.map((p) => p.y).sort((u, v) => u - v);
  assert.ok(Math.max(...ys.slice(1).map((y, i) => y - ys[i])) < 15 && ys[0] < 15 && ys[ys.length - 1] > 85, '멈춘 그림도 위아래 고르게 (움직임 줄이기)');
});

test('⚙ 켜짐 — 처음엔 켜짐 · 끄면 꺼짐 · 못 읽어도 켜짐', () => {
  const st = (v) => ({ getItem: () => v });
  assert.equal(seasonOn(st(null)), true);
  assert.equal(seasonOn(st('{"bgm":false}')), true);
  assert.equal(seasonOn(st('{"seasonOn":true}')), true);
  assert.equal(seasonOn(st('{"seasonOn":false}')), false);
  assert.equal(seasonOn(st('깨진')), true);
  assert.equal(seasonOn(null), true);
  assert.equal(seasonOn({ getItem() { throw new Error('막힘'); } }), true);
});

/** 작은 가짜 화면 — season.js가 쓰는 만큼만 (':scope > .x' · '.x' 찾기 · 끼우기 · 지우기) */
function fakeDoc() {
  const mk = (tag, cls = '') => {
    const e = { tagName: tag, children: [], parent: null, dataset: {}, attrs: {}, textContent: '', _html: '', _cls: cls,
      get className() { return this._cls; }, set className(v) { this._cls = String(v); },
      get classList() { const s = new Set(this._cls.split(/\s+/).filter(Boolean)); return { contains: (c) => s.has(c) }; },
      get innerHTML() { return this._html; }, set innerHTML(v) { this._html = String(v); },
      get nextSibling() { const c = this.parent ? this.parent.children : []; return c[c.indexOf(this) + 1] || null; },
      get firstElementChild() { return this.children[0] || null; },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      appendChild(c) { return this.insertBefore(c, null); },
      insertBefore(c, ref) {
        if (c.parent) c.remove();
        const i = ref ? this.children.indexOf(ref) : -1;
        if (ref && i < 0) throw new Error('ref가 자식이 아님');
        if (ref) this.children.splice(i, 0, c); else this.children.push(c);
        c.parent = this;
        return c;
      },
      remove() { if (this.parent) { this.parent.children.splice(this.parent.children.indexOf(this), 1); this.parent = null; } },
      querySelector(sel) {
        const direct = sel.startsWith(':scope > ');
        const c = sel.replace(':scope > ', '').replace(/^\./, '');
        const walk = (el) => { for (const k of el.children) { if (k.classList.contains(c)) return k; if (!direct) { const f = walk(k); if (f) return f; } } return null; };
        return walk(this);
      },
    };
    return e;
  };
  const home = mk('section');
  home.id = 'view-home';
  const bar = home.appendChild(mk('header', 'topbar'));
  const main = home.appendChild(mk('main', 'home-main'));
  const ask = main.appendChild(mk('p', 'home-ask'));
  ask.textContent = '오늘은 무엇을 공부할까?';
  home.appendChild(mk('footer', 'storage-info'));
  const root = mk('html');
  return { documentElement: root, createElement: (t) => mk(t), getElementById: (id) => (id === 'view-home' ? home : null), home, bar, ask, root };
}
const order = (doc) => doc.home.children.map((c) => c.className.split(' ')[0]);
const count = (html, re) => (html.match(re) || []).length;

test('❄️🎄 12/19 — 땅·트리·눈 20개(눈송이 7)·전구 16개 · 덧칸은 모두 위쪽 띠 앞(땅 → 트리 → 눈) · 인사는 그대로', () => {
  const doc = fakeDoc();
  assert.equal(mountSeason(doc, D(12, 19), true), 'winter-xmas');
  assert.equal(doc.root.dataset.season, 'winter');
  assert.equal(doc.root.dataset.xmas, '1');
  assert.deepEqual(order(doc), ['season-ground', 'season-side', 'season-fall', 'topbar', 'home-main', 'storage-info']);
  const fall = doc.home.querySelector(':scope > .season-fall');
  assert.equal(count(fall.innerHTML, /<span class="sf/g), FALL_N);
  assert.equal(count(fall.innerHTML, /class="sf is-flake"/g), 7);
  assert.equal(count(fall.innerHTML, /;--y:\d+">/g), FALL_N, '멈춤 높이는 단위 없는 수');
  assert.equal(fall.attrs['aria-hidden'], 'true');
  const side = doc.home.querySelector(':scope > .season-side');
  assert.equal(side.className, 'season-side is-tree');
  assert.match(side.innerHTML, /^<svg viewBox="0 0 100 130"/);
  const lights = doc.bar.querySelector(':scope > .season-lights');
  assert.ok(lights, '전구 줄은 위쪽 띠 안');
  assert.equal(count(lights.innerHTML, /<i style="--i:\d+"><\/i>/g), BULB_N);
  assert.equal(doc.ask.textContent, '오늘은 무엇을 공부할까?');
  // 다시 불러도 한 벌 — 같은 칸을 그대로 쓴다(움직임이 처음부터 다시 시작하지 않게)
  mountSeason(doc, D(12, 20), true);
  assert.deepEqual(order(doc), ['season-ground', 'season-side', 'season-fall', 'topbar', 'home-main', 'storage-info']);
  assert.equal(doc.home.querySelector(':scope > .season-fall'), fall);
  assert.equal(doc.home.querySelector(':scope > .season-side'), side);
  assert.equal(doc.bar.children.length, 1);
});

test('🎄 24·25일 인사 → 26일엔 원래 말 · 전구 빠지고 트리 → 눈사람 · 눈은 그대로', () => {
  const doc = fakeDoc();
  mountSeason(doc, D(12, 24), true);
  assert.equal(doc.ask.textContent, XMAS_HELLO);
  mountSeason(doc, D(12, 25), true);
  assert.equal(doc.ask.textContent, XMAS_HELLO);
  const fall = doc.home.querySelector(':scope > .season-fall');
  assert.equal(mountSeason(doc, D(12, 26), true), 'winter');
  assert.equal(doc.ask.textContent, '오늘은 무엇을 공부할까?');
  assert.equal(doc.root.dataset.xmas, undefined);
  assert.equal(doc.bar.querySelector('.season-lights'), null);
  assert.equal(doc.home.querySelector(':scope > .season-side').className, 'season-side is-snowman');
  assert.equal(doc.home.querySelector(':scope > .season-fall'), fall, '같은 계절이면 눈 칸 그대로');
  assert.deepEqual(order(doc), ['season-ground', 'season-side', 'season-fall', 'topbar', 'home-main', 'storage-info']);
  mountSeason(doc, D(2, 28), true);
  assert.equal(doc.home.querySelector(':scope > .season-side').className, 'season-side is-snowman', '2월까지 눈사람');
});

test('🌸🫧🍂 다른 계절 — 땅·트리 없음 · 떨어지는 칸만 그 계절로 새로 · 눈송이 그림 없음', () => {
  const doc = fakeDoc();
  mountSeason(doc, D(12, 19), true);
  for (const [m, k] of [[3, 'spring'], [7, 'summer'], [10, 'autumn']]) {
    assert.equal(mountSeason(doc, D(m, 10), true), k);
    assert.equal(doc.root.dataset.season, k);
    assert.deepEqual(order(doc), ['season-fall', 'topbar', 'home-main', 'storage-info'], k);
    const fall = doc.home.querySelector(':scope > .season-fall');
    assert.equal(fall.dataset.k, k);
    assert.equal(count(fall.innerHTML, /<span class="sf"/g), FALL_N);
    assert.equal(count(fall.innerHTML, /<svg/g), 0);
    assert.equal(doc.bar.querySelector('.season-lights'), null);
  }
  // 가을 → 겨울(12/26)로 돌아오면 땅·눈사람이 눈 칸 앞에 다시
  mountSeason(doc, D(12, 26), true);
  assert.deepEqual(order(doc), ['season-ground', 'season-side', 'season-fall', 'topbar', 'home-main', 'storage-info']);
});

test('⚙ 끄면 모두 거둠 — 덧칸·전구·html 표시 · 인사는 원래 말 · 다시 켜면 다시', () => {
  const doc = fakeDoc();
  mountSeason(doc, D(12, 24), true);
  assert.equal(mountSeason(doc, D(12, 24), false), '');
  assert.deepEqual(order(doc), ['topbar', 'home-main', 'storage-info']);
  assert.equal(doc.bar.children.length, 0);
  assert.equal(doc.root.dataset.season, undefined);
  assert.equal(doc.root.dataset.xmas, undefined);
  assert.equal(doc.ask.textContent, '오늘은 무엇을 공부할까?');
  mountSeason(doc, D(12, 24), true);
  assert.equal(doc.ask.textContent, XMAS_HELLO);
  assert.equal(order(doc).length, 6);
  unmountSeason(doc);
  assert.equal(order(doc).length, 3);
  // 홈이 없는 화면(시험 쪽 등)에선 아무 일 없이
  const none = { documentElement: { dataset: {} }, getElementById: () => null, createElement: () => { throw new Error('만들면 안 됨'); } };
  assert.equal(mountSeason(none, D(12, 19), true), '');
  assert.doesNotThrow(() => unmountSeason(none));
});

test('🔌 연결 — 홈을 그릴 때 먼저 · ⚙ 켜기 칸(처음 켜짐 · 저장하면 바로) · sw 목록', () => {
  const home = src('js/home.js');
  const body = home.slice(home.indexOf('export async function renderHome('));
  const at = body.indexOf("import('./season.js').then((m) => m.mountSeason())");
  assert.ok(at > 0 && at < body.indexOf('await '), '카드를 기다리기 전에 꾸민다');
  const pl = src('js/player.js');
  assert.ok(pl.includes('    seasonOn: true, // ❄️ 계절 꾸미기 (v461)'));
  assert.ok(pl.includes("settings.seasonOn = $('set-season-on').checked;"));
  assert.ok(pl.includes("$('set-season-on').checked = settings.seasonOn !== false;"));
  const save = pl.indexOf("settings.seasonOn = $('set-season-on').checked;");
  const mount = pl.indexOf("import('./season.js').then((m) => m.mountSeason()).catch(() => {}); // ❄️");
  assert.ok(mount > pl.indexOf('saveSettings();', save), '저장한 뒤에 다시 꾸민다(저장한 값을 읽어 간다)');
  assert.match(src('index.html'), /<input type="checkbox" id="set-season-on">/);
  assert.match(src('sw.js'), /'\.\/js\/season\.js',/);
});

test('🎨 CSS — 위쪽 띠는 그대로(sticky) · 홈 내용은 쌓임 맥락 없이 relative · 덧칸은 누름 안 받음 · 움직임 줄이기', () => {
  const css = src('css/style.css');
  const blk = css.slice(css.indexOf('/* ===== ❄️🌸🫧🍂 계절 꾸미기 (v461')).replace(/\/\*[\s\S]*?\*\//g, ''); // 주석 빼고
  assert.ok(blk.length > 1000);
  assert.ok(!/\.topbar[^{]*\{[^}]*position:\s*relative/.test(blk), '위쪽 띠에 position을 주면 sticky가 풀린다');
  assert.ok(blk.includes('#view-home > .home-main, #view-home > .storage-info { position: relative; }'));
  assert.ok(!/#view-home > \.home-main[^{]*\{[^}]*z-index/.test(blk), '홈 내용에 z-index를 주면 안의 떠 있는 창이 갇힌다');
  for (const c of ['.season-fall {', '.season-ground {', '.season-side {', '.season-lights {']) {
    const rule = blk.slice(blk.indexOf(c), blk.indexOf('}', blk.indexOf(c)));
    assert.ok(rule.includes('pointer-events: none'), `${c} 누름`);
  }
  assert.ok(blk.includes('.season-fall { position: fixed; inset: 0;'), '눈은 화면 전체(내려도)');
  const rm = blk.slice(blk.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.ok(rm.includes('.season-fall .sf { animation: none;') && rm.includes('.season-lights i { animation: none; }'));
  assert.ok(rm.includes('.season-fall .sf { animation: none; transform: translate3d(0, calc(var(--y) * 1vh + 40px), 0); }'), '멈춘 눈은 화면 안 높이로');
  assert.ok(rm.includes('[data-season="summer"] .season-fall .sf { transform: translate3d(0, calc(var(--y) * -1vh - 40px), 0); }'), '멈춘 비눗방울도');
  assert.ok(!/var\(--d\)\s*\*/.test(blk) && !/var\(--dl\)\s*\*/.test(blk), '시간 값(s)을 길이 식에 곱하면 식 전체가 무효 (Codex 300 P3)');
  for (const k of ['sf-fall', 'sf-rise', 'bulb']) {
    const s0 = blk.indexOf(`@keyframes ${k}`);
    assert.ok(s0 >= 0, k);
    let i = blk.indexOf('{', s0); let depth = 0;
    for (; i < blk.length; i++) { if (blk[i] === '{') depth++; else if (blk[i] === '}' && --depth === 0) break; } // 괄호 짝으로 한 덩이만
    const kf = blk.slice(s0, i + 1);
    assert.ok(/(transform|opacity)\s*:/.test(kf), `${k} 덩이`);
    assert.ok(!/(top|left|width|height|margin|filter|box-shadow)\s*:/.test(kf.replace(/@keyframes[^{]*\{/, '')), `${k}은 transform·opacity만`);
  }
  assert.ok(blk.includes('@media (max-width: 1100px) { .season-side { display: none; } }'), '좁은 화면엔 트리 없음');
});

test('🧒 아이 화면 글 — 크리스마스 인사에 셈·재촉 없음 · 그림 글자는 오래된 것만', () => {
  assert.equal(XMAS_HELLO, '🎄 메리 크리스마스! 오늘은 무엇을 공부할까?');
  assert.ok(!/\d/.test(XMAS_HELLO));
  for (const ch of XMAS_HELLO) assert.ok(ch.codePointAt(0) < 0x1fa70, `Emoji 13+ 아님: ${ch}`);
});

// ───────────── 🏮 베트남 꾸미기 (v480) ─────────────
test('🏮 켜짐 읽기 — 처음엔 꺼짐 · 또렷이 true일 때만', () => {
  const st = (v) => ({ getItem: () => v });
  assert.equal(vietOn(st('{"vietOn":true}')), true);
  for (const v of [null, '{}', '{"vietOn":false}', '{"vietOn":1}', '깨진']) assert.equal(vietOn(st(v)), false, String(v));
  assert.equal(vietOn(null), false);
});
test('🏮 오늘의 말 — 하루 하나 차례로 · 같은 날은 같은 말 · 겹치는 말 없음', () => {
  assert.equal(new Set(VIET_WORDS.map((w) => w[0])).size, VIET_WORDS.length);
  for (const w of VIET_WORDS) assert.ok(w.length === 3 && w.every(Boolean));
  assert.deepEqual(vietWordOf(new Date(2026, 11, 24, 0, 1)), vietWordOf(new Date(2026, 11, 24, 23, 59)));
  const seen = Array.from({ length: VIET_WORDS.length }, (_, i) => vietWordOf(new Date(2026, 11, 20 + i))[0]);
  assert.equal(new Set(seen).size, VIET_WORDS.length, '한 바퀴에 모두 한 번 · 해가 바뀌어도');
});
test('🏮 베트남 꾸미기 — 계절 대신 야자수·꽃잎 · 크리스마스엔 전구와 등불 번갈아·인사 그대로 · 26일부터 등불만 · 끄면 겨울로', () => {
  const doc = fakeDoc();
  mountSeason(doc, D(12, 24), true, false);
  assert.equal(mountSeason(doc, D(12, 24), true, true), 'viet-xmas');
  assert.equal(doc.root.dataset.season, 'viet');
  assert.deepEqual(order(doc), ['season-side', 'season-fall', 'topbar', 'home-main', 'storage-info'], '눈 땅 없음');
  assert.equal(doc.home.querySelector(':scope > .season-side').className, 'season-side is-palm');
  assert.equal(count(doc.home.querySelector(':scope > .season-fall').innerHTML, /<svg/g), 0, '눈송이 없음');
  let l = doc.bar.querySelector('.season-lights');
  assert.deepEqual([count(l.innerHTML, /<i /g), count(l.innerHTML, /is-lan/g)], [BULB_N, BULB_N / 2]);
  assert.equal(doc.ask.textContent, XMAS_HELLO);
  const main = doc.home.querySelector('.home-main');
  assert.deepEqual(main.children.map((c) => c.className), ['home-ask', 'viet-word'], '인사 바로 아래');
  const w1 = main.children[1];
  const [vi, sound, ko] = vietWordOf(D(12, 24));
  for (const x of [vi, sound, ko]) assert.ok(w1.innerHTML.includes(x), x);
  // 다시 불러도 한 벌
  mountSeason(doc, D(12, 24), true, true);
  assert.equal(main.children.length, 2);
  // 날이 바뀌면 같은 칸에 새 말 · 등불만
  assert.equal(mountSeason(doc, D(12, 26), true, true), 'viet');
  assert.equal(main.children[1], w1);
  assert.ok(w1.innerHTML.includes(vietWordOf(D(12, 26))[0]));
  l = doc.bar.querySelector('.season-lights');
  assert.equal(count(l.innerHTML, /is-lan/g), BULB_N);
  assert.equal(doc.bar.children.length, 1);
  assert.equal(doc.ask.textContent, '오늘은 무엇을 공부할까?');
  // 끄면 원래 겨울
  assert.equal(mountSeason(doc, D(12, 26), true, false), 'winter');
  assert.equal(main.children.length, 1);
  assert.equal(doc.bar.children.length, 0);
  assert.equal(doc.home.querySelector(':scope > .season-side').className, 'season-side is-snowman');
  // 계절 꾸미기를 꺼 두어도 베트남만 켤 수 있고 · 둘 다 끄면 모두 거둠
  assert.equal(mountSeason(doc, D(12, 26), false, true), 'viet');
  assert.equal(mountSeason(doc, D(12, 26), false, false), '');
  assert.equal(main.children.length, 1);
  assert.deepEqual(order(doc), ['topbar', 'home-main', 'storage-info']);
});
test('🏮 ⚙ 연결 — 처음 꺼짐 · 저장 전에 읽어 저장 · 열 때 채움', () => {
  const pl = src('js/player.js');
  assert.match(pl, /^    vietOn: false,/m);
  const at = pl.indexOf("settings.vietOn = $('set-viet-on').checked;");
  assert.ok(at > 0 && at < pl.indexOf('saveSettings();', at));
  assert.ok(pl.includes("$('set-viet-on').checked = settings.vietOn === true;"));
  assert.match(src('index.html'), /<input type="checkbox" id="set-viet-on">/);
});
