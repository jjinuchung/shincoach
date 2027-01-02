// 🧬 포켓몬 레벨업 · 진화 (2026-09-25, 아버님: "레벨업 스톤으로 레벨업하고, 꼬부기 → 어니부기 → 거북왕 진화도")
//
// 왜: 🔷🔶 스톤은 지금까지 **사는 것**(🧭 레이더·🥚 알·🌈 이로치)에만 쓰였다. 셋을 다 사고 나면 매일 버는 스톤이 갈 곳이 없다.
//     포켓몬을 **키우는 데** 쓰이면 스톤이 계속 쓸모 있고, "오늘 수학을 해서 꼬부기를 거북왕으로" 가 된다.
//
// 아버님 결정 (2026-09-25):
//   ① 진화하면 **원작대로 변한다** — 꼬부기 한 마리가 어니부기가 된다(마릿수 이동). 도감 칸은 "잡았던 적 있음"으로 남아 수집 숫자는 안 줄어든다
//   ② 레벨업 비용은 **레벨 구간마다 스톤이 늘어난다**
//   ③ 과목이 갈리는 37쌍은 **원작대로 과목도 바뀐다** — 영어로 키운 고라파덕이 수학 골덕이 되면 그다음부터 🔷 수학스톤이 필요하다
//
// 규칙의 생김새:
//   - 레벨은 **종(種) 단위**다. 이 앱은 꾸밈·❤️HP·🌈이로치가 전부 종 단위다(꼬부기 2마리를 따로 꾸밀 수 없다) — 레벨만 개체 단위로 두면
//     그 구조를 통째로 뜯어야 한다. 대신 **진화는 잡은 마릿수를 하나 쓴다**: 꼬부기 3마리면 3번 진화할 수 있고,
//     레벨만 올려놓고 공짜로 계속 진화하는 구멍이 마릿수로 자연히 막힌다
//   - 진화해도 **레벨은 이어진다**(어니부기 쪽이 이미 더 높으면 그대로) — 진화가 성장을 되돌리면 키울 마음이 사라진다
//   - 진화 자체는 **무료**다. 값은 레벨업에서 이미 치렀다
//
// ★ 이 파일은 아무것도 import하지 않는다 (db.js가 트랜잭션 규칙에서 쓴다 — egg.js와 같은 원칙, 순환 없음).
//   그래서 "이 포켓몬이 어느 과목인가"(pokemon.subjectOf)는 부르는 쪽이 알려 준다.
// 🧬 진화표 — tools/evo_table.mjs가 PokeAPI에서 뽑은 것 (명단에 **둘 다 있는** 링크만)
// at = 앱에서 진화하는 레벨(명단에서 시작인 종 5, 한 번 진화한 종 10) · orig = 원작 조건(화면에 글로만 보여 준다)
export const EVO = {
  1: [{ to: 2, at: 5, orig: 'Lv16' }],                // 이상해씨 → 이상해풀
  2: [{ to: 3, at: 10, orig: 'Lv32' }],               // 이상해풀 → 이상해꽃
  4: [{ to: 5, at: 5, orig: 'Lv16' }],                // 파이리 → 리자드
  5: [{ to: 6, at: 10, orig: 'Lv36' }],               // 리자드 → 리자몽
  7: [{ to: 8, at: 5, orig: 'Lv16' }],                // 꼬부기 → 어니부기
  8: [{ to: 9, at: 10, orig: 'Lv36' }],               // 어니부기 → 거북왕
  10: [{ to: 11, at: 5, orig: 'Lv7' }],                // 캐터피 → 단데기
  11: [{ to: 12, at: 10, orig: 'Lv10' }],              // 단데기 → 버터플
  16: [{ to: 17, at: 5, orig: 'Lv18' }],               // 구구 → 피죤
  19: [{ to: 20, at: 5, orig: 'Lv20' }],               // 꼬렛 → 레트라
  25: [{ to: 26, at: 10, orig: '천둥의돌 사용' }],           // 피카츄 → 라이츄
  35: [{ to: 36, at: 5, orig: '달의돌 사용' }],             // 삐삐 → 픽시
  37: [{ to: 38, at: 5, orig: '불꽃의돌 사용' }],            // 식스테일 → 나인테일
  41: [{ to: 42, at: 5, orig: 'Lv22' }],               // 주뱃 → 골뱃
  42: [{ to: 169, at: 10, orig: '친하게 지내면' }],          // 골뱃 → 크로뱃
  54: [{ to: 55, at: 5, orig: 'Lv33' }],               // 고라파덕 → 골덕
  58: [{ to: 59, at: 5, orig: '불꽃의돌 사용' }],            // 가디 → 윈디
  63: [{ to: 64, at: 5, orig: 'Lv16' }],               // 캐이시 → 윤겔라
  64: [{ to: 65, at: 10, orig: '통신교환' }],              // 윤겔라 → 후딘
  66: [{ to: 67, at: 5, orig: 'Lv28' }],               // 알통몬 → 근육몬
  67: [{ to: 68, at: 10, orig: '통신교환' }],              // 근육몬 → 괴력몬
  74: [{ to: 75, at: 5, orig: 'Lv25' }],               // 꼬마돌 → 데구리
  75: [{ to: 76, at: 10, orig: '통신교환' }],              // 데구리 → 딱구리
  79: [{ to: 199, at: 5, orig: '왕의징표석을 지니고 통신교환' }],   // 야돈 → 야도킹
  92: [{ to: 93, at: 5, orig: 'Lv25' }],               // 고오스 → 고우스트
  93: [{ to: 94, at: 10, orig: '통신교환' }],              // 고우스트 → 팬텀
  95: [{ to: 208, at: 5, orig: '금속코트를 지니고 통신교환' }],    // 롱스톤 → 강철톤
  104: [{ to: 105, at: 5, orig: 'Lv28' }],              // 탕구리 → 텅구리
  123: [{ to: 212, at: 5, orig: '금속코트를 지니고 통신교환' }],    // 스라크 → 핫삼
  129: [{ to: 130, at: 5, orig: 'Lv20' }],              // 잉어킹 → 갸라도스
  133: [{ to: 134, at: 5, orig: '물의돌 사용' }, { to: 135, at: 5, orig: '천둥의돌 사용' }, { to: 136, at: 5, orig: '불꽃의돌 사용' }, { to: 196, at: 5, orig: '낮에 친하게 지내면' }, { to: 197, at: 5, orig: '밤에 친하게 지내면' }, { to: 470, at: 5, orig: '이끼바위 근처에서 레벨업' }, { to: 471, at: 5, orig: '얼음바위 근처에서 레벨업' }, { to: 700, at: 5, orig: '페어리 기술을 배우고 친하게 지내면' }], // 이브이 → 샤미드·쥬피썬더·부스터·에브이·블래키·리피아·글레이시아·님피아
  147: [{ to: 148, at: 5, orig: 'Lv30' }],              // 미뇽 → 신뇽
  148: [{ to: 149, at: 10, orig: 'Lv55' }],             // 신뇽 → 망나뇽
  155: [{ to: 156, at: 5, orig: 'Lv14' }],              // 브케인 → 마그케인
  156: [{ to: 157, at: 10, orig: 'Lv36' }],             // 마그케인 → 블레이범
  158: [{ to: 159, at: 5, orig: 'Lv18' }],              // 리아코 → 엘리게이
  159: [{ to: 160, at: 10, orig: 'Lv30' }],             // 엘리게이 → 장크로다일
  172: [{ to: 25, at: 5, orig: '친하게 지내면' }],            // 피츄 → 피카츄
  175: [{ to: 176, at: 5, orig: '친하게 지내면' }],           // 토게피 → 토게틱
  176: [{ to: 468, at: 10, orig: '빛의돌 사용' }],           // 토게틱 → 토게키스
  179: [{ to: 180, at: 5, orig: 'Lv15' }],              // 메리프 → 보송송
  180: [{ to: 181, at: 10, orig: 'Lv30' }],             // 보송송 → 전룡
  183: [{ to: 184, at: 5, orig: 'Lv18' }],              // 마릴 → 마릴리
  228: [{ to: 229, at: 5, orig: 'Lv24' }],              // 델빌 → 헬가
  246: [{ to: 247, at: 5, orig: 'Lv30' }],              // 애버라스 → 데기라스
  247: [{ to: 248, at: 10, orig: 'Lv55' }],             // 데기라스 → 마기라스
  252: [{ to: 253, at: 5, orig: 'Lv16' }],              // 나무지기 → 나무돌이
  253: [{ to: 254, at: 10, orig: 'Lv36' }],             // 나무돌이 → 나무킹
  255: [{ to: 256, at: 5, orig: 'Lv16' }],              // 아차모 → 영치코
  256: [{ to: 257, at: 10, orig: 'Lv36' }],             // 영치코 → 번치코
  258: [{ to: 259, at: 5, orig: 'Lv16' }],              // 물짱이 → 늪짱이
  259: [{ to: 260, at: 10, orig: 'Lv36' }],             // 늪짱이 → 대짱이
  261: [{ to: 262, at: 5, orig: 'Lv18' }],              // 포챠나 → 그라에나
  280: [{ to: 281, at: 5, orig: 'Lv20' }],              // 랄토스 → 킬리아
  281: [{ to: 282, at: 10, orig: 'Lv30' }],             // 킬리아 → 가디안
  304: [{ to: 305, at: 5, orig: 'Lv32' }],              // 가보리 → 갱도라
  305: [{ to: 306, at: 10, orig: 'Lv42' }],             // 갱도라 → 보스로라
  328: [{ to: 329, at: 5, orig: 'Lv35' }],              // 톱치 → 비브라바
  329: [{ to: 330, at: 10, orig: 'Lv45' }],             // 비브라바 → 플라이곤
  371: [{ to: 372, at: 5, orig: 'Lv30' }],              // 아공이 → 쉘곤
  372: [{ to: 373, at: 10, orig: 'Lv50' }],             // 쉘곤 → 보만다
  375: [{ to: 376, at: 5, orig: 'Lv45' }],              // 메탕구 → 메타그로스
  390: [{ to: 391, at: 5, orig: 'Lv14' }],              // 불꽃숭이 → 파이숭이
  391: [{ to: 392, at: 10, orig: 'Lv36' }],             // 파이숭이 → 초염몽
  393: [{ to: 394, at: 5, orig: 'Lv16' }],              // 팽도리 → 팽태자
  394: [{ to: 395, at: 10, orig: 'Lv36' }],             // 팽태자 → 엠페르트
  403: [{ to: 404, at: 5, orig: 'Lv15' }],              // 꼬링크 → 럭시오
  404: [{ to: 405, at: 10, orig: 'Lv30' }],             // 럭시오 → 렌트라
  443: [{ to: 444, at: 5, orig: 'Lv24' }],              // 딥상어동 → 한바이트
  444: [{ to: 445, at: 10, orig: 'Lv48' }],             // 한바이트 → 한카리아스
  447: [{ to: 448, at: 5, orig: '낮에 친하게 지내면' }],        // 리오르 → 루카리오
  498: [{ to: 499, at: 5, orig: 'Lv17' }],              // 뚜꾸리 → 차오꿀
  499: [{ to: 500, at: 10, orig: 'Lv36' }],             // 차오꿀 → 염무왕
  501: [{ to: 502, at: 5, orig: 'Lv17' }],              // 수댕이 → 쌍검자비
  502: [{ to: 503, at: 10, orig: 'Lv36' }],             // 쌍검자비 → 대검귀
  506: [{ to: 507, at: 5, orig: 'Lv16' }],              // 요테리 → 하데리어
  570: [{ to: 571, at: 5, orig: 'Lv30' }],              // 조로아 → 조로아크
  613: [{ to: 614, at: 5, orig: 'Lv37' }],              // 코고미 → 툰베어
  634: [{ to: 635, at: 5, orig: 'Lv64' }],              // 디헤드 → 삼삼드래
  653: [{ to: 654, at: 5, orig: 'Lv16' }],              // 푸호꼬 → 테르나
  654: [{ to: 655, at: 10, orig: 'Lv36' }],             // 테르나 → 마폭시
  656: [{ to: 657, at: 5, orig: 'Lv16' }],              // 개구마르 → 개굴반장
  657: [{ to: 658, at: 10, orig: 'Lv36' }],             // 개굴반장 → 개굴닌자
  661: [{ to: 662, at: 5, orig: 'Lv17' }],              // 화살꼬빈 → 불화살빈
  679: [{ to: 680, at: 5, orig: 'Lv35' }],              // 단칼빙 → 쌍검킬
  680: [{ to: 681, at: 10, orig: '어둠의돌 사용' }],          // 쌍검킬 → 킬가르도
  725: [{ to: 726, at: 5, orig: 'Lv17' }],              // 냐오불 → 냐오히트
  726: [{ to: 727, at: 10, orig: 'Lv34' }],             // 냐오히트 → 어흥염
  728: [{ to: 729, at: 5, orig: 'Lv17' }],              // 누리공 → 키요공
  729: [{ to: 730, at: 10, orig: 'Lv34' }],             // 키요공 → 누리레느
  744: [{ to: 745, at: 5, orig: 'Lv25' }],              // 암멍이 → 루가루암
  // 🌌 울트라비스트 중 유일하게 진화한다. PokeAPI에 조건 문구가 없어 원작 조건은 손으로 확인해 넣었다
  803: [{ to: 804, at: 5, orig: '용의파동을 배우고 레벨업' }], // 베베놈 → 아고용
  813: [{ to: 814, at: 5, orig: 'Lv16' }],              // 염버니 → 래비풋
  814: [{ to: 815, at: 10, orig: 'Lv35' }],             // 래비풋 → 에이스번
  816: [{ to: 817, at: 5, orig: 'Lv16' }],              // 울머기 → 누겔레온
  817: [{ to: 818, at: 10, orig: 'Lv35' }],             // 누겔레온 → 인텔리레온
  885: [{ to: 886, at: 5, orig: 'Lv50' }],              // 드라꼰 → 드래런치
  886: [{ to: 887, at: 10, orig: 'Lv60' }],             // 드래런치 → 드래펄트
  912: [{ to: 913, at: 5, orig: 'Lv16' }],              // 꾸왁스 → 아꾸왁
  913: [{ to: 914, at: 10, orig: 'Lv36' }],             // 아꾸왁 → 웨이니발
  // 📚 국어 전용 150마리의 진화 (2026-10-11, tools/evo_table.mjs — 명단에 둘 다 있는 링크만 · 국어 가족 안에서 이어진다)
  13: [{ to: 14, at: 5, orig: 'Lv7' }],                // 뿔충이 → 딱충이
  14: [{ to: 15, at: 10, orig: 'Lv10' }],              // 딱충이 → 독침붕
  29: [{ to: 30, at: 5, orig: 'Lv16' }],               // 니드런♀ → 니드리나
  30: [{ to: 31, at: 10, orig: '달의돌 사용' }],            // 니드리나 → 니드퀸
  138: [{ to: 139, at: 5, orig: 'Lv40' }],              // 암나이트 → 암스타
  140: [{ to: 141, at: 5, orig: 'Lv40' }],              // 투구 → 투구푸스
  165: [{ to: 166, at: 5, orig: 'Lv18' }],              // 레디바 → 레디안
  167: [{ to: 168, at: 5, orig: 'Lv22' }],              // 페이검 → 아리아도스
  177: [{ to: 178, at: 5, orig: 'Lv25' }],              // 네이티 → 네이티오
  218: [{ to: 219, at: 5, orig: 'Lv38' }],              // 마그마그 → 마그카르고
  223: [{ to: 224, at: 5, orig: 'Lv25' }],              // 총어 → 대포무노
  270: [{ to: 271, at: 5, orig: 'Lv14' }],              // 연꽃몬 → 로토스
  271: [{ to: 272, at: 10, orig: '물의돌 사용' }],           // 로토스 → 로파파
  273: [{ to: 274, at: 5, orig: 'Lv14' }],              // 도토링 → 잎새코
  274: [{ to: 275, at: 10, orig: '리프의돌 사용' }],          // 잎새코 → 다탱구
  290: [{ to: 291, at: 5, orig: 'Lv20' }, { to: 292, at: 5, orig: '아이스크로 진화할 때 빈자리가 있으면' }], // 토중몬 → 아이스크·껍질몬
  355: [{ to: 356, at: 5, orig: 'Lv37' }],              // 해골몽 → 미라몽
  356: [{ to: 477, at: 10, orig: '영계의천을 지니고 통신교환' }],   // 미라몽 → 야느와르몽
  363: [{ to: 364, at: 5, orig: 'Lv32' }],              // 대굴레오 → 씨레오
  364: [{ to: 365, at: 10, orig: 'Lv44' }],             // 씨레오 → 씨카이저
  366: [{ to: 367, at: 5, orig: '심해의이빨을 지니고 통신교환' }, { to: 368, at: 5, orig: '심해의비늘을 지니고 통신교환' }], // 진주몽 → 헌테일·분홍장이
  401: [{ to: 402, at: 5, orig: 'Lv10' }],              // 귀뚤뚜기 → 귀뚤톡크
  408: [{ to: 409, at: 5, orig: 'Lv30' }],              // 두개도스 → 램펄드
  412: [{ to: 413, at: 5, orig: 'Lv20' }, { to: 414, at: 5, orig: 'Lv20' }], // 도롱충이 → 도롱마담·나메일
  422: [{ to: 423, at: 5, orig: 'Lv30' }],              // 깝질무 → 트리토돈
  425: [{ to: 426, at: 5, orig: 'Lv28' }],              // 흔들풍손 → 둥실라이드
  434: [{ to: 435, at: 5, orig: 'Lv34' }],              // 스컹뿡 → 스컹탱크
  436: [{ to: 437, at: 5, orig: 'Lv33' }],              // 동미러 → 동탁군
  451: [{ to: 452, at: 5, orig: 'Lv40' }],              // 스콜피 → 드래피온
  456: [{ to: 457, at: 5, orig: 'Lv31' }],              // 형광어 → 네오라이트
  459: [{ to: 460, at: 5, orig: 'Lv40' }],              // 눈쓰개 → 눈설왕
  495: [{ to: 496, at: 5, orig: 'Lv17' }],              // 주리비얀 → 샤비
  496: [{ to: 497, at: 10, orig: 'Lv36' }],             // 샤비 → 샤로다
  511: [{ to: 512, at: 5, orig: '리프의돌 사용' }],           // 야나프 → 야나키
  513: [{ to: 514, at: 5, orig: '불꽃의돌 사용' }],           // 바오프 → 바오키
  524: [{ to: 525, at: 5, orig: 'Lv25' }],              // 단굴 → 암트르
  525: [{ to: 526, at: 10, orig: '통신교환' }],             // 암트르 → 기가이어스
  532: [{ to: 533, at: 5, orig: 'Lv25' }],              // 으랏차 → 토쇠골
  533: [{ to: 534, at: 10, orig: '통신교환' }],             // 토쇠골 → 노보청
  535: [{ to: 536, at: 5, orig: 'Lv25' }],              // 동챙이 → 두까비
  536: [{ to: 537, at: 10, orig: 'Lv36' }],             // 두까비 → 두빅굴
  540: [{ to: 541, at: 5, orig: 'Lv20' }],              // 두르보 → 두르쿤
  541: [{ to: 542, at: 10, orig: '친하게 지내면' }],          // 두르쿤 → 모아머
  543: [{ to: 544, at: 5, orig: 'Lv22' }],              // 마디네 → 휠구
  544: [{ to: 545, at: 10, orig: 'Lv30' }],             // 휠구 → 펜드라
  574: [{ to: 575, at: 5, orig: 'Lv32' }],              // 고디탱 → 고디보미
  575: [{ to: 576, at: 10, orig: 'Lv41' }],             // 고디보미 → 고디모아젤
  577: [{ to: 578, at: 5, orig: 'Lv32' }],              // 유니란 → 듀란
  578: [{ to: 579, at: 10, orig: 'Lv41' }],             // 듀란 → 란쿨루스
  582: [{ to: 583, at: 5, orig: 'Lv35' }],              // 바닐프티 → 바닐리치
  583: [{ to: 584, at: 10, orig: 'Lv47' }],             // 바닐리치 → 배바닐라
  599: [{ to: 600, at: 5, orig: 'Lv38' }],              // 기어르 → 기기어르
  600: [{ to: 601, at: 10, orig: 'Lv49' }],             // 기기어르 → 기기기어르
  602: [{ to: 603, at: 5, orig: 'Lv39' }],              // 저리어 → 저리릴
  603: [{ to: 604, at: 10, orig: '천둥의돌 사용' }],          // 저리릴 → 저리더프
  650: [{ to: 651, at: 5, orig: 'Lv16' }],              // 도치마론 → 도치보구
  651: [{ to: 652, at: 10, orig: 'Lv36' }],             // 도치보구 → 브리가론
  664: [{ to: 665, at: 5, orig: 'Lv9' }],               // 분이벌레 → 분떠도리
  665: [{ to: 666, at: 10, orig: 'Lv12' }],             // 분떠도리 → 비비용
  669: [{ to: 670, at: 5, orig: 'Lv19' }],              // 플라베베 → 플라엣테
  670: [{ to: 671, at: 10, orig: '빛의돌 사용' }],           // 플라엣테 → 플라제스
  782: [{ to: 783, at: 5, orig: 'Lv35' }],              // 짜랑꼬 → 짜랑고우
  783: [{ to: 784, at: 10, orig: 'Lv45' }],             // 짜랑고우 → 짜랑고우거
  810: [{ to: 811, at: 5, orig: 'Lv16' }],              // 흥나숭 → 채키몽
  811: [{ to: 812, at: 10, orig: 'Lv35' }],             // 채키몽 → 고릴타
  824: [{ to: 825, at: 5, orig: 'Lv10' }],              // 두루지벌레 → 레돔벌레
  825: [{ to: 826, at: 10, orig: 'Lv30' }],             // 레돔벌레 → 이올브
  837: [{ to: 838, at: 5, orig: 'Lv18' }],              // 탄동 → 탄차곤
  838: [{ to: 839, at: 10, orig: 'Lv34' }],             // 탄차곤 → 석탄산
  840: [{ to: 841, at: 5, orig: '새콤한사과 사용' }, { to: 842, at: 5, orig: '달콤한사과 사용' }, { to: 1011, at: 5, orig: '꿀맛사과 사용' }], // 과사삭벌레 → 애프룡·단지래플·과미르
  859: [{ to: 860, at: 5, orig: 'Lv32' }],              // 메롱꿍 → 쏘겨모
  860: [{ to: 861, at: 10, orig: 'Lv42' }],             // 쏘겨모 → 오롱털
  928: [{ to: 929, at: 5, orig: 'Lv25' }],              // 미니브 → 올리뇨
  929: [{ to: 930, at: 10, orig: 'Lv35' }],             // 올리뇨 → 올리르바
  932: [{ to: 933, at: 5, orig: 'Lv24' }],              // 베베솔트 → 스태솔트
  933: [{ to: 934, at: 10, orig: 'Lv38' }],             // 스태솔트 → 콜로솔트
  935: [{ to: 936, at: 5, orig: '축복받은갑옷 사용' }, { to: 937, at: 5, orig: '저주받은갑옷 사용' }], // 카르본 → 카디나르마·파라블레이즈
  1011: [{ to: 1019, at: 10, orig: '드래곤옐을 배우고 레벨업' }],                          // 과미르 → 과미드라
  // 🖊️ 논술 전용 100마리의 진화 (2026-10-20, tools/evo_table.mjs — 명단에 둘 다 있는 링크만 · 논술 가족 안에서 이어진다 · Codex 109차 #1)
  23: [{ to: 24, at: 5, orig: 'Lv22' }],               // 아보 → 아보크
  46: [{ to: 47, at: 5, orig: 'Lv24' }],               // 파라스 → 파라섹트
  48: [{ to: 49, at: 5, orig: 'Lv31' }],               // 콘팡 → 도나리
  69: [{ to: 70, at: 5, orig: 'Lv21' }],               // 모다피 → 우츠동
  70: [{ to: 71, at: 10, orig: '리프의돌 사용' }],           // 우츠동 → 우츠보트
  72: [{ to: 73, at: 5, orig: 'Lv30' }],               // 왕눈해 → 독파리
  84: [{ to: 85, at: 5, orig: 'Lv31' }],               // 두두 → 두트리오
  86: [{ to: 87, at: 5, orig: 'Lv34' }],               // 쥬쥬 → 쥬레곤
  88: [{ to: 89, at: 5, orig: 'Lv38' }],               // 질퍽이 → 질뻐기
  98: [{ to: 99, at: 5, orig: 'Lv28' }],               // 크랩 → 킹크랩
  108: [{ to: 463, at: 5, orig: '구르기를 배우고 레벨업' }],                            // 내루미 → 내룸벨트
  109: [{ to: 110, at: 5, orig: 'Lv35' }],              // 또가스 → 또도가스
  114: [{ to: 465, at: 5, orig: '원시의힘을 배우고 레벨업' }],                            // 덩쿠리 → 덩쿠림보
  118: [{ to: 119, at: 5, orig: 'Lv33' }],              // 콘치 → 왕콘치
  122: [{ to: 866, at: 10, orig: 'Lv42' }],             // 마임맨 → 마임꽁꽁
  126: [{ to: 467, at: 10, orig: '마그마부스터를 지니고 통신교환' }], // 마그마 → 마그마번
  193: [{ to: 469, at: 5, orig: '원시의힘을 배우고 레벨업' }],                            // 왕자리 → 메가자리
  198: [{ to: 430, at: 5, orig: '어둠의돌 사용' }],           // 니로우 → 돈크로우
  207: [{ to: 472, at: 5, orig: '밤에 레벨업' }],            // 글라이거 → 글라이온
  222: [{ to: 864, at: 5, orig: 'Lv38' }],              // 코산호 → 산호르곤
  240: [{ to: 126, at: 5, orig: 'Lv30' }],              // 마그비 → 마그마
  265: [{ to: 266, at: 5, orig: 'Lv7' }, { to: 268, at: 5, orig: 'Lv7' }], // 개무소 → 실쿤·카스쿤
  266: [{ to: 267, at: 10, orig: 'Lv10' }],             // 실쿤 → 뷰티플라이
  268: [{ to: 269, at: 10, orig: 'Lv10' }],             // 카스쿤 → 독케일
  278: [{ to: 279, at: 5, orig: 'Lv25' }],              // 갈모매 → 패리퍼
  285: [{ to: 286, at: 5, orig: 'Lv23' }],              // 버섯꼬 → 버섯모
  296: [{ to: 297, at: 5, orig: 'Lv24' }],              // 마크탕 → 하리뭉
  307: [{ to: 308, at: 5, orig: 'Lv37' }],              // 요가랑 → 요가램
  309: [{ to: 310, at: 5, orig: 'Lv26' }],              // 썬더라이 → 썬더볼트
  315: [{ to: 407, at: 10, orig: '빛의돌 사용' }],           // 로젤리아 → 로즈레이드
  322: [{ to: 323, at: 5, orig: 'Lv33' }],              // 둔타 → 폭타
  325: [{ to: 326, at: 5, orig: 'Lv32' }],              // 피그점프 → 피그킹
  333: [{ to: 334, at: 5, orig: 'Lv35' }],              // 파비코 → 파비코리
  341: [{ to: 342, at: 5, orig: 'Lv30' }],              // 가재군 → 가재장군
  343: [{ to: 344, at: 5, orig: 'Lv36' }],              // 오뚝군 → 점토도리
  353: [{ to: 354, at: 5, orig: 'Lv37' }],              // 어둠대신 → 다크펫
  360: [{ to: 202, at: 5, orig: 'Lv15' }],              // 마자 → 마자용
  406: [{ to: 315, at: 5, orig: '낮에 친하게 지내면' }],        // 꼬몽울 → 로젤리아
  439: [{ to: 122, at: 5, orig: '흉내내기를 배우고 레벨업' }],                            // 흉내내 → 마임맨
  458: [{ to: 226, at: 5, orig: '총어와 함께 레벨업' }],                            // 타만타 → 만타인
  504: [{ to: 505, at: 5, orig: 'Lv20' }],              // 보르쥐 → 보르그
  517: [{ to: 518, at: 5, orig: '달의돌 사용' }],            // 몽나 → 몽얌나
  605: [{ to: 606, at: 5, orig: 'Lv42' }],              // 리그레 → 벰크
  636: [{ to: 637, at: 5, orig: 'Lv59' }],              // 활화르바 → 불카모스
  684: [{ to: 685, at: 5, orig: '휘핑팝을 지니고 통신교환' }],     // 나룸퍼프 → 나루림
  // 🎹 음악 전용 50의 진화 16 (v404 — tools/evo_table.mjs · 명단에 둘 다 있는 링크만 · 음악 가족 안에서 · 치고마 조건은 PokeAPI 아이템 한국어명으로 손으로)
  433: [{ to: 358, at: 5, orig: '밤에 친하게 지내면' }],        // 랑딸랑 → 치렁
  527: [{ to: 528, at: 5, orig: '친하게 지내면' }],           // 또르박쥐 → 맘박쥐
  548: [{ to: 549, at: 5, orig: '태양의돌 사용' }],           // 치릴리 → 드레디어
  692: [{ to: 693, at: 5, orig: 'Lv37' }],              // 완철포 → 블로스터
  734: [{ to: 735, at: 5, orig: 'Lv20' }],              // 영구스 → 형사구스
  753: [{ to: 754, at: 5, orig: 'Lv34' }],              // 짜랑랑 → 라란티스
  843: [{ to: 844, at: 5, orig: 'Lv36' }],              // 모래뱀 → 사다이사
  891: [{ to: 892, at: 5, orig: '악의 족자나 물의 족자를 보고' }],                            // 치고마 → 우라오스
  917: [{ to: 918, at: 5, orig: 'Lv15' }],              // 타랜툴라 → 트래피더
  919: [{ to: 920, at: 5, orig: 'Lv24' }],              // 콩알뚜기 → 엑스레그
  942: [{ to: 943, at: 5, orig: 'Lv30' }],              // 오라티프 → 마피티프
  960: [{ to: 961, at: 5, orig: 'Lv26' }],              // 바다그다 → 바닥트리오
  963: [{ to: 964, at: 5, orig: 'Lv38' }],              // 맨돌핀 → 돌핀맨
  965: [{ to: 966, at: 5, orig: 'Lv40' }],              // 부르롱 → 부르르룸
  971: [{ to: 972, at: 5, orig: 'Lv30' }],              // 망망이 → 묘두기
  974: [{ to: 975, at: 5, orig: '얼음의돌 사용' }],           // 터벅고래 → 우락고래
};

/**
 * 포켓몬이 오를 수 있는 가장 높은 레벨 — v332(2026-10-25 아버님 "100레벨이 만렙으로 설정하자" → 기본안 "이대로")에 12 → 100.
 * Lv1~12(진화 5·10 · 값)는 그대로 두고 뒤에 13~100을 이어 붙였다 — 저장된 레벨을 옮기지 않는다.
 * 진화하는 종은 전처럼 진화 레벨에서 멈추고, 마지막 모습·진화 없는 종만 100까지 간다
 */
export const MAX_LV = 100;

/** 레벨업 비용 (upto = 이 레벨까지 도달할 때 드는 값) */
export const COST = [
  { upto: 5, stones: 1, coins: 30 },    // Lv2~5   : 첫 진화까지 스톤 4개 (하루 2개면 이틀)
  { upto: 10, stones: 2, coins: 60 },   // Lv6~10  : 최종 진화까지 누적 14개 (일주일)
  { upto: 12, stones: 3, coins: 100 },  // Lv11~12 : 옛 만렙까지 누적 20개
  // v332 — 12를 넘으면 처음엔 쑥쑥(한 칸 스톤 1) 크다가 갈수록 무거워지는 긴 길 · 12에서 100까지 스톤 258 · 💰10,100
  { upto: 20, stones: 1, coins: 50 },   // Lv13~20 : 구간 8개
  { upto: 40, stones: 2, coins: 80 },   // Lv21~40 : 구간 40개
  { upto: 70, stones: 3, coins: 120 },  // Lv41~70 : 구간 90개
  { upto: MAX_LV, stones: 4, coins: 150 }, // Lv71~100 : 구간 120개
];

/** 🎖️ 축하 레벨 (v332) — 여기에 닿으면 축하하고, 레벨 옆에 닿은 만큼 🎖️ */
export const LV_MARKS = [25, 50, 75, 100];

/** 스톤 아이템 id (items.js STONE_MATH/STONE_ENGLISH/STONE_KOREAN/STONE_MUSIC과 같아야 한다 — 테스트로 고정) */
export const STONE_ID = { math: 'stone_math', english: 'stone_english', korean: 'stone_korean', music: 'stone_music' };

/** 그 과목을 키우는 데 쓰는 스톤 id (📚 국어 포켓몬은 🟩 — 2026-10-11 · 🖊️ 논술 포켓몬도 🟩 — 국어 시간 안이라 새 스톤을 만들지 않는다, 2026-10-20 ·
 *  📮 편지 포켓몬은 🔶 영어스톤 — 기본 갈래 · 🎹 음악 포켓몬은 v404~v494 🔶, v495부터 🟪 음악스톤(이미 올린 레벨은 그대로)) */
export function stoneIdFor(subject) {
  return subject === 'math' ? STONE_ID.math : subject === 'korean' || subject === 'nonsul' ? STONE_ID.korean : subject === 'music' ? STONE_ID.music : STONE_ID.english;
}

/**
 * 지금 데리고 있는 마릿수 = 잡은 누적 − 진화로 내보낸 누적.
 *
 * ★ 진화가 `caught`를 직접 줄이면 안 된다 — 백업 병합이 `caught`를 **max**로 합치기 때문에
 *   옛 백업을 되돌리는 순간 내보낸 꼬부기가 되살아나 어니부기와 함께 **복제**된다(알 재부화와 같은 모양).
 *   내보낸 수를 단조 카운터(`mons[id].evo`)로 두면 양쪽 다 max로 합쳐도 답이 맞는다.
 * @param {number} caughtN profile.caught[id]
 * @param {object} mon profile.mons[id]
 */
export function haveOf(caughtN, mon) {
  const got = Math.max(0, Math.floor(Number(caughtN) || 0));
  const out = Math.max(0, Math.floor(Number(mon && mon.evo) || 0));
  // 🔒 부모가 데려간 수도 같은 이유로 단조 카운터다 (2026-09-28). `caught`를 줄이면 백업을 되돌릴 때
  //    벌이 통째로 없던 일이 된다. 다시 잡으면 caught가 늘어 보유가 돌아온다 — 영구 삭제가 아니다
  const gone = Math.max(0, Math.floor(Number(mon && mon.taken) || 0));
  return Math.max(0, got - out - gone - fusedOf(mon) - fledOf(mon) - tradedOf(mon) - soldOf(mon) - rocketHeldOf(mon));
}

/**
 * 🚀 로켓단 아지트에 갇혀 있는 마릿수 (2026-10-09) = 빼앗긴 누적(stolen) − 되찾은 누적(back). 둘 다 단조 카운터 —
 * 퓨전(fused/unfused)과 같은 모양: 줄이는 값을 두면 옛 백업을 합칠 때 빼앗긴 포켓몬이 되살아나 복제된다. 도감 칸(caught)은 남는다
 */
export function rocketHeldOf(mon) {
  const took = Math.max(0, Math.floor(Number(mon && mon.stolen) || 0));
  const back = Math.max(0, Math.floor(Number(mon && mon.back) || 0));
  return Math.max(0, took - back);
}

/**
 * 💰 5일장에서 판 마릿수 (2026-10-05) — 단조 카운터. 교환·데려감과 같은 규칙: caught를 줄이면 옛 백업(max)이
 * 판 포켓몬을 되살려 코인만 남긴 채 복제한다. 도감 칸(caught)은 남는다
 */
export function soldOf(mon) {
  return Math.max(0, Math.floor(Number(mon && mon.sold) || 0));
}

/**
 * 🤝 5일장 상인에게 보낸 마릿수 (2026-10-05, 🏪 2단계) — 단조 카운터. 진화·데려감·퓨전·배틀과 같은 규칙:
 * caught를 줄이면 옛 백업(max)이 보낸 포켓몬을 되살려 복제한다. 도감 칸(caught)은 남는다
 */
export function tradedOf(mon) {
  return Math.max(0, Math.floor(Number(mon && mon.traded) || 0));
}

/**
 * ⚔️ 배틀에서 져서 떠난 마릿수 (2026-10-05, Codex 30차 #2) — 단조 카운터. 예전에는 `caught`를 1 줄였는데,
 * 병합은 caught를 max로 합쳐서 옛 백업을 가져오면 떠난 포켓몬이 되살아났다 (퓨전과 겹치면 복제까지).
 * 이제 도감 칸(caught)은 남고 데리고 있는 수만 준다 — 진화·데려감·퓨전과 같은 규칙
 */
export function fledOf(mon) {
  return Math.max(0, Math.floor(Number(mon && mon.fled) || 0));
}

/**
 * 🔀 퓨전에 들어가 있는 마릿수 (2026-10-04, 🏪 5일장). 넣은 수(fused)·분리해 돌려받은 수(unfused) 둘 다 단조 카운터 —
 * 진화(evo)·데려감(taken)과 같은 까닭이다: 줄이는 값을 두면 옛 백업을 합칠 때 퓨전에 넣은 포켓몬이 되살아나 복제된다
 */
export function fusedOf(mon) {
  const inN = Math.max(0, Math.floor(Number(mon && mon.fused) || 0));
  const back = Math.max(0, Math.floor(Number(mon && mon.unfused) || 0));
  return Math.max(0, inN - back);
}

/** 🔒 부모가 데려간 마릿수 (도감 칸은 남고 보유만 빠진다) */
export function takenOf(mon) {
  return Math.max(0, Math.floor(Number(mon && mon.taken) || 0));
}

/** 🔒 아직 아이에게 안 알려 준 "데려감"이 있나 — taken이 takenSeen보다 크면 알림을 띄운다 */
export function takenUnseen(mon) {
  return Math.max(0, takenOf(mon) - Math.max(0, Math.floor(Number(mon && mon.takenSeen) || 0)));
}

/**
 * mons[id] 레코드 → 지금 레벨 (기록이 없으면 1)
 * 무한대("1e309")는 깨진 값이라 1 — 예전엔 만렙(12)으로 읽혔는데 만렙이 100이 되자 깨진 값 하나가 배틀 가장 센 레벨이 된다 (v332)
 */
export function lvOf(mon) {
  const n = Number(mon && mon.lv);
  const lv = Number.isFinite(n) ? Math.floor(n) : 0;
  return Math.max(1, Math.min(MAX_LV, lv || 1));
}

/** 🎖️ from → to로 오르며 새로 닿은 축하 레벨 중 가장 높은 것 (없으면 null) */
export function lvMarkCrossed(from, to) {
  const a = lvOf({ lv: from });
  const b = lvOf({ lv: to });
  let hit = null;
  for (const m of LV_MARKS) if (a < m && m <= b) hit = m;
  return hit;
}

/** 🎖️ 지금 레벨까지 닿은 축하 레벨 수 (0~4) */
export function lvMarksOf(lv) {
  const l = lvOf({ lv });
  return LV_MARKS.filter((m) => l >= m).length;
}

/** toLv에 **도달하는** 한 번의 값 → { stones, coins } (오를 수 없는 레벨이면 null) */
export function costTo(toLv) {
  const lv = Math.floor(Number(toLv) || 0);
  if (lv < 2 || lv > MAX_LV) return null;
  const step = COST.find((c) => lv <= c.upto);
  return step ? { stones: step.stones, coins: step.coins } : null;
}

/**
 * 이 종이 지금 올릴 수 있는 가장 높은 레벨.
 *
 * ★ 진화하는 종은 **진화 레벨에서 멈춘다**(아버님 결정 2026-09-25). 안 그러면 두 과목 요구가 뚫린다 —
 *   케이시(영어)를 🔶만으로 Lv10까지 올려 두면 윤겔라(수학)가 Lv10을 그대로 물려받아 🔷 한 개도 없이
 *   후딘까지 간다(Codex 10차 #7이 재현). 지금은 꼬부기 Lv5 → 어니부기 Lv10 → 거북왕 Lv100으로 단계마다 끊긴다.
 *   과목이 갈리는 줄기는 두 과목을 다 해야 끝까지 간다.
 */
export function levelCapOf(id) {
  const at = evoAt(id);
  return at === null ? MAX_LV : at;
}

/**
 * 지금 레벨에서 한 번 올리는 값 → { toLv, stones, coins } (더 못 올리면 null)
 * @param {number} [id] 종을 주면 진화 레벨에서 멈춘다 (안 주면 만렙까지)
 */
export function nextCost(curLv, id) {
  const cap = id === undefined || id === null ? MAX_LV : levelCapOf(id);
  const to = lvOf({ lv: curLv }) + 1;
  if (to > cap) return null;
  const c = costTo(to);
  return c ? { toLv: to, ...c } : null;
}

/** 더 못 올리는 까닭: 만렙이라서인가('max'), 진화를 해야 해서인가('evolve') */
export function capReason(id, lv) {
  if (nextCost(lv, id)) return null;
  return lvOf({ lv }) >= MAX_LV ? 'max' : 'evolve';
}

/** Lv1에서 toLv까지 다 올리는 데 드는 누적 → { stones, coins } (화면에 "앞으로 얼마" 를 보여 줄 때) */
export function totalTo(toLv) {
  let stones = 0;
  let coins = 0;
  for (let lv = 2; lv <= Math.min(MAX_LV, Math.floor(Number(toLv) || 0)); lv++) {
    const c = costTo(lv);
    if (c) { stones += c.stones; coins += c.coins; }
  }
  return { stones, coins };
}

/** curLv에서 toLv까지 남은 값 → { stones, coins } */
export function costBetween(curLv, toLv) {
  const a = totalTo(lvOf({ lv: curLv }));
  const b = totalTo(toLv);
  return { stones: Math.max(0, b.stones - a.stones), coins: Math.max(0, b.coins - a.coins) };
}

// ── 🍬 그 종의 사탕 (2026-10-17, 아버님 "이대로 해") ──
// 5일장에서 포켓몬을 팔 때 💰 대신 고르면 **그 종의 사탕 1개**(등급과 상관없이). 그 종의 레벨을 올리는 데만 쓴다(진화 줄기의 다른 모습엔 못 씀 —
// 진화로 과목이 바뀌는 줄기에서 "수학 포켓몬은 수학으로 키운다"가 그대로). 한 칸에 드는 사탕 = 그 칸의 스톤 개수(Lv2~5 1 · Lv6~10 2 · Lv11~12 3 · v332부터 13~100은 COST 표대로),
// 스톤·코인은 안 든다 — 1개에 1레벨이면 흔한 포켓몬 한 마리(💰10)가 스톤 3개 + 💰100짜리 칸이 되어 배워서 받는 스톤이 쓸모를 잃는다.
// 저장은 받은 누적(mons[id].candy)·쓴 누적(candyUsed) 두 단조 카운터 — 남은 수를 두면 옛 백업(max)이 쓴 사탕을 되살린다

/** 사탕 카운터 읽기 — 깨진 값("1e309"·음수·글)은 0 (무한대가 병합 max에서 이기지 않게, rest.restCount와 같은 까닭) */
export function candyCount(v) {
  const n = Math.floor(Number(v));
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
}

/** 지금 가진 그 종의 사탕 = 받은 누적 − 쓴 누적 */
export function candyOf(mon) {
  return Math.max(0, candyCount(mon && mon.candy) - candyCount(mon && mon.candyUsed));
}

/** 사탕으로 한 칸 올리는 값 → { toLv, candies } (더 못 올리면 null — 진화하는 종은 진화 레벨에서 멈춘다) */
export function candyCost(curLv, id) {
  const n = nextCost(curLv, id);
  return n ? { toLv: n.toLv, candies: n.stones } : null;
}

/** 지금 레벨에서 이 종이 오를 수 있는 끝(진화 레벨·만렙)까지 드는 사탕 — 이보다 많이 가지면 남는 사탕은 쓸 데가 없다 */
export function candyRoom(curLv, id) {
  const lv = lvOf({ lv: curLv });
  const cap = levelCapOf(id);
  return cap > lv ? costBetween(lv, cap).stones : 0;
}

/** 이 포켓몬의 진화 갈래 목록 (못 하면 빈 배열) — 이브이만 8갈래, 나머지는 하나 */
export function evoOf(id) {
  return EVO[Number(id)] || [];
}

/** 이 포켓몬이 진화하는 레벨 (못 하면 null) */
export function evoAt(id) {
  const list = evoOf(id);
  return list.length ? list[0].at : null;
}

/** 갈래가 여럿이라 아이가 골라야 하는가 (이브이) */
export function needsChoice(id) {
  return evoOf(id).length > 1;
}

/** 진화 갈래 하나 찾기 (아이가 고른 것이 진짜 갈래인지 확인할 때) */
export function evoTo(id, toId) {
  return evoOf(id).find((e) => e.to === Number(toId)) || null;
}

/**
 * 지금 진화할 수 있는가 → { ok, why }
 * why: 'no-evo'(진화가 없는 종) | 'level'(레벨이 모자람) | 'none'(한 마리도 없음) | 'to'(고른 갈래가 없음)
 * @param {number} id 지금 포켓몬
 * @param {number} lv 지금 레벨
 * @param {number} count 잡은 마릿수 (진화는 한 마리를 쓴다)
 * @param {number} [toId] 갈래를 골랐다면 그 id
 */
export function canEvolve(id, lv, count, toId) {
  const list = evoOf(id);
  if (!list.length) return { ok: false, why: 'no-evo' };
  if (!(Number(count) > 0)) return { ok: false, why: 'none' };
  if (lvOf({ lv }) < list[0].at) return { ok: false, why: 'level' };
  if (toId !== undefined && toId !== null && !evoTo(id, toId)) return { ok: false, why: 'to' };
  if (toId === undefined || toId === null) {
    if (list.length > 1) return { ok: false, why: 'to' }; // 갈래가 여럿이면 골라야 한다
  }
  return { ok: true };
}

/** 갈래를 안 골랐을 때 쓸 기본 진화 대상 (갈래가 하나인 종만) */
export function soleEvo(id) {
  const list = evoOf(id);
  return list.length === 1 ? list[0].to : null;
}

/**
 * ⚔️ 배틀에서 레벨이 주는 힘 — Lv12까지 한 칸에 +3% (Lv1 = 1.0, Lv12 = 1.33) · 그 위로는 한 칸에 +0.2% (Lv100 = 1.506, v332).
 * 처음엔 메가진화(×1.4)와 비슷한 크기로 맞췄다. 만렙이 100이 되어도 배틀이 한 방에 끝나지 않게 —
 * 거다이맥스(×1.6)에 만렙, 가장 센 공격(40)이 겹쳐도 96이라 상대 HP 100을 못 넘는다.
 */
export const LV_ATK = 0.03;
export const LV_ATK_HIGH = 0.002;
const LV_SOFT = 12;
export function lvMult(lv) {
  const l = lvOf({ lv });
  return 1 + (Math.min(l, LV_SOFT) - 1) * LV_ATK + Math.max(0, l - LV_SOFT) * LV_ATK_HIGH;
}

/** 이 종이 다른 무엇으로부터 진화해 온 것인가 (도감에서 "무엇이 진화한 모습" 을 보여 줄 때) → [id…] */
export function evoFrom(id) {
  const to = Number(id);
  return Object.keys(EVO).filter((k) => EVO[k].some((e) => e.to === to)).map(Number);
}

/**
 * 이 종의 **명단 안 시작형** — 이 종으로 진화해 오는 종이 표에 없으면 그게 시작이다.
 *
 * ★ 왜 필요한가 (진우 지적 2026-09-27): 🥚 알에서 **염무왕**이 나왔다. 원작에서 알은 **언제나 최저 단계**로
 *   부화한다 — 염무왕이 알에서 나오는 일은 없고, 나온다면 뚜꾸리다. 그래서 알은 목표를 먼저 뽑고
 *   여기서 그 줄기의 시작형을 찾아 그것을 깐다.
 */
export function baseOf(id) {
  let cur = Number(id) || 0;
  const seen = new Set([cur]);
  for (;;) {
    const from = evoFrom(cur);
    const prev = from.length ? from[0] : 0;
    if (!prev || seen.has(prev)) return cur;   // 시작형이거나, 고리(있을 리 없지만)
    seen.add(prev);
    cur = prev;
  }
}

/**
 * fromId에서 toId까지 가는 진화 길 → [{ from, to, at, orig }…] (닿지 못하면 빈 배열).
 * 이브이처럼 갈래가 여럿이어도 목표로 가는 길만 고른다. 🐣 "Lv5에 차오꿀, Lv10에 염무왕"을 보여 줄 때 쓴다.
 */
export function pathTo(fromId, toId) {
  const goal = Number(toId) || 0;
  const walk = (cur, seen) => {
    if (cur === goal) return [];
    for (const e of evoOf(cur)) {
      if (seen.has(e.to)) continue;
      const rest = walk(e.to, new Set([...seen, e.to]));
      if (rest) return [{ from: cur, to: e.to, at: e.at, orig: e.orig }, ...rest];
    }
    return null;
  };
  const start = Number(fromId) || 0;
  if (!start || !goal) return [];
  return walk(start, new Set([start])) || [];
}
