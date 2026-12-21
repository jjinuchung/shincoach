// 🍳 주방 화면 (v452 · 2026-12-15 진우 바람 → 아버님 「추천대로」 · 시안 → 「추천대로 진행해」)
// 방의 조리대를 누르고 [🍳 요리하기] → 화면 가득 주방: 왼쪽 재료 줄(가진 음식 + 늘 있는 기본 재료) · 가운데 위 도구 넷 · 아래 🔪 도마 · 오른쪽 🤝 파트너
//  ① 재료를 누르거나 도마로 끌어다 놓는다(4개까지) ② 자를 재료는 손가락으로 쓱 두 번(통째 → 반 → 조각) · 🥚는 톡
//  ③ 도구를 누르면 손놀이 — 🍳 팬 기다렸다 위로 쓱(뒤집기) · 🍲 냄비 끓으면 빙글빙글 · 🥣 그릇 빙글빙글 · 🧊 얼음틀 꾹 눌러 붓고 아래로 쓱
//  ④ 완성 — 표에 있는 요리는 📖 요리책에(처음이면) · 없는 조합은 나만의 요리 ⑤ 🤝 파트너에게 주기(좋아하는 맛이면 ✨ · 💗 하루 한 번)
// v465: 🧂 양념 접시(두 가지 · 요리가 다 익은 뒤 흔들어 뿌리기·꾹 짜기) · 요리 그림 img/cook/*.webp(위에 넣은 양념을 그려 준다) ·
//       🌀 뒤죽박죽 요리 · 🍱 보관하기 → 위 [🍱 내 요리]에서 😋 먹기(톡톡 세 번) · 🤝 주기
// v467: 🎣 내가 낚은 물고기(낚시터 그림 그대로 · 쓱 한 번 손질) · 🍜 라면(받아 둔 진짜 봉지 그림) · 📖 「🎣 생선 요리」·「🍜 라면」 쪽
// v468: 🎵 주방 음악 — 창이 열린 동안 「보글보글 주방」(cookbgm.js) · 손놀이 중엔 다음 마디부터 신나게 · 위 🎵 단추로 끄고 켬
// v469: 📝 요리 중 학습 문제 — 도구를 누르면 손놀이 앞에 📋 주문서(cookquiz.js · 그날 첫 요리 + 두 판에 한 번 · 하루 10문제) · 맞히면 ✨ 정성 가득
// v471: 🍜 라면 고명 — 🧅 라면·떡볶이 재료 여섯(재료 줄 · 도마에서 썬 그림) · 라면은 진짜 차례(봉지 뜯기 → 수프 → 고명 → 🥢 면 풀기 → 물 버리기·소스 → 🥚 그대로/풀어서 → 🧀 → 송송 파) · 라면 위 고명 그림
// v470: 😋 먹기 — 아래 다 먹은 그림 · 위 요리가 한 입씩(남은 음식 가장자리부터 · 국물은 낮아지고 · 마실 것은 빨대로) · 🍴🥄🥢 도구 · 부스러기·국물·거품 · 김 · 먹는 소리 · 「잘 먹었습니다!」
// 규칙·자료는 cook.js(순수), 저장은 xp.cookDone·cookGive(저장된 프로필로 한 트랜잭션) — 이 파일은 그리고 잇기만.
// 그림판은 처음 열 때 만들어 body에 붙인다(냉장고 fridgeview와 같은 꼴 · 🏠 집 창 위) · 닫으면 안을 비운다(v451에서 배운 것 — 숨은 채 남지 않게)
// 움직임은 끝나면 멈춘다 — 불·거품만 요리하는 동안 돌고 무대를 비우면 사라진다
import { BOARD_MAX, SEASON_MAX, BOX_MAX, FLAVORS, TOOLS, TOOL_IDS, CHOP_EN, RECIPES, ICE_COLOR, MESS_ID, MESS_KO, ingById, recipeById, prepOf, usableIngs, canUse, dishOf, dishImg, favFlavor, flavorOf, hintIng, cookOf, kitchenPlaced, seasonById, isSeason, splitIds, FISH_FORMS, fishFormsOf, fishBookKey, ramenBookKey, RAMEN_SNACK, dexOf, FISH_PRE, RAMEN_DRY, ramenOver, TOP_OVER, EGG_BEAT } from './cook.js';
import { topById } from './food.js'; // 🧅 라면·떡볶이 재료 (v471 — 썬 그림)
import { ramenList, pairList, ramenInfo, ramenId, ramenSig } from './ramenlist.js'; // 🍜 받아 둔 라면 목록 (v467)
import { bagUrl, syncRamen } from './ramen.js'; // 🍜 받아 둔 봉지 그림 (v467)
import { cookMusicStart, cookMusicStop, toggleCookMusic, cookMusicOn, cookMusicAllowed, cookMusicWake } from './cookbgm.js'; // 🎵 주방 음악 (v468)
import { cookQuizOpen, cookQuizClose, cookQuizTurn } from './cookquiz.js'; // 📝 요리 중 학습 문제 (v469)
import { STAR_KO } from './cookq.js';
import { BITES, EAT_MS, EAT_WORD, EAT_GUIDE, EAT_DONE, EAT_TINT, UTENSIL, UTENSIL_SVG, STRAW_SVG, GRID_N, imgKey, eatImg, eatStyle, isHot, eatSound, eatSeed, eatPlan, eatSpot, eatMaskCss, foodGrid } from './cookeat.js'; // 😋 먹기 — 꼴·자국·도구 (v470)
import { drawFish } from './fishart.js'; // 🎣 낚시터 물고기 그림 (v467 — 같은 그림을 도마·요리 위에)
import { softOf, speciesOf } from './fishing.js';
import { cookDone, cookGive, cookKeep, cookEat, cookGiveBox, getProfileSnapshot, getPartner, onProfileReload, profileLoading } from './xp.js';
import { characterUrl, artUrl, ROSTER } from './pokemon.js';
import { sfx, unlock as sfxUnlock } from './sfx.js';

/** 기다리는 손놀이 시간(ms) — 🍳 지글지글 · 뒤집은 뒤 · 🍲 보글보글 · 🧊 꾹 누르기 · 꽁꽁 */
export const COOK_MS = { sizzle: 1800, after: 1100, boil: 1800, pour: 900, frost: 1400 };
/** 빙글빙글 바퀴 수 — 🍲 냄비 · 🥣 그릇 */
export const STIR_TURNS = { pot: 1.5, bowl: 2 };
/** 🧂 양념 손놀이 — 흔들기는 손가락이 움직인 길이(px) · 짜기는 꾹 누르는 시간(ms) (v465) */
export const SHAKE_PX = 260;
export const SQUEEZE_MS = 700;
/** 😋 먹기 — 톡톡 몇 번에 다 먹나 (v465 셋 → v470 넷 · 꼴·자국은 cookeat.js) */
export { BITES };
/** 파트너 말풍선이 떠 있는 시간(ms) */
const SAY_MS = 2200;
/** 쓱 긋기로 치는 길이 — 칸 너비의 몫(가로) · 높이의 몫(세로) · 손가락이 이만큼 안 움직이면 누르기 */
const CUT_W = 0.45;
const CUT_H = 0.4;
const TAP_PX = 12;
/** 위·아래로 쓱 길이(px) */
const SWIPE_PX = 45;
/** 빙글빙글 — 가운데 둘레(도구 너비의 몫 · 여기 닿으면 셈을 새로) · 한 걸음에 이보다 크게 돈 것은 안 센다(곧은 줄로 가로지르기) */
export const STIR_CORE = 0.07;
export const STIR_JUMP = Math.PI / 2;
/** 가운데 둘레를 건너는 한 걸음의 끝 — 가운데를 스치는 원은 이만큼 건너뛴다(162°) */
export const STIR_CORE_JUMP = Math.PI * 0.9;
/** 저은 길이로 차기 — 고리 지름(도구 너비의 몫 · css .ck-ring 왼쪽·오른쪽 14%) · 고리 둘레의 몇 배를 저으면 한 바퀴로 치나 */
export const STIR_RING = 0.72;
export const STIR_PATH_X = 3;
/** 한 바퀴 판정 여유(라디안) — 점을 따라 더한 각은 소수 끝자리가 2π보다 조금 모자랄 수 있다 */
const STIR_EPS = 1e-6;

// phase: 'board' 도마 | 'cook' 손놀이 | 'done' 다 만듦 · board = [{ id, st }] (st: whole · half · piece · cracked · ready) · seas = 양념 접시 [id] (v465)
// eat = 😋 먹는 중 { at, bites, key: 요리 그림 열쇠, style: 먹는 꼴, seed, plan: 먹는 길(첫 입에 정해 그대로), anim: 한 입 그림 중 } (v465 · v470 — 🍱 내 요리 안) · quiz = 📋 주문서를 보는 중 · star = 이번 판 문제를 맞힘(✨ 정성 가득 · v469)
// seq: 열 때·요리마다 올림(닫은 뒤 늦게 끝난 일은 버린다) · gest = 무대 손놀이 하나 · drag = 재료 끌기 · stroke = 도마 긋기 · raf = 🧊 꾹 누르기 그림 틀(닫을 때 끊는다)
const ui = { box: null, open: false, wired: false, seq: 0, phase: 'board', board: [], seas: [], tool: '', ids: [], dish: null, busy: false, lastFocus: null, onClose: null, sayT: 0, gest: null, drag: null, stroke: null, raf: 0, eat: null, boxFromDone: false, quiz: false, star: false };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
/** 끝 글자 받침 (없으면 0, 한글이 아니면 -1) */
function jong(w) {
  const c = String(w || '').slice(-1).charCodeAt(0) - 0xAC00;
  return c < 0 || c > 11171 ? -1 : c % 28;
}
const eul = (w) => (jong(w) > 0 ? '을' : '를');
const eun = (w) => (jong(w) > 0 ? '은' : '는');
const iga = (w) => (jong(w) > 0 ? '이' : '가');
const ro = (w) => (jong(w) > 0 && jong(w) !== 8 ? '으로' : '로');
const ing = (id) => ingById(id) || { emoji: '', ko: '' };
/** 이름표 — 그림 글자가 없는 양념(소스)은 이름만 */
const named = (id) => (ing(id).emoji ? `${ing(id).emoji} ${ing(id).ko}` : ing(id).ko);
const $q = (s) => ui.box.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** 아래 말 줄 · 열린 📖 요리책·🍱 내 요리 덮개 안 말 줄에도 — 덮개가 아래 말 줄을 가린다 (Codex 308차 — 「다 먹었어요」·「벌써 없어요」가 안 보였다) */
function say(t) {
  for (const m of ui.box.querySelectorAll('.ck-msg, .ck-omsg')) m.textContent = t || '';
}
/** 📖·🍱 덮개가 열린 동안 뒤 주방은 누를 수도 초점이 갈 수도 없게 (Codex 308차 P3) */
function setInert(on) {
  for (const s of ['.ck-head', '.ck-body', '.ck-foot']) { const n = $q(s); if (n) n.inert = !!on; }
}
const sound = (k) => { try { sfx[k](); } catch { /* 소리는 없어도 */ } };

const color = (c) => (/^#[0-9a-f]{6}$/i.test(String(c)) ? c : '#ffffff');
/** 그림 주소는 img/cook/ 안 그림만 (순수) */
const picOk = (src) => /^img\/cook\/[a-z0-9_]+\.webp$/.test(String(src));
/** 밝은 양념(소금·마요네즈·레몬즙·꿀·마늘)은 테두리를 그려야 흰 접시 위에서 보인다 */
const LIGHT = new Set(['#ffffff', '#fff1bf', '#ffe066', '#f1e3b8', '#f2a900']);
/** 뿌린 가루 자리 (0~100 · 늘 같은 자리 — 그림이 다시 그려져도 흔들리지 않게) */
const DOTS = [[38, 38], [47, 33], [56, 37], [63, 44], [42, 46], [52, 44], [60, 52], [36, 53], [46, 55], [55, 59], [41, 61], [64, 36], [33, 45], [50, 50]];

/**
 * 넣은 양념 그림 (순수 — 글자 · v465) — 요리 그림 위에 얹는다 · 짠 소스는 지그재그 줄 · 뿌린 가루는 점(🌿 민트는 잎)
 * extra = 양념 id(넣은 차례 · 두 개까지 — 둘째는 조금 아래·옆으로)
 */
export function toppingSvg(extra) {
  const list = (Array.isArray(extra) ? extra : []).map((id) => seasonById(id)).filter(Boolean).slice(0, SEASON_MAX);
  if (!list.length) return '';
  const parts = list.map((sp, k) => {
    const c = color(sp.c);
    const edge = LIGHT.has(c.toLowerCase()) ? '#b08a4a' : '';
    if (sp.act === 'squeeze') {
      const y = 40 + k * 13;
      const d = `M27 ${y} q5.5 -8 11 0 t11 0 t11 0 t11 0 t11 0`;
      return `${edge ? `<path d="${d}" fill="none" stroke="${edge}" stroke-width="4.6" stroke-linecap="round" opacity="0.55"/>` : ''}<path d="${d}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.45" transform="translate(-0.6 -0.9)"/>`;
    }
    const mint = sp.id === 'spice_mint';
    return DOTS.map(([x, y], i) => {
      const cx = x + k * 4;
      const cy = y + k * 5;
      if (mint) return `<ellipse cx="${cx}" cy="${cy}" rx="2.2" ry="1.2" fill="${c}" transform="rotate(${(i * 47) % 180} ${cx} ${cy})"/>`;
      return `<circle cx="${cx}" cy="${cy}" r="${1 + (i % 3) * 0.35}" fill="${c}"${edge ? ` stroke="${edge}" stroke-width="0.5"` : ''}/>`;
    }).join('');
  });
  return `<svg class="ck-top" viewBox="0 0 100 100" aria-hidden="true">${parts.join('')}</svg>`;
}

/**
 * 요리 그림 (순수 — 글자 · v465) — 그림 파일 + 넣은 양념(extra) + 나만의 요리면 넣은 재료 그림(tops)
 * dish = dishOf 결과(또는 { img, extra, tops }) · sil = 📖 아직 못 만든 요리(그림자만)
 */
export function dishPicHtml(dish, sil = false) {
  const d = dish && typeof dish === 'object' ? dish : {};
  const src = picOk(d.img) ? d.img : '';
  const tops = sil ? [] : (Array.isArray(d.tops) ? d.tops : []).slice(0, 3).map((id) => ing(id).emoji).filter(Boolean);
  // 🎣 생선 요리엔 낚은 물고기 그림 · 🍜 라면엔 봉지 그림을 작게 (v467)
  const sub = sil ? '' : subPic({ fish: d.fish, ramen: d.ramen });
  return `<span class="ck-pic${sil ? ' is-sil' : ''}">${src ? `<img src="${src}" alt="" draggable="false" decoding="async">` : ''}${sil ? '' : `${overHtml(d.over)}${toppingSvg(d.extra)}`}`
    + `${tops.length ? `<span class="ck-tops">${tops.map((e) => `<b>${esc(e)}</b>`).join('')}</span>` : ''}${sub ? `<img class="ck-sub ${d.fish ? 'is-fish' : 'is-bag'}" src="${esc(sub)}" alt="" draggable="false" decoding="async">` : ''}</span>`;
}
/**
 * 😋 먹는 요리 그림 (순수 — 글자 · v470) — 아래 다 먹은 그림(같은 그릇) · 위 요리 그림 + 넣은 양념(가림으로 한 입씩 — step = 먹은 입) ·
 * 🥤 빨대 · 김(뜨거운 요리 — 먹을수록 옅게) · 넣은 재료·봉지 표는 가림 밖 · 도구·부스러기 자리(.ck-eatfx)
 */
export function eatPicHtml(dish, step = 0, plan = null) {
  const d = dish && typeof dish === 'object' ? dish : {};
  const src = picOk(d.img) ? d.img : '';
  const key = imgKey(src);
  const style = eatStyle(key);
  const under = key ? eatImg(key) : '';
  const m = eatMaskCss(style, step, plan);
  const css = `${m.image ? `-webkit-mask-image:${m.image};mask-image:${m.image};` : ''}opacity:${m.op}`;
  const tops = (Array.isArray(d.tops) ? d.tops : []).slice(0, 3).map((id) => ing(id).emoji).filter(Boolean);
  const sub = subPic({ fish: d.fish, ramen: d.ramen });
  const left = Math.max(0, BITES - (Number(step) || 0)) / BITES;
  return `<span class="ck-pic ck-eatp is-${style}">${picOk(under) ? `<img class="ck-eate" src="${under}" alt="" draggable="false" decoding="async">` : ''}`
    + `<span class="ck-eatf" style="${esc(css)}">${src ? `<img src="${src}" alt="" draggable="false" decoding="async">` : ''}${overHtml(d.over)}${toppingSvg(d.extra)}</span>`
    + `${style === 'sip' ? STRAW_SVG : ''}${isHot(key) && left > 0 ? `<span class="ck-steam" style="opacity:${left.toFixed(2)}" aria-hidden="true"><i></i><i></i><i></i></span>` : ''}`
    + `${tops.length ? `<span class="ck-tops">${tops.map((e) => `<b>${esc(e)}</b>`).join('')}</span>` : ''}${sub ? `<img class="ck-sub ${d.fish ? 'is-fish' : 'is-bag'}" src="${esc(sub)}" alt="" draggable="false" decoding="async">` : ''}`
    + '<span class="ck-eatfx" aria-hidden="true"></span></span>';
}
/** 🎣 물고기 그림 자리 (낚시 도감 artFit과 같은 셈 · v467) — 뱀장어·갈치는 길게 · 🐙 문어는 작게 조금 위로 · 🦑 오징어 무리는 조금 작게 */
function fishFit(key, w, h) {
  const sf = softOf(key);
  if (key === 'jangeo' || key === 'galchi') return { x: w / 2, y: h / 2, L: w * (120 / 132) };
  if (sf === 'octo') return { x: w / 2, y: h * 0.42, L: Math.min(w * 0.7, h * 1.45) };
  if (sf === 'squid') return { x: w / 2, y: h / 2, L: Math.min(w * 0.76, h * 2.9) };
  return { x: w / 2, y: h / 2, L: w * (104 / 132) };
}
const fishPics = new Map();
/** 🎣 낚은 물고기 그림 주소 (v467) — 낚시터 그림을 한 번 그려 담아 둔다 · 그릴 수 없으면(시험 · 옛 기기) '' */
export function fishPic(key) {
  if (fishPics.has(key)) return fishPics.get(key);
  let url = '';
  try {
    if (typeof document !== 'undefined' && speciesOf(key)) {
      const w = 132;
      const h = 64;
      const k = 2;
      const cv = document.createElement('canvas');
      cv.width = w * k;
      cv.height = h * k;
      const g = cv.getContext('2d');
      if (g) { g.scale(k, k); const fit = fishFit(key, w, h); drawFish(g, key, fit.x, fit.y, fit.L, { wag: 0.06 }); url = cv.toDataURL('image/png'); }
    }
  } catch { url = ''; }
  fishPics.set(key, url);
  return url;
}
/** 🎣·🍜 그림 주소 — 물고기는 낚시터 그림 · 라면은 받아 둔 봉지(없으면 '') */
const subPic = (g) => (g.fish ? fishPic(g.fish) : g.ramen ? bagUrl(g.ramen) : '');
/** 재료 그림 (순수 — 글자) — 양념은 그림 파일 · 🎣 물고기는 낚시터 그림 · 🍜 라면은 봉지 그림(받아 둔 것) · 나머지는 그림 글자 */
export function ingIconHtml(id) {
  const g = ing(id);
  const sub = subPic(g);
  if (sub) return `<img class="ck-fimg ${g.fish ? 'is-fish' : 'is-bag'}" src="${esc(sub)}" alt="" draggable="false" decoding="async">`;
  return g.img && picOk(g.img) ? `<img class="ck-fimg${g.top ? ' is-top' : ''}" src="${g.img}" alt="" draggable="false" decoding="async">` : `<span class="ck-fe">${esc(g.emoji)}</span>`;
}
/** 라면 위 고명 그림 (순수 — 글자 · v471) — ramenOver 결과(놓을 자리 %) → <img class="ck-tpo"> · 꼴·숫자가 이상하면 뺀다 · fresh = 방금 넣은 꼴(떨어지는 움직임) */
export function overHtml(list, fresh = '') {
  return (Array.isArray(list) ? list : []).filter((o) => o && /^[a-z]{2,12}$/.test(String(o.k)) && [o.x, o.y, o.w].every((v) => Number.isFinite(v) && v >= 0 && v <= 100))
    .map((o) => `<img class="ck-tpo${o.k === fresh ? ' is-new' : ''}" src="img/cook/to_${o.k}.webp" style="left:${o.x}%;top:${o.y}%;width:${o.w}%" alt="" draggable="false" decoding="async">`).join('');
}

/** 두 각의 차이를 -π ~ π로 (순수) — 빙글빙글 한 걸음 · 한 바퀴를 넘어가도 끊기지 않게 */
export function angleStep(prev, next) {
  let d = next - prev;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
/**
 * 빙글빙글 한 걸음 (순수) — st = { last: 지난 각 | null, acc: 다 돈 바퀴의 각(확정), run: 지금 돌고 있는 각(아직) } · near = 가운데 둘레 안
 *  · 한쪽으로 돈 만큼 — 앞뒤로 흔들면 도로 빠진다 (Codex 274차)
 *  · 가운데 둘레 안의 점은 쓰지 않는다 — 들어가기 전 점과 나온 뒤 점 사이를 한 걸음으로 본다(Codex 275·277·278차) · 이 걸음만 STIR_CORE_JUMP(162°)까지:
 *    가운데를 스치는 원은 같은 쪽으로 돈 걸음이라 그대로 세고, 가운데를 거쳐 되돌아오는 곧은 줄은 거꾸로 걸음이라 그어 둔 몫을 도로 깎는다 ·
 *    한가운데를 곧게 가로지르는 걸음(거의 180° — 쪽을 가를 수 없다)은 크게 건너뛴 걸음
 *  · 한 걸음에 크게 건너뛰거나 손을 떼면(stirRelease) 아직 확정 안 된 몫은 버린다 —
 *    곧은 줄을 촘촘히 긋고 한 번에(또는 가운데를 거쳐) 휙 되돌아오기 · 긋고 떼고 다시 대기를 되풀이하면 바퀴가 되던 것 (Codex 276·278차) · 곧은 줄은 한 번에 반 바퀴도 못 돈다
 *  · 한 바퀴를 다 돌면 확정(소수 끝자리 오차만큼 여유 — 딱 한 바퀴가 사라지지 않게 · Codex 277차) — 다 돈 바퀴는 끊겨도 남는다
 */
export function stirStep(st, a, near) {
  const acc = st && Number.isFinite(st.acc) ? st.acc : 0;
  const run = st && Number.isFinite(st.run) ? st.run : 0;
  const last = st && Number.isFinite(st.last) ? st.last : null;
  if (near) return { last, acc, run, skip: last !== null }; // 가운데 둘레 안의 점은 안 쓴다 — 기준 각은 들어가기 전 그대로
  if (last === null) return { last: a, acc, run, skip: false };
  const d = angleStep(last, a);
  if (Math.abs(d) > (st.skip ? STIR_CORE_JUMP : STIR_JUMP)) return { last: a, acc, run: 0, skip: false };
  const r = run + d;
  return Math.abs(r) >= Math.PI * 2 - STIR_EPS ? { last: a, acc: acc + r, run: 0, skip: false } : { last: a, acc, run: r, skip: false };
}
/** 손을 뗌 (순수) — 다 돈 바퀴만 남긴다 */
export function stirRelease(st) {
  return { last: null, acc: st && Number.isFinite(st.acc) ? st.acc : 0, run: 0, skip: false };
}
/** 지금까지 돈 각 (순수 · 진행 막대와 끝 판정) — 확정 + 지금 돌고 있는 것 */
export const stirTurned = (st) => Math.abs((st && Number.isFinite(st.acc) ? st.acc : 0) + (st && Number.isFinite(st.run) ? st.run : 0));
/** 다 저었나 (순수) — 한 바퀴 판정과 같은 여유(딱 두 바퀴가 소수 끝자리로 모자라지 않게 · Codex 278차) */
export const stirDone = (st, need) => stirTurned(st) >= need - STIR_EPS;
/**
 * 빙글빙글 진행 (순수 · 0~1) — 원으로 돈 몫과, 어떤 모양으로든 저은 길이(path/pathNeed) 가운데 큰 쪽 ·
 * 가운데 한 점 둘레의 각으로는 「진짜 원」을 다 가를 수 없어(가운데를 스치는 원 · 가운데를 지나는 줄 — Codex 274~279차)
 * 원으로 저으면 빨리 차고, 다른 모양이어도 세 배쯤 저으면 찬다(실패 없음 · 받는 것은 💗 하루 한 번뿐이라 빨리 끝내도 이득이 없다)
 */
export function stirProgress(st, need, path, pathNeed) {
  const turned = need > 0 ? (stirDone(st, need) ? 1 : stirTurned(st) / need) : 1;
  const walked = pathNeed > 0 && Number.isFinite(path) ? path / pathNeed : 0;
  return Math.min(1, Math.max(turned, walked));
}
/** 다 만든 요리 한 줄 (순수) — 표에 있는 요리면 「○○ 완성!」 · 🌀 뒤죽박죽이면 웃으며 · 나만의 요리면 다른 도구도 해 보자고 */
export const doneLine = (dish) => (dish && dish.kind === 'mess' ? '앗, 뒤죽박죽 요리가 됐어요! 어울리지 않는 재료끼리 섞였나 봐요' : dish && (dish.recipe || dish.kind === 'fish' || dish.kind === 'ramen') ? `${dish.ko} 완성!` : '요리책엔 없는 조합이에요 — 다른 도구로도 해 볼까요?');
/** 못 만든 요리 힌트 (순수) — 「🍓 딸기가 들어가요」 · 아직 없는 재료면 「· 🛒 마트」 · 과일만/채소만 요리 */
export function hintLine(r, items) {
  if (!r) return '';
  if (r.any) return r.any === 'fruit' ? '🍎 과일만 여러 가지' : '🥕 채소만 여러 가지';
  const h = hintIng(r, items);
  const g = ing(h.id);
  return `${named(h.id)}${iga(g.ko)} 들어가요${h.shop ? ' · 🛒 마트' : ''}`;
}
/** 저장이 안 됐을 때 말 */
export const COOK_WHY = {
  nokitchen: '🍳 조리대가 방에 없어요 — 조리대를 방에 놓고 다시 열어요',
  none: '도마의 재료가 🧺 내 음식에 없어요 — 다른 화면에서 버렸나 봐요',
  nopal: '🤝 파트너가 있어야 줄 수 있어요',
  bad: '다시 해 볼까요?',
  full: '🍱 내 요리가 꽉 찼어요 — 위의 🍱 내 요리에서 먹거나 주면 자리가 생겨요',
  gone: '그 요리가 벌써 없어요 — 다른 화면에서 먹거나 줬나 봐요',
  save: '저장이 안 됐어요 — 다시 해 볼까요?',
};

// ───────────────────── 판 만들기 · 열기 · 닫기 ─────────────────────

function ensureBox() {
  if (ui.box) return ui.box;
  let box = document.getElementById('kitchen');
  if (!box) {
    box = el('div', 'ck');
    box.id = 'kitchen';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '주방');
    box.innerHTML = '<div class="ck-card"><div class="ck-head"><span class="ck-title">🍳 주방</span>'
      + '<button type="button" class="btn ck-boxbtn">🍱 내 요리</button><button type="button" class="btn ck-bookbtn">📖 요리책</button>'
      + '<button type="button" class="btn btn-icon ck-music" aria-pressed="true" aria-label="음악 끄기">🎵</button>'
      + '<button type="button" class="btn btn-icon ck-x" aria-label="닫기">✕</button></div>'
      + '<div class="ck-body"><div class="ck-strip" aria-label="재료"></div>'
      + `<div class="ck-main"><div class="ck-tools"></div><div class="ck-board"><span class="ck-en">${CHOP_EN}</span><span class="ck-bl">🔪 도마</span>`
      + '<div class="ck-slots"></div><svg class="ck-trail is-off" aria-hidden="true"><polyline points=""></polyline></svg><span class="ck-knife" hidden>🔪</span><div class="ck-seas" aria-label="양념 접시"></div></div>'
      + '<div class="ck-stage" hidden></div></div>'
      + '<div class="ck-pal"><p class="ck-bubble" hidden></p><img class="ck-palimg" alt="" draggable="false"><span class="ck-pn"></span><span class="ck-pf"></span></div></div>'
      + '<div class="ck-foot"><p class="ck-msg" aria-live="polite"></p></div>'
      + '<div class="ck-book" hidden></div><div class="ck-box" hidden></div><div class="ck-done" hidden></div></div>';
    document.body.appendChild(box);
  }
  ui.box = box;
  $q('.ck-x').addEventListener('click', () => closeCook());
  $q('.ck-music').addEventListener('click', () => { toggleCookMusic(); drawMusic(); });
  // 🎵 주방을 누를 때마다 소리 장치를 깨운다(앱을 내렸다 돌아와 잠든 채여도 · Codex 316 P2) — 붙잡기 단계라 손놀이가 막아도 먼저
  box.addEventListener('pointerdown', () => cookMusicWake(), true);
  box.addEventListener('keydown', () => cookMusicWake(), true);
  $q('.ck-bookbtn').addEventListener('click', () => openBook());
  $q('.ck-boxbtn').addEventListener('click', () => openBox());
  wireStrip();
  wireBoard();
  wireStage();
  $q('.ck-tools').addEventListener('click', (e) => { const b = e.target.closest('.ck-tool'); if (b) onTool(b.dataset.t); });
  $q('.ck-slots').addEventListener('click', (e) => { const b = e.target.closest('.ck-rm'); if (b) onRemove(Number(b.dataset.i)); });
  $q('.ck-seas').addEventListener('click', (e) => { const b = e.target.closest('.ck-rm'); if (b) onRemoveSea(Number(b.dataset.s)); });
  $q('.ck-book').addEventListener('click', onBookTap);
  $q('.ck-box').addEventListener('click', onBoxTap);
  $q('.ck-done').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.do === 'give') onGive();
    else if (b.dataset.do === 'keep') onKeep();
    else if (b.dataset.do === 'again' && !ui.busy) backToBoard('왼쪽에서 재료를 골라 도마에 올려요.'); // 주는 중(저장 중)엔 다시 만들기를 받지 않는다 (Codex 274차)
  });
  if (!ui.wired) {
    ui.wired = true;
    // ⌨️ Esc는 창 전체에서 · 초점은 덮개 안에 가둔다(뒤 🏠 집 창 단추로 빠지지 않게 — 냉장고와 같음)
    window.addEventListener('keydown', (e) => { if (ui.open && e.key === 'Escape') { e.preventDefault(); closeCook(); } });
    document.addEventListener('focusin', (e) => { if (ui.open && ui.box && !ui.box.contains(e.target)) focusOn(overlayClose()); }); // 📖·🍱 덮개가 열렸으면 뒤는 inert — 덮개의 [닫기]로 (Codex 309차)
    // 다른 창에서 돌아와 다시 읽으면 재료 줄·요리책·파트너를 새로 그린다 · 조리대가 방에서 서랍으로 갔으면 닫는다
    onProfileReload(() => {
      if (!ui.open) return;
      if (!kitchenPlaced(getProfileSnapshot())) { closeCook(); return; }
      drawStrip();
      drawPal();
      if (ui.phase === 'board') { const pf = getProfileSnapshot(); const dex = dexOf(pf); ui.board = ui.board.filter((it) => canUse(pf.items, it.id, dex)); ui.seas = ui.seas.filter((id) => canUse(pf.items, id, dex)); drawBoard(); }
      if (ui.phase === 'done') { const db = $q('.ck-db'); if (db) db.innerHTML = doneButtons(); } // 다른 창에서 파트너를 바꿨으면 받는 이름도 (Codex 274차)
      // 덮개를 다시 그리면 초점이 사라진다 — 덮개 안에 있었으면 같은 요리·같은 단추로, 없어졌으면 [닫기]로 (Codex 309차)
      const f = document.activeElement;
      const keep = f && f.closest && f.closest('.ck-book, .ck-box') ? { r: f.dataset.r || '', at: f.dataset.at || '', act: f.dataset.do || '' } : null;
      if (!$q('.ck-book').hidden) drawBook();
      if (!$q('.ck-box').hidden && !ui.eat) drawBox(); // 먹는 중엔 그대로(다 먹을 때 저장된 판정을 본다)
      if (keep) refocus(keep);
    });
  }
  return box;
}
/** 열린 덮개의 [닫기] (없으면 주방 ✕) */
const overlayClose = () => (!$q('.ck-box').hidden ? '.ck-box [data-do="close"]' : !$q('.ck-book').hidden ? '.ck-book [data-do="close"]' : '.ck-x');
/** 다시 그린 덮개에서 같은 단추로 — 요리책 칸(data-r) · 내 요리 단추(data-at + data-do) · 없으면 [닫기] */
function refocus(k) {
  const sel = k.r ? `.ck-book [data-r="${k.r}"]` : k.at ? `.ck-box [data-do="${k.act}"][data-at="${k.at}"]` : '';
  const n = sel ? ui.box.querySelector(sel) : null;
  if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } } else focusOn(overlayClose());
}
function focusOn(sel) {
  const n = ui.box && ui.box.querySelector(sel);
  if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
}

/** 🎵 단추 모양 (v468) — ⚙ 이벤트 배경음악을 끄면 단추도 숨긴다(섬·게임기와 같음) */
function drawMusic() {
  const b = $q('.ck-music');
  const on = cookMusicOn();
  b.hidden = !cookMusicAllowed();
  b.textContent = on ? '🎵' : '🔇';
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', on ? '음악 끄기' : '음악 켜기');
}
/** 🎵 지금 장면 — 손놀이(굽기·끓이기·섞기·얼리기와 양념 넣기) 중이면 'cook' · 나머지(고르기·📋 주문서·완성·요리책·내 요리)는 'prep' */
const musicProbe = () => (ui.open ? { scene: ui.phase === 'cook' && !ui.quiz ? 'cook' : 'prep' } : null); // 📋 주문서를 보는 동안은 고르기 장면 (v469)

/** 🍳 주방 열기 — opts.onClose = 닫을 때 (집 화면이 초점을 돌려받는다) */
export function openCook(opts = {}) {
  ensureBox();
  if (ui.open) return;
  ui.open = true;
  ui.seq += 1;
  ui.busy = false;
  ui.phase = 'board';
  ui.board = [];
  ui.seas = [];
  ui.eat = null;
  ui.gest = null;
  ui.onClose = opts.onClose || null;
  ui.lastFocus = document.activeElement;
  ui.box.hidden = false;
  drawStrip();
  drawTools();
  drawBoard();
  drawPal();
  cookQuizOpen(); // 📝 (v469) — 문제 원천을 뒤에서 불러 둔다
  cookMusicStart(musicProbe); // 🎵 (v468) — [🍳 요리하기]를 누른 손길 안에서 소리 장치를 깨운다 · ⚙ 설정도 여기서 다시 읽는다
  drawMusic(); // 그 다음에 단추(⚙ 배경음악을 껐으면 숨김)
  say('왼쪽 재료를 누르거나 도마로 끌어다 놓아요.');
  focusOn('.ck-x');
  // 🍜 라면 목록·봉지 받기 (v467 — 10분에 한 번까지) · 새로 받았으면 재료 줄만 다시(도마·초점은 그대로)
  const seq = ui.seq;
  // 이름·짝만 바뀌어도(받은 그림 0장) 다시 그린다 · 열린 📖 요리책도 · 초점은 같은 칸으로 (Codex 314차)
  const before = ramenSig();
  syncRamen().then((n) => {
    if (!ui.open || ui.seq !== seq || ui.drag || (n === 0 && ramenSig() === before)) return; // 끌고 있는 재료가 있으면 그대로(다음에 열 때 새로)
    drawStrip();
    if (ui.phase === 'board') drawBoard();
    if (!$q('.ck-book').hidden) {
      const f = document.activeElement;
      const keep = f && f.closest && f.closest('.ck-book') ? { r: f.dataset.r || '', at: '', act: f.dataset.do || '' } : null;
      drawBook();
      if (keep) refocus(keep);
    }
  }).catch(() => {});
}

/** 닫기 — 집을 닫을 때도(houseview.closeHouse) · 요리책은 저장된 대로 · 안을 비운다 */
export function closeCook() {
  if (!ui.open) return;
  ui.open = false;
  cookMusicStop(); // 🎵 (v468)
  cookQuizClose(); // 📝 (v469)
  ui.quiz = false;
  ui.star = false;
  ui.seq += 1;
  ui.busy = false;
  ui.gest = null;
  ui.stroke = null;
  cancelAnimationFrame(ui.raf);
  ui.raf = 0;
  if (ui.drag && ui.drag.ghost) ui.drag.ghost.remove();
  ui.drag = null;
  clearTimeout(ui.sayT);
  ui.box.hidden = true;
  for (const s of ['.ck-strip', '.ck-tools', '.ck-slots', '.ck-seas', '.ck-stage', '.ck-book', '.ck-box', '.ck-done']) $q(s).innerHTML = '';
  $q('.ck-stage').hidden = true;
  $q('.ck-book').hidden = true;
  $q('.ck-box').hidden = true;
  $q('.ck-done').hidden = true;
  $q('.ck-bubble').hidden = true;
  $q('.ck-palimg').removeAttribute('src');
  ui.phase = 'board';
  ui.board = [];
  ui.seas = [];
  ui.eat = null;
  ui.boxFromDone = false;
  setInert(false);
  const back = ui.lastFocus;
  ui.lastFocus = null;
  if (back && back.isConnected) { try { back.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
  const cb = ui.onClose;
  ui.onClose = null;
  if (cb) cb();
}

export function isCookOpen() {
  return ui.open;
}

// ───────────────────── 재료 줄 ─────────────────────

function drawStrip() {
  if (profileLoading()) return;
  const pf = getProfileSnapshot();
  const { foods, base, seas, fish, ramen, tops } = usableIngs(pf.items, dexOf(pf));
  const btn = (id, cls) => `<button type="button" class="ck-fi${cls}" data-id="${esc(id)}" aria-label="${esc(ing(id).ko)} ${isSeason(id) ? '양념 접시에' : '도마에'} 올리기">${ingIconHtml(id)}<span class="ck-fn">${esc(ing(id).ko)}</span></button>`;
  const bought = seas.some((id) => !ing(id).base);
  $q('.ck-strip').innerHTML = `<p class="ck-sl">🧊 냉장고에서</p>${foods.length ? `<div class="ck-sg">${foods.map((id) => btn(id, '')).join('')}</div>` : '<p class="ck-none">🥕 마트에서 음식을 사 오면 더 많이 만들 수 있어요</p>'}`
    + `<p class="ck-sl">늘 있어요</p><div class="ck-sg">${base.map((id) => btn(id, ' is-base')).join('')}</div>`
    + `<p class="ck-sl">🧂 양념</p><div class="ck-sg">${seas.map((id) => btn(id, ' is-sea')).join('')}</div>${bought ? '' : '<p class="ck-none">🥕 마트에서 케첩·간장 같은 양념도 살 수 있어요</p>'}`
    // 🎣 내가 낚은 물고기 · 🍜 라면 (v467)
    + `<p class="ck-sl">🎣 내가 낚은 물고기</p>${fish.length ? `<div class="ck-sg">${fish.map((id) => btn(id, ' is-fish')).join('')}</div>` : '<p class="ck-none">🎣 학습 낚시터에서 낚은 물고기로 생선 요리를 할 수 있어요</p>'}`
    + (ramen.length ? `<p class="ck-sl">🍜 라면</p><div class="ck-sg">${ramen.map((id) => btn(id, ' is-ramen')).join('')}</div>` : ramenList().length ? '<p class="ck-sl">🍜 라면</p><p class="ck-none">🥕 마트에서 라면도 살 수 있어요</p>' : '')
    // 🧅 라면·떡볶이 재료 (v471)
    + `<p class="ck-sl">🧅 라면·떡볶이 재료</p>${tops.length ? `<div class="ck-sg">${tops.map((id) => btn(id, ' is-top')).join('')}</div>` : '<p class="ck-none">🥕 마트에서 대파·떡 같은 재료도 살 수 있어요</p>'}`;
}
function wireStrip() {
  const strip = $q('.ck-strip');
  strip.addEventListener('pointerdown', (e) => {
    const fi = e.target.closest('.ck-fi');
    if (!fi || ui.phase !== 'board') return;
    ui.drag = { id: fi.dataset.id, x0: e.clientX, y0: e.clientY, pid: e.pointerId, ghost: null };
    try { fi.setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ }
  });
  strip.addEventListener('pointermove', (e) => {
    const d = ui.drag;
    if (!d || e.pointerId !== d.pid) return;
    if (!d.ghost && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 10) {
      d.ghost = el('div', 'ck-ghost');
      d.ghost.innerHTML = ingIconHtml(d.id);
      ui.box.appendChild(d.ghost);
    }
    if (d.ghost) { d.ghost.style.left = `${e.clientX}px`; d.ghost.style.top = `${e.clientY}px`; }
  });
  const end = (e, cancel) => {
    const d = ui.drag;
    if (!d || e.pointerId !== d.pid) return;
    ui.drag = null;
    if (!d.ghost) { if (!cancel) addItem(d.id); return; } // 누르기 = 올리기
    d.ghost.remove();
    if (cancel) return;
    const r = $q('.ck-board').getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) addItem(d.id);
    else say('도마 위에 놓아요.');
  };
  strip.addEventListener('pointerup', (e) => end(e, false));
  strip.addEventListener('pointercancel', (e) => end(e, true));
  // ⌨️ 키보드(Enter·Space)는 click만 온다(detail 0) — 손가락 누르기는 위에서 올렸다
  strip.addEventListener('click', (e) => { const fi = e.target.closest('.ck-fi'); if (fi && e.detail === 0) addItem(fi.dataset.id); });
}

const mk = (id) => ({ id, st: prepOf(id) ? 'whole' : 'ready' });
// 🎣 'gut'도 쓱 그어야 준비 (Codex 314차 — 올리자마자 「준비 끝」이 되어 손질 없이 요리됐다)
const ready = (it) => (prepOf(it.id) === 'cut' || prepOf(it.id) === 'gut' ? it.st === 'piece' : prepOf(it.id) === 'crack' ? it.st === 'cracked' : true);
const allReady = () => ui.board.length > 0 && ui.board.every(ready);
const READY_LINE = '준비 끝! 위에서 도구를 골라요 — 🥣 섞기 · 🍳 굽기 · 🍲 끓이기 · 🧊 얼리기';

function addItem(id) {
  if (ui.phase !== 'board' || !ui.open) return;
  const g = ing(id);
  const pf = getProfileSnapshot();
  if (!canUse(pf.items, id, dexOf(pf))) { say(g.fish ? `🎣 낚시터에서 ${g.ko}${eul(g.ko)} 낚으면 쓸 수 있어요.` : `🛒 마트에서 ${g.ko}${eul(g.ko)} 사 와요.`); return; }
  if (isSeason(id)) { addSea(id); return; }
  if (ui.board.some((x) => x.id === id)) { say(`${named(id)}${eun(g.ko)} 벌써 도마에 있어요.`); return; }
  if (ui.board.length >= BOARD_MAX) { say('도마가 꽉 찼어요 — ✕로 하나 내리고 올려요.'); return; }
  ui.board.push(mk(id));
  sound('plop');
  drawBoard();
  if (allReady()) { say(`${named(id)}${eul(g.ko)} 올렸어요. ${READY_LINE}`); return; }
  const p = prepOf(id);
  say(p === 'cut' ? `${named(id)}${eul(g.ko)} 손가락으로 쓱 그어 잘라요.` : p === 'gut' ? `${named(id)}${eul(g.ko)} 쓱 한 번 그어 손질해요.` : p === 'crack' ? '🥚 달걀은 톡 눌러 깨요.' : `${named(id)}${eul(g.ko)} 올렸어요.`);
}
function onRemove(i) {
  if (ui.phase !== 'board' || !ui.board[i]) return;
  const it = ui.board.splice(i, 1)[0];
  drawBoard();
  say(`${named(it.id)}${eul(ing(it.id).ko)} 내렸어요.`);
}
/** 🧂 양념 접시에 (v465) — 두 가지까지 · 넣는 건 요리가 다 익은 뒤 */
function addSea(id) {
  const g = ing(id);
  if (ui.seas.includes(id)) { say(`${named(id)}${eun(g.ko)} 벌써 양념 접시에 있어요.`); return; }
  if (ui.seas.length >= SEASON_MAX) { say('양념 접시가 꽉 찼어요 — ✕로 하나 내리고 올려요.'); return; }
  ui.seas.push(id);
  sound('plop');
  drawBoard();
  say(`${named(id)}${eul(g.ko)} 양념 접시에 올렸어요 — 요리가 다 익으면 마지막에 넣어요.${ui.board.length ? '' : ' 도마에 재료도 올려요.'}`);
}
function onRemoveSea(i) {
  if (ui.phase !== 'board' || !ui.seas[i]) return;
  const id = ui.seas.splice(i, 1)[0];
  drawBoard();
  say(`${named(id)}${eul(ing(id).ko)} 내렸어요.`);
}

// ───────────────────── 도마 ─────────────────────

function pieces(it) {
  const g = ing(it.id);
  if (g.fish || g.ramen) return `<span class="ck-pc is-pic${it.st === 'piece' ? ' is-gut' : ''}">${ingIconHtml(it.id)}</span>`; // 🎣·🍜 그림 그대로 (v467 — 손질하면 칼집)
  if (g.top) { // 🧅 (v471) 통째 → 반으로 → 다 썬 그림
    const t = topById(it.id);
    const pic = (src) => `<img class="ck-fimg is-top" src="${esc(src)}" alt="" draggable="false" decoding="async">`;
    if (it.st === 'half') return `<span class="ck-pc is-pic is-h1">${pic(g.img)}</span><span class="ck-pc is-pic is-h2">${pic(g.img)}</span>`;
    return `<span class="ck-pc is-pic">${pic(it.st === 'piece' && t && t.cut ? t.cut : g.img)}</span>`;
  }
  const e = esc(g.emoji);
  if (it.st === 'half') return `<span class="ck-pc is-h1">${e}</span><span class="ck-pc is-h2">${e}</span>`;
  if (it.st === 'piece') return [1, 2, 3, 4].map((q) => `<span class="ck-pc is-q${q}">${e}</span>`).join('');
  if (it.st === 'cracked') return `<span class="ck-yolk"></span><span class="ck-pc is-eb">${e}</span><span class="ck-pc is-et">${e}</span>`;
  return `<span class="ck-pc">${e}</span>`;
}
function tagOf(it) {
  if (ready(it)) return '<span class="ck-tag is-ok">✓ 준비</span>';
  if (prepOf(it.id) === 'crack') return '<span class="ck-tag">톡 눌러 깨요</span>';
  if (prepOf(it.id) === 'gut') return '<span class="ck-tag">쓱 그어 손질해요</span>';
  return `<span class="ck-tag">${it.st === 'half' ? '한 번 더 쓱!' : '쓱 그어 잘라요'}</span>`;
}
function drawBoard() {
  const slots = [];
  for (let i = 0; i < BOARD_MAX; i++) {
    const it = ui.board[i];
    slots.push(it
      ? `<div class="ck-slot" data-i="${i}"><div class="ck-it is-${it.st}">${pieces(it)}</div>${tagOf(it)}<button type="button" class="ck-rm" data-i="${i}" aria-label="${esc(ing(it.id).ko)} 내리기">✕</button></div>`
      : '<div class="ck-slot is-empty" aria-hidden="true">+</div>');
  }
  $q('.ck-slots').innerHTML = slots.join('');
  $q('.ck-seas').innerHTML = `<span class="ck-sel">🧂 양념 접시</span>${Array.from({ length: SEASON_MAX }, (_, k) => { const id = ui.seas[k]; return id ? `<div class="ck-ss">${ingIconHtml(id)}<span class="ck-fn">${esc(ing(id).ko)}</span><button type="button" class="ck-rm" data-s="${k}" aria-label="${esc(ing(id).ko)} 내리기">✕</button></div>` : '<div class="ck-ss is-empty" aria-hidden="true">+</div>'; }).join('')}`;
  $q('.ck-tools').classList.toggle('is-ready', allReady() && ui.phase === 'board');
}

function wireBoard() {
  const board = $q('.ck-board');
  const trail = $q('.ck-trail');
  const knife = $q('.ck-knife');
  const local = (e) => { const r = board.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const addPt = (e) => {
    const s = ui.stroke;
    const [x, y] = local(e);
    s.pts.push(`${Math.round(x)},${Math.round(y)}`);
    if (s.pts.length > 18) s.pts.shift();
    trail.firstElementChild.setAttribute('points', s.pts.join(' '));
    knife.hidden = false;
    knife.style.left = `${x}px`;
    knife.style.top = `${y}px`;
  };
  board.addEventListener('pointerdown', (e) => {
    if (ui.phase !== 'board' || e.target.closest('.ck-rm')) return;
    const slot = e.target.closest('.ck-slot[data-i]');
    ui.stroke = { pid: e.pointerId, pts: [], moved: 0, box: {}, done: new Set(), tapI: slot ? Number(slot.dataset.i) : -1, last: [e.clientX, e.clientY] };
    try { board.setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ }
    trail.setAttribute('viewBox', `0 0 ${board.clientWidth} ${board.clientHeight}`);
    trail.classList.remove('is-off');
    addPt(e);
  });
  board.addEventListener('pointermove', (e) => {
    const s = ui.stroke;
    if (!s || e.pointerId !== s.pid || ui.phase !== 'board') return;
    s.moved += Math.hypot(e.clientX - s.last[0], e.clientY - s.last[1]);
    s.last = [e.clientX, e.clientY];
    addPt(e);
    for (const sl of $q('.ck-slots').querySelectorAll('.ck-slot[data-i]')) {
      const i = Number(sl.dataset.i);
      const it = ui.board[i];
      const pp = it ? prepOf(it.id) : '';
      if (!it || s.done.has(i) || (pp !== 'cut' && pp !== 'gut') || it.st === 'piece') continue;
      const r = sl.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
      const b = s.box[i] || (s.box[i] = { x0: e.clientX, x1: e.clientX, y0: e.clientY, y1: e.clientY });
      b.x0 = Math.min(b.x0, e.clientX); b.x1 = Math.max(b.x1, e.clientX);
      b.y0 = Math.min(b.y0, e.clientY); b.y1 = Math.max(b.y1, e.clientY);
      if (b.x1 - b.x0 >= r.width * CUT_W || b.y1 - b.y0 >= r.height * CUT_H) { s.done.add(i); cutAt(i); }
    }
  });
  const end = (e) => {
    const s = ui.stroke;
    if (!s || e.pointerId !== s.pid) return;
    ui.stroke = null;
    trail.classList.add('is-off');
    knife.hidden = true;
    if (s.moved > TAP_PX || s.tapI < 0 || ui.phase !== 'board') return;
    const it = ui.board[s.tapI];
    if (!it) return;
    if (prepOf(it.id) === 'crack' && it.st === 'whole') {
      it.st = 'cracked';
      sound('plop');
      drawBoard();
      say(allReady() ? `톡! 🥚 달걀을 깼어요. ${READY_LINE}` : '톡! 🥚 달걀을 깼어요.');
      return;
    }
    if ((prepOf(it.id) === 'cut' || prepOf(it.id) === 'gut') && it.st !== 'piece') say(`누르지 말고, ${ing(it.id).emoji || ing(it.id).ko} 위를 손가락으로 쓱 그어요 ↔️`);
  };
  board.addEventListener('pointerup', end);
  board.addEventListener('pointercancel', end);
}
function cutAt(i) {
  const it = ui.board[i];
  if (prepOf(it.id) === 'gut') { // 🎣 쓱 한 번이면 손질 끝 (v467)
    it.st = 'piece';
    sound('tick');
    drawBoard();
    say(allReady() ? `쓱! ${named(it.id)} 손질 끝. ${READY_LINE}` : `쓱! ${named(it.id)} 손질 끝.`);
    return;
  }
  it.st = it.st === 'whole' ? 'half' : 'piece';
  sound('tick');
  drawBoard();
  if (it.st === 'half') { say(`싹둑! ${ing(it.id).emoji || ing(it.id).ko} 반으로 — 한 번 더 쓱!`); return; }
  const done = it.id === 'top_scallion' ? '대파를 송송 썰었어요' : `${named(it.id)} 다 잘랐어요`; // 🧅 대파는 송송 (v471)
  say(allReady() ? `싹둑! ${done}. ${READY_LINE}` : `싹둑! ${done}.`);
}

// ───────────────────── 도구 · 손놀이 ─────────────────────

const TOOL_SVG = {
  pan: '<ellipse cx="52" cy="46" rx="40" ry="22" fill="#2f3640"/><ellipse cx="52" cy="43" rx="34" ry="17" fill="#4b5563"/><rect x="88" y="38" width="30" height="9" rx="4.5" fill="#2f3640"/>',
  pot: '<rect x="18" y="24" width="84" height="46" rx="10" fill="#c7d0d9" stroke="#7b8794" stroke-width="3"/><ellipse cx="60" cy="25" rx="42" ry="8" fill="#8fb8de" stroke="#7b8794" stroke-width="3"/><rect x="3" y="32" width="17" height="8" rx="4" fill="#7b8794"/><rect x="100" y="32" width="17" height="8" rx="4" fill="#7b8794"/>',
  bowl: '<path d="M12 28 Q60 104 108 28 Z" fill="#ffffff" stroke="#9fb3c8" stroke-width="3"/><path d="M24 46 Q60 74 96 46" fill="none" stroke="#74c0fc" stroke-width="5"/><ellipse cx="60" cy="28" rx="48" ry="9" fill="#eef4fa" stroke="#9fb3c8" stroke-width="3"/>',
  ice: '<rect x="10" y="16" width="100" height="52" rx="8" fill="#d0ebff" stroke="#4dabf7" stroke-width="3"/>'
    + [18, 47, 76].map((x) => [22, 44].map((y) => `<rect class="ck-cell" x="${x}" y="${y}" width="26" height="18" rx="4" fill="#ffffff" stroke="#74c0fc" stroke-width="2"/>`).join('')).join(''),
};
const FIRE = '<g class="ck-fire"><rect x="14" y="92" width="92" height="8" rx="3" fill="#3b4652"/><path d="M34 92 q4 -12 8 0 z" fill="#ff922b"/><path d="M50 92 q5 -15 10 0 z" fill="#fa5252"/><path d="M68 92 q4 -12 8 0 z" fill="#ff922b"/></g>';
const toolSvg = (t, big) => `<svg viewBox="0 0 120 ${big ? 100 : 80}" aria-hidden="true">${TOOL_SVG[t]}${big && (t === 'pan' || t === 'pot') ? FIRE : ''}</svg>`;

function drawTools() {
  $q('.ck-tools').innerHTML = TOOL_IDS.map((t) => `<button type="button" class="ck-tool" data-t="${t}" aria-label="${TOOLS[t].ko}에 넣어 ${TOOLS[t].act}">${toolSvg(t)}<span class="ck-tl">${TOOLS[t].emoji} ${TOOLS[t].ko}</span><span class="ck-en">${TOOLS[t].en}</span></button>`).join('');
  $q('.ck-tools').classList.toggle('is-ready', allReady() && ui.phase === 'board');
}
function onTool(t) {
  if (ui.phase !== 'board' || !TOOLS[t]) return;
  sfxUnlock();
  if (!ui.board.length) { say('먼저 왼쪽에서 재료를 도마에 올려요.'); return; }
  const i = ui.board.findIndex((x) => !ready(x));
  if (i >= 0) {
    const it = ui.board[i];
    say(prepOf(it.id) === 'crack' ? '🥚 달걀을 먼저 톡 눌러 깨요!' : prepOf(it.id) === 'gut' ? `${named(it.id)}${eul(ing(it.id).ko)} 먼저 쓱 그어 손질해요!` : `${named(it.id)}${eul(ing(it.id).ko)} 먼저 쓱 그어 잘라요!`);
    const n = $q(`.ck-slot[data-i="${i}"] .ck-it`);
    if (n) { n.classList.remove('is-wig'); void n.offsetWidth; n.classList.add('is-wig'); }
    return;
  }
  cook(t);
}

function wireStage() {
  const st = $q('.ck-stage');
  st.addEventListener('pointerdown', (e) => { if (!ui.gest) return; try { st.setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ } ui.gest.down(e); });
  st.addEventListener('pointermove', (e) => { if (ui.gest) ui.gest.move(e); });
  st.addEventListener('pointerup', (e) => { if (ui.gest) ui.gest.up(e); });
  st.addEventListener('pointercancel', (e) => { if (ui.gest) ui.gest.up(e); });
}
function setBar(p, ms) {
  const b = $q('.ck-bar i');
  if (!b) return;
  b.style.transition = ms ? `width ${ms}ms linear` : 'none';
  b.style.width = `${Math.max(0, Math.min(100, p * 100))}%`;
}
async function fill(ms) {
  setBar(0);
  const b = $q('.ck-bar i');
  if (b) void b.offsetWidth;
  setBar(1, ms);
  await wait(ms);
}
const guide = (t) => { const g = $q('.ck-guide'); if (g) g.textContent = t; };
/** 위(-1)·아래(1)로 쓱 */
function waitSwipe(dir) {
  return new Promise((res) => {
    let y0 = null;
    ui.gest = {
      down: (e) => { y0 = e.clientY; },
      move: (e) => { if (y0 === null) return; const dy = e.clientY - y0; if ((dir < 0 && dy < -SWIPE_PX) || (dir > 0 && dy > SWIPE_PX)) { y0 = null; ui.gest = null; res(); } },
      up: () => { y0 = null; },
    };
  });
}
/** 빙글빙글 — 도구 가운데를 돌아간 각도를 모은다(어느 쪽으로 돌아도) · 가운데 바로 위 흔들기는 안 센다 */
function waitStir(turns) {
  const sv = $q('.ck-sv');
  const sf = $q('.ck-sf');
  const sp = $q('.ck-spoon');
  const stage = $q('.ck-stage');
  const need = turns * Math.PI * 2;
  return new Promise((res) => {
    let st = { last: null, acc: 0, run: 0, skip: false };
    let held = false;
    // 🛟 어떤 모양으로든 오래 저으면 찬다 — 손가락이 움직인 길이(px)가 고리 둘레 × 바퀴 수 × STIR_PATH_X (실패 없음 · Codex 279차)
    let path = 0;
    let xy = null;
    const pathNeed = () => turns * Math.PI * sv.getBoundingClientRect().width * STIR_RING * STIR_PATH_X;
    // 도구 가운데를 둘러싼 각 · 가운데 둘레 안인가
    const at = (e) => {
      const r = sv.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.35;
      return [Math.atan2(e.clientY - cy, e.clientX - cx), Math.hypot(e.clientX - cx, e.clientY - cy) < r.width * STIR_CORE];
    };
    const spoon = (e) => { const r = stage.getBoundingClientRect(); sp.hidden = false; sp.style.left = `${e.clientX - r.left}px`; sp.style.top = `${e.clientY - r.top}px`; };
    ui.gest = {
      down: (e) => { const [a, near] = at(e); st = { ...stirRelease(st), last: near ? null : a }; held = true; xy = [e.clientX, e.clientY]; spoon(e); },
      move: (e) => {
        if (!held) return;
        spoon(e);
        const [a, near] = at(e);
        st = stirStep(st, a, near);
        if (xy) path += Math.hypot(e.clientX - xy[0], e.clientY - xy[1]);
        xy = [e.clientX, e.clientY];
        sf.style.transform = `rotate(${Math.round(((st.acc + st.run) * 180) / Math.PI + path * 0.2)}deg)`;
        const p = stirProgress(st, need, path, pathNeed());
        setBar(p);
        if (p >= 1) { ui.gest = null; sp.hidden = true; res(); }
      },
      up: () => { st = stirRelease(st); held = false; xy = null; sp.hidden = true; setBar(stirProgress(st, need, path, pathNeed())); },
    };
  });
}
/** 꾹 누르고 있기 — 뗐다 다시 누르면 이어서 · 칸이 차례로 찬다 */
function waitHold(ms, color) {
  const cells = [...$q('.ck-sv').querySelectorAll('.ck-cell')];
  return new Promise((res) => {
    let t0 = null;
    let got = 0;
    const seq = ui.seq;
    // 그림 틀은 제 차례·제 손놀이일 때만 — 닫았다 다시 연 뒤 늦게 온 틀이 새 손놀이를 지우지 않게 (Codex 274차)
    const g = {
      down: () => { if (t0 !== null) return; t0 = performance.now(); ui.raf = requestAnimationFrame(tick); },
      move: () => {},
      up: () => { if (t0 === null) return; got += performance.now() - t0; t0 = null; cancelAnimationFrame(ui.raf); },
    };
    const tick = () => {
      if (!ui.open || ui.seq !== seq || ui.gest !== g || t0 === null) return;
      const p = (got + performance.now() - t0) / ms;
      setBar(p);
      cells.forEach((c, i) => c.setAttribute('fill', p >= (i + 1) / cells.length - 0.02 ? color : '#ffffff'));
      if (p >= 1) { ui.gest = null; res(); return; }
      ui.raf = requestAnimationFrame(tick);
    };
    ui.gest = g;
  });
}

/** 🧂 흔들어 뿌리기 (v465) — 누른 채 움직인 길이가 SHAKE_PX면 끝 · 어느 쪽으로 흔들어도 (실패 없음) */
function waitShake() {
  const spx = $q('.ck-spx');
  return new Promise((res) => {
    let xy = null;
    let path = 0;
    ui.gest = {
      down: (e) => { xy = [e.clientX, e.clientY]; spx.classList.add('is-on'); },
      move: (e) => {
        if (!xy) return;
        path += Math.hypot(e.clientX - xy[0], e.clientY - xy[1]);
        xy = [e.clientX, e.clientY];
        spx.style.transform = `rotate(${Math.round(Math.sin(path / 18) * 24)}deg)`;
        setBar(path / SHAKE_PX);
        if (path >= SHAKE_PX) { ui.gest = null; spx.classList.remove('is-on'); res(); }
      },
      up: () => { xy = null; spx.classList.remove('is-on'); },
    };
  });
}
/** 🧂 꾹 짜기 (v465) — 누르고 있는 동안 차오른다 · 뗐다 다시 누르면 이어서 */
function waitPress(ms) {
  const spx = $q('.ck-spx');
  return new Promise((res) => {
    let t0 = null;
    let got = 0;
    const seq = ui.seq;
    const g = {
      down: () => { if (t0 !== null) return; t0 = performance.now(); spx.classList.add('is-on'); ui.raf = requestAnimationFrame(tick); },
      move: () => {},
      up: () => { if (t0 === null) return; got += performance.now() - t0; t0 = null; spx.classList.remove('is-on'); cancelAnimationFrame(ui.raf); },
    };
    const tick = () => {
      if (!ui.open || ui.seq !== seq || ui.gest !== g || t0 === null) return;
      const q = (got + performance.now() - t0) / ms;
      setBar(q);
      if (q >= 1) { ui.gest = null; spx.classList.remove('is-on'); res(); return; }
      ui.raf = requestAnimationFrame(tick);
    };
    ui.gest = g;
  });
}

// ───────────────────── 🍜 라면 끓이기 (v471) ─────────────────────

/** 라면 냄비 — 위에서 내려다본 넓은 냄비(안이 보이게) · 불 */
const RAMEN_POT = '<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="10" y="40" width="100" height="46" rx="12" fill="#c7d0d9" stroke="#7b8794" stroke-width="3"/>'
  + '<rect x="-2" y="50" width="14" height="8" rx="4" fill="#7b8794"/><rect x="108" y="50" width="14" height="8" rx="4" fill="#7b8794"/>'
  + `<ellipse cx="60" cy="41" rx="52" ry="28" fill="#aab4bf" stroke="#7b8794" stroke-width="3"/><ellipse cx="60" cy="42" rx="48" ry="25" fill="#5c6670"/>${FIRE}</svg>`;
/** 국물 색 · 비빔 소스 색 (라면 그릇 꼴마다) */
const SOUP_C = { red: '#e8590c', white: '#eadcbc', udon: '#d4a04a' };
const SAUCE_C = { jjajang: '#3b2412', fried: '#c2410c', bibim: '#d9480f', cream: '#f0c89c' };
/** 냄비 안 — 물(국물) · 면 · 비빔 소스 · 고명 그림 / 냄비 위 — 라면 봉지(받아 둔 진짜 봉지 · 없으면 🍜) */
function ramenLayer(main) {
  const rid = main.find((id) => ing(id).ramen);
  const bag = rid ? bagUrl(ing(rid).ramen) : '';
  return '<div class="ck-rp"><i class="ck-rw"></i><img class="ck-rn" src="img/cook/rm_block.webp" alt="" draggable="false" decoding="async" hidden><i class="ck-rs"></i><span class="ck-rts"></span></div>'
    + `<span class="ck-rbag" hidden>${bag ? `<img src="${esc(bag)}" alt="" draggable="false" decoding="async">` : '<b>🍜</b>'}<i>⬇️</i></span>`;
}
/** 🥚 달걀 넣는 법 고르기 */
const EGG_ASK = '<div class="ck-eggq" hidden><button type="button" class="btn" data-egg="whole">🍳 톡 깨서 그대로<small>반숙 달걀</small></button><button type="button" class="btn" data-egg="beat">🥢 휘휘 풀어서<small>몽글몽글 달걀</small></button></div>';
/** 🥚 고를 때까지 (닫히면 그대로 — 다른 손놀이와 같다) */
function waitEgg() {
  const box = $q('.ck-eggq');
  box.hidden = false;
  try { box.querySelector('button').focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ }
  return new Promise((res) => {
    const on = (e) => {
      const b = e.target.closest('[data-egg]');
      if (!b) return;
      box.removeEventListener('click', on);
      box.hidden = true;
      res(b.dataset.egg);
    };
    box.addEventListener('click', on);
  });
}
/** 냄비 안 고명 그림 다시 — 넣은 차례 그대로 · 방금 넣은 것은 떨어지는 움직임 */
function drawPot(added, fresh) {
  const box = $q('.ck-rts');
  if (box) box.innerHTML = overHtml(ramenOver('pot', added), TOP_OVER[fresh] || '');
}
/** 흔들어 넣기(수프·소스·송송 파) — 손에 든 그림 */
async function shakeIn(src, line) {
  const spx = $q('.ck-spx');
  spx.innerHTML = `<img class="ck-fimg" src="${esc(src)}" alt="" draggable="false" decoding="async">`;
  spx.className = 'ck-spx is-shake';
  spx.style.transform = '';
  spx.hidden = false;
  guide(line);
  setBar(0);
  await waitShake();
  spx.hidden = true;
}
/**
 * 🍜 라면 끓이기 — 진짜 차례: 물 끓이기 → 봉지 뜯어 면 → 수프(국물 라면) → 단단한 고명 퐁당 → 🥢 면 풀기 →
 * (국물 없는 라면: 물 따라 버리기 → 소스 → 비비기) → 🥚 달걀(톡 그대로 / 휘휘 풀어서) → 🧀 치즈 → 송송 파
 * → { beat: 달걀을 풀었나 } · 닫혔으면 null
 */
async function cookRamen(alive, main, dish) {
  const sv = $q('.ck-sv');
  const rp = $q('.ck-rp');
  const rn = $q('.ck-rn');
  const dry = RAMEN_DRY.has(dish.bowl);
  const others = main.filter((id) => !ing(id).ramen);
  const LATE = new Set(['food_egg', 'food_cheese', 'top_scallion']);
  const added = [];
  sv.classList.add('is-hot'); guide('보글보글… 물이 끓어요'); await fill(COOK_MS.boil); if (!alive()) return null;
  const bag = $q('.ck-rbag');
  bag.hidden = false;
  guide('🍜 봉지를 아래로 쓱! 뜯어서 면을 넣어요 ⬇️'); setBar(0); await waitSwipe(1); if (!alive()) return null;
  bag.classList.add('is-torn'); sound('whoosh'); await wait(320); if (!alive()) return null;
  bag.hidden = true;
  rn.hidden = false; rn.classList.add('is-drop'); sound('plop'); guide('면이 퐁당!'); await wait(450); if (!alive()) return null;
  if (!dry) {
    await shakeIn('img/cook/rm_soup.webp', '수프 봉지를 좌우로 흔들어 솔솔 넣어요 ↔️'); if (!alive()) return null;
    rp.style.setProperty('--soup', SOUP_C[dish.bowl] || SOUP_C.red); rp.classList.add('is-soup'); sound('plop'); await wait(300); if (!alive()) return null;
  }
  for (const id of others) {
    if (LATE.has(id)) continue;
    added.push(id); drawPot(added, id); sound('plop'); guide(`${named(id)} 퐁당!`); await wait(420); if (!alive()) return null;
  }
  guide('🥢 젓가락으로 면을 휘휘 풀어요'); setBar(0); await waitStir(1); if (!alive()) return null;
  rn.src = 'img/cook/rm_noodle.webp'; rn.classList.remove('is-drop'); rn.classList.add('is-loose');
  if (dry) {
    guide('냄비를 기울여 물을 따라 버려요 — 아래로 쓱 ⬇️'); setBar(0); await waitSwipe(1); if (!alive()) return null;
    sv.classList.add('is-tilt'); rp.classList.add('is-drained'); sound('splash'); await wait(650); if (!alive()) return null;
    sv.classList.remove('is-tilt');
    await shakeIn('img/cook/rm_soup.webp', '소스를 넣어요 — 좌우로 흔들어요 ↔️'); if (!alive()) return null;
    rp.style.setProperty('--sauce', SAUCE_C[dish.bowl] || SAUCE_C.jjajang); rp.classList.add('is-sauce'); sound('plop');
    guide('🥢 빙글빙글 비벼요'); setBar(0); await waitStir(1); if (!alive()) return null;
  }
  let beat = false;
  if (others.includes('food_egg')) {
    guide('🥚 달걀은 어떻게 넣을까요?');
    const how = await waitEgg(); if (!alive()) return null;
    if (how === 'beat') {
      guide('🥢 빙글빙글 저어 달걀을 풀어요'); setBar(0); await waitStir(0.75); if (!alive()) return null;
      beat = true; added.push(EGG_BEAT); drawPot(added, EGG_BEAT); guide('몽글몽글 달걀 완성!');
    } else { added.push('food_egg'); drawPot(added, 'food_egg'); guide('톡! 달걀을 그대로 넣었어요'); }
    sound('plop'); await wait(420); if (!alive()) return null;
  }
  if (others.includes('food_cheese')) { added.push('food_cheese'); drawPot(added, 'food_cheese'); guide('🧀 치즈 한 장 쏙!'); sound('plop'); await wait(420); if (!alive()) return null; }
  if (others.includes('top_scallion')) {
    await shakeIn('img/cook/tp_scallion_cut.webp', '마지막으로 송송 썬 파를 솔솔 — 좌우로 흔들어요 ↔️'); if (!alive()) return null;
    added.push('top_scallion'); drawPot(added, 'top_scallion'); sound('plop'); await wait(320); if (!alive()) return null;
  }
  sv.classList.remove('is-hot');
  return { beat };
}

async function cook(tool) {
  ui.phase = 'cook';
  ui.seq += 1;
  const seq = ui.seq;
  const main = ui.board.map((x) => x.id);
  const seas = ui.seas.slice();
  let ids = [...main, ...seas];
  ui.tool = tool;
  ui.ids = ids;
  $q('.ck-tools').classList.remove('is-ready');
  const alive = () => ui.open && ui.seq === seq && ui.phase === 'cook';
  // 📝 📋 주문서 (v469) — 차례면 손놀이 앞에 한 문제(틀려도 요리는 그대로 · 맞히면 ✨ 정성 가득) · 차례가 아니면 바로 손놀이
  ui.star = false;
  let quizAsked = false;
  say(''); // 「준비 끝! 도구를 골라요」가 주문서 아래에 남지 않게
  {
    const st0 = $q('.ck-stage');
    st0.className = 'ck-stage is-quiz';
    st0.innerHTML = '<div class="ck-qwrap"></div>';
    st0.hidden = false;
    ui.quiz = true;
    let r = { asked: false, ok: false };
    try { r = await cookQuizTurn($q('.ck-qwrap'), alive); } catch { r = { asked: false, ok: false }; }
    if (!alive()) return; // 늦게 끝난 옛 판이 새로 연 주방의 주문서 표시를 끄지 않게 (Codex 318 P3 — 닫을 때 closeCook이 끈다)
    ui.quiz = false;
    ui.star = !!(r.asked && r.ok);
    quizAsked = !!r.asked;
  }
  const T = TOOLS[tool];
  const pre = dishOf(tool, ids);
  const isRamen = tool === 'pot' && !!pre && pre.kind === 'ramen'; // 🍜 냄비 라면은 진짜 끓이는 차례로 (v471)
  const extra = tool === 'pot' ? '<span class="ck-bub" style="left:30%"></span><span class="ck-bub" style="left:52%;animation-delay:.3s"></span><span class="ck-bub" style="left:68%;animation-delay:.6s"></span>'
    : tool === 'pan' ? '<span class="ck-sz" style="left:16%;top:16%">지글</span><span class="ck-sz" style="right:22%;top:8%;animation-delay:.35s">지글</span>' : '';
  const st = $q('.ck-stage');
  st.className = 'ck-stage';
  st.innerHTML = `<div class="ck-sw"><span class="ck-en">${T.en}</span><span>${T.emoji} ${T.ko}</span></div>`
    + `<div class="ck-sv is-${tool}${isRamen ? ' is-ramen' : ''}"><div class="ck-svin">${isRamen ? RAMEN_POT : toolSvg(tool, true)}${tool === 'pot' || tool === 'bowl' ? '<span class="ck-ring"></span>' : ''}${isRamen ? ramenLayer(main) : ''}`
    + `<div class="ck-sf">${main.map((id) => { const g = ing(id); return g.fish || g.ramen || g.top ? `<span class="is-pic">${ingIconHtml(id)}</span>` : `<span>${esc(g.emoji)}</span>`; }).join('')}</div><div class="ck-stop"></div>${extra}<span class="ck-up">⬆️</span><span class="ck-spx" hidden></span></div>`
    + `${tool === 'ice' ? '<div class="ck-frz">❄️ 냉동실</div>' : ''}${isRamen ? EGG_ASK : ''}</div>`
    + '<p class="ck-guide" aria-live="polite"></p><div class="ck-bar"><i></i></div><span class="ck-spoon" hidden>🥄</span>';
  st.hidden = false;
  say('');
  if (quizAsked) { st.setAttribute('tabindex', '-1'); st.setAttribute('aria-label', '요리 무대'); try { st.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } } // 주문서 단추가 사라진 뒤 초점은 무대로 (Codex 318 P3)
  const sv = $q('.ck-sv');
  const sf = $q('.ck-sf');
  if (tool === 'pan') {
    sv.classList.add('is-hot'); guide('지글지글… 기다려요'); await fill(COOK_MS.sizzle); if (!alive()) return;
    sv.classList.add('is-askup'); guide('위로 쓱! 뒤집어요'); setBar(0); await waitSwipe(-1); if (!alive()) return;
    sv.classList.remove('is-askup'); sf.classList.add('is-flip'); sound('whoosh'); guide('휙!'); await wait(600); if (!alive()) return;
    guide('조금만 더…'); await fill(COOK_MS.after); if (!alive()) return;
    sv.classList.remove('is-hot');
  } else if (tool === 'pot' && isRamen) {
    const r = await cookRamen(alive, main, pre); if (!r || !alive()) return;
    if (r.beat) { ids = ids.map((id) => (id === 'food_egg' ? EGG_BEAT : id)); ui.ids = ids; } // 🥚 휘휘 풀었으면 푼 달걀로 — 보관·주기도 같은 요리
  } else if (tool === 'pot') {
    sv.classList.add('is-hot'); guide('보글보글… 물이 끓어요'); await fill(COOK_MS.boil); if (!alive()) return;
    guide('🥄 빙글빙글 저어요'); setBar(0); await waitStir(STIR_TURNS.pot); if (!alive()) return;
    sv.classList.remove('is-hot');
  } else if (tool === 'bowl') {
    guide('🥄 빙글빙글 섞어요'); setBar(0); await waitStir(STIR_TURNS.bowl); if (!alive()) return;
  } else {
    guide('얼음틀을 꾹 누르고 있으면 부어져요'); setBar(0); await waitHold(COOK_MS.pour, ICE_COLOR[main[0]] || '#cfe8ff'); if (!alive()) return;
    st.classList.add('is-frz'); guide('아래로 쓱! 냉동실에 쏙'); setBar(0); await waitSwipe(1); if (!alive()) return;
    sv.classList.add('is-down'); await wait(450); if (!alive()) return;
    sv.classList.add('is-frost'); guide('꽁꽁 얼어라…'); await fill(COOK_MS.frost); if (!alive()) return;
  }
  // 🧂 양념은 다 익은 뒤 마지막에 (v465) — 가루는 흔들어 뿌리기 · 소스는 꾹 짜기 · 넣은 양념이 요리 위에 그려진다
  const spx = $q('.ck-spx');
  const stop = $q('.ck-stop');
  for (let k = 0; k < seas.length; k++) {
    const sp = seasonById(seas[k]);
    spx.innerHTML = ingIconHtml(sp.id);
    spx.hidden = false;
    spx.className = `ck-spx is-${sp.act}`;
    spx.style.transform = '';
    setBar(0);
    if (sp.act === 'shake') { guide(`${named(sp.id)} — 좌우로 흔들어 뿌려요 ↔️`); await waitShake(); } else { guide(`${named(sp.id)} — 꾹 누르고 있으면 쭉 짜져요`); await waitPress(SQUEEZE_MS); }
    if (!alive()) return;
    spx.hidden = true;
    stop.innerHTML = toppingSvg(seas.slice(0, k + 1));
    sound('plop');
    await wait(350); if (!alive()) return;
  }
  await finish(seq, tool, ids);
}

/** 다 만듦 — 표에 있는 요리·🌀 뒤죽박죽이면 요리책에(저장된 프로필로 · 처음일 때만 새로 실렸다고) · 그 뒤 다 만든 카드 */
async function finish(seq, tool, ids) {
  const dish = dishOf(tool, ids);
  if (!dish) { backToBoard(COOK_WHY.bad); return; }
  const rid = dish.book; // 표의 요리 · 🌀 · 🎣 생선 요리 · 🍜 라면 (v467) — 나만의 요리면 ''
  let isNew = false;
  let why = '';
  if (rid && !cookOf(getProfileSnapshot().cook).book[rid]) {
    ui.busy = true;
    let r = null;
    try { r = await cookDone(tool, ids); } catch { r = null; } finally { if (ui.seq === seq) ui.busy = false; }
    if (!ui.open || ui.seq !== seq) return;
    if (r && r.ok) isNew = !!r.isNew; else why = COOK_WHY[r && r.why] || COOK_WHY.save;
  }
  ui.phase = 'done';
  ui.dish = dish;
  const pid = getPartner();
  const fl = flavorOf(dish.fl);
  const note = dish.kind === 'mess' ? `<p class="ck-dnew is-mess">${isNew ? '📖 요리책 숨은 칸에 실렸어요!' : '앗, 뒤죽박죽!'}</p>`
    : isNew ? '<p class="ck-dnew">📖 요리책에 새로 실렸어요!</p>' : dish.kind === 'mix' ? '<p class="ck-dnew is-mix">새로운 맛! 나만의 요리예요</p>' : '';
  const star = ui.star; // ✨ 정성 가득 (v469 — 주문서를 맞힌 판 · 보상은 없음)
  const d = $q('.ck-done');
  d.innerHTML = `<div class="ck-dc${dish.kind === 'mess' ? ' is-mess' : ''}${star ? ' is-star' : ''}"><div class="ck-da">${dishPicHtml(dish)}${star ? '<span class="ck-sparkle" aria-hidden="true"><i>✨</i><i>✨</i><i>✨</i></span>' : ''}</div><p class="ck-dn">${esc(dish.ko)}</p>${star ? `<p class="ck-dnew is-star">${STAR_KO} 요리!</p>` : ''}${note}`
    + `<p class="ck-dfl">${fl.emoji} ${fl.ko}</p><div class="ck-db">${doneButtons()}</div></div>`;
  d.hidden = false;
  sound(dish.kind === 'mess' ? 'boom' : isNew ? 'ding' : 'success');
  say(why || (star && dish.kind !== 'mess' ? `${STAR_KO} ${doneLine(dish)}` : doneLine(dish)));
  focusOn(pid ? '[data-do="give"]' : '[data-do="keep"]');
}

function backToBoard(msg) {
  ui.phase = 'board';
  ui.seq += 1; // 하던 저장의 늦은 끝은 버린다 — 그러니 잠금도 여기서 푼다(안 풀면 주기가 영영 막혔다 · Codex 274차)
  ui.busy = false;
  ui.gest = null;
  cancelAnimationFrame(ui.raf);
  ui.raf = 0;
  ui.board = [];
  ui.seas = [];
  ui.dish = null;
  $q('.ck-done').hidden = true;
  $q('.ck-done').innerHTML = '';
  const st = $q('.ck-stage');
  st.hidden = true;
  st.innerHTML = '';
  st.className = 'ck-stage';
  drawBoard();
  if (msg) say(msg);
}

// ───────────────────── 🤝 파트너 ─────────────────────

function palName(id) {
  const r = ROSTER.find((x) => x.id === Number(id));
  return (r && r.ko) || '파트너';
}
function drawPal() {
  const pid = getPartner();
  const img = $q('.ck-palimg');
  const url = pid ? characterUrl(pid) || artUrl(pid) : '';
  if (url) { img.src = url; img.hidden = false; } else { img.removeAttribute('src'); img.hidden = true; }
  $q('.ck-pn').textContent = pid ? palName(pid) : '';
  if (!pid || profileLoading()) { $q('.ck-pf').textContent = ''; return; }
  const f = FLAVORS[favFlavor(pid)];
  $q('.ck-pf').textContent = cookOf(getProfileSnapshot().cook).fav[String(pid)] ? `좋아하는 맛: ${f.emoji} ${f.ko}` : '좋아하는 맛: ❓';
}
function pop(t, left, top) {
  const s = el('span', 'ck-pop', t);
  s.style.left = left;
  s.style.top = top;
  $q('.ck-pal').appendChild(s);
  setTimeout(() => s.remove(), 1500);
}

/** 완성 카드 단추 줄 — 지금 파트너 이름으로(다시 읽으면 다시 그린다) · 파트너가 없으면 보관·다시 만들기만 */
function doneButtons() {
  const pid = getPartner();
  return `${pid ? `<button type="button" class="btn btn-primary" data-do="give">🤝 ${esc(palName(pid))}에게 주기</button>` : ''}<button type="button" class="btn" data-do="keep">🍱 보관하기</button><button type="button" class="btn" data-do="again">다시 만들기</button>`;
}
/** 파트너 말풍선·✨·💗 (요리하고 바로 줄 때 · 🍱 보관했다 줄 때 같이) — 다 받은 말 한 줄 */
function showGive(r, ko) {
  const pal = palName(r.mon);
  const img = $q('.ck-palimg');
  img.classList.remove('is-hop'); void img.offsetWidth; img.classList.add('is-hop');
  const bub = $q('.ck-bubble');
  bub.textContent = r.mess ? '으음…? 그래도 고마워!' : r.star ? '✨ 최고야! 이 맛 제일 좋아!' : '냠냠, 맛있다!';
  bub.classList.toggle('is-star', !!r.star);
  bub.hidden = false;
  clearTimeout(ui.sayT);
  ui.sayT = setTimeout(() => { if (ui.box) $q('.ck-bubble').hidden = true; }, SAY_MS);
  if (r.star) { sound('twinkle'); pop('✨', '12%', '38%'); pop('✨', '70%', '30%'); }
  if (r.heart) pop('💗 +1', '30%', '24%');
  drawPal();
  const f = flavorOf(r.fl);
  const line = r.known ? `${pal}${eun(pal)} ${f.emoji} ${f.ko}${eul(f.ko)} 좋아해요!` : '';
  return `${ko}${eul(ko)} ${pal}에게 줬어요.${line ? ` ${line}` : ''}`;
}
async function onGive() {
  if (ui.phase !== 'done' || ui.busy || !ui.dish) return;
  const seq = ui.seq;
  const dish = ui.dish;
  ui.busy = true;
  let r = null;
  try { r = await cookGive(ui.tool, ui.ids); } catch { r = null; } finally { if (ui.seq === seq) ui.busy = false; }
  if (!ui.open || ui.seq !== seq) return;
  if (!r || !r.ok) { say(COOK_WHY[r && r.why] || COOK_WHY.save); return; }
  backToBoard(showGive(r, dish.ko));
}
/** 🍱 보관하기 (v465) — 꽉 찼으면 카드에 그대로(먹거나 주고 오라고) */
async function onKeep() {
  if (ui.phase !== 'done' || ui.busy || !ui.dish) return;
  const seq = ui.seq;
  const dish = ui.dish;
  ui.busy = true;
  let r = null;
  try { r = await cookKeep(ui.tool, ui.ids); } catch { r = null; } finally { if (ui.seq === seq) ui.busy = false; }
  if (!ui.open || ui.seq !== seq) return;
  if (r && r.why === 'full') { openBox(true); say('🍱 내 요리가 꽉 찼어요 — 하나를 먹거나 주고 닫으면, 만든 요리를 다시 보관할 수 있어요.'); return; }
  if (!r || !r.ok) { say(COOK_WHY[r && r.why] || COOK_WHY.save); return; }
  sound('ding');
  backToBoard(`🍱 ${dish.ko}${eul(dish.ko)} 내 요리에 넣었어요 — 위의 🍱 내 요리에서 먹거나 줄 수 있어요.`);
}

// ───────────────────── 🍱 내 요리 (v465) ─────────────────────

/** 보관한 요리 목록 — 그림·이름·맛 · [😋 먹기] [🤝 주기] · 먹는 중이면 큰 그림 하나(톡톡) */
function drawBox() {
  const c = cookOf(getProfileSnapshot().cook);
  const pid = getPartner();
  const head = `<div class="ck-bkh"><span>🍱 내 요리</span><button type="button" class="btn" data-do="close">닫기</button></div><p class="ck-omsg" aria-live="polite">${esc($q('.ck-msg').textContent)}</p>`;
  if (ui.eat) {
    const e = c.box.find((x) => x.at === ui.eat.at);
    const dish = e && dishOf(e.t, e.ids);
    if (!dish) { ui.eat = null; drawBox(); return; }
    const st = eatStyle(imgKey(dish.img));
    $q('.ck-box').innerHTML = `${head}<div class="ck-eat is-${st}"><button type="button" class="ck-eatpic" data-do="bite" aria-label="${esc(dish.ko)} 한 입 먹기">${eatPicHtml(dish, ui.eat.bites, ui.eat.plan)}</button>`
      + `<p class="ck-dn">${esc(dish.ko)}</p><p class="ck-eatg">${esc(EAT_GUIDE[st])}</p><button type="button" class="btn" data-do="stop">그만 먹기</button></div>`;
    for (const im of ui.box.querySelectorAll('.ck-eate')) im.addEventListener('error', () => im.remove(), { once: true }); // 다 먹은 그림을 못 받으면 옛 판처럼 빈 곳으로
    return;
  }
  const cards = c.box.slice().reverse().map((e) => {
    const dish = dishOf(e.t, e.ids);
    const fl = flavorOf(dish.fl);
    return `<div class="ck-kc"><div class="ck-ba">${dishPicHtml(dish)}</div><span class="ck-bn">${esc(dish.ko)}</span><span class="ck-bh">${fl.emoji} ${fl.ko}</span>`
      + `<div class="ck-kb"><button type="button" class="btn" data-do="eat" data-at="${e.at}">😋 먹기</button>${pid ? `<button type="button" class="btn btn-primary" data-do="gift" data-at="${e.at}">🤝 주기</button>` : ''}</div></div>`;
  }).join('');
  $q('.ck-box').innerHTML = `${head}<div class="ck-kg">${cards || '<p class="ck-none ck-kempty">아직 보관한 요리가 없어요 — 요리를 다 만들고 🍱 보관하기를 눌러요.</p>'}</div>`;
}
/**
 * 🍱 내 요리 열기 — fromDone = 완성 카드에서 보관함이 꽉 차 왔다(카드를 잠깐 숨기고, 닫으면 같은 카드로 돌아가 다시 보관할 수 있게 — Codex 308차 P2)
 * 그 밖의 완성 카드·요리 중에는 열지 않는다
 */
function openBox(fromDone = false) {
  if (!ui.open || ui.phase === 'cook' || profileLoading()) return;
  if (ui.phase === 'done' && !fromDone) return;
  ui.boxFromDone = ui.phase === 'done';
  if (ui.boxFromDone) $q('.ck-done').hidden = true;
  $q('.ck-book').hidden = true;
  ui.eat = null;
  say(getPartner() ? '보관한 요리를 먹거나 파트너에게 줄 수 있어요.' : '보관한 요리를 먹을 수 있어요.');
  drawBox();
  $q('.ck-box').hidden = false;
  setInert(true);
  focusOn('.ck-box [data-do="close"]');
}
function closeBox(msg) {
  ui.eat = null;
  $q('.ck-box').hidden = true;
  $q('.ck-box').innerHTML = '';
  setInert(false);
  const back = ui.boxFromDone && ui.phase === 'done' && ui.dish;
  ui.boxFromDone = false;
  if (back) $q('.ck-done').hidden = false; // 만든 요리 카드로 — 🍱 보관하기를 다시 누를 수 있다
  if (msg) say(msg);
  focusOn(back ? '[data-do="keep"]' : '.ck-boxbtn');
}
/** 🍱 목록을 다시 그린 뒤 초점 — 그 요리의 [😋 먹기]가 남았으면 거기, 아니면 [닫기] (Codex 308차 P3) */
function focusBox(at) {
  const b = at ? ui.box.querySelector(`.ck-box [data-do="eat"][data-at="${at}"]`) : null;
  if (b) { try { b.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } } else focusOn('.ck-box [data-do="close"]');
}
// ── 😋 한 입 그림 (v470) ──
const reduceMo = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const eatGrids = new Map();
const eatGen = new WeakMap();
/** 음식 자리 — 요리 그림과 다 먹은 그림을 48칸으로 견준다(한 번 읽으면 담아 둔다 · 못 읽으면 null — 다음에 다시) */
async function eatGridOf(key) {
  if (eatGrids.has(key)) return eatGrids.get(key);
  let g = null;
  try {
    const load = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
    const [a, b] = await Promise.all([load(dishImg(key)), load(eatImg(key))]);
    if (a && b) {
      const px = (im) => {
        const cv = document.createElement('canvas');
        cv.width = GRID_N;
        cv.height = GRID_N;
        const c = cv.getContext('2d', { willReadFrequently: true });
        c.drawImage(im, 0, 0, GRID_N, GRID_N);
        return c.getImageData(0, 0, GRID_N, GRID_N).data;
      };
      g = foodGrid(px(a), px(b));
    }
  } catch { g = null; }
  if (g) eatGrids.set(key, g);
  return g;
}
/** 먹는 길을 미리 — 첫 입 전에 그림을 견줘 두면 가장자리부터 · 첫 입까지 못 견줬으면 정해 둔 자리로(한 판 안에서 길이 바뀌지 않게) */
async function eatPrep(e) {
  const g = e.key ? await eatGridOf(e.key) : null;
  if (ui.eat === e && !e.plan && e.bites === 0) e.plan = eatPlan(e.style, e.seed, g);
}
/** 그림에서 한 점 색(부스러기·국물·떠 간 음식) — 못 읽으면 꼴마다 색 */
function spotColor(img, x, y, style) {
  try {
    if (img && img.complete && img.naturalWidth) {
      const cv = document.createElement('canvas');
      cv.width = 1;
      cv.height = 1;
      const c = cv.getContext('2d', { willReadFrequently: true });
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const s = Math.max(2, w * 0.03);
      c.drawImage(img, (w * x) / 100 - s / 2, (h * y) / 100 - s / 2, s, s, 0, 0, 1, 1);
      const p = c.getImageData(0, 0, 1, 1).data;
      if (p[3] > 140) return `rgb(${p[0]}, ${p[1]}, ${p[2]})`;
    }
  } catch { /* 못 읽으면 꼴마다 색 */ }
  return EAT_TINT[style] || EAT_TINT.fork;
}
function setEatMask(food, style, t, plan) {
  const m = eatMaskCss(style, t, plan);
  const v = m.image || 'none';
  food.style.setProperty('-webkit-mask-image', v);
  food.style.setProperty('mask-image', v);
  food.style.opacity = String(m.op);
}
/** 자국이 자란다(from → to 입) — 그림 틀마다 가림을 새로 · 숨은 탭에서 그림 틀이 멈춰도 끝은 맞게 */
function growMask(food, style, from, to, plan, ms) {
  const gen = (eatGen.get(food) || 0) + 1; // 새 그림이 시작되면 옛 그림은 가림을 바꾸지 않는다
  eatGen.set(food, gen);
  const mine = () => eatGen.get(food) === gen;
  return new Promise((res) => {
    let done = false;
    const end = () => { if (done) return; done = true; if (food.isConnected && mine()) setEatMask(food, style, to, plan); res(); };
    if (ms <= 0) { end(); return; }
    const t0 = performance.now();
    const tick = (now) => {
      if (done) return;
      const f = (now - t0) / ms;
      if (!food.isConnected || !mine() || f >= 1) { end(); return; }
      setEatMask(food, style, from + (to - from) * (1 - (1 - f) * (1 - f)), plan);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(end, ms + 250);
  });
}
/** 🍴🥄🥢 도구 — 옆에서 와서(come) 콕 담그고 떠서 위로(lift) · 떠 간 음식은 그 자리 색 */
function utensilGo(fx, style, tool, x, y, color) {
  const u = document.createElement('span');
  u.className = `ck-ut is-${style}`;
  u.style.left = `${x}%`;
  u.style.top = `${y}%`;
  u.style.setProperty('--ld', color);
  u.innerHTML = UTENSIL_SVG[tool];
  fx.appendChild(u);
  setTimeout(() => u.remove(), EAT_MS.come + EAT_MS.lift + 400);
  const B = 'translate(-50%, -100%)';
  try {
    u.animate([{ transform: `${B} translate(60%, 45%)`, opacity: 0 }, { transform: B, opacity: 1 }], { duration: EAT_MS.come, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => {
      if (!u.isConnected) return;
      u.classList.add('is-load');
      u.animate([{ transform: B, opacity: 1 }, { transform: `${B} translate(0, 6%)`, opacity: 1, offset: 0.22 }, { transform: `${B} translate(-8%, -55%)`, opacity: 1, offset: 0.72 }, { transform: `${B} translate(-12%, -85%)`, opacity: 0 }],
        { duration: EAT_MS.lift, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => u.remove();
    }, EAT_MS.come);
  } catch { u.remove(); }
}
/** 부스러기(접시·손·숟가락 요리) · 국물 방울(국·면) · 거품(🥤) — 끝나면 사라진다 */
function eatBits(fx, style, x, y, color, W) {
  const kind = style === 'sip' ? 'bub' : style === 'soup' || style === 'slurp' ? 'drop' : 'crumb';
  const n = kind === 'crumb' ? 6 : kind === 'drop' ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.className = `ck-bit is-${kind}`;
    p.style.left = `${x}%`;
    p.style.top = `${y}%`;
    if (kind !== 'bub') p.style.background = color;
    fx.appendChild(p);
    setTimeout(() => p.remove(), 1500);
    const dx = (Math.random() * 2 - 1) * W * (kind === 'bub' ? 0.03 : 0.11);
    let frames;
    if (kind === 'bub') {
      const up = W * (0.06 + Math.random() * 0.1);
      frames = [{ transform: `translate(0, ${W * 0.12}px) scale(0.5)`, opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { transform: `translate(${dx}px, ${-up}px) scale(1)`, opacity: 0 }];
    } else {
      const up = W * (kind === 'drop' ? 0.07 : 0.04) * (0.6 + Math.random());
      const fall = W * (0.05 + Math.random() * 0.08);
      const rot = (Math.random() * 2 - 1) * 200;
      frames = [{ transform: 'translate(0, 0) rotate(0deg)', opacity: 1 }, { transform: `translate(${dx * 0.45}px, ${-up}px) rotate(${rot / 2}deg)`, opacity: 1, offset: 0.35 }, { transform: `translate(${dx}px, ${fall}px) rotate(${rot}deg)`, opacity: 0 }];
    }
    try { p.animate(frames, { duration: 600 + Math.random() * 300, easing: 'cubic-bezier(.25,.6,.45,1)', fill: 'forwards' }).onfinish = () => p.remove(); } catch { p.remove(); }
  }
}
/** 김을 한 입마다 다시(세 번 피어오르고 멈춘다 — 계속 도는 움직임은 요리 무대에서만) · 먹을수록 옅게 · 다 먹으면 없앤다 */
function steamAgain(pic, step) {
  const s = pic.querySelector('.ck-steam');
  if (!s) return;
  if (step >= BITES) { s.remove(); return; }
  const n = s.cloneNode(true);
  n.style.opacity = ((BITES - step) / BITES).toFixed(2);
  s.replaceWith(n);
}
/** 😋 한 입 — 도구가 와서 떠 가고 · 자국이 자라고 · 부스러기 · 소리 → 끝나면 풀리는 약속 (도구 없는 꼴은 그림이 살짝 흔들린다) */
function eatBite(btn, e, step) {
  const pic = btn.querySelector('.ck-eatp');
  const food = btn.querySelector('.ck-eatf');
  const fx = btn.querySelector('.ck-eatfx');
  if (!pic || !food || !fx) return Promise.resolve();
  const still = reduceMo();
  const [x, y] = eatSpot(e.style, step, e.plan);
  const color = spotColor(food.querySelector('img'), x, y, e.style);
  const tool = still ? '' : UTENSIL[e.style];
  if (tool) utensilGo(fx, e.style, tool, x, y, color);
  else if (!still) { try { pic.animate([{ transform: 'none' }, { transform: 'scale(0.97) rotate(-1.2deg)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); } catch { /* 옛 브라우저 */ } }
  return new Promise((res) => {
    setTimeout(() => {
      if (!food.isConnected) { res(); return; }
      sound(eatSound(e.key));
      if (!still) eatBits(fx, e.style, x, y, color, pic.getBoundingClientRect().width);
      steamAgain(pic, step);
      growMask(food, e.style, step - 1, step, e.plan, still ? 0 : step >= BITES ? EAT_MS.last : EAT_MS.grow).then(res);
    }, tool ? EAT_MS.come : 0);
  });
}
/** 다 먹은 그릇 — 반짝 + 「잘 먹었습니다!」 */
function eatClean(btn) {
  btn.classList.add('is-clean');
  btn.setAttribute('aria-disabled', 'true');
  const pic = btn.querySelector('.ck-eatp');
  if (pic) pic.insertAdjacentHTML('beforeend', `<span class="ck-sparkle" aria-hidden="true"><i>✨</i><i>✨</i><i>✨</i></span><span class="ck-eatok"><b>${esc(EAT_DONE)}</b></span>`);
}

async function onBoxTap(e) {
  const b = e.target.closest('button');
  if (!b || ui.busy) return;
  const act = b.dataset.do;
  if (act === 'close') { closeBox('왼쪽에서 재료를 골라 도마에 올려요.'); return; }
  if (act === 'stop') { const at = ui.eat && ui.eat.at; ui.eat = null; say('조금 남겨 뒀어요 — 다음에 또 먹어요.'); drawBox(); focusBox(at); return; }
  if (act === 'eat') {
    const at = Number(b.dataset.at);
    const en = cookOf(getProfileSnapshot().cook).box.find((x) => x.at === at);
    const dish = en && dishOf(en.t, en.ids);
    const key = dish ? imgKey(dish.img) : '';
    const ea = { at, bites: 0, key, style: eatStyle(key), seed: eatSeed(at), plan: null, anim: false };
    ui.eat = ea;
    drawBox();
    say('😋 요리를 톡톡 눌러 먹어요.');
    focusOn('.ck-eatpic');
    eatPrep(ea);
    return;
  }
  if (act === 'bite' && ui.eat) {
    const ea = ui.eat;
    if (ea.anim || ea.bites >= BITES) return; // 한 입 그림이 끝날 때까지 · 다 먹은 뒤엔 그대로
    if (!ea.plan) ea.plan = eatPlan(ea.style, ea.seed, null); // 그림을 아직 못 견줬으면 정해 둔 자리로 — 이 판은 끝까지 이 길
    ea.bites += 1;
    ea.anim = true;
    const step = ea.bites;
    const anim = eatBite(b, ea, step);
    say(EAT_WORD[ea.style] || '냠!');
    if (step < BITES) {
      await Promise.all([anim, wait(reduceMo() ? 120 : EAT_MS.lock)]); // 앞 입 그림이 끝나야 다음 입 (Codex 323 P2 — 늦은 타이머가 새 자국을 덮지 않게)
      if (ui.eat === ea) ea.anim = false;
      return;
    }
    // 다 먹음 — 저장된 보관함에서 뺀다(한 트랜잭션 · 다른 화면에서 먼저 먹었으면 'gone') · 마지막 한 입 그림과 함께 기다린다
    const at = ea.at;
    const seq = ui.seq;
    const en = cookOf(getProfileSnapshot().cook).box.find((x) => x.at === at);
    const dish = en && dishOf(en.t, en.ids);
    const stopBtn = $q('.ck-eat [data-do="stop"]');
    if (stopBtn) stopBtn.hidden = true; // 다 먹은 뒤엔 「그만 먹기」가 없다
    ui.busy = true;
    let r = null;
    try { [r] = await Promise.all([Promise.resolve().then(() => cookEat(at)).catch(() => null), anim]); } catch { r = null; } finally { if (ui.seq === seq) ui.busy = false; }
    if (!ui.open || ui.seq !== seq || ui.eat !== ea) return;
    if (!r || !r.ok) { ui.eat = null; say(COOK_WHY[r && r.why] || COOK_WHY.save); drawBox(); focusBox(at); return; }
    eatClean(b);
    sound('success');
    say(dish && dish.kind === 'mess' ? `${EAT_DONE} 으… 그래도 뒤죽박죽 요리를 다 먹었어요!` : `${EAT_DONE} 냠냠, ${dish ? `${dish.ko}${eul(dish.ko)} ` : ''}다 먹었어요.`);
    await wait(EAT_MS.clean); // 빈 그릇을 잠깐 보여 주고 목록으로
    if (!ui.open || ui.seq !== seq || ui.eat !== ea) return;
    ui.eat = null;
    drawBox();
    focusBox(null);
    return;
  }
  if (act === 'gift') {
    const at = Number(b.dataset.at);
    const seq = ui.seq;
    const c = cookOf(getProfileSnapshot().cook);
    const en = c.box.find((x) => x.at === at);
    const dish = en && dishOf(en.t, en.ids);
    ui.busy = true;
    let r = null;
    try { r = await cookGiveBox(at); } catch { r = null; } finally { if (ui.seq === seq) ui.busy = false; }
    if (!ui.open || ui.seq !== seq) return;
    if (!r || !r.ok) { say(COOK_WHY[r && r.why] || COOK_WHY.save); drawBox(); focusBox(at); return; }
    closeBox();
    say(showGive(r, dish ? dish.ko : '요리'));
  }
}

// ───────────────────── 📖 요리책 ─────────────────────

function drawBook() {
  const pf = getProfileSnapshot();
  const book = cookOf(pf.cook).book;
  const card = (r) => {
    const made = !!book[r.id];
    const f = flavorOf(r.fl);
    return `<button type="button" class="ck-bc${made ? '' : ' is-yet'}" data-r="${r.id}"><span class="ck-ba">${dishPicHtml({ img: dishImg(r.id) }, !made)}</span><span class="ck-bn">${esc(r.ko)}</span><span class="ck-bh">${made ? `${f.emoji} ${f.ko}` : esc(hintLine(r, pf.items))}</span></button>`;
  };
  const mess = book[MESS_ID]
    ? `<button type="button" class="ck-bc" data-r="${MESS_ID}"><span class="ck-ba">${dishPicHtml({ img: dishImg(MESS_ID) })}</span><span class="ck-bn">${MESS_KO}</span><span class="ck-bh">${ODD_LINE}</span></button>`
    : `<button type="button" class="ck-bc is-yet" data-r="${MESS_ID}"><span class="ck-ba">${dishPicHtml({ img: dishImg(MESS_ID) }, true)}</span><span class="ck-bn">❓ 숨은 요리</span><span class="ck-bh">어울리지 않게 섞으면…?</span></button>`;
  $q('.ck-book').innerHTML = `<div class="ck-bkh"><span>📖 요리책</span><button type="button" class="btn" data-do="close">닫기</button></div><p class="ck-omsg" aria-live="polite">${esc($q('.ck-msg').textContent)}</p><div class="ck-bkb">${TOOL_IDS.map((t) => `<section class="ck-bks is-${t}"><h3>${TOOLS[t].emoji} ${TOOLS[t].ko} <span class="ck-en">${TOOLS[t].en}</span></h3><div class="ck-bkg">${RECIPES.filter((r) => r.tool === t).map(card).join('')}${t === 'ice' ? mess : ''}</div></section>`).join('')}${fishSection(pf, book)}${ramenSection(pf, book)}</div>`;
}

/** 🎣 생선 요리 꼴마다 만드는 법 (v467 — 요리책 힌트) */
export const FORM_HOW = {
  grill: '🍳 팬에 물고기 하나',
  butter: '🍳 팬에 물고기 + 🧈 버터',
  braise: '🍲 냄비에 물고기 + 간장',
  spicy: '🍲 냄비에 물고기 + 고추장이나 고춧가루',
  clear: '🍲 냄비에 물고기만',
  sukhoe: '🍲 냄비에 문어 무리만',
  stir: '🍳 팬에 문어 무리 + 고추장',
};
/** 그 꼴을 다시 만들 재료 (순수 · v467) — 물고기 + 꼴에 드는 버터·양념(매운탕은 고추장 — 없고 고춧가루가 있으면 고춧가루) */
export function formIds(key, form, items) {
  const f = `${FISH_PRE}${key}`;
  if (form === 'butter') return [f, 'food_butter'];
  if (form === 'braise') return [f, 'spice_soy'];
  if (form === 'stir') return [f, 'spice_gochujang'];
  if (form === 'spicy') return [f, !canUse(items, 'spice_gochujang') && canUse(items, 'spice_chili') ? 'spice_chili' : 'spice_gochujang'];
  return [f];
}
/** 📖 🎣 생선 요리 쪽 (v467) — 낚은 물고기마다 한 줄 · 그 종의 꼴 칸(만든 것은 그림 · 아직은 그림자) · 셈 글 없음 */
function fishSection(pf, book) {
  const { fish } = usableIngs(pf.items, dexOf(pf));
  const rows = fish.map((id) => {
    const key = id.slice(FISH_PRE.length);
    const cells = fishFormsOf(key).map((form) => {
      const bk = fishBookKey(key, form);
      const made = !!book[bk];
      const nm = `${ing(id).ko} ${FISH_FORMS[form].ko}`;
      return `<button type="button" class="ck-bc is-fc${made ? '' : ' is-yet'}" data-r="${bk}" aria-label="${esc(made ? nm : `${nm} — 아직 안 만들었어요`)}"><span class="ck-ba">${dishPicHtml({ img: dishImg(`fish_${form}`), fish: key }, !made)}</span><span class="ck-bn">${esc(FISH_FORMS[form].ko)}</span></button>`;
    }).join('');
    return `<div class="ck-fr"><div class="ck-fh">${ingIconHtml(id)}<b>${esc(ing(id).ko)}</b></div><div class="ck-bkg is-fish">${cells}</div></div>`;
  }).join('');
  return `<section class="ck-bks is-fishbook"><h3>🎣 생선 요리</h3>${rows || '<p class="ck-none">🎣 학습 낚시터에서 물고기를 낚으면 여기에 생선 요리 칸이 생겨요</p>'}</section>`;
}
/** 📖 🍜 라면 쪽 (v467) — 받아 둔 라면(봉지) · 숨은 짝 · 생라면 과자 · 목록도 라면 요리도 없으면 안 그린다 */
function ramenSection(pf, book) {
  const rl = ramenList();
  const pl = pairList();
  const keys = Object.keys(book).filter((k) => k.startsWith('ramen:'));
  if (!rl.length && !keys.length && !book[RAMEN_SNACK]) return '';
  const known = new Set([...rl.map((r) => ramenBookKey(r.key)), ...pl.map((x) => ramenBookKey(x.key))]);
  const cells = rl.map((r) => {
    const bk = ramenBookKey(r.key);
    const made = !!book[bk];
    const url = bagUrl(r.key);
    const f = flavorOf(r.fl);
    const pic = made ? dishPicHtml({ img: dishImg(`ramen_${r.bowl}`), ramen: r.key }) : url ? `<span class="ck-pic is-bagbig"><img src="${esc(url)}" alt="" draggable="false" decoding="async"></span>` : dishPicHtml({ img: dishImg(`ramen_${r.bowl}`) }, true);
    const hint = made ? `${f.emoji} ${f.ko}` : canUse(pf.items, ramenId(r.key)) ? '🍲 냄비에 끓여요' : '🛒 마트';
    return `<button type="button" class="ck-bc is-rc${made ? '' : ' is-yet'}" data-r="${bk}"><span class="ck-ba">${pic}</span><span class="ck-bn">${esc(r.ko)}</span><span class="ck-bh">${hint}</span></button>`;
  });
  // 목록을 못 받은 기기·목록에서 빠진 라면도 끓인 것은 그대로 보인다(이름만 「라면」)
  for (const k of keys.filter((x) => !known.has(x)).sort()) cells.push(`<button type="button" class="ck-bc is-rc" data-r="${esc(k)}"><span class="ck-ba">${dishPicHtml({ img: dishImg('ramen_red') })}</span><span class="ck-bn">라면</span><span class="ck-bh">🍲 끓여 봤어요</span></button>`);
  for (const x of pl) {
    const bk = ramenBookKey(x.key);
    cells.push(book[bk]
      ? `<button type="button" class="ck-bc is-rc" data-r="${bk}"><span class="ck-ba">${dishPicHtml({ img: dishImg(`ramen_${x.bowl}`) })}</span><span class="ck-bn">${esc(x.ko)}</span><span class="ck-bh">${flavorOf(x.fl).emoji} ${flavorOf(x.fl).ko}</span></button>`
      : `<button type="button" class="ck-bc is-rc is-yet" data-r="${bk}"><span class="ck-ba">${dishPicHtml({ img: dishImg(`ramen_${x.bowl}`) }, true)}</span><span class="ck-bn">❓ 숨은 짝</span><span class="ck-bh">두 라면을 한 냄비에…?</span></button>`);
  }
  cells.push(book[RAMEN_SNACK]
    ? `<button type="button" class="ck-bc is-rc" data-r="${RAMEN_SNACK}"><span class="ck-ba">${dishPicHtml({ img: dishImg('ramen_raw') })}</span><span class="ck-bn">생라면 과자</span><span class="ck-bh">🥣 부숴 먹어요</span></button>`
    : `<button type="button" class="ck-bc is-rc is-yet" data-r="${RAMEN_SNACK}"><span class="ck-ba">${dishPicHtml({ img: dishImg('ramen_raw') }, true)}</span><span class="ck-bn">생라면 과자</span><span class="ck-bh">🥣 그릇에 라면만</span></button>`);
  return `<section class="ck-bks is-ramenbook"><h3>🍜 라면</h3><div class="ck-bkg">${cells.join('')}</div></section>`;
}
/** 요리책 칸에서 재료를 도마에 다시 올린다 (v467 — 표의 요리와 같은 길) */
function putBack(ids, line, tool) {
  const { main, seas } = splitIds(ids);
  ui.board = main.map(mk);
  ui.seas = seas;
  closeBook();
  drawBoard();
  const T = TOOLS[tool];
  const sea = seas.length ? ' 양념은 다 익은 뒤에 넣어요.' : '';
  say(allReady() ? `📖 ${line} 재료를 올렸어요 — ${T.emoji} ${T.ko}에 넣어요.${sea}` : `📖 ${line} 재료를 올렸어요 — 손질해서 ${T.emoji} ${T.ko}에 넣어요.${sea}`);
}
/** 📖 🎣 생선 요리 칸 (v467) — 아직이면 만드는 법 · 만들었으면 재료를 다시 도마에(없는 양념은 🛒 마트로) */
function onFishCell(bk) {
  const [, key, form] = bk.split(':');
  const sp = speciesOf(key);
  const F = FISH_FORMS[form];
  if (!sp || !F) return;
  const pf = getProfileSnapshot();
  const name = `${sp.ko} ${F.ko}`;
  if (!cookOf(pf.cook).book[bk]) { say(`${name}: ${FORM_HOW[form]}`); return; }
  const ids = formIds(key, form, pf.items);
  const dex = dexOf(pf);
  const miss = ids.find((id) => !canUse(pf.items, id, dex));
  if (miss) { say(`🛒 마트에서 ${named(miss)}${eul(ing(miss).ko)} 사 와야 다시 만들 수 있어요.`); return; }
  putBack(ids, name, F.tool);
}
/** 📖 🍜 라면 칸 (v467) — 라면은 가졌으면 도마에 · 숨은 짝은 만든 뒤에만 · 생라면 과자는 가진 첫 라면으로 */
function onRamenCell(bk) {
  const pf = getProfileSnapshot();
  const book = cookOf(pf.cook).book;
  const own = (k) => canUse(pf.items, ramenId(k));
  if (bk === RAMEN_SNACK) {
    const first = usableIngs(pf.items).ramen[0];
    if (!book[RAMEN_SNACK]) { say('생라면 과자: 🥣 그릇에 라면 하나만 넣어 섞으면…?'); return; }
    if (!first) { say('🛒 마트에서 라면을 사 와야 다시 만들 수 있어요.'); return; }
    putBack([first], '생라면 과자', 'bowl');
    return;
  }
  const k = bk.slice('ramen:'.length);
  const pr = pairList().find((x) => x.key === k);
  if (pr) {
    if (!book[bk]) { say('❓ 숨은 짝 — 두 라면을 한 냄비에 같이 끓이면…?'); return; }
    const miss = [pr.a, pr.b].find((x) => !own(x));
    if (miss) { const ri = ramenInfo(miss); say(`🛒 마트에서 ${ri ? ri.ko : '라면'}${eul(ri ? ri.ko : '라면')} 사 와야 다시 만들 수 있어요.`); return; }
    putBack([ramenId(pr.a), ramenId(pr.b)], pr.ko, 'pot');
    return;
  }
  const ri = ramenInfo(k);
  const ko = ri ? ri.ko : '라면';
  if (!own(k)) { say(`🛒 마트에서 ${ko}${eul(ko)} 사 와요 — 🍲 냄비에 넣어 끓여요.`); return; }
  if (!book[bk]) { say(`🍜 ${ko}: 🍲 냄비에 넣어 끓여요 · 달걀·치즈를 같이 넣어도 좋아요`); return; }
  putBack([ramenId(k)], ko, 'pot');
}
/** 🌀 뒤죽박죽 요리 칸 한 줄 */
const ODD_LINE = '🌀 어울리지 않게 섞었어요';
/** 다시 만들 재료 — 꼭 그 재료 · 과일만/채소만 요리는 가진 것 앞 두 가지 */
function firstOf(r, items) {
  if (r.need) return r.need.slice();
  const { foods } = usableIngs(items);
  const set = r.any === 'fruit' ? ['food_apple', 'food_banana', 'food_grape', 'food_strawberry', 'food_orange', 'food_watermelon'] : ['food_carrot', 'food_broccoli', 'food_tomato', 'food_cucumber'];
  return foods.filter((id) => set.includes(id)).slice(0, 2);
}
function openBook() {
  if (!ui.open || ui.phase === 'cook' || profileLoading()) return;
  if (ui.phase === 'done') backToBoard();
  $q('.ck-box').hidden = true;
  ui.eat = null;
  say('만든 요리를 누르면 재료가 도마에 다시 올라와요.');
  drawBook();
  $q('.ck-book').hidden = false;
  setInert(true);
  focusOn('.ck-book [data-do="close"]');
}
function closeBook(msg) {
  $q('.ck-book').hidden = true;
  $q('.ck-book').innerHTML = '';
  setInert(false);
  if (msg) say(msg);
  focusOn('.ck-bookbtn');
}
function onBookTap(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.do === 'close') { closeBook('왼쪽에서 재료를 골라 도마에 올려요.'); return; }
  const rk = b.dataset.r || '';
  if (rk.startsWith('fish:')) { onFishCell(rk); return; } // 🎣 (v467)
  if (rk.startsWith('ramen:') || rk === RAMEN_SNACK) { onRamenCell(rk); return; } // 🍜 (v467)
  if (b.dataset.r === MESS_ID) { say(cookOf(getProfileSnapshot().cook).book[MESS_ID] ? '🌀 뒤죽박죽 요리 — 디저트와 고기·생선을 섞거나, 얼리면 안 되는 걸 얼리면 나와요.' : '❓ 숨은 요리 — 어울리지 않는 재료끼리 섞어 보면…?'); return; }
  const r = recipeById(b.dataset.r);
  if (!r) return;
  const pf = getProfileSnapshot();
  const T = TOOLS[r.tool];
  if (!cookOf(pf.cook).book[r.id]) { say(`${r.ko}: ${T.emoji} ${T.ko}${ro(T.ko)} 만들어요 · ${hintLine(r, pf.items)}`); return; }
  const ids = firstOf(r, pf.items);
  const miss = ids.find((id) => !canUse(pf.items, id));
  if (miss || ids.length < (r.need ? r.need.length : 2)) {
    say(miss ? `🛒 마트에서 ${named(miss)}${eul(ing(miss).ko)} 사 와야 다시 만들 수 있어요.` : `🛒 마트에서 ${r.any === 'fruit' ? '과일' : '채소'}${eul('과일')} 더 사 와야 다시 만들 수 있어요.`);
    return;
  }
  const { main, seas } = splitIds(ids);
  ui.board = main.map(mk);
  ui.seas = seas;
  closeBook();
  drawBoard();
  const sea = seas.length ? ' 양념은 다 익은 뒤에 넣어요.' : '';
  say(allReady() ? `📖 ${r.ko} 재료를 올렸어요 — ${T.emoji} ${T.ko}에 넣어요.${sea}` : `📖 ${r.ko} 재료를 올렸어요 — 손질해서 ${T.emoji} ${T.ko}에 넣어요.${sea}`);
}
