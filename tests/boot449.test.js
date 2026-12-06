// 🚀 v449 — 서비스워커가 앱 파일을 꺼낼 때 주소 그대로 먼저 찾는다 (ignoreSearch는 캐시 항목을 하나씩 다 훑어 시작이 16초까지 걸렸다)
// 물음표(?…)가 붙은 주소만, 그대로 못 찾았을 때 물음표를 떼고 한 번 더 · 없으면 예전처럼 네트워크에서 받아 이 판 캐시에
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { APP_VERSION } from '../js/version.js';

const src = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const NAME = `shincoach-${APP_VERSION}`;
const strip = (k) => k.replace(/\?.*$/, '');

/** sw.js를 vm에서 — 캐시 찾기마다 { key, ignoreSearch }를 적는다 · ignoreSearch면 물음표를 뗀 주소끼리 견준다 */
function loadSw(entries = {}) {
  const store = new Map(Object.entries(entries));
  const calls = [];
  const net = [];
  const cache = {
    match: async (k, o) => {
      const key = typeof k === 'string' ? k : k.key;
      calls.push({ key, ignoreSearch: !!(o && o.ignoreSearch) });
      if (o && o.ignoreSearch) { for (const [sk, v] of store) if (strip(sk) === strip(key)) return v; return undefined; }
      return store.get(key);
    },
    put: async (k, res) => { store.set(typeof k === 'string' ? k : k.key, res); },
  };
  const handlers = {};
  const ctx = {
    caches: { open: async (n) => { assert.equal(n, NAME, '이 판 캐시에서만'); return cache; }, keys: async () => [NAME], delete: async () => true },
    fetch: async (req) => { net.push(req.url); return { ok: true, status: 200, url: req.url, from: 'net', clone() { return this; } }; },
    Request: class { constructor(u, o) { this.url = u; this.opts = o; } },
    Response: class { constructor(b) { this.body = b; this.ok = true; } },
    console, URL, Promise, Date, Array, Error,
    location: { origin: 'https://example.test' },
  };
  ctx.self = { addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting: () => Promise.resolve(), clients: { matchAll: async () => [], claim: async () => {} } };
  vm.createContext(ctx);
  vm.runInContext(src('sw.js'), ctx);
  const get = async (url, mode = 'cors') => {
    const ev = { request: { method: 'GET', url, mode, key: url.replace('https://example.test/', './') }, respondWith(p) { this.p = p; }, waitUntil(p) { this.w = p; } };
    handlers.fetch(ev);
    const res = await ev.p;
    if (ev.w) await ev.w;
    return res;
  };
  return { get, calls, net, store };
}

test('🚀 v449 앱 파일 — 캐시에 있으면 주소 그대로 한 번만 찾는다(ignoreSearch로 다 훑지 않음) · 네트워크로 안 간다', async () => {
  const s = loadSw({ './js/app.js': { from: 'cache app' }, './css/style.css': { from: 'cache css' } });
  assert.equal((await s.get('https://example.test/js/app.js')).from, 'cache app');
  assert.equal((await s.get('https://example.test/css/style.css')).from, 'cache css');
  assert.deepEqual(s.calls.map((c) => ({ ...c })), [{ key: './js/app.js', ignoreSearch: false }, { key: './css/style.css', ignoreSearch: false }]);
  assert.deepEqual(s.net, []);
});

test('🚀 v449 물음표 없는 주소가 캐시에 없으면 — 다 훑는 찾기 없이 바로 네트워크 · 받은 것은 이 판 캐시에(다음엔 캐시에서)', async () => {
  const s = loadSw({});
  assert.equal((await s.get('https://example.test/js/new.js')).from, 'net');
  assert.deepEqual(s.calls.map((c) => ({ ...c })), [{ key: './js/new.js', ignoreSearch: false }], 'ignoreSearch 찾기는 하지 않는다');
  assert.ok(s.store.has('./js/new.js'), '받은 것은 이 판 캐시에');
  assert.equal((await s.get('https://example.test/js/new.js')).url, 'https://example.test/js/new.js');
  assert.equal(s.net.length, 1, '두 번째는 캐시에서');
});

test('🚀 v449 물음표가 붙은 주소 — 그대로 있으면 그것 · 없으면 예전처럼 물음표를 떼고 찾는다 · 그래도 없으면 네트워크', async () => {
  const s = loadSw({ './js/a.js': { from: 'plain a' }, './js/b.js?v=2': { from: 'exact b' } });
  assert.equal((await s.get('https://example.test/js/b.js?v=2')).from, 'exact b', '그대로 있으면 그것');
  assert.deepEqual(s.calls.splice(0).map((c) => ({ ...c })), [{ key: './js/b.js?v=2', ignoreSearch: false }]);
  assert.equal((await s.get('https://example.test/js/a.js?x=1')).from, 'plain a', '물음표를 떼고 찾으면 앱 셸 파일');
  assert.deepEqual(s.calls.splice(0).map((c) => ({ ...c })), [{ key: './js/a.js?x=1', ignoreSearch: false }, { key: './js/a.js?x=1', ignoreSearch: true }]);
  assert.equal((await s.get('https://example.test/js/z.js?x=1')).from, 'net', '어디에도 없으면 네트워크');
  assert.deepEqual(s.net, ['https://example.test/js/z.js?x=1']);
});

test('🚀 v449 일부러 달라진 것(🔍 Codex 269차 P3) — 캐시에 물음표 붙은 것만 있을 때 물음표 없는 주소는 네트워크로 · 물음표끼리는 예전처럼 떼고 찾는다', async () => {
  // 앱 셸 열쇠는 모두 물음표가 없고(설치가 APP_SHELL 그대로 넣음) 앱도 같은 곳 파일에 물음표를 붙이지 않아 실제로는 안 생기는 경우 — 바뀐 뜻을 적어 둔다
  const s = loadSw({ './js/c.js?v=1': { from: 'c v1' }, './js/d.js?v=1': { from: 'd v1' } });
  assert.equal((await s.get('https://example.test/js/c.js')).from, 'net', '물음표 없는 주소는 그대로만 찾는다(예전엔 c.js?v=1을 내줬다)');
  assert.equal((await s.get('https://example.test/js/d.js?v=2')).from, 'd v1', '물음표 붙은 주소끼리는 둘 다 떼고 견준다(예전과 같다)');
  assert.deepEqual(s.net, ['https://example.test/js/c.js']);
});

test('🚀 v449 페이지 이동은 그대로 이 판의 index.html', async () => {
  const s = loadSw({ './index.html': { from: 'shell index' } });
  assert.equal((await s.get('https://example.test/index.html?nosw=1', 'navigate')).from, 'shell index');
  assert.deepEqual(s.net, []);
});

test('🚀 v449 판 번호 — sw.js 캐시 이름과 앱 판이 같다', () => {
  assert.match(src('sw.js'), new RegExp(`const CACHE_VERSION = '${APP_VERSION}';`));
});
