// 🛒 상점(💰 코인으로 🎀 장식·🎨 염색약·🧪 물약 사기) + 포켓몬 상세(❤️ HP·물약·🤝 파트너·장식 장착·염색) 모달
// 도감(pokedex.js)과 플레이어 파트너 칩에서 연다. 코인·가방·꾸밈·HP 상태는 xp.js 프로필, 카탈로그는 items.js
// 상태가 바뀌면 onChange(monId) 콜백 + document 'shincoach:profilechange' 이벤트 (플레이어 칩·도감이 각자 갱신)
import { renderMile } from './mileview.js'; // 💳 마일리지 (v495)
import { GEAR, DYE, POTION, CALL_PAL, MOM_HAND, MILE, HP, KEYSTONE, MEGASTONE, MUSHROOM, SOUP_MUSHROOMS, SHOP_BALLS, CATCH_SHOP, STONE_SHOP, STONES, SHINY_STONE, EXTENDERS, itemById, canBuy, priceText, setFigure, ENGLISH_STONE_HOW } from './items.js';
import { getProfileSnapshot, inventory, coins, itemCount, buyEgg, eggFor, getLook, equipGear, applyDye, caughtCount, haveCount, takenCount, monLv, growInfo, levelUpMon, candyLevelUpMon, evolveMon, rarityOf, shownRarity, rarityAskOf, askRarity, RARITY, RARITY_PARA, getPartner, setPartner, hpOf, usePotion, setGearPos, hasKeystone, hasMegaStone, hasGmax, equipMega, makeSoup, useShinyStone, shinyLeft, undoShiny, fusedCount, fledCount } from './xp.js';
import { formsOf, gmaxWord, formUrl, ensureForm, ensureShiny, subjectOf, ROSTER, forSubject, characterUrl, forHole, isLegendary, isTrueBase, ZYG_FORMS } from './pokemon.js';
import { buyItemWhy, hasZRing } from './xp.js'; // ⚡ Z크리스탈 만들기(한 번만 — 이미 있으면 까닭 'owned') · 💍 Z링 (Z 판)
import { Z_TYPE, zTypeId, zSigOf, zMoveOf } from './ztera.js'; // ⚡ Z기술 표 (순수 — 아무것도 import하지 않음)
import { hasTeraOrb, setTeraType } from './xp.js'; // 💎 🔮 테라스탈오브 · 테라스탈타입 바꾸기 (테라 판)
import { teraChoices, teraChanged, TERA_KO, TERA_SHARDS, TERA_SHARD_ID, STELLAR } from './tera.js'; // 💎 (순수)
import { typesOf } from './journey.js'; // 💎 원래 타입 (자기 타입끼리는 공짜)
import { TYPE_COLOR, TYPE_DARK_TEXT } from './gamesort.js'; // 💎 타입 색 (🔀 타입 나누기와 같은 색)
import { typeOf, MOVES } from './battle.js'; // ⚡ 그 포켓몬의 배틀 기술 타입 = 쓸 수 있는 범용 Z (battle → catch → shop 고리는 함수 안에서만 써서 괜찮다)
import { zygMap, zygForm } from './xp.js';
import { ZYG_ID, STEP as ZYG_STEP, CELL_MAX, zygFormOf, zygFormOpen, zygPerfect } from './zygarde.js'; // 🟢 지가르데 모습 칸 (v352)
import { pickHatch, eggProgress } from './egg.js';
import { animUrl, ensureAnim } from './sprite.js'; // 🕺 움직이는 도트 그림
import { costBetween, baseOf, lvMarkCrossed, lvMarksOf } from './evolve.js';
import { showEvolve } from './evolveshow.js';
import { sfx, unlock } from './sfx.js';

const $ = (id) => document.getElementById(id);
let onChange = null; // (monId|null) 코인·꾸밈이 바뀌면 도감이 그 자리만 다시 그리도록
let mon = null;      // 상세 모달에 열린 포켓몬 { id, ko, url }
let gearDrag = null; // 🎀 끌고 있는 장식 { move, up, g } — 손 뗀 이벤트를 놓쳐도 정리할 수 있게 들고 있는다
let unshinyArm = null; // ⚪ 이로치 빼기 첫 번째 누름 { id, at } — 5초 안에 한 번 더 눌러야 뺀다

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function initShop(ctx) {
  onChange = (ctx && ctx.onChange) || null;
  // 🛒 볼 상점에서 사는 중(저장 중)에는 아이가 닫지 못한다 — 닫히면 산 볼이 안 골라지고 "샀어요"도 안 보였다 (Codex 28차 #3).
  //    저장이 끝나면 buy()가 알아서 닫고 잡기 화면으로 돌아간다
  const userClose = () => { if (ballCtx && ballCtx.busy) return; closeShop(); };
  $('shop-close').addEventListener('click', userClose);
  $('shop').addEventListener('click', (e) => { if (e.target === $('shop')) userClose(); }); // 바깥을 누르면 닫힘
  $('mon-close').addEventListener('click', closeMon);
  $('mon').addEventListener('click', (e) => { if (e.target === $('mon')) closeMon(); });
  $('mon-to-shop').addEventListener('click', () => { closeMon(); openShop(); });
  $('mon-partner').addEventListener('click', () => {
    if (!mon) return;
    const m = mon; // 저장 사이 창을 닫거나 다른 포켓몬을 열어도 (v394)
    setPartner(m.id).then((ok) => change(ok, `🤝 ${m.ko}${josaIga(m.ko)} 파트너가 됐어요!`, m));
  });
  const sb = $('mon-shiny');
  if (sb) sb.addEventListener('click', async () => {
    if (!mon || mon.caught === false) return;
    sb.disabled = true;
    const id = mon.id;
    const r = await useShinyStone(id); // 트랜잭션: 이로치 횟수 1번 + shiny 표시 (두 창이 같은 횟수를 둘 다 못 쓴다)
    if (!mon || mon.id !== id) return;
    if (!r.ok) { renderMon(r.why === 'already' ? '✨ 이미 이로치예요' : r.why === 'item' ? '🌈 이로치 횟수가 없어요 — 🛒 스톤 상점에서 이로치의 스톤을 (하나에 3번)' : '저장을 못 했어요 — 한 번 더'); return; }
    unshinyArm = null;
    renderMon('🌈 이로치가 됐어요! 그림을 받아 오는 중…', true);
    notify(id);
    await Promise.race([ensureShiny(id), new Promise((res) => setTimeout(res, 8000))]); // 그림은 지금 받는다 (못 받으면 일반 그림 + ✨)
    if (!mon || mon.id !== id) return;
    const left = shinyLeft();
    renderMon(`✨ ${mon.ko}${josaIga(mon.ko)} 이로치가 됐어요! 도감·잡기·퍼즐·배틀 어디서나 이 모습이에요 · 🌈 ${left ? `남은 횟수 ${left}번` : '이로치의 스톤을 다 썼어요'}`, true);
    notify(id);
  });
  // 화면이 꺼지거나 다른 앱으로 넘어가면 손 뗀 이벤트가 안 온다 → 끌고 있던 장식을 여기서 놓는다
  document.addEventListener('visibilitychange', () => { if (document.hidden) endGearDrag(); });
  window.addEventListener('blur', endGearDrag);
}

function notify(id) {
  if (onChange) onChange(id);
  document.dispatchEvent(new CustomEvent('shincoach:profilechange', { detail: { id } }));
}

/** 받침에 따라 이/가 */
function josaIga(word) {
  const code = String(word || '').slice(-1).charCodeAt(0) - 0xAC00;
  if (code < 0 || code > 11171) return '가';
  return code % 28 === 0 ? '가' : '이';
}

// ───────────────────── 🛒 상점 ─────────────────────

/**
 * 🛒 볼 상점 — 잡기 화면에서 연 상점 (2026-10-04, 진우 요청). 있으면 볼만 보여 주고,
 * 사면 상점이 닫히며 onBought(id) → 잡기 화면이 그 볼을 골라 둔다. 안 사고 닫으면 onClose()
 * @type {{balls:true, onBought?:(id:string)=>void, onClose?:()=>void, busy?:boolean}|null}
 */
let ballCtx = null;

/** 상점 열기 — opts.balls면 🛒 볼 상점 (잡기 화면에서). 다른 곳에서 열면 늘 전체 상점 */
export function openShop(opts) {
  ballCtx = opts && opts.balls ? opts : null;
  $('shop-title').textContent = ballCtx ? '🛒 볼 상점' : '🛒 상점';
  renderShop('');
  $('shop').hidden = false;
}

export function closeShop() {
  $('shop').hidden = true;
  const ctx = ballCtx;
  ballCtx = null;
  if (ctx && ctx.onClose) ctx.onClose();
}

export function isShopOpen() {
  return !$('shop').hidden || !$('mon').hidden;
}

/** 지금 열린 상점이 잡기 화면의 🛒 볼 상점인가 — 잡기 화면이 닫힐 때 같이 닫으려고 */
export function isBallShopOpen() {
  return !!ballCtx && !$('shop').hidden;
}

function renderShop(msg, boughtId) {
  $('shop-coins').textContent = `💰 ${coins()} · ${STONES.map((s) => `${s.emoji}${itemCount(s.id)}`).join(' ')}`;
  $('shop-msg').textContent = msg || '';
  const list = $('shop-list');
  list.innerHTML = '';
  if (ballCtx) {
    list.appendChild(shopSection('🔴 몬스터볼', '사면 바로 잡기 화면으로 돌아가서 그 볼로 던져요 — 🔵 슈퍼볼 1.5배 · 🟡 하이퍼볼 2배 · 🟣 마스터볼은 반드시 잡혀요 · ⚪ 비스트볼은 🌌 울트라비스트에게만 잘 들어요', CATCH_SHOP, boughtId));
    return;
  }
  list.appendChild(shopSection('🧤 스톤 상점', `코인 + 스톤으로만 살 수 있어요. 🔷 수학스톤은 수학 개념을 통과하면, 🔶 영어스톤은 ${ENGLISH_STONE_HOW} 생겨요 — 🧭 레이더: 다음 수학 잡기에 희귀 이상 포켓몬이 한 마리 나와요`, STONE_SHOP, boughtId));
  // ⏳ 시간 연장권 (2026-10-01, 진우 요청) — 스톤 상점 바로 밑에. 쓰는 곳은 잠금 화면·남은 시간 칩
  list.appendChild(shopSection('⏳ 시간 연장권', '하루 공부 시간이 다 됐을 때 15분 더 할 수 있어요. 잠금 화면이나 ⏳ 남은 시간을 눌러서 써요 — 과목마다 하루에 쓸 수 있는 개수가 정해져 있어요. 🔷 수학스톤이 들어요', EXTENDERS, boughtId));
  list.appendChild(shopSection('🎀 장식', '포켓몬 머리에 씌워요. 한 번 사면 계속 내 것 — 다른 포켓몬에게 옮길 수도 있어요', GEAR, boughtId));
  list.appendChild(shopSection('🎨 염색약', '포켓몬 색을 바꿔요. 한 번 쓰면 없어지고, 원래 색으로 돌아가는 건 공짜', DYE, boughtId));
  list.appendChild(shopSection('🧪 물약', '파트너 HP를 채워요. 퍼즐 정답을 그냥 보거나 따라 말하기를 넘기거나 하루 빠지면 HP가 깎여요', POTION, boughtId));
  // 📣 동료 부르기 (v324) — 배틀 소모품. 물약 칸 바로 밑에
  list.appendChild(shopSection('⚔️ 배틀', '📣 동료 부르기 — 내 포켓몬 HP가 30 이하일 때 눌러요. 레벨이 같은 동료가 달려와 대신 맞아 주고, 내가 맞히면(영어는 잘 말하면) 함께 공격해요. 같은 레벨이 없으면 레벨이 가장 가까운 동료가 와요 (한 배틀에 한 번 · 동료는 져도 패배가 안 늘어요)', [CALL_PAL], boughtId));
  list.appendChild(mileSection(boughtId)); // 💳 마일리지 · ✋ 엄마 손바닥 (v495)
  list.appendChild(shopSection('🔴 몬스터볼', '등급이 올라갈수록 잡기 쉬워요. 던지면 없어져요 — 🔵 슈퍼볼 1.5배 · 🟡 하이퍼볼 2배 · 🟣 마스터볼은 반드시 잡혀요 (🌟 황금 볼은 🔁 복습으로만)', SHOP_BALLS, boughtId));
  list.appendChild(aquaSection());
  list.appendChild(shopSection('⭐ 메가진화', '🔑 키스톤은 한 번만 사면 계속 쓰고, 💠 메가스톤은 포켓몬에게 끼워요. 배틀에서 한 마리만 메가진화할 수 있어요 (🍄 거다이맥스는 살 수 없고 학습으로 모아요)', [KEYSTONE, MEGASTONE], boughtId));
}

/** 💳 마일리지 칸 (v495) — ✋ 엄마 손바닥은 마일리지로만 · 「포켓몬 팔아서 모으기」로 파는 화면(mileview)이 이 창 안에 열린다 */
function mileSection(boughtId) {
  const sec = shopSection('💳 마일리지', '여러 마리 있는 ⭐ 흔함·⭐⭐ 보통 포켓몬을 팔면 마일리지가 모여요. ✋ 엄마 손바닥 — 배틀에서 내 포켓몬 HP가 0이 되면 저절로 나타나 등짝을 짝! HP 60으로 다시 일어나요 (한 배틀에 한 번)', [MOM_HAND], boughtId);
  const row = el('div', 'ml-open');
  row.appendChild(el('b', 'ml-have', `${MILE.emoji} ${MILE.ko} ${itemCount(MILE.id)}`));
  const b = el('button', 'btn btn-primary', '🐾 포켓몬 팔아서 모으기');
  b.type = 'button';
  b.id = 'shop-mile';
  b.addEventListener('click', openMile);
  row.appendChild(b);
  sec.insertBefore(row, sec.querySelector('.shop-grid'));
  return sec;
}
function openMile() {
  const say = (t) => { $('shop-msg').textContent = t; };
  say('');
  $('shop-list').parentElement.scrollTop = 0; // 스크롤은 창(.modal-card)이 한다
  const back = (msg) => { renderShop(msg || ''); const t = $('shop-mile'); if (t && t.scrollIntoView) t.scrollIntoView({ block: 'center' }); };
  // 파는 중에 나갔거나 다시 열었으면 — 지금 보이는 상점·파는 화면만 새로 (볼 상점은 마일리지가 안 보여 그대로)
  const got = (n) => (n ? `💳 마일리지 +${n}! 지금 ${itemCount(MILE.id)}이에요` : '');
  const late = (n) => { if (n) notify(null); if ($('shop').hidden || ballCtx) return; if ($('shop-list').querySelector('.ml')) { openMile(); say(got(n)); } else renderShop(got(n)); };
  renderMile($('shop-list'), { say, onLate: late, onBack: () => back(), onSold: (n) => { notify(null); back(got(n)); } });
}

/** 🐠 꾸미기 가게로 가는 단추 (v399) — 장식과 수조 단계는 아쿠아리움 안 가게에서 판다 */
function aquaSection() {
  const sec = el('div');
  sec.appendChild(el('div', 'shop-section-title', '🐠 아쿠아리움 꾸미기'));
  sec.appendChild(el('div', 'shop-section-sub', '산호와 침몰선 같은 장식, 수조 단계는 꾸미기 가게에서 사요.'));
  const b = el('button', 'btn', '🛒 꾸미기 가게 가기');
  b.type = 'button';
  b.addEventListener('click', () => { closeShop(); import('./aquaview.js').then((m) => m.openAqua({ tab: 'shop' })).catch(() => {}); });
  sec.appendChild(b);
  return sec;
}

function shopSection(title, sub, items, boughtId) {
  const sec = el('div');
  sec.appendChild(el('div', 'shop-section-title', title));
  sec.appendChild(el('div', 'shop-section-sub', sub));
  const grid = el('div', 'shop-grid');
  for (const it of items) {
    const btn = el('button', 'shop-item' + (it.id === boughtId ? ' bought' : ''));
    btn.type = 'button';
    btn.appendChild(el('span', 'em', it.emoji));
    btn.appendChild(el('span', 'nm', it.ko));
    btn.appendChild(el('span', 'pr', priceText(it)));
    const n = itemCount(it.id);
    if (it.id === SHINY_STONE.id) { const left = shinyLeft(); if (left > 0) btn.appendChild(el('span', 'own', `남은 ${left}번`)); } // 🌈 스톤 하나 = 3번 — 개수보다 횟수가 아이에게 맞는 말
    else if (n > 0 && !it.once) btn.appendChild(el('span', 'own', `가방에 ${n}개`)); // ⚡ 한 번만 사는 것은 아래 「이미 있어요」만
    const { ok, short, shortStones } = canBuy(it.id, coins(), inventory());
    const brooding = it.kind === 'egg' ? eggFor(it.subject) : null; // 🥚 품는 알이 있으면 부화할 때까지 또 못 산다
    if (it.once && n > 0) {
      btn.disabled = true; // ⚡ 💍 Z링처럼 한 번만 사는 것 — 이미 있으면 (Z 판)
      btn.appendChild(el('span', 'own', '이미 있어요'));
    } else if (brooding) {
      btn.disabled = true;
      const pg = eggProgress(brooding);
      btn.appendChild(el('span', 'own', `품는 중 ${pg.done}/${pg.need}일`));
    } else if (!ok) {
      btn.disabled = true;
      const parts = [short > 0 ? `💰${short}` : '', ...(shortStones || []).map((s) => `${s.emoji}${s.n}`)].filter(Boolean);
      btn.appendChild(el('span', 'short', `${parts.join(' + ')} 더 모으면`));
    }
    btn.addEventListener('click', () => buy(it.id));
    grid.appendChild(btn);
  }
  sec.appendChild(grid);
  return sec;
}

async function buy(id) {
  const it = itemById(id);
  if (it && it.kind === 'egg') {
    // 🥚 알: 목표(희귀)와 부화할 시작형을 **살 때** 정해 저장한다 — 재시도·복구로 바뀌지 않게
    // 🐣 알은 **시작형**으로 부화한다 (원작대로 — 진우 지적 2026-09-27) · 전설은 목표에서 뺀다 (원작에서 알을 낳지 않는다)
    // 🌌 울트라비스트는 알에서 **절대** 안 나온다 — 울트라홀이 열린 뒤에도. ⚪ 비스트볼로 잡는 것이
    //    울트라비스트의 전부인데, 알이 공짜로 주면 그 규칙이 통째로 무의미해진다 (Codex 11차 #2)
    const pick = pickHatch(forHole(forSubject(ROSTER, it.subject), false), rarityOf, getProfileSnapshot().caught, { baseOf, isLegendary, isTrueBase });
    const r = await buyEgg(it, pick);
    if (!r.ok) { renderShop(r.why === 'active' ? '🥚 이미 품는 알이 있어요 — 부화하면 또 살 수 있어요' : '💰 코인이나 🧤 스톤이 조금 모자라요. 배우고 다시 와요!'); return; }
    unlock();
    sfx.ding();
    renderShop(`🥚 ${it.ko}${josaEul(it.ko)} 샀어요! ${it.hint} (산 뒤에 완주한 날부터 세요 — 오늘 벌써 완주했으면 내일부터)`, id);
    notify(null);
    return;
  }
  // 🛒 볼 상점: 사면 상점이 바로 닫히므로, 저장이 끝나기 전에 또 누른 것은 산 줄도 모르고 또 낸다 → 하나씩만
  const ctx = ballCtx;
  if (ctx && ctx.busy) return;
  if (ctx) { ctx.busy = true; $('shop-msg').textContent = `🛒 ${it ? it.ko : ''} 사는 중…`; }
  // 살 수 있는지는 저장소에서 판정한다 (두 창에서 같은 코인으로 두 번 사지 못하게)
  let ok = false;
  let why = '';
  try { const r = it ? await buyItemWhy(id) : { ok: false }; ok = r.ok; why = r.why || ''; } finally { if (ctx) ctx.busy = false; }
  if (!ok && why === 'owned') { renderShop(`${it.emoji} ${it.ko}${josaIga(it.ko)} 벌써 가방에 있어요 — 하나면 돼요`); return; } // ⚡ 한 번만 사는 것 (다른 창에서 먼저 샀을 때도)
  if (!ok && it && it.stones && it.stones[MILE.id]) { renderShop('💳 마일리지가 조금 모자라요 — 포켓몬을 팔면 모여요'); return; } // v495
  if (!ok) { renderShop(it && it.stones ? '💰 코인이나 🧤 스톤이 조금 모자라요. 배우고 다시 와요!' : '💰 코인이 조금 모자라요. 문장을 더 배우고 다시 와요!'); return; }
  unlock();
  sfx.ding();
  if (ctx && ctx === ballCtx && it.kind === 'ball') {
    // 산 볼을 들고 잡기 화면으로 — 거기서 그 볼이 골라져 있다
    ballCtx = null;
    $('shop').hidden = true;
    notify(null);
    if (ctx.onBought) ctx.onBought(id);
    return;
  }
  if (it.id === 'teraorb') ensureForm(1024, 'stellar').catch(() => null); // 💎 테라파고스 스텔라폼 (테라 판 — 못 받으면 배틀에서 3초 다시)
  const hint = it.hint || (it.kind === 'gear' ? '🎒 내 포켓몬을 눌러 씌워 주세요' : it.kind === 'dye' ? '🎒 내 포켓몬을 눌러 색을 바꿔 주세요' : it.kind === 'ball' ? '🎯 잡기 화면에서 고를 수 있어요' : it.kind === 'mega' ? '🎒 내 포켓몬을 눌러 끼워 주세요' : '❤️ 파트너를 눌러 먹여 주세요'); // 물건마다 카탈로그의 hint가 우선
  renderShop(`${it.emoji} ${it.ko}${josaEul(it.ko)} 샀어요! ${hint}`, id);
  notify(null);
}

/** 받침에 따라 을/를 */
function josaEun(word) {
  const code = String(word || '').slice(-1).charCodeAt(0) - 0xAC00;
  if (code < 0 || code > 11171) return '는';
  return code % 28 === 0 ? '는' : '은';
}

function josaEul(word) {
  const code = String(word || '').slice(-1).charCodeAt(0) - 0xAC00;
  if (code < 0 || code > 11171) return '를';
  return code % 28 === 0 ? '를' : '을';
}

// ───────────────────── 포켓몬 상세: 장식·염색 ─────────────────────

/** 잡은 포켓몬 상세 열기. m = { id, ko, url } (url 없으면 그림 없이) */
export function openMon(m) {
  mon = m;
  teraAsk = null; // 💎 지난번에 연 「한 번 더」·18칸은 새로 열 때 지운다 (Codex 262차)
  teraPickOpen = null;
  renderMon('');
  $('mon').hidden = false;
}

export function closeMon() {
  $('mon').hidden = true;
  teraAsk = null;
  teraPickOpen = null;
  mon = null;
}

/**
 * 🎀 장식을 끌어서 원하는 자리에 놓기.
 * 그림에서 머리를 자동으로 찾지만 포켓몬에 따라 손·등에 얹히기도 한다 — 그럴 때 아이가 직접 옮긴다.
 * 놓는 순간 그 포켓몬의 자리로 저장되고, 퍼즐·잡기·도감 어디서나 그 자리에 붙는다.
 */
function enableGearDrag() {
  const fig = $('mon-figure');
  const g = fig.querySelector('.mon-gear');
  const hint = $('mon-drag-hint');
  if (!g) { hint.hidden = true; return; }
  hint.hidden = false;
  hint.textContent = '🎀 장식을 끌어서 원하는 자리에 놓아 보세요';
  if (g.dataset.drag === '1') return; // 리스너 중복 방지
  g.dataset.drag = '1';

  g.addEventListener('pointerdown', (e) => {
    if (!mon) return;
    // 앞선 드래그가 끝나지 못하고 남아 있으면 먼저 정리한다.
    // 화면이 꺼지거나 다른 앱으로 넘어가면 안드로이드는 pointerup을 안 준다 →
    // 남은 리스너가 이후 모든 손가락 움직임을 장식에 따라붙게 만들고 스크롤도 막는다 (퍼즐과 같은 원인)
    endGearDrag();
    e.preventDefault();
    e.stopPropagation();
    const rect = fig.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    g.classList.add('dragging', 'placed');
    const clamp = (v) => Math.min(0.98, Math.max(0.02, v));
    const put = (ev) => {
      const x = clamp((ev.clientX - rect.left) / rect.width);
      const y = clamp((ev.clientY - rect.top) / rect.height);
      g.style.left = `${x * 100}%`;
      g.style.top = `${y * 100}%`;
      return { x, y };
    };
    let last = put(e);
    const move = (ev) => { ev.preventDefault(); last = put(ev); };
    const up = () => {
      endGearDrag();
      setGearPos(mon.id, last);
      hint.textContent = '✅ 여기에 놓았어요 (다시 끌어서 바꿀 수 있어요)';
      if (onChange) onChange(mon.id);
    };
    // 포인터 캡처 대신 document 리스너 — 퍼즐에서 캡처가 풀리는 문제를 겪었다
    gearDrag = { move, up, g };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  });
}

/** 끌고 있던 장식 정리 — 놓았을 때·화면이 꺼졌을 때·다음에 다시 잡을 때 모두 여기로 */
function endGearDrag() {
  const d = gearDrag;
  if (!d) return;
  gearDrag = null;
  document.removeEventListener('pointermove', d.move);
  document.removeEventListener('pointerup', d.up);
  document.removeEventListener('pointercancel', d.up);
  d.g.classList.remove('dragging');
}

const shinyRetry = new Set(); // 받는 중인 포켓몬 id (겹쳐 받지 않게)
async function retryShinyArt(id) {
  if (shinyRetry.has(id)) return;
  shinyRetry.add(id);
  try {
    const url = await ensureShiny(id);
    if (url && mon && mon.id === id) renderMon('✨ 이로치 색 그림을 받았어요!');
    if (url) notify(id); // 도감 칸도 새로 (다른 화면은 다음에 그릴 때 getLook이 알아서)
  } catch { /* 다음에 열 때 또 */ } finally { shinyRetry.delete(id); }
}

/**
 * ⭐ 변신 그림 다시 받기 — 끼울 때 한 번만 받으므로 그때 인터넷이 안 되면 영영 없었다.
 * 그 상태로 배틀에서 변신하면 **모습이 안 바뀌어** 아이가 "아무 일도 안 일어났다"고 느낀다
 * (진우 신고 2026-09-25). 🌈 이로치와 같은 방식으로, 팝업을 열 때마다 없는 것을 다시 받아 본다.
 */
const dotRetry = new Set();
/** 🕺 움직이는 도트를 아직 안 받았으면 받아서 다시 그린다 (없으면 그냥 안 보인다 — 조용히) */
function fetchDot(id) {
  if (dotRetry.has(id)) return;
  dotRetry.add(id);
  ensureAnim(id)
    .then((u) => { if (u && mon && mon.id === id) renderMon(''); })
    .catch(() => {})
    .finally(() => dotRetry.delete(id));
}

const formRetry = new Set();
async function retryFormArt(id, kind, doneMsg) {
  const key = `${id}:${kind}`;
  if (formRetry.has(key)) return;
  formRetry.add(key);
  try {
    const url = await ensureForm(id, kind);
    if (url && mon && mon.id === id) renderMon(doneMsg || (kind === 'mega' ? '💠 메가진화 모습 그림을 받았어요!' : `🍲 ${gmaxWord(id)} 모습 그림을 받았어요!`));
  } catch { /* 다음에 열 때 또 */ } finally { formRetry.delete(key); }
}

function renderMon(msg, pop) {
  if (!mon) return;
  const look = getLook(mon.id);
  const r = shownRarity(mon.id); // 보여 주는 등급 — ⏳ 패러독스로 옮긴 포켓몬은 ⏳ (셈은 rarityOf · v424)
  const isPartner = getPartner() === mon.id;
  const got = mon.caught !== false; // 아직 못 잡은 포켓몬은 등급만 손댈 수 있다
  $('mon-title').textContent = got ? (isPartner ? '🤝 ' : '') + mon.ko : '???';
  $('mon-sub').textContent = got
    // 🔒 보유가 0인 까닭이 둘이다 — 진화로 보냈거나, 아빠가 데려갔거나. 아이가 헷갈리지 않게 갈라서 적는다
    ? `${RARITY[r].stars} ${RARITY[r].label} · Lv${monLv(mon.id)} · ${haveCount(mon.id) > 0 ? `데리고 있어요 ×${haveCount(mon.id)}` : (fusedCount(mon.id) > 0 ? '🔀 퓨전에 들어가 있어요 — 🏪 5일장에서 나누면 돌아와요' : takenCount(mon.id) > 0 ? '🔒 아빠가 데려갔어요 — 다시 잡으면 돌아와요' : fledCount(mon.id) > 0 ? '💨 배틀에서 져서 떠났어요 — 다시 잡으면 돌아와요' : '🧬 진화로 보냈어요')}`
      + (caughtCount(mon.id) > haveCount(mon.id) ? ` (도감 ×${caughtCount(mon.id)})` : '')
      + (look.hp === 0 ? ' · 😴 쉬는 중 — 물약을 먹여 주세요' : isPartner ? ' · 파트너' : '')
    : `${RARITY[r].stars} ${RARITY[r].label} · 아직 못 잡았어요${{ math: ' · 🔢 수학에서 만나요', korean: ' · 📚 국어에서 만나요', nonsul: ' · 🖊️ 논술에서 만나요', letter: ' · 📮 편지에서 친구가 돼요', music: ' · 🎹 음악에서 만나요' }[subjectOf(mon.id)] || ' · 🎤 영어 퍼즐에서 만나요'}`;
  const fig = $('mon-figure');
  setFigure(fig, mon.url || '', got ? look : null);
  fig.classList.toggle('unknown', !got); // 실루엣 (도감과 같은 모습)
  // 잡기 전에는 HP·장식·염색·파트너가 의미 없다 → 등급만 보여준다.
  // 🧬 진화로 다 보낸 모습도 마찬가지다 — 도감 칸은 남지만 **지금 없는 포켓몬**이라 꾸미거나 파트너로 삼을 수 없다
  // (Codex 10차 #4: 안 막으면 사라진 종에 🌈 500코인을 태우거나 파트너로 지정할 수 있다)
  const here = got && haveCount(mon.id) > 0;
  $('mon-hp-section').hidden = !here;
  for (const id of ['mon-gear', 'mon-dye']) {
    const sec = $(id).closest('.mon-section');
    if (sec) sec.hidden = !here;
  }
  $('mon-partner').hidden = !here;
  // 🕺 크게 볼 때는 움직이는 도트도 같이 (도감 칸 311개를 전부 움직이면 구형 태블릿이 버겁다 — 아버님 결정)
  const dot = $('mon-dot');
  if (dot) {
    const u = got ? animUrl(mon.id) : null;
    dot.hidden = !u;
    if (u && dot.getAttribute('src') !== u) dot.src = u;
    if (got && !u) fetchDot(mon.id);
  }
  enableGearDrag();
  fig.classList.remove('pop');
  if (pop) { void fig.offsetWidth; fig.classList.add('pop'); }
  $('mon-msg').textContent = msg || '';

  // ❤️ HP 바 + 🧪 물약 (가방에 있는 것만, 가득이면 못 먹임)
  const hp = hpOf(mon.id);
  const hpText = $('mon-hp-text');
  hpText.textContent = hp === 0 ? '😴 0 / ' + HP.max : `${hp} / ${HP.max}`;
  hpText.classList.toggle('tired', hp === 0);
  const fill = $('mon-hp-fill');
  fill.style.width = `${Math.round((hp / HP.max) * 100)}%`;
  fill.classList.toggle('low', hp > 0 && hp <= 30);
  const potBox = $('mon-potion');
  potBox.innerHTML = '';
  let anyPotion = false;
  for (const pt of POTION) {
    const n = itemCount(pt.id);
    if (!n) continue;
    anyPotion = true;
    const btn = option(pt.emoji, pt.ko, `가방 ${n}개 · +${pt.heal}`, false, '', () => {
      const r = usePotion(mon.id, pt.id);
      change(r.ok, r.from === 0 ? `${pt.emoji} ${mon.ko}${josaIga(mon.ko)} 기운을 차렸어요! ❤️ ${r.to}` : `${pt.emoji} ❤️ ${r.from} → ${r.to}`);
    });
    if (hp >= HP.max) btn.disabled = true;
    potBox.appendChild(btn);
  }
  if (!anyPotion) potBox.appendChild(el('span', 'mon-empty', hp >= HP.max ? 'HP가 가득해요' : '가방에 물약이 없어요 — 🛒 상점에서 사 보세요 (💰10)'));
  else if (hp >= HP.max) potBox.appendChild(el('span', 'mon-empty', 'HP가 가득해서 지금은 안 먹여도 돼요'));
  renderGrow();
  renderForms();

  // ⭐ 등급: 아이가 생각하는 등급을 고르면 아빠에게 신청이 간다 (바로 바뀌지는 않는다)
  const asked = rarityAskOf(mon.id);
  $('mon-rarity-now').textContent = `${RARITY[r].stars} ${RARITY[r].label}`;
  const rb = $('mon-rarity');
  rb.innerHTML = '';
  // ⏳ 패러독스(v424)도 같은 줄에서 신청 — 패러독스에 든 포켓몬이 ⭐를 고르면 패러독스에서 빼 달라는 신청
  const mark = (x) => (x === RARITY_PARA ? '⏳' : '⭐');
  for (const want of [1, 2, 3, 4, RARITY_PARA]) {
    const info = RARITY[want];
    const btn = option(info.stars, info.label, want === r ? '지금 등급' : (want === asked ? '보낸 신청' : ''), want === r || want === asked, '', () => {
      const now = askRarity(mon.id, want);
      renderMon(now
        ? `${mark(now)} "${mon.ko}은(는) ${RARITY[now].label} 같아요" 라고 아빠에게 보냈어요`
        : '신청을 취소했어요');
    });
    rb.appendChild(btn);
  }
  $('mon-rarity-msg').textContent = asked
    ? `${mark(asked)} ${RARITY[asked].label}(으)로 보내달라고 했어요 — 아빠가 보고 정해 줄 거예요`
    : '등급이 이상하다고 생각하면 눌러서 아빠에게 알려 줄 수 있어요';

  const pb = $('mon-partner');
  pb.textContent = isPartner ? '🤝 지금 파트너예요' : '🤝 파트너로!';
  pb.disabled = isPartner;
  // 🌈 이로치의 스톤 — 가방에 있고 아직 이로치가 아니면 버튼, 이미 이로치면 표시만
  const sb = $('mon-shiny');
  if (sb) {
    const n = shinyLeft(); // 🌈 남은 횟수 — 스톤 하나에 3번 (2026-10-04)
    // 🧬 진화로 보낸 모습에는 쓸 수 없다 (이미 이로치면 '이로치예요' 표시는 남긴다)
    sb.hidden = !got || (!look.shiny && (n < 1 || !here));
    sb.disabled = !!look.shiny;
    sb.textContent = look.shiny ? (look.shinyUrl ? '✨ 이로치예요 — 🎨 칸에서 원래 색으로 되돌릴 수 있어요' : '✨ 이로치예요 — 색 그림을 받는 중…') : `🌈 이로치로! (남은 횟수 ${n}번)`;
    // 이로치인데 그림이 아직 없다(처음 받기 실패·다른 창에서 만듦) → 열 때마다 다시 받아 본다 (Codex 8차 #2)
    if (look.shiny && !look.shinyUrl && got) retryShinyArt(mon.id);
  }

  // 🎀 장식: [없음] [지금 쓰는 것] [가방에 있는 것들]
  const gearBox = $('mon-gear');
  gearBox.innerHTML = '';
  gearBox.appendChild(option('🚫', '없음', '', !look.gear, 'none', () => { setGearPos(mon.id, null); equipGear(mon.id, null).then((ok) => change(ok, '장식을 벗었어요')); }));
  let anyGear = false;
  for (const g of GEAR) {
    const n = itemCount(g.id);
    const on = look.gear === g.id;
    if (!n && !on) continue;
    anyGear = true;
    gearBox.appendChild(option(g.emoji, g.ko, on ? '쓰는 중' : `가방 ${n}개`, on, '', () => {
      if (on) return;
      equipGear(mon.id, g.id).then((ok) => change(ok, `${g.emoji} ${g.ko}${josaEul(g.ko)} 씌웠어요!`));
    }));
  }
  if (!anyGear) gearBox.appendChild(el('span', 'mon-empty', '가방에 장식이 없어요 — 🛒 상점에서 사 보세요'));

  // 🎨 염색: [원래 색] [지금 색] [가방에 있는 염색약] — 🌈 이로치면 못 쓴다 (제 색이 볼거리, 염색약만 없어지는 일이 없게)
  const dyeBox = $('mon-dye');
  dyeBox.innerHTML = '';
  if (look.shiny) {
    // ⚪ 이로치 빼기 (2026-10-04, 진우 요청) — 공짜지만 쓴 횟수는 안 돌아온다. 잘못 누르면 횟수 1번이 날아가니 두 번 눌러야
    const armed = unshinyArm && unshinyArm.id === mon.id && Date.now() - unshinyArm.at < 5000;
    dyeBox.appendChild(option('⚪', armed ? '정말 원래 색으로?' : '원래 색', armed ? '한 번 더 누르면 돼요' : '이로치 빼기', false, 'none', async () => {
      if (!mon) return;
      const id = mon.id;
      if (!(unshinyArm && unshinyArm.id === id && Date.now() - unshinyArm.at < 5000)) {
        unshinyArm = { id, at: Date.now() };
        renderMon(`⚪ 한 번 더 누르면 원래 색으로 돌아가요 — 다시 🌈 이로치로 하려면 횟수 1번이 들어요 (남은 횟수 ${shinyLeft()}번)`);
        return;
      }
      unshinyArm = null;
      const r = await undoShiny(id);
      if (!mon || mon.id !== id) { if (r.ok) notify(id); return; }
      if (!r.ok) { renderMon(r.why === 'not' ? '이미 원래 색이에요' : '저장을 못 했어요 — 한 번 더'); return; }
      unlock();
      sfx.ding();
      renderMon(`⚪ ${mon.ko}${josaIga(mon.ko)} 원래 색으로 돌아왔어요 (🌈 남은 횟수 ${shinyLeft()}번)`, true);
      notify(id);
    }));
    dyeBox.appendChild(el('span', 'mon-empty', '✨ 이로치는 제 색 그대로예요 — 염색약은 다른 포켓몬에게 써요'));
    return; // 염색 칸이 renderMon의 마지막이다
  }
  dyeBox.appendChild(option('⚪', '원래 색', '공짜', !look.dye, 'none', async () => change(await applyDye(mon.id, null), '원래 색으로 돌아왔어요')));
  let anyDye = false;
  for (const d of DYE) {
    const n = itemCount(d.id);
    const on = look.dye === d.id;
    if (!n && !on) continue;
    anyDye = true;
    dyeBox.appendChild(option(d.emoji, d.ko, on ? '지금 색' : `가방 ${n}개`, on, '', async () => {
      if (on) return;
      change(await applyDye(mon.id, d.id), `${d.emoji} ${d.ko}으로 물들였어요! (염색약 하나 씀)`);
    }));
  }
  if (!anyDye) dyeBox.appendChild(el('span', 'mon-empty', '가방에 염색약이 없어요 — 🛒 상점에서 사 보세요'));
}

/**
 * ⭐ 메가진화 · 거다이맥스.
 * 원작 규칙 그대로: 메가는 🔑 키스톤 + 💠 메가스톤, 거다이맥스는 🍄 다이버섯으로 만든 🍲 다이스프.
 * 잡은 포켓몬만 (변신은 내 포켓몬이 하는 것), 변신 그림은 여기서 처음 끼울 때 받아 온다.
 */

/**
 * 🧬 레벨업 · 진화 — 🔷🔶 스톤과 💰 코인으로 키우고, 정해진 레벨이 되면 진화한다.
 *
 * 수학 포켓몬은 🔷 수학스톤, 영어 포켓몬은 🔶 영어스톤, 음악 포켓몬은 🟪 음악스톤(v495)으로만 큰다. 진화하면서 과목이 바뀌는 37마리는
 * 그다음부터 다른 스톤이 필요하다 — 최종 진화까지 가려면 두 과목을 다 해야 한다 (아버님 결정).
 */
function renderGrow() {
  const sec = $('mon-grow-section');
  const got = mon && mon.caught !== false;
  sec.hidden = !got;
  if (!got) return;

  const g = growInfo(mon.id);
  const stone = itemById(g.stone);
  const em = stone ? stone.emoji : '🔷';
  // 스톤을 주는 활동 — 포켓몬이 어디서 잡히는지가 아니라 그 스톤이 어디서 생기는지(🖊️ 논술 포켓몬은 🟩 — 📚 국어에서 받는다, Codex 109차 #2) · 조사까지(수학은 "을")
  const giver = { stone_math: '🔢 수학을', stone_korean: '📚 국어를', stone_english: '🎤 영어를', stone_music: '🎹 음악을' }[g.stone] || '공부를';

  const marks = lvMarksOf(g.lv); // 🎖️ Lv25·50·75·100에 닿은 만큼 (v332)
  $('mon-lv-text').textContent = `Lv${g.lv}${g.lv >= g.max ? ' · 만렙!' : ` / ${g.max}`}${marks ? ` ${'🎖️'.repeat(marks)}` : ''}`;
  $('mon-lv-fill').style.width = `${Math.round((g.lv / g.max) * 100)}%`;

  // ⬆️ 레벨업 버튼 하나 (값은 다음 한 칸 것)
  const box = $('mon-grow');
  box.innerHTML = '';
  if (g.next) {
    const btn = option('⬆️', `Lv${g.next.toLv}로`, `${em}${g.next.stones} · 💰${g.next.coins}`, false, 'mon-grow-btn', () => doLevelUp());
    btn.disabled = !g.canLevel || busy;
    box.appendChild(btn);
    // 🍬 그 종의 사탕이 있으면 사탕으로도 — 스톤·코인 없이, 그 칸의 스톤 개수만큼 (5일장에서 팔 때 받는다, 2026-10-17)
    if (g.candy.have > 0 && g.candy.next) {
      const cb = option('🍬', `Lv${g.candy.next.toLv}로`, `🍬${g.candy.next.candies} · ${mon.ko}의 사탕 ${g.candy.have}개 있어요`, false, 'mon-grow-btn mon-candy-btn', () => doLevelUp(true));
      cb.disabled = !g.candy.ok || busy;
      box.appendChild(cb);
    }
  }
  // 🍬 끝 레벨까지 다 컸는데 그 종의 사탕이 남았으면 알려만 준다 — 스톤·💤로 끝까지 키우면 사탕 단추가 사라지는데
  //    가방 줄엔 🍬×N이 그대로라 어디 갔는지 헷갈린다 (Codex 84차 · 바꿔 주거나 없애지는 않는다)
  if (!g.next && g.candy.have > 0) box.appendChild(el('p', 'mon-empty', `🍬 ${mon.ko}의 사탕 ${g.candy.have}개는 이제 쓸 데가 없어요 (${mon.ko}${josaIga(mon.ko)} Lv${g.lv}까지 다 컸어요)`));
  const msg = $('mon-grow-msg');
  if (g.why === 'none') msg.textContent = fusedCount(mon.id) > 0 ? '지금 데리고 있는 포켓몬이 없어요 (🔀 퓨전에 들어가 있어요 — 🏪 5일장에서 나누면 돌아와요)' : takenCount(mon.id) > 0 ? '지금 데리고 있는 포켓몬이 없어요 (🔒 아빠가 데려갔어요 — 다시 잡으면 돌아와요)' : fledCount(mon.id) > 0 ? '지금 데리고 있는 포켓몬이 없어요 (💨 배틀에서 져서 떠났어요 — 다시 잡으면 돌아와요)' : '지금 데리고 있는 포켓몬이 없어요 (진화로 보냈어요)';
  else if (g.why === 'evolve') msg.textContent = `🧬 Lv${g.cap}까지 키웠어요 — 진화해야 더 클 수 있어요!`;
  else if (!g.next) msg.textContent = '🏆 더 올릴 수 없어요 — 가장 높은 레벨이에요!';
  else if (g.candy.ok && (g.why === 'stone' || g.why === 'coins')) msg.textContent = `🍬 ${mon.ko}의 사탕으로 올릴 수 있어요 — 스톤·코인은 안 들어요`;
  else if (g.why === 'stone') msg.textContent = `${em} ${stone ? stone.ko : '스톤'}이 ${g.next.stones - g.stones}개 더 있어야 해요 — ${giver} 하면 받아요 (지금 ${g.stones}개)`;
  else if (g.why === 'coins') msg.textContent = `💰 코인이 ${g.next.coins - g.coins} 더 있어야 해요 (지금 ${g.coins})`;
  else msg.textContent = `${em} ${stone ? stone.ko : '스톤'} ${g.stones}개 있어요 · ${giver} 하면 더 받아요`;

  // 🧬 진화
  const eb = $('mon-evo');
  const emsg = $('mon-evo-msg');
  eb.innerHTML = '';
  emsg.textContent = '';
  if (!g.evo.length) { emsg.textContent = ''; return; }

  if (!g.ready) {
    const need = g.evoAt - g.lv;
    const left = costBetween(g.lv, g.evoAt);
    emsg.textContent = g.have < 1
      ? '🧬 진화하려면 한 마리를 데리고 있어야 해요'
      : `🧬 Lv${g.evoAt}에서 진화할 수 있어요 — ${need}번 더 올리면 돼요 (${em}${left.stones} · 💰${left.coins})`;
    return;
  }

  const myR = rarityOf(mon.id);
  const myS = shownRarity(mon.id); // 그림은 보여 주는 등급(⏳ 패러독스) · 내려감(evo-down)은 셈 등급으로 (v424)
  for (const e of g.evo) {
    const to = ROSTER.find((r) => r.id === e.to);
    if (!to) continue;
    const toR = rarityOf(e.to);
    const toS = shownRarity(e.to);
    // ⭐ 등급이 내려가는 진화가 있다(윤겔라 ⭐⭐ → 후딘 ⭐, 이브이 → 이브이 진화들). 누르기 전에 보여 준다 (아버님 결정)
    const rar = toS === myS ? RARITY[toS].stars : `${RARITY[myS].stars}→${RARITY[toS].stars}`;
    const sub = [rar, e.orig ? `원래는 ${e.orig}` : ''].filter(Boolean).join(' · ');
    const btn = option('🧬', to.ko, sub, false, 'mon-evo-btn' + (toR < myR ? ' evo-down' : ''), () => doEvolve(e.to));
    btn.disabled = busy;
    eb.appendChild(btn);
  }
  // ⭐ 변신(메가·거다이맥스)은 진화형에 없을 수 있다 — 투자한 것이 묶여 버리니 미리 알려 준다
  const lostForm = formsOf(mon.id) && (hasMegaStone(mon.id) || hasGmax(mon.id)) && g.evo.every((e) => !formsOf(e.to));
  if (lostForm) eb.appendChild(el('p', 'mon-empty warn', '⚠️ 진화하면 ⭐ 변신(메가·거다이맥스)은 쓸 수 없어요 — 지금 모습에만 있는 힘이에요'));
  // 💎 (테라 판) 진화형에 바꾼 기록이 없을 때만 이어받는다(db.evolveRule) — 다 있으면 그 말을 하지 않는다 (Codex 262차)
  const mons = getProfileSnapshot().mons || {};
  const blank = g.evo.filter((e) => !(mons[e.to] && mons[e.to].tera)).length; // 진화형 가운데 바꾼 기록이 없는 것
  if (teraChanged(mon.id, typeOf(mon.id), mons[mon.id]) && blank) eb.appendChild(el('p', 'mon-empty', blank === g.evo.length ? '◆ 바꾼 테라스탈타입은 진화한 포켓몬이 이어받아요' : '◆ 바꾼 테라스탈타입은 진화한 포켓몬에 바꾼 기록이 없으면 이어받아요')); // 갈래 진화 (Codex 263차)
  emsg.textContent = g.evo.length > 1
    ? '🧬 진화할 모습을 골라요 — 한 번 고르면 되돌릴 수 없어요'
    : '🧬 진화할 수 있어요! (데리고 있는 한 마리가 진화해요)';
}

let busy = false; // ⬆️🧬 저장이 끝나기 전에 또 누르지 않게 (두 번 치르는 것을 막는다)

/** @param {boolean} [useCandy] 🍬 그 종의 사탕으로 (스톤·코인 없이) */
async function doLevelUp(useCandy = false) {
  if (!mon || busy) return;
  busy = true;
  renderGrow();
  const id = mon.id;
  const ko = mon.ko;
  let r;
  try {
    r = useCandy ? await candyLevelUpMon(id) : await levelUpMon(id);
  } finally {
    busy = false; // ★ 저장 중 다른 포켓몬을 열어도 그 팝업이 잠긴 채 남지 않게 (Codex 10차 #6)
  }
  if (r && r.ok) notify(id); // 저장은 끝났다 — 지금 어떤 팝업이 열려 있든 도감·칩은 갱신한다
  if (!mon) return;
  if (mon.id !== id) { renderMon(''); return; } // 다른 포켓몬을 열었다면 그 화면만 다시 그린다
  if (r && r.ok) {
    sfx.ding();
    unlock();
    const g = growInfo(id);
    const mark = useCandy ? `🍬 ${ko}의 사탕 ${r.candies}개로 ` : '⬆️ ';
    const medal = lvMarkCrossed(r.from, r.to); // 🎖️ Lv25·50·75·100에 닿았다 (v332)
    if (medal) sfx.success();
    renderMon(g.ready ? `${mark}Lv${r.to}! 🧬 이제 진화할 수 있어요!` : `${mark}Lv${r.from} → Lv${r.to}!${medal ? ` 🎖️ Lv${medal} 축하해요!` : ''}`, true);
  } else {
    const why = r && r.why;
    renderMon(why === 'cost' ? '앗, 스톤이나 코인이 모자라요'
      : why === 'candy' ? `앗, ${ko}의 사탕이 모자라요`
      : why === 'max' ? '이미 가장 높은 레벨이에요'
      : why === 'evolve' ? '🧬 진화해야 더 클 수 있어요'
      : why === 'caught' ? '지금 데리고 있는 포켓몬이 없어요'
      : '지금은 올릴 수 없어요');
  }
}

async function doEvolve(toId) {
  if (!mon || busy) return;
  const from = mon.id;
  const fromKo = mon.ko;
  const fromUrl = mon.url;
  const to = ROSTER.find((r) => r.id === toId);
  if (!to) return;
  busy = true;
  renderGrow();
  let r;
  try {
    r = await evolveMon(from, toId);
  } finally {
    busy = false;
  }
  if (!r || !r.ok) {
    if (mon && mon.id === from) {
      renderMon(r && r.why === 'level' ? '아직 레벨이 모자라요' : r && r.why === 'none' ? '데리고 있는 포켓몬이 없어요' : '지금은 진화할 수 없어요');
    }
    return;
  }
  notify(null); // 도감 전체가 바뀐다 (한 마리가 옮겨 갔다) — 팝업을 닫았어도 갱신한다
  // ✨ 연출 — 끝날 때까지 기다렸다가 팝업을 **새 모습**으로 (꼬부기 창에 어니부기 값이 보이면 이상하다)
  await showEvolve({
    from: { id: from, ko: fromKo, url: fromUrl },
    to: { id: to.id, ko: to.ko },
    look: getLook(to.id),
    first: r.first, partnerMoved: r.partnerMoved, gearBack: r.gearBack,
  });
  if (mon) openMon({ id: to.id, ko: to.ko, url: characterUrl(to.id) || '', caught: true });
}

function renderForms() {
  const sec = $('mon-form-section');
  // 🟢 지가르데(v352)는 변신 표(FORMS)에 없다 — 셀로 바뀌는 모습 칸 + 셀 100(퍼펙트폼) 뒤에만 💠 메가
  const isZyg = !!mon && mon.caught !== false && Number(mon.id) === ZYG_ID;
  const z = isZyg ? zygMap() : null;
  const forms = isZyg ? { mega: zygPerfect(z) ? ZYG_FORMS.mega : 0 } : mon && mon.caught !== false ? formsOf(mon.id) : null;
  // ⚡ Z줄(Z 판) — 💍 Z링이 있으면 잡은 포켓몬 모두 · 없으면 지금처럼 변신 표 포켓몬만(그 칸에 💍 안내 한 줄)
  const zOpen = !!mon && mon.caught !== false && hasZRing();
  const teraOpen = !!mon && mon.caught !== false && hasTeraOrb(); // 💎 🔮가 있으면 잡은 포켓몬 모두 (테라 판)
  if (!forms && !zOpen && !teraOpen) { sec.hidden = true; return; }
  sec.hidden = false;
  if (!forms) { zOnlySection(); return; } // ⚡💎 변신 표 밖 — Z줄·테라줄만

  const megaOn = hasMegaStone(mon.id);
  const gmaxOn = hasGmax(mon.id);
  const shrooms = itemCount(MUSHROOM.id);
  const zNow = zMoveOf(mon.id, typeOf(mon.id), inventory());
  $('mon-form-now').textContent = megaOn && forms.mega ? '💠 메가진화 준비 완료' : gmaxOn ? `🍲 ${gmaxWord(mon.id)} 준비 완료`
    : isZyg ? `${zygFormOf(z)}%폼` : zNow ? `Z ${zNow.move} 준비 완료` : teraNow() || '아직 변신할 수 없어요';

  // 변신한 모습 미리보기 (받아둔 그림이 있을 때만)
  const fig = $('mon-form-figure');
  // 🟢 지가르데는 퍼펙트폼을 미리 보여 준다(배틀에서 바뀔 모습) — 메가를 끼웠으면 메가
  const shown = megaOn && forms.mega ? 'mega' : gmaxOn ? 'gmax' : isZyg && zygPerfect(z) ? 'perfect' : null;
  const url = shown ? formUrl(mon.id, shown) : null;
  if (url) { setFigure(fig, url, null); fig.hidden = false; } else fig.hidden = true;
  // 끼워는 뒀는데 그림이 없다(끼울 때 인터넷이 안 됐다) → 지금 다시 받아 본다. 안 그러면 배틀에서 모습이 안 바뀐다
  if (shown && !url) retryFormArt(mon.id, shown, shown === 'perfect' ? '🟢 퍼펙트폼 그림을 받았어요!' : '');

  const box = $('mon-form');
  box.innerHTML = '';
  const notes = [];
  if (isZyg) zygOptions(box, z, notes);

  if (forms.mega) {
    // 💠 끼워 둔 메가스톤은 키스톤이 없어도 뺄 수 있다 — 키스톤을 팔면 스톤이 갇혔다 (Codex 32차 #8)
    if (megaOn) {
      box.appendChild(option('💠', '메가스톤 빼기', '가방으로 돌아와요', true, '', async () => {
        change(await equipMega(mon.id, false), '💠 메가스톤을 뺐어요');
      }));
      if (!hasKeystone()) notes.push(`🔑 키스톤이 있어야 메가진화를 할 수 있어요 — 🛒 상점에서 ${KEYSTONE.price}코인`);
    } else if (!hasKeystone()) {
      notes.push(`🔑 키스톤이 있어야 메가진화를 할 수 있어요 — 🛒 상점에서 ${KEYSTONE.price}코인`);
    } else {
      const n = itemCount(MEGASTONE.id);
      const btn = option('💠', '메가스톤 끼우기', n ? `가방 ${n}개` : `🛒 상점 ${MEGASTONE.price}코인`, false, '', async () => {
        const m = mon; // 그림을 받는 사이 창을 닫아도 (v394)
        if (!await equipMega(m.id, true)) { renderMon('💠 가방에 메가스톤이 없어요 — 🛒 상점에서 살 수 있어요'); return; }
        const art = await ensureForm(m.id, 'mega').catch(() => null);
        change(true, `💠 ${m.ko}${josaIga(m.ko)} 메가진화할 수 있게 됐어요! 배틀에서 써 보세요`
          + (art ? '' : ' (모습 그림은 인터넷이 될 때 받을게요)'), m);
      });
      if (!n) btn.disabled = true;
      box.appendChild(btn);
    }
  }

  if (forms.gmax) {
    if (gmaxOn) {
      notes.push(`🍲 다이스프를 먹어서 ${gmaxWord(mon.id)}할 수 있어요`);
    } else {
      const btn = option('🍲', '다이스프 먹이기', `🍄 ${shrooms}/${SOUP_MUSHROOMS}개`, false, '', async () => {
        const m = mon; // 그림을 받는 사이 창을 닫아도 (v394)
        if (!await makeSoup(m.id)) { renderMon(`🍄 다이버섯이 ${SOUP_MUSHROOMS}개 있어야 해요 (지금 ${itemCount(MUSHROOM.id)}개)`); return; }
        const art = await ensureForm(m.id, 'gmax').catch(() => null);
        change(true, `🍲 ${m.ko}${josaIga(m.ko)} ${gmaxWord(m.id)}할 수 있게 됐어요!`
          + (art ? '' : ' (모습 그림은 인터넷이 될 때 받을게요)'), m);
      });
      if (shrooms < SOUP_MUSHROOMS) btn.disabled = true;
      box.appendChild(btn);
      if (Number(mon.id) === 890) notes.push('🍲 다이스프를 먹이면 배틀에서 「무한다이맥스」! 무한다이노만 되는 모습이에요'); // v479
      notes.push('🍄 다이버섯은 살 수 없어요 — 🔁 복습 완주, ⚔️ 배틀 승리, 🏁 여행 도착에서 나와요');
    }
  }

  zOptions(box, notes);
  teraOptions(box, notes);
  if (isZyg && fmZygMega(forms) && zNow) notes.push('Z기술을 먼저 쓰면 그 배틀엔 💠 메가진화가 없어요 — 특별한 힘은 한 배틀에 하나'); // 🟢 💠는 퍼펙트폼 뒤에만 열려 Z가 먼저 보인다 (내부 리뷰)

  // 🎹 음악 화면엔 배틀이 없다 — 영어·수학·국어·논술 배틀에 내보내면 (배틀에 내보낼 포켓몬은 과목을 안 가린다 · 🔍 Codex 119차 · 🎹 v404) ·
  //   국어·논술은 v325부터 ⚔️ 배틀이 있어 옛 줄 「변신은 영어·수학 배틀에서」를 지움 (Z 판)
  const subj = subjectOf(mon.id);
  if (!isZyg && subj === 'music') notes.push('⚔️ 영어·수학·국어·논술 배틀에 내보내면 쓸 수 있어요');
  if (!box.children.length && !notes.length) notes.push('이 포켓몬은 변신할 수 없어요');
  $('mon-form-msg').textContent = notes.join('  ·  ');
}

/** 🟢 지가르데 💠가 열렸나 (셀 100 · 메가스톤을 끼움) */
function fmZygMega(forms) {
  return !!(forms && forms.mega && hasMegaStone(ZYG_ID));
}

/** ⚡ 변신 표 밖 포켓몬(💍가 있을 때만 칸이 보인다) — Z줄과 🎹 음악 안내만 */
function zOnlySection() {
  const zNow = zMoveOf(mon.id, typeOf(mon.id), inventory());
  $('mon-form-now').textContent = zNow ? `Z ${zNow.move} 준비 완료` : teraNow();
  $('mon-form-figure').hidden = true;
  const box = $('mon-form');
  box.innerHTML = '';
  const notes = [];
  if (hasZRing()) zOptions(box, notes); // 💍·🔮 안내는 변신 표 포켓몬 칸에만 (하나만 있는 592종 칸이 다른 하나의 안내로 차지 않게)
  if (hasTeraOrb()) teraOptions(box, notes);
  if (subjectOf(mon.id) === 'music') notes.push('⚔️ 영어·수학·국어·논술 배틀에 내보내면 쓸 수 있어요');
  if (!box.children.length && !notes.length) notes.push('이 포켓몬은 특별한 힘을 쓸 수 없어요');
  $('mon-form-msg').textContent = notes.join('  ·  ');
}

/** 💎 상태 줄의 테라 — 🔮가 있으면 「◆ 불꽃 테라스탈」 (없으면 '') */
function teraNow() {
  if (!hasTeraOrb()) return '';
  return `◆ ${TERA_KO[teraChoices(mon.id, typeOf(mon.id), (getProfileSnapshot().mons || {})[mon.id]).now]} 테라스탈`;
}

let teraAsk = null;      // 💎 { id, to, at } — 「한 번 더 누르면 바꿔요」를 기다리는 바꾸기 (피스를 쓰거나, 피스로 바꾼 타입을 버릴 때) · 5초 안에만
let teraPickOpen = null; // 💎 다른 타입 18칸을 연 포켓몬 id

/** 받침에 따라 로/으로 (ㄹ 받침은 로) */
function josaRo(word) {
  const code = String(word || '').slice(-1).charCodeAt(0) - 0xAC00;
  if (code < 0 || code > 11171) return '로';
  const jong = code % 28;
  return jong === 0 || jong === 8 ? '로' : '으로';
}

/**
 * 💎 테라줄 (테라 판) — 🔮가 없으면 안내 한 줄 · 고정 종(오거폰·테라파고스)은 글만 ·
 * 자기 타입끼리 [◆ 비행으로 바꾸기 · 공짜] · [◇ 다른 타입으로 · 테라피스 10개] → 18타입 색 칸 → 「한 번 더 누르면 바꿔요」(브라우저 확인 창 대신 두 번 누르기) ·
 * 피스로 바꾼 타입에서 자기 타입으로 돌아갈 때도 「다시 하려면 테라피스를 또 써야 해요」를 먼저 · 바꾸기는 데리고 있을 때만(xp.setTeraType — 한 트랜잭션)
 */
function teraOptions(box, notes) {
  if (!hasTeraOrb()) { notes.push('🔮 테라스탈오브가 있으면 테라스탈할 수 있어요 — 🛒 스톤 상점'); return; }
  const id = mon.id;
  const ch = teraChoices(id, typeOf(id), (getProfileSnapshot().mons || {})[id]);
  const now = TERA_KO[ch.now];
  if (ch.fixed) {
    notes.push(ch.now === STELLAR ? '◆ 테라스탈타입 스텔라 — 테라파고스는 스텔라로만 테라스탈해요' : `◆ 테라스탈타입 ${now} — ${mon.ko}${josaEun(mon.ko)} 가면 타입으로 정해져 있어요`);
    return;
  }
  notes.push(`◆ 테라스탈타입 ${now}`);
  if (haveCount(id) <= 0) { notes.push(`${mon.ko}${josaEul(mon.ko)} 데리고 있을 때 바꿀 수 있어요`); return; }
  const asking = (t) => !!teraAsk && teraAsk.id === id && teraAsk.to === t && Date.now() - teraAsk.at < 5000; // ⚪ 이로치 빼기처럼 5초
  const paidNow = !typesOf(id).includes(ch.now); // 지금 타입이 피스로 바꾼 것 — 버리면 다시 하려면 또 피스
  for (const t of ch.free) {
    const ask = asking(t);
    box.appendChild(option('◆', ask ? `${TERA_KO[t]}${josaRo(TERA_KO[t])} 바꾸기!` : `${TERA_KO[t]}${josaRo(TERA_KO[t])} 바꾸기`, ask ? '한 번 더 누르면 바꿔요' : '공짜', ask, 'tera-type', async () => {
      if (paidNow && !asking(t)) {
        teraAsk = { id, to: t, at: Date.now() };
        renderMon(`다시 ${now}${josaRo(now)} 하려면 테라피스를 또 써야 해요. ${TERA_KO[t]}${josaRo(TERA_KO[t])} 바꿀까요? — 한 번 더 누르면 바꿔요`);
        return;
      }
      await doTera(t);
    }));
  }
  const shards = itemCount(TERA_SHARD_ID);
  const open = teraPickOpen === id;
  box.appendChild(option('◇', open ? '다른 타입 닫기' : '다른 타입으로', `테라피스 ${TERA_SHARDS}개`, open, '', () => {
    teraPickOpen = open ? null : id;
    teraAsk = null;
    renderMon();
  }));
  if (teraAsk && teraAsk.id === id) box.appendChild(option('✕', '그만', '', false, '', () => { teraAsk = null; renderMon(); }));
  if (!open) return;
  const pick = el('div', 'mon-tera-pick');
  for (const t of ch.paid) {
    const ask = asking(t);
    const b = option('◆', ask ? `${TERA_KO[t]}${josaRo(TERA_KO[t])} 바꾸기!` : TERA_KO[t], ask ? '한 번 더 누르면 바꿔요' : '', ask, 'tera-type', async () => {
      if (!asking(t)) {
        teraAsk = { id, to: t, at: Date.now() };
        renderMon(`테라피스 ${TERA_SHARDS}개를 써서 ${mon.ko}의 테라스탈타입을 ${TERA_KO[t]}${josaRo(TERA_KO[t])} 바꿀까요? — 한 번 더 누르면 바꿔요`);
        return;
      }
      await doTera(t);
    });
    b.style.background = TYPE_COLOR[t];
    b.style.color = TYPE_DARK_TEXT.has(t) ? '#1f2937' : '#fff';
    if (shards < TERA_SHARDS) b.disabled = true;
    pick.appendChild(b);
  }
  box.appendChild(pick);
  notes.push('앱에서는 테라피스 타입을 가리지 않아요 — 바꿀 때 타입을 골라요 · 스텔라는 아직 앱에서 고를 수 없어요');
  if (shards < TERA_SHARDS) notes.push('◇ 테라피스가 더 모이면 바꿀 수 있어요');
}

/** 💎 테라스탈타입 바꾸기 — 저장이 끝나는 사이 다른 포켓몬을 열면 그 창은 안 건드린다(change의 m) */
async function doTera(t) {
  const m = mon;
  teraAsk = null;
  teraPickOpen = null;
  const r = await setTeraType(m.id, t, typeOf(m.id));
  if (!r.ok) {
    if (mon === m) renderMon(r.why === 'shards' ? '◇ 테라피스가 더 모이면 바꿀 수 있어요' : r.why === 'caught' ? '데리고 있을 때 바꿀 수 있어요' : '앗, 못 바꿨어요');
    return;
  }
  change(true, `바꿨어요! ◆ ${TERA_KO[t]} 테라스탈타입`, m);
}

/**
 * ⚡ Z줄 (Z 판) — 💍가 없으면 안내 한 줄 · 있으면 이 포켓몬의 전용 Z크리스탈(있으면)과 배틀 기술 타입의 범용 Z크리스탈:
 * 가진 것은 글 한 줄(무슨 Z가 나가나 · 전용이 원작과 다른 점) · 없는 것은 [만들기] 💰+스톤(한 번만 · 저장된 가방으로 판정 — xp.buyItemWhy)
 */
function zOptions(box, notes) {
  if (!hasZRing()) { notes.push('💍 Z링이 있으면 Z기술을 쓸 수 있어요 — 🛒 스톤 상점'); return; }
  const t = typeOf(mon.id);
  const sig = zSigOf(mon.id);
  const rows = [];
  if (sig) rows.push({ it: itemById(sig.id), move: sig.move, sig });
  if (Z_TYPE[t]) rows.push({ it: itemById(zTypeId(t)), move: Z_TYPE[t].move, sig: null });
  const bag = inventory();
  let short = false;
  for (const { it, move, sig: s } of rows) {
    if (!it) continue;
    if ((bag[it.id] || 0) > 0) { notes.push(zHaveLine(it, move, s)); continue; }
    if (s && haveCount(mon.id) <= 0) { notes.push(`${it.ko}${josaEul(it.ko)} ${mon.ko}${josaEul(mon.ko)} 데리고 있을 때 만들 수 있어요`); continue; } // 전용은 그 포켓몬만 — 진화로 보냈거나 떠난 종에 💰·스톤이 묶이지 않게(못 판다 · 내부 리뷰)
    const btn = option(it.emoji, `${it.ko} 만들기`, priceText(it), false, 'mon-z', async () => {
      const m = mon; // 저장하는 사이 창을 닫아도 (v394 꼴)
      const r = await buyItemWhy(it.id);
      if (!r.ok) {
        if (mon === m) renderMon(r.why === 'owned' ? `${it.ko}${josaIga(it.ko)} 벌써 가방에 있어요` : '💰와 스톤이 조금 더 있어야 해요');
        return;
      }
      change(true, s ? `${it.ko}${josaEul(it.ko)} 얻었어요! ${m.ko}${josaIga(m.ko)} 배틀에서 Z ${move}${josaEul(move)} 쓸 수 있어요`
        : `${it.emoji} ${it.ko}${josaEul(it.ko)} 얻었어요! ${MOVES[t].ko} 기술 포켓몬은 모두 Z ${move}${josaEul(move)} 쓸 수 있어요`, m);
    });
    if (!canBuy(it.id, coins(), bag).ok) { btn.disabled = true; short = true; }
    box.appendChild(btn);
  }
  if (short) notes.push('💰와 스톤이 조금 더 있어야 해요');
  if (sig && Z_TYPE[t] && (bag[sig.id] || 0) > 0 && (bag[zTypeId(t)] || 0) > 0) notes.push(`둘 다 있으면 ${sig.ko}${josaIga(sig.ko)} 먼저 나가요`);
}

/** ⚡ 가진 Z크리스탈 한 줄 — 전용은 원작과 다른 점까지 (기본안 8절 #7~#10 · 대조 점검 1절 #3·#13) */
function zHaveLine(it, move, s) {
  if (!s) return `${it.emoji} ${it.ko} — 배틀에서 Z ${move}!`;
  if (s.kind === 'boost') return `${it.ko} — ${move}! 이 배틀 동안 맞히면 공격이 세져요 · 원작에선 턴을 쓰는 기술이에요 — 앱에서는 메가진화처럼 턴을 안 써요`;
  if (s.kind === 'guardian') return `${it.ko} — 배틀에서 Z ${move}! · 원작에선 상대 HP의 3/4를 깎는 기술이에요 — 앱에서는 다른 Z기술과 같은 힘이에요`;
  return `${it.ko} — 배틀에서 Z ${move}! · 원작에선 ${s.base}${josaEul(s.base)} 알아야 써요 — 앱에서는 ${it.ko}만 있으면 돼요`;
}

/** 🟢 지가르데 모습 고르기 칸 (v352) — 1%(v359)·10%·50% · 셀 수와 퍼펙트폼 안내 · 💠는 셀 100 뒤(아래 메가 칸이 그린다) */
function zygOptions(box, z, notes) {
  const caught = getProfileSnapshot().caught;
  const now = zygFormOf(z);
  for (const [form, need, sub] of [['1', 0, '코어에 셀이 붙은 첫 모습'], ['10', ZYG_STEP.ten, '빠른 모습'], ['50', ZYG_STEP.fifty, '균형 잡힌 모습']]) {
    const open = zygFormOpen(z, caught, form);
    const btn = option('🟢', `${form}%폼`, open ? sub : `셀 ${need}개가 모이면`, now === form, '', async () => {
      const here = mon; // 기다리는 사이 도감을 닫거나 다른 포켓몬을 열면 글을 띄우지 않는다 (저장은 그대로 · Codex 157차)
      const r = await zygForm(form);
      if (mon !== here) return;
      if (!r.ok) { renderMon(`🟢 셀 ${need}개가 모이면 ${form}%폼이 될 수 있어요`); return; }
      const art = form === '10' ? await ensureForm(ZYG_ID, 'ten').catch(() => null) : true;
      if (mon !== here) return;
      change(true, `🟢 ${mon.ko}${josaIga(mon.ko)} ${form}%폼이 됐어요!` + (art ? '' : ' (모습 그림은 인터넷이 될 때 받을게요)'));
    });
    if (!open) btn.disabled = true;
    box.appendChild(btn);
  }
  // 10%폼인데 그림이 없다(그때 인터넷이 안 됐다) → 다시 받아 본다 (안 그러면 도감·배틀에서 50%폼 그림 그대로)
  if (now === '10' && !formUrl(ZYG_ID, 'ten')) retryFormArt(ZYG_ID, 'ten', '🟢 10%폼 그림을 받았어요!');
  notes.push(z.core ? `🧊 지가르데 큐브 셀 ${z.cells}/${CELL_MAX}` : '🔴 공부를 끝낸 화면에서 지가르데 코어를 찾아보세요');
  if (zygPerfect(z)) notes.push('⚔️ 배틀에서 HP가 절반 아래로 떨어지면 퍼펙트폼으로 변신해요 — 그 뒤에 💠 메가진화');
  else notes.push(`셀 ${ZYG_STEP.perfect}개를 모으면 배틀에서 퍼펙트폼이 될 수 있어요 · 💠 메가진화는 퍼펙트폼만`);
}

function option(emoji, name, sub, on, extraCls, onClick) {
  const btn = el('button', 'mon-opt' + (on ? ' on' : '') + (extraCls ? ' ' + extraCls : ''));
  btn.type = 'button';
  btn.appendChild(el('span', 'em', emoji));
  btn.appendChild(el('span', 'nm', name));
  if (sub) btn.appendChild(el('span', 'cnt', sub));
  let busy = false; // 저장이 끝나기 전에 또 눌러도 한 번만 (v394)
  btn.addEventListener('click', async (e) => {
    if (busy) return;
    busy = true;
    try { await onClick(e); } finally { busy = false; }
  });
  return btn;
}

/** m = 일을 시작한 포켓몬 — 그 사이 창을 닫았거나 다른 포켓몬을 열었으면 그 화면은 안 건드리고 알리기만 (v394 · Codex 197차 #5·#6) */
function change(ok, msg, m = mon) {
  if (!m) return;
  if (mon !== m) { if (ok) notify(m.id); return; }
  if (!ok) { renderMon('앗, 가방에 없어요'); return; }
  unlock();
  sfx.ding();
  renderMon(msg, true);
  notify(mon.id);
}
