// 🎧 국어 듣고 답하기 새 카드 서른 v466 (2026-12-20 아버님 「듣고 답하기 30문제 더」 → 「카드 30장」 — 10장씩 세 묶음) — node --test tests/kornew466.test.js
//  · 진우가 K36~K41 여섯 장을 다 모아 새 듣기 카드가 없었다 · 대화·안내 방송·전화 메시지·발표·토의·이야기·뉴스를 고르게
//  · 원고는 .context/listen466/batch1~3.mjs → apply.mjs(정답 자리 고르게 · reading.json 끝 · units.json 단원) · 옛 시험은 fix_tests.py
//  · 「혹부리 영감」은 K141 금도끼 은도끼와 같은 꼴이라 쓰지 않는다(v347 결정) · 「의좋은 형제」는 K168에 있다 → K252는 새로 지은 이야기
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkContent, validCards, isListen, speakerOf, rowsLayout, LISTEN_LINES, LISTEN_LINE_MAX, LISTEN_BAD_CHARS, HINT2_MAX } from '../js/korean.js';
import { DRIP } from '../js/kordrip.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const DATA = JSON.parse(read('coach/korean/reading.json'));
const UNITS = JSON.parse(read('coach/korean/units.json')).units;
const IDS = DATA.cards.map((c) => c.id);
const card = (id) => DATA.cards.find((c) => c.id === id);
const NEW = Array.from({ length: 30 }, (_, i) => `K${227 + i}`);
/** 성취기준 공식 문구 — 3~4학년군 kornew298 · 5~6학년군 kornew261 */
const stdOf = (f) => new Map([...read(f).matchAll(/^\s*'(\d국\d\d-\d\d)': '([^']+)',$/gm)].map((m) => [m[1], `[${m[1]}] ${m[2]}`]));
const STD = new Map([...stdOf('tests/kornew298.test.js'), ...stdOf('tests/kornew261.test.js')]);
/** 만나는 곳 → 단원 지도 (안내 방송·뉴스의 3~4학년 [4국01-01]은 K37처럼 단원 지도 밖) */
const UNIT_OF = [['5-1 「짐작하며 대화해요」', ['5-1-1']], ['5-1 「매체로 발표해요」', ['5-1-3']], ['5-1 「의논하며 토의해요」', ['5-1-5', '5-2-5']], ['5-1 독서 단원', ['5-1-독서']], ['4-2 3단원', ['4-2-3']], ['4-2 5단원', ['4-2-5']], ['4-2 6단원', ['4-2-6']], ['4-2 매체 단원', ['4-2-매체']]];

test('🎧 새 듣기 카드 서른 (v466): K227~K256 · 원고 검사 통과 · 모두 연습 카드 듣기 · 물음 셋씩(아흔) · 갈래 고르게 · 정답 자리 고르게', () => {
  assert.deepEqual(checkContent(DATA), []);
  assert.deepEqual(IDS.slice(226), NEW);
  assert.equal(validCards(DATA).length, 256);
  const at = [0, 0, 0, 0];
  const genres = {};
  for (const id of NEW) {
    const c = card(id);
    assert.ok(isListen(c), `${id} 듣기 카드`);
    assert.equal(c.kind, 'practice', id);
    assert.equal(c.qs.length, 3, `${id} 물음 셋`);
    assert.ok(!/[「」]/.test(c.title), `${id} 제목에 낫표 없음`);
    assert.match(c.skill, /^🎧 /, `${id} 할 일은 🎧로`);
    genres[c.genre] = (genres[c.genre] || 0) + 1;
    for (const q of c.qs) {
      at[q.opts.findIndex((o) => o.ok)]++;
      assert.equal(q.ev, null, `${q.id} 듣기 카드는 근거 잡기 없이`);
      if (q.skill !== '질문하며 듣기') assert.ok(q.opts.some((o) => o.type === 'make'), `${q.id} 지어내기 보기`); // 질문 고르기 물음은 이미 들은 질문·벗어난 질문이 틀린 보기(Codex 310차 — 말하지 않은 것을 「없는 것」이라 하지 않게)
      const len = q.opts.map((o) => [...o.t].length);
      const k = q.opts.findIndex((o) => o.ok);
      assert.ok(len[k] <= Math.max(...len.filter((_, i) => i !== k)) * 1.3, `${q.id} 정답만 길지 않게 ${len}`);
      assert.ok([...q.hint2].length <= HINT2_MAX, `${q.id} 둘째 힌트 짧게`);
    }
  }
  assert.deepEqual(genres, { 대화: 7, '안내 방송': 4, '전화 메시지': 3, 발표: 6, 토의: 3, 이야기: 6, 뉴스: 1 });
  assert.deepEqual(at, [24, 21, 24, 21], '정답 자리 고르게(묶음마다 8/7/8/7)');
});

test('🔊 읽어 주기 꼴: 6~16줄 · 줄마다 90자까지 · 숫자·가운뎃점·괄호·물결·빗금 없음(수는 한글로) · 대화·토의는 모든 줄이 「이름: 말」 · 한 사람 글은 이름 꼴 없음', () => {
  for (const id of NEW) {
    const c = card(id);
    assert.ok(c.lines.length >= LISTEN_LINES.min && c.lines.length <= LISTEN_LINES.max, `${id} ${c.lines.length}줄`);
    for (const line of c.lines) {
      const s = speakerOf(c, line);
      assert.ok([...s.text].length <= LISTEN_LINE_MAX, `${id} 90자: ${s.text}`);
      assert.doesNotMatch(s.text, LISTEN_BAD_CHARS, `${id} 읽기 이상한 글자: ${s.text}`);
      if (c.listen.who.length) assert.ok(s.who, `${id} 이름: 말 — ${line}`);
    }
    assert.equal(rowsLayout(c), c.listen.who.length > 0, `${id} 말하는 사람이 있으면 글로 읽을 때 줄마다`);
  }
  assert.deepEqual(NEW.filter((id) => card(id).listen.who.length), ['K227', 'K231', 'K233', 'K237', 'K241', 'K243', 'K246', 'K248', 'K251', 'K254']);
});

test('📘 단원·성취기준: 만나는 곳에 맞는 단원 지도에 · 성취기준은 공식 문구 그대로 · 안내 방송·뉴스는 3~4학년 [4국01-01](단원 지도 밖)', () => {
  for (const id of NEW) {
    const c = card(id);
    const units = UNIT_OF.filter(([k]) => c.meta[0].includes(k)).flatMap(([, v]) => v);
    const inMap = UNITS.filter((u) => u.cards.includes(id)).map((u) => u.id);
    assert.deepEqual(inMap, units, `${id} 단원 지도`);
    if (!units.length) assert.ok(c.meta[0].startsWith('만나는 곳: 3~4학년 듣기·말하기') && ['안내 방송', '뉴스', '전화 메시지'].includes(c.genre), `${id} 단원 밖은 안내 방송·뉴스·전화 메시지(K238 — 말한 것을 듣는 물음뿐 · Codex 310차)만`);
    const codes = [...c.meta.join(' · ').matchAll(/\[(\d국\d\d-\d\d)\]\s*([^·[]*)/g)];
    assert.ok(codes.length >= 1, `${id} 성취기준`);
    for (const m of codes) assert.ok(STD.has(m[1]) && `[${m[1]}] ${m[2].trim()}` === STD.get(m[1]), `${id} ${m[1]} 공식 문구`);
  }
});

test('🧒 아이 화면 글: 풀이·힌트에 진도 셈 글 없음 · 혹부리 영감 없음(K141과 같은 꼴) · 의좋은 형제는 K168 하나 · 포켓몬 글은 이름만(사실 주장 없음)', () => {
  const notes = NEW.flatMap((id) => card(id).qs.flatMap((q) => [q.doneNote, q.hint2])).join('\n');
  assert.doesNotMatch(notes, /남은 카드|장 남았|더 들으면 별|밀린/, '이야기 속 말(숙제가 남았어요)은 괜찮고, 진도를 세는 말은 없다');
  assert.doesNotMatch(JSON.stringify(DATA.cards), /혹부리/);
  assert.equal(DATA.cards.filter((c) => /의좋은 형제/.test(c.title)).length, 1);
  assert.doesNotMatch(card('K246').lines.join(' '), /타입|진화|레벨|키는|몸무게/, '포켓몬 카드 대화는 사실을 말하지 않는다');
});

test('📦 하루 두 편: bl466a(K227~K236) → bl466b(K237~K246) → bl466c(K247~K256) · b411b 다음 · 원고 차례 그대로', () => {
  const b = (k) => DRIP.bundles.find((x) => x.key === k);
  assert.deepEqual([b('bl466a').after, b('bl466b').after, b('bl466c').after], ['b411b', 'bl466a', 'bl466b']);
  assert.deepEqual([...b('bl466a').order, ...b('bl466b').order, ...b('bl466c').order], NEW);
});
