// 🍲 무한다이노 「무한다이맥스」 (v479 · 진우 바람) — node --test tests/eternamax479.test.js
// 원작엔 먹이가 없는 모습(상대로만 나옴)이라 앱의 다른 거다이맥스처럼 🍲 다이스프로 · 이름만 원작대로 · 세기·3턴은 같다
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { until, fastTimers, realTimers, makeBattle } from './fakebattle.js'; // ★ battle.js보다 먼저 — 가짜 화면

const { formsOf, formIdOf, gmaxWord, FORMS } = await import('../js/pokemon.js');
const B = await import('../js/battle.js');
const xp = await import('../js/xp.js');
const { $, fight, acts, btn, press, enemyHp } = makeBattle({ B, xp });
void fakeIdb;
const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('🍲 무한다이노는 무한다이맥스 모습(PokeAPI 10190) · 메가는 없음 · 이름은 무한다이노만 다르다', () => {
  assert.deepEqual(formsOf(890), { gmax: 10190 });
  assert.equal(formIdOf(890, 'gmax'), 10190);
  assert.equal(gmaxWord(890), '무한다이맥스');
  assert.equal(gmaxWord('890'), '무한다이맥스');
  for (const [id, f] of Object.entries(FORMS)) if (f.gmax && Number(id) !== 890) assert.equal(gmaxWord(id), '거다이맥스', id);
});

test('🍲 다이스프 열 개로 먹이고, 아홉 개로는 안 된다', async () => {
  await xp.initProfile();
  const had = xp.itemCount('mushroom');
  xp.gainMushroom(9 - had);
  assert.equal(await xp.makeSoup(890), false);
  assert.equal(xp.hasGmax(890), false);
  xp.gainMushroom(1);
  assert.equal(await xp.makeSoup(890), true);
  assert.equal(xp.hasGmax(890), true);
  assert.equal(xp.itemCount('mushroom'), 0);
});

test('⚔️ 배틀: 이름표·단추·말이 「무한다이맥스」 · 맞힌 턴 ×1.6 · 3턴 뒤 원래 모습 · 다른 포켓몬은 「거다이맥스」 그대로', async () => {
  await xp.initProfile();
  fastTimers();
  try {
    const run = async (max) => {
      const st = await fight({ id: 890, ko: '무한다이노', canGmax: max, answers: [false, false, true] });
      if (max) {
        assert.ok(st.badges.includes('🍲 무한다이맥스'), st.badges.join());
        assert.equal(btn('거다이맥스!'), null, '옛 이름 단추 없음');
        btn('무한다이맥스!').click();
        await until(() => !$('battle-actions').hidden && !btn('무한다이맥스!') && $('battle-my-fig').className.includes('gmax'), '변신');
        assert.ok(st.said().some((m) => m === '🍲 무한다이노, 무한다이맥스!'));
        assert.ok(st.said().some((m) => m.startsWith('🍲 무한다이노 무한다이맥스! 3턴 동안')));
      }
      const hp = [100];
      for (let i = 0; i < 3; i++) {
        if (max) assert.ok($('battle-my-fig').className.includes('gmax'), `${i + 1}턴엔 무한다이맥스`);
        await press(acts()[0], `${i + 1}턴`); hp.push(enemyHp());
      }
      assert.ok(!$('battle-my-fig').className.includes('gmax'), '3턴이 지나 원래 모습');
      B.abortBattle();
      return hp.slice(1).map((h, i) => hp[i] - h);
    };
    const plain = await run(false); const big = await run(true);
    assert.deepEqual(big.slice(0, 2), plain.slice(0, 2), '틀린 턴은 그대로');
    assert.ok(plain[2] > 0 && Math.abs(big[2] - plain[2] * 1.6) <= 1, `맞힌 턴 ×1.6 (${plain[2]} → ${big[2]})`);
    const st = await fight({ canGmax: true, answers: [] });
    assert.ok(st.badges.includes('🍲 거다이맥스'));
    assert.ok(btn('거다이맥스!') && !btn('무한다이맥스!'));
    B.abortBattle();
  } finally { realTimers(); }
});

test('🎒 도감 창 글은 모두 gmaxWord로 — 「거다이맥스」를 박아 둔 줄이 없다(상점 머리글·진화 안내는 모두에게 하는 말)', () => {
  const code = (p) => src(p).split('\n').map((l) => l.replace(/^\s*\*.*$/, '').replace(/\/\/ .*$/, '').replace(/\/\*\*.*\*\//, '')).filter((l) => l.includes('거다이맥스'));
  const s = code('js/shop.js');
  assert.equal(s.length, 2, s.join('\n'));
  assert.ok(s[0].includes('🍄 거다이맥스는 살 수 없고') && s[1].includes('메가·거다이맥스'));
  assert.deepEqual(code('js/battle.js'), []);
  assert.ok(src('js/shop.js').includes("if (Number(mon.id) === 890) notes.push("));
});
