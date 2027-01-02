// 📚 국어 화면 — 작품 도감(카드 목록) → 글 읽기 → 한 문제씩(네 보기 · 틀리면 힌트) → 🔍 근거 잡기 → 다 풀면 ★·💰 (2026-10-11)
// 규칙·검사는 korean.js(순수), 저장은 xp.korFinish(한 트랜잭션 — 별과 💰가 같이), 글은 coach/korean/reading.json
// 샘플 검수 페이지(artifact 9QUtn2o2L8ogq7DJBZnp3f)를 그대로 앱으로 — 아버님 "우선 만들고 적용한 후에 반응을 보자"
//  · 보기는 물음마다 섞어 그린다(원고의 정답 자리를 외우지 않게) · 틀린 보기는 한 번 누르면 꺼지고 힌트(잘못 읽기 종류)
//  · 근거가 둘 이상이면 하나만 눌러도 맞고, 맞히면 모두 칠한다 · 근거를 잘못 누른 것은 잘못 읽기로 세지 않는다
//  · ⏳ 국어도 하루 1시간 30분(v232, 아버님) — 읽던 글은 끝까지, 새 글만 막는다
//  · 🔍 근거 먼저 · 💡 둘째 힌트(v258) — 틀린 보기를 두 번 고르면 근거가 있는 물음은 남은 보기를 잠그고 답이 든 줄부터 찾게,
//    근거가 없는 물음은 둘째 힌트(korean.evFirstNow·hint2Now) · ⏱️ 읽는 시계(쉼 빼고)와 함께 📤 읽은 기록 한 줄(korean.readOf)
//  · 🔍 별을 받는 읽기는 근거부터(v273 ★ 전 → v274 별을 받을 수 있는 읽기마다) — 근거가 있는 첫 물음 하나는 안 틀려도 같은 화면으로(korean.gateAtOf)
//  · v300: 🔍 근거 먼저에서 줄을 세 번 잘못 누르면 두 줄만 남긴다(korean.evPair) · 🎯 다시 읽기(★★·★★★)는 처음 고른 답이 반 이상일 때만(korean.catchFirstOk) — 안내는 규칙만
//  · v363: 📍 근거부터·🔍 근거 먼저에서 근거를 찾으면 칠한 근거와 물음을 🔊 한 번 읽은 뒤 보기가 열린다(sayEvidence) · 🔊 다시 듣기 ·
//    소리가 안 나면(읽기 없음·한국어 음성 없음·3초 안에 시작 안 함) 바로 연다 · 📤 근거부터 줄에 u(끝까지 들었나)
//  · v428 📰 신문 칸: 이 기기에 받아 둔 신문 기사(news.js — 열쇠가 있는 기기만)를 공개 글 뒤에 붙여 같은 읽기 화면으로 · 탭 「📰 신문」은 기사가 있을 때만(newsview.js) ·
//    📚 도감은 공개 글만 · 하루 두 편(kordrip bnews) · 기사 아래 📷·🗂️ 회색 칸(번호 없음 · 근거 아님) · 줄이 많은 글(⑳ 넘음)은 근거 줄 단추를 촘촘히 · 범위를 알려 준 뒤엔 그 줄을 테두리로
import { TYPES, KINDS, PRE, KOR_COINS, LISTEN_KIND, isListen, rowsLayout, circled, lineCount, lineText, unitOf, validCards, starsOf, nextStar, evFirstNow, hint2Now, evRange, EV_RANGE_AT, evPair, EV_PAIR_AT, gateAtOf, CATCH_FIRST_STAR, EV_WAIT_MS, evWaitLeft, pairDue, NEWS_KIND, isNews, isNewsId } from './korean.js';
import { STEP, readSteps, stepMs, thinkMs, backMs, stepsOf, optsShut } from './korstep.js'; // 📖 천천히 넘겨 읽기 규칙 (v494)
import { loadNews, syncNews, newsNow } from './news.js'; // 📰 신문 기사 — 받기·사본 (v428 · 화면 없음)
import { NEWS_TAB, splitNews, newsByline, decoEl, renderNewsTab } from './newsview.js'; // 📰 탭·기사 조각 (v428) — 이 파일을 import하지 않는다(ctx로 건넴)
import { IDLE_SEC } from './timelimit.js'; // ⏱️ 읽는 시계는 ⏳ 시계와 같은 쉼 규칙(2분 넘게 손을 안 대면 안 센다)
import { newListenState, playListen, haltListen, stopListening, listenBoxEl, scriptEl, confirmHeard, syncListenBox, sayReady, playEvSay, stopEvSay } from './korlistenview.js'; // 🎧 듣기 카드 (v245) — 이 파일을 import하지 않는다
import { fullyHeard } from './korlisten.js'; // 📍 근거 줄 읽기가 끝까지 들렸나 (v363 📤 u)
import { korFinish, korDoneMap, onProfileReload, profileLoading, korTakeThrow, korGiveBackThrow, korThrowsLeft, getLevelInfo, isTired, getLook, inventory, catchAttempt, tickEgg } from './xp.js';
import { loadCharacters, downloadCharacters, forSubject, isUnlocked, pickCharacters } from './pokemon.js';
import { openCatch, isCatchOpen } from './catch.js';
import { holdStore, refundOutcome } from './throwhold.js'; // 🎯 뺀 던지기 예약 장부 (Codex 49차 #1·#2)
import { guardStart } from './timeup.js'; // ⏳ 국어 하루 1시간 30분 — 새 글을 열 때만 막는다(읽던 글은 끝까지, 아버님 결정 ②)
import { sfx, unlock as sfxUnlock } from './sfx.js';
import { todayKey } from './track.js';
import { showHatchIfAny } from './hatch.js';
import { eggProgress } from './egg.js';
import * as tabs from './kortabs.js'; // 🔤 낱말 · 📘 단원 탭 (v234) — 탭 쪽은 이 파일을 import하지 않는다(ctx로 건넴)
import * as puzzles from './korpuzzleview.js'; // 🧩 퍼즐 탭 (v242) — 같은 꼴(ctx로 건넴)
import { writeBoxEl, replyBannerEl, renderReplyView, slotWriteText, syncWrites, appliedLine } from './korwriteview.js'; // ✍️ 서술형 (v237) — 이 파일을 import하지 않는다(ctx로 건넴)
import { cardWriteState } from './korwrite.js';
import { korWritesMap, korDripMap, korDripStart } from './xp.js';
import { DRIP, dripOf, visibleCards, hasLocked, opensTomorrow, freshIds, needsStart, withFirst } from './kordrip.js'; // 📦 새 글은 하루에 두 편씩 (v320) — 아이 화면에서만 잠긴 글을 뺀다
import { rollOffer, offerEl, korWordsSource } from './korbattleview.js'; // ⚔️ 국어 배틀 (v325) — 이 파일을 import하지 않는다
import { isBattleOpen } from './battle.js';
import { korGainXp } from './korxp.js'; // ⚡ 국어 경험치 (v327)
import { loadKorRocketToday, korRocketDone, korRocketTally, korRocketPending, korRocketClear, korRocketAt, resumeKorRocketIfAny } from './korrocket.js'; // 🚀 국어 로켓단 (v327)
import { korCheer, warmKorCheer } from './korcheer.js'; // 📣 응원 포켓몬 (v327)
import { overlayOpen } from './korbattleview.js';
import { korDayDone, korMatchOffer, korMatchEl } from './kordayview.js'; // 🔥 연속 학습 · ✨ 오늘의 보너스 · 🔤 낱말 이어 주기 (v329)
import { streakLine, bonusLine } from './korday.js';
import { addCell } from './zygview.js'; // 🟢 지가르데 셀 — 끝 화면 구석 (v352)

/** 🚀 국어 로켓단의 문제 원천 — 🔤 낱말 뜻(배틀과 같은 것) */
const korMakeQ = () => korWordsSource();

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

/** 글 원고 자리 */
export const CONTENT_URL = './coach/korean/reading.json';

// cards: 쓸 수 있는 카드(validCards) · read: 읽는 중인 글 { card, qi, qs: [물음 상태], misses, result, saving }
const ui = { pub: null, all: null, cards: null, loadErr: '', read: null, wired: false, catching: false, catchMsg: '', charBusy: false, catchState: null, tab: 'cards', wview: '', writeNote: '', showView: null };
// pub = 받은 공개 원고 글(reading.json — 한 번) · all = pub + 📰 이 기기에 받아 둔 신문 기사(v428 — 부를 때마다 news.js 사본에서) · cards = all 가운데 오늘 열린 글
// wview = 📬 답장 화면을 보고 있는 카드 id (그동안 목록이 덮지 않게) · writeNote = 답장이 붙었을 때 도감 위 한 줄(한 번)
// tab = 📚 도감(cards) · 🔤 낱말(words) · 📘 단원(units) · 🧩 퍼즐(puzzle) · 📰 신문(news, v428) — 글을 읽고 돌아오면 그 탭으로
// catchState = 지금 열어 둔 잡기 창 { threw, hold } — 창이 바깥에서 닫혀(catch.closeCatch는 부른 쪽에 안 알린다) 소식이 없을 때 안 던진 기회를 돌려주려고

/** 보기 차례를 섞는다 (rng = 0 이상 1 미만) → 원고 보기 번호 배열 */
export function shuffled(n, rng = Math.random) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 도감 칸 아래 말 (순수) — 받은 별·다음 별 → { text, ready(지금 읽으면 별) } · listen 🎧 듣기 카드는 "들으면" (v245) */
export function statusOf(done, id, now, listen = false) {
  const s = starsOf(done, id);
  const n = nextStar(done, id, now);
  const v = listen ? '들으면' : '읽으면';
  if (s === 0) return { text: `${listen ? '새 듣기' : '새 글'} · 다 ${v} ★ 💰${KOR_COINS[1]}`, ready: true };
  if (n.star) return { text: `다시 ${v} ${'★'.repeat(n.star)} 💰${KOR_COINS[n.star]}`, ready: true };
  if (n.why === 'wait') return { text: `${whenText(n.days)} 다시 ${v} ${'★'.repeat(n.next)}`, ready: false };
  return { text: '★★★ 다 모았어요!', ready: false };
}

/** 남은 날 → "내일" · "N일 뒤" (순수) */
export function whenText(days) {
  const d = Math.max(1, Math.floor(Number(days) || 1));
  return d === 1 ? '내일' : `${d}일 뒤`;
}

/** 맞힌 뒤 보여 줄 "아까 고른 보기가 왜 틀렸나" (순수) — 고른 차례대로 { t, why } (Codex 48차 #6: 써 둔 까닭이 화면에 안 나왔다) */
export function wrongNotes(q, wrong) {
  return (wrong || []).map((k) => q.opts[k]).filter((o) => o && !o.ok).map((o) => ({ t: o.t, why: o.why }));
}

/** 다 읽은 뒤의 말 (순수) — korFinish 결과 → { title, lines } · listen 🎧 듣기 카드는 "들으면"·"들었어요" (v245) */
export function finishText(r, listen = false) {
  if (!r || !r.ok) {
    if (r && r.why === 'unknown') return { title: '이 글은 지금 도감에 없어요', lines: ['도감으로 돌아가 다른 글을 골라요'] };
    return { title: '저장이 안 됐어요', lines: ['[다시 저장하기]를 눌러 주세요 — 푼 것은 그대로예요'] };
  }
  const v = listen ? '들으면' : '읽으면';
  // 🎯 별은 받았지만 처음 고른 답이 반이 안 됐다(★★·★★★, v300) — 셈 없이 규칙만
  const got = `💰 +${r.coins}${r.stone ? ' · 🟩 국어스톤 +1 (한 번에 다 맞혔어요!)' : ''} · ${r.noCatch ? '🎯 포켓몬은 처음 고른 답이 반 이상 맞을 때 나와요' : '🎯 국어 포켓몬 잡기 1번'}`;
  // 다음 별까지 남은 날은 규칙이 센 것(r.days) — ★★ 뒤 "일주일이 지나면"은 ★★를 늦게 받으면 틀렸다 (Codex 49차)
  if (r.star === 1) return { title: '📚 도감 등록!', lines: [got, `${whenText(r.next === 2 ? r.days : 1)} 다시 ${v} ★★ 💰${KOR_COINS[2]}`] };
  if (r.star === 2) return { title: '★★ 두 번째 별!', lines: [got, r.next === 3 ? `${whenText(r.days)} 다시 ${v} ★★★ 💰${KOR_COINS[3]}` : `처음 ${listen ? '들은' : '읽은'} 날부터 일주일이 지나 다시 ${v} ★★★ 💰${KOR_COINS[3]}`] };
  if (r.star === 3) return { title: '★★★ 다 모았어요!', lines: [got, '이 글은 이제 진우 거예요'] };
  if (r.wait === 'wait' && (r.next === 2 || r.next === 3)) {
    return { title: r.next === 2 ? `오늘도 잘 ${listen ? '들었어요' : '읽었어요'}` : `또 ${listen ? '들었어요' : '읽었어요'}!`, lines: [`${whenText(r.days)} 다시 ${v} ${'★'.repeat(r.next)} 💰${KOR_COINS[r.next]}`] };
  }
  return { title: `또 ${listen ? '들어' : '읽어'} 줘서 고마워요`, lines: ['★★★를 다 모은 글이에요'] };
}

/** 🎯 다시 읽기 안내 한 줄 (순수, v300) — star = 연 때 이번에 받을 별(nextStar) · ★★·★★★를 받을 수 있는 읽기면 규칙만(셈 없이) · 아니면 '' */
export function catchRuleLine(star, listen = false) {
  if (!(star >= CATCH_FIRST_STAR)) return '';
  if (star === 1) return '🎯 처음 고른 답이 반 이상 맞으면 포켓몬을 만나요'; // 새 글·새 듣기 ★ (v422 — 「다시 읽을 때는」이 아니다)
  return `🎯 다시 ${listen ? '들을' : '읽을'} 때는 처음 고른 답이 반 이상 맞으면 포켓몬을 만나요`;
}

/** 읽은 글 id — 별 기록('카드id:별')이 하나라도 있는 글 (📦 이미 읽은 글은 잠그지 않는다) */
const readIds = () => new Set(Object.keys(korDoneMap()).map((k) => k.split(':')[0]));

// 📦 묶음 시작 날 (Codex 126차 #3) — dripFirst = { 묶음: 이 실행에서 그 묶음의 글을 처음 받은 날 }(시작 날을 못 적었을 때 그 날로 다시 적고, 그사이 화면도 그 날로 센다) · dripSaving = 적는 중
//   묶음마다 따로 (🔍 Codex 230차 #3 — 하나로 두면 앱을 며칠 켜 둔 채 늦게 받은 📰 bnews가 앞서 공개 묶음을 받은 날로 잡혀 첫날 여러 편이 열렸다)
let dripFirst = {};
let dripSaving = null;

/** 화면이 셀 묶음 시작 날 — 적힌 날 · 아직 못 적은 묶음은 이 실행에서 그 묶음을 처음 받은 날 */
const dripState = () => {
  const st = withFirst(korDripMap(), '');
  for (const [k, d] of Object.entries(dripFirst)) if (!st[k]) st[k] = d;
  return st;
};

/**
 * 📦 묶음 시작 날 적기 — 원고에 묶음 글이 있고 적힌 날이 없으면 이 실행에서 그 묶음을 처음 받은 날로(v320 → Codex 126차 #3 · 230차 #3)
 *   저장이 안 되면 목록을 부를 때마다 다시 · 적는 중이면 겹쳐 부르지 않는다 · 첫날 몫은 적기 전과 같아 다시 그리지 않는다
 *   처음 받은 날이 같은 묶음끼리 한 번에 적는다(dripStartRule은 넘긴 id가 든 묶음만 적는다)
 */
function ensureDripStart() {
  const ids = ui.all ? ui.all.map((c) => c.id) : [];
  const st = korDripMap();
  if (dripSaving || !needsStart(st, ids)) return;
  const plan = dripFirstPlan(dripFirst, st, ids, todayKey());
  dripFirst = plan.first;
  dripSaving = Promise.all(Object.entries(plan.byDay).map(([day, list]) => Promise.resolve(korDripStart(list, day)).catch(() => null))).finally(() => { dripSaving = null; });
}

/**
 * 📦 시작 날이 없는 묶음의 처음 받은 날 (순수 · Codex 230차 #3) → { first, byDay }
 *   first = 묶음마다 처음 받은 날(이미 있던 날은 그대로 · 이번에 처음 보인 묶음만 today) · byDay = { 날: [그날 적을 묶음의 글 id] }
 * @param {object} first 지금까지의 { 묶음: 날 } · @param {object} state 적힌 시작 날(korDrip) · @param {string[]} ids 원고에 있는 글 id · @param {string} today
 */
export function dripFirstPlan(first, state, ids, today) {
  const have = new Set(ids || []);
  const set = dripOf(state);
  const out = { ...(first && typeof first === 'object' ? first : {}) };
  const byDay = {};
  for (const b of DRIP.bundles) {
    if (set[b.key] || !b.order.some((id) => have.has(id))) continue;
    if (!out[b.key]) out[b.key] = today;
    (byDay[out[b.key]] ||= []).push(...b.order.filter((id) => have.has(id)));
  }
  return { first: out, byDay };
}

/** 📰 받아 둔 신문 사본을 처음 읽을 때 이만큼까지만 기다린다 (v428) — 이 기기 저장소가 늦으면 공개 글부터 그리고, 읽히면 다시 그린다(refreshNews) */
const NEWS_WAIT_MS = 1500;

/**
 * 원고를 한 번 받아 두고(ui.pub → ui.all), 아이 화면에 보일 글(ui.cards)은 부를 때마다 오늘 날짜로 다시 거른다 —
 * 📦 새 글 묶음은 하루에 두 편씩 열린다(v320 kordrip) · 앱을 켜 둔 채 날이 바뀌어도 다음에 부를 때 열린다 · 시작 날이 없으면 여기서 적는다
 * 📰 신문 기사(v428)는 부를 때마다 news.js 사본에서 공개 글 뒤에 붙인다(id 몫 K701~K999가 달라 겹치지 않는다) — 처음 받은 날이 bnews 시작 날
 */
async function loadCards() {
  if (!ui.pub) {
    try {
      const res = await fetch(CONTENT_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      ui.pub = validCards(await res.json());
      ui.loadErr = '';
    } catch (e) {
      ui.loadErr = String((e && e.message) || e);
      ui.pub = null;
    }
  }
  await Promise.race([loadNews().catch(() => null), new Promise((res) => setTimeout(res, NEWS_WAIT_MS))]);
  ui.all = ui.pub ? [...ui.pub, ...newsNow().cards] : null;
  if (ui.all) ensureDripStart();
  ui.cards = ui.all ? visibleCards(ui.all, dripState(), todayKey(), readIds()) : null;
  return ui.cards;
}

/** 📚 국어 화면에 들어올 때 (app.showView) — 읽던 글이 있으면 그대로(🎒·📊에서 돌아옴), 아니면 도감 */
export async function enterKorean() {
  topUpKorChars(); // 🎯 국어 포켓몬 그림을 조금씩 먼저
  warmKorCheer(); // 📣 응원 포켓몬 그림 (v327)
  // 🚀 오늘 끝낸 글·판 수를 읽고, 끝나지 않은 국어 로켓단이 있으면 이어 간다 — 읽던 글·판이 있으면 그것을 마친 뒤 (v327)
  loadKorRocketToday().catch(() => {});
  resumeKorRocketIfAny({ kind: 'korean', visible: koreanVisible, busy: () => !!ui.read || anySession() || !!ui.catching || !!ui.wview, makeQ: korMakeQ });
  // 🎯 소식 없이 닫힌 창부터 정리한 뒤 장부 정리 — 지난번에 뺐는데 판정 전에 꺼진 기회·돌려주다 실패한 기회 (Codex 49차 #1·#2 · 50차 #1 차례대로)
  Promise.resolve(settleLostCatch()).catch(() => {}).then(() => settleKorThrows());
  // 📦 새 글 묶음 시작 날은 loadCards가 적는다(ensureDripStart — 못 적으면 목록을 부를 때마다 다시, Codex 126차 #3)
  // 📥 ✍️ 서술형 아빠 답장 — 비공개 저장소에서 받아 그 글에 한 번만 붙인다(보상도 한 트랜잭션) · 못 받으면 조용히
  loadCards().then((cards) => (cards ? syncWrites(cards) : null)).then((r) => {
    const line = appliedLine(r, 'K'); // 🖊️ 논술 글 답장(v304)은 논술 첫 화면에서
    if (!line) return;
    ui.writeNote = line;
    if (!ui.read && !anySession() && !ui.wview && ui.tab === 'cards') renderList().catch(() => {});
  }).catch(() => {});
  refreshNews(); // 📰 신문 기사 — 받아 둔 사본을 읽고 비공개 저장소에서 새로 받는다 (v428)
  if (ui.read) { if (!$('korean-main').querySelector('.kor-read')) renderRead(); return; }
  if (anySession()) { resumeSession(); return; } // 🔤 낱말·🧩 퍼즐을 풀다 🎒·📊를 다녀왔다 — 그대로 이어서
  if (ui.wview) { renderReplyView(ui.wview, writeCtx); return; } // 📬 답장을 보다 🎒·📊를 다녀왔다
  await renderList();
}

/**
 * 📰 신문 기사 받기 (v428) — 이 기기 사본(loadNews · 한 번)을 읽은 뒤 비공개 저장소에서 새로 받는다(syncNews · 10분에 한 번 · 열쇠가 없으면 그대로)
 *   사본이 늦게 읽혔거나(loadCards는 NEWS_WAIT_MS만 기다린다) 새로 받아 기사 목록이 바뀌었으면 목록을 다시 그린다 — 읽는 중·판 중·답장 화면이면 그대로
 */
function refreshNews() {
  const ids = () => newsNow().cards.map((c) => c.id).join();
  const redraw = () => { if (koreanVisible() && !ui.read && !anySession() && !ui.wview) renderList().catch(() => {}); };
  const shown = () => (ui.all ? ui.all.filter(isNews).map((c) => c.id).join() : '');
  loadNews().then(() => { if (ui.all && ids() !== shown()) redraw(); return syncNews(); })
    .then((r) => { if (r && r.changed) redraw(); }).catch(() => {});
}

/** ✍️ 서술형 쪽(korwriteview)에 건네는 것 — 서로 import하지 않게 */
const writeCtx = {
  main: () => $('korean-main'),
  cards: () => ui.cards || [],
  open: (id) => { ui.wview = id; },
  back: () => { ui.wview = ''; renderList(); window.scrollTo(0, 0); },
};

/** 탭 쪽(kortabs)에 건네는 것 — 서로 import하지 않게 */
const tabCtx = {
  main: () => $('korean-main'),
  cards: () => ui.cards || [],
  catchBtnEl: () => catchBtnEl(),
  tickKorDay: () => tickKorDay(),
  eggLine: (e) => eggLine(e),
  openCard: (id) => openCard(id),
  toWords: () => { ui.tab = 'words'; renderList(); window.scrollTo(0, 0); },
  toPuzzle: () => { ui.tab = 'puzzle'; renderList(); window.scrollTo(0, 0); },
  toCards: () => { ui.tab = 'cards'; renderList(); window.scrollTo(0, 0); },
  rerender: () => { renderList(); },
  addCell: (box) => addCell(box, 'korean'), // 🟢 지가르데 셀 (v352)
  // 📰 신문 탭 (v428 newsview) — 열린 기사 · 받은 기사(잠긴 것까지) · 묶음 날짜(📚 도감과 같은 셈) · 칸의 ★·상태
  newsCards: () => splitNews(ui.cards).news,
  newsAll: () => splitNews(ui.all).news,
  drip: () => ({ state: dripState(), today: todayKey(), read: readIds() }),
  starState: (id) => { const done = korDoneMap(); return { stars: starsOf(done, id), ...statusOf(done, id, Date.now()) }; },
};
/** 🔤 낱말 판 · 🧩 퍼즐 판을 푸는 중인가 — 다시 그릴 때 목록이 판을 덮지 않게 (v242: 퍼즐 판도 같은 다섯 자리에서 본다) */
function anySession() {
  return tabs.inSession() || puzzles.inSession();
}
/** 푸는 중이던 판을 그대로 다시 그린다 */
function resumeSession() {
  if (puzzles.inSession()) puzzles.renderSession(tabCtx);
  else tabs.renderSession(tabCtx);
}

/** 탭 목록 (순수) — 📚 도감 · 🔤 낱말 · 📘 단원 · 🧩 퍼즐 + 📰 신문(v428 — 열린 신문 기사가 있을 때만 · 열쇠가 없는 기기엔 없다) */
export function tabsOf(cards) {
  const list = [['cards', '📚 도감'], ['words', '🔤 낱말'], ['units', '📘 단원'], ['puzzle', '🧩 퍼즐']];
  if (splitNews(cards).news.length) list.push(['news', NEWS_TAB]);
  return list;
}

/** 📚 도감 · 🔤 낱말 · 📘 단원 · 🧩 퍼즐 · 📰 신문 탭 막대 */
function tabBarEl() {
  const bar = el('div', 'kor-tabs');
  bar.setAttribute('role', 'tablist');
  const list = tabsOf(ui.cards);
  if (list.length > 4) bar.classList.add('has-news'); // 다섯 탭 — 좁은 화면에선 두 줄로 (css)
  for (const [id, label] of list) {
    const b = el('button', `kor-tab${ui.tab === id ? ' is-on' : ''}`, label);
    b.type = 'button';
    b.dataset.tab = id;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(ui.tab === id));
    b.addEventListener('click', () => { if (ui.tab === id) return; ui.tab = id; renderList(); });
    bar.appendChild(b);
  }
  return bar;
}

/** 도감 묶음 (순수) — '' 보통 · 'listen' 🎧 듣기 카드 · 'pre' ⭐ 미리보기 */
export function groupOf(c) {
  return c && c.pre ? 'pre' : isListen(c) ? 'listen' : '';
}

/** 도감 (카드 목록) */
export async function renderList() {
  const main = $('korean-main');
  if (!main) return;
  let cards = await loadCards();
  if (ui.read || anySession() || ui.wview) return; // 읽는 사이 글을 골랐다 · 🔤 낱말·🧩 퍼즐 판을 시작했다 · 📬 답장 화면
  main.textContent = '';
  if (!cards || !cards.length) {
    const box = el('div', 'kor-empty');
    box.appendChild(el('p', '', '글을 불러오지 못했어요 — 인터넷을 확인하고 다시 열어 주세요'));
    if (ui.loadErr) box.appendChild(el('p', 'kor-small', ui.loadErr));
    const again = el('button', 'btn btn-primary', '다시 불러오기');
    again.type = 'button';
    again.addEventListener('click', () => { ui.pub = null; ui.all = null; ui.cards = null; renderList(); });
    box.appendChild(again);
    main.appendChild(box);
    return;
  }
  if (ui.tab === 'news' && !splitNews(cards).news.length) ui.tab = 'cards'; // 📰 기사가 없어졌다 — 📚 도감으로 (v428)
  main.appendChild(tabBarEl());
  if (ui.tab === 'words' || ui.tab === 'units' || ui.tab === 'puzzle') {
    const body = el('div', 'kor-tabbody');
    main.appendChild(body);
    if (ui.tab === 'puzzle') await puzzles.renderPuzzleTab(body, tabCtx);
    else await (ui.tab === 'words' ? tabs.renderWordsTab(body, tabCtx) : tabs.renderUnitsTab(body, tabCtx));
    return;
  }
  if (ui.tab === 'news') {
    const body = el('div', 'kor-tabbody');
    main.appendChild(body);
    renderNewsTab(body, tabCtx); // 📰 신문 기사만 (v428 newsview)
    return;
  }
  cards = splitNews(cards).pub; // 📚 도감은 공개 원고 글만 — 📰 신문 기사는 📰 탭에 · 🌱·📦 줄도 공개 글로만 센다 (v428)
  const done = korDoneMap();
  const now = Date.now();
  const total = cards.length;
  const got = cards.filter((c) => starsOf(done, c.id) > 0).length;
  const stars = cards.reduce((n, c) => n + starsOf(done, c.id), 0);
  const head = el('section', 'kor-head');
  head.appendChild(el('h2', 'kor-h', '📚 작품 도감'));
  head.appendChild(el('p', 'kor-intro', '글을 읽고 문제를 풀면 카드가 모여요. 다른 날 다시 읽으면 ★★, 처음 읽은 날부터 일주일이 지나 다시 읽으면 ★★★!'));
  head.appendChild(el('p', 'kor-count', `모은 카드 ${got} · ★ ${stars}`)); // 전체 수는 안 쓴다 — 남은 양은 쫓기는 기분을 준다 (v394)
  const fresh = freshEl(cards); // 🌱 오늘 새로 열린 글 바로가기 (Codex 126차 #6)
  if (fresh) head.appendChild(fresh);
  // 📦 아직 열리지 않은 새 글이 있으면 한 줄 — 몇 편 남았는지 셈 없이 (v320) · 「내일」은 내일 정말 열릴 때만 (Codex 127차 #4)
  if (ui.pub && hasLocked(ui.pub, dripState(), todayKey(), readIds())) {
    const soon = opensTomorrow(ui.pub, dripState(), todayKey(), readIds());
    head.appendChild(el('p', 'kor-drip', soon ? '📦 내일 새 글이 와요' : '📦 새 글이 차례로 열려요'));
  }
  const cb = catchBtnEl(); // 🎯 남은 국어 잡기 기회 — 다 읽은 카드에서 안 던지고 나왔어도 여기서
  if (cb) head.appendChild(cb);
  if (ui.writeNote) { head.appendChild(el('p', 'kor-wnote', ui.writeNote)); ui.writeNote = ''; } // 📬 답장이 붙었다 — 한 번
  const wb = replyBannerEl({ ...writeCtx, cards: () => cards }); // 📬 안 읽은 아빠 답장
  if (wb) head.appendChild(wb);
  main.appendChild(head);
  const writes = korWritesMap();
  const grid = el('div', 'kor-grid');
  // 묶음마다 제목 한 줄 아래 따로 — 🎧 듣기 카드(v245) 다음 ⭐ 미리보기 카드(v244, 맨 뒤) · 원고 차례와 상관없이
  const shown = [...cards.filter((c) => !groupOf(c)), ...cards.filter((c) => groupOf(c) === 'listen'), ...cards.filter((c) => groupOf(c) === 'pre')];
  shown.forEach((c, i) => {
    const g = groupOf(c);
    if (g && !(i && groupOf(shown[i - 1]) === g)) grid.appendChild(el('p', 'kor-grid-h', g === 'pre' ? `${PRE[c.pre]} — 앞으로 국어 시간에 만날 작품을 미리 읽어요` : '🎧 듣고 답하기 — 글 대신 귀로 듣고 물음에 답해요'));
    const s = starsOf(done, c.id);
    const st = statusOf(done, c.id, now, g === 'listen');
    const b = el('button', `kor-slot is-${c.kind}${c.pre ? ' is-pre' : ''}${g === 'listen' ? ' is-listen' : ''}${s ? ' is-got' : ''}${st.ready ? ' is-ready' : ''}`);
    b.type = 'button';
    b.dataset.card = c.id;
    b.appendChild(el('span', 'kor-slot-no', `No.${i + 1}`));
    b.appendChild(el('span', 'kor-slot-ico', c.icon));
    b.appendChild(el('span', 'kor-slot-title', c.title));
    b.appendChild(el('span', 'kor-slot-kind', c.kind === 'classic' ? `${KINDS.classic} · ${c.author}` : `${g === 'listen' ? LISTEN_KIND : KINDS.practice} · ${c.genre}`));
    if (c.pre) b.appendChild(el('span', 'kor-slot-pre', PRE[c.pre]));
    b.appendChild(el('span', 'kor-slot-stars', '★'.repeat(s) + '☆'.repeat(3 - s)));
    b.appendChild(el('span', 'kor-slot-status', st.text));
    const wl = slotWriteText(cardWriteState(writes, c.id), !!c.write); // ✍️ 서술형 — 답장 기다림 · 📬 왔어요 · ✅
    if (wl) b.appendChild(el('span', 'kor-slot-write', wl));
    b.setAttribute('aria-label', `${c.title}${c.pre ? ` (${PRE[c.pre]})` : g === 'listen' ? ` (${LISTEN_KIND})` : ''} — 별 ${s}개 · ${st.text}${wl ? ` · ${wl}` : ''}`);
    b.addEventListener('click', () => guardStart('korean', () => openCard(c.id)));
    grid.appendChild(b);
  });
  main.appendChild(grid);
}

/**
 * 🌱 오늘 새로 열린 글 가운데 안 읽은 것 — 「🌱 새 글 · 제목」 단추 (Codex 126차 #6) · 새 글은 도감 뒤쪽이라 찾기 어렵다
 *   셈 없이 · 읽으면(별을 받으면) 사라진다 · 어제까지 열린 글은 도감에만(밀린 목록이 되지 않게) · 없으면 null
 */
function freshEl(cards) {
  const list = freshIds(dripState(), todayKey(), readIds()).map((id) => cards.find((c) => c.id === id)).filter(Boolean);
  if (!list.length) return null;
  const box = el('div', 'kor-fresh');
  for (const c of list) {
    const b = el('button', 'btn', `🌱 새 글 · ${c.title}`);
    b.type = 'button';
    b.dataset.card = c.id;
    b.addEventListener('click', () => guardStart('korean', () => openCard(c.id)));
    box.appendChild(b);
  }
  return box;
}

function openCard(id) {
  const card = (ui.cards || []).find((c) => c.id === id);
  if (!card) return;
  if (isNews(card)) ui.tab = 'news'; // 📰 다 읽고 돌아가는 곳 — 「← 신문」·「📰 신문으로」 (v428)
  sfxUnlock();
  // 🔍 이번에 별을 받을 수 있는 읽기 — 근거가 있는 첫 물음은 근거부터 (v273 ★ 전 → v274 ★·★★·★★★ 받는 날). 프로필을 다시 읽는 사이
  //   (앱을 앞으로 가져온 순간)는 받은 별이 비어 보여 잘못 걸 수 있다 → 그때는 걸지 않는다(한 번 빠지는 것은 해가 없다)
  //   🎯 같은 받을 별로 다시 읽기 안내 한 줄(v300 — 다시 읽는 사이엔 0: 안내만 빠지고, 🎯 판정은 끝낼 때 규칙이 한다)
  const starNow = profileLoading() ? 0 : nextStar(korDoneMap(), card.id, Date.now()).star;
  const gateAt = gateAtOf(card, starNow);
  ui.read = {
    card,
    qi: 0,
    starNow,
    // evFirst = 맞히기 전에 🔍 근거를 먼저 찾았다 · hint2 = 💡 둘째 힌트를 보았다 (v258 📤 읽은 기록)
    // pairSide = 두 줄로 좁힐 때 옆 줄을 위(0)·아래(1) 어느 쪽부터 · pair = 좁힌 두 줄(한 번 정하면 그대로) (v300)
    // gate = 근거부터 물음 · from = 그 물음이 처음 보인 때의 읽은 초 · evAt = 근거 줄을 찾은 때의 읽은 초 (v273 📤 찾기까지)
    // wrongAtEv = 맞히기 전에 근거를 찾을 때까지 틀린 보기 수 (그 뒤에 새로 틀리면 "찾았어요!" 대신 힌트, Codex 82차 #1)
    // sayOn = 찾은 근거를 🔊 읽는 중(보기 잠금) · said = 그 첫 읽기가 끝까지 들렸나(1) · 아니었나(0) · 안 읽었나(-1) (v363 📤 u)
    // open = 「생각했어요」를 눌렀다 · openTo 그 단추가 켜지는 때(openMs 걸리는 시간) · seenAt = 보기를 고를 수 있게 된 때 ·
    // look = 틀린 뒤 밝힌 대목(조각 번호) · lookTo 그 대목을 읽을 만큼 지나는 때(lookMs 걸리는 시간) (v494 — 때는 모두 waitClock)
    qs: card.qs.map((q, i) => ({ order: shuffled(q.opts.length), wrong: [], answered: false, evDone: false, evWrong: [], evFirst: false, hint2: false, open: false, openTo: -1, openMs: 0, seenAt: -1, look: [], lookTo: 0, lookMs: 0, pairSide: Math.random() < 0.5 ? 0 : 1, pair: null, sayOn: false, said: -1, gate: i === gateAt, from: -1, evAt: -1, wrongAtEv: -1, evFrom: -1, waitTo: 0 })),
    misses: {},
    evMiss: 0, // 근거를 잘못 누른 수 — 잘못 읽기로는 안 세고 🟩 "한 번에 다 맞힘"에만
    result: null,
    saving: false,
    focus: '', // 다시 그린 뒤 초점을 옮길 곳 (moveFocus)
    ls: isListen(card) ? newListenState() : null, // 🎧 듣기 카드 — 들었나 · 글로 읽나 · 읽는 중 (v245)
    t0: Date.now(), // ⏱️ 연 시각 — 📤 읽은 기록의 열쇠 (v258)
    sec: 0, // 읽은 초 (쉼 빼고 — tickRead)
    firstSec: -1, // 첫 답을 고를 때의 읽은 초
    askAt: -1, // 📖 [물음 보기]를 누를 때의 읽은 초 — 그 전에는 물음을 숨긴다(readFirst, v260)
    // 📖 천천히 넘겨 읽기 (v494) — steps 조각(줄 번호) · at 지금 나온 마지막 조각 · slow 기다림이 있나(아직 별이 없는 글만) ·
    //   goAt 그 조각이 나온 때 · goTo 단추가 켜지는 때 · laps 기다림을 지나 넘긴 조각 · rush 그 가운데 켜지자마자 누른 것(📤 l·r)
    steps: readSteps(card),
    at: 0,
    slow: starNow === 1,
    goAt: -1,
    goTo: 0,
    goMs: 0,
    laps: 0,
    rush: 0,
  };
  lastAct = Date.now();
  stopListening(); // 앞 카드에서 읽던 소리
  renderRead();
  window.scrollTo(0, 0);
}

function backToList() {
  closeRead();
  renderList();
  window.scrollTo(0, 0);
}
/** 읽던 글을 닫는다 — 📚 도감으로 · 🧩 퍼즐 하나(v331)가 같이 쓴다 */
function closeRead() {
  if (ui.read) haltListen(ui.read.ls);
  if (korRocketPending('korean')) korRocketClear(); // 🚀 읽던 글을 두고 나간다 — 걸어 둔 로켓단은 그 글과 함께 (v327)
  ui.read = null;
}

/** 🎧 국어 화면을 떠난다(app.showView — 🎒·📊·홈) · 앱을 내렸다 — 읽던 소리를 멈추고 상자를 "멈춤"으로 (돌아오면 ▶ 다시 듣기) */
export function leaveKorean() {
  const r = ui.read;
  if (r && r.ls) { if (haltListen(r.ls)) refreshListenBox(); }
  else stopListening();
}

/** 🎧 읽는 동안 줄이 바뀌었다 — 상자는 그대로 두고 칩·점·글자만 (⏹에 있던 초점이 다시 읽히지 않게, Codex 57차 #6) */
function tickListenBox() {
  const r = ui.read;
  const main = $('korean-main');
  const box = main && main.querySelector('.kor-listen');
  if (!r || !r.ls || !box) return;
  if (!syncListenBox(box, r.card, r.ls)) refreshListenBox();
}

/** 🎧 끝·멈춤·실패를 알림 칸(.kor-live — 다시 그려도 남는 한 곳)에 한 번 · 줄마다는 알리지 않는다 */
function sayLive(text) {
  const live = document.querySelector('#korean-main .kor-live');
  if (live && text) live.textContent = text;
}

/** 🎧 상자만 다시 그린다 — 물음 칸은 그대로 · 상자 안에 있던 초점은 같은 일을 하는 단추로(없으면 첫 단추) */
function refreshListenBox() {
  const r = ui.read;
  const main = $('korean-main');
  const old = main && main.querySelector('.kor-listen');
  if (!r || !r.ls || !old) return;
  const had = old.contains(document.activeElement) ? (document.activeElement.dataset.act || 'any') : '';
  const box = listenBoxEl(r.card, r.ls, listenAct);
  old.replaceWith(box);
  if (had) {
    const t = box.querySelector(`[data-act="${had}"]`) || box.querySelector('button');
    if (t) { try { t.focus({ preventScroll: true }); } catch { /* 초점은 없어도 */ } }
  }
}

/** 🎧 상자 단추가 하는 일 */
const listenAct = {
  play: (slow) => {
    const r = ui.read;
    if (!r || !r.ls || r.ls.text) return;
    sfxUnlock();
    playListen(r.card, r.ls, slow, {
      alive: () => ui.read === r && koreanVisible(),
      onChange: () => { if (ui.read === r) refreshListenBox(); },
      onLine: () => { if (ui.read === r) tickListenBox(); },
      onHeard: () => { if (ui.read === r) { r.focus = 'head'; renderQ(); bringQ(); } }, // 처음 끝까지 들었다 — 물음이 나온다(화면 밖이면 데려온다)
      onEnd: (say) => { if (ui.read === r) sayLive(say); },
    }).catch(() => {});
  },
  stop: () => {
    const r = ui.read;
    if (!r || !r.ls) return;
    const was = haltListen(r.ls);
    refreshListenBox();
    if (was) sayLive('멈췄어요');
  },
  // ✅ 끝까지 들렸어요 — 끝 알림이 빠진 줄이 있어 끝났는지 몰랐다 (Codex 57차 #1)
  heard: () => {
    const r = ui.read;
    if (!r || !r.ls || !confirmHeard(r.ls)) return;
    refreshListenBox();
    r.focus = 'head';
    renderQ();
    bringQ();
    sayLive(`물음 ${r.card.qs.length}개가 나왔어요`);
  },
  // 📄 글로 읽고 풀기 — 글이 보이고 물음이 나온다(이 판은 🟩 없음) · 되돌리지 않는다
  toText: () => {
    const r = ui.read;
    if (!r || !r.ls) return;
    haltListen(r.ls);
    r.ls.text = true;
    r.focus = 'head';
    renderRead();
  },
};

/** 번호 붙은 문장 — 연습 글과 이야기 명작(「알에서 태어나다」)이 같이 쓴다 · layout rows면 문장마다 줄을 바꾼다(v261 극본·두 글·기사 · v266 토의·독서 모임 · 🎧 대화·토의를 글로 읽을 때) */
function proseEl(card) {
  const prose = el('p', rowsLayout(card) ? 'kor-prose is-rows' : 'kor-prose');
  card.lines.forEach((t, i) => {
    const sp = el('span', 'kor-sent');
    sp.dataset.n = String(i + 1);
    sp.appendChild(el('span', 'kor-num', circled(i + 1)));
    sp.appendChild(document.createTextNode(`${t} `));
    prose.appendChild(sp);
  });
  return prose;
}

/** 글 상자 — 이야기·설명은 번호 붙은 문장, 명작은 금빛 카드(시는 연·줄, 이야기는 문장) */
function passageEl(card) {
  if (card.kind === 'classic') {
    const box = el('div', 'kor-classic');
    const top = el('div', 'kor-classic-top');
    top.appendChild(el('span', 'kor-classic-badge', KINDS.classic));
    if (card.pre) top.appendChild(el('span', 'kor-pre-badge', PRE[card.pre])); // ⭐ 미리보기 (v244)
    top.appendChild(el('span', 'kor-classic-by', `${card.author} · ${card.genre}`));
    box.appendChild(top);
    box.appendChild(el('h3', 'kor-classic-title', `「${card.title}」`));
    if (!Array.isArray(card.stanzas)) box.appendChild(proseEl(card)); // 이야기 명작 — 시가 아니라 문장
    const poem = Array.isArray(card.stanzas) ? el('div', 'kor-poem') : null;
    let n = 0;
    for (const st of poem ? card.stanzas : []) {
      const s = el('div', 'kor-stanza');
      for (const t of st) {
        n++;
        const row = el('div', 'kor-line');
        row.dataset.n = String(n);
        row.appendChild(el('span', 'kor-num', circled(n)));
        row.appendChild(el('span', '', t));
        s.appendChild(row);
      }
      poem.appendChild(s);
    }
    if (poem) box.appendChild(poem);
    if (card.words) box.appendChild(wordsEl(card));
    const facts = el('div', 'kor-facts');
    for (const [k, v] of card.facts) {
      const p = el('p');
      p.appendChild(el('b', '', `${k} `));
      p.appendChild(document.createTextNode(v));
      facts.appendChild(p);
    }
    box.appendChild(facts);
    return box;
  }
  const news = isNews(card); // 📰 신문 기사 (v428) — 「글 신코치」 대신 신문 이름·날짜 · 기사 아래 📷·🗂️ 회색 칸
  const box = el('div', news ? 'kor-passage is-news' : 'kor-passage');
  const top = el('div', 'kor-passage-top');
  top.appendChild(el('span', 'kor-passage-badge', news ? NEWS_KIND : KINDS.practice));
  top.appendChild(el('span', 'kor-passage-by', news ? newsByline(card) || card.genre : `${card.genre} · 글 신코치`));
  box.appendChild(top);
  box.appendChild(el('h3', 'kor-passage-title', `「${card.title}」`));
  box.appendChild(proseEl(card));
  const deco = news && card.deco ? decoEl(card.deco) : null; // 줄 번호 없음 · data-n 없음 — 🔍 근거 줄에 안 들어간다
  if (deco) box.appendChild(deco);
  if (card.words) box.appendChild(wordsEl(card));
  if (card.source) box.appendChild(el('p', 'kor-source', `📰 ${card.source}`)); // 바탕 글 (v265 — 신문 기사를 다시 쓴 글)
  return box;
}

/** 📖 낱말 풀이 — 글 아래 작게 (어려운 낱말 몇 개, Codex 48차 제안 · 🔤 낱말 줄기의 첫걸음) */
function wordsEl(card) {
  const box = el('div', 'kor-words');
  box.appendChild(el('span', 'kor-words-h', '📖 낱말'));
  for (const [w, mean] of card.words) {
    const p = el('p', 'kor-word');
    p.appendChild(el('b', '', w));
    p.appendChild(document.createTextNode(` — ${mean}`));
    box.appendChild(p);
  }
  return box;
}

/** 읽기 화면 — 위(가로 화면은 왼쪽)에 글, 아래(오른쪽)에 지금 물음 하나 */
function renderRead() {
  const main = $('korean-main');
  const r = ui.read;
  if (!main || !r) return;
  main.textContent = '';
  const wrap = el('section', 'kor-read');
  const top = el('div', 'kor-read-top');
  const back = el('button', 'btn kor-back', isNews(r.card) ? '← 신문' : '← 도감'); // 📰 신문 기사는 📰 탭에서 연다 (v428)
  back.type = 'button';
  back.addEventListener('click', backToList);
  top.appendChild(back);
  top.appendChild(el('span', 'kor-read-skill', r.card.skill));
  wrap.appendChild(top);
  const body = el('div', 'kor-read-body');
  if (r.ls && !r.ls.text) body.appendChild(listenBoxEl(r.card, r.ls, listenAct)); // 🎧 글 대신 듣기 상자
  else {
    const p = passageEl(r.card);
    if (r.ls) p.insertBefore(el('p', 'kor-listen-textnote', '📄 글로 읽고 풀어요 — 🟩 국어스톤은 듣고 풀어서 한 번에 다 맞혔을 때 받아요'), p.firstChild);
    if (readFirst(r)) { // 📖 두세 문장씩 — 글 아래 [다음], 마지막 조각에서는 상자 맨 끝에 [물음 보기] (v260 · v494)
      if (r.goAt < 0) startStep(r);
      p.appendChild(askGoEl(r.card));
      paintSteps(p, r);
    }
    body.appendChild(p);
  }
  const col = el('div', 'kor-qcol');
  body.appendChild(col);
  wrap.appendChild(body);
  // 읽어 주기 알림은 다시 그려도 남는 한 곳에서 (매번 새로 만든 role=status는 잘 안 읽힌다, Codex 48차 #9)
  const live = el('p', 'kor-live');
  live.setAttribute('role', 'status');
  live.setAttribute('aria-live', 'polite');
  wrap.appendChild(live);
  main.appendChild(wrap);
  // 위쪽 띠(sticky)만큼 글 상자·물음 칸을 띄운다 — 가로 화면에서 글 윗줄이 띠 밑으로 들어갔다 (Codex 48차 #3)
  const bar = document.querySelector('#view-korean .topbar');
  main.style.setProperty('--kor-top', `${Math.ceil(bar ? bar.getBoundingClientRect().height : 64) + 8}px`);
  renderQ();
}

/** 📖 글 먼저 (v260, 아버님 "이대로 진행") — 읽기 글은 [물음 보기]를 누르기 전에는 물음·보기를 숨긴다(보기부터 읽고 고르지 않게) ·
 *   🎧 듣기 글은 따로("다 들은 뒤") — 듣기 전에 「글로 읽고 풀기」를 누르면 읽기 글과 같다(v494 · 다 듣고 물음이 이미 나왔으면 그대로) · 누른 때는 📤 읽은 기록에 */
export function readFirst(r) {
  return !!r && (!r.ls || (r.ls.text && !r.ls.heard)) && !(r.askAt >= 0);
}

// ── 📖 천천히 넘겨 읽기 (v494, 2027-01-01 아버님 「지문을 천천히 보여 주면서 넘겨 읽게 하고 문제는 나중에」 → 「추천대로 진행해」) ──
// 글은 두세 문장씩(korstep.readSteps) — [다음]을 누르면 이어지는 문장이 아래에 붙고 앞 글은 그대로 · 끝나면 물음만 → 「생각했어요」 → 보기
// ★ v260에서는 「일부러 기다리게 하지 않는다」였다. 위 말씀으로 바꿔, 아직 별이 없는 글(r.slow)에서만 읽을 만큼 지나야 단추가 켜진다
//   — 남은 초는 숫자로 보이지 않고 단추 색이 차오른다 · 다시 읽는 글은 넘기기만

/** 지금 조각이 나온 때와 단추가 켜지는 때 — 마지막 조각은 함께 나오는 📰 사진 설명·상자도 읽을 만큼 */
function startStep(r) {
  const last = r.at >= r.steps.length - 1;
  r.goAt = waitClock();
  r.goMs = r.slow ? stepMs(r.card, r.steps[r.at], last && r.card.deco ? JSON.stringify(r.card.deco) : '') : 0;
  r.goTo = r.goAt + r.goMs;
}

/** 지금 조각까지만 보인다 — 줄은 지우지 않고 가린다(🔍 근거 칠·🔊 테두리가 모든 줄을 찾는다) · 사진 설명·작품 정보·바탕 글은 마지막 조각과 함께 · 📖 낱말은 늘 */
function paintSteps(box, r) {
  const last = !readFirst(r) || r.at >= r.steps.length - 1;
  const end = last ? Infinity : r.steps[r.at][r.steps[r.at].length - 1];
  for (const t of box.querySelectorAll('.kor-sent, .kor-line')) t.classList.toggle('is-later', Number(t.dataset.n) > end);
  for (const t of box.querySelectorAll('.kor-stanza')) t.classList.toggle('is-later', !t.querySelector('.kor-line:not(.is-later)'));
  for (const t of box.querySelectorAll('.kor-deco, .kor-facts, .kor-source')) t.classList.toggle('is-later', !last);
  const go = box.querySelector('.kor-askgo');
  const text = box.querySelector('.kor-prose, .kor-poem');
  if (go && text && !last && go.previousElementSibling !== text) text.after(go); // 글 바로 아래 · 마지막 조각에서는 상자 맨 끝(사진 설명·낱말을 지나)
  if (go && last && box.lastElementChild !== go) box.appendChild(go);
}

/** 글 상자의 [다음] · [물음 보기] */
function askGoEl(card) {
  const box = el('div', 'kor-askgo');
  // 🎯 다시 읽기 안내(v300) — 세로 화면에선 기다림 상자가 글 아래라 누르기 전에 안 보였다(헤드리스 390) → 단추 바로 위에도(마지막 조각에서만, css)
  const rule = catchRuleLine(ui.read ? ui.read.starNow : 0);
  if (rule) box.appendChild(el('p', 'kor-askgo-note kor-catch-rule', rule));
  box.appendChild(waitBtn('btn btn-primary btn-big-wide kor-askgo-btn', goNext));
  syncGo(box, card);
  return box;
}

/** 단추 글과 차오름을 지금 조각에 맞춘다 (단추는 그대로 — 초점이 안 사라지게) */
function syncGo(box, card) {
  const r = ui.read;
  const last = r.at >= r.steps.length - 1;
  box.classList.toggle('is-last', last);
  const b = box.querySelector('.kor-askgo-btn');
  b.querySelector('.kor-wait-label').textContent = last ? `📝 다 읽었어요 · 물음 보기 (${card.qs.length}개)` : '다음 ▼';
  armBtn(b, r.goTo, r.goMs);
}

/** ⏳ 읽을 만큼 지나야 켜지는 단추 — 못 누르게 막는 것은 누를 때의 시계(goNext·openOpts) · 여기는 모양만 */
function waitBtn(cls, onGo) {
  const b = el('button', `${cls} kor-wait-btn`);
  b.type = 'button';
  const fill = el('i', 'kor-wait-fill');
  fill.setAttribute('aria-hidden', 'true');
  b.appendChild(fill);
  b.appendChild(el('span', 'kor-wait-label'));
  b.addEventListener('click', onGo);
  return b;
}
/** 차오름을 to(waitClock)에 끝나게 — 다시 그려도 이어서 · 남은 때가 없으면 바로 켠다 */
function armBtn(b, to, ms) {
  const left = Math.ceil(to - waitClock());
  const fill = b.querySelector('.kor-wait-fill');
  b.dataset.to = String(to);
  fill.classList.remove('is-run');
  if (left <= 0) { b.removeAttribute('aria-disabled'); return; }
  b.setAttribute('aria-disabled', 'true');
  fill.style.animationDuration = `${ms}ms`;
  fill.style.animationDelay = `${left - ms}ms`;
  void fill.offsetWidth; // 같은 단추로 다음 조각 — 애니메이션을 처음부터
  fill.classList.add('is-run');
  setTimeout(() => { if (b.isConnected && b.dataset.to === String(to)) armBtn(b, to, ms); }, left + 30);
}

/** [다음]·[물음 보기]를 눌렀다 — 아직이면 아무 일 없음 · 두 번 톡톡은 한 번으로 */
function goNext() {
  const r = ui.read;
  if (!readFirst(r)) return;
  const now = waitClock();
  if (now < r.goTo || now < r.goAt + STEP.tap) return;
  if (r.slow) { r.laps += 1; if (now - r.goTo < STEP.quick) r.rush += 1; }
  if (r.at >= r.steps.length - 1) { showAsks(); return; }
  r.at += 1;
  startStep(r);
  const box = document.querySelector('#korean-main .kor-askgo');
  const pass = box && box.closest('.kor-passage, .kor-classic');
  if (!pass) return;
  const had = box.contains(document.activeElement);
  paintSteps(pass, r);
  syncGo(box, r.card);
  if (had) { try { box.querySelector('button').focus({ preventScroll: true }); } catch { /* 초점은 없어도 */ } }
  for (const t of pass.querySelectorAll('.is-new')) t.classList.remove('is-new');
  for (const n of r.steps[r.at]) { const t = lineElOf(n); if (t) t.classList.add('is-new'); } // 이어진 문장이 어디부터인지 잠깐 밝게
  // 단추까지 보이게 — 그러느라 새 문장의 첫 줄이 위로 가려졌으면(사진 설명이 긴 기사) 첫 줄이 먼저
  box.scrollIntoView({ block: 'nearest' });
  const first = lineElOf(r.steps[r.at][0]);
  const bar = document.querySelector('#view-korean .topbar');
  if (first && first.getBoundingClientRect().top < Math.max(bar ? bar.getBoundingClientRect().bottom : 0, pass.getBoundingClientRect().top)) first.scrollIntoView({ block: 'nearest' });
  sayLive('이어지는 글이 나왔어요');
}

/** 글 상자의 그 줄 (🔍 근거 줄 단추도 data-n이라 글 줄만) */
function lineElOf(n) {
  return document.querySelector(`#korean-main .kor-sent[data-n="${n}"], #korean-main .kor-line[data-n="${n}"]`);
}

/** [물음 보기]를 눌렀다 — 누른 때를 적고 단추를 거둔 뒤 첫 물음으로 (글 상자는 다시 그리지 않는다 — 읽던 자리 그대로) */
function showAsks() {
  const r = ui.read;
  if (!readFirst(r)) return;
  r.askAt = r.sec;
  const go = document.querySelector('#korean-main .kor-askgo');
  if (go) go.remove();
  r.focus = 'head';
  renderQ();
  bringQ();
}

/** 💭 물음만 먼저 (v494) — 보기를 열기 전에 답을 떠올린다 · 단추는 물음을 읽을 만큼 지나면 켜진다(다시 읽는 글은 바로) */
function thinkEl(r, q, st) {
  if (st.openTo < 0) { st.openMs = r.slow ? thinkMs(q.q) : 0; st.openTo = waitClock() + st.openMs; }
  const box = el('div', 'kor-think');
  box.appendChild(el('p', 'kor-think-note', '💭 보기를 열기 전에 먼저 답을 떠올려 봐요.'));
  const b = waitBtn('btn btn-primary kor-think-btn', openOpts);
  b.querySelector('.kor-wait-label').textContent = '생각했어요 · 보기 열기';
  armBtn(b, st.openTo, st.openMs);
  box.appendChild(b);
  return box;
}
function openOpts() {
  const r = ui.read;
  if (!r || r.qi >= r.card.qs.length) return;
  const q = r.card.qs[r.qi];
  const st = r.qs[r.qi];
  if (!optsShut(r, q, st) || st.gate || waitClock() < st.openTo) return;
  st.open = true;
  r.focus = 'opt';
  renderQ();
  sayLive(`보기 ${q.opts.length}개가 나왔어요`);
}

/** 📖 틀렸다 — 답이 든 대목을 밝게 · 새 글이면 그 대목을 읽을 만큼 지난 뒤 다시 고른다(벌·셈 없음) · 🔍 근거 먼저로 바뀌었으면 그쪽이 막으니 쉬지 않는다 */
function lookBack(r, q, st) {
  if (r.ls && !r.ls.text) return; // 🎧 듣고 푸는 중 — 글이 없다
  st.look = st.evDone ? [] : stepsOf(r.steps, q.ev);
  if (!r.slow || evFirstNow(q, st)) return;
  st.lookMs = backMs(r.card, r.steps, q, st);
  st.lookTo = waitClock() + st.lookMs;
  setTimeout(() => {
    if (ui.read !== r || r.qs[r.qi] !== st || st.answered) return;
    const a = document.activeElement; // 그사이 다른 곳을 만지고 있으면 초점을 뺏지 않는다
    if (!a || a === document.body || a.closest('.kor-qcol')) r.focus = 'answer';
    renderQ();
  }, st.lookMs + 30);
}
const lookLeft = (st) => Math.max(0, st.lookTo - waitClock());

/** 틀린 뒤의 말 — 볼 곳 · 남은 때는 숫자 없이 줄어드는 막대 · 좁은 세로 화면은 글이 위로 지나가 있어 그 대목을 여기에도(css) */
function lookEl(r, q, st, unit) {
  const left = lookLeft(st);
  const box = el('div', 'kor-look');
  const where = st.look.length ? '밝은 대목을' : st.evDone ? `칠한 ${unit}을` : '글을';
  box.appendChild(el('p', 'kor-look-say', `📖 ${where} 다시 읽고 골라 봐요.`));
  if (left > 0) {
    const bar = el('span', 'kor-ev-wait is-look');
    bar.setAttribute('aria-hidden', 'true');
    const fill = el('i');
    fill.style.animationDuration = `${left}ms`;
    bar.appendChild(fill);
    box.appendChild(bar);
  }
  const lines = st.look.length ? st.look.flatMap((i) => r.steps[i]) : st.evDone ? q.ev : [];
  if (lines.length) {
    const copy = el('div', 'kor-look-copy');
    for (const n of lines) { const p = el('p', 'kor-look-line'); p.appendChild(el('span', 'kor-num', circled(n))); p.appendChild(document.createTextNode(lineText(r.card, n))); copy.appendChild(p); }
    box.appendChild(copy);
  }
  return box;
}

/** 밝힌 대목이 글 상자(가로 화면 — 상자 안에서 따로 움직인다) 밖이면 상자만 움직여 데려온다 · 「다시 읽고 골라 봐요」 칸(세로 화면은 그 대목도)이 화면 아래면 보일 만큼만 */
function bringLook(r, st) {
  const say = document.querySelector('#korean-main .kor-look');
  if (say) say.scrollIntoView({ block: 'nearest' });
  if (!st.look.length) return;
  const a = lineElOf(r.steps[st.look[0]][0]);
  const lastStep = r.steps[st.look[st.look.length - 1]];
  const z = lineElOf(lastStep[lastStep.length - 1]);
  const box = a && a.closest('.kor-passage, .kor-classic');
  if (!box || !z || box.scrollHeight <= box.clientHeight + 4) return;
  const rc = box.getBoundingClientRect();
  const top = a.getBoundingClientRect().top;
  if (top < rc.top + 4 || z.getBoundingClientRect().bottom > rc.bottom - 4) box.scrollTop += top - rc.top - 24;
}

/** 화면에 다시 그린 뒤 다음에 누를 곳으로 초점(키보드) — 'opt' 남은 보기 · 'think' 생각했어요 · 'ev' 근거 줄 · 'next' 다음 단추 · 'head' 새 물음 · 'done' 끝 카드 */
function moveFocus(col, where) {
  const pickEl = {
    opt: () => col.querySelector('.kor-opt:not(:disabled)'),
    think: () => col.querySelector('.kor-think-btn'),
    ev: () => col.querySelector('.kor-ev-row:not(:disabled)'),
    next: () => col.querySelector('.kor-next'),
    head: () => col.querySelector('.kor-q-text'),
    done: () => col.querySelector('.kor-done-title'),
  }[where];
  const t = pickEl && pickEl();
  if (!t) return;
  if (!t.matches('button')) t.setAttribute('tabindex', '-1');
  try { t.focus({ preventScroll: true }); } catch { /* 초점은 없어도 */ }
}

/** 지금 물음(또는 다 읽은 뒤 카드)만 다시 그린다 — 글 상자는 그대로(칠한 근거만 바꾼다) */
function renderQ() {
  const r = ui.read;
  const main = $('korean-main');
  const col = main && main.querySelector('.kor-qcol');
  if (!r || !col) return;
  col.textContent = '';
  for (const m of main.querySelectorAll('.kor-sent.is-mark, .kor-line.is-mark')) m.classList.remove('is-mark');
  for (const m of main.querySelectorAll('.kor-sent.is-look, .kor-line.is-look')) m.classList.remove('is-look'); // 📖 밝힌 대목 (v494)
  const live = main.querySelector('.kor-live');
  const focusTo = r.focus;
  r.focus = '';
  if (r.qi >= r.card.qs.length) {
    const done = finishEl();
    col.appendChild(done);
    if (live) live.textContent = (done.querySelector('.kor-done-title') || {}).textContent || '';
    if (focusTo) moveFocus(col, 'done');
    return;
  }
  if (r.ls && !r.ls.heard && !r.ls.text) {
    // 🎧 아직 처음 끝까지 안 들었다 — 물음은 들은 뒤에 (먼저 보이면 듣기 전에 보기부터 읽는다)
    const wait = el('div', 'kor-q kor-listen-wait');
    wait.appendChild(el('p', 'kor-q-text', `🎧 처음부터 끝까지 들으면 물음 ${r.card.qs.length}개가 나와요`));
    wait.appendChild(el('p', 'kor-tnote', '▶ 듣기를 눌러요. 잘 안 들리면 🐢 천천히 들을 수 있어요.'));
    const rule = catchRuleLine(r.starNow, true); // 🎯 다시 듣기 (v300)
    if (rule) wait.appendChild(el('p', 'kor-tnote kor-catch-rule', rule));
    col.appendChild(wait);
    if (live) live.textContent = '';
    if (focusTo) moveFocus(col, 'head');
    return;
  }
  if (readFirst(r)) {
    // 📖 글 먼저 (v260 · v494 두세 문장씩) — 물음은 글을 다 넘긴 뒤 (🎧 "다 들은 뒤"와 같은 꼴)
    const wait = el('div', 'kor-q kor-listen-wait kor-read-wait');
    wait.appendChild(el('p', 'kor-q-text', `📖 글을 천천히 넘겨 읽어요 — 다 읽으면 물음 ${r.card.qs.length}개가 나와요`));
    wait.appendChild(el('p', 'kor-tnote', r.steps.length > 1 ? '글 아래 [다음]을 누르면 이어지는 글이 나와요. 앞에 읽은 글은 그대로 있어요.' : '다 읽으면 글 맨 아래 단추를 눌러요.'));
    const rule = catchRuleLine(r.starNow); // 🎯 다시 읽기 (v300)
    if (rule) wait.appendChild(el('p', 'kor-tnote kor-catch-rule', rule));
    col.appendChild(wait);
    if (live) live.textContent = '';
    if (focusTo) moveFocus(col, 'head');
    return;
  }
  const q = r.card.qs[r.qi];
  const st = r.qs[r.qi];
  const unit = unitOf(r.card);
  const evFirst = evFirstNow(q, st); // 🔍 두 번 틀렸다 — 근거부터 (v258) · 근거부터 물음 (v273)
  if (st.gate && st.from < 0) st.from = r.sec; // 🔍 근거부터 물음이 처음 보인 때 (📤 찾기까지 초)
  if (evFirst && st.evFrom < 0) st.evFrom = r.sec; // 🤔 근거 찾기가 시작된 때 — 두 줄 도움은 이만큼 뒤에 (v406)
  const card = el('div', 'kor-q');
  const head = el('div', 'kor-q-head');
  head.appendChild(el('span', 'kor-q-no', `문제 ${r.qi + 1} / ${r.card.qs.length}`));
  head.appendChild(el('span', 'kor-q-skill', q.skill));
  card.appendChild(head);
  card.appendChild(el('p', `kor-q-text${evWaitLeft(st, waitClock()) > 0 ? ' is-reread' : ''}`, q.q)); // 🤔 잘못 누른 뒤 — 물음을 다시 읽게 (v406)
  const said = qFeedback(q, st, unit, r);
  const fb = el('p', `kor-fb${said.cls ? ` ${said.cls}` : ''}`, said.text);
  // 🔍 근거부터 안내는 잠긴 보기 위에 — 좁은 세로 화면에서 눌리지 않는 보기만 먼저 보였다 (Codex 82차 #2) · 🔊 듣는 중 안내도 (v363)
  const above = said.cls === 'is-gate' || said.cls === 'is-say';
  if (above) card.appendChild(fb);
  const resting = !st.answered && lookLeft(st) > 0; // 📖 틀린 뒤 그 대목을 읽는 동안 (v494)
  const locked = evFirst || st.sayOn || resting; // 🔍 근거 먼저 · 🔊 찾은 근거를 읽는 동안(v363) 남은 보기는 흐리게(잠김)
  const shut = optsShut(r, q, st); // 💭 물음만 먼저 (v494) — 보기는 아직 그리지 않는다
  if (!shut && !locked && st.seenAt < 0) st.seenAt = waitClock();
  const opts = el('div', `kor-opts${locked ? ' is-locked' : ''}`);
  st.order.forEach((k, pos) => {
    const o = q.opts[k];
    const isWrong = st.wrong.includes(k);
    const isRight = st.answered && o.ok;
    const b = el('button', `kor-opt${isWrong ? ' is-no' : ''}${isRight ? ' is-ok' : ''}${st.answered && !o.ok && !isWrong ? ' is-dim' : ''}`);
    b.type = 'button';
    b.dataset.k = String(k);
    b.disabled = st.answered || isWrong || locked;
    b.appendChild(el('span', 'kor-opt-mark', circled(pos + 1)));
    b.appendChild(el('span', '', o.t));
    b.addEventListener('click', () => pick(k));
    opts.appendChild(b);
  });
  if (!shut) card.appendChild(opts);
  else if (!st.gate) card.appendChild(thinkEl(r, q, st));
  if (!above) card.appendChild(fb);
  // 🔊 다시 듣기 (v363) — 답을 고르기 전에 근거를 찾았고 첫 읽기가 끝났다 · 읽기가 없는 기기엔 단추도 없다
  if (q.ev && st.evFirst && !st.answered && !st.sayOn && sayReady()) card.appendChild(sayAgainEl(r));
  let say = fb.textContent;
  // 📖 틀린 뒤 — 밝힌 대목 · 다시 읽을 곳 (v494 · 🎧 듣고 푸는 중에는 글이 없어 지금처럼)
  if (!st.answered && st.look.length) for (const n of st.look.flatMap((i) => r.steps[i])) { const m = lineElOf(n); if (m && !st.evDone) m.classList.add('is-look'); }
  if (!st.answered && !evFirst && !st.sayOn && st.wrong.length > Math.max(0, st.wrongAtEv) && !(r.ls && !r.ls.text)) {
    const lk = lookEl(r, q, st, unit);
    card.appendChild(lk);
    say = `${say} ${lk.querySelector('.kor-look-say').textContent}`;
  }
  if (hint2Now(q, st)) {
    // 💡 근거가 없는 물음 — 두 번 틀리면 볼 곳을 짚는 둘째 힌트 (v258)
    const h2 = el('p', 'kor-fb kor-hint2', `💡 ${q.hint2}`);
    card.appendChild(h2);
    say = `${say} ${h2.textContent}`;
  }
  if (q.ev && (st.answered || evFirst)) {
    const ev = evidenceEl(q, st, unit);
    card.appendChild(ev);
    const m = ev.querySelector('.kor-fb');
    if (m && m.textContent) say = m.textContent;
  }
  const qDone = st.answered && (!q.ev || st.evDone);
  // 칠한 근거 — 다 푼 뒤 · 🔍 근거 먼저로 찾은 뒤(남은 보기를 고르는 동안 그 줄을 다시 읽게)
  if (q.ev && st.evDone) for (const n of q.ev) { const m = main.querySelector(`.kor-read-body [data-n="${n}"]`); if (m) m.classList.add('is-mark'); }
  if (qDone) {
    const note = el('div', 'kor-note');
    note.appendChild(el('p', '', `💡 ${q.ev ? q.evNote : q.doneNote}`));
    // 아까 고른 틀린 보기가 왜 틀렸나 — 틀릴 때는 종류 힌트만 주고(답을 미리 알려 주지 않게), 맞힌 뒤에 보여 준다 (Codex 48차 #6)
    for (const w of wrongNotes(q, st.wrong)) {
      const p = el('p', 'kor-note-wrong');
      p.appendChild(el('b', '', `✗ ${w.t}`));
      p.appendChild(document.createTextNode(` — ${w.why}`));
      note.appendChild(p);
    }
    card.appendChild(note);
    const last = r.qi === r.card.qs.length - 1;
    const next = el('button', 'btn btn-primary kor-next', last ? '다 풀었어요! →' : '다음 문제 →');
    next.type = 'button';
    // 🚀 로켓단을 기다리는 물음 — 다시 그려도(🎧 「글로 읽고 풀기」 등) 잠긴 채 (🔍 Codex 131차 #2)
    next.disabled = r.rocketWait === r.qi;
    const go = () => { r.qi++; r.focus = 'head'; if (r.qi >= r.card.qs.length) finishCard(); else renderQ(); bringQ(); };
    next.addEventListener('click', () => {
      if (r.rocketWait === r.qi) return;
      // 🚀 로켓단이 걸려 있으면 다음 물음 전에 (마지막 물음 뒤에는 안 — 다 푼 글을 먼저 저장, v327) · 끝나면 그 글의 그 물음이 아직 떠 있을 때만 한 번 이어서
      if (!last && korRocketPending('korean')) {
        next.disabled = true; // 연달아 눌러 물음을 건너뛰지 않게
        const qi0 = r.qi;
        korRocketAt(r, qi0, { kind: 'korean', visible: () => ui.read === r && koreanVisible(), makeQ: korMakeQ, next: () => { if (ui.read === r && r.qi === qi0) go(); } });
        return;
      }
      if (last) korRocketClear(); // 마지막 물음 뒤에는 열지 않는다 — 걸린 채 남지 않게 지운다
      go();
    });
    card.appendChild(next);
  }
  col.appendChild(card);
  if (live) live.textContent = say;
  if (focusTo) moveFocus(col, focusTo === 'answer' ? (qDone ? 'next' : (st.answered || evFirst) ? 'ev' : (locked || shut) ? 'head' : 'opt') : focusTo);
}

/**
 * 물음 아래 말 (순수) → { cls, text } — 앞의 것이 이긴다: 맞힘 · 🔍 근거부터(v273, 틀려서가 아니니 빨갛지 않게) · 🔍 두 번 틀림(v258) ·
 *   근거를 찾은 **직후**(그 뒤에 새로 틀리면 방금 고른 보기의 힌트가 먼저 — 초록 "찾았어요!"가 힌트를 가렸다, Codex 82차 #1) · 틀린 보기 힌트
 */
export function qFeedback(q, st, unit, r) {
  const lastWrong = st.wrong.length ? q.opts[st.wrong[st.wrong.length - 1]] : null;
  if (st.answered) return { cls: 'is-ok', text: q.ev && !st.evDone ? '맞아요! 이제 그렇게 생각한 까닭을 글에서 찾아볼까요?' : '맞아요!' };
  // 🔊 찾은 근거를 읽는 중 (v363) — 셈 말 없이 · 틀려서가 아니니 빨갛지 않게
  // 🎯 답을 고르기 전에 한 번에 찾았다 — 칭찬 말 (v406 · 말만)
  const once = st.evFirst && Array.isArray(st.evWrong) && st.evWrong.length === 0 ? '🎯 한 번에 찾았어요! ' : '';
  if (st.sayOn) return { cls: 'is-say', text: `${once}🔊 찾은 ${unit}을 읽어 줄게요. 다 들으면 보기가 열려요.` };
  if (evFirstNow(q, st)) {
    if (st.gate) return { cls: 'is-gate', text: `🔍 이 물음은 근거부터! 답을 고르기 전에, 답이 들어 있는 ${unit}을 글에서 먼저 찾아 눌러 봐요.` };
    return { cls: 'is-no', text: `🔍 두 번 틀렸어요. 답을 고르기 전에, 답이 들어 있는 ${unit}을 글에서 먼저 찾아 눌러 봐요.` };
  }
  // 번호 뒤 조사는 읽는 소리마다 달라 낱말 뒤에 · 근거부터 물음은 아직 안 틀렸다("남은" 없이)
  if (st.evFirst && st.wrong.length === st.wrongAtEv) return { cls: 'is-ok', text: `${once || '찾았어요! '}칠한 ${unit}(${q.ev.map(circled).join(', ')})을 다시 읽고 ${st.wrong.length ? '남은 ' : ''}보기에서 골라 봐요.` };
  if (lastWrong) return { cls: 'is-no', text: `🤔 ${hintOf(lastWrong.type, r)}` };
  return { cls: '', text: '' };
}

/** 틀린 보기 힌트 (순수) — 🎧 듣고 푸는 중이면 "들은 말" 말투(hintL), 글로 읽고 풀면 글 말투 */
export function hintOf(type, r) {
  const t = TYPES[type];
  if (!t) return '';
  return r && r.ls && !r.ls.text ? t.hintL : t.hint;
}

/** 새 물음(또는 다 읽은 카드)의 머리가 위쪽 띠에 가렸거나 화면 위로 지나갔으면 띠 바로 아래로 — 세로 화면에서 긴 근거 줄 아래
 *  "다음 문제"를 누르면 새 물음 머리가 화면 밖이었다 · 띠(sticky)를 셈에 넣는다 (Codex 48차 #3, css scroll-margin-top)
 *  🎧 다 들은 뒤 물음이 화면 아래 밖에 있어도 데려온다 (Codex 57차 #6 — 초점은 preventScroll이라 저절로 안 온다) */
function bringQ() {
  const col = document.querySelector('#korean-main .kor-qcol');
  if (!col) return;
  const bar = document.querySelector('#view-korean .topbar');
  const under = bar ? bar.getBoundingClientRect().bottom : 0;
  const top = col.getBoundingClientRect().top;
  if (top < under + 4 || top > window.innerHeight - 96) col.scrollIntoView({ block: 'start' });
}

function evidenceEl(q, st, unit) {
  const box = el('div', 'kor-ev');
  const first = !st.answered; // 🔍 근거 먼저 (v258) — 답을 고르기 전
  if (first) box.classList.add('is-first');
  box.appendChild(el('p', 'kor-ev-title', first ? `🔍 근거 먼저 — 답이 들어 있는 ${unit}을 눌러 보세요` : `🔍 근거 잡기 — ${q.evQ}`));
  const rows = el('div', 'kor-ev-rows');
  const card = ui.read.card;
  const pair = first && !st.evDone ? st.pair : null; // 🔍 두 줄로 좁혔다(v300) — 그 밖의 줄은 흐리게 · 못 누름
  const wait = first ? evWaitLeft(st, waitClock()) : 0; // 🤔 잘못 누른 뒤 잠깐 (v406) — 줄은 그대로 두고(초점이 안 사라지게) 누름만 막는다(evPick)
  if (wait) rows.classList.add('is-wait');
  if (lineCount(card) > EV_LONG) rows.classList.add('is-long'); // 📰 줄이 많은 글 — 줄 단추를 촘촘히 (v428)
  const near = evNear(lineCount(card), q, st); // 📰 범위 안내를 줄 테두리로도 (v428 — 줄이 많은 글만 · 범위 밖도 누를 수 있다)
  for (let n = 1; n <= lineCount(card); n++) {
    const hit = st.evDone && q.ev.includes(n);
    const miss = st.evWrong.includes(n);
    const far = !!pair && !pair.includes(n) && !miss;
    const close = !!near && n >= near[0] && n <= near[1] && !miss;
    const b = el('button', `kor-ev-row${hit ? ' is-mark' : ''}${miss ? ' is-no' : ''}${far ? ' is-far' : ''}${pair && !far && !miss ? ' is-pair' : ''}${close ? ' is-near' : ''}`);
    b.type = 'button';
    b.dataset.n = String(n);
    b.disabled = st.evDone || miss || far;
    b.appendChild(el('span', 'kor-num', circled(n)));
    b.appendChild(el('span', '', lineText(card, n)));
    b.addEventListener('click', () => evPick(n));
    rows.appendChild(b);
  }
  box.appendChild(rows);
  const msg = el('p', 'kor-fb');
  if (st.evDone) { msg.classList.add('is-ok'); msg.textContent = `찾았어요! 근거 ${unit}: ${q.ev.map(circled).join(', ')}`; }
  else if (wait) {
    // 🤔 물음을 다시 읽고 — 남은 때는 숫자 없이 줄어드는 막대로 (v406 · 셈 말 없음)
    msg.classList.add('is-no');
    msg.textContent = `🤔 물음을 다시 읽고, 답을 더 잘 받쳐 주는 ${unit}을 찾아봐요.`; // 그 줄도 조금은 관계있을 수 있다 — 단정하지 않게 (Codex 48차 #2 · 211차)
    const bar = el('span', 'kor-ev-wait');
    bar.setAttribute('aria-hidden', 'true');
    const fill = el('i');
    fill.style.animationDuration = `${wait}ms`;
    bar.appendChild(fill);
    msg.appendChild(bar);
  } else if (pair) { msg.classList.add('is-no'); msg.textContent = evPairSay(pair, st.evWrong, unit); }
  // "까닭이 없어요"는 너무 단정적 — 그 문장도 조금은 관계있을 수 있다 (Codex 48차 #2)
  else if (first && st.evWrong.length >= EV_RANGE_AT && evRange(q.ev, lineCount(card))) {
    // 근거 먼저에서 두 번 잘못 눌렀다 — 근거 둘레 범위만 (답 줄은 알려 주지 않는다)
    const [a, b] = evRange(q.ev, lineCount(card));
    msg.classList.add('is-no');
    msg.textContent = `${circled(a)}~${circled(b)} 사이에 있어요. 그 ${unit}들을 다시 읽어 봐요.`;
  } else if (st.evWrong.length) { msg.classList.add('is-no'); msg.textContent = `그 ${unit}보다 답을 더 잘 받쳐 주는 ${unit}을 찾아볼까요?`; }
  // 근거 먼저는 말을 제목 바로 아래에 — 세로 화면에서 줄 목록 맨 아래 말은 눈에 안 띄었다 (헤드리스 390, v258)
  if (first) { if (msg.textContent) box.insertBefore(msg, rows); } // 할 말이 없으면 빈 줄을 두지 않는다
  else box.appendChild(msg);
  return box;
}

/** 🔍 줄이 많은 글 (v428 📰 신문 기사는 40줄까지) — 줄 번호가 ⑳을 넘으면 근거 줄 단추를 촘촘히(css .kor-ev-rows.is-long) · 범위 줄 테두리(evNear) */
export const EV_LONG = 20;

/**
 * 🔍 범위 테두리 (순수, v428) — 줄이 EV_LONG보다 많은 글에서 답을 고르기 전에 근거를 EV_RANGE_AT번 잘못 눌렀으면 그 범위 [a, b] (evRange · 범위 말과 같은 때) ·
 *   두 줄로 좁혔거나 · 찾았거나 · 답을 고른 뒤면 null — 답 줄은 알려 주지 않는다 · 범위 밖 줄도 그대로 누를 수 있다
 */
export function evNear(n, q, st) {
  if (!(n > EV_LONG) || !q || !Array.isArray(q.ev) || !st || st.answered || st.evDone || st.pair) return null;
  if (!Array.isArray(st.evWrong) || st.evWrong.length < EV_RANGE_AT) return null;
  return evRange(q.ev, n);
}

/** 🔍 범위·두 줄이 막 생겼을 때 그 줄이 화면 밖이면 가운데로 (v428 — 줄이 많은 글만 · 40줄 목록에서 테두리 줄을 찾아 내려가지 않게) */
function bringNear() {
  const t = document.querySelector('#korean-main .kor-ev-rows.is-long .kor-ev-row.is-near, #korean-main .kor-ev-rows.is-long .kor-ev-row.is-pair');
  if (!t) return;
  const bar = document.querySelector('#view-korean .topbar');
  const under = bar ? bar.getBoundingClientRect().bottom : 0;
  const rc = t.getBoundingClientRect();
  if (rc.top < under + 4 || rc.bottom > window.innerHeight - 8) t.scrollIntoView({ block: 'center' });
}

/** 🔍 두 줄로 좁힌 뒤의 말 (순수, v300) — 둘 다 남았으면 두 줄을 읽고 고르게 · 하나를 잘못 눌렀으면 남은 줄 ·
 *  번호 뒤 조사는 읽는 소리마다 달라 "문장(④)을"처럼 낱말 뒤에 */
export function evPairSay(pair, wrong, unit) {
  const left = pair.filter((n) => !(wrong || []).includes(n));
  if (left.length === 1) return `🔍 남은 ${unit}(${circled(left[0])})을 읽고 눌러 봐요.`;
  return `🔍 두 ${unit}(${pair.map(circled).join(', ')}) 가운데 하나예요. 둘 다 읽고 답을 받쳐 주는 ${unit}을 눌러요.`;
}

function pick(k) {
  const r = ui.read;
  if (!r || r.qi >= r.card.qs.length) return;
  const q = r.card.qs[r.qi];
  const st = r.qs[r.qi];
  if (st.answered || st.wrong.includes(k) || evFirstNow(q, st) || st.sayOn) return; // 🔍 근거 먼저 · 🔊 찾은 근거를 읽는 동안(v363)은 보기가 잠겼다
  if (optsShut(r, q, st) || lookLeft(st) > 0 || waitClock() < st.seenAt + STEP.tap) return; // 💭 아직 안 열림 · 📖 그 대목을 읽는 동안 · 두 번 톡톡 (v494)
  stopEvSay(); // 🔊 다시 듣던 소리는 고르는 순간 그만 (v363 — 띵·힌트와 겹치지 않게)
  const o = q.opts[k];
  if (r.firstSec < 0) r.firstSec = r.sec; // ⏱️ 첫 답까지 (📤)
  if (o.ok) {
    if (!st.wrong.length) korRocketTally(true, 'korean'); // 🚀 처음 고른 답이 맞았다 — 이어진 수 (v327)
    st.answered = true;
    try { sfx.ding(); } catch { /* 소리는 없어도 */ }
  } else {
    if (!st.wrong.length) korRocketTally(false, 'korean'); // 🚀 처음 고른 답이 틀렸다 — 0부터 (같은 물음의 두 번째 오답은 세지 않는다)
    st.wrong.push(k);
    r.misses[o.type] = (r.misses[o.type] || 0) + 1; // 잘못 읽기 종류를 센다 — 다 읽을 때 한 번에 저장
    if (hint2Now(q, st)) st.hint2 = true; // 💡 둘째 힌트가 나왔다
    lookBack(r, q, st); // 📖 (v494)
    try { sfx.wrong(); } catch { /* 소리는 없어도 */ }
  }
  korCheer(!o.ok, { subject: 'korean', visible: () => ui.read === r && koreanVisible(), busy: () => !!ui.catching || overlayOpen() || korRocketPending('korean') }); // 📣 (v327)
  r.focus = 'answer';
  renderQ();
  if (!o.ok) bringLook(r, st);
  if (evFirstNow(q, st)) bringEvFirst(); // 🔍 방금 근거 먼저로 바뀌었다 — 초점이 간 근거 줄이 화면 밖일 수 있다 (Codex 69차 #2)
}

/** 🔍 근거 먼저 상자가 화면 아래(또는 띠 밑)에 있으면 "두 번 틀렸어요" 말부터 띠 바로 아래로 — 초점은 preventScroll이라 저절로 안 온다
 *  (세로 화면에서 긴 물음·보기 넷 아래로 상자가 밀려, 키보드 초점이 보이지 않는 근거 줄에 가 있었다) */
function bringEvFirst() {
  const box = document.querySelector('#korean-main .kor-ev.is-first');
  const say = document.querySelector('#korean-main .kor-q > .kor-fb');
  if (!box || !say) return;
  const bar = document.querySelector('#view-korean .topbar');
  const under = bar ? bar.getBoundingClientRect().bottom : 0;
  const top = box.getBoundingClientRect().top;
  if (top < under + 4 || top > window.innerHeight - 96) say.scrollIntoView({ block: 'start' });
}

function evPick(n) {
  const r = ui.read;
  if (!r || r.qi >= r.card.qs.length) return;
  const q = r.card.qs[r.qi];
  const st = r.qs[r.qi];
  if (!(st.answered || evFirstNow(q, st)) || !q.ev || st.evDone || st.evWrong.includes(n)) return; // 맞힌 뒤 · 🔍 근거 먼저
  if (evWaitLeft(st, waitClock()) > 0) return; // 🤔 잘못 누른 뒤 잠깐 — 줄을 차례로 눌러 찾지 않게 (v406 · 답을 고르기 전만)
  const zoneOf = () => (st.pair ? 'pair' : evNear(lineCount(r.card), q, st) ? 'near' : ''); // 📰 테두리 — 두 줄 · 범위 · 없음 (v428)
  const zoned = zoneOf(); // 이미 있던 테두리 — 이번에 새로 생기거나 범위가 두 줄로 바뀌면 그 줄로
  let reopen = false;
  if (q.ev.includes(n)) {
    if (!st.answered) { st.wrongAtEv = st.wrong.length; if (st.gate) st.evAt = r.sec; } // 찾을 때까지 틀린 수(그 뒤 새로 틀리면 힌트, Codex 82차 #1) · 🔍 근거부터 물음은 찾은 때(📤 찾기까지 초, v273)
    if (!st.answered) { st.evFirst = true; reopen = true; } // 맞히기 전에 찾았다 — 보기가 다시 열린다(뒤의 근거 잡기는 건너뜀)
    st.evDone = true;
    try { sfx.ding(); } catch { /* 소리는 없어도 */ }
  } else {
    st.evWrong.push(n);
    r.evMiss += 1;
    // 🔍 답을 고르기 전에 EV_PAIR_AT번 잘못 눌렀다 — 두 줄로 좁힌다(v300). 한 번 정하면 그대로(하나를 또 잘못 누르면 남은 줄 하나)
    // v406: 근거 찾기가 시작된 지 EV_PAIR_SEC초가 지나야 — 그 전에 셋을 눌렀으면 읽는 시계가 그때에 닿을 때(tickRead)
    if (pairDue(st, r.sec)) st.pair = evPair(q.ev, lineCount(r.card), st.evWrong, st.pairSide);
    if (!st.answered) evWaitStart(r, st); // 🤔 잠깐 (v406)
    try { sfx.wrong(); } catch { /* 소리는 없어도 */ }
  }
  // 📍 답을 고르기 전에 찾았다 — 칠한 근거와 물음을 한 번 읽은 뒤 보기를 연다 (v363 · 읽기가 없는 기기는 지금처럼 바로)
  if (reopen && sayReady()) st.sayOn = true;
  r.focus = 'answer';
  renderQ();
  if (reopen) bringQ(); // 근거 상자가 사라져 화면이 짧아진다 — 다시 열린 보기를 데려온다(세로 화면에서 긴 줄 목록 아래였다)
  else if (zoneOf() && zoneOf() !== zoned) bringNear(); // 📰 줄이 많은 글 — 범위·두 줄이 막 생겼고(범위 → 두 줄도) 그 줄이 화면 밖이면 (v428)
  if (st.sayOn) sayEvidence(r, r.qi, true);
}

/** 🤔 쉼을 재는 시계 (ms) — 앱을 켠 뒤 흐른 시간이라 기기 시계를 뒤로 돌려도 2초가 길어지지 않는다 (Codex 211차 P2) */
function waitClock() {
  return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
}

/** 🤔 잘못 누른 뒤 EV_WAIT_MS 동안 줄을 못 누른다 (v406) — 끝나면 그 물음이 아직 떠 있을 때만 다시 그려 연다 */
function evWaitStart(r, st) {
  st.waitTo = waitClock() + EV_WAIT_MS;
  setTimeout(() => { if (ui.read === r && r.qs[r.qi] === st && !st.evDone && !st.answered) renderQ(); }, EV_WAIT_MS + 30);
}

/**
 * 📍 근거를 찾은 물음 — 칠한 근거와 물음을 🔊 (v363) · first = 찾은 순간의 첫 읽기(보기는 잠겨 있다 → 끝나거나 멈추거나 소리가 안 나면 연다 ·
 *   그 결과를 📤 u로) · 다시 듣기(first 거짓)는 잠그지 않는다 · 읽는 줄은 글 상자에서 테두리(is-say) · 물음이 바뀌거나 글을 닫거나 화면을 떠나면 그만
 */
function sayEvidence(r, qi, first) {
  const q = r.card.qs[qi];
  const st = r.qs[qi];
  // 읽기 번호 — 테두리는 마지막 읽기만 고친다 (앞 읽기가 늦게 끝나며 새 읽기의 테두리를 지웠다, 🔍 Codex 167차 P2-2)
  const tok = (r.sayTok = (r.sayTok || 0) + 1);
  const ring = (n) => {
    const main = $('korean-main');
    if (!main || r.sayTok !== tok) return;
    for (const m of main.querySelectorAll('.kor-read-body .is-say')) m.classList.remove('is-say');
    const t = n > 0 && ui.read === r ? main.querySelector(`.kor-read-body .kor-sent[data-n="${n}"], .kor-read-body .kor-line[data-n="${n}"]`) : null;
    if (t) t.classList.add('is-say');
  };
  const done = (res) => {
    ring(0);
    if (!first) return;
    if (st.said < 0) st.said = fullyHeard(res) ? 1 : 0;
    st.sayOn = false;
    if (ui.read !== r || r.qi !== qi) return;
    r.focus = 'answer';
    renderQ();
    bringQ();
  };
  playEvSay(r.card, q, { alive: () => ui.read === r && r.qi === qi && koreanVisible(), onLine: (p) => ring(p.i) }).then(done, () => done(null));
}

/** 🔊 다시 듣기 단추 (v363) — 칠한 근거와 물음을 처음처럼 · 보기는 잠그지 않는다 */
function sayAgainEl(r) {
  const p = el('p', 'kor-say-again');
  const b = el('button', 'btn kor-say-btn', '🔊 다시 듣기');
  b.type = 'button';
  b.addEventListener('click', () => { if (ui.read === r && r.qi < r.card.qs.length) sayEvidence(r, r.qi, false); });
  p.appendChild(b);
  return p;
}

/** 다 읽었다 — 저장(별·💰 한 트랜잭션) → 다 읽은 카드 */
async function finishCard() {
  const r = ui.read;
  if (!r || r.saving) return;
  r.saving = true;
  renderQ();
  let res;
  try {
    // 🎧 글로 읽고 풀었으면 🟩는 없다(별·💰·🎯는 같다)
    // 📤 물음마다 틀린 보기 수 — 국어 요약의 "자주 틀린 물음" (v254)
    const qMiss = {};
    r.card.qs.forEach((q, i) => { const n = (r.qs[i] && r.qs[i].wrong.length) || 0; if (n) qMiss[q.id] = n; });
    res = await korFinish(r.card.id, r.misses, (ui.cards || []).map((c) => c.id), r.evMiss, { noStone: !!(r.ls && r.ls.text), qMiss, read: readLog(r) });
  } catch { res = { ok: false, why: 'save' }; }
  if (res && res.ok) korGainXp(res.xp); // ⚡ (v327) — 같은 글은 하루 한 번 · [다시 저장하기]는 0(규칙이 정함) · 화면이 바뀌었어도 준다
  if (res && res.ok && res.newRead) korRocketDone('korean'); // 🚀 오늘 끝낸 글 (로켓단 등장 조건 — 하루 기록 korReads는 korFinish가 적는다)
  // 🔥·✨ (v329) — 새로 읽은 글일 때(다시 읽기·🎧 포함 · [다시 저장하기]는 아님) · 준 것은 화면과 상관없이 · 줄은 그 끝 화면이 떠 있을 때만
  //   ✨는 처음 고른 답이 반 이상인 글에서만(v422 — 아니면 다음 글에서 · 🔥는 그대로)
  if (res && res.ok && res.newRead) {
    korDayDone('korean', { bonus: !!res.half }).then((day) => {
      if ((day.streak || day.bonus) && ui.read === r && r.result === res) { r.day = day; renderQ(); }
    }).catch(() => {});
  }
  // 🥚 글 한 편을 끝까지 읽은 날 — 별이 없어도(다시 읽기도 공부). ★ 저장이 됐으면 화면과 상관없이 칸을 채운다
  //   (저장하는 사이 ← 도감을 누르면 그날 칸이 빠졌다, Codex 51차 — 🔤 낱말 판과 같은 꼴) · v422부터 처음 고른 답이 반 이상인 글만
  const eggP = res && res.ok && res.half ? tickKorDay() : null;
  if (ui.read !== r) return; // 그 사이 도감으로 나갔다 — 그리기만 그만
  r.saving = false;
  r.result = res;
  r.focus = 'done';
  renderQ();
  if (res && res.ok && res.star) {
    try { sfx.success(); } catch { /* 소리는 없어도 */ }
    import('./catch.js').then((m) => m.burstConfetti(res.star === 3 ? 90 : 50)).catch(() => {});
  }
  // ⚔️ 국어 배틀 (v325) — 저장된 글 한 편 끝에 가끔 단추 하나(턴 문제는 🔤 배운 낱말 뜻) · 그 사이 다른 글로 갔으면 안 붙인다
  if (res && res.ok) {
    rollOffer('korean', () => korWordsSource()).then((b) => {
      if (b && ui.read === r && r.result === res) { r.battle = b; renderQ(); }
    }).catch(() => {});
    // 🔤 낱말 이어 주기 (v329) — 아직 이어 보지 않은 📖 낱말이 모였고 오늘 판이 남았으면 단추 하나
    korMatchOffer(ui.cards || []).then((round) => {
      if (round && ui.read === r && r.result === res) { r.match = { round }; renderQ(); }
    }).catch(() => {});
    // 🧩 퍼즐 하나 (v331) — 🔗·⚖️ 겪은 일·⏰ 가운데 하나(korpuzzle.pickOne) · 오늘 끝낸 퍼즐 하나가 셋보다 적으면 단추 하나
    puzzles.oneOffer(tabCtx).then((one) => {
      if (one && ui.read === r && r.result === res) { r.one = one; renderQ(); }
    }).catch(() => {});
  }
  if (eggP) {
    const egg = await eggP;
    if (ui.read === r && egg && egg.ok) { r.egg = egg; renderQ(); }
  }
}

/** 📤 읽은 기록 한 줄 (순수) — 읽는 상태 → korFinishRule opts.read (카드·날·별은 규칙이 채운다, v258) */
export function readLog(r) {
  const qs = r.card.qs;
  const cnt = (f) => r.qs.filter((st, i) => f(st, qs[i])).length;
  const gs = r.qs.find((st) => st && st.gate && st.evAt >= 0); // 🔍 근거부터 물음 — 근거를 찾았으면 (v273)
  return {
    t: r.t0, s: r.sec, a: Math.max(0, r.firstSec), n: qs.length,
    f: cnt((st) => !st.wrong.length), // 첫 번에 맞힘
    x: cnt((st, q) => st.wrong.length >= q.opts.length - 1), // 오답 보기를 모두 고른 물음
    e: cnt((st) => st.evFirst && !st.gate), h: cnt((st) => st.hint2), // 🔍 근거 먼저 = 두 번 틀려서만(근거부터 물음은 v·w·k)
    p: cnt((st) => !!st.pair), // 🔍 두 줄로 좁힌 물음 (v300 — 근거부터·두 번 틀려 근거 먼저 모두 · 0도 적는다, Codex 106차)
    m: r.ls ? (r.ls.text ? 'text' : 'listen') : '',
    ...(r.askAt >= 0 ? { q: r.askAt } : {}), // 📖 물음 보기까지 초 (v260 — 🎧는 글로 읽을 때만 v494)
    ...(r.laps > 0 ? { l: r.laps, r: r.rush } : {}), // 📖 기다림을 지나 넘긴 조각 · 그 가운데 켜지자마자 누른 것 (v494 — 아직 별이 없는 글만)
    // 🔍 근거부터 (v273) — v 그 물음이 나온 뒤 근거 줄을 찾기까지 초 · w 그 전에 잘못 누른 줄 · k 찾은 뒤 첫 번에 맞혔나 ·
    // u 찾은 뒤 🔊 첫 읽기가 끝까지 들렸나(1) · 아니었나(0) — 읽기가 없는 기기는 적지 않는다 (v363)
    ...(gs ? { v: Math.max(0, gs.evAt - Math.max(0, gs.from)), w: gs.evWrong.length, k: gs.wrong.length ? 0 : 1, ...(gs.said === 0 || gs.said === 1 ? { u: gs.said } : {}) } : {}),
  };
}

/**
 * 🥚 국어 알 하루 칸 (글 한 편을 끝까지 · 🔤 오늘의 낱말을 끝낸 날) — 품는 알이 없으면 {ok:false}. 5일째면 그 트랜잭션에서 부화하고 🐣 화면을 띄운다
 * @returns {Promise<{ok:boolean, ticked?:boolean, hatched?:boolean, egg?:object}|null>}
 */
export async function tickKorDay() {
  let egg = null;
  try { egg = await tickEgg('korean', todayKey()); } catch { egg = null; }
  if (egg && egg.hatched) setTimeout(() => { showHatchIfAny(); }, 1200);
  return egg;
}

/** 🥚 끝 카드의 알 줄 (순수) — tickEgg 결과 → 말 · 오늘 이미 칸을 채웠으면 '' */
export function eggLine(e) {
  if (!e || !e.ok) return '';
  if (e.hatched) return '🐣 국어 알이 부화해요!';
  if (!e.ticked) return '';
  const pg = eggProgress(e.egg);
  return `🥚 국어 알 ${pg.done}/${pg.need}일 — 오늘 칸을 채웠어요`;
}

function finishEl() {
  const r = ui.read;
  const box = el('div', 'kor-done');
  if (r.saving || !r.result) { box.appendChild(el('p', 'kor-done-title', '저장하는 중…')); return box; }
  const res = r.result;
  const t = finishText(res, !!r.ls);
  const news = isNews(r.card); // 📰 신문 기사 (v428) — 📚 도감이 아니라 📰 칸에 모인다
  if (news && res.ok && res.star === 1) t.title = '📰 기사 카드 등록!';
  const stars = res.ok ? res.stars : starsOf(korDoneMap(), r.card.id);
  box.classList.toggle('is-star', !!(res.ok && res.star));
  box.appendChild(el('p', 'kor-done-icon', r.card.icon));
  box.appendChild(el('p', 'kor-done-title', t.title));
  box.appendChild(el('p', 'kor-done-stars', '★'.repeat(stars) + '☆'.repeat(3 - stars)));
  for (const line of t.lines) box.appendChild(el('p', 'kor-done-line', line));
  if (res.ok && res.xp > 0) box.appendChild(el('p', 'kor-done-line kor-xp', `⚡ 경험치 +${res.xp}`)); // v327
  const sl = res.ok && r.day ? streakLine(r.day.streak) : ''; // 🔥 (v329)
  if (sl) box.appendChild(el('p', 'kor-done-line kor-streak', sl));
  const bl = res.ok && r.day ? bonusLine(r.day.bonus) : ''; // ✨ (v329)
  if (bl) box.appendChild(el('p', 'kor-done-line kor-bonus', bl));
  if (res.ok && res.star && r.ls && r.ls.text) box.appendChild(el('p', 'kor-done-line', '🟩 국어스톤은 듣고 풀어서 한 번에 다 맞혔을 때 받아요')); // 🎧 글로 읽고 풀었다
  const eg = eggLine(r.egg);
  if (eg) box.appendChild(el('p', 'kor-done-line kor-egg', eg));
  const first = r.qs.filter((s) => !s.wrong.length).length;
  box.appendChild(el('p', 'kor-done-sub', `보기를 한 번에 맞힌 문제 ${first}개 · 「${r.card.title}」`));
  if (r.ls && !r.ls.text) box.appendChild(scriptEl(r.card)); // 🎧 다 푼 뒤에 들은 글 (글로 읽었으면 이미 위에 있다)
  const row = el('div', 'kor-done-btns');
  if (!res.ok && res.why !== 'unknown') {
    const again = el('button', 'btn btn-primary', '다시 저장하기');
    again.type = 'button';
    again.addEventListener('click', () => { r.result = null; finishCard(); });
    row.appendChild(again);
  }
  const list = el('button', `btn${res.ok ? ' btn-primary' : ''}`, news ? '📰 신문으로' : '📚 도감으로');
  list.type = 'button';
  list.addEventListener('click', backToList);
  row.appendChild(list);
  if (res.ok) {
    const re = el('button', 'btn', r.ls ? '🔁 처음부터 다시 듣기' : '🔁 처음부터 다시 읽기');
    re.type = 'button';
    re.addEventListener('click', () => guardStart('korean', () => openCard(r.card.id)));
    row.appendChild(re);
  }
  box.appendChild(row);
  const cb = catchBtnEl(); // 🎯 별을 받았으면 국어 포켓몬 잡기
  if (cb) box.appendChild(cb);
  if (res.ok && r.battle) { // ⚔️ 배틀 단추 (v325) — 이 끝 화면이 떠 있을 때만 열린다 · 🎯 잡기를 준비하는 동안은 안 눌린다 (🔍 Codex 129차 #1·#4)
    const offer = r.battle;
    box.appendChild(offerEl(offer, 'view-korean', () => { r.battle = null; if (ui.read === r) renderQ(); }, { live: () => ui.read === r && r.battle === offer, busy: () => !!ui.catching }));
  }
  if (res.ok && r.match) { // 🔤 낱말 이어 주기 (v329) — 이 끝 화면이 떠 있을 때만 · 🎯·⚔️·🚀가 열려 있으면 안 눌린다
    const m = r.match;
    box.appendChild(korMatchEl(m, { viewId: 'view-korean', live: () => ui.read === r && r.match === m, busy: () => !!ui.catching || overlayOpen() || korRocketPending('korean'), redraw: () => { if (ui.read === r) renderQ(); } }));
  }
  if (res.ok && r.one) box.appendChild(onePuzzleEl(r, r.one)); // 🧩 퍼즐 하나 (v331) — 🔤 아래
  if (res.ok && r.card.write) box.appendChild(writeBoxEl(r.card, writeCtx)); // ✍️ 생각 쓰기 — 객관식 뒤, 건너뛰어도 별은 그대로
  if (res.ok) box.appendChild(storyNonsulEl(r.card.id));
  if (res.ok) addCell(box, 'korean', { live: () => ui.read === r }); // 🟢 숨은 셀 (v352)
  return box;
}

/**
 * 🧩 퍼즐 하나 (v331, 2026-10-24 아버님 "이대로") — 한 줄 + 단추 하나(셈 문구 없음) · 이 끝 화면이 떠 있고 🎯·⚔️·🔤·🚀가 열려 있지 않을 때만 눌린다 ·
 * 누르면 읽던 글을 닫고(📚 도감으로와 같다) 🧩 퍼즐 탭에서 그 퍼즐 하나로 판을 연다 — 못 열면(다른 판·모르는 퍼즐) 퍼즐 탭
 */
function onePuzzleEl(r, one) {
  const box = el('div', 'kor-one-offer');
  box.appendChild(el('p', 'kor-match-line', '🧩 퍼즐 하나 풀어 볼까요?'));
  const b = el('button', 'btn btn-primary kor-one-btn', `🧩 퍼즐 하나 · ${one.label}`);
  b.type = 'button';
  const ok = () => ui.read === r && r.one === one && !ui.catching && !overlayOpen() && !korRocketPending('korean');
  b.addEventListener('click', () => {
    if (!ok()) return;
    guardStart('korean', () => {
      if (!ok()) return;
      closeRead();
      ui.tab = 'puzzle';
      if (!puzzles.startOne(tabCtx, one.id)) { renderList(); window.scrollTo(0, 0); }
    });
  });
  box.appendChild(b);
  return box;
}

/**
 * 🖊️ 이 글로 생각해 보기 (v316 📖 독서 논술 · v353부터 기사문·토의 글도 있어 「이야기로」에서 바꿈) — 그 글로 만든 논술 주제가 있고 아직 ⭐가 아니면 단추 하나(셈 문구 없음) ·
 * 원고는 논술 화면 쪽이 받는다(그동안은 빈 자리 — 받으면 그 자리에 단추) · 누르면 그 주제 판을 준비하고 논술 화면으로(⏳ 국어 시간 안)
 * 📰 신문 기사(v428)도 같은 길 — 신문 주제는 논술 화면 쪽(readingTopicFor·openTopic)이 news.js에서 찾는다 · 단추 글만 「이 기사로」
 */
function storyNonsulEl(cardId) {
  const slot = el('div', 'kor-ns-link');
  import('./nonsulview.js').then((ns) => ns.readingTopicFor(cardId).then((t) => {
    if (!t || !slot.isConnected || !ui.showView) return;
    slot.appendChild(el('p', 'kor-ns-q', `${t.icon} ${t.q}`));
    const b = el('button', 'btn btn-primary kor-ns-btn', isNewsId(cardId) ? '🖊️ 이 기사로 생각해 보기' : '🖊️ 이 글로 생각해 보기');
    b.type = 'button';
    b.addEventListener('click', () => guardStart('korean', () => { if (ns.openTopic(t.id)) ui.showView('nonsul'); }));
    slot.appendChild(b);
  })).catch(() => {});
  return slot;
}

// ───────────────────── 🎯 국어 포켓몬 잡기 (2026-10-11) ─────────────────────
// 별을 새로 받을 때마다 한 번(korean.korFinishRule이 korThrow.earned +1 — ★★·★★★는 처음 고른 답이 반 이상일 때만, v300). 수학 runCatches와 같은 안전:
//  화면을 띄우기 **전에** 기회를 하나 빼고(xp.korTakeThrow — 두 창이 같은 기회를 두 번 던지지 못하게),
//  한 번도 안 던지고 닫으면 돌려준다(korGiveBackThrow). 후보는 📚 국어 전용 150마리 중 그림이 있는 것 — 4마리 안 되면 몇 마리 받아 온다

export const CATCH_WHY = {
  nopics: '🎯 포켓몬 그림을 아직 못 받았어요 — 인터넷이 되는 곳에서 다시 눌러 주세요 (몬스터볼은 그대로 있어요)',
  noavail: '🎯 지금은 만날 수 있는 포켓몬이 없어요 — 조금 뒤에 다시 눌러 주세요 (몬스터볼은 그대로 있어요)',
  save: '🎯 기록이 잠깐 저장되지 않았어요 — 다시 눌러 주세요 (몬스터볼은 그대로 있어요)',
  error: '🎯 잡기 화면을 열지 못했어요 — 다시 눌러 주세요 (몬스터볼은 돌려놨어요)',
  // 돌려주는 저장까지 안 됐다 — "돌려놨어요"라고 하면 거짓말이다 (Codex 49차 #2)
  errorOwed: '🎯 잡기 화면을 열지 못했어요 — 몬스터볼은 국어에 다시 들어오면 돌려줘요',
  owed: '🎯 몬스터볼을 돌려주는 기록이 잠깐 저장되지 않았어요 — 국어에 다시 들어오면 돌려줘요',
};

// 🎯 뺀 기회 장부 — 뺄 때 한 줄, 판정이 나면(attempt) 지우고, 돌려주기가 저장되면 지운다. 남은 줄은 국어에 들어올 때 돌려준다
const holds = holdStore('shincoach.korean.throwHolds');
/** 기회 하나 돌려주기 → 'ok' · 'none'(돌려줄 게 없다) · 'fail'(저장 안 됨 — houseDo는 실패를 오류 대신 {ok:false}로 준다, Codex 49차 #2) */
async function korGiveBack() {
  try { return refundOutcome(await korGiveBackThrow()); } catch { return 'fail'; }
}
let holdTimer = null;
/** 남은 예약을 돌려준다 — 돌려준 게 있으면 다시 그린다 · 다른 창의 줄은 그 창이 닫힌 지 1분 뒤에 (그때 다시 돈다) */
function settleKorThrows() {
  return holds.settle(korGiveBack).then((n) => {
    if (n > 0) refreshAfterCatch();
    const w = holds.waitMs();
    if (w !== null && !holdTimer) holdTimer = setTimeout(() => { holdTimer = null; settleKorThrows(); }, w + 1000);
    return n;
  }).catch(() => 0);
}

function koreanVisible() {
  const v = $('view-korean');
  return !!v && !v.hidden;
}

/** 잡기 후보 — 📚 국어 전용, 레벨에 열린 것, 😴 쉬는 중 빼고 */
async function korPool() {
  const read = async () => {
    let chars = [];
    try { chars = await loadCharacters(); } catch { chars = []; }
    const level = getLevelInfo().level;
    return forSubject(chars, 'korean').filter((c) => isUnlocked(c.id, level) && !isTired(c.id)).map((c) => ({ ...c, look: getLook(c.id) }));
  };
  let pool = await read();
  // 국어 그림이 4마리도 없으면(새 명단을 넣은 첫날) 몇 마리 받아서라도 — 번 기회를 그림이 없다고 삼키지 않는다 (8초 안에 못 받으면 있는 만큼)
  if (pool.length < 4 && navigator.onLine !== false) {
    try {
      await Promise.race([downloadCharacters(null, 6, 'korean'), new Promise((res) => setTimeout(res, 8000))]);
      pool = await read();
    } catch { /* 오프라인·실패 — 있는 만큼으로 */ }
  }
  return pool;
}

/** 국어 화면에 들어올 때마다 국어 포켓몬 그림을 조금씩 먼저 받아 둔다 (명단 맨 뒤라 영어 자동 받기로는 늦게 온다) */
function topUpKorChars() {
  if (ui.charBusy || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  ui.charBusy = true;
  downloadCharacters(null, 8, 'korean').catch(() => {}).then(() => { ui.charBusy = false; });
}

/** 🎯 잡기 단추 (남은 기회가 있을 때만) — 다 읽은 카드·도감 머리에 */
/** 잡기 창이 소식 없이 닫혔다(다른 화면이 catch.closeCatch를 불렀다) — 안 던졌으면 기회를 돌려주고 단추를 다시 살린다 */
function settleLostCatch() {
  const st = ui.catchState;
  if (!ui.catching || !st || isCatchOpen()) return null;
  ui.catchState = null;
  ui.catching = false;
  if (st.threw) return null; // 판정이 났다 — 쓴 기회
  return st.hold.refund(korGiveBack).then((ok) => { if (!ok) ui.catchMsg = CATCH_WHY.owed; refreshAfterCatch(); });
}

function catchBtnEl() {
  settleLostCatch();
  const n = korThrowsLeft();
  const box = el('div', 'kor-catch');
  if (n > 0) {
    const b = el('button', 'btn btn-primary kor-catch-btn', `🎯 국어 포켓몬 잡기 (몬스터볼 ${n}개)`);
    b.type = 'button';
    b.disabled = !!ui.catching;
    b.addEventListener('click', () => { runKorCatch().catch(() => {}); });
    box.appendChild(b);
  }
  if (ui.catchMsg) box.appendChild(el('p', 'kor-catch-msg', ui.catchMsg));
  return box.childNodes.length ? box : null;
}

/** 잡은 뒤(또는 못 열었을 때) 지금 화면을 다시 그린다 — 남은 기회 수가 바뀐다 */
function refreshAfterCatch() {
  if (!koreanVisible()) return;
  if (ui.read) renderQ();
  else if (anySession()) resumeSession();
  else renderList().catch(() => {});
}

export async function runKorCatch() {
  leaveKorean(); // 🎧 다시 듣던 소리는 잡기 창 밑에서 계속되지 않게 멈춘다 (Codex 57차 #7)
  await settleLostCatch(); // 남은 단추를 눌렀다 — 지난 창이 소식 없이 닫혔으면 먼저 정리
  if (ui.catching) return;
  ui.catching = true;
  ui.catchMsg = '';
  const done = () => { ui.catching = false; refreshAfterCatch(); };
  let pool = [];
  try { pool = await korPool(); } catch { pool = []; }
  if (!koreanVisible()) { ui.catching = false; return; } // 그 사이 나갔다 — 기회는 그대로(빼기 전)
  if (!pool.length) {
    let hasPics = false;
    try { hasPics = forSubject(await loadCharacters(), 'korean').length > 0; } catch { hasPics = false; }
    ui.catchMsg = CATCH_WHY[hasPics ? 'noavail' : 'nopics'];
    done();
    return;
  }
  let taken;
  try { taken = await korTakeThrow(); } catch { taken = { ok: false, why: 'save' }; }
  if (!taken || !taken.ok) { ui.catchMsg = taken && taken.why === 'none' ? '' : CATCH_WHY.save; done(); return; }
  const st = { threw: false, hold: holds.track() }; // 뺀 기회를 장부에 — 판정 전에 앱이 꺼져도 다음에 돌려준다 (Codex 49차 #1)
  if (!koreanVisible()) { await st.hold.refund(korGiveBack); ui.catching = false; return; } // 뺀 사이 나갔다 — 돌려준다
  if (isBattleOpen()) { await st.hold.refund(korGiveBack); done(); return; } // 뺀 사이 ⚔️ 배틀이 열렸다 — 겹쳐 열지 않고 돌려준다 (🔍 Codex 129차 #4)
  ui.catchState = st;
  try {
    openCatch({
      candidates: pickCharacters(pool, 4), subject: 'korean', xpGain: 0, coinGain: 0, levelInfo: getLevelInfo(), levelUp: 0,
      ballCounts: inventory(),
      // 판정이 나는 순간 쓴 기회 — 장부의 줄을 지운다(동기). 판정 전에 닫히면 attempt가 안 불려 돌려준다
      attempt: (id, opts) => { st.threw = true; st.hold.judged(); return catchAttempt(id, Math.random, opts); },
      // ★ 한 번도 안 던지고 닫았으면 기회를 돌려준다 — 화면을 띄우기 전에 이미 뺐다 (저장이 안 되면 장부에 남아 다음에)
      onDone: (r) => {
        if (ui.catchState === st) ui.catchState = null;
        if (r && r.threw === false && !st.threw) st.hold.refund(korGiveBack).then((ok) => { if (!ok) ui.catchMsg = CATCH_WHY.owed; }).finally(done);
        else done();
      },
    });
  } catch {
    if (ui.catchState === st) ui.catchState = null;
    const back = await st.hold.refund(korGiveBack);
    ui.catchMsg = back ? CATCH_WHY.error : CATCH_WHY.errorOwed;
    done();
  }
}

// ⏱️ 읽는 시계 (v258 📤 읽은 기록) — 글을 연 때부터 다 읽기까지 1초씩. ⏳ 시계와 같은 쉼 규칙: 앱을 내렸거나 · 국어 화면이 아니거나 ·
//   IDLE_SEC 넘게 아무것도 안 눌렀으면 안 센다 — 🎧 소리가 나오는 동안은 센다(듣는 동안은 누르지 않는다) · 저장 중·다 읽은 뒤는 멈춘다
let lastAct = 0;
let readTimer = null;
function tickRead() {
  const r = ui.read;
  if (!r || r.result || r.saving || r.qi >= r.card.qs.length) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  if (!koreanVisible()) return;
  if (!(r.ls && r.ls.playing) && Date.now() - lastAct > IDLE_SEC * 1000) return;
  r.sec += 1;
  // 🤔 두 줄 도움은 근거 찾기가 시작된 지 EV_PAIR_SEC초 뒤에 (v406) — 그 전에 잘못 EV_PAIR_AT번이었으면 시계가 그때에 닿을 때 좁힌다
  const q = r.card.qs[r.qi];
  const st = r.qs[r.qi];
  if (st && evFirstNow(q, st) && pairDue(st, r.sec)) {
    const p = evPair(q.ev, lineCount(r.card), st.evWrong, st.pairSide);
    if (p) { st.pair = p; renderQ(); bringNear(); } // 📰 줄이 많은 글은 두 줄이 화면 밖이면 데려온다 (v428 — 짧은 글은 bringNear가 안 움직인다)
  }
}

/** 배선 (app.main) — ← 과목 고르기 · 다른 창에서 별을 받고 돌아오면 도감을 다시 그린다 */
export function initKorean({ showView }) {
  if (ui.wired) return;
  ui.wired = true;
  ui.showView = showView; // 🖊️ 이 글로 생각해 보기 → 논술 화면 (v316)
  const back = $('btn-korean-back');
  if (back) back.addEventListener('click', () => showView('home'));
  // 🎧 앱을 내리면(다른 앱·화면 끔) 읽던 소리를 멈춘다 — 돌아오면 ▶ 다시 듣기
  document.addEventListener('visibilitychange', () => { if (document.hidden) leaveKorean(); else lastAct = Date.now(); });
  for (const ev of ['pointerdown', 'keydown', 'touchstart', 'wheel']) document.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true });
  if (readTimer === null) readTimer = setInterval(tickRead, 1000);
  onProfileReload(() => {
    const v = $('view-korean');
    if (v && !v.hidden && !ui.read && !anySession() && !ui.wview && !profileLoading()) renderList().catch(() => {});
  });
}
