// 📤 Claude에게 기록 보내기 (2026-10-06, 아버님: "매번 사진을 찍어서 보여주는 거 말고 앱에서 바로 github에 올리고 그걸 니가 확인해서 피드백을 주는 방법은 없을까?")
//
// 신코치 저장소(jjinuchung/shincoach)는 **공개**라 아이 기록(이름·질문·글)을 올리면 인터넷에 그대로 공개된다
//   → 기록만 받는 **비공개** 저장소 jjinuchung/shincoach-data에 올린다. Claude는 아버님 "기록 봐 줘"에 거기서 읽는다.
// 열쇠: 아버님이 GitHub에서 만든 fine-grained token (이 저장소 하나 · Contents 읽기/쓰기 · 기한 1년).
//   📊(비밀번호 뒤)에서 한 번 넣으면 **이 기기 localStorage에만** 둔다. ★ 코드(공개 저장소)에는 절대 넣지 않는다.
//   (같은 jjinuchung.github.io 주소의 다른 Pages도 localStorage를 같이 쓰지만, 공개 Pages는 신코치뿐이다)
// 올리는 것: math/YYYY-MM-DD.md (📋 수학 기록 글 + ❓ 답할 차례인 질문 글 — 같은 날은 덮어쓴다)
//           math/latest.json (수학 기록 원본 전체 — 복사 글은 12개념까지라 진단은 원본으로)
//           essay/todo.md · essay/todo.json (✍️ 아직 아빠가 고쳐 주지 않은 글 — 📊 "📮 고쳐 주세요"와 같은 글·같은 [번호], 2026-10-06 v199)
//           korean/todo.md · korean/todo.json (✍️ 국어 서술형 — 답장 기다리는 글, 2026-10-11 v237 · 하나도 없으면 빈 목록도 올린다)
//           english/YYYY-MM-DD.md (🎤 영어 기록 요약 — 최근 7일 넘김·말하기 · 영상별 말해 본 문장, 2026-10-14 v253 · 같은 날은 덮어쓴다)
//           korean/YYYY-MM-DD.md (📚 국어 기록 요약 — 국어 시간 · 글마다 별·틀린 물음 · 잘못 읽기 · 낱말 · 퍼즐 · 생각 쓰기, 2026-10-14 v254 · korreport.js)
//           usage/YYYY-MM-DD.md (🕒 앱 사용 기록 — 최근 7일 앱을 연 수 · 쓴 때 · 화면마다 머문 시간 · ⏳ 과목 시간, 2026-10-16 v272 · usage.js)
//           english/library.md (📚 태블릿 영상 전체 — 제목·넣을 때 고른 파일 이름·넣은 날·진도, v277 · 날짜 없이 늘 최신)
//           reward/YYYY-MM-DD.md (🎮 보상 쪽 — 지금 가진 것 · 최근 7일 날마다 누적의 차이, v278 · rewardlog.js)
//           usage/upload-log.md (📤 올리기 실패 — 최근 14일, 실패는 이 기기에 적어 두었다가 다음에 올릴 때, v278)
//           usage/crash-log.md (🛑 앱이 저절로 꺼진 기록 — 최근 14일, 다음에 켤 때 이 기기에 적어 두었다가, v292 · blackbox.js)
//           usage/feedback.md (📬 교정·답장이 닿았나 — 붙은 때·진우가 본 때·해 본 것, v314 · feedback.js · 날짜 없이 늘 최신)
//           usage/날짜.md 머리에 🏷️ 앱 판 줄 (v314 · version.js)
//           grammar/YYYY-MM-DD.md (📝 영어 문법 — 단원마다 ⭐·✅·다시 · 오개념별 틀린 수 · 🎁 깜짝 포켓몬 · 최근 7일, v348 · grammar.grammarMd · 한 번도 안 했으면 안 만든다)
//           letters/todo.md · letters/todo.json (📮 포켓몬 편지 — 판단 기다리는 답장, v351 · letters.letterTodo · 하나도 없으면 빈 목록도 올린다
//             · todo.md 머리에 📮 지금 우체통 한 줄 — 처음 연 날·지금 편지·띠 글·🌟, v357 · letters.letterStatusLine)
//           english/tests.md (🎬 영어 영상 시험 — 영상마다 넘은 단계·단계별 최고·받은 칸·판·처음 넘은 날·유형별 틀린 수 · 🎯 영어 잡기 기회 · 받아 둔 원고의 시험이 있는 영상과 열림,
//             v430 · entest.testsMd · 날짜 없이 늘 최신 · 받아 둔 원고도 시험 기록도 없으면 안 만든다 · 문제·대사는 싣지 않는다)
//           backup/YYYY-MM-DD.json.gz (☁️ 전체 기록 백업 — ⚙에서 켠 기기만 하루 한 번, v361 · cloudbackup.js가 이 파일의 putFile·listDir·getRawFile로 — 📤 보내기와 따로)
// 언제: 앱을 열 때 · 🏠 홈으로 돌아올 때 · 앱을 내릴 때 — 10분에 한 번까지, 내용이 그대로면 안 올린다.
//       📊 "📤 지금 보내기"는 바로. 못 올려도 앱은 그대로이고 진우 화면엔 아무것도 안 뜬다 (다음에 다시).
// 받는 것 (2026-10-07 Codex 35차 #1 — 전엔 공개 저장소 coach/fixes.json·coach/math/replies.json으로 배포해 진우 글·질문이 공개됐다):
//           essay/fixes.json (✍️ 아빠 교정 — Claude가 essay/todo.json을 보고 날짜·글·교정을 적는다)
//           math/replies.json (❓ 아빠 답장 [{ no, text }]) — 같은 열쇠로 읽는다, 배포가 필요 없다
//           korean/replies.json (✍️ 국어 서술형 답장 [{ card, id, at, v, grade, text }] — korwrite.checkReplies가 칸마다 검사, v237 · id는 v239 · 채점한 판 v는 v243)
//           letters/replies.json (📮 포켓몬 편지 답장 [{ mon, id, grade, en, ko, ps, psKo }] — letters.checkLetterReplies가 칸마다 검사, v351)
// 한 번에 하나씩 (Codex 52차 #1): 같은 창은 serialSender(보내는 중에 "지금 보내기"가 또 오면 끝난 뒤 한 번 더) ·
//   다른 창(같은 주소)은 Web Locks(withUploadLock) · 국어 목록은 올리는 순간마다 다시 만든다(겹쳐서 다시 올릴 때도 — 옛 목록으로 덮지 않게)

import { VIDEO_STONE } from './items.js'; // 🏁 영상 보상 기준 (🎤 영어 요약, v253) — items.js는 ztera.js(import 없음)만 부른다
import { cookQDayLine } from './cookq.js'; // 📝 요리 중 학습 문제 (v469 — 순수 · import 없음)
// 🏷️ 앱 판(v314) — 앱을 켤 때(app.js가 이 파일을 부를 때) 함께 묶는다. 올릴 때 처음 불러오면, 앱을 연 채 새 서비스워커가 들어온 뒤엔
//   새 판 파일을 받아 "지금 도는 코드"를 새 판으로 적었다 (🔍 Codex 120차 #6) · version.js도 아무것도 import하지 않는다
import { APP_VERSION, cachedVersion, versionLine } from './version.js';
import { helpDayText, helpNowLine } from './lakehelp.js'; // 🤝 낚시터 수학 같이 풀기 (v486 — 순수)
import { yardDayLine } from './shipyard.js'; // 🚢 조선소 하루 한 줄 (v498 — 순수)
import { lakeDayLine } from './fishing.js'; // 🎣 학습 낚시터 하루 한 줄 (v366 — 순수, 아무것도 import하지 않음)
import { isleDayLine } from './isle.js'; // 🏝️ 섬 탐험 하루 한 줄 (v456 — 순수)
import { tourDayLine } from './aquatour.js'; // 🎟️ 아쿠아리움 손님 맞이 하루 한 줄 (v401 — 순수)
import { pianoDayLine } from './piano.js'; // 🎹 음악 하루 한 줄 (v402 — 순수)
import { enTestDayLine } from './entest.js'; // 🎬 영어 영상 시험 하루 한 줄 (v430 — 순수, grammar·korean만 import · db.js도 이미 부른다)
import { ssokDayLine } from './ssokworld.js'; // 🌀 쏙쏙 여섯 땅 하루 한 줄 (v440 — 순수, 아무것도 import하지 않음)
import { battleDayLine } from './ztera.js'; // ⚔️ 배틀 하루 한 줄 (Z 판 — 순수, 아무것도 import하지 않음)
import { gameDayLine } from './gameday.js'; // 🎮 게임별 판 수 하루 한 줄 (v444 — 순수, 아무것도 import하지 않음)
import { fireWhy, FIRE_KO } from './fire.js'; // 🔥 그날 채운 기준 (v455 — 순수, korday·bday만 import)
import { topicById, topicLabel, topicDayText } from './essaytopic.js'; // 💡 오늘의 글감 (v388 — 순수, 아무것도 import하지 않음)

export const DATA_REPO = 'jjinuchung/shincoach-data';
export const PRIVATE_FIXES = 'essay/fixes.json';
export const PRIVATE_REPLIES = 'math/replies.json';
export const PRIVATE_KOR_REPLIES = 'korean/replies.json';
/** 📮 포켓몬 편지 답장 (v351) */
export const PRIVATE_LETTER_REPLIES = 'letters/replies.json';
export const DATA_BRANCH = 'main';
export const AUTO_GAP_MS = 10 * 60 * 1000;
/** 📥 받는 파일 크기 상한 — 넘으면 풀지도 읽지도 않는다 (GitHub contents API도 1 MB 넘으면 내용을 안 준다, Codex 52차 #5) */
export const PRIVATE_MAX_BYTES = 1000 * 1000;
const TOKEN_KEY = 'shincoach.dataToken';
const STATE_KEY = 'shincoach.dataUpload';
const READ_KEY = 'shincoach.dataRead'; // 📥 받기 결과 (파일마다) — Codex 36차 #4
const LOG_KEY = 'shincoach.dataUploadLog'; // 📤 올리기 실패 기록 (v278) — 다음에 올릴 때 usage/upload-log.md로
const SNAP_KEY = 'shincoach.rewardSnaps'; // 🎮 보상 쪽 누적을 날마다 (v278, rewardlog.putSnap)
const API = 'https://api.github.com';

// ───────────────────── 순수 ─────────────────────

/** 올릴 파일들 (순수) — 글은 앱의 📋 복사 글과 같은 것을 넘겨받는다 */
export function reportFiles(math, today, reportText, askText) {
  const md = [String(reportText || '').trim(), '', String(askText || '').trim()].join('\n').trim() + '\n';
  return [
    { path: `math/${today}.md`, text: md },
    { path: 'math/latest.json', text: `${JSON.stringify({ day: today, math: math || null }, null, 1)}\n` },
  ];
}

/**
 * ✍️ 고칠 에세이 글 (순수) — stats.collectTodo 목록 그대로(오래된 글이 [1], 📊와 같은 번호).
 * Claude는 이걸 읽어 비공개 저장소 essay/fixes.json에 date·written → fixed로 적는다 (태블릿에 아무것도 안 넣고, 배포도 없다)
 * @param {Array<{id:string, date?:string, origin?:string, written:string, fixed?:string, notes?:string[]}>} todo
 */
export function essayFiles(todo, today) {
  const list = (Array.isArray(todo) ? todo : []).filter((e) => e && e.written);
  const lines = [`✍️ 진우가 쓴 영어 문장 — 아직 아빠가 고쳐 주지 않은 글 ${list.length}개 (${today}) · 번호는 📊 "📮 고쳐 주세요"와 같아요`, ''];
  list.forEach((e, i) => {
    lines.push(`[${i + 1}] ${e.date || ''} 배운 문장: ${e.origin || ''}`);
    lines.push(`    진우: ${e.written}`);
    if (e.fixed && e.fixed !== e.written) lines.push(`    앱 교정: ${e.fixed}`);
    if (Array.isArray(e.notes) && e.notes.length) lines.push(`    앱 메모: ${e.notes.join(' · ')}`);
    const tp = topicById(e.topic); // 💡 고른 글감 (v388)
    if (tp) lines.push(`    💡 글감: ${topicLabel(tp)} (${tp.id})${Array.isArray(e.tw) && e.tw.length ? ` · 쓴 글감 낱말: ${e.tw.join(', ')}` : ''}`);
    lines.push('');
  });
  if (!list.length) lines.push('(고칠 글 없음)');
  const json = list.map((e, i) => ({
    no: i + 1, id: e.id, date: e.date || '', origin: e.origin || '', written: e.written, fixed: e.fixed || '', notes: Array.isArray(e.notes) ? e.notes : [],
    ...(topicById(e.topic) ? { topic: e.topic, tw: Array.isArray(e.tw) ? e.tw : [] } : {}), // 💡 글감을 고른 글만 (v388)
  }));
  return [
    { path: 'essay/todo.md', text: `${lines.join('\n').trim()}\n` },
    { path: 'essay/todo.json', text: `${JSON.stringify(json, null, 1)}\n` },
  ];
}

/** today에서 k일 전 'YYYY-MM-DD' (순수) */
function dayBefore(today, k) {
  const [y, m, d] = String(today).split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d - k));
  const p = (n) => String(n).padStart(2, '0');
  return `${t.getUTCFullYear()}-${p(t.getUTCMonth() + 1)}-${p(t.getUTCDate())}`;
}

/** 🎤 영어 요약에 싣는 영상 수 (최근에 연 순서) */
export const EN_VIDEOS = 10;

/**
 * 🎤 영어 기록 요약 (순수, 2026-10-14 v253 — 영어 ⏭ 넘기기) — Claude가 "올라온 거 봐 줘" 때 넘김을 숫자로 본다.
 * 최근 7일 날마다: 한 문장 · 🔁 복습 문장 · 🎤 말하기 통과/시도 · ⏭ 직접 넘김 · 3번 해 보고 넘어감 · 🎤 연속 보너스 (기록이 하나도 없는 날만 "영어 기록 없음")
 * 영상(최근에 연 순서 EN_VIDEOS편): 한 문장 · 🎤 말해 본 문장(🏁 영상 보상은 이것이 VIDEO_STONE.pct% 이상일 때)
 * @param {Array<object>} days listDaily 결과 · @param {Array<object>} summaries stats.contentSummary 결과
 */
/** 🔁 윗줄 복습 단추 (v472) 하루 셈 — 하나라도 있는 날만 (옛 날 줄 모양은 그대로) */
function reviewTopText(d) {
  const num = (v) => Number(v) || 0;
  const n = num(d.reviewNudges), t = num(d.reviewTaps), s = num(d.reviewStarts);
  if (!(n || t || s)) return '';
  return ` · 🔁 단추 알림 ${n} · 단추 누름 ${t} · 복습 시작 ${s} · 끝까지 ${num(d.reviewRounds)}`;
}
/** 📍 하던 곳으로 옮겨 연 수 · 열 때 자리 다시 맞춘 수 (v474) — 있는 것만 */
function resumeText(d) {
  const n = Number(d.resumeMoves) || 0;
  const r = Number(d.seekRetries) || 0;
  return `${n ? ` · 📍 하던 곳으로 옮겨 엶 ${n}` : ''}${r ? ` · 📍 열 때 자리 다시 맞춤 ${r}` : ''}`;
}

export function englishFiles(days, summaries, today) {
  const num = (v) => Number(v) || 0;
  const byDate = new Map((Array.isArray(days) ? days : []).filter((d) => d && d.date).map((d) => [d.date, d]));
  const lines = [`🎤 영어 기록 (${today}) — ⏭ 직접 넘김과 3번 해 보고 넘어감은 v253부터 따로 셉니다 (그 전 날은 0) · ✍️ 에세이 줄의 💡 글감(시작 화면에서 고른 것 · 글감 낱말 = 카드의 영어 낱말 다섯 가운데 글에 쓴 것)은 v388부터 · 🔁 윗줄 복습 단추(v472 — 복습 창이 저절로 뜨지 않고 단추를 눌러야 열림) = 단추 알림(그날 처음 퍼즐 뒤 말풍선 · 하루 한 번)·단추 누름·복습 시작(단추·목록·홈 어느 길이든)·끝까지 — 하나라도 있는 날만 줄 끝에 · 📍 하던 곳으로 옮겨 엶(v474) = 영상을 열 때 저장된 이어 볼 자리가 끝낸 문장보다 두 문장 넘게 뒤처져 하던 곳에서 연 수 · 📍 열 때 자리 다시 맞춤(v474) = 열 때 옮긴 자리에 영상이 못 닿고 앞쪽에 남아 다시 옮긴 수(두 번 다 안 되면 멈추고 ▶를 다시 하게 함) — 있는 날만`, '', '## 최근 7일'];
  for (let k = 6; k >= 0; k--) {
    const day = dayBefore(today, k);
    const d = byDate.get(day);
    const done = d && Array.isArray(d.doneKeys) ? d.doneKeys.length : 0;
    // 복습·퍼즐·단어 잇기·영어 화면 시간만 있는 날도 영어를 한 날 (Codex 65차 #5 — 전엔 "영어 안 함"으로 적었다)
    // ✍️ 에세이만 쓴 날(자정을 넘겨 쓴 글)도 — 💡 글감 줄이 「영어 기록 없음」에 묻히지 않게 (v388)
    const any = d && (done || ['speakAttempts', 'reviewItems', 'reviewSentences', 'reviewTaps', 'reviewStarts', 'resumeMoves', 'seekRetries', 'puzzles', 'matches', 'seconds', 'enTime'].some((k) => num(d[k]) > 0) || topicDayText(d));
    if (!any) { lines.push(`- ${day.slice(5)}: (영어 기록 없음)`); continue; }
    lines.push(`- ${day.slice(5)}: 한 문장 ${done} · 🔁 복습 문장 ${num(d.reviewSentences)} · 🎤 말하기 통과 ${num(d.speakPass)}/${num(d.speakAttempts)} · ⏭ 직접 넘김 ${num(d.speakSkipBtn)} · 3번 해 보고 넘어감 ${num(d.speakGaveUp)} · 🎤 연속 보너스 ${num(d.speakCombos)}번${reviewTopText(d)}${resumeText(d)}${topicDayText(d)}`);
  }
  const vids = (Array.isArray(summaries) ? summaries : []).filter((x) => x && !x.broken && num(x.lastAt) > 0 && num(x.total) > 0)
    .sort((a, b) => num(b.lastAt) - num(a.lastAt)).slice(0, EN_VIDEOS);
  lines.push('', `## 영상 (최근에 연 순서, ${EN_VIDEOS}편까지) — 🏁 영상 보상은 🎤 말해 본 문장이 ${VIDEO_STONE.pct}% 이상일 때`);
  for (const v of vids) lines.push(`- 「${v.title}」 한 문장 ${num(v.done)}/${num(v.total)} · 🎤 말해 본 문장 ${num(v.said)}/${num(v.total)} (${num(v.saidPct)}%)`);
  if (!vids.length) lines.push('(연 영상 없음)');
  return [{ path: `english/${today}.md`, text: `${lines.join('\n').trim()}\n` }];
}

// ── 📤 올리기 실패 기록 (v278, 2026-10-17 아버님 "빠져 있는 기록 두 가지에 대해서도 진행하자") ──
// 기록이 비어 있으면 진우가 안 한 것인지 태블릿이 못 올린 것인지 구분할 수 없었다(마지막 시도 하나만 남았다) →
// 실패할 때마다 이 기기에 적어 두었다가 다음에 올릴 때 usage/upload-log.md로. 같은 날 같은 까닭은 한 줄(처음·마지막 시각·시도 수)

/** 실패 기록을 남기는 날 수 */
export const LOG_DAYS = 14;
/** 실패 줄 수 상한 */
const LOG_MAX = 30;

/** 실패 하나를 더한다 (순수 — 새 객체) · 같은 날 같은 까닭이면 그 줄의 마지막 시각·시도 수만 · 최근 LOG_DAYS일 · LOG_MAX줄 */
export function addFail(log, at, why) {
  const day = dayOfMs(at);
  if (!day) return { fails: [] };
  const w = String(why || '까닭 모름').slice(0, 120);
  const list = (log && Array.isArray(log.fails) ? log.fails : [])
    .filter((f) => f && /^\d{4}-\d{2}-\d{2}$/.test(f.day) && typeof f.why === 'string')
    .map((f) => ({ day: f.day, why: f.why, first: Number(f.first) || 0, last: Number(f.last) || 0, n: Math.max(1, Math.floor(Number(f.n) || 1)) }));
  const hit = list.find((f) => f.day === day && f.why === w);
  if (hit) { hit.last = Math.max(hit.last, at); hit.n += 1; } else list.push({ day, why: w, first: at, last: at, n: 1 });
  const from = dayBefore(day, LOG_DAYS - 1);
  return { fails: list.filter((f) => f.day >= from).sort((a, b) => a.first - b.first).slice(-LOG_MAX) };
}

/** ms → 'HH:MM' (이 기기 시간대) */
function hmOf(ms) {
  const d = new Date(Number(ms) || 0);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** usage/upload-log.md 글 (순수) — 실패가 새로 생길 때만 글이 바뀐다(마지막 성공 시각은 안 적는다 — 적으면 올릴 때마다 바뀌어 늘 다시 올린다) */
export function uploadLogText(log, today) {
  const from = dayBefore(today, LOG_DAYS - 1);
  const list = (log && Array.isArray(log.fails) ? log.fails : []).filter((f) => f && typeof f.day === 'string' && typeof f.why === 'string' && f.day >= from && f.day <= today);
  const lines = [`📤 올리기 실패 기록 (최근 ${LOG_DAYS}일 · 이 태블릿) — 실패는 이 기기에 적어 두었다가 다음에 올릴 때 같이 · 성공한 올리기는 저장소 기록(커밋)에 남는다`, ''];
  for (const f of list) {
    const span = f.first && f.last && hmOf(f.first) !== hmOf(f.last) ? `${hmOf(f.first)}~${hmOf(f.last)}` : hmOf(f.first || f.last);
    lines.push(`- ${f.day.slice(5)} ${span} ${f.why}${f.n > 1 ? ` (시도 ${f.n}번)` : ''}`);
  }
  if (!list.length) lines.push(`(최근 ${LOG_DAYS}일 실패 없음)`);
  return `${lines.join('\n').trim()}\n`;
}

/** ms → 'YYYY-MM-DD' (이 기기 시간대) — 없거나 깨졌으면 '' */
function dayOfMs(ms) {
  const n = Number(ms);
  if (!(n > 0)) return '';
  const d = new Date(n);
  if (Number.isNaN(d.getTime())) return '';
  const p = (v) => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * 📚 태블릿 영상 전체 목록 (v277, 2026-10-17 아버님 "이대로 해") — `english/library.md` 한 파일(날짜 없이 늘 최신 — 지난 것은 저장소 기록에).
 * 영어 요약(english/날짜.md)은 최근에 연 EN_VIDEOS편뿐이라 오래 안 연 영상은 있는지 몰랐다 → Claude가 아빠 PC의 자료 폴더와
 * 파일 이름으로 맞춰 "만들었지만 태블릿에 없는 자료"·"교환권 후보"·"다 배운 영상"을 알려 드린다. 영상 파일·자막 글은 안 올린다. 넣은 차례(오래된 것부터)
 * @param {Array<object>} summaries stats.contentSummary 결과 (videoName·createdAt·duration 포함)
 */
export function libraryFiles(summaries, today) {
  const num = (v) => Number(v) || 0;
  const list = (Array.isArray(summaries) ? summaries : []).filter((x) => x && x.id)
    .sort((a, b) => num(a.createdAt) - num(b.createdAt) || String(a.title || '').localeCompare(String(b.title || '')));
  const lines = [`📚 태블릿 영상 전체 (${today}) — ${list.length}편 · 넣은 차례 · 파일 = 넣을 때 고른 영상 파일 이름`, ''];
  for (const v of list) {
    if (v.broken) { lines.push(`- 「${v.title || '?'}」 (영상 정보를 못 읽음)`); continue; }
    const dur = num(v.duration);
    const len = dur > 0 ? ` · ${dur >= 60 ? `${Math.round(dur / 60)}분` : '1분 안'}` : '';
    lines.push(`- 「${v.title}」 · 파일 ${v.videoName || '(모름)'} · 넣은 날 ${dayOfMs(v.createdAt) || '(모름)'}${len} · 한 문장 ${num(v.done)}/${num(v.total)} · 🎤 말해 본 문장 ${num(v.said)}/${num(v.total)} (${num(v.saidPct)}%) · 마지막으로 연 날 ${dayOfMs(v.lastAt) || '안 엶'}`);
  }
  if (!list.length) lines.push('(영상 없음)');
  return [{ path: 'english/library.md', text: `${lines.join('\n').trim()}\n` }];
}

/** 초 → "1시간 12분" · "35분" · "1분 안" (순수) */
export function fmtMin(sec) {
  const s = Math.floor(Number(sec) || 0);
  if (s <= 0) return '0분';
  if (s < 60) return '1분 안';
  const m = Math.round(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`;
}

/**
 * 🕒 앱 사용 기록 (순수, 2026-10-16 v272 — usage.js) — Claude가 날마다 "앱을 켰는지 · 어디에 머물렀는지 · 언제 썼는지"를 본다.
 * 최근 7일 날마다: 앱을 연 수 · 쓴 때(10분 칸을 이어 붙인 덩이) · 화면마다 머문 시간(0인 자리는 뺌) ·
 *   ⏳ 과목 시간(시간 제한에 센 시간 — 🎯 도전 문제·잠긴 뒤는 안 셈) · 부모가 더 준 시간 · ⏳ 연장권
 * 🏷️ verLine(있으면) = 앱 판 줄(version.versionLine — v314) — 제목 바로 아래 한 줄. 태블릿이 새 판을 받았는지 기록으로 본다
 * @param {Array<object>} days listDaily 결과 · @param {Array<{key:string, field:string, ko:string}>} places usage.PLACES
 */
export function usageFiles(days, today, places, verLine = '', fireLine = '') {
  const num = (v) => Math.max(0, Math.floor(Number(v) || 0));
  const byDate = new Map((Array.isArray(days) ? days : []).filter((d) => d && d.date).map((d) => [d.date, d]));
  const list = Array.isArray(places) ? places : [];
  const SUBJ = [['수학', 'mathTime', 'mathBonus', 'mathExt'], ['영어', 'enTime', 'enBonus', 'enExt'], ['국어', 'korTime', 'korBonus', 'korExt'], ['음악', 'musicTime', 'musicBonus', 'musicExt']];
  // 읽는 법 — 숫자를 넘겨 읽지 않게 (🔍 Codex 81차 A·E)
  const lines = [`🕒 앱 사용 기록 (${today}) — 머문 시간·쓴 때·앱을 연 수는 v272부터 셉니다 (그 전 날은 ⏳ 과목 시간만)`, ...(verLine ? [`🏷️ ${verLine}`] : []), ...(fireLine ? [fireLine] : []), '', '## 읽는 법',
    '- 🔥 = 과목을 합친 연속 공부(v455) — 그날 영어 20문장 · 수학 10문제 · 국어 글 한 편 · 논술 한 판 가운데 하나면 켜짐(생일 파티를 본 해의 생일 날도) · 날마다 줄 끝 「🔥 …」 = 그날 채운 기준 · 🛡️ 불씨 지킴이 = 7일 이을 때마다 하나(둘까지) — 공부 안 한 날이 지나가면 하나를 저절로 써서 날 수를 지킴',
    '- 머문 시간 = 화면이 보이고 2분 안에 손을 댄 동안 — 영상을 보거나 긴 글을 읽으며 2분 넘게 손을 안 대면 그동안은 빠져요',
    '- 쓴 때 = 센 초가 있는 10분 칸을 이은 것 (그 칸 내내 썼다는 뜻은 아니에요)',
    '- 앱을 연 수 = 창을 새로 연 수 (내렸다 다시 올린 것은 안 셈 · 밤을 넘겨 켜 둔 날은 0일 수 있어요)',
    '- 한 기기에서 두 창(홈 화면 앱·Chrome 탭)이 동시에 보이면 겹쳐 셀 수 있어요',
    '- ⏳ 과목 시간 = 시간 제한에 센 시간 (🎯 도전 문제·잠긴 뒤는 안 셈) · 🎹 음악은 v402부터 하루 40분 따로(🎮 게임기 판을 세는 공부 시간에는 안 들어감 · 🎧 듣고 따라 치기는 앱이 연주하는 동안도 셈)',
    '- 🟪 음악스톤 = 📖 책 곡 「곡 전체」를 🎉로 끝냈거나 🎧 진짜 피아노로 치고 어른 확인을 받은 판 (v495부터 · 하루 둘까지 · 같은 곡·손·도움으로는 하루 한 번)',
    '- 🎹 = 음악 — 🎹 태블릿 치기 끝까지 친 판(잘 친 판 = 맞게 누른 비율 70% 넘음 · 💰 하루 다섯 번 · 곡 상관없이 · v406까지 세 번) · 🎧 듣고 따라 치기 「다 쳤어요」(음표 칸 하루 세 칸 · 다섯 칸마다 음악 포켓몬 v403 — v429부터 🎯 잡기 기회 · v405부터 단추 이름 「✋ 피아노로 다 쳤어요」 · v417부터 누름 = 단추를 누른 번 · 어른 확인 = 아빠·엄마가 부모 비밀번호를 넣어 칸이 찬 번 · 비밀번호 틀림 = 그 확인 창에서 틀린 번) ·🐾 안내 창 봄 = 「음악 포켓몬은 진짜 피아노로」 안내를 「알겠어요!」로 닫은 번(v405) · 🎹 자유롭게 치기 = 곡 없이 화면 건반을 마음대로 친 것(v408 · 💰·음표 칸 없음) — 연 번 · 친 시간(건반 사이 쉰 틈은 10초까지만 넣음) · 누른 건반 수 · 🎹 건반 칸(v413) = 태블릿 치기로 「곡 전체」를 잘 끝까지 친 판(하루 열 칸 · 열 칸마다 음악 포켓몬 · v423부터 📖 진우 책 곡만 · v429부터 🎯 잡기 기회 — 자세히는 music.md) · 박자 🎉 빵빠레·👏 짝짝·🎺 뿌우~ = 판 끝 박자 판정(아이 화면엔 점수 없음 · 점수는 music.md) · ⚠️ 연주 중 화면 멈칫 = 연주 중에 화면이 1초 넘게 멈춘 번(태블릿이 버거워서 — ⏸로 멈춘 것은 안 셈) · 🔇 연주 중 소리 멎음(v414) = 화면은 도는데 소리 엔진 시계가 0.5초 넘게 안 간 번(소리 장치 꺼짐 = 그동안 소리 장치가 멈춤 상태였음 · 까닭은 모름) · 🐢 느린 장면 = 연주 중 화면 한 장이 0.2~1초 걸린 번과 모두 시간(1초 넘으면 ⚠️ 멈칫) · ✋ 건반 누름 끊김 = 건반을 누른 손가락을 태블릿·브라우저가 가로챈 번 · 🎯 음악 포켓몬 잡기 기회(v429) = 그날 생긴 기회(♪ 다섯 칸 · 📖 책 곡 열 번 · 밀린 몫) · 던져서 잡음/놓침 = 그날 잡기 화면에서 던진 결과(전에 생긴 기회로 던진 것도) · 🐾 음악 포켓몬 N마리 옴 = v428까지 옛 규칙(잡기 없이 그냥 옴) · 곡·줄·손은 usage/music.md',
    '- 🌿 잔잔한 음악 = 국어·논술 화면에서 배경 음악을 틀어 둔 시간 (v317부터 · 기기 음량·음소거는 알 수 없고 곡 사이 쉼은 들어감 · v340부터는 ⚙에서 고른 곡 파일이 실제로 재생된 시간 — 곡이 없으면 0 · 🎵로 꺼 두었거나 ⏳ 잠금·배틀·잡기 같은 창이 떠 있거나 🎧 듣기 카드가 읽는 동안은 안 셈) · 끔·다시 켬 = 진우가 🎵 단추를 누른 수',
    '- 🎮🎵 게임 음악 = 게임기에서 한 판 동안 음악이 나온 시간 (v337부터 · 기기 음량·음소거는 알 수 없음 · ⚙ 이벤트 배경음악을 껐거나 🎵로 꺼 두었거나 앱을 내린 동안은 안 셈) · 끔·다시 켬 = 진우가 게임기 🎵 단추를 누른 수',
    '- 🍳🎵 주방 음악 = 🍳 주방 창이 열린 동안 배경 음악이 나온 시간 (v468부터 · 기기 음량·음소거는 알 수 없음 · ⚙ 이벤트 배경음악을 껐거나 🎵로 꺼 두었거나 앱을 내린 동안은 안 셈) · 끔·다시 켬 = 진우가 주방 🎵 단추로 끈 수·다시 켠 수',
    '- 🍳 요리 = 🍳 주방에서 도구를 누른 판 (v469부터) · 📝 요리 문제 = 도구를 누른 뒤 나오는 📋 주문서 문제 맞힘/낸 (그날 첫 요리와 두 판에 한 번 · 하루 10문제까지 · 낚시터와 같은 원천 · 틀려도 요리는 그대로 · 맞히면 ✨ 정성 가득 요리)',
    '- 🌀 쏙쏙 = 게임기 🌀 쏙쏙! 파트너 모험을 끝까지 한 판(v440부터 · 보스를 이기든 로켓단이 도망가든 · ✕로 판 도중 그만둔 판은 안 셈 · 🎮 게임 판 수 안의 몫) · 🏅 = 그 가운데 보스를 이긴 판 · 다녀온 땅 = 그날 끝까지 한 땅(🌿 풀밭 · 🌊 바다 · 🌋 화산 …) · 🏅 뒤 = 그날 보스를 이긴 땅 — 한 판을 끝까지 하면 다음 땅이 열려요(아이 화면엔 땅 이름·🏅만) · (v464) 보스 단계 = 그 땅 보스를 이길 때마다 다음 판 보스가 한 단계(동 → 🥈 은 → 🥇 금 · 지면 그대로 · 은부터 둥실 떠 있으면 그 높이로 🛸 노림탄) · 보스 싸움 = 끝까지 한 판마다 땅 · 단계 · 끝(이김 · 맞아서 도망 = ❤️를 다 잃음 · 시간 끝 = 시간이 다 돼 도망) · 싸운 초 · 남은 ❤️/처음 ❤️(판 시작 차례)',
    '- 🎮 게임별 = 그날 판마다 무슨 게임을 했나(v444부터 · 많이 한 게임부터 · v444로 바꾼 날은 바꾼 뒤 판만이라 🎮 게임 판 수보다 적을 수 있어요) · 끝까지 = 시간이 다 되거나 다 맞추거나 깃대·보스까지 간 판(그만둔 판도 한 판으로 셈 · 「누구랑?」·「어떤 포켓몬?」에서 그만둬 돌려받은 판은 안 셈) · 끝 기록 없는 판 = 시작 줄만 있고 끝 줄이 없는 판(괄호 = 어느 게임) — 판 도중 창이 꺼지거나 다시 켜진 판(내렸다 돌아온 판은 이어서 셈 · 드물게 저장 실패)',
    '- ⚔️ 배틀 = 트레이너 배틀을 끝까지 한 판(Z기술이 생긴 판부터 · 이기든 지든 · ⚙ 연습·도중에 닫은 판은 안 셈) · 이김 = 그 가운데 이긴 판 · 특별한 힘 = 💠 메가진화·🍲 거다이맥스·Z기술(이브이Z 나인이볼부스트 포함)·◆ 테라스탈을 쓴 판 · 📣 = 동료 부르기를 쓴 판 · ✋ = 엄마 손바닥이 나와 다시 일어난 판(v495) · 맞힌 턴 없이 이긴 판 = 문제를 하나도 못 맞히고(영어는 🎯·🌟 없이) 이긴 판 — 이 판부터는 늘 0이어야 해요(맞힌 턴이 없으면 상대가 HP 1로 버티고 8턴 끝에도 져요 · 특별한 힘과 📣 동료의 함께 공격도 맞힌 턴에만) · 0이 아니면 고장 · 그 전엔 변신하거나 📣 동료·⚗️ 큰 물약으로 HP만 벌고 확실한 기술만 누르면 다 틀려도 이길 수 있었음 · 괄호 (📣 N) = 그 가운데 동료를 부른 판 · Z는 문제를 맞힌 턴에만 나가고 틀리면 그대로 남아요',
    '- 🚀 로켓단 나옴 = 그날 그 과목에서 로켓단 배틀이 열린 수(이긴 수가 아니에요 · v478부터 이 줄에)',
    '- 🎣 낚시터 = 학습 낚시터에서 낚은 시간(화면이 보이고 2분 안에 손댄 때만 · v366부터 · 하루 20분이 기본) · 맞힘/낸 문제 = 낚시 중 과목마다 (이미 배운 문제 · 지난 7일 덜 한 과목이 더 자주 나와요) · 수학 뒤 (🐟 맞힘/낸) = 그 가운데 낚은 물고기 길이·무게로 낸 물고기 수학(v367부터) · ✍️ 직접 쓰기 맞힘/낸 · 🤷 N = 그 가운데 보기 없이 숫자판으로 답을 쓴 문제(v418부터 — 수가 답인 문제만 내고, 🤷 모르겠어요는 틀림으로 셈 · 숫자판을 쓰는 동안은 낚시 시간이 안 감 · ⚙ 「🔢 수학 숫자판」을 끄면 보기 · 🔁 뜰채 한 번 더 N = 뜰채에서 숫자판 수학을 못 풀어 같은 칸을 숫자만 바꿔 다시 낸 수 — v419부터 뜰채에서 수학을 못 풀면 다음 문제도 수학이고 🤷 뒤 풀이를 읽는 동안은 낚시 시간이 감) · 물고기 N마리(🏞️ 강 M · 🌊 바다 K · 🚤 배 J) = 그 가운데 강·바다·배에서 낚은 마리(강은 v368부터 — 저수지 도감 10종이면 · 바다는 v369부터 — 강 도감 6종이면 · 배 낚시는 v386부터 — 바다 도감 6종이면 열려요 · 배에선 문어·오징어 무리도 「마리」로 셈)',
    '- 🎣 줄 뒤쪽 = 🐋 큰 물고기 2·3·4단계 문제 맞힘/낸(v378 · 4단계 = 🔶 영어만 🎬 본 영상 대사의 빈칸 v416 — 맞는 대사가 없는 단어는 3단계 꼴로) · 🔁 다시 풀기 맞힘/낸 = 틀린 배운 수학 칸을 다음 물고기의 첫 수학 차례에 한 번 · 또 틀리면 다음 낚시 날 처음에 한 번(v387 · 수학 칸 안의 몫) · 🔢 배운 칸별(v377) · 거듭 틀린 칸 = 다음 날 다시 풀기도 틀린 칸(그 뒤로는 안 냄) · 🎚️ 과목 단계 = 그날 과목마다 더한 단계(그날 처음 열 때 · 지금 단계로 30문제 넘게 쌓이면 90% 넘게 맞힌 과목 +1 · 60% 아래 −1 · 위아래 2까지 · v387) · 맨 위 단계도 쉬움 = +2에서도 90% 넘음(영어 목소리가 없는 기기는 영어 3·4단계가 2단계로 나와요 — 어느 쪽이든 영어에 새 문제 꼴이 필요하다는 뜻 · v416부터 영어 맨 위는 4단계)',
    '- 🎣 v477부터 = 한 마리에 문제 = 그날 낸 문제 ÷ 낚은 마리(🟢 셀·끝내지 못한 물고기의 문제도 들어 조금 큼 · 규칙으로는 다 맞히면 3~5 · v476 규칙은 5~11) · ⚡ 빠른 챔질 = 찌가 쏙 들어가고 0.7초 안에 눌러 깊이 건 수/챔질 수(늦으면 사투 문제 하나 더) · 🎯 오늘의 대물 낚음 = 그날 대물(날마다 바뀌는 ★3 위 한 종 · 못 낚은 종 먼저 · 💰+10 하루 한 번)을 낚은 날 · 🥅 두 번 써서 틀려 넘김 = 뜰채에서 숫자판 수학을 써서 두 번 틀려 풀이를 보고 넘어간 수(🤷는 안 셈)',
    '- 🤝 같이 풀기(v486) = 낚시터에서 같은 배운 수학 칸을 내리 두 번 틀리면 다음 물고기에 풀이를 한 줄씩 빈칸으로 채움(하루 세 번 · 맞힘/낸 문제·과목 단계에 안 넣음 · 「N째 줄에서 막힘」 = 처음 틀리거나 🤷를 누른 줄) → 💪 바로 혼자 = 숫자만 바꿔 풀이 없이(맞힘/낸 문제에 넣음) → 🔁 사흘 뒤 확인 = 사흘 지난 첫 낚시 날(맞히면 끝 · 틀리면 다시 같이 · 세 번 같이 풀고도 틀리면 그 칸은 낚시터에서 14일 쉼) · 💡 푸는 법 보고 = 답을 쓰기 전에 풀이 첫 줄을 본 문제(✍️ 직접 쓰기 칸과 과목 단계에서는 뺌)',
    '- 🔮 신비한 생물 만남 = 낚시터에서 네시·스피노사우루스·신지께·메갈로돈 가운데 하나를 만난 날(v484부터 · 그날 10문제를 맞힌 뒤 던질 때마다 처음 만날 때까지 25%, 그 뒤 8% · 하루 한 마리 · 문제는 ★5 물고기와 같음 · 💰+10은 하루 40과 따로 · 낚은 마리에는 안 셈)',
    '- 🎬 영상 시험(v430) = 영어 영상 시험을 끝까지 푼 판(넘음 = 20문제 중 16개 이상 맞혀 그 단계를 넘은 판 · 다시 푼 판도 셈) · 🎯 영어 잡기 기회 생김 = 그날 한 단계에서 100점을 처음 넘어 생긴 기회 · 던져서 잡음/놓침 = 그날 잡기 화면에서 던진 결과(전에 생긴 기회로 던진 것도) · 영상·단계마다는 english/tests.md',
    '- 🏝️ 섬 탐험 = 섬 탐험에서 다닌 시간(화면이 보이고 2분 안에 손댄 때만 · v456부터 · 하루 20분이 기본) · 맞힘/낸 문제 = 수수께끼 동굴 자물쇠 문제 과목마다(낚시터와 같은 원천 — 이미 배운 문제 · 지난 7일 덜 한 과목이 더 자주 · 틀리면 다른 문제로 다시 · 잃는 것 없음) · 🧩 동굴 = 그날 처음 푼 동굴(바위 밀기 동굴 포함 · 문제 없음) · 🐚 조개 = 그날 처음 주운 반짝 조개(넷마다 하트·기력 한 칸 — 탐험 안에서만 쓰는 보상) · 🌀 와르르 = 태풍 섬(v483부터 · 바람 섬 나루터 나룻배로 감)의 돌탑 괴물과 문제로 겨뤄 이김·짐(다섯 맞히면 이김 · ❤️를 다 쓰면 짐 — 잃는 것 없이 바로 다시 · 짐이 자꾸 쌓이면 어려운 것) · 🔔 하늘 종 = 태풍 섬 끝까지 가서 종을 울림(그날만 태풍이 잠듦) · 🎵 음악 = 섬 음악이 나온 시간(v457부터 · 기기 음량·음소거는 알 수 없음 · ⚙ 이벤트 배경음악을 껐거나 🎵로 꺼 두었거나 앱을 내린 동안은 안 셈) · 🔇 끔·다시 켬 = 진우가 섬 위 🎵 단추를 누른 수',
    '- 🎟️ 손님 맞이 = 아쿠아리움에 온 손님 무리(그날 과목을 합친 공부 15분마다 한 무리 · 하루 세 무리 · v401부터) · 💰 = 표값(손님 수 × 표 한 장) + 맞힌 해설마다 팁 5 + 📊 장부 질문마다 10 · 매표 = 거스름돈·표 한 장 거꾸로·오늘 표값 모두 문장제 · 해설 = 2·3·3단계(낚시터와 같은 원천 · 🐟는 수조에 든 물고기 수학) · 맞힘/낸',
    '- ⏱ 수학 문항마다 걸린 초는 math/latest.json 일지(log)의 qs[].s — 문제를 보인 때부터 처음 답할 때까지(앱을 내린 시간도 들어감, 쌍둥이 문제는 안 셈) · 600은 윗값 · 빠른 오답은 살펴볼 신호이지 찍었다는 증거는 아니에요',
    '', '## 최근 7일'];
  const helpNow = helpNowLine(days, today); // 🤝 (v486)
  if (helpNow) lines.splice(-2, 0, `- ${helpNow}`);
  for (let k = 6; k >= 0; k--) {
    const day = dayBefore(today, k);
    const d = byDate.get(day);
    // 하루 기록이 없다고 안 썼다고는 못 한다 — 옛 판·저장 실패·기록 지움일 수도 (🔍 Codex 81차 #5)
    if (!d) { lines.push(`- ${day.slice(5)}: (이 기기에 저장된 기록 없음 — 앱을 안 썼는지·기록이 빠졌는지는 알 수 없어요)`); continue; }
    const stay = list.map((p) => [p.ko, num(d[p.field])]).filter(([, s]) => s > 0);
    const opens = num(d.appOpens);
    const slots = slotRanges(d.useSlots);
    const parts = [];
    if (opens || stay.length || slots) {
      parts.push(`앱을 연 수 ${opens}`);
      parts.push(`쓴 때 ${slots || '(없음)'}`);
      const all = stay.reduce((a, [, s]) => a + s, 0);
      parts.push(stay.length ? `머문 시간 모두 ${fmtMin(all)} — ${stay.map(([ko, s]) => `${ko} ${fmtMin(s)}`).join(' · ')}` : '머문 시간 (없음)');
    } else parts.push('(🕒 사용 기록 없음 — v272 전이거나 센 초가 없음)');
    parts.push(`⏳ 과목 시간 ${SUBJ.map(([ko, f]) => `${ko} ${fmtMin(d[f])}`).join(' · ')}`);
    const bonus = SUBJ.filter(([, , b]) => num(d[b]) > 0).map(([ko, , b]) => `${ko} +${fmtMin(d[b])}`);
    if (bonus.length) parts.push(`부모가 더 준 시간 ${bonus.join(' · ')}`);
    const ext = SUBJ.filter(([, , , e]) => num(d[e]) > 0).map(([ko, , , e]) => `${ko} ${num(d[e])}개`);
    if (ext.length) parts.push(`⏳ 연장권 ${ext.join(' · ')}`);
    // 🎮 게임기 미니 게임 (v307) — 쓴 판 · 🔒 부모가 더 준 판 (받은 판은 그날 과목을 합친 공부 시간에서 셈 — 15분에 1판·하루 12판이 기본, v328)
    if (num(d.gamePlays) || num(d.gameBonus)) parts.push(`🎮 게임 ${num(d.gamePlays)}판${num(d.gameBonus) ? ` (🔒 부모 +${num(d.gameBonus)}판)` : ''}`);
    // 🎮🎵 게임 음악 (v337) — 소리가 난 시간 · 진우가 게임기 🎵로 끈 수·다시 켠 수
    if (num(d.gameMusicSec) || num(d.gameMusicOff) || num(d.gameMusicOn)) parts.push(`🎮🎵 게임 음악 ${fmtMin(d.gameMusicSec)}${num(d.gameMusicOff) ? ` · 🔇 끔 ${num(d.gameMusicOff)}번` : ''}${num(d.gameMusicOn) ? ` · 다시 켬 ${num(d.gameMusicOn)}번` : ''}`);
    // 🍳 요리 판 · 📝 요리 중 학습 문제 (v469) — 도구를 누른 판 · 과목마다 맞힘/낸
    const cookq = cookQDayLine(d);
    if (cookq) parts.push(cookq);
    // 🍳🎵 주방 음악 (v468) — 소리가 난 시간 · 진우가 주방 🎵로 끈 수·다시 켠 수
    if (num(d.cookMusicSec) || num(d.cookMusicOff) || num(d.cookMusicOn)) parts.push(`🍳🎵 주방 음악 ${fmtMin(d.cookMusicSec)}${num(d.cookMusicOff) ? ` · 🔇 끔 ${num(d.cookMusicOff)}번` : ''}${num(d.cookMusicOn) ? ` · 다시 켬 ${num(d.cookMusicOn)}번` : ''}`);
    // 🌀 쏙쏙 여섯 땅 (v440) — 끝까지 한 판(🏅 이긴 판) · 그날 다녀온 땅 · 🏅 받은 땅
    const ssok = ssokDayLine(d);
    if (ssok) parts.push(ssok);
    // 🎮 게임별 판 수 (v444) — 많이 한 게임부터 · 끝까지 몇 판 · 판 도중 꺼진 판(쓴 판 − 줄 수)
    const rounds = gameDayLine(d);
    if (rounds) parts.push(rounds);
    // ⚔️ 트레이너 배틀 (Z 판) — 끝까지 한 판(이김) · 💠·🍲·Z를 쓴 판 · 맞힌 턴 없이 이긴 판
    const bat = battleDayLine(d);
    if (bat) parts.push(bat);
    // 🚀 로켓단 (v478) — 그날 나온 수, 과목마다 (이김·짐은 하루 칸이 없다)
    const rk = [['수학', 'rocketMath'], ['영어', 'rocketEn'], ['국어·논술', 'rocketKor']].filter(([, k]) => num(d[k]) > 0).map(([ko, k]) => `${ko} ${num(d[k])}`);
    if (rk.length) parts.push(`🚀 로켓단 나옴 ${rk.join(' · ')}`);
    // 🌿 국어·논술 잔잔한 음악 (v317) — 틀어 둔 시간 · 진우가 🎵로 끈 수·다시 켠 수
    if (num(d.calmSec) || num(d.calmOff) || num(d.calmOn)) parts.push(`🌿 잔잔한 음악 ${fmtMin(d.calmSec)}${num(d.calmOff) ? ` · 🎵 끔 ${num(d.calmOff)}번` : ''}${num(d.calmOn) ? ` · 다시 켬 ${num(d.calmOn)}번` : ''}`);
    // 🎣 학습 낚시터 (v366) — 낚시 시간 · 낚은 마리 · 과목마다 맞힘/낸 문제 · 🔒 부모가 더 준 분
    const lake = lakeDayLine(d, fmtMin);
    if (lake) parts.push(lake);
    // 🤝 낚시터 수학 같이 풀기 (v486) — 같이 푼 칸(막힌 줄) · 바로 혼자 · 사흘 뒤 확인 · 💡 푸는 법 보고
    const help = helpDayText(d);
    if (help) parts.push(help);
    // 🚢 조선소 (v498) — 머문 시간 · 끝낸 공사 · 과목마다 첫 번에 맞힘/낸 문제 · 배 이야기 · 직접 쓰기 · 한 번 더 · 같이 풀기
    const yard = yardDayLine(d, fmtMin);
    if (yard) parts.push(yard);
    // 🏝️ 섬 탐험 (v456) — 탐험 시간 · 수수께끼 과목마다 맞힘/낸 · 푼 동굴 · 주운 조개 · 🔒 부모가 더 준 분
    const isle = isleDayLine(d, fmtMin);
    if (isle) parts.push(isle);
    // 🎟️ 아쿠아리움 손님 맞이 (v401) — 맞이한 무리 · 받은 💰 · 매표 · 해설 과목마다 · 2·3단계 · 📊 장부
    const tour = tourDayLine(d);
    if (tour) parts.push(tour);
    // 🎹 음악 (v402) — 태블릿 치기 판·잘 친 판·💰 · 듣고 따라 치기 「다 쳤어요」·음표 칸
    const piano = pianoDayLine(d);
    if (piano) parts.push(piano);
    // 🎬 영어 영상 시험 (v430) — 끝낸 판·넘은 판 · 🎯 영어 잡기 기회 생김·던진 결과
    const entest = enTestDayLine(d);
    if (entest) parts.push(entest);
    // 🔥 과목을 합친 연속 공부 (v455) — 그날 채운 기준(하루 기록으로 · 국어 옛 날·생일은 머리 줄 날 수에만)
    const fire = fireWhy(d);
    if (fire.length) parts.push(`🔥 ${fire.map((k) => FIRE_KO[k]).join('·')}`);
    lines.push(`- ${day.slice(5)}: ${parts.join(' · ')}`);
  }
  return [{ path: `usage/${today}.md`, text: `${lines.join('\n').trim()}\n` }];
}

/** 🕒 쓴 때 10분 칸 "HH:M"(usage.slotOf) → "07:40~08:20 · 21:30~21:50" (순수) — 이어진 칸은 한 덩이로, 끝은 마지막 칸 + 10분 */
export function slotRanges(slots) {
  const idx = [...new Set((Array.isArray(slots) ? slots : []).filter((s) => /^\d{2}:\d$/.test(s))
    .map((s) => Number(s.slice(0, 2)) * 6 + Number(s[3])))].filter((n) => n >= 0 && n < 144).sort((a, b) => a - b);
  const hm = (n) => `${String(Math.floor(n / 6)).padStart(2, '0')}:${n % 6}0`;
  const out = [];
  for (let i = 0; i < idx.length; i++) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1] === idx[j] + 1) j++;
    out.push(`${hm(idx[i])}~${hm(idx[j] + 1)}`); // 마지막 칸(23:50)의 끝은 hm(144) = "24:00"
    i = j;
  }
  return out.join(' · ');
}

/**
 * ✍️ 국어 서술형 — 답장 기다리는 글 (순수) — korwrite.writeTodo 목록 그대로. Claude는 card·id·at을 그대로 korean/replies.json에 적는다.
 * 하나도 없어도 빈 목록을 올린다 (다 답장한 뒤에도 옛 목록이 남아 있지 않게 — Codex 51차 PART 3 #6)
 * @param {Array<{card,id,title,q,v,at,date,text,before?:Array}>} todo
 */
export function koreanFiles(todo, today) {
  const list = Array.isArray(todo) ? todo : [];
  const lines = [`✍️ 진우가 쓴 국어 서술형 — 답장 기다리는 글 ${list.length}개 (${today}) · 답장은 korean/replies.json에 { card, id, at, v, grade(ok·near·again), text } (card·id·at·v는 아래 그대로 — v는 채점한 판, 그 판의 rubric으로)`,
    '(N## = 🖊️ 논술 짧은 글 — 채점 기준은 coach/korean/nonsul.json의 write 하나를 모든 주제가 같이, 「」는 주제 · K## = 📚 국어 카드 — coach/korean/reading.json 카드의 write)',
    '(R## = 💡 논술 내 이유 한 줄 — 같은 번호 N## 주제 · 채점 기준은 nonsul.json의 reason · 글 앞 「나는 … 생각해요.」는 판에서 고른 의견, 「또,」 뒤가 진우의 한 줄 · ✅면 🎯 논술 잡기)', ''];
  for (const e of list) {
    // 원고를 고친 뒤의 옛 글 — 그 판의 물음·기준으로 (Codex 52차 #8)
    const old = e.vNow && e.vNow !== e.v ? ` (지금 원고는 v${e.vNow} — 이 글은 v${e.v} 물음·기준으로, 원고 write.past)` : '';
    const ns = /^N/.test(String(e.card)) ? '🖊️ 논술 짧은 글 ' : /^R/.test(String(e.card)) ? '💡 논술 내 이유 ' : ''; // v304 · v355
    lines.push(`[${e.card} · id ${e.id} · at ${e.at} · v ${e.v}] ${e.date} ${ns}「${e.title}」 · 채점 기준 v${e.v}${old}`);
    lines.push(e.vNow && !e.q ? `    ⚠️ v${e.v} 물음을 원고(write.past)에서 못 찾았어요 — 원고를 확인해 주세요` : `    물음: ${e.q}`);
    lines.push(`    진우: ${e.text}`);
    for (const b of (Array.isArray(e.before) ? e.before : [])) lines.push(`    (전에 ${b.date} · ${b.grade}) ${b.text} → 답장: ${b.reply}`);
    lines.push('');
  }
  if (!list.length) lines.push('(답장 기다리는 글 없음)');
  return [
    { path: 'korean/todo.md', text: `${lines.join('\n').trim()}\n` },
    { path: 'korean/todo.json', text: `${JSON.stringify(list, null, 1)}\n` },
  ];
}

/**
 * 📮 포켓몬 편지 — 판단 기다리는 답장 (순수) — letters.letterTodo 목록 그대로 + 사람이 읽는 글. Claude는 mon·id를 그대로 letters/replies.json에 적는다.
 * 하나도 없어도 빈 목록을 올린다 (다 판단한 뒤에도 옛 목록이 남아 있지 않게 — 국어와 같은 까닭)
 * @param {{todo:Array, md:string}|null} x
 */
export function lettersFiles(x, today) {
  const list = x && Array.isArray(x.todo) ? x.todo : [];
  return [
    { path: 'letters/todo.md', text: x && typeof x.md === 'string' && x.md ? x.md : `📮 진우의 포켓몬 편지 답장 — 판단 기다리는 글 ${list.length}개 (${today})\n` },
    { path: 'letters/todo.json', text: `${JSON.stringify(list, null, 1)}\n` },
  ];
}

/** UTF-8 글 → base64 (GitHub contents API) — 한글·이모지까지. 긴 글은 나눠서 (spread 한계) · 바이트(Uint8Array — ☁️ 압축한 백업, v361)는 그대로 */
export function b64(text) {
  const bytes = text instanceof Uint8Array ? text : new TextEncoder().encode(String(text));
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** base64 → UTF-8 글 (GitHub contents API가 돌려주는 content — 60자마다 줄바꿈이 끼어 온다) */
export function unb64(s) {
  const bin = atob(String(s || '').replace(/\s+/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/**
 * 올릴 파일들 — 기기 기록을 읽어 만든다. ★ 읽기가 실패하면 그대로 실패한다 (Codex 35차 #2: 전엔 실패를 null·[]로 바꿔
 * "수학 기록 없음"·빈 에세이 목록을 올리고 성공으로 적어, 비공개 저장소의 좋은 기록을 덮어썼다). 읽었는데 없는 것(null·[])은 "없음"으로.
 * getKorTodo(있으면) = ✍️ 국어 서술형 답장 기다리는 글 — 프로필을 못 읽으면 실패해야 한다(빈 목록으로 덮어쓰지 않게)
 * getEnglish(있으면) = 🎤 영상 요약(stats.contentSummary) — 영상 기록을 못 읽으면 실패 (v253)
 * getKorReport(있으면) = 📚 국어 요약 글(today, days) — 프로필을 못 읽으면 실패 · 원고를 못 받거나 꼴이 틀리면 null(이번엔 국어 요약만 안 올림, v254)
 * usagePlaces(있으면) = 🕒 앱 사용 기록의 자리 목록(usage.PLACES) — 하루 기록(days)으로 만든다 (v272)
 * crashLog(있으면) = 🛑 앱이 저절로 꺼진 기록 글(blackbox.crashLogNow) — 못 만들면 null이라 이 파일만 빠진다 (v292)
 * verLine(있으면) = 🏷️ 앱 판 줄 — 🕒 사용 기록 머리에 (v314)
 * getFeedback(있으면) = 📬 피드백이 닿았나 글(today, days, math) — 못 만들면 이 파일만 빠진다 (v314)
 * getEnTest(있으면) = 🎬 영어 영상 시험 글(today) → english/tests.md — null이면 안 만들고, 못 만들면 이 파일만 빠진다 (v430 · enTestMdNow)
 * @param {{getMath:Function, listDaily:Function, mathReportText:Function, asksText:Function, collectTodo:Function, getKorTodo?:Function, getEnglish?:Function, getKorReport?:Function, getEnTest?:Function, usagePlaces?:Array, today:string}} o
 */
export async function gatherFiles({ getMath, listDaily, mathReportText, asksText, collectTodo, getKorTodo, getLetterTodo, getEnglish, getKorReport, usagePlaces, getReward, getWeekly, getFamily, getFeedback, getStock, getJourney, getGrammar, getSpell, getMusic, getEnTest, getFire, getWeather, uploadLog, crashLog, verLine, today }) {
  const math = await getMath();
  const days = await listDaily();
  const kor = getKorTodo ? await getKorTodo() : null;
  const letters = getLetterTodo ? await getLetterTodo(today) : null; // 📮 프로필을 못 읽으면 실패(국어와 같은 까닭 — 빈 목록으로 덮지 않게)
  const en = getEnglish ? await getEnglish() : null;
  const korRep = getKorReport ? await getKorReport(today, days || []) : null;
  // 🎮 보상 쪽 기록(v278)은 못 만들어도 나머지는 그대로 올린다 — 새 기록 하나 때문에 📤 전체가 멈추지 않게 (🕒 사용 기록과 같은 원칙)
  const reward = getReward ? await Promise.resolve().then(() => getReward(today, days || [])).catch(() => null) : null;
  // 📈 주간 흐름(v287)도 못 만들면 빼고 나머지는 그대로
  const weekly = getWeekly ? await Promise.resolve().then(() => getWeekly(today, days || [], math)).catch(() => null) : null;
  // 💌 한 줄 메시지를 읽었나(v288)도 못 만들면 빼고 나머지는 그대로
  const family = getFamily ? await Promise.resolve().then(() => getFamily(today)).catch(() => null) : null;
  // 📬 피드백이 닿았나(v314)도 못 만들면 빼고 나머지는 그대로
  const feedback = getFeedback ? await Promise.resolve().then(() => getFeedback(today, days || [], math)).catch(() => null) : null;
  // 🏦 포켓몬 증권시장(v319)도 못 만들면 빼고 나머지는 그대로
  const stock = getStock ? await Promise.resolve().then(() => getStock(today)).catch(() => null) : null;
  // 🎒 포켓몬 대여행(v341)도 못 만들면 빼고 나머지는 그대로
  const journey = getJourney ? await Promise.resolve().then(() => getJourney(today)).catch(() => null) : null;
  // 📝 영어 문법(v348)도 못 만들면 빼고 나머지는 그대로
  const grammar = getGrammar ? await Promise.resolve().then(() => getGrammar(today)).catch(() => null) : null;
  const spell = getSpell ? await Promise.resolve().then(() => getSpell(today)).catch(() => null) : null;
  // 🎹 음악(v402)도 못 만들면 빼고 나머지는 그대로
  const music = getMusic ? await Promise.resolve().then(() => getMusic(today)).catch(() => null) : null;
  // 🎬 영어 영상 시험(v430)도 못 만들면 빼고 나머지는 그대로
  const enTest = getEnTest ? await Promise.resolve().then(() => getEnTest(today)).catch(() => null) : null;
  // 🔥 연속 공부 머리 줄(v455)도 못 만들면 빼고 나머지는 그대로
  const fireLine = getFire ? await Promise.resolve().then(() => getFire(today, days || [])).catch(() => '') : '';
  // ❄️🌧️ 날씨 이벤트(v462)도 못 만들면 빼고 나머지는 그대로 · 이벤트 날이 하나도 없으면 파일을 안 만든다
  const weather = getWeather ? await Promise.resolve().then(() => getWeather(today, days || [])).catch(() => null) : null;
  return [
    ...reportFiles(math, today, math ? mathReportText(math, today, days || []) : '(수학 기록 없음)', math ? asksText(math, today) : ''), // ☀️ 줄은 하루 기록으로 (v331)
    ...essayFiles(collectTodo(days || []), today), // ✍️ 📊 "📮 고쳐 주세요"와 같은 목록·번호
    ...(getKorTodo ? koreanFiles(kor, today) : []), // ✍️ 국어 서술형 (v237)
    ...(getLetterTodo ? lettersFiles(letters, today) : []), // 📮 포켓몬 편지 답장 (v351)
    ...(getEnglish ? englishFiles(days, en, today) : []), // 🎤 영어 요약 (v253)
    ...(getEnglish ? libraryFiles(en, today) : []), // 📚 태블릿 영상 전체 목록 (v277)
    ...(typeof korRep === 'string' && korRep ? [{ path: `korean/${today}.md`, text: korRep }] : []), // 📚 국어 요약 (v254)
    ...(usagePlaces ? usageFiles(days, today, usagePlaces, verLine, typeof fireLine === 'string' ? fireLine : '') : []), // 🕒 앱 사용 기록 (v272) · 🏷️ 앱 판 줄 (v314) · 🔥 (v455)
    ...(typeof reward === 'string' && reward ? [{ path: `reward/${today}.md`, text: reward }] : []), // 🎮 보상 쪽 기록 (v278)
    ...(typeof weekly === 'string' && weekly ? [{ path: 'usage/weekly.md', text: weekly }] : []), // 📈 주간 흐름 — 📊 카드와 같은 표 (v287)
    ...(typeof family === 'string' && family ? [{ path: 'family/read.md', text: family }] : []), // 💌 한 줄 메시지 — 무엇이 왔고 언제 읽었나 (v288)
    ...(typeof feedback === 'string' && feedback ? [{ path: 'usage/feedback.md', text: feedback }] : []), // 📬 교정·답장이 닿았나 — 붙은 때·본 때·해 본 것 (v314)
    ...(typeof stock === 'string' && stock ? [{ path: 'usage/stock.md', text: stock }] : []), // 🏦 증권시장 — 가진 것·주문·까닭·떨어진 뒤 더 산 수 (v319)
    ...(typeof journey === 'string' && journey ? [{ path: 'usage/journey.md', text: journey }] : []), // 🎒 포켓몬 대여행 — 주마다 결과·과목별 맞힌 수·잃은 것 (v341)
    ...(typeof grammar === 'string' && grammar ? [{ path: `grammar/${today}.md`, text: grammar }] : []), // 📝 영어 문법 — 단원마다 ⭐·✅·다시 · 오개념별 틀린 수 · 🎁 (v348)
    ...(typeof music === 'string' && music ? [{ path: 'usage/music.md', text: music }] : []), // 🎹 음악 연습 기록 — 곡·줄·손·도움·빠르기·맞게 누른 수·음표 칸 (v402)
    ...(typeof spell === 'string' && spell ? [{ path: 'english/spell.md', text: spell }] : []), // 🔤 철자 노트 — 노트 낱말·졸업·쪽지 날 · 낱말마다 내 철자·칸 (v356 · 날짜 없이 늘 최신)
    ...(typeof weather === 'string' && weather ? [{ path: 'usage/weather.md', text: weather }] : []), // ❄️🌧️ 날씨 이벤트 — 날씨마다 모은 조각·받은 옷 · 이벤트 날마다 그날 조각 (v462 · 날짜 없이 늘 최신 · 도시는 안 적음)
    ...(typeof enTest === 'string' && enTest ? [{ path: 'english/tests.md', text: enTest }] : []), // 🎬 영어 영상 시험 — 영상마다 단계·최고·칸·판·처음 넘은 날·틀린 유형 · 🎯 (v430 · 날짜 없이 늘 최신)
    ...(typeof uploadLog === 'string' && uploadLog ? [{ path: 'usage/upload-log.md', text: uploadLog }] : []), // 📤 올리기 실패 기록 (v278)
    ...(typeof crashLog === 'string' && crashLog ? [{ path: 'usage/crash-log.md', text: crashLog }] : []), // 🛑 앱이 저절로 꺼진 기록 (v292)
  ];
}

/** 💌 한 줄 메시지 읽었나 (v288) — 이 기기에 받아 둔 것·쓴 것 + 읽은 시각 */
async function familyNow(today) {
  const fv = await import('./familyview.js');
  return fv.familyReadMd(today);
}

/** 📬 피드백이 닿았나 (v314) — ✍️ 영어 교정(하루 기록) · 📚 국어 답장(저장된 프로필) · 🔢 수학 답장(수학 기록) */
async function feedbackNow(today, days, math) {
  const [{ getProfile }, fb, prog, kw] = await Promise.all([import('./db.js'), import('./feedback.js'), import('./mathprog.js'), import('./korwrite.js')]);
  const p = await getProfile();
  return fb.feedbackMd({ days, writes: kw.writesOf(p && p.korWrites), asks: math && math.asks, today, now: Date.now(), conceptName: prog.nameOf });
}

/** 🏦 포켓몬 증권시장 글 (v319) — 저장된 프로필에서 · 시작 전이면 null(파일을 안 만든다) */
/** ❄️🌧️ 날씨 이벤트 글 (v462) — 저장된 프로필 + 하루 기록 · 이벤트 날이 없으면 null(파일을 안 만든다) */
async function weatherNow(today, days) {
  const [{ getProfile }, w] = await Promise.all([import('./db.js'), import('./wx.js')]);
  const p = await getProfile();
  const wx = w.wxOf(p && p.wx);
  return Object.keys(wx.days).length ? w.wxMd(wx, days, today) : null;
}

/** 🔥 연속 공부 머리 줄 (v455) — 저장된 프로필 + 하루 기록 · 아버님만 보는 비공개 기록 · 🏆 명예의 전당을 봤으면 그 아래 한 줄 (v490) */
async function fireNowMd(today, days) {
  const [{ getProfile }, fr, hl, { ROSTER }] = await Promise.all([import('./db.js'), import('./fire.js'), import('./hall.js'), import('./pokemon.js')]);
  const p = await getProfile();
  return [fr.fireMdLine(days, p || {}, today), hl.hallMdLine(p && p.hall, (id) => (ROSTER.find((r) => r.id === id) || {}).ko || String(id))].filter(Boolean).join('\n');
}

async function stockNow(today) {
  const [{ getProfile }, sk] = await Promise.all([import('./db.js'), import('./stock.js')]);
  const p = await getProfile();
  return p && sk.stockOf(p.stock) ? sk.stockMd(p.stock, p.coins, today) : null;
}

/** 🎒 포켓몬 대여행 글 (v341) — 저장된 프로필에서 · 한 번도 안 떠났으면 null(파일을 안 만든다) */
/** 🎹 음악 연습 기록 (v402) — 저장된 프로필로 · 곡 이름은 이 기기 곡 목록 · 🎹 집 피아노 연결 확인 결과(이 기기) · 🐾 온 음악 포켓몬 이름(v404) */
async function musicNow(today) {
  const [{ getProfile }, pn, ps, pk] = await Promise.all([import('./db.js'), import('./piano.js'), import('./pianosongs.js'), import('./pokemon.js')]);
  const p = await getProfile();
  if (!p) return null;
  const ko = (id) => { const r = pk.ROSTER.find((m) => m.id === Number(id)); return r ? r.ko : `#${id}`; };
  return pn.pianoMd(p.piano, today, ps.songName, ps.midiCheckNow(), ko) || null;
}

/**
 * 🎬 영어 영상 시험 글 (v430) — 저장된 프로필(시험 칸 enTest · 🎯 영어 잡기 장부 enThrow) + 이 기기에 받아 둔 원고(entestsync.loadEnTests — 여기서는 받지 않는다) +
 *   시험이 있는 영상마다 열림(entest.openMapOf — 영어 목록과 같은 셈)
 * 받아 둔 원고도 시험 기록도 없으면 null(파일을 안 만든다 — 📤 열쇠가 없거나 아직 못 받은 기기) · 영상 기록을 못 읽으면 열림만 빠진다(글은 그대로)
 * 문장 기록은 시험이 있는 제목의 첫 편만 그 영상 것으로 읽는다(🎤 영어 요약 enNow가 이미 전부 읽으니 또 전부 읽지 않게 — 태블릿 메모리)
 */
export async function enTestMdNow(today) {
  const [{ getProfile, listItems, getSentenceStats }, et, es] = await Promise.all([import('./db.js'), import('./entest.js'), import('./entestsync.js')]);
  const p = await getProfile();
  const got = await es.loadEnTests();
  const titles = Object.keys(got.tests);
  const th = et.enThrowOf(p && p.enThrow);
  if (!titles.length && !Object.keys(et.enTestOf(p && p.enTest)).length && !th.earned && !th.used && !th.refunded) return null;
  let open = null;
  if (titles.length) {
    try {
      const st = await import('./stats.js');
      const items = await listItems();
      // openMapOf와 같은 차례로 고른 첫 편(깨진 영상 건너뜀)의 기록만
      const want = new Set(titles);
      const firsts = new Map();
      for (const it of Array.isArray(items) ? items : []) if (it && !it.broken && want.has(it.title) && !firsts.has(it.title)) firsts.set(it.title, it.id);
      const records = [];
      for (const id of firsts.values()) for (const r of (await getSentenceStats(id)).values()) records.push(r);
      open = et.openMapOf(items, records, (it) => st.cueInfoOf(it).count, (it) => st.cueInfoOf(it).keys, titles); // 영어 목록이 나눠 둔 셈을 같이 (자막을 또 나누지 않게)
    } catch { open = null; }
  }
  return et.testsMd({ enTest: p && p.enTest, enThrow: p && p.enThrow, tests: got.tests, closed: got.closed, open, today });
}

async function journeyNow(today) {
  const [{ getProfile }, jr, pk, mv] = await Promise.all([import('./db.js'), import('./journey.js'), import('./pokemon.js'), import('./moveday.js')]);
  const p = await getProfile();
  const ko = (id) => { const r = pk.ROSTER.find((m) => m.id === Number(id)); return r ? r.ko : String(id); };
  if (!p) return null;
  const md = [jr.journeyMd(p.journey, today, ko), mv.moveMd(p.journey, ko)].filter(Boolean).join('\n'); // 🚚 이사 대작전 줄 (v397 — 비공개 저장소에만)
  return md || null;
}

/** 📝 영어 문법 글 (v348) — 저장된 프로필 + 원고(단원 제목·오개념 이름표) · 한 번도 안 했으면 null(파일을 안 만든다) · 원고를 못 받으면 null */
async function grammarNow(today) {
  const [{ getProfile }, gr] = await Promise.all([import('./db.js'), import('./grammar.js')]);
  const p = await getProfile();
  if (!p || (!Object.keys(gr.knownOf(p.grammarKnown)).length && !gr.diagOf(p.grammarDiag) && !Object.keys(p.grammar || {}).length)) return null;
  const res = await fetch('./coach/english/grammar.json');
  if (!res.ok) return null;
  const json = await res.json();
  return gr.grammarMd({ units: gr.allUnits(json), types: json.types, profile: p, today, now: Date.now() });
}

/** 🔤 진우 철자 노트 글 (v356) — 받아 둔 낱말(이 기기) + 저장된 진도 · 받아 둔 낱말이 없으면 null(파일을 안 만든다) */
async function spellNow(today) {
  const [{ getProfile }, sp, sn] = await Promise.all([import('./db.js'), import('./spell.js'), import('./spellnote.js')]);
  const rows = sn.spellRowsNow();
  if (!rows.length) return null;
  const p = await getProfile();
  return sp.spellMd(rows, p && p.spell, p && p.spellDay, Date.now(), today, p && p.spellSeen);
}

/** 📈 주간 흐름 글 (v287) — 📊 카드와 같은 표 · 국어 기록은 저장된 프로필에서 · 프로필이 없으면 국어 칸은 — */
async function weeklyNow(today, days, math) {
  const [{ getProfile }, wk, prog] = await Promise.all([import('./db.js'), import('./weekly.js'), import('./mathprog.js')]);
  const p = await getProfile();
  return wk.weeklyMd(wk.weeklyModel({ daily: days, math, profile: p || {}, logMax: prog.LOG_MAX }, today));
}

/** 🎮 보상 쪽 기록 글 — 저장된 프로필의 누적을 오늘 것으로 이 기기에 적어 두고(최근 SNAP_DAYS일), 날마다 차이를 글로. 프로필이 없으면 null */
async function rewardNow(today, days) {
  const [{ getProfile }, rl] = await Promise.all([import('./db.js'), import('./rewardlog.js')]);
  const p = await getProfile();
  if (!p) return null;
  const snaps = rl.putSnap(readJson(SNAP_KEY), today, rl.rewardSnap(p));
  try { localStorage.setItem(SNAP_KEY, JSON.stringify(snaps)); } catch { /* 못 적어도 이번 글은 그대로 */ }
  return rl.rewardText({ profile: p, snaps, days, today });
}

/** 📤 올리기 실패 글 — 적어 둔 것이 깨져 있어도 던지지 않는다(이 글 하나 때문에 나머지 기록까지 못 올리지 않게) */
function logTextNow(today) {
  try { return uploadLogText(readJson(LOG_KEY), today); } catch { return null; }
}

/** 📤 실패 하나를 이 기기에 적는다 (못 적어도 그만) */
function noteFail(why, at = Date.now()) {
  try { localStorage.setItem(LOG_KEY, JSON.stringify(addFail(readJson(LOG_KEY), at, why))); } catch { /* 못 적어도 */ }
}

/**
 * ✍️ 국어 서술형 답장 기다리는 글 — 이 기기 프로필 + 원고(제목·물음). 프로필을 못 읽으면 실패(위와 같은 까닭) ·
 * 원고를 못 받으면 카드 id만으로(제목·물음 없이) — Claude는 원고를 저장소에서 따로 읽는다 · 🖊️ 논술 짧은 글(v304)도 같은 목록(주제 원고는 nonsul.json)
 */
async function korTodoNow() {
  const [{ getProfile }, { writeTodo }, { validCards }, { nonsulWriteCards, nonsulReasonCards }] = await Promise.all([import('./db.js'), import('./korwrite.js'), import('./korean.js'), import('./nonsul.js')]);
  const p = await getProfile();
  let cards = [];
  try { cards = validCards(await (await fetch('./coach/korean/reading.json')).json()); } catch { cards = []; }
  let ns = [];
  try { const nj = await (await fetch('./coach/korean/nonsul.json')).json(); ns = [...nonsulWriteCards(nj), ...nonsulReasonCards(nj)]; } catch { ns = []; } // ✍️ N## + 💡 R## (v355)
  return writeTodo(p && p.korWrites, [...cards, ...ns]);
}

/**
 * 📮 포켓몬 편지 판단 기다리는 답장 (v351) — 이 기기 프로필 + 원고(편지 글·물음·판단 기준). 프로필을 못 읽으면 실패(위와 같은 까닭) ·
 * 원고를 못 받으면 mon·id·글만(편지 글 없이) — Claude는 원고 coach/english/letters.json을 저장소에서 따로 읽는다
 */
async function letterTodoNow(today) {
  const [{ getProfile }, lt] = await Promise.all([import('./db.js'), import('./letters.js')]);
  const p = await getProfile();
  let data = null;
  try { data = await (await fetch('./coach/english/letters.json')).json(); } catch { data = null; }
  const list = lt.lettersList(data);
  const now = Date.now();
  const todo = lt.letterTodo(p && p.letters, list, now);
  // 📮 지금 우체통 한 줄 (v357) — 처음 연 날·지금 편지·띠 글 · 원고를 못 받았으면 「모름」
  return { todo, md: lt.letterTodoMd(todo, today, data && data.grades, lt.letterStatusLine(p && p.letters, p && p.caught, list, now)) };
}

/**
 * 📚 국어 기록 요약 글 (v254) — 이 기기 프로필 + 원고(글·낱말·퍼즐). 프로필을 못 읽으면 실패(빈 기록으로 덮어쓰지 않게) ·
 * 원고를 못 받거나 꼴이 틀리면(cards 없음 등) null — 이번엔 국어 요약만 안 올린다(옛 요약을 원고 없는 글로 덮지 않게, Codex 66차)
 */
async function korReportNow(today, days) {
  const [{ getProfile }, kr] = await Promise.all([import('./db.js'), import('./korreport.js')]);
  const p = await getProfile();
  let raw;
  try {
    raw = await Promise.all(['reading', 'words', 'puzzles'].map((n) => fetch(`./coach/korean/${n}.json`).then((r) => { if (!r.ok) throw new Error(n); return r.json(); })));
  } catch { return null; }
  // 🖊️ 논술 원고는 따로 — 못 받아도 국어 요약은 올린다 (v303)
  try { const res = await fetch('./coach/korean/nonsul.json'); raw.push(res.ok ? await res.json() : null); } catch { raw.push(null); }
  // 📰 신문 기사(v428) — 이 기기에 받아 둔 사본(news.js · 이 실행에서 아직 안 읽었으면 blobs에서 한 번) · 못 읽으면 신문 절만 빠진다
  try { raw.push(await (await import('./news.js')).loadNews()); } catch { raw.push(null); }
  return kr.korReportFromRaw(p, raw, today, days);
}

/** 🎤 영어 영상 요약 — 이 기기의 영상·문장 기록. 못 읽으면 실패 (빈 요약으로 덮어쓰지 않게, v253) */
async function enNow() {
  const [db, st] = await Promise.all([import('./db.js'), import('./stats.js')]);
  const [items, records] = await Promise.all([db.listItems(), db.getAllSentenceStats()]);
  return st.contentSummary(items, records, st.cueCountOf, st.cueKeysOf);
}

/** 내용 지문 (FNV-1a 32비트) — 그대로면 또 올리지 않으려고 */
export function hashOf(files) {
  let h = 0x811c9dc5;
  const s = (files || []).map((f) => `${f.path}\n${f.text}`).join('\n\u0000\n');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

/** 열쇠 꼴 (순수) — 앞뒤 빈칸은 떼고, 빈칸이 끼었거나 너무 짧으면 null. fine-grained(github_pat_)·classic(ghp_) 다 받는다 */
export function cleanToken(raw) {
  const t = String(raw || '').trim();
  if (t.length < 20 || /\s/.test(t)) return null;
  return t;
}

/**
 * 저절로 보낼 때인가 (순수) — 열쇠가 있고 · 인터넷이 되고 · 마지막 시도에서 10분이 지났고 · 내용이 바뀌었거나 지난번에 실패했을 때
 * @param {{token:string|null, online:boolean, now:number, state:{at?:number, ok?:boolean, hash?:string}|null, hash:string}} o
 */
export function shouldAuto({ token, online, now, state, hash }) {
  if (!token || !online) return false;
  const s = state || {};
  if (s.at && now - s.at < AUTO_GAP_MS) return false;
  return !(s.ok && s.hash === hash);
}

/** HTTP 상태 → 아버님이 볼 까닭 (순수) */
export function whyOf(status) {
  if (status === 401) return '열쇠가 틀렸거나 기한이 지났어요 — GitHub에서 새로 만들어 넣어 주세요';
  if (status === 403) return '열쇠에 쓰기 권한이 없어요 — Contents를 "Read and write"로 만들어 주세요';
  if (status === 404) return `저장소를 못 찾았어요 — 열쇠를 만들 때 ${DATA_REPO.split('/')[1]}를 골라 주세요`;
  if (status === 409 || status === 422) return '다른 곳에서 동시에 올려서 겹쳤어요 — 잠시 뒤 다시';
  if (status === 0) return '인터넷이 안 돼요';
  return `GitHub가 받지 않았어요 (${status})`;
}

// ───────────────────── GitHub ─────────────────────

function httpError(status) {
  const e = new Error(whyOf(status));
  e.status = status;
  return e;
}

/**
 * 파일 하나 올리기 — 있으면 sha를 받아 덮어쓰고, 없으면 새로 만든다. 겹치면(409·422) sha를 다시 받아 한 번 더.
 * text가 함수면 올릴 때마다(다시 올릴 때도) 새로 만든다 — 겹쳤다는 건 그 사이 다른 곳이 새 내용을 올렸다는 뜻이라,
 * 처음 만든 옛 내용을 새 sha로 다시 올리면 새 목록을 덮는다 (Codex 52차 #1)
 * @param {{fetchFn:Function, token:string, path:string, text:string|(() => Promise<string>|string), message:string, repo?:string}} o
 */
export async function putFile({ fetchFn, token, path, text, message, repo = DATA_REPO }) {
  const url = `${API}/repos/${repo}/contents/${path}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  for (let attempt = 0; attempt < 2; attempt++) {
    let sha;
    let g;
    try { g = await fetchFn(`${url}?ref=${DATA_BRANCH}`, { headers, cache: 'no-store' }); } catch { throw httpError(0); }
    if (g.status === 200) sha = (await g.json()).sha;
    else if (g.status !== 404) throw httpError(g.status);
    const body = { message, content: b64(typeof text === 'function' ? await text() : text), branch: DATA_BRANCH, ...(sha ? { sha } : {}) };
    let p;
    try { p = await fetchFn(url, { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw httpError(0); }
    if (p.status === 200 || p.status === 201) return { created: p.status === 201 };
    if ((p.status === 409 || p.status === 422) && attempt === 0) continue;
    throw httpError(p.status);
  }
  throw httpError(409);
}

/**
 * 파일 하나 읽기 — 없으면(404) null · 못 읽으면 까닭과 함께 실패 (열쇠는 머리글에만, 까닭 글에는 안 넣는다)
 * @param {{fetchFn:Function, token:string, path:string, repo?:string}} o
 * @returns {Promise<string|null>}
 */
export async function getFile({ fetchFn, token, path, repo = DATA_REPO }) {
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  let g;
  try { g = await fetchFn(`${API}/repos/${repo}/contents/${path}?ref=${DATA_BRANCH}`, { headers, cache: 'no-store' }); } catch { throw httpError(0); }
  if (g.status === 404) return null;
  if (g.status !== 200) throw httpError(g.status);
  const body = await g.json();
  if (body && Number(body.size) > PRIVATE_MAX_BYTES) throw httpError('big'); // 풀기 전에
  return unb64(body && body.content);
}

/**
 * 폴더 하나의 파일 목록 (☁️ 백업 되살리기, v361) — 없으면(404) 빈 목록 · 못 읽으면 까닭과 함께 실패 (열쇠는 머리글에만)
 * @param {{fetchFn:Function, token:string, path:string, repo?:string}} o
 * @returns {Promise<Array<{name:string, path:string, size:number}>>} 파일만 (폴더는 뺀다)
 */
export async function listDir({ fetchFn, token, path, repo = DATA_REPO }) {
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  let g;
  try { g = await fetchFn(`${API}/repos/${repo}/contents/${path}?ref=${DATA_BRANCH}`, { headers, cache: 'no-store' }); } catch { throw httpError(0); }
  if (g.status === 404) return [];
  if (g.status !== 200) throw httpError(g.status);
  const body = await g.json();
  return (Array.isArray(body) ? body : []).filter((f) => f && f.type === 'file' && typeof f.name === 'string')
    .map((f) => ({ name: f.name, path: String(f.path || `${path}/${f.name}`), size: Number(f.size) || 0 }));
}

/**
 * 그림 파일 하나를 그대로 받기 (v306 🐸 기술 그림) — raw 머리글이면 1 MB 넘는 파일도 내용째 온다(getFile의 JSON은 1 MB까지).
 * 없으면(404) null · 못 받으면 까닭과 함께 실패 · maxBytes를 넘으면(머리글 길이 또는 받은 크기) 'big' (열쇠는 머리글에만)
 * signal을 주면 끊을 수 있다(받기 시간을 넘으면 — 🔍 Codex 112차 #2)
 * @param {{fetchFn:Function, token:string, path:string, maxBytes:number, repo?:string, signal?:AbortSignal}} o
 * @returns {Promise<Blob|null>}
 */
export async function getRawFile({ fetchFn, token, path, maxBytes, repo = DATA_REPO, signal }) {
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github.raw', 'X-GitHub-Api-Version': '2022-11-28' };
  let g;
  try { g = await fetchFn(`${API}/repos/${repo}/contents/${path}?ref=${DATA_BRANCH}`, { headers, cache: 'no-store', ...(signal ? { signal } : {}) }); } catch { throw httpError(0); }
  if (g.status === 404) return null;
  if (g.status !== 200) throw httpError(g.status);
  const len = Number(g.headers && typeof g.headers.get === 'function' ? g.headers.get('content-length') : 0);
  if (len > maxBytes) throw httpError('big'); // 받기 전에
  let blob;
  try { blob = await g.blob(); } catch { throw httpError(0); }
  if (!blob || !(blob.size > 0) || blob.size > maxBytes) throw httpError('big');
  return blob;
}

/**
 * 📥 비공개 저장소의 목록 파일(JSON 배열) — 아빠 교정 essay/fixes.json · ❓ 답장 math/replies.json (Codex 35차 #1: 공개 배포 대신).
 * 열쇠가 없으면 묻지도 않고, 없거나·못 읽거나·배열이 아니면 빈 목록 (앱은 그대로 — 다음에 다시).
 * @param {string} path
 * @param {{fetchFn?:Function, token?:string|null}} [o] 테스트용 — 안 주면 이 기기 열쇠·fetch
 * @returns {Promise<Array>}
 */
export async function readPrivateList(path, o = {}) {
  const token = 'token' in o ? o.token : getToken();
  if (!token) return [];
  // 받기 결과를 파일마다 이 기기에 적는다 — 📊 📤 카드가 한 줄로 보인다 (Codex 36차 #4: 실패가 "받을 것 없음"과 똑같이 보였다)
  const note = (kind, n) => noteRead(path, readStatus(kind, n, (o.now || Date.now)()), o.store);
  let text;
  try { text = await getFile({ fetchFn: o.fetchFn || fetch, token, path }); } catch (e) { note(e && e.status !== undefined ? e.status : 0); return []; }
  if (text === null) { note('missing'); return []; }
  if (text.length > PRIVATE_MAX_BYTES) { note('big'); return []; }
  let list;
  try { list = JSON.parse(text); } catch { note('json'); return []; }
  if (!Array.isArray(list)) { note('shape'); return []; }
  note('ok', list.length);
  return list;
}

/**
 * 📥 받기 결과 → 아버님이 볼 상태 (순수). kind: 'ok' · 'missing'(404 — 아직 안 올렸으면 정상) · 'json' · 'shape' · 'big'(크기 상한) · HTTP 상태 수(0 = 인터넷)
 * @returns {{at:number, ok:boolean, n?:number, missing?:boolean, why?:string}}
 */
export function readStatus(kind, n = 0, at = Date.now()) {
  if (kind === 'ok') return { at, ok: true, n };
  if (kind === 'missing') return { at, ok: true, n: 0, missing: true };
  if (kind === 'big') return { at, ok: false, why: `파일이 너무 커요(${PRIVATE_MAX_BYTES / 1000 / 1000} MB 넘음) — 하나도 안 받았어요. Claude에게 오래된 줄을 지워 달라고 해 주세요` };
  if (kind === 'json') return { at, ok: false, why: '파일이 깨져 못 읽었어요 (JSON) — Claude에게 고쳐 달라고 해 주세요' };
  if (kind === 'shape') return { at, ok: false, why: '파일 모양이 틀렸어요 (목록이 아님) — Claude에게 고쳐 달라고 해 주세요' };
  if (kind === 403) return { at, ok: false, why: '이 열쇠로는 저장소를 읽을 수 없어요 — 열쇠의 저장소·권한(Contents)을 확인해 주세요' };
  return { at, ok: false, why: whyOf(kind) };
}
/** 💌 한 줄 메시지 (v288 — familymsg.MSG_PATH와 같은 경로) */
export const PRIVATE_FAMILY = 'family/messages.json';
/** 🧢 지우 모자 무늬 (v293 — hatmarks.MARKS_PATH와 같은 경로) */
export const PRIVATE_HATMARKS = 'avatar/hatmarks.json';
/** 🎂 생일 파티 설정 (v453 — bday.BDAY_PATH와 같은 경로 · 날짜·이름·축하 글은 공개 저장소에 두지 않는다) */
export const PRIVATE_BDAY = 'events/birthday.json';
/** 🐸 기술 그림 목록 (v306 — battlefx.FX_PATH와 같은 경로) */
export const PRIVATE_FX = 'fx/fx.json';
/** 🍜 라면 목록 (v467 — ramenlist.RAMEN_PATH와 같은 경로 · 라면 이름·봉지 그림은 공개 저장소에 두지 않는다) */
export const PRIVATE_RAMEN = 'cook/ramen.json';
/** 🎬 영상 문장 문제 원고 (v350 — grammarvideo.VIDEO_PATH와 같은 경로) */
export const PRIVATE_GRAMMAR_VIDEO = 'grammar/video.json';
/** 📰 신문 기사 원고 넷 (v428 — news.NEWS_PATHS와 같은 경로 · 시험이 본다) */
export const PRIVATE_NEWS = ['news/n1.json', 'news/n2.json', 'news/n3.json', 'news/n4.json'];
/** 📝 영어 영상 시험 원고 셋 (v430 — entestsync.EN_TEST_PATHS와 같은 경로 · 시험이 본다) */
export const PRIVATE_EN_TESTS = ['english/tests/t1.json', 'english/tests/t2.json', 'english/tests/t3.json'];
const READ_NAMES = { [PRIVATE_FIXES]: '✍️ 교정', [PRIVATE_REPLIES]: '❓ 답장', [PRIVATE_KOR_REPLIES]: '📚 국어 답장', [PRIVATE_FAMILY]: '💌 메시지', [PRIVATE_HATMARKS]: '🧢 모자 무늬', [PRIVATE_FX]: '🐸 기술 그림', [PRIVATE_RAMEN]: '🍜 라면', [PRIVATE_GRAMMAR_VIDEO]: '🎬 영상 문장 문제', [PRIVATE_LETTER_REPLIES]: '📮 편지 답장', [PRIVATE_BDAY]: '🎂 생일 파티',
  ...Object.fromEntries(PRIVATE_NEWS.map((p, k) => [p, `📰 신문 ${k + 1}`])),
  ...Object.fromEntries(PRIVATE_EN_TESTS.map((p, k) => [p, `📝 영상 시험 ${k + 1}`])) };
/**
 * 📊 📤 카드의 받기 한 줄 (순수) — "📥 받기: ✍️ 교정 ✅ 10/07 10:32 (3개) · ❓ 답장 · 아직 없음"
 * check(국어 답장 — 붙여 본 뒤의 수, noteReadCheck)가 있으면: 너무 많아 통째로 안 받음 ❌ · 받지 않은 줄·맞는 글 없음·판 다름 ⚠️
 * @param {Object<string, {at:number, ok:boolean, n?:number, missing?:boolean, why?:string, check?:{rows:number, bad:number, none:number, stale?:number, over:boolean}}>|null} state readState()
 * @param {(t:number) => string} fmt 시각 글
 */
export function readSummary(state, fmt) {
  const s = state || {};
  const parts = Object.keys(READ_NAMES).filter((p) => s[p]).map((p) => {
    const r = s[p]; const name = READ_NAMES[p];
    if (!r.ok) return `${name} ❌ ${fmt(r.at)} 못 받았어요 — ${r.why}`;
    if (r.missing) return `${name} · 아직 없음`;
    const c = r.check;
    if (c && c.over) return `${name} ❌ ${fmt(r.at)} 답장이 너무 많아(${c.rows}줄) 하나도 안 받았어요 — Claude에게 오래된 줄을 지워 달라고 해 주세요`;
    const news = PRIVATE_NEWS.includes(p); // 📰 신문 기사 (v428)
    const entest = PRIVATE_EN_TESTS.includes(p); // 📝 영어 영상 시험 (v430)
    const warn = c ? [c.bad ? `받지 않은 ${p === PRIVATE_HATMARKS ? '무늬' : p === PRIVATE_FX || p === PRIVATE_RAMEN ? '그림' : p === PRIVATE_GRAMMAR_VIDEO || entest ? '문제' : news ? '기사' : '줄'} ${c.bad}` : '', c.none ? `맞는 글 없음 ${c.none}` : '', c.stale ? `판 다름 ${c.stale}` : ''].filter(Boolean).join(' · ') : '';
    const ask = p === PRIVATE_FAMILY ? '메시지 확인해 줘' : p === PRIVATE_HATMARKS ? '모자 무늬 확인해 줘' : p === PRIVATE_FX ? '기술 그림 확인해 줘' : p === PRIVATE_RAMEN ? '라면 목록 확인해 줘' : p === PRIVATE_GRAMMAR_VIDEO ? '영상 문장 문제 확인해 줘' : p === PRIVATE_LETTER_REPLIES ? '편지 답장 확인해 줘' : news ? '신문 확인해 줘' : entest ? '영상 시험 확인해 줘' : '국어 답장 확인해 줘';
    return warn ? `${name} ⚠️ ${fmt(r.at)} (${r.n}개 — ${warn} · Claude에게 "${ask}")` : `${name} ✅ ${fmt(r.at)} (${r.n}개)`;
  });
  return parts.length ? `📥 받기: ${parts.join(' · ')}` : '📥 받기: 아직 받아 본 적이 없어요 (앱을 열 때·수학을 열 때 저절로)';
}

// ───────────────────── 이 기기의 열쇠·상태 ─────────────────────

function readJson(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
}
export function getToken() {
  try { return cleanToken(localStorage.getItem(TOKEN_KEY)); } catch { return null; }
}
/** @returns {boolean} 저장했는가 (꼴이 틀리면 false) */
export function setToken(raw) {
  const t = cleanToken(raw);
  if (!t) return false;
  try { localStorage.setItem(TOKEN_KEY, t); return true; } catch { return false; }
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(STATE_KEY); localStorage.removeItem(READ_KEY); } catch { /* 없으면 그만 */ }
}
/** 마지막 시도 { at, ok, why, hash, files } */
export function uploadState() {
  return readJson(STATE_KEY);
}
/** 📥 받기 결과 — { 파일 경로: readStatus } (store는 테스트용, 안 주면 이 기기 localStorage) */
export function readState(store) {
  try { return JSON.parse((store || localStorage).getItem(READ_KEY) || 'null') || {}; } catch { return {}; }
}
function noteRead(path, st, store) {
  try { const s = readState(store); s[path] = st; (store || localStorage).setItem(READ_KEY, JSON.stringify(s)); } catch { /* 적지 못해도 받기는 그대로 */ }
}
/** 📥 받은 파일을 앱이 검사·적용해 본 수를 그 파일의 받기 결과에 붙인다 (국어 답장 — korwrite.replyStats, 글은 없다) */
export function noteReadCheck(path, check, store) {
  try {
    const s = readState(store);
    if (!s[path] || !s[path].ok) return;
    s[path] = { ...s[path], check: { rows: check.rows | 0, bad: check.bad | 0, none: check.none | 0, stale: check.stale | 0, over: !!check.over } };
    (store || localStorage).setItem(READ_KEY, JSON.stringify(s));
  } catch { /* 적지 못해도 받기는 그대로 */ }
}

// ───────────────────── 보내기 ─────────────────────

/**
 * 같은 창에서 한 번에 하나씩 (순수 — run만 받는다). 보내는 중이면 같은 약속을 돌려준다(두 번 눌러도·홈과 내림이 겹쳐도 한 번).
 * 보내는 중에 force가 오면 끝난 뒤 force로 한 번 더 — 그 사이 저장한 글이 "보내는 중"에 묻혀 빠지지 않게 (여러 번 와도 한 번 더, Codex 52차 #1)
 * 끝나면(실패해도) 반드시 풀린다 — 껐다 켜야 낫는 전역 플래그가 되지 않게
 * @param {(force:boolean) => Promise<any>} run
 */
export function serialSender(run) {
  let running = null;
  let again = null;
  const send = ({ force = false } = {}) => {
    if (running) {
      if (!force) return running;
      if (!again) again = running.catch(() => {}).then(() => { again = null; return send({ force: true }); });
      return again;
    }
    running = Promise.resolve().then(() => run(force)).finally(() => { running = null; });
    return running;
  };
  return send;
}

/** 다른 창과 한 번에 하나씩 — 기다림 상한 (그 창이 멈춰 있으면 이번엔 그만, 다음에 다시) */
export const LOCK_WAIT_MS = 90 * 1000;
/**
 * 같은 주소의 다른 창과 한 번에 하나씩 올린다 (Web Locks) — 없으면 그냥 (Codex 52차 #1)
 * @param {() => Promise<any>} fn
 * @param {{request:Function}|undefined} [locks] 테스트용 — 안 주면 navigator.locks
 */
export function withUploadLock(fn, locks = typeof navigator !== 'undefined' ? navigator.locks : undefined) {
  if (!locks || typeof locks.request !== 'function') return Promise.resolve().then(fn);
  const opts = typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? { signal: AbortSignal.timeout(LOCK_WAIT_MS) } : {};
  return locks.request('shincoach-upload', opts, () => fn());
}

/** ✍️ 국어 파일 하나의 글 — 올리는 순간의 프로필로 새로 만든다 */
/** 올리는 순간마다 다시 만드는 국어 파일 — ✍️ 답장 기다리는 글 (koreanFiles) */
const KOR_LIVE = new Set(['korean/todo.md', 'korean/todo.json']);
/** 📮 편지 답장도 같은 까닭으로 올리는 순간마다 (v351) */
const LETTER_LIVE = new Set(['letters/todo.md', 'letters/todo.json']);
async function letterTextNow(path, today) {
  const f = lettersFiles(await letterTodoNow(today), today).find((x) => x.path === path);
  return f ? f.text : '';
}
async function koreanTextNow(path, today) {
  const f = koreanFiles(await korTodoNow(), today).find((x) => x.path === path);
  return f ? f.text : '';
}

const sendQueue = serialSender((force) => withUploadLock(() => sendOnce(force)).catch((e) => ({ ok: false, why: e && e.name === 'TimeoutError' ? '다른 창이 올리는 중이라 기다리다 멈췄어요 — 잠시 뒤 다시' : (e && e.message) || String(e) })));

/**
 * 📤 보내기. force면 10분·내용 비교 없이 바로 (📊 버튼 · ✍️ 국어 글 보낸 뒤).
 * @returns {Promise<{ok:boolean, skipped?:boolean, why?:string, at?:number}>}
 */
export function sendReport({ force = false } = {}) {
  return sendQueue({ force });
}

/** 한 번 보내기 — 다른 창과 겹치지 않는 자리(withUploadLock 안)에서 모으고 올린다 */
async function sendOnce(force) {
  const token = getToken();
  if (!token) { noteFail('열쇠가 없어요'); return { ok: false, skipped: true, why: '열쇠가 없어요' }; } // 📤 열쇠를 다시 넣으면 그동안 못 올린 날이 보인다
  // 🕒 사용 기록(v272)은 못 불러와도 나머지는 그대로 올린다 — 새 모듈 하나 때문에 📤 전체가 멈추지 않게
  const [{ getMath, listDaily }, prog, ask, { todayKey }, st, usage] = await Promise.all([import('./db.js'), import('./mathprog.js'), import('./mathask.js'), import('./track.js'), import('./stats.js'), import('./usage.js').catch(() => null)]);
  const today = todayKey();
  // 🏷️ 앱 판 줄(v314) — 지금 도는 코드(켤 때 묶은 판) · 받아 둔 판 (못 알면 줄만 빠진다 — 던지지 않는다)
  const verLine = await cachedVersion().then((c) => versionLine(APP_VERSION, c)).catch(() => '');
  let files;
  try {
    // 🕒 모아 둔 사용 초를 먼저 적는다 — 앱을 내리는 순간에 올릴 때 마지막 몇 초가 빠지지 않게 (실패해도 그대로 올린다)
    if (usage) await usage.flushUsage().catch(() => {});
    // 🎮 저장을 기다리는 프로필 증분도 먼저 — 보상 쪽 누적(rewardNow)이 저장된 프로필을 읽는다 (Codex 86차 B · 실패해도 그대로 올린다)
    await import('./xp.js').then((xp) => xp.flushProfile()).catch(() => {});
    const crashLog = await import('./blackbox.js').then((bb) => bb.crashLogNow(today)).catch(() => null); // 🛑 앱이 저절로 꺼진 기록(v292) — 못 만들면 이것만 빠진다
    files = await gatherFiles({ getLetterTodo: letterTodoNow, getMath, getEnTest: enTestMdNow, listDaily, getFire: fireNowMd, mathReportText: prog.mathReportText, getWeather: weatherNow, asksText: ask.asksText, collectTodo: st.collectTodo, getKorTodo: korTodoNow, getEnglish: enNow, getKorReport: korReportNow, usagePlaces: usage ? usage.PLACES : undefined, crashLog, verLine, getReward: rewardNow, getWeekly: weeklyNow, getFamily: familyNow, getFeedback: feedbackNow, getStock: stockNow, getJourney: journeyNow, getGrammar: grammarNow, getSpell: spellNow, getMusic: musicNow, uploadLog: logTextNow(today), today });
  } catch {
    // 기기 기록을 못 읽었다 — 아무것도 안 올린다 (빈 기록으로 덮어쓰지 않게). 실패로 적어 두면 10분 뒤 다시
    const fail = { ok: false, at: Date.now(), why: '이 기기 기록을 못 읽었어요 — 잠시 뒤 다시' };
    try { localStorage.setItem(STATE_KEY, JSON.stringify({ at: fail.at, ok: false, why: fail.why, hash: '', files: [] })); } catch { /* 저장 못 해도 */ }
    noteFail(fail.why, fail.at);
    return fail;
  }
  const hash = hashOf(files);
  const online = typeof navigator === 'undefined' || navigator.onLine !== false;
  // 📤 인터넷이 없어 못 올린 것도 적는다 — 올릴 것이 있을 때만(지난번에 같은 글을 올렸으면 못 올린 게 아니다) ·
  //    저절로 보낼 때만: 📊 "지금 보내기"(force)는 아래에서 실제로 보내 보고 실패하면 거기서 한 번 적는다 (Codex 86차 — 한 번 누름이 두 번으로 세였다)
  if (!online && !force) { const s = uploadState(); if (!(s && s.ok && s.hash === hash)) noteFail('인터넷이 안 돼요'); }
  if (!force && !shouldAuto({ token, online, now: Date.now(), state: uploadState(), hash })) return { ok: false, skipped: true };
  const at = Date.now();
  let res;
  try {
    for (const f of files) {
      // ✍️ 국어 서술형은 올리는 순간마다(겹쳐서 다시 올릴 때도) 다시 만든다 — 모은 뒤 저장된 글이 빠지거나 옛 목록이 새 목록을 덮지 않게 (Codex 51차 PART 3 #6 · 52차 #1)
      //   📚 국어 요약(korean/날짜.md, v254)은 모은 글 그대로 — 다시 만드는 것은 답장 기다리는 글 두 파일만
      const text = KOR_LIVE.has(f.path) ? () => koreanTextNow(f.path, today) : f.text;
      const live = LETTER_LIVE.has(f.path) ? () => letterTextNow(f.path, today) : text; // 📮 편지 답장도 같은 까닭으로 (v351)
      await putFile({ fetchFn: fetch, token, path: f.path, text: live, message: `📤 진우 기록 ${today} — ${f.path}` }); // 메시지에는 글을 넣지 않는다
    }
    res = { ok: true, at };
  } catch (e) {
    res = { ok: false, at, why: (e && e.message) || String(e) };
    noteFail(res.why, at); // 📤 다음에 올릴 때 usage/upload-log.md로
  }
  try { localStorage.setItem(STATE_KEY, JSON.stringify({ at, ok: res.ok, why: res.why || '', hash: res.ok ? hash : '', files: files.map((f) => f.path) })); } catch { /* 저장 못 해도 */ }
  return res;
}

/** 저절로 보내기 — 실패해도 조용히 (진우 화면엔 아무것도 안 뜬다) */
export function autoSend() {
  return sendReport().catch(() => ({ ok: false }));
}
