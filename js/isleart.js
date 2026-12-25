// 🏝️ 섬 탐험 그림 (v456) — 캔버스에 코드로 그린다(그림 파일 없음 · 포켓몬만 앱이 받아 둔 그림)
// 세계 자료는 isleworld.js · 이 파일은 받은 상태를 그리기만 한다(상태를 고치지 않는다)
// 남의 게임 그림을 옮기지 않는다 — 방패연·기력 반달·바람 섬·등대는 새로 지은 것
// 태풍 섬 걷기·날기 장면과 돌탑 괴물은 islestorm.js(v483 — 이 파일의 도구를 빌려 쓴다)
import { VW, VH, WALK, CLIMB, climbOf, groundAt } from './isleworld.js';
import { lookOf, skinById, hairColorById, wearById } from './avatar.js';

export const LINE = '#3b302b';
const TAU = Math.PI * 2;

// ───────────── 도구 ─────────────
export function ell(C, x, y, rx, ry, f) { C.beginPath(); C.ellipse(x, y, rx, ry, 0, 0, TAU); C.fillStyle = f; C.fill(); }
export function rr(C, x, y, w, h, r, f, s = LINE) { C.beginPath(); C.roundRect(x, y, w, h, r); C.fillStyle = f; C.fill(); if (s) { C.strokeStyle = s; C.lineWidth = 3; C.stroke(); } }
export function hexMix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  const k = Math.max(0, Math.min(1, t));
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
}
export function poly(C, x, y, pts, k) { C.beginPath(); pts.forEach(([a, b], i) => (i ? C.lineTo(x + a * k, y + b * k) : C.moveTo(x + a * k, y + b * k))); C.closePath(); }
export function cloud(C, x, y, s) { C.fillStyle = 'rgba(255,255,255,.88)'; C.beginPath(); C.ellipse(x, y, 70 * s, 26 * s, 0, 0, TAU); C.ellipse(x - 40 * s, y + 6 * s, 40 * s, 20 * s, 0, 0, TAU); C.ellipse(x + 30 * s, y - 14 * s, 44 * s, 28 * s, 0, 0, TAU); C.fill(); }

/** 아바타 모습 → 색 (진우가 꾸민 옷·머리 그대로) */
export function paletteOf(look) {
  const L = lookOf(look);
  const col = (id, d) => { const w = id ? wearById(id) : null; return (w && w.art && w.art.color) || d; };
  return { skin: skinById(L.skin).color, hair: hairColorById(L.hairColor).color, top: col(L.top, '#3b82f6'), bot: col(L.bottom, '#2c3e66'), shoe: col(L.shoes, '#8b909a'), hat: L.hat ? col(L.hat, '') : '' };
}

// 씨앗 있는 무작위 — 그릴 때마다 같은 돌·구름
export function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
/** 절벽 바위·금·풀 — 섬마다 한 번 만들어 둔다 */
function scenery(CLIMB, seed) {
const R1 = rng(seed);
const STONES = Array.from({ length: 170 }, () => { const rx = 46 + R1() * 84; const ry = 24 + R1() * 40; return { x: R1() * VW, y: CLIMB.top + 40 + R1() * (CLIMB.H - CLIMB.top), rx, ry, c: R1(), pts: Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU + R1() * 0.5; const k = 0.72 + R1() * 0.36; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; }) }; });
const CRACKS = Array.from({ length: 46 }, () => { let x = R1() * VW; let y = CLIMB.top + 60 + R1() * 2000; const p = [[x, y]]; for (let i = 0; i < 3; i++) { x += (R1() - 0.5) * 50; y += 22 + R1() * 36; p.push([x, y]); } return p; });
const TUFTS = Array.from({ length: 26 }, () => ({ x: R1() * VW, y: CLIMB.top + 120 + R1() * 2000 }));
return { STONES, CRACKS, TUFTS };
}
const SCENERY = { w: scenery(CLIMB, 11) };
const sceneryOf = (isle) => (SCENERY[isle] = SCENERY[isle] || scenery(climbOf(isle), 47));
const R2 = rng(29);
const CLOUDS = Array.from({ length: 12 }, (_, i) => ({ x: i * 560 + R2() * 200, y: 40 + R2() * 150, s: 0.7 + R2() * 0.6 }));
const DROPS = Array.from({ length: 110 }, () => ({ x: R2() * VW, y: R2() * VH, l: 14 + R2() * 16 }));
const BLOCKS = Array.from({ length: 30 }, () => { const rx = 44 + R2() * 60; const ry = 22 + R2() * 26; return { x: 1330 + R2() * 980, y: 300 + R2() * 380, pts: Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU + R2() * 0.5; const k = 0.72 + R2() * 0.36; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; }), c: R2() }; });

// ───────────── 아이 ─────────────
function legs(C, x, y, sw, pal) {
  rr(C, x - 18, y - 36 - Math.max(0, sw) * 7, 14, 32, 6, pal.bot); rr(C, x + 4, y - 36 - Math.max(0, -sw) * 7, 14, 32, 6, pal.bot);
  ell(C, x - 11, y - 3 - Math.max(0, sw) * 7, 11, 6, pal.shoe); ell(C, x + 11, y - 3 - Math.max(0, -sw) * 7, 11, 6, pal.shoe);
}
function arm(C, x0, y0, x1, y1, pal) {
  C.lineCap = 'round'; C.strokeStyle = LINE; C.lineWidth = 15; C.beginPath(); C.moveTo(x0, y0); C.lineTo(x1, y1); C.stroke();
  C.strokeStyle = pal.top; C.lineWidth = 10; C.stroke(); C.lineCap = 'butt';
  ell(C, x1, y1, 7.5, 7.5, pal.skin); C.strokeStyle = LINE; C.lineWidth = 2.4; C.beginPath(); C.arc(x1, y1, 7.5, 0, TAU); C.stroke();
}
/** 오르는 뒷모습 (발 = x,y) */
export function climber(C, x, y, moving, ph, pal) {
  const sw = moving ? Math.sin(ph) : 0;
  C.fillStyle = 'rgba(0,0,0,.16)'; C.beginPath(); C.ellipse(x + 6, y - 50, 34, 64, 0, 0, TAU); C.fill();
  legs(C, x, y, sw, pal);
  arm(C, x - 18, y - 68, x - 34, y - 112 + sw * 12, pal); arm(C, x + 18, y - 68, x + 34, y - 112 - sw * 12, pal);
  rr(C, x - 23, y - 76, 46, 44, 12, pal.top);
  rr(C, x - 15, y - 92, 30, 20, 3, '#fbf7ee'); ell(C, x, y - 86, 4.5, 4.5, '#d9363e');
  rr(C, x - 19, y - 74, 38, 34, 9, '#3f9a5b'); C.fillStyle = '#2c6e41'; C.fillRect(x - 13, y - 58, 26, 4);
  ell(C, x - 29, y - 104, 6, 7, pal.skin); ell(C, x + 29, y - 104, 6, 7, pal.skin);
  ell(C, x, y - 108, 30, 29, pal.hair); C.strokeStyle = LINE; C.lineWidth = 3; C.beginPath(); C.ellipse(x, y - 108, 30, 29, 0, 0, TAU); C.stroke();
  if (pal.hat) { C.save(); C.beginPath(); C.rect(x - 40, y - 150, 80, 34); C.clip(); ell(C, x, y - 110, 31, 30, pal.hat); C.restore(); }
  C.strokeStyle = 'rgba(255,255,255,.22)'; C.lineWidth = 4; C.beginPath(); C.arc(x - 4, y - 112, 19, Math.PI * 1.1, Math.PI * 1.45); C.stroke();
}
/** 방패연 — 흰 종이 · 꼭지(붉은 동그라미) · 방구멍 · 대살 */
export function kite(C, cx, cy, w, h, ang, rain) {
  C.save(); C.translate(cx, cy); C.rotate(ang);
  C.beginPath(); C.rect(-w / 2, -h / 2, w, h); C.fillStyle = '#fbf7ee'; C.fill();
  C.fillStyle = '#2f6fd6'; C.beginPath(); C.moveTo(-w / 2, h / 2); C.lineTo(-w / 2 + w * 0.28, h / 2); C.lineTo(-w / 2, h / 2 - h * 0.22); C.fill();
  C.beginPath(); C.moveTo(w / 2, h / 2); C.lineTo(w / 2 - w * 0.28, h / 2); C.lineTo(w / 2, h / 2 - h * 0.22); C.fill();
  ell(C, 0, -h / 2 + h * 0.2, w * 0.19, w * 0.19, '#d9363e');
  C.strokeStyle = '#9a7442'; C.lineWidth = 2.2; C.beginPath();
  C.moveTo(-w / 2, -h / 2); C.lineTo(w / 2, h / 2); C.moveTo(w / 2, -h / 2); C.lineTo(-w / 2, h / 2); C.moveTo(0, -h / 2); C.lineTo(0, h / 2); C.moveTo(-w / 2, -h / 2 + 3); C.lineTo(w / 2, -h / 2 + 3); C.moveTo(-w / 2, 0); C.lineTo(w / 2, 0); C.stroke();
  ell(C, 0, h * 0.04, w * 0.17, w * 0.17, rain ? '#b9c6cc' : '#a9def5'); C.strokeStyle = LINE; C.lineWidth = 2; C.beginPath(); C.arc(0, h * 0.04, w * 0.17, 0, TAU); C.stroke();
  C.lineWidth = 3; C.strokeRect(-w / 2, -h / 2, w, h);
  C.restore();
}
/** 앞모습 (pose 'stand' | 'walk' | 'glide') — 발 = x,y · lean = 날 때 기울기 */
export function kid(C, x, y, pose, lean, ph, pal, rain) {
  const sw = pose === 'walk' ? Math.sin(ph) : pose === 'glide' ? Math.sin(ph) * 0.5 : 0;
  C.save();
  if (lean) { C.translate(x, y - 150); C.rotate(lean); C.translate(-x, -(y - 150)); }
  if (pose !== 'glide') { rr(C, x - 20, y - 98, 40, 30, 3, '#fbf7ee'); ell(C, x, y - 90, 5, 5, '#d9363e'); }
  legs(C, x, y, sw, pal);
  if (pose === 'glide') { arm(C, x - 18, y - 68, x - 26, y - 150, pal); arm(C, x + 18, y - 68, x + 26, y - 150, pal); } else { arm(C, x - 20, y - 68, x - 30, y - 40 + sw * 4, pal); arm(C, x + 20, y - 68, x + 30, y - 40 - sw * 4, pal); }
  rr(C, x - 23, y - 76, 46, 44, 12, pal.top); C.fillStyle = '#2c6e41'; C.fillRect(x - 21, y - 72, 6, 36); C.fillRect(x + 15, y - 72, 6, 36);
  ell(C, x, y - 108, 30, 29, pal.skin); C.strokeStyle = LINE; C.lineWidth = 3; C.beginPath(); C.ellipse(x, y - 108, 30, 29, 0, 0, TAU); C.stroke();
  C.save(); C.beginPath(); C.rect(x - 40, y - 150, 80, 36); C.clip(); ell(C, x, y - 110, 32, 31, pal.hair); C.restore();
  C.fillStyle = pal.hair; C.beginPath(); C.moveTo(x - 31, y - 112); C.quadraticCurveTo(x - 14, y - 100, x - 4, y - 114); C.quadraticCurveTo(x + 10, y - 100, x + 31, y - 112); C.lineTo(x + 31, y - 116); C.lineTo(x - 31, y - 116); C.fill();
  if (pal.hat) { C.save(); C.beginPath(); C.rect(x - 40, y - 150, 80, 30); C.clip(); ell(C, x, y - 112, 33, 31, pal.hat); C.restore(); rr(C, x - 34, y - 122, 68, 7, 3, pal.hat); }
  ell(C, x - 10, y - 99, 3.8, 4.4, LINE); ell(C, x + 10, y - 99, 3.8, 4.4, LINE);
  ell(C, x - 18, y - 91, 5, 3, 'rgba(255,120,120,.45)'); ell(C, x + 18, y - 91, 5, 3, 'rgba(255,120,120,.45)');
  C.strokeStyle = LINE; C.lineWidth = 2.2; C.beginPath(); C.arc(x, y - 92, 5, 0.15 * Math.PI, 0.85 * Math.PI); C.stroke();
  if (pose === 'glide') { C.strokeStyle = '#6b5a4a'; C.lineWidth = 1.6; C.beginPath(); C.moveTo(x - 26, y - 152); C.lineTo(x - 46, y - 176); C.moveTo(x + 26, y - 152); C.lineTo(x + 46, y - 176); C.stroke(); kite(C, x, y - 238, 100, 128, 0, rain); }
  C.restore();
}
/** 💪 기력 반달 (머리 옆 · 다 차 있고 쉬는 동안은 안 그림) */
export function moon(C, x, y, st, stMax, show) {
  if (st >= stMax - 0.01 && !show) return;
  const f = st / stMax;
  const r = 17;
  C.lineCap = 'round'; C.lineWidth = 9;
  C.strokeStyle = 'rgba(30,25,20,.32)'; C.beginPath(); C.arc(x, y, r, Math.PI, TAU); C.stroke();
  if (f > 0.005) { C.strokeStyle = f < 0.3 ? '#ff8a3d' : '#ffd23f'; C.beginPath(); C.arc(x, y, r, Math.PI, Math.PI + Math.PI * f); C.stroke(); }
  if (stMax > 100) { C.lineWidth = 3; C.strokeStyle = '#ffd23f'; C.beginPath(); C.arc(x, y, r + 9, Math.PI, TAU); C.stroke(); }
  C.lineCap = 'butt';
}
/** 🐚 반짝 조개 (바닥 = x,y) */
export function shell(C, x, y, t, calm) {
  C.save(); C.translate(x, y - 14);
  C.beginPath(); C.moveTo(-15, 8); C.quadraticCurveTo(-18, -14, 0, -16); C.quadraticCurveTo(18, -14, 15, 8); C.closePath(); C.fillStyle = '#ffd9e6'; C.fill(); C.strokeStyle = LINE; C.lineWidth = 2.4; C.stroke();
  C.strokeStyle = '#e59ab3'; C.lineWidth = 1.6; C.beginPath(); for (const a of [-9, -3, 3, 9]) { C.moveTo(a * 0.9, 7); C.lineTo(a * 0.4, -13); } C.stroke();
  const s = calm ? 1 : 0.6 + 0.4 * Math.sin(t * 5);
  C.strokeStyle = `rgba(255,248,180,${0.85 * s})`; C.lineWidth = 2.4; C.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; C.moveTo(22, -16); C.lineTo(22 + Math.cos(a) * 11 * s, -16 + Math.sin(a) * 11 * s); } C.stroke();
  C.restore();
}
/** 포켓몬 그림 (받아 둔 Image) — 가운데 = x,y */
export function mon(C, im, x, y, size, flip) {
  if (!im || !im.complete || !im.naturalWidth) return;
  C.save(); C.translate(x, y); if (flip) C.scale(-1, 1); C.drawImage(im, -size / 2, -size / 2, size, size); C.restore();
}
export function rain(C, on, t, calm) {
  if (!on) return;
  C.fillStyle = 'rgba(60,80,95,.12)'; C.fillRect(0, 0, VW, VH);
  C.strokeStyle = 'rgba(225,238,245,.55)'; C.lineWidth = 2; C.beginPath();
  const o = calm ? 0 : t * 700;
  for (const d of DROPS) { const y = (d.y + o) % VH; const x = (d.x - o * 0.25 + VW * 4) % VW; C.moveTo(x, y); C.lineTo(x - d.l * 0.3, y + d.l); }
  C.stroke();
}
const LEAVES = Array.from({ length: 16 }, () => ({ x: R2() * VW, y: 60 + R2() * 600, r: R2() * TAU, s: 0.7 + R2() * 0.7 }));
/** 💨 돌풍 (v483) — 조짐(G.warn)이면 잎이 날리고, 불면(G.k) 흰 줄이 오른쪽에서 왼쪽으로 · 움직임 줄이기면 멈춘 줄 */
export function gustLines(C, G, t, calm) {
  if (!G.warn && !G.k) return;
  const tt = calm ? 0 : t;
  for (const f of LEAVES.slice(0, G.k ? 16 : 7)) {
    const x = (((f.x - tt * (G.k ? 900 : 420) * f.s) % (VW + 80)) + VW + 80) % (VW + 80) - 40;
    const y = f.y + Math.sin(tt * 5 + f.r) * 18;
    C.save(); C.translate(x, y); C.rotate(f.r + tt * 6); ell(C, 0, 0, 9 * f.s, 4.5 * f.s, '#7fae5a'); C.restore();
  }
  if (!G.k) return;
  C.strokeStyle = `rgba(255,255,255,${0.6 * G.k})`; C.lineWidth = 4; C.lineCap = 'round'; C.beginPath();
  for (let i = 0; i < 9; i++) { const x = (((i * 260 - tt * 1300) % (VW + 300)) + VW + 300) % (VW + 300) - 150; const y = 70 + i * 74; C.moveTo(x + 150, y); C.quadraticCurveTo(x + 60, y - 16, x, y + 4); }
  C.stroke(); C.lineCap = 'butt';
}
/** 반짝이·물방울·불똥 */
export function dots(C, parts, ox, oy) {
  for (const p of parts) { C.globalAlpha = Math.min(1, p.l * 2); ell(C, p.x - ox, p.y - oy, 4, 4, p.c); }
  C.globalAlpha = 1;
}
function sky(C, top, bot, dusk, rainy) {
  const g = C.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, rainy ? '#8fa3b0' : hexMix(top, '#e07a5f', dusk));
  g.addColorStop(1, rainy ? '#c3cfd6' : hexMix(bot, '#ffd6a5', dusk));
  C.fillStyle = g; C.fillRect(0, 0, VW, VH);
}

// ───────────── 오르기 장면 (앞에서) ─────────────
/** S = { camY, P, pal, vine(0~1), taken{조개}, rain, t, calm, st, stMax, show, dusk } */
export function drawClimb(C, S) {
  const CLIMB = climbOf(S.P.isle);
  const { STONES, CRACKS, TUFTS } = sceneryOf(S.P.isle === 't' ? 't' : 'w');
  const inSlab = (x, y) => x > CLIMB.slab.x1 && x < CLIMB.slab.x2 && y > CLIMB.slab.y2 && y < CLIMB.slab.y1;
  // 태풍 섬은 푸른 잿빛 바위 (v483)
  const K = S.P.isle === 't'
    ? { a: S.rain ? '#5b6474' : '#7d8798', b: S.rain ? '#4a5261' : '#687284', s: S.rain ? ['#717b8c', '#667081', '#667081'] : ['#98a3b4', '#8a95a7', '#7f8a9c'] }
    : { a: S.rain ? '#7d7064' : '#94795c', b: S.rain ? '#6b5f53' : '#82684d', s: S.rain ? ['#94877a', '#887a6c', '#887a6c'] : ['#b59b7c', '#a88d6e', '#9c8163'] };
  const cy = S.camY;
  const t = S.t;
  sky(C, '#7cc8ef', '#d7f0fb', S.dusk, S.rain);
  for (const c of CLOUDS.slice(0, 4)) cloud(C, (c.x * 0.35) % VW, c.y - cy * 0.15, c.s);
  const wt = CLIMB.top - cy;
  if (wt < VH) {
    const g = C.createLinearGradient(0, Math.max(0, wt), 0, VH); g.addColorStop(0, K.a); g.addColorStop(1, K.b);
    C.fillStyle = g; C.fillRect(0, Math.max(0, wt), VW, VH);
    for (const s of STONES) {
      if (s.y + s.ry < cy - 10 || s.y - s.ry > cy + VH || inSlab(s.x, s.y)) continue;
      const y = s.y - cy;
      poly(C, s.x + 5, y + 7, s.pts, 1); C.fillStyle = 'rgba(52,36,24,.3)'; C.fill();
      poly(C, s.x, y, s.pts, 1); C.fillStyle = K.s[S.rain ? (s.c < 0.5 ? 0 : 1) : s.c < 0.33 ? 0 : s.c < 0.66 ? 1 : 2]; C.fill();
      poly(C, s.x - s.rx * 0.08, y - s.ry * 0.14, s.pts, 0.72); C.fillStyle = 'rgba(255,246,228,.16)'; C.fill();
    }
    const sb = CLIMB.slab;
    const gs = C.createLinearGradient(sb.x1, 0, sb.x2, 0); gs.addColorStop(0, S.rain ? '#a3adb0' : '#d8cdb9'); gs.addColorStop(1, S.rain ? '#8a9598' : '#bfb19a');
    C.fillStyle = gs; C.beginPath(); C.roundRect(sb.x1, sb.y2 - cy, sb.x2 - sb.x1, sb.y1 - sb.y2, 40); C.fill(); C.strokeStyle = 'rgba(52,36,24,.35)'; C.lineWidth = 3; C.stroke();
    C.strokeStyle = 'rgba(60,42,28,.5)'; C.lineWidth = 2.5; C.beginPath();
    for (const p of CRACKS) { if (p[0][1] > cy + VH || p[3][1] < cy || inSlab(p[0][0], p[0][1])) continue; C.moveTo(p[0][0], p[0][1] - cy); for (const q of p.slice(1)) C.lineTo(q[0], q[1] - cy); }
    C.stroke();
    for (const f of TUFTS) { if (f.y < cy - 20 || f.y > cy + VH + 20 || inSlab(f.x, f.y)) continue; C.fillStyle = '#5daa45'; C.beginPath(); C.moveTo(f.x - 12, f.y - cy); C.quadraticCurveTo(f.x - 8, f.y - cy - 20, f.x - 2, f.y - cy); C.quadraticCurveTo(f.x + 2, f.y - cy - 26, f.x + 6, f.y - cy); C.quadraticCurveTo(f.x + 10, f.y - cy - 18, f.x + 14, f.y - cy); C.fill(); }
    const v = CLIMB.vine;
    const vx = (v.x1 + v.x2) / 2;
    if (v.y1 > cy && v.y2 < cy + VH) {
      C.strokeStyle = 'rgba(50,36,24,.6)'; C.lineWidth = 4; C.beginPath();
      for (let y = v.y1; y >= v.y2 + 40; y -= 20) C.lineTo(vx + Math.sin(y * 0.05) * 7, y - cy); C.stroke();
      if (S.vine > 0) {
        const yEnd = v.y1 - (v.y1 - v.y2) * S.vine;
        for (const o of [-16, 16]) { C.strokeStyle = '#2f7d32'; C.lineWidth = 7; C.beginPath(); for (let y = v.y1; y >= yEnd; y -= 14) C.lineTo(vx + o + Math.sin(y * 0.03 + o) * 14, y - cy); C.stroke(); }
        for (let y = v.y1 - 20; y >= yEnd; y -= 34) { const odd = Math.round(y / 34) % 2; const lx = vx + Math.sin(y * 0.03) * 14 + (odd ? 22 : -22); C.save(); C.translate(lx, y - cy); C.rotate(odd ? 0.6 : -0.6); ell(C, 0, 0, 13, 7, '#4caf50'); C.restore(); }
      } else for (let y = v.y1 - 40; y > v.y2 + 60; y -= 120) ell(C, vx, y - cy, 5, 4, '#6fbf4e');
    }
    if (wt > -40) { C.fillStyle = '#5daa45'; C.beginPath(); C.moveTo(0, wt + 16); for (let x = 0; x <= VW; x += 40) C.quadraticCurveTo(x + 20, wt - 10, x + 40, wt + 10); C.lineTo(VW, wt - 4); C.lineTo(0, wt - 4); C.fill(); C.fillStyle = '#7cc95f'; C.fillRect(0, wt - 8, VW, 8); }
    for (const l of CLIMB.ledges) {
      const y = l.y - cy;
      if (y < -40 || y > VH + 60) continue;
      if (l.ground) { C.fillStyle = '#6f9c4a'; C.fillRect(0, y - 6, VW, VH); C.fillStyle = '#8cc063'; C.fillRect(0, y - 10, VW, 10); continue; }
      C.fillStyle = 'rgba(40,28,18,.25)'; C.beginPath(); C.roundRect(l.x1 + 8, y + 18, l.x2 - l.x1 - 16, 22, 10); C.fill();
      C.fillStyle = '#86694c'; C.beginPath(); C.roundRect(l.x1, y, l.x2 - l.x1, 24, [0, 0, 14, 14]); C.fill();
      C.fillStyle = '#d6bf98'; C.beginPath(); C.roundRect(l.x1 - 6, y - 12, l.x2 - l.x1 + 12, 14, 7); C.fill();
      C.strokeStyle = LINE; C.lineWidth = 2.5; C.beginPath(); C.roundRect(l.x1 - 6, y - 12, l.x2 - l.x1 + 12, 36, 8); C.stroke();
      C.fillStyle = '#5daa45'; for (let x = l.x1 + 14; x < l.x2 - 10; x += 46) { C.beginPath(); C.moveTo(x, y - 10); C.quadraticCurveTo(x + 4, y - 26, x + 8, y - 10); C.quadraticCurveTo(x + 12, y - 22, x + 16, y - 10); C.fill(); }
    }
  }
  for (const [id, s] of Object.entries(CLIMB.shells)) if (!S.taken[id]) shell(C, s.x, s.y - cy, t, S.calm);
  if (S.helper) mon(C, S.helper.im, CLIMB.vine.x2 + 70, CLIMB.vine.y1 - cy - 50, 130, false);
  climber(C, S.P.x, S.P.y - cy, S.P.moving, S.P.ph, S.pal);
  moon(C, S.P.x + 52, S.P.y - cy - 122, S.st, S.stMax, S.show);
  dots(C, S.parts, 0, cy);
  rain(C, S.rain, t, S.calm);
  if (S.gust) gustLines(C, S.gust, t, S.calm);
}

// ───────────── 걷기·날기 장면 (옆에서) ─────────────
export function mound(C, x, y, w, h, fill, open) {
  C.fillStyle = fill; C.beginPath(); C.ellipse(x, y, w, h, 0, Math.PI, 0); C.fill();
  C.strokeStyle = 'rgba(40,28,18,.35)'; C.lineWidth = 3; C.stroke();
  C.fillStyle = open ? '#5a4a3a' : '#2b221b'; C.beginPath(); C.roundRect(x - 34, y - 78, 68, 78, [34, 34, 0, 0]); C.fill();
  C.strokeStyle = LINE; C.lineWidth = 3; C.stroke();
  if (open) { C.fillStyle = 'rgba(255,230,150,.55)'; C.beginPath(); C.roundRect(x - 26, y - 68, 52, 68, [26, 26, 0, 0]); C.fill(); }
}
export function landPath(C, pts, cx, bottom) {
  C.beginPath();
  C.moveTo(pts[0][0] - cx, bottom);
  for (const [x, y] of pts) C.lineTo(x - cx, y);
  C.lineTo(pts[pts.length - 1][0] - cx, bottom);
  C.closePath();
}
/** S = { camX, P, pal, kidScale, fire, lamp, caves{}, taken{}, rain, t, calm, st, stMax, show, dusk, zard, rescue, parts } */
export function drawWalk(C, S) {
  const cx = S.camX;
  const t = S.t;
  const sea = WALK.sea;
  sky(C, '#6fc3ee', '#e3f5fd', S.dusk, S.rain);
  if (!S.rain) ell(C, 1080 - cx * 0.05, 120 + S.dusk * 260, 46, 46, hexMix('#fff4be', '#ff9f68', S.dusk));
  C.fillStyle = S.rain ? 'rgba(120,140,150,.5)' : 'rgba(120,170,190,.45)';
  for (const [x, w, h] of [[400, 520, 90], [1700, 700, 120], [3100, 600, 80], [4700, 640, 110], [6100, 700, 100]]) { const X = x - cx * 0.3; if (X + w / 2 < 0 || X - w / 2 > VW) continue; C.beginPath(); C.ellipse(X, sea, w / 2, h, 0, Math.PI, 0); C.fill(); }
  for (const c of CLOUDS) cloud(C, (((c.x - cx * 0.45) % 6600) + 6600) % 6600 - 300, c.y, c.s);
  const sg = C.createLinearGradient(0, sea, 0, VH); sg.addColorStop(0, S.rain ? '#4b7d92' : '#2a9cc8'); sg.addColorStop(1, S.rain ? '#2f5a6c' : '#0e6a95');
  C.fillStyle = sg; C.fillRect(0, sea, VW, VH - sea);
  C.strokeStyle = 'rgba(255,255,255,.55)'; C.lineWidth = 3; C.beginPath();
  for (let r = 0; r < 3; r++) { const y0 = sea + 8 + r * 22; const w = S.calm ? 0 : t * (30 + r * 12); for (let x = -40; x < VW + 40; x += 90) { const X = ((((x - cx * (0.9 + r * 0.05) + w) % (VW + 80)) + VW + 80) % (VW + 80)) - 40; C.moveTo(X, y0); C.quadraticCurveTo(X + 15, y0 - 6, X + 30, y0); } }
  C.stroke();
  // 땅 — 해변·들판·절벽 위 들판
  const [main, rock, far] = WALK.lands;
  const vis = (l) => l.pts[l.pts.length - 1][0] - cx > -100 && l.pts[0][0] - cx < VW + 100;
  if (vis(main)) {
    const g = C.createLinearGradient(0, 250, 0, sea); g.addColorStop(0, S.rain ? '#867868' : '#a58a6c'); g.addColorStop(1, S.rain ? '#6f6356' : '#8a6f53');
    landPath(C, [...main.pts, [2330, 420], [2350, sea + 20]], cx, sea + 20); C.fillStyle = g; C.fill();
    C.save(); C.clip();
    for (const b of BLOCKS) {
      if (b.x - cx < -120 || b.x - cx > VW + 120) continue;
      poly(C, b.x - cx + 5, b.y + 6, b.pts, 1); C.fillStyle = 'rgba(52,36,24,.28)'; C.fill();
      poly(C, b.x - cx, b.y, b.pts, 1); C.fillStyle = S.rain ? '#94877a' : b.c < 0.5 ? '#b59b7c' : '#a88d6e'; C.fill();
      poly(C, b.x - cx - 4, b.y - 5, b.pts, 0.7); C.fillStyle = 'rgba(255,246,228,.16)'; C.fill();
    }
    C.restore();
    // 해변 모래 · 들판 풀
    C.fillStyle = '#f2dcaa'; C.beginPath(); C.moveTo(-cx, sea + 20); C.lineTo(-cx, 610); C.lineTo(420 - cx, 600); C.lineTo(640 - cx, 589); C.lineTo(640 - cx, sea + 20); C.fill();
    C.strokeStyle = '#5daa45'; C.lineWidth = 12; C.lineCap = 'round'; C.beginPath(); C.moveTo(640 - cx, 589); C.lineTo(700 - cx, 585); C.lineTo(1000 - cx, 565); C.lineTo(1296 - cx, 565); C.moveTo(1304 - cx, 250); C.lineTo(2296 - cx, 250); C.stroke(); C.lineCap = 'butt';
    // 동굴 ① · ② 입구
    mound(C, WALK.doors.w_cave1 - cx, 565, 150, 120, '#8d7259', !!S.caves.w_cave1);
    mound(C, WALK.doors.w_cave2 - cx, 250, 150, 110, '#9a8064', !!S.caves.w_cave2);
    // 해변 바위·풀
    for (const [x, w] of [[140, 40], [760, 26]]) { ell(C, x - cx, 600, w, w * 0.6, '#8f8f8a'); }
  }
  if (vis(rock)) {
    C.fillStyle = '#8d7259'; C.beginPath(); C.moveTo(rock.pts[0][0] - 30 - cx, sea + 10); C.quadraticCurveTo(rock.pts[0][0] - 10 - cx, rock.pts[0][1], rock.pts[0][0] + 20 - cx, rock.pts[0][1]); C.lineTo(rock.pts[1][0] - 20 - cx, rock.pts[1][1]); C.quadraticCurveTo(rock.pts[1][0] + 10 - cx, rock.pts[1][1], rock.pts[1][0] + 30 - cx, sea + 10); C.fill();
    C.fillStyle = '#d6bf98'; C.fillRect(rock.pts[0][0] - cx, rock.pts[0][1] - 6, rock.pts[1][0] - rock.pts[0][0], 8);
  }
  if (S.fire) {
    const ry = rock.pts[0][1];
    const gc = C.createLinearGradient(0, 0, 0, ry); gc.addColorStop(0, 'rgba(255,214,140,0)'); gc.addColorStop(1, 'rgba(255,190,110,.32)');
    C.fillStyle = gc; C.fillRect(WALK.col.x1 - cx, 0, WALK.col.x2 - WALK.col.x1, ry);
    C.strokeStyle = 'rgba(255,255,255,.6)'; C.lineWidth = 3; C.beginPath();
    for (let i = 0; i < 6; i++) { const y0 = ((((S.calm ? 0 : -t * 160) + i * 100) % 600) + 600) % 600; const x0 = WALK.col.x1 + 20 + (i % 3) * 35 - cx; C.moveTo(x0, ry - y0); C.quadraticCurveTo(x0 + 14, ry - y0 - 26, x0, ry - y0 - 52); }
    C.stroke();
  }
  {
    const fx = WALK.fire - cx;
    const fy = rock.pts[0][1];
    if (fx > -80 && fx < VW + 80) {
      C.fillStyle = '#6b4428'; C.save(); C.translate(fx, fy - 6); C.rotate(0.25); C.fillRect(-26, -5, 52, 10); C.rotate(-0.5); C.fillRect(-26, -5, 52, 10); C.restore();
      if (S.fire) { const f = S.calm ? 1 : 0.85 + 0.15 * Math.sin(t * 14); C.fillStyle = '#ff8a3d'; C.beginPath(); C.moveTo(fx - 18, fy - 10); C.quadraticCurveTo(fx - 16, fy - 50 * f, fx, fy - 64 * f); C.quadraticCurveTo(fx + 16, fy - 50 * f, fx + 18, fy - 10); C.fill(); C.fillStyle = '#ffd23f'; C.beginPath(); C.moveTo(fx - 9, fy - 10); C.quadraticCurveTo(fx - 8, fy - 34 * f, fx, fy - 42 * f); C.quadraticCurveTo(fx + 8, fy - 34 * f, fx + 9, fy - 10); C.fill(); } else { C.strokeStyle = 'rgba(255,255,255,.7)'; C.lineWidth = 2; C.setLineDash([5, 6]); C.beginPath(); C.arc(fx, fy - 22, 30, 0, TAU); C.stroke(); C.setLineDash([]); }
    }
  }
  if (vis(far)) {
    const gi = C.createLinearGradient(0, 540, 0, sea + 14); gi.addColorStop(0, '#f2dcaa'); gi.addColorStop(1, '#d4b77c');
    C.fillStyle = gi; C.beginPath(); C.moveTo(far.pts[0][0] - 60 - cx, sea + 14); C.quadraticCurveTo(far.pts[0][0] - 20 - cx, far.pts[0][1], far.pts[0][0] + 40 - cx, far.pts[0][1]);
    for (const [x, y] of far.pts.slice(1)) C.lineTo(x - cx, y);
    C.lineTo(far.pts[far.pts.length - 1][0] - cx, sea + 14); C.fill();
    C.strokeStyle = '#6fbf4e'; C.lineWidth = 12; C.lineCap = 'round'; C.beginPath(); C.moveTo(4300 - cx, 560); C.lineTo(4500 - cx, 560); C.lineTo(4760 - cx, 540); C.lineTo(5240 - cx, 540); C.lineTo(5500 - cx, 560); C.lineTo(5900 - cx, 560); C.stroke(); C.lineCap = 'butt';
    for (const tx of [4380, 5350, 5960]) { const X = tx - cx; const gy = groundAt(tx); C.strokeStyle = '#7a5a3a'; C.lineWidth = 10; C.beginPath(); C.moveTo(X, gy); C.quadraticCurveTo(X + 10, gy - 80, X + 4, gy - 150); C.stroke(); for (const a of [-2.6, -2, -1.2, -0.5]) { C.save(); C.translate(X + 4, gy - 150); C.rotate(a); ell(C, 36, 0, 40, 11, '#3f9a5b'); C.restore(); } }
    mound(C, WALK.doors.w_cave3 - cx, groundAt(WALK.doors.w_cave3), 150, 120, '#a58a6c', !!S.caves.w_cave3);
    // 등대
    const lx = WALK.doors.w_light - cx;
    const base = groundAt(WALK.doors.w_light);
    const top = base - 360;
    C.fillStyle = '#f7f4ee'; C.beginPath(); C.moveTo(lx - 48, base); C.lineTo(lx - 32, top + 70); C.lineTo(lx + 32, top + 70); C.lineTo(lx + 48, base); C.fill();
    C.fillStyle = '#d9363e';
    for (const k of [0.2, 0.55]) { const y1 = top + 70 + (base - top - 70) * k; const y2 = y1 + 46; const w1 = 32 + 16 * k; const w2 = 32 + 16 * (k + 46 / (base - top - 70)); C.beginPath(); C.moveTo(lx - w1, y1); C.lineTo(lx + w1, y1); C.lineTo(lx + w2, y2); C.lineTo(lx - w2, y2); C.fill(); }
    C.strokeStyle = LINE; C.lineWidth = 3; C.beginPath(); C.moveTo(lx - 48, base); C.lineTo(lx - 32, top + 70); C.lineTo(lx + 32, top + 70); C.lineTo(lx + 48, base); C.stroke();
    rr(C, lx - 44, top + 58, 88, 14, 4, '#3b302b', null);
    if (S.lamp) { const gl = C.createRadialGradient(lx, top + 37, 4, lx, top + 37, 140); gl.addColorStop(0, 'rgba(255,236,150,.85)'); gl.addColorStop(1, 'rgba(255,236,150,0)'); C.fillStyle = gl; C.fillRect(lx - 140, top - 103, 280, 280); }
    rr(C, lx - 26, top + 14, 52, 46, 6, S.lamp ? '#ffe08a' : S.rain ? '#b7c3c8' : '#dfe8ec');
    C.fillStyle = '#3b302b'; C.beginPath(); C.moveTo(lx - 34, top + 16); C.lineTo(lx, top - 14); C.lineTo(lx + 34, top + 16); C.fill();
    C.beginPath(); C.roundRect(lx - 14, base - 46, 28, 46, [14, 14, 0, 0]); C.fill();
    // 나루터 · 나룻배
    const dx = WALK.doors.w_dock - cx;
    C.fillStyle = '#8a6a44'; C.fillRect(dx - 10, 560, 150, 12); for (const px of [0, 60, 120]) C.fillRect(dx - 4 + px, 560, 8, sea - 548);
    C.fillStyle = '#c75b39'; C.beginPath(); C.moveTo(dx + 40, sea - 6); C.lineTo(dx + 190, sea - 6); C.lineTo(dx + 168, sea + 18); C.lineTo(dx + 60, sea + 18); C.closePath(); C.fill(); C.strokeStyle = LINE; C.lineWidth = 3; C.stroke();
  }
  for (const [id, x] of Object.entries(WALK.shells)) if (!S.taken[id]) shell(C, x - cx, groundAt(x), t, S.calm);
  // 🔥 불을 켜러 온 동료
  if (S.zard && S.zard.t >= 0) { const z = S.zard.t; const f = Math.min(1, z / 0.75); const back = Math.max(0, (z - 1.25) / 0.55); mon(C, S.zard.im, WALK.fire + 90 - cx + (1 - f) * 600 + back * 500, 380 - (1 - f) * 280 - back * 420, 150, false); }
  // 아이
  const P = S.P;
  const ax = P.x - cx;
  const ks = S.kidScale;
  C.save(); C.translate(ax, P.y); C.scale(ks, ks);
  if (P.st === 'carry') kid(C, 0, 0, 'stand', 0, 0, S.pal, S.rain);
  else if (P.st === 'glide') kid(C, 0, 0, 'glide', Math.max(-0.25, Math.min(0.25, P.vx / 900)), P.ph, S.pal, S.rain);
  else kid(C, 0, 0, Math.abs(P.vx) > 1 ? 'walk' : 'stand', 0, P.ph, S.pal, S.rain);
  C.restore();
  if (P.st === 'carry' && S.rescue) mon(C, S.rescue, ax, P.y + 26, 112, false);
  moon(C, ax + 40, P.y - 92, S.st, S.stMax, S.show);
  dots(C, S.parts, cx, 0);
  rain(C, S.rain, t, S.calm);
}

/** 지도에 칠할 자리 — x 비율(0~1)과 땅 높이 비율 (지도 그림은 isleview가 DOM으로) */
export function mapSpots() {
  const out = {};
  for (const [id, x] of Object.entries(WALK.spots)) out[id] = { fx: x / WALK.W, fy: (groundAt(x) || WALK.sea) / VH };
  return out;
}
