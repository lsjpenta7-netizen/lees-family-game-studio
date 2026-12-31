// 플립잇! 소리 후보. 캐릭터 목소리만 사람 녹음(voice 폴더, CC0)이고 나머지는 모두 코드로 만든다.
// 각 후보는 (x, t) 를 받아 t초부터 소리를 놓는다. x 는 아래 tools() 가 만드는 도구 묶음이다.
const SR = 44100, hz = n => 440 * 2 ** ((n - 69) / 12); // n: 미디 음 번호 (60 = 가온 도)

function tools(ctx) {
  const master = ctx.createGain(); master.connect(ctx.destination);
  const nb = ctx.createBuffer(1, SR, SR), na = nb.getChannelData(0); let sd = 7;
  for (let i = 0; i < SR; i++) { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; na[i] = sd / 2147483648 - 1; }
  const env = (t, d, v, a) => { const g = ctx.createGain(); g.gain.value = .0001; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(d, a + .01)); return g; };
  const end = (node, o) => { let n = node; if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || .7; f.frequency.value = o.lp; n.connect(f); n = f; } if (o.pan) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; n.connect(p); n = p; } n.connect(master); };
  return {
    // 음 하나. f0에서 f1로 미끄러진다. wob 는 말랑한 떨림 [초당 횟수, 폭]
    tone(t, f0, d, v, o = {}) {
      const s = ctx.createOscillator(), g = env(t, d, v, o.a || .004); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f0, t);
      if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + (o.g || d)); if (o.det) s.detune.value = o.det;
      if (o.wob) { const l = ctx.createOscillator(), m = ctx.createGain(); l.frequency.value = o.wob[0]; m.gain.setValueAtTime(o.wob[1], t); m.gain.exponentialRampToValueAtTime(1, t + d); l.connect(m).connect(s.frequency); l.start(t); l.stop(t + d + .02); }
      s.connect(g); end(g, o); s.start(t); s.stop(t + d + .03);
    },
    // 쉭, 펑 같은 소리
    hiss(t, d, v, f0, f1, o = {}) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = env(t, d, v, o.a || .002); s.buffer = nb; s.loop = true; f.type = o.type || 'bandpass'; f.Q.value = o.q || 1;
      f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); s.connect(f).connect(g); end(g, { pan: o.pan }); s.start(t, (t * 7.3) % .9); s.stop(t + d + .03);
    },
  };
}
const kick = (x, t, v = .6) => x.tone(t, 150, .2, v, { f1: 42, g: .11 });
const snare = (x, t, v = .3) => { x.hiss(t, .15, v, 1900, 1400, { q: .6 }); x.tone(t, 210, .08, v * .6, { f1: 140 }); };
const hat = (x, t, v = .09) => x.hiss(t, .045, v, 9000, 9000, { type: 'highpass' });
const coin = (x, t, n, o) => { x.tone(t, hz(n), .07, .3, o); x.tone(t + .065, hz(n + 5), .24, .3, o); };
const bell = (x, t, n, v = .3, d = .6) => { x.tone(t, hz(n), d, v); x.tone(t, hz(n) * 2.76, d * .45, v * .3); x.tone(t, hz(n) * 5.4, d * .2, v * .13); };
const run = (x, t, notes, step, f) => notes.forEach((n, i) => n != null && f(t + i * step, n, i));
const LADDER = [72, 76, 79, 84]; // 도 미 솔 높은 도

// 피버 5초의 음악. 다섯째 초에 끝나는 것을 '삐 삐 삐'로 알린다
const warn = (x, t, w) => [4, 4.33, 4.66].forEach((s, i) => x.tone(t + s, hz(84 + i * 2), .12, .22, { w, lp: 5000 }));
const FEVER = {
  dash(x, t) {
    x.hiss(t, .5, .5, 5000, 200, { q: .5 }); x.tone(t, 95, .5, .5, { f1: 900, w: 'triangle' }); const b = 60 / 168;
    for (let i = 0; i < 13; i++) { kick(x, t + .3 + i * b, .5); hat(x, t + .3 + (i + .5) * b, .12); }
    const c = [[72, 76, 79, 84], [77, 81, 84, 89], [79, 83, 86, 91]];
    for (let i = 0; i < 50; i++) { const k = c[[0, 0, 1, 2][Math.floor(i / 12) % 4]]; x.tone(t + .3 + i * b / 4, hz(k[i % 4]), .1, .13, { w: 'square', lp: 4200, pan: i % 2 ? .3 : -.3 }); if (i % 2 == 0) x.tone(t + .3 + i * b / 4, hz(k[0] - 36), .14, .3, { w: 'sawtooth', lp: 700 }); }
    warn(x, t, 'square');
  },
  rainbow(x, t) {
    x.hiss(t, .7, .3, 600, 9000, { q: 2, a: .3 }); run(x, t, [60, 64, 67, 72, 76, 79, 84, 88], .045, (s, n) => bell(x, s, n, .22, .5)); const st = .125;
    const m = [84, 88, 91, 88, 96, 91, 88, 91, 86, 89, 93, 89, 98, 93, 89, 93, 83, 86, 91, 86, 95, 91, 86, 91, 84, 88, 91, 96, 91, 96, 100, 96];
    run(x, t + .45, m, st, (s, n, i) => { bell(x, s, n - 5, .17, .35); if (i % 4 == 0) { kick(x, s, .4); x.tone(s, hz([48, 50, 43, 48][i >> 3] - 5), .4, .32, { w: 'triangle' }); } if (i % 4 == 2) hat(x, s, .12); });
    warn(x, t, 'sine');
  },
  heavy(x, t) {
    kick(x, t, .8); x.hiss(t, .9, .55, 3000, 90, { type: 'lowpass' }); x.tone(t, 65, .8, .45, { f1: 260, w: 'sawtooth', lp: 1400 }); const b = 60 / 150;
    for (let i = 0; i < 11; i++) { kick(x, t + .5 + i * b, .55); if (i % 2) snare(x, t + .5 + i * b, .26); }
    run(x, t + .5, [33, 33, 45, 33, 36, 33, 45, 48, 33, 33, 45, 33, 41, 40, 38, 36, 33, 33, 45, 33, 36, 33, 45, 48], b / 2 * .95, (s, n) => { x.tone(s, hz(n), .17, .34, { w: 'sawtooth', lp: 900, q: 5 }); x.tone(s, hz(n + 12), .13, .12, { w: 'square', lp: 1800 }); });
    run(x, t + .5, [69, null, 72, null, 76, null, 81, 79, 76, null, 72, null], b, (s, n) => x.tone(s, hz(n), .3, .15, { w: 'sawtooth', lp: 3000 }));
    warn(x, t, 'square');
  },
};

// 배경음악. 마디 여덟 개가 이어 돈다. [화음 뿌리음들, 가락]
const BGM = {
  neon: { bpm: 118, play(x, t, b) { // 네온 도시를 달리는 전자음악
    const R = [45, 41, 48, 43], C = [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]];
    for (let m = 0; m < 8; m++) { const s = t + m * 4 * b, r = R[m % 4], c = C[m % 4];
      for (let i = 0; i < 4; i++) { kick(x, s + i * b, .5); hat(x, s + (i + .5) * b, .1); if (i % 2) snare(x, s + i * b, .22); }
      for (let i = 0; i < 8; i++) x.tone(s + i * b / 2, hz(r - (i % 4 == 3 ? 0 : 12)), b * .45, .32, { w: 'sawtooth', lp: 620, q: 3 });
      c.forEach((n, i) => x.tone(s, hz(n), b * 3.9, .055, { w: 'sawtooth', lp: 1500, a: .12, pan: (i - 1) * .5 })); }
    const L = [76, null, 72, 69, null, 72, 76, 79, 77, null, 72, 69, null, 72, 74, 72, 76, null, 79, 84, null, 79, 76, 72, 74, null, 71, 67, null, 71, 74, 79, 81, null, 76, 72, null, 76, 81, 84, 81, null, 77, 72, null, 77, 79, 77, 79, null, 76, 72, null, 76, 79, 84, 83, null, 79, 74, null, 71, 74, 71];
    run(x, t, L, b / 2, (s, n) => { x.tone(s, hz(n), b * .55, .13, { w: 'square', lp: 2600 }); x.tone(s + b * .75, hz(n), b * .4, .035, { w: 'square', lp: 1800, pan: .5 }); }); } },
  chip: { bpm: 142, play(x, t, b) { // 통통 튀는 오락기 음악
    const R = [48, 45, 41, 43], M = [72, 76, 79, 76, 84, null, 79, 76, 72, 76, 81, 76, 84, null, 81, 76, 77, 81, 84, 81, 89, null, 84, 81, 79, 83, 86, 83, 91, 89, 86, 83, 84, null, 79, 84, 88, null, 84, 79, 81, null, 76, 81, 84, null, 81, 76, 77, 79, 81, 84, 81, 79, 77, 81, 79, null, 83, null, 86, 83, 79, null];
    for (let m = 0; m < 8; m++) { const s = t + m * 4 * b, r = R[m % 4];
      for (let i = 0; i < 4; i++) { x.tone(s + i * b, hz(r - 12), b * .4, .4, { w: 'triangle' }); x.tone(s + (i + .5) * b, hz(r), b * .3, .3, { w: 'triangle' }); hat(x, s + (i + .5) * b, .1); i % 2 ? snare(x, s + i * b, .18) : kick(x, s + i * b, .4); } }
    run(x, t, M, b / 2, (s, n, i) => { x.tone(s, hz(n), b * .4, .13, { w: 'square', lp: 5000 }); if (i % 2 == 0) x.tone(s, hz(n - 12), b * .3, .05, { w: 'square', lp: 3000, pan: -.4 }); }); } },
  night: { bpm: 98, play(x, t, b) { // 부드럽고 느긋한 밤 도시
    const C = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], M = [76, null, null, 72, null, 69, 72, null, 74, null, null, 71, null, 67, 71, null, 72, null, 69, null, 65, null, 69, 72, 71, null, 67, null, null, null, 64, 67, 76, null, 79, 76, null, 72, 69, null, 74, null, 79, 74, null, 71, 67, null, 72, null, 77, 72, null, 69, 65, null, 67, null, 71, null, 76, null, null, null];
    for (let m = 0; m < 8; m++) { const s = t + m * 4 * b, c = C[m % 4];
      c.forEach((n, i) => { x.tone(s, hz(n), b * 3.8, .08, { w: 'triangle', a: .06, lp: 1200, pan: (i - 1.5) * .35 }); x.tone(s + b * 1.5, hz(n + 12), b * .9, .035, { a: .02 }); });
      kick(x, s, .42); kick(x, s + b * 2.5, .34); snare(x, s + b, .13); snare(x, s + b * 3, .13); for (let i = 0; i < 8; i++) hat(x, s + (i + (i % 2 ? .12 : 0)) * b / 2, i % 2 ? .05 : .08);
      [0, 1.5, 2.5].forEach(k => x.tone(s + k * b, hz(c[0] - 12), b * .8, .36, { a: .01 })); }
    run(x, t, M, b / 2, (s, n) => { bell(x, s, n, .12, .9); bell(x, s + b * .75, n, .03, .6); }); } },
};

// 구역·인트로 음악을 짧게 적는 악보. 음은 음계의 몇 번째인지로 적는다 (0-9, a-e, 점은 쉼)
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], PHR = [0, 1, 3, 5, 7, 8, 10], HAR = [0, 2, 3, 5, 7, 8, 11], LYD = [0, 2, 4, 6, 7, 9, 11];
const clank = (x, t, v = .2) => [523, 1187, 1741, 2903].forEach((f, i) => x.tone(t, f, .16 - i * .02, v / (i + 1), { w: 'square', lp: 6000, pan: .3 }));
const tom = (x, t, n = 1, v = .5) => x.tone(t, 170 * n, .3, v, { f1: 62 * n, g: .2 });
const bubble = (x, t, f) => x.tone(t, f, .11, .22, { f1: f * 2.4, pan: Math.sin(f) * .6 });
// ch: 마디마다 화음. k s h: 북 열여섯 칸. b: 베이스(0 뿌리음, 1 한 옥타브 위, 5 다섯째 음). a: 화음 펼치기. l: 가락 64칸
const song = (bpm, key, sc, o) => ({ bpm, play(x, t, b) {
  const nt = d => key + sc[d % 7] + 12 * Math.floor(d / 7), q = b / 4, at = (str, s, f) => str && [...str].forEach((c, i) => c != '.' && f(s + i * q, c, i));
  for (let m = 0; m < 8; m++) { const s = t + m * 4 * b, d = parseInt(o.ch[m % o.ch.length], 36), c = [d, d + 2, d + 4].map(nt); let r = c[0]; while (r > 44) r -= 12;
    at(o.k, s, u => kick(x, u, .5)); at(o.s, s, u => snare(x, u, .24)); at(o.h, s, u => hat(x, u, .09)); at(o.m, s, u => clank(x, u)); at(o.t, s, (u, n) => tom(x, u, .7 + n * .2));
    at(o.b, s, (u, n) => x.tone(u, hz(r + (n == 1 ? 12 : n == 5 ? 7 : 0)), q * (o.bd || 1.6), .34, { w: o.bw || 'sawtooth', lp: o.bl || 650, q: 3 }));
    at(o.a, s, (u, n, i) => x.tone(u, hz(c[n % 3] + 12 * Math.floor(n / 3)), q * 1.3, .09, { w: o.aw || 'square', lp: 3200, pan: i % 2 ? .45 : -.45 }));
    if (o.p) c.forEach((n, i) => x.tone(s, hz(n), b * 3.9, o.p, { w: 'sawtooth', lp: 1300, a: .15, pan: (i - 1) * .5, det: (i - 1) * (o.wide || 5) }));
    o.x?.(x, s, b, m); }
  [...(o.l || '')].forEach((c, i) => { if (c == '.') return; const u = t + i * b / 2, n = nt(parseInt(c, 36)) + (o.up || 0); if (o.li == 'bell') bell(x, u, n, .13, .8); else x.tone(u, hz(n), b * (o.ld || .5), .14, { w: o.li || 'square', lp: o.ll || 3000, wob: o.lw, f1: o.slide ? hz(n) * o.slide : 0 }); });
} });
const F4 = 'x...x...x...x...', BACK = '....x.......x...', OFF = '..x...x...x...x.', ALL = 'x.x.x.x.x.x.x.x.';
const TUNE = {
  start: song(138, 60, MAJ, { ch: '0453', k: F4, s: BACK, h: OFF, b: '0.0.1.0.0.0.1.5.', a: '0.2.1.2.3.2.1.2.', p: .04, l: '4.79.7.4b.8.6.8.9.7.5.79a.9.7.5.b.b.9.7.8.6.4.689.9.7.9.a.9.7.b.', x: (x, s, b, m) => m % 4 == 3 && [2, 2.5, 3, 3.25, 3.5, 3.75].forEach(k => snare(x, s + k * b, .2)) }),
  arcade: song(152, 62, MAJ, { ch: '03450345', k: 'x.....x.x.......', s: BACK, h: ALL, b: '0...5...1...5...', bw: 'triangle', bl: 2000, a: '0123012301230123', l: '7.7b9.7.a.a.c.a.b.bdb.8.7.9.b.e.e.b.9.7.c.a.8.a.b.8.6.8.97b9e...', ll: 5200, ld: .4 }),
  party: song(124, 57, MIN, { ch: '0526', k: F4, s: BACK, h: OFF, b: '0.1.0.1.0.1.0.1.', p: .06, a: '..2..2....2..2..', l: '7..9..b.c..b..9.9..7..9.8..6..4.7..9..b.c..e..c.b.9.7.9.8.8.6.8.', li: 'sawtooth', ll: 2600 }),
  // 기계 공장
  piston: song(118, 50, MIN, { ch: '00530064', k: 'x.....x.x.......', s: '............x...', m: '....x.x.....x..x', h: ALL, b: '0..0..0.0..0..1.', bl: 480, l: '7...7.9.7...4...5...5.7.5...3...7...7.9.b...9...a.9.8.6.4...8...', ld: .3, x: (x, s, b) => [1, 3].forEach(k => x.hiss(s + k * b, .3, .2, 5000, 1200)) }),
  gears: song(132, 52, HAR, { ch: '0040', k: 'x.......x.......', s: '....x.x.....xxx.', m: '..x...x...x...x.', b: '0...5...0...5...', bw: 'triangle', bl: 1500, l: '7.7.9.b.7.7.9.b.8.8.6.8.7...4...9.9.b.e.d.b.9.7.8.b.8.6.7...7...', ld: .22, ll: 4000 }),
  belt: song(142, 45, MIN, { ch: '00350036', k: F4, s: BACK, h: OFF, m: '......x.......x.', b: '0010001000100015', bd: 1, bl: 800, a: '0.1.2.1.0.1.2.1.', p: .035, l: 'e...b...9...b...a...c...b.......e...g...e...b...a.c.e.c.d.......', li: 'sawtooth', ll: 2400, ld: .8 }),
  // 비밀 연구소
  sneak: song(106, 50, HAR, { ch: '00300044', k: 'x.........x.....', s: '............x...', h: 'x..xx..xx..xx..x', b: '0...5..01...5.0.', bw: 'triangle', bl: 1200, l: '..7.8.7.....4...5.6.7...........a.9.8.7.....9...8.6.4...6.......', li: 'triangle', ld: .35, x: (x, s, b, m) => m % 2 && bell(x, s + 3 * b, 86, .06, 1.2) }),
  computer: song(128, 57, MIN, { ch: '0053', k: F4, h: OFF, s: '............x..x', b: '0.....0...0...1.', bl: 500, a: '0312031203120312', p: .04, l: 'e.e...b.....e...c.c...a.....c...e.e...g.e...b...a.c.a...8.......', ld: .16, ll: 6000, up: 12, x: (x, s, b, m) => m % 2 && [0, .12, .24].forEach(k => x.tone(s + (3.4 + k) * b, 1900 + k * 3000, .04, .08, { w: 'square' })) }),
  glass: song(92, 60, LYD, { ch: '0011', k: 'x.........x.....', h: '....x.......x...', b: '0.......5.......', bw: 'sine', bl: 900, bd: 6, p: .05, l: '4..7..b.a..9..7.8..a..c.b.......9..b..d.b..9..7.8..6..4.8.......', li: 'bell', x: (x, s, b, m) => bubble(x, s + b * (1.5 + m % 3 * .5), 420 + m * 40) }),
  // 용암 지대
  drums: song(126, 45, PHR, { ch: '00100061', k: 'x.....x...x.....', t: '1..1..2.1..1.3.2', s: '............x...', b: '0..0..0...0.0.1.', bl: 420, p: .05, l: '7...8.7.....4...5...8...7.......7...8.a.b...a...8.a.8.6.7.......', li: 'sawtooth', ll: 1900, ld: .9, up: 12 }),
  blaze: song(152, 52, PHR, { ch: '0016', k: 'x.x...x.x.x...x.', s: BACK, h: ALL, b: '0000001000000050', bd: 1, bl: 1000, a: '0...1...2...1...', l: '7.7.8.7.b...a...8.8.a.8.7...6...7.7.8.a.b.c.b.a.8.a.b.8.6...7...', li: 'sawtooth', ll: 3000, up: 12 }),
  boil: song(110, 45, PHR, { ch: '0010', k: 'x......xx.......', s: BACK, h: '..x...x...x...x.', b: '0.....1.0..0....', bl: 380, p: .04, l: '7.....8.7.......4.....5.4.......7.....8.a...8...7...6...7.......', li: 'triangle', up: 12, ld: .8, x: (x, s, b, m) => [.5, 1.25, 1.75, 2.75, 3.4].forEach((k, i) => bubble(x, s + k * b, 130 + (i * 67 + m * 31) % 210)) }),
  // 차원 붕괴
  twist: song(136, 54, HAR, { ch: '0514', k: 'x..x..x.x..x..x.', s: '....x.......x.xx', h: ALL, b: '0..0..1.0..0..5.', p: .06, wide: 38, a: '0123210301232103', l: '7..9..b.e...d...c..a..8.a...c...b..9..b.d...b...d..b..8.d.......', li: 'sawtooth', ll: 2400, slide: .94, x: (x, s, b, m) => m % 2 && x.hiss(s + 3 * b, b, .22, 300, 6000, { q: 3, a: b * .9 }) }),
  float: song(86, 57, LYD, { ch: '0102', k: 'x...............', s: '........x.......', b: '0...............', bw: 'triangle', bl: 700, bd: 12, p: .08, wide: 22, l: 'b.....9.....8...a.....c.........e.....d.....b...9.....8.........', li: 'triangle', ld: 1.8, lw: [5, 14], ll: 2200, x: (x, s, b) => x.tone(s + b * 2, 1400, b * 1.6, .035, { f1: 260 }) }),
  escape: song(164, 57, MIN, { ch: '0526', k: F4, s: BACK, h: ALL, t: '..............32', b: '0010001000100010', bd: 1, bl: 900, p: .06, a: '0.1.2.3.2.1.2.3.', l: 'e...e.g.i...g...e...c.e.c.......g...g.i.k...i...h...f...d...h...', li: 'sawtooth', ll: 3200, ld: .9 }),
};

// 캐릭터 목소리. 사람이 녹음한 것으로 모두 CC0 이다 (freesound.org/s/번호). [이름, 파일 번호, 빠르기: 1보다 작으면 낮고 굵어진다, 앞에서부터 쓸 길이(초)]
const CAST = [
  ['민트 기사', ['렛츠 고!', 241581, 1], ['예쓰!', 242640, 1], ['타다!', 242671, 1]],
  ['벚꽃 무사', ['헤헷', 323704, 1], ['하이 하이', 323184, 1], ['오옷!', 323707, 1]],
  ['망고 탐험가', ['우후~!', 468898, 1], ['야후!', 539216, 1, .85], ['예이!', 323703, 1]],
  ['아쿠아 수호자', ['헬로!', 323701, 1], ['오!', 242663, 1], ['우~', 215341, 1]],
  ['라일락 마법사', ['키득키득', 235167, 1], ['히하하', 232460, 1], ['마녀 웃음', 754399, 1]],
  ['불꽃 전사', ['흐압!', 661242, 1], ['우후!', 557125, 1], ['예스! 예스!', 343877, 1]],
  ['용암 파수꾼', ['흐흐흐', 458101, .85], ['그르르', 504651, 1], ['으아!', 506514, .85]],
];
// 녹음 파일을 읽어 앞뒤 빈 곳을 자르고 크기를 맞춘다
async function voice(n, rate, cut = 2) {
  const d = await new OAC(2, 1, SR).decodeAudioData(await (await fetch('voice/' + n + '.mp3')).arrayBuffer()), top = peakOf(d), a = d.getChannelData(0); let i = 0, j = a.length - 1;
  while (Math.abs(a[i]) < top * .04) i++; while (Math.abs(a[j]) < top * .025) j--;
  const from = Math.max(0, i / SR - .015), len = Math.min(cut, (j - i) / SR + .06), c = new OAC(2, Math.ceil(len / rate * SR), SR), q = c.createBufferSource(), g = c.createGain(); q.buffer = d; q.playbackRate.value = rate;
  g.gain.setValueAtTime(1, Math.max(0, len / rate - .06)); g.gain.linearRampToValueAtTime(0, len / rate); q.connect(g).connect(c.destination); q.start(0, from); const b = await c.startRendering(); return even(b, .11);
}

// lv: 가장 큰 순간의 크기. parts: 여러 번 나뉘는 소리의 개수(뒤집기는 위·아래, 퍼펙트는 1~4번)
const SOUNDS = [
  { g: '인트로 화면', id: 'intro', name: '인트로 음악', when: '게임을 켰을 때', loop: 1, v: [{ name: '신나는 출발', best: 1, bgm: TUNE.start }, { name: '오락실 개장', bgm: TUNE.arcade }, { name: '네온 파티', bgm: TUNE.party }] },
  { id: 'move', name: '캐릭터 고르기', when: '좌우로 옮길 때마다', parts: 3, len: .35, gap: .34, lv: .4, v: [
    { name: '똑딱 버튼', f: (x, t) => { x.tone(t, 880, .045, .5, { w: 'square', lp: 3500 }); x.tone(t + .045, 1320, .07, .4, { w: 'square', lp: 3500 }); } },
    { name: '말랑 통', f: (x, t) => x.tone(t, 300, .2, .6, { f1: 470, g: .06, wob: [30, 60] }) },
    { name: '반짝 스르륵', f: (x, t) => { x.hiss(t, .1, .2, 1500, 6000, { q: 2 }); bell(x, t + .05, 88, .35, .25); } }] },
  ...CAST.map(([name, ...v], ch) => ({ id: 'v' + ch, ch, name: name + ' 목소리', when: '이 캐릭터를 골랐을 때', len: 1.8, v: v.map(([name, file, rate, cut]) => ({ name, file, rate, cut })) })),
  { g: '달릴 때', id: 'flip', name: '중력 뒤집기', when: '위로 갈 때와 아래로 갈 때', parts: 2, len: .4, gap: .55, lv: .42, v: [
    { name: '말랑 뽀잉', f: (x, t, k) => x.tone(t, k ? 520 : 230, .3, .6, { f1: k ? 210 : 560, g: .1, wob: [26, 90] }) },
    { name: '오락기 점프', f: (x, t, k) => x.tone(t, k ? 640 : 240, .15, .5, { f1: k ? 220 : 720, w: 'square', lp: 3200 }) },
    { name: '물방울 톡', f: (x, t, k) => { x.tone(t, k ? 1150 : 420, .09, .6, { f1: k ? 430 : 1250 }); x.tone(t + .05, k ? 700 : 900, .06, .2, { f1: k ? 330 : 1700 }); } }] },
  { id: 'air', name: '공중에서 방향 바꾸기', when: '닿기 전에 연달아 뒤집을 때, 다섯 번', parts: 5, len: .35, gap: .19, lv: .42, v: [
    { name: '빙글 점점 높게', f: (x, t, k) => x.tone(t, hz(67 + [0, 3, 5, 7, 10][k]), .13, .5, { f1: hz(74 + [0, 3, 5, 7, 10][k]), g: .06, w: 'triangle' }) },
    { name: '휙휙 바람', f: (x, t, k) => { x.hiss(t, .15, .7, k % 2 ? 4200 : 900, k % 2 ? 900 : 4200, { q: 2.5, a: .03, pan: k % 2 ? .4 : -.4 }); x.tone(t, k % 2 ? 520 : 330, .1, .16, { f1: k % 2 ? 330 : 520 }); } },
    { name: '말랑 삐약', f: (x, t, k) => x.tone(t, 620 + k * 90, .12, .5, { f1: 1050 + k * 130, g: .05, wob: [34, 120] }) }] },
  { id: 'perfect', name: '퍼펙트', when: '아슬아슬하게 피할 때, 1번에서 4번까지', parts: 4, len: .8, gap: .38, lv: .5, v: [
    { name: '오락기 도미솔도', f: (x, t, k) => { x.tone(t, hz(LADDER[k]), .2, .4, { w: 'square', lp: 5000 }); x.tone(t + .03, hz(LADDER[k] + 12), .16, .16, { w: 'square', lp: 6000 }); } },
    { name: '맑은 종', f: (x, t, k) => bell(x, t, LADDER[k] + 5, .45, .7) },
    { name: '동전 띠링', f: (x, t, k) => coin(x, t, LADDER[k] + 7, { w: 'triangle' }) }] },
  { id: 'fever', name: '피버 5초', when: '시작, 5초 동안의 음악, 끝나기 1초 전 알림', parts: 1, len: 5.4, lv: .8, v: [
    { name: '신나는 질주', f: FEVER.dash }, { name: '무지개 반짝', f: FEVER.rainbow }, { name: '묵직한 질주', f: FEVER.heavy }] },
  { id: 'over', name: '부딪혀서 끝남', when: '가시나 톱날에 닿았을 때', parts: 1, len: 1.2, lv: .75, v: [
    { name: '슬라임 철퍽', f: (x, t) => { x.hiss(t, .2, .8, 1500, 220, { type: 'lowpass', q: 4 }); x.tone(t, 260, .28, .6, { f1: 55, wob: [30, 40] }); [.13, .21, .31, .4].forEach((s, i) => x.tone(t + s, 260 + i * 70, .08, .28, { f1: 620 + i * 130 })); } },
    { name: '오락기 뾰로롱', f: (x, t) => { run(x, t, [79, 76, 72, 69, 65, 62, 58, 53], .06, (s, n) => x.tone(s, hz(n), .08, .4, { w: 'square', lp: 4000 })); x.tone(t + .5, hz(46), .35, .45, { f1: hz(34), w: 'square', lp: 1600 }); } },
    { name: '펑 하고 방울방울', f: (x, t) => { x.hiss(t, .32, .8, 2600, 120, { type: 'lowpass' }); kick(x, t, .7); [.2, .3, .38, .52, .68, .82].forEach((s, i) => x.tone(t + s, [700, 520, 880, 610, 1000, 760][i], .07, .26 - i * .03, { f1: [1300, 1000, 1500, 1200, 1700, 1400][i], pan: i % 2 ? .5 : -.5 })); } }] },
  { id: 'record', name: '신기록', when: '최고 기록을 넘기고 끝났을 때', parts: 1, len: 2.6, lv: .7, v: [
    { name: '오락기 팡파르', f: (x, t) => { const b = .12; [[0, 72, 1], [1, 72, 1], [2, 72, 1], [3, 76, 2.4], [6, 74, 1.4], [8, 76, 1], [9, 79, 6]].forEach(([p, n, d]) => { x.tone(t + p * b, hz(n), d * b * 1.4, .34, { w: 'square', lp: 5000 }); x.tone(t + p * b, hz(n - 5 + (n == 74 ? 0 : 0)), d * b * 1.4, .14, { w: 'square', lp: 3000 }); x.tone(t + p * b, hz(n - 24), d * b * 1.2, .3, { w: 'triangle' }); }); } },
    { name: '반짝이는 종', f: (x, t) => { run(x, t, [67, 72, 76, 79, 84, 88, 91, 96], .075, (s, n) => bell(x, s, n, .26, .8)); [72, 76, 79, 84].forEach(n => bell(x, t + .72, n + 12, .2, 1.6)); x.hiss(t + .7, 1, .08, 6000, 11000, { q: 2, a: .2 }); } },
    { name: '빰 빰 빠밤', f: (x, t) => { [[0, .28, [60, 64, 67]], [.32, .28, [60, 64, 67]], [.64, .14, [65, 69, 72]], [.8, 1.6, [67, 71, 74, 79]]].forEach(([s, d, c]) => { c.forEach((n, i) => [-7, 7].forEach(q => x.tone(t + s, hz(n), d, .12, { w: 'sawtooth', lp: 2800, a: .015, det: q, pan: (i - 1) * .3 }))); x.tone(t + s, hz(c[0] - 24), d, .3, { w: 'triangle' }); kick(x, t + s, .5); }); x.hiss(t + .8, 1.2, .2, 9000, 5000, { type: 'highpass' }); } }] },
  ...[['네온 도시', '0m부터', ['네온 질주', BGM.neon], ['통통 오락기', BGM.chip], ['느긋한 밤 도시', BGM.night]],
    ['기계 공장', '50m부터', ['피스톤 철컥', TUNE.piston], ['톱니바퀴 행진', TUNE.gears], ['컨베이어 질주', TUNE.belt]],
    ['비밀 연구소', '125m부터', ['살금살금 잠입', TUNE.sneak], ['컴퓨터 삐빅', TUNE.computer], ['유리관의 신비', TUNE.glass]],
    ['용암 지대', '250m부터', ['용암 북소리', TUNE.drums], ['불길 질주', TUNE.blaze], ['부글부글', TUNE.boil]],
    ['차원 붕괴', '400m부터', ['뒤틀린 차원', TUNE.twist], ['무중력', TUNE.float], ['마지막 탈출', TUNE.escape]]]
    .map(([name, when, ...v], zone) => ({ g: zone ? '' : '구역 음악', id: 'z' + zone, zone, name, when, loop: 1, v: v.map(([name, bgm], i) => ({ name, bgm, best: !i })) })),
];

const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
const peakOf = b => { let m = 0; for (let c = 0; c < b.numberOfChannels; c++) { const a = b.getChannelData(c); for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); } return m; };
const scale = (b, g) => { for (let c = 0; c < 2; c++) { const a = b.getChannelData(c); for (let i = 0; i < a.length; i++) a[i] *= g; } return b; };
// 북소리만 튀지 않게 눌러서 음악의 크기를 맞춘다. want 는 평균 크기
const even = (b, want) => { let e = 0; for (let c = 0; c < 2; c++) for (const q of b.getChannelData(c)) e += q * q; const g = want / Math.sqrt(e / b.length / 2); for (let c = 0; c < 2; c++) { const a = b.getChannelData(c); for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * g * 1.7) / 1.7; } return b; };
// 후보 하나를 미리 만들어 AudioBuffer 로 돌려준다. part 는 몇 번째 조각인지
async function render(id, i, part = 0) {
  const s = SOUNDS.find(s => s.id == id), v = s.v[i];
  if (v.file) return voice(v.file, v.rate, v.cut);
  if (!v.bgm) { const c = new OAC(2, s.len * SR, SR); v.f(tools(c), .005, part); const b = await c.startRendering(); return id == 'fever' ? even(b, .11) : scale(b, s.lv / peakOf(b)); }
  // 한 바퀴를 만들고, 끝을 넘어간 울림은 맨 앞에 더해 이음새를 없앤다
  const beat = 60 / v.bgm.bpm, n = Math.round(beat * 32 * SR), c = new OAC(2, n + 3 * SR, SR); v.bgm.play(tools(c), .01, beat);
  const w = await c.startRendering(), b = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: SR });
  for (let ch = 0; ch < 2; ch++) { const a = w.getChannelData(ch), o = b.getChannelData(ch); o.set(a.subarray(0, n)); for (let i = 0; i < 3 * SR; i++) o[i] += a[n + i]; }
  return even(b, .08);
}
