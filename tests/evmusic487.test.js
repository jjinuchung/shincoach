// 🎵 이벤트 음악 열 곡 (v487) — 차례·이어 듣기·받기·🎤 멈춤
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const winL = {}; const docL = {}; // 신호는 처음 불러온 bgm.js 하나에만 — 뒤에서 ?two 처럼 또 불러와도 넘어가지 않게
globalThis.window = { addEventListener: (t, f) => { winL[t] = winL[t] || f; } };
globalThis.document = { hidden: false, addEventListener: (t, f) => { docL[t] = docL[t] || f; } };

const { EV_SONGS, EV_DIR, HALL_SONG, ROCKET_SONGS } = await import('../js/evsongs.js');
const bgm = await import('../js/bgm.js');
const { EV, EV_CACHE, evState, evShuffle, evNext, evResume, setBgmDeps, play, stop, bgmState, setBgmEnabled, warmBgm } = bgm;
const root = new URL('../', import.meta.url);
const EVERY = [...EV_SONGS, ...ROCKET_SONGS]; // 뒤에서 받아 두는 곡 — 🚀 로켓단 전투곡도 (v493)
const rd = (f) => readFileSync(new URL(f, root), 'utf8');
const seeded = (a) => () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; };
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setImmediate(r)); };

test('목록 — 열 곡 · 파일이 적힌 크기 그대로 · 이름이 다 다름 · 구간 차례 · 남는 파일 없음 · 악기 소리 모음의 알림 글', () => {
  assert.equal(EV_SONGS.length, 10);
  assert.equal(new Set(EV_SONGS.map((s) => s.key)).size, 10);
  assert.equal(new Set(EV_SONGS.map((s) => s.title)).size, 10);
  for (const s of EV_SONGS) {
    assert.equal(statSync(new URL(EV_DIR.slice(2) + s.file, root)).size, s.bytes, s.key);
    assert.ok(s.sec > 55 && s.sec < 100, s.key);
    assert.equal(s.marks[0], 0);
    s.marks.forEach((m, i) => assert.ok(i === 0 || m > s.marks[i - 1] + 2, s.key));
    assert.ok(s.marks.at(-1) < s.sec - 10, s.key);
  }
  assert.deepEqual(readdirSync(new URL('audio/ev/', root)).filter((f) => f.endsWith('.m4a')).sort(), [...EVERY, HALL_SONG].map((s) => s.file).sort());
  assert.equal(statSync(new URL(EV_DIR.slice(2) + HALL_SONG.file, root)).size, HALL_SONG.bytes, '🏆 명예의 전당 곡 (v490)');
  assert.ok(!EV_SONGS.some((s) => s.key === HALL_SONG.key), '섞어 트는 차례에는 안 든다');
  const lic = rd('audio/ev/LICENSE.md');
  for (const w of ['MuseScore_General', 'Frank Wen', 'Michael Cowgill', 'S. Christian Collins', 'Permission is hereby granted, free of charge']) assert.ok(lic.includes(w), w);
});

test('차례 — 열 번이면 열 곡 모두 한 번씩 · 다시 섞는 곳에서도 연달아 같은 곡 없음 · 늘 같은 차례가 아님', () => {
  const firsts = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const rng = seeded(seed * 7919);
    let st = evState(null); let prev = ''; const got = [];
    for (let i = 0; i < 40; i++) { const r = evNext(st, new Set(), rng); assert.notEqual(r.key, prev); prev = r.key; got.push(r.key); st = evState(JSON.parse(JSON.stringify(r.state))); }
    for (let i = 0; i < 40; i += 10) assert.equal(new Set(got.slice(i, i + 10)).size, 10);
    firsts.add(got[0]);
  }
  assert.equal(firsts.size, 10);
  for (let seed = 1; seed < 300; seed++) assert.notEqual(evShuffle('funk', seeded(seed))[0], 'funk');
});

test('차례 — 받아 둔 곡이 있으면 그 가운데서 · 하나뿐이면 그 곡 · 깨진 저장은 새로', () => {
  const have = new Set(['bike', 'rag', 'funk']);
  let st = evState(null); let prev = '';
  for (let i = 0; i < 30; i++) { const r = evNext(st, have, seeded(i + 5)); assert.ok(have.has(r.key)); assert.notEqual(r.key, prev); prev = r.key; st = r.state; }
  assert.equal(evNext(evState({ last: 'rag' }), new Set(['rag'])).key, 'rag');
  assert.deepEqual(evState({ bag: ['x', 'rag', 'rag', 3], last: 'toString', at: { rag: 5.161, bike: 99, funk: -1 } }), { bag: ['rag'], last: '', at: { rag: 5.161 } });
  assert.deepEqual(evState('?'), { bag: [], last: '', at: {} });
});

test('이어 듣기 — 끊긴 곳의 다음 구간부터 · 얼마 안 남았으면 처음부터', () => {
  const s = { sec: 75, marks: [0, 4, 20, 35, 51] };
  assert.deepEqual([0, 3, 3.8, 19, 21, 40, 52, 74].map((x) => evResume(s, x)), [4, 4, 20, 20, 35, 51, 0, 0]);
  assert.equal(evResume({ sec: 60, marks: [0, 50] }, 10), 0);
});

// ── 가짜 브라우저 ──
let clock = 1e6; const timers = new Set(); const made = []; const net = []; let online = true; const store = new Map(); const revoked = [];
class FakeAudio {
  constructor() { this.paused = true; this.currentTime = 0; this.volume = 1; this.l = {}; this.log = []; made.push(this); }
  addEventListener(t, f) { this.l[t] = f; }
  set src(v) { this._s = v; this.currentTime = 0; this.paused = true; } get src() { return this._s; }
  play() { this.paused = false; this.log.push(['play', this._s, this.currentTime]); if (this.l.playing && !this.mute) this.l.playing(); return Promise.resolve(); }
  pause() { this.paused = true; }
}
const box = {
  match: async (u) => (store.has(u) ? new Response(store.get(u)) : undefined), put: async (u, r) => { store.set(u, await r.blob()); }, delete: async (u) => store.delete(typeof u === 'string' ? u : u.k),
  keys: async () => [...store.keys()].map((k) => ({ url: `https://x/${k.slice(2)}`, k })),
};
const opened = [];
let urls = 0;
setBgmDeps({
  audio: () => new FakeAudio(), caches: () => ({ open: async (n) => { opened.push(n); return box; } }), now: () => clock, rng: seeded(77),
  fetch: async (u) => { net.push(u); if (!online) throw new Error('없음'); return new Response(new Uint8Array(EVERY.find((s) => u.endsWith(s.file)).bytes)); },
  url: () => `blob:${++urls}`, revoke: (u) => revoked.push(u), every: (f) => { const t = { f }; timers.add(t); return t; }, unevery: (t) => timers.delete(t),
});
const pass = (ms) => { for (let i = 0; i < ms; i += 40) { clock += 40; for (const t of [...timers]) t.f(); } };
const a = () => made[0];

test('창이 열리면 받아서 틀고 나머지도 받아 둠 · 닫으면 부드럽게 빠짐 · 다음 창은 다른 곡 · 그 곡이 돌아오면 다음 구간부터', async () => {
  play(); play(); await settle(); await warmBgm();
  { const c = bgmState().cur; play(); await settle(); assert.equal(bgmState().cur, c, '나오는 중에 또 불러도 그대로'); }
  assert.equal(made.length, 1);
  const first = bgmState().cur;
  assert.equal(bgmState().playing, true);
  assert.equal(a().volume, EV.volume);
  assert.equal(store.size, EVERY.length);
  assert.equal(net.length, EVERY.length, '곡마다 한 번만 받음');
  assert.ok(opened.every((n) => n === EV_CACHE));
  a().currentTime = 10;
  stop();
  assert.equal(a().paused, false, '뚝 끊지 않음');
  pass(200); assert.ok(a().volume < EV.volume && a().volume > 0);
  pass(400); assert.equal(a().paused, true);
  const seen = [first];
  for (let i = 1; i < 10; i++) { pass(5000); play(); await settle(); seen.push(bgmState().cur); a().currentTime = 10; stop(); pass(600); }
  assert.equal(new Set(seen).size, 10);
  assert.equal(net.length, EVERY.length, '받아 둔 것으로');
  assert.equal(revoked.length, 9, '지난 곡은 메모리에서 뺌');
  pass(5000); play(); await settle();
  const again = EV_SONGS.find((s) => s.key === bgmState().cur);
  assert.equal(a().log.at(-1)[2], evResume(again, 10));
  assert.ok(a().log.at(-1)[2] > 10);
  assert.equal(a().volume, 0, '가운데서 시작하면 스르르'); pass(600); assert.equal(a().volume, EV.volume);
});

test('곡이 끝나면 다음 곡 · 빠지는 사이 다른 창이 열려도 새 곡이 제대로', async () => {
  const k = bgmState().cur; const at = () => JSON.parse(mem.get('shincoach.evMusic')).at;
  a().currentTime = 10; winL['shincoach:micstart'](); pass(160); winL['shincoach:micend'](); await settle(); assert.ok(at()[k] > 0);
  a().paused = true; a().l.ended(); await settle(); assert.equal(at()[k], undefined, '다 들은 곡은 처음부터');
  assert.notEqual(bgmState().cur, k); assert.equal(bgmState().playing, true);
  const j = bgmState().cur; const n = urls; a().currentTime = 7;
  stop(); pass(200); play(); await settle();
  assert.notEqual(bgmState().cur, j, '바로 다시 열려도 다른 곡'); assert.equal(urls, n + 1);
  pass(1000); assert.deepEqual([a().paused, a().volume], [false, EV.volume], '빠지던 음량이 새 곡을 끄지 않음');
});

test('🎤 마이크가 켜지면 바로 빠지고 끝나면 그 자리에서 이어서 · 창이 닫혔으면 안 나옴 · 화면을 껐다 켜도', async () => {
  let k = bgmState().cur; a().currentTime = 12; pass(600);
  winL['shincoach:micstart'](); pass(160); assert.equal(a().paused, true);
  play(); await settle(); assert.equal(a().paused, true, '마이크 동안은 창이 열려도 조용');
  winL['shincoach:micend'](); await settle(); assert.deepEqual([a().paused, bgmState().cur, a().currentTime], [false, k, 12]);
  document.hidden = true; docL.visibilitychange(); assert.equal(a().paused, true);
  document.hidden = false; docL.visibilitychange(); assert.equal(a().paused, false);
  // 창이 닫혀 빠지는 도중 마이크·화면 꺼짐이 오면 더 빨리
  stop(); pass(80); winL['shincoach:micstart'](); pass(160); assert.equal(a().paused, true, '빠지는 중에도 마이크면 바로'); winL['shincoach:micend'](); await settle(); assert.equal(a().paused, true);
  play(); await settle(); stop(); pass(80); document.hidden = true; docL.visibilitychange(); assert.equal(a().paused, true); document.hidden = false; docL.visibilitychange(); assert.equal(a().paused, true);
  play(); await settle(); a().currentTime = 12; k = bgmState().cur; pass(600);
  // 🎤 도중 화면이 꺼졌고 그 사이 마이크가 끝나도 꺼진 화면에서는 조용 → 돌아오면 이어서
  winL['shincoach:micstart'](); pass(160); document.hidden = true; docL.visibilitychange(); winL['shincoach:micend'](); await settle(); assert.equal(a().paused, true, '꺼진 화면');
  play(); await settle(); assert.equal(a().paused, true);
  document.hidden = false; docL.visibilitychange(); assert.deepEqual([a().paused, bgmState().cur], [false, k]);
  winL['shincoach:micstart'](); pass(160); stop(); winL['shincoach:micend'](); await settle(); pass(600);
  assert.equal(a().paused, true);
  document.hidden = false; docL.visibilitychange(); assert.equal(a().paused, true, '닫힌 뒤엔 돌아와도 조용');
});

test('⚙ 끄면 멈추고 안 나옴 · 받는 사이 닫히면 안 나옴 · 인터넷이 없고 받아 둔 곡도 없으면 소리 없이 · 반쯤 받은 파일은 버리고 다시', async () => {
  pass(5000); play(); await settle(); setBgmEnabled(false); pass(600); assert.equal(a().paused, true);
  play(); await settle(); assert.equal(a().paused, true); stop();
  setBgmDeps({ caches: () => null }); setBgmEnabled(true);
  pass(5000); play(); stop(); await settle(); pass(600); assert.equal(a().paused, true, '받는 사이 닫힘');
  play(); document.hidden = true; await settle(); assert.equal(a().paused, true, '받는 사이 화면이 꺼짐'); document.hidden = false; stop(); pass(600);
  const alone = await import('../js/bgm.js?three'); const tried = [];
  alone.setBgmDeps({ audio: () => { throw new Error('틀면 안 됨'); }, caches: () => null, fetch: async (u) => { tried.push(u); throw new Error('없음'); } });
  alone.play(); await settle(); assert.deepEqual([tried.length, alone.bgmState().playing], [1, false], '인터넷이 없으면 한 번만 해 보고 조용'); alone.stop();
  alone.setBgmDeps({ fetch: async (u) => { tried.push(u); return new Response(new Uint8Array(9)); } });
  alone.play(); await settle(); assert.deepEqual([tried.length, alone.bgmState().playing], [2, false], '반쯤 온 파일은 안 틂'); alone.stop();
  online = true; setBgmDeps({ caches: () => ({ open: async () => box }) });
  for (const u of store.keys()) store.set(u, new Blob(['반']));
  net.length = 0; pass(5000); play(); await settle();
  assert.equal(net.length >= 1, true); assert.equal(bgmState().playing, true);
  const s = EV_SONGS.find((x) => x.key === bgmState().cur); assert.equal(store.get(EV_DIR + s.file).size, s.bytes);
  stop(); pass(600);
});

test('못 읽는 곡은 버림 · 목록에 없는 옛 파일은 지움', async () => {
  store.set('./audio/ev/bike.0.m4a', new Blob(['옛'])); await warmBgm(); await warmBgm(); assert.equal(store.has('./audio/ev/bike.0.m4a'), false);
  pass(5000); play(); await settle(); const s = EV_SONGS.find((x) => x.key === bgmState().cur);
  a().mute = true; a().l.error(); await settle(); assert.equal(bgmState().playing, true, '못 읽으면 다음 곡으로'); assert.notEqual(bgmState().cur, s.key);
  a().l.error(); await settle(); a().paused = true; a().l.error(); await settle(); assert.equal(bgmState().playing, false, '이어서 셋이면 그만');
  document.hidden = true; docL.visibilitychange(); document.hidden = false; docL.visibilitychange(); winL['shincoach:micstart'](); winL['shincoach:micend'](); await settle(); assert.equal(bgmState().playing, false, '화면·마이크가 돌아와도 그만');
  stop(); pass(5000); play(); await settle(); assert.equal(bgmState().playing, true, '다음 창에선 다시');
  a().l.error(); await settle(); assert.equal(bgmState().playing, true, '못 읽은 수는 창마다 새로');
  a().mute = false; for (let i = 0; i < 5; i++) { stop(); pass(600); play(); await settle(); a().l.error(); await settle(); } assert.equal(bgmState().playing, true);
  for (let i = 0; i < 4; i++) { a().l.error(); await settle(); } assert.equal(bgmState().playing, true, '사이에 제대로 나왔으면 이어서가 아님');
  // 지우는 사이 창이 닫혔다 다시 열리면 새 창의 곡은 그대로
  let free = null; const slow = { ...box, delete: (u) => new Promise((r) => { free = () => { store.delete(u); r(true); }; }) };
  setBgmDeps({ caches: () => ({ open: async () => slow }) }); a().l.error(); await settle(); stop(); pass(600); play(); await settle(); const k = bgmState().cur; free(); await settle(); assert.equal(bgmState().cur, k);
  setBgmDeps({ caches: () => ({ open: async () => box }) });
  // 🎤 중에 닫고 다시 연 창은 새 곡
  assert.equal(bgmState().playing, true); const on = bgmState().cur; const plays = a().log.length;
  winL['shincoach:micstart'](); pass(160); stop(); play(); winL['shincoach:micend'](); await settle(); assert.equal(a().log.length, plays + 1); assert.equal(bgmState().playing, true); assert.notEqual(bgmState().cur, on);
  stop(); pass(600);
});

test('앱을 새로 켠 뒤 인터넷이 없어도 받아 둔 곡 하나로 · 배틀·잡기·퍼즐은 닫기 뒤에 틀고, 안 열린 창을 닫아도 음악은 그대로', async () => {
  const fresh = await import('../js/bgm.js?two'); const els = []; const only = EV_SONGS[8];
  const s2 = new Map([[EV_DIR + only.file, new Blob([new Uint8Array(only.bytes)])]]);
  const b2 = { match: async (u) => (s2.has(u) ? new Response(s2.get(u)) : undefined), put: async () => {}, delete: async (u) => s2.delete(u), keys: async () => [...s2.keys()].map((k) => ({ url: `https://x/${k.slice(2)}` })) };
  fresh.setBgmDeps({ audio: () => { const x = new FakeAudio(); els.push(x); return x; }, caches: () => ({ open: async () => b2 }), fetch: async () => { throw new Error('없음'); }, url: () => 'blob:z', revoke: () => {}, now: () => clock, every: () => 0, unevery: () => {} });
  for (let i = 0; i < 4; i++) { fresh.play(); await settle(); assert.deepEqual([fresh.bgmState().playing, fresh.bgmState().cur], [true, only.key], `${i}`); fresh.stop(); els[0].pause(); }
  // 받아 둔 하나가 깨졌으면 다른 하나로
  const four = await import('../js/bgm.js?four'); const x1 = EV_SONGS[1]; const x2 = EV_SONGS[2];
  const s4 = new Map([[EV_DIR + x1.file, new Blob(['깨짐'])], [EV_DIR + x2.file, new Blob([new Uint8Array(x2.bytes)])]]);
  four.setBgmDeps({ audio: () => new FakeAudio(), caches: () => ({ open: async () => ({ match: async (u) => (s4.has(u) ? new Response(s4.get(u)) : undefined), put: async () => {}, delete: async (u) => s4.delete(u), keys: async () => [...s4.keys()].map((k) => ({ url: `https://x/${k.slice(2)}` })) }) }), fetch: async () => { throw new Error('없음'); }, url: () => 'blob:y', revoke: () => {}, now: () => clock, rng: () => 0, every: () => 0, unevery: () => {} });
  mem.set('shincoach.evMusic', JSON.stringify({ bag: [x1.key, x2.key] })); four.play(); await settle(); assert.deepEqual([four.bgmState().playing, four.bgmState().cur], [true, x2.key]); four.stop();
  for (const [f, o, c] of [['battle', 'openBattle', 'closeBattle'], ['catch', 'openCatch', 'closeCatch'], ['puzzle', 'openPuzzle', 'closePuzzle'], ['match', 'openMatch', 'closeMatch']]) {
    const t = rd(`js/${f}.js`); const body = (n) => { const i = t.indexOf(`export function ${n}(`); return t.slice(i, t.indexOf('\n}\n', i)); };
    assert.ok(body(o).indexOf(`${c}();`) > 0 && body(o).indexOf(`${c}();`) < body(o).indexOf('bgm.play();'), o);
    assert.ok(body(c).indexOf('if (!ui.open) return;') > 0 && body(c).indexOf('if (!ui.open) return;') < body(c).indexOf('bgm.stop();'), c);
  }
});

test('🔌 잇기 — 합성음 없음 · sw는 곡 파일을 안 건드림 · 새 판이 와도 안 지워지는 이름 · ⚙ 글', () => {
  const src = rd('js/bgm.js');
  assert.ok(!/createOscillator|audioContext/.test(src));
  const sw = rd('sw.js');
  assert.ok(sw.includes("'./js/evsongs.js'") && sw.includes("'./js/bgm.js'"));
  assert.ok(!/'\.\/audio\//.test(sw), '셸에 곡 파일 없음');
  assert.ok(sw.indexOf("url.pathname.includes('/audio/')) return;") < sw.indexOf("if (req.mode === 'navigate')"));
  assert.ok(sw.includes("url.pathname.includes('/audio/')) return;"));
  assert.ok(!EV_CACHE.startsWith('shincoach-'));
  assert.match(rd('index.html'), /id="set-bgm">[\s\S]{0,160}창이 열릴 때마다 열 곡 가운데 다른 곡/);
  for (const f of ['match', 'puzzle', 'battle', 'catch']) { const t = rd(`js/${f}.js`); assert.ok(t.includes('bgm.play();') && t.includes('bgm.stop();'), f); }
});
