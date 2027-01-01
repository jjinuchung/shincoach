// ❄️🌧️ 날씨 이벤트 (v462 — 12-19 아버님 「날씨 이벤트 · 조건마다 퍼즐 한 조각 · 9개면 스킨」 → 시안 → 「추천대로 해」) — node --test tests/wx462.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WX_KINDS, DAY_MAX, PIECES, SETS, WEEK_MAX, RAIN_MM, CITIES, cityById, forecastUrl, wxOf, copyWx, mergeWx, kindOfHourly, weekStart, weekCount, openDayRule, dayPieces, totalsOf, puzzleOf, earnedOf, claimRule, pendingOf, seenRule, wxMd, piecesOf } from '../js/wx.js';
import { WEAR, OUTFITS, WX_SETS, canWear, outfitPatch, wearBuyCheck, wearById, wxOutfitId, wxSetOf } from '../js/avatar.js';
import { closetOf, shopOf } from '../js/avatarview.js';
import { avatarSvg } from '../js/avatarart.js';
import { bandHtml, windowHtml, rewardHtml, bandSub, wxLook, setNames, WX_CHIPS } from '../js/wxview.js';

const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const DAY = '2026-12-20';
const hourly = (rows, day = DAY) => ({ hourly: {
  time: rows.map((r) => `${day}T${String(r[0]).padStart(2, '0')}:00`),
  weather_code: rows.map((r) => r[1]), snowfall: rows.map((r) => r[2] || 0), rain: rows.map((r) => r[3] || 0), showers: rows.map((r) => r[4] || 0),
} });
// 🔥 기준을 채운 하루 기록 — 영어 20문장 · 수학 10문제 · 국어 글 한 편 · 논술 한 판
const rec = (keys) => ({
  doneKeys: keys.includes('en') ? Array.from({ length: 20 }, (_, i) => `k${i}`) : [],
  mathQ: keys.includes('math') ? 10 : 0, korReads: keys.includes('kor') ? 1 : 0, nsRounds: keys.includes('ns') ? 1 : 0,
});

test('🌦️ 오늘 낮 예보 → 눈 · 비(5mm 이상) · 없음 — 7~21시만 · 그날만 · 둘 다면 눈', () => {
  assert.equal(kindOfHourly(hourly([[9, 71]]), DAY), 'snow', '눈 날씨 코드');
  assert.equal(kindOfHourly(hourly([[9, 3, 0.2]]), DAY), 'snow', '눈 양이 조금이라도');
  assert.equal(kindOfHourly(hourly([[9, 61, 0, 3], [15, 61, 0, 1.5, 0.5]]), DAY), 'rain', '비+소나기 5mm');
  assert.equal(kindOfHourly(hourly([[9, 61, 0, 4.9]]), DAY), '', '4.9mm는 아님');
  assert.equal(kindOfHourly(hourly([[9, 61, 0, 6], [10, 73]]), DAY), 'snow', '둘 다면 눈');
  assert.equal(kindOfHourly(hourly([[6, 75, 2], [22, 75, 2], [23, 61, 0, 20], [12, 1]]), DAY), '', '밤 눈·비는 안 봄');
  assert.equal(kindOfHourly(hourly([[7, 71]]), DAY), 'snow', '7시 포함');
  assert.equal(kindOfHourly(hourly([[21, 61, 0, 5]]), DAY), 'rain', '21시 포함');
  assert.equal(kindOfHourly(hourly([[12, 75]], '2026-12-21'), DAY), null, '다른 날만 있으면 모름');
  assert.equal(kindOfHourly({}, DAY), null);
  assert.equal(kindOfHourly(null, DAY), null);
  assert.equal(kindOfHourly(hourly([[9, 71]]), '12/20'), null, '날 꼴이 틀리면 모름');
  assert.equal(RAIN_MM, 5);
});

test('📅 한 주(월~일)에 두 번까지 · 한 번 열린 날은 그대로 · 모르는 값은 거절', () => {
  assert.equal(weekStart('2026-12-20'), '2026-12-14', '일요일은 그 주 월요일');
  assert.equal(weekStart('2026-12-21'), '2026-12-21', '월요일');
  assert.equal(weekStart('2027-01-01'), '2026-12-28', '해 넘김');
  const p = {};
  assert.deepEqual(openDayRule(p, '2026-12-15', 'snow'), { ok: true, kind: 'snow', already: false });
  assert.deepEqual(openDayRule(p, '2026-12-15', 'rain'), { ok: true, kind: 'snow', already: true }, '그날은 처음 날씨 그대로');
  assert.equal(openDayRule(p, '2026-12-17', 'rain').ok, true);
  assert.deepEqual(openDayRule(p, '2026-12-20', 'snow'), { ok: false, why: 'week' }, `한 주 ${WEEK_MAX}번`);
  assert.equal(openDayRule(p, '2026-12-21', 'snow').ok, true, '다음 주');
  assert.equal(weekCount(p.wx.days, '2026-12-19'), 2);
  assert.deepEqual(openDayRule(p, '2026-12-22', 'fog'), { ok: false, why: 'bad' });
  assert.deepEqual(openDayRule(p, 'x', 'snow'), { ok: false, why: 'bad' });
  assert.deepEqual(Object.keys(p.wx.days), ['2026-12-15', '2026-12-17', '2026-12-21']);
});

test('🧾 고쳐 읽기 · 백업 병합 — 날은 합집합(같은 날이면 눈) · 받은 벌 수는 큰 쪽 · 둘 다 없으면 null', () => {
  const w = wxOf({ days: { '2026-12-20': 'snow', bad: 'snow', '2026-13-40': 'rain', '2026-12-21': 'fog' }, sets: { snow: 9, rain: -2, x: 1 } });
  assert.deepEqual(w, { days: { '2026-12-20': 'snow' }, sets: { snow: SETS, rain: 0 }, seen: { snow: 0, rain: 0 } });
  assert.deepEqual(copyWx(null), { days: {}, sets: { snow: 0, rain: 0 }, seen: { snow: 0, rain: 0 } });
  assert.equal(mergeWx(undefined, null), null);
  const a = { days: { '2026-12-20': 'rain', '2026-12-01': 'snow' }, sets: { snow: 1, rain: 0 } };
  const b = { days: { '2026-12-20': 'snow', '2026-12-03': 'rain' }, sets: { snow: 0, rain: 2 } };
  const m = mergeWx(a, b);
  assert.deepEqual(m, { days: { '2026-12-01': 'snow', '2026-12-03': 'rain', '2026-12-20': 'snow' }, sets: { snow: 1, rain: 2 }, seen: { snow: 0, rain: 0 } });
  assert.deepEqual(mergeWx(b, a), m, '어느 쪽이 먼저여도 같다');
  assert.deepEqual(mergeWx(a, null), wxOf(a), '한쪽만 있으면 그쪽');
});

test('🧩 조각 — 그날 🔥 기준 하나마다 하나 · 하루 셋까지 · 오늘만 아직 저장 안 된 영어 문장을 친다', () => {
  assert.equal(dayPieces(rec([])), 0);
  assert.equal(dayPieces(rec(['math'])), 1);
  assert.equal(dayPieces(rec(['en', 'math', 'kor', 'ns'])), DAY_MAX, '넷을 채워도 셋');
  assert.equal(dayPieces({ doneKeys: [] }, 20), 1, '아직 저장 안 된 영어 20문장');
  const wx = { days: { '2026-12-15': 'snow', '2026-12-17': 'rain', [DAY]: 'snow', '2026-12-10': 'snow' }, sets: { snow: 0, rain: 0 } };
  const by = new Map([['2026-12-15', rec(['en', 'math', 'kor'])], ['2026-12-17', rec(['kor'])], [DAY, { doneKeys: [], mathQ: 10 }], ['2026-12-11', rec(['en', 'math', 'kor'])]]);
  assert.deepEqual(totalsOf(wx, by, DAY, 20), { snow: 5, rain: 1 }, '이벤트 날만 · 오늘 영어 20 + 수학');
  assert.deepEqual(totalsOf(wx, by, '2026-12-21', 20), { snow: 4, rain: 1 }, '오늘이 아니면 저장 안 된 문장은 안 셈');
  assert.deepEqual(totalsOf({ ...wx, sets: { snow: 2, rain: 0 } }, new Map(), DAY), { snow: 2 * PIECES, rain: 0 }, '하루 기록을 못 읽어도 받은 옷만큼은');
  const many = { days: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`2026-01-${String(i + 1).padStart(2, '0')}`, 'snow'])), sets: {} };
  const full = new Map(Object.keys(many.days).map((d) => [d, rec(['en', 'math', 'kor'])]));
  assert.equal(totalsOf(many, full).snow, SETS * PIECES, '세 벌어치에서 멈춤');
});

test('👕 퍼즐·옷 — 아홉 조각마다 한 벌 · 세 벌까지 · 받은 벌 수는 줄지 않음', () => {
  assert.deepEqual(puzzleOf(0), { set: 1, got: 0, all: false });
  assert.deepEqual(puzzleOf(8), { set: 1, got: 8, all: false });
  assert.deepEqual(puzzleOf(9), { set: 2, got: 0, all: false });
  assert.deepEqual(puzzleOf(26), { set: 3, got: 8, all: false });
  assert.deepEqual(puzzleOf(27), { set: 3, got: 9, all: true });
  assert.deepEqual(puzzleOf(99), { set: 3, got: 9, all: true });
  assert.deepEqual([0, 8, 9, 17, 18, 27, 40].map(earnedOf), [0, 0, 1, 1, 2, 3, 3]);
  const p = { wx: { days: { [DAY]: 'snow' }, sets: { snow: 1 } } };
  assert.deepEqual(claimRule(p, 'snow', 2), { ok: true, kind: 'snow', from: 1, to: 2 });
  assert.deepEqual(claimRule(p, 'snow', 1), { ok: true, kind: 'snow', from: 2, to: 2 }, '줄지 않음');
  assert.deepEqual(claimRule(p, 'snow', 7), { ok: true, kind: 'snow', from: 2, to: SETS });
  assert.deepEqual(p.wx.days, { [DAY]: 'snow' }, '이벤트 날은 그대로');
  assert.equal(claimRule(p, 'fog', 1).ok, false);
  assert.equal(wxSetOf(p, 'snow'), 3);
  assert.equal(wxSetOf({}, 'rain'), 0);
});

test('👕 날씨 옷 — 받은 벌만 입고 · 옷장에 보이고 · 가게엔 없고 · 살 수 없다', () => {
  const wx = WEAR.filter((w) => w.wx);
  assert.equal(wx.length, 4 * SETS + 3 * SETS, '눈 넷 × 세 벌 + 비 셋 × 세 벌');
  for (const w of wx) {
    assert.ok(WX_KINDS.includes(w.wx) && w.set >= 1 && w.set <= SETS, w.id);
    assert.equal(w.price, undefined, `${w.id} 값 없음`);
    assert.ok(!w.free && !w.gift && !w.special && !w.lake, w.id);
  }
  const none = { avatar: { made: true }, coins: 99999, items: { a_wx_snow1_hat: 1 } };
  assert.equal(canWear(none, 'a_wx_snow1_hat'), false, '가방에 있어도 벌을 안 받았으면 못 입음');
  assert.equal(wearBuyCheck(none, 'a_wx_snow1_hat').why, 'unknown', '살 수 없음');
  const one = { avatar: { made: true }, wx: { sets: { snow: 1 } } };
  assert.equal(canWear(one, 'a_wx_snow1_hat'), true);
  assert.equal(canWear(one, 'a_wx_snow2_hat'), false, '두 번째 벌은 아직');
  assert.equal(canWear(one, 'a_wx_rain1_hat'), false);
  assert.ok(closetOf(one, 'hat').includes('a_wx_snow1_hat'));
  assert.ok(!closetOf(one, 'hat').includes('a_wx_snow2_hat'));
  assert.ok(!closetOf(none, 'hat').includes('a_wx_snow1_hat'));
  const shop = shopOf({});
  assert.ok(![...shop.plain, ...shop.special].some((id) => wearById(id).wx), '가게 목록에 날씨 옷 없음');
});

test('🧢 날씨 차림 — 날씨·벌마다 하나 · 그 벌 옷으로만 · 안 받았으면 null(옷장에서 숨김)', () => {
  for (const k of WX_KINDS) for (let s = 1; s <= SETS; s++) {
    const id = wxOutfitId(k, s);
    const o = OUTFITS.find((x) => x.id === id);
    assert.ok(o, `${k}${s}`);
    for (const [slot, wid] of Object.entries(o.wear)) {
      if (wid === '') { assert.equal(slot, 'gloves'); continue; }
      const w = wearById(wid);
      assert.ok(w && w.slot === slot && w.wx === k && w.set === s, `${id} ${slot} ${wid}`);
    }
    assert.equal(outfitPatch({ wx: { sets: { [k]: s - 1 } } }, id), null, `${id} 안 받음`);
    assert.ok(outfitPatch({ wx: { sets: { [k]: s } } }, id), `${id} 받음`);
  }
  assert.equal(wxOutfitId('snow', 4), '');
  assert.ok(outfitPatch({}, 'trainer'), '트레이너 차림은 그대로');
  // 모든 날씨 옷이 그려진다(깨진 값 없이)
  for (const k of WX_KINDS) for (let s = 1; s <= SETS; s++) {
    const svg = avatarSvg(wxLook(k, s), { uid: `t${k}${s}` });
    assert.ok(svg.startsWith('<svg') && !/undefined|NaN/.test(svg), `${k}${s} 그림`);
  }
  assert.equal(setNames('rain', 1), '노란 비옷 모자 · 노란 비옷 · 초록 장화');
});

test('🧒 아이 화면 — 셈 글자 없음(기준 이름의 수만) · 오래된 그림 글자만 · 창 말', () => {
  const look = null;
  const texts = [
    bandHtml('snow', '서울', 4, look), bandHtml('rain', '서울', 27, look), bandHtml('snow', '서울', 5, look, { fresh: [4] }), bandHtml('snow', '서울', 6, look, { dayFull: true }),
    windowHtml('snow', '서울', 5, ['en', 'math'], look, { fresh: [3, 4] }), windowHtml('rain', '서울', 2, ['kor', 'en', 'math'], look), windowHtml('snow', '서울', 27, [], look),
    rewardHtml('snow', 1, look), rewardHtml('rain', 3, look),
  ];
  for (const h of texts) {
    const words = h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/영어 20문장|수학 10문제/g, '');
    assert.ok(!/\d/.test(words), `수 없음: ${words.slice(0, 120)}`);
    assert.ok(!/🪜|🫧|🪷|🥲|🫶|🧌|🪸|🫠/.test(words), 'Emoji 13+ 없음');
  }
  assert.match(texts[4], /class="wx-chip is-done"><span>🎬 영어 20문장/);
  assert.equal((texts[4].match(/wx-tile is-got/g) || []).length, 5);
  assert.equal((texts[4].match(/is-new/g) || []).length, 2);
  assert.match(texts[5], /오늘 한 줄 다 채웠어요/);
  assert.match(texts[6], /옷을 다 모았어요/);
  assert.ok(!texts[6].includes('wx-chip'), '다 모으면 공부 칸 없음');
  assert.match(texts[2], /퍼즐 조각이 왔어요/);
  assert.match(bandSub('rain', '부산'), /오늘 부산에 비가 와요/);
  assert.deepEqual(WX_CHIPS.map((c) => c.k), ['en', 'math', 'kor', 'ns'], '🔥 기준과 같은 차례');
});

test('📍 도시 — 목록 · ⚙ 칸과 같음 · 좌표는 한국 안 · 주소에 도시 좌표만', () => {
  assert.equal(new Set(CITIES.map((c) => c.id)).size, CITIES.length);
  for (const c of CITIES) assert.ok(c.lat > 33 && c.lat < 39 && c.lon > 124 && c.lon < 131, c.id);
  assert.equal(cityById('seoul').ko, '서울');
  assert.equal(cityById(''), null);
  assert.equal(cityById('toString'), null);
  const u = forecastUrl(cityById('busan'));
  assert.match(u, /^https:\/\/api\.open-meteo\.com\/v1\/forecast\?latitude=35\.18&longitude=129\.08&hourly=weather_code,snowfall,rain,showers&forecast_days=1&timezone=Asia%2FSeoul$/);
  const html = src('index.html');
  const sel = html.slice(html.indexOf('<select id="set-wx-city">'), html.indexOf('</select>', html.indexOf('<select id="set-wx-city">')));
  const opts = [...sel.matchAll(/<option value="([a-z]*)">([^<]+)<\/option>/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(opts.slice(1).map(([id, ko]) => [id, ko]), CITIES.map((c) => [c.id, c.ko]));
  assert.equal(opts[0][0], '', '처음 칸은 꺼짐');
});

test('🔌 연결 — 홈 띠 자리 · ⚙ 칸(처음 꺼짐) · 저장 뒤 다시 · sw 목록 · 프로필 복사·병합 · 📤 파일 · 판', () => {
  const html = src('index.html');
  assert.ok(html.indexOf('id="home-wx"') > 0 && html.indexOf('id="home-wx"') < html.indexOf('id="home-journey"'), '띠는 여행·낚시·섬 띠 앞');
  assert.match(src('js/home.js'), /import\('\.\/wxview\.js'\)\.then\(\(m\) => m\.mountWx\(\$\('home-wx'\)\)\)/);
  const pl = src('js/player.js');
  assert.match(pl, /wxCity: '',/);
  assert.match(pl, /settings\.wxCity = \$\('set-wx-city'\)\.value;/);
  assert.match(pl, /m\.wxSettingsSaved\(\)/);
  assert.match(pl, /m\.wxParentLine\(\)/);
  const sw = src('sw.js');
  assert.match(sw, /'\.\/js\/wx\.js',/);
  assert.match(sw, /'\.\/js\/wxview\.js',/);
  const ver = src('js/version.js').match(/APP_VERSION = '(v\d+)'/)[1];
  assert.equal(sw.match(/CACHE_VERSION = '(v\d+)'/)[1], ver);
  assert.ok(Number(ver.slice(1)) >= 462);
  const db = src('js/db.js');
  assert.match(db, /\.\.\.\(cur\.wx \? \{ wx: copyWx\(cur\.wx\) \} : \{\}\)/);
  assert.match(db, /const wxm = mergeWx\(cur\.wx, rec\.wx\);\n {4}if \(wxm\) out\.wx = wxm; else delete out\.wx;/);
  assert.match(src('js/xp.js'), /\.\.\.\(p\.wx \? \{ wx: copyWx\(p\.wx\) \} : \{\}\)/);
  const up = src('js/upload.js');
  assert.match(up, /getWeather: weatherNow/);
  assert.match(up, /path: 'usage\/weather\.md'/);
});

test('🎨 CSS — color-mix 없음 · 띠·창·칸 · 이벤트 날 떨어지는 것 · 움직임 줄이기', () => {
  const css = src('css/style.css');
  const block = css.slice(css.indexOf('/* ===== ❄️🌧️ 날씨 이벤트 (v462'));
  assert.ok(block.length > 100);
  const plain = block.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!plain.includes('color-mix'), '태블릿 Chrome 판');
  for (const sel of ['.wx-home', '.wx-pz', '.wx-tile.is-got', '.wx-win', '.wx-x', '.wx-chip.is-done', '.wx-reward', '[data-wx="snow"][data-season] .season-fall .sf', '[data-wx="rain"][data-season] .season-fall .sf', '@keyframes sf-rain']) assert.ok(plain.includes(sel), sel);
  const rm = plain.slice(plain.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(rm, /\.wx-tile\.is-new \{ animation: none; \}/);
  assert.match(rm, /\[data-wx\]\[data-season\] \.season-fall \.sf \{ animation: none; transform: translate3d\(0, calc\(var\(--y\) \* 1vh \+ 40px\), 0\); \}/);
  assert.ok(!/var\(--d\) \*|var\(--dl\) \*/.test(plain), '시간을 식에 곱하지 않음(season461과 같은 규칙)');
  assert.match(plain, /animation: sf-rain calc\(0\.8s \+ var\(--s\) \* 0\.5s\) linear var\(--dl\) infinite;/, '비는 크기마다 조금씩 다른 빠르기');
});

test('📤 usage/weather.md — 날씨마다 조각·받은 옷 · 이벤트 날마다 · 도시는 안 적음', () => {
  const wx = { days: { '2026-12-15': 'snow', '2026-12-17': 'rain' }, sets: { snow: 0, rain: 0 } };
  const md = wxMd(wx, [{ date: '2026-12-15', ...rec(['en', 'math']) }, { date: '2026-12-17', ...rec([]) }], DAY);
  assert.match(md, /^# 🌦️ 날씨 이벤트 \(2026-12-20\)/);
  assert.match(md, /❄️ 눈 오는 날: 이벤트 날 1일 · 모은 조각 2 · 받은 옷 0벌/);
  assert.match(md, /- 2026-12-15 ❄️ — 조각 2 \(영어·수학\)/);
  assert.match(md, /- 2026-12-17 🌧️ — 조각 0/);
  for (const c of CITIES) assert.ok(!md.includes(c.ko), `도시 ${c.ko} 없음`);
  assert.match(wxMd({}, [], DAY), /\(아직 없음\)/);
});

test('🎉 옷 받기 창을 본 벌 수(seen) — 받기와 따로 · 줄지 않음 · 받은 벌을 넘지 않음 · 병합은 큰 쪽 (Codex 302 P2)', () => {
  const p = { wx: { days: { [DAY]: 'snow' }, sets: { snow: 2, rain: 1 }, seen: { snow: 0, rain: 5 } } };
  assert.deepEqual(wxOf(p.wx).seen, { snow: 0, rain: 1 }, '받은 벌을 넘지 않음');
  assert.deepEqual(pendingOf(p.wx), [{ kind: 'snow', set: 1 }, { kind: 'snow', set: 2 }]);
  assert.deepEqual(seenRule(p, 'snow', 1), { ok: true, kind: 'snow', seen: 1 });
  assert.deepEqual(pendingOf(p.wx), [{ kind: 'snow', set: 2 }]);
  assert.deepEqual(seenRule(p, 'snow', 0), { ok: true, kind: 'snow', seen: 1 }, '줄지 않음');
  assert.deepEqual(seenRule(p, 'snow', 3), { ok: true, kind: 'snow', seen: 2 }, '받은 벌까지만');
  assert.deepEqual(pendingOf(p.wx), []);
  assert.equal(seenRule(p, 'fog', 1).ok, false);
  // 받기·이벤트 열기가 본 벌 수를 지우지 않는다
  claimRule(p, 'snow', 3);
  assert.deepEqual(p.wx.seen, { snow: 2, rain: 1 });
  assert.deepEqual(pendingOf(p.wx), [{ kind: 'snow', set: 3 }], '새로 받은 벌은 다시 기다림');
  openDayRule(p, '2026-12-28', 'rain');
  assert.deepEqual(p.wx.seen, { snow: 2, rain: 1 });
  // 병합 — 큰 쪽 · 옛 백업(seen 없음)과 합쳐도 그대로
  const m = mergeWx(p.wx, { days: {}, sets: { snow: 1 } });
  assert.deepEqual(m.seen, { snow: 2, rain: 1 });
  assert.deepEqual(mergeWx({ sets: { snow: 1 }, seen: { snow: 1 } }, { sets: { snow: 3 }, seen: { snow: 0 } }).seen, { snow: 1, rain: 0 });
});

test('🔁 받기·창 흐름 (Codex 302 P2 셋) — 도시·날로 묶은 받기 · 바뀌면 버림 · 띠는 저장된 오늘로 · 창은 본 것을 적은 뒤 다음 · 막히면 다시 봄', () => {
  const v = src('js/wxview.js');
  assert.match(v, /const key = `\$\{city\.id\}\|\$\{day\}`;\n {2}if \(inflight && inflight\.key === key\) return inflight\.p;/, '같은 도시·같은 날만 함께 기다림');
  assert.match(v, /const same = \(\) => settingsCity\(\) === city\.id && todayKey\(\) === day;/, '받는 사이 바뀌었나');
  assert.ok(v.includes("if (!same()) return ''; // 그 사이 바뀜"), '받는 사이 바뀌면 버림');
  assert.ok(v.indexOf("if (!same()) return ''; // 그 사이 바뀜") < v.indexOf("const r = await houseDo((p) => (same() ? openDayRule(p, day, kind) : { ok: false, why: 'stale' }));"), '버림은 열기 전에');
  assert.match(v, /const kind = cityById\(settingsCity\(\)\) \? \(wx\.days\[day\] \|\| ''\) : '';/, '띠는 저장된 오늘 이벤트로만');
  assert.ok(!/rewardQ/.test(v), '메모리 대기열 없음 — 본 벌 수로');
  assert.match(v, /const pendingNow = \(wx\) => pendingOf\(wx\)\.filter\(\(r\) => r\.set > \(acked\[r\.kind\] \|\| 0\)\);/, '이 창에서 닫은 벌은 저장 실패해도 다시 안 띄움 (Codex 303)');
  assert.match(v, /if \(!pendingNow\(getProfileSnapshot\(\)\.wx\)\[0\] \|\| dlg \|\| showing\) return;/, '띄우는 중엔 또 안 띄움');
  assert.match(v, /locks\.request\('shincoach\.wxReward', \{ ifAvailable: true \}, \(lock\) => \(lock \? run\(\) : 'busy'\)\)/, '두 창은 잠금으로 하나씩 (Codex 303)');
  assert.match(v, /try \{ saved = await getProfile\(\); \} catch \{ saved = null; \}\n {4}const wx = wxOf\(\(saved \|\| getProfileSnapshot\(\)\)\.wx\);\n {4}for \(const k of WX_KINDS\) acked\[k\] = Math\.max\(acked\[k\] \|\| 0, wx\.seen\[k\]\);/, '잠금 뒤 저장된 프로필로 다시');
  assert.match(v, /acked\[r\.kind\] = Math\.max\(acked\[r\.kind\] \|\| 0, r\.set\);\n {6}flushAcks\(\)/, '닫으면 이 창에서 본 것으로 · 저장');
  assert.match(v, /houseDo\(\(p\) => \(same\(\) \? openDayRule\(p, day, kind\) : \{ ok: false, why: 'stale' \}\)\)/, '트랜잭션 안에서도 다시 봄 (Codex 303)');
  assert.ok(v.indexOf('if (!same()) return out;') > 0 && v.indexOf('if (!same()) return out;') < v.indexOf('writeJSON(KEY_CHECK, rec);'), '받은 기록을 쓰기 전에도 다시 봄');
  assert.match(v, /if \(v && !v\.hidden && !document\.hidden\) retryT = setTimeout\(showReward, 3000\);/, '홈에서 막혀 있으면 다시 봄 · 내려간 동안은 쉼');
  assert.match(src('js/homefree.js'), /if \(typeof document === 'undefined' \|\| document\.hidden\) return false;/, '내려간 창은 띄우지 않음 (Codex 304 · v490에서 homefree.js로)');
  assert.match(v, /const onHide = \(\) => \{ if \(document\.hidden && d\.open && !worn\) \{ away = true; d\.close\(\); \} \};/, '띄운 채 내려가면 닫아 잠금을 풂 · 입은 뒤엔 그대로');
  assert.match(v, /if \(res && res\.ok\) \{\n {8}worn = true;/, '입기가 되면 본 것으로');
  assert.match(v, /if \(away\) \{ resolve\(\); return; \}/, '내려가 닫힌 것은 본 것으로 안 적음');
  assert.ok(v.includes("document.addEventListener('visibilitychange', onHide);") && v.includes("document.removeEventListener('visibilitychange', onHide);"), '창마다 내려감을 듣고 닫으면 뗌');
  assert.match(v, /document\.addEventListener\('visibilitychange', \(\) => \{ if \(!document\.hidden && box\) setTimeout\(showReward, 500\); \}\);/, '다시 보이면 다시 봄');
  assert.match(v, /if \(!ok\) \{ if \(ackT\) clearTimeout\(ackT\); ackT = setTimeout\(/, '저장 다시 하기 타이머는 하나 (Codex 304 P3)');
  assert.match(v, /if \(!d\.classList\.contains\('is-reward'\)\) setTimeout\(showReward, 300\);/, '퍼즐 창을 닫으면 기다리던 창');
});

test('🧮 한 곳에서 (/simplify) — 옷 벌 수는 avatar.js · 🔥 이름표는 fire.js · 하루 조각 셈 · 지난 날은 센 수만 담아도 같은 합', async () => {
  const fire = await import('../js/fire.js');
  assert.equal(SETS, WX_SETS);
  assert.equal(wxSetOf({ wx: { sets: { snow: 9, rain: -1 } } }, 'snow'), WX_SETS, '받은 벌 수 끝(옷 쪽)');
  assert.equal(wxSetOf({ wx: { sets: { snow: 9, rain: -1 } } }, 'rain'), 0);
  assert.deepEqual(WX_CHIPS.map((c) => [c.k, c.ko]), fire.FIRE_ROWS);
  assert.ok(fire.FIRE_ROWS[0][1].includes(String(fire.FIRE_NEED.en)) && fire.FIRE_ROWS[1][1].includes(String(fire.FIRE_NEED.math)), '수는 FIRE_NEED에서');
  assert.deepEqual([0, 1, 3, 4].map((n) => piecesOf(Array(n).fill('x'))), [0, 1, 3, 3]);
  assert.equal(piecesOf(null), 0);
  const wx = { days: { '2026-12-15': 'snow', [DAY]: 'snow' }, sets: {} };
  const recs = new Map([['2026-12-15', rec(['en', 'math'])], [DAY, rec(['kor'])]]);
  const nums = new Map([['2026-12-15', 2], [DAY, rec(['kor'])]]);
  assert.deepEqual(totalsOf(wx, nums, DAY), totalsOf(wx, recs, DAY), '지난 날을 수로 담아도 같다');
  assert.equal(totalsOf(wx, new Map([['2026-12-15', 9]]), DAY).snow, DAY_MAX, '담은 수도 하루 셋까지');
  assert.equal(wxOf({ days: { '2026-02-30': 'snow', '2026-02-28': 'rain' } }).days['2026-02-30'], undefined, '없는 날은 버림');
  const v = src('js/wxview.js');
  assert.ok(v.includes("import { fireWhy, FIRE_ROWS } from './fire.js';") && !/'🎬 영어 20문장'/.test(v), '이름표를 따로 적지 않음');
  assert.ok(!src('js/wx.js').includes("{ en: '영어'"), '📤 이름은 FIRE_KO');
});

test('🎨 그림 꼴은 kind로만 (/simplify) — 옷의 kind는 그림 파일이 모두 다룬다 · id로 고르지 않음 · 덮은 창 아래 꾸밈 움직임 멈춤', () => {
  const art = src('js/avatarart.js');
  const kinds = [...new Set(WEAR.map((w) => w.art.kind).filter(Boolean))];
  for (const k of kinds) assert.ok(art.includes(`.kind === '${k}'`), `그림 파일이 kind '${k}'를 다룸`);
  assert.ok(!/w\.id === '/.test(art), '옷 id로 그림을 고르지 않음');
  for (const id of ['a_hat_beanie', 'a_hat_cap', 'a_hat_straw', 'a_hat_fish', 'a_crown', 'a_shoe_boots']) assert.ok(wearById(id).art.kind, `${id} kind`);
  assert.equal(wearById('a_shoe_run').art.sole, wearById('a_shoe_run').art.ink, '빨간 운동화 밑창은 띠 색');
  const css = src('css/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(css.includes('body:has(> #house:not([hidden]), > #il-isle:not([hidden]), > #lk-lake:not([hidden])) #view-home .season-fall .sf,'), '집·섬·낚시터가 덮으면');
  assert.ok(css.includes('#view-home .season-lights i { animation-play-state: paused; }'), '눈·전구 멈춤');
});
