// 소리마다 "어떤 장면에서 나는지" 보여주는 작은 화면. t=0 이 소리가 나는 순간이다.
const SKIES = [['#100f3a', '#593391', '#ff7797'], ['#1c1420', '#6b3f35', '#ffb35c'], ['#071c30', '#0d5768', '#7affda'], ['#23060f', '#8c2018', '#ff9a34'], ['#0c0424', '#4b1c90', '#ff5bd8']];
// 장면 설명, 한 바퀴 길이(초), 소리가 나는 순간들
const SCENE = {
  intro: ['게임을 켜면 제목이 나오고, 시작을 누를 때까지 계속 흐릅니다.', 8, []],
  move: ['화살표로 캐릭터를 한 칸 옮길 때마다 한 번씩 납니다.', 3.2, [0, .34, .68]],
  voice: ['이 캐릭터가 뽑히는 순간, 폴짝 뛰면서 외칩니다.', 3, [0]],
  flip: ['화면을 눌러 바닥과 천장을 오갈 때 납니다. 위와 아래의 소리가 다릅니다.', 2.6, [0, .55]],
  air: ['천장에 닿기 전에 계속 눌러 공중에서 왔다 갔다 할 때 납니다.', 2.8, [0, .19, .38, .57, .76]],
  perfect: ['가시를 아슬아슬하게 피하면 나고, 네 번 이어지면 피버가 됩니다.', 3.4, [0, .38, .76, 1.14]],
  fever: ['퍼펙트 네 번 뒤 5초 동안 장애물을 부수며 달립니다. 마지막 1초는 "삐삐삐"로 알립니다.', 7, [0, 4, 4.33, 4.66]],
  over: ['가시에 부딪혀 터지면서 한 판이 끝날 때 납니다.', 3, [0]],
  record: ['끝난 뒤 결과 화면에 최고 기록이 새로 뜰 때 납니다.', 4, [0]],
  z0: ['처음 출발하는 곳, 네온사인이 켜진 밤 도시를 달리는 동안 흐릅니다.', 8, []],
  z1: ['톱니바퀴와 굴뚝이 돌아가는 공장으로 들어서면 바뀝니다.', 8, []],
  z2: ['유리관과 깜빡이는 기계가 늘어선 연구소로 들어서면 바뀝니다.', 8, []],
  z3: ['화산과 용암 거품 사이를 달리는 동안 흐릅니다.', 8, []],
  z4: ['공간이 기울고 조각나는 마지막 구역에서 흐릅니다.', 8, []],
};
const sceneOf = s => SCENE[s.ch != null ? 'voice' : s.id];

function drawScene(c, w, h, s, t, say, clock) {
  const Z = h / 130, W = w / Z, T = 9, B = 121, x0 = Math.min(90, W * .3), id = s.ch != null ? 'voice' : s.id, zone = s.zone || 0, sky = SKIES[zone], hits = sceneOf(s)[2], mid = W / 2, run = clock * 90;
  c.setTransform(Z, 0, 0, Z, 0, 0); c.globalAlpha = 1; c.textAlign = 'center'; c.imageSmoothingEnabled = false;
  const R = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(x, y, a, b); }, dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const txt = (m, x, y, z, col, st = '900 ') => { c.font = st + z + 'px system-ui,"Noto Sans KR",sans-serif'; c.fillStyle = col; c.fillText(m, x, y); };
  const g = c.createLinearGradient(0, 0, 0, 130); sky.forEach((q, i) => g.addColorStop([0, .6, 1][i], q)); c.fillStyle = g; c.fillRect(0, 0, W, 130);
  const slime = (n, x, y, z = 1, up = 1) => { c.save(); c.translate(Math.round(x), y); c.scale(z, z * up); c.drawImage(sprites[n], 0, 2, 32, 28, -20, -17, 40, 35); c.restore(); };
  const spike = (x, side, col = '#ff356b') => { if (x < -30 || x > W + 30) return; c.save(); c.translate(x, side > 0 ? B : T); c.scale(1, -side); for (const k of [-14, 0]) for (const [q, y, f] of [[0, 32, '#ffe2ce'], [2.5, 26, col]]) { c.fillStyle = f; c.beginPath(); c.moveTo(k + q, 0); c.lineTo(k + 7, y); c.lineTo(k + 14 - q, 0); c.fill(); } c.restore(); };
  const burst = (x, y, age, n, cols) => { if (age < 0 || age > .8) return; c.globalAlpha = 1 - age / .8; for (let i = 0; i < n; i++) { const a = i * 2.4, r = age * (50 + i * 37 % 90); R(x + Math.cos(a) * r, y + Math.sin(a) * r + age * age * 60, 5, 5, cols[i % cols.length]); } c.globalAlpha = 1; };
  const rails = col => { R(0, 0, W, T - 3, '#0e1026'); R(0, T - 3, W, 3, col); R(0, B, W, 3, col); R(0, B + 3, W, 9, '#0e1026'); };
  // 소리가 나는 순간을 물결로 표시
  const wave = (x, y) => { for (const e of hits) { const a = t - e; if (a < 0 || a > .32) continue; c.globalAlpha = 1 - a / .32; c.strokeStyle = '#ffdf69'; c.lineWidth = 3; for (const k of [0, 12]) { c.beginPath(); c.arc(x, y, 24 + k + a * 40, 0, 7); c.stroke(); } c.globalAlpha = 1; } };
  const city = () => { for (let i = 0; i < W / 34 + 2; i++) { const k = i + Math.floor(run * .25 / 34), x = i * 34 - run * .25 % 34, y = B - 22 - (Math.sin(k * 79) * .5 + .5) * 38; R(x, y, 35, B - y, '#1b1640'); for (let n = 0; n < 6; n++) if ((n * k) % 4 < 2) R(x + 6 + n % 2 * 14, y + 7 + (n >> 1) * 12, 5, 5, k % 2 ? '#ff779799' : '#66f5ff77'); } };
  const lane = y => T + 18 + y * (B - T - 36), way = pts => { let k = 0; while (k < pts.length - 1 && pts[k + 1][0] <= t) k++; const a = pts[k], b = pts[k + 1]; return t < a[0] ? a[1] : b ? a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]) : a[1]; };

  if (id == 'intro') { city(); rails('#66f5ff'); txt('FLIP', mid - 38, 48, 34, '#87ffe2', 'italic 900 '); txt('IT!', mid + 42, 48, 34, '#ffdf69', 'italic 900 '); if (clock % 1 < .65) txt('눌러서 시작', mid, 72, 13, '#fff'); for (let i = 0; i < 5; i++) slime(i, mid + (i - 2) * 46, B - 17 - Math.abs(Math.sin(clock * 6.8 + i * .7)) * 16); return; }
  if (id == 'move') { const n = 2 + hits.filter(e => t >= e).length, a = Math.min(1, Math.max(0, (t - (hits[n - 3] ?? -9)) / .12)), p = n > 2 ? n - 1 + a : n; txt('캐릭터 고르기', mid, 24, 13, '#fff'); for (let i = 0; i < 7; i++) { const x = mid + (i - p) * 62, z = Math.max(.8, 1.35 - Math.abs(i - p) * .55); c.globalAlpha = Math.abs(i - p) < .5 ? 1 : .55; slime(i, x, 74, z); c.globalAlpha = 1; } c.strokeStyle = '#ffdf69'; c.lineWidth = 3; c.strokeRect(mid - 32, 42, 64, 62); txt('◀', 16, 80, 18, '#fff'); txt('▶', W - 16, 80, 18, '#fff'); wave(mid, 73); return; }
  if (id == 'voice') { const a = Math.max(0, t), on = t >= 0, x = Math.min(mid - 40, 100), y = 78 - (on && a < .5 ? Math.sin(a / .5 * Math.PI) * 26 : 0); R(x - 46, 22, 92, 92, on ? '#ffffff2e' : '#0003'); c.strokeStyle = on ? '#ffdf69' : '#c6bce8'; c.lineWidth = on ? 4 : 2; c.strokeRect(x - 46, 22, 92, 92); wave(x, y); slime(s.ch, x, y, 1.7); burst(x, 70, a, on ? 14 : 0, ['#ffdf69', sparks[s.ch], '#fff']);
    if (on && t < 1.7) { const q = mid + (W - mid) * .36, z = Math.min(1, a / .1); c.save(); c.translate(q, 58); c.scale(z, z); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-52, -21, 104, 42, 12); c.fill(); c.beginPath(); c.moveTo(-50, 4); c.lineTo(-64, 14); c.lineTo(-40, 16); c.fill(); txt(say, 0, 6, say.length > 6 ? 14 : 17, '#1b1640'); c.restore(); } return; }
  if (id == 'record') { city(); rails('#66f5ff'); const on = t >= 0; c.fillStyle = '#130e32e8'; c.beginPath(); c.roundRect(mid - 82, 20, 164, 92, 12); c.fill(); txt(on ? '신기록!' : '이번 기록', mid, 46, on ? 21 : 15, on ? '#ffdf69' : '#c6bce8'); txt((on ? 412 : Math.max(0, Math.round(412 + t * 380))) + 'm', mid, 86, 32, '#fff'); if (on) for (let i = 0; i < 26; i++) { const y = (t * (45 + i * 13 % 40) + i * 29) % 140 - 8; R((i * 53) % W, y, 5, 7, ['#ffdf69', '#7affda', '#ff7797', '#fff'][i % 4]); } wave(mid, 66); return; }

  if (zone == 1) { for (let i = 0; i < W / 90 + 2; i++) { const x = i * 90 - run * .3 % 90; R(x + 50, 42, 16, 80, '#2a1a22'); for (let k = 0; k < 3; k++) dot(x + 58 + k * 5, 34 - k * 9 - clock * 8 % 9, 6 + k * 2, '#ffffff22'); c.save(); c.translate(x + 18, 84); c.rotate(clock * (i % 2 ? 1.6 : -1.6)); c.fillStyle = '#3d2630'; for (let k = 0; k < 8; k++) { c.rotate(Math.PI / 4); c.fillRect(-6, -34, 12, 14); } dot(0, 0, 26, '#3d2630'); dot(0, 0, 9, '#ffb35c'); c.restore(); } }
  else if (zone == 2) for (let i = 0; i < W / 58 + 2; i++) { const k = i + Math.floor(run * .3 / 58), x = i * 58 - run * .3 % 58; if (k % 2) { R(x + 8, 36, 30, 86, '#ffffff1c'); R(x + 8, 66, 30, 56, '#7affda66'); R(x + 5, 30, 36, 8, '#0a2b3d'); for (let n = 0; n < 3; n++) dot(x + 15 + n * 8, 116 - (clock * 22 + n * 19) % 48, 3, '#eafff8'); } else { R(x + 4, 52, 44, 70, '#0a2b3d'); for (let n = 0; n < 6; n++) R(x + 11 + n % 3 * 11, 62 + (n > 2 ? 14 : 0), 6, 6, (n + Math.floor(clock * 4)) % 3 ? '#1b5b6a' : '#7affda'); } }
  else if (zone == 3) { for (let i = 0; i < W / 150 + 2; i++) { const x = i * 150 - run * .2 % 150; c.fillStyle = '#3a0b14'; c.beginPath(); c.moveTo(x, B); c.lineTo(x + 52, 44); c.lineTo(x + 78, 44); c.lineTo(x + 130, B); c.fill(); c.fillStyle = '#ffb12d'; c.beginPath(); c.moveTo(x + 52, 44); c.lineTo(x + 78, 44); c.lineTo(x + 70, 78); c.lineTo(x + 62, 60); c.fill(); for (let n = 0; n < 4; n++) { const a = (clock * .9 + n / 4) % 1; dot(x + 65 + (n - 1.5) * 26 * a, 44 - Math.sin(a * Math.PI) * 28, 3, '#ffdf69'); } } for (let i = 0; i < 7; i++) { const a = (clock * .7 + i * .37) % 1; c.globalAlpha = 1 - a; dot((i * 61 + 20) % W, B - a * 26, 4 + a * 5, '#ff7a2a'); c.globalAlpha = 1; } }
  else if (zone == 4) { for (let i = 0; i < 9; i++) { c.save(); c.translate(((i * 71 - run * (.2 + i % 3 * .15)) % (W + 60) + W + 60) % (W + 60) - 30, 26 + i * 37 % 84); c.rotate(clock * (i % 2 ? .7 : -.5) + i); const z = 14 + i * 7 % 18; c.strokeStyle = ['#ff5bd8', '#66f5ff', '#ffdf69'][i % 3]; c.lineWidth = 2; c.strokeRect(-z / 2, -z / 2, z, z); R(-z / 2 + 4, -z / 2 + 4, z - 8, z - 8, '#0c042499'); c.restore(); } }
  else city();
  const fever = id == 'fever' && t >= 0 && t < 5; if (fever) for (let i = 0; i < 9; i++) R(W + 60 - (clock * 380 + i * 71) % (W + 120), 18 + i * 31 % 96, 50, 2, '#ffe87a99');
  rails(fever ? '#ffd366' : zone == 3 ? '#ffb12d' : zone == 4 ? '#ff5bd8' : zone == 1 ? '#ffb35c' : '#66f5ff');
  let y = 1, up = 1; const sp = (q, side) => spike(x0 + (q - t) * 170, side);
  if (id == 'flip') { y = way([[0, 1], [.24, 0], [.55, 0], [.79, 1]]); up = t >= 0 && t < .55 ? -1 : 1; sp(.3, 1); sp(.88, -1); }
  if (id == 'air') { y = way([[0, 1], [.19, .3], [.38, .7], [.57, .3], [.76, .7], [1.02, 0]]); up = t < 0 || (t >= .19 && t < .38) || (t >= .57 && t < .76) ? 1 : -1; sp(1.15, 1); sp(-.2, -1); c.strokeStyle = '#ffffff66'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 24; k++) { const v = t; t = v - k * .016; const yy = lane(way([[0, 1], [.19, .3], [.38, .7], [.57, .3], [.76, .7], [1.02, 0]])); t = v; k ? c.lineTo(x0 - k * 3, yy) : c.moveTo(x0, yy); } c.stroke(); }
  if (id == 'perfect') { y = way([[-.1, 1], [.06, 0], [.28, 0], [.44, 1], [.66, 1], [.82, 0], [1.04, 0], [1.2, 1]]); up = y < .5 ? -1 : 1; hits.forEach((e, k) => sp(e + .06, k % 2 ? -1 : 1)); const n = hits.filter(e => t >= e).length; if (n && t < 2) txt('퍼펙트 ×' + n, Math.min(W - 60, x0 + 100), 44, 17, '#fff09b', 'italic 900 '); for (let k = 0; k < 4; k++) R(W - 78 + k * 17, 98, 14, 9, k < n && t < 2.2 ? '#ffdf69' : '#ffffff40'); }
  if (fever || id == 'fever') { [.7, 1.6, 2.5, 3.4, 4.3].forEach((q, k) => { const side = k % 2 ? -1 : 1; if (t < q - .15 || t > q + 2) sp(q, side); burst(x0 + 28, side > 0 ? B - 14 : T + 14, t - q + .15, 14, ['#ff905d', '#ffe2ce', '#ff356b']); }); y = t < 0 ? 1 : way([[1, 1], [1.2, 0], [1.9, 0], [2.1, 1], [2.8, 1], [3, 0], [3.7, 0], [3.9, 1]]); up = y < .5 ? -1 : 1; if (fever) { R(mid - 50, 24, 100, 9, '#0006'); R(mid - 50, 24, 100 - t * 20, 9, t > 4 ? '#ff356b' : '#ffdf69'); txt('피버!', mid, 54, 19, t > 4 && t * 6 % 1 > .5 ? '#ff7797' : '#ffdf69', 'italic 900 '); c.strokeStyle = '#ffdd62'; c.lineWidth = 3; c.beginPath(); c.arc(x0, lane(y), 25, 0, 7); c.stroke(); } }
  if (id == 'over') { const v = Math.min(t, 0); spike(x0 + 26 - v * 170, 1); if (t >= 0) { burst(x0, lane(1), t, 26, ['#22cfac', '#74ffda', '#cefff1']); if (t > .55) txt('끝!', mid + 30, 74, 28, '#fff'); wave(x0, lane(1)); return; } }
  if (s.zone != null) { y = way([[1, 1], [1.25, 0], [3.6, 0], [3.85, 1], [5.4, 1], [5.65, 0], [6.9, 0], [7.1, 1]]); up = y < .5 ? -1 : 1; for (const [q, e] of [[1.45, 1], [4.1, -1], [5.8, 1], [7.35, -1]]) sp(q, e); }
  wave(x0, lane(y)); slime(id == 'air' ? 2 : 0, x0, lane(y), 1, up);
}
