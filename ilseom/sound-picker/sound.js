// 일섬 칼소리. 실제 검을 부딪힌 녹음 한 개(rec/sword.mp3)에서 구간만 잘라 그대로 쓴다.
// 녹음: "sword against sword" Fenodyrie, freesound.org/s/568790 (CC0)
// 음높이, 빠르기, 울림은 바꾸지 않는다(패배의 '낮게 가라앉은'만 예외). 하는 일은 자르기, 크기 맞추기, 끝을 부드럽게 줄이기뿐이다.
// 녹음에 없는 바람 소리(air)만 계산해서 만든다. 번쩍임 신호는 glint/ 의 다른 CC0 음원을 쓴다(src).
const SR = 44100;

// 녹음의 from~to 초를 t초에 놓는다. a 크기, o.sp 불꽃이 튈 시각들, o.slide 미끄러지는 소리
const cut = (from, to, a = 1, t = 0, o = {}) => ({ k: 'cut', from, to, a, t, sp: [0], ...o });
// 바람 소리. f0에서 f1로 높이가 움직이고 pk(0~1)에서 가장 세다
const air = (t, d, a, f0, f1, q = 1.4, pk = .6) => ({ k: 'air', t, d, a, f0, f1, q, pk });
const S = { slide: 1 };
// 번쩍임 음원을 변조한 소리. rate 빠르기와 높이(1보다 작으면 낮고 길다), bend 끝날 때의 rate, trem 떨림(초당 횟수), rev 거꾸로
const mod = (src, from, to, rate, o = {}, a = 1, t = 0) => cut(from, to, a, t, { src, rate, ...o });
const span = e => (e.to - e.from) / ((e.rate || 1) + (e.bend || e.rate || 1)) * 2;

// lv 전체 크기, max 이 시간 안에 끝냄(초), steps 재반격 1, 2, 3합
const SOUNDS = [
  { id: 'block', group: 'clash', name: '막기 성공', when: '빠른 베기를 막았을 때', v: [
    { name: '짧게 챙', lv: .85, e: [cut(59.65, 60.23)] },
    { name: '또렷하게 챙', lv: .85, e: [cut(16.15, 16.73)] },
    { name: '여운 있게 챙~', lv: .85, e: [cut(10.23, 10.97)] }] },
  { id: 'break', group: 'clash', name: '막기가 깨짐', when: '강한 베기를 막으려 했을 때', v: [
    { name: '낮고 짧게', lv: 1, e: [cut(35.55, 36.47)] },
    { name: '세게 챙', lv: 1, e: [cut(60.24, 61.42)] },
    { name: '부딪히고 밀림', lv: 1, e: [cut(2.63, 3.72, 1, 0, { sp: [0, .2] })] }] },
  { id: 'parry', group: 'clash', name: '쳐내기 성공', when: '가장 어려운 방어', v: [
    { name: '가장 긴 챙~~', lv: 1, e: [cut(54.97, 57.4)] },
    { name: '맑은 챙~', lv: 1, e: [cut(64.82, 65.61)] },
    { name: '높고 날카롭게', lv: 1, e: [cut(65.62, 67.02)] }] },
  { id: 'lock', group: 'clash', name: '칼이 맞물림', when: '힘겨루기가 시작될 때', v: [
    { name: '세게 맞물림', lv: .95, e: [cut(26.06, 27.6)] },
    { name: '부딪히고 다시 닿음', lv: .95, e: [cut(42.67, 43.99)] },
    { name: '짧게 맞물림', lv: .95, e: [cut(50.48, 52)] }] },
  { id: 'grind', group: 'clash', name: '칼을 맞대고 밀기', when: '힘겨루기 중 버틸 때', v: [
    { name: '밀고 또 밀기', lv: .55, e: [cut(10.97, 12.6, 1, 0, S)] },
    { name: '천천히 미끄러짐', lv: .55, e: [cut(13.79, 15.6, 1, 0, S)] },
    { name: '짧게 스르릉', lv: .55, e: [cut(2.83, 3.71, 1, 0, S)] }] },
  { id: 'guard', group: 'clash', name: '밀어내고 버팀', when: '힘겨루기에서 가드', v: [
    { name: '밀어내며 챙', lv: .8, e: [cut(3.72, 4.44)] },
    { name: '받치며 챙', lv: .8, e: [cut(63.88, 64.81)] },
    { name: '흘려보냄', lv: .75, e: [cut(18.18, 18.87, 1, 0, S)] }] },
  { id: 'counter', group: 'clash', name: '재반격', when: '힘겨루기에서 되밀 때 (3합 이어서)', rally: true, v: [
    { name: '짧고 날카롭게', lv: 1, steps: [[cut(18.88, 19.43)], [cut(20.94, 21.36)], [cut(49.48, 50.47)]] },
    { name: '여운 있게', lv: 1, steps: [[cut(30.93, 31.75)], [cut(53.37, 54.27)], [cut(62.16, 63.28)]] },
    { name: '낮고 단단하게', lv: 1, steps: [[cut(37.55, 38.05)], [cut(36.95, 37.54)], [cut(54.28, 54.96)]] }] },
  { id: 'twin', group: 'clash', name: '연달아 두 번', when: '쌍검사의 연속 공격', v: [
    { name: '챙챙~', lv: .9, e: [cut(25.71, 27.6, 1, 0, { sp: [0, .34] })] },
    { name: '짧게 챙챙', lv: .9, e: [cut(17.35, 18.17, 1, 0, { sp: [0, .34] })] },
    { name: '챙 스릉', lv: .9, e: [cut(5.56, 6.9, 1, 0, { sp: [0, .2] })] }] },

  { id: 'flash', group: 'blade', name: '번쩍임 신호', when: '막아야 할 순간 직전 (0.1초)', v: [
    { name: '샤링', lv: .5, e: [cut(.01, .75, 1, 0, { src: '529019' })] },
    { name: '스칭~', lv: .5, e: [cut(2.64, 3.5, 1, 0, { src: '641389' })] },
    { name: '스르칭~', lv: .5, e: [cut(2.88, 3.7, 1, 0, { src: '641388' })] },
    { name: '만화처럼 칭', lv: .5, e: [cut(.11, .8, 1, 0, { src: '440576' })] },
    { name: '슥 칭', lv: .5, e: [cut(.42, 1.1, 1, 0, { src: '435789' })] },
    { name: '종처럼 댕~', lv: .5, e: [cut(.01, 1.3, 1, 0, { src: '435074' })] }] },
  { id: 'gold', group: 'blade', name: '강한 베기 신호', when: '막으면 안 될 때 (금색 번쩍)', v: [
    { name: '낮은 샤링', lv: .7, e: [mod('529019', .01, .8, .55)] },
    { name: '무거운 스칭', lv: .7, e: [mod('641389', 2.68, 3.4, .5)] },
    { name: '떨리는 스르칭', lv: .7, e: [mod('641388', 2.93, 3.6, .55, { trem: 16 })] },
    { name: '가라앉는 칭', lv: .7, e: [mod('440576', .11, .7, .5, { bend: .32 })] },
    { name: '낮은 슥 칭', lv: .7, e: [mod('435789', .47, 1, .5)] },
    { name: '큰 종처럼 뎅~', lv: .7, e: [mod('435074', .01, .75, .42)] },
    { name: '낮게 긁힘 (전에 고른 것)', lv: .7, e: [cut(38.06, 38.7, 1, 0, S)] }] },
  { id: 'ready', group: 'blade', name: '칼을 듦', when: '공격 준비 동작', v: [
    { name: '올라가는 샤링', lv: .4, e: [mod('529019', .01, .7, .75, { bend: 1.15 })] },
    { name: '올라가는 스칭', lv: .4, e: [mod('641389', 2.62, 3.4, .75, { bend: 1.1 })] },
    { name: '느린 스르칭', lv: .4, e: [mod('641388', 2.88, 3.6, .8)] },
    { name: '부드러운 칭', lv: .35, e: [mod('440576', .11, .75, .65, { bend: .95 })] },
    { name: '느린 슥 칭', lv: .4, e: [mod('435789', .3, .95, .8, { bend: 1.1 })] },
    { name: '스며드는 종', lv: .35, e: [mod('435074', .01, .6, .8, { rev: 1 })] },
    { name: '스르릉 (전에 고른 것)', lv: .4, e: [cut(4.95, 5.55, 1, 0, S)] }] },
  { id: 'win', group: 'end', name: '승리', when: '마지막 한칼로 이겼을 때', v: [
    // 세 번 부딪히고, 마지막 타격 직전에 휙(air)이 들어간다
    { name: '챙챙, 휙 챙~', lv: 1, e: [cut(20.94, 21.16, .75), cut(50.48, 50.72, .85, .19), air(.36, .24, .6, 900, 4600, 1.4, .8), cut(71.76, 73.4, 1, .58)] },
    { name: '점점 빠르게, 휙 챙~', lv: 1, e: [cut(42.67, 43.17, .75), cut(33.09, 33.5, .85, .52), air(.74, .22, .6, 1200, 5200, 1.4, .8), cut(65.62, 67.02, 1, .94)] },
    { name: '챙챙챙~ 하고 휙', lv: 1, e: [cut(33.09, 33.32, .8), cut(20.94, 21.2, .85, .22), cut(64.82, 65.61, 1, .44), air(.5, .3, .55, 4200, 900, 1.3, .3)] },
    { name: '한칼 뒤 여운 (전에 고른 것)', lv: 1, e: [cut(71.76, 74.2)] }] },
  { id: 'lose', group: 'end', name: '패배', when: '칼을 놓치고 쓰러질 때', v: [
    { name: '느리게 세 번, 휙', lv: .85, e: [cut(63.88, 64.4, 1), cut(62.16, 62.7, .9, .6), air(.98, .42, .6, 1500, 320, 1.1, .75), cut(59.65, 60.23, .85, 1.36)] },
    { name: '점점 힘이 빠짐, 휙', lv: .85, e: [cut(54.97, 55.4, 1), cut(10.23, 10.7, .75, .48), air(.98, .5, .5, 1300, 280, 1.1, .75), cut(18.18, 18.87, .5, 1.42)] },
    { name: '낮게 가라앉은 세 번, 휙', lv: .85, e: [mod('sword', 63.88, 64.4, .72, {}, 1), mod('sword', 62.16, 62.75, .66, {}, .9, .62), air(1.05, .46, .6, 1200, 240, 1.1, .75), mod('sword', 59.65, 60.23, .58, {}, .85, 1.46)] },
    { name: '두 번 부딪힘 (전에 고른 것)', lv: .85, e: [cut(34.86, 36.46, 1, 0, { sp: [0, .69] })] }] },

  { id: 'swing', group: 'wind', name: '휘두름', when: '칼이 지나가는 순간', v: [
    { name: '얇게 쉭', lv: .4, e: [air(0, .2, 1, 1300, 4600, 1.8, .6)] },
    { name: '무겁게 부웅', lv: .45, e: [air(0, .32, 1, 260, 1300, 1.1, .65)] },
    { name: '짧게 휙', lv: .4, e: [air(0, .14, 1, 900, 3800, 1.4, .6)] },
    { name: '휙 샤링', lv: .45, e: [air(0, .14, 1, 900, 3800, 1.4, .6), mod('529019', .01, .6, 1.35, {}, .4, .05)] }] },
  { id: 'dodge', group: 'wind', name: '피하기 성공', when: '칼이 빗나갈 때', v: [
    { name: '코앞을 스침', lv: .45, e: [air(0, .17, 1, 3600, 1000, 1.8, .3)] },
    { name: '칼끝만 닿음', lv: .5, e: [air(0, .18, .5, 2800, 900, 1.6, .35), cut(33.09, 33.5, .5, .04)] },
    { name: '크게 물러남', lv: .45, e: [air(0, .28, 1, 2400, 600, 1.2, .3)] },
    { name: '물러나며 스칭', lv: .45, e: [air(0, .28, 1, 2400, 600, 1.2, .3), mod('641389', 2.64, 3.3, 1.25, {}, .4, .06)] }] },
  { id: 'hurt', group: 'wind', name: '베임', when: '방어에 실패했을 때', v: [
    { name: '짧게 베임', lv: .8, e: [air(0, .16, 1, 1500, 300, .8, .1)] },
    { name: '깊게 베임', lv: .8, e: [air(0, .1, .7, 1200, 5000, 1.5, .8), air(.08, .22, 1.1, 2600, 350, .7, .06)] },
    { name: '챙 하고 뚫림', lv: .9, e: [cut(12.61, 13.1, 1), air(.09, .2, .8, 1400, 300, .8, .08)] }] },
  { id: 'fooled', group: 'wind', name: '속았다', when: '속임 동작에 먼저 눌렀을 때', v: [
    { name: '헛막고 베임', lv: .8, e: [air(0, .14, .6, 2200, 700, 1.5, .3), air(.27, .16, 1, 1500, 320, .8, .08)] },
    { name: '챙 하고 베임', lv: .85, e: [cut(19.84, 20.2, .5), air(.27, .16, 1, 1500, 320, .8, .08)] },
    { name: '스릉 빠지고 베임', lv: .85, e: [cut(4.95, 5.3, .5, 0, S), air(.27, .16, 1, 1500, 320, .8, .08)] }] },
];

// 음악. rms 크기를 db에 맞춘다. loop 는 끝과 처음을 겹쳐 이어 돈다
const MUSIC = [
  { id: 'm_intro', name: '인트로', when: '게임 첫 화면, 가을 저녁노을', shot: 'intro', loop: 1, db: -20, fall: 1, v: [
    { name: '쓸쓸한 피리', f: 'fall1' }, { name: '잔잔한 고토', f: 'fall2' }, { name: '숨소리 섞인 피리', f: 'fall3' }, { name: '낮은 나무 피리', f: 'fall4' }] },
  { id: 'm_start', name: '판이 시작될 때', when: '상대 이름이 나오고 "승부!"가 뜰 때까지, 약 3초', shot: 'ready', v: [
    { name: '고토와 큰북', win: 'start' }, { name: '큰북만', win: 'start2' }, { name: '소라 나팔과 큰북', win: 'start3' }] },
  { id: 'm_duel', name: '대결 중', when: '고요한 심장박동 같은 북', shot: 'grind', loop: 1, v: [
    { name: '느린 심장박동', beat: { f: 'drum1', every: 1.8, dub: .36 } }, { name: '더 고요하게', beat: { f: 'drum2', every: 3.4 } }, { name: '긴장한 심장박동', beat: { f: 'drum1', every: 1.15, dub: .28 } }, { name: '음악 없이' }] },
  { id: 'm_win', name: '이겼을 때', when: '승리 화면', shot: 'win', db: -17, v: [
    { name: '소라 나팔과 큰북', win: 'horn' }, { name: '무사들의 함성', win: 'cheer' }, { name: '고토와 큰북', win: 'koto' }, { name: '축제 북과 피리', f: 'win1' }] },
  { id: 'm_next', name: '이기고 다음 상대로', when: '연속 결투에서 다음 상대가 나오기 전, 약 5초', shot: 'win', v: [
    { name: '짧은 소라 나팔', win: 'next' }, { name: '북과 함성', win: 'next2' }, { name: '고토와 큰북', win: 'next3' }] },
  { id: 'm_lose', name: '졌을 때', when: '패배 화면', shot: 'lose', db: -18, v: [
    { name: '샤쿠하치와 고토', tune: 'both' }, { name: '고토 한 줄', tune: 'koto' }, { name: '사라지는 샤쿠하치', f: 'lose3' }, { name: '쓸쓸한 피리', f: 'lose4' }] },
];
// 지금 게임에 들어 있는 소리(몇 번째 후보인지). AUTO 는 아빠가 고르지 않았는데 임의로 만들어 넣은 것
const INGAME = { m_intro: 1, m_start: 0, m_duel: 2, m_win: 0, m_next: 0, m_lose: 1, block: 1, break: 2, parry: 2, lock: 0, grind: 0, guard: 1, counter: 2, twin: 0, flash: 0, gold: 0, ready: 0, win: 1, lose: 1, swing: 3, dodge: 0, hurt: 1, fooled: 0 };
const AUTO = ['m_start', 'm_next'];
// 심장박동. 북을 한 번 친 녹음을 '쿵-쿵 …' 간격으로 놓는다. every 한 박동의 길이, dub 두 번째 쿵까지의 시간
async function heartbeat({ f, every, dub }) {
  const [l, r] = await loadMp3('mus/' + f + '.mp3'), mid = l.map((v, i) => (v + r[i]) / 2), src = [mid, mid], top = peak(src); let on = 0; // 가운데에서 들리게 합친다
  while (Math.abs(src[0][on]) < top * .3) on++;
  on = Math.max(0, on - .012 * SR | 0);
  const n = src[0].length - on, k = 1 - Math.exp(-2 * Math.PI * 700 / SR);
  const hits = src.map(x => { const y = new Float32Array(n); let a = 0; for (let i = 0; i < n; i++) { a += k * (x[on + i] - a); y[i] = a * Math.min(1, i / 200) * Math.min(1, (n - i) / (n * .5)); } return y; }); // 딱딱한 '딱' 소리만 살짝 눌러 부드럽게
  const g = .34 / peak(hits), len = every * 4 * SR | 0, out = [new Float32Array(len), new Float32Array(len)];
  [1, .9, .96, .86].forEach((v, j) => { for (const [t, a] of dub ? [[0, v], [dub, v * .6]] : [[0, v]]) for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) out[c][((j * every + t + .05) * SR + i | 0) % len] += hits[c][i] * a * g; });
  return out;
}
// 패배 가락. 일본 전통 음계(레, 미b, 솔, 라, 시b)로 천천히 내려와 낮은 '레'에서 끝난다
// [시각(초), 가온다에서 몇 반음, 크기]
const TUNE = {
  koto: [[.1, 9, .8], [1, 10, .65], [1.6, 9, .75], [2.8, 7, .7], [3.7, 3, .85], [5.3, 2, .9], [5.42, -10, .5], [7.3, -3, .3], [7.9, -10, .45]],
  both: [[1.5, 2, .55], [2.5, 3, .55], [3.15, 2, .55], [4.7, 7, .6], [5.6, 3, .8], [7.3, 2, .9], [7.44, -10, .5]],
};
async function lament(kind) {
  const [kc, kg, sh] = await Promise.all(['kotoc', 'kotog', 'shaku'].map(f => loadMp3('mus/' + f + '.mp3')));
  const len = (kind === 'both' ? 12 : 11.5) * SR | 0, out = await autumn(len);
  const put = (src, t, ratio, amp, hold) => { const top = peak(src); let on = 0; while (Math.abs(src[0][on]) < top * .05) on++; on = Math.max(0, on - 200);
    for (let c = 0; c < 2; c++) for (let i = 0, s = t * SR | 0; s + i < len; i++) { const p = on + i * ratio, k = p | 0; if (k + 1 >= src[c].length) break; const rest = (src[c].length - p) / ratio; out[c][s + i] += (src[c][k] + (src[c][k + 1] - src[c][k]) * (p - k)) * amp / top * Math.min(1, i / (hold ? 3000 : 60), rest / 8000); } };
  if (kind === 'both') put(sh, 0, 440 / 401, .34, 1);
  for (const [t, n, a] of TUNE[kind]) n > 4 ? put(kg, t, Math.pow(2, (n - 7) / 12), a * .6) : put(kc, t, Math.pow(2, n / 12), a * .6);
  const z = 2.2 * SR, g = Math.min(1.4, .8 / peak(out)); for (const x of out) for (let i = 0; i < len; i++) x[i] *= g * Math.min(1, i / 4000, (len - i) / z);
  return out;
}
// 승리 음악. 전장의 소라 나팔(호라가이), 큰북, 함성, 고토를 시각에 맞춰 놓는다
// D 큰북, d 작은북, h 함성, K 고토(반음), H 나팔(녹음의 몇 초부터, 길이)
const roll = (t, end, n, a0, a1) => Array.from({ length: n }, (_, i) => { const x = i / n; return ['d', t + (end - t) * (1 - Math.pow(1 - x, 1.7)), a0 + (a1 - a0) * x]; });
const HIT = [['d', 1.45, .4], ['d', 1.75, .48], ['d', 1.98, .56], ['d', 2.16, .64], ['d', 2.3, .7], ['D', 2.47, 1]];
const WIN = {
  start: { len: 5.4, e: [['D', 0, .7], ['K', .05, .75, 2], ['K', .7, .55, 9], ['K', .88, .55, 10], ['K', 1.06, .65, 14], ...HIT, ['K', 2.47, .75, 2], ['K', 2.5, .65, 9], ['K', 2.53, .75, 14]] },
  start2: { len: 5.4, e: [['D', 0, .8], ['D', .8, .65], ...HIT] },
  start3: { len: 5.4, e: [['D', 0, .8], ['H', .1, .8, .15, 2.3], ...HIT] },
  next: { len: 6.4, e: [['D', 0, .8], ['H', .1, .85, .15, 2.6], ['d', 1.5, .45], ['d', 1.85, .55], ...roll(2.25, 3.25, 9, .3, .75), ['D', 3.4, 1], ['h', 3.42, .65]] },
  next2: { len: 6.4, e: [['D', 0, .9], ['d', .5, .4], ['h', .9, .5], ['d', .9, .6], ['h', 1.7, .55], ['d', 1.7, .6], ...roll(2.25, 3.25, 9, .3, .75), ['D', 3.4, 1], ['h', 3.42, .75]] },
  next3: { len: 6.4, e: [['K', .05, .5, 7], ['K', .27, .5, 9], ['K', .49, .55, 12], ['K', .71, .6, 14], ['K', .93, .65, 16], ['K', 1.2, .8, 19], ['D', 1.2, .8], ['K', 1.8, .6, 16], ['K', 2.05, .6, 14], ...roll(2.25, 3.25, 9, .25, .65), ['K', 3.4, .7, 7], ['K', 3.44, .7, 14], ['K', 3.48, .8, 19], ['D', 3.4, 1]] },
  horn: { len: 10.5, e: [['D', 0, .8], ['H', .1, .75, .15, 2.6], ['d', 1.5, .4], ['d', 1.85, .5], ['D', 2.6, .75], ['H', 2.7, .9, 7.1, 3.6], ['d', 4.1, .45], ['d', 4.45, .55], ...roll(4.9, 6.3, 11, .3, .75), ['D', 6.45, 1], ['h', 6.47, .55], ['d', 7.15, .5], ['d', 7.4, .6], ['D', 7.7, 1], ['h', 7.72, .7]] },
  cheer: { len: 10.5, e: [['D', 0, .9], ['d', .5, .4], ['h', .9, .5], ['d', .9, .6], ['h', 1.7, .55], ['d', 1.7, .6], ['h', 2.5, .75], ['D', 2.5, 1], ['d', 3.3, .4], ['h', 3.7, .55], ['d', 3.7, .65], ['h', 4.5, .6], ['d', 4.5, .65], ['h', 5.3, .85], ['D', 5.3, 1], ['H', 5.45, .8, 7.1, 3.6], ['d', 6.5, .4], ['d', 6.85, .5], ['D', 7.6, .9]] },
  koto: { len: 10, e: [['K', .1, .5, 7], ['K', .32, .5, 9], ['K', .54, .55, 12], ['K', .76, .6, 14], ['K', .98, .65, 16], ['K', 1.25, .8, 19], ['D', 1.25, .9], ['d', 1.95, .4], ['K', 2.15, .6, 16], ['K', 2.45, .6, 14], ['K', 2.75, .65, 12], ['D', 2.75, .6], ['K', 3.35, .6, 14], ['K', 3.65, .65, 16], ['K', 4.05, .8, 19], ['D', 4.05, .7], ...roll(4.5, 5.7, 9, .25, .65), ['K', 5.85, .7, 7], ['K', 5.89, .7, 14], ['K', 5.93, .8, 19], ['D', 5.85, 1], ['h', 5.87, .45], ['D', 6.75, .7]] },
};
async function triumph(kind) {
  const names = ['drum2', 'drum1', 'shout', 'kotog', 'horagai'], S = Object.fromEntries(await Promise.all(names.map(async n => [n, await loadMp3('mus/' + n + '.mp3')])));
  for (const n of ['drum1', 'drum2']) { const [l, r] = S[n], mid = l.map((v, i) => (v + r[i]) / 2); S[n] = [mid, mid]; }
  const { len: sec, e } = WIN[kind], len = sec * SR | 0, out = [new Float32Array(len), new Float32Array(len)];
  const put = (src, t, amp, rate, from, dur, soft) => { const top = peak(src); let on = from * SR | 0;
    if (!soft) { while (Math.abs(src[0][on]) < top * .3) on++; on = Math.max(0, on - 400); }
    const n = Math.min(len - (t * SR | 0), (dur || 99) * SR | 0, (src[0].length - on - 2) / rate | 0), a = soft ? 5000 : 80, z = soft ? 22000 : Math.min(9000, n / 3);
    for (let c = 0; c < 2; c++) for (let i = 0, s = t * SR | 0; i < n; i++) { const p = on + i * rate, k = p | 0; out[c][s + i] += (src[c][k] + (src[c][k + 1] - src[c][k]) * (p - k)) * amp / top * Math.min(1, i / a, (n - i) / z); } };
  let turn = 0;
  for (const [k, t, a, x, y] of e) {
    if (k === 'D') put(S.drum2, t, a * .8, 1, 0);
    else if (k === 'd') put(S.drum1, t, a * .8, 1, 0);
    else if (k === 'K') put(S.kotog, t, a * .5, Math.pow(2, (x - 7) / 12), 0);
    else if (k === 'H') put(S.horagai, t, a * .5, 392 / 387, x, y, 1);
    else [.94, 1.03, .87].forEach((v, i) => put(S.shout, t + [0, .025, .045][(i + turn) % 3], a * .42, v, 0)); // 여러 명처럼 겹친다
    turn++;
  }
  const z = 2.5 * SR, g = .85 / peak(out); for (const x of out) for (let i = 0; i < len; i++) x[i] *= g * Math.min(1, (len - i) / z);
  return out;
}
let fallBed = null;
// 가을 배경: 억새 바람과 풀벌레. 낮은 웅웅거림을 걷어 내고 처음과 끝을 이어 len 길이로 돌린다
async function autumn(len) {
  fallBed ??= Promise.all([['reeds', 700, -48], ['insects', 1500, -53]].map(async ([f, hz, db]) => {
    const src = await loadMp3('mus/' + f + '.mp3'), k = Math.exp(-2 * Math.PI * hz / SR), skip = SR * .1 | 0;
    const chs = src.map(x => { const y = new Float32Array(x.length - skip); let a = 0, b = 0, p = 0, q = 0, far = 0; for (let i = 0; i < y.length; i++) { const v = x[i + skip]; a = k * (a + v - p); p = v; b = k * (b + a - q); q = a; far += .38 * (b - far); y[i] = far; } /* far: 높은 소리를 눌러 멀리서 들리게 */ return y; });
    let e = 0; for (const y of chs) for (const v of y) e += v * v;
    return { chs, g: Math.pow(10, db / 20) / Math.sqrt(e / 2 / chs[0].length) };
  }));
  const out = [new Float32Array(len), new Float32Array(len)], X = 2 * SR;
  for (const { chs, g } of await fallBed) {
    const N = Math.max(1, Math.round(len / (chs[0].length - X))), hop = Math.ceil(len / N), L = Math.min(hop + X, chs[0].length);
    for (let c = 0; c < 2; c++) for (let j = 0; j < N; j++) for (let i = 0; i < L; i++) out[c][(j * hop + i) % len] += chs[c][i] * g * Math.sqrt(Math.min(1, i / X, (L - i) / X));
  }
  return out;
}
async function loadMusic(m, vi) {
  if (m.v[vi].win) return triumph(m.v[vi].win);
  if (m.v[vi].tune) return lament(m.v[vi].tune);
  if (m.v[vi].beat) return heartbeat(m.v[vi].beat);
  if (m.fall) { // 바람 소리로 시작해 2.5초 뒤 가락이 들어오고, 가락이 끝나면 다시 바람만 남는다
    const src = await loadMp3('mus/' + m.v[vi].f + '.mp3'), skip = SR * .06 | 0, n = src[0].length - skip, lead = 2.5 * SR | 0, len = n + lead + SR;
    const out = await autumn(len); let e = 0; for (const x of src) for (let i = skip; i < x.length; i++) e += x[i] * x[i];
    for (const x of out) for (let i = 0; i < len; i++) x[i] *= 1 - .5 * Math.max(0, Math.min(1, (i - lead) / (1.5 * SR), (len - 1.5 * SR - i) / (2 * SR))); // 가락이 나오면 배경은 절반으로
    const g = Math.min(Math.pow(10, m.db / 20) / Math.sqrt(e / 2 / n), .75 / peak(src));
    src.forEach((x, c) => { for (let i = 0; i < n; i++) out[c][lead + i] += x[skip + i] * g * Math.min(1, i / SR, (n - i) / (2.5 * SR)); });
    return out;
  }
  const src = await loadMp3('mus/' + m.v[vi].f + '.mp3'), skip = SR * .06 | 0, X = m.loop ? 1.5 * SR | 0 : 0, n = src[0].length - skip - X;
  const out = src.map(x => { // 앞 0.06초는 자른 자리의 잡음이라 버린다
    const y = x.slice(skip, skip + n);
    if (X) for (let i = 0; i < X; i++) { const t = i / X; y[i] = y[i] * Math.sqrt(t) + x[skip + n + i] * Math.sqrt(1 - t); }
    else { const a = SR * .08, z = SR * 1.6; for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / a) * Math.min(1, (n - i) / z); }
    return y;
  });
  let e = 0; for (const x of out) for (let i = 0; i < n; i++) e += x[i] * x[i];
  const g = Math.min(Math.pow(10, m.db / 20) / Math.sqrt(e / 2 / n), .85 / peak(out));
  for (const x of out) for (let i = 0; i < n; i++) x[i] *= g;
  return out;
}

let REC = null, shift = 0;
const GLINT = {};
const FIRST = 29987; // 첫 타격이 시작되는 표본 번호(기준 브라우저)
const firstHit = x => { for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > .1) return i; return 0; };
async function loadMp3(url) {
  const res = await fetch(url); if (!res.ok) throw Error(url);
  const b = await new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, SR).decodeAudioData(await res.arrayBuffer());
  return [b.getChannelData(0), b.getChannelData(b.numberOfChannels > 1 ? 1 : 0)];
}
async function loadRec(url = 'rec/sword.mp3') {
  const [sword] = await Promise.all([loadMp3(url), ...['529019', '641389', '641388', '440576', '435789', '435074'].map(async n => { GLINT[n] = await loadMp3('glint/' + n + '.mp3'); })]);
  REC = sword;
  shift = firstHit(REC[0]) - FIRST; // 브라우저마다 mp3 앞머리 길이가 조금 달라서 맞춘다
  if (Math.abs(shift) > SR * .1) shift = 0;
  GLINT.sword = REC; // 패배의 '낮게 가라앉은'만 검 녹음을 느리게 읽는다
}

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const peak = chs => { let m = 0; for (const x of chs) for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > m) m = v; } return m; };
const events = (id, vi, step = 0) => { const v = SOUNDS.find(s => s.id === id).v[vi]; return v.steps ? v.steps[step] : v.e; };
const PRE = .008; // 타격 직전 8ms부터 잘라 첫 순간을 살린다

// [왼쪽, 오른쪽] Float32Array 를 돌려준다
function render(id, vi, step = 0) {
  const v = SOUNDS.find(s => s.id === id).v[vi], ev = events(id, vi, step);
  const len = v.max || Math.max(...ev.map(e => e.t + (e.k === 'cut' ? span(e) + PRE : e.d))) + .01, n = len * SR | 0;
  const out = [new Float32Array(n), new Float32Array(n)];
  ev.forEach((e, k) => {
    const s = e.t * SR | 0, part = [0, 0];
    if (e.rate) { // 변조: 읽는 빠르기를 rate 에서 bend 로 옮겨 가며 읽는다
      const R = GLINT[e.src], m = Math.min(n - s, span(e) * SR | 0), r1 = e.bend || e.rate, L = R[0].length, fo = m * .45;
      for (let c = 0; c < 2; c++) { const x = part[c] = new Float32Array(m); let q = (e.rev ? e.to : e.from) * SR + (e.src === 'sword' ? shift - PRE * SR : 0);
        for (let i = 0; i < m; i++) { const k = q | 0; if (k >= 0 && k + 1 < L) x[i] = (R[c][k] + (R[c][k + 1] - R[c][k]) * (q - k)) * Math.min(1, i / (e.rev ? 2000 : 60)) * Math.min(1, (m - i) / (e.rev ? 3000 : fo)) * (e.trem ? .72 + .28 * Math.cos(2 * Math.PI * e.trem * i / SR) : 1);
          const v = e.rate + (r1 - e.rate) * i / m; q += e.rev ? -v : v; } }
    } else if (e.k === 'cut') {
      const R = e.src ? GLINT[e.src] : REC, a = Math.max(0, (e.from - PRE) * SR | 0) + (e.src ? 0 : shift), m = Math.min(n - s, (e.to - e.from - .004 + PRE) * SR | 0), fo = Math.min(m * .6, .12 * SR);
      for (let c = 0; c < 2; c++) { const x = part[c] = new Float32Array(m); for (let i = 0; i < m; i++) x[i] = (R[c][a + i] || 0) * Math.min(1, i / 130) * Math.pow(Math.min(1, (m - i) / fo), 1.5); }
    } else {
      const m = Math.min(e.d * SR | 0, n - s), x = new Float32Array(m), r = rng(id.length * 131 + vi * 17 + k); let lo = 0, bp = 0;
      for (let i = 0; i < m; i++) {
        const p = i / m, g = 2 * Math.sin(Math.PI * Math.min(e.f0 * Math.pow(e.f1 / e.f0, p), 7300) / SR);
        lo += g * bp; const hi = (r() * 2 - 1) - lo - bp / e.q; bp += g * hi;
        x[i] = bp * Math.pow(p < e.pk ? p / e.pk : (1 - p) / (1 - e.pk), 1.6);
      }
      part[0] = part[1] = x;
    }
    const g = e.a / (peak(part) || 1);
    for (let c = 0; c < 2; c++) for (let i = 0; i < part[c].length; i++) out[c][s + i] += part[c][i] * g;
  });
  const g = .92 * v.lv / (peak(out) || 1);
  for (const x of out) for (let i = 0; i < n; i++) x[i] *= g;
  return out;
}
if (typeof window !== 'undefined') Object.assign(window, { SR, SOUNDS, MUSIC, loadMusic, renderSound: render, loadRec, soundEvents: events });
