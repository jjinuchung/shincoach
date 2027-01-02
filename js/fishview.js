// 🎣 학습 낚시터 화면 (v366) — 규칙은 fishing.js(순수) · 그림은 fishart.js · 여기는 캔버스 고리·단추·문제 카드
// 한 마리: ready →(🎯 던지기 문제) cast → wait(🍚 밑밥 — v477부터 문제 없이) → nibble → bite(톡 — v477부터 빠르면 깊이) → fight(💪 표시점 문제) → net(🥅 문제) → result
//   v477 (품질 점검 ④ 「추천대로」): 한 마리 문제 3~5개 — ② 밑밥은 ① 던지기를 맞히면 저절로(fishing.chumOf) · ③ 바늘 걸기 문제 대신 챔질 손맛(fishing.hookDeep —
//   찌가 쏙 들어간 뒤 게임 시계로 잼 · host.onHook(deep)) · 🥅 써서 두 번 틀리면 풀이를 보고 다가감(fishing.netFree · host.onNetFree) ·
//   🎯 오늘의 대물 칩(.lk-big — host.big · bigDone · 낚으면 결과 카드 칩 · 같은 별 안 ×2 tilt)
// 문제 카드가 떠 있는 동안은 게임 시계(gclock)가 멈춘다 — 물고기도 숨을 고른다(시간 제한 없음 · 아버님 기본안 「이대로」)
// 하루 시간은 진짜 시계로 센다(화면이 보이고 2분 안에 손을 댄 때만) — 다 쓰면 걸린 물고기까지 낚고 「오늘 낚시 끝」
// host(부르는 쪽)가 주는 것: look·partnerUrl·shares·ask(subj, seed)·usedSec·dayMin·bonusMin·okToday·dex · 알림 onAnswer·onTime·onCatch·onClose
//   v367: weather(fishing.WEATHER 한 줄 — 하늘·물결·빗줄기 · 같은 별 안에서 기우는 종) · dexRows()(📖 도감 칸 — 던지기 전에만 열림 · 보는 동안 시간 멈춤)
//   문제 꼴에 tip(물음 밑 💡)·보기마다 hint(틀리면 그 실수에 맞춘 한 줄 + 「알겠어요」) — 🐟 물고기 수학이 쓴다
//   v368: place·riverOpen(🗺️ 물가 — 던지기 전에만 · 강은 열린 뒤에만) · pick({ bait, rod, glow } — 미끼 칩·낚싯대 색·✨ 야광 찌) ·
//   gear()(🎒 채비 가게 상태 { coins, owned, pick, made, river }) · buyGear(id) · onPick(want) · lookNow()(옷을 산 뒤 새 차림) · 📸 사진만 찍고 놓아주는 물고기 카드
//   gear()는 🗺️ 물가를 열 때·던지기 직전·다시 ready가 될 때 다시 읽는다(다른 창에서 사거나 강이 열려도 · Codex 172차)
//   v369: seaOpen(🌊 바다 — 강이 열린 뒤에야 🗺️·📖에 줄이 보임 · 열리면 결과 카드에 한 번 + 안전 한 줄) · 🦐 크릴은 바다가 열린 뒤 가게에 · gear().sea
//   v371: 🟢 지가르데 셀 — 입질마다 2%(fishing.cellRoll · cellOdds는 시험용)로 물고기 대신 셀 · cellOk()(오늘 낚시 셀을 찾을 수 있나) ·
//   onCell() → { ok, found:'core'|'cell', cells, note?:{ title, text, art() } } · 셀 10·50·100 글·그림은 결과 카드에(🐣 창은 낚시터 아래에 깔린다)
//   v378: ask(subj, seed, lv) — 물고기가 문 뒤(③④⑤) 문제는 물고기 별로 단계(fishing.stageLevel) · 카드 머리에 「🐠·🐋 큰 물고기 문제」(lvBadge — 숫자 없음) ·
//   문제 꼴에 listen(🔊 소리만 — 글자는 답한 뒤 reveal)·sayAfter(답한 뒤 🔊)·sentence(빈칸 문장 칸)·em(밑줄 낱말 「아닌」) · forceStar(시험용 별)
//   v386: boatOpen(🚤 배 낚시 — 바다가 열린 뒤에야 🗺️·📖에 줄 · 열리면 결과 카드에 한 번) · 🌬️ 바람 부는 날은 배가 쉼(배로 들어오면 바다에서 시작) ·
//   배로 갈 때마다 ⚓ 출항 2초(누르면 넘김 · 움직임 줄이기면 그림 없이 한 줄) · 🐙 문어 무리: 결과 카드 무게 먼저 · 문어 셋은 사투 첫 표시점 카드 머리 「바위에 딱 붙었어요」 ·
//   사투 오답이면 💨 먹물 · 📖 칸에 「물고기가 아니에요」 · 🦑 에기는 배가 열린 뒤 가게에
//   v387: ask(subj, seed, lv, { fish, stage }) — fish = 던질 때마다 늘어나는 물고기 번호(🔁 다시 풀기가 「다음 물고기」를 셈) · steps(🎚️ 과목 단계 — lv = stepLevel(물고기 단계, 과목 단계)) ·
//   stepUp(오늘 오른 과목 — 열 때 한 줄 뒤에 들어서기 안내) · 문제에 redo가 있으면 카드 머리 「🔁 아까 그 문제, 다시 한 번!」(다음 날 몫은 「지난번」)·맞히면 「🔁 이번엔 맞혔어요!」
//   v418: 문제에 pad(lakepad 꼴)가 있으면 보기 대신 숫자판(padview — 수학 과목과 같은 판) · 확인 → lakeTyped로 채점 · 🤷 모르겠어요 = 틀림 ·
//   틀리면 「정답: …」과 풀이 한 줄을 「알겠어요」까지 · 숫자판이 떠 있는 동안은 하루 낚시 시간이 안 감(ui.padOpen) · onAnswer에 how('typed'|'idk')
//   v419: 🥅 뜰채에서 숫자판 수학을 못 풀면 다음 문제도 수학(ui.owe = fishing.netOwe — 수학을 맞히거나 새 물고기면 풀림) · 배운 칸이면
//   ask ctx.again(같은 칸·다른 수 · 카드 머리 「🔁 숫자만 바꿔 한 번 더」) · 🤷 모르겠어요 뒤 「알겠어요」까지는 시간이 간다
// 성능: 안 움직이는 층은 따로 한 장(하늘이 조금 바뀔 때만 다시) · 화면 배율 2배까지 · 느리면 저절로 가벼운 그림 · 화면이 숨으면 멈춤
import {
  STARS, FIGHT, speciesOf, castSpot, openSpots, rollFish, fightStart, fightStep, fightAnswer, netAnswer, cellRoll, cellFish, cellFate, friendFish,
  pickSubject, askOrder, activeStep, dayLeftSec, BADGE_KO, weatherTilt, nibbleExtra,
  spotsOf, PLACES, PLACE_KO, PLACE_EMOJI, RIVER_NEED, SEA_NEED, SEA_SAFE, GEAR, gearOf, baitTilt, mixTilt, weatherLine, PHOTO_SAY, syncPick, josaOf,
  stageLevel, lvBadge, stepLevel, lvTop, stepUpLine, redoBadge, REDO_OK, netOwe, netGain, NET_MATH_FIRST, AGAIN_BADGE,
  chumOf, hookDeep, HOOK_FAST, HOOK_SLOW, netFree, NET_FREE, bigTilt, bigChip, BIG_GOT,
  mythFish, mythById, MYTH_SAY, MYTH_KIND,
  BOAT_NEED, BOAT_OPENED, BOAT_SAFE, BOAT_REST, SHIP_GO, SHIP_LOCK, isShipPlace, boatRest, softOf, sizeText, kindEmoji, lenLabel, SOFT_NOTE, STICK_HEAD, STICK_OFF, inkLine,
} from './fishing.js';
import { SCENE_W, SCENE_H, WATER_Y, DOCK_Y, DOCK_X, spotX, bottomY, drawFish, drawCell, paintStatic, drawWaterFx, drawRain, drawFloat, drawRings, drawDrops, drawRod, drawLine, drawNet, drawInk, drawBoat } from './fishart.js';
import { drawAfloat } from './shipart.js'; // 🛳️🚢 큰 배 (v498)
import { loadMyth, mythUrl, drawMyth, drawMythShadow, drawMythFoam, drawOmen, drawMythPhoto, mythDeepY, mythFromMouth, mythMouth, mythTopY } from './mythart.js'; // 🔮 (v484)
import { avatarSrc } from './avatarart.js';
import { sfx, unlock, vibrate } from './sfx.js';
import { padBox, padAnswered } from './padview.js'; // ✍️ 수학 직접 쓰기 숫자판 — 수학 과목과 같은 판 (v418)
import { lakeTyped, shownTyped } from './lakepad.js';
import { BLANK, HELP_BADGE, HELP_OK, MID_SPEC, midOk, firstTip } from './lakehelp.js'; // 🤝 같이 풀기 (v486)

const STAGE = {
  cast: '🎯 힘껏 던지기',
  chum: '🍚 밑밥 던지기',
  hook: '🎣 바늘 걸기',
  fight: '💪 힘껏 당기기',
  net: '🥅 뜰채로 뜨기',
};
export const SPOT_EMOJI = { shore: '🏞️', weed: '🌿', deep: '🌊', riffle: '💦', rock: '⛰️', pool: '🌊', harbor: '⚓', tetra: '🧱', offshore: '🌊', sandbed: '🐚', reef: '⛰️', abyss: '🌊', cliff: '⛰️', kelp: '🌿', lee: '🌊', wake: '⚓', log: '🌳', blue: '🌊' }; // 🪨는 옛 기기 글꼴에 없어 네모로 보인다 (바위 밑·물속 바위도 ⛰️ · 🧱 Emoji 11은 있음)
/** 둘째·셋째 자리가 열릴 때 한 줄 (낚시터마다) */
export const SPOT_OPEN = {
  lake: { 2: '🌿 수초 밭이 열렸어요! 맞히고 던지면 더 멀리 가요', 3: '🌊 깊은 곳이 열렸어요! 큰 물고기가 살아요' },
  river: { 2: '⛰️ 바위 밑이 열렸어요! 맞히고 던지면 더 멀리 가요', 3: '🌊 깊은 소가 열렸어요! 큰 물고기가 살아요' },
  sea: { 2: '🧱 테트라포드가 열렸어요! 맞히고 던지면 더 멀리 가요', 3: '🌊 먼 바다가 열렸어요! 큰 물고기가 살아요' },
  boat: { 2: '⛰️ 물속 바위가 열렸어요! 맞히고 던지면 더 멀리 가요', 3: '🌊 깊은 바다가 열렸어요! 큰 녀석들이 살아요' },
  islet: { 2: '🌿 바닷말 숲이 열렸어요! 맞히고 던지면 더 멀리 가요', 3: '🌊 섬 뒤 깊은 곳이 열렸어요! 큰 물고기가 살아요' }, // 🛳️🚢 (v498)
  ocean: { 2: '🌳 떠다니는 통나무까지 닿아요! 맞히고 던지면 더 멀리 가요', 3: '🌊 깊고 푸른 바다가 열렸어요! 아주 큰 물고기가 살아요' },
};
/** ⚓ 출항 장면 길이(ms) — 누르면 바로 넘어간다 (v386) */
const SAIL_MS = 2000;
/** 🔮 다가오는 차례 — 물빛이 바뀌는 동안 · 큰 그림자가 지나가는 동안 (게임 시계 ms · v484) */
const OMEN_MS = 2800;
const PASS_MS = 4600;
const HAND = { x: 132, y: 146 }; // 낚싯대 손잡이 (캐릭터 손)
const ME = { x: 62, y: 86, w: 82, h: 100 }; // 캐릭터 자리(가상 좌표)
const PAL = { x: 158, y: 128, s: 62 }; // 파트너 자리

let root = null;
let ui = null;

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

function build() {
  root = el('div', 'lk');
  root.id = 'lk-lake';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', '학습 낚시터');
  root.innerHTML = `
    <canvas class="lk-cv" aria-hidden="true"></canvas>
    <div class="lk-top">
      <span class="lk-wx" hidden></span>
      <span class="lk-big" hidden></span>
      <button type="button" class="lk-dexbtn" hidden>📖 도감</button>
      <button type="button" class="lk-topbtn lk-mapbtn" aria-expanded="false" hidden>🗺️ 물가</button>
      <button type="button" class="lk-topbtn lk-gearbtn" hidden>🎒 채비</button>
      <button type="button" class="lk-topbtn lk-aqbtn" aria-label="아쿠아리움" hidden>🐠</button>
      <span class="lk-spot" hidden></span>
      <span class="lk-dist" hidden></span>
      <button type="button" class="lk-x" aria-label="집으로 — 오늘 낚시 그만">✕</button>
    </div>
    <div class="lk-toast" role="status" hidden></div>
    <div class="lk-act">
      <svg class="lk-gauge" viewBox="-112 -112 224 124" aria-hidden="true" hidden>
        <path class="lk-g-bg" d="M -96 0 A 96 96 0 0 1 96 0"/>
        <path class="lk-g-fill" d="M -96 0 A 96 96 0 0 1 96 0"/>
        <text class="lk-g-label" x="0" y="-104" text-anchor="middle">장력</text>
      </svg>
      <button type="button" class="lk-btn">🎣 던지기</button>
      <button type="button" class="lk-bait" hidden></button>
    </div>
    <div class="lk-places" role="group" aria-label="물가 고르기" hidden></div>
    <div class="lk-card" hidden>
      <div class="lk-card-head"><span class="lk-stage"></span><span class="lk-lvb" hidden></span><span class="lk-subj"></span></div>
      <div class="lk-q"></div>
      <p class="lk-tip" hidden></p>
      <div class="lk-choices"></div>
      <p class="lk-hint" hidden></p>
      <button type="button" class="lk-go" hidden>알겠어요</button>
    </div>
    <div class="lk-res" hidden></div>`;
  document.body.appendChild(root);
  root.querySelector('.lk-x').addEventListener('click', () => closeLake());
  root.querySelector('.lk-dexbtn').addEventListener('click', () => lakeDex());
  root.querySelector('.lk-mapbtn').addEventListener('click', () => togglePlaces());
  root.querySelector('.lk-gearbtn').addEventListener('click', () => lakeShop());
  root.querySelector('.lk-aqbtn').addEventListener('click', () => lakeAqua());
  root.querySelector('.lk-bait').addEventListener('click', () => cycleBait());
  const btn = root.querySelector('.lk-btn');
  const down = (e) => { e.preventDefault(); touch(); try { unlock(); } catch { /* 소리 없이 */ } if (ui) { ui.hold = true; act(); } };
  const up = () => { if (ui) ui.hold = false; };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointercancel', up);
  btn.addEventListener('pointerleave', up);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  root.addEventListener('pointerdown', touch, { passive: true });
  root.addEventListener('pointerdown', () => { if (ui && ui.sail) endSail(); }, { passive: true }); // ⚓ 출항 장면은 누르면 넘김 (v386 — 단추를 눌러도 멈춘 동안이라 던지지 않는다)
  window.addEventListener('pointerup', up);
  window.addEventListener('keydown', (e) => {
    if (!ui || root.hidden || ui.dexOpen || ui.shopOpen) return;
    if (ui.sail) { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); endSail(); } return; }
    const go = root.querySelector('.lk-go');
    if (go && !go.hidden && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) { touch(); go.click(); } return; } // 💡 힌트의 「알겠어요」 (Codex 171차 — 게임용 Space가 막았다)
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { touch(); ui.hold = true; act(); } }
    const n = Number(e.key);
    if (n >= 1 && n <= 4) { const b = root.querySelectorAll('.lk-choice')[n - 1]; if (b && !b.disabled) b.click(); }
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space' && ui) ui.hold = false; });
  window.addEventListener('resize', () => { if (ui) ui.sized = false; });
  document.addEventListener('visibilitychange', () => { if (ui) ui.last = 0; });
}
const q$ = (s) => root.querySelector(s);
function touch() { if (ui) ui.touchAt = performance.now(); }

/** 🎣 낚시터 열기 — host는 위 머리말 */
export function openLake(host) {
  if (!root) build();
  closeDexView(); // 홈에서 연 📖 도감이 덮은 채로 낚시 시간이 흐르지 않게 (Codex 171차)
  closeShop();
  if (ui) closeLake(true);
  const h = host || {};
  const pk = h.pick || {};
  const riverOk = !!h.riverOpen;
  const seaOk = !!h.seaOpen;
  const boatOk = !!h.boatOpen;
  const shipOk = { islet: !!h.isletOpen, ocean: !!h.oceanOpen }; // 🛳️ 섬 둘레 바다 · 🚢 먼 큰 바다 (v498 — 큰 배는 바람 부는 날에도 나간다)
  const wx0 = (h.weather && h.weather.key) || 'sun';
  // 🚤 마지막 물가가 배여도 🌬️ 바람 부는 날은 배가 쉬니 바다에서 (v386)
  const rested = h.place === 'boat' && boatOk && boatRest(wx0);
  const place = rested ? (seaOk ? 'sea' : 'lake') : (h.place === 'river' && riverOk) || (h.place === 'sea' && seaOk) || (h.place === 'boat' && boatOk) || shipOk[h.place] === true ? h.place : 'lake';
  ui = {
    host: h,
    st: 'ready',
    gclock: 0, // 게임 시계(ms) — 문제 카드가 떠 있으면 멈춤
    paused: false,
    hold: false,
    last: 0,
    touchAt: performance.now(),
    day: typeof h.dayNow === 'function' ? h.dayNow() : '', // 시간을 세는 날 (v394)
    used: Math.max(0, Number(h.usedSec) || 0) * 1000, // 오늘 쓴 낚시 ms
    savedUsed: Math.max(0, Number(h.usedSec) || 0),
    okToday: Math.max(0, Number(h.okToday) || 0),
    streak: 0,
    recent: [],
    castN: 0, // 던진 수 = 물고기 번호 (v387 — 🔁 다시 풀기는 다음 물고기부터)
    soloNext: false, // 💪 같이 푼 바로 다음 문제는 혼자 풀기 (v486)
    owe: null, // 🥅 뜰채에서 못 푼 숫자판 수학 — 다음 문제도 수학 (v419 · fishing.netOwe)
    steps: h.steps && typeof h.steps === 'object' ? h.steps : {}, // 🎚️ 과목 단계 (v387)
    seed: (Date.now() >>> 0) ^ 0x5eed,
    place, // 🏞️ 저수지 · 강 (v368) · 🌊 바다 (v369) · 🚤 배 낚시 (v386)
    riverOpen: riverOk,
    seaOpen: seaOk,
    boatOpen: boatOk,
    isletOpen: shipOk.islet, // 🛳️🚢 (v498)
    oceanOpen: shipOk.ocean,
    sail: null, // ⚓ 출항 장면 { at } (v386)
    ink: null, // 💨 먹물 { at, x, y } (v386)
    marks: 0, // 이 한 마리의 사투 표시점 수 (v386 — 🐙 첫 표시점)
    pick: { bait: gearOf(pk.bait) ? pk.bait : 'worm', rod: gearOf(pk.rod) ? pk.rod : 'rod', glow: !!pk.glow },
    pendPick: {}, // 가게에서 늦게 온 미끼·낚싯대 바꿈 — 던지는 중이면 다음 ready에 (syncGear · Codex 172차)
    owned: ownedOf(h),
    spot: spotsOf(place)[0],
    float: null, // { x, sink, from, to, at, dur } 던지는 중이면 날아감
    rings: [],
    drops: [],
    shadows: [],
    chum: 0, // 이 한 마리 밑밥 (v477 — fishing.chumOf)
    timers: [],
    big: h.big && h.big.key ? h.big : null, // 🎯 오늘의 대물 { key, ko, star, place } (v477)
    bigDone: !!h.bigDone,
    fish: null,
    myth: null, // 🔮 { m, art, at, x, y } (v484)
    mythOk: h.okToday || 0, // 🔮 그날 맞힌 수 — 자정에 0부터(okToday는 연 자리 때문에 그대로 두므로 따로 · Codex 356 P2)
    fs: null,
    netLeft: 0,
    netTotal: 1,
    netPos: 3,
    caught: [],
    dragTold: false,
    frameEma: 16,
    lite: false,
    slowFor: 0,
    reduce: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
    sized: false,
    skyStep: -1,
    me: null,
    pal: null,
    palJump: 0,
    raf: 0,
    done: false,
    wx: wx0, // 🌦️ 오늘 날씨 (v367)
    dexOpen: false,
    dexShown: null,
    shopOpen: false, // 🎒 채비 가게 — 보는 동안 시간 멈춤 (v368)
    menuShown: '',
  };
  root.hidden = false;
  loadPeople(h);
  setBtn('🎣 던지기');
  q$('.lk-card').hidden = true;
  q$('.lk-res').hidden = true;
  q$('.lk-places').hidden = true;
  q$('.lk-spot').hidden = true;
  q$('.lk-dist').hidden = true;
  q$('.lk-gauge').hidden = true;
  const wxc = q$('.lk-wx');
  wxc.textContent = h.weather ? `${h.weather.emoji} ${h.weather.ko}` : '';
  wxc.hidden = !h.weather;
  bigShow();
  q$('.lk-dexbtn').hidden = true;
  const enter = () => {
    if (isShipPlace(place)) startSail(); // ⚓ 배로 들어오면 출항부터 (v386 · 큰 배도 v498)
    else if (rested) toast(BOAT_REST, 3600); // 🌬️ 오늘은 배가 쉬어 바다에서 (v386)
    else {
      // 들어설 때 날씨 한 줄 → 던지기 안내
      const me = ui;
      const hi = h.firstToday ? `🌅 ${PLACE_KO[place]}에 왔어요! ` : '';
      const wl = weatherLine(h.weather, place);
      if (wl) {
        toast(`${hi}${wl}`, 3000);
        setTimeout(() => { if (ui === me && ui.st === 'ready' && !ui.dexOpen && !ui.sail && ui.place === place) toast('🎣 던지기를 눌러요'); }, 3200); // 그새 배로 떠났으면 출항 줄을 덮지 않게 (Codex 189차)
      } else toast(`${hi}🎣 던지기를 눌러요`);
    }
  };
  const up = stepUpLine(h.stepUp); // ⬆️ 오늘 오른 과목 — 한 줄 먼저, 들어서기 안내는 그 뒤 (v387 · 그새 던졌거나 물가를 바꿨으면 안내는 건너뜀)
  if (leftSec() <= 0) dayEnd();
  else if (up) {
    const me = ui;
    toast(up, 3200);
    setTimeout(() => { if (ui === me && ui.st === 'ready' && !ui.dexOpen && !ui.shopOpen && !ui.sail && ui.place === place) enter(); }, 3400);
  } else enter();
  ui.raf = requestAnimationFrame(loop);
}
/** 닫기 — 오늘 쓴 시간을 알리고 멈춘다 */
export function closeLake(quiet) {
  if (!ui) return;
  closeDexView();
  closeShop();
  cancelAnimationFrame(ui.raf);
  ui.timers.forEach(clearTimeout);
  saveTime(true);
  const h = ui.host;
  ui.done = true;
  ui = null;
  if (root) { root.hidden = true; root.classList.remove('is-q', 'is-sail'); q$('.lk-card').hidden = true; }
  if (!quiet) { try { h.onClose && h.onClose(); } catch { /* 무시 */ } }
}
export function isLakeOpen() {
  return !!root && !root.hidden;
}

// ───────────── 📖 내 물고기 도감 (v367) ─────────────

let dexRoot = null;
let dexDone = null;
let dexKeys = false;
/** 낚시터 위 📖 단추 — 던지기 전에만 · 보는 동안 게임 시계·하루 시간 멈춤 */
function lakeDex() {
  if (!ui || ui.st !== 'ready' || ui.busy || ui.paused || typeof ui.host.dexRows !== 'function') return;
  const me = ui;
  let rows = [];
  try { rows = ui.host.dexRows() || []; } catch { rows = []; }
  ui.paused = true;
  ui.dexOpen = true;
  openDexView(rows, { friends: ui.host.friendDex ? ui.host.friendDex() : [], myths: ui.host.mythDex ? ui.host.mythDex() : [], open: { islet: ui.isletOpen, ocean: ui.oceanOpen }, onClose: () => { if (ui === me) { ui.dexOpen = false; ui.paused = false; ui.last = 0; ui.touchAt = performance.now(); } } });
}
/**
 * 도감 창 (낚시터 위 · 홈 띠 「📖 도감」 둘 다) — rows = fishing.dexRows(도감)
 * 낚은 칸: 그림 · 이름 · 별 · 가장 긴 cm · 처음 낚은 날 · 소개 한 줄 · 외래종 / 안 낚은 칸: 그림자 · ? · 만나는 자리 힌트 — 남은 수는 쓰지 않는다
 */
export function openDexView(rows, opts = {}) {
  closeDexView();
  if (!dexRoot) {
    dexRoot = el('div', 'lk-dexv');
    dexRoot.id = 'lk-dex';
    dexRoot.hidden = true;
    dexRoot.setAttribute('role', 'dialog');
    dexRoot.setAttribute('aria-modal', 'true');
    dexRoot.setAttribute('aria-label', '내 물고기 도감');
    document.body.appendChild(dexRoot);
  }
  if (!dexKeys) {
    dexKeys = true;
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dexRoot && !dexRoot.hidden) closeDexView(); });
  }
  dexRoot.innerHTML = '';
  const head = el('div', 'lk-dex-head');
  head.appendChild(el('h2', 'lk-dex-title', '📖 내 물고기 도감'));
  const x = el('button', 'lk-dex-x', '✕');
  x.type = 'button';
  x.setAttribute('aria-label', '도감 닫기');
  x.addEventListener('click', () => closeDexView());
  head.appendChild(x);
  dexRoot.appendChild(head);
  const body = el('div', 'lk-dex-body');
  const list = Array.isArray(rows) ? rows : [];
  const homeOf = (r) => (PLACES.includes(r.home) ? r.home : 'lake');
  const got = (pl) => list.filter((r) => homeOf(r) === pl && r.caught).length;
  // 🏞️ 강·🌊 바다·🚤 배 쪽은 열린 뒤에만 칸을 보인다 — 그 전엔 숫자 없이 한 줄 · 바다 줄은 강이, 배 줄은 바다가 열린 뒤에야 (v368 · v369 · v386)
  const openOk = { lake: true, river: got('river') > 0 || got('lake') >= RIVER_NEED, sea: got('sea') > 0 || got('river') >= SEA_NEED, boat: got('boat') > 0 || got('sea') >= BOAT_NEED };
  for (const pl of ['islet', 'ocean']) openOk[pl] = got(pl) > 0 || !!(opts.open && opts.open[pl]); // 🛳️🚢 배를 만들어야 열린다 (v498)
  for (const pl of PLACES) {
    if (!list.some((r) => homeOf(r) === pl) || (pl === 'sea' && !openOk.river) || (pl === 'boat' && !openOk.sea) || (pl === 'islet' && !openOk.boat) || (pl === 'ocean' && !openOk.islet)) continue;
    body.appendChild(el('h3', 'lk-dex-place', `${PLACE_EMOJI[pl]} ${PLACE_KO[pl]}`));
    if (openOk[pl]) body.appendChild(dexGrid(list.filter((r) => homeOf(r) === pl)));
    else body.appendChild(el('p', 'lk-dex-lock', SHIP_LOCK[pl] || '🔒 물고기를 더 만나면 길이 열려요'));
  }
  const myths = Array.isArray(opts.myths) ? opts.myths : []; // 🔮 신비 도감 (v484 — 열린 물가의 생물만 · 만나기 전엔 그림자)
  if (myths.length) {
    body.appendChild(el('h3', 'lk-dex-place', '🔮 신비 도감'));
    const g = el('div', 'lk-dex-grid is-myth');
    for (const m of myths) g.appendChild(mythCard(m));
    body.appendChild(g);
  }
  const pals = Array.isArray(opts.friends) ? opts.friends : []; // 🧸 만난 친구 (v482 — 만난 뒤에만 칸이 생긴다)
  if (pals.length) {
    body.appendChild(el('h3', 'lk-dex-place', '🧸 낚시하다 만난 친구'));
    const g = el('div', 'lk-dex-grid');
    for (const f of pals) {
      const c = el('div', 'lk-dex-card');
      const img = el('img', 'lk-dex-friend');
      img.alt = '';
      img.src = f.url;
      c.append(img, el('div', 'lk-dex-name', f.ko), el('div', 'lk-dex-meta', `처음 만난 날 ${String(f.d).slice(5)}`));
      g.appendChild(c);
    }
    body.appendChild(g);
  }
  dexRoot.appendChild(body);
  dexDone = typeof opts.onClose === 'function' ? opts.onClose : null;
  dexRoot.hidden = false;
  try { x.focus(); } catch { /* 무시 */ }
}
/**
 * 칸 안에 그릴 자리·크기 (v386) — w×h 칸 · 뱀장어·갈치는 길게 · 🐙 문어는 다리가 위아래로 퍼져 작게 조금 위로 · 🦑 오징어 무리는 조금 작게 → { x, y, L }
 * (옛 물고기는 칸 폭의 104/132 그대로)
 */
export function artFit(key, w, h) {
  const s = softOf(key);
  if (key === 'jangeo' || key === 'galchi') return { x: w / 2, y: h / 2, L: w * (120 / 132) };
  if (key === 'gaebokchi') return { x: w / 2, y: h / 2, L: Math.min(w * 0.7, h / 1.4) }; // 위아래 지느러미가 높다 (v498)
  if (s === 'octo') return { x: w / 2, y: h * 0.42, L: Math.min(w * 0.7, h * 1.45) };
  if (s === 'squid') return { x: w / 2, y: h / 2, L: Math.min(w * 0.76, h * 2.9) };
  return { x: w / 2, y: h / 2, L: w * (104 / 132) };
}
/** 🔮 신비 도감 한 칸 (v484) */
function mythCard(m) {
  const c = el('div', `lk-dex-card lk-myth-card${m.met ? '' : ' is-unk'}`);
  const box = el('div', 'lk-myth-pic');
  const img = el('img', 'lk-dex-myth');
  img.alt = '';
  img.src = mythUrl(m.id);
  box.appendChild(img);
  c.append(box, el('div', 'lk-dex-name', m.met ? m.ko : '?'));
  if (!m.met) { c.appendChild(el('p', 'lk-dex-intro', m.hint)); return c; }
  c.append(mythKind(m), el('div', 'lk-dex-meta', `${m.big}${m.d ? ` · 처음 만난 날 ${String(m.d).slice(5)}` : ''}`), el('p', 'lk-dex-intro', m.say));
  return c;
}
function mythKind(m) {
  return el('span', `lk-chip ${m.real ? 'is-real' : 'is-legend'}`, m.real ? MYTH_KIND.real : MYTH_KIND.myth);
}
/** 도감 칸 묶음 하나 (낚시터 하나) */
function dexGrid(rows) {
  const grid = el('div', 'lk-dex-grid');
  const k = Math.min(2, window.devicePixelRatio || 1);
  for (const r of rows) {
    const card = el('div', `lk-dex-card${r.caught ? '' : ' is-unk'}`);
    const cv = el('canvas', 'lk-dex-fish');
    cv.width = 132 * k; cv.height = 52 * k;
    cv.setAttribute('aria-hidden', 'true');
    card.appendChild(cv);
    const nm = el('div', 'lk-dex-name');
    nm.appendChild(el('span', '', r.caught ? r.ko : '?'));
    nm.appendChild(el('span', 'lk-dex-star', '★'.repeat(r.star)));
    card.appendChild(nm);
    if (r.caught) {
      const lb = lenLabel(r.key); // 🐙 문어는 다리까지 · 오징어 무리는 몸통 (v386)
      card.appendChild(el('div', 'lk-dex-meta', `가장 긴 ${Number(r.best).toFixed(1)} cm${lb ? ` (${lb})` : ''}${r.d ? ` · ${String(r.d).slice(5)}` : ''}`));
      if (r.intro) card.appendChild(el('p', 'lk-dex-intro', r.intro));
      if (r.soft) card.appendChild(el('p', 'lk-dex-soft', SOFT_NOTE));
      if (r.alien) card.appendChild(el('span', 'lk-chip', '외래종'));
      if (r.photo) card.appendChild(el('span', 'lk-chip is-new', '📸 사진으로 남겼어요'));
    } else card.appendChild(el('p', 'lk-dex-intro', r.hint || ''));
    grid.appendChild(card);
    const g = cv.getContext('2d');
    if (g) {
      g.scale(k, k);
      const fit = artFit(r.key, 132, 52);
      drawFish(g, r.key, fit.x, fit.y, fit.L, r.caught ? { wag: 0.06 } : { shadow: '#94a6a9' }); // 그림자는 불투명 — 반투명이면 몸·꼬리 겹친 자리가 진한 줄로 보인다
    }
  }
  return grid;
}

// ───────────── 🗺️ 물가 · 🐛 미끼 칩 · 🎒 채비 가게 (v368) ─────────────

function gearNow(h) {
  try { return typeof h.gear === 'function' ? h.gear() : null; } catch { return null; }
}
/** 가진 채비 { id: true } — host.gear()가 없으면 처음부터 있는 것만 · st = 이미 읽은 gear() */
function ownedOf(h, st = gearNow(h)) {
  const own = (st && st.owned) || {};
  return Object.fromEntries(GEAR.map((g) => [g.id, !!g.free || !!own[g.id]]));
}
/**
 * 최신 가진 채비·🏞️ 강 열림 다시 읽고 고른 값 맞추기 (Codex 172차) — 다른 창에서 사거나 강이 열려도 ·
 * 던지는 중이면 미끼·낚싯대를 안 바꾸고 가게에서 늦게 온 바꿈은 다음 ready까지 둔다 → 읽은 gear() 상태
 */
function syncGear() {
  if (!ui) return null;
  const st = gearNow(ui.host);
  ui.owned = ownedOf(ui.host, st);
  if (st && st.river) ui.riverOpen = true; // 열린 강·바다는 닫히지 않는다
  if (st && st.sea) ui.seaOpen = true;
  if (st && st.boat) ui.boatOpen = true;
  if (st && st.islet) ui.isletOpen = true;
  if (st && st.ocean) ui.oceanOpen = true;
  const r = syncPick(ui.pick, ui.owned, ui.pendPick, ui.st === 'ready' && !ui.busy);
  ui.pick = r.pick;
  ui.pendPick = r.pend;
  ui.menuShown = '';
  return st;
}
/** 던지기 전에만 고를 수 있다 (📖과 같은 때) */
function canMenu() {
  return !!ui && ui.st === 'ready' && !ui.busy && !ui.paused;
}
/** 🗺️ 물가 고르기 — 저수지 · 강(열리기 전엔 잠금 한 줄 · 숫자 없이) */
function togglePlaces() {
  const box = q$('.lk-places');
  if (!box.hidden) { hidePlaces(); return; }
  if (!canMenu() || typeof ui.host.onPick !== 'function') return;
  syncGear(); // 다른 창에서 강·바다가 열렸으면 바로 (Codex 172차)
  box.innerHTML = '';
  for (const pl of PLACES) {
    if (pl === 'sea' && !ui.riverOpen) continue; // 🌊 바다 줄은 강이 열린 뒤에야 (v369)
    if (pl === 'boat' && !ui.seaOpen) continue; // 🚤 배 줄은 바다가 열린 뒤에야 (v386)
    if ((pl === 'islet' && !ui.boatOpen) || (pl === 'ocean' && !ui.isletOpen)) continue; // 🛳️🚢 앞 배가 있어야 줄이 보인다 (v498)
    const lock = !placeOk(pl);
    const rest = pl === 'boat' && ui.boatOpen && boatRest(ui.wx); // 🌬️ 오늘은 배가 쉼 (v386)
    const b = el('button', `lk-place${ui.place === pl ? ' is-on' : ''}`);
    b.type = 'button';
    b.appendChild(el('b', '', `${PLACE_EMOJI[pl]} ${PLACE_KO[pl]}`));
    b.appendChild(el('span', '', rest ? '🌬️ 파도가 높아 오늘은 배가 쉬어요' : lock ? SHIP_LOCK[pl] || '🔒 물고기를 더 만나면 길이 열려요' : ui.place === pl ? '지금 여기' : '여기로 가기'));
    b.disabled = lock;
    b.addEventListener('click', () => { touch(); switchPlace(pl); });
    box.appendChild(b);
  }
  // 🚢 조선소 — 배 낚시가 열린 뒤 (v498 · 공사하는 동안 낚시 시간은 멈춘다)
  if (ui.boatOpen && typeof ui.host.yard === 'function') {
    const y = el('button', 'lk-place is-yard');
    y.type = 'button';
    y.appendChild(el('b', '', '🔨 조선소'));
    y.appendChild(el('span', '', '배를 만들러 가기'));
    y.addEventListener('click', () => { touch(); lakeYard(); });
    box.appendChild(y);
  }
  box.hidden = false;
  q$('.lk-toast').hidden = true; // 들어설 때 알림이 칸 뒤에 반쯤 가려 보이지 않게
  q$('.lk-mapbtn').setAttribute('aria-expanded', 'true');
}
function hidePlaces() {
  if (!root) return;
  q$('.lk-places').hidden = true;
  q$('.lk-mapbtn').setAttribute('aria-expanded', 'false');
}
/** 그 물가에 갈 수 있나 — 저수지는 늘 · 강·바다·배는 열린 뒤 · 배는 🌬️ 바람 부는 날 쉼 (v386) */
function placeOk(pl) {
  return pl === 'lake' || (pl === 'river' && ui.riverOpen) || (pl === 'sea' && ui.seaOpen) || (pl === 'boat' && ui.boatOpen && !boatRest(ui.wx)) || (pl === 'islet' && ui.isletOpen) || (pl === 'ocean' && ui.oceanOpen);
}
/** 물가 바꾸기 — 던지기 전에만 · 하루 시간은 네 물가가 함께 쓴다 · 마지막 물가는 프로필에(onPick) · 배로 가면 ⚓ 출항 (v386) */
function switchPlace(pl) {
  hidePlaces();
  if (!canMenu() || pl === ui.place || !PLACES.includes(pl) || !placeOk(pl)) return;
  ui.place = pl;
  ui.spot = spotsOf(pl)[0];
  q$('.lk-spot').hidden = true; // 앞 물가에서 던진 자리 칩이 남지 않게 (v369 걷기)
  bigShow(); // 🎯 대물이 있는 물가인지 (v477)
  ui.shadows = [];
  ui.rings = [];
  ui.skyStep = -1; // 풍경을 다시 그림
  if (isShipPlace(pl)) startSail();
  else toast(`${PLACE_EMOJI[pl]} ${PLACE_KO[pl]}에 왔어요! ${weatherLine(ui.host.weather, pl) || '🎣 던지기를 눌러요'}`, 3000);
  try { const r = ui.host.onPick({ place: pl }); if (r && r.catch) r.catch(() => {}); } catch { /* 저장 못 해도 지금 낚시는 그대로 */ }
}
/**
 * ⚓ 출항 (v386) — 배 낚시로 갈 때마다 SAIL_MS 동안 방파제를 떠나는 배 · 누르면 바로 넘김 · 그동안 게임 시계·단추는 멈춤 ·
 * 움직임 줄이기면 그림 없이 한 줄만 · 출항 한 줄 + 🦺 안전 한 줄 + 그 물가 날씨 한 줄
 */
function startSail() {
  const pl = ui.place; // 🚤 낚싯배 · 🛳️ 유람선 · 🚢 컨테이너선 (v498)
  const wl = weatherLine(ui.host.weather, pl);
  const me = ui;
  const sid = (ui.sailN = (ui.sailN || 0) + 1); // 이 출항 — 그새 다른 물가로 갔거나 다시 출항했으면 늦은 날씨 줄을 안 띄운다 (Codex 189차)
  toast(`${SHIP_GO[pl]} ${BOAT_SAFE}`, 3200);
  if (wl) setTimeout(() => { if (ui === me && ui.sailN === sid && ui.place === pl && ui.st === 'ready' && !ui.sail && !ui.dexOpen && !ui.shopOpen) toast(wl, 3000); }, ui.reduce ? 3300 : SAIL_MS + 1400);
  if (ui.reduce) return;
  ui.sail = { at: performance.now() };
  ui.paused = true;
  ui.hold = false;
  root.classList.add('is-sail');
}
function endSail() {
  if (!ui || !ui.sail) return;
  ui.sail = null;
  ui.paused = false;
  ui.last = 0;
  ui.touchAt = performance.now();
  ui.skyStep = -1;
  root.classList.remove('is-sail');
}
/** 가진 미끼 차례 (지렁이 먼저) */
function baitsOwned() {
  return GEAR.filter((g) => g.kind === 'bait' && ui.owned[g.id]).map((g) => g.id);
}
const baitName = (id) => { const g = gearOf(id) || gearOf('worm'); return `${g.emoji} ${g.ko.replace(/\(.*\)/, '')}`; };
/** 🐛 미끼 칩 — 누르면 가진 미끼 다음 것으로 (던지기 전에만) */
function cycleBait() {
  if (!canMenu()) return;
  const list = baitsOwned();
  if (list.length < 2) return;
  const next = list[(list.indexOf(ui.pick.bait) + 1) % list.length];
  ui.pick.bait = next;
  ui.menuShown = '';
  toast(`${baitName(next)}${josaOf(baitName(next), '을', '를')} 끼웠어요`, 1600);
  try { const r = ui.host.onPick && ui.host.onPick({ bait: next }); if (r && r.catch) r.catch(() => {}); } catch { /* 무시 */ }
}
/** 지금 기울임 — 🌦️ 날씨 × 🎒 미끼 (같은 별 안에서 · 최대 세 배) */
function tiltNow() {
  return mixTilt(weatherTilt(ui.wx, ui.spot.key), baitTilt(ui.pick.bait), ui.bigDone ? null : bigTilt(ui.big)); // 🎯 낚기 전까지만 기움 (v477)
}
/** 🎯 오늘의 대물 칩 (v477) — 다른 물가에 있으면 대물이 있는 물가 이름도 · 낚으면 🏅 */
function bigShow() {
  const c = q$('.lk-big');
  const t = bigChip(ui.big, ui.bigDone, ui.place);
  c.textContent = t;
  c.hidden = !t;
  c.classList.toggle('is-done', !!ui.bigDone);
}
/** 🎣 낚싯대 색 */
function rodColor() {
  const g = gearOf(ui.pick.rod);
  return g && g.butt ? { butt: g.butt, tip: g.tip } : null;
}
/** ✨ 야광 찌가 빛나는 때 — 가졌고, 노을(하루 시간의 뒤쪽)·흐린 날·비 오는 날 */
function glowNow() {
  if (!ui.pick.glow) return false;
  if (ui.wx === 'cloud' || ui.wx === 'rain') return true;
  const total = (dayLeftSec(0, ui.host.dayMin, ui.host.bonusMin) || 1200) * 1000;
  return ui.used / total >= 0.7;
}

let shopRoot = null;
let shopDone = null;
let shopGen = 0; // 가게를 열고 닫을 때마다 +1 — 늦게 온 사기·쓰기 결과가 닫았다 다시 연 가게에 알림을 띄우지 않게 (Codex 172차)
/** 낚시터 위 🎒 단추 — 던지기 전에만 · 보는 동안 게임 시계·하루 시간 멈춤(📖 도감과 같다) */
function lakeShop() {
  if (!canMenu() || typeof ui.host.gear !== 'function') return;
  hidePlaces();
  const me = ui;
  shopGen += 1;
  ui.paused = true;
  ui.shopOpen = true;
  if (!shopRoot) {
    shopRoot = el('div', 'lk-dexv lk-shop');
    shopRoot.id = 'lk-gear';
    shopRoot.hidden = true;
    shopRoot.setAttribute('role', 'dialog');
    shopRoot.setAttribute('aria-modal', 'true');
    shopRoot.setAttribute('aria-label', '채비 가게');
    document.body.appendChild(shopRoot);
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && shopRoot && !shopRoot.hidden) closeShop(); });
  }
  shopDone = () => { if (ui === me) { ui.shopOpen = false; ui.paused = false; ui.last = 0; ui.touchAt = performance.now(); ui.menuShown = ''; } };
  renderShop('');
  shopRoot.hidden = false;
  try { shopRoot.querySelector('.lk-dex-x').focus(); } catch { /* 무시 */ }
}
/** 🐠 아쿠아리움 (v399) — 던지기 전에만 · 보는 동안 게임 시계·하루 시간 멈춤(🎒 채비와 같다) · 닫으면 host가 done을 부른다 */
function lakeAqua() {
  if (!canMenu() || typeof ui.host.aqua !== 'function') return;
  hidePlaces();
  const me = ui;
  ui.paused = true;
  ui.shopOpen = true;
  ui.covered = true;
  ui.host.aqua(() => { if (ui === me) { ui.covered = false; ui.shopOpen = false; ui.paused = false; ui.last = 0; ui.touchAt = performance.now(); ui.menuShown = ''; } });
}
/** 🚢 조선소 (v498) — 아쿠아리움처럼 던지기 전에만 · 공사하는 동안 낚시 시간은 멈춘다 · 새 배를 타고 나가면 그 바다로(go) */
function lakeYard() {
  if (!canMenu() || typeof ui.host.yard !== 'function') return;
  hidePlaces();
  const me = ui;
  ui.paused = true;
  ui.shopOpen = true;
  ui.covered = true;
  ui.host.yard((go) => {
    if (ui !== me) return;
    ui.covered = false; ui.shopOpen = false; ui.paused = false; ui.last = 0; ui.touchAt = performance.now(); ui.menuShown = '';
    syncGear(); // 새 배로 열린 바다
    if (go) switchPlace(go);
  });
}
export function closeShop() {
  if (!shopRoot || shopRoot.hidden) return;
  shopRoot.hidden = true;
  shopGen += 1;
  const f = shopDone;
  shopDone = null;
  if (f) { try { f(); } catch { /* 무시 */ } }
}
const SHOP_KIND = [['bait', '🎣 미끼 — 던지기 옆 칩으로 바꿔요'], ['float', '✨ 찌'], ['rod', '🎣 낚싯대 색'], ['wear', '🧑 옷 — 옷장에도 들어가요']];
const WHY_KO = { short: '💰가 조금 모자라요 — 낚시로 모아요', made: '🧑 집에서 캐릭터를 먼저 만들어요', owned: '이미 가졌어요', locked: '🌊 바다가 열리면 살 수 있어요', unknown: '지금은 살 수 없어요', save: '저장이 안 됐어요 — 다시 눌러 봐요' };
/**
 * 가게 요청이 끝난 뒤 (Codex 172차) — me = 누른 때의 낚시터 · gen = 누른 때의 가게 ·
 * 낚시터를 닫았거나 다시 열었으면 아무것도 안 함 · 가게를 닫았다 다시 열었으면 알림 없이 새 상태만 · 가게가 닫혀 있으면 고른 값만 맞춤(던지는 중이면 다음 ready에)
 */
function shopAfter(me, gen, msg) {
  if (ui !== me) return false;
  if (shopRoot && !shopRoot.hidden) renderShop(gen === shopGen ? msg : '');
  else syncGear();
  return true;
}
/** 가게 다시 그리기 — msg = 맨 위 알림 한 줄 */
function renderShop(msg) {
  if (!shopRoot || !ui) return;
  const h = ui.host;
  const st = syncGear() || {}; // 미끼·낚싯대는 이 창에서 고른 값 그대로(저장이 늦어도 되돌아가지 않게) — 사기·쓰기 결과(pendPick)로만 바꾼다
  const coins = Math.max(0, Math.floor(Number(st.coins) || 0));
  shopRoot.innerHTML = '';
  const head = el('div', 'lk-dex-head');
  head.appendChild(el('h2', 'lk-dex-title', '🎒 채비 가게'));
  head.appendChild(el('span', 'lk-shop-coins', `💰 ${coins.toLocaleString('ko-KR')}`));
  const x = el('button', 'lk-dex-x', '✕');
  x.type = 'button';
  x.setAttribute('aria-label', '가게 닫기');
  x.addEventListener('click', () => closeShop());
  head.appendChild(x);
  shopRoot.appendChild(head);
  const body = el('div', 'lk-dex-body');
  body.appendChild(el('p', 'lk-shop-msg', msg || '한 번 사면 계속 써요. 써서 없어지는 건 없어요.'));
  const busy = (on) => shopRoot.querySelectorAll('.lk-shop-btn').forEach((b) => { b.disabled = on || b.dataset.short === '1'; });
  for (const [kind, title] of SHOP_KIND) {
    body.appendChild(el('h3', 'lk-dex-place', title));
    const grid = el('div', 'lk-shop-grid');
    for (const g of GEAR.filter((x2) => x2.kind === kind && (!x2.sea || ui.seaOpen || ui.owned[x2.id]) && (!x2.boat || ui.boatOpen || ui.owned[x2.id]))) { // 🦐 크릴은 바다가 · 🦑 에기는 배가 열린 뒤에 (v369 · v386)
      const card = el('div', `lk-shop-card${ui.owned[g.id] ? ' is-own' : ''}`);
      card.appendChild(el('div', 'lk-shop-name', `${g.emoji} ${g.ko}`));
      card.appendChild(el('p', 'lk-dex-intro', g.say || ''));
      const using = (kind === 'bait' && ui.pick.bait === g.id) || (kind === 'rod' && ui.pick.rod === g.id);
      if (ui.owned[g.id]) {
        if (using) card.appendChild(el('span', 'lk-chip is-gold', '쓰는 중'));
        else if (kind === 'bait' || kind === 'rod') {
          const u = el('button', 'lk-shop-btn is-use', '쓰기');
          u.type = 'button';
          u.addEventListener('click', async () => {
            const me = ui;
            const gen = shopGen;
            busy(true);
            let r = null;
            try { r = await h.onPick({ [kind]: g.id }); } catch { r = null; }
            if (ui !== me) return; // 낚시터를 닫았거나 다시 열었으면 이 창 일이 아니다
            const ok = !!r && r.ok !== false;
            if (ok) ui.pendPick[kind] = g.id;
            shopAfter(me, gen, ok ? `${g.emoji} ${g.ko}${kind === 'bait' ? `${josaOf(g.ko, '을', '를')} 끼웠어요` : `${josaOf(g.ko, '으로', '로', true)} 바꿨어요`}` : WHY_KO.save);
          });
          card.appendChild(u);
        } else card.appendChild(el('span', 'lk-chip', kind === 'wear' ? '옷장에 있어요' : '가졌어요'));
      } else {
        const b = el('button', 'lk-shop-btn', `💰 ${g.price} 사기`);
        b.type = 'button';
        if (coins < g.price) { b.dataset.short = '1'; b.disabled = true; }
        b.addEventListener('click', async () => {
          const me = ui;
          const gen = shopGen;
          busy(true);
          b.textContent = '사는 중…';
          let r = null;
          try { r = await h.buyGear(g.id); } catch { r = null; }
          if (ui !== me) return; // 💰·가방은 저장됐다 — 다음에 들어오면 그대로 보인다
          if (r && r.ok) {
            if (gen === shopGen) { try { sfx.success(); } catch { /* 무시 */ } }
            if (g.kind === 'bait' || g.kind === 'rod') ui.pendPick[g.kind] = g.id; // 산 미끼·낚싯대 색은 바로 쓴다(규칙도 같이 골라 둠 · 던지는 중이면 다음 ready에)
            if (g.kind === 'wear' && typeof h.lookNow === 'function') { try { loadPeople({ look: h.lookNow() }); } catch { /* 옛 차림 그대로 */ } }
            const then = g.kind === 'wear' ? (g.id === 'a_hat_fish' ? ' 바로 썼어요' : ' 바로 입었어요') : g.kind === 'float' ? '' : ' 바로 써요';
            shopAfter(me, gen, `${g.emoji} ${g.ko}${josaOf(g.ko, '을', '를')} 샀어요!${then}`); // 받침에 맞게 — 「크릴을」 (v369)
          } else shopAfter(me, gen, (r && r.why === 'locked' && g.boat ? '🚤 배 낚시가 열리면 살 수 있어요' : WHY_KO[(r && r.why) || 'save']) || WHY_KO.save);
        });
        card.appendChild(b);
      }
      grid.appendChild(card);
    }
    body.appendChild(grid);
  }
  shopRoot.appendChild(body);
}
export function closeDexView() {
  if (!dexRoot || dexRoot.hidden) return;
  dexRoot.hidden = true;
  const f = dexDone;
  dexDone = null;
  if (f) { try { f(); } catch { /* 무시 */ } }
}
export function isDexOpen() {
  return !!dexRoot && !dexRoot.hidden;
}

// ───────────── 사람 그림 ─────────────

function loadPeople(h) {
  const me = ui;
  const toCanvas = (img, w, hgt) => {
    const c = document.createElement('canvas');
    const k = Math.min(2, window.devicePixelRatio || 1) * 2;
    c.width = Math.round(w * k); c.height = Math.round(hgt * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  };
  if (h.look) {
    const img = new Image();
    img.onload = () => { if (ui === me) ui.me = toCanvas(img, ME.w, ME.h); };
    img.src = avatarSrc(h.look, { uid: 'lk', shadow: false });
  }
  if (h.partnerUrl) {
    const img = new Image();
    img.onload = () => { if (ui === me) ui.pal = img; };
    img.src = h.partnerUrl;
  }
}

// ───────────── 단추 · 알림 ─────────────

function setBtn(text, cls = '') {
  const b = q$('.lk-btn');
  b.textContent = text;
  b.className = `lk-btn${cls ? ` ${cls}` : ''}`;
}
let toastTimer = 0;
function toast(text, ms = 2200) {
  const t = q$('.lk-toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}
/** 게임 시계로 기다리기 — 문제 카드가 떠 있으면 시간이 안 감 */
function after(ms, fn) {
  const me = ui;
  const at = ui.gclock + ms;
  ui.timers.push({ at, fn, me });
}
function runTimers() {
  const due = ui.timers.filter((t) => t.at <= ui.gclock);
  if (!due.length) return;
  ui.timers = ui.timers.filter((t) => t.at > ui.gclock);
  for (const t of due) if (t.me === ui) t.fn();
}
/** 창을 켜 둔 채 날이 바뀌면 새날 시간으로 (v394) — 어제 쓴 시간으로 새날 낚시가 일찍 끝나지 않게 · 🔒 +10분은 그날 것 */
function rollDay() {
  const d = typeof ui.host.dayNow === 'function' ? ui.host.dayNow() : '';
  if (!d || !ui.day || d === ui.day) return;
  ui.day = d;
  ui.used = 0;
  ui.mythOk = 0;
  ui.savedUsed = 0;
  ui.host.bonusMin = 0;
  try { ui.host.onNewDay && ui.host.onNewDay(); } catch { /* 무시 */ }
  // 🌦️ 새날 날씨 (v477 Codex 346 P2-4) — 새 대물과 어제 날씨가 섞이지 않게(바람 날 배 · 칩 · 하늘) · 이미 배 위면 그 창은 그대로 낚는다(다시 열면 바다부터)
  try {
    const w = typeof ui.host.weatherNow === 'function' ? ui.host.weatherNow() : null;
    if (w && w.key) {
      ui.host.weather = w;
      ui.wx = w.key;
      const wxc = q$('.lk-wx');
      wxc.textContent = `${w.emoji} ${w.ko}`;
      wxc.hidden = false;
      ui.skyStep = -1; // 풍경을 다시 그림
      hidePlaces(); // 펼쳐 둔 🗺️ 메뉴는 닫음 — 어제 날씨의 배 잠금 단추가 남지 않게(다시 열면 새날로 그림 · Codex 347 P3)
    }
  } catch { /* 어제 날씨 그대로 */ }
  // 🎯 새날 대물 (v477) — 창을 켜 둔 채 자정을 넘기면 어제 대물 칩·기울임이 남지 않게
  try {
    const b = typeof ui.host.bigNow === 'function' ? ui.host.bigNow() : null;
    ui.big = b && b.big && b.big.key ? b.big : null;
    ui.bigDone = !!(b && b.done);
    bigShow();
  } catch { /* 대물 없이 */ }
}
function leftSec() {
  rollDay();
  return dayLeftSec(ui.used / 1000, ui.host.dayMin, ui.host.bonusMin);
}
function saveTime(force) {
  if (!ui) return;
  rollDay(); // 어제 쓴 시간에 이어 적지 않게 — 프레임마다 여기를 지난다 (Codex 197차 #3)
  const sec = Math.floor(ui.used / 1000);
  if (force || sec - ui.savedUsed >= 5) {
    ui.savedUsed = sec;
    try { ui.host.onTime && ui.host.onTime(sec); } catch { /* 무시 */ }
  }
}

// ───────────── 문제 ─────────────

function nextSeed() {
  ui.seed = (Math.imul(ui.seed ^ (ui.seed >>> 13), 0x5bd1e995) + 0x9e3779b9) >>> 0;
  return ui.seed;
}
/** 물음 글 — em(밑줄 낱말 · 논술 「아닌」)이 있으면 그 낱말만 <u> (v378) */
export function qText(box, q) {
  const t = String(q.q || q.text || '');
  const i = q.em ? t.indexOf(q.em) : -1;
  if (i < 0) { box.appendChild(document.createTextNode(t)); return; }
  box.appendChild(document.createTextNode(t.slice(0, i)));
  box.appendChild(el('u', 'lk-em', q.em));
  box.appendChild(document.createTextNode(t.slice(i + q.em.length)));
}
/** 문제 하나 내고 답을 기다린다 → true(맞힘) | false · 낼 문제가 하나도 없으면 null · head = 카드 머리 글을 바꿀 때(🐙 「바위에 딱 붙었어요」 · v386) */
function ask(stage, head = '') {
  const me = ui;
  const h = ui.host;
  const shares = h.shares || {};
  const lv = stageLevel(stage, ui.fish); // v378 — 물고기가 문 뒤만 물고기 별로
  let subj = pickSubject(shares, ui.recent);
  // 🥅 뜰채에서 숫자판 수학을 못 풀었으면 수학부터 (v419 — 🤷 하고 다른 과목으로 넘기지 못하게 · 수학을 못 만들면 차례대로)
  const owe = stage === 'net' && ui.owe && shares.math > 0 ? ui.owe : null;
  if (owe) subj = 'math';
  // 💪 같이 푼 바로 다음은 숫자만 바꿔 혼자 (v486)
  const solo = ui.soloNext && shares.math > 0;
  ui.soloNext = false;
  if (solo) subj = 'math';
  const order = askOrder(shares, ui.recent, subj);
  let q = null;
  for (const s of order) {
    if (!s) continue;
    // v387 — 과목 단계를 더한 단계 · 물고기 번호(🔁 다시 풀기는 다음 물고기의 첫 수학 차례) · v419 — 못 푼 배운 칸은 숫자만 바꿔(again)
    const ctx = { fish: ui.castN, stage, ...(owe && owe.again && s === 'math' ? { again: owe.again } : {}) };
    try { q = h.ask ? h.ask(s, nextSeed(), stepLevel(lv, ui.steps[s], lvTop(s)), ctx) : null; } catch { q = null; }
    if (q && Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.filter((c) => c.ok).length === 1) { subj = s; break; }
    q = null;
  }
  if (!q) return Promise.resolve(null);
  try { if (/[?&]nosw=1/.test(location.search)) window.__lakeQ = q; } catch { /* 무시 */ } // 헤드리스 시험용 (🎒 대여행 devQ와 같은 꼴)
  ui.recent.push(subj);
  if (ui.recent.length > 6) ui.recent.shift();
  ui.paused = true;
  ui.hold = false;
  const card = q$('.lk-card');
  q$('.lk-stage').textContent = head || STAGE[stage] || '';
  const lvb = q$('.lk-lvb');
  // 🔁 다시 풀기면 물고기 표시 대신 (v387 · 다음 날 몫은 「지난번」 — Codex 190차) · 📐 다지기 문제(q.ud)는 큰 물고기 문제가 아니라 안 띄운다 (v392)
  const badge = q.help ? HELP_BADGE[q.help.kind] : q.redo ? redoBadge(q.redo.step) : q.again ? AGAIN_BADGE : q.ud ? '' : lvBadge(stage, ui.fish);
  lvb.textContent = badge;
  lvb.hidden = !badge;
  lvb.classList.toggle('is-big', !q.help && !q.redo && !q.again && !q.ud && lv >= 3);
  lvb.classList.toggle('is-redo', !!(q.redo || q.again || q.help));
  q$('.lk-subj').textContent = q.label || '';
  const qBox = q$('.lk-q');
  qBox.innerHTML = '';
  const hear = (word) => {
    if (typeof h.say !== 'function') return;
    const hb = el('button', 'lk-hear', '🔊');
    hb.type = 'button';
    hb.setAttribute('aria-label', '다시 듣기');
    hb.addEventListener('click', () => { try { h.say(word); } catch { /* 무시 */ } });
    qBox.appendChild(hb);
    try { h.say(word); } catch { /* 무시 */ }
  };
  // 문제 꼴은 🎒 대여행과 같다 — 수학 qNode · 영어 word(🔊) · 국어·논술 q · v378 영어 3단계 listen(🔊 소리만 — 글자 없이)
  if (typeof q.qNode === 'function') qBox.appendChild(q.qNode());
  else if (q.listen) {
    qText(qBox, q);
    hear(q.listen);
  } else if (q.word) {
    qBox.appendChild(el('span', 'lk-word', q.word));
    qBox.appendChild(document.createTextNode(' 의 뜻은?'));
    hear(q.word);
  } else qText(qBox, q);
  if (q.sentence) { // 📚 빈칸 문장 (v378 국어 2단계) · 🎬 영어 대사 빈칸 (v416 — 영어 글로 읽히게 · Codex 220차 P3)
    const sent = el('div', 'lk-sent', q.sentence);
    if (subj === 'english') sent.lang = 'en';
    qBox.appendChild(sent);
  }
  const tip = q$('.lk-tip');
  tip.textContent = q.tip || '';
  tip.hidden = !q.tip;
  const hint = q$('.lk-hint');
  const go = q$('.lk-go');
  hint.hidden = true;
  go.hidden = true;
  const box = q$('.lk-choices');
  box.innerHTML = '';
  const pad = !!(q.pad && q.pad.spec); // ✍️ 숫자판으로 직접 쓰기 (v418 — lakeview가 수학에만 붙인다)
  box.classList.toggle('is-pad', pad);
  card.classList.toggle('is-pad', pad);
  card.hidden = false;
  root.classList.add('is-q');
  ui.padOpen = pad; // ✍️ 쓰는 동안은 하루 낚시 시간이 안 간다 — 천천히 풀어도 낚시가 줄지 않게 (v418)
  const askedAt = Date.now(); // 답까지 걸린 초 (v392 — 📐 다지기)
  return new Promise((resolve) => {
    let picked = false;
    let tipped = false; // 💡 푸는 법을 봤나 (v486)
    const done = (ok) => {
      if (ui !== me) return;
      go.textContent = '알겠어요';
      ui.padOpen = false;
      card.hidden = true;
      hint.hidden = true;
      go.hidden = true;
      root.classList.remove('is-q');
      ui.paused = false;
      resolve(ok);
    };
    /** 「알겠어요」를 누를 때까지 한 줄(또는 마디)을 보여 준다 */
    const waitRead = (fill) => {
      hint.textContent = '';
      fill(hint);
      hint.hidden = false;
      go.hidden = false;
      go.onclick = () => { go.onclick = null; done(false); };
      try { go.focus(); } catch { /* 무시 */ }
    };
    /** 답 하나를 받은 뒤 (보기를 누름 · 숫자판 확인 · 🤷) — 소리·🔁·글자·소리 다시·셈·기록 · info = { trap, how('typed'|'idk' — 숫자판) } */
    const answered = (ok, info = {}) => {
      try { (ok ? sfx.ding : sfx.wrong)(); } catch { /* 무시 */ }
      if (ok && q.help) toast(HELP_OK[q.help.kind], 1800); // 🤝 (v486)
      if (ok && q.redo) toast(REDO_OK, 1600); // 🔁 (v387 — 틀리면 말없이 풀이 한 줄만)
      // 🔊 소리만 문제는 답한 뒤 글자를 · 거꾸로 문제는 답한 뒤 소리를 (v378)
      if (q.reveal) qBox.appendChild(el('div', 'lk-reveal', q.reveal));
      if (q.sayAfter && typeof h.say === 'function') { try { h.say(q.sayAfter); } catch { /* 무시 */ } }
      rollDay(); // 카드를 연 채 자정을 넘겼으면 새날 정답으로 (v484)
      if (ok) ui.mythOk += 1;
      if (ok) { ui.okToday += 1; ui.streak += 1; ui.palJump = performance.now(); } else ui.streak = 0;
      try { h.onAnswer && h.onAnswer(subj, ok, stage, q, { trap: info.trap, at: askedAt, ...(info.how ? { how: info.how } : {}), ...(tipped ? { tip: true } : {}) }); } catch { /* 무시 */ }
      ui.owe = netOwe(ui.owe, stage, subj, q, ok, info.how); // 🥅 (v419 · v477 — 써서 틀린 수 tries)
    };
    if (q.help && q.help.kind === 'c') {
      coach(box, q, {
        live: () => ui === me,
        wait: (fill) => { waitRead(fill); go.textContent = '이제 혼자 해 볼래요'; go.onclick = () => { go.onclick = null; done(true); }; },
        end: (stuck) => { ui.soloNext = true; ui.owe = null; try { h.onHelp && h.onHelp(q, stuck); } catch { /* 기록 못 해도 낚시는 그대로 */ } },
      });
      return;
    }
    if (pad) {
      if (q.steps && !q.help && firstTip(q.steps)) box.appendChild(tipBox(q, () => { tipped = true; })); // 💡 (v486 — 혼자 풀기·확인에는 없다)
      const okC = q.choices.find((c) => c.ok) || {};
      const unit = q.pad.spec.unit || '';
      /** 숫자판 자리에 「✍️ 내 답」 → 맞으면 잠깐(한 줄 안내는 알림으로) · 틀리면 정답과 풀이 한 줄을 읽을 때까지 */
      const settle = (ok, mine, r) => {
        if (picked || ui !== me) return;
        picked = true;
        box.innerHTML = '';
        box.appendChild(padAnswered(mine, ok));
        answered(ok, { trap: r && r.trap, how: r ? 'typed' : 'idk' });
        if (!r) ui.padOpen = false; // 🤷 뒤 「알겠어요」까지는 하루 시간이 간다 — 써 보고 틀린 풀이를 읽는 동안만 멈춤 (v419)
        if (ok) {
          if (r && r.note) toast(r.note, 2200);
          setTimeout(() => done(true), 900);
          return;
        }
        waitRead((hb) => {
          const right = el('b', 'lk-hint-ans', '정답: ');
          if (typeof okC.node === 'function') right.appendChild(okC.node()); else right.appendChild(document.createTextNode(String(okC.text || '')));
          hb.appendChild(right);
          const why = r ? r.hint : q.pad.why || ''; // 🤷도 풀이 한 줄 (걷기 — 정답만 보였다)
          if (why) hb.appendChild(el('span', 'lk-hint-why', why));
        });
      };
      box.appendChild(padBox(q.pad.spec, {
        onSubmit: (typed) => { const r = lakeTyped(q, typed); settle(r.ok, shownTyped(typed.text, unit), r); },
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
        if (picked || ui !== me) return;
        picked = true;
        box.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        const ok = !!c.ok;
        b.classList.add(ok ? 'is-ok' : 'is-no');
        if (!ok) box.querySelectorAll('button')[q.choices.findIndex((x) => x.ok)].classList.add('is-ans');
        answered(ok, { trap: c.trap });
        // 틀린 보기에 그 실수의 힌트가 있으면 — 읽을 때까지 기다린다(「알겠어요」) · 없으면 잠깐 정답을 보여 주고 닫음
        if (!ok && c.hint) {
          waitRead((hb) => { hb.textContent = c.hint; });
          return;
        }
        setTimeout(() => done(ok), ok ? 800 : 1500);
      });
      box.appendChild(b);
    });
  });
}

/** 빈칸 든 글 한 줄 → 마디 (v486) — 분수는 세로로(q.rich) · 빈칸은 네모(fills 앞에서부터) */
function blankNode(q, text) {
  const out = el('span', 'lk-step-t');
  const rich = typeof q.rich === 'function' ? q.rich : (t) => document.createTextNode(t);
  String(text).split(BLANK).forEach((part, i) => {
    if (i) out.appendChild(el('span', 'lk-blank', ' '));
    if (part) out.appendChild(rich(part));
  });
  return out;
}
/** 💡 푸는 법 보기 — 누르면 풀이 첫 줄(답 자리는 빈칸) · 답을 쓰기 전에만 */
export function tipBox(q, onUse) {
  const wrap = el('div', 'lk-how');
  const b = el('button', 'lk-howbtn', '💡 푸는 법 보기');
  b.type = 'button';
  b.addEventListener('click', () => {
    onUse();
    wrap.innerHTML = '';
    const line = el('div', 'lk-step');
    line.appendChild(blankNode(q, firstTip(q.steps)));
    wrap.appendChild(line);
  });
  wrap.appendChild(b);
  return wrap;
}
/**
 * 🤝 같이 풀기 (v486) — 풀이를 한 줄씩: 빈칸 없는 줄은 바로 보이고, 빈칸 줄에서 숫자판으로 채운다 → 채우면(틀리거나 🤷면 답을 보여 주고) 다음 줄 ·
 * 마지막 줄은 정답(문제의 채점 그대로 — lakeTyped) · 다 하면 가렸던 줄도 원래 글로, 「이제 혼자 해 볼래요」 · hooks.end(처음 막힌 줄 번호 · 0 = 없음)
 */
export function coach(box, q, hooks) {
  const list = el('ol', 'lk-steps');
  const padAt = el('div', 'lk-steps-pad');
  box.appendChild(list);
  box.appendChild(padAt);
  const okC = q.choices.find((c) => c.ok) || {};
  const rows = [];
  let stuck = 0;
  const put = (li, node) => { li.innerHTML = ''; li.appendChild(node); };
  const next = (i) => {
    if (!hooks.live()) return;
    const s = q.steps[i];
    if (!s) {
      q.steps.forEach((x, k) => { if (x.cover) put(rows[k], blankNode(q, x.full)); });
      hooks.wait((hb) => {
        const right = el('b', 'lk-hint-ans', '정답: ');
        if (typeof okC.node === 'function') right.appendChild(okC.node()); else right.appendChild(document.createTextNode(String(okC.text || '')));
        hb.appendChild(right);
      });
      hooks.end(stuck);
      return;
    }
    const li = el('li', 'lk-step');
    rows.push(li);
    list.appendChild(li);
    if (!s.ask) { put(li, blankNode(q, s.cover || s.full)); next(i + 1); return; }
    li.classList.add('is-now');
    put(li, blankNode(q, s.ask));
    padAt.innerHTML = '';
    const settle = (ok) => {
      if (!hooks.live()) return;
      try { (ok ? sfx.ding : sfx.wrong)(); } catch { /* 무시 */ }
      if (!ok && !stuck) stuck = i + 1;
      padAt.innerHTML = '';
      li.classList.remove('is-now');
      li.classList.add(ok ? 'is-ok' : 'is-told');
      put(li, blankNode(q, s.full));
      next(i + 1);
    };
    padAt.appendChild(padBox(s.final ? q.pad.spec : MID_SPEC, {
      onSubmit: (typed) => settle(s.final ? lakeTyped(q, typed).ok : midOk(s, typed)),
      onIdk: () => settle(false),
    }));
    try { padAt.scrollIntoView({ block: 'nearest' }); } catch { /* 무시 */ }
  };
  next(0);
}

// ───────────── 한 마리 차례 ─────────────

/** 단추를 누른 순간 — 지금 단계에 따라 */
function act() {
  if (!ui || ui.paused || ui.busy) return;
  if (ui.st === 'ready') startCast();
  else if (ui.st === 'wait' || ui.st === 'nibble') toast(ui.myth ? mythSay().early : '아직이에요 — 찌가 쏙 들어갈 때 눌러요', 1600);
  else if (ui.st === 'bite') hookSet();
}
async function startCast() {
  if (leftSec() <= 0) { dayEnd(); return; }
  const me = ui;
  hidePlaces();
  syncGear(); // 던지기 직전 — 가진 채비로 다시 고침 · 가게에서 늦게 온 바꿈도 여기서 (Codex 172차)
  ui.busy = true;
  ui.castN += 1; // 새 물고기 (v387)
  ui.owe = null; // 🥅 못 푼 수학은 그 물고기 뜰채에서만 (v419)
  const before = openSpots(ui.okToday);
  const ok = await ask('cast');
  if (ui !== me) return;
  ui.busy = false;
  const opened = openSpots(ui.okToday);
  if (opened > before) toast(SPOT_OPEN[ui.place][opened] || SPOT_OPEN.lake[opened], 2800);
  ui.spot = castSpot(ok !== false, ui.okToday, ui.place);
  const sp = q$('.lk-spot');
  sp.textContent = `${SPOT_EMOJI[ui.spot.key]} ${ui.spot.ko}`;
  sp.hidden = false;
  ui.st = 'cast';
  setBtn('🎣 챔질!', 'is-wait');
  try { sfx.whoosh(); } catch { /* 무시 */ }
  const tx = spotX(ui.spot.m);
  ui.float = { x: tx, sink: 0, fly: { at: performance.now(), dur: 850, tx } };
  ui.shadows = [];
  ui.chum = chumOf(ok !== false, ui.spot); // ② 밑밥 — ① 던지기를 맞혔으면 그 자리 밑밥이 다 (v477 · 문제를 못 만들었으면 맞힌 셈 — castSpot과 같게)
  ui.fish = null;
  ui.myth = null;
  ui.dragTold = false;
  after(900, () => {
    ui.float.fly = null;
    ring(tx, false);
    splash(tx, WATER_Y, 6);
    try { sfx.plop(); } catch { /* 무시 */ }
    ui.st = 'wait';
    addShadow(false);
    after(1600, chumStep);
  });
}
/** ② 밑밥 (v477 — 문제 없이) — 맞히고 던졌으면 밑밥에 그림자가 모이고 한 줄 뒤 입질 기다림 · 아니면 바로 */
function chumStep() {
  if (ui.st !== 'wait') return;
  rollDay();
  let id = '';
  try { id = typeof ui.host.mythNow === 'function' ? ui.host.mythNow(ui.place, ui.mythOk) : ''; } catch { id = ''; }
  if (!id) { chumGo(); return; }
  // 🔮 그림을 다 읽은 뒤에만 다가온다 — 못 읽으면 보통 물고기 (v484)
  const me = ui;
  const n = ui.castN;
  loadMyth(id).then((art) => {
    if (ui !== me || ui.castN !== n || ui.st !== 'wait') return;
    if (art) omen(id, art); else chumGo();
  });
}
/** 🔮 물빛이 바뀌고 → 큰 그림자가 지나가고 → 입질 (v484) */
function omen(id, art) {
  ui.myth = { m: mythById(id), art, at: ui.gclock };
  ui.fish = mythFish(ui.spot, id);
  ui.shadows = []; // 다른 물고기는 숨는다
  setBtn(hookBtn(), 'is-wait');
  toast(mythSay().omen, OMEN_MS);
  try { sfx.twinkle(); } catch { /* 무시 */ }
  after(OMEN_MS, () => { toast(mythSay().pass, 3200); try { sfx.whoosh(); vibrate(40); } catch { /* 무시 */ } });
  after(OMEN_MS + PASS_MS, () => { if (ui.st === 'wait') { ui.st = 'nibble'; nibble(); } });
}
/** 챔질 단추 글 — 줄을 걸지 않는 만남은 손 흔들기 (v484) */
function hookBtn() {
  return ui.fish && ui.fish.greet ? '👋 인사' : '🎣 챔질!';
}
function mythSay() {
  return MYTH_SAY[ui.myth && ui.myth.m.greet ? 'greet' : 'line'];
}
function chumGo() {
  if (ui.chum > 0) {
    for (let i = 0; i < ui.chum; i++) addShadow(true);
    toast('🍚 밑밥까지 던졌어요 — 큰 물고기가 모여요', 1600);
    after(1400, () => { if (ui.st === 'wait') { ui.st = 'nibble'; nibble(); } });
    return;
  }
  ui.st = 'nibble';
  nibble();
}
function nibble() {
  // 속임수 떨림 몇 번 → 쏙
  const n = 1 + Math.floor(Math.random() * 3);
  let t = 300;
  const k = n + nibbleExtra(ui.wx); // 🌬️ 바람 부는 날은 속임 떨림 한 번 더
  for (let i = 0; i < k; i++) { t += 500 + Math.random() * 700; after(t, () => { if (ui.st === 'nibble') { ui.float.twitch = ui.gclock; ring(ui.float.x, false); } }); }
  after(t + 600 + Math.random() * 900, bite);
}
function bite() {
  if (ui.st !== 'nibble') return;
  if (!ui.fish) ui.fish = biteFish();
  ui.st = 'bite';
  ui.biteAt = ui.gclock;
  ui.float.sink = 1;
  ring(ui.float.x, true);
  if (ui.fish.greet) { ui.float.sink = 0; splash(ui.float.x, WATER_Y, 14); } // 🔮 돌이 퐁당 — 줄은 안 건다
  setBtn(hookBtn(), 'is-bite');
  try { sfx.splash(); vibrate(60); } catch { /* 무시 */ }
  after(1600, () => {
    if (ui.st !== 'bite') return;
    ui.st = 'nibble';
    ui.float.sink = 0;
    setBtn(hookBtn(), 'is-wait');
    toast(ui.myth ? mythSay().miss : '앗, 놓쳤어요 — 다시 입질이 와요', 1600);
    nibble();
  });
}
/** 입질 때 걸린 것 — 🟢 지가르데 셀(2% · 오늘 찾을 수 있을 때만 · v371) 아니면 물고기(🌦️ 날씨 × 🎒 미끼 — v368) */
function biteFish() {
  const h = ui.host;
  if (typeof h.friendNow === 'function') { // 🧸 낚시터 친구 (v482 — 하루 한 번)
    let id = '';
    try { id = h.friendNow(); } catch { id = ''; }
    if (id) { friendPic(id); return friendFish(ui.spot, id); }
  }
  if (typeof h.cellOk === 'function' && cellRoll(Math.random, h.cellOdds) && h.cellOk()) return cellFish(ui.spot);
  return rollFish(ui.spot, ui.chum, ui.streak, Math.random, tiltNow(), h.forceStar || 0);
}
/** ③ 챔질 (v477 — 바늘 걸기 문제 대신 손맛) — 찌가 쏙 들어간 뒤 게임 시계로 HOOK_FAST_MS 안이면 깊이(사투 표시점 하나 적음) · 늦으면 얕게 */
function hookSet() {
  if (ui.fish.greet) { greetStart(); return; }
  try { sfx.hit(); } catch { /* 무시 */ }
  const deep = !!ui.myth || hookDeep(ui.gclock - ui.biteAt); // 🔮 늦게 눌러도 문제 수는 그대로 (v484)
  try { if (!ui.myth && ui.host.onHook) ui.host.onHook(deep); } catch { /* 기록 못 해도 낚시는 그대로 */ }
  ui.fs = fightStart(ui.fish, ui.spot.m, deep);
  ui.marks = 0;
  ui.ink = null;
  if (ui.myth) toast(mythSay().hook, 2200);
  else if (ui.fish.friend) toast('🧸 어? 물속에 누가 있어요! 꾹 감아요', 2200);
  else if (ui.fish.cell) toast('🟢 물속에서 초록빛이 반짝여요! 꾹 감아요', 2200);
  else toast(deep ? HOOK_FAST : HOOK_SLOW, 2000);
  ui.st = 'fight';
  ui.float.sink = 1;
  setBtn('🌀 꾹 감기', 'is-reel');
  q$('.lk-gauge').hidden = false;
  q$('.lk-dist').hidden = false;
  ui.reelTick = 0;
}
/** 🔮 줄을 걸지 않고 다가오는 만남 (신지께 · v484) — 문제마다 한 걸음씩(틀려도 온다) → 물 위로 */
function greetStart() {
  try { sfx.twinkle(); } catch { /* 무시 */ }
  toast(mythSay().hook, 2200);
  ui.st = 'greet';
  ui.marks = 0;
  ui.float = null;
  setBtn('👋', 'is-wait');
  after(1600, greetStep);
}
async function greetStep() {
  if (ui.st !== 'greet') return;
  const me = ui;
  ui.busy = true;
  const ok = await ask('fight', mythSay().fightHead);
  if (ui !== me) return;
  ui.busy = false;
  ui.marks += 1;
  toast(ok === false ? mythSay().no : mythSay().ok, 1500);
  after(1400, ui.marks >= STARS[ui.fish.star].fight ? toNet : greetStep);
}
async function onMark() {
  const me = ui;
  ui.busy = true;
  const soft = ui.fish && !ui.fish.cell ? softOf(ui.fish.key) : '';
  const stick = soft === 'octo' && ui.marks === 0; // 🐙 문어 셋은 사투 첫 표시점에 바위에 붙는다 (v386 — 숫자 규칙은 물고기와 같다)
  ui.marks += 1;
  const ok = await ask('fight', ui.myth ? mythSay().fightHead : stick ? STICK_HEAD : '');
  if (ui !== me) return;
  ui.busy = false;
  ui.fs = fightAnswer(ui.fs, ok !== false);
  if (ui.myth) { toast(ok === false ? mythSay().no : mythSay().ok, 1400); return; }
  if (ok) { toast(stick ? STICK_OFF : '💪 확 끌어왔어요!', 1300); splash(fishXY().x, WATER_Y, 5); return; }
  if (soft && ok === false) { // 💨 문어 무리는 먹물을 쏘고 조금 멀어짐 (v386)
    const p = fishXY();
    ui.ink = { at: performance.now(), x: p.x + 30, y: p.y };
    toast(inkLine(ui.fish.key), 1600);
    return;
  }
  toast('물고기가 조금 달아났어요 — 다시 감아요', 1500);
}
function toNet() {
  ui.st = 'net';
  ui.netTotal = STARS[ui.fish.star].net;
  ui.netLeft = ui.netTotal;
  ui.netPos = FIGHT.netM;
  ui.netPosDraw = FIGHT.netM;
  q$('.lk-gauge').hidden = true;
  if (ui.myth) q$('.lk-dist').hidden = true;
  setBtn(ui.myth ? '🔮' : '🥅 뜰채', 'is-wait');
  toast(ui.myth ? mythSay().net : '🥅 뜰채를 대요! 문제를 맞히면 다가와요', 2000);
  after(900, netStep);
}
async function netStep() {
  if (ui.st !== 'net') return;
  const me = ui;
  ui.busy = true;
  const ok = await ask('net', ui.myth ? mythSay().netHead : '');
  if (ui !== me) return;
  ui.busy = false;
  // 🥅 못 푼 수학이 남았으면 수학을 맞혀야만 다가온다 (v419 Codex 222차 P2-3) — 다른 과목을 맞히면 한 줄 · 문제를 하나도 못 만들면 빚을 풀고 다음 걸음은 예전처럼(맴돌지 않게)
  let gain = netGain(ok, ui.owe);
  // 🥅 써서 NET_TRIES번 틀렸으면 빚을 풀고 한 걸음 (v477 — 「알겠어요」까지 풀이를 읽은 뒤라 이 자리에 온다 · 🤷는 안 셈)
  const freed = netFree(ui.owe);
  if (freed) {
    ui.owe = null;
    gain = true;
    try { ui.host.onNetFree && ui.host.onNetFree(); } catch { /* 기록 못 해도 낚시는 그대로 */ }
    toast(ui.myth ? '🔮 풀이를 봤으니 이번엔 다가와요' : NET_FREE, 1800);
  }
  if (ok && ui.owe) toast(ui.myth ? '🔢 수학을 맞혀야 더 다가와요' : NET_MATH_FIRST, 1600);
  if (ok === null && ui.owe) ui.owe = null;
  ui.netLeft = netAnswer(ui.netLeft, gain);
  ui.netPos = (FIGHT.netM * ui.netLeft) / ui.netTotal;
  if (!ok && !freed) { splash(fishXY().x, WATER_Y, 8); try { sfx.splash(); } catch { /* 무시 */ } toast(ui.myth ? '첨벙! 조금만 더 불러 봐요' : ui.fish && ui.fish.friend ? '첨벙! 조금만 더 당겨 봐요' : ui.fish && !ui.fish.cell && softOf(ui.fish.key) ? `첨벙! ${speciesOf(ui.fish.key).ko}${josaOf(speciesOf(ui.fish.key).ko, '이', '가')} 버텨요` : '첨벙! 물고기가 버텨요', 1300); }
  if (ui.netLeft <= 0) { ui.st = 'scoop'; ui.scoopAt = ui.gclock; if (ui.myth) mythUp(); after(ui.myth ? 3000 : 1100, landed); return; }
  after(ok ? 700 : 900, netStep);
}
/** 🔮 물 위로 — 크게 첨벙 · 이름을 부른다 (v484) */
function mythUp() {
  const m = ui.myth.m;
  const x = ui.myth.x || 600;
  for (let i = -2; i <= 2; i++) splash(x + i * 50, WATER_Y, 7);
  ring(x - 80, true);
  ring(x + 60, true);
  try { sfx.splash(); vibrate([60, 40, 60]); } catch { /* 무시 */ }
  toast(m.greet ? `👋 ${m.ko}${josaOf(m.ko, '이', '가')} 인사하러 왔어요!` : `🔮 우아! ${m.ko}${josaOf(m.ko, '이에요', '예요')}!`, 2800);
}
async function landed() {
  ui.st = 'result';
  q$('.lk-dist').hidden = true;
  ui.float = null; // 뜬 물고기와 함께 찌도 거둠
  await keepFish(ui.fish);
}
/** 도감에 적기 — 저장된 뒤에만 「낚았다」 카드 · 못 적으면 물고기는 뜰채에 둔 채 「🔁 다시 적기」(Codex 170차 — 잡았다고 보이는데 도감·💰가 조용히 사라지던 것) */
async function keepFish(f) {
  if (f.myth) { await keepMyth(f); return; }
  if (f.friend) { await keepFriend(f); return; }
  if (f.cell) { await keepCell(f); return; }
  const me = ui;
  const h = ui.host;
  let info = null;
  try { info = h.onCatch ? await h.onCatch(f) : { ok: true, first: false, best: false, coins: 0 }; } catch { info = null; }
  if (ui !== me) return;
  if (!info || info.ok === false) { keepFailed(f); return; }
  ui.palJump = performance.now();
  try { sfx.success(); } catch { /* 무시 */ }
  ui.caught.push(f);
  showResult(f, info);
}
/** 🔮 신비한 생물을 만남 (v484) — 적힌 뒤에만 「만났어요」 · 못 적으면 🔁 · 다른 창에서 오늘 이미 만났으면 사진만 보고 보낸다(💰·도감 말 없이) */
async function keepMyth(f) {
  const me = ui;
  let r = null;
  try { r = ui.host.onMyth ? await ui.host.onMyth(f.myth) : null; } catch { r = null; }
  if (ui !== me) return;
  if (!r || (!r.ok && r.why !== 'day')) { keepFailed(f); return; }
  ui.palJump = performance.now();
  try { sfx.success(); } catch { /* 무시 */ }
  const m = mythById(f.myth);
  if (r.ok) ui.caught.push(f);
  const box = q$('.lk-res');
  box.innerHTML = '';
  const card = el('div', 'lk-res-card is-myth');
  const cv = el('canvas', 'lk-res-myth');
  const k = Math.min(2, window.devicePixelRatio || 1);
  cv.width = 300 * k; cv.height = 156 * k;
  card.appendChild(cv);
  if (ui.myth) drawMythPhoto(cv, ui.myth.art.img, { me: ui.me, meters: m.m });
  card.appendChild(el('div', 'lk-res-name', `🔮 ${m.ko}${josaOf(m.ko, '을', '를')} 만났어요!`));
  const chips = el('div', 'lk-res-chips');
  chips.appendChild(mythKind(m));
  if (r.ok && r.first) chips.appendChild(el('span', 'lk-chip is-new', '📖 신비 도감에 새로'));
  if (r.ok && r.coins > 0) chips.appendChild(el('span', 'lk-chip is-gold', `💰 +${r.coins}`));
  card.appendChild(chips);
  card.appendChild(el('div', 'lk-res-big', m.big));
  if (m.m && ui.me) card.appendChild(el('div', 'lk-dex-meta', '사진 속 낚시꾼은 키 1.4m로 그렸어요'));
  card.appendChild(el('p', 'lk-res-say is-intro', m.say));
  card.appendChild(el('p', 'lk-res-say', m.greet ? '손을 흔들고 바다로 돌아갔어요.' : '📸 사진만 찍고 놓아줬어요.'));
  const again = againBtn(box);
  card.appendChild(again);
  box.appendChild(card);
  box.hidden = false;
  again.focus();
}
/** 🧸 친구 사진을 미리 읽어 둔다 (캔버스에 그리게 · v482) */
function friendPic(id) {
  const me = ui;
  const i = ui.host.friendInfo ? ui.host.friendInfo(id) : null;
  ui.friend = i ? { ...i, img: null } : null;
  if (!i || !i.url) return;
  const img = new Image();
  img.onload = () => { if (ui === me && ui.friend && ui.friend.url === i.url) ui.friend.img = img; };
  img.src = i.url;
}
/** 🧸 친구를 만남 (v482) — 적힌 뒤에만 카드 · 못 적으면 🔁 · 다른 창에서 오늘 이미 만났으면 인사만 하고 간다 */
async function keepFriend(f) {
  const me = ui;
  let r = null;
  try { r = ui.host.onFriend ? await ui.host.onFriend(f.friend) : null; } catch { r = null; }
  if (ui !== me) return;
  if (!r || (!r.ok && r.why !== 'day')) { keepFailed(f); return; }
  ui.palJump = performance.now();
  try { sfx.success(); } catch { /* 무시 */ }
  const i = ui.friend || { ko: '친구', say: '', url: '' };
  if (r.ok) ui.caught.push({ ...f, ko: i.ko });
  const box = q$('.lk-res');
  box.innerHTML = '';
  const card = el('div', 'lk-res-card is-friend');
  if (i.url) { const img = el('img', 'lk-res-friend'); img.alt = i.ko; img.src = i.url; card.appendChild(img); }
  card.appendChild(el('div', 'lk-res-name', `🧸 ${i.ko}${josaOf(i.ko, '을', '를')} 만났어요!`));
  card.appendChild(el('p', 'lk-res-say', i.say || (r.first ? '처음 만난 친구예요. 반가워!' : '또 놀러 왔어요. 안녕!')));
  // 다른 창에서 오늘 친구를 이미 만났으면(why 'day') 도감에 적지 않았으니 그렇게 말하지 않는다 (Codex 353 P3)
  card.appendChild(el('p', 'lk-res-say', r.ok ? '함께 놀다가 손을 흔들고 돌아갔어요. 📖 도감에 사진을 남겼어요.' : '손을 흔들고 돌아갔어요. 다음에 또 만나요!'));
  const again = againBtn(box);
  card.appendChild(again);
  box.appendChild(card);
  box.hidden = false;
  again.focus();
}
/** 🟢 낚은 셀을 큐브에 (v371) — 저장된 뒤에만 「낚았다」 · 못 적으면 뜰채에 둔 채 🔁 · 다른 창이 오늘 낚시 셀을 먼저 받았거나 큐브가 찼으면 물속으로 */
async function keepCell(f) {
  const me = ui;
  const h = ui.host;
  let r = null;
  try { r = h.onCell ? await h.onCell() : null; } catch { r = null; }
  if (ui !== me) return;
  const fate = cellFate(r);
  if (fate === 'retry') { keepFailed(f); return; }
  if (fate === 'gone') { cellGone(); return; }
  ui.palJump = performance.now();
  try { sfx.success(); } catch { /* 무시 */ }
  ui.caught.push(r.found === 'core' ? { ...f, core: true } : f); // 날 끝 목록도 코어/셀을 갈라 적는다 (Codex 175차)
  showCell(r);
}
function keepFailed(f) {
  const box = q$('.lk-res');
  box.innerHTML = '';
  const card = el('div', 'lk-res-card');
  card.appendChild(el('div', 'lk-res-name', f.friend ? '📖 도감에 못 적었어요' : f.cell ? '🎒 큐브에 못 넣었어요' : '📖 도감에 못 적었어요'));
  card.appendChild(el('p', 'lk-res-say', f.myth ? `🔮 ${mythById(f.myth).ko}${josaOf(mythById(f.myth).ko, '이', '가')} 옆에서 기다리고 있어요. 다시 적어 볼까요?` : f.friend ? '🧸 친구가 옆에서 기다리고 있어요. 다시 적어 볼까요?' : f.cell ? '🟢 지가르데 셀 — 셀은 뜰채에 그대로 있어요. 다시 넣어 볼까요?' : `${kindEmoji(f.key)} ${speciesOf(f.key).ko} — ${softOf(f.key) ? '' : '물고기는 '}뜰채에 그대로 있어요. 다시 적어 볼까요?`));
  const again = el('button', 'lk-res-btn', '🔁 다시 적기');
  again.type = 'button';
  again.addEventListener('click', () => {
    if (again.disabled) return;
    again.disabled = true;
    off.disabled = true; // 적는 동안 놓아주면 늦게 온 결과 카드가 새 낚시를 덮는다 (v396) — 실패하면 keepFailed가 단추를 새로 그린다
    again.textContent = '적는 중…';
    keepFish(f).catch(() => {});
  });
  card.appendChild(again);
  const off = el('button', 'lk-res-sub', '놓아주기');
  off.type = 'button';
  off.addEventListener('click', () => {
    box.hidden = true;
    resetFish();
    if (leftSec() <= 0) dayEnd();
  });
  card.appendChild(off);
  box.appendChild(card);
  box.hidden = false;
  again.focus();
}
function showResult(f, info) {
  const sp = speciesOf(f.key);
  const box = q$('.lk-res');
  box.innerHTML = '';
  const card = el('div', 'lk-res-card');
  if (sp.photo) card.appendChild(el('div', 'lk-res-photo', '📸 사진만 찍고 놓아줘요')); // 천연기념물 — 사진으로 도감에 (v368)
  const cv = el('canvas', 'lk-res-fish');
  card.appendChild(cv);
  card.appendChild(el('div', 'lk-res-name', `${sp.soft ? `${kindEmoji(sp.key)} ` : ''}${sp.ko} ${'★'.repeat(sp.star)}`));
  card.appendChild(el('div', 'lk-res-size', sizeText(f.key, f.cm, f.g))); // 🐙 문어 무리는 무게 먼저 (v386)
  if (sp.photo) card.appendChild(el('p', 'lk-res-say', PHOTO_SAY));
  const chips = el('div', 'lk-res-chips');
  // 🎯 오늘의 대물 (v477 — 규칙이 트랜잭션 안에서 하루 한 번 정함 · 💰는 아래 칩에 함께)
  if (info.big) {
    chips.appendChild(el('span', 'lk-chip is-gold', BIG_GOT));
    ui.bigDone = true;
    bigShow();
  }
  for (const b of f.badges) chips.appendChild(el('span', 'lk-chip is-gold', BADGE_KO[b]));
  if (info.first) chips.appendChild(el('span', 'lk-chip is-new', '📖 도감에 새로'));
  else if (info.best) chips.appendChild(el('span', 'lk-chip is-new', '📏 새 기록'));
  if (info.coins > 0) chips.appendChild(el('span', 'lk-chip is-gold', `💰 +${info.coins}`));
  if (sp.alien) chips.appendChild(el('span', 'lk-chip', '외래종'));
  if (chips.childNodes.length) card.appendChild(chips);
  // 🏞️ 이 한 마리로 강이 열렸다 — 한 번 (규칙이 트랜잭션 안에서 정함)
  if (info.opened) {
    ui.riverOpen = true;
    card.appendChild(el('p', 'lk-res-open', '🏞️ 강 낚시터가 열렸어요! 🗺️ 물가에서 가 봐요'));
  }
  // 🌊 이 한 마리로 바다가 열렸다 — 한 번 + 안전 한 줄 (v369 「추천대로」)
  if (info.seaOpened) {
    ui.seaOpen = true;
    card.appendChild(el('p', 'lk-res-open', '🌊 바다 낚시터가 열렸어요! 🗺️ 물가에서 가 봐요'));
    card.appendChild(el('p', 'lk-res-safe', SEA_SAFE));
  }
  // 🚤 이 한 마리로 배 낚시가 열렸다 — 한 번 + 안전 한 줄 (v386)
  if (info.boatOpened) {
    ui.boatOpen = true;
    card.appendChild(el('p', 'lk-res-open', BOAT_OPENED));
    card.appendChild(el('p', 'lk-res-safe', BOAT_SAFE));
  }
  const again = el('button', 'lk-res-btn', leftSec() > 0 ? '🎣 다시 던지기' : '🌇 오늘 낚시 끝');
  again.type = 'button';
  again.addEventListener('click', () => {
    box.hidden = true;
    resetFish();
    if (leftSec() <= 0) dayEnd();
  });
  card.appendChild(again);
  box.appendChild(card);
  box.hidden = false;
  // 큰 그림 (🐙 문어는 다리가 위아래로 퍼져 칸을 조금 높게 · v386)
  const w = 300;
  const hgt = Math.round(w * Math.max(0.36, Math.min(0.6, (sp.key === 'jangeo' || sp.key === 'galchi' ? 0.2 : sp.soft === 'octo' ? 0.6 : 0.5))));
  const k = Math.min(2, window.devicePixelRatio || 1);
  cv.width = w * k; cv.height = hgt * k;
  cv.style.width = `${w}px`; cv.style.height = `${hgt}px`;
  const g = cv.getContext('2d');
  g.scale(k, k);
  const fit = sp.soft || sp.key === 'gaebokchi' ? artFit(f.key, w, hgt) : { x: w / 2, y: hgt / 2, L: w * 0.86 };
  drawFish(g, f.key, fit.x, fit.y, fit.L, { wag: 0.08 });
  again.focus();
}
/** 결과 카드 아래 단추 — 🎣 다시 던지기 · 시간이 다 됐으면 🌇 */
function againBtn(box) {
  const again = el('button', 'lk-res-btn', leftSec() > 0 ? '🎣 다시 던지기' : '🌇 오늘 낚시 끝');
  again.type = 'button';
  again.addEventListener('click', () => {
    box.hidden = true;
    resetFish();
    if (leftSec() <= 0) dayEnd();
  });
  return again;
}
/** 🟢 셀(또는 처음이면 🔴 코어)을 낚았다 (v371) — 큐브에 모인 수(아이가 모은 것 — 남은 수는 말하지 않는다) · 셀 10·50·100이면 그 글·그림도 */
function showCell(r) {
  const box = q$('.lk-res');
  box.innerHTML = '';
  const core = r.found === 'core';
  const card = el('div', 'lk-res-card is-zyg');
  const cv = el('canvas', 'lk-res-fish');
  card.appendChild(cv);
  card.appendChild(el('div', 'lk-res-name', core ? '🔴 지가르데 코어' : '🟢 지가르데 셀'));
  card.appendChild(el('p', 'lk-res-say', core
    ? '🔴 지가르데 코어를 낚았어요! 🎒 가방에 지가르데 큐브가 생겼어요'
    : `🟢 지가르데 셀을 낚았어요! 큐브에 셀 ${r.cells}개`));
  const n = r.note;
  if (n && n.title) {
    const note = el('div', 'lk-res-zyg');
    note.appendChild(el('div', 'lk-res-zyg-title', n.title));
    note.appendChild(el('p', 'lk-res-say', n.text || ''));
    card.appendChild(note);
    if (typeof n.art === 'function') {
      const me = ui;
      Promise.resolve().then(() => n.art()).then((url) => {
        if (!url || ui !== me || !card.isConnected) return;
        const img = el('img', 'lk-res-zyg-art');
        img.alt = '지가르데';
        img.src = url;
        note.insertBefore(img, note.firstChild);
      }).catch(() => {});
    }
  }
  const again = againBtn(box);
  card.appendChild(again);
  box.appendChild(card);
  box.hidden = false;
  const w = 160;
  const k = Math.min(2, window.devicePixelRatio || 1);
  cv.width = w * k; cv.height = w * k;
  cv.style.width = `${w}px`; cv.style.height = `${w}px`;
  const g = cv.getContext('2d');
  g.scale(k, k);
  drawCell(g, w / 2, w / 2, w * 0.7, { core, glow: true });
  again.focus();
}
/** 다른 창이 오늘 낚시 셀을 먼저 받았거나 큐브가 다 찼다 — 셀은 물속으로 (v371) */
function cellGone() {
  const box = q$('.lk-res');
  box.innerHTML = '';
  const card = el('div', 'lk-res-card');
  card.appendChild(el('div', 'lk-res-name', '🟢 앗, 반짝!'));
  card.appendChild(el('p', 'lk-res-say', '초록 셀이 반짝이더니 물속으로 쏙 사라졌어요.'));
  const again = againBtn(box);
  card.appendChild(again);
  box.appendChild(card);
  box.hidden = false;
  again.focus();
}
/** 🧸 줄을 잡은 친구 (v482) — 사진 · 아직 못 읽었으면 🧸 */
function drawFriend(c, img, x, y, tilt) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  if (img) { const h = 130; const w = h * (img.width / img.height || 0.8); c.drawImage(img, -w / 2, -h / 2, w, h); }
  else { c.font = '72px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🧸', 0, 0); }
  c.restore();
}
/** 🔮 신비한 생물 그리기 (v484) — 물빛 → 지나가는 그림자 → 찌 아래 어른거림 → 끌려오며 모습이 드러남 → 물 위 */
function drawMythUnder(ctx, now) {
  const my = ui.myth;
  const a = my.art;
  const g = ui.gclock;
  const st = ui.st;
  const v = ui.view;
  const o = { lite: ui.lite, still: ui.reduce };
  const fx = ui.float ? ui.float.x : spotX(ui.spot.m);
  const e = g - my.at;
  drawOmen(ctx, Math.min(720, fx), e / 1800, now, v.x0, v.x1, v.y1, o);
  const bob = ui.reduce ? 0 : Math.sin(now / 700) * 6;
  if (st === 'wait') {
    const k = (e - OMEN_MS) / PASS_MS;
    if (k <= 0 || k >= 1) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(v.x0, WATER_Y, v.x1 - v.x0, 600); ctx.clip();
    // 움직임 줄이기면 가로지르지 않고 그 자리에서 나타났다 사라진다 (Codex 356 P3)
    if (ui.reduce) drawMythShadow(ctx, a, fx, mythDeepY(a, fx), now, 0.72 * Math.sin(k * Math.PI), o);
    else drawMythShadow(ctx, a, v.x1 + a.L * 0.55 - k * (v.x1 - v.x0 + a.L * 1.1), mythDeepY(a, fx) + bob, now, 0.72, o);
    ctx.restore();
    return;
  }
  const lurk = { x: fx + a.L * 0.35, y: mythDeepY(a, fx) };
  if (st === 'nibble' || st === 'bite') {
    my.x = lurk.x; my.y = lurk.y;
    drawMythShadow(ctx, a, lurk.x, lurk.y + bob, now, Math.min(0.6, (e - OMEN_MS - PASS_MS) / 1500), o);
    if (st === 'bite' && ui.fish.greet) { // 작은 돌이 포물선으로
      const u = Math.min(1, (g - ui.biteAt) / 500);
      if (u < 1) { ctx.fillStyle = '#d9d2c4'; ctx.beginPath(); ctx.arc(fx + 230 * (1 - u), WATER_Y - Math.sin(u * Math.PI) * 120, 7, 0, Math.PI * 2); ctx.fill(); }
    }
    return;
  }
  // 끌려오는(다가오는) 자리 — 뜰채·물 위도 같은 셈으로 부드럽게 옮긴다
  let to = lurk;
  let show = 1;
  const total = STARS[ui.fish.star].fight;
  if (st === 'greet') { to = { x: lurk.x - ui.marks * 50, y: lurk.y - (ui.marks * (lurk.y - WATER_Y - a.H * 0.6)) / (total + 1) }; show = (ui.marks + 0.4) / total; } else if (st === 'fight') {
    const p = fishXY();
    to = mythFromMouth(a, p.x, p.y);
    show = (ui.marks + 0.4) / total;
  } else {
    const k = st === 'net' ? 1 - ui.netLeft / ui.netTotal : 1;
    const n = mythFromMouth(a, DOCK_X + 68 + (st === 'net' ? ui.netPos : 0.6) * 34, WATER_Y + 60);
    to = { x: n.x, y: n.y + (mythTopY(a) - n.y) * (st === 'net' ? k * 0.4 : 1) };
  }
  const s = ui.reduce ? 1 : st === 'scoop' ? 0.12 : 0.07;
  my.x += (to.x - my.x) * s;
  my.y += (to.y - my.y) * s;
  my.show = Math.min(1, (my.show || 0) + ((show > (my.show || 0) ? 1 : 0) * 0.012));
  const surge = st === 'fight' && ui.fs && ui.fs.surge > 0;
  const x = my.x + (surge && !ui.reduce ? Math.sin(now / 30) * 3 : 0);
  const y = my.y + bob;
  my.mouth = mythMouth(a, x, y);
  const amp = surge ? 1.8 : st === 'fight' ? 1.3 : 1;
  drawMyth(ctx, a, x, y, now, { ...o, amp });
  if (my.show < 1) drawMythShadow(ctx, a, x, y, now, 0.85 * (1 - my.show), { ...o, amp });
  if (st === 'scoop' || st === 'result') drawMythFoam(ctx, a, x, now, ui.reduce);
  if (surge) {
    ctx.fillStyle = '#ffb37a';
    ctx.font = 'bold 30px "Do Hyeon", sans-serif';
    ctx.fillText('!!', my.mouth.x - 8, my.mouth.y - 40);
  }
}
function resetFish() {
  ui.st = 'ready';
  ui.fish = null;
  ui.friend = null;
  ui.myth = null;
  ui.fs = null;
  ui.float = null;
  ui.shadows = [];
  q$('.lk-dist').hidden = true;
  q$('.lk-gauge').hidden = true;
  setBtn('🎣 던지기');
  syncGear(); // 던지는 동안 다른 창에서 산 채비·늦게 온 가게 바꿈을 이제 (Codex 172차)
}
function dayEnd() {
  ui.st = 'end';
  saveTime(true);
  q$('.lk-card').hidden = true;
  const box = q$('.lk-res');
  box.innerHTML = '';
  const card = el('div', 'lk-res-card is-end');
  card.appendChild(el('div', 'lk-res-name', '🌇 해가 졌어요'));
  card.appendChild(el('p', 'lk-res-say', '오늘 낚시는 여기까지! 내일 또 와요.'));
  if (ui.caught.length) {
    const list = el('ul', 'lk-end-list');
    for (const f of ui.caught) list.appendChild(el('li', '', f.myth ? `🔮 ${mythById(f.myth).ko} 📸` : f.friend ? `🧸 ${f.ko}` : f.cell ? (f.core ? '🔴 지가르데 코어' : '🟢 지가르데 셀') : `${speciesOf(f.key).ko} ${f.cm.toFixed(1)}cm${speciesOf(f.key).photo ? ' 📸' : ''}`));
    card.appendChild(list);
  }
  // 🚢 낚시는 끝나도 공사는 할 수 있다 (v498 — 낚시 시간과 따로)
  let work = false;
  try { work = typeof ui.host.yardOk === 'function' && !!ui.host.yardOk(); } catch { work = false; }
  if (work) {
    const y = el('button', 'lk-res-btn is-yard', '🔨 조선소 들르기');
    y.type = 'button';
    y.addEventListener('click', () => { const go = ui && ui.host.yardEnd; closeLake(); if (go) go(); });
    card.appendChild(y);
  }
  const home = el('button', 'lk-res-btn', '🏠 집으로');
  home.type = 'button';
  home.addEventListener('click', () => closeLake());
  card.appendChild(home);
  box.appendChild(card);
  box.hidden = false;
  setBtn('🌇', 'is-wait');
}

// ───────────── 물속 그림자 · 물방울 ─────────────

function addShadow(big) {
  const x = ui.float ? ui.float.x : spotX(ui.spot.m);
  const fish = rollFish(ui.spot, ui.chum, ui.streak, Math.random, tiltNow());
  ui.shadows.push({ key: fish.key, L: Math.max(28, Math.min(130, fish.cm * 1.5)), x: x + (Math.random() < 0.5 ? -1 : 1) * (140 + Math.random() * 80), y: hookY() + (Math.random() - 0.5) * 60, ph: Math.random() * 6, big });
  if (ui.shadows.length > 4) ui.shadows.shift();
}
function hookY() {
  const x = ui.float ? ui.float.x : spotX(ui.spot.m);
  return Math.min(bottomY(x) - 46, WATER_Y + 80 + ui.spot.m * 7);
}
function ring(x, big) {
  ui.rings.push({ x, at: performance.now(), big });
  if (ui.rings.length > 8) ui.rings.shift();
}
function splash(x, y, n) {
  const now = performance.now();
  for (let i = 0; i < n; i++) ui.drops.push({ x, y, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 120, at: now });
  if (ui.drops.length > 40) ui.drops.splice(0, ui.drops.length - 40);
}
/** 걸린 물고기 자리 (사투·뜰채) */
function fishXY() {
  if (ui.st === 'net' || ui.st === 'scoop' || ui.st === 'result') {
    const x = DOCK_X + 68 + (ui.netPosDraw === undefined ? FIGHT.netM : ui.netPosDraw) * 34;
    return { x, y: WATER_Y + 26 };
  }
  const s = ui.fs;
  const k = s ? Math.min(1, Math.max(0, (s.dist - FIGHT.netM) / Math.max(1, s.start - FIGHT.netM))) : 1;
  const x = Math.min(990, spotX(s ? s.dist : ui.spot.m));
  return { x, y: WATER_Y + 36 + k * (hookY() - WATER_Y - 36) };
}

// ───────────── 고리 ─────────────

function fit(cv) {
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.max(1, Math.round(r.width));
  const H = Math.max(1, Math.round(r.height));
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  const s = Math.min(W / SCENE_W, H / SCENE_H);
  const ox = (W - SCENE_W * s) / 2;
  const oy = (H - SCENE_H * s) / 2;
  ui.view = { dpr, s, ox, oy, x0: -ox / s, x1: (W - ox) / s, y0: -oy / s, y1: (H - oy) / s };
  ui.bg = document.createElement('canvas');
  ui.bg.width = cv.width;
  ui.bg.height = cv.height;
  ui.sailBg = null; // ⚓ 출항 장면 바탕도 새 크기로 (v386)
  ui.sized = true;
  ui.skyStep = -1;
}
/**
 * ⚓ 출항 장면 한 장 (v386) — 바다 방파제 풍경(한 번 그려 둠) 위로 낚싯배가 오른쪽 먼 바다로 · 뱃머리 흰 물결 · 끝 무렵 어두워졌다 배 장면으로
 */
function drawSail(ctx, now) {
  const v = ui.view;
  if (!ui.sailBg) {
    ui.sailBg = document.createElement('canvas');
    ui.sailBg.width = ui.bg.width;
    ui.sailBg.height = ui.bg.height;
    const g = ui.sailBg.getContext('2d');
    g.setTransform(v.dpr * v.s, 0, 0, v.dpr * v.s, v.dpr * v.ox, v.dpr * v.oy);
    const total = (dayLeftSec(0, ui.host.dayMin, ui.host.bonusMin) || 1200) * 1000;
    paintStatic(g, Math.min(1, ui.used / total), v.x0, v.x1, v.y0, v.y1, ui.wx, 'sea');
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(ui.sailBg, 0, 0);
  ctx.setTransform(v.dpr * v.s, 0, 0, v.dpr * v.s, v.dpr * v.ox, v.dpr * v.oy);
  drawWaterFx(ctx, now, false, ui.lite, v.x0, v.x1, ui.wx, 'sea');
  const k = Math.min(1, (now - ui.sail.at) / SAIL_MS);
  const e = k * k * (3 - 2 * k);
  const x = 320 + e * 900;
  const y = WATER_Y + 4 + Math.sin(now / 220) * 2.5;
  // 뱃머리 물결 · 뒤로 남는 흰 줄
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 160 - i * 46, WATER_Y + 6 + i * 2); ctx.lineTo(x - 196 - i * 46, WATER_Y + 9 + i * 2); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.beginPath(); ctx.ellipse(x + 2, WATER_Y + 3, 14, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  if (ui.place === 'islet') drawAfloat(ctx, 'tour', x - 138, y, 0.6);
  else if (ui.place === 'ocean') drawAfloat(ctx, 'cargo', x - 148, y, 0.62);
  else drawBoat(ctx, x, y, 1.1);
  if (k > 0.8) { ctx.fillStyle = `rgba(10,30,50,${((k - 0.8) / 0.2) * 0.6})`; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); }
}
function paintBg() {
  const v = ui.view;
  const total = (dayLeftSec(0, ui.host.dayMin, ui.host.bonusMin) || 1200) * 1000;
  const t = Math.min(1, ui.used / total);
  const step = Math.round(t * 100);
  if (step === ui.skyStep) return;
  ui.skyStep = step;
  const g = ui.bg.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, ui.bg.width, ui.bg.height);
  g.setTransform(v.dpr * v.s, 0, 0, v.dpr * v.s, v.dpr * v.ox, v.dpr * v.oy);
  paintStatic(g, step / 100, v.x0, v.x1, v.y0, v.y1, ui.wx, ui.place);
}

function loop(now) {
  if (!ui) return;
  const me = ui;
  ui.raf = requestAnimationFrame(loop);
  if (document.hidden || ui.covered) { ui.last = 0; return; } // 🐠 아쿠아리움이 덮은 동안은 낚시터를 안 그린다 — 두 장면을 함께 그리지 않게 (Codex 201차)
  const dt = ui.last ? Math.min(100, now - ui.last) : 16;
  // 느린 기기 — 프레임이 길면 한 장 걸러 그리고 햇살을 끈다
  ui.frameEma = ui.frameEma * 0.92 + dt * 0.08;
  if (ui.frameEma > 26) ui.slowFor += dt; else ui.slowFor = Math.max(0, ui.slowFor - dt);
  if (!ui.lite && ui.slowFor > 2000) ui.lite = true;
  if (ui.lite && (ui.skip = !ui.skip)) return;
  ui.last = now;
  // 하루 시간 (진짜 시계) — 📖 도감·🎒 채비 가게를 보는 동안은 안 셈
  if (!ui.dexOpen && !ui.shopOpen && !ui.padOpen) ui.used += activeStep(dt, now - ui.touchAt, !document.hidden); // ✍️ 숫자판을 쓰는 동안도 안 감 (v418)
  saveTime(false);
  // 📖 도감 단추 — 던지기 전(ready)에만
  const canDex = ui.st === 'ready' && !ui.busy && !ui.paused && typeof ui.host.dexRows === 'function';
  if (canDex !== ui.dexShown) { ui.dexShown = canDex; q$('.lk-dexbtn').hidden = !canDex; }
  // 🗺️ 물가 · 🎒 채비 · 🐛 미끼 칩 — 같은 때에만 (v368)
  const menu = canMenu();
  const baits = menu ? baitsOwned() : [];
  const mk = `${menu ? 1 : 0}|${baits.length > 1 ? ui.pick.bait : ''}`;
  if (mk !== ui.menuShown) {
    ui.menuShown = mk;
    q$('.lk-mapbtn').hidden = !menu || typeof ui.host.onPick !== 'function';
    q$('.lk-gearbtn').hidden = !menu || typeof ui.host.gear !== 'function';
    q$('.lk-aqbtn').hidden = !menu || typeof ui.host.aqua !== 'function';
    const bc = q$('.lk-bait');
    bc.hidden = baits.length < 2;
    if (!bc.hidden) { bc.textContent = baitName(ui.pick.bait); bc.setAttribute('aria-label', `미끼 바꾸기 — 지금 ${baitName(ui.pick.bait)}`); }
    if (!menu) hidePlaces();
  }
  // 게임 시계
  if (!ui.paused) {
    ui.gclock += dt;
    runTimers();
    if (ui !== me) return;
    if (ui.st === 'fight' && !ui.busy) {
      const { s, ev } = fightStep(ui.fs, dt / 1000, ui.hold);
      ui.fs = s;
      if (ui.hold && (ui.reelTick += dt) > 90) { ui.reelTick = 0; try { sfx.reel(); } catch { /* 무시 */ } }
      if (ev === 'drag') { try { sfx.drag(); } catch { /* 무시 */ } if (!ui.dragTold) { ui.dragTold = true; toast('지이익 — 드랙이 풀렸어요! 「!!」 땐 손을 떼요', 2400); } }
      if (ev === 'mark') onMark();
      else if (ev === 'net') toNet();
    }
  }
  if (ui.sail && now - ui.sail.at >= SAIL_MS) endSail(); // ⚓ 출항이 끝나면 배 장면 (v386)
  if (!ui.sized) fit(q$('.lk-cv'));
  paintBg();
  draw(now);
}

function draw(now) {
  const cv = q$('.lk-cv');
  const ctx = cv.getContext('2d');
  const v = ui.view;
  if (ui.sail) { drawSail(ctx, now); return; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(ui.bg, 0, 0);
  ctx.setTransform(v.dpr * v.s, 0, 0, v.dpr * v.s, v.dpr * v.ox, v.dpr * v.oy);
  drawWaterFx(ctx, now, ui.reduce, ui.lite, v.x0, v.x1, ui.wx, ui.place);
  const g = ui.gclock;
  const st = ui.st;
  if (ui.myth) drawMythUnder(ctx, now); // 🔮 (v484)
  // 물속 그림자 (기다리는 동안)
  if (st === 'wait' || st === 'nibble' || st === 'bite' || st === 'cast') {
    const hx = ui.float ? ui.float.x : 0;
    const hy = hookY();
    ui.shadows.forEach((sh, i) => {
      // 밑밥 정답이면 찌 아래로 다가온다
      const pull = st === 'wait' ? (sh.big ? 0.035 : 0.012) : st === 'nibble' || st === 'bite' ? 0.05 : 0;
      sh.x += (hx + (i % 2 ? 26 : -26) - sh.x) * pull * (ui.paused ? 0.2 : 1);
      const y = sh.y + Math.sin(g / 700 + sh.ph) * 6;
      drawFish(ctx, sh.key, sh.x, y, sh.L, { shadow: 'rgba(4,26,32,.5)', flip: sh.x < hx, wag: Math.sin(g / 180 + sh.ph) * 0.25 });
    });
  }
  // 걸린 물고기
  if (ui.fish && !ui.myth && (st === 'fight' || st === 'net' || st === 'scoop' || st === 'bite')) {
    const goal = st === 'net' || st === 'scoop' ? ui.netPos : null;
    ui.netPosDraw = goal === null ? FIGHT.netM : (ui.netPosDraw === undefined ? FIGHT.netM : ui.netPosDraw + (goal - ui.netPosDraw) * 0.08);
    let { x, y } = st === 'bite' ? { x: ui.float.x, y: hookY() } : fishXY();
    const L = Math.max(30, Math.min(170, ui.fish.cm * 1.7));
    const surge = st === 'fight' && ui.fs && ui.fs.surge > 0;
    if (surge) { x += Math.sin(now / 30) * 3; }
    if (st === 'scoop') y -= Math.min(1, (g - ui.scoopAt) / 900) * 60;
    // 💨 먹물 — 오답 뒤 1.4초 동안 퍼지며 옅어짐 (v386 · 움직임 줄이기면 퍼지지 않고 잠깐)
    if (ui.ink) {
      const ik = (now - ui.ink.at) / 1400;
      if (ik >= 1 || st !== 'fight') ui.ink = null;
      else drawInk(ctx, ui.ink.x, ui.ink.y, 70, ui.reduce ? 0.3 : ik);
    }
    if (ui.fish.friend) drawFriend(ctx, ui.friend && ui.friend.img, x, y, Math.sin(now / (surge ? 60 : 220)) * (surge ? 0.22 : 0.1)); // 🧸 v482
    else if (ui.fish.cell) drawCell(ctx, x, y, L * 0.8, { wob: Math.sin(now / (surge ? 60 : 200)) * (surge ? 0.3 : 0.12), glow: !ui.lite }); // 🟢 v371
    else drawFish(ctx, ui.fish.key, x, y, L, { flip: true, wag: Math.sin(now / (surge ? 60 : 160)) * (surge ? 0.4 : 0.2), pitch: st === 'fight' ? -0.12 : 0, lite: ui.lite }); // 느린 기기면 무늬·빨판·마디를 줄임 (Codex 189차)
    if (surge) {
      ctx.fillStyle = '#ffb37a';
      ctx.font = 'bold 30px "Do Hyeon", sans-serif';
      ctx.fillText('!!', x - 8, y - L * 0.3 - 10);
    }
  }
  // 사람 · 파트너
  const jump = Math.max(0, 1 - (now - ui.palJump) / 600);
  if (ui.me) ctx.drawImage(ui.me, ME.x, ME.y, ME.w, ME.h);
  if (ui.pal) ctx.drawImage(ui.pal, PAL.x, PAL.y - Math.sin(jump * Math.PI) * 22 + Math.sin(now / 600) * 1.5, PAL.s, PAL.s);
  // 뜰채
  if (!ui.myth && (st === 'net' || st === 'scoop')) drawNet(ctx, HAND.x + 10, HAND.y + 10, st === 'scoop' ? Math.max(0, 1 - (g - ui.scoopAt) / 900) : 0.75);
  // 낚싯대 · 줄 · 찌
  const f = ui.float;
  const mythLine = !!ui.myth && !ui.fish.greet && (st === 'fight' || st === 'net' || (st === 'scoop' && g - ui.scoopAt < 500)); // 🔮 물 위로 올라오면 줄을 놓는다
  const lined = ui.myth ? mythLine : st === 'fight' || st === 'net' || st === 'scoop';
  let target = { x: 600, y: WATER_Y };
  let ten = 15;
  if (f && f.fly) {
    const k = Math.min(1, (now - f.fly.at) / f.fly.dur);
    target = { x: HAND.x + 170 + (f.fly.tx - HAND.x - 170) * k, y: 24 + (WATER_Y - 24) * k - Math.sin(k * Math.PI) * 120 };
  } else if (f && (st === 'wait' || st === 'nibble' || st === 'bite')) target = { x: f.x, y: WATER_Y };
  else if (mythLine) { target = ui.myth.mouth || fishXY(); ten = st === 'fight' && ui.fs ? ui.fs.ten : 40; } else if (!ui.myth && (st === 'fight' || st === 'net' || st === 'scoop')) { target = fishXY(); ten = ui.fs ? ui.fs.ten : 30; }
  const tip = drawRod(ctx, HAND.x, HAND.y, target.x, target.y, st === 'fight' ? ten / 100 : 0.05, rodColor());
  if ((f && !(ui.myth && (st === 'scoop' || st === 'result'))) || lined) {
    if (lined) {
      drawLine(ctx, tip.x, tip.y, target.x - (ui.myth ? 0 : 10), target.y, ten);
    } else {
      drawLine(ctx, tip.x, tip.y, target.x, target.y - 30, 15);
      if (!f.fly) {
        // 찌 아래 목줄 · 미끼
        const hy = hookY();
        ctx.strokeStyle = 'rgba(230,240,240,.45)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(f.x, WATER_Y + 4); ctx.lineTo(f.x, hy); ctx.stroke();
        ctx.fillStyle = '#d98a5c';
        ctx.beginPath(); ctx.arc(f.x, hy + 3, 3.5, 0, Math.PI * 2); ctx.fill();
        const tw = f.twitch && g - f.twitch < 180 ? 0.35 : 0;
        drawFloat(ctx, f.x, Math.max(f.sink || 0, tw), now, ui.reduce, glowNow());
      } else {
        // 날아가는 찌
        ctx.fillStyle = '#e8481a';
        ctx.beginPath(); ctx.arc(target.x, target.y - 30, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  drawRings(ctx, ui.rings, now);
  drawDrops(ctx, ui.drops, now);
  if (ui.wx === 'rain' && !ui.lite) drawRain(ctx, now, ui.reduce, v.x0, v.x1, v.y0); // 🌧️ 느린 기기면 빗줄기는 끈다
  // 장력 · 거리 글
  if (st === 'fight' && ui.fs) {
    const fill = q$('.lk-g-fill');
    const k = Math.min(1, ui.fs.ten / 100);
    fill.style.strokeDasharray = `${(k * 301.6).toFixed(1)} 400`;
    fill.setAttribute('class', `lk-g-fill${k > 0.85 ? ' is-red' : k > 0.6 ? ' is-amber' : ''}${ui.fs.surge > 0 ? ' is-surge' : ''}`);
    q$('.lk-dist').textContent = `남은 거리 ${Math.max(0, ui.fs.dist - FIGHT.netM).toFixed(1)}m`;
  } else if (st === 'net' && !ui.myth) q$('.lk-dist').textContent = `뜰채까지 ${Math.max(0, ui.netPosDraw).toFixed(1)}m`;
}
