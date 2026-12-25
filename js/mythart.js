// 🔮 낚시터 신비한 생물 그림 (v484 · 시안 「추천대로」) — img/myth/*.webp 한 장을 세로로 잘라 꼬리 쪽일수록 크게 물결치게 그린다
// 그림은 만날 때만 읽는다(원래 색 · 물속 색 · 그림자 세 장 — 놓아주면 버림) · 머리는 모두 왼쪽 · 좌표는 fishart의 1024×600
import { SCENE_W, WATER_Y, bottomY } from './fishart.js';

/** 장면에서의 길이 L · 입 자리 mouth [길이 몫, 높이 몫](낚싯줄이 닿는 곳) · 물 위로 올라왔을 때 더 잠기는 만큼 rise */
export const MYTH_LOOK = {
  nessie: { L: 410, mouth: [0.03, 0.2], rise: 2 },
  spino: { L: 520, mouth: [0.02, 0.5], rise: -20 },
  sinji: { L: 330, mouth: [0.05, 0.4], rise: 10 },
  megal: { L: 720, mouth: [0.05, 0.6], rise: 40 },
};
export function mythUrl(id) {
  return `./img/myth/${id}.webp`;
}
function dyed(img, col) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || img.width;
  c.height = img.naturalHeight || img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = col;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}
/** 그림 읽기 → { id, img, wet, dark, L, H } · 못 읽거나 늦으면(waitMs) null — 그림 없이 만나지 않게(부르는 쪽이 보통 물고기로) */
export function loadMyth(id, waitMs = 4000) {
  const lk = Object.prototype.hasOwnProperty.call(MYTH_LOOK, id) ? MYTH_LOOK[id] : null;
  if (!lk) return Promise.resolve(null);
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve(null), waitMs);
    const img = new Image();
    img.onload = () => {
      clearTimeout(t);
      try {
        const wet = dyed(img, 'rgba(12,70,84,.34)');
        resolve({ id, img, wet, dark: dyed(img, '#03141c'), L: lk.L, H: (lk.L * wet.height) / wet.width });
      } catch { resolve(null); }
    };
    img.onerror = () => { clearTimeout(t); resolve(null); };
    img.src = mythUrl(id);
  });
}
/** 헤엄 — now = 시각(ms) · amp 몸짓 크기 · lite면 조각을 줄임 · still이면 멈춘 그림 */
function swim(g, im, x, y, a, now, { amp = 1, lite = false, still = false } = {}) {
  const n = lite ? 18 : 44;
  const iw = im.naturalWidth || im.width;
  const ih = im.naturalHeight || im.height;
  const sw = iw / n;
  const dw = a.L / n;
  const t = still ? 0 : now / 420;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const d = still ? 0 : Math.sin(t - u * 4.2) * a.L * 0.026 * amp * u * u;
    g.drawImage(im, i * sw, 0, sw, ih, x - a.L / 2 + i * dw, y - a.H / 2 + d, dw + 0.7, a.H);
  }
}
let tmp = null;
/** 비치는 그림자 — 조각이 겹친 세로줄이 안 보이게 따로 다 그린 뒤 한 번에 얹는다 */
export function drawMythShadow(g, a, x, y, now, alpha, o) {
  if (!(alpha > 0)) return;
  if (!tmp) tmp = document.createElement('canvas');
  const w = Math.ceil(a.L);
  const h = Math.ceil(a.H + 60);
  if (tmp.width !== w || tmp.height !== h) { tmp.width = w; tmp.height = h; }
  const q = tmp.getContext('2d');
  q.clearRect(0, 0, w, h);
  swim(q, a.dark, a.L / 2, h / 2, a, now, o);
  g.save();
  g.globalAlpha = Math.min(1, alpha);
  g.drawImage(tmp, x - a.L / 2, y - h / 2);
  g.restore();
}
/** 몸 — 물속은 물빛, 물 위로 나온 데는 원래 색 (x, y = 그림 한가운데) */
export function drawMyth(g, a, x, y, now, o = {}) {
  const x0 = x - a.L / 2 - 4;
  g.save();
  g.beginPath(); g.rect(x0, WATER_Y, a.L + 8, 600); g.clip();
  swim(g, a.wet, x, y, a, now, o);
  g.restore();
  if (y - a.H / 2 - 14 < WATER_Y) {
    g.save();
    g.beginPath(); g.rect(x0, -60, a.L + 8, WATER_Y + 60); g.clip();
    swim(g, a.img, x, y, a, now, o);
    g.restore();
  }
}
/** 몸이 물낯을 가르는 흰 물결 */
export function drawMythFoam(g, a, x, now, still) {
  g.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.ellipse(x - a.L * 0.36 + i * a.L * 0.09, WATER_Y + 2 + (still ? 0 : Math.sin(now / 260 + i) * 2), 26, 3, 0, 0, Math.PI * 2);
    g.fill();
  }
}
/** 물빛이 이상해요 — 물이 어두워지고 깊은 데가 은은히 빛남 (k 0~1 · y1 = 화면 맨 아래 — 폰 세로에서 땅에 띠가 안 생기게) · lite면 어두워지기만 */
export function drawOmen(g, fx, k, now, x0, x1, y1, { lite = false, still = false } = {}) {
  const a = Math.max(0, Math.min(1, k));
  g.fillStyle = `rgba(3,20,38,${(0.36 * a).toFixed(3)})`;
  g.fillRect(x0, WATER_Y, x1 - x0, y1 - WATER_Y);
  if (lite) return;
  const gr = g.createRadialGradient(fx, 470, 20, fx, 470, 460);
  gr.addColorStop(0, `rgba(110,240,205,${((0.42 + (still ? 0 : Math.sin(now / 500) * 0.08)) * a).toFixed(3)})`);
  gr.addColorStop(1, 'rgba(110,240,205,0)');
  g.fillStyle = gr;
  g.fillRect(x0, WATER_Y, x1 - x0, y1 - WATER_Y);
}
/** 물속에 머무는 높이(그림 한가운데) — 바닥을 뚫지 않게 */
export function mythDeepY(a, x) {
  return Math.min(420, bottomY(Math.max(0, Math.min(SCENE_W, x))) - a.H / 2 - 4);
}
/** 입 자리 → 그림 한가운데 (바닥 위로 고침) */
export function mythFromMouth(a, mx, my) {
  const m = MYTH_LOOK[a.id].mouth;
  const x = mx + a.L * (0.5 - m[0]);
  const y = Math.min(my + a.H * (0.5 - m[1]), bottomY(Math.max(0, Math.min(SCENE_W, x))) - a.H / 2 - 4);
  return { x, y };
}
/** 그림 한가운데 → 입 자리 */
export function mythMouth(a, x, y) {
  const m = MYTH_LOOK[a.id].mouth;
  return { x: x + a.L * (m[0] - 0.5), y: y + a.H * (m[1] - 0.5) };
}
/** 물 위로 다 올라왔을 때 그림 한가운데 높이 */
export function mythTopY(a) {
  return WATER_Y + a.H * 0.12 + MYTH_LOOK[a.id].rise;
}
/** 📸 결과 카드 사진 — w×h 칸 가득 · meters(진짜 몸길이 m)와 me(낚시꾼 그림)가 있으면 키 1.4m로 나란히 세운다 */
export function drawMythPhoto(cv, img, { me = null, meters = 0, tall = 1.4 } = {}) {
  const W = cv.width;
  const H = cv.height;
  const g = cv.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#bfe3e4');
  sky.addColorStop(1, '#4f9aa6');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const k = Math.min((W * 0.94) / iw, (H * 0.94) / ih);
  const w = iw * k;
  g.drawImage(img, (W - w) / 2, (H - ih * k) / 2, w, ih * k);
  if (me && meters > 0) {
    const mh = (w / meters) * tall;
    const mw = (mh * me.width) / me.height;
    g.drawImage(me, W * 0.03, H * 0.97 - mh, mw, mh);
  }
}
