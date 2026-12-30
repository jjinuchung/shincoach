// 🎬 영화 감상문 (v485, 2026-12-30 아버님 「추천대로 가자」) — 규칙만 (화면 없음 · 순수 · import는 entest.js의 열림 문턱·제목 검사와 feedback.js의 교정 판정뿐)
//   영어 영상 한 편을 다 공부하면(「한 문장」 OPEN_PCT% — 영상 시험과 같은 문턱) 다섯 문장으로 감상문을 써 내 영화 포스터를 만든다
// 저장 (프로필 칸 — 없으면 두지 않는다):
//   film = { [영상 제목]: { s:[5] 고른 첫머리 차례, t:[5] 이어 쓴 글, u 마지막으로 고친 때, w 마지막으로 쓴 날,
//            at 다 쓴 때(0이면 쓰는 중), d 다 쓴 날, f:[5] 앱이 다듬은 문장 } }
//   다 쓴 글은 하루 기록 essays에도 한 줄씩(id 'movie|차례|제목') → 📮 고쳐 주세요·📤 essay/todo·아빠 교정이 에세이와 같은 길로 오간다
//   고른 장면 그림은 이 기기 blobs에만(db.filmShotKey) — 영화 장면은 저작물이라 백업·📤에 싣지 않는다
// 보상: 영상마다 처음 한 번 💰REWARD.coins + 🔶 — 다 쓴 기록과 한 트랜잭션(finishRule)
// 감상문을 쓴 날(w)은 「오늘의 에세이」가 쉰다 (wroteOn)
import { OPEN_PCT, MAX_TITLES, titleOk } from './entest.js';
import { coachState, FILM_ID, isFilmLine } from './feedback.js';

export { FILM_ID, isFilmLine };

export const FILM_REWARD = { coins: 40, stone: 1 };
const STONE = 'stone_english'; // items.STONE_ENGLISH.id
/** 이어 쓴 글 한 칸의 글자 상한 */
export const TEXT_MAX = 200;

/** 물음 다섯 — s 첫머리(고르기) · w 쓰기 좋은 낱말 */
export const FILM_QS = [
  { q: '누가 나오는 영화예요?', s: ['This movie is about', 'The main character is'], w: [['brave', '용감한'], ['funny', '웃긴'], ['kind', '친절한'], ['family', '가족']] },
  { q: '무슨 일이 있었어요?', s: ['One day,', 'Everything changed when'], w: [['found', '찾았다'], ['lost', '잃어버렸다'], ['met', '만났다'], ['went', '갔다']] },
  { q: '고른 장면에서 무슨 일이 있었어요?', s: ['My favorite part was when', 'I will never forget when'], w: [['saved', '구했다'], ['won', '이겼다'], ['laughed', '웃었다'], ['finally', '마침내']] },
  { q: '그 장면이 왜 좋았어요?', s: ['I liked it because', 'It made me feel'], w: [['exciting', '신나는'], ['sad', '슬픈'], ['proud', '자랑스러운'], ['surprised', '놀란']] },
  { q: '어떤 친구에게 추천해요?', s: ['You should watch it if you', 'This movie is perfect for'], w: [['like', '좋아하다'], ['adventure', '모험'], ['animals', '동물들'], ['friends', '친구들']] },
];
export const FILM_N = FILM_QS.length;

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(Number.MAX_SAFE_INTEGER, Math.floor(v)) : 0);
const day = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
const line = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const five = (v, f) => Array.from({ length: FILM_N }, (_, i) => f(Array.isArray(v) ? v[i] : undefined));

/** 영상을 다 공부했나 (순수) — 「한 문장」이 OPEN_PCT% 이상 */
export function filmOpen(done, total) {
  return num(total) > 0 && num(done) * 100 >= OPEN_PCT * num(total);
}

/** 이 칸을 넘어가도 되나 — '' 좋음 · 'empty' · 'ko' 한글이 섞임 · 'short' 영어 글자가 셋보다 적음 */
export function lineWhy(text) {
  const t = line(text, TEXT_MAX);
  if (!t) return 'empty';
  if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(t)) return 'ko';
  return (t.match(/[a-z]/gi) || []).length < 3 ? 'short' : '';
}

/** 칸 하나 고쳐 읽기 (순수 · 새 객체) — 쓴 글도 다 쓴 기록도 없으면 null */
export function filmRecOf(r) {
  if (!isObj(r)) return null;
  const out = { s: five(r.s, (x) => (x === 1 ? 1 : 0)), t: five(r.t, (x) => line(x, TEXT_MAX)), u: num(r.u), w: day(r.w), at: num(r.at), d: day(r.d), f: five(r.f, (x) => line(x, TEXT_MAX * 2)) };
  if (!out.at || !out.d || !out.f.every(Boolean)) { out.at = 0; out.d = ''; out.f = five(null, () => ''); }
  return out.at || out.t.some(Boolean) ? out : null;
}
/** profile.film 고쳐 읽기 = 깊은 복사 (db.cloneProfile · xp.fromStored) */
export function filmOf(raw) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const t of Object.keys(raw)) {
    if (!titleOk(t)) continue;
    const r = filmRecOf(raw[t]);
    if (r) out[t] = r;
    if (Object.keys(out).length >= MAX_TITLES) break;
  }
  return out;
}
export const copyFilm = filmOf;
export function filmRecFor(raw, title) {
  return isObj(raw) && titleOk(title) && own(raw, title) ? filmRecOf(raw[title]) : null;
}

/** 병합 — 다 쓴 쪽이 이긴다(보상을 또 받지 않게) · 둘 다 다 썼으면 먼저 쓴 쪽 · 둘 다 쓰는 중이면 나중에 고친 쪽 · 쓴 날은 늦은 날 */
export function mergeFilm(a, b) {
  const x = filmOf(a);
  const y = filmOf(b);
  for (const [t, r] of Object.entries(y)) {
    const c = own(x, t) ? x[t] : null;
    if (!c) { x[t] = r; continue; }
    const win = c.at && r.at ? (r.at < c.at ? r : c) : c.at ? c : r.at ? r : r.u > c.u ? r : c;
    x[t] = { ...win, w: c.w > r.w ? c.w : r.w };
  }
  const out = filmOf(x);
  return Object.keys(out).length ? out : null;
}

/** 그날 감상문을 썼나 — 「오늘의 에세이」를 쉬게 */
export function wroteOn(raw, today) {
  return !!today && Object.values(filmOf(raw)).some((r) => r.w === today);
}

/** 쓰던 글 저장 (규칙) — 다 쓴 영화는 안 고친다 · 바뀐 것이 없으면 안 쓴다 */
export function draftRule(p, a) {
  if (!isObj(a) || !titleOk(a.title) || !num(a.now) || !day(a.day)) return { ok: false, why: 'bad' };
  const all = filmOf(p.film);
  const old = own(all, a.title) ? all[a.title] : null;
  if (old && old.at) return { ok: false, why: 'done' };
  const rec = filmRecOf({ s: a.s, t: a.t, u: a.now, w: a.day });
  if (!rec) { // 쓰던 글을 다 지웠다 — 지운 대로 (Codex 360 P3)
    if (!old) return { ok: false, why: 'empty' };
    delete all[a.title];
    p.film = all;
    return { ok: true };
  }
  if (old && JSON.stringify([old.s, old.t]) === JSON.stringify([rec.s, rec.t])) return { ok: false, why: 'same' };
  p.film = { ...all, [a.title]: rec };
  return { ok: true };
}

/** 다 씀 (규칙) — 글·다듬은 문장·💰·🔶를 한 번에 · 영상마다 한 번 */
export function finishRule(p, a) {
  if (!isObj(a) || !titleOk(a.title) || !num(a.now) || !day(a.day) || !Array.isArray(a.t) || !Array.isArray(a.f)) return { ok: false, why: 'bad' };
  const all = filmOf(p.film);
  if (own(all, a.title) && all[a.title].at) return { ok: false, why: 'done' };
  if (!five(a.t, lineWhy).every((w) => w === '')) return { ok: false, why: 'text' };
  const rec = filmRecOf({ s: a.s, t: a.t, f: a.f, u: a.now, at: a.now, d: a.day, w: a.day });
  if (!rec || !rec.at) return { ok: false, why: 'bad' };
  p.film = { ...all, [a.title]: rec };
  p.coins = num(p.coins) + FILM_REWARD.coins;
  p.coinsEarned = num(p.coinsEarned) + FILM_REWARD.coins;
  p.items = { ...(p.items || {}), [STONE]: num(p.items && p.items[STONE]) + FILM_REWARD.stone };
  return { ok: true, ...FILM_REWARD };
}

// ───────────── 하루 기록 essays와 잇기 ─────────────

export const filmId = (title, i) => `${FILM_ID}${i + 1}|${title}`;

/** essays에 넣을 다섯 줄 — res = [{ raw, fixed, notes }] (essay.correct의 돌려줌) */
export function filmLines(title, s, res) {
  return FILM_QS.map((q, i) => ({
    id: filmId(title, i), origin: `🎬 「${title}」 영화 감상문 ${i + 1} — ${q.q}`, keep: q.s[s[i] === 1 ? 1 : 0],
    written: res[i].raw, fixed: res[i].fixed, notes: res[i].notes.map((n) => n.why),
  }));
}

/**
 * 포스터 한 장의 글 (순수) — 교정을 읽었으면(확인만도) 고친 글로 바뀐다 · 아직 안 읽은 교정은 fresh로
 * @param {object} rec filmRecOf · @param {Array} essays listEssays 꼴
 * @returns {{lines:string[], fresh:Array}}
 */
export function posterOf(title, rec, essays, now = Date.now()) {
  const fresh = [];
  const all = (Array.isArray(essays) ? essays : []).filter((x) => x && isFilmLine(x));
  const lines = rec.f.map((f, i) => {
    // 같은 글이면 어느 날 줄이든 — 저장이 안 돼 다음 날 다시 완성하면 두 날에 남는다 · 교정이 온 줄부터 (Codex 359 P2)
    const mine = `${FILM_QS[i].s[rec.s[i]]} ${rec.t[i]}`;
    const list = all.filter((x) => x.id === filmId(title, i) && line(x.written, TEXT_MAX * 2) === mine);
    const e = list.find((x) => coachState(x, now) === 'queue') || list.find((x) => x.coachFix) || list[0];
    const st = coachState(e, now);
    if (st === 'queue') fresh.push(e);
    return st === 'read' || st === 'quiet' ? e.coachFix : f;
  });
  return { lines, fresh };
}

/** 다 쓴 영화 — 나중에 쓴 것부터 [{ title, rec }] */
export function postersOf(raw) {
  return Object.entries(filmOf(raw)).filter(([, r]) => r.at).map(([title, rec]) => ({ title, rec })).sort((a, b) => b.rec.at - a.rec.at);
}

/**
 * 이 영화에서 눌러 본 낱말을 물음 다섯에 나눈다 (순수) — 많이 눌러 본 것부터 · 물음마다 많아야 넷 · 쓰기 좋은 낱말과 겹치면 뺀다
 * @param {Array} views db.listVocabViews · @param {string[]} texts 이 영상 문장들
 * @returns {Array<Array<[string, string]>>}
 */
export function filmWords(views, texts) {
  const key = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const here = new Set((texts || []).map(key));
  const help = new Set(FILM_QS.flatMap((q) => q.w.map(([en]) => en)));
  const list = (Array.isArray(views) ? views : [])
    .filter((v) => v && v.kind === 'word' && num(v.taps) > 0 && typeof v.word === 'string' && /^[a-z][a-z'-]*$/i.test(v.word) && !help.has(v.word.toLowerCase()) && here.has(key(v.sentence)))
    .sort((a, b) => num(b.taps) - num(a.taps) || num(b.lastAt) - num(a.lastAt))
    .slice(0, FILM_N * 4)
    .map((v) => [v.word, key(v.meaning).split(/\s*[,;/(·]/)[0].slice(0, 14)]);
  return FILM_QS.map((_, i) => list.filter((__, k) => k % FILM_N === i));
}

/** 영상 카드의 단추 글 — 다 쓴 영화·덜 공부한 영화는 '' (쓰던 글은 문턱 아래로 내려가도 이어 쓴다) */
export function filmBtn(open, rec) {
  if (rec && rec.at) return '';
  if (rec) return '🎬 감상문 이어 쓰기';
  return open ? '🎬 감상문' : '';
}
