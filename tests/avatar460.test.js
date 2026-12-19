// 🎨 v460 진우 캐릭터 새 그림(모험 RPG풍) — 12-19 진우 「도형 붙인 것 같다」 → 시안 → 아버님 「모험 RPG풍으로 하자」
// 지키는 것: 자르기 id는 이름표+모양(같은 id면 같은 모양) · 사진·옷장 작은 그림은 <img> 한 장(앨범 30장·단추 50여 개가 무거워지지 않게) ·
// 걷기 팔다리 CSS와 움직임 줄이기 · 그림 무게 상한 · 판 v460
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { avatarSvg } from '../js/avatarart.js';
import { WEAR } from '../js/avatar.js';
import { stageHtml, photoStageHtml } from '../js/playart.js';

const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const TRAINER = { hair: 'spiky', eyes: 'shine', top: 'a_top_trainer', hat: 'a_hat_trainer', gloves: 'a_glove_green', bag: 'a_bag_trainer' };
const clipsOf = (svg) => Object.fromEntries([...svg.matchAll(/<clipPath id="([^"]+)">(.*?)<\/clipPath>/g)].map((m) => [m[1], m[2]]));

test('🎨 자르기 id = 이름표+모양 — 이름표가 같은 그림 둘이 한 화면에 있어도 같은 id는 늘 같은 모양(다른 모습·옷이어도)', () => {
  const looks = [{}, TRAINER, { top: 'a_top_galaxy', cape: 'a_cape', hat: 'a_crown', hair: 'bowl' }, { top: 'a_top_fishvest', hat: 'a_hat_fish', shoes: 'a_shoe_boots', hair: 'side' }];
  const seen = {};
  for (const l of looks) {
    for (const [id, body] of Object.entries(clipsOf(avatarSvg(l, { uid: 'room' })))) {
      assert.match(id, /^avroom-[0-9a-z]+$/);
      if (seen[id] !== undefined) assert.equal(body, seen[id], `${id}는 모양이 하나`);
      seen[id] = body;
    }
  }
  assert.ok(Object.keys(seen).length >= 15);
  // 이름표가 다르면 id도 다르다
  const a = Object.keys(clipsOf(avatarSvg({}, { uid: 'p1' })));
  const b = Object.keys(clipsOf(avatarSvg({}, { uid: 'p2' })));
  assert.equal(a.filter((x) => b.includes(x)).length, 0);
});

test('🎨 그림 무게 — 가장 많이 입어도 요소 260개 아래 · 옷마다 깨진 값 없음 · 팔 둘·다리 둘·몸 묶음(걷기 CSS가 잡는 곳)', () => {
  const heavy = avatarSvg({ ...TRAINER, cape: 'a_cape' }, { uid: 'h' });
  const els = (heavy.match(/<[a-zA-Z]/g) || []).length;
  assert.ok(els < 260, `요소 ${els}`);
  for (const w of WEAR) {
    const s = avatarSvg({ [w.slot]: w.id }, { uid: 'w' });
    assert.equal(/undefined|NaN|null/.test(s), false, w.id);
    assert.equal((s.match(/class="av-leg /g) || []).length, 2, `${w.id} 다리`);
    assert.equal((s.match(/class="av-arm /g) || []).length, 2, `${w.id} 팔`);
    assert.equal((s.match(/class="av-body"/g) || []).length, 1, `${w.id} 몸`);
  }
});

test('📷 사진 속 캐릭터는 <img> 한 장(그림 안 이름이 갇힌다) · 움직이는 놀기 장면은 SVG 그대로', () => {
  const rec = { id: 'phabcdef', at: Date.now(), scene: 'tv', mon: 0, look: TRAINER };
  const ph = photoStageHtml(rec, { uid: 'ph7' });
  const m = ph.match(/<img class="pshow-me-art" src="data:image\/svg\+xml;charset=utf-8,([^"]+)" alt="" draggable="false">/);
  assert.ok(m, '사진 캐릭터 그림 한 장');
  const inner = decodeURIComponent(m[1]);
  assert.ok(inner.startsWith('<svg viewBox="0 0 100 124"') && inner.includes('class="av-body"'), '그림 안은 새 그림');
  assert.equal(ph.includes('class="av-body"'), false, '사진 무대에 캐릭터 SVG가 펼쳐지지 않는다');
  assert.equal(/["<>\s]/.test(m[1]), false, '그림 주소 안에 따옴표·꺾쇠·빈칸 없음(encodeURIComponent)');
  // 같은 모습이면 사진마다 이름표가 달라도 같은 그림 주소(그림 하나를 함께 쓴다 — Codex 298 P3)
  const srcOf = (h) => (h.match(/<img class="pshow-me-art" src="([^"]+)"/) || [])[1];
  assert.equal(srcOf(photoStageHtml(rec, { uid: 'ph8' })), m[0].match(/src="([^"]+)"/)[1]);
  assert.notEqual(srcOf(photoStageHtml({ ...rec, look: { ...TRAINER, hat: '' } }, { uid: 'ph9' })), srcOf(ph), '모습이 다르면 다른 그림');
  const live = stageHtml('tv', { look: TRAINER, name: '진우', uid: 'show' });
  assert.ok(live.includes('<svg class="pshow-me-art"') && live.includes('class="av-body"'), '놀기 장면은 SVG(팔다리 움직임이 이어진다)');
  assert.equal(live.includes('data:image/svg+xml'), false);
});

test('👕 옷장 — 고르기 단추·가게 칸의 작은 그림은 <img>(imgOf) · 큰 거울만 SVG · 크기 규칙은 img에도', () => {
  const v = src('js/avatarview.js');
  assert.match(v, /const imgOf = \(look, cls\) => `<img class="\$\{cls\}" src="\$\{avatarSrc\(look, \{ uid: 'i', shadow: false \}\)\}" alt="" draggable="false">`;/);
  assert.ok(v.includes("imgOf({ ...look, [key]: val }, 'closet-opt-art')"), '고르기 단추');
  assert.ok(v.includes("imgOf({ ...look, [w.slot]: id }, 'closet-shop-art')"), '가게 칸');
  assert.ok(v.includes("svgOf(look, { title: `${tagOf(name)}의 모습` })"), '거울은 SVG');
  assert.equal((v.match(/svgOf\(/g) || []).length, 1, '작은 그림에 SVG가 다시 쓰이지 않는다');
  const css = src('css/style.css');
  assert.ok(css.includes('.closet-opt-art { display: block; width: 52px; height: 64px; }'));
  assert.ok(css.includes('.closet-shop-art { display: block; width: 64px; height: 80px; }'));
});

test('🚶 걷기 — 다리는 번갈아(한쪽 거꾸로) · 팔은 한쪽이 벌어질 때 다른 쪽이 붙음(오른팔은 뒤집힌 묶음이라 거꾸로 돌려야 두 손이 같은 쪽 — 날갯짓 아님) · 몸 흔들기 ±3° · 움직임 줄이기면 모두 멈춤', () => {
  const css = src('css/style.css');
  assert.ok(css.includes('.is-walk > .house-me-art .av-leg-l { animation: av-leg 0.3s ease-in-out infinite alternate; }'));
  assert.ok(css.includes('.is-walk > .house-me-art .av-leg-r { animation: av-leg 0.3s ease-in-out infinite alternate-reverse; }'));
  assert.ok(css.includes('.is-walk > .house-me-art .av-arm { transform-box: fill-box; transform-origin: 70% 6%; animation: av-arm 0.3s ease-in-out infinite alternate; }'));
  assert.ok(css.includes('.is-walk > .house-me-art .av-arm-r { animation-direction: alternate-reverse; }'));
  assert.ok(css.includes('@keyframes house-waddle { from { transform: translateX(-50%) rotate(-3deg); }'));
  const rm = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce) {\n  .is-walk > .house-me-art, .is-walk > .house-pal-img'));
  assert.ok(rm.slice(0, 300).includes('.is-walk > .house-me-art .av-leg, .is-walk > .house-me-art .av-arm { animation: none !important; }'));
});

test('👀 눈 셋 — 동그란 눈·반짝이는 눈은 색 눈동자(위가 짙은 칠) · 반짝이는 눈만 별 반짝이 · 웃는 눈은 눈동자 없이 감은 곡선', () => {
  const iris = (s) => /fill="url\(#av[^)]*-ir\)"/.test(s);
  const dot = avatarSvg({ eyes: 'dot' }, { uid: 'e1' });
  const shine = avatarSvg({ eyes: 'shine' }, { uid: 'e2' });
  const smile = avatarSvg({ eyes: 'smile' }, { uid: 'e3' });
  assert.ok(iris(dot) && iris(shine), '눈동자');
  assert.equal(iris(smile), false, '웃는 눈엔 눈동자 없음');
  assert.equal((smile.match(/<path d="M[\d.]+ 39\.8 Q[\d.]+ 34\.6 [\d.]+ 39\.8" fill="none" stroke="#2a1a14" stroke-width="2" stroke-linecap="round"\/>/g) || []).length, 2, '감은 눈 둘');
  const star = (s) => (s.match(/l0\.5 -1\.1 l0\.5 1\.1 l1\.1 0\.5/g) || []).length;
  assert.equal(star(shine), 2, '반짝이 둘');
  assert.equal(star(dot), 0);
});

test('🧢 모자·머리는 그림 틀(0~100 × 0~124) 안 — <img>로 그리면 틀 밖은 잘린다 (털모자 방울 · Codex 298 P3)', () => {
  const s = avatarSvg({ hat: 'a_hat_beanie' }, { uid: 'b' });
  const m = s.match(/<path d="M([\d.]+) ([\d.]+) a([\d.]+) [\d.]+ 0 1 0 [\d.]+ 0 a[\d.]+ [\d.]+ 0 1 0 -[\d.]+ 0 Z" fill="#ffffff"\/>/);
  assert.ok(m, '방울');
  assert.ok(Number(m[2]) - Number(m[3]) - 0.6 >= 0, `방울 위 끝 ${Number(m[2]) - Number(m[3])}`);
});

test('🎨 판 v460 이상 · sw 판 같음', () => {
  const ver = (re, f) => Number((src(f).match(re) || [])[1]);
  const apv = ver(/APP_VERSION = 'v(\d+)'/, 'js/version.js');
  assert.ok(apv >= 460, `앱 판 ${apv}`);
  assert.equal(ver(/CACHE_VERSION = 'v(\d+)'/, 'sw.js'), apv);
});

test('🖼️ 그림 주소 한 곳(avatarSrc · /simplify) — 내용은 avatarSvg 그대로 · 같은 모습은 담아 둔 주소 · 무늬가 바뀌면 다시 · 닫으면 비움 · 옷장·사진·낚시터가 함께 씀', async () => {
  const art = await import('../js/avatarart.js');
  const look = { skin: 's2', hair: 'short', hairColor: 'black', eyes: 'dot', top: 'a_top_red', hat: 'a_hat_trainer' };
  art.setHatMarks([]);
  const a = art.avatarSrc(look, { uid: 'i', shadow: false });
  assert.equal(a, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(art.avatarSvg(look, { uid: 'i', shadow: false }))}`);
  assert.equal(art.avatarSrc({ ...look }, { uid: 'i', shadow: false }), a, '같은 모습 → 같은 주소');
  assert.notEqual(art.avatarSrc(look, { uid: 'i' }), a, '그림자 있고 없음은 다른 주소');
  art.setHatMarks([{ id: 'kanto', shapes: [{ t: 'circle', cx: 14, cy: 8, r: 3, fill: '#ffffff' }] }]);
  const b = art.avatarSrc(look, { uid: 'i', shadow: false });
  assert.equal(b, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(art.avatarSvg(look, { uid: 'i', shadow: false }))}`, '무늬를 넣으면 다시 만든다');
  assert.notEqual(b, a, '무늬가 들어간 그림');
  art.setHatMarks([]);
  for (let i = 0; i < 120; i++) art.avatarSrc({ ...look, top: i % 2 ? 'a_top_red' : 'a_top_blue', skin: ['s1', 's2', 's3', 's4'][i % 4] }, { uid: `u${i}` });
  art.clearAvatarSrc();
  for (const f of ['js/avatarview.js', 'js/playart.js', 'js/fishview.js']) assert.ok(src(f).includes('avatarSrc('), f);
  for (const f of ['js/avatarview.js', 'js/playart.js', 'js/fishview.js']) assert.ok(!src(f).includes('encodeURIComponent(avatarSvg'), `${f} — 주소를 따로 만들지 않음`);
  assert.match(src('js/houseview.js'), /\$\('house-body'\)\.innerHTML = '';\n {2}clearAvatarSrc\(\);/, '집을 닫으면 비움');
});
