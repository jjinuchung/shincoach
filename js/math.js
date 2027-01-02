// 🔢 수학 화면 — 줄기 고르기(분수·음수) → 📏 진단 → 사다리 → 개념 한 편(📖 이야기 또는 📚 배움 → ①②③⭐ → 보상)
//
// 규칙은 mathgen.js·mathneg.js(문제)·mathprog.js(진도)에 있고 여기는 그리기와 배선만 한다.
// 줄기는 mathprog.STEMS에서 온다 — 화면은 `S()`(지금 줄기)와 `G()`(그 생성기)만 부르고 줄기 이름을 직접 알지 않는다.
// 영어 화면은 한 줄도 건드리지 않는다 — 🏠 홈에서 갈라져 들어오고 ←로 홈으로 나간다.
// 보상(⚡💰🎯)은 영어와 같은 xp.js·catch.js를 그대로 쓴다 — 도감·코인이 한 몸이라야 "수학을 해서 마스터볼을 산다"가 된다.

import { WORLDS, rng, shuffle, josa, numJosa, numTail, fixNumJosa } from './mathgen.js';
import { renderFigures, figText, barSvg, compareLineSvg, walkWidget, walkRange, shadeWidget, richParts, cutLine } from './mathdraw.js';
import {
  needsPlacement, applyPlacement, applyRound, roundReward, ladderOf, dueIds, nowId, nameOf, seenWorlds, REWARD, kidTags, META_TAGS, nextNote,
  stemNotes, countNotes, applyNotesRound, STEMS, STEM_ORDER, stemOf, gradeLabel, dailyPlan, applyMixRound, markDaily, dailyDone, tallyRound, roundCatches, LUCKY, luckyCatch, addPending, takePending, giveBackPending, pendingThrows, stoneReward,
  applySpecialRound, badgesOf, spPass, claimGym, gymClaimed, specialReward, widenRound, rungSub, practiceNote, waitNote, LEARNING_MAX,
  sameDayRounds, repeatNote, roundPay, setLive, applyQuit, settleLives, liveKeep,
  stemPickOrder, LATE, lateBonus, lateLeft, bridgeOf, bridgeOffers,
  keepLine, reviewKeep, rivalWrong, stageIcon,
  answerSecOf,
  slipLine, // 💪 처음 배우기·연습 편의 "고친 실수 하나까지 통과" 말 (v279)
  isResting, restOf, restInit, dailyOk, // 🌱 학교 진도 먼저 · 선행 칸 쉬기 (v301)
  sunKey, // ☀️ 시작·완주 기록 (v331)
  QUICK, quickPlan, quickLeft, quickCommit, quickPlayed, // ⚡ 3문제 한 판 (v354) · 오늘 한 판 했나 (v475 첫 화면 칸)
  SUN_PRIZE, sunPrizeRule, sunPrizeOf, prizeKey, // ☀️ 묶음은 처음 답 반 이상 · 둘째 완주까지 (v421)
  battlePool, // ⚔️·🚀 배틀·로켓단 원천 — 줄기 안 아는 칸 → 배운 수학 전체 → 옛 원천 (v441)
  learnedPool, // 🎣 배운 수학 원천 칸 — ⚡와 같은 단계 · ☀️와 같은 학년 (v439)
  RELEARN_MODES, relearnPage, // 📚 틀리면 배움 한 장 (v302)
} from './mathprog.js';
import { getMath, updateMath, applyDailyDelta, listItems, getAllSentenceStats, getDaily, claimDailyCount } from './db.js';
import { askContext, addAsk, unreadAsks, openAsks, markAskRead, decideAsk, applyAskTry, applyReply, askedToday, pendingAskFor, ASK_REWARD, ASK_DAILY_MAX } from './mathask.js';
import { todayKey } from './track.js';
// 💎 스페셜 문제 — 문제집에서 뽑은 여덟 얼굴 (2026-09-26)
import { KINDS as SP_KINDS, KIND_IDS as SP_KIND_IDS, BADGE_NEED, kindOf as spKindOf, makeSpecial, makeSpecialRound } from './mathspecial.js';
// 🎯 도전 문제 — 문제집에 있는 그 문제 그대로 (2026-09-28)
import { ROUND_N as CHAL_N, setsOf, nextItems, checkItem, applyChalRound, applyChalAnswer, applyReviewFirsts, chalReward, setNote as chalNote, solvedCount, setCleared, notesFor, missed as chalMissed, solved as chalSolved, shuffleChoices } from './mathchal.js';
import { figureEl, inputEl } from './chalview.js';
import { puzzleButton, puzzleActive, resumePuzzle, endPuzzle } from './mathpuzzleview.js'; // 🧩 수학 퍼즐 (v296 — 화면은 따로, ctx로 잇는다)
import { detectButton, detectActive, resumeDetect, endDetect } from './detectiveview.js'; // 🕵️ 나옹의 숙제 봐 주기 (v299 — 화면은 따로, ctx로 잇는다)
import { pokeButton, pokeActive, resumePoke, endPoke } from './mathpokeview.js'; // 🐾 포켓몬 수학 (v364 — 화면은 따로, ctx로 잇는다)
// 📖 풀이 돌아보기 — 틀린 문제의 풀이를 한 줄씩 · 🔍 내 답은 왜 틀렸을까 (v248)
import { splitLines, conceptQuiz, chalQuiz } from './lookback.js';
import { lineReveal, reviewQuizEl } from './lookview.js';
import { padSpec, matchTyped } from './mathpad.js';
import { learnedPad } from './lakepad.js'; // ✍️ 🎣 낚시터 수학 직접 쓰기 (v418)
import { padBox, padAnswered } from './padview.js';
import { drawBox, drawAnswered, canDraw } from './drawview.js';
import { gainXp, gainCoins, getLevelInfo, coins, caughtCount, getLook, isTired, catchAttempt, inventory, addItem, unlockBase, itemCount, useItem, rarityOf, shownRarity, RARITY, getProfileSnapshot, getPartner, lossesOf, battleWin, battleLoss, consumeItem, commitSpecialRound, commitChalRound, megaReady, zygBattle } from './xp.js';
import { unlockState, MATH_PTS, nextTarget, previewGift, ownedVoucherIds, needOf, isGift } from './unlock.js';
import { GOLDEN, STONE_MATH, STONE_ENGLISH, BEASTBALL, RADAR, POTION, CALL_PAL, MOM_HAND, setFigure } from './items.js';
import { dailyBonus, bonusText } from './mathbonus.js';
import { eggFor, tickEgg, haveCount, monLv, hasKeystone, hasMegaStone, hasGmax } from './xp.js';
import { gainTeraShard } from './xp.js'; // 💎 ⚔️ 이기면 ◇ 테라피스 하나 (테라 판)
import { TERA_SHARD_LINE } from './tera.js';
import { rocketPick, rocketAdmit, rocketCurrent, rocketLastAt, profileReady } from './xp.js'; // 🚀 로켓단 습격 (2026-10-09)
import { ROCKET, shouldRocket, rocketNew } from './rocket.js';
import { isRocketOpen } from './rocketview.js';
import { playRocket } from './rocketplay.js'; // 🚀 저장·화면을 묶는 공통 실행기 (영어와 같다)
import { eggProgress } from './egg.js';
import { showHatchIfAny } from './hatch.js';
// ⏳ 하루 시간 제한 — **새로 시작하는 자리에만** 관문을 단다. 풀던 회차는 끝까지 간다 (아버님 결정 2026-09-27)
import { guardStart } from './timeup.js';
import { setExempt, status as timeStatus, isLocked } from './timelimit.js'; // ⏳ 도전 문제 동안은 시간을 안 센다 · 🚀 남은 시간(로켓단은 5분 미만이면 안 나온다)
import { ROSTER, loadCharacters, isUnlocked, pickCharacters, forSubject, downloadCharacters, ensureCast, isUltraBeast, forHole, formsOf, formUrl } from './pokemon.js';
import { openCatch, isCatchOpen } from './catch.js';
import { holdStore } from './throwhold.js'; // 🎯 뺀 던지기 예약 장부 (Codex 49차 #1·#2)
import { openBattle, closeBattle, BATTLE, shouldBattle, pickFoe, winLine, lossCounts, rematchLoseLine, eligibleMine } from './battle.js';
import { shouldCheer, pickCheerer, pickLine, pickSide, WALK_MS, COOLDOWN } from './cheer.js';
// 🎉 맞힘 손맛·문제 속 포켓몬 그림 (v473)
import { JOY_MS, joySay, castMonOf } from './mathjoy.js';
import { characterUrl, artUrl, ensureArt } from './pokemon.js';
// 🏠 첫 화면 정리 — ☀️ 큰 카드 말풍선 · 놀이 작은 칸 · ✨ 칩 · 칸에서 뺀 규칙 줄 (v475)
import { homeTile, homeSay, quickPrize, quickRule, bonusChip } from './mathhome.js';
import { animUrl, ensureAnims } from './sprite.js'; // 🕺 움직이는 도트 그림
import { contentSummary, cueCountOf } from './stats.js';
import { sfx } from './sfx.js';
import { addCell } from './zygview.js'; // 🟢 지가르데 셀 — 끝 화면 구석 (v352)

const $ = (id) => document.getElementById(id);

// 화면 상태 — 전역 boolean/Set은 두지 않는다 ("껐다 켜면 낫는다" 병의 뿌리). 한 편의 상태는 round 객체 하나에 담고 끝나면 null
const ui = {
  chal: null,           // 🎯 지금 푸는 도전 문제 회차
  chalData: undefined,  // 문제집 자료 (undefined = 아직 안 받음 · null = 못 받음)
  showView: null,
  stem: null,           // 지금 고른 줄기 key ('fraction'·'negative') — 없으면 줄기 고르기 화면
  contents: {},         // 줄기별 사람이 쓴 내용 (coach/math/*.json, 한 번 받아 둠)
  charBusy: false,      // 🔢 수학 포켓몬 그림을 받는 중 (topUpMathCharacters 중복 방지)
  catching: false,      // 🎯 잡기 흐름이 도는 중 (runCatches 하나만)
  catchState: null,     // 🎯 지금 열어 둔 잡기 창 { threw, hold } — 창이 소식 없이 닫혀도(catch.closeCatch는 onDone을 안 부른다) 정리하려고
  opts: null,           // makeRound에 넘길 출연진·세계 (content는 줄기별로 optsFor가 끼운다)
  round: null,          // 진행 중인 한 편 { id, mode:'learn'|'review'|'diag'|'notes'|'mix', qs, at, correct, missTags, answered }
  daily: null,          // ☀️ 오늘의 수학 흐름 { plan, step:'round'|'mix', roundInfo } — 개념 편 → 🎲 섞어 풀기. 사다리로 나가면 null
  run: 0,               // 화면을 지우고 await 하는 함수의 요청 번호 (겹쳐 그리기 방지)
  recent: {},           // 개념별로 방금 나온 이야기 틀·문항 (같은 개념을 다시 풀 때 같은 이야기가 또 나오지 않게)
  state: null,          // 마지막으로 읽은 수학 진도 (🤔 오답 노트를 다음 편에 끼우려고)
  // ⚔️ 배틀 (2026-09-23, 진우 요청 "수학에서는 배틀이 안 나와요") — 영어와 같은 확률·같은 규칙.
  // 다른 점은 턴뿐이다: 문장 따라 말하기 대신 **문제 풀기**.
  battlePending: null,  // 다음 문항으로 넘어갈 때 열 상대 (영어의 state.battlePending과 같은 방식)
  battleOpen: false,
  today: { d: '', q: 0, battles: 0 }, // 오늘 푼 문항 수·배틀 수 (등장 판정용, 화면을 열 때 저장소에서 읽는다)
  chars: [],            // 기기에 받아 둔 포켓몬 그림 (⚔️ 상대·내 편을 고를 때 동기로 필요하다 — 화면을 열 때 한 번 읽는다)
  cheer: { cd: 0, n: 0, d: '', last: '', timer: 0 }, // ✨ 응원 포켓몬 — 쿨다운·오늘 본 횟수·방금 한 말
  joyN: 0, // 🎉 파트너 말을 돌려 쓰는 차례 (v473)
  // ⏹ 그만둔 개념 편 (v250) — locks: 이 창이 쥔 편 잠금 { rid: { release, dropped } } · unsaved: 적지 못한 그만둠(다음에 수학을 열 때 다시)
  lastRid: 0,
  locks: {},
  unsaved: [],
  parked: null, // ⛺ ←로 나가 세워 둔 개념 편 (v377) — 같은 날 같은 칸을 열면 이어 감
  fold: false, // 📒 첫 화면 접는 칸(🎯 도전 · 💎 스페셜)을 열어 두었나 — 이 창에서만 기억 (v475)
};
const RECENT_KEEP = 10; // 두 편 반 분량 — 틀이 4개뿐인 개념도 한 바퀴는 돈다
const STEM_KEY = 'shincoach.mathStem'; // 마지막에 고른 줄기 (이 기기 편의용 — 없어도 고르기 화면이 나올 뿐)

/** 지금 줄기 / 그 생성기 / 개념 */
const S = () => STEMS[ui.stem] || STEMS.fraction;
const G = () => S().gen;
const conceptOf = (id) => { const s = stemOf(id); return s ? s.list.find((c) => c.id === id) || null : null; };
/** 출연진·세계 + 그 줄기의 사람이 쓴 내용 — 🤔 오답 노트 회차는 줄기를 섞을 수 있어 개념마다 따로 끼운다 */
const SPECIAL_N = 3; // 💎 스페셜 한 회차 문항 수 (한 문제가 길어서 셋이면 충분하다)
const optsFor = (stemKey) => ({ ...(ui.opts || {}), content: ui.contents[stemKey || ui.stem] || {} });

// ───────────────────── 분수를 세로로 ─────────────────────

/** 여러 줄 문제 글을 한 줄 요약으로 (❓ 버튼·오답 노트 제목) — 곱셈식 두 줄이 "12 = 2 × 2 × 3 18 = …"로 붙지 않게, 대응표·도형 배열 그림은 글로 */
// **굵게**는 뺀다 — 60자·26자로 자르면 반쪽 ** 가 글자로 보였다 (H 줄기 헤드리스, ② 문항은 모든 줄기가 굵은 줄을 쓴다)
const oneLine = (t) => figText(t, true).replace(/\*\*/g, '').replace(/\s*\n+\s*/g, ' · ');

/**
 * 문제 글 — 글 속 그림 지시문([table …] 대응표 · [steps …] 도형 배열)은 그 자리에 그림으로, 나머지는 richNode.
 * H 규칙과 대응 줄기(2026-09-30)부터 표가 **문제 글 안에** 있다 (🔁 쌍둥이 열쇠·❓ 복사문·테스트가 글에서 표를 읽는다).
 * 그림 바로 앞뒤의 빈 줄은 그림 상자(블록)가 대신하므로 지운다 — 안 그러면 pre-line이 빈 줄을 두 번 그린다.
 */
function qtNode(text) {
  const frag = document.createDocumentFragment();
  const segs = String(text || '').split(/(\[[a-z]+ [^\]]+\])/g);
  const isFig = (s) => /^\[[a-z]+ [^\]]+\]$/.test(s || '');
  // 같은 줄 앞에 글이 있는 그림("㉮ [para 7 6 2]")은 글 옆에 — 블록으로 두면 ㉮만 한 줄 떨어져 그림과 따로 놀았다 (I 줄기 넓이 비교)
  const inlineAt = (i) => isFig(segs[i]) && /\S[^\S\n]*$/.test(segs[i - 1] || '');
  segs.forEach((seg, i) => {
    if (!seg) return;
    if (isFig(seg)) {
      const svg = renderFigures(seg);
      if (svg && svg !== seg) { frag.appendChild(svgBox(svg, inlineAt(i) ? 'math-fig inline' : 'math-fig qfig')); return; }
    }
    let t = seg;
    if (isFig(segs[i - 1]) && !inlineAt(i - 1)) t = t.replace(/^\n+/, '');
    if (isFig(segs[i + 1]) && !inlineAt(i + 1)) t = t.replace(/\n+$/, '');
    if (t) frag.appendChild(richNode(t));
  });
  return frag;
}

/**
 * "2 3/8" → 2 와 세로 분수, "5/6"·"x/3"·"(x + 2)/3" → 세로 분수, 문자 x·a → 기울임, **굵게**.
 * 나누기는 mathdraw.richParts (검수 페이지와 같은 규칙). DOM으로 만든다 (innerHTML에 글을 넣지 않는다)
 * 숫자 바로 뒤 조사는 읽는 소리로 고쳐 그린다(fixNumJosa — "5이 돼요"·"4/1은"·"−16는", v249) — richNode를 거치는 글만(🎯 도전 문제·평문 힌트는 아님 · ❓ 짧은 버튼은 직접 고친다)
 */
function richNode(text) {
  const frag = document.createDocumentFragment();
  for (const p of fixNumJosa(text).split(/(\*\*[^*]+\*\*)/g)) {
    if (!p) continue;
    const m = /^\*\*([^*]+)\*\*$/.exec(p);
    if (m) { const b = document.createElement('strong'); b.appendChild(richNode(m[1])); frag.appendChild(b); continue; }
    for (const part of richParts(p)) frag.appendChild(partNode(part));
  }
  return frag;
}

function partNode(p) {
  if (p.k === 'v') return el('i', 'mv', p.s);
  if (p.k === 'm') { const mx = el('span', 'mx'); mx.appendChild(el('span', 'w', p.w)); mx.appendChild(fracEl(p.n, p.d)); return mx; }
  if (p.k === 'f') {
    const f = el('span', 'fr'); const n = el('span', 'n'); const d = el('span', 'd');
    for (const x of p.n) n.appendChild(partNode(x));
    for (const x of p.d) d.appendChild(partNode(x));
    f.appendChild(n); f.appendChild(d);
    return f;
  }
  return document.createTextNode(p.s);
}

function fracEl(n, d) {
  const f = el('span', 'fr');
  f.appendChild(el('span', 'n', n));
  f.appendChild(el('span', 'd', d));
  return f;
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** SVG 문자열(우리 코드가 만든 것)만 innerHTML로 — 글은 절대 여기로 넣지 않는다 */
function svgBox(svg, cls) {
  const box = el('div', cls || 'math-fig');
  box.innerHTML = svg;
  return box;
}

/** 이야기 본문: 문단 나누기(빈 줄) + 줄 바꿈(한 줄 — 규칙표처럼 줄이 뜻인 글) + [bar 7/8] 그림 + 세로 분수 */
function storyBody(text) {
  const wrap = el('div', 'math-story-body');
  for (const para of String(text || '').split(/\n\n+/)) {
    const segs = para.split(/(\[[a-z]+ [^\]]+\])/g);
    const p = el('p');
    let onlyFig = true;
    for (const seg of segs) {
      if (!seg) continue;
      // 못 그리는 지시문(띄어쓰기 실수 등)은 빈 그림 상자 대신 글자 그대로 — 문제 글(qtNode)과 같은 규칙 (Codex 27차)
      const svg = /^\[[a-z]+ [^\]]+\]$/.test(seg) ? renderFigures(seg) : '';
      if (svg && svg !== seg) p.appendChild(svgBox(svg, 'math-fig inline'));
      else {
        seg.split('\n').forEach((line, i) => { if (i) p.appendChild(el('br')); p.appendChild(richNode(line)); });
        if (seg.trim()) onlyFig = false;
      }
    }
    if (onlyFig) p.className = 'fig-only';
    wrap.appendChild(p);
  }
  return wrap;
}

// ───────────────────── 준비: 내용·출연진·본 영상 ─────────────────────

/** 줄기의 사람이 쓴 내용 — 한 번 받아 둔다. 못 받으면 {} (오프라인 첫 실행 — 코드 안의 예비 문항으로 간다) */
async function loadContent(stemKey) {
  if (ui.contents[stemKey]) return ui.contents[stemKey];
  try {
    const res = await fetch(STEMS[stemKey].file);
    ui.contents[stemKey] = res.ok ? await res.json() : {};
  } catch { ui.contents[stemKey] = {}; }
  return ui.contents[stemKey];
}

/** 출연진: 진우가 잡은 포켓몬 이름 + 끝까지 본 영상 세계 (+ 모든 줄기의 내용을 받아 둔다 — 🤔 노트 회차가 줄기를 섞는다) */
async function buildOpts() {
  await Promise.all(STEM_ORDER.map(loadContent));
  const names = ROSTER.filter((r) => caughtCount(r.id) > 0).map((r) => r.ko);
  let worlds = { pokemon: [] };
  try {
    const [items, records] = await Promise.all([listItems(), getAllSentenceStats()]);
    worlds = seenWorlds(contentSummary(items.filter((it) => !it.broken), records, cueCountOf));
  } catch { /* 영상 기록을 못 읽어도 포켓몬 세계로 간다 */ }
  ui.opts = { names, worlds, me: '진우' };
  return ui.opts;
}

/** 마지막에 고른 줄기 — 이 기기 편의용. 못 읽어도 고르기 화면으로 갈 뿐 */
function savedStem() {
  try { const k = localStorage.getItem(STEM_KEY); return STEMS[k] ? k : null; } catch { return null; }
}
function rememberStem(k) {
  try { localStorage.setItem(STEM_KEY, k); } catch { /* 사생활 모드 등 — 무시 */ }
}
/** 줄기를 옮겨 연다 — 🌳 고르는 화면·📚 그림 배움 줄기로 잇기가 같은 길로 (진단 전이면 📏부터) */
function openStem(state, key) {
  if (!STEMS[key]) return;
  ui.daily = null; // ☀️ 흐름은 여기서 끝 — 📏 진단 안내는 renderLadder를 안 지나, 남은 흐름이 🎒 뒤에 옛 줄기의 섞어 풀기를 열었다 (Codex 68차 #1)
  ui.stem = key;
  rememberStem(key);
  if (needsPlacement(state, key)) renderDiagIntro(); else renderLadder(state);
}
/** 📚 이 줄기로 가는 단추 — "U 분수의 곱셈 줄기 (지금 2/9칸)" */
function bridgeBtn(state, key, label) {
  const st = STEMS[key];
  const b = el('button', 'btn btn-big-wide math-bridge-btn', `📚 ${label} — ${st.code} ${st.label}`); // 몇 칸 했는지는 쓰지 않는다 (v260 Codex 71차 #1)
  b.type = 'button';
  b.addEventListener('click', () => openStem(state, key));
  return b;
}

/**
 * 🎯 잡기 후보 풀 — **🔢 수학 전용 포켓몬만**(pokemon.js subject 'math'), 레벨에 열린 것, 😴 쉬는 중 제외.
 * 영어 것은 영어 퍼즐에서만 잡힌다 — "수학에서만 만나는 얼굴"이 아이를 수학으로 끄는 힘이다 (2026-09-22).
 */
async function catchPool() {
  const read = async () => {
    let chars = [];
    try { chars = await loadCharacters(); } catch { chars = []; }
    const level = getLevelInfo().level;
    // 🌌 울트라비스트는 🕳 울트라홀이 열려야(= 🏆 💎 여덟 배지) 나타난다 — 원작도 챔피언 이후 컨텐츠다
    const pool = forHole(forSubject(chars, 'math'), gymClaimed(ui.state));
    return pool.filter((c) => isUnlocked(c.id, level) && !isTired(c.id)).map((c) => ({ ...c, look: getLook(c.id) }));
  };
  let pool = await read();
  // 수학 그림이 아직 4마리도 없으면(새 명단을 넣은 첫날) 몇 마리 받아서라도 던지게 — 번 잡기를 그림이 없다고 삼키지 않는다.
  // 8초 안에 못 받으면 있는 만큼으로(0이면 미룬 던지기로 남아 사다리에서 다시) — 느린 와이파이가 "다음 →"를 붙들지 않게 (Codex 5차 #5)
  if (pool.length < 4 && navigator.onLine !== false) {
    try {
      await Promise.race([downloadCharacters(null, 6, 'math'), new Promise((res) => setTimeout(res, 8000))]);
      pool = await read();
    } catch { /* 오프라인·실패 — 있는 만큼으로 */ }
  }
  return pool;
}

/**
 * 🧭 레이더 — 잡기 화면에서 **아이가 눌러야** 쓴다 (Codex 6차 #7: 저절로 쓰면 이미 희귀가 있어도 없어지고, 어느 게 레이더 것인지 안 보인다).
 * 쓰면 후보 4마리 중 한 마리를 **희귀 이상**으로 바꾸고 🧭 표시. 받아 둔 그림 중에 희귀 이상이 없으면 명단(수학·희귀 이상·😴 아님)에서
 * 하나를 즉석에서 받아 온다. 소모는 프로필 트랜잭션(useItem — 두 창이 같은 하나를 둘 다 쓰지 못한다), 그림을 못 받으면 되돌려 준다.
 * @returns {Promise<{candidates:Array, pickId:number, note:string}|null>} null이면 못 씀
 */
async function useRadar(pool, candidates) {
  if (!(await useItem(RADAR.id))) return null;
  const level = getLevelInfo().level;
  const rare = (c) => rarityOf(c.id) >= 3;
  const star = pool.filter(rare);
  let pick = star.length ? pickCharacters(star, 1)[0] : null;
  if (!pick) {
    // 🌌 울트라홀이 닫혀 있으면 여기서도 안 나온다 — 받아 둔 희귀가 없을 때 명단에서 직접 고르는 이 길에
    //    게이트가 없어서 챔피언 전에도 울트라비스트가 불려 나왔다 (Codex 11차 #4)
    const ids = forHole(forSubject(ROSTER, 'math'), gymClaimed(ui.state))
      .filter((r) => rare(r) && isUnlocked(r.id, level) && !isTired(r.id)).map((r) => r.id);
    const id = ids.length ? ids[Math.floor(Math.random() * ids.length)] : 0;
    try {
      const got = id ? await Promise.race([ensureCast([id]), new Promise((res) => setTimeout(() => res([]), 8000))]) : [];
      if (got && got.length) { const r = ROSTER.find((x) => x.id === id); pick = { id, ko: r ? r.ko : '', url: got[0].url, look: getLook(id) }; }
    } catch { pick = null; }
  }
  if (!pick) { addItem(RADAR.id, 1); return null; } // 그림을 못 받았다 — 레이더는 돌려준다
  const out = candidates.filter((c) => c.id !== pick.id).slice(0, 3);
  out.splice(Math.floor(Math.random() * (out.length + 1)), 0, pick);
  const rr = RARITY[shownRarity(pick.id)]; // 이름표는 보여 주는 등급(⏳ 패러독스 · v424) — 고르는 것(rare)은 셈 등급
  return { candidates: out, pickId: pick.id, note: `🧭 레이더! ${rr.stars} ${rr.label} ${pick.ko}${josa(pick.ko, '이', '가')} 나타났어요` };
}

/** 수학 화면이 지금 보이나 — 🎒·📊는 ui.run을 안 올리므로 모달을 띄우기 전에 직접 본다 (Codex 5차 #3) */
function mathVisible() {
  const v = $('view-math');
  return !!v && !v.hidden;
}

const MATH_CHAR_BATCH = 8;
/** 수학 화면에 들어올 때마다 🔢 수학 포켓몬 그림을 조금씩 먼저 받아 둔다 (영어의 3분마다 8마리 자동 받기는 명단 순서라 수학 것이 맨 뒤) */
/**
 * 🕺 ✨ 응원 포켓몬의 움직이는 도트를 몇 마리씩 미리 받는다.
 * 없으면 정지 그림이 미끄러지듯 지나가 "걸어간다"가 안 된다. 한 장 43KB라 조금씩 받아도 금방 찬다.
 */
let cheerDotBusy = false;
function topUpCheerDots(n = 6) {
  if (cheerDotBusy) return;
  const need = myCheerMons().filter((m) => !m.dot && !(m.look && (m.look.formUrl || m.look.shinyUrl))).slice(0, n).map((m) => m.id);
  if (!need.length) return;
  cheerDotBusy = true;
  ensureAnims(need).catch(() => {}).finally(() => { cheerDotBusy = false; });
}

function topUpMathCharacters() {
  if (ui.charBusy || navigator.onLine === false) return;
  ui.charBusy = true;
  downloadCharacters(null, MATH_CHAR_BATCH, 'math').catch(() => {}).then(() => { ui.charBusy = false; });
}

// 🎯 돌려주지 못한 던지기 (Codex 9차 #2) — `takePending`으로 뺐는데 화면을 못 띄웠고, 돌려주는 저장까지
// 실패하면 그 기회는 영영 사라졌다. 저장이 될 때까지 **기기에 빚으로 적어 두고** 수학에 들어올 때 갚는다.
// 레코드 쪽 `giveBackPending`이 "뺀 수보다 많이 돌려주지 않는다"를 지키므로 두 번 갚아도 안전하다.
// → Codex 49차 #1·#2: 빚 수로는 "뺐는데 판정 전에 앱이 꺼진·새로 고친" 기회를 못 찾았다("안 던졌다"가 메모리에만 있었다).
//   이제 뺀 기회마다 예약 장부(throwhold.js)에 한 줄 — 판정이 나면 지우고, 남은 줄은 수학에 들어올 때 돌려준다.
//   옛 빚 수(OWED_KEY)는 이미 적힌 것만 그대로 갚는다
const OWED_KEY = 'shincoach.math.owedThrows';
function owedThrows() {
  try { return Math.max(0, Math.floor(Number(localStorage.getItem(OWED_KEY)) || 0)); } catch { return 0; }
}
function setOwedThrows(n) {
  try { if (n > 0) localStorage.setItem(OWED_KEY, String(n)); else localStorage.removeItem(OWED_KEY); } catch { /* 무시 */ }
}
const holds = holdStore('shincoach.math.throwHolds');
/** 기회 하나 돌려주기 → 'ok' 저장됨 · 'fail' 저장 안 됨 (레코드의 giveBackPending이 뺀 수보다 많이 돌려주지 않는다) */
async function mathGiveBack() {
  try { ui.state = await updateMath((mm) => { giveBackPending(mm); }); return 'ok'; } catch { return 'fail'; }
}
let settlingMath = null;
let holdTimer = null;
/** 밀린 환불을 갚는다 — 수학 화면에 들어올 때 가장 먼저 (실패하면 남겨 두고 다음에) · 이 창 안에서 겹쳐 돌지 않는다
 *  다른 창의 줄은 그 창이 닫힌 지 1분이 지나야 돌려준다 — 그때 다시 돈다 */
function settleMathThrows() {
  if (settlingMath) return settlingMath;
  settlingMath = (async () => {
    let owed = owedThrows();
    while (owed > 0) {
      if ((await mathGiveBack()) !== 'ok') return 0;
      owed -= 1;
      setOwedThrows(owed);
    }
    const n = await holds.settle(mathGiveBack);
    const w = holds.waitMs();
    if (w !== null && !holdTimer) {
      holdTimer = setTimeout(() => {
        holdTimer = null;
        settleMathThrows().then((k) => { if (k > 0) refreshLadderIfShown(); }).catch(() => {});
      }, w + 1000);
    }
    return n;
  })().finally(() => { settlingMath = null; });
  return settlingMath;
}
/** 돌려준 기회가 사다리의 "🎯 받은 몬스터볼" 수에 보이게 — 사다리가 떠 있고 잡는 중이 아닐 때만 */
function refreshLadderIfShown() {
  const m = main();
  if (ui.state && mathVisible() && !ui.catching && m && m.querySelector('ul.math-ladder')) renderLadder(ui.state);
}
/** 잡기 창이 소식 없이 닫혔다(다른 화면이 catch.closeCatch를 불렀다 — onDone이 안 온다) — 흐름을 풀고, 판정 전이면 돌려준다 */
function settleLostMathCatch() {
  const st = ui.catchState;
  if (!ui.catching || !st || isCatchOpen()) return null;
  ui.catchState = null;
  ui.catching = false;
  return st.threw ? null : st.hold.refund(mathGiveBack);
}

/**
 * 🎯 몬스터볼을 n번 — 한 번 끝나면(onDone) 다음 후보 4마리로 다시. 화면을 떠났으면(run 바뀜) 그만.
 * 개념 편 통과 + ☀️ 첫 완주가 한 카드에 겹치면 2번이 된다.
 */
/** 🎯 받은 몬스터볼 버튼이 창을 못 띄운 까닭 → 사다리에 한 줄 (까닭마다 할 일이 다르다) */
const PEND_NOTE = {
  nopics: '🎯 포켓몬 그림을 못 불러왔어요 — 인터넷이 되는 곳에서 잠시 뒤 다시 눌러 주세요 (몬스터볼은 그대로 있어요)',
  noavail: '🎯 지금은 만날 수 있는 포켓몬이 없어요 — 조금 뒤에 다시 눌러 주세요 (몬스터볼은 그대로 있어요)',
  save: '🎯 기록이 잠깐 저장되지 않았어요 — 다시 눌러 주세요 (몬스터볼은 그대로 있어요)',
  error: '🎯 잡기 화면을 열지 못했어요 — 다시 눌러 주세요 (몬스터볼은 돌려놨어요)',
  // 돌려주는 저장까지 안 됐다 — "돌려놨어요"라고 하면 거짓말이다 (Codex 49차 #2)
  errorOwed: '🎯 잡기 화면을 열지 못했어요 — 몬스터볼은 수학에 다시 들어오면 돌려줘요',
  owed: '🎯 몬스터볼을 돌려주는 기록이 잠깐 저장되지 않았어요 — 수학에 다시 들어오면 돌려줘요',
};

async function runCatches(n, { g, c, run, onAll, onStop }) {
  if (n <= 0) return;
  await settleLostMathCatch(); // 지난 창이 소식 없이 닫혔으면 먼저 정리 (아니면 ui.catching이 켜진 채 다시는 안 열렸다)
  if (ui.catching) return; // 한 번에 하나의 잡기 흐름만 — 버튼을 연타해도 둘이 같이 돌며 던지기를 둘 다 쓰지 않게 (Codex 6차 #3)
  ui.catching = true;
  // 정리는 한 곳 — 예외·나감·끝남 전부 여기로: catching 내리고, 보이면 사다리·"다음 →" 버튼을 되살린다 (Codex 8차 #6)
  const finish = () => { ui.catching = false; if (typeof onAll === 'function' && run === ui.run && mathVisible()) onAll(); };
  // 돌려주기 — 저장이 실패하면 예약 장부의 줄이 남아 다음에 수학에 들어올 때 돌려준다 (Codex 9차 #2 → 49차 #2)
  const giveBack = (hold) => hold.refund(mathGiveBack);
  let pool = [];
  try { pool = await catchPool(); } catch (e) { console.warn('후보 준비 실패:', e); pool = []; }
  // 나가 있으면(다른 화면·🎒) 안 띄운다 — 던질 기회는 레코드에 남아 사다리의 "🎯 받은 몬스터볼"로 다시 온다
  if (run !== ui.run || !mathVisible()) { ui.catching = false; return; }
  const stop = (why) => { if (typeof onStop === 'function') onStop(why); }; // 조용히 끝내면 아이에겐 "눌러도 아무 일 없음"이다 (2026-09-29)
  if (!pool.length) { // 후보가 없다 — 역시 레코드에 남는다
    // 그림이 아예 없는 것(오프라인 첫날·그림 저장소가 깨짐)과, 그림은 있는데 지금 만날 포켓몬이 없는 것(😴 쉬는 중 등)은
    // 할 일이 다르다 — 앞쪽만 "인터넷"을 권한다 (Codex 12차 #9)
    let hasPics = false;
    try { hasPics = forSubject(await loadCharacters(), 'math').length > 0; } catch { hasPics = false; }
    stop(hasPics ? 'noavail' : 'nopics');
    finish();
    return;
  }
  let left = n;
  const one = async () => {
    let taken = false;
    let st = null;
    try {
      if (run !== ui.run || !mathVisible()) { ui.catching = false; return; }
      // 던지기 하나를 **먼저** 레코드에서 뺀다(트랜잭션) — 두 창이 같은 기회를 두 번 던지지 못하게. 없으면 끝
      let saveFailed = false;
      try { const s = await updateMath((m) => { taken = takePending(m); }); ui.state = s; } catch { taken = false; saveFailed = true; }
      if (saveFailed) { stop('save'); finish(); return; } // 저장이 안 됐다 — 몬스터볼은 그대로, 이유를 보여 준다 (Codex 12차 #9)
      if (!taken) { finish(); return; } // 남은 게 없다 — 사다리를 새로 그린다 (숫자가 바뀌어 보인다)
      st = { threw: false, hold: holds.track() }; // 뺀 기회를 장부에 — 판정 전에 앱이 꺼져도 다음에 돌려준다 (Codex 49차 #1)
      if (run !== ui.run || !mathVisible()) { await giveBack(st.hold); ui.catching = false; return; } // 뺀 사이에 나갔다 — 돌려준다
      const candidates = pickCharacters(pool, 4);
      ui.catchState = st;
      openCatch({
        candidates, subject: 'math', xpGain: g ? g.gained : 0, coinGain: c || 0, levelInfo: g ? g.info : getLevelInfo(), levelUp: g && g.leveledUp ? g.to : 0,
        ballCounts: inventory(),
        radar: itemCount(RADAR.id) > 0 ? { count: itemCount(RADAR.id), use: (cur) => useRadar(pool, cur) } : null, // 🧭 아이가 눌러야 쓴다
        // 판정이 나는 순간 쓴 기회 — 장부의 줄을 지운다(동기). 판정 전에 닫히면 attempt가 안 불려 돌려준다
        attempt: (id, opts) => { st.threw = true; st.hold.judged(); return catchAttempt(id, Math.random, opts); },
        // ★ 한 번도 안 던지고 닫았으면 기회를 **돌려준다** — 던지기는 화면을 띄우기 전에 이미 뺐다.
        //    (진우: "볼을 던졌는데 아무 일도 안 일어나고 낭비만 했어요")
        onDone: (r) => {
          if (ui.catchState === st) ui.catchState = null;
          updateChip();
          if (r && r.threw === false && !st.threw) {
            giveBack(st.hold).then((ok) => { if (!ok) ui.pendNote = PEND_NOTE.owed; }).catch(() => {});
            finish();
            return;
          }
          left--;
          if (left > 0) one(); else finish();
        },
      });
    } catch (e) {
      console.warn('잡기 흐름 오류:', e);
      if (ui.catchState === st) ui.catchState = null;
      let back = true;
      if (taken && st) back = await giveBack(st.hold); // 뺐는데 화면을 못 띄웠다 — 돌려준다 (저장이 안 되면 장부에 남아 다음에)
      else if (taken && (await mathGiveBack()) !== 'ok') { setOwedThrows(owedThrows() + 1); back = false; } // 장부에 적기 전에 멈췄다 — 옛 빚으로
      stop(back ? 'error' : 'errorOwed');
      finish();
    }
  };
  one();
}

/**
 * 🎟️ 다음 영상 교환권까지 — 영어 문장 + 🔢 수학이 같은 막대(2026-09-22). 아이가 목표로 삼은 그 영상이 수학으로도 가까워지는 걸 보여 준다.
 * @param {object|null} state 수학 레코드(tot)
 * @param {{progress?:number, review?:number}|null} earned 이번 편이 보탠 점수 (없으면 안 적음)
 * @returns {Promise<HTMLElement|null>} 광고 중인 영상이 없으면 null
 */
async function ticketNote(state, earned) {
  try {
    const owned = ownedVoucherIds(inventory()); // 🎬 영상 + 🎁 선물이 같은 줄
    const next = nextTarget(owned);
    if (!next) return null;
    const records = await getAllSentenceStats().catch(() => []);
    const st = unlockState({ coins: coins(), records, price: next.price, base: unlockBase(), math: (state && state.tot) || null, need: needOf(next) });
    const p = st.items.find((i) => i.key === 'progress');
    const rv = st.items.find((i) => i.key === 'review');
    const line = el('p', 'math-note math-ticket');
    const e = earned || {};
    const got = [e.progress > 0 ? `📼+${e.progress}` : '', e.review > 0 ? `🔁+${e.review}` : ''].filter(Boolean).join(' ');
    const what = isGift(next) ? `🎁 다음 선물 ${next.emoji} 「${next.ko}」` : `🎟️ 다음 영상 「${next.ko}」`;
    line.textContent = `${what}까지 — 📼+🔢 ${p.have.toLocaleString()}/${p.need.toLocaleString()} · 🔁 ${rv.have}/${rv.need}${got ? ` (이번 수학 ${got})` : ' · 수학도 채워요'}`;
    // 🔒 그다음 진짜 선물도 한 줄 — 영상 교환권을 받으면 모으기 시작한다는 것 (아버님: 빨리 끝내고 싶게)
    const pv = previewGift(owned);
    if (pv) line.appendChild(el('span', 'math-gift-next', `🔒 그다음은 진짜 선물 ${pv.emoji} ${pv.ko}! 이 교환권을 받으면 모으기 시작해요`));
    return line;
  } catch { return null; }
}

function updateChip() {
  const chip = $('math-chip');
  if (!chip) return;
  const i = getLevelInfo();
  chip.textContent = `Lv.${i.level} ⚡${i.into}/${i.need} · 💰 ${coins()} · 🔷 ${itemCount(STONE_MATH.id)}`;
}

// ───────────────────── 화면들 ─────────────────────

function main() { return $('math-main'); }

function clearMain() {
  const m = main();
  m.innerHTML = '';
  m.scrollTop = 0;
  window.scrollTo(0, 0);
  return m;
}

/** 진입 — 진단 전이면 진단, 아니면 사다리 */
export async function renderMath() {
  await Promise.resolve(settleLostMathCatch()).catch(() => {}); // 🎯 잡기 창이 소식 없이 닫혔으면 흐름부터 푼다 (Codex 49차) — 장부 정리보다 먼저 (50차 #1)
  topUpMathCharacters();
  topUpCheerDots(); // 🕺 ✨ 응원이 걸어 다니려면 도트 그림이 있어야 한다 (몇 마리씩 미리)
  prepareBattle(); // ⚔️ 오늘 몫·그림을 읽어 둔다 (배틀 등장 판정은 문항마다 동기로 돈다)
  // 🎒·📊를 보고 돌아온 것이면 풀던 편을 이어서 (2026-09-20: 과목 화면에도 🎒·📊를 두면서 필요해졌다).
  // 답을 고른 뒤였으면 다음 문항으로 — 같은 문항을 다시 그리면 두 번 답해 두 번 세어진다.
  // 🎯 도전 문제를 풀다 🎒·📊를 다녀온 것이면 — 풀던 문제로 (사다리로 떨어지면 이어 풀 길이 없고 ⏳ 예외도 켜진 채였다, Codex 20차 #1)
  if (ui.chal) { ui.run++; resumeChal(); return; }
  if (puzzleActive()) { ui.run++; resumePuzzle(puzzleCtx()); return; } // 🧩 수학 퍼즐을 풀다 🎒·📊를 다녀왔으면 그 퍼즐로 (v296)
  if (detectActive()) { ui.run++; resumeDetect(detectCtx()); return; } // 🕵️ 나옹의 숙제를 보다 🎒·📊를 다녀왔으면 그 숙제로 (v299)
  if (pokeActive()) { ui.run++; resumePoke(puzzleCtx()); return; } // 🐾 포켓몬 수학을 풀다 🎒·📊를 다녀왔으면 그 판으로 (v364)
  const r = ui.round;
  // 저장 중에 🎒를 다녀온 것이면 — 기다린다. 사다리 로딩으로 내려가면 run이 바뀌어 저장을 끝낸 finishRound가 결과·☀️ 다음 단계를
  // 못 그리고, renderLadder가 ui.daily를 지운다 (Codex 3차 #2). run은 그대로 두어 finishRound가 이어서 그린다
  if (r && r.saving) {
    const m = main();
    if (m) { m.innerHTML = ''; m.appendChild(el('p', 'math-loading', '기록하는 중…')); }
    return;
  }
  if (r) {
    ui.run++;
    redrawRound(r);
    return;
  }
  // ☀️ 개념 편 결과 카드에서 🎒(🎯 잡은 걸 보러)를 다녀온 것이면 — 섞어 풀기가 남아 있으니 사다리 대신 거기로
  // 🌱 📊에서 학교 진도 먼저를 켜고 왔을 수 있어 최신 기록을 읽고 간다 — 섞어 풀기가 6학년·중1 칸을 거른다 (Codex 107차 #3)
  if (ui.daily && ui.daily.step === 'round' && ui.daily.roundInfo && ui.daily.plan.mix.length) {
    const run = ++ui.run;
    const fresh = await getMath().catch(() => null);
    if (run !== ui.run || !ui.daily || ui.daily.step !== 'round' || ui.round) return; // 그 사이에 다른 화면·섞어 풀기로 갔다
    if (fresh) ui.state = fresh;
    startMixRound();
    return;
  }
  const run = ++ui.run;
  const m = main();
  if (!m) return;
  m.innerHTML = '';
  m.appendChild(el('p', 'math-loading', '불러오는 중…'));
  await settleMathThrows().catch(() => {}); // 🎯 남은 예약을 먼저 돌려줘야 사다리의 "받은 몬스터볼" 수가 맞다
  let [state] = await Promise.all([getMath(), buildOpts()]);
  state = await settleLive(state); // ⏹ 앱을 닫아 못 끝낸 개념 편 → 그만둠 (v250)
  state = await ensureRest(state); // 🌱 학교 진도 먼저 — 설정이 없으면 한 번 켠다 (v301)
  if (run !== ui.run) return; // 그 사이에 다른 화면으로 갔다
  updateChip();
  ui.state = state;
  if (!ui.stem) ui.stem = savedStem();
  if (!ui.stem) renderStemPicker(state);
  else if (needsPlacement(state, ui.stem)) renderDiagIntro();
  else renderLadder(state);
  resumeRocketIfAny(); // 🚀 끝나지 않은 로켓단 배틀
  syncRepliesLater(); // 📬 아빠 답장은 사다리를 그린 뒤 뒤에서 — 기다리지 않는다 (v443)
}

/**
 * 🌱 학교 진도 먼저 (v301) — 설정이 없으면(v301을 받고 처음 연 날) 한 번 켠다. 그때까지 일정이 잡힌 6학년·중1 칸이 쉰다(mathprog.isResting).
 * 저장이 안 되면 이번에는 예전 ☀️ 그대로 — 다음에 열 때 다시 (아버님이 📊에서 끈 뒤에는 설정이 있으니 다시 켜지 않는다)
 */
async function ensureRest(state) {
  if (restOf(state).at > 0) return state;
  try { return await updateMath((m) => { restInit(m, Date.now()); }); } catch { return state; }
}

// ── 🌳 줄기 고르기

function renderStemPicker(state) {
  const m = clearMain();
  const card = el('section', 'math-card');
  card.appendChild(el('h2', '', '🌳 어떤 줄기를 할까?'));
  card.appendChild(el('p', 'math-p muted', '줄기 하나가 개념 사다리 하나예요. 하던 줄기를 이어서 해도 되고, 새 줄기를 시작해도 돼요.'));
  // ⏰ 밀린 복습이 있는 줄기를 위로 (v257) — 얼마나 했고·얼마나 남았고·며칠 밀렸는지는 쓰지 않는다
  //   (v260, 아버님 2026-10-15: 이런 문구는 압박되고 쫓기는 기분을 준다 — 밀린 복습은 ☀️가 알아서 가져온다)
  const today = todayKey();
  const list = el('div', 'math-stems');
  for (const key of stemPickOrder(state, today)) {
    const st = STEMS[key];
    const started = !needsPlacement(state, key);
    const b = el('button', 'math-stem-btn');
    b.type = 'button';
    b.appendChild(el('span', 'math-stem-code', st.code));
    const body = el('span', 'math-stem-body');
    body.appendChild(el('span', 'math-stem-name', `${st.label} · ${st.range}`));
    // 줄기가 제 소개(pick)를 가지면 그것 — 소수는 앞 다섯 칸이 학교 진도라 "처음 배우는 줄기"가 맞지 않다
    body.appendChild(el('span', 'math-stem-sub', started ? '하던 줄기 — 이어서 해요' : (st.pick || (st.lesson ? '처음 배우는 줄기 — 한 장씩 배우고 문제를 풀어요' : '📏 진단 5문제로 시작해요'))));
    b.appendChild(body);
    // 고르는 사이 뒤에서 붙은 📬 답장·돌려받은 몬스터볼이 사다리에 보이게 — 그릴 때의 기록이 아니라 지금 기록으로 (v443)
    b.addEventListener('click', () => openStem(ui.state || state, key));
    list.appendChild(b);
  }
  card.appendChild(list);
  // 🏠 줄기와 상관없는 놀이 — 첫 화면과 같은 작은 칸 (v475) · 🐾 v364 · 🧩 v296 · 🕵️ v299
  card.appendChild(tilesEl([pokeButton(puzzleCtx()), puzzleButton(puzzleCtx()), detectButton(detectCtx())]));
  card.appendChild(foldEl(state, false)); // 🎯 줄기를 아직 안 골랐어도 문제집 숙제는 할 수 있어야 한다 — 첫 화면과 같은 접는 칸
  m.appendChild(card);
}

// ── 📏 진단

function renderDiagIntro() {
  const m = clearMain();
  const card = el('section', 'math-card');
  card.appendChild(el('div', 'math-eyebrow', `${S().code}. ${S().label} · ${S().range}`));
  card.appendChild(el('h2', '', '📏 어디서부터 할까?'));
  card.appendChild(el('p', 'math-p', S().intro));
  card.appendChild(el('p', 'math-p muted', '연습장에 풀고 답만 고르면 돼요.'));
  const b = el('button', 'btn btn-primary btn-big-wide', '시작!');
  b.type = 'button';
  b.addEventListener('click', () => guardStart('math', () => startDiag()));
  card.appendChild(b);
  const sw = el('button', 'btn btn-big-wide', '🌳 다른 줄기 고르기');
  sw.type = 'button';
  sw.addEventListener('click', () => renderStemPicker(ui.state));
  card.appendChild(sw);
  m.appendChild(card);
}

function startDiag() {
  const seed = (Date.now() % 1000000) | 0;
  ui.round = { id: null, mode: 'diag', qs: G().diagnosticSet(seed, 5, optsFor()), at: 0, correct: 0, missTags: [], answers: [], answered: false };
  renderQuestion();
}

/** 🧩 수학 퍼즐 화면에 건네는 것 (v296 — mathpuzzleview는 math.js를 import하지 않는다) */
function puzzleCtx() {
  return { clearMain, back: () => renderLadder(ui.state), getState: () => ui.state, setState: (s) => { ui.state = s; }, updateChip, sunEl: sunOfferEl, addCell: (box) => addCell(box, 'math') }; // 🟢 지가르데 셀 (v352)
}
/** 🕵️ 나옹의 숙제 화면에 건네는 것 (v299) — 글은 richNode로(세로 분수·숫자 뒤 조사) · 칸 이름 · 칸 원고(규칙·흔한 실수)는 받아 둔 줄기 내용에서 */
function detectCtx() {
  return { ...puzzleCtx(), rich: richNode, label: (id) => { const s = stemOf(id); return s ? `${s.code}. ${nameOf(id)}` : id; }, cells: detectCells };
}
function detectCells() {
  const out = {};
  for (const key of STEM_ORDER) for (const [k, v] of Object.entries(ui.contents[key] || {})) if (v && v.dad) out[k] = { rule: v.rule, traps: v.dad.traps };
  return out;
}

// ── 사다리

function renderLadder(state) {
  const m = clearMain();
  ui.daily = null; // 사다리로 나오면 ☀️ 흐름은 끝
  if (ui.chal) endChal(); // 🎯 도전 문제도 — 사다리로 나오는 길은 전부 여기를 지난다 (⏳ 예외 끄기)
  endPuzzle(); // 🧩 수학 퍼즐 판도 (v296)
  endDetect(); // 🕵️ 나옹의 숙제 판도 (v299 — 처음 답은 이미 저장했다)
  endPoke(); // 🐾 포켓몬 수학 판도 (v364 — 끝내기 전이면 저장도 보상도 없다)
  ui.battlePending = null; // 걸어 둔 배틀도 버린다 — 편 밖에서 갑자기 열리면 아이가 당황한다 (Codex 9차 #1)
  showHatchIfAny(); // 🐣 다른 화면(영어)에서 부화했는데 아직 못 본 것
  const today = todayKey();
  const rows = ladderOf(state, today, ui.stem);
  const due = dueIds(state, today, ui.stem);

  // 🏠 첫 화면 (v475 시안 「추천대로」) — ☀️ 큰 카드 → 🎈 골라서 풀기 작은 칸 → 📌 오늘 더 해 볼 것(있을 때만) → 📒 접는 칸(🎯 도전 · 💎 스페셜) · 그 아래 🧗 사다리 카드
  //   보상 규칙·사다리 칸·「📬를 읽어야 ☀️가 열린다」는 그대로 — 보이는 모양만 (아는 칸 수·전체 칸 수·남은 수는 쓰지 않는다 · v260)
  const head = el('section', 'math-card mh-home');
  // 📬 아빠의 답장 — 맨 위, 읽어야 ☀️가 열린다 (아버님 결정 2026-09-21: 수학 전체는 안 막고 ☀️만)
  const unread = unreadAsks(state);
  if (unread.length) {
    const ab = el('button', 'btn btn-primary btn-big-wide math-reply-btn', `📬 아빠의 답장 ${unread.length}개가 왔어요 — 먼저 읽어요`);
    ab.type = 'button';
    ab.addEventListener('click', () => renderReply(unread[0]));
    head.appendChild(ab);
  }
  // 🎯 미룬 던지기 — 후보 그림을 받는 사이 나갔거나 그림이 없었던 몬스터볼 (레코드 pend). 던질 때마다 하나씩 빠진다
  const pend = pendingThrows(state);
  if (pend > 0) {
    const pb = el('button', 'btn btn-accent btn-big-wide math-pend-btn', `🎯 받은 몬스터볼 ${pend}개가 남았어요 — 던지기`);
    pb.type = 'button';
    pb.addEventListener('click', () => {
      pb.disabled = true;
      pb.textContent = '🎯 포켓몬을 부르는 중…'; // 그림을 받느라 몇 초 걸릴 수 있다 — 눌렸다는 걸 먼저 보여 준다
      runCatches(pend, {
        g: null, c: 0, run: ui.run,
        onStop: (why) => { ui.pendNote = PEND_NOTE[why] || PEND_NOTE.error; },
        onAll: () => { if (ui.state) renderLadder(ui.state); },
      });
    }); // 끝나면 사다리를 새로 그린다 (버튼은 그때까지 잠금)
    head.appendChild(pb);
    if (ui.pendNote) { head.appendChild(el('p', 'math-note math-pend-note', ui.pendNote)); ui.pendNote = null; } // 한 번만 보여 준다
  }
  // ☀️ 오늘의 수학 — 큰 카드 하나: 오늘 할 것(개념 편 하나 → 🎲 섞어 풀기). 아이가 쉬운 것만 고르지 않게 맨 위에 (2026-09-21 ④)
  const preview = dailyPlan(state, today, ui.stem, 0);
  const sun = preview.roundId || preview.mix.length;
  if (sun) head.appendChild(sunCard(state, preview, today, unread.length > 0));
  // 🎈 골라서 풀기 — ⚡ 3문제 한 판(v354) · 🐾 포켓몬 수학(v364) · 🧩 수학 퍼즐(v296) · 🕵️ 나옹의 숙제(v299) — 규칙 줄은 각 놀이 첫 화면 맨 위로
  head.appendChild(tilesEl([quickButton(state, today), pokeButton(puzzleCtx()), puzzleButton(puzzleCtx()), detectButton(detectCtx())]));
  if (sun) {
    const tk = el('div', 'mh-ticket');
    head.appendChild(tk);
    ticketNote(state, null).then((t) => { if (t && tk.isConnected) tk.appendChild(t); }); // 🎟️ 다음 영상까지 — 수학도 같은 막대를 채운다
  }
  // 📌 오늘 더 해 볼 것 — 있을 때만 얇은 줄 (단추 뒤에 붙던 시험 보는 듯한 꼬리말은 뺌 · 남은 수는 쓰지 않는다 v260)
  const more = el('div', 'mh-more');
  const moreHead = el('div', 'mh-label', '📌 오늘 더 해 볼 것');
  more.appendChild(moreHead);
  let moreN = 0;
  const arrow = (b) => { const go = el('span', 'mh-row-go', '›'); go.setAttribute('aria-hidden', 'true'); b.appendChild(go); return b; };
  const row = (cls, text, onClick) => {
    const b = el('button', `mh-row ${cls}`);
    b.type = 'button';
    b.appendChild(el('span', '', text));
    arrow(b);
    b.addEventListener('click', onClick);
    more.appendChild(b);
    moreN += 1;
  };
  // ❓ 아빠 답을 기다리는 질문 · 😄 이해했는데 아직 안 풀어 본 문제
  const waiting = openAsks(state).length;
  const tryable = ((state && state.asks) || []).filter((x) => x && x.status === 'understood');
  if (tryable.length) row('math-ask-try-btn', `🔁 아빠 답장 문제 풀어보기 — 맞히면 ⚡${ASK_REWARD.xp}`, () => guardStart('math', () => startAskTry(tryable[0]))); // 남은 수는 쓰지 않는다 (v260 Codex 71차 #1)
  if (due.length) row('math-review-btn', '🔁 오늘 다시 확인하기', () => guardStart('math', () => startRound(due[0], 'review')));
  // 🤔 오답 노트 회차 — 어제 이전에 틀린 유형만 (개념 일정과 따로). 오늘 틀린 건 그 개념을 다시 열면 끼어 든다. 이 줄기의 것만
  const notesDue = stemNotes(state, today, ui.stem);
  if (notesDue.length) row('math-notes-btn', '🤔 틀렸던 유형 다시 풀기', () => guardStart('math', () => startNotesRound(notesDue)));
  // 📚 실패가 많은 옛 분수 칸 → 그림으로 한 장씩 배우는 줄기로 잇기 (v257)
  for (const bo of bridgeOffers(state, today, ui.stem)) {
    more.appendChild(el('p', 'math-note math-bridge-note', `📚 ${bo.from.map((id) => nameOf(id)).join(' · ')} — 어렵다면 그림으로 한 장씩 배우는 줄기가 있어요`));
    const bb = bridgeBtn(state, bo.key, '그림으로 다시 배우기');
    bb.className = 'mh-row math-bridge-btn'; // 다른 줄과 같은 얇은 줄로 (결과 카드의 📚 단추는 그대로 큰 단추)
    more.appendChild(arrow(bb));
    moreN += 1;
  }
  if (waiting) more.appendChild(el('p', 'math-note', `❓ 아빠 답을 기다리는 질문 ${waiting}개`));
  if (!notesDue.length && countNotes(state, today).all) more.appendChild(el('p', 'math-note', '🤔 오늘 틀린 유형은 내일부터 다시 풀 수 있어요.'));
  if (!moreN) moreHead.remove(); // 할 것이 없으면 머리 없이 안내 글만
  if (more.children.length) head.appendChild(more);
  head.appendChild(foldEl(state, true)); // 📒 🎯 도전 문제 · 💎 스페셜 문제 — 접어 둔다 (아버님 「추천대로」: 🎯도 💎와 같은 칸)
  m.appendChild(head);

  // 🧗 개념 사다리 — 줄기 이름 · 🌳 다른 줄기는 이 카드 머리로 (v475)
  const lad = el('section', 'math-card math-strand');
  const eye = el('div', 'math-eyebrow math-eyebrow-row');
  eye.appendChild(el('span', '', `${S().code}. ${S().label} · ${S().range}`));
  const sw = el('button', 'btn btn-small math-stem-switch', '🌳 다른 줄기');
  sw.type = 'button';
  sw.addEventListener('click', () => renderStemPicker(state));
  eye.appendChild(sw);
  lad.appendChild(eye);
  lad.appendChild(el('h2', '', '🧗 개념 사다리')); // (🪜는 Emoji 13이라 태블릿에서 깨짐 → 🧗 · v436) // 아는 칸 수·전체 칸 수는 쓰지 않는다 (v260 — 🌳 줄기 고르기와 같은 까닭)
  // 🥚 2칸 잠금이 걸린 날 — 새 칸이 왜 안 열리는지, 그동안 무엇을 할 수 있는지 (③)
  const wn = waitNote(rows);
  if (wn) lad.appendChild(el('p', 'math-wait-note', wn));

  const list = el('ul', 'math-ladder');
  for (const r of rows) {
    const li = el('li', `math-rung ${r.state}${r.due ? ' due' : ''}${r.crowned ? ' crowned' : ''}`);
    const btn = el('button', 'math-rung-btn');
    btn.type = 'button';
    btn.appendChild(el('span', 'math-rung-icon', r.icon));
    const body = el('span', 'math-rung-body');
    body.appendChild(el('span', 'math-rung-name', r.name));
    // 🥚 배우는 중 → 🐣 안다 (2026-10-01 ②) + 언제 확인하고 그때 🔷를 받는지 (③) — 문구 규칙은 mathprog.rungSub
    // 🤔 다시 볼 유형은 있다는 것만 — 몇 개인지는 쓰지 않는다(v260 Codex 71차 #1) · 👑까지 N번은 상을 향한 진행이라 그대로(아버님)
    body.appendChild(el('span', 'math-rung-sub', `${gradeLabel(r.grade)} · ${rungSub(r)}${r.notes ? ' · 🤔 다시 볼 유형 있어요' : ''}`));
    btn.appendChild(body);
    if (r.state === 'locked' || r.state === 'wait') btn.disabled = true;
    else btn.addEventListener('click', () => guardStart('math', () => startRound(r.id, r.state === 'done' ? (r.due ? 'review' : 'practice') : 'learn')));
    li.appendChild(btn);
    list.appendChild(li);
  }
  lad.appendChild(list);
  lad.appendChild(el('p', 'math-note', '🥚 배운 날 맞힌 칸은 "배우는 중"이에요. 다음 날 또 맞히면 🐣 "안다", 며칠에 걸쳐 다섯 번 맞히면 👑 "이해 완료"예요.'));
  m.appendChild(lad);
}

/**
 * ☀️ 오늘의 수학 큰 카드 (v475 시안 「추천대로」) — 파트너 그림 + 날마다 바뀌는 말풍선 · 오늘 할 것 한 줄 · 작은 칩(⏰ · ✨ 보너스 · 🥚 알) · 단추.
 * 단추는 예전 ☀️ 단추 그대로 — 📬 답장을 읽어야 열리고, 완주한 날은 한 번 더 (규칙·보상은 바뀌지 않는다)
 * @param {boolean} locked 📬 안 읽은 답장이 있다
 */
function sunCard(state, preview, today, locked) {
  const dn = dailyDone(state, today);
  const card = el('div', `mh-sun${dn ? ' is-done' : ''}`);
  const pic = el('div', 'mh-sun-pic'); // 파트너 그림 — 없거나 못 받으면 비어서 ☀️가 보인다(CSS :empty)
  const pal = joyPal();
  if (pal) pic.appendChild(monFigure('mh-pal', pal));
  card.appendChild(pic);
  const body = el('div', 'mh-sun-body');
  body.appendChild(el('div', 'mh-say', homeSay({ day: today, done: dn, unread: locked, comeback: !!preview.comeback })));
  body.appendChild(el('h2', 'mh-sun-title', dn ? '☀️ 오늘의 수학 완주 ✅' : '☀️ 오늘의 수학'));
  const parts = [];
  if (preview.roundId) parts.push(sunRoundLine(preview));
  else if (preview.waiting) parts.push('🥚 오늘 배운 건 다음 날 확인해요'); // "그때 새 칸이 열려요"는 🥚가 셋이면 거짓이다 — 잠금 안내는 사다리 위 배너가 (Codex 20차 #6)
  if (preview.mix.length) parts.push(`🎲 배운 것 섞어 풀기 ${preview.mix.length}문제`);
  body.appendChild(el('p', 'mh-sun-sub', parts.join(' → ')));
  const chips = el('div', 'mh-chips');
  if (lateOn(state, preview, today)) chips.appendChild(el('span', 'mh-chip', `⏰ 통과하면 💰+${LATE.coin}`));
  // ✨ 오늘의 보너스 — 홈 카드와 같은 것 (v421 sunPrizeOf · 받았으면 받았다고 · 기회가 지났으면 내일)
  const sp = sunPrizeOf(state, today);
  chips.appendChild(el('span', `mh-chip mh-chip-bonus${sp.won || !sp.left ? ' got' : ''}`, bonusChip(sp, bonusText(dailyBonus(today)))));
  const egg = eggFor('math');
  if (egg) { const pg = eggProgress(egg); chips.appendChild(el('span', 'mh-chip', `🥚 수학 알 ${pg.done}/${pg.need}일`)); } // 상을 향한 진행이라 그대로 · 「며칠 더」는 뺌
  body.appendChild(chips);
  const db = el('button', 'btn mh-sun-go math-daily-btn', locked ? '📬 답장을 읽으면 열려요' : dn ? '한 번 더!' : '시작!'); // v331 「— 한 번에 다 하기」는 무거워 보였다
  db.type = 'button';
  if (locked) db.disabled = true; // 📬를 읽으면 열린다
  db.addEventListener('click', () => guardStart('math', () => startDaily('ladder')));
  body.appendChild(db);
  card.appendChild(body);
  return card;
}

/** 🎈 골라서 풀기 — 작은 칸 그물 (없는 칸은 뺀다 · 🕵️는 원고를 받은 뒤 들어온다) */
function tilesEl(tiles) {
  const box = el('div', 'mh-pick');
  box.appendChild(el('div', 'mh-label', '🎈 골라서 풀기'));
  const grid = el('div', 'mh-tiles');
  for (const t of tiles) if (t) grid.appendChild(t);
  box.appendChild(grid);
  return box;
}

/**
 * 📒 접는 칸 (v475 시안 「추천대로」 — 🎯 도전 문제도 💎와 같은 칸) — 접힌 줄엔 단원 그림·🏅 모은 배지만 · 열어 둔 것은 이 창에서 기억(ui.fold) ·
 * 여는 것은 📤에만 센다(접어서 문제집 숙제를 덜 누르는지 보려고)
 * @param {boolean} withSpecial 💎 스페셜·배지까지 (🌳 줄기 고르기는 🎯만 — 자료를 못 받으면 접는 칸을 안 보인다)
 */
function foldEl(state, withSpecial) {
  const box = el('div', 'mh-fold');
  const t = el('button', 'mh-fold-btn');
  t.type = 'button';
  t.appendChild(el('span', 'mh-fold-title', withSpecial ? '📒 문제집 도전 · 💎 스페셜 문제' : '📒 문제집 도전'));
  const side = el('span', 'mh-fold-side');
  const units = el('span', 'mh-fold-units');
  side.appendChild(units);
  if (withSpecial) side.appendChild(el('span', 'mh-fold-badges', `🏅 ${badgesOf(state, BADGE_NEED).length}/${SP_KINDS.length}`));
  const chev = el('span', 'mh-fold-chev');
  chev.setAttribute('aria-hidden', 'true');
  side.appendChild(chev);
  t.appendChild(side);
  const body = el('div', 'mh-fold-body');
  body.id = 'math-fold-body';
  t.setAttribute('aria-controls', body.id);
  if (!withSpecial) box.hidden = true;
  addChalButtons(body, (sets) => {
    units.textContent = [...new Set(sets.map((x) => x.emoji).filter(Boolean))].join(' ');
    if (sets.length) box.hidden = false;
  });
  if (withSpecial) specialEl(state, body);
  const show = () => {
    body.hidden = !ui.fold;
    t.setAttribute('aria-expanded', String(ui.fold));
    chev.textContent = ui.fold ? '▴' : '▾';
    box.classList.toggle('is-open', ui.fold);
  };
  t.addEventListener('click', () => {
    ui.fold = !ui.fold;
    if (ui.fold) noteSun({ mathFolds: 1 }); // 📤 📒 연 수 (v475)
    show();
  });
  show();
  box.appendChild(t);
  box.appendChild(body);
  return box;
}

/** 💎 스페셜 문제 — 문제집에서 뽑은 "한 번 더 생각하는" 문제. 아이가 원할 때 누른다 (아버님 결정 2026-09-26) · v475부터 📒 접는 칸 안 */
function specialEl(state, box) {
  const sb = el('button', 'btn btn-big-wide math-special-btn', `💎 스페셜 문제 ${SPECIAL_N}개 — 한 번 더 생각해서 🏅 배지 모으기`);
  sb.type = 'button';
  sb.addEventListener('click', () => guardStart('math', () => startSpecial()));
  box.appendChild(sb);
  box.appendChild(el('p', 'math-note math-special-note', specialNote(state)));
  // 🏅 모은 배지 줄 — 받은 것은 색, 아직인 것은 흐리게 (몇 번 남았는지도)
  const bar = el('div', 'math-badges');
  const got = badgesOf(state, BADGE_NEED);
  for (const k of SP_KINDS) {
    const has = got.includes(k.id);
    const chip = el('span', `math-badge${has ? ' on' : ''}`, `${k.badge} ${k.ko}`);
    chip.title = has ? `${k.gym} — 받았어요` : `${k.gym} — ${spPass(state, k.id)}/${BADGE_NEED}`;
    if (!has) chip.appendChild(el('b', 'n', ` ${spPass(state, k.id)}/${BADGE_NEED}`));
    bar.appendChild(chip);
  }
  box.appendChild(bar);
}

// ── 개념 한 편

/**
 * @param {'learn'|'review'|'practice'} mode learn: 처음 배움(📖 먼저) / review: 오늘 복습 / practice: 이미 아는 것 다시 풀기(보상 작게)
 */
/**
 * @param {'learn'|'review'|'practice'} mode
 * @param {{again?:boolean}} [o] again: 방금 틀려서 한 번 더 — 📖 이야기를 통째로 다시 보이지 않고 되짚기 카드로
 */
/** 편을 지금 자리로 다시 그린다 — 🎒·📊에 다녀왔을 때 · ⛺ 세워 둔 편을 이어 갈 때 (v377에서 함께 씀) */
function redrawRound(r) {
  if (r.phase === 'story') renderStory(r.id, r.seed);
  else if (r.phase === 'lesson') renderLesson(r.id, r.seed, r.page || 0);
  else if (r.phase === 'retry') renderRetry(r.id, r.wrong || []);
  else if (r.twin) renderTwin(true);
  else if (r.at >= r.qs.length) finishRound(); // 다 풀고 저장이 실패한 상태 — 다시 저장 (Codex 2차 #2: 문항 없는 자리를 그리다 죽었다)
  else renderQuestion(r.answered); // 답한 뒤였으면 풀이·버튼까지 그대로 (채점은 안 한다)
}

function startRound(id, mode, o = {}) {
  // ⛺ 같은 날 같은 칸을 세워 두었으면 그 편을 그 자리에서 이어 간다 (v377) · 다른 칸이면 세워 둔 편은 그만둠으로
  const pk = ui.parked;
  if (pk && pk.id === id && pk.day === todayKey() && !o.again) {
    ui.parked = null;
    ui.round = pk;
    holdRoundLock(pk.rid);
    ui.run++;
    redrawRound(pk);
    return;
  }
  dropParked();
  const seed = (Date.now() % 1000000) | 0;
  const recent = ui.recent[id] || [];
  // 🤔 오답 노트: 지난번에 틀린 유형이 있으면 그 유형을 한 문제 끼운다 (want) — 맞히면 노트에서 지워진다
  const note = nextNote(ui.state, id);
  let qs = G().makeRound(id, seed, { ...optsFor(), recent, ...(note && note.key ? { want: { k: note.k, key: note.key } } : {}) });
  if (note) for (const q of qs) if (q.key === note.key) q.fromNote = true;
  // 🔁 확인 편은 4문항까지 — 같은 개념·같은 수준, 다른 틀부터 (2026-10-01 ②: 일곱 줄기는 한 편이 ①②뿐이라 확인이 두 문제였다)
  if (mode === 'review') {
    const seen = [...recent, ...qs.map((q) => q.key).filter(Boolean)];
    qs = widenRound(qs, (t) => G().makeRound(id, seed + t * 104729, { ...optsFor(), recent: seen }));
  }
  ui.recent[id] = [...recent, ...qs.map((q) => q.key).filter(Boolean)].slice(-RECENT_KEEP);
  // 처음 배우는 줄기(S().lesson)는 📖 이야기 대신 📚 단계식 배움 — 한 장씩 확인하며 간다
  const first = S().lesson ? 'lesson' : 'story';
  // 🔁⏹ rid: 이 편의 번호(일지·푸는 중 기록이 같은 편을 알아본다) · day: 시작한 날(자정을 넘겨도 그날 편) · rep: 그날 몇 번째 편인지 — 첫 문항 위에 미리 (v250)
  const day = todayKey();
  // 편 번호 = 시각 × 1000 + 무작위 세 자리 — 두 기기·두 창이 같은 밀리초에 열어도 안 겹치게, 이 창 안에서는 늘 커지게 (Codex 62차 #3)
  ui.lastRid = Math.max(Date.now() * 1000 + Math.floor(Math.random() * 1000), (ui.lastRid || 0) + 1);
  const rep = repeatNote(ui.state, id, day);
  // 💪 오늘 확인 차례인 칸이면 그 그림(🐥 등) — 한 번 틀렸을 때 "비슷한 문제를 맞히면 🐥 그대로"를 보인다 (v262)
  //    다른 창이 이 칸 확인 편에서 이미 틀린 채 풀고 있으면 이 편은 연습이라 안 보인다 (Codex 73차 #2)
  //    🌱 쉬는 칸은 확인 편이 아니라 연습 (v301 — applyRound와 같은 판정)
  const keep = rivalWrong(ui.state, id, ui.lastRid) ? null : reviewKeep(ui.state && ui.state.concepts && ui.state.concepts[id], day, isResting(ui.state, id));
  ui.round = { id, mode, qs, at: 0, correct: 0, missTags: [], answers: [], answered: false, seed, page: 0, phase: o.again ? 'retry' : mode === 'learn' ? first : 'q', wrong: o.again ? (o.wrong || []) : [], rid: ui.lastRid, day, rep, keep };
  for (const k of Object.keys(ui.locks)) if (Number(k) !== ui.lastRid) releaseRoundLock(k); // 앞 편 잠금은 놓고
  holdRoundLock(ui.lastRid); // 🔒 이 편은 이 창이 푼다 — 다른 창이 그만둠으로 닫지 않게
  if (o.again) renderRetry(id, o.wrong || []);
  else if (mode === 'learn') { if (S().lesson) renderLesson(id, seed, 0); else renderStory(id, seed); }
  else renderQuestion();
}

/**
 * 🤔 오답 노트 회차 — 노트마다 그 유형 한 문제(계산은 숫자만 다른 쌍둥이, ③⭐는 같은 문항). 개념 통과·👑은 안 건드린다.
 * 맞히면 노트에서 지워지고, 틀리면 내일 이후에 다시 나온다.
 */

// ───────────────────── 🎯 도전 문제 (2026-09-28, 엄마 요청) ─────────────────────
// 문제집에 있는 **그 문제**를 그대로 푼다. 줄기·개념 진도와 상관없이 언제든 열린다.
// ⏳ 하루 시간 제한에는 **안 들어간다** — 문제집 숙제라 제한 밖(아버님 결정)

/** 문제집 자료 — 한 번 받아 두고 계속 쓴다 (못 받으면 버튼을 안 보여 준다) */
async function loadChal() {
  if (ui.chalData !== undefined) return ui.chalData;
  try {
    const res = await fetch('./coach/math/challenge.json');
    ui.chalData = res.ok ? await res.json() : null;
  } catch { ui.chalData = null; }
  return ui.chalData;
}

/**
 * 🎯 도전 문제 버튼 — **줄기 고르기 화면과 사다리 둘 다**에 붙인다.
 * 아버님: "어떤 과정과 상관없이" — 줄기를 아직 안 골랐어도 문제집 숙제는 할 수 있어야 한다.
 * 자료를 못 받으면(오프라인 첫 실행 등) 아무것도 안 그린다 — 눌러도 안 열리는 버튼보다 낫다.
 */
function addChalButtons(box, onSets = null) {
  const slot = el('div', 'math-chal-slot');
  box.appendChild(slot);
  loadChal().then((data) => {
    if (!data || !slot.isConnected) return;   // 그 사이 화면이 바뀌었으면 그만 (id 대신 이 자리를 직접 본다)
    slot.innerHTML = '';
    if (onSets) onSets(setsOf(data)); // 📒 접는 칸 머리에 단원 그림 (v475)
    for (const set of setsOf(data)) {
      const cleared = setCleared(ui.state, set);
      const b = el('button', `btn btn-big-wide math-chal-btn${cleared ? ' is-done' : ''}`, `🎯 도전 문제 — ${set.emoji || ''} ${set.unit}`);
      b.type = 'button';
      b.addEventListener('click', () => startChal(set));   // ⏳ 제한 밖이라 guardStart를 지나지 않는다
      slot.appendChild(b);
      // 레벨·쪽수는 문제를 열면 보인다 — 고르는 줄에는 진행만 (v473 · 시험지 말투를 덜기)
      slot.appendChild(el('p', 'math-note math-chal-note', cleared ? '🏅 다 풀었어요' : chalNote(ui.state, set)));
    }
  }).catch(() => {});
}

function startChal(set) {
  const items = nextItems(set, ui.state, CHAL_N);
  if (!items.length) { renderLadder(ui.state); return; }
  // seed: 🔀 보기 차례(회차마다 바뀌고 🎒에 다녀와도 그대로) · again: 🔁 틀렸던 문제 · todo: 회차를 열 때 못 맞힌 문제 (v247)
  ui.chal = { set, items, at: 0, answers: [], results: [], phase: 'q', seed: Date.now() % 2147483647, again: items.map((it) => chalMissed(ui.state, set.id, it.no)), todo: items.map((it) => !chalSolved(ui.state, set.id, it.no)) };
  setExempt(true);   // ⏳ 도전 문제를 푸는 동안은 시간을 안 센다
  renderChalQ();
}

/** 도전 문제를 닫을 때는 **반드시** 시간 재기를 되돌린다 (안 그러면 수학 시간이 영영 안 센다) */
function endChal() {
  ui.chal = null;
  setExempt(false);
}

function renderChalQ() {
  const c = ui.chal;
  if (!c) { renderLadder(ui.state); return; }
  const item = c.items[c.at];
  const m = clearMain();

  const card = el('section', 'math-card math-q chal-q');
  const eye = el('div', 'math-eyebrow');
  eye.textContent = `🎯 도전 문제 · ${c.set.unit} · ${c.at + 1} / ${c.items.length}${c.again && c.again[c.at] ? ' · 🔁 틀렸던 문제' : ''}`;
  card.appendChild(eye);

  const head = el('div', 'chal-head');
  head.appendChild(el('span', 'chal-no', `${item.no}`));
  if (item.badge) head.appendChild(el('span', 'chal-badge', item.badge));
  head.appendChild(el('span', 'chal-book', `${c.set.pages}`));
  card.appendChild(head);

  if (item.lead) card.appendChild(el('p', 'chal-lead', item.lead)); // [01~05] 어느 가게에서 … — 문제집의 묶음 안내
  card.appendChild(el('p', 'math-qtext chal-qtext', item.q));

  const fig = figureEl(item.fig);
  if (fig) card.appendChild(fig);

  // 답칸 (문제에 따라 하나 또는 둘)
  const ins = [];
  const done = el('button', 'btn btn-primary btn-big-wide chal-ok', '확인');
  done.type = 'button';
  const refresh = () => { done.disabled = !ins.every((x) => x.filled()); };
  item.parts.forEach((p, i) => {
    // 🔀 문장·수 보기는 회차마다 차례를 섞는다 (v247 — 보기 자리 외우기·"1번부터 차례로"가 안 통하게)
    const w = inputEl(Array.isArray(p.choices) ? { ...p, choices: shuffleChoices(p, (c.seed || 0) + item.no * 7919 + i * 104729) } : p, refresh);
    ins.push(w);
    card.appendChild(w.el);
  });
  if (item.write) card.appendChild(el('p', 'math-note chal-write', `✍️ ${item.write}`));

  done.addEventListener('click', () => answerChal(ins.map((x) => x.value())));
  card.appendChild(done);
  refresh();

  const out = el('button', 'btn chal-quit', '← 그만하고 사다리로');
  out.type = 'button';
  // 그만둬도 이미 낸 답은 저장이 끝난 뒤에야 다음 문제가 열렸다(v247, Codex 59차 #1) — ui.state가 이미 그 진도다
  out.addEventListener('click', () => { endChal(); renderLadder(ui.state); });
  card.appendChild(out);

  m.appendChild(card);
}

/**
 * 🎒·📊에서 돌아왔을 때 — 답하기 전이면 그 문제를 다시(찍다 만 점은 다시 찍는다), 답한 뒤면 정답 화면을 **채점 없이** 다시.
 * 저장 중이면 기다린다(끝나면 finishChal이 결과를 그린다).
 */
function resumeChal() {
  const c = ui.chal;
  if (!c) { renderLadder(ui.state); return; }
  // saving: 회차 끝 저장 중 · saving1: 고른 답 저장 중 — 끝나면 그쪽이 이어서 그린다 / unsaved·unsavedEnd: 저장 실패 → 💾 다시 저장
  if (c.phase === 'saving' || c.phase === 'saving1') { const m = clearMain(); m.appendChild(el('p', 'math-loading', '기록하는 중…')); return; }
  if (c.phase === 'unsaved') renderChalUnsaved();
  else if (c.phase === 'unsavedEnd') renderChalEndFail();
  else if (c.phase === 'a') renderChalA();
  else renderChalQ();
}

function answerChal(given) {
  const c = ui.chal;
  if (!c || c.phase !== 'q') return;
  const item = c.items[c.at];
  const r = checkItem(item, given);
  c.answers.push(given);
  c.results.push({ no: item.no, ok: r.ok, saved: false });
  saveChalAnswer(c);
}

/**
 * ★ v247 고른 답을 **저장한 뒤에** 정답을 보여 준다 (Codex 59차 #1) — 회차 끝에만 적으면 틀린 답과 정답을 본 뒤 그만두고
 *   다시 열어 ✨ 보너스를 받을 수 있었고, 저장보다 정답을 먼저 보여 주면 저장이 끝나기 전에 앱을 닫는 틈이 남는다.
 *   문제 보상(처음 맞힘)·🏅 단원 완주도 여기서 — ✨ 회차 보너스만 회차 끝(finishChal). 소리도 저장 뒤에(맞고 틀림이 먼저 새지 않게)
 */
async function saveChalAnswer(c) {
  const res = c.results[c.at];
  if (!res || res.saved) return;
  c.phase = 'saving1';
  const m = clearMain();
  m.appendChild(el('p', 'math-loading', '기록하는 중…'));
  const set = c.set;
  const rf = rfPending.slice(); // 🔍 못 적은 첫 선택도 함께 (Codex 64차)
  const saved = await commitChalRound((s) => {
    applyReviewFirsts(s, rf);
    const result = applyChalAnswer(s, set.id, res.no, res.ok, set);
    const reward = chalReward({ fresh: result.fresh ? 1 : 0, coin: result.coin, clean: 0, n: CHAL_N, firstClear: result.firstClear, setN: (set.items || []).length }); // 💰 난이도별 (v252)
    return { result, reward };
  });
  if (saved.ok) dropRfPending(rf);
  if (ui.chal !== c) return; // 그 사이 홈으로 나갔다 — 저장은 진도에 남았고, 화면은 그쪽 것 (Codex 59차 #3)
  if (!saved.ok) { c.phase = 'unsaved'; renderChalUnsaved(); return; }
  Object.assign(res, { saved: true, clean: saved.result.clean, first: !!saved.result.first, reward: saved.reward, level: saved.level });
  ui.state = saved.math;
  updateChip();
  c.phase = 'a';
  try { if (res.ok) sfx.ding(); else sfx.wrong(); } catch { /* 소리는 없어도 */ }
  renderChalA();
}

/** 고른 답을 저장하지 못했다 — 답은 그대로 두고 💾 다시 저장 (정답은 아직 안 보여 준다) */
function renderChalUnsaved() {
  const c = ui.chal;
  if (!c) { renderLadder(ui.state); return; }
  const m = clearMain();
  const card = el('section', 'math-card');
  card.appendChild(el('h2', '', '앗, 기록을 저장하지 못했어요'));
  card.appendChild(el('p', 'math-p', '고른 답은 그대로 있어요. 한 번 더 눌러 주세요.'));
  const retry = el('button', 'btn btn-primary btn-big-wide', '💾 다시 저장');
  retry.type = 'button';
  retry.addEventListener('click', () => { if (ui.chal === c && c.phase === 'unsaved') saveChalAnswer(c); });
  card.appendChild(retry);
  const out = el('button', 'btn chal-quit', '← 그만하고 사다리로');
  out.type = 'button';
  out.addEventListener('click', () => { endChal(); renderLadder(ui.state); });
  card.appendChild(out);
  m.appendChild(card);
}

/** 회차 끝 저장이 안 됐다 — 회차를 그대로 두고 💾 다시 저장 (푼 답은 고른 순간 저장돼 있다) */
function renderChalEndFail() {
  const c = ui.chal;
  if (!c) { renderLadder(ui.state); return; }
  const m = clearMain();
  const card = el('section', 'math-card');
  card.appendChild(el('h2', '', '앗, 기록을 저장하지 못했어요'));
  card.appendChild(el('p', 'math-p', '푼 답은 저장돼 있어요. 이번 회차를 마치려면 한 번 더 눌러 주세요.'));
  const retry = el('button', 'btn btn-primary btn-big-wide', '💾 다시 저장');
  retry.type = 'button';
  retry.addEventListener('click', () => { if (ui.chal === c && c.phase === 'unsavedEnd') finishChal(); });
  card.appendChild(retry);
  const out = el('button', 'btn chal-quit', '사다리로');
  out.type = 'button';
  out.addEventListener('click', () => { endChal(); renderLadder(ui.state); });
  card.appendChild(out);
  m.appendChild(card);
}

/** 답한 뒤 화면의 "얻은 것" 한 줄 (고른 답의 저장이 끝난 뒤라 이미 안다) */
function chalGainText(res) {
  const rw = res && res.reward;
  const bits = [];
  if (rw && (rw.xp || rw.coin)) bits.push(`+⚡ ${rw.xp} 💰 ${rw.coin}`);
  if (rw && rw.set) bits.push(`🏅 단원을 다 풀었어요!${rw.ball ? ' 🌟 황금 몬스터볼' : ''}`);
  return bits.join(' · ');
}

/** 답한 뒤 화면 — 채점 결과는 c.results에서 읽는다 (돌아와서 다시 그려도 두 번 채점하지 않게) */
function renderChalA() {
  const c = ui.chal;
  if (!c) { renderLadder(ui.state); return; }
  const item = c.items[c.at];
  const r = c.results[c.at] || { ok: false };

  const m = clearMain();
  const card = el('section', `math-card chal-a ${r.ok ? 'is-ok' : 'is-no'}`);
  card.appendChild(el('div', 'chal-mark', r.ok ? '⭕' : '❌'));
  card.appendChild(el('h2', 'chal-verdict', r.ok ? '맞았어요!' : '아쉬워요'));
  const gain = chalGainText(r);
  if (gain) card.appendChild(el('p', 'chal-gain', gain));
  if (!r.ok && c.todo && c.todo[c.at]) card.appendChild(el('p', 'math-note chal-later', '🔁 이 문제는 나중에 다시 나와요 — 풀이를 잘 읽어 두세요'));

  // 정답 보여 주기 — 틀렸으면 꼭, 맞았어도 확인용으로 한 줄
  const ansRow = el('div', 'chal-answer');
  item.parts.forEach((p, i) => {
    // ✍️ 꺾은선그래프로 나타내기 — 답은 글(0.6, 0.7, …)이 아니라 정답 그래프로
    if (p.input === 'plot') { ansRow.appendChild(el('div', 'chal-answer-row', '답: 이렇게 찍고 이어요')); const g = figureEl({ kind: 'chart', title: p.title, spec: p.chart }); if (g) ansRow.appendChild(g); return; }
    const want = Array.isArray(p.answer) ? p.answer.join(', ') : String(p.answer);
    ansRow.appendChild(el('div', 'chal-answer-row', `${p.label ? p.label + ' ' : ''}답: ${want}${p.unit ? ' ' + p.unit : ''}`));
  });
  card.appendChild(ansRow);
  // 🎯 v246 — 답 그림(대각선을 그은 다각형) · 💡 핵심 개념 한 줄 · 풀이 · 고른 보기마다 까닭(틀린 보기 · 빠뜨린 보기 · ㉠~㉣처럼 모두)
  const ansFig = item.ansFig ? figureEl(item.ansFig) : null;
  if (ansFig) card.appendChild(ansFig);
  const given = c.answers[c.at];
  // 📖 v248 틀렸으면 — 🔍 내 답은 왜 틀렸을까(고를 수 있는 칸만) → 💡·풀이·보기 까닭을 한 줄씩. 다 열어야 다음 문제 (점수·보상은 그대로)
  const qz = r.ok ? null : chalQuiz(item, given, (c.seed || 0) + item.no * 31);
  let reveal = null;
  if (qz) {
    card.appendChild(reviewQuizEl(qz, r, {
      title: '🔍 내 답은 왜 틀렸을까요? 골라 봐요',
      lead: el('p', 'chal-review-mine', `❌ ${qz.label ? `${qz.label} — ` : ''}내 답: ${qz.key}`),
      result: (box, t) => { box.appendChild(chalNoteRow({ t: qz.key, ok: false, picked: true, num: qz.num, note: t }, true)); },
      // 📊 첫 선택(v252) — 이 문제에 처음 낸 답일 때만, 한 번
      onFirst: (ok) => { if (r.first && !r.rf) { r.rf = 1; saveReviewFirst(c.set.id, item.no, qz.part, ok); } },
    }, () => { if (reveal) reveal.refresh(); }));
  }
  const units = []; // 📖 한 줄씩 열 줄 — 줄마다 함께 보일 요소
  if (item.idea) { const p = el('p', 'chal-idea', `💡 ${item.idea}`); card.appendChild(p); units.push([p]); }
  const whyBox = el('div', 'chal-why');
  splitLines(item.why).forEach((t, k) => { const p = el('p', 'chal-why-line', t); whyBox.appendChild(p); units.push(k ? [p] : [whyBox, p]); });
  if (whyBox.firstChild) card.appendChild(whyBox);
  // 🔍에서 고른 까닭은 거기서 이미 보였다 — 보기 까닭 줄에서는 뺀다
  const notes = item.parts.flatMap((p, i) => notesFor(p, Array.isArray(given) ? given[i] : given).map((n) => ({ ...n, part: i })))
    .filter((n) => !(qz && n.part === qz.part && n.picked && !n.ok));
  if (notes.length) {
    const box = el('div', 'chal-notes');
    notes.forEach((n, k) => { const row = chalNoteRow(n); box.appendChild(row); units.push(k ? [row] : [box, row]); });
    card.appendChild(box);
  }

  const next = el('button', 'btn btn-primary btn-big-wide', c.at + 1 < c.items.length ? '다음 문제 →' : '끝내기');
  next.type = 'button';
  next.addEventListener('click', () => {
    if (next.disabled) return;
    if (c.at + 1 < c.items.length) { c.at += 1; c.phase = 'q'; renderChalQ(); }
    else finishChal();
  });
  if (!r.ok) {
    reveal = lineReveal(units, r, () => !qz || !!r.rq);
    card.appendChild(reveal.say);
    if (!reveal.done) { card.appendChild(reveal.btn); next.disabled = true; }
    reveal.onDone = () => { next.disabled = false; focusQuiet(next); };
  }
  card.appendChild(next);
  m.appendChild(card);
}

/**
 * 🔍 아직 못 적은 첫 선택 — 누른 순간의 날·시각 그대로 들고 있다가 다음 🎯 답 저장·회차 끝 저장이 같은 트랜잭션에 함께 적는다 (Codex 64차).
 * 적히면 뺀다. 앱을 닫으면 사라진다(점수·보상과 상관없는 기록)
 */
const rfPending = [];
const dropRfPending = (list) => { for (const p of list) { const i = rfPending.indexOf(p); if (i >= 0) rfPending.splice(i, 1); } };

/**
 * 🔍 🎯 까닭 고르기 첫 선택을 적는다(v252, 노가다 탈출구 막기 5단계) — 📊에 "첫 선택 정답 3/4"로.
 * 답은 이미 저장됐고 점수·보상과 상관없는 기록이라 기다리지 않는다 — 못 적으면 rfPending에 남아 다음 저장 때 다시.
 * ui.state는 안 바꾼다 — 늦게 끝나면 그 사이 저장한 다음 문제의 진도를 옛것으로 덮는다(화면은 rf를 안 쓴다)
 */
function saveReviewFirst(setId, no, part, ok) {
  rfPending.push({ setId, no, part, ok: ok ? 1 : 0, day: todayKey(), t: Date.now() });
  const list = rfPending.slice();
  updateMath((s) => { applyReviewFirsts(s, list); }).then(() => dropRfPending(list), () => {});
}

/** 🎯 보기 까닭 한 줄 — ✔/✗ 보기 (내 답 · 빠뜨린 것 · 고른 것) — 까닭. got: 🔍에서 골라 맞힌 줄 */
function chalNoteRow(n, got = false) {
  const row = el('p', `chal-note ${n.ok ? 'is-ok' : 'is-no'}${got ? ' math-review-got' : ''}`);
  const tag = n.num ? ' (내 답)' : !n.picked && n.ok ? ' (빠뜨린 것)' : n.picked ? ' (고른 것)' : '';
  row.appendChild(el('b', '', `${got ? '🔍 ' : ''}${n.ok ? '✔' : '✗'} ${n.t}${tag}`));
  row.appendChild(document.createTextNode(` — ${n.note}`));
  return row;
}

async function finishChal() {
  const c = ui.chal;
  if (!c) return;
  const set = c.set;
  const results = c.results;
  const n = c.items.length;
  const correct = results.filter((r) => r.ok).length;
  if (c.phase === 'saving') return; // 두 번 누름
  c.phase = 'saving'; // 그 사이 🎒를 다녀오면 resumeChal이 "기록하는 중…"으로 기다린다

  const rf = rfPending.slice(); // 🔍 못 적은 첫 선택도 함께 (Codex 64차)
  const saved = await commitChalRound((s) => {
    applyReviewFirsts(s, rf);
    // 답은 고른 순간 이미 적혔다 — ✨ 회차 보너스는 처음 보는 문제를 첫 번에 맞힌 수(clean)로 (v247) · 저장 못 한 답이 있으면 여기서 적는다
    const result = applyChalRound(s, set.id, results, set);
    const reward = chalReward({ fresh: result.fresh, coin: result.coin, clean: result.clean, n, firstClear: result.firstClear, setN: (set.items || []).length }); // 작은 단원은 보너스를 줄인다 (v246) · 💰 난이도별 (v252)
    if (reward.throws) addPending(s, reward.throws);   // 🎯 던지기는 수학 진도 쪽 카운터
    return { result, reward };
  });
  if (saved.ok) dropRfPending(rf);
  // ★ 그 사이 홈으로 나가 새 회차를 열었으면 그 회차를 닫거나 덮어 그리지 않는다 (Codex 59차 #3) — 🎒·📊는 ui.chal이 그대로라 이어서 그린다
  if (ui.chal !== c) return;
  // ★ 저장이 안 되면 회차를 그대로 두고 💾 다시 저장 — 닫아 버리면 이미 맞힌 문제라 ✨ 보너스를 되찾을 길이 없다 (Codex 59차 #2)
  if (!saved.ok) { c.phase = 'unsavedEnd'; renderChalEndFail(); return; }
  endChal();
  ui.state = saved.math;
  updateChip(); // 맨 위 Lv·⚡·💰·🔷 — 저장은 됐는데 칩을 안 다시 그려 도전 문제를 푸는 내내 옛 숫자였다 (2026-10-01 헤드리스)
  const res = saved.result;
  // 이번 회차에서 얻은 것 = 답마다 고른 순간 받은 것 + 회차 끝에 받은 것(✨ 보너스 · 저장 못 했던 답) (v247)
  const got = [...results.filter((x) => x.saved && x.reward).map((x) => x.reward), saved.reward];
  const rw = got.reduce((a, b) => ({
    xp: a.xp + (b.xp || 0), coin: a.coin + (b.coin || 0), stone: a.stone + (b.stone || 0), throws: a.throws + (b.throws || 0),
    round: a.round || !!b.round, set: a.set || !!b.set, ball: a.ball || !!b.ball,
  }), { xp: 0, coin: 0, stone: 0, throws: 0, round: false, set: false, ball: false });
  const lvUp = [...results.map((x) => x.level), saved.level].filter((l) => l && l.leveledUp).map((l) => l.to);
  const retried = (c.again || []).filter(Boolean).length; // 🔁 틀렸던 문제가 이 회차에 몇 개

  const m = clearMain();
  const card = el('section', 'math-card chal-done');
  card.appendChild(el('h2', 'chal-verdict', `🎯 ${n}문제 중 ${correct}문제 맞았어요`));
  card.appendChild(el('p', 'math-note', `${set.unit} — ${res.solved}/${res.total}문제를 풀었어요`));

  if (rw.xp || rw.coin) {
    const g = el('div', 'chal-reward');
    g.appendChild(el('span', 'chal-reward-item', `⚡ ${rw.xp}`));
    g.appendChild(el('span', 'chal-reward-item', `💰 ${rw.coin}`));
    if (rw.stone) g.appendChild(el('span', 'chal-reward-item', `🔷 ${rw.stone}`));
    if (rw.throws) g.appendChild(el('span', 'chal-reward-item', `🎯 ${rw.throws}번`));
    card.appendChild(g);
  } else {
    // 하나도 못 맞힌 회차를 "이미 맞혔던 문제라"고 하던 것 (v246 헤드리스에서 봄)
    card.appendChild(el('p', 'math-note', correct === 0 ? '이번엔 맞힌 문제가 없어요 — 풀이를 다시 읽고 🎯 계속 풀기로 다시 해 봐요!' : '이미 맞혔던 문제라 보상은 없어요 — 연습은 언제든 좋아요!'));
  }
  if (rw.round) card.appendChild(el('p', 'chal-bonus', `✨ 처음 보는 ${n}문제를 한 번에 모두 맞혀서 보너스를 받았어요!`));
  // 다 맞혔는데 보너스가 없는 까닭을 말해 준다 — 틀렸던 문제가 섞인 회차 (v247)
  else if (correct === n && retried > 0 && (set.items || []).length >= CHAL_N) card.appendChild(el('p', 'math-note chal-retried', `🔁 틀렸던 문제 ${retried}개를 다시 맞혔어요! ✨ 회차 보너스는 처음 보는 문제를 한 번에 다 맞힐 때 나와요`));
  if (rw.set) card.appendChild(el('p', 'chal-bonus chal-bonus-big', `🏅 ${set.unit}을 다 풀었어요!${rw.ball ? ' 🌟 황금 몬스터볼을 받았어요' : ''}`));
  if (lvUp.length) card.appendChild(el('p', 'chal-bonus', `🎉 Lv.${Math.max(...lvUp)}이 되었어요!`));

  const go = el('button', 'btn btn-primary btn-big-wide', '사다리로 →');
  go.type = 'button';
  go.addEventListener('click', () => renderLadder(ui.state));
  card.appendChild(go);

  const more = el('button', 'btn chal-quit', '🎯 계속 풀기');
  more.type = 'button';
  more.addEventListener('click', () => startChal(set));
  card.appendChild(more);

  m.appendChild(card);
  addCell(card, 'math', { live: () => card.isConnected }); // 🟢 숨은 셀 (v352)
}

/**
 * 💎 스페셜 문제 — 문제집에서 뽑은 여덟 얼굴(js/mathspecial.js) 중 세 문제.
 * 아직 🏅 배지를 못 받은 얼굴을 먼저 낸다(prefer) — 여덟 개를 골고루 모으게.
 */
function startSpecial() {
  const state = ui.state;
  const need = BADGE_NEED;
  const got = badgesOf(state, need);
  const prefer = SP_KIND_IDS.filter((id) => !got.includes(id));
  const base = (Date.now() % 1000000) | 0;
  const qs = makeSpecialRound(base, SPECIAL_N, { cast: (ui.opts && ui.opts.cast) || [], prefer });
  if (!qs.length) { renderLadder(state); return; }
  ui.round = {
    id: null, mode: 'special', qs, ids: qs.map(() => null), at: 0, correct: 0,
    missTags: [], answers: [], answered: false, seed: base, phase: 'q',
  };
  renderQuestion();
}

/** 💎 사다리 버튼에 쓸 한 줄 — 배지 몇 개를 모았나 */
function specialNote(state) {
  const got = badgesOf(state, BADGE_NEED);
  if (got.length >= SP_KIND_IDS.length) return `🏆 배지 여덟 개를 다 모았어요! 또 풀어도 좋아요`;
  const next = SP_KINDS.find((k) => !got.includes(k.id));
  const have = next ? spPass(state, next.id) : 0;
  return `🏅 배지 ${got.length}/${SP_KIND_IDS.length}` + (next ? ` · 다음 ${next.badge} ${next.ko} ${have}/${BADGE_NEED}` : '');
}

function startNotesRound(list) {
  const base = (Date.now() % 1000000) | 0;
  const qs = [];
  const ids = [];
  const stale = [];
  list.forEach((x, i) => {
    let q = null;
    const sx = stemOf(x.id);
    // 같은 틀이 나올 때까지 몇 번 더 — 첫 문제가 다른 갈래라고 곧바로 노트를 지우면 안 된다 (Codex 12차 P1)
    for (let t = 0; sx && t < 6 && (!q || q.key !== x.note.key); t++) q = sx.gen.makeQuestion(x.id, x.note.k, base + i * 101 + t * 7919, { ...optsFor(sx.key), want: { k: x.note.k, key: x.note.key } });
    // 그 틀이 이제 없다(내용을 고쳐서) — 엉뚱한 문제를 맞히고 "고쳤다"가 되면 안 되니 노트를 지운다 (Codex 2차 #4)
    if (!q || q.key !== x.note.key) { stale.push(x); return; }
    q.fromNote = true;
    qs.push(q); ids.push(x.id);
  });
  const saved = !stale.length ? Promise.resolve() : updateMath((m) => { for (const x of stale) { const rec = m.concepts && m.concepts[x.id]; if (rec && Array.isArray(rec.notes)) rec.notes = rec.notes.filter((n) => n.key !== x.note.key); } })
    .then((m) => { ui.state = m; }).catch(() => {});
  if (!qs.length) { saved.then(() => { if (!ui.round && mathVisible()) renderLadder(ui.state); }); return; } // 지운 뒤에 그려야 단추가 사라진다 (v394)
  ui.round = { id: null, mode: 'notes', qs, ids, at: 0, correct: 0, missTags: [], answers: [], answered: false, seed: base, phase: 'q' };
  renderQuestion();
}

/**
 * ☀️ 오늘의 수학 — 개념 편 하나(🔁 복습 차례가 있으면 그것, 없으면 ▶ 새 개념) → 🎲 섞어 풀기(아는 개념 3개 × 1문항 + 🤔 노트 1문항).
 * 흐름은 ui.daily에, 편은 평소처럼 ui.round에 — 🎒 다녀와도 편이 복원되고 흐름도 남는다. 사다리로 나가면 흐름은 끝.
 */
function startDaily(from = 'ladder') {
  // 📬 읽어야 ☀️가 열린다(아버님 결정 2026-09-21) — 답장을 뒤에서 받게 된 뒤(v443)로는 먼저 그려 둔 ☀️ 단추(🧩·🕵️ 끝 화면 · 낡은 사다리)가
  //    그 사이 붙은 답장을 모른다 → 누른 순간 한 번 더 보고, 안 읽은 답장이 있으면 사다리(📬 단추)로 (Codex 252차 #2)
  if (unreadAsks(ui.state).length) { renderLadder(ui.state); return; }
  const today = todayKey();
  const seed = (Date.now() % 1000000) | 0;
  const plan = dailyPlan(ui.state, today, ui.stem, seed);
  // ⏰ 가장 오래 기다린 확인이 다른 줄기면 그 줄기로 옮겨 연다 — 편의 문제는 그 줄기의 만들기(G)가 만든다 (v257)
  if (plan.roundStem && plan.roundStem !== ui.stem && STEMS[plan.roundStem]) { ui.stem = plan.roundStem; rememberStem(ui.stem); }
  const t0 = Date.now();
  ui.daily = { plan, step: plan.roundId ? 'round' : 'mix', roundInfo: null, t0 };
  noteSun({ sunStarts: [sunKey(t0, from, plan.comeback)] }); // ☀️ 누른 곳·다시 시작 판 (v331 — 📤에만)
  if (plan.roundId) startRound(plan.roundId, plan.roundMode);
  else startMixRound();
}

/** ☀️ 기록 한 칸 (v331 — 📤 수학 요약의 ☀️ 줄 · 못 적어도 그만) · day = 그 일이 있었던 날(v421 — 판정한 날로 · Codex 224차) */
function noteSun(delta, day = todayKey()) {
  applyDailyDelta(day, delta).catch(() => {});
}

/**
 * ☀️ 개념 편 미리 보기 한 줄 — 사다리 머리와 🧩·🕵️ 끝 화면이 같이 쓴다
 * ⏰ ☀️는 줄기와 상관없이 가장 오래 기다린 확인부터 (v257) — 다른 줄기면 그 줄기 이름을, ⏰ 보너스를 미리 (밀린 날 수는 쓰지 않는다, v260) ·
 * ☀️ 다시 시작 판이면 「오늘은 이것 하나면 끝」(v331 — 문제 수는 칸마다 달라 쓰지 않는다)
 */
function sunRoundText(state, preview, today) {
  const wait = lateOn(state, preview, today) ? ` (통과하면 ⏰ 💰+${LATE.coin})` : '';
  return `${sunRoundLine(preview)}${wait}${preview.comeback ? ' — 오늘은 이것 하나면 ☀️ 끝!' : ''}`;
}
/** ☀️ 개념 편 이름 줄 — 🔁 다시 확인 / ▶ 새로 배우기 · 다른 줄기면 그 줄기 이름 (첫 화면 ☀️ 카드는 ⏰를 칩, 다시 시작 판을 말풍선으로 — v475) */
function sunRoundLine(preview) {
  const ps = preview.roundStem && preview.roundStem !== ui.stem ? STEMS[preview.roundStem] : null;
  return `${preview.roundMode === 'review' ? '🔁 다시 확인' : '▶ 새로 배우기'} · ${ps ? `${ps.code} ${ps.label}의 ` : ''}${nameOf(preview.roundId)}`;
}
/** ⏰ 오래 기다린 확인을 통과하면 💰가 붙는 편인가 (sunRoundText·☀️ 카드 칩이 같이 쓴다) */
function lateOn(state, preview, today) {
  return !!preview.roundId && preview.roundMode === 'review' && preview.late >= LATE.days && !!lateLeft(state, today);
}

/**
 * ☀️ 잇기 (v331) — 🧩 수학 퍼즐·🕵️ 나옹의 숙제 끝 화면에 단추 하나 · 오늘 ☀️를 아직 끝내지 않았고 낼 것이 있고 📬 답장을 다 읽었을 때만 · 셈 문구 없음
 * @param {'puzzle'|'detect'} from 누른 곳(📤 ☀️ 줄) · @param {() => void} leave 그 판을 닫는다(누를 때)
 */
function sunOfferEl(from, leave) {
  const state = ui.state;
  const today = todayKey();
  if (!state || dailyDone(state, today) || unreadAsks(state).length) return null;
  const preview = dailyPlan(state, today, ui.stem, 0);
  if (!preview.roundId && !preview.mix.length) return null;
  const box = el('div', 'math-sun-offer');
  box.appendChild(el('p', 'math-note', preview.roundId ? sunRoundText(state, preview, today) : `🎲 배운 것 섞어 풀기 ${preview.mix.length}문제`));
  const b = el('button', 'btn btn-big-wide math-sun-btn', '☀️ 오늘의 수학 해 볼까요?');
  b.type = 'button';
  b.addEventListener('click', () => guardStart('math', () => { leave(); startDaily(from); }));
  box.appendChild(b);
  return box;
}

/**
 * 🎲 섞어 풀기 — 계획의 개념마다 약한 얼굴 순서로 문항 하나(첫 성공), 🤔 노트는 그 유형(want). 개념이 뒤섞인 편이라
 * 노트 회차와 같은 모양(ids)이다. 연습이라 통과·👑은 안 건드린다 — 결과 반영은 applyMixRound.
 */
function startMixRound() {
  const d = ui.daily;
  if (!d) { renderLadder(ui.state); return; }
  d.step = 'mix';
  const base = (Date.now() % 1000000) | 0;
  const { qs, ids } = mixQs(d.plan.mix, base);
  // 문항이 하나도 안 만들어져도(있을 일이 거의 없다) 빈 편으로 같은 finishRound를 탄다 — 완주 기록·보상·저장 실패 재시도가 한 경로 (Codex 3차 #7)
  ui.round = { id: null, mode: 'mix', qs, ids, at: 0, correct: 0, missTags: [], answers: [], answered: false, seed: base, phase: 'q' };
  if (!qs.length) { finishRound(); return; }
  renderQuestion();
}

/**
 * ⚡ 3문제 한 판 (v354) — 아는 칸 셋에서 한 문제씩(quickPlan) · 🎲 섞어 풀기와 같은 문항 만들기·같은 연습 기록 · ☀️ 흐름 밖
 * 문항이 셋 다 안 만들어지면 판을 열지 않는다(🎯는 셋 다 맞힐 때만이라 빈 판·두 문제 판은 낼 까닭이 없다)
 */
function startQuickRound() {
  const plan = quickPlan(ui.state, (Date.now() % 1000000) | 0);
  const base = (Date.now() % 1000000) | 0;
  const { qs, ids } = mixQs(plan, base);
  if (qs.length < QUICK.n) { renderLadder(ui.state); return; }
  ui.daily = null; // ☀️ 흐름과 따로 — 완주·✨·🥚에 안 센다
  const rule = quickRule(quickLeft(ui.state, todayKey()) > 0); // 첫 문제 위 한 줄 — 첫 화면 칸에서 옮긴 규칙 (v475)
  ui.round = { id: null, mode: 'quick', qs, ids, at: 0, correct: 0, missTags: [], answers: [], answered: false, seed: base, phase: 'q', rule };
  renderQuestion();
}

/** ⚡ 첫 화면 작은 칸 (v354 → v475) — 낼 칸이 셋 있을 때만 · 셈 문구 없이 상 그림만(「다 맞히면 🎯」/「한 판 더」/「지금은 연습」) · 규칙 줄은 첫 문제 위에 */
function quickButton(state, today) {
  if (quickPlan(state, 0).length < QUICK.n) return null;
  const played = quickPlayed(state, today);
  return homeTile({ cls: 'math-quick-btn', icon: '⚡', name: '3문제 한 판', prize: quickPrize(quickLeft(state, today) > 0, played), done: played, onClick: () => guardStart('math', () => startQuickRound()) });
}

/**
 * 🎲 섞어 풀기·⚡ 3문제 한 판의 문항 — 칸마다 얼굴 차례대로 문항 하나(첫 성공), 🤔 노트는 그 유형(want) → { qs, ids }
 * @param {Array<{id:string, kinds:string[], note?:object}>} list
 */
function mixQs(list, base) {
  const qs = [];
  const ids = [];
  // 🤔 노트 문항의 틀은 같은 개념의 일반 문항이 피한다 — 같은 틀이 한 편에 두 번 나오면 하나 맞히고 하나 틀렸을 때 노트가 꼬인다 (Codex 3차 #3)
  const noteKeys = {};
  for (const x of list) if (x.note && x.note.key) (noteKeys[x.id] = noteKeys[x.id] || []).push(x.note.key);
  list.forEach((x, i) => {
    if (!dailyOk(ui.state, x.id)) return; // 🌱 계획을 세운 뒤 📊에서 켰으면 6학년·중1 칸은 뺀다 (Codex 107차 #3)
    const sx = stemOf(x.id);
    if (!sx) return;
    const recent = ui.recent[x.id] || [];
    let q = null;
    if (x.note) {
      for (let t = 0; t < 6 && !q; t++) {
        const c = sx.gen.makeQuestion(x.id, x.note.k, base + i * 101 + t * 7919, { ...optsFor(sx.key), want: { k: x.note.k, key: x.note.key } });
        if (c && c.key === x.note.key) q = c;
      }
      if (!q) return; // 그 틀이 이제 없다 — 🤔 노트 회차가 정리한다
      q.fromNote = true;
    } else {
      const avoid = [...recent, ...(noteKeys[x.id] || [])];
      for (const k of x.kinds) { q = sx.gen.makeQuestion(x.id, k, base + i * 101, { ...optsFor(sx.key), recent: avoid }); if (q) break; }
      if (!q) return;
    }
    ui.recent[x.id] = [...recent, q.key].filter(Boolean).slice(-RECENT_KEEP);
    qs.push(q); ids.push(x.id);
  });
  return { qs, ids };
}

/** ☀️ 완주 카드 — 개념 편 결과 + 🎲 섞어 풀기 결과 + 보상(첫 완주 보너스) */
function renderDailyDone(state, { g, c, daily, prize = null, result, offer = null, catches = 0, gold = false, bonus = null, ticket = 0, egg = null }) {
  const m = clearMain();
  const d = ui.daily;
  const pz = prize || { prize: false, won: true, again: false }; // 판정이 없으면(있을 일이 없다) 약속하지 않는다
  const info = d && d.roundInfo;
  const card = el('section', 'math-card math-result math-daily-done');
  card.appendChild(el('h2', '', '☀️ 오늘의 수학 끝!'));
  const ul = el('ul', 'math-daily-list');
  if (info) ul.appendChild(el('li', '', `${info.mode === 'review' ? '🔁' : '▶'} ${nameOf(info.id)} — ${info.passed ? (info.slip ? '✅ 통과했어요 (💪 비슷한 문제로 고쳤어요)' : '✅ 다 맞았어요') : `${info.correct}/${info.total} 맞았어요`}`));
  if (result && result.total) ul.appendChild(el('li', '', `🎲 섞어 풀기 — ${result.total}개 중 ${result.ok}개 맞았어요${result.ok < result.total ? ' · 헷갈린 유형은 🤔 노트에 남겨 다음에 다시 풀어요' : ''}`));
  card.appendChild(ul);
  // ☀️ 묶음 (v421) — 받았으면 그대로 · 못 받았으면 기회가 남았을 때 [🎲 새 문제로 한 번 더], 아니면 내일 · 셈 문구 없음
  card.appendChild(el('p', 'math-p', pz.prize
    ? (daily && daily.first ? '오늘 할 것을 다 했어요. 내일도 ☀️ 하나면 돼요.' : '이번엔 처음에 잘 맞혔어요 — 🎯·🥚·✨를 받았어요!')
    : !pz.won ? (pz.again ? '🎯·🥚·✨는 처음에 많이 맞히면 나와요 — 🎲 새 문제로 한 번 더 해 볼까요?' : '🎯·🥚·✨는 내일 또 기회가 있어요!')
      : gold ? '오늘 두 번째 완주 — 이번엔 섞어 풀기를 다 맞혔네요!' : '오늘 🎯·🥚·✨는 벌써 받았어요 — 그래도 푼 만큼은 쌓였어요.'));
  card.appendChild(el('p', 'math-reward', `⚡+${g.gained} 💰+${c}${catches ? ` 🎯 몬스터볼 ${catches}개!` : ''}${gold ? ' 🌟 황금 몬스터볼 +1!' : ''}${daily && daily.first ? ' ☀️ 첫 완주 보너스!' : ''}${g.leveledUp ? ` 🎉 Lv.${g.to}!` : ''}`));
  if (gold) card.appendChild(el('p', 'math-p', '🌟 섞어 풀기를 다 맞혀서 황금 몬스터볼! 잡힐 확률이 2배 — 🎯 잡기에서 써 봐요'));
  if (bonus) card.appendChild(el('p', 'math-bonus-got', `✨ 오늘의 보너스 ${bonusText(bonus)} 받았어요!`));
  if (egg && egg.ok) card.appendChild(el('p', 'math-note math-egg', egg.hatched ? '🐣 수학 알이 부화했어요!' : `🥚 수학 알 ${eggProgress(egg.egg).done}/${eggProgress(egg.egg).need}일 — ☀️를 잘 푼 날이 쌓여요`));
  ticketNote(state, ticket).then((t) => { if (t && card.isConnected) card.appendChild(t); }); // 🎟️ 다음 영상까지 (수학도 채운다)
  if (offer) card.appendChild(offer); // ❓ 섞어 풀기에서 틀린 문제를 아빠에게
  // 🎲 새 문제로 한 번 더 (v421) — 같은 칸들에서 새 문제 · d.marked를 풀어 끝낼 때 완주·묶음 판정을 한 번 더 (둘째 완주까지)
  const retry = !pz.won && pz.again && d && d.plan && d.plan.mix.length > 0;
  if (retry) {
    const again = el('button', 'btn btn-primary btn-big-wide math-sun-again', '🎲 새 문제로 한 번 더');
    again.type = 'button';
    again.addEventListener('click', () => guardStart('math', () => { if (ui.daily === d) { d.marked = false; startMixRound(); } else renderLadder(ui.state || state); }));
    card.appendChild(again);
  }
  const b = el('button', `btn${retry ? '' : ' btn-primary'} btn-big-wide`, '사다리로');
  b.type = 'button';
  b.addEventListener('click', () => renderLadder(state));
  card.appendChild(b);
  m.appendChild(card);
  addCell(card, 'math', { live: () => card.isConnected }); // 🟢 숨은 셀 (v352)
}

/**
 * ⚡ 3문제 한 판 끝 카드 (v354) — 문제마다 개념 이름과 ⭕/❌ · 보상 · [⚡ 한 판 더] [사다리로] · 셈 문구 없음(오늘 몇 판·🎯 몇 번 남음은 쓰지 않는다)
 * 틀려도 무섭지 않게 — 칸은 그대로라고 말한다
 */
function renderQuickDone(state, r, { g, c, result, catches }) {
  const m = clearMain();
  const today = todayKey();
  const perfect = !!(result && result.perfect);
  const card = el('section', 'math-card math-result math-quick-done');
  card.appendChild(el('h2', '', perfect ? '⚡ 셋 다 맞혔어요!' : '⚡ 3문제 끝!'));
  const ul = el('ul', 'math-daily-list');
  r.qs.forEach((q, i) => {
    const a = r.answers[i] || {};
    ul.appendChild(el('li', '', `${a.correct ? '⭕' : '❌'} ${nameOf(r.ids[i] || q.concept)}${!a.correct && a.fixed ? ' (💪 비슷한 문제로 고쳤어요)' : ''}`));
  });
  card.appendChild(ul);
  card.appendChild(el('p', 'math-p', perfect
    ? (catches ? '배운 것을 잘 기억하고 있네요 — 🎯 포켓몬을 잡으러 가요!' : '오늘 🎯는 다 받았어요 — 내일 또 3문제로 만나요.')
    : `틀린 문제가 있어도 괜찮아요 — 칸은 그대로예요.${quickLeft(state, today) > 0 ? ' 셋 다 맞히면 🎯예요.' : ''}`)); // 오늘 🎯를 다 받았으면 약속하지 않는다
  card.appendChild(el('p', 'math-reward', `⚡+${g.gained} 💰+${c}${catches ? ` 🎯 몬스터볼 ${catches}개!` : ''}${g.leveledUp ? ` 🎉 Lv.${g.to}!` : ''}`));
  const row = el('div', 'math-actions');
  // 강조는 맞고 틀림과 상관없이 — 오늘 🎯를 더 받을 수 있으면 [⚡ 한 판 더], 다 받았으면 [사다리로] (틀렸을 때만 다시 하라고 밀지 않게, Codex 159차 #3)
  const more = quickPlan(state, 0).length >= QUICK.n;
  const left = quickLeft(state, today) > 0;
  if (more) {
    const again = el('button', `btn btn-big-wide${left ? ' btn-primary' : ''}`, left ? '⚡ 한 판 더' : '⚡ 한 판 더 (연습)');
    again.type = 'button';
    again.addEventListener('click', () => guardStart('math', () => startQuickRound()));
    row.appendChild(again);
  }
  const back = el('button', `btn btn-big-wide${more && left ? '' : ' btn-primary'}`, '사다리로');
  back.type = 'button';
  back.addEventListener('click', () => renderLadder(state));
  row.appendChild(back);
  card.appendChild(row);
  m.appendChild(card);
  addCell(card, 'math', { live: () => card.isConnected }); // 🟢 숨은 셀 (v352)
}

/**
 * 🤔 되짚기 — 틀려서 다시 할 때. 같은 📖를 통째로 또 읽히면 "피자 얘기만 반복"이 된다(아버님, 2026-09-20).
 * 핵심 한 줄(idea)과 방금 헷갈린 것만 보여 주고 바로 문제로. 이야기는 원하면 다시 읽는다.
 */
function renderRetry(id, wrong) {
  const m = clearMain();
  const c = conceptOf(id);
  const card = el('section', 'math-card math-story');
  card.appendChild(el('div', 'math-eyebrow', `🤔 한 번 더 · ${nameOf(id)}`));
  card.appendChild(el('h2', '', wrong.length ? '방금 틀린 문제를 다시 봐요' : '이것만 기억하고 다시 해 봐요'));
  if (c && c.idea) {
    const idea = el('p', 'math-idea big');
    idea.appendChild(document.createTextNode('💡 '));
    idea.appendChild(richNode(c.idea));
    card.appendChild(idea);
  }
  // 📖 오답 노트 — 틀린 문제마다 문제·내 답·풀이를 접어서 (진우: "왜 틀렸는지 한 문장 말고")
  for (const w of wrong) {
    const det = document.createElement('details');
    det.className = 'math-wrongnote';
    const sum = document.createElement('summary');
    sum.appendChild(el('span', 'k', KIND_LABEL[w.q.kind] || ''));
    const q1 = oneLine(w.q.q);
    const qt = el('span', 'qt'); qt.appendChild(richNode(cutLine(q1, 60))); sum.appendChild(qt);
    det.appendChild(sum);
    const body = el('div', 'body');
    // 펼치면 문제 글 전체(그림 포함) — 식이 문제 글 속에 있는 줄기(D 등)는 q.expr가 비어 요약만으로는 문제를 다시 못 봤다 (Codex 26차 #5)
    if (q1.length > 60 || /\[[a-z]+ /.test(w.q.q)) { const full = el('div', 'math-qt small'); full.appendChild(qtNode(w.q.q)); body.appendChild(full); }
    if (w.q.expr) { const ex = el('p', 'math-expr small'); ex.appendChild(richNode(w.q.expr)); body.appendChild(ex); }
    body.appendChild(solveCard(w.q, w.chosen));
    det.appendChild(body);
    card.appendChild(det);
  }
  card.appendChild(el('p', 'math-p muted', '이번엔 다른 이야기로 물어볼게요.'));
  const go = el('button', 'btn btn-primary btn-big-wide', '문제 다시 풀기 →');
  go.type = 'button';
  go.addEventListener('click', () => { if (ui.round) ui.round.phase = 'q'; renderQuestion(); });
  card.appendChild(go);
  const read = el('button', 'btn btn-big-wide', S().lesson ? '📚 다시 배우기' : '📖 이야기 다시 읽기');
  read.type = 'button';
  read.addEventListener('click', () => { if (!ui.round) return; if (S().lesson) { ui.round.phase = 'lesson'; ui.round.page = 0; renderLesson(id, ui.round.seed, 0); } else { ui.round.phase = 'story'; renderStory(id, ui.round.seed); } });
  card.appendChild(read);
  m.appendChild(card);
}

function renderStory(id, seed) {
  const m = clearMain();
  const st = G().conceptStory(id, seed, optsFor());
  const c = conceptOf(id);
  const card = el('section', 'math-card math-story');
  card.appendChild(el('div', 'math-eyebrow', `📖 개념 이야기 · ${c ? gradeLabel(c.grade) : ''} ${nameOf(id)}`));
  card.appendChild(el('h2', '', st.title));
  card.appendChild(storyBody(st.text));
  // ✋ 해 보기 — 그림을 읽는 것이 개념인 자리(분수의 뜻·같은 분모)에는 읽기 전에 손으로 만든다: 막대를 탭해서 n/d 칠하기
  if (SHADE_IDS.has(id)) card.appendChild(shadeActivity(seed));
  if (c && c.idea) {
    const idea = el('p', 'math-idea');
    idea.appendChild(document.createTextNode('💡 '));
    idea.appendChild(richNode(c.idea));
    card.appendChild(idea);
  }
  const b = el('button', 'btn btn-primary btn-big-wide', '문제 풀어 볼게요 →');
  b.type = 'button';
  b.addEventListener('click', () => { if (ui.round) ui.round.phase = 'q'; renderQuestion(); });
  card.appendChild(b);
  m.appendChild(card);
}

const SHADE_IDS = new Set(['frac.mean', 'frac.same']);
/** 🟦 "3/8만큼 칠해 봐요" — 확인은 칸 수로. 통과 여부는 편에 영향 없음 (배움 활동). 씨앗으로 같은 편이면 같은 분수 */
function shadeActivity(seed) {
  const r = rng(seed + 7);
  const d = [4, 5, 6, 8][Math.floor(r() * 4)];
  const n = 1 + Math.floor(r() * (d - 1));
  const box = el('div', 'math-lesson-check');
  box.appendChild(el('div', 'math-solve-h', '✋ 해 보기'));
  const qt = el('p', 'math-qt'); qt.appendChild(richNode(`막대를 눌러서 ${n}/${d}만큼 칠해 봐요.`)); box.appendChild(qt);
  const w = shadeWidget({ d });
  box.appendChild(w.el);
  const fb = el('div', 'math-feedback');
  const ok = el('button', 'btn btn-accent btn-big-wide', '다 칠했어요!');
  ok.type = 'button';
  ok.addEventListener('click', () => {
    fb.innerHTML = '';
    if (w.count() === n) { w.lock(); ok.disabled = true; sfx.success(); const p = el('p', 'math-fb ok'); p.appendChild(richNode(`맞아요! ${d}칸 중 ${n}칸 — 그게 바로 ${n}/${d}예요 🎉`)); fb.appendChild(p); }
    else { sfx.wrong(); const p = el('p', 'math-fb no'); p.appendChild(richNode(`지금은 ${d}칸 중 ${w.count()}칸이에요. ${n}/${d}은 ${d}칸 중 **${n}칸**이에요.`)); fb.appendChild(p); }
  });
  box.appendChild(ok);
  box.appendChild(fb);
  return box;
}

// ── 📚 단계식 배움 (처음 배우는 줄기 — 음수)

/**
 * 한 장 = 설명(say) + ✋ 확인(check). 확인은 고르기(ok/no) 또는 **끌어 보기**(walk: [출발, 이동] — 수직선 위 말을 답 자리로 옮긴다).
 * 확인을 맞혀야 다음 장이 열린다 (틀리면 why를 보고 다시 — 채점이 아니라 배움이다). 마지막 장에 📏 한 줄 요약 → 문항으로.
 * 상태는 ui.round.page 하나 — 🎒·📊 다녀오면 그 장을 다시 그린다(확인은 다시 한다).
 * 구체(만지기) → 그림 → 기호: 글로 "왼쪽으로 5칸"을 읽는 것과 손가락으로 말을 5칸 끄는 것은 다르다 (2026-09-21, 만지는 그림 1차).
 */
function renderLesson(id, seed, page) {
  const r = ui.round;
  const L = G().lessonOf ? G().lessonOf(id, seed, optsFor()) : null;
  if (!L || !L.pages.length) { if (r) r.phase = 'q'; renderQuestion(); return; }
  page = Math.max(0, Math.min(L.pages.length - 1, page | 0));
  if (r) { r.phase = 'lesson'; r.page = page; }
  if (/[?&]nosw=1/.test(location.search)) { window.__mathLesson = L; window.__mathRound = r; } // 헤드리스 검증용 (개발 모드에서만)
  const m = clearMain();
  const c = conceptOf(id);
  const n = L.pages.length; const p = L.pages[page];
  const card = el('section', 'math-card math-story math-lesson');
  const top = el('div', 'math-q-top');
  top.appendChild(el('span', 'math-eyebrow', `📚 배우기 · ${c ? gradeLabel(c.grade) : ''} ${nameOf(id)}`));
  top.appendChild(el('span', 'math-kind', `${page + 1} / ${n}`));
  card.appendChild(top);
  const dots = el('div', 'math-lesson-dots');
  for (let i = 0; i < n; i++) dots.appendChild(el('span', 'dot' + (i < page ? ' done' : i === page ? ' now' : '')));
  card.appendChild(dots);
  if (page === 0) card.appendChild(el('h2', '', L.title));
  card.appendChild(storyBody(p.say));

  const next = el('button', 'btn btn-primary btn-big-wide', page + 1 < n ? '다음 장 →' : '문제 풀어 볼게요 →');
  next.type = 'button';
  next.addEventListener('click', () => {
    if (page + 1 < n) renderLesson(id, seed, page + 1);
    else { if (ui.round) ui.round.phase = 'q'; renderQuestion(); }
  });
  if (p.check) {
    next.disabled = true;
    card.appendChild(checkBlock(p.check, seed + page * 31, () => { next.disabled = false; focusQuiet(next); }));
  }
  if (page + 1 === n) {
    const rule = el('p', 'math-idea big');
    rule.appendChild(document.createTextNode('📏 한 줄로: '));
    rule.appendChild(richNode(L.rule));
    card.appendChild(rule);
  }
  card.appendChild(next);
  if (page > 0) {
    const back = el('button', 'btn btn-big-wide', '← 앞 장');
    back.type = 'button';
    back.addEventListener('click', () => renderLesson(id, seed, page - 1));
    card.appendChild(back);
  }
  m.appendChild(card);
}

const fmtInt = (v) => String(v).replace('-', '−');

/** ✋ 확인 — 고르기 또는 끌어 보기. 맞히면 onPass(). 틀리면 why를 보여 주고 다시 해 본다 (title: 📚 배움 한 장은 건너뛰어도 되는 확인) */
function checkBlock(check, seed, onPass, title = '✋ 확인해 봐요') {
  const box = el('div', 'math-lesson-check');
  box.appendChild(el('div', 'math-solve-h', title));
  const qt = el('div', 'math-qt'); qt.appendChild(qtNode(check.q)); box.appendChild(qt);
  const fb = el('div', 'math-feedback');
  let passed = false;
  const pass = (msg) => { passed = true; fb.innerHTML = ''; fb.appendChild(el('p', 'math-fb ok', msg)); sfx.success(); onPass(); };
  const fail = () => { fb.innerHTML = ''; const p = el('p', 'math-fb no'); p.appendChild(richNode(`아직이에요 — ${check.why || '다시 생각해 봐요.'}`)); fb.appendChild(p); sfx.wrong(); };
  if (Array.isArray(check.walk) && check.walk.length === 2) {
    // 🚶 끌어 보기: 말을 답 자리로. 정답은 출발 + 이동 (사람이 쓴 ok와 같은지는 checkContent가 본다)
    const [start, delta] = check.walk.map(Number); const end = start + delta; const [lo, hi] = walkRange(start, end);
    const w = walkWidget({ start, lo, hi });
    box.appendChild(el('p', 'math-hint', '✏️ 말을 손가락으로 끌거나, 눈금을 누르거나, ◀▶로 옮겨요'));
    box.appendChild(w.el);
    const ok = el('button', 'btn btn-accent btn-big-wide', '여기예요!');
    ok.type = 'button';
    ok.addEventListener('click', () => {
      if (passed) return;
      if (w.get() === end) { w.lock(); ok.disabled = true; pass(`맞아요! ${fmtInt(start)}에서 ${delta > 0 ? '오른쪽' : '왼쪽'}으로 ${Math.abs(delta)}칸 → ${fmtInt(end)} 🎉`); }
      else fail();
    });
    box.appendChild(ok);
  } else {
    const list = el('div', 'math-choices');
    const opts = shuffle(rng(seed), [{ text: check.ok, ok: true }, ...(check.no || []).map((t) => ({ text: t, ok: false }))]);
    opts.forEach((ch, i) => {
      const b = el('button', 'math-choice');
      b.type = 'button';
      b.appendChild(el('span', 'math-choice-no', ['①', '②', '③', '④'][i]));
      const t = el('span', 'math-choice-text'); t.appendChild(richNode(ch.text)); b.appendChild(t);
      b.addEventListener('click', () => {
        if (passed) return;
        if (ch.ok) { b.classList.add('ok'); for (const x of list.querySelectorAll('.math-choice')) x.disabled = true; pass('맞아요! 👍'); }
        else { b.classList.add('no'); b.disabled = true; fail(); }
      });
      list.appendChild(b);
    });
    box.appendChild(list);
  }
  box.appendChild(fb);
  return box;
}

const KIND_LABEL = { calc: '① 계산', misread: '② 누가 틀렸을까', why: '③ 왜 그럴까', special: '⭐ 특별 문제' };

// ── 🎯 감 잡기 · 🙈 틀린 이유 (③, 2026-09-21)
//
// 감 잡기: 식이 있는 문항은 계산하기 전에 "답이 어느 쪽일까"를 먼저 고른다 — 음수는 부호(음수/0/양수), 분수는 크기(1/2 미만·1/2~1·1 초과).
//   답을 미리 알려 주지 않는다(고른 뒤 "이제 계산해 봐요"만) — 알려 주면 보기 절반이 지워져 계산 문항이 쉬워진다. 맞았는지는 답한 뒤에 같이 보여 준다.
//   수 감각을 만들고, 나중에 "감은 맞는데 계산이 틀리는지 / 감부터 틀리는지"를 📊에서 가른다.
// 틀린 이유: 틀린 직후 아이가 "실수로 눌렀어요 / 헷갈렸어요 / 잘 몰랐어요"를 고른다. 실수는 오개념·오답 노트에 안 쌓인다(mathprog).
//   아이가 자기 상태를 말하는 것(메타인지) 자체가 공부다. 진단(diag)에서는 둘 다 안 묻는다 — 처음 보는 개념이라 뜻이 없다.
const SENSE = {
  sign: { title: '답은 어느 쪽일까요?', options: ['음수 (0보다 작아요)', '0', '양수 (0보다 커요)'], nouns: ['음수', '0', '양수'], bucket: (v) => (v < 0 ? 0 : v === 0 ? 1 : 2) },
  size: { title: '답은 얼마쯤일까요?', options: ['1/2보다 작아요', '1/2과 1 사이', '1보다 커요'], nouns: ['1/2보다 작은 수', '1/2과 1 사이의 수', '1보다 큰 수'], bucket: (v) => (v < 0.5 ? 0 : v < 1 ? 1 : 2) },
};
const WHY = [['s', '🙈 실수로 눌렀어요'], ['c', '🤔 헷갈렸어요'], ['u', '😶 잘 몰랐어요']];

/** 이 문항의 감 잡기 — { kind, ok(정답 칸), options, title } 또는 null (식이 없거나, 경계값이거나, 진단) */
/** 감 잡기·🙈 이유·쌍둥이가 없는 가벼운 편 — 📏 진단(처음 보는 개념)과 ❓ 답장 뒤 풀기(한 문제만 가볍게) */
const light = (r) => !!r && (r.mode === 'diag' || r.mode === 'ask');

function senseOf(q) {
  if (!q || !q.expr || light(ui.round)) return null;
  // 💎 스페셜은 "답이 얼마쯤일까"가 아니라 "어떻게 풀까"가 문제다 — 감 잡기를 붙이면 군더더기가 되고,
  //    답이 자연수인 얼굴(조건에 맞는 수의 합 = 21 같은)에서는 아예 말이 안 된다
  if (ui.round && ui.round.mode === 'special') return null;
  const okCh = q.choices.find((x) => x.ok);
  const val = G().valueOf ? G().valueOf(okCh && okCh.text) : null;
  if (!val || !val.d) return null;
  const v = val.n / val.d;
  const kind = S().key === 'negative' ? 'sign' : 'size';
  if (kind === 'size' && (v === 0.5 || v === 1 || v <= 0)) return null; // 경계에 걸리면 감 잡기가 함정이 된다
  const def = SENSE[kind];
  return { kind, ok: def.bucket(v), options: def.options, nouns: def.nouns, title: def.title };
}

/** 🎯 감 잡기 블록 — 고르면 r.senses[at]에 두고 문항을 다시 그린다(보기가 열린다) */
function senseBlock(sense, onPick) {
  const box = el('div', 'math-sense');
  box.appendChild(el('div', 'math-solve-h', `🎯 감 잡기 — 계산하기 전에, ${sense.title}`));
  const row = el('div', 'math-sense-row');
  sense.options.forEach((t, i) => {
    const b = el('button', 'btn math-sense-btn');
    b.type = 'button';
    b.appendChild(richNode(t));
    b.addEventListener('click', () => onPick(i));
    row.appendChild(b);
  });
  box.appendChild(row);
  box.appendChild(el('p', 'math-hint', '✏️ 대충 짐작만 해도 돼요. 고르면 보기가 열려요.'));
  return box;
}

/**
 * 문항 그리기. `restore`면 이미 답한 문항을 채점 없이 다시 그린다 — 🎒·📊를 보고 돌아왔을 때
 * 풀이 카드와 쌍둥이 버튼이 그대로 있어야 한다 (Codex 2026-09-21 #4: 전에는 바로 다음 문항으로 넘어가 풀이를 건너뛰었다).
 */
function renderQuestion(restore = false) {
  const r = ui.round;
  if (!r) return;
  if (/[?&]nosw=1/.test(location.search)) window.__mathRound = r; // 헤드리스 검증용 (개발 모드에서만)
  const m = clearMain();
  const q = r.qs[r.at];
  if (!restore) { r.answered = false; r.chosenIdx = -1; }
  // ⏱ 문제를 처음 보인 때 — 문항 번호가 바뀔 때만. 안 푼 문제에서 🎒·📊를 다녀오면 restore가 false로 다시 그려도 그대로 (🔍 Codex 81차 #2)
  if (r.shownFor !== r.at) { r.shownFor = r.at; r.shownAt = Date.now(); }
  const card = el('section', 'math-card math-q');

  const top = el('div', 'math-q-top');
  top.appendChild(el('span', 'math-eyebrow', r.mode === 'diag' ? `📏 진단 ${r.at + 1} / ${r.qs.length}` : r.mode === 'notes' ? `🤔 오답 노트 ${r.at + 1} / ${r.qs.length} · ${nameOf(q.concept)}` : r.mode === 'special' ? `💎 스페셜 ${r.at + 1} / ${r.qs.length} · ${(spKindOf(String(q.kind).replace('special-', '')) || {}).ko || ''}`
    : r.mode === 'mix' ? `🎲 섞어 풀기 ${r.at + 1} / ${r.qs.length}` : r.mode === 'quick' ? `⚡ 3문제 한 판 ${r.at + 1} / ${r.qs.length}` : r.mode === 'ask' ? `❓ 답장 뒤 풀어보기 · ${nameOf(q.concept)}` : `${nameOf(r.id)} · ${r.at + 1} / ${r.qs.length}`));
  top.appendChild(el('span', 'math-kind', KIND_LABEL[q.kind] || ''));
  card.appendChild(top);
  if (q.fromNote) card.appendChild(el('p', 'math-note-badge', '🤔 지난번에 틀렸던 유형이에요 — 이번엔 맞혀 봐요'));
  if (r.mode === 'quick' && r.at === 0 && r.rule) card.appendChild(el('p', 'math-practice-note mh-rule', r.rule)); // ⚡ 첫 화면 칸에서 옮긴 규칙 줄 (v475)
  // 🔁 확인 차례가 아닌 아는 칸 = 연습 — 첫 문항에서 받는 것을 미리 말한다 (③, 막지는 않는다). '🤔 한 번 더'는 mode가 learn이라 기록으로 판정
  if ((r.mode === 'practice' || r.mode === 'learn') && r.at === 0) {
    const pn = practiceNote(ui.state && ui.state.concepts && ui.state.concepts[r.id], todayKey(), ui.state && ui.state.luck, r.rep ? r.rep.pay : 1, isResting(ui.state, r.id)); // 🌱 쉬는 칸 (v301)
    if (pn) card.appendChild(el('p', 'math-practice-note', pn));
  }
  // 🔁 같은 날 둘째 편부터 — 문항 ⚡💰가 줄어드는 것을 풀기 전에 말한다 (v250)
  if (r.rep && r.rep.text && r.at === 0) card.appendChild(el('p', 'math-practice-note math-repeat-note', r.rep.text));
  // 💪 규칙을 미리 — 한 문제 틀려도 비슷한 문제를 맞히면 통과(처음 배우기·연습) / 칸 그대로(확인 차례) (v279 — 틀리면 바로 그만두던 것)
  if (r.at === 0) {
    const sl = r.keep ? keepLine(r.keep, 'start') : slipRound(r) ? slipLine('start') : null;
    if (sl) card.appendChild(el('p', 'math-practice-note math-slip-note', sl));
  }

  // 🔢 수가 답인 ① 계산은 숫자판, ✍️ 그리기 문항은 점 찍기 판 (판이 그래프를 그리므로 글에서는 뺀다)
  const done = restore && r.answered ? ((r.answers[r.at] || {}).p ? 'typed' : 'choice') : null; // 답한 뒤 복원은 답할 때 방식으로
  const spec = padFor(q, done);
  const draw = drawFor(q, spec, done);
  const qt = el('div', 'math-qt');
  qt.appendChild(qtNode(qTextOf(q, draw)));
  castPic(qt, q, draw); // 🐾 문제 속 포켓몬 그림 (v473)
  card.appendChild(qt);
  if (q.figure) card.appendChild(svgBox(q.figure));
  if (q.expr) { const ex = el('p', 'math-expr'); ex.appendChild(richNode(q.expr)); card.appendChild(ex); }

  // 🎯 감 잡기 — 아직 안 골랐으면 보기 대신 감 잡기부터 (답한 뒤 복원이면 건너뛴다)
  const sense = senseOf(q);
  r.senses = r.senses || {};
  if (sense && r.senses[r.at] === undefined && !(restore && r.answered)) {
    card.appendChild(senseBlock(sense, (i) => { r.senses[r.at] = i; renderQuestion(true); }));
    m.appendChild(card);
    return;
  }
  if (sense && r.senses[r.at] !== undefined) {
    const s = el('p', 'math-sense-picked'); s.appendChild(document.createTextNode('🎯 감 잡기: ')); s.appendChild(richNode(sense.options[r.senses[r.at]])); s.appendChild(document.createTextNode(' — 이제 정확히 계산해 봐요')); card.appendChild(s);
  }
  if (q.hint) card.appendChild(el('p', 'math-hint', `✏️ ${q.hint}`));

  // 친 답·그린 칸 수를 보기 번호로 바꿔 같은 채점 길(answer)로 보낸다
  const typedOn = spec || draw; // 🪞 모눈 판은 숫자판 없이도 판
  const list = el('div', typedOn ? `math-choices is-pad${draw ? ' is-draw' : ''}` : 'math-choices');
  if (typedOn && !(restore && r.answered)) list.appendChild(typedBox(q, spec, draw, (i, typed) => answer(i, list, card, typed)));
  else if (!typedOn) {
    q.choices.forEach((ch, i) => {
      const b = el('button', 'math-choice');
      b.type = 'button';
      b.dataset.i = String(i);
      b.appendChild(el('span', 'math-choice-no', ['①', '②', '③', '④'][i]));
      const t = el('span', 'math-choice-text');
      t.appendChild(richNode(ch.text));
      b.appendChild(t);
      b.addEventListener('click', () => answer(i, list, card));
      list.appendChild(b);
    });
  }
  card.appendChild(list);
  card.appendChild(el('div', 'math-feedback'));
  m.appendChild(card);
  if (restore && r.answered && r.chosenIdx >= 0) paintAnswer(r.chosenIdx, list, card, true);
}

// ───────────────────── 🔢 숫자판 (2026-10-01, 아버님 "시작하자") ─────────────────────
// 보기에서 고르면 정답률이 찍기 확률보다 낮고 오답이 여러 오개념에 고르게 흩어질 수 있다 — 보기를 찍고 있다는 뜻이다
// (아이 기록의 수치·분포는 공개 코드에 적지 않는다 — Codex 38차 #1).
// 수가 답인 ① 계산은 숫자판으로 직접 쓴다. 규칙은 mathpad.js(순수), 그리기는 padview.js — 여기서는 잇기만.

/** ⚙ "🔢 수학 숫자판" — 기본 켬. 설정은 기기별 localStorage (player.js가 쓴다) */
function padOn() {
  try { return (JSON.parse(localStorage.getItem('shincoach.settings') || '{}') || {}).mathPad !== false; } catch { return true; }
}
/**
 * 이 문항을 숫자판으로 받을까 — 💎 스페셜은 보기 그대로. 🤔 노트는 다른 줄기 문항이 섞일 수 있어 문항의 줄기로.
 * done: 이미 답한 문항을 다시 그릴 때 그때 쓴 방식('typed' 판·숫자판 / 'choice' 보기) — 그사이 다른 창에서 ⚙ 숫자판을 바꿔도
 * 답할 때 모양 그대로 그린다 (안 그러면 풀이 카드의 "빨간 점 자리"가 사라진 판을 가리켰다, Codex 22차 #4)
 */
function padFor(q, done = null) {
  if (done === 'choice' || !ui.round || ui.round.mode === 'special') return null;
  if (done !== 'typed' && !padOn()) return null;
  return padSpec(q, (stemOf(q.concept) || S()).key);
}
/**
 * ✍️ 그리기 문항(📊 K2 막대·K5 점, 문항의 `draw`)이면 숫자판 대신 점 찍기 판 — 숫자판이 켜져 있을 때만(⚙ 같은 스위치).
 * 판이 그래프를 다시 그리므로 문제 글에서는 그 그래프를 뺀다(두 번 보이면 어느 쪽을 만지는지 헷갈린다).
 */
function drawFor(q, spec, done = null) {
  // 🪞 M 완성하기(모눈 판)·📈 R 점 고르기(좌표평면 판)·🧊 S 본 모양 그리기(칸 칠하기 판)·🔄 AB 점 찍기(모눈점 판)·도형 그리기(모눈 칸 칠하기 판)는
  // 답이 ㉠~㉣라 숫자판(spec)이 없다 — 같은 ⚙ 스위치·💎 스페셜 제외만 따른다 (답한 뒤면 그때 방식)
  if (q.draw && (q.draw.mode === 'grid' || q.draw.mode === 'plane' || q.draw.mode === 'cells' || q.draw.mode === 'mpoint' || q.draw.mode === 'mcells')) return done !== 'choice' && (done === 'typed' || padOn()) && ui.round && ui.round.mode !== 'special' && canDraw(q.draw) ? q.draw : null;
  return spec && q.draw && canDraw(q.draw) ? q.draw : null;
}
const qTextOf = (q, draw) => {
  if (!draw) return q.q;
  // 🪞 모눈 판: 후보 점 ㉠~㉣가 있는 그림을 빼고(판이 반쪽만 다시 그린다) "어느 것일까요?" → "어디일까요?"
  if (draw.mode === 'grid') return String(q.q).replace(/\[sym [^\]]+\]/g, (d) => (d.startsWith(`[${draw.fig} `) ? '' : d)).replace('어느 것일까요?', '어디일까요?').replace(/\n{3,}/g, '\n').trim();
  // 📈 좌표평면 판: 후보 ㉠~㉣가 있는 좌표평면을 빼고(판이 후보 없이 다시 그린다) "어느 것일까요?" → "어디일까요?"
  if (draw.mode === 'plane') return String(q.q).replace(/\[plane [^\]]+\]/g, (d) => (d.startsWith(`[${draw.fig} `) ? '' : d)).replace('어느 것일까요?', '어디일까요?').replace(/\n{3,}/g, '\n').trim();
  // 🧊 칸 칠하기 판: 후보 ㉠~㉣ 본 모양 그림을 빼고(쌓은 모양 그림은 둔다) "본 모양은 어느 것일까요?" → "보면 어떤 모양일까요? 칸을 칠해 보세요."
  if (draw.mode === 'cells') return String(q.q).split(`[${draw.fig}]`).join('').replace('본 모양은 어느 것일까요?', '보면 어떤 모양일까요? 칸을 칠해 보세요.').replace(/\n{3,}/g, '\n').trim();
  // 🔄 모눈점 판: 후보 점 ㉠~㉣가 있는 모눈을 빼고(판이 출발점 ㄱ만 다시 그린다) "어느 것일까요?" → "어디일까요?"
  if (draw.mode === 'mpoint') return String(q.q).replace(/\[move [^\]]+\]/g, '').replace('어느 것일까요?', '어디일까요?').replace(/\n{3,}/g, '\n').trim();
  // 🔄 모눈 칸 칠하기 판: 후보 ㉠~㉣ 그림을 빼고(자리 판은 처음·나중 도형을 모눈째 판이 다시 그린다 · 모양 판은 처음 도형·무늬 그림을 둔다)
  //   "…도형은(모양은) 어느 것일까요?" → "…도형을(모양을) 모눈에(칸에) 칠해 보세요."
  if (draw.mode === 'mcells') return (draw.kind === 'place' ? String(q.q).replace(/\[move [^\]]+\]/g, '') : String(q.q).split(`[${draw.fig}]`).join('')).replace(/(도형|모양)은 어느 것일까요\?/, (_, w) => `${w}을 ${draw.kind === 'place' ? '모눈' : '칸'}에 칠해 보세요.`).replace(/\n{3,}/g, '\n').trim();
  return String(q.q).split(`[${draw.fig}]`).join('').replace(/\n{3,}/g, '\n'); // 그래프가 있던 빈 줄 두 개는 한 줄로
};
/** 숫자판/점 찍기 판 한 벌 — 같은 채점 길 */
const typedBox = (q, spec, draw, go) => { const h = typedHooks(q, spec, go); return (draw && drawBox(draw, h)) || padBox(spec, h); };
/** 답한 뒤 판 자리 — 숫자판은 "✍️ 내 답", 점 찍기 판은 그린 그래프 그대로 */
function typedAnswered(list, q, text, ok) {
  list.innerHTML = '';
  if (!list.classList.contains('is-draw')) { list.appendChild(padAnswered(text, ok, richNode)); return; }
  const okT = (q.choices.find((x) => x.ok) || {}).text;
  list.appendChild(drawAnswered(q.draw, text, ok, /^\d+$/.test(String(okT)) ? Number(okT) : null));
}
/**
 * 숫자판의 확인·모르겠어요 → 보기 번호. 어느 보기와도 다른 값("짐작한 답")·모르겠어요는 이름표 없는 보기로 덧붙여
 * 같은 채점 길로 보낸다 (풀이 카드·틀린 이유·쌍둥이·❓가 그대로 돈다). ❓ 복사문의 보기 목록에서는 뺀다(mathask).
 * 화면에서 빠진 오개념 오답 후보와 같은 값이면(matchTyped의 known) 그 이름표를 단 보기로 덧붙인다 — 짐작이 아니다 (Codex 36차 #3)
 */
function typedHooks(q, spec, go) {
  const extra = (text, flag) => { q.choices.push({ text, ok: false, [flag]: true }); return q.choices.length - 1; };
  return {
    onSubmit: (typed) => {
      // 🪞 모눈 판은 찍은 자리가 곧 보기 글자(후보 점 ㉡) — 어느 후보와도 다르면 "(8, 4)"라 짐작으로 간다
      const res = spec ? matchTyped(q, typed, spec) : { i: q.choices.findIndex((c) => c.text === typed.text) };
      // 값은 맞는데 꼴·약분만 틀린 답은 "짐작"이 아니다 — 틀림은 그대로, 기록은 pf(꼴/약분)로 (Codex 18차 #4)
      const miss = res.i < 0 && (res.reason === 'form' || res.reason === 'reduce') ? res.reason : null;
      const tagged = () => { q.choices.push({ text: typed.text, ok: false, tag: res.known.tag, typedTag: true }); return q.choices.length - 1; };
      const i = res.i >= 0 ? res.i : res.known ? tagged() : extra(typed.text, miss ? 'formMiss' : 'guess');
      go(i, { text: typed.text, note: res.note, guess: res.i < 0 && !miss && !res.known, form: miss });
    },
    onIdk: () => go(extra('모르겠어요', 'idk'), { text: '모르겠어요', note: null, idk: true }),
  };
}

/**
 * 답을 고름 — 채점(한 번만)하고 그린다.
 * typed: 🔢 숫자판으로 쓴 답 { text 친 그대로, note 한 줄 안내, guess 어느 보기와도 다름, idk 모르겠어요 } — 없으면 보기를 누른 것
 */
function answer(i, list, card, typed = null) {
  const r = ui.round;
  if (!r || r.answered) return; // 두 번 누르면 두 번 세지 않는다
  r.answered = true;
  r.chosenIdx = i;
  const q = r.qs[r.at];
  const ch = q.choices[i];
  if (ch.ok) { r.correct++; sfx.success(); } else { sfx.wrong(); if (ch.tag) r.missTags.push(ch.tag); }
  const sense = senseOf(q);
  const picked = r.senses && r.senses[r.at];
  r.answers.push({
    concept: q.concept, correct: !!ch.ok, kind: q.kind, chosen: ch.text, ...(ch.ok || !ch.tag ? {} : { tag: ch.tag }), // 얼굴·오개념까지 — 📒 일지용
    ...(sense && picked !== undefined ? { sn: picked === sense.ok ? 1 : 0 } : {}), // 🎯 감 잡기가 맞았나
    // 🔢 직접 쓴 답 — 친 그대로 남기고(10/64를 5/32로 바꿔 적지 않는다), 짐작한 값은 g로, 모르겠어요는 "잘 몰랐어요"로
    ...(typed ? { p: 1, chosen: typed.text, ...(typed.guess ? { g: typed.text } : {}), ...(typed.form ? { pf: typed.form } : {}), ...(typed.idk ? { w: 'u' } : {}), ...(typed.note ? { pn: typed.note } : {}) } : {}),
    ...answerSec(r.shownAt), // ⏱ 문제를 보고 답할 때까지 걸린 초 — 📤 기록에만 (찍었는지·생각했는지를 시간으로도 보게, v272)
  });
  saveLive(); // ⏹ 앱을 닫아도 다음에 열 때 그만둔 편으로 남게 (v250)
  paintAnswer(i, list, card, false);
  joyPop(card, !!ch.ok, !(r.rep && r.rep.pay === 0)); // 🎉 파트너 통통·별·⚡ / 「괜찮아!」 (v473) · 같은 날 셋째 편부터(문항 몫 0 — 그만둔 확인 칸·다른 창 편도 연습으로 정산될 수 있다)는 ⚡를 안 날림 (Codex 329·330 P2)
  maybeBattle(); // ⚔️ 아주 가끔 트레이너가 걸어온다 (다음 문항으로 넘어갈 때 열린다)
  maybeRocket(!!ch.ok); // 🚀 세 번 연속 맞히면 로켓단이 탐을 낸다 (다음 문항으로 넘어갈 때 열린다)
  maybeCheer(!ch.ok); // ✨ 포켓몬이 지나가며 응원 (틀린 직후에 더 자주)
}

/** ⏱ 문제를 보인 때부터 지금까지의 초 { s } — 보인 때가 없으면 빈 것 (mathprog.answerSecOf) */
const answerSec = (shownAt) => { const s = answerSecOf(shownAt, Date.now()); return s === null ? {} : { s }; };
/** 저장할 문항 기록에 🎯 감 잡기(sn)·🙈 이유(w)·⏱ 걸린 초(s)를 붙인다 — 실수(w:s)는 mathprog가 오개념·노트에서 뺀다 */
const extraQ = (a) => ({ ...(a.sn === undefined ? {} : { sn: a.sn }), ...(a.w ? { w: a.w } : {}), ...(a.w === 's' && a.sv !== undefined ? { sv: a.sv ? 1 : 0 } : {}), ...(a.p ? { p: 1 } : {}), ...(a.g ? { g: a.g } : {}), ...(a.pf ? { pf: a.pf } : {}), ...(a.rl ? { rl: 1 } : {}), ...(Number.isInteger(a.s) ? { s: a.s } : {}) }); // 📚 rl: 틀린 뒤 배움 한 장 (v302)
/** 개념 편의 문항 기록 — 끝낼 때(applyRound)와 푸는 중 기록(setLive·applyQuit)이 같은 꼴 */
const conceptQs = (r) => r.answers.map((a, i) => ({ k: a.kind, ok: a.correct ? 1 : 0, ...(a.tag ? { tag: a.tag } : {}), ...(a.fixed === undefined ? {} : { fx: a.fixed ? 1 : 0 }), ...(r.qs[i] && r.qs[i].key ? { key: r.qs[i].key } : {}), ...extraQ(a) }));

// ── ⏹ 그만둔 개념 편 (v250, 노가다 탈출구 막기 3단계) ──
// 한 문제라도 답한 개념 편(learn·review·practice — 사다리의 아는 칸은 practice로 연다, ☀️ 개념 편 포함)을 ←로 나가거나 앱을 닫으면 일지에 "그만둠" + 이미 틀린 문항은 🤔 노트.
// 🎒·📊 다녀오기는 멈춤(ui.round가 그대로). 노트 회차·섞어 풀기·💎·❓·진단은 그대로
const isConceptRound = (r) => !!(r && r.id && r.rid && (r.mode === 'learn' || r.mode === 'review' || r.mode === 'practice'));
// 💪 고친 실수 하나까지 통과하는 편 (v279) — 개념 편 중 확인 차례(r.keep — v262 칸 지키기)가 아닌 것 = 처음 배우기·연습 (판정은 저장소의 applyRound)
const slipRound = (r) => isConceptRound(r) && !r.keep && !light(r);
// due: 연 날 확인 차례였나(r.keep) — 그만둘 때 못 통과로 칠지는 정리하는 날이 아니라 이 표시로 (Codex 73차 #1)
const liveOf = (r) => ({ rid: r.rid, id: r.id, mode: r.mode, d: r.day || todayKey(), n: r.qs.length, ...(r.keep ? { due: 1 } : {}), qs: conceptQs(r) });
// 🔒 지금 이 편을 쥔 창 (Codex 62차 #1) — 편마다 브라우저 잠금(Web Locks)을 쥐고, 수학을 여는 다른 창은 쥔 편을 그만둠으로 닫지 않는다.
// 창이 닫히거나 앱이 꺼지면 잠금은 저절로 풀린다. Web Locks가 없는 브라우저는 예전처럼(이 창에 없는 편은 그만둠)
const LOCK_PREFIX = 'shincoach-math-round-';
function holdRoundLock(rid) {
  try {
    if (!rid || ui.locks[rid] || typeof navigator === 'undefined' || !navigator.locks) return;
    const h = { release: null, dropped: false };
    ui.locks[rid] = h;
    navigator.locks.request(`${LOCK_PREFIX}${rid}`, () => (h.dropped ? null : new Promise((res) => { h.release = res; }))).catch(() => {});
  } catch { /* 잠금이 없으면 예전처럼 */ }
}
function releaseRoundLock(rid) {
  const h = ui.locks[rid];
  if (!h) return;
  delete ui.locks[rid];
  h.dropped = true; // 아직 잠금을 못 받았으면 받는 순간 바로 놓는다
  if (h.release) h.release();
}
/** 다른 창(또는 이 창)이 지금 쥐고 있는 편 번호들 */
async function heldRids() {
  try {
    if (typeof navigator === 'undefined' || !navigator.locks || !navigator.locks.query) return new Set();
    const q = await navigator.locks.query();
    return new Set((q.held || []).map((l) => String(l.name || '')).filter((n) => n.startsWith(LOCK_PREFIX)).map((n) => Number(n.slice(LOCK_PREFIX.length))));
  } catch { return new Set(); }
}
/**
 * 답할 때마다 푸는 중인 편을 적어 둔다(편마다 따로) — 기다리지 않는다. 못 적으면 다음 답에서 편 전체를 다시 적고, ←로 나가면 화면의 기록으로 적는다.
 * (적기가 끝나기 전에 앱이 꺼지면 그 마지막 답은 못 남길 수 있다 — 닫는 순간의 저장에는 기대지 않는다)
 */
function saveLive() {
  const r = ui.round;
  if (!isConceptRound(r) || !r.answers.length || r.saving) return;
  const live = liveOf(r);
  updateMath((s) => { setLive(s, live); }).catch(() => {});
}
/**
 * ←로 나갈 때 — 답한 개념 편이면 그만둠으로 적는다(화면의 기록으로 — 마지막 답이 아직 안 적혔어도). 저장 중인 편은 finishRound가 끝낸다.
 * 못 적었으면 기억해 두었다가 다음에 수학을 열 때 다시 적는다 (Codex 62차 #4). 잠금은 적기가 끝난 뒤에 놓는다 — 그 사이 다른 창이 옛 적기로 닫지 않게
 */
function quitLive(r = ui.round) {
  if (!isConceptRound(r) || r.saving) return;
  if (!r.answers.length) { releaseRoundLock(r.rid); return; }
  const live = liveOf(r);
  updateMath((s) => { applyQuit(s, live, todayKey()); })
    .catch(() => { ui.unsaved.push(live); })
    .finally(() => releaseRoundLock(live.rid));
}
/**
 * ⛺ ←로 나갈 때 (v377 — 2026-11-01 기본안 「추천대로」) — 답한 개념 편은 그만둠으로 적지 않고 그 자리에 둔다(ui.parked · 잠금도 그대로).
 * 같은 날 같은 칸을 다시 열면 같은 문제에서 이어 간다(startRound) — 새 문제를 뽑지 않으니 「그만두고 다시 뽑기」 꾀는 그대로 막힌다.
 * 다른 칸 편을 열면 그때 그만둠으로 적고, 앱을 닫으면 다음에 열 때 정리(applyQuit — 확인 편이면 칸 그대로 · 그날은 연습).
 */
function parkRound() {
  const r = ui.round;
  // 배틀로 넘어가는 중(moving)이면 세우지 않는다 — 문항은 올랐는데 답 표시가 남아 다시 열면 막혔다 (🔍 Codex 181차 #1)
  if (isConceptRound(r) && r.answers.length && !r.saving && !r.moving && r.at < r.qs.length && r.day === todayKey()) {
    if (ui.parked && ui.parked !== r) quitLive(ui.parked);
    ui.parked = r;
    saveLive();
    return;
  }
  quitLive();
}
/** ⛺ 세워 둔 편을 버린다(그만둠으로 적음) — 다른 칸 편을 열 때 · 날이 바뀌었을 때 */
function dropParked() {
  const p = ui.parked;
  if (!p) return;
  ui.parked = null;
  quitLive(p);
}

/**
 * 수학을 열 때 — 못 적은 그만둠을 다시 적고, 쥔 창이 없는 푸는 중 편(앱을 닫아 못 끝낸 편)을 그만둠으로 정리한다.
 * 다른 창이 쥔 편·이 창이 푸는 편은 그대로 (Codex 62차 #1)
 */
async function settleLive(state) {
  const r = ui.round;
  const p = ui.parked; // ⛺ 이 창에 세워 둔 편도 푸는 중 (v377 — 잠금이 없는 브라우저에서도 그만둠으로 닫지 않게)
  const waiting = Object.values((state && state.lives) || {}).filter((l) => l && !(r && r.rid === l.rid) && !(p && p.rid === l.rid));
  if (!state || (!waiting.length && !ui.unsaved.length)) return state;
  const held = await heldRids();
  // 잠금을 보기 **전에** 본 편만 정리한다 — 잠금을 본 뒤에 다른 창이 막 시작해 적은 편은 이 목록에 없다 (Codex 63차 #3)
  const settle = new Set(waiting.map((l) => l.rid).filter((rid) => !held.has(rid)));
  const redo = ui.unsaved.slice();
  try {
    const next = await updateMath((s) => {
      const today = todayKey();
      for (const u of redo) applyQuit(s, u, today);
      settleLives(s, liveKeep(s, settle, ui.round && ui.round.rid), today);
    });
    ui.unsaved = ui.unsaved.filter((u) => !redo.includes(u));
    return next;
  } catch { return state; }
}

/**
 * 🙈 틀린 이유 고르기 — 고를 때까지 다음 버튼이 잠긴다.
 * "실수"는 바로 빼 주지 않고 확인 대기(a.sv = 0) — 같은 틀 쌍둥이를 맞히면(answerTwin) 그때 오개념 이름표를 거두고 노트에서 뺀다.
 * 쌍둥이가 없는 문제(③⭐)는 노트에 남겨 다음에 다시 묻고, 💎·틀 없는 문제는 기록에만 남는다 (v251, 노가다 탈출구 막기 4단계)
 * @param {'twin'|'twinNote'|'note'|'log'} way 실수를 어떻게 확인하나 (slipWayOf)
 */
function whyBlock(a, next, onDone, way = 'twin') {
  const box = el('div', 'math-why');
  box.appendChild(el('div', 'math-solve-h', `🙈 왜 틀렸을까요? 솔직하게 골라요${SLIP_HEAD[way] || ''}`));
  const row = el('div', 'math-why-row');
  for (const [code, label] of WHY) {
    const b = el('button', 'btn math-why-btn', label);
    b.type = 'button';
    b.addEventListener('click', () => {
      a.w = code;
      if (code === 's') a.sv = 0; else delete a.sv; // 🙈 실수는 확인 대기 — 오개념 이름표는 쌍둥이를 맞힐 때 거둔다
      saveLive(); // 그만두면 확인 전 실수는 노트에 남는다
      box.replaceWith(whyPicked(a, way));
      next.disabled = false;
      onDone && onDone();
    });
    row.appendChild(b);
  }
  box.appendChild(row);
  return box;
}
const WHY_SAID = { c: '🤔 헷갈렸다고 했어요 — 풀이를 읽고 비슷한 문제로 확인해요.', u: '😶 잘 몰랐다고 했어요 — 괜찮아요, 풀이를 천천히 읽어요.' };
// 🙈 실수를 어떻게 확인하나에 맞춘 말 — 하지 않는 일을 약속하지 않게 (Codex 63차 #4)
//   twin: 쌍둥이로 확인 · twinNote: 이미 노트에 있는 문제(노트는 남는다) · note: 쌍둥이가 없어 노트에 · log: 💎·틀 없는 문제(노트 없음, 기록에만)
const SLIP_HEAD = { twin: ' — 실수라면 비슷한 문제로 확인해요', twinNote: ' — 실수라면 비슷한 문제로 확인해요', note: ' — 실수여도 노트에 남겨 다음에 다시 물어볼게요', log: '', afterOk: ' (아까 틀린 문제)', afterNo: ' (아까 틀린 문제)' }; // after*: v377 비슷한 문제를 푼 뒤에 묻기
const SLIP_SAID = {
  twin: '🙈 실수라고 했어요 — 비슷한 문제를 맞히면 오답 노트에 안 남겨요.',
  twinNote: '🙈 실수라고 했어요 — 비슷한 문제로 확인해 봐요.',
  note: '🙈 실수라고 했어요 — 이 문제는 비슷한 문제가 없어서 노트에 남겨 두고 다음에 다시 물어볼게요.',
  log: '🙈 실수라고 했어요 — 이번 답은 기록에 남겨 둘게요. 풀이를 한 번 더 읽어 봐요.',
  afterOk: '🙈 실수라고 했어요 — 비슷한 문제를 맞혔어요.',
  afterNo: '🙈 실수라고 했어요 — 비슷한 문제도 틀려서 노트에 남겨 두고 다음에 다시 물어볼게요.',
};
/** 이 문제에서 실수를 어떻게 확인하나 — 쌍둥이가 나오면 twin(노트 문제면 twinNote), 아니면 노트가 생기는 문제는 note, 💎·틀 없는 문제는 log */
function slipWayOf(r, q, canTwin) {
  if (canTwin) return q.fromNote ? 'twinNote' : 'twin';
  return r.mode === 'special' || !q.key ? 'log' : 'note';
}
function whyPicked(a, way = 'twin') {
  return el('p', 'math-why-picked', a.w === 's' ? (SLIP_SAID[way] || SLIP_SAID.twin) : (WHY_SAID[a.w] || ''));
}

// ───────────────────── 📚 틀리면 배움 한 장 (v302) ─────────────────────
// 틀린 화면은 🔍·▶ 한 줄씩·🙈를 다 지나야 다음이 열려 틀린 순간이 길었다 →
// 처음 배우기·확인·연습·☀️ 편과 🎲 섞어 풀기에서 비슷한 문제가 나오는 문항은 그 칸의 배움 한 장 → 바로 비슷한 문제 (mathprog RELEARN_MODES)

/**
 * 틀린 문항 칸의 배움 글 { title, pages, rule, story } — 단계식 배움(lessonOf)이 있는 줄기는 그 장들, 없으면(A 분수) 📖 이야기 한 장.
 * 줄기는 문항의 칸에서 찾는다(stemOf — ☀️ 섞어 풀기도 지금 줄기와 같지만 화면 상태에 기대지 않게). 못 만들면 null(예전 풀이 길)
 */
function relearnOf(q, r) {
  const sx = stemOf(q.concept);
  if (!sx || !sx.gen) return null;
  const opts = optsFor(sx.key);
  try {
    if (sx.lesson && sx.gen.lessonOf) {
      const L = sx.gen.lessonOf(q.concept, r.seed || 0, opts);
      return L && Array.isArray(L.pages) && L.pages.length ? { title: L.title, pages: L.pages, rule: L.rule || '', story: false } : null;
    }
    if (sx.gen.conceptStory) {
      const st = sx.gen.conceptStory(q.concept, r.seed || 0, opts);
      const c = conceptOf(q.concept);
      return st && st.text ? { title: st.title, pages: [{ say: st.text, check: null }], rule: (c && c.idea) || '', story: true } : null;
    }
  } catch { /* 글을 못 만들면 예전 풀이 길 */ }
  return null;
}

/**
 * 📚 배움 한 장 — 틀린 바로 그 자리에. 그 문제와 가장 닮은 장부터(relearnPage) · ◀ ▶로 다른 장 · ✋ 확인은 건너뛰어도 된다(비슷한 문제가 확인).
 * 방금 문제 풀이는 접어 두고 열면 그대로(한 줄씩·🔍 없이). 보던 장은 이 답의 기록(a.rp — 저장 안 함)에 — 🎒·📊에 다녀와도 그 장
 */
function relearnBox(q, shown, a, L, kl) {
  const box = el('div', 'math-relearn');
  box.appendChild(el('p', 'math-fb no', shown.idk ? '괜찮아요 — 배운 것 한 장만 보고 비슷한 문제로 해 봐요.' : '아쉬워요 — 괜찮아요. 배운 것 한 장만 보고 비슷한 문제로 다시 해 봐요.'));
  if (kl) box.appendChild(el('p', 'math-keep', kl));
  const n = L.pages.length;
  if (!Number.isInteger(a.rp) || a.rp < 0 || a.rp >= n) a.rp = relearnPage(q.q, L.pages);
  const slot = el('div', 'math-relearn-page');
  const draw = () => {
    slot.innerHTML = '';
    const p = L.pages[a.rp];
    const top = el('div', 'math-q-top');
    top.appendChild(el('span', 'math-eyebrow', `📚 다시 보기 · ${nameOf(q.concept)}`)); // 몇 장 중 몇째는 안 띄운다 — 다 읽어야 하는 것처럼 보이지 않게
    slot.appendChild(top);
    if (L.story && L.title) slot.appendChild(el('h3', 'math-relearn-title', L.title));
    slot.appendChild(storyBody(p.say));
    if (p.check) slot.appendChild(checkBlock(p.check, ((ui.round && ui.round.seed) || 0) + a.rp * 31, () => {}, '✋ 해 볼래요? (건너뛰어도 돼요)'));
    if (L.rule) {
      const rule = el('p', 'math-idea');
      rule.appendChild(document.createTextNode(L.story ? '💡 ' : '📏 한 줄로: '));
      rule.appendChild(richNode(L.rule));
      slot.appendChild(rule);
    }
    if (n > 1) {
      const nav = el('div', 'math-relearn-nav');
      const prev = el('button', 'btn', '◀ 앞 장');
      prev.type = 'button';
      prev.disabled = a.rp === 0;
      prev.addEventListener('click', () => { a.rp = Math.max(0, a.rp - 1); draw(); });
      const fwd = el('button', 'btn', '다음 장 ▶');
      fwd.type = 'button';
      fwd.disabled = a.rp === n - 1;
      fwd.addEventListener('click', () => { a.rp = Math.min(n - 1, a.rp + 1); draw(); });
      nav.appendChild(prev);
      nav.appendChild(fwd);
      slot.appendChild(nav);
    }
  };
  draw();
  box.appendChild(slot);
  const t = el('button', 'btn math-solve-toggle', '📖 방금 문제 풀이 보기');
  t.type = 'button';
  t.addEventListener('click', () => { t.replaceWith(solveCard(q, shown)); });
  box.appendChild(t);
  return box;
}

// ───────────────────── ❓ 아빠에게 묻기 (2026-09-21, 아버님 제안) ─────────────────────
//
// 아이는 "무엇을 모르는지"를 글로 못 쓴다 → 문맥(개념·문항·식·내 답·정답·오개념)은 앱이 담고 아이는 ❓ 한 번 + 한마디(선택).
// 묻는 자리: 😶 잘 몰랐어요 직후 · 🤔 노트 문항을 또 틀렸을 때 · 편 결과 카드. 하루 ASK_DAILY_MAX개, 같은 틀은 하나.
// 답장(📬)은 사다리 위에 먼저 뜨고, 읽어야 ☀️가 열린다(아버님 결정). 읽고 😄 이해했어요 → 같은 틀 문제 하나 → 맞히면 보상 + 🤔 노트 지움.

/** ❓ 제안 블록 — 틀린 문항에서 "잘 몰랐어요"를 골랐거나 🤔 노트 문항을 또 틀렸을 때만. 이미 보냈으면 보냈다는 줄 */
function askOffer(q, a) {
  const r = ui.round;
  if (!r || light(r) || !a || a.correct || (a.w === 's' && a.sv !== 0) || !(a.w === 'u' || q.fromNote) || !q.key) return null; // 확인 전 실수는 ❓ 그대로 (Codex 63차 #2)
  if (a.asked) return el('p', 'math-ask-sent', `📮 아빠에게 보냈어요 (❓${a.asked}) — 답장이 오면 📬로 알려 줄게요`);
  const box = el('div', 'math-ask');
  box.appendChild(el('p', 'math-ask-lead', q.fromNote ? '❓ 아직 헷갈리면 아빠에게 물어볼까요? 문제는 앱이 그대로 보내요.' : '❓ 잘 몰랐다면 아빠에게 물어볼래요? 문제는 앱이 그대로 보내요.'));
  const b = el('button', 'btn math-ask-btn', '❓ 아빠에게 물어보기');
  b.type = 'button';
  b.addEventListener('click', () => { box.replaceWith(askForm(askContext(q, a), (res) => { if (res.ok) a.asked = res.ask.no; })); });
  box.appendChild(b);
  return box;
}

/** 📮 보내기 폼 — 한마디는 선택. 저장은 updateMath 한 트랜잭션(하루 개수·중복은 저장소 상태로 판정) */
function askForm(ctx, onSent) {
  const box = el('div', 'math-ask math-ask-form');
  box.appendChild(el('p', 'math-ask-lead', '한마디 덧붙일래요? 안 써도 돼요.'));
  const ta = el('textarea', 'math-ask-input');
  ta.rows = 2; ta.maxLength = 200; ta.placeholder = '예) 왜 분모는 안 더해요?';
  box.appendChild(ta);
  const row = el('div', 'math-actions');
  const send = el('button', 'btn btn-primary', '📮 보내기');
  send.type = 'button';
  const skip = el('button', 'btn', '안 할래요');
  skip.type = 'button';
  skip.addEventListener('click', () => box.remove());
  send.addEventListener('click', async () => {
    send.disabled = true; skip.disabled = true;
    const today = todayKey();
    let res = null;
    try { ui.state = await updateMath((m) => { res = addAsk(m, ctx, today, ta.value); }); }
    catch (err) {
      send.disabled = false; skip.disabled = false;
      box.appendChild(el('p', 'math-note', `저장을 못 했어요 — 한 번 더 눌러 주세요 (${String((err && err.message) || err)})`));
      return;
    }
    const msg = res.ok ? `📮 아빠에게 보냈어요 (❓${res.ask.no}). 답장이 오면 📬로 알려 줄게요.`
      : res.reason === 'dup' ? '이미 물어본 문제예요 — 아빠 답장을 기다려요.'
        : `오늘은 ${ASK_DAILY_MAX}개를 다 물어봤어요. 내일 또 물어봐요.`;
    box.replaceWith(el('p', 'math-ask-sent', msg));
    if (onSent) onSent(res);
  });
  row.appendChild(send); row.appendChild(skip);
  box.appendChild(row);
  return box;
}

/** 편 결과 카드의 ❓ — 틀린 문항(실수 제외, 아직 안 보낸 것) 중 하나를 골라 보낸다 */
function askOfferForRound(r, state, today) {
  if (!r || light(r) || r.mode === 'notes') return null;
  if (askedToday(state, today) >= ASK_DAILY_MAX) return null;
  const wrongs = r.answers.map((a, i) => ({ a, q: r.qs[i] })).filter((x) => x.a && !x.a.correct && !(x.a.w === 's' && x.a.sv !== 0) && !x.a.asked && x.q && x.q.key && !pendingAskFor(state, x.q.concept, x.q.key));
  if (!wrongs.length) return null;
  const box = el('div', 'math-ask');
  box.appendChild(el('p', 'math-ask-lead', '❓ 아빠에게 물어볼 게 있어요? 틀린 문제를 골라요 — 문제는 앱이 그대로 보내요.'));
  for (const x of wrongs) {
    const q1 = oneLine(x.q.q);
    const b = el('button', 'btn math-ask-btn', `❓ ${KIND_LABEL[x.q.kind] || ''} · ${cutLine(fixNumJosa(q1), 26)}`);
    b.type = 'button';
    b.addEventListener('click', () => { box.replaceWith(askForm(askContext(x.q, x.a), (res) => { if (res.ok) x.a.asked = res.ask.no; })); });
    box.appendChild(b);
  }
  return box;
}

/**
 * 💬 아빠 답장을 붙인다 — 이미 붙은 글은 건너뛰어 여러 번 불려도 안전. 못 받으면 그대로.
 * ★ (2026-10-07 Codex 35차 #1) 예전엔 공개 저장소 coach/math/replies.json(배포)으로 와서 "진우야, …" 답장이 공개됐다 →
 *   비공개 저장소(shincoach-data) math/replies.json을 이 기기 열쇠로 읽는다 (📤 기록 보내기와 같은 열쇠, 배포 필요 없음)
 */
async function syncMathReplies(state) {
  const { readPrivateList, PRIVATE_REPLIES } = await import('./upload.js');
  const list = await readPrivateList(PRIVATE_REPLIES);
  if (!list.length) return state;
  const probe = JSON.parse(JSON.stringify(state));
  const todo = list.filter((e) => e && applyReply(probe, e.no, e.text));
  if (!todo.length) return state;
  try { return await updateMath((m) => { for (const e of todo) applyReply(m, e.no, e.text); }); } catch { return state; }
}

/**
 * 📬 아빠 답장은 사다리를 그린 뒤 뒤에서 받는다 (v443 · 11-26 점검) — 영어 교정·국어·논술 답장과 같은 꼴.
 * 예전엔 renderMath가 이 받기(인터넷 왕복 · 시간 제한 없음)를 기다린 뒤에야 사다리를 그려, 와이파이는 붙었는데 인터넷이 먹통이면
 * 기기 안에 다 있는 수학이 「불러오는 중…」에서 멈췄다(들어올 때마다 · 🎒·📊를 다녀올 때도).
 * 새 답장이 붙었을 때만(저장된 최신 기록이 돌아온다) ui.state를 바꾸고 사다리가 떠 있으면 다시 그린다 — 못 받았거나 새것이 없으면
 * 아무것도 안 한다(받는 사이 다른 저장이 바꾼 ui.state를 낡은 기록으로 덮지 않게). 받는 중에 또 불리면 겹쳐 받지 않는다.
 */
let replySync = null;
function syncRepliesLater() {
  if (replySync || !ui.state) return replySync || undefined;
  const from = ui.state;
  replySync = syncMathReplies(from)
    .then((next) => { if (next && next !== from) { ui.state = next; refreshLadderIfShown(); } })
    .catch(() => {})
    .finally(() => { replySync = null; });
  return replySync;
}

/** 📬 답장 화면 — 문맥(문제·내 답·정답·내 한마디) + 💬 아빠 답장(그림 지시문 가능) → 😄 이해했어요 / 😶 아직 모르겠어요 */
async function renderReply(ask, note = '') {
  ui.daily = null;
  const run = ++ui.run;
  try { ui.state = await updateMath((s) => { markAskRead(s, ask.id); }); } catch { /* 읽음 표시는 다음에 */ }
  if (run !== ui.run) return;
  ask = ((ui.state && ui.state.asks) || []).find((x) => x && x.id === ask.id) || ask; // 다른 창에서 답장이 더 붙었을 수 있다 — 최신으로 (Codex 4차 #5)
  const seenT = (ask.replies && ask.replies.length) ? ask.replies[ask.replies.length - 1].t : 0;
  const m = clearMain();
  const card = el('section', 'math-card math-reply');
  card.appendChild(el('div', 'math-eyebrow', `📬 아빠의 답장 · ❓${ask.no} · ${nameOf(ask.concept)}`));
  if (note) card.appendChild(el('p', 'math-ask-sent', note));
  const ctx = el('div', 'math-reply-ctx');
  const qt = el('div', 'math-qt'); qt.appendChild(qtNode(ask.q)); ctx.appendChild(qt);
  if (ask.expr) { const ex = el('p', 'math-expr'); ex.appendChild(richNode(ask.expr)); ctx.appendChild(ex); }
  const my = el('p', 'math-reply-my'); my.appendChild(document.createTextNode('❌ 내 답: ')); my.appendChild(richNode(ask.my || '(없음)')); ctx.appendChild(my);
  const an = el('p', 'math-reply-ans'); an.appendChild(document.createTextNode('✔ 정답: ')); an.appendChild(richNode(ask.ans)); ctx.appendChild(an);
  if (ask.kid) ctx.appendChild(el('p', 'math-reply-kid', `🙋 내가 물은 것: "${ask.kid}"`));
  card.appendChild(ctx);
  const replies = ask.replies || [];
  replies.forEach((rp, i) => {
    const box = el('div', 'math-reply-body');
    box.appendChild(el('div', 'math-solve-h', i === 0 ? '💬 아빠' : `💬 아빠 — ${i + 1}번째 답장`));
    box.appendChild(storyBody(rp.text));
    card.appendChild(box);
    const ag = (ask.again || [])[i];
    if (ag && i < replies.length - 1) card.appendChild(el('p', 'math-reply-kid', `🙋 나: 아직 모르겠어요${ag.kid ? ` — "${ag.kid}"` : ''}`));
  });
  if (!replies.length) card.appendChild(el('p', 'math-p', '답장 글이 비어 있어요 — 아빠에게 말해 주세요.'));

  const row = el('div', 'math-actions');
  const yes = el('button', 'btn btn-primary btn-big-wide', '😄 이해했어요');
  yes.type = 'button';
  const no = el('button', 'btn btn-big-wide', '😶 아직 모르겠어요');
  no.type = 'button';
  yes.addEventListener('click', async () => {
    yes.disabled = true; no.disabled = true;
    let res = false;
    try { ui.state = await updateMath((s) => { res = decideAsk(s, ask.id, true, '', seenT); }); }
    catch (err) { yes.disabled = false; no.disabled = false; card.appendChild(el('p', 'math-note', `저장을 못 했어요 — 한 번 더 (${String((err && err.message) || err)})`)); return; }
    if (res === 'stale') { renderReply(ask, '📬 그 사이에 아빠가 답장을 더 보냈어요 — 이것도 읽어 봐요'); return; }
    if (!res) { nextReplyOrLadder(); return; } // 이미 정해진 질문(다른 창에서) — 조용히 다음으로
    row.replaceWith(askTryOffer(ask));
  });
  no.addEventListener('click', () => { row.replaceWith(againForm(ask, seenT)); });
  if (ask.status === 'understood') {
    // 이미 "이해했어요"라고 한 뒤 다시 온 것(문제를 틀리고 "📬 답장 다시 보기") — 😄 대신 🔁 풀어보기, 😶는 되물음으로 (Codex 4차 #2)
    const again = el('button', 'btn btn-primary btn-big-wide', '🔁 다시 풀어보기');
    again.type = 'button';
    again.addEventListener('click', () => guardStart('math', () => startAskTry(ask)));
    row.appendChild(again); row.appendChild(no);
  } else if (ask.status === 'answered') {
    row.appendChild(yes); row.appendChild(no);
  } else {
    const back = el('button', 'btn btn-primary btn-big-wide', '사다리로'); // fixed·again·closed — 읽기만
    back.type = 'button';
    back.addEventListener('click', () => renderLadder(ui.state));
    row.appendChild(back);
  }
  card.appendChild(row);
  m.appendChild(card);
}

/** 😶 아직 모르겠어요 — 한마디(선택)와 함께 다시 아빠에게 */
function againForm(ask, seenT = undefined) {
  const box = el('div', 'math-ask math-ask-form');
  box.appendChild(el('p', 'math-ask-lead', '어디가 모르겠어요? 한마디 덧붙일래요? 안 써도 돼요.'));
  const ta = el('textarea', 'math-ask-input');
  ta.rows = 2; ta.maxLength = 200; ta.placeholder = '예) 조각 크기가 뭐예요?';
  box.appendChild(ta);
  const row = el('div', 'math-actions');
  const send = el('button', 'btn btn-primary btn-big-wide', '📮 아빠에게 다시 보내기');
  send.type = 'button';
  send.addEventListener('click', async () => {
    send.disabled = true;
    let res = false;
    try { ui.state = await updateMath((s) => { res = decideAsk(s, ask.id, false, ta.value, seenT); }); }
    catch (err) { send.disabled = false; box.appendChild(el('p', 'math-note', `저장을 못 했어요 — 한 번 더 (${String((err && err.message) || err)})`)); return; }
    // 전이가 실제로 됐을 때만 "보냈어요" — 안 됐는데 보냈다고 하면 아이의 메모가 조용히 사라진다 (Codex 4차 #2)
    if (res === 'stale') { renderReply(ask, '📬 그 사이에 아빠가 답장을 더 보냈어요 — 이것도 읽어 봐요'); return; }
    if (!res) { box.replaceWith(afterReplyRow('이 질문은 벌써 끝났어요 — 새로 물어보려면 문제에서 ❓를 눌러요.')); return; }
    box.replaceWith(afterReplyRow('📮 아빠에게 다시 보냈어요. 답장이 오면 📬로 알려 줄게요.'));
  });
  row.appendChild(send);
  box.appendChild(row);
  return box;
}

/** 😄 뒤 — 같은 틀 문제 하나 권유 */
function askTryOffer(ask) {
  const box = el('div', 'math-ask');
  box.appendChild(el('p', 'math-ask-lead', `😄 좋아요! 그럼 이 유형 문제 하나 풀어볼래요? 맞히면 ⚡${ASK_REWARD.xp} 💰${ASK_REWARD.coin} — 🤔 노트에서도 지워져요.`));
  const row = el('div', 'math-actions');
  const go = el('button', 'btn btn-primary btn-big-wide', '🔁 풀어보기');
  go.type = 'button';
  go.addEventListener('click', () => guardStart('math', () => startAskTry(ask)));
  const later = el('button', 'btn btn-big-wide', '나중에');
  later.type = 'button';
  later.addEventListener('click', () => nextReplyOrLadder());
  row.appendChild(go); row.appendChild(later);
  box.appendChild(row);
  return box;
}

function afterReplyRow(msg) {
  const box = el('div', 'math-ask');
  box.appendChild(el('p', 'math-ask-sent', msg));
  const b = el('button', 'btn btn-primary btn-big-wide', '다음 →');
  b.type = 'button';
  b.addEventListener('click', () => nextReplyOrLadder());
  box.appendChild(b);
  return box;
}

/** 안 읽은 답장이 더 있으면 그것부터, 없으면 사다리 */
function nextReplyOrLadder() {
  const left = unreadAsks(ui.state);
  if (left.length) renderReply(left[0]); else renderLadder(ui.state);
}

/** 🔁 답장 뒤 풀어보기 — 같은 틀(want) 한 문제. 감 잡기·이유·쌍둥이 없는 가벼운 편(mode 'ask') */
function startAskTry(ask) {
  const base = (Date.now() % 1000000) | 0;
  // 💎 스페셜 문항으로 물었으면 줄기가 없다 — 같은 얼굴로 새 문제를 만들어 준다.
  //    (전에는 stemOf('special')이 없어 버튼을 눌러도 사다리로 튕겼다, Codex 11차 #6)
  if (ask.concept === 'special') {
    const face = String(ask.k || '').replace('special-', '');
    let sq = null;
    for (let t = 0; t < 8 && !sq; t++) sq = makeSpecial(face, base + t * 7919, { cast: (ui.opts && ui.opts.cast) || [] });
    if (!sq) { renderLadder(ui.state); return; }
    ui.daily = null;
    // 스페셜은 씨앗마다 숫자가 달라 "같은 틀"이 글자 그대로 오지는 않는다 — 같은 **얼굴**이면 인정한다
    ui.round = { id: null, mode: 'ask', qs: [sq], ids: ['special'], askId: ask.id, askNo: ask.no, askSameKey: sq.key === ask.key, at: 0, correct: 0, missTags: [], answers: [], answered: false, seed: base, phase: 'q' };
    renderQuestion();
    return;
  }
  const sx = stemOf(ask.concept);
  if (!sx) { renderLadder(ui.state); return; }
  let q = null; let any = null;
  for (let t = 0; t < 8 && !q; t++) {
    const c = sx.gen.makeQuestion(ask.concept, ask.k, base + t * 7919, { ...optsFor(sx.key), want: { k: ask.k, key: ask.key } });
    if (!c) break;
    any = any || c;
    if (c.key === ask.key) q = c;
  }
  const sameKey = !!q; // 그 틀이 이제 없으면(내용이 바뀌어) 같은 얼굴의 아무 문제로 — 맞혀도 원래 유형의 노트·보너스는 안 준다 (Codex 4차 #7)
  q = q || any;
  if (!q) { renderLadder(ui.state); return; }
  ui.daily = null;
  ui.round = { id: null, mode: 'ask', qs: [q], ids: [ask.concept], askId: ask.id, askNo: ask.no, askSameKey: sameKey, at: 0, correct: 0, missTags: [], answers: [], answered: false, seed: base, phase: 'q' };
  renderQuestion();
}

/** 답한 뒤의 화면 — 보기 표시·피드백·풀이 카드·다음 버튼. 채점은 하지 않는다 (복원에도 쓴다) */
function paintAnswer(i, list, card, restoring) {
  const r = ui.round;
  const q = r.qs[r.at];
  const ch = q.choices[i];
  const okIdx = q.choices.findIndex((x) => x.ok);
  for (const b of list.querySelectorAll('.math-choice')) {
    b.disabled = true;
    const k = Number(b.dataset.i);
    if (k === okIdx) b.classList.add('ok');
    if (k === i && !ch.ok) b.classList.add('no');
  }
  const fb = card.querySelector('.math-feedback');
  fb.innerHTML = '';
  let scrollTo = null;
  let rv = null; // 📖 v248 한 줄씩 열기 · 🔍 돌아보기 (진단·❓풀어보기 같은 가벼운 편은 지금처럼 한꺼번에)
  const a = r.answers[r.at] || {}; // 이 문항의 답 기록 (감 잡기·이유·연 줄 수가 여기 붙는다)
  const sense = senseOf(q);
  // 🔢 숫자판으로 쓴 답 — 숫자판 자리에 "✍️ 내 답"만 남기고, 풀이 카드의 "내 답"도 친 그대로
  const shown = a.p ? { ...ch, text: a.chosen || ch.text } : ch;
  if (list.classList.contains('is-pad')) typedAnswered(list, q, shown.text, !!ch.ok);
  if (a.pn) fb.appendChild(el('p', `math-pad-note ${ch.ok ? 'ok' : 'no'}`, a.pn)); // "약분하면 3/4" · "분수로 나타내야 해요"
  // 🎲 섞어 풀기는 답하기 전엔 개념 이름을 숨긴다("어떤 개념인지 알아내기"가 목적) — 답한 뒤에 알려 준다 (Codex 3차 #8)
  if (r.mode === 'mix' || r.mode === 'quick') fb.appendChild(el('p', 'math-mix-concept', `📚 ${nameOf(q.concept)} 문제였어요`)); // ⚡도 섞인 판 (v354)
  const canTwin = !ch.ok && q.solve && (q.kind === 'calc' || q.kind === 'misread') && !light(r) && q.key;
  // 📚 틀린 순간을 짧게 — 그 칸의 배움 한 장 → 비슷한 문제 (v302). 비슷한 문제가 나오는 문항만 · 배움 글을 못 만들면 예전 풀이 길
  const relearn = canTwin && RELEARN_MODES.has(r.mode) ? relearnOf(q, r) : null;
  // 🌱 개념 편의 첫 오답은 가볍게 (v377 — 2026-11-01 기본안 「추천대로」): 「하나는 틀려도 돼요」 · 정답 · 비슷한 문제 단추만 —
  //   📚 배움 한 장·풀이는 눌러야 펼침 · 🙈 이유는 비슷한 문제 화면에서(paintTwin) · 비슷한 문제도 틀리면 그때는 예전처럼 풀이
  const soft = !ch.ok && canTwin && isConceptRound(r) && r.answers.slice(0, r.at).every((x) => x && x.correct);
  if (ch.ok) {
    fb.appendChild(el('p', 'math-fb ok', ['맞았어요! 🎉', '정확해요! ⭐', '바로 그거예요! 👍'][r.at % 3]));
    // 맞혀도 풀이는 접어 두고 볼 수 있게 — "왜 맞았는지"도 개념이다
    if (q.solve) {
      const t = el('button', 'btn math-solve-toggle', '📖 풀이 보기');
      t.type = 'button';
      t.addEventListener('click', () => { t.replaceWith(solveCard(q, shown)); });
      fb.appendChild(t);
    }
  } else {
    // 💪 오늘 확인 차례인 칸에서 처음 틀렸고 비슷한 문제가 나오면 — 그만두지 않아도 된다는 걸 풀이보다 먼저 (v262)
    //    처음 배우기·연습 편은 "비슷한 문제를 맞히고 끝까지 풀면 통과" (v279)
    const kl = canTwin && r.answers.slice(0, r.at).every((x) => x && x.correct) ? (r.keep ? keepLine(r.keep, 'wrong') : slipRound(r) ? slipLine('wrong') : null) : null;
    if (soft) {
      if (!kl) fb.appendChild(el('p', 'math-fb soft', '괜찮아요! 💪 하나는 틀려도 돼요.')); // 💪 칸 지키기 말이 있으면 그 말이 같은 뜻 — 두 번 말하지 않게
      const right = q.choices.find((x) => x.ok);
      if (right) { const ans = el('p', 'math-soft-answer'); ans.appendChild(document.createTextNode('정답: ')); ans.appendChild(richNode(right.text)); fb.appendChild(ans); }
      if (kl) fb.appendChild(el('p', 'math-keep', kl));
      const more = el('button', 'btn math-solve-toggle', '📚 어떻게 푸는지 다시 보기');
      more.type = 'button';
      more.addEventListener('click', () => {
        if (relearn) { if (!a.rl) { a.rl = 1; saveLive(); } more.replaceWith(relearnBox(q, shown, a, relearn, null)); } // 📚 본 표시는 펼쳤을 때만 (v302 rl)
        else more.replaceWith(solveCard(q, shown));
      });
      fb.appendChild(more);
      if (!relearn) a.whyLater = 1; // 🙈 비슷한 문제를 푼 뒤에 묻는다 (배움 한 장 길은 v302처럼 묻지 않음)
      const offer = askOffer(q, a);
      if (offer) fb.appendChild(offer);
    } else if (relearn) {
      if (!a.rl) { a.rl = 1; saveLive(); } // 📚 본 표시 — 여기서 그만두거나 앱을 닫아도 일지에 남게
      scrollTo = relearnBox(q, shown, a, relearn, kl);
      fb.appendChild(scrollTo);
      const offer = askOffer(q, a); // ❓ 🤔 노트 문항·🤷 모르겠어요는 아빠에게 묻기 그대로
      if (offer) fb.appendChild(offer);
    } else {
      const p = el('p', 'math-fb no');
      const showTag = ch.tag && !META_TAGS.has(ch.tag);
      p.appendChild(document.createTextNode(showTag ? `아쉬워요 — 이건 "${ch.tag}"이에요.` : ch.idk ? '괜찮아요 — 풀이를 천천히 읽어 봐요.' : '아쉬워요.'));
      fb.appendChild(p);
      if (kl) fb.appendChild(el('p', 'math-keep', kl));
      rv = light(r) ? null : { st: a, seed: (r.seed || 0) + r.at * 7919 };
      scrollTo = solveCard(q, shown, rv); // 틀린 직후가 가르치기 제일 좋은 순간 — 이름표만 붙이고 넘어가지 않는다 (2026-09-21)
      fb.appendChild(scrollTo);
    }
  }
  // 🎯 감 잡기 결과 — 답을 본 뒤에야 알려 준다
  if (sense && a.sn !== undefined) {
    const s = el('p', `math-sense-verdict ${a.sn ? 'ok' : 'no'}`);
    const noun = sense.nouns[sense.ok];
    s.appendChild(document.createTextNode(a.sn ? '🎯 감 잡기도 맞았어요 — 답은 ' : `🎯 감 잡기는 "${sense.options[r.senses[r.at]]}"라고 했는데, 답은 `));
    s.appendChild(richNode(noun));
    s.appendChild(document.createTextNode(a.sn ? '' : `${numTail(noun) ? numJosa(noun, '이었어요', '였어요') : josa(noun, '이었어요', '였어요')}. 계산 전에 어느 쪽일지 한 번 더 생각해요.`));
    fb.appendChild(s);
  }
  const next = el('button', 'btn btn-primary btn-big-wide', soft ? '비슷한 문제로 다시 해 보기 →' : canTwin ? (relearn ? '비슷한 문제 풀어 볼게요 →' : '알겠어요, 비슷한 문제 하나 더 →') : r.at + 1 < r.qs.length ? '다음 →' : '결과 보기');
  next.type = 'button';
  next.addEventListener('click', () => { if (canTwin) startTwin(); else advance(); });
  // 🙈 틀린 이유 — 고를 때까지 다음이 잠긴다 (진단 제외). 복원이면 고른 것을 보여 준다
  // v248: 📖 풀이를 다 열고 🔍 돌아보기를 마친 **뒤에** 나온다 — 그때까지 다음도 잠김
  // 📚 배움 한 장 길은 🔍·한 줄씩·🙈 없이 바로 비슷한 문제로 (v302)
  if (!ch.ok && !light(r) && !relearn && !soft) {
    const slot = el('div', 'math-why-slot');
    fb.appendChild(slot);
    next.disabled = true;
    const afterReview = (byKid) => {
      const way = slipWayOf(r, q, canTwin);
      if (a.w) { slot.appendChild(whyPicked(a, way)); const offer = askOffer(q, a); if (offer) slot.appendChild(offer); next.disabled = false; }
      else slot.appendChild(whyBlock(a, next, () => { const offer = askOffer(q, a); if (offer) next.before(offer); }, way));
      if (byKid) { slot.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); focusQuiet(slot.querySelector('.math-why-btn') || next); }
    };
    if (!rv || rv.done) afterReview(false);
    else rv.onDone = () => afterReview(true);
  }
  fb.appendChild(next);
  // 포커스가 버튼으로 가면서 화면이 풀이 아래로 밀리면 아이가 풀이를 못 본다 (Codex #10) — 풀이 카드 머리를 보이게
  focusQuiet(next);
  if (scrollTo && !restoring) scrollTo.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function focusQuiet(elm) {
  try { elm.focus({ preventScroll: true }); } catch { elm.focus(); }
}

/** 다음 문항으로 (쌍둥이가 있었으면 지운다). ⚔️ 걸어 둔 배틀이 있으면 여기서 먼저 연다 */
function advance() {
  const r = ui.round;
  if (!r || r.moving) return; // 연타 방지 — 배틀 트랜잭션을 기다리는 사이 두 번 누르면 at이 두 번 올라 문항을 건너뛴다 (Codex 9차 #1)
  r.moving = true;
  r.twin = null;
  r.at += 1;
  const last = r.at >= r.qs.length;
  const go = () => {
    if (ui.round === r) r.moving = false;
    if (!ui.round) return;
    if (ui.round.at < ui.round.qs.length) renderQuestion(); else finishRound();
  };
  // ⚔️ 배틀은 **저장이 끝난 뒤에**. 마지막 문항에서 배틀을 먼저 열면, 일일 횟수 트랜잭션을 기다리는 사이
  // 아이가 홈으로 나갔을 때 ui.round가 지워져 **다 푼 편의 기록·보상이 통째로 사라진다** (Codex 9차 #1).
  if (ui.battlePending && !last) { startMathBattle(go); return; }
  if (ui.rocketPending && !last) { startRocket(go); return; } // 🚀 배틀과 같은 까닭으로 마지막 문항 뒤에는 열지 않는다
  ui.rocketPending = false;
  go();
}
// ───────────────────── ✨ 응원 포켓몬 ─────────────────────
//
// 아버님 아이디어(2026-09-23): "수학은 약간 어렵고 지겨울 수도 있으니, 갑자기 화면 밖에서
// 아이가 얻은 포켓몬이 나타나 '힘내라~ 넌 할 수 있어!' 하고 지나갔으면 좋겠다."
//
// 규칙은 cheer.js(순수)에, 여기서는 그리기만. **아이 조작을 막지 않는 것**이 첫째라
// pointer-events:none 으로 탭이 통과하고, 화면 아래쪽으로만 지나가 보기·다음 버튼을 안 가린다.

/** 문항을 끝낼 때마다 — 확률이 맞으면 포켓몬 하나가 지나간다 */
function maybeCheer(wrong) {
  const today = todayKey();
  if (ui.cheer.d !== today) ui.cheer = { cd: 0, n: 0, d: today, last: '', timer: ui.cheer.timer };
  if (ui.cheer.cd > 0) { ui.cheer.cd--; return; }
  if (ui.battlePending || ui.battleOpen || ui.catching) return; // 큰 화면이 열릴 참이면 비켜 준다
  if (!shouldCheer({ wrong, cooldown: 0, todayCount: ui.cheer.n })) return; // n은 이 창을 켠 뒤 본 수 (장식이라 저장하지 않는다)
  const mon = pickCheerer(myCheerMons(), getPartner());
  if (!mon) return; // 아직 잡은 포켓몬이 없거나 그림을 못 받았다
  runCheer(mon, wrong);
}

/** 응원하러 나올 수 있는 포켓몬: 잡은 것 중 그림이 있는 것 (😴 지친 애도 응원은 한다) */
function myCheerMons() {
  const caught = getProfileSnapshot().caught;
  // 🧬 진화로 보낸 모습은 응원하러 오지 않는다 — 도감에만 남은 포켓몬이 걸어 다니면 이상하다 (Codex 10차 #4)
  return Object.keys(caught).filter((k) => haveCount(k) > 0).map(Number).map((id) => {
    const r = ROSTER.find((m) => m.id === id);
    const c = (ui.chars || []).find((x) => x.id === id);
    const look = getLook(id);
    // 🕺 움직이는 도트가 있으면 그걸로 걷는다 (정지 그림이 미끄러지면 "걸어간다"가 안 된다).
    //    🌈 이로치는 일러스트 그대로 — 도트엔 이로치 그림이 없고, 그 색이 볼거리다
    const shiny = look && (look.formUrl || look.shinyUrl); // 🟢 지가르데 모습 그림도 (v359 — 도트는 50%폼뿐)
    return { id, ko: r ? r.ko : String(id), url: shiny || (c ? c.url : ''), dot: shiny ? null : animUrl(id), look };
  }).filter((m) => m.url || m.dot);
}

/** 한 번 지나가게 한다 */
/** 🐾 문제 글에 잡은 포켓몬이 나오면 그 그림을 글 옆에 (그림을 못 받으면 글만 · 영상 출연진은 글만 — v473) */
function castPic(qt, q, draw) {
  try {
    // 이름 후보 = 문제 이름을 뽑는 목록과 같게(잡은 적 있는 포켓몬 — ui.opts.names)
    const mon = castMonOf(qTextOf(q, draw), ROSTER.filter((r) => caughtCount(r.id) > 0));
    if (!mon) return;
    qt.insertBefore(monFigure('mj-cast', mon.id), qt.firstChild);
    qt.classList.add('has-cast');
  } catch { /* 그림은 덤 — 못 붙여도 문제는 그대로 */ }
}

/** 포켓몬 그림 한 칸 — 받아 둔 그림(움직이는 도트·꾸밈 포함) → 없으면 받아 와서 · 못 받으면 칸을 뺀다 (🐾 포켓몬 수학 monImg와 같은 길) */
function monFigure(cls, id) {
  const f = el('span', `mon-figure ${cls}`);
  f.setAttribute('aria-hidden', 'true');
  const img = el('img');
  img.alt = '';
  f.appendChild(img);
  img.addEventListener('error', () => f.remove(), { once: true }); // 받다 만 그림이면 빈 네모 대신 뺀다
  const known = myCheerMons().find((m) => m.id === id);
  const look = known ? known.look : getLook(id);
  const src = known ? (known.url || known.dot) : (characterUrl(id) || artUrl(id));
  if (src) setFigure(f, src, known && !known.url ? null : look);
  else ensureArt(id).then((u) => { if (!f.isConnected) return; if (u) setFigure(f, u, look); else f.remove(); }).catch(() => f.remove());
  return f;
}

/** 지금 파트너 번호 (없으면 null) — 손맛 그림에 쓴다 */
function joyPal() {
  try { return Number(getPartner()) || null; } catch { return null; }
}

/**
 * 🎉 답한 순간의 손맛 (v473) — 맞히면 파트너가 카드 옆에서 통통 + 별 반짝 + ⚡가 윗줄 칩으로 · 틀리면 파트너가 「괜찮아!」.
 * 아무것도 막지 않는다(누름이 지나간다) · JOY_MS 뒤 사라진다 · 움직임 줄이기면 움직임 없이 · 보상 셈은 그대로(끝 화면)
 */
function joyPop(card, ok, bolt = true) {
  if (!card || !card.isConnected) return;
  const old = card.querySelector('.mj-pop');
  if (old) old.remove();
  const pop = el('div', `mj-pop ${ok ? 'is-ok' : 'is-no'}`);
  pop.setAttribute('aria-hidden', 'true');
  const pal = joyPal();
  if (pal) pop.appendChild(monFigure('mj-pal', pal));
  ui.joyN += 1;
  pop.appendChild(el('span', 'mj-say', joySay(ok, ui.joyN)));
  if (ok) for (let k = 0; k < 6; k++) { const s = el('span', 'mj-spark', '✦'); s.style.setProperty('--a', `${k * 60}deg`); pop.appendChild(s); }
  // 답한 자리(숫자판 답 상자·고른 보기) 위 오른쪽에 — 답을 보던 눈 가까이 (카드가 position: relative)
  const at = card.querySelector('.math-pad-answered, .math-choice.no, .math-choice.ok');
  if (at && at.offsetParent === card) pop.style.top = `${Math.max(8, at.offsetTop - 100)}px`;
  card.appendChild(pop);
  setTimeout(() => pop.remove(), JOY_MS);
  if (ok && bolt) flyBolt(card); // ⚡는 실제로 받는 판에서만 (칭찬·별은 늘)
}

/** ⚡ 하나가 답한 자리에서 윗줄 칩으로 날아가 칩이 통통 (숫자 없이 — 진짜 셈은 끝 화면) */
function flyBolt(card) {
  const chip = $('math-chip');
  if (!chip || chip.hidden) return;
  const from = card.querySelector('.math-pad-answered, .math-choice.ok, .math-feedback') || card;
  const a = from.getBoundingClientRect();
  const b = chip.getBoundingClientRect();
  const bolt = el('span', 'mj-bolt', '⚡');
  bolt.setAttribute('aria-hidden', 'true');
  const x0 = a.left + a.width / 2;
  const y0 = a.top + Math.min(a.height / 2, 30);
  bolt.style.left = `${x0}px`;
  bolt.style.top = `${y0}px`;
  document.body.appendChild(bolt);
  const pulse = () => { chip.classList.remove('pulse'); void chip.offsetWidth; chip.classList.add('pulse'); };
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || typeof bolt.animate !== 'function') { setTimeout(() => bolt.remove(), 900); pulse(); return; }
  const dx = b.left + Math.min(b.width / 2, 40) - x0;
  const dy = b.top + b.height / 2 - y0;
  const an = bolt.animate([
    { transform: 'translate(-50%, -50%) scale(1.3)', opacity: 1 },
    { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 40}px)) scale(1.1)`, opacity: 1, offset: 0.5 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.6)`, opacity: 0.8 },
  ], { duration: 750, easing: 'ease-in-out' });
  const end = () => { bolt.remove(); pulse(); };
  an.onfinish = end;
  an.oncancel = () => bolt.remove();
}

function runCheer(mon, wrong) {
  const box = $('cheer');
  if (!box) return;
  const line = pickLine(wrong, ui.cheer.last);
  const show = () => {
    if (mathHidden()) return; // 그 사이 화면을 나갔다
    const side = pickSide();
    box.classList.remove('go-left', 'go-right');
    void box.offsetWidth; // 애니메이션을 처음부터 다시 돌리려면 한 번 끊어야 한다
    box.style.setProperty('--cheer-ms', `${WALK_MS}ms`);
    box.classList.add(side === 'left' ? 'go-right' : 'go-left'); // 왼쪽에서 들어오면 오른쪽으로 간다
    box.hidden = false;
    clearTimeout(ui.cheer.timer);
    ui.cheer.timer = setTimeout(() => {
      box.hidden = true;
      box.classList.remove('go-left', 'go-right');
    }, WALK_MS + 100);
  };

  box.querySelector('.cheer-ko').textContent = line.ko;
  box.querySelector('.cheer-en').textContent = line.en;
  const face = box.querySelector('.cheer-mon');
  face.classList.toggle('dot', !!mon.dot);
  setFigure(face, mon.dot || mon.url, mon.dot ? null : mon.look);
  // 그림 주소가 죽어 있으면(받다 만 것·다른 창이 지운 것) **빈 네모가 걸어간다** — 그럴 땐 아예 띄우지 않는다.
  // 횟수·쿨다운은 **실제로 뜬 뒤에만** 센다 — 전에는 즉시 감지한 실패만 되돌려, 감지 시점에 따라 값이 달라졌다 (Codex 9차 #10)
  const img = box.querySelector('.cheer-mon img');
  const walk = () => {
    ui.cheer.last = line.ko;
    ui.cheer.cd = COOLDOWN;
    ui.cheer.n += 1;
    show();
  };
  img.onerror = () => { box.hidden = true; box.classList.remove('go-left', 'go-right'); };
  if (img.complete) { if (img.naturalWidth === 0) return; walk(); return; }
  img.onload = () => { if (ui.cheer.pendingLine === line.ko) walk(); };
  ui.cheer.pendingLine = line.ko;
  return;
}

/** 화면을 떠날 때는 지우고 간다 (수학 밖에서 지나가면 엉뚱하다) */
export function stopCheer() {
  const box = $('cheer');
  clearTimeout(ui.cheer.timer);
  if (box) { box.hidden = true; box.classList.remove('go-left', 'go-right'); }
}

// ───────────────────── ⚔️ 배틀 (수학) ─────────────────────
//
// 진우: "수학에서는 배틀이 안 나와요" (2026-09-23). 맞는 말이었다 — maybeBattle이 player.js(영어)에만 있었다.
// 등장 확률·하루 횟수·상대 고르기·보상·패배 규칙은 **영어와 똑같이** battle.js의 것을 그대로 쓴다.
// 다른 것은 턴 하나뿐이다: 문장 따라 말하기 대신 **문제 풀기** (battle.quizTurn).
//
// 하루 횟수는 영어와 **함께** 센다 — 같은 daily 레코드의 battles 칸을 트랜잭션으로 선점하므로
// (claimDailyCount) 두 과목을 합쳐 하루 BATTLE.maxPerDay번이고, 두 창이 동시에 열어도 한쪽만 된다.

/** 잠깐 떴다 사라지는 알림 (배틀 결과처럼 화면을 다시 그려도 남아야 하는 것) */
function mathToast(text) {
  const box = el('div', 'math-toast', text);
  document.body.appendChild(box);
  setTimeout(() => { box.classList.add('out'); }, 4200);
  setTimeout(() => { box.remove(); }, 5000);
}

/** 지금 수학 화면이 화면에 없는가 (배틀·응원을 띄우면 안 되는 상태) */
function mathHidden() {
  const v = document.getElementById('view-math');
  return !v || v.hidden;
}

/** ⚔️ 배틀 준비 — 오늘 몫과 포켓몬 그림을 읽어 둔다 (등장 판정은 문항마다 동기로 돌아야 한다) */
function prepareBattle() {
  settleMathThrows().catch(() => {}); // 🎯 밀린 환불부터 (Codex 9차 #2 · 49차 예약 장부)
  loadTodayCounts().catch(() => {});
  loadCharacters().then((c) => { ui.chars = c || []; }).catch(() => { ui.chars = ui.chars || []; });
}

/** 오늘 푼 문항 수·배틀 수를 저장소에서 읽어 둔다 (수학 화면에 들어올 때 한 번) */
async function loadTodayCounts() {
  const today = todayKey();
  try {
    const d = await getDaily(today);
    ui.today = { d: today, q: (d && Number(d.mathQ)) || 0, battles: (d && Number(d.battles)) || 0, rockets: (d && Number(d[ROCKET.field.math])) || 0 };
  } catch { ui.today = { d: today, q: 0, battles: 0 }; }
}

/** 문항 하나를 풀 때마다 — 오늘 몫을 세고, 확률이 맞으면 다음 전환에서 열 상대를 걸어 둔다 */
function maybeBattle() {
  const today = todayKey();
  if (ui.today.d !== today) ui.today = { d: today, q: 0, battles: 0 }; // 자정을 넘김
  ui.today.q += 1;
  if (ui.battlePending || ui.battleOpen || ui.rocketPending || ui.rocketOpen) return; // 🚀 로켓단과 한 번에 하나만
  // 📏 진단은 "어디까지 아는지" 재는 자리다 — 도중에 트레이너가 끼어들면 흐름이 끊긴다 (문항 수는 그대로 센다)
  if (ui.round && ui.round.mode === 'diag') return;
  if (!shouldBattle({ todayDone: ui.today.q, todayBattles: ui.today.battles })) return;
  const opponent = pickBattleOpponent();
  if (!opponent || !myBattleMons().length) return;
  ui.battlePending = opponent;
}

/** 상대: 지금 레벨에서 열린 명단 중 아직 못 잡은 포켓몬 (영어와 같은 규칙 — 수학 포켓몬도 여기 섞여 있다) · 다 잡았으면 🔁 다시 대결 (v434) */
function pickBattleOpponent() {
  const level = getLevelInfo().level;
  const caught = getProfileSnapshot().caught;
  const chars = (ui.chars || []).filter((c) => c && isUnlocked(c.id, level));
  return pickFoe(chars, caught);
}

/**
 * 내가 내보낼 수 있는 포켓몬: 잡은 것 중 파트너·😴 제외 · ⭐ 변신은 영어 배틀(player.js myBattleMons)과 같은 규칙
 * (v313 — 그 전엔 수학 화면에선 변신을 늘 꺼 두어 다이스프를 먹인 포켓몬도 영어 화면 배틀에서만 거다이맥스했다 · 진우 발견 2026-10-21)
 */
function myBattleMons() {
  const caught = getProfileSnapshot().caught;
  // 🧬 다 진화시켜 보낸 종은 못 내보낸다 — 도감 누적이 아니라 **지금 데리고 있는 수**로 고른다
  const ids = Object.keys(caught).filter((k) => haveCount(k) > 0).map(Number);
  const ok = eligibleMine(ids, getPartner(), (id) => isTired(id));
  return ok.map((id) => {
    const r = ROSTER.find((m) => m.id === id);
    const c = (ui.chars || []).find((x) => x.id === id);
    // ⭐ 변신: 메가는 🔑 키스톤 + 💠 메가스톤, 거다이맥스는 🍲 다이스프를 먹은 포켓몬만
    const f = formsOf(id) || {};
    const canMega = megaReady(id); // 🟢 지가르데는 셀 100(퍼펙트폼)일 때만 (v352)
    const canGmax = !!(f.gmax && hasGmax(id));
    return {
      id, ko: r ? r.ko : String(id), url: c ? c.url : '', look: getLook(id), losses: lossesOf(id), lv: monLv(id),
      canMega, canGmax, zyg: zygBattle(id), // 🟢 지가르데 퍼펙트폼 — 배틀에서 HP 절반 아래면 스웜체인지 (v352)
      megaUrl: canMega ? formUrl(id, 'mega') : null,
      gmaxUrl: canGmax ? formUrl(id, 'gmax') : null,
    };
  });
}

/** 가방의 물약 목록 (영어와 같은 것) */
function mathPotions() {
  const inv = inventory();
  return POTION.filter((x) => inv[x.id] > 0).map((x) => ({ id: x.id, n: inv[x.id] }));
}

/**
 * ⚔️ 배틀·🚀 로켓단 턴에 낼 문제 — 아는 칸에서 하나(mathprog.battlePool — v441):
 *   지금 줄기의 🐣 안다·👑·📏 칸(🎣와 같은 거름 — 🥚 배우는 중은 안 낸다 · 🌱 켜져 있으면 6학년·중1도 안 낸다)이 셋 이상이면 그 칸들 →
 *   아니면 모든 줄기의 그런 칸(6학년·중1 줄기를 골랐을 때도) → 그것도 없으면 옛 원천(지금 줄기 done → 지금 배울 ▶) ·
 *   (v440까지는 지금 줄기 done 전부 — 🥚·🌱 쉬는 칸까지 나왔다) · 칸 하나가 문제를 못 만들면 다음 칸으로(null이면 🚀는 틀림으로 센다) ·
 * **기록하지 않는다**(연습과 같은 성격): 얼굴별 누적·오개념·🤔 노트·교환권을 건드리지 않는다. 영어 배틀이 문장 기록을 안 남기는 것과 같다.
 */
function battleQuestion(seed, stemKey = null) {
  const { ids } = battlePool(ui.state, todayKey(), stemKey || ui.stem || savedStem() || undefined);
  for (let k = 0; k < ids.length; k++) {
    const id = ids[(seed + k) % ids.length];
    const sx = stemOf(id);
    if (!sx) continue;
    for (let t = 0; t < 6; t++) {
      const q = sx.gen.makeQuestion(id, 'calc', seed + t * 7919, { ...optsFor(sx.key), recent: ui.recent[id] || [] });
      if (q) return q;
    }
  }
  return null;
}

/**
 * 🎒 포켓몬 대여행(v341) 수학 문제 원천 — 🎣 낚시터·🎟️ 손님 맞이·🚚 이사도 같이 쓴다 · **모든 줄기**에서 이미 아는 칸만(mathprog.learnedPool — v439):
 *   🐣 안다·👑·📏 진단으로 침(🥚 배우는 중은 안 낸다 — ⚡와 같게) · 🌱 학교 진도 먼저가 켜져 있으면 6학년·중1 칸도 안 낸다(☀️와 같게 · 끄면 돌아옴) ·
 *   (v438까지는 rec.done 전부 — 🥚·🌱 쉬는 칸까지 나왔다) · 배틀과 같은 계산 문제 ·
 * **기록하지 않는다**(배틀과 같다 — 얼굴별 누적·오개념·🤔 노트를 안 건드린다)
 * → { keys: 개념 id들, make(id, seed, lv) → { id, label, qNode(), choices: [{ text, ok, node(), hint? }], lv } | null } · 낼 칸이 없으면 null ·
 *   make는 keys 밖의 칸이면 null(🔁 다시 풀기·🥅 뜰채 한 번 더가 지난 기록의 칸으로 바로 부른다 — v439)
 * 🎣 낚시터 난이도(v378): lv 2 = ② 함정 → 계산 · lv 3 = ③ 이유(있는 칸만) → 함정 → 계산(lakelevel.mathKinds) · 틀린 보기엔 그 칸 풀이 한 줄(hint — v387부터 1단계도) ·
 *   lv = 실제 낸 얼굴의 단계 · qk = 문제 글(🔁 다시 풀기가 같은 문제를 피하려고 · v387) · 🎒 대여행은 lv 없이 불러 계산 문제만(지금 그대로 — hint·qk는 안 씀)
 */
export async function journeyMathSource() {
  try {
    if (!ui.opts) await buildOpts();
    const [st, { mathKinds, MATH_KIND_LV, mathHint }, { coachSteps }] = await Promise.all([getMath(), import('./lakelevel.js'), import('./lakehelp.js')]);
    const keys = learnedPool(st);
    if (!keys.length) return null;
    const allow = new Set(keys);
    /** 🤝 같이 풀기·💡 푸는 법 보기 (v486) — 풀이 줄(빈칸) · 문제 꼴(바로 혼자도 같은 꼴로) · 글 그리기(분수를 세로로) */
    const coachOf = (id, q) => {
      const steps = coachSteps(id, q.solve && q.solve.steps, (q.choices.find((c) => c.ok) || {}).text, q.q);
      return steps ? { steps, tk: String(q.key || ''), rich: richNode } : {};
    };
    return {
      keys,
      make(id, seed, lv = 1, opt = {}) {
        if (!allow.has(id)) return null; // v439 — 거른 칸(🥚·🌱 쉬는 학년)은 다시 풀기·뜰채 길로도 안 낸다
        const sx = stemOf(id);
        if (!sx) return null;
        const typed = !!(opt && opt.typed); // ✍️ 🎣 낚시터 직접 쓰기 (v418) — 숫자판으로 받을 수 있는 계산 문제만(padSpec) · 못 만들면 null(낚시터가 다음 칸으로)
        for (const kind of typed ? ['calc'] : mathKinds(lv)) {
          for (let t = 0; t < 6; t++) {
            const q = sx.gen.makeQuestion(id, kind, ((Number(seed) || 0) + t * 7919) % 2147483647, { ...optsFor(sx.key), recent: [] });
            if (q && Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.filter((c) => c.ok).length === 1) {
              const pad = typed ? learnedPad(q, sx.key) : null; // ✍️ 숫자판 꼴 (lakepad — 수학 과목 숫자판과 같은 padSpec)
              if (typed && !pad) continue;
              const L = MATH_KIND_LV[kind] || 1;
              const hint = (c) => mathHint(q, c); // v387 — 1단계(계산)도 틀린 보기에 그 실수의 풀이 한 줄 (🎒 대여행은 hint를 안 씀)
              return { id: `m:${id}`, label: `🔢 ${nameOf(id)}`, qNode: () => qtNode(q.q), qk: String(q.q), lv: L, choices: q.choices.map((c) => ({ text: String(c.text), ok: !!c.ok, node: () => richNode(c.text), ...(hint(c) ? { hint: hint(c) } : {}) })), ...(pad ? { pad, ...coachOf(id, q) } : {}) };
            }
          }
        }
        return null;
      },
    };
  } catch { return null; }
}

/**
 * 배틀의 한 턴을 그린다 — battle.js가 자리를 주고, 문제·보기·판정은 여기서.
 * @returns {Promise<{correct:boolean, skipped:boolean, interrupted:boolean}>}
 */
function battleQuiz(box, hooks, stemKey = null) {
  return new Promise((resolve) => {
    let done = false;
    let picked = false; // 답을 이미 골랐나 (표시 대기 중 ⏭ 잠금용)
    const finish = (r) => { if (done) return; done = true; resolve(r); };
    // 배틀이 닫히면(화면 꺼짐·뒤로) 이 턴은 없던 것으로 — 약속이 안 풀리면 배틀이 멈춘다
    if (hooks && hooks.register) hooks.register(() => finish({ correct: false, skipped: false, interrupted: true }));

    const q = battleQuestion((Date.now() % 1000000) | 0, stemKey);
    if (!q) { finish({ correct: false, skipped: true, interrupted: false }); return; }
    if (/[?&]nosw=1/.test(location.search)) window.__battleQ = q; // 헤드리스 검증용 (개발 모드에서만)
    box.appendChild(el('div', 'battle-quiz-label', `🔢 ${nameOf(q.concept)}`));
    const qt = el('div', 'battle-quiz-q');
    qt.appendChild(qtNode(q.q));
    box.appendChild(qt);
    const skip = el('button', 'btn battle-quiz-skip', '⏭ 모르겠어요');
    skip.type = 'button';
    const list = el('div', 'battle-quiz-choices');
    q.choices.forEach((ch) => {
      const b = el('button', 'btn battle-quiz-choice');
      b.type = 'button';
      b.appendChild(richNode(ch.text));
      b.addEventListener('click', () => {
        if (done || picked) return;
        picked = true; // 답을 고른 순간 skip 까지 잠근다 — 정답 표시 350ms 사이에 ⏭를 누르면 판정이 뒤집혔다 (Codex 9차 #6)
        [...list.children].forEach((x) => { x.disabled = true; });
        skip.disabled = true;
        b.classList.add(ch.ok ? 'ok' : 'no');
        if (!ch.ok) { const right = q.choices.findIndex((c) => c.ok); if (right >= 0) list.children[right].classList.add('ok'); }
        setTimeout(() => finish({ correct: !!ch.ok, skipped: false, interrupted: false }), ch.ok ? 350 : 900);
      });
      list.appendChild(b);
    });
    box.appendChild(list);
    skip.addEventListener('click', () => {
      if (done || picked) return;
      [...list.children].forEach((x) => { x.disabled = true; });
      finish({ correct: false, skipped: true, interrupted: false });
    });
    box.appendChild(skip);
  });
}

/** 걸어 둔 배틀을 연다. 끝나면 after() — 영어의 startBattle과 같은 모양 */
async function startMathBattle(after) {
  const opponent = ui.battlePending;
  ui.battlePending = null;
  const today = todayKey();
  const run = ui.run; // 트랜잭션을 기다리는 사이 아이가 홈·사다리로 나갔으면 열지 않는다 (Codex 9차 #1)
  // 거절해도 오늘 배틀 기회는 쓴 것. 다른 창(또는 영어 쪽)이 이미 오늘 몫을 다 썼으면 등장하지 않는다
  let won = false;
  try { won = (await claimDailyCount(today, 'battles', BATTLE.maxPerDay)).won; } catch { won = false; }
  if (!opponent || !won || run !== ui.run || mathHidden()) { after(); return; }
  ui.today.battles += 1;
  ui.battleOpen = true;
  openBattle({
    opponent,
    mine: myBattleMons(),
    potions: mathPotions,
    usePotion: (id) => consumeItem(id),
    palCount: () => inventory()[CALL_PAL.id] || 0, // 📣 동료 부르기 (v324 — 영어와 같은 것)
    usePal: () => consumeItem(CALL_PAL.id),
    slapCount: () => inventory()[MOM_HAND.id] || 0, // ✋ 엄마 손바닥 (v495)
    useSlap: () => useItem(MOM_HAND.id), // 저장된 가방에서 확인하고 뺀다 — 창 두 개가 마지막 하나로 둘 다 살아나지 못하게 (Codex 385차)
    quiz: battleQuiz,
    onDone: (r) => {
      ui.battleOpen = false;
      applyMathBattleResult(r);
      after();
    },
  });
}

// ───────────────────── 🚀 로켓단 습격 (2026-10-09, 아버님 아이디어) ─────────────────────
// 규칙은 rocket.js, 저장은 db.js·xp.js, 화면은 rocketview.js — 여기서는 언제 여는지와 수학 문제만.
// 나오는 편: 개념 편·연습·확인·☀️ 섞어 풀기 — 진단·❓·💎 스페셜·🤔 노트·🔁 쌍둥이(따로 그린다)·🎯 도전(다른 길)에서는 안 나온다
const ROCKET_MODES = ['learn', 'practice', 'review', 'mix'];

/** 헤드리스 시험용 — ?nosw=1에서 window.__rocketForce면 확률·조건 없이 (나오는 편·마지막 문항 규칙은 그대로) */
function rocketForced() {
  return /[?&]nosw=1/.test(location.search) && !!window.__rocketForce;
}

/** 문항 하나를 끝낼 때마다 — 연속으로 맞힌 수를 세고, 차례가 맞으면 다음 전환에서 열 로켓단을 걸어 둔다 */
function maybeRocket(ok) {
  const r = ui.round;
  if (!r || !ROCKET_MODES.includes(r.mode)) return;
  ui.rocketStreak = ok ? (ui.rocketStreak || 0) + 1 : 0;
  if (!ok || ui.rocketPending || ui.rocketOpen || ui.battlePending || ui.battleOpen) return;
  if (r.at >= r.qs.length - 1) return; // 마지막 문항 뒤에는 열지 않는다 (advance와 같은 규칙 — 다 푼 편의 저장을 지킨다)
  if (!rocketForced()) {
    const t = timeStatus('math');
    const leftSec = t && !t.off ? t.left : null;
    if (!shouldRocket({ subject: 'math', doneToday: ui.today.q, streak: ui.rocketStreak, todayCount: ui.today.rockets || 0, leftSec, lastAt: rocketLastAt('math') })) return;
  }
  ui.rocketPending = true;
}

/** 걸어 둔 로켓단을 연다 — 오늘 몫(수학 하루 3번)을 선점하고, 노릴 포켓몬을 고르고, 배틀 기록을 저장한 뒤. 끝나면 after() */
async function startRocket(after) {
  ui.rocketPending = false;
  ui.rocketStreak = 0;
  const run = ui.run; // 트랜잭션을 기다리는 사이 아이가 홈·사다리로 나갔으면 열지 않는다 (배틀과 같다)
  const target = rocketPick();
  if (!target || !getPartner() || mathHidden()) { after(); return; }
  // 낼 문제가 없으면 열지 않는다 — 몫·진행 중 배틀 칸(과목 공용 한 칸)을 쓰기 전에 · 문제 없이 열면 ⏭처럼 틀림으로 세어 포켓몬을 빼앗긴다 (v441)
  if (!battleQuestion(0, ui.stem)) { after(); return; }
  // 오늘 몫(수학 하루 3번)과 배틀 기록을 한 트랜잭션에서 — 저장된 20분 간격·진행 중인 배틀도 거기서 본다 (Codex 43차 #3)
  const b = await rocketAdmit(todayKey(), ROCKET.field.math, ROCKET.maxPerDay, rocketNew({ subject: 'math', target: target.id, stem: ui.stem }));
  if (b.ok) ui.today.rockets = Number(b.daily && b.daily[ROCKET.field.math]) || (ui.today.rockets || 0) + 1;
  // 진행 중인 배틀이 있으면(다른 창·앞 배틀) 몫을 쓰지 않고 그것을 이어 간다 — 영어 배틀이면 영어에서 이어 가므로 여기서는 열지 않는다
  if (!b.cur || b.cur.subject !== 'math' || run !== ui.run || mathHidden()) { after(); return; }
  await runRocket(b.cur, !b.ok, after);
}

/** 로켓단 화면을 연다 (새 배틀·이어 가기 공통). 문제는 그 배틀을 시작한 줄기의 아는 칸에서(셋보다 적으면 모든 줄기의 아는 칸 — battleQuestion · v441) — 기록하지 않는다(배틀 문제와 같다) */
async function runRocket(cur, resume, after) {
  ui.rocketOpen = true;
  try {
    await playRocket({ cur, resume, kid: (ui.opts && ui.opts.me) || '진우', chars: ui.chars, quiz: (box, hooks) => battleQuiz(box, hooks, cur.stem) });
  } finally {
    ui.rocketOpen = false;
    updateChip();
    if (after) after();
  }
}

/** 🚀 끝나지 않은 수학 로켓단 배틀이 있으면 이어 간다 (아버님 결정 (다): 앱이 꺼져도 다음에 열면 이어진다 — 도망칠 수도 억울할 수도 없게) */
function resumeRocketIfAny() {
  const run = ui.run;
  profileReady().then(() => {
    const cur = rocketCurrent();
    if (!cur || cur.subject !== 'math' || ui.rocketOpen || isRocketOpen() || !ui.state || run !== ui.run || mathHidden()) return;
    if (ui.round || isLocked('math')) return; // 풀던 편이 있으면 그 편을 마친 뒤 · 시간이 다 됐으면 다시 열 수 있을 때
    runRocket(cur, true, null);
  }).catch(() => {});
}

/** 배틀 결과: 승 → 상대 획득 + ⚡💰(🔁 다시 대결은 ⚡💰만), 패 → 그 포켓몬 패배 +1(🔁 다시 대결은 안 셈 — v438) (영어와 같은 규칙·같은 함수) */
async function applyMathBattleResult(r) {
  if (!r || r.outcome === 'declined') return;
  if (r.outcome === 'win') {
    const w = r.opponent.rematch ? null : battleWin(r.opponent.id); // 🔁 이미 잡은 포켓몬은 또 주지 않는다 (v434)
    gainXp(BATTLE.winXp);
    gainCoins(BATTLE.winCoins);
    updateChip();
    gainTeraShard(); // 💎 ◇ 테라피스 하나 (🔁 다시 대결도)
    mathToast(`${winLine(r.opponent, !!(w && w.first))} · ${TERA_SHARD_LINE}`);
  } else if (r.my && !lossCounts(r.opponent, r.my)) {
    mathToast(rematchLoseLine(r.my)); // 🔁 다시 대결·🎁 선물로 받은 포켓몬은 패배로 안 센다 (v438 · v491)
  } else if (r.my) {
    const l = await battleLoss(r.my.id, BATTLE.lossesToLose).catch(() => null);
    if (l && l.lost) mathToast(`😢 ${r.my.ko}${josa(r.my.ko, '이', '가')} ${BATTLE.lossesToLose}번 져서 떠났어요…`);
    else if (l) mathToast(`😢 졌어요. ${r.my.ko} 패배 ${l.losses}/${BATTLE.lossesToLose}`);
  }
}


// ───────────────────── 📖 풀이 돌아보기 (v248, 노가다 탈출구 막기 2단계) ─────────────────────
// 틀린 문제의 풀이를 한꺼번에 펼치면 훑고 "다음"을 누르기 쉽다 → 첫 줄만 보이고 "▶ 다음 줄"로 하나씩, 다 열어야 다음.
// 사람이 확인해 켠 칸(quiz)만 먼저 🔍 내 답은 왜 틀렸을까를 셋 중 하나 — 규칙은 lookback.js, 부품(줄 열기·고르기)은 lookview.js.
// 연 줄 수(open)·고르기를 마쳤나(rq)·한 번 틀렸나(rqMiss)는 이 답의 기록(개념 편 r.answers[r.at] · 🎯 c.results[c.at])에 —
// 🎒·📊에 다녀와 다시 그려도 그대로. 점수·보상·노트·tries는 안 건드린다(저장하는 문항 기록에도 안 들어간다).

/**
 * 📖 풀이 카드 — 보기 아래에 펼쳐진다.
 *   ❌ 내 답 / ✔ 정답 → 1️⃣ 왜 틀렸나(이 오개념을 이 숫자로) + 내 답·정답 막대 비교 → 2️⃣ 이렇게 풀어요 + 정답 그림 → 3️⃣ 다음에 기억할 것
 * 사람이 쓴 ③⭐ 문항은 아직 풀이가 없어 정답과 개념 한 줄만 (2차에서 채운다).
 * rv (v248): 틀린 문제면 { st: 이 답의 기록, seed } — 1️⃣ 자리에 🔍 고르기(고를 수 있으면) + 줄마다 한 줄씩 열기.
 *   다 마치면 rv.done = true, 아이가 마지막 줄을 열 때 rv.onDone(). 없으면(맞힌 뒤 📖 풀이 보기·쌍둥이·되짚기) 한꺼번에
 */
function solveCard(q, ch, rv = null) {
  const card = el('div', 'math-solve');
  const okCh = q.choices.find((x) => x.ok) || { text: '' };
  const head = el('div', 'math-solve-head');
  // 🪞 모눈 판에 후보가 아닌 자리를 찍으면 기록은 "(6, 2)"지만 아이에게 좌표는 낯설다 — 판 위의 빨간 점을 가리킨다
  const mineText = q.draw && q.draw.mode === 'grid' && /^\(\d+, \d+\)$/.test(String(ch.text)) ? '빨간 점 자리' : ch.text;
  if (!ch.ok) { const mine = el('span', 'mine'); mine.appendChild(document.createTextNode('❌ 내 답: ')); mine.appendChild(richNode(mineText)); head.appendChild(mine); }
  const ans = el('span', 'ans'); ans.appendChild(document.createTextNode('✔ 정답: ')); ans.appendChild(richNode(okCh.text)); head.appendChild(ans);
  card.appendChild(head);
  const s = q.solve;
  const c = conceptOf(q.concept);
  if (!s) {
    if (c && c.idea) { const p = el('p', 'math-solve-p'); p.appendChild(document.createTextNode('💡 ')); p.appendChild(richNode(c.idea)); card.appendChild(p); }
    if (rv) rv.done = true;
    return card;
  }
  const units = []; // 📖 한 줄씩 열 줄 — 줄마다 함께 보일 요소 (rv가 없으면 안 쓴다)
  const tail = (e) => { if (units.length) units[units.length - 1].push(e); else units.push([e]); }; // 그림은 바로 앞 줄과 함께
  let quiz = null;
  let reveal = null;
  let hadWhy = false; // "왜 틀렸나"가 없으면(🤷 모르겠어요 · 짐작한 답) 번호를 1️⃣부터
  if (!ch.ok) {
    const why = s.why[ch.tag] || s.whyAny || (ch.tag && !META_TAGS.has(ch.tag) ? `이 답은 "${ch.tag}" 실수예요.` : '');
    hadWhy = !!why;
    const figs = [];
    // 내 답과 정답을 막대로 나란히 — 글보다 먼저 눈에 들어온다 (분수 모양 답이고 너무 크지 않을 때만)
    if (s.compare) {
      const a = fracOf(ch.text); const b = fracOf(okCh.text);
      if (a && b && a.d <= 12 && b.d <= 12 && a.n / a.d <= 3 && b.n / b.d <= 3) {
        const row = el('div', 'math-compare');
        row.appendChild(compareBox('내 답', ch.text, barSvg(a.d, a.n), 'no'));
        row.appendChild(compareBox('정답', okCh.text, barSvg(b.d, b.n), 'ok'));
        figs.push(row);
      }
    }
    // 정수 답(음수 줄기) — 내 답과 정답을 한 수직선에: 부호 실수가 "0의 어느 쪽으로 갔나"로 보인다
    if (s.numline) {
      const svg = compareLineSvg(intOf(ch.text), intOf(okCh.text));
      if (svg) figs.push(svgBox(svg, 'math-fig math-numline'));
    }
    const whyH = s.steps.length ? '1️⃣ 왜 틀렸나' : '📖 왜 틀렸나';
    // 🔍 v248 — 고를 수 있으면 1️⃣ 자리에서 먼저 고른다 (까닭 글을 위에 펼쳐 두면 고르기가 베끼기가 된다)
    const qz = rv ? conceptQuiz(q, ch, rv.seed) : null;
    if (qz) {
      quiz = reviewQuizEl(qz, rv.st, {
        title: `${s.steps.length ? '1️⃣ ' : ''}🔍 내 답은 왜 틀렸을까요? 골라 봐요`,
        node: richNode,
        result: (box, t) => {
          box.appendChild(el('div', 'math-solve-h', whyH));
          const p = el('p', 'math-solve-p math-review-got'); p.appendChild(document.createTextNode('🔍 ')); p.appendChild(richNode(t)); box.appendChild(p);
          for (const f of figs) box.appendChild(f);
        },
      }, () => { if (reveal) reveal.refresh(); });
      card.appendChild(quiz);
    } else {
      if (why) {
        const h = el('div', 'math-solve-h', whyH);
        card.appendChild(h);
        (rv ? splitLines(why) : [why]).forEach((t, k) => { const p = el('p', 'math-solve-p'); p.appendChild(richNode(t)); card.appendChild(p); units.push(k ? [p] : [h, p]); });
      }
      for (const f of figs) { card.appendChild(f); tail(f); }
    }
  } else if (!s.steps.length && s.whyAny) {
    // ③ 왜 그런가 — 맞혔어도 "왜"를 읽을 수 있게 (사람이 쓴 풀이는 단계가 없고 이유 한 덩이다)
    card.appendChild(el('div', 'math-solve-h', '📖 왜 그런가'));
    const p = el('p', 'math-solve-p'); p.appendChild(richNode(s.whyAny)); card.appendChild(p);
  }
  if (s.steps.length) {
    const h = el('div', 'math-solve-h', ch.ok ? '📖 이렇게 풀어요' : hadWhy ? '2️⃣ 이렇게 풀어요' : '1️⃣ 이렇게 풀어요');
    card.appendChild(h);
    const ol = el('ol', 'math-solve-steps');
    s.steps.forEach((st, k) => { const li = el('li'); li.appendChild(richNode(st)); ol.appendChild(li); units.push(k ? [li] : [h, ol, li]); });
    card.appendChild(ol);
  }
  if (s.figure) { const f = svgBox(s.figure, 'math-fig'); card.appendChild(f); tail(f); }
  const rule = s.rule || (c && c.idea) || '';
  if (rule) {
    const h = el('div', 'math-solve-h', (ch.ok || !s.steps.length) ? '💡 기억할 것' : hadWhy ? '3️⃣ 다음에 기억할 것' : '2️⃣ 다음에 기억할 것');
    const p = el('p', 'math-solve-p rule'); p.appendChild(richNode(rule));
    card.appendChild(h); card.appendChild(p);
    units.push([h, p]);
  }
  if (rv) {
    reveal = lineReveal(units, rv.st, () => !quiz || !!rv.st.rq);
    card.appendChild(reveal.say);
    if (!reveal.done) card.appendChild(reveal.btn);
    rv.done = reveal.done;
    reveal.onDone = () => { rv.done = true; if (rv.onDone) rv.onDone(); };
  }
  return card;
}

/** "−5" · "-5" · "+5" · "(−5)" · "5" → 정수. 아니면 NaN (compareLineSvg가 안 그린다) */
function intOf(text) {
  const s = String(text || '').trim().replace(/[−–]/g, '-').replace(/[()\s]/g, '');
  return /^[+-]?\d+$/.test(s) ? Number(s) : NaN;
}

/** "5/6" · "3" · "1 2/3" → {n, d} (대분수는 가분수로). 아니면 null */
function fracOf(text) {
  const s = String(text || '').trim();
  let m;
  if ((m = /^(\d+) (\d+)\/(\d+)$/.exec(s))) return { n: Number(m[1]) * Number(m[3]) + Number(m[2]), d: Number(m[3]) };
  if ((m = /^(\d+)\/(\d+)$/.exec(s))) return { n: Number(m[1]), d: Number(m[2]) };
  if ((m = /^(\d+)$/.exec(s))) return { n: Number(m[1]), d: 1 };
  return null;
}

function compareBox(label, text, svg, cls) {
  const box = el('div', `math-compare-box ${cls}`);
  const cap = el('div', 'cap'); cap.appendChild(document.createTextNode(`${label} `)); cap.appendChild(richNode(text)); box.appendChild(cap);
  box.appendChild(svgBox(svg, 'math-fig'));
  return box;
}

/**
 * 🔁 쌍둥이 문제 — 풀이를 읽은 직후 같은 틀에 숫자만 다른 문제 하나. 읽기만 하면 "알 것 같은" 느낌으로 끝나서,
 * 바로 풀어 봐야 진짜 잡혔는지 그 자리에서 드러난다. 편의 통과 여부는 안 바뀐다("틀린 게 있으면 안다가 아니다") —
 * 맞히면 ⚡ 조금과 일지에 "바로 고침"(fx)만 남는다.
 */
function startTwin() {
  const r = ui.round;
  if (!r) return;
  const q = r.qs[r.at];
  const base = ((Date.now() % 1000000) | 0) + 17;
  // 줄기는 문항의 칸에서 찾는다 (v302 · Codex 108차 F) — 지금 편·🤔 노트 회차·☀️ 섞어 풀기는 모두 지금 줄기 것만 내지만, 다른 줄기 칸이 오면 지금 줄기(G)로는 null이라 다음 문항으로 넘어갔다
  const sx = stemOf(q.concept) || S();
  let tq = null;
  // 새 씨앗이 새 숫자를 보장하지 않는다 (Codex #6) — 같은 문장이면 다른 씨앗으로 다시, 그래도 같으면 그냥 낸다
  for (let i = 0; i < 8; i++) {
    const cand = sx.gen.makeQuestion(q.concept, q.kind, base + i * 7919, { ...optsFor(sx.key), want: { k: q.kind, key: q.key } });
    if (!cand) break;
    tq = cand;
    if (numSig(cand) !== numSig(q)) break; // 이름만 바뀌고 숫자가 같으면 쌍둥이가 아니다 (Codex 2차 — #6 후속)
  }
  if (!tq) { advance(); return; }
  r.twin = { q: tq, of: r.at, answered: false, chosenIdx: -1 };
  renderTwin();
}

/** 문항의 숫자 서명 — 식이 있으면 식, 없으면 글 속 숫자들 (이름이 바뀌어도 같으면 같은 문제) */
function numSig(q) {
  return q.expr ? String(q.expr) : (String(q.q).match(/\d+/g) || []).join(',');
}

function renderTwin(restore = false) {
  const r = ui.round;
  if (!r || !r.twin) return;
  const t = r.twin;
  const q = t.q;
  const m = clearMain();
  const card = el('section', 'math-card math-q math-twin');
  const top = el('div', 'math-q-top');
  top.appendChild(el('span', 'math-eyebrow', `🔁 비슷한 문제 · ${nameOf(q.concept)}`));
  top.appendChild(el('span', 'math-kind', '이번엔 맞혀 봐요'));
  card.appendChild(top);
  const done = restore && t.answered ? (t.typed ? 'typed' : 'choice') : null; // 답한 뒤 복원은 답할 때 방식으로 (Codex 22차 #4)
  const spec = padFor(q, done); // 🔢 원래 문항을 숫자판으로 풀었으면 쌍둥이도 숫자판 (같은 틀이라 같은 판정) — ✍️ 그리기도 그대로
  const draw = drawFor(q, spec, done);
  const qt = el('div', 'math-qt'); qt.appendChild(qtNode(qTextOf(q, draw))); castPic(qt, q, draw); card.appendChild(qt);
  if (q.figure) card.appendChild(svgBox(q.figure));
  if (q.expr) { const ex = el('p', 'math-expr'); ex.appendChild(richNode(q.expr)); card.appendChild(ex); }
  const typedOn = spec || draw;
  const list = el('div', typedOn ? `math-choices is-pad${draw ? ' is-draw' : ''}` : 'math-choices');
  if (typedOn && !(restore && t.answered)) list.appendChild(typedBox(q, spec, draw, (i, typed) => answerTwin(i, list, card, typed)));
  else if (!typedOn) {
    q.choices.forEach((ch, i) => {
      const b = el('button', 'math-choice');
      b.type = 'button';
      b.dataset.i = String(i);
      b.appendChild(el('span', 'math-choice-no', ['①', '②', '③', '④'][i]));
      const tx = el('span', 'math-choice-text'); tx.appendChild(richNode(ch.text)); b.appendChild(tx);
      b.addEventListener('click', () => answerTwin(i, list, card));
      list.appendChild(b);
    });
  }
  card.appendChild(list);
  card.appendChild(el('div', 'math-feedback'));
  m.appendChild(card);
  if (restore && t.answered && t.chosenIdx >= 0) paintTwin(t.chosenIdx, list, card, true);
}

/** 쌍둥이 답 — 채점(한 번만)하고 그린다. 편의 정답 수(r.correct)는 안 건드린다 */
function answerTwin(i, list, card, typed = null) {
  const r = ui.round;
  if (!r || !r.twin || r.twin.answered) return;
  const t = r.twin;
  t.answered = true;
  t.chosenIdx = i;
  if (typed) t.typed = { text: typed.text, note: typed.note }; // 🔢 친 그대로 (다시 그릴 때도)
  const ch = t.q.choices[i];
  const a = r.answers[t.of];
  if (a) a.fixed = !!ch.ok;
  // 🙈 실수라고 한 문제 — 쌍둥이를 맞히면 실수로 인정(sv 1): 그 오개념 이름표를 거둔다. 틀리면 확인 전 그대로(노트에 남는다) (v251)
  if (a && a.w === 's') {
    a.sv = ch.ok ? 1 : 0;
    if (ch.ok && a.tag) { const k = r.missTags.lastIndexOf(a.tag); if (k >= 0) r.missTags.splice(k, 1); }
  }
  if (ch.ok) { r.fixed = (r.fixed || 0) + 1; sfx.success(); } else { sfx.wrong(); if (ch.tag) r.missTags.push(ch.tag); }
  saveLive();
  paintTwin(i, list, card, false);
  joyPop(card, !!ch.ok); // 🎉 (v473)
}

function paintTwin(i, list, card, restoring) {
  const r = ui.round;
  const t = r.twin;
  const q = t.q;
  const ch = q.choices[i];
  const okIdx = q.choices.findIndex((x) => x.ok);
  for (const b of list.querySelectorAll('.math-choice')) {
    b.disabled = true;
    const k = Number(b.dataset.i);
    if (k === okIdx) b.classList.add('ok');
    if (k === i && !ch.ok) b.classList.add('no');
  }
  const fb = card.querySelector('.math-feedback');
  fb.innerHTML = '';
  let scrollTo = null;
  const shown = t.typed ? { ...ch, text: t.typed.text } : ch;
  if (list.classList.contains('is-pad')) typedAnswered(list, q, shown.text, !!ch.ok);
  if (t.typed && t.typed.note) fb.appendChild(el('p', `math-pad-note ${ch.ok ? 'ok' : 'no'}`, t.typed.note));
  const slip = (r.answers[t.of] || {}).w === 's'; // 🙈 실수라고 한 문제의 확인 (v251)
  const noteQ = !!(r.qs[t.of] && r.qs[t.of].fromNote); // 이미 노트에 있는 문제 — 맞혀도 노트는 남는다(또 틀림만 안 센다)
  // 결과만 말하고 아이의 마음(실수였나)은 넘겨짚지 않는다 (Codex 63차 #4)
  const slipOk = noteQ ? `🙈 확인 문제를 맞혔어요! ⚡+${REWARD.fix.xp} — 이번에는 '또 틀림'으로 세지 않아요` : `🙈 확인 문제를 맞혔어요! ⚡+${REWARD.fix.xp} — 실수로 보고 오답 노트에 안 남겨요`;
  if (ch.ok) {
    fb.appendChild(el('p', 'math-fb ok', slip ? slipOk : `고쳤어요! 같은 방법으로 잘 풀었어요 ⚡+${REWARD.fix.xp}`));
    // 💪 확인 차례 칸에서 틀린 것이 이 문제 하나뿐이면 — 칸을 지켰다고 (남은 문제가 있으면 끝까지) (v262)
    const left = r.qs.length - t.of - 1;
    const kl = r.answers.slice(0, t.of).every((x) => x && x.correct) ? (r.keep ? keepLine(r.keep, 'fixed', left) : slipRound(r) ? slipLine('fixed', left) : null) : null; // 💪 처음 배우기·연습은 통과 (v279)
    if (kl) fb.appendChild(el('p', 'math-keep', kl));
  } else {
    fb.appendChild(el('p', 'math-fb no', slip ? '🙈 확인 문제도 틀렸어요 — 노트에 남겨 두고 다음에 다시 풀어 봐요. 풀이를 한 번 더 읽어요.' : '아직 헷갈리나 봐요. 풀이를 한 번 더 읽어요.'));
    scrollTo = solveCard(q, shown);
    fb.appendChild(scrollTo);
  }
  const next = el('button', 'btn btn-primary btn-big-wide', t.of + 1 < r.qs.length ? '다음 →' : '결과 보기');
  next.type = 'button';
  next.addEventListener('click', () => { r.at = t.of; advance(); });
  // 🙈 첫 오답에서 미뤄 둔 「왜 틀렸을까」 — 비슷한 문제를 푼 지금 묻는다 (v377 · 고를 때까지 다음 잠김은 예전과 같다)
  const a0 = r.answers[t.of];
  if (a0 && a0.whyLater && !light(r)) {
    const way = ch.ok ? 'afterOk' : 'afterNo';
    if (a0.w) fb.appendChild(whyPicked(a0, way));
    else {
      next.disabled = true;
      fb.appendChild(whyBlock(a0, next, () => settleWhyLater(r, t, a0), way));
    }
  }
  fb.appendChild(next);
  focusQuiet(next);
  if (scrollTo && !restoring) scrollTo.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/** 🙈 비슷한 문제를 푼 뒤 고른 이유 (v377) — 실수(s)면 answerTwin이 하던 일을 지금: 비슷한 문제를 맞혔으면 실수로 인정(sv 1)·오개념 이름표를 거둔다 */
function settleWhyLater(r, t, a) {
  if (a.w !== 's') return;
  const ok = !!(t.q.choices[t.chosenIdx] || {}).ok;
  a.sv = ok ? 1 : 0;
  if (ok && a.tag) { const k = r.missTags.lastIndexOf(a.tag); if (k >= 0) r.missTags.splice(k, 1); }
  saveLive();
}

/**
 * 한 편 끝 — 저장 → 보상 → 결과 화면 → (처음 통과면) 🎯 잡기.
 *
 * ★ 저장이 끝나기 전에는 `ui.round`를 비우지 않는다 (Codex 리뷰 #10: 저장이 실패하면 "기록하는 중…"에 갇혔다).
 *   실패하면 "다시 저장" 버튼으로 같은 결과를 다시 넣는다. 보상은 저장이 된 뒤에만 준다.
 * ★ await 뒤마다 `ui.run`을 본다 (Codex 리뷰 #5: 저장 중에 ←로 나갔다 들어오면 옛 결과가 새 화면을 덮고,
 *   후보를 받는 사이에 나가면 🎯 잡기가 홈이나 영어 위에 떴다). 진도·보상은 이미 저장됐으니 그리기만 건너뛴다.
 */
async function finishRound() {
  const r = ui.round;
  if (!r || r.saving) return;
  const run = ui.run;
  const today = todayKey();
  const m = clearMain();
  m.appendChild(el('p', 'math-loading', '기록하는 중…'));
  r.saving = true;

  let state = null;
  let placed = null;
  let result = null;
  let tally = { ok: 0, rev: 0 }; // 🎟️ 이번 편이 실제로 더한 몫 (tallyRound가 돌려줌)
  let spReward = null;          // 💎 스페셜·⚡ 3문제 보상 — **트랜잭션 안에서 이미 지급**됐다 (화면 표시용)
  let spLevel = null;           // 그때의 레벨 변화
  let catches = 0;              // 🎯 이번 편이 준 몬스터볼 (roundCatches, 레코드 pend에 적힘)
  let lucky = 0;                // 🍀 그중 어쩌다 나온 몫 (luckyCatch)
  let lateCoin = 0;             // ⏰ 오래 기다린 확인을 통과해 더 받는 💰 (lateBonus, v257)
  let daily = null; // ☀️ 이 편이 오늘의 수학의 마지막이면 완주 기록 (같은 트랜잭션 — 두 창이 같이 끝내도 첫 창만 보너스)
  let prize = null; // ☀️ 묶음 판정 (v421 sunPrizeRule — 같은 트랜잭션) · 처음 답 = r.correct / r.qs.length (🤷는 틀림)
  const d = ui.daily;
  // 한 ☀️ 흐름에서 완주는 한 번만 적는다 — 섞어 풀기가 없는 날 "🤔 한 번 더"를 거듭해도 완주 횟수가 늘지 않게 (Codex 3차 #4)
  const lastOfDaily = !!d && !d.marked && (r.mode === 'mix' || (d.step === 'round' && !d.plan.mix.length));
  try {
    if (r.mode === 'diag') {
      state = await updateMath((s) => { placed = applyPlacement(s, r.answers, today, ui.stem, r.missTags); });
    } else if (r.mode === 'ask') {
      state = await updateMath((s) => { result = applyAskTry(s, r.askId, r.correct > 0, today, { sameKey: r.askSameKey !== false, s: r.answers[0] && r.answers[0].s }); /* ⏱ 걸린 초도 (🔍 Codex 81차 #3) */ tally = tallyRound(s, { mode: r.mode, correct: r.correct, result }); });
    } else if (r.mode === 'special') {
      // 💎 맞힌 얼굴의 통과 횟수 +1 → 🏅 배지, 여덟 개면 🏆 챔피언.
      // ★ 진도와 **보상 지급이 한 트랜잭션**이다 — 따로 하면 배지만 남고 마스터볼·코인이 날아가는데,
      //   🏆는 한 번뿐이라 되찾을 길이 없다 (Codex 11차 #1)
      // ★ 아이가 고른 "틀린 이유"는 a.w에 있다 — extraQ가 그걸 옮긴다 (a.why는 없는 필드였다, Codex 11차 #5)
      const qs = r.answers.map((a, i) => ({ kind: String(r.qs[i].kind).replace('special-', ''), ok: !!a.correct, ...(a.tag ? { tag: a.tag } : {}), ...extraQ(a) }));
      const c = await commitSpecialRound((s2) => {
        const res = applySpecialRound(s2, qs, today, BADGE_NEED);
        res.gym = claimGym(s2, SP_KIND_IDS, BADGE_NEED); // 여덟 개를 방금 채웠나 (한 번만)
        tallyRound(s2, { mode: 'special', correct: r.correct, result: res }); // 💎는 🎟️에 더하지 않는다(농사 방지) — 일지만
        return { result: res, reward: specialReward({ correct: r.correct, result: res }) };
      });
      if (!c.ok) throw new Error('스페셜 기록을 저장하지 못했어요');
      result = c.result;
      state = c.math;
      spReward = c.reward;       // 이미 프로필에 들어갔다 — 화면은 보여 주기만 한다
      spLevel = c.level;
    } else if (r.mode === 'quick') {
      // ⚡ 3문제 한 판 (v354) — 섞어 풀기와 같은 연습 기록 + 하루 판정·🎯 예약·⚡💰(그날 첫 판 💰10까지)가 수학 기록·프로필 **한 트랜잭션**
      //   (quickCommit — 두 창·[💾 다시 저장]에도 한 번 · 💰를 따로 저장하면 「첫 판」 표시만 남고 💰10이 날아갔다, Codex 159차 #2) · 🎟️·🔷 없음
      const qs = r.answers.map((a, i) => ({ id: r.ids[i], key: r.qs[i].key, k: a.kind, ok: a.correct ? 1 : 0, ...(a.tag ? { tag: a.tag } : {}), ...(a.fixed === undefined ? {} : { fx: a.fixed ? 1 : 0 }), ...extraQ(a) }));
      const c = await commitChalRound((s2) => quickCommit(s2, qs, today, { correct: r.correct, fixed: r.fixed || 0 }));
      if (!c.ok) throw new Error('⚡ 기록을 저장하지 못했어요');
      result = c.result;
      state = c.math;
      catches = result.quick.catch;
      spReward = c.reward; // 이미 프로필에 들어갔다 — 화면은 보여 주기만 한다(💎 스페셜과 같은 길)
      spLevel = c.level;
    } else if (r.mode === 'notes' || r.mode === 'mix') {
      const qs = r.answers.map((a, i) => ({ id: r.ids[i], key: r.qs[i].key, k: a.kind, ok: a.correct ? 1 : 0, ...(a.tag ? { tag: a.tag } : {}), ...(a.fixed === undefined ? {} : { fx: a.fixed ? 1 : 0 }), ...(r.qs[i].fromNote ? { note: true } : {}), ...extraQ(a) }));
      state = await updateMath((s) => {
        result = r.mode === 'mix' ? applyMixRound(s, qs, today) : applyNotesRound(s, qs, today);
        // 🌟 섞어 풀기를 전부 맞히면 황금볼 — 하루 1개, 판정은 같은 트랜잭션(두 창·재시도 멱등)
        if (lastOfDaily) {
          daily = markDaily(s, today, r.mode === 'mix' ? { perfect: !!result && result.total > 0 && result.ok === result.total } : undefined);
          prize = sunPrizeRule(s, today, daily.n, { ok: r.correct, total: r.qs.length });
        }
        tally = tallyRound(s, { mode: r.mode, correct: r.correct, result, sunPrize: !!(prize && prize.prize) }); // 🎟️ 교환권 누적 (같은 트랜잭션) — notes는 result.resolved만
        catches = roundCatches({ mode: r.mode, result, inDaily: false, sunPrize: !!(prize && prize.prize) }); // 🎯 자격도 같은 트랜잭션 — 미룬 던지기로 적어 둔다
        addPending(s, catches);
      });
    } else {
      const qs = conceptQs(r);
      // 🍀 트랜잭션 밖에서 편마다 한 번만 굴린다 — 편(r)에 붙여 두어 💾 다시 저장(finishRound를 다시 부름)도 같은 값 (Codex 19차 #4)
      if (r.luckyRoll === undefined) r.luckyRoll = Math.random() < LUCKY.chance;
      const roll = r.luckyRoll;
      state = await updateMath((s) => {
        // 🔁 그날 이 개념을 이미 푼 편 수(끝낸 편 + 그만둔 편, 이 편 빼고) — 저장소의 일지로 센다 (v250)
        const repeat = r.rid ? sameDayRounds(s, r.id, r.day || today, r.rid) : 0;
        result = applyRound(s, r.id, { correct: r.correct, total: r.qs.length, missTags: r.missTags, qs, mode: r.mode, ...(r.rid ? { rid: r.rid, day: r.day } : {}) }, today);
        result.repeat = repeat;
        if (lastOfDaily) {
          daily = markDaily(s, today);
          prize = sunPrizeRule(s, today, daily.n, { ok: r.correct, total: r.qs.length }); // 섞어 풀기가 없는 날·다시 시작 판은 이 개념 편이 마지막 편
        }
        tally = tallyRound(s, { mode: r.mode, correct: r.correct, result }); // 🎟️ 교환권 누적 (같은 트랜잭션)
        const inDaily = !!d && d.step === 'round';
        catches = roundCatches({ mode: r.mode, result, inDaily, sunPrize: !!(prize && prize.prize) }); // 🎯 자격 (mathprog 순수 규칙)
        lucky = luckyCatch(s, { mode: r.mode, result, inDaily, roll, today }); // 🍀 이미 아는 개념이면 가끔 (하루 횟수도 같은 트랜잭션)
        catches += lucky;
        addPending(s, catches);
        lateCoin = lateBonus(s, { mode: r.mode, result, today }); // ⏰ 오래 기다린 확인 통과 (하루 횟수도 같은 트랜잭션, v257)
      });
    }
  } catch (err) {
    r.saving = false;
    if (run !== ui.run) return;
    clearMain();
    const card = el('section', 'math-card');
    card.appendChild(el('h2', '', '앗, 기록을 저장하지 못했어요'));
    card.appendChild(el('p', 'math-p', `푼 건 그대로 있어요. 한 번 더 눌러 주세요. (${String((err && err.message) || err)})`));
    const retry = el('button', 'btn btn-primary btn-big-wide', '💾 다시 저장');
    retry.type = 'button';
    retry.addEventListener('click', () => finishRound());
    card.appendChild(retry);
    m.appendChild(card);
    return;
  }
  ui.round = null; // 저장이 됐으니 이제 비운다
  if (r.rid) releaseRoundLock(r.rid); // 🔒 끝낸 편 — 잠금을 놓는다
  ui.state = state; // 🤔 오답 노트가 바뀌었을 수 있다
  // ☀️ 흐름의 다음 단계는 화면을 그리든 말든 저장 성공 직후에 정한다 — 🎒에 가 있어도 돌아오면 섞어 풀기로 이어진다 (Codex 3차 #2)
  if (d && lastOfDaily) {
    d.marked = true;
    if (d.t0) noteSun({ sunDone: [String(d.t0)] }); // ☀️ 완주 (v331 — 📤에만 · 시작한 시각으로 같은 흐름은 한 번)
    // 🎯 처음 답 판정 (v421 — 📤에만 · 그날 몇째 완주인지가 열쇠라 [💾 다시 저장]에도 한 칸)
    if (daily && prize) noteSun({ mathPrize: [prizeKey('sun', `${d.t0 || 0}.${daily.n}`, daily.n <= SUN_PRIZE.tries ? daily.n : 0, r.correct, r.qs.length, prize.s)] }, today);
  }
  if (d && d.step === 'round' && result) d.roundInfo = { id: r.id, mode: r.mode, passed: result.passed, slip: !!result.slip, correct: r.correct, total: r.qs.length }; // 💪 slip: 고쳐서 통과 (v279 — 완주 카드가 "다 맞았어요"라고 하지 않게, Codex 87차)

  // 보상은 화면과 상관없이 지급 (나가 있어도 번 것은 번 것)
  const rw = r.mode === 'diag'
    ? { xp: r.correct * REWARD.diag.xp, coin: r.correct * REWARD.diag.coin, catchOnce: false }
    : r.mode === 'ask'
      ? (result && result.fixed && r.askSameKey !== false ? { xp: ASK_REWARD.xp, coin: ASK_REWARD.coin, catchOnce: false } : { xp: r.correct * REWARD.q.xp, coin: r.correct * REWARD.q.coin, catchOnce: false }) // ❓ 답장 뒤 같은 틀을 처음 맞히면 보상, 틀이 바뀌었거나 이미 고친 뒤면 문항 정답만
    : r.mode === 'special'
      // 💎 보상은 **저장 트랜잭션 안에서 이미 지급**됐다 (Codex 11차 #1). 여기서는 보여 주기만 한다
      ? { xp: (spReward && spReward.xp) || 0, coin: (spReward && spReward.coin) || 0, catchOnce: false, paid: true }
    : r.mode === 'quick'
      // ⚡ 문항 정답 + 💪 고침 + 그날 처음 끝낸 판 💰 — **저장 트랜잭션에서 이미 지급**(quickCommit · Codex 159차 #2) · 🎯는 트랜잭션이 정했다(catches)
      ? { xp: (spReward && spReward.xp) || 0, coin: (spReward && spReward.coin) || 0, catchOnce: false, paid: true }
    : r.mode === 'notes' || r.mode === 'mix'
      ? { xp: r.correct * REWARD.q.xp, coin: r.correct * REWARD.q.coin, catchOnce: false } // 🤔 노트 회차·🎲 섞어 풀기: 문항 정답만, 잡기 없음 (연습)
      : roundReward(result, r.correct); // practice 여부는 저장소가 판정한 result에서 온다
  if (!rw.paid) rw.xp += (r.fixed || 0) * REWARD.fix.xp; // 🔁 쌍둥이로 바로 고친 문항 (통과 여부와 무관) · ⚡는 트랜잭션 보상에 넣었다
  rw.coin += lateCoin; // ⏰ 트랜잭션이 정한 몫 그대로 (개념 편만 0이 아니다)
  if (daily && daily.first) { rw.xp += REWARD.daily.xp; rw.coin += REWARD.daily.coin; } // ☀️ 하루 첫 완주 보너스 — 끝내기 몫이라 맞힘과 상관없이 그대로 (v421)
  const sunWin = !!(prize && prize.prize); // ☀️ 묶음(🎯 1·🥚·✨·🎟️ 20점) — 마지막 편 처음 답 반 이상 · 둘째 완주까지 · 하루 한 번 (v421)
  // 🎯 수학 잡기 (2026-09-22, 아버님 결정): ☀️ 안의 개념 편을 다 맞히면 1번(처음이든 복습이든), ☀️ 하루 첫 완주에 1번(v421부터 묶음을 받은 완주에) — 좋은 날 2번.
  // 영어는 퍼즐마다(하루 4번쯤) 던지는데 수학은 첫 통과 때만이라 아이가 영어만 골랐다. 자격은 트랜잭션 안(mathprog.roundCatches)에서 정해 레코드에 적혔다
  rw.catches = catches;
  rw.gold = !!(daily && daily.gold);
  if (rw.gold) addItem(GOLDEN.id, 1);
  // 🔷 수학스톤 — "제대로 배웠나"에서만 (mathprog.stoneReward). 코인처럼 트랜잭션 결과(result)에 따라 준다
  if (rw.paid) {
    // 💎 스페셜 — 🏅 배지·🏆 챔피언 보상까지 **저장 트랜잭션에서 이미 지급**됐다.
    //   여기서는 화면에 보여 줄 값만 옮긴다 (한 번 더 addItem 하면 두 배가 된다, Codex 11차 #1)
    rw.badges = (spReward && spReward.badges) || [];
    rw.gym = !!(spReward && spReward.gym);
    rw.stone = (spReward && spReward.stone) || 0;
  } else {
    // 🔷 수학스톤 — "제대로 배웠나"에서만 (mathprog.stoneReward). 코인처럼 트랜잭션 결과(result)에 따라 준다
    rw.stone = stoneReward({ mode: r.mode, result });
    if (rw.stone) addItem(STONE_MATH.id, rw.stone);
  }
  // 🥚 수학 알 — ☀️ 묶음을 받은 완주가 하루치(v421 — 전엔 하루 첫 완주). 5일이 차면 그 트랜잭션에서 부화(도감 등록)까지; 화면은 결과 카드 뒤에 (showHatchIfAny)
  if (sunWin) { try { rw.egg = await tickEgg('math', today); } catch { rw.egg = null; } }
  // ✨ 오늘의 보너스 — 묶음을 받은 완주에만(sunPrizeRule은 트랜잭션 판정이라 두 창·재시도에도 한 번). 홈 카드가 미리 보여 준 바로 그것
  rw.bonus = sunWin ? dailyBonus(today) : null;
  if (rw.bonus) {
    const gv = rw.bonus.give;
    if (gv.xp) rw.xp += gv.xp;
    if (gv.coin) rw.coin += gv.coin;
    if (gv.item) addItem(gv.item, gv.n || 1);
  }
  // 🎟️ 이번 편이 교환권 막대에 보탠 몫 — tallyRound가 실제로 더한 것 × 환산 (막대가 둘이라 따로: 📼 진행 · 🔁 복습)
  rw.ticket = { progress: tally.ok * MATH_PTS.ok + (sunWin ? MATH_PTS.daily : 0), review: tally.rev * MATH_PTS.rev };
  // ★ rw.paid = 저장 트랜잭션에서 이미 준 보상 — 여기서 또 주면 **두 배**가 된다 (💎 스페셜)
  const g = rw.paid ? { gained: rw.xp, leveledUp: !!(spLevel && spLevel.leveledUp), to: spLevel && spLevel.to, info: getLevelInfo() } : gainXp(rw.xp);
  const c = rw.paid ? rw.coin : gainCoins(rw.coin).gained;
  applyDailyDelta(today, r.mode === 'diag' || r.mode === 'ask' ? { mathQ: r.qs.length, mathOk: r.correct } : { mathQ: r.qs.length, mathOk: r.correct, mathRounds: 1 }).catch(() => {});
  updateChip();
  if (g.leveledUp) sfx.levelUp();
  if (run !== ui.run) return; // 그 사이에 다른 화면으로 갔다 — 그리지 않는다
  clearMain(); // await 뒤에 한 번 더 비운다 — "기록하는 중…"이 결과 위에 남지 않게
  // ⚔️ 마지막 문항에서 걸린 배틀은 **저장이 끝난 지금** 연다 (결과 카드를 그린 뒤 열리면 카드를 덮으므로 여기서)
  if (ui.battlePending) { const after = () => {}; startMathBattle(after); }

  if (r.mode === 'diag') {
    const card = el('section', 'math-card');
    card.appendChild(el('h2', '', `📏 ${r.qs.length}개 중 ${r.correct}개 맞았어요`));
    card.appendChild(el('p', 'math-p', placed && placed.knownIds.length
      ? `${placed.knownIds.length}개 개념은 벌써 아는 것 같아요 — 며칠 뒤에 한 번씩 다시 확인할게요.`
      : '처음부터 차근차근 가요.'));
    const startP = el('p', 'math-p big');
    startP.textContent = `여기서 시작! → ${nameOf(placed ? placed.startId : S().list[0].id)}`;
    card.appendChild(startP);
    card.appendChild(el('p', 'math-reward', `⚡+${g.gained} 💰+${c}`));
    const b = el('button', 'btn btn-primary btn-big-wide', '사다리 보기');
    b.type = 'button';
    b.addEventListener('click', () => renderLadder(state));
    card.appendChild(b);
    m.appendChild(card);
    return;
  }

  if (r.mode === 'quick') {
    renderQuickDone(state, r, { g, c, result, catches: rw.catches });
    runCatches(rw.catches, { g, c, run, onAll: () => showHatchIfAny() });
    if (!rw.catches) showHatchIfAny();
    return;
  }

  if (r.mode === 'mix') {
    renderDailyDone(state, { g, c, daily, prize, result, offer: askOfferForRound(r, state, today), catches: rw.catches, gold: rw.gold, bonus: rw.bonus, ticket: rw.ticket, egg: rw.egg });
    runCatches(rw.catches, { g, c, run, onAll: () => showHatchIfAny() });
    if (!rw.catches) showHatchIfAny();
    return;
  }

  // 💎 스페셜 결과 — 🏅 배지를 채웠으면 그게 주인공이다
  if (r.mode === 'special') {
    const card = el('section', 'math-card math-result');
    const newBadges = (rw.badges || []).map((id) => spKindOf(id)).filter(Boolean);
    card.appendChild(el('h2', '', rw.gym ? '🏆 여덟 배지를 다 모았어요!' : newBadges.length ? `🏅 ${newBadges.map((k) => k.gym).join('·')} 획득!` : `💎 스페셜 ${r.correct} / ${r.qs.length}`));
    if (rw.gym) {
      card.appendChild(el('p', 'math-p big', '체육관 여덟 곳을 모두 이겼어요 — 이제 챔피언이에요!'));
      card.appendChild(el('p', 'math-p', `🟣 마스터볼 1개 · ⚪ 비스트볼 ${REWARD.gym.beast}개 · 🔷 수학스톤 ${REWARD.gym.stone}개 · 🔶 영어스톤 ${REWARD.gym.stone}개를 받았어요.`));
      // 🕳 울트라홀 — 챔피언이 되어야 열리는 문 (원작도 그렇다)
      const hole = el('div', 'math-ultra');
      hole.appendChild(el('p', 'math-ultra-title', '🕳 울트라홀이 열렸어요!'));
      hole.appendChild(el('p', 'math-p', '다른 차원에서 온 🌌 울트라비스트를 이제 🔢 수학 잡기에서 만날 수 있어요. 보통 몬스터볼로는 거의 안 잡히니 ⚪ 비스트볼로 던져야 해요 (🛒 상점에서 🔷2 + 💰300).'));
      card.appendChild(hole);
    } else if (newBadges.length) {
      card.appendChild(el('p', 'math-p', newBadges.map((k) => `${k.badge} ${k.ko}를 ${BADGE_NEED}번 해냈어요`).join(' · ')));
    } else {
      card.appendChild(el('p', 'math-p', r.correct === r.qs.length ? '한 번 더 생각해서 다 맞혔어요!' : '어려운 문제들이에요 — 풀이를 보면 다음엔 보여요.'));
    }
    // 🏅 지금까지 모은 배지 줄
    const got = badgesOf(state, BADGE_NEED);
    const bar = el('div', 'math-badges');
    for (const k of SP_KINDS) {
      const has = got.includes(k.id);
      const chip = el('span', `math-badge${has ? ' on' : ''}${(rw.badges || []).includes(k.id) ? ' just' : ''}`, `${k.badge} ${k.ko}`);
      if (!has) chip.appendChild(el('b', 'n', ` ${spPass(state, k.id)}/${BADGE_NEED}`));
      bar.appendChild(chip);
    }
    card.appendChild(bar);
    card.appendChild(el('p', 'math-reward', `⚡+${g.gained} 💰+${c}${rw.stone ? ` 🔷 수학스톤 +${rw.stone}` : ''}${g.leveledUp ? ` 🎉 Lv.${g.to}!` : ''}`));
    const row = el('div', 'math-actions');
    const again = el('button', 'btn btn-big-wide', '💎 한 번 더');
    again.type = 'button';
    again.addEventListener('click', () => guardStart('math', () => startSpecial()));
    row.appendChild(again);
    const back = el('button', 'btn btn-primary btn-big-wide', '사다리로');
    back.type = 'button';
    back.addEventListener('click', () => renderLadder(state));
    row.appendChild(back);
    card.appendChild(row);
    m.appendChild(card);
    return;
  }

  if (r.mode === 'ask') {
    const card = el('section', 'math-card math-result');
    const fixed = !!(result && result.fixed);
    card.appendChild(el('h2', '', fixed ? '🎉 아빠 답장으로 고쳤어요!' : r.correct ? '✅ 맞았어요!' : '아직 헷갈리네요'));
    card.appendChild(el('p', 'math-p', fixed
      ? (r.askSameKey === false ? `❓${r.askNo}의 문제 틀이 바뀌어 비슷한 문제로 확인했어요 — 잘했어요!` : `❓${r.askNo} 유형을 이제 알아요 — 🤔 노트에서도 지웠어요.`)
      : r.correct ? '이미 고친 유형이라 문항 정답만 받아요.' : '답장을 한 번 더 읽어 볼까요? 다시 풀어 볼 수도 있어요 — 틀려도 개념 진도는 내려가지 않아요.'));
    card.appendChild(el('p', 'math-reward', `⚡+${g.gained} 💰+${c}${rw.stone ? ` 🔷 수학스톤 +${rw.stone}` : ''}${g.leveledUp ? ` 🎉 Lv.${g.to}!` : ''}`));
    const row = el('div', 'math-actions');
    if (!r.correct) {
      const ask = ((state && state.asks) || []).find((x) => x && x.id === r.askId);
      if (ask) { const rb = el('button', 'btn btn-primary btn-big-wide', '📬 답장 다시 보기'); rb.type = 'button'; rb.addEventListener('click', () => renderReply(ask)); row.appendChild(rb); }
    }
    const back = el('button', r.correct ? 'btn btn-primary btn-big-wide' : 'btn btn-big-wide', '사다리로');
    back.type = 'button';
    back.addEventListener('click', () => renderLadder(state));
    row.appendChild(back);
    card.appendChild(row);
    m.appendChild(card);
    return;
  }

  if (r.mode === 'notes') {
    const card = el('section', 'math-card math-result');
    const nc = countNotes(state, today);
    card.appendChild(el('h2', '', result.ok === result.total ? '🤔 → 😄 틀렸던 유형을 다 고쳤어요!' : `🤔 ${result.total}개 중 ${result.ok}개를 고쳤어요`));
    const tail = nc.due ? `아직 ${nc.due}개 더 있어요 — 사다리에서 이어서 풀 수 있어요.` : nc.all ? `남은 ${nc.all}개는 내일 이후에 나와요.` : '오답 노트가 비었어요. 다음에 틀린 것이 있으면 다시 쌓여요.';
    card.appendChild(el('p', 'math-p', result.ok === result.total ? tail : `못 고친 ${result.total - result.ok}개는 내일 이후에 다시 나와요. 풀이를 한 번 더 읽어 봐요. ${tail}`));
    card.appendChild(el('p', 'math-reward', `⚡+${g.gained} 💰+${c}${rw.stone ? ` 🔷 수학스톤 +${rw.stone}` : ''}`));
    const b = el('button', 'btn btn-primary btn-big-wide', '사다리로');
    b.type = 'button';
    b.addEventListener('click', () => renderLadder(state));
    card.appendChild(b);
    m.appendChild(card);
    return;
  }

  const card = el('section', 'math-card math-result');
  const all = result.passed;
  card.appendChild(el('h2', '', all
    ? (result.crowned ? '👑 이해 완료!' : result.first ? '🥚 오늘 배웠어요!' : result.known ? '🐣 이제 알아요!' : result.practice ? (result.slip ? '✅ 통과했어요!' : '✅ 다 맞았어요!') : '✅ 다시 확인해도 맞았어요!')
    : `${r.qs.length}개 중 ${r.correct}개 맞았어요`));
  if (result.slip) card.appendChild(el('p', 'math-keep', slipLine('passed'))); // 💪 고친 실수 하나로 통과 (v279)
  // 🥚가 다 차서 이 줄기의 새 칸이 잠겼나 (2026-10-01 ②) — 첫 통과 카드에서 미리 알려 준다
  const sx = stemOf(r.id);
  const waitNow = !!result.first && ladderOf(state, today, (sx && sx.key) || ui.stem).some((x) => x.state === 'wait');
  card.appendChild(el('p', 'math-p', all
    ? (result.crowned ? `${nameOf(r.id)} — 다섯 번 확인을 다 통과했어요. 정말 이해한 거예요.`
      : result.first ? `내일 한 번 더 맞히면 🐣 "안다"가 돼요. 며칠에 걸쳐 다섯 번 맞히면 👑!${waitNow ? ` 🥚가 ${LEARNING_MAX}개라 다음 칸은 확인한 뒤에 열려요.` : ''}`
        : result.known ? '하루가 지나도 맞혔어요 — 이제 진짜 아는 거예요. 다음 확인은 며칠 뒤예요.'
          : result.practice ? (result.rest ? '🌱 잠깐 쉬는 칸이라 연습했어요 — 칸은 그대로예요.' : '연습이라 👑 확인은 안 올라가요 — 다음 확인 날에 다시 물어볼게요.') // 🌱 쉬는 동안엔 확인 날이 안 온다 (Codex 107차 #1)
            : '다음 확인은 며칠 뒤예요.')
    : (result.practice
      ? '연습이라 기록은 그대로예요. 이야기를 다시 읽어 봐요.'
      : (result.kept && keepLine(stageIcon(state && state.concepts && state.concepts[r.id]), 'kept')) // 💪 (v262)
        || '아직 조금 헷갈리나 봐요. 이야기를 다시 읽고 한 번 더 풀면 🐣가 자라요.')));
  const shown = kidTags(r.missTags);
  if (shown.length) {
    const tags = el('p', 'math-tags');
    tags.textContent = `🤔 이번에 헷갈린 것: ${shown.join(' · ')}`;
    card.appendChild(tags);
  }
  // ☀️ 오늘의 수학의 개념 편이면 — 섞어 풀기가 남았으면 "다음 →", 없으면 여기가 완주
  const inDaily = !!d && d.step === 'round';
  if (lastOfDaily) card.appendChild(el('p', 'math-p big', daily && daily.first && prize && prize.prize ? '☀️ 오늘의 수학 끝! 내일도 ☀️ 하나면 돼요.' : '☀️ 오늘의 수학 끝!'));
  // ☀️ 묶음을 못 받았으면 (v421) — 기회가 남았으면 [🤔 한 번 더]로(아래 단추 — 못 통과한 편에만 있다: 통과한 편은 처음 답이 반 이상이다), 아니면 내일 · 셈 문구 없음
  const sunRetry = lastOfDaily && !!prize && !prize.won && prize.again && !all;
  if (lastOfDaily && prize && !prize.won) card.appendChild(el('p', 'math-p math-sun-miss', sunRetry ? '🎯·🥚·✨는 처음에 많이 맞히면 나와요 — 🤔 한 번 더 해 볼까요?' : '🎯·🥚·✨는 내일 또 기회가 있어요!'));
  card.appendChild(el('p', 'math-reward', `⚡+${g.gained} 💰+${c}${rw.stone ? ` 🔷 수학스톤 +${rw.stone}` : ''}${rw.catches ? ` 🎯 몬스터볼 ${rw.catches}개!` : ''}${daily && daily.first ? ' ☀️ 첫 완주 보너스!' : ''}${g.leveledUp ? ` 🎉 Lv.${g.to}!` : ''}`));
  if (rw.bonus) card.appendChild(el('p', 'math-bonus-got', `✨ 오늘의 보너스 ${bonusText(rw.bonus)} 받았어요!`));
  if (lucky) card.appendChild(el('p', 'math-bonus-got', '🍀 운이 좋았어요! 아는 개념을 다시 풀었는데 몬스터볼이 나왔어요'));
  if (lateCoin) card.appendChild(el('p', 'math-bonus-got', `⏰ 복습 날짜가 ${result.late}일 지난 개념을 통과했어요 — 💰+${lateCoin} 더 (위 💰에 들어 있어요)`));
  // 📚 실패가 많은 옛 분수 칸을 못 통과했으면 — 그림으로 한 장씩 배우는 줄기로 (v257)
  const bk = !all ? bridgeOf(r.id) : null;
  if (bk) card.appendChild(bridgeBtn(state, bk, '그림으로 다시 배우기'));
  // 🔁 같은 날 둘째 편부터 (v250) — 줄었으면 까닭을, 다 맞혀 통과해서 다 받았으면 그걸
  if (result.repeat > 0) {
    const pay = roundPay(result);
    card.appendChild(el('p', 'math-practice-note math-repeat-note', pay >= 1
      ? `🔁 오늘 또 푼 판이지만 ${result.slip ? '' : '다 맞혀 '}통과해서 보상을 다 받았어요` // 💪 고쳐서 통과면 "다 맞혀"를 빼고 (v279, Codex 87차)
      : '🎈 오늘 이 개념을 한 번 더 풀었어요')); // v473 (못 통과한 처음 배우기·확인 편도 여기 — 「연습 판」이라 부르지 않는다 · Codex 330 P3) — 몇 번째 편·⚡💰 얼마는 아이 화면에 안 쓴다(받은 양은 위 보상 줄 · Codex 329 P3)
  }
  if (rw.egg && rw.egg.ok) card.appendChild(el('p', 'math-note math-egg', rw.egg.hatched ? '🐣 수학 알이 부화했어요!' : `🥚 수학 알 ${eggProgress(rw.egg.egg).done}/${eggProgress(rw.egg.egg).need}일 — ☀️를 잘 푼 날이 쌓여요`));
  ticketNote(state, rw.ticket).then((t) => { if (t && card.isConnected) card.appendChild(t); }); // 🎟️ 다음 영상까지 (수학도 채운다)
  const offer = askOfferForRound(r, state, today); // ❓ 틀린 문제를 아빠에게
  if (offer) card.appendChild(offer);

  const row = el('div', 'math-actions');
  if (!all) {
    // 🔁 다음 편이 받을 문항 몫을 단추에 미리 (v250)
    const again = el('button', 'btn btn-primary btn-big-wide', '🤔 한 번 더'); // v473 — 다음 편 몫(⚡💰 반·없음)은 단추에 안 쓴다 (Codex 329 P3)
    again.type = 'button';
    const wrong = r.answers.map((a, i) => ({ a, q: r.qs[i] })).filter((x) => x.a && !x.a.correct && x.q).map((x) => ({ q: x.q, chosen: x.q.choices.find((ch) => ch.text === x.a.chosen) || { text: x.a.chosen || '', ok: false, tag: x.a.tag } }));
    // ☀️ 묶음 기회가 남았으면 이 편을 다시 ☀️의 마지막 편으로 (v421 — d.marked를 풀어 끝낼 때 완주·묶음 판정을 한 번 더)
    again.addEventListener('click', () => guardStart('math', () => { if (sunRetry && ui.daily === d) d.marked = false; startRound(r.id, r.mode === 'review' ? 'review' : 'learn', { again: true, wrong }); }));
    row.appendChild(again);
  }
  let dailyNext = null;
  // 이미 완주한 흐름(marked)·섞어 풀기가 없는 계획은 [사다리로] — ☀️ 다시 시작 판에서 못 통과 → 🤔 한 번 더를 끝내면 「섞어 풀기 0문제」가 떴다 (v331 · 🔍 Codex 135차 #2)
  if (inDaily && !lastOfDaily && !d.marked && d.plan.mix.length) {
    dailyNext = el('button', 'btn btn-primary btn-big-wide math-daily-next', `다음 → 🎲 배운 것 섞어 풀기 ${d.plan.mix.length}문제`);
    dailyNext.type = 'button';
    dailyNext.disabled = rw.catches > 0; // 🎯 후보를 받는 동안은 잠근다 — 섞어 풀기 위에 잡기가 뒤늦게 뜨지 않게 (Codex 3차 B)
    dailyNext.addEventListener('click', () => startMixRound());
    row.appendChild(dailyNext);
  } else {
    const back = el('button', all ? 'btn btn-primary btn-big-wide' : 'btn btn-big-wide', '사다리로');
    back.type = 'button';
    back.addEventListener('click', () => renderLadder(state));
    row.appendChild(back);
  }
  card.appendChild(row);
  m.appendChild(card);
  addCell(card, 'math', { live: () => card.isConnected }); // 🟢 숨은 셀 (v352) — 통과 못 한 편도 끝낸 공부

  // 🎯 몬스터볼 — 영어 퍼즐 정답과 같은 보상 경로(후보만 🔢 수학 포켓몬). 2번이면 한 번 끝난 뒤 이어서. 끝나야 "다음 → 🎲"가 열린다. 그 뒤 🐣
  runCatches(rw.catches, { g, c, run, onAll: () => { if (dailyNext) dailyNext.disabled = false; showHatchIfAny(); } });
  if (dailyNext && !rw.catches) dailyNext.disabled = false;
  if (!rw.catches) showHatchIfAny();
}

// ───────────────────── 배선 ─────────────────────

export function initMath({ showView }) {
  ui.showView = showView;
  const back = $('btn-math-back');
  // 🎯 도전 문제도 여기서 끝낸다 — 안 끄면 ⏳ 예외가 켜진 채 남아 수학 시간이 안 세어졌다 (Codex 20차 #1)
  if (back) back.addEventListener('click', () => { parkRound(); ui.round = null; endPoke(); ui.daily = null; endDetect(); endChal(); endPuzzle(); ui.run++; showView('home'); }); // 🧩 퍼즐 판도 버린다(낸 답은 저장됐다, v296) · 🐾 판도(v364 — 끝내기 전이면 저장 없음) · ⛺ 개념 편은 세워 둔다(v377 parkRound)
}

/** 홈에서 진우가 본 영상 세계를 미리 알고 싶을 때 (표시용) */
export function worldLabels() {
  const w = (ui.opts && ui.opts.worlds) || { pokemon: [] };
  return Object.keys(w).map((k) => WORLDS[k] ? WORLDS[k].label : k);
}
