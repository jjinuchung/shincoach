// v444 🎮 큰 놀이판 + 📤 게임별 판 수 + 🛑 블랙박스 게임 장면 (2026-11-29 아버님 「미니게임 퀄리티가 너무 떨어진다」 → Codex 255차 →
//   기본안 「추천대로」 — 머리줄은 게임 이름 줄만 합침 · 짝 6×2 · 그림자 옆 놓기 · 끝 화면은 v445 때) — node --test tests/bigplay444.test.js
// 흐름(판 화면 동안만 is-play·is-gaming · data-game · 판마다 한 줄)은 tests/gameflow312.test.js가 진짜로 돌린다
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES } from '../js/minigame.js';
import { GAME_DAY_LISTS, GAME_TAGS, gameRoundKey, gameDayDelta, gameDayLine, gameSceneLine } from '../js/gameday.js';
import { emptyDaily, mergeDailyDelta, mergeStatRecord } from '../js/db.js';
import { usageFiles } from '../js/upload.js';
import { PLACES } from '../js/usage.js';
import { OVERLAY_KO, crashOf, crashLine, setScene, sceneLine, screenTag } from '../js/blackbox.js';

void fakeIdb;
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const T0 = 1764400000000; // 꾸민 시각 (진우 기록 아님)

// ───────────────────── 📤 게임별 판 수 (순수) ─────────────────────

test('🎮 게임 이름표는 GAMES와 같은 차례·같은 그림·같은 이름 (새 게임을 더하면 여기도) · 모든 게임이 📤 한 줄로 다시 읽힌다', () => {
  assert.deepEqual(GAME_TAGS, GAMES.map((g) => [g.id, g.emoji, g.ko]));
  assert.deepEqual(GAME_DAY_LISTS, ['gameRounds']);
  for (const [id, em, ko] of GAME_TAGS) assert.equal(gameDayLine({ gameRounds: [gameRoundKey(id, T0, 's'), gameRoundKey(id, T0, true)] }), `🎮 게임별: ${em} ${ko} 1판(끝까지 1)`, id);
});

test('🎮 판 한 줄 열쇠 — 「게임@시작 시각:표시」 s 시작 · e 끝까지(true) · q 판 도중 그만둠(false) · u 「누구랑?」에서 돌려받음 · 모르는 게임·표시·깨진 시각은 null', () => {
  assert.equal(gameRoundKey('dig', T0, true), `dig@${T0}:e`);
  assert.equal(gameRoundKey('ssok', T0 + 0.7, false), `ssok@${T0}:q`, '시각은 정수로');
  assert.equal(gameRoundKey('run', T0, 's'), `run@${T0}:s`);
  assert.equal(gameRoundKey('tug', T0, 'u'), `tug@${T0}:u`);
  for (const k of ['x', '', 'E', undefined, null, 1]) assert.equal(gameRoundKey('dig', T0, k), null, String(k));
  assert.equal(gameRoundKey('moon', T0, true), null);
  assert.equal(gameRoundKey('toString', T0, true), null, '상속 이름은 안 받는다');
  for (const t of [0, -5, NaN, Infinity, '1764400000000', null]) assert.equal(gameRoundKey('dig', t, true), null, String(t));
  assert.deepEqual(gameDayDelta('tug', T0, false), { gameRounds: [`tug@${T0}:q`] });
  assert.deepEqual(gameDayDelta('tug', T0, 's'), { gameRounds: [`tug@${T0}:s`] });
  assert.equal(gameDayDelta('moon', T0, true), null);
});

test('🎮 하루 기록 — 판마다 줄(합집합 · 같은 줄은 한 번) · 두 기기를 합쳐도 같은 판이 두 번 세지지 않음 · 옛 기록은 칸이 없을 뿐', () => {
  const D = '2026-12-02';
  const e = emptyDaily(D);
  assert.equal(e.gameRounds, undefined, '빈 하루엔 칸이 없다(목록 칸은 처음 더할 때 생긴다)');
  let d = mergeDailyDelta(e, D, gameDayDelta('dig', T0, 's'));
  d = mergeDailyDelta(d, D, gameDayDelta('dig', T0, true));
  d = mergeDailyDelta(d, D, gameDayDelta('dig', T0, true));
  d = mergeDailyDelta(d, D, gameDayDelta('ssok', T0 + 60000, false));
  assert.deepEqual(d.gameRounds, [`dig@${T0}:s`, `dig@${T0}:e`, `ssok@${T0 + 60000}:q`]);
  const m = mergeStatRecord('daily', { ...e, gamePlays: 2, gameRounds: [`dig@${T0}:s`, `dig@${T0}:e`] }, { ...e, gamePlays: 2, gameRounds: [`dig@${T0}:s`, `dig@${T0}:e`, `run@${T0 + 1}:s`] });
  assert.deepEqual([...m.gameRounds].sort(), [`dig@${T0}:e`, `dig@${T0}:s`, `run@${T0 + 1}:s`]);
  assert.equal(gameDayLine(m), '🎮 게임별: 🕳️ 디그다 잡기 1판(끝까지 1), 🏃 파트너 달리기 1판(끝까지 0), 끝 기록 없는 판 1(🏃)', '다른 기기의 끝나지 않은 판도 한 번');
});

test('🎮 📤 한 줄 — 많이 한 게임부터(같으면 GAMES 차례) · 끝까지 몇 판 · 시작만 있고 끝이 없는 판 = 「끝 기록 없는 판」(어느 게임) · 돌려받은 판은 뺌 · 줄 없는 날은 없음 · 깨진 줄은 뺌', () => {
  const k = (id, i, m) => gameRoundKey(id, T0 + i, m);
  const both = (id, i, done) => [k(id, i, 's'), k(id, i, done)];
  const d = { gamePlays: 9, gameRounds: [...both('dig', 1, true), ...both('ssok', 2, true), ...both('ssok', 3, true), ...both('throw', 4, false), k('dig', 5, 's'), k('run', 6, 's'), k('run', 6, 'u'), 'moon@1:e', 'dig@x:e', 'dig@1:z', 7] };
  assert.equal(gameDayLine(d), '🎮 게임별: 🕳️ 디그다 잡기 2판(끝까지 1), 🌀 쏙쏙! 파트너 모험 2판(끝까지 2), 🎯 몬스터볼 던지기 1판(끝까지 0), 끝 기록 없는 판 1(🕳️)');
  assert.equal(gameDayLine({ gameRounds: [k('run', 1, 's')] }), '🎮 게임별: 🏃 파트너 달리기 1판(끝까지 0), 끝 기록 없는 판 1(🏃)', '그날 첫 판에서 꺼져도 보인다(🔍 Codex 256차 P2)');
  assert.equal(gameDayLine({ gameRounds: [k('run', 1, true)] }), '🎮 게임별: 🏃 파트너 달리기 1판(끝까지 1)', '시작 줄이 빠진 판(저장 실패)도 끝 줄로 셈');
  assert.equal(gameDayLine({ gamePlays: 5, gameRounds: [...both('run', 1, true), ...both('run', 2, true)] }), '🎮 게임별: 🏃 파트너 달리기 2판(끝까지 2)', '판 수(gamePlays)와 견주지 않는다 — v444로 바꾼 날 앞 판이 「끝 기록 없는 판」이 되지 않게');
  assert.equal(gameDayLine({ gameRounds: [...both('run', 1, true), k('run', 1, true)] }), '🎮 게임별: 🏃 파트너 달리기 1판(끝까지 1)', '같은 줄은 한 번');
  assert.equal(gameDayLine({ gameRounds: [k('tug', 1, 's'), k('tug', 1, 'u')] }), '', '돌려받은 판만이면 없음');
  assert.equal(gameDayLine({ gameRounds: [k('run', 1, 's'), k('sort', 2, 's'), k('dig', 3, 's')] }), '🎮 게임별: 🕳️ 디그다 잡기 1판(끝까지 0), 🏃 파트너 달리기 1판(끝까지 0), 🔀 타입 나누기 1판(끝까지 0), 끝 기록 없는 판 3(🕳️🏃🔀)', '어느 게임인지는 GAMES 차례');
  assert.equal(gameDayLine({ gamePlays: 3 }), '', '옛 판 날(줄 없음)엔 통째로 없음');
  assert.equal(gameDayLine({ gameRounds: ['moon@1:e'] }), '', '알아볼 줄이 하나도 없으면 없음');
  assert.equal(gameDayLine(null), '');
  assert.equal(gameDayLine({ gameRounds: 'dig@1:e' }), '');
  // 깨진 시각 — 0 · 앞자리 0 · 안전한 정수를 넘는 값은 판으로 안 센다(같은 판이 둘로 갈리지 않게 · 🔍 Codex 257차 P3)
  assert.equal(gameDayLine({ gameRounds: ['dig@0:s', `dig@0${T0}:s`, 'dig@99999999999999999999:s', k('dig', 1, 's'), k('dig', 1, true)] }), '🎮 게임별: 🕳️ 디그다 잡기 1판(끝까지 1)');
});

test('🎮 📤 하루 글 — 🎮·🌀 줄 뒤 🌿 앞 · 안 한 날은 없음 · 읽는 법 한 줄 (이웃 차례 시험 335·440은 그대로)', () => {
  const D = '2026-12-02';
  const k = (id, i, m) => gameRoundKey(id, T0 + i, m);
  const day = { ...emptyDaily(D), gamePlays: 3, ssokPlays: 1, ssokLands: ['grass'], calmSec: 120, gameRounds: [k('ssok', 0, 's'), k('ssok', 0, true), k('pair', 1, 's'), k('pair', 1, true), k('run', 9, 's')] };
  const txt = usageFiles([day, { ...emptyDaily('2026-12-01'), gamePlays: 2 }], D, PLACES)[0].text;
  const line = txt.split('\n').find((l) => l.startsWith('- 12-02'));
  assert.ok(line.includes('🎮 게임 3판 · 🌀 쏙쏙 1판(🏅 0) · 다녀온 땅 🌿 · 🎮 게임별: 🏃 파트너 달리기 1판(끝까지 0), 🃏 포켓몬 짝 맞추기 1판(끝까지 1), 🌀 쏙쏙! 파트너 모험 1판(끝까지 1), 끝 기록 없는 판 1(🏃) · 🌿 잔잔한 음악'), line);
  assert.ok(!txt.split('\n').find((l) => l.startsWith('- 12-01')).includes('게임별'), '줄 없는 날');
  assert.ok(txt.includes('- 🎮 게임별 = 그날 판마다 무슨 게임을 했나(v444부터'), '읽는 법');
  assert.ok(txt.includes('끝 기록 없는 판 = 시작 줄만 있고 끝 줄이 없는 판'), '읽는 법 — 시작 줄로 가른다');
});

// ───────────────────── 🛑 블랙박스 (순수) ─────────────────────

test('🛑 게임기 창 이름 · 집보다 앞 · 화면 크기·배율 꼬리표 · 줄에 「화면」 · 없거나 깨지면 그 조각 없음', () => {
  const ids = OVERLAY_KO.map(([id]) => id);
  assert.ok(ids.includes('game') && ids.indexOf('game') < ids.indexOf('house'), '게임기는 집 위에 뜬다');
  assert.equal(OVERLAY_KO.find(([id]) => id === 'game')[1], '🎮 게임기');
  assert.equal(screenTag(1024, 600, 1.5), '1024×600 ×1.5');
  assert.equal(screenTag(1024.4, 640, 2), '1024×640 ×2');
  assert.equal(screenTag(1024, 600, 1.33333), '1024×600 ×1.33');
  assert.equal(screenTag(1024, 600, 0), '1024×600');
  assert.equal(screenTag(0, 600, 1), '');
  assert.equal(screenTag('x', 600, 1), '');
  assert.equal(screenTag(Infinity, 600, 1), '', '끝없는 값은 안 받는다(🔍 Codex 256차)');
  assert.equal(screenTag(1024, 600, Infinity), '1024×600');
  const at = new Date(2026, 11, 2, 19, 5).getTime();
  const ev = crashOf({ t0: at - 180000, at, vis: 1, view: 'home', over: ['game', 'house'], scene: '🏃 파트너 달리기 판 중', scr: '1024×600 ×1.5', ver: 'v444' });
  assert.equal(crashLine(ev), '- 12-02 19:05 · 보던 중 꺼짐 · 🏠 홈 · 🎮 게임기 · 🏡 집 · 🏃 파트너 달리기 판 중 · 연 지 3분 · 화면 1024×600 ×1.5 · v444');
  const old = crashOf({ t0: at, at, vis: 1, view: 'home', ver: 'v443' });
  assert.equal('scr' in old, false, '옛 박동엔 칸을 안 만든다');
  assert.ok(!crashLine(old).includes('화면 '));
  assert.doesNotThrow(() => crashLine({ at, kind: 'fg', scr: 7 }));
  assert.equal(crashOf({ t0: at, at, vis: 1, view: 'home', scr: 'x'.repeat(99) }).scr.length, 24, '길이 끝');
});

test('🛑 장면 한 줄 — 화면과 떠 있는 창들이 건 줄을 차례로 · 빈 줄은 뺌 · 80자', () => {
  setScene('t444v', () => '');
  setScene('t444g', () => '🎮 고르기');
  setScene('t444x', () => { throw new Error('boom'); });
  assert.equal(sceneLine(['t444v', 'none', 't444g', 't444x']), '🎮 고르기');
  setScene('t444v', () => '🎹 「산책」');
  assert.equal(sceneLine(['t444v', 't444g']), '🎹 「산책」 · 🎮 고르기');
  setScene('t444v', () => 'ㄱ'.repeat(75));
  assert.equal(sceneLine(['t444v', 't444g']).length, 80);
  assert.equal(sceneLine(null), '');
  const bb = read('js/blackbox.js');
  assert.match(bb, /const scene = sceneLine\(\[view, \.\.\.beat\.over\]\);/, '박동은 화면 + 떠 있는 창의 줄');
  assert.match(bb, /const scr = typeof window !== 'undefined' \? screenTag\(window\.innerWidth, window\.innerHeight, window\.devicePixelRatio\) : '';[^\n]*\n\s+if \(scr\) beat\.scr = scr;/, '박동에 화면 크기(창 너비×높이 ×배율 · 없으면 칸 없음 — 실제 박동은 music407이 돌린다)');
});

test('🛑 게임기 장면 말 — 고르기 · 판 중(게임 이름) · 끝 화면 · 모르는 게임', () => {
  assert.equal(gameSceneLine('pick', ''), '🎮 고르기');
  assert.equal(gameSceneLine('play', 'run'), '🏃 파트너 달리기 판 중');
  assert.equal(gameSceneLine('result', 'ssok'), '🌀 쏙쏙! 파트너 모험 끝 화면');
  assert.equal(gameSceneLine('play', 'moon'), '🎮 판 중');
  assert.equal(gameSceneLine('result', ''), '🎮 끝 화면');
});

// ───────────────────── 🔗 잇기 (출처 글) ─────────────────────

test('🔗 게임기: 큰 판은 wideCard 한 곳에서(판 화면 동안만 · 고르기 목록 스크롤은 맨 위로) · 판 크기는 R.run 앞 · 판마다 한 줄은 돌려준 판 뒤 · 장면 걸기', () => {
  const gv = read('js/gameview.js');
  const wide = gv.slice(gv.indexOf('function wideCard(on) {'), gv.indexOf('\n}\n', gv.indexOf('function wideCard(on) {')));
  assert.match(wide, /const play = !!\(ui\.open && ui\.view === 'play'\);/);
  assert.match(wide, /ui\.box\.classList\.toggle\('is-play', play\)/);
  assert.match(wide, /document\.body\.classList\.toggle\('is-gaming', play\)/);
  assert.match(wide, /card\.scrollTop = 0/);
  const i = (s) => { const n = gv.indexOf(s); assert.ok(n > 0, s); return n; };
  assert.ok(i('b.appendChild(stage);') < i('stage.dataset.game = id;'), '판에 게임 이름');
  assert.ok(i('stage.dataset.game = id;') < i('const run = R.run(stage,'), '크기는 판이 재기 전에');
  assert.ok(i('const t0 = Date.now();') < i('const run = R.run(stage,'));
  assert.ok(i("tune = g.quiet ? 0 : gameMusicStart(") < i("gameDayDelta(id, t0, 's')") && i("gameDayDelta(id, t0, 's')") < i('const res = await run.done;'), '시작 줄은 판이 시작된 뒤 · 기다리지 않음');
  assert.match(gv, /const sd = gameDayDelta\(id, t0, 's'\);\n\s+if \(sd\) applyDailyDelta\(day, sd\)\.then\(/, '시작 줄은 await 없이(판 시작을 늦추지 않게)');
  const unplayed = gv.slice(i('if (res && res.unplayed) {'), gv.indexOf('\n    }\n', i('if (res && res.unplayed) {')));
  assert.ok(unplayed.indexOf('await giveBack();') < unplayed.indexOf("gameDayDelta(id, t0, 'u')"), '돌려받은 판은 u 줄(📤에서 뺌)');
  assert.ok(i("if (res && res.unplayed) {") < i('gameDayDelta(id, t0, !res.quit || !!res.land)'), '돌려준 판은 끝 줄 없음');
  assert.ok(i('sum.played += 1;') < i('gameDayDelta(id, t0, !res.quit || !!res.land)'), '정산하는 판만');
  assert.ok(i('gameDayDelta(id, t0, !res.quit || !!res.land)') < i('    let end = null;\n    try { end = await gameEnd('), '닫혔어도 적는다(정산과 같게 · live 확인보다 앞)');
  assert.match(gv, /ui\.game = id;\n\s+ui\.view = 'play';/);
  assert.match(gv, /setScene\('game', \(\) => \(ui\.open \? gameSceneLine\(ui\.view, ui\.game\) : ''\)\);/);
  const db = read('js/db.js');
  assert.match(db, /\.\.\.SSOK_DAY_LISTS, \.\.\.GAME_DAY_LISTS,/, '하루 목록 칸');
  const sw = read('sw.js');
  assert.ok(sw.includes("'./js/gameday.js'"));
  const swv = Number((sw.match(/const CACHE_VERSION = 'v(\d+)';/) || [])[1]);
  const apv = Number((read('js/version.js').match(/export const APP_VERSION = 'v(\d+)';/) || [])[1]);
  assert.ok(swv >= 444 && swv === apv, `판 ${swv} · ${apv}`);
});

test('🔗 던지기 끌기 끝은 칸(판 크기에 맞춤 — 지금 399에서 약 60px 그대로) · 그림자 +1은 CSS 자리값', () => {
  const th = read('js/gamethrow.js');
  assert.ok(!th.includes('DRAG_MAX_PX'), '고정 px 없음');
  assert.match(th, /const DRAG_MAX_U = 15;/);
  assert.match(th, /const max = DRAG_MAX_U \* unit;\n\s+if \(len > max\) \{ dx = \(dx \/ len\) \* max; dy = \(dy \/ len\) \* max; \}/);
  const sh = read('js/gameshadow.js');
  assert.match(sh, /f\.style\.left = 'var\(--gs-fly-x, 50%\)';/);
});

// ───────────────────── 🎨 CSS ─────────────────────

const css = read('css/style.css').replace(/\/\*[\s\S]*?\*\//g, ''); // 주석은 빼고 읽는다(선택자 앞에 붙어 잡히지 않게)
/** 선택자에 needle이 든 규칙들 { sel, body } (@media 안 것도) */
function rulesWith(needle) {
  const out = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(css))) if (m[1].includes(needle)) out.push({ sel: m[1].trim(), body: m[2] });
  return out;
}

test('🎨 16개 모두 판 크기 칸 · 큰 판 규칙엔 움직임 없음(재는 게임 아홉) · 집은 visibility로만(sizeRoom) · 원래 줄은 남김', () => {
  for (const g of GAMES) assert.ok(css.includes(`.gm-stage[data-game="${g.id}"]`), `${g.id} 칸 없음 — 기본 1.05로 작게 나온다`);
  const big = [...rulesWith('.gm.is-play'), ...rulesWith('.gm-stage[data-game'), ...rulesWith('body.is-gaming')];
  assert.ok(big.length >= 10);
  for (const r of big) assert.ok(!/transition|animation(?!-play-state: paused)/.test(r.body), `${r.sel} — 판 크기에 움직임 금지`);
  const g = rulesWith('body.is-gaming');
  assert.equal(g.length, 2);
  const hide = g.find((r) => /visibility/.test(r.body));
  assert.match(hide.body, /visibility: hidden/);
  for (const r of g) assert.ok(!/display/.test(r.body), 'display:none은 안 됨(houseview sizeRoom clientWidth)');
  const pause = g.find((r) => /animation-play-state/.test(r.body));
  assert.match(pause.body, /^\s*animation-play-state: paused;\s*$/, '숨긴 홈·집의 끝없는 움직임은 멈춤(🔍 Codex 256차 P3)');
  for (const sel of ['body.is-gaming > .view *', 'body.is-gaming > #house *', 'body.is-gaming > .view *::before', 'body.is-gaming > #house *::after']) assert.ok(pause.sel.includes(sel), sel);
  assert.ok(!/#game/.test(pause.sel), '게임기는 멈추지 않음');
  assert.ok(css.includes('.gm-card.is-wide .gm-stage { max-width: calc((100vh - 220px) * 2); }'));
  assert.ok(css.includes('.gm-stage { width: 100%; max-width: calc((100vh - 220px) * 1.05); justify-self: center; }'));
  assert.ok(!/\.gm\.is-play \.gs[ .{]/.test(css), '그림자 전용은 data-game으로(.gs는 쏙쏙 뿌리에도 있다)');
});

/** 가로 화면 덩이들(@media (min-aspect-ratio: 4/3) { … 줄 맨 앞 } ) 안쪽 글 */
const LAND = '@media (min-aspect-ratio: 4/3) {';
function landBlocks() {
  const out = [];
  for (let i = css.indexOf(LAND); i >= 0; i = css.indexOf(LAND, i + 1)) out.push(css.slice(i + LAND.length, css.indexOf('\n}', i)));
  return out;
}
/** 게임마다 판 폭 (px) — CSS 칸으로 셈 · 가로 화면이면 가로 덩이 안 것이 이긴다(뒤에 있음) */
function stageW(id, W, H) {
  const vars = {};
  const own = (sel) => sel.split(',').some((s) => s.trim() === `.gm-stage[data-game="${id}"]`);
  const take = (text) => {
    for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!own(m[1])) continue;
      for (const [, k, v] of m[2].matchAll(/--gm-(rest|ar|add):\s*([\d.]+)(?:px)?/g)) vars[k] = Number(v);
    }
  };
  let plain = css;
  for (const b of landBlocks()) plain = plain.replace(b, '');
  take(plain);
  if (W / H >= 4 / 3) for (const b of landBlocks()) take(b);
  assert.ok(vars.rest > 0 && vars.ar > 0, `${id} 칸 ${JSON.stringify(vars)}`);
  return Math.min(W - 48, (H - vars.rest) * vars.ar + (vars.add || 0));
}

test('🎨 판 폭 — 1024×600·1024×640에서 모두 지금보다 크고(넓은 둘은 760보다) · 액션 셋은 700 넘게 · 화면 폭을 넘지 않음', () => {
  for (const [W, H] of [[1024, 600], [1024, 640]]) {
    for (const g of GAMES) {
      const now = g.wide ? (H - 220) * 2 : (H - 220) * 1.05;
      const w = stageW(g.id, W, H);
      assert.ok(w > now * 1.1, `${g.id} ${W}×${H} ${Math.round(w)} ≤ 지금 ${Math.round(now)}`);
    }
    for (const id of ['run', 'adv', 'ssok']) assert.ok(stageW(id, W, H) >= 700, `${id} ${W}×${H}`);
    for (const id of ['pair', 'shadow']) assert.ok(stageW(id, W, H) >= 900, `${id} ${W}×${H} — 가로 화면은 6×2·옆 놓기라 거의 화면 폭`);
  }
  let plain = css;
  for (const b of landBlocks()) plain = plain.replace(b, '');
  assert.ok(!/data-game="pair"\] \.gp-grid \{[^}]*repeat\(6/.test(plain), '짝 6열은 가로 화면에서만');
  assert.ok(!/data-game="shadow"\][^{]*\{[^}]*(--gm-add|190px|--gs-fly-x)/.test(plain), '그림자 옆 놓기는 가로 화면에서만');
  // stageW가 흉내 내는 전제 — 카드는 화면 폭 · 좌우 24 · 바깥 여백 0 (W − 48)
  const cardR = rulesWith('.gm.is-play .gm-card').find((r) => r.sel === '.gm.is-play .gm-card');
  assert.ok(cardR && /width: 100%;[^}]*padding: 4px 24px 6px;/.test(cardR.body), '카드 폭 = 화면 폭 − 48');
  assert.ok(css.includes('.gm.is-play { padding: 0;'), '바깥 여백 0');
  assert.ok(css.includes('.gm.is-play .gm-card .gm-stage { max-width: calc((100vh - var(--gm-rest, 150px)) * var(--gm-ar, 1.05) + var(--gm-add, 0px)); max-width: calc((100dvh - var(--gm-rest, 150px)) * var(--gm-ar, 1.05) + var(--gm-add, 0px)); }'), '판 폭 식 — stageW와 같은 식');
});

test('🎨 판이 커지면 어색해지는 넷 — 🧠 칸 넷 폭(판 칸과 같은 셈) · 🔀 상자 높이 비율 · 🎣 「내 막대」 물고기 · (🎯 던지기는 JS)', () => {
  const rest = Number((/\.gm-stage\[data-game="simon"\] \{ --gm-rest: (\d+)px;/.exec(css) || [])[1]);
  assert.ok(rest > 0);
  assert.ok(css.includes(`.gm.is-play .gc-grid { width: min(100%, calc((100vh - ${rest}px) * 1.15)); width: min(100%, calc((100dvh - ${rest}px) * 1.15)); }`), '칸 넷 폭은 판 칸과 같은 높이 몫으로');
  assert.ok(css.includes('.gm-stage[data-game="sort"] .gk-boxes { height: 18.6%; }'));
  assert.ok(css.includes('.gm-stage[data-game="sort"] .gk-box { min-height: 0; }'));
  assert.match(css, /\.gm-stage\[data-game="sort"\] \.gk-name \{ font-size: clamp\(0\.8rem, 3\.2cqw, [\d.]+rem\); \}/, '카드 이름 글자도 판 폭에 맞춰 — 카드 높이(칸)가 그대로라 상자에 닿는다');
  assert.match(css, /\.gm-stage\[data-game="fish"\] \.gf-bar \{ font-size: clamp\(1\.2rem, [\d.]+cqw, [\d.]+rem\); \}/);
  assert.ok(css.includes('.gm.is-play .gm-play-title { position: absolute;'), '게임 이름은 머리줄 자리로');
  assert.ok(css.includes('.gm.is-play .gm-title { visibility: hidden; }'), '「🎮 게임기」는 자리만 남김(✕가 안 밀리게)');
});

test('🎨 짝 6×2 · 그림자 옆 놓기는 가로 화면에서만 · 그림자 +1·배너는 그림 가운데 · 글·배너는 판 폭에 맞춰(지금 넓은 🖼️·🔍와 크기를 따로 정한 꼴은 빼고)', () => {
  const land = landBlocks().join('\n');
  assert.match(land, /\.gm-stage\[data-game="pair"\] \.gp-grid \{ grid-template-columns: repeat\(6, minmax\(0, 1fr\)\); \}/);
  assert.match(land, /\.gm-stage\[data-game="shadow"\] \.gd\.gs \{[^}]*grid-template-columns: minmax\(0, 1fr\) 190px;[^}]*--gs-fly-x: calc\(50% - 99px\);/);
  assert.match(land, /\.gm-stage\[data-game="shadow"\] \.gd-banner \{ left: calc\(50% - 99px\); \}/);
  assert.match(css, /\.gm-stage\[data-game\] \{ container-type: inline-size; \}/);
  const fly = rulesWith(':not(.gk-say)').filter((r) => r.sel.startsWith('.gm-stage[data-game]'));
  assert.ok(fly.length >= 2);
  for (const r of fly) {
    assert.ok(r.sel.includes(':not([data-game="jig"]):not([data-game="diff"])'), r.sel);
    for (const c of ['is-blast', 'is-roll', 'gk-say']) assert.ok(r.sel.includes(`:not(.${c})`), `${r.sel} — ${c}`);
    assert.match(r.body, /font-size: clamp\(/);
  }
});
