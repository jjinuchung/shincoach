// 🚢 배 이야기 수학 (v498) — 조선소에서 만드는 부품으로 내는 두 걸음 문장 문제 · 순수(화면 없음)
// 이미 배운 셈(두 자리 수 × 한 자리 수 · 나눗셈 · 더하고 빼기)만 쓴다 — 어려운 점은 셈이 아니라 「무엇을 먼저 할까」
// 문제 꼴은 낚시터 배운 수학과 같다 — pad(숫자판) · steps(같이 풀기 줄) · choices(숫자판을 끄면 고르기 · 오답마다 그 실수의 힌트)
// 배 이야기에 나오는 사실(작은 컨테이너 약 6 m · 큰 컨테이너 약 12 m)은 .context/v497b/fish_ship_facts.md에서 확인한 것만
import { numPad } from './lakepad.js';
import { coachSteps } from './lakehelp.js';

/** 씨앗 → 0~1 난수 */
function rngOf(seed) {
  let s = (Math.floor(Number(seed) || 0) ^ 0x9e3779b9) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 문제 틀 — at = 어느 배의 몇째 부품에서 나오나('tour:0' …) · make(i(a,b) = a~b 정수) →
 *   { text, ans, unit, s1, s2(풀이 두 줄), wrong: [[값, 힌트] × 3 이상] } — 오답이 정답·서로와 같으면 그 오답은 빠진다
 */
const T = [
  {
    key: 'plate', at: ['tour:0', 'cargo:0'],
    make(i) {
      const k = i(3, 9); const each = i(12, 29); const used = i(11, 48); const n = each * k + used;
      return {
        text: `배 몸통에 붙일 철판이 ${n}장 있어요. ${used}장은 벌써 붙였고, 남은 철판은 ${k}곳에 똑같이 나누어 붙이려고 해요. 한 곳에 몇 장씩 붙이면 될까요?`,
        ans: each, unit: '장', s1: `① 남은 철판: ${n} − ${used} = ${n - used}`, s2: `② ${k}곳에 나누면: ${n - used} ÷ ${k} = ${each}`,
        wrong: [[n - used, `남은 철판까지만 구했어요 — ${k}곳에 나누어야 해요`], [each + 1, '나눗셈을 다시 해 봐요'], [Math.floor(n / k), `벌써 붙인 ${used}장을 먼저 빼야 해요`], [each + 10, '나눗셈을 다시 해 봐요']],
      };
    },
  },
  {
    key: 'pipe', at: ['tour:0', 'cargo:1'],
    make(i) {
      const a = i(4, 9); const m = i(12, 24); const b = i(2, 8); const n = a * m + b;
      return {
        text: `길이가 ${n} m인 쇠파이프에서 ${b} m를 잘라 냈어요. 남은 것을 ${a} m씩 자르면 몇 도막이 될까요?`,
        ans: m, unit: '도막', s1: `① 잘라 내고 남은 길이: ${n} − ${b} = ${n - b}`, s2: `② ${a} m씩 자르면: ${n - b} ÷ ${a} = ${m}`,
        wrong: [[n - b, `남은 길이까지만 구했어요 — ${a} m씩 나누어야 해요`], [m + 1, '나눗셈을 다시 해 봐요'], [m - 1, '나눗셈을 다시 해 봐요'], [m + 10, '나눗셈을 다시 해 봐요']],
      };
    },
  },
  {
    key: 'window', at: ['tour:1', 'cargo:2'],
    make(i) {
      const a = i(12, 24); const b = i(3, 7); const c = i(8, 29);
      return {
        text: `객실 벽에 창문을 한 줄에 ${a}개씩 ${b}줄로 달려고 해요. 지금까지 ${c}개를 달았어요. 더 달아야 할 창문은 몇 개일까요?`,
        ans: a * b - c, unit: '개', s1: `① 달아야 할 창문 모두: ${a} × ${b} = ${a * b}`, s2: `② 벌써 단 것을 빼면: ${a * b} − ${c} = ${a * b - c}`,
        wrong: [[a * b, `모두 몇 개인지까지만 구했어요 — 벌써 단 ${c}개를 빼야 해요`], [a * b + c, `벌써 단 ${c}개는 더하지 않고 빼요`], [a * b - c + 10, '곱셈과 뺄셈을 다시 해 봐요'], [a * b - c - 10, '곱셈과 뺄셈을 다시 해 봐요']],
      };
    },
  },
  {
    key: 'seat', at: ['tour:1', 'tour:2'],
    make(i) {
      const a = i(4, 8); const m = i(11, 19); const b = i(2, 3); const n = i(12, 26);
      return {
        text: `긴 의자에는 ${a}명, 작은 의자에는 ${b}명이 앉아요. 갑판에 긴 의자 ${m}개와 작은 의자 ${n}개를 놓으면 모두 몇 명이 앉을 수 있을까요?`,
        ans: a * m + b * n, unit: '명', s1: `① 긴 의자: ${a} × ${m} = ${a * m}, 작은 의자: ${b} × ${n} = ${b * n}`, s2: `② 더하면: ${a * m} + ${b * n} = ${a * m + b * n}`,
        wrong: [[a * m, '작은 의자에 앉는 사람도 더해요'], [b * n, '긴 의자에 앉는 사람도 더해요'], [(a + b) * (m + n), '의자마다 앉는 사람 수가 달라요 — 따로 곱한 뒤 더해요'], [a * m + b * n + 10, '더하기를 다시 해 봐요']],
      };
    },
  },
  {
    key: 'vest', at: ['tour:1', 'tour:2'],
    make(i) {
      const c = i(4, 9); const box = i(13, 28); const crew = i(12, 28); const n = c * box - crew;
      return {
        text: `유람선에 손님 ${n}명과 선원 ${crew}명이 타요. 한 사람에 한 벌씩 입을 구명조끼를 한 상자에 ${c}벌씩 담으면 몇 상자가 될까요?`,
        ans: box, unit: '상자', s1: `① 배에 타는 사람: ${n} + ${crew} = ${n + crew}`, s2: `② ${c}벌씩 담으면: ${n + crew} ÷ ${c} = ${box}`,
        wrong: [[n + crew, `사람 수까지만 구했어요 — ${c}벌씩 나누어 담아요`], [box + 1, '나눗셈을 다시 해 봐요'], [Math.floor(n / c), '선원이 입을 구명조끼도 있어야 해요'], [box + 10, '나눗셈을 다시 해 봐요']],
      };
    },
  },
  {
    key: 'paint', at: ['tour:2', 'cargo:0', 'cargo:1'],
    make(i) {
      const k = i(4, 9); const can = i(6, 24); const A = k * can;
      return {
        text: `페인트 한 통으로 벽 ${k} m²를 칠할 수 있어요. 넓이가 ${A} m²인 벽을 두 번씩 칠하려면 페인트는 모두 몇 통 있어야 할까요?`,
        ans: can * 2, unit: '통', s1: `① 한 번 칠할 때: ${A} ÷ ${k} = ${can}`, s2: `② 두 번 칠하면: ${can} × 2 = ${can * 2}`,
        wrong: [[can, '한 번 칠할 때까지만 구했어요 — 두 번 칠해요'], [A * 2, `칠할 넓이까지만 구했어요 — 한 통으로 ${k} m²를 칠해요`], [can * 2 + 1, '셈을 다시 해 봐요'], [can + 2, '두 번은 2를 더하는 것이 아니라 2를 곱해요']],
      };
    },
  },
  {
    key: 'crane', at: ['cargo:2', 'cargo:3'],
    make(i) {
      const a = i(3, 6); const m = i(12, 28); const rest = i(10, 25);
      return {
        text: `크레인이 컨테이너 하나를 옮기는 데 ${a}분 걸려요. 컨테이너 ${m}개를 옮기고 가운데에 ${rest}분을 쉬면 모두 몇 분이 걸릴까요?`,
        ans: a * m + rest, unit: '분', s1: `① 옮기는 시간: ${a} × ${m} = ${a * m}`, s2: `② 쉬는 시간을 더하면: ${a * m} + ${rest} = ${a * m + rest}`,
        wrong: [[a * m, `옮기는 시간까지만 구했어요 — 쉬는 ${rest}분도 더해요`], [a * m - rest, '쉬는 시간은 빼지 않고 더해요'], [a * (m + rest), `쉬는 ${rest}분에는 ${a}를 곱하지 않아요`], [a * m + rest + 10, '셈을 다시 해 봐요']],
      };
    },
  },
  {
    key: 'box', at: ['cargo:3', 'cargo:1'],
    make(i) {
      const a = i(11, 24); const b = i(4, 9);
      return {
        text: `작은 컨테이너는 길이가 약 6 m, 큰 컨테이너는 약 12 m예요. 작은 컨테이너 ${a}개와 큰 컨테이너 ${b}개를 한 줄로 이어 놓으면 모두 약 몇 m일까요?`,
        ans: 6 * a + 12 * b, unit: 'm', s1: `① 작은 것: 6 × ${a} = ${6 * a}, 큰 것: 12 × ${b} = ${12 * b}`, s2: `② 더하면: ${6 * a} + ${12 * b} = ${6 * a + 12 * b}`,
        wrong: [[6 * a, '큰 컨테이너 길이도 더해요'], [6 * (a + b), '큰 컨테이너는 6 m가 아니라 12 m예요'], [12 * (a + b), '작은 컨테이너는 12 m가 아니라 6 m예요'], [6 * a + 12 * b + 10, '더하기를 다시 해 봐요']],
      };
    },
  },
  {
    key: 'stack', at: ['cargo:3', 'cargo:2'],
    make(i) {
      const a = i(13, 26); const b = i(3, 6); const c = i(9, 38);
      return {
        text: `컨테이너를 한 층에 ${a}개씩 ${b}층으로 쌓았어요. 항구에서 ${c}개를 내렸다면 배에 남은 컨테이너는 몇 개일까요?`,
        ans: a * b - c, unit: '개', s1: `① 쌓은 컨테이너 모두: ${a} × ${b} = ${a * b}`, s2: `② 내린 것을 빼면: ${a * b} − ${c} = ${a * b - c}`,
        wrong: [[a * b, `쌓은 수까지만 구했어요 — 내린 ${c}개를 빼야 해요`], [a * b + c, `내린 ${c}개는 더하지 않고 빼요`], [a * b - c + 10, '곱셈과 뺄셈을 다시 해 봐요'], [a * b - c - 10, '곱셈과 뺄셈을 다시 해 봐요']],
      };
    },
  },
  {
    key: 'trip', at: ['cargo:0', 'cargo:2', 'tour:2'],
    make(i) {
      const v = i(24, 38); const h = i(3, 8); const left = i(15, 90); const n = v * h + left;
      return {
        text: `배가 한 시간에 ${v} km씩 가요. 항구까지 ${n} km인데 ${h}시간을 갔어요. 이제 몇 km를 더 가면 항구에 닿을까요?`,
        ans: left, unit: 'km', s1: `① 지금까지 간 거리: ${v} × ${h} = ${v * h}`, s2: `② 남은 거리: ${n} − ${v * h} = ${left}`,
        wrong: [[v * h, '간 거리까지만 구했어요 — 항구까지 거리에서 빼야 해요'], [n - v, `${h}시간 동안 갔으니 ${v}에 ${h}를 곱한 뒤 빼요`], [left + 10, '셈을 다시 해 봐요'], [n - h, `시간 ${h}를 바로 빼면 안 돼요 — 먼저 간 거리를 구해요`]],
      };
    },
  },
];
export const SHIP_STORIES = T.map((t) => t.key);

const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const BY = Object.fromEntries(T.map((t) => [t.key, t]));

/** 틀 하나 → 문제 (순수 · 같은 씨앗이면 같은 문제) — 오답이 셋 안 되면 null */
export function shipStory(key, seed) {
  if (!hasOwn(BY, String(key))) return null;
  const rnd = rngOf(seed);
  const r = BY[key].make((a, b) => a + Math.floor(rnd() * (b - a + 1)));
  const seen = new Set([r.ans]);
  const wrong = [];
  for (const [v, hint] of r.wrong) {
    if (!Number.isInteger(v) || v <= 0 || seen.has(v) || wrong.length >= 3) continue;
    seen.add(v);
    wrong.push({ text: `${v}${/^[a-z]/.test(r.unit) ? ' ' : ''}${r.unit}`, ok: false, hint });
  }
  if (wrong.length < 3) return null;
  const choices = [{ text: `${r.ans}${/^[a-z]/.test(r.unit) ? ' ' : ''}${r.unit}`, ok: true }, ...wrong];
  for (let i = choices.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [choices[i], choices[k]] = [choices[k], choices[i]]; }
  const q = { id: `s:${key}`, label: '🚢 배 이야기', text: r.text, qk: r.text, lv: 1, choices, solve: `${r.s1} → ${r.s2}` };
  return { ...q, pad: numPad(q), steps: coachSteps('', [r.s1, r.s2], String(r.ans), r.text), tk: `ship.${key}` };
}
/**
 * 지금 만드는 부품에 맞는 배 이야기 (순수) — at = 'tour:1' 꼴 · avoid = 바로 앞 문제 글(같은 글이면 다음 씨앗) · only = 그 틀만(숫자만 바꿔 한 번 더)
 */
export function shipStoryFor(at, seed, { avoid = '', only = '' } = {}) {
  const fit = only ? [only] : T.filter((t) => t.at.includes(String(at))).map((t) => t.key);
  const list = fit.length ? fit : SHIP_STORIES;
  for (let t = 0; t < 12; t++) {
    const s = ((Number(seed) || 0) + t * 7919) >>> 0;
    const q = shipStory(list[Math.floor(rngOf(s ^ 0x51f15e)() * list.length)], s);
    if (q && q.qk !== avoid) return q;
  }
  return null;
}
