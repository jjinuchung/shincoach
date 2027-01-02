// IndexedDB 저장소: 영상(Blob) + 자막 텍스트 + 진행 상태
// items 스토어: 메타데이터(제목, 자막, 진행) / blobs 스토어: 영상 Blob (목록 조회 시 무거운 Blob을 안 읽기 위해 분리)

import { activeEgg, eggRule, eggSeenRule } from './egg.js'; // 🥚 알 규칙 (순수) — egg.js는 아무것도 import하지 않는다 (순환 없음)
import { normThrows, SUN_DAY_LISTS } from './mathprog.js'; // 🎯 던지기 카운터 정규화 · ☀️ 시작·완주 기록 칸(v331) (mathprog·그 아래 모듈은 db를 import하지 않는다 — 순환 없음)
import { sunPrizeNorm } from './mathprog.js'; // ☀️ 묶음 병합 — 기록마다 v420 이하 몫을 받음으로 읽기 (v421 Codex 224차)
import { mergeReviewFirst } from './mathchal.js'; // 🔍 🎯 까닭 고르기 첫 선택 합치기 (v252) — mathchal.js는 아무것도 import하지 않는다
import { mergePuzzle, puzzleOf } from './mathpuzzle.js'; // 🧩 수학 퍼즐 기록 (v296) — mathpuzzle.js도 아무것도 import하지 않는다
import { mergeDetect, detectOf } from './detective.js'; // 🕵️ 나옹의 숙제 기록 (v299) — detective.js도 아무것도 import하지 않는다
import { canEvolve, capReason, evoAt, haveOf, lvOf, nextCost, candyCount, candyOf, candyCost } from './evolve.js'; // 🧬 레벨업·진화 규칙 (순수) — evolve.js도 아무것도 import하지 않는다
import { SHINY_USES, SHINY_CHARGE, PARCEL_COIN, parcelOf, parcelGot, itemById, MEGASTONE, STONE_ENGLISH, videoOwed } from './items.js'; // 🌈 이로치 스톤 3회 · 📦 구호품 — items.js는 ztera.js(아무것도 import하지 않음)만 부른다 (순환 없음)
import { marketOpen, fusionId, parseFusionId, fusionHeld, cleanName, mergeFusions, copyFusions, FUSION_COST } from './fusion.js'; // 🔀 퓨전 규칙 (순수, import 없음)
import { tradeCheck, tradersFor, mergeTrades, copyTrades } from './trade.js'; // 🤝 교환 상인 규칙 (순수 — fusion·evolve만 import)
import { sellCheck, saleKey, mergeSales, copySales } from './sell.js'; // 💰 5일장 팔기 규칙 (순수 — fusion·evolve·items만 import)
import { ROCKET, rocketGapOk, stealables, hideout, rocketStep, copyRocketCur, mergeRocketDone } from './rocket.js'; // 🚀 로켓단 습격 규칙 (순수 — evolve만 import)
import { restCount } from './rest.js'; // 💊 💤 카운터 읽기 (순수 — house·evolve만 import)
import { firstDueOf } from './review.js'; // 🔁 둘 다 복습 전인 문장의 첫 차례 (v391 — review·sounds는 db를 import하지 않는다)
import { mergeMiss, missOf, mergeDone, throwsOf, mergeThrows, qMissOf, mergeQMiss, readsOf, mergeReads, KOR_DAY_SUMS, KOR_DAY_LISTS } from './korean.js'; // 📚 국어 잘못 읽기 횟수 · 📈 읽기 날마다 합계 칸(v314) (순수, import 없음)
import { wordsOf, mergeWords, wordDaysOf, mergeWordDays } from './korwords.js'; // 🔤 국어 낱말 칸·보상 받은 날 (순수, korean.js만 import)
import { mergeBall } from './korwords.js'; // 🎯 🔤·🧩·🖊️ 판 기회 기록 병합 (v422)
import { lettersOf, mergeLetters } from './letters.js'; // 📮 포켓몬 편지 장부 (v351 — 순수, korean.js만 import)
import { zygOf, mergeZyg } from './zygarde.js'; // 🟢 지가르데 큐브 장부 (v352 — 순수, korean.js만 import)
import { spellSeenOf, mergeSpellSeen } from './spell.js'; // 🔤 철자 노트 — 틀린 수 기록 (v356 · 순수, korean·korwords만 import)
import { writesOf, mergeWrites, reasonThrowsFix } from './korwrite.js'; // ✍️ 국어 서술형 글·답장·보상 한도 (순수, korean.js만 import) · 💡 내 이유 🎯 맞추기 (v355)
import { mergePuzzles, PUZZLE_DAY_LISTS, ONE_DAY_LISTS } from './korpuzzle.js'; // 🧩 국어 퍼즐 칸 병합 · 판 기록 칸(v315) · 글 끝 퍼즐 하나 기록 칸(v331) (순수 — korean·korwords만 import)
import { copyAvatar, mergeAvatar } from './avatar.js'; // 🧑 진우 캐릭터 복사·병합 (순수 — house만 import)
import { copyPlay, mergePlay } from './homeplay.js'; // 🎮 일상 행동 💗·놀이 날 복사·병합 (순수 — house·avatar·evolve·korean만 import)
import { copyPhotos, mergePhotos } from './photo.js'; // 📸 액자 사진 복사·병합 (v384 · 순수 — house·avatar만 import)
import { copyGuest, mergeGuest } from './guest.js'; // 🐾 손님 포켓몬 복사·병합 (v385 · 순수 — montypes·evolve·house·avatar·homeplay·korean만 import)
import { copyCook, mergeCook } from './cook.js'; // 🍳 요리책·💗 날 복사·병합 (v452 · 순수 — food·montypes·house·homeplay·korean만 import)
import { copyBday, mergeBday } from './bday.js'; // 🎂 생일 파티 본 때·고른 선물 복사·병합 (v453 · 순수 — house만 import)
import { copyIsle, mergeIsle } from './isle.js'; // 🏝️ 섬 탐험 조개·동굴·자리·고르기·동료 복사·병합 (v456 · 순수 — korean·evolve·montypes만 import)
import { copyWx, mergeWx } from './wx.js'; // ❄️🌧️ 날씨 이벤트 이벤트 날·받은 옷 복사·병합 (v462 · 순수 — fire만 import)
import { copyHall, mergeHall, hallOf, HALL_COINS } from './hall.js'; // 🏆 명예의 전당 본 때·고른 친구·기념사진 복사·병합 (v490 · 순수 — house·avatar만 import)
import { copyStock } from './stock.js'; // 🏦 포켓몬 증권시장 복사 (순수 — 아무것도 import하지 않는다, v319)
import { matchedOf, mergeMatched } from './kormatch.js'; // 🔤 국어 낱말 이어 주기 — 이은 낱말 (v329)
import { dripOf, mergeDrip } from './kordrip.js'; // 📦 새 국어 글 하루 두 편 — 묶음 시작 날 (순수 — 아무것도 import하지 않는다, v320)
import { copyAqua, mergeAqua } from './aquarium.js'; // 🐠 진우 아쿠아리움 놓은 자리 복사·병합 (v399 — 순수)
import { copyTour, mergeTour } from './aquatour.js'; // 🎟️ 아쿠아리움 손님 맞이 복사·병합 (v401 — 순수)
import { milesOf, mergeMiles } from './mileage.js'; // 💳 마일리지로 판 날 기록 (v495 — 순수)
import { copyPiano, mergePiano, PIANO_DAILY } from './piano.js'; // 🎹 음악 과목 복사·병합·하루 칸 (v402 — 순수)
import { copyEnTest, mergeEnTest, mergeEnThrow, EN_TEST_DAILY } from './entest.js'; // 🎬 영어 영상 시험 칸·🎯 영어 잡기 장부 복사·병합·하루 칸 (v430 — 순수, grammar·korean만 import)
import { YARD_DAILY } from './shipyard.js'; // 🚢 조선소 하루 칸 (v498 — 순수, fishing만 import)
import { copyLake, mergeLake } from './fishing.js'; // 🎣 학습 낚시터 도감·하루 💰 복사·병합 (v366 — 순수, 아무것도 import하지 않음)
import { SSOK_DAILY, SSOK_DAY_LISTS } from './ssokworld.js'; // 🌀 쏙쏙 여섯 땅 하루 칸 (v440 — 순수, 아무것도 import하지 않음)
import { teraTypeOf, teraCost, teraDefault, TERA_FIXED, TERA_SHARD_ID } from './tera.js'; // 💎 테라스탈타입 바꾸기 규칙 (순수 — journey·montypes만, db를 안 부른다)
import { TYPES as TERA_TYPES } from './journey.js'; // 💎 18타입 (진화 때 이어받을 값 확인)
import { copyFilm, mergeFilm } from './film.js'; // 🎬 영화 감상문 칸 복사·병합 (v485 — 순수, entest·feedback만 import)
import { BATTLE_DAILY } from './ztera.js'; // ⚔️ 배틀 하루 칸 — 끝까지 한 판·이김·특별한 힘·맞힌 턴 없이 이긴 판 (Z 판 — 순수, 아무것도 import하지 않음)
import { GAME_DAY_LISTS } from './gameday.js'; // 🎮 게임별 판 수 하루 칸 (v444 — 순수, 아무것도 import하지 않음)
import { healMoveHouse } from './moveday.js'; // 🚚 이사를 끝낸 기록과 가방이 갈라지면 집 선물만 되찾기 (v397 — 순수)
import { copyJourney, mergeJourney } from './journey.js'; // 🎒 포켓몬 대여행 복사·병합 (v341 — 순수, evolve·items·montypes만 import)
import { pickGhost, readGhosts, writeGhosts, addGhosts, dropGhost } from './ghosts.js'; // 👻 되살린 백업의 영상 자리 (v361 — 순수·localStorage, import 없음)
import { knownOf, mergeKnown, seenOf, mergeSeen, gMissOf, mergeGMiss, diagOf, mergeDiag, giftOf, mergeGift, videoSeenOf, mergeVideoSeen } from './grammar.js'; // 📝 영어 문법 기록 (v348 — 순수, korean·korwords만 import · v350 🎬 낸 영상 문제)
const DB_NAME = 'shincoach';
const DB_VERSION = 13; // v498 13 — 옛 v497 창이 🚢 배 키우기(fishing.ship — 넘어간 문제 수·그날 공사)를 지워 배가 되돌아가지 않게 · v495 12 — 옛 v494 창이 🟪 그날 받은 음악스톤(piano.days.st·st0)을 지워 또 받지 못하게 · v484 11 — 옛 v483 창이 🔮 만난 신비한 생물(fishing.myths)을 지워 같은 날 또 받지 못하게 · v483 10 — 옛 v482 창이 🌀 태풍 섬 기록(isle의 t_ 자리·조개·일)을 지우지 못하게 · v482 9 — 옛 v481 창이 🧸 만난 친구(fishing.pals)를 지우지 못하게 · v429 5 — 옛 창이 음악 잡기 장부를 지우지 못하게 · v471 6 — 옛 v470 창이 🍱 보관함·📖 요리책의 새 재료·요리를 지우지 못하게(Codex 325 P2 · 아버님 12-21 「판 번호 올리기」) · v477 7 — 옛 v476 창이 🎯 대물 받은 날(fishing.bigDay)을 지워 같은 날 또 받지 못하게(Codex 346 P2-2 · 아버님 12-22 「그래 진행해」) · v480 8 — 옛 v479 창이 12개 넘게 보관한 🍱 요리를 잘라 버리지 못하게 · 판 번호만 · 스토어 변화 없음(옛 창은 onversionchange로 닫힘)

// 학습 기록 스토어 (v2에서 추가)
//  sentenceStats: 문장별 누적 { key: "<itemId>|<start×10>", itemId, start, en, ko, plays, listens, done, seconds,
//                 speakAttempts, speakPass, speakFail, speakSkipped, bestRatio, lastRatio, lastAt, puzzles, puzzleSolved, puzzleWrong,
//                 speakSkipBtn(⏭ 직접 넘김) · speakGaveUp(3번 해 보고 넘어감) · said(🎤 말해 본 문장) · v(2 = v253 규칙으로 적은 줄) }
//  sessions:      앱을 열고 닫은 단위 { id, itemId, title, startedAt, endedAt, seconds, sentences, firstIdx, lastIdx, speakAttempts, speakPass, puzzles, puzzleSolved }
//  daily:         날짜별 { date: "YYYY-MM-DD", doneKeys: [문장 key...], seconds, speakAttempts, speakPass, puzzles, puzzleSolved, goalRewarded, hpMissed,
//                          mathTime/enTime(⏳ 과목 화면에 머문 초), mathBonus/enBonus(🔒 부모가 더 준 초), mathExt/enExt(⏳ 쓴 연장권 수) }
//  vocabViews:    아이가 단어 패널에서 본 단어 { word, meaning, kind, views, taps, lastAt, sentence }
// characters (v3): 🎮 퍼즐 캐릭터 그림 { id, ko, en, blob, savedAt } — 인터넷에서 받아 기기에만 보관 (백업에 포함 안 함)
//  profile (v4):  ⚡ 아이 프로필 { id: 'me', xp, caught: { 포켓몬id: 마릿수 }, throws, catches,
//                 coins, coinsEarned, items: { 아이템id: 개수 }, mons: { 포켓몬id: { gear, dye, hp, losses } }, partner, updatedAt } — 백업에 포함
const STAT_STORES = ['sentenceStats', 'sessions', 'daily', 'vocabViews', 'profile'];

let dbPromise = null;

/**
 * 저장소 연결 — 약속 하나를 돌려 쓴다.
 * 열기가 실패하거나(onerror) 연결이 저절로 끊기면(onclose — 브라우저가 닫음) 약속을 비워 **다음 호출이 다시 연다** (v443 · 11-26 점검).
 * 예전엔 그 거절·닫힌 연결을 앱을 다시 켤 때까지 돌려줘, 그 창은 아무것도 저장하지 못했다(화면에는 💰·포켓몬이 늘어 보이다가 닫을 때 사라진다 ·
 * 앱으로 돌아올 때의 reloadProfile도 같은 약속이라 못 고쳤다). 다시 열리면 미뤄 둔 저장(프로필 증분·문장 기록·⏳ 초)은 다음 flush가 싣는다.
 * 비우는 것은 **내가 만든 약속일 때만**(mine) — 늦게 온 닫힘 알림이 그새 새로 연 연결을 지우지 않게.
 */
function openDb() {
  if (dbPromise) return dbPromise;
  const mine = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('items')) {
        const items = db.createObjectStore('items', { keyPath: 'id' });
        items.createIndex('createdAt', 'createdAt');
      }
      if (!db.objectStoreNames.contains('blobs')) {
        db.createObjectStore('blobs', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('sentenceStats')) {
        const st = db.createObjectStore('sentenceStats', { keyPath: 'key' });
        st.createIndex('itemId', 'itemId');
      }
      if (!db.objectStoreNames.contains('sessions')) {
        const ss = db.createObjectStore('sessions', { keyPath: 'id' });
        ss.createIndex('startedAt', 'startedAt');
      }
      if (!db.objectStoreNames.contains('daily')) {
        db.createObjectStore('daily', { keyPath: 'date' });
      }
      if (!db.objectStoreNames.contains('vocabViews')) {
        db.createObjectStore('vocabViews', { keyPath: 'word' });
      }
      if (!db.objectStoreNames.contains('characters')) {
        db.createObjectStore('characters', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('profile')) {
        db.createObjectStore('profile', { keyPath: 'id' });
      }
    };
    // 다른 탭/옛 버전 앱이 DB를 잡고 있으면 업그레이드가 대기 상태에 빠짐 → 사용자에게 안내
    req.onblocked = () => {
      window.dispatchEvent(new CustomEvent('shincoach:dbblocked'));
    };
    req.onsuccess = () => {
      const db = req.result;
      // 새 버전 앱이 열리면 이 연결은 스스로 닫아서 업그레이드를 막지 않음
      db.onversionchange = () => { db.close(); dbPromise = null; window.dispatchEvent(new CustomEvent('shincoach:dbversionchange')); };
      // 연결이 저절로 끊김(db.close()를 부른 것이 아니라 브라우저가 닫음) → 다음 호출이 다시 연다
      db.onclose = () => { if (dbPromise === mine) dbPromise = null; };
      resolve(db);
    };
    req.onerror = () => { if (dbPromise === mine) dbPromise = null; reject(req.error); };
  });
  dbPromise = mine;
  // indexedDB.open()이 그 자리에서 던질 때도(SecurityError 등 — onerror를 안 거친다) 거절을 붙들지 않는다 (Codex 252차 #4)
  mine.catch(() => { if (dbPromise === mine) dbPromise = null; });
  return mine;
}

/** 트랜잭션 요청을 Promise로 감싸기 */
function promisify(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * 새 콘텐츠 저장
 * @param {{title:string, videoFile:File, enText:string, koText:string, duration?:number, thumb?:string}} data
 * @returns {Promise<string>} id
 */
export async function addItem({ title, videoFile, enText, koText = '', duration = 0, thumb = '' }) {
  const db = await openDb();
  // 👻 되살린 백업에 같은 영상(파일 이름 → 제목)의 자리가 있으면 그 id를 다시 쓴다 — 문장 기록·🔁 복습·🏁 영상 보상 기록이 그 id에 붙어 있다 (v361)
  //    그 id의 영상이 이미 있으면(다른 창이 먼저 넣음) 새 id로
  const ghost = pickGhost(readGhosts(), videoFile.name, title);
  const busy = ghost ? await promisify(db.transaction('items', 'readonly').objectStore('items').get(ghost.id)) : null;
  const g = ghost && !busy ? ghost : null;
  const id = g ? g.id : makeId();
  const item = {
    id,
    title,
    videoName: videoFile.name,
    videoType: videoFile.type || 'video/mp4',
    videoSize: videoFile.size,
    duration,
    thumb,
    enText,
    koText,
    lastCue: g ? g.lastCue : 0,
    createdAt: g && g.createdAt ? g.createdAt : Date.now(), // 넣은 차례도 그대로
    updatedAt: Date.now(),
    ...(g && typeof g.noReview === 'boolean' ? { noReview: g.noReview } : {}),
  };
  const tx = db.transaction(['items', 'blobs'], 'readwrite');
  tx.objectStore('items').put(item);
  tx.objectStore('blobs').put({ id, blob: videoFile });
  await txDone(tx);
  if (ghost) dropGhost(ghost.id); // 쓴 자리(또는 이미 영상이 있는 자리)는 뺀다
  return id;
}

/**
 * 전체 목록 (최신순, Blob 제외)
 *
 * ★ getAll을 쓰지 말 것 — 레코드 하나만 깨져도 요청 전체가 실패한다.
 * Chrome은 64KB가 넘는 값을 IndexedDB 옆 파일로 빼 두는데(items 레코드는 자막 전문이 들어 있어 거의 항상 넘는다),
 * 그 파일이 사라지면 NotReadableError "Data lost due to missing file"이 난다.
 * 2026-09-17 태블릿에서 영상 한 편이 이렇게 깨졌을 뿐인데 목록을 통째로 못 그려 앱이 멈췄다.
 * → 키를 먼저 읽고 한 건씩 각자 트랜잭션으로 읽는다. 깨진 것만 { broken: true }로 표시하고 나머지는 정상 동작.
 */
export async function listItems() {
  const db = await openDb();
  const keys = await promisify(db.transaction('items', 'readonly').objectStore('items').getAllKeys());
  const out = [];
  let broken = false;
  for (const id of keys) {
    try {
      const item = await promisify(db.transaction('items', 'readonly').objectStore('items').get(id));
      if (item) out.push(item);
    } catch (err) {
      // 읽는 도중 연결이 끊긴 것은 「깨진 영상」이 아니다 — 깨짐으로 적으면 화면이 🗑로 지우라고 하고, 다시 열린 연결(v443)로 멀쩡한 영상이 진짜 지워진다
      if (err && (err.name === 'InvalidStateError' || err.name === 'AbortError')) throw err;
      console.warn('영상 정보를 읽지 못했어요:', id, err);
      broken = true;
      out.push({
        id, broken: true, errorName: (err && err.name) || '',
        title: '', enText: '', koText: '', thumb: '', duration: 0, videoSize: 0, lastCue: 0, createdAt: 0,
      });
    }
  }
  // 깨진 영상은 제목도 못 읽는다 → 세션 기록에서 되찾아 아이가 어느 영상인지 알게 한다
  if (broken) {
    const titles = await titlesFromSessions().catch(() => new Map());
    for (const it of out) if (it.broken) it.title = titles.get(String(it.id)) || '(제목을 읽지 못했어요)';
  }
  return out.sort((a, b) => b.createdAt - a.createdAt);
}

/** 세션 기록에 남은 itemId → 제목 (깨진 영상의 이름을 되찾는 용도) */
async function titlesFromSessions() {
  const db = await openDb();
  const all = await promisify(db.transaction('sessions', 'readonly').objectStore('sessions').getAll());
  const map = new Map();
  for (const s of all.sort((a, b) => a.startedAt - b.startedAt)) {
    if (s && s.itemId && s.title) map.set(String(s.itemId), s.title);
  }
  return map;
}

export async function getItem(id) {
  const db = await openDb();
  const tx = db.transaction('items', 'readonly');
  return promisify(tx.objectStore('items').get(id));
}

export async function getVideoBlob(id) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readonly');
  const rec = await promisify(tx.objectStore('blobs').get(id));
  return rec ? rec.blob : null;
}

/**
 * 🎁 선물 사진 — 아빠가 ⚙에서 태블릿의 사진을 골라 넣는다 (2026-10-04, 🔔 피카츄 자전거 벨).
 * 상품 사진이라 공개 저장소에 두지 않고 **이 기기의 blobs에만** 둔다 ('gift:<id>' — 영상 id와 겹치지 않음).
 * blobs는 id로만 넣고 꺼내고 지우므로(영상 지우기도 그 영상 id만) 다른 경로가 건드리지 않는다. 백업에는 안 들어간다
 */
export const giftPhotoKey = (giftId) => `gift:${giftId}`;

export async function putGiftPhoto(giftId, blob) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readwrite');
  tx.objectStore('blobs').put({ id: giftPhotoKey(giftId), blob, at: Date.now() });
  await txDone(tx);
}

export async function getGiftPhoto(giftId) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readonly');
  const rec = await promisify(tx.objectStore('blobs').get(giftPhotoKey(giftId)));
  return rec ? rec.blob : null;
}

/**
 * 🔀 퓨전 그림 — 기기 안에서 만든 그림을 blobs 'fusion:<앞-뒤>'에 둔다 (이 기기만, 백업 밖 — 없으면 다시 만든다).
 * 포켓몬 그림으로 만든 것이라 공개 저장소에 두지 않는다 (선물 사진과 같은 원칙)
 */
// 판 번호(v1) — 그리는 방식(fusion.recolor)을 바꾸면 v2로 올려 새로 만들게 한다 (안 그러면 옛 그림이 그대로 남는다, Codex 30차 #6)
export const fusionArtKey = (fid) => `fusion:v1:${fid}`;
export async function putFusionArt(fid, blob) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readwrite');
  tx.objectStore('blobs').put({ id: fusionArtKey(fid), blob, at: Date.now() });
  await txDone(tx);
}
export async function getFusionArt(fid) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readonly');
  const rec = await promisify(tx.objectStore('blobs').get(fusionArtKey(fid)));
  return rec ? rec.blob : null;
}

/** 🎬 영화 감상문에서 고른 장면 (v485) — 영화 그림은 저작물이라 이 기기 blobs에만 · 백업·📤 밖 · 없으면 포스터는 영상 표지나 색으로 */
export const filmShotKey = (title) => `film:${title}`;
export async function putFilmShot(title, blob) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readwrite');
  tx.objectStore('blobs').put({ id: filmShotKey(title), blob, at: Date.now() });
  await txDone(tx);
}
export async function getFilmShot(title) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readonly');
  const rec = await promisify(tx.objectStore('blobs').get(filmShotKey(title)));
  return rec ? rec.blob : null;
}

export async function deleteGiftPhoto(giftId) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readwrite');
  tx.objectStore('blobs').delete(giftPhotoKey(giftId));
  await txDone(tx);
}

/**
 * 🌿 국어·논술 배경음 곡 (v340 · 아버님이 고른 곡 파일) — 저작물이라 공개 저장소에 두지 않고 **이 기기의 blobs에만** · 백업에 안 들어간다
 * 'music:list' = { id, items: [{ id, name, size }], at } (고른 차례) · 곡마다 'music:<n>' = { id, blob, name, at } — 영상 id·'gift:'·합체 그림과 겹치지 않는다
 * blobs는 id로만 넣고 꺼내고 지운다(칸 전체를 훑는 곳이 없다) — 새로 고르면 옛 곡을 같은 트랜잭션에서 지우고 바꿔 넣는다
 */
export const MUSIC_LIST_ID = 'music:list';

export async function getMusicList() {
  const db = await openDb();
  const rec = await promisify(db.transaction('blobs', 'readonly').objectStore('blobs').get(MUSIC_LIST_ID));
  return rec && Array.isArray(rec.items) ? rec : null;
}

export async function getMusicBlob(id) {
  if (!/^music:\d+$/.test(String(id))) return null;
  const db = await openDb();
  const rec = await promisify(db.transaction('blobs', 'readonly').objectStore('blobs').get(id));
  return rec ? rec.blob : null;
}

/** 곡 묶음을 통째로 바꾼다 — files = [{ name, blob }] (고른 차례) → 새 목록 */
export async function putMusicSet(files) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readwrite');
  const store = tx.objectStore('blobs');
  const old = await promisify(store.get(MUSIC_LIST_ID));
  for (const it of (old && Array.isArray(old.items) ? old.items : [])) store.delete(it.id);
  const at = Date.now();
  const items = (files || []).map((f, k) => ({ id: `music:${k + 1}`, name: String((f && f.name) || ''), size: Number(f && f.blob && f.blob.size) || 0 }));
  items.forEach((it, k) => store.put({ id: it.id, blob: files[k].blob, name: it.name, at }));
  const list = { id: MUSIC_LIST_ID, items, at };
  store.put(list);
  await txDone(tx);
  return list;
}

/** 곡을 모두 지운다 (태블릿의 원래 파일은 그대로) */
export async function clearMusicSet() {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readwrite');
  const store = tx.objectStore('blobs');
  const old = await promisify(store.get(MUSIC_LIST_ID));
  for (const it of (old && Array.isArray(old.items) ? old.items : [])) store.delete(it.id);
  store.delete(MUSIC_LIST_ID);
  await txDone(tx);
}

/**
 * 📰 신문 기사 사본 (v428) — 비공개 저장소 news/n1~n4.json에서 받은 원고를 **이 기기의 blobs에만** (기사 글은 저작권 · 백업에 안 들어간다)
 * 'news:list' = { id, files: { 경로: [{ card, topic? }…] }, at } — 받기·검사는 news.js · 영상 id·'music:'·'gift:'와 겹치지 않는다
 * 파일마다 따로 바꾼다(한 파일을 못 받으면 그 파일은 받아 둔 것 그대로) — 받은 파일만 넘기면 같은 트랜잭션에서 옛 사본에 겹쳐 넣는다
 */
export const NEWS_LIST_ID = 'news:list';

/** 받아 둔 신문 사본 — 없거나 꼴이 틀리면 null */
export async function getNewsCache() {
  const db = await openDb();
  const rec = await promisify(db.transaction('blobs', 'readonly').objectStore('blobs').get(NEWS_LIST_ID));
  return rec && rec.files && typeof rec.files === 'object' && !Array.isArray(rec.files) ? rec : null;
}

/** 받은 파일들을 사본에 넣는다 (한 트랜잭션) — files = { 경로: 원고 배열 } · 넘기지 않은 경로는 그대로 → 새 사본 */
export async function putNewsCache(files) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readwrite');
  const store = tx.objectStore('blobs');
  const old = await promisify(store.get(NEWS_LIST_ID));
  const kept = old && old.files && typeof old.files === 'object' && !Array.isArray(old.files) ? old.files : {};
  const add = {};
  for (const [p, list] of Object.entries(files && typeof files === 'object' ? files : {})) if (Array.isArray(list)) add[p] = list;
  // at은 늘 커진다 — 같은 밀리초 두 저장·뒤로 돌린 시계에서도 다른 창이 「바뀐 사본」을 알아보게 (news.js가 at이 다르면 다시 읽는다 · 🔍 Codex 232차)
  const oldAt = old && Number.isFinite(Number(old.at)) && Number(old.at) > 0 ? Number(old.at) : 0;
  const rec = { id: NEWS_LIST_ID, files: { ...kept, ...add }, at: Math.max(Date.now(), oldAt + 1) };
  store.put(rec);
  await txDone(tx);
  return rec;
}

/**
 * 🎬 영어 영상 시험 원고 사본 (v430) — 비공개 저장소 english/tests/t1~t3.json에서 받은 문제를 **이 기기의 blobs에만** (대사는 저작권 · 백업에 안 들어간다)
 * 'entest:list' = { id, files: { 경로: [문제 줄…] }, at } — 받기·검사는 entestsync.js · 📰 'news:list'와 같은 꼴(파일마다 따로 · at은 늘 커진다 — 두 창이 「바뀐 사본」을 알아보게)
 */
export const EN_TEST_LIST_ID = 'entest:list';

/** 받아 둔 시험 원고 사본 — 없거나 꼴이 틀리면 null */
export async function getEnTestCache() {
  const db = await openDb();
  const rec = await promisify(db.transaction('blobs', 'readonly').objectStore('blobs').get(EN_TEST_LIST_ID));
  return rec && rec.files && typeof rec.files === 'object' && !Array.isArray(rec.files) ? rec : null;
}

/** 받은 파일들을 사본에 넣는다 (한 트랜잭션) — files = { 경로: 문제 배열 } · 넘기지 않은 경로는 그대로 → 새 사본 */
export async function putEnTestCache(files) {
  const db = await openDb();
  const tx = db.transaction('blobs', 'readwrite');
  const store = tx.objectStore('blobs');
  const old = await promisify(store.get(EN_TEST_LIST_ID));
  const kept = old && old.files && typeof old.files === 'object' && !Array.isArray(old.files) ? old.files : {};
  const add = {};
  for (const [p, list] of Object.entries(files && typeof files === 'object' ? files : {})) if (Array.isArray(list)) add[p] = list;
  const oldAt = old && Number.isFinite(Number(old.at)) && Number(old.at) > 0 ? Number(old.at) : 0;
  const rec = { id: EN_TEST_LIST_ID, files: { ...kept, ...add }, at: Math.max(Date.now(), oldAt + 1) };
  store.put(rec);
  await txDone(tx);
  return rec;
}

/** 일부 필드만 갱신 (진행 위치, 제목, 자막 교체 등) */
export async function updateItem(id, patch) {
  const db = await openDb();
  const tx = db.transaction('items', 'readwrite');
  const store = tx.objectStore('items');
  const item = await promisify(store.get(id));
  if (!item) return null;
  const next = { ...item, ...patch, updatedAt: Date.now() };
  store.put(next);
  await txDone(tx);
  return next;
}

export async function deleteItem(id) {
  const db = await openDb();
  const tx = db.transaction(['items', 'blobs'], 'readwrite');
  tx.objectStore('items').delete(id);
  tx.objectStore('blobs').delete(id);
  await txDone(tx);
}

/** 저장 공간 사용량 (bytes) — 지원 안 하면 null */
export async function storageEstimate() {
  if (!navigator.storage || !navigator.storage.estimate) return null;
  try {
    return await navigator.storage.estimate();
  } catch {
    return null;
  }
}

// ───────────────────── 학습 기록 ─────────────────────

/** 문장 기록 키: 문장 합치기 설정이 바뀌어도 대체로 안정적인 "시작 시각(0.1초 단위)" 기준 */
export function sentenceKey(itemId, start) {
  return `${itemId}|${Math.round(start * 10)}`;
}

/** 한 콘텐츠의 문장 기록 전부 → Map(key → record) */
export async function getSentenceStats(itemId) {
  const db = await openDb();
  const tx = db.transaction('sentenceStats', 'readonly');
  const all = await promisify(tx.objectStore('sentenceStats').index('itemId').getAll(itemId));
  const map = new Map();
  for (const r of all) map.set(r.key, r);
  return map;
}

/** 모든 콘텐츠의 문장 기록 (대시보드용) */
export async function getAllSentenceStats() {
  const db = await openDb();
  const tx = db.transaction('sentenceStats', 'readonly');
  return promisify(tx.objectStore('sentenceStats').getAll());
}

/**
 * 문장 기록 여러 건을 한 트랜잭션으로 저장.
 * track은 콘텐츠를 열 때 읽어둔 사본을 세션 내내 고쳐 쓰므로, 그대로 put하면
 * **다른 창이 복습해 둔 진도(box·dueAt)가 통째로 사라진다** — 그 문장이 조용히 안 돌아온다.
 * 그래서 트랜잭션 안에서 최신 기록과 합친다 (백업 가져오기와 같은 규칙: mergeStatRecord).
 */
export async function putSentenceStats(records) {
  if (!records.length) return;
  const db = await openDb();
  const tx = db.transaction('sentenceStats', 'readwrite');
  const store = tx.objectStore('sentenceStats');
  for (const r of records) {
    const cur = await promisify(store.get(r.key));
    store.put(cur ? mergeStatRecord('sentenceStats', cur, r) : r);
  }
  await txDone(tx);
}

export async function putSession(session) {
  const db = await openDb();
  const tx = db.transaction('sessions', 'readwrite');
  tx.objectStore('sessions').put(session);
  await txDone(tx);
}

/** 최근 세션 (최신순, limit개) */
export async function listSessions(limit = 30) {
  const db = await openDb();
  const tx = db.transaction('sessions', 'readonly');
  const all = await promisify(tx.objectStore('sessions').getAll());
  return all.sort((a, b) => b.startedAt - a.startedAt).slice(0, limit);
}

export async function getDaily(date) {
  const db = await openDb();
  const tx = db.transaction('daily', 'readonly');
  return promisify(tx.objectStore('daily').get(date));
}

// ───────────────── 📅 오늘 기록: 증분 저장 + 하루 한 번 선점 ─────────────────
// 홈 화면 앱과 Chrome 탭을 같이 열면 각 창이 daily 사본을 들고 있다가 통째로 덮어써서
//  ① 공부한 초·문장 수가 사라지고 (나중에 저장한 창이 이김)
//  ② "하루 한 번" 보상(🌟 황금 볼·✍️ 에세이·🎯 목표·❤️ HP 벌)을 양쪽이 다 받는다.
// → 쓰기는 증분(applyDailyDelta), 하루 한 번은 **트랜잭션 안에서** 선점(claimDaily*)으로 판정한다.
//   프로필의 applyProfileDelta와 같은 원리.

const DAILY_SUMS = ['seconds', 'speakAttempts', 'speakPass', 'puzzles', 'puzzleSolved', 'battles',
  'reviewSentences', 'reviewItems', 'reviewRounds', 'reviewSkips', 'mushrooms', 'matches', 'reviewStones', // 🔶 영어스톤 — 복습 회차(전부 통과) 하루 2개까지, 트랜잭션 선점
  'reviewNudges', 'reviewTaps', 'reviewStarts', // 🔁 윗줄 복습 단추 (v472) — 말풍선 알림 · 단추 누름 · 복습 시작
  'resumeMoves', 'seekRetries', // 📍 영상을 열 때 저장 자리가 뒤처져 하던 곳으로 옮겨 연 수 · 옮긴 자리에 영상이 못 닿아 다시 옮긴 수 (v474)
  'mathQ', 'mathOk', 'mathRounds', // 🔢 수학: 푼 문항·정답·회차
  'mathFolds', // 📒 수학 첫 화면 접는 칸(🎯 도전 · 💎 스페셜)을 연 수 (v475)
  // ⏳ 하루 과목별 시간 제한 (2026-09-27) — 과목 화면에 머문 초(…Time)와 부모가 더 준 초(…Bonus).
  // ★ DAILY_SUMS라 백업 병합이 **maxOf**다 — 옛 백업을 되돌려 오늘 쓴 시간을 지우는 길이 막힌다.
  //   (예전 `mathSeconds`는 이름만 있고 아무도 쓰지 않아 여기서 뺐다 — mathTime과 헷갈린다)
  'mathTime', 'mathBonus', 'enTime', 'enBonus', 'korTime', 'korBonus', // 📚 국어 (2026-10-11)
  // ⏳ 오늘 쓴 시간 연장권 수 (2026-10-01) — 하루 한도 판정용. 병합이 maxOf라 옛 백업으로 한도를 되살리지 못한다
  'mathExt', 'enExt', 'korExt',
  // 🎹 음악 (2026-11-08 v402) — 음악 화면에 머문 초(⏳ 하루 40분 · 🎮 게임기 판을 세는 공부 시간에는 안 들어감) · 부모가 더 준 초 · 연장권 수 · 🕒 머문 초 ·
  //   태블릿 치기 끝까지 친 판·잘 친 판·받은 💰 · 「다 쳤어요」·센 음표 칸 (piano.PIANO_DAILY — 📤 usage 한 줄)
  'musicTime', 'musicBonus', 'musicExt', 'uMusic', ...PIANO_DAILY,
  // 🎬 영어 영상 시험 (2026-11-16 v430) — 끝낸 판 · 넘은 판 · 생긴 🎯 영어 잡기 기회 · 던져서 잡음 · 놓침 (entest.EN_TEST_DAILY — 📤용 · 병합 maxOf)
  ...EN_TEST_DAILY,
  // 🚀 오늘 로켓단이 나온 수 (2026-10-09) — 과목마다 하루 3번(아버님), claimDailyCount로 선점. 병합 maxOf라 옛 백업으로 한도를 되살리지 못한다
  'rocketMath', 'rocketEn', 'rocketKor', // v327 📚 국어·논술 합쳐 하루 3번(영어·수학과 따로)
  // 🖊️ 오늘 끝낸 논술 판 수 (v327) — 🚀 국어 로켓단 등장 조건(ROCKET.minDone.kor = 국어 글 korReads + 논술 판 nsRounds)
  'nsRounds',
  // 🔥 국어·논술 연속 학습 · ✨ 국어·논술 오늘의 보너스 · 🔤 국어 낱말 이어 주기 판 (v329, korday.KOR_DAY) — 모두 claimDailyCount로 선점(두 창이어도 한 번 · 하루 3판)
  //   ★ korBonus(⏳ 국어 부모 추가 시간)와 다른 칸이다
  'korStreak', 'korDayBonus', 'nsDayBonus', 'korMatches',
  // 🔥 연속 학습 하나로 (v455, fire.js) — 그날 「🔥 N!」 축하를 보였나 · claimDailyCount로 선점(두 창이어도 한 번 · 병합 maxOf라 옛 백업으로 또 보이지 않는다)
  'fireLit',
  // 🏝️ 섬 탐험 (2026-12-17 v456, isle.js · isleview.js) — 창에 머문 초(🕒) · 하루 탐험 초(20분 셈 — 화면이 보이고 2분 안에 손댄 때만) · 🔒 부모가 더 준 분 ·
  //   그날 주운 조개·푼 동굴 · 과목마다 수수께끼로 낸 문제·맞힌 문제 · 과목마다 그날 차례 줄에서 넘긴 자리(다시 열면 그 뒤부터 · 📤엔 안 씀). 병합 maxOf라 옛 백업으로 오늘 쓴 시간을 되살리지 못한다
  'uIsle', 'isleSec', 'isleBonus', 'isleShell', 'isleCave', 'isleMathQ', 'isleMathOk', 'isleEnQ', 'isleEnOk', 'isleKorQ', 'isleKorOk', 'isleNsQ', 'isleNsOk',
  'isleMathAt', 'isleEnAt', 'isleKorAt', 'isleNsAt',
  //   🎵 섬 음악(v457, islebgm.js) — 소리가 난 초 · 진우가 🎵로 끈 수·다시 켠 수
  'isleMusicSec', 'isleMusicOff', 'isleMusicOn',
  //   🏆 섬 지킴이 대결(v476) — 이긴 판·진 판(하루 한 판) · 🎯 이긴 지킴이에게 던져 잡음·놓침
  'isleBossW', 'isleBossL', 'isleCaught', 'isleFled',
  //   🌀 태풍 섬(v483) — 돌탑 괴물 와르르와 겨뤄 이김·짐 · 🔔 하늘 종을 울림(하루 한 번)
  'isleGiantW', 'isleGiantL', 'isleBell',
  // 🍳🎵 주방 음악 (2026-12-20 v468, cookbgm.js) — 소리가 난 초 · 진우가 🎵로 끈 수·다시 켠 수
  'cookMusicSec', 'cookMusicOff', 'cookMusicOn',
  // 📝 요리 중 학습 문제 (2026-12-20 v469, cookq.js) — 도구를 누른 판 · 낸 문제 · 맞힌 문제 · 과목마다 낸·맞힌 · 과목마다 그날 차례 줄에서 넘긴 자리(📤엔 안 씀)
  'cookN', 'cookQ', 'cookOk', 'cookSlot', 'cookMathQ', 'cookMathOk', 'cookEnQ', 'cookEnOk', 'cookKorQ', 'cookKorOk', 'cookNsQ', 'cookNsOk',
  'cookMathAt', 'cookEnAt', 'cookKorAt', 'cookNsAt',
  // 🎤 ⏭ 직접 넘김 · 3번 해 보고 넘어감 · 연속 보너스를 받은 수 (2026-10-14 v253) — 연속 보너스는 claimDailyCount로 선점(하루 상한)
  'speakSkipBtn', 'speakGaveUp', 'speakCombos',
  // 🎤 따라 말하기로 받은 🔶 수 (2026-10-15 v263) — 셈은 문장 목록 speakFirstKeys의 길이, 받기는 applySpeakStone(가방과 한 트랜잭션)
  'speakStones',
  // 🕒 앱 사용 기록 (2026-10-16 v272, usage.js) — 앱을 연 수 · 화면마다 머문 초. 📤 usage/날짜.md로만 (아이 화면엔 안 보임)
  'appOpens', 'uMath', 'uKor', 'uEn', 'uHome', 'uDex', 'uHouse', 'uShop', 'uCatch', 'uBattle', 'uStats', 'uLock',
  // 🎮 게임기 미니 게임 (2026-10-21 v307, minigame.js) — 오늘 쓴 판(시작할 때 claimDailyCount로 선점 · 끝은 그날 공부 시간에서 셈) ·
  //   🔒 부모가 더 준 판 · 게임 화면에 머문 초(🕒 사용 기록). 병합 maxOf라 옛 백업으로 쓴 판을 되살리지 못한다
  'gamePlays', 'gameBonus', 'uGame',
  //   🌀 쏙쏙 여섯 땅 (2026-11-26 v440, ssokworld.js) — 끝까지 한 판(이기든 로켓단이 도망가든 · ✕로 그만둔 판은 안 셈) · 그 가운데 🏅 보스를 이긴 판 (📤 usage에만)
  ...SSOK_DAILY,
  //   ⚔️ 트레이너 배틀 (2026-11-30 Z 판, ztera.js) — 끝까지 한 판 · 이긴 판 · 💠·🍲·Z를 쓴 판 · 맞힌 턴 없이 이긴 판 (📤 usage에만)
  ...BATTLE_DAILY,
  // 🏦 증권시장 화면에 머문 초 (2026-10-22 v319 — 🕒 사용 기록)
  'uStock',
  // 🎒 포켓몬 대여행 창에 머문 초 (2026-10-26 v341 — 🕒 사용 기록)
  'uJourney',
  // 📝 오늘 끝낸 문법 쪽지 수 (2026-10-27 v349 — 영상 따라 하기 사이 · 하루 3장 · claimDailyCount로 선점, 병합 maxOf라 옛 백업으로 되살리지 못한다)
  'grammarNotes',
  // 🎣 학습 낚시터 (2026-10-30 v366, fishing.js · lakeview.js) — 창에 머문 초(🕒) · 하루 낚시 초(20분 셈 — 화면이 보이고 2분 안에 손댄 때만) ·
  //   🔒 부모가 더 준 분 · 낚은 마리 · 과목마다 낸 문제·맞힌 문제. 병합 maxOf라 옛 백업으로 오늘 쓴 낚시 시간을 되살리지 못한다
  'uLake', 'fishSec', 'fishBonus', 'fishCatch', 'fishMathQ', 'fishMathOk', 'fishEnQ', 'fishEnOk', 'fishKorQ', 'fishKorOk', 'fishNsQ', 'fishNsOk',
  //   🐟 그 가운데 물고기 수학(v367 — 그 기기 도감의 길이·무게로 낸 수학 · 수학 칸 안의 몫)
  'fishFmQ', 'fishFmOk',
  //   🏞️ 그 가운데 강에서 낚은 마리(v368 — fishCatch 안의 몫)
  'fishRiver',
  //   🌊 그 가운데 바다에서 낚은 마리(v369 — fishCatch 안의 몫)
  'fishSea',
  //   🚤 그 가운데 배 낚시에서 낚은 마리(v386 — fishCatch 안의 몫)
  'fishBoat',
  //   🐋 그 가운데 2·3·4단계(큰 물고기) 문제로 낸·맞힌 수(v378 — 과목 칸 안의 몫 · 실제 낸 단계로 · 4 = 🎬 영어 대사 빈칸 v416)
  'fishLv2Q', 'fishLv2Ok', 'fishLv3Q', 'fishLv3Ok', 'fishLv4Q', 'fishLv4Ok',
  //   🔁 그 가운데 틀린 배운 수학 칸을 다시 풀기로 낸·맞힌 수(v387 — 수학 칸 안의 몫)
  'fishRedoQ', 'fishRedoOk',
  //   ✍️ 그 가운데 숫자판으로 직접 쓴 수학 낸·맞힌·🤷 모르겠어요 수(v418 — 수학 칸 안의 몫)
  'fishPadQ', 'fishPadOk', 'fishPadIdk',
  //   그날 배운 수학 차례 줄에서 넘긴 자리(v418 — 숫자로 못 내 건너뛴 칸까지 · 다시 열면 그 뒤부터 · 📤엔 안 씀)
  'fishMathAt',
  //   🔁 그 가운데 뜰채에서 못 푼 숫자판 수학을 같은 칸·다른 수로 한 번 더 낸 수(v419 — 수학 칸 안의 몫 · 다시 열 때 차례 자리에서 뺀다)
  'fishAgainQ',
  //   ⚡ 챔질 수 · 그 가운데 빠른 챔질 · 🥅 뜰채에서 써서 두 번 틀려 넘어간 수 · 🎯 오늘의 대물을 낚았나(0·1) (v477 — 📤 usage에만)
  'fishHookN', 'fishHookFast', 'fishNetFree', 'fishBig',
  //   🔮 신비한 생물을 만났나(0·1 · v484 — 📤 usage에만)
  'fishMyth',
  //   💡 푸는 법을 보고 푼 숫자판 수학 낸·맞힌 수(v486 — 수학 칸 안의 몫 · ✍️ 직접 쓰기 칸에는 안 넣는다)
  'fishTipQ', 'fishTipOk',
  //   🛳️🚢 그 가운데 섬 둘레 바다·먼 큰 바다에서 낚은 마리(v498 — fishCatch 안의 몫)
  'fishIslet', 'fishOcean',
  // 🚢 조선소 (2027-01-02 v498, shipyard.js · yardview.js) — 창에 머문 초(🕒) · 과목마다 첫 답으로 낸·맞힌 문제 · 그 가운데 배 이야기·직접 쓰기·🤷·💡 · 한 번 더 · 같이 풀기 · 끝낸 공사 · 과목마다 차례 자리
  ...YARD_DAILY,
  // 🎟️ 아쿠아리움 손님 맞이 (2026-11-08 v401, aquatour.js) — 맞이한 무리 · 받은 💰(📊 장부 💰까지) · 🎟️ 매표 낸·맞힌 · 해설 과목마다(🐟 수조 물고기 수학은 수학 칸 안의 몫) · 2·3단계 · 📊 장부 질문
  'aqGroups', 'aqCoins', 'aqPayQ', 'aqPayOk', 'aqFmQ', 'aqFmOk', 'aqBookQ', 'aqBookOk', 'aqMathQ', 'aqMathOk', 'aqEnQ', 'aqEnOk', 'aqKorQ', 'aqKorOk', 'aqNsQ', 'aqNsOk', 'aqLv2Q', 'aqLv2Ok', 'aqLv3Q', 'aqLv3Ok',
  //   과목마다 그날 차례 줄에서 넘긴 자리(단계가 낮아 버린 문제까지 — 다시 열면 그 뒤부터 · Codex 203차 · 📤엔 안 씀)
  'aqMathAt', 'aqEnAt', 'aqKorAt', 'aqNsAt',
  // 🌿 국어·논술 잔잔한 음악 (2026-10-22 v317, calm.js) — 틀어 둔 초 · 🎵로 끈 수 · 다시 켠 수 (📤 usage/날짜.md로만)
  'calmSec', 'calmOff', 'calmOn',
  // 🎵 게임기 음악 (2026-10-25 v337, gamebgm.js) — 소리가 난 초 · 게임기 🎵로 끈 수 · 다시 켠 수 (📤 usage/날짜.md로만)
  'gameMusicSec', 'gameMusicOff', 'gameMusicOn',
  // ✍️ 에세이 고친 문장을 🎤로 따라 읽어 통과해 받은 🔶 수 (2026-10-22 v318) — 받기는 applyEssaySayStone(가방과 한 트랜잭션)
  'essaySayStones',
  // 📈 국어 읽기 날마다 합계 (2026-10-22 v314, korean.korDayDelta) — 읽은 글 · 처음/다시 읽기 첫 번 맞힘 · 📍 근거 · 🧠 (읽은 기록 줄이 새로 생길 때만 더함)
  ...KOR_DAY_SUMS];
const DAILY_FLAGS = ['goalRewarded', 'hpMissed', 'reviewGolden', 'essayDone'];
// 🔶 영어스톤을 받은 복습 회차(문장 묶음) — 같은 회차를 두 창이 끝내도 한 번 (합집합)
// 💖 덤으로 풀어 ⚡💰를 받은 문장 — 두 창이 같은 덤을 내도 한 번 (Codex 20차 #4)
// 🎤 오늘 처음 통과한 문장(따라 말하기 🔶의 셈, v263) — 두 창이 같은 문장을 통과해도·다른 기기 기록과 합쳐도 한 번 (Codex 74차 #3)
// 🕒 앱을 쓴 10분 칸 "HH:M" (v272, usage.js) — 두 창이 같은 때를 세어도 한 번
// 📍 국어 근거 찾기 초 "카드@연 시각:초" (v314, korean.korDayDelta) — 주간 가운데값을 내려고 하나씩 · 같은 읽기는 한 번
// 🧩 오늘의 퍼즐 판 시작·끝냄·그만둔 자리 (v315, korpuzzle.puzzleSessions) — 판마다 한 칸(같은 판은 한 번)
// ✍️ 에세이 🎤로 🔶를 받은 문장 (v318, applyEssaySayStone) — 같은 문장을 두 번 통과해도·두 창이 같이 받아도 한 번
// ☀️ 오늘의 수학 시작 "시각:누른 곳:다시 시작 판" · 완주 "시각" (v331, mathprog.sunReport) — 흐름마다 한 칸
// 🧩 글 끝 퍼즐 하나 누름·끝냄 "시각:꼴" (v331, korpuzzle.oneSessions) — 끝낸 수가 하루 단추 상한(ONE_PER_DAY)이기도 하다
// 🎣 fishMathKeys: 낚시터에서 낸 「이미 배운 수학」 문제 한 줄씩 '칸|맞음 0·1|시각' (v377 — 칸별 맞힘을 📤에 · 합집합이라 두 기기가 같은 줄을 두 번 세지 않는다)
// 🔁 fishRedoKeys: 다시 풀기 한 줄씩 '칸|차례 1·2|맞음|시각' (v387 — 다음 낚시 날 몫·「거듭 틀린 칸」을 이것으로) · 🎚️ fishSteps: 그날 과목 단계 'english:1'·'top:english' (그날 처음 열 때 한 번 적음) ·
//   🔁 fishRedoWait: 틀린 배운 칸 '칸|단계|문제 글 지문|시각' (Codex 190차 — 다시 열거나 다음 날에도 같은 단계·다른 문제로)
//   🚢 yardMathKeys: 조선소에서 낸 배운 수학 '칸|맞음 0·1|시각' (v498 — fishMathKeys와 같은 꼴 · 같이 풀기(lakehelp)가 두 줄을 함께 본다)
//   🤝 fishHelpKeys: 같이 풀기·바로 혼자·사흘 뒤 확인 한 줄씩 '칸|c·s·k|맞음|처음 막힌 줄|지문|시각' (v486, lakehelp.js — 칸마다 지금 자리를 이 줄로 셈한다)
// 🌀 ssokLands·ssokMedals: 그날 끝까지 한 땅 · 🏅 받은 땅 id (v440, ssokworld.ssokDayDelta — 📤 「다녀온 땅 · 🏅」 · 합집합이라 두 판·두 기기가 같은 땅을 두 번 적지 않는다) ·
//   ssokBouts: 🤖 보스 싸움 한 판마다 '땅@시작 시각:단계끝:초:남은 ❤️:처음 ❤️' (v464 · 시작 시각이 판마다 달라 합쳐도 같은 판은 한 번)
// 🎮 gameRounds: 판마다 한 줄 '게임@시작 시각:e·q' (v444, gameday.gameDayDelta — 📤 「🎮 게임별」 · 시작 시각이 판마다 달라 두 기기를 합쳐도 같은 판은 한 번)
const DAILY_LISTS = ['reviewStoneKeys', 'favExtraKeys', 'speakFirstKeys', ...SSOK_DAY_LISTS, ...GAME_DAY_LISTS, 'useSlots', 'fishHelpKeys', 'essaySayKeys', 'fishMathKeys', 'yardMathKeys', 'fishRedoKeys', 'fishSteps', 'fishRedoWait', ...SUN_DAY_LISTS, ...ONE_DAY_LISTS, ...KOR_DAY_LISTS, ...PUZZLE_DAY_LISTS];

/** 빈 오늘 기록 (모든 수치 0, 모든 플래그 false) */
export function emptyDaily(date) {
  const d = { date, doneKeys: [], essays: [] };
  for (const k of DAILY_SUMS) d[k] = 0;
  for (const k of DAILY_FLAGS) d[k] = false;
  return d;
}

const sameText = (a, b) => String(a || '').trim() === String(b || '').trim();

/**
 * ✍️ 같은 날·같은 id 글에 새로 쓴 것을 합친다 (순수) — 저장된 쪽에만 있는 것(아빠 교정 coachFix·fixedAt·readAt)은 남기되,
 * **글이 바뀌었으면** 그 교정·읽음은 앞 글에 대한 것이라 지운다 (Codex 35차 #4: 다시 쓴 글이 "이미 고쳐 주고 읽은 글"로 보였다).
 * 저장소(mergeDailyDelta)와 화면 사본(track.markEssayWritten)이 같이 쓴다.
 */
export function mergeEssayEntry(old, e) {
  const out = { ...(old || {}), ...(e || {}) };
  if (old && e && 'written' in e && !sameText(old.written, e.written)) {
    // 💡 글감(topic·tw)도 앞 글의 것 — 새 글을 글감 없이 썼으면 지운다 (v388)
    for (const k of ['coachFix', 'fixedAt', 'readAt', 'readHow', 'coachQuiet', 'sayHow', 'topic', 'tw']) if (!(k in e)) delete out[k];
  }
  return out;
}

/**
 * 📬 아빠 교정을 어떻게 읽고 넘어갔나 (v314, 📤 usage/feedback.md) — 'pass' 🎤 따라 읽어 통과 ·
 * 'try' 🎤를 눌러 해 봄(통과 기록 없음 — 듣는 중에 넘긴 것도, 🔍 Codex 120차 #5) · 'skip' 🎤를 안 누르고 넘김(고친 문장은 소리로 들려준 뒤)
 * 두 사본·두 창은 더 해 본 쪽(pass > try > skip)
 */
export const READ_HOW = ['skip', 'try', 'pass'];
const howRank = (h) => READ_HOW.indexOf(h);
/** 양수 둘 가운데 이른 것 (하나만 있으면 그것 · 없으면 0) */
const firstPos = (a, b) => { const x = Number(a) || 0; const y = Number(b) || 0; return x > 0 && y > 0 ? Math.min(x, y) : x > 0 ? x : y > 0 ? y : 0; };
/** 읽은 시각·읽은 꼴 합치기 (순수) — 같은 교정의 두 사본에서: 시각은 처음 본 때(이른 쪽, v314 — 전엔 큰 쪽) · 꼴은 더 해 본 쪽 (없으면 칸을 안 만든다) */
function mergeRead(win, lose) {
  const out = { ...win, readAt: firstPos(win.readAt, lose.readAt) };
  const how = howRank(lose.readHow) > howRank(win.readHow) ? lose.readHow : win.readHow;
  if (howRank(how) >= 0) out.readHow = how; else delete out.readHow;
  return out;
}

/**
 * ✍️ 백업 되돌리기에서 같은 날·같은 id 사본 둘 (순수) — 같은 글이면 아빠 교정이 있는 쪽·나중 교정을, 같은 교정이면 읽은 시각은 처음 본 때·읽은 꼴은 더 해 본 쪽을 (Codex 35차 #7:
 * 먼저 나온 사본만 남겨, 교정 전 사본이 있는 기기에 백업을 넣으면 교정이 사라졌다). 글이 다르면 지금 기기의 것(a)을 그대로.
 */
export function mergeEssayCopies(a, b) {
  if (!a || !b || !sameText(a.written, b.written)) return a || b;
  return withTopic(withSay(pickCopy(a, b), a, b), a, b);
}

function pickCopy(a, b) {
  if (!b.coachFix) return a;
  if (!a.coachFix) return b;
  const win = (Number(b.fixedAt) || 0) > (Number(a.fixedAt) || 0) ? b : a;
  const lose = win === a ? b : a;
  if (!sameText(win.coachFix, lose.coachFix)) return win; // 다른 교정 — 고른 교정의 뜻(확인만 여부)을 그대로
  const out = mergeRead(win, lose);
  // 🤫 같은 교정이 한쪽에서만 확인만 — v409 전 기기·사본이 같은 줄을 일반으로 붙였다 · 확인만을 지킨다 (sync는 붙은 글을 다시 안 본다 · 🔍 Codex 214차 ①)
  if (a.coachQuiet || b.coachQuiet) out.coachQuiet = true;
  return out;
}

/** 같은 글의 두 사본 — 내 에세이 🎤(sayHow)는 더 해 본 쪽 · 🔶 받은 표시(sayPaid)는 하나라도 있으면 (v318 · 🔍 Codex 124차 #3 — 아빠 교정 쪽을 고르며 잃었다) */
function withSay(out, a, b) {
  const how = howRank(b.sayHow) > howRank(a.sayHow) ? b.sayHow : a.sayHow;
  const paid = !!(a.sayPaid || b.sayPaid);
  if ((howRank(how) < 0 || out.sayHow === how) && (!paid || out.sayPaid)) return out;
  const o = { ...out };
  if (howRank(how) >= 0) o.sayHow = how;
  if (paid) o.sayPaid = true;
  return o;
}

/** 같은 글의 두 사본 — 💡 글감(topic·tw)은 한 쌍으로: 고른 사본에 없으면 다른 사본의 것 (v388 · 🔍 Codex 191차 #2 — 아빠 교정 쪽을 고르며 잃었다) */
function withTopic(out, a, b) {
  if (out.topic) return out;
  const src = a.topic ? a : b.topic ? b : null;
  if (!src) return out;
  return { ...out, topic: src.topic, tw: Array.isArray(src.tw) ? src.tw : [] };
}

/**
 * ✍️ 글 하나에 아빠 교정을 붙인다 (순수, 트랜잭션 안에서 부른다) — 똑같은 교정이면 아무 일도 안 한다:
 * 두 번 붙여넣기·두 창이 같은 교정을 동시에 붙여도 읽은 글이 "안 읽음"으로 돌아가지 않게 (Codex 35차 #5). 다른 교정이면 새로 (아빠가 다시 고쳐 줌).
 * 🤫 quiet = 「확인만」(v409) — 고쳐 준 글로 치되(📮에서 빠짐) 진우 화면 차례·📬 셈엔 안 든다 · 다른 교정이 오면 그 교정의 뜻을 따른다
 * @returns {boolean} 바뀌었는가
 */
export function fixEssayEntry(e, fixed, now = Date.now(), quiet = false) {
  if (!e || sameText(e.coachFix, fixed)) return false;
  e.coachFix = String(fixed).trim();
  e.fixedAt = now;
  e.readAt = 0; // 아이가 아직 안 읽음
  delete e.readHow; // 앞 교정을 읽은 꼴이다 (v314)
  if (quiet) e.coachQuiet = true; else delete e.coachQuiet;
  return true;
}

/**
 * 저장된 오늘 기록 + 증분 → 저장할 기록 (순수 함수).
 * 수치는 더하고, 플래그는 한 번 켜지면 유지, 문장 key는 합집합, ✍️ 글은 id로 갱신·추가.
 */
export function mergeDailyDelta(cur, date, delta) {
  const out = { ...emptyDaily(date), ...(cur || {}), date };
  out.doneKeys = [...(out.doneKeys || [])];
  out.essays = [...(out.essays || [])];
  const d = delta || {};
  for (const k of DAILY_SUMS) out[k] = (Number(out[k]) || 0) + (Number(d[k]) || 0);
  for (const k of DAILY_FLAGS) out[k] = !!(out[k] || d[k]);
  for (const key of (d.doneKeys || [])) if (!out.doneKeys.includes(key)) out.doneKeys.push(key);
  for (const k of DAILY_LISTS) { out[k] = [...(out[k] || [])]; for (const key of (d[k] || [])) if (!out[k].includes(key)) out[k].push(key); }
  for (const e of (d.essays || [])) {
    if (!e || !e.id) continue;
    const at = out.essays.findIndex((x) => x && x.id === e.id);
    // 다시 쓴 글은 갱신하되, 저장된 쪽에만 있는 것(아빠 교정 coachFix·readAt)은 남긴다 — 글이 바뀌었으면 그 교정은 지운다 (mergeEssayEntry)
    if (at >= 0) out.essays[at] = mergeEssayEntry(out.essays[at], e);
    else out.essays.push(e);
  }
  return out;
}

/** 증분만 더해서 저장 (한 트랜잭션에서 최신값 읽기 → 더하기 → 쓰기). 반환: 저장된 최신 기록 */
export async function applyDailyDelta(date, delta) {
  const db = await openDb();
  const tx = db.transaction('daily', 'readwrite');
  const store = tx.objectStore('daily');
  const cur = await promisify(store.get(date));
  const next = mergeDailyDelta(cur, date, delta);
  store.put(next);
  await txDone(tx);
  dailyChanged(date);
  return next;
}

/** 🔥 하루 기록이 바뀌었다고 알린다 (v455 — fireview가 듣고 불이 켜졌나 본다) · 창이 없는 곳(node 시험)에선 아무것도 안 한다 */
function dailyChanged(date) {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('shincoach:daily', { detail: { date } }));
    }
  } catch { /* 알림이 안 돼도 저장은 끝났다 */ }
}

/**
 * "하루 한 번/N번"을 선점한다 — 자리가 남아 있을 때만 +1 하고 won: true.
 * 판정이 트랜잭션 안에 있으므로 두 창이 동시에 불러도 **한 쪽만** 받는다.
 * 플래그(하루 한 번)도 max 1로 같이 쓴다 — mergeDailyDelta가 DAILY_FLAGS를 boolean으로
 * 되돌리고 Number(true)는 1이라, 세는 규칙 하나로 둘 다 맞는다.
 * max를 안 주면 상한 없이 세기만 한다 (증분이 사라지지 않게).
 * max가 함수면 저장된 오늘 기록으로 상한을 셈한다 — 🎮 게임 판(v307)은 그날 공부 시간이 상한이라 같은 트랜잭션에서 다시 본다
 * @returns {Promise<{won:boolean, count:number, daily:object}>}
 */
export async function claimDailyCount(date, field, max) {
  const db = await openDb();
  const tx = db.transaction('daily', 'readwrite');
  const store = tx.objectStore('daily');
  const cur = await promisify(store.get(date));
  const have = (cur && Number(cur[field])) || 0;
  const lim = typeof max === 'function' ? max(cur || emptyDaily(date)) : max;
  if (lim !== undefined && have >= lim) { await txDone(tx); return { won: false, count: have, daily: cur || emptyDaily(date) }; }
  const next = mergeDailyDelta(cur, date, { [field]: 1 });
  store.put(next);
  await txDone(tx);
  return { won: true, count: next[field], daily: next };
}

/**
 * 선점한 것 하나를 돌려준다 — 🎮 게임 판을 썼는데 판이 시작도 못 했을 때(그 사이 닫힘·게임이 깨짐, 🔍 Codex 113차 #1).
 * 0 아래로는 안 내려간다(다른 창·옛 기록과 섞여도) · 한 트랜잭션에서 읽고 쓴다
 * @returns {Promise<{released:boolean, count:number, daily:object}>}
 */
export async function releaseDailyCount(date, field) {
  const db = await openDb();
  const tx = db.transaction('daily', 'readwrite');
  const store = tx.objectStore('daily');
  const cur = await promisify(store.get(date));
  const have = (cur && Number(cur[field])) || 0;
  if (!(have > 0)) { await txDone(tx); return { released: false, count: Math.max(0, have), daily: cur || emptyDaily(date) }; }
  const next = mergeDailyDelta(cur, date, { [field]: -1 });
  store.put(next);
  await txDone(tx);
  return { released: true, count: next[field], daily: next };
}

/**
 * ⏳ 시간 연장권 쓰기 규칙 (순수) — 가방에서 하나 빼고 오늘 기록의 그 과목 수(field)를 +1.
 * 하루 한도(max)와 가방을 **같은 자리에서** 본다. 고친 프로필 복사본은 profile에 그대로 (호출부가 저장).
 * @returns {{ok:boolean, why?:'cap'|'none', daily:object}}
 */
export function extendRule(profile, curDaily, date, field, itemId, max) {
  const used = (curDaily && Number(curDaily[field])) || 0;
  if (!(Number(max) > 0) || used >= Number(max)) return { ok: false, why: 'cap', daily: curDaily || emptyDaily(date) };
  if ((Number(profile.items[itemId]) || 0) < 1) return { ok: false, why: 'none', daily: curDaily || emptyDaily(date) };
  addCount(profile.items, itemId, -1);
  return { ok: true, daily: mergeDailyDelta(curDaily, date, { [field]: 1 }) };
}

/**
 * ⏳ 시간 연장권 쓰기 — `profile`(가방)과 `daily`(오늘 쓴 수)를 **한 트랜잭션에서**.
 * 둘을 따로 쓰면 두 창이 같은 연장권 하나로 두 번 늘리거나, 가방에서는 빠졌는데 시간은 안 늘어난다.
 * @returns {Promise<{ok:boolean, why?:string, profile:object, daily:object}>}
 */
export async function applyExtend(date, field, itemId, max) {
  const db = await openDb();
  const tx = db.transaction(['profile', 'daily'], 'readwrite');
  const ps = tx.objectStore('profile');
  const ds = tx.objectStore('daily');
  const curP = (await promisify(ps.get('me'))) || emptyProfile();
  const curD = await promisify(ds.get(date));
  const next = cloneProfile(curP);
  const r = extendRule(next, curD, date, field, itemId, max);
  if (!r.ok) { await txDone(tx); return { ...r, profile: curP }; }
  next.updatedAt = nextStamp(curP);
  ps.put(next);
  ds.put(r.daily);
  await txDone(tx);
  return { ...r, profile: next };
}

/**
 * 🔶 따라 말하기 영어스톤 규칙 (순수, 2026-10-15 v263) — 오늘 처음 통과한 문장(speakFirstKeys)이 every개 모일 때마다 하나, 하루 max개.
 * 받을 만하면 오늘 받은 수(speakStones) +1과 가방 🔶 +1을 **같은 자리에서** (Codex 74차 #4: 선점과 가방을 따로 쓰면 그 사이에 꺼질 때 영영 잃는다).
 * 고친 프로필 복사본은 profile에 그대로 (호출부가 저장)
 * @returns {{ok:boolean, why?:'none', daily:object}}
 */
export function speakStoneRule(profile, curDaily, date, every, max) {
  const have = (curDaily && Number(curDaily.speakStones)) || 0;
  const n = curDaily && Array.isArray(curDaily.speakFirstKeys) ? curDaily.speakFirstKeys.length : 0;
  if (have >= Number(max) || Math.floor(n / Math.max(1, Number(every) || 1)) <= have) return { ok: false, why: 'none', daily: curDaily || emptyDaily(date) };
  addCount(profile.items, STONE_ENGLISH.id, 1);
  return { ok: true, daily: mergeDailyDelta(curDaily, date, { speakStones: 1 }) };
}

/**
 * 🔶 따라 말하기 영어스톤 받기 — `profile`(가방)과 `daily`(문턱·받은 수)를 **한 트랜잭션에서** (⏳ 연장권 applyExtend와 같은 모양).
 * 두 창이 같은 문턱에서 불러도 하나만 · 문턱 전에는 없다 · 저장이 안 되면 둘 다 안 바뀐다(다음에 다시 본다)
 * @returns {Promise<{ok:boolean, why?:string, profile:object, daily:object}>}
 */
export async function applySpeakStone(date, every, max) {
  const db = await openDb();
  const tx = db.transaction(['profile', 'daily'], 'readwrite');
  const ps = tx.objectStore('profile');
  const ds = tx.objectStore('daily');
  const curP = (await promisify(ps.get('me'))) || emptyProfile();
  const curD = await promisify(ds.get(date));
  const next = cloneProfile(curP);
  const r = speakStoneRule(next, curD, date, every, max);
  if (!r.ok) { await txDone(tx); return { ...r, profile: curP }; }
  next.updatedAt = nextStamp(curP);
  ps.put(next);
  ds.put(r.daily);
  await txDone(tx);
  return { ...r, profile: next };
}

/**
 * 🔶 에세이 🎤 영어스톤 규칙 (순수, 2026-10-22 v318) — 고친 문장(내 에세이·아빠 교정)을 🎤로 따라 읽어 통과하면 그 문장(key)에 한 번, 하루 max개.
 * 받을 만하면 받은 수·받은 문장과 가방 🔶 +1을 **같은 자리에서** (따라 말하기 speakStoneRule과 같은 모양 — 선점과 가방을 따로 쓰면 그 사이에 꺼질 때 잃는다)
 * @returns {{ok:boolean, why?:'none', daily:object}}
 */
export function essaySayStoneRule(profile, curDaily, date, key, max, rec = null) {
  const have = (curDaily && Number(curDaily.essaySayStones)) || 0;
  const keys = curDaily && Array.isArray(curDaily.essaySayKeys) ? curDaily.essaySayKeys : [];
  // rec = 그 글(하루 기록 essays의 한 줄) — 받은 표시(sayPaid)는 글에 남아 날을 넘어도 한 번 (🔍 Codex 124차 #1: 그날 목록만 보면 다음 날 같은 교정에서 또 받았다)
  if (!key || have >= Number(max) || keys.includes(key) || (rec && rec.sayPaid)) return { ok: false, why: 'none', daily: curDaily || emptyDaily(date) };
  addCount(profile.items, STONE_ENGLISH.id, 1);
  return { ok: true, daily: mergeDailyDelta(curDaily, date, { essaySayStones: 1, essaySayKeys: [key] }) };
}

/**
 * 🔶 에세이 🎤 영어스톤 받기 — 가방 · 오늘 기록(받은 수·받은 문장) · 그 글의 받은 표시를 **한 트랜잭션에서** (applySpeakStone과 같은 모양)
 * entry = { date: 그 글이 적힌 날, id } — 아빠 교정은 쓴 날이 오늘과 다를 수 있다 · 글을 못 찾으면 오늘 목록만으로 (받을 몫을 잃지 않게)
 */
export async function applyEssaySayStone(date, key, max, entry = null) {
  const db = await openDb();
  const tx = db.transaction(['profile', 'daily'], 'readwrite');
  const ps = tx.objectStore('profile');
  const ds = tx.objectStore('daily');
  const curP = (await promisify(ps.get('me'))) || emptyProfile();
  const curD = await promisify(ds.get(date));
  const sameDay = !entry || !entry.date || entry.date === date;
  const curE = sameDay ? null : await promisify(ds.get(entry.date));
  const find = (d) => (entry && d && Array.isArray(d.essays) ? d.essays.find((x) => x && x.id === entry.id) || null : null);
  const next = cloneProfile(curP);
  const r = essaySayStoneRule(next, curD, date, key, max, find(sameDay ? curD : curE));
  if (!r.ok) { await txDone(tx); return { ...r, profile: curP }; }
  const mark = find(sameDay ? r.daily : curE);
  if (mark) mark.sayPaid = true;
  next.updatedAt = nextStamp(curP);
  ps.put(next);
  ds.put(r.daily);
  if (mark && !sameDay) ds.put(curE);
  await txDone(tx);
  return { ...r, profile: next };
}

/**
 * "이 열쇠는 오늘 한 번, 열쇠 종류는 하루 max개" — 트랜잭션 선점 (🔶 영어스톤: 같은 복습 회차를 두 창이 끝내도 한쪽만, 하루 2회차까지).
 * @returns {Promise<{won:boolean, daily:object}>}
 */
export async function claimDailyKey(date, field, key, max) {
  const db = await openDb();
  const tx = db.transaction('daily', 'readwrite');
  const store = tx.objectStore('daily');
  const cur = await promisify(store.get(date));
  const have = (cur && Array.isArray(cur[field])) ? cur[field] : [];
  if (have.includes(key) || (max !== undefined && have.length >= max)) { await txDone(tx); return { won: false, daily: cur || emptyDaily(date) }; }
  const next = mergeDailyDelta(cur, date, { [field]: [key] });
  store.put(next);
  await txDone(tx);
  return { won: true, daily: next };
}

/**
 * 오늘 기록 하나를 트랜잭션 안에서 고쳐 쓴다 (읽기 → updater → 쓰기).
 * 밖에서 읽어둔 사본으로 통째로 덮어쓰면 그 사이 아이가 공부한 기록이 날아간다.
 * @param {(cur:object) => object|null} updater null을 주면 저장하지 않음
 */
async function editDaily(date, updater) {
  const db = await openDb();
  const tx = db.transaction('daily', 'readwrite');
  const store = tx.objectStore('daily');
  const cur = await promisify(store.get(date));
  if (!cur) { await txDone(tx); return null; }
  const next = updater({ ...cur, essays: (cur.essays || []).map((e) => ({ ...e })) });
  if (next) store.put(next);
  await txDone(tx);
  return next;
}

export async function listDaily() {
  const db = await openDb();
  const tx = db.transaction('daily', 'readonly');
  const all = await promisify(tx.objectStore('daily').getAll());
  return all.sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** ✍️ 날짜별로 흩어진 에세이를 한 줄로 (최신이 뒤). 부모 화면·아이 화면이 함께 쓴다 */
export async function listEssays() {
  const days = await listDaily();
  const out = [];
  for (const d of days) {
    for (const e of (d.essays || [])) if (e && e.id) out.push({ ...e, date: d.date });
  }
  return out;
}

/**
 * ✍️ 부모가 고쳐 준 문장을 해당 에세이에 붙인다.
 * 며칠 전 글도 고쳐 줄 수 있으므로 날짜 기록을 훑어 id로 찾는다.
 * @param {Array<{id:string, fixed:string, quiet?:boolean}>} fixes
 * @returns {Promise<number>} 실제로 붙은 문장 수
 */
export async function applyEssayFixes(fixes) {
  if (!fixes || !fixes.length) return 0;
  // ★ (2026-10-06) 날짜가 있는 교정은 그날 글에만 — 같은 배운 문장으로 다른 날 쓴 글은 id가 같아서, id로만 붙이면
  //   그 문장의 모든 날 글(이미 고쳐 준 글까지)이 덮어써지고 "안 읽음"으로 돌아갔다.
  //   날짜가 없는 교정(옛 붙여넣기)은 아직 안 고친 글에만 붙인다.
  const dated = new Map(fixes.filter((f) => f && f.date).map((f) => [`${f.date}|${f.id}`, f.fixed]));
  const undated = new Map(fixes.filter((f) => f && !f.date).map((f) => [f.id, f.fixed]));
  // 🤫 확인만 (v409) — 고친 글과 같은 열쇠로 따로 들고 간다
  const hush = fixes.filter((f) => f && f.quiet === true);
  const quietDated = new Set(hush.filter((f) => f.date).map((f) => `${f.date}|${f.id}`));
  const quietUndated = new Set(hush.filter((f) => !f.date).map((f) => f.id));
  const pick = (date, e) => (dated.has(`${date}|${e.id}`) ? dated.get(`${date}|${e.id}`) : !e.coachFix && undated.has(e.id) ? undated.get(e.id) : null);
  const days = await listDaily();
  let n = 0;
  for (const day of days) {
    if (!Array.isArray(day.essays) || !day.essays.some((e) => e && e.id && pick(day.date, e) !== null)) continue;
    // 밖에서 읽어둔 사본을 그대로 쓰면 그 사이 아이가 공부한 기록을 덮어쓴다 → 트랜잭션 안에서 다시 읽고 고친다
    let touched = 0;
    await editDaily(day.date, (d) => {
      const now = Date.now();
      for (const e of (d.essays || [])) {
        if (!e || !e.id) continue;
        const fixed = pick(day.date, e);
        if (fixed === null) continue;
        const k = `${day.date}|${e.id}`;
        const hushed = dated.has(k) ? quietDated.has(k) : quietUndated.has(e.id); // pick과 같은 줄의 뜻
        if (fixEssayEntry(e, fixed, now, hushed)) touched++; // 똑같은 교정이면 그대로 (읽은 글을 "안 읽음"으로 돌리지 않게)
      }
      return touched ? d : null;
    });
    n += touched;
  }
  return n;
}

/**
 * ✍️ 아빠 교정문을 앱에 반영한다 — 태블릿에 손으로 옮겨 적지 않아도 되게.
 * ★ (2026-10-07 Codex 35차 #1) 예전엔 공개 저장소의 coach/fixes.json(배포)으로 왔다 — 진우 글이 날짜와 함께 인터넷에 실렸다.
 *   이제 **비공개 저장소**(shincoach-data) essay/fixes.json을 이 기기 열쇠로 읽는다 (📤 기록 보내기와 같은 열쇠). 배포도 필요 없다.
 *   열쇠가 없거나 오프라인이면 아무것도 안 한다 (학습에는 영향 없음).
 * 이미 고쳐진 글은 건드리지 않으므로 여러 번 불려도 안전하다.
 * @returns {Promise<number>} 새로 붙은 문장 수
 */
export async function syncCoachFixes() {
  const { readPrivateList, PRIVATE_FIXES } = await import('./upload.js');
  const list = await readPrivateList(PRIVATE_FIXES);
  if (!list.length) return 0;
  const { matchFixes } = await import('./essay.js');
  const entries = await listEssays();
  const fixes = matchFixes(entries, list);
  return fixes.length ? applyEssayFixes(fixes) : 0;
}

/** 하루치 기록에서 에세이 하나에 readAt을 찍는다 (트랜잭션 안에서) */
async function markReadIn(date, id, how) {
  let ok = false;
  await editDaily(date, (d) => {
    const e = (d.essays || []).find((x) => x && x.id === id);
    if (!e) return null;
    if (!(Number(e.readAt) > 0)) e.readAt = Date.now(); // 처음 본 때 — 두 창이 함께 띄웠으면 먼저 넘긴 쪽 (v314)
    if (howRank(how) > howRank(e.readHow)) e.readHow = how; // 📬 어떻게 읽고 넘어갔나 — 더 해 본 쪽 (v314 · 모르는 값은 순위 -1이라 안 적음)
    ok = true;
    return d;
  });
  return ok;
}

/**
 * ✍️ 아이가 아빠 교정문을 읽었다고 표시 (한 번만 보여주기 위해).
 * `listEssays()`가 항목마다 날짜를 붙여 주므로 부르는 쪽이 date를 넘기면 바로 그 날만 연다.
 * (안 넘기면 날짜를 찾느라 기록 전체를 훑는다)
 * how = 📬 어떻게 읽고 넘어갔나 READ_HOW (v314 — 📤 usage/feedback.md · 모르는 값이면 시각만)
 */
export async function markEssayRead(id, date, how) {
  if (date) return markReadIn(date, id, how);
  for (const day of await listDaily()) {
    if (!(day.essays || []).some((x) => x && x.id === id)) continue;
    if (await markReadIn(day.date, id, how)) return true;
  }
  return false;
}

/**
 * ✍️ 내 에세이를 쓰고 나서 고친 문장을 🎤로 따라 읽었나 (v318, 📤 usage/feedback.md) — how는 READ_HOW(pass·try·skip) · 더 해 본 쪽
 * 오늘 쓴 글이라 날짜를 넘긴다 · 글을 다시 쓰면(mergeEssayEntry) 지워진다 · 못 찾으면 false
 */
export async function markEssaySaid(id, date, how) {
  if (!date || howRank(how) < 0) return false;
  let ok = false;
  await editDaily(date, (d) => {
    const e = (d.essays || []).find((x) => x && x.id === id);
    if (!e) return null;
    if (howRank(how) > howRank(e.sayHow)) e.sayHow = how;
    ok = true;
    return d;
  });
  return ok;
}

/** 단어 조회 기록 누적 (views: 패널이 열린 채 보임, taps: 직접 눌러서 펼침) */
export async function bumpVocabViews(entries, tapped) {
  if (!entries.length) return;
  const db = await openDb();
  const tx = db.transaction('vocabViews', 'readwrite');
  const store = tx.objectStore('vocabViews');
  for (const e of entries) {
    const cur = await promisify(store.get(e.term));
    const rec = cur || { word: e.term, meaning: e.meaning, kind: e.kind, views: 0, taps: 0, lastAt: 0, sentence: '', box: 0, dueAt: '', quizzes: 0, quizPass: 0, reviewedAt: 0 };
    rec.views++;
    if (tapped) rec.taps++;
    rec.lastAt = Date.now();
    rec.sentence = e.sentence || rec.sentence;
    rec.meaning = e.meaning || rec.meaning;
    store.put(rec);
  }
  await txDone(tx);
}

/**
 * 🔁 단어 복습 결과 저장.
 * 미리 계산한 절대값(box·횟수)을 넘기면, 콘텐츠를 열 때 읽어둔 옛 값으로 최신 기록을
 * 덮어쓴다 (두 창이 같은 quizzes를 읽으면 둘 다 +1 한 값을 쓴다 — Codex #6).
 * 그래서 **트랜잭션 안에서 읽은 최신 기록**을 updater에 넘겨 거기서 계산하게 한다.
 * @param {(cur:object) => object} updater 최신 기록 → 덮어쓸 필드
 * @returns {Promise<object|null>} 저장된 기록 (없는 단어면 null)
 */
export async function updateVocabReview(word, updater) {
  const db = await openDb();
  const tx = db.transaction('vocabViews', 'readwrite');
  const store = tx.objectStore('vocabViews');
  const cur = await promisify(store.get(word));
  if (!cur) { await txDone(tx); return null; }
  const next = { ...cur, ...updater(cur), reviewedAt: Date.now() };
  store.put(next);
  await txDone(tx);
  return next;
}

/**
 * 🔤 단어 이어 주기에 쓴 단어들을 "썼다"고 표시 (한 트랜잭션에 모아서).
 * 이 표시가 있어야 다음 판은 **새 단어가 또 20개 모일 때까지** 안 열린다.
 * 한 건씩 updateVocabReview를 부르면 트랜잭션이 20번 열려 느리고, 중간에 끊기면 반만 표시된다.
 */
export async function markVocabMatched(words, at = Date.now()) {
  const list = [...new Set((words || []).filter(Boolean))];
  if (!list.length) return 0;
  const db = await openDb();
  const tx = db.transaction('vocabViews', 'readwrite');
  const store = tx.objectStore('vocabViews');
  let n = 0;
  for (const w of list) {
    const cur = await promisify(store.get(w));
    if (!cur || cur.matchedAt) continue; // 이미 다른 창이 가져간 묶음 → 보상도 그쪽 몫
    store.put({ ...cur, matchedAt: at });
    n++;
  }
  await txDone(tx);
  return n; // 0이면 이번 판은 다른 창이 먼저 끝낸 것 (보상을 두 번 주지 않는다)
}

export async function listVocabViews() {
  const db = await openDb();
  const tx = db.transaction('vocabViews', 'readonly');
  return promisify(tx.objectStore('vocabViews').getAll());
}

// ───────────────────── 🎮 캐릭터 그림 ─────────────────────

/**
 * 받아 둔 그림 전부 (🎨 일러스트 · 🕺 도트 · 🌈 이로치 · ⭐ 변신 — 전부 PokeAPI에서 받은 Blob 캐시).
 * ★ getAll은 **한 장이라도** 곁 파일이 깨지면 통째로 실패한다 — v68 영상 목록과 같은 함정 (2026-09-29).
 *   그러면 그림 목록이 0마리가 되어 🎯 잡기 후보가 없고, 수학 "받은 몬스터볼 — 던지기"가 눌러도 아무 일이 없었다
 *   (껐다 켜도 같은 파일이 깨져 있으니 그대로). → 실패하면 한 장씩 읽고, 못 읽는 칸은 지운다.
 *   전부 다시 받을 수 있는 캐시라 지워도 잃는 것이 없고, 지워 두면 "안 받은 것"으로 보여 자동 받기가 새로 받는다
 */
export async function getCharacters() {
  const db = await openDb();
  const store = (mode) => db.transaction('characters', mode).objectStore('characters');
  try {
    return await promisify(store('readonly').getAll());
  } catch (err) {
    console.warn('그림을 한꺼번에 못 읽었어요 — 한 장씩 읽어요:', err && err.name, err && err.message);
  }
  const keys = await promisify(store('readonly').getAllKeys());
  const readOne = (k) => promisify(store('readonly').get(k));
  const first = await readEach(keys, readOne);
  // ★ 실패를 다 "깨짐"으로 보지 않는다 — 트랜잭션이 끊기는 등 **일시적인** 실패는 한 번 더 읽고, 지우지 않는다 (Codex 12차 #4)
  const again = first.failed.filter((f) => !isCorruptReadError(f.error));
  const second = again.length ? await readEach(again.map((f) => f.key), readOne) : { records: [], failed: [] };
  const corrupt = [...first.failed, ...second.failed].filter((f) => isCorruptReadError(f.error)).map((f) => f.key);
  if (corrupt.length) {
    console.warn(`깨진 그림 ${corrupt.length}장을 지워요 (다시 받으면 돼요):`, corrupt);
    for (const k of corrupt) await deleteIfStillBroken(db, k);
  }
  return [...first.records, ...second.records];
}

/**
 * 곁 파일이 사라진 **확실한 깨짐**인가 — 이것만 지운다. 크롬은 "Data lost due to missing file"(UnknownError)이나
 * NotReadableError로 알린다. AbortError·TransactionInactiveError처럼 잠깐의 실패는 아니다 (Codex 12차 #4)
 */
export function isCorruptReadError(err) {
  if (!err) return false;
  const name = String(err.name || '');
  const msg = String(err.message || '');
  if (name === 'NotReadableError') return true;
  return /missing file|data lost|not ?readable|could not read|file (?:not found|was deleted)/i.test(msg);
}

/**
 * 한 쓰기 트랜잭션 안에서 **다시 읽어 보고** 여전히 깨져 있을 때만 지운다.
 * 따로 읽고 나중에 지우면, 그 사이 새로 받아 덮어쓴 멀쩡한 그림까지 지운다 (Codex 12차 #3).
 * 읽기 실패의 기본 동작(트랜잭션 중단)은 막아야 delete가 산다.
 * @returns {Promise<boolean>} 지웠는가
 */
export function deleteIfStillBroken(db, key) {
  return new Promise((resolve) => {
    let tx;
    try { tx = db.transaction('characters', 'readwrite'); } catch { resolve(false); return; }
    const st = tx.objectStore('characters');
    let deleted = false;
    const req = st.get(key);
    req.onerror = (e) => {
      e.preventDefault();
      if (isCorruptReadError(req.error)) { st.delete(key); deleted = true; }
    };
    tx.oncomplete = () => resolve(deleted);
    tx.onabort = () => resolve(false);
  });
}

/**
 * 키마다 따로 읽는다 — 하나가 실패해도 나머지는 살린다 (읽는 함수를 받는 순수 함수라 테스트할 수 있다).
 * @param {Array} keys
 * @param {(key:any) => Promise<any>} readOne
 * @returns {Promise<{records:Array, failed:Array<{key:any, error:any}>}>} failed = 읽다 실패한 키와 그 까닭
 */
export async function readEach(keys, readOne) {
  const records = [];
  const failed = [];
  for (const k of keys || []) {
    try {
      const r = await readOne(k);
      if (r) records.push(r);
    } catch (error) {
      failed.push({ key: k, error });
    }
  }
  return { records, failed };
}

export async function putCharacter(rec) {
  const db = await openDb();
  const tx = db.transaction('characters', 'readwrite');
  tx.objectStore('characters').put(rec);
  await txDone(tx);
}

export async function clearCharacters() {
  const db = await openDb();
  const tx = db.transaction('characters', 'readwrite');
  tx.objectStore('characters').clear();
  await txDone(tx);
}

// ───────────────────── ⚡ 프로필 ─────────────────────

export async function getProfile() {
  const db = await openDb();
  const tx = db.transaction('profile', 'readonly');
  return promisify(tx.objectStore('profile').get('me'));
}

// ── 프로필 규칙 ──
// 규칙은 **순수 함수**로 두고 트랜잭션은 mutateProfile 한 곳만 연다.
// 규칙이 트랜잭션 안에 들어가 있으면 node 테스트에서 indexedDB가 없어 조용히 폴백으로 새고,
// 정작 태블릿에서 도는 경로에 테스트가 하나도 안 붙는다 (오늘 실제로 그랬다).

/** 프로필 기본값 */
export function emptyProfile() {
  // unlockBase = 🎟️ 직전 교환권을 산 시점의 학습 누적치 { done, reviewed }.
  // 다음 영상 조건은 여기서부터 다시 센다 (null이면 아직 기준선을 안 잡은 것)
  return { id: 'me', xp: 0, caught: {}, throws: 0, catches: 0, coins: 0, coinsEarned: 0, items: {}, mons: {}, partner: null, unlockBase: null, eggs: [], stonesSpent: 0, giftsGiven: {}, fusions: {}, trades: {}, parcels: {}, sales: {}, korDone: {}, korMiss: {}, korQMiss: {}, korReads: [], korThrow: { earned: 0, used: 0, refunded: 0 }, korWords: {}, korWordDay: {}, korPuzzle: {}, korPuzzleDay: {}, korWrites: {}, nonsul: {}, nonsulDay: {}, nonsulNewsDay: {}, nonsulThrow: { earned: 0, used: 0, refunded: 0 }, grammar: {}, grammarDay: {}, grammarKnown: {}, grammarSeen: {}, grammarMiss: {}, grammarDiag: 0, grammarGift: { n: 0, day: 0, id: 0 }, grammarVideo: {}, spell: {}, spellDay: {}, spellSeen: {}, letters: { start: 0, seen: {}, sent: [], star: 0 }, zyg: zygOf(null), rocketWon: 0, rocketLost: 0, rocketCur: null, rocketDone: {}, rocketLast: {}, restsDone: {}, updatedAt: 0 };
}

/** 🏠 진우네 집 복사 — 방·놓은 가구까지 (규칙이 고쳐도 원본이 안 바뀌게) · 없으면 undefined */
export function copyHouse(h) {
  if (!h || typeof h !== 'object' || Array.isArray(h)) return undefined;
  // 💊 쉬는 캡슐의 rest도 새 객체로 (규칙이 고쳐도 원본이 안 바뀌게)
  const item = (it) => ({ ...it, ...(it && it.rest && typeof it.rest === 'object' ? { rest: { ...it.rest } } : {}) });
  const out = { ...h, rooms: (Array.isArray(h.rooms) ? h.rooms : []).map((r) => ({ ...r, items: (Array.isArray(r && r.items) ? r.items : []).map(item) })) };
  if (Array.isArray(h.parked)) out.parked = h.parked.map((r) => (r && typeof r === 'object' ? { ...r } : r)); // 💊 맡겨 둔 휴식도 (Codex 47차 #1)
  if (h.fridge && typeof h.fridge === 'object' && !Array.isArray(h.fridge)) out.fridge = { ...h.fridge }; // 🧊 냉장고 안도 새 객체로 (v436)
  return out;
}

/** 규칙이 마음껏 고칠 수 있게 얕은 복사 (하위 객체까지) */
export function cloneProfile(p) {
  const cur = p || emptyProfile();
  return { ...emptyProfile(), ...cur, ...(cur.house ? { house: copyHouse(cur.house) } : {}), ...(cur.avatar ? { avatar: copyAvatar(cur.avatar) } : {}), ...(cur.homePlay ? { homePlay: copyPlay(cur.homePlay) } : {}), ...(cur.homePhotos ? { homePhotos: copyPhotos(cur.homePhotos) } : {}), ...(cur.homeGuest ? { homeGuest: copyGuest(cur.homeGuest) } : {}), ...(cur.cook ? { cook: copyCook(cur.cook) } : {}), ...(cur.bday ? { bday: copyBday(cur.bday) } : {}), ...(cur.hall ? { hall: copyHall(cur.hall) } : {}), ...(cur.isle ? { isle: copyIsle(cur.isle) } : {}), ...(cur.wx ? { wx: copyWx(cur.wx) } : {}), ...(cur.stock ? { stock: copyStock(cur.stock) } : {}), ...(cur.journey ? { journey: copyJourney(cur.journey) } : {}), ...(cur.fishing ? { fishing: copyLake(cur.fishing) } : {}), ...(cur.aquarium ? { aquarium: copyAqua(cur.aquarium) } : {}), ...(cur.aquaTour ? { aquaTour: copyTour(cur.aquaTour) } : {}), ...(cur.piano ? { piano: copyPiano(cur.piano) } : {}), ...(cur.enTest ? { enTest: copyEnTest(cur.enTest) } : {}), ...(cur.film ? { film: copyFilm(cur.film) } : {}), ...(cur.enThrow ? { enThrow: throwsOf(cur.enThrow) } : {}), caught: { ...(cur.caught || {}) }, items: { ...(cur.items || {}) }, mons: { ...(cur.mons || {}) }, eggs: (cur.eggs || []).map((e) => ({ ...e, days: [...((e && e.days) || [])] })), giftsGiven: { ...(cur.giftsGiven || {}) }, fusions: copyFusions(cur.fusions), trades: copyTrades(cur.trades), parcels: { ...(cur.parcels || {}) }, sales: copySales(cur.sales), ...(cur.miles ? { miles: milesOf(cur.miles) } : {}), rocketCur: copyRocketCur(cur.rocketCur), rocketDone: { ...(cur.rocketDone || {}) }, rocketLast: { ...(cur.rocketLast || {}) }, korDone: copyRestsDone(cur.korDone), korMiss: missOf(cur.korMiss), korQMiss: qMissOf(cur.korQMiss), korReads: readsOf(cur.korReads), korThrow: throwsOf(cur.korThrow), korWords: wordsOf(cur.korWords), korWordDay: wordDaysOf(cur.korWordDay), korPuzzle: wordsOf(cur.korPuzzle), korPuzzleDay: wordDaysOf(cur.korPuzzleDay), korDrip: dripOf(cur.korDrip), korMatch: matchedOf(cur.korMatch), korWrites: writesOf(cur.korWrites), nonsul: wordsOf(cur.nonsul), nonsulDay: wordDaysOf(cur.nonsulDay), nonsulNewsDay: wordDaysOf(cur.nonsulNewsDay), nonsulThrow: throwsOf(cur.nonsulThrow), grammar: wordsOf(cur.grammar), grammarDay: wordDaysOf(cur.grammarDay), grammarKnown: knownOf(cur.grammarKnown), grammarSeen: seenOf(cur.grammarSeen), grammarMiss: gMissOf(cur.grammarMiss), grammarDiag: diagOf(cur.grammarDiag), grammarGift: giftOf(cur.grammarGift), grammarVideo: videoSeenOf(cur.grammarVideo), spell: wordsOf(cur.spell), spellDay: wordDaysOf(cur.spellDay), spellSeen: spellSeenOf(cur.spellSeen), letters: lettersOf(cur.letters), zyg: zygOf(cur.zyg), restsDone: copyRestsDone(cur.restsDone) };
}

/** 💊 받은/꺼낸 휴식 { id: 때 } — 객체가 아니면(깨진 백업) 빈 것 */
export function copyRestsDone(d) {
  return d && typeof d === 'object' && !Array.isArray(d) ? { ...d } : {};
}

/** 개수 맵에 더하고 0 이하는 지움 (가방·잡은 마릿수 공용) */
function addCount(map, id, n) {
  const next = (map[id] || 0) + n;
  if (next > 0) map[id] = next; else delete map[id];
}

/**
 * 프로필 트랜잭션 한 번: 최신 프로필을 읽어 규칙에 넘기고, 규칙이 고친 것을 저장한다.
 * 규칙이 `{ ok: false }`를 돌려주면 아무것도 쓰지 않는다 (코인·재료가 모자란 경우).
 * @param {(profile:object) => object|void} rule 복사본을 고치고 결과를 돌려주는 순수 함수
 */
/**
 * 프로필 저장 시각 — 늘 직전 값보다 크다 (Codex 32차 #3). 백업 병합은 코인·가방을 "나중에 저장된 쪽"으로 통째로 쓰는데,
 * 태블릿 시계가 뒤로 가면 판 기록·구호품 기록(합집합)만 남고 코인·가방은 옛것이 됐다 (판 기록은 있는데 코인이 없다)
 */
export function nextStamp(cur, now = Date.now()) {
  return Math.max(now, (Number(cur && cur.updatedAt) || 0) + 1);
}

async function mutateProfile(rule) {
  const db = await openDb();
  const tx = db.transaction('profile', 'readwrite');
  const store = tx.objectStore('profile');
  const cur = (await promisify(store.get('me'))) || emptyProfile();
  const next = cloneProfile(cur);
  const out = rule(next) || {};
  if (out.ok === false) { await txDone(tx); return { ...out, profile: cur }; }
  next.updatedAt = nextStamp(cur);
  store.put(next);
  await txDone(tx);
  return { ...out, profile: next };
}

// ── 🔢 수학 진도 ──
// `profile` 스토어에 id 'math' 레코드 하나로 둔다 (스키마를 안 올린다 — v68 이후 불변).
// 개념마다 { box, dueAt, passes, fails, lastAt } — 영어 문장 복습과 같은 라이트너 규칙.
// 백업 병합은 mergeStatRecord의 'math' 가지에서 따로 한다 ('me' 규칙을 태우면 concepts가 날아간다).

const MATH_ID = 'math';

export function emptyMath() {
  return { id: MATH_ID, concepts: {}, placed: {}, miss: {}, rounds: 0, log: [], updatedAt: 0 };
}

/** 개념 기록 복사 — kinds(얼굴별 [정답, 문항])·miss(개념별 오개념)는 안쪽 객체라 따로 복사한다 */
function cloneConcept(v) {
  const out = { ...v };
  if (v.kinds) { out.kinds = {}; for (const [k, a] of Object.entries(v.kinds)) out.kinds[k] = Array.isArray(a) ? [...a] : a; }
  if (v.miss) out.miss = { ...v.miss };
  if (Array.isArray(v.notes)) out.notes = v.notes.map((n) => ({ ...n }));
  if (v.cleared) out.cleared = { ...v.cleared };
  return out;
}

/** 🔢 수학 레코드 복사 — 규칙이 마음껏 고쳐도 원본이 안 바뀌게 (테스트에서도 쓴다) */
export function cloneMath(m) {
  // ★ sp(💎 스페셜)도 안쪽 pass 맵까지 새 객체로 — 얕게 복사하면 규칙이 **입력을 변형**한다
  //   (Codex가 daily에서 잡았던 것과 같은 함정)
  const out = { ...emptyMath(), ...m, concepts: {}, placed: { ...(m.placed || {}) }, miss: { ...(m.miss || {}) }, log: [...(Array.isArray(m.log) ? m.log : [])], ...(m.tot ? { tot: { ...m.tot } } : {}), ...(m.sp ? { sp: { ...m.sp, pass: { ...(m.sp.pass || {}) } } } : {}) };
  // 🎯 도전 문제도 sp와 같은 이유로 안쪽 맵까지 새 객체로
  if (m.chal) out.chal = { ...m.chal, ok: { ...(m.chal.ok || {}) }, tries: { ...(m.chal.tries || {}) }, done: { ...(m.chal.done || {}) }, ...(m.chal.rf ? { rf: { ...m.chal.rf } } : {}) };
  if (m.puzzle) out.puzzle = puzzleOf(m.puzzle); // 🧩 수학 퍼즐(v296) — 안쪽 맵까지 새 객체로
  if (m.detect) out.detect = detectOf(m.detect); // 🕵️ 나옹의 숙제(v299) — 안쪽 맵까지 새 객체로
  if (m.rest && typeof m.rest === 'object') out.rest = { ...m.rest }; // 🌱 학교 진도 먼저(v301) — 새 객체로
  if (m.unit && typeof m.unit === 'object') out.unit = { ...m.unit }; // 📐 단위 바꾸기 다지기(v392) — 새 객체로
  for (const [k, v] of Object.entries(m.concepts || {})) out.concepts[k] = cloneConcept(v);
  if (Array.isArray(m.asks)) out.asks = m.asks.map(cloneAsk); // ❓ 질문은 안쪽에 답장 배열이 있어 따로 복사
  return out;
}
function cloneAsk(a) {
  return { ...a, replies: (a.replies || []).map((r) => ({ ...r })), again: (a.again || []).map((r) => ({ ...r })) };
}

/**
 * ❓ 질문 병합 — id로 합치고, 같은 질문은 u(마지막 바뀐 시각)가 늦은 쪽의 상태를, 답장·되물음은 시각으로 합집합.
 * 번호(askSeq)는 큰 값. (두 기기가 같은 번호를 다른 질문에 줬으면 번호가 겹칠 수 있는데, 한 태블릿이라 두지 않는다)
 * @returns {{asks:Array, askSeq:number}}
 */
export function mergeAsks(cur, rec) {
  const byId = new Map();
  for (const x of (Array.isArray(cur && cur.asks) ? cur.asks : [])) if (x && x.id) byId.set(x.id, cloneAsk(x));
  // 시각+본문으로 합친다 — 같은 백업에서 갈라진 두 기기가 같은 밀리초에 다른 답장을 붙이면 시각만으로는 하나가 사라진다 (Codex 4차 #6)
  const uni = (a, b) => { const seen = new Map(); for (const r of [...(a || []), ...(b || [])]) { if (!r) continue; const k = `${r.t}|${r.text || r.kid || ''}`; if (!seen.has(k)) seen.set(k, { ...r }); } return [...seen.values()].sort((p, q) => p.t - q.t); };
  for (const x of (Array.isArray(rec && rec.asks) ? rec.asks : [])) {
    if (!x || !x.id) continue;
    const mine = byId.get(x.id);
    if (!mine) { byId.set(x.id, cloneAsk(x)); continue; }
    // 늦게 바뀐 쪽 — 시각이 같으면 진행이 더 된 쪽 (asked < answered < again < understood < fixed < closed)
    const RANK = { asked: 0, answered: 1, again: 2, understood: 3, fixed: 4, closed: 5 };
    const ux = Number(x.u) || 0; const um = Number(mine.u) || 0;
    const later = (ux > um || (ux === um && (RANK[x.status] || 0) > (RANK[mine.status] || 0))) ? x : mine;
    const merged = { ...later, replies: uni(mine.replies, x.replies), again: uni(mine.again, x.again), tries: Math.max(Number(mine.tries) || 0, Number(x.tries) || 0) };
    const readAt = Math.max(Number(mine.readAt) || 0, Number(x.readAt) || 0);
    if (readAt) merged.readAt = readAt; else delete merged.readAt;
    // 📬 마지막으로 본 답장(v314) — 더 나중 답장을 본 쪽 · 같은 답장이면 먼저 본 때 (차례와 상관없이 같게)
    const seenAtOf = (a) => (Number(a.seenAt) > 0 ? Number(a.seenAt) : Number.MAX_SAFE_INTEGER);
    const seen = [mine, x].filter((a) => (Number(a.seenT) || 0) > 0)
      .sort((a, b) => (Number(b.seenT) || 0) - (Number(a.seenT) || 0) || seenAtOf(a) - seenAtOf(b))[0];
    delete merged.seenT; delete merged.seenAt;
    if (seen) { merged.seenT = Number(seen.seenT); if (Number(seen.seenAt) > 0) merged.seenAt = Number(seen.seenAt); }
    byId.set(x.id, merged);
  }
  const asks = [...byId.values()].sort((a, b) => a.t - b.t);
  return { asks, askSeq: Math.max(Number(cur && cur.askSeq) || 0, Number(rec && rec.askSeq) || 0, ...asks.map((a) => Number(a.no) || 0)) };
}

export async function getMath() {
  const db = await openDb();
  const tx = db.transaction('profile', 'readonly');
  return (await promisify(tx.objectStore('profile').get(MATH_ID))) || emptyMath();
}

/**
 * 수학 진도를 한 트랜잭션에서 읽고-고치고-쓴다 (두 창이 열려 있어도 서로 덮어쓰지 않게).
 * @param {(m:object) => object|void} rule 복사본을 고치는 순수 함수
 */
export async function updateMath(rule) {
  const db = await openDb();
  const tx = db.transaction('profile', 'readwrite');
  const store = tx.objectStore('profile');
  const cur = (await promisify(store.get(MATH_ID))) || emptyMath();
  const next = cloneMath(cur);
  rule(next);
  next.id = MATH_ID;
  next.updatedAt = nextStamp(cur);
  store.put(next);
  await txDone(tx);
  return next;
}

/**
 * 🔢+⚡ 수학 진도와 아이 프로필을 **한 트랜잭션**에서 함께 고친다.
 *
 * ★ 왜 필요한가: 둘은 같은 `profile` 스토어에 있는데 지금까지 따로 썼다. 💎 스페셜처럼
 *   "진도에 적으면서 그 자리에서 보상을 주는" 곳에서는 그러면 안 된다 — 진도(🏅 배지·🏆 플래그)만
 *   저장되고 프로필 쓰기가 실패하면 **마스터볼·비스트볼·코인이 날아가고, 🏆는 한 번뿐이라 되찾을 수 없다**
 *   (Codex 11차 #1). 한 트랜잭션이면 둘 다 되거나 둘 다 안 된다.
 * @param {(m:object, p:object) => object} rule 수학 레코드와 프로필을 고치고 결과를 돌려주는 순수 함수
 * @returns {Promise<{out:object, math:object, profile:object}>}
 */
export async function updateMathAndProfile(rule) {
  const db = await openDb();
  const tx = db.transaction('profile', 'readwrite');
  const store = tx.objectStore('profile');
  const curMath = (await promisify(store.get(MATH_ID))) || emptyMath();
  const curMe = (await promisify(store.get('me'))) || emptyProfile();
  const m = cloneMath(curMath);
  const p = cloneProfile(curMe);
  const out = rule(m, p) || {};
  m.id = MATH_ID;
  m.updatedAt = nextStamp(curMath);
  p.id = 'me';
  p.updatedAt = nextStamp(curMe);
  store.put(m);
  store.put(p);
  await txDone(tx);
  return { out, math: m, profile: p };
}

/**
 * 🔢 두 수학 진도 병합 — 오개념 횟수·회차는 큰 값, 진단 여부는 OR.
 * 개념은 통째로 고르지 않는다 (Codex 리뷰 #7: 다른 기기의 늦은 실패가 앞선 통과를 지우고 사다리를 다시 잠갔다):
 *   done = OR · passes/fails = 큰 값 · lastAt = 큰 값 · 복습 일정(box·dueAt)은 **배운(done) 쪽 중 최근** 것
 */
export function mergeMath(cur, rec) {
  const out = cloneMath(cur || emptyMath());
  for (const [k, v] of Object.entries((rec && rec.concepts) || {})) {
    const mine = out.concepts[k];
    if (!mine) { out.concepts[k] = cloneConcept(v); continue; }
    const later = (Number(v.lastAt) || 0) > (Number(mine.lastAt) || 0) ? v : mine;
    // 일정(box·dueAt)은 배운 기록에서만 — 한쪽만 done이면 그쪽, 둘 다면 **일정이 바뀐 시각(schedAt)** 이 최근인 쪽.
    // lastAt으로 고르면 옛 상태의 기기에서 연습·섞어 풀기만 해도(일정은 그대로, lastAt만 올라감) 👑이 되돌아간다 (Codex 3차 #1).
    // schedAt이 없는 옛 기록은 lastAt으로 대신한다
    const schedTime = (x) => Number(x.schedAt) || Number(x.lastAt) || 0;
    const sv = schedTime(v); const sm = schedTime(mine);
    const laterSched = (sv > sm || (sv === sm && (Number(v.lastAt) || 0) > (Number(mine.lastAt) || 0))) ? v : mine; // 같은 시각이면 활동이 늦은 쪽
    const sched = (mine.done && !v.done) ? mine : (!mine.done && v.done) ? v : laterSched;
    // 얼굴별 누적·개념별 오개념은 큰 값 (오래된 백업이 최신 누적을 줄이지 않게)
    const kinds = {};
    for (const src of [mine.kinds, v.kinds]) for (const [kk, a] of Object.entries(src || {})) {
      const cur = kinds[kk] || [0, 0];
      kinds[kk] = [Math.max(cur[0], Number(a && a[0]) || 0), Math.max(cur[1], Number(a && a[1]) || 0)];
    }
    const miss = {};
    for (const src of [mine.miss, v.miss]) for (const [t, n] of Object.entries(src || {})) miss[t] = Math.max(Number(miss[t]) || 0, Number(n) || 0);
    // 🤔 오답 노트는 유형(key)별로 최근 것 하나 — 최근 12개
    // 지운 표시(cleared)는 큰 값 — 옛 백업의 노트가 그 뒤에 지운 것이면 되살리지 않는다 (Codex 2차 #3)
    const cleared = {};
    for (const src of [mine.cleared, v.cleared]) for (const [k, t] of Object.entries(src || {})) cleared[k] = Math.max(Number(cleared[k]) || 0, Number(t) || 0);
    const byKey = new Map();
    for (const src of [mine.notes, v.notes]) for (const n of (Array.isArray(src) ? src : [])) {
      if (!n || !n.key) continue;
      if ((Number(cleared[n.key]) || 0) >= (Number(n.t) || 0)) continue; // 지운 뒤의 기록이 아니면 버린다 (같은 밀리초면 지운 쪽으로)
      const cur = byKey.get(n.key);
      if (!cur || (Number(n.t) || 0) > (Number(cur.t) || 0)) byKey.set(n.key, { ...n });
    }
    const notes = [...byKey.values()].sort((a, b) => (a.t || 0) - (b.t || 0)).slice(-12);
    out.concepts[k] = {
      ...later,
      done: !!(mine.done || v.done),
      box: sched.box || 0,
      dueAt: sched.dueAt || '',
      ...(sched.schedAt ? { schedAt: Number(sched.schedAt) } : {}),
      passes: Math.max(Number(mine.passes) || 0, Number(v.passes) || 0),
      fails: Math.max(Number(mine.fails) || 0, Number(v.fails) || 0),
      // ⛺ 확인 편을 그만둔 날(v377 tq) — 늦은 날 쪽 · 그 사실을 모르는 다른 사본이 더 늦게 활동했어도 지우지 않는다 (🔍 Codex 181차 #3)
      ...(mine.tq || v.tq ? { tq: [mine.tq, v.tq].filter((x) => typeof x === 'string' && x).sort().pop() } : {}),
      lastAt: Math.max(Number(mine.lastAt) || 0, Number(v.lastAt) || 0),
      ...(Object.keys(kinds).length ? { kinds } : {}),
      ...(Object.keys(miss).length ? { miss } : {}),
      ...(notes.length ? { notes } : {}),
      ...(Object.keys(cleared).length ? { cleared } : {}),
    };
    if (!sched.placed) delete out.concepts[k].placed;
    if (!sched.schedAt) delete out.concepts[k].schedAt; // 일정을 준 쪽에 시각이 없으면 다른 쪽 시각을 달고 있으면 안 된다
  }
  for (const [k, v] of Object.entries((rec && rec.placed) || {})) out.placed[k] = out.placed[k] || v;
  for (const [k, v] of Object.entries((rec && rec.miss) || {})) out.miss[k] = Math.max(Number(out.miss[k]) || 0, Number(v) || 0);
  out.rounds = Math.max(Number(out.rounds) || 0, Number(rec && rec.rounds) || 0);
  // ❓ 질문 왕복 — 합집합 (다시 만들 수 없는 기록)
  if ((rec && Array.isArray(rec.asks) && rec.asks.length) || (Array.isArray(out.asks) && out.asks.length)) {
    const ma = mergeAsks(out, rec);
    out.asks = ma.asks;
    out.askSeq = ma.askSeq;
  }
  // ☀️ 묶음(v421) — 합치기 전에 기록마다(완주 날에 묶음 기록이 없으면 v420 이하가 준 것 · 합친 뒤에는 어느 쪽 완주인지 모른다 · Codex 224차 P2-2)
  const spA = out.sunPrize || (rec && rec.sunPrize) ? sunPrizeNorm(out) : null;
  const spB = out.sunPrize || (rec && rec.sunPrize) ? sunPrizeNorm(rec) : null;
  // ☀️ 오늘의 수학 완주 기록은 늦은 날짜 쪽, 같은 날이면 큰 횟수 — 옛 백업이 오늘 완주를 지우지 않게
  const dl = rec && rec.daily && rec.daily.d ? rec.daily : null;
  // 🌟 황금볼(하루 1개)은 같은 날이면 어느 쪽이 받았든 "받은 것" — 옛 백업이 오늘 받은 황금볼을 두 번 주지 않게
  const goldToday = !!(dl && out.daily && out.daily.d === dl.d && (out.daily.gold || dl.gold));
  if (dl && (!out.daily || !out.daily.d || dl.d > out.daily.d || (dl.d === out.daily.d && (Number(dl.n) || 0) > (Number(out.daily.n) || 0)))) out.daily = { d: dl.d, n: Number(dl.n) || 0, ...(dl.gold ? { gold: true } : {}) };
  if (goldToday && out.daily && out.daily.d === dl.d) out.daily = { ...out.daily, gold: true }; // cloneMath는 daily를 얕게 복사하므로 입력을 건드리지 않게 새 객체로
  // ☀️ 묶음(v421 sunPrizeRule) — 늦은 날짜 쪽, 같은 날이면 어느 쪽이 받았든 「받음」(옛 백업으로 오늘 받은 🎯·🥚·✨를 또 받지 않게) · 새 객체로 ·
  //   어느 쪽에도 묶음 기록이 없으면 칸을 안 만든다(v420 이하 기록끼리는 완주 수로 읽는다)
  if (spA || spB) {
    if (!spA || (spB && spB.d > spA.d)) out.sunPrize = { ...spB };
    else if (!spB || spA.d > spB.d) out.sunPrize = { ...spA };
    else out.sunPrize = { d: spA.d, won: spA.won === 1 || spB.won === 1 ? 1 : 0 };
  }
  // 🍀 어쩌다 나온 몬스터볼의 하루 횟수 — 늦은 날짜 쪽, 같은 날이면 큰 횟수 (옛 백업으로 오늘 횟수를 되돌려 더 받지 않게)
  const lk = rec && rec.luck && rec.luck.d ? rec.luck : null;
  if (lk && (!out.luck || !out.luck.d || lk.d > out.luck.d || (lk.d === out.luck.d && (Number(lk.n) || 0) > (Number(out.luck.n) || 0)))) out.luck = { d: lk.d, n: Number(lk.n) || 0 };
  // ⚡ 3문제 한 판의 하루 판·🎯 수 (v354) — 🍀와 같은 꼴: 늦은 날짜 쪽, 같은 날이면 칸마다 큰 쪽 (옛 백업으로 오늘 🎯를 되돌려 더 받지 않게) · 새 객체로
  const qk = rec && rec.quick && typeof rec.quick === 'object' && typeof rec.quick.d === 'string' ? rec.quick : null;
  const qo = out.quick && typeof out.quick === 'object' && typeof out.quick.d === 'string' ? out.quick : null;
  const qn = (v) => Math.max(0, Math.floor(Number(v)) || 0);
  if (qk && (!qo || qk.d > qo.d)) out.quick = { d: qk.d, n: qn(qk.n), c: qn(qk.c) };
  else if (qk && qo && qk.d === qo.d) out.quick = { d: qo.d, n: Math.max(qn(qo.n), qn(qk.n)), c: Math.max(qn(qo.c), qn(qk.c)) };
  // 🐾 포켓몬 수학의 하루 판 수 (v364 — 그날 첫 판 💰) — ⚡와 같은 꼴: 늦은 날짜 쪽, 같은 날이면 큰 쪽 · 새 객체로 (🎯 몫은 위 quick.c를 함께 쓴다)
  const pk = rec && rec.poke && typeof rec.poke === 'object' && typeof rec.poke.d === 'string' ? rec.poke : null;
  const po = out.poke && typeof out.poke === 'object' && typeof out.poke.d === 'string' ? out.poke : null;
  if (pk && (!po || pk.d > po.d)) out.poke = { d: pk.d, n: qn(pk.n) };
  else if (pk && po && pk.d === po.d) out.poke = { d: po.d, n: Math.max(qn(po.n), qn(pk.n)) };
  // 📐 단위 바꾸기 다지기 장부 (v392) — 단계는 오르내리는 상태라 칸마다 큰 값으로 못 합친다: 바꾼 시각이 늦은 쪽 한 벌 · 새 객체로 ·
  // 시각이 같으면 더 나아간 쪽(끝냄 → 단계 → 연속) — 합치는 차례가 바뀌어도 같게 (Codex 195차 #6)
  const un = rec && rec.unit && typeof rec.unit === 'object' ? rec.unit : null;
  const unitAt = (u) => Number(u && u.at) || 0;
  const unitGone = (u) => (u && u.done ? 1000 : 0) + (Number(u && u.v) || 0) * 100 + (Number(u && u.up) || 0);
  if (un && (unitAt(un) > unitAt(out.unit) || (unitAt(un) === unitAt(out.unit) && unitGone(un) > unitGone(out.unit)))) out.unit = { ...un };
  // ⏰ 오래 밀린 복습 보너스의 하루 횟수 (v257) — 🍀와 같은 꼴: 늦은 날짜 쪽, 같은 날이면 큰 횟수
  const lt = rec && rec.late && rec.late.d ? rec.late : null;
  if (lt && (!out.late || !out.late.d || lt.d > out.late.d || (lt.d === out.late.d && (Number(lt.n) || 0) > (Number(out.late.n) || 0)))) out.late = { d: lt.d, n: Number(lt.n) || 0 };
  // 🎯 던지기 카운터(earned·used·refunded)는 단조 증가 → 키마다 max (옛 백업을 되돌려도 쓴 던지기가 되살아나지 않는다, Codex 6차 #5).
  // 양쪽을 먼저 정규화(v112의 pend를 earned로 접기)한 뒤 합친다 — pend를 남겨 두면 나중에 또 접혀 두 번 더해진다 (Codex 7차 #3)
  if ((rec && (rec.throws || rec.pend !== undefined)) || out.throws || out.pend !== undefined) {
    const a = normThrows(out);
    const b = normThrows(rec || {});
    out.throws = { earned: Math.max(a.earned, b.earned), used: Math.max(a.used, b.used), refunded: Math.max(a.refunded, b.refunded) };
    delete out.pend;
  }
  // 🎟️ 누적 카운터(정답·완주·복습 통과)는 단조 증가라 키마다 max — 옛 백업이 진도를 되돌리지 않게
  if (rec && rec.tot) {
    out.tot = out.tot || { ok: 0, daily: 0, rev: 0 };
    for (const k of ['ok', 'daily', 'rev']) out.tot[k] = Math.max(Number(out.tot[k]) || 0, Number(rec.tot[k]) || 0);
  }
  // 💎 스페셜 통과 횟수·회차·🏆 보상 수령은 전부 **단조 증가** → 키마다 max.
  //    옛 백업을 되돌려도 받은 🏅 배지가 사라지지 않고, 🏆 챔피언 보상을 두 번 받지도 않는다
  if ((rec && rec.sp) || out.sp) {
    const a = (out.sp && out.sp.pass) || {};
    const b = (rec && rec.sp && rec.sp.pass) || {};
    const pass = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) pass[k] = Math.max(Number(a[k]) || 0, Number(b[k]) || 0);
    out.sp = {
      pass,
      rounds: Math.max(Number(out.sp && out.sp.rounds) || 0, Number(rec && rec.sp && rec.sp.rounds) || 0),
      gym: (out.sp && out.sp.gym) || (rec && rec.sp && rec.sp.gym) ? 1 : 0,
    };
  }
  // 🎯 도전 문제 진도도 전부 **단조 증가** → 키마다 max.
  //    옛 백업을 되돌려도 푼 문제가 사라지지 않고, 🏅 단원 완주 보상을 두 번 받지도 않는다
  if ((rec && rec.chal) || out.chal) {
    const pick = (key) => {
      const a = (out.chal && out.chal[key]) || {};
      const b = (rec && rec.chal && rec.chal[key]) || {};
      const o = {};
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = Math.max(Number(a[k]) || 0, Number(b[k]) || 0);
      return o;
    };
    // 🔍 까닭 고르기 첫 선택(v252)은 max가 아니라 **먼저 고른 것** — 고칠 수 없는 기록이다
    const rf = mergeReviewFirst(out.chal && out.chal.rf, rec && rec.chal && rec.chal.rf);
    out.chal = {
      ok: pick('ok'),
      tries: pick('tries'),
      done: pick('done'),
      rounds: Math.max(Number(out.chal && out.chal.rounds) || 0, Number(rec && rec.chal && rec.chal.rounds) || 0),
      ...(Object.keys(rf).length ? { rf } : {}),
    };
  }
  // 🧩 수학 퍼즐(v296) — 단계·판 수는 큰 쪽 · 보상 받은 날은 날마다 큰 쪽 · 같은 날의 처음 답은 틀린 쪽 (mathpuzzle.mergePuzzle)
  if ((rec && rec.puzzle) || out.puzzle) out.puzzle = mergePuzzle(out.puzzle, rec && rec.puzzle);
  // 🕵️ 나옹의 숙제(v299) — 받은 날은 날마다 큰 쪽 · 센 수는 큰 쪽 · 같은 날 처음 답은 틀린 쪽 · 본 날은 나중 (detective.mergeDetect)
  if ((rec && rec.detect) || out.detect) out.detect = mergeDetect(out.detect, rec && rec.detect);
  // 🌱 학교 진도 먼저(v301) — 늦게 바꾼 쪽(아버님이 끄거나 켠 것이 옛 백업으로 되돌아가지 않게) · 같은 시각이면 켜진 쪽 · 꼴이 틀린 쪽은 없는 것으로(mathprog.restOf와 같은 검사)
  const restVal = (r) => (r && typeof r === 'object' && typeof r.on === 'boolean' && Number.isSafeInteger(r.at) && r.at > 0 ? { on: r.on, at: r.at } : null);
  const ra = restVal(out.rest);
  const rb = restVal(rec && rec.rest);
  if (ra || rb) out.rest = !ra ? rb : !rb ? ra : (rb.at > ra.at || (rb.at === ra.at && rb.on && !ra.on)) ? rb : ra;
  else delete out.rest;
  // 📒 일지는 시각(t)으로 합집합 — 같은 편이 두 기기에 있으면 하나만, 최근 400편.
  // 편 번호(rid, v250)가 있으면 시각 + 번호로 — 두 기기에서 같은 밀리초에 끝낸 다른 편이 하나로 줄지 않게 (Codex 62차 #3)
  const lineKey = (e) => `${e.t}|${e.rid || ''}`;
  const seen = new Set(out.log.map((e) => e && lineKey(e)));
  for (const e of (Array.isArray(rec && rec.log) ? rec.log : [])) if (e && e.t && !seen.has(lineKey(e))) { seen.add(lineKey(e)); out.log.push(e); }
  out.log.sort((a, b) => (a.t || 0) - (b.t || 0));
  if (out.log.length > 400) out.log.splice(0, out.log.length - 400);
  // ⏹ 푸는 중인 개념 편(lives, v250)은 이 기기 것만 — 가져온 쪽의 것은 안 받는다(다른 기기가 이 기기의 편을 그만둠으로 닫지 않게).
  // 합친 일지에 그 편(rid)이 이미 끝났거나 그만둔 것으로 있으면 지운다 (입력은 건드리지 않게 새 객체로)
  if (out.lives) {
    const ended = new Set(out.log.map((e) => e && e.rid).filter(Boolean));
    const keep = Object.fromEntries(Object.entries(out.lives).filter(([, v]) => v && !ended.has(v.rid)));
    if (Object.keys(keep).length) out.lives = keep; else delete out.lives;
  }
  out.updatedAt = Math.max(Number(out.updatedAt) || 0, Number(rec && rec.updatedAt) || 0);
  return out;
}

/** ⚡ 증분 더하기 규칙 (수치는 더하고, mons는 필드 덮어쓰기, partner는 정해진 값으로) */
export function mergeProfileDelta(profile, delta) {
  const d = delta || {};
  profile.xp = (Number(profile.xp) || 0) + (d.xp || 0);
  profile.throws = (Number(profile.throws) || 0) + (d.throws || 0);
  profile.catches = (Number(profile.catches) || 0) + (d.catches || 0);
  profile.coins = Math.max(0, (Number(profile.coins) || 0) + (d.coins || 0));
  profile.coinsEarned = (Number(profile.coinsEarned) || 0) + (d.coinsEarned || 0);
  for (const id of Object.keys(d.caught || {})) addCount(profile.caught, id, d.caught[id]); // ⚔️ 배틀에서 잃으면 −1
  for (const id of Object.keys(d.items || {})) addCount(profile.items, id, d.items[id]);    // 🎒 구매 +, 장착·사용 −
  for (const id of Object.keys(d.mons || {})) profile.mons[id] = { ...(profile.mons[id] || {}), ...d.mons[id] };
  if (d.partner !== undefined) profile.partner = d.partner;
  return {};
}

/**
 * ❤️ HP를 **바뀐 만큼** 더하고 0~max로 자르는 규칙.
 * 절대값(hp: 80)으로 쓰면 두 창이 100에서 −20·−10 한 것이 한쪽만 남는다(−30이어야 함).
 * spendItem을 주면 같은 판정 안에서 소모한다 → 🧪 물약 하나로 두 번 못 먹인다.
 */
export function hpChangeRule(profile, monId, by, max, spendItem) {
  const m = profile.mons[monId] || {};
  const from = Math.max(0, Math.min(max, typeof m.hp === 'number' ? m.hp : max));
  if (spendItem && (profile.items[spendItem] || 0) < 1) return { ok: false, from, to: from }; // 다른 창이 먼저 씀
  if (spendItem) addCount(profile.items, spendItem, -1);
  const to = Math.max(0, Math.min(max, from + Math.round(by || 0)));
  profile.mons[monId] = { ...m, hp: to };
  return { ok: true, from, to };
}

/**
 * ⚔️ 패배를 누적하고 "정해진 횟수면 한 마리 잃음"까지 **한 판정으로** 끝내는 규칙.
 * 밖에서 세면 두 창이 각각 "2 → 3이니 잃음"으로 판정해 두 마리를 잃는다.
 */
export function battleLossRule(profile, monId, lossesToLose) {
  const m = profile.mons[monId] || {};
  // 🧬 다른 창에서 진화로 이미 내보냈다면(보유 0) 패배를 적용하지 않는다.
  //    그냥 빼면 `caught`가 0이 돼 **도감 칸이 사라지고**, 그다음에 잡은 한 마리가 evo에 삼켜진다 (Codex 10차 #2가 재현)
  if (haveOf((profile.caught || {})[monId], m) < 1) return { losses: Number(m.losses) || 0, lost: false, stale: true };
  const losses = (Number(m.losses) || 0) + 1;
  const lost = losses >= lossesToLose;
  // 떠난 수(fled)를 올린다 — caught를 줄이면 옛 백업(max)이 되살렸다 (Codex 30차 #2). 도감 칸은 남는다
  profile.mons[monId] = { ...m, losses: lost ? 0 : losses, ...(lost ? { fled: (Number(m.fled) || 0) + 1 } : {}) };
  return { losses: lost ? 0 : losses, lost };
}

/**
 * 💰🎒 값을 치르고 물건을 받는 규칙 — 치를 수 있는지 판정이 여기 있어야
 * 두 창에서 같은 코인·재료로 두 번 사지 않는다 (1,200코인으로 마스터볼 두 개).
 * @param {{coins?:number, items?:Object}} cost 치를 코인·재료 (모자라면 아무것도 안 함)
 * @param {{items?:Object, mons?:Object}} gain 받을 것
 */
export function purchaseRule(profile, cost, gain) {
  // 🎟️ 교환권처럼 하나만 갖는 물건(gain.once) — **저장된** 가방에 이미 있으면 거절한다.
  // 화면의 판정은 그 창이 기억하는 옛 가방이라, 다른 창에서 먼저 산 교환권을 또 사 코인이 두 번 나갔다 (Codex 28차 #1)
  if (gain && gain.once && (profile.items[gain.once] || 0) > 0) return { ok: false, why: 'owned' };
  // 💠🍲 포켓몬 하나에 한 번인 것(gain.monOnce) — 겹친 요청이 재료를 두 번 쓰지 않게 저장된 기록으로 (v394)
  const mo = gain && gain.monOnce;
  if (mo && profile.mons[mo.id] && profile.mons[mo.id][mo.key]) return { ok: false, why: 'owned' };
  const need = Number((cost && cost.coins) || 0);
  const needItems = (cost && cost.items) || {};
  const short = (Number(profile.coins) || 0) < need
    || Object.keys(needItems).some((id) => (profile.items[id] || 0) < needItems[id]);
  if (short) return { ok: false };
  profile.coins = (Number(profile.coins) || 0) - need;
  for (const id of Object.keys(needItems)) addCount(profile.items, id, -needItems[id]);
  for (const id of Object.keys((gain && gain.items) || {})) addCount(profile.items, id, gain.items[id]);
  for (const id of Object.keys((gain && gain.mons) || {})) profile.mons[id] = { ...(profile.mons[id] || {}), ...gain.mons[id] };
  // 🎟️ 교환권을 살 때는 그 시점의 학습 누적치를 기준선으로 박아 둔다 — 다음 영상은 여기서부터 다시 센다.
  // **살 수 있었을 때만** 바뀐다 (코인이 모자라 위에서 돌아가면 기준선도 그대로)
  if (gain && gain.unlockBase) profile.unlockBase = normalizeUnlockBase(gain.unlockBase);
  return { ok: true };
}

/** 기준선을 안전한 숫자 쌍으로 (저장 전에 한 번, 읽을 때 또 한 번 — unlock.normalizeBase와 같은 규칙) */
export function normalizeUnlockBase(base) {
  const n = (v) => Math.max(0, Math.floor(Number(v) || 0));
  // 🔢 수학 몫(2026-09-22)도 기준선에 — 옛 기준선엔 없으니 0
  return { done: n(base && base.done), reviewed: n(base && base.reviewed), mathOk: n(base && base.mathOk), mathDaily: n(base && base.mathDaily), mathRev: n(base && base.mathRev) };
}

/**
 * 🎟️ 기준선이 **아직 없을 때만** 박는다 (있으면 그대로 두고 ok:false).
 *
 * 교환권 기능이 생기기 전부터 쓰던 아이에게 필요하다: 진우는 이미 팬텀을 샀는데 기준선이 없어서
 * 다음 영상 조건이 처음부터 꽉 차 있었다. 앱을 열 때 지금 누적치로 한 번 박아 주면
 * "팬텀 이후에 쌓은 것"부터 세게 된다. 두 창이 같이 열려도 트랜잭션 안에서 판정하므로 한 번만 잡힌다.
 */
export function claimUnlockBase(base) {
  return mutateProfile((p) => {
    if (p.unlockBase) return { ok: false };
    p.unlockBase = normalizeUnlockBase(base);
    return { ok: true };
  });
}

/**
 * 🎁 아빠가 선물(실물)을 건넸다고 표시하는 규칙 — 이미 건넨 것은 그대로 (처음 건넨 날을 남긴다).
 * 가방의 교환권은 지우지 않는다: 지우면 줄(voucherOrder)에서 "아직 안 가진 것"이 되어 그 선물을 또 모으게 된다
 */
export function giftGivenRule(profile, id, day) {
  if (!id) return { ok: false };
  profile.giftsGiven = { ...(profile.giftsGiven || {}) };
  if (profile.giftsGiven[id]) return { ok: false, why: 'already' }; // 다른 창에서 먼저 눌렀다 — 부르는 쪽은 "끝난 일"로 본다
  profile.giftsGiven[id] = String(day || '');
  return { ok: true };
}

export function markGiftGiven(id, day) {
  return mutateProfile((p) => giftGivenRule(p, id, day));
}

// ── 프로필 쓰기 (규칙을 트랜잭션 안에서 돌린다) ──

/**
 * 프로필에 증분만 더해서 저장. 홈 화면 앱과 Chrome 탭을 같이 열어도
 * 서로의 XP·포켓몬을 덮어쓰지 않음. 반환: 저장된 최신 프로필
 */
export async function applyProfileDelta(delta) {
  const r = await mutateProfile((p) => mergeProfileDelta(p, delta));
  return r.profile;
}

/**
 * 🔒 부모가 포켓몬을 데려간다 (2026-09-28, 아버님: "부모 암호로 삭제 — 완전 삭제는 아니고 나중에 또 구할 수 있게").
 *
 * ★★ `caught`를 **줄이지 않는다.** 백업 병합이 caught를 max로 합치므로, 줄이면 옛 백업이 복원되는 순간
 *    벌이 통째로 없던 일이 된다(🧬 진화에서 겪은 것과 같은 함정). 대신 단조 카운터 `mons[id].taken`을 올린다.
 *    · 보유 = caught − evo − taken  → 🤝 파트너·⚔️ 배틀·🎀 꾸미기에서 자동으로 빠진다(전부 haveOf를 본다)
 *    · 도감 칸은 남는다 (잡았던 적 있음)
 *    · 다시 잡으면 caught가 늘어 보유가 돌아온다 — **영구 삭제가 아니다**
 * @returns {{ok:boolean, took:number, left:number}}
 */
export function takeMonRule(profile, monId, n = 1) {
  const id = Number(monId);
  const m = (profile.mons || {})[id] || {};
  const have = haveOf((profile.caught || {})[id], m);
  const took = Math.min(have, Math.max(0, Math.floor(Number(n) || 0)));
  if (!id || took <= 0) return { ok: false, took: 0, left: have };
  profile.mons = profile.mons || {};
  profile.mons[id] = { ...m, taken: (Number(m.taken) || 0) + took };
  const left = haveOf((profile.caught || {})[id], profile.mons[id]);
  // 🤝 데려간 것이 파트너였고 한 마리도 안 남았으면 파트너를 비운다 — 보유 0인 파트너는 ❤️ HP·배틀에서 어긋난다
  if (left < 1 && Number(profile.partner) === id) profile.partner = null;
  return { ok: true, took, left };
}

/** 🔒 여러 마리를 **한 트랜잭션에서** — 두 창이 겹쳐도 한 번만 빠진다 */
export async function applyTakeMons(ids) {
  return mutateProfile((p) => {
    const results = (ids || []).map((id) => ({ id: Number(id), ...takeMonRule(p, id, 1) }));
    return { ok: results.some((r) => r.ok), results };
  });
}

/** 🔒 "아빠가 데려갔어요"를 아이에게 보여 줬다고 적는다 (알림을 두 번 띄우지 않게). takenSeen도 단조 */
export function takenSeenRule(profile) {
  let n = 0;
  for (const id of Object.keys(profile.mons || {})) {
    const m = profile.mons[id];
    const t = Math.max(0, Math.floor(Number(m && m.taken) || 0));
    const s = Math.max(0, Math.floor(Number(m && m.takenSeen) || 0));
    if (t > s) { profile.mons[id] = { ...m, takenSeen: t }; n += 1; }
  }
  return { ok: n > 0, n };
}
export async function applyTakenSeen() {
  return mutateProfile((p) => takenSeenRule(p));
}

/**
 * 🥚 알 사기 — 코인+스톤을 치르고(purchaseRule) 알 레코드를 붙인다. 그 과목에 품는 알이 있으면 안 판다. 한 트랜잭션
 * @param {{coins:number, items:Object}} cost
 * @param {object} egg egg.newEgg(...)
 */
export function buyEggRule(profile, cost, egg) {
  if (!egg || !egg.subject) return { ok: false };
  if (activeEgg(profile, egg.subject)) return { ok: false, why: 'active' };
  const r = purchaseRule(profile, cost, {});
  if (!r.ok) return r;
  profile.eggs = [...(profile.eggs || []), egg];
  return { ok: true };
}
export function applyBuyEgg(cost, egg) {
  return mutateProfile((p) => buyEggRule(p, cost, egg));
}
/** 🥚 완주한 날을 알에 적고, 5일이 차면 부화(도감 등록)까지 한 트랜잭션 → { ok, ticked, hatched, egg, profile } */
export function applyEggDay(subject, dateKey) {
  return mutateProfile((p) => eggRule(p, subject, dateKey));
}
/**
 * 🌈 이로치 입히기 — 잡은 포켓몬이고 아직 이로치가 아닐 때, 이로치 횟수 1번을 쓰고 mons[id].shiny = true를 **한 트랜잭션**에서.
 * 스톤 하나는 3번(SHINY_USES): 뜯은 스톤의 남은 횟수(SHINY_CHARGE)를 먼저 쓰고, 없으면 새 스톤을 뜯어 2번을 남긴다.
 * 입히면 그 포켓몬의 염색은 빠진다(염색약은 이미 썼다) — 되돌리면 옛 염색이 아니라 **원래 색**.
 * shinyAt = 이로치가 켜지고 꺼진 때 — 백업 병합에서 되돌린 이로치가 되살아나지 않게 (mergeStatRecord)
 * @returns {{ok:boolean, why?:string}} why: 'caught' | 'already' | 'item'
 */
export function shinyRule(profile, monId, itemId = 'shiny_stone', now = Date.now()) {
  const id = Number(monId);
  // 🧬 진화로 다 보낸 종에는 쓸 수 없다 — 도감에만 남은 모습에 500코인을 태우면 아이가 억울하다 (Codex 10차 #4)
  if (!id || haveOf((profile.caught || {})[id], profile.mons[id]) < 1) return { ok: false, why: 'caught' };
  if (profile.mons && profile.mons[id] && profile.mons[id].shiny) return { ok: false, why: 'already' };
  if ((profile.items[SHINY_CHARGE] || 0) > 0) addCount(profile.items, SHINY_CHARGE, -1);
  else if ((profile.items[itemId] || 0) > 0) { addCount(profile.items, itemId, -1); addCount(profile.items, SHINY_CHARGE, SHINY_USES - 1); }
  else return { ok: false, why: 'item' };
  profile.mons[id] = { ...(profile.mons[id] || {}), shiny: true, shinyAt: now, dye: null };
  return { ok: true };
}
export function applyShiny(monId, itemId) {
  return mutateProfile((p) => shinyRule(p, monId, itemId));
}

/**
 * ⚪ 이로치 빼기 — 원래 색으로 (2026-10-04, 진우 요청). 공짜지만 쓴 이로치 횟수는 돌아오지 않는다.
 * 데리고 있는 포켓몬만 (입히는 규칙과 같다). 염색도 없는 원래 색으로
 * @returns {{ok:boolean, why?:string}} why: 'caught' | 'not'
 */
export function unshinyRule(profile, monId, now = Date.now()) {
  const id = Number(monId);
  const m = (profile.mons || {})[id];
  if (!id || haveOf((profile.caught || {})[id], m) < 1) return { ok: false, why: 'caught' };
  if (!m || !m.shiny) return { ok: false, why: 'not' };
  profile.mons[id] = { ...m, shiny: false, shinyAt: now, dye: null };
  return { ok: true };
}
export function applyUnshiny(monId) {
  return mutateProfile((p) => unshinyRule(p, monId));
}

/**
 * 💠 메가스톤 빼기 (Codex 32차 #1) — **저장된 기록에 끼워져 있을 때만** 가방으로 돌려준다. 한 트랜잭션.
 * 창이 기억하는 "끼워져 있음"으로 돌려주면 두 창이 같이 빼서 메가스톤이 둘이 되고, 💰 팔기로 300씩 끝없이 번다
 * @returns {{ok:boolean, why?:string}} why: 'none' (이미 빠져 있다 — 다른 창이 먼저 뺐다)
 */
export function unmegaRule(profile, monId) {
  const id = Number(monId);
  const m = (profile.mons || {})[id];
  if (!m || !m.mega) return { ok: false, why: 'none' };
  profile.mons[id] = { ...m, mega: false };
  addCount(profile.items, MEGASTONE.id, 1);
  return { ok: true };
}
export function applyUnmega(monId) {
  return mutateProfile((p) => unmegaRule(p, monId));
}

/**
 * 🎨 염색 / 원래 색으로 (Codex 32차 #2) — 데리고 있는지·염색약이 가방에 있는지·이로치인지를 **저장된 기록으로 한 번에** 판정하고
 * 염색약 하나를 쓴다. 창이 기억하는 가방으로 쓰면, 다른 창에서 판 염색약을 또 쓸 수 있었다 (💰 팔기 + 염색)
 * @returns {{ok:boolean, why?:string, same?:boolean}} why: 'kind' | 'caught' | 'shiny' | 'item'
 */
export function dyeRule(profile, monId, dyeId) {
  const id = Number(monId);
  const m = (profile.mons || {})[id] || {};
  const want = dyeId || null;
  if (want) {
    const it = itemById(want);
    if (!it || it.kind !== 'dye') return { ok: false, why: 'kind' };
  }
  if ((m.dye || null) === want) return { ok: true, same: true };
  if (!want) { profile.mons[id] = { ...m, dye: null }; return { ok: true }; } // 원래 색으로는 공짜
  if (haveOf((profile.caught || {})[id], m) < 1) return { ok: false, why: 'caught' };
  if (m.shiny) return { ok: false, why: 'shiny' }; // 🌈 이로치는 제 색이 볼거리 (Codex 8차 #1)
  if ((Number((profile.items || {})[want]) || 0) < 1) return { ok: false, why: 'item' };
  addCount(profile.items, want, -1);
  profile.mons[id] = { ...m, dye: want };
  return { ok: true };
}
export function applyDyeTx(monId, dyeId) {
  return mutateProfile((p) => dyeRule(p, monId, dyeId));
}

/**
 * 💎 테라스탈타입 바꾸기 (테라 판) — **저장된** 프로필로 한 트랜잭션: ◇ 테라피스를 빼고 그 종 칸에 적는 일을 함께(두 창이 같은 피스로 둘 다 바꾸지 못하게).
 * 자기 타입끼리는 공짜 · 다른 타입은 TERA_SHARDS개 · 고정 종(오거폰·테라파고스)·18타입 밖(스텔라 포함)은 거절 · 데리고 있어야
 * @param {string} moveType 앱 기술 타입(battle.typeOf — 처음 타입을 셀 때 · db는 battle.js를 안 부른다)
 * @returns {{ok:boolean, why?:'fixed'|'bad'|'caught'|'shards', same?:boolean, cost?:number}}
 */
export function teraRule(profile, monId, to, moveType) {
  const id = Number(monId);
  if (TERA_FIXED[id]) return { ok: false, why: 'fixed' };
  if (!TERA_TYPES.includes(to)) return { ok: false, why: 'bad' };
  const m = (profile.mons || {})[id] || {};
  if (teraTypeOf(id, moveType, m) === to) return { ok: true, same: true };
  if (haveOf((profile.caught || {})[id], m) < 1) return { ok: false, why: 'caught' };
  const cost = teraCost(id, moveType, m, to);
  if ((Number((profile.items || {})[TERA_SHARD_ID]) || 0) < cost) return { ok: false, why: 'shards' };
  if (cost) addCount(profile.items, TERA_SHARD_ID, -cost);
  // 처음 타입으로 되돌리면 칸을 지운다 — 「저장된 값 = 바꾼 것」이라 진화할 때 바꾼 것만 이어진다 (내부 리뷰)
  if (to === teraDefault(id, moveType)) { const { tera: _t, ...rest } = m; profile.mons[id] = rest; } else profile.mons[id] = { ...m, tera: to };
  return { ok: true, cost };
}
export function applyTeraTx(monId, to, moveType) {
  return mutateProfile((p) => teraRule(p, monId, to, moveType));
}

/**
 * 📦 아빠의 구호품 받기 (2026-10-05) — 배포 파일 coach/gifts.json의 한 줄을 가방에 넣고 받은 id를 적는다. **한 트랜잭션**:
 * 두 창이 같은 구호품을 동시에 받아도 저장된 프로필로 판정하니 한 번만 들어간다. 받은 id(parcels)는 병합에서 합집합
 * @returns {{ok:boolean, why?:string, items?:Object}} why: 'bad'(틀린 줄) | 'done'(이미 받음)
 */
export function parcelRule(profile, raw, now = Date.now()) {
  const pc = parcelOf(raw);
  if (!pc) return { ok: false, why: 'bad' };
  if (parcelGot(profile.parcels, pc.id)) return { ok: false, why: 'done' };
  for (const id of Object.keys(pc.items)) {
    if (id === PARCEL_COIN) profile.coins = (Number(profile.coins) || 0) + pc.items[id]; // 💰는 가방이 아니라 코인에 (v252)
    else addCount(profile.items, id, pc.items[id]);
  }
  profile.parcels = { ...(profile.parcels || {}), [pc.id]: now };
  return { ok: true, items: { ...pc.items } };
}
export function applyParcel(raw) {
  return mutateProfile((p) => parcelRule(p, raw));
}

/**
 * 🏁 영상 보상 → 💰 + 🔶 (2026-10-06 v197 🔶3 → v201 길이별 items.VIDEO_TIERS → v263 🎤 말해 본 문장 눈금마다 나눠). **한 트랜잭션**: 받은 몫은 구호품과 같은
 * profile.parcels에 눈금 'videostep:<id>:<25|50|75>' · 90%는 'video:<id>'·'videoplus:<id>'로 적는다 → 두 창이 같은 영상을 동시에 넘겨도,
 * 옛 백업을 되돌려도(합집합) 한 번만. 받을 양은 items.videoOwed — 받은 기록에서 이미 받은 양을 다시 세니 옛 규칙으로 받은 영상과 겹치지 않는다.
 * 말해 본 문장 %(pct)는 부르는 쪽이 센다(player 문장마다 · 📦 창이 앱을 열 때) — pct가 없으면 받을 것이 없다
 * @param {Array<{id:string, total?:number, pct?:number}>} list 영상 id · 문장 수(모르면 짧은 영상) · 🎤 말해 본 문장 %
 * @returns {{ok:boolean, why?:string, ids?:string[], items?:Object, coins?:number}} why: 'done'(받을 것이 없음 — 이미 받았거나 눈금 전)
 */
export function videoStoneRule(profile, list, now = Date.now()) {
  const seen = new Set();
  const vids = [];
  for (const v of Array.isArray(list) ? list : []) {
    const id = v && typeof v === 'object' ? v.id : v;
    if (id === undefined || id === null || id === '' || seen.has(String(id))) continue;
    seen.add(String(id));
    vids.push({ id: String(id), total: v && typeof v === 'object' ? Number(v.total) || 0 : 0, pct: v && typeof v === 'object' ? Number(v.pct) || 0 : 0 });
  }
  profile.parcels = { ...(profile.parcels || {}) };
  let coins = 0;
  let stones = 0;
  const got = [];
  for (const v of vids) {
    const o = videoOwed(v, profile.parcels);
    if (!o.stones && !o.coins) continue;
    for (const k of o.keys) profile.parcels[k] = now;
    coins += o.coins;
    stones += o.stones;
    got.push(v.id);
  }
  if (!got.length) return { ok: false, why: 'done' };
  if (stones) addCount(profile.items, STONE_ENGLISH.id, stones);
  profile.coins = (Number(profile.coins) || 0) + coins;
  profile.coinsEarned = (Number(profile.coinsEarned) || 0) + coins;
  return { ok: true, ids: got, items: { [STONE_ENGLISH.id]: stones }, coins };
}

export function applyVideoStones(list) {
  return mutateProfile((p) => videoStoneRule(p, list));
}
/** 📦 받은 구호품 합치기 — 한 번 받았으면 계속 받은 것 (합집합, 받은 때는 이른 쪽) */
function mergeParcels(a, b) {
  const out = {};
  for (const side of [a, b]) {
    for (const [id, at] of Object.entries(side || {})) {
      const x = Number(out[id]) || 0, y = Number(at) || 0;
      out[id] = x && y ? Math.min(x, y) : (x || y || 1); // 깨진 때(0·글자)도 받은 것 — 1로
    }
  }
  return out;
}

/**
 * 🔀 퓨전 (2026-10-04, 🏪 5일장) — 데리고 있는 두 마리(앞 a = 모양, 뒤 b = 색)를 하나로. **한 트랜잭션**:
 * 장날인지 · 서로 다른 종인지 · 둘 다 데리고 있는지 · 스톤(🔷1 + 🔶1, 코인 없음)을 판정하고,
 * 두 종의 fused(단조 카운터)를 1씩 올리고 fusions[a-b].made를 1 올린다. 종의 레벨·이로치·장식 기록은 그대로 남는다
 * (분리하면 그 모습 그대로 돌아온다). 데리고 있던 마지막 파트너를 넣으면 파트너를 비운다 (데려감과 같다)
 * @returns {{ok:boolean, why?:string, fid?:string, first?:boolean}} why: 'closed' | 'same' | 'have' | 'stones'
 */
export function fuseRule(profile, a, b, dateKey, now = Date.now()) {
  const ia = Number(a), ib = Number(b);
  if (!marketOpen(dateKey)) return { ok: false, why: 'closed' };
  if (!ia || !ib || ia === ib) return { ok: false, why: 'same' };
  profile.mons = profile.mons || {};
  const caught = profile.caught || {};
  if (haveOf(caught[ia], profile.mons[ia]) < 1 || haveOf(caught[ib], profile.mons[ib]) < 1) return { ok: false, why: 'have' };
  if (!purchaseRule(profile, { items: { ...FUSION_COST } }, {}).ok) return { ok: false, why: 'stones' };
  for (const id of [ia, ib]) {
    const m = profile.mons[id] || {};
    profile.mons[id] = { ...m, fused: (Number(m.fused) || 0) + 1 };
    if (haveOf(caught[id], profile.mons[id]) < 1 && Number(profile.partner) === id) profile.partner = null;
  }
  const fid = fusionId(ia, ib);
  profile.fusions = profile.fusions || {};
  const f = profile.fusions[fid] || { a: ia, b: ib, made: 0, split: 0, at: now };
  const first = !((Number(f.made) || 0) > 0);
  profile.fusions[fid] = { ...f, a: ia, b: ib, made: (Number(f.made) || 0) + 1, at: Number(f.at) || now };
  return { ok: true, fid, first };
}
export function applyFuse(a, b, dateKey) {
  return mutateProfile((p) => fuseRule(p, a, b, dateKey));
}

/**
 * 🔀 분리 — 장날에만, 가지고 있는 퓨전 하나를 두 마리로 되돌린다 (낸 스톤은 안 돌아온다).
 * split·unfused도 단조 카운터. 퓨전 도감 칸은 남는다 (만든 적이 있다)
 * @returns {{ok:boolean, why?:string, a?:number, b?:number}} why: 'closed' | 'none'
 */
export function unfuseRule(profile, fid, dateKey) {
  if (!marketOpen(dateKey)) return { ok: false, why: 'closed' };
  const ids = parseFusionId(fid);
  const f = ids && profile.fusions && profile.fusions[fid];
  if (!f || fusionHeld(f) < 1) return { ok: false, why: 'none' };
  profile.fusions[fid] = { ...f, split: (Number(f.split) || 0) + 1 };
  profile.mons = profile.mons || {};
  for (const id of [ids.a, ids.b]) {
    const m = profile.mons[id] || {};
    profile.mons[id] = { ...m, unfused: (Number(m.unfused) || 0) + 1 };
  }
  return { ok: true, a: ids.a, b: ids.b };
}
export function applyUnfuse(fid, dateKey) {
  return mutateProfile((p) => unfuseRule(p, fid, dateKey));
}

/** 🔀 퓨전 이름 바꾸기 — 언제든 (장날이 아니어도). 빈 이름이면 원래 이름(앞 두 글자 + 끝 한 글자)으로 */
export function renameFusionRule(profile, fid, name, now = Date.now()) {
  const f = profile.fusions && profile.fusions[fid];
  if (!f || !((Number(f.made) || 0) > 0)) return { ok: false, why: 'none' };
  const clean = cleanName(name);
  const next = { ...f, nameAt: now };
  if (clean) next.name = clean; else delete next.name;
  profile.fusions[fid] = next;
  return { ok: true, name: clean };
}
export function applyRenameFusion(fid, name) {
  return mutateProfile((p) => renameFusionRule(p, fid, name));
}

/**
 * 🤝 5일장 교환 (2026-10-05, 🏪 2단계) — 상인 자리(slot)에게 give를 주고 get을 받는다. **한 트랜잭션**:
 * 장날인지 · 그 상인과 오늘 안 바꿨는지 · get이 아직 도감에 없는지 · give를 2마리 이상 데리고 있는지 · 같은 등급·같은 과목인지를
 * **저장된 프로필로** 다시 본다 (창이 기억하는 프로필로 보면 두 창이 마지막 한 마리를 두 번 준다).
 * 보낸 수는 mons[give].traded 단조 카운터 (도감 칸은 남는다), 받은 종은 caught +1 (새로 등록, Lv1).
 * 상인 이름은 날짜로 여기서 정한다 (밖에서 받지 않는다)
 * @param {{day:string, slot:number, give:number, get:number}} req
 * @param {{rarity:Function, subject:Function, allowed:Function, unlocked:Function}} ctx 명단의 정적인 사실 (trade.js)
 * @returns {{ok:boolean, why?:string, give?:number, get?:number, who?:string}}
 */
export function tradeRule(profile, req, ctx, now = Date.now()) {
  const chk = tradeCheck(profile, req, ctx);
  if (!chk.ok) return chk;
  const day = req.day, slot = Number(req.slot), give = Number(req.give), get = Number(req.get);
  profile.mons = profile.mons || {};
  profile.caught = profile.caught || {};
  const m = profile.mons[give] || {};
  profile.mons[give] = { ...m, traded: (Number(m.traded) || 0) + 1 };
  profile.caught[get] = (Number(profile.caught[get]) || 0) + 1;
  const who = (tradersFor(day)[slot] || {}).id || '';
  profile.trades = profile.trades || {};
  profile.trades[day] = { ...(profile.trades[day] || {}), [slot]: { who, give, get, at: now } };
  if (!profile.partner) profile.partner = get;
  return { ok: true, give, get, who };
}
/** @param {(stored:object) => object} makeCtx 저장된 프로필로 판정 ctx를 만든다 (등급·레벨을 창의 프로필로 보면 낡았다 — Codex 31차 #1) */
export function applyTrade(req, makeCtx) {
  return mutateProfile((p) => tradeRule(p, req, makeCtx(p)));
}

/**
 * 💰 5일장에서 팔기 (2026-10-05) — 판정(sell.sellCheck)과 코인·가방(또는 보유)·기록을 **한 트랜잭션**에서.
 * 포켓몬은 mons[id].sold 단조 카운터(도감 칸은 남는다, 마지막 한 마리는 못 판다), 아이템은 가방에서 하나.
 * 판 코인은 coins에만 — coinsEarned(공부로 번 코인 통계)에는 안 넣는다. 값은 여기서(저장된 프로필의 등급으로) 정한다
 * 🍬 req.pay = 'candy'(2026-10-17)면 코인 대신 그 종의 사탕 1개 — mons[id].candy(받은 누적)에, 기록에는 coins 0 · candy 1
 * @param {{day:string, kind:'mon'|'item', id:number|string, pay?:'coins'|'candy'}} req
 * @returns {{ok:boolean, why?:string, kind?:string, id?:number|string, coins?:number, candy?:number}}
 */
export function sellRule(profile, req, ctx, now = Date.now()) {
  const chk = sellCheck(profile, req, ctx);
  if (!chk.ok) return chk;
  const day = req.day, kind = req.kind;
  const id = kind === 'mon' ? Number(req.id) : String(req.id);
  if (kind === 'mon') {
    profile.mons = profile.mons || {};
    const m = profile.mons[id] || {};
    profile.mons[id] = { ...m, sold: (Number(m.sold) || 0) + 1, ...(chk.candy ? { candy: candyCount(m.candy) + chk.candy } : {}) };
  } else addCount(profile.items, id, -1);
  profile.coins = (Number(profile.coins) || 0) + chk.price;
  profile.sales = profile.sales || {};
  const today = { ...(profile.sales[day] || {}) };
  today[saleKey(today, kind, id)] = { kind, id, coins: chk.price, ...(chk.candy ? { candy: chk.candy } : {}), at: now };
  profile.sales[day] = today;
  return { ok: true, kind, id, coins: chk.price, ...(chk.candy ? { candy: chk.candy } : {}) };
}
/** @param {(stored:object) => object} makeCtx 저장된 프로필로 등급 ctx를 만든다 (아빠가 옮긴 등급까지) */
export function applySell(req, makeCtx) {
  return mutateProfile((p) => sellRule(p, req, makeCtx(p)));
}

/**
 * ⬆️ 레벨업 — 🔷🔶 스톤과 💰 코인을 치르고 `mons[id].lv`를 한 칸 올린다. **한 트랜잭션**.
 *
 * ★ 값은 **여기서** 계산한다(밖에서 받지 않는다). 두 창을 같이 열면 다른 창이 먼저 올려 레벨이 달라져 있고,
 *   그때 밖에서 계산한 값은 낡은 것이다 — Lv5 값(스톤 1)으로 Lv6를 사게 된다.
 * @param {string} stoneId 이 포켓몬을 키우는 스톤 (과목은 종마다 고정이라 밖에서 줘도 낡지 않는다)
 * @returns {{ok:boolean, why?:string, from?:number, to?:number, cost?:object}} why: 'caught' | 'max' | 'cost'
 */
export function levelUpRule(profile, monId, stoneId) {
  const id = Number(monId);
  const m = profile.mons[id] || {};
  if (!id || haveOf((profile.caught || {})[id], m) < 1) return { ok: false, why: 'caught' }; // 데리고 있어야 키운다 (전부 진화시켰으면 못 올림)
  const from = lvOf(m);
  const next = nextCost(from, id); // 진화하는 종은 진화 레벨에서 멈춘다
  if (!next) return { ok: false, why: capReason(id, from) || 'max' };
  const cost = { coins: next.coins, items: { [stoneId]: next.stones } };
  if (!purchaseRule(profile, cost, {}).ok) return { ok: false, why: 'cost', from, cost };
  profile.mons[id] = { ...m, lv: next.toLv };
  // 📊 부모 화면이 "실제로 쓴 스톤"을 보여 줄 수 있게 여기서 센다 — 레벨에서 역산하면 진화로 물려받은 레벨을
  //    두 번 세어 부풀려진다(꼬부기 Lv5 + 어니부기 Lv5 = 8개로 보고, 실제는 4개. Codex 10차 #8)
  profile.stonesSpent = (Number(profile.stonesSpent) || 0) + next.stones;
  return { ok: true, from, to: next.toLv, cost };
}
export function applyLevelUp(monId, stoneId) {
  return mutateProfile((p) => levelUpRule(p, monId, stoneId));
}

/**
 * 🍬 사탕으로 레벨업 (2026-10-17) — 그 종의 사탕을 그 칸의 스톤 개수만큼 쓰고 `mons[id].lv`를 한 칸. 스톤·코인은 안 든다. **한 트랜잭션**.
 * 값은 여기서 계산한다 (levelUpRule과 같은 까닭 — 다른 창이 먼저 올렸으면 값이 다르다). 쓴 사탕은 candyUsed 단조 카운터에
 * @returns {{ok:boolean, why?:string, from?:number, to?:number, candies?:number}} why: 'caught' | 'max' | 'evolve' | 'candy'
 */
export function candyLevelUpRule(profile, monId) {
  const id = Number(monId);
  const m = profile.mons[id] || {};
  if (!id || haveOf((profile.caught || {})[id], m) < 1) return { ok: false, why: 'caught' }; // 사탕도 데리고 있어야 키운다
  const from = lvOf(m);
  const next = candyCost(from, id);
  if (!next) return { ok: false, why: capReason(id, from) || 'max' };
  if (candyOf(m) < next.candies) return { ok: false, why: 'candy', from, candies: next.candies };
  profile.mons[id] = { ...m, lv: next.toLv, candyUsed: candyCount(m.candyUsed) + next.candies };
  return { ok: true, from, to: next.toLv, candies: next.candies };
}
export function applyCandyLevelUp(monId) {
  return mutateProfile((p) => candyLevelUpRule(p, monId));
}

/**
 * 🧬 진화 — 잡은 마릿수 **한 마리**를 진화형으로 옮긴다. **한 트랜잭션**.
 *
 * 진화 자체는 공짜다(값은 레벨업에서 이미 치렀다). 대신 마릿수를 하나 쓴다 —
 * 레벨이 종 단위라 이게 없으면 "Lv5로 올려 둔 꼬부기를 잡을 때마다 공짜로 어니부기"가 된다.
 *
 * 따라가는 것: 레벨(진화형이 이미 높으면 그대로) · 🌈 이로치 · 🤝 파트너(마지막 한 마리였을 때)
 * 안 따라가는 것: 🎀 장식(마지막 한 마리였으면 가방으로 돌려준다) · ⚔️ 패배 누적 · ❤️ HP(가득 차서 시작)
 * @returns {{ok:boolean, why?:string, lv?:number, first?:boolean, gearBack?:string|null, partnerMoved?:boolean}}
 */
export function evolveRule(profile, fromId, toId, hpMax = 100, now = Date.now(), opts = {}) {
  const from = Number(fromId);
  const to = Number(toId);
  const m = profile.mons[from] || {};
  const have = haveOf((profile.caught || {})[from], m);
  const lv = lvOf(m);
  // 💊 회복 캡슐의 깜짝 진화(0.5%)는 **레벨이 모자라도** 진화한다(아버님 설계안) — 마릿수·갈래 검사는 그대로, 레벨은 지금 레벨을 이어 간다
  const can = canEvolve(from, opts && opts.anyLevel ? Math.max(lv, evoAt(from) || lv) : lv, have, to);
  if (!can.ok) return { ok: false, why: can.why };

  const t = profile.mons[to] || {};
  // "도감에 새로 등록"은 **누적 기록**으로 본다 — 보유로 보면 한 번 내보낸 종이 다시 "새로 등록!"이 된다 (Codex 10차 #10)
  const first = !(((profile.caught || {})[to] || 0) > 0);
  const last = have === 1; // 방금 마지막 한 마리를 보냈나

  // ★ caught를 줄이지 않고 **내보낸 수**를 센다 — 백업 병합이 caught를 max로 합치므로
  //   직접 줄이면 옛 백업을 되돌릴 때 내보낸 한 마리가 되살아나 복제된다 (evolve.haveOf 주석)
  addCount(profile.caught, to, 1);
  profile.mons[to] = {
    ...t,
    lv: Math.max(lvOf(t), lv), // 진화형이 이미 더 높으면 그대로 (성장을 되돌리지 않는다)
    hp: hpMax,
    losses: 0,
    // 🌈 이로치는 그 종의 색 — 진화해도 이로치다. 진화형이 이로치가 **아니었으면** 지금 켠 것이라 지금 시각을 적는다:
    //    꼬부기의 옛 시각을 물려주면, 그 사이 되돌렸던 어니부기의 옛 백업(더 늦은 시각)이 병합에서 이겨 이로치가 꺼졌다 (Codex 29차 #3).
    //    이미 이로치였으면 진화형의 시각 그대로 (…t에 들어 있다)
    ...(m.shiny && !t.shiny ? { shiny: true, shinyAt: now } : {}),
    // 💎 바꾼 테라스탈타입은 진화형이 이어받는다 — 진화형에 바꾼 기록이 없을 때만(있으면 그대로) · 옛 종 기록은 남긴다 · 고정 종(오거폰·테라파고스)엔 안 줌 (테라 판)
    ...(TERA_TYPES.includes(m.tera) && !TERA_TYPES.includes(t.tera) && !TERA_FIXED[to] ? { tera: m.tera } : {}),
  };

  const next = { ...m, evo: (Number(m.evo) || 0) + 1 };
  let gearBack = null;
  if (last && m.gear) { addCount(profile.items, m.gear, 1); gearBack = m.gear; next.gear = null; } // 남은 애가 없으면 장식은 가방으로
  profile.mons[from] = next;

  let partnerMoved = false;
  if (last && Number(profile.partner) === from) { profile.partner = to; partnerMoved = true; } // 파트너가 떠나 버리지 않게

  return { ok: true, from, to, lv: profile.mons[to].lv, first, last, gearBack, partnerMoved };
}
export function applyEvolve(fromId, toId, hpMax) {
  return mutateProfile((p) => evolveRule(p, fromId, toId, hpMax));
}

/** 🐣 부화 알림을 보여 줬다 */
export function applyEggSeen(eggId) {
  return mutateProfile((p) => eggSeenRule(p, eggId));
}

/** ❤️ HP 바꾸기 (+🧪 물약 소모) → { ok, from, to, profile } */
export function applyHpChange(monId, by, max, spendItem) {
  return mutateProfile((p) => hpChangeRule(p, monId, by, max, spendItem));
}

/** ⚔️ 배틀 패배 누적 → { losses, lost, profile } */
export function applyBattleLoss(monId, lossesToLose) {
  return mutateProfile((p) => battleLossRule(p, monId, lossesToLose));
}

/**
 * 🚀 로켓단에게 져서 노리던 포켓몬을 빼앗긴다 (2026-10-09). **저장된 프로필로 다시 판정** — 배틀 사이에 다른 창에서 팔았거나
 * 파트너로 정했거나 아빠가 등급을 옮겼으면 빼앗을 수 없다(빈손으로 돌아감). 빼앗긴 수는 mons[id].stolen 단조 카운터 —
 * caught를 줄이면 옛 백업(max)이 되살려 복제된다(배틀 fled와 같은 함정). 도감 칸(caught)은 남는다. 진 수(rocketLost)는 빈손이어도 센다
 * @param {{id:number, battle:string}} req 노리던 포켓몬 · 배틀 id — 저장된 진행 중 배틀이 이 id이고, 세 번 틀려 진 상태이고, 노리던 포켓몬이 이것이어야
 *   끝낸다(endBattle). 그 배틀은 한 번만 — 두 창·다시 연 앱이 두 번 빼앗지 않게
 * @param {{rarity:(id:number) => number, known?:(id:number) => boolean}} ctx 저장된 프로필로 만든 등급 ctx
 * @returns {{ok:boolean, why?:string, stolen?:boolean, id?:number}}
 */
export function rocketStealRule(profile, req, ctx, now = Date.now()) {
  const end = endBattle(profile, req && req.battle, 'lose', now, Number(req && req.id));
  if (!end.ok) return end;
  const id = Number(end.cur.target); // 저장된 배틀이 노리던 포켓몬 (Codex 43차 #6)
  profile.rocketLost = (Number(profile.rocketLost) || 0) + 1;
  if (!stealables(profile, ctx).some((m) => m.id === id)) return { ok: true, stolen: false, id };
  profile.mons = profile.mons || {};
  const m = profile.mons[id] || {};
  profile.mons[id] = { ...m, stolen: (Number(m.stolen) || 0) + 1 };
  return { ok: true, stolen: true, id };
}
/** @param {(stored:object) => object} makeCtx 저장된 프로필로 등급 ctx를 만든다 (아빠가 옮긴 등급까지) */
export function applyRocketSteal(req, makeCtx) {
  return mutateProfile((p) => rocketStealRule(p, req, makeCtx(p)));
}

/**
 * 🚀 로켓단을 쫓아냈다 (2026-10-09) — 물리친 수(rocketWon) +1, 아지트에 갇힌 포켓몬이 있으면 고른 한 마리를 되찾는다(mons[id].back 단조).
 * 고른 것이 그 사이 다른 창에서 이미 되찾아졌으면 되찾지 않는다(저장된 아지트로 판정).
 * ⚡40·💰20(번 코인 통계에도)도 **여기서** — 끝남과 같은 저장에. 예전엔 끝남을 먼저 저장하고 ⚡💰를 증분으로 따로 더해서,
 * 그 사이 앱이 꺼지거나 저장이 실패하면 보상만 사라지고 "이미 끝난 배틀"이라 다시 받을 길도 없었다 (Codex 43차 #1)
 * @param {{backId?:number|null, battle:string}} req 배틀 id — 저장된 진행 중 배틀이 이 id이고 세 번 맞혀 이긴 상태여야 끝낸다(endBattle)
 * @returns {{ok:boolean, why?:string, back?:number|null}}
 */
export function rocketWinRule(profile, req, now = Date.now()) {
  const end = endBattle(profile, req && req.battle, 'win', now);
  if (!end.ok) return end;
  profile.rocketWon = (Number(profile.rocketWon) || 0) + 1;
  profile.xp = (Number(profile.xp) || 0) + ROCKET.winXp;
  profile.coins = (Number(profile.coins) || 0) + ROCKET.winCoins;
  profile.coinsEarned = (Number(profile.coinsEarned) || 0) + ROCKET.winCoins;
  const id = Number(req && req.backId);
  if (!id || !hideout(profile).some((h) => h.id === id)) return { ok: true, back: null };
  profile.mons = profile.mons || {};
  const m = profile.mons[id] || {};
  profile.mons[id] = { ...m, back: (Number(m.back) || 0) + 1 };
  return { ok: true, back: id };
}
export function applyRocketWin(req) {
  return mutateProfile((p) => rocketWinRule(p, req));
}

/**
 * 🚀 배틀을 끝낼 수 있나 — 이미 끝난 배틀(rocketDone)이면 아무것도 안 한다(두 창·다시 연 앱이 같은 배틀을 두 번 처리하지 않게).
 * **저장된 진행 중 배틀**이 이 배틀이고 그 결과(outcome)로 끝난 상태여야 끝낸다 — 빼앗기면 노리던 포켓몬(target)도 같아야 한다.
 * 예전엔 배틀 id가 없거나 진행 중 기록이 없으면 그냥 통과시켜, 시작한 적 없는 배틀로도 빼앗기·되찾기가 됐다 (Codex 43차 #6).
 * 끝내면 기록을 비우고 끝난 목록에 적는다. 거절이면 프로필을 건드리지 않는다
 * @returns {{ok:true, cur:object}|{ok:false, why:'nobattle'|'done'|'nocur'|'outcome'|'target'}}
 */
function endBattle(profile, battle, outcome, now, target = null) {
  if (!battle) return { ok: false, why: 'nobattle' };
  const bid = String(battle);
  const done = profile.rocketDone || {};
  if (done[bid]) return { ok: false, why: 'done' };
  const cur = profile.rocketCur;
  if (!cur || cur.id !== bid) return { ok: false, why: 'nocur' };
  if (!cur.st || cur.st.outcome !== outcome) return { ok: false, why: 'outcome' };
  if (target !== null && Number(cur.target) !== Number(target)) return { ok: false, why: 'target' };
  profile.rocketDone = { ...done, [bid]: { o: outcome, at: Math.floor(now) } };
  profile.rocketCur = null;
  return { ok: true, cur };
}

/**
 * 🚀 배틀 시작 — 진행 중인 배틀 기록(rocketCur)을 저장한다. 이미 다른 배틀이 진행 중이면(다른 창이 먼저 열었거나 앞 배틀이 안 끝났으면)
 * 새로 열지 않고 그 배틀을 돌려준다 — 한 번에 하나만. 그 과목의 20분 간격도 **저장된** 마지막 등장 시각으로 본다 —
 * 창의 판정(shouldRocket)은 그 창이 아는 시각뿐이라, 다른 창이 1분 전에 연 것을 모르고 또 열었다 (Codex 43차 #3)
 * @returns {{ok:boolean, why?:'busy'|'done'|'gap', cur:object|null}}
 */
export function rocketBeginRule(profile, cur) {
  const done = profile.rocketDone || {};
  if (profile.rocketCur && !done[profile.rocketCur.id]) return { ok: false, why: 'busy', cur: profile.rocketCur };
  if (!cur || !cur.id || done[cur.id]) return { ok: false, why: 'done', cur: null };
  if (!rocketGapOk((profile.rocketLast || {})[cur.subject], Number(cur.at) || 0)) return { ok: false, why: 'gap', cur: null };
  profile.rocketCur = copyRocketCur(cur);
  // ⏱ 그 과목의 마지막 등장 시각 — 20분 간격(ROCKET.gapMin)의 기준. 저장된 프로필이라 앱을 껐다 켜도·두 창이어도 지켜진다
  const last = { ...(profile.rocketLast || {}) };
  last[cur.subject] = Math.max(Number(last[cur.subject]) || 0, Number(cur.at) || 0);
  profile.rocketLast = last;
  return { ok: true, cur: profile.rocketCur };
}

/**
 * 🚀 배틀 시작 + 오늘 몫 (Codex 43차 #3) — 진행 중인 배틀이 있으면 몫을 쓰지 않고 그 배틀을 돌려준다(busy, 이어 가기) ·
 * 하루 몫을 다 썼으면(cap)·간격 안이면(gap) 열지 않는다 · 열면 오늘 기록의 그 칸(field: rocketMath·rocketEn)을 +1.
 * 몫과 배틀 기록을 **같은 자리에서** 정한다 — 예전엔 몫을 먼저 쓰고 나서야 영어 배틀이 진행 중인 걸 알아 수학 몫만 사라졌다
 * @param {object|null} curDaily 저장된 오늘 기록
 * @returns {{ok:boolean, why?:'busy'|'cap'|'gap'|'done', cur:object|null, daily?:object}}
 */
export function rocketAdmitRule(profile, curDaily, date, field, max, cur) {
  const done = profile.rocketDone || {};
  if (profile.rocketCur && !done[profile.rocketCur.id]) return { ok: false, why: 'busy', cur: profile.rocketCur };
  if (((curDaily && Number(curDaily[field])) || 0) >= max) return { ok: false, why: 'cap', cur: null };
  const b = rocketBeginRule(profile, cur);
  if (!b.ok) return b;
  return { ...b, daily: mergeDailyDelta(curDaily, date, { [field]: 1 }) };
}
/** 🚀 배틀 시작 + 오늘 몫을 **한 트랜잭션**에서 (프로필·오늘 기록 두 저장소 — ⏳ 연장권 applyExtend와 같은 모양) */
export async function applyRocketAdmit(date, field, max, cur) {
  const db = await openDb();
  const tx = db.transaction(['profile', 'daily'], 'readwrite');
  const ps = tx.objectStore('profile');
  const ds = tx.objectStore('daily');
  const curP = (await promisify(ps.get('me'))) || emptyProfile();
  const curD = await promisify(ds.get(date));
  const next = cloneProfile(curP);
  const r = rocketAdmitRule(next, curD, date, field, max, cur);
  if (!r.ok) { await txDone(tx); return { ...r, profile: curP }; }
  next.updatedAt = nextStamp(curP);
  ps.put(next);
  ds.put(r.daily);
  await txDone(tx);
  return { ...r, profile: next };
}

/**
 * 🚀 문제 하나의 결과를 저장된 배틀에 더한다 — 앱이 꺼져도 맞힌·틀린 수가 남아 다음에 이어진다.
 * 진행 중인 배틀이 이 배틀이 아니거나(다른 창이 끝냈다) 이미 승패가 났으면 더하지 않는다
 * @returns {{ok:boolean, why?:string, st?:object}}
 */
export function rocketStepRule(profile, battle, correct) {
  const cur = profile.rocketCur;
  if (!cur || cur.id !== String(battle) || (profile.rocketDone || {})[cur.id]) return { ok: false, why: 'stale' };
  if (cur.st && cur.st.outcome) return { ok: false, why: 'over', st: cur.st };
  const st = rocketStep(cur.st || { asked: 0, right: 0, wrong: 0, outcome: null }, !!correct);
  profile.rocketCur = { ...copyRocketCur(cur), st };
  return { ok: true, st };
}
export function applyRocketStep(battle, correct) {
  return mutateProfile((p) => rocketStepRule(p, battle, correct));
}

/**
 * 🎀 장식 장착(gearId) / 벗기(null) — **한 트랜잭션**.
 *
 * ★ 메모리에서 "지금 낀 것"을 읽어 환불하면 두 창에서 장식이 복제된다 (Codex 10차 #1이 재현):
 *   창 A에서 진화해 왕관이 가방으로 돌아간 뒤, 아직 왕관을 낀 줄 아는 창 B가 벗기면 왕관이 하나 더 생긴다.
 *   지금 낀 것·환불·새로 끼울 것을 **저장된 기록에서** 판정한다.
 * @returns {{ok:boolean, why?:string, gear:string|null}} why: 'item'(가방에 없음)
 */
export function gearRule(profile, monId, gearId) {
  const id = Number(monId);
  const m = profile.mons[id] || {};
  const cur = m.gear || null;
  const next = gearId || null;
  if (cur === next) return { ok: true, gear: cur };            // 이미 그 상태 (두 번째 창의 같은 요청)
  if (next && (profile.items[next] || 0) < 1) return { ok: false, why: 'item', gear: cur };
  if (cur) addCount(profile.items, cur, 1);                    // 저장된 기록에 실제로 끼워져 있을 때만 돌려준다
  if (next) addCount(profile.items, next, -1);
  profile.mons[id] = { ...m, gear: next };
  return { ok: true, gear: next };
}
export function applyGear(monId, gearId) {
  return mutateProfile((p) => gearRule(p, monId, gearId));
}

/**
 * 🤝 파트너 정하기 — **한 트랜잭션**이고 **데리고 있는** 포켓몬만 (Codex 10차 #4).
 * 메모리로 정하면 진화가 옮겨 놓은 파트너를 옛 창이 되돌린다.
 */
export function partnerRule(profile, monId) {
  const id = Number(monId);
  if (haveOf((profile.caught || {})[id], profile.mons[id]) < 1) return { ok: false, why: 'have', partner: profile.partner || null };
  profile.partner = id;
  return { ok: true, partner: id };
}
export function applyPartner(monId) {
  return mutateProfile((p) => partnerRule(p, monId));
}

/** 💰🎒 사기 → { ok, profile } */
export function applyPurchase(cost, gain) {
  return mutateProfile((p) => purchaseRule(p, cost, gain));
}

/** 🏠 진우네 집 규칙 하나(house.js — 사기·처음 선물·놓기·옮기기·뒤집기·서랍·벽지)를 저장된 프로필로 한 트랜잭션에서 */
export function applyHouseRule(rule) {
  return mutateProfile(rule);
}

/** 기록 전체 내보내기 (영상 제외) */
export async function exportStats() {
  // 영상 정보는 하나씩 읽는다(listItems) — 자막 전문이 든 레코드 하나가 깨져도(2026-09-17 사고) 내보내기·☁️ 백업 전체가 멈추지 않게 (v361)
  //   깨진 영상은 id·제목(세션 기록에서 되찾은 것)만
  const items = (await listItems()).map((it) => ({
    // noReview = 📊에서 부모가 고른 "🔁 복습에 쓰기" — 아이가 만든 기록이 아니라 **부모의 선택**이라
    // 기기를 옮기거나 되돌릴 때 같이 가야 한다 (Codex 9차 #8)
    id: it.id, title: it.title, duration: it.duration, lastCue: it.lastCue, createdAt: it.createdAt,
    // 넣을 때 고른 영상 파일 이름 — 새 기기에서 같은 파일을 다시 넣으면 이 id로 이어 붙인다 (👻 ghosts.js, v361)
    ...(typeof it.videoName === 'string' && it.videoName ? { videoName: it.videoName } : {}),
    ...(typeof it.noReview === 'boolean' ? { noReview: it.noReview } : {}),
  }));
  // 👻 되살렸지만 아직 다시 넣지 않은 영상의 자리도 — 그 사이 백업하면 다음 기기에서 그 영상의 진도·🏁 영상 보상 기록이 끊겼다 (🔍 Codex 165차 #2 · 있는 영상이 먼저)
  const have = new Set(items.map((it) => String(it.id)));
  for (const g of readGhosts()) if (!have.has(g.id)) items.push({ ...g, ghost: true });
  const out = { app: 'shincoach', version: 1, exportedAt: new Date().toISOString(), items };
  const db = await openDb();
  const tx = db.transaction(STAT_STORES, 'readonly');
  for (const name of STAT_STORES) out[name] = await promisify(tx.objectStore(name).getAll());
  return out;
}

const maxOf = (a, b) => Math.max(Number(a) || 0, Number(b) || 0);

/**
 * 가져온 기록(rec)과 기기에 있는 기록(cur) 병합 — 오래된 백업이 최신 누적을 줄이지 않도록
 * 누적 수치는 큰 값, 시각은 최근 값, 날짜별 완료 문장은 합집합
 */
/**
 * 🔁 두 문장 기록 중 "최근에 복습한 쪽"의 복습 상태(box·dueAt)를 한 쌍으로 고른다.
 * 둘 다 복습 이력이 없으면(옛 기록) 더 나아간 box 쪽, 그것도 같으면 늦은 dueAt 쪽.
 */
export function pickReviewState(a, b) {
  const r = reviewSide(a, b);
  return { box: r.box || 0, dueAt: r.dueAt || '' };
}

/** pickReviewState가 고르는 기록 그 자체 — 🔁 거듭 못 넘긴 수(reviewMiss · v391)도 box·dueAt과 같은 쪽에서 가져온다 */
function reviewSide(a, b) {
  const ta = Number(a.reviewedAt) || 0;
  const tb = Number(b.reviewedAt) || 0;
  if (ta !== tb) return ta > tb ? a : b;
  const boxA = a.box || 0;
  const boxB = b.box || 0;
  if (boxA !== boxB) return boxA > boxB ? a : b;
  return (a.dueAt || '') >= (b.dueAt || '') ? a : b;
}

/** 🔁 거듭 못 넘긴 수 합치기 (v391) — box·dueAt과 같은 쪽에서 · 복습 상태가 똑같으면 큰 값 (어느 쪽을 먼저 합쳐도 같게 · Codex 194차) */
function mergedMiss(a, b) {
  const same = (Number(a.reviewedAt) || 0) === (Number(b.reviewedAt) || 0) && (a.box || 0) === (b.box || 0) && (a.dueAt || '') === (b.dueAt || '');
  return same ? maxOf(a.reviewMiss, b.reviewMiss) : Number(reviewSide(a, b).reviewMiss) || 0;
}

/**
 * 🎤 v253 전 기록에서 "말해 본 문장"인가 (순수) — 그때는 ⏭와 "3번 못 해 넘어감"을 한 칸(speakSkipped)에 셌다.
 * 통과했거나 · 두 번 이상 틀린 뒤 넘어감(3번째에 ⏭를 눌렀어도 세 번 해 본 셈) · 말하기 기록이 아예 없는 줄(영어가 아닌 대사·마이크 없음·말하기 확인 끔으로 본다)
 */
function legacySaid(r) {
  return !!r.done && ((Number(r.speakPass) || 0) > 0 || ((Number(r.speakSkipped) || 0) > 0 && (Number(r.speakFail) || 0) >= 2) || !(Number(r.speakAttempts) || 0));
}

/** 🎤 말해 본 표시만 (끝냈는지는 안 봄) — v253 규칙으로 적은 줄(v 2)은 said, 옛 줄은 legacySaid */
export function saidFlag(r) {
  if (!r) return false;
  return (Number(r.v) || 0) >= 2 ? !!r.said : legacySaid(r);
}

/**
 * 🎤 말해 본 문장인가 (순수, 2026-10-14 v253 노가다 탈출구 — 영어 ⏭) — 🏁 영상 보상을 이것으로 센다.
 * 끝낸 문장(done) 가운데 · 따라 말하기를 통과했거나 3번 해 본 문장 · 말하기 확인을 하지 않는 줄(영어가 아닌 대사·마이크를 못 씀·⚙ 말하기 확인 끔).
 * ⏭로 직접 넘긴 문장은 아니다
 */
export function saidOf(r) {
  return !!(r && r.done && saidFlag(r));
}

export function mergeStatRecord(name, cur, rec) {
  if (!cur) return rec;
  const out = { ...cur, ...rec };
  if (name === 'sentenceStats') {
    for (const k of ['plays', 'listens', 'seconds', 'speakAttempts', 'speakPass', 'speakFail', 'speakSkipped', 'bestRatio', 'lastAt', 'puzzles', 'puzzleSolved', 'puzzleWrong', 'reviews', 'reviewPass', 'reviewedAt', 'essayAt']) out[k] = maxOf(cur[k], rec[k]); // essayAt: ✍️ 에세이 문장으로 나온 때 (한 번 나온 문장은 다시 안 냄)
    out.done = !!(cur.done || rec.done);
    // 🎤 ⏭ 직접 넘김 · 3번 해 보고 넘어감은 늘기만 하는 수 · 말해 본 표시는 한쪽이라도 말했으면 (옛 줄은 옛 규칙으로 읽고 새 꼴로) (v253)
    for (const k of ['speakSkipBtn', 'speakGaveUp']) if (cur[k] !== undefined || rec[k] !== undefined) out[k] = maxOf(cur[k], rec[k]);
    if (cur.v || rec.v) { out.said = saidFlag(cur) || saidFlag(rec) ? 1 : 0; out.v = 2; }
    // 🎤 오늘 말하기 보상을 받았다는 표시 — 옛 백업이 덮으면 같은 문장으로 코인을 또 받는다
    out.speakPaidAt = (cur.speakPaidAt || '') >= (rec.speakPaidAt || '') ? (cur.speakPaidAt || '') : rec.speakPaidAt;
    out.lastRatio = (rec.lastAt || 0) >= (cur.lastAt || 0) ? (rec.lastRatio || 0) : (cur.lastRatio || 0);
    // 🔁 복습 진도(box·dueAt)는 "가장 큰 값"이 아니라 **가장 최근에 복습한 쪽을 한 쌍으로** 가져온다.
    // box는 틀리면 내려가는 값이라 max로 합치면, 어려워서 내일 다시 봐야 할 문장이 옛 백업 때문에
    // 더 늦게 돌아온다 (Codex #6). reviewedAt이 없는 옛 기록끼리는 더 나아간 box 쪽을 쓴다.
    const pick = pickReviewState(cur, rec);
    out.box = pick.box;
    const firstDue = firstDueOf(cur, rec); // 둘 다 복습 전이면 이른 첫 차례 — 지난 새 문장이 되살아나지 않게 (v391)
    out.dueAt = firstDue === null ? pick.dueAt : firstDue;
    if (cur.reviewMiss !== undefined || rec.reviewMiss !== undefined) out.reviewMiss = mergedMiss(cur, rec); // 🔁 거듭 못 넘긴 수 — 한 쌍으로 (v391)
    // 💖 내 문장은 켜고 끄는 값이라 OR/max로 못 합친다 — 나중에 누른 쪽(favAt)을 한 쌍으로 (뺀 것이 옛 백업으로 되살아나지 않게)
    const fa = Number(cur.favAt) || 0;
    const fb = Number(rec.favAt) || 0;
    if (fa || fb) { out.fav = !!(fb >= fa ? rec : cur).fav; out.favAt = Math.max(fa, fb); }
    if (cur.favDay || rec.favDay) out.favDay = (cur.favDay || '') >= (rec.favDay || '') ? cur.favDay : rec.favDay; // 덤으로 푼 날은 늦은 날
    // 🎯 못 말한 단어 { 단어: 횟수 }는 단어마다 큰 값 (기기를 옮겨도 약점이 남게)
    if (cur.missed || rec.missed) {
      out.missed = { ...(cur.missed || {}) };
      for (const w of Object.keys(rec.missed || {})) {
        const a = Object.prototype.hasOwnProperty.call(out.missed, w) ? out.missed[w] : 0;
        out.missed[w] = maxOf(Number.isFinite(a) ? a : 0, rec.missed[w]);
      }
    }
  } else if (name === 'daily') {
    out.doneKeys = [...new Set([...(cur.doneKeys || []), ...(rec.doneKeys || [])])];
    for (const k of DAILY_LISTS) out[k] = [...new Set([...(cur[k] || []), ...(rec[k] || [])])];
    // 누적 수치는 DAILY_SUMS 그대로 — 목록을 따로 들고 있으면 새 필드(🔤 matches·🔢 math*)가 빠져
    // 옛 백업이 오늘 수치를 덮어쓴다 (Codex 리뷰 #6: 20문항 위에 4문항 백업을 넣으니 4가 됐다)
    for (const k of DAILY_SUMS) out[k] = maxOf(cur[k], rec[k]);
    out.goalRewarded = !!(cur.goalRewarded || rec.goalRewarded);
    out.hpMissed = !!(cur.hpMissed || rec.hpMissed);
    out.reviewGolden = !!(cur.reviewGolden || rec.reviewGolden); // 🌟 하루 1개 — 백업을 되돌려 다시 받는 것도 막는다
    out.essayDone = !!(cur.essayDone || rec.essayDone);             // ✍️ 하루 1번 — 백업으로 되돌려 또 받는 것 방지
    // 쓴 글은 지워지면 안 되므로 양쪽을 합친다 (같은 글은 한 번만 — 같은 id면 아빠 교정이 있는 쪽·나중 교정을, mergeEssayCopies)
    const seen = new Map();
    out.essays = [];
    for (const e of [...(cur.essays || []), ...(rec.essays || [])]) {
      const k = (e && e.id) ? `id:${e.id}` : `${e && e.origin}|${e && e.written}`;
      if (seen.has(k)) { const i = seen.get(k); out.essays[i] = mergeEssayCopies(out.essays[i], e); continue; }
      seen.set(k, out.essays.length);
      out.essays.push(e);
    }
  } else if (name === 'vocabViews') {
    for (const k of ['views', 'taps', 'lastAt', 'quizzes', 'quizPass', 'reviewedAt']) out[k] = maxOf(cur[k], rec[k]);
    // 🔁 복습 진도는 문장과 같은 규칙 — 최근에 복습한 쪽의 box·dueAt을 한 쌍으로
    const pv = pickReviewState(cur, rec);
    out.box = pv.box;
    out.dueAt = pv.dueAt;
  } else if (name === 'sessions') {
    for (const k of ['seconds', 'sentences', 'speakAttempts', 'speakPass', 'endedAt', 'puzzles', 'puzzleSolved', 'reviews', 'reviewPass']) out[k] = maxOf(cur[k], rec[k]);
  } else if (name === 'profile' && (rec.id === MATH_ID || cur.id === MATH_ID)) {
    return mergeMath(cur, rec); // 🔢 수학 진도는 'me' 규칙과 모양이 다르다
  } else if (name === 'profile') {
    // ⬆️ stonesSpent는 단조 카운터 — 옛 백업이 쓴 스톤 기록을 되돌리지 않게 max (Codex 10차 #8)
    // 🚀 로켓단을 물리친 수·진 수도 단조 카운터 (2026-10-09)
    for (const k of ['xp', 'throws', 'catches', 'coinsEarned', 'stonesSpent', 'rocketWon', 'rocketLost', 'updatedAt']) out[k] = maxOf(cur[k], rec[k]);
    out.caught = { ...(cur.caught || {}) };
    for (const id of Object.keys(rec.caught || {})) out.caught[id] = maxOf(out.caught[id], rec.caught[id]);
    // 💰 코인·🎒 가방·꾸밈은 구매·장착으로 줄어드는 값이라 큰 값이 아니라 "최근에 저장된 쪽"을 통째로 씀
    const latest = (Number(rec.updatedAt) || 0) > (Number(cur.updatedAt) || 0) ? rec : cur;
    out.coins = Number(latest.coins) || 0;
    out.items = { ...(latest.items || {}) };
    out.mons = { ...(latest.mons || {}) };
    out.partner = latest.partner || null;
    // 🥚 알: 산 것은 코인·가방과 한 묶음이라 최근 쪽 목록을 바탕으로 하되, **같은 알**은 진행을 합친다(날짜 합집합·부화·본 것은 한 번 됐으면 계속) —
    // 늦게 저장된 "4일째" 백업이 "부화한" 기록을 되돌려 두 번 부화시키지 않게 (Codex 7차 #5). 다른 쪽에만 있는 부화한 알(묘비)도 남긴다
    const older = latest === cur ? rec : cur;
    out.eggs = (latest.eggs || []).map((e) => {
      const o = (older.eggs || []).find((x) => x && e && x.id === e.id);
      const days = [...new Set([...((e && e.days) || []), ...((o && o.days) || [])])];
      return { ...e, days, hatchedAt: Math.max(Number(e && e.hatchedAt) || 0, Number(o && o.hatchedAt) || 0), seen: !!((e && e.seen) || (o && o.seen)) };
    });
    for (const o of (older.eggs || [])) if (o && o.hatchedAt && !out.eggs.some((e) => e && e.id === o.id)) out.eggs.push({ ...o, days: [...(o.days || [])] });
    // mons는 최근 쪽을 통째로 쓰지만, **되돌아가면 안 되는 것**은 여기서 살린다:
    //  🌈 이로치는 영구(OR) · ⬆️ 레벨은 스톤을 이미 쓴 결과(max) · 🧬 내보낸 마릿수는 단조 카운터(max —
    //  이게 max가 아니면 옛 백업이 진화를 되돌려 꼬부기가 어니부기와 함께 복제된다)
    for (const id of Object.keys(older.mons || {})) {
      const o = older.mons[id];
      if (!o) continue;
      const cur = out.mons[id] || {};
      const patch = {};
      // 🌈 이로치: 켜고 끈 때(shinyAt)가 있으면 **나중에 바꾼 쪽**을 따른다 — 원래 색으로 되돌린 것을 옛 백업이 되살리지 않게 (2026-10-04).
      //    둘 다 때가 없는 옛 기록끼리는 예전처럼 OR (그때 이로치는 되돌릴 수 없는 영구였다)
      const oAt = Number(o.shinyAt) || 0;
      const cAt = Number(cur.shinyAt) || 0;
      if (oAt > cAt) { patch.shiny = !!o.shiny; patch.shinyAt = oAt; } else if (!oAt && !cAt && o.shiny && !cur.shiny) patch.shiny = true;
      // ⬆️ 레벨은 두 쪽 다 lvOf로 읽고 큰 쪽 — 원값끼리 max면 깨진 무한대("1e309")가 정상 Lv50을 이기고 그 값은 Lv1로 읽힌다 (🔍 Codex 136차 #1)
      //    둘 다 레벨 기록이 없으면 그대로 둔다
      if (o.lv !== undefined || cur.lv !== undefined) {
        const lv = Math.max(lvOf(o), lvOf(cur));
        if (lv !== cur.lv) patch.lv = lv;
      }
      const evo = Math.max(Number(o.evo) || 0, Number(cur.evo) || 0);
      if (evo && evo !== (Number(cur.evo) || 0)) patch.evo = evo;
      // 🔒 부모가 데려간 수·알려 준 수도 단조 카운터 (2026-09-28) — max가 아니면
      //    옛 백업을 되돌리는 것만으로 벌이 없던 일이 된다 (evo와 똑같은 함정)
      // 🔀 퓨전에 넣은 수·분리해 돌려받은 수도 단조 카운터 (2026-10-04) — max가 아니면 옛 백업이 퓨전에 넣은 포켓몬을 되살린다
      for (const k of ['fused', 'unfused', 'fled', 'traded', 'sold', 'stolen', 'back']) { // ⚔️ 배틀에서 떠난 수도 (Codex 30차 #2) · 🤝 상인에게 보낸 수도 · 💰 5일장에서 판 수도 (2026-10-05) · 🚀 로켓단이 빼앗은 수·되찾은 수도 (2026-10-09)
        const v = Math.max(Number(o[k]) || 0, Number(cur[k]) || 0);
        if (v && v !== (Number(cur[k]) || 0)) patch[k] = v;
      }
      // 💊 회복 캡슐 — 모은 💤(rx)·💤로 오른 레벨(rxLv)도 누적 (2026-10-10) — max가 아니면 옛 백업이 받은 💤를 되돌린다
      //    깨진 값("1e309"·아주 큰 수)은 0으로 읽는다(rest.restCount) — 무한대가 큰 쪽으로 이기지 않게 (Codex 47차 #4)
      for (const k of ['rx', 'rxLv']) {
        const v = Math.max(restCount(o[k]), restCount(cur[k]));
        if (v !== cur[k] && (v || cur[k] !== undefined)) patch[k] = v;
      }
      // 🍬 사탕 — 받은 누적(candy)·쓴 누적(candyUsed) (2026-10-17) — max가 아니면 옛 백업이 쓴 사탕을 되살리거나 받은 사탕을 지운다 · 깨진 값은 0
      for (const k of ['candy', 'candyUsed']) {
        const v = Math.max(candyCount(o[k]), candyCount(cur[k]));
        if (v !== cur[k] && (v || cur[k] !== undefined)) patch[k] = v;
      }
      const taken = Math.max(Number(o.taken) || 0, Number(cur.taken) || 0);
      if (taken && taken !== (Number(cur.taken) || 0)) patch.taken = taken;
      const seen = Math.max(Number(o.takenSeen) || 0, Number(cur.takenSeen) || 0);
      if (seen && seen !== (Number(cur.takenSeen) || 0)) patch.takenSeen = seen;
      if (Object.keys(patch).length) out.mons[id] = { ...cur, ...patch };
    }
    // 🎟️ 기준선은 가방(교환권)과 짝이다 — 둘이 갈라지면 "샀는데 조건이 안 줄었다"가 된다.
    // 그래서 items와 같은 쪽(최근에 저장된 프로필)에서 가져온다. 옛 백업엔 이 값이 없다(그럼 null)
    out.unlockBase = latest.unlockBase || null;
    // 🎁 아빠가 건넨 선물은 한 번 건넸으면 계속 건넨 것 (합집합) — 옛 백업이 "사 줘야 할 선물" 알림을 되살리지 않게
    out.giftsGiven = { ...(rec.giftsGiven || {}), ...(cur.giftsGiven || {}) };
    // 🔀 퓨전 도감 — 만든 수·분리한 수는 max, 처음 만든 때는 이른 쪽, 이름은 나중에 고친 쪽 (fusion.mergeFusions)
    out.fusions = mergeFusions(cur.fusions, rec.fusions);
    // 🤝 교환 기록 — 장날·상인 자리마다 합집합 (한 번 바꿨으면 계속 바꾼 것 — 옛 백업이 같은 상인과 또 바꾸게 하지 않는다)
    out.trades = mergeTrades(cur.trades, rec.trades);
    // 📦 받은 구호품 — 합집합 (옛 백업이 "아직 안 받음"으로 되돌려 같은 구호품을 두 번 받게 하지 않는다)
    out.parcels = mergeParcels(cur.parcels, rec.parcels);
    // 💊 받은/꺼낸 휴식 — 합집합(이른 때) · 깨진 쪽(객체가 아님)은 버린다 — 옛 백업의 집이 같은 휴식을 되살려 두 번 받지 않게
    out.restsDone = mergeParcels(copyRestsDone(cur.restsDone), copyRestsDone(rec.restsDone));
    // 📚 국어 — 받은 별은 합집합(이른 날 — 옛 백업이 받은 별을 되돌려 💰를 두 번 받지 않게) · 잘못 읽기 횟수는 종류마다 큰 쪽(늘어나기만)
    out.korDone = mergeDone(cur.korDone, rec.korDone); // 바른 날이 깨진 값을 이긴다 — 차례에 따라 달라지지 않게 (Codex 48차 #7)
    out.korMiss = mergeMiss(cur.korMiss, rec.korMiss);
    out.korQMiss = mergeQMiss(cur.korQMiss, rec.korQMiss); // 📤 물음마다 틀린 수 — 물음마다 큰 쪽(늘어나기만, v254)
    out.korReads = mergeReads(cur.korReads, rec.korReads); // 📤 읽은 기록 — (카드, 연 시각) 열쇠로 합집합 · 최근 120줄 (v258)
    out.korThrow = mergeThrows(cur.korThrow, rec.korThrow); // 🎯 국어 잡기 기회 — 세 카운터마다 max (쓴 기회를 옛 백업이 되살리지 못하게)
    // 🔤 낱말 칸 — 낱말마다 나중에 푼 쪽 · 보상 받은 날 — 날마다 큰 쪽(옛 백업이 "아직 안 받음"으로 되돌려 💰·🎯를 두 번 받지 않게)
    out.korWords = mergeWords(cur.korWords, rec.korWords);
    out.korWordDay = mergeWordDays(cur.korWordDay, rec.korWordDay);
    // 🧩 퍼즐 칸 — 한쪽이라도 ⭐면 ⭐(다른 기기의 더 나중 오답이 ⭐를 지우지 못하게, Codex 55차) · 보상 받은 날 — 날마다 큰 쪽(옛 백업이 받은 보상을 되돌리지 못하게)
    out.korPuzzle = mergePuzzles(cur.korPuzzle, rec.korPuzzle);
    out.korPuzzleDay = mergeWordDays(cur.korPuzzleDay, rec.korPuzzleDay);
    // 📦 새 국어 글 묶음 시작 날 — 묶음마다 이른 날(늦은 날이 이기면 이미 열린 글이 다시 잠긴다, v320) · 없으면 칸을 두지 않는다
    const kd = mergeDrip(cur.korDrip, rec.korDrip);
    if (Object.keys(kd).length) out.korDrip = kd; else delete out.korDrip;
    // 🔤 이은 낱말 — 합집합(이른 날 — 옛 백업이 이은 낱말을 "아직"으로 되돌려 같은 판이 또 열리지 않게, v329)
    out.korMatch = mergeMatched(cur.korMatch, rec.korMatch);
    // 🖊️ 논술 칸 — 🧩 퍼즐과 같은 꼴(한쪽이라도 ⭐면 ⭐) · 보상 받은 날은 날마다 큰 쪽 · 잡기 기회는 세 카운터마다 max (v303)
    out.nonsul = mergePuzzles(cur.nonsul, rec.nonsul);
    out.nonsulDay = mergeWordDays(cur.nonsulDay, rec.nonsulDay);
    out.nonsulNewsDay = mergeWordDays(cur.nonsulNewsDay, rec.nonsulNewsDay); // 📰 신문 논술 보상 받은 날 — 생활 논술과 같은 꼴 · 따로 센다 (v428)
    out.nonsulThrow = mergeThrows(cur.nonsulThrow, rec.nonsulThrow);
    // 🎯 🔤·🧩·🖊️ 판 기회 기록(v422) — 늦은 날 · 같은 날 판 수 큰 쪽·받음은 어느 쪽이든 · 합친 날에 💰를 받았는데 그날 기록이 없는 쪽이 있으면 v421 이하 몫(받음 — mergeBall) · 둘 다 없으면 칸을 안 둔다
    //   📰 신문 논술(v428)도 같은 꼴 — 칸이 따로라 생활 판 기록과 섞이지 않는다
    for (const [f, days] of [['korWordBall', 'korWordDay'], ['korPuzzleBall', 'korPuzzleDay'], ['nonsulBall', 'nonsulDay'], ['nonsulNewsBall', 'nonsulNewsDay']]) {
      const mb = cur[f] || rec[f] ? mergeBall(cur[f], rec[f], cur[days], rec[days]) : null;
      if (mb) out[f] = mb; else delete out[f];
    }
    // 📝 문법 칸 — 🖊️ 논술과 같은 꼴(한쪽이라도 ⭐면 ⭐ · 보상 받은 날은 날마다 큰 쪽) · 진단 ✅는 합집합(이른 날) ·
    //   오개념 수는 열쇠마다 큰 쪽(늘어나기만) · 진단 날은 이른 날 · 🎁 깜짝 포켓몬은 받은 수가 큰 쪽·날은 늦은 쪽(옛 백업이 하루에 두 번 나오게 하지 않게) (v348) ·
    //   본 문제는 단원마다 최근 쪽(아래)
    out.grammar = mergePuzzles(cur.grammar, rec.grammar);
    out.grammarDay = mergeWordDays(cur.grammarDay, rec.grammarDay);
    out.grammarKnown = mergeKnown(cur.grammarKnown, rec.grammarKnown);
    out.grammarSeen = mergeSeen(latest.grammarSeen, older.grammarSeen); // 본 문제는 단원마다 최근 쪽 (🔍 Codex 152차 #4 — 옛 백업이 다 본 주기를 되살리지 않게)
    out.grammarMiss = mergeGMiss(cur.grammarMiss, rec.grammarMiss);
    out.grammarDiag = mergeDiag(cur.grammarDiag, rec.grammarDiag);
    out.grammarGift = mergeGift(cur.grammarGift, rec.grammarGift);
    out.grammarVideo = mergeVideoSeen(cur.grammarVideo, rec.grammarVideo); // 🎬 낸 영상 문제 — 문제마다 늦은 날(같은 날이면 틀림) (v350)
    // 🔤 철자 노트 진도 — 낱말마다 나중에 푼 쪽(국어 낱말 칸과 같은 꼴) · 쪽지 💰 받은 날은 날마다 큰 쪽(옛 백업이 그날 💰를 또 주지 않게) (v356)
    out.spell = mergeWords(cur.spell, rec.spell);
    out.spellDay = mergeWordDays(cur.spellDay, rec.spellDay);
    out.spellSeen = mergeSpellSeen(cur.spellSeen, rec.spellSeen); // 마지막으로 풀 때 본 틀린 수 — 큰 쪽(옛 백업이 졸업한 낱말을 노트로 되살리지 않게 · Codex 161차 #3)
    out.letters = mergeLetters(cur.letters, rec.letters); // 📮 보낸 답장은 id로 합집합 · 답장 붙은 쪽 · 첫 날은 이른 쪽 · 🌟 날은 늦은 쪽 (v351)
    out.zyg = mergeZyg(cur.zyg, rec.zyg); // 🟢 찾은 열쇠(날:과목) 합집합 — 따로 진행한 두 사본의 셀이 모두 남는다 · 코어는 이른 쪽 · 고른 모습은 나중에 바꾼 쪽 (v352)
    out.korWrites =mergeWrites(cur.korWrites, rec.korWrites); // ✍️ 글은 (카드, at)로 합집합 · 답장 붙은 쪽이 이김 · 보상 한도는 큰 쪽(옛 백업이 받은 보상을 되살리지 못하게)
    // 💡 내 이유 ✅ 🎯 — 두 사본이 서로 다른 주제로 받은 🎯가 카운터 max로 줄지 않게, 합친 장부의 ✅ 카드 수에 맞춘다 (v355 · 🔍 Codex 160차 #1)
    out.nonsulThrow = reasonThrowsFix(out.nonsulThrow, cur.korWrites, rec.korWrites, out.korWrites);
    // 💰 5일장에서 판 기록 — 장날·열쇠마다 합집합 (장날 한도를 옛 백업이 되돌리지 않게, 📊에 판 것이 남게)
    out.sales = mergeSales(cur.sales, rec.sales);
    if (cur.miles || rec.miles) out.miles = mergeMiles(cur.miles, rec.miles); // 💳 하루 한도도 (v495)
    // 🚀 끝난 로켓단 배틀 — 합집합(옛 백업이 끝난 배틀을 "진행 중"으로 되살려 두 번 빼앗거나 두 번 보상하지 않게).
    //    진행 중인 배틀은 최근 쪽(없으면 다른 쪽) — 끝난 목록에 있으면 비운다
    out.rocketDone = mergeRocketDone(cur.rocketDone, rec.rocketDone);
    // ⏱ 과목마다 마지막 등장 시각은 늦은 쪽 — 옛 백업이 20분 간격을 되돌리지 않게
    out.rocketLast = {};
    for (const src of [cur.rocketLast, rec.rocketLast]) for (const k of Object.keys(src || {})) out.rocketLast[k] = Math.max(Number(out.rocketLast[k]) || 0, Number(src[k]) || 0);
    const rc = latest.rocketCur || older.rocketCur || null;
    out.rocketCur = rc && !out.rocketDone[rc.id] ? copyRocketCur(rc) : null;
    // 🏠 진우네 집 — 놓은 자리는 가구(가방)와 같은 쪽(최근에 저장된 쪽)을 따른다. 처음 집 선물을 받았다는 표시는 OR
    //    (옛 백업이 "아직 안 받음"으로 되돌려 🛏️를 또 받지 않게) · 놓을 때 붙는 번호는 큰 쪽.
    //    가진 수보다 많이 놓인 것·겹침은 읽을 때 house.houseOf가 고친다 (병합은 입력을 그대로 옮기기만)
    //    집이 객체가 아니면(깨진 백업의 글자·수·배열) 없는 것으로 본다 — 합치기가 멈추지 않게 (Codex 45차 #2)
    const okHouse = (h) => (h && typeof h === 'object' && !Array.isArray(h) ? h : null);
    const lh = okHouse(latest.house); const oh = okHouse(older.house);
    const hs = lh || oh;
    if (hs) {
      out.house = copyHouse(hs);
      out.house.started = !!((lh && lh.started) || (oh && oh.started));
      out.house.seq = Math.max(Number(lh && lh.seq) || 0, Number(oh && oh.seq) || 0); // 깨진 큰 번호는 읽을 때 house.houseOf가 다시 매긴다
    } else delete out.house;
    // 🧑 진우 캐릭터 — 만들었나·첫 선물은 OR(옛 백업이 "아직"으로 되돌려 🎁를 또 받지 않게) · 모습·이름·선 자리는 바꾼 시각이 나중인 쪽
    //    (산 옷은 위 가방과 같은 쪽 — 안 가진 옷을 입은 모습이 이겨도 읽을 때 avatar.avatarOf가 벗긴다) · 깨진 쪽은 없는 것으로
    const av = mergeAvatar(cur.avatar, rec.avatar);
    if (av) out.avatar = av; else delete out.avatar;
    // 🎮 일상 행동 — 기기마다 💗를 받은 날·포켓몬마다 💗는 칸마다 큰 쪽(합쳐도 늘어나지 않고, 옛 백업이 날을 되돌려 또 받지 않게) · 깨진 쪽은 없는 것으로
    const hp = mergePlay(cur.homePlay, rec.homePlay);
    if (hp) out.homePlay = hp; else delete out.homePlay;
    // 📸 액자 사진(v384) — 사진은 합집합 · 뺀 사진도 합집합(옛 백업이 뺀 사진을 되살리지 않게) · 액자 칸은 바꾼 때가 나중인 쪽 · 깨진 쪽은 없는 것으로
    const ph = mergePhotos(cur.homePhotos, rec.homePhotos);
    if (ph) out.homePhotos = ph; else delete out.homePhotos;
    // 🐾 손님 포켓몬(v385) — 마지막으로 온 날·💗를 준 날은 큰 쪽(옛 백업이 또 오게·또 받게 하지 않게) · 손님은 늦은 날 쪽(같은 날이면 먼저 온 쪽) · 깨진 쪽은 없는 것으로
    const gu = mergeGuest(cur.homeGuest, rec.homeGuest);
    if (gu) out.homeGuest = gu; else delete out.homeGuest;
    // 🍳 요리(v452) — 요리책·좋아하는 맛을 안 포켓몬은 합집합(이른 날 — 옛 백업이 만든 요리를 지우지 않게) · 💗 받은 날은 큰 쪽(옛 백업으로 그날 또 받지 않게) · 깨진 쪽은 없는 것으로
    const ck = mergeCook(cur.cook, rec.cook);
    if (ck) out.cook = ck; else delete out.cook;
    // 🎂 생일 파티(v453) — 본 때는 이른 쪽 · 고른 선물은 먼저 고른 쪽(옛 백업이 고른 것을 지워 또 고르지 않게) · 🎈 준 것은 준 쪽 · 깨진 쪽은 없는 것으로
    const bd = mergeBday(cur.bday, rec.bday);
    if (bd) out.bday = bd; else delete out.bday;
    // 🏆 명예의 전당(v490) — 본 때·기념사진은 이른 쪽 · 고른 친구는 먼저 고른 쪽 · 💰 받은 것은 받은 쪽(옛 백업이 지워 또 받지 않게) · 깨진 쪽은 없는 것으로
    const hl = mergeHall(cur.hall, rec.hall);
    if (hl) out.hall = hl; else delete out.hall;
    // 💰는 최근 쪽을 통째로 쓰는데 받은 표시는 합쳐진다 — 표시만 남고 1,000이 사라지지 않게 최근 쪽이 못 받은 기록이면 더한다 (Codex 370차)
    if (hl && hl.coin && !hallOf(latest.hall).coin) out.coins += HALL_COINS;
    // 🏝️ 섬 탐험(v456) — 조개·동굴·일·가 본 자리는 합집합(이른 날 — 옛 백업이 주운 조개를 지워 또 줍지 않게) · ❤️/💪 고른 것은 차례마다 먼저 고른 쪽 ·
    //    동료·마지막 자리는 바꾼 때가 늦은 쪽 · 깨진 쪽은 없는 것으로
    const il = mergeIsle(cur.isle, rec.isle);
    if (il) out.isle = il; else delete out.isle;
    // ❄️🌧️ 날씨 이벤트(v462) — 이벤트 날은 합집합(같은 날 다른 날씨면 눈) · 받은 옷 벌 수는 큰 쪽(옛 백업이 받은 옷을 되돌려 또 받지 않게) · 둘 다 없으면 없는 것으로
    const wxm = mergeWx(cur.wx, rec.wx);
    if (wxm) out.wx = wxm; else delete out.wx;
    // 🏦 포켓몬 증권시장(v319) — 코인과 같은 쪽(최근에 저장된 쪽)에서만 통째로: 주문에 묶은 코인·판 코인과 가진 주식이 갈라지지 않게 ·
    //    최근 쪽에 없거나 깨졌으면(객체가 아닌 값) 시장도 없는 것으로 — 옛 쪽 시장을 붙이면 묶인 코인이 복제됐다
    //    (옛 쪽 💰888 + 묶음 112 · 최근 쪽 💰1,000 → 합친 뒤 취소하면 💰1,112 — 🔍 Codex 125차 #1) · 읽을 때 stock.stockOf가 칸마다 다시 고친다
    const sk = latest.stock;
    if (sk && typeof sk === 'object' && !Array.isArray(sk)) out.stock = copyStock(sk); else delete out.stock;
    // 🎒 포켓몬 대여행(v341) — 끝난 주는 합집합(옛 백업이 끝난 여행을 되살려 두 번 받거나 잃지 않게) · 지금 여행은 코인·가방과 같은 쪽(최근 쪽, 없으면 다른 쪽)
    const jr = mergeJourney(latest.journey, older.journey);
    if (jr) { out.journey = jr; healMoveHouse(out); } else delete out.journey;
    // 🎣 학습 낚시터(v366) — 도감은 종마다 큰 쪽(처음 잡은 날은 이른 쪽) · 그날 받은 💰는 늦은 날 쪽, 같은 날이면 큰 쪽(옛 백업으로 하루 한도를 되살리지 않게)
    const lk = mergeLake(cur.fishing, rec.fishing);
    if (lk) out.fishing = lk; else delete out.fishing;
    // 🐠 진우 아쿠아리움(v399) — 놓은 자리는 바꾼 시각이 늦은 쪽 · 단계·장식은 위 가방과 같은 쪽(돈과 물건이 어긋나지 않게) · 안 가진 것은 읽을 때 aquaOf가 뺀다
    const aq = mergeAqua(cur.aquarium, rec.aquarium);
    if (aq) out.aquarium = aq; else delete out.aquarium;
    // 🎟️ 손님 맞이(v401) — 날마다 맞이한 무리·받은 💰는 큰 쪽(옛 백업으로 그날 한도를 다시 열지 못하게) · 고른 물고기는 칸마다 큰 쪽 · 장부는 합집합
    const at = mergeTour(cur.aquaTour, rec.aquaTour);
    if (at) out.aquaTour = at; else delete out.aquaTour;
    // 🎹 음악(v402) — 날마다 💰 받은 수·음표 칸은 큰 쪽(옛 백업으로 그날 한도를 다시 열지 못하게) · 모든 음표 칸은 큰 쪽 · 연습 기록은 합집합
    const pn = mergePiano(cur.piano, rec.piano);
    if (pn) out.piano = pn; else delete out.piano;
    // 🎬 영어 영상 시험(v430) — 영상마다 칸마다 큰 쪽(옛 백업으로 받은 칸을 되돌려 💰·🎯를 다시 받지 못하게 · 넘은 단계가 다시 잠기지 않게) · 처음 넘은 날은 이른 날 ·
    //   🎯 영어 잡기 장부는 세 카운터마다 max(쓴 기회를 옛 백업이 되살리지 못하게) · 깨진 값은 없는 것 · 둘 다 비면 칸을 두지 않는다
    const et = mergeEnTest(cur.enTest, rec.enTest);
    if (et) out.enTest = et; else delete out.enTest;
    // 🎬 영화 감상문(v485) — 다 쓴 쪽이 이긴다(옛 백업으로 💰·🔶를 또 받지 못하게)
    const fm = mergeFilm(cur.film, rec.film);
    if (fm) out.film = fm; else delete out.film;
    const eb = mergeEnThrow(cur.enThrow, rec.enThrow);
    if (eb) out.enThrow = eb; else delete out.enThrow;
  }
  return out;
}

/**
 * ★ 병합이 지켜 주는 범위 (Codex 10차 #3):
 *   이 병합은 **같은 줄기**를 합치는 것이다 — 한 기기의 두 창, 또는 옛 백업을 그 후손 기기에 되돌리는 경우.
 *   그때는 단조 카운터(throws·evo·stonesSpent·tot)와 max/OR 규칙으로 답이 맞는다.
 *   **갈라진 줄기**(같은 백업을 두 기기에 넣고 각자 다르게 진화시킨 뒤 둘을 합치는 것)는 범위 밖이다:
 *   이브이 한 마리가 샤미드와 쥬피썬더 둘로 늘어난다 · 🍬 같은 판매 차례를 한쪽은 사탕, 한쪽은 코인으로 받으면 한 마리로 둘 다 남는다
 *   (Codex 84차 — 판 수·사탕은 max, 코인은 최근 쪽). 고치려면 조작마다 고유 id가 필요한데,
 *   집에서 태블릿 하나로 쓰는 앱에는 과한 구조다. 백업은 "한 기기의 안전망"으로만 쓴다.
 */
/** 기록 가져오기 (mergeStatRecord 규칙으로 병합). 반환: 처리한 레코드 수 */
export async function importStats(data) {
  if (!data || data.app !== 'shincoach') throw new Error('신코치 기록 파일이 아니에요');
  const db = await openDb();
  const tx = db.transaction([...STAT_STORES, 'items'], 'readwrite');
  let n = 0;
  for (const name of STAT_STORES) {
    const store = tx.objectStore(name);
    for (const rec of data[name] || []) {
      if (!rec || rec[store.keyPath] === undefined) continue;
      const cur = await promisify(store.get(rec[store.keyPath]));
      store.put(mergeStatRecord(name, cur, rec));
      n++;
    }
  }
  // 🚫 "복습에 쓰기"는 **부모가 고른 값**이라 되돌릴 때 같이 온다 (영상 자체는 복원하지 않는다 — 파일이 없다).
  // 기기를 옮기면 같은 영상도 id가 새로 생기므로 **제목으로도** 찾는다 (Codex 9차 #8)
  const flags = (data.items || []).filter((it) => it && typeof it.noReview === 'boolean');
  if (flags.length) {
    const store = tx.objectStore('items');
    const all = await promisify(store.getAll());
    for (const want of flags) {
      const hit = all.find((it) => String(it.id) === String(want.id))
        || all.find((it) => String(it.title || '') === String(want.title || '') && want.title);
      if (!hit || hit.noReview === want.noReview) continue;
      store.put({ ...hit, noReview: want.noReview, updatedAt: Date.now() });
      n++;
    }
  }
  // 👻 이 기기에 없는 영상의 자리를 적어 둔다 — 같은 영상 파일을 다시 넣으면 그 id로 들어가 문장 기록이 이어진다 (v361 · 열쇠만 읽는다)
  const ghostIn = (data.items || []).filter((it) => it && typeof it.id === 'string');
  const haveIds = ghostIn.length ? await promisify(tx.objectStore('items').getAllKeys()) : [];
  await txDone(tx);
  if (ghostIn.length) writeGhosts(addGhosts(readGhosts(), ghostIn, haveIds));
  return n;
}
