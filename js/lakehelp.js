// 🎣 낚시터 수학 🤝 같이 풀기 (v486, 2026-12-30 아버님 「낚시터 수학 개선의 기본안」 → 「추천대로 진행하자」) — 순수 · 화면 없음
// 같은 칸을 내리 두 번 틀리면 다음 물고기부터:
//   c 같이 풀기 — 풀이를 한 줄씩 보며 빈칸을 채운다(하루 HELP_DAY번 · 물고기 하나에 한 번) →
//   s 바로 혼자 — 숫자만 바꿔 풀이 없이 하나 → k 사흘 뒤 확인(HELP_WAIT일 지난 첫 낚시 날) — 맞히면 끝 · 틀리면 c부터 다시 ·
//   HELP_ROUNDS번 같이 풀고도 확인에서 틀리면 낚시터에서 HELP_REST일 쉰다(📤에 막힌 줄과 함께 — 아버님께 알려 드릴 칸)
// 상태를 따로 저장하지 않는다 — 하루 기록 줄(fishMathKeys · fishHelpKeys)을 때 차례로 훑어 그때그때 셈한다(두 기기를 합쳐도 같은 답)
// c는 정답률·과목 단계·맞힌 수에 안 넣는다 · s·k는 풀이 없이 푼 것이라 보통 답처럼 센다 · 아이 화면에는 틀린 수·남은 수를 쓰지 않는다
// 풀이 줄은 문제 생성기의 solve.steps 그대로 · 답이 보이는 자리는 빈칸(BLANK) · 거듭 틀린 일곱 칸은 중간 셈도 빈칸(MID)
import { dayIndex } from './fishing.js';
import { textVal } from './mathpad.js';

/** 며칠 안의 기록을 보나 · 내리 몇 번 틀리면 · 하루 같이 풀기 수 · 확인까지 날 · 같이 풀기 몇 번까지 · 쉬는 날 */
export const HELP_SPAN = 60;
export const HELP_WRONG = 2;
export const HELP_DAY = 3;
export const HELP_WAIT = 3;
export const HELP_ROUNDS = 3;
export const HELP_REST = 14;
/** 카드 머리 (셈 없음) */
export const HELP_BADGE = { c: '🤝 같이 풀어 봐요', s: '💪 이번엔 혼자 해 봐요', k: '🔁 지난번에 같이 푼 문제예요' };
export const HELP_OK = { s: '💪 혼자 풀었어요!', k: '🌟 이제 혼자서도 풀 수 있어요!' };
/** 빈칸 자리 표시(글 속 한 글자 — 문제 글의 □와 겹치지 않게) */
export const BLANK = '\uE000';

const ID_RE = /^[A-Za-z0-9_.-]{1,40}$/;
const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// ───────────── 하루 기록 줄 ─────────────

/** 한 줄 '칸|c·s·k|맞음 0·1|처음 막힌 줄(0 = 없음)|문제 글 지문(.꼴 지문)|시각36진수+무작위' — c의 맞음 = 빈칸을 모두 스스로 채움 · 이상하면 '' */
export function helpKey(id, kind, ok, line, fp, now, rand = Math.random, tk = '') {
  if (!ID_RE.test(String(id || '')) || !hasOwn(HELP_BADGE, kind)) return '';
  const l = Math.min(9, Math.max(0, Math.floor(Number(line) || 0)));
  const okFp = (x) => (/^[0-9a-z]{1,8}$/.test(String(x || '')) ? x : '');
  const f = `${okFp(fp)}${okFp(tk) ? `.${tk}` : ''}`;
  return `${id}|${kind}|${ok ? 1 : 0}|${l}|${f}|${Math.max(0, Math.floor(Number(now) || 0)).toString(36)}${Math.floor((Number(rand()) || 0) * 1296).toString(36).padStart(2, '0')}`;
}
/** 줄 읽기 → [{ id, kind, ok, line, fp, tk, at }] · 이상한 줄은 버림 */
export function helpRows(keys) {
  const out = [];
  for (const k of Array.isArray(keys) ? keys : []) {
    const m = /^([A-Za-z0-9_.-]{1,40})\|([csk])\|([01])\|(\d)\|([0-9a-z]{0,8})(?:\.([0-9a-z]{1,8}))?\|([0-9a-z]{3,})$/.exec(String(k || ''));
    if (m) out.push({ id: m[1], kind: m[2], ok: m[3] === '1', line: Number(m[4]), fp: m[5], tk: m[6] || '', at: parseInt(m[7].slice(0, -2), 36) || 0 });
  }
  return out;
}
/** 하루 기록들 → 때 차례 일 [{ id, day, at, kind('m' 보통 답 · c·s·k), ok, line, fp }] (오늘 앞 HELP_SPAN일 · 오늘까지) */
export function helpEvents(days, today) {
  const t = dayIndex(today);
  const out = [];
  for (const d of Array.isArray(days) ? days : []) {
    const day = dayIndex(d && d.date);
    if (!Number.isFinite(day) || !Number.isFinite(t) || day > t || day < t - HELP_SPAN) continue;
    // 🚢 조선소에서 푼 배운 칸(yardMathKeys — 같은 꼴 줄 · v498)도 함께 본다
    for (const k of [d.fishMathKeys, d.yardMathKeys].flatMap((l) => (Array.isArray(l) ? l : []))) {
      const m = /^([A-Za-z0-9_.-]{1,40})\|([01])\|([0-9a-z]{3,})$/.exec(String(k || ''));
      if (m) out.push({ id: m[1], day, at: parseInt(m[3].slice(0, -2), 36) || 0, kind: 'm', ok: m[2] === '1' });
    }
    for (const r of helpRows(d.fishHelpKeys)) out.push({ ...r, day });
  }
  return out.sort(byTime);
}
// 같은 순간이면 🤝 줄 먼저 — 확인 하나가 두 줄(k와 보통 답)로 적히는데 k가 상태를 먼저 바꿔야 한다
const byTime = (a, b) => a.at - b.at || (a.kind === 'm' ? 1 : 0) - (b.kind === 'm' ? 1 : 0);

// ───────────── 칸마다 지금 어디 ─────────────

/**
 * 일 줄 → Map 칸 → { st, since, rounds, lines, fp, day }
 *   st: 'need' 같이 풀 차례 · 'solo' 바로 혼자 풀 차례 · 'wait' 확인을 기다림(day = 혼자 푼 날) · 'rest' 쉬는 중(day = 쉬기 시작한 날)
 *   아무 일 없는 칸(한 번 틀림·끝난 칸·다 쉰 칸)은 안 넣는다 · since = 그 자리가 된 때(차례) · lines = 같이 풀 때마다 처음 막힌 줄
 *   같이 풀기 길에 든 칸의 보통 답(m)은 안 본다 — s·k도 보통 답 줄을 함께 남기니까
 */
export function helpState(events, today) {
  const t = dayIndex(today);
  const by = new Map();
  const rested = (x, day) => x.st === 'rest' && day - x.day >= HELP_REST;
  const fresh = () => ({ st: 'idle', w: 0, since: 0, rounds: 0, lines: [], fp: '', tk: '', day: 0 });
  for (const e of events) {
    let x = by.get(e.id);
    if (!x || rested(x, e.day)) { x = fresh(); by.set(e.id, x); }
    if (e.kind === 'm') {
      if (x.st !== 'idle') continue;
      x.w = e.ok ? 0 : x.w + 1;
      if (x.w >= HELP_WRONG) { x.st = 'need'; x.since = e.at; }
    } else if (e.kind === 'c') {
      if (x.st === 'rest') continue;
      x.rounds += 1;
      x.lines.push(e.line);
      Object.assign(x, { st: 'solo', since: e.at, fp: e.fp, tk: e.tk || '', day: e.day });
    } else if (e.kind === 's') {
      if (x.st === 'solo') Object.assign(x, { st: 'wait', since: e.at, fp: e.fp, day: e.day });
    } else if (x.st === 'wait') { // k
      if (e.ok) by.set(e.id, fresh());
      else Object.assign(x, { st: x.rounds >= HELP_ROUNDS ? 'rest' : 'need', since: e.at, day: e.day });
    }
  }
  for (const [id, x] of [...by]) if (x.st === 'idle' || rested(x, t)) by.delete(id);
  return by;
}
/** 확인할 날이 됐나 */
const checkDue = (x, t) => x.st === 'wait' && t - x.day >= HELP_WAIT;

// ───────────── 창 하나 동안의 차례 ─────────────

/**
 * 🤝 차례 (순수 · 상태는 안에) — days = 하루 기록들 · today = 연 날 · allow = 지금 낼 수 있는 칸(Set — 배운 수학 원천)
 *   take(n) 이 물고기(n)에서 낼 것 { id, kind, avoid, tk } | null — 바로 혼자(s)는 언제나 먼저 · 그 밖엔 물고기 하나에 하나 · 확인(k) → 같이 풀기(c · 하루 HELP_DAY번) ·
 *     이번 물고기에서 두 번째로 틀린 칸은 다음 물고기부터 · 못 만든 칸은 bad(id)로 이 창에서 뺀다
 *   event(e) 답·같이 풀기 하나를 더함 · off(id) 보통 문제·🔁 다시 풀기로 안 낼 칸(🤝 길에 있거나 쉬는 칸 — 낼 칸이 절반도 안 남으면 쉬는 칸만)
 *   take(n, true) = 바로 혼자만(자정을 넘긴 창 — 같이 푼 다음은 이어 준다) · pad가 거짓이면(⚙ 숫자판 끔) 아무것도 안 내고 쉬는 칸만 막는다
 *   recent(id) 같이 풀기를 한 번이라도 한 칸(🔁 옛 빚이 끝난 칸을 또 내지 않게)
 */
export function helpTurn(days, today, allow, pad = true) {
  const t = dayIndex(today);
  const evs = helpEvents(days, today);
  const can = allow instanceof Set ? allow : new Set();
  const broken = new Set();
  const fishOf = new Map(); // 이 창에서 need가 된 칸 → 그때 물고기
  let fish = 0;
  let took = -1;
  let map = helpState(evs, today);
  let made = evs.filter((e) => e.kind === 'c' && e.day === t).length;
  const live = () => [...map.entries()].filter(([id]) => can.has(id) && !broken.has(id)).sort((a, b) => a[1].since - b[1].since || (a[0] < b[0] ? -1 : 1));
  const give = ([id, x], kind) => ({ id, kind, avoid: x.fp || '', tk: kind === 's' ? x.tk : '' }); // tk = 같이 푼 문제의 꼴 지문 — 다시 열어도 바로 혼자는 같은 꼴로(숫자만 바꿔)
  return {
    take(n, soloOnly = false) {
      if (!pad) return null;
      const v = Math.floor(Number(n));
      if (Number.isFinite(v)) fish = v;
      const rows = live();
      const solo = rows.find(([, x]) => x.st === 'solo');
      if (solo) { took = fish; return give(solo, 's'); }
      if (soloOnly || took === fish) return null;
      const chk = rows.find(([, x]) => checkDue(x, t));
      const need = made < HELP_DAY ? rows.find(([id, x]) => x.st === 'need' && !(fishOf.has(id) && fishOf.get(id) >= fish)) : null;
      const hit = chk ? give(chk, 'k') : need ? give(need, 'c') : null;
      if (hit) took = fish;
      return hit;
    },
    bad(id) { broken.add(id); took = -1; },
    event(e) {
      if (!e || !ID_RE.test(String(e.id || ''))) return;
      const was = map.get(e.id);
      evs.push({ day: t, line: 0, fp: '', ...e });
      evs.sort(byTime);
      if (e.kind === 'c') made += 1;
      map = helpState(evs, today);
      const now = map.get(e.id);
      if (now && now.st === 'need' && (!was || was.st !== 'need')) fishOf.set(e.id, fish);
    },
    off(id) {
      const x = map.get(id);
      if (!x || broken.has(id)) return false;
      if (x.st === 'rest') return true;
      if (!pad) return false;
      return [...map.keys()].filter((k) => can.has(k)).length * 2 <= can.size;
    },
    recent: (id) => evs.some((e) => e.id === id && e.kind === 'c'),
    state: () => map,
  };
}

// ───────────── 풀이 줄 → 빈칸 ─────────────

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** 글 속에서 그 수(분수) 글이 따로 선 자리 — 「13」 속의 3, 「3/4」 속의 3은 아님 */
const tokenRe = (s) => new RegExp(`(^|[^0-9./])(${esc(s)})(?![0-9/]|\\.[0-9])`, 'g');
const has = (text, s) => tokenRe(s).test(text);
/** 글 속 수 가운데 정답과 값이 같은 것을 빈칸으로(「10%」의 10 · 「2.90」 = 2.9) — 문제 글에 있는 수는 그대로 */
const numText = (t) => [...String(t).matchAll(/\d+(?:\.\d+)?(?:\/\d+)?/g)].map((m) => m[0]);
const same = (a, b) => !!(a && b && a.v && b.v && a.form === b.form && a.v.n * b.v.d === b.v.n * a.v.d);
function maskValue(text, ans, inQ) {
  const v = textVal(ans);
  const t = has(text, ans) && !inQ.has(ans) ? mask(text, ans) : text;
  if (!v || v.form !== 'num') return t;
  return t.replace(/\d+(?:\.\d+)?(?:\/\d+)?/g, (n) => (!inQ.has(n) && same(textVal(n), v) ? BLANK : n));
}
const mask = (text, s) => text.replace(tokenRe(s), `$1${BLANK}`);
/** 그 글의 마지막 수 하나만 빈칸으로 → { ask, ans } | null */
function lastNum(text) {
  const all = [...text.matchAll(/\d+(?:\.\d+)?/g)];
  const m = all[all.length - 1];
  return m ? { ask: text.slice(0, m.index) + BLANK + text.slice(m.index + m[0].length), ans: m[0] } : null;
}
const NUM = '①②③④⑤⑥⑦⑧⑨';
/**
 * 중간 셈도 빈칸으로 (거듭 틀린 일곱 칸만 — 사람이 풀이 꼴을 보고 골랐다) — (줄 글, 몇째 줄, 정답 글) → { ask, ans } | null(그 줄은 빈칸 없음)
 * ask = 빈칸 든 글(다 채우면 원래 줄을 보여 준다)
 */
const MID = {
  'frac.mulnat': (s, i) => (i === 1 ? lastNum(s) : null),
  'frac.mul': (s, i) => (i === 1 ? lastNum(s) : null),
  'fac.lcm': (s, i) => { const m = i === 0 && /^① 최대공약수 (\d+): (\d+) = [^,]*, (\d+) =/.exec(s); return m ? { ask: `① ${m[2]}, ${m[3]}의 최대공약수는 ${BLANK}`, ans: m[1] } : null; },
  'big.apply': (s, i, a) => {
    if (i !== 0 || !/^[1-9]\d*$/.test(a)) return null;
    return { ask: /맨 앞에 올 수 없어요/.test(s) ? `① 0은 맨 앞에 올 수 없어요 — 맨 앞에는 ${BLANK}, 그다음 0` : `① 큰 숫자부터 높은 자리에 — 맨 앞에는 ${BLANK}, 0은 맨 끝`, ans: a[0] };
  },
  'are.units': (s, i) => (i !== 0 ? null : /^① 10000 cm² = 1 m²$/.test(s) ? { ask: `① 1 m² = 100 cm × 100 cm = ${BLANK} cm²`, ans: '10000' } : lastPlain(s)),
  'are.rhom': (s, i) => (i === 0 ? lastNum(s) : null),
  'are.perimeter': (s, i) => (i === 0 && /변이 \d+개/.test(s) ? { ask: s.replace(/변이 (\d+)개/, `변이 ${BLANK}개`), ans: /변이 (\d+)개/.exec(s)[1] } : null),
};
/** 단위의 ²·³를 수로 보지 않게 — 마지막 「= 수」의 수 */
function lastPlain(s) {
  const m = /^(.*= )(\d+)([^\d=]*)$/.exec(s);
  return m ? { ask: `${m[1]}${BLANK}${m[3]}`, ans: m[2] } : null;
}
export const MID_IDS = Object.keys(MID);

/**
 * 풀이 줄 → 같이 풀기 줄 (순수) → [{ full, ask?, ans?, final? }] | null(풀이가 없음)
 *   full = 채운 뒤 보이는 원래 줄 · ask = 빈칸 든 글 · ans = 그 칸의 수(final이면 없음 — 정답은 문제의 보기로 채점) · 빈칸 없는 줄은 ask 없이 ·
 *   마지막 줄이 정답 빈칸 · 앞줄에 정답이 미리 보이면(문제 글에 없는 수일 때) 그 자리를 가린 글(cover)을 보이고 다 푼 뒤 원래 줄로
 */
export function coachSteps(id, steps, answer, qText = '') {
  const src = (Array.isArray(steps) ? steps : []).map((s) => String(s || '').trim()).filter(Boolean);
  const ans = String(answer == null ? '' : answer).trim();
  if (!src.length || !ans) return null;
  const inQ = new Set(numText(qText));
  if (has(String(qText), ans)) inQ.add(ans);
  const out = src.map((full, i) => {
    if (i === src.length - 1) return { full, final: true, ask: finalAsk(full, ans) };
    const mid = hasOwn(MID, id) ? MID[id](full, i, ans) : null;
    if (mid && textVal(mid.ans)) return { full, ask: mid.ask, ans: mid.ans };
    const cover = maskValue(full, ans, inQ);
    return cover !== full ? { full, cover } : { full };
  });
  return out;
}
/** 마지막 줄 — 정답 글 자리마다 빈칸 · 못 찾거나(꼴이 다름) 가려도 정답 값이 남으면 「답은 □」 */
function finalAsk(full, ans) {
  const head = NUM.includes(full[0]) ? `${full[0]} ` : '';
  const plain = `${head}답은 ${BLANK}`;
  if (!has(full, ans)) return plain;
  // 정답이 등호 뒤에 있는 줄만 — 「8 × 1000000 = 8000000」의 정답 8처럼 식 앞쪽 수까지 가리면 읽을 수 없다
  const i = full.lastIndexOf('=');
  const all = i >= 0 && has(full.slice(i), ans) ? full.slice(0, i) + mask(full.slice(i), ans) : mask(full, ans);
  // 빈칸 뒤에 덧붙인 풀이(「□ → 1/2 = 3/6」 · 「□ — 21봉지, 11개 남아요」)에 수가 있으면 답이 비치니 거기서 자른다 (다 채우면 원래 줄이 보인다)
  const text = all.replace(new RegExp(`(${BLANK}[^ ]*) (?:→|—|\\().*\\d.*$`), '$1');
  const v = textVal(ans);
  // 약분 전 분수(「42/8 = □」)는 남겨도 된다 — 약분은 스스로 할 일 · 「3.60 = □」처럼 값이 다 보이는 수만 가린다
  return [...text.matchAll(/\d+(?:\.\d+)?(?:\/\d+)?/g)].some((m) => { const x = textVal(m[0]); return same(x, v) && !(x.form === 'frac' && !x.reduced); }) ? plain : text;
}
/** 💡 푸는 법 보기에 보일 첫 줄 — 답·중간 셈은 빈칸 그대로 */
export function firstTip(steps) {
  const s = Array.isArray(steps) ? steps[0] : null;
  return s ? s.ask || s.cover || s.full : '';
}
/** 중간 빈칸 숫자판 — 자연수·소수 하나 */
export const MID_SPEC = { modes: ['num'], start: 'num', unit: '', signed: false, need: null, reduce: false };
/** 중간 빈칸 채점 — 값이 같으면 맞음 */
export function midOk(step, typed) {
  const a = textVal(step && step.ans);
  const b = typed && typed.val;
  return !!(a && b && a.form === 'num' && b.form === 'num' && a.v.n === b.v.n && a.v.d === b.v.d);
}

// ───────────── 📤 기록 ─────────────

/** 그날 한 토막 — 🤝 같이 풀기 수(처음 막힌 줄) · 바로 혼자 · 사흘 뒤 확인 · 💡 푸는 법을 보고 푼 문제 ('' = 없음) */
export function helpDayText(d) {
  const rows = helpRows(d && d.fishHelpKeys);
  const n = (k) => rows.filter((r) => r.kind === k);
  const c = n('c');
  const rate = (k, ko) => { const x = n(k); return x.length ? `${ko} ${x.filter((r) => r.ok).length}/${x.length}(${x.map((r) => `${r.id} ${r.ok ? 'O' : 'X'}`).join(' · ')})` : ''; };
  const tipQ = Math.max(0, Math.floor(Number(d && d.fishTipQ) || 0));
  return [
    c.length ? `🤝 같이 풀기 ${c.length}(${c.map((r) => `${r.id} ${r.line ? `${r.line}째 줄에서 막힘` : '다 채움'}`).join(' · ')})` : '',
    rate('s', '💪 바로 혼자'), rate('k', '🔁 사흘 뒤 확인'),
    tipQ ? `💡 푸는 법 보고 ${Math.max(0, Math.floor(Number(d.fishTipOk) || 0))}/${tipQ}` : '',
  ].filter(Boolean).join(' · ');
}
/** 📤 지금 자리 한 줄 — 같이 풀 칸 · 확인 기다리는 칸 · 쉬는 칸(막힌 줄까지 — 아버님께 알려 드릴 것) · 없으면 '' */
export function helpNowLine(days, today) {
  const map = helpState(helpEvents(days, today), today);
  const of = (...st) => [...map.entries()].filter(([, x]) => st.includes(x.st));
  const need = of('need', 'solo');
  const wait = of('wait');
  const rest = of('rest');
  const parts = [
    need.length ? `같이 풀 칸 ${need.map(([id]) => id).join(' · ')}` : '',
    wait.length ? `확인 기다리는 칸 ${wait.map(([id]) => id).join(' · ')}` : '',
    rest.length ? `⚠️ ${HELP_ROUNDS}번 같이 풀고도 틀려 ${HELP_REST}일 쉬는 칸 ${rest.map(([id, x]) => `${id}(막힌 줄 ${x.lines.map((l) => l || '없음').join(' → ')})`).join(' · ')}` : '',
  ].filter(Boolean);
  return parts.length ? `🤝 낚시터 같이 풀기 지금 — ${parts.join(' · ')}` : '';
}
