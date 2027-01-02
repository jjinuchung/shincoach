// 📏 v478 기록 오독 고침 (점검 11-26 묶음 ②) — node --test tests/records478.test.js
import { fakeIdb } from './fakeidb.js'; // ★ db.js보다 먼저
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weeklyModel } from '../js/weekly.js';
import { PLACES, OVERLAYS } from '../js/usage.js';
import { OVERLAY_KO, crashOf, crashLine } from '../js/blackbox.js';
import { usageFiles } from '../js/upload.js';

void fakeIdb;
const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const DAY = '2026-12-22';
const use = (d) => { const g = weeklyModel({ daily: [{ date: DAY, ...d }] }, DAY).groups.find((x) => x.key === 'use'); return g.rows.map((r) => r.values.at(-1)); };

test('⏱️ 주간 몫 — 음악은 공부 · 대여행·낚시터·섬은 따로 · 게임기·증권은 놀이 · 모두 분모에', () => {
  assert.deepEqual(use({ uMath: 100, uMusic: 100, uJourney: 50, uLake: 50, uIsle: 100, uGame: 100, uStock: 100, uHome: 400 }), [0.2, 0.2, 0.2]);
});
test('⏱️ usage.PLACES의 모든 자리가 분모에 들어 있다 (새 화면을 더하고 잊지 않게)', () => {
  for (const p of PLACES) assert.equal(use({ uMath: 100, [p.field]: p.field === 'uMath' ? 100 : 300 })[0] < 1, !['uMath', 'uKor', 'uEn', 'uMusic'].includes(p.field), p.field);
});
test('🛑 꺼짐 기록 — 사용 기록이 아는 창은 모두 이름이 있다 · 안쪽 창이 바탕 창보다 앞(앞의 넷만 남는다)', () => {
  const ids = OVERLAY_KO.map(([id]) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const o of OVERLAYS) for (const id of o.ids) assert.ok(ids.includes(id), id);
  for (const [a, b] of [['kitchen', 'house'], ['fridge', 'house'], ['lk-dex', 'lk-lake'], ['yd-yard', 'lk-lake'], ['lk-gear', 'lk-lake'], ['aq-tank', 'lk-lake']]) assert.ok(ids.indexOf(a) < ids.indexOf(b), `${a} < ${b}`);
  const all = readdirText();
  for (const id of ids) assert.ok(all.includes(`id="${id}"`) || all.includes(`.id = '${id}'`) || all.includes(`id: '${id}'`) || id === 'pn-arrive', `${id} 진짜 있는 창`);
  const line = (view, over) => crashLine(crashOf({ sid: 'a', at: Date.now(), vis: 1, view, over }));
  assert.match(line('home', ['aq-tank', 'lk-lake']), /🏠 홈 · 🐠 아쿠아리움 · 🎣 낚시터/);
  assert.match(line('nonsul', []), /🖊️ 논술/);
  assert.match(line('letters', []), /📮 편지/);
});
test('🚀 📤 로켓단 줄 — 나온 과목만 · 없으면 줄 없음', () => {
  const text = (d) => usageFiles([{ date: DAY, appOpens: 1, uHome: 60, ...d }], DAY, PLACES)[0].text.split('## 최근 7일')[1];
  assert.match(text({ rocketMath: 1, rocketKor: 2 }), /🚀 로켓단 나옴 수학 1 · 국어·논술 2/);
  assert.doesNotMatch(text({}), /🚀/);
});
test('📊 이번 주 카드는 영어 기록이라고 밝힌다', () => {
  const st = src('js/stats.js');
  assert.match(st, /card\('🎤 영어 — 이번 주 \(최근 7일\)'\)/);
  assert.match(st, /'영어 시간'/);
  assert.doesNotMatch(st, /'학습 시간'\)/);
});
function readdirText() {
  return ['index.html', 'js/cookview.js', 'js/fridgeview.js', 'js/bdayview.js', 'js/hallview.js', 'js/fishview.js', 'js/yardview.js', 'js/aquaview.js', 'js/journeyview.js', 'js/moveview.js', 'js/isleview.js', 'js/gameview.js', 'js/rocketview.js', 'js/pianoview.js'].map(src).join('\n');
}
