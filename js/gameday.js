// 🎮 게임별 판 수 · 게임기 장면 말 (v444 · 2026-11-29 아버님 「미니게임 퀄리티가 너무 떨어진다」 → 기본안 「추천대로」)
//   지금까지 📤엔 「🎮 게임 5판」 한 줄뿐이라 진우가 무엇을 즐기는지 몰랐다 → 판마다 하루 기록에 줄(무슨 게임 · 시작 시각 · 시작/끝까지/그만둠/돌려받음)
//   · 시작 줄만 있고 끝 줄이 없는 판 = 「끝 기록 없는 판」(판 도중 창이 꺼진 판 — 그날 첫 판이어도 · 🔍 Codex 256차 P2) · 판 수(gamePlays)와 견주지 않는다
//     (v444로 바꾼 날 앞 판·두 기기 병합이 끼지 않게) · 「누구랑?」·「어떤 포켓몬?」에서 그만둬 돌려받은 판은 u 줄로 빼낸다
// ★ 순수 — 아무것도 import하지 않는다(db.js·upload.js가 부른다 · minigame.js는 timelimit → db를 끌고 와서 이름표를 여기 따로 둔다 — 시험이 GAMES와 맞춰 본다)

/** 📤 하루 목록 칸 (db DAILY_LISTS · 합집합 — 두 기기를 합쳐도 같은 판은 한 번) */
export const GAME_DAY_LISTS = ['gameRounds'];
/** [id, 그림, 이름] — minigame.GAMES와 같은 차례 · ★ 새 게임은 여기도 */
export const GAME_TAGS = [
  ['dig', '🕳️', '디그다 잡기'], ['run', '🏃', '파트너 달리기'], ['shadow', '👤', '그림자 포켓몬'], ['pair', '🃏', '포켓몬 짝 맞추기'],
  ['berry', '🍓', '나무열매 받기'], ['balloon', '🎈', '로켓단 열기구'], ['tower', '🗼', '몬스터볼 탑 쌓기'], ['tug', '🤼', '아빠랑 줄다리기'],
  ['adv', '🗺️', '파트너 대모험'], ['jig', '🖼️', '포켓몬 그림 맞추기'], ['throw', '🎯', '몬스터볼 던지기'], ['fish', '🎣', '잉어킹 낚시'],
  ['sort', '🔀', '타입 나누기'], ['diff', '🔍', '우리 집 다른 그림 찾기'], ['simon', '🧠', '포켓몬 따라 하기'], ['ssok', '🌀', '쏙쏙! 파트너 모험'],
];
const tagOf = (id) => GAME_TAGS.find((t) => t[0] === id) || null;

/** 줄 표시 — s 시작 · e 끝까지(시간이 다 됨·다 맞춤·깃대·보스) · q 판 도중 그만둠 · u 「누구랑?」·「어떤 포켓몬?」에서 그만둬 판을 돌려받음 */
const MARKS = ['s', 'e', 'q', 'u'];

/** 판 한 줄 열쇠 (순수) — 'dig@1764400000000:e' · kind = 표시 하나(true → e · false → q) · 모르는 게임·표시·깨진 시각은 null */
export function gameRoundKey(id, t0, kind) {
  const k = kind === true ? 'e' : kind === false ? 'q' : kind;
  if (!MARKS.includes(k)) return null;
  if (typeof id !== 'string' || !tagOf(id)) return null;
  if (typeof t0 !== 'number' || !Number.isFinite(t0) || t0 <= 0) return null;
  return `${id}@${Math.floor(t0)}:${k}`;
}
/** 한 판의 하루 기록 증분 (순수) — 열쇠를 못 만들면 null */
export function gameDayDelta(id, t0, kind) {
  const k = gameRoundKey(id, t0, kind);
  return k ? { gameRounds: [k] } : null;
}

/**
 * 📤 하루 한 줄 (순수) — 「🎮 게임별: 🕳️ 디그다 잡기 2판(끝까지 1), 🌀 쏙쏙! 파트너 모험 1판(끝까지 1), 끝 기록 없는 판 1(🕳️)」
 *   판 = 같은 「게임@시작 시각」의 줄들 · 돌려받은 판(u)은 뺀다 · 시작 줄이 빠진 판(저장 실패)도 끝 줄로 센다 ·
 *   많이 한 게임부터(같으면 GAMES 차례) · 끝 줄이 없는 판은 따로(괄호 = 어느 게임 · GAMES 차례) · 알아볼 줄이 없으면 '' (옛 판 날)
 */
export function gameDayLine(d) {
  const list = d && typeof d === 'object' && Array.isArray(d.gameRounds) ? d.gameRounds : [];
  const rounds = new Map(); // '게임@시각' → { id, ks }
  for (const k of list) {
    const m = typeof k === 'string' ? /^([^@:]+)@([1-9]\d*):([sequ])$/.exec(k) : null; // 시각은 앞자리 0 없는 양의 정수(gameRoundKey가 쓰는 꼴)
    if (!m || !tagOf(m[1]) || !Number.isSafeInteger(Number(m[2]))) continue; // 깨진 줄은 뺀다 — 같은 판이 둘로 갈리지 않게(🔍 Codex 257차 P3)
    const key = `${m[1]}@${m[2]}`;
    if (!rounds.has(key)) rounds.set(key, { id: m[1], ks: new Set() });
    rounds.get(key).ks.add(m[3]);
  }
  const by = new Map();
  const lost = new Set();
  let lostN = 0;
  for (const r of rounds.values()) {
    if (r.ks.has('u')) continue;
    const c = by.get(r.id) || { n: 0, e: 0 };
    c.n += 1;
    if (r.ks.has('e')) c.e += 1;
    by.set(r.id, c);
    if (!r.ks.has('e') && !r.ks.has('q')) { lostN += 1; lost.add(r.id); }
  }
  if (!by.size) return '';
  const order = (id) => GAME_TAGS.findIndex((t) => t[0] === id);
  const parts = [...by].sort((a, b) => b[1].n - a[1].n || order(a[0]) - order(b[0]))
    .map(([id, c]) => { const t = tagOf(id); return `${t[1]} ${t[2]} ${c.n}판(끝까지 ${c.e})`; });
  if (lostN) parts.push(`끝 기록 없는 판 ${lostN}(${[...lost].sort((a, b) => order(a) - order(b)).map((id) => tagOf(id)[1]).join('')})`);
  return `🎮 게임별: ${parts.join(', ')}`;
}

/** 🛑 블랙박스 게임기 장면 말 (순수) — 고르기 · 「🏃 파트너 달리기 판 중」 · 「… 끝 화면」 */
export function gameSceneLine(view, id) {
  const t = tagOf(id);
  const name = t ? `${t[1]} ${t[2]}` : '🎮';
  if (view === 'play') return `${name} 판 중`;
  if (view === 'result') return `${name} 끝 화면`;
  return '🎮 고르기';
}
