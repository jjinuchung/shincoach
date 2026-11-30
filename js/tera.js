// 💎 테라스탈 (테라 판 · 2026-11-30 · 기본안 「추천대로」 = 테라 C: 테라 동안만 「유리하면 더, 불리해도 손해 없음」 · 맞힌 턴에만)
// · 🔮 테라스탈오브(스톤 상점 · 배틀마다 저절로 가득) · 한 배틀에 💠·🍲·Z·테라 가운데 하나 · 변신처럼 턴을 안 쓴다
// · 테라스탈타입은 종마다 하나(mons[id].tera — 바꾼 것만 저장) · 처음은 셈: 배틀 기술 타입이 원래 타입 안이면 그것, 아니면 원래 첫 타입
//   자기 타입끼리는 공짜 · 다른 타입은 ◇ 테라피스 10개 · 오거폰 풀·테라파고스 스텔라 고정 · 스텔라는 앱에서 테라파고스만(원작은 피스 50개로 누구나 — 앱 줄임)
// · 공격(맞힌 턴만): 테라스탈타입 기술(같으면 두 기술 · 다르면 강한 기술이 테라버스트)에 원래 타입이면 ×4/3(원작 자속 2배 ÷ 1.5) ·
//   상대 원래 타입에 굉장하면 ×1.5 · 겹쳐도 위 1.6(만렙 🌟 96 — 한 방 아님) · 버팀(맞힌 턴 뒤 상대 공격만): 별로 ×½ · 효과 없음 0
// 순수 — journey.js의 상성표(mult·typesOf·TYPE_KO·TYPES)만 빌린다. ztera.js와 따로 둔 까닭: ztera.js는 items·db가 불러 아무것도 import하면 안 된다
//   (journey.js → items.js → ztera.js 고리) · 이 파일은 battle.js를 안 부른다(앱 기술 타입은 부르는 쪽이 넘긴다)
import { mult, typesOf, TYPE_KO, TYPES } from './journey.js';

export const TERA_SAME = 4 / 3;
export const TERA_SUPER = 1.5;
export const TERA_CAP = 1.6;
/** 다른 타입으로 바꾸는 데 드는 ◇ 테라피스 (원작 50 — 배틀은 하루 많아야 3판이라 빨라야 나흘) */
export const TERA_SHARDS = 10;
export const TERA_ORB_ID = 'teraorb';
export const TERA_SHARD_ID = 'terashard';
export const STELLAR = 'stellar';
/** 테라스탈타입이 정해진 포켓몬 — 오거폰(벽록의가면 = 풀) · 테라파고스(스텔라) */
export const TERA_FIXED = { 1017: 'grass', 1024: STELLAR };
/** 타입 이름 — 대여행과 같은 말 + 스텔라(PokeAPI type 19) */
export const TERA_KO = { ...TYPE_KO, [STELLAR]: '스텔라' };
/** ⚔️ 배틀을 이긴 뒤 글 꼬리 (영어·수학·국어/논술 세 곳 같은 말) */
export const TERA_SHARD_LINE = '◇ 테라피스를 얻었어요';

/** 처음 테라스탈타입(저장 없음 · 셈) — 배틀 기술 타입이 원래 타입 안이면 그것, 아니면 원래 첫 타입 (버터플: 몸통박치기 → 벌레) */
export function teraDefault(id, moveType) {
  const fixed = TERA_FIXED[Number(id)];
  if (fixed) return fixed;
  const own = typesOf(id);
  return own.includes(moveType) ? moveType : own[0];
}

/** 지금 테라스탈타입 — 바꾼 기록이 18타입 가운데 하나면 그것 · 깨진 값·없음이면 처음 타입 · 고정 종은 늘 고정 (스텔라는 기록으로 못 가짐) */
export function teraTypeOf(id, moveType, mon) {
  const fixed = TERA_FIXED[Number(id)];
  if (fixed) return fixed;
  const t = mon && mon.tera;
  return TYPES.includes(t) ? t : teraDefault(id, moveType);
}

/** 바꾼 테라스탈타입이 있나 (처음 타입과 다르게 저장된 것 — 진화 경고 한 줄) */
export function teraChanged(id, moveType, mon) {
  return !TERA_FIXED[Number(id)] && TYPES.includes(mon && mon.tera) && mon.tera !== teraDefault(id, moveType);
}

/** to로 바꾸는 값 — 자기 타입 0 · 다른 타입 TERA_SHARDS · 못 바꾸면 null (고정 종 · 18타입 밖 · 지금과 같음) */
export function teraCost(id, moveType, mon, to) {
  if (TERA_FIXED[Number(id)] || !TYPES.includes(to)) return null;
  if (teraTypeOf(id, moveType, mon) === to) return null;
  return typesOf(id).includes(to) ? 0 : TERA_SHARDS;
}

/** 바꿀 수 있는 것 → { now, fixed, free:[자기 타입], paid:[다른 18타입] } */
export function teraChoices(id, moveType, mon) {
  const now = teraTypeOf(id, moveType, mon);
  if (TERA_FIXED[Number(id)]) return { now, fixed: true, free: [], paid: [] };
  const own = typesOf(id);
  return { now, fixed: false, free: own.filter((t) => t !== now), paid: TYPES.filter((t) => !own.includes(t) && t !== now) };
}

/** 테라 동안 이 기술이 테라스탈타입 기술인가 — 같은 타입이면 두 기술 · 다르면 강한 기술(테라버스트) · 스텔라는 두 기술(원작: 노말 기술 늘 2배) */
export function teraMove(teraType, moveType, key) {
  return teraType === STELLAR || teraType === moveType || key === 'strong';
}

/**
 * 맞힌 턴 공격 배율 → { mult, super } — 테라스탈타입 기술에만 · 원래 타입이면 ×4/3 · 상대 원래 타입에 굉장하면 ×1.5 · 위 TERA_CAP
 * (스텔라는 같은 타입 ×4/3 · 굉장 없음)
 */
export function teraAtk(teraType, moveType, key, myId, foeId) {
  if (!teraMove(teraType, moveType, key)) return { mult: 1, super: false };
  if (teraType === STELLAR) return { mult: TERA_SAME, super: false };
  const same = typesOf(myId).includes(teraType) ? TERA_SAME : 1;
  const sup = mult(teraType, typesOf(foeId)) >= 2;
  return { mult: Math.min(TERA_CAP, same * (sup ? TERA_SUPER : 1)), super: sup };
}

/** 이 맞대결에서 테라스탈타입 기술이 굉장할까 (단추 밑말 「효과가 굉장할 것 같다!」) */
export function teraSuperVs(teraType, foeId) {
  return teraType !== STELLAR && mult(teraType, typesOf(foeId)) >= 2;
}

/** 버팀 — 상대 기술 타입이 내 테라스탈타입 하나에 별로면 ½ · 효과 없음이면 0 · 그 밖 1 (스텔라는 받는 상성을 안 바꿈 → 1) */
export function teraGuard(teraType, foeMoveType) {
  if (teraType === STELLAR) return 1;
  const m = mult(foeMoveType, [teraType]);
  return m === 0 ? 0 : m < 1 ? 0.5 : 1;
}

/** 테라 동안 강한 기술 이름 — 스텔라 = 테라클러스터 · 다른 타입 = 테라버스트 · 같은 타입은 그대로(null) */
export function teraStrongName(teraType, moveType) {
  if (teraType === STELLAR) return '테라클러스터';
  return teraType === moveType ? null : '테라버스트';
}
