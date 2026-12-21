// 🍳 주방 요리 (v452 · 2026-12-15 진우 바람 「집에 주방 — 도마 같은 요리 공간 · 냉장고 재료로 여러 음식」 →
//   레퍼런스 모음(놀이 꼴만 참고 — 남의 게임 그림·이름은 안 씀) → 아버님 「추천대로」(12-16) · 시안 → 「추천대로 진행해」)
// 순수 자료·규칙 — 화면 없음(node 시험이 그대로 돈다). 화면은 cookview.js, 저장은 xp.houseDo(저장된 프로필로 한 트랜잭션).
//
// 아버님 결정:
//  ① 놀이 꼴 = 찾기 + 📖 요리책 — 재료와 도구를 고르면 맞는 요리를 「찾고」, 처음 만든 요리가 요리책에 실린다.
//     표에 없는 조합은 「○○ 볶음」 같은 나만의 요리(실패 없음 · 요리책엔 안 실림)
//  ② 재료는 줄지 않는다(v436 「음식은 줄지 않는다」 그대로) — 가진 음식(냉장고에 넣은 것 + 🧺 바구니) + 늘 있는 기본 재료 넷
//  ③ 만든 요리는 🤝 파트너에게 — 좋아하는 맛이면 ✨ 「최고야!」 · 💗는 하루 한 번 +1 (💰·스톤·경험치 없음 — 공부보다 쉬운 벌이가 되지 않게)
//  ④ 도구 옆 영어 한 단어(chop · mix · fry · boil · freeze)
//  ⑤ 🍳 조리대 = 기기 · 💰2,500 🔷5 🔶1 · 🧊 냉장고가 있어야 산다(house.js FURN need)
//  · 자를 재료는 꼭 잘라야 도구에 넣는다(도마가 진우가 바란 놀이) · 요리 표·맛 표는 진우가 고치면 이 표만 바꾼다
//
// v465 (2026-12-20 진우 「양념·소스도 넣고 싶다」 · 아버님 「요리 그림을 진짜처럼」 「만든 요리를 갖고 있다가 나중에 먹기」 「잘못 섞으면 이상한 요리」 → 「추천대로」)
//  ⑥ 🧂 양념 — 🥕 마트에서 산 양념 열 가지(food.SPICES · 한 번 사면 계속) + 늘 있는 🧂 소금·🍯 꿀 · 도마 옆 양념 접시에 두 가지까지 ·
//     요리가 다 익은 뒤 마지막에 넣는다(흔들어 뿌리기 · 꾹 짜기) · 표에 양념까지 꼭 맞는 요리가 있으면 그 요리(오므라이스 등) ·
//     없으면 재료만 맞는 요리 이름 앞에 양념이 붙고(「케첩 달걀프라이」) 맛은 마지막에 넣은 양념 맛 · 양념만으로는 요리하지 않는다(재료 하나 이상)
//  ⑦ 🌶️ 매콤한 맛(여섯째) — 불꽃 타입이 좋아한다(짭짤 → 매콤) · 그 전에 「짭짤」을 알려 준 불꽃 포켓몬은 다시 모르는 것으로(매콤 요리를 처음 줄 때 다시 알려 준다)
//  ⑧ 🌀 뒤죽박죽 요리 — 어울리지 않게 섞을 때만(디저트 + 고기·생선 · 고기·생선·달걀·만두·피자 얼리기 · 아이스크림·빙수 굽기·끓이기) ·
//     실패 화면 없음 · 📖 요리책 맨 끝 숨은 칸 · 주면 「으음…? 그래도 고마워!」(✨ 없음 · 💗 하루 한 번은 그대로)
//  ⑨ 🍱 보관 — 다 만든 요리를 「내 요리」에 12개까지 · 나중에 😋 먹기(보상 없음 — 먹는 재미만) · 🤝 그때 파트너에게 주기
//  · 요리 그림은 img/cook/<요리 id>.webp (아버님 계정 Codex 그림 만들기 · 상표·글자 없음) — 나만의 요리는 도구마다 바탕 그림 + 넣은 재료 그림
//
// v467 (2026-12-20 아버님 「생선 재료는 진우가 낚은 물고기로 · 조림 같은 생선 요리」 「진짜 라면 봉지로 라면 재료」 → 기본안 「추천대로」 + 「라면 여덟 가지 더」)
//  ⑩ 🎣 낚은 물고기 — 낚시 도감(profile.fishing.dex)에 한 번이라도 잡힌 종 = 재료 'fish_<종>'(줄지 않음 · 📸 사진만 찍는 어름치는 빼고) ·
//     도마에서 쓱 한 번 긋기(손질) · 생선 요리 꼴 일곱(FISH_FORMS — 구이·버터구이·조림·매운탕·맑은 국 / 문어 무리는 맑은 국 대신 숙회 · 볶음) ·
//     이름 = 「쏘가리 조림」 · 📖 요리책 열쇠 'fish:<종>:<꼴>' · 마트 🐟 생선(food_fish)은 그대로(낚시 안 한 날에도)
//  ⑪ 🍜 라면 — 🥕 마트에서 산 라면 'ramen_<id>'(한 번 사면 계속 · 이름·봉지 그림은 비공개 목록 ramenlist.js) · 🍲 냄비에 라면 하나(+ 달걀·치즈 같은 재료는 이름 앞에) ·
//     두 라면의 숨은 짝(두 라면을 섞어 끓이는 요리 — 목록에 적힌 것만) · 🥣 그릇에 라면 하나만 = 부숴 먹는 생라면 과자 · 🧊 얼리기·과일·디저트와는 🌀 뒤죽박죽 ·
//     📖 열쇠 'ramen:<id>' · 'ramensnack' — 목록을 못 받은 기기에서도 가진 라면·요리책은 그대로(이름만 「라면」)
//
// v471 (2026-12-21 아버님 「라면에 달걀 풀기·파 썰기·양파 같은 것도」 → 기본안 「재료 여섯 · 요리 넷 · 먹기 효과 먼저」)
//  ⑫ 🧅 라면·떡볶이 재료 여섯(food.TOPS 'top_<id>' — 대파·양파·콩나물·김치·떡·어묵 · 마트 💰50 한 번 사면 계속) · 대파·양파·김치·어묵은 쓱 그어 썬다 ·
//     라면은 진짜 끓이는 차례(화면) — 🥚 달걀은 「톡 깨서 그대로」(food_egg) · 「휘휘 풀어서」(EGG_BEAT — 냄비에서 고른다) ·
//     다 만든 라면 그림 위에 넣은 고명 그림(ramenOver) · 이름 「달걀 푼 대파 ○○라면」 · 새 요리 넷(떡볶이·김치볶음밥·어묵탕·콩나물국)
// 저장: profile.cook = { book: { 요리 id | 'mess': 처음 만든 날 }, fav: { 포켓몬 id: 좋아하는 맛을 처음 안 날 }, fv: 2, day: 마지막으로 💗를 받은 날,
//                        box: [{ t: 도구, ids: 재료+양념, at: 보관한 때(ms) }], rev: 보관함을 바꾼 횟수 }
//  · 요리책·안 맛은 더하기만 — 병합은 합집합(날은 이른 쪽) · 💗 날은 큰 쪽(옛 백업으로 그날 💗를 또 받지 않게)
//  · 보관함은 바꾼 횟수(rev)가 큰 쪽 통째로 — 먹은 요리가 옛 백업으로 되살아나지 않게
//  · 💗는 homePlay.bond에 (가구 놀이·손님과 같은 칸 — 진화해도 이어진다)
import { FOODS, SPICES, TOPS, foodById, foodOwned, spiceById, topById } from './food.js';
import { MON_TYPES } from './montypes.js';
import { houseOf, KITCHEN_ID } from './house.js';
import { playOf, bondOf, partnerOf, BOND_MAX } from './homeplay.js';
import { dayNum } from './korean.js';
import { SPECIES, speciesOf, softOf, kindEmoji, lakeOf } from './fishing.js';
import { ramenKey, isRamenId, ramenId, ramenInfo, ramenList, pairOf, RAMEN_PRE } from './ramenlist.js';

/**
 * 늘 있는 기본 재료 — 쌀·빵 · 🧂 소금·🍯 꿀 (사지 않는다 · 그림은 Emoji 12 이하)
 * sea = 양념(v465 — 도마가 아니라 양념 접시에 · 마지막에 넣는다) { act, fl, c } — 요리 표의 재료 id는 그대로(요리책이 이어지게)
 */
export const BASE = [
  { id: 'base_rice', emoji: '🍚', ko: '밥' },
  { id: 'base_bread', emoji: '🍞', ko: '식빵' },
  { id: 'base_salt', emoji: '🧂', ko: '소금', sea: { act: 'shake', fl: 'salty', c: '#ffffff' }, img: 'img/cook/sp_salt.webp' },
  { id: 'base_honey', emoji: '🍯', ko: '꿀', sea: { act: 'squeeze', fl: 'sweet', c: '#f2a900' }, img: 'img/cook/sp_honey.webp' },
];
/** 도마에 올릴 수 있는 재료 수 · 양념 접시에 올릴 수 있는 양념 수 (v465) */
export const BOARD_MAX = 4;
export const SEASON_MAX = 2;
/** 🍱 보관할 수 있는 요리 수 (v465) */
export const BOX_MAX = 12;

/** 맛 여섯 — 파트너가 좋아하는 맛(첫 타입)과 견준다 · 🌶️ 매콤은 v465 */
export const FLAVORS = {
  sweet: { emoji: '🍯', ko: '달콤한 맛' },
  sour: { emoji: '🍋', ko: '새콤한 맛' },
  savory: { emoji: '🥜', ko: '고소한 맛' },
  salty: { emoji: '🧂', ko: '짭짤한 맛' },
  spicy: { emoji: '🌶️', ko: '매콤한 맛' },
  cool: { emoji: '❄️', ko: '시원한 맛' },
};
/** 🌀 뒤죽박죽 요리의 맛 — 어떤 포켓몬도 좋아하지 않는다(✨ 없음) */
export const ODD_FLAVOR = { emoji: '🌀', ko: '뒤죽박죽 맛' };
/** 맛 이름표 (모르는 맛·뒤죽박죽이면 ODD_FLAVOR) */
export const flavorOf = (fl) => (typeof fl === 'string' && Object.prototype.hasOwnProperty.call(FLAVORS, fl) ? FLAVORS[fl] : ODD_FLAVOR);
/** 도구 넷 — act = 하는 일 · en = 도구 옆 영어 한 단어(아버님 ④) */
export const TOOLS = {
  bowl: { emoji: '🥣', ko: '그릇', en: 'mix', act: '섞기' },
  pan: { emoji: '🍳', ko: '팬', en: 'fry', act: '굽기' },
  pot: { emoji: '🍲', ko: '냄비', en: 'boil', act: '끓이기' },
  ice: { emoji: '🧊', ko: '얼음틀', en: 'freeze', act: '얼리기' },
};
export const TOOL_IDS = ['bowl', 'pan', 'pot', 'ice'];
/** 🔪 도마의 영어 한 단어 */
export const CHOP_EN = 'chop';

const F = (s) => `food_${s}`;
const S = (s) => `spice_${s}`;
const T = (s) => `top_${s}`;
/** 🥚 휘휘 푼 달걀 (v471 — 🍲 냄비에서 라면에 넣을 때 고른다 · 마트·재료 줄엔 없고 달걀이 있으면 쓸 수 있다) */
export const EGG_BEAT = 'egg_beat';
/** 쓱 그어 두 번 잘라야 하는 재료(통째 → 반 → 조각) · 🥚 달걀은 톡 눌러 깬다 · 나머지는 올리면 바로 준비 */
const CUT = new Set(['apple', 'banana', 'strawberry', 'orange', 'watermelon', 'carrot', 'broccoli', 'tomato', 'cucumber', 'cheese', 'steak'].map(F));
const CRACK = new Set([F('egg')]);
const FRUIT = new Set(['apple', 'banana', 'grape', 'strawberry', 'orange', 'watermelon'].map(F));
const VEG = new Set(['carrot', 'broccoli', 'tomato', 'cucumber'].map(F));
/** 재료마다 맛 — 표에 없는 조합(나만의 요리)의 맛을 정할 때 */
const ING_FLAVOR = {
  [F('apple')]: 'sweet', [F('banana')]: 'sweet', [F('strawberry')]: 'sweet', [F('watermelon')]: 'cool', [F('grape')]: 'sour', [F('orange')]: 'sour',
  [F('tomato')]: 'sour', [F('carrot')]: 'sweet', [F('broccoli')]: 'savory', [F('cucumber')]: 'cool', [F('milk')]: 'sweet', [F('juice')]: 'sweet',
  [F('egg')]: 'savory', [F('cheese')]: 'savory', [F('butter')]: 'savory', [F('pudding')]: 'sweet', [F('onigiri')]: 'savory', [F('sandwich')]: 'savory',
  [F('chicken')]: 'savory', [F('steak')]: 'savory', [F('fish')]: 'salty', [F('cake')]: 'sweet', [F('icecream')]: 'sweet', [F('softcream')]: 'sweet',
  [F('bingsu')]: 'cool', [F('ice')]: 'cool', [F('dumpling')]: 'salty', [F('pizza')]: 'salty', [F('shrimp')]: 'salty', [F('meat')]: 'savory',
  base_rice: 'savory', base_bread: 'savory', base_salt: 'salty', base_honey: 'sweet',
  ...Object.fromEntries(TOPS.map((t) => [t.id, t.fl])), egg_beat: 'savory',
};
/** 얼음틀에 부은 색 · 나만의 얼음과자 색 (첫 재료) */
export const ICE_COLOR = { [F('grape')]: '#b28ae0', [F('orange')]: '#ffa94d', [F('strawberry')]: '#ffb8cc', [F('watermelon')]: '#ff8787', [F('milk')]: '#fff8ec', [F('banana')]: '#ffe58a', [F('apple')]: '#ffd8a8', base_honey: '#ffd43b' };

/**
 * 요리 표 (첫 안 30가지 — 실제 쉬운 요리 40개 중 냉장고 음식 30가지로 되는 것 · v465 양념 요리 14가지) — 같은 재료도 도구가 다르면 다른 요리(🥚 팬 달걀프라이 · 냄비 삶은 달걀)
 * need = 꼭 이 재료만(차례 상관없음 · 양념도 함께) · any = 'fruit' | 'veg' 그 무리만 두 가지 이상 · fl = 맛 · 그림 = img/cook/<id>.webp (dishImg)
 */
export const RECIPES = [
  { id: 'strawmilk', ko: '딸기우유', tool: 'bowl', need: [F('strawberry'), F('milk')], fl: 'sweet' },
  { id: 'bananamilk', ko: '바나나우유', tool: 'bowl', need: [F('banana'), F('milk')], fl: 'sweet' },
  { id: 'fruitsalad', ko: '과일 샐러드', tool: 'bowl', any: 'fruit', fl: 'sour' },
  { id: 'vegsalad', ko: '채소 샐러드', tool: 'bowl', any: 'veg', fl: 'cool' },
  { id: 'hwachae', ko: '수박화채', tool: 'bowl', need: [F('watermelon'), F('milk'), F('ice')], fl: 'cool' },
  { id: 'orangeade', ko: '귤 에이드', tool: 'bowl', need: [F('orange'), F('ice')], fl: 'sour' },
  { id: 'shake', ko: '밀크셰이크', tool: 'bowl', need: [F('icecream'), F('milk')], fl: 'sweet' },
  { id: 'friedegg', ko: '달걀프라이', tool: 'pan', need: [F('egg')], fl: 'savory' },
  { id: 'omelet', ko: '치즈오믈렛', tool: 'pan', need: [F('egg'), F('cheese')], fl: 'savory' },
  { id: 'tomegg', ko: '토마토달걀볶음', tool: 'pan', need: [F('tomato'), F('egg')], fl: 'sour' },
  { id: 'frenchtoast', ko: '프렌치토스트', tool: 'pan', need: ['base_bread', F('egg'), F('milk')], fl: 'sweet' },
  { id: 'cheesetoast', ko: '치즈토스트', tool: 'pan', need: ['base_bread', F('cheese')], fl: 'savory' },
  { id: 'eggrice', ko: '달걀볶음밥', tool: 'pan', need: ['base_rice', F('egg')], fl: 'salty' },
  { id: 'yakionigiri', ko: '구운 주먹밥', tool: 'pan', need: [F('onigiri')], fl: 'salty' },
  { id: 'gunmandu', ko: '군만두', tool: 'pan', need: [F('dumpling')], fl: 'salty' },
  { id: 'grillfish', ko: '생선구이', tool: 'pan', need: [F('fish'), 'base_salt'], fl: 'salty' },
  { id: 'steak', ko: '스테이크', tool: 'pan', need: [F('steak'), 'base_salt'], fl: 'savory' },
  { id: 'pancake', ko: '바나나 팬케이크', tool: 'pan', need: [F('banana'), F('egg')], fl: 'sweet' },
  { id: 'shrimpbutter', ko: '새우버터구이', tool: 'pan', need: [F('shrimp'), F('butter')], fl: 'savory' },
  { id: 'hotpizza', ko: '따끈 피자', tool: 'pan', need: [F('pizza')], fl: 'salty' },
  { id: 'boiledegg', ko: '삶은 달걀', tool: 'pot', need: [F('egg')], fl: 'savory' },
  { id: 'manduguk', ko: '만둣국', tool: 'pot', need: [F('dumpling')], fl: 'salty' },
  { id: 'eggjjim', ko: '달걀찜', tool: 'pot', need: [F('egg'), F('milk')], fl: 'savory' },
  { id: 'chickenjorim', ko: '닭다리 조림', tool: 'pot', need: [F('chicken'), 'base_honey'], fl: 'salty' },
  { id: 'broccoli', ko: '브로콜리 데침', tool: 'pot', need: [F('broccoli'), 'base_salt'], fl: 'savory' },
  { id: 'grapejelly', ko: '포도 얼음젤리', tool: 'ice', need: [F('grape')], fl: 'cool' },
  { id: 'strawbar', ko: '딸기우유 아이스바', tool: 'ice', need: [F('strawberry'), F('milk')], fl: 'sweet' },
  { id: 'orangebar', ko: '귤 아이스바', tool: 'ice', need: [F('orange')], fl: 'cool' },
  { id: 'melonbar', ko: '수박바', tool: 'ice', need: [F('watermelon')], fl: 'cool' },
  { id: 'milkbingsu', ko: '우유빙수', tool: 'ice', need: [F('milk'), 'base_honey'], fl: 'cool' },
  // 🧂 양념 요리 (v465) — 양념까지 꼭 맞아야 이 요리 · 양념이 없으면 재료만 맞는 요리(오므라이스 → 달걀볶음밥)
  { id: 'chocomilk', ko: '초코우유', tool: 'bowl', need: [F('milk'), S('choco')], fl: 'sweet' },
  { id: 'lemonade', ko: '레모네이드', tool: 'bowl', need: [F('ice'), S('lemon'), 'base_honey'], fl: 'sour' },
  { id: 'bibimbap', ko: '비빔밥', tool: 'bowl', need: ['base_rice', F('carrot'), F('cucumber'), S('gochujang')], fl: 'spicy' },
  { id: 'soyeggrice', ko: '간장 달걀밥', tool: 'bowl', need: ['base_rice', F('egg'), S('soy')], fl: 'salty' },
  { id: 'omurice', ko: '오므라이스', tool: 'pan', need: ['base_rice', F('egg'), S('ketchup')], fl: 'sour' },
  { id: 'teriyaki', ko: '간장 닭구이', tool: 'pan', need: [F('chicken'), S('soy'), 'base_honey'], fl: 'salty' },
  { id: 'spicychicken', ko: '고추장 닭구이', tool: 'pan', need: [F('chicken'), S('gochujang')], fl: 'spicy' },
  { id: 'bulgogi', ko: '고추장 불고기', tool: 'pan', need: [F('steak'), S('gochujang')], fl: 'spicy' },
  { id: 'garlicshrimp', ko: '마늘 새우구이', tool: 'pan', need: [F('shrimp'), F('butter'), S('garlic')], fl: 'savory' },
  { id: 'garlicbread', ko: '마늘빵', tool: 'pan', need: ['base_bread', F('butter'), S('garlic')], fl: 'savory' },
  { id: 'pizzatoast', ko: '피자 토스트', tool: 'pan', need: ['base_bread', F('cheese'), S('ketchup')], fl: 'savory' },
  { id: 'curryrice', ko: '카레라이스', tool: 'pot', need: ['base_rice', F('carrot'), S('curry')], fl: 'salty' },
  { id: 'chocobanana', ko: '초코바나나', tool: 'ice', need: [F('banana'), S('choco')], fl: 'sweet' },
  { id: 'mintbar', ko: '민트 아이스바', tool: 'ice', need: [F('milk'), S('mint')], fl: 'cool' },
  // 🧅 라면·떡볶이 재료 요리 (v471)
  { id: 'tteokbokki', ko: '떡볶이', tool: 'pot', need: [T('tteok'), T('fishcake'), S('gochujang')], fl: 'spicy' },
  { id: 'kimchirice', ko: '김치볶음밥', tool: 'pan', need: ['base_rice', T('kimchi')], fl: 'spicy' },
  { id: 'eomuktang', ko: '어묵탕', tool: 'pot', need: [T('fishcake'), T('scallion')], fl: 'salty' },
  { id: 'kongnamulguk', ko: '콩나물국', tool: 'pot', need: [T('sprout'), T('scallion'), 'base_salt'], fl: 'cool' },
];
/** 표에 없는 조합 = 나만의 요리 — 도구마다 이름 끝 · 바탕 그림 img/cook/mix_<도구>.webp */
const MIX = { bowl: '무침', pan: '볶음', pot: '국', ice: '얼음과자' };
/** 🌀 뒤죽박죽 요리 (v465) — 요리책 열쇠 · 이름 */
export const MESS_ID = 'mess';
export const MESS_KO = '뒤죽박죽 요리';
/** 🍜 생라면 과자 요리책 열쇠 (v467 — 🥣 그릇에 라면 하나만) */
export const RAMEN_SNACK = 'ramensnack';
/** 어울리지 않는 무리 — 디저트 + 고기·생선 · 얼리면 안 되는 것 · 굽거나 끓이면 녹는 것 */
const DESSERT = new Set([F('cake'), F('icecream'), F('softcream'), F('pudding'), F('bingsu'), S('choco')]);
const MEATFISH = new Set([F('chicken'), F('steak'), F('meat'), F('fish'), F('shrimp')]);
const NOFREEZE = new Set([...MEATFISH, F('egg'), F('dumpling'), F('pizza'), EGG_BEAT, ...TOPS.map((t) => t.id)]);
/** 과일·디저트와 섞으면 이상한 짭짤·매콤한 재료 (v471) */
const SAVORY_TOP = new Set([T('kimchi'), T('onion'), T('scallion'), T('fishcake')]);
const MELT = new Set([F('icecream'), F('softcream'), F('bingsu')]);
/** 요리 그림 주소 (순수) — 표의 요리 · 뒤죽박죽 · 나만의 요리(도구 바탕) */
export const dishImg = (key) => `img/cook/${key}.webp`;

/** 첫 타입 → 좋아하는 맛 (손님이 좋아하는 가구 guest.LIKES와 같은 꼴 — 앱 포켓몬엔 성격이 없다 · 진우가 고치면 이 표만) */
export const TYPE_FLAVOR = {
  normal: 'sweet', fairy: 'sweet', psychic: 'sweet', bug: 'sweet',
  grass: 'sour', poison: 'sour', electric: 'sour', ghost: 'sour',
  fighting: 'savory', rock: 'savory', ground: 'savory', steel: 'savory',
  fire: 'spicy', // 🌶️ v465 — 불꽃은 매콤(짭짤에서 바뀜)
  dragon: 'salty', dark: 'salty',
  water: 'cool', ice: 'cool', flying: 'cool',
};

const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** 날 번호의 끝 — 깨진 큰 날이 영영 「오늘보다 뒤」가 되지 않게(서기 9999년쯤 · homeplay와 같은 값) */
const DAY_MAX = 3e6;
const dayOk = (v) => (Number.isSafeInteger(v) && v > 0 && v <= DAY_MAX ? v : 0);
/** 안 맛 칸 수의 끝 */
const FAV_MAX = 2000;

const BASE_BY = {};
for (const b of BASE) BASE_BY[b.id] = b;
const RECIPE_BY = {};
for (const r of RECIPES) RECIPE_BY[r.id] = r;
/** 요리책에 적을 수 있는 열쇠 — 표의 요리 + 🌀 뒤죽박죽(v465) + 🍜 생라면 과자(v467) · 생선 요리·라면은 꼴로 본다(bookKeyOk) */
const BOOK_KEYS = [...RECIPES.map((r) => r.id), MESS_ID, RAMEN_SNACK];
const FISH_BOOK_RE = /^fish:([a-z]{1,20}):([a-z]{1,10})$/;
const RAMEN_BOOK_RE = /^ramen:[a-z0-9]{1,20}$/;
/** 라면 요리책 칸 수 끝 — 깨진 저장값이 끝없이 불어나지 않게 (목록 끝 RAMEN_MAX + 짝 PAIR_MAX보다 넉넉히) */
const RAMEN_BOOK_MAX = 120;
/** 요리책 열쇠가 맞나 (순수 · v467) — 표의 요리·뒤죽박죽·생라면 과자 · 'fish:<낚을 수 있는 종>:<그 종의 꼴>' · 'ramen:<id 꼴>'(목록과 상관없이) */
export function bookKeyOk(k) {
  if (typeof k !== 'string') return false;
  if (BOOK_KEYS.includes(k)) return true;
  const m = FISH_BOOK_RE.exec(k);
  if (m) return !!fishKey(FISH_PRE + m[1]) && fishFormsOf(m[1]).includes(m[2]);
  return RAMEN_BOOK_RE.test(k);
}

/** 🎣 낚은 물고기 재료 열쇠 머리 (v467) */
export const FISH_PRE = 'fish_';
/** 낚은 물고기 재료 → 종 열쇠 (아니면 '') — 📸 사진만 찍는 물고기(어름치 — 천연기념물)는 재료가 아니다 */
export function fishKey(id) {
  if (typeof id !== 'string' || !id.startsWith(FISH_PRE)) return '';
  const k = id.slice(FISH_PRE.length);
  const sp = speciesOf(k);
  return sp && !sp.photo ? k : '';
}
export const isFishId = (id) => !!fishKey(id);
/**
 * 🎣 생선 요리 꼴 (v467 기본안 표) — 도구 · 맛 · 그림 img/cook/fish_<꼴>.webp
 * 🍳 팬: 물고기 하나 = 구이(🧂 소금은 구이에 들어간다) · + 🧈 버터 = 버터구이 · 문어 무리 + 고추장 = 볶음
 * 🍲 냄비: + 고추장·고춧가루 = 매운탕 · + 간장 = 조림 · 물고기만 = 맑은 국(문어 무리는 숙회)
 */
export const FISH_FORMS = {
  grill: { ko: '구이', tool: 'pan', fl: 'salty' },
  butter: { ko: '버터구이', tool: 'pan', fl: 'savory' },
  braise: { ko: '조림', tool: 'pot', fl: 'salty' },
  spicy: { ko: '매운탕', tool: 'pot', fl: 'spicy' },
  clear: { ko: '맑은 국', tool: 'pot', fl: 'cool' },
  sukhoe: { ko: '숙회', tool: 'pot', fl: 'cool' },
  stir: { ko: '볶음', tool: 'pan', fl: 'spicy' },
};
/** 그 종이 될 수 있는 꼴 (요리책 칸 차례) — 물고기 다섯 · 문어 무리 여섯 */
export function fishFormsOf(key) {
  return softOf(key) ? ['grill', 'butter', 'braise', 'spicy', 'sukhoe', 'stir'] : ['grill', 'butter', 'braise', 'spicy', 'clear'];
}
/** 📖 요리책 열쇠 — 생선 요리 'fish:<종>:<꼴>' · 라면 'ramen:<id>' · 생라면 과자 (v467) */
export const fishBookKey = (key, form) => `fish:${key}:${form}`;
export const ramenBookKey = (key) => `ramen:${key}`;

/** 양념 정의 { id, emoji, ko, act, fl, c, img, base } — 🧂 소금·🍯 꿀(늘 있음) 또는 마트 양념 · 모르면 null (v465) */
export function seasonById(id) {
  if (typeof id !== 'string') return null;
  if (own(BASE_BY, id) && BASE_BY[id].sea) { const b = BASE_BY[id]; return { id, emoji: b.emoji, ko: b.ko, ...b.sea, img: b.img, base: true }; }
  const s = spiceById(id);
  return s ? { id: s.id, emoji: s.emoji, ko: s.ko, act: s.act, fl: s.fl, c: s.c, img: s.img, base: false } : null;
}
/** 양념인가 (양념 접시에 올라가고 마지막에 넣는다) */
export const isSeason = (id) => !!seasonById(id);

/** 재료 정의 { id, emoji, ko, base, sea } — 음식(food.js) · 기본 재료 · 양념 · 모르면 null */
export function ingById(id) {
  if (typeof id !== 'string') return null;
  if (own(BASE_BY, id)) { const b = BASE_BY[id]; return { id, emoji: b.emoji, ko: b.ko, base: true, sea: !!b.sea, img: b.img || '' }; }
  const f = foodById(id);
  if (f) return { id: f.id, emoji: f.emoji, ko: f.ko, base: false, sea: false, img: '' };
  const fk = fishKey(id); // 🎣 낚은 물고기 (v467 — 그림은 낚시터 그림을 화면이 그린다)
  if (fk) return { id, emoji: kindEmoji(fk), ko: speciesOf(fk).ko, base: false, sea: false, img: '', fish: fk };
  const rk = ramenKey(id); // 🍜 라면 (v467 — 목록을 못 받았으면 이름만 「라면」 · 봉지 그림은 화면이 받아 둔 것으로)
  if (rk) { const r = ramenInfo(rk); return { id, emoji: '🍜', ko: r ? r.ko : '라면', base: false, sea: false, img: '', ramen: rk }; }
  const t = topById(id); // 🧅 라면·떡볶이 재료 (v471 — 그림 파일)
  if (t) return { id, emoji: '', ko: t.ko, base: false, sea: false, img: t.img, top: t.key };
  if (id === EGG_BEAT) return { id, emoji: '🥚', ko: '푼 달걀', base: false, sea: false, img: '' };
  const s = spiceById(id);
  return s ? { id: s.id, emoji: s.emoji, ko: s.ko, base: false, sea: true, img: s.img } : null;
}
/** 요리 정의 (모르면 null) */
export function recipeById(id) {
  return typeof id === 'string' && own(RECIPE_BY, id) ? RECIPE_BY[id] : null;
}
/** 손질 — 'cut' 쓱 그어 두 번 · 'gut' 쓱 한 번(🎣 낚은 물고기 배 가르기 · v467) · 'crack' 톡 깨기 · '' 바로 준비(양념·라면도) */
export function prepOf(id) {
  const t = topById(id); // 🧅 대파·양파·김치·어묵은 쓱 그어 썬다 (v471)
  return CUT.has(id) || (t && t.prep === 'cut') ? 'cut' : isFishId(id) ? 'gut' : CRACK.has(id) ? 'crack' : '';
}
/** 그 종을 낚았나 — dex = 고쳐 읽은 낚시 도감(lakeOf(...).dex) */
const caught = (dex, k) => isObj(dex) && own(dex, k) && isObj(dex[k]) && Number(dex[k].n) > 0;
/**
 * 그 재료를 쓸 수 있나 — 기본 재료는 늘 · 음식은 가졌으면(넣은 것 + 바구니 — 줄지 않는다) · 양념·라면은 샀으면(한 번 사면 계속) ·
 * 🎣 낚은 물고기는 도감에 한 번이라도 잡혔으면(dex — 안 주면 못 씀 · v467)
 */
export function canUse(items, id, dex = null) {
  if (own(BASE_BY, id)) return true;
  if (foodById(id)) return foodOwned(items, id) > 0;
  const fk = fishKey(id);
  if (fk) return caught(dex, fk);
  if (isRamenId(id)) return foodOwned(items, id) > 0;
  if (topById(id)) return foodOwned(items, id) > 0; // 🧅 (v471) 한 번 사면 계속
  if (id === EGG_BEAT) return foodOwned(items, F('egg')) > 0; // 🥚 푼 달걀 = 달걀이 있으면
  return !!spiceById(id) && foodOwned(items, id) > 0;
}
/** 프로필의 낚시 도감 (고쳐 읽은 것) — 요리 재료로 낚은 물고기를 볼 때 */
export const dexOf = (profile) => lakeOf(profile && profile.fishing).dex;
/**
 * 재료 줄 — 가진 음식(마트 차례) · 늘 있는 밥·식빵 · 🧂 양념(소금·꿀 + 산 양념 — 마트 차례) ·
 * 🎣 낚은 물고기(도감 차례 · v467) · 🍜 가진 라면(목록 차례 → 목록에 없는 라면은 id 차례 · v467)
 */
export function usableIngs(items, dex = null) {
  const mine = Object.keys(isObj(items) ? items : {}).filter((k) => isRamenId(k) && foodOwned(items, k) > 0);
  const listed = ramenList().map((r) => ramenId(r.key)).filter((k) => mine.includes(k));
  return {
    foods: FOODS.filter((f) => foodOwned(items, f.id) > 0).map((f) => f.id),
    base: BASE.filter((b) => !b.sea).map((b) => b.id),
    seas: [...BASE.filter((b) => b.sea).map((b) => b.id), ...SPICES.filter((s) => foodOwned(items, s.id) > 0).map((s) => s.id)],
    fish: SPECIES.filter((sp) => !sp.photo && caught(dex, sp.key)).map((sp) => `${FISH_PRE}${sp.key}`),
    ramen: [...listed, ...mine.filter((k) => !listed.includes(k)).sort()],
    tops: TOPS.filter((t) => foodOwned(items, t.id) > 0).map((t) => t.id), // 🧅 (v471 — 마트 차례)
  };
}

/** 재료·양념으로 가르기 (순수 · 차례 그대로) */
export function splitIds(ids) {
  const main = [];
  const seas = [];
  for (const id of ids) (isSeason(id) ? seas : main).push(id);
  return { main, seas };
}
/** 도구에 넣는 꼴 — 아는 재료 · 겹치지 않음 · 재료 1~4개(도마) · 양념 0~2개(접시) · 아니면 null (차례는 그대로) */
function idsOk(ids) {
  if (!Array.isArray(ids) || !ids.length || ids.length > BOARD_MAX + SEASON_MAX) return null;
  if (new Set(ids).size !== ids.length || !ids.every((id) => !!ingById(id))) return null;
  if (ids.includes(F('egg')) && ids.includes(EGG_BEAT)) return null; // 🥚 같은 달걀 둘(그대로 + 푼 것) — 가져온 기록으로만 생긴다 (Codex 325 P3)
  const { main, seas } = splitIds(ids);
  return main.length >= 1 && main.length <= BOARD_MAX && seas.length <= SEASON_MAX ? ids.slice() : null;
}
const keyOf = (ids) => [...ids].sort().join(',');

/**
 * 🌀 어울리지 않게 섞었나 (순수 · v465) — 디저트 + 고기·생선 · 🧊 얼음틀에 고기·생선·달걀·만두·피자 · 🍳🍲에 아이스크림·빙수
 * v467: 🎣 낚은 물고기는 생선과 같다 · 🍜 라면은 얼리면 · 과일·디저트와 섞으면 뒤죽박죽
 */
export function isMess(tool, ids) {
  const has = (set) => ids.some((id) => set.has(id));
  const fish = ids.some(isFishId);
  const ramen = ids.some(isRamenId);
  if (has(DESSERT) && (has(MEATFISH) || fish)) return true;
  if (ramen && (has(DESSERT) || has(FRUIT))) return true;
  if (has(SAVORY_TOP) && (has(DESSERT) || has(FRUIT))) return true; // 🧅 김치·양파·대파·어묵 + 과일·디저트 (v471)
  if (tool === 'ice' && (has(NOFREEZE) || fish || ramen)) return true;
  return (tool === 'pan' || tool === 'pot') && has(MELT);
}
/** 재료 맛 (나만의 요리 맛 셈) — 낚은 물고기는 짭짤 · 라면은 목록의 맛(모르면 짭짤) */
function ingFlavor(id) {
  if (own(ING_FLAVOR, id)) return ING_FLAVOR[id];
  if (isFishId(id)) return 'salty';
  const rk = ramenKey(id);
  if (rk) { const r = ramenInfo(rk); return r ? r.fl : 'salty'; }
  return 'savory';
}

/** 양념이 붙은 이름 · 맛 — extra = 표의 요리에 더 넣은 양념(넣은 차례) · 맛은 마지막에 넣은 양념 맛 */
const seaName = (extra) => extra.map((id) => seasonById(id).ko).join('·');
const seaFlavor = (extra, fl) => (extra.length ? seasonById(extra[extra.length - 1]).fl : fl);

/** 맞는 요리 (순수) — { recipe, extra } · 양념까지 꼭 맞는 요리 먼저 · 다음은 재료가 꼭 맞고 표의 양념을 다 넣은 요리(양념이 더 많이 맞는 쪽) · 다음은 과일만/채소만 두 가지 이상 · 없으면 null */
function findRecipe(tool, list) {
  const key = keyOf(list);
  const exact = RECIPES.find((r) => r.tool === tool && r.need && keyOf(r.need) === key);
  if (exact) return { recipe: exact, extra: [] };
  const { main, seas } = splitIds(list);
  const mk = keyOf(main);
  let best = null;
  let bestN = -1;
  for (const r of RECIPES) {
    if (r.tool !== tool || !r.need) continue;
    const s = splitIds(r.need);
    if (keyOf(s.main) !== mk || !s.seas.every((x) => seas.includes(x)) || s.seas.length <= bestN) continue;
    best = r;
    bestN = s.seas.length;
  }
  if (best) return { recipe: best, extra: seas.filter((x) => !best.need.includes(x)) };
  const any = main.length >= 2 ? RECIPES.find((r) => r.tool === tool && r.any && main.every((id) => (r.any === 'fruit' ? FRUIT : VEG).has(id))) : null;
  return any ? { recipe: any, extra: seas.slice() } : null;
}
/** 맞는 요리 (순수) — 표의 요리(양념이 더 붙어도 그 요리) · 아니면 null (뒤죽박죽·나만의 요리) */
export function matchRecipe(tool, ids) {
  const list = idsOk(ids);
  if (!list || !own(TOOLS, tool) || isMess(tool, list)) return null;
  const m = findRecipe(tool, list);
  return m ? m.recipe : null;
}

/** 나만의 요리 (순수) — 이름 = (양념) + 앞 두 재료 + 도구 끝말 · 맛 = 양념을 넣었으면 마지막 양념 맛, 아니면 재료 맛 가운데 많은 것(같으면 먼저 넣은 쪽) */
export function mixDish(tool, ids) {
  const list = idsOk(ids);
  if (!list || !own(MIX, tool)) return null;
  const { main, seas } = splitIds(list);
  const tally = {};
  const order = [];
  for (const id of main) {
    const f = ingFlavor(id);
    if (!tally[f]) order.push(f);
    tally[f] = (tally[f] || 0) + 1;
  }
  const fl = seaFlavor(seas, order.reduce((a, b) => (tally[b] > tally[a] ? b : a)));
  const name = `${main.slice(0, 2).map((id) => ingById(id).ko).join(' ')} ${MIX[tool]}`;
  return { ko: seas.length ? `${seaName(seas)} ${name}` : name, fl };
}

/**
 * 🎣 생선 요리 꼴 (순수 · v467) — 도마에 낚은 물고기 하나(🍳 팬은 🧈 버터 하나까지 함께) · 꼴에 쓰인 양념(used)은 이름 앞에 안 붙는다 · 아니면 null
 * → { key: 종, form, used }
 */
export function fishForm(tool, main, seas) {
  const fish = main.filter(isFishId);
  if (fish.length !== 1) return null;
  const others = main.filter((id) => !isFishId(id));
  const key = fishKey(fish[0]);
  const soft = !!softOf(key);
  if (tool === 'pan') {
    if (others.length === 1 && others[0] === F('butter')) return { key, form: 'butter', used: [] };
    if (others.length) return null;
    if (soft && seas.includes(S('gochujang'))) return { key, form: 'stir', used: [S('gochujang')] };
    return { key, form: 'grill', used: seas.includes('base_salt') ? ['base_salt'] : [] };
  }
  if (tool !== 'pot' || others.length) return null;
  const hot = seas.filter((x) => x === S('gochujang') || x === S('chili'));
  if (hot.length) return { key, form: 'spicy', used: hot };
  if (seas.includes(S('soy'))) return { key, form: 'braise', used: [S('soy')] };
  return { key, form: soft ? 'sukhoe' : 'clear', used: [] };
}

/** 🍜 국물 없는 라면 그릇 — 끓인 뒤 물을 따라 버리고 소스에 비빈다 (v471) */
export const RAMEN_DRY = new Set(['jjajang', 'fried', 'bibim', 'cream']);
/** 라면 그림마다 면이 놓인 자리 [가운데 x, y, 가로 반지름, 세로 반지름] (% · 다 먹은 그림과 견주어 잰 것 — v471) */
const RAMEN_SURF = { pot: [50, 50, 42, 38], red: [50, 42, 40, 30], white: [50, 43, 40, 30], udon: [50, 42, 40, 29], jjajang: [50, 49, 40, 33], fried: [50, 47, 39, 31], bibim: [49, 46, 40, 33], cream: [51, 49, 39, 32] };
/** 라면 위 고명 그림 img/cook/to_<꼴>.webp — 재료 → 꼴 · spread = 면 위에 넓게 흩어진 것(푼 달걀·송송 파) */
export const TOP_OVER = {
  [F('egg')]: 'egg', [EGG_BEAT]: 'eggbeat', [T('scallion')]: 'scallion', [T('onion')]: 'onion', [T('sprout')]: 'sprout', [T('kimchi')]: 'kimchi',
  [T('tteok')]: 'tteok', [T('fishcake')]: 'fishcake', [F('cheese')]: 'cheese', [F('dumpling')]: 'dumpling', [F('shrimp')]: 'shrimp',
};
const SPREAD = new Set(['eggbeat', 'scallion']);
/** 덩이 고명 자리(면 반지름에 견준 몫) — 넣은 차례로 · 🥚 달걀·🧀 치즈는 가운데 쪽 */
const OVER_AT = [[-0.46, -0.12], [0.44, -0.18], [0.02, 0.4], [-0.1, -0.42]];
/**
 * 라면 위 고명 그림 (순수 · v471) — bowl = 라면 그릇 꼴 · ids = 넣은 재료(라면 빼고 · 넣은 차례) → [{ k: 꼴, x, y, w }] (% · 그리는 차례 — 아래부터)
 * 푼 달걀(맨 아래로 넓게) → 덩이 고명(넣은 차례 자리) → 🥚 달걀 → 🧀 치즈 → 송송 파(맨 위로 넓게) · 고명 그림이 없는 재료는 빼고(화면이 그림 글자로)
 */
export function ramenOver(bowl, ids) {
  const [cx, cy, rx, ry] = RAMEN_SURF[bowl] || RAMEN_SURF.red;
  const ks = (Array.isArray(ids) ? ids : []).map((id) => TOP_OVER[id]).filter(Boolean);
  const out = [];
  const spread = (k) => { if (ks.includes(k)) out.push({ k, x: cx, y: cy, w: rx * 2 * 0.92 }); };
  spread('eggbeat');
  let n = 0;
  for (const k of ks) {
    if (SPREAD.has(k) || k === 'egg' || k === 'cheese') continue;
    const [ax, ay] = OVER_AT[n % OVER_AT.length];
    n += 1;
    out.push({ k, x: cx + ax * rx, y: cy + ay * ry, w: rx * 0.66 });
  }
  if (ks.includes('egg')) out.push({ k: 'egg', x: cx + rx * 0.12, y: cy + ry * 0.02, w: rx * 0.72 });
  if (ks.includes('cheese')) out.push({ k: 'cheese', x: cx - rx * 0.08, y: cy - ry * 0.05, w: rx * 0.74 });
  spread('scallion');
  return out.map((o) => ({ ...o, x: Math.round(o.x * 10) / 10, y: Math.round(o.y * 10) / 10, w: Math.round(o.w * 10) / 10 }));
}
/** 라면 이름 앞에 붙는 말 — 🥚 푼 달걀은 「달걀 푼」(v471) */
const ramenWord = (id) => (id === EGG_BEAT ? '달걀 푼' : ingById(id).ko);

/**
 * 🍜 라면 요리 (순수 · v467) — 🍲 냄비에 라면 하나(+ 다른 재료 셋까지 — 앞 둘은 이름 앞에) · 라면 둘은 목록의 숨은 짝일 때만 ·
 * 🥣 그릇에 라면 하나만 = 부숴 먹는 생라면 과자 · 아니면 null(나만의 요리로)
 * → { book, ko, fl, bowl, key: 라면 id(짝이면 첫 라면), tops, over: 라면 위 고명 그림(v471) }
 */
export function ramenDish(tool, main) {
  const rs = main.filter(isRamenId).map(ramenKey);
  if (!rs.length) return null;
  const others = main.filter((id) => !isRamenId(id));
  const info = (k) => ramenInfo(k);
  if (tool === 'bowl') {
    if (rs.length !== 1 || others.length) return null;
    const r = info(rs[0]);
    return { book: RAMEN_SNACK, ko: `부숴 먹는 ${r ? r.ko : '라면'}`, fl: r ? r.fl : 'salty', bowl: 'raw', key: rs[0], tops: [], over: [] };
  }
  if (tool !== 'pot') return null;
  let book;
  let ko;
  let fl;
  let bowl;
  if (rs.length === 1) {
    const r = info(rs[0]);
    book = ramenBookKey(rs[0]);
    ko = r ? r.ko : '라면';
    fl = r ? r.fl : 'salty';
    bowl = r ? r.bowl : 'red';
  } else if (rs.length === 2) {
    const pr = pairOf(rs[0], rs[1]);
    if (!pr) return null;
    book = ramenBookKey(pr.key);
    ko = pr.ko;
    fl = pr.fl;
    bowl = pr.bowl;
  } else return null;
  const pre = others.slice(0, 2).map(ramenWord).join(' ');
  const over = ramenOver(bowl, others);
  const drawn = new Set(over.map((o) => o.k));
  // 고명 그림이 있는 재료는 그림으로 · 없는 재료(당근 같은 것)만 그림 글자 표로 (v471)
  return { book, ko: pre ? `${pre} ${ko}` : ko, fl, bowl, key: rs[0], tops: others.filter((id) => !drawn.has(TOP_OVER[id])).slice(0, 3), over };
}

/**
 * 만든 요리 (순수) — 꼴이 틀리면 null
 * → { kind: 'recipe' | 'mess' | 'mix' | 'fish' | 'ramen', recipe: 요리 정의 | null, ko, fl, img: 그림 주소, extra: 위에 그려 줄 양념(넣은 차례), tops: 그림 위에 붙일 재료(3개까지),
 *     book: 📖 요리책 열쇠(나만의 요리면 '') , fish?: 종(생선 요리 — 화면이 낚시터 그림을 작게 얹는다), ramen?: 라면 id(봉지 그림을 작게 얹는다) }
 */
export function dishOf(tool, ids) {
  const list = idsOk(ids);
  if (!list || !own(TOOLS, tool)) return null;
  if (isMess(tool, list)) return { kind: 'mess', recipe: null, ko: MESS_KO, fl: 'odd', img: dishImg(MESS_ID), extra: [], tops: [], book: MESS_ID };
  const { main, seas } = splitIds(list);
  const fd = fishForm(tool, main, seas);
  if (fd) {
    const extra = seas.filter((x) => !fd.used.includes(x));
    const name = `${speciesOf(fd.key).ko} ${FISH_FORMS[fd.form].ko}`;
    return { kind: 'fish', recipe: null, ko: extra.length ? `${seaName(extra)} ${name}` : name, fl: seaFlavor(extra, FISH_FORMS[fd.form].fl), img: dishImg(`fish_${fd.form}`), extra, tops: [], book: fishBookKey(fd.key, fd.form), fish: fd.key, form: fd.form };
  }
  const rd = ramenDish(tool, main);
  if (rd) {
    return { kind: 'ramen', recipe: null, ko: seas.length ? `${seaName(seas)} ${rd.ko}` : rd.ko, fl: seaFlavor(seas, rd.fl), img: dishImg(`ramen_${rd.bowl}`), extra: seas.slice(), tops: rd.tops, book: rd.book, ramen: rd.key, over: rd.over, bowl: rd.bowl };
  }
  const m = findRecipe(tool, list);
  if (m) return { kind: 'recipe', recipe: m.recipe, ko: m.extra.length ? `${seaName(m.extra)} ${m.recipe.ko}` : m.recipe.ko, fl: seaFlavor(m.extra, m.recipe.fl), img: dishImg(m.recipe.id), extra: m.extra, tops: [], book: m.recipe.id };
  const x = mixDish(tool, list);
  return { kind: 'mix', recipe: null, ko: x.ko, fl: x.fl, img: dishImg(`mix_${tool}`), extra: seas, tops: main.slice(0, 3), book: '' };
}

/** 첫 타입 → 좋아하는 맛 (montypes 표 — 없으면 노말) */
export function favFlavor(monId) {
  const t = MON_TYPES[Number(monId)];
  const first = Array.isArray(t) && typeof t[0] === 'string' && own(TYPE_FLAVOR, t[0]) ? t[0] : 'normal';
  return TYPE_FLAVOR[first];
}

/** 못 만든 요리 힌트 재료 하나 (순수) — 아직 없는 재료·양념이 있으면 그것(🛒 마트로) · 다 있으면 첫 재료 → { id, shop } · any 요리면 null */
export function hintIng(recipe, items) {
  if (!recipe || !recipe.need) return null;
  const miss = recipe.need.find((id) => !canUse(items, id));
  return { id: miss || recipe.need[0], shop: !!miss };
}

/** 좋아하는 맛 기록 판 — 2 = 🌶️ 매콤(v465) 뒤에 적은 것 */
const FAV_V = 2;
/** 보관한 때(ms)의 끝 — 서기 5000년쯤 */
const AT_MAX = 1e14;
/** 보관함 바꾼 횟수의 끝 */
const REV_MAX = 1e9;

/** 보관함 고쳐 읽기 (순수 · 새 배열) — 아는 도구 · 맞는 꼴 · 보관한 때가 겹치지 않음 · 때 차례 · 12개까지 */
function boxOf(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const e of raw) {
    if (!isObj(e) || !own(TOOLS, e.t)) continue;
    const at = Number.isSafeInteger(e.at) && e.at > 0 && e.at <= AT_MAX ? e.at : 0;
    const list = idsOk(e.ids);
    if (!at || !list || seen.has(at)) continue;
    seen.add(at);
    out.push({ t: e.t, ids: list, at });
  }
  return out.sort((a, b) => a.at - b.at).slice(0, BOX_MAX);
}

/** 저장된 요리 기록 고쳐 읽기 (새 객체) — 모르는 요리·깨진 날·포켓몬 번호는 뺀다 · 🌶️ 매콤 전에 안 불꽃 포켓몬은 다시 모르는 것으로 */
export function cookOf(raw) {
  const out = { book: {}, fav: {}, fv: FAV_V, day: 0, box: [], rev: 0 };
  if (!isObj(raw)) return out;
  if (isObj(raw.book)) {
    // v467: 생선 요리·라면 열쇠도 꼴로 본다 · 라면 칸은 열쇠 차례로 RAMEN_BOOK_MAX까지(병합 차례에 따라 남는 것이 달라지지 않게)
    let nr = 0;
    for (const k of Object.keys(raw.book).filter(bookKeyOk).sort()) {
      const d = dayOk(raw.book[k]);
      if (!d) continue;
      if (RAMEN_BOOK_RE.test(k)) { if (nr >= RAMEN_BOOK_MAX) continue; nr++; }
      out.book[k] = d;
    }
  }
  if (isObj(raw.fav)) {
    // 열쇠는 0으로 시작하지 않는 번호만(「000025」 같은 깨진 열쇠가 같은 포켓몬으로 둘 생기지 않게) · 자르기 전에 번호 차례로(병합 차례에 따라 남는 것이 달라지지 않게 — Codex 274차)
    // 🌶️ (v465) fv가 2가 아닌 기록은 불꽃 타입이 「짭짤」이던 때 안 것 — 지금 좋아하는 맛이 매콤인 포켓몬은 뺀다(매콤 요리를 처음 줄 때 다시 알려 준다)
    const old = raw.fv !== FAV_V;
    const keys = Object.keys(raw.fav).filter((k) => /^[1-9]\d{0,5}$/.test(k) && dayOk(raw.fav[k]) && !(old && favFlavor(k) === 'spicy')).sort((a, b) => a - b).slice(0, FAV_MAX);
    for (const k of keys) out.fav[k] = raw.fav[k];
  }
  out.day = dayOk(raw.day);
  out.box = boxOf(raw.box);
  out.rev = Number.isSafeInteger(raw.rev) && raw.rev > 0 && raw.rev <= REV_MAX ? raw.rev : 0;
  return out;
}
/** 복사 (프로필 복사용) — 객체가 아니면 null */
export function copyCook(raw) {
  return isObj(raw) ? cookOf(raw) : null;
}
/**
 * 백업 병합 (순수) — 요리책·안 맛은 합집합(날은 이른 쪽 — 처음 만든·안 날) · 💗 날은 큰 쪽 ·
 * 🍱 보관함은 바꾼 횟수가 큰 쪽 통째로(같으면 앞쪽 — 먹은 요리가 옛 백업으로 되살아나지 않게) · 둘 다 없으면 null
 */
export function mergeCook(a, b) {
  if (!isObj(a) && !isObj(b)) return null;
  const x = cookOf(a);
  const y = cookOf(b);
  for (const k of Object.keys(y.book)) x.book[k] = x.book[k] ? Math.min(x.book[k], y.book[k]) : y.book[k];
  for (const k of Object.keys(y.fav)) x.fav[k] = x.fav[k] ? Math.min(x.fav[k], y.fav[k]) : y.fav[k];
  x.day = Math.max(x.day, y.day);
  if (y.rev > x.rev) { x.box = y.box; x.rev = y.rev; }
  return cookOf(x);
}

/** 🍳 조리대가 방에 놓였나 (서랍에 있으면 요리할 곳이 없다) */
export function kitchenPlaced(profile) {
  return houseOf(profile).rooms.some((r) => r.items.some((i) => i.id === KITCHEN_ID));
}

/**
 * 🍳 요리 다 만듦 — 표에 있는 요리·🌀 뒤죽박죽·🎣 생선 요리·🍜 라면이면 요리책에 적는다(처음이면 그날) · 나만의 요리는 적을 것 없음
 * why: 'nokitchen' 놓인 조리대가 없음(다른 화면에서 서랍에) · 'bad' 도구·재료 꼴이 틀림 · 'none' 없는 재료(다른 화면에서 🗑️ 버림 · 낚은 적 없는 물고기)
 * → { ok, rid: 요리책 열쇠 | '', isNew }
 */
export function cookRule(profile, tool, ids, now) {
  if (!kitchenPlaced(profile)) return { ok: false, why: 'nokitchen' };
  const list = idsOk(ids);
  if (!list || !own(TOOLS, tool)) return { ok: false, why: 'bad' };
  const dex = dexOf(profile);
  if (!list.every((id) => canUse(profile.items, id, dex))) return { ok: false, why: 'none' };
  const dish = dishOf(tool, list);
  const rid = dish.book; // 표의 요리 · 🌀 · 🎣 생선 요리 · 🍜 라면 (v467) — 나만의 요리면 ''
  if (!rid) return { ok: true, rid: '', isNew: false };
  const c = cookOf(profile.cook);
  if (c.book[rid]) return { ok: true, rid, isNew: false };
  c.book[rid] = dayOk(dayNum(now)) || 1;
  profile.cook = c;
  return { ok: true, rid, isNew: true };
}

/** 주기 한 번 (안에서만) — c·profile.homePlay를 고친다 → { mon, star, fl, heart, bond, known, mess } */
function giveTo(profile, c, mon, dish, now) {
  const day = dayNum(now);
  const star = dish.fl === favFlavor(mon); // 🌀 뒤죽박죽(맛 'odd')은 어떤 포켓몬도 좋아하지 않는다
  const known = star && !c.fav[String(mon)] && !!dayOk(day);
  if (known) c.fav[String(mon)] = day;
  const hp = playOf(profile.homePlay);
  const before = bondOf(hp, mon);
  const heart = !!dayOk(day) && day > c.day;
  if (heart) {
    c.day = day;
    hp.bond[String(mon)] = Math.min(BOND_MAX, before + 1);
    profile.homePlay = hp;
  }
  return { mon, star, fl: dish.fl, heart, bond: heart ? hp.bond[String(mon)] : before, known, mess: dish.kind === 'mess' };
}

/**
 * 🤝 만든 요리를 파트너에게 — 좋아하는 맛이면 star(처음이면 그 맛을 안 날을 적는다 — 화면에 「좋아하는 맛」이 보인다) ·
 * 오늘 아직 💗를 안 받았으면 +1(그날 한 번 — 지난 날보다 **뒤**인 날에만 · 시계를 되돌려도 또 받지 않게) · 🌀 뒤죽박죽도 💗는 그대로(✨만 없음)
 * why: 'nopal' 데리고 있는 파트너가 없음 · 'bad' 도구·재료 꼴이 틀림 (재료가 있는지는 안 본다 — 이미 만든 요리)
 * → { ok, mon, star, fl, heart, bond, known, mess }  (known = 좋아하는 맛을 이번에 처음 알았나)
 */
export function cookGiveRule(profile, tool, ids, now) {
  const mon = partnerOf(profile);
  if (!mon) return { ok: false, why: 'nopal' };
  const dish = dishOf(tool, ids);
  if (!dish) return { ok: false, why: 'bad' };
  const c = cookOf(profile.cook);
  const r = giveTo(profile, c, mon, dish, now);
  if (r.heart || r.known) profile.cook = c;
  return { ok: true, ...r };
}

/**
 * 🍱 다 만든 요리를 보관함에 (v465) — 12개까지 · 보관한 때는 트랜잭션 안의 시각(겹치면 한 칸 뒤로)
 * why: 'bad' 도구·재료 꼴이 틀림 · 'full' 보관함이 꽉 참 → { ok, at, n: 보관한 수 }
 */
export function cookKeepRule(profile, tool, ids, now) {
  const list = idsOk(ids);
  if (!list || !own(TOOLS, tool)) return { ok: false, why: 'bad' };
  const c = cookOf(profile.cook);
  if (c.box.length >= BOX_MAX) return { ok: false, why: 'full' };
  let at = Math.floor(Number(now));
  if (!Number.isSafeInteger(at) || at <= 0 || at > AT_MAX) at = 1;
  while (c.box.some((x) => x.at === at)) at += 1;
  c.box.push({ t: tool, ids: list, at });
  c.rev = Math.min(REV_MAX, c.rev + 1);
  profile.cook = c;
  return { ok: true, at, n: c.box.length };
}

/** 보관함에서 하나 꺼내기 (안에서만) — 없으면 null */
function takeBox(c, at) {
  const i = c.box.findIndex((x) => x.at === at);
  if (i < 0) return null;
  const e = c.box.splice(i, 1)[0];
  c.rev = Math.min(REV_MAX, c.rev + 1);
  return e;
}

/** 😋 보관한 요리 먹기 (v465) — 보상 없음(먹는 재미만) · why: 'gone' 그 요리가 없음(다른 화면에서 먹거나 줌) → { ok, t, ids } */
export function cookEatRule(profile, at) {
  const c = cookOf(profile.cook);
  const e = takeBox(c, at);
  if (!e) return { ok: false, why: 'gone' };
  profile.cook = c;
  return { ok: true, t: e.t, ids: e.ids };
}

/**
 * 🤝 보관한 요리를 지금 파트너에게 (v465) — 요리할 때 주는 것과 같다(✨ · 💗 하루 한 번)
 * why: 'nopal' 파트너가 없음(보관함은 그대로) · 'gone' 그 요리가 없음 → { ok, …주기 결과, t, ids }
 */
export function cookGiveBoxRule(profile, at, now) {
  const mon = partnerOf(profile);
  if (!mon) return { ok: false, why: 'nopal' };
  const c = cookOf(profile.cook);
  const e = takeBox(c, at);
  if (!e) return { ok: false, why: 'gone' };
  const r = giveTo(profile, c, mon, dishOf(e.t, e.ids), now);
  profile.cook = c;
  return { ok: true, ...r, t: e.t, ids: e.ids };
}
