// 🎉 v473 수학 손맛·말투 (2026-12-21 아버님 「진행해」) — 보상·문제 내용·학습 단계는 그대로, 보이고 들리는 것만
//  · 맞히면 파트너 통통·별·⚡가 윗줄 칩으로 / 틀리면 「괜찮아!」 · 문제 속 잡은 포켓몬 그림 · 어른용 규칙 말 덜기 · 틀림은 주황 · 숫자판 한 화면
//  화면은 실제 브라우저 걷기(.context/v473/walk473.mjs)로도 본다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { castMonOf, joySay, OK_SAY, NO_SAY, JOY_MS } from '../js/mathjoy.js';
import { practiceNote, repeatNote } from '../js/mathprog.js';
import { emptyMath } from '../js/db.js';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const MONS = [{ id: 1, ko: '피카츄' }, { id: 2, ko: '라이츄' }, { id: 3, ko: '산호르곤' }, { id: 4, ko: '뮤' }, { id: 5, ko: '이브이' }, { id: 6, ko: '이브' }];

test('🐾 castMonOf — 글에서 처음 나오는 잡은 포켓몬 · 조사가 붙어도 · 같은 자리면 긴 이름 · 한 글자 이름은 뺌 · 없으면 null', () => {
  assert.equal(castMonOf('산호르곤은 어제 3 km, 피카츄는 2 km 걸었어요.', MONS).id, 3, '먼저 나온 이름');
  assert.equal(castMonOf('어제 피카츄가 사과를 땄어요.', MONS).id, 1, '조사가 바로 붙어도');
  assert.equal(castMonOf('이브이의 열매는 몇 개일까요?', MONS).id, 5, '이름 속 이름(이브 ⊂ 이브이)은 긴 쪽');
  assert.equal(castMonOf('이브이의 열매는 몇 개일까요?', [{ id: 6, ko: '이브' }, { id: 5, ko: '이브이' }]).id, 5, '짧은 이름이 목록 앞에 있어도 긴 쪽');
  assert.equal(castMonOf('뮤지컬을 봤어요.', MONS), null, '한 글자 이름(뮤)은 다른 낱말 속에 우연히 들어 뺀다');
  assert.equal(castMonOf('우디가 블록을 쌓았어요.', MONS), null, '영상 출연진 — 그림 없음');
  assert.equal(castMonOf('', MONS), null);
  assert.equal(castMonOf(null, MONS), null);
  assert.equal(castMonOf('피카츄', null), null);
  assert.equal(castMonOf('피카츄', [null, { id: 9 }, { id: 1, ko: '피카츄' }]).id, 1, '깨진 항목은 건너뜀');
});

test('🎉 joySay — 맞힘·틀림 말을 돌려 가며 · 틀림 말은 다그치지 않는다 · 셈 없음', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((n) => joySay(true, n)), [OK_SAY[0], OK_SAY[1], OK_SAY[2], OK_SAY[3], OK_SAY[0]]);
  assert.equal(joySay(false, 1), NO_SAY[1]);
  assert.equal(joySay(false, -1), NO_SAY[NO_SAY.length - 1], '음수도 안전');
  assert.equal(joySay(true, 'x'), OK_SAY[0]);
  for (const t of [...OK_SAY, ...NO_SAY]) assert.ok(!/\d|틀렸|못|왜/.test(t), t);
  assert.ok(JOY_MS >= 1000 && JOY_MS <= 2500, '잠깐 떴다 사라진다');
});

test('🗣️ 어른용 규칙 말 덜기 — 연습 판·같은 날 또 하는 판 안내에 ⚡💰·몇 번째·확인 날이 없다 (보상 셈은 그대로)', () => {
  const T = '2026-12-21';
  const rec = { done: true, box: 1, dueAt: '2026-12-25' };
  for (const pay of [1, 0.5, 0]) {
    for (const rest of [false, true]) {
      const pn = practiceNote(rec, T, null, pay, rest);
      assert.ok(pn.startsWith('🎈 연습 판 — 편하게 풀어요'), pn);
      assert.ok(!/⚡|💰|🔷|\d|확인 날/.test(pn), pn);
    }
  }
  assert.ok(practiceNote({ ...rec, box: 5 }, T, null).includes('👑 이해 완료한 칸'));
  const src = read('js/mathprog.js');
  const rn = src.slice(src.indexOf('export function repeatNote('), src.indexOf('export function repeatNote(') + 900);
  assert.ok(!/번째 편|⚡💰/.test(rn.slice(rn.indexOf('const text'))), '같은 날 또 하는 판 안내에 셈 없음');
  const m = emptyMath();
  assert.equal(repeatNote(m, 'frac.add', T).text, null, '첫 편은 안내 없음');
});

test('🗣️ math.js 말투 — 「내일 한 번 더 물어볼게요」·「"안다"가 안 돼요」 없음 · 🎯 도전 문제 줄은 진행만(레벨·쪽수 빼고 · 다 푼 세트는 🏅 다 풀었어요)', () => {
  const src = read('js/math.js');
  assert.ok(!src.includes('내일 한 번 더 물어볼게요'));
  assert.ok(!src.includes('"안다"가 안 돼요'));
  assert.ok(src.includes("'아직 조금 헷갈리나 봐요. 이야기를 다시 읽고 한 번 더 풀면 🐣가 자라요.'"));
  const ch = src.slice(src.indexOf('function addChalButtons('), src.indexOf('function addChalButtons(') + 1400);
  assert.ok(ch.includes("cleared ? '🏅 다 풀었어요' : chalNote(ui.state, set)"));
  assert.ok(!/set\.level|set\.pages/.test(ch), '고르는 줄에 레벨·쪽수 없음');
});

test('🎉 화면 배선 — 문항·쌍둥이에 그림·손맛 · ⚡는 칩으로(숫자 없이) · 움직임 줄이기 · 그림을 못 받으면 글만', () => {
  const src = read('js/math.js');
  assert.ok(src.includes("// 🎉 맞힘 손맛·문제 속 포켓몬 그림 (v473)\nimport { JOY_MS, joySay, castMonOf } from './mathjoy.js';\nimport { characterUrl, artUrl, ensureArt } from './pokemon.js';\n"), 'import 줄 끝에 주석 없음 · 옛 pokemon.js 줄은 그대로(forms313)');
  assert.ok(src.includes('  qt.appendChild(qtNode(qTextOf(q, draw)));\n  castPic(qt, q, draw);'), '문항');
  assert.ok(src.includes("qt.appendChild(qtNode(qTextOf(q, draw))); castPic(qt, q, draw); card.appendChild(qt);"), '쌍둥이');
  assert.ok(src.includes('  paintAnswer(i, list, card, false);\n  joyPop(card, !!ch.ok, !(r.rep && r.rep.pay === 0));'), '문항 답 — 같은 날 셋째 편부터(몫 0)는 ⚡ 없이 · 연습 여부와 상관없이 (Codex 329·330 P2)');
  assert.ok(src.includes('  paintTwin(i, list, card, false);\n  joyPop(card, !!ch.ok);'), '쌍둥이 답');
  const cp = src.slice(src.indexOf('function castPic('), src.indexOf('function joyPal('));
  assert.ok(cp.includes("img.addEventListener('error', () => f.remove(), { once: true })") && cp.includes('catch'), '못 받은 그림은 빼고 · 깨져도 문제는 그대로');
  assert.ok(cp.includes('else ensureArt(id).then((u) => { if (!f.isConnected) return; if (u) setFigure(f, u, look); else f.remove(); }).catch(() => f.remove());'), '받아 둔 그림이 없으면 받아 와서(🐾 포켓몬 수학과 같은 길) · 못 받으면 칸을 뺀다');
  const jp = src.slice(src.indexOf('function joyPop('), src.indexOf('function flyBolt('));
  assert.ok(jp.includes("pop.setAttribute('aria-hidden', 'true')") && jp.includes('setTimeout(() => pop.remove(), JOY_MS)'));
  assert.ok(jp.includes('function joyPop(card, ok, bolt = true) {') && jp.includes('if (ok && bolt) flyBolt(card);'), '⚡는 맞혔고 실제로 받는 판에서만');
  const fb = src.slice(src.indexOf('function flyBolt('), src.indexOf('function runCheer('));
  assert.ok(fb.includes("$('math-chip')") && fb.includes("el('span', 'mj-bolt', '⚡')"), '숫자 없이 ⚡ 하나');
  assert.ok(fb.includes("matchMedia('(prefers-reduced-motion: reduce)').matches"), '움직임 줄이기');
  assert.ok(fb.includes('an.oncancel = () => bolt.remove();'), '멈춰도 남지 않게');
});

test('🎨 CSS — 틀림은 주황(빨강 아님) · 손맛은 누름을 막지 않음 · 움직임 줄이기 · 숫자판 한 화면(단추 11px · 확인·모르겠어요 한 줄)', () => {
  const css = read('css/style.css');
  assert.ok(css.includes('.math-choice.no { border-color: #fb923c; background: #fff7ed; }'));
  assert.ok(css.includes('.math-pad-answered.no { background: #fff7ed; color: #c2410c; border: 2px solid #fb923c; }'));
  assert.ok(css.includes('.math-fb.no { color: #c2410c; }'));
  assert.ok(/\.mj-pop \{[^}]*pointer-events: none;/.test(css) && /\.mj-bolt \{[^}]*pointer-events: none;/.test(css));
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce) { .mj-pop, .mj-pop.is-ok .mj-pal, .mj-pop.is-no .mj-pal { animation: none; } .mj-spark { display: none; } }'), '통통·흔들 규칙과 같은 무게로(낮으면 안 먹는다)');
  assert.ok(css.includes('.math-pad-key { font-size: 1.4rem; font-weight: 800; padding: 11px 0; }'));
  assert.ok(css.includes('.math-pad-actions { display: flex; flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px; margin-top: 10px; }'), '확인·모르겠어요 한 줄(규칙 줄 그대로)');
  assert.ok(css.includes('.math-q { position: relative; }'), '파트너 자리의 기준');
});

test('📦 앱 셸·판 — mathjoy.js가 오프라인 셸에 · sw와 앱 판이 같다', () => {
  const sw = read('sw.js');
  assert.ok(sw.includes("  './js/mathjoy.js',"));
  const a = Number((sw.match(/CACHE_VERSION = 'v(\d+)'/) || [])[1]);
  const b = Number((read('js/version.js').match(/APP_VERSION = 'v(\d+)'/) || [])[1]);
  assert.ok(a >= 473 && a === b, `${a}/${b}`);
});
