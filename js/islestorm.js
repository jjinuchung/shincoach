// 🌀 태풍 섬 그림 (v483) — 걷기·날기 장면 · 돌탑 괴물 「와르르」 · 회오리 · 번개 구름 · 하늘 종
// 캔버스에 코드로 그린다(그림 파일 없음) · 받은 상태를 그리기만 한다 · 도구와 아이 그림은 isleart.js의 것
// 와르르는 새로 지은 괴물이다 — 길가에 돌을 하나씩 얹어 쌓는 돌탑이 벌떡 일어난 모습(머리에 어린 소나무) · 다른 게임의 괴물을 옮기지 않는다
import { VW, VH, WALK_T, groundAt, colsAt, boltsAt } from './isleworld.js';
import { LINE, ell, rr, poly, cloud, rng, rain, mound, landPath, kid, moon, shell, mon, dots, gustLines } from './isleart.js';

const TAU = Math.PI * 2;
const W = WALK_T;
const R = rng(83);
const BLOCKS = Array.from({ length: 30 }, () => { const rx = 44 + R() * 60; const ry = 22 + R() * 26; return { x: 1830 + R() * 860, y: 280 + R() * 390, c: R(), pts: Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU + R() * 0.5; const k = 0.72 + R() * 0.36; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; }) }; });
const CLOUDS = Array.from({ length: 16 }, (_, i) => ({ x: i * 460 + R() * 180, y: 30 + R() * 120, s: 0.9 + R() * 0.8 }));

// ───────────── 돌탑 괴물 와르르 ─────────────
/** 돌 다섯(아래부터 — 너비·높이) · 쌓였을 때 자리는 차례로 위 · 누워 있을 때(heap) 자리 */
const STACK = [
  { w: 74, h: 42, hx: -52, hy: 0, c: '#8b8f99' },
  { w: 64, h: 38, hx: 50, hy: 0, c: '#9a9ea8' },
  { w: 55, h: 34, hx: 2, hy: -6, c: '#7f848f' },
  { w: 47, h: 31, hx: -26, hy: -36, c: '#a3a7b0' },
  { w: 40, h: 28, hx: 24, hy: -36, c: '#8b8f99' },
];
function stone(C, x, y, w, h, c, moss) {
  C.beginPath(); C.ellipse(x, y - h / 2, w / 2 + 4, h / 2 + 2, 0, 0, TAU); C.fillStyle = c; C.fill();
  C.strokeStyle = LINE; C.lineWidth = 3; C.stroke();
  ell(C, x - w * 0.14, y - h * 0.68, w * 0.24, h * 0.14, 'rgba(255,255,255,.22)');
  if (moss) ell(C, x + w * 0.2, y - h * 0.86, w * 0.2, h * 0.13, '#6f9c4a');
}
/**
 * 와르르 (바닥 가운데 = x,y) — G = { up 0(바위 더미)~1(일어섬), hp 서 있는 돌 수, mood 'awake'|'happy', shake 0~1 } · t · calm
 * 바위 더미(up 0)는 섬의 다른 바위 더미와 똑같이 보인다 — 갑자기 일어나는 놀람
 */
export function drawGiant(C, x, y, G, t, calm, k = 1) {
  const up = Math.max(0, Math.min(1, G.up));
  const e = up * up * (3 - 2 * up);
  const hp = Math.max(0, Math.min(STACK.length, G.hp === undefined ? STACK.length : G.hp));
  C.save(); C.translate(x, y); C.scale(k, k);
  if (G.shake && !calm) C.translate(Math.sin(t * 50) * 5 * G.shake, 0);
  ell(C, 0, 2, 92 - 26 * e, 11, 'rgba(0,0,0,.18)');
  // 떨어진 돌은 둘레에
  for (let i = hp; i < STACK.length; i++) { const p = STACK[i]; stone(C, (i % 2 ? 1 : -1) * (84 + i * 9), 0, p.w * 0.62, p.h * 0.62, p.c); }
  if (e > 0.5) for (const sx of [-26, 26]) stone(C, sx, 2, 32, 18, '#6f747f'); // 발
  let top = -10;
  const sway = calm ? 0 : Math.sin(t * 2.2) * 4 * e;
  for (let i = 0; i < hp; i++) {
    const p = STACK[i];
    stone(C, p.hx * (1 - e) + sway * (i / 4) * e, p.hy * (1 - e) + top * e, p.w, p.h, p.c, i === 1);
    top -= p.h - 5;
  }
  // 머리 — 더미일 때는 맨 위 돌로 얹혀 눈을 감고 있다(안 보임)
  const hx = -2 * (1 - e) + sway;
  const hy = -62 * (1 - e) + top * e;
  if (e > 0.05) { // 어린 소나무
    C.strokeStyle = '#7a5a3a'; C.lineWidth = 5; C.beginPath(); C.moveTo(hx + 4, hy - 38); C.lineTo(hx + 4, hy - 38 - 18 * e); C.stroke();
    for (const [o, r] of [[14, 19], [27, 14], [38, 9]]) { C.fillStyle = '#3f7d3a'; C.beginPath(); C.moveTo(hx + 4 - r * e, hy - 38 - o * e + 8); C.lineTo(hx + 4, hy - 38 - (o + 16) * e); C.lineTo(hx + 4 + r * e, hy - 38 - o * e + 8); C.closePath(); C.fill(); C.strokeStyle = LINE; C.lineWidth = 2; C.stroke(); }
  }
  // 팔 — 조약돌 셋씩 떠 있다
  if (e > 0.3) {
    const lift = G.mood === 'happy' ? 34 : 0;
    const wave = calm ? 0 : Math.sin(t * 3) * 7;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) stone(C, s * (50 + i * 19) * e + sway, hy * 0.62 + 24 - i * (7 + lift * 0.5) + wave * s * (i / 2), 21 - i * 1.5 + (i === 2 ? 8 : 0), 18 + (i === 2 ? 5 : 0), '#9a9ea8');
  }
  stone(C, hx, hy, 72, 44, '#a3a7b0', e < 0.2);
  if (e > 0.6) {
    const ey = hy - 24;
    if (G.mood === 'happy') { C.strokeStyle = LINE; C.lineWidth = 3.5; C.lineCap = 'round'; C.beginPath(); C.arc(hx - 15, ey + 2, 7, Math.PI * 1.1, Math.PI * 1.9); C.moveTo(hx + 21.5, ey); C.arc(hx + 15, ey + 2, 7, Math.PI * 1.9, Math.PI * 1.1, true); C.stroke(); C.beginPath(); C.arc(hx, ey + 6, 8, 0.15 * Math.PI, 0.85 * Math.PI); C.stroke(); C.lineCap = 'butt'; } else {
      for (const s of [-1, 1]) { ell(C, hx + s * 15, ey, 9.5, 9.5, '#ffd24a'); C.strokeStyle = LINE; C.lineWidth = 2.5; C.beginPath(); C.arc(hx + s * 15, ey, 9.5, 0, TAU); C.stroke(); ell(C, hx + s * 13, ey + 1, 3.6, 4.6, LINE); }
      C.strokeStyle = LINE; C.lineWidth = 3.5; C.lineCap = 'round'; C.beginPath(); C.moveTo(hx - 27, ey - 14); C.lineTo(hx - 8, ey - 9); C.moveTo(hx + 27, ey - 14); C.lineTo(hx + 8, ey - 9); C.moveTo(hx - 7, ey + 13); C.lineTo(hx + 7, ey + 13); C.stroke(); C.lineCap = 'butt';
    }
  }
  C.restore();
}

// ───────────── 회오리 · 번개 구름 · 종탑 ─────────────
function twister(C, x1, x2, base, t, calm) {
  const x = (x1 + x2) / 2;
  const half = (x2 - x1) / 2;
  C.lineCap = 'round';
  for (let i = 0; i < 13; i++) {
    const f = i / 12;
    const r = 16 + (half - 10) * f;
    const y = base - 8 - f * 330;
    const o = calm ? 0 : Math.sin(t * 6 + i * 0.8) * 7;
    C.strokeStyle = `rgba(235,244,250,${0.8 - f * 0.45})`; C.lineWidth = 8 - f * 3;
    C.beginPath(); C.ellipse(x + o, y, r, 9, 0, 0.12 * Math.PI, 1.55 * Math.PI); C.stroke();
  }
  C.lineCap = 'butt';
}
function bolt(C, x, y, t, calm) {
  C.fillStyle = '#4b5368';
  C.beginPath(); C.ellipse(x, y, 66, 28, 0, 0, TAU); C.ellipse(x - 34, y + 6, 36, 22, 0, 0, TAU); C.ellipse(x + 32, y + 5, 38, 23, 0, 0, TAU); C.ellipse(x + 8, y - 18, 40, 28, 0, 0, TAU); C.fill();
  ell(C, x - 6, y - 22, 26, 10, 'rgba(255,255,255,.16)');
  const on = calm || Math.sin(t * 9 + x) > -0.3;
  C.fillStyle = on ? '#ffd23f' : '#c9a63a';
  poly(C, x, y + 22, [[-4, 0], [16, 0], [6, 20], [18, 20], [-10, 56], [-2, 28], [-14, 28]], 1); C.fill(); C.strokeStyle = LINE; C.lineWidth = 2; C.stroke();
}
function belfry(C, x, base, S) {
  const t = S.t;
  // 네 기둥 정자 — 기와지붕 아래 큰 종
  rr(C, x - 92, base - 22, 184, 24, 5, '#b7bcc6');
  for (const px of [-74, 60]) rr(C, x + px, base - 210, 14, 190, 3, '#b5533c');
  rr(C, x - 82, base - 218, 164, 14, 3, '#3f7d6a');
  C.fillStyle = '#4a5568'; C.beginPath(); C.moveTo(x - 122, base - 214); C.quadraticCurveTo(x - 70, base - 236, x - 46, base - 284); C.lineTo(x + 46, base - 284); C.quadraticCurveTo(x + 70, base - 236, x + 122, base - 214); C.closePath(); C.fill(); C.strokeStyle = LINE; C.lineWidth = 3; C.stroke();
  C.strokeStyle = 'rgba(255,255,255,.22)'; C.lineWidth = 3; C.beginPath(); for (const o of [-60, -30, 0, 30, 60]) { C.moveTo(x + o * 0.6, base - 280); C.lineTo(x + o * 1.35, base - 220); } C.stroke();
  C.save(); C.translate(x, base - 204);
  if (S.ring > 0 && !S.calm) C.rotate(Math.sin(t * 9) * 0.13 * S.ring);
  if (S.clear) { const g = C.createRadialGradient(0, 70, 6, 0, 70, 120); g.addColorStop(0, 'rgba(255,236,150,.7)'); g.addColorStop(1, 'rgba(255,236,150,0)'); C.fillStyle = g; C.fillRect(-120, -50, 240, 240); }
  C.fillStyle = '#c99a3a'; C.beginPath(); C.moveTo(-34, 14); C.quadraticCurveTo(0, -12, 34, 14); C.quadraticCurveTo(46, 60, 46, 122); C.lineTo(-46, 122); C.quadraticCurveTo(-46, 60, -34, 14); C.closePath(); C.fill(); C.strokeStyle = LINE; C.lineWidth = 3; C.stroke();
  C.strokeStyle = '#8f6a20'; C.lineWidth = 4; C.beginPath(); C.moveTo(-38, 34); C.lineTo(38, 34); C.moveTo(-45, 106); C.lineTo(45, 106); C.stroke();
  ell(C, 0, 74, 12, 12, '#e9c46a'); C.lineWidth = 2; C.beginPath(); C.arc(0, 74, 12, 0, TAU); C.stroke();
  C.restore();
}
function boat(C, x, sea, dir) {
  C.fillStyle = '#c75b39'; C.beginPath(); C.moveTo(x - 75, sea - 6); C.lineTo(x + 75, sea - 6); C.lineTo(x + 53, sea + 18); C.lineTo(x - 55, sea + 18); C.closePath(); C.fill(); C.strokeStyle = LINE; C.lineWidth = 3; C.stroke();
  C.fillStyle = '#8a6a44'; C.fillRect(x - 3, sea - 92, 6, 88); C.fillStyle = '#fbf7ee'; C.beginPath(); C.moveTo(x + dir * 5, sea - 90); C.lineTo(x + dir * 52, sea - 22); C.lineTo(x + dir * 5, sea - 22); C.closePath(); C.fill(); C.stroke();
}
function sky(C, clear, dusk) {
  const g = C.createLinearGradient(0, 0, 0, VH);
  if (clear) { g.addColorStop(0, dusk > 0.5 ? '#d98a78' : '#6fc3ee'); g.addColorStop(1, dusk > 0.5 ? '#ffd6a5' : '#eaf8ff'); } else { g.addColorStop(0, '#4d5873'); g.addColorStop(1, '#9fb0bf'); }
  C.fillStyle = g; C.fillRect(0, 0, VW, VH);
}

/**
 * 태풍 섬 장면 — S = isleart.drawWalk과 같은 것 + { clear 종을 울려 잠잠한 날, gust {warn,k}, giant 와르르 상태, ring 종 흔들림 0~1 }
 */
export function drawStorm(C, S) {
  const cx = S.camX;
  const t = S.t;
  const sea = W.sea;
  sky(C, S.clear, S.dusk);
  if (S.clear) {
    ell(C, 1080 - cx * 0.03, 120 + S.dusk * 240, 46, 46, '#fff4be');
    C.lineWidth = 13; // 무지개
    ['#e8615a', '#f2a65a', '#f7dc6f', '#7cc98a', '#6bb3e8', '#9b86d6'].forEach((c, i) => { C.strokeStyle = c; C.globalAlpha = 0.5; C.beginPath(); C.arc(760 - cx * 0.05, 660, 520 - i * 13, Math.PI, TAU); C.stroke(); });
    C.globalAlpha = 1;
  }
  C.fillStyle = S.clear ? 'rgba(120,170,190,.45)' : 'rgba(70,84,108,.55)';
  for (const [x, w, h] of [[500, 560, 130], [1500, 620, 90], [2600, 700, 150], [3900, 620, 110], [5000, 700, 140]]) { const X = x - cx * 0.3; if (X + w / 2 < 0 || X - w / 2 > VW) continue; C.beginPath(); C.moveTo(X - w / 2, sea); C.lineTo(X - w * 0.1, sea - h); C.lineTo(X + w * 0.08, sea - h * 0.78); C.lineTo(X + w / 2, sea); C.fill(); }
  for (const c of CLOUDS) {
    const X = (((c.x - cx * 0.4 - (S.calm ? 0 : t * (S.clear ? 4 : 26))) % 7000) + 7000) % 7000 - 300;
    if (X > VW + 200) continue;
    if (S.clear) cloud(C, X, c.y, c.s * 0.7); else { C.fillStyle = 'rgba(62,72,94,.8)'; C.beginPath(); C.ellipse(X, c.y, 130 * c.s, 34 * c.s, 0, 0, TAU); C.ellipse(X + 50, c.y - 16, 80 * c.s, 32 * c.s, 0, 0, TAU); C.fill(); }
  }
  const sg = C.createLinearGradient(0, sea, 0, VH); sg.addColorStop(0, S.clear ? '#2a9cc8' : '#3d6379'); sg.addColorStop(1, S.clear ? '#0e6a95' : '#22404f');
  C.fillStyle = sg; C.fillRect(0, sea, VW, VH - sea);
  C.strokeStyle = 'rgba(255,255,255,.6)'; C.lineWidth = 3; C.beginPath();
  const wh = S.clear ? 6 : 15; // 태풍 땐 파도가 높다
  for (let r = 0; r < 3; r++) { const y0 = sea + 9 + r * 21; const w = S.calm ? 0 : -t * (60 + r * 22); for (let x = -40; x < VW + 40; x += 96) { const X = ((((x - cx * (0.9 + r * 0.05) + w) % (VW + 80)) + VW + 80) % (VW + 80)) - 40; C.moveTo(X, y0); C.quadraticCurveTo(X + 18, y0 - wh, X + 38, y0); } }
  C.stroke();
  const vis = (l) => l.pts[l.pts.length - 1][0] - cx > -140 && l.pts[0][0] - cx < VW + 140;
  const [main, rock1, rock2, far] = W.lands;
  const G = S.giant || { up: 0 };
  if (vis(main)) {
    const g = C.createLinearGradient(0, 230, 0, sea); g.addColorStop(0, S.rain ? '#626c7d' : '#8a94a6'); g.addColorStop(1, S.rain ? '#4d5564' : '#6c7688');
    landPath(C, [...main.pts, [2730, 400], [2745, sea + 20]], cx, sea + 20); C.fillStyle = g; C.fill();
    C.save(); C.clip();
    for (const b of BLOCKS) {
      if (b.x - cx < -120 || b.x - cx > VW + 120) continue;
      poly(C, b.x - cx + 5, b.y + 6, b.pts, 1); C.fillStyle = 'rgba(30,34,46,.28)'; C.fill();
      poly(C, b.x - cx, b.y, b.pts, 1); C.fillStyle = S.rain ? '#727c8d' : b.c < 0.5 ? '#9ca7b8' : '#8d98aa'; C.fill();
    }
    C.restore();
    C.fillStyle = S.rain ? '#c9b98f' : '#f2dcaa'; C.beginPath(); C.moveTo(-cx, sea + 20); C.lineTo(-cx, 600); C.lineTo(500 - cx, 592); C.lineTo(700 - cx, 583.5); C.lineTo(640 - cx, sea + 20); C.fill();
    C.strokeStyle = S.rain ? '#4c8a55' : '#5daa45'; C.lineWidth = 12; C.lineCap = 'round'; C.beginPath(); C.moveTo(700 - cx, 583.5); C.lineTo(900 - cx, 575); C.lineTo(1300 - cx, 560); C.lineTo(1796 - cx, 560); C.moveTo(1804 - cx, 230); C.lineTo(2696 - cx, 230); C.stroke(); C.lineCap = 'butt';
    mound(C, W.doors.t_cave1 - cx, groundAt(W.doors.t_cave1, W), 150, 120, '#6b7688', !!S.caves.t_cave1);
    mound(C, W.doors.t_cave2 - cx, 230, 150, 110, '#76819a', !!S.caves.t_cave2);
    // 바람에 휜 나무
    for (const tx of [420, 1730, 2060, 2560]) { const X = tx - cx; if (X < -120 || X > VW + 120) continue; const gy = groundAt(tx, W); const b = S.clear ? 8 : 34 + (S.calm ? 0 : Math.sin(t * 4 + tx) * 5) + (S.gust ? S.gust.k * 22 : 0); C.strokeStyle = '#6b4f36'; C.lineWidth = 9; C.beginPath(); C.moveTo(X, gy); C.quadraticCurveTo(X, gy - 60, X - b, gy - 108); C.stroke(); for (const o of [0, 1, 2]) ell(C, X - b - 12 + o * 14, gy - 116 - (o === 1 ? 14 : 0), 28, 18, '#3f7d4b'); }
    for (const px of W.piles) if (px - cx > -150 && px - cx < VW + 150) drawGiant(C, px - cx, groundAt(px, W), { up: 0 }, t, S.calm);
    if (W.giant.x - cx > -260 && W.giant.x - cx < VW + 260) drawGiant(C, W.giant.x + (G.aside || 0) - cx, groundAt(W.giant.x, W), G, t, S.calm);
    // 나루터
    const dx = W.doors.t_dock - cx;
    C.fillStyle = '#8a6a44'; C.fillRect(dx - 150, 596, 130, 12); for (const px of [-146, -90, -34]) C.fillRect(dx + px, 596, 8, sea - 584);
    boat(C, dx - 130, sea, 1);
  }
  for (const l of [rock1, rock2]) {
    if (!vis(l)) continue;
    const [[a, ay], [b, by]] = l.pts;
    C.fillStyle = S.rain ? '#59637a' : '#7d879b'; C.beginPath(); C.moveTo(a - 34 - cx, sea + 10); C.quadraticCurveTo(a - 10 - cx, ay, a + 20 - cx, ay); C.lineTo(b - 20 - cx, by); C.quadraticCurveTo(b + 10 - cx, by, b + 34 - cx, sea + 10); C.fill();
    C.fillStyle = S.rain ? '#8d98aa' : '#b3bdcc'; C.fillRect(a - cx, ay - 6, b - a, 8);
  }
  colsAt(W, { t }).forEach((c, i) => { if (c.x2 - cx > -40 && c.x1 - cx < VW + 40) twister(C, c.x1 - cx, c.x2 - cx, [rock1, rock2][i].pts[0][1], t, S.calm); });
  if (vis(far)) {
    const gi = C.createLinearGradient(0, 540, 0, sea + 14); gi.addColorStop(0, S.rain ? '#77836f' : '#a9bd84'); gi.addColorStop(1, S.rain ? '#59637a' : '#7d879b');
    C.fillStyle = gi; C.beginPath(); C.moveTo(far.pts[0][0] - 60 - cx, sea + 14); C.quadraticCurveTo(far.pts[0][0] - 20 - cx, far.pts[0][1], far.pts[0][0] + 40 - cx, far.pts[0][1]);
    for (const [x, y] of far.pts.slice(1)) C.lineTo(x - cx, y);
    C.lineTo(far.pts[far.pts.length - 1][0] - cx, sea + 14); C.fill();
    C.strokeStyle = S.rain ? '#4c8a55' : '#5daa45'; C.lineWidth = 12; C.lineCap = 'round'; C.beginPath(); C.moveTo(far.pts[0][0] + 40 - cx, far.pts[0][1]); for (const [x, y] of far.pts.slice(1, -1)) C.lineTo(x - cx, y); C.stroke(); C.lineCap = 'butt';
    belfry(C, W.doors.t_bell - cx, groundAt(W.doors.t_bell, W), S);
    const px = W.doors.t_port - cx;
    C.fillStyle = '#8a6a44'; C.fillRect(px + 10, 560, 150, 12); for (const o of [14, 74, 134]) C.fillRect(px + o, 560, 8, sea - 548);
    boat(C, px + 120, sea, -1);
  }
  for (const [id, x] of Object.entries(W.shells)) if (!S.taken[id]) shell(C, x - cx, groundAt(x, W), t, S.calm);
  for (const [id, p] of Object.entries(W.sky)) if (!S.taken[id]) { ell(C, p.x - cx, p.y - 90, 44, 44, 'rgba(255,248,200,.35)'); shell(C, p.x - cx, p.y - 76 + (S.calm ? 0 : Math.sin(t * 2) * 6), t, S.calm); }
  for (const b of boltsAt(W, t)) if (!S.clear && b.x - cx > -140 && b.x - cx < VW + 140) bolt(C, b.x - cx, b.y, t, S.calm);
  // 아이
  const P = S.P;
  const ax = P.x - cx;
  const ks = S.kidScale;
  C.save(); C.translate(ax, P.y); C.scale(ks, ks);
  if (P.st === 'carry') kid(C, 0, 0, 'stand', 0, 0, S.pal, S.rain);
  else if (P.st === 'glide') kid(C, 0, 0, 'glide', Math.max(-0.25, Math.min(0.25, P.vx / 900)) + (P.zap > 1.4 && !S.calm ? Math.sin(t * 40) * 0.12 : 0), P.ph, S.pal, S.rain);
  else kid(C, 0, 0, Math.abs(P.vx) > 1 ? 'walk' : 'stand', 0, P.ph, S.pal, S.rain);
  C.restore();
  if (P.st === 'carry' && S.rescue) mon(C, S.rescue, ax, P.y + 26, 112, false);
  moon(C, ax + 40, P.y - 92, S.st, S.stMax, S.show);
  dots(C, S.parts, cx, 0);
  rain(C, S.rain, t, S.calm);
  if (S.gust) gustLines(C, S.gust, t, S.calm);
}
