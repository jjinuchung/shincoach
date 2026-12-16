// 🛑 v451 집 꺼짐 조사 뒤 (12-11 아버님 「추천대로」) — node --test tests/house451.test.js
// ⓐ 블랙박스가 「🏡 집」 다음에 집 안 어디였나(층·가게·옷장·앨범·뺄 사진 고르기·손님·놀이 장면·냉장고…)를 적는다
// ⓒ 닫을 때 비우기 — 집 몸통(#house-body) · 영어 영상 전체 대사 목록(#script-list)
// ⓑ 앨범 가볍게 — 사진 속 움직임을 「-30s 멈춤」 → 「0초로 끝냄」 (시안 5pSbba1Dtb5Kmq7zKgiPnZ 뒤 아버님 「추천대로」)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PLAY_TAG, houseSceneLine } from '../js/housescene.js';
import { PHOTO_SCENES } from '../js/photo.js';
import { setScene, sceneLine, crashOf, crashLine } from '../js/blackbox.js';
import { APP_VERSION } from '../js/version.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
/** 함수 몸통 (이름부터 다음 맨 앞 `}`까지) */
const body = (text, head) => {
  const i = text.indexOf(head);
  assert.ok(i >= 0, `${head} 없음`);
  return text.slice(i, text.indexOf('\n}\n', i) + 2);
};

test('🛑 앱 판 v451부터 — sw.js와 같은 판 (판 글자는 그 판 시험이 못 박는다 — v452 kitchen452)', () => {
  assert.ok(Number(APP_VERSION.slice(1)) >= 451, APP_VERSION);
  assert.match(src('sw.js'), new RegExp(`const CACHE_VERSION = '${APP_VERSION}';`));
});

test('ⓐ 집 안 자리 한 줄 — 탭·층', () => {
  assert.equal(houseSceneLine({ tab: 'room', floor: '1층' }), '🏠 1층');
  assert.equal(houseSceneLine({ tab: 'room', floor: '2층' }), '🏠 2층');
  assert.equal(houseSceneLine({ tab: 'room', floor: '' }), '🏠 방', '방이 하나면 층 이름 없이');
  assert.equal(houseSceneLine({ tab: 'shop', shop: 'furn' }), '🛒 가구 상점');
  assert.equal(houseSceneLine({ tab: 'shop', shop: 'mart' }), '🥕 마트');
  assert.equal(houseSceneLine({ tab: 'closet' }), '👕 옷장');
  assert.equal(houseSceneLine({ tab: 'album', photos: 30 }), '📷 앨범 30장');
  assert.equal(houseSceneLine({ tab: 'album', photos: 30, drop: true }), '📷 앨범 30장 · 뺄 사진 고르기', '꽉 찬 앨범 — 손님 사진 뒤 저절로 열리는 자리');
  assert.equal(houseSceneLine({ tab: 'album', photos: 0 }), '📷 앨범');
});

test('ⓐ 방 위에 뜬 것 — 캡슐 고르기·손님·계단 · 놀이 장면은 손님과인지 · 냉장고·사진 크게·다 쉰 연출', () => {
  assert.equal(houseSceneLine({ tab: 'room', floor: '2층', guest: true, play: 'meal', playGuest: true }), '🏠 2층 · 🐾 손님 · 🎬 🍚 밥(손님과)');
  assert.equal(houseSceneLine({ tab: 'room', floor: '1층', play: 'nap' }), '🏠 1층 · 🎬 😴 낮잠');
  assert.equal(houseSceneLine({ tab: 'room', floor: '1층', panel: 'pick' }), '🏠 1층 · 💊 쉴 포켓몬 고르기');
  assert.equal(houseSceneLine({ tab: 'room', floor: '1층', panel: 'evo' }), '🏠 1층 · ✨ 깜짝 진화 고르기');
  assert.equal(houseSceneLine({ tab: 'room', floor: '1층', climb: true }), '🏠 1층 · 계단 오르내림');
  assert.equal(houseSceneLine({ tab: 'room', floor: '1층', fridge: true }), '🏠 1층 · 🧊 냉장고');
  assert.equal(houseSceneLine({ tab: 'album', photos: 12, big: true }), '📷 앨범 12장 · 🔍 사진 크게');
  assert.equal(houseSceneLine({ tab: 'room', floor: '1층', rest: true }), '🏠 1층 · 💊 다 쉰 연출');
  assert.equal(houseSceneLine({ tab: 'room', play: 'zzz' }), '🏠 방 · 🎬 놀이', '모르는 장면은 「놀이」');
  // 손님·캡슐 고르기·계단은 방에서만 (가게·앨범에 덮여 있으면 안 적는다)
  assert.equal(houseSceneLine({ tab: 'shop', shop: 'mart', guest: true, climb: true, panel: 'pick' }), '🥕 마트');
});

test('ⓐ 꼴이 틀린 값은 없는 것으로 — 던지지 않는다', () => {
  for (const bad of [null, undefined, 'x', 3]) assert.equal(houseSceneLine(bad), '🏠 방');
  for (const photos of [NaN, -1, 1.5, '30', Infinity]) assert.equal(houseSceneLine({ tab: 'album', photos }), '📷 앨범', `photos ${photos}`);
  assert.equal(houseSceneLine({ tab: 'room', floor: 7, play: 5 }), '🏠 방');
});

test('ⓐ 놀이 장면 이름 — 사진이 되는 장면 모두에 있다(새 장면을 더하면 여기도)', () => {
  for (const s of PHOTO_SCENES) assert.ok(PLAY_TAG[s], `${s} 이름 없음`);
  assert.equal(Object.keys(PLAY_TAG).length, PHOTO_SCENES.length);
});

test('ⓐ 블랙박스까지 — setScene(house) 줄이 「🏡 집」 다음에 붙는다 · 늘 있는 하루 끝 길은 80자 안', () => {
  const line = houseSceneLine({ tab: 'room', floor: '2층', guest: true, play: 'hello', playGuest: true });
  setScene('t451house', () => line);
  setScene('t451game', () => '🎮 고르기');
  assert.equal(sceneLine(['t451home', 't451game', 't451house']), `🎮 고르기 · ${line}`);
  assert.ok(sceneLine(['t451game', 't451house']).length < 80, '게임기 줄과 함께여도 잘리지 않는다');
  const c = crashOf({ sid: 's', at: 1_765_000_000_000, vis: 1, view: 'home', over: ['house'], scene: '📷 앨범 30장 · 뺄 사진 고르기', mic: 77 });
  assert.match(crashLine(c), /보던 중 꺼짐 · 🏠 홈 · 🏡 집 · 📷 앨범 30장 · 뺄 사진 고르기 · 마이크 77번째/);
});

test('ⓐ 연결 — houseview가 setScene(house)로 걸고 · 닫혀 있으면 빈 줄 · 탭·층·손님·사진 수·떠 있는 창을 넘긴다', () => {
  const hv = src('js/houseview.js');
  assert.match(hv, /^setScene\('house', houseScene\);$/m);
  assert.match(hv, /import \{ setScene \} from '\.\/blackbox\.js';/);
  const f = body(hv, 'function houseScene() {');
  assert.match(f, /if \(!ui\.open\) return '';/);
  assert.match(f, /const ready = !profileLoading\(\);/, '읽는 중엔 프로필에서 읽지 않는다');
  for (const k of ['tab: ui.tab', 'shop: ui.shopSub', 'drop: !!ui.pendingPhoto', "panel: ui.evoAsk ? 'evo' : ui.pick ? 'pick' : ''", 'climb: !!ui.climb',
    'fridge: isFridgeOpen()', 'big: isPhotoBigOpen()', 'rest: isRestShowOpen()', 'play: pl ? pl.scene : \'\'', 'playGuest: !!(pl && pl.guest)',
    "photos: ready && ui.tab === 'album' ? photosNow().list.length : 0", 'guest: !!(gs && gs.room === rid)']) assert.ok(f.includes(k), `houseScene에 ${k}`);
  assert.match(f, /floor: ready && houseShapeNow\(\)\.rooms\.length > 1 \? FLOOR_KO\[rid\] \|\| '' : ''/);
  // 떠 있는 창을 묻는 함수
  assert.match(src('js/playshow.js'), /export function playNow\(\) \{\n  return box && !box\.hidden && cur \? \{ scene: cur\.scene, guest: !!\(cur\.o && cur\.o\.guest\) \} : null;\n\}/);
  assert.match(src('js/photoview.js'), /export function isPhotoBigOpen\(\) \{\n  return !!big && !big\.hidden;\n\}/);
  assert.match(src('js/blackbox.js'), /'- \(v451\) 🏡 집 다음 줄 = 집 안 어디였나/, '읽는 법 한 줄');
  assert.match(src('sw.js'), /'\.\/js\/housescene\.js', /, '오프라인 받기 목록');
});

test('ⓒ 집을 닫으면 몸통을 비운다 — 숨긴 다음 · 열 때 render가 다시 그린다', () => {
  const hv = src('js/houseview.js');
  const close = body(hv, 'export function closeHouse() {');
  const hide = close.indexOf("$('house').hidden = true;");
  const empty = close.indexOf("$('house-body').innerHTML = '';");
  assert.ok(hide > 0 && empty > hide, '숨긴 뒤 비운다');
  assert.match(body(hv, 'function render() {'), /body\.innerHTML = '';/, '여는 render는 몸통을 새로 그린다');
  assert.match(body(hv, 'export function openHouse(opts = {}) {'), /\n  render\(\);\n/);
});

test('ⓒ 영어 영상을 닫으면 전체 대사 목록을 비운다 — 닫힌 채 설정을 바꿔도 다시 채우지 않는다', () => {
  const pl = src('js/player.js');
  const close = body(pl, 'function closeMedia() {');
  assert.match(close, /const list = \$\('script-list'\);\n  if \(list\) list\.innerHTML = '';\n\}$/, 'closeMedia 끝에서');
  // 여는 길도 closeMedia를 먼저 부른 뒤 대사를 새로 만든다
  const open = pl.slice(pl.indexOf('  closeMedia();\n  state.open = true;'), pl.indexOf('  renderScriptList();\n  renderJourney();'));
  assert.ok(open.length > 0 && open.includes('state.cues = buildCues(item);'), '열 때 closeMedia → cues → renderScriptList');
  assert.match(pl, /if \(mergeChanged && state\.open && state\.item\) \{/);
  assert.equal((pl.match(/mergeChanged && state\.item\)/g) || []).length, 0);
  // 목록을 읽는 곳은 모두 빈 목록에도 괜찮다 (찾은 줄이 없으면 아무것도 안 한다)
  const guarded = [...pl.matchAll(/const (\w+) = \$\('script-list'\)\.querySelector\([^;]+;\n\s*if \((\w+)\)/g)];
  assert.equal(guarded.length, 3, '바로 다음 줄이 if로 막힌 곳이 셋 (Codex 272차 P3 — 막는 줄을 지우면 여기서 걸린다)');
  for (const m of guarded) assert.equal(m[1], m[2], `${m[1]}을 막는다`);
  assert.equal((pl.match(/\$\('script-list'\)\.querySelector\(/g) || []).length, 3, 'querySelector로 읽는 곳도 셋 — 새로 읽는 곳이 생기면 막혔는지 볼 것');
});

test('ⓑ 사진 속 움직임은 0초로 끝낸다 — 멈춘 움직임은 Chrome이 판(합성 층)을 따로 둔다 · animation: none은 끝 모습을 잃는다', () => {
  const css = src('css/style.css');
  const rules = css.split('\n').filter((l) => l.startsWith('.pshow-stage.is-photo, '));
  assert.equal(rules.length, 1);
  const [sel, decl] = rules[0].split(/\s*\{\s*/);
  assert.deepEqual(sel.split(/\s*,\s*/), ['.pshow-stage.is-photo', '.pshow-stage.is-photo *', '.pshow-stage.is-photo::before', '.pshow-stage.is-photo::after',
    '.pshow-stage.is-photo *::before', '.pshow-stage.is-photo *::after'], '무대 · 안의 모두 · 가상 요소(💗 테두리·✨)까지');
  assert.deepEqual(decl.replace(/\s*\}\s*$/, '').split(/\s*;\s*/).filter(Boolean), ['animation-duration: 0s !important', 'animation-delay: 0s !important',
    'animation-iteration-count: 1 !important', 'animation-play-state: running !important', 'transition: none !important']);
  // 0초 + 한 번 + 돌림 = 끝난 움직임 → forwards 끝 모습(🎮 CLEAR! · 밥 다 먹음)은 남고 판은 없다
  assert.ok(!/\.is-photo[^{]*\{[^}]*(paused|-30s|animation:\s*none)/.test(css), '사진 무대를 멈추거나 움직임을 지우는 규칙이 없다');
  assert.match(css, /^\.pv-clear \{ opacity: 0;/m);
  assert.match(css, /^\.pshow-stage\.is-clear \.pv-clear \{ animation: pv-pop 0\.5s ease-out forwards; \}$/m, '🎮 CLEAR!는 forwards로만 보인다(이 시험의 까닭)');
  // Codex 273차 P3 — .is-photo를 안 쓰는 뒤 규칙이 끝 모습을 지워도 잡히게: CLEAR!를 만지는 규칙은 위 둘뿐 · 장면 속 움직임을 !important로 지우는 규칙은 「움직임 줄이기」 안에만
  assert.equal(css.split('\n').filter((l) => l.includes('.pv-clear')).length, 2, '.pv-clear 규칙은 바탕(opacity 0)과 forwards 둘뿐');
  const lines = css.split('\n');
  lines.forEach((l, i) => {
    if (!/animation(-name)?:\s*none\s*!important/.test(l) || !/\.(pshow|pv)-/.test(l)) return;
    let j = i;
    while (j > 0 && !lines[j].startsWith('@media') && (j === i || /^\s/.test(lines[j]))) j--;
    assert.ok(lines[j].startsWith('@media') && lines[j].includes('prefers-reduced-motion') && (j === i || !/\}\s*$/.test(lines[j])), `${i + 1}줄 — 장면 속 움직임을 !important로 지우는 규칙이 움직임 줄이기 밖에 있다`);
  });
  // 사진 무대를 만드는 곳은 하나 · .is-photo를 다는 것도 그 하나
  assert.equal((src('js/playart.js').match(/'is-photo'/g) || []).length, 1);
});
