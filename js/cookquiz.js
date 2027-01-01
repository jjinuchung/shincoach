// 📝 요리 중 학습 문제 — 📋 주문서 카드 (v469 · 규칙은 cookq.js · 부르는 곳은 cookview.cook)
// 🍳 도구를 누르면 cookQuizTurn이 그날 기록으로 차례를 보고(그날 첫 요리 · 두 판에 한 번 · 하루 10문제) 무대에 주문서 한 문제를 낸다.
// 문제는 낚시터·섬 수수께끼와 같은 원천(journeyview.loadSources · lakeview.asker · 덜 한 과목이 더 자주 — sharesOf) ·
// 틀린 배운 수학 칸은 다음 수학 차례에 숫자만 바꿔 한 번 더(lakeview.againMake — 주방을 닫으면 잊음)
// 원천은 주방을 열 때 뒤에서 불러 둔다(cookQuizOpen) — 차례가 와도 아직 못 불렀으면 잠깐만 기다리고, 그래도 없으면 이번엔 문제 없이 요리(막다른 길 없게)
import { applyDailyDelta, listDaily, getDaily, claimDailyCount, releaseDailyCount } from './db.js';
import { clockDay } from './timelimit.js';
import { nonsulDoneDayMap } from './xp.js';
import { SUBJECTS, pickSubject, askOrder } from './fishing.js';
import { asker, sharesOf, canListen, againMake } from './lakeview.js';
import { lvFor } from './lakelevel.js';
import { sfx } from './sfx.js';
import { COOK_Q_DAY, COOK_Q_MAX, COOK_AT, cookTurnDue, cookAnswerDelta } from './cookq.js';
import { voiceSoon } from './voicehold.js'; // 🔊 낱말을 읽기 전에 음악이 먼저 빠지게 (v491)

/** 원천을 기다리는 시간(ms) — 넘으면 이번 판은 문제 없이 */
export const SRC_WAIT_MS = 2500;

let me = null; // 주방이 열린 동안 { gen, day, src, ask, days, shares, recent, again, loading, pending }
let gen = 0;
let srcFn = null; // 시험이 넣은 원천 (자정을 넘겨 다시 열 때도 같은 것)
let active = null; // 떠 있는 주문서 { cancel } — 닫을 때 답 없이 끝내고 잡은 자리를 돌려준다 (Codex 319 P2)
/** 못 낸 문제가 남은 날 — 주방을 닫았다 열거나 다시 켜도 그날은 다음 판에 낸다 (Codex 319 P2 · 이 기기에 기억 · 판마다 다시 읽는다) */
const PENDING_KEY = 'shincoach.cookQPending';
/** 기억을 읽을 수 있으면 그 값(참·거짓) · 못 읽으면 null(이 창이 들고 있는 값을 쓴다 — Codex 321 P3) */
function pendingStored(day) {
  try { return localStorage.getItem(PENDING_KEY) === day; } catch { return null; }
}
function setPending(m, on) {
  m.pending = !!on;
  try { if (on) localStorage.setItem(PENDING_KEY, m.day); else if (localStorage.getItem(PENDING_KEY) === m.day) localStorage.removeItem(PENDING_KEY); } catch { /* 이번 주방 동안만 */ }
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; };
const nz = (v) => Math.max(0, Math.floor(Number(v) || 0));
const note = (day, delta) => applyDailyDelta(day, delta).catch(() => {});

/** 문제 원천·그날 차례 줄 — 주방을 열 때 한 번(뒤에서) */
async function load(m, sources) {
  let src = null;
  try { src = sources ? await sources() : await (await import('./journeyview.js')).loadSources(); } catch { src = null; }
  let days = [];
  try { days = await listDaily(); } catch { days = []; }
  if (me !== m) return;
  m.src = src || {};
  m.days = days;
  const d = days.find((x) => x && x.date === m.day) || null;
  const start = Object.fromEntries(SUBJECTS.map((s) => [s, nz(d && d[COOK_AT[s]])]));
  m.ask = asker(m.src, m.day, start, 'cook', (s, step) => note(m.day, { [COOK_AT[s]]: step }));
}

/** 주방을 열었다 — 원천을 뒤에서 불러 둔다 · opts.sources = 원천을 돌려주는 함수 · opts.wait = 기다리는 ms (둘 다 시험용 — 없으면 journeyview.loadSources · SRC_WAIT_MS) */
export function cookQuizOpen(opts = {}) {
  gen += 1;
  const day = clockDay();
  const m = { gen, day, src: null, ask: null, days: [], shares: null, recent: [], again: null, loading: null, pending: false, wait: Number(opts.wait) > 0 ? Number(opts.wait) : SRC_WAIT_MS };
  me = m;
  m.loading = load(m, typeof opts.sources === 'function' ? opts.sources : null).catch(() => {});
  m.healing = heal(day).catch(() => {}); // 첫 판은 이것을 기다린 뒤 차례를 본다 (Codex 321 P2)
  srcFn = typeof opts.sources === 'function' ? opts.sources : null;
}
/**
 * 주방을 열 때 — 답 없이 남은 문제 자리(잡은 자리 > 답한 문제 — 카드가 떠 있을 때 새로고침·앱이 꺼짐)를 돌려주고 못 낸 문제로 남긴다 (Codex 320 P2)
 * (다른 창에 카드가 떠 있던 드문 때는 그날 한 문제쯤 더 나올 수 있다 — 자리가 영영 막히는 것보다 낫다)
 */
async function heal(day) {
  const d = await getDaily(day);
  const extra = nz(d && d[COOK_Q_DAY.slot]) - nz(d && d[COOK_Q_DAY.q]);
  if (extra <= 0) return;
  for (let k = 0; k < extra; k++) await releaseDailyCount(day, COOK_Q_DAY.slot);
  try { localStorage.setItem(PENDING_KEY, day); } catch { /* 이번만 */ }
  if (me && me.day === day) me.pending = true;
}
/** 열 때 시작한 일(원천 불러오기 · 남은 자리 되살리기)이 끝날 때 (시험용) */
export async function cookQuizIdle() {
  const m = me;
  if (!m) return;
  await Promise.all([m.loading, m.healing].map((p) => Promise.resolve(p).catch(() => {})));
}
/** 주방을 닫았다 — 몇 번 불러도 된다 · 읽어 주던 영어도 멈춘다 (Codex 318 P3) */
export function cookQuizClose() {
  me = null;
  gen += 1;
  hush();
  const a = active;
  active = null;
  if (a) a.cancel(); // 답 없이 떠 있던 주문서 — 끝내고(자리 돌려주기는 cookQuizTurn이 한 번)
}
/** 읽어 주던 소리 멈춤 */
function hush() {
  try { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); } catch { /* 소리 없이 */ }
}

/** 원천이 설 때까지 조금만 기다린다 → 섰나 */
async function ready(m) {
  if (m.ask) return true;
  let t;
  await Promise.race([m.loading, new Promise((r) => { t = setTimeout(r, m.wait); })]);
  clearTimeout(t);
  return me === m && !!m.ask;
}

/** 다음 문제 → { q, s } | null — 몫으로 고른 과목 먼저(섬 수수께끼와 같음) · 틀린 수학 칸은 숫자만 바꿔 한 번 더 */
function nextQ(m) {
  const avail = SUBJECTS.filter((s) => m.src && m.src[s]);
  if (!avail.length || !m.ask) return null;
  if (!m.shares) { try { m.shares = sharesOf(m.days || [], nonsulDoneDayMap(), m.day, avail); } catch { m.shares = Object.fromEntries(avail.map((s) => [s, 1 / avail.length])); } }
  const first = pickSubject(m.shares, m.recent);
  for (const s of askOrder(m.shares, m.recent, first)) {
    const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
    let q = null;
    if (s === 'math' && m.again && m.src.math) {
      try { q = againMake(m.src.math, m.again, seed); } catch { q = null; }
      m.again = null;
    }
    if (!q) { try { q = m.ask(s, seed, lvFor(s, 1, { listen: canListen() })); } catch { q = null; } }
    if (q) { m.recent.push(s); if (m.recent.length > 6) m.recent.shift(); return { q, s }; }
  }
  return null;
}

function speak(word) {
  try {
    if (!('speechSynthesis' in window)) return;
    voiceSoon(); // 🎵 음악이 먼저 빠지게 (v491)
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  } catch { /* 소리 없이 */ }
}
function qText(box, q) {
  const t = String(q.q || q.text || '');
  const i = q.em ? t.indexOf(q.em) : -1;
  if (i < 0) { box.appendChild(document.createTextNode(t)); return; }
  box.appendChild(document.createTextNode(t.slice(0, i)));
  box.appendChild(el('u', 'lk-em', q.em));
  box.appendChild(document.createTextNode(t.slice(i + q.em.length)));
}

/**
 * 📋 주문서 카드 — 문제 꼴은 낚시터·섬과 같다(qNode · word 🔊 · listen · q · sentence · tip · hint · reveal) → true(맞힘) | false | null(주방이 닫힘)
 * 답을 누른 때 기록(바로 닫아도 빠지지 않게) · 다음 단추 [🍳 요리 시작]
 */
function orderCard(box, q, onAnswer, alive) {
  const card = el('div', 'ck-quiz');
  card.setAttribute('role', 'group');
  card.setAttribute('aria-label', '주문서 문제');
  const top = el('div', 'lk-card-head');
  top.appendChild(el('span', 'lk-stage', '📋 주문서'));
  top.appendChild(el('span', 'lk-subj', q.label || ''));
  card.appendChild(top);
  card.appendChild(el('p', 'ck-qsay', '맞히면 ✨ 정성 가득 요리가 돼요 — 틀려도 요리는 그대로!'));
  const qBox = el('div', 'lk-q');
  const hear = (word) => { qBox.appendChild(btn('lk-hear', '🔊', () => speak(word))).setAttribute('aria-label', '다시 듣기'); speak(word); };
  if (typeof q.qNode === 'function') qBox.appendChild(q.qNode());
  else if (q.listen) { qText(qBox, q); hear(q.listen); } else if (q.word) { qBox.appendChild(el('span', 'lk-word', q.word)); qBox.appendChild(document.createTextNode(' 의 뜻은?')); hear(q.word); } else qText(qBox, q);
  if (q.sentence) qBox.appendChild(el('div', 'lk-sent', q.sentence));
  card.appendChild(qBox);
  if (q.tip) card.appendChild(el('p', 'lk-tip', q.tip));
  const choices = el('div', 'lk-choices');
  card.appendChild(choices);
  box.replaceChildren(card);
  try { if (/[?&]nosw=1/.test(location.search)) window.__cookQ = q; } catch { /* 무시 */ } // 걷기용 (섬 __isleQ와 같은 꼴)
  return new Promise((resolve) => {
    let picked = false;
    const done = (v) => { if (active && active.resolve === resolve) active = null; resolve(v); };
    active = { resolve, cancel: () => { picked = true; resolve(null); } }; // 답을 눌렀든 아니든 기다림을 끝낸다(답은 이미 적혔다)
    q.choices.forEach((c, i) => {
      const b = el('button', 'lk-choice');
      b.type = 'button';
      if (typeof c.node === 'function') b.appendChild(c.node()); else b.textContent = c.text;
      b.setAttribute('aria-label', `${i + 1}번 ${c.text}`);
      b.addEventListener('click', () => {
        if (picked) return;
        if (!alive()) { done(null); return; }
        picked = true;
        choices.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        const ok = !!c.ok;
        try { onAnswer(ok); } catch { /* 무시 */ }
        b.classList.add(ok ? 'is-ok' : 'is-no');
        if (!ok) choices.querySelectorAll('button')[q.choices.findIndex((x) => x.ok)].classList.add('is-ans');
        try { (ok ? sfx.ding : sfx.wrong)(); } catch { /* 무시 */ }
        if (q.reveal) qBox.appendChild(el('div', 'lk-reveal', q.reveal));
        if (q.sayAfter) speak(q.sayAfter);
        if (ok) card.appendChild(el('p', 'aq-card-ok', '딩동! ✨ 정성 가득 요리가 될 거예요'));
        else { const right = q.choices.find((x) => x.ok); card.appendChild(el('p', 'lk-hint', c.hint || (q.solve ? `정답은 ${right ? right.text : ''}. ${q.solve}` : `정답은 ${right ? right.text : ''}`))); }
        const go = btn('lk-go ck-qgo', '🍳 요리 시작', () => { go.disabled = true; hush(); done(alive() ? ok : null); });
        card.appendChild(go);
        try { go.focus({ preventScroll: true }); } catch { /* 무시 */ }
      });
      choices.appendChild(b);
    });
    try { choices.querySelector('button').focus({ preventScroll: true }); } catch { /* 무시 */ }
  });
}

/**
 * 🍳 한 판 — 도구를 누를 때 cookview가 부른다 → { asked, ok }
 * 이번 판을 세면서(선점 — 창 둘이어도 판 번호가 겹치지 않게) 차례를 본다 · 차례면 문제 자리를 잡고(하루 10자리) box에 주문서 ·
 * 원천이 늦거나 낼 문제가 없으면 문제 없이 요리하고, 못 낸 문제는 다음 판에(pending — 그날 첫 요리 문제를 잃지 않게 · Codex 318 P2)
 * alive() — 주방이 닫히거나 판이 바뀌었으면 거짓(카드는 그대로 버린다 · 이미 누른 답은 적힌다 · 답하기 전에 닫히면 자리를 돌려준다)
 */
export async function cookQuizTurn(box, alive = () => true) {
  const m = me;
  if (!m) return { asked: false, ok: false };
  const day = clockDay();
  if (day !== m.day) { cookQuizOpen(srcFn ? { sources: srcFn } : {}); return cookQuizTurn(box, alive); } // 주방을 연 채 자정을 넘김 — 새 날 차례 줄로
  let turn = null;
  try { turn = await claimDailyCount(day, COOK_Q_DAY.n); } catch { turn = null; }
  if (m.healing) { try { await m.healing; } catch { /* 그대로 */ } } // 새로고침으로 남은 자리를 먼저 돌려받는다 (Codex 321 P2)
  if (me !== m || !alive()) return { asked: false, ok: false };
  { const st = pendingStored(day); if (st !== null) m.pending = st; } // 못 낸 문제 — 다른 창이 남기거나 이미 낸 것도 (Codex 320 P2 · 321 P3 — 이 기기 기억은 창끼리 같이 본다)
  if (!turn || !cookTurnDue(turn.count, m.pending) || !alive() || me !== m) return { asked: false, ok: false };
  setPending(m, true); // 낼 때까지 남는다(닫았다 열어도 그날은)
  if (!(await ready(m)) || !alive() || me !== m) return { asked: false, ok: false };
  const found = nextQ(m);
  if (!found) return { asked: false, ok: false };
  let slot = null;
  try { slot = await claimDailyCount(day, COOK_Q_DAY.slot, COOK_Q_MAX); } catch { slot = null; }
  if (!slot || !slot.won) { setPending(m, false); return { asked: false, ok: false }; } // 하루 10문제가 찼다 — 요리만
  if (!alive() || me !== m) { releaseDailyCount(day, COOK_Q_DAY.slot).catch(() => {}); return { asked: false, ok: false }; }
  setPending(m, false);
  let answered = false;
  const ok = await orderCard(box, found.q, (good) => {
    answered = true;
    note(day, cookAnswerDelta(found.s, good));
    // 틀린 배운 수학 칸 — 다음 수학 차례에 숫자만 바꿔 한 번 더 (낚시터 뜰채 🥅와 같은 길 · 「한 번 더」로 낸 문제는 다시 넣지 않는다 — Codex 318 P2)
    if (!good && found.s === 'math' && !found.q.fm && !found.q.again && /^m:/.test(String(found.q.id || ''))) m.again = { id: found.q.id, lv: 1, qk: found.q.qk };
  }, () => alive() && me === m);
  if (ok === null) {
    if (!answered) { // 답하기 전에 닫힘 — 자리를 돌려주고, 못 낸 문제로 남긴다(다음 판에)
      releaseDailyCount(day, COOK_Q_DAY.slot).catch(() => {});
      setPending(m, true);
    }
    return { asked: true, ok: false, closed: true };
  }
  return { asked: true, ok };
}
