// 커밋/배포 전 검사: 모든 JS 문법 + JSON 파싱 (heredoc 백슬래시 깨짐 같은 사고 방지)
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const jsFiles = [
  'sw.js',
  ...readdirSync('js').filter((f) => f.endsWith('.js')).map((f) => 'js/' + f), // .js만 — js/ 안에 다른 폴더(.claude 등)가 생기면 node --check가 그 폴더에서 멈췄다
  ...readdirSync('tools').filter((f) => f.endsWith('.mjs')).map((f) => 'tools/' + f),
];
let bad = 0;
for (const f of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (e) {
    bad++;
    console.error(`문법 오류: ${f}\n${e.stderr.toString().split('\n').slice(0, 4).join('\n')}`);
  }
}
// js 모듈을 새로 만들고 sw.js APP_SHELL에 안 넣으면, 인터넷이 없을 때 그 기능만 조용히 죽는다
// (기기에는 캐시된 옛 파일들만 있고 새 모듈은 받아올 데가 없다)
const sw = readFileSync('sw.js', 'utf8');
for (const f of readdirSync('js').filter((f) => f.endsWith('.js'))) {
  if (!sw.includes(`'./js/${f}'`)) {
    bad++;
    console.error(`sw.js APP_SHELL 누락: js/${f} — 오프라인에서 이 기능이 동작하지 않습니다`);
  }
}
// 🏷️ 앱 판(js/version.js APP_VERSION)은 sw.js CACHE_VERSION과 같아야 한다 (v314) — 📤 usage/날짜.md에 적는 판이 거짓이 되지 않게
{
  const swVer = (/const CACHE_VERSION = '(v\d+)';/.exec(sw) || [])[1];
  const appVer = (/export const APP_VERSION = '(v\d+)';/.exec(readFileSync('js/version.js', 'utf8')) || [])[1];
  if (!swVer || swVer !== appVer) {
    bad++;
    console.error(`앱 판이 다름: sw.js CACHE_VERSION ${swVer || '(못 찾음)'} · js/version.js APP_VERSION ${appVer || '(못 찾음)'} — 배포할 때 둘을 같이 올리세요`);
  }
}
// ★ 공개 저장소 파일(앱 js·sw.js는 빌드 없이 주석까지 그대로 배포되고, 도구·테스트·검수 페이지도 누구나 본다)에
//   아이 기록의 점수 꼴 "맞힌 수/푼 수(정답률%)"를 적지 않는다 (Codex 36차 #1) — 기록 수치는 비공개 저장소에만
//   수치가 없어도 기록을 옮겨 적는 말투(📊 기록 뒤에 "에서"나 쌍점, 첫 진단 뒤에 쌍점)는 그 아이의 성적 묘사다 — 진행 기록(process.md)·README도 본다 (Codex 37차 #1)
const SCORE_RE = /\d+\/\d+\s*\(\d+(?:\.\d+)?%\)/;
//   맞힌 수/푼 수 바로 뒤 괄호에 붙인 설명(찍기 확률과 견줌)과, 오답 개수를 가운뎃점으로 늘어놓은 분포도 그 아이의 기록이다 (Codex 38차 #1 — 옛 숫자판 주석)
//   괄호 대신 "="로 붙인 해석("N/M = 찍기")도 같다 (Codex 39차 #1 — 옛 process.md 줄)
const RECORD_RE = /📊 기록(?:에서|:)|첫 진단\s?:|(?<![\d/])\d+\/\d+\s*(?:\(|=\s*)(?:찍|정답률|맞[힌힘혔]|틀[린림렸])|오답이 \d+(?:·\d+){2,}/;
const PUBLIC_TEXT = [
  'sw.js', 'process.md', 'README.md', 'coach/README.md',
  ...readdirSync('js').filter((f) => f.endsWith('.js')).map((f) => 'js/' + f),
  ...readdirSync('tools').filter((f) => f.endsWith('.mjs')).map((f) => 'tools/' + f),
  ...readdirSync('tests').filter((f) => f.endsWith('.js')).map((f) => 'tests/' + f),
  ...readdirSync('coach/math').filter((f) => /\.(html|json)$/.test(f)).map((f) => 'coach/math/' + f),
  ...readdirSync('coach/korean').filter((f) => /\.(html|json)$/.test(f)).map((f) => 'coach/korean/' + f),
];
for (const f of PUBLIC_TEXT) {
  const text = readFileSync(f, 'utf8');
  const hit = text.match(SCORE_RE) || text.match(RECORD_RE);
  if (hit) { bad++; console.error(`공개 저장소 파일에 아이 기록: ${f} "${hit[0]}" — 기록 수치·칸별 진단은 비공개 저장소(shincoach-data)에만 적어 주세요`); }
}
for (const f of readdirSync('vocab').filter((f) => f.endsWith('.json'))) {
  try {
    JSON.parse(readFileSync('vocab/' + f, 'utf8'));
  } catch (e) {
    bad++;
    console.error(`JSON 오류: vocab/${f}: ${e.message}`);
  }
}
// 🔢 사람이 쓴 수학 내용 — 배포로 실려 가므로 형식(정답·오답·자리표시)을 여기서 잡는다. 줄기마다 검사 모듈이 다르다
const MATH_CHECK = { 'coach/math/fraction.json': '../js/mathgen.js', 'coach/math/negative.json': '../js/mathneg.js', 'coach/math/mixed.json': '../js/mathmix.js', 'coach/math/decimal.json': '../js/mathdec.js', 'coach/math/ratio.json': '../js/mathrat.js', 'coach/math/factor.json': '../js/mathfac.js', 'coach/math/correspond.json': '../js/mathcor.js', 'coach/math/area.json': '../js/matharea.js', 'coach/math/shape.json': '../js/mathshape.js', 'coach/math/data.json': '../js/mathdata.js', 'coach/math/range.json': '../js/mathrange.js', 'coach/math/sym.json': '../js/mathsym.js', 'coach/math/circle.json': '../js/mathcircle.js', 'coach/math/cuboid.json': '../js/mathcuboid.js', 'coach/math/solid.json': '../js/mathsolid.js', 'coach/math/expr.json': '../js/mathexpr.js', 'coach/math/equation.json': '../js/mathequ.js', 'coach/math/coord.json': '../js/mathcoord.js', 'coach/math/space.json': '../js/mathspace.js', 'coach/math/fracdiv.json': '../js/mathfdiv.js', 'coach/math/fracmul.json': '../js/mathfmul.js', 'coach/math/fracadd.json': '../js/mathfadd.js', 'coach/math/decmul.json': '../js/mathdmul.js', 'coach/math/decdiv.json': '../js/mathddiv.js', 'coach/math/bignum.json': '../js/mathbig.js', 'coach/math/angle.json': '../js/mathangle.js', 'coach/math/muldiv.json': '../js/mathmuldiv.js', 'coach/math/move.json': '../js/mathmove.js' };
for (const f of Object.keys(MATH_CHECK)) {
  try {
    const data = JSON.parse(readFileSync(f, 'utf8'));
    if (MATH_CHECK[f]) {
      const { checkContent } = await import(MATH_CHECK[f]);
      for (const msg of checkContent(data)) { bad++; console.error(`내용 오류: ${f}: ${msg}`); }
    }
  } catch (e) {
    bad++;
    console.error(`JSON 오류: ${f}: ${e.message}`);
  }
}
const { figureSvg } = await import('../js/mathdraw.js');
// ★ 아이 기록(✍️ 아빠 교정·❓ 아빠 답장)은 공개 저장소에 두지 않는다 (2026-10-07 Codex 35차 #1) —
//   비공개 저장소 shincoach-data의 essay/fixes.json · math/replies.json에 올리고, 앱은 이 기기 📤 열쇠로 읽는다
const PUBLIC_PRIVATE = ['coach/fixes.json', 'coach/math/replies.json', 'coach/korean/replies.json', 'coach/korean/todo.json', 'coach/letters/todo.json', 'coach/letters/replies.json', 'coach/english/letters/todo.json', 'coach/english/letters/replies.json', 'letters/todo.json', 'letters/replies.json']; // 📮 편지 답장·판단도 (v351 · 🔍 Codex 155차)
for (const f of PUBLIC_PRIVATE) if (existsSync(f)) { bad++; console.error(`공개 저장소에 아이 기록: ${f} — 비공개 저장소(shincoach-data)에 올려 주세요`); }
// 비공개 저장소에 올리기 전 검사: node tools/check.mjs --private <폴더> (그 안의 essay/fixes.json · math/replies.json 중 있는 것)
// 없는 폴더·빈 폴더·폴더 이름 빠짐은 실패 (Codex 36차 #5) — tools/privcheck.mjs
const { privateArg, checkPrivateDir, publicNewsHits, publicEnTestHits } = await import('./privcheck.mjs');
// 📰 신문 기사 원고(v428)는 저작권 — 비공개 저장소 news/n1~n4.json에만 · 공개 저장소에 news/ 폴더가 생기면 막는다
//   git이 올릴 수 있는 파일(올린 것 · 아직 안 올렸지만 무시하지 않는 것) 중 news/ 안의 것 + 둘 만한 빈 폴더 자리(privcheck PUBLIC_NEWS_DIRS) — .context처럼 git이 무시하는 곳은 그대로
//   공개 원고에 신문 카드·주제를 넣는 길은 아래 checkContent(korean.js — kind news·K701~K999)·checkNonsul(nonsul.js — N701~N999)이 막는다
{
  let tracked = [];
  // git 목록을 못 읽으면 「신문 경로 없음」이 아니라 「검사할 수 없음」 — 통과로 넘기지 않는다 (🔍 Codex 230차 #4 — assets/news/n1.json 같은 자리를 놓쳤다)
  try { tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean); } catch { bad++; console.error('공개 저장소 신문 경로 검사를 못 했어요 — git 파일 목록을 읽지 못함(git이 없거나 저장소 소유자 검사 오류) · git이 되는 곳에서 다시 돌려 주세요'); }
  for (const f of publicNewsHits(tracked)) { bad++; console.error(`공개 저장소에 신문 기사 원고 자리: ${f} — 기사 글은 저작권이라 비공개 저장소(shincoach-data) news/에만 올려 주세요`); }
  // 🎬 영어 영상 시험 원고(v430)도 영상 대사라 저작권 — 비공개 저장소 english/tests/t1~t3.json에만 · 공개 저장소의 english/tests/ 자리(빈 폴더 자리도) +
  //   다른 이름으로 옮긴 원고(올릴 수 있는 .json·.html 안의 원고 문제 id T##-단계-##)를 막는다 (privcheck publicEnTestHits)
  for (const f of publicEnTestHits(tracked)) { bad++; console.error(`공개 저장소에 영어 영상 시험 원고: ${f} — 문제는 영상 대사라 저작권이 있어 비공개 저장소(shincoach-data) english/tests/에만 올려 주세요`); }
}
const priv = privateArg(process.argv);
if (priv.error) { bad++; console.error(priv.error); }
if (priv.dir) {
  const pr = checkPrivateDir(priv.dir, figureSvg);
  for (const msg of pr.errors) { bad++; console.error(msg); }
  if (pr.checked.length) console.log(`비공개 파일 검사: ${pr.checked.map((f) => `${priv.dir}/${f}`).join(' · ')}`);
}
// 📚 국어 원고(coach/korean/reading.json) — 사람이 쓴 글·물음이라 형식(정답 하나·틀린 보기마다 잘못 읽기·근거 문장 번호)을 여기서 잡는다
//   깨진 카드는 앱이 조용히 빼고 그리므로(koreanview validCards) 배포 전에 막는다
try {
  const { checkContent } = await import('../js/korean.js');
  const data = JSON.parse(readFileSync('coach/korean/reading.json', 'utf8'));
  for (const msg of checkContent(data)) { bad++; console.error(`내용 오류: coach/korean/reading.json: ${msg}`); }
} catch (e) { bad++; console.error(`JSON 오류: coach/korean/reading.json: ${e.message}`); }
// 🔤 낱말(words.json)·📘 단원(units.json) — 빈칸 뒤 조사·같은 뜻 두 번·없는 단원·없는 카드를 배포 전에 (v234)
try {
  const { checkWords } = await import('../js/korwords.js');
  const { checkUnits } = await import('../js/korunits.js');
  const cards = JSON.parse(readFileSync('coach/korean/reading.json', 'utf8')).cards;
  const words = JSON.parse(readFileSync('coach/korean/words.json', 'utf8'));
  const units = JSON.parse(readFileSync('coach/korean/units.json', 'utf8'));
  for (const msg of checkWords(words, cards)) { bad++; console.error(`내용 오류: coach/korean/words.json: ${msg}`); }
  for (const msg of checkUnits(units, cards, words)) { bad++; console.error(`내용 오류: coach/korean/units.json: ${msg}`); }
} catch (e) { bad++; console.error(`JSON 오류: coach/korean/words.json·units.json: ${e.message}`); }
// 🧩 글 퍼즐(puzzles.json) — 차례 맞추기는 실마리에 맞는 차례가 하나뿐인지·사실·의견은 섞인 꼴이 없는지 배포 전에 (v242)
try {
  const { checkPuzzles } = await import('../js/korpuzzle.js');
  const cards = JSON.parse(readFileSync('coach/korean/reading.json', 'utf8')).cards;
  const puzzles = JSON.parse(readFileSync('coach/korean/puzzles.json', 'utf8'));
  for (const msg of checkPuzzles(puzzles, cards)) { bad++; console.error(`내용 오류: coach/korean/puzzles.json: ${msg}`); }
} catch (e) { bad++; console.error(`JSON 오류: coach/korean/puzzles.json: ${e.message}`); }
// 🖊️ 논술 원고(nonsul.json, v303) — 편마다 이유 셋·상관없는 말 둘·의견 "나는 …"·정리 "그래도 나는 …" (앱은 깨진 주제를 조용히 빼므로 여기서 막는다)
try {
  const { checkNonsul } = await import('../js/nonsul.js');
  const nonsul = JSON.parse(readFileSync('coach/korean/nonsul.json', 'utf8'));
  for (const msg of checkNonsul(nonsul)) { bad++; console.error(`내용 오류: coach/korean/nonsul.json: ${msg}`); }
} catch (e) { bad++; console.error(`JSON 오류: coach/korean/nonsul.json: ${e.message}`); }
// 📝 영어 문법 원고(coach/english/grammar.json, v348) — 단원마다 개념 세 줄·예문 셋·문제 12(고르기 8·쳐 넣기 2·순서 2)·정답 하나·오개념 이름표·
//   순서 카드를 이으면 답과 같은지 · 진단은 복습 단원 하나씩 (앱은 깨진 단원을 조용히 빼므로 여기서 막는다 — 원고는 .context/grammar → make_json)
try {
  const { checkGrammar } = await import('../js/grammar.js');
  const grammar = JSON.parse(readFileSync('coach/english/grammar.json', 'utf8'));
  for (const msg of checkGrammar(grammar)) { bad++; console.error(`내용 오류: coach/english/grammar.json: ${msg}`); }
} catch (e) { bad++; console.error(`JSON 오류: coach/english/grammar.json: ${e.message}`); }
// 📮 포켓몬 편지 원고(coach/english/letters.json, v351) — 편지 포켓몬(명단 subject 'letter')마다 한 통 · 첫 문장 「Hi! I am 이름.」 ·
//   끝 「Please write back to me!」 · 우리말·도움·본보기 · 판단 기준 넷 (앱은 깨진 편지를 조용히 빼므로 여기서 막는다 — 원고는 .context/letters → make_letters_json)
try {
  const { checkLetters } = await import('../js/letters.js');
  const { ROSTER } = await import('../js/pokemon.js');
  const letters = JSON.parse(readFileSync('coach/english/letters.json', 'utf8'));
  for (const msg of checkLetters(letters, ROSTER.filter((r) => r.subject === 'letter').map((r) => r.id))) { bad++; console.error(`내용 오류: coach/english/letters.json: ${msg}`); }
} catch (e) { bad++; console.error(`JSON 오류: coach/english/letters.json: ${e.message}`); }
// 🕵️ 나옹의 숙제(coach/math/detective.json, v299) — 틀린 줄 앞은 그대로·보기 셋·흔한 실수 번호가 칸 원고에 있는지 배포 전에
//   깨진 문제는 앱이 조용히 빼므로(detective.validItems) 여기서 막는다 · 정답을 따로 다시 푸는 검사는 tests/detective299
try {
  const { checkDetective } = await import('../js/detective.js');
  const cells = {};
  for (const f of readdirSync('coach/math').filter((x) => x.endsWith('.json') && x !== 'detective.json')) {
    const d = JSON.parse(readFileSync(`coach/math/${f}`, 'utf8'));
    for (const [k, v] of Object.entries(d)) if (v && v.dad) cells[k] = { rule: v.rule, traps: v.dad.traps };
  }
  const data = JSON.parse(readFileSync('coach/math/detective.json', 'utf8'));
  for (const msg of checkDetective(data, cells)) { bad++; console.error(`내용 오류: coach/math/detective.json: ${msg}`); }
} catch (e) { bad++; console.error(`JSON 오류: coach/math/detective.json: ${e.message}`); }
// 📦 아빠의 구호품(coach/gifts.json) — [{ id, items: { 아이템id: 1~10 }, title?, text? }], 틀린 줄은 앱이 조용히 건너뛰므로 여기서 잡는다
try {
  const { parcelOf } = await import('../js/items.js');
  const gifts = JSON.parse(readFileSync('coach/gifts.json', 'utf8'));
  const ids = new Set();
  if (!Array.isArray(gifts)) { bad++; console.error('내용 오류: coach/gifts.json: 배열이 아님'); }
  else gifts.forEach((e, i) => {
    const pc = parcelOf(e);
    if (!pc) { bad++; console.error(`내용 오류: coach/gifts.json[${i}]: { id: 글(64자 안), items: { 가방 아이템id 또는 shiny_charge: 1~10 정수 } } 이어야 함 (🌕 같은 하나뿐인 물건은 못 보냄)`); return; }
    if (ids.has(pc.id)) { bad++; console.error(`내용 오류: coach/gifts.json[${i}]: id "${pc.id}"가 겹침 — 겹친 줄은 아이에게 안 간다`); }
    ids.add(pc.id);
  });
} catch (e) { bad++; console.error(`JSON 오류: coach/gifts.json: ${e.message}`); }
if (bad) {
  console.error(`검사 실패 ${bad}건`);
  process.exit(1);
}
console.log(`검사 통과: JS ${jsFiles.length}개, JSON OK`);
