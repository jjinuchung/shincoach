// ⚡ Z기술 (2026-11-30 · 아버님 「Z기술·테라스탈을 넣을 생각이야」 → 기본안 → 「추천대로」 · 먼저 Z 판).
// 지금 ⚔️ 트레이너 배틀(battle.js 한 벌 = 영어·수학·국어·논술)의 💠·🍲 옆에 「Z」 단추 하나.
// · 💍 Z링(스톤 상점) + 가방의 Z크리스탈 — 크리스탈은 그 기술 타입(앱 기술 타입 battle.typeOf) 포켓몬 누구나 · 전용 13개는 그 포켓몬만 · 전용이 먼저
// · 맞힌 턴에만 나간다(강한 기술 그 등급 × Z_MULT × 레벨) · 틀리면 Z가 그대로 남는다 · 한 배틀에 💠·🍲·Z 가운데 하나
// · 이름은 PokeAPI 공식 한국어(기술 622~657·658·696~703·724~728 · 아이템 817~847·967~972 · Z링 838)
// 순수 — 아무것도 import하지 않는다(items.js가 이 표로 Z크리스탈 물건을 만들고, db.js가 하루 칸을 가져간다 — 순환 없게)

/** Z기술 = 강한 기술 그 등급 × 1.6 (만렙 🌟 96 — 한 방(100)에 못 끝낸다 · 💠·🍲 「맞힌 턴에만」과 같은 힘 — 기본안 2-4) */
export const Z_MULT = 1.6;
/** 💍 Z링 아이템 id */
export const ZRING_ID = 'zring';

/**
 * 범용 Z — 앱 기술 타입(battle.MOVES 열쇠 15개)마다 크리스탈 하나 · 독·비행·벌레는 앱 배틀 기술이 없어 뺀다.
 * emoji = 그 타입 기술 그림 글자(battle.MOVES와 같아야 한다 — 시험으로 고정)
 */
export const Z_TYPE = {
  normal: { ko: '노말Z', move: '울트라대시어택', emoji: '⭐' },
  fire: { ko: '불꽃Z', move: '다이내믹풀플레임', emoji: '🔥' },
  water: { ko: '물Z', move: '슈퍼아쿠아토네이도', emoji: '💧' },
  electric: { ko: '전기Z', move: '스파킹기가볼트', emoji: '⚡' },
  grass: { ko: '풀Z', move: '블룸샤인엑스트라', emoji: '🌿' },
  ice: { ko: '얼음Z', move: '레이징지오프리즈', emoji: '❄️' },
  fighting: { ko: '격투Z', move: '전력무쌍격렬권', emoji: '👊' },
  ground: { ko: '땅Z', move: '라이징랜드오버', emoji: '🏔️' },
  psychic: { ko: '에스퍼Z', move: '맥시멈사이브레이커', emoji: '🔮' },
  rock: { ko: '바위Z', move: '월즈엔드폴', emoji: '🗿' },
  ghost: { ko: '고스트Z', move: '무한암야로의유인', emoji: '👻' },
  dragon: { ko: '드래곤Z', move: '얼티메이트드래곤번', emoji: '🐉' },
  dark: { ko: '악Z', move: '블랙홀이클립스', emoji: '🌙' },
  steel: { ko: '강철Z', move: '초월나선연격', emoji: '⚙️' },
  fairy: { ko: '페어리Z', move: '러블리스타임팩트', emoji: '🧚' },
};
/** 범용 Z크리스탈 아이템 id (zc_electric …) */
export function zTypeId(type) {
  return `zc_${type}`;
}

/**
 * 전용 Z 13기술 · 16마리 — 명단에 있고 일반 모습으로 되는 것만(1000만볼트·라이트닝서프라이드·하늘을태우는멸망의빛·섀도애로우즈스트라이크는 뺌 —
 * 모자 쓴 피카츄·알로라 라이츄·울트라네크로즈마만 되거나 모크나이퍼가 명단에 없다 · v313 「특별한 모습만 되는 변신은 뺀다」와 같은 기준).
 * type = 그 Z기술의 타입(그림 글자) · stone = 그 포켓몬 과목의 스톤(evolve.stoneIdFor — 시험으로 고정) · base = 원작에서 알아야 하는 기술(도감 한 줄)
 * kind: 'hit'(보통) · 'boost'(이브이Z 나인이볼부스트 — 원작은 턴을 쓰는 변화 Z · 앱은 💠처럼 턴을 안 쓰고 이 배틀 동안 맞힌 턴 ×1.4) ·
 *       'guardian'(카푸Z 알로라의수호자 — 원작은 상대 남은 HP의 3/4 · 앱은 다른 Z와 같은 힘 — 대조 점검 1절 #3)
 */
export const Z_SIG = [
  { id: 'zs_25', ko: '피카츄Z', move: '필살피카슛', owners: [25], type: 'electric', stone: 'stone_english', base: '볼트태클', kind: 'hit' },
  { id: 'zs_133', ko: '이브이Z', move: '나인이볼부스트', owners: [133], type: 'normal', stone: 'stone_english', base: '비장의무기', kind: 'boost' },
  { id: 'zs_143', ko: '잠만보Z', move: '진심의공격', owners: [143], type: 'normal', stone: 'stone_english', base: '기가임팩트', kind: 'hit' },
  { id: 'zs_151', ko: '뮤Z', move: '오리진즈슈퍼노바', owners: [151], type: 'psychic', stone: 'stone_english', base: '사이코키네시스', kind: 'hit' },
  { id: 'zs_778', ko: '따라큐Z', move: '투닥투닥프렌드타임', owners: [778], type: 'fairy', stone: 'stone_english', base: '치근거리기', kind: 'hit' },
  { id: 'zs_727', ko: '어흥염Z', move: '하이퍼다크크러셔', owners: [727], type: 'dark', stone: 'stone_math', base: 'DD래리어트', kind: 'hit' },
  { id: 'zs_730', ko: '누리레느Z', move: '바다의심포니', owners: [730], type: 'water', stone: 'stone_math', base: '물거품아리아', kind: 'hit' },
  { id: 'zs_745', ko: '루가루암Z', move: '레이디얼에지스톰', owners: [745], type: 'rock', stone: 'stone_math', base: '스톤에지', kind: 'hit' },
  { id: 'zs_791', ko: '솔가레오Z', move: '선샤인스매셔', owners: [791], type: 'steel', stone: 'stone_math', base: '메테오드라이브', kind: 'hit' },
  { id: 'zs_792', ko: '루나아라Z', move: '문라이트블래스터', owners: [792], type: 'ghost', stone: 'stone_math', base: '섀도레이', kind: 'hit' },
  { id: 'zs_785', ko: '카푸Z', move: '알로라의수호자', owners: [785, 786, 787, 788], type: 'fairy', stone: 'stone_korean', base: '자연의분노', kind: 'guardian' },
  { id: 'zs_802', ko: '마샤도Z', move: '칠성탈혼퇴', owners: [802], type: 'ghost', stone: 'stone_korean', base: '섀도스틸', kind: 'hit' },
  { id: 'zs_784', ko: '짜랑고우거Z', move: '브레이징소울비트', owners: [784], type: 'dragon', stone: 'stone_korean', base: '스케일노이즈', kind: 'hit' },
];

/** 그 포켓몬의 전용 Z (없으면 null) */
export function zSigOf(id) {
  const n = Number(id);
  return Z_SIG.find((s) => s.owners.includes(n)) || null;
}

const has = (bag, id) => (Number((bag || {})[id]) || 0) > 0;

/**
 * 이 포켓몬이 배틀에서 쓸 Z기술 → { crystal, ko, move, emoji, kind, sig } | null
 * 💍가 없으면 null · 전용 크리스탈이 있으면 전용이 먼저(피카츄는 필살피카슛) · 아니면 기술 타입의 범용 크리스탈
 * @param {number} id 포켓몬 id
 * @param {string} moveType 앱 기술 타입(battle.typeOf — 부르는 쪽이 넘긴다 · 이 파일은 battle.js를 안 부른다)
 * @param {Object<string,number>} bag 가방
 */
export function zMoveOf(id, moveType, bag) {
  if (!has(bag, ZRING_ID)) return null;
  const sig = zSigOf(id);
  if (sig && has(bag, sig.id)) return { crystal: sig.id, ko: sig.ko, move: sig.move, emoji: Z_TYPE[sig.type].emoji, kind: sig.kind, sig: true };
  const t = Z_TYPE[moveType];
  if (t && has(bag, zTypeId(moveType))) return { crystal: zTypeId(moveType), ko: t.ko, move: t.move, emoji: t.emoji, kind: 'hit', sig: false };
  return null;
}

// ── ⚔️ 배틀 하루 칸 (📤 usage에만 · 아이 화면엔 안 보임 — 대조 점검 1절 #9) ──
// 끝까지 한 판(이기든 지든 · 연습·도중에 닫은 판은 안 셈) · 이긴 판 · 특별한 힘을 쓴 판 · 📣 동료를 부른 판 · ✋ 엄마 손바닥이 나온 판(v495) · 맞힌 턴 없이 이긴 판(「다 틀려도 이김」 구멍이 막혔는지 —
//   battle.js 💪 「한 번은 맞혀야 이김」 뒤로는 늘 0 · 0이 아니면 고장) · 그 가운데 📣를 부른 판(동료가 대신 맞아 주는 길은 따로 읽게 · 내부 리뷰)
export const BATTLE_DAILY = ['battleEnds', 'battleWins', 'battleMega', 'battleGmax', 'battleZ', 'battleTera', 'battlePal', 'battleSlap', 'battleNoHitWins', 'battleNoHitPal'];
const POWER_FIELD = { mega: 'battleMega', gmax: 'battleGmax', z: 'battleZ', boost: 'battleZ', tera: 'battleTera' };

/**
 * 끝난 배틀 하나 → 하루 기록에 더할 몫 (null이면 안 적음)
 * @param {{outcome:string, power?:string|null, rightTurns?:number, pal?:object|null, slap?:boolean}} r
 */
export function battleDayDelta(r) {
  if (!r || (r.outcome !== 'win' && r.outcome !== 'lose')) return null;
  const d = { battleEnds: 1 };
  if (r.outcome === 'win') d.battleWins = 1;
  const f = POWER_FIELD[r.power];
  if (f) d[f] = 1;
  if (r.pal) d.battlePal = 1;
  if (r.slap) d.battleSlap = 1;
  if (r.outcome === 'win' && !(Number(r.rightTurns) > 0)) {
    d.battleNoHitWins = 1;
    if (r.pal) d.battleNoHitPal = 1;
  }
  return d;
}

/** 📤 하루 한 줄 — 끝까지 한 판이 없으면 '' */
export function battleDayLine(d) {
  const n = (k) => Math.max(0, Math.floor(Number((d || {})[k]) || 0));
  if (!n('battleEnds')) return '';
  const pw = [['💠', 'battleMega'], ['🍲', 'battleGmax'], ['Z', 'battleZ'], ['◆', 'battleTera']].filter(([, k]) => n(k)).map(([e, k]) => `${e} ${n(k)}`);
  const nh = n('battleNoHitWins') ? ` · 맞힌 턴 없이 이긴 판 ${n('battleNoHitWins')}${n('battleNoHitPal') ? `(📣 ${n('battleNoHitPal')})` : ''}` : '';
  return `⚔️ 배틀 끝까지 ${n('battleEnds')}판(이김 ${n('battleWins')})${pw.length ? ` · 특별한 힘 ${pw.join(' · ')}` : ''}${n('battlePal') ? ` · 📣 ${n('battlePal')}` : ''}${n('battleSlap') ? ` · ✋ ${n('battleSlap')}` : ''}${nh}`;
}
