// 🎮 포켓몬 캐릭터: 문장 퍼즐에서 단어를 "들고 있는" 캐릭터
// 그림(공식 일러스트)은 닌텐도 저작물이라 저장소에 넣지 않고, 앱이 처음 한 번 인터넷(PokeAPI 스프라이트)에서 받아
// 기기 IndexedDB에 보관한다 (영상과 같은 취급). 이후엔 오프라인에서도 사용.
import { getCharacters, putCharacter } from './db.js';
import { HALL_MONS } from './hall.js'; // 🏆 명예의 전당에서 고르는 환상 셋 (v490 · 순수)

/**
 * 명단: 처음 40마리(Lv1) + 레벨 마일스톤에서 열리는 20마리씩(Lv5·10·15) + 2026-09-20에 더한 60마리(Lv1)
 *       + 2026-09-22 🔢 수학 전용 150마리(`subject: 'math'`, Lv1) + 2026-10-11 📚 국어 전용 150마리(`subject: 'korean'`, Lv1)
 *       + 2026-10-20 🖊️ 논술 전용 100마리(`subject: 'nonsul'`, Lv1) + 2026-10-27 📮 편지 전용 30마리(`subject: 'letter'`, Lv1)
 *       + 2026-11-09 🎹 음악 전용 50마리(`subject: 'music'`, Lv1) + 2026-12-16 🎂 생일 선물 전설 3마리(`subject: 'gift'`, Lv1 — 생일 파티에서 하나만). unlock 없으면 1.
 * 여기에 추가하면 ⚙ "받기"가 없는 것만 받아옴. ★ 늘릴 때 battle.TYPE_OF(타입)·xp.RARITY_IDS(등급)도 같이 — 빠지면 조용히 노말·보통이 된다
 * 이름·타입·등급은 tools/roster_candidates.mjs·tools/math_roster.mjs(PokeAPI)로 받은 것만 쓴다 (기억으로 쓰면 틀린다)
 *
 * subject — 🎯 **어디서 잡히나**만 가른다: 없으면 영어(퍼즐 정답 뒤 잡기), 'math'면 수학(☀️ 완주·개념 편 통과 뒤 잡기),
 *           'korean'이면 📚 국어(글을 다 읽고 별을 새로 받을 때), 'nonsul'이면 🖊️ 논술(그날 처음 끝낸 논술 판),
 *           'letter'면 📮 편지(정말 잘 쓴 영어 답장 — letters.js · 잡히지 않고 친구가 된다),
 *           'music'이면 🎹 음악(🎧 ♪ 다섯 칸 · 📖 책 곡 하루 열 번마다 잡기 기회 — piano.js · v404~v428은 잡기 없이 그냥 왔다 · v429부터 잡기).
 * 도감·파트너·배틀·꾸미기·상점·레벨·코인은 과목이 한 몸이다 (아버님 2026-09-22: "모으는 곳은 한 곳이어야 재미가 안 반감된다").
 * 왜 새 150을 더했나: 아이가 영어(쉬움·🎯 하루 4회)만 골라서, 수학에서만 만나는 얼굴이 있어야 수학으로 간다.
 */
export const ROSTER = [
  { id: 25, ko: '피카츄', en: 'Pikachu' },
  { id: 4, ko: '파이리', en: 'Charmander' },
  { id: 6, ko: '리자몽', en: 'Charizard' },
  { id: 7, ko: '꼬부기', en: 'Squirtle' },
  { id: 9, ko: '거북왕', en: 'Blastoise' },
  { id: 1, ko: '이상해씨', en: 'Bulbasaur' },
  { id: 3, ko: '이상해꽃', en: 'Venusaur' },
  { id: 133, ko: '이브이', en: 'Eevee' },
  { id: 39, ko: '푸린', en: 'Jigglypuff' },
  { id: 52, ko: '나옹', en: 'Meowth' },
  { id: 54, ko: '고라파덕', en: 'Psyduck' },
  { id: 58, ko: '가디', en: 'Growlithe' },
  { id: 94, ko: '팬텀', en: 'Gengar' },
  { id: 130, ko: '갸라도스', en: 'Gyarados' },
  { id: 131, ko: '라프라스', en: 'Lapras' },
  { id: 143, ko: '잠만보', en: 'Snorlax' },
  { id: 149, ko: '망나뇽', en: 'Dragonite' },
  { id: 150, ko: '뮤츠', en: 'Mewtwo' },
  { id: 151, ko: '뮤', en: 'Mew' },
  { id: 152, ko: '치코리타', en: 'Chikorita' },
  { id: 155, ko: '브케인', en: 'Cyndaquil' },
  { id: 158, ko: '리아코', en: 'Totodile' },
  { id: 175, ko: '토게피', en: 'Togepi' },
  { id: 197, ko: '블래키', en: 'Umbreon' },
  { id: 384, ko: '레쿠쟈', en: 'Rayquaza' },
  { id: 393, ko: '팽도리', en: 'Piplup' },
  { id: 448, ko: '루카리오', en: 'Lucario' },
  { id: 658, ko: '개굴닌자', en: 'Greninja' },
  { id: 700, ko: '님피아', en: 'Sylveon' },
  { id: 778, ko: '따라큐', en: 'Mimikyu' },
  { id: 2, ko: '이상해풀', en: 'Ivysaur' },
  { id: 5, ko: '리자드', en: 'Charmeleon' },
  { id: 8, ko: '어니부기', en: 'Wartortle' },
  { id: 172, ko: '피츄', en: 'Pichu' },
  { id: 194, ko: '우파', en: 'Wooper' },
  { id: 280, ko: '랄토스', en: 'Ralts' },
  { id: 447, ko: '리오르', en: 'Riolu' },
  { id: 179, ko: '메리프', en: 'Mareep' },
  { id: 37, ko: '식스테일', en: 'Vulpix' },
  { id: 35, ko: '삐삐', en: 'Clefairy' },
  // ── Lv5에 열림 ──
  { id: 26, ko: '라이츄', en: 'Raichu', unlock: 5 },
  { id: 59, ko: '윈디', en: 'Arcanine', unlock: 5 },
  { id: 68, ko: '괴력몬', en: 'Machamp', unlock: 5 },
  { id: 95, ko: '롱스톤', en: 'Onix', unlock: 5 },
  { id: 104, ko: '탕구리', en: 'Cubone', unlock: 5 },
  { id: 113, ko: '럭키', en: 'Chansey', unlock: 5 },
  { id: 129, ko: '잉어킹', en: 'Magikarp', unlock: 5 },
  { id: 134, ko: '샤미드', en: 'Vaporeon', unlock: 5 },
  { id: 135, ko: '쥬피썬더', en: 'Jolteon', unlock: 5 },
  { id: 136, ko: '부스터', en: 'Flareon', unlock: 5 },
  { id: 12, ko: '버터플', en: 'Butterfree', unlock: 5 },
  { id: 63, ko: '캐이시', en: 'Abra', unlock: 5 },
  { id: 92, ko: '고오스', en: 'Gastly', unlock: 5 },
  { id: 147, ko: '미뇽', en: 'Dratini', unlock: 5 },
  { id: 246, ko: '애버라스', en: 'Larvitar', unlock: 5 },
  { id: 66, ko: '알통몬', en: 'Machop', unlock: 5 },
  { id: 116, ko: '쏘드라', en: 'Horsea', unlock: 5 },
  { id: 187, ko: '통통코', en: 'Hoppip', unlock: 5 },
  { id: 220, ko: '꾸꾸리', en: 'Swinub', unlock: 5 },
  { id: 19, ko: '꼬렛', en: 'Rattata', unlock: 5 },
  // ── Lv10에 열림 ──
  { id: 144, ko: '프리져', en: 'Articuno', unlock: 10 },
  { id: 145, ko: '썬더', en: 'Zapdos', unlock: 10 },
  { id: 146, ko: '파이어', en: 'Moltres', unlock: 10 },
  { id: 196, ko: '에브이', en: 'Espeon', unlock: 10 },
  { id: 248, ko: '마기라스', en: 'Tyranitar', unlock: 10 },
  { id: 249, ko: '루기아', en: 'Lugia', unlock: 10 },
  { id: 250, ko: '칠색조', en: 'Ho-Oh', unlock: 10 },
  { id: 251, ko: '세레비', en: 'Celebi', unlock: 10 },
  { id: 282, ko: '가디안', en: 'Gardevoir', unlock: 10 },
  { id: 445, ko: '한카리아스', en: 'Garchomp', unlock: 10 },
  { id: 65, ko: '후딘', en: 'Alakazam', unlock: 10 },
  { id: 123, ko: '스라크', en: 'Scyther', unlock: 10 },
  { id: 125, ko: '에레브', en: 'Electabuzz', unlock: 10 },
  { id: 137, ko: '폴리곤', en: 'Porygon', unlock: 10 },
  { id: 142, ko: '프테라', en: 'Aerodactyl', unlock: 10 },
  { id: 148, ko: '신뇽', en: 'Dragonair', unlock: 10 },
  { id: 212, ko: '핫삼', en: 'Scizor', unlock: 10 },
  { id: 257, ko: '번치코', en: 'Blaziken', unlock: 10 },
  { id: 260, ko: '대짱이', en: 'Swampert', unlock: 10 },
  { id: 91, ko: '파르셀', en: 'Cloyster', unlock: 10 },
  // ── Lv15에 열림 ──
  { id: 382, ko: '가이오가', en: 'Kyogre', unlock: 15 },
  { id: 383, ko: '그란돈', en: 'Groudon', unlock: 15 },
  { id: 483, ko: '디아루가', en: 'Dialga', unlock: 15 },
  { id: 484, ko: '펄기아', en: 'Palkia', unlock: 15 },
  { id: 487, ko: '기라티나', en: 'Giratina', unlock: 15 },
  { id: 493, ko: '아르세우스', en: 'Arceus', unlock: 15 },
  { id: 643, ko: '레시라무', en: 'Reshiram', unlock: 15 },
  { id: 644, ko: '제크로무', en: 'Zekrom', unlock: 15 },
  { id: 716, ko: '제르네아스', en: 'Xerneas', unlock: 15 },
  { id: 888, ko: '자시안', en: 'Zacian', unlock: 15 },
  { id: 889, ko: '자마젠타', en: 'Zamazenta', unlock: 15 }, // 진우 요청 (2026-09-20) — 자시안의 짝, PokeAPI 889 확인
  { id: 373, ko: '보만다', en: 'Salamence', unlock: 15 },
  { id: 376, ko: '메타그로스', en: 'Metagross', unlock: 15 },
  { id: 380, ko: '라티아스', en: 'Latias', unlock: 15 },
  { id: 381, ko: '라티오스', en: 'Latios', unlock: 15 },
  { id: 386, ko: '테오키스', en: 'Deoxys', unlock: 15 },
  { id: 887, ko: '드래펄트', en: 'Dragapult', unlock: 15 },
  { id: 645, ko: '랜드로스', en: 'Landorus', unlock: 15 },
  { id: 646, ko: '큐레무', en: 'Kyurem', unlock: 15 },
  { id: 800, ko: '네크로즈마', en: 'Necrozma', unlock: 15 },
  { id: 890, ko: '무한다이노', en: 'Eternatus', unlock: 15 },

  // ── 2026-09-20 진우가 흔함·보통을 거의 다 잡아서 60마리 추가 (아버님 요청). 1~9세대 고르게, 전설 없음.
  //    등급은 PokeAPI 포획률로 — ≥120 흔함(42) · 45~119 보통(16, 스타터·아공이류) · <45 희귀(메타몽·앱솔). 전부 Lv1부터
  // 1세대
  { id: 10, ko: '캐터피', en: 'Caterpie' },
  { id: 16, ko: '구구', en: 'Pidgey' },
  { id: 50, ko: '디그다', en: 'Diglett' },
  { id: 60, ko: '발챙이', en: 'Poliwag' },
  { id: 74, ko: '꼬마돌', en: 'Geodude' },
  { id: 79, ko: '야돈', en: 'Slowpoke' },
  { id: 81, ko: '코일', en: 'Magnemite' },
  { id: 132, ko: '메타몽', en: 'Ditto' },
  // 2세대
  { id: 161, ko: '꼬리선', en: 'Sentret' },
  { id: 183, ko: '마릴', en: 'Marill' },
  { id: 185, ko: '꼬지모', en: 'Sudowoodo' },
  { id: 214, ko: '헤라크로스', en: 'Heracross' },
  { id: 216, ko: '깜지곰', en: 'Teddiursa' },
  { id: 228, ko: '델빌', en: 'Houndour' },
  { id: 241, ko: '밀탱크', en: 'Miltank' },
  // 3세대
  { id: 252, ko: '나무지기', en: 'Treecko' },
  { id: 255, ko: '아차모', en: 'Torchic' },
  { id: 258, ko: '물짱이', en: 'Mudkip' },
  { id: 263, ko: '지그제구리', en: 'Zigzagoon' },
  { id: 311, ko: '플러시', en: 'Plusle' },
  { id: 312, ko: '마이농', en: 'Minun' },
  { id: 359, ko: '앱솔', en: 'Absol' },
  // 4세대
  { id: 390, ko: '불꽃숭이', en: 'Chimchar' },
  { id: 399, ko: '비버니', en: 'Bidoof' },
  { id: 403, ko: '꼬링크', en: 'Shinx' },
  { id: 417, ko: '파치리스', en: 'Pachirisu' },
  { id: 418, ko: '브이젤', en: 'Buizel' },
  { id: 427, ko: '이어롤', en: 'Buneary' },
  { id: 443, ko: '딥상어동', en: 'Gible' },
  // 5세대
  { id: 501, ko: '수댕이', en: 'Oshawott' },
  { id: 506, ko: '요테리', en: 'Lillipup' },
  { id: 570, ko: '조로아', en: 'Zorua' },
  { id: 572, ko: '치라미', en: 'Minccino' },
  { id: 587, ko: '에몽가', en: 'Emolga' },
  { id: 607, ko: '불켜미', en: 'Litwick' },
  { id: 613, ko: '코고미', en: 'Cubchoo' },
  // 6세대
  { id: 653, ko: '푸호꼬', en: 'Fennekin' },
  { id: 661, ko: '화살꼬빈', en: 'Fletchling' },
  { id: 674, ko: '판짱', en: 'Pancham' },
  { id: 679, ko: '단칼빙', en: 'Honedge' },
  { id: 702, ko: '데덴네', en: 'Dedenne' },
  { id: 714, ko: '음뱃', en: 'Noibat' },
  // 7세대
  { id: 722, ko: '나몰빼미', en: 'Rowlet' },
  { id: 725, ko: '냐오불', en: 'Litten' },
  { id: 744, ko: '암멍이', en: 'Rockruff' },
  { id: 759, ko: '포곰곰', en: 'Stufful' },
  { id: 761, ko: '달콤아', en: 'Bounsweet' },
  { id: 777, ko: '토게데마루', en: 'Togedemaru' },
  // 8세대
  { id: 813, ko: '염버니', en: 'Scorbunny' },
  { id: 831, ko: '우르', en: 'Wooloo' },
  { id: 835, ko: '멍파치', en: 'Yamper' },
  { id: 872, ko: '누니머기', en: 'Snom' },
  { id: 877, ko: '모르페코', en: 'Morpeko' },
  { id: 885, ko: '드라꼰', en: 'Dreepy' },
  // 9세대
  { id: 909, ko: '뜨아거', en: 'Fuecoco' },
  { id: 915, ko: '맛보돈', en: 'Lechonk' },
  { id: 921, ko: '빠모', en: 'Pawmi' },
  { id: 926, ko: '쫀도기', en: 'Fidough' },
  { id: 940, ko: '찌리비', en: 'Wattrel' },
  { id: 957, ko: '어리짱', en: 'Tinkatink' },
  // ── 🔢 수학 전용 150마리 (2026-09-22, 아버님 결정: 기존 161은 그대로, 새 얼굴을 수학에서만 잡히게 — 흔함 60 · 보통 45 · 희귀 30 · 전설 15) ──
  // 이름·등급·타입은 tools/math_roster.mjs(PokeAPI 종 1..1025 캐시)로 받은 것만. 도감·파트너·배틀·꾸미기는 영어와 한 몸(subject는 🎯 잡기 후보에만 쓴다)
  { id: 17, ko: '피죤', en: 'Pidgeotto', subject: 'math' }, // 흔함 g1
  { id: 20, ko: '레트라', en: 'Raticate', subject: 'math' }, // 흔함 g1
  { id: 21, ko: '깨비참', en: 'Spearow', subject: 'math' }, // 흔함 g1
  { id: 27, ko: '모래두지', en: 'Sandshrew', subject: 'math' }, // 흔함 g1
  { id: 41, ko: '주뱃', en: 'Zubat', subject: 'math' }, // 흔함 g1
  { id: 43, ko: '뚜벅쵸', en: 'Oddish', subject: 'math' }, // 흔함 g1
  { id: 56, ko: '망키', en: 'Mankey', subject: 'math' }, // 흔함 g1
  { id: 77, ko: '포니타', en: 'Ponyta', subject: 'math' }, // 흔함 g1
  { id: 96, ko: '슬리프', en: 'Drowzee', subject: 'math' }, // 흔함 g1
  { id: 100, ko: '찌리리공', en: 'Voltorb', subject: 'math' }, // 흔함 g1
  { id: 111, ko: '뿔카노', en: 'Rhyhorn', subject: 'math' }, // 흔함 g1
  { id: 120, ko: '별가사리', en: 'Staryu', subject: 'math' }, // 흔함 g1
  { id: 163, ko: '부우부', en: 'Hoothoot', subject: 'math' }, // 흔함 g2
  { id: 170, ko: '초라기', en: 'Chinchou', subject: 'math' }, // 흔함 g2
  { id: 191, ko: '해너츠', en: 'Sunkern', subject: 'math' }, // 흔함 g2
  { id: 201, ko: '안농', en: 'Unown', subject: 'math' }, // 흔함 g2
  { id: 204, ko: '피콘', en: 'Pineco', subject: 'math' }, // 흔함 g2
  { id: 206, ko: '노고치', en: 'Dunsparce', subject: 'math' }, // 흔함 g2
  { id: 209, ko: '블루', en: 'Snubbull', subject: 'math' }, // 흔함 g2
  { id: 231, ko: '코코리', en: 'Phanpy', subject: 'math' }, // 흔함 g2
  { id: 261, ko: '포챠나', en: 'Poochyena', subject: 'math' }, // 흔함 g3
  { id: 262, ko: '그라에나', en: 'Mightyena', subject: 'math' }, // 흔함 g3
  { id: 276, ko: '테일로', en: 'Taillow', subject: 'math' }, // 흔함 g3
  { id: 287, ko: '게을로', en: 'Slakoth', subject: 'math' }, // 흔함 g3
  { id: 293, ko: '소곤룡', en: 'Whismur', subject: 'math' }, // 흔함 g3
  { id: 300, ko: '에나비', en: 'Skitty', subject: 'math' }, // 흔함 g3
  { id: 304, ko: '가보리', en: 'Aron', subject: 'math' }, // 흔함 g3
  { id: 320, ko: '고래왕자', en: 'Wailmer', subject: 'math' }, // 흔함 g3
  { id: 328, ko: '톱치', en: 'Trapinch', subject: 'math' }, // 흔함 g3
  { id: 361, ko: '눈꼬마', en: 'Snorunt', subject: 'math' }, // 흔함 g3
  { id: 396, ko: '찌르꼬', en: 'Starly', subject: 'math' }, // 흔함 g4
  { id: 404, ko: '럭시오', en: 'Luxio', subject: 'math' }, // 흔함 g4
  { id: 415, ko: '세꿀버리', en: 'Combee', subject: 'math' }, // 흔함 g4
  { id: 420, ko: '체리버', en: 'Cherubi', subject: 'math' }, // 흔함 g4
  { id: 431, ko: '나옹마', en: 'Glameow', subject: 'math' }, // 흔함 g4
  { id: 449, ko: '히포포타스', en: 'Hippopotas', subject: 'math' }, // 흔함 g4
  { id: 453, ko: '삐딱구리', en: 'Croagunk', subject: 'math' }, // 흔함 g4
  { id: 507, ko: '하데리어', en: 'Herdier', subject: 'math' }, // 흔함 g5
  { id: 509, ko: '쌔비냥', en: 'Purrloin', subject: 'math' }, // 흔함 g5
  { id: 519, ko: '콩둘기', en: 'Pidove', subject: 'math' }, // 흔함 g5
  { id: 551, ko: '깜눈크', en: 'Sandile', subject: 'math' }, // 흔함 g5
  { id: 580, ko: '꼬지보리', en: 'Ducklett', subject: 'math' }, // 흔함 g5
  { id: 595, ko: '파쪼옥', en: 'Joltik', subject: 'math' }, // 흔함 g5
  { id: 627, ko: '수리둥보', en: 'Rufflet', subject: 'math' }, // 흔함 g5
  { id: 659, ko: '파르빗', en: 'Bunnelby', subject: 'math' }, // 흔함 g6
  { id: 662, ko: '불화살빈', en: 'Fletchinder', subject: 'math' }, // 흔함 g6
  { id: 667, ko: '레오꼬', en: 'Litleo', subject: 'math' }, // 흔함 g6
  { id: 677, ko: '냐스퍼', en: 'Espurr', subject: 'math' }, // 흔함 g6
  { id: 710, ko: '호바귀', en: 'Pumpkaboo', subject: 'math' }, // 흔함 g6
  { id: 731, ko: '콕코구리', en: 'Pikipek', subject: 'math' }, // 흔함 g7
  { id: 736, ko: '턱지충이', en: 'Grubbin', subject: 'math' }, // 흔함 g7
  { id: 742, ko: '에블리', en: 'Cutiefly', subject: 'math' }, // 흔함 g7
  { id: 749, ko: '머드나기', en: 'Mudbray', subject: 'math' }, // 흔함 g7
  { id: 819, ko: '탐리스', en: 'Skwovet', subject: 'math' }, // 흔함 g8
  { id: 827, ko: '훔처우', en: 'Nickit', subject: 'math' }, // 흔함 g8
  { id: 833, ko: '깨물부기', en: 'Chewtle', subject: 'math' }, // 흔함 g8
  { id: 856, ko: '몸지브림', en: 'Hatenna', subject: 'math' }, // 흔함 g8
  { id: 924, ko: '두리쥐', en: 'Tandemaus', subject: 'math' }, // 흔함 g9
  { id: 938, ko: '빈나두', en: 'Tadbulb', subject: 'math' }, // 흔함 g9
  { id: 967, ko: '모토마', en: 'Cyclizar', subject: 'math' }, // 흔함 g9
  { id: 38, ko: '나인테일', en: 'Ninetales', subject: 'math' }, // 보통 g1
  { id: 55, ko: '골덕', en: 'Golduck', subject: 'math' }, // 보통 g1
  { id: 64, ko: '윤겔라', en: 'Kadabra', subject: 'math' }, // 보통 g1
  { id: 93, ko: '고우스트', en: 'Haunter', subject: 'math' }, // 보통 g1
  { id: 105, ko: '텅구리', en: 'Marowak', subject: 'math' }, // 보통 g1
  { id: 115, ko: '캥카', en: 'Kangaskhan', subject: 'math' }, // 보통 g1
  { id: 127, ko: '쁘사이저', en: 'Pinsir', subject: 'math' }, // 보통 g1
  { id: 128, ko: '켄타로스', en: 'Tauros', subject: 'math' }, // 보통 g1
  { id: 156, ko: '마그케인', en: 'Quilava', subject: 'math' }, // 보통 g2
  { id: 159, ko: '엘리게이', en: 'Croconaw', subject: 'math' }, // 보통 g2
  { id: 169, ko: '크로뱃', en: 'Crobat', subject: 'math' }, // 보통 g2
  { id: 184, ko: '마릴리', en: 'Azumarill', subject: 'math' }, // 보통 g2
  { id: 199, ko: '야도킹', en: 'Slowking', subject: 'math' }, // 보통 g2
  { id: 229, ko: '헬가', en: 'Houndoom', subject: 'math' }, // 보통 g2
  { id: 247, ko: '데기라스', en: 'Pupitar', subject: 'math' }, // 보통 g2
  { id: 256, ko: '영치코', en: 'Combusken', subject: 'math' }, // 보통 g3
  { id: 259, ko: '늪짱이', en: 'Marshtomp', subject: 'math' }, // 보통 g3
  { id: 319, ko: '샤크니아', en: 'Sharpedo', subject: 'math' }, // 보통 g3
  { id: 350, ko: '밀로틱', en: 'Milotic', subject: 'math' }, // 보통 g3
  { id: 371, ko: '아공이', en: 'Bagon', subject: 'math' }, // 보통 g3
  { id: 372, ko: '쉘곤', en: 'Shelgon', subject: 'math' }, // 보통 g3
  { id: 387, ko: '모부기', en: 'Turtwig', subject: 'math' }, // 보통 g4
  { id: 391, ko: '파이숭이', en: 'Monferno', subject: 'math' }, // 보통 g4
  { id: 394, ko: '팽태자', en: 'Prinplup', subject: 'math' }, // 보통 g4
  { id: 444, ko: '한바이트', en: 'Gabite', subject: 'math' }, // 보통 g4
  { id: 461, ko: '포푸니라', en: 'Weavile', subject: 'math' }, // 보통 g4
  { id: 470, ko: '리피아', en: 'Leafeon', subject: 'math' }, // 보통 g4
  { id: 471, ko: '글레이시아', en: 'Glaceon', subject: 'math' }, // 보통 g4
  { id: 498, ko: '뚜꾸리', en: 'Tepig', subject: 'math' }, // 보통 g5
  { id: 571, ko: '조로아크', en: 'Zoroark', subject: 'math' }, // 보통 g5
  { id: 614, ko: '툰베어', en: 'Beartic', subject: 'math' }, // 보통 g5
  { id: 625, ko: '절각참', en: 'Bisharp', subject: 'math' }, // 보통 g5
  { id: 634, ko: '디헤드', en: 'Zweilous', subject: 'math' }, // 보통 g5
  { id: 656, ko: '개구마르', en: 'Froakie', subject: 'math' }, // 보통 g6
  { id: 657, ko: '개굴반장', en: 'Frogadier', subject: 'math' }, // 보통 g6
  { id: 697, ko: '견고라스', en: 'Tyrantrum', subject: 'math' }, // 보통 g6
  { id: 701, ko: '루차불', en: 'Hawlucha', subject: 'math' }, // 보통 g6
  { id: 728, ko: '누리공', en: 'Popplio', subject: 'math' }, // 보통 g7
  { id: 745, ko: '루가루암', en: 'Lycanroc', subject: 'math' }, // 보통 g7
  { id: 776, ko: '폭거북스', en: 'Turtonator', subject: 'math' }, // 보통 g7
  { id: 816, ko: '울머기', en: 'Sobble', subject: 'math' }, // 보통 g8
  { id: 849, ko: '스트린더', en: 'Toxtricity', subject: 'math' }, // 보통 g8
  { id: 884, ko: '두랄루돈', en: 'Duraludon', subject: 'math' }, // 보통 g8
  { id: 912, ko: '꾸왁스', en: 'Quaxly', subject: 'math' }, // 보통 g9
  { id: 1000, ko: '타부자고', en: 'Gholdengo', subject: 'math' }, // 보통 g9
  { id: 34, ko: '니드킹', en: 'Nidoking', subject: 'math' }, // 희귀 g1
  { id: 36, ko: '픽시', en: 'Clefable', subject: 'math' }, // 희귀 g1
  { id: 76, ko: '딱구리', en: 'Golem', subject: 'math' }, // 희귀 g1
  { id: 157, ko: '블레이범', en: 'Typhlosion', subject: 'math' }, // 희귀 g2
  { id: 160, ko: '장크로다일', en: 'Feraligatr', subject: 'math' }, // 희귀 g2
  { id: 181, ko: '전룡', en: 'Ampharos', subject: 'math' }, // 희귀 g2
  { id: 208, ko: '강철톤', en: 'Steelix', subject: 'math' }, // 희귀 g2
  { id: 254, ko: '나무킹', en: 'Sceptile', subject: 'math' }, // 희귀 g3
  { id: 306, ko: '보스로라', en: 'Aggron', subject: 'math' }, // 희귀 g3
  { id: 330, ko: '플라이곤', en: 'Flygon', subject: 'math' }, // 희귀 g3
  { id: 375, ko: '메탕구', en: 'Metang', subject: 'math' }, // 희귀 g3
  { id: 392, ko: '초염몽', en: 'Infernape', subject: 'math' }, // 희귀 g4
  { id: 395, ko: '엠페르트', en: 'Empoleon', subject: 'math' }, // 희귀 g4
  { id: 405, ko: '렌트라', en: 'Luxray', subject: 'math' }, // 희귀 g4
  { id: 468, ko: '토게키스', en: 'Togekiss', subject: 'math' }, // 희귀 g4
  { id: 500, ko: '염무왕', en: 'Emboar', subject: 'math' }, // 희귀 g5
  { id: 503, ko: '대검귀', en: 'Samurott', subject: 'math' }, // 희귀 g5
  { id: 612, ko: '액스라이즈', en: 'Haxorus', subject: 'math' }, // 희귀 g5
  { id: 635, ko: '삼삼드래', en: 'Hydreigon', subject: 'math' }, // 희귀 g5
  { id: 655, ko: '마폭시', en: 'Delphox', subject: 'math' }, // 희귀 g6
  { id: 681, ko: '킬가르도', en: 'Aegislash', subject: 'math' }, // 희귀 g6
  { id: 706, ko: '미끄래곤', en: 'Goodra', subject: 'math' }, // 희귀 g6
  { id: 727, ko: '어흥염', en: 'Incineroar', subject: 'math' }, // 희귀 g7
  { id: 730, ko: '누리레느', en: 'Primarina', subject: 'math' }, // 희귀 g7
  { id: 815, ko: '에이스번', en: 'Cinderace', subject: 'math' }, // 희귀 g8
  { id: 818, ko: '인텔리레온', en: 'Inteleon', subject: 'math' }, // 희귀 g8
  { id: 823, ko: '아머까오', en: 'Corviknight', subject: 'math' }, // 희귀 g8
  { id: 908, ko: '마스카나', en: 'Meowscarada', subject: 'math' }, // 희귀 g9
  { id: 914, ko: '웨이니발', en: 'Quaquaval', subject: 'math' }, // 희귀 g9
  { id: 998, ko: '드닐레이브', en: 'Baxcalibur', subject: 'math' }, // 희귀 g9
  { id: 243, ko: '라이코', en: 'Raikou', subject: 'math' }, // 전설 g2
  { id: 244, ko: '앤테이', en: 'Entei', subject: 'math' }, // 전설 g2
  { id: 245, ko: '스이쿤', en: 'Suicune', subject: 'math' }, // 전설 g2
  { id: 379, ko: '레지스틸', en: 'Registeel', subject: 'math' }, // 전설 g3
  { id: 385, ko: '지라치', en: 'Jirachi', subject: 'math' }, // 전설 g3
  { id: 491, ko: '다크라이', en: 'Darkrai', subject: 'math' }, // 전설 g4
  { id: 492, ko: '쉐이미', en: 'Shaymin', subject: 'math' }, // 전설 g4
  { id: 494, ko: '비크티니', en: 'Victini', subject: 'math' }, // 전설 g5
  { id: 717, ko: '이벨타르', en: 'Yveltal', subject: 'math' }, // 전설 g6
  { id: 791, ko: '솔가레오', en: 'Solgaleo', subject: 'math' }, // 전설 g7
  { id: 792, ko: '루나아라', en: 'Lunala', subject: 'math' }, // 전설 g7
  { id: 807, ko: '제라오라', en: 'Zeraora', subject: 'math' }, // 전설 g7
  { id: 893, ko: '자루도', en: 'Zarude', subject: 'math' }, // 전설 g8
  { id: 1007, ko: '코라이돈', en: 'Koraidon', subject: 'math' }, // 전설 g9
  { id: 1008, ko: '미라이돈', en: 'Miraidon', subject: 'math' }, // 전설 g9
  // 🧬 줄기를 잇는 **중간 단계** 20 (2026-09-27) — 명단을 등급으로만 짜서 가운데가 통째로 빠져 있었다.
  // 뚜꾸리(보통)와 염무왕(희귀)은 있는데 차오꿀이 없어 **뚜꾸리는 영원히 진화를 못 했다**. 같은 모양이 20줄기.
  // 과목은 **시작형을 따른다** — 줄기는 시작한 과목에서 자라다가 마지막 진화에서만 과목이 바뀐다.
  // 등급은 PokeAPI 포획률 그대로(≥120 흔함 · 45~119 보통) — 희귀가 하나도 없어야 알 목표로 끼어들지 않는다
  { id: 67, ko: '근육몬', en: 'Machoke' }, // 보통 · 알통몬→근육몬→괴력몬
  { id: 11, ko: '단데기', en: 'Metapod' }, // 흔함 · 캐터피→단데기→버터플
  { id: 281, ko: '킬리아', en: 'Kirlia' }, // 흔함 · 랄토스→킬리아→가디안
  { id: 886, ko: '드래런치', en: 'Drakloak' }, // 보통 · 드라꼰→드래런치→드래펄트
  { id: 42, ko: '골뱃', en: 'Golbat', subject: 'math' }, // 보통 · 주뱃→골뱃→크로뱃
  { id: 75, ko: '데구리', en: 'Graveler' }, // 흔함 · 꼬마돌→데구리→딱구리
  { id: 180, ko: '보송송', en: 'Flaaffy' }, // 흔함 · 메리프→보송송→전룡
  { id: 253, ko: '나무돌이', en: 'Grovyle' }, // 보통 · 나무지기→나무돌이→나무킹
  { id: 305, ko: '갱도라', en: 'Lairon', subject: 'math' }, // 보통 · 가보리→갱도라→보스로라
  { id: 329, ko: '비브라바', en: 'Vibrava', subject: 'math' }, // 흔함 · 톱치→비브라바→플라이곤
  { id: 176, ko: '토게틱', en: 'Togetic' }, // 보통 · 토게피→토게틱→토게키스
  { id: 499, ko: '차오꿀', en: 'Pignite', subject: 'math' }, // 보통 · 뚜꾸리→차오꿀→염무왕
  { id: 502, ko: '쌍검자비', en: 'Dewott' }, // 보통 · 수댕이→쌍검자비→대검귀
  { id: 654, ko: '테르나', en: 'Braixen' }, // 보통 · 푸호꼬→테르나→마폭시
  { id: 680, ko: '쌍검킬', en: 'Doublade' }, // 보통 · 단칼빙→쌍검킬→킬가르도
  { id: 726, ko: '냐오히트', en: 'Torracat' }, // 보통 · 냐오불→냐오히트→어흥염
  { id: 729, ko: '키요공', en: 'Brionne', subject: 'math' }, // 보통 · 누리공→키요공→누리레느
  { id: 814, ko: '래비풋', en: 'Raboot' }, // 보통 · 염버니→래비풋→에이스번
  { id: 817, ko: '누겔레온', en: 'Drizzile', subject: 'math' }, // 보통 · 울머기→누겔레온→인텔리레온
  { id: 913, ko: '아꾸왁', en: 'Quaxwell', subject: 'math' }, // 보통 · 꾸왁스→아꾸왁→웨이니발
  // 🌌 울트라비스트 (2026-09-27) — 🕳 울트라홀이 열려야 잡기에 나온다. ⚪ 비스트볼이 있어야 제대로 잡힌다
  // 2026-09-28 아버님: "3마리만 랜덤으로 골라서 영어에서 나올 수 있도록" → tools/picks_260928.mjs(씨앗 20260928)가
  //   텅비드·매시붕·전수목을 뽑았다. 이 셋은 **영어**(subject 없음), 나머지 8마리는 수학.
  //   울트라홀은 **하나**다 — 💎 스페셜 배지 여덟 개(수학)로 열리면 두 과목 모두에서 나온다 (아버님 결정)
  { id: 793, ko: '텅비드', en: 'Nihilego' },
  { id: 794, ko: '매시붕', en: 'Buzzwole' },
  { id: 795, ko: '페로코체', en: 'Pheromosa', subject: 'math' },
  { id: 796, ko: '전수목', en: 'Xurkitree' },
  { id: 797, ko: '철화구야', en: 'Celesteela', subject: 'math' },
  { id: 798, ko: '종이신도', en: 'Kartana', subject: 'math' },
  { id: 799, ko: '악식킹', en: 'Guzzlord', subject: 'math' },
  { id: 803, ko: '베베놈', en: 'Poipole', subject: 'math' },
  { id: 804, ko: '아고용', en: 'Naganadel', subject: 'math' },
  { id: 805, ko: '차곡차곡', en: 'Stakataka', subject: 'math' },
  { id: 806, ko: '두파팡', en: 'Blacephalon', subject: 'math' },
  // ── 📚 국어 전용 150마리 (2026-10-11, 아버님 "국어에서만 나오는 포켓몬 흔함부터 전설까지 수학 비율처럼 150마리") ──
  // 흔함 60 · 보통 45 · 희귀 30 · 전설 15 (수학과 같은 비율) · 명단 밖 진화 가족을 통째로(진화가 국어 안에서 이어지게) ·
  // 이름·등급·타입은 tools/math_roster.mjs(PokeAPI)로 받은 것만 — 전설은 지식·감정·의지의 호수 셋·노래하는 메로엣타·성검사·카푸·마기아나·마샤도
  { id: 495, ko: '주리비얀', en: 'Snivy', subject: 'korean' },
  { id: 496, ko: '샤비', en: 'Servine', subject: 'korean' },
  { id: 497, ko: '샤로다', en: 'Serperior', subject: 'korean' },
  { id: 650, ko: '도치마론', en: 'Chespin', subject: 'korean' },
  { id: 651, ko: '도치보구', en: 'Quilladin', subject: 'korean' },
  { id: 652, ko: '브리가론', en: 'Chesnaught', subject: 'korean' },
  { id: 810, ko: '흥나숭', en: 'Grookey', subject: 'korean' },
  { id: 811, ko: '채키몽', en: 'Thwackey', subject: 'korean' },
  { id: 812, ko: '고릴타', en: 'Rillaboom', subject: 'korean' },
  { id: 270, ko: '연꽃몬', en: 'Lotad', subject: 'korean' },
  { id: 271, ko: '로토스', en: 'Lombre', subject: 'korean' },
  { id: 272, ko: '로파파', en: 'Ludicolo', subject: 'korean' },
  { id: 273, ko: '도토링', en: 'Seedot', subject: 'korean' },
  { id: 274, ko: '잎새코', en: 'Nuzleaf', subject: 'korean' },
  { id: 275, ko: '다탱구', en: 'Shiftry', subject: 'korean' },
  { id: 363, ko: '대굴레오', en: 'Spheal', subject: 'korean' },
  { id: 364, ko: '씨레오', en: 'Sealeo', subject: 'korean' },
  { id: 365, ko: '씨카이저', en: 'Walrein', subject: 'korean' },
  { id: 355, ko: '해골몽', en: 'Duskull', subject: 'korean' },
  { id: 356, ko: '미라몽', en: 'Dusclops', subject: 'korean' },
  { id: 477, ko: '야느와르몽', en: 'Dusknoir', subject: 'korean' },
  { id: 290, ko: '토중몬', en: 'Nincada', subject: 'korean' },
  { id: 291, ko: '아이스크', en: 'Ninjask', subject: 'korean' },
  { id: 292, ko: '껍질몬', en: 'Shedinja', subject: 'korean' },
  { id: 366, ko: '진주몽', en: 'Clamperl', subject: 'korean' },
  { id: 367, ko: '헌테일', en: 'Huntail', subject: 'korean' },
  { id: 368, ko: '분홍장이', en: 'Gorebyss', subject: 'korean' },
  { id: 412, ko: '도롱충이', en: 'Burmy', subject: 'korean' },
  { id: 413, ko: '도롱마담', en: 'Wormadam', subject: 'korean' },
  { id: 414, ko: '나메일', en: 'Mothim', subject: 'korean' },
  { id: 532, ko: '으랏차', en: 'Timburr', subject: 'korean' },
  { id: 533, ko: '토쇠골', en: 'Gurdurr', subject: 'korean' },
  { id: 534, ko: '노보청', en: 'Conkeldurr', subject: 'korean' },
  { id: 535, ko: '동챙이', en: 'Tympole', subject: 'korean' },
  { id: 536, ko: '두까비', en: 'Palpitoad', subject: 'korean' },
  { id: 537, ko: '두빅굴', en: 'Seismitoad', subject: 'korean' },
  { id: 540, ko: '두르보', en: 'Sewaddle', subject: 'korean' },
  { id: 541, ko: '두르쿤', en: 'Swadloon', subject: 'korean' },
  { id: 542, ko: '모아머', en: 'Leavanny', subject: 'korean' },
  { id: 543, ko: '마디네', en: 'Venipede', subject: 'korean' },
  { id: 544, ko: '휠구', en: 'Whirlipede', subject: 'korean' },
  { id: 545, ko: '펜드라', en: 'Scolipede', subject: 'korean' },
  { id: 577, ko: '유니란', en: 'Solosis', subject: 'korean' },
  { id: 578, ko: '듀란', en: 'Duosion', subject: 'korean' },
  { id: 579, ko: '란쿨루스', en: 'Reuniclus', subject: 'korean' },
  { id: 574, ko: '고디탱', en: 'Gothita', subject: 'korean' },
  { id: 575, ko: '고디보미', en: 'Gothorita', subject: 'korean' },
  { id: 576, ko: '고디모아젤', en: 'Gothitelle', subject: 'korean' },
  { id: 582, ko: '바닐프티', en: 'Vanillite', subject: 'korean' },
  { id: 583, ko: '바닐리치', en: 'Vanillish', subject: 'korean' },
  { id: 584, ko: '배바닐라', en: 'Vanilluxe', subject: 'korean' },
  { id: 599, ko: '기어르', en: 'Klink', subject: 'korean' },
  { id: 600, ko: '기기어르', en: 'Klang', subject: 'korean' },
  { id: 601, ko: '기기기어르', en: 'Klinklang', subject: 'korean' },
  { id: 602, ko: '저리어', en: 'Tynamo', subject: 'korean' },
  { id: 603, ko: '저리릴', en: 'Eelektrik', subject: 'korean' },
  { id: 604, ko: '저리더프', en: 'Eelektross', subject: 'korean' },
  { id: 524, ko: '단굴', en: 'Roggenrola', subject: 'korean' },
  { id: 525, ko: '암트르', en: 'Boldore', subject: 'korean' },
  { id: 526, ko: '기가이어스', en: 'Gigalith', subject: 'korean' },
  { id: 664, ko: '분이벌레', en: 'Scatterbug', subject: 'korean' },
  { id: 665, ko: '분떠도리', en: 'Spewpa', subject: 'korean' },
  { id: 666, ko: '비비용', en: 'Vivillon', subject: 'korean' },
  { id: 669, ko: '플라베베', en: 'Flabébé', subject: 'korean' },
  { id: 670, ko: '플라엣테', en: 'Floette', subject: 'korean' },
  { id: 671, ko: '플라제스', en: 'Florges', subject: 'korean' },
  { id: 782, ko: '짜랑꼬', en: 'Jangmo-o', subject: 'korean' },
  { id: 783, ko: '짜랑고우', en: 'Hakamo-o', subject: 'korean' },
  { id: 784, ko: '짜랑고우거', en: 'Kommo-o', subject: 'korean' },
  { id: 824, ko: '두루지벌레', en: 'Blipbug', subject: 'korean' },
  { id: 825, ko: '레돔벌레', en: 'Dottler', subject: 'korean' },
  { id: 826, ko: '이올브', en: 'Orbeetle', subject: 'korean' },
  { id: 837, ko: '탄동', en: 'Rolycoly', subject: 'korean' },
  { id: 838, ko: '탄차곤', en: 'Carkol', subject: 'korean' },
  { id: 839, ko: '석탄산', en: 'Coalossal', subject: 'korean' },
  { id: 859, ko: '메롱꿍', en: 'Impidimp', subject: 'korean' },
  { id: 860, ko: '쏘겨모', en: 'Morgrem', subject: 'korean' },
  { id: 861, ko: '오롱털', en: 'Grimmsnarl', subject: 'korean' },
  { id: 840, ko: '과사삭벌레', en: 'Applin', subject: 'korean' },
  { id: 841, ko: '애프룡', en: 'Flapple', subject: 'korean' },
  { id: 842, ko: '단지래플', en: 'Appletun', subject: 'korean' },
  { id: 1011, ko: '과미르', en: 'Dipplin', subject: 'korean' },
  { id: 1019, ko: '과미드라', en: 'Hydrapple', subject: 'korean' },
  { id: 928, ko: '미니브', en: 'Smoliv', subject: 'korean' },
  { id: 929, ko: '올리뇨', en: 'Dolliv', subject: 'korean' },
  { id: 930, ko: '올리르바', en: 'Arboliva', subject: 'korean' },
  { id: 932, ko: '베베솔트', en: 'Nacli', subject: 'korean' },
  { id: 933, ko: '스태솔트', en: 'Naclstack', subject: 'korean' },
  { id: 934, ko: '콜로솔트', en: 'Garganacl', subject: 'korean' },
  { id: 935, ko: '카르본', en: 'Charcadet', subject: 'korean' },
  { id: 936, ko: '카디나르마', en: 'Armarouge', subject: 'korean' },
  { id: 937, ko: '파라블레이즈', en: 'Ceruledge', subject: 'korean' },
  { id: 13, ko: '뿔충이', en: 'Weedle', subject: 'korean' },
  { id: 14, ko: '딱충이', en: 'Kakuna', subject: 'korean' },
  { id: 15, ko: '독침붕', en: 'Beedrill', subject: 'korean' },
  { id: 29, ko: '니드런♀', en: 'Nidoran♀', subject: 'korean' },
  { id: 30, ko: '니드리나', en: 'Nidorina', subject: 'korean' },
  { id: 31, ko: '니드퀸', en: 'Nidoqueen', subject: 'korean' },
  { id: 165, ko: '레디바', en: 'Ledyba', subject: 'korean' },
  { id: 166, ko: '레디안', en: 'Ledian', subject: 'korean' },
  { id: 167, ko: '페이검', en: 'Spinarak', subject: 'korean' },
  { id: 168, ko: '아리아도스', en: 'Ariados', subject: 'korean' },
  { id: 177, ko: '네이티', en: 'Natu', subject: 'korean' },
  { id: 178, ko: '네이티오', en: 'Xatu', subject: 'korean' },
  { id: 218, ko: '마그마그', en: 'Slugma', subject: 'korean' },
  { id: 219, ko: '마그카르고', en: 'Magcargo', subject: 'korean' },
  { id: 223, ko: '총어', en: 'Remoraid', subject: 'korean' },
  { id: 224, ko: '대포무노', en: 'Octillery', subject: 'korean' },
  { id: 401, ko: '귀뚤뚜기', en: 'Kricketot', subject: 'korean' },
  { id: 402, ko: '귀뚤톡크', en: 'Kricketune', subject: 'korean' },
  { id: 422, ko: '깝질무', en: 'Shellos', subject: 'korean' },
  { id: 423, ko: '트리토돈', en: 'Gastrodon', subject: 'korean' },
  { id: 425, ko: '흔들풍손', en: 'Drifloon', subject: 'korean' },
  { id: 426, ko: '둥실라이드', en: 'Drifblim', subject: 'korean' },
  { id: 434, ko: '스컹뿡', en: 'Stunky', subject: 'korean' },
  { id: 435, ko: '스컹탱크', en: 'Skuntank', subject: 'korean' },
  { id: 436, ko: '동미러', en: 'Bronzor', subject: 'korean' },
  { id: 437, ko: '동탁군', en: 'Bronzong', subject: 'korean' },
  { id: 451, ko: '스콜피', en: 'Skorupi', subject: 'korean' },
  { id: 452, ko: '드래피온', en: 'Drapion', subject: 'korean' },
  { id: 456, ko: '형광어', en: 'Finneon', subject: 'korean' },
  { id: 457, ko: '네오라이트', en: 'Lumineon', subject: 'korean' },
  { id: 459, ko: '눈쓰개', en: 'Snover', subject: 'korean' },
  { id: 460, ko: '눈설왕', en: 'Abomasnow', subject: 'korean' },
  { id: 511, ko: '야나프', en: 'Pansage', subject: 'korean' },
  { id: 512, ko: '야나키', en: 'Simisage', subject: 'korean' },
  { id: 513, ko: '바오프', en: 'Pansear', subject: 'korean' },
  { id: 514, ko: '바오키', en: 'Simisear', subject: 'korean' },
  { id: 138, ko: '암나이트', en: 'Omanyte', subject: 'korean' },
  { id: 139, ko: '암스타', en: 'Omastar', subject: 'korean' },
  { id: 140, ko: '투구', en: 'Kabuto', subject: 'korean' },
  { id: 141, ko: '투구푸스', en: 'Kabutops', subject: 'korean' },
  { id: 408, ko: '두개도스', en: 'Cranidos', subject: 'korean' },
  { id: 409, ko: '램펄드', en: 'Rampardos', subject: 'korean' },
  { id: 225, ko: '딜리버드', en: 'Delibird', subject: 'korean' },
  { id: 480, ko: '유크시', en: 'Uxie', subject: 'korean' },
  { id: 481, ko: '엠라이트', en: 'Mesprit', subject: 'korean' },
  { id: 482, ko: '아그놈', en: 'Azelf', subject: 'korean' },
  { id: 488, ko: '크레세리아', en: 'Cresselia', subject: 'korean' },
  { id: 490, ko: '마나피', en: 'Manaphy', subject: 'korean' },
  { id: 648, ko: '메로엣타', en: 'Meloetta', subject: 'korean' },
  { id: 638, ko: '코바르온', en: 'Cobalion', subject: 'korean' },
  { id: 639, ko: '테라키온', en: 'Terrakion', subject: 'korean' },
  { id: 640, ko: '비리디온', en: 'Virizion', subject: 'korean' },
  { id: 785, ko: '카푸꼬꼬꼭', en: 'Tapu Koko', subject: 'korean' },
  { id: 786, ko: '카푸나비나', en: 'Tapu Lele', subject: 'korean' },
  { id: 787, ko: '카푸브루루', en: 'Tapu Bulu', subject: 'korean' },
  { id: 788, ko: '카푸느지느', en: 'Tapu Fini', subject: 'korean' },
  { id: 801, ko: '마기아나', en: 'Magearna', subject: 'korean' },
  { id: 802, ko: '마샤도', en: 'Marshadow', subject: 'korean' },
  // 🖊️ 논술 전용 100 (2026-10-20) — tools/roster_candidates.mjs(PokeAPI)로 받은 이름 · 흔함 40 · 보통 30 · 희귀 20 · 전설 10 · 진화 가족째
  { id: 69, ko: '모다피', en: 'Bellsprout', subject: 'nonsul' },
  { id: 70, ko: '우츠동', en: 'Weepinbell', subject: 'nonsul' },
  { id: 71, ko: '우츠보트', en: 'Victreebel', subject: 'nonsul' },
  { id: 108, ko: '내루미', en: 'Lickitung', subject: 'nonsul' },
  { id: 463, ko: '내룸벨트', en: 'Lickilicky', subject: 'nonsul' },
  { id: 114, ko: '덩쿠리', en: 'Tangela', subject: 'nonsul' },
  { id: 465, ko: '덩쿠림보', en: 'Tangrowth', subject: 'nonsul' },
  { id: 193, ko: '왕자리', en: 'Yanma', subject: 'nonsul' },
  { id: 469, ko: '메가자리', en: 'Yanmega', subject: 'nonsul' },
  { id: 198, ko: '니로우', en: 'Murkrow', subject: 'nonsul' },
  { id: 430, ko: '돈크로우', en: 'Honchkrow', subject: 'nonsul' },
  { id: 207, ko: '글라이거', en: 'Gligar', subject: 'nonsul' },
  { id: 472, ko: '글라이온', en: 'Gliscor', subject: 'nonsul' },
  { id: 240, ko: '마그비', en: 'Magby', subject: 'nonsul' },
  { id: 126, ko: '마그마', en: 'Magmar', subject: 'nonsul' },
  { id: 467, ko: '마그마번', en: 'Magmortar', subject: 'nonsul' },
  { id: 265, ko: '개무소', en: 'Wurmple', subject: 'nonsul' },
  { id: 266, ko: '실쿤', en: 'Silcoon', subject: 'nonsul' },
  { id: 267, ko: '뷰티플라이', en: 'Beautifly', subject: 'nonsul' },
  { id: 268, ko: '카스쿤', en: 'Cascoon', subject: 'nonsul' },
  { id: 269, ko: '독케일', en: 'Dustox', subject: 'nonsul' },
  { id: 406, ko: '꼬몽울', en: 'Budew', subject: 'nonsul' },
  { id: 315, ko: '로젤리아', en: 'Roselia', subject: 'nonsul' },
  { id: 407, ko: '로즈레이드', en: 'Roserade', subject: 'nonsul' },
  { id: 439, ko: '흉내내', en: 'Mime Jr.', subject: 'nonsul' },
  { id: 122, ko: '마임맨', en: 'Mr. Mime', subject: 'nonsul' },
  { id: 866, ko: '마임꽁꽁', en: 'Mr. Rime', subject: 'nonsul' },
  { id: 441, ko: '페라페', en: 'Chatot', subject: 'nonsul' },
  { id: 458, ko: '타만타', en: 'Mantyke', subject: 'nonsul' },
  { id: 226, ko: '만타인', en: 'Mantine', subject: 'nonsul' },
  { id: 636, ko: '활화르바', en: 'Larvesta', subject: 'nonsul' },
  { id: 637, ko: '불카모스', en: 'Volcarona', subject: 'nonsul' },
  { id: 774, ko: '메테노', en: 'Minior', subject: 'nonsul' },
  { id: 222, ko: '코산호', en: 'Corsola', subject: 'nonsul' },
  { id: 864, ko: '산호르곤', en: 'Cursola', subject: 'nonsul' },
  { id: 227, ko: '무장조', en: 'Skarmory', subject: 'nonsul' },
  { id: 369, ko: '시라칸', en: 'Relicanth', subject: 'nonsul' },
  { id: 23, ko: '아보', en: 'Ekans', subject: 'nonsul' },
  { id: 24, ko: '아보크', en: 'Arbok', subject: 'nonsul' },
  { id: 46, ko: '파라스', en: 'Paras', subject: 'nonsul' },
  { id: 47, ko: '파라섹트', en: 'Parasect', subject: 'nonsul' },
  { id: 48, ko: '콘팡', en: 'Venonat', subject: 'nonsul' },
  { id: 49, ko: '도나리', en: 'Venomoth', subject: 'nonsul' },
  { id: 72, ko: '왕눈해', en: 'Tentacool', subject: 'nonsul' },
  { id: 73, ko: '독파리', en: 'Tentacruel', subject: 'nonsul' },
  { id: 84, ko: '두두', en: 'Doduo', subject: 'nonsul' },
  { id: 85, ko: '두트리오', en: 'Dodrio', subject: 'nonsul' },
  { id: 86, ko: '쥬쥬', en: 'Seel', subject: 'nonsul' },
  { id: 87, ko: '쥬레곤', en: 'Dewgong', subject: 'nonsul' },
  { id: 88, ko: '질퍽이', en: 'Grimer', subject: 'nonsul' },
  { id: 89, ko: '질뻐기', en: 'Muk', subject: 'nonsul' },
  { id: 98, ko: '크랩', en: 'Krabby', subject: 'nonsul' },
  { id: 99, ko: '킹크랩', en: 'Kingler', subject: 'nonsul' },
  { id: 109, ko: '또가스', en: 'Koffing', subject: 'nonsul' },
  { id: 110, ko: '또도가스', en: 'Weezing', subject: 'nonsul' },
  { id: 118, ko: '콘치', en: 'Goldeen', subject: 'nonsul' },
  { id: 119, ko: '왕콘치', en: 'Seaking', subject: 'nonsul' },
  { id: 278, ko: '갈모매', en: 'Wingull', subject: 'nonsul' },
  { id: 279, ko: '패리퍼', en: 'Pelipper', subject: 'nonsul' },
  { id: 285, ko: '버섯꼬', en: 'Shroomish', subject: 'nonsul' },
  { id: 286, ko: '버섯모', en: 'Breloom', subject: 'nonsul' },
  { id: 307, ko: '요가랑', en: 'Meditite', subject: 'nonsul' },
  { id: 308, ko: '요가램', en: 'Medicham', subject: 'nonsul' },
  { id: 309, ko: '썬더라이', en: 'Electrike', subject: 'nonsul' },
  { id: 310, ko: '썬더볼트', en: 'Manectric', subject: 'nonsul' },
  { id: 325, ko: '피그점프', en: 'Spoink', subject: 'nonsul' },
  { id: 326, ko: '피그킹', en: 'Grumpig', subject: 'nonsul' },
  { id: 333, ko: '파비코', en: 'Swablu', subject: 'nonsul' },
  { id: 334, ko: '파비코리', en: 'Altaria', subject: 'nonsul' },
  { id: 343, ko: '오뚝군', en: 'Baltoy', subject: 'nonsul' },
  { id: 344, ko: '점토도리', en: 'Claydol', subject: 'nonsul' },
  { id: 353, ko: '어둠대신', en: 'Shuppet', subject: 'nonsul' },
  { id: 354, ko: '다크펫', en: 'Banette', subject: 'nonsul' },
  { id: 360, ko: '마자', en: 'Wynaut', subject: 'nonsul' },
  { id: 202, ko: '마자용', en: 'Wobbuffet', subject: 'nonsul' },
  { id: 517, ko: '몽나', en: 'Munna', subject: 'nonsul' },
  { id: 518, ko: '몽얌나', en: 'Musharna', subject: 'nonsul' },
  { id: 605, ko: '리그레', en: 'Elgyem', subject: 'nonsul' },
  { id: 606, ko: '벰크', en: 'Beheeyem', subject: 'nonsul' },
  { id: 296, ko: '마크탕', en: 'Makuhita', subject: 'nonsul' },
  { id: 297, ko: '하리뭉', en: 'Hariyama', subject: 'nonsul' },
  { id: 322, ko: '둔타', en: 'Numel', subject: 'nonsul' },
  { id: 323, ko: '폭타', en: 'Camerupt', subject: 'nonsul' },
  { id: 341, ko: '가재군', en: 'Corphish', subject: 'nonsul' },
  { id: 342, ko: '가재장군', en: 'Crawdaunt', subject: 'nonsul' },
  { id: 504, ko: '보르쥐', en: 'Patrat', subject: 'nonsul' },
  { id: 505, ko: '보르그', en: 'Watchog', subject: 'nonsul' },
  { id: 684, ko: '나룸퍼프', en: 'Swirlix', subject: 'nonsul' },
  { id: 685, ko: '나루림', en: 'Slurpuff', subject: 'nonsul' },
  { id: 327, ko: '얼루기', en: 'Spinda', subject: 'nonsul' },
  { id: 377, ko: '레지락', en: 'Regirock', subject: 'nonsul' },
  { id: 378, ko: '레지아이스', en: 'Regice', subject: 'nonsul' },
  { id: 486, ko: '레지기가스', en: 'Regigigas', subject: 'nonsul' },
  { id: 641, ko: '토네로스', en: 'Tornadus', subject: 'nonsul' },
  { id: 642, ko: '볼트로스', en: 'Thundurus', subject: 'nonsul' },
  { id: 647, ko: '케르디오', en: 'Keldeo', subject: 'nonsul' },
  { id: 718, ko: '지가르데', en: 'Zygarde', subject: 'nonsul' },
  { id: 719, ko: '디안시', en: 'Diancie', subject: 'nonsul' },
  { id: 720, ko: '후파', en: 'Hoopa', subject: 'nonsul' },
  { id: 721, ko: '볼케니온', en: 'Volcanion', subject: 'nonsul' },
  // 📮 편지 전용 30 (2026-10-27 아버님 「추천대로」 — 기본안 CeH6P2mTGrrL9WW3uEMxmb) — 편지에서만 친구가 된다(잡기·알·교환·배틀·대여행·문법 🎁에서 안 나온다)
  //   진화 없는 한 단계 · 메가·거다이맥스 없음 · 전설 아님 · 이름·타입·등급은 PokeAPI(.context/letters/pick30.mjs) · 차례 = 편지가 오는 차례(coach/letters.json)
  { id: 235, ko: '루브도', en: 'Smeargle', subject: 'letter' }, // 보통 g2
  { id: 213, ko: '단단지', en: 'Shuckle', subject: 'letter' }, // 흔함 g2
  { id: 313, ko: '볼비트', en: 'Volbeat', subject: 'letter' }, // 흔함 g3
  { id: 314, ko: '네오비트', en: 'Illumise', subject: 'letter' }, // 흔함 g3
  { id: 351, ko: '캐스퐁', en: 'Castform', subject: 'letter' }, // 보통 g3
  { id: 352, ko: '켈리몬', en: 'Kecleon', subject: 'letter' }, // 흔함 g3
  { id: 357, ko: '트로피우스', en: 'Tropius', subject: 'letter' }, // 흔함 g3
  { id: 370, ko: '사랑동이', en: 'Luvdisc', subject: 'letter' }, // 흔함 g3
  { id: 479, ko: '로토무', en: 'Rotom', subject: 'letter' }, // 보통 g4
  { id: 337, ko: '루나톤', en: 'Lunatone', subject: 'letter' }, // 보통 g3
  { id: 338, ko: '솔록', en: 'Solrock', subject: 'letter' }, // 보통 g3
  { id: 335, ko: '쟝고', en: 'Zangoose', subject: 'letter' }, // 보통 g3
  { id: 556, ko: '마라카치', en: 'Maractus', subject: 'letter' }, // 흔함 g5
  { id: 594, ko: '맘복치', en: 'Alomomola', subject: 'letter' }, // 보통 g5
  { id: 618, ko: '메더', en: 'Stunfisk', subject: 'letter' }, // 보통 g5
  { id: 621, ko: '크리만', en: 'Druddigon', subject: 'letter' }, // 보통 g5
  { id: 631, ko: '앤티골', en: 'Heatmor', subject: 'letter' }, // 보통 g5
  { id: 676, ko: '트리미앙', en: 'Furfrou', subject: 'letter' }, // 흔함 g6
  { id: 703, ko: '멜리시', en: 'Carbink', subject: 'letter' }, // 보통 g6
  { id: 707, ko: '클레피', en: 'Klefki', subject: 'letter' }, // 보통 g6
  { id: 741, ko: '춤추새', en: 'Oricorio', subject: 'letter' }, // 보통 g7
  { id: 764, ko: '큐아링', en: 'Comfey', subject: 'letter' }, // 보통 g7
  { id: 765, ko: '하랑우탄', en: 'Oranguru', subject: 'letter' }, // 보통 g7
  { id: 771, ko: '해무기', en: 'Pyukumuku', subject: 'letter' }, // 보통 g7
  { id: 775, ko: '자말라', en: 'Komala', subject: 'letter' }, // 보통 g7
  { id: 780, ko: '할비롱', en: 'Drampa', subject: 'letter' }, // 보통 g7
  { id: 845, ko: '윽우지', en: 'Cramorant', subject: 'letter' }, // 보통 g8
  { id: 875, ko: '빙큐보', en: 'Eiscue', subject: 'letter' }, // 보통 g8
  { id: 931, ko: '시비꼬', en: 'Squawkabilly', subject: 'letter' }, // 흔함 g9
  { id: 962, ko: '떨구새', en: 'Bombirdier', subject: 'letter' }, // 희귀 g9
  // 🎹 음악 전용 50 (2026-11-09 아버님 「이대로」 — 기본안 EGq5MVTaHoizdPmxVTPzqb) — 🎧 ♪ 다섯 칸 · 📖 책 곡 하루 열 번마다 잡기 기회(v429 — 전엔 잡기 없이 한 마리가 왔다 · piano.giveChances · pianoview.runMusicCatch)
  //   명단에 한 마리도 없던 진화 가족만 · 다른 과목 잡기·알·5일장·배틀 상대·대여행·기술 배우기·문법 🎁에서 안 나온다(isMusicMon) · 진화는 음악 가족 안에서
  //   흔함 20 · 보통 15 · 희귀 10 · 전설 5 · 이름·등급·타입은 PokeAPI(.context/v404/make_lines.mjs) · 노래·소리와 닿는 것은 메로엣타·음뱃·누리공·푸린이 이미 다른 과목이라 14마리뿐
  { id: 433, ko: '랑딸랑', en: 'Chingling', subject: 'music' }, // 흔함 g4
  { id: 527, ko: '또르박쥐', en: 'Woobat', subject: 'music' }, // 흔함 g5
  { id: 965, ko: '부르롱', en: 'Varoom', subject: 'music' }, // 흔함 g9
  { id: 753, ko: '짜랑랑', en: 'Fomantis', subject: 'music' }, // 흔함 g7
  { id: 960, ko: '바다그다', en: 'Wiglett', subject: 'music' }, // 흔함 g9
  { id: 531, ko: '다부니', en: 'Audino', subject: 'music' }, // 흔함 g5
  { id: 548, ko: '치릴리', en: 'Petilil', subject: 'music' }, // 흔함 g5
  { id: 692, ko: '완철포', en: 'Clauncher', subject: 'music' }, // 흔함 g6
  { id: 963, ko: '맨돌핀', en: 'Finizen', subject: 'music' }, // 흔함 g9
  { id: 919, ko: '콩알뚜기', en: 'Nymble', subject: 'music' }, // 흔함 g9
  { id: 974, ko: '터벅고래', en: 'Cetoddle', subject: 'music' }, // 흔함 g9
  { id: 971, ko: '망망이', en: 'Greavard', subject: 'music' }, // 흔함 g9
  { id: 942, ko: '오라티프', en: 'Maschiff', subject: 'music' }, // 흔함 g9
  { id: 917, ko: '타랜툴라', en: 'Tarountula', subject: 'music' }, // 흔함 g9
  { id: 918, ko: '트래피더', en: 'Spidops', subject: 'music' }, // 흔함 g9
  { id: 734, ko: '영구스', en: 'Yungoos', subject: 'music' }, // 흔함 g7
  { id: 735, ko: '형사구스', en: 'Gumshoos', subject: 'music' }, // 흔함 g7
  { id: 843, ko: '모래뱀', en: 'Silicobra', subject: 'music' }, // 흔함 g8
  { id: 844, ko: '사다이사', en: 'Sandaconda', subject: 'music' }, // 흔함 g8
  { id: 950, ko: '절벼게', en: 'Klawf', subject: 'music' }, // 흔함 g9
  { id: 358, ko: '치렁', en: 'Chimecho', subject: 'music' }, // 보통 g3
  { id: 528, ko: '맘박쥐', en: 'Swoobat', subject: 'music' }, // 보통 g5
  { id: 966, ko: '부르르룸', en: 'Revavroom', subject: 'music' }, // 보통 g9
  { id: 754, ko: '라란티스', en: 'Lurantis', subject: 'music' }, // 보통 g7
  { id: 961, ko: '바닥트리오', en: 'Wugtrio', subject: 'music' }, // 보통 g9
  { id: 985, ko: '우렁찬꼬리', en: 'Scream Tail', subject: 'music' }, // 보통 g9
  { id: 870, ko: '대여르', en: 'Falinks', subject: 'music' }, // 보통 g8
  { id: 549, ko: '드레디어', en: 'Lilligant', subject: 'music' }, // 보통 g5
  { id: 693, ko: '블로스터', en: 'Clawitzer', subject: 'music' }, // 보통 g6
  { id: 964, ko: '돌핀맨', en: 'Palafin', subject: 'music' }, // 보통 g9
  { id: 975, ko: '우락고래', en: 'Cetitan', subject: 'music' }, // 보통 g9
  { id: 972, ko: '묘두기', en: 'Houndstone', subject: 'music' }, // 보통 g9
  { id: 943, ko: '마피티프', en: 'Mabosstiff', subject: 'music' }, // 보통 g9
  { id: 973, ko: '꼬이밍고', en: 'Flamigo', subject: 'music' }, // 보통 g9
  { id: 991, ko: '무쇠보따리', en: 'Iron Bundle', subject: 'music' }, // 보통 g9
  { id: 1005, ko: '고동치는달', en: 'Roaring Moon', subject: 'music' }, // 희귀 g9
  { id: 1021, ko: '날뛰는우레', en: 'Raging Bolt', subject: 'music' }, // 희귀 g9
  { id: 920, ko: '엑스레그', en: 'Lokix', subject: 'music' }, // 희귀 g9
  { id: 984, ko: '위대한엄니', en: 'Great Tusk', subject: 'music' }, // 희귀 g9
  { id: 987, ko: '날개치는머리', en: 'Flutter Mane', subject: 'music' }, // 희귀 g9
  { id: 990, ko: '무쇠바퀴', en: 'Iron Treads', subject: 'music' }, // 희귀 g9
  { id: 1006, ko: '무쇠무인', en: 'Iron Valiant', subject: 'music' }, // 희귀 g9
  { id: 1009, ko: '굽이치는물결', en: 'Walking Wake', subject: 'music' }, // 희귀 g9
  { id: 1010, ko: '무쇠잎새', en: 'Iron Leaves', subject: 'music' }, // 희귀 g9
  { id: 1020, ko: '꿰뚫는화염', en: 'Gouging Fire', subject: 'music' }, // 희귀 g9
  { id: 891, ko: '치고마', en: 'Kubfu', subject: 'music' }, // 전설 g8
  { id: 892, ko: '우라오스', en: 'Urshifu', subject: 'music' }, // 전설 g8
  { id: 898, ko: '버드렉스', en: 'Calyrex', subject: 'music' }, // 전설 g8
  { id: 1017, ko: '오거폰', en: 'Ogerpon', subject: 'music' }, // 전설 g9
  { id: 1024, ko: '테라파고스', en: 'Terapagos', subject: 'music' }, // 전설 g9
  // 🎂 생일 선물 전설 셋 (v453 · 2026-12-16 아버님 「추천대로」) — 명단에 한 번도 없던 전설 가운데 셋 · 생일 파티에서 하나를 골라 친구가 된다(bday.js)
  //   잡기·알·5일장·배틀 상대·대여행·그림자 놀이·문법 🎁에서 안 나온다(isGiftMon) · 진화 없음 · 이름·타입·전설은 PokeAPI 실측(2026-12-16)
  { id: 485, ko: '히드런', en: 'Heatran', subject: 'gift' }, // 전설 g4 · 불꽃·강철
  { id: 1002, ko: '파오젠', en: 'Chien-Pao', subject: 'gift' }, // 전설 g9 · 악·얼음
  { id: 894, ko: '레지에레키', en: 'Regieleki', subject: 'gift' }, // 전설 g8 · 전기
  // 🏆 명예의 전당 환상 셋 (v490 · 2027-01-01 아버님 「환상의 포켓몬 고르기」) — 트레이너 레벨 100에 하나를 골라 친구가 된다(hall.HALL_MONS)
  //   🎂와 같은 'gift'라 잡기·알·5일장·배틀 상대·대여행·그림자 놀이에서 안 나온다 · 생일 후보(GIFT_IDS)에는 안 든다 · ★ unlock 칸을 달지 말 것 — 도감에 「Lv.100에 열려요」로 미리 보인다
  //   이름·타입·환상(is_mythical)은 PokeAPI 실측(2027-01-01)
  { id: 649, ko: '게노세크트', en: 'Genesect', subject: 'gift' }, // 환상 g5 · 벌레·강철
  { id: 809, ko: '멜메탈', en: 'Melmetal', subject: 'gift' }, // 환상 g7 · 강철
  { id: 1025, ko: '복숭악동', en: 'Pecharunt', subject: 'gift' }, // 환상 g9 · 독·고스트
];

/** 이 레벨에서 열려 있는 명단 */
/**
 * ⭐ 변신 폼 — PokeAPI의 폼 그림 id (메가진화 / 거다이맥스).
 * 명단(모든 과목)에서 원작에 변신 모습이 있는 80종 — v313부터 수학·국어·논술 포켓몬도 · v404 🎹 음악 다섯(아래 FORMS). 그림은 필요할 때만 받는다(ensureForm).
 * 라이츄·개굴닌자 등 레전즈 Z-A 메가는 최신작 자료라 아이가 아는 것과 다를 수 있다.
 */
/**
 * 🌌 울트라비스트 — 울트라홀을 통해 이차원(울트라스페이스)에서 넘어온 존재들 (2026-09-27, 진우 요청).
 *
 * 원작 설정을 그대로 옮긴다: ① 🕳 울트라홀이 열려야 만나고 ② 보통 볼은 거의 안 통하며(×0.1)
 * ⚪ 비스트볼이 있어야 제대로 잡히고 ③ 전설과 달리 **몇 번이든 다시 만날 수 있다**.
 * 전부 🔢 수학에서만 (아버님 결정) — 울트라홀은 🏆 💎 스페셜 여덟 배지를 모아야 열린다.
 * 이름·타입은 PokeAPI에서 받은 것만 썼다 (기억으로 쓰면 틀린다 — 전수목을 "데쓰번"으로 잘못 알고 있었다).
 */
// 🏅 원작에서 **전설·환상**인 종 (PokeAPI is_legendary / is_mythical, 2026-09-27 실측 — 기억으로 쓰면 틀린다).
// 앱의 ⭐ 등급과 다르다: 프리져·세레비·기라티나는 앱에선 ⭐⭐⭐인데 원작에선 전설이다.
// 쓰는 곳: 🥚 알 목표에서 뺀다 (원작에서 전설은 알을 낳지 않는다 — 아버님 결정 2026-09-27)
export const LEGENDARY = [
  150, 151, 384, 144, 145, 146, 249, 250, 251, 382, 383, 483,
  484, 487, 493, 643, 644, 716, 888, 889, 380, 381, 386, 645,
  646, 800, 890, 243, 244, 245, 379, 385, 491, 492, 494, 717,
  791, 792, 807, 893, 1007, 1008,
  // 📚 국어 전용 전설·환상 15 — v232에서 빠졌다(국어 알에서 나올 수 있었다) · 🖊️ 논술 전용 10 (2026-10-20 PokeAPI 실측 · Codex 109차 #4)
  480, 481, 482, 488, 490, 648, 638, 639, 640, 785, 786, 787, 788, 801, 802,
  377, 378, 486, 641, 642, 647, 718, 719, 720, 721,
  // 🎹 음악 전용 전설 5 (2026-11-09 PokeAPI 실측 — 치고마·우라오스·버드렉스·오거폰·테라파고스)
  891, 892, 898, 1017, 1024,
  // 🎂 생일 선물 전설 셋 (v453 — 2026-12-16 PokeAPI 실측 is_legendary)
  485, 1002, 894,
  // 🏆 명예의 전당 환상 셋 (v490 — 2027-01-01 PokeAPI 실측 is_mythical)
  649, 809, 1025,
];
const legendSet = new Set(LEGENDARY);

// 앱 진화표에선 **시작형**인데 원작에선 진화해 온 종 25 (2026-09-27 PokeAPI 실측).
// 원작의 진화 전 단계가 명단에 없어서 생긴다 — 액스라이즈는 액스새 → 액수스 → 액스라이즈인데 앞의 둘이 없다.
// 🥚 알 목표에서 뺀다: 알은 언제나 **최저 단계**로 부화하는데 이 종들은 최저 단계가 아니다.
// 진우는 포켓몬을 잘 안다 — 액스라이즈가 알에서 나오면 이번에도 바로 알아챈다.
export const FALSE_BASE = [
  39, 143, 35, 113, 125, 91, 183, 185, 319, 350, 461, 625, 634, 697,
  849, 1000, 34, 375, 612, 706, 823, 908, 998, 791, 792,
];
const falseBaseSet = new Set(FALSE_BASE);
/** 원작에서도 진화 전 단계가 없는 **진짜 시작형**인가 (알이 깔 수 있는 모습인가) */
export function isTrueBase(id) {
  return !falseBaseSet.has(Number(id));
}
/** 원작에서 전설·환상인가 */
export function isLegendary(id) {
  return legendSet.has(Number(id));
}

export const ULTRA_BEASTS = [793, 794, 795, 796, 797, 798, 799, 803, 804, 805, 806];
const ubSet = new Set(ULTRA_BEASTS);

/** 이 포켓몬이 🌌 울트라비스트인가 (네크로즈마는 원작에선 UB 취급이지만 명단에선 전설로 둔다) */
export function isUltraBeast(id) {
  return ubSet.has(Number(id));
}

/**
 * 🕳 울트라홀 게이트 — 홀이 열리기 전에는 🌌 울트라비스트가 잡기 후보에 아예 없다.
 * (열리는 조건은 🏆 💎 스페셜 여덟 배지 — mathprog.gymClaimed)
 * @param {Array<{id:number}>} list 후보
 * @param {boolean} holeOpen 울트라홀이 열렸나
 */
export function forHole(list, holeOpen) {
  return holeOpen ? (list || []).slice() : (list || []).filter((c) => c && !isUltraBeast(c.id));
}

// v313 (2026-10-21 진우 발견 — "영어 포켓몬만 다이스프 메뉴가 있다"): 위 30종은 명단 100마리 때 표라 모두 영어였다.
//   수학·국어·논술 포켓몬을 더할 때 이 표를 안 넓혀서 그 과목 포켓몬은 「⭐ 변신」 칸이 아예 없었다.
//   PokeAPI 실측(이름 -gmax · -mega 모습 → 종 번호 · 공식 그림 있음 확인 — .context/v313/forms_pokeapi.tsv)으로 46종을 더했다(과목은 끝에).
//   아버님 결정: 거다이맥스·메가 모두 · 최신작(레전즈 Z-A) 메가도 (라이츄·개굴닌자와 같은 기준) · 모습이 둘이면 기본 모습 하나(앱솔·마기아나·스트린더)
//   뺀 것(🔍 Codex 119차 → 아버님 "빼기"): 플라엣테(670)·지가르데(718) — 원작에선 영원의 꽃 플라엣테·퍼펙트폼 지가르데만 메가진화한다.
//     앱의 둘은 일반 모습이라 원작 규칙 그대로 메가진화를 못 한다 (진우는 바로 알아챈다) → 76 − 2 = 74종
//   ★ 새 포켓몬을 명단에 더하면 이 표도 PokeAPI로 다시 맞춘다 (특별한 모습만 되는 변신은 빼고)
export const FORMS = {
  3: { mega: 10033, gmax: 10195 },   // 이상해꽃
  6: { mega: 10034, gmax: 10196 },   // 리자몽
  9: { mega: 10036, gmax: 10197 },   // 거북왕
  12: { gmax: 10198 },               // 버터플
  15: { mega: 10090 },               // 독침붕 (국어)
  25: { gmax: 10199 },               // 피카츄
  26: { mega: 10304 },               // 라이츄
  36: { mega: 10278 },               // 픽시 (수학)
  52: { gmax: 10200 },               // 나옹
  65: { mega: 10037 },               // 후딘
  68: { gmax: 10201 },               // 괴력몬
  71: { mega: 10279 },               // 우츠보트 (논술)
  94: { mega: 10038, gmax: 10202 },  // 팬텀
  99: { gmax: 10203 },               // 킹크랩 (논술)
  115: { mega: 10039 },              // 캥카 (수학)
  127: { mega: 10040 },              // 쁘사이저 (수학)
  130: { mega: 10041 },              // 갸라도스
  131: { gmax: 10204 },              // 라프라스
  133: { gmax: 10205 },              // 이브이
  142: { mega: 10042 },              // 프테라
  143: { gmax: 10206 },              // 잠만보
  149: { mega: 10281 },              // 망나뇽
  150: { mega: 10043 },              // 뮤츠
  160: { mega: 10283 },              // 장크로다일 (수학)
  181: { mega: 10045 },              // 전룡 (수학)
  208: { mega: 10072 },              // 강철톤 (수학)
  212: { mega: 10046 },              // 핫삼
  214: { mega: 10047 },              // 헤라크로스
  227: { mega: 10284 },              // 무장조 (논술)
  229: { mega: 10048 },              // 헬가 (수학)
  248: { mega: 10049 },              // 마기라스
  254: { mega: 10065 },              // 나무킹 (수학)
  257: { mega: 10050 },              // 번치코
  260: { mega: 10064 },              // 대짱이
  282: { mega: 10051 },              // 가디안
  306: { mega: 10053 },              // 보스로라 (수학)
  308: { mega: 10054 },              // 요가램 (논술)
  310: { mega: 10055 },              // 썬더볼트 (논술)
  319: { mega: 10070 },              // 샤크니아 (수학)
  323: { mega: 10087 },              // 폭타 (논술)
  334: { mega: 10067 },              // 파비코리 (논술)
  354: { mega: 10056 },              // 다크펫 (논술)
  359: { mega: 10057 },              // 앱솔
  373: { mega: 10089 },              // 보만다
  376: { mega: 10076 },              // 메타그로스
  380: { mega: 10062 },              // 라티아스
  381: { mega: 10063 },              // 라티오스
  384: { mega: 10079 },              // 레쿠쟈
  445: { mega: 10058 },              // 한카리아스
  448: { mega: 10059 },              // 루카리오
  460: { mega: 10060 },              // 눈설왕 (국어)
  491: { mega: 10312 },              // 다크라이 (수학)
  500: { mega: 10286 },              // 염무왕 (수학)
  545: { mega: 10288 },              // 펜드라 (국어)
  604: { mega: 10290 },              // 저리더프 (국어)
  652: { mega: 10292 },              // 브리가론 (국어)
  655: { mega: 10293 },              // 마폭시 (수학)
  658: { mega: 10294 },              // 개굴닌자
  701: { mega: 10300 },              // 루차불 (수학)
  719: { mega: 10075 },              // 디안시 (논술)
  801: { mega: 10317 },              // 마기아나 (국어)
  807: { mega: 10319 },              // 제라오라 (수학)
  809: { gmax: 10208 },              // 멜메탈 (🏆 명예의 전당)
  812: { gmax: 10209 },              // 고릴타 (국어)
  815: { gmax: 10210 },              // 에이스번 (수학)
  818: { gmax: 10211 },              // 인텔리레온 (수학)
  823: { gmax: 10212 },              // 아머까오 (수학)
  826: { gmax: 10213 },              // 이올브 (국어)
  839: { gmax: 10215 },              // 석탄산 (국어)
  841: { gmax: 10216 },              // 애프룡 (국어)
  842: { gmax: 10217 },              // 단지래플 (국어)
  849: { gmax: 10219 },              // 스트린더 (수학 · 하이한 모습)
  861: { gmax: 10222 },              // 오롱털 (국어)
  884: { gmax: 10225 },              // 두랄루돈 (수학)
  890: { gmax: 10190 },              // 무한다이노 (영어 · v479 진우 바람) — 원작에선 상대로만 나오는 「무한다이맥스」 모습(PokeAPI eternatus-eternamax) · 먹이가 따로 없어 🍲 다이스프로 · 이름은 gmaxWord
  998: { mega: 10325 },              // 드닐레이브 (수학)
  // 🎹 음악 전용 다섯 (v404 — PokeAPI 실측 .context/v404/forms50.mjs · 공식 그림 있음) · 우라오스는 거다이맥스가 둘이라 기본 모습(일격) 하나
  358: { mega: 10306 },              // 치렁 (음악 · 레전즈 Z-A)
  531: { mega: 10069 },              // 다부니 (음악)
  844: { gmax: 10218 },              // 사다이사 (음악)
  870: { mega: 10303 },              // 대여르 (음악 · 레전즈 Z-A)
  892: { gmax: 10226 },              // 우라오스 (음악 · 일격의 태세)
};

/** 🍲 거다이맥스를 부르는 말 — 무한다이노만 원작 이름 「무한다이맥스」(PokeAPI 한국어 form 이름) · 세기·3턴은 똑같다 (v479) */
export function gmaxWord(id) {
  return Number(id) === 890 ? '무한다이맥스' : '거다이맥스';
}

/** 이 포켓몬이 할 수 있는 변신 { mega?, gmax? } (없으면 null) */
export function formsOf(id) {
  return FORMS[id] || null;
}

// 🟢 지가르데 모습 (v352 — 셀을 모아 바뀌는 모습 · zygarde.js) — FORMS(변신 표)와 따로 둔다: 메가는 퍼펙트폼이 된 뒤에만이라
//   formsOf(718)은 그대로 null(⭐ 변신 칸은 shop.js가 지가르데만 따로 그린다) · 그림 id는 PokeAPI zygarde-10·complete·mega에서 확인
export const ZYG_FORMS = { ten: 10181, perfect: 10120, mega: 10301 };
// 💎 테라스탈하면 모습이 바뀌는 포켓몬 (테라 판) — 테라파고스 스텔라폼(PokeAPI pokemon 10277 terapagos-stellar) · 나올 때의 테라스탈폼(10276)은 안 받는다
//   변신 표(FORMS)엔 넣지 않는다(💠·🍲 칸과 시험이 FORMS 80종을 센다) · 🔮 테라스탈오브를 살 때 받아 둔다
export const TERA_FORMS = { 1024: { stellar: 10277 } };

/** 모습 그림 id — 변신 표 → 지가르데 모습 (없으면 0) */
export function formIdOf(monId, kind) {
  const f = FORMS[monId];
  if (f && f[kind]) return f[kind];
  const tf = TERA_FORMS[monId];
  if (tf && tf[kind]) return tf[kind];
  return Number(monId) === 718 ? (ZYG_FORMS[kind] || 0) : 0;
}

const formUrls = new Map(); // 폼 그림 id → object URL (받아둔 것만)

/** 받아둔 변신 그림 주소 (없으면 null) */
export function formUrl(monId, kind) {
  const fid = formIdOf(monId, kind);
  return fid ? (formUrls.get(fid) || null) : null;
}

/**
 * 변신 그림을 확보한다. 100마리를 받을 때 폼까지 다 받으면 데이터가 두 배가 되므로,
 * **메가스톤을 끼우거나 다이스프를 먹일 때** 그때 한 장만 받는다. 실패하면 null(원래 그림으로 보여줌).
 */
export async function ensureForm(monId, kind) {
  const fid = formIdOf(monId, kind);
  if (!fid) return null;
  if (formUrls.has(fid)) return formUrls.get(fid);
  const saved = (await getCharacters().catch(() => [])).find((c) => c.id === fid && c.blob);
  if (saved) {
    const url = URL.createObjectURL(saved.blob);
    formUrls.set(fid, url);
    return url;
  }
  try {
    const res = await fetch(ART_URL(fid), { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const made = await prepare(await res.blob());
    await putCharacter({ id: fid, ko: `form:${monId}:${kind}`, en: '', blob: made.blob, anchor: made.anchor, savedAt: Date.now() });
    const url = URL.createObjectURL(made.blob);
    formUrls.set(fid, url);
    return url;
  } catch (e) {
    console.warn('변신 그림 받기 실패:', monId, kind, e);
    return null;
  }
}

// ── 🌈 이로치 그림 (2026-09-22 4c) ──
// PokeAPI의 이로치 공식 일러스트를 변신 그림과 같은 방식으로 받아 기기에만 둔다. 같은 characters 스토어에 **문자열 키 "25:shiny"** 로 —
// 숫자 id(일반 그림)를 덮어쓰지 않고 새 스토어도 필요 없다 (Codex 7차 설계). loadCharacters는 명단 숫자 id만 보므로 섞이지 않는다.
const SHINY_URL = (id) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;
const shinyKey = (id) => `${Number(id)}:shiny`;
const shinyUrls = new Map(); // monId → object URL (받아 둔 것만)

/** 받아 둔 이로치 그림 주소 (없으면 null) — 동기·캐시만. 받는 건 ensureShiny */
export function shinyUrl(id) {
  return shinyUrls.get(Number(id)) || null;
}

/** 앱을 열 때 받아 둔 이로치 그림을 메모리에 올림 (오프라인에서도 보이게) */
export async function loadShiny() {
  const recs = await readAllOnce();
  for (const r of recs) {
    if (!r || r.variant !== 'shiny' || !r.blob || !r.monId || shinyUrls.has(r.monId)) continue;
    shinyUrls.set(Number(r.monId), URL.createObjectURL(r.blob));
  }
  return shinyUrls.size;
}

/** 이로치 그림을 확보한다 — 스톤을 쓴 그 한 마리만, 그때 받는다. 실패하면 null (일반 그림으로 보이고 ✨ 배지만) */
export async function ensureShiny(id) {
  const key = Number(id);
  if (!key) return null;
  if (shinyUrls.has(key)) return shinyUrls.get(key);
  const saved = (await getCharacters().catch(() => [])).find((c) => c && c.id === shinyKey(key) && c.blob);
  if (saved) {
    const url = URL.createObjectURL(saved.blob);
    shinyUrls.set(key, url);
    return url;
  }
  try {
    const res = await fetch(SHINY_URL(key), { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const made = await prepare(await res.blob());
    await putCharacter({ id: shinyKey(key), monId: key, variant: 'shiny', ko: `shiny:${key}`, en: '', blob: made.blob, anchor: made.anchor, savedAt: Date.now() });
    const url = URL.createObjectURL(made.blob);
    shinyUrls.set(key, url);
    return url;
  } catch (e) {
    console.warn('이로치 그림 받기 실패:', key, e);
    return null;
  }
}

// ── 🎟️ 예고 포스터용 그림 ──
// 아직 못 잡은·명단에 없는 포켓몬도 보여줘야 하므로 따로 둔다.
// 저장 방식은 캐릭터·변신 그림과 같다 — **PokeAPI에서 한 번 받아 기기에만** (저장소에 파일을 두지 않는다).
const artUrls = new Map();

/** 받아둔 포스터 그림 주소 (없으면 null) */
export function artUrl(id) {
  return artUrls.get(Number(id)) || null;
}

/** 받는 중인 그림 — 같은 그림을 동시에 두 번 받지 않게(두 번째 부름은 같은 약속을 기다린다 · Codex 329 P3) */
const artPending = new Map();

/** 포스터 그림 한 장 확보. 실패하면 null (호출부가 이모지로 대체) */
export async function ensureArt(id) {
  const key = Number(id);
  if (!key) return null;
  if (artUrls.has(key)) return artUrls.get(key);
  let p = artPending.get(key);
  if (!p) {
    p = loadArt(key).finally(() => artPending.delete(key)); // 실패해도 지워 다음 부름이 다시 시도
    artPending.set(key, p);
  }
  return p;
}

async function loadArt(key) {
  const saved = (await getCharacters().catch(() => [])).find((c) => c.id === key && c.blob);
  if (saved) {
    const url = URL.createObjectURL(saved.blob);
    artUrls.set(key, url);
    return url;
  }
  try {
    const res = await fetch(ART_URL(key), { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const made = await prepare(await res.blob());
    // 명단(ROSTER)에 없는 id는 loadCharacters가 걸러내므로 도감·퍼즐에는 안 나온다
    await putCharacter({ id: key, ko: byKo(key), en: '', blob: made.blob, anchor: made.anchor, savedAt: Date.now() });
    const url = URL.createObjectURL(made.blob);
    artUrls.set(key, url);
    return url;
  } catch (e) {
    console.warn('포스터 그림 받기 실패:', key, e);
    return null;
  }
}

function byKo(id) {
  const r = ROSTER.find((x) => x.id === id);
  return r ? r.ko : `art:${id}`;
}

/**
 * 🖼️ 그림 맞추기(v339) — 원본 크기 그림(475px)을 받아 **메모리에만** (저장한 그림은 256px로 줄여 둬서 판 크기로 펴면 흐리다)
 * ms까지 못 받으면 null(게임이 저장한 그림으로) · 한 번 받은 것은 앱을 닫을 때까지 다시 안 받는다
 */
const fullUrls = new Map();
export async function fullArt(id, ms = 2500) {
  const key = Number(id);
  if (!Number.isSafeInteger(key) || key <= 0) return null;
  if (fullUrls.has(key)) return fullUrls.get(key);
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), ms) : 0;
  try {
    const res = await fetch(ART_URL(key), ctl ? { signal: ctl.signal } : {});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const url = URL.createObjectURL(await res.blob());
    fullUrls.set(key, url);
    return url;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** 여러 장을 한꺼번에 (실패한 건 조용히 건너뜀) */
export async function ensureCast(ids = []) {
  await Promise.all(ids.map((id) => ensureArt(id).catch(() => null)));
  return ids.map((id) => ({ id: Number(id), url: artUrl(id) })).filter((c) => c.url);
}

/** 앱을 열 때 이미 받아둔 변신 그림을 메모리에 올림 (오프라인에서도 보이게) */
// 시작 때 loadCharacters·loadForms·loadShiny가 같은 스토어를 세 번 통째로 읽지 않게 — 2초 안의 호출은 한 번의 읽기를 나눠 쓴다 (Codex 8차)
let recsOnce = null;
function readAllOnce() {
  if (!recsOnce) {
    recsOnce = getCharacters().catch(() => []);
    recsOnce.then(() => setTimeout(() => { recsOnce = null; }, 2000), () => { recsOnce = null; });
  }
  return recsOnce;
}

export async function loadForms() {
  const known = new Set();
  for (const f of Object.values(FORMS)) { if (f.mega) known.add(f.mega); if (f.gmax) known.add(f.gmax); }
  for (const fid of Object.values(ZYG_FORMS)) known.add(fid); // 🟢 지가르데 모습 (v352)
  for (const t of Object.values(TERA_FORMS)) for (const fid of Object.values(t)) known.add(fid); // 💎 테라파고스 스텔라폼 (테라 판 — 오프라인에서도 뜨게)
  const recs = await readAllOnce();
  for (const r of recs) {
    if (!r.blob || !known.has(r.id) || formUrls.has(r.id)) continue;
    formUrls.set(r.id, URL.createObjectURL(r.blob));
  }
  return formUrls.size;
}

export function unlockedRoster(level) {
  return ROSTER.filter((r) => (r.unlock || 1) <= level);
}

// ★ 'gift'(🎂 v453)가 빠지면 영어로 읽혀 영어 퍼즐에서 잡힌다 — 새 과목은 꼭 여기에
const subjectById = new Map(ROSTER.map((r) => [r.id, ['math', 'korean', 'nonsul', 'letter', 'music', 'gift'].includes(r.subject) ? r.subject : 'english']));

/** 이 포켓몬은 어느 과목에서 잡히나 — 'math' | 'english' | 'korean' | 'nonsul' | 'letter' | 'music' | 'gift' (명단에 없으면 영어) · 📚 국어 150마리는 2026-10-11 · 🖊️ 논술 100마리는 2026-10-20 · 📮 편지 30마리는 2026-10-27 · 🎹 음악 50마리는 2026-11-09 · 🎂 생일 선물 셋은 2026-12-16 */
export function subjectOf(id) {
  return subjectById.get(id) || 'english';
}

/**
 * 📮 편지에서만 친구가 되는 포켓몬인가 (2026-10-27) — 잡기 후보·알은 과목으로 저절로 빠지지만,
 * 과목을 안 보는 길(⚔️ 배틀 상대 battle.pickOpponent · 🤝 5일장 xp.tradeCtx · 🎒 대여행 후보)은 이것으로 뺀다
 */
export function isLetterMon(id) {
  return subjectById.get(Number(id)) === 'letter';
}

/** 🎹 음악에서만 오는 포켓몬인가 (v404) — 편지 포켓몬처럼 과목을 안 보는 길(⚔️ 배틀 상대 · 🤝 5일장 · 🎒 대여행 · 기술 배우기)은 이것으로 뺀다 */
export function isMusicMon(id) {
  return subjectById.get(Number(id)) === 'music';
}

/** 🎂 생일 선물(v453)·🏆 명예의 전당(v490)으로만 오는 포켓몬인가 — 과목을 안 보는 길(⚔️ 배틀 상대 · 🎮 그림자·타입 놀이 · 🎒 도감의 「아직」 칸)은 이것으로 뺀다 */
export function isGiftMon(id) {
  return subjectById.get(Number(id)) === 'gift';
}
/** 🏆 명예의 전당에서만 고르는 환상인가 (v490) — isGiftMon도 참이다 */
export function isHallMon(id) {
  return HALL_MONS.includes(Number(id));
}
/** 🎂 생일 선물 전설 셋 — 명단 차례 그대로 (bday.js의 기본 후보) · 🏆 명예의 전당 셋은 뺀다(생일·🔥 연속 학습 선물에 안 섞이게) */
export const GIFT_IDS = ROSTER.filter((r) => r.subject === 'gift' && !isHallMon(r.id)).map((r) => r.id);

/**
 * 🎯 잡기 후보 풀 — 그 과목에서 잡히는 것만 (subject 없으면 전체: ⚙ 연습·⚔️ 배틀 상대).
 * 목록은 "기기에 그림이 있는 캐릭터" 배열(loadCharacters)이든 명단이든 id만 있으면 된다.
 */
export function forSubject(list, subject) {
  if (!subject) return (list || []).slice();
  return (list || []).filter((c) => c && subjectOf(c.id) === subject);
}

/**
 * 🧩 퍼즐에 단어를 들고 나올 캐릭터 — 영어 것 + **이미 잡은** 수학 포켓몬 (잡은 뒤에는 어디든 놀러 온다).
 * 잡기 후보는 따로 forSubject(…, 'english')로 거른다 — 수학 포켓몬이 영어에서 또 잡히면 "수학에서만"이 무너진다.
 * @param {Array<{id:number}>} list 열린 캐릭터
 * @param {(id:number) => boolean} caught 잡았나
 */
export function forPuzzle(list, caught) {
  return (list || []).filter((c) => c && (subjectOf(c.id) === 'english' || (typeof caught === 'function' && caught(c.id))));
}

// ── 🐸 단골 포켓몬 (v274, 2026-10-16 아버님 "개굴닌자 비율 추천대로 하고 개굴닌자로 해") ──
// 퍼즐 캐릭터는 영어 포켓몬 + 잡은 포켓몬(많으면 수백 종)에서 고르게 뽑으므로, 한 포켓몬이 한 퍼즐에 나올 확률은 몇 % 안 된다
// → 아버님이 정한 단골은 잡기가 걸린 영어 퍼즐을 열 때 FAVORITE_RATE만큼 퍼즐 캐릭터 가운데 하나로 꼭 넣는다.
// 맞히면 잡기 후보(영어 포켓몬)에 들고, 잡힐 확률·볼 규칙은 그대로 · 영어 퍼즐에서만(영어를 해야 모인다) · 😴 쉬는 중이면 지금처럼 안 나온다
/** 단골 포켓몬 — 🐸 개굴닌자(영어 포켓몬) */
export const FAVORITE_ID = 658;
/** 잡기가 걸린 영어 퍼즐에서 단골이 꼭 나오는 비율 — 3번에 1번꼴 */
export const FAVORITE_RATE = 1 / 3;
/**
 * 이번 퍼즐에 꼭 넣을 포켓몬 id (순수) — 퍼즐 캐릭터 목록(chars: 열림·안 쉼·그림 있음)에 단골이 있고 rng가 비율 안이면 FAVORITE_ID, 아니면 null
 * (목록에 없으면 rng를 부르지 않는다)
 */
export function favoriteFor(chars, rng = Math.random) {
  if (!(chars || []).some((c) => c && c.id === FAVORITE_ID && subjectOf(c.id) === 'english')) return null;
  return rng() < FAVORITE_RATE ? FAVORITE_ID : null;
}

export function isUnlocked(id, level) {
  const r = ROSTER.find((m) => m.id === id);
  return !!r && (r.unlock || 1) <= level;
}

/** 다음 해금 레벨 (더 없으면 0) */
export function nextUnlockLevel(level) {
  const lv = [...new Set(ROSTER.map((r) => r.unlock || 1))].filter((u) => u > level).sort((a, b) => a - b);
  return lv.length ? lv[0] : 0;
}

/** 그 레벨에서 새로 열리는 마리 수 */
export function unlockCountAt(level) {
  return ROSTER.filter((r) => (r.unlock || 1) === level).length;
}

const ART_URL = (id) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
const STORE_SIZE = 256; // 원본 475px → 256px로 줄여 저장 (퍼즐에선 100px 이하로 보임, 용량 1/4)

let cache = null; // 로드된 캐릭터 [{ id, ko, en, url }] — 객체 URL은 앱이 살아 있는 동안 유지

/** 기기에 저장된 캐릭터 목록 (그림 객체 URL 포함). 없으면 [] */
export async function loadCharacters(force = false) {
  if (cache && !force) return cache;
  let recs = [];
  try { recs = force ? await getCharacters() : await readAllOnce(); } catch { recs = []; }
  const byId = new Map(ROSTER.map((r) => [r.id, r]));
  const usable = recs.filter((r) => r.blob && byId.has(r.id));
  cache = usable.map((r) => ({
    id: r.id, ko: byId.get(r.id).ko, en: byId.get(r.id).en, unlock: byId.get(r.id).unlock || 1,
    url: URL.createObjectURL(r.blob), anchor: r.anchor || null,
  }));
  // 예전에 받아둔 그림에는 머리 위치가 없다 — 조용히 계산해 채운다 (다시 받을 필요 없음)
  const missing = usable.filter((r) => !r.anchor);
  if (missing.length) {
    Promise.all(missing.map(async (r) => {
      const anchor = await anchorOf(r.blob);
      if (!anchor) return;
      await putCharacter({ ...r, anchor }).catch(() => {});
      const hit = cache && cache.find((c) => c.id === r.id);
      if (hit) hit.anchor = anchor;
    })).catch(() => {});
  }
  return cache;
}

/** 그림에서 찾아둔 머리 위치 (장식을 얹을 자리). 아직 못 받았거나 계산 전이면 null */
export function anchorFor(id) {
  if (!cache) return null;
  const c = cache.find((x) => x.id === id);
  return (c && c.anchor) || null;
}

/** 아직 안 받은 캐릭터 수 */
export async function missingCount() {
  const have = new Set((await loadCharacters()).map((c) => c.id));
  return ROSTER.filter((r) => !have.has(r.id)).length;
}

/** 큰 원본 PNG를 STORE_SIZE 정사각형 PNG로 축소 (안 되면 원본 그대로) */
/**
 * 그림에서 "머리 꼭대기"를 찾는다 → { x, y } (그림 크기에 대한 0~1 비율).
 *
 * 포켓몬마다 캔버스 안에서 머리 위치가 제각각이라(라프라스는 왼쪽 위, 파이리는 가운데)
 * 장식을 늘 가운데 위에 붙이면 엉뚱한 데 얹힌다. 위에서부터 처음 만나는 불투명 픽셀 줄을
 * 찾고, 그 줄 근처의 가로 중심을 머리로 본다. 대부분의 포켓몬은 머리·귀·뿔이 가장 높다.
 */
export function headAnchor(ctx, size) {
  let data;
  try { data = ctx.getImageData(0, 0, size, size).data; } catch { return null; }
  const A = 40; // 이 정도 불투명하면 그림의 일부
  let topY = -1;
  for (let y = 0; y < size && topY < 0; y++) {
    for (let x = 0; x < size; x++) {
      if (data[(y * size + x) * 4 + 3] > A) { topY = y; break; }
    }
  }
  if (topY < 0) return null;
  // 꼭대기에서 이만큼을 "머리"로 보고 가로 중심을 구한다.
  // 너무 얇으면(6%) 피카츄처럼 귀 한쪽만 잡혀 모자가 귀에 얹히고, 너무 두꺼우면(25%) 몸통이 섞인다.
  const band = Math.max(2, Math.round(size * 0.15));
  let sum = 0;
  let n = 0;
  for (let y = topY; y < Math.min(size, topY + band); y++) {
    for (let x = 0; x < size; x++) {
      if (data[(y * size + x) * 4 + 3] > A) { sum += x; n++; }
    }
  }
  if (!n) return null;
  return { x: +((sum / n) / size).toFixed(3), y: +(topY / size).toFixed(3) };
}

/** 큰 원본 PNG → 축소 PNG + 머리 위치 */
async function prepare(blob) {
  try {
    const bmp = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = STORE_SIZE;
    canvas.height = STORE_SIZE;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bmp, 0, 0, STORE_SIZE, STORE_SIZE);
    bmp.close();
    const anchor = headAnchor(ctx, STORE_SIZE);
    const out = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    return { blob: out || blob, anchor };
  } catch {
    return { blob, anchor: null };
  }
}

/** 이미 받아둔 그림에서 머리 위치만 뒤늦게 계산 (앱을 업데이트해도 다시 받지 않게) */
async function anchorOf(blob) {
  const r = await prepare(blob);
  return r.anchor;
}

/** 그림 한 장 받기 제한 시간(본문까지) — 느린 와이파이에서도 한 장(수백 KB)은 넉넉히 · 끝나지 않는 요청은 끊는다 (v429) */
export const ART_FETCH_MS = 20000;

/**
 * 명단 중 아직 없는 캐릭터를 인터넷에서 받아 저장. onProgress(done, total, name)
 * 반환: { ok: 받은 수, fail: 실패 수 } — 일부 실패해도 받은 것은 남고, 다시 누르면 없는 것만 이어서 받음
 */
export async function downloadCharacters(onProgress, limit, subject, order) {
  const have = new Set((await loadCharacters()).map((c) => c.id));
  // limit이 있으면 그만큼만 — 한 번에 수십 마리를 받다 느린 와이파이에서 끊기면
  // 받은 것도 없이 끝나기 때문에, 자동 받기는 조금씩 나눠 받는다.
  // subject('math')를 주면 그 과목 것부터 — 명단 뒤쪽의 수학 150마리가 영어 다음에 오므로, 수학 화면은 제 것을 먼저 받는다
  // order(번호 차례)를 주면 그 과목 가운데 그 차례로 — 🎯 음악 잡기는 안 만난 아이·등급 무게 차례로 받는다(음악 명단은 흔함 스물부터라 명단 차례면 희귀·전설이 한동안 안 나온다 · v429)
  const list = forSubject(ROSTER, subject);
  const ranked = Array.isArray(order) ? order.map((id) => list.find((r) => r.id === id)).filter(Boolean) : list;
  const todo = ranked.filter((r) => !have.has(r.id)).slice(0, limit && limit > 0 ? limit : undefined);
  let ok = 0;
  let fail = 0;
  let quiet = 0; // 🎁 선물로만 오는 포켓몬(생일·명예의 전당)은 이름도 「도착했어요」도 말하지 않는다 — 깜짝 선물이 미리 보이지 않게 (v490)
  for (let i = 0; i < todo.length; i++) {
    const r = todo[i];
    if (onProgress) onProgress(i, todo.length, isGiftMon(r.id) ? '' : r.ko);
    // 한 장마다 제한 시간 — 끝나지 않는 요청 하나가 받기 전체(🎯 음악 잡기의 묶은 받기 · 과목 자동 받기의 「받는 중」)를 영영 붙잡지 않게 (Codex 234차 P2)
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), ART_FETCH_MS) : 0;
    try {
      let blob;
      try {
        const res = await fetch(ART_URL(r.id), ctl ? { cache: 'no-store', signal: ctl.signal } : { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        blob = await res.blob();
      } finally { clearTimeout(timer); }
      const made = await prepare(blob);
      await putCharacter({ id: r.id, ko: r.ko, en: r.en, blob: made.blob, anchor: made.anchor, savedAt: Date.now() });
      ok++;
      if (isGiftMon(r.id)) quiet++;
    } catch (e) {
      console.warn('캐릭터 받기 실패:', r.ko, e);
      fail++;
    }
  }
  if (onProgress) onProgress(todo.length, todo.length, '');
  await loadCharacters(true);
  return { ok, fail, quiet };
}

/** 퍼즐 한 판에 쓸 캐릭터 n마리를 무작위로 (부족하면 있는 만큼) */
/**
 * 이미 받아 둔 그림의 주소 (없으면 null) — 표지처럼 한 마리만 쓰고 싶을 때.
 * loadCharacters()를 먼저 부르지 않았으면 캐시가 비어 있으니 null이다 (호출부가 이모지로 대체).
 */
export function characterUrl(id) {
  const c = (cache || []).find((x) => x.id === Number(id));
  return c ? c.url : null;
}

export function pickCharacters(chars, n, rng = Math.random) {
  const a = (chars || []).slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a.slice(0, n);
}
