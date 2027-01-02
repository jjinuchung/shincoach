// 🚀 로켓단 전투곡 (v493 — 아버님 「로켓단이 나타났을 때는 어떠한 배경음악도 나오지 않던데」) — node --test tests/rocketmusic493.test.js
// 곡 묶음(열 곡 · 전투곡)이 서로 섞이지 않는지 · 못 받았을 때 · 첫 탭에서 다시 · 로켓단 화면이 언제 틀고 끄는지
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const winL = {}; const docL = {};
globalThis.window = { addEventListener: (t, f) => { winL[t] = winL[t] || f; } };
globalThis.document = { hidden: false, addEventListener: (t, f) => { docL[t] = docL[t] || f; } };

const { EV_SONGS, ROCKET_SONGS, HALL_SONG, EV_DIR } = await import('../js/evsongs.js');
const { EV, evState, evShuffle, evNext, evResume } = await import('../js/bgm.js');
const root = new URL('../', import.meta.url);
const rd = (f) => readFileSync(new URL(f, root), 'utf8').replace(/\r\n/g, '\n');
const EVK = EV_SONGS.map((s) => s.key); const RK = ROCKET_SONGS.map((s) => s.key);
const seeded = (a) => () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; };
const settle = async () => { for (let i = 0; i < 14; i++) await new Promise((r) => setImmediate(r)); };

// ── 가짜 브라우저 한 벌 (bgm.js를 새로 불러 저마다 따로) ──
let serial = 0;
async function rig({ online = true, store = new Map(), blocked = false, mic = false } = {}) {
  const m = await import(`../js/bgm.js?r${++serial}`);
  const t = { clock: 1e6, timers: new Set(), net: [], els: [], online, blocked, store };
  class A {
    constructor() { this.paused = true; this.currentTime = 0; this.volume = 1; this.l = {}; this.plays = []; t.els.push(this); }
    addEventListener(k, f) { this.l[k] = f; }
    set src(v) { this._s = v; this.currentTime = 0; this.paused = true; } get src() { return this._s; }
    play() { if (t.blocked) return Promise.reject(new Error('NotAllowed')); this.paused = false; this.plays.push(this.currentTime); if (this.l.playing) this.l.playing(); return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const box = {
    match: async (u) => (store.has(u) ? new Response(store.get(u)) : undefined), put: async (u, r) => { store.set(u, await r.blob()); }, delete: async (u) => store.delete(typeof u === 'string' ? u : u.k),
    keys: async () => [...store.keys()].map((k) => ({ url: `https://x/${k.slice(2)}`, k })),
  };
  m.setBgmDeps({
    audio: () => new A(), caches: () => ({ open: async () => box }), now: () => t.clock, rng: seeded(31 + serial), voice: () => ({ video: false, tts: false }),
    fetch: async (u) => { t.net.push(u); if (!t.online) throw new Error('없음'); return new Response(new Uint8Array([...ROCKET_SONGS, ...EV_SONGS].find((s) => u.endsWith(s.file)).bytes)); },
    url: () => 'blob:x', revoke: () => {}, every: (f) => { const k = { f }; t.timers.add(k); return k; }, unevery: (k) => t.timers.delete(k),
  });
  t.pass = (ms) => { for (let i = 0; i < ms; i += 40) { t.clock += 40; for (const k of [...t.timers]) k.f(); } };
  return Object.assign(t, { m, st: () => m.bgmState(), a: () => t.els[0] });
}
const full = (songs) => new Map(songs.map((s) => [EV_DIR + s.file, new Blob([new Uint8Array(s.bytes)])]));

test('목록 — 전투곡 셋 이상 · 파일이 적힌 크기 그대로 · 이름표가 열 곡·명예의 전당과 안 겹침 · 구간 차례', () => {
  assert.ok(ROCKET_SONGS.length >= 3);
  const all = [...EV_SONGS, ...ROCKET_SONGS, HALL_SONG];
  for (const f of ['key', 'title', 'file']) assert.equal(new Set(all.map((s) => s[f])).size, all.length, f);
  for (const s of ROCKET_SONGS) {
    assert.equal(statSync(new URL(EV_DIR.slice(2) + s.file, root)).size, s.bytes, s.key);
    assert.ok(s.sec > 55 && s.sec < 105, s.key);
    assert.equal(s.marks[0], 0);
    s.marks.forEach((m, i) => assert.ok(i === 0 || m > s.marks[i - 1] + 1, s.key));
    assert.ok(s.marks.at(-1) < s.sec - 10, s.key);
  }
});

test('차례(순수) — 묶음을 주면 그 묶음에서만 · 한 바퀴에 모두 한 번씩 · 연달아 같은 곡 없음 · 다른 묶음의 곡이 적힌 저장은 버림', () => {
  for (let seed = 1; seed <= 100; seed++) {
    let st = evState(null, ROCKET_SONGS); let prev = ''; const got = []; const rng = seeded(seed * 7919);
    for (let i = 0; i < RK.length * 4; i++) { const r = evNext(st, new Set(EVK), rng, ROCKET_SONGS); assert.ok(RK.includes(r.key)); assert.notEqual(r.key, prev); prev = r.key; got.push(r.key); st = evState(JSON.parse(JSON.stringify(r.state)), ROCKET_SONGS); }
    for (let i = 0; i < got.length; i += RK.length) assert.equal(new Set(got.slice(i, i + RK.length)).size, RK.length);
    assert.deepEqual([...evShuffle('', rng, ROCKET_SONGS)].sort(), [...RK].sort());
  }
  const s = ROCKET_SONGS[0];
  assert.deepEqual(evState({ bag: [EVK[0], s.key], last: EVK[1], at: { [EVK[0]]: EV_SONGS[0].marks[1], [s.key]: s.marks[1] } }, ROCKET_SONGS), { bag: [s.key], last: '', at: { [s.key]: s.marks[1] } });
  assert.deepEqual(evState({ bag: [EVK[0], s.key], last: s.key, at: { [s.key]: s.marks[1] } }), { bag: [EVK[0]], last: '', at: {} });
});

test('🚀 창은 전투곡만 · 다른 창은 열 곡만 · 차례와 끊긴 자리를 따로 기억 · 전투곡부터 받아 둠', async () => {
  const t = await rig(); const seen = [];
  for (let i = 0; i < RK.length * 2; i++) {
    t.m.play('rocket'); await settle(); await t.m.warmBgm();
    assert.ok(RK.includes(t.st().cur), t.st().cur); assert.equal(t.st().playing, true); seen.push(t.st().cur);
    t.a().currentTime = 20; t.m.stop(); t.pass(600); assert.equal(t.a().paused, true);
    t.m.play(); await settle(); assert.ok(EVK.includes(t.st().cur), t.st().cur); t.a().currentTime = 20; t.m.stop(); t.pass(600);
  }
  assert.equal(new Set(seen.slice(0, RK.length)).size, RK.length);
  const r = JSON.parse(mem.get('shincoach.rocketMusic')); const e = JSON.parse(mem.get('shincoach.evMusic'));
  assert.deepEqual(Object.keys(r.at).sort(), [...RK].sort()); assert.ok(Object.keys(e.at).every((k) => EVK.includes(k)) && Object.keys(e.at).length === RK.length * 2);
  for (const s of ROCKET_SONGS) assert.equal(r.at[s.key], evResume(s, 20));
  assert.equal(t.store.size, ALLN); assert.equal(t.net.length, ALLN, '곡마다 한 번만');
  // 열 곡을 이미 받은 기기는 전투곡부터
  const w = await rig({ store: full(EV_SONGS) }); await w.m.warmBgm(); assert.deepEqual(w.net.map((u) => u.slice(EV_DIR.length)), ROCKET_SONGS.map((s) => s.file));
  const n = await rig(); await n.m.warmBgm(); assert.deepEqual(n.net.slice(0, RK.length).map((u) => u.slice(EV_DIR.length)), ROCKET_SONGS.map((s) => s.file)); assert.equal(n.net.length, ALLN);
});
const ALLN = EV_SONGS.length + ROCKET_SONGS.length;

test('인터넷이 없고 전투곡을 못 받은 기기 — 받아 둔 열 곡에서 · 전투곡 차례는 그대로 · 아무것도 없으면 조용 · 하나라도 있으면 그 전투곡', async () => {
  mem.clear();
  const t = await rig({ online: false, store: full(EV_SONGS.slice(0, 3)) });
  for (let i = 0; i < 4; i++) { t.net.length = 0; t.m.play('rocket'); await settle(); assert.equal(t.st().playing, true); assert.equal(t.net.filter((u) => ROCKET_SONGS.some((s) => u.endsWith(s.file))).length, 1, '전투곡은 뒤에서 받기 한 번만 해 봄'); assert.ok(EVK.slice(0, 3).includes(t.st().cur), t.st().cur); t.a().currentTime = 20; t.m.stop(); t.pass(600); }
  assert.equal(mem.has('shincoach.rocketMusic'), false); assert.ok(Object.keys(JSON.parse(mem.get('shincoach.evMusic')).at).length > 1, '대신 튼 곡의 자리는 열 곡 쪽에');
  t.online = true; t.m.play('rocket'); await settle(); assert.ok(EVK.includes(t.st().cur), '인터넷이 돌아온 첫 창은 받아 둔 곡부터'); t.m.stop(); t.pass(600); await t.m.warmBgm();
  t.m.play('rocket'); await settle(); assert.ok(RK.includes(t.st().cur), '그사이 받은 전투곡'); t.m.stop();
  // 느린 인터넷 — 받기가 끝나지 않아도 받아 둔 곡이 바로 나온다 (Codex 379)
  const slow = await rig({ store: full(EV_SONGS.slice(0, 2)) }); slow.m.setBgmDeps({ fetch: (u) => { slow.net.push(u); return new Promise(() => {}); } });
  slow.m.play('rocket'); await settle(); assert.equal(slow.st().playing, true); assert.ok(EVK.slice(0, 2).includes(slow.st().cur)); assert.ok(ROCKET_SONGS.some((x) => slow.net[0].endsWith(x.file)), '뒤에서 전투곡을 받는 중'); slow.m.stop();
  // 받아 둔 전투곡이 깨졌고 인터넷이 없으면 열 곡에서
  const bad = await rig({ online: false, store: new Map([...full(EV_SONGS.slice(0, 2)), [EV_DIR + ROCKET_SONGS[0].file, new Blob([new Uint8Array(9)])]]) });
  bad.m.play('rocket'); await settle(); assert.equal(bad.st().playing, true); assert.ok(EVK.slice(0, 2).includes(bad.st().cur)); assert.equal(bad.net.filter((u) => ROCKET_SONGS.some((x) => u.endsWith(x.file))).length, 1, '깨진 곡은 뒤에서 한 번만 받아 봄'); bad.m.stop();
  // 받아 둔 열 곡마저 깨졌으면 전투곡을 받아서
  const both = await rig({ store: new Map([[EV_DIR + EV_SONGS[0].file, new Blob([new Uint8Array(9)])]]) }); both.m.play('rocket'); await settle(); assert.equal(both.st().playing, true); assert.ok(RK.includes(both.st().cur)); both.m.stop();
  // 전투곡 하나가 깨졌어도 받아 둔 다른 전투곡이 있으면 그것 · 열 곡 창에서 전투곡만 받아 둔 기기도 한 번만 해 보고 조용
  const two = await rig({ online: false, store: new Map([...full([ROCKET_SONGS[1], EV_SONGS[0]]), [EV_DIR + ROCKET_SONGS[0].file, new Blob([new Uint8Array(9)])]]) });
  mem.set('shincoach.rocketMusic', JSON.stringify({ bag: [...RK], last: '' })); two.m.play('rocket'); await settle(); assert.equal(two.st().cur, RK[1]); two.m.stop();
  const ro = await rig({ online: false, store: full(ROCKET_SONGS) }); ro.m.play(); await settle(); assert.deepEqual([ro.st().playing, ro.net.length], [false, 1]); ro.m.stop();
  // 깨진 데다 받기가 끝나지 않아도 바로 (Codex 380) · 열 곡 창도 깨진 곡을 기다리지 않고 받아 둔 다른 곡으로
  for (const [name, broken] of [['rocket', ROCKET_SONGS[0]], ['ev', EV_SONGS[2]], ['ev', EV_SONGS[3]], ['ev', EV_SONGS[4]]]) {
    const w = await rig({ store: new Map([...full(EV_SONGS.slice(0, 2)), [EV_DIR + broken.file, new Blob([new Uint8Array(9)])]]) }); w.m.setBgmDeps({ fetch: () => new Promise(() => {}) });
    mem.set('shincoach.evMusic', JSON.stringify({ bag: [broken.key, EVK[0], EVK[1]], last: '' })); w.m.play(name); await settle(); assert.equal(w.st().playing, true, broken.key); assert.ok(EVK.slice(0, 2).includes(w.st().cur)); w.m.stop();
  }
  const q = await rig({ online: false }); q.m.play('rocket'); await settle(); assert.deepEqual([q.st().playing, q.net.length], [false, 1], '한 번만 해 보고 조용'); q.m.stop();
  const one = await rig({ online: false, store: full([ROCKET_SONGS[1], EV_SONGS[0]]) });
  for (let i = 0; i < 3; i++) { one.m.play('rocket'); await settle(); assert.equal(one.st().cur, RK[1]); one.m.stop(); one.pass(600); }
  one.m.play(); await settle(); assert.equal(one.st().cur, EVK[0], '열 곡 창은 열 곡에서'); one.m.stop();
});

test('곡이 끝나면 다음 전투곡 · 나오는 중에 다른 묶음을 부르면 그 자리를 적고 바꿈 · 모르는 이름은 열 곡', async () => {
  mem.clear(); const t = await rig();
  t.m.play('rocket'); await settle(); const k = t.st().cur;
  t.m.play('rocket'); await settle(); assert.equal(t.st().cur, k, '또 불러도 그대로');
  t.a().paused = true; t.a().l.ended(); await settle(); assert.ok(RK.includes(t.st().cur) && t.st().cur !== k); assert.equal(t.st().playing, true);
  const j = t.st().cur; t.a().currentTime = 20; t.m.play(); await settle(); assert.ok(EVK.includes(t.st().cur)); assert.equal(t.st().playing, true);
  assert.equal(JSON.parse(mem.get('shincoach.rocketMusic')).at[j], evResume(ROCKET_SONGS.find((s) => s.key === j), 20));
  // 🔊 말소리가 나는 사이 다른 묶음으로 바뀌었으면, 끝난 뒤 새 묶음의 곡으로
  t.m.stop(); t.pass(600); t.m.play('rocket'); await settle(); let say = true; t.m.setBgmDeps({ voice: () => ({ video: say, tts: false }) }); t.m.play(); await settle(); assert.equal(t.a().paused, true); say = false; t.pass(3000); await settle(); assert.ok(EVK.includes(t.st().cur), t.st().cur); assert.equal(t.st().playing, true);
  t.m.stop(); t.pass(600); t.m.play('constructor?'); await settle(); assert.ok(EVK.includes(t.st().cur)); t.m.stop();
});

test('앱을 열자마자 이어 가는 배틀 — 막혀 있다가 첫 탭에서 · 나오는 중·닫힌 뒤·🔊 말소리 중의 탭은 아무 일도 안 함', async () => {
  mem.clear(); const t = await rig({ blocked: true });
  t.m.kick(); assert.equal(t.els.length, 0);
  t.m.play('rocket'); await settle(); assert.equal(t.st().playing, false);
  t.m.kick(); await settle(); assert.equal(t.st().playing, false, '아직 막힘');
  const k = t.st().cur; t.blocked = false; t.m.kick(); await settle(); t.pass(600);
  assert.deepEqual([t.st().playing, t.st().cur, t.a().volume, t.a().plays.length], [true, k, EV.volume, 1]);
  t.m.kick(); await settle(); assert.equal(t.a().plays.length, 1, '나오는 중');
  let v = { video: true, tts: false }; t.m.setBgmDeps({ voice: () => v }); t.pass(400); assert.equal(t.a().paused, true);
  t.m.kick(); await settle(); assert.equal(t.a().paused, true, '말소리 중'); v = { video: false, tts: false }; t.pass(3000); assert.equal(t.a().paused, false);
  t.m.stop(); t.pass(600); t.m.kick(); await settle(); assert.equal(t.a().paused, true, '닫힌 뒤');
});

test('🔌 로켓단 화면 — 경보 전에 틀고 · 승패가 나면 💥·🕸 전에 끄고 · 어떻게 닫혀도 끔 · 첫 탭 · ⚙ 글 · 국어 배경음은 이 창에서 쉼', async () => {
  const v = rd('js/rocketview.js'); const fn = v.slice(v.indexOf('export async function openRocket(')); const at = (x) => { const i = fn.indexOf(x); assert.ok(i > 0, x); return i; };
  assert.ok(at('if (ui.open) return;') < at("bgm.play('rocket');")); assert.ok(at('  try {\n') < at("bgm.play('rocket');")); assert.ok(at("bgm.play('rocket');") < at('sfx.siren();'));
  assert.ok(at('while (!st.outcome && ui.open)') < at('\n    bgm.stop();')); assert.ok(at('\n    bgm.stop();') < at("if (st.outcome === 'win')"));
  assert.match(fn, /\} finally \{\n\s*ui\.open = false;\n\s*ui\.intro = null;\n\s*bgm\.stop\(\);/); assert.equal((v.match(/bgm\.play\(/g) || []).length, 1);
  assert.match(v, /root\.addEventListener\('click', \(\) => bgm\.kick\(\)\);/);
  assert.match(rd('index.html'), /id="set-bgm">[\s\S]{0,120}🚀 로켓단[\s\S]{0,120}로켓단은 전투곡/);
  const { OVERLAYS } = await import('../js/usage.js'); assert.ok(OVERLAYS.some((o) => o.ids.includes('rocket')));
  for (const f of ['math', 'player', 'korrocket']) assert.match(rd(`js/${f}.js`), /playRocket/, f);
});
