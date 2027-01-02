// 🎵 이벤트 음악 열 곡 목록 (v487 · 2026-12-31 아버님 「퀄리티를 높여서 다른 음악들로 · 랜덤으로 · 10개」)
// 곡은 모두 이 앱을 위해 새로 쓴 것(가락·화음·편곡) — 실제 악기 녹음 모음 MuseScore_General(MIT)로 연주해 파일로 만들었다 → audio/ev/ · 알림 글은 audio/ev/LICENSE.md
// marks = 구간이 시작하는 초(마디 첫 박) — 지난번에 끊긴 곳 다음 구간부터 틀어 늘 같은 도입부가 나오지 않게 (bgm.js)
// ★ 곡을 고치면 파일 이름의 번호를 올린다 — 태블릿은 이름이 같으면 다시 받지 않는다
export const EV_DIR = './audio/ev/';
export const EV_SONGS = [
  { key: 'bike', title: '아침 자전거', about: '통기타와 피아노 팝', file: 'bike.1.m4a', sec: 75.39, marks: [0, 3.934, 19.672, 35.41, 51.148], bytes: 1016209 },
  { key: 'marimba', title: '통통 마림바', about: '마림바·뜯는 현·클라리넷', file: 'marimba.1.m4a', sec: 71.97, marks: [0, 3.75, 18.75, 33.75, 48.75], bytes: 957718 },
  { key: 'bossa', title: '살랑살랑 바람', about: '보사노바', file: 'bossa.1.m4a', sec: 73.51, marks: [0, 7.273, 21.818, 36.364, 50.909], bytes: 974399 },
  { key: 'rag', title: '장난꾸러기 래그', about: '피아노 래그타임', file: 'rag.1.m4a', sec: 61.95, marks: [0, 5.161, 15.484, 25.806, 36.129, 46.452], bytes: 835776 },
  { key: 'funk', title: '펑키 고양이', about: '베이스가 통통 튀는 펑크', file: 'funk.1.m4a', sec: 92.6, marks: [0, 9.231, 27.692, 46.154, 64.615], bytes: 1251754 },
  { key: 'calypso', title: '바다 칼립소', about: '스틸 드럼', file: 'calypso.1.m4a', sec: 79.89, marks: [0, 8.136, 24.407, 40.678, 56.949], bytes: 1082498 },
  { key: 'march', title: '꼬마 행진곡', about: '나팔과 작은북', file: 'march.2.m4a', sec: 75.39, marks: [0, 3.934, 19.672, 35.41, 51.148], bytes: 1013925 },
  { key: 'swing', title: '재즈 발걸음', about: '걷는 베이스와 스윙', file: 'swing.1.m4a', sec: 71.64, marks: [0, 6.575, 26.301, 46.027], bytes: 962062 },
  { key: 'rocket', title: '별빛 로켓', about: '신나는 댄스 팝', file: 'rocket.1.m4a', sec: 76.89, marks: [0, 7.619, 22.857, 38.095, 53.333], bytes: 1044610 },
  { key: 'country', title: '시골길 소풍', about: '밴조와 통기타 컨트리', file: 'country.1.m4a', sec: 77.8, marks: [0, 6.4, 19.2, 32, 44.8, 57.6], bytes: 1051203 },
];
/** 🏆 명예의 전당에서만 나오는 곡 (v490) — 섞어 트는 열 곡에는 안 든다(hallview.js가 직접 튼다) */
export const HALL_SONG = { key: 'hall', title: '명예의 전당', about: '나팔·호른·현', file: 'hall.2.m4a', sec: 78.25, marks: [0], bytes: 1039395 };
/** 🚀 로켓단이 나타났을 때만 나오는 전투곡 (v493 · 2027-01-01 아버님 「긴박한 전투의 음악 같은」) — bgm.play('rocket') · 이름표(key)는 위 열 곡과 겹치지 않게 */
export const ROCKET_SONGS = [
  { key: 'raid', title: '습격 경보', about: '나팔과 팀파니, 끊어 켜는 현', file: 'raid.1.m4a', sec: 73.44, marks: [0, 2.892, 14.458, 26.024, 37.59, 49.157, 60.723], bytes: 981448 },
  { key: 'duel', title: '하늘 위 결투', about: '록 기타와 드럼', file: 'duel.1.m4a', sec: 71.83, marks: [0, 3.077, 15.385, 27.692, 40, 52.308], bytes: 964031 },
  { key: 'chase', title: '열기구 추격전', about: '통통 뛰는 피아노와 나팔', file: 'chase.1.m4a', sec: 68.87, marks: [0, 3.582, 17.91, 32.239, 46.567], bytes: 930767 },
];
