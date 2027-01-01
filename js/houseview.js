// 🏠 진우네 집 — 2단계 방 화면 (2026-10-10, 아버님 "2단계 가자")
// 방은 포켓몬 게임처럼 위에서 내려다본 모눈 — 바닥 size.W × size.H칸 + 위에 벽 한 줄(size.WALL칸) · size = houseShapeNow().size.
// 가구는 서 있는 이모지로 그리고, 아래쪽(앞쪽) 줄의 가구가 위쪽 줄의 가구를 가린다(깊이).
// 할 수 있는 것: 🗄️ 서랍에서 끌어다 놓기 · 서랍 물건을 누른 뒤 방을 눌러 놓기 · 놓인 가구 끌어서 옮기기 ·
//               놓인 가구를 누르면 ↔️ 방향 바꾸기·📦 서랍에 넣기 · 🎨 벽지·바닥 고르기(가진 것만)
// 규칙은 house.js(순수), 저장은 xp.houseDo(저장된 프로필로 한 트랜잭션) — 이 파일은 그리고 잇기만.
//
// 끌기는 퍼즐(puzzle.js)에서 배운 대로:
//  · HTML5 drag-and-drop은 안드로이드 터치에서 안 된다 → 포인터 이벤트, 움직임·놓기는 document에서 받는다
//  · 끄는 동안 원래 가구는 DOM에서 옮기지 않는다(포인터를 놓쳐 끊긴다) — 흐리게 두고 복제본이 손가락을 따라간다
//  · 안드로이드는 끄는 도중 화면이 꺼지면 손을 뗀 이벤트가 안 온다 → 다음 터치·화면 숨김·닫기에서 남은 끌기를 지운다

// 3단계(2026-10-10, 아버님 "3단계 가자"): 🏠 버튼(앱 홈 [data-open="house"]) · 🛒 가구 상점 탭 · 🎁 이사 선물(🛏️, 한 번)
//   가구는 되팔지 않으므로(아버님 ④) 상점은 **두 번 눌러야** 산다 — 잘못 누른 값비싼 기기를 되돌릴 길이 없다
// 🏗️ 집 넓히기 2단계(2026-10-10, 아버님 "2단계 가자"): 방 크기는 houseShapeNow().size(📐 방을 넓히면 10 × 7) ·
//   🏗️ 2층이 있으면 탭이 [🏠 1층] [🏠 2층] [🛒 가구 상점] — 층마다 벽지·바닥, 서랍은 하나 · 상점 맨 위 "🏗️ 집 넓히기"(💰·🔷·🔶 모은 만큼)
// 💊 회복 캡슐 2단계(2026-10-10, 아버님 설계안 "이대로 진행"): 놓인 캡슐을 누르면 🐾 쉬게 하기(고르기 창) · 쉬는 중엔 캡슐에 포켓몬과
//   남은 시간 · ⏏️ 꺼내기(두 번 — 보상 없음) · 다 쉬면 캡슐을 눌러 ✨ 받기 · 깜짝 진화면 진우가 갈래를 고르거나 그대로 둔다. 규칙은 rest.js
// 🔍 Codex 46차 #1: 다른 창에서 돌아와 프로필을 다시 읽으면(app.js visibilitychange) 열린 집을 새로 그린다 — 화면은 옛 2층 10 × 7인데
//   누르면 새 1층 8 × 6으로 셈해 다른 칸·다른 층에 놓였다. 그린 모양(ui.drawn)과 지금 모양이 다르면 놓기·끌기·칠하기·도구는 하지 않고 다시 그린다(stale)
import { FURN, PAINT, GROW, PAINT_BASE, FIRST_ROOM, SECOND_ROOM, FURN_MAX_2F, START_GIFT, HEAL, furnById, paintById, growById, canPlace, houseCost, houseBuyCheck, houseBuyRule, houseStartRule, placeRule, moveRule, flipRule, turnRule, canTurn, turnOf, storeRule, paintRule, restsOf, STAIR_W, canStair, stairMoveRule, stairStartRule, stairSaved, takenCells, FRIDGE_ID, foodBuyCheck, foodBuyRule, spiceBuyCheck, spiceBuyRule, ramenBuyCheck, ramenBuyRule, topBuyCheck, topBuyRule, fridgePlaced, LENS_ID, KITCHEN_ID, TROPHY_ID } from './house.js';
import { FOODS, SPICES, TOPS, ZONE_KO, CAP as FOOD_CAP, foodById, spiceById, topById } from './food.js'; // 🥕 마트 음식 (v436) · 🧂 양념 (v465) · 🧅 라면·떡볶이 재료 (v471) · 순수
import { ramenList, ramenGroups, ramenKey, ramenInfo, ramenId, ramenSig, RAMEN_PRICE } from './ramenlist.js'; // 🍜 라면 (v467 — 목록은 비공개 저장소에서 받아 둔 것)
import { bagUrl, syncRamen } from './ramen.js'; // 🍜 봉지 그림 (받아 둔 것만)
import { openFridge, closeFridge, isFridgeOpen } from './fridgeview.js'; // 🧊 냉장고 화면 (v436)
import { openCook, closeCook, isCookOpen } from './cookview.js'; // 🍳 주방 화면 (v452)
import { openHall, closeHall } from './hallview.js'; // 🏆 명예의 전당 다시 보기 (v490)
import { houseDo, houseNow, houseLeft, houseShapeNow, coins, itemCount, stones, getProfileSnapshot, onProfileReload, profileLoading, restStart, restCancel, restClaim, ownedMonIds, monExp, houseFurnMax, hpOf, monLv, getPartner, homePlay } from './xp.js';
import { REST_EXP, REST_MS, CAP_KO, restLeft } from './rest.js';
import { lvMarkCrossed } from './evolve.js'; // 🎖️ 축하 레벨 (v332 · 순수)
import { showRestDone, isRestShowOpen } from './restshow.js'; // ✨ 다 쉰 포켓몬 받기 연출 (3단계)
import { ROSTER, characterUrl, artUrl, ensureArt } from './pokemon.js';
import { ENGLISH_STONE_HOW } from './items.js';
import { sfx, unlock as sfxUnlock } from './sfx.js';
import { avatarOf, partnerSpot, avatarMoveRule, avatarFloorRule } from './avatar.js'; // 🧑 진우 캐릭터 (순수, 2026-10-17) · 🪜 계단으로 층 옮기기(v435)
import { geoOf, cellFoot, stairBox, holeBox, stairBackSvg, stairFrontSvg, holeBackSvg, holeFrontSvg } from './stairart.js'; // 🪜 계단 그림·자리 (v435 · 순수)
import { actorOf, dropActor, leave as stairLeave, arriveStart as stairArriveStart, arrive as stairArrive } from './stairview.js'; // 🪜 오르내리기 연출 (v435)
import { avatarSvg, clearAvatarSrc } from './avatarart.js';
import { closetBox, closetReset, tagOf, vietShopBox } from './avatarview.js'; // 👕 옷장 탭
import { syncHatMarks } from './hatmarks.js'; // 🧢 지우 모자 무늬 받기 (v293)
import { PLAYS, playSpot, bondOf, chainOf, bondTier, palHome, hasPlayable, partnerOf, lensRoom } from './homeplay.js'; // 🎮 일상 행동 규칙 (순수, 2026-10-18)
import { SCENE_OF, playLines, skyOf } from './playart.js';
import { showPlay, closePlay, playNow } from './playshow.js'; // 🎮 장면
import { openGames, closeGames, GAME_DEVICE, dailyNow } from './gameview.js'; // 🎮 게임기 미니 게임 (v307) · 🐾 오늘 공부 시간(v385)
import { dayNum } from './korean.js'; // 📰 TV 소식은 날마다 바뀐다 (순수)
import { FURN_ART, FURN_ART_TURN } from './furnart.js'; // 🖍️ 코드로 그린 가구 그림 (순수 자료) · 🔄 세로 그림(v334)
import { FRAME_ID, framePhotoOf, hungIds, photoIdOf, takePhotoRule, hangRule } from './photo.js'; // 📸 액자 사진 (v384 · 순수)
import { albumBox, photoEl, showPhotoBig, closePhotoBig, isPhotoBigOpen } from './photoview.js'; // 📸 📷 앨범 · 🔍 크게 보기
import { takePhoto, hangPhoto, photosNow, guestArrive, guestPlay, guestHere } from './xp.js';
import { HELLO, GUEST_ASK, guestWaiting, guestSpot, likedName, candidatesOf } from './guest.js'; // 🐾 손님 포켓몬 (v385 · 순수)
import { moveHello } from './moveday.js'; // 🚚 끝난 뒤 며칠 집들이 말 (v397)
import { studySec } from './minigame.js'; // 🐾 그날 공부한 초 — 🎮 미니 게임 판과 같은 셈 (순수)
import { setScene } from './blackbox.js'; // 🛑 앱이 꺼진 때 「집 안 어디였나」 (v451)
import { houseSceneLine } from './housescene.js'; // 🛑 그 한 줄 (순수 · v451)

// 🎮 일상 행동(2026-10-18, 아버님 "이대로 해"): 놓인 📺·🎮·💻·🎹를 누르면 도구 줄 맨 앞에 놀기 단추 → 💗를 먼저 저장(homePlay 트랜잭션) →
//   🧑·🤝가 기기 옆 칸으로 걸어가고(이 방에 서 있을 때만 · transform만 · 저장 안 함) → 장면(playshow) → 제자리로 돌아와 다시 그린다
// 🛏️ 가구 놀기(v365): 침대·소파·쿠션·곰인형·책·화분·창문·장난감 상자도 같은 길 · 가게 카드에 「놓으면 …」 · 처음 한 번 안내(이 기기에 한 번)
/** 🛋️ 처음 한 번 안내 — 이 기기에서 한 번 띄웠으면 다시 안 띄운다(기기 편의 · 프로필에 안 적음) */
const PLAY_HINT_KEY = 'shincoach.furnPlayHint';
export const PLAY_HINT = '🛋️ 가구를 눌러 보세요 — 파트너와 같이 놀 수 있어요';
function playHintDue() {
  try { return !localStorage.getItem(PLAY_HINT_KEY); } catch { return false; } // 못 읽는 기기엔 띄우지 않는다(매번 뜨지 않게)
}
function playHintSeen() {
  try { localStorage.setItem(PLAY_HINT_KEY, '1'); } catch { /* 못 적으면 다음에 한 번 더 뜰 뿐 */ }
}
/** 벽 줄 높이 = 칸 × WALL_RATIO */
export const WALL_RATIO = 1.3;
/** 방 전체 높이(칸 단위) — size = houseShape().size */
export function rowsOf(size) {
  return WALL_RATIO + size.H;
}
/** 이만큼(px) 움직여야 끌기 — 그보다 적으면 누르기 */
const DRAG_MIN = 8;
const TAP_ECHO_MS = 300; // 누름(pointerup)에 이어 오는 click은 몇 ms 안 — 그 사이는 빈 곳 누름으로 안 센다 (v490)

const $ = (id) => document.getElementById(id);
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

// ── 🖍️ 이모지가 없는 가구의 그림 — 그림 자료는 furnart.js(순수 · v252 책상 · ③ 가구 더하기) · 크기는 글자 크기(1em)를 따른다 ──
const SVG_NS = 'http://www.w3.org/2000/svg';
/** 가구 그림 하나 — art가 있으면 그린 그림(모양마다 크기 is-wide·is-tall…), 없으면 이모지 글자 · turn이면 🔄 세로 그림(v334) */
function artEl(d, tag, cls, turn = 0) {
  const box = el(tag, cls);
  const art = turn && d && Object.prototype.hasOwnProperty.call(FURN_ART_TURN, d.id) ? FURN_ART_TURN[d.id]
    : d && d.art && Object.prototype.hasOwnProperty.call(FURN_ART, d.art) ? FURN_ART[d.art] : null;
  if (!art) { box.textContent = d ? d.emoji : ''; return box; }
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', art.vb);
  svg.setAttribute('class', `house-art is-${art.shape}`);
  svg.setAttribute('aria-hidden', 'true');
  for (const [name, attrs] of art.parts) {
    const n = document.createElementNS(SVG_NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    svg.appendChild(n);
  }
  box.appendChild(svg);
  return box;
}
const euro = (w) => (jong(w) > 0 && jong(w) !== 8 ? '으로' : '로');
const iga = (w) => (jong(w) > 0 ? '이' : '가');
const eun = (w) => (jong(w) > 0 ? '은' : '는');

/**
 * 손가락 자리 → 놓을 칸 (순수 — node 테스트가 직접 부른다).
 * size = 방 크기(houseShape().size — 맨 앞, 빠뜨리면 null) · rect = 방의 화면 자리 { left, top, width, height } · id = 가구 · px, py = 손가락.
 * 가구 가운데가 손가락 아래에 오게 왼쪽 칸을 고르고, 방 가장자리에서는 방 안으로 당긴다(아이가 끝에 놓기 쉽게).
 * 벽 물건은 벽 줄(y 0)로만 · 바닥 가구는 바닥으로 — 방 밖이거나(바닥 가구가 벽 줄 한가운데 위) 모르는 가구면 null
 */
export function dropSpot(size, rect, id, px, py, r = 0) {
  const d = furnById(id);
  if (!d || !size || !rect || !(rect.width > 0)) return null;
  const cell = rect.width / size.W;
  const wallH = cell * WALL_RATIO;
  const rx = px - rect.left;
  const ry = py - rect.top;
  if (rx < 0 || ry < 0 || rx > rect.width || ry > wallH + cell * size.H) return null;
  if (turnOf(d, r)) { // 🔄 세로 — 손가락이 가구 가운데에 오게 (v334)
    if (ry < wallH - cell * 0.4) return null;
    const x = Math.min(size.W - 1, Math.max(0, Math.floor(rx / cell)));
    return { x, y: Math.min(size.H - d.w, Math.max(0, Math.round((ry - wallH) / cell - d.w / 2))) };
  }
  const span = d.at === 'wall' ? size.WALL : size.W;
  const x = Math.min(span - d.w, Math.max(0, Math.round(rx / cell - d.w / 2)));
  if (d.at === 'wall') return ry <= wallH + cell * 0.5 ? { x, y: 0 } : null; // 벽 바로 아래 반 칸까지는 벽으로 봐준다
  if (ry < wallH - cell * 0.4) return null; // 바닥 가구를 벽 위에
  return { x, y: Math.min(size.H - 1, Math.max(0, Math.floor((ry - wallH) / cell))) };
}

/** 가구 하나의 자리(방에 대한 %) — 화면이 그릴 때 · 끄는 동안 칸 표시 (size는 맨 앞) · r = 1이면 🔄 세로(1칸 × w칸) */
export function boxOf(size, id, x, y, r = 0) {
  const d = furnById(id);
  if (!d || !size) return null;
  const rows = rowsOf(size);
  const top = d.at === 'wall' ? (WALL_RATIO - 1) / 2 : WALL_RATIO + y;
  const down = turnOf(d, r) === 1;
  return { left: (x / size.W) * 100, top: (top / rows) * 100, width: ((down ? 1 : d.w) / size.W) * 100, height: ((down ? d.w : 1) / rows) * 100 };
}

/**
 * 그린 집을 알아보는 열쇠 (순수) — 보는 방 + 방 크기(가로·세로·벽) + 있는 방.
 * 그린 때의 열쇠와 지금 열쇠가 다르면 화면이 옛 집이라 그대로 놓지 않고 다시 그린다 (Codex 46차 #1)
 */
export function shapeKeyOf(shape, floor) {
  return `${floor}|${shape.size.W}x${shape.size.H}x${shape.size.WALL}|${shape.rooms.join(',')}`;
}

/** 층 이름 */
const FLOOR_KO = { [FIRST_ROOM]: '1층', [SECOND_ROOM]: '2층' };
/**
 * 탭 목록 (순수) — 방이 하나면 [🏠 꾸미기][👕 옷장][🛒 가구 상점], 🏗️ 2층이 있으면 [🏠 1층][🏠 2층][👕 옷장][🛒 가구 상점]
 * 👕 옷장 = 🧑 진우 캐릭터 만들기·갈아입기·👕 옷 가게 (2026-10-17)
 * @param {string[]} rooms houseShape().rooms
 * @returns {{tab:'room'|'closet'|'shop', floor?:string, label:string}[]}
 */
export function houseTabs(rooms) {
  const list = rooms.length > 1 ? rooms.map((id) => ({ tab: 'room', floor: id, label: `🏠 ${FLOOR_KO[id] || id}` })) : [{ tab: 'room', floor: rooms[0], label: '🏠 꾸미기' }];
  return [...list, { tab: 'closet', label: '👕 옷장' }, { tab: 'album', label: '📷 앨범' }, { tab: 'shop', label: '🛒 가구 상점' }]; // 📷 앨범 (v384)
}

/** 🧑 캐릭터를 끌 때 칸 셈에 쓰는 한 칸 바닥 가구 — 캐릭터는 바닥 한 칸에 선다(dropSpot·canPlace가 가구 id로 셈한다) */
export const ME_CELL = 'f_teddy';
/** 🧑 캐릭터 그림의 자리(방에 대한 %) — 바닥 한 칸 (순수, size는 맨 앞) */
export function meBoxOf(size, x, y) {
  return boxOf(size, ME_CELL, x, y);
}

/**
 * 🏗️ 넓히기를 얼마나 모았나 (순수) — 💰·🔷·🔶 각각 가진 것/드는 것 (상점 카드가 과목별로 보여 준다: 무엇을 더 공부하면 되는지)
 * @returns {{key:string, emoji:string, have:number, need:number, ok:boolean}[]}
 */
export function growProgress(profile, id) {
  const c = houseCost(id);
  const bag = (profile && profile.items) || {};
  const out = [{ key: 'coins', emoji: '💰', have: Math.max(0, Number(profile && profile.coins) || 0), need: c.coins }];
  for (const s of ['stone_math', 'stone_english']) if (c.items[s]) out.push({ key: s, emoji: STONE_EMOJI[s], have: Math.max(0, Number(bag[s]) || 0), need: c.items[s] });
  return out.map((x) => ({ ...x, ok: x.have >= x.need }));
}

// ───────────────────── 화면 ─────────────────────

// tab: 'room' 🏠 꾸미기 | 'shop' 🛒 가구 상점 · floor: 보는 층(방 id) · buyArm: 한 번 누른 상점 물건(한 번 더 누르면 산다) · drawn: 그린 집 모양(shapeKey)
const ui = { open: false, wired: false, busy: false, sel: 0, tapAt: -1e9, arm: '', drag: null, msg: '', onClose: null, tab: 'room', buyArm: '', floor: FIRST_ROOM, drawn: '', pick: 0, evoAsk: null, outArm: 0, tick: 0, meSel: false, bondHold: null, playRun: 0, hang: null, pendingPhoto: null, albumSel: '', guestSel: false, arrive: 0, drawnDay: 0, stairSel: false, climb: 0, climbDraw: false, stairAsked: false, shopSub: 'furn' };
// 🥕 (v436) shopSub: 🛒 가구 상점 안 칸 — 'furn' 🪑 가구 | 'mart' 🥕 마트
// 🪜 (v435) stairSel: 방에서 계단(구멍)을 눌러 [⬆️ 2층으로]·[⬇️ 1층으로]가 떠 있다 · climb: 오르내리는 오르기 번호(0이면 아님 — 탭·방 누르기·다른 그리기를 받지 않는다) ·
//   climbDraw: 오르기가 스스로 다른 층을 그리는 중 ·
//   stairAsked: 이번에 연 집에서 처음 계단 저장(stairStartRule)을 한 번 해 봤다
// 🐾 (v385) guestSel: 방에서 손님을 눌러 도구(같이 놀기 · 🤝 인사하기)가 떠 있다 · arrive: 방금 들어온 손님 id — 한 번만 걸어 들어오는 모습으로 그린다
// 📸 (v384) hang: 사진을 걸 액자 { rid, u } — 📷 앨범이 「액자에 걸 사진을 골라요」로 열린다 · pendingPhoto: 앨범이 가득 차 아직 못 넣은 새 사진(진우가 뺄 사진을 고르면 넣는다)
//   albumSel: 앨범에서 고른 사진 id(가득 찼을 때 뺄 사진)
// 🎮 playRun: 놀기 번호 — 집을 닫으면 올려서 걷던·보던 놀기를 무효로(닫은 뒤에 장면이 뜨지 않게, Codex 91차 #2)
// 🎮 bondHold: 노는 동안 방의 💗 칩에 보일 수(놀기 전 수) — 💗는 먼저 저장되지만 칩은 장면이 끝난 뒤에 오르게 · null이면 저장된 수
// 🧑 meSel: 방에서 캐릭터를 눌러 도구(👕 옷 갈아입기)가 떠 있다
// 💊 pick: 고르기 창을 연 캡슐 번호 · evoAsk: 깜짝 진화 물음 { u, mon, choices } · outArm: ⏏️ 꺼내기를 한 번 누른 캡슐 · tick: 남은 시간 시계
/** 지금 보는 방 id — 그 층이 없어졌으면(2층 없는 백업으로 합쳐짐) 1층 */
const roomId = () => {
  const rs = houseShapeNow().rooms;
  return rs.includes(ui.floor) ? ui.floor : rs[0];
};
const room = () => {
  const id = roomId();
  return houseNow().rooms.find((r) => r.id === id);
};
/** 지금 방 크기 */
const sz = () => houseShapeNow().size;
/** 지금 보는 방과 집 모양의 열쇠 — 그린 것(ui.drawn)과 다르면 화면이 옛 집이다 */
const shapeKey = () => shapeKeyOf(houseShapeNow(), roomId());

export function initHouse() {
  if (ui.wired) return;
  ui.wired = true;
  for (const b of document.querySelectorAll('[data-open="house"]')) b.addEventListener('click', () => openHouse());
  $('house-close').addEventListener('click', () => closeHouse());
  $('house').addEventListener('click', (e) => { if (e.target === $('house')) closeHouse(); });
  window.addEventListener('resize', () => { if (ui.open) sizeRoom(); });
  // 끄는 도중 화면이 꺼지거나 다른 앱으로 가면 손을 뗀 이벤트가 안 온다 — 끌기를 없던 일로
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelDrag(); });
  window.addEventListener('pagehide', () => cancelDrag());
  onProfileReload(onReloaded);
  // ✨ 다 쉰 캡슐이 있으면 앱 홈의 🏠 버튼에 표시 — 집을 안 열어도 알게 (15초마다 · 다시 읽은 뒤 · 닫을 때)
  onProfileReload(markReady);
  setInterval(markReady, 15000);
  markReady();
}

/** 🏠 집 열기 */
export function openHouse(opts = {}) {
  initHouse();
  ui.open = true;
  ui.onClose = opts.onClose || null;
  ui.sel = 0; ui.arm = ''; ui.msg = ''; ui.buyArm = ''; ui.floor = FIRST_ROOM;
  ui.pick = 0; ui.evoAsk = null; ui.outArm = 0; ui.meSel = false; ui.guestSel = false;
  ui.stairSel = false; ui.stairAsked = false; // 🪜 (v435)
  ui.shopSub = 'furn'; // 🥕 (v436) 상점은 🪑 가구부터
  if (!profileLoading()) { const sp = avatarOf(getProfileSnapshot()).spot; if (sp) ui.floor = sp.room; } // 🪜 캐릭터가 있는 층으로 연다 — 2층에 올라간 뒤 다시 열면 빈 1층이 보이지 않게 (없는 층은 roomId가 1층으로)
  ui.hang = null; ui.pendingPhoto = null; ui.albumSel = ''; // 📸 (v384)
  ui.tab = opts.tab === 'shop' || opts.tab === 'closet' || opts.tab === 'album' ? opts.tab : 'room';
  closetReset();
  $('house').hidden = false;
  if (!ui.tick) ui.tick = setInterval(tickRests, 1000);
  // 🛋️ 처음 한 번 — 캐릭터가 있고 놀 수 있는 가구가 방에 놓였을 때만 (v365)
  if (ui.tab === 'room' && !profileLoading() && playHintDue()) {
    const pf = getProfileSnapshot();
    if (avatarOf(pf).made && hasPlayable(pf)) { ui.msg = PLAY_HINT; playHintSeen(); }
  }
  if (ui.tab === 'room' && !ui.msg && !profileLoading()) guestHint(); // 🐾 (v385) 손님이 없는 날 — 하루 한 번 한 줄
  render();
  guestDoor(); // 🐾 (v385) 손님이 문 앞에서 기다리면 들어온다
  stairStart(); // 🪜 (v435) 2층이 있는데 계단 자리가 저장 안 됐으면 저장하고 「계단이 생겼어요」 (한 번)
  // 🧢 지우 모자 무늬 받기 (v293 — 비공개 저장소에서 10분에 한 번까지) · 새로 받았으면 다시 그린다
  syncHatMarks().then((changed) => { if (changed && ui.open) render(); }).catch(() => {});
}

export function closeHouse() {
  if (!ui.open) return;
  cancelDrag();
  ui.open = false;
  ui.playRun += 1; // 🎮 걷던·보던 놀기는 여기서 끝 (💗는 저장된 대로)
  if (ui.climb) { ui.busy = false; ui.climb = 0; } // 🪜 오르던 것도 여기서 끝 — 다시 연 집이 잠긴 채 남지 않게 (Codex 238차 #2 · 저장된 층은 그대로)
  closeGames(); // 🎮 게임기 화면도 (돌던 판은 그 자리에서 끝 — v307)
  closePlay();
  closePhotoBig(); // 📸 (v384) — 가득 찬 앨범에 못 넣은 새 사진은 닫으면 그만두기
  closeFridge(); // 🧊 냉장고 화면도 (넣은 것은 저장된 대로 — v436)
  closeCook(); // 🍳 주방 화면도 (요리책은 저장된 대로 — v452)
  closeHall(); // 🏆 트로피로 다시 보던 명예의 전당도 (v490)
  ui.hang = null; ui.pendingPhoto = null; ui.albumSel = '';
  if (ui.tick) { clearInterval(ui.tick); ui.tick = 0; }
  $('house').hidden = true;
  // 🧹 닫으면 방·가게·옷장·앨범을 비운다 (v451 — 12-11 집 꺼짐 조사: 꽉 찬 📷 앨범은 요소 2천여 개·그림 50장이 다음에 열 때까지 숨은 채 남았다) · 열 때 render가 다시 그린다
  $('house-body').innerHTML = '';
  clearAvatarSrc(); // 👕 옷장·📷 사진 그림 주소도 (v460 그림은 한 장이 15~35 KB)
  markReady();
  const cb = ui.onClose;
  ui.onClose = null;
  if (cb) cb();
}

export function isHouseOpen() {
  return ui.open;
}

/**
 * 🛑 블랙박스 한 줄 (v451 — 12-11 아버님 「추천대로」) — 집이 떠 있으면 탭·층과 그 위에 뜬 것 · 박동(5초)마다 부르니 가볍게 ·
 * 프로필을 읽는 중이면 탭만(층·손님·사진 수는 프로필에서 읽는다) · 닫혀 있으면 ''
 */
function houseScene() {
  if (!ui.open) return '';
  const ready = !profileLoading();
  const rid = ready ? roomId() : '';
  const gh = ready && ui.tab === 'room' ? guestHere() : null;
  const gs = gh ? guestSpot(getProfileSnapshot(), gh.mon) : null;
  const pl = playNow();
  return houseSceneLine({
    tab: ui.tab, floor: ready && houseShapeNow().rooms.length > 1 ? FLOOR_KO[rid] || '' : '', shop: ui.shopSub,
    photos: ready && ui.tab === 'album' ? photosNow().list.length : 0, drop: !!ui.pendingPhoto,
    panel: ui.evoAsk ? 'evo' : ui.pick ? 'pick' : '', guest: !!(gs && gs.room === rid), climb: !!ui.climb,
    play: pl ? pl.scene : '', playGuest: !!(pl && pl.guest), fridge: isFridgeOpen(), cook: isCookOpen(), big: isPhotoBigOpen(), rest: isRestShowOpen(),
  });
}
setScene('house', houseScene);

/** 프로필을 다시 읽었으면(다른 창에서 돌아옴) 열린 집을 새 집으로 다시 그린다 — 고른 것·사려던 것은 풀고, 없어진 층이면 1층 (Codex 46차 #1) */
function onReloaded() {
  if (!ui.open) return;
  cancelDrag();
  // 🪜 오르는 중에 다시 읽었으면 그 오르기는 그만 — 다른 창이 계단을 옮겼을 수 있다(옛 자리로 오지 않게) · 캐릭터가 저장된 층을 그린다 (Codex 238차 #1)
  if (ui.climb) {
    ui.playRun += 1; ui.busy = false; ui.climb = 0;
    const sp = avatarOf(getProfileSnapshot()).spot;
    if (sp) ui.floor = sp.room;
  }
  const moved = ui.drawn && ui.drawn !== shapeKey();
  ui.sel = 0; ui.arm = ''; ui.buyArm = '';
  ui.pick = 0; ui.evoAsk = null; ui.outArm = 0; ui.meSel = false; ui.guestSel = false; ui.stairSel = false;
  ui.hang = null; ui.albumSel = ''; // 📸 걸려던 액자는 바뀐 집에서 다시 고르게 (못 넣은 새 사진은 그대로)
  closetReset();
  ui.floor = roomId();
  if (moved) ui.msg = WHY.changed;
  render();
  if (ui.tab === 'room') stairStart(); // 🪜 집을 열 때 읽는 중이라 못 했으면 지금 (한 번)
}

/** 그린 집과 지금 집 모양이 다르면 그대로 하지 않고 다시 그린다 — 옛 화면의 자리·층으로 놓지 않게 (Codex 46차 #1) · 읽는 중이면 아무것도 안 한다 */
function stale() {
  if (profileLoading()) return true;
  if (ui.drawn === shapeKey()) return false;
  cancelDrag();
  ui.sel = 0; ui.arm = ''; ui.buyArm = '';
  ui.pick = 0; ui.evoAsk = null; ui.outArm = 0; ui.meSel = false; ui.guestSel = false; ui.stairSel = false;
  ui.floor = roomId();
  ui.msg = WHY.changed;
  render();
  return true;
}

function say(t) {
  ui.msg = t || '';
  const m = $('house-msg');
  if (m) m.textContent = ui.msg;
}

/** 방 아래에 서랍 첫 줄까지 한 화면에 보이도록 남겨 둘 높이(px) — 머리·탭·말 줄·서랍 제목·서랍 한 줄 */
const ROOM_SPARE = 345;
/** 가로 화면은 서랍이 옆 칸이라 머리·탭·말 줄만 남긴다 — css의 같은 미디어 조건 */
const WIDE = '(orientation: landscape) and (min-width: 700px)';
const ROOM_SPARE_WIDE = 175;

/**
 * 방 크기 — 화면이 낮으면(태블릿 가로) 방을 줄여 서랍이 같은 화면에 보이게 한다(끌어 놓으려면 둘 다 보여야 한다).
 * 칸 크기(px)는 CSS 변수로 — 이모지 크기가 방 크기를 따라간다
 */
function sizeRoom() {
  const r = document.querySelector('#house-body .house-room');
  if (!r) return;
  const size = sz();
  const spare = window.matchMedia && window.matchMedia(WIDE).matches ? ROOM_SPARE_WIDE : ROOM_SPARE;
  r.style.maxWidth = `${Math.max(260, ((window.innerHeight * 0.94 - spare) * size.W) / rowsOf(size))}px`;
  r.style.setProperty('--cell', `${r.clientWidth / size.W}px`);
  const t = r.querySelector('.house-tools');
  if (t) {
    const w = r.clientWidth;
    const half = t.offsetWidth / 2 + 4;
    t.style.left = `${Math.min(w - half, Math.max(half, (Number(t.dataset.cx) / 100) * w))}px`;
    // 🪜 2층 구멍 위 단추 — 좁은 화면(390폭)에선 벽이 낮아 방 위 끝에 잘린다 → 단추 높이만큼은 내려 둔다 (v435)
    if (t.classList.contains('is-stair') && !t.classList.contains('is-below')) t.style.top = `${Math.max((Number(t.dataset.top) / 100) * r.clientHeight, t.offsetHeight * 1.1 + 2)}px`;
  }
}

function render() {
  if (!ui.open || profileLoading()) return; if (ui.climb && !ui.climbDraw) return; // 다시 읽는 중엔 메모리 프로필이 비어 있다 — 다 읽으면 onReloaded가 그린다 · 🪜 오르는 중엔 연출이 그린다(끝나면 다시 그림 — 모자 무늬 받기 같은 다른 그리기가 배우를 떼어 내지 않게)
  ui.drawn = shapeKey();
  if (ui.drag) cancelDrag(); // 끄는 도중 두 번째 손가락으로 다른 것을 눌러 다시 그리면 그 끌기는 없던 일 (Codex 45차 #6 — 끌던 가구가 사라진 판에 남지 않게)
  ui.drawnDay = dayNum(Date.now()); // 🐾 그린 날 — 집을 켜 둔 채 날이 바뀌면 tickRests가 다시 그린다 (v385 · Codex 188차 #1)
  const st = stones();
  const n = (x) => (x || 0).toLocaleString('ko-KR');
  $('house-coins').textContent = `💰 ${n(coins())} · 🔷 ${n(st.math)} · 🔶 ${n(st.english)}`;
  renderTabs();
  const body = $('house-body');
  body.innerHTML = '';
  const panel = ui.tab === 'room' && (ui.evoAsk || ui.pick);
  body.classList.toggle('is-shop', ui.tab === 'shop' || ui.tab === 'closet' || ui.tab === 'album' || !!panel); // 한 칸(가로 화면에서도)
  const closetCtx = () => ({ profile: getProfileSnapshot(), run, say, redraw: render, goTab });
  if (ui.tab === 'shop') {
    const viet = vietShopBox(closetCtx()); // 🏮 베트남 기념 가게 — 맨 위 (v481 · ⚙ 베트남 꾸미기가 켜졌을 때만)
    if (viet) body.appendChild(viet);
    body.appendChild(shopBox());
  }
  else if (ui.tab === 'album') body.appendChild(albumView()); // 📷 (v384)
  else if (ui.tab === 'closet') body.appendChild(closetBox(closetCtx()));
  else if (ui.evoAsk) body.appendChild(evoAskBox());
  else if (ui.pick) body.appendChild(pickBox());
  else {
    body.appendChild(roomBox());
    body.appendChild(drawerBox());
    body.appendChild(paintBox());
  }
  say(ui.msg);
  sizeRoom();
}

/** 탭 — 🏠 꾸미기(2층이 있으면 🏠 1층 · 🏠 2층) · 🛒 가구 상점 (바꾸면 고른 것·한 번 누른 것은 지운다) */
function renderTabs() {
  const tabs = $('house-tabs');
  if (!tabs) return;
  tabs.innerHTML = '';
  const cur = roomId();
  for (const t of houseTabs(houseShapeNow().rooms)) {
    const on = ui.tab === t.tab && (t.tab !== 'room' || t.floor === cur);
    const b = el('button', `btn house-tab${on ? ' is-on' : ''}`, t.label);
    b.type = 'button';
    b.dataset.tab = t.tab;
    if (t.floor) b.dataset.floor = t.floor;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.addEventListener('click', () => goTab(t.tab, t.floor));
    tabs.appendChild(b);
  }
}
function goTab(key, floor) {
  if (ui.climb) return; // 🪜 오르내리는 동안은 화면이 알아서 층을 바꾼다 (v435)
  if (ui.tab === key && (!floor || floor === roomId())) return;
  cancelDrag();
  ui.tab = key; ui.sel = 0; ui.arm = ''; ui.buyArm = ''; ui.msg = '';
  ui.pick = 0; ui.evoAsk = null; ui.outArm = 0; ui.meSel = false; ui.guestSel = false; ui.stairSel = false;
  ui.hang = null; ui.pendingPhoto = null; ui.albumSel = ''; // 📸 다른 탭으로 가면 고르기는 그만두기
  closetReset();
  if (floor) ui.floor = floor;
  render();
  if (key === 'room') guestDoor(); // 🐾 상점·옷장으로 열었다가 방으로 오면 그때 들어온다 (v385)
  if (key === 'room') stairStart(); // 🪜 2층을 막 올렸으면 계단 (v435)
}

/** 방 — 벽·바닥·놓인 가구·고른 가구의 도구 */
function roomBox() {
  const rm = room();
  const size = sz();
  const rows = rowsOf(size);
  const box = el('div', 'house-room');
  box.dataset.room = rm.id;
  box.style.aspectRatio = `${size.W} / ${rows}`;
  const wall = el('div', 'house-wall');
  wall.style.height = `${(WALL_RATIO / rows) * 100}%`;
  wall.style.background = (paintById(rm.wall) || PAINT_BASE.wall).color;
  const floor = el('div', 'house-floor');
  floor.style.top = `${(WALL_RATIO / rows) * 100}%`;
  floor.style.backgroundColor = (paintById(rm.floor) || PAINT_BASE.floor).color;
  box.appendChild(wall);
  box.appendChild(floor);
  const stair = Number.isInteger(rm.stair); // 🪜 2층이 있으면 1층 계단 · 2층 계단 구멍 (v435 — 가구보다 먼저: 맨 뒤 줄)
  if (stair) for (const e of stairEls(rm)) box.appendChild(e);
  for (const it of rm.items) box.appendChild(itemEl(it));
  // 🧑 내 캐릭터 + 🤝 파트너 — 이 방에 서 있으면 (선 칸은 avatarOf가 가구를 피해 고쳐 읽는다)
  const pf = getProfileSnapshot();
  const me = avatarOf(pf);
  const here = me.made && me.spot && me.spot.room === rm.id;
  if (ui.stairSel && stair && here) box.appendChild(stairToolsEl(rm)); else ui.stairSel = false;
  if (here) {
    box.appendChild(meEl(me));
    const pid = getPartner();
    const ps = pid ? palHome(pf, me.spot) : null; // 🐾 쿠션이 있으면 그 위
    if (ps) box.appendChild(palEl(pid, ps));
    if (ui.meSel) box.appendChild(meToolsEl(me));
  } else ui.meSel = false;
  // 🐾 손님 (v385) — 오늘 와 있으면 좋아하는 가구 옆(없으면 문 쪽) · 누르면 같이 놀기 도구
  const gh = guestHere();
  const gs = gh ? guestSpot(pf, gh.mon) : null;
  if (gs && gs.room === rm.id) {
    box.appendChild(guestEl(gh.mon, gs));
    if (ui.guestSel) box.appendChild(guestToolsEl(gs));
  } else ui.guestSel = false;
  const hint = el('div', 'house-hint');
  hint.hidden = true;
  box.appendChild(hint);
  if (ui.sel) {
    const it = rm.items.find((i) => i.u === ui.sel);
    if (it) box.appendChild(toolsEl(it)); else ui.sel = 0;
  }
  if (ui.arm) box.classList.add('is-arming');
  box.addEventListener('pointerdown', () => { ui.tapAt = -1e9; }); // 새로 누름 — 서랍에서 고르고 바로 방을 누르면 그 click은 센다
  // 빈 곳을 누르면: 서랍에서 고른 가구를 거기에 놓거나, 고른 가구를 놓아준다
  box.addEventListener('click', (e) => {
    if (ui.climb) return; // 🪜 오르내리는 중
    if (performance.now() - ui.tapAt < TAP_ECHO_MS) return; // 방금 고른 것의 뒤따라온 click — 안내 글이 사라져 방이 밀리면 빈 바닥에 떨어져 고른 것이 바로 풀렸다 (v490 · 폰)
    if (e.target.closest('.house-item') || e.target.closest('.house-stair') || e.target.closest('.house-tools') || e.target.closest('.house-me') || e.target.closest('.house-guest')) return;
    if (ui.arm) { placeAt(ui.arm, box.getBoundingClientRect(), e.clientX, e.clientY); return; }
    if (ui.sel || ui.meSel || ui.guestSel || ui.stairSel) { ui.sel = 0; ui.meSel = false; ui.guestSel = false; ui.stairSel = false; render(); }
  });
  return box;
}

// ───────────────────── 🪜 계단 (v435 — 진우 「계단을 캐릭터가 올라가는 모션」 · 아버님 시안 「이대로」) ─────────────────────

/** 방 % 셈판 (stairart) — 지금 집 크기 */
const geo = () => geoOf(sz(), WALL_RATIO);
/** 🪜 1층 계단 · 2층 계단 구멍 — 뒤 그림(누르기·끌기)과 앞 그림(난간 — 오르내리는 동안 캐릭터 앞에) */
function stairEls(rm) {
  const up = rm.id === FIRST_ROOM;
  const b = up ? stairBox(geo(), rm.stair) : holeBox(geo(), rm.stair);
  const pos = { left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%`, zIndex: '10' }; // 맨 뒤 줄 가구와 같은 앞뒤
  const back = el('div', `house-stair${up ? '' : ' is-hole'}${ui.stairSel ? ' is-sel' : ''}`);
  back.setAttribute('role', 'button');
  back.tabIndex = 0;
  back.setAttribute('aria-label', up ? '계단 — 눌러서 2층으로 · 끌어서 옮겨요' : '계단 구멍 — 눌러서 1층으로 · 끌어서 옮겨요');
  Object.assign(back.style, pos);
  back.innerHTML = up ? stairBackSvg(rm.id) : holeBackSvg(rm.id); // 코드가 만든 그림 글뿐(아이가 쓴 글 없음)
  back.addEventListener('pointerdown', (ev) => startDrag(ev, { kind: 'stair', id: '', src: back }));
  back.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    ev.preventDefault();
    stairTap();
    // ⌨️ 다시 그린 뒤에도 초점을 잃지 않게 — 도구가 떴으면 그 단추로, 아니면 다시 그린 계단으로 (손님 단추와 같은 까닭 · Codex 188차 #2)
    const n = document.querySelector(ui.stairSel ? '#house .house-tools.is-stair button' : '#house .house-stair');
    if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
  });
  const front = el('div', 'house-stair-front');
  Object.assign(front.style, pos);
  front.innerHTML = up ? stairFrontSvg() : holeFrontSvg();
  return [back, front];
}
/** 계단을 눌렀을 때 — 캐릭터가 이 층에 있으면 [⬆️ 2층으로]·[⬇️ 1층으로] · 다른 층이면 어디 있는지 · 아직 없으면 만들러 */
function stairTap() {
  if (ui.busy || stale()) return;
  const me = avatarOf(getProfileSnapshot());
  const rid = roomId();
  const up = rid === FIRST_ROOM;
  ui.sel = 0; ui.meSel = false; ui.guestSel = false; ui.arm = '';
  if (!me.made) { ui.stairSel = false; ui.msg = WHY.meMade; render(); return; }
  if (!me.spot || me.spot.room !== rid) {
    ui.stairSel = false;
    const name = tagOf(me.name);
    ui.msg = up ? `🧑 ${name}${eun(name)} 2층에 있어요 — 2층 계단 구멍으로 내려와요` : `🧑 ${name}${eun(name)} 1층에 있어요 — 1층 계단으로 올라와요`;
    render();
    return;
  }
  ui.stairSel = !ui.stairSel;
  ui.msg = !ui.stairSel ? '' : up ? '👆 [⬆️ 2층으로]를 누르면 올라가요 — 계단을 끌면 옮길 수 있어요' : '👆 [⬇️ 1층으로]를 누르면 내려가요 — 구멍을 끌면 계단을 옮길 수 있어요';
  render();
}
/** 계단 도구 — 1층은 계단 아래에 [⬆️ 2층으로](위에 두면 방 위 끝에서 잘린다) · 2층은 구멍 위에 [⬇️ 1층으로](아래에 두면 막 올라온 캐릭터 얼굴을 가린다) */
function stairToolsEl(rm) {
  const up = rm.id === FIRST_ROOM;
  const b = up ? stairBox(geo(), rm.stair) : holeBox(geo(), rm.stair);
  const t = el('div', `house-tools is-stair${up ? ' is-below' : ''}`);
  t.dataset.cx = String(b.left + b.width / 2);
  t.dataset.top = String(up ? b.top + b.height : b.top); // sizeRoom이 좁은 화면에서 2층 단추를 방 안으로 내린다
  Object.assign(t.style, { left: `${b.left + b.width / 2}%`, top: `${up ? b.top + b.height : b.top}%` });
  const go = el('button', 'btn btn-primary house-tool', up ? '⬆️ 2층으로' : '⬇️ 1층으로');
  go.type = 'button';
  go.addEventListener('click', () => climbAt(up));
  t.appendChild(go);
  return t;
}
/**
 * 손가락 자리 → 계단을 옮길 칸 (순수 — node 시험이 직접 부른다) · 계단은 늘 맨 뒤 줄(y 0)이라 가로 자리만 고른다 —
 * 계단 가운데가 손가락 아래에 오게 · 방 가장자리에서는 방 안으로 당긴다 · 방 밖이면 null
 */
export function stairDrop(size, rect, px, py) {
  if (!size || !rect || !(rect.width > 0)) return null;
  const cell = rect.width / size.W;
  const rx = px - rect.left;
  const ry = py - rect.top;
  if (rx < 0 || ry < 0 || rx > rect.width || ry > cell * rowsOf(size)) return null;
  return { x: Math.min(size.W - STAIR_W, Math.max(0, Math.round(rx / cell - STAIR_W / 2))), y: 0 };
}
/** 🪜 처음 계단 말 (순수) — 그 자리에 있어 서랍으로 간 가구가 있으면 이름으로 (아이가 「소파가 어디 갔지?」 하지 않게) */
export function stairHello(moved) {
  const head = '✨ 2층으로 가는 계단이 생겼어요! 계단을 누르면 올라가요';
  const names = [...new Set((moved || []).map((id) => furnById(id)).filter(Boolean).map((d) => `${d.emoji} ${d.ko}`))];
  if (!names.length) return head;
  return `${head} — 그 자리에 있던 ${names.join('·')}${eun(names[names.length - 1])} 🗄️ 서랍에 넣었어요`;
}
/**
 * 🪜 처음 계단 — 2층이 있는데 계단 자리가 저장 안 됐으면 저장하고(집을 열 때 한 번) 알린다.
 * run()을 쓰지 않는다 — 다른 창이 먼저 저장했으면(already) 「이사 선물은 벌써 받았어요」 같은 엉뚱한 말이 떴고, ui.busy를 잡아 같은 때 온 손님 띵동을 삼켰다.
 * 됐을 때만 말하고(그새 온 띵동이 있으면 뒤에 잇는다) · 저장이 안 됐으면 다음 열기·다시 읽기에서 또 해 본다
 */
async function stairStart() {
  if (!ui.open || ui.tab !== 'room' || ui.busy || ui.stairAsked || profileLoading()) return;
  if (houseShapeNow().rooms.length < 2 || stairSaved(getProfileSnapshot())) return;
  ui.stairAsked = true;
  let r = null;
  try { r = await houseDo(stairStartRule); } catch { r = null; }
  if (!r || !r.ok) { if (!r || r.why === 'save') ui.stairAsked = false; if (ui.open && !ui.busy) render(); return; }
  const hi = stairHello(r.moved);
  ui.msg = ui.msg && ui.msg.startsWith('🚪') ? `${ui.msg} · ${hi}` : hi;
  sfx.ding();
  if (ui.open && !ui.busy) render(); else say(ui.msg);
}
/** 층이 바뀌는 화면 (transform·opacity만) — out: 지금 방이 d 쪽(1 아래 · -1 위)으로 빠지며 흐려진다 · in: 새 방이 반대쪽에서 들어온다 */
const SLIDE_MS = 520;
async function slideRoom(box, d, phase) {
  if (phase === 'in') {
    box.style.transition = 'none';
    box.style.transform = `translateY(${-16 * d}%)`;
    box.style.opacity = '0';
    void box.offsetWidth; // 처음 자리를 그린 뒤에 움직인다
  }
  box.style.transition = `transform ${SLIDE_MS}ms ${phase === 'in' ? 'ease-out' : 'ease-in'}, opacity ${SLIDE_MS}ms`;
  box.style.transform = phase === 'in' ? '' : `translateY(${16 * d}%)`;
  box.style.opacity = phase === 'in' ? '' : '0';
  await wait(SLIDE_MS + 40);
  if (phase === 'in') box.style.transition = '';
}
/** 오르내리는 「배우」 그림 — 방의 캐릭터·파트너와 같은 꼴(.house-me-art · .house-pal-img) */
function meActorEl(look) {
  const e = el('div', 'is-me');
  e.insertAdjacentHTML('beforeend', avatarSvg(look, { uid: 'climb', cls: 'house-me-art' }));
  return e;
}
function palActorEl(real) {
  const e = el('div', 'is-pal');
  const img = real.querySelector('.house-pal-img');
  if (img) e.appendChild(img.cloneNode(true));
  return e;
}
/** 다른 층으로 가는 말 — 저장이 안 됐을 때 (가구 말과 겹치는 why는 다르게) */
const FLOOR_WHY = { made: 'meMade', here: 'floorHere', full: 'floorFull' };
/**
 * 🪜 계단으로 다른 층에 — 선 칸을 먼저 저장(avatarFloorRule — 저장된 프로필로 한 트랜잭션) → 캐릭터·파트너가 걸어가 오르내리고(1층은 한 단씩 폴짝 ·
 * 2층은 구멍으로) → 화면이 그 층으로 넘어가고 → 계단 끝에서 나와 선 칸까지 걷는다. 저장 안 함 · 집을 닫으면 그 자리에서 끝 ·
 * 움직임 줄이기(prefers-reduced-motion)면 걷지 않고 바로 그 층
 */
async function climbAt(up) {
  if (ui.busy || stale()) return;
  sfxUnlock();
  const pf = getProfileSnapshot();
  const me = avatarOf(pf);
  const from = roomId();
  const to = up ? SECOND_ROOM : FIRST_ROOM;
  if (!me.made) { say(WHY.meMade); return; }
  if (!me.spot || me.spot.room !== from || from === to) return;
  const pid = getPartner();
  const palFrom = pid ? palHome(pf, me.spot) : null;
  const run = ++ui.playRun;
  // 이 오르기가 아직 이 화면의 것인가 — 집을 닫거나(closeHouse) 다시 읽으면(onReloaded) 번호가 올라 여기서 끝난다 (Codex 238차 #1·#2)
  const live = () => ui.open && ui.playRun === run;
  ui.busy = true; ui.climb = run;
  ui.sel = 0; ui.meSel = false; ui.guestSel = false; ui.stairSel = false; ui.arm = '';
  let moved = false;
  const actors = [];
  try {
    let r = null;
    try { r = await houseDo((p) => avatarFloorRule(p, to, Date.now())); } catch { r = null; }
    if (!live()) return;
    if (!r || !r.ok) { ui.msg = WHY[FLOOR_WHY[r && r.why] || (r && r.why)] || WHY.save; return; }
    moved = true;
    ui.msg = ''; // 「👆 [⬆️ 2층으로]를 누르면…」은 지운다 — 움직임 줄이기로 바로 가도 새 층에 옛 안내가 남지 않게
    const box0 = document.querySelector('#house-body .house-room');
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!box0 || calm) return; // 아래(finally)에서 그 층을 그린다
    const tools = box0.querySelector('.house-tools');
    if (tools) tools.remove();
    for (const s of box0.querySelectorAll('.house-stair.is-sel')) s.classList.remove('is-sel'); // 고른 점선은 떼고 오른다
    say(up ? '⬆️ 2층으로 올라가요…' : '⬇️ 1층으로 내려가요…');
    const h = houseNow();
    const x = h.stair;
    const g = geo();
    const size = sz();
    const meN = box0.querySelector('.house-me');
    const palN = box0.querySelector('.house-pal');
    if (!meN || !Number.isInteger(x)) return;
    // 파트너를 먼저 붙인다 — 같은 앞뒤(z)면 나중에 붙인 캐릭터가 앞 (뒤따르는 파트너가 머리를 가리지 않게)
    const p1 = palN && palFrom ? actorOf(box0, g, palActorEl(palN), palN, cellFoot(g, palFrom.x, palFrom.y)) : null;
    const a1 = actorOf(box0, g, meActorEl(me.look), meN, cellFoot(g, me.spot.x, me.spot.y));
    actors.push(a1, p1);
    await stairLeave({ g, size, x, up, me: a1, pal: p1, meCell: me.spot, palCell: palFrom, taken: takenCells(h.rooms.find((rr) => rr.id === from)), front: box0.querySelector('.house-stair-front'), live });
    if (!live()) return;
    await slideRoom(box0, up ? 1 : -1, 'out');
    if (!live()) return;
    ui.floor = to;
    if (!ui.msg || ui.msg.endsWith('…')) ui.msg = up ? '🏠 2층에 왔어요!' : '🏠 1층에 왔어요!'; // 그새 온 말(✨ 캡슐 다 쉼 등)은 그대로
    ui.climbDraw = true;
    try { render(); } finally { ui.climbDraw = false; }
    const box1 = document.querySelector('#house-body .house-room');
    const pf2 = getProfileSnapshot();
    const me2 = avatarOf(pf2);
    const meN2 = box1 && box1.querySelector('.house-me');
    if (!meN2 || !me2.spot) return;
    const palTo = pid ? palHome(pf2, me2.spot) : null;
    const palN2 = box1.querySelector('.house-pal');
    const p2 = palN2 && palTo ? actorOf(box1, g, palActorEl(palN2), palN2, cellFoot(g, palTo.x, palTo.y)) : null;
    const a2 = actorOf(box1, g, meActorEl(me2.look), meN2, cellFoot(g, me2.spot.x, me2.spot.y));
    actors.push(a2, p2);
    const o = { g, size, x, up, me: a2, pal: p2, meCell: me2.spot, palCell: palTo, taken: takenCells(houseNow().rooms.find((rr) => rr.id === to)), front: box1.querySelector('.house-stair-front'), live };
    stairArriveStart(o);
    await slideRoom(box1, up ? 1 : -1, 'in');
    if (!live()) return;
    await stairArrive(o);
  } finally {
    for (const a of actors) dropActor(a); // 이 오르기가 만든 배우만 (다시 연 집에 남지 않게)
    // 닫았다 다시 열었거나 다시 읽었으면 그쪽이 이미 잠금을 풀고 새 화면을 그렸다 — 옛 오르기는 새 화면의 층·말을 건드리지 않는다 (Codex 238차 #2)
    if (ui.climb === run) { ui.busy = false; ui.climb = 0; }
    if (ui.playRun === run) {
      if (moved) { ui.floor = to; if (!ui.msg || ui.msg.endsWith('…')) ui.msg = up ? '🏠 2층에 왔어요!' : '🏠 1층에 왔어요!'; }
      if (ui.open) render();
    }
  }
}

/** 🧑 방에 선 내 캐릭터 — 바닥 한 칸, 그림은 칸보다 크게 서 있다 · 끌어서 옮기고 누르면 도구 */
function meEl(me) {
  const b = meBoxOf(sz(), me.spot.x, me.spot.y);
  const e = el('div', `house-me${ui.meSel ? ' is-sel' : ''}`);
  e.setAttribute('role', 'button');
  e.setAttribute('aria-label', `${tagOf(me.name)} — 끌어서 옮겨요`);
  Object.assign(e.style, { left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%`, zIndex: String(10 + me.spot.y) });
  e.insertAdjacentHTML('beforeend', avatarSvg(me.look, { uid: 'room', cls: 'house-me-art' }));
  e.appendChild(el('span', 'house-me-tag', tagOf(me.name)));
  e.addEventListener('pointerdown', (ev) => startDrag(ev, { kind: 'me', id: ME_CELL, src: e }));
  return e;
}
/** 🤝 파트너 포켓몬 — 캐릭터 옆 칸에 (누르기는 방이 받는다) */
function palEl(monId, spot) {
  const b = meBoxOf(sz(), spot.x, spot.y);
  const e = el('div', 'house-pal');
  Object.assign(e.style, { left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%`, zIndex: String(10 + spot.y) });
  e.appendChild(monFace(monId, 'house-pal-img'));
  const n = ui.bondHold !== null ? ui.bondHold : bondOf(getProfileSnapshot().homePlay, monId); // 🎮 💗 사이좋음 — 진화 전 모습의 💗도 이어서
  if (n > 0) e.appendChild(el('span', 'house-pal-bond', `💗 ${n.toLocaleString('ko-KR')}`));
  const tier = bondTier(n); // 💗가 쌓이면 테두리 (꾸밈만)
  if (tier) e.classList.add(`is-bond${tier}`);
  if (spot.cushion) e.classList.add('is-sit');
  return e;
}
/** 🧑 캐릭터를 눌렀을 때 — 👕 옷 갈아입기 */
function meToolsEl(me) {
  const b = meBoxOf(sz(), me.spot.x, me.spot.y);
  const t = el('div', 'house-tools is-me');
  t.dataset.cx = String(b.left + b.width / 2);
  Object.assign(t.style, { left: `${b.left + b.width / 2}%`, top: `${Math.max(0, b.top - b.height * 0.6)}%` });
  const go = el('button', 'btn house-tool', '👕 옷 갈아입기');
  go.type = 'button';
  go.addEventListener('click', () => goTab('closet'));
  t.appendChild(go);
  return t;
}
/** 🧑 아직 캐릭터가 없으면 꾸미기 화면에서 알려 준다 */
function meMakeCard() {
  const card = el('div', 'house-gift house-me-card');
  card.appendChild(el('p', 'house-gift-text', '🧑 나를 만들어 볼까요? 👕 옷장에서 내 모습을 골라요'));
  const go = el('button', 'btn btn-primary house-gift-btn', '🧑 만들러 가기');
  go.type = 'button';
  go.addEventListener('click', () => goTab('closet'));
  card.appendChild(go);
  return card;
}

/** 놓인 가구의 읽어 주는 이름 — 🔄 세로면 「(세로)」 (쉬는 캡슐 문구도 이것으로 — Codex 138차 #1) */
export const itemName = (d, r) => (turnOf(d, r) ? `${d.ko} (세로)` : d.ko);

function itemEl(it) {
  const d = furnById(it.id);
  const turn = turnOf(d, it.r); // 🔄 세로 (v334)
  const b = boxOf(sz(), it.id, it.x, it.y, turn);
  const e = el('div', `house-item is-${d.at}${it.u === ui.sel ? ' is-sel' : ''}${it.f ? ' is-flip' : ''}${turn ? ' is-turn' : d.w > 1 ? ' is-wide' : ''}`);
  e.setAttribute('role', 'button');
  e.setAttribute('aria-label', itemName(d, it.r));
  e.dataset.u = String(it.u);
  e.dataset.id = it.id;
  // 앞뒤 겹침은 가구의 아래 끝 줄로 (세로 가구는 아래 칸)
  Object.assign(e.style, { left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%`, zIndex: String(d.at === 'wall' ? 5 : 10 + it.y + (turn ? d.w - 1 : 0)) });
  const ph = it.id === FRAME_ID ? framePhotoOf(getProfileSnapshot(), roomId(), it.u) : null; // 📸 걸린 사진 (v384)
  if (ph) {
    e.classList.add('has-photo');
    e.setAttribute('aria-label', `${itemName(d, it.r)} — 사진`);
    const fr = el('span', 'house-photo');
    fr.appendChild(photoEl(ph, artOpts(), 'photo-art is-mini'));
    e.appendChild(fr);
  } else e.appendChild(artEl(d, 'span', 'house-emoji', turn));
  if (it.id === HEAL) restDecor(e, it);
  e.addEventListener('pointerdown', (ev) => startDrag(ev, { kind: 'move', id: it.id, u: it.u, src: e }));
  return e;
}

/** 고른 가구 위의 도구 — ↔️ 방향 바꾸기 · 📦 서랍에 넣기 */
function toolsEl(it) {
  const d = furnById(it.id);
  const b = boxOf(sz(), it.id, it.x, it.y, it.r);
  // 벽 물건은 도구를 아래에(위에 두면 방 밖으로 잘린다) · 가로는 sizeRoom이 버튼 폭을 재어 방 안으로 당긴다(양 끝 가구에서 잘리지 않게)
  const below = d.at === 'wall';
  const t = el('div', `house-tools${below ? ' is-below' : ''}`);
  t.dataset.cx = String(b.left + b.width / 2);
  Object.assign(t.style, { left: `${b.left + b.width / 2}%`, top: `${below ? b.top + b.height : b.top}%` });
  const rid = roomId();
  const flip = el('button', 'btn house-tool', '↔️ 방향');
  flip.type = 'button';
  flip.addEventListener('click', () => { if (stale()) return; run((p) => flipRule(p, rid, it.u), `${d.emoji} ${d.ko}의 방향을 바꿨어요`); });
  const store = el('button', 'btn house-tool', '📦 서랍에');
  store.type = 'button';
  store.addEventListener('click', () => { if (stale()) return; ui.sel = 0; run((p) => storeRule(p, rid, it.u), `${d.emoji} ${d.ko}${eul(d.ko)} 서랍에 넣었어요`); });
  if (it.id === HEAL) t.appendChild(restTool(it)); // 💊 캡슐 — 🐾 쉬게 하기 · ⏏️ 꺼내기 · ✨ 받기
  if (it.id === FRIDGE_ID) { // 🧊 냉장고 — 화면 가득 열어 음식 넣기·꺼내기 (v436)
    const open = el('button', 'btn btn-primary house-tool', '🧊 열기');
    open.type = 'button';
    // 닫으면 초점은 지금 보는 층 탭으로 — [🧊 열기] 단추는 다시 그려져 없고 가구 칸은 초점을 못 받는다 (Codex 240차 #1)
    open.addEventListener('click', () => { if (ui.busy || stale()) return; ui.sel = 0; ui.msg = ''; render(); openFridge({ onClose: () => { const n = document.querySelector('#house-tabs .house-tab.is-on'); if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } } } }); });
    t.appendChild(open);
  }
  if (it.id === KITCHEN_ID) { // 🍳 조리대 — 화면 가득 주방을 열어 요리 (v452 · 냉장고 [🧊 열기]와 같은 꼴)
    const cook = el('button', 'btn btn-primary house-tool', '🍳 요리하기');
    cook.type = 'button';
    cook.addEventListener('click', () => { if (ui.busy || stale()) return; ui.sel = 0; ui.msg = ''; render(); openCook({ onClose: () => { const n = document.querySelector('#house-tabs .house-tab.is-on'); if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } } } }); });
    t.appendChild(cook);
  }
  if (it.id === TROPHY_ID) { // 🏆 트로피 — 명예의 전당을 다시 본다 (v490)
    const again = el('button', 'btn btn-primary house-tool', '🏆 다시 보기');
    again.type = 'button';
    again.addEventListener('click', () => { if (ui.busy || stale()) return; ui.sel = 0; ui.msg = ''; render(); openHall({ onClose: () => { const n = document.querySelector('#house-tabs .house-tab.is-on'); if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } } } }); });
    t.appendChild(again);
  }
  if (it.id === FRAME_ID) for (const b of frameTools(it, rid)) t.appendChild(b); // 📸 🔍 크게 보기 · 🖼️ 사진 걸기/바꾸기 (v384)
  if (PLAYS[it.id]) { // 🎮 일상 행동 — 맨 앞에 놀기 단추
    const go = el('button', 'btn btn-primary house-tool', PLAYS[it.id].btn);
    go.type = 'button';
    go.addEventListener('click', () => playAt(it));
    t.appendChild(go);
  }
  t.appendChild(flip);
  if (canTurn(d)) { // 🔄 가로 ↔ 세로 (v334 — 진우 "소파를 세로로도 놓고 싶다")
    const turn = el('button', 'btn house-tool', it.r ? '🔄 가로로' : '🔄 세로로');
    turn.type = 'button';
    turn.addEventListener('click', () => { if (stale()) return; run((p) => turnRule(p, rid, it.u), (r) => `${d.emoji} ${d.ko}${eul(d.ko)} ${r.r ? '세로' : '가로'}로 놓았어요`); });
    t.appendChild(turn);
  }
  t.appendChild(store);
  return t;
}

// ───────────────────── 🎮 일상 행동 (2026-10-18) ─────────────────────

/** 👀 포켓몬 렌즈 (v447) — 가게 카드 한 줄 · 놓인 렌즈를 누르면(그 방에 침대가 있나) */
export const LENS_HINT = {
  shop: '침대 옆에 두면 😴 낮잠 잘 때 끼어요',
  bed: '👀 포켓몬 렌즈 — 침대에서 😴 낮잠 잘 때 끼어요',
  none: '👀 포켓몬 렌즈 — 침대가 있는 방에 놓아 주세요',
};

/** 🍳 조리대 가게 카드 한 줄 (v452) — 사기 전에 쓸 곳이 보이게 */
export const KITCHEN_HINT = '놓으면 🍳 요리하기 — 냉장고 음식으로 요리해요';
/** 먼저 가져야 할 가구가 없어 못 살 때 한 줄 (순수 · v452) — 「🍳 조리대는 🧊 냉장고가 있어야 살 수 있어요 — 🧊 냉장고부터 사요」 */
export function needLine(d, need) {
  return `${d.emoji} ${d.ko}${eun(d.ko)} ${need.emoji} ${need.ko}${iga(need.ko)} 있어야 살 수 있어요 — ${need.emoji} ${need.ko}부터 사요`;
}

/** 🚶 걸어가는 시간(ms) */
const WALK_MS = 600;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** 진화 줄 이름 — 명단에 없는 모습은 뺀다 */
const rosterKo = (id) => (ROSTER.find((x) => x.id === id) || {}).ko || '';

/**
 * 🚶 캐릭터·파트너를 놀 칸으로 (transform만 — 구형 태블릿 · 저장 안 함) → 돌아오는 함수.
 * 캐릭터가 이 방에 없거나(다른 층) 갈 칸이 없으면 걷지 않는다
 */
async function walk(me, spot) {
  const box = document.querySelector('#house-body .house-room');
  const meN = box && box.querySelector('.house-me');
  const stay = async () => {};
  if (!box || !meN || !spot || !me.spot || me.spot.room !== spot.me.room) return stay;
  const size = sz();
  const W = box.clientWidth;
  const H = box.clientHeight;
  const moved = [];
  const go = (node, from, to) => {
    if (!node || !from || !to) return;
    const a = meBoxOf(size, from.x, from.y);
    const b = meBoxOf(size, to.x, to.y);
    node.style.transition = `transform ${WALK_MS}ms ease-in-out`;
    node.style.transform = `translate(${((b.left - a.left) / 100) * W}px, ${((b.top - a.top) / 100) * H}px)`;
    node.style.zIndex = String(10 + to.y);
    const step = a.left !== b.left || a.top !== b.top; // 제자리면 흔들지 않는다
    if (step) node.classList.add('is-walk'); // 🚶 걷는 동안 몸이 좌우로 흔들리며 통통 (v435 시안 「이대로」)
    // 🐾 쿠션에서 일어나면 앉은 높이 보정을 뗀다 (Codex 92차) · 🤗 쿠션으로 가면 앉는다(v365) · 돌아올 때는 처음 앉음 그대로(Codex 169차 #5)
    const sat = node.classList.contains('is-sit');
    node.classList.toggle('is-sit', !!to.cushion);
    moved.push([node, sat, step]);
  };
  go(meN, me.spot, spot.me);
  const pid = getPartner();
  go(box.querySelector('.house-pal'), pid ? palHome(getProfileSnapshot(), me.spot) : null, spot.pal);
  if (!moved.length) return stay;
  await wait(WALK_MS + 60);
  for (const [n] of moved) n.classList.remove('is-walk');
  return async () => {
    if (!ui.open) return;
    for (const [n, sat] of moved) if (n.isConnected) { n.style.transform = ''; n.classList.toggle('is-sit', sat); }
    for (const [n, , step] of moved) if (step) n.classList.add('is-walk'); // 🚶 돌아올 때도 통통 (v435)
    await wait(WALK_MS + 60);
    for (const [n] of moved) n.classList.remove('is-walk');
  };
}

/**
 * ▶️ 놀기 — 💗는 먼저 저장(저장된 프로필로 한 트랜잭션 — 두 창이 같은 날 두 번 받지 못하게) → 걸어가기 → 장면 → 돌아오기 → 다시 그리기.
 * 노는 동안(ui.busy)은 끌기·다른 단추를 받지 않는다 · 장면이 깨져도 방은 다시 그린다
 */
async function playAt(it) {
  if (ui.busy || stale()) return;
  sfxUnlock();
  if (!avatarOf(getProfileSnapshot()).made) { say(WHY.meMade); return; }
  const rid = roomId();
  const run = ++ui.playRun;
  // 이 놀기가 아직 살아 있나 — 집을 닫으면(closeHouse가 번호를 올림) 걷기·장면을 이어 가지 않는다 (Codex 91차 #2)
  const live = () => ui.open && ui.playRun === run;
  ui.busy = true;
  try {
    let r = null;
    let score;
    if (it.id === GAME_DEVICE) {
      // 🎮 미니 게임 (v307) — 게임기 화면에서 판을 하고 오면(💗·최고 기록은 판마다 이미 저장) 그 점수로 방 장면 · 판 없이 닫으면 그대로
      const g = await openGames({ roomId: rid, u: it.u, hero: heroOf() });
      if (!live() || !g || !g.played) return;
      r = g.r || { ok: false, why: g.why || 'save' };
      score = g.score;
    } else {
      try { r = await homePlay(rid, it.u); } catch { r = null; }
    }
    if (!live()) return; // 💗는 저장된 대로 둔다
    if (!r || !r.ok) {
      const why = r && r.why;
      ui.msg = WHY[why === 'made' ? 'meMade' : why] || WHY.save;
      return;
    }
    ui.sel = 0; ui.meSel = false; ui.msg = '';
    ui.bondHold = r.heart ? r.bond - 1 : null;
    render();
    const pf = getProfileSnapshot();
    const me = avatarOf(pf);
    const rm = room();
    const scene = SCENE_OF[r.kind];
    const mon = r.mon ? { ko: monKo(r.mon), url: characterUrl(r.mon) || artUrl(r.mon) || '' } : null;
    const wallC = (paintById(rm && rm.wall) || PAINT_BASE.wall).color;
    const floorC = (paintById(rm && rm.floor) || PAINT_BASE.floor).color;
    // 📸 이 장면의 사진 (v384) — 그때 차림·파트너·방 색 · 찍은 때는 저장할 때(트랜잭션 안) · 앨범이 가득 차면 장면을 닫은 뒤 뺄 사진을 고른다
    const photoRec = { id: photoIdOf(Date.now(), Math.random()), scene, mon: r.mon || 0, look: me.look, wall: wallC, floor: floorC, t: r.mon ? bondTier(r.bond) : 0, ...(Number.isSafeInteger(score) ? { score } : {}) };
    const onPhoto = photoTaker(photoRec, live);
    ui.msg = playLines(scene, { mon: mon ? mon.ko : '', name: me.name, heart: r.heart }).end;
    try {
      const back = await walk(me, playSpot(pf, rid, it.u));
      if (!live()) return;
      await showPlay(scene, {
        look: me.look, name: me.name, mon,
        wall: wallC, floor: floorC, onPhoto,
        lv: r.mon ? monLv(r.mon) : 0, bond: r.bond, tier: bondTier(r.bond), chain: r.mon ? chainOf(r.mon).map(rosterKo).filter(Boolean) : [],
        heart: r.heart, day: dayNum(Date.now()), score, sky: skyOf(new Date().getHours()), // 🔭 창밖은 태블릿 시계로 (v365)
        lens: scene === 'nap' && lensRoom(pf, rid).lens, // 👀 침대 방에 포켓몬 렌즈가 있으면 끼고 잔다 (v447)
      });
      if (!live()) return;
      await back();
    } catch { /* 장면이 깨져도 아래(finally)에서 다시 그린다 */ }
  } finally {
    ui.busy = false;
    ui.bondHold = null;
    if (ui.open && ui.pendingPhoto) { ui.tab = 'album'; ui.hang = null; ui.albumSel = ''; ui.sel = 0; ui.msg = WHY.full; } // 📸 앨범이 가득 참 → 뺄 사진 고르기
    if (ui.open) render();
  }
}

/** 📸 장면의 [📸 사진 찍기] (v384) — 저장은 트랜잭션 안의 시각 · 앨범이 가득 차면 장면을 닫은 뒤 뺄 사진을 고른다(놀기·손님 놀기 함께) */
function photoTaker(photoRec, live) {
  return async () => {
    if (!live()) return { ok: false, why: 'save' };
    let res = null;
    try { res = await takePhoto(photoRec); } catch { res = null; }
    if (res && res.why === 'full' && live()) ui.pendingPhoto = photoRec;
    return res;
  };
}

// ───────────────────── 🐾 손님 포켓몬 (v385 — 아버님 집 다음 셋 기본안 「추천대로」 ②) ─────────────────────

/** 손님이 없는 날 한 줄 — 시간 말 없이(기본안 ⑥) · 이 기기에서 하루 한 번(기기 편의 · 프로필에 안 적음) */
const GUEST_HINT_KEY = 'shincoach.guestHintDay';
export const GUEST_HINT = '🐾 공부를 마치고 집에 와 보면 손님이 와 있을지도 몰라요';
function guestHint() {
  const pf = getProfileSnapshot();
  const now = Date.now();
  if (!avatarOf(pf).made || guestHere() || guestWaiting(pf, now, studySec(dailyNow())) || !candidatesOf(pf).length) return;
  const day = String(dayNum(now));
  try {
    if (localStorage.getItem(GUEST_HINT_KEY) === day) return;
    localStorage.setItem(GUEST_HINT_KEY, day);
  } catch { return; } // 못 적는 기기엔 띄우지 않는다(매번 뜨지 않게)
  ui.msg = GUEST_HINT;
}
/**
 * 🚪 손님 도착 — 그날 공부 15분 뒤 집에 들어오면(방 탭) 「띵동!」 · 도착은 저장된 프로필로 한 트랜잭션(두 창이 다른 손님을 두 번 들이지 않게)
 * 손님이 있는 층으로 옮겨 걸어 들어오는 모습 한 번 · 놀고 있으면(ui.busy) 말만 바꾸고 놀기가 끝난 뒤 그린다
 */
async function guestDoor() {
  if (!ui.open || ui.tab !== 'room' || profileLoading()) return;
  const sec = studySec(dailyNow());
  if (!guestWaiting(getProfileSnapshot(), Date.now(), sec)) return;
  let r = null;
  try { r = await guestArrive(sec); } catch { r = null; }
  markReady();
  if (!ui.open || !r || !r.ok || !r.fresh) return;
  const ko = monKo(r.mon);
  const s = guestSpot(getProfileSnapshot(), r.mon);
  sfx.ding();
  const stairHi = ui.msg && ui.msg.startsWith('✨ 2층으로 가는 계단') ? `${ui.msg} · ` : ''; // 🪜 막 뜬 「계단이 생겼어요」는 덮지 않고 앞에 둔다 (v435)
  if (ui.busy || ui.tab !== 'room') { ui.msg = `${stairHi}🚪 띵동! ${ko}${iga(ko)} 놀러 왔어요`; return; }
  if (s) ui.floor = s.room;
  ui.arrive = r.mon; ui.sel = 0; ui.meSel = false; ui.guestSel = false;
  const warm = moveHello(getProfileSnapshot().journey, Date.now());
  ui.msg = stairHi + (warm ? `🚪 띵동! ${ko}: ${warm}` : `🚪 띵동! ${ko}${iga(ko)} 놀러 왔어요 — 눌러서 같이 놀아요`);
  render();
}
/** 방의 손님 — 파트너와 같은 꼴 · 「🐾 손님」 이름표 · 💗 · 누르면 도구 */
function guestEl(monId, spot) {
  const b = meBoxOf(sz(), spot.x, spot.y);
  const e = el('button', `house-guest${ui.guestSel ? ' is-sel' : ''}${ui.arrive === monId ? ' is-arrive' : ''}`);
  e.type = 'button';
  e.dataset.mon = String(monId);
  e.setAttribute('aria-label', `손님 ${monKo(monId)} — 눌러서 같이 놀아요`);
  Object.assign(e.style, { left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%`, zIndex: String(10 + spot.y) });
  e.appendChild(monFace(monId, 'house-pal-img'));
  e.appendChild(el('span', 'house-guest-tag', '🐾 손님'));
  const n = bondOf(getProfileSnapshot().homePlay, monId); // 손님도 💗 (진화 전 모습의 💗도 이어서)
  if (n > 0) e.appendChild(el('span', 'house-pal-bond', `💗 ${n.toLocaleString('ko-KR')}`));
  ui.arrive = 0; // 걸어 들어오는 모습은 한 번만
  e.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (ui.busy || stale()) return;
    ui.guestSel = !ui.guestSel; ui.sel = 0; ui.meSel = false; ui.arm = ''; ui.stairSel = false;
    ui.msg = ui.guestSel ? guestAsk(monId, spot) : '';
    render();
    if (ev.detail === 0) guestFocus(); // ⌨️ 키보드(Enter·Space)로 골랐으면 다시 그린 뒤에도 초점을 잃지 않게 (Codex 188차 #2)
  });
  return e;
}
/** ⌨️ 손님을 고르면 첫 도구 단추로 · 고르기를 풀면 다시 그린 손님 단추로 */
function guestFocus() {
  const n = ui.guestSel ? document.querySelector('#house .house-tools.is-guest button') : document.querySelector('#house .house-guest');
  if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
}
/** 손님이 조르는 말 — 좋아하는 가구가 이 방에 있으면 그 놀이 · 없으면 「다음에 ○○가 있으면 같이 놀자!」 한 줄(사라고 조르지 않게) */
function guestAsk(monId, spot) {
  const ko = monKo(monId);
  const it = spot.u ? (room().items || []).find((i) => i.u === spot.u) : null;
  if (it) return `💬 ${ko}: "${GUEST_ASK[SCENE_OF[it.id]]}"`;
  const name = likedName(monId);
  return name ? `💬 ${ko}: "다음에 ${name}${iga(name)} 있으면 같이 놀자!"` : `💬 ${ko}: "안녕!"`;
}
/** 손님을 눌렀을 때 — [좋아하는 놀이 하자!] (그 가구가 이 방에 있을 때) · [🤝 인사하기] */
function guestToolsEl(spot) {
  const b = meBoxOf(sz(), spot.x, spot.y);
  const t = el('div', 'house-tools is-me is-guest');
  t.dataset.cx = String(b.left + b.width / 2);
  Object.assign(t.style, { left: `${b.left + b.width / 2}%`, top: `${Math.max(0, b.top - b.height * 0.6)}%` });
  const it = spot.u ? (room().items || []).find((i) => i.u === spot.u) : null;
  if (it) {
    const go = el('button', 'btn btn-primary house-tool', GUEST_ASK[SCENE_OF[it.id]]);
    go.type = 'button';
    go.addEventListener('click', () => guestPlayAt(it));
    t.appendChild(go);
  }
  const hi = el('button', it ? 'btn house-tool' : 'btn btn-primary house-tool', GUEST_ASK[HELLO]);
  hi.type = 'button';
  hi.addEventListener('click', () => guestPlayAt(null));
  t.appendChild(hi);
  return t;
}
/**
 * ▶️ 손님과 놀기 — 손님 💗는 먼저 저장(그날 한 번 · 한 트랜잭션) → 좋아하는 가구면 캐릭터·파트너가 걸어가고 셋이 그 장면 · 아니면 🤝 인사하기 →
 * [📸 같이 사진 찍기] → 돌아와 다시 그리기 · 파트너 💗·가구 하루 셋은 건드리지 않는다
 */
async function guestPlayAt(it) {
  if (ui.busy || stale()) return;
  sfxUnlock();
  if (!avatarOf(getProfileSnapshot()).made) { say(WHY.meMade); return; }
  const rid = roomId();
  const run = ++ui.playRun;
  const live = () => ui.open && ui.playRun === run;
  ui.busy = true;
  try {
    let r = null;
    try { r = await guestPlay(rid, it ? it.u : 0); } catch { r = null; }
    if (!live()) return;
    if (!r || !r.ok) {
      const why = r && r.why;
      ui.msg = WHY[why === 'made' ? 'meMade' : why] || WHY.save;
      return;
    }
    ui.sel = 0; ui.meSel = false; ui.guestSel = false; ui.msg = '';
    render();
    const pf = getProfileSnapshot();
    const me = avatarOf(pf);
    const rm = room();
    const scene = r.kind === HELLO ? HELLO : SCENE_OF[r.kind];
    const pid = partnerOf(pf); // 데리고 있는 파트너만 (놀기의 playRule과 같게)
    const pBond = pid ? bondOf(pf.homePlay, pid) : 0;
    const mon = pid ? { ko: monKo(pid), url: characterUrl(pid) || artUrl(pid) || '' } : null;
    const guest = { ko: monKo(r.guest), url: characterUrl(r.guest) || artUrl(r.guest) || '' };
    const wallC = (paintById(rm && rm.wall) || PAINT_BASE.wall).color;
    const floorC = (paintById(rm && rm.floor) || PAINT_BASE.floor).color;
    const photoRec = { id: photoIdOf(Date.now(), Math.random()), scene, mon: pid || 0, g: r.guest, look: me.look, wall: wallC, floor: floorC, t: pid ? bondTier(pBond) : 0 };
    const onPhoto = photoTaker(photoRec, live);
    ui.msg = playLines(scene, { mon: mon ? mon.ko : '', guest: guest.ko, gHeart: r.heart, name: me.name }).end;
    try {
      const back = it ? await walk(me, playSpot(pf, rid, it.u)) : async () => {};
      if (!live()) return;
      await showPlay(scene, {
        look: me.look, name: me.name, mon, guest, gHeart: r.heart, heart: false,
        wall: wallC, floor: floorC, onPhoto,
        lv: pid ? monLv(pid) : 0, bond: pBond, tier: bondTier(pBond), chain: pid ? chainOf(pid).map(rosterKo).filter(Boolean) : [],
        day: dayNum(Date.now()), sky: skyOf(new Date().getHours()),
        lens: scene === 'nap' && lensRoom(pf, rid).lens, // 👀 손님과 낮잠도 (v447)
      });
      if (!live()) return;
      await back();
    } catch { /* 장면이 깨져도 아래(finally)에서 다시 그린다 */ }
  } finally {
    ui.busy = false;
    if (ui.open && ui.pendingPhoto) { ui.tab = 'album'; ui.hang = null; ui.albumSel = ''; ui.sel = 0; ui.msg = WHY.full; } // 📸 앨범이 가득 참 → 뺄 사진 고르기
    if (ui.open) render();
  }
}

/** 🎮 게임에서 응원하는 쪽 — 🤝 파트너 그림(받아 둔 것), 없으면 내 캐릭터 */
function heroOf() {
  const pid = getPartner();
  const url = pid ? characterUrl(pid) || artUrl(pid) : '';
  if (url) return { html: `<img class="gd-pal-img" src="${String(url).replace(/[&"<>]/g, '')}" alt="" draggable="false">` };
  return { html: avatarSvg(avatarOf(getProfileSnapshot()).look, { uid: 'game', cls: 'gd-me-art' }) };
}

// ───────────────────── 📸 액자 사진 (v384 — 아버님 기본안 「추천대로」) ─────────────────────

/** 사진 그림에 넘길 것 — 파트너 이름·그림 주소·그림 받기 줄(집 화면과 같은 줄) */
function artOpts() {
  return { monKo, monUrl: (id) => characterUrl(id) || artUrl(id) || '', queueArt };
}
/** 🔍 크게 보기에 넘길 것 — 닫을 때 누른 단추가 사라졌으면(그새 다시 그림) [📷 앨범] 탭으로 (Codex 187차 #5) */
function bigOpts() {
  return { ...artOpts(), backTo: () => document.querySelector('#house-tabs [data-tab="album"]') };
}
/** 🖼️ 액자를 눌렀을 때 — 걸린 사진이 있으면 [🔍 크게 보기] · [🖼️ 사진 걸기/바꾸기] (앨범이 비었으면 말만) */
function frameTools(it, rid) {
  const out = [];
  const ph = framePhotoOf(getProfileSnapshot(), rid, it.u);
  if (ph) {
    const see = el('button', 'btn btn-primary house-tool', '🔍 크게 보기');
    see.type = 'button';
    see.addEventListener('click', () => showPhotoBig(ph, bigOpts()));
    out.push(see);
  }
  const hang = el('button', ph ? 'btn house-tool' : 'btn btn-primary house-tool', ph ? '🖼️ 사진 바꾸기' : '🖼️ 사진 걸기');
  hang.type = 'button';
  hang.addEventListener('click', () => {
    if (stale()) return;
    if (!photosNow().list.length) { say(WHY.noPhotos); return; }
    goTab('album');
    ui.hang = { rid, u: it.u };
    render();
  });
  out.push(hang);
  return out;
}
/** 📷 앨범 탭 — 보기 · 액자에 걸 사진 고르기(ui.hang) · 가득 찼을 때 뺄 사진 고르기(ui.pendingPhoto) */
function albumView() {
  const mode = ui.pendingPhoto ? 'drop' : ui.hang ? 'hang' : 'view';
  const list = photosNow().list;
  return albumBox({
    ...artOpts(), list, hung: hungIds(getProfileSnapshot()), mode, pending: ui.pendingPhoto, sel: ui.albumSel,
    onPick: (id) => pickPhoto(id, mode),
    onDrop: (id) => dropFor(id),
    onCancel: () => {
      const back = mode === 'hang' ? ui.hang : null;
      ui.pendingPhoto = null; ui.hang = null; ui.albumSel = ''; ui.msg = '';
      if (back) goTab('room', back.rid); else render();
    },
  });
}
/** 앨범에서 사진을 눌렀을 때 — drop: 뺄 사진으로 고르기(다시 누르면 풀기) · hang: 그 액자에 걸기 · view: 크게 보기 */
async function pickPhoto(id, mode) {
  if (ui.busy) return;
  if (mode === 'drop') { ui.albumSel = ui.albumSel === id ? '' : id; render(); return; }
  if (mode === 'hang') {
    const h = ui.hang;
    if (!h) return;
    const r = await run((p) => hangRule(p, h.rid, h.u, id, Date.now()), '🖼️ 액자에 사진을 걸었어요');
    if (r && r.ok) {
      ui.hang = null; ui.tab = 'room'; ui.floor = h.rid; ui.sel = 0;
      render();
      sfx.ding();
    }
    return;
  }
  const rec = photosNow().list.find((x) => x.id === id);
  if (rec) showPhotoBig(rec, bigOpts());
}
/** 가득 찬 앨범 — 고른 사진을 빼고 새 사진을 넣는다(한 트랜잭션) */
async function dropFor(id) {
  const rec = ui.pendingPhoto;
  if (!rec || ui.busy) return;
  const r = await run((p) => takePhotoRule(p, rec, Date.now(), id), '📸 새 사진을 📷 앨범에 넣었어요', { changed: 'photoGone' });
  if (r && r.ok) { ui.pendingPhoto = null; ui.albumSel = ''; render(); sfx.ding(); }
}

/** 🗄️ 서랍 — 가졌지만 안 놓은 가구 (끌어다 놓거나, 누른 뒤 방을 눌러 놓는다) */
function drawerBox() {
  const sec = el('div', 'house-sec');
  sec.appendChild(el('h3', 'house-h', '🗄️ 서랍'));
  if (!avatarOf(getProfileSnapshot()).made) sec.appendChild(meMakeCard()); // 🧑 캐릭터가 아직 없으면 (2026-10-17)
  // 🎁 이사 선물 — 처음 집에 한 번 (houseStartRule: 저장된 집의 started로 판정, 두 창·백업에서도 한 번)
  if (!houseNow().started) {
    const g = furnById(START_GIFT);
    const card = el('div', 'house-gift');
    card.appendChild(el('p', 'house-gift-text', `🎁 이사 선물이 왔어요! ${g.emoji} ${g.ko} 하나를 받아요`));
    const take = el('button', 'btn btn-primary house-gift-btn', '🎁 받기');
    take.type = 'button';
    take.addEventListener('click', async () => {
      sfxUnlock();
      const r = await run(houseStartRule, `${g.emoji} ${g.ko}${eul(g.ko)} 받았어요 — 서랍에서 끌어다 방에 놓아 보세요`);
      if (r && r.ok) sfx.ding();
    });
    card.appendChild(take);
    sec.appendChild(card);
  }
  const left = houseLeft();
  const ids = FURN.map((f) => f.id).filter((id) => left[id] > 0);
  if (!ids.length) {
    if (!houseNow().started) return sec; // 선물을 받기 전에는 선물 카드만 (상점 안내가 같이 뜨면 무엇을 먼저 할지 헷갈린다)
    const anyOwned = FURN.some((f) => itemCount(f.id) > 0);
    sec.appendChild(el('p', 'house-note', anyOwned ? '가구를 모두 방에 놓았어요 — 더 갖고 싶으면 🛒 가구 상점에서 사 와요.' : '서랍이 비었어요 — 가구는 🛒 가구 상점에서 사 와요.')); // Codex 45차 D
    const go = el('button', 'btn house-go-shop', '🛒 가구 상점 가기');
    go.type = 'button';
    go.addEventListener('click', () => goTab('shop'));
    sec.appendChild(go);
    return sec;
  }
  sec.appendChild(el('p', 'house-note', ui.arm ? `${furnById(ui.arm).emoji} 놓을 곳을 방에서 눌러 주세요 (한 번 더 누르면 그만)` : '끌어서 방에 놓아요 — 누른 다음 방을 눌러도 돼요'));
  // 💊 맡겨 둔 휴식 — 쉬던 캡슐이 서랍으로 왔다(방이 줄어든 백업과 합쳐짐). 캡슐을 다시 놓으면 이어 쉰다 (Codex 47차 #1)
  for (const r of houseNow().parked || []) {
    const ko = monKo(r.mon);
    sec.appendChild(el('p', 'house-note house-parked', `💤 ${ko}${iga(ko)} 💊 회복 캡슐을 기다려요 — 서랍의 캡슐을 방에 놓으면 이어서 쉬어요`));
  }
  const row = el('div', 'house-drawer');
  for (const id of ids) {
    const d = furnById(id);
    const b = el('button', `house-drawer-item${ui.arm === id ? ' is-arm' : ''}`);
    b.type = 'button';
    b.dataset.id = id;
    b.setAttribute('aria-label', `${d.ko} ${left[id]}개`);
    b.appendChild(artEl(d, 'span', 'house-drawer-emoji'));
    b.appendChild(el('span', 'house-drawer-name', d.ko));
    if (left[id] > 1) b.appendChild(el('span', 'house-drawer-n', `×${left[id]}`));
    b.addEventListener('pointerdown', (ev) => startDrag(ev, { kind: 'new', id, src: b }));
    row.appendChild(b);
  }
  sec.appendChild(row);
  return sec;
}

/** 🎨 벽지·바닥 — 처음 것(공짜)과 가진 것만 */
function paintBox() {
  const rm = room();
  const rid = rm.id;
  const sec = el('div', 'house-sec');
  sec.appendChild(el('h3', 'house-h', houseShapeNow().rooms.length > 1 ? `🎨 ${FLOOR_KO[rid] || rid} 벽지 · 바닥` : '🎨 벽지 · 바닥'));
  for (const part of ['wall', 'floor']) {
    const row = el('div', 'house-paints');
    const opts = [{ id: '', ko: PAINT_BASE[part].ko, color: PAINT_BASE[part].color }, ...PAINT.filter((p) => p.part === part && itemCount(p.id) > 0)];
    for (const o of opts) {
      const b = el('button', `house-paint${rm[part] === o.id ? ' is-on' : ''}`);
      b.type = 'button';
      b.dataset.paint = `${part}:${o.id}`;
      b.setAttribute('aria-pressed', rm[part] === o.id ? 'true' : 'false');
      const sw = el('span', 'house-swatch');
      sw.style.background = o.color;
      b.appendChild(sw);
      b.appendChild(el('span', '', o.ko));
      b.addEventListener('click', () => { if (stale()) return; if (rm[part] !== o.id) run((p) => paintRule(p, rid, part, o.id), `${o.ko}${euro(o.ko)} 바꿨어요`); });
      row.appendChild(b);
    }
    sec.appendChild(row);
  }
  if (!PAINT.some((p) => itemCount(p.id) > 0)) sec.appendChild(el('p', 'house-note', '다른 벽지·바닥은 아직 없어요.'));
  return sec;
}

// ───────────────────── 저장 ─────────────────────

const WHY = {
  spot: '거기는 놓을 수 없어요 — 다른 가구가 있거나 방 밖이에요',
  none: '서랍에 없어요 — 다른 화면에서 먼저 놓았나 봐요',
  gone: '그 가구가 이미 없어요 — 다른 화면에서 옮겼나 봐요',
  save: '저장이 안 됐어요 — 다시 해 볼까요?',
  short: '코인이나 스톤이 모자라요 — 배우고 다시 와요!',
  owned: '이미 있어요 — 🏠 꾸미기에서 칠할 수 있어요',
  grown: '벌써 했어요 — 🏠 꾸미기에서 봐요',
  get max() { // 한도는 집 모양에서 (🏗️ 2층이면 6) — 아직 2층 전이면 늘리는 길도 알려 준다
    const m = houseShapeNow().max;
    return m < FURN_MAX_2F ? `한 가지 가구는 ${m}개까지 가질 수 있어요 — 🏗️ 2층을 올리면 ${FURN_MAX_2F}개까지` : `한 가지 가구는 ${m}개까지 가질 수 있어요`;
  },
  order: '먼저 📐 방을 넓혀야 2층을 올릴 수 있어요',
  changed: '다른 화면에서 집이 바뀌었어요 — 바뀐 집으로 다시 그렸으니 다시 해 봐요',
  room: '그 방이 없어요 — 다른 화면에서 집이 바뀌었나 봐요',
  already: '이사 선물은 벌써 받았어요',
  resting: '쉬는 중이라 서랍에 못 넣어요 — 먼저 ⏏️ 꺼내요',
  turnSpot: '여기서는 못 돌려요 — 둘레를 비우거나 빈 곳으로 옮긴 뒤 돌려요', // 🔄 (v334)
  turn: '이 가구는 돌릴 수 없어요',
  gift: '먼저 🎁 이사 선물을 받아요 — 🏠 꾸미기의 서랍에 와 있어요',
  // 🧑 진우 캐릭터 (avatarview가 alias로 고른다 — 가구 말과 겹치는 why)
  wearNone: '그 옷이 없어요 — 👕 옷 가게에서 먼저 사요',
  wearOwned: '이미 있는 옷이에요 — 옷장에서 골라 입어요',
  meAlready: '벌써 만들었어요 — 👕 옷장에서 옷을 갈아입어요',
  meMade: '먼저 👕 옷장에서 내 캐릭터를 만들어요',
  meUnknown: '고를 수 없는 모습이에요 — 다시 골라 봐요',
  meSpot: '거기는 설 수 없어요 — 가구가 있거나 방 밖이에요',
  play: '그 가구로는 놀 수 없어요', // 🎮 일상 행동
  // 📸 액자 사진 (v384)
  full: '📷 앨범이 가득 찼어요 — 새 사진을 넣으려면 뺄 사진을 하나 골라요',
  nophoto: '그 사진이 앨범에 없어요 — 다시 골라 봐요',
  photoGone: '고른 사진이 벌써 빠졌어요 — 다시 골라 봐요',
  bad: '사진을 못 넣었어요 — 다시 해 볼까요?',
  noPhotos: '📷 앨범에 사진이 아직 없어요 — 가구로 놀고 끝에 📸 사진 찍기를 눌러요',
  nobody: '🐾 손님이 집에 돌아갔어요 — 다음에 또 놀러 올 거예요', // 🐾 손님 포켓몬 (v385)
  // 🪜 계단 (v435)
  stairSpot: '거기는 계단을 놓을 수 없어요 — 1층 맨 뒤 줄 두 칸과 그 위 벽, 2층 같은 자리가 모두 비어야 해요',
  floorHere: '벌써 그 층에 있어요',
  floorFull: '그 층에 설 자리가 없어요 — 가구를 조금 서랍에 넣고 다시 해 봐요',
};
/** 규칙 하나를 저장소에서 — 끝나면 저장된 집으로 다시 그린다(다른 창이 바꾼 것도 보인다) · 결과를 돌려준다
 *  alias = 이 물건에서 다르게 말할 why ({ owned: 'grown' } — 늦은 창의 넓히기가 "칠할 수 있어요"로 나왔다, Codex 46차 #3) */
async function run(rule, okText, alias) {
  if (ui.busy) return null;
  ui.busy = true;
  let r;
  try { r = await houseDo(rule); } finally { ui.busy = false; }
  const why = r && r.why;
  ui.msg = r && r.ok ? (typeof okText === 'function' ? okText(r) : okText) : (WHY[(alias && alias[why]) || why] || '다시 해 볼까요?');
  render();
  return r;
}

/** 놓았을 때의 말 — 💊 맡겨 둔 휴식이 다시 놓은 캡슐에서 이어지면 그것도 (Codex 47차 #1) */
export function placedText(d) {
  return (r) => {
    const base = `${d.emoji} ${d.ko}${eul(d.ko)} 놓았어요`;
    if (!r.rest) return base;
    const ko = monKo(r.rest.mon);
    return `${base} — 💤 ${ko}${iga(ko)} 이어서 쉬어요`;
  };
}

// ───────────────────── 🛒 가구 상점 ─────────────────────

const STONE_KO = { stone_math: '🔷 수학스톤', stone_english: '🔶 영어스톤' };
const STONE_EMOJI = { stone_math: '🔷', stone_english: '🔶' };
const SHOP_GROUPS = [
  { key: 'grow', title: '🏗️ 집 넓히기', note: '💰 코인과 🔷 수학스톤 · 🔶 영어스톤이 모두 있어야 해요 — 수학도 영어도 골고루!' },
  { key: 'small', title: '🧸 소품' },
  { key: 'furn', title: '🛋️ 가구' },
  { key: 'device', title: '📺 기기', note: `코인과 함께 스톤도 들어요 — 🔷 수학스톤은 수학 개념을 통과하면, 🔶 영어스톤은 ${ENGLISH_STONE_HOW} 생겨요` },
  { key: 'paint', title: '🎨 벽지 · 바닥', note: '한 번 사면 계속 칠할 수 있어요' },
];
/** 값 말 — "💰 2,500 · 🔷 1 · 🔶 1" */
function priceText(id) {
  const c = houseCost(id);
  return [`💰 ${c.coins.toLocaleString('ko-KR')}`, ...Object.keys(c.items).map((s) => `${STONE_EMOJI[s]} ${c.items[s]}`)].join(' · ');
}
/** 모자란 것 말 — "코인 300개, 🔷 수학스톤 1개" */
function shortText(c) {
  const parts = [];
  if (c.shortCoins > 0) parts.push(`코인 ${c.shortCoins.toLocaleString('ko-KR')}개`);
  for (const s of Object.keys(c.shortStones || {})) parts.push(`${STONE_KO[s]} ${c.shortStones[s]}개`);
  return parts.join(', ');
}

function shopBox() {
  const wrap = el('div', 'house-shop');
  const pf = getProfileSnapshot();
  // 🎁 이사 선물을 받기 전에는 못 산다(house.houseBuyCheck 'gift') — 무엇을 먼저 할지 알려 주고 꾸미기로 보낸다 (Codex 45차 #5)
  if (!houseNow().started) {
    const card = el('div', 'house-gift');
    card.appendChild(el('p', 'house-gift-text', '먼저 🎁 이사 선물을 받아요 — 받으면 가구를 살 수 있어요'));
    const go = el('button', 'btn btn-primary house-gift-btn', '🏠 꾸미기로 가기');
    go.type = 'button';
    go.addEventListener('click', () => goTab('room'));
    card.appendChild(go);
    wrap.appendChild(card);
  }
  // 🥕 상점 안 두 칸 — 🪑 가구 · 🥕 마트 (v436 — 아버님 「마트는 집 가게 탭 안」)
  const subs = el('div', 'house-subtabs');
  subs.setAttribute('role', 'tablist');
  for (const [key, label] of [['furn', '🪑 가구'], ['mart', '🥕 마트']]) {
    const on = ui.shopSub === key;
    const b = el('button', `btn house-subtab${on ? ' is-on' : ''}`, label);
    b.type = 'button';
    b.dataset.sub = key;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.addEventListener('click', () => {
      if (ui.shopSub === key || ui.busy) return;
      ui.shopSub = key; ui.buyArm = '';
      ui.msg = key === 'mart' ? MART_HINT : '';
      render();
      const again = document.querySelector(`#house-body .house-subtab[data-sub="${key}"]`); // ⌨️ 다시 그린 뒤에도 초점
      if (again) { try { again.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
      if (key === 'mart') martRamenSync();
    });
    subs.appendChild(b);
  }
  wrap.appendChild(subs);
  if (ui.shopSub === 'mart') { wrap.appendChild(martBox(pf)); return wrap; }
  for (const g of SHOP_GROUPS) {
    const sec = el('div', 'house-sec');
    sec.appendChild(el('h3', 'house-h', g.title));
    if (g.note) sec.appendChild(el('p', 'house-note', g.note));
    const grid = el('div', 'house-shop-grid');
    const list = g.key === 'paint' ? PAINT : g.key === 'grow' ? GROW : FURN.filter((f) => f.group === g.key && !f.gift);
    for (const it of list) grid.appendChild(shopCard(it, houseBuyCheck(pf, it.id), pf));
    sec.appendChild(grid);
    wrap.appendChild(sec);
  }
  return wrap;
}

function shopCard(it, c, pf) {
  const paint = !!it.part;
  const grow = !!growById(it.id);
  const done = c.why === 'owned' || c.why === 'max';
  const armed = ui.buyArm === it.id;
  const b = el('button', `house-shop-item${grow ? ' is-grow' : ''}${c.why === 'short' || c.why === 'gift' || c.why === 'order' || c.why === 'need' ? ' is-short' : ''}${done ? ' is-done' : ''}${armed ? ' is-arm' : ''}`);
  b.type = 'button';
  b.dataset.buy = it.id;
  if (paint) { const sw = el('span', 'house-shop-swatch'); sw.style.background = it.color; b.appendChild(sw); } else b.appendChild(artEl(it, 'span', 'house-shop-emoji'));
  b.appendChild(el('span', 'house-shop-name', it.ko));
  if (grow) b.appendChild(el('span', 'house-shop-what', it.what));
  if (PLAYS[it.id]) b.appendChild(el('span', 'house-shop-what', `놓으면 ${PLAYS[it.id].btn}`)); // 🛏️ 사기 전에 쓸 곳이 보이게 (v365)
  if (it.id === LENS_ID) b.appendChild(el('span', 'house-shop-what', LENS_HINT.shop)); // 👀 (v447)
  if (it.id === KITCHEN_ID) b.appendChild(el('span', 'house-shop-what', KITCHEN_HINT)); // 🍳 (v452)
  b.appendChild(el('span', 'house-shop-price', priceText(it.id)));
  const have = c.have || 0;
  // 🏗️ 아직 안 산 넓히기는 💰·🔷·🔶를 각각 얼마나 모았는지 — 모자란 과목이 눈에 띄게 (차례가 안 됐으면 먼저 살 것)
  if (grow && !have && !armed && c.why !== 'order') {
    const prog = el('span', 'house-shop-prog');
    prog.appendChild(el('span', 'house-shop-prog-key', '모은 것 / 필요한 것'));
    for (const x of growProgress(pf, it.id)) prog.appendChild(el('span', x.ok ? 'is-ok' : 'is-lack', `${x.emoji} ${x.have.toLocaleString('ko-KR')}/${x.need.toLocaleString('ko-KR')}${x.ok ? ' ✔' : ''}`));
    b.appendChild(prog);
  } else {
    const need = c.why === 'order' ? growById(c.need) : c.why === 'need' ? furnById(c.need) : null; // 🍳 조리대는 🧊 냉장고 먼저 (v452)
    b.appendChild(el('span', 'house-shop-have', armed ? '한 번 더 누르면 사요' : paint || grow ? (have ? '✔ 있어요' : need ? `${need.emoji} ${need.ko} 먼저` : '') : need ? `${need.emoji} ${need.ko} 먼저` : `가진 것 ${have}/${houseFurnMax(it.id)}`));
  }
  b.addEventListener('click', () => shopTap(it.id));
  return b;
}

// ───────────────────── 🥕 집 안 마트 (v436) ─────────────────────

/** 마트에 들어오면 한 줄 */
export const MART_HINT = '🥕 두 번 누르면 사요 — 산 음식은 🧊 냉장고를 열면 🧺 내 음식에 · 🧂 양념은 🍳 주방에 있어요';
/** 마트 — 🥛 냉장실 음식 · ❄️ 냉동실 음식 (💰만 · 두 번 눌러 산다) · 냉장고가 없으면 먼저 사라고 */
function martBox(pf) {
  const box = el('div', 'house-sec house-mart');
  if (!(itemCount(FRIDGE_ID) > 0)) box.appendChild(el('p', 'house-note house-mart-need', '🧊 냉장고가 있어야 음식을 살 수 있어요 — 🪑 가구의 📺 기기에서 냉장고를 먼저 사요.'));
  for (const zone of ['cold', 'frozen']) {
    const g = el('div', 'house-mart-group');
    g.appendChild(el('h3', 'house-h', zone === 'cold' ? `🥛 ${ZONE_KO.cold}에 넣는 음식` : `❄️ ${ZONE_KO.frozen}에 넣는 음식`));
    const grid = el('div', 'house-mart-grid');
    for (const f of FOODS.filter((x) => x.zone === zone)) {
      const c = foodBuyCheck(pf, f.id);
      const armed = ui.buyArm === f.id;
      const b = el('button', `house-mart-item${armed ? ' is-arm' : ''}${c.ok ? '' : ' is-short'}`);
      b.type = 'button';
      b.dataset.buy = f.id;
      b.setAttribute('aria-label', `${f.ko} 💰${f.price}${armed ? ' — 한 번 더 누르면 사요' : ''}`);
      b.appendChild(el('span', 'house-mart-e', f.emoji));
      b.appendChild(el('span', 'house-mart-n', f.ko));
      b.appendChild(el('span', 'house-mart-p', armed ? '한 번 더!' : `💰${f.price}`));
      b.addEventListener('click', () => martTap(f.id));
      grid.appendChild(b);
    }
    g.appendChild(grid);
    box.appendChild(g);
  }
  // 🧂 양념 (v465) — 한 번 사면 계속 · 🍳 조리대 양념 선반(냉장고 칸을 안 쓴다) · 조리대가 있어야
  const g = el('div', 'house-mart-group is-spice');
  g.appendChild(el('h3', 'house-h', '🧂 양념 — 한 번 사면 계속 써요'));
  if (!(itemCount(KITCHEN_ID) > 0)) g.appendChild(el('p', 'house-note house-mart-need', '🍳 조리대가 있어야 양념을 살 수 있어요 — 🪑 가구의 📺 기기에서 조리대를 먼저 사요.'));
  const grid = el('div', 'house-mart-grid');
  for (const sp of SPICES) {
    const c = spiceBuyCheck(pf, sp.id);
    const have = c.why === 'have';
    const armed = ui.buyArm === sp.id;
    const b = el('button', `house-mart-item${armed ? ' is-arm' : ''}${have ? ' is-have' : c.ok ? '' : ' is-short'}`);
    b.type = 'button';
    b.dataset.buy = sp.id;
    b.setAttribute('aria-label', `${sp.ko} ${have ? '있어요' : `💰${sp.price}`}${armed ? ' — 한 번 더 누르면 사요' : ''}`);
    const im = el('img', 'house-mart-img');
    im.src = sp.img;
    im.alt = '';
    im.draggable = false;
    b.appendChild(im);
    b.appendChild(el('span', 'house-mart-n', sp.ko));
    b.appendChild(el('span', 'house-mart-p', have ? '✓ 있어요' : armed ? '한 번 더!' : `💰${sp.price}`));
    b.addEventListener('click', () => martTap(sp.id));
    grid.appendChild(b);
  }
  g.appendChild(grid);
  box.appendChild(g);
  // 🧅 라면·떡볶이 재료 (v471) — 한 번 사면 계속 · 냉장고 칸을 안 쓴다 · 조리대가 있어야
  const tg = el('div', 'house-mart-group is-top');
  tg.appendChild(el('h3', 'house-h', '🧅 라면·떡볶이 재료 — 한 번 사면 계속 써요'));
  if (!(itemCount(KITCHEN_ID) > 0)) tg.appendChild(el('p', 'house-note house-mart-need', '🍳 조리대가 있어야 재료를 살 수 있어요 — 🪑 가구의 📺 기기에서 조리대를 먼저 사요.'));
  const tgrid = el('div', 'house-mart-grid');
  for (const t of TOPS) {
    const c = topBuyCheck(pf, t.id);
    const have = c.why === 'have';
    const armed = ui.buyArm === t.id;
    const b = el('button', `house-mart-item${armed ? ' is-arm' : ''}${have ? ' is-have' : c.ok ? '' : ' is-short'}`);
    b.type = 'button';
    b.dataset.buy = t.id;
    b.setAttribute('aria-label', `${t.ko} ${have ? '있어요' : `💰${t.price}`}${armed ? ' — 한 번 더 누르면 사요' : ''}`);
    const im = el('img', 'house-mart-img');
    im.src = t.img;
    im.alt = '';
    im.draggable = false;
    b.appendChild(im);
    b.appendChild(el('span', 'house-mart-n', t.ko));
    b.appendChild(el('span', 'house-mart-p', have ? '✓ 있어요' : armed ? '한 번 더!' : `💰${t.price}`));
    b.addEventListener('click', () => martTap(t.id));
    tgrid.appendChild(b);
  }
  tg.appendChild(tgrid);
  box.appendChild(tg);
  // 🍜 라면 (v467) — 받아 둔 목록이 있을 때만 · 진짜 봉지 그림(받아 둔 것 — 없으면 🍜) · 한 번 사면 계속 · 🍳 조리대 찬장
  const rl = ramenList();
  if (rl.length) {
    const rg = el('div', 'house-mart-group is-ramen');
    rg.appendChild(el('h3', 'house-h', '🍜 라면 — 한 번 사면 계속 끓여요'));
    if (!(itemCount(KITCHEN_ID) > 0)) rg.appendChild(el('p', 'house-note house-mart-need', '🍳 조리대가 있어야 라면을 살 수 있어요 — 🪑 가구의 📺 기기에서 조리대를 먼저 사요.'));
    for (const g of ramenGroups(rl)) { // 묶음마다 (v491 — 라면이 많아져서)
      rg.appendChild(el('h4', 'house-mart-h4', g.ko));
      const rgrid = el('div', 'house-mart-grid');
      for (const r of g.list) rgrid.appendChild(ramenItem(pf, r));
      rg.appendChild(rgrid);
    }
    box.appendChild(rg);
  }
  return box;
}
/** 🥕 마트의 라면 한 칸 (v467 · v491에 묶음으로 나누며 따로) */
function ramenItem(pf, r) {
  const id = ramenId(r.key);
  const c = ramenBuyCheck(pf, id);
  const have = c.why === 'have';
  const armed = ui.buyArm === id;
  const b = el('button', `house-mart-item is-ramen${armed ? ' is-arm' : ''}${have ? ' is-have' : c.ok ? '' : ' is-short'}`);
  b.type = 'button';
  b.dataset.buy = id;
  b.setAttribute('aria-label', `${r.ko} ${have ? '있어요' : `💰${RAMEN_PRICE}`}${armed ? ' — 한 번 더 누르면 사요' : ''}`);
  const url = bagUrl(r.key);
  if (url) {
    const im = el('img', 'house-mart-bag');
    im.src = url;
    im.alt = '';
    im.draggable = false;
    b.appendChild(im);
  } else b.appendChild(el('span', 'house-mart-e', '🍜'));
  b.appendChild(el('span', 'house-mart-n', r.ko));
  b.appendChild(el('span', 'house-mart-p', have ? '✓ 있어요' : armed ? '한 번 더!' : `💰${RAMEN_PRICE}`));
  b.addEventListener('click', () => martTap(id));
  return b;
}
/**
 * 🍜 마트를 열 때 라면 목록·봉지 받기 (v467 — 10분에 한 번까지) · 새로 받았으면(목록 지문이 바뀌었거나 봉지가 왔으면) 마트가 그대로 열려 있을 때만 다시 그린다
 * (사려고 한 번 누른 칸 ui.buyArm은 그대로 — 초점은 누른 칸이 있으면 그 칸으로)
 */
function martRamenSync() {
  const before = ramenSig(); // 이름·그림 파일·짝만 바뀌어도 다시 (Codex 314차)
  syncRamen().then((n) => {
    if ((n > 0 || ramenSig() !== before) && ui.shopSub === 'mart' && !ui.busy && document.querySelector('#house-body .house-mart')) {
      const arm = ui.buyArm;
      render();
      const back = arm && document.querySelector(`#house-body .house-mart-item[data-buy="${arm}"]`);
      if (back) { try { back.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } }
    }
  }).catch(() => {});
}
/** 마트 이름표 — 그림 글자가 없는 양념(소스)은 이름만 */
const martName = (f) => (f.emoji ? `${f.emoji} ${f.ko}` : f.ko);
/** 마트에서 안 될 때의 말 (순수) — 꽉 찬 실은 이름으로(칸을 다 채웠으면 「꽉 찼어요」 + 바꾸는 길(꺼내서 🗑️ 버리기 — v443), 바구니에 남았으면 「넣거나 🗑️ 버려요」 — 꺼내기만 하고 돌아온 아이가 다시 넣으라는 말만 듣지 않게) · 모자란 코인은 몇 개 */
export function martWhy(c, f) {
  if (c.why === 'nofridge') return '🧊 냉장고가 있어야 음식을 살 수 있어요 — 🪑 가구의 📺 기기에서 냉장고를 먼저 사요';
  if (c.why === 'full') {
    const zone = ZONE_KO[c.zone] || '냉장고';
    return ZONE_KO[c.zone] && (Number(c.placed) || 0) >= FOOD_CAP[c.zone] ? `${zone}이 꽉 찼어요 — 🧊 냉장고에서 음식을 꺼내 🧺 내 음식에서 🗑️ 버리면 다른 음식을 살 수 있어요` : `${zone}에 넣을 음식을 칸만큼 가졌어요 — 🧊 냉장고를 열어 🧺 내 음식을 넣거나 🗑️ 버려요`;
  }
  if (c.why === 'nokitchen') { const w = f && f.ramen ? '라면' : f && f.top ? '재료' : '양념'; return `🍳 조리대가 있어야 ${w}${eul(w)} 살 수 있어요 — 🪑 가구의 📺 기기에서 조리대를 먼저 사요`; }
  if (c.why === 'have') return `${martName(f)}${eun(f.ko)} 벌써 있어요 — 🍳 주방의 ${f && f.ramen ? '🍜 라면' : f && f.top ? '🧅 라면·떡볶이 재료' : '🧂 양념'}에서 써요`;
  if (c.why === 'short') return `${martName(f)} — 코인 ${(Number(c.shortCoins) || 0).toLocaleString('ko-KR')}개가 모자라요. 배우고 다시 와요!`;
  return WHY[c.why] || '다시 해 볼까요?';
}
/** 🥕 음식 누르기 — 처음엔 값 · 한 번 더 누르면 산다(저장된 가방으로 판정 · 한 트랜잭션) */
async function martTap(id) {
  if (ui.busy) return;
  const isSpice = !!spiceById(id);
  const tp = topById(id); // 🧅 라면·떡볶이 재료 (v471)
  const rk = ramenKey(id); // 🍜 라면 (v467)
  const ri = rk ? ramenInfo(rk) : null;
  const f = rk ? { emoji: '🍜', ko: ri ? ri.ko : '라면', price: RAMEN_PRICE, ramen: true } : tp ? { emoji: '', ko: tp.ko, price: tp.price, top: true } : isSpice ? spiceById(id) : foodById(id);
  const c = (rk ? ramenBuyCheck : tp ? topBuyCheck : isSpice ? spiceBuyCheck : foodBuyCheck)(getProfileSnapshot(), id);
  const focusBack = () => { const n = document.querySelector(`#house-body .house-mart-item[data-buy="${id}"]`); if (n) { try { n.focus({ preventScroll: true }); } catch { /* 옛 브라우저 */ } } };
  if (!c.ok) { ui.buyArm = ''; ui.msg = martWhy(c, f); render(); focusBack(); return; }
  if (ui.buyArm !== id) { ui.buyArm = id; ui.msg = `${martName(f)} — 💰${f.price}. 한 번 더 누르면 사요`; render(); focusBack(); return; }
  ui.buyArm = '';
  sfxUnlock();
  ui.busy = true;
  let r = null;
  try { r = await houseDo((p) => (rk ? ramenBuyRule : tp ? topBuyRule : isSpice ? spiceBuyRule : foodBuyRule)(p, id)); } catch { r = null; } finally { ui.busy = false; }
  // 안 됐으면 저장된 판정 그대로(zone·placed·shortCoins — 규칙이 돌려준다) · 냉장고가 서랍에만 있으면 「방에 놓으면 열 수 있어요」
  if (r && r.ok && rk) { ui.msg = `${martName(f)}${eul(f.ko)} 샀어요 → 🍳 주방의 🍜 라면에 있어요 · 🍲 냄비에 넣어 끓여요`; sfx.ding(); } else if (r && r.ok && tp) { ui.msg = `${f.ko}${eul(f.ko)} 샀어요 → 🍳 주방의 🧅 라면·떡볶이 재료에 있어요 · 라면에 넣거나 떡볶이를 만들어요`; sfx.ding(); } else if (r && r.ok && isSpice) { ui.msg = `${martName(f)}${eul(f.ko)} 샀어요 → 🍳 주방의 🧂 양념에 있어요 · 요리가 다 익으면 마지막에 넣어요`; sfx.ding(); } else if (r && r.ok) { ui.msg = `${f.emoji} ${f.ko}${eul(f.ko)} 샀어요 → 🧺 내 음식 · ${fridgePlaced(houseNow()) ? '🧊 냉장고를 열어 넣어 봐요' : '🗄️ 서랍의 🧊 냉장고를 방에 놓으면 열 수 있어요'}`; sfx.ding(); } else ui.msg = r ? martWhy(r, f) : WHY.save;
  render();
  focusBack();
}

/** 🏗️ 넓히기를 산 뒤의 말 */
const GROW_DONE = {
  x_wide: '📐 방을 넓혔어요! 바닥이 커졌어요 — 🏠 꾸미기에서 봐요',
  x_floor2: '🏗️ 2층을 올렸어요! 1층에 계단도 생겼어요 — 계단을 누르면 2층으로 올라가요',
};
/** 넓히기는 "이미 있어요 — 칠할 수 있어요"(벽지 말)가 아니라 "벌써 했어요" — 누르기 전 판정과 저장소 판정 모두 */
const GROW_WHY = { owned: 'grown' };

/** 상점 물건 누르기 — 처음 누르면 값을 보여 주고, 한 번 더 누르면 산다 (되팔 수 없으니 두 번) */
async function shopTap(id) {
  if (ui.busy) return;
  const it = furnById(id) || paintById(id) || growById(id);
  const name = it.emoji ? `${it.emoji} ${it.ko}` : `🎨 ${it.ko}`;
  const c = houseBuyCheck(getProfileSnapshot(), id);
  if (!c.ok) {
    ui.buyArm = '';
    const why = (growById(id) && GROW_WHY[c.why]) || c.why;
    const own = why === 'max' && furnById(id) && furnById(id).max; // 💊 캡슐처럼 가구가 따로 정한 한도
    const needD = why === 'need' ? furnById(c.need) : null; // 🍳 조리대는 🧊 냉장고를 먼저 (v452)
    ui.msg = why === 'short' ? `${name} — ${shortText(c)}가 모자라요. 배우고 다시 와요!` // shortText는 늘 "…개"로 끝난다
      : own ? `${name}${eun(it.ko)} ${own}대까지 가질 수 있어요`
        : needD ? needLine(it, needD) : (WHY[why] || '다시 해 볼까요?');
    render();
    return;
  }
  if (ui.buyArm !== id) {
    ui.buyArm = id;
    ui.msg = `${name} — ${priceText(id)}. 한 번 더 누르면 사요`;
    render();
    return;
  }
  ui.buyArm = '';
  sfxUnlock();
  const ok = GROW_DONE[id] || (paintById(id) ? `${name}${eul(it.ko)} 샀어요! 🏠 꾸미기에서 칠할 수 있어요` : `${name}${eul(it.ko)} 샀어요! 🏠 꾸미기의 🗄️ 서랍에 들어갔어요`);
  const r = await run((p) => houseBuyRule(p, id), ok, growById(id) ? GROW_WHY : null);
  if (r && r.ok) sfx.ding();
}

function placeAt(id, rect, px, py) {
  if (stale()) return;
  const d = furnById(id);
  const rid = roomId();
  const spot = dropSpot(sz(), rect, id, px, py);
  if (!spot || !canPlace(houseShapeNow().size, room(), id, spot.x, spot.y)) { say(WHY.spot); return; }
  ui.arm = '';
  run((p) => placeRule(p, rid, id, spot.x, spot.y), placedText(d));
}

// ───────────────────── 💊 회복 캡슐 ─────────────────────

/** 남은 시간 "분:초" (순수) — 60:00 · 0:05 */
export function restClock(ms) {
  const s = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const REST_WHY = {
  busy: '이미 다른 포켓몬이 쉬고 있어요',
  twice: '그 포켓몬은 다른 캡슐에서 쉬고 있어요',
  none: '그 포켓몬이 이제 없어요 — 다른 포켓몬을 골라요',
  gone: '캡슐이 비어 있어요 — 다른 화면에서 꺼냈나 봐요',
  ready: '다 쉬었어요! 캡슐을 눌러 받아요',
  to: '그 모습으로는 진화할 수 없어요',
  changed: '캡슐 속 포켓몬이 바뀌었어요 — 다른 화면에서 바꿨나 봐요. 지금 캡슐을 다시 보여 줄게요',
  decide: '',
};
/** "N분 남았어요" (순수) — 1분 아래도 1분 */
export function minsLeft(ms) {
  return `${Math.max(1, Math.ceil((Number(ms) || 0) / 60000))}분 남았어요`;
}
/** 캡슐 일이 안 됐을 때의 말 (순수) — 아직이면 몇 분 남았는지 */
export function restWhy(r) {
  const why = r && r.why;
  if (why === 'early') return `아직 쉬는 중이에요 — ${minsLeft(r.left)}`;
  const own = (o) => typeof why === 'string' && Object.prototype.hasOwnProperty.call(o, why); // 물려받은 이름(toString…)은 말이 아니다
  if (own(REST_WHY)) return REST_WHY[why];
  return (own(WHY) && WHY[why]) || '다시 해 볼까요?';
}

/**
 * 다 쉰 포켓몬을 받았을 때의 말 (순수) — ko = id → 이름
 * @returns {string[]}
 */
export function claimLines(r, ko) {
  const name = ko(r.mon);
  if (r.gone) return [`${name}${iga(name)} 이제 없어서 캡슐이 비었어요`];
  const out = [`❤️ ${name} HP 가득!`, `💤 +${REST_EXP}`];
  const lvUp = (r.exp && r.exp.lvUp) || 0;
  const lucky = r.lv ? r.lv.to - r.lv.from - lvUp : 0;
  if (lvUp) out.push(`💤 경험치가 가득 차서 레벨 +${lvUp}`);
  if (lucky > 0) out.push('🍀 행운의 레벨 +1');
  if (r.coins) out.push(`🍀 ${CAP_KO[r.cap] || CAP_KO.max} 대신 💰${r.coins}`); // 진화 레벨에서 멈췄으면 "진화할 때가 되어서" (Codex 47차 D)
  if (r.lv && r.lv.to > r.lv.from) out.push(`Lv ${r.lv.from} → ${r.lv.to}`);
  const medal = r.lv ? lvMarkCrossed(r.lv.from, r.lv.to) : null; // 🎖️ Lv25·50·75·100 (v332)
  if (medal) out.push(`🎖️ Lv${medal} 축하해요!`);
  if (r.evo && r.evo.ok) {
    const t = ko(r.evo.to);
    out.push(`✨ ${t}${euro(t)} 진화!`);
  }
  if (r.kept) out.push('진화하지 않고 그대로 두었어요');
  return out;
}

/** 포켓몬 이름 */
function monKo(id) {
  const r = ROSTER.find((x) => x.id === Number(id));
  return r ? r.ko : `포켓몬 ${id}`;
}
/** 포켓몬 그림 — 받아 둔 캐릭터·포스터 그림, 없으면 🐾를 두고 받아 오면 바꾼다 */
function monFace(id, cls) {
  const img = (url) => {
    const i = el('img', cls);
    i.src = url;
    i.alt = monKo(id);
    i.draggable = false;
    return i;
  };
  const url = characterUrl(id) || artUrl(id);
  if (url) return img(url);
  const s = el('span', `${cls} is-emoji`, '🐾');
  queueArt(id, s).then((u) => { if (u && s.isConnected) s.replaceWith(img(u)); });
  return s;
}

/**
 * 그림 받기 줄 (Codex 47차 #6) — 고르기 창에 그림 없는 포켓몬이 많아도 한꺼번에 받지 않는다(옛 태블릿):
 * 한 번에 max장 · 같은 포켓몬은 한 번(기다리는 자리마다 같은 약속) · 차례가 왔을 때 기다리는 자리가 화면에서 다 사라졌으면(창을 닫음) 안 받는다.
 * 다 받거나 못 받으면 줄에서 뺀다 — 받았으면 다음엔 characterUrl·artUrl로 바로, 못 받았으면 다음에 다시(메모 art-fetch-needs-retry)
 * ensure = pokemon.ensureArt (테스트는 가짜) → queue(id, node) = Promise<url|''>
 */
export function artQueue(ensure, max = 3) {
  const wait = [];
  const jobs = new Map();
  let busy = 0;
  const pump = () => {
    while (busy < max && wait.length) {
      const job = wait.shift();
      if (!job.nodes.some((n) => n && n.isConnected)) { jobs.delete(job.id); job.done(''); continue; }
      busy++;
      Promise.resolve().then(() => ensure(job.id)).catch(() => '').then((u) => {
        busy--;
        jobs.delete(job.id);
        job.done(u || '');
        pump();
      });
    }
  };
  return (id, node) => {
    const k = Number(id);
    let job = jobs.get(k);
    if (!job) {
      job = { id: k, nodes: [], done: null, p: null };
      job.p = new Promise((res) => { job.done = res; });
      jobs.set(k, job);
      wait.push(job);
      Promise.resolve().then(pump); // 그리기(render)가 자리를 화면에 붙인 뒤에 센다
    }
    job.nodes.push(node);
    return job.p;
  };
}
const queueArt = artQueue((id) => ensureArt(id));

/** 쉰 만큼 (0~1) — 남은 시간 링 */
function restDone(left) {
  return Math.max(0, Math.min(1, 1 - left / REST_MS)).toFixed(3);
}

/** ✨ 다 쉰 캡슐 수 → 🏠 버튼(앱 홈의 [data-open="house"])에 has-ready */
function markReady() {
  const now = Date.now();
  let n = 0;
  for (const r of houseNow().rooms) for (const i of r.items) if (i.rest && restLeft(i.rest, now) === 0) n++;
  // 🔔 손님이 문 앞에서 기다린다 (v385 — 그날 공부 15분 · 오늘 아직 안 들어옴) · 숫자 없음 · 다시 읽는 중엔 끔
  let guest = false;
  try { guest = !profileLoading() && guestWaiting(getProfileSnapshot(), now, studySec(dailyNow())); } catch { guest = false; }
  for (const b of document.querySelectorAll('[data-open="house"]')) {
    b.classList.toggle('has-ready', n > 0);
    b.classList.toggle('has-guest', guest);
    b.setAttribute('aria-label', ['진우네 집', n > 0 ? '다 쉰 포켓몬이 있어요' : '', guest ? '손님이 놀러 왔어요' : ''].filter(Boolean).join(' — '));
  }
}

/** 💊 캡슐 꾸밈 — 쉬는 포켓몬 · 💤 · 남은 시간(다 쉬면 ✨). 시계(tickRests)가 1초마다 글자만 바꾼다(다시 그리면 끌기가 끊긴다) */
function restDecor(e, it) {
  e.classList.add('is-heal');
  if (!it.rest) return;
  const left = restLeft(it.rest, Date.now());
  e.classList.add('is-resting');
  if (!left) e.classList.add('is-ready');
  e.dataset.at = String(it.rest.at);
  e.dataset.mon = String(it.rest.mon);
  e.setAttribute('aria-label', `${itemName(furnById(it.id), it.r)} — ${monKo(it.rest.mon)} ${left ? '쉬는 중' : '다 쉼'}`);
  e.style.setProperty('--rest-p', String(restDone(left)));
  const box = el('span', 'house-rest');
  box.appendChild(el('span', 'house-rest-ring')); // 남은 시간 링 — 찬 만큼(--rest-p) 파랗게
  box.appendChild(monFace(it.rest.mon, 'house-rest-mon'));
  box.appendChild(el('span', 'house-rest-zz', '💤'));
  box.appendChild(el('span', 'house-rest-time', left ? restClock(left) : '✨'));
  e.appendChild(box);
}

/** 1초마다 — 쉬는 캡슐의 남은 시간 · 다 쉬는 순간 ✨와 말(고른 캡슐이면 도구도 ✨ 받기로) */
function tickRests() {
  if (!ui.open || ui.tab !== 'room') return;
  const now = Date.now();
  // 🐾 집을 켜 둔 채 날이 바뀌면 다시 그린다 — 어제 손님은 조용히 간다 · 놀거나(ui.busy) 끄는 중이면 그 뒤 초에 (v385 · Codex 188차 #1)
  if (ui.drawnDay && dayNum(now) !== ui.drawnDay && !ui.busy && !ui.drag && !profileLoading()) { ui.guestSel = false; render(); return; }
  for (const e of document.querySelectorAll('#house-body .house-item.is-resting')) {
    const left = restLeft({ at: Number(e.dataset.at) }, now);
    const t = e.querySelector('.house-rest-time');
    if (t) t.textContent = left ? restClock(left) : '✨';
    e.style.setProperty('--rest-p', String(restDone(left)));
    if (!left && !e.classList.contains('is-ready')) {
      e.classList.add('is-ready');
      const ko = monKo(Number(e.dataset.mon));
      say(`✨ ${ko}${iga(ko)} 다 쉬었어요! 캡슐을 눌러 꺼내 봐요`);
      if (ui.sel === Number(e.dataset.u) && !ui.drag) render();
    } else if (left && e.classList.contains('is-ready')) {
      // 태블릿 시계가 뒤로 갔다 — ✨를 끄고 남은 시간으로 (Codex 47차 C)
      e.classList.remove('is-ready');
      if (ui.sel === Number(e.dataset.u) && !ui.drag) render();
    }
  }
}

/** 고른 캡슐의 도구 — 비었으면 🐾 쉬게 하기 · 쉬는 중이면 ⏏️ 꺼내기(두 번) · 다 쉬었으면 ✨ 받기 */
function restTool(it) {
  const b = el('button', 'btn house-tool house-tool-rest');
  b.type = 'button';
  if (!it.rest) {
    b.textContent = '🐾 쉬게 하기';
    b.addEventListener('click', () => { if (stale()) return; ui.pick = it.u; ui.sel = 0; ui.msg = ''; render(); });
  } else if (restLeft(it.rest, Date.now()) > 0) {
    const armed = ui.outArm === it.rest.id; // 꺼내기 두 번은 같은 휴식에서만 — 그 사이 바뀌면 처음부터 (Codex 47차 #2)
    b.textContent = armed ? '⏏️ 정말 꺼내요' : '⏏️ 꺼내기';
    if (armed) b.classList.add('is-arm');
    b.addEventListener('click', () => {
      if (stale()) return;
      if (ui.outArm !== it.rest.id) { ui.outArm = it.rest.id; ui.msg = '한 번 더 누르면 꺼내요 — 1시간을 다 못 쉬면 아무것도 없어요'; render(); return; }
      cancelAt(it.u, it.rest.mon, it.rest.id);
    });
  } else {
    b.textContent = '✨ 받기';
    b.addEventListener('click', () => claimAt(it.u, undefined, it.rest.id));
  }
  return b;
}

/** 🐾 고르기 창 — 데리고 있는 포켓몬(🤝 파트너 먼저, ❤️ 낮은 순) · 다른 캡슐에서 쉬는 포켓몬은 못 고름 */
function pickBox() {
  const sec = el('div', 'house-sec house-pick');
  const head = el('div', 'house-pick-head');
  head.appendChild(el('h3', 'house-h', '🐾 누구를 쉬게 할까요?'));
  const back = el('button', 'btn house-pick-back', '← 방으로');
  back.type = 'button';
  back.addEventListener('click', () => { ui.pick = 0; ui.msg = ''; render(); });
  head.appendChild(back);
  sec.appendChild(head);
  sec.appendChild(el('p', 'house-note', `💊 1시간 쉬면 ❤️ HP가 가득 차고 💤 경험치가 ${REST_EXP} 올라요 — 아주 가끔은 행운도!`));
  const busy = new Set(restsOf(houseNow()).map((r) => r.mon)); // 맡겨 둔 휴식도 쉬는 중
  const partner = Number(getPartner()) || 0;
  const ids = ownedMonIds().sort((a, b) => (b === partner) - (a === partner) || hpOf(a) - hpOf(b) || monLv(b) - monLv(a) || a - b);
  if (!ids.length) {
    sec.appendChild(el('p', 'house-note', '아직 데리고 있는 포켓몬이 없어요 — 공부하고 잡아 와요!'));
    return sec;
  }
  const grid = el('div', 'house-pick-grid');
  for (const id of ids) {
    const b = el('button', `house-pick-mon${busy.has(id) ? ' is-busy' : ''}`);
    b.type = 'button';
    b.dataset.mon = String(id);
    b.appendChild(monFace(id, 'house-pick-pic'));
    b.appendChild(el('span', 'house-pick-name', `${id === partner ? '🤝 ' : ''}${monKo(id)}`));
    b.appendChild(el('span', 'house-pick-stat', `Lv ${monLv(id)} · ❤️ ${hpOf(id)}`));
    const x = monExp(id);
    const bar = el('span', 'house-pick-exp');
    bar.title = `💤 ${x.have}/${x.need}`;
    const fill = el('span', 'house-pick-exp-fill');
    fill.style.width = `${(x.have / x.need) * 100}%`;
    bar.appendChild(fill);
    b.appendChild(bar);
    if (busy.has(id)) {
      b.disabled = true;
      b.appendChild(el('span', 'house-pick-busy', '💤 쉬는 중'));
    } else b.addEventListener('click', () => pickMon(ui.pick, id));
    grid.appendChild(b);
  }
  sec.appendChild(grid);
  return sec;
}

/** ✨ 깜짝 진화 물음 — 갈래마다 단추 · 그대로 두기 (원작의 B 버튼) */
function evoAskBox() {
  const q = ui.evoAsk;
  const ko = monKo(q.mon);
  const sec = el('div', 'house-sec house-evo-ask');
  sec.appendChild(el('h3', 'house-h', '✨ 깜짝 진화!'));
  sec.appendChild(monFace(q.mon, 'house-evo-from'));
  sec.appendChild(el('p', 'house-evo-text', `캡슐에서 푹 쉰 ${ko}${iga(ko)} 진화하려고 해요! 어떻게 할까요?`));
  const row = el('div', 'house-evo-choices');
  for (const to of q.choices) {
    const tk = monKo(to);
    const b = el('button', 'btn btn-primary house-evo-go');
    b.type = 'button';
    b.dataset.to = String(to);
    b.appendChild(monFace(to, 'house-evo-pic'));
    b.appendChild(el('span', '', `${tk}${euro(tk)} 진화`));
    b.addEventListener('click', () => claimAt(q.u, to, q.id));
    row.appendChild(b);
  }
  sec.appendChild(row);
  const keep = el('button', 'btn house-evo-keep', `그대로 두기 — ${ko} 그대로`);
  keep.type = 'button';
  keep.addEventListener('click', () => claimAt(q.u, 0, q.id)); // 물은 그 휴식만 — 옛 창의 "그대로 두기"가 새 휴식을 받지 않게 (Codex 47차 #2)
  sec.appendChild(keep);
  return sec;
}

/** 캡슐 일 하나(넣기·꺼내기·받기) — xp가 저장된 프로필로 한 트랜잭션에서 · run과 같은 바쁨·다시 그리기 · ok는 말(또는 결과 → 말) */
async function runRest(call, ok) {
  if (ui.busy) return null;
  ui.busy = true;
  let r;
  try { r = await call(); } finally { ui.busy = false; }
  ui.msg = r && r.ok ? (typeof ok === 'function' ? ok(r) : ok) : restWhy(r);
  render();
  return r;
}

async function pickMon(u, id) {
  if (stale()) return;
  ui.pick = 0;
  sfxUnlock();
  const ko = monKo(id);
  const r = await runRest(() => restStart(u, id), `🐾 ${ko}${iga(ko)} 캡슐에 들어갔어요 — 1시간 뒤에 와서 꺼내 봐요`);
  if (r && r.ok) {
    sfx.ding();
    const e = document.querySelector(`#house-body .house-item[data-u="${u}"]`); // 쏙 들어가는 모습 (한 번)
    if (e) { e.classList.add('is-enter'); setTimeout(() => e.classList.remove('is-enter'), 900); }
  }
}

async function cancelAt(u, mon, want) {
  ui.outArm = 0;
  ui.sel = 0;
  const ko = monKo(mon);
  const r = await runRest(() => restCancel(u, want), `⏏️ ${ko}${eul(ko)} 꺼냈어요 — 다음엔 1시간을 다 쉬어 봐요`);
  if (r && r.why === 'ready') claimAt(u, undefined, want); // 누르는 사이 다 쉬었다 — 보상 없이 꺼내지 않고 받는다
}

/** ✨ 받기 — 깜짝 진화면 먼저 묻는다(decide) · want = 진우가 본 휴식 id(다르면 'changed' — 받지 않고 지금 캡슐을 다시 그린다) */
async function claimAt(u, decide, want) {
  if (stale()) return;
  sfxUnlock();
  const r = await runRest(() => restClaim(u, decide, want), (x) => claimLines(x, monKo).join(' · '));
  if (!r) return;
  if (r.why === 'decide') {
    ui.evoAsk = { u, id: r.id, mon: r.mon, choices: r.choices };
    ui.sel = 0;
    ui.msg = '';
    render();
    try { sfx.whoosh(); } catch { /* 소리는 없어도 */ }
    return;
  }
  if (ui.evoAsk) { ui.evoAsk = null; render(); }
  markReady();
  if (r.ok && !r.gone) {
    ui.sel = 0;
    await showRestDone({ r, ko: monKo, pic: (id) => characterUrl(id) || artUrl(id) || '', lines: claimLines(r, monKo) });
    render(); // 진화했으면 서랍·고르기 창의 이름이 바뀐다
  }
}

// ───────────────────── 끌기 ─────────────────────

function startDrag(ev, what) {
  if (ui.busy || profileLoading()) return;
  if (ui.drag) cancelDrag(); // 손을 뗀 이벤트를 못 받고 남은 끌기 — 이번 터치는 정상으로
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  ui.drag = { ...what, room: roomId(), pid: ev.pointerId, sx: ev.clientX, sy: ev.clientY, x: ev.clientX, y: ev.clientY, moved: false, ghost: null, spot: null, ok: false };
  document.addEventListener('pointermove', onMove);
  document.addEventListener('pointerup', onUp);
  document.addEventListener('pointercancel', onCancel);
  ev.preventDefault();
}

function unbind() {
  document.removeEventListener('pointermove', onMove);
  document.removeEventListener('pointerup', onUp);
  document.removeEventListener('pointercancel', onCancel);
}

function beginDrag(d) {
  d.moved = true;
  const f = furnById(d.id);
  const cell = (document.querySelector('#house-body .house-room') || { clientWidth: 320 }).clientWidth / sz().W;
  let g;
  if (d.kind === 'me') {
    // 🧑 캐릭터 — 끄는 동안 손가락 아래에 캐릭터 그림
    g = el('div', 'house-ghost is-me');
    g.insertAdjacentHTML('beforeend', avatarSvg(avatarOf(getProfileSnapshot()).look, { uid: 'ghost', shadow: false }));
    g.style.width = `${cell * 1.15}px`;
  } else if (d.kind === 'stair') {
    // 🪜 계단 — 끄는 동안 손가락 아래에 계단(2층이면 구멍) 그림 (v435)
    const up = d.room === FIRST_ROOM;
    g = el('div', 'house-ghost is-stair');
    g.innerHTML = up ? stairBackSvg('ghost') + stairFrontSvg() : holeBackSvg('ghost') + holeFrontSvg();
    g.style.width = `${cell * STAIR_W}px`;
    g.style.height = `${cell * (up ? WALL_RATIO + 1 : 1)}px`;
  } else {
    // 뒤집어 놓은 가구는 끄는 그림도 뒤집어서 — 바깥 transform은 onMove가 손가락 자리로 쓰니 안쪽 그림에 (Codex 64차)
    const it = d.kind === 'move' ? ((room() || {}).items || []).find((x) => x.u === d.u) : null;
    d.r = it ? turnOf(f, it.r) : 0; // 🔄 세로 가구는 세로 그대로 옮긴다 (v334) — 서랍에서 꺼내 놓는 것은 가로
    g = el('div', `house-ghost${d.r ? ' is-turn' : f.w > 1 ? ' is-wide' : ''}`);
    g.appendChild(artEl(f, 'span', `house-ghost-art${it && it.f ? ' is-flip' : ''}`, d.r));
    g.style.fontSize = `${cell * (f.w > 1 ? 1.5 : 0.95)}px`;
  }
  document.body.appendChild(g);
  d.ghost = g;
  if (d.src) d.src.classList.add('is-lifted');
  ui.sel = 0; ui.meSel = false; ui.stairSel = false;
  const tools = document.querySelector('#house-body .house-tools');
  if (tools) tools.remove();
}

function showHint(d) {
  const box = document.querySelector('#house-body .house-room');
  const hint = box && box.querySelector('.house-hint');
  if (!hint) return;
  if (d.kind === 'stair') { // 🪜 계단 — 맨 뒤 줄의 가로 자리만 · 두 층 모두 비어야 (v435)
    d.spot = stairDrop(sz(), box.getBoundingClientRect(), d.x, d.y);
    d.ok = !!(d.spot && canStair(sz(), houseNow(), d.spot.x));
    if (!d.spot) { hint.hidden = true; return; }
    const sb = d.room === FIRST_ROOM ? stairBox(geo(), d.spot.x) : holeBox(geo(), d.spot.x);
    Object.assign(hint.style, { left: `${sb.left}%`, top: `${sb.top}%`, width: `${sb.width}%`, height: `${sb.height}%` });
    hint.classList.toggle('is-bad', !d.ok);
    hint.hidden = false;
    return;
  }
  d.spot = dropSpot(sz(), box.getBoundingClientRect(), d.id, d.x, d.y, d.r);
  d.ok = !!(d.spot && canPlace(houseShapeNow().size, room(), d.id, d.spot.x, d.spot.y, d.kind === 'move' ? d.u : undefined, d.r));
  if (!d.spot) { hint.hidden = true; return; }
  const b = boxOf(sz(), d.id, d.spot.x, d.spot.y, d.r);
  Object.assign(hint.style, { left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` });
  hint.classList.toggle('is-bad', !d.ok);
  hint.hidden = false;
}

function onMove(e) {
  const d = ui.drag;
  if (!d || e.pointerId !== d.pid) return;
  if (!d.moved) {
    if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) < DRAG_MIN) return;
    beginDrag(d);
  }
  d.x = e.clientX;
  d.y = e.clientY;
  d.ghost.style.transform = `translate(${d.x}px, ${d.y}px) translate(-50%, -60%)`;
  showHint(d);
}

function endDrag(d) {
  if (d.ghost) d.ghost.remove();
  if (d.src) d.src.classList.remove('is-lifted');
  const hint = document.querySelector('#house-body .house-hint');
  if (hint) hint.hidden = true;
}

function onUp(e) {
  const d = ui.drag;
  if (!d || e.pointerId !== d.pid) return;
  ui.drag = null;
  unbind();
  if (!d.moved) { endDrag(d); tap(d); return; }
  if (stale()) { endDrag(d); return; } // 끄는 동안 다른 창 것으로 다시 읽었으면 옛 화면의 자리로 놓지 않는다 (Codex 46차 #1)
  // 손을 뗀 자리로 다시 셈한다 — 마지막으로 움직인 자리를 쓰면 방 밖에서 떼어도 방 안에 놓였다 (Codex 45차 #1)
  d.x = e.clientX;
  d.y = e.clientY;
  showHint(d);
  endDrag(d);
  const f = furnById(d.id);
  if (!d.spot) { ui.msg = ''; render(); return; } // 방 밖에서 손을 떼면 없던 일 (서랍 물건은 서랍에, 놓인 가구는 제자리에)
  if (!d.ok) { say(d.kind === 'me' ? WHY.meSpot : d.kind === 'stair' ? WHY.stairSpot : WHY.spot); render(); return; }
  if (d.kind === 'stair') { run((p) => stairMoveRule(p, d.spot.x), '↔️ 계단을 옮겼어요 — 1층 계단과 2층 구멍이 함께 옮겨졌어요', { spot: 'stairSpot' }); return; } // 🪜 (v435)
  if (d.kind === 'me') { run((p) => avatarMoveRule(p, d.room, d.spot.x, d.spot.y, Date.now()), '🚶 옮겼어요', { spot: 'meSpot', made: 'meMade' }); return; } // 🧑 캐릭터
  if (d.kind === 'new') { ui.arm = ''; run((p) => placeRule(p, d.room, d.id, d.spot.x, d.spot.y), placedText(f)); }
  else run((p) => moveRule(p, d.room, d.u, d.spot.x, d.spot.y), `${f.emoji} ${f.ko}${eul(f.ko)} 옮겼어요`);
}

function onCancel(e) {
  const d = ui.drag;
  if (!d || e.pointerId !== d.pid) return;
  cancelDrag();
}

/** 진행 중인 끌기를 없던 일로 — 복제본·칸 표시·흐림·리스너를 모두 정리 */
function cancelDrag() {
  const d = ui.drag;
  if (!d) return;
  ui.drag = null;
  unbind();
  endDrag(d);
}

/** 끌지 않고 눌렀을 때 — 놓인 가구는 고르기(도구가 뜬다), 서랍 물건은 "방을 눌러 놓기" */
function tap(d) {
  ui.tapAt = performance.now();
  if (d.kind === 'stair') { stairTap(); return; } // 🪜 계단 — [⬆️ 2층으로]·[⬇️ 1층으로] (v435)
  ui.stairSel = false;
  if (d.kind === 'me') { ui.meSel = !ui.meSel; ui.sel = 0; ui.arm = ''; ui.msg = ''; ui.guestSel = false; render(); return; } // 🧑 캐릭터 — 👕 옷 갈아입기 도구
  if (d.kind === 'move') {
    const it = d.id === HEAL && room() ? room().items.find((i) => i.u === d.u) : null;
    if (it && it.rest && restLeft(it.rest, Date.now()) === 0) { claimAt(it.u, undefined, it.rest.id); return; } // 💊 다 쉰 캡슐 — 누르면 바로 ✨ 받기
    ui.sel = ui.sel === d.u ? 0 : d.u; ui.arm = ''; ui.outArm = 0; ui.meSel = false; ui.guestSel = false;
    if (it && it.rest && ui.sel) { const ko = monKo(it.rest.mon); ui.msg = `💤 ${ko}${iga(ko)} 쉬는 중이에요 — ${minsLeft(restLeft(it.rest, Date.now()))}`; }
    else if (d.id === LENS_ID && ui.sel) ui.msg = lensRoom(getProfileSnapshot(), roomId()).bed ? LENS_HINT.bed : LENS_HINT.none; // 👀 쓰는 곳을 이름으로 (v447)
    else ui.msg = '';
    render(); return;
  }
  ui.arm = ui.arm === d.id ? '' : d.id;
  ui.sel = 0;
  say('');
  render();
}
