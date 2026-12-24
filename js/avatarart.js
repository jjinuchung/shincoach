// 🧑 진우 캐릭터 그림 — 코드로 그린 2.4등신 인형 (SVG 글자 · 순수 함수 · DOM 없음 → node에서 그림 시안 페이지도 이것으로 만든다)
// 🎨 v460 모험 RPG풍으로 다시 그림 (12-19 진우 「도형 붙인 것 같다」 → 시안 3nesyjmAHu8e6DdiXVWj1j → 아버님 「모험 RPG풍으로 하자」):
//   갈색 굵은 바깥선 · 그 면 안으로 자른 한쪽 그림자 · 색 눈동자와 반짝이 · 갈래 앞머리 · 이어진 팔다리 · 걸을 때 팔다리 따로(.av-leg · .av-arm · .av-body)
// 자리는 옛 그림과 같다 — viewBox 0 0 100 124 · 발밑 y 118 → 방·계단·놀기·사진·낚시·섬·이사 밤 장면이 그대로 따라온다
// 그리는 차례: 그림자 → 망토(뒤) → 가방(뒤) → 뒷머리 → 다리·신발 → 목 → 윗옷 → 팔(소매·장갑) → 가방끈·망토 고리·목도리 → 귀·얼굴 → 눈·코·입 → 앞머리 → 모자
// 🧢 지우 모자 앞 무늬는 비공개 저장소에서 받은 것만 (아래 「지우 모자 무늬」) · 모습은 avatar.js lookOf()로 고쳐 읽은 것 — 모르는 값이면 처음 모습
import { lookOf, wearById, skinById, hairColorById } from './avatar.js';

const LINE = '#3a2620';
const INK = '#2a1a14';

/** 색 칸마다 f를 거쳐 다시 묶는다 — '#rrggbb'가 아니면 그대로 */
function recolor(hex, f) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const g = (v) => Math.max(0, Math.min(255, Math.round(f(v))));
  return `#${((g((n >> 16) & 255) << 16) | (g((n >> 8) & 255) << 8) | g(n & 255)).toString(16).padStart(6, '0')}`;
}
/** 어둡게 */
export function shade(hex, k) {
  return recolor(hex, (v) => v * (1 - k));
}
/** 밝게 */
const tint = (hex, k) => recolor(hex, (v) => v + (255 - v) * k);
// ───────────────────── 🧢 지우 모자 무늬 (v293) ─────────────────────
// 애니의 공식 모자 무늬는 공개 저장소에 그림으로 두지 않는다 → 비공개 저장소에서 📤 열쇠로 받아 이 기기에만(hatmarks.js가 setHatMarks로 넣는다).
// 무늬가 없으면 모자는 앞판까지만 그린다. 받은 것은 그림에 들어가므로 허용한 도형·숫자·색만 통과(hatMarksOf) — 글자·주소·스크립트가 섞일 수 없다.
// 무늬 칸: 모자 크라운 전체 — 가로 0~54 · 세로 0~26 · 무늬마다 자리가 다르다(관동은 챙 바로 위 · 하나는 위쪽)
// v460: 새 크라운(x 25~75 · y 4.4~27.6)에 같은 비율로 옮겨 그린다(MARK_AT) — 받은 무늬 자료는 그대로
const MARK_ID = /^[a-z0-9_]{1,24}$/;
const HEX = /^#[0-9a-f]{6}$/i;
const PATH_D = /^[MmLlHhVvCcSsQqTtAaZz0-9 .,-]{1,800}$/;
const POINTS = /^[0-9 .,-]{1,400}$/;
const numIn = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
let HAT_MARKS = {};
const MARK_AT = 'translate(25 4.4) scale(0.926 0.892)';

/** 도형 하나 고쳐 읽기 (순수) — 허용한 꼴이 아니면 null */
function markShapeOf(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
  const paint = {};
  if (s.fill !== undefined) { if (s.fill !== 'none' && !(typeof s.fill === 'string' && HEX.test(s.fill))) return null; paint.fill = s.fill; }
  if (s.stroke !== undefined) { if (!(typeof s.stroke === 'string' && HEX.test(s.stroke))) return null; paint.stroke = s.stroke; }
  if (s.sw !== undefined) { if (!numIn(s.sw, 0, 4)) return null; paint.sw = s.sw; }
  if (s.t === 'path' && typeof s.d === 'string' && PATH_D.test(s.d)) return { t: 'path', d: s.d, ...paint };
  if (s.t === 'polygon' && typeof s.points === 'string' && POINTS.test(s.points)) return { t: 'polygon', points: s.points, ...paint };
  if (s.t === 'circle' && numIn(s.cx, -5, 60) && numIn(s.cy, -5, 32) && numIn(s.r, 0, 30)) return { t: 'circle', cx: s.cx, cy: s.cy, r: s.r, ...paint };
  if (s.t === 'ellipse' && numIn(s.cx, -5, 60) && numIn(s.cy, -5, 32) && numIn(s.rx, 0, 30) && numIn(s.ry, 0, 30)) return { t: 'ellipse', cx: s.cx, cy: s.cy, rx: s.rx, ry: s.ry, ...paint };
  if (s.t === 'rect' && numIn(s.x, -5, 60) && numIn(s.y, -5, 32) && numIn(s.w, 0, 60) && numIn(s.h, 0, 32) && (s.rx === undefined || numIn(s.rx, 0, 30))) return { t: 'rect', x: s.x, y: s.y, w: s.w, h: s.h, rx: s.rx || 0, ...paint };
  return null;
}
/**
 * 받은 무늬 목록 → { 무늬 id: [도형] } (순수) — [{ id, shapes: [{ t, …, fill, stroke, sw }] }] ·
 * 도형 하나라도 틀리면 그 무늬는 통째로 버린다(반쯤 그린 무늬가 나오지 않게) · 무늬 40 · 도형 30까지
 */
export function hatMarksOf(list) {
  const out = {};
  for (const m of Array.isArray(list) ? list.slice(0, 40) : []) {
    if (!m || typeof m !== 'object' || typeof m.id !== 'string' || !MARK_ID.test(m.id) || !Array.isArray(m.shapes) || !m.shapes.length || m.shapes.length > 30) continue;
    const shapes = m.shapes.map(markShapeOf);
    if (shapes.every(Boolean)) out[m.id] = shapes;
  }
  return out;
}
let marksGen = 0;
/** 무늬를 넣는다(hatmarks.js) — 고쳐 읽은 수를 돌려준다 */
export function setHatMarks(list) {
  HAT_MARKS = hatMarksOf(list);
  marksGen += 1; // 담아 둔 그림 주소(avatarSrc)는 무늬가 바뀌면 다시 만든다
  return Object.keys(HAT_MARKS).length;
}
/** 지금 그 무늬를 가졌나 (그림 시안·시험) */
export function hasHatMark(id) {
  return Object.prototype.hasOwnProperty.call(HAT_MARKS, id);
}
function markSvg(id) {
  if (!id || !hasHatMark(id)) return '';
  const paint = (s) => `fill="${s.fill === undefined ? 'none' : s.fill}"${s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.sw === undefined ? 1 : s.sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}`;
  const one = (s) => {
    if (s.t === 'path') return `<path d="${s.d}" ${paint(s)}/>`;
    if (s.t === 'polygon') return `<polygon points="${s.points}" ${paint(s)}/>`;
    if (s.t === 'circle') return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" ${paint(s)}/>`;
    if (s.t === 'ellipse') return `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" ${paint(s)}/>`;
    return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.rx}" ${paint(s)}/>`;
  };
  return `<g transform="${MARK_AT}">${HAT_MARKS[id].map(one).join('')}</g>`;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** 바깥선 굵기 · 그림자 짙기 */
const SW = 1.45;
const SHADOW_K = 0.17;

/** 자르기 id — 이름표(uid)와 모양으로 짓는다: 같은 id면 늘 같은 모양(한 화면에 같은 이름표 그림이 둘이어도 엉키지 않는다) */
function hashOf(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
function clipOf(c, d) {
  const id = `av${c.uid}-${hashOf(d)}`;
  if (c.clips.has(id)) return { id, def: '' };
  c.clips.add(id);
  return { id, def: `<clipPath id="${id}"><path d="${d}"/></clipPath>` };
}

/** 색 면 하나 — 바탕 → (그 면 안으로 자른) 무늬·그림자·밝은 면 → 윤곽선 */
function part(c, d, fill, o = {}) {
  let out = `<path d="${d}" fill="${fill}"/>`;
  if (o.sh || o.hi || o.extra) {
    const { id, def } = clipOf(c, d);
    out += `${def}<g clip-path="url(#${id})">`
      + (o.extra || '')
      + (o.sh ? `<path d="${o.sh}" fill="${shade(fill, o.shK ?? SHADOW_K)}"${o.evenodd ? ' fill-rule="evenodd"' : ''}/>` : '')
      + (o.hi ? `<path d="${o.hi}" fill="${tint(fill, o.hiK ?? 0.32)}"/>` : '')
      + (o.top || '')
      + '</g>';
  }
  if (o.line !== false) out += `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${o.sw ?? SW}" stroke-linejoin="round"/>`;
  return out;
}
/** 가는 안쪽 선 */
function ln(c, d, color, w) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
/** 왼쪽 그림을 가운데(x 50)로 뒤집어 오른쪽에 */
const mirror = (svg) => `<g transform="matrix(-1 0 0 1 100 0)">${svg}</g>`;

/** 점 목록 → 바깥으로 살짝 부푼 곡선 (삐죽 머리) */
function soft(pts, cx, cy, bulge, close = true) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  const n = close ? pts.length : pts.length - 1;
  for (let i = 1; i <= n; i++) {
    const a = pts[i - 1];
    const b = pts[i % pts.length];
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const dx = mx - cx;
    const dy = my - cy;
    const L = Math.hypot(dx, dy) || 1;
    d += ` Q${(mx + (dx / L) * bulge).toFixed(1)} ${(my + (dy / L) * bulge).toFixed(1)} ${b[0]} ${b[1]}`;
  }
  return close ? `${d} Z` : d;
}
function starPts(cx, cy, R, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r : R;
    pts.push(`${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

// ───────────── 머리 (얼굴·귀·목) ─────────────
const FACE = 'M30 33 C30 20.5 38.8 12.5 50 12.5 C61.2 12.5 70 20.5 70 33 C70 43.5 66.2 50.3 59.6 53.2 C56.6 54.5 53.4 55.2 50 55.2 C46.6 55.2 43.4 54.5 40.4 53.2 C33.8 50.3 30 43.5 30 33 Z';
const FACE_SH = 'M18 4 H82 V62 H18 Z M47.2 31.4 m-21 0 a21 24.2 0 1 0 42 0 a21 24.2 0 1 0 -42 0 Z';
const EAR = 'M30.8 31.8 C27.6 31.6 26.2 34.4 26.6 37.4 C27 40.4 29 42 31.6 41.4 Z';
const NECK = 'M45.6 49.6 L54.4 49.6 L54.6 59 L45.4 59 Z';

function ears(c, skin) {
  // 양쪽을 따로 만든다 — 자르기 정의는 처음 한 번만 들어간다(clipOf)
  const one = () => part(c, EAR, skin, { sh: 'M24 36 H34 V44 H24 Z', shK: 0.1 }) + ln(c, 'M30.4 34.4 Q28.4 36.4 30.2 39', shade(skin, 0.3), 0.9);
  return one() + mirror(one());
}
function neck(c, skin) {
  return part(c, NECK, skin, { sh: 'M44 48 H56 V54.6 Q50 57 44 54.6 Z', shK: 0.2, line: false });
}
function face(c, skin) {
  return part(c, FACE, skin, { sh: FACE_SH, evenodd: true, shK: 0.09 });
}

// ───────────── 눈·눈썹·코·입 ─────────────
const EYE_X = [41.6, 58.4];
const EYE_Y = 39;
function brows(c, hc) {
  const col = shade(hc, 0.08);
  return EYE_X.map((x) => `<path d="M${x - 3.4} 32.3 Q${x} 30.7 ${x + 3.4} 32" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
}
function eyes(c, kind) {
  const y = EYE_Y;
  if (kind === 'smile') {
    return EYE_X.map((x) => `<path d="M${x - 4} ${y + 0.8} Q${x} ${y - 4.4} ${x + 4} ${y + 0.8}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`).join('');
  }
  const big = kind === 'shine';
  // 흰자 · 색 눈동자(위가 짙음) · 동공 · 반짝이 둘 · 굵은 윗눈꺼풀
  const rx = big ? 3.55 : 3.25;
  const ry = big ? 4.6 : 4.25;
  const gid = `av${c.uid}-ir`;
  c.defs.push(`<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a10"/><stop offset="1" stop-color="#a06a38"/></linearGradient>`);
  return EYE_X.map((x, i) => {
    return `<ellipse cx="${x}" cy="${y + 0.7}" rx="${rx + 1.1}" ry="${ry - 0.1}" fill="#fff"/>`
      + `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${gid})"/>`
      + `<ellipse cx="${x}" cy="${y + 0.5}" rx="${rx * 0.52}" ry="${ry * 0.58}" fill="#1a0f0a"/>`
      + `<circle cx="${x + 1.15}" cy="${y - 1.55}" r="${big ? 1.5 : 1.25}" fill="#fff"/>`
      + `<circle cx="${x - 1.2}" cy="${y + 1.75}" r="${big ? 0.75 : 0.6}" fill="#fff" opacity="0.9"/>`
      + (big ? `<path d="M${x + 2.3} ${y + 1.2} l0.5 -1.1 l0.5 1.1 l1.1 0.5 l-1.1 0.5 l-0.5 1.1 l-0.5 -1.1 l-1.1 -0.5 Z" fill="#fff"/>` : '')
      + `<path d="M${x - rx - 1.4} ${y - 1.5} Q${x} ${y - ry - 2.7} ${x + rx + 1.5} ${y - 1.8}" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>`
      ;
  }).join('');
}
function noseMouth(c, skin, kind) {
  const nose = `<path d="M49.4 45 Q50.7 46.1 49.7 47.1" fill="none" stroke="${shade(skin, 0.35)}" stroke-width="1" stroke-linecap="round"/>`;
  const open = kind !== 'dot';
  const mouth = open
    ? `<path d="M46.2 48.9 Q50 49.9 53.8 48.9 Q53.2 53.4 50 53.6 Q46.8 53.4 46.2 48.9 Z" fill="#7c2e24" stroke="${LINE}" stroke-width="0.9" stroke-linejoin="round"/>`
      + `<path d="M47.8 52.4 Q50 50.9 52.2 52.4 Q51.4 53.45 50 53.55 Q48.6 53.45 47.8 52.4 Z" fill="#e8737a"/>`
    : `<path d="M46.6 49.3 Q50 52.5 53.4 49.3" fill="none" stroke="#7b3a2a" stroke-width="1.35" stroke-linecap="round"/>`;
  const blush = [36.2, 63.8].map((x) => `<ellipse cx="${x}" cy="45.6" rx="3.3" ry="1.8" fill="#ff7f96" opacity="0.33"/>`).join('');
  return nose + mouth + blush;
}

// ───────────── 머리카락 ─────────────
const SPIKY_BACK = [[27.6, 46.5], [25.4, 40], [21.8, 31], [27.2, 29.8], [24.4, 20], [32.2, 21], [32.6, 11], [40.4, 15.2], [44.6, 4.4], [50.6, 11.6], [57.2, 4], [60.6, 13], [68.4, 8.8], [67.8, 18.6], [75.8, 17.6], [72.8, 27.4], [78.6, 29.4], [74.6, 38.6], [72.4, 46.5]];
const SPIKY_BANG = [[72.6, 39], [68.8, 29.4], [66.4, 34.2], [63.4, 25.4], [60.2, 31.8], [56.6, 24.2], [52.6, 30.8], [48.6, 23.4], [44.6, 30.8], [41, 24.4], [37.4, 32], [34.4, 26.4], [31.6, 34.4], [30, 30.6], [27.4, 39]];
const HAIR = {
  short: {
    back: 'M27.4 36 C25.4 17 36.4 6.8 50 6.8 C63.6 6.8 74.6 17 72.6 36 C72.2 38.6 71.4 40.6 70.4 42 L29.6 42 C28.6 40.6 27.8 38.6 27.4 36 Z',
    front: 'M27.6 38.5 C26.2 21 36.5 8.6 50 8.6 C63.5 8.6 73.8 21 72.4 38.5 C71.2 34.5 69.8 31.2 67.6 28.6 C67.4 31 66.4 32.6 65 33.4 C65.2 30.6 64.4 28 62.6 26 C61.4 29 59.4 30.6 56.8 31 C58 28.6 58 26.2 57 24.2 C55 27.6 51.8 29.6 48 30 C49.6 27.8 50 25.6 49.4 23.6 C46.6 27.4 42.6 29.6 38.2 30.2 C39.8 28.4 40.6 26.4 40.4 24.4 C37.6 27.2 34.6 29.6 32.6 33 C31.2 34.6 29.6 36.4 27.6 38.5 Z',
    shine: 'M33.6 18.4 C38.6 13 45.6 11.2 53 11.6 C46.4 13.4 40.6 15.8 35.8 20.4 Z',
  },
  spiky: {
    back: soft(SPIKY_BACK, 50, 28, 1.1),
    front: `M27.4 39 C26 21.5 36.4 9 50 9 C63.6 9 74 21.5 72.6 39 ${soft(SPIKY_BANG, 50, 12, 0.9, false).replace(/^M[^Q]*/, '')} Z`,
    shine: 'M34.6 18.8 C39.4 13.6 45.8 11.8 52.6 12.2 C46.6 14 41 16.4 36.6 20.8 Z',
  },
  bowl: {
    back: 'M25.6 44 C23.4 18 36 7 50 7 C64 7 76.6 18 74.4 44 L72.6 48.5 L27.4 48.5 Z',
    front: 'M26 45 C24.4 19.6 36.4 8.8 50 8.8 C63.6 8.8 75.6 19.6 74 45 L70.8 45 C70.6 39 69.8 34.4 68.4 31 Q66 32 63.6 30.6 Q60.8 32.2 58 30.6 Q55 32.2 52 30.6 Q49 32.2 46 30.6 Q43.2 32.2 40.4 30.6 Q37.8 32 35.4 30.6 Q33 32 31.6 31 C30.2 34.4 29.4 39 29.2 45 Z',
    shine: 'M31.6 19.6 C37 13.6 44.6 11.6 52.6 12 C45 14.2 38.6 17.2 33.6 22.4 Z',
  },
  side: {
    back: 'M26.4 38 C24.4 17.4 35.6 6.6 50.6 6.6 C64.6 6.6 75.6 17 73.6 38 C73.2 42 71.8 45 70.2 47 L29.8 47 C28.2 45 26.8 42 26.4 38 Z',
    front: 'M27.4 38.5 C26 20.5 35 8.6 49 8.4 C64 8.2 74 20 72.6 38.5 C71.6 33.8 70 30.6 67.8 28.4 C66.6 31 64.6 32.4 62 32.8 C63 30.6 62.8 28.6 61.8 26.8 C57.6 29.8 52 30.2 46.4 28.6 C42.8 27.6 40.4 25.4 39.4 22.6 C37.6 27 35 30.6 31.6 33.4 C30 35 28.6 36.6 27.4 38.5 Z',
    shine: 'M43.4 13.6 C49 11.2 56.4 11.4 62.6 14.6 C56 13.8 49.8 14.2 44.6 16.4 Z',
    part: 'M40.4 10.4 Q39.6 16.6 39.4 22.6',
  },
};
function hairBack(c, style, hc) {
  const h = HAIR[style] || HAIR.short;
  return part(c, h.back, shade(hc, 0.22));
}
function hairFront(c, style, hc, skin) {
  const h = HAIR[style] || HAIR.short;
  // 앞머리가 이마에 드리우는 그림자 — 얼굴 안으로만
  const fc = clipOf(c, FACE);
  const cast = `${fc.def}<g clip-path="url(#${fc.id})"><path d="${h.front}" transform="translate(0.4 2.3)" fill="${shade(skin, 0.15)}"/></g>`;
  const top = `<path d="${h.shine}" fill="${tint(hc, hc === '#2b2522' ? 0.28 : 0.38)}" opacity="0.95"/>`
    + (h.part ? ln(c, h.part, shade(hc, 0.4), 1.1) : '');
  return cast + part(c, h.front, hc, { sh: 'M58 0 H80 V48 H58 Q64 24 58 0 Z', shK: 0.12, top });
}

// ───────────── 몸 ─────────────
const TORSO = 'M38.6 57.2 C41.6 55.9 44 55.6 45.8 55.6 Q50 60.2 54.2 55.6 C56 55.6 58.4 55.9 61.4 57.2 C63.8 58.3 64.8 60.4 64.9 63 L65.4 80.6 C65.4 82.4 64.2 83.4 62.5 83.4 L37.5 83.4 C35.8 83.4 34.6 82.4 34.6 80.6 L35.1 63 C35.2 60.4 36.2 58.3 38.6 57.2 Z';
const TORSO_SH = 'M57.6 54 C60.8 62 61.6 72 60.4 85 L72 85 L72 54 Z';
const SLEEVE = 'M38.8 57.4 C34.6 58 32.4 60.4 31.6 64 L30.2 70.6 Q29.9 72.2 31.5 72.6 L37.4 73.6 Q39 73.8 39.1 72.2 L39.8 63.6 Z';
const FOREARM = 'M31.4 69.4 L37.6 70.6 L36.6 80.6 Q36.4 81.6 35.2 81.6 L31.4 81.2 Q30.2 81 30.3 79.8 Z';
const FIST = 'M29.6 81.6 C29.2 78.8 31 77.4 33.4 77.6 C36 77.8 37.6 79.6 37.4 82.2 C37.2 85 35.2 86.6 32.8 86.4 C30.6 86.2 29.8 84.2 29.6 81.6 Z';
const LEG = 'M36 79.6 L50.8 79.6 L50.6 90.5 Q50 92 49.2 93.5 L48.8 104.6 Q48.7 106.3 47 106.3 L38.6 106.3 Q36.9 106.3 36.8 104.6 L36.2 92 Z';
const SHOE = 'M36.8 108.4 Q37 105.4 40 105.4 L46.2 105.4 Q48.8 105.4 49 108 L49.4 112.2 Q50.2 113.4 50.2 115.2 Q50.2 118.4 47 118.4 L36.2 118.4 Q32.6 118.4 32.6 115.6 Q32.6 112.4 36.4 111.6 Z';
const SOLE = 'M31 115.6 H52 V120 H31 Z';
const BOOT = 'M37 97.6 Q37 95.6 39.2 95.6 L47.4 95.6 Q49.6 95.6 49.6 97.6 L49.6 110.4 Q50.4 112 50.4 114.4 Q50.4 118.2 46.8 118.2 L37 118.2 Q33.8 118.2 33.8 115.2 Q33.8 112.2 36.8 111 Z';

function legs(c, bottom, shoes) {
  const col = bottom.art.color;
  const isJean = bottom.id === 'a_bot_jean';
  const leg = (sh) => part(c, LEG, col, { sh, extra: isJean ? `<path d="M40.4 86 Q41.6 96 41.2 106" fill="none" stroke="${tint(col, 0.25)}" stroke-width="0.8" stroke-dasharray="1.6 1.2"/>` : '' });
  const L = `<g class="av-leg av-leg-l">${leg('M45.8 78 L53 78 L53 108 L46 108 Q47.2 94 45.8 78 Z')}${shoeSvg(c, shoes)}</g>`;
  // 오른다리는 뒤집어 그린다 — 그림자는 바깥(오른)쪽이 짙게
  const R = `<g class="av-leg av-leg-r">${mirror(leg('M34 78 L40.2 78 Q39 94 40 108 L34 108 Z') + shoeSvg(c, shoes))}</g>`;
  return L + R;
}
function shoeSvg(c, w) {
  const a = w.art;
  const col = a.color;
  if (a.kind === 'furboot' || a.kind === 'boots') { // 장화 · 🌧️ 날씨 장화 · ❄️ 털부츠
    const fur = a.kind === 'furboot'
      ? part(c, 'M35.6 96.4 Q37 94 39 94.6 Q41 93.2 43 94.6 Q45 93.2 47 94.6 Q49.2 94 50.6 96.4 L50.6 99.8 Q48.8 101.4 47 100.2 Q45 101.6 43 100.2 Q41 101.6 39 100.2 Q37 101.6 35.6 99.8 Z', a.ink, { sh: 'M44 90 H52 V103 H44 Z', shK: 0.08 })
      : part(c, 'M36.8 95.6 H49.8 V99.4 H36.8 Z', a.ink);
    return part(c, BOOT, col, { sh: 'M45 90 H52 V120 H45 Z', hi: 'M36.2 112 Q36.4 110.6 38.4 110.2 L39.6 110.4 Q37.8 111.4 37.6 113.4 Z', hiK: 0.45, extra: `<path d="${SOLE}" fill="${shade(col, 0.3)}"/>` }) + fur;
  }
  const sole = a.sole || '#efebe4';
  const stripe = a.ink ? `<path d="M36.4 113.2 Q41.6 110.2 47.8 111.6" fill="none" stroke="${a.ink}" stroke-width="2.1" stroke-linecap="round"/>` : '';
  return part(c, SHOE, col, { sh: 'M45 104 H52 V120 H45 Z', shK: 0.14, hi: 'M35.2 113.6 Q35.8 112.2 38.2 111.8 Q36.6 113 36.4 114.6 Z', hiK: 0.5, extra: stripe, top: `<path d="${SOLE}" fill="${sole}"/><path d="M31 115.6 H52" stroke="${shade(sole, 0.2)}" stroke-width="0.8"/>` })
    + ln(c, 'M40.6 107.8 L45.6 107.6 M40.4 110 L45.8 109.8', shade(col, 0.35), 0.8);
}

/** 윗옷 무늬 — 몸통 안으로 잘라 그린다 */
function topPattern(a) {
  const k = a.ink;
  switch (a.pattern) {
    case 'stripe': return [62.5, 68, 73.5, 79].map((y) => `<path d="M30 ${y} H70" stroke="${k}" stroke-width="2.6"/>`).join('');
    case 'star': return `<polygon points="${starPts(50, 69.5, 7, 3)}" fill="${k}"/>`;
    case 'bolt': return `<polygon points="52.6,61.6 43.6,72 49,72 45.6,80.6 56.6,68.4 51.2,68.4 55.2,61.6" fill="${k}"/>`;
    case 'dots': return [[41, 62.5], [54, 63.5], [47.4, 69], [59, 71], [40.4, 75.4], [52.4, 77], [60, 80.6], [45, 81.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.75" fill="${k}"/>`).join('');
    case 'lotus': return ['M50 76 Q38 74 37.6 66.4 Q44.4 67 50 76 Z', 'M50 76 Q62 74 62.4 66.4 Q55.6 67 50 76 Z', 'M50 76 Q41.6 70.4 43.6 62.8 Q49 66 50 76 Z', 'M50 76 Q58.4 70.4 56.4 62.8 Q51 66 50 76 Z', 'M50 76 Q45.8 67.4 50 60.6 Q54.2 67.4 50 76 Z'].map((d) => `<path d="${d}" fill="${k}" stroke="${shade(k, 0.3)}" stroke-width="0.7" stroke-linejoin="round"/>`).join('') + '<path d="M40 78.4 Q50 81.4 60 78.4" fill="none" stroke="#3f9a5b" stroke-width="2" stroke-linecap="round"/>'; // 🏮 연꽃 (v481)
    case 'galaxy': return `<polygon points="${starPts(50, 69, 5.6, 2.4)}" fill="${k}"/>` + [[40, 62, 1.1], [59.6, 63, 0.9], [42, 78.4, 1], [58, 79, 1.2], [37.6, 70.4, 0.8], [62.4, 72, 0.9], [46, 74.6, 0.6], [55, 60.6, 0.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k}"/>`).join('');
    default: return '';
  }
}
function torso(c, top) {
  const a = top.art;
  const extra = topPattern(a); // 패딩·비옷은 무늬 없음(아래에 따로)
  let out = part(c, TORSO, a.color, { sh: TORSO_SH, extra });
  out += ln(c, 'M43.6 74.4 Q45.2 77.6 44.4 81.4', shade(a.color, 0.3), 0.8);
  if (a.pattern === 'vest') {
    const panel = 'M35.2 61.6 C35.6 59.2 37 57.8 39 57 L45 56.4 L44 83.4 L37.5 83.4 C35.8 83.4 34.6 82.4 34.6 80.6 Z';
    const trim = a.trim ? `<path d="M44.9 57.2 L44 83" fill="none" stroke="${a.trim}" stroke-width="2.4" stroke-linecap="round"/>` : '';
    const pockets = a.pockets ? [[37.4, 64], [37.8, 73.4]].map(([x, y]) => part(c, `M${x} ${y} h5.4 v5.2 q0 1 -1 1 h-3.4 q-1 0 -1 -1 Z`, a.pockets, { sw: 0.9 })).join('') : '';
    const L = part(c, panel, a.ink, { sh: 'M41.6 54 H47 V86 H41.6 Z', shK: 0.12 }) + trim + pockets;
    const R = part(c, panel, a.ink, { sh: 'M33 54 H39.6 Q38.4 70 39.6 86 H33 Z', shK: 0.2 }) + trim + pockets;
    out += L + mirror(R);
  }
  if (a.pattern === 'puffer') {
    out += ln(c, 'M36 64.6 Q50 66.6 64 64.6 M35.6 71.4 Q50 73.4 64.4 71.4 M35.2 78 Q50 80 64.8 78', shade(a.color, 0.28), 0.9);
    out += `<path d="M50 59 V83.2" stroke="${a.ink}" stroke-width="1.4"/>`;
  }
  if (a.pattern === 'aodai') {
    // 🏮 아오자이 (v481) — 옆이 트인 긴 앞자락(다리 위로) · 비스듬한 여밈과 단추 · 금빛 꽃 무늬 · 목깃
    const k = a.ink;
    const flower = (x, y, r) => [0, 72, 144, 216, 288].map((g) => `<ellipse cx="${x}" cy="${y - r}" rx="${r * 0.55}" ry="${r * 0.8}" transform="rotate(${g} ${x} ${y})" fill="${k}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="${shade(a.color, 0.2)}"/>`;
    out += part(c, 'M37 80.4 L63 80.4 L64.6 102.4 Q50 106 35.4 102.4 Z', a.color, { sh: 'M57 78 H68 V108 H58.4 Z', extra: `<path d="M34 100.4 Q50 104 66 100.4" fill="none" stroke="${k}" stroke-width="1.8"/>${flower(44, 92.6, 2.5)}${flower(55.6, 87.4, 2)}` });
    out += `<path d="M36.6 80.4 H63.4" stroke="${a.color}" stroke-width="3"/>`;
    out += flower(43.6, 73, 2.3);
    out += ln(c, 'M50 59.4 Q58 61.4 62.6 66.6', shade(a.color, 0.35), 1);
    out += [[53.4, 60.4], [57.6, 62.2], [61, 65]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${k}" stroke="${LINE}" stroke-width="0.4"/>`).join('');
    out += part(c, 'M43.6 54.4 Q50 57.8 56.4 54.4 L57 58.4 Q50 62 43 58.4 Z', a.color, { top: `<path d="M43.4 55 Q50 58.4 56.6 55" fill="none" stroke="${k}" stroke-width="1.1"/>`, sw: 1.1 });
  }
  if (a.pattern === 'raincoat') {
    // 🌧️ 비옷 (v462) — 가운데 여밈 · 막대 단추 셋 · 주머니 둘 · 아래 반사띠
    out += `<path d="M50 58.6 V83.4" stroke="${shade(a.color, 0.3)}" stroke-width="1.2"/>`;
    out += [63.4, 69.8, 76.2].map((y) => `<rect x="47.6" y="${y}" width="4.8" height="1.9" rx="0.95" fill="${a.ink}" stroke="${LINE}" stroke-width="0.5"/>`).join('');
    out += [[37, 74.6], [56.6, 74.6]].map(([x, y]) => part(c, `M${x} ${y} h6.4 v5 q0 1 -1 1 h-4.4 q-1 0 -1 -1 Z`, shade(a.color, 0.08), { sw: 0.9 })).join('');
    out += '<path d="M35.6 81.2 Q50 82.8 64.4 81.2" fill="none" stroke="#f4f6fb" stroke-width="1.4" opacity="0.9"/>';
  }
  return out;
}
function arm(c, skin, top, gloves, outer) {
  const a = top.art;
  const sleeveCol = a.pattern === 'vest' ? a.ink : a.color;
  const sleeveExtra = a.pattern === 'stripe' ? [62.5, 68].map((y) => `<path d="M28 ${y} H42" stroke="${a.ink}" stroke-width="2.6"/>`).join('')
    : a.pattern === 'puffer' ? `<path d="M30.6 66.4 Q35 67.6 39.6 66.8" fill="none" stroke="${shade(a.color, 0.28)}" stroke-width="0.9"/>` : '';
  const hem = a.pattern === 'aodai' ? '' : `<path d="M29 70.8 L40.4 72.4 L40.4 76 L29 76 Z" fill="${shade(sleeveCol, 0.12)}"/>`;
  const trimCuff = a.pattern === 'vest' && a.trim ? `<path d="M30.6 71.6 L38.6 72.9" stroke="${a.trim}" stroke-width="1.6" stroke-linecap="round"/>` : '';
  // 안쪽(몸 쪽) 그림자 — 오른팔(outer=1)은 뒤집히므로 같은 모양이 바깥쪽 그림자가 된다
  const armSh = outer ? 'M28 60 H33.4 Q32 70 32.6 90 H28 Z' : 'M35.2 60 H42 V90 H35.6 Q36.4 72 35.2 60 Z';
  const long = a.pattern === 'aodai'; // 🏮 긴소매 (v481)
  const fore = part(c, FOREARM, long ? sleeveCol : skin, { sh: armSh, shK: 0.12, ...(long ? { extra: `<path d="M29 79.6 L38 80.6" stroke="${a.ink}" stroke-width="2.2"/>` } : {}) });
  const fist = part(c, FIST, skin, { sh: outer ? 'M27 76 H31.4 Q30.4 82 31.6 88 H27 Z' : 'M34.6 76 H40 V88 H34.8 Q35.8 82 34.6 76 Z', shK: 0.12 })
    + ln(c, 'M31.2 83.4 Q33.2 84.6 35.8 83.2', shade(skin, 0.35), 0.8);
  let glove = '';
  if (gloves) {
    const g = gloves.art;
    if (g.kind === 'mitten') {
      glove = part(c, 'M29 80.8 C28.6 77.6 30.6 76 33.4 76.2 C36.4 76.4 38.2 78.6 38 81.6 C37.8 85.2 35.6 87.2 32.8 87 C30.2 86.8 29.2 84.2 29 80.8 Z', g.color, { sh: outer ? 'M26 74 H31 Q30 81 31.4 90 H26 Z' : 'M34.8 74 H41 V90 H35 Q36 81 34.8 74 Z', shK: 0.1 })
        + part(c, 'M29.8 75.6 L37.6 76.6 L37.4 79.8 L29.4 79 Z', g.ink);
    } else {
      glove = part(c, 'M29.4 81.2 C29.2 78.4 31 77 33.4 77.2 C36 77.4 37.8 79.2 37.6 81.8 L37.4 83.4 L29.6 83.4 Z', g.color, { sh: outer ? 'M27 75 H31.4 V85 H27 Z' : 'M34.6 75 H40 V85 H34.6 Z', shK: 0.12 })
        + part(c, 'M30 76.6 L37.2 77.4 L37 79.6 L29.8 79 Z', g.ink, { line: false });
    }
  }
  const sleeve = part(c, SLEEVE, sleeveCol, { sh: outer ? 'M28 56 H33.6 Q32.2 64 33.4 76 H28 Z' : 'M35.4 56 H42 V76 H36 Q36.6 64 35.4 56 Z', extra: sleeveExtra + hem }) + trimCuff;
  return fore + fist + glove + sleeve;
}
function arms(c, skin, top, gloves) {
  return `<g class="av-arm av-arm-l">${arm(c, skin, top, gloves, 0)}</g>`
    + mirror(`<g class="av-arm av-arm-r">${arm(c, skin, top, gloves, 1)}</g>`);
}

// ───────────── 망토·가방·목도리 ─────────────
function capeBack(c, w) {
  if (!w) return '';
  return part(c, 'M36.4 57.6 L63.6 57.6 L77.4 112.4 Q50 118 22.6 112.4 Z', w.art.color, { sh: 'M50 50 H82 V120 H50 Z', shK: 0.2, hi: 'M24 110 Q36 113.6 50 114 L50 116.4 Q34 116 23 112.6 Z', hiK: 0.15 });
}
function capeFront(c, w) {
  if (!w) return '';
  return [38.4, 61.6].map((x) => part(c, `M${x - 2.6} 58.6 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0 Z`, w.art.ink, { hi: `M${x - 1.8} 57.6 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0 Z`, hiK: 0.6, sw: 1.1 })).join('');
}
function bagBack(c, w) {
  if (!w) return '';
  if (w.art.kind === 'basket') { // 🏮 대나무 바구니 (v481) — 어깨 옆으로 보이게 조금 넓게 · 엮은 무늬
    const k = w.art.ink;
    const weave = [59, 64.6, 70.2, 75.8, 81.4].map((y, i) => `<path d="M20 ${y} H80" stroke="${k}" stroke-width="1.2" stroke-dasharray="4 2.4" stroke-dashoffset="${i % 2 ? 3.2 : 0}"/>`).join('') + [26, 31, 69, 74].map((x) => `<path d="M${x} 54 V88" stroke="${k}" stroke-width="0.8" opacity="0.7"/>`).join('');
    return part(c, 'M22.6 54.6 L77.4 54.6 L72.6 85.6 Q50 89.4 27.4 85.6 Z', w.art.color, { sh: 'M66 50 H82 V92 H62 Z', shK: 0.18, extra: weave })
      + part(c, 'M21 52 Q50 49 79 52 L79 56.8 Q50 53.8 21 56.8 Z', shade(w.art.color, 0.14), { extra: `<path d="M18 54.4 H82" stroke="${k}" stroke-width="1" stroke-dasharray="2.4 2"/>` });
  }
  return part(c, 'M30.6 57 C30.6 53.2 33.4 51.4 37 51.4 L63 51.4 C66.6 51.4 69.4 53.2 69.4 57 L69.4 80.6 C69.4 83 67.8 84.6 65.4 84.6 L34.6 84.6 C32.2 84.6 30.6 83 30.6 80.6 Z', w.art.color, { sh: 'M56 48 H72 V88 H56 Z', shK: 0.2 })
    + ln(c, 'M45 51.6 Q50 47.2 55 51.6', LINE, 1.6);
}
function bagFront(c, w) {
  if (!w) return '';
  const k = w.art.ink;
  const strap = (x1, x2) => {
    const d = `M${x1} 56.2 Q${x1 + 1.2} 64 ${x2} 74.6`;
    return `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="4.8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${k}" stroke-width="3.2" stroke-linecap="round"/>`;
  };
  const buckle = (x) => `<rect x="${x - 1.9}" y="66" width="3.8" height="2.6" rx="0.8" fill="#e9d8a6" stroke="${LINE}" stroke-width="0.7"/>`;
  return strap(40.4, 41.2) + strap(59.6, 58.8) + buckle(41.2) + buckle(58.8);
}
function scarf(c, a) {
  if (!a.scarf) return '';
  const stripes = `<path d="M30 57.6 H70 M30 61 H70" stroke="${a.scarfInk || '#fff'}" stroke-width="1.3"/>`;
  return part(c, 'M40.6 58.6 L38.8 71.4 Q41.6 72.6 44.4 71.4 L45.8 60.2 Z', a.scarf, { sh: 'M42 56 H48 V74 H42.4 Z', shK: 0.14, extra: `<path d="M38 66.6 H46 M38 69 H46" stroke="${a.scarfInk || '#fff'}" stroke-width="1.1"/>` })
    + part(c, 'M40.2 53.4 Q50 59.2 59.8 53.4 L61.2 58.8 Q50 65 38.8 58.8 Z', a.scarf, { sh: 'M54 50 H64 V64 H54 Z', shK: 0.14, extra: stripes });
}

// ───────────── 모자 ─────────────
const CROWN = 'M25 27.6 C25 12.6 36 4.4 50 4.4 C64 4.4 75 12.6 75 27.6 Q50 25.4 25 27.6 Z';
const CROWN_SH = 'M60 0 H80 V30 H62 Q68 14 60 0 Z';
const BILL = 'M46 25.6 Q68 20.6 88.4 25.6 Q90.4 30.2 81 30.8 Q63.6 29.4 46 30 Z';
function hat(c, w) {
  if (!w) return '';
  const a = w.art;
  const col = a.color;
  const k = a.ink;
  if (a.kind === 'cap' || a.kind === 'ash') {
    const bill = part(c, BILL, a.bill || shade(col, 0.12), { sh: 'M44 28.4 Q66 27 92 29 V34 H44 Z', shK: 0.18 })
      + (a.billEdge ? `<path d="M88.6 27.6 Q89.6 30.2 81 30.8 Q63.6 29.4 48 30" fill="none" stroke="${a.billEdge}" stroke-width="1.7" stroke-linecap="round"/>` : '');
    let face2 = '';
    if (a.kind === 'ash') {
      if (a.panel) {
        const pd = a.panelShape === 'wide'
          ? 'M28.6 27.2 L28.6 17.4 Q29.2 10.2 35.4 8.6 L64.6 8.6 Q70.8 10.2 71.4 17.4 L71.4 27.2 Q50 25.4 28.6 27.2 Z'
          : 'M32.6 27 C33 13.4 40.6 7.4 50 7.4 C59.4 7.4 67 13.4 67.4 27 Q50 25.4 32.6 27 Z';
        face2 = part(c, pd, a.panel, { sh: 'M58 4 H74 V30 H60 Q64 16 58 4 Z', shK: 0.1 });
      }
      face2 += markSvg(a.mark);
    } else {
      face2 = `<path d="M43.4 17.6 L50 11.8 L56.6 17.6" fill="none" stroke="${k}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    const btn = `<circle cx="50" cy="4.9" r="2.2" fill="${a.button || k || shade(col, 0.2)}" stroke="${LINE}" stroke-width="0.9"/>`;
    return bill + part(c, CROWN, col, { sh: CROWN_SH, hi: 'M31 16 C34 10.4 40 7.2 46 6.6 C40.4 9 35.8 12.6 33 17.6 Z', hiK: 0.3 }) + face2 + btn;
  }
  if (a.kind === 'beanie' || a.kind === 'earflap') {
    const dome = 'M24.4 28 C24.4 10.6 36 3.4 50 3.4 C64 3.4 75.6 10.6 75.6 28 Q50 25.6 24.4 28 Z';
    const flap = () => part(c, 'M25.2 25.6 Q24.2 36.8 27.2 43.2 Q30.6 44.6 32.8 41.8 L33.2 27.2 Z', col, { sh: 'M29.6 20 H36 V48 H30 Z', shK: 0.15 }) + `<circle cx="29.6" cy="44.6" r="1.6" fill="${k}"/>`;
    const flaps = a.kind === 'earflap' ? flap() + mirror(flap()) : '';
    const ribs = [32, 38, 44, 50, 56, 62, 68].map((x) => `<path d="M${x} ${x === 50 ? 5 : 8} Q${x + (x - 50) * 0.12} 16 ${x + (x - 50) * 0.1} 24" fill="none" stroke="${shade(col, 0.14)}" stroke-width="0.9"/>`).join('');
    const band = a.kind === 'earflap'
      ? part(c, 'M23.6 23.4 Q50 20.2 76.4 23.4 L76.6 29.2 Q50 26.2 23.4 29.2 Z', k, { extra: [30, 38, 46, 54, 62, 70].map((x) => `<path d="M${x} 23.6 l1.4 2.4 l-1.4 2.4 l-1.4 -2.4 Z" fill="${col}"/>`).join('') })
      : part(c, 'M23.4 24.6 Q50 21.4 76.6 24.6 L76.8 30.6 Q50 27.6 23.2 30.6 Z', k, { sh: 'M62 18 H80 V34 H62 Z', shK: 0.12 });
    // 방울은 그림 틀(y 0) 안에 — <img>로 그리는 옷장·사진에서 잘리지 않게 (Codex 298 P3)
    const pom = part(c, 'M45.6 5.4 a4.4 4.4 0 1 0 8.8 0 a4.4 4.4 0 1 0 -8.8 0 Z', a.pom || k, { sh: 'M50.6 0 H56 V12 H50.6 Q52.4 5.4 50.6 0 Z', shK: 0.12, sw: 1.2 });
    return flaps + part(c, dome, col, { sh: CROWN_SH, extra: ribs }) + band + pom;
  }
  if (a.kind === 'straw') {
    return part(c, 'M14 25.4 a36 7.4 0 1 0 72 0 a36 7.4 0 1 0 -72 0 Z', col, { sh: 'M14 25.4 H86 V34 H14 Z', shK: 0.15 })
      + part(c, 'M31.4 25 C31.4 11 39.4 5 50 5 C60.6 5 68.6 11 68.6 25 Q50 27 31.4 25 Z', col, { sh: 'M58 0 H72 V30 H60 Q64 14 58 0 Z', extra: `<path d="M28 18.6 H72 V24 H28 Z" fill="${k}"/>` })
      + ln(c, 'M20 27.6 Q50 33 80 27.6', shade(col, 0.25), 0.8);
  }
  if (a.kind === 'nonla') { // 🏮 베트남 갓 (v481) — 뾰족한 원뿔 · 엮은 테 · 턱끈
    const straw = shade(col, 0.24);
    const strap = '<path d="M29.4 29 Q30.4 47 43.6 55.4 M70.6 29 Q69.6 47 56.4 55.4" fill="none" stroke="' + k + '" stroke-width="1.7" stroke-linecap="round"/>';
    const rings = [[41, 10.4, 59, 2], [33, 16.4, 67, 2.8], [25, 22.4, 75, 3.6]].map(([x1, y, x2, q]) => `<path d="M${x1} ${y} Q50 ${y + q * 1.6} ${x2} ${y}" fill="none" stroke="${straw}" stroke-width="1"/>`).join('');
    const ribs = [20, 32, 44, 56, 68, 80].map((x) => `<path d="M50 2 L${x} 34" stroke="${straw}" stroke-width="0.6" opacity="0.65"/>`).join('');
    return strap + part(c, 'M50 1.8 Q51.4 1.8 52.6 3.2 L89.4 27.2 Q90.6 29 88 29.8 Q50 36.6 12 29.8 Q9.4 29 10.6 27.2 L47.4 3.2 Q48.6 1.8 50 1.8 Z', col, { sh: 'M52 0 L94 26 V40 H64 Q62 16 52 0 Z', shK: 0.13, hi: 'M44 7.6 L22 23 Q28 24.4 33 24.6 Z', hiK: 0.45, extra: ribs + rings });
  }
  if (a.kind === 'khan') { // 🏮 칸동 (v481) — 겹겹이 두른 둥근 천 모자
    const folds = [[17.4, 13.2], [21.4, 17.2], [25.2, 21]].map(([y, m]) => `<path d="M20 ${y} Q50 ${m - 4} 80 ${y}" fill="none" stroke="${shade(col, 0.28)}" stroke-width="1"/>`).join('');
    return part(c, 'M23.6 27.6 C20.8 24.4 21.6 16.4 26.6 13.4 Q50 3.4 73.4 13.4 C78.4 16.4 79.2 24.4 76.4 27.6 Q50 20 23.6 27.6 Z', col, { sh: 'M60 0 H84 V34 H64 Q68 16 60 0 Z', shK: 0.14, extra: folds, top: `<path d="M18 28 Q50 18.8 82 28" fill="none" stroke="${k}" stroke-width="2.4"/>` })
      + part(c, 'M50 9.4 L54.6 15.4 L50 21.4 L45.4 15.4 Z', k, { sw: 1 }) + `<circle cx="50" cy="15.4" r="1.5" fill="${shade(col, 0.1)}"/>`;
  }
  if (a.kind === 'bucket') { // 낚시 모자 · 🌧️ 비옷 모자
    return part(c, 'M17 25.8 Q50 16.4 83 25.8 Q87 32.4 50 31.8 Q13 32.4 17 25.8 Z', shade(col, 0.08), { sh: 'M14 28.6 Q50 31 88 28.6 V36 H14 Z', shK: 0.15 })
      + part(c, 'M29.6 25.4 C30 11.4 39 5.6 50 5.6 C61 5.6 70 11.4 70.4 25.4 Q50 23.2 29.6 25.4 Z', col, { sh: 'M59 0 H74 V30 H61 Q65 14 59 0 Z', extra: `<path d="M28 18.4 H72 V23.6 H28 Z" fill="${k}"/>` });
  }
  if (a.kind === 'crown') {
    const cr = 'M30 22.4 L32.6 5.4 L41.2 13.4 L50 1.8 L58.8 13.4 L67.4 5.4 L70 22.4 Q50 20.4 30 22.4 Z';
    return part(c, cr, col, { sh: 'M56 0 H74 V26 H58 Q60 12 56 0 Z', shK: 0.16, hi: 'M33.4 19 L34.6 10 L36.4 12 L35.6 19.4 Z', hiK: 0.5 })
      + `<circle cx="50" cy="16.4" r="2.6" fill="${k}" stroke="${LINE}" stroke-width="0.8"/><circle cx="39" cy="17.6" r="1.8" fill="#3b82f6"/><circle cx="61" cy="17.6" r="1.8" fill="#22a06b"/>`
      + `<circle cx="49.2" cy="15.6" r="0.8" fill="#fff" opacity="0.8"/>`;
  }
  return '';
}

/**
 * 인형 그림 (순수) — SVG 글자. look = 모습(lookOf로 고쳐 읽는다) ·
 * opts.uid = 한 화면에 여럿 그릴 때 겹치지 않는 이름표(자르기 id) · opts.title = 화면 읽기 이름 · opts.cls = svg class · opts.shadow = false면 발밑 그림자 없이
 */
export function avatarSvg(look, opts = {}) {
  const L = lookOf(look);
  const c = { uid: String(opts.uid === undefined ? 'a' : opts.uid).replace(/[^\w-]/g, ''), clips: new Set(), defs: [] };
  const skin = skinById(L.skin).color;
  const hc = hairColorById(L.hairColor).color;
  const top = wearById(L.top);
  const bottom = wearById(L.bottom);
  const sh = wearById(L.shoes);
  const cape = L.cape ? wearById(L.cape) : null;
  const bag = L.bag ? wearById(L.bag) : null;
  const ht = L.hat ? wearById(L.hat) : null;
  const gl = L.gloves ? wearById(L.gloves) : null;
  const title = opts.title ? `<title>${esc(opts.title)}</title>` : '';
  const cls = opts.cls ? ` class="${esc(opts.cls)}"` : '';
  // 발밑 그림자 — 방 바닥에 서 있게 (opts.shadow === false면 뺀다: 작은 고르기 칸)
  const ground = opts.shadow === false ? '' : '<ellipse cx="50" cy="118.8" rx="21" ry="3.3" fill="#000" opacity="0.14"/>';
  // 🏮 갓은 뾰족해서 머리카락이 위로 삐져나오지 않게 갓 아래만 그린다 (v481)
  const under = (svg) => {
    if (!ht || ht.art.kind !== 'nonla') return svg;
    const { id, def } = clipOf(c, 'M0 26 H100 V124 H0 Z');
    return `${def}<g clip-path="url(#${id})">${svg}</g>`;
  };
  const body = capeBack(c, cape) + bagBack(c, bag) + under(hairBack(c, L.hair, hc))
    + legs(c, bottom, sh) + neck(c, skin) + torso(c, top) + arms(c, skin, top, gl) + bagFront(c, bag) + capeFront(c, cape) + scarf(c, top.art)
    + ears(c, skin) + face(c, skin) + brows(c, hc) + eyes(c, L.eyes) + noseMouth(c, skin, L.eyes) + under(hairFront(c, L.hair, hc, skin)) + hat(c, ht);
  return `<svg${cls} viewBox="0 0 100 124" xmlns="http://www.w3.org/2000/svg" role="img"${opts.title ? '' : ' aria-hidden="true"'}>${title}`
    + (c.defs.length ? `<defs>${c.defs.join('')}</defs>` : '') + ground + `<g class="av-body">${body}</g></svg>`;
}

/**
 * 캐릭터 그림을 <img> 주소(data:)로 — 👕 옷장 단추·📷 사진·🎣 낚시터처럼 같은 그림을 여러 장 그릴 때 (그림 하나 요소 130~230개 → <img> 한 장) ·
 * 최근 것은 담아 두고 다시 쓴다(옷장을 누를 때마다 단추 그림 수십 장을 처음부터 다시 만들지 않게) · 🏡 집을 닫으면 비운다(clearAvatarSrc)
 */
const SRC_MAX = 96;
const srcCache = new Map();
export function avatarSrc(look, opts = {}) {
  const key = JSON.stringify([lookOf(look), opts.uid === undefined ? 'a' : String(opts.uid), opts.shadow !== false, marksGen]);
  let src = srcCache.get(key);
  if (src) srcCache.delete(key); // 최근 쓴 것을 맨 뒤로
  else src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(avatarSvg(look, { uid: opts.uid, shadow: opts.shadow }))}`;
  srcCache.set(key, src);
  if (srcCache.size > SRC_MAX) srcCache.delete(srcCache.keys().next().value);
  return src;
}
/** 담아 둔 그림 주소를 비운다 */
export function clearAvatarSrc() {
  srcCache.clear();
}
