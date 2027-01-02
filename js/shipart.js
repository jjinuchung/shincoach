// 🚢 배·조선소 그림 (v498) — 캔버스 2D에 직접 그린다 · 규칙은 fishing.js(배 단계)·shipyard.js(공사), 화면은 yardview.js
// 배는 부품 차례로 그린다 — 배 밑(y 0)에서 위로 · x 0이 가운데 · 뱃머리는 오른쪽 · 물에 뜨면 y -DRAFT까지 잠긴다
// ★ fishart.js의 drawBoat(작은 낚싯배)만 쓴다
import { drawBoat } from './fishart.js';

export const YARD_W = 800;
export const YARD_H = 450;
/** 물에 잠기는 깊이 (배 그림 좌표) */
const DRAFT = 30;
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** 창 한 줄 */
function windows(ctx, x0, x1, y, w, h, gap, col = '#8fc3dd') {
  ctx.fillStyle = col;
  for (let x = x0; x + w <= x1; x += w + gap) ctx.fillRect(x, y, w, h);
}
/** 난간 */
function rail(ctx, x0, x1, y, h = 9, col = '#98a4ab') {
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x0, y - h); ctx.lineTo(x1, y - h); ctx.moveTo(x0, y - h / 2); ctx.lineTo(x1, y - h / 2);
  for (let x = x0; x <= x1; x += 16) { ctx.moveTo(x, y); ctx.lineTo(x, y - h); }
  ctx.stroke();
}
/** 프로펠러와 키 — 배 뒤 물속 */
function screw(ctx, x, y) {
  ctx.fillStyle = '#3c4650';
  ctx.fillRect(x - 20, y - 22, 9, 36);
  ctx.fillStyle = '#b98a3a';
  for (const a of [0.2, 1.77, 3.34, 4.91]) { ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 8, 4, a, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#8a6426';
  ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill();
}
/** 뱃전 한 덩어리 — 위는 hull, 물에 잠기는 곳은 keel */
function hullPart(ctx, p, hull, keel, stripe, top) {
  ctx.save();
  ctx.clip(p);
  ctx.fillStyle = hull;
  ctx.fillRect(-300, -140, 600, 140);
  ctx.fillStyle = keel;
  ctx.fillRect(-300, -DRAFT, 600, DRAFT + 2);
  ctx.fillStyle = stripe;
  ctx.fillRect(-300, top + 12, 600, 6);
  ctx.restore();
}

const TOUR = [
  {
    ko: '배의 몸통', box: [-250, -96, 262, 0],
    draw(ctx) {
      screw(ctx, -232, -14);
      const p = new Path2D();
      p.moveTo(-246, -76); p.lineTo(176, -76); p.quadraticCurveTo(224, -78, 262, -98); p.quadraticCurveTo(244, -50, 222, -28); p.quadraticCurveTo(206, -4, 170, 0); p.lineTo(-206, 0); p.quadraticCurveTo(-216, -26, -240, -32); p.closePath();
      hullPart(ctx, p, '#f5f7f6', '#2a7a9c', '#1f7fb0', -76);
      ctx.fillStyle = '#7fb4ce';
      for (let x = -214; x < 170; x += 24) { ctx.beginPath(); ctx.arc(x, -46, 4.5, 0, TAU); ctx.fill(); }
      rail(ctx, 182, 246, -84);
    },
  },
  {
    ko: '1층과 2층 객실', box: [-226, -158, 160, -76],
    draw(ctx) {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-224, -116, 380, 40);
      ctx.fillStyle = '#f0f4f6'; ctx.fillRect(-206, -154, 322, 36);
      ctx.fillStyle = '#1f7fb0'; ctx.fillRect(-230, -119, 394, 5); ctx.fillRect(-212, -158, 336, 5);
      windows(ctx, -214, 150, -106, 18, 18, 10);
      windows(ctx, -196, 112, -145, 18, 16, 10);
      rail(ctx, 120, 160, -119);
    },
  },
  {
    ko: '조타실과 굴뚝', box: [-170, -236, 118, -158],
    draw(ctx) {
      // 조타실 (앞이 기운 창)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(34, -158); ctx.lineTo(34, -190); ctx.lineTo(92, -190); ctx.lineTo(108, -158); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3c6f8c';
      ctx.beginPath(); ctx.moveTo(44, -168); ctx.lineTo(44, -184); ctx.lineTo(90, -184); ctx.lineTo(98, -168); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1f7fb0'; ctx.fillRect(28, -195, 70, 6);
      // 굴뚝
      ctx.fillStyle = '#1f7fb0'; ctx.beginPath(); ctx.moveTo(-96, -158); ctx.lineTo(-88, -212); ctx.lineTo(-48, -212); ctx.lineTo(-44, -158); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-93, -196, 47, 10);
      ctx.fillStyle = '#2b3a46'; ctx.fillRect(-90, -216, 44, 6);
      // 갑판 의자 · 난간 · 돛대와 깃발
      rail(ctx, -206, -104, -158); rail(ctx, -38, 28, -158);
      ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(62, -195); ctx.lineTo(62, -234); ctx.stroke();
      ctx.fillStyle = '#e2574c'; ctx.beginPath(); ctx.moveTo(62, -234); ctx.lineTo(38, -228); ctx.lineTo(62, -221); ctx.closePath(); ctx.fill();
    },
  },
];
const BOX_C = ['#c8553d', '#2f7f6d', '#3d6ea8', '#d9a13b', '#7a4f8c', '#5f6e7c'];
const CARGO = [
  {
    ko: '배 뒷부분과 프로펠러', box: [-262, -82, 4, 0],
    draw(ctx) {
      screw(ctx, -240, -14);
      const p = new Path2D();
      p.moveTo(-262, -82); p.lineTo(2, -82); p.lineTo(2, 0); p.lineTo(-212, 0); p.quadraticCurveTo(-224, -28, -252, -34); p.closePath();
      hullPart(ctx, p, '#26405e', '#a8453c', '#d9dee2', -82);
    },
  },
  {
    ko: '배 앞부분과 뱃머리', box: [0, -106, 272, 0],
    draw(ctx) {
      const p = new Path2D();
      // 물속 둥근 뱃머리(구상선수)까지
      p.moveTo(0, -82); p.lineTo(206, -82); p.quadraticCurveTo(244, -84, 272, -106); p.quadraticCurveTo(252, -60, 236, -30); p.quadraticCurveTo(262, -26, 262, -14); p.quadraticCurveTo(258, 0, 226, 0); p.lineTo(0, 0); p.closePath();
      hullPart(ctx, p, '#26405e', '#a8453c', '#d9dee2', -82);
      ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(1, -82); ctx.lineTo(1, 0); ctx.stroke(); // 이어 붙인 자리
      ctx.strokeStyle = '#c9cfd4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(232, -66, 4, 0, TAU); ctx.moveTo(232, -62); ctx.lineTo(232, -50); ctx.moveTo(224, -54); ctx.quadraticCurveTo(232, -46, 240, -54); ctx.stroke(); // 닻
      rail(ctx, 212, 256, -90, 9, '#c9cfd4');
    },
  },
  {
    ko: '조타실 건물', box: [-236, -226, -150, -82],
    draw(ctx) {
      ctx.fillStyle = '#f3f5f4'; ctx.fillRect(-214, -188, 50, 106);
      for (let i = 0; i < 4; i++) windows(ctx, -208, -168, -178 + i * 23, 9, 11, 5, '#6f9ab4');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-224, -206, 70, 20);
      ctx.fillStyle = '#2f5f7c'; ctx.fillRect(-220, -202, 62, 10);
      ctx.fillStyle = '#d4603f'; ctx.fillRect(-240, -168, 20, 86); ctx.fillStyle = '#26323c'; ctx.fillRect(-242, -172, 24, 6);
      ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-189, -206); ctx.lineTo(-189, -226); ctx.moveTo(-200, -218); ctx.lineTo(-178, -218); ctx.stroke();
    },
  },
  {
    ko: '갑판에 실을 컨테이너', box: [-144, -160, 204, -82],
    draw(ctx) {
      const W = 42;
      for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) {
        if (row === 2 && (i === 0 || i > 5)) continue;
        const x = -142 + i * (W + 1.5);
        const y = -82 - (row + 1) * 25.5;
        ctx.fillStyle = BOX_C[(i * 2 + row * 3 + (i >> 2)) % BOX_C.length];
        ctx.fillRect(x, y, W, 24.5);
        ctx.fillStyle = 'rgba(0,0,0,.14)';
        for (let k = 4; k < W - 3; k += 6) ctx.fillRect(x + k, y + 3, 2, 19);
        ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x, y, W, 2.5);
      }
    },
  },
];
/** 배마다 부품 (차례 = 공사 차례 · fishing.SHIPS의 works와 같은 수) */
export const SHIP_PARTS = { tour: TOUR, cargo: CARGO };
/** 부품 이름 */
export function partName(key, i) {
  const l = SHIP_PARTS[key];
  return l && l[i] ? l[i].ko : '';
}
/** 배 그리기 — x·y = 배 밑 가운데 · n = 붙은 부품 수(없으면 모두) */
export function drawShip(ctx, key, x, y, s = 1, n = Infinity) {
  const l = SHIP_PARTS[key];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (!l) drawBoat(ctx, 74, -6, 1); // 작은 낚싯배 (앞이 오른쪽 · 가운데 맞춤)
  else for (let i = 0; i < Math.min(l.length, n); i++) l[i].draw(ctx);
  ctx.restore();
}
/** 물에 뜬 배 — wy = 물 높이 · 잠긴 곳은 물빛에 흐리게 */
export function drawAfloat(ctx, key, x, wy, s = 1) {
  if (!SHIP_PARTS[key]) { drawBoat(ctx, x + 74 * s, wy, s); return; }
  const y = wy + DRAFT * s;
  for (const [top, h, a] of [[wy - 400 * s, 400 * s, 1], [wy, 60 * s, 0.4]]) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 320 * s, top, 640 * s, h); ctx.clip();
    ctx.globalAlpha *= a;
    drawShip(ctx, key, x, y, s);
    ctx.restore();
  }
}

// ───────────── 조선소 장면 ─────────────
const DOCK = { x0: 84, x1: 716, top: 322, floor: 416 }; // 배를 만드는 웅덩이(도크)
const SHIP_X = 400;
const BEAM_Y = 52;
/** 하늘·바다·땅·도크 — 안 움직이는 것 (한 장에 그려 두고 붙인다) */
export function paintYard(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 250);
  g.addColorStop(0, '#8ec5e6'); g.addColorStop(1, '#e8f1ee');
  ctx.fillStyle = g; ctx.fillRect(0, 0, YARD_W, 250);
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (const [x, y, r] of [[150, 90, 1], [610, 66, 1.2], [430, 120, 0.7]]) for (const [dx, dy, a, b] of [[0, 0, 40, 13], [-20, -8, 20, 13], [14, -12, 24, 15]]) { ctx.beginPath(); ctx.ellipse(x + dx * r, y + dy * r, a * r, b * r, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#9fb3b6';
  ctx.beginPath(); ctx.moveTo(0, 252); ctx.bezierCurveTo(60, 214, 150, 226, 230, 252); ctx.closePath(); ctx.fill();
  const w = ctx.createLinearGradient(0, 250, 0, 312);
  w.addColorStop(0, '#7db4cf'); w.addColorStop(1, '#3f86ae');
  ctx.fillStyle = w; ctx.fillRect(0, 250, YARD_W, 62);
  // 땅 · 도크
  ctx.fillStyle = '#c4beb0'; ctx.fillRect(0, 306, YARD_W, YARD_H - 306);
  ctx.fillStyle = '#b3ac9d'; ctx.fillRect(0, 306, YARD_W, 5);
  ctx.fillStyle = '#8d877a'; ctx.fillRect(DOCK.x0, DOCK.top, DOCK.x1 - DOCK.x0, DOCK.floor - DOCK.top + 14);
  const d = ctx.createLinearGradient(0, DOCK.top, 0, DOCK.floor);
  d.addColorStop(0, '#6d685e'); d.addColorStop(1, '#8a8477');
  ctx.fillStyle = d; ctx.fillRect(DOCK.x0 + 8, DOCK.top, DOCK.x1 - DOCK.x0 - 16, DOCK.floor - DOCK.top);
  ctx.fillStyle = '#a59e8f'; ctx.fillRect(DOCK.x0 + 8, DOCK.floor, DOCK.x1 - DOCK.x0 - 16, 8);
  ctx.strokeStyle = 'rgba(40,36,30,.25)'; ctx.lineWidth = 1.5;
  for (const y of [DOCK.top + 24, DOCK.top + 48, DOCK.top + 72]) { ctx.beginPath(); ctx.moveTo(DOCK.x0 + 8, y); ctx.lineTo(DOCK.x1 - 8, y); ctx.stroke(); }
  // 노랑·검정 안전 줄
  for (let x = 0; x < YARD_W; x += 24) { ctx.fillStyle = (x / 24) % 2 ? '#3a3a38' : '#f0c03a'; if (x + 24 <= DOCK.x0 || x >= DOCK.x1) ctx.fillRect(x, 314, 24, 5); }
}
/** 커다란 문처럼 생긴 크레인(골리앗 크레인) — tx 갈고리 자리 · hy 갈고리 높이 · w 매단 것의 폭 */
function gantry(ctx, tx, hy, w) {
  ctx.fillStyle = '#e0872e';
  for (const [x, k] of [[34, 1], [766, -1]]) {
    ctx.beginPath(); ctx.moveTo(x - 13 * k, BEAM_Y + 10); ctx.lineTo(x + 9 * k, BEAM_Y + 10); ctx.lineTo(x + 15 * k, 410); ctx.lineTo(x + 3 * k, 410); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 24, 408, 48, 9);
  }
  ctx.fillRect(6, BEAM_Y - 8, YARD_W - 12, 20);
  ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.fillRect(6, BEAM_Y + 7, YARD_W - 12, 5);
  ctx.strokeStyle = 'rgba(120,60,10,.35)'; ctx.lineWidth = 2;
  for (let x = 20; x < YARD_W - 20; x += 26) { ctx.beginPath(); ctx.moveTo(x, BEAM_Y + 6); ctx.lineTo(x + 13, BEAM_Y - 6); ctx.lineTo(x + 26, BEAM_Y + 6); ctx.stroke(); }
  ctx.fillStyle = '#3e4a54'; ctx.fillRect(tx - 24, BEAM_Y + 8, 48, 14);
  if (hy === null) { ctx.strokeStyle = '#4a545c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, BEAM_Y + 22); ctx.lineTo(tx, BEAM_Y + 48); ctx.stroke(); ctx.beginPath(); ctx.arc(tx, BEAM_Y + 54, 6, -1.2, 3.4); ctx.stroke(); return; }
  const half = Math.max(20, w * 0.36);
  ctx.strokeStyle = '#4a545c'; ctx.lineWidth = 2;
  const ky = Math.max(BEAM_Y + 30, hy - 34);
  ctx.beginPath();
  for (const dx of [-12, 12]) { ctx.moveTo(tx + dx, BEAM_Y + 22); ctx.lineTo(tx + dx * 0.5, ky); }
  ctx.moveTo(tx, ky); ctx.lineTo(tx - half, hy); ctx.moveTo(tx, ky); ctx.lineTo(tx + half, hy);
  ctx.stroke();
  ctx.fillStyle = '#e0b02e'; ctx.fillRect(tx - 12, ky - 5, 24, 9);
}
/**
 * 조선소 움직이는 것 — paintYard를 붙인 뒤에 그린다
 * @param {{ key:string, part:number, k:number, now:string, launch?:number, spark?:number, calm?:boolean }} st
 *   key 만드는 배('' = 다 만듦) · part 매단 부품 · k 내려온 만큼 0~1 · now 지금 타는 배(먼바다에 작게) · launch 진수식 0~1(없으면 음수) · spark 마지막으로 내려온 뒤 지난 ms · calm 움직임 줄이기
 */
export function drawYard(ctx, t, st) {
  const sway = st.calm ? 0 : Math.sin(t * 1.2);
  const launch = Number.isFinite(st.launch) ? st.launch : -1;
  // 물결 · 지금 타는 배
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 12; i++) { const x = ((i * 79 + (st.calm ? 0 : t * 7)) % 860) - 30; const y = 262 + (i % 4) * 11; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y - 3, x + 24, y); ctx.stroke(); }
  drawAfloat(ctx, st.now, st.now === 'skiff' ? 640 : 646, 284 + sway * 1.2, st.now === 'skiff' ? 0.5 : 0.36);
  if (!st.key) { gantry(ctx, 400, null, 0); crew(ctx, t, st.calm); return; }
  const parts = SHIP_PARTS[st.key];
  const fill = launch < 0 ? 0 : clamp(launch / 0.55, 0, 1); // 도크에 물이 차오른다
  const wy = DOCK.floor - 82 * fill;
  const lift = Math.max(0, 82 * fill - DRAFT);
  const sy = DOCK.floor - 6 * (1 - Math.min(1, fill * 3)) - lift + (lift > 0 ? sway * 1.5 : 0);
  // 배 밑 받침
  ctx.fillStyle = '#6b5136';
  if (fill < 0.05) for (let x = 200; x <= 600; x += 50) ctx.fillRect(x - 9, DOCK.floor - 6, 18, 8);
  if (launch < 0) { // 아직 안 붙은 부품은 설계도처럼 옅게
    ctx.save(); ctx.globalAlpha = 0.13; ctx.translate(SHIP_X, sy); for (let i = st.part; i < parts.length; i++) parts[i].draw(ctx); ctx.restore();
  }
  drawShip(ctx, st.key, SHIP_X, sy, 1, launch < 0 ? st.part : parts.length);
  if (launch < 0) {
    const p = parts[st.part];
    const [bx0, by0, bx1] = p.box;
    const from = Math.min(0, BEAM_Y + 66 - (sy + by0)); // 크레인 바로 밑까지 올린 높이
    const k = clamp(st.k, 0, 1);
    const dy = from * (1 - k);
    const dx = k < 1 ? sway * 2 * (1 - k) : 0;
    ctx.save(); ctx.translate(SHIP_X + dx, sy + dy); p.draw(ctx); ctx.restore();
    gantry(ctx, SHIP_X + (bx0 + bx1) / 2, sy + by0 + dy, bx1 - bx0);
    // 붙이는 불꽃 — 한 칸 내려올 때마다 잠깐
    if (!st.calm && Number.isFinite(st.spark) && st.spark < 900) {
      const a = 1 - st.spark / 900;
      for (let i = 0; i < 16; i++) { const r = (st.spark / 900) * (20 + (i * 17) % 34); const an = -0.2 - ((i * 37) % 100) / 100 * 2.7; const px = SHIP_X + lerp(bx0, bx1, ((i * 29) % 100) / 100); ctx.fillStyle = i % 2 ? `rgba(255,214,90,${a})` : `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(px + Math.cos(an) * r, sy + p.box[3] + Math.sin(an) * r, 2.2, 0, TAU); ctx.fill(); }
    }
  } else {
    // 진수식 — 물 · 줄에 매단 깃발 · 색종이
    ctx.fillStyle = 'rgba(63,134,174,.62)'; ctx.fillRect(DOCK.x0 + 8, wy, DOCK.x1 - DOCK.x0 - 16, DOCK.floor + 8 - wy);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let x = DOCK.x0 + 14; x < DOCK.x1 - 30; x += 38) { ctx.beginPath(); ctx.ellipse(x + 12 + sway * 4, wy + 1, 13, 2.2, 0, 0, TAU); ctx.fill(); }
    gantry(ctx, 400, null, 0);
    const F = ['#e2574c', '#f0c03a', '#3d8fc8', '#4fae6a', '#b06ac0'];
    const a = clamp((launch - 0.4) / 0.2, 0, 1);
    ctx.globalAlpha = a;
    const [hx, hy] = [SHIP_X + (st.key === 'tour' ? 62 : -189), sy - (st.key === 'tour' ? 234 : 226)];
    for (const [ex, ey] of [[SHIP_X - 244, sy - 84], [SHIP_X + 262, sy - 104]]) {
      ctx.strokeStyle = '#6a6a6a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + ex) / 2, (hy + ey) / 2 + 22, ex, ey); ctx.stroke();
      const n = Math.max(3, Math.round(Math.abs(ex - hx) / 24));
      for (let i = 1; i < n; i++) { const q = i / n; const x = (1 - q) ** 2 * hx + 2 * q * (1 - q) * ((hx + ex) / 2) + q * q * ex; const y = (1 - q) ** 2 * hy + 2 * q * (1 - q) * ((hy + ey) / 2 + 22) + q * q * ey; ctx.fillStyle = F[i % F.length]; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 12); ctx.closePath(); ctx.fill(); }
    }
    if (!st.calm) for (let i = 0; i < 70; i++) { const y = ((i * 53 + t * (46 + (i % 5) * 12)) % 330); const x = (i * 97) % YARD_W + Math.sin(t * 2 + i) * 10; ctx.fillStyle = F[i % F.length]; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); }
    ctx.globalAlpha = 1;
  }
  crew(ctx, t, st.calm);
}
/** 일꾼 둘 */
function crew(ctx, t, calm) {
  for (const [x, c, ph] of [[62, '#3d6ea8', 0], [742, '#4f8a5a', 1.6]]) {
    const b = calm ? 0 : Math.abs(Math.sin(t * 2 + ph)) * 2;
    const y = 424 - b;
    ctx.fillStyle = '#4a4a4e'; ctx.fillRect(x - 6, y, 5, 14 + b); ctx.fillRect(x + 1, y, 5, 14 + b);
    ctx.fillStyle = c; ctx.fillRect(x - 8, y - 20, 16, 21);
    ctx.fillStyle = '#f4d63c'; ctx.fillRect(x - 8, y - 12, 16, 3);
    ctx.fillStyle = '#f2cfa6'; ctx.beginPath(); ctx.arc(x, y - 27, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f0b72a'; ctx.beginPath(); ctx.arc(x, y - 29, 8, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 10, y - 30, 20, 3);
  }
}
