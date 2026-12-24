// 🏮 베트남 기념 가게 (v481 — 아버님 「한 1,000에 · 다른 데는 절대 못 사」)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WEAR, wearById, wearBuyCheck, wearBuyRule, avatarOf, avatarLookRule, outfitPatch, canWear, lookOf } from '../js/avatar.js';
import { avatarSvg } from '../js/avatarart.js';
import { shopOf, closetOf, vietShopOf, vietShopBox } from '../js/avatarview.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const VIET = WEAR.filter((w) => w.viet);
const pf = (coins = 9000, items = {}) => ({ coins, items: { ...items }, avatar: { made: true, gifted: true, look: {}, at: 1 } });

test('🏮 물건 — 일곱 · 모두 💰 1,000만 · 스톤·공짜·선물·날씨·낚시 가게와 겹치지 않음', () => {
  assert.equal(VIET.length, 7);
  for (const w of VIET) {
    assert.equal(w.price, 1000, w.id);
    assert.ok(!w.stones && !w.free && !w.gift && !w.wx && !w.lake && !w.special, w.id);
    assert.match(w.id, /^a_vn_/);
  }
  assert.deepEqual(vietShopOf(), VIET.map((w) => w.id));
});

test('🏮 다른 데서는 절대 못 산다 — 옷 가게에 없음 · 기념 가게가 아니면 사기 거절(코인·가방 그대로) · 낚시 채비 가게 길도', () => {
  const shop = shopOf(pf());
  for (const w of VIET) {
    assert.ok(![...shop.plain, ...shop.special].includes(w.id), w.id);
    const p = pf();
    const before = JSON.stringify(p);
    assert.deepEqual(wearBuyCheck(p, w.id), { ok: false, why: 'viet' });
    assert.deepEqual(wearBuyCheck(p, w.id, 1), { ok: false, why: 'viet' }, 'true만');
    assert.deepEqual(wearBuyRule(p, w.id, 5), { ok: false, why: 'viet' });
    assert.equal(JSON.stringify(p), before);
    assert.equal(canWear(p, w.id), false);
  }
  assert.ok(!/a_vn_/.test(src('js/fishing.js') + src('js/items.js') + src('js/xp.js')), '다른 가게 목록에 없다');
});

test('🏮 사기 — 1,000 빠지고 바로 입음 · 두 번 못 삼 · 모자라면 거절 · 가게가 닫혀도 계속 입는다', () => {
  for (const w of VIET) {
    const p = pf(1000);
    assert.deepEqual(wearBuyRule(p, w.id, 5, true, true), { ok: true }, w.id);
    assert.equal(p.coins, 0);
    assert.equal(p.items[w.id], 1);
    assert.equal(avatarOf(p).look[w.slot], w.id);
    assert.ok(closetOf(p, w.slot).includes(w.id));
    p.coins = 5000;
    assert.deepEqual(wearBuyRule(p, w.id, 6, true, true), { ok: false, why: 'owned' });
    assert.equal(p.coins, 5000);
    assert.equal(avatarLookRule(p, { [w.slot]: w.id }, 9).ok, true);
  }
  assert.deepEqual(wearBuyCheck(pf(999), 'a_vn_hat', true), { ok: false, why: 'short', shortCoins: 1, shortStones: {} });
  assert.equal(wearBuyCheck({ coins: 9000, items: {} }, 'a_vn_hat', true).why, 'made');
  assert.deepEqual(wearBuyCheck(pf(), 'a_hat_cap', true), { ok: true }, '보통 옷은 그대로');
});

test('🏮 차림 — 머리·아오자이·비단 바지를 다 가졌을 때만 한 번에 입기', () => {
  assert.equal(outfitPatch(pf(0, { a_vn_hat: 1, a_vn_top_red: 1 }), 'viet'), null);
  assert.deepEqual(outfitPatch(pf(0, { a_vn_turban: 1, a_vn_top_blue: 1, a_vn_bot: 1 }), 'viet'), { hat: 'a_vn_turban', top: 'a_vn_top_blue', bottom: 'a_vn_bot' });
});

test('🎨 그림 — 옷마다 다르게 · 머리 모양마다 NaN 없음 · 갓은 머리카락을 갓 아래만', () => {
  const base = avatarSvg({});
  for (const w of VIET) {
    for (const hair of ['short', 'spiky', 'bowl', 'side']) {
      const s = avatarSvg({ hair, [w.slot]: w.id });
      assert.ok(!/NaN|undefined/.test(s), `${w.id} ${hair}`);
    }
    assert.notEqual(avatarSvg({ [w.slot]: w.id }), base, w.id);
    assert.equal(lookOf({ [w.slot]: w.id })[w.slot], w.id);
  }
  const under = 'M0 26 H100 V124 H0 Z';
  assert.ok(avatarSvg({ hair: 'spiky', hat: 'a_vn_hat' }).includes(under));
  assert.ok(!avatarSvg({ hair: 'spiky', hat: 'a_vn_turban' }).includes(under));
  // 바구니는 배낭과 다른 모양(색만 바꾼 배낭이 아님)
  assert.ok(avatarSvg({ bag: 'a_vn_bag' }).includes('M22.6 54.6 L77.4 54.6'));
  assert.ok(!avatarSvg({ bag: 'a_bag_back' }).includes('M22.6 54.6 L77.4 54.6'));
  assert.ok(wearById('a_vn_hat'));
});

test('🏮 가게는 ⚙ 베트남 꾸미기가 켜졌을 때만 · 상점 맨 위와 옷장 두 곳 · 집 창의 저장 길로', () => {
  assert.equal(vietShopBox({ profile: pf() }, false), null);
  assert.equal(vietShopBox({ profile: pf() }), null, '설정이 없으면 닫힘');
  const h = src('js/houseview.js');
  assert.match(h, /const viet = vietShopBox\(closetCtx\(\)\);[^\n]*\n\s*if \(viet\) body\.appendChild\(viet\);\n\s*body\.appendChild\(shopBox\(\)\);/);
  const v = src('js/avatarview.js');
  assert.match(v, /const viet = vietShopBox\(ctx\);\n\s*if \(viet\) groups\.appendChild\(viet\);/);
  assert.match(v, /wearBuyRule\(p, id, Date\.now\(\), true, viet\)/);
  assert.match(v, /if \(viet && !vietOn\(\)\)/);
});
