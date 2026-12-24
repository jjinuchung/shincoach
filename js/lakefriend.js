// 🧸 낚시터 친구 (v482 · 2026-12-25 아버님이 주신 인형 사진 「낚시에서」) — 낚시하다 가끔 만나는 인형 친구
// 이름·사진은 공개 저장소에 두지 않는다 → 비공개 저장소 friends/friends.json(목록)과 friends/*.webp(사진)를 📤 열쇠로 받아 이 기기에 둔다(🍜 ramen.js와 같은 길)
//   목록 줄 { id, ko, say, file, v } — 사진까지 받은 친구만 나온다(못 받았으면 낚시는 지금 그대로)
// 규칙: 하루 한 번 · 입질마다 FRIEND_ODDS(한 번도 못 만났으면 FIRST_ODDS) · 사투·뜰채는 ★3 물고기와 같다 · 💰·📖 물고기 도감·그날 마리에는 안 든다 · 만나면 인사하고 돌아간다
// 저장: profile.fishing.pals = { 친구 id: { n 만난 수, d 처음 만난 날, l 마지막 날 } } — 고쳐 읽기·병합은 fishing.js(palsOf · mergePals)
import { getCharacters, putCharacter } from './db.js';
import { isWebp } from './ramen.js';

export const FRIEND_PATH = 'friends/friends.json';
export const FRIEND_MAX = 20;
export const PIC_MAX_BYTES = 400 * 1000;
export const SYNC_MS = 10 * 60 * 1000;
export const GET_MS = 60 * 1000;
const KEY = { list: 'shincoach.friendList', at: 'shincoach.friendAt' };
const ID_RE = /^[a-z0-9]{1,20}$/;
const FILE_RE = /^friends\/[a-z0-9_-]{1,40}\.webp$/;
const KO_RE = /^[가-힣A-Za-z0-9 ·]{1,16}$/;
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);

/** 목록 → 쓸 줄 (순수) — 꼴이 틀린 줄·겹친 id는 뺀다 */
export function friendRows(list) {
  const out = [];
  const seen = new Set();
  for (const r of Array.isArray(list) ? list : []) {
    if (!isObj(r) || typeof r.id !== 'string' || !ID_RE.test(r.id) || seen.has(r.id) || typeof r.ko !== 'string' || !KO_RE.test(r.ko)
      || typeof r.file !== 'string' || !FILE_RE.test(r.file) || out.length >= FRIEND_MAX) continue;
    seen.add(r.id);
    const v = Number(r.v);
    out.push({ id: r.id, ko: r.ko, say: typeof r.say === 'string' ? Array.from(r.say).slice(0, 60).join('') : '', file: r.file, v: Number.isSafeInteger(v) && v > 0 ? v : 1 });
  }
  return out;
}
function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 못 적으면 다음에 다시 */ } }

let rows = [];
const mem = new Map(); // file → { v, blob, url }
let syncing = null;

/** 앱을 켤 때 — 받아 둔 목록과 사진을 메모리에 · 쓸 수 있는 친구 수 */
export async function loadFriends() {
  rows = friendRows(load(KEY.list));
  let recs = [];
  try { recs = await getCharacters(); } catch { recs = []; }
  for (const r of recs) if (r && r.blob && typeof r.id === 'string' && r.id.startsWith('friend:')) put(r.id.slice(7), Number(r.v) || 1, r.blob);
  return friendsReady().length;
}
function put(file, v, blob) {
  const m = mem.get(file);
  if (m && m.url && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(m.url);
  mem.set(file, { v, blob, url: '' });
}
/** 만날 수 있는 친구 (사진까지 받은 것) */
export function friendsReady() {
  return rows.filter((r) => { const m = mem.get(r.file); return m && m.v === r.v; });
}
export function friendById(id) { return rows.find((r) => r.id === id) || null; }
/** 사진 주소 ('' = 아직 없음) */
export function friendUrl(id) {
  const r = friendById(id);
  const m = r && mem.get(r.file);
  if (!m || m.v !== r.v) return '';
  if (!m.url) { try { m.url = URL.createObjectURL(m.blob); } catch { return ''; } }
  return m.url;
}
/** 받기 — 10분에 한 번까지 · 없거나 판이 바뀐 사진만 · 하나 실패해도 나머지는 · 새로 받은 수 */
export function syncFriends(force = false, deps = {}) {
  if (!syncing) syncing = doSync(force, deps).finally(() => { syncing = null; });
  return syncing;
}
async function doSync(force, deps) {
  const now = (deps.now || Date.now)();
  const at = Number(load(KEY.at)) || 0;
  if (!force && now - at >= 0 && now - at < SYNC_MS) return 0;
  save(KEY.at, now);
  let list = [];
  try { list = await within(() => (deps.readList ? deps.readList(FRIEND_PATH) : import('./upload.js').then((u) => u.readPrivateList(FRIEND_PATH)))); } catch { list = []; }
  const got = friendRows(list);
  if (!got.length) { save(KEY.at, 0); return 0; } // 비었거나 못 읽으면 받아 둔 것 그대로 · 다음에 낚시터를 열 때 바로 다시 (Codex 353 P2-2)
  let n = 0;
  let failed = 0;
  for (const r of got) {
    const m = mem.get(r.file);
    if (m && m.v === r.v) continue;
    try {
      const raw = await within((signal) => (deps.getRaw || getPic)(r.file, signal));
      if (!raw || !(await isWebp(raw))) throw new Error('webp 아님');
      const blob = raw.type === 'image/webp' ? raw : new Blob([raw], { type: 'image/webp' });
      await putCharacter({ id: `friend:${r.file}`, ko: '', en: '', v: r.v, blob, savedAt: now });
      put(r.file, r.v, blob);
      n++;
    } catch (e) { failed++; console.warn('낚시터 친구 사진 받기 실패:', e && e.message); }
  }
  // 새 사진을 못 받은 친구는 받아 둔 옛 줄로 — 판만 올라간 목록이 있던 친구를 숨기지 않게 (Codex 353 P2-1)
  const has = (r) => { const m = mem.get(r.file); return !!m && m.v === r.v; };
  rows = got.map((r) => (has(r) ? r : rows.find((o) => o.id === r.id && has(o)) || r));
  save(KEY.list, rows);
  if (failed) save(KEY.at, 0);
  return n;
}
/** GET_MS 안에 안 끝나면 끊고 실패로 */
function within(fn) {
  const ctl = new AbortController();
  let t;
  const late = new Promise((_, no) => { t = setTimeout(() => { ctl.abort(); no(new Error('시간 넘음')); }, GET_MS); });
  return Promise.race([Promise.resolve().then(() => fn(ctl.signal)), late]).finally(() => clearTimeout(t));
}
async function getPic(file, signal) {
  const up = await import('./upload.js');
  const token = up.getToken();
  return token ? up.getRawFile({ fetchFn: fetch, token, path: file, maxBytes: PIC_MAX_BYTES, signal }) : null;
}
/** 앱을 다시 켠 것처럼 (시험용) */
export function forgetFriends() { mem.clear(); rows = []; syncing = null; }
