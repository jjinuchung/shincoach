// 🛑 블랙박스 「🏡 집 안 어디였나」 한 줄 (순수 · v451 — 12-11 아버님 「집 화면 꺼짐 조사 진행해」 → 「추천대로」)
// 블랙박스는 집 안 탭(방·가게·옷장·앨범)과 그 위에 뜬 것(놀이 장면·냉장고·사진 크게·캡슐 연출)을 몰라 모두 「🏡 집」으로만 적었다 —
// 하루 끝 길(🐾 손님 → 같이 놀기 → 📸 → 꽉 찬 앨범의 뺄 사진 고르기)에서 어디서 꺼졌는지 가르려고 houseview가 setScene('house')로 건다
// 아무것도 import하지 않는다 (시험이 바로 부른다)

/** 놀이 장면 id → 짧은 이름 (playart 장면 차례 · 💧 화분·해바라기는 같은 물 주기) */
export const PLAY_TAG = {
  tv: '📺 TV', game: '🎮 게임', pc: '💻 컴퓨터', piano: '🎹 피아노', meal: '🍚 밥', nap: '😴 낮잠', sofa: '🛋️ 소파', pet: '🤗 쓰다듬기',
  teddy: '🧸 인형', book: '📖 그림책', plant: '💧 물 주기', flower: '💧 물 주기', window: '🔭 창밖', toy: '🧩 장난감', hello: '🤝 인사',
};

const cnt = (v) => (Number.isSafeInteger(v) && v > 0 ? v : 0);

/**
 * 집 안 자리 한 줄 (순수) — 블랙박스가 80자로 자른다 · 꼴이 틀린 값은 없는 것으로
 * @param {{tab?:string, floor?:string, shop?:string, photos?:number, drop?:boolean, panel?:string, guest?:boolean, climb?:boolean,
 *          play?:string, playGuest?:boolean, fridge?:boolean, cook?:boolean, big?:boolean, rest?:boolean}} s
 *   tab = 'room'|'shop'|'closet'|'album' · floor = 층 이름('1층'·'2층' — 방이 하나면 '') · shop = 'furn'|'mart' · photos = 앨범 사진 수 ·
 *   drop = 📷 앨범이 가득 차 뺄 사진을 고르는 중 · panel = 'pick'(💊 캡슐에 넣을 포켓몬) | 'evo'(✨ 깜짝 진화) · guest = 🐾 손님이 이 방에 ·
 *   climb = 계단 오르내리는 중 · play = 떠 있는 놀이 장면 id · playGuest = 손님과 하는 장면 · fridge·cook·big·rest = 🧊 냉장고·🍳 주방(v452)·🔍 사진 크게·💊 다 쉰 연출
 * @returns {string} 예) '🏠 2층 · 🐾 손님 · 🎬 🍚 밥(손님과)' · '📷 앨범 30장 · 뺄 사진 고르기'
 */
export function houseSceneLine(s) {
  const o = s && typeof s === 'object' ? s : {};
  const parts = [];
  if (o.tab === 'shop') parts.push(o.shop === 'mart' ? '🥕 마트' : '🛒 가구 상점');
  else if (o.tab === 'closet') parts.push('👕 옷장');
  else if (o.tab === 'album') {
    const n = cnt(o.photos);
    parts.push(`📷 앨범${n ? ` ${n}장` : ''}`);
    if (o.drop) parts.push('뺄 사진 고르기');
  } else {
    parts.push(`🏠 ${typeof o.floor === 'string' && o.floor ? o.floor : '방'}`);
    if (o.panel === 'pick') parts.push('💊 쉴 포켓몬 고르기');
    else if (o.panel === 'evo') parts.push('✨ 깜짝 진화 고르기');
    if (o.guest) parts.push('🐾 손님');
    if (o.climb) parts.push('계단 오르내림');
  }
  if (typeof o.play === 'string' && o.play) parts.push(`🎬 ${PLAY_TAG[o.play] || '놀이'}${o.playGuest ? '(손님과)' : ''}`);
  if (o.fridge) parts.push('🧊 냉장고');
  if (o.cook) parts.push('🍳 주방'); // v452
  if (o.big) parts.push('🔍 사진 크게');
  if (o.rest) parts.push('💊 다 쉰 연출');
  return parts.join(' · ');
}
