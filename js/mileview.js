// 💳 마일리지 화면 (v495 · 2027-01-02) — 상점 안 한 장: 여러 마리 있는 ⭐·⭐⭐ 포켓몬을 골라 팔고 마일리지를 받는다
//   누를 때마다 한 마리씩 골라지고(한 마리는 꼭 남는다), 아래 줄에서 고른 이름을 보고 「팔기」를 눌러야 팔린다
import { mileOffers, mileSell, getLook, RARITY } from './xp.js';
import { characterUrl, ROSTER } from './pokemon.js';
import { MILE } from './mileage.js';
import { todayKey } from './track.js';
import { sfx, unlock } from './sfx.js';

const KO = new Map(ROSTER.map((r) => [r.id, r.ko]));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** 저장하는 중 — 나갔다가 다시 연 화면에서도 앞의 것이 끝날 때까지 못 판다 (Codex 387차 · finally에서 꼭 푼다) */
let busy = false;
const btn = (text, cls, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

/**
 * @param {HTMLElement} box 상점 목록 칸
 * @param {{ onBack:()=>void, onSold:(n:number)=>void, onLate:(n:number)=>void, say:(t:string)=>void }} o onLate = 파는 중에 이 화면을 떠났다 — 지금 보이는 칸을 새로 (n = 판 마릿수 · 못 팔았으면 0)
 */
export function renderMile(box, o) {
  const day = todayKey();
  const of = mileOffers(day);
  const picks = new Map();
  const total = () => [...picks.values()].reduce((a, n) => a + n, 0);

  box.innerHTML = '';
  const wrap = el('div', 'ml');
  wrap.appendChild(btn('← 상점으로', 'btn ml-back', () => o.onBack()));
  wrap.appendChild(el('div', 'shop-section-title', '💳 포켓몬 팔아서 마일리지 모으기'));
  wrap.appendChild(el('div', 'shop-section-sub', `여러 마리 있는 ⭐ 흔함·⭐⭐ 보통 포켓몬이에요. 누를 때마다 한 마리씩 골라지고, 한 마리는 꼭 남아요 — 한 마리에 마일리지 1 · 하루 ${MILE.perDay}마리까지`));
  box.appendChild(wrap);
  if (!of.mons.length) { wrap.appendChild(el('p', 'ml-note', '지금은 여러 마리 있는 흔함·보통 포켓몬이 없어요 — 또 잡으면 여기에 나와요')); return; }
  if (!of.left) { wrap.appendChild(el('p', 'ml-note', '오늘은 여기까지 — 내일 또 팔 수 있어요')); return; }

  const grid = el('div', 'fz-grid ml-grid');
  const cells = new Map();
  for (const m of of.mons) {
    const b = btn(undefined, 'fz-pick ml-pick', () => pick(m));
    b.dataset.mon = String(m.id);
    const u = getLook(m.id).formUrl || characterUrl(m.id);
    if (u) { const img = el('img'); img.src = u; img.alt = ''; img.loading = 'lazy'; img.draggable = false; b.appendChild(img); } else b.appendChild(el('span', 'sl-emoji', '?'));
    b.appendChild(el('span', 'nm', KO.get(m.id) || ''));
    b.appendChild(el('span', 'cnt', `×${m.have}`));
    b.appendChild(el('span', 'sl-star', RARITY[m.rarity].stars));
    const n = el('span', 'ml-n', '');
    n.hidden = true;
    b.appendChild(n);
    cells.set(m.id, { b, n });
    grid.appendChild(b);
  }
  wrap.appendChild(grid);

  const bar = el('div', 'ml-bar');
  const names = el('p', 'ml-names', '');
  const reset = btn('다시 고르기', 'btn', () => { if (busy) return; picks.clear(); o.say(''); paint(); });
  const sell = btn('팔기', 'btn btn-primary ml-sell', () => { doSell(); });
  const row = el('div', 'ml-row');
  row.appendChild(reset);
  row.appendChild(sell);
  bar.appendChild(names);
  bar.appendChild(row);
  wrap.appendChild(bar);
  paint();

  function pick(m) {
    if (busy) return;
    const n = picks.get(m.id) || 0;
    const nm = KO.get(m.id) || '';
    if (n >= m.spare) { o.say(`${nm} 한 마리는 남겨 둬요`); return; }
    if (total() >= of.left) { o.say(`하루에 ${MILE.perDay}마리까지 팔 수 있어요`); return; }
    o.say('');
    picks.set(m.id, n + 1);
    paint();
  }

  function paint() {
    for (const [id, c] of cells) {
      const n = picks.get(id) || 0;
      c.b.classList.toggle('on', n > 0);
      c.n.hidden = !n;
      c.n.textContent = n ? `${n}마리` : '';
    }
    const t = total();
    names.textContent = t ? `${[...picks].map(([id, n]) => `${KO.get(id)}${n > 1 ? ` ${n}마리` : ''}`).join(' · ')} — 판 포켓몬은 되돌릴 수 없어요` : '팔 포켓몬을 눌러서 골라요';
    reset.disabled = busy || !t;
    sell.disabled = busy || !t;
    sell.textContent = busy ? '파는 중…' : t ? `팔고 💳 ${t} 받기` : '팔기';
  }

  async function doSell() {
    if (busy || !total()) return;
    busy = true;
    paint();
    let r = { ok: false };
    try { r = await mileSell({ day: todayKey(), picks: Object.fromEntries(picks) }); } finally { busy = false; } // 날은 누를 때마다 — 켜 둔 채 자정을 넘겨도 오늘 몫으로 (Codex 386차)
    if (!wrap.isConnected) { o.onLate(r.ok ? r.n : 0); return; } // 그 사이 상점을 닫았거나 돌아갔다 — 판 것은 저장됐다
    if (!r.ok) {
      o.say(r.why === 'have' ? `${KO.get(r.id) || '그 포켓몬'}의 수가 바뀌었어요 — 다시 골라요` : r.why === 'limit' ? `하루에 ${MILE.perDay}마리까지 팔 수 있어요` : '저장을 못 했어요 — 한 번 더 눌러요');
      if (r.why === 'have' || r.why === 'limit') renderMile(box, o); else paint();
      return;
    }
    unlock();
    sfx.ding();
    o.onSold(r.n);
  }
}
