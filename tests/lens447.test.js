// 👀 포켓몬 렌즈 (v447 — 12-01 진우 바람 → 아버님 기본안 「이대로」) — node --test tests/lens447.test.js
// 집 가게 소품(💰300 · 하나만) · 협탁 위 몬스터볼 무늬 렌즈 통 그림 · 침대와 같은 방에 놓이면 😴 낮잠에서 끼고 자고 아침에 뺀다 ·
// 보상·저장 칸 없음 · 누르면 쓰는 곳 안내 · 가게 카드 한 줄
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FURN, LENS_ID, FIRST_ROOM, SECOND_ROOM, furnById, houseBuyCheck, houseBuyRule, houseCost, leftOf } from '../js/house.js';
import { FURN_ART, furnArtSvg } from '../js/furnart.js';
import { PLAYS, lensRoom } from '../js/homeplay.js';
import { LENS_SAY, playLines, stageHtml, photoStageHtml, lensSvg } from '../js/playart.js';
import { emptyProfile, cloneProfile } from '../js/db.js';
import { LOOK_BASE } from '../js/avatar.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const T = 1_700_000_000_000;
const made = { made: true, gifted: true, look: { ...LOOK_BASE }, name: '', spot: { room: FIRST_ROOM, x: 7, y: 5 }, at: T };
/** rooms = [[방 id, 물건…]…] · own = 가방 */
const pf = (rooms, own = {}, extra = {}) => cloneProfile({
  ...emptyProfile(), coins: 1000, items: { f_bed: 1, ...own },
  house: { started: true, seq: 40, rooms: rooms.map(([id, items]) => ({ id, wall: '', floor: '', items })) }, avatar: made, ...extra,
});
const BED = { u: 1, id: 'f_bed', x: 0, y: 2 };
const LENS = { u: 2, id: LENS_ID, x: 2, y: 2 };

test('👀 자료 — 집 가게 소품 · 💰300 · 바닥 한 칸 · 하나만 · 그림은 코드(렌즈 이모지가 없다) · 놀기 단추는 없음', () => {
  assert.equal(LENS_ID, 'f_lens');
  const d = furnById(LENS_ID);
  assert.ok(d, 'FURN에 있다');
  assert.deepEqual([d.ko, d.group, d.price, d.at, d.w, d.max, d.art, d.emoji], ['포켓몬 렌즈', 'small', 300, 'floor', 1, 1, 'lens', '👀']);
  assert.deepEqual(houseCost(LENS_ID), { coins: 300, items: {} }, '스톤 없이 💰만');
  assert.equal(FURN.filter((f) => f.id === LENS_ID).length, 1);
  assert.equal(PLAYS[LENS_ID], undefined, '렌즈 자체로는 놀지 않는다(💗 길을 늘리지 않음) — 침대 낮잠에 붙는다');
});

test('👀 그림 — 협탁 위 몬스터볼 무늬 렌즈 통 둘(빨간 위 반쪽) · 낮은 상자 꼴', () => {
  assert.equal(FURN_ART.lens.shape, 'box');
  const svg = furnArtSvg('lens');
  assert.match(svg, /class="house-art is-box"/);
  assert.equal((svg.match(/fill="#e5484d"/g) || []).length, 2, '빨간 위 반쪽 둘(왼쪽·오른쪽 눈)');
  assert.equal((svg.match(/<circle /g) || []).length, 7, '눈 둘(바탕·단추·빛) + 손잡이');
});

test('👀 사기 — 💰300이 빠지고 하나만 · 둘째는 max · 이사 선물 전엔 못 삼', () => {
  const p = pf([[FIRST_ROOM, [BED]]]);
  assert.deepEqual(houseBuyCheck(p, LENS_ID), { ok: true, have: 0 });
  assert.deepEqual(houseBuyRule(p, LENS_ID), { ok: true });
  assert.equal(p.coins, 700);
  assert.equal(p.items[LENS_ID], 1);
  assert.deepEqual(leftOf(p), { [LENS_ID]: 1 }, '산 렌즈는 서랍에');
  assert.equal(houseBuyCheck(p, LENS_ID).why, 'max', '둘째는 못 삼');
  assert.equal(houseBuyRule(p, LENS_ID).ok, false);
  assert.equal(p.coins, 700, '못 사면 💰 그대로');
  // 2층이 있어도 하나 (한 가지 6개 한도보다 작은 쪽)
  const p2 = pf([[FIRST_ROOM, [BED]]], { x_wide: 1, x_floor2: 1, [LENS_ID]: 1 });
  assert.equal(houseBuyCheck(p2, LENS_ID).why, 'max');
  assert.equal(houseBuyCheck(pf([[FIRST_ROOM, []]], {}, { house: { rooms: [] } }), LENS_ID).why, 'gift');
});

test('👀 lensRoom — 그 방에 렌즈·침대가 놓였나 (서랍·다른 방은 아님)', () => {
  assert.deepEqual(lensRoom(pf([[FIRST_ROOM, [BED, LENS]]], { [LENS_ID]: 1 }), FIRST_ROOM), { lens: true, bed: true });
  assert.deepEqual(lensRoom(pf([[FIRST_ROOM, [BED]]], { [LENS_ID]: 1 }), FIRST_ROOM), { lens: false, bed: true }, '서랍에만 있으면 안 낌');
  const two = pf([[FIRST_ROOM, [BED]], [SECOND_ROOM, [{ ...LENS, u: 3 }]]], { [LENS_ID]: 1, x_wide: 1, x_floor2: 1 });
  assert.deepEqual(lensRoom(two, FIRST_ROOM), { lens: false, bed: true }, '렌즈가 2층이면 1층 침대 낮잠엔 안 낌');
  assert.deepEqual(lensRoom(two, SECOND_ROOM), { lens: true, bed: false }, '침대 없는 방 → 누르면 「침대가 있는 방에」');
  assert.deepEqual(lensRoom(pf([[FIRST_ROOM, [LENS]]]), FIRST_ROOM), { lens: false, bed: false }, '가방에 없는 렌즈는 읽을 때 빠진다(houseOf)');
  assert.deepEqual(lensRoom(null, FIRST_ROOM), { lens: false, bed: false });
});

test('👀 낮잠 말 — 렌즈면 [끼기, 쿨쿨, 아침, 빼기] · 아니면 그대로 · 끝말·다른 장면은 렌즈와 상관없음', () => {
  const plain = playLines('nap', { mon: '개굴닌자', name: '진우' });
  const lens = playLines('nap', { mon: '개굴닌자', name: '진우', lens: true });
  assert.equal(plain.start.length, 2);
  assert.deepEqual(lens.start, [LENS_SAY.put, ...plain.start, LENS_SAY.out]);
  assert.equal(lens.end, plain.end);
  assert.match(LENS_SAY.put, /^👀 포켓몬 렌즈를 끼고/);
  assert.match(LENS_SAY.out, /잘 보인다/);
  const alone = playLines('nap', { lens: true });
  assert.deepEqual([alone.start[0], alone.start.at(-1)], [LENS_SAY.put, LENS_SAY.out], '파트너 없이도');
  assert.deepEqual(playLines('sofa', { mon: '개굴닌자', lens: true }), playLines('sofa', { mon: '개굴닌자' }), '낮잠이 아니면 렌즈 말 없음');
  assert.deepEqual(playLines('nap', { lens: 0 }).start.length, 2);
});

test('👀 장면 무대 — 낮잠 + 렌즈면 머리판 위 렌즈 통(뚜껑 둘) · 렌즈 없거나 다른 장면·사진엔 없음', () => {
  const on = stageHtml('nap', { look: LOOK_BASE, lens: true });
  assert.equal((on.match(/class="pshow-lens"/g) || []).length, 1);
  assert.equal((on.match(/class="pv-lens-lid( is-r)?"/g) || []).length, 2, '뚜껑 둘(오른쪽은 바깥으로 — is-r)');
  assert.equal((on.match(/class="pv-lens-lid is-r"/g) || []).length, 1);
  assert.ok(!/class="pv-lid[" ]/.test(lensSvg()), '🧩 장난감 상자 뚜껑(.pv-lid — is-on이면 열림)과 이름이 겹치면 낮잠 내내 열려 있다');
  // 렌즈 통은 앞 판(이불) 뒤 · 어둠(.pshow-dim) 앞에 적는다 → 밤엔 같이 어두워진다
  assert.ok(on.indexOf('pshow-front') < on.indexOf('pshow-lens') && on.indexOf('pshow-lens') < on.indexOf('pshow-dim'));
  assert.ok(!stageHtml('nap', { look: LOOK_BASE }).includes('pshow-lens'));
  assert.ok(!stageHtml('sofa', { look: LOOK_BASE, lens: true }).includes('pshow-lens'));
  assert.ok(!photoStageHtml({ scene: 'nap', look: LOOK_BASE }).includes('pshow-lens'), '사진엔 렌즈 통 없음(아침 모습)');
  assert.equal(lensSvg(), lensSvg(), '순수');
});

test('👀 잇기 — 놀기·손님 놀기 둘 다 lensRoom으로 · 장면 차례 · 건너뛰면 뚜껑 닫힘 · 누르면 안내 · 가게 카드', async () => {
  const hv = src('js/houseview.js');
  assert.equal((hv.match(/lens: scene === 'nap' && lensRoom\(pf, rid\)\.lens/g) || []).length, 2, '내 놀기·손님 놀기');
  assert.match(hv, /d\.id === LENS_ID && ui\.sel\) ui\.msg = lensRoom\(getProfileSnapshot\(\), roomId\(\)\)\.bed \? LENS_HINT\.bed : LENS_HINT\.none/);
  assert.match(hv, /if \(it\.id === LENS_ID\) b\.appendChild\(el\('span', 'house-shop-what', LENS_HINT\.shop\)\)/);
  const { LENS_HINT } = await import('../js/houseview.js');
  assert.deepEqual(Object.keys(LENS_HINT).sort(), ['bed', 'none', 'shop']);
  assert.match(LENS_HINT.none, /침대가 있는 방/);
  const ps = src('js/playshow.js');
  assert.match(ps, /lens: !!o\.lens \}, o\.day\)/, 'showPlay가 playLines에 렌즈를 넘긴다');
  assert.match(ps, /const lens = !!stage\.querySelector\('\.pshow-lens'\);\n {2}const \[put, sleep, wake, out\] = lens \? L\.start : \[null, L\.start\[0\], L\.start\[1\], null\];/);
  assert.match(ps, /stage\.classList\.remove\('is-night', 'is-lens-open'\)/, '건너뛰면 끝 모습에서 뚜껑을 닫는다');
  // 차례: 끼기 말 → 뚜껑·✨(눈) → 쿨쿨 … 아침 → 빼기 말 → 뚜껑·✨(통) (움직임은 걷기 walk447·still447로 봄)
  const nap = ps.slice(ps.indexOf('async function runNap'), ps.indexOf('async function runSofa'));
  assert.match(nap, /say\(put\);\n {4}stage\.classList\.add\('is-on'\);\n {4}if \(!\(await lensStep\(stage, true\)\)\) return;/);
  assert.match(nap, /say\(out\);\n {2}if \(!\(await lensStep\(stage, false\)\)\) return;/);
  assert.ok(nap.indexOf('lensStep(stage, true)') < nap.indexOf("'is-night'") && nap.indexOf("'is-morning'") < nap.indexOf('lensStep(stage, false)'));
  const css = src('css/style.css');
  assert.match(css, /\.pshow-stage\.is-lens-open \.pshow-lens \.pv-lens-lid \{ transform: rotate\(-40deg\); \}/);
  assert.match(css, /\.pshow-stage\.is-lens-open \.pshow-lens \.pv-lens-lid\.is-r \{ transform: rotate\(40deg\); \}/);
  assert.ok(!/^\.pv-lens-lid|[^-]pv-lens-lid \{[^}]*is-on/m.test(css), '뚜껑은 is-lens-open일 때만 열린다');
  assert.match(css, /\.pshow-lens \{ position: absolute;[^}]*z-index: 3;/, '어둠(z 4) 아래');
});

test('👀 판 번호 — sw·앱 같고 v447 이상', () => {
  const sw = src('sw.js').match(/CACHE_VERSION = 'v(\d+)'/);
  const app = src('js/version.js').match(/APP_VERSION = 'v(\d+)'/);
  assert.equal(sw[1], app[1]);
  assert.ok(Number(sw[1]) >= 447);
});
