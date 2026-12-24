// 앱 진입점: 화면 전환, 서비스워커 등록, 모듈 초기화
import { initLibrary, refreshList } from './library.js';
import { initPlayer, requirePin, timeLimitConf, resumeEnglishRocket, stockConf } from './player.js';
import { initStats } from './stats.js';
import { initPokedex } from './pokedex.js';
import { initHouse } from './houseview.js'; // 🏠 진우네 집 (2026-10-10)
import { noteStudyPlays } from './gameview.js'; // 🎮 게임기 미니 게임 — 판이 생겼어요 (v307)
import { initHatch } from './hatch.js';
import { initEvolveShow } from './evolveshow.js';
import { initHome, renderHome, homeStale } from './home.js';
import { initMath, renderMath, stopCheer } from './math.js';
import { initNonsul, enterNonsul } from './nonsulview.js'; // 🖊️ 논술 (v303)
import { initLetters, enterLetters, leaveLetters, refreshLetterStrip } from './lettersview.js'; // 📮 포켓몬 편지 (v351)
import { initKorean, enterKorean, leaveKorean } from './koreanview.js'; // 📚 국어 — 작품 도감 (2026-10-11) · 🎧 떠나면 소리 멈춤 (v245)
import { initMusic, enterMusic, leaveMusic } from './pianoview.js'; // 🎹 음악 (v402)
import { initCalm, enterCalm, leaveCalm } from './calm.js'; // 🌿 국어·논술 잔잔한 배경 음악 (v317)
import { stopKorCheer } from './korcheer.js'; // 📣 국어·논술 응원 포켓몬 (v327)
import { initStock, refreshStockBtn } from './stockview.js'; // 🏦 포켓몬 증권시장 (v319)
import { getDaily, syncCoachFixes } from './db.js';
import { todayKey, byeSummary, flush as flushTrack, lastFlushError } from './track.js';
import { initTimeLimit, setSubject, flushTime, isLocked, timeSaveFailed } from './timelimit.js'; // ⏳ 하루 과목별 시간 제한
import { profileReady, rocketCurrent } from './xp.js'; // 🚀 끝나지 않은 로켓단 배틀 이어 가기
import { initTimeUp, refreshChips } from './timeup.js';
import { initTaken, openTakeTool, showTakenNoticeIfAny } from './taken.js'; // 🔒 부모가 포켓몬 데려가기
import { initGiftSettings } from './gift.js'; // 🎁 선물 교환권 사진 (⚙, 이 기기에만)
import { initCalmMusicSettings } from './calmfiles.js'; // 🌿 국어·논술 배경음 곡 고르기 (⚙, 이 기기에만 · v340)
import { initParcel, showParcelIfAny, retryParcel } from './parcel.js'; // 📦 아빠의 구호품 (coach/gifts.json으로 배포)
import { autoSend } from './upload.js'; // 📤 Claude에게 기록 보내기 (비공개 저장소, 열쇠는 📊에서 — 없으면 아무것도 안 한다)
import { initUsage, setUsageView } from './usage.js'; // 🕒 앱 사용 기록 — 화면마다 머문 초·쓴 때·연 수 (📤로만, v272)
import { initBlackbox, noteBoot } from './blackbox.js'; // 🛑 앱이 저절로 꺼진 때 남기기 — 📤 usage/crash-log.md로만 (v292) · 🚀 열리는 데 걸린 시간 (v448)
import { APP_VERSION } from './version.js';
import { loadHatMarks } from './hatmarks.js'; // 🧢 받아 둔 지우 모자 무늬를 그림에 (v293)
import { loadFx, syncFx } from './battlefx.js'; // 🐸 받아 둔 기술 그림을 메모리에 · 받기 (v306)
import { loadFriends, syncFriends } from './lakefriend.js'; // 🧸 낚시터 친구 사진 (v482)
import { loadRamen, syncRamen } from './ramen.js'; // 🍜 받아 둔 라면 목록·봉지를 메모리에 · 받기 (v467)
import { initUpdate, updView } from './update.js'; // 🆕 새 버전 받기 — 받는 중 % · 큰 창 [지금 바꾸기][나중에] (v425)

const views = {
  home: document.getElementById('view-home'),
  library: document.getElementById('view-library'),
  player: document.getElementById('view-player'),
  stats: document.getElementById('view-stats'),
  pokedex: document.getElementById('view-pokedex'),
  math: document.getElementById('view-math'),
  korean: document.getElementById('view-korean'),
  nonsul: document.getElementById('view-nonsul'),
  letters: document.getElementById('view-letters'), // 📮 포켓몬 편지 (v351)
  music: document.getElementById('view-music'), // 🎹 음악 (v402)
};

/** 지금 화면이 어느 과목의 시간을 쓰는가 — 🎒 도감·📊 기록·🏠 홈은 **안 센다** (아버님 결정 2026-09-27)
 *  📚 국어는 날마다 1시간 30분 (아버님 2026-10-11) */
function subjectOfView(name) {
  if (name === 'math') return 'math';
  if (name === 'korean') return 'korean';
  if (name === 'nonsul') return 'korean'; // 🖊️ 논술은 국어 시간 안 (아버님 2026-10-20)
  if (name === 'library' || name === 'player') return 'english';
  if (name === 'letters') return 'english'; // 📮 편지는 영어 시간 안 (기본안 「추천대로」 2026-10-27)
  if (name === 'music') return 'music'; // 🎹 음악은 따로 40분 — 🎮 게임기 판을 세는 공부 시간에는 안 들어감 (아버님 2026-11-08)
  return null;
}

/** 화면 전환 (home | library | player | stats | pokedex | math | korean) */
export function showView(name) {
  for (const [key, el] of Object.entries(views)) {
    el.hidden = key !== name;
  }
  window.scrollTo(0, 0);
  setSubject(subjectOfView(name)); // ⏳ 과목이 바뀌면 그 전 과목의 초를 저장하고 시계를 옮긴다
  setUsageView(name); // 🕒 머문 초는 화면마다 (⏳와 따로 — 홈·도감·기록도 센다)
  refreshChips();
  updView(); // 🆕 받는 중·대기 중 딱지 — 홈에서는 홈 띠로 (v425)
  // 목록으로 돌아올 때마다 다시 그린다 — 🎟️ 다음 영상 조건이 방금 한 공부를 반영해야 한다
  if (name === 'library') refreshList().catch(() => {});
  // 📮 우체통 띠 — 처음 연 날을 적고(첫 편지는 그다음 날) · 기다리는 답장이 있으면 받아 온다 (v351)
  if (name === 'library') refreshLetterStrip().catch(() => {});
  if (name === 'letters') enterLetters().catch(() => {});
  else leaveLetters(); // 🔊 읽어 주던 편지 소리는 우체통에서만
  // 🏠 과목 카드도 다시 그린다 — 그 사이에 마스코트 그림을 받아 왔을 수 있다
  if (name === 'home') renderHome(showView).catch(() => {});
  // 🏦 부모가 ⚙에서 껐으면 홈의 🏦를 숨긴다 (설정을 바꾸고 돌아올 때 — v319)
  if (name === 'home') refreshStockBtn();
  // 📦 다른 창 때문에 미뤄 둔 구호품이 있으면 홈으로 돌아왔을 때 다시 (Codex 32차 #7)
  if (name === 'home') retryParcel().catch(() => {});
  // 📤 홈으로 돌아올 때(앱을 열 때 포함) 기록을 비공개 저장소로 — 10분에 한 번까지, 내용이 그대로면 안 올린다. 시작을 늦추지 않게 조금 뒤에
  if (name === 'home') setTimeout(() => { autoSend(); }, 3000);
  // ☁️ 자동 백업(v361) — ⚙에서 켠 기기만 · 하루 한 번(그날 했으면 바로 끝) · 📤보다 조금 뒤에
  if (name === 'home') setTimeout(() => { import('./cloudbackup.js').then((m) => m.autoBackup()).catch(() => {}); }, 8000);
  // 🔢 수학은 들어올 때마다 진도를 다시 읽어 그린다 (사다리·오늘 복습이 최신이어야 한다)
  if (name === 'math') renderMath().catch(() => {});
  // 📚 국어는 읽던 글이 있으면 그대로(🎒·📊에서 돌아옴), 없으면 도감을 다시 그린다(다른 창에서 받은 별)
  if (name === 'korean') enterKorean().catch(() => {});
  if (name !== 'math') stopCheer(); // ✨ 수학 응원 포켓몬은 수학 화면에서만 (나가면 걷던 것도 지운다)
  if (name !== 'korean' && name !== 'nonsul') stopKorCheer(); // 📣 국어·논술 응원 포켓몬은 그 두 화면에서만 (v327)
  if (name !== 'korean') leaveKorean(); // 🎧 듣기 카드 소리는 국어 화면에서만 (v245)
  if (name === 'nonsul') enterNonsul().catch(() => {}); // 🖊️ 논술 — 푸는 판이 있으면 이어서, 없으면 첫 화면 (v303)
  // 🌿 잔잔한 음악은 국어·논술에서만 — 둘 사이를 오가면 끊기지 않고 이어진다 (v317)
  if (name === 'korean' || name === 'nonsul') enterCalm();
  else leaveCalm();
  // 🎹 음악 — 들어오면 곡 목록(받은 곡이 있으면 다시) · 나가면 소리·연주 멈춤 (v402)
  if (name === 'music') enterMusic().catch(() => {});
  else leaveMusic();
}

/** 전체 화면 로딩 표시 (영상 열기/저장처럼 수 초 이상 걸리는 작업용) */
export function showLoading(text = '불러오는 중...') {
  document.getElementById('loading-text').textContent = text;
  document.getElementById('loading').hidden = false;
}
export function hideLoading() {
  document.getElementById('loading').hidden = true;
}

/**
 * 🚪 종료 (시작 화면 맨 아래) — 인사 화면에서 한 번 더 확인한 뒤 창을 닫는다.
 * 홈 화면에 설치한 PWA는 window.close()로 닫히지만 일반 브라우저 탭은 무시하므로,
 * 잠시 뒤에도 살아 있으면 "홈 버튼으로 나가세요" 안내로 바꾼다.
 */
function initExit() {
  const bye = document.getElementById('bye');
  const title = document.getElementById('bye-title');
  const summary = document.getElementById('bye-summary');
  const hint = document.getElementById('bye-hint');
  const quit = document.getElementById('bye-quit');
  const back = document.getElementById('bye-back');
  if (!bye) return;

  document.getElementById('btn-exit').addEventListener('click', async () => {
    summary.textContent = '';
    hint.textContent = '내일 또 만나요';
    quit.hidden = false;
    quit.disabled = false;
    back.textContent = '← 더 할래요';
    bye.hidden = false;
    try {
      const text = byeSummary(await getDaily(todayKey()));
      title.textContent = text ? '오늘도 잘했어요!' : '또 만나요!';
      summary.textContent = text || '오늘은 아직 공부 기록이 없어요';
    } catch { /* 기록을 못 읽어도 종료는 되어야 함 */ }
  });

  back.addEventListener('click', () => { bye.hidden = true; });

  quit.addEventListener('click', async () => {
    quit.disabled = true;
    hint.textContent = '저장하는 중...';
    try { await flushTrack(); } catch { /* 저장에 실패해도 종료는 막지 않음 */ }
    try { await flushTime(); } catch { /* ⏳ 모아 둔 초도 같이 */ }
    window.close();
    setTimeout(() => {
      quit.hidden = true;
      quit.disabled = false;
      back.textContent = '← 다시 학습하기';
      hint.textContent = '이제 홈 버튼으로 나가면 돼요 (기록은 저장했어요)';
    }, 500);
  });
}

/**
 * 서비스워커 등록 (PWA 오프라인/설치) + 🆕 새 버전 받기 (v425 — update.js: 받는 중 % · 다 받으면 큰 창 [지금 바꾸기][나중에] · 30분마다 확인)
 * 「지금 바꾸기」 전에 🚪 종료와 같은 저장(기록·⏳ 초·프로필)을 하고, **저장이 다 됐는지** 돌려준다 — 안 됐으면 다시 켜지 않는다
 * (저장 함수들은 실패해도 조용히 증분을 되돌려 두므로 실패 표시를 따로 본다 · Codex 228차 P2-1) · 학습 중 저절로 다시 켜지는 일은 없다
 */
function registerServiceWorker() {
  initUpdate({
    flush: async () => {
      try { await flushTrack(); } catch { /* 아래 lastFlushError로 본다 */ }
      try { await flushTime(); } catch { /* 아래 timeSaveFailed로 본다 */ }
      const xp = await import('./xp.js').catch(() => null);
      try { if (xp) await xp.flushProfile(); } catch { /* 아래 profileUnsaved로 본다 */ }
      return !lastFlushError && !timeSaveFailed() && !!xp && !xp.profileUnsaved();
    },
  }).catch(() => {});
}

/** 브라우저가 저장 데이터를 임의로 지우지 않도록 영구 저장 요청 (결과를 기다리지 않음 — 일부 기기에서 응답이 없을 수 있음) */
function requestPersistentStorage() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist()
      .then((granted) => console.log('영구 저장:', granted ? '허용' : '거부'))
      .catch(() => {});
  }
}

/** 화면 상단에 오류를 표시 (태블릿 등 개발자 도구를 못 여는 기기에서 원인 파악용) */
export function showError(message) {
  const el = document.getElementById('error-banner');
  if (!el) return;
  el.textContent = `⚠️ ${message}`;
  delete el.dataset.boot; // 🚀 (v448) 진짜 오류는 다 열려도 지우지 않는다 — 시작 감시가 띄운 안내만 지운다
  el.hidden = false;
}

/** 🚀 시작 감시(index.html)가 띄운 안내만 지운다 — 늦게라도 다 열렸으면 틀린 말이 남지 않게 · showError가 띄운 오류는 그대로 (v448) */
function hideBootBanner() {
  const el = document.getElementById('error-banner');
  if (el && el.dataset.boot) { el.hidden = true; delete el.dataset.boot; }
}

window.addEventListener('error', (e) => showError(`오류: ${e.message || e.type}`));
window.addEventListener('shincoach:dbblocked', () => showError('다른 창(또는 옛 버전 앱)이 저장소를 쓰고 있어요. 신코치 창을 모두 닫고 다시 열어 주세요'));
window.addEventListener('shincoach:dbversionchange', () => showError('새 버전이 열렸어요. 이 창은 닫고 새 창을 사용해 주세요'));
window.addEventListener('unhandledrejection', (e) => showError(`오류: ${(e.reason && e.reason.message) || e.reason}`));

async function main() {
  try { loadHatMarks(); } catch { /* 무늬가 없어도 모자는 앞판까지 그린다 */ }
  // 🏷️ 홈 제목 옆 앱 판을 첫 기다림보다 먼저 (v454 · Codex 284차 P2) — 뒤의 저장소 기다림(loadShiny·loadForms)이 멈춰도 판은 보이게
  try { updView(); } catch { /* 판 글이 없어도 시작은 계속 */ }
  // 🐸 기술 그림 — 받아 둔 것을 올리고, 앱이 자리 잡은 뒤 받기(10분에 한 번까지 · 열쇠가 없으면 묻지도 않는다)
  loadFx().catch(() => 0).then(() => setTimeout(() => { syncFx().catch(() => {}); }, 8000));
  loadFriends().catch(() => 0).then(() => setTimeout(() => { syncFriends().catch(() => {}); }, 11000));
  loadRamen().catch(() => 0).then(() => setTimeout(() => { syncRamen().catch(() => {}); }, 9000));
  // 버튼 연결을 가장 먼저 — 뒤의 어떤 단계가 실패해도 UI는 동작해야 함
  initPlayer({ showView, onTakeTool: openTakeTool });
  initStats({ showView, requirePin });
  initPokedex({ showView });
  initHouse();                // 🏠 진우네 집 — 앱 홈의 🏠 버튼
  initHatch();
  initEvolveShow();
  initHome({ showView });
  initMath({ showView });
  initKorean({ showView });  // 📚 국어 — ← 버튼 · 다시 읽으면 도감 다시 그리기
  initNonsul({ showView });  // 🖊️ 논술 — ← 버튼 (v303)
  initLetters({ showView }); // 📮 포켓몬 편지 — ← 버튼·우체통 띠 (v351)
  initMusic({ showView, requirePin });   // 🎹 음악 — ← 버튼 · ⚙ 집 피아노 연결 확인 (v402) · 「다 쳤어요」 어른 확인 비밀번호 (v417)
  initCalm();                // 🌿 국어·논술 머리줄 🎵 단추 (v317)
  initStock({ conf: stockConf }); // 🏦 홈의 🏦 — 🔒 부모 설정(켜기·투자 한도)은 player.stockConf (v319)
  initTimeUp({ requirePin }); // ⏳ 잠금 화면 — 비밀번호는 주입한다 (player.js ↔ timeup.js 고리 방지)
  initTaken({ requirePin });  // 🔒 포켓몬 데려가기 (부모) + "아빠가 데려갔어요" 알림 (아이)
  initGiftSettings();         // 🎁 ⚙ 선물 교환권 사진 (이 기기에만)
  initCalmMusicSettings();    // 🌿 ⚙ 국어·논술 배경음 곡 (이 기기에만 · v340)
  initParcel();               // 📦 아빠의 구호품 [📦 받기]
  // 📦 🔒 알림을 닫은 뒤에 구호품을 띄운다 — 두 창이 겹쳐 뜨지 않게 하나씩 (initTaken이 먼저 붙인 닫기가 먼저 돈다)
  document.getElementById('taken-ok')?.addEventListener('click', () => { setTimeout(() => { showParcelIfAny().catch(() => {}); }, 300); });
  initExit();
  // 🌈⭐ 받아둔 이로치·변신 그림을 **홈을 그리기 전에** 올린다 — 나중에 올리면 이미 그린 화면은 안 바뀐다 (Codex 8차 #3). 실패해도 계속
  try { const pk = await import('./pokemon.js'); await Promise.all([pk.loadShiny().catch(() => 0), pk.loadForms().catch(() => 0)]); } catch { /* 그림 없이 */ }
  showView('home'); // 🏠 과목 고르기부터 (영어는 카드를 눌러 들어간다)
  window.__appReady = true; // index.html의 시작 감시 타이머 해제
  hideBootBanner(); // 🚀 (v448) 늦게 열려 감시가 띄운 안내는 지운다
  noteBoot(APP_VERSION); // 🚀 (v448) 🏠 홈까지 걸린 시간 — 📤 usage/crash-log.md 맨 아래 (안에서 오류를 삼킨다)
  // 🔒 아빠가 데려간 포켓몬이 있으면 한 번 알려 준다 — 조용히 사라지면 앱이 고장 난 줄 안다
  // 📦 그다음(🔒 알림이 없으면 바로) 아빠의 구호품이 왔으면 한 번 — [📦 받기]를 눌러야 가방에
  showTakenNoticeIfAny().then((shown) => (shown ? false : showParcelIfAny())).catch(() => {});
  try {
    await initLibrary({ showView });
  } catch (err) {
    // 저장이 깨진 경우와 저장소 자체를 못 여는 경우는 아이·부모가 할 일이 다르다
    const msg = String((err && err.message) || err);
    const lost = (err && err.name === 'NotReadableError') || /missing file|irrecoverable/i.test(msg);
    showError(lost
      ? `영상 저장이 깨졌어요 — 깨진 영상을 🗑로 지우고 다시 가져와 주세요. 공부 기록·코인·포켓몬은 그대로 있어요 (${msg})`
      : `저장소를 열 수 없어요: ${msg} (시크릿 모드이거나 저장 공간이 꺼져 있을 수 있어요)`);
  }
  // 👨‍👩‍👦 배포에 실려 온 아빠 교정문 반영 (실패해도 학습에는 영향 없음)
  syncCoachFixes().catch(() => {});
  // 🛟 기록 사본 남기기 (도감·코인이 사라지는 일을 막는 마지막 보루 — 실패해도 조용히)
  import('./backup.js').then((m) => m.saveMirror()).catch(() => {});
  // 👀 다른 창(홈 화면 앱 ↔ Chrome 탭)에서 산 것·이로치로 만든 것을 이 창이 앞으로 올 때 받아들인다 (Codex 8차 #5)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { autoSend(); return; } // 📤 앱을 내릴 때도 — 홈을 거치지 않고 끄는 날이 있다
    import('./xp.js').then((x) => x.reloadProfile()).catch(() => {});
    import('./pokemon.js').then((m) => Promise.all([m.loadShiny(), m.loadForms()])).catch(() => {});
    // ☁️ 켜 둔 채 날이 바뀌어 다시 올라올 때도 (홈을 거치지 않는 날 — 그날 했으면 바로 끝)
    setTimeout(() => { import('./cloudbackup.js').then((m) => m.autoBackup()).catch(() => {}); }, 8000);
  });
  // ⏳ 하루 시간 제한 시계 — ⚙ 설정을 읽어 가고, 1초마다 칩을 갱신한다 (실패해도 학습은 계속)
  // 🎮 공부하는 동안 게임 판이 생기면 한 줄 (v307 — 1초마다 · 셈 없이)
  // ✨ 홈을 켜 둔 채 자정이 지나면(앱을 내렸다 다음 날 다시 열어도) 홈 카드를 다시 — 어제 보너스 칩이 남지 않게 (v329 🔍 Codex 133차 #3)
  const homeDayTick = () => { if (!views.home.hidden && homeStale()) renderHome(showView).catch(() => {}); };
  const timeReady = initTimeLimit({ conf: timeLimitConf, onTick: () => { refreshChips(); noteStudyPlays(); homeDayTick(); } }).catch(() => {});
  try { initUsage(); } catch { /* 🕒 사용 기록이 안 돼도 학습은 계속 */ }
  initBlackbox(); // 🛑 몇 초마다 지금 자리를 이 기기에 · 정상으로 닫히면 지움 → 다음에 켤 때 남은 것 = 저절로 꺼진 창 (안에서 오류를 삼킨다)
  // 🚀 끝나지 않은 로켓단 배틀이 있으면 그 과목 화면으로 — 수학 화면이 열리면 거기서 이어 간다 (아버님 결정 (다): 앱이 꺼져도
  //    다음에 열면 이어진다 — 도망칠 수도 억울할 수도 없게). 아직 홈에 있을 때만 · 그 과목 시간이 다 됐으면 다시 열 수 있을 때
  //    국어·논술도 (v443 · 11-26 점검) — 예전엔 수학·영어만이라, 국어·논술 로켓단 도중 앱이 꺼지면 그 화면에 다시 들어갈 때까지
  //    과목 공용 칸(rocketCur)이 남아 영어·수학 로켓단이 안 나오고 아지트 되찾기도 멈췄다 (그 화면이 열리면 korrocket.resumeKorRocketIfAny가 이어 간다)
  Promise.all([timeReady, profileReady()]).then(() => {
    const rc = rocketCurrent();
    if (!rc || views.home.hidden) return;
    if (rc.subject === 'math' && !isLocked('math')) showView('math');
    else if (rc.subject === 'en' && !isLocked('english')) resumeEnglishRocket().catch(() => {}); // 영어는 영상 없이 홈에서 바로 (저장된 단어로)
    else if (rc.subject === 'kor' && !isLocked('korean')) showView(rc.stem === 'nonsul' ? 'nonsul' : 'korean'); // 국어·논술은 시작한 화면에서 (v443)
  }).catch(() => {});
  requestPersistentStorage();
  registerServiceWorker();
}

main();
