// 📊 학습 기록 화면 (부모용): 이번 주 요약, 콘텐츠별 진행률, 어려워한 문장, 복습 단어장, 최근 세션, 내보내기/가져오기
import {
  listItems, getAllSentenceStats, listSessions, listDaily, listVocabViews, exportStats,
  applyEssayFixes, getMath, updateMath, updateItem, saidOf, sentenceKey,
} from './db.js';
import { mathSummary, nameOf as mathNameOf, ladderOf as mathLadderOf, conceptReport, mathReportText, guardReport, guardLines, KIND_SHORT, WHY_LABEL, STAGE_MARK, LOG_MAX, restOf, setRest, restLine, relearnLine } from './mathprog.js';
import { activeAsks, openAsks, askSummary, asksText, parseReplies, applyReply, closeAsk, STATUS_LABEL, OPEN as ASK_OPEN } from './mathask.js';
import { exportText, parseFixes, essayKey } from './essay.js';
import { countPlayableCues, playableStarts } from './srt.js';
import { figText } from './mathdraw.js';
import { openPlayer, applyItemPatch } from './player.js';
import { todayKey, MASTER_RATIO, reloadDaily } from './track.js';
import { reviewSummary, wordSummary, stageIcon, reviewable, GRADUATED, favList, FAV_ICON } from './review.js';
import { reloadProfile, listRarityAsks, decideRarity, RARITY, RARITY_PARA, rarityOf, inventory, getProfileSnapshot, giftsGiven, markGiven, salesByDay, rocketRecord, rocketHideout } from './xp.js';
import { salesReport, SELL_MON_MAX } from './sell.js'; // 💰 5일장에서 판 것 (2026-10-05)
import { pendingTickets, pendingGifts, fileLabel } from './unlock.js';
import { restoreOffer, restoreFromMirror, lastFileBackup, markFileBackup, needsFileBackup, daysSince } from './backup.js';
import { runBackup, listBackups, loadBackup, restoreBackup, backupLineNow, backupSummary, summaryLine, sizeText, cloudOn, backupFresh, readBackupState } from './cloudbackup.js'; // ☁️ 자동 백업·되살리기 (v361)
import { ROSTER } from './pokemon.js';
import { lvOf } from './evolve.js';
import { visibleView } from './pokedex.js';
import { ENGLISH_STONE_HOW, VIDEO_TIERS } from './items.js'; // 🔶 영어스톤 받는 곳 안내 (2026-10-06)
import { DATA_REPO, getToken, setToken, clearToken, uploadState, sendReport, readState, readSummary } from './upload.js'; // 📤 Claude에게 기록 보내기 (2026-10-06)
import { EXTEND_MIN } from './timelimit.js'; // ⏳ 오늘 쓴 연장권 (2026-10-01)
import { writeTodo } from './korwrite.js'; // ✍️ 국어 서술형 — 답장 기다리는 글 수 (v237)
import { journeyRows, rowText, journeyOf, qLine, STOPS as JR_STOPS, JOURNEY } from './journey.js'; // 🎒 포켓몬 대여행 (v341 — 순수)
import { moveMd } from './moveday.js'; // 🚚 이사 대작전 줄 (v397)
import { fixNumJosa } from './mathgen.js'; // 🔤 숫자 뒤 조사 — ❓ 질문 카드도 화면·복사문처럼 (v256)
import { weeklyModel, weeklyHtml } from './weekly.js'; // 📈 주간 흐름 — 최근 7일씩 4주 (v287)
import { coachState, COACH_KEEP_DAYS } from './feedback.js'; // 👨‍👩‍👦 아빠 교정 읽음·「지나감」 — 진우 화면 차례와 같은 판정 (v381)
import { topicById, topicLabel, topicWeekLine } from './essaytopic.js'; // 💡 오늘의 글감 (v388 — 순수)
import { MSG_LEN, FROM, iconOf } from './familymsg.js'; // 💌 한 줄 메시지 (v288) · 📮 편지 포켓몬이 보낸 말 표시 (v415)
import { allMsgs, addLocal, seenNow } from './familyview.js';
import { helpDayText, helpNowLine } from './lakehelp.js'; // 🤝 (v486)
import { yardDayLine } from './shipyard.js'; // 🚢 조선소 (v498)
import { SHIPS, shipOf, shipAt, SPECIES, lakeOf, lakeDayLine, FISH_COINS, FISH_DAY_MIN, SHARE_MIN, SHARE_MAX, PLACES, PLACE_KO, RIVER_NEED, SEA_NEED, BOAT_NEED, placeOpen, GEAR, hasGear, pickOf, lenLabel, STEP_NEED, STEP_UP, STEP_DOWN } from './fishing.js'; // 🎣 학습 낚시터 📊 카드 (v366 — 순수 · v368 🏞️ 강·🎒 채비 · v386 🚤 배 · v387 🔁·🎚️)

const $ = (id) => document.getElementById(id);

// ───────────────────── 순수 계산 (테스트 가능) ─────────────────────

/**
 * 📊 ❓ 질문 카드의 문제·답 두 줄 (순수, v256) — 앱이 만든 수학 글(문제·식·아이 답·정답)은 문제 화면(richNode)과
 * 복사문(mathask.asksText)처럼 숫자 뒤 조사를 고쳐 보인다(fixNumJosa — "15이 돼요" → "15가 돼요") · 저장한 값은 그대로 ·
 * 아이가 쓴 말·아빠 답장은 이 줄에 없다(쓴 그대로 따로 그린다) · 그림 지시문은 글로(figText), **굵게** 표시는 뺀다(H 줄기)
 */
export function askCardLines(a) {
  const fx = fixNumJosa;
  const x = a || {};
  return {
    q: `문제: ${fx(figText(x.q)).replace(/\*\*/g, '')}${x.expr ? ` · 식: ${fx(x.expr)}` : ''}`,
    mine: `진우 답: ${fx(x.my) || '(없음)'} ❌${x.tag ? ` (${x.tag})` : ''}${x.w && WHY_LABEL[x.w] ? ` · ${WHY_LABEL[x.w]}` : ''} · 정답: ${fx(x.ans)}`,
  };
}

/** 초 → "1시간 20분" / "25분" / "40초" */
export function fmtDur(sec) {
  sec = Math.round(sec || 0);
  if (sec < 60) return `${sec}초`;
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h ? `${h}시간 ${m}분` : `${m}분`;
}

function fmtDate(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function relDay(dateKey, today) {
  if (dateKey === today) return '오늘';
  const [y, m, d] = dateKey.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  const diff = Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(y, m - 1, d)) / 86400000);
  if (diff === 1) return '어제';
  return `${m}/${d}`;
}

/** 최근 7일(오늘 포함) 일별 학습 시간·문장 수 */
export function weekSeries(dailyList, today = todayKey()) {
  const byDate = new Map(dailyList.map((d) => [d.date, d]));
  const out = [];
  const [y, m, d] = today.split('-').map(Number);
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(y, m - 1, d - i);
    const key = todayKey(dt);
    const rec = byDate.get(key);
    out.push({
      date: key, label: ['일', '월', '화', '수', '목', '금', '토'][dt.getDay()],
      seconds: rec ? rec.seconds : 0, sentences: rec ? rec.doneKeys.length : 0,
      speakAttempts: rec ? rec.speakAttempts : 0, speakPass: rec ? rec.speakPass : 0,
      puzzles: rec ? rec.puzzles || 0 : 0, puzzleSolved: rec ? rec.puzzleSolved || 0 : 0,
      reviewSentences: rec ? rec.reviewSentences || 0 : 0, reviewRounds: rec ? rec.reviewRounds || 0 : 0, isToday: i === 0,
      // 🎤 ⏭ 직접 넘김 · 3번 해 보고 넘어감 · 연속 보너스 (v253 — 그 전 날은 0)
      speakSkipBtn: rec ? Number(rec.speakSkipBtn) || 0 : 0, speakGaveUp: rec ? Number(rec.speakGaveUp) || 0 : 0, speakCombos: rec ? Number(rec.speakCombos) || 0 : 0,
    });
  }
  return out;
}

/** 어려워한 문장 점수: 3번 미달 통과·미달·낮은 점수·과다 반복 순으로 가중 */
export function hardScore(r) {
  let s = (r.speakSkipped || 0) * 3 + (r.speakFail || 0) * 1.5;
  if (r.speakAttempts > 0) s += (1 - (r.bestRatio || 0)) * 2;
  if (r.plays > 8) s += (r.plays - 8) * 0.15; // ∞ 반복이 기본이라 재생 횟수는 약한 신호로만
  return s;
}

export function hardSentences(records, limit = 10) {
  return records
    .filter((r) => (r.speakAttempts || 0) > 0 || (r.plays || 0) >= 12)
    .map((r) => ({ ...r, score: hardScore(r) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || b.lastAt - a.lastAt)
    .slice(0, limit);
}

/**
 * 콘텐츠별 요약 — said·saidPct: 🎤 말해 본 문장(🏁 영상 보상을 이것으로 센다, v253) · pct: 한 문장(📊 진행률·수학 이야기 세계)
 * cueKeysOf(있으면): 지금 문장 열쇠 — said는 이 열쇠의 기록만 센다(옛 조각 문장 기록은 안 셈, Codex 65차 #1). 플레이어 track.saidCount(cues)와 같은 셈
 */
export function contentSummary(items, records, cueCountOf, cueKeysOf) {
  return items.map((it) => {
    const rs = records.filter((r) => r.itemId === it.id);
    const total = cueCountOf(it);
    const done = rs.filter((r) => r.done).length;
    const keys = cueKeysOf ? cueKeysOf(it) : null;
    const said = rs.filter((r) => saidOf(r) && (!keys || keys.has(r.key || sentenceKey(r.itemId, r.start)))).length;
    const mastered = rs.filter((r) => (r.bestRatio || 0) >= MASTER_RATIO).length;
    const seconds = rs.reduce((a, r) => a + (r.seconds || 0), 0);
    const attempts = rs.reduce((a, r) => a + (r.speakAttempts || 0), 0);
    const pass = rs.reduce((a, r) => a + (r.speakPass || 0), 0);
    const lastAt = rs.reduce((a, r) => Math.max(a, r.lastAt || 0), 0);
    return { id: it.id, title: it.title, broken: !!it.broken, total, done, said, mastered, seconds, attempts, pass, lastAt, pct: total ? Math.round((done / total) * 100) : 0, saidPct: total ? Math.round((said / total) * 100) : 0,
      // 📚 태블릿 영상 전체 목록(v277)에 — 넣을 때 고른 영상 파일 이름 · 넣은 때 · 길이(초)
      videoName: it.videoName || '', createdAt: Number(it.createdAt) || 0, duration: Number(it.duration) || 0 };
  });
}

// ───────────────────── 렌더링 ─────────────────────

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}


/**
 * 🧬 키운 포켓몬 요약 (순수) — 레벨을 올렸거나 진화시킨 것만.
 * 스톤은 "질"에서만 나오므로(개념 편 통과·👑·복습 회차 완주·에세이) 여기 쌓인 레벨은 곧 꾸준히 한 양이다.
 * @param {object} profile getProfileSnapshot()
 * @returns {{list:Array<{id:number,ko:string,lv:number,evo:number}>, stones:number, evolved:number}}
 */
export function growReport(profile) {
  const mons = (profile && profile.mons) || {};
  const list = [];
  let evolved = 0;
  // ★ 쓴 스톤은 레벨에서 역산하면 **부풀려진다** — 진화하면 꼬부기(Lv5)와 어니부기(Lv5) 기록이 둘 다 남아
  //   4개짜리가 8개로 잡힌다(전체 체인이면 14 → 32, Codex 10차 #8이 재현). 레벨업할 때 센 값을 그대로 쓴다.
  const stones = Math.max(0, Math.floor(Number(profile && profile.stonesSpent) || 0));
  for (const key of Object.keys(mons)) {
    const m = mons[key] || {};
    const id = Number(key);
    const lv = lvOf(m);
    const evo = Math.max(0, Math.floor(Number(m.evo) || 0));
    evolved += evo;
    if (lv > 1 || evo > 0) {
      const r = ROSTER.find((x) => x.id === id);
      list.push({ id, ko: r ? r.ko : String(id), lv, evo });
    }
  }
  list.sort((a, b) => b.lv - a.lv || b.evo - a.evo || a.id - b.id);
  return { list, stones, evolved };
}

function card(title) {
  const c = el('section', 'stats-card');
  c.appendChild(el('h2', '', title));
  return c;
}

/**
 * 🔁 "복습에 쓰기" 스위치 (콘텐츠마다, 부모 화면에만 있다).
 *
 * 왜 (2026-09-23 아버님): 미니언즈는 자막 대부분이 미니언즈어와 비명이라 따라 말할 것도 배울 것도 없는데
 * 듣기만 해도 복습 큐에 들어가 **천 개 넘게** 쌓였고, 밀린 게 제일 많은 영상을 고르는 🔁 버튼이 늘 그걸 열었다.
 * 제목으로 정한 기본값(review.NO_REVIEW_TITLES)이 있고, 여기서 고르면 그 값이 우선한다.
 */
function reviewToggle(item) {
  const row = el('label', 'stats-review-toggle');
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = reviewable(item);
  const text = el('span', '', '🔁 복습에 쓰기');
  row.appendChild(box);
  row.appendChild(text);
  box.addEventListener('change', async () => {
    const on = box.checked;
    box.disabled = true;
    try {
      await updateItem(item.id, { noReview: !on });
      item.noReview = !on;
      applyItemPatch(item.id, { noReview: !on }); // 열려 있는 영상에도 바로 (다시 열기 전까지 옛 값을 보던 것, Codex 9차 #8)
      text.textContent = on ? '🔁 복습에 쓰기' : '🚫 복습에서 뺐어요';
    } catch {
      box.checked = !on; // 저장이 안 됐으면 화면도 되돌린다 (거짓으로 바뀐 척하지 않게)
      text.textContent = '⚠️ 저장하지 못했어요';
    } finally {
      box.disabled = false;
    }
  });
  return row;
}

/** ⚙ 문장 합치기 설정 (플레이어와 같은 값) */
function mergeSetting() {
  try { return JSON.parse(localStorage.getItem('shincoach.settings') || '{}').mergeSentences !== false; } catch { return true; /* 기본값 */ }
}

export function cueCountOf(item) {
  return countPlayableCues(item.enText, { merge: mergeSetting(), duration: item.duration });
}

/** 지금 문장 열쇠들 (db.sentenceKey) — contentSummary의 🎤 말해 본 문장 셈 (Codex 65차 #1) */
export function cueKeysOf(item) {
  return new Set(playableStarts(item.enText, { merge: mergeSetting(), duration: item.duration }).map((s) => sentenceKey(item.id, s)));
}

// 📝 영상 시험 열림(v430)용 — 영상마다 문장 수·지금 문장 열쇠를 기억해 둔다(영어 목록 카드 단추와 📤 english/tests.md가 같이 쓴다 ·
// 🏠 돌아올 때·앱을 내릴 때마다 영화 자막을 다시 나누지 않게 — 태블릿이 느리다) · 자막 글 전체·영상 길이·⚙ 설정(문장 합치기)이 그대로일 때만 다시 쓴다
// (자막 글은 목록이 이미 들고 있는 글을 가리킬 뿐 — 길이·앞뒤만 보면 가운데 시각을 고친 자막을 놓친다 🔍 Codex 236차 #2)
const cueMemo = new Map();
export function cueInfoOf(item) {
  let set = '';
  try { set = localStorage.getItem('shincoach.settings') || ''; } catch { set = ''; }
  const en = String(item.enText || '');
  const sig = `${Number(item.duration) || 0}|${set}`;
  const m = cueMemo.get(item.id);
  if (m && m.sig === sig && m.en === en) return m;
  const v = { sig, en, count: cueCountOf(item), keys: cueKeysOf(item) };
  cueMemo.set(item.id, v);
  return v;
}

/**
 * 👨‍👩‍👦 부모용 도구: 아이 글을 복사해 나가고, 고쳐 온 글을 붙여넣어 앱에 되돌린다.
 * 태블릿과 PC 사이에 서버가 없으므로 "글자를 복사해 옮기는" 길을 만들어 둔다.
 */
let coachMsg = ''; // 적용 뒤 화면을 다시 그리므로, 안내 문구를 넘겨 받아 새 화면에 보여준다
let askMsg = '';   // ❓ 질문함도 같은 방식

/**
 * 아직 고쳐 주지 않은 글의 번호 (오래된 것이 [1]).
 * **오래된 순**이라 새 글을 써도 이미 매긴 번호가 밀리지 않는다 —
 * 화면을 사진 찍어 두고 나중에 붙여넣어도 번호가 맞는다.
 * @returns {Map<string, number>} essayKey(날짜, id) → 번호 — 같은 배운 문장으로 다른 날 쓴 글은 id가 같아 날짜까지 (2026-10-06)
 */
export function essayNumbers(essayDays) {
  const todo = collectTodo(essayDays);
  return new Map(todo.map((e, i) => [essayKey(e.date, e.id), i + 1]));
}

/** 📮 아직 고쳐 주지 않은 글 — 오래된 날부터 (번호 순서). 📤 업로드도 같은 목록·같은 번호를 쓴다 (날짜를 붙여 돌려준다) */
export function collectTodo(essayDays) {
  const days = [...(essayDays || [])].sort((a, b) => String(a.date).localeCompare(String(b.date))); // 오래된 날부터
  const todo = [];
  for (const d of days) for (const e of (d.essays || [])) if (e && e.id && e.written && !e.coachFix) todo.push({ ...e, date: d.date });
  return todo;
}

/**
 * ✍️ 날짜별 에세이를 "아직 고쳐 줄 글" / "이미 고쳐 준 글" 한쪽만 남겨 돌려준다.
 * 날짜 묶음은 그대로 두고 그 안의 글만 고르며, 남는 글이 없는 날은 버린다.
 * @param {Array<{date:string, essays:Array}>} essayDays 날짜별 에세이
 * @param {boolean} fixed true = 고쳐 준 글만, false = 아직 안 고쳐 준 글만
 */
export function splitEssayDays(essayDays, fixed) {
  const out = [];
  for (const d of (essayDays || [])) {
    const essays = (d.essays || []).filter((e) => e && e.id && e.written && (fixed ? !!e.coachFix : !e.coachFix));
    if (essays.length) out.push({ date: d.date, essays });
  }
  return out;
}

/** 날짜 묶음 안의 글 수 */
export function countEssays(essayDays) {
  return (essayDays || []).reduce((a, d) => a + ((d && d.essays) ? d.essays.length : 0), 0);
}

/** 며칠 전인지 한 마디로 — '오늘' / '어제' / 'N일 전' */
export function agoLabel(dateKey, today) {
  if (!dateKey || !today) return '';
  if (dateKey === today) return '오늘';
  const [y, m, d] = String(dateKey).split('-').map(Number);
  const [ty, tm, td] = String(today).split('-').map(Number);
  const diff = Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(y, m - 1, d)) / 86400000);
  if (!Number.isFinite(diff) || diff <= 0) return '오늘';
  return diff === 1 ? '어제' : `${diff}일 전`;
}

/** 에세이 한 편 — 두 덩어리(📮 고쳐 주세요 / ✅ 이미 고쳐 준 글)가 같은 모양을 쓴다 */
function essayBox(e, no) {
  const box = el('div', 'stats-essay');
  if (no) box.appendChild(el('div', 'stats-essay-no', `[${no}] 고쳐 주세요`));
  box.appendChild(el('div', 'stats-essay-origin', `배운 문장: ${e.origin || ''}`));
  box.appendChild(el('div', 'stats-essay-mine', `✍️ ${e.written || ''}`));
  const tp = topicById(e.topic); // 💡 고른 글감 (v388)
  if (tp) box.appendChild(el('div', 'stats-essay-notes', `💡 글감 ${topicLabel(tp)}${Array.isArray(e.tw) && e.tw.length ? ` · 쓴 글감 낱말 ${e.tw.join(' · ')}` : ''}`));
  if (e.fixed && e.fixed !== e.written) box.appendChild(el('div', 'stats-essay-fixed', `✅ ${e.fixed}`));
  if (Array.isArray(e.notes) && e.notes.length) box.appendChild(el('div', 'stats-essay-notes', e.notes.join(' · ')));
  if (e.coachFix) {
    const st = coachState(e, Date.now()); // 읽음 판정도 진우 화면과 같게 (🔍 Codex 184차 ①)
    const seenText = st === 'quiet' ? ' (🤫 확인만 — 진우 화면엔 안 띄움)' // v409
      : st === 'read' ? ' (읽음)' : st === 'gone' ? ` (지나감 — 붙은 지 ${COACH_KEEP_DAYS}일이 지나 진우 화면 차례에서 빠짐)` : ' (아직 안 읽음)';
    box.appendChild(el('div', 'stats-essay-coach', `👨‍👩‍👦 ${e.coachFix}${seenText}`));
  }
  return box;
}

function buildCoachTools(essayDays) {
  const wrap = el('div', 'stats-coach');
  const todo = collectTodo(essayDays); // 번호 순서 = 화면에 보이는 [번호]와 같다

  wrap.appendChild(el('p', 'stats-note', todo.length
    ? `아직 고쳐 주지 않은 글이 ${todo.length}개 있어요. 복사하거나 이 화면을 사진으로 찍어 보낸 뒤, 고친 글을 아래에 [번호] 줄로 넣으면 진우 화면에 나옵니다.`
    : '고쳐 주지 않은 글이 없어요. 새 글이 쌓이면 여기에 번호가 붙어요.'));

  const row = el('div', 'stats-coach-row');
  const copyBtn = el('button', 'btn', '📋 아이 글 복사');
  copyBtn.type = 'button';
  copyBtn.disabled = !todo.length;
  const area = el('textarea', 'stats-coach-box');
  area.placeholder = '여기에 고친 글을 붙여넣으세요 — 예)\n[1] I want to play with my brother at the park.\n[2] I can\'t believe I just got a new bicycle!';
  area.rows = 5;
  const applyBtn = el('button', 'btn btn-primary', '✍️ 고친 글 적용');
  applyBtn.type = 'button';
  const msg = el('p', 'stats-note', coachMsg);
  coachMsg = '';

  copyBtn.addEventListener('click', async () => {
    const { text } = exportText(todo); // 번호는 화면에 보이는 것과 같다 (오래된 글이 [1])
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); copied = true; }
    } catch { /* 아래에서 직접 고르게 한다 */ }
    if (!copied) { area.value = text; area.select(); }
    msg.textContent = copied
      ? `복사했어요 (${todo.length}문장). 카톡·메모에 붙여넣어 PC로 보내세요.`
      : '복사가 막혀 있어요 — 아래 칸의 내용을 길게 눌러 복사하세요.';
  });

  applyBtn.addEventListener('click', async () => {
    // 번호는 화면에 보이는 것과 같은 순서(오래된 글이 [1]) — 따로 저장해 둘 필요가 없다
    const fixes = parseFixes(area.value, todo.map((e) => ({ id: e.id, date: e.date }))); // 날짜까지 — 같은 배운 문장으로 다른 날 쓴 글은 id가 같다
    if (!fixes.length) { msg.textContent = '[번호] 로 시작하는 줄을 못 찾았어요. 예: [1] I want to ...'; return; }
    const n = await applyEssayFixes(fixes);
    if (!n) { msg.textContent = '해당하는 글을 못 찾았어요 (번호가 바뀌었을 수 있어요).'; return; }
    coachMsg = `${n}문장을 넣었어요. 진우가 앱을 열면 바로 보여요.`;
    area.value = '';
    renderStats();
  });

  row.appendChild(copyBtn);
  row.appendChild(applyBtn);
  wrap.appendChild(row);
  wrap.appendChild(area);
  wrap.appendChild(msg);
  return wrap;
}

export async function renderStats() {
  const main = $('stats-main');
  main.innerHTML = '';
  main.appendChild(el('p', 'stats-empty', '불러오는 중…'));
  const [items, records, sessions, daily, vocabViews, math] = await Promise.all([
    listItems(), getAllSentenceStats(), listSessions(30), listDaily(), listVocabViews(), getMath().catch(() => null),
  ]);
  main.innerHTML = '';
  const today = todayKey();

  // 1) 이번 주 요약
  const week = weekSeries(daily, today);
  const wSec = week.reduce((a, d) => a + d.seconds, 0);
  const wDays = week.filter((d) => d.seconds > 0).length;
  const wSent = week.reduce((a, d) => a + d.sentences, 0);
  const wAtt = week.reduce((a, d) => a + d.speakAttempts, 0);
  const wPass = week.reduce((a, d) => a + d.speakPass, 0);
  const wPz = week.reduce((a, d) => a + d.puzzles, 0);
  const wPzOk = week.reduce((a, d) => a + d.puzzleSolved, 0);
  const wRv = week.reduce((a, d) => a + d.reviewSentences, 0);
  const wSkip = week.reduce((a, d) => a + d.speakSkipBtn, 0); // 🎤 ⏭ 직접 넘김 (v253)
  const wGave = week.reduce((a, d) => a + d.speakGaveUp, 0);  // 🎤 3번 해 보고 넘어감
  // 🔁 복습 큐 현황 — **복습에 쓰는 콘텐츠만** (미니언즈를 빼면 아이 화면과 숫자가 맞는다)
  const revIds = new Set(items.filter((it) => reviewable(it)).map((it) => String(it.id)));
  const rv = reviewSummary(records.filter((r) => revIds.has(String(r.itemId))), today);
  const allSec = daily.reduce((a, d) => a + d.seconds, 0);

  // 0) 🛟 기록이 비어 있는데 사본이 있으면 — 되돌릴지는 **부모가** 정한다 (아이 화면엔 안 뜬다)
  renderRestoreOffer(main);
  renderBackupReminder(main);
  renderUploadCard(main); // 📤 Claude에게 기록 보내기
  renderCloudCard(main); // ☁️ 자동 백업 · 백업에서 되살리기 (v361)
  renderLetterCard(main); // 💌 진우에게 한 줄 (v288)
  renderBdayCard(main); // 🎂 생일 파티 미리 보기 (v453)
  renderHallCard(main); // 🏆 명예의 전당 미리 보기 (v490)

  // 0) 🎟️ 아이가 산 영상 — 아빠가 파일을 넣어 줘야 볼 수 있다 (제일 위에, 놓치지 않게)
  const tickets = pendingTickets(inventory(), items).filter((t) => !t.delivered);
  if (tickets.length) {
    const c0 = card('🎟️ 넣어줘야 할 영상');
    c0.appendChild(el('p', 'stats-note', '아이가 코인으로 바꿨어요. 영상 파일을 태블릿에 넣어 주면 볼 수 있어요 (제목을 아래와 똑같이 해 주세요).'));
    for (const t of tickets) {
      const row = el('div', 'stats-row');
      row.appendChild(el('span', 'name', `${t.emoji} ${t.ko}`));
      row.appendChild(el('span', 'meta', `${t.en} · ${t.minutes}분 · ${t.sentences}문장`));
      c0.appendChild(row);
      // 📁 아빠 PC의 어느 파일인지 (2026-10-17 아버님 "앞으로 저 교환권에는 파일 이름도 같이 써놔줘")
      const f = fileLabel(t);
      if (f) c0.appendChild(el('p', 'stats-note ticket-files', `📁 ${f}`));
    }
    main.appendChild(c0);
  }

  // 0) 🎁 아이가 받은 선물 교환권 — 아빠가 실제로 사서 건네준다 (2026-10-04, 🔔 피카츄 자전거 벨).
  //    📊는 비밀번호 뒤라 아이는 "건네줬어요"를 못 누른다. 누르면 아이 화면의 "아빠에게 보여주세요"와 이 카드가 사라진다
  const gifts = pendingGifts(inventory(), giftsGiven());
  if (gifts.length) {
    const cg = card('🎁 사 줘야 할 선물');
    cg.appendChild(el('p', 'stats-note', '아이가 코인과 공부로 선물 교환권을 받았어요. 사서 건네준 뒤 "건네줬어요"를 눌러 주세요.'));
    for (const g of gifts) {
      const row = el('div', 'stats-row');
      row.appendChild(el('span', 'name', `${g.emoji} ${g.ko}`));
      const b = el('button', 'btn btn-primary stats-gift-given', '✅ 건네줬어요');
      b.type = 'button';
      b.addEventListener('click', async () => {
        b.disabled = true;
        if (await markGiven(g.id, todayKey())) { row.remove(); if (!cg.querySelector('.stats-gift-given')) cg.remove(); }
        else b.disabled = false;
      });
      row.appendChild(b);
      cg.appendChild(row);
    }
    main.appendChild(cg);
  }

  // 0) 💰 5일장에서 판 것 (2026-10-05) — 아이가 포켓몬·아이템을 코인으로 바꿨으면 부모가 알 수 있게 (최근 장날 3번)
  const monKo = (id) => (ROSTER.find((r) => r.id === id) || {}).ko || `#${id}`;
  const sold = salesReport(salesByDay(), monKo, 3);
  if (sold.length) {
    const cs = card('🏪 5일장에서 판 것');
    cs.appendChild(el('p', 'stats-note', `두 마리 이상 있는 포켓몬(한 마리는 남아요)과 가방 아이템만 팔 수 있어요. 장날마다 포켓몬은 ${SELL_MON_MAX}마리까지예요. 포켓몬은 코인 대신 🍬 그 종의 사탕(레벨 올리기에만 씀)으로도 받아요.`));
    for (const d of sold) {
      const row = el('div', 'stats-row');
      const [, m, dd] = d.day.split('-').map(Number);
      row.appendChild(el('span', 'name', `${m}/${dd} · 💰 ${d.total}${d.candy ? ` · 🍬 ${d.candy}` : ''}`));
      row.appendChild(el('span', 'meta', d.list.map((x) => `${x.name} ${x.candy ? `🍬${x.candy}` : x.coins}`).join(' · ')));
      cs.appendChild(row);
    }
    main.appendChild(cs);
  }

  // 🚀 로켓단 (2026-10-09) — 물리친 수·진 수·아지트에 갇힌 포켓몬. 빼앗긴 것을 부모가 알 수 있게 (조용히 사라지면 앱이 고장 난 줄 안다)
  const rk = rocketRecord();
  const held = rocketHideout();
  if (rk.won || rk.lost || held.length) {
    const cr = card('🚀 로켓단');
    cr.appendChild(el('p', 'stats-note', '공부 중 세 번 연속 맞히면 로켓단이 나타나 포켓몬을 노려요(수학·영어 하루 3번씩). 3번 맞히면 쫓아내고, 3번 틀리면 빼앗겨 아지트에 갇혀요 — 다음에 이기면 하나씩 구해 와요.'));
    const row = el('div', 'stats-row');
    row.appendChild(el('span', 'name', `물리침 ${rk.won}번 · 짐 ${rk.lost}번`));
    row.appendChild(el('span', 'meta', held.length ? `아지트: ${held.map((h) => `${monKo(h.id)}${h.n > 1 ? ` ×${h.n}` : ''}`).join(' · ')}` : '아지트가 비었어요'));
    cr.appendChild(row);
    main.appendChild(cr);
  }

  // 🎣 학습 낚시터 (v366) — 지난 7일 낚시 시간·낚은 마리·과목마다 맞힘/낸 문제(📤 usage 🎣 줄과 같은 말) · 도감 · 한 번도 안 갔으면 카드 없음
  try {
    const lk = lakeOf(getProfileSnapshot().fishing);
    const kinds = SPECIES.filter((s) => lk.dex[s.key]);
    const rows = daily.filter((d) => d && d.date && (lakeDayLine(d) || yardDayLine(d))).slice(-7).reverse();
    if (rows.length || kinds.length) {
      const cl = card('🎣 학습 낚시터');
      cl.appendChild(el('p', 'stats-note', `낚시하며 이미 배운 문제(대여행과 같은 원천)를 풀어요 — 던지기·밑밥·바늘 걸기·사투·뜰채마다 문제 · 지난 7일 덜 한 과목이 더 자주(한 과목 ${Math.round(SHARE_MIN * 100)}~${Math.round(SHARE_MAX * 100)}%) · 하루 ${FISH_DAY_MIN}분이 기본(⚙) · 💰 별 하나에 ${FISH_COINS.perStar} · 새 종·🏅 월척 +${FISH_COINS.newKind} · 하루 ${FISH_COINS.dayMax}까지 · 🏞️ 강은 저수지 도감 ${RIVER_NEED}종 · 🌊 바다는 강 도감 ${SEA_NEED}종 · 🚤 배 낚시는 바다 도감 ${BOAT_NEED}종이면 열려요(🌬️ 바람 부는 날은 배가 쉼) · 🎒 채비는 💰로 한 번 사면 계속(미끼만 같은 별 안에서 두 배쯤) · 🔁 틀린 배운 수학 칸은 다음 물고기·다음 낚시 날에 한 번씩 다시 풀고, 그래도 틀리면 「거듭 틀린 칸」 · 🎚️ 과목마다 지금 단계로 ${STEP_NEED}문제 넘게 쌓이면 ${Math.round(STEP_UP * 100)}% 넘게 맞힌 과목은 한 단계 위, ${Math.round(STEP_DOWN * 100)}% 아래는 한 단계 아래(그날 처음 열 때) · 문제 하나하나는 안 적어요.`));
      // 도감은 낚시터마다 (v368 — 🏞️ 강은 저수지 도감 10종이면 열림 · 📸 어름치는 사진만 찍고 놓아줌 · v369 🌊 바다는 강 도감 6종이면)
      const pf = getProfileSnapshot();
      for (const pl of PLACES) {
        const all = SPECIES.filter((s) => s.home === pl);
        const got = kinds.filter((s) => s.home === pl);
        if (!got.length && !placeOpen(pf.fishing, pl)) continue;
        const dex = el('div', 'stats-row');
        dex.appendChild(el('span', 'name', `${PLACE_KO[pl]} 도감 ${got.length}/${all.length}`));
        dex.appendChild(el('span', 'meta', got.length ? got.map((s) => `${s.ko} ${lenLabel(s.key) ? `${lenLabel(s.key)} ` : ''}${lk.dex[s.key].best.toFixed(1)}cm${s.photo ? ' 📸' : ''}`).join(' · ') : '아직 없음'));
        cl.appendChild(dex);
      }
      // 🎒 산 채비 · 지금 쓰는 물가·미끼 (처음부터 있는 지렁이·나무 낚싯대는 빼고)
      const bought = GEAR.filter((g) => !g.free && hasGear(pf, g.id));
      const pk = pickOf(pf);
      const gr = el('div', 'stats-row');
      gr.appendChild(el('span', 'name', '🎒 채비'));
      gr.appendChild(el('span', 'meta', `${bought.length ? bought.map((g) => `${g.emoji} ${g.ko}`).join(' · ') : '산 것 없음'} · 지금 ${PLACE_KO[pk.place]} · 미끼 ${(GEAR.find((g) => g.id === pk.bait) || GEAR[0]).ko}`));
      cl.appendChild(gr);
      // 🚢 배 키우기 (v498) — 지금 배 · 만드는 배
      if (placeOpen(pf.fishing, 'boat')) {
        const sh = shipAt(shipOf(pf.fishing).q);
        const sr = el('div', 'stats-row');
        sr.appendChild(el('span', 'name', '🚢 배'));
        sr.appendChild(el('span', 'meta', `지금 ${SHIPS[sh.level].ko}${sh.next > 0 ? ` · ${SHIPS[sh.next].ko} 만드는 중 — 공사 ${sh.part}/${SHIPS[sh.next].works}, 이번 공사 ${sh.at}/10 문제` : ' · 만들 수 있는 배를 다 만듦'}`));
        cl.appendChild(sr);
      }
      const helpNow = helpNowLine(daily, todayKey()); // 🤝 같이 풀 칸·확인 기다리는 칸·쉬는 칸 (v486)
      if (helpNow) cl.appendChild(el('p', 'stats-note', helpNow));
      for (const d of rows) {
        const row = el('div', 'stats-row');
        row.appendChild(el('span', 'name', d.date.slice(5)));
        row.appendChild(el('span', 'meta', [lakeDayLine(d).replace(/^🎣 낚시터 /, ''), helpDayText(d), yardDayLine(d)].filter(Boolean).join(' · ')));
        cl.appendChild(row);
      }
      main.appendChild(cl);
    }
  } catch { /* 이 카드 하나 때문에 📊가 비지 않게 */ }

  // 🎒 포켓몬 대여행 (v341) — 주마다 결과·과목별 맞힌 수·잃은 것 (📤 usage/journey.md와 같은 말) · 한 번도 안 떠났으면 카드 없음
  try {
    const jRaw = getProfileSnapshot().journey;
    const jRows = journeyRows(jRaw).slice(0, 8);
    const jCur = journeyOf(jRaw).cur;
    const jMove = moveMd(jRaw, monKo).split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2)); // 🚚 (v397 — 📤와 같은 말)
    if (jRows.length || jCur || jMove.length) {
      const cj = card('🎒 포켓몬 대여행');
      cj.appendChild(el('p', 'stats-note', `토요일에 열려 다음 금요일까지 한 번 — 데리고 있는 6마리와 구역 여섯(구역마다 야생·트레이너·👑 대장 · 🎁 보물 상자·🧑‍🔬 박사 퀴즈·🔀 갈림길 이벤트 하나)·🚀 로켓단까지 만남 ${JR_STOPS}번, 이미 배운 문제로 배틀해요(공부 기록엔 안 남겨요 · v362부터 — 그 전은 만남 9번). ❤️ ${JOURNEY.hearts}개로 떠나 👑 대장을 이길 때마다 ❤️ +${JOURNEY.heal}(다섯 번 · 그 전 여행은 ❤️ 5개 · 🏥 한 번) · ❤️를 다 쓰면 스톤 20%(과목마다 최대 ${JOURNEY.loseMax.stone}개)·코인 30%(최대 ${JOURNEY.loseMax.coins})를 잃고, 끝까지 가면 💰500·스톤·레벨 +1·야생 포켓몬 하나.`));
      if (jCur) {
        const row = el('div', 'stats-row');
        row.appendChild(el('span', 'name', `${jCur.week} 주 · 지금 여행`));
        row.appendChild(el('span', 'meta', `${jCur.phase === 'pick' ? '끝까지 감 — 데려올 포켓몬 고르는 중' : `만남 ${jCur.at + 1}/${jCur.route.length} · ❤️ ${jCur.hearts}`} · ${qLine(jCur.q)}`));
        cj.appendChild(row);
      }
      for (const t of jMove) {
        const row = el('div', 'stats-row');
        row.appendChild(el('span', 'name', '🚚 이사 대작전'));
        row.appendChild(el('span', 'meta', t));
        cj.appendChild(row);
      }
      for (const r of jRows) {
        const row = el('div', 'stats-row');
        row.appendChild(el('span', 'name', `${r.week} 주`));
        row.appendChild(el('span', 'meta', rowText(r, monKo)));
        cj.appendChild(row);
      }
      main.appendChild(cj);
    }
  } catch { /* 이 카드 하나 때문에 📊가 비지 않게 */ }

  // 📈 주간 흐름 (2026-10-18 v287, 아버님 "이대로 진행") — 과목마다 최근 7일씩 4주 · 지난주와 견준 ↑↓ · 📤에도 같은 표(usage/weekly.md)
  //    표 하나 못 그려도 나머지 기록은 그대로 (새 칸 하나 때문에 📊가 비지 않게)
  try {
    const cw = card('📈 주간 흐름');
    cw.insertAdjacentHTML('beforeend', weeklyHtml(weeklyModel({ daily, math, profile: getProfileSnapshot(), logMax: LOG_MAX }, today)));
    main.appendChild(cw);
    // 폰처럼 좁으면 표가 옆으로 밀린다 — 처음엔 최근 주(오른쪽 끝)가 보이게
    for (const s of cw.querySelectorAll('.wk-scroll')) s.scrollLeft = s.scrollWidth;
  } catch (e) { console.warn('📈 주간 흐름 못 그림:', e); }

  const c1 = card('🎤 영어 — 이번 주 (최근 7일)'); // v478 — 이 칸은 영어 기록만 (모든 과목은 위 📈 주간 흐름)
  const sum = el('div', 'stats-summary');
  const kpi = (v, l) => { const k = el('div', 'stats-kpi'); k.appendChild(el('div', 'v', v)); k.appendChild(el('div', 'l', l)); return k; };
  sum.appendChild(kpi(fmtDur(wSec), '영어 시간'));
  sum.appendChild(kpi(`${wDays}일`, '영어 한 날'));
  sum.appendChild(kpi(`${wSent}문장`, '한 문장'));
  sum.appendChild(kpi(wAtt ? `${Math.round((wPass / wAtt) * 100)}%` : '-', `말하기 통과 (${wPass}/${wAtt})`));
  sum.appendChild(kpi(`⏭ ${wSkip}`, `직접 넘김 · 3번 해 보고 넘어감 ${wGave}`));
  sum.appendChild(kpi(wPz ? `${Math.round((wPzOk / wPz) * 100)}%` : '-', `🧩 퍼즐 정답 (${wPzOk}/${wPz})`));
  sum.appendChild(kpi(`${wRv}문장`, '🔁 복습한 문장'));
  sum.appendChild(kpi(`${rv.dueCount}문장`, `🔁 오늘 복습할 것 (👑 ${rv.graduated} 완성)`));
  sum.appendChild(kpi(fmtDur(allSec), '영어 전체 누적'));
  c1.appendChild(sum);
  const bars = el('div', 'stats-bars');
  const maxSec = Math.max(60, ...week.map((d) => d.seconds));
  for (const d of week) {
    const b = el('div', 'stats-bar' + (d.isToday ? ' today' : ''));
    b.appendChild(el('div', 'm', d.seconds ? fmtDur(d.seconds) : ''));
    const f = el('div', 'fill');
    f.style.height = `${Math.round((d.seconds / maxSec) * 60)}px`;
    b.appendChild(f);
    b.appendChild(el('div', 'd', d.label));
    bars.appendChild(b);
  }
  c1.appendChild(bars);
  // ⏳ 오늘 아이가 쓴 시간 연장권 (2026-10-01) — 부모가 모르는 사이 늘어난 시간이 없게
  const td = daily.find((d) => d && d.date === today);
  const ext = [['🔢 수학', td && td.mathExt], ['🎤 영어', td && td.enExt], ['📚 국어', td && td.korExt]].filter(([, n]) => Number(n) > 0).map(([ko, n]) => `${ko} +${Number(n) * EXTEND_MIN}분 (${Number(n)}개)`);
  if (ext.length) c1.appendChild(el('p', 'stats-note', `⏳ 오늘 진우가 시간 연장권을 썼어요 — ${ext.join(' · ')}`));
  main.appendChild(c1);

  // 2) 콘텐츠별
  const c2 = card('콘텐츠별 진행');
  const summ = contentSummary(items, records, cueCountOf, cueKeysOf); // 🎤 말한 문장은 지금 문장 열쇠로 (Codex 65차 #1)
  if (!summ.length) c2.appendChild(el('p', 'stats-empty', '아직 가져온 영상이 없어요'));
  for (const s of summ) {
    const wrap = el('div', 'stats-item');
    const row = el('div', 'stats-row');
    row.appendChild(el('span', 'name', s.title));
    row.appendChild(el('span', 'meta', s.broken
      ? '⚠️ 저장이 깨졌어요 — 다시 가져와 주세요 (기록은 남아 있어요)'
      : `${s.pct}% · ${s.done}/${s.total}문장 · 🎤 말한 문장 ${s.said} · ⭐${s.mastered}`));
    wrap.appendChild(row);
    const pg = el('div', 'stats-progress');
    const pf = el('div', 'fill'); pf.style.width = `${s.pct}%`; pg.appendChild(pf);
    wrap.appendChild(pg);
    wrap.appendChild(el('div', 'meta', `${fmtDur(s.seconds)} · 말하기 ${s.attempts ? Math.round((s.pass / s.attempts) * 100) + '%' : '-'} · 마지막: ${s.lastAt ? fmtDate(s.lastAt) : '-'}`));
    // 🔁 이 영상을 복습에 쓸지 (미니언즈처럼 미니언즈어·비명이 대부분인 것은 빼 둔다)
    if (!s.broken) wrap.appendChild(reviewToggle(items.find((it) => it.id === s.id)));
    c2.appendChild(wrap);
  }
  main.appendChild(c2);

  // 3) 어려워한 문장
  const c3 = card('어려워한 문장 TOP 10 — 누르면 그 문장으로 이동');
  const hard = hardSentences(records, 10);
  if (!hard.length) c3.appendChild(el('p', 'stats-empty', '아직 말하기 확인 기록이 충분하지 않아요'));
  const titleOf = new Map(items.map((it) => [it.id, it.title]));
  for (const r of hard) {
    const d = el('div', 'stats-hard');
    // 🔁 복습 단계를 앞에 붙여 이 문장이 얼마나 자리 잡았는지 보이게 (🥚 처음 … 👑 완성)
    d.appendChild(el('div', 'en', `${r.dueAt || (r.box || 0) >= GRADUATED ? `${stageIcon(r)} ` : ''}${r.en}`));
    if (r.ko) d.appendChild(el('div', 'ko', r.ko));
    const why = [];
    // ⏭ 직접 넘김과 3번 해 보고 넘어감을 따로 (v253) — 그 전 기록은 한 칸에 섞여 "넘어감"으로
    const btn = Number(r.speakSkipBtn) || 0;
    const gave = Number(r.speakGaveUp) || 0;
    const oldSkip = Math.max(0, (r.speakSkipped || 0) - btn - gave);
    if (btn) why.push(`⏭ 직접 넘김 ${btn}회`);
    if (gave) why.push(`3번 해 보고 넘어감 ${gave}회`);
    if (oldSkip) why.push(`넘어감 ${oldSkip}회(옛 기록)`);
    if (r.speakFail) why.push(`미달 ${r.speakFail}회`);
    if (r.speakAttempts) why.push(`최고 점수 ${Math.round((r.bestRatio || 0) * 100)}%`);
    why.push(`재생 ${r.plays}회`);
    d.appendChild(el('div', 'why', `${titleOf.get(r.itemId) || ''} · ${why.join(' · ')}`));
    d.addEventListener('click', () => openPlayer(r.itemId, { startTime: r.start }));
    c3.appendChild(d);
  }
  main.appendChild(c3);

  // 3-0) 💖 진우가 고른 문장 — 아이가 마음에 들어 담은 문장 (복습·받아쓰기·에세이에 먼저 나온다). 누르면 그 문장으로
  const favs = favList(records);
  if (favs.length) {
    const cF = card(`${FAV_ICON} 진우가 고른 문장 ${favs.length}개 — 누르면 그 문장으로 이동`);
    for (const r of favs.slice(0, 20)) {
      const d = el('div', 'stats-hard');
      d.appendChild(el('div', 'en', `${r.dueAt || (r.box || 0) >= GRADUATED ? `${stageIcon(r)} ` : ''}${r.en}`));
      if (r.ko) d.appendChild(el('div', 'ko', r.ko));
      d.appendChild(el('div', 'why', `${titleOf.get(r.itemId) || ''}${r.favAt ? ` · ${fmtDate(r.favAt)}에 고름` : ''}`));
      d.addEventListener('click', () => openPlayer(r.itemId, { startTime: r.start }));
      cF.appendChild(d);
    }
    if (favs.length > 20) cF.appendChild(el('p', 'stats-note', `최근 20개만 보여요 (전체 ${favs.length}개)`));
    cF.appendChild(el('p', 'stats-note', '고르기에는 보상이 없어요. 고른 문장은 🔁 복습 회차에 하루 한 번 덤으로 나오고(일정은 그대로), 받아쓰기·에세이 빈칸에도 먼저 써요.'));
    main.appendChild(cF);
  }

  // 3-1) 🎯 자주 놓치는 단어 — 따라 말하기에서 반복해서 안 나온 단어
  const missCount = Object.create(null); // 'constructor' 같은 단어가 상속 속성에 걸리지 않게
  for (const r of records) {
    const m = r.missed || {};
    for (const w of Object.keys(m)) {
      const n = m[w];
      if (!Number.isFinite(n)) continue;
      missCount[w] = (missCount[w] || 0) + n;
    }
  }
  const missTop = Object.keys(missCount).sort((a, b) => missCount[b] - missCount[a]).slice(0, 12);
  if (missTop.length) {
    const c3b = card('자주 놓치는 단어 — 따라 말할 때 안 들린 단어');
    const box = el('div', 'stats-missed');
    for (const w of missTop) {
      const chip = el('span', 'stats-missed-chip');
      chip.appendChild(el('b', '', w));
      chip.appendChild(el('span', 'n', ` ${missCount[w]}회`));
      box.appendChild(chip);
    }
    c3b.appendChild(box);
    c3b.appendChild(el('p', 'stats-note', '지금까지 음성 인식에 안 잡힌 누적 횟수예요(지금 발음이 나쁘다는 뜻은 아닙니다). 많이 나온 단어일수록 위에 오니, 같은 소리(th, r/l, 과거형 -ed)가 모이면 같이 연습해 보세요.'));
    main.appendChild(c3b);
  }


  // 3d) 🧬 키운 포켓몬 — 스톤은 "질"에서만 나오므로(개념 편 통과·👑 / 복습 다 맞힘·받아쓰기·단어 만점·에세이·영상 끝까지)
  //     여기 쌓인 레벨은 곧 "공부를 꾸준히 한 양"이다. 부모가 보는 지표로 삼을 만하다.
  const grown = growReport(getProfileSnapshot());
  if (grown && (grown.list.length || grown.evolved)) {
    const c3d = card('🧬 키운 포켓몬');
    const line = el('p', 'stats-note', `레벨업에 쓴 🔷🔶🟩🟪 스톤 ${grown.stones}개 · 진화 ${grown.evolved}번`);
    c3d.appendChild(line);
    const box = el('div', 'stats-missed');
    for (const g of grown.list.slice(0, 12)) {
      const chip = el('span', 'stats-missed-chip');
      chip.appendChild(el('b', '', g.ko));
      chip.appendChild(el('span', 'n', ` Lv${g.lv}${g.evo ? ` · 진화 ${g.evo}` : ''}`));
      box.appendChild(chip);
    }
    c3d.appendChild(box);
    c3d.appendChild(el('p', 'stats-note', `스톤은 문제를 맞히는 것만으로는 안 나옵니다 — 🔷는 개념 편을 통과할 때, 🔶는 ${ENGLISH_STONE_HOW} 나와요(영상은 길이에 따라 ${VIDEO_TIERS[0].stone}~${VIDEO_TIERS[VIDEO_TIERS.length - 1].stone}개와 💰 ${VIDEO_TIERS[0].coin}~${VIDEO_TIERS[VIDEO_TIERS.length - 1].coin}). 레벨이 높다는 건 그만큼 꾸준히 했다는 뜻이에요.`));
    main.appendChild(c3d);
  }

  // 3c) ✍️ 에세이 — 아이가 직접 쓴 문장 (부모가 보라고 남긴다)
  //   오랜만에 열었을 때 "어디부터 고쳐 줘야 하지"로 헤매지 않도록 두 덩어리로 나눈다:
  //   📮 고쳐 줄 글은 맨 위에 모아서(사진 한 장에 담기게), 이미 고쳐 준 글은 접어 둔다.
  const essayDays = daily
    .filter((d) => Array.isArray(d.essays) && d.essays.length)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  // 📮는 **오래된 날부터** — 번호가 오래된 글이 [1]이라 최신부터 그리면 [2][3][1] 순으로 보인다.
  //    고쳐 주는 순서도 묵은 글이 먼저다.
  const todoDays = splitEssayDays(essayDays, false).slice().reverse();
  // ★ 안 고쳐 준 글에는 날짜 제한을 두지 않는다 — 7일로 자르면 오랜만에 여신 날
  //   묵은 글이 화면에서 통째로 사라져 영영 고쳐 줄 수 없다. 자르는 건 끝난 글만.
  const doneDays = splitEssayDays(essayDays, true).slice(0, 7);
  if (todoDays.length || doneDays.length) {
    const todoCount = countEssays(todoDays);
    const doneCount = countEssays(doneDays);
    const cE = card(todoCount
      ? `✍️ 에세이 — 📮 고쳐 줄 글 ${todoCount}개`
      : '✍️ 에세이 — 다 고쳐 줬어요');
    // "언제 것까지 해 줬더라"에 직접 답하는 한 줄
    const lastDay = essayDays.find((d) => d.essays.some((e) => e && e.coachFix));
    cE.appendChild(el('p', 'stats-sub', lastDay
      ? `마지막으로 고쳐 준 글: ${lastDay.date} (${agoLabel(lastDay.date, today)})`
      : '아직 고쳐 준 글이 없어요'));
    // 💡 최근 7일 글감 (v388) — 진우가 시작 화면에서 글감을 골랐나 · 글감 낱말을 썼나
    const topicLine = topicWeekLine(daily, today);
    if (topicLine) {
      cE.appendChild(el('p', 'stats-sub', topicLine));
      cE.appendChild(el('p', 'stats-note', '💡 글감은 에세이 시작 화면에서 진우가 고른 것이에요(그날 셋 + 내 마음대로 · v388). 안 고르면 전처럼 자유롭게 써요. 글감 낱말 = 카드에 보인 영어 낱말 다섯 가운데 글에 쓴 것(-s·-ed·-ing 꼴도 같은 낱말). 보상은 글감과 상관없이 같아요.'));
    }

    // 아직 고쳐 주지 않은 글의 번호 — 화면에 그대로 보여 준다.
    // 복사 없이 **사진만 찍어 보내도** 번호가 남으므로 [번호] 줄로 되돌려 받을 수 있다.
    const todoNo = essayNumbers(todoDays);
    if (todoCount) {
      cE.appendChild(el('h3', 'stats-essay-head', '📮 여기까지만 사진으로 찍어 보내시면 돼요'));
      for (const d of todoDays) {
        cE.appendChild(el('p', 'stats-sub', d.date));
        for (const e of d.essays) cE.appendChild(essayBox(e, todoNo.get(essayKey(d.date, e.id))));
      }
    }
    if (doneCount) {
      const det = el('details', 'stats-essay-done');
      det.appendChild(el('summary', '', `✅ 이미 고쳐 준 글 ${doneCount}개 — 눌러서 보기`));
      for (const d of doneDays) {
        det.appendChild(el('p', 'stats-sub', d.date));
        for (const e of d.essays) det.appendChild(essayBox(e, 0));
      }
      cE.appendChild(det);
    }
    cE.appendChild(buildCoachTools(todoDays));
    main.appendChild(cE);
  }

  // 3e) 🔢 수학 — 분수 줄기 진도와 헷갈리는 오개념 (오답마다 붙은 이름표가 쌓인 것 — Codex 리뷰 #8)
  const ms = mathSummary(math);
  if (ms.rounds > 0 || ms.done > 0) {
    // 🐣 안다 = 다음 날 이후 확인을 통과한 칸 · 🥚 배우는 중 = 배운 날만 맞힌 칸 · 📏 = 진단으로 친 칸 (2026-10-01 ②)
    const cM = card(`🔢 수학 — 🐣 안다 ${ms.known} · 🥚 배우는 중 ${ms.learning} · 📏 진단 ${ms.placed} / 전체 ${ms.total} · 👑 ${ms.crowned}`);
    const weekMath = daily.filter((d) => week.some((w) => w.date === d.date));
    const q = weekMath.reduce((a, d) => a + (Number(d.mathQ) || 0), 0);
    const ok = weekMath.reduce((a, d) => a + (Number(d.mathOk) || 0), 0);
    cM.appendChild(el('p', 'stats-sub', `이번 주 ${q}문항 중 ${ok}개 정답 · 지금까지 ${ms.rounds}편`));
    // 🌱 학교 진도 먼저 · 선행 칸 쉬기 (v301) — 아버님이 끄고 켠다 (아이 화면에는 셈 없이 "잠깐 쉬는 칸"만)
    const restBox = el('div', 'stats-actions math-rest');
    restBox.appendChild(el('p', 'stats-sub', restLine(math)));
    restBox.appendChild(el('p', 'stats-note', '켜져 있으면 ☀️ 오늘의 수학은 4학년 칸 복습 → 통과가 실패보다 많은 칸 순서로 내고, 6학년·중1 칸은 내지 않아요. 켤 때 이미 배운 6학년·중1 칸은 복습을 쉬어요 — 사다리에서 열면 연습이고 기록은 그대로예요. 켠 뒤에 사다리에서 새로 배운 칸은 예전처럼 다음 날 확인해요. 끄면 예전처럼 ☀️가 가장 오래 밀린 복습부터 내요. 🎣 낚시터·🎒 대여행·🎟️ 손님 맞이의 「배운 수학」도 켜져 있으면 6학년·중1 칸을 내지 않아요(🥚 배우는 중 칸은 켜고 끄는 것과 상관없이 안 내요) — 낚시터는 다음에 열 때부터 바뀌어요. ⚔️ 수학 배틀·🚀 로켓단도 같은 칸에서 내요 — 지금 줄기에 그런 칸이 셋보다 적으면(6학년·중1 줄기 등) 모든 줄기의 그런 칸에서요(그런 칸이 하나도 없으면 예전처럼 지금 줄기 칸에서).'));
    const restBtn = el('button', 'btn', restOf(math).on ? '🌱 끄기 — 6학년·중1 칸도 ☀️·🎣에 다시' : '🌱 켜기 — 학교 진도 먼저');
    restBtn.type = 'button';
    restBtn.addEventListener('click', async () => {
      restBtn.disabled = true;
      try { await updateMath((m) => { setRest(m, !restOf(m).on, Date.now()); }); } catch { /* 다시 그리면 저장된 대로 보인다 */ }
      renderStats();
    });
    restBox.appendChild(restBtn);
    cM.appendChild(restBox);
    // 줄기마다 사다리 — 시작한 줄기(진단을 한 것)만 (2026-09-21: 분수 + 음수)
    for (const st of ms.stems.filter((s) => s.started)) {
      cM.appendChild(el('p', 'stats-sub', `${st.code}. ${st.label} — 🐣 ${st.known} · 🥚 ${st.learning}${st.placed ? ` · 📏 ${st.placed}` : ''} / ${st.total} · 👑 ${st.crowned}`));
      const rows = mathLadderOf(math, today, st.key);
      const lad = el('div', 'stats-missed');
      for (const r of rows) {
        const chip = el('span', 'stats-missed-chip' + (r.state === 'done' ? ' done' : ''));
        chip.appendChild(el('b', '', `${r.icon} ${r.name}`));
        if (r.due) chip.appendChild(el('span', 'n', ' 오늘 확인'));
        else if (r.rest) chip.appendChild(el('span', 'n', ' 🌱 쉼')); // v301
        lad.appendChild(chip);
      }
      cM.appendChild(lad);
    }
    if (ms.miss.length) {
      cM.appendChild(el('p', 'stats-sub', '헷갈리는 오개념 — 오답을 고를 때마다 쌓인 것'));
      const box = el('div', 'stats-missed');
      for (const m of ms.miss) {
        const chip = el('span', 'stats-missed-chip');
        chip.appendChild(el('b', '', m.tag));
        chip.appendChild(el('span', 'n', ` ${m.n}회`));
        box.appendChild(chip);
      }
      cM.appendChild(box);
      cM.appendChild(el('p', 'stats-note', '"분모끼리 더함"처럼 이름이 붙은 것이 진짜 오개념이에요. "틀린 줄 모름"·"오개념을 못 짚음"은 어디가 틀렸는지 못 찾은 것이고, "계산 실수"는 방법은 맞는데 셈만 틀린 거예요.'));
    }
    // 개념별로 — 어디서 자꾸 틀리다 언제 나아졌나 (아버님 요청 2026-09-20: 통계로 남겨 뒀다가 Claude에게 보여 주려고)
    const report = conceptReport(math);
    if (report.length) {
      cM.appendChild(el('p', 'stats-sub', '개념별 — 최근 편 결과(오래된 → 최근) · 얼굴별 정답 · 이 개념에서 헷갈린 것'));
      const tbl = el('table', 'stats-table math-report');
      const thead = el('thead'); const trh = el('tr');
      for (const h of ['개념', '통과/실패', '최근', '①②③⭐', '헷갈림']) trh.appendChild(el('th', '', h));
      thead.appendChild(trh); tbl.appendChild(thead);
      const tb = el('tbody');
      for (const r of report) {
        const tr = el('tr');
        tr.appendChild(el('td', '', `${r.stage ? `${STAGE_MARK[r.stage]} ` : ''}${r.name}`));
        tr.appendChild(el('td', 'num', `${r.passes}/${r.fails}`));
        const trail = el('td', 'trail');
        for (const t of r.trail) {
          // ⏹ 그만둔 편(v250) — 통과도 실패도 아닌 회색 점 · 💪 v262: 확인 차례에 틀린 뒤 그만둬 못 통과로 친 편은 빨간 ⏹, 칸을 지킨 확인 편은 노란 점
          //    💪 v279: 고친 실수 하나로 통과한 편은 초록 점에 💪
          const dot = el('span', t.quit ? `dot quit${t.rf ? ' rf' : ''}` : t.pass ? `dot ok${t.slip ? ' slip' : ''}` : `dot no${t.kept ? ' kept' : ''}`, t.quit ? '⏹' : t.pass ? (t.slip ? '💪' : '✔') : `${t.ok}`);
          dot.title = t.quit ? `${t.d} 그만둠 ${t.ok}/${t.n} (${t.of}문제 중)${t.rf ? ' — 확인 차례에 틀린 뒤라 못 통과로 침' : t.rq ? ' — 확인 차례에 틀린 뒤 그만둠(칸 그대로 · 그날은 연습)' : ''}` : `${t.d} ${t.ok}/${t.n}${t.kept ? ' — 💪 비슷한 문제를 맞혀 칸 그대로' : t.slip ? ' — 💪 비슷한 문제를 맞혀 통과' : ''}`;
          trail.appendChild(dot);
        }
        tr.appendChild(trail);
        // 🔢 숫자판으로 직접 쓴 답 — 보기를 찍을 때와 정답률이 다르면 찍고 있었던 것 (짐작한 값은 최근 셋)
        tr.appendChild(el('td', 'kinds', `${r.kinds.map((k) => `${k.label} ${k.ok}/${k.n}`).join(' · ')}${r.pad && r.pad[1] ? ` · ✍️ ${r.pad[0]}/${r.pad[1]}${r.guesses.length ? ` (짐작 ${r.guesses.join(', ')})` : ''}` : ''}`));
        tr.appendChild(el('td', 'miss', r.miss.map((x) => `${x.tag}×${x.n}`).join(', ')));
        tb.appendChild(tr);
      }
      tbl.appendChild(tb);
      const wrap = el('div', 'stats-table-wrap');
      wrap.appendChild(tbl);
      cM.appendChild(wrap);
      if (report.some((r) => r.pad && r.pad[1])) cM.appendChild(el('p', 'stats-note', '✍️는 숫자판으로 직접 쓴 답(정답/전체)이에요 — 보기로 풀 때보다 많이 낮으면 보기를 찍고 있었던 거예요. "짐작"은 어느 보기와도 다른 값을 쓴 것이에요.'));
      if (report.some((r) => r.trail.some((t) => t.slip))) cM.appendChild(el('p', 'stats-note', '💪 초록 💪 점은 한 문제를 틀렸지만 비슷한 문제를 맞히고 끝까지 풀어 통과한 편이에요(처음 배우기·연습, v279).'));
      if (report.some((r) => r.trail.some((t) => t.kept || t.rf))) cM.appendChild(el('p', 'stats-note', '💪 노란 점은 확인 편에서 한 문제만 틀리고 비슷한 문제를 맞혀 칸을 지킨 편이에요. 빨간 ⏹은 확인 차례에 틀린 뒤 그만둬서 못 통과로 친 편이에요(v376까지 · 한 칸 내려가고 다음 날 다시). v377부터는 그만둬도 칸이 그대로이고 그날만 연습이에요.'));
      const weak = report.filter((r) => r.weak && r.weak.rate < 0.6).map((r) => `${r.name}의 ${r.weak.label}(${r.weak.ok}/${r.weak.n})`);
      if (weak.length) cM.appendChild(el('p', 'stats-note', `약한 얼굴: ${weak.join(' · ')} — ①은 계산, ②는 남의 오류 찾기, ③은 왜 그런지, ⭐는 이야기 문제예요.`));
      // 🤔 아직 못 고친 유형 — 틀린 뒤 처음에 맞힌 적이 없는 것. 내일부터 오답 노트 회차에 나온다
      const open = report.flatMap((r) => (r.noteList || []).map((n) => ({ ...n, name: r.name })));
      if (open.length) {
        const dueN = open.filter((n) => n.d && n.d < today).length;
        cM.appendChild(el('p', 'stats-sub', `🤔 아직 못 고친 유형 ${open.length}개 — 틀린 뒤 처음에 맞힌 적이 없는 것 (${dueN ? `${dueN}개는 지금 🤔 버튼으로 풀 수 있고, ` : ''}오늘 틀린 것은 내일부터)`));
        const box = el('div', 'stats-missed');
        for (const n of open) {
          const chip = el('span', 'stats-missed-chip');
          chip.appendChild(el('b', '', `${n.name} ${n.label}`));
          chip.appendChild(el('span', 'n', ` ${n.tag ? n.tag + ' · ' : ''}${n.d.slice(5)}${n.again ? ` · 또 틀림 ${n.again}` : ''}${n.fx === 1 ? ' · 바로 고침' : ''}`));
          box.appendChild(chip);
        }
        cM.appendChild(box);
      }
    }
    // 🛡️ 꼼수 막기 기록 (v252, 노가다 탈출구 막기 5단계) — 📋 복사 글과 같은 줄(guardLines)이라 숫자가 같다
    const guard = guardLines(guardReport(math, today));
    cM.appendChild(el('p', 'stats-sub', guard[0]));
    const gl = el('ul', 'stats-guard');
    for (const t of guard.slice(1)) gl.appendChild(el('li', '', t));
    gl.appendChild(el('li', '', relearnLine(math, today))); // 📚 틀린 뒤 배움 한 장 · 그 뒤 비슷한 문제 (v302 — 📋 복사 글과 같은 줄)
    cM.appendChild(gl);
    // 📋 Claude에게 보여 줄 글 — 폰에서 복사해 대화창에 붙인다 (내보내기 JSON은 크고 사람이 못 읽는다)
    const copyRow = el('div', 'stats-actions');
    const copyBtn = el('button', 'btn', '📋 수학 기록 복사 (Claude에게 붙여 넣기)');
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', async () => {
      const text = mathReportText(math, today);
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = '✅ 복사했어요 — 대화창에 붙여 넣으세요';
      } catch {
        // 클립보드가 막힌 브라우저 — 글을 그대로 보여 주고 길게 눌러 복사하게
        const ta = el('textarea', 'stats-copy-fallback');
        ta.value = text; ta.readOnly = true; ta.rows = 8;
        copyRow.appendChild(ta); ta.select();
        copyBtn.textContent = '아래 글을 길게 눌러 복사하세요';
      }
      setTimeout(() => { copyBtn.textContent = '📋 수학 기록 복사 (Claude에게 붙여 넣기)'; }, 4000);
    });
    copyRow.appendChild(copyBtn);
    cM.appendChild(copyRow);
    main.appendChild(cM);
  }

  // 3f) ❓ 진우의 수학 질문 — 아빠가 답할 차례인 것과 진행 중인 것 (2026-09-21 아버님 제안: 모르는 걸 메모로 → 아빠+Claude 답 → 앱에 → 확인 → 문제 → 보상)
  const askList = activeAsks(math);
  const askSum = askSummary(math);
  if (askList.length || askSum.total) {
    const open = openAsks(math);
    const cA = card(`❓ 진우의 수학 질문 — 답할 차례 ${open.length}개`);
    cA.appendChild(el('p', 'stats-note', `기다리는 중 ${askSum.asked} · 다시 물음 ${askSum.again} · 답장 옴(아직 안 읽음) ${askSum.answered} · 이해함 ${askSum.understood} · 문제까지 고침 ${askSum.fixed} · 닫음 ${askSum.closed}`));
    for (const a of askList) {
      const it = el('div', 'stats-ask-item');
      it.appendChild(el('b', '', `❓${a.no} ${mathNameOf(a.concept)} · ${KIND_SHORT[a.k] || a.k} · ${a.d}`));
      it.appendChild(el('span', `st${ASK_OPEN.has(a.status) ? ' wait' : a.status === 'understood' ? ' done' : ''}`, STATUS_LABEL[a.status] || a.status));
      const det = el('details');
      det.appendChild(el('summary', '', '문제 · 진우 답 · 답장 보기'));
      const ln = askCardLines(a);
      det.appendChild(el('p', 'q', ln.q)); // .q = 줄바꿈 살림 (곱셈식 두 줄·② — Codex 14차 #9)
      det.appendChild(el('p', '', ln.mine));
      if (a.kid) det.appendChild(el('p', '', `진우 말: "${a.kid}"`));
      (a.replies || []).forEach((rp, i) => {
        det.appendChild(el('div', 'reply', `💬 답장 ${i + 1}: ${rp.text}`));
        const ag = (a.again || [])[i];
        if (ag) det.appendChild(el('p', '', `→ 진우: 아직 모르겠어요${ag.kid ? ` — "${ag.kid}"` : ''}`));
      });
      const closeB = el('button', 'btn btn-small', '닫기 — 답 없이 끝내기 (만나서 설명했을 때)');
      closeB.type = 'button';
      closeB.addEventListener('click', async () => { await updateMath((m) => { closeAsk(m, a.id); }); askMsg = `❓${a.no}을 닫았어요.`; renderStats(); });
      det.appendChild(closeB);
      it.appendChild(det);
      cA.appendChild(it);
    }
    const row = el('div', 'stats-coach-row');
    const copyBtn = el('button', 'btn', '📋 질문 복사 (Claude에게 붙여 넣기)');
    copyBtn.type = 'button';
    copyBtn.disabled = !open.length;
    const area = el('textarea', 'stats-coach-box');
    area.placeholder = '여기에 답을 붙여넣으세요 — 예)\n💬12 분모는 조각의 크기예요. 3/4은 4조각 중 3개…\n[bars 3/4 1/6]\n💬13 …';
    area.rows = 5;
    const applyBtn = el('button', 'btn btn-primary', '💬 답장 적용');
    applyBtn.type = 'button';
    const msg = el('p', 'stats-note', askMsg);
    askMsg = '';
    copyBtn.addEventListener('click', async () => {
      const text = asksText(math, today);
      let copied = false;
      try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); copied = true; } } catch { /* 아래에서 직접 고르게 한다 */ }
      if (!copied) { area.value = text; area.select(); }
      msg.textContent = copied ? `복사했어요 (질문 ${open.length}개). Claude 대화창에 붙여 넣고, 온 답을 아래 칸에 넣으세요.` : '복사가 막혀 있어요 — 아래 칸의 내용을 길게 눌러 복사하세요.';
    });
    applyBtn.addEventListener('click', async () => {
      const blocks = parseReplies(area.value);
      if (blocks.bad && blocks.bad.length) { msg.textContent = `번호를 못 읽은 💬 줄이 있어요: "${blocks.bad[0].slice(0, 30)}" — 💬12 처럼 번호를 붙여 주세요.`; return; }
      if (!blocks.length) { msg.textContent = '💬번호 로 시작하는 줄을 못 찾았어요. 예: 💬12 분모는 …'; return; }
      let n = 0;
      await updateMath((m) => { for (const b of blocks) if (applyReply(m, b.no, b.text)) n++; });
      if (!n) { msg.textContent = '해당하는 질문을 못 찾았어요 (번호가 다르거나 이미 끝난 질문이에요).'; return; }
      askMsg = `${n}개 답장을 넣었어요. 진우가 수학을 열면 📬로 먼저 보여요.`;
      area.value = '';
      renderStats();
    });
    row.appendChild(copyBtn);
    row.appendChild(applyBtn);
    cA.appendChild(row);
    cA.appendChild(area);
    cA.appendChild(msg);
    cA.appendChild(el('p', 'stats-note', '답은 아빠 이름으로 나가요. [bar 3/4] [pizza 1/4] [bars 1/4 1/6] [line -5..5] [walk -2 +5] [table □:1, 2, 3 / △:4, 8, 12] [steps 3 5 7] [rect 8x5] [para 10 4 3] [tri 10 4 3] [tris 5 5 6] [tria 50 60 ?70] [bgraph 2x5 명 사과:12 배:6] [lgraph 1x5 kg ~25 1월:26 2월:28] [pie 봄:30 여름:25 가을:45] [range 10..20 13● 17○] [sym x=5 ㄱ:5,4 ㄴ:2,2 ㄷ:5,0 ㄹ:8,2] [circle r=5] [circle half d=10] [cuboid 5 3 4] [prism n=5] [cyl r=3 h=7] [scale 2x + 3 | 11] [plane A(2,-3) lin=2] [stack 2 1 / 1 3] [fbar take 6/7 2/7] [fmul rep 2/5 3] [fsub 3 1/4 | 1 3/4] [dmul area 0.4 0.8] [ddiv fit 6.4 2.1] [place 27590300] [prot 0 75] [vmul 123 24] [vdiv 527 16] [move 8x6 ㄱ@2,3 ★@5,3] [shapes 처음=10/10/11 가=01/01/11] [seg 258] 같은 그림 지시문을 쓰면 그림으로 보여요. 비공개 저장소(math/replies.json)로 보내도 돼요 — Claude에게 부탁하면 됩니다(이 기기에 📤 열쇠가 있어야 받아요).'));
    main.appendChild(cA);
  }

  // 3d) ⭐ 아이가 "등급이 이상해요" 하고 보낸 신청 (아이 화면에서는 바로 안 바뀐다)
  const asks = listRarityAsks();
  if (asks.length) {
    const cR = card(`⭐ 등급 바꿔달라는 신청 ${asks.length}개 — 진우가 보낸 것`);
    cR.appendChild(el('p', 'stats-note', '등급은 곧 잡기 확률이에요 (흔함 45% · 보통 30% · 희귀 15% · 전설 3%). 맞다고 생각되면 옮겨 주세요.'));
    // ⏳ 패러독스(v424)는 도감 칸·이름표만 — 잡기 확률·값은 원래 ⭐ 그대로라 그것을 한 줄로
    if (asks.some((a) => a.to === RARITY_PARA)) cR.appendChild(el('p', 'stats-note', '⏳ 패러독스는 도감에서 따로 모이는 칸이에요 — 옮겨도 잡기 확률·값·교환은 원래 ⭐ 등급 그대로예요.'));
    // 하나씩 누르고 화면을 다시 내리는 게 번거로워서 일괄 처리를 위에 둔다
    const bulk = el('div', 'stats-ask-bulk');
    const allYes = el('button', 'btn btn-primary', `✅ ${asks.length}개 전부 옮겨 주기`);
    allYes.type = 'button';
    allYes.addEventListener('click', () => { for (const a of asks) decideRarity(a.id, true); renderStats(); });
    const allNo = el('button', 'btn', '전부 그대로 두기');
    allNo.type = 'button';
    allNo.addEventListener('click', () => { for (const a of asks) decideRarity(a.id, false); renderStats(); });
    bulk.appendChild(allYes);
    bulk.appendChild(allNo);
    cR.appendChild(bulk);
    for (const a of asks) {
      const mon = ROSTER.find((m) => m.id === a.id);
      const row = el('div', 'stats-ask');
      row.appendChild(el('div', 'stats-ask-name', `${mon ? mon.ko : '#' + a.id}`));
      const keep = a.to === RARITY_PARA ? RARITY[rarityOf(a.id)] : null; // ⏳로 옮겨도 셈은 이 ⭐ (v424)
      row.appendChild(el('div', 'stats-ask-move', `${RARITY[a.from].stars} ${RARITY[a.from].label}  →  ${RARITY[a.to].stars} ${RARITY[a.to].label}${keep ? ` (잡기는 ${keep.stars} ${keep.label} 그대로)` : ''}`));
      const btns = el('div', 'stats-ask-btns');
      const yes = el('button', 'btn btn-primary', '옮겨 주기');
      yes.type = 'button';
      yes.addEventListener('click', () => { decideRarity(a.id, true); renderStats(); });
      const no = el('button', 'btn', '그대로 두기');
      no.type = 'button';
      no.addEventListener('click', () => { decideRarity(a.id, false); renderStats(); });
      btns.appendChild(no);
      btns.appendChild(yes);
      row.appendChild(btns);
      cR.appendChild(row);
    }
    main.appendChild(cR);
  }

  // 4) 복습 단어장
  const wordRv = wordSummary(vocabViews, today); // 🔤 출제와 같은 자격으로 센다 (Codex #7)
  const c4 = card(wordRv.due || wordRv.graduated
    ? `복습 단어장 — 아이가 찾아본 단어 (복습할 차례인 단어 ${wordRv.due}개 · 👑 ${wordRv.graduated}개 완성)`
    : '복습 단어장 — 아이가 찾아본 단어');
  const vv = vocabViews.filter((v) => v.taps > 0 || v.views > 1).sort((a, b) => (b.taps - a.taps) || (b.views - a.views) || (b.lastAt - a.lastAt)).slice(0, 40);
  if (!vv.length) c4.appendChild(el('p', 'stats-empty', '아직 단어 패널을 열어본 기록이 없어요'));
  else {
    const box = el('div');
    for (const v of vv) {
      const ch = el('span', 'stats-chip');
      ch.appendChild(el('b', '', v.word));
      ch.appendChild(document.createTextNode(` ${v.meaning}`));
      ch.appendChild(el('small', '', `×${v.taps || v.views}`));
      box.appendChild(ch);
    }
    c4.appendChild(box);
  }
  main.appendChild(c4);

  // 5) 최근 세션
  const c5 = card('최근 학습 세션');
  const ss = sessions.filter((s) => (s.seconds || 0) >= 30);
  if (!ss.length) c5.appendChild(el('p', 'stats-empty', '아직 기록이 없어요'));
  for (const s of ss) {
    const row = el('div', 'stats-row');
    const range = s.firstIdx !== null && s.firstIdx !== undefined ? ` #${s.firstIdx + 1}→#${(s.lastIdx || 0) + 1}` : '';
    row.appendChild(el('span', 'name', `${fmtDate(s.startedAt)} ${s.title}${range}`));
    row.appendChild(el('span', 'meta', `${fmtDur(s.seconds)} · ${s.sentences}문장${s.speakAttempts ? ` · 말하기 ${s.speakPass}/${s.speakAttempts}` : ''}${s.puzzles ? ` · 퍼즐 ${s.puzzleSolved}/${s.puzzles}` : ''}`));
    c5.appendChild(row);
  }
  main.appendChild(c5);

  main.appendChild(el('p', 'stats-empty', `기록은 이 기기 안에 저장돼요(☁️ 자동 백업을 켠 기기는 하루 한 번 비공개 저장소에도). 위 "내보내기"로 파일 백업, "가져오기"로 다른 기기 기록 합치기. (${relDay(today, today)} 기준)`));
}

// ───────────────────── 🛟 기록 지키기 (부모 화면에서만) ─────────────────────

/**
 * 기록이 비어 있는데 기기 안 사본에는 남아 있을 때만 나온다.
 * 자동으로 되돌리지 않는 이유: 사본이 낡았을 수도 있고, 되돌리는 건 부모가 알고 눌러야 한다.
 */
function renderRestoreOffer(main) {
  const box = card('💾 기록 되돌리기'); // (🛟는 Emoji 14라 태블릿에서 네모 → 💾 · v436)
  box.hidden = true;
  main.appendChild(box);
  restoreOffer().then((offer) => {
    if (!offer) { box.remove(); return; }
    const when = daysSince(offer.savedAt);
    box.hidden = false;
    box.appendChild(el('p', 'stats-note', `공부 기록이 비어 있어요. 기기 안에 남아 있는 사본으로 되돌릴 수 있어요 (${when === 0 ? '오늘' : `${when}일 전`} 저장됨).`));
    box.appendChild(el('p', 'stats-row', offer.summary));
    const btn = el('button', 'btn btn-primary', '💾 이 사본으로 되돌리기');
    btn.addEventListener('click', async () => {
      if (!confirm(`사본으로 되돌릴까요?\n\n${offer.summary}\n\n지금 기록과 합쳐지며, 큰 값이 남습니다.`)) return;
      btn.disabled = true;
      try {
        const n = await restoreFromMirror();
        await reloadDaily();
        await reloadProfile();
        alert(`기록 ${n}건을 되돌렸어요`);
        renderStats();
      } catch (e) {
        btn.disabled = false;
        alert(`되돌리기 실패: ${e.message}`);
      }
    });
    box.appendChild(btn);
  }).catch(() => box.remove());
}

/** 진짜 백업은 파일이다 — 주 1회 아버님께만 알린다 (사이트 데이터를 지우면 기기 안 사본도 같이 사라진다) */
/**
 * 📤 Claude에게 기록 보내기 (2026-10-06) — 열쇠(GitHub fine-grained token)를 넣고, 마지막으로 보낸 때를 보고, 바로 보낸다.
 * 열쇠는 이 기기에만 (📊는 비밀번호 뒤). 저장소는 비공개 — 공개 저장소(신코치)에는 아이 기록을 올리지 않는다.
 */
/**
 * 💌 진우에게 한 줄 (2026-10-18 v288, 아버님 "이대로 진행") — 집에 계실 때 태블릿에서 바로 남긴다(이 기기에만).
 * 밖에서는 Claude에게 "진우에게: …"라고 하면 비공개 저장소로 온다. 보낸 말마다 읽었나(진우가 [💗 고마워요]·[📮 답장하러 가기]를 누른 때)를 보여 준다
 */
function renderLetterCard(main) {
  const box = card('💌 진우에게 한 줄');
  // 🔍 Codex 95차 #4: "이 기기에만"이라고 했는데 📤에는 메시지와 읽은 때가 함께 간다 — 실제와 맞춘다
  box.appendChild(el('p', 'stats-note', `집에서 바로 남겨요 — 이 태블릿에 저장되고, 진우가 홈(과목 고르기)에 가면 맨 위에 보여요. 📤 기록 보내기에는 메시지와 읽은 때가 함께 가요(비공개 저장소). 밖에서는 Claude에게 "진우에게: …"라고 말하면 보내 줘요. ${MSG_LEN}자까지 · 보상은 없어요.`));
  const wrap = el('div', 'letter-write');
  const who = el('div', 'letter-write-row');
  let from = '아빠';
  for (const f of Object.keys(FROM)) {
    const lab = el('label', 'radio');
    const r = document.createElement('input');
    r.type = 'radio';
    r.name = 'letter-from';
    r.checked = f === from;
    r.addEventListener('change', () => { if (r.checked) from = f; });
    lab.appendChild(r);
    lab.appendChild(document.createTextNode(` ${FROM[f]} ${f}`));
    who.appendChild(lab);
  }
  const row = el('div', 'letter-write-row');
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'letter-write-text';
  input.maxLength = MSG_LEN;
  input.placeholder = `진우에게 한 줄 (${MSG_LEN}자까지)`;
  const go = el('button', 'btn btn-primary', '💌 남기기');
  go.type = 'button';
  row.appendChild(input);
  row.appendChild(go);
  const say = el('p', 'stats-note', '');
  const sent = el('ul', 'letter-sent');
  const p2 = (n) => String(n).padStart(2, '0');
  const fmt = (t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const draw = () => {
    sent.innerHTML = '';
    const seen = seenNow();
    const list = allMsgs().slice(-5).reverse();
    if (!list.length) sent.appendChild(el('li', '', '아직 보낸 말이 없어요'));
    for (const m of list) {
      const short = [...m.text].length > 18 ? `${[...m.text].slice(0, 18).join('')}…` : m.text;
      sent.appendChild(el('li', '', `${fmt(m.at)} ${iconOf(m)} ${m.from}${m.id.startsWith('l') ? '' : '(Claude로)'}: "${short}" — ${seen[m.id] ? `💗 읽음 ${fmt(seen[m.id])}` : '아직'}`));
    }
  };
  go.addEventListener('click', () => {
    const r = addLocal(from, input.value);
    if (!r.ok) { say.textContent = r.why === 'save' ? '이 기기에 저장이 안 됐어요 — 글은 그대로 두었으니 다시 눌러 주세요' : '한 줄을 써 주세요'; return; }
    input.value = '';
    say.textContent = '💌 남겼어요 — 진우가 홈에 가면 맨 위에 보여요';
    draw();
  });
  wrap.appendChild(who);
  wrap.appendChild(row);
  wrap.appendChild(say);
  wrap.appendChild(el('p', 'stats-note', '보낸 말 · 읽었나 (최근 5개)'));
  wrap.appendChild(sent);
  box.appendChild(wrap);
  draw();
  main.appendChild(box);
}

/** 🎂 생일 파티 (v453) — 받은 설정·본 때·고른 친구 · [🎂 미리 보기](저장 안 함) · 날짜·글은 비공개 저장소에서 온다 */
function renderBdayCard(main) {
  const box = card('🎂 생일 파티');
  const say = el('p', 'stats-note', '불러오는 중…');
  const go = el('button', 'btn', '🎂 파티 미리 보기 (저장 안 함)');
  go.type = 'button';
  box.appendChild(say);
  box.appendChild(go);
  main.appendChild(box);
  import('./bdayview.js').then((m) => {
    say.textContent = m.bdayStatusLine();
    go.addEventListener('click', () => m.openBday({ preview: true }));
  }).catch(() => { say.textContent = '파티 화면을 못 불러왔어요'; go.disabled = true; });
}

/** 🏆 명예의 전당 (v490) — 본 때·고른 친구 · [🏆 미리 보기](저장 안 함 · 레벨 100 전에도 열린다) */
function renderHallCard(main) {
  const box = card('🏆 명예의 전당');
  const say = el('p', 'stats-note', '불러오는 중…');
  const go = el('button', 'btn', '🏆 명예의 전당 미리 보기 (저장 안 함)');
  go.type = 'button';
  box.appendChild(say);
  box.appendChild(go);
  main.appendChild(box);
  import('./hallview.js').then((m) => {
    say.textContent = m.hallStatusLine();
    go.addEventListener('click', () => m.openHall({ preview: true }));
  }).catch(() => { say.textContent = '명예의 전당 화면을 못 불러왔어요'; go.disabled = true; });
}

function renderUploadCard(main) {
  const box = card('📤 Claude에게 기록 보내기');
  const token = getToken();
  const st = uploadState();
  const fmt = (t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  box.appendChild(el('p', 'stats-note', token
    ? `수학 기록·❓ 질문·✍️ 고칠 에세이 글·✍️ 국어 생각 쓰기를 비공개 저장소(${DATA_REPO})에 저절로 올려요 — 앱을 열 때·홈으로 올 때·앱을 내릴 때, 10분에 한 번까지(생각 쓰기는 보낼 때 바로). Claude에게 "기록 봐 줘"·"국어 답 봐 줘"라고만 하면 돼요.`
    : `사진·복사 없이 Claude가 바로 볼 수 있게, 수학 기록을 비공개 저장소(${DATA_REPO})에 올려요. GitHub에서 만든 열쇠(fine-grained token)를 아래에 한 번 넣어 주세요 — 이 태블릿에만 저장돼요.`));
  const status = el('p', 'stats-sub', '');
  const paint = (s) => {
    status.textContent = !s || !s.at ? '아직 보낸 적이 없어요' : s.ok ? `✅ 마지막으로 보낸 때: ${fmt(s.at)}` : `❌ ${fmt(s.at)} 못 보냈어요 — ${s.why}`;
  };
  if (token) {
    paint(st);
    box.appendChild(status);
    // 📥 아빠 교정·❓ 답장 받기 결과 — 못 받았으면 까닭 (아이 화면은 조용히, 여기서만 — Codex 36차 #4)
    box.appendChild(el('p', 'stats-sub', readSummary(readState(), fmt)));
    // ✍️ 국어 생각 쓰기 — 답장 기다리는 글이 있으면 Claude에게 "국어 답 봐 줘" (v237)
    // 🖊️ 논술 짧은 글(v304, N##)도 같은 목록 — 몇 개가 논술인지 덧붙인다
    const wtodo = writeTodo((getProfileSnapshot() || {}).korWrites, []);
    const waiting = wtodo.length;
    const nsWait = wtodo.filter((t) => String(t.card).startsWith('N')).length;
    const rsWait = wtodo.filter((t) => String(t.card).startsWith('R')).length; // 💡 논술 내 이유 한 줄 (v355, R##)
    const inc = [nsWait ? `🖊️ 논술 짧은 글 ${nsWait}개` : '', rsWait ? `💡 논술 내 이유 ${rsWait}개` : ''].filter(Boolean).join(' · ');
    box.appendChild(el('p', 'stats-sub', waiting ? `✍️ 국어 생각 쓰기: 답장 기다리는 글 ${waiting}개${inc ? ` (${inc} 포함)` : ''} — Claude에게 "국어 답 봐 줘"` : '✍️ 국어 생각 쓰기: 답장 기다리는 글 없음'));
    const row = el('div', 'stats-actions');
    const send = el('button', 'btn btn-primary', '📤 지금 보내기');
    send.type = 'button';
    send.addEventListener('click', async () => {
      send.disabled = true; send.textContent = '보내는 중…';
      let r = await sendReport({ force: true }).catch((e) => ({ ok: false, why: String(e) }));
      if (r.skipped && getToken()) r = await sendReport({ force: true }).catch((e) => ({ ok: false, why: String(e) })); // 저절로 보내던 것과 겹쳤다 — 한 번 더
      paint(uploadState());
      send.disabled = false; send.textContent = r.ok ? '✅ 보냈어요' : '📤 다시 보내기';
    });
    row.appendChild(send);
    const del = el('button', 'btn', '열쇠 지우기');
    del.type = 'button';
    del.addEventListener('click', () => { clearToken(); renderStats(); });
    row.appendChild(del);
    box.appendChild(row);
  } else {
    const row = el('div', 'stats-actions');
    const input = el('input', 'stats-token');
    input.type = 'password';
    input.autocomplete = 'off';
    input.placeholder = 'github_pat_… 열쇠 붙여 넣기';
    const save = el('button', 'btn btn-primary', '열쇠 넣고 보내 보기');
    save.type = 'button';
    save.addEventListener('click', async () => {
      if (!setToken(input.value)) { status.textContent = '열쇠 모양이 아니에요 — github_pat_로 시작하는 긴 글을 통째로 붙여 넣어 주세요'; return; }
      input.value = '';
      save.disabled = true; status.textContent = '보내 보는 중…';
      const r = await sendReport({ force: true }).catch((e) => ({ ok: false, why: String(e) }));
      if (!r.ok) { clearToken(); status.textContent = `❌ 못 보냈어요 — ${r.why} (열쇠는 지웠어요, 다시 넣어 주세요)`; save.disabled = false; return; }
      renderStats();
    });
    row.appendChild(input);
    row.appendChild(save);
    box.appendChild(row);
    box.appendChild(status);
  }
  main.appendChild(box);
}

/**
 * ☁️ 자동 백업 (v361) — 이 기기의 마지막 백업 · 「지금 백업하기」(⚙에서 켠 기기만) · 「백업에서 되살리기」(새 태블릿 — 📤 열쇠가 있으면)
 * 되살리기는 📊 가져오기와 같은 병합(db.importStats)이라 지우는 것은 없다 · 영상은 같은 파일을 다시 넣으면 진도가 이어진다(👻 ghosts.js)
 */
function renderCloudCard(main) {
  const box = card('☁️ 자동 백업');
  const p2 = (n) => String(n).padStart(2, '0');
  const fmt = (t) => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const line = el('p', 'stats-sub', backupLineNow(fmt));
  box.appendChild(line);
  const token = getToken();
  const row = el('div', 'stats-actions');
  if (cloudOn() && token) {
    const now = el('button', 'btn', '☁️ 지금 백업하기');
    now.type = 'button';
    now.addEventListener('click', async () => {
      now.disabled = true; now.textContent = '올리는 중…';
      let r = await runBackup({ force: true }).catch((e) => ({ ok: false, why: String(e) }));
      // 저절로 하던 백업과 겹쳐 그 결과를 받았다 — 한 번 더 (force면 나올 수 없는 까닭들)
      if (r.skipped && ['done', 'same', 'wait'].includes(r.why)) r = await runBackup({ force: true }).catch((e) => ({ ok: false, why: String(e) }));
      line.textContent = backupLineNow(fmt);
      now.disabled = false; now.textContent = r.ok ? '✅ 올렸어요' : '☁️ 다시 해 보기';
    });
    row.appendChild(now);
  }
  if (token) {
    const back = el('button', 'btn', '☁️ 백업에서 되살리기');
    back.type = 'button';
    back.addEventListener('click', () => { back.disabled = true; openRestore(box, fmt).catch(() => {}); });
    row.appendChild(back);
    box.appendChild(row);
  } else {
    box.appendChild(el('p', 'stats-note', '새 태블릿이면: 위 📤 카드에 열쇠를 넣으면 여기에 「☁️ 백업에서 되살리기」가 생겨요.'));
  }
  main.appendChild(box);
}

/** ☁️ 되살리기 칸 — 최근 백업을 고르고, 무엇을 되살리는지 본 뒤, 확인을 받고 합친다 */
async function openRestore(box, fmt) {
  const panel = el('div', 'cloud-restore');
  box.appendChild(panel);
  panel.appendChild(el('p', 'stats-note', '순서: ① 📤 열쇠 넣기 → ② 여기서 되살리기 → ③ 영상을 다시 넣기(아빠 PC의 같은 영상 파일) — 그러면 영상마다 진도가 이어져요. 지금 기록과 합쳐요 — 잡은 포켓몬은 양쪽 다 남고 지우는 것은 없어요. 새 기기면 💰·🎒 가방·🥚 알·파트너는 백업 쪽으로 맞춰요.'));
  const say = el('p', 'stats-sub', '백업 목록을 받는 중…');
  panel.appendChild(say);
  let list;
  try { list = await listBackups(); } catch (e) { say.textContent = `❌ 목록을 못 받았어요 — ${e.message}`; return; }
  if (!list.length) { say.textContent = '아직 올라온 백업이 없어요 (⚙에서 「이 기기를 매일 백업」을 켠 기기가 올려요)'; return; }
  say.textContent = '되살릴 백업 (최근 것부터)';
  const pick = document.createElement('select');
  pick.className = 'cloud-pick';
  list.forEach((f, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = `${f.day} (${sizeText(f.size)})`; pick.appendChild(o); });
  const sum = el('p', 'stats-row', '');
  const go = el('button', 'btn btn-primary', '☁️ 이 백업으로 되살리기');
  go.type = 'button';
  go.disabled = true;
  panel.appendChild(pick);
  panel.appendChild(sum);
  panel.appendChild(go);
  let data = null;
  let seq = 0; // 고른 백업을 바꾸면 늦게 온 옛 것은 버린다
  const load = async () => {
    const my = ++seq;
    data = null; go.disabled = true; sum.textContent = '받는 중…';
    try {
      const d = await loadBackup(list[Number(pick.value)]);
      if (my !== seq) return;
      data = d;
      const s = backupSummary(d);
      sum.textContent = `${s.device ? `${s.device} · ` : ''}${s.at ? `${fmt(Date.parse(s.at))}에 올림 · ` : ''}${summaryLine(s)}`;
      go.disabled = false;
    } catch (e) {
      if (my === seq) sum.textContent = `❌ ${e.message}`;
    }
  };
  pick.addEventListener('change', () => { load(); });
  go.addEventListener('click', async () => {
    if (!data) return;
    const d = data;
    const day = list[Number(pick.value)].day;
    if (!confirm(`${day} 백업으로 되살릴까요?\n\n${summaryLine(backupSummary(d))}\n\n지금 기록과 합쳐요 — 잡은 포켓몬은 양쪽 다 남고, 지우는 것은 없어요.`)) return;
    go.disabled = true; pick.disabled = true; sum.textContent = '되살리는 중…';
    try {
      const r = await restoreBackup(d);
      await reloadDaily();
      await reloadProfile();
      // 새 기기(줄지 않는 수 하나라도 백업이 큼)면 백업이 앞서 💰·가방·알·파트너도 백업 쪽 · 쓰던 기기에 합쳤으면 도감 종 수만 (그 뒤 진화·판 것이 있다 — cloudbackup.restoreBackup)
      const mons = `🎒 포켓몬 ${r.got.have}마리 · 도감 ${r.got.species}종 (백업: ${r.want.have}마리 · ${r.want.species}종)${r.lead ? ' — 💰·🎒 가방·🥚 알·파트너는 백업 쪽으로' : ' — 이 기기가 그 백업 뒤에 쓴 기기라 지금 기록을 앞에 두고 합쳤어요'} ${r.same ? '✅' : '⚠️ 백업보다 적어요 — Claude에게 알려 주세요'}`;
      const vids = r.ghosts ? `\n🎬 영상 ${r.ghosts}편은 같은 영상 파일을 다시 넣으면 진도가 이어져요${r.already ? ` (이미 넣은 ${r.already}편은 🗑로 지우고 다시 넣어 주세요)` : ''}` : '';
      alert(`기록 ${r.n}건을 되살렸어요\n\n${mons}${vids}`);
      renderStats();
    } catch (e) {
      go.disabled = false; pick.disabled = false;
      sum.textContent = `❌ 되살리기 실패 — ${e.message}`;
    }
  });
  await load();
}

function renderBackupReminder(main) {
  if (backupFresh(readBackupState())) return; // ☁️ 자동 백업이 되고 있으면 손 백업 알림은 안 띄운다 (v361)
  const last = lastFileBackup();
  if (!needsFileBackup(last)) return;
  const d = daysSince(last);
  const box = card('💾 파일로 백업할 때가 됐어요');
  box.appendChild(el('p', 'stats-note', d === null
    ? '아직 한 번도 파일로 백업하지 않았어요. 기기 안 사본은 사이트 데이터를 지우면 같이 사라져요 — 파일 하나를 받아 두면 안전해요.'
    : `마지막 파일 백업이 ${d}일 전이에요. 파일 하나를 받아 두면 태블릿을 초기화해도 도감·코인이 안 사라져요.`));
  const btn = el('button', 'btn btn-primary', '💾 지금 파일로 백업하기');
  btn.addEventListener('click', () => { doExport(); box.remove(); });
  box.appendChild(btn);
  main.appendChild(box);
}

// ───────────────────── 내보내기 / 가져오기 ─────────────────────

async function doExport() {
  const data = await exportStats();
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `shincoach-기록-${todayKey().replace(/-/g, '')}.json`;
  document.body.appendChild(a);
  a.click();
  markFileBackup(); // 주 1회 알림 기준 — 누른 시점을 기록
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 2000);
}

function doImport(file) {
  const fr = new FileReader();
  fr.onload = async () => {
    try {
      const { n } = await restoreBackup(JSON.parse(fr.result)); // 새 기기면 백업이 앞선다 — 자동 백업 되살리기와 같은 길 (v394)
      await reloadDaily();
      await reloadProfile();
      alert(`기록 ${n}건을 가져왔어요`);
      renderStats();
    } catch (e) {
      alert(`가져오기 실패: ${e.message}`);
    }
  };
  fr.readAsText(file);
}

let backTo = 'home'; // 📊를 연 화면 — 뒤로 가면 거기로 (홈·영어·수학 어디서든 연다, 2026-09-20)

export function initStats({ showView, requirePin }) {
  // 홈·영어·수학 상단의 📊 전부 — 어느 화면에서 열었는지 기억해 두고 거기로 돌아간다
  for (const b of document.querySelectorAll('[data-open="stats"]')) {
    b.addEventListener('click', () => {
      const from = visibleView();
      requirePin(() => { backTo = from; showView('stats'); renderStats(); });
    });
  }
  $('btn-stats-back').addEventListener('click', () => showView(backTo));
  $('btn-stats-export').addEventListener('click', doExport);
  $('stats-import-file').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) doImport(f);
    e.target.value = '';
  });
}
