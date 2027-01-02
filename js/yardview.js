// 🚢 조선소 화면 (v498) — 규칙은 fishing.js(배 단계·workRule)·shipyard.js(과목 차례·기록) · 그림은 shipart.js · 문제 원천은 낚시터와 같다
// 홈 띠 옆 🚢 단추 · 낚시터 🗺️ 물가 창 · 낚시 끝 화면에서 연다 — 창 id는 yd-yard · 낚시터 위에 떠도 낚시 시간은 안 간다(fishview.lakeYard가 멈춤)
// 문제 하나를 넘길 때마다 저장(xp.lakeWork) — 도중에 나가면 푼 데까지 남는다 · 낚시 시간도 💰도 안 든다
// 아이 화면에 남은 문제 수·맞힌 수를 쓰지 않는다 — 크레인에 매달린 부품이 조금씩 내려온다
import { YARD_W, YARD_H, paintYard, drawYard, partName } from './shipart.js';
import { SHIPS, WORK_Q, shipOf, shipAt, workState, SUBJECTS, fishMathKey, qFingerprint, subjectSteps, stepLevel, lvTop } from './fishing.js';
import { slotOf, sameQ, yardMathOrder, yardDelta, YARD_AT, YARD_AGAIN_Q, YARD_COACH, YARD_WORKS, YARD_SAY, LAUNCH_SAY, LAUNCH_GO, YARD_REST_SAY, YARD_TOP_SAY } from './shipyard.js';
import { shipStoryFor } from './shipmath.js';
import { lvFor } from './lakelevel.js';
import { orderOf } from './journey.js';
import { isDue } from './review.js';
import { helpState, helpEvents, helpKey, firstTip } from './lakehelp.js';
import { lakeTyped, shownTyped } from './lakepad.js';
import { padBox, padAnswered } from './padview.js';
import { coach, tipBox, qText } from './fishview.js';
import { asker, dailyQueue, canListen, mathPadOn, typedSrcs } from './lakeview.js';
import { lakeRaw, lakeWork, profileReady } from './xp.js';
import { listDaily, applyDailyDelta, getMath } from './db.js';
import { clockDay } from './timelimit.js';
import { holdHome } from './homefree.js';
import { sfx, unlock } from './sfx.js';

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const nz = (v) => Math.max(0, Math.floor(Number(v) || 0));
const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const FPS_MS = 50;
const LAUNCH_MS = 5200;

let root = null;
let y = null; // 열려 있는 조선소 하나
let opening = false;

export function isYardOpen() {
  return !!root && !root.hidden;
}
const q$ = (s) => root.querySelector(s);

function build() {
  root = el('div', 'yd');
  root.id = 'yd-yard';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', '조선소');
  root.innerHTML = `
    <div class="yd-top"><h2 class="yd-title">🚢 조선소</h2><button type="button" class="yd-x" aria-label="조선소 닫기">✕</button></div>
    <div class="yd-main">
      <div class="yd-stage"><canvas class="yd-cv" role="img" aria-label="크레인으로 배를 만드는 조선소"></canvas><p class="yd-sign"></p></div>
      <div class="yd-side" aria-live="polite"></div>
    </div>`;
  document.body.appendChild(root);
  q$('.yd-x').addEventListener('click', () => closeYard());
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isYardOpen()) closeYard(); });
  window.addEventListener('resize', () => { if (isYardOpen()) fit(); });
  document.addEventListener('visibilitychange', () => { if (isYardOpen() && !document.hidden) kick(); });
}

// ───────────── 그림 ─────────────
function fit() {
  const cv = q$('.yd-cv');
  const w = Math.max(280, Math.min(1000, cv.clientWidth || 640));
  const k = Math.min(2, window.devicePixelRatio || 1);
  const pw = Math.round(w * k);
  const ph = Math.round((pw * YARD_H) / YARD_W);
  if (cv.width === pw && cv.height === ph && y.bg) return;
  cv.width = pw;
  cv.height = ph;
  y.scale = pw / YARD_W;
  y.bg = document.createElement('canvas');
  y.bg.width = pw;
  y.bg.height = ph;
  const g = y.bg.getContext('2d');
  g.setTransform(y.scale, 0, 0, y.scale, 0, 0);
  paintYard(g);
  draw(performance.now());
}
/** 지금 장면 — 문제 하나마다 부품이 조금 내려온다(y.k가 목표 y.goal로 부드럽게) */
function draw(now) {
  if (!y || !y.bg || !y.show) return; // 여는 중 — 배경은 fit()이 만든 뒤 한 번 그린다 (움직임 줄이기 · Codex 394차)
  const ctx = q$('.yd-cv').getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(y.bg, 0, 0);
  ctx.setTransform(y.scale, 0, 0, y.scale, 0, 0);
  const calm = reduce();
  const s = y.show;
  drawYard(ctx, now / 1000, { key: s.key, part: s.part, k: y.k, now: s.now, calm, spark: now - y.sparkAt, ...(y.launchAt ? { launch: calm ? 1 : Math.min(1, (now - y.launchAt) / LAUNCH_MS) } : {}) });
}
function loop(now) {
  if (!y) return;
  y.raf = 0;
  if (!isYardOpen() || document.hidden) return;
  if (now - y.last >= FPS_MS) {
    y.last = now;
    if (Math.abs(y.goal - y.k) > 0.002) y.k += (y.goal - y.k) * 0.16; else y.k = y.goal;
    draw(now);
  }
  kick();
}
function kick() {
  if (y && !y.raf && !reduce()) y.raf = requestAnimationFrame(loop);
}
/** 저장된 문제 수 → 보여 줄 배·부품·내려온 만큼 · 바로(jump)면 움직임 없이 */
function showAt(q, jump) {
  const s = shipAt(q);
  const key = s.next < 0 ? '' : SHIPS[s.next].key;
  const was = y.show;
  y.show = { key, part: s.part, now: SHIPS[s.level].key };
  y.goal = s.at / WORK_Q;
  if (jump || !was || was.key !== key || was.part !== s.part) y.k = y.goal;
  q$('.yd-sign').textContent = key ? `${SHIPS[s.next].emoji} ${SHIPS[s.next].ko} · ${partName(key, s.part)} 만드는 중` : `${SHIPS[s.level].emoji} ${SHIPS[s.level].ko}`;
  if (reduce()) { y.k = y.goal; draw(performance.now()); }
}

// ───────────── 문제 만들기 ─────────────
function nextSeed() {
  y.seed = (Math.imul(y.seed ^ (y.seed >>> 13), 0x5bd1e995) + 0x9e3779b9) >>> 0;
  return y.seed;
}
const okQ = (q) => !!(q && Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.filter((c) => c.ok).length === 1);
/** 지금 공사의 배 이야기 (부품에 맞게) — 숫자판을 껐으면 보기로 고른다 */
function story(opt = {}) {
  const q = shipStoryFor(`${y.show.key}:${y.show.part}`, nextSeed(), opt);
  if (q && !y.typed) { const { pad, ...rest } = q; return rest; }
  return q;
}
/** 배운 수학 — 복습할 때가 지난 칸부터 · 못 만드는 칸은 다음 칸 (숫자판이면 숫자로 받을 수 있는 문제만) */
function learned() {
  const src = y.srcs && y.srcs.math;
  if (!src) return null;
  const list = yardMathOrder(y.keys, y.due, y.days, y.day, (id) => y.help.has(id));
  for (const s of y.typed ? [src, y.plain] : [src]) for (const id of s ? list : []) {
    let q = null;
    try { q = s.make(id, nextSeed(), 1); } catch { q = null; }
    if (okQ(q)) return q;
  }
  return null;
}
/** 이 차례의 문제 — 그 과목을 못 내면 수학으로 · 배운 수학이 없으면 배 이야기 (그래서 언제나 하나는 나온다) → { subj, q } */
function makeQ(slot) {
  if (slot.subj !== 'math') {
    let q = null;
    try { q = y.ask(slot.subj, nextSeed(), lvFor(slot.subj, stepLevel(1, y.steps[slot.subj], lvTop(slot.subj)), { listen: canListen() })); } catch { q = null; }
    if (okQ(q)) return { subj: slot.subj, q };
  }
  const q = (slot.story ? story() : learned()) || story();
  return { subj: 'math', q };
}
/** 틀린 뒤 한 번 더 — 수학은 같은 칸을 숫자만 바꿔 · 다른 과목은 같은 과목 다음 문제 → 문제 | null */
function sameAgain(subj, q) {
  if (subj !== 'math') {
    for (let t = 0; t < 3; t++) { const r = makeQ({ subj, story: false }); if (r.subj !== subj) return null; if (!sameQ(r.q, q)) return r.q; }
    return null; // 낼 것이 방금 그 문제뿐이면 풀이를 읽은 것으로 넘어간다 (Codex 394차)
  }
  const st = /^s:([a-z]+)$/.exec(String(q.id || ''));
  if (st) return story({ avoid: q.qk, only: st[1] });
  const m = /^m:([A-Za-z0-9_.-]{1,40})$/.exec(String(q.id || ''));
  const src = y.srcs && y.srcs.math;
  if (!m || !src) return null;
  let other = null;
  for (let t = 0; t < 40; t++) { // 같은 꼴(tk)을 먼저 — 「숫자만 바꿔」가 되게
    let n = null;
    try { n = (q.pad || !y.typed ? src : y.plain || src).make(m[1], nextSeed(), 1); } catch { n = null; }
    if (!okQ(n)) { if (t > 6 && !other) return null; continue; }
    if (n.qk === q.qk) continue;
    if (!q.tk || n.tk === q.tk) return n;
    other = other || n;
  }
  return other;
}

// ───────────── 문제 카드 ─────────────
function side(node) {
  const s = q$('.yd-side');
  s.innerHTML = '';
  s.appendChild(node);
  s.scrollTop = 0;
}
/**
 * 문제 하나를 내고 기다린다 → { ok, how } — head = 카드 머리 · mode 'first'(첫 답) · 'again'(한 번 더) · 'coach'(같이 풀기)
 * 틀리면 정답과 풀이를 읽고 단추를 누를 때까지 · next = 틀렸을 때 단추 글
 */
function askCard(subj, q, { head, mode, next }) {
  const me = y;
  const say = (word) => { try { if (!('speechSynthesis' in window)) return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(word); u.lang = 'en-US'; u.rate = 0.85; window.speechSynthesis.speak(u); } catch { /* 소리 없이 */ } };
  const card = el('div', 'lk-card yd-card');
  const top = el('div', 'lk-card-head');
  top.appendChild(el('span', 'lk-stage', head));
  top.appendChild(el('span', 'lk-subj', q.label || ''));
  card.appendChild(top);
  const qBox = el('div', 'lk-q');
  const hear = (word) => { const b = el('button', 'lk-hear', '🔊'); b.type = 'button'; b.setAttribute('aria-label', '다시 듣기'); b.addEventListener('click', () => say(word)); qBox.appendChild(b); say(word); };
  if (typeof q.qNode === 'function') qBox.appendChild(q.qNode());
  else if (q.listen) { qText(qBox, q); hear(q.listen); } else if (q.word) { qBox.appendChild(el('span', 'lk-word', q.word)); qBox.appendChild(document.createTextNode(' 의 뜻은?')); hear(q.word); } else qText(qBox, q);
  if (q.sentence) { const s = el('div', 'lk-sent', q.sentence); if (subj === 'english') s.lang = 'en'; qBox.appendChild(s); }
  card.appendChild(qBox);
  if (q.tip) card.appendChild(el('p', 'lk-tip', q.tip));
  const box = el('div', 'lk-choices');
  const hint = el('div', 'lk-hint');
  const go = el('button', 'lk-go', next || '알겠어요');
  go.type = 'button';
  hint.hidden = true;
  go.hidden = true;
  card.append(box, hint, go);
  const pad = !!(q.pad && q.pad.spec);
  box.classList.toggle('is-pad', pad);
  side(card);
  try { if (/[?&]nosw=1/.test(location.search)) window.__yardQ = { ...q, subj, mode }; } catch { /* 걷기용 */ }
  const okC = q.choices.find((c) => c.ok) || {};
  const right = () => { const b = el('b', 'lk-hint-ans', '정답: '); b.appendChild(typeof okC.node === 'function' ? okC.node() : document.createTextNode(String(okC.text || ''))); return b; };
  return new Promise((resolve) => {
    let picked = false;
    let tip = false;
    const live = () => y === me && isYardOpen();
    const finish = (r) => { if (live()) resolve(r); };
    const waitRead = (fill, r, label) => {
      hint.textContent = '';
      fill(hint);
      hint.hidden = false;
      go.textContent = label || next || '알겠어요';
      go.hidden = false;
      go.onclick = () => { go.onclick = null; go.disabled = true; finish(r); };
      try { go.scrollIntoView({ block: 'nearest' }); go.focus({ preventScroll: true }); } catch { /* 무시 */ }
    };
    const answered = (ok) => {
      try { (ok ? sfx.ding : sfx.wrong)(); } catch { /* 무시 */ }
      if (q.reveal) qBox.appendChild(el('div', 'lk-reveal', q.reveal));
      if (q.sayAfter) say(q.sayAfter);
    };
    if (mode === 'coach') {
      let stuck = 0;
      coach(box, q, {
        live,
        end: (n) => { stuck = n; },
        wait: (fill) => { setTimeout(() => waitRead(fill, { ok: !stuck, how: 'coach', stuck }, '알겠어요!'), 0); },
      });
      return;
    }
    if (pad) {
      if (mode === 'first' && q.steps && firstTip(q.steps)) box.appendChild(tipBox(q, () => { tip = true; }));
      const settle = (ok, mine, r) => {
        if (picked || !live()) return;
        picked = true;
        box.innerHTML = '';
        box.appendChild(padAnswered(mine, ok));
        answered(ok);
        const res = { ok, how: r ? 'typed' : 'idk', tip };
        if (ok) {
          if (r && r.note) { hint.textContent = r.note; hint.hidden = false; }
          setTimeout(() => finish(res), r && r.note ? 2000 : 800);
          return;
        }
        waitRead((hb) => { hb.appendChild(right()); const why = r ? r.hint : q.pad.why || ''; if (why) hb.appendChild(el('span', 'lk-hint-why', why)); }, res);
      };
      box.appendChild(padBox(q.pad.spec, {
        onSubmit: (typed) => { const r = lakeTyped(q, typed); settle(r.ok, shownTyped(typed.text, q.pad.spec.unit || ''), r); },
        onIdk: () => settle(false, '🤷 모르겠어요', null),
      }));
      return;
    }
    q.choices.forEach((c, i) => {
      const b = el('button', 'lk-choice');
      b.type = 'button';
      if (typeof c.node === 'function') b.appendChild(c.node()); else b.textContent = c.text;
      b.setAttribute('aria-label', `${i + 1}번 ${c.text}`);
      b.addEventListener('click', () => {
        if (picked || !live()) return;
        picked = true;
        const all = [...box.querySelectorAll('button')];
        for (const x of all) x.disabled = true;
        const ok = !!c.ok;
        b.classList.add(ok ? 'is-ok' : 'is-no');
        if (!ok) all[q.choices.findIndex((x) => x.ok)].classList.add('is-ans');
        answered(ok);
        if (ok) { setTimeout(() => finish({ ok, how: '', tip }), 800); return; }
        waitRead((hb) => { hb.appendChild(right()); if (c.hint) hb.appendChild(el('span', 'lk-hint-why', c.hint)); }, { ok, how: '', tip });
      });
      box.appendChild(b);
    });
  });
}

// ───────────── 기록 ─────────────
/** 배운 칸 첫 답·한 번 더 답을 한 줄로 — 낚시터 같이 풀기(lakehelp)도 이 줄을 본다 */
function noteMath(q, ok) {
  const k = fishMathKey(q.id, ok, Date.now(), Math.random);
  if (!k) return;
  const day = clockDay();
  const rec = y.days.find((d) => d && d.date === day);
  if (rec) rec.yardMathKeys = [...(rec.yardMathKeys || []), k]; else y.days.push({ date: day, yardMathKeys: [k] });
  applyDailyDelta(day, { yardMathKeys: [k] }).catch(() => {});
}
/** 🤝 같이 풀었다 — 낚시터가 「바로 혼자 → 사흘 뒤 확인」으로 이어 간다 */
function noteCoach(q, stuck) {
  y.log.put({ [YARD_COACH]: 1 });
  const m = /^m:([A-Za-z0-9_.-]{1,40})$/.exec(String(q.id || ''));
  if (!m || y.help.has(m[1])) return; // 벌써 그 길에 있는 칸(다른 칸이 없어 다시 낸 것)은 낚시터의 「사흘 뒤 확인」 차례를 그대로 둔다 (Codex 393차)
  const key = helpKey(m[1], 'c', !stuck, stuck, qFingerprint(q.qk), Date.now(), Math.random, qFingerprint(q.tk));
  if (key) applyDailyDelta(clockDay(), { fishHelpKeys: [key] }).catch(() => {});
  y.help.set(m[1], { st: 'solo' }); // 이 창에서는 그 칸을 또 내지 않는다
}

// ───────────── 공사 ─────────────
/** 문제 하나를 끝까지 — 맞히거나, 한 번 더, 같이 풀기까지 마치면 돌아온다 */
async function oneSlot(slot) {
  const me = y;
  const { subj, q } = makeQ(slot);
  if (!q) return false;
  const math = subj === 'math';
  const isStory = /^s:/.test(String(q.id || ''));
  const r = await askCard(subj, q, { head: isStory ? '🔨 공사에 쓸 셈이에요' : '🔨 부품을 내려요', mode: 'first', next: math ? '🔁 숫자만 바꿔 한 번 더' : '🔁 한 문제 더' });
  if (y !== me) return false;
  y.log.put(yardDelta(subj, r.ok, { how: r.how, tip: r.tip, story: isStory }));
  if (math) noteMath(q, r.ok);
  if (r.ok) return true;
  const q2 = sameAgain(subj, q);
  if (!q2) return true; // 더 낼 것이 없으면 풀이를 읽은 것으로 넘어간다
  const coachable = math && !!(q2.pad && q2.pad.spec && Array.isArray(q2.steps) && q2.steps.length);
  const r2 = await askCard(subj, q2, { head: math ? '🔁 숫자만 바꿔 한 번 더' : '🔁 한 문제 더', mode: 'again', next: coachable ? '🤝 같이 풀어 봐요' : '알겠어요' });
  if (y !== me) return false;
  y.log.put({ [YARD_AGAIN_Q[0]]: 1, [YARD_AGAIN_Q[1]]: r2.ok ? 1 : 0 });
  if (math) noteMath(q2, r2.ok);
  if (r2.ok || !coachable) return true;
  const q3 = sameAgain(subj, q2) || q2;
  const q4 = q3.pad && Array.isArray(q3.steps) && q3.steps.length ? q3 : q2;
  const r3 = await askCard(subj, q4, { head: '🤝 같이 풀어 봐요', mode: 'coach' });
  if (y !== me) return false;
  noteCoach(q4, r3.stuck || 0);
  return true;
}
/** 넘어간 문제 하나 저장 → 규칙 결과 · 저장이 안 되면 단추를 눌러 다시 */
async function saveOne(from) {
  for (;;) {
    const me = y;
    let r = null;
    try { r = await lakeWork(from); } catch { r = null; }
    if (y !== me) return null;
    if (r && (r.ok || r.why !== 'save')) return r;
    await new Promise((res) => {
      const c = el('div', 'yd-note');
      c.appendChild(el('p', 'yd-say', '아직 적지 못했어요. 한 번 더 눌러 주세요.'));
      const b = el('button', 'lk-res-btn', '🔁 다시 적기');
      b.type = 'button';
      b.addEventListener('click', () => { b.disabled = true; res(); });
      c.appendChild(b);
      side(c);
    });
    if (y !== me) return null;
  }
}
/** 공사 하나 — 부품이 붙을 때까지 (도중에 닫으면 그대로 멈춤) */
async function work() {
  const me = y;
  if (y.working) return;
  y.working = true;
  try {
    for (;;) {
      const from = shipOf(lakeRaw()).q;
      const went = await oneSlot(slotOf(from));
      if (y !== me) return;
      if (!went) { lobby('지금은 낼 문제가 없어요 — 조금 뒤에 다시 와요.'); return; }
      const r = await saveOne(from);
      if (!r || y !== me) return;
      if (!r.ok) { showAt(shipOf(lakeRaw()).q, true); lobby(''); return; } // 다른 창이 먼저 넘겼거나 오늘 몫을 마침
      y.sparkAt = performance.now();
      if (!r.done) { showAt(r.q, false); continue; }
      // 부품 하나가 다 붙었다
      y.log.put({ [YARD_WORKS]: 1 });
      y.goal = 1;
      if (reduce()) { y.k = 1; draw(performance.now()); }
      try { (r.launched ? sfx.levelUp : sfx.success)(); } catch { /* 무시 */ }
      if (r.launched) { launch(r.launched); return; }
      const name = partName(y.show.key, y.show.part);
      fixed(name, r.q);
      return;
    }
  } finally { me.working = false; }
}
const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
/** 부품이 붙은 화면 */
function fixed(name, q) {
  const c = el('div', 'yd-note');
  c.appendChild(el('b', 'yd-big', `🔧 ${name}, 다 붙였어요!`));
  c.appendChild(btn('lk-res-btn', '좋아요!', () => { showAt(q, true); lobby(''); }));
  side(c);
}
/** 🎉 진수식 — 새 배를 물에 띄운다 */
function launch(level) {
  const s = SHIPS[level];
  y.launchAt = performance.now();
  q$('.yd-sign').textContent = `🎉 ${s.ko} 진수식`;
  if (reduce()) draw(performance.now());
  const me = y;
  setTimeout(() => {
    if (y !== me) return;
    const c = el('div', 'yd-note');
    c.appendChild(el('b', 'yd-big', `🎉 ${s.ko} 진수식`));
    c.appendChild(el('p', 'yd-say', LAUNCH_SAY));
    c.appendChild(el('p', 'yd-go', LAUNCH_GO[s.key] || ''));
    if (y.opt.canSail) c.appendChild(btn('lk-res-btn', `${s.emoji} 타고 나가기`, () => closeYard(s.place)));
    c.appendChild(btn('lk-res-sub', '조선소에 더 있기', () => { y.launchAt = 0; showAt(shipOf(lakeRaw()).q, true); lobby(''); }));
    side(c);
  }, reduce() ? 0 : 1400);
}
/** 공사를 시작하기 전 화면 — msg = 먼저 보일 한 줄 */
function lobby(msg) {
  const raw = lakeRaw();
  const s = shipAt(shipOf(raw).q);
  const st = workState(raw, clockDay());
  const c = el('div', 'yd-note');
  if (msg) c.appendChild(el('p', 'yd-say', msg));
  if (st === 'top') {
    c.appendChild(el('b', 'yd-big', YARD_TOP_SAY));
    c.appendChild(el('p', 'yd-say', LAUNCH_GO[SHIPS[s.level].key] || ''));
  } else if (st === 'locked') c.appendChild(el('p', 'yd-say', '🔒 배 낚시가 열리면 배를 만들 수 있어요.'));
  else {
    const next = SHIPS[s.next];
    c.appendChild(el('b', 'yd-big', `${next.emoji} ${next.ko}${/[가-힣]/.test(next.ko) && (next.ko.charCodeAt(next.ko.length - 1) - 0xac00) % 28 ? '을' : '를'} 만들고 있어요`));
    c.appendChild(el('p', 'yd-part', `지금 만드는 것: ${partName(next.key, s.part)}`));
    c.appendChild(el('p', 'yd-say', YARD_SAY[`${next.key}:${s.part}`] || ''));
    if (st === 'day') c.appendChild(el('p', 'yd-go', YARD_REST_SAY));
    else {
      c.appendChild(btn('lk-res-btn', s.at ? '🔨 이어서 만들기' : '🔨 공사 시작', () => { unlock(); work().catch(() => lobby('')); }));
      c.appendChild(el('p', 'yd-small', '문제를 풀면 크레인이 부품을 조금씩 내려요. 도중에 나가도 푼 데까지 남아요.'));
    }
  }
  side(c);
}

// ───────────── 여닫기 ─────────────
/**
 * 조선소 열기 — opt.onClose(go) = 닫힐 때(go = 새 배를 「타고 나가기」로 갈 물가 · 없으면 null) · opt.canSail = 오늘 낚시 시간이 남아 「타고 나가기」를 보여도 되나
 */
export async function openYard(opt = {}) {
  const back = (go) => { if (typeof opt.onClose === 'function') { try { opt.onClose(go || null); } catch { /* 무시 */ } } };
  if (opening || isYardOpen()) { back(null); return; }
  opening = true;
  const ready = holdHome();
  try {
    await profileReady();
    const { loadSources } = await import('./journeyview.js');
    const [src, days, m] = await Promise.all([loadSources().catch(() => null), listDaily().catch(() => []), getMath().catch(() => null)]);
    const day = clockDay();
    const list = (Array.isArray(days) ? days : []).map((d) => ({ ...d }));
    const d = list.find((x) => x && x.date === day) || null;
    const typed = mathPadOn();
    const keys = src && src.math ? orderOf(src.math.keys, `yard:${day}`, 'math') : [];
    const con = (m && m.concepts) || {};
    const log = dailyQueue(applyDailyDelta, clockDay);
    const start = Object.fromEntries(SUBJECTS.filter((s) => YARD_AT[s]).map((s) => [s, nz(d && d[YARD_AT[s]])]));
    if (!root) build();
    y = {
      opt, back, day, days: list, log, typed, keys,
      srcs: typed ? typedSrcs(src) : src,
      plain: typed && src ? src.math : null, // 숫자로 낼 수학이 하나도 없을 때만
      due: new Set(keys.filter((id) => con[id] && con[id].done && isDue(con[id], day))),
      help: helpState(helpEvents(list, day), day), // 🤝 같이 풀기 길에 있거나 쉬는 칸 — 낚시터가 이어 간다
      steps: subjectSteps(list, day).steps,
      ask: asker(src, day, start, 'yard', (subj, step) => { if (YARD_AT[subj]) log.put({ [YARD_AT[subj]]: step }); }),
      seed: (Date.now() >>> 0) ^ 0x5a1b,
      bg: null, scale: 1, raf: 0, last: 0, k: 0, goal: 0, show: null, sparkAt: -1e9, launchAt: 0, working: false,
    };
    root.hidden = false;
    showAt(shipOf(lakeRaw()).q, true);
    fit();
    lobby('');
    kick();
    try { q$('.yd-x').focus({ preventScroll: true }); } catch { /* 무시 */ }
    try { if (/[?&]nosw=1/.test(location.search)) window.__yard = () => ({ q: shipOf(lakeRaw()).q, k: y && y.k, goal: y && y.goal, show: y && y.show }); } catch { /* 걷기용 */ }
  } catch (e) {
    if (y) closeYard(); else back(null);
    throw e;
  } finally {
    ready();
    opening = false;
  }
}
/** 닫기 — go = 새 배를 타고 갈 물가 */
export function closeYard(go = null) {
  if (!y) return;
  const me = y;
  cancelAnimationFrame(me.raf);
  try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch { /* 무시 */ }
  y = null;
  root.hidden = true;
  q$('.yd-side').innerHTML = '';
  const cv = q$('.yd-cv');
  cv.width = 1; // 태블릿 메모리 — 큰 그림을 놓아준다
  cv.height = 1;
  me.log.flush().catch(() => {});
  me.back(go);
}
