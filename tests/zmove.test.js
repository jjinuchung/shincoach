// ⚡ Z기술 (Z 판 · 2026-11-30 아버님 「추천대로」) — node --test tests/zmove.test.js
//   ① 순수 표 — 이름은 PokeAPI 공식 한국어(기술 622~657·658·696~703·724~728 · 아이템 817~847·967~972 · Z링 838 — 받아서 대조한 값)
//   ② 💍·Z크리스탈 — 한 번만(두 창이 같이 사도 하나) · 못 팖 · 🎁 상자 밖 · 📦 구호품 됨
//   ③ 배틀을 가짜 화면으로 **실제로** 끝까지 돌린다 — Z 맞힘·틀림(Z가 남음) · 한 배틀에 하나 · 이브이Z · 💠·🍲 맞힌 턴에만(「다 틀려도 이김」 막힘) · 📤 하루 칸
//   (소스 글자 시험만으로는 「틀린 턴에 배율」이 되살아나도 모른다 — fridgedrop443 전례)
import { fakeIdb } from './fakeidb.js'; // ★ db.js·xp.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { appended, msgs, setReduceMotion, realST, tick, until, fastTimers, realTimers, makeBattle } from './fakebattle.js'; // ★ battle.js보다 먼저 — 가짜 화면

void fakeIdb;
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const Z = await import('../js/ztera.js');
const B = await import('../js/battle.js');
const I = await import('../js/items.js');
const xp = await import('../js/xp.js');
const db = await import('../js/db.js');
const { todayKey } = await import('../js/track.js');
const { ROSTER, subjectOf } = await import('../js/pokemon.js');
const { stoneIdFor, lvMult, MAX_LV } = await import('../js/evolve.js');
const { itemSellPrice } = await import('../js/sell.js');

// ───────────────────── ① 순수 표 ─────────────────────
// PokeAPI에서 받은 공식 한국어(11-29 조사 facts_moves.json·facts_items.json · 11-30 다시 대조)
const POKEAPI_Z = {
  normal: ['노말Z', '울트라대시어택'], fire: ['불꽃Z', '다이내믹풀플레임'], water: ['물Z', '슈퍼아쿠아토네이도'], electric: ['전기Z', '스파킹기가볼트'],
  grass: ['풀Z', '블룸샤인엑스트라'], ice: ['얼음Z', '레이징지오프리즈'], fighting: ['격투Z', '전력무쌍격렬권'], ground: ['땅Z', '라이징랜드오버'],
  psychic: ['에스퍼Z', '맥시멈사이브레이커'], rock: ['바위Z', '월즈엔드폴'], ghost: ['고스트Z', '무한암야로의유인'], dragon: ['드래곤Z', '얼티메이트드래곤번'],
  dark: ['악Z', '블랙홀이클립스'], steel: ['강철Z', '초월나선연격'], fairy: ['페어리Z', '러블리스타임팩트'],
};
const POKEAPI_SIG = { // 크리스탈 → [Z기술, 그 Z기술 타입, 원작 바탕 기술]
  피카츄Z: ['필살피카슛', 'electric', '볼트태클'], 이브이Z: ['나인이볼부스트', 'normal', '비장의무기'], 잠만보Z: ['진심의공격', 'normal', '기가임팩트'],
  뮤Z: ['오리진즈슈퍼노바', 'psychic', '사이코키네시스'], 따라큐Z: ['투닥투닥프렌드타임', 'fairy', '치근거리기'], 어흥염Z: ['하이퍼다크크러셔', 'dark', 'DD래리어트'],
  누리레느Z: ['바다의심포니', 'water', '물거품아리아'], 루가루암Z: ['레이디얼에지스톰', 'rock', '스톤에지'], 솔가레오Z: ['선샤인스매셔', 'steel', '메테오드라이브'],
  루나아라Z: ['문라이트블래스터', 'ghost', '섀도레이'], 카푸Z: ['알로라의수호자', 'fairy', '자연의분노'], 마샤도Z: ['칠성탈혼퇴', 'ghost', '섀도스틸'],
  짜랑고우거Z: ['브레이징소울비트', 'dragon', '스케일노이즈'],
};

test('⚡ 범용 Z 15 — 앱 배틀 기술 타입마다 하나(독·비행·벌레 없음) · 그림 글자는 배틀 기술과 같음 · 이름은 PokeAPI', () => {
  assert.deepEqual(Object.keys(Z.Z_TYPE).sort(), Object.keys(B.MOVES).sort(), '앱 기술 타입과 같은 15');
  for (const [t, z] of Object.entries(Z.Z_TYPE)) {
    assert.deepEqual([z.ko, z.move], POKEAPI_Z[t], t);
    assert.equal(z.emoji, B.MOVES[t].emoji, `${t} 그림 글자`);
    assert.equal(Z.zTypeId(t), `zc_${t}`);
  }
  for (const t of ['poison', 'flying', 'bug']) assert.ok(!Z.Z_TYPE[t], `${t}Z는 앱 배틀에 그 타입 기술이 없어 뺀다`);
});

test('⚡ 전용 Z 13기술 · 16마리 — 모두 명단에 · 스톤은 그 포켓몬 과목 · 이름은 PokeAPI(레이디얼에지스톰) · 뺀 넷 없음', () => {
  assert.equal(Z.Z_SIG.length, 13);
  const owners = Z.Z_SIG.flatMap((s) => s.owners);
  assert.equal(owners.length, 16);
  assert.equal(new Set(owners).size, 16, '한 포켓몬에 전용 하나');
  const ids = new Set(ROSTER.map((r) => r.id));
  for (const s of Z.Z_SIG) {
    assert.deepEqual([s.move, s.type, s.base], POKEAPI_SIG[s.ko], s.ko);
    assert.ok(Z.Z_TYPE[s.type], `${s.ko} 타입 그림 글자가 있다`);
    assert.ok(['hit', 'boost', 'guardian'].includes(s.kind));
    assert.equal(s.id, `zs_${s.owners[0]}`);
    for (const o of s.owners) {
      assert.ok(ids.has(o), `${s.ko} 주인 ${o}가 명단에`);
      assert.equal(s.stone, stoneIdFor(subjectOf(o)), `${s.ko} 스톤 = ${o}의 과목 스톤`);
      assert.equal(Z.zSigOf(o), s);
    }
  }
  assert.equal(Z.Z_SIG.find((s) => s.ko === '이브이Z').kind, 'boost');
  assert.equal(Z.Z_SIG.find((s) => s.ko === '카푸Z').kind, 'guardian');
  assert.deepEqual(Z.Z_SIG.find((s) => s.ko === '카푸Z').owners, [785, 786, 787, 788]);
  for (const gone of ['1000만볼트', '라이트닝서프라이드', '하늘을태우는멸망의빛', '섀도애로우즈스트라이크']) {
    assert.ok(!Z.Z_SIG.some((s) => s.move === gone), `${gone} — 특별한 모습만 되거나 명단에 없어 뺐다`);
  }
  assert.ok(!ids.has(724), '모크나이퍼는 명단에 없다');
  assert.equal(Z.zSigOf(26), null, '라이츄(관동 모습)는 전용 없음');
});

test('⚡ zMoveOf — 💍 없으면 null · 크리스탈 없으면 null · 전용이 먼저 · 버터플은 몸통박치기라 노말Z · 카푸 넷은 카푸Z 하나로', () => {
  const ring = { zring: 1 };
  assert.equal(Z.zMoveOf(25, 'electric', { zc_electric: 1, zs_25: 1 }), null, '💍 없음');
  assert.equal(Z.zMoveOf(25, 'electric', ring), null, '크리스탈 없음');
  assert.deepEqual(Z.zMoveOf(25, 'electric', { ...ring, zc_electric: 1 }), { crystal: 'zc_electric', ko: '전기Z', move: '스파킹기가볼트', emoji: '⚡', kind: 'hit', sig: false });
  assert.equal(Z.zMoveOf(25, 'electric', { ...ring, zc_electric: 1, zs_25: 1 }).move, '필살피카슛', '전용이 먼저');
  assert.equal(Z.zMoveOf(25, 'electric', { ...ring, zc_fire: 1 }), null, '다른 타입 크리스탈로는 못 씀');
  assert.equal(B.typeOf(12), 'normal');
  assert.equal(Z.zMoveOf(12, B.typeOf(12), { ...ring, zc_normal: 1 }).move, '울트라대시어택', '버터플 — 앱 기술 타입(노말)');
  for (const k of [785, 786, 787, 788]) {
    const z = Z.zMoveOf(k, B.typeOf(k), { ...ring, zs_785: 1 });
    assert.deepEqual([z.move, z.kind, z.crystal], ['알로라의수호자', 'guardian', 'zs_785'], String(k));
  }
  assert.equal(Z.zMoveOf(133, 'normal', { ...ring, zs_133: 1 }).kind, 'boost');
  assert.equal(Z.zMoveOf(133, 'normal', { ...ring, zs_133: 0, zc_normal: 1 }).kind, 'hit', '개수 0은 없는 것');
  assert.equal(Z.zMoveOf(25, 'electric', null), null, '가방이 없어도 멈추지 않음');
});

test('⚡ 데미지 — Z는 강한 기술 그 등급 × 1.6 × 레벨 (🎯 Lv1 40 · 🌟 Lv1 64 · 🌟 만렙 96) · 어떤 레벨·등급·힘이든 한 방(100)에 안 끝남', () => {
  assert.equal(Z.Z_MULT, 1.6);
  assert.equal(B.zDamage('pass', 1), 40);
  assert.equal(B.zDamage('star', 1), 64);
  assert.equal(B.zDamage('star', 12), 85);
  assert.equal(B.zDamage('star', MAX_LV), 96);
  assert.equal(B.formMult('boost', 0), 1.4, '이브이Z = 💠 메가와 같은 힘');
  for (let lv = 1; lv <= MAX_LV; lv++) {
    for (const tier of ['star', 'pass', 'fail', 'none']) {
      assert.ok(B.zDamage(tier, lv) < B.BATTLE.hp, `Z ${tier} Lv${lv}`);
      for (const form of [null, 'mega', 'gmax', 'boost']) assert.ok(Math.round(B.damageForTier('strong', tier) * B.attackMult(form, 1, lv)) < B.BATTLE.hp, `${form} ${tier} Lv${lv}`);
    }
  }
  assert.equal(Math.round(40 * 1.6 * lvMult(MAX_LV)), 96);
  assert.deepEqual(['star', 'pass', 'fail', 'none'].map(B.rightTier), [true, true, false, false], '맞힌 턴 = 🌟·🎯');
});

// ───────────────────── ② 💍·Z크리스탈 ─────────────────────
test('💍·Z크리스탈 물건 — 💍 💰600 + 🔷🔶🟩 · 범용 💰200 + 🔷1 · 전용 💰300 + 과목 스톤 2 · 모두 한 번만 · 못 팖 · 🎁 상자 밖 · 📦 구호품 됨 · 스톤 상점엔 💍만', () => {
  assert.deepEqual([I.ZRING.id, I.ZRING.price, I.ZRING.stones, I.ZRING.kind, I.ZRING.once], ['zring', 600, { stone_math: 1, stone_english: 1, stone_korean: 1 }, 'z', true]);
  assert.ok(I.STONE_SHOP.includes(I.ZRING));
  assert.ok(!I.STONE_SHOP.some((it) => it.kind === 'z' && it.id !== 'zring'), '크리스탈은 도감에서 만든다(상점 칸이 넘치지 않게)');
  assert.equal(I.Z_CRYSTALS.length, 15);
  assert.equal(I.Z_SIG_CRYSTALS.length, 13);
  for (const it of [...I.Z_CRYSTALS, ...I.Z_SIG_CRYSTALS]) {
    assert.equal(I.itemById(it.id), it, `${it.id} 카탈로그에`);
    assert.equal(it.kind, 'z');
    assert.equal(it.once, true);
    assert.ok(it.emoji.endsWith('Z') && it.ko.endsWith('Z'), it.id);
  }
  for (const it of I.Z_CRYSTALS) assert.deepEqual([it.price, it.stones], [200, { stone_math: 1 }], it.id);
  for (const s of Z.Z_SIG) assert.deepEqual([I.itemById(s.id).price, I.itemById(s.id).stones, I.itemById(s.id).ko], [300, { [s.stone]: 2 }, s.ko], s.id);
  const zIds = new Set(I.ITEMS.filter((it) => it.kind === 'z').map((it) => it.id));
  assert.equal(zIds.size, 29, '💍 + 28');
  for (let i = 0; i <= 200; i++) assert.ok(!zIds.has(I.lootBox(() => i / 200)), '🎁 상자에서 안 나온다');
  for (const id of zIds) assert.equal(itemSellPrice(id), 0, `${id}는 못 판다(팔고 다시 사면 💰가 돈다)`);
  assert.deepEqual(I.parcelOf({ id: 'z-gift', items: { zc_electric: 1, zring: 1 } }).items, { zc_electric: 1, zring: 1 }, '📦 아빠가 선물할 수 있다');
});

test('💍 한 번만 사기 — 저장된 가방으로 판정: 두 번째는 「owned」(💰 그대로) · 두 창이 같이 눌러도 하나 · 💰·스톤이 모자라면 못 삼', async () => {
  await xp.initProfile();
  const bag = () => xp.getProfileSnapshot().items;
  assert.deepEqual(await xp.buyItemWhy('zring'), { ok: false }, '💰·스톤 없음');
  xp.gainCoins(5000);
  for (const s of ['stone_math', 'stone_english', 'stone_korean']) xp.addItem(s, 10);
  assert.deepEqual(await xp.buyItemWhy('zring'), { ok: true });
  const coins = xp.coins();
  assert.deepEqual(await xp.buyItemWhy('zring'), { ok: false, why: 'owned' });
  assert.equal(xp.coins(), coins, '두 번째는 💰가 안 나간다');
  assert.equal(await xp.buyItem('zring'), false, 'buyItem은 그대로 참/거짓');
  const two = await Promise.all([xp.buyItemWhy('zc_fire'), xp.buyItemWhy('zc_fire')]);
  assert.equal(two.filter((r) => r.ok).length, 1, '같이 눌러도 하나');
  assert.deepEqual(two.find((r) => !r.ok), { ok: false, why: 'owned' }, '진 쪽은 저장된 가방으로 「이미 있음」(빠른 거르기를 지난 뒤 트랜잭션이 막음)');
  assert.equal(bag().zc_fire, 1);
  assert.equal(xp.coins(), coins - 200, '💰200 한 번만');
  assert.equal(xp.hasZRing(), true);
  assert.deepEqual(xp.battlePowers(4, 'fire').z.move, '다이내믹풀플레임', '파이리 — 불꽃Z');
  assert.equal(xp.battlePowers(7, 'water').z, null, '물Z는 없음');
});

// ───────────────────── ③ 배틀을 실제로 돌린다 ─────────────────────
const { $, fight, btn, zBtn, enemyHp, ended, press, finishTo, setBag } = makeBattle({ B, xp });

test('⚔️ Z 맞힘 — 고르는 칸에 「Z 스파킹기가볼트」 · 💍 Z파워 말 · 🎯 Lv1 데미지 40 · Z 띠 한 번 · 그 뒤로 💠·Z 단추 없음(한 배틀에 하나)', async () => {
  await xp.initProfile();
  await setBag({ zring: 1, zc_electric: 1, zs_25: 0 });
  fastTimers();
  try {
    const st = await fight({ canMega: true, answers: [true] });
    assert.ok(st.badges.includes('Z 스파킹기가볼트'), st.badges.join('|'));
    assert.ok(btn('메가진화!') && zBtn(), '💠와 Z가 같이 보인다');
    assert.equal(zBtn().querySelector('.nm').textContent, '스파킹기가볼트!');
    assert.equal(zBtn().querySelector('.hint').textContent, '한 번 · 잘 풀수록 아주 세게');
    assert.equal(btn('메가진화!').querySelector('.hint').textContent, '맞히면 공격 ×1.4', '💠 밑말도 맞힌 턴에만');
    const bands0 = appended.filter((e) => e.className === 'battle-zband').length;
    const z0 = zBtn();
    z0.click();
    assert.match($('battle-msg').textContent, /^💍 Z파워! 피카츄의 스파킹기가볼트! 문제를 맞히면 공격!$/);
    assert.equal(st.levelUps, 1, 'Z 소리');
    await until(() => ended() || !$('battle-actions').hidden, 'Z 턴');
    assert.equal(enemyHp(), 60, '🎯 Lv1 = 40');
    assert.equal(appended.filter((e) => e.className === 'battle-zband').length, bands0 + 1, 'Z 띠 한 번');
    assert.equal(zBtn(), null, 'Z를 맞혀 썼다');
    const q1 = st.quiz;
    z0.click(); // 떨어져 나간 옛 Z 단추 — 변신은 안 했고(form 없음) 특별한 힘만 썼다(formUsed)
    for (let i = 0; i < 5; i++) await tick();
    assert.equal(st.quiz, q1, 'Z를 쓴 뒤 옛 Z 단추로 Z 턴이 또 안 열린다');
    assert.equal(btn('메가진화!'), null, '💠도 못 씀 — 특별한 힘은 하나');
    assert.ok(btn('백만볼트'), '기술은 그대로');
    const r = await finishTo(st);
    assert.equal(r.power, 'z');
    assert.equal(r.rightTurns, 1, '맞힌 턴은 Z 턴 하나(뒤는 다 틀림) — 📤 「맞힌 턴 없이 이긴 판」의 바탕');
  } finally { realTimers(); }
});

test('⚔️ Z 틀림 — 강한 기술 그 등급(🔁 8) · 「Z파워는 그대로예요」 · Z·💠 단추가 그대로 남아 다음 턴에 맞히면 Z(🌟 2연속은 아님 — 🎯 40)', async () => {
  await xp.initProfile();
  await setBag({ zring: 1, zc_electric: 1 });
  fastTimers();
  try {
    const st = await fight({ canMega: true, answers: [false, true] });
    const bands0 = appended.filter((e) => e.className === 'battle-zband').length;
    await press(zBtn(), 'Z 틀림');
    assert.equal(enemyHp(), 92, '🔁 강한 기술 8');
    assert.ok(msgs.includes('🔁 아쉬워요 → Z파워가 모이지 않았어요 · 백만볼트 데미지 8 · Z파워는 그대로예요'), '틀려도 Z가 남는다고 이름으로 알려 준다');
    assert.ok(zBtn() && btn('메가진화!'), '틀리면 남는다 — 다른 힘으로 바꿔도 된다');
    assert.equal(appended.filter((e) => e.className === 'battle-zband').length, bands0, '틀리면 띠 없음');
    await press(zBtn(), 'Z 맞힘');
    assert.equal(enemyHp(), 52, '다음 턴 🎯 Z 40');
    assert.equal(zBtn(), null);
    await finishTo(st);
  } finally { realTimers(); }
});

test('⚔️ 한 배틀에 하나 — 💠를 쓰면 Z 단추가 사라진다 · 새 배틀이면 다시 · 연습 배틀도 Z (크리스탈은 안 줄어듦)', async () => {
  await xp.initProfile();
  await setBag({ zring: 1, zc_electric: 1 });
  fastTimers();
  try {
    let st = await fight({ canMega: true, answers: [true, true, true, true, true, true] });
    btn('메가진화!').click();
    await until(() => !$('battle-actions').hidden && !btn('메가진화!'), '💠 변신');
    assert.equal(zBtn(), null, '💠 뒤 Z 없음');
    let r = await finishTo(st);
    assert.equal(r.power, 'mega');
    st = await fight({ canMega: true, practice: true, answers: [true] });
    assert.ok(zBtn() && btn('메가진화!'), '새 배틀(연습)이면 다시');
    // 💠를 누른 뒤 떨어져 나간 옛 Z 단추를 눌러도 Z 턴이 안 열린다(특별한 힘은 하나 — 단추를 다시 그리기 전에 두 번 눌린 꼴)
    const oldZ = zBtn();
    btn('메가진화!').click();
    await until(() => !$('battle-actions').hidden && !btn('메가진화!'), '💠 변신(연습)');
    const q0 = st.quiz;
    oldZ.click();
    for (let i = 0; i < 5; i++) await tick();
    assert.equal(st.quiz, q0, '옛 Z 단추로는 문제가 안 열린다');
    assert.ok(!$('battle-actions').hidden, '기술 단추 그대로');
    assert.equal(xp.getProfileSnapshot().items.zc_electric, 1, '크리스탈은 쓰여 없어지지 않는다');
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 🍲 거다이맥스 3턴은 틀린 턴도 센다 — 틀림·틀림·맞힘이면 셋째만 ×1.6 · 넷째는 원래 모습 (Codex 260차)', async () => {
  await xp.initProfile();
  await setBag({ zring: 0, zc_electric: 0 });
  fastTimers();
  try {
    const st = await fight({ canGmax: true, answers: [false, false, true, true] });
    btn('거다이맥스!').click();
    await until(() => !$('battle-actions').hidden && !btn('거다이맥스!'), '변신');
    const hp = [];
    for (let i = 0; i < 4; i++) { await press(btn('전광석화'), `${i + 1}턴`); hp.push(enemyHp()); }
    // 15 · 15 · 🎯 22×1.6=35 · 🌟(2연속) 28 (거다이 끝)
    assert.deepEqual(hp, [85, 70, 35, 7]);
    assert.ok(!$('battle-my-fig').className.includes('gmax'), '3턴이 지나 원래 모습');
    B.abortBattle();
    void st;
  } finally { realTimers(); }
});

test('⚔️ 화면이 꺼져 끊긴 Z 턴은 없던 것 — 데미지·턴 없이 다시 고르기 · Z는 그대로 남아 다시 누르면 나간다 (Codex 260차)', async () => {
  await xp.initProfile();
  await setBag({ zring: 1, zc_electric: 1 });
  fastTimers();
  try {
    const st = await fight({ canMega: true, answers: ['cut', true] });
    await press(zBtn(), '끊김');
    assert.equal(enemyHp(), 100, '데미지 없음');
    assert.match($('battle-msg').textContent, /^📵 잠깐 멈췄어요/);
    assert.ok(zBtn() && btn('메가진화!'), 'Z도 💠도 그대로');
    await press(zBtn(), '다시 Z');
    assert.equal(enemyHp(), 60, '다시 누르면 Z 40');
    const r = await finishTo(st);
    assert.deepEqual([r.power, r.rightTurns], ['z', 1], '끊긴 턴은 맞힌 턴으로 안 셈');
    assert.deepEqual([r.outcome, r.turns], ['lose', 5], '끊긴 턴은 턴도 안 쓴다 — Z 하나 + 틀림 넷째 턴에 상대 공격 다섯 번째로 짐(끊긴 턴을 셌다면 6)');
  } finally { realTimers(); }
});

test('⚔️ Z 틀림 글은 「다음 턴」을 약속하지 않는다 — 그 턴에 이겨도 같은 글 (내부 리뷰 · Codex 261차)', async () => {
  await xp.initProfile();
  await setBag({ zring: 1, zc_electric: 1 });
  fastTimers();
  try {
    // 확실한 기술 🎯22 · 🌟28 · 🌟28 · 🔁15 → 상대 7 → Z 틀림(강한 기술 🔁 8)으로 이김
    const st = await fight({ answers: [true, true, true, false, false] });
    for (let i = 0; i < 4; i++) await press(btn('전광석화'), `${i + 1}턴`);
    assert.equal(enemyHp(), 7);
    await press(zBtn(), 'Z 틀림으로 이김');
    const r = await finishTo(st);
    assert.equal(r.outcome, 'win');
    assert.ok(msgs.includes('🔁 아쉬워요 → Z파워가 모이지 않았어요 · 백만볼트 데미지 8 · Z파워는 그대로예요'), msgs.slice(-4).join(' | '));
    assert.ok(!msgs.some((m) => m.includes('다음 턴')), '다음 턴을 짐작하는 글 없음');
    assert.equal(r.power, null, '틀린 Z는 쓴 것이 아니다');
  } finally { realTimers(); }
  assert.ok(!src('js/battle.js').includes('다음 턴에 또 해 봐요'), '마지막 턴(8)에도 「다음 턴」 글이 안 나온다');
});

test('⚔️ 「누르기만」 막힘 — 시드 여럿: 다 틀리면 💠·🍲·없음 모두 0승 · 찍기(25%)로 💠는 거의 다 이기지 못한다(옛 구멍은 거의 다 이김)', async () => {
  await xp.initProfile();
  await setBag({ zring: 0, zc_electric: 0 });
  fastTimers();
  try {
    const lcg = (seed) => { let s = seed; return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); };
    const once = async (kind, p, seed) => {
      Math.random = lcg(seed); // 상대 레벨·공격
      const ans = lcg(seed + 9973);
      const answers = Array.from({ length: 12 }, () => ans() < p);
      const st = await fight({ canMega: kind === 'mega', canGmax: kind === 'gmax', answers });
      if (kind !== 'none') {
        btn(kind === 'mega' ? '메가진화!' : '거다이맥스!').click();
        await until(() => !$('battle-actions').hidden && !btn('메가진화!') && !btn('거다이맥스!'), '변신');
      }
      return (await finishTo(st, '전광석화')).outcome === 'win';
    };
    const N = Number(process.env.ZMOVE_SEEDS) || 8; // 판 하나가 수십 ms라 8판씩(전체 시험 시간) — 넓게 보려면 ZMOVE_SEEDS=64
    for (const kind of ['none', 'mega', 'gmax']) {
      let w = 0;
      for (let i = 0; i < N; i++) if (await once(kind, 0, 101 + i)) w++;
      assert.equal(w, 0, `${kind}: 다 틀림 · 늘 확실한 기술`);
    }
    let w = 0;
    for (let i = 0; i < N; i++) if (await once('mega', 0.25, 301 + i)) w++;
    assert.ok(w < N * 0.9, `찍기 25% 💠 ${w}/${N}`);
  } finally { realTimers(); }
});

test('⚔️ 💠·🍲는 맞힌 턴에만 — 변신하고 확실한 기술만 누르며 다 틀리면 진다(전엔 Lv1 100% 이김) · 맞히면 ×1.4', async () => {
  await xp.initProfile();
  await setBag({});
  fastTimers();
  try {
    for (const kind of ['mega', 'gmax']) {
      const st = await fight({ canMega: kind === 'mega', canGmax: kind === 'gmax', answers: [] });
      btn(kind === 'mega' ? '메가진화!' : '거다이맥스!').click();
      await until(() => !$('battle-actions').hidden && !btn('메가진화!') && !btn('거다이맥스!'), '변신');
      await press(btn('전광석화'), '첫 턴(틀림)');
      assert.equal(enemyHp(), 85, `${kind}: 틀린 턴은 확실한 기술 15 그대로(전엔 ${kind === 'mega' ? 21 : 24})`);
      const r = await finishTo(st, '전광석화');
      assert.equal(r.outcome, 'lose', `${kind}: 다 틀려도 이기던 구멍이 막혔다`);
      assert.equal(r.rightTurns, 0);
    }
    const st = await fight({ canMega: true, answers: [true] });
    btn('메가진화!').click();
    await until(() => !$('battle-actions').hidden && !btn('메가진화!'), '변신');
    await press(btn('백만볼트'), '맞힘');
    assert.equal(enemyHp(), 65, '맞힌 턴엔 🎯 25 × 1.4 = 35');
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 이브이Z 나인이볼부스트 — 턴을 안 쓰고 바로(문제 없음) · 맞힌 턴 ×1.4 · 틀린 턴 그대로 · `.formed` 빛 없음', async () => {
  await xp.initProfile();
  await setBag({ zring: 1, zs_133: 1 });
  fastTimers();
  try {
    const st = await fight({ id: 133, ko: '이브이', answers: [true, false] });
    assert.ok(st.badges.includes('Z 나인이볼부스트'));
    assert.equal(zBtn().querySelector('.hint').textContent, '이 배틀 동안 맞히면 ×1.4');
    zBtn().click();
    await until(() => !$('battle-actions').hidden && !zBtn(), '부스트');
    assert.equal(st.quiz, 0, '턴을 안 쓴다(문제 없음)');
    assert.match($('battle-msg').textContent, /^Z 이브이의 나인이볼부스트! 이 배틀 동안 맞히면 공격이 세져요$/);
    assert.ok(!$('battle-my-fig').className.includes('formed'), '2 GB — filter 빛을 안 붙인다');
    await press(btn('몸통박치기'), '맞힘');
    assert.equal(enemyHp(), 65, '🎯 25 × 1.4');
    await press(btn('몸통박치기'), '틀림');
    assert.equal(enemyHp(), 57, '🔁 8 그대로');
    B.abortBattle();
  } finally { realTimers(); }
});

test('⚔️ 이브이Z 부스트 중에도 늦게 온 도트로 바꿔 끼운다(모습이 그대로라 일러스트로 멈춰 있지 않게) · 💠 메가 중엔 안 바꾼다', async () => {
  const b = src('js/battle.js');
  const at = b.indexOf('function fetchDot(');
  const body = b.slice(at, b.indexOf('\n}\n', at) + 2);
  const ui = { open: true, run: 1, form: 'boost', zPerfect: false };
  const shown = [];
  let arrive = null;
  const fetchDot = new Function('ui', 'animUrl', 'ensureAnim', 'showBattleMon', `${body}\nreturn fetchDot;`)(
    ui, () => null, () => new Promise((res) => { arrive = res; }), (fig) => shown.push(fig));
  const settle = () => new Promise((res) => realST(res, 0));
  fetchDot('my', { id: 133 }, null);
  arrive('133.gif');
  await settle();
  assert.deepEqual(shown, ['my'], '부스트 중 — 바꾼다');
  ui.form = 'mega';
  fetchDot('my', { id: 133 }, null);
  arrive('133.gif');
  await settle();
  assert.deepEqual(shown, ['my'], '메가 그림은 덮지 않는다');
});

test('⚔️ 영어 따라 말하기 배틀도 같다 — Z 「문장을 따라 말하면 공격!」 · 잘 말함(🎯)에 Z · 말 못함엔 강한 기술 그대로', async () => {
  await xp.initProfile();
  await setBag({ zring: 1, zc_electric: 1 });
  fastTimers();
  try {
    const st = await fight({ speaks: [{ method: 'speech', passed: false, transcript: 'uh' }, { method: 'speech', passed: true, score: { ratio: 0.5 }, transcript: 'hello' }] });
    assert.equal(zBtn().querySelector('.hint').textContent, '한 번 · 잘 말할수록 아주 세게');
    zBtn().click();
    assert.match($('battle-msg').textContent, /문장을 따라 말하면 공격!$/);
    await until(() => ended() || !$('battle-actions').hidden, '말 못함');
    assert.equal(enemyHp(), 92);
    await press(zBtn(), '잘 말함');
    assert.equal(enemyHp(), 52);
    B.abortBattle();
    void st;
  } finally { realTimers(); }
});

test('⚔️ 움직임 줄이기면 Z 띠를 안 띄운다(글만) · 새 배틀은 지난 띠를 치운다', async () => {
  await xp.initProfile();
  await setBag({ zring: 1, zc_electric: 1 });
  fastTimers();
  setReduceMotion(true);
  try {
    await fight({ answers: [true] });
    const bands0 = appended.filter((e) => e.className === 'battle-zband').length;
    await press(zBtn(), 'Z');
    assert.equal(appended.filter((e) => e.className === 'battle-zband').length, bands0);
    B.abortBattle();
  } finally { setReduceMotion(false); realTimers(); }
  const b = src('js/battle.js');
  const sf = b.slice(b.indexOf('function startFight('), b.indexOf('\n}\n', b.indexOf('function startFight(')));
  assert.ok(sf.includes("for (const b of stage.querySelectorAll('.battle-zband')) b.remove();"));
});

test('📤 ⚔️ 하루 칸 — 끝까지 한 판·이김·특별한 힘·맞힌 턴 없이 이긴 판 · 연습·도중에 닫은 판은 안 셈 · 한 줄', async () => {
  assert.deepEqual(Z.battleDayDelta({ outcome: 'win', power: 'boost', rightTurns: 2 }), { battleEnds: 1, battleWins: 1, battleZ: 1 });
  assert.deepEqual(Z.battleDayDelta({ outcome: 'win', power: 'mega', rightTurns: 0 }), { battleEnds: 1, battleWins: 1, battleMega: 1, battleNoHitWins: 1 });
  assert.deepEqual(Z.battleDayDelta({ outcome: 'lose', power: 'gmax', rightTurns: 0 }), { battleEnds: 1, battleGmax: 1 });
  assert.deepEqual(Z.battleDayDelta({ outcome: 'win', power: null, rightTurns: 0, pal: { id: 4 } }), { battleEnds: 1, battleWins: 1, battlePal: 1, battleNoHitWins: 1, battleNoHitPal: 1 }, '📣로 다 틀리고 이긴 판은 따로');
  assert.deepEqual(Z.battleDayDelta({ outcome: 'lose', rightTurns: 0, pal: { id: 4 } }), { battleEnds: 1, battlePal: 1 });
  for (const o of ['declined', 'quit', undefined]) assert.equal(Z.battleDayDelta({ outcome: o }), null);
  assert.equal(Z.battleDayLine({}), '');
  assert.equal(Z.battleDayLine({ battleEnds: 3, battleWins: 2, battleMega: 1, battleZ: 1, battleNoHitWins: 1 }), '⚔️ 배틀 끝까지 3판(이김 2) · 특별한 힘 💠 1 · Z 1 · 맞힌 턴 없이 이긴 판 1');
  assert.equal(Z.battleDayLine({ battleEnds: 1 }), '⚔️ 배틀 끝까지 1판(이김 0)');
  assert.equal(Z.battleDayLine({ battleEnds: 2, battleWins: 2, battlePal: 1, battleNoHitWins: 1, battleNoHitPal: 1 }), '⚔️ 배틀 끝까지 2판(이김 2) · 📣 1 · 맞힌 턴 없이 이긴 판 1(📣 1)');
  const e = db.emptyDaily('2026-11-30');
  for (const k of Z.BATTLE_DAILY) assert.equal(e[k], 0, `${k}는 DAILY_SUMS(병합 큰 쪽)`);
  // 실제 배틀 — 진 판 하나 + 연습 하나 + 도중에 닫은 판 하나 → 하루 칸에는 진 판만
  await xp.initProfile();
  await setBag({ zring: 1, zc_electric: 1 });
  const day = todayKey();
  const before = (await db.getDaily(day)) || {};
  fastTimers();
  try {
    let st = await fight({ answers: [] });
    await finishTo(st, '전광석화');
    st = await fight({ answers: [], practice: true });
    await finishTo(st, '전광석화');
    await fight({ answers: [] });
    await press(btn('전광석화'), '한 턴');
    B.abortBattle();
    for (let i = 0; i < 30; i++) await tick(); // 하루 칸 저장이 끝나게
  } finally { realTimers(); }
  const after = await db.getDaily(day);
  const d = (k) => (Number(after[k]) || 0) - (Number(before[k]) || 0);
  assert.deepEqual([d('battleEnds'), d('battleWins'), d('battleZ'), d('battleNoHitWins')], [1, 0, 0, 0], '진 판 하나만');
  // 📤 usage 글을 실제로 만들어 본다 — 그날 줄에 배틀 줄 · 읽는 법 한 줄 · 배틀이 없는 날엔 줄 없음
  const { usageFiles } = await import('../js/upload.js');
  const { PLACES } = await import('../js/usage.js');
  const D = '2026-11-30';
  const [f] = usageFiles([{ ...db.emptyDaily(D), appOpens: 1, battleEnds: 2, battleWins: 1, battleZ: 1 }], D, PLACES);
  const line = f.text.split('\n').find((l) => l.startsWith('- 11-30:'));
  assert.ok(line.includes('⚔️ 배틀 끝까지 2판(이김 1) · 특별한 힘 Z 1'), line);
  assert.ok(f.text.includes('- ⚔️ 배틀 = 트레이너 배틀을 끝까지 한 판'), '읽는 법 한 줄');
  const [g] = usageFiles([{ ...db.emptyDaily(D), appOpens: 1 }], D, PLACES);
  assert.ok(!g.text.split('\n').find((l) => l.startsWith('- 11-30:')).includes('⚔️ 배틀 끝까지'), '배틀 없는 날엔 줄 없음');
});

// ───────────────────── ④ 화면·글·배선 ─────────────────────
test('🎒 도감 ⭐ 칸 — 💍가 있으면 잡은 포켓몬 모두 · 없으면 변신 표 포켓몬에만 💍 안내 · 국어·논술 옛 안내 없음 · 만들기는 한 번만(buyItemWhy)', () => {
  const s = src('js/shop.js');
  const body = s.slice(s.indexOf('function renderForms('), s.indexOf('function option('));
  assert.ok(body.includes('const zOpen = !!mon && mon.caught !== false && hasZRing();'));
  assert.ok(body.includes('if (!forms && !zOpen && !teraOpen) { sec.hidden = true; return; }'), '💍·🔮 없으면 변신 없는 592종은 지금과 같다');
  assert.ok(body.includes("if (!hasZRing()) { notes.push('💍 Z링이 있으면 Z기술을 쓸 수 있어요 — 🛒 스톤 상점'); return; }"));
  assert.ok(body.includes('const r = await buyItemWhy(it.id);'));
  assert.ok(body.includes("if (!canBuy(it.id, coins(), bag).ok) { btn.disabled = true; short = true; }"));
  assert.ok(body.includes("'💰와 스톤이 조금 더 있어야 해요'"));
  assert.ok(body.includes('if (s && haveCount(mon.id) <= 0) { notes.push(`${it.ko}${josaEul(it.ko)} ${mon.ko}${josaEul(mon.ko)} 데리고 있을 때 만들 수 있어요`); continue; }'), '전용 Z는 지금 데리고 있을 때만 만든다(못 판다)');
  assert.ok(body.includes("if (isZyg && fmZygMega(forms) && zNow) notes.push('Z기술을 먼저 쓰면 그 배틀엔 💠 메가진화가 없어요 — 특별한 힘은 한 배틀에 하나');"), '🟢 지가르데');
  assert.ok(s.includes("else if (n > 0 && !it.once) btn.appendChild(el('span', 'own', `가방에 ${n}개`));"), '💍는 「이미 있어요」만');
  assert.ok(body.includes('원작에선 상대 HP의 3/4를 깎는 기술이에요 — 앱에서는 다른 Z기술과 같은 힘이에요'), '카푸Z');
  assert.ok(body.includes('원작에선 턴을 쓰는 기술이에요 — 앱에서는 메가진화처럼 턴을 안 써요'), '이브이Z');
  assert.ok(!s.includes('⚔️ 변신은 영어·수학 배틀에서'), '국어·논술은 v325부터 배틀이 있다');
  assert.ok(src('index.html').includes('<div class="mon-section-title">⭐ 변신 · Z기술 · 테라스탈 <span id="mon-form-now"'), '칸 제목 (테라 판에서 「· 테라스탈」)');
  // 상점: 한 번만 사는 것은 이미 있으면 흐린 「이미 있어요」 · 다른 창에서 먼저 샀으면 「벌써 가방에 있어요」
  assert.ok(s.includes("btn.appendChild(el('span', 'own', '이미 있어요'));"));
  assert.ok(s.includes("if (!ok && why === 'owned')"));
  // 가방 한 줄: Z크리스탈은 한 묶음
  assert.ok(src('js/pokedex.js').includes("parts.push(`Z ${"));
});

test('⚔️ 배선·CSS·sw — 💠·🍲·Z 줄 하나(formUsed 함께) · Z는 movesOf를 안 바꿈 · 새 CSS에 filter·끝없는 움직임·will-change 없음 · 움직임 줄이기 · sw에 ztera.js', () => {
  const b = src('js/battle.js');
  assert.ok(b.includes("['z', !!z, 'Z', z ? `${z.move}!` : '', zHint],"));
  assert.equal(b.match(/ui\.formUsed = false/g).length, 1, '배틀을 시작할 때만 (fix394)');
  assert.ok(b.includes('attackMult(right ? ui.form : null, ui.gmaxLeft, lv)'), '변신 배율은 맞힌 턴에만');
  assert.ok(!/attackMult\(ui\.form,/.test(b), '틀린 턴에도 곱하던 옛 줄 없음');
  const mv = b.slice(b.indexOf('export function movesOf('), b.indexOf('\n}\n', b.indexOf('export function movesOf(')));
  assert.ok(!mv.includes('z'), 'movesOf는 로켓단·게임기가 빌린다 — Z 갈래는 배틀 안 moveOf에만');
  const css = src('css/style.css');
  const blk = css.slice(css.indexOf('/* ⚡ Z기술 (Z 판)'), css.indexOf('@media (prefers-reduced-motion: reduce) { .battle-zband')).replace(/\/\*[\s\S]*?\*\//g, ''); // 주석 빼고
  assert.ok(blk.length > 100);
  assert.ok(!/filter|infinite|will-change|box-shadow|mix-blend/.test(blk), '2 GB 규칙');
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce) { .battle-zband { animation: none; display: none; } }'));
  assert.ok(blk.includes('100% { transform: translateX(0); opacity: 0; }'), '띠는 제자리에서 흐려진다 — 오른쪽으로 밀어내면 배틀 창 안에 가로 넘침 (내부 리뷰)');
  assert.ok(css.includes('@media (min-width: 900px) and (max-height: 760px) { .battle-card { max-width: 680px; } }'), '1024×600에서 💠🍲Z + 기술 + 물약 + 📣가 두 줄에 (걷기)');
  assert.match(src('sw.js'), /'\.\/js\/ztera\.js',/);
  assert.ok(!/^import /m.test(src('js/ztera.js')), 'ztera.js는 아무것도 import하지 않는다(items·db가 부른다 — 순환 없음)');
});

test('👀 아이 글 — Z 글에 셈 글(N/10·남은·앞으로·번 더)·영어 이름·비공식 「테라타입」이 없다', () => {
  const lines = [src('js/ztera.js'), src('js/shop.js').slice(src('js/shop.js').indexOf('function zOnlySection('), src('js/shop.js').indexOf('/** 🟢 지가르데 모습 고르기 칸')),
    src('js/battle.js').slice(src('js/battle.js').indexOf('function moveOf('), src('js/battle.js').indexOf('/**\n * 🔢 수학 턴'))].join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '') // 주석 빼고 — 아이 화면 글만
    .replace(/상대 HP의 3\/4/g, ''); // 원작 설명(카푸Z) — 셈 글이 아니다
  for (const bad of [/\d+\/\d+/, /남은 /, /앞으로 /, /\d+\s*번 더/, /Gigavolt|Z-Move|Z Move|Breakneck/i, /테라타입/]) assert.ok(!bad.test(lines), String(bad)); // 「한 번 더 누르면 바꿔요」(💎 확인)는 셈이 아니다
});
