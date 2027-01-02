// 🎹 음악(피아노) 과목 — 규칙 (v402, 2026-11-08 · 아버님·어머님·진우 기본안 판 3 「추천대로」)
//
// 진우가 선생님 없이 악보를 보고 칠 건반을 찾게 한다. 한 무대(악보 · 떨어지는 막대 · 건반)를 두 가지로 쓴다:
//   🎹 태블릿으로 치기 — 진우가 화면 건반을 누른다 · 맞는 건반을 칠 때까지 기다린다 · 고르지 않은 손은 앱이 친다
//      → 끝까지 치고 맞게 누른 비율이 PASS_OK를 넘으면 💰 (한 줄 COIN.line · 곡 전체 COIN.all · 하루 TAP_DAY번까지)
//   🎧 듣고 따라 치기 — 앱이 연주하고 진우는 보면대 앞 진짜 피아노로 따라 친다 (어머님 바람)
//      → 앱이 그 줄을 끝까지 연주한 뒤 「다 쳤어요 ✋」 = 음표 한 칸 (하루 LISTEN_DAY칸까지 · 💰 없음)
//      → 다섯 칸(NOTES_PER_MON)마다 🎹 음악 포켓몬 한 마리가 온다(v404 기본안 「이대로」 — 잡기 없음 · 아직 안 만난 것 가운데 MON_WEIGHT대로 ·
//        다 만났으면 만난 것 가운데 또) · 칸은 v402부터 셌다 — 그때 찬 칸 몫은 음악 화면에 처음 들어올 때(monsDueRule) 온다
//   (v413 아버님 11-10 「태블릿으로 쳐도 곡을 10번 완주하면 포켓몬」 → 기본안 「추천대로」) 🎹 태블릿으로 치기도 「곡 전체」를 잘(goodPass) 끝까지 친 판이
//      🎹 건반 한 칸 · 열 칸(TAPS_PER_MON)마다 음악 포켓몬 — ♪ 칸과 따로 센다(taps · tapMons) · v420부터 한 곡을 하루에 열 번 연달아(날 칸 run · won) ·
//      v423부터 📖 진우 책 곡(아빠가 넣은 곡)만 하루에 열 번 — 곡을 섞어도 이어 센다(날 칸 book · won · 🎼 연습곡은 💰만) ·
//      끝날 때 박자 판정(beatScore — 음표마다 제때 눌렀나 × 맞게 누른 비율) → 🎉 빵빠레 · 👏 짝짝 · 🎺 뿌우~ (진우 바람 · 보상과는 상관없음)
//   (v429 11-15 아버님 「추천대로」) 📖 책 곡 하루 열 번 · 🎧 ♪ 다섯 칸 = 음악 포켓몬이 그냥 오던 것을 **잡기 기회 하나**로(giveChances) —
//      다른 과목과 같은 잡기 화면(catch.js · 가방의 볼 · 한 번 던지기 · 못 잡으면 그 기회 끝) · 하루 한 기회(책 곡 day.won 그대로) ·
//      장부는 profile.piano.ball { earned, used, refunded }(korean.throwsOf 꼴 · 늘기만) · 띄우기 전에 빼고(musicTakeRule) 안 던지면 돌려준다(musicGiveBackRule) ·
//      이미 받은 음악 포켓몬(p.caught)·옛 'p' 기록 줄·📤 pnMons 칸은 옛 규칙 기록으로 그대로
// 도움은 잠그지 않는다 — 네 단계(1 막대 · 2 계이름 · 3 건반 빛 · 4 악보만)를 처음부터 고르고, 끝나면 한 단계 걷기를 권하기만.
// ⏳ 하루 40분은 음악만 따로(timelimit.js 'music') — 🎮 게임기 판을 세는 공부 시간(timelimit.SUBJECTS)에는 넣지 않는다.
//
// 곡 표기 (pianosongs.js 공개 연습곡 · 비공개 저장소 music/songs.json — 진우 책 곡은 저작권이 있어 공개 저장소에 두지 않는다):
//   { id, ko, by?, bpm, beats, lines:[줄 첫 마디(1부터)], segno?, fine?, dsAlFine?, chords?:{마디:[이름]}, dyn?:{마디:'mf'},
//     right:[마디마다 한 칸], left:[…] }
//   한 칸 = 빈칸으로 나눈 '음:박:손가락' — 화음 'B4+G5:2:1+5' · 쉼표 'R:1' · 붙임줄은 끝에 '~'(다음 같은 음과 이어 한 번만 친다)
//   (v403) pickup?: 못갖춘마디 박 수 — 첫 칸이 그 마디(책처럼 0번) · 마지막 마디는 beats 또는 beats - pickup
//          play?: [[첫, 끝], …] 곡 전체 연주 차례(도돌이표·1·2번 괄호) · repeats?: [{from, to}] · endings?: [{label, bars:[…]}] (그림만)
//          ottava?: [{hand, from, to, shift}] — 그 마디들은 적힌 자리보다 shift 옥타브 소리(8vb = -1) · 마디 번호는 모두 책 번호
//   (v437) den?: 8 — 8분음표 박자(6/8·9/8·12/8) · 그때 beats·meter 값은 책의 분자(8분음표 수)이고 bpm·tempo는 책의 ♩. 빠르기 ·
//          음 길이(박)는 늘 4분음표 1 · 읽은 곡(song)의 beats·meters·bpm·bpms는 4분음표 박으로 바꿔 둔다(12/8 → 6박 · ♩.=123 → ♩=184.5)
//   (v437) 셋잇단은 따로 적지 않는다 — 한 박을 셋으로 'D4:0.333333 D4:0.333333 C4:0.333334'(합이 1) · 그림은 tripletGroups로 묶어 작은 3
//   (v497 · 2027-01-02 아버님 「이거까지 해서 음악 학습자료 만들어줘」 체르니) **key(조표 수 −7~7 · ♯ +, ♭ −)가 있으면 「책 악보 곡」** — 표기가 더 많고 그림도 따로(pianosheet.js) · key가 없는 곡은 읽기·소리·그림 모두 전과 같다
//          한 칸 = '음:박:손가락:표시' — 박은 분수도('1/6') · 손가락 0은 없음('5+0+0') · 음이름 끝 n은 임시표를 꼭 그림('A5n') · 겹올림표 'F##5'
//          표시 글자: g 꾸밈음(박 0 · 하나면 박에 맞춰 치고 본음이 바로 뒤, 둘 이상이면 박 앞에) · p 프랄트릴러 · . 스타카토 · > 악센트 · ^ 세게(∧) · x 왼손이 위 보표로 · u·v 기둥 위·아래로
//          '[' … ']' 꼬리 묶음('[^' '[_'는 기둥 방향까지) · '-:박' 안 그리는 빈자리
//          right2?·left2?: {마디: 글} 둘째 성부 · clefs?: [{hand, bar, at, clef:'G'|'F'}] 그 자리부터 음자리표 · ottava에 at·end(마디 안 박) ·
//          dyn 값은 빈칸으로 여러 개 · '글@박'(없으면 0) · 글 안 빈칸은 _ ('p_dolce', 'sf sf@1') · beats는 den 8이면 3도
//
// ★ 이 파일은 아무것도 import하지 않는다 — 시험이 DOM·IndexedDB 없이 부른다.

/** 🎹 태블릿으로 치기 — 맞게 누른 비율이 이만큼 넘어야 💰 (화면에는 비율을 보이지 않는다) */
export const PASS_OK = 0.7;
/** 💰 한 줄 · 곡 전체 */
export const COIN = { line: 5, all: 15 };
/** 💰를 받는 하루 횟수 — 곡 상관없이 (v407 아버님 11-09 「5번까지 줘도 될 거 같은데」 · v406까지 3) */
export const TAP_DAY = 5;
/** 그날 💰 받은 횟수를 읽을 때의 상한 — 한도(TAP_DAY)로 자르지 않는다: 한도를 바꾼 뒤 옛 판 창이 횟수를 깎아 저장하면 한도가 다시 열린다 (Codex 212차 P2) */
const PAID_KEEP = 99;
/** 🎧 「다 쳤어요」 음표 칸 — 하루 셈 */
export const LISTEN_DAY = 3;
/** 음표 칸 다섯마다 음악 포켓몬 (v404) — v429부터 🎯 잡기 기회 하나 */
export const NOTES_PER_MON = 5;
/**
 * 🎹 건반 칸 — 📖 진우 책 곡의 「곡 전체」를 하루에 이만큼 잘 치면 음악 포켓몬 한 마리 (v413 아버님 「곡을 10번 완주하면」 →
 * v420 11-12 아버님 「하루에 한 곡을 연달아서 10번을 완주해서 치지 않으면 포켓몬을 주지 않는 걸로」 →
 * v423 11-13 아버님 「한 곡을 연속 10번은 좀 너무 했다 · 다른 곡들도 완주를 해서 10번이 되면 · 너가 넣은 교향곡은 제외하고 내가 넣은 곡들로만」 기본안 「추천대로」) ·
 * 곡을 섞어도·같은 곡을 다시 쳐도 이어 센다 · 🎼 연습곡(공개 곡)은 💰만 · 못 친 판·한 줄 연습은 안 셈 · 자정이면 처음부터 · 하루 한 마리
 * (v429부터 하루 한 번 🎯 잡기 기회 — 못 잡으면 내일 다시 열 번)
 */
export const TAPS_PER_MON = 10;
/**
 * 🟪 음악스톤 (v495 · 아버님 「음악 스톤도 만들어줘」) — 다른 스톤처럼 「제대로 배웠나」에서만:
 *   📖 진우 책 곡 「곡 전체」를 🎹 태블릿으로 쳐서 🎉(beatGrade great)로 끝냈거나 · 🎧 진짜 피아노로 끝까지 치고 어른 확인을 받았으면 하나 ·
 *   하루 STONE_DAY개 · 같은 곡·같은 손·같은 도움으로는 하루 한 번(다른 손·다른 곡·도움을 줄여 쳐 보게) · 🎼 연습곡은 🎹 칸처럼 안 준다
 * id는 items.STONE_MUSIC과 같아야 한다 — 이 파일은 import를 안 하니 시험으로 고정
 */
export const MUSIC_STONE = 'stone_music';
export const STONE_DAY = 2;
const STONE_RE = /^[tl]\|[a-z0-9_-]{1,40}\|[RLB]\|[1-4]$/i;
/** 그날 받은 줄을 읽을 때의 상한 — 하루 몫으로 자르지 않는다: PAID_KEEP과 같은 까닭 */
const STONE_KEEP = 9;
const SONG_RE = /^[a-z0-9_-]{1,40}$/i;
/** 그날 🎹 건반 칸을 읽을 때의 상한 — 하루 몫으로 자르지 않는다: PAID_KEEP과 같은 까닭 (Codex 217차 P2) */
const TAPS_KEEP = 99;
/** 🎹 음악 포켓몬 한 마리마다의 무게 — 흔함 4 · 보통 3 · 희귀 2 · 전설 1 (v404 기본안 ② · 흔한 아이가 자주, 전설은 대개 뒤쪽에) · v429부터 잡기 후보 고르기(pickMusicCands) */
export const MON_WEIGHT = { 1: 4, 2: 3, 3: 2, 4: 1 };
/** 🎯 잡기 화면 후보 수 (v429 — 다른 과목 잡기와 같이 넷) */
export const CANDS = 4;
/** 도움 단계 */
export const LEVELS = [1, 2, 3, 4];
/** 빠르기 막대 — 원래 빠르기의 몇 배 (아버님: 단추 대신 밀어서) */
export const SPEED = { min: 0.2, max: 1.2, step: 0.05, def: 0.75 }; // v497 — 0.4 → 0.2: 체르니는 32분음표가 많아 0.4배도 눈이 못 따라간다
/** 날마다 남기는 칸 수 · 연습 기록 줄 수 */
export const KEEP_DAYS = 14;
export const LOG_MAX = 60;
/** 곡 하나의 상한 (비공개 원고가 깨져도 화면이 버티게) */
export const MAX_BARS = 200;
/** 하루 칸 (db.js DAILY_SUMS — 📤 usage 한 줄) : 끝까지 친 판 · 그 가운데 잘 친 판 · 받은 💰 · 「다 쳤어요」 · 센 음표 칸 · 온 음악 포켓몬(v404) · 🐾 안내 창을 「알겠어요!」로 닫은 번(v405) ·
 *  🎹 자유롭게 치기(v408) 연 번 · 누른 건반 · 친 초(쉰 틈은 10초까지만) ·
 *  (v413) 🎹 건반 칸을 센 판 · 박자 판정 🎉·👏·🎺 판 수 · 연주 중 화면이 STALL.ms 넘게 멈칫한 번 · 그 가운데 STALL.long 넘은 번 ·
 *  (v414) 연주 중 소리 멎음 번 · 그 가운데 MUTE.long 넘은 번 · 소리 장치가 꺼져 있던 번 · 느린 장면 번 · 그 시간 합(ms) · 건반 누름이 끊긴 번 ·
 *  (v417) 🎧 「다 쳤어요」를 누른 번(어른 확인 전 — 확인 뒤 저장된 번은 pnListenN) · 그 확인 창에서 비밀번호가 틀린 번 ·
 *  (v429) 🎯 생긴 잡기 기회 · 던져서 잡은 번 · 놓친 번 (pnMons는 v428까지 그냥 온 음악 포켓몬 — 옛 날 줄) · (v495) 🟪 그날 받은 음악스톤(지난 판 몫은 빼고) */
export const PIANO_DAILY = ['pnTapN', 'pnTapOk', 'pnCoins', 'pnListenN', 'pnNotes', 'pnMons', 'pnIntro', 'pnFreeN', 'pnFreeKeys', 'pnFreeSec',
  'pnTapSlots', 'pnFan', 'pnClap', 'pnBoo', 'pnStallN', 'pnStallLong',
  'pnMuteN', 'pnMuteLong', 'pnMuteOff', 'pnSlowN', 'pnSlowMs', 'pnCancelN', 'pnListenAsk', 'pnPinBad',
  'pnBall', 'pnCaught', 'pnFled', 'pnStone'];
/** 🎺 박자 판정 등급 → 하루 칸 (v413) */
export const GRADE_DAILY = { great: 'pnFan', good: 'pnClap', boo: 'pnBoo' };
/** 연주 중 화면 멈칫 (v413 — 「멈췄다가 3~4초 뒤 풀린다」가 태블릿이 버거워 멈춘 것인지 가르려고) · ms 이상이면 셈 · long 이상은 따로 */
export const STALL = { ms: 1000, long: 2500 };
/** 연주 중 소리 멎음 (v414 — 「멈췄을 때 건반 소리가 안 났다 · 누른 모양은 보였다」: 화면은 도는데 소리 엔진 시계가 안 간 것) · ms 이상이면 셈 · long 이상은 따로 */
export const MUTE = { ms: 500, long: 2500 };
/** 연주 중 느린 장면 (v414) — 화면 한 장 사이가 ms 이상이고 STALL.ms 아래(⚠️ 멈칫이 못 잡는 「기어가기」) */
export const SLOW = { ms: 200 };

const LETTERS = 'CDEFGAB';
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const SOL = ['도', '레', '미', '파', '솔', '라', '시'];
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const nz = (v) => { const n = Math.floor(Number(v) || 0); return n > 0 ? n : 0; };
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const EPS = 1e-6;
/** 8분음표 박자(den 8)의 한 박(♩.)이 4분음표 몇 박인지 (v437) */
const BEAT8 = 1.5;

// ───────────────────── 음 ─────────────────────

/** 'G#4' → { li, acc, oct, d(흰건반 차례 — 오선 자리), midi } · 아니면 null */
export function parseNote(s) {
  const m = /^([A-G])(##|[#b]?)(\d)$/.exec(String(s || ''));
  if (!m) return null;
  const li = LETTERS.indexOf(m[1]);
  const acc = m[2] === '##' ? 2 : m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  const oct = Number(m[3]);
  return { li, acc, oct, d: oct * 7 + li, midi: 12 * (oct + 1) + SEMI[li] + acc };
}

/** 계이름 '도'·'파♯'·'시♭' */
export function solOf(n) {
  if (!n) return '';
  return SOL[n.li] + (n.acc > 1 ? '♯♯' : n.acc > 0 ? '♯' : n.acc < 0 ? '♭' : '');
}

/** midi → 흰건반 차례(검은 건반은 왼쪽 흰건반) */
const WHITE_OF = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
export function whiteIdx(midi) {
  return Math.floor(midi / 12) * 7 + WHITE_OF[((midi % 12) + 12) % 12];
}
export function isBlack(midi) {
  return [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);
}
export function midiOfWhite(wi) {
  return 12 * Math.floor(wi / 7) + SEMI[((wi % 7) + 7) % 7];
}

// ───────────────────── 곡 읽기 ─────────────────────

/** 책의 첫 마디 번호 — 못갖춘마디가 있으면 0(책이 1로 세면 pickupBar: 1 → song.first) · 없으면 1 */
export const firstNum = (song) => (Number.isInteger(song.first) ? song.first : song.pickup ? 0 : 1);
/** 원고 차례(0부터) → 책의 마디 번호 */
export const barNum = (song, i) => i + firstNum(song);
/** 4분음표 박 수(마디 길이) → 그릴 박자표 [위, 아래] — 8분음표 박자(den 8)면 책처럼 12/8 (v437) */
export const timeSig = (song, beats) => (song && song.den === 8 ? [Math.round(beats * 2), 8] : [beats, 4]);
/** 세는 한 박이 4분음표 몇 박인지 — 8분음표 박자는 ♩.(1.5) · 시작 전 준비 박을 곡의 박대로 센다 (v437) */
export const pulseOf = (song) => (song && song.den === 8 ? BEAT8 : 1);

/** 한 마디 글 → { groups:[{ notes:[parseNote+finger], rest, dur, tie, t }], t:박 합 } · 깨졌으면 { bad } — 박 합은 부르는 쪽이 본다 */
function readBar(text, beats) {
  const out = [];
  let t = 0;
  const toks = String(text == null ? '' : text).trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return { bad: '빈 마디' };
  for (const raw of toks) {
    const tie = raw.endsWith('~');
    const [ns, ds, fs = ''] = raw.replace(/~$/, '').split(':');
    const dur = Number(ds);
    if (!(dur > 0) || dur > beats * 2) return { bad: `박 ${ds}` };
    if (ns === 'R') {
      if (tie) return { bad: '쉼표에 붙임줄' };
      out.push({ rest: true, notes: [], dur, t, tie: false });
    } else {
      const names = ns.split('+');
      const fins = fs ? fs.split('+') : [];
      if (fins.length && fins.length !== names.length) return { bad: `손가락 수 ${raw}` };
      const notes = [];
      for (let k = 0; k < names.length; k += 1) {
        const n = parseNote(names[k]);
        if (!n || n.midi < 21 || n.midi > 108) return { bad: `음 ${names[k]}` };
        const f = fins[k] ? Number(fins[k]) : 0;
        if (fins[k] && !(Number.isInteger(f) && f >= 1 && f <= 5)) return { bad: `손가락 ${fins[k]}` };
        notes.push({ ...n, name: names[k], finger: f });
      }
      out.push({ rest: false, notes, dur, t, tie });
    }
    t += dur;
  }
  return { groups: out, t };
}

// ───────────── 책 악보 곡 표기 (v497 · key가 있는 곡만) ─────────────

const SHARPS = [3, 0, 4, 1, 5, 2, 6]; // 파 도 솔 레 라 미 시
/** 조표에서 그 계이름(도 0 ~ 시 6)에 붙는 표 — ♯ 1 · ♭ -1 · 없음 0 (v497) */
export function keyAcc(key, li) {
  const k = Math.trunc(Number(key) || 0);
  const i = SHARPS.indexOf(li);
  return k > 0 && i < k ? 1 : k < 0 && 6 - i < -k ? -1 : 0;
}
/** '1/6'·'0.25' → 박 · 아니면 NaN */
function durOf(s) {
  const m = /^(\d{1,2})\/(\d{1,2})$/.exec(s || '');
  return m ? Number(m[1]) / Number(m[2]) : /^\d+(\.\d+)?$/.test(s || '') ? Number(s) : NaN;
}
const MARKS = 'gxp.>^uv';

/** 책 악보 곡의 한 마디 글 → readBar와 같은 꼴 + 칸(beam 묶음 번호 · grace · st · ac · pr · x · up 기둥 1 위 −1 아래 · hide) */
function readBarEng(text, beats) {
  const out = [];
  let t = 0;
  let beam = 0;
  let open = null; // 열린 묶음 { id, up, n }
  let grace = false; // 꾸밈음 뒤에 본음이 아직 안 나왔나
  const toks = (typeof text === 'string' ? text : '').trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return { bad: '빈 마디' };
  for (const raw of toks) {
    if (raw === '[' || raw === '[^' || raw === '[_') {
      if (open) return { bad: '묶음 안에 묶음' };
      beam += 1;
      open = { id: beam, up: raw === '[^' ? 1 : raw === '[_' ? -1 : 0, n: 0 };
      continue;
    }
    if (raw === ']') {
      if (!open || open.n < 2) return { bad: '묶음이 비었거나 하나뿐' };
      open = null;
      continue;
    }
    const tie = raw.endsWith('~');
    const [ns, ds, fs = '', ms = '', more] = raw.replace(/~$/, '').split(':');
    if (more != null || [...ms].some((c) => !MARKS.includes(c)) || new Set(ms).size !== ms.length) return { bad: `표시 ${raw}` };
    const dur = durOf(ds);
    const isG = ms.includes('g');
    if (isG ? dur !== 0 : !(dur > 0) || dur > beats * 2) return { bad: `박 ${ds}` };
    if (ns === 'R' || ns === '-') {
      if (tie) return { bad: '쉼표에 붙임줄' };
      if (ms || fs || open || grace) return { bad: `쉼표 자리 ${raw}` };
      out.push({ rest: true, hide: ns === '-', notes: [], dur, t, tie: false });
      t += dur;
      continue;
    }
    const names = ns.split('+');
    const fins = fs ? fs.split('+') : [];
    if (fins.length && fins.length !== names.length) return { bad: `손가락 수 ${raw}` };
    const notes = [];
    for (let k = 0; k < names.length; k += 1) {
      const show = names[k].endsWith('n');
      const n = parseNote(show ? names[k].slice(0, -1) : names[k]);
      if (!n || n.midi < 21 || n.midi > 108) return { bad: `음 ${names[k]}` };
      if (k && n.d <= notes[k - 1].d) return { bad: `화음은 낮은 음부터 ${ns}` };
      const f = fins[k] ? Number(fins[k]) : 0;
      if (!(Number.isInteger(f) && f >= 0 && f <= 5)) return { bad: `손가락 ${fins[k]}` };
      notes.push({ ...n, name: names[k], finger: f, ...(show ? { show: true } : {}) });
    }
    if (ms.includes('p') && (notes.length > 1 || isG || notes[0].midi > 105)) return { bad: `꾸밈 ${raw}` };
    if (isG && (tie || notes.length > 1)) return { bad: `꾸밈음 ${raw}` };
    if (ms.includes('u') && ms.includes('v')) return { bad: `기둥 ${raw}` };
    grace = isG;
    if (open && !isG) open.n += 1;
    out.push({
      rest: false, notes, dur, t, tie,
      beam: open && !isG ? open.id : 0, up: ms.includes('u') ? 1 : ms.includes('v') ? -1 : open ? open.up : 0,
      grace: isG, st: ms.includes('.'), ac: ms.includes('>'), mc: ms.includes('^'), pr: ms.includes('p'), x: ms.includes('x'),
    });
    t += dur;
  }
  if (open) return { bad: '안 닫힌 묶음' };
  if (grace) return { bad: '꾸밈음 뒤에 음이 없음' };
  return { groups: out, t };
}

/** 셈여림 글 한 마디 → [{ at, text }] · 깨졌으면 null — 'sf sf@1' · 'p_dolce@0.5' */
function readDyn(v, len) {
  const out = [];
  for (const tok of String(v == null ? '' : v).trim().split(/\s+/).filter(Boolean)) {
    const [w, a = '0', more] = tok.split('@');
    const at = durOf(a);
    const text = w.replace(/_/g, ' ').trim();
    if (more != null || !text || text.length > 40 || !(at >= 0 && at < len)) return null;
    out.push({ at, text });
  }
  return out.length && out.length <= 6 ? out : null;
}

/** 곡 전체 연주 차례(원고 차례 0부터) — play가 있으면 그대로 · 없으면 처음부터 끝까지(D.S. al Fine이면 세뇨로 돌아가 피네까지) */
function fullOrder(song) {
  const f = firstNum(song);
  if (Array.isArray(song.play) && song.play.length) return song.play.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a - f + i));
  const order = Array.from({ length: song.n }, (_, i) => i);
  if (song.ds) for (let b = song.segno - f; b <= song.fine - f; b += 1) order.push(b);
  return order;
}

/** 책 번호 마디 목록 칸 하나가 [첫, 끝] 안의 정수인지 */
const inBars = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

/**
 * 곡 원고 → 쓸 수 있는 곡 (순수) · 깨졌으면 { ok:false, bad:[까닭] }
 * 붙임줄(~)은 같은 손·같은 음으로만 이어진다 — 곡 전체 연주 차례대로 본다(되돌아가는 자리를 넘어도 · 곡 끝에서 끊기면 안 됨)
 * 줄 첫 마디는 책의 첫 마디부터 늘어나야 · 세뇨·피네·차례·도돌이표·괄호·옥타브는 마디 안 · 마디 번호는 모두 책 번호
 */
export function readSong(raw) {
  const bad = [];
  if (!isObj(raw)) return { ok: false, bad: ['곡이 아님'] };
  const id = String(raw.id || '').trim();
  if (!/^[a-z0-9_-]{1,40}$/i.test(id)) bad.push('id');
  const ko = String(raw.ko || '').trim().slice(0, 40);
  if (!ko) bad.push('이름');
  // 8분음표 박자(v437 · 진우 책 Golden 12/8) — 책의 분자·♩. 빠르기를 4분음표 박으로 (BEAT8 = 8분음표 박자의 한 박이 4분음표 몇 개인지)
  const den = raw.den == null ? 4 : Number(raw.den);
  const eng = raw.key != null; // 책 악보 곡 (v497)
  if (eng && !(Number.isInteger(raw.key) && raw.key >= -7 && raw.key <= 7)) bad.push('조표');
  // 책 악보 그림이 아직 못 그리는 것 — 조용히 빠지지 않게 깨진 곡으로
  if (eng) for (const k of ['pickup', 'pickupBar', 'meter', 'tempo', 'segno', 'fine', 'dsAlFine', 'endings', 'chords']) if (raw[k] != null) bad.push(`책 악보 곡에 못 쓰는 칸 ${k}`);
  const tops = den === 8 ? (eng ? [3, 6, 9, 12] : [6, 9, 12]) : [2, 3, 4];
  const toBeats = (v) => (den === 8 ? v / 2 : v);
  const toBpm = (v) => (den === 8 ? v * BEAT8 : v);
  const top = Number(raw.beats);
  if (![4, 8].includes(den) || !tops.includes(top)) bad.push('박자');
  const beats = toBeats(top);
  const bookBpm = Number(raw.bpm);
  if (!(bookBpm >= 30 && bookBpm <= 240)) bad.push('빠르기');
  const bpm = toBpm(bookBpm);
  const R = Array.isArray(raw.right) ? raw.right : null;
  const L = Array.isArray(raw.left) ? raw.left : null;
  if (!R || !L || !R.length || R.length !== L.length || R.length > MAX_BARS) bad.push('마디 수');
  const pickup = raw.pickup == null ? 0 : Number(raw.pickup);
  // 숫자가 아니면(오타) 「못갖춘마디 없음」으로 넘기지 않는다 (Codex 207차 P3-5)
  if (raw.pickup != null && !(Number.isFinite(pickup) && (pickup === 0 || (pickup > 0 && pickup < beats && R && R.length >= 2)))) bad.push('못갖춘마디');
  if (bad.length) return { ok: false, bad };
  const n = R.length;
  // 못갖춘마디를 책이 0으로 세는지 1로 세는지는 책마다 다르다 — pickupBar: 1이면 못갖춘마디가 1마디 (v403)
  if (raw.pickupBar != null && !(pickup && [0, 1].includes(raw.pickupBar))) bad.push('못갖춘마디 번호');
  const f = pickup ? (raw.pickupBar === 1 ? 1 : 0) : 1;
  const last = n - 1 + f;
  const handKo = (hand) => (hand === 'R' ? '오른손' : '왼손');
  // 박자 바꿈(v403) — meter {책 마디 번호: 박} · 그 마디부터 끝까지(다음 바꿈까지) · 첫 박자는 beats
  const meters = Array(n).fill(beats);
  const meter = {};
  if (raw.meter != null) {
    if (!isObj(raw.meter) || Object.keys(raw.meter).length > 20) bad.push('박자 바꿈');
    else {
      for (const [k, v] of Object.entries(raw.meter)) {
        const num = Number(k);
        const val = Number(v);   // 빠르기 바꿈처럼 글자 "4"도 숫자로 (Codex 208차)
        if (!inBars(num, f + 1, last) || !tops.includes(val)) { bad.push('박자 바꿈'); break; }
        meter[num] = toBeats(val);
      }
      for (let b = 0, cur = beats; b < n; b += 1) { if (meter[b + f]) cur = meter[b + f]; meters[b] = cur; }
    }
  }
  // 빠르기 바꿈(v403) — tempo {책 마디 번호: ♩ 빠르기} · 그 마디부터 · 없으면 bpms를 두지 않는다(옛 곡 그대로)
  let bpms = null;
  if (raw.tempo != null) {
    if (!isObj(raw.tempo) || Object.keys(raw.tempo).length > 20) bad.push('빠르기 바꿈');
    else {
      const at = {};
      for (const [k, v] of Object.entries(raw.tempo)) {
        const num = Number(k);
        if (!inBars(num, f + 1, last) || !(Number(v) >= 30 && Number(v) <= 240)) { bad.push('빠르기 바꿈'); break; }
        at[num] = toBpm(Number(v));
      }
      bpms = Array(n);
      for (let b = 0, cur = bpm; b < n; b += 1) { if (at[b + f]) cur = at[b + f]; bpms[b] = cur; }
    }
  }
  // 마디 길이 — 못갖춘마디는 pickup박 · 그때 마지막 마디는 그 박자 또는 남은 박 · 나머지는 그 마디 박자 · 두 손이 같아야
  const allowed = (b) => (pickup && b === 0 ? [pickup] : pickup && b === n - 1 ? [meters[b], meters[b] - pickup] : [meters[b]]);
  const bars = { R: [], L: [] };
  const lens = [];
  for (const [hand, list] of [['R', R], ['L', L]]) {
    for (let b = 0; b < n; b += 1) {
      const r = (eng ? readBarEng : readBar)(list[b], meters[b]);
      if (r.bad) { bad.push(`${handKo(hand)} ${b + f}마디 ${r.bad}`); bars[hand].push([]); continue; }
      bars[hand].push(r.groups);
      if (!allowed(b).some((v) => Math.abs(r.t - v) <= EPS)) bad.push(`${handKo(hand)} ${b + f}마디 박 합 ${r.t}`);
      else if (hand === 'R') lens[b] = r.t;
      else if (lens[b] != null && Math.abs(lens[b] - r.t) > EPS) bad.push(`${b + f}마디 두 손 박 합이 다름`);
    }
  }
  // 둘째 성부 (v497) — 있는 마디만 · 박 합은 첫 성부와 같아야
  const bars2 = { R: {}, L: {} };
  if (eng) for (const [hand, list] of [['R', raw.right2], ['L', raw.left2]]) {
    if (list == null) continue;
    if (!isObj(list)) { bad.push(`${handKo(hand)} 둘째 성부`); continue; }
    for (const [k, v] of Object.entries(list)) {
      const num = Number(k);
      if (!inBars(num, f, last)) { bad.push(`${handKo(hand)} 둘째 성부 ${k}마디`); continue; }
      const r = readBarEng(v, meters[num - f]);
      if (r.bad) bad.push(`${handKo(hand)} 둘째 성부 ${k}마디 ${r.bad}`);
      else if (Math.abs(r.t - meters[num - f]) > EPS) bad.push(`${handKo(hand)} 둘째 성부 ${k}마디 박 합 ${r.t}`);
      else bars2[hand][num - f] = r.groups;
    }
  }
  const lines = Array.isArray(raw.lines) && raw.lines.length ? raw.lines.map(Number) : [f];
  if (lines[0] !== f || lines.some((v, i) => !inBars(v, f, last) || (i && v <= lines[i - 1]))) bad.push('줄 첫 마디');
  const segno = raw.segno == null ? 0 : Number(raw.segno);
  const fine = raw.fine == null ? 0 : Number(raw.fine);
  const ds = raw.dsAlFine === true;
  if (segno && !inBars(segno, Math.max(1, f), last)) bad.push('세뇨');
  if (fine && !inBars(fine, segno || Math.max(1, f), last)) bad.push('피네');
  if (ds && !(segno && fine)) bad.push('D.S. al Fine에 세뇨·피네가 없음');
  // 연주 차례(도돌이표·1·2번 괄호) — 모든 마디가 한 번은 나와야 · D.S.와 함께 쓰지 않는다
  let play = null;
  if (raw.play != null) {
    const ok = Array.isArray(raw.play) && raw.play.length >= 1 && raw.play.length <= 20
      && raw.play.every((p) => Array.isArray(p) && p.length === 2 && inBars(p[0], f, last) && inBars(p[1], p[0], last));
    if (!ok) bad.push('연주 차례');
    else {
      play = raw.play.map(([a, b]) => [a, b]);
      const seen = new Set(play.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)));
      if (seen.size !== n) bad.push('연주 차례에 빠진 마디');
      if (play.reduce((s, [a, b]) => s + b - a + 1, 0) > MAX_BARS * 3) bad.push('연주 차례가 너무 김');
      if (ds) bad.push('D.S.와 연주 차례를 함께 씀');
    }
  }
  // 도돌이표·괄호는 그림만 — 연주 차례(play)가 있어야 소리와 맞는다
  const repeats = [];
  if (raw.repeats != null) {
    if (!Array.isArray(raw.repeats) || raw.repeats.length > 10) bad.push('도돌이표');
    else for (const r of raw.repeats) {
      if (!isObj(r) || !inBars(r.from, f, last) || !inBars(r.to, r.from, last)) { bad.push('도돌이표'); break; }
      repeats.push({ from: r.from, to: r.to });
    }
  }
  const endings = [];
  if (raw.endings != null) {
    if (!Array.isArray(raw.endings) || raw.endings.length > 10) bad.push('괄호');
    else for (const e of raw.endings) {
      const label = isObj(e) ? String(e.label || '').trim().slice(0, 4) : '';
      if (!label || !Array.isArray(e.bars) || !e.bars.length || e.bars.length > 20 || !e.bars.every((v) => inBars(v, f, last))) { bad.push('괄호'); break; }
      endings.push({ label, bars: [...new Set(e.bars)].sort((a, b) => a - b) });
    }
  }
  if ((repeats.length || endings.length) && !play) bad.push('도돌이표·괄호가 있으면 연주 차례도');
  // 옥타브(8va·8vb) — 그 손의 그 마디들은 적힌 자리(그림)는 두고 소리(midi)만 옮긴다
  const ottava = [];
  if (raw.ottava != null) {
    if (!Array.isArray(raw.ottava) || raw.ottava.length > 20) bad.push('옥타브');
    else for (const o of raw.ottava) {
      if (!isObj(o) || !['R', 'L'].includes(o.hand) || ![-1, 1].includes(o.shift) || !inBars(o.from, f, last) || !inBars(o.to, o.from, last)) { bad.push('옥타브'); break; }
      // 책 악보 곡(v497)은 마디 안 박부터·까지 — at(없으면 0) · end(없으면 그 마디 끝)
      const at = eng && o.at != null ? Number(o.at) : 0;
      const end = eng && o.end != null ? Number(o.end) : meters[o.to - f];
      if (!(at >= 0 && at < meters[o.from - f] && end > 0 && end <= meters[o.to - f] + EPS && (o.from < o.to || at < end))) { bad.push('옥타브 자리'); break; }
      // 같은 손의 구간이 겹치면 두 번 옮겨져 두 옥타브가 된다 — 깨진 원고로 (Codex 207차 P2-2)
      const before = (b1, t1, b2, t2) => b1 < b2 || (b1 === b2 && t1 < t2 - EPS);
      if (ottava.some((p) => p.hand === o.hand && before(o.from, at, p.to, p.end) && before(p.from, p.at, o.to, end))) { bad.push('옥타브 구간이 겹침'); break; }
      ottava.push({ hand: o.hand, from: o.from, to: o.to, shift: o.shift, at, end });
    }
  }
  // 음자리표 바꿈 (v497) — 그 마디 그 박부터 다음 바꿈까지 · 처음은 오른손 G · 왼손 F
  const clefs = [];
  if (eng && raw.clefs != null) {
    if (!Array.isArray(raw.clefs) || raw.clefs.length > 60) bad.push('음자리표');
    else for (const c of raw.clefs) {
      const at = isObj(c) && c.at != null ? Number(c.at) : 0;
      if (!isObj(c) || !['R', 'L'].includes(c.hand) || !['G', 'F'].includes(c.clef) || !inBars(c.bar, f, last) || !(at >= 0 && at < meters[c.bar - f])) { bad.push('음자리표'); break; }
      clefs.push({ hand: c.hand, bar: c.bar, at, clef: c.clef });
    }
    clefs.sort((a, b) => a.bar - b.bar || a.at - b.at);
  }
  const dyns = {};
  if (eng && raw.dyn != null) {
    if (!isObj(raw.dyn)) bad.push('셈여림');
    else for (const [k, v] of Object.entries(raw.dyn)) {
      const num = Number(k);
      const list = inBars(num, f, last) ? readDyn(v, meters[num - f]) : null;
      if (!list) { bad.push(`셈여림 ${k}마디`); continue; }
      dyns[num] = list;
    }
  }
  if (bad.length) return { ok: false, bad };
  for (const o of ottava) {
    for (let b = o.from - f; b <= o.to - f; b += 1) {
      for (const g of [...bars[o.hand][b], ...(bars2[o.hand][b] || [])]) {
        if ((b === o.from - f && g.t < o.at - EPS) || (b === o.to - f && g.t > o.end - EPS)) continue; // 마디 안 박부터·까지 (v497)
        for (const x of g.notes) {
          x.midi += 12 * o.shift;
          if (x.midi < 21 || x.midi > (g.pr ? 105 : 108)) bad.push(`${handKo(o.hand)} ${b + f}마디 옥타브 옮긴 음이 건반 밖`);
        }
      }
    }
  }
  // 붙임줄 — 곡 전체 연주 차례에서 다음 음이 같은 음이어야 (D.S.·도돌이로 돌아가는 자리도 · 곡 끝에서 끊기면 안 됨)
  const order = fullOrder({ n, pickup, first: f, play, ds, segno, fine });   // first를 빼면 pickupBar 1인 곡의 차례가 한 마디 밀린다
  for (const [hand, mine] of [['R', bars.R], ['L', bars.L], ...(eng ? [['R', bars2.R], ['L', bars2.L]] : [])]) {
    // 둘째 성부가 없는 마디는 쉼표 하나로 — 그 앞의 붙임줄이 다음 성부 마디로 건너뛰지 않게
    const flat = order.flatMap((b) => (mine[b] || [{ rest: true, notes: [] }]).filter((g) => !g.grace).map((g) => ({ g, b })));
    const said = new Set();
    flat.forEach(({ g, b }, i) => {
      if (!g.tie) return;
      const nx = flat[i + 1];
      const same = nx && !nx.g.rest && nx.g.notes.map((x) => x.midi).join() === g.notes.map((x) => x.midi).join();
      const msg = `${handKo(hand)} ${b + f}마디 붙임줄이 같은 음으로 안 이어짐`;
      if (!same && !said.has(msg)) { said.add(msg); bad.push(msg); }
    });
  }
  if (bad.length) return { ok: false, bad };
  const chords = {};
  if (isObj(raw.chords)) for (const [k, v] of Object.entries(raw.chords)) if (Array.isArray(v)) chords[k] = v.map((x) => String(x).slice(0, 12)).slice(0, 4);
  const dyn = {};
  if (isObj(raw.dyn) && !eng) for (const [k, v] of Object.entries(raw.dyn)) dyn[k] = String(v).slice(0, 4);
  return {
    ok: true,
    song: {
      id, ko, by: String(raw.by || '').slice(0, 40), from: String(raw.from || '').slice(0, 120), bpm, beats, den, n, lines, segno, fine, ds,
      pickup, first: f, lens, meters, meter, bpms, play, repeats, endings, ottava, chords, dyn, bars,
      ...(eng ? { eng: true, key: raw.key, bars2, clefs, dyns } : {}), // 책 악보 곡 (v497)
    },
  };
}

/** 줄 k의 마디(원고 차례 0부터) [첫, 끝+1) */
export function lineBars(song, k) {
  const f = firstNum(song);
  const a = song.lines[k] - f;
  const b = k + 1 < song.lines.length ? song.lines[k + 1] - f : song.n;
  return [a, b];
}

/**
 * 연주 차례 — 원고 차례(0부터) 목록 (순수)
 * line < 0(곡 전체): play가 있으면 그 차례(도돌이표·1·2번 괄호) · 없으면 처음부터 끝까지, D.S. al Fine이면 세뇨로 돌아가 피네에서 끝
 * 줄 하나: 그 줄 마디만(되돌이 없이)
 */
export function playOrder(song, line = -1) {
  if (line >= 0 && line < song.lines.length) {
    const [a, b] = lineBars(song, line);
    return Array.from({ length: b - a }, (_, i) => a + i);
  }
  return fullOrder(song);
}

/**
 * 연주판 — 차례대로 펼친 마디 · 소리 낼 음(붙임줄은 한 번) · 그릴 머리 (순수)
 * @returns {{ bars:[{src, at, len}], notes:[{hand, midi, d, li, acc, t, dur, finger, src}], heads:[{hand, t, dur, notes, rest, tie, src, gi}], end }}
 *   t·at·len·end는 박(0부터) · src는 원래 마디(원고 차례 0부터) · len은 그 마디 박 수(못갖춘마디·마지막 마디는 짧을 수 있다)
 */
export function perform(song, line = -1) {
  if (song.eng) return performEng(song, line);
  const order = playOrder(song, line);
  let at = 0;
  const bars = order.map((src) => {
    const len = Array.isArray(song.lens) && song.lens[src] > 0 ? song.lens[src] : song.beats;
    const b = { src, at, len };
    at += len;
    return b;
  });
  const heads = [];
  const notes = [];
  for (const hand of ['R', 'L']) {
    let hold = null; // 붙임줄로 이어 가는 중인 소리
    const mine = []; // 이 손의 머리 (차례대로)
    bars.forEach(({ src, at }, bi) => {
      bars[bi].first = bi === 0 || bars[bi - 1].src !== src - 1; // 되돌아온 첫 마디(세뇨) — 그림에 표시
      bar(song.bars[hand][src]).forEach((g, gi) => {
        const t = at + g.t;
        const h = { hand, t, dur: g.dur, notes: g.notes, rest: g.rest, tie: g.tie, src, gi };
        heads.push(h);
        mine.push(h);
        if (g.rest) { hold = null; return; }
        if (hold && hold.next === t && hold.key === g.notes.map((x) => x.midi).join()) {
          for (const s of hold.list) s.dur += g.dur;
        } else {
          hold = { list: g.notes.map((x) => { const s = { hand, midi: x.midi, d: x.d, li: x.li, acc: x.acc, t, dur: g.dur, finger: x.finger, src }; notes.push(s); return s; }) };
        }
        hold = g.tie ? { ...hold, next: t + g.dur, key: g.notes.map((x) => x.midi).join() } : null;
      });
    });
    // 그릴 붙임줄은 이 차례에서 정말 이어지는 것만 — 줄 연습(원고 차례)에서는 곡 전체 차례의 이음이 다른 음에 닿을 수 있다 (Codex 207차 P3-3)
    const key = (h) => h.notes.map((x) => x.midi).join();
    mine.forEach((h, i) => {
      if (!h.tie) return;
      const nx = mine[i + 1];
      h.tie = !!nx && !nx.rest && key(nx) === key(h) && Math.abs(nx.t - (h.t + h.dur)) < EPS;
    });
  }
  notes.sort((a, b) => a.t - b.t || a.midi - b.midi);
  heads.sort((a, b) => a.t - b.t);
  return { bars, notes, heads, end: at };
}

/** 꾸밈음을 치는 길이(4분음표 박) — 박 앞 꾸밈음 하나 · 박에 맞춘 꾸밈음(본음은 그만큼 뒤) · 프랄트릴러 한 번 (v497) */
export const ORN = { before: 0.1, on: 0.12, prall: 0.125 };

/**
 * 책 악보 곡의 연주판 (v497 · 순수) — perform과 같은 꼴에 더해:
 *   heads: { v 성부 1·2, staff 그려지는 보표(x면 'R'), pt 칠 때(본음이 꾸밈음 뒤로 밀리면 t와 다르다), bi, beam, up, st, ac, pr, x, grace, gk·gn 꾸밈음 차례·수, tied 앞에서 이어진 머리 }
 *   notes: { snd 소리 길이(스타카토·프랄트릴러) , free 같이 눌러도 틀림이 아닌 건반, orn 앱만 내는 소리(칠 걸음에는 없다) }
 * 꾸밈음이 둘 이상이면 박 앞에서 미리 치고 본음이 박에 · 하나(빗금 꾸밈음)면 꾸밈음이 박에, 본음이 바로 뒤 — 책의 점선대로
 */
function performEng(song, line) {
  let at = 0;
  const bars = playOrder(song, line).map((src) => {
    const b = { src, at, len: song.lens[src] };
    at += b.len;
    return b;
  });
  const heads = [];
  const notes = [];
  const key = (ns) => ns.map((x) => x.midi).join();
  for (const hand of ['R', 'L']) for (const v of [1, 2]) {
    const mine = []; // 이 성부의 머리 (차례대로 · 꾸밈음 빼고)
    let hold = null;
    let graces = [];
    bars.forEach(({ src, at: a0 }, bi) => {
      const gs = (v === 1 ? song.bars : song.bars2)[hand][src];
      if (!gs) { hold = null; mine.push(null); return; }
      gs.forEach((g, gi) => {
        const t = a0 + g.t;
        const base = { hand, v, staff: g.x ? 'R' : hand, t, src, bi, gi };
        if (g.rest) {
          hold = null;
          const h = { ...base, pt: t, dur: g.dur, notes: [], rest: true, tie: false };
          mine.push(h);
          if (!g.hide) heads.push(h);
          return;
        }
        if (g.grace) { graces.push({ g, base }); return; }
        const late = graces.length === 1 ? Math.min(ORN.on, g.dur / 4) : 0;
        // 앞 음과 이 음 사이에 다 들어가게 — 짧은 음 바로 뒤의 꾸밈음이 앞 음보다 먼저 울리지 않게
        const prev = mine[mine.length - 1];
        const one = prev ? Math.min(ORN.before, (t - prev.pt) / (graces.length + 1)) : ORN.before;
        graces.forEach(({ g: q, base: qb }, k) => {
          const pt = graces.length === 1 ? t : t - (graces.length - k) * one;
          heads.push({ ...qb, pt, dur: 0, notes: q.notes, rest: false, tie: false, grace: true, gk: k, gn: graces.length });
          const x = q.notes[0];
          notes.push({ hand, midi: x.midi, d: x.d, li: x.li, acc: x.acc, t: pt, dur: graces.length === 1 ? late : one, finger: x.finger, src });
        });
        graces = [];
        const pt = t + late;
        const h = { ...base, pt, dur: g.dur, notes: g.notes, rest: false, tie: g.tie, beam: g.beam, up: g.up, st: g.st, ac: g.ac, mc: g.mc, pr: g.pr, x: g.x };
        heads.push(h);
        mine.push(h);
        if (hold && Math.abs(hold.next - t) < EPS && hold.key === key(g.notes)) {
          // 이어진 만큼 소리도 — 〰는 마지막 본음이 · 스타카토는 이어지면 짧게 끊지 않는다
          for (const s of hold.list) { s.dur += g.dur; if (!hold.tail) delete s.snd; }
          if (hold.tail) { hold.tail.dur += g.dur; hold.tail.snd = hold.tail.dur; }
        } else {
          hold = { list: g.notes.map((x) => { const s = { hand, midi: x.midi, d: x.d, li: x.li, acc: x.acc, t: pt, dur: g.dur - late, finger: x.finger, src }; notes.push(s); return s; }) };
          if (g.st) for (const s of hold.list) s.snd = s.dur * 0.5;
          if (g.pr) { // 〰 본음 · 윗음 · 본음 — 윗음은 조표대로
            const s = hold.list[0];
            const one = Math.min(ORN.prall, s.dur / 4);
            const x = g.notes[0];
            const ui = (x.li + 1) % 7;
            const up = s.midi + SEMI[ui] + (ui ? 0 : 12) + keyAcc(song.key, ui) - SEMI[x.li] - x.acc;
            s.snd = one;
            s.free = [up, s.midi];
            notes.push({ ...s, free: undefined, orn: true, midi: up, d: x.d + 1, li: ui, acc: keyAcc(song.key, ui), t: pt + one, dur: one, snd: one, finger: 0 });
            hold.tail = { ...s, free: undefined, orn: true, t: pt + 2 * one, dur: s.dur - 2 * one, snd: (s.dur - 2 * one) * (g.st ? 0.5 : 1), finger: 0 };
            notes.push(hold.tail);
          }
        }
        hold = g.tie ? { ...hold, next: t + g.dur, key: key(g.notes) } : null;
      });
    });
    // 그릴 붙임줄은 이 차례에서 정말 이어지는 것만 (perform과 같은 까닭)
    mine.forEach((h, i) => {
      if (!h || !h.tie) return;
      const nx = mine[i + 1];
      h.tie = !!nx && !nx.rest && key(nx.notes) === key(h.notes) && Math.abs(nx.t - (h.t + h.dur)) < EPS;
      if (h.tie) nx.tied = true;
    });
  }
  // 두 성부가 같은 건반을 함께 치면(온음표와 8분음표가 한 머리) 소리·막대는 긴 것 하나만
  const seen = new Map();
  const uniq = [];
  for (const s of notes) {
    const k = `${s.hand}|${s.midi}|${s.t.toFixed(4)}|${s.orn ? 1 : 0}`;
    const o = seen.get(k);
    if (!o) { seen.set(k, s); uniq.push(s); continue; }
    const snd = Math.max(o.snd || o.dur, s.snd || s.dur); // 한쪽이 스타카토여도 누르고 있는 쪽만큼 울린다
    o.dur = Math.max(o.dur, s.dur);
    if (snd < o.dur) o.snd = snd; else delete o.snd;
    if (!o.finger) o.finger = s.finger;
    if (s.free) o.free = s.free;
  }
  uniq.sort((a, b) => a.t - b.t || a.midi - b.midi);
  heads.sort((a, b) => a.t - b.t || (a.grace ? 0 : 1) - (b.grace ? 0 : 1) || (a.gk || 0) - (b.gk || 0));
  return { bars, notes: uniq, heads, end: at, eng: true };
}

/** 셋잇단으로 보는 길이 — 16분·8분·4분·2분 셋잇단 1/6·1/3·2/3·4/3박만(0.333·0.334도) (v437 · 16분 셋잇단은 Codex 243차) */
const isTriplet = (dur) => {
  const m = Math.round(dur * 6);
  return [1, 2, 4, 8].includes(m) && Math.abs(dur * 6 - m) < 0.04;
};
/** 그릴 음표 모양의 길이 — 셋잇단은 셋이 둘 자리라 1.5배(1/3 → 8분 · 2/3 → 4분 · 4/3 → 2분 · 1/6 → 16분) (v437 Codex 243차) */
export const shownDur = (dur) => (isTriplet(dur) ? Math.round(dur * 6) / 4 : dur);

/**
 * 셋잇단 묶음 (v437 — 진우 새 책의 셋잇단에 책처럼 작은 3을 그리려고) · 순수
 * 손마다 셋잇단 길이 머리(쉼표도)가 이어져 합이 반 박의 배수(16분 셋 0.5 · 8분 셋 1 · 4분 셋 2)가 되면 한 묶음 · 다른 길이가 끼면 모으던 것을 버린다
 * (한 손의 머리는 마디를 빈틈없이 채우므로 차례만 보면 된다)
 * @returns {Array<Array<head>>} perform().heads의 머리 그대로
 */
export function tripletGroups(heads) {
  const out = [];
  for (const hand of ['R', 'L']) {
    let run = [];
    let sum = 0;
    for (const h of heads) {
      if (h.hand !== hand) continue;
      if (!isTriplet(h.dur)) { run = []; sum = 0; continue; }
      run.push(h);
      sum += h.dur;
      if (Math.abs(sum * 2 - Math.round(sum * 2)) < 0.04) { out.push(run); run = []; sum = 0; }
    }
  }
  return out;
}
const bar = (gs) => (Array.isArray(gs) ? gs : []);

/** 박 t에서의 빠르기 (순수) — tempo 바꿈이 없으면 곡 빠르기 · 시작 전(t<0)은 첫 마디 빠르기 */
export function bpmAt(song, perf, t) {
  if (!Array.isArray(song.bpms) || !perf || !perf.bars.length) return song.bpm;
  const b = perf.bars.find((x) => t < x.at + x.len) || perf.bars[perf.bars.length - 1];
  return song.bpms[b.src] || song.bpm;
}

/**
 * 박 t부터 dur박이 몇 초인지 (순수 · 빠르기 배율 1) — 빠르기가 바뀌는 마디를 걸치면 마디마다 그 빠르기로 나눠 더한다
 * (시작 때의 빠르기 하나로 재면 ♩64 → ♩150 자리의 첫 음이 두 배 넘게 길게 울렸다 — Codex 208차 P2)
 */
export function secsOf(song, perf, t, dur) {
  if (!Array.isArray(song.bpms) || !perf || !perf.bars.length) return (dur * 60) / song.bpm;
  let sec = 0;
  let left = dur;
  for (const b of perf.bars) {
    const lo = Math.max(t, b.at);
    const hi = Math.min(t + dur, b.at + b.len);
    if (hi <= lo) continue;
    sec += ((hi - lo) * 60) / (song.bpms[b.src] || song.bpm);
    left -= hi - lo;
  }
  return left > EPS ? sec + (left * 60) / bpmAt(song, perf, t) : sec;   // 연주판 밖(그럴 일은 드물다)은 가까운 마디 빠르기로
}

/**
 * 🎹 진행바 (v446, 12-01 진우 바람 → 아버님 「이대로」) — 박 t가 그 판(곡 전체·한 줄)의 어디쯤인지 0~1 (순수)
 * 박이 아니라 곡 시간으로 잰다(빠르기가 바뀌는 곡도 고르게 차오른다 · 빠르기 밀기는 앞뒤가 같이 바뀌어 상관없음) · 준비 박(t<0)은 0 · 끝 뒤는 1
 */
export function progressOf(song, perf, t) {
  if (!song || !perf) return 0;
  const total = secsOf(song, perf, 0, perf.end);
  if (!(total > 0)) return 0; // 빈 판(끝 0)·끝을 모르는 판도 여기서
  const at = Math.min(Math.max(0, Number(t) || 0), perf.end);
  return Math.min(1, secsOf(song, perf, 0, at) / total);
}

/**
 * 1·2번 괄호 한 조각의 모양 (순수) — 책 번호 num 마디에서
 * open: 괄호의 첫 마디(왼쪽 갈고리 + 「1.」) · close: 괄호의 끝 마디이고 그 끝에서 되돌아갈 때(도돌이표 끝)만 오른쪽 갈고리
 * (배열에서 몇째인지로 정하면 괄호 묶음이 둘인 곡에서 되돌아가지 않는 2번 괄호도 닫혔다 — Codex 207차 P3-4)
 */
export function endingShape(song, e, num) {
  const end = e.bars[e.bars.length - 1];
  return { open: e.bars[0] === num, close: end === num && (song.repeats || []).some((r) => r.to === end) };
}

/**
 * 🎹 태블릿으로 치기 — 기다릴 걸음 (순수): 진우가 치는 손의 음을 같은 때끼리 묶는다
 * @param {'R'|'L'|'B'} hands
 * @returns {Array<{t:number, need:number[]}>}
 */
export function stepsOf(perf, hands) {
  const m = new Map();
  for (const s of perf.notes) {
    if (s.orn || (hands !== 'B' && s.hand !== hands)) continue;
    const k = s.t.toFixed(4);
    if (!m.has(k)) m.set(k, { t: s.t, need: [] });
    if (!m.get(k).need.includes(s.midi)) m.get(k).need.push(s.midi);
    if (s.free) m.get(k).free = [...(m.get(k).free || []), ...s.free];
  }
  const out = [...m.values()].sort((a, b) => a.t - b.t);
  // 〰 꾸밈을 마저 치는 사이 다음 걸음이 가까워진다 — 그때 누른 윗음·본음도 틀림이 아니다 (v497)
  for (let i = out.length - 1; i > 0; i -= 1) if (out[i - 1].free) out[i].free = [...(out[i].free || []), ...out[i - 1].free];
  return out;
}

/** 보여 줄 건반 창 — 흰건반 차례 [lo, hi] (순수) · 그 음들 + 양옆 pad · 적어도 minKeys개 (88건반 양 끝에서도) */
export function keyWindow(midis, pad = 1, minKeys = 12) {
  const ws = (midis.length ? midis : [60]).map(whiteIdx);
  const A0 = whiteIdx(21);
  const C8 = whiteIdx(108);
  let lo = Math.min(...ws) - pad;
  let hi = Math.max(...ws) + pad;
  while (hi - lo + 1 < minKeys) { if ((hi - lo) % 2) lo -= 1; else hi += 1; }
  // 88건반 밖으로 나간 만큼 반대쪽으로 옮긴 뒤 자른다 — 자르기만 하면 맨 아래·맨 위 곡에서 건반이 적어진다 (Codex 204차 P3-8)
  if (lo < A0) { hi += A0 - lo; lo = A0; }
  if (hi > C8) { lo -= hi - C8; hi = C8; }
  return { lo: Math.max(A0, lo), hi: Math.min(C8, hi) };
}

/** 🎹 칠 때가 이만큼(박) 남았으면 미리 눌러도 맞음 */
export const EARLY = 0.6;

/**
 * 🎹 누른 건반 판정 (순수) — st = 지금 기다리는 걸음 { t, need, got:Set } · t = 지금 박
 * → 'ok'(칠 음) · 'bad'(칠 때가 가까운데 다른 건반) · 'plain'(아직 멀거나 이미 누른 음 — 세지 않음)
 * ★ 틀린 건반은 기다리는 동안만이 아니라 「가까울 때」 모두 센다 — 건반을 마구 눌러 미리 맞혀도 비율이 오르지 않게
 */
export function pressKind(st, t, waiting, midi) {
  if (!st) return 'plain';
  if (!waiting && st.t - t > EARLY) return 'plain';
  if (!st.need.includes(midi)) return st.free && st.free.includes(midi) ? 'plain' : 'bad';
  return st.got && st.got.has(midi) ? 'plain' : 'ok';
}

/**
 * 🎹 누른 건반이 어느 걸음 것인지 (순수 · v497) → { k 걸음 차례, kind }
 * 막대가 닿기 전에 지금 걸음을 다 눌렀으면 다음 걸음까지 본다 — 빠른 음에서 손이 반 음만 앞서도 다음 음이 「틀림」으로 세어졌다 ·
 * 다음 걸음의 칠 음(가까울 때만)이 아니면 전과 똑같이 지금 걸음으로 판정
 */
export function pressAt(steps, si, t, waiting, midi) {
  let k = si;
  while (steps[k] && steps[k].got && steps[k].got.size >= steps[k].need.length) k += 1;
  if (k > si && steps[k] && pressKind(steps[k], t, false, midi) === 'ok') return { k, kind: 'ok' };
  for (let i = si; i < k; i += 1) if (steps[i].got.has(midi)) return { k: i, kind: 'plain' };
  return { k: si, kind: pressKind(steps[si], t, waiting, midi) };
}

/** 시작 전에 세는 한 박 (순수 · v497) — 아주 느리게 치면 한 박이 몇 초라 준비가 길어진다: 한 박이 3초를 넘으면 반으로 나눠 센다 */
export function leadPulse(song, secPerBeat) {
  let p = pulseOf(song);
  while (p * secPerBeat > 3 && p > 0.3) p /= 2;
  return p;
}

/** 맞게 누른 비율로 잘 쳤나 (순수) — 누른 게 하나도 없으면 아니다 */
export function goodPass(ok, bad) {
  const a = nz(ok);
  const b = nz(bad);
  return a > 0 && a / (a + b) >= PASS_OK - EPS;
}

/**
 * 🎺 박자 판정 (v413 진우 바람 — 판 끝 효과음) — 걸음(같은 때 칠 음)마다 제때 눌렀나:
 *   막대가 닿기 전에 다 눌렀으면 early(남은 박)가 BEAT.early 안이면 한 점 · 더 일찍이면 반 점(EARLY 넘게 일찍 누른 건 세지도 않는다)
 *   막대가 닿은 뒤 기다리게 했으면 late(기다린 박 — 한 화면에 0.25초까지만 넣어 태블릿 멈칫은 아이 탓이 안 된다)가 BEAT.late 안이면 한 점 · BEAT.lateHalf 안이면 반 점
 * 점수(0~100) = 걸음 점수 평균 × 맞게 누른 비율 · 등급: 잘 치지 못했으면(goodPass 아님) 🎺 · great 이상 🎉 · good 이상 👏 · 아래는 🎺
 * ★ 아이 화면에는 점수를 쓰지 않는다 — 소리·그림만 · 점수는 📤 music.md에 (문턱은 기록을 보고 맞춘다)
 */
export const BEAT = { early: 0.35, late: 0.35, lateHalf: 1, great: 80, good: 50 };
export function stepPoint(st) {
  if (!isObj(st)) return 0;
  const late = Number(st.late);
  if (st.late != null && Number.isFinite(late)) return late <= BEAT.late + EPS ? 1 : late <= BEAT.lateHalf + EPS ? 0.5 : 0;
  const early = Number(st.early);
  if (st.early != null && Number.isFinite(early)) return early <= BEAT.early + EPS ? 1 : 0.5;
  return 1;
}
export function beatScore(steps, ok, bad) {
  const list = Array.isArray(steps) ? steps : [];
  const a = nz(ok);
  const b = nz(bad);
  if (!list.length || !a) return 0;
  const pts = list.reduce((s, st) => s + stepPoint(st), 0) / list.length;
  return Math.round(100 * pts * (a / (a + b)));
}
export function beatGrade(score, ok, bad) {
  if (!goodPass(ok, bad)) return 'boo';
  const g = Number(score) || 0;
  return g >= BEAT.great ? 'great' : g >= BEAT.good ? 'good' : 'boo';
}

/** 다음에 권할 도움 걷기 (아이 화면 말) */
export function nextHint(lv) {
  return ['', '다음엔 막대 없이 해 볼까요?', '다음엔 계이름 없이 해 볼까요?', '다음엔 건반 빛 없이 해 볼까요?', '악보만 보고 끝까지 쳤어요!'][lv] || '';
}

// ───────────────────── 저장 (profile.piano) ─────────────────────

/** 지역 날짜 "YYYY-MM-DD" */
export function dayKeyOf(now = Date.now()) {
  const d = new Date(now);
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** 연습 기록 한 줄 고쳐 읽기 — 깨졌으면 null */
function logRow(r) {
  if (!isObj(r)) return null;
  const at = Number(r.at);
  if (!(at > 0) || !['t', 'l', 'p', 'b', 'j'].includes(r.m)) return null;
  if ((r.m === 'p' || r.m === 'j') && !/^\d{1,4}$/.test(String(r.s))) return null; // 🎹 음악 포켓몬이 온 줄(v404~v428 옛 규칙) · 🎯 던져서 판정이 난 줄(v429 · x 1 잡음 · 0 놓침) — s는 포켓몬 번호
  if (r.m === 'b' && !(['n', 't'].includes(r.s) && nz(r.c) >= 1)) return null; // 🎯 잡기 기회가 생긴 줄(v429) — s 'n' ♪ 다섯 칸 · 't' 책 곡 열 번 · c 그때 생긴 수
  return {
    at, m: r.m, s: String(r.s || '').slice(0, 40), n: Number.isInteger(r.n) && r.n >= -1 && r.n < MAX_BARS ? r.n : -1,
    h: ['R', 'L', 'B'].includes(r.h) ? r.h : 'B', lv: LEVELS.includes(r.lv) ? r.lv : 1,
    sp: Math.round(Math.min(SPEED.max, Math.max(SPEED.min, Number(r.sp) || SPEED.def)) * 100) / 100,
    ok: nz(r.ok), bad: nz(r.bad), c: nz(r.c), x: r.x === 1 ? 1 : 0,
    // 🎹 치기 줄(v413) — g 박자 점수(0~100) · st 그 판의 가장 긴 화면 멈칫(ms · STALL.ms 넘은 것만) · x는 🎹 건반 칸을 셌나
    ...(r.m === 't' && Number.isInteger(r.g) && r.g >= 0 && r.g <= 100 ? { g: r.g } : {}),
    ...(r.m === 't' && nz(r.st) >= STALL.ms ? { st: Math.min(600000, nz(r.st)) } : {}),
    ...(r.m === 't' && nz(r.mu) >= MUTE.ms ? { mu: Math.min(600000, nz(r.mu)) } : {}), // v414 — 그 판의 가장 긴 소리 멎음(ms)
    ...(r.m === 't' && r.k === 1 ? { k: 1 } : {}), // v423 — 📖 진우 책 곡 판(📤 「🎹 책 곡 칸」 줄의 친 곡)
    ...((r.m === 't' || r.m === 'l') && r.z === 1 ? { z: 1 } : {}), // v495 — 🟪 음악스톤을 받은 판
  };
}

// ───────────────────── 🎯 음악 포켓몬 잡기 기회 (v429) ─────────────────────
// 📖 책 곡 하루 열 번 · 🎧 ♪ 다섯 칸마다 기회 하나(giveChances). korean.throwsOf와 같은 꼴 — 늘어나기만 하는 세 카운터
// { earned 받은 수, used 뺀 수, refunded 돌려준 수 } · 남은 기회 = earned − used + refunded · 돌려준 수는 뺀 수를 넘지 않는다
// 잡기 화면을 띄우기 **전에** 하나 빼고(musicTakeRule), 한 번도 안 던지고 닫으면 돌려준다(musicGiveBackRule) — 병합은 카운터마다 max
// ★ 이 파일은 import를 하지 않으니 korean.js의 셈을 가져오지 않고 몇 줄을 여기 둔다

const cnt = (v) => { const n = Math.floor(Number(v)); return Number.isSafeInteger(n) && n > 0 ? n : 0; };
/** 잡기 기회 장부 고쳐 읽기 (순수) — 새 객체 { earned, used, refunded } */
export function ballOf(t) {
  const x = isObj(t) ? t : {};
  const used = cnt(x.used);
  return { earned: cnt(x.earned), used, refunded: Math.min(cnt(x.refunded), used) };
}
/** 남은 잡기 기회 (순수) */
export function ballLeft(t) {
  const x = ballOf(t);
  return Math.max(0, x.earned - x.used + x.refunded);
}
/** 장부에 셈이 하나라도 있나 — 없으면 profile.piano에 칸을 두지 않는다(옛 기록 꼴 그대로) */
const hasBall = (b) => b.earned > 0 || b.used > 0 || b.refunded > 0;

/**
 * profile.piano 고쳐 읽기 (순수) → { days:{날:{paid, coins, notes, taps?}}, notes, mons, taps, tapMons, log:[…], ball? }
 * days는 빈 날을 빼고 늦은 날 KEEP_DAYS개 · notes(모든 음표 칸)는 날 칸 합보다 작을 수 없다 ·
 * mons(몫을 받은 다섯 칸 묶음 수 · v404~v428은 음악 포켓몬 · v429부터 잡기 기회)는 다섯 칸 묶음 수보다 클 수 없다 — 묶음 수 − mons = 아직 안 받은 몫
 * (v413) taps = 모든 🎹 건반 칸 · tapMons = 건반 칸 열 묶음으로 몫을 받은 수 — ♪ 칸과 같은 꼴로 따로 · 날 칸 taps는 있을 때만(옛 날 칸 꼴 그대로)
 * (v429) ball = 🎯 잡기 기회 장부(ballOf) — 셈이 있을 때만
 */
export function pianoOf(raw) {
  const src = isObj(raw) ? raw : {};
  const ds = isObj(src.days) ? src.days : {};
  const kept = Object.entries(ds).filter(([k, e]) => DAY_RE.test(k) && isObj(e))
    .map(([k, e]) => {
      const t = Math.min(TAPS_KEEP, nz(e.taps));
      const run = runOf(e.run);
      const book = bookOf(e.book);
      const st = stonesOf(e.st);
      return [k, { paid: Math.min(PAID_KEEP, nz(e.paid)), coins: nz(e.coins), notes: Math.min(LISTEN_DAY, nz(e.notes)), ...(t ? { taps: t } : {}), ...(run ? { run } : {}), ...(book ? { book } : {}), ...(e.won ? { won: 1 } : {}), ...(st.length ? { st } : {}) }];
    })
    .filter(([, e]) => e.paid || e.coins || e.notes || e.taps || e.run || e.book || e.won || e.st)
    .sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, KEEP_DAYS);
  const days = Object.fromEntries(kept);
  const dayNotes = kept.reduce((a, [, e]) => a + e.notes, 0);
  const log = (Array.isArray(src.log) ? src.log : []).map(logRow).filter(Boolean).sort((a, b) => a.at - b.at).slice(-LOG_MAX);
  const notes = Math.max(nz(src.notes), dayNotes);
  const taps = Math.max(nz(src.taps), kept.reduce((a, [, e]) => a + nz(e.taps), 0));
  const ball = ballOf(src.ball);
  const st0 = st0Of(src.st0);
  return { days, notes, mons: Math.min(nz(src.mons), Math.floor(notes / NOTES_PER_MON)), taps, tapMons: Math.min(nz(src.tapMons), Math.floor(taps / TAPS_PER_MON)), log, ...(hasBall(ball) ? { ball } : {}), ...(st0 ? { st0 } : {}) };
}

/**
 * 🎹 연주 중(메뉴를 접은 때) 건반 높이 (v420 · 순수) — H = 그림판 높이 · keysH0 = 접기 전 비율의 건반 높이 · up0 = 접기 전 위쪽(악보·막대) 높이 ·
 * 위쪽은 접기 전 높이 그대로, 남는 높이는 건반 · 접기 전 비율보다 작지 않게 · 그림판의 60%까지 · up0을 모르면 keysH0
 */
export function playKeysH(H, keysH0, up0) {
  return up0 > 0 ? Math.round(Math.min(H * 0.6, Math.max(keysH0, H - up0))) : keysH0;
}

/** 그날 🟪를 받은 줄 (v495) — ['t|곡|손|도움' 🎹 · 'l|곡|손|도움' 🎧] · 이상한 줄·겹친 줄은 뺀다 */
function stonesOf(list) {
  return [...new Set((Array.isArray(list) ? list : []).filter((x) => typeof x === 'string' && STONE_RE.test(x)))].slice(0, STONE_KEEP);
}
/** 🟪 지난 판 몫을 셌다는 표시 (v495 — 한 번만) — { n: 준 수, at } · 없으면 null */
function st0Of(s) {
  return isObj(s) && nz(s.at) ? { n: nz(s.n), at: nz(s.at) } : null;
}
/** 그날 🎹 연달아 (v420) — { s: 곡, n: 1~TAPS_PER_MON } · 이상하면 null */
function runOf(r) {
  const n = isObj(r) ? Math.floor(Number(r.n)) : 0;
  const at = isObj(r) ? nz(r.at) : 0; // 마지막으로 센 때 (Codex 223차 P2-1 — 병합은 나중 기록)
  return isObj(r) && SONG_RE.test(String(r.s || '')) && n >= 1 && n <= TAPS_PER_MON ? { s: String(r.s), n, ...(at ? { at } : {}) } : null;
}
/**
 * 두 기록의 그날 연달아 중 나중에 센 쪽 (병합) — 횟수가 큰 쪽을 고르면 옛 백업이 이미 끊긴 연달아(다른 곡을 치기 전 아홉 번)를 되살렸다 (Codex 223차 P2-1) ·
 * 센 때가 같거나 없으면 더 간 쪽 · 그래도 같으면 앞
 */
const laterRun = (a, b) => {
  if (!a) return b || null;
  if (!b) return a;
  const ta = nz(a.at);
  const tb = nz(b.at);
  if (ta !== tb) return tb > ta ? b : a;
  return b.n > a.n ? b : a;
};
/** 그날 📖 책 곡 칸 (v423) — { n: 1~TAPS_PER_MON, at?: 마지막으로 센 때 } · 이상하면 null */
function bookOf(r) {
  const n = isObj(r) ? Math.floor(Number(r.n)) : 0;
  const at = isObj(r) ? nz(r.at) : 0;
  return n >= 1 && n <= TAPS_PER_MON ? { n, ...(at ? { at } : {}) } : null;
}
/** 두 기록의 그날 책 곡 칸 중 더 찬 쪽 (병합) — 연달아와 달리 끊기지 않아 하루 안에서 줄지 않는다: 옛 백업으로 그날 칸을 되돌려 몫을 다시 열지 못하게 큰 쪽 · 같으면 앞 */
const moreBook = (a, b) => (!a ? b || null : !b ? a : b.n > a.n ? b : a);

/** 깊은 복사 (xp·db fromStored) */
export function copyPiano(raw) {
  const p = pianoOf(raw);
  return { days: Object.fromEntries(Object.entries(p.days).map(([k, e]) => [k, { ...e }])), notes: p.notes, mons: p.mons, taps: p.taps, tapMons: p.tapMons, log: p.log.map((r) => ({ ...r })), ...(p.ball ? { ball: { ...p.ball } } : {}), ...(p.st0 ? { st0: p.st0 } : {}) }; // run·book·st·ball·st0은 pianoOf가 새로 만든다(runOf·bookOf·ballOf·st0Of)
}

/**
 * 백업 병합 (순수) — 날마다 칸은 큰 쪽(옛 백업으로 그날 한도를 다시 열지 못하게) · 모든 음표 칸·받은 음악 포켓몬 수는 큰 쪽(줄지 않는다 —
 * 옛 백업으로 받은 수가 줄면 같은 묶음 몫이 한 번 더 왔다) · 🎹 건반 칸·그것으로 받은 수(v413)도 같은 꼴 ·
 * 🎯 잡기 기회 장부(v429)는 카운터마다 큰 쪽(쓴 기회를 옛 백업이 되살리지 못하게 · 돌려준 수는 뺀 수를 넘지 않는다) ·
 * 연습 기록은 합집합(같은 때·같은 방법·같은 곡은 한 줄) · 둘 다 없으면 null
 */
export function mergePiano(a, b) {
  if (!isObj(a) && !isObj(b)) return null;
  const x = pianoOf(a);
  const y = pianoOf(b);
  const days = { ...x.days };
  for (const [k, e] of Object.entries(y.days)) {
    const o = days[k];
    const t = o ? Math.max(nz(o.taps), nz(e.taps)) : 0;
    const run = o ? laterRun(o.run, e.run) : null; // 🎹 연달아는 나중에 센 쪽 · 받은 날은 OR (v420 · Codex 223차 P2-1)
    const book = o ? moreBook(o.book, e.book) : null; // 📖 책 곡 칸은 더 찬 쪽 (v423)
    const st = o ? stonesOf([...(o.st || []), ...(e.st || [])]) : []; // 🟪 받은 줄은 합집합 (v495 — 옛 백업으로 그날 몫을 다시 열지 못하게)
    days[k] = o ? { paid: Math.max(o.paid, e.paid), coins: Math.max(o.coins, e.coins), notes: Math.max(o.notes, e.notes), ...(t ? { taps: t } : {}), ...(run ? { run } : {}), ...(book ? { book } : {}), ...(o.won || e.won ? { won: 1 } : {}), ...(st.length ? { st } : {}) } : { ...e };
  }
  const seen = new Map();
  for (const r of [...x.log, ...y.log]) seen.set(`${r.at}:${r.m}:${r.s}`, r);
  const bx = ballOf(x.ball);
  const by = ballOf(y.ball);
  const ball = { earned: Math.max(bx.earned, by.earned), used: Math.max(bx.used, by.used), refunded: Math.max(bx.refunded, by.refunded) };
  const st0 = !x.st0 || (y.st0 && y.st0.n > x.st0.n) ? y.st0 : x.st0; // 🟪 지난 몫은 한쪽이라도 셌으면 센 것 (v495)
  return pianoOf({ days, notes: Math.max(x.notes, y.notes), mons: Math.max(x.mons, y.mons), taps: Math.max(x.taps, y.taps), tapMons: Math.max(x.tapMons, y.tapMons), log: [...seen.values()], ball, st0 });
}

/**
 * 음표 칸 — 지금 찬 칸(0~5) · 지금까지 찬 묶음 수 (순수)
 * mons(몫을 받은 묶음 수 · v404 · v429부터 잡기 기회)를 주면: 아직 안 받은 몫이 있을 때만 가득(5) · 받은 뒤엔 다시 0부터 차오른다
 * mons를 안 주면 v402처럼 다섯이 막 찼으면 5 · per = 한 묶음 칸 수(🎹 건반 칸은 TAPS_PER_MON · v413)
 */
export function slotsOf(notes, mons, per = NOTES_PER_MON) {
  const n = nz(notes);
  const sets = Math.floor(n / per);
  if (mons != null) return { filled: sets > nz(mons) ? per : n % per, sets };
  return { filled: n && n % per === 0 ? per : n % per, sets };
}

/**
 * 🎹 음악 포켓몬 하나 고르기 (순수 · v404) — 아직 안 만난 것(caught 0) 가운데 MON_WEIGHT대로 · 다 만났으면 모두 가운데 · 후보가 없으면 0
 * @param {Array<{id:number, r:number}>} pool 음악 포켓몬과 등급(1 흔함 ~ 4 전설 — 부르는 쪽이 프로필의 등급으로 만든다)
 * @param {object} caught profile.caught · @param {() => number} rng 0 이상 1 미만
 */
export function pickMusicMon(pool, caught, rng = Math.random) {
  const list = (Array.isArray(pool) ? pool : []).filter((m) => isObj(m) && Number.isInteger(m.id) && m.id > 0 && MON_WEIGHT[m.r]);
  const got = isObj(caught) ? caught : {};
  const fresh = list.filter((m) => !(Number(got[m.id]) > 0));
  const from = fresh.length ? fresh : list;
  const total = from.reduce((a, m) => a + MON_WEIGHT[m.r], 0);
  if (!total) return 0;
  let x = Math.min(Math.max(Number(rng()) || 0, 0), 1 - EPS) * total;
  for (const m of from) {
    x -= MON_WEIGHT[m.r];
    if (x < 0) return m.id;
  }
  return from[from.length - 1].id;
}

/**
 * 🎯 잡기 후보 n마리 고르기 (순수 · v429) — pickMusicMon을 되풀이해 겹치지 않게: 아직 안 만난 아이 먼저(MON_WEIGHT 무게) ·
 * 안 만난 아이가 n보다 적으면 만난 아이로 채운다(그것도 무게대로) · 후보가 모자라면 있는 만큼
 * @param {Array<{id:number, r:number}>} pool 그림이 있는 음악 포켓몬과 등급 · @param {object} caught 포켓몬 번호 → 잡은 수
 * @returns {number[]} 고른 번호(고른 차례)
 */
export function pickMusicCands(pool, caught, n = CANDS, rng = Math.random) {
  let left = (Array.isArray(pool) ? pool : []).filter((m) => isObj(m) && Number.isInteger(m.id) && m.id > 0 && MON_WEIGHT[m.r]);
  const out = [];
  while (out.length < n && left.length) {
    const id = pickMusicMon(left, caught, rng);
    if (!id) break;
    out.push(id);
    left = left.filter((m) => m.id !== id);
  }
  return out;
}

/**
 * 🎯 몫이 찬 묶음을 잡기 기회로 (순수 · 트랜잭션 안 · v429) — ♪ 다섯 칸 묶음 수가 몫을 받은 수(tr.mons)보다 크면 그만큼 ·
 * 🎹 책 곡 열 번 묶음(tapMons · v413)도 같은 꼴 · 묶음마다 받은 수 +1과 장부 earned +1을 **같은 트랜잭션에서** 함께 —
 * 받은 수(병합 max)가 묶음을 소비했다고 남아 옛 백업으로 같은 묶음 기회를 두 번 받지 못한다 ·
 * 연습 기록엔 'b' 줄(s 'n' ♪ · 't' 책 곡 · c 그때 생긴 수) → 이번에 생긴 기회 수
 * (v404~v428은 여기서 음악 포켓몬을 그냥 줬다 — giveMons · 'p' 줄 · 그 기록·도감은 그대로 둔다)
 */
function giveChances(tr, now) {
  let made = 0;
  const ball = ballOf(tr.ball);
  for (const [k, n, per, s] of [['mons', 'notes', NOTES_PER_MON, 'n'], ['tapMons', 'taps', TAPS_PER_MON, 't']]) {
    const due = Math.floor(tr[n] / per) - tr[k];
    if (due <= 0) continue;
    tr[k] += due;
    ball.earned += due;
    made += due;
    pushLog(tr, { at: now, m: 'b', s, c: due });
  }
  if (made) tr.ball = ball;
  return made;
}

/** 🎯 잡기 기회 하나 빼기 (순수 · 잡기 화면을 띄우기 전 · 한 트랜잭션) — why 'none' 남은 기회 없음 */
export function musicTakeRule(p) {
  const tr = pianoOf(p.piano);
  const t = ballOf(tr.ball);
  if (t.earned - t.used + t.refunded <= 0) return { ok: false, why: 'none' };
  t.used += 1;
  tr.ball = t;
  p.piano = tr;
  return { ok: true, left: ballLeft(t) };
}
/** 🎯 뺐는데 한 번도 안 던졌다 → 돌려준다 (순수 · 뺀 수보다 많이 돌려주지 않는다 · used를 줄이지 않고 refunded +1) — why 'none' */
export function musicGiveBackRule(p) {
  const tr = pianoOf(p.piano);
  const t = ballOf(tr.ball);
  if (t.refunded >= t.used) return { ok: false, why: 'none' };
  t.refunded += 1;
  tr.ball = t;
  p.piano = tr;
  return { ok: true, left: ballLeft(t) };
}
/** 🎯 던져서 판정이 났다 — 📤 「최근 연습」에 어느 음악 포켓몬을 잡았나·놓쳤나 한 줄 (순수 · 기록만 — 기회·도감은 안 건드린다 · v428까지는 'p' 줄에 온 포켓몬 이름이 있었다) */
export function musicJudgedRule(p, id, caught, now) {
  if (!/^\d{1,4}$/.test(String(id))) return { ok: false, why: 'id' };
  const tr = pianoOf(p.piano);
  pushLog(tr, { at: now, m: 'j', s: String(id), x: caught ? 1 : 0 });
  p.piano = tr;
  return { ok: true };
}
/** 🎯 남은 음악 잡기 기회 (순수) — raw = profile.piano */
export function musicThrowsLeft(raw) {
  return ballLeft(isObj(raw) ? raw.ball : null);
}

/** 오늘 칸 (순수) */
export function todayOf(p, now = Date.now()) {
  const tr = pianoOf(p && p.piano);
  return tr.days[dayKeyOf(now)] || { paid: 0, coins: 0, notes: 0 };
}

/** 요청 확인 — 곡·줄·손·단계·빠르기 */
function reqOk(r) {
  return isObj(r) && /^[a-z0-9_-]{1,40}$/i.test(String(r.song || '')) && Number.isInteger(r.line) && r.line >= -1 && r.line < MAX_BARS
    && ['R', 'L', 'B'].includes(r.hand) && LEVELS.includes(r.lv) && Number(r.sp) >= SPEED.min - EPS && Number(r.sp) <= SPEED.max + EPS;
}
function pushLog(tr, row) {
  tr.log = [...tr.log, logRow(row)].filter(Boolean).slice(-LOG_MAX);
}
/** 시계가 뒤로 갔나 — 남은 날이 모두 오늘보다 늦으면 (오늘 칸을 새로 만들어 한도를 다시 여는 길을 막는다) */
function clockBack(tr, today) {
  const ks = Object.keys(tr.days);
  return !own(tr.days, today) && ks.length > 0 && ks.every((k) => k > today);
}

/** 🟪 가방에 음악스톤 n개 (트랜잭션 안) */
function addStones(p, n) {
  p.items = isObj(p.items) ? p.items : {};
  p.items[MUSIC_STONE] = nz(p.items[MUSIC_STONE]) + n;
}
/** 🟪 이 줄로 오늘 받을 수 있나 (순수 · v495) — got = 그날 받은 줄 → '' 받음 · 'same' 같은 곡·손·도움으로 이미 · 'cap' 오늘 몫을 다 받음 */
function stoneWhy(got, key) {
  const list = stonesOf(got);
  return list.includes(key) ? 'same' : list.length >= STONE_DAY ? 'cap' : '';
}
/**
 * 🟪 음악스톤이 생기기 전 판 몫 (v495 — 한 번만 · 트랜잭션 안) — 남은 연습 기록에서 같은 규칙(📖 책 곡 전체 · 🎉 · 하루 STONE_DAY개 · 같은 줄은 하루 한 번)으로 세어 준다
 * (🎧 줄은 그때 책 곡인지·어른 확인을 받았는지 기록에 없어 안 센다) · 준 몫은 그날 줄에도 적어 그날 또 받지 않게(시계를 지난 날로 돌려도 — Codex 384차) → 준 수 · 이미 셌으면 0
 * 새 판을 세기 전에 먼저 부른다(tapRule·listenRule·stoneDueRule) — 새 판이 지난 몫에 또 세이지 않게
 */
function settleOld(p, tr, now) {
  if (tr.st0) return 0;
  const by = {};
  let n = 0;
  for (const r of tr.log) {
    if (r.m !== 't' || r.n >= 0 || r.k !== 1 || r.z || r.g == null || beatGrade(r.g, r.ok, r.bad) !== 'great') continue;
    const d = dayKeyOf(r.at);
    const key = `t|${r.s}|${r.h}|${r.lv}`;
    by[d] = by[d] || [];
    if (stoneWhy(by[d], key)) continue;
    by[d].push(key);
    n += 1;
  }
  for (const [d, st] of Object.entries(by)) tr.days[d] = { paid: 0, coins: 0, notes: 0, ...(tr.days[d] || {}), st };
  if (n) addStones(p, n);
  tr.st0 = { n, at: nz(now) };
  return n;
}
/** 🟪 지난 판 몫 (순수 · v495) — 음악 화면에 들어올 때 → { ok, n } · 남은 기록이 없거나 이미 셌으면 프로필을 안 건드린다 */
export function stoneDueRule(p, now) {
  const tr = pianoOf(p.piano);
  if (tr.st0 || !tr.log.length) return { ok: true, n: 0 };
  const n = settleOld(p, tr, now);
  p.piano = tr;
  return { ok: true, n };
}

/**
 * 🎹 태블릿으로 치기 한 판 끝 (순수 — xp.houseDo 안에서 저장된 프로필로) → { ok, coins, good, slot, taps, tapMons, chances, left, why? }
 * req = { song, line(-1 곡 전체), hand, lv, sp, ok(맞게 누른 수), bad(틀리게 누른 수), g?(박자 점수 0~100 · v413), st?(가장 긴 화면 멈칫 ms · v413), mu?(가장 긴 소리 멎음 ms · v414),
 *   book?(true면 📖 진우 책 곡 — 비공개 저장소에서 받은 곡 · v423) }
 * 잘 쳤고(goodPass) 오늘 TAP_DAY번 안이면 💰(coins·coinsEarned 함께) · 아니면 기록만(why 'try' | 'cap')
 * (v413) 🎹 건반 칸 — slot: 'ok'(셈) · 'try'(잘 치지 못함) · 'line'(한 줄 연습 — 「곡 전체」만 센다) · 'free'(🎼 연습곡 — 💰만 · v423) ·
 *   'cap'(오늘 몫을 이미 받음 — v428까지 음악 포켓몬 · v429부터 잡기 기회) · 💰 한도와 따로 ·
 *   (v423) 그날 책 곡 칸 — book { n }: 책 곡이면 곡 상관없이 n+1 · n이 TAPS_PER_MON이 되면 won ·
 *   모든 칸(tr.taps)·날 칸(taps)은 열 묶음째로 늘어 몫이 같은 트랜잭션에서 온다 ·
 *   v420~v422의 연달아(run)는 더 쓰지 않는다(남은 기록은 📤에만 · 그날 받았으면 won으로 하루 한 번)
 *   (v429) 몫 = 🎯 잡기 기회 하나(giveChances — chances 이번에 생긴 수 · left 남은 기회) · 음악 포켓몬은 잡기 화면에서 잡아야 온다
 * (v495) 🟪 음악스톤 — 📖 책 곡 「곡 전체」를 🎉로 끝냈으면 stone 1 · 못 받은 까닭은 stoneWhy 'same'(오늘 같은 곡·손·도움으로 받음) | 'cap'(오늘 몫을 다 받음)
 */
export function tapRule(p, req, now) {
  if (!reqOk(req) || !Number.isFinite(Number(req.ok)) || !Number.isFinite(Number(req.bad))) return { ok: false, why: 'bad' };
  const tr = pianoOf(p.piano);
  const today = dayKeyOf(now);
  if (clockBack(tr, today)) return { ok: false, why: 'clock' };
  settleOld(p, tr, now); // 🟪 지난 몫부터 (v495)
  const good = goodPass(req.ok, req.bad);
  const day = tr.days[today] || { paid: 0, coins: 0, notes: 0 };
  const next = { ...day };
  let coins = 0;
  let why = good ? '' : 'try';
  if (good && day.paid >= TAP_DAY) why = 'cap';
  if (good && !why) {
    coins = req.line < 0 ? COIN.all : COIN.line;
    next.paid = day.paid + 1;
    next.coins = day.coins + coins;
    p.coins = nz(p.coins) + coins;
    p.coinsEarned = nz(p.coinsEarned) + coins; // 낚시(fishing.catchRule)와 같이 — 번 💰는 함께 오른다
  }
  const book = req.book === true;
  const slot = !good ? 'try' : req.line >= 0 ? 'line' : !book ? 'free' : day.won ? 'cap' : 'ok';
  if (slot === 'ok') {
    const n = Math.min(TAPS_PER_MON, (day.book ? day.book.n : 0) + 1);
    next.book = { n, at: nz(now) };
    if (n >= TAPS_PER_MON) {
      // 열 번 — 열 칸 묶음 하나(옛 판 칸이 남아 있어도 묶음 하나만 더해 한 마리 · 날 칸 합이 모든 칸을 넘지 않게 날 칸도 열째로)
      next.won = 1;
      next.taps = nz(day.taps) + TAPS_PER_MON;
      tr.taps += TAPS_PER_MON;
    }
  }
  const g = Number(req.g);
  // 🟪 (v495) 박자 점수를 모르는 판(g 없음)은 안 준다
  let stWhy = '';
  let stone = 0;
  if (book && req.line < 0 && Number.isInteger(g) && beatGrade(g, req.ok, req.bad) === 'great') {
    const key = `t|${req.song}|${req.hand}|${req.lv}`;
    stWhy = stoneWhy(day.st, key);
    if (!stWhy) { stone = 1; next.st = [...(day.st || []), key]; addStones(p, 1); }
  }
  if (coins || slot === 'ok' || stone) tr.days[today] = next;
  pushLog(tr, { at: now, m: 't', s: req.song, n: req.line, h: req.hand, lv: req.lv, sp: req.sp, ok: req.ok, bad: req.bad, c: coins, x: slot === 'ok' ? 1 : 0,
    ...(Number.isInteger(g) ? { g } : {}), st: req.st, mu: req.mu, ...(book ? { k: 1 } : {}), ...(stone ? { z: 1 } : {}) });
  const chances = giveChances(tr, now);
  p.piano = tr;
  return { ok: true, coins, good, slot, book: bookOf(next.book || day.book), won: !!(next.won || day.won), taps: tr.taps, tapMons: tr.tapMons, chances, left: ballLeft(tr.ball), ...(why ? { why } : {}), ...(stone ? { stone } : {}), ...(stWhy ? { stoneWhy: stWhy } : {}) };
}

/**
 * 🎧 「다 쳤어요 ✋」 (순수) → { ok, counted, notes(모든 칸), mons(몫을 받은 묶음 수), chances(이번에 생긴 잡기 기회), left(남은 기회), why? }
 * (v495) 🟪 📖 책 곡(req.book) 「곡 전체」면 음악스톤도(stone · 태블릿 치기와 하루 몫을 함께 쓴다) — 어른 확인은 화면(pianoview.sendListen)이 먼저 받는다
 * 오늘 LISTEN_DAY칸 안이면 음표 한 칸 · 아니면 기록만(why 'cap') · 다섯 칸 묶음이 차면 v404~v428은 음악 포켓몬이 왔고 v429부터 🎯 잡기 기회 하나
 */
export function listenRule(p, req, now) {
  if (!reqOk(req)) return { ok: false, why: 'bad' };
  const tr = pianoOf(p.piano);
  const today = dayKeyOf(now);
  if (clockBack(tr, today)) return { ok: false, why: 'clock' };
  settleOld(p, tr, now); // 🟪 지난 몫부터 (v495)
  const day = tr.days[today] || { paid: 0, coins: 0, notes: 0 };
  const counted = day.notes < LISTEN_DAY;
  const key = `l|${req.song}|${req.hand}|${req.lv}`;
  const stone = req.book === true && req.line < 0 && !stoneWhy(day.st, key) ? 1 : 0;
  if (stone) addStones(p, 1);
  if (counted || stone) tr.days[today] = { ...day, notes: day.notes + (counted ? 1 : 0), ...(stone ? { st: [...(day.st || []), key] } : {}) };
  if (counted) tr.notes += 1;
  pushLog(tr, { at: now, m: 'l', s: req.song, n: req.line, h: req.hand, lv: req.lv, sp: req.sp, ok: 0, bad: 0, c: 0, x: counted ? 1 : 0, ...(stone ? { z: 1 } : {}) });
  const chances = giveChances(tr, now);
  p.piano = tr;
  return { ok: true, counted, notes: tr.notes, mons: tr.mons, chances, left: ballLeft(tr.ball), ...(counted ? {} : { why: 'cap' }), ...(stone ? { stone } : {}) };
}

/**
 * 🎹 밀린 몫 (순수 · v404) — 음악 화면에 들어올 때: v402·v403 때 찬 다섯 칸 몫(옛 MONS_AT_ONCE를 넘친 것) · 업데이트 전 판의 몫 · 저장이 실패해 못 받은 몫
 * → { ok, chances(이번에 생긴 잡기 기회), left, mons, notes } · v429부터 몫은 🎯 잡기 기회로 바뀐다(음악 포켓몬이 그냥 오지 않는다)
 * 칸을 세지 않고 몫만 준다 · 날짜와 상관없다(시계가 뒤로 가도 이미 찬 칸의 몫은 그대로) · 몫이 없으면 프로필을 안 건드린다(들어올 때마다 쓰지 않게)
 */
export function monsDueRule(p, now) {
  const tr = pianoOf(p.piano);
  const chances = giveChances(tr, now);
  if (chances) p.piano = tr;
  return { ok: true, chances, left: ballLeft(tr.ball), mons: tr.mons, notes: tr.notes };
}

// ───────────────────── 📤 ─────────────────────

/** 📤 usage 하루 한 줄 (순수) — 하루 칸(PIANO_DAILY)으로 · 한 것이 없으면 '' */
export function pianoDayLine(d) {
  const g = (k) => nz(d && d[k]);
  if (!g('pnTapN') && !g('pnListenN') && !g('pnMons') && !g('pnIntro') && !g('pnFreeN') && !g('pnFreeKeys') && !g('pnStallN')
    && !g('pnMuteN') && !g('pnSlowN') && !g('pnCancelN') && !g('pnListenAsk') && !g('pnPinBad')
    && !g('pnBall') && !g('pnCaught') && !g('pnFled') && !g('pnStone')) return ''; // 밀린 포켓몬만 받은 날도 (Codex 209차 P3) · 안내만 본 날도 (v405) · 자유롭게 치기만 한 날도 (v408) · 멈칫만 있던 날도 (v413) · 소리 멎음·느린 장면·누름 끊김만 있던 날도 (v414) · 누르기만 하고 확인을 못 받은 날도 (v417) · 들어오기만 해서 기회만 생긴 날도 · 밀린 기회로 잡기만 한 날도 (v429)
  const parts = [];
  if (g('pnTapN')) {
    // (v413) 🎹 건반 칸 · 박자 판정 — 셈이 있을 때만 붙인다(옛 날 줄 꼴 그대로)
    const slot = g('pnTapSlots') ? ` · 🎹 건반 칸 ${g('pnTapSlots')}` : '';
    const beat = g('pnFan') || g('pnClap') || g('pnBoo') ? ` · 박자 🎉${g('pnFan')} 👏${g('pnClap')} 🎺${g('pnBoo')}` : '';
    parts.push(`🎹 태블릿 치기 끝까지 ${g('pnTapN')}판(잘 친 판 ${g('pnTapOk')} · 💰${g('pnCoins')}${slot}${beat})`);
  }
  // v417 — 누른 번이 있는 날은 「누름 · 어른 확인 · 비밀번호 틀림」 (옛 날은 옛 줄 그대로)
  if (g('pnListenAsk') || g('pnPinBad')) parts.push(`🎧 듣고 따라 치기 「다 쳤어요」 누름 ${g('pnListenAsk')}번 · 어른 확인 ${g('pnListenN')}번(음표 칸 ${g('pnNotes')}) · 비밀번호 틀림 ${g('pnPinBad')}번`);
  else if (g('pnListenN')) parts.push(`🎧 듣고 따라 치기 「다 쳤어요」 ${g('pnListenN')}번(음표 칸 ${g('pnNotes')})`);
  if (g('pnMons')) parts.push(`🐾 음악 포켓몬 ${g('pnMons')}마리 옴`); // v428까지(옛 규칙 — 그냥 옴)
  // v429 — 🎯 잡기 기회 생김 · 그날 던져 잡음 · 놓침 (그날 생긴 기회와 그날 던진 것은 다를 수 있다 — 밀린 기회)
  if (g('pnBall') || g('pnCaught') || g('pnFled')) parts.push(`🎯 음악 포켓몬 잡기 기회 ${g('pnBall')}번 생김 · 던져서 잡음 ${g('pnCaught')} · 놓침 ${g('pnFled')}`);
  if (g('pnStone')) parts.push(`🟪 음악스톤 ${g('pnStone')}`); // v495
  if (g('pnIntro')) parts.push(`🐾 음악 포켓몬 안내 창 ${g('pnIntro')}번 봄`);
  if (g('pnFreeN') || g('pnFreeKeys')) {
    const sec = g('pnFreeSec');
    parts.push(`🎹 자유롭게 치기 ${g('pnFreeN')}번 열고 ${sec < 60 ? '1분 안' : `${Math.round(sec / 60)}분`} · 건반 ${g('pnFreeKeys')}번`);
  }
  if (g('pnStallN')) parts.push(`⚠️ 연주 중 화면 멈칫 ${g('pnStallN')}번(${STALL.long / 1000}초 넘게 ${g('pnStallLong')}번)`); // v413
  // v414 — 멈춤이 소리 쪽인지 · 화면이 기어간 것인지 · 손가락을 가로챈 것인지
  if (g('pnMuteN')) parts.push(`🔇 연주 중 소리 멎음 ${g('pnMuteN')}번(${MUTE.long / 1000}초 넘게 ${g('pnMuteLong')}번 · 소리 장치 꺼짐 ${g('pnMuteOff')}번)`);
  if (g('pnSlowN')) parts.push(`🐢 연주 중 느린 장면 ${g('pnSlowN')}번(모두 ${(g('pnSlowMs') / 1000).toFixed(1)}초)`);
  if (g('pnCancelN')) parts.push(`✋ 건반 누름 끊김 ${g('pnCancelN')}번`);
  return parts.join(' · ');
}

/**
 * 📤 usage/music.md (순수) — 모든 음표 칸 · 최근 연습 기록 (새것부터)
 * @param {object} raw profile.piano · @param {string} today · @param {(id:string)=>string} nameOf 곡 id → 이름
 * @param {{at:number, ok:boolean, name?:string, note?:string, why?:string}|null} [midi] ⚙ 집 피아노 연결 확인 결과(이 기기)
 * @param {(id:number)=>string} [monName] 포켓몬 번호 → 이름 (🎹 음악 포켓몬이 온 줄 · v404~v428 옛 규칙 · 🎯 잡음·놓침 줄 · v429)
 */
export function pianoMd(raw, today, nameOf = (s) => s, midi = null, monName = (id) => `#${id}`) {
  const tr = pianoOf(raw);
  if (!tr.log.length && !tr.notes && !tr.taps && !midi) return '';
  const midiLine = midi ? `🎹 집 피아노 연결 확인 (${dayKeyOf(midi.at)}): ${midi.ok ? `잡힘 — ${String(midi.name || '이름 없음').slice(0, 60)}${midi.note ? ` · 마지막에 누른 건반 ${String(midi.note).slice(0, 12)}` : ' · 건반 신호는 아직 못 받음'}` : `안 됨 — ${String(midi.why || '').slice(0, 80)}`}` : '';
  const sl = slotsOf(tr.notes);
  const tk = slotsOf(tr.taps, null, TAPS_PER_MON);
  // 🎹 연달아 (v420) — 늦은 날부터 일주일 · 「곡」 n/10 · 받은 날 🐾
  // 오늘부터 7일 안(쉰 날이 있어도 더 옛날은 안 씀 · Codex 223차 P3)
  const week = DAY_RE.test(String(today)) ? (() => { const d = new Date(`${today}T12:00:00`); d.setDate(d.getDate() - 6); return dayKeyOf(d.getTime()); })() : '';
  const inWeek = (k) => !week || (k >= week && k <= today);
  const runs = Object.entries(tr.days).filter(([k, e]) => e.run && inWeek(k)).map(([k, e]) => `${k.slice(5)} 「${nameOf(e.run.s)}」 ${e.run.n}/${TAPS_PER_MON}${e.won ? ' 🐾' : ''}`);
  // 📖 책 곡 칸 (v423) — 같은 일주일 · n/10 · 받은 날 ✅(v428까지 🐾 포켓몬이 옴 · v429부터 🎯 잡기 기회 — 날 칸엔 둘을 가르는 칸이 없어 같은 표시) · 그날 칸을 채운 곡(최근 기록 LOG_MAX 줄에 남은 것만 — 칸 수·✅는 날 칸이라 정확 · Codex 226차 P3-1)
  const books = Object.entries(tr.days).filter(([k, e]) => e.book && inWeek(k)).map(([k, e]) => {
    const ss = [...new Set(tr.log.filter((r) => r.m === 't' && r.x && r.k && dayKeyOf(r.at) === k).map((r) => nameOf(r.s)))];
    return `${k.slice(5)} ${e.book.n}/${TAPS_PER_MON}${e.won ? ' ✅' : ''}${ss.length ? ` (${ss.join('·')})` : ''}`;
  });
  const HAND = { R: '오른손', L: '왼손', B: '양손' };
  const hm = (t) => { const d = new Date(t); return `${dayKeyOf(t).slice(5)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const lines = [`🎹 음악 연습 기록 (${today}) — v402부터`, '', '## 읽는 법',
    `- 🎹 태블릿 치기 = 화면 건반으로 끝까지 친 판 · 맞게/틀리게 누른 수(맞는 건반을 기다리는 동안 다른 건반) · 맞게 누른 비율 70% 넘고 하루 ${TAP_DAY}번 안이면(곡 상관없이 · v406까지 3번) 💰(한 줄 5 · 곡 전체 15)`,
    '- 🎧 듣고 따라 치기 = 앱이 끝까지 연주한 뒤 진우가 「✋ 피아노로 다 쳤어요」(v404까지 「다 쳤어요 ✋」)를 누른 것 — 진짜로 쳤는지는 앱이 모른다(피아노 연결 전)(누른 때와 ⏳ 음악 시간으로 보기) · v417부터는 누른 뒤 아빠·엄마가 부모 비밀번호로 확인한 것만 이 줄에 남는다 · 하루 세 칸까지 음표 칸 · 다섯 칸마다 몫 하나 — v404~v428은 🐾 음악 포켓몬이 그냥 왔고 v429부터 🎯 잡기 기회',
    `- 🎹 건반 칸(v413) = 🎹 태블릿 치기로 「곡 전체」를 잘(맞게 70% 넘게) 끝까지 친 판 — 줄 끝 「🎹 칸」 · v423부터 **📖 진우 책 곡(아빠가 넣은 곡)을 하루에 ${TAPS_PER_MON}번** 치면 몫 하나 — v428까지 🐾 음악 포켓몬이 그냥 왔고 v429부터 🎯 잡기 기회(곡을 섞어도·같은 곡을 다시 쳐도 이어 셈 · 🎼 연습곡(앱에 든 공개 곡)은 💰만 · 못 친 판·한 줄 연습은 안 셈 · 자정이면 처음부터 · 하루 한 번 · 💰 한도와 따로 — 「🎹 책 곡 칸」 줄) · v420~v422는 한 곡을 하루에 ${TAPS_PER_MON}번 연달아(「🎹 연달아」 줄) · v419까지는 곡 섞기·날 넘김도 이어 열 칸마다`,
    '- 🎯 잡기 기회(v429) = 몫마다 하나 — 몫이 찬 그 자리에서 바로 잡기 화면(다른 과목과 같이 가방의 볼을 골라 한 번 던지기 · 못 잡으면 그 기회는 끝 — 놓쳐도 같은 몫을 다시 주지 않는다: 📖 책 곡은 하루 한 번이라 다음은 내일 다시 열 번 · 🎧 ♪는 다섯 칸을 새로 채워야 해서(하루 세 칸) 빨라야 내일 · 같은 날 다른 몫이 차거나 남은 기회가 있으면 그날 또 잡기(남은 기회는 단추로)) · 안 던지고 닫았거나 밀린 기회는 곡 목록·무대의 「🎯 음악 포켓몬 잡기」 단추로 다시 · 후보 넷은 이 기기에 그림이 있는 음악 포켓몬 가운데 아직 안 만난 아이 먼저(흔함 4·보통 3·희귀 2·전설 1 무게) — 안 만난 아이 그림이 넷이 안 되면 잡기를 열 때 몇 마리 받아 오고, 8초 안에 못 받은 만큼은 만난 아이로 채운다(인터넷이 느리거나 끊긴 때) · 기록 줄엔 던진 아이만 남고 후보 넷은 안 남는다 ·「🎯 음악 잡기 기회」 줄 = 받음 · 씀(잡기 화면을 띄우며 뺀 수 − 돌려준 수 = 던진 수 + 지금 열린 잡기 창 + 앱이 꺼졌거나 저장이 안 돼 아직 못 돌려준 것 — 음악에 다시 들어오면 돌려줌) · 남음 · 돌려줌 = 안 던지고 닫았거나 창을 못 띄운 것 · 던진 결과는 기록 줄 「🎯 잡음·놓침 — 포켓몬」과 하루 줄 · 「🎹 책 곡 칸」 줄 끝 ✅ = 그날 몫을 받은 날(v428까지 🐾 음악 포켓몬이 옴 · v429부터 🎯 잡기 기회) · 기록 줄 「🐾 음악 포켓몬이 옴」은 v404~v428 옛 규칙(잡기 없이 그냥 옴)',
    `- 박자(v413) = 판 끝 판정 점수 — 음표마다 제때 눌렀나(막대가 닿기 전 ${BEAT.early}박 안 · 닿은 뒤 기다리게 한 게 ${BEAT.late}박 안이면 한 점 · ${BEAT.lateHalf}박 안이면 반 점) 평균 × 맞게 누른 비율 → 🎉 빵빠레 ${BEAT.great}점 이상 · 👏 짝짝 ${BEAT.good}점 이상 · 🎺 뿌우~ 그 아래(맞게 70% 아래도) — 아이 화면엔 점수 없이 소리·그림만 · 보상과 상관없음`,
    `- 🟪 = 음악스톤을 받은 판(v495) — 📖 책 곡 「곡 전체」를 🎉로 끝냈거나 🎧 진짜 피아노로 치고 어른 확인을 받은 판 · 하루 ${STONE_DAY}개 · 같은 곡·같은 손·같은 도움으로는 하루 한 번 · 음악 포켓몬 레벨업에 씀(v494까지는 🔶 영어스톤)`,
    `- 멈칫(v413) = 그 판 동안 화면이 ${STALL.ms / 1000}초 넘게 멈춘 가장 긴 시간(태블릿이 버거워 멈춘 것 — 아이가 ⏸로 멈춘 것은 안 셈)`,
    `- 소리 멎음(v414) = 그 판 동안 화면은 도는데 소리 엔진 시계가 ${MUTE.ms / 1000}초 넘게 안 간 가장 긴 시간(앱이 소리를 끈 것이 아님 — 태블릿·브라우저 쪽)`,
    '- 줄 = 책의 한 줄(그 곡 원고의 lines) · 도움 1 막대·계이름·건반 빛 → 2 막대 없이 → 3 계이름도 없이 → 4 악보만 · 빠르기 = 원래 빠르기의 %',
    '', ...(midiLine ? [midiLine] : []), `음표 칸 모두 ${tr.notes} (다섯 칸 묶음 ${sl.sets} · 몫을 받은 묶음 ${tr.mons}${sl.sets > tr.mons ? ` · 아직 안 받은 몫 ${sl.sets - tr.mons} — 음악 화면에 들어오면 🎯 잡기 기회로` : ''})`,
    ...(tr.taps || tr.tapMons ? [`🎹 건반 칸 모두 ${tr.taps} (열 칸 묶음 ${tk.sets} · 몫을 받은 묶음 ${tr.tapMons}${tk.sets > tr.tapMons ? ` · 아직 안 받은 몫 ${tk.sets - tr.tapMons} — 음악 화면에 들어오면 🎯 잡기 기회로` : ''})`] : []),
    // v429 — 🎯 잡기 기회 장부 (생긴 적이 있을 때만)
    ...(tr.ball ? [`🎯 음악 잡기 기회(v429) 받음 ${tr.ball.earned} · 씀 ${tr.ball.used - tr.ball.refunded}(뺌 ${tr.ball.used} · 돌려줌 ${tr.ball.refunded}) · 남음 ${ballLeft(tr.ball)}`] : []),
    ...(tr.st0 && tr.st0.n ? [`🟪 음악스톤이 생기기 전 🎉 판 몫 ${tr.st0.n}개를 ${dayKeyOf(tr.st0.at)}에 받음`] : []),
    ...(books.length ? [`🎹 책 곡 칸(v423 — 날마다 찬 칸 · 채운 곡 — 최근 기록에 남은 것) ${books.join(' · ')}`] : []),
    ...(runs.length ? [`🎹 연달아(v420 — 날마다 마지막 곡) ${runs.join(' · ')}`] : []),
    '', '## 최근 연습 (새것부터)'];
  for (const r of [...tr.log].reverse()) {
    if (r.m === 'p') { lines.push(`- ${hm(r.at)} 🐾 음악 포켓몬이 옴(옛 규칙 — 잡기 없이) — ${monName(Number(r.s))}`); continue; }
    if (r.m === 'b') { lines.push(`- ${hm(r.at)} 🎯 잡기 기회 생김 — ${r.s === 'n' ? '🎧 ♪ 다섯 칸' : '📖 책 곡 열 번'}${r.c > 1 ? ` ×${r.c}` : ''}`); continue; } // v429
    if (r.m === 'j') { lines.push(`- ${hm(r.at)} 🎯 ${r.x ? '잡음' : '놓침'} — ${monName(Number(r.s))}`); continue; } // v429 — 던진 결과
    const where = `${nameOf(r.s)} ${r.n < 0 ? '곡 전체' : `${r.n + 1}째 줄`}`;
    const head = `${hm(r.at)} ${r.m === 't' ? '🎹 치기' : '🎧 따라 치기'} · ${where} · ${HAND[r.h]} · 도움 ${r.lv} · ${Math.round(r.sp * 100)}%`;
    if (r.m === 't') {
      const all = r.ok + r.bad;
      const grade = r.g == null ? '' : ` · 박자 ${r.g}점 ${{ great: '🎉', good: '👏', boo: '🎺' }[beatGrade(r.g, r.ok, r.bad)]}`;
      lines.push(`- ${head} · 맞게 ${r.ok}/${all}${all ? ` (${Math.round((r.ok / all) * 100)}%)` : ''}${r.c ? ` · 💰${r.c}` : ''}${r.x ? ' · 🎹 칸' : ''}${r.z ? ' · 🟪' : ''}${grade}${r.st ? ` · 멈칫 ${(r.st / 1000).toFixed(1)}초` : ''}${r.mu ? ` · 소리 멎음 ${(r.mu / 1000).toFixed(1)}초` : ''}`);
    } else lines.push(`- ${head} · ${r.x ? '음표 한 칸' : '(오늘 칸은 다 참)'}${r.z ? ' · 🟪' : ''}`);
  }
  return `${lines.join('\n')}\n`;
}
