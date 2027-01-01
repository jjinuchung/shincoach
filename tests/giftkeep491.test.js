// 🎁 선물로 받은 포켓몬(🎂 생일 · 🏆 명예의 전당)은 배틀에서 져도 떠나지 않음 (v491) — node --test tests/giftkeep491.test.js
import './fakeidb.js'; // ★ db.js보다 먼저
import { getEl as $, fastTimers, realTimers, makeBattle } from './fakebattle.js'; // ★ battle.js·xp.js보다 먼저
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const B = await import('../js/battle.js');
const xp = await import('../js/xp.js');
const P = await import('../js/pokemon.js');
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const GIFTS = P.ROSTER.filter((r) => P.isGiftMon(r.id));
const { fight, acts, press, ended } = makeBattle({ B, xp });
before(() => fastTimers());
after(() => realTimers());

/** 문제를 다 틀려 진다 → { st, note 처음 안내, line 진 줄, r 결과 } */
async function lose(o) {
  const st = await fight({ answers: [], ...o });
  const note = $('battle-note').textContent;
  while (!ended()) await press(acts().find((b) => b.querySelector('.nm') && !b.disabled), '아무 기술');
  const line = $('battle-result').textContent;
  $('battle-continue').click();
  return { st, note, line, r: st.done[0] };
}

test('🎁 패배로 안 세는 포켓몬은 선물 여섯뿐 — 다시 대결은 그대로 안 셈 · 내보낸 포켓몬을 모르면 지금처럼 셈', () => {
  assert.equal(GIFTS.length, 6);
  const foe = { id: 16, ko: '구구' };
  for (const g of GIFTS) {
    assert.equal(B.lossCounts(foe, g), false, g.ko);
    assert.equal(B.lossCounts(foe, { id: String(g.id), ko: g.ko }), false, '글자로 온 번호도');
    assert.match(B.rematchLoseLine(g), new RegExp(`^😢 졌어요\\. 🎁 ${g.ko}[은는] 져도 떠나지 않는 친구예요$`));
  }
  const others = P.ROSTER.filter((r) => !P.isGiftMon(r.id));
  assert.ok(others.every((m) => B.lossCounts(foe, m) === true), '나머지는 모두 지금처럼');
  assert.ok(others.every((m) => B.lossCounts({ ...foe, rematch: true }, m) === false));
  assert.equal(B.lossCounts(foe), true);
  assert.equal(B.lossCounts(foe, null), true);
  assert.equal(B.lossCounts(GIFTS[0], others[0]), true, '상대가 아니라 내보낸 포켓몬을 본다');
});

test('⚔️ 실제로 져 보기 — 선물 포켓몬이면 「져도 떠나지 않아요」 · 패배 칸 없음 · 안내에 한마디 · 여느 포켓몬은 세 번째에 떠남 그대로', async () => {
  const g = GIFTS[0];
  let a = await lose({ id: g.id, ko: g.ko, losses: 2 });
  assert.equal(a.r.outcome, 'lose');
  assert.match(a.line, new RegExp(`^🎁 ${g.ko}[은는] 져도 떠나지 않는 친구예요 — `));
  assert.ok(a.st.badges.includes('🎁 져도 안 떠나요'), '고르는 칸에 표시');
  assert.ok(!a.st.badges.some((b) => b.startsWith('패배')), '고르는 칸에 패배 수 없음');
  assert.match(a.note, /3번 지면 떠나요 · 🎁 표시가 있는 포켓몬은 안 떠나요\)/);
  assert.equal(B.lossCounts(a.r.opponent, a.r.my), false, '결과에 실린 포켓몬으로도 안 셈');
  a = await lose({ id: g.id, ko: g.ko, practice: true });
  assert.equal(a.line, '(연습) 이 포켓몬은 져도 떠나지 않아요');
  a = await lose({ id: 25, ko: '피카츄', losses: 2 });
  assert.match(a.line, /^피카츄가 3번 져서 떠났어요… /);
  assert.deepEqual(a.st.badges.filter((b) => b.startsWith('패배')), ['패배 2/3']);
  assert.ok(!a.note.includes('🎁'), '선물 포켓몬이 없으면 그런 말도 없음(미리 알리지 않는다)');
  a = await lose({ id: 25, ko: '피카츄', practice: true });
  assert.equal(a.line, '(연습) 진짜 배틀이면 패배가 1 늘어요');
  a = await lose({ id: 25, ko: '피카츄', pals: [{ id: g.id, ko: g.ko }] });
  assert.match(a.note, /🎁 표시가 있는 포켓몬은 안 떠나요/, '고를 수 있는 포켓몬 가운데 있으면');
  assert.deepEqual(a.st.cells.map((c) => c.includes('🎁 져도 안 떠나요')), [false, true], '그 포켓몬 칸에만');
  assert.match(a.line, /^피카츄 패배 1\/3 — /);
  a = await lose({ id: g.id, ko: g.ko, foe: { id: 16, ko: '구구', rematch: true } });
  assert.ok(!a.st.badges.includes('🎁 져도 안 떠나요'), '다시 대결은 누구나 안 떠나니 표시도 없음');
  // 📮 편지 포켓몬도 「선물!」로 왔다 — 안내가 그 포켓몬까지 안전하다고 읽히면 안 된다
  const letter = P.ROSTER.find((r) => P.isLetterMon(r.id));
  a = await lose({ id: letter.id, ko: letter.ko, losses: 2, pals: [{ id: g.id, ko: g.ko }] });
  assert.match(a.line, /3번 져서 떠났어요… /);
  assert.ok(!/선물/.test(a.note), a.note);
  assert.deepEqual(a.st.cells.map((c) => c.filter((b) => b.startsWith('패배') || b.startsWith('🎁'))), [['패배 2/3'], ['🎁 져도 안 떠나요']], '편지 포켓몬 칸엔 패배 수 · 선물 포켓몬 칸엔 🎁');
});

test('🔌 잇기 — 세 과목 모두 내보낸 포켓몬을 함께 넘김 · 혼자 보는 옛 부름이 안 남음', () => {
  for (const f of ['player', 'math', 'korbattleview']) assert.ok(read(`js/${f}.js`).includes('} else if (r.my && !lossCounts(r.opponent, r.my)) {'), f);
  for (const f of ['battle', 'player', 'math', 'korbattleview']) {
    const calls = [...read(`js/${f}.js`).matchAll(/(?<!function )lossCounts\(([^()]*)\)/g)].map((m) => m[1]);
    assert.ok(calls.length > 0 && calls.every((c) => c.includes(',')), `${f}: ${calls.join(' | ')}`);
  }
});
