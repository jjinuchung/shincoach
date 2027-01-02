// 🎣 학습 낚시터 — 앱에 잇기 (v366 · 2026-10-30 아버님 기본안 「물고기 16종 · 나머지 이대로」 → 장면 시안 「이대로」)
// 홈 화면 과목 카드 위 띠(🎒 대여행 띠 아래) → 저수지 창(fishview) · 규칙은 fishing.js · 그림은 fishart.js
// 문제: 🎒 대여행과 같은 「이미 배운 문제」 원천(journeyview.loadSources — 수학 이미 아는 칸(🐣·👑·📏 · 🌱 켜지면 6학년·중1 뺌 — v439) · 영어 뜻을 맞혀 본 단어 · 국어 배운 낱말 · 논술 해 본 주제)
//   · 과목마다 그날 차례(날·과목으로 섞은 줄)에서 그날 낸 수만큼 넘긴 자리 — 창을 다시 열어도 같은 문제가 처음부터 되풀이되지 않게
//   · 문제 하나하나는 안 적는다(대여행·배틀과 같다) — 과목마다 낸 수·맞힌 수만 그날 기록(daily fish…Q/Ok · 📤 🎣 줄)
// 과목 몫: 지난 7일(오늘 빼고) 과목 화면 시간·논술 한 날로 — 덜 한 과목이 더 자주(한 과목 10~50%) · 아이 화면엔 안 보임
// 하루 20분(⚙ 분 · 🔒 오늘 +10분): daily fishSec(병합 큰 쪽) · 다 쓰면 홈 띠가 「내일 또 와요」 — 남은 분 같은 셈은 아이 화면에 안 씀
// 도감·💰: xp.lakeCatch(저장된 프로필로 한 트랜잭션 — 별 하나에 💰1 · 새 종·🏅 월척 +5 · 하루 40)
// ★ 낚시 시간은 ⏳ 과목 시간·🎮 게임 판에 안 들어간다(홈 위에 뜬 창 — 과목 화면이 아님)
// v367 (2단계 기본안 「이대로」): 🌦️ 그날 날씨(fishing.weatherOf — 날짜로) · 📖 도감 창(낚시터 위 · 오늘 낚시가 끝난 날엔 홈 띠 「📖 도감」) ·
//   🐟 물고기 수학(fishmath.js — 수학 차례의 반쯤 · 배운 수학 개념이 없으면 전부 · 서로 다른 물고기 두 종 이상부터 · 기록은 수학 칸 + fishFmQ/fishFmOk)
// v368 (2단계 ② 원고 「이대로」): 🏞️ 강(저수지 도감 10종이면 열림 · 🗺️ 물가 · 마지막 물가에서 시작 · fishing.pick) · 🎒 채비 가게(xp.lakeBuy — 가방 items) ·
//   🐛 미끼 칩·🎣 낚싯대 색(xp.lakePick) · 강에서 낚은 마리 daily fishRiver(fishCatch 안의 몫)
// v369 (2단계 ③ 원고 「추천대로」): 🌊 바다 방파제(강 도감 6종이면 열림 · host.seaOpen · gearState.sea) · 바다에서 낚은 마리 daily fishSea
// v371 (아버님 「낚시하다가도 셀을 낚게 — 2% 정도」 → 기본안 「추천대로」): 🟢 지가르데 셀 — host.cellOk(zygarde.zygCanFish) · onCell(keepCell → xp.zygFind('fish')) ·
//   낚시 셀은 하루 하나(공부 끝 화면 셀 하루 3과 따로) · 📖 도감·💰·그날 낚은 마리에는 안 든다 · 시험용 `?nosw=1&cell=1`이면 입질마다 셀
// v378 (난이도 기본안 「추천대로」): 창이 문제마다 단계(fishing.stageLevel)를 넘긴다 → ask(subj, seed, lv) → 원천 make(key, seed, lv)(lakelevel.js 꼴 · 못 만들면 1단계 꼴) ·
//   🔶 영어 3단계(소리만)는 영어 목소리가 있는 기기에서만(lvFor) · 2·3단계로 낸 문제는 그날 fishLv2/3Q·Ok에도 · 시험용 `?nosw=1&star=5`면 입질마다 그 별
// v386 (진우 제안 → 기본안 「추천대로」 · 원고·시안 「이대로」): 🚤 배 낚시(바다 도감 6종이면 열림 · host.boatOpen · gearState.boat) · 배에서 낚은 마리 daily fishBoat ·
//   홈 띠 「○○에 가 볼까요?」는 마지막 물가가 배여도 🌬️ 바람 부는 날이면 바다
// v387 (낚시터 문제 손보기 기본안 「추천대로」): 🔁 다시 풀기 — redoPlan(지난 낚시 날·오늘 기록) → redoQueue → redoAsker가 물고기마다 첫 수학 차례에 같은 칸 문제 ·
//   답은 fishRedoKeys·fishRedoQ/Ok에 · 🎚️ 과목 단계 — subjectSteps로 그날 처음 열 때 정해 fishSteps에 적고 창에 steps·stepUp(오른 과목)을 넘긴다
// v392 (📐 다지기 기본안 「추천대로」): 🐟 물고기 수학 차례에 📐 다지기 문제 하루 세 번까지 — 연 때 수학 장부로 unitTurn · 답하면 mathprog.unitFishCommit(일지 한 줄 + 단계)
// v401 (🎟️ 손님 맞이 기본안 판 2 「이대로」): 🐠 단추에 손님이 기다리면 🔔(숫자 없음) · askFrom·asker에 차례 꼬리표(tag — 손님 맞이는 'aqua'로 낚시와 다른 줄) · fmNode·fmChart를 내보냄
// v418 (11-12 아버님 「낚시에서 나오는 수학 문제들을 주관식으로」 → 기본안 「추천대로」): ✍️ 수학은 숫자판으로 직접 쓰기 — 배운 칸은 계산 문제만(typedSrcs) ·
//   🐟 물고기 수학·📐 다지기는 답이 수인 꼴만(fishMathQ typed) · 숫자로 낼 문제가 하나도 없을 때만 보기 그대로 · ⚙ 「🔢 수학 숫자판」을 따름(mathPadOn) ·
//   답은 fishPadQ·Ok·Idk(수학 칸 안의 몫) · 🎒 대여행·🎟️ 손님 맞이는 그대로
// v419 (11-12 보상 길 점검 → 아버님 「추천대로」): 🥅 뜰채에서 숫자판 수학을 못 풀면 창이 다음도 수학(fishing.netOwe) — 배운 칸이면 ctx.again으로
//   같은 칸·다른 수(againMake · 다시 풀기 줄은 안 건드림) · 낸 수는 fishAgainQ(다시 열 때 차례 자리에서 뺀다)
// v477 (품질 점검 ④ 「추천대로」): 🎯 오늘의 대물 — 홈 띠 한 줄(fishing.bigHomeLine) · 창에 big·bigDone · 낚으면 그날 fishBig ·
//   ⚡ 챔질 손맛 onHook → fishHookN·fishHookFast · 🥅 써서 두 번 틀려 넘어감 onNetFree → fishNetFree (한 마리 문제 수는 fishing.STARS·chumOf)
import { holdHome } from './homefree.js';
import { openLake, isLakeOpen, openDexView, isDexOpen } from './fishview.js';
import { SUBJECTS, doneOf, subjectShares, dayLeftSec, FISH_DAY_Q, FISH_DAY_MIN, FISH_FM_Q, FISH_LV_Q, FISH_REDO_Q, FISH_PAD_Q, FISH_MATH_AT, FISH_TIP_Q, FISH_AGAIN_Q, FISH_PLACE, isletOpen, oceanOpen, workState, FISH_HOOK, FISH_NET_FREE, FISH_BIG, bigTargetOf, bigDone, bigHomeLine, fishMathKey, redoKey, redoPlan, redoQueue, qFingerprint, waitKey, subjectSteps, stepLines, okOfDay, WEATHER, weatherOf, dexRows, pickOf, riverOpen, seaOpen, boatOpen, boatRest, GEAR, hasGear, PLACE_KO } from './fishing.js';
import { fishMathQ, fishMathReady } from './fishmath.js';
import { helpTurn, helpKey, helpRows } from './lakehelp.js'; // 🤝 같이 풀기 (v486)
import { UNIT_DRILL, unitStage, unitFishToday, unitFishCommit, answerSecOf } from './mathprog.js';
import { lvFor } from './lakelevel.js';
import { orderOf } from './journey.js';
import { lakeCatch, lakeBuy, lakePick, lakeRaw, getProfileSnapshot, getPartner, getLook, nonsulDoneDayMap, profileReady, profileLoading, onProfileReload, zygMap, zygFind } from './xp.js';
import { lakeFriend, lakeMyth } from './xp.js'; // 🧸 (v482) · 🔮 (v484)
import { friendsReady, friendById, friendUrl, syncFriends } from './lakefriend.js';
import { friendRoll, palsOf, mythRoll, mythRows, FISH_MYTH } from './fishing.js';
import { zygCanFish, FISH_SRC } from './zygarde.js';
import { revealNote } from './zygview.js';
import { listDaily, getDaily, applyDailyDelta, getMath, updateMath } from './db.js';
import { avatarOf } from './avatar.js';
import { loadCharacters, characterUrl, artUrl, ensureArt } from './pokemon.js';
import { clockDay, limitConf } from './timelimit.js';
import { studySec } from './minigame.js'; // 🎟️ 그날 공부한 초 — 🎮 게임기 판·🐾 손님과 같은 셈 (v401)
import { dailyNow } from './gameview.js'; // 🎟️ 아직 저장 안 한 과목 초까지 (v401 — app.js가 이미 불러 둔 모듈)
import { waitingOf } from './aquatour.js'; // 🎟️ 아쿠아리움 손님 맞이 (v401 — 순수)

let cardBox = null;
const ui = { busy: false, src: null };
let yardBusy = false; // 🚢 조선소를 여는 중 (v498)

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const nz = (v) => Math.max(0, Math.floor(Number(v) || 0));

/** ⚙ 하루 낚시 분 (부모 설정 — timeLimitConf().fishMin · 비면 20) */
export function fishMinNow() {
  const c = (typeof limitConf === 'function' && limitConf()) || {};
  const m = Math.floor(Number(c.fishMin));
  return Number.isFinite(m) && m > 0 ? Math.min(120, m) : FISH_DAY_MIN;
}
/** 오늘 남은 낚시 초 (그날 기록으로) */
export function lakeLeft(daily) {
  return dayLeftSec(nz(daily && daily.fishSec), fishMinNow(), nz(daily && daily.fishBonus));
}

// ───────────── 홈 띠 ─────────────

/** 홈 화면 띠 — box는 index.html #home-lake (홈을 그릴 때마다 부른다) */
export async function mountLakeCard(box) {
  cardBox = box || cardBox;
  const b = cardBox;
  if (!b) return;
  if (profileLoading()) { b.hidden = true; profileReady().then(() => mountLakeCard(b)).catch(() => {}); return; }
  let d = null;
  try { d = await getDaily(clockDay()); } catch { d = null; }
  const left = lakeLeft(d);
  b.innerHTML = '';
  const done = left <= 0;
  const card = el(done ? 'div' : 'button', `lk-home${done ? ' is-closed' : ''}`);
  if (!done) { card.type = 'button'; card.addEventListener('click', () => { openLakeNow().catch(() => {}); }); }
  card.appendChild(el('span', 'lk-home-art', '🎣'));
  const body = el('span', 'lk-home-body');
  body.appendChild(el('b', 'lk-home-title', '학습 낚시터')); // 🎣는 왼쪽 그림 칸에
  const last = pickOf(getProfileSnapshot()).place;
  const where = PLACE_KO[last === 'boat' && boatRest(weatherOf(clockDay()).key) ? 'sea' : last] || PLACE_KO.lake; // 마지막에 간 물가 (v368) · 🌬️ 배가 쉬는 날은 바다 (v386)
  // 🎯 오늘의 대물 한 줄 (v477 — 날마다 바뀌는 다시 올 까닭 · 낚은 날은 「내일은 누가 올까?」) · 대물을 못 정하면 예전 줄
  const big = bigHomeLine(bigTargetOf(lakeRaw(), clockDay()), bigDone(lakeRaw(), clockDay()));
  body.appendChild(el('span', 'lk-home-sub', done ? '오늘 낚시는 끝 — 내일 또 와요' : big || (nz(d && d.fishSec) ? '물고기가 기다려요 — 이어서 낚아요' : `${where}에 가 볼까요? 맞힐수록 큰 물고기!`)));
  card.appendChild(body);
  // 오늘 낚시가 끝난 날에도 📖 도감은 볼 수 있다 (한 마리라도 낚았으면 · 🏞️ 강 칸은 열린 뒤에만 — v368)
  const caught = dexRows(lakeRaw()).some((r) => r.caught);
  if (done && caught) {
    const dx = el('button', 'lk-home-dex', '📖 도감');
    dx.type = 'button';
    dx.addEventListener('click', () => openLakeDex());
    card.appendChild(dx);
  }
  // 🐠 아쿠아리움 (v399) — 한 마리라도 낚았으면 낚시가 끝난 날에도 들어간다 · 띠 옆 단추(띠가 단추라 안에 못 넣는다)
  const row = el('div', 'lk-home-row');
  row.appendChild(card);
  if (caught) {
    const aq = el('button', 'lk-home-aq');
    aq.type = 'button';
    aq.appendChild(el('b', '', '🐠'));
    aq.appendChild(el('span', '', '아쿠아리움'));
    // 🎟️ 손님이 기다리면 🔔 하나 (v401 — 몇 무리인지는 쓰지 않는다)
    let bell = false;
    try { bell = waitingOf(getProfileSnapshot(), Date.now(), studySec(dailyNow())).waiting; } catch { bell = false; }
    if (bell) {
      aq.appendChild(el('span', 'lk-home-bell', '🔔'));
      aq.setAttribute('aria-label', '아쿠아리움 — 손님이 왔어요');
    }
    aq.addEventListener('click', () => { openAquaNow().catch(() => {}); });
    row.appendChild(aq);
  }
  // 🚢 조선소 (v498) — 배 낚시가 열린 뒤 · 낚시가 끝난 날에도 공사는 할 수 있다
  if (boatOpen(lakeRaw())) {
    const yd = el('button', 'lk-home-aq is-yard');
    yd.type = 'button';
    yd.appendChild(el('b', '', '🚢'));
    yd.appendChild(el('span', '', '조선소'));
    yd.addEventListener('click', () => openYardNow(null, left > 0));
    row.appendChild(yd);
  }
  b.appendChild(row);
  b.hidden = false;
}
onProfileReload(() => { if (cardBox && !isLakeOpen()) mountLakeCard(cardBox).catch(() => {}); });
/** 🐠 아쿠아리움 열기 (v399) — 그림 코드는 들어갈 때 받는다 · onClose는 낚시터가 시계를 되돌릴 때 */
export async function openAquaNow(onClose) {
  const m = await import('./aquaview.js');
  // 닫으면 홈 띠도 다시 — 🎟️ 손님을 맞이했으면 🔔를 내린다 (v401)
  m.openAqua({ onClose: () => { if (onClose) onClose(); if (cardBox && !isLakeOpen()) mountLakeCard(cardBox).catch(() => {}); } });
}
/**
 * 🚢 조선소 열기 (v498) — 화면 코드는 들어갈 때 받는다 · done(go) = 낚시터가 시계를 되돌릴 때(go = 새 배로 갈 물가) ·
 * 낚시터 없이 열었으면(홈 · 낚시 끝 화면) 새 배를 「타고 나가기」로 그 물가를 고르고 낚시터를 연다
 */
export function openYardNow(done, canSail) {
  const inLake = typeof done === 'function';
  if (!inLake && (ui.busy || yardBusy || isLakeOpen())) return Promise.resolve(); // 낚시터를 여는 중에 함께 누르면 두 창이 겹쳐 조선소 뒤에서 낚시 시간이 흐른다 (Codex 394차)
  yardBusy = true;
  let ended = false;
  const end = (go) => {
    if (ended) return;
    ended = true;
    if (inLake) { done(go); return; }
    if (cardBox && !isLakeOpen()) mountLakeCard(cardBox).catch(() => {});
    if (go) lakePick({ place: go }).then((r) => (r && r.ok ? r : lakePick({ place: go }))).then(() => openLakeNow()).catch(() => {}); // 저장이 한 번 안 되면 한 번 더
  };
  return import('./yardview.js').then((m) => m.openYard({ onClose: end, canSail: !!canSail })).catch(() => end(null)).finally(() => { yardBusy = false; }); // 못 열었으면 낚시터 시계를 되돌린다
}
/** 📖 도감 창만 (홈 띠에서) */
export function openLakeDex() {
  if (isDexOpen()) return;
  openDexView(dexRows(lakeRaw()), { friends: friendDex(), myths: mythRows(lakeRaw()), open: { islet: isletOpen(lakeRaw()), ocean: oceanOpen(lakeRaw()) } });
}

// ───────────── 창 열기 ─────────────

/** 지난 7일 → 그날 과목 몫 (낼 문제가 있는 과목만) */
export function sharesOf(days, nsDayMap, today, avail) {
  const nsDays = Object.keys(nsDayMap || {}).filter((k) => Number(k) > 0).map((k) => new Date(Number(k) * 86400000).toISOString().slice(0, 10));
  return subjectShares(doneOf(days, nsDays, today), avail);
}
/**
 * 그 과목의 다음 문제 — 그날 차례(날·과목으로 섞은 줄)의 at 자리부터 (journey.orderOf와 같은 줄 만들기) → { q, step }
 * step = 실제로 본 자리 수(못 만든 자리까지) — 부르는 쪽이 at을 그만큼 넘긴다(Codex 170차 — 못 만든 자리를 안 넘겨 같은 문제가 두 번 나오거나 그 과목이 영영 빠지던 것) · 12자리까지 보고 못 만들면 q는 null
 * lv = 단계(v378 — 원천 make가 그 단계 꼴을 만들고, 못 만들면 1단계 꼴 · 🎒 대여행은 lv 없이 부른다)
 */
export function askFrom(src, subj, today, at, seed, lv = 1, tag = 'lake', max = 12) {
  if (!src || !Array.isArray(src.keys) || !src.keys.length) return { q: null, step: 0 };
  const keys = orderOf(src.keys, `${tag}:${today}`, subj);
  const look = Math.min(keys.length, max); // max — ✍️ 직접 쓰기 수학은 한 바퀴 다(숫자로 못 내는 칸이 앞에 몰려도 보기로 돌아가지 않게 · v418 Codex 221차 P2-4)
  for (let t = 0; t < look; t++) {
    let q = null;
    try { q = src.make(keys[(nz(at) + t) % keys.length], (seed + t * 7919) >>> 0, lv); } catch { q = null; }
    if (q && Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.filter((c) => c.ok).length === 1) return { q, step: t + 1 };
  }
  return { q: null, step: look };
}
/**
 * 창을 열 때 과목마다 「배운 문제」 차례 자리 — 그날 낸 수에서 시작 · 수학은 그 가운데 🐟 물고기 수학·🔁 다시 풀기(v387)로 낸 수를 뺀다
 * (Codex 171차 — 물고기 수학까지 세면 다시 열 때 배운 문제 차례가 그만큼 더 넘어갔다 · 다시 풀기도 차례 줄 밖에서 낸다)
 */
export function startOf(d) {
  return Object.fromEntries(SUBJECTS.map((s) => {
    // 🔁 뜰채 한 번 더(v419)도 차례 줄 밖에서 낸다
    const asked = Math.max(0, nz(d && d[FISH_DAY_Q[s][0]]) - (s === 'math' ? nz(d && d[FISH_FM_Q[0]]) + nz(d && d[FISH_REDO_Q[0]]) + nz(d && d[FISH_AGAIN_Q]) + helpRows(d && d.fishHelpKeys).filter((r) => r.kind !== 'c').length : 0)); // 💪·🔁 확인(v486)도 차례 줄 밖
    // ✍️ 수학은 차례 줄에서 실제로 넘긴 자리(fishMathAt — 숫자로 못 내 건너뛴 칸까지 · v418 Codex 221차 P2-3)가 더 크면 그 뒤부터
    return [s, s === 'math' ? Math.max(asked, nz(d && d[FISH_MATH_AT])) : asked];
  }));
}
/**
 * 🔁 다시 풀기 문제 만들기 (v387) — 같은 칸·같은 단계로 씨앗만 바꿔 · 틀린 그 문제 글의 지문(avoid = qFingerprint)과 같으면 다음 씨앗 · 6번 안에 못 만들면 null
 * → 문제 + redo { id, step } (창이 카드 머리를 바꾸고, 답이 오면 fishRedoKeys에 적는다)
 */
export function redoMake(src, r, seed) {
  if (!src || typeof src.make !== 'function' || !r || !r.id) return null;
  for (let t = 0; t < 6; t++) {
    let q = null;
    try { q = src.make(r.id, ((Number(seed) || 0) + 104729 + t * 7919) >>> 0, r.lv || 1); } catch { q = null; }
    if (!q || !Array.isArray(q.choices) || q.choices.length < 2 || q.choices.filter((c) => c.ok).length !== 1) continue;
    if (r.avoid && qFingerprint(q.qk) === r.avoid) continue;
    return { ...q, redo: { id: r.id, step: r.step } };
  }
  return null;
}
/**
 * 창이 쓰는 문제 내기에 🔁 다시 풀기를 끼움 (v387) — base(subj, seed, lv) · mathSrc = 「이미 배운 수학」 원천 · rq = redoQueue
 * ctx.fish(지금 물고기 번호)를 rq에 알리고, 수학 차례면 그 물고기의 첫 수학 차례에 한 번 다시 풀기 · 못 만들면 보통 문제 ·
 * alive()가 거짓이면(창을 연 뒤 자정이 지남 — Codex 190차 #5) 다시 풀기 없이 보통 문제만 (새 날 계획은 다시 열 때)
 */
/**
 * 🥅 뜰채에서 못 푼 숫자판 수학 → 같은 칸·다른 수 (v419) — again = { id: 'm:칸', lv, qk(못 푼 문제 글) } · 같은 글이면 다음 씨앗 ·
 * 🔁 다시 풀기 표시(redo) 없이 again: 1(카드 머리 「숫자만 바꿔 한 번 더」 · fishAgainQ) · 칸이 이상하거나 못 만들면 null
 */
export function againMake(src, again, seed) {
  const m = /^m:([A-Za-z0-9_.-]{1,40})$/.exec(String((again && again.id) || ''));
  if (!m) return null;
  const q = redoMake(src, { id: m[1], lv: again.lv, avoid: qFingerprint(again.qk) }, seed);
  if (!q) return null;
  const out = { ...q, again: 1 };
  delete out.redo;
  return out;
}
/**
 * 🤝 같이 풀기·바로 혼자·확인 문제 만들기 (v486) — h = helpTurn.take의 것 · 숫자판 문제이고 풀이 줄이 있어야 · 지난 문제(avoid 지문)와 다른 수로 ·
 * 바로 혼자(tk)는 같은 꼴을 먼저(HELP_TRY번 안에 없으면 다른 꼴) · 못 만들면 null → 문제 + help { id, kind }
 */
const HELP_TRY = 60;
export function helpMake(src, h, seed) {
  if (!src || typeof src.make !== 'function' || !h || !h.id) return null;
  let other = null;
  for (let t = 0; t < HELP_TRY; t++) {
    let q = null;
    try { q = src.make(h.id, ((Number(seed) || 0) + 15485863 + t * 7919) >>> 0, 1); } catch { q = null; }
    if (!q || !q.pad || !Array.isArray(q.steps) || !q.steps.length || !Array.isArray(q.choices) || q.choices.filter((c) => c.ok).length !== 1) { if (t >= 5 && !other) return null; continue; }
    if (h.avoid && qFingerprint(q.qk) === h.avoid) continue;
    const out = { ...q, help: { id: h.id, kind: h.kind } };
    if (!h.tk || qFingerprint(q.tk) === h.tk) return out;
    other = other || out;
  }
  return other;
}
/** 🤝 길에 있거나 쉬는 칸은 보통 문제에서 건너뜀 (v486) — 차례 줄(keys)은 그대로 두고 make만 null로(askFrom이 다음 칸으로) */
export function helpSrcs(srcs, ht) {
  const m = srcs && srcs.math;
  if (!ht || !m || typeof m.make !== 'function') return srcs;
  return { ...srcs, math: { ...m, make: (id, ...rest) => (ht.off(id) ? null : m.make(id, ...rest)) } };
}
export function redoAsker(base, mathSrc, rq, alive = () => true, ht = null) {
  return (subj, seed, lv = 1, ctx = {}) => {
    if (rq && ctx && ctx.fish !== undefined) rq.at(ctx.fish);
    // 🥅 뜰채에서 못 푼 칸을 숫자만 바꿔 (v419) — 다시 풀기 줄(rq)은 꺼내지 않는다
    // (🤝 길에 든 칸은 뜰채 한 번 더로도 안 낸다 — 다른 수학으로 · v486 Codex 361)
    if (subj === 'math' && ctx && ctx.again && mathSrc && !(ht && ht.off(String(ctx.again.id || '').slice(2)))) {
      const q = againMake(mathSrc, ctx.again, seed);
      if (q) return q;
    }
    // 🤝 같이 풀기·💪 바로 혼자·🔁 사흘 뒤 확인이 먼저 (v486) — 못 만드는 칸은 빼고 다음 칸
    if (subj === 'math' && ht && mathSrc) {
      for (let i = 0; i < 20; i++) {
        const h = ht.take(ctx && ctx.fish, !alive()); // 자정을 넘겼으면 바로 혼자만
        if (!h) break;
        const q = helpMake(mathSrc, h, seed);
        if (q) return q;
        ht.bad(h.id);
      }
    }
    if (subj === 'math' && rq && mathSrc && alive()) {
      const r = rq.take();
      const q = r && !(ht && ht.off(r.id)) ? redoMake(mathSrc, r, seed) : null; // 🤝 길에 든 칸은 다시 풀기로 또 안 낸다 (v486)
      if (q) return q;
    }
    return base(subj, seed, lv);
  };
}
/**
 * 창이 쓰는 문제 내기 (subj, seed, lv) → 문제 | null — 과목마다 자리(start = startOf)에서 askFrom이 본 만큼(못 만든 자리까지) 넘긴다 ·
 * onStep(subj, step) = 넘긴 자리 수 (🎟️ 손님 맞이는 단계가 낮아 버린 문제까지 적어 두고 다시 열 때 그 뒤부터 — Codex 203차 · 낚시터는 안 씀)
 */
export function asker(srcs, day, start, tag = 'lake', onStep = null, wide = []) {
  const at = { ...(start || {}) };
  return (subj, seed, lv = 1) => {
    const r = askFrom(srcs && srcs[subj], subj, day, nz(at[subj]), seed, lv, tag, wide.includes(subj) ? Infinity : 12);
    at[subj] = nz(at[subj]) + r.step;
    if (onStep && r.step) { try { onStep(subj, r.step); } catch { /* 무시 */ } }
    return r.q;
  };
}
/**
 * 하루 기록 쓰기 차례 — 하나씩 차례로(겹쳐 보내 두 번 세지 않게) · 못 쓴 증분은 남겨 두었다 다음에 함께(Codex 170차 — 한 번 실패하면 그 시간이 빠지던 것) ·
 * 날은 쓰는 순간의 날(자정을 넘기면 오늘 칸에 — 💰와 같은 날) · write(date, delta) · dayFn() · flush()는 지금까지 보낸 것이 끝날 때
 */
export function dailyQueue(write, dayFn, retryMs = 4000) {
  const pend = {};
  let chain = Promise.resolve();
  let retry = 0;
  const run = async () => {
    const keys = Object.keys(pend);
    if (!keys.length) return;
    const out = {};
    for (const k of keys) { out[k] = pend[k]; delete pend[k]; }
    try { await write(dayFn(), out); } catch {
      for (const k of keys) pend[k] = (pend[k] || 0) + out[k];
      if (!retry && retryMs > 0) retry = setTimeout(() => { retry = 0; flush(); }, retryMs);
    }
  };
  const flush = () => { chain = chain.then(run, run); return chain; };
  const put = (delta) => {
    for (const [k, v] of Object.entries(delta || {})) { const n = nz(v); if (n) pend[k] = (pend[k] || 0) + n; }
    return flush();
  };
  return { put, flush, pending: () => ({ ...pend }) };
}
/**
 * 수학 차례에 🐟 물고기 수학 섞기 (v367) — base(subj, seed) = 「이미 배운 문제」 asker · fm(seed, avoid) → 물고기 수학 문제 | null
 * 수학이면 번갈아(배운 문제 → 물고기 → 배운 문제 …) — 반쯤 · 한쪽이 못 내면 다른 쪽(배운 수학 개념이 없으면 물고기 수학만) · 수학이 아니면 base 그대로
 * 물고기 수학은 바로 앞과 다른 꼴부터 · lv(v378 단계)는 양쪽에 그대로 넘긴다
 */
export function mathMix(base, fm) {
  let turn = 0;
  let last = '';
  return (subj, seed, lv = 1) => {
    if (subj !== 'math') return base(subj, seed, lv);
    const fish = () => { const q = fm(seed, last, lv); if (q) last = q.kind || ''; return q; };
    return turn++ % 2 === 1 ? fish() || base(subj, seed, lv) : base(subj, seed, lv) || fish();
  };
}
/**
 * 📐 다지기 차례 (v392) — 창을 연 때의 수학 장부 m으로 (못 읽었으면 다지기 없이) · now() = fishMathQ의 ud · answered() 답 하나 · kept(m) 저장된 새 장부 ·
 * alive()가 거짓이면(자정을 넘김) 그날 몫을 모르니 내지 않는다
 */
export function unitTurn(m, today, alive = () => true) {
  let stage = m ? unitStage(m) : 0;
  let left = Math.max(0, UNIT_DRILL.fishDay - unitFishToday(m, today));
  return {
    now: () => ({ stage, ask: left > 0 && alive() }),
    answered: () => { left = Math.max(0, left - 1); },
    kept: (next) => { stage = unitStage(next); },
  };
}
/** 🔊 영어 목소리가 있는 기기인가 (v378 영어 3단계 — 소리만 듣는 문제) · 목소리 목록이 아직 안 왔거나 못 읽으면 false(2단계로) */
export function canListen() {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    return window.speechSynthesis.getVoices().some((v) => /^en/i.test(String(v && v.lang)));
  } catch { return false; }
}
/** ⚙ 「🔢 수학 숫자판」 — 기본 켬 · 수학 과목(math.js padOn)과 같은 스위치(기기별) — 낚시터 수학도 따른다 (v418) */
export function mathPadOn() {
  try { return (JSON.parse(localStorage.getItem('shincoach.settings') || '{}') || {}).mathPad !== false; } catch { return true; }
}
/** ✍️ 배운 수학 원천을 직접 쓰기 꼴로 (v418) — make에 { typed: true }(숫자판으로 받을 계산 문제만) · 다른 과목은 그대로 */
export function typedSrcs(srcs) {
  const m = srcs && srcs.math;
  if (!m || typeof m.make !== 'function') return srcs;
  return { ...srcs, math: { ...m, make: (id, seed, lv) => m.make(id, seed, lv, { typed: true }) } };
}
/** ✍️ 직접 쓰기 먼저 (v418) — 수학인데 숫자로 낼 문제가 하나도 없으면 그때만 보기 그대로(plain · 수학 차례가 비지 않게) · 다른 과목은 inner 그대로 */
export function typedFirst(inner, plain) {
  return (subj, seed, lv) => inner(subj, seed, lv) || (plain && subj === 'math' ? plain(subj, seed, lv) : null);
}
/** 그날 ✍️ 직접 쓰기 칸 증분 (v418) — 숫자판으로 답한 수학만(a.how 'typed' 확인 · 'idk' 🤷 모르겠어요) · 아니면 {} */
export function padDelta(subj, ok, a) {
  const how = a && a.how;
  if (subj !== 'math' || (how !== 'typed' && how !== 'idk')) return {};
  if (a.tip) return { [FISH_TIP_Q[0]]: 1, [FISH_TIP_Q[1]]: ok ? 1 : 0 }; // 💡 푸는 법을 보고 쓴 답은 따로 (v486)
  return { [FISH_PAD_Q[0]]: 1, [FISH_PAD_Q[1]]: ok ? 1 : 0, ...(how === 'idk' ? { [FISH_PAD_Q[2]]: 1 } : {}) };
}
/** 그날 단계별 칸 증분 (v378) — 2·3단계로 실제 낸 문제만 · 1단계·단계 모름은 {} */
export function lvDelta(q, ok) {
  const f = q && Object.prototype.hasOwnProperty.call(FISH_LV_Q, q.lv) ? FISH_LV_Q[q.lv] : null;
  return f ? { [f[0]]: 1, [f[1]]: ok ? 1 : 0 } : {};
}
const svgNS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs, text) {
  const e = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}
/** 📊 물고기 수학 막대그래프 (SVG) — 눈금 한 칸 = chart.unit마리 · 칸마다 글자(칸이 많으면 두 칸마다) */
export function fmChart(chart) {
  const bars = chart.bars;
  const unit = chart.unit || 1;
  const ticks = Math.ceil(Math.max(...bars.map((b) => b.v)) / unit) + 1;
  const W = 300;
  const H = 200;
  const x0 = 40;
  const y0 = 164;
  const yTop = 18;
  const step = (y0 - yTop) / ticks;
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lk-chart', role: 'img', 'aria-label': `막대그래프 — ${bars.map((b) => `${b.ko} ${b.v}마리`).join(', ')}` });
  svg.appendChild(sv('text', { x: 4, y: 12, class: 'lk-chart-axis' }, '(마리)'));
  for (let t = 0; t <= ticks; t++) {
    const y = y0 - t * step;
    const lab = ticks <= 12 || t % 2 === 0;
    svg.appendChild(sv('line', { x1: x0, y1: y, x2: W - 8, y2: y, class: lab ? 'lk-chart-grid is-major' : 'lk-chart-grid' }));
    if (lab) svg.appendChild(sv('text', { x: x0 - 6, y: y + 4, 'text-anchor': 'end', class: 'lk-chart-axis' }, String(t * unit)));
  }
  const slot = (W - 8 - x0) / bars.length;
  bars.forEach((b, i) => {
    const bw = Math.min(46, slot * 0.55);
    const x = x0 + slot * i + (slot - bw) / 2;
    const h = (b.v / unit) * step;
    svg.appendChild(sv('rect', { x, y: y0 - h, width: bw, height: h, rx: 3, class: 'lk-chart-bar' }));
    svg.appendChild(sv('text', { x: x + bw / 2, y: y0 + 18, 'text-anchor': 'middle', class: 'lk-chart-name' }, b.ko));
  });
  svg.appendChild(sv('line', { x1: x0, y1: y0, x2: W - 8, y2: y0, class: 'lk-chart-base' }));
  return svg;
}
/** 🐟 물고기 수학 카드 몸통 — 📖 도감 기록 칩 · 물음 · 막대그래프 (💡 도움말은 카드의 tip 줄) */
export function fmNode(q) {
  const box = el('div', 'lk-fm');
  if (q.facts && q.facts.length) {
    const fs = el('div', 'lk-fm-facts');
    for (const f of q.facts) fs.appendChild(el('span', 'lk-fm-fact', `📖 ${f}`));
    box.appendChild(fs);
  }
  if (q.chart) box.appendChild(fmChart(q.chart));
  box.appendChild(el('div', '', q.text));
  return box;
}
/** 🐟 한 마리를 도감에 — 저장된 뒤에만 그날 낚은 마리 +1(강이면 fishRiver · 바다면 fishSea · 배면 fishBoat도) · 못 적으면 { ok:false }(화면이 「🔁 다시 적기」) · seaOpened = 🌊 바다가 열렸다(v369) · opened = 🏞️ 강이 열렸다(v368) · boatOpened = 🚤 배 낚시가 열렸다(v386) */
export async function keepCatch(f, put, catchFn = lakeCatch) {
  let r = null;
  try { r = await catchFn({ key: f.key, cm: f.cm }); } catch { r = null; }
  if (!r || !r.ok) return { ok: false, why: (r && r.why) || 'save' };
  put({ fishCatch: 1, ...(Object.prototype.hasOwnProperty.call(FISH_PLACE, f.place) ? { [FISH_PLACE[f.place]]: 1 } : {}), ...(r.big ? { [FISH_BIG]: 1 } : {}) });
  return { ok: true, first: !!r.first, best: !!r.best, coins: nz(r.coins), ...(r.big ? { big: true } : {}), ...(r.opened ? { opened: true } : {}), ...(r.seaOpened ? { seaOpened: true } : {}), ...(r.boatOpened ? { boatOpened: true } : {}) };
}
/**
 * 🟢 낚은 지가르데 셀을 큐브에 (v371) — xp.zygFind('fish') 한 트랜잭션(두 창이 같이 낚아도 하루 하나) ·
 * → { ok, found, cells, note? } · 못 넣었으면 { ok:false, why } (why 'save'면 화면이 🔁 · 'day'·'full'이면 셀이 물속으로) · 그날 낚은 마리(fishCatch)에는 안 셈
 */
export async function keepCell(findFn = zygFind, noteFn = revealNote) {
  let r = null;
  try { r = await findFn(FISH_SRC); } catch { r = null; }
  if (!r || !r.ok) return { ok: false, why: (r && r.why) || 'save' };
  let note = null;
  try { note = r.ev ? noteFn(r) : null; } catch { note = null; }
  return { ok: true, found: r.found === 'core' ? 'core' : 'cell', cells: nz(r.cells), ...(note ? { note } : {}) };
}
/** 시험용 `?nosw=1&star=5` — 입질마다 그 별 물고기 (v378 · nosw 없이는 안 먹는다 · 없으면 0) */
function testStar() {
  try {
    const s = String((typeof location !== 'undefined' && location.search) || '');
    const m = /[?&]star=([1-5])\b/.exec(s);
    return /[?&]nosw=1/.test(s) && m ? Number(m[1]) : 0;
  } catch { return 0; }
}
/** 시험용 `?nosw=1&cell=1` — 입질마다 셀 (v371 · nosw 없이는 안 먹는다) */
/** 시험용 `?nosw=1&friend=1` — 입질마다 친구 (하루 한 번은 그대로 · v482) */
function testFriendOdds() {
  try {
    const s = String((typeof location !== 'undefined' && location.search) || '');
    return /[?&]nosw=1/.test(s) && /[?&]friend=1\b/.test(s) ? 1 : undefined;
  } catch { return undefined; }
}
/** 📖 도감 아래 「만난 친구」 줄 (사진까지 있는 만난 친구만 · v482) */
export function friendDex(raw = lakeRaw()) {
  const p = palsOf(raw && raw.pals);
  return friendsReady().filter((f) => Object.prototype.hasOwnProperty.call(p, f.id)).map((f) => ({ ko: f.ko, url: friendUrl(f.id), d: p[f.id].d }));
}
/** 시험용 `?nosw=1&myth=1` — 던질 때마다 신비한 생물(맞힌 수도 안 봄 · 하루 한 마리는 그대로 · v484) */
function testMyth() {
  try {
    const s = String((typeof location !== 'undefined' && location.search) || '');
    return /[?&]nosw=1/.test(s) && /[?&]myth=1\b/.test(s);
  } catch { return false; }
}
function testCellOdds() {
  try {
    const s = String((typeof location !== 'undefined' && location.search) || '');
    return /[?&]nosw=1/.test(s) && /[?&]cell=1\b/.test(s) ? 1 : undefined;
  } catch { return undefined; }
}
/** 🎒 채비 가게 상태 (그리기용 · 지금 프로필) — { coins, owned: { id: true }, pick, made, river, sea, boat } · river·sea·boat = 🏞️ 강·🌊 바다·🚤 배가 열렸나(다른 창에서 열려도 · Codex 172차 · v369 · v386) */
export function gearState(p = getProfileSnapshot()) {
  return {
    coins: nz(p && p.coins),
    owned: Object.fromEntries(GEAR.map((g) => [g.id, hasGear(p, g.id)])),
    pick: pickOf(p),
    made: !!avatarOf(p).made,
    river: riverOpen(p && p.fishing),
    sea: seaOpen(p && p.fishing),
    boat: boatOpen(p && p.fishing),
    islet: isletOpen(p && p.fishing), // 🛳️🚢 (v498)
    ocean: oceanOpen(p && p.fishing),
  };
}

function say(word) {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  } catch { /* 소리 없이 */ }
}
/** 파트너 그림 — 🌈 이로치·🟢 지가르데 모습이 먼저 (홈 화면 파트너와 같은 규칙) · 아직 안 받은 그림이면 받아 온다(못 받으면 파트너 없이) */
async function partnerUrl() {
  const id = getPartner();
  if (!id) return null;
  const look = getLook(id);
  const have = (look && (look.formUrl || look.shinyUrl)) || characterUrl(id) || artUrl(id);
  if (have) return have;
  try { return (await ensureArt(id)) || null; } catch { return null; }
}

/** 헤드리스 시험용 날씨 — `?nosw=1&wx=rain`일 때만 (🎒 대여행 devQ·낚시터 __lakeQ와 같은 꼴 · 보통 주소에선 늘 null) */
function testWeather() {
  try {
    const s = location.search;
    if (!/[?&]nosw=1/.test(s)) return null;
    const m = /[?&]wx=(sun|cloud|rain|wind)\b/.exec(s);
    return m ? WEATHER.find((w) => w.key === m[1]) || null : null;
  } catch { return null; }
}
/** 🎣 낚시터 열기 — 문제 원천·지난 7일·오늘 기록을 읽고 창을 띄운다 */
export async function openLakeNow() {
  if (ui.busy || yardBusy || isLakeOpen()) return;
  ui.busy = true;
  const ready = holdHome(); // 준비하는 사이 🏆·❄️ 창이 저절로 뜨지 않게 (v490)
  const sub = cardBox && cardBox.querySelector('.lk-home-sub');
  if (sub) sub.textContent = '낚시 가방을 싸는 중…';
  try {
    await profileReady();
    const [{ loadSources }] = await Promise.all([import('./journeyview.js'), loadCharacters().catch(() => null)]);
    ui.src = await loadSources();
    const today = clockDay();
    let days = [];
    try { days = await listDaily(); } catch { days = []; }
    const d = days.find((x) => x && x.date === today) || null;
    // 수학은 「이미 배운 개념」이 없어도 🐟 물고기 수학(서로 다른 물고기 두 종 이상)이 있으면 낸다
    const fmOk = fishMathReady(lakeRaw());
    const avail = SUBJECTS.filter((s) => (ui.src && ui.src[s]) || (s === 'math' && fmOk));
    if (!avail.length) {
      if (sub) sub.textContent = '아직 낚시터에서 낼 문제가 없어요 — 공부를 조금 더 하고 와요';
      return;
    }
    const start = startOf(d); // 과목마다 배운 문제 차례 자리 — 그날 낸 수에서 (수학은 물고기 수학 수를 빼고)
    let sentSec = nz(d && d.fishSec); // 쓰기 차례에 넘긴 낚시 초(창이 센 오늘 합)
    const firstToday = !sentSec;
    const day = today; // 문제 차례 줄은 연 날로 · 기록은 쓰는 순간의 날로(dailyQueue)
    const log = dailyQueue(applyDailyDelta, clockDay);
    // ✍️ 배운 수학 차례 자리(fishMathAt)를 연 때 자리에 맞춘다 — 그 뒤로는 넘긴 만큼 더한다(atStep) · 다시 열면 startOf가 그 뒤부터 (v418 Codex 221차 P2-3)
    const atGap = start.math - nz(d && d[FISH_MATH_AT]);
    if (atGap > 0) log.put({ [FISH_MATH_AT]: atGap });
    const mathKeys = new Set((ui.src && ui.src.math && Array.isArray(ui.src.math.keys)) ? ui.src.math.keys : []); // 🌱·🥚로 거른 칸은 다시 풀기에도 안 낸다 (v439)
    const ht = mathKeys.size ? helpTurn(days, today, mathKeys, mathPadOn()) : null; // 🤝 같이 풀기 (v486 — 숫자판일 때만 내고, 꺼도 쉬는 칸은 쉰다)
    const redoKeys = ht ? new Set([...mathKeys].filter((id) => !ht.off(id) && !ht.recent(id))) : mathKeys; // 같이 풀어 본 칸의 옛 빚은 안 낸다
    const rq = redoQueue(redoPlan(days, today, redoKeys)); // 🔁 지난 낚시 날 몫 → 오늘 앞 창에서 틀린 칸 (v387)
    const alive = () => clockDay() === today; // 창을 연 뒤 자정이 지나면 다시 풀기를 멈춤 (Codex 190차 #5 — 새 날 계획은 다시 열 때)
    const stp = subjectSteps(days, today); // 🎚️ 오늘 과목 단계 — 처음 연 때만 적는다 (v387)
    if (stp.write.length) applyDailyDelta(today, { fishSteps: stp.write }).catch(() => {});
    let stepDay = today; // 자정을 넘겨 답하면 새 날에도 지금 단계를 한 번 적는다 (#5)
    const ut = unitTurn(await getMath().catch(() => null), today, alive); // 📐 다지기 (v392)
    /** 🤝 한 줄 적기 + 이 창의 차례에도 (v486) */
    const noteHelp = (q, kind, ok, stuck) => {
      if (!q || !q.help) return;
      const at = Date.now();
      const fp = qFingerprint(q.qk);
      const tk = kind === 'c' ? qFingerprint(q.tk) : '';
      const hk = helpKey(q.help.id, kind, ok, stuck, fp, at, Math.random, tk);
      if (hk) applyDailyDelta(clockDay(), { fishHelpKeys: [hk] }).catch(() => {});
      if (ht) ht.event({ id: q.help.id, kind, ok, line: stuck, fp, at, tk });
    };
    const pk = pickOf(getProfileSnapshot());
    syncFriends().catch(() => {}); // 🧸 낚시터를 열 때도 받기 (10분에 한 번 · 실패했으면 바로 다시 — Codex 353 P2-2)
    openLake({
      look: avatarOf(getProfileSnapshot()).look,
      partnerUrl: await partnerUrl(),
      place: pk.place, // 🏞️ 마지막에 간 물가 (v368)
      riverOpen: riverOpen(lakeRaw()),
      seaOpen: seaOpen(lakeRaw()), // 🌊 (v369)
      boatOpen: boatOpen(lakeRaw()), // 🚤 (v386)
      isletOpen: isletOpen(lakeRaw()), // 🛳️ 섬 둘레 바다 · 🚢 먼 큰 바다 (v498)
      oceanOpen: oceanOpen(lakeRaw()),
      yard: (done) => { openYardNow(done, true); }, // 🔨 조선소 (v498)
      yardEnd: () => { openYardNow(null, false); }, // 낚시가 끝난 화면에서 (낚시터는 닫힘)
      yardOk: () => workState(lakeRaw(), clockDay()) === 'ok',
      pick: pk,
      gear: () => gearState(),
      aqua: (done) => { openAquaNow(done).catch(() => { done(); }); },
      buyGear: (id) => lakeBuy(id),
      onPick: (want) => lakePick(want),
      lookNow: () => avatarOf(getProfileSnapshot()).look, // 낚시 모자·조끼를 산 뒤 새 차림
      shares: sharesOf(days, nonsulDoneDayMap(), today, avail), // 🖊️ 논술 한 날 = 생활·📰 신문 어느 쪽이든 (v428)
      steps: stp.steps, // 🎚️ 과목 단계 (v387 — 창이 물고기 단계에 더한다)
      stepUp: stp.up, // 오늘 오른 과목 — 열 때 한 줄
      ask: (() => {
        // ✍️ 수학은 숫자판으로 직접 쓰기 (v418 — ⚙ 「🔢 수학 숫자판」을 따른다) · 숫자로 낼 수학 문제가 하나도 없을 때만 보기 그대로(plain)
        const typed = mathPadOn();
        const fm = (only) => (seed, avoid, lv) => {
          const q = fishMathQ(lakeRaw(), seed, avoid, lv, ut.now(), only);
          return q ? { ...q, qNode: () => fmNode(q) } : null;
        };
        const srcs = typed ? typedSrcs(ui.src) : ui.src;
        const line = helpSrcs(srcs, ht); // 🤝 길에 있는 칸은 보통 차례에서 건너뜀 (v486)
        // 수학은 넘긴 자리를 그날 칸에(자정 뒤엔 안 적음) · 직접 쓰기면 수학 차례 줄을 한 바퀴 다 본다(wide)
        const atStep = (subj, step) => { if (subj === 'math' && alive()) log.put({ [FISH_MATH_AT]: step }); };
        const inner = mathMix(asker(line, day, start, 'lake', atStep, typed ? ['math'] : []), fm(typed));
        const plain = typed ? mathMix(asker(helpSrcs({ math: ui.src && ui.src.math }, ht), day, start), fm(false)) : null;
        const base = typedFirst(inner, plain);
        // 🔶 소리만 문제는 영어 목소리가 있을 때만 (v378) · 🔁 물고기마다 첫 수학 차례에 다시 풀기 (v387 — 직접 쓰기면 다시 풀기도)
        return redoAsker((subj, seed, lv) => base(subj, seed, lvFor(subj, lv, { listen: canListen() })), srcs && srcs.math, rq, alive, ht);
      })(),
      forceStar: testStar(),
      weather: testWeather() || weatherOf(today),
      weatherNow: () => testWeather() || weatherOf(clockDay()), // 창을 켜 둔 채 새날이 되면 (v477 Codex 346 P2-4)
      big: bigTargetOf(lakeRaw(), today), // 🎯 오늘의 대물 (v477 — 연 날로 · 그날 앞 도감으로 정해 낚아도 안 바뀜)
      bigDone: bigDone(lakeRaw(), today),
      bigNow: () => ({ big: bigTargetOf(lakeRaw(), clockDay()), done: bigDone(lakeRaw(), clockDay()) }), // 창을 켜 둔 채 새날이 되면 (v477)
      onHook: (deep) => log.put({ [FISH_HOOK[0]]: 1, [FISH_HOOK[1]]: deep ? 1 : 0 }), // ⚡ 챔질 손맛 (v477)
      onNetFree: () => log.put({ [FISH_NET_FREE]: 1 }), // 🥅 써서 두 번 틀려 넘어감 (v477)
      dexRows: () => dexRows(lakeRaw()),
      say,
      usedSec: sentSec,
      dayNow: clockDay, // 창을 켜 둔 채 날이 바뀌면 새날 시간으로 (v394)
      onNewDay: () => { sentSec = 0; },
      dayMin: fishMinNow(),
      bonusMin: nz(d && d.fishBonus),
      okToday: okOfDay(d),
      firstToday,
      onAnswer: (subj, ok, stage, q, a) => {
        const now = clockDay();
        if (now !== stepDay) { stepDay = now; applyDailyDelta(now, { fishSteps: stepLines(stp.steps) }).catch(() => {}); } // 🎚️ 자정 뒤 새 날에도 (#5)
        if (q && q.ud) { // 📐 다지기 (v392)
          ut.answered();
          updateMath((m) => { unitFishCommit(m, { ok, lv: q.ud, tag: a && a.trap, s: a ? answerSecOf(a.at, Date.now()) : null }, now); }).then(ut.kept).catch(() => {});
        }
        const redo = q && q.redo && alive() ? q.redo : null; // 자정 뒤에 답한 다시 풀기는 보통 답으로 — 새 날 차례를 꼬지 않게 (#5)
        const f = FISH_DAY_Q[subj];
        const rd = redo ? { [FISH_REDO_Q[0]]: 1, [FISH_REDO_Q[1]]: ok ? 1 : 0 } : {}; // 🔁 (v387 — 수학 칸 안의 몫)
        if (f) log.put({ [f[0]]: 1, [f[1]]: ok ? 1 : 0, ...(q && q.fm ? { [FISH_FM_Q[0]]: 1, [FISH_FM_Q[1]]: ok ? 1 : 0 } : {}), ...lvDelta(q, ok), ...rd, ...padDelta(subj, ok, a), ...(subj === 'math' && q && q.again ? { [FISH_AGAIN_Q]: 1 } : {}) });
        const mk = subj === 'math' && q && !q.fm ? fishMathKey(q.id, ok, Date.now(), Math.random) : ''; // 🔢 배운 칸 문제는 칸별로도 (v377)
        const rk = subj === 'math' && redo ? redoKey(redo.id, redo.step, ok, Date.now(), Math.random) : '';
        // 틀린 배운 칸은 그 문제의 단계·글 지문도 — 다시 열거나 다음 날에도 같은 단계·다른 문제로 (Codex 190차 #2)
        const cm = !ok && subj === 'math' && q && !q.fm && !q.redo ? /^m:([A-Za-z0-9_.-]{1,40})$/.exec(String(q.id || '')) : null;
        const fp = cm ? qFingerprint(q.qk) : '';
        const wk = cm && !q.help ? waitKey(cm[1], q.lv, fp, Date.now(), Math.random) : '';
        // 칸별 줄·다시 풀기 줄·틀린 칸 줄은 한 번에 — 하나만 적히면 다음 창이 그 칸을 또 다시 풀기로 낸다
        if (mk || rk || wk) applyDailyDelta(now, { ...(mk ? { fishMathKeys: [mk] } : {}), ...(rk ? { fishRedoKeys: [rk] } : {}), ...(wk ? { fishRedoWait: [wk] } : {}) }).catch(() => {});
        // 🤝 (v486) 바로 혼자·사흘 뒤 확인은 제 줄도 · 보통 답은 내리 두 번 틀렸나를 이 창에서도 이어 셈
        if (q && q.help && q.help.kind !== 'c') noteHelp(q, q.help.kind, ok, 0);
        else if (ht && mk) ht.event({ id: mk.split('|')[0], kind: 'm', ok, at: Date.now() });
        if (cm && !q.help && alive() && !(ht && ht.off(cm[1]))) rq.wrong(cm[1], q.lv, fp); // 틀린 배운 칸 → 다음 물고기에 한 번 (v387)
      },
      onHelp: (q, stuck) => noteHelp(q, 'c', !stuck, stuck), // 🤝 같이 풀기를 마침 (v486 — 맞힌 수·정답률에 안 넣는다)
      onTime: (sec) => {
        const n = nz(sec);
        if (n <= sentSec) return;
        log.put({ fishSec: n - sentSec });
        sentSec = n;
      },
      onCatch: (f) => keepCatch(f, log.put),
      cellOk: () => zygCanFish(zygMap(), Date.now()), // 🟢 오늘 낚시 셀을 찾을 수 있나 (v371)
      cellOdds: testCellOdds(),
      onCell: () => keepCell(),
      friendNow: () => friendRoll(lakeRaw(), friendsReady().map((f) => f.id), clockDay(), Math.random, testFriendOdds()), // 🧸 이 입질에 올 친구 (v482)
      friendInfo: (id) => { const f = friendById(id); return f ? { ko: f.ko, say: f.say, url: friendUrl(id) } : null; },
      friendDex: () => friendDex(),
      onFriend: (id) => lakeFriend(id),
      mythNow: (place, ok) => (testMyth() ? mythRoll(lakeRaw(), place, clockDay(), 1e6, Math.random, 1) : mythRoll(lakeRaw(), place, clockDay(), ok)), // 🔮 이번에 올 신비한 생물 (v484)
      mythDex: () => mythRows(lakeRaw()),
      onMyth: async (id) => { const r = await lakeMyth(id); if (r && r.ok) log.put({ [FISH_MYTH]: 1 }); return r; },
      onClose: () => { log.flush().then(() => mountLakeCard(cardBox)).catch(() => {}); },
    });
  } finally {
    ready();
    ui.busy = false;
  }
}

/** 🔒 오늘 +10분 (⚙ 설정 — 비밀번호 뒤) → 새 오늘 기록 */
export async function grantLakeTime() {
  const d = await applyDailyDelta(clockDay(), { fishBonus: 10 });
  if (cardBox && !isLakeOpen()) mountLakeCard(cardBox).catch(() => {});
  return d;
}
/** ⚙ 아래 한 줄 (부모만 봄) — 오늘 낚시 분 · 물고기 · 과목마다 맞힘/낸 문제 */
export async function lakeTodayLine(minutes) {
  let d = null;
  try { d = await getDaily(clockDay()); } catch { d = null; }
  const m = Math.floor(Number(minutes));
  const total = (Number.isFinite(m) && m > 0 ? Math.min(120, m) : FISH_DAY_MIN) + nz(d && d.fishBonus);
  const KO = { math: '수학', english: '영어', korean: '국어', nonsul: '논술' };
  const q = SUBJECTS.map((s) => `${KO[s]} ${nz(d && d[FISH_DAY_Q[s][1]])}/${nz(d && d[FISH_DAY_Q[s][0]])}`).join(' · ');
  return `오늘 — 낚시 ${Math.floor(nz(d && d.fishSec) / 60)}분 / ${total}분${nz(d && d.fishBonus) ? ` (🔒 +${nz(d.fishBonus)})` : ''} · 물고기 ${nz(d && d.fishCatch)}마리 · 맞힘/낸 문제 ${q}`;
}
