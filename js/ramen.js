// 🍜 라면 목록·봉지 그림 받기 (v467) — 🐸 기술 그림(battlefx.js)과 같은 길:
// 비공개 저장소 cook/ramen.json(목록)과 cook/ramen/*.webp(봉지)를 📤 열쇠로 받아 이 기기에 둔다(목록은 localStorage · 그림은 그림 저장소 'ramen:경로')
// 한 번 받으면 인터넷 없이도 나온다 · 열쇠가 없거나 못 받았으면 받아 둔 것 그대로(처음이면 라면 묶음이 안 보인다 — 마트·주방은 지금 그대로)
// 받기: 앱을 켤 때 · 🥕 마트·🍳 주방을 열 때 — 봉지가 다 있으면 10분에 한 번까지(덜 받았으면 바로 이어 받는다 · v491) · 목록이 비었거나 못 읽으면 받아 둔 것을 그대로
import { getCharacters, putCharacter } from './db.js';
import { RAMEN_PATH, ramenRows, ramenList, setRamen, ramenInfo } from './ramenlist.js';

/** 봉지 그림 한 장 크기 끝 */
export const BAG_MAX_BYTES = 400 * 1000;
export const SYNC_MS = 10 * 60 * 1000;
/** 받기 시간 끝 — 목록 · 그림 한 장 (와이파이가 붙은 채 멈추면 끊는다 — battlefx와 같은 까닭) */
export const LIST_MS = 30 * 1000;
export const GET_MS = 20 * 1000;
/** 한꺼번에 받는 봉지 수 — 한 장씩이면 예순 장에 30초가 넘게 걸린다 (v491) */
export const GET_LANES = 4;
const KEY = { list: 'shincoach.ramenList', at: 'shincoach.ramenAt' };
export const bagKey = (file) => `ramen:${file}`;

function load(k, d) {
  try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch { return d; }
}
function save(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; }
}

/** webp인가 — 'RIFF' …4바이트… 'WEBP' (받은 것이 오류 글이면 그림 저장소에 넣지 않는다) */
export async function isWebp(blob) {
  try {
    const b = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    const s = String.fromCharCode(...b);
    return s.slice(0, 4) === 'RIFF' && s.slice(8, 12) === 'WEBP';
  } catch { return false; }
}

const mem = new Map(); // file → { v, blob, url }
let syncing = null;

/** 받아 둔 목록을 다시 읽는다 — 저장한 꼴이 깨졌으면 빈 목록 */
function rowsFromStore() {
  const raw = load(KEY.list, null);
  // 저장은 받은 목록 그대로(원래 줄) — 다시 읽을 때도 같은 검사를 거친다
  return ramenRows(Array.isArray(raw) ? raw : []);
}

/** 앱을 켤 때 — 받아 둔 목록(localStorage)과 봉지 그림(그림 저장소)을 메모리에 · 올린 그림 수 */
export async function loadRamen() {
  setRamen(rowsFromStore());
  let recs = [];
  try { recs = await getCharacters(); } catch { return 0; }
  let n = 0;
  for (const r of recs) {
    if (!r || !r.blob || typeof r.id !== 'string' || !r.id.startsWith('ramen:')) continue;
    mem.set(r.id.slice(6), { v: Number(r.v) || 1, blob: r.blob, url: '' });
    n++;
  }
  return n;
}

/** 앱을 다시 켠 것처럼 메모리를 비운다 (시험용) */
export function forgetRamen() {
  for (const m of mem.values()) if (m.url && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(m.url);
  mem.clear();
  setRamen({ ramen: [], pairs: [] });
  syncing = null;
}

/**
 * 받기 — 봉지가 다 있으면 10분에 한 번까지(force면 바로 · 도중에 끊겨 덜 받았으면 기다리지 않는다) · 목록을 받아 두고, 없거나 판(v)이 바뀐 봉지만 받는다 · 하나 실패해도 나머지는 받는다
 * 빠진 줄·못 받은 그림은 📊 📥 받기 줄에 ⚠️로
 * @returns {Promise<number>} 새로 받은 그림 수
 */
export function syncRamen(force = false, deps = {}) {
  if (syncing) return syncing;
  syncing = doSync(force, deps).finally(() => { syncing = null; });
  return syncing;
}

async function doSync(force, deps) {
  const now = (deps.now || Date.now)();
  const at = Number(load(KEY.at, 0)) || 0;
  const has = (r) => { const m = mem.get(r.file); return !!m && m.v === r.v; };
  const full = ramenList().length > 0 && ramenList().every(has);
  if (!force && full && now - at >= 0 && now - at < SYNC_MS) return 0;
  save(KEY.at, now);
  const readList = deps.readList || (async (p) => (await import('./upload.js')).readPrivateList(p));
  let list = [];
  try { list = await within(readList(RAMEN_PATH), deps.listMs || LIST_MS); } catch { list = []; }
  if (!Array.isArray(list) || !list.length) { save(KEY.at, 0); return 0; } // 비었거나 못 읽었으면 다음에 마트·주방을 열 때 바로 다시 (v491)
  const got = ramenRows(list);
  if (!got.ramen.length) { await noteCheck(deps, list.length, got.bad); return 0; }
  save(KEY.list, list);
  setRamen(got);
  const getRaw = deps.getRaw || defaultGetRaw;
  let fresh = 0;
  let failed = 0;
  const todo = got.ramen.filter((r) => !has(r));
  const recs = todo.length ? await getCharacters().catch(() => []) : [];
  const one = async (r) => {
    const m = mem.get(r.file);
    const saved = recs.find((c) => c && c.id === bagKey(r.file) && c.blob && (Number(c.v) || 1) === r.v);
    if (saved) { mem.set(r.file, { v: r.v, blob: saved.blob, url: '' }); return; }
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    try {
      const raw = await within(getRaw(r.file, ctl && ctl.signal), deps.getMs || GET_MS, () => { if (ctl) ctl.abort(); });
      if (!raw || !(await isWebp(raw))) throw new Error('webp 아님');
      const blob = raw.type === 'image/webp' ? raw : new Blob([raw], { type: 'image/webp' });
      await putCharacter({ id: bagKey(r.file), ko: '', en: '', v: r.v, blob, savedAt: now });
      if (m && m.url && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(m.url);
      mem.set(r.file, { v: r.v, blob, url: '' });
      fresh++;
    } catch (e) {
      failed++;
      console.warn('라면 봉지 받기 실패:', r.file, e && e.message);
    }
  };
  await Promise.all(Array.from({ length: GET_LANES }, async () => { for (let r = todo.shift(); r; r = todo.shift()) await one(r); }));
  await noteCheck(deps, list.length, got.bad + failed);
  return fresh;
}

async function noteCheck(deps, n, bad) {
  const note = deps.noteCheck || (async (c) => (await import('./upload.js')).noteReadCheck(RAMEN_PATH, c));
  try { await note({ rows: n, bad }); } catch { /* 못 적어도 받기는 그대로 */ }
}

/** p가 ms 안에 안 끝나면 onLate를 부르고 실패로 */
function within(p, ms, onLate) {
  let t;
  const late = new Promise((_, reject) => { t = setTimeout(() => { if (onLate) onLate(); reject(new Error('시간 넘음')); }, ms); });
  return Promise.race([Promise.resolve(p), late]).finally(() => clearTimeout(t));
}

async function defaultGetRaw(file, signal) {
  const up = await import('./upload.js');
  const token = up.getToken();
  if (!token) return null;
  return up.getRawFile({ fetchFn: fetch, token, path: file, maxBytes: BAG_MAX_BYTES, signal });
}

/** 라면 봉지 그림 주소 — 받아 둔 것만(없으면 '' — 화면은 🍜 글자로) · 한 번 만든 주소를 다시 쓴다 */
export function bagUrl(key) {
  const r = ramenInfo(key);
  const m = r && mem.get(r.file);
  if (!m || m.v !== r.v) return '';
  if (!m.url && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    try { m.url = URL.createObjectURL(m.blob); } catch { return ''; }
  }
  return m.url || '';
}
