// 🎬 영화 감상문·내 영화관 화면 (v485) — 규칙은 film.js · 창 하나(#film)가 화면을 다 덮는다
//   openFilm   — 영상을 연 채(player.js) : 초대 → 장면 고르기(그 영상 그대로) → 한 문장씩 쓰기 → 포스터 완성
//   openCinema — 영상 목록(library.js)에서 : 다 쓴 포스터 모음 → 한 장 크게 · 고친 글 읽기
// 쓰던 글은 다음·뒤로·닫기·화면 꺼짐 때마다 저장(hooks.draft) — 언제 닫아도 쓴 데까지 남는다
// 아이 글은 textContent로만 넣는다 · 남은 수·밀린 셈은 보이지 않는다
import { FILM_QS, FILM_N, FILM_REWARD, lineWhy, posterOf, postersOf } from './film.js';
import { correct, readAloud, stopReading, canReadAloud } from './essay.js';
import { getFilmShot, putFilmShot, listItems, listEssays } from './db.js';
import { sfx } from './sfx.js';

const root = () => document.getElementById('film');
const WHY = { empty: '아직 아무것도 안 썼어요!', ko: '영어로 써 볼까요? 😊', short: '조금 더 길게 써 볼까요?' };
/** 고른 장면 그림의 긴 쪽 */
const SHOT_W = 960;

let V = null;      // 열려 있는 창 — 닫으면 null (비동기 뒤에는 늘 V === 그때의 v인지 본다)
let sayTok = 0;    // 🔊 이어 읽기 번호

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function btn(cls, text, fn) {
  const b = el('button', `flm-btn ${cls}`.trim(), text);
  b.type = 'button';
  b.addEventListener('click', (e) => { e.stopPropagation(); fn(b); });
  return b;
}
const row = (...kids) => { const r = el('div', 'flm-row'); r.append(...kids.filter(Boolean)); return r; };
const urlOf = (v, blob) => { const u = URL.createObjectURL(blob); v.urls.push(u); return u; };

async function sayAll(lines) {
  const tok = ++sayTok;
  for (const t of lines) {
    if (tok !== sayTok || !V) return;
    await readAloud(t);
  }
}
function hush() { sayTok += 1; stopReading(); }

/** 포스터 그림 — 고른 장면 → 영상 표지 → 색 (그림이 깨지면 다음 것) */
function picOf(title, ...srcs) {
  const box = el('div', 'flm-pic');
  const c = [...String(title)].reduce((a, ch) => (a * 31 + ch.codePointAt(0)) % 9973, 7) % 5;
  box.classList.add(`flm-c${c}`);
  const list = srcs.filter(Boolean);
  if (list.length) {
    const img = el('img');
    img.alt = '';
    img.draggable = false;
    img.onerror = () => { const n = list.shift(); if (n) img.src = n; else img.remove(); };
    img.src = list.shift();
    box.appendChild(img);
  }
  return box;
}
/** 포스터 한 장 — 빈 글은 줄 자리만 */
function posterEl(title, pic, lines) {
  const p = el('div', 'flm-poster');
  pic.appendChild(el('b', '', title));
  const box = el('div', 'flm-lines');
  box.lang = 'en';
  lines.forEach((t, i) => box.appendChild(t ? el('span', i === lines.length - 1 ? 'last' : '', t) : el('i')));
  p.append(pic, box);
  return p;
}

const startOf = (v, i) => FILM_QS[i].s[v.s[i]];
const rawOf = (v, i) => (v.t[i].trim() ? `${startOf(v, i)} ${v.t[i].trim()}` : '');

/**
 * 감상문 열기
 * @param {object} o { title, rec(쓰던 것|null), thumb, video, startTime, words:[5][낱말,뜻], known:Set, invite:boolean,
 *   draft({title,s,t}), finish({title,s,t,res}) → {ok,why}, onClose({later,done}) }
 */
export function openFilm(o) {
  closeFilm();
  const r = root();
  if (!r) return false;
  const rec = o.rec;
  const v = { kind: 'film', o, title: o.title, s: rec ? rec.s.slice() : FILM_QS.map(() => 0), t: rec ? rec.t.slice() : FILM_QS.map(() => ''), i: 0, step: 'hi', urls: [], shot: '', time: o.startTime || 0, busy: false, off: null };
  V = v;
  if (rec) { const k = v.t.findIndex((x) => !x); v.i = k < 0 ? FILM_N - 1 : k; v.step = 'write'; } else if (!o.invite) v.step = 'pick';
  r.hidden = false;
  document.addEventListener('visibilitychange', onHide);
  draw();
  getFilmShot(v.title).then((b) => { if (b && V === v && !v.shot) { v.shot = urlOf(v, b); if (v.step === 'write') drawPoster(); } }).catch(() => {});
  return true;
}

export const isFilmOpen = () => !!V;

/** 접기 — 쓰던 글을 저장하고 부르는 쪽에 알리지 않는다 (알림은 leave) */
export function closeFilm() {
  const v = V;
  if (!v) return;
  keepDraft();
  stopPick(v);
  hush();
  V = null;
  document.removeEventListener('visibilitychange', onHide);
  v.urls.forEach((u) => URL.revokeObjectURL(u));
  const r = root();
  if (r) { r.hidden = true; r.textContent = ''; }
}
function leave(why = {}) {
  const v = V;
  closeFilm();
  if (v && v.o.onClose) v.o.onClose(why);
}
function onHide() {
  if (!V || !document.hidden) return;
  keepDraft();
  hush();
  if (V.pick) V.pick.pause();
}
function keepDraft() {
  if (!V || V.kind !== 'film' || V.step !== 'write' || V.busy) return;
  V.o.draft({ title: V.title, s: V.s.slice(), t: V.t.slice().map((x) => x.trim()) });
}

function go(step, i) {
  keepDraft();
  stopPick(V);
  hush();
  V.step = step;
  if (i !== undefined) V.i = i;
  draw();
}

/** 창 틀 — 왼쪽 포스터 · 오른쪽 할 일 */
function draw() {
  const v = V;
  const r = root();
  r.textContent = '';
  r.scrollTop = 0;
  const card = el('div', `flm-card is-${v.step}`);
  const side = el('div', 'flm-side');
  const pane = el('div', 'flm-pane');
  card.append(side, pane);
  r.append(card);
  v.side = side;
  v.pane = pane;
  drawPoster();
  STEPS[v.step](v, pane);
  if (v.step !== 'hi') card.appendChild(btn('flm-x', '✕ 닫기', () => leave({ done: v.step === 'done' })));
  const h = pane.querySelector('h2');
  if (h && v.step !== 'write') { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
function drawPoster() {
  const v = V;
  const lines = FILM_QS.map((_, i) => (v.step === 'done' ? v.res[i].fixed : v.step === 'write' ? rawOf(v, i) : ''));
  let pic;
  if (v.step === 'pick') { pic = el('div', 'flm-pic'); v.cv = el('canvas'); pic.appendChild(v.cv); } else pic = picOf(v.title, v.shot, v.o.thumb);
  v.side.replaceChildren(posterEl(v.title, pic, lines));
}

const STEPS = {
  hi(v, p) {
    p.append(el('h2', '', '영화 한 편을 다 공부했어요!'), el('p', '', '이제 내가 영화를 소개할 차례예요. 감상문을 쓰면 포스터가 내 글로 채워져요.'),
      el('p', 'flm-mut', '좋았던 장면을 고르고, 영어로 다섯 문장을 써요. 쓰다가 쉬어도 그대로 남아 있어요.'),
      row(btn('main', '포스터 만들기', () => go('pick')), btn('', '나중에 할래', () => leave({ later: true }))));
  },
  pick(v, p) {
    p.append(el('h2', '', '가장 좋았던 장면은?'), el('p', '', '영화를 앞뒤로 넘겨서 포스터에 넣을 장면을 찾아요.'));
    const note = el('p', 'flm-mut');
    note.setAttribute('role', 'status');
    const pk = startPick(v, note);
    p.append(pk.box, row(btn('main', '이 장면으로 할래요', async (b) => {
      b.disabled = true;
      const blob = await pk.take();
      if (V !== v || v.step !== 'pick') return;
      if (blob) {
        v.shot = urlOf(v, blob);
        putFilmShot(v.title, blob).catch(() => {}); // 자리가 없으면 다음엔 영상 표지로
      }
      go('write', v.i);
    })), note);
  },
  write(v, p) {
    const q = FILM_QS[v.i];
    const dots = el('div', 'flm-dots');
    dots.setAttribute('aria-hidden', 'true');
    FILM_QS.forEach((_, k) => dots.appendChild(el('i', k <= v.i ? 'on' : '')));
    const label = el('label', 'flm-write');
    const keep = el('b', '', startOf(v, v.i));
    keep.lang = 'en';
    const inp = el('input');
    Object.assign(inp, { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, maxLength: 160, value: v.t[v.i], placeholder: '여기에 이어서 써요', lang: 'en' });
    inp.enterKeyHint = 'next';
    label.append(keep, inp);
    const note = el('p', 'flm-note');
    note.setAttribute('role', 'status');
    const starts = row(...q.s.map((s, k) => {
      const b = btn('flm-start', `${s} …`, () => { v.s[v.i] = k; paint(); drawPoster(); inp.focus(); });
      b.lang = 'en';
      return b;
    }));
    const paint = () => { keep.textContent = startOf(v, v.i); [...starts.children].forEach((b, k) => b.setAttribute('aria-pressed', String(v.s[v.i] === k))); };
    paint();
    const next = async () => {
      if (v.busy) return;
      const why = lineWhy(v.t[v.i]);
      if (why) { note.textContent = WHY[why]; inp.focus(); return; }
      sfx.ding();
      if (v.i < FILM_N - 1) { go('write', v.i + 1); return; }
      const bad = v.t.findIndex((x) => lineWhy(x));
      if (bad >= 0) { go('write', bad); return; }
      keepDraft();
      v.busy = true;
      const lock = (on) => p.querySelectorAll('button, input').forEach((x) => { x.disabled = on; }); // 저장하는 동안 글이 바뀌거나 다른 칸으로 가지 않게
      lock(true);
      v.res = FILM_QS.map((_, i) => correct(startOf(v, i), v.t[i].trim(), { known: v.o.known }));
      const r = await Promise.resolve(v.o.finish({ title: v.title, s: v.s.slice(), t: v.t.slice(), res: v.res })).catch(() => ({ ok: false, why: 'save' }));
      if (V !== v) return;
      v.busy = false;
      if (r && (r.ok || r.why === 'done')) { v.paid = !!r.ok; stopReading(); v.step = 'done'; draw(); sfx.levelUp(); return; }
      lock(false);
      note.textContent = '저장이 안 됐어요. 한 번 더 눌러 주세요.';
    };
    const nb = btn('main', v.i < FILM_N - 1 ? '다음 문장' : '포스터 완성하기', next);
    inp.addEventListener('input', () => { v.t[v.i] = inp.value; note.textContent = ''; drawPoster(); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); next(nb); } });
    p.append(dots, el('h2', '', q.q), starts, label, note, row(btn('', '뒤로', () => (v.i ? go('write', v.i - 1) : go('pick'))), nb));
    const mine = (v.o.words && v.o.words[v.i]) || [];
    if (mine.length) p.append(wordBox('이 영화에서 눌러 본 낱말', mine));
    p.append(wordBox('쓰기 좋은 낱말', q.w));
    inp.focus({ preventScroll: true });
  },
  done(v, p) {
    p.append(el('h2', '', '내 영화 포스터 완성!'));
    if (v.paid) p.append(el('span', 'flm-gain', `💰 +${FILM_REWARD.coins} · 🔶 영어스톤 +${FILM_REWARD.stone}`));
    p.append(el('p', '', '대문자와 마침표처럼 확실한 것은 신코치가 바로 다듬었어요.'), el('p', 'flm-mut', '포스터는 영상 목록의 「내 영화관」에 걸려요.'),
      row(canReadAloud() && btn('', '🔊 글 전체 듣기', () => sayAll(v.res.map((r) => r.fixed))), btn('main', '좋아요!', () => leave({ done: true }))));
  },
};

/** 낱말 상자 — 누르면 소리만 (글자는 직접 친다) */
function wordBox(head, words) {
  const box = el('div', 'flm-words');
  const speak = canReadAloud();
  box.append(el('span', '', speak ? `${head} (누르면 소리가 나요)` : head), row(...words.map(([en, ko]) => {
    const w = el(speak ? 'button' : 'span', 'flm-word');
    if (speak) {
      w.type = 'button';
      w.addEventListener('mousedown', (e) => e.preventDefault()); // 쓰던 칸에서 손을 떼지 않게 — 자판이 닫히지 않는다
      w.addEventListener('click', (e) => { e.stopPropagation(); hush(); readAloud(en); });
    }
    const b = el('b', '', en);
    b.lang = 'en';
    w.append(b, el('span', '', ko));
    return w;
  })));
  return box;
}

// ───────────── 장면 고르기 — 열려 있는 그 영상을 넘기며 캔버스에 비춘다 ─────────────

const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function startPick(v, note) {
  const vid = v.o.video;
  const cv = v.cv;
  const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 0;
  const box = el('div', 'flm-pick');
  let raf = 0; let want = null; let moving = 0; let again = 0; let ok = false;
  const ready = () => vid.videoWidth > 0 && vid.readyState >= 2;
  const paint = () => {
    if (!ready()) return;
    const w = Math.min(SHOT_W, vid.videoWidth);
    const h = Math.round((w * vid.videoHeight) / vid.videoWidth);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    try { cv.getContext('2d').drawImage(vid, 0, 0, w, h); ok = true; } catch { ok = false; }
  };
  const bar = el('input');
  Object.assign(bar, { type: 'range', min: 0, max: Math.max(1, Math.floor(dur * 10) / 10), step: 0.1 });
  bar.setAttribute('aria-label', '영화에서 찾을 자리');
  const lab = el('span', 'flm-time');
  const show = () => { bar.value = v.time; lab.textContent = clock(v.time); bar.setAttribute('aria-valuetext', clock(v.time)); };
  const land = () => {
    clearTimeout(moving);
    moving = 0;
    paint();
    clearTimeout(again);
    again = setTimeout(paint, 150); // 안드로이드는 자리를 옮긴 바로 뒤에 앞 그림을 줄 때가 있다
    if (want !== null) { const t = want; want = null; seek(t); }
  };
  // 손잡이를 끄는 동안에는 마지막 자리만 — 옮기는 중이면 기다렸다 간다 (소식이 안 오면 1.5초 뒤 다시)
  const seek = (t) => {
    v.time = Math.max(0, Math.min(Math.max(0, dur - 0.2), t));
    show();
    if (moving) { want = v.time; return; }
    moving = setTimeout(land, 1500);
    vid.currentTime = v.time;
  };
  const loop = () => { raf = requestAnimationFrame(loop); paint(); v.time = vid.currentTime; show(); };
  const pause = () => { if (!vid.paused) vid.pause(); };
  const onPlay = () => { cancelAnimationFrame(raf); loop(); play.textContent = '⏸ 멈추기'; };
  const onPause = () => { cancelAnimationFrame(raf); raf = 0; play.textContent = '▶ 보기'; paint(); };
  const step = (d) => () => { pause(); seek((want === null ? v.time : want) + d); };
  const play = btn('', '▶ 보기', () => { if (vid.paused) Promise.resolve(vid.play()).catch(() => {}); else pause(); });
  bar.addEventListener('input', () => { pause(); seek(Number(bar.value)); });
  vid.addEventListener('seeked', land);
  vid.addEventListener('loadeddata', paint);
  vid.addEventListener('play', onPlay);
  vid.addEventListener('pause', onPause);
  const line = el('div', 'flm-bar');
  line.append(bar, lab);
  box.append(line, row(btn('', '◀ 10초', step(-10)), btn('', '◀ 1초', step(-1)), play, btn('', '1초 ▶', step(1)), btn('', '10초 ▶', step(10))));
  if (!dur) note.textContent = '장면을 못 불러왔어요. 영상 표지로 포스터를 만들어요.';
  v.pick = {
    box,
    pause,
    /** 지금 보이는 장면을 그림으로 — 못 찍으면 null (포스터는 영상 표지로) */
    take: async () => {
      pause();
      for (let k = 0; k < 20 && (moving || want !== null) && V === v; k++) await new Promise((r) => setTimeout(r, 100));
      paint();
      if (!ok) return null;
      return new Promise((r) => { try { cv.toBlob((b) => r(b), 'image/jpeg', 0.82); } catch { r(null); } });
    },
    stop: () => {
      pause();
      cancelAnimationFrame(raf);
      clearTimeout(moving);
      clearTimeout(again);
      vid.removeEventListener('seeked', land);
      vid.removeEventListener('loadeddata', paint);
      vid.removeEventListener('play', onPlay);
      vid.removeEventListener('pause', onPause);
    },
  };
  if (dur) seek(v.time);
  return v.pick;
}
function stopPick(v) {
  if (v && v.pick) { v.pick.stop(); v.pick = null; }
}

// ───────────── 내 영화관 ─────────────

/**
 * 🎬 내 영화관 — 다 쓴 포스터만 (안 쓴 영화는 말하지 않는다)
 * @param {object} o { films: profile.film, title?: 바로 크게 볼 영화, read(entries) 고친 글 읽기, onClose() }
 */
export async function openCinema(o) {
  closeFilm();
  const r = root();
  if (!r) return false;
  const v = { kind: 'cinema', o, urls: [], step: 'wall' };
  V = v;
  r.textContent = '';
  r.hidden = false;
  const [items, essays] = await Promise.all([listItems().catch(() => []), listEssays().catch(() => [])]);
  const list = [];
  for (const { title, rec } of postersOf(o.films)) {
    const shot = await getFilmShot(title).catch(() => null);
    if (V !== v) return false;
    const it = items.find((x) => x && x.title === title);
    list.push({ title, ...posterOf(title, rec, essays), shot: shot ? urlOf(v, shot) : '', thumb: (it && it.thumb) || '' });
  }
  if (V !== v) return false;
  v.list = list;
  const one = o.title && list.find((x) => x.title === o.title);
  if (one) drawOne(one); else drawWall();
  return true;
}
function drawWall() {
  const v = V;
  const r = root();
  hush();
  r.textContent = '';
  r.scrollTop = 0;
  const top = el('div', 'flm-top');
  top.append(el('h2', '', '🎬 내 영화관'), btn('flm-x', '✕ 닫기', () => leave()));
  const wall = el('div', 'flm-wall');
  for (const x of v.list) {
    const b = el('button', 'flm-frame');
    b.type = 'button';
    b.setAttribute('aria-label', `${x.title} 포스터 크게 보기`);
    b.append(posterEl(x.title, picOf(x.title, x.shot, x.thumb), [x.lines[2], x.lines[4]]));
    if (x.fresh.length) b.append(el('span', 'flm-new', '💌 고친 글이 왔어요'));
    b.addEventListener('click', () => drawOne(x));
    wall.appendChild(b);
  }
  r.append(top, wall);
}
function drawOne(x) {
  const v = V;
  const r = root();
  r.textContent = '';
  r.scrollTop = 0;
  const card = el('div', 'flm-card is-one');
  const side = el('div', 'flm-side');
  side.appendChild(posterEl(x.title, picOf(x.title, x.shot, x.thumb), x.lines));
  const p = el('div', 'flm-pane');
  p.append(el('h2', '', x.title));
  if (x.fresh.length) p.append(el('p', '', '💌 고친 글이 왔어요. 한 문장씩 듣고 따라 읽으면 포스터 글도 바뀌어요.'));
  p.append(row(x.fresh.length ? btn('main', '고친 글 읽기', () => v.o.read(x.fresh, x.title)) : null,
    canReadAloud() && btn('', '🔊 글 전체 듣기', () => sayAll(x.lines)), btn('', '영화관으로', drawWall)));
  card.append(side, p, btn('flm-x', '✕ 닫기', () => leave()));
  r.append(card);
}
