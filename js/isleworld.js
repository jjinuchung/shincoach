// 🏝️ 섬 탐험 세계·움직임 (v456 · 순수 — 화면 없음, node 시험이 그대로 돈다)
// 좌표는 태블릿 화면 크기 1333×761 기준. 그림은 isleview.js가 이 자료를 읽어 그린다.
//  · 걷기(옆에서 보기): 땅 위를 누른 쪽으로 걷는다 · 높은 절벽 앞에서 막힘(→ 오르기 화면) · 땅 끝에서 떨어지면 🪁 방패연
//  · 날기: 누른 쪽으로(멀수록 빠름 · 너무 빠르면 더 빨리 내려감) · 🔥 바람 기둥에 들어가면 꼭대기까지 붙잡아 올림 · 바다에 닿으면 파트너가 뛰어내린 곳으로
//  · 오르기(앞에서 보기): 누른 쪽으로 오름 · 기력은 움직일 때만 줄고 바위 턱에서 참 · 다 줄면 아래 바위 턱까지 주르륵 · 🌿 덩굴은 덜 힘듦
// v483 🌀 태풍 섬 — 섬마다 땅 자료가 따로(WORLDS) · 상태 P.isle('w' 바람 섬 | 't' 태풍 섬)이 어느 땅인지 안다 · 돌풍(gustAt) · 저절로 도는 회오리(cols)
// 숫자는 시안 그대로(아버님 「기력 양 — 시안대로 시작하고 진우가 해 본 뒤 고치기」)

export const VW = 1333;
export const VH = 761;

/** 기력 — 오르기 1초(위로·옆으로·아래로·덩굴) · 바위 턱에서 1초에 참 · 날기 1초 · 땅에서 1초에 참 */
export const ST_COST = { up: 12, side: 8, down: 5, vine: 4.5, rest: 40, glide: 3, ground: 35 };
export const SPEED = { climb: 95, vine: 140, walk: 170, slide: 420 };
/**
 * 비 오는 날 바위에서 미끄러짐 — 살짝(px) · 간격(초) · 기력은 안 깎는다
 * (v457 고침 — v456은 46px·기력 −6·2.4~4.8초라 비 오는 날 바위 턱 A→B를 곧장 못 올라 절벽이 막혔다 · 12-18이 비 오는 날)
 */
export const RAIN_SLIP = { px: 18, every: [3.5, 6] };

// ───────────── 걷기·날기 (옆에서) ─────────────
/**
 * 바람 섬 — 땅 셋(해변·절벽 위 들판 / 모닥불 바위 / 등대 땅) · 사이는 바다
 * pts = 땅 윗면 꺾은선(같은 x 두 점 = 수직 절벽) · 절벽은 x 1300(아래 565 → 위 250)
 */
export const WALK = {
  W: 6300,
  sea: 700,
  lands: [
    { id: 'main', pts: [[0, 610], [420, 600], [700, 585], [1000, 565], [1300, 565], [1300, 250], [2300, 250]] },
    { id: 'rock', pts: [[3190, 590], [3370, 590]] },
    { id: 'far', pts: [[4110, 560], [4500, 560], [4760, 540], [5240, 540], [5500, 560], [6300, 560]] },
  ],
  cliff: { x: 1300, low: 565, high: 250 },
  fire: 3250,
  col: { x1: 3195, x2: 3305 },
  cap: 240,
  kid: 0.72,
  /** 자리 — x · 닿으면 지도에 칠하고 이어 하기 자리가 된다 */
  spots: { w_beach: 300, w_cave1: 1000, w_cliff: 1220, w_top: 1400, w_cave2: 1900, w_rock: 3280, w_light: 4800, w_cave3: 5650, w_dock: 6150 },
  /** 문 — 이 앞에 서면 들어가기 단추 */
  doors: { w_cave1: 1000, w_cave2: 1900, w_light: 4800, w_cave3: 5650, w_dock: 6150 },
  /** 땅 위 반짝 조개 */
  shells: { w_beach: 520, w_rock: 3345 },
};
/**
 * 🌀 태풍 섬 (v483) — 땅 넷(나루터 해변·절벽 위 / 바위섬 둘 / 종탑 땅) · 절벽은 x 1800(아래 560 → 위 230)
 * 바위섬마다 저절로 도는 회오리(움직인다 — 다가올 때 뛰어올라야 함) · giant = 바위인 줄 알았던 돌탑 괴물이 막는 자리
 */
export const WALK_T = {
  W: 7000,
  sea: 700,
  lands: [
    { id: 'main', pts: [[0, 600], [500, 592], [900, 575], [1300, 560], [1800, 560], [1800, 230], [2700, 230]] },
    { id: 'rock', pts: [[3480, 590], [3800, 590]] },
    { id: 'rock2', pts: [[4420, 585], [4740, 585]] },
    { id: 'far', pts: [[5480, 560], [5800, 555], [6000, 540], [6400, 540], [6600, 560], [7000, 560]] },
  ],
  cliff: { x: 1800, low: 560, high: 230 },
  fire: null,
  cols: [{ x: 3640, amp: 90, half: 60, sp: 0.55, ph: 0 }, { x: 4580, amp: 90, half: 60, sp: 0.7, ph: 1.5 }],
  /** ⛈️ 번개 구름 — 위아래로 오르내림 · 닿으면 아래로 툭(기력 조금) — 때를 보고 지나간다 */
  bolts: [{ x: 4060, y: 330, amp: 125, sp: 1.1, ph: 0 }, { x: 5060, y: 360, amp: 135, sp: 1.3, ph: 2 }],
  cap: 220,
  kid: 0.72,
  spots: { t_dock: 180, t_cave1: 800, t_giant: 1120, t_cliff: 1700, t_top: 1920, t_cave2: 2280, t_rock: 3560, t_rock2: 4500, t_bell: 6200, t_port: 6800 },
  doors: { t_dock: 180, t_cave1: 800, t_cave2: 2280, t_bell: 6200, t_port: 6800 },
  shells: { t_beach: 480 },
  /** 하늘에 뜬 반짝 조개 — 날다가 닿으면(발 자리 x·y · NEAR.sky) */
  sky: { t_isle: { x: 4270, y: 410 } },
  /** 돌탑 괴물 — 자리 · 이보다 가까이 가면 벌떡(wake) · 비켜 주기 전에는 여기까지만(block) */
  giant: { x: 1390, wake: 1230, block: 1260 },
  /** 그냥 바위 더미(괴물과 똑같이 생긴 — 어느 것이 일어날지 모르게) */
  piles: [620, 1010, 1630],
};
/** 문·조개·자리에 닿는 거리 */
export const NEAR = { door: 60, shell: 46, spot: 70, sky: 85 };

/** 섬 id('w' | 't') → 땅 자료 (모르면 바람 섬) */
export const walkOf = (isle) => (isle === 't' ? WALK_T : WALK);
/** 자리 id('w_dock' · 't_bell' …) → 섬 id */
export const isleIdOf = (spot) => (String(spot || '').startsWith('t_') ? 't' : 'w');

/** 💨 돌풍 한 바퀴(초) — 잠잠 → 조짐(잎이 날림) → 붊 */
export const GUST = { cycle: 9, warn: 5.8, blow: 7 };
/** 그때의 돌풍 (순수) → { warn 조짐인가, k 세기 0~1 } — 때(t초)로만 정해져 아이가 박자를 익힐 수 있다 */
export function gustAt(t) {
  const u = ((t % GUST.cycle) + GUST.cycle) % GUST.cycle;
  if (u < GUST.warn) return { warn: false, k: 0 };
  if (u < GUST.blow) return { warn: true, k: 0 };
  return { warn: false, k: Math.min(1, (u - GUST.blow) / 0.3, (GUST.cycle - u) / 0.3) };
}
/** 돌풍의 힘 — 날 때 뒤로 미는 빠르기 · 걸을 때 앞으로 가는 몫 · 오를 때 옆·아래로 미는 빠르기와 기력 배 */
export const GUST_PUSH = { glide: 110, walk: 0.45, climbX: 70, climbY: 45, cost: 2.4 };

/**
 * 지금 서 있는 바람 기둥들 → [{ x1, x2, v }] — 바람 섬은 🔥 모닥불을 켜야(ctx.fire) 하나 · 태풍 섬은 회오리 둘이 늘(ctx.t로 좌우로 움직임)
 * v = 기둥이 움직이는 빠르기(안에 든 아이를 함께 데려간다)
 */
export function colsAt(W, ctx) {
  if (!W.cols) return ctx.fire ? [{ x1: W.col.x1, x2: W.col.x2, v: 0 }] : [];
  const t = ctx.t || 0;
  return W.cols.map((c) => {
    const x = c.x + Math.sin(t * c.sp + c.ph) * c.amp;
    return { x1: x - c.half, x2: x + c.half, v: Math.cos(t * c.sp + c.ph) * c.amp * c.sp };
  });
}
/** ⛈️ 지금 번개 구름 자리들 → [{ x, y }] (없는 섬은 빈 배열) */
export function boltsAt(W, t) {
  return (W.bolts || []).map((b) => ({ x: b.x, y: b.y + Math.sin((t || 0) * b.sp + b.ph) * b.amp }));
}
/** 구름에 닿는 거리(가로·세로 — 방패연과 몸까지) · 닿으면 아래로 · 뒤로 · 기력 · 다시 닿기까지(초) */
export const BOLT = { rx: 80, ry: 90, down: 240, back: 90, st: 12, wait: 2 };

/** 그 x가 든 바람 기둥 (없으면 null) */
export function colIn(W, x, ctx) {
  return colsAt(W, ctx).find((c) => x > c.x1 && x < c.x2) || null;
}

/** 그 x의 땅 높이(윗면 y) — 바다·땅 밖이면 null · 수직 절벽 x에서는 높은 쪽 */
export function groundAt(x, W = WALK) {
  for (const l of W.lands) {
    const p = l.pts;
    if (x < p[0][0] || x > p[p.length - 1][0]) continue;
    let best = null;
    for (let i = 0; i < p.length - 1; i++) {
      const [x1, y1] = p[i];
      const [x2, y2] = p[i + 1];
      if (x < x1 || x > x2) continue;
      const y = x2 === x1 ? Math.min(y1, y2) : y1 + (y2 - y1) * ((x - x1) / (x2 - x1));
      best = best === null ? y : Math.min(best, y);
    }
    return best;
  }
  return null;
}
/** 그 x가 있는 땅 id (없으면 '') */
export function landAt(x, W = WALK) {
  const l = W.lands.find((d) => x >= d.pts[0][0] && x <= d.pts[d.pts.length - 1][0]);
  return l ? l.id : '';
}

/** 걷기 장면 시작 상태 — 자리 id에 서 있음 */
export function walkStart(spot) {
  const isle = isleIdOf(spot);
  const W = walkOf(isle);
  const x = W.spots[spot] !== undefined ? W.spots[spot] : Object.values(W.spots)[0];
  const y = groundAt(x, W);
  return { sc: 'walk', isle, x, y, vx: 0, vy: 0, st: 'stand', face: 1, ph: 0, home: { x, y }, carry: null, colDone: false, wall: false };
}

/**
 * 걷기·날기 한 걸음 (순수 — P를 고친다) · s = 누른 쪽 -1~1(0 = 안 누름) · ctx = { st, stMax, fire, t 지난 초, gust 돌풍 0~1, block 못 지나가는 x, clear 태풍이 잠든 날(번개 구름 없음) }
 * → 일어난 일 { landed, splash, rescued, tired, col, zap } (화면 말에 씀)
 */
export function stepWalk(P, s, dt, ctx) {
  const ev = {};
  const W = walkOf(P.isle);
  const gust = ctx.gust || 0;
  if (s) P.face = Math.sign(s);
  if (P.st === 'carry') {
    const c = P.carry;
    c.t += dt;
    const f = Math.min(1, c.t / 2.4);
    const e = f * f * (3 - 2 * f);
    P.x = c.x0 + (P.home.x - c.x0) * e;
    P.y = c.y0 + (P.home.y - c.y0) * e - Math.sin(f * Math.PI) * 120;
    if (f >= 1) { P.st = 'stand'; P.x = P.home.x; P.y = P.home.y; P.vx = P.vy = 0; P.carry = null; ctx.st = ctx.stMax; ev.rescued = true; }
    return ev;
  }
  if (P.st === 'stand') {
    P.vx = s * SPEED.walk * (s > 0 ? 1 - (1 - GUST_PUSH.walk) * gust : 1); // 돌풍은 늘 앞에서 분다
    P.wall = false;
    let nx = Math.max(30, Math.min(W.W - 30, P.x + P.vx * dt));
    const g = groundAt(nx, W);
    if (g !== null && g < P.y - 40) { nx = P.x; P.wall = true; }
    if (ctx.block && P.x <= ctx.block && nx > ctx.block) { nx = ctx.block; P.wall = true; } // 돌탑 괴물이 막는 자리
    if (Math.abs(P.vx) > 1 && !P.wall) P.ph += dt * 10;
    P.x = nx;
    const g2 = groundAt(P.x, W);
    if (g2 === null || g2 > P.y + 60) {
      P.st = 'glide';
      P.vy = 0;
      P.vx = P.face * Math.max(120, Math.abs(P.vx));
      ev.kite = true;
    } else {
      P.y = g2;
      P.home = { x: P.x, y: P.y };
      if (ctx.st < ctx.stMax) ctx.st = Math.min(ctx.stMax, ctx.st + ST_COST.ground * dt);
    }
    return ev;
  }
  // 날기
  const tv = (s ? Math.sign(s) * (120 + 110 * Math.abs(s)) : P.face * 120) - GUST_PUSH.glide * gust;
  const col = colIn(W, P.x, ctx);
  const inColX = !!col;
  if (!inColX) P.colDone = false;
  const inCol = inColX && !P.colDone;
  if (inCol && P.y <= W.cap + 6) P.colDone = true;
  if (inCol) ev.col = true;
  P.vx += ((inCol ? (s ? tv * 0.35 : 0) + col.v : tv) - P.vx) * Math.min(1, dt * (inCol ? 6 : 3));
  const sp = Math.abs(P.vx);
  const sink = (ctx.st > 0 ? 42 : 100) + (sp > 120 ? 0.004 * (sp - 120) ** 2 : 0);
  P.vy += ((inCol ? -220 : sink) - P.vy) * Math.min(1, dt * 2.5);
  P.ph += dt * 3;
  // ⛈️ 번개 구름 — 몸 가운데(발에서 100 위)로 잰다
  P.zap = Math.max(0, (P.zap || 0) - dt);
  if (!P.zap && !ctx.clear && boltsAt(W, ctx.t).some((b) => Math.abs(P.x - b.x) < BOLT.rx && Math.abs(P.y - 100 - b.y) < BOLT.ry)) {
    P.zap = BOLT.wait;
    P.vy = BOLT.down;
    P.vx = -BOLT.back;
    ctx.st = Math.max(0, ctx.st - BOLT.st);
    ev.zap = true;
  }
  const px = P.x;
  let nx = Math.max(20, Math.min(W.W - 20, P.x + P.vx * dt));
  const ny = Math.max(W.cap, P.y + P.vy * dt);
  ctx.st = Math.max(0, ctx.st - ST_COST.glide * dt);
  if (ctx.st <= 0) ev.tired = true;
  let g = groundAt(nx, W);
  if (g !== null && ny >= g && ny - g > Math.max(14, Math.abs(P.vy) * dt + 8)) {
    // 땅 옆구리(절벽)에 부딪힘 — 앞으로 못 가고 미끄러져 내려감
    nx = px;
    P.vx = 0;
    g = groundAt(nx, W);
  }
  P.x = nx;
  P.y = ny;
  if (g !== null && P.y >= g && P.vy >= 0) {
    P.y = g;
    P.st = 'stand';
    P.vx = P.vy = 0;
    P.home = { x: P.x, y: P.y };
    ev.landed = landAt(P.x, W);
    return ev;
  }
  if (P.y >= W.sea && g === null) {
    P.st = 'carry';
    P.carry = { t: 0, x0: P.x, y0: W.sea };
    ev.splash = true;
  }
  return ev;
}
/** 서 있는 자리에서 뛰어오르기(모닥불 바위처럼 떨어질 끝이 먼 곳) — 바람 기둥 안이면 앞으로 안 밀고 · t = 지난 초(회오리 자리) */
export function hop(P, fire, t = 0) {
  if (P.st !== 'stand') return false;
  P.st = 'glide';
  P.vy = -190;
  P.vx = colIn(walkOf(P.isle), P.x, { fire, t }) ? 0 : P.face * 120;
  return true;
}
/** 지금 선 자리 앞의 문 id(없으면 '') */
export function doorAt(P) {
  if (P.st !== 'stand') return '';
  for (const [id, x] of Object.entries(walkOf(P.isle).doors)) if (Math.abs(P.x - x) <= NEAR.door) return id;
  return '';
}
/** 지금 닿은 자리 id(없으면 '') */
export function spotAt(P) {
  if (P.st !== 'stand') return '';
  for (const [id, x] of Object.entries(walkOf(P.isle).spots)) if (Math.abs(P.x - x) <= NEAR.spot) return id;
  return '';
}
/** 절벽 아래에서 막혔나(오르기 단추) */
export function atCliff(P) {
  const c = walkOf(P.isle).cliff;
  return P.st === 'stand' && Math.abs(P.y - c.low) < 2 && P.x >= c.x - 90 && P.x < c.x;
}

// ───────────── 오르기 (앞에서) ─────────────
/** 절벽 — 아래(2330)에서 꼭대기(250)까지 · 바위 턱 · 매끈한 바위 · 덩굴 자리 · 조개 둘 */
export const CLIMB = {
  start: 560,
  H: 2400,
  top: 250,
  ground: 2330,
  ledges: [{ x1: 0, x2: VW, y: 2330, ground: 1 }, { x1: 380, x2: 860, y: 1760 }, { x1: 1000, x2: 1190, y: 1520 }, { x1: 300, x2: 780, y: 1080 }],
  slab: { x1: 330, x2: 760, y1: 1070, y2: 300 },
  vine: { x1: 425, x2: 535, y1: 1080, y2: 250 },
  shells: { w_ledge: { x: 1135, y: 1520 }, w_ledge2: { x: 742, y: 1080 } },
};
/** 🌀 태풍 섬 절벽 (v483) — 더 높고(바위 턱 셋) 턱이 좌우로 엇갈림 · 턱 사이는 기력 100으로 돌풍 때 멈춰 가며 닿는 만큼 */
export const CLIMB_T = {
  start: 720,
  H: 3000,
  top: 250,
  ground: 2930,
  ledges: [{ x1: 0, x2: VW, y: 2930, ground: 1 }, { x1: 820, x2: 1150, y: 2360 }, { x1: 260, x2: 580, y: 1810 }, { x1: 840, x2: 1200, y: 1250 }],
  slab: { x1: 800, x2: 1230, y1: 1240, y2: 300 },
  vine: { x1: 965, x2: 1075, y1: 1250, y2: 250 },
  shells: { t_ledge: { x: 310, y: 1810 }, t_ledge2: { x: 1165, y: 1250 } },
};
/** 섬 id → 절벽 자료 */
export const climbOf = (isle) => (isle === 't' ? CLIMB_T : CLIMB);
/** 오르기 시작 상태(절벽 아래) */
export function climbStart(isle = 'w') {
  const C = climbOf(isle);
  return { sc: 'climb', isle, x: C.start, y: C.ground, ph: 0, slide: false, moving: false, slip: 2.5 };
}
/** 그 자리에 선 바위 턱 */
export function ledgeAt(x, y, C = CLIMB) {
  return C.ledges.find((l) => Math.abs(y - l.y) < 2 && x >= l.x1 && x <= l.x2) || null;
}
/** 누른 곳(세계 좌표)으로 가는 방향 — 몸 가운데에서 26 안이면 null */
export function climbDir(P, tx, ty) {
  const dx = tx - P.x;
  const dy = ty - (P.y - 66);
  const l = Math.hypot(dx, dy);
  if (l < 26) return null;
  return { x: dx / l, y: dy / l };
}
/**
 * 오르기 한 걸음 (순수 — P를 고친다) · d = 방향(없으면 null) · ctx = { st, stMax, vine, rain, rnd, gust 돌풍 0~1 }
 * 돌풍: 바위 턱 밖에서 움직이면 옆·아래로 밀리고 기력이 더 든다 · 손을 떼고 꼭 붙어 있으면 그대로(아이가 배우는 요령)
 * → { slid, landed, slip, top, rest, blown } (화면 말에 씀)
 */
export function stepClimb(P, d, dt, ctx) {
  const ev = {};
  const C = climbOf(P.isle);
  const gust = ctx.gust || 0;
  if (P.slide) {
    const ny = P.y + SPEED.slide * dt;
    const stop = C.ledges.filter((l) => P.x >= l.x1 && P.x <= l.x2 && l.y >= P.y).sort((a, b) => a.y - b.y)[0];
    if (stop && ny >= stop.y) { P.y = stop.y; P.slide = false; ev.landed = true; } else P.y = ny;
    return ev;
  }
  if (P.y <= C.top + 1) { ev.top = true; return ev; }
  const onL = ledgeAt(P.x, P.y, C);
  P.moving = false;
  if (d) {
    const v = C.vine;
    const onVine = ctx.vine && P.x > v.x1 - 10 && P.x < v.x2 + 10 && P.y <= v.y1 + 2;
    const sp = onVine ? SPEED.vine : SPEED.climb;
    const blow = onL ? 0 : gust;
    const nx = Math.max(80, Math.min(VW - 80, P.x + (d.x * sp - GUST_PUSH.climbX * blow) * dt));
    let ny = P.y + (d.y * sp + GUST_PUSH.climbY * blow) * dt;
    if (blow > 0) ev.blown = true;
    if (ny > P.y) for (const l of C.ledges) if (nx >= l.x1 && nx <= l.x2 && P.y <= l.y && ny >= l.y) ny = l.y;
    if (onL && d.y > 0) ny = P.y;
    ny = Math.max(C.top, Math.min(C.ground, ny));
    const moved = Math.hypot(nx - P.x, ny - P.y) > 0.01;
    P.x = nx;
    P.y = ny;
    const stand = ledgeAt(P.x, P.y, C);
    if (moved) { P.moving = true; P.ph += dt * (onVine ? 11 : 9); }
    if (moved && !stand) {
      const cost = onVine ? ST_COST.vine : d.y < -0.3 ? ST_COST.up : d.y > 0.3 ? ST_COST.down : ST_COST.side;
      ctx.st = Math.max(0, ctx.st - cost * (1 + (GUST_PUSH.cost - 1) * blow) * dt);
      if (ctx.rain && !onVine) {
        P.slip -= dt;
        if (P.slip <= 0) {
          P.slip = RAIN_SLIP.every[0] + (ctx.rnd ? ctx.rnd() : 0.5) * (RAIN_SLIP.every[1] - RAIN_SLIP.every[0]);
          const y0 = P.y;
          P.y = Math.min(C.ground, P.y + RAIN_SLIP.px);
          for (const l of C.ledges) if (P.x >= l.x1 && P.x <= l.x2 && y0 <= l.y && P.y >= l.y) P.y = l.y;
          ev.slip = true;
        }
      }
      if (ctx.st <= 0) { P.slide = true; ev.slid = true; }
    }
  }
  const stand = ledgeAt(P.x, P.y, C);
  if (stand && !(d && d.y < 0)) P.y = stand.y;
  if (stand && !P.moving && ctx.st < ctx.stMax) { ctx.st = Math.min(ctx.stMax, ctx.st + ST_COST.rest * dt); ev.rest = true; }
  if (P.y <= C.top + 1) ev.top = true;
  return ev;
}
/** 덩굴 자리가 보이는 높이인가(카메라 위쪽 y) — 🌿 단추를 반짝일지 */
export function vineSeen(camY, C = CLIMB) {
  return camY + VH > C.vine.y1 - 60 && camY < C.vine.y1 - 200;
}
/** 오르기 카메라 — 아이가 화면 2/3쯤에 */
export function climbCam(P) {
  return Math.max(0, Math.min(climbOf(P.isle).H - VH, P.y - 500));
}
/** 걷기 카메라 — 가는 쪽 앞을 더 보이게 */
export function walkCam(P) {
  return Math.max(0, Math.min(walkOf(P.isle).W - VW, P.x - (P.face > 0 ? 470 : 860)));
}

// ───────────── 바위 밀기 동굴 (문제 없음 · 쉬어 가는 방) ─────────────
/**
 * 7×5 칸 · '#' 벽 · 'B' 바위 · 'o' 발판 · 'P' 시작 · '.' 빈칸 — 바위 둘을 발판 둘에 올리면 문이 열린다
 * 막히면 「↺ 다시」 (잃는 것 없음)
 */
export const PUSH = [
  '.......',
  '.#.B.o.',
  '.......',
  '.B.#.o.',
  'P......',
];
/** 태풍 섬 바위 밀기 (v483) — 8×6 · 바위 셋 · 발판 셋 (풀리는지는 시험이 모든 길을 따라가 본다) */
export const PUSH_T = [
  '........',
  '.#B..#o.',
  '...#....',
  '.B...Bo.',
  '..#...o.',
  'P.......',
];
export function pushStart(map = PUSH) {
  const rocks = [];
  const plates = [];
  const walls = [];
  let me = null;
  map.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === 'B') rocks.push([x, y]);
    if (c === 'o') plates.push([x, y]);
    if (c === '#') walls.push([x, y]);
    if (c === 'P') me = [x, y];
  }));
  return { me, rocks, plates, walls, w: map[0].length, h: map.length, moves: 0 };
}
const at = (list, x, y) => list.findIndex((p) => p[0] === x && p[1] === y);
/** 한 칸 움직이기 (순수 — 새 상태) · 바위는 한 개만 밀 수 있다 · 못 가면 그대로 */
export function pushMove(G, dx, dy) {
  const nx = G.me[0] + dx;
  const ny = G.me[1] + dy;
  const inside = (x, y) => x >= 0 && y >= 0 && x < G.w && y < G.h;
  if (!inside(nx, ny) || at(G.walls, nx, ny) >= 0) return G;
  const r = at(G.rocks, nx, ny);
  const rocks = G.rocks.map((p) => [...p]);
  if (r >= 0) {
    const bx = nx + dx;
    const by = ny + dy;
    if (!inside(bx, by) || at(G.walls, bx, by) >= 0 || at(G.rocks, bx, by) >= 0) return G;
    rocks[r] = [bx, by];
  }
  return { ...G, me: [nx, ny], rocks, moves: G.moves + 1 };
}
/** 바위가 모두 발판 위 */
export function pushDone(G) {
  return G.plates.every((p) => at(G.rocks, p[0], p[1]) >= 0);
}
