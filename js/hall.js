// 🏆 명예의 전당 — 트레이너 레벨 100 축하 · 저장 규칙 (v490 · 2027-01-01 아버님 「명예의 전당, 코인 1,000, 환상의 포켓몬 고르기 로 하자」)
// 흐름: 레벨 100이 된 뒤 홈에 오면 문이 열린다 → 캐릭터·아끼는 포켓몬들 소개 → 💰 → 환상의 포켓몬 하나 고르기 → 기념사진 (화면은 hallview.js)
//
// 저장 모양 profile.hall = { seen, coin, pick, at, shot }
//  · seen 처음 본 때 · coin 💰를 받았나(0|1) · pick 고른 포켓몬 · at 고른 때
//  · shot 그날의 기념사진 재료 { at, mate: 파트너, team: [{ id, lv }] 여섯까지, look: 캐릭터 모습(안 만들었으면 null) } — 그림을 저장하지 않고 이것으로 다시 그린다
//    (나중에 진화하거나 옷을 갈아입어도 그날 모습 그대로 · 앨범 30장 한도와 무관 · 백업에 실린다)
//  · 💰는 「본 때」와 **같은 트랜잭션**에서 한 번 — 소개 도중 앱이 꺼져도 잃거나 두 번 받지 않는다. 쓰면 줄어드는 값이라 「없어졌나」로 다시 주지 않는다(coin 표시만 믿는다)
//  · 🏆 트로피는 팔거나 줄 수 없는 가구라 표시를 따로 두지 않는다 — 집이 있고 가방에 없으면 하나(집을 나중에 차렸거나 백업 병합으로 가방만 옛것이어도)
// 레벨은 부르는 쪽(xp.js)이 **저장된** 경험치로 세어 넘긴다 — 이 파일은 xp·db·pokemon을 import하지 않는다(서로 불러 꼬인다)
import { houseOf, furnById, TROPHY_ID } from './house.js';
import { lookOf } from './avatar.js';

/** 문이 열리는 트레이너 레벨 · 함께 받는 코인 */
export const HALL_LV = 100;
export const HALL_COINS = 1000;
/** 고를 수 있는 환상의 포켓몬 셋 — 게노세크트 · 멜메탈 · 복숭악동 (명단·생일 후보·도감이 모두 이것을 본다) */
export const HALL_MONS = [649, 809, 1025];
/** 소개하는 포켓몬 수 (파트너 포함) */
export const TEAM_MAX = 6;

const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const okTime = (t) => (Number.isSafeInteger(t) && t > 0 ? t : 0);
const okMon = (v) => (Number.isInteger(v) && v >= 1 && v <= 1025 ? v : 0);

/** 기념사진 재료 고쳐 읽기 (새 객체) — 때가 틀리면 null */
function shotOf(raw) {
  if (!isObj(raw) || !okTime(raw.at)) return null;
  const team = [];
  for (const m of Array.isArray(raw.team) ? raw.team : []) {
    const id = isObj(m) ? okMon(m.id) : 0;
    if (!id || team.some((x) => x.id === id) || team.length >= TEAM_MAX) continue;
    team.push({ id, lv: Number.isInteger(m.lv) && m.lv >= 1 && m.lv <= 999 ? m.lv : 1 });
  }
  return { at: raw.at, mate: okMon(raw.mate), team, look: isObj(raw.look) ? lookOf(raw.look) : null };
}

/** 고쳐 읽은 기록 (새 객체 · 없거나 깨졌으면 빈 기록) */
export function hallOf(raw) {
  const r = isObj(raw) ? raw : {};
  const pick = HALL_MONS.includes(r.pick) ? r.pick : 0;
  const at = pick ? okTime(r.at) : 0;
  return { seen: okTime(r.seen) || at, coin: r.coin === 1 ? 1 : 0, pick, at, shot: shotOf(r.shot) };
}
/** 복사 (프로필 복사용) — 객체가 아니면 null */
export function copyHall(raw) {
  return isObj(raw) ? hallOf(raw) : null;
}

/** 두 기록 가운데 앞선 쪽 — 때가 이른 쪽(때를 모르면 뒤로) · 같으면 글이 작은 쪽 (차례와 상관없이 같게) */
function earlier(x, y, when) {
  if (!x || !y) return x || y;
  const a = when(x) || Number.MAX_SAFE_INTEGER;
  const b = when(y) || Number.MAX_SAFE_INTEGER;
  if (a !== b) return a < b ? x : y;
  return JSON.stringify(x) <= JSON.stringify(y) ? x : y;
}
/**
 * 백업 병합 (순수) — 본 때·사진은 이른 쪽 · 고른 친구는 먼저 고른 쪽 · 💰 받은 것은 받은 쪽 · 둘 다 없으면 null
 * (옛 백업이 받은 것·고른 것을 지워 또 받지 않게)
 */
export function mergeHall(a, b) {
  if (!isObj(a) && !isObj(b)) return null;
  const x = hallOf(a);
  const y = hallOf(b);
  const p = earlier(x.pick ? { pick: x.pick, at: x.at } : null, y.pick ? { pick: y.pick, at: y.at } : null, (v) => v.at);
  return hallOf({
    seen: x.seen && y.seen ? Math.min(x.seen, y.seen) : x.seen || y.seen,
    coin: x.coin || y.coin,
    pick: p ? p.pick : 0,
    at: p ? p.at : 0,
    shot: earlier(x.shot, y.shot, (v) => v.at),
  });
}

/**
 * 지금 상태 (순수) — 'show' 문이 열릴 때(레벨 100 이상인데 아직 안 봄) · 'gift' 봤지만 아직 안 고름(기한 없음) · 'done' 다 봄 · '' 아직
 * 본 뒤에는 레벨을 다시 묻지 않는다(프로필을 다시 읽는 동안 잠깐 레벨 1로 보인다)
 */
export function hallNow(profile, level) {
  const e = hallOf(profile && profile.hall);
  if (!e.seen) return Number(level) >= HALL_LV ? 'show' : '';
  return e.pick ? 'done' : 'gift';
}

/** 🏆 트로피를 지금 줄 수 있나 — 집이 시작됐고 가방에 없다 */
export function needTrophy(profile) {
  const items = isObj(profile && profile.items) ? profile.items : {};
  return !!furnById(TROPHY_ID) && !!houseOf(profile).started && !(Number(items[TROPHY_ID]) >= 1);
}

/**
 * 🏆 문을 열었다 (규칙 · profile을 고친다) — 본 때·기념사진 재료를 적고 💰 1,000과 🏆 트로피를 준다 (한 번)
 * @param {number} level 저장된 경험치로 센 레벨 · @param {object} shot { mate, team, look }
 * @returns {{ok:true, first:boolean, coin:boolean, trophy:boolean}|{ok:false, why:'save'|'level'|'already'}}
 */
export function hallOpenRule(profile, level, shot, now) {
  const t = okTime(now);
  if (!t) return { ok: false, why: 'save' };
  const e = hallOf(profile.hall);
  const first = !e.seen;
  if (first && !(Number(level) >= HALL_LV)) return { ok: false, why: 'level' }; // 경험치가 아직 저장되지 않은 채 왔다 — 받은 것처럼 보이지 않게
  const coin = !e.coin;
  const trophy = needTrophy(profile);
  if (!first && !coin && !trophy) return { ok: false, why: 'already' };
  if (first) e.seen = t;
  if (!e.shot) e.shot = shotOf({ ...(isObj(shot) ? shot : {}), at: t });
  if (coin) {
    profile.coins = (Number(profile.coins) || 0) + HALL_COINS;
    profile.coinsEarned = (Number(profile.coinsEarned) || 0) + HALL_COINS;
    e.coin = 1;
  }
  if (trophy) profile.items = { ...(isObj(profile.items) ? profile.items : {}), [TROPHY_ID]: 1 };
  profile.hall = e;
  return { ok: true, first, coin, trophy };
}

/**
 * 환상의 포켓몬 고르기 (규칙 · profile을 고친다) — 셋 가운데 하나 · 한 번만 · 문을 연 뒤에만
 * 처음 얻은 포켓몬이면 파트너(잡기와 같은 규칙)
 * @returns {{ok:true, mon:number}|{ok:false, why:'save'|'bad'|'seen'|'done', pick?:number}}
 */
export function hallPickRule(profile, mon, now) {
  const t = okTime(now);
  if (!t) return { ok: false, why: 'save' };
  const e = hallOf(profile.hall);
  if (e.pick) return { ok: false, why: 'done', pick: e.pick };
  if (!e.seen) return { ok: false, why: 'seen' };
  if (!HALL_MONS.includes(mon)) return { ok: false, why: 'bad' };
  e.pick = mon;
  e.at = t;
  profile.hall = e;
  const caught = isObj(profile.caught) ? profile.caught : {};
  if (!(Number(caught[mon]) > 0)) profile.caught = { ...caught, [mon]: 1 };
  if (!profile.partner) profile.partner = mon;
  return { ok: true, mon };
}

/** 📤 기록 한 줄 (Claude·아버님용) — 아직이면 '' · nameOf = 번호 → 이름 */
export function hallMdLine(raw, nameOf) {
  const e = hallOf(raw);
  if (!e.seen) return '';
  const day = (ms) => { const d = new Date(ms); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
  return `🏆 명예의 전당: ${day(e.seen)}에 봄${e.coin ? ` · 💰 ${HALL_COINS} 받음(그날 번 코인에 들어 있음)` : ''}`
    + ` · ${e.pick ? `${nameOf(e.pick)} 고름${e.at ? `(${day(e.at)})` : ''}` : '아직 안 고름'}`;
}
