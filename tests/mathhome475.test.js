// 🏠 v475 수학 첫 화면 정리 (시안 「추천대로」) — ☀️ 큰 카드 말풍선 · 놀이 작은 칸 상 그림 · ✨ 칩 · 칸에서 뺀 규칙 줄 · 📒 접는 칸 · 📤 연 수
import { fakeIdb } from './fakeidb.js'; // ★ db.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HOME_SAY, homeSay, quickPrize, stonePrize, bonusChip, quickRule, pokeRule, homeTile } from '../js/mathhome.js';
import { quickPlayed, pokePlayed, foldReport, mathReportText } from '../js/mathprog.js';
import { emptyMath } from '../js/db.js';

void fakeIdb;
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const body = (src, head) => { const i = src.indexOf(head); assert.ok(i >= 0, head); return src.slice(i, src.indexOf('\n}\n', i)); };
const T = '2026-12-22';

test('☀️ 말풍선: 날마다 돌아가며 이레에 한 바퀴 · 📬 답장 > 완주 > 다시 시작 판 · 셈 문구 없음', () => {
  const days = ['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28'];
  const said = days.map((day) => homeSay({ day }));
  assert.equal(new Set(said).size, HOME_SAY.length, '이레 동안 같은 말이 겹치지 않는다');
  assert.equal(homeSay({ day: '2026-12-29' }), said[0], '여드레째 다시 처음');
  assert.equal(homeSay({ day: T }), homeSay({ day: T }), '같은 날은 같은 말');
  assert.equal(homeSay({ day: T, comeback: true }), '오늘은 이것 하나면 ☀️ 끝!');
  assert.equal(homeSay({ day: T, done: true, comeback: true }), '오늘도 멋졌어!', '완주가 다시 시작 판보다 먼저');
  assert.equal(homeSay({ day: T, unread: true, done: true }), '아빠 답장이 왔어!', '📬가 가장 먼저');
  assert.ok(HOME_SAY.includes(homeSay({ day: 'garbage' })), '날짜를 못 읽어도 말은 나온다');
  assert.ok(HOME_SAY.includes(homeSay()), '아무것도 안 줘도');
  for (const s of [...HOME_SAY, '아빠 답장이 왔어!', '오늘도 멋졌어!']) assert.ok(!/\d|남은|남았|번째|몇 번/.test(s), s);
});

test('놀이 칸 상 그림 줄: ⚡·🐾 「다 맞히면 🎯」→「한 판 더」→「지금은 연습」 · 🧩·🕵️ 받을 것 그림(🎯는 기회가 있을 때만) · 셈 문구 없음', () => {
  assert.equal(quickPrize(true, false), '다 맞히면 🎯');
  assert.equal(quickPrize(true, true), '다 맞히면 🎯', '오늘 했어도 🎯가 남았으면 🎯');
  assert.equal(quickPrize(false, true), '한 판 더');
  assert.equal(quickPrize(false, false), '지금은 연습', '🐾로 🎯를 다 받아 ⚡ 칸은 연습');
  assert.equal(stonePrize(0, { won: false, left: true }), '💰 · 🎯 · 🔷');
  assert.equal(stonePrize(0, { won: false, left: false }), '💰 · 🔷', '🎯 기회가 지났으면 🎯 그림을 약속하지 않는다');
  assert.equal(stonePrize(0, undefined), '💰 · 🔷');
  assert.equal(stonePrize(1, { won: false, left: true }), '한 판 더');
  assert.equal(stonePrize(2, { won: true, left: false }), '한 판 더');
  for (const s of [quickPrize(true, 0), quickPrize(false, 1), quickPrize(false, 0), stonePrize(0, { left: true }), stonePrize(1)]) assert.ok(!/\d|남은|남았|번째/.test(s), s);
});

test('✨ 보너스 칩: 받았으면 받았다고 · 기회가 남았으면 「처음에 잘 맞히면」 · 지났으면 내일', () => {
  assert.equal(bonusChip({ won: true, left: false }, '🔵 슈퍼볼 2개'), '✅ 보너스 🔵 슈퍼볼 2개 받았어요');
  assert.equal(bonusChip({ won: false, left: true }, '🔵 슈퍼볼 2개'), '✨ 처음에 잘 맞히면 🔵 슈퍼볼 2개');
  assert.equal(bonusChip({ won: false, left: false }, '💰 20'), '✨ 보너스 💰 20 — 내일 또 기회가 있어요');
  assert.equal(bonusChip(null, 'X'), '✨ 보너스 X — 내일 또 기회가 있어요');
});

test('칸에서 뺀 규칙 줄: ⚡·🐾 첫 문제 위 · 🎯가 남았을 때와 다 받았을 때 (예전 사다리 단추 아래 글 그대로)', () => {
  assert.equal(quickRule(true), '배운 것에서 3문제 — 다 맞히면 🎯 포켓몬 잡기!');
  assert.equal(quickRule(false), '오늘 🎯는 다 받았어요 — 지금은 연습이에요 (⚡💰)');
  assert.equal(pokeRule(true), '내 포켓몬의 진짜 도감 숫자로 5문제 — 다 맞히면 🎯 포켓몬 잡기!');
  assert.equal(pokeRule(false), '내 포켓몬의 진짜 도감 숫자로 5문제 — 오늘 🎯는 다 받았어요, 지금은 연습이에요');
});

test('⚡·🐾 오늘 한 판 했나: 오늘 장부만 · 다른 날은 아님 · 시계가 뒤로면 했다고 본다', () => {
  assert.equal(quickPlayed(emptyMath(), T), false);
  assert.equal(quickPlayed({ quick: { d: T, n: 1, c: 0 } }, T), true);
  assert.equal(quickPlayed({ quick: { d: T, n: 0, c: 0 } }, T), false);
  assert.equal(quickPlayed({ quick: { d: '2026-12-21', n: 3, c: 3 } }, T), false, '어제 판은 오늘이 아니다');
  assert.equal(quickPlayed({ quick: { d: '2026-12-23', n: 0, c: 0 } }, T), true, '시계가 뒤로 — quickToday와 같게');
  assert.equal(quickPlayed({ quick: 'x' }, T), false);
  assert.equal(pokePlayed(emptyMath(), T), false);
  assert.equal(pokePlayed({ poke: { d: T, n: 2 } }, T), true);
  assert.equal(pokePlayed({ poke: { d: '2026-12-20', n: 2 } }, T), false);
  assert.equal(pokePlayed({ poke: { d: '2026-12-24', n: 0 } }, T), true);
  assert.equal(pokePlayed(null, T), false);
});

test('작은 칸 DOM: 큰 그림·이름·상 그림 · 오늘 했으면 ✅ 오늘과 is-done · 예전 단추 이름 그대로 · 누르면 onClick', () => {
  const made = [];
  const mk = (tag) => {
    const e = { tag, className: '', textContent: '', children: [], attrs: {}, on: {}, type: '' };
    e.appendChild = (c) => { e.children.push(c); return c; };
    e.setAttribute = (k, v) => { e.attrs[k] = String(v); };
    e.addEventListener = (k, f) => { e.on[k] = f; };
    made.push(e);
    return e;
  };
  const old = globalThis.document;
  globalThis.document = { createElement: mk };
  try {
    let n = 0;
    const b = homeTile({ cls: 'mpz-btn', icon: '🧩', name: '수학 퍼즐', prize: '💰 · 🎯 · 🔷', onClick: () => { n += 1; } });
    assert.equal(b.tag, 'button');
    assert.equal(b.type, 'button');
    assert.equal(b.className, 'mh-tile mpz-btn');
    assert.deepEqual(b.children.map((c) => [c.className, c.textContent]), [['mh-tile-icon', '🧩'], ['mh-tile-name', '수학 퍼즐'], ['mh-tile-prize', '💰 · 🎯 · 🔷']]);
    assert.equal(b.children[0].attrs['aria-hidden'], 'true', '큰 그림은 읽지 않는다');
    b.on.click();
    assert.equal(n, 1);
    const d = homeTile({ cls: 'dtv-btn', icon: '🕵️', name: '나옹의 숙제', prize: '한 판 더', done: true, onClick: () => {} });
    assert.equal(d.className, 'mh-tile dtv-btn is-done');
    assert.deepEqual([d.children[0].className, d.children[0].textContent], ['mh-tile-done', '✅ 오늘']);
  } finally {
    globalThis.document = old;
  }
});

test('📤 📒 접는 칸 줄: 오늘부터 7일 연 수·연 날 · 그 밖의 날은 안 셈 · 하루 기록이 있을 때만 수학 요약에', () => {
  const days = [
    { date: '2026-12-22', mathFolds: 2 },
    { date: '2026-12-20', mathFolds: 1 },
    { date: '2026-12-18', mathFolds: 0 },
    { date: '2026-12-15', mathFolds: 5 }, // 8일 전 — 안 셈
    { date: '2026-12-23', mathFolds: 4 }, // 내일 — 안 셈
    { date: '2026-12-19', mathFolds: 'x' },
    null,
  ];
  const line = foldReport(days, T);
  assert.equal(line, '📒 수학 첫 화면 접는 칸(🎯 도전 · 💎 스페셜 — v475부터 접어 둠 · 최근 7일): 연 수 3 · 연 날 2');
  assert.match(foldReport([], T), /연 수 0 · 연 날 0$/);
  assert.match(foldReport(undefined, T), /연 수 0 · 연 날 0$/);
  assert.ok(mathReportText(emptyMath(), T, days).includes(line), '📤 수학 요약');
  assert.ok(!mathReportText(emptyMath(), T).includes('📒 수학 첫 화면'), '📊(하루 기록 없음)에는 없음');
  assert.ok(read('js/db.js').includes("  'mathFolds', // 📒"), 'DAILY_SUMS — 백업 병합은 큰 쪽');
});

test('첫 화면 배선: 📬 → 🎯 → ☀️ 큰 카드 → 🎈 작은 칸 → 🎟️ → 📌 → 📒 접는 칸 · 그 아래 🧗 사다리 카드 · ☀️ 단추 규칙 그대로', () => {
  const m = read('js/math.js');
  const lad = body(m, 'function renderLadder(state) {');
  const at = (s) => { const i = lad.indexOf(s); assert.ok(i >= 0, s); return i; };
  const order = [
    "const head = el('section', 'math-card mh-home');",
    'const unread = unreadAsks(state);',
    'const pend = pendingThrows(state);',
    'if (sun) head.appendChild(sunCard(state, preview, today, unread.length > 0));',
    'head.appendChild(tilesEl([quickButton(state, today), pokeButton(puzzleCtx()), puzzleButton(puzzleCtx()), detectButton(detectCtx())]));',
    "const tk = el('div', 'mh-ticket');",
    "const moreHead = el('div', 'mh-label', '📌 오늘 더 해 볼 것');",
    'head.appendChild(foldEl(state, true));',
    'm.appendChild(head);',
    "const lad = el('section', 'math-card math-strand');",
    "lad.appendChild(el('h2', '', '🧗 개념 사다리'));",
    'm.appendChild(lad);',
  ];
  for (let k = 1; k < order.length; k++) assert.ok(at(order[k - 1]) < at(order[k]), `${order[k - 1]} → ${order[k]}`);
  assert.ok(lad.includes("sw.addEventListener('click', () => renderStemPicker(state));"), '🌳 다른 줄기는 사다리 카드 머리');
  assert.ok(lad.includes('if (!moreN) moreHead.remove();') && lad.includes('if (more.children.length) head.appendChild(more);'), '📌는 할 것이 있을 때만 머리');
  assert.ok(!lad.includes("'💎 스페셜 문제") && !lad.includes('addChalButtons('), '🎯·💎는 접는 칸 안으로');
  const sc = body(m, 'function sunCard(state, preview, today, locked) {');
  assert.ok(sc.includes('if (locked) db.disabled = true;') && sc.includes("db.addEventListener('click', () => guardStart('math', () => startDaily('ladder')));"), '📬를 읽어야 열림 · ⏳ · 누른 곳 ladder');
  assert.ok(sc.includes('if (pal) pic.appendChild(monFigure(\'mh-pal\', pal));') && sc.includes('const pal = joyPal();'), '파트너 그림 (없으면 CSS ☀️)');
  assert.ok(sc.includes("homeSay({ day: today, done: dn, unread: locked, comeback: !!preview.comeback })"));
  assert.ok(sc.includes("if (egg) { const pg = eggProgress(egg); chips.appendChild(el('span', 'mh-chip', `🥚 수학 알 ${pg.done}/${pg.need}일`)); }") && !sc.includes('일 더'), '🥚 칩 — 며칠 더는 뺌');
  assert.ok(!/남은|남았|번째|몇 번|일 더\)/.test(sc), '☀️ 카드에 셈 문구 없음');
  const fd = body(m, 'function foldEl(state, withSpecial) {');
  assert.ok(fd.includes('body.hidden = !ui.fold;') && fd.includes("t.setAttribute('aria-expanded', String(ui.fold));") && fd.includes("t.setAttribute('aria-controls', body.id);"), '접힘·펼침을 읽어 준다');
  assert.ok(fd.includes('ui.fold = !ui.fold;\n    if (ui.fold) noteSun({ mathFolds: 1 });'), '📤 — 열 때만 센다');
  assert.ok(fd.includes('if (withSpecial) specialEl(state, body);') && fd.includes('if (!withSpecial) box.hidden = true;') && fd.includes('if (sets.length) box.hidden = false;'), '줄기 고르기는 🎯 자료를 받아야 보인다');
  assert.ok(fd.includes('`🏅 ${badgesOf(state, BADGE_NEED).length}/${SP_KINDS.length}`'), '접힌 줄 — 모은 배지');
  assert.ok(m.includes("  fold: false, // 📒"), '열어 둔 것은 이 창에서만');
  assert.ok(body(m, 'function addChalButtons(box, onSets = null) {').includes('if (onSets) onSets(setsOf(data));'));
  const sp = body(m, 'function specialEl(state, box) {');
  assert.ok(sp.includes("guardStart('math', () => startSpecial())") && sp.includes('specialNote(state)') && sp.includes("el('div', 'math-badges')"), '💎 단추·안내·배지는 그대로 접는 칸 안');
  const pk = body(m, 'function renderStemPicker(state) {');
  assert.ok(pk.includes('card.appendChild(tilesEl([pokeButton(puzzleCtx()), puzzleButton(puzzleCtx()), detectButton(detectCtx())]));') && pk.includes('card.appendChild(foldEl(state, false));'), '🌳 줄기 고르기도 같은 작은 칸·접는 칸');
  assert.ok(lad.includes("row('math-review-btn', '🔁 오늘 다시 확인하기', () => guardStart('math', () => startRound(due[0], 'review')));"));
  assert.ok(lad.includes("bb.className = 'mh-row math-bridge-btn';") && lad.includes('more.appendChild(arrow(bb));'), '📚 다리도 얇은 줄');
  assert.ok(lad.includes("row('math-notes-btn', '🤔 틀렸던 유형 다시 풀기', () => guardStart('math', () => startNotesRound(notesDue)));"));
});

test('칸에서 뺀 규칙 줄은 각 놀이 첫 화면 맨 위 — 판을 연 때의 것 · 첫 문제에서만', () => {
  const m = read('js/math.js');
  assert.ok(body(m, 'function startQuickRound() {').includes("phase: 'q', rule };"));
  assert.ok(m.includes("  if (r.mode === 'quick' && r.at === 0 && r.rule) card.appendChild(el('p', 'math-practice-note mh-rule', r.rule));"));
  const qb = body(m, 'function quickButton(state, today) {');
  assert.ok(qb.includes('if (quickPlan(state, 0).length < QUICK.n) return null;'), '낼 칸이 셋 있을 때만 (그대로)');
  assert.ok(qb.includes("cls: 'math-quick-btn'") && qb.includes("onClick: () => guardStart('math', () => startQuickRound())"));
  const pk = read('js/mathpokeview.js');
  assert.ok(pk.includes('const rule = pokeRule(quickLeft(ctx.getState() || {}, todayKey()) > 0);') && pk.includes("if (ps.i === 0 && ps.rule) card.appendChild(el('p', 'math-note mh-rule', ps.rule));"));
  assert.ok(pk.indexOf("if (ps.i === 0 && ps.rule)") > pk.indexOf("card.appendChild(el('div', 'math-eyebrow', `🐾 포켓몬 수학"), '머리 바로 아래');
  const pz = read('js/mathpuzzleview.js');
  assert.ok(pz.includes("if (ps.i === 0 && ps.rule) card.appendChild(el('p', 'math-note mh-rule', ps.rule));") && pz.includes('done: null, rule };'));
  const dt = read('js/detectiveview.js');
  assert.ok(dt.includes('rule: ruleNow(ctx),') && dt.includes("if (ds.i === 0 && ds.rule) card.appendChild(el('p', 'math-note mh-rule', ds.rule));"));
  assert.ok(!body(dt, 'function ruleNow(ctx) {').includes('😼'), '😼 부탁은 바로 아래 나옹 말풍선이 한다');
  for (const [v, cls] of [[pk, 'mpk-btn'], [pz, 'mpz-btn'], [dt, 'dtv-btn']]) assert.ok(v.includes(`homeTile({ cls: '${cls}'`), cls);
  // ✅ 오늘 — 칸마다 그날 한 판을 끝냈는지(⚡ m.quick · 🐾 m.poke · 🧩·🕵️ 그날 받은 값)
  assert.ok(qb.includes('const played = quickPlayed(state, today);') && qb.includes('prize: quickPrize(quickLeft(state, today) > 0, played), done: played,'), '⚡ ✅');
  assert.ok(pk.includes('prize: quickPrize(quickLeft(m, today) > 0, pokePlayed(m, today)), done: pokePlayed(m, today),'), '🐾 ✅');
  assert.ok(pz.includes('const got = puzzleOf(raw).day[today] || 0;') && pz.includes('prize: stonePrize(got, puzzlePrizeOf(raw, today)), done: got > 0,'), '🧩 ✅');
  assert.ok(dt.includes('const got = detectOf(raw).day[today] || 0;') && dt.includes('prize: stonePrize(got, detectPrizeOf(raw, today)), done: got > 0,'), '🕵️ ✅');
  for (const v of [pk, pz, dt]) assert.equal(/from '\.\/math\.js'/.test(v), false, '놀이 화면은 math.js를 import하지 않는다');
  assert.equal(/^import /m.test(read('js/mathhome.js')), false, 'mathhome.js는 import 없음');
});

test('CSS·셸·판: 칸 그물 · 🕵️ 자리 display: contents · 기본 색은 :where(예전 단추 색이 이김) · ☀️ 그림 없으면 ☀️ · 움직임 줄이기 · sw·APP v475', () => {
  const css = read('css/style.css');
  for (const c of ['.mh-tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));', '.mh-slot { display: contents; }', ':where(.mh-tile) {', ".mh-sun-pic:empty::before { content: '☀️';", '.mh-ticket:empty { display: none; }', '.mh-sun .mh-sun-go { align-self: stretch;', '.mh-sun .mh-sun-go:disabled {', '@media (prefers-reduced-motion: reduce) { .mh-tile:active, .mh-row:active { transform: none; } }']) assert.ok(css.includes(c), c);
  assert.equal(/\.mh-tile \{[^}]*background/.test(css), false, '.mh-tile에 배경을 두면 .mpz-btn 등 예전 색을 덮는다');
  assert.equal(/\.mh-row \{[^}]*background/.test(css), false, '.mh-row도 — 줄마다 예전 색(.math-notes-btn·.math-ask-try-btn)');
  const sw = read('sw.js');
  const ver = (re, s) => Number((re.exec(s) || [])[1]);
  assert.ok(ver(/const CACHE_VERSION = 'v(\d+)';/, sw) >= 475 && sw.includes("  './js/mathhome.js', // 🏠"), 'v475 이상 (다음 판이 올려도 깨지지 않게)');
  assert.ok(ver(/export const APP_VERSION = 'v(\d+)';/, read('js/version.js')) >= 475);
});
