// 🏷️ 홈 제목 옆 앱 판 (v454 · 2026-12-17 아버님 「앱에 버전 표시좀 하자」) — node --test tests/ver454.test.js
// 태블릿에서 「지금 바꾸기」가 안 보일 때 지금 도는 판을 홈에서 바로 보게 — 글은 APP_VERSION에서(index.html에 번호를 박지 않음)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP_VERSION } from '../js/version.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

let scene = 0;
/** 가짜 화면 — home-ver 칸 하나(있으면) · update.js를 새로 불러온다 */
async function stage(withLabel = true, start = '') {
  const label = { textContent: start, sets: 0 };
  const proxy = new Proxy(label, { set(t, k, v) { if (k === 'textContent') t.sets += 1; t[k] = v; return true; } });
  globalThis.document = {
    hidden: false,
    getElementById: (id) => (withLabel && id === 'home-ver' ? proxy : null),
    createElement: () => ({ append() {}, classList: { toggle() {} }, style: {}, addEventListener() {} }),
    querySelectorAll: () => [],
    addEventListener: () => {},
  };
  Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true, writable: true }); // 서비스워커 없음 — 등록 앞에서 멈춘다
  const m = await import(`../js/update.js?ver454=${(scene += 1)}`);
  return { m, label };
}

test('★ 홈 제목 옆 판 — 화면을 그리면 APP_VERSION · 같은 글이면 다시 안 씀 · 옛 글은 바꿈 · 칸이 없어도 멈추지 않음', async () => {
  const a = await stage();
  a.m.updView();
  assert.equal(a.label.textContent, APP_VERSION);
  assert.match(a.label.textContent, /^v\d+$/);
  a.m.updView();
  a.m.updView();
  assert.equal(a.label.sets, 1, '같은 글이면 다시 쓰지 않는다');
  const b = await stage(true, 'v1');
  b.m.updView();
  assert.equal(b.label.textContent, APP_VERSION, '옛 글은 지금 판으로');
  const c = await stage(false);
  assert.doesNotThrow(() => c.m.updView(), '칸이 없는 화면에서도');
});

test('★ 앱을 켤 때 — initUpdate가 서비스워커 없이 끝나도(?nosw·파일로 열기) 판은 채운다', async () => {
  const a = await stage();
  await a.m.initUpdate({ flush: async () => true });
  assert.equal(a.label.textContent, APP_VERSION);
});

test('🔗 화면 잇기 — 홈 제목 안 빈 칸 하나(번호를 HTML에 박지 않음) · render 맨 앞에서 채움 · CSS 작고 옅게 · 판 v454', () => {
  const html = src('index.html');
  assert.equal((html.match(/id="home-ver"/g) || []).length, 1);
  const home = html.slice(html.indexOf('<section id="view-home"'), html.indexOf('</header>', html.indexOf('<section id="view-home"')));
  assert.match(home, /<h1 class="topbar-title">🏫 신코치 <small id="home-ver" class="home-ver"><\/small><\/h1>/);
  const up = src('js/update.js');
  const body = up.slice(up.indexOf('function render() {'), up.indexOf('const pct = updPct(state);', up.indexOf('function render() {')));
  assert.match(body, /const ver = \$\('home-ver'\);\n\s*if \(ver && ver\.textContent !== APP_VERSION\) ver\.textContent = APP_VERSION;/);
  const init = up.slice(up.indexOf('export async function initUpdate('));
  assert.ok(init.indexOf('render();') < init.indexOf("'serviceWorker' in navigator"), '서비스워커 확인보다 먼저 그린다');
  // 앱 시작 맨 앞에서 그린다 — 저장소 기다림이 멈춰도 판은 보이게 (Codex 284차 P2)
  const app = src('js/app.js');
  const main = app.slice(app.indexOf('async function main() {'));
  // 🧢 무늬 넣기(avatar293이 맨 첫 줄로 박음) 바로 다음 — 둘 다 기다림 없이
  assert.match(main, /^async function main\(\) \{\n {2}try \{ loadHatMarks\(\); \} catch[^\n]*\n(\s*\/\/[^\n]*\n)*\s*try \{ updView\(\); \} catch/);
  assert.ok(main.indexOf('updView();') > 0 && main.indexOf('updView();') < main.indexOf('await '), '첫 await보다 먼저');
  const css = src('css/style.css');
  assert.match(css, /\.home-ver \{[^}]*font-size: \.72rem;[^}]*color: var\(--muted\);[^}]*\}/);
  // v454부터 (뒤 판에서 번호가 오른다 — v455 🔥)
  const ver = (t, re) => Number((re.exec(t) || [])[1]);
  assert.ok(ver(src('sw.js'), /const CACHE_VERSION = 'v(\d+)';/) >= 454);
  assert.ok(ver(src('js/version.js'), /export const APP_VERSION = 'v(\d+)';/) >= 454);
});
