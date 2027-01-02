// 🔮 신비한 생물 (v484 — 시안 「추천대로」) — 물가마다 하나 · 그날 10문제 뒤 · 하루 한 마리 · ★5와 같은 5문제 · 💰10 하루 한 번(하루 40과 따로)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import * as F from '../js/fishing.js';
import { MYTH_LOOK, mythUrl, mythFromMouth, mythMouth, mythTopY, mythDeepY } from '../js/mythart.js';
import { WATER_Y, bottomY } from '../js/fishart.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const T = new Date(2026, 11, 25, 10).getTime();
const DAY = 864e5;
const D = '2026-12-25';

test('🔮 만남 — 하루 한 마리 · 💰 10(번 돈에도) · 하루 40·물고기 도감·대물은 그대로 · 다음 날 또 · 시계를 뒤로 돌려도 못 받음', () => {
  const p = { coins: 70, coinsEarned: 5, fishing: { paid: { [D]: 40 }, pals: { f1: { n: 1, d: D, l: D } } } };
  assert.deepEqual(F.mythRule(p, 'nessie', T), { ok: true, first: true, coins: 10 });
  assert.equal(p.coins, 80);
  assert.equal(p.coinsEarned, 15);
  assert.deepEqual(p.fishing.myths, { nessie: { n: 1, d: D, l: D } });
  assert.deepEqual(p.fishing.paid, { [D]: 40 });
  assert.deepEqual(p.fishing.dex, {});
  assert.ok(p.fishing.pals.f1, '친구 칸도 남음');
  assert.deepEqual(F.mythRule(p, 'nessie', T + 6e4), { ok: false, why: 'day' });
  assert.deepEqual(F.mythRule(p, 'spino', T + 6e4), { ok: false, why: 'day' }, '다른 생물도 오늘은 끝');
  assert.equal(p.coins, 80);
  assert.deepEqual(F.mythRule(p, 'nessie', T + DAY), { ok: true, first: false, coins: 10 });
  assert.deepEqual(p.fishing.myths.nessie, { n: 2, d: D, l: '2026-12-26' });
  assert.equal(F.mythRule(p, 'spino', T).why, 'day', '시계를 뒤로');
  for (const x of ['', 'friend', null, '__proto__', 'constructor']) assert.equal(F.mythRule(p, x, T + 9 * DAY).why, 'bad');
  assert.equal(p.coins, 90);
});

test('🎲 나타나기 — 그 물가의 생물만 · 10문제를 맞힌 뒤 · 처음은 25% 그 뒤 8% · 오늘 만났으면 안 옴', () => {
  assert.equal(F.MYTH_NEED, 10);
  assert.equal(F.MYTH_FIRST, 0.25);
  assert.equal(F.MYTH_ODDS, 0.08);
  for (const m of F.MYTHS) assert.equal(F.mythRoll(null, m.place, D, 10, () => 0), m.id);
  assert.deepEqual(F.MYTHS.map((m) => m.place), F.PLACES.slice(0, 4));
  for (const pl of ['islet', 'ocean']) assert.equal(F.mythRoll(null, pl, D, 30, () => 0), '', '🛳️🚢 새 바다에는 아직 신비한 생물이 없다 (v498)');
  assert.equal(F.mythRoll(null, 'lake', D, 9, () => 0), '');
  assert.equal(F.mythRoll(null, 'lake', D, 10, () => 0.2499), 'nessie');
  assert.equal(F.mythRoll(null, 'lake', D, 10, () => 0.25), '');
  const raw = { myths: { nessie: { n: 1, d: '2026-12-20', l: '2026-12-24' } } };
  assert.equal(F.mythRoll(raw, 'lake', D, 30, () => 0.0799), 'nessie');
  assert.equal(F.mythRoll(raw, 'lake', D, 30, () => 0.08), '');
  assert.equal(F.mythRoll(raw, 'sea', D, 30, () => 0.2), 'sinji', '못 만난 물가는 처음 몫');
  assert.equal(F.mythRoll(raw, 'sea', '2026-12-24', 30, () => 0), '');
  assert.equal(F.mythRoll(raw, 'sea', '2026-12-23', 30, () => 0), '');
  assert.equal(F.mythRoll(raw, 'lake', D, 9, () => 0.9, 1), '', '시험용 확률도 문제 수는 지킴');
  assert.equal(F.mythRoll(null, 'moon', D, 30, () => 0), '');
  assert.equal(F.mythRoll(null, 'lake', '', 30, () => 0), '');
});

test('💾 저장·병합 — 고쳐 읽기에 남음 · 두 기기를 합쳐도 마지막 날은 늦은 쪽 · 뒤 판 생물도 맡아 둠 · 없으면 칸도 없음', () => {
  const a = { myths: { nessie: { n: 3, d: '2026-12-21', l: D }, kraken: { n: 1, d: D, l: D } } };
  const b = { myths: { nessie: { n: 1, d: '2026-12-20', l: '2026-12-22' }, spino: { n: 1, d: '2026-12-23', l: '2026-12-23' } } };
  const want = { nessie: { n: 3, d: '2026-12-20', l: D }, spino: { n: 1, d: '2026-12-23', l: '2026-12-23' }, kraken: { n: 1, d: D, l: D } };
  assert.deepEqual(F.mergeLake(a, b).myths, want);
  assert.deepEqual(F.mergeLake(b, a).myths, want);
  assert.deepEqual(F.copyLake(a).myths, a.myths);
  assert.ok(!('myths' in F.lakeOf({})) && !('myths' in F.mergeLake({}, {})));
  assert.ok(Number((/const DB_VERSION = (\d+);/.exec(src('js/db.js')) || [])[1]) >= 11, '옛 창 닫기');
});

test('🐟 걸린 꼴 — 던지기 1 + 사투 2 + 물 위로 2 = 5문제 · 3단계 · 신지께만 줄 없이', () => {
  for (const m of F.MYTHS) {
    const f = F.mythFish(F.spotsOf(m.place)[0], m.id);
    assert.equal(f.myth, m.id);
    assert.equal(f.place, m.place);
    assert.equal(f.greet, m.id === 'sinji');
    assert.equal(1 + F.STARS[f.star].fight + F.STARS[f.star].net, 5);
    assert.equal(F.stageLevel('fight', f), 3);
    assert.equal(F.lvBadge('net', f), '🔮 신비한 문제');
    assert.equal(F.fightStart(f, 20, true, () => 0.5).marks.length, 2);
  }
});

test('📖 신비 도감 — 열린 물가만 · 만나기 전엔 만남 표시 없음 · 진짜와 전설 · 전설엔 크기를 안 적음', () => {
  assert.deepEqual(F.mythRows(null).map((m) => [m.id, m.met]), [['nessie', false]]);
  const river = { dex: { beodeulchi: { n: 1, best: 9, d: D } }, myths: { nessie: { n: 1, d: D, l: D } } };
  assert.deepEqual(F.mythRows(river).map((m) => [m.id, m.met, m.d]), [['nessie', true, D], ['spino', false, '']]);
  assert.deepEqual(F.MYTHS.filter((m) => m.real).map((m) => m.id), ['spino', 'megal']);
  for (const m of F.MYTHS) assert.equal(m.m > 0, m.real, m.id);
});

test('💬 아이 글 — 남은 수·셈 글 없음 · 두 갈래 칸이 같음', () => {
  assert.deepEqual(Object.keys(F.MYTH_SAY.line), Object.keys(F.MYTH_SAY.greet));
  for (const o of Object.values(F.MYTH_SAY)) for (const t of Object.values(o)) assert.doesNotMatch(t, /\d|남은|놓쳤|실패/);
  for (const t of Object.values(F.MYTH_SAY.greet)) assert.doesNotMatch(t, /감아|걸렸|뜰채|물고기/);
});

test('📤 하루 줄 — 만난 날만', () => {
  const d = { fishSec: 600, fishCatch: 3 };
  assert.doesNotMatch(F.lakeDayLine(d), /🔮/);
  assert.match(F.lakeDayLine({ ...d, fishMyth: 1 }), / · 🔮 신비한 생물 만남/);
  assert.match(src('js/db.js'), /'fishMyth',/);
  assert.match(src('js/upload.js'), /🔮 신비한 생물 만남 =/);
});

test('🎨 그림 — 넷 다 있고 가볍고 미리 받음 · 입 자리 왕복 · 바닥을 안 뚫음', () => {
  assert.deepEqual(Object.keys(MYTH_LOOK), F.MYTHS.map((m) => m.id));
  const H = { nessie: 598, spino: 360, sinji: 429, megal: 368 };
  for (const m of F.MYTHS) {
    const f = mythUrl(m.id).slice(2);
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)) && statSync(new URL(`../${f}`, import.meta.url)).size < 120000, f);
    assert.ok(src('sw.js').includes(`'./${f}'`), f);
    const L = MYTH_LOOK[m.id].L;
    const a = { id: m.id, L, H: (L * H[m.id]) / 960 };
    const c = mythFromMouth(a, 420, 250);
    const back = mythMouth(a, c.x, c.y);
    assert.ok(Math.abs(back.x - 420) < 1e-6 && back.y <= 250 + 1e-6);
    const low = mythFromMouth(a, 700, 900);
    assert.ok(low.y + a.H / 2 <= bottomY(low.x), m.id);
    assert.ok(mythDeepY(a, 600) + a.H / 2 <= bottomY(600));
    assert.ok(mythTopY(a) - a.H / 2 < WATER_Y - 20, '물 위로 나옴');
  }
  assert.ok(src('sw.js').includes("'./js/mythart.js'"));
});

test('🔌 잇기 — 저장된 뒤에만 카드 · 기록은 만났을 때만 · 그림을 못 읽으면 보통 물고기 · 놓아주면 치움', () => {
  const v = src('js/fishview.js');
  const l = src('js/lakeview.js');
  assert.match(src('js/xp.js'), /return houseDo\(\(p\) => lakeMythRule\(p, id, Date\.now\(\)\)\);/);
  assert.match(l, /const r = await lakeMyth\(id\); if \(r && r\.ok\) log\.put\(\{ \[FISH_MYTH\]: 1 \}\); return r;/);
  assert.match(v, /if \(f\.myth\) \{ await keepMyth\(f\); return; \}/);
  assert.match(v, /if \(art\) omen\(id, art\); else chumGo\(\);/);
  assert.match(v, /if \(ui !== me \|\| ui\.castN !== n \|\| ui\.st !== 'wait'\) return;/);
  assert.match(v, /if \(r\.ok && r\.coins > 0\)/);
  assert.match(v, /const deep = !!ui\.myth \|\| hookDeep/);
  assert.match(v, /if \(!ui\.myth && \(st === 'net' \|\| st === 'scoop'\)\) drawNet/, '뜰채 없이');
  assert.match(v, /return ui\.fish && ui\.fish\.greet \? '👋 인사' : '🎣 챔질!';/);
  // 자정 — 새날은 0부터 세고, 카드를 연 채 넘겨도 새날 정답으로 (Codex 356 P2) · 움직임 줄이기 (P3)
  const roll = v.slice(v.indexOf('function rollDay()'), v.indexOf('function leftSec()'));
  assert.match(roll, /if \(!d \|\| !ui\.day \|\| d === ui\.day\) return;[\s\S]*ui\.mythOk = 0;/);
  assert.match(v, /rollDay\(\);[^\n]*\n\s*if \(ok\) ui\.mythOk \+= 1;/);
  assert.match(v, /rollDay\(\);\n\s*let id = '';\n[^\n]*mythNow\(ui\.place, ui\.mythOk\)/);
  assert.match(v, /if \(ui\.reduce\) drawMythShadow\(ctx, a, fx,/);
  const reset = v.slice(v.indexOf('function resetFish()'), v.indexOf('function dayEnd()'));
  assert.match(reset, /ui\.myth = null;/);
});
