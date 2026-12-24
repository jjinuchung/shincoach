// ❄️🌸🫧🍂 계절 꾸미기 (v461 — 12-19 아버님 「겨울이고 크리스마스니까 겨울스럽게, 눈도 좀 보이고 … 계절에 따라서 맞게」 → 시안 「추천대로」: 홈만 · 크리스마스 12/1~25 · ⚙ 끄는 칸)
// 홈 화면(#view-home)에만 가볍게 얹는다: 바탕 색 · 천천히 떨어지는 것(눈·꽃잎·잎 / 여름은 올라가는 비눗방울) · 위쪽 띠·카드 위 꾸밈 ·
//   🎄 크리스마스(12/1~12/25)엔 전구 줄·트리, 12/24·25엔 인사 한 줄 · 12/26~2월엔 트리 대신 눈사람
// 무게: 떨어지는 것 20개·전구 16개 — 모두 transform·opacity 움직임만(태블릿 2GB) · 홈이 숨으면(display:none) 함께 멈춘다 · 움직임 줄이기면 멈춘 그림
// 덧칸은 모두 #view-home 맨 앞(위쪽 띠 앞)에 둔다 — 뒤에 오는 홈 내용(position: relative)이 그 위에 그려져 카드·글자·단추를 가리지 않는다 · 누름은 받지 않는다
// ⚙ 「계절 꾸미기」 끄기(seasonOn false)면 덧칸·바탕을 모두 거둔다 — 기기별(shincoach.settings · player.js loadSettings가 기본값 true)
// 🏮 베트남 꾸미기 (v480 — 아버님 「베트남의 느낌도」): ⚙에서 켤 때만(처음엔 꺼짐) 계절 대신 야자수·논라·등불·꽃잎 + 오늘의 베트남 말 한마디(보상·시험 없음) ·
//   크리스마스 전구(등불과 번갈아)·인사는 그대로 · 계절 꾸미기를 꺼 두어도 이것만 켤 수 있다
// 순수: seasonOf · xmasOf · xmasDayOf · fallOf · seasonOn — DOM: mountSeason(doc, now, on) · unmountSeason(doc)
export const FALL_N = 20;
export const BULB_N = 16;
export const XMAS_HELLO = '🎄 메리 크리스마스! 오늘은 무엇을 공부할까?';

/** 계절 (순수) — 3~5월 봄 · 6~8월 여름 · 9~11월 가을 · 12~2월 겨울 */
export function seasonOf(d) {
  const m = d.getMonth() + 1;
  return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
}
/** 크리스마스 꾸밈 (순수) — 12월 1일 ~ 25일 */
export function xmasOf(d) {
  return d.getMonth() === 11 && d.getDate() <= 25;
}
/** 크리스마스 인사 날 (순수) — 12월 24·25일 */
export function xmasDayOf(d) {
  return d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 25);
}
/** 떨어지는 것 자리 (순수) — 무작위 없이 고르게 흩는다(황금비) · x 0~100% · 크기·빠르기·출발 늦춤·옆 흔들림·돌기 · y 5~95(움직임 줄이기일 때 멈춰 서는 높이 vh — 단위 없는 수) */
export function fallOf(n = FALL_N) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const f = (k) => (((i + 1) * k) % 1 + 1) % 1;
    out.push({
      x: Math.round(f(0.6180339887) * 1000) / 10,
      s: Math.round((0.6 + f(0.7548776662) * 0.8) * 100) / 100,
      d: Math.round(11 + f(0.5698402910) * 9),
      dl: -Math.round(f(0.4142135624) * 20),
      dx: Math.round((f(0.3247179572) - 0.5) * 120),
      r: Math.round(f(0.2360679775) * 360),
      y: Math.round(5 + f(0.1458980338) * 90),
    });
  }
  return out;
}
/** ⚙ 계절 꾸미기 켜짐 (순수에 가깝게 — 저장소를 받는다) · 처음엔 켜짐 · 못 읽으면 켜짐 */
export function seasonOn(store = globalThis.localStorage) {
  try { return (JSON.parse((store && store.getItem('shincoach.settings')) || '{}') || {}).seasonOn !== false; } catch { return true; }
}

/** ⚙ 베트남 꾸미기 켜짐 — 처음엔 꺼짐 · 못 읽으면 꺼짐 (v480) */
export function vietOn(store = globalThis.localStorage) {
  try { return (JSON.parse((store && store.getItem('shincoach.settings')) || '{}') || {}).vietOn === true; } catch { return false; }
}
/** 오늘의 베트남 말 — [베트남 글자, 소리(남북이 조금 달라 가깝게만), 뜻] (v480) */
export const VIET_WORDS = [
  ['Phở', '퍼', '쌀국수'],
  ['Bánh mì', '바인 미', '바게트 샌드위치'],
  ['Một, hai, ba', '못, 하이, 바', '하나, 둘, 셋'],
  ['Xin chào', '신 짜오', '안녕하세요'],
  ['Cảm ơn', '깜 언', '고맙습니다'],
  ['Ngon quá', '응온 꽈', '정말 맛있어요'],
  ['Bao nhiêu tiền?', '바오 니에우 띠엔?', '얼마예요?'],
  ['Đẹp quá', '뎁 꽈', '정말 예뻐요'],
  ['Hẹn gặp lại', '헨 갑 라이', '또 만나요'],
  ['Tạm biệt', '땀 비엣', '안녕히 계세요'],
  ['Xin lỗi', '신 로이', '미안합니다'],
  ['Nước', '느억', '물'],
];
/** 그날의 말 (순수) — 날마다 하나씩 차례로 · 기기 시계의 날 */
export function vietWordOf(d) {
  const n = VIET_WORDS.length;
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  return VIET_WORDS[((day % n) + n) % n];
}

const ART = {
  // 🌴 야자수 + 👒 논라 + 등불 둘
  palm: '<svg viewBox="0 0 120 150" aria-hidden="true">'
    + '<ellipse cx="60" cy="141" rx="50" ry="7" fill="#e9cf94"/>'
    + '<path d="M55 141 Q50 92 64 46 L71 48 Q61 94 68 141 Z" fill="#a9744a" stroke="#6b4428" stroke-width="2" stroke-linejoin="round"/>'
    + '<path d="M55 122 L66 120 M54 104 L64 102 M56 86 L65 85 M59 69 L67 69" stroke="#6b4428" stroke-width="1.8" stroke-linecap="round"/>'
    + [['M66 46 Q42 22 10 40 Q38 36 66 46', '#2f9e57'], ['M66 46 Q88 20 116 36 Q92 34 66 46', '#2f9e57'], ['M66 46 Q36 40 16 72 Q40 54 66 46', '#3fb56a'], ['M66 46 Q98 42 112 70 Q92 54 66 46', '#3fb56a'], ['M66 46 Q56 14 30 8 Q56 24 66 46', '#268048'], ['M66 46 Q76 14 100 8 Q78 24 66 46', '#268048']]
      .map(([d, c]) => `<path d="${d} Z" fill="${c}" stroke="#1d5e33" stroke-width="1.8" stroke-linejoin="round"/>`).join('')
    + '<circle cx="61" cy="51" r="5" fill="#7a4b2a" stroke="#4a2c17" stroke-width="1.4"/><circle cx="71" cy="52" r="5" fill="#7a4b2a" stroke="#4a2c17" stroke-width="1.4"/>'
    + [[26, 62, '#e5484d'], [102, 60, '#f59e0b']].map(([x, y, c]) => `<path d="M${x} ${y - 4} V${y + 6}" stroke="#6b4428" stroke-width="1.4"/><ellipse cx="${x}" cy="${y + 15}" rx="10" ry="9.5" fill="${c}" stroke="#7c2d12" stroke-width="1.4"/><path d="M${x} ${y + 6} V${y + 24} M${x - 5} ${y + 7} Q${x - 9} ${y + 15} ${x - 5} ${y + 23} M${x + 5} ${y + 7} Q${x + 9} ${y + 15} ${x + 5} ${y + 23}" fill="none" stroke="#fff3c4" stroke-width="1.1" opacity="0.8"/><path d="M${x} ${y + 25} V${y + 34}" stroke="#facc15" stroke-width="2.6" stroke-linecap="round"/>`).join('')
    + '<path d="M91 112 L117 137 Q91 146 65 137 Z" fill="#f3dfae" stroke="#9a7437" stroke-width="2" stroke-linejoin="round"/><path d="M83 120 Q91 123 99 120 M75 128 Q91 133 107 128" fill="none" stroke="#c9a25c" stroke-width="1.5"/>'
    + '</svg>',
  // 눈송이 — 여섯 갈래 · 하늘빛 테두리 위에 흰 선(연한 바탕에서도 보이게 — 움직이는 것엔 그림자 필터를 쓰지 않는다)
  flake: '<svg viewBox="-10 -10 20 20" aria-hidden="true">'
    + [['#8fb8e8', 3.2], ['#fff', 1.6]].map(([c, w]) => `<g stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">`
      + [0, 60, 120].map((a) => `<path transform="rotate(${a})" d="M0 -8.5 V8.5 M-2.4 -6 L0 -3.8 L2.4 -6 M-2.4 6 L0 3.8 L2.4 6"/>`).join('') + '</g>').join('')
    + '<circle r="1.6" fill="#fff"/></svg>',
  tree: '<svg viewBox="0 0 100 130" aria-hidden="true">'
    + '<rect x="43" y="104" width="14" height="16" rx="2" fill="#8a5a3c" stroke="#3a2620" stroke-width="2"/>'
    + '<path d="M50 14 L82 56 L66 56 L90 86 L70 86 L94 108 L6 108 L30 86 L10 86 L34 56 L18 56 Z" fill="#2f8f4e" stroke="#1d5e33" stroke-width="2.5" stroke-linejoin="round"/>'
    + '<path d="M50 14 L82 56 L66 56 L90 86 L70 86 L94 108 L50 108 Z" fill="#1d6b38" opacity="0.35"/>'
    + '<path d="M28 60 Q50 70 72 58 M22 90 Q50 100 80 88" fill="none" stroke="#f6d365" stroke-width="2.5" stroke-linecap="round"/>'
    + [[38, 50, '#e5484d'], [60, 46, '#3b82f6'], [44, 76, '#f59e0b'], [64, 74, '#e5484d'], [30, 98, '#3b82f6'], [52, 96, '#f59e0b'], [74, 98, '#a855f7']]
      .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${c}" stroke="#3a2620" stroke-width="1.2"/><circle cx="${x - 1.3}" cy="${y - 1.4}" r="1.2" fill="#fff" opacity="0.8"/>`).join('')
    + '<path d="M50 2 L53.5 10.5 L62.5 10.8 L55.4 16.4 L58 25 L50 20 L42 25 L44.6 16.4 L37.5 10.8 L46.5 10.5 Z" fill="#facc15" stroke="#b45309" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<rect x="12" y="112" width="20" height="14" rx="2" fill="#e5484d" stroke="#3a2620" stroke-width="1.6"/><path d="M22 112 V126 M12 118 H32" stroke="#facc15" stroke-width="2.4"/>'
    + '<rect x="68" y="114" width="18" height="12" rx="2" fill="#3b82f6" stroke="#3a2620" stroke-width="1.6"/><path d="M77 114 V126 M68 119.5 H86" stroke="#fff" stroke-width="2.2"/>'
    + '</svg>',
  snowman: '<svg viewBox="0 0 100 130" aria-hidden="true">'
    + '<circle cx="50" cy="96" r="28" fill="#fff" stroke="#9fc1e6" stroke-width="2.5"/><circle cx="50" cy="52" r="20" fill="#fff" stroke="#9fc1e6" stroke-width="2.5"/>'
    + '<path d="M40 30 L60 30 L58 14 L42 14 Z" fill="#2b2522"/><rect x="36" y="29" width="28" height="5" rx="2" fill="#2b2522"/><rect x="41" y="24" width="18" height="4" fill="#e5484d"/>'
    + '<circle cx="43" cy="48" r="2.4" fill="#2b2522"/><circle cx="57" cy="48" r="2.4" fill="#2b2522"/><path d="M50 53 L62 56 L50 58 Z" fill="#f08a3c"/>'
    + '<path d="M36 68 Q50 76 64 68 L64 74 Q50 82 36 74 Z" fill="#3f7fd0"/><path d="M58 72 L64 90 L58 92 L54 74 Z" fill="#3f7fd0"/>'
    + '<circle cx="50" cy="88" r="2.4" fill="#2b2522"/><circle cx="50" cy="100" r="2.4" fill="#2b2522"/>'
    + '<path d="M30 60 L14 46 M70 60 L86 46" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/>'
    + '</svg>',
};

/** 덧칸 차례 — 앞에 있을수록 아래에 그려진다(땅 → 트리·눈사람 → 떨어지는 것) · 모두 위쪽 띠 앞 */
const LAYERS = ['season-ground', 'season-side', 'season-fall'];
function placeLayer(home, el, cls) {
  const later = LAYERS.slice(LAYERS.indexOf(cls) + 1).map((c) => home.querySelector(`:scope > .${c}`)).find(Boolean);
  home.insertBefore(el, later || home.querySelector(':scope > .topbar'));
}
function layerEl(doc, cls) {
  const el = doc.createElement('div');
  el.className = cls;
  el.setAttribute('aria-hidden', 'true');
  return el;
}

/** 꾸밈 거두기 (DOM) — ⚙에서 껐을 때 · 인사는 원래 말로 */
export function unmountSeason(doc = document) {
  const root = doc.documentElement;
  delete root.dataset.season;
  delete root.dataset.xmas;
  const home = doc.getElementById('view-home');
  if (!home) return;
  for (const c of LAYERS) { const el = home.querySelector(`:scope > .${c}`); if (el) el.remove(); }
  const lights = home.querySelector('.season-lights');
  if (lights) lights.remove();
  const word = home.querySelector('.viet-word');
  if (word) word.remove();
  const ask = home.querySelector('.home-ask');
  if (ask && ask.dataset.base && ask.textContent !== ask.dataset.base) ask.textContent = ask.dataset.base;
}

/** 홈 화면 꾸밈 얹기 (DOM) — 몇 번 불러도 한 벌 · 계절·날이 바뀌면 그 칸만 다시 · now·on은 시험이 줄 수 있다 · viet = 🏮 베트남 꾸미기(계절 대신) · 돌려주는 것: 'winter-xmas'·'viet' 같은 열쇠(꺼짐이면 '') */
export function mountSeason(doc = document, now = new Date(), on = seasonOn(), viet = vietOn()) {
  if (!on && !viet) { unmountSeason(doc); return ''; }
  const home = doc.getElementById('view-home');
  if (!home) return '';
  const season = viet ? 'viet' : seasonOf(now);
  const xmas = xmasOf(now);
  const root = doc.documentElement;
  if (root.dataset.season !== season) root.dataset.season = season;
  if (xmas) root.dataset.xmas = '1'; else delete root.dataset.xmas;
  // ❄️ 겨울엔 맨 아래 눈 쌓인 땅(끝까지 내렸을 때 보인다)
  let ground = home.querySelector(':scope > .season-ground');
  if (season === 'winter' && !ground) placeLayer(home, layerEl(doc, 'season-ground'), 'season-ground');
  else if (season !== 'winter' && ground) ground.remove();
  // 🎄 트리(12/1~25) · ⛄ 눈사람(12/26~2월) — 넓은 화면 오른쪽 아래(가운데 카드를 가리지 않는 곳)
  const want = viet ? 'palm' : xmas ? 'tree' : season === 'winter' ? 'snowman' : '';
  let side = home.querySelector(':scope > .season-side');
  if (side && side.dataset.k !== want) { side.remove(); side = null; }
  if (want && !side) {
    side = layerEl(doc, `season-side is-${want}`);
    side.dataset.k = want;
    side.innerHTML = ART[want];
    placeLayer(home, side, 'season-side');
  }
  // 떨어지는 것 — 계절이 바뀔 때만 새로(움직임이 처음부터 다시 시작하지 않게)
  let fall = home.querySelector(':scope > .season-fall');
  if (!fall || fall.dataset.k !== season) {
    if (fall) fall.remove();
    fall = layerEl(doc, 'season-fall');
    fall.dataset.k = season;
    const flakeAt = (i) => season === 'winter' && i % 3 === 0;
    fall.innerHTML = fallOf().map((p, i) => `<span class="sf${flakeAt(i) ? ' is-flake' : ''}" style="--x:${p.x}%;--s:${p.s};--d:${p.d}s;--dl:${p.dl}s;--dx:${p.dx}px;--r:${p.r}deg;--y:${p.y}">${flakeAt(i) ? ART.flake : ''}</span>`).join('');
    placeLayer(home, fall, 'season-fall');
  }
  // 🎄 전구 줄 — 위쪽 띠 아래
  const bar = home.querySelector(':scope > .topbar');
  // 🏮 베트남이면 등불 줄 — 크리스마스엔 전구와 번갈아, 그 뒤엔 등불만
  const hang = viet ? (xmas ? 'mix' : 'lan') : xmas ? 'xmas' : '';
  let lights = home.querySelector('.season-lights');
  if (lights && lights.dataset.k !== hang) { lights.remove(); lights = null; }
  if (hang && bar && !lights) {
    const el = layerEl(doc, 'season-lights');
    el.dataset.k = hang;
    const lan = (i) => hang === 'lan' || (hang === 'mix' && i % 2 === 1);
    el.innerHTML = Array.from({ length: BULB_N }, (_, i) => `<i${lan(i) ? ' class="is-lan"' : ''} style="--i:${i}"></i>`).join('');
    bar.appendChild(el);
  }
  // 12/24·25 인사 — 원래 말은 data-base에 두고 되돌린다
  const ask = home.querySelector('.home-ask');
  if (ask) {
    if (!ask.dataset.base) ask.dataset.base = ask.textContent;
    const text = xmasDayOf(now) ? XMAS_HELLO : ask.dataset.base;
    if (ask.textContent !== text) ask.textContent = text;
    // 🏮 오늘의 베트남 말 — 인사 바로 아래 한 줄(누르는 것 아님)
    let word = home.querySelector('.viet-word');
    if (!viet) { if (word) word.remove(); } else {
      const [vi, sound, ko] = vietWordOf(now);
      if (!word) {
        word = doc.createElement('p');
        word.className = 'viet-word';
        home.querySelector('.home-main').insertBefore(word, ask.nextSibling);
      }
      if (word.dataset.k !== vi) {
        word.dataset.k = vi;
        word.innerHTML = `<span>🏮 오늘의 베트남 말</span> <b>${sound}</b> <i lang="vi">${vi}</i> <span>${ko}</span>`;
      }
    }
  }
  return `${season}${xmas ? '-xmas' : ''}`;
}
