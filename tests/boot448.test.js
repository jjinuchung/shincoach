// 🚀 v448 시작 감시 · 열리는 데 걸린 시간 — 12-03 아버님 사진: 태블릿에서 가끔 「앱을 시작하지 못했어요. 브라우저가 오래된 것 같아요」 · 다시 시작하면 안 뜸
// v447까지 index.html 감시는 4초 안에 🏠 홈을 못 그리면 무조건 그 말을 띄우고 지우지 않았다(느린 시작에도) →
// v448: 4초엔 진짜 옛 브라우저(모듈 못 돌림)·열기 전 오류만 · 20초면 「늦게 열리고 있어요」 · 다 열리면 감시 안내를 지움 · 시작 시간 📤(crash-log.md 맨 아래)
// node --test tests/boot448.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { bootOf, addBoot, freshOf, bootLines, crashLogText, crashLogNow, noteBoot, BOOT_KEY, BOOT_KEEP, BOOT_OLD_WARN_MS, BOOT_SLOW_MS } from '../js/blackbox.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const T = '2026-12-03';
const at = (hm, day = T) => new Date(`${day}T${hm}:00`).getTime();
const HTML = src('index.html');
/** index.html의 시작 감시 스크립트(옛 문법) 글 */
const WATCH = (() => {
  const i = HTML.indexOf('<!-- 🚀 시작 감시');
  const a = HTML.indexOf('<script>', i) + '<script>'.length;
  return HTML.slice(a, HTML.indexOf('</script>', a));
})();

/** 가짜 화면에서 감시를 돌린다 — 타이머는 손으로 넘긴다 · banner = 오류 띠 */
function runWatch({ hidden = false, bannerShown = false } = {}) {
  const timers = [];
  const listeners = {};
  const banner = { hidden: !bannerShown, textContent: bannerShown ? '⚠️ 먼저 뜬 오류' : '', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; } };
  const win = {
    addEventListener: (k, f) => { (listeners[`w:${k}`] ||= []).push(f); },
    setTimeout: (f, ms) => { timers.push({ f, ms }); },
  };
  const doc = {
    hidden,
    getElementById: (id) => (id === 'error-banner' ? banner : null),
    addEventListener: (k, f) => { (listeners[`d:${k}`] ||= []).push(f); },
  };
  win.window = win;
  win.document = doc;
  win.navigator = { userAgent: 'Mozilla/5.0 (Linux; Android 11; SM-T505) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36' };
  vm.runInNewContext(WATCH, win);
  const fire = (ms) => { for (const t of timers.filter((x) => x.ms === ms)) t.f(); };
  return { win, doc, banner, timers, listeners, fire };
}

test('🚀 감시 — 타이머 둘(4초·20초 · blackbox의 수와 같음) · 옛 문법(화살표·let·const·백틱 없음)', () => {
  const w = runWatch();
  assert.deepEqual(w.timers.map((t) => t.ms), [BOOT_OLD_WARN_MS, BOOT_SLOW_MS]);
  assert.ok(!/=>|\blet\b|\bconst\b|`/.test(WATCH), '모듈을 못 돌리는 옛 브라우저에서도 돌아야 한다');
});

test('🚀 감시 — 모듈을 아예 못 돌리면(__modOk 없음) 4초에 「브라우저가 오래된 것 같아요」(기기 이름과 함께)', () => {
  const w = runWatch();
  w.fire(BOOT_OLD_WARN_MS);
  assert.equal(w.banner.hidden, false);
  assert.match(w.banner.textContent, /^⚠️ 앱을 시작하지 못했어요\. 브라우저가 오래된 것 같아요 — Chrome을 최신 버전으로 업데이트해 주세요\. \(Linux; Android 11; SM-T505\)$/);
  assert.equal(w.banner.attrs['data-boot'], '1', '감시가 띄운 안내 표시');
  const text = w.banner.textContent;
  w.fire(BOOT_SLOW_MS);
  assert.equal(w.banner.textContent, text, '20초에 「늦게 열림」으로 바꾸지 않는다 — 기다려도 안 열린다 (Codex 268차 P3)');
});

test('🚀 감시 — 모듈은 돌고 느리게 열리는 중이면 4초엔 아무것도 안 띄우고 · 20초에 「늦게 열리고 있어요」(오래된 브라우저 말 없음)', () => {
  const w = runWatch();
  w.win.__modOk = true;
  w.fire(BOOT_OLD_WARN_MS);
  assert.equal(w.banner.hidden, true, '12-03 사진의 틀린 안내가 이것');
  w.fire(BOOT_SLOW_MS);
  assert.equal(w.banner.hidden, false);
  assert.match(w.banner.textContent, /^⚠️ 앱이 늦게 열리고 있어요 — 조금 더 기다리거나, 앱을 닫았다 다시 열어 주세요$/);
  assert.ok(!w.banner.textContent.includes('오래된'));
  assert.equal(w.banner.attrs['data-boot'], '1');
});

test('🚀 감시 — 다 열렸으면(__appReady) 4초·20초 모두 아무것도 안 띄움', () => {
  const w = runWatch();
  w.win.__modOk = true;
  w.win.__appReady = true;
  w.fire(BOOT_OLD_WARN_MS);
  w.fire(BOOT_SLOW_MS);
  assert.equal(w.banner.hidden, true);
  // 모듈 표시가 없어도 다 열렸으면(그럴 일은 없지만) 안 띄운다
  const w2 = runWatch();
  w2.win.__appReady = true;
  w2.fire(BOOT_OLD_WARN_MS);
  assert.equal(w2.banner.hidden, true);
});

test('🚀 감시 — 열기 전 오류가 있었으면 4초에 그 오류를 · 다른 오류가 먼저 떠 있으면 덮지 않음', () => {
  const w = runWatch();
  w.win.__modOk = true;
  for (const f of w.listeners['w:error']) f({ message: 'SyntaxError: Unexpected token' });
  for (const f of w.listeners['w:error']) f({ message: '두 번째 오류' });
  w.fire(BOOT_OLD_WARN_MS);
  assert.equal(w.banner.textContent, '⚠️ 앱을 시작하지 못했어요: SyntaxError: Unexpected token — 앱을 닫았다 다시 열어 주세요', '처음 오류');
  const shown = runWatch({ bannerShown: true });
  shown.fire(BOOT_OLD_WARN_MS);
  shown.fire(BOOT_SLOW_MS);
  assert.equal(shown.banner.textContent, '⚠️ 먼저 뜬 오류', '진짜 원인을 가리지 않는다');
  assert.equal(shown.banner.attrs['data-boot'], undefined);
  // 다 열린 뒤 오류는 열기 전 오류가 아니다
  const late = runWatch();
  late.win.__appReady = true;
  for (const f of late.listeners['w:error']) f({ message: '나중 오류' });
  assert.equal(late.win.__bootErr, undefined);
});

test('🚀 감시 — 4초 뒤에 온 열기 전 오류는 올 때 바로 · 감시 안내(늦게 열림)는 더 자세한 오류로 바꾼다 · 20초에 오류가 있으면 그 오류 (Codex 267차 P2)', () => {
  const w = runWatch();
  w.win.__modOk = true;
  w.fire(BOOT_OLD_WARN_MS);
  assert.equal(w.banner.hidden, true);
  for (const f of w.listeners['w:error']) f({ message: 'TypeError: x is undefined' });
  assert.equal(w.banner.textContent, '⚠️ 앱을 시작하지 못했어요: TypeError: x is undefined — 앱을 닫았다 다시 열어 주세요', '20초까지 기다리지 않는다');
  w.fire(BOOT_SLOW_MS);
  assert.match(w.banner.textContent, /TypeError: x is undefined/, '20초에 「늦게 열림」으로 덮지 않는다');
  // 20초 안내가 먼저 떠 있다가 오류가 오면 오류로
  const s = runWatch();
  s.win.__modOk = true;
  s.fire(BOOT_OLD_WARN_MS);
  s.fire(BOOT_SLOW_MS);
  assert.match(s.banner.textContent, /늦게 열리고 있어요/);
  for (const f of s.listeners['w:error']) f({ message: '늦게 온 오류' });
  assert.match(s.banner.textContent, /^⚠️ 앱을 시작하지 못했어요: 늦게 온 오류/);
  assert.equal(s.banner.attrs['data-boot'], '1', '여전히 감시 안내 — 다 열리면 지운다');
});

test('🚀 감시 — 모듈 파일을 못 받으면(<script> 오류 · 잡기 단계) 「앱 파일을 못 받았어요」 · 그림 파일 오류는 안 셈 (Codex 267차 P2)', () => {
  const w = runWatch();
  w.win.__modOk = true;
  for (const f of w.listeners['w:error']) f({ type: 'error', target: { tagName: 'IMG', getAttribute: () => 'a.png' } });
  assert.equal(w.win.__bootErr, undefined, '그림이 안 와도 앱은 연다');
  for (const f of w.listeners['w:error']) f({ type: 'error', target: { tagName: 'SCRIPT', getAttribute: (k) => (k === 'src' ? 'js/app.js' : null) } });
  w.fire(BOOT_OLD_WARN_MS);
  assert.equal(w.banner.textContent, '⚠️ 앱을 시작하지 못했어요: 앱 파일을 못 받았어요 (js/app.js) — 앱을 닫았다 다시 열어 주세요');
  assert.match(WATCH, /\}, true\);/, '<script> 오류는 거품이 안 올라와 잡기 단계로 받아야 한다');
});

test('🚀 감시 — 여는 동안 화면이 숨으면 __bootHid (처음부터 숨은 채 · 도중에 숨음 · 다 열린 뒤 숨음은 아님)', () => {
  assert.equal(runWatch({ hidden: true }).win.__bootHid, true);
  const w = runWatch();
  assert.equal(w.win.__bootHid, false);
  w.doc.hidden = true;
  for (const f of w.listeners['d:visibilitychange']) f();
  assert.equal(w.win.__bootHid, true);
  const r = runWatch();
  r.win.__appReady = true;
  r.doc.hidden = true;
  for (const f of r.listeners['d:visibilitychange']) f();
  assert.equal(r.win.__bootHid, false);
});

test('🚀 index.html 차례 — 감시(옛 문법) → 모듈 표시(import 없는 작은 모듈) → app.js · 옛 4초 무조건 안내는 없음', () => {
  const iw = HTML.indexOf('<!-- 🚀 시작 감시');
  const im = HTML.indexOf('<script type="module">window.__modOk = true;</script>');
  const ia = HTML.indexOf('<script type="module" src="js/app.js"></script>');
  assert.ok(iw > 0 && iw < im && im < ia, '감시가 먼저 붙어야 모듈 오류를 잡는다 · 모듈 표시는 app.js보다 앞(app.js 코드를 기다리지 않게)');
  assert.equal((HTML.match(/브라우저가 오래된 것 같아요/g) || []).length, 1);
  assert.equal(HTML.indexOf('</script>', ia) > 0, true);
  assert.ok(!/setTimeout\(function \(\) \{\s*if \(window\.__appReady\) return;\s*var el/.test(HTML), 'v447의 무조건 4초 안내');
});

test('🚀 app.js — 다 열리면 감시 안내만 지우고(showError 오류는 그대로) · 시작 시간을 적는다', () => {
  const app = src('js/app.js');
  assert.match(app, /window\.__appReady = true;[^\n]*\n {2}hideBootBanner\(\);[^\n]*\n {2}noteBoot\(APP_VERSION\);/);
  assert.match(app, /function hideBootBanner\(\) \{\n {2}const el = document\.getElementById\('error-banner'\);\n {2}if \(el && el\.dataset\.boot\) \{ el\.hidden = true; delete el\.dataset\.boot; \}\n\}/);
  const se = app.slice(app.indexOf('export function showError'), app.indexOf('function hideBootBanner'));
  assert.ok(se.indexOf('delete el.dataset.boot;') > se.indexOf('el.textContent'), '진짜 오류가 감시 안내 자리에 쓰이면 표시를 지워 다 열려도 남게');
  assert.match(app, /import \{ initBlackbox, noteBoot \} from '\.\/blackbox\.js';/);
  assert.match(app, /import \{ APP_VERSION \} from '\.\/version\.js';/);
});

test('🚀 시작 한 번 — 고쳐 읽기(깨진 것 버림 · 1시간 넘으면 버림) · 최근 20번 · 새 판 첫 시작', () => {
  const b = bootOf({ at: at('21:40'), ms: 5234.6, ver: 'v448', nav: 'navigate', fresh: true, disc: 0, hid: false, x: 1 });
  assert.deepEqual(b, { at: at('21:40'), ms: 5235, ver: 'v448', nav: 'navigate', fresh: 1, disc: 0, hid: 0 });
  for (const bad of [null, 'x', {}, { at: at('10:00') }, { at: at('10:00'), ms: 0 }, { at: 0, ms: 10 }, { at: at('10:00'), ms: 3600001 }]) assert.equal(bootOf(bad), null);
  assert.equal(bootOf({ at: 1, ms: 1, nav: 'toString' }).nav, '', '상속 이름은 안 받는다');
  let log = null;
  for (let i = 0; i < 25; i++) log = addBoot(log, { at: at('10:00') + i * 60000, ms: 1000 + i, ver: 'v448' });
  assert.equal(log.boots.length, BOOT_KEEP);
  assert.equal(log.boots[0].ms, 1005, '오래된 것부터 버린다');
  assert.equal(addBoot({ boots: [null, { at: 'x' }, ...log.boots] }, null).boots.length, BOOT_KEEP, '깨진 줄은 버림');
  assert.equal(freshOf(null, 'v448'), false, '처음 적는 것은 모름');
  assert.equal(freshOf({ boots: [{ at: 1, ms: 1, ver: 'v447' }] }, 'v448'), true);
  assert.equal(freshOf({ boots: [{ at: 1, ms: 1, ver: 'v448' }] }, 'v448'), false);
  assert.equal(freshOf({ boots: [{ at: 1, ms: 1, ver: '' }] }, 'v448'), false, '판을 몰랐던 시작 뒤는 모름');
});

test('🚀 📤 절 — 가운데값·4초 넘음·20초 넘음·가장 긴 것(숨은 채 연 것은 뺌) · 줄마다 때·초·판·여는 길·꼬리표', () => {
  const boots = [
    { at: at('07:40'), ms: 3200, ver: 'v447', nav: 'navigate' },
    { at: at('21:30'), ms: 5600, ver: 'v448', nav: 'navigate', fresh: 1 },
    { at: at('21:42'), ms: 41000, ver: 'v448', nav: 'reload', hid: 1 },
    { at: at('22:05'), ms: 2400, ver: 'v448', nav: 'reload', disc: 1 },
    { at: at('22:50'), ms: 21500, ver: 'v448', nav: 'navigate' },
  ];
  const lines = bootLines({ boots });
  assert.equal(lines[0], `## 🚀 앱이 열리는 데 걸린 시간 — 최근 ${BOOT_KEEP}번 (v448부터)`);
  assert.match(lines[1], /^- 읽는 법: 창을 연 때부터 앱이 🏠 홈 화면으로 넘어간 때까지\(홈 그림이 다 그려진 때는 아님\) · 4초 넘음 = v447까지 「앱을 시작하지 못했어요\. 브라우저가 오래된 것 같아요」가 뜨던 기준을 넘긴 시작/);
  assert.match(lines[1], /두 기준 모두 대략/, 'performance.now는 창을 연 때부터 · 감시 시계는 페이지 끝을 읽은 때부터 (Codex 267차 P3)');
  assert.equal(lines[2], '- 가운데값 4.4초 · 4초 넘음 2번 · 20초 넘음 1번 · 가장 긴 21.5초 (보이는 채 연 4번)', '41초(숨은 채)는 뺀다 · 짝수면 가운데 둘의 평균');
  assert.deepEqual(lines.slice(3), [
    '- 12-03 07:40 · 3.2초 · v447 · 새로 엶 navigate',
    '- 12-03 21:30 · 5.6초 · v448 · 새로 엶 navigate · 새 판 첫 시작',
    '- 12-03 21:42 · 41.0초 · v448 · 다시 불러옴 reload · 숨은 채',
    '- 12-03 22:05 · 2.4초 · v448 · 다시 불러옴 reload · 🗑',
    '- 12-03 22:50 · 21.5초 · v448 · 새로 엶 navigate',
  ]);
  assert.equal(bootLines({ boots: boots.slice(0, 3) })[2], '- 가운데값 4.4초 · 4초 넘음 1번 · 20초 넘음 0번 · 가장 긴 5.6초 (보이는 채 연 2번)');
  assert.equal(bootLines({ boots: [boots[2]] })[2], '- 모두 숨은 채 열려 가운데값 없음');
  assert.match(bootLines({ boots: [{ at: at('08:00'), ms: BOOT_OLD_WARN_MS }, { at: at('08:01'), ms: BOOT_SLOW_MS }] })[2], /· 4초 넘음 1번 · 20초 넘음 0번 ·/, '꼭 그 초는 넘음이 아니다(감시는 그 초에 다 열렸는지 본다)');
  assert.deepEqual(bootLines(null), []);
  assert.deepEqual(bootLines({ boots: [null, 'x'] }), []);
});

test('🚀 crash-log.md — 시작 기록이 있으면 맨 아래 절 · 없으면 v447과 같은 글(꺼진 기록 글 그대로)', () => {
  const crashes = { crashes: [{ at: at('22:53'), kind: 'fg', view: 'home', over: ['house'] }] };
  const old = crashLogText(crashes, T);
  assert.equal(crashLogText(crashes, T, null), old);
  assert.equal(crashLogText(crashes, T, { boots: [] }), old);
  const withBoot = crashLogText(crashes, T, { boots: [{ at: at('21:30'), ms: 5600, ver: 'v448' }] });
  assert.ok(withBoot.startsWith(old.trimEnd()), '꺼진 기록 글은 그대로 위에');
  assert.ok(withBoot.endsWith('- 12-03 21:30 · 5.6초 · v448\n'));
  assert.ok(withBoot.includes('\n\n## 🚀 앱이 열리는 데 걸린 시간'));
});

test('🚀 noteBoot — 이 기기 저장에 한 번만 적고(두 번째 부름은 무시) · crashLogNow가 함께 싣는다 · 저장이 던져도 앱은 그대로', () => {
  const store = new Map([[BOOT_KEY, JSON.stringify({ boots: [{ at: at('07:40'), ms: 3200, ver: 'v447' }] })]]);
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  globalThis.window = { __bootHid: true };
  globalThis.document = { wasDiscarded: true };
  try {
    noteBoot('v448');
    noteBoot('v449');
    const log = JSON.parse(store.get(BOOT_KEY));
    assert.equal(log.boots.length, 2, '한 창에 한 번');
    const b = log.boots[1];
    assert.deepEqual([b.ver, b.fresh, b.disc, b.hid], ['v448', 1, 1, 1]);
    assert.ok(b.ms > 0 && b.at > 0);
    const text = crashLogNow(T);
    assert.ok(text.includes('## 🚀 앱이 열리는 데 걸린 시간') && text.includes('· v448 · 새 판 첫 시작 · 🗑 · 숨은 채'));
  } finally {
    delete globalThis.localStorage;
    delete globalThis.window;
    delete globalThis.document;
  }
});

test('🚀 판 번호 — sw·앱 같고 v448 이상', () => {
  const sw = src('sw.js').match(/CACHE_VERSION = 'v(\d+)'/);
  const app = src('js/version.js').match(/APP_VERSION = 'v(\d+)'/);
  assert.equal(sw[1], app[1]);
  assert.ok(Number(sw[1]) >= 448);
});
