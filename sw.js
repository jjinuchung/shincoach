// 서비스워커: 앱 셸(HTML/CSS/JS/아이콘)을 버전별로 통째로 캐시 → 오프라인 실행 + 홈 화면 설치
// ★ 코드를 수정해 배포할 때마다 CACHE_VERSION을 올릴 것 (안 올리면 기기에 예전 코드가 남음)
// 전략: 앱 셸은 cache-first (한 버전의 파일이 항상 함께 제공되어 새 HTML + 옛 JS 섞임 방지)
const CACHE_VERSION = 'v498';
const CACHE_PREFIX = 'shincoach-';
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/home.js',
  './js/season.js', // ❄️🎄 계절 꾸미기 — 홈 화면만 (v461)
  './js/wx.js', // ❄️🌧️ 날씨 이벤트 규칙 (v462)
  './js/wxview.js', // ❄️🌧️ 날씨 이벤트 화면 — 홈 띠·퍼즐 창·옷 받기 (v462)
  './js/korean.js',
  './js/korstep.js',
  './js/koreanview.js',
  './js/throwhold.js',
  './js/korwords.js',
  './js/korunits.js',
  './js/kordrip.js', // 📦 새 국어 글 하루 두 편 (v320)
  './js/korwrite.js',
  './js/korwriteview.js',
  './js/kortabs.js',
  './js/korpuzzle.js',
  './js/korpuzzleview.js',
  './js/speakko.js',
  './js/korlisten.js',
  './js/korlistenview.js',
  './js/korreport.js', // 📤 국어 기록 요약 (v254 — upload.js가 부른다)
  './js/news.js', // 📰 신문 칸 — 받기·사본 (v428 · 기사 글은 비공개 저장소에만 — 셸에는 코드만)
  './js/newsview.js', // 📰 국어 화면의 신문 탭·기사 조각 (v428)
  './coach/korean/reading.json',
  './coach/korean/words.json',
  './coach/korean/units.json',
  './coach/korean/puzzles.json',
  './js/nonsul.js', // 🖊️ 논술 (v303)
  './js/nonsulview.js',
  './js/nonsulwriteview.js', // ✍️ 논술 짧은 글 (v304)
  './js/grammar.js', // 📝 영어 문법 (v348) → 영상 사이 📝 문법 쪽지 (v349)
  './js/grammarnote.js',
  './js/grammarvideo.js', // 🎬 영상 문장 문제 (v350 — 원고는 비공개 저장소에서 받는다)
  './js/entest.js', // 🎬 영어 영상 시험 규칙 (v430 — 순수)
  './js/entestsync.js', // 🎬 영어 영상 시험 원고 받기·사본 (v430 · 문제 원고는 비공개 저장소에만 — 셸에는 코드만)
  './js/film.js', // 🎬 영화 감상문 규칙 (v485 — 순수)
  './js/filmview.js', // 🎬 영화 감상문·내 영화관 화면 (v485)
  './js/entestview.js', // 📝 영어 영상 시험 창 · 🎯 영어 포켓몬 잡기 (v430)
  './js/spell.js', // 🔤 진우 철자 노트 규칙 (v356)
  './js/spellnote.js', // 🔤 철자 쪽지 창 — 낱말은 비공개 저장소 essay/fixes.json의 spell 칸에서 받는다 (v356)
  './js/letters.js', // 📮 포켓몬 편지 규칙 (v351)
  './js/lettersview.js', // 📮 포켓몬 편지 화면 (v351)
  './js/zygarde.js', // 🟢 지가르데 셀 규칙 (v352)
  './js/zygview.js', // 🟢 지가르데 셀 — 끝 화면 구석 (v352)
  './coach/english/grammar.json',
  './coach/english/letters.json', // 📮 편지 원고 30통 (v351 — 공개 · 진우 기록 아님)
  './js/korbattle.js', // ⚔️ 국어·논술 배틀 (v325)
  './js/korbattleview.js',
  './js/korxp.js', // ⚡ 국어·논술 경험치 · 🚀 로켓단 · 📣 응원 (v327)
  './js/korrocket.js',
  './js/korcheer.js',
  './js/korday.js', // 🔥 국어·논술 연속 학습 · ✨ 오늘의 보너스 · 🔤 낱말 이어 주기 (v329)
  './js/kormatch.js',
  './js/kordayview.js',
  './js/battlefx.js', // 🐸 기술 그림 — 비공개 저장소에서 받아 둔 장면 (v306)
  './js/ramenlist.js', // 🍜 라면 목록 고쳐 읽기 (v467 — 이름·봉지 그림은 비공개 저장소에서 받아 둔다)
  './js/lakefriend.js', // 🧸 낚시터 친구 (v482)
  './js/mythart.js', // 🔮 신비한 생물 그림 (v484)
  './img/fx/momhand.webp', // ✋ 엄마 손바닥 (v495)
  './img/myth/nessie.webp',
  './img/myth/spino.webp',
  './img/myth/sinji.webp',
  './img/myth/megal.webp',
  './js/ramen.js', // 🍜 라면 목록·봉지 받기 (v467)
  './js/cooksong.js', // 🍳🎵 주방 음악 곡·소리 (v468)
  './js/cookbgm.js', // 🍳🎵 주방 음악 틀고 멈추기 (v468)
  './js/cookq.js', // 📝 요리 중 학습 문제 규칙 (v469)
  './js/cookquiz.js', // 📝 요리 중 학습 문제 📋 주문서 (v469)
  './js/cookeat.js', // 😋 먹기 — 꼴·자국·도구 (v470)
  './js/minigame.js', // 🎮 게임기 미니 게임 — 판 규칙 · 게임기 화면 · 🕳️ 디그다 잡기 (v307)
  './js/gameview.js',
  './js/gamedig.js',
  './js/gamerun.js', // 🏃 파트너 달리기 · 👤 그림자 포켓몬 (v308)
  './js/gameshadow.js',
  './js/gamepair.js', // 🃏 포켓몬 짝 맞추기 · 🍓 나무열매 받기 (v309)
  './js/gameberry.js',
  './js/gameballoon.js', // 🎈 로켓단 열기구 (v310)
  './js/gametower.js', // 🗼 몬스터볼 탑 쌓기 (v311)
  './js/gametug.js', // 🤼 아빠랑 줄다리기 (v312)
  './js/gameadv.js', // 🗺️ 파트너 대모험 (v333)
  './js/gamejig.js', // 🖼️ 포켓몬 그림 맞추기 (v339)
  './js/gamethrow.js', // 🎯 몬스터볼 던지기 (v344)
  './js/gamefish.js', // 🎣 잉어킹 낚시 (v344)
  './js/fishing.js', // 🎣 학습 낚시터 규칙 (v366)
  './js/fishart.js', // 🎣 학습 낚시터 그림 (v366)
  './js/fishview.js', // 🎣 학습 낚시터 화면 (v366)
  './js/lakeview.js', // 🎣 학습 낚시터 홈 띠·앱 잇기 (v366)
  './js/fishmath.js', // 🐟 물고기 수학 (v367)
  './js/shipyard.js', // 🚢 조선소 — 규칙 · 배 이야기 수학 · 그림 · 화면 (v498)
  './js/shipmath.js',
  './js/shipart.js',
  './js/yardview.js',
  './js/lakelevel.js', // 🐋 학습 낚시터 난이도 — 과목별 2·3단계 꼴 (v378)
  './js/lakehelp.js', // 🤝 낚시터 수학 같이 풀기 — 차례·풀이 빈칸 (v486)
  './js/lakepad.js', // ✍️ 학습 낚시터 수학 직접 쓰기 — 숫자판 꼴·채점 (v418)
  './js/gamesort.js', // 🔀 타입 나누기 (v345)
  './js/gamediff.js', // 🔍 우리 집 다른 그림 찾기 (v345)
  './js/gamesimon.js', // 🧠 포켓몬 따라 하기 (v346)
  './js/gamessok.js', // 🌀 쏙쏙! 파트너 모험 (v373)
  './js/ssokworld.js', // 🌀 쏙쏙 여섯 땅 — 땅 표·진행 (v440)
  './js/gameday.js', // 🎮 게임별 판 수 · 게임기 장면 말 (v444)
  './js/ztera.js', // ⚡ Z기술 표 · ⚔️ 배틀 하루 칸 (v445 · Z 판)
  './js/tera.js', // 💎 테라스탈 규칙 (v445 · 테라 판)
  './js/gamesong.js', // 🎵 게임 음악 — 곡·소리 (v335)
  './js/gamebgm.js', // 🎵 게임 음악 — 틀고 멈추기 (v335)
  './coach/korean/nonsul.json',
  './js/mathdraw.js',
  './js/mathgen.js',
  './js/mathneg.js',
  './js/mathask.js',
  './js/mathbonus.js',
  './js/egg.js',
  './js/hatch.js',
  './js/mathprog.js',
  './js/math.js',
  './coach/math/fraction.json',
  './coach/math/negative.json',
  './coach/math/mixed.json',
  './coach/math/decimal.json',
  './coach/math/ratio.json',
  './coach/math/factor.json',
  './coach/math/correspond.json',
  './coach/math/area.json',
  './coach/math/shape.json',
  './coach/math/data.json',
  './coach/math/pokemath.json', // 🐾 포켓몬 키·몸무게 (v364 — PokeAPI 도감 숫자)
  './coach/math/range.json',
  './coach/math/sym.json',
  './coach/math/circle.json',
  './coach/math/cuboid.json',
  './coach/math/solid.json',
  './coach/math/expr.json',
  './coach/math/equation.json',
  './coach/math/coord.json',
  './coach/math/space.json',
  './coach/math/fracdiv.json',
  './coach/math/fracmul.json',
  './coach/math/fracadd.json',
  './coach/math/decmul.json',
  './coach/math/decdiv.json',
  './coach/math/bignum.json',
  './coach/math/angle.json',
  './coach/math/muldiv.json',
  './coach/math/move.json',
  './coach/math/challenge.json',
  './coach/math/detective.json', // 🕵️ 나옹의 숙제 원고 (v299)
  './js/db.js',
  './js/srt.js',
  './js/sami.js',
  './js/library.js',
  './js/player.js',
  './js/vocab.js',
  './js/diag.js',
  './js/speak.js',
  './js/track.js',
  './js/unlock.js',
  './js/stats.js',
  './js/puzzle.js',
  './js/match.js',
  './js/importfiles.js',
  './js/sprite.js',
  './js/pokemon.js',
  './js/xp.js',
  './js/house.js', // 🏠 진우네 집 규칙 (2026-10-10)
  './js/houseview.js', // 🏠 진우네 집 방 화면
  './js/housescene.js', // 🛑 블랙박스 「집 안 어디였나」 한 줄 (v451)
  './js/rest.js', // 💊 회복 캡슐 규칙 (2026-10-10)
  './js/avatar.js', // 🧑 진우 캐릭터 규칙 (2026-10-17)
  './js/avatarart.js', // 🧑 진우 캐릭터 그림 (SVG)
  './js/avatarview.js', // 🪞 옷장 탭
  './js/homeplay.js', // 🎮 일상 행동 규칙 (💗 사이좋음)
  './js/playart.js', // 🎮 장면 그림
  './js/photo.js', // 📸 액자 사진 규칙 (v384)
  './js/photoview.js', // 📸 📷 앨범 · 🔍 크게 보기 (v384)
  './js/guest.js', // 🐾 손님 포켓몬 규칙 (v385)
  './js/playshow.js', // 🎮 장면 차례
  './js/furnart.js', // 🖍️ 코드로 그린 가구 그림 (③ 가구 더하기)
  './js/stairart.js', // 🪜 계단 그림·자리 (v435)
  './js/stairview.js', // 🪜 계단 오르내리기 연출 (v435)
  './js/food.js', // 🧊 냉장고 음식 자료 (v436)
  './js/fridgeview.js', // 🧊 냉장고 화면 (v436)
  './js/cook.js', // 🍳 주방 요리 자료·규칙 (v452)
  './js/cookview.js', // 🍳 주방 화면 (v452)
  // 🍳 요리 그림 (v465 — 아버님 계정 Codex 그림 만들기 · 상표·글자 없음 · 요리 320px · 양념 160px webp · 약 1.1 MB) — 주방을 끊긴 데서 열어도 보이게 미리 받는다
  './img/cook/strawmilk.webp',
  './img/cook/bananamilk.webp',
  './img/cook/fruitsalad.webp',
  './img/cook/vegsalad.webp',
  './img/cook/hwachae.webp',
  './img/cook/orangeade.webp',
  './img/cook/shake.webp',
  './img/cook/friedegg.webp',
  './img/cook/omelet.webp',
  './img/cook/tomegg.webp',
  './img/cook/frenchtoast.webp',
  './img/cook/cheesetoast.webp',
  './img/cook/eggrice.webp',
  './img/cook/yakionigiri.webp',
  './img/cook/gunmandu.webp',
  './img/cook/grillfish.webp',
  './img/cook/steak.webp',
  './img/cook/pancake.webp',
  './img/cook/shrimpbutter.webp',
  './img/cook/hotpizza.webp',
  './img/cook/boiledegg.webp',
  './img/cook/manduguk.webp',
  './img/cook/eggjjim.webp',
  './img/cook/chickenjorim.webp',
  './img/cook/broccoli.webp',
  './img/cook/grapejelly.webp',
  './img/cook/strawbar.webp',
  './img/cook/orangebar.webp',
  './img/cook/melonbar.webp',
  './img/cook/milkbingsu.webp',
  './img/cook/chocomilk.webp',
  './img/cook/lemonade.webp',
  './img/cook/bibimbap.webp',
  './img/cook/soyeggrice.webp',
  './img/cook/omurice.webp',
  './img/cook/teriyaki.webp',
  './img/cook/spicychicken.webp',
  './img/cook/bulgogi.webp',
  './img/cook/garlicshrimp.webp',
  './img/cook/garlicbread.webp',
  './img/cook/pizzatoast.webp',
  './img/cook/curryrice.webp',
  './img/cook/chocobanana.webp',
  './img/cook/mintbar.webp',
  './img/cook/mess.webp',
  './img/cook/fish_grill.webp',
  './img/cook/fish_butter.webp',
  './img/cook/fish_braise.webp',
  './img/cook/fish_spicy.webp',
  './img/cook/fish_clear.webp',
  './img/cook/fish_sukhoe.webp',
  './img/cook/fish_stir.webp',
  './img/cook/ramen_red.webp',
  './img/cook/ramen_white.webp',
  './img/cook/ramen_jjajang.webp',
  './img/cook/ramen_fried.webp',
  './img/cook/ramen_bibim.webp',
  './img/cook/ramen_udon.webp',
  './img/cook/ramen_cream.webp',
  './img/cook/ramen_raw.webp',
  './img/cook/mix_bowl.webp',
  './img/cook/mix_pan.webp',
  './img/cook/mix_pot.webp',
  './img/cook/mix_ice.webp',
  // 😋 다 먹은 그림 (v470 — 같은 그릇·같은 자리 · 아이스바는 막대만)
  './img/cook/bananamilk_e.webp',
  './img/cook/bibimbap_e.webp',
  './img/cook/boiledegg_e.webp',
  './img/cook/broccoli_e.webp',
  './img/cook/bulgogi_e.webp',
  './img/cook/cheesetoast_e.webp',
  './img/cook/chickenjorim_e.webp',
  './img/cook/chocobanana_e.webp',
  './img/cook/chocomilk_e.webp',
  './img/cook/curryrice_e.webp',
  './img/cook/eggjjim_e.webp',
  './img/cook/eggrice_e.webp',
  './img/cook/fish_braise_e.webp',
  './img/cook/fish_butter_e.webp',
  './img/cook/fish_clear_e.webp',
  './img/cook/fish_grill_e.webp',
  './img/cook/fish_spicy_e.webp',
  './img/cook/fish_stir_e.webp',
  './img/cook/fish_sukhoe_e.webp',
  './img/cook/frenchtoast_e.webp',
  './img/cook/friedegg_e.webp',
  './img/cook/fruitsalad_e.webp',
  './img/cook/garlicbread_e.webp',
  './img/cook/garlicshrimp_e.webp',
  './img/cook/grapejelly_e.webp',
  './img/cook/grillfish_e.webp',
  './img/cook/gunmandu_e.webp',
  './img/cook/hotpizza_e.webp',
  './img/cook/hwachae_e.webp',
  './img/cook/lemonade_e.webp',
  './img/cook/manduguk_e.webp',
  './img/cook/melonbar_e.webp',
  './img/cook/mess_e.webp',
  './img/cook/milkbingsu_e.webp',
  './img/cook/mintbar_e.webp',
  './img/cook/mix_bowl_e.webp',
  './img/cook/mix_ice_e.webp',
  './img/cook/mix_pan_e.webp',
  './img/cook/mix_pot_e.webp',
  './img/cook/omelet_e.webp',
  './img/cook/omurice_e.webp',
  './img/cook/orangeade_e.webp',
  './img/cook/orangebar_e.webp',
  './img/cook/pancake_e.webp',
  './img/cook/pizzatoast_e.webp',
  './img/cook/ramen_bibim_e.webp',
  './img/cook/ramen_cream_e.webp',
  './img/cook/ramen_fried_e.webp',
  './img/cook/ramen_jjajang_e.webp',
  './img/cook/ramen_raw_e.webp',
  './img/cook/ramen_red_e.webp',
  './img/cook/ramen_udon_e.webp',
  './img/cook/ramen_white_e.webp',
  './img/cook/shake_e.webp',
  './img/cook/shrimpbutter_e.webp',
  './img/cook/soyeggrice_e.webp',
  './img/cook/spicychicken_e.webp',
  './img/cook/steak_e.webp',
  './img/cook/strawbar_e.webp',
  './img/cook/strawmilk_e.webp',
  './img/cook/teriyaki_e.webp',
  './img/cook/tomegg_e.webp',
  './img/cook/vegsalad_e.webp',
  './img/cook/yakionigiri_e.webp',
  // 🧅 라면·떡볶이 재료 · 새 요리 넷(다 먹은 그림까지) · 라면 위 고명 · 라면 냄비 손놀이 (v471)
  './img/cook/tteokbokki.webp',
  './img/cook/kimchirice.webp',
  './img/cook/eomuktang.webp',
  './img/cook/kongnamulguk.webp',
  './img/cook/tteokbokki_e.webp',
  './img/cook/kimchirice_e.webp',
  './img/cook/eomuktang_e.webp',
  './img/cook/kongnamulguk_e.webp',
  './img/cook/tp_scallion.webp',
  './img/cook/tp_onion.webp',
  './img/cook/tp_sprout.webp',
  './img/cook/tp_kimchi.webp',
  './img/cook/tp_tteok.webp',
  './img/cook/tp_fishcake.webp',
  './img/cook/tp_scallion_cut.webp',
  './img/cook/tp_onion_cut.webp',
  './img/cook/tp_kimchi_cut.webp',
  './img/cook/tp_fishcake_cut.webp',
  './img/cook/to_egg.webp',
  './img/cook/to_eggbeat.webp',
  './img/cook/to_scallion.webp',
  './img/cook/to_onion.webp',
  './img/cook/to_sprout.webp',
  './img/cook/to_kimchi.webp',
  './img/cook/to_tteok.webp',
  './img/cook/to_fishcake.webp',
  './img/cook/to_cheese.webp',
  './img/cook/to_dumpling.webp',
  './img/cook/to_shrimp.webp',
  './img/cook/rm_block.webp',
  './img/cook/rm_noodle.webp',
  './img/cook/rm_soup.webp',
  './img/cook/sp_salt.webp',
  './img/cook/sp_honey.webp',
  './img/cook/sp_garlic.webp',
  './img/cook/sp_chili.webp',
  './img/cook/sp_mint.webp',
  './img/cook/sp_curry.webp',
  './img/cook/sp_ketchup.webp',
  './img/cook/sp_mayo.webp',
  './img/cook/sp_soy.webp',
  './img/cook/sp_gochujang.webp',
  './img/cook/sp_choco.webp',
  './img/cook/sp_lemon.webp',
  './js/bday.js', // 🎂 생일 파티 규칙 (v453)
  './js/bdayview.js', // 🎂 생일 파티 화면 (v453)
  './js/hall.js', // 🏆 명예의 전당 규칙 (v490 · 순수)
  './js/hallview.js', // 🏆 명예의 전당 화면 (v490)
  './js/voicehold.js', // 🔊 말소리가 나올 때 음악을 멈출까 — 이벤트·섬·주방 음악이 함께 (v491 · 순수)
  './js/homefree.js', // 🏠 홈이 맨 위에 보이나 — 저절로 뜨는 창이 함께 본다 (v490)
  './js/fire.js', // 🔥 연속 학습 하나로 — 규칙 (v455)
  './js/fireview.js', // 🔥 연속 학습 하나로 — 칩·설명·축하·🎁 선물 (v455)
  './js/isle.js', // 🏝️ 섬 탐험 — 저장 규칙 (v456 · 순수)
  './js/isleworld.js', // 🏝️ 섬 탐험 — 땅·움직임 (v456 · 순수)
  './js/isleart.js', // 🏝️ 섬 탐험 — 그림 (v456)
  './js/islestorm.js', // 🌀 태풍 섬 — 그림 · 돌탑 괴물 와르르 (v483)
  './js/isleview.js', // 🏝️ 섬 탐험 — 홈 띠·창·동굴·등대·지도 (v456)
  './js/islesong.js', // 🎵 섬 탐험 음악 — 곡·소리·자연 소리 (v457 · 순수)
  './js/islebgm.js', // 🎵 섬 탐험 음악 — 틀고 멈추기 (v457)
  './js/homepal.js', // 🤝 홈 화면 파트너
  './js/weekly.js', // 📈 주간 흐름 (📊 부모)
  './js/familymsg.js', // 💌 한 줄 메시지 규칙·글자
  './js/familyview.js', // 💌 한 줄 메시지 받기·그리기
  './js/restshow.js', // ✨ 회복 캡슐 받기 연출
  './js/catch.js',
  './js/pokedex.js',
  './js/sfx.js',
  './js/items.js',
  './js/shop.js',
  './js/battle.js',
  './js/rocket.js', // 🚀 로켓단 습격 규칙 (2026-10-09)
  './js/rocketview.js', // 🚀 로켓단 화면·애니메이션
  './js/rocketplay.js', // 🚀 수학·영어 공통 실행
  './js/rocketquiz.js', // 🚀 영어 배틀 문제(본 단어의 뜻)
  './js/cheer.js',
  './js/evolve.js',
  './js/evolveshow.js',
  './js/mathmix.js',
  './js/mathdec.js',
  './js/mathrat.js',
  './js/mathfac.js',
  './js/mathcor.js',
  './js/matharea.js',
  './js/mathshape.js',
  './js/mathdata.js',
  './js/mathrange.js',
  './js/mathsym.js',
  './js/mathcircle.js',
  './js/mathcuboid.js',
  './js/mathsolid.js',
  './js/mathexpr.js',
  './js/mathequ.js',
  './js/mathcoord.js',
  './js/mathspace.js',
  './js/mathfdiv.js',
  './js/mathfmul.js',
  './js/mathfadd.js',
  './js/mathdmul.js',
  './js/mathddiv.js',
  './js/mathbig.js',
  './js/mathangle.js',
  './js/mathmuldiv.js',
  './js/mathmove.js',
  './js/upload.js',
  './js/usage.js',
  './js/blackbox.js', // 🛑 앱이 저절로 꺼진 때 남기기 (v292 — 📤 usage/crash-log.md)
  './js/version.js', // 🏷️ 앱 판 번호 (v314 — 📤 usage/날짜.md 머리 · sw CACHE_VERSION과 같게, check.mjs)
  './js/update.js', // 🆕 새 버전 받기 — 받는 중 % · 큰 창 [지금 바꾸기][나중에] · 30분마다 확인 (v425)
  './js/feedback.js', // 📬 피드백이 닿았나 (v314 — 📤 usage/feedback.md) · 👨‍👩‍👦 아빠 교정 차례 coachPick (v381 — player·stats도 부른다)
  './js/sounds.js', // 🎤 감탄사(소리 낱말) — 따라 말하기 확인·채점에서 뺀다 (v292)
  './js/hatmarks.js', // 🧢 지우 모자 무늬 받기 — 비공개 저장소에서 (v293)
  './js/rewardlog.js', // 🎮 보상 쪽 기록 (v278 — upload.js가 부른다)
  './js/gift.js',
  './js/fusion.js',
  './js/marketview.js',
  './js/trade.js',
  './js/sell.js',
  './js/mileage.js', // 💳 마일리지 (v495)
  './js/mileview.js',
  './js/mathpad.js',
  './js/padview.js',
  './js/drawview.js',
  './js/mathspecial.js',
  './js/review.js',
  './js/dictation.js',
  './js/essay.js',
  './js/essaytopic.js', // 💡 오늘의 글감 (v388 — 순수)
  './js/backup.js',
  './js/cloudbackup.js', // ☁️ 태블릿 자동 백업 — 하루 한 번 비공개 저장소 backup/ · 📊 되살리기 (v361)
  './js/ghosts.js', // 👻 되살린 백업의 영상 자리 — 같은 파일을 다시 넣으면 옛 id로 (v361)
  './js/bgm.js',
  './js/evsongs.js', // 🎵 이벤트 음악 열 곡 목록 (v487 — 곡 파일 audio/ev/는 셸에 안 넣는다: bgm.js가 따로 받아 새 판이 와도 그대로 둔다)
  './js/calmsong.js', // 🌿 합성 곡 (v317 — v340부터 앱은 안 틂 · 시험 듣기·되돌릴 때를 위해 남김)
  './js/calmfiles.js', // 🌿 국어·논술 배경음 = 고른 곡 파일 늘 무작위 (v340)
  './js/aquarium.js', // 🐠 진우 아쿠아리움 — 규칙 · 그림 · 화면 (v399)
  './js/aquaart.js',
  './js/aquaview.js',
  './js/aquatour.js', // 🎟️ 아쿠아리움 손님 맞이 — 규칙 · 화면 (v401)
  './js/tourview.js',
  './js/piano.js',
  './js/pianosongs.js',
  './js/pianoview.js',
  './js/pianosheet.js',
  './js/moveday.js', // 🚚 이사 대작전 — 규칙 · 화면 · 그림 (v397)
  './js/moveview.js',
  './js/movescene.js',
  './js/journey.js', // 🎒 포켓몬 대여행 — 규칙 · 화면 · 포켓몬 타입 표 · 대사창 글꼴 (v341)
  './js/journeyview.js',
  './js/jrscene.js', // 🎨 대여행 구역 그림·받침대·기술 효과 (v375)
  './js/montypes.js',
  './fonts/galmuri11.woff',
  './fonts/notomusic-sub.woff', // 🎹 음악 — 높은·낮은음자리표·쉼표·세뇨·올림·내림표만 떼어 낸 Noto Music (OFL · v402)
  './js/calm.js', // 🌿 국어·논술에서 틀고 멈추기 (v317)
  './js/stock.js', // 🏦 포켓몬 증권시장 — 규칙 (v319)
  './js/stockview.js', // 🏦 증권시장 화면 (v319)
  './js/timelimit.js',
  './js/taken.js',
  './js/parcel.js',
  './js/mathchal.js',
  './js/mathpuzzle.js', // 🧩 수학 퍼즐 규칙 (v296)
  './js/mathpuzzleview.js', // 🧩 수학 퍼즐 화면 (v296)
  './js/mathpoke.js', // 🐾 포켓몬 수학 문제 (v364)
  './js/mathpokeview.js', // 🐾 포켓몬 수학 화면 (v364)
  './js/mathjoy.js', // 🎉 수학 맞힘 손맛·문제 속 포켓몬 그림 (v473)
  './js/resumespot.js', // 📍 영상을 열 때 이어 볼 자리 (v474)
  './js/mathhome.js', // 🏠 수학 첫 화면 — ☀️ 큰 카드 말풍선 · 놀이 작은 칸 (v475)
  './js/detective.js', // 🕵️ 나옹의 숙제 규칙 (v299)
  './js/detectiveview.js', // 🕵️ 나옹의 숙제 화면 (v299)
  './js/chalview.js',
  './js/lookback.js',
  './js/lookview.js',
  './js/timeup.js',
  './vocab/basic.json',
  './vocab/words.json',
  './vocab/phrases.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
];

// 🆕 받는 중 % (v425 — update.js가 홈 띠·한쪽 딱지에) — 열린 창들에 알린다 (아직 이 판이 맡지 않은 창도)
const SHELL_AT_ONCE = 6;
const SHELL_DONE = './__shell-done__'; // 다 받은 판에만 들어가는 표시 (version.js cachedVersion과 같은 이름)
function tell(msg) {
  self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then((cs) => { for (const c of cs) c.postMessage(msg); })
    .catch(() => {});
}

self.addEventListener('install', (event) => {
  // 파일을 여섯씩 받아 하나씩 넣으며 알린다 — 하나라도 못 받으면 이 판 캐시를 지우고 설치 실패(다음 확인 때 처음부터 · 반쯤 받은 판이 남지 않게)
  // ★ 다 받아도 **기다린다**(skipWaiting 없음) — 창이 「지금 바꾸기」를 보내거나(아래 message) 창이 다 닫혀야 넘겨받는다.
  //   전엔 받자마자 넘겨받아, 돌던 옛 코드가 새 화면을 열 때 새 판 조각을 섞어 썼다 (v425)
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const total = APP_SHELL.length;
    const queue = APP_SHELL.slice();
    let done = 0;
    let told = 0;
    let failed = false; // 하나라도 못 받으면 나머지도 멈춘다 — 더 받지도·알리지도 않게 (늦은 % 알림이 「받는 중」을 다시 띄우지 않게 · Codex 228차 P2-4)
    const one = async () => {
      try {
        for (let u = queue.shift(); u && !failed; u = queue.shift()) {
          // cache: 'reload' → 브라우저 HTTP 캐시를 거치지 않고 서버의 최신 파일을 받음
          const res = await fetch(new Request(u, { cache: 'reload' }));
          if (!res.ok) throw new Error(`${u} ${res.status}`);
          if (failed) return;
          await cache.put(u, res);
          done += 1;
          if (!failed && (done === total || Date.now() - told > 200)) { told = Date.now(); tell({ type: 'sw-progress', ver: CACHE_VERSION, done, total }); }
        }
      } catch (err) {
        failed = true;
        throw err;
      }
    };
    try {
      await Promise.all(Array.from({ length: SHELL_AT_ONCE }, one));
      // 다 받음 표시 — 📤 보고의 「받아 둔 새 판」은 이것이 있는 캐시만 센다(받는 중인 판을 받아 뒀다고 적지 않게 · version.js cachedVersion · Codex 228차 P3)
      await cache.put(SHELL_DONE, new Response(CACHE_VERSION));
    } catch (err) {
      failed = true;
      await caches.delete(CACHE_NAME);
      throw err;
    }
  })());
});

// 「지금 바꾸기」(update.js) — 저장을 마친 창이 보낸다 → 기다리던 새 판이 넘겨받는다(아래 activate) → 창이 다시 켜진다
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      // 같은 origin(GitHub Pages)의 다른 앱 캐시는 건드리지 않도록 접두사로 제한
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;           // 외부 요청은 관여 안 함
  if (!url.protocol.startsWith('http')) return;         // blob: 등 (영상)은 관여 안 함
  if (url.pathname.includes('/audio/')) return;         // 🎵 곡 파일은 bgm.js가 제 저장소에 둔다 — 판마다 또 담지 않게 (v487)

  // ★ 이 판(CACHE_NAME) 캐시에서만 꺼낸다 — 모든 캐시를 뒤지면 새 판이 기다리는 동안 옛 판에 없는 파일을 새 판 캐시에서 꺼내
  //   옛 코드와 새 조각이 섞일 수 있었다 (v425 Codex 228차 P2-3)
  // 페이지 이동(주소 입력/새로고침) → 캐시된 index.html, 없으면 네트워크
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) => cache.match('./index.html')).then((hit) => hit || fetch(req))
    );
    return;
  }

  // 앱 셸 파일 → cache-first, 캐시에 없으면 네트워크에서 받아 캐시에 보관
  // 🚀 (v449) 먼저 주소 그대로 찾는다 — ignoreSearch로 찾으면 Chrome이 캐시 항목(270여 개)을 하나씩 다 훑어,
  //   모듈 207개를 여는 데 PC 헤드리스에서도 16초가 걸렸다(주소 그대로면 0.5초 · 태블릿 시작 6~8초의 큰 몫).
  //   물음표(?…)가 붙은 주소만, 그대로 못 찾았을 때 예전처럼 물음표를 떼고 한 번 더 찾는다
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => cache.match(req)
      .then((hit) => hit || (url.search ? cache.match(req, { ignoreSearch: true }) : undefined))
      .then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            event.waitUntil(cache.put(req, copy).catch(() => {}));
          }
          return res;
        });
      }))
  );
});
