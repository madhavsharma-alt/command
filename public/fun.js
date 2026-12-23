// Fun mode: one long illustrated world, `n` screens wide. Each screen draws its own 1600x900 window of it.
import { mod } from './timeline.js';
const W = 1600, H = 900, PACE = 1.5, TAU = Math.PI * 2; // PACE = seconds to cross one screen
const COLORS = ['#e63946', '#2a9d8f', '#ffb703', '#8e5bd6', '#3a86ff', '#ff70a6'];
const rnd = i => mod(Math.sin(i * 127.1 + 311.7) * 43758.5453, 1);
const ground = x => 735 + 26 * Math.sin(x / 430) + 15 * Math.sin(x / 170 + 2);
const clamp = v => Math.max(0, Math.min(1, v));
const pop = v => { v = clamp(v); return v === 0 ? 0 : 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2; };
const headX = t => (t / PACE - 0.6) * W;
const since = (t, x) => t - (x / W + 0.6) * PACE; // seconds since the star of the act passed world x

function oval(c, x, y, rx, ry, fill, rot = 0) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
function box(c, x, y, w, h, r, fill) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function line(c, pts, width, color) { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.stroke(); }
function poly(c, pts, fill) { c.fillStyle = fill; c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.fill(); }
function at(c, x, y, rot, s, draw) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); draw(); c.restore(); }
function glow(c, x, y, r, color) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

function gift(c, x, y, s, i, rot = 0) {
  at(c, x, y, rot, s, () => {
    box(c, -40, -70, 80, 70, 6, COLORS[mod(i, 6)]);
    c.fillStyle = '#fff4d6'; c.fillRect(-8, -70, 16, 70); c.fillRect(-40, -44, 80, 13);
    oval(c, -15, -80, 17, 9, '#fff4d6', 0.5); oval(c, 15, -80, 17, 9, '#fff4d6', -0.5);
  });
}
function santa(c) { // seated bust, origin at the waist
  box(c, -34, -70, 68, 74, 26, '#d62839'); box(c, -34, -14, 68, 12, 3, '#222');
  oval(c, 0, -88, 28, 28, '#f6c9a8'); oval(c, 4, -72, 31, 27, '#fff');
  oval(c, 8, -92, 3.5, 4.5, '#222'); oval(c, 22, -92, 3.5, 4.5, '#222'); oval(c, 18, -84, 7, 5.5, '#f0a184');
  poly(c, [[-28, -104], [28, -104], [-14, -152], [-46, -128]], '#d62839');
  box(c, -34, -112, 68, 15, 8, '#fff'); oval(c, -46, -126, 11, 11, '#fff');
}
function reindeer(c, x, y, phase, red) {
  at(c, x, y, Math.sin(phase) * 0.05, 1, () => {
    for (const [lx, p] of [[-38, 0], [-26, 2], [30, 1], [42, 3]]) { const k = Math.sin(phase + p) * 24; line(c, [[lx, 14], [lx + k * 0.5, 44], [lx + k, 70]], 9, '#6f4323'); }
    oval(c, 0, 0, 62, 29, '#96602f'); oval(c, -62, -10, 12, 8, '#f3e2c7', 0.6);
    line(c, [[46, -8], [70, -52]], 24, '#96602f'); oval(c, 84, -62, 28, 17, '#a56b38', 0.25);
    line(c, [[70, -76], [58, -112], [40, -122]], 6, '#d8b98a'); line(c, [[60, -104], [74, -128]], 6, '#d8b98a'); line(c, [[78, -78], [90, -118]], 6, '#d8b98a');
    oval(c, 88, -67, 3.5, 4, '#1b1b1b'); if (red) glow(c, 110, -56, 48, '#ff4d4dcc'); oval(c, 110, -56, 8, 8, red ? '#ff2e2e' : '#33201a');
    line(c, [[50, -22], [66, -14]], 8, '#e63946');
  });
}
function rocket(c, t) {
  for (let i = 0; i < 3; i++) oval(c, -150 - i * 30, 0, 60 - i * 13 + Math.sin(t * 40 + i) * 9, 30 - i * 7, ['#ff7b00', '#ffb703', '#fff3b0'][i]);
  poly(c, [[-120, -44], [-170, -104], [-60, -48]], '#ffb703'); poly(c, [[-120, 44], [-170, 104], [-60, 48]], '#ffb703');
  oval(c, 0, 0, 165, 58, '#fff');
  c.save(); c.beginPath(); c.ellipse(0, 0, 165, 58, 0, 0, TAU); c.clip(); c.fillStyle = '#e63946'; c.fillRect(100, -60, 80, 120); c.fillRect(-105, -60, 36, 120); c.restore();
  oval(c, 30, -4, 40, 40, '#ffb703'); oval(c, 30, -4, 32, 32, '#9bdcff');
  c.save(); c.beginPath(); c.ellipse(30, -4, 32, 32, 0, 0, TAU); c.clip(); at(c, 28, 42, 0, 0.55, () => santa(c)); c.restore();
}
function snowman(c, i, t) {
  line(c, [[-40, -100], [-88, -140 - Math.sin(t * 6) * 18]], 7, '#6f4323'); line(c, [[40, -100], [88, -140 + Math.sin(t * 6) * 18]], 7, '#6f4323');
  oval(c, 0, -40, 58, 52, '#fff'); oval(c, 0, -108, 42, 40, '#f8fcff'); oval(c, 0, -164, 31, 30, '#fff');
  oval(c, -10, -170, 4, 5, '#222'); oval(c, 12, -170, 4, 5, '#222'); poly(c, [[0, -164], [34, -157], [0, -152]], '#ff8c1a');
  box(c, -30, -142, 60, 13, 6, COLORS[mod(i, 6)]); box(c, 10, -138, 14, 40, 6, COLORS[mod(i, 6)]);
  box(c, -34, -196, 68, 9, 3, '#20243d'); box(c, -22, -236, 44, 44, 4, '#20243d');
  for (let k = 0; k < 3; k++) oval(c, 0, -122 + k * 22, 4.5, 4.5, '#222');
}
function gingerbread(c) {
  line(c, [[-20, -70], [-34, -18]], 44, '#b8702e'); line(c, [[20, -70], [34, -18]], 44, '#b8702e'); line(c, [[-76, -150], [76, -150]], 40, '#b8702e');
  oval(c, 0, -110, 46, 62, '#b8702e'); oval(c, 0, -205, 52, 50, '#c47a35');
  oval(c, -18, -212, 6, 7, '#fff'); oval(c, 18, -212, 6, 7, '#fff'); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(0, -200, 24, 0.4, 2.74); c.stroke();
  oval(c, 0, -140, 8, 8, '#e63946'); oval(c, 0, -112, 8, 8, '#2a9d8f'); line(c, [[-88, -138], [-88, -162]], 6, '#fff'); line(c, [[88, -138], [88, -162]], 6, '#fff');
}
function penguin(c) {
  oval(c, -24, -4, 26, 11, '#ff9f1c'); oval(c, 24, -4, 26, 11, '#ff9f1c'); oval(c, -62, -100, 16, 50, '#1d2440', 0.45); oval(c, 62, -100, 16, 50, '#1d2440', -0.45);
  oval(c, 0, -106, 64, 104, '#27304f'); oval(c, 0, -88, 44, 78, '#fff');
  oval(c, -17, -164, 9, 11, '#fff'); oval(c, 17, -164, 9, 11, '#fff'); oval(c, -15, -163, 5, 6, '#111'); oval(c, 19, -163, 5, 6, '#111'); poly(c, [[-13, -150], [13, -150], [0, -134]], '#ff9f1c');
  poly(c, [[-46, -186], [46, -186], [30, -250]], '#e63946'); box(c, -52, -196, 104, 18, 9, '#fff'); oval(c, 32, -250, 13, 13, '#fff');
}

function backdrop(c, x0, t, litAt) { // litAt(x) = seconds since the houses at x should switch on
  const sky = c.createLinearGradient(0, -900, 0, H); sky.addColorStop(0, '#050a24'); sky.addColorStop(0.6, '#14235c'); sky.addColorStop(1, '#5b4b9a');
  c.fillStyle = sky; c.fillRect(x0, -4000, W, H + 4000);
  const cell = Math.floor(x0 / 40);
  for (let i = cell - 1; i <= cell + 41; i++) { c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i * 9)); oval(c, i * 40 + rnd(i) * 40, rnd(i + 0.5) * 470, 1 + rnd(i + 0.2) * 2.4, 1 + rnd(i + 0.2) * 2.4, '#fff'); }
  c.globalAlpha = 1;
  c.fillStyle = '#26356f'; c.beginPath(); c.moveTo(x0, H); for (let x = x0; x <= x0 + W + 20; x += 20) c.lineTo(x, 600 + 65 * Math.sin(x / 510) + 34 * Math.sin(x / 210)); c.lineTo(x0 + W + 20, H); c.fill();
  for (let i = Math.floor(x0 / 200) - 1; i <= (x0 + W) / 200 + 1; i++) {
    const x = i * 200 + rnd(i) * 90, y = ground(x) + 12, lit = clamp(litAt(x) * 3);
    if (rnd(i + 7) < 0.42) {
      box(c, x - 58, y - 92, 116, 100, 3, ['#7a3b4e', '#3f5a7d', '#6b5136'][Math.floor(rnd(i + 3) * 3)]);
      poly(c, [[x - 76, y - 88], [x, y - 160], [x + 76, y - 88]], '#e9f1ff');
      for (const wx of [-30, 30]) { box(c, x + wx - 15, y - 68, 30, 34, 3, '#1a2142'); c.globalAlpha = lit; glow(c, x + wx, y - 50, 62, '#ffc85788'); box(c, x + wx - 15, y - 68, 30, 34, 3, '#ffd97a'); c.globalAlpha = 1; }
    } else {
      const s = 0.8 + rnd(i + 1) * 0.6;
      for (let k = 0; k < 3; k++) poly(c, [[x - (72 - k * 17) * s, y - k * 48 * s], [x, y - (92 + k * 48) * s], [x + (72 - k * 17) * s, y - k * 48 * s]], ['#134a45', '#1a5e54', '#237565'][k]);
      c.globalAlpha = lit; for (let k = 0; k < 7; k++) oval(c, x + (rnd(i + k) - 0.5) * (92 - k * 12) * s, y - (12 + k * 20) * s, 5, 5, Math.sin(t * 5 + k * 2) > 0 ? COLORS[k % 6] : '#fff'); c.globalAlpha = 1;
    }
  }
  c.fillStyle = '#eef5ff'; c.beginPath(); c.moveTo(x0, 5000); for (let x = x0; x <= x0 + W + 20; x += 20) c.lineTo(x, ground(x)); c.lineTo(x0 + W + 20, 5000); c.fill();
}
function sparkles(c, x0, t, y, count) { // glitter trail behind the star
  const head = headX(t);
  for (let i = 0; i < count; i++) { const x = head - 260 - i * 26; if (x < x0 - 40 || x > x0 + W + 40) continue; const k = 1 - i / count; c.globalAlpha = k * (0.4 + 0.6 * Math.abs(Math.sin(t * 9 + i))); oval(c, x, y(x) + (rnd(i) - 0.5) * 110 + (1 - k) * 90, 2 + 7 * k * rnd(i + 0.3), 2 + 7 * k * rnd(i + 0.3), i % 3 ? '#ffd86b' : '#fff'); }
  c.globalAlpha = 1;
}

function sleighAct(c, x0, t) {
  const y = x => 270 + 60 * Math.sin(x / 520), head = headX(t);
  backdrop(c, x0, t, x => since(t, x));
  sparkles(c, x0, t, y, 90);
  for (let i = Math.floor(x0 / 420) - 1; i <= (x0 + W) / 420 + 1; i++) {
    const x = i * 420 + 180, s = since(t, x) - 0.35; if (s < 0) continue;
    const top = y(x) + 60, floor = ground(x) + 24, fy = Math.min(floor, top + s * 200), sway = fy < floor ? Math.sin(s * 3) * 0.2 : 0;
    if (fy < floor) at(c, x, fy, sway, 1, () => { line(c, [[-40, -70], [-62, -150]], 3, '#fff'); line(c, [[40, -70], [62, -150]], 3, '#fff'); c.fillStyle = COLORS[mod(i + 2, 6)]; c.beginPath(); c.arc(0, -148, 66, Math.PI, 0); c.fill(); });
    gift(c, x, fy, 1, i, sway);
  }
  const sx = head - 210, sy = y(sx);
  line(c, [[sx + 90, sy], [head + 520, y(head + 520) - 10]], 4, '#ffd86b');
  for (let i = 0; i < 4; i++) { const x = head + i * 165; reindeer(c, x, y(x), t * 11 + i, i === 3); }
  at(c, sx, sy, Math.sin(t * 3) * 0.04, 1.15, () => {
    oval(c, -62, -58, 54, 60, '#8a5a2b'); gift(c, -84, -88, 0.55, 1, -0.2); gift(c, -42, -92, 0.55, 2, 0.2);
    at(c, 26, -14, 0, 1, () => santa(c));
    poly(c, [[-125, -42], [96, -20], [126, -62], [108, 34], [-98, 34]], '#c1121f'); line(c, [[-125, -42], [96, -20], [126, -62]], 9, '#ffd166');
    line(c, [[-118, 64], [104, 64], [142, 34]], 9, '#ffd166'); line(c, [[-66, 34], [-66, 64]], 7, '#ffd166'); line(c, [[62, 34], [62, 64]], 7, '#ffd166');
  });
}
function snowballAct(c, x0, t, n) {
  const x = headX(t), r = 60 + 190 * clamp(x / (n * W));
  backdrop(c, x0, t, () => 1);
  for (let i = Math.floor(x0 / 400) - 1; i <= (x0 + W) / 400 + 1; i++) { const sx = i * 400 + 200, k = pop((since(t, sx) - 0.5) * 2.2); if (k > 0) at(c, sx, ground(sx) + 45, Math.sin(t * 4 + i) * 0.07, k * 1.15, () => snowman(c, i, t + i)); }
  const y = ground(x) - r + 24;
  for (let i = 0; i < 26; i++) { const k = mod(t * 2 + rnd(i), 1); oval(c, x - r * 0.6 - k * 280 * rnd(i + 1), y + r - Math.sin(k * 3) * 130 * rnd(i + 2), 13 * (1 - k), 13 * (1 - k), '#fff'); }
  oval(c, x, y, r, r, '#fff');
  at(c, x, y, x / r, r / 100, () => { for (let i = 0; i < 9; i++) oval(c, Math.cos(i * 2.4) * (20 + i * 7), Math.sin(i * 2.4) * (20 + i * 7), 9, 6, '#cfe0f7'); line(c, [[70, -20], [120, -44]], 9, '#6f4323'); line(c, [[-50, 60], [-86, 100]], 9, '#d62839'); oval(c, -88, 104, 15, 15, '#fff'); });
  at(c, x + r + 150, ground(x + r + 150) + 30 - Math.abs(Math.sin(t * 9)) * 42, 0.16, 0.8, () => penguin(c));
}
function trainAct(c, x0, t) {
  const head = headX(t), rail = 800;
  backdrop(c, x0, t, () => 1);
  c.fillStyle = '#5b4636'; for (let x = Math.floor(x0 / 60) * 60; x < x0 + W; x += 60) c.fillRect(x, rail + 4, 36, 14);
  c.fillStyle = '#a9b4cc'; c.fillRect(x0, rail - 4, W, 9);
  const wheel = (x, r) => { oval(c, x, rail - r - 4, r, r, '#20243d'); at(c, x, rail - r - 4, head / r, 1, () => { line(c, [[-r + 6, 0], [r - 6, 0]], 5, '#ffd166'); line(c, [[0, -r + 6], [0, r - 6]], 5, '#ffd166'); }); };
  for (let i = 0; i < 9; i++) { // long enough to fill three screens
    const x = head - 460 - i * 330, bob = Math.sin(t * 12 + i) * 3; if (x < x0 - 300 || x > x0 + W + 300) continue;
    line(c, [[x + 120, rail - 50], [x + 220, rail - 50]], 9, '#20243d');
    if (i % 3 === 0) gift(c, x, rail - 150 + bob, 2.1, i); else if (i % 3 === 1) { gift(c, x - 65, rail - 150 + bob, 1.2, i + 1, -0.06); gift(c, x + 55, rail - 150 + bob, 1.4, i + 3, 0.06); } else at(c, x, rail - 130 + bob, Math.sin(t * 5 + i) * 0.1, 0.9, () => gingerbread(c));
    box(c, x - 140, rail - 155 + bob, 280, 118, 14, COLORS[(i + 3) % 6]); box(c, x - 140, rail - 155 + bob, 280, 18, 9, '#fff4d6'); wheel(x - 80, 31); wheel(x + 80, 31);
  }
  for (let i = 0; i < 9; i++) { const k = mod(t * 0.9 + i / 9, 1); c.globalAlpha = 0.85 * (1 - k); oval(c, head + 118 - k * 700, rail - 380 - k * 230, 26 + k * 85, 26 + k * 75, '#fff'); } c.globalAlpha = 1;
  box(c, head - 270, rail - 370, 190, 330, 14, '#c1121f'); box(c, head - 295, rail - 390, 240, 34, 12, '#ffd166'); box(c, head - 236, rail - 322, 122, 116, 12, '#ffe9a8');
  c.save(); c.beginPath(); c.rect(head - 236, rail - 322, 122, 116); c.clip(); at(c, head - 178, rail - 196, 0, 0.82, () => santa(c)); c.restore();
  box(c, head - 100, rail - 230, 300, 160, 70, '#1a7f64'); box(c, head + 90, rail - 352, 56, 130, 8, '#20243d'); box(c, head + 78, rail - 366, 80, 26, 8, '#ffd166'); oval(c, head + 10, rail - 232, 34, 30, '#ffd166');
  poly(c, [[head + 170, rail - 80], [head + 262, rail - 12], [head + 150, rail - 12]], '#ffd166'); glow(c, head + 214, rail - 155, 210, '#fff1a899'); oval(c, head + 202, rail - 155, 22, 26, '#fff7d1');
  wheel(head - 180, 46); wheel(head - 40, 46); wheel(head + 80, 40);
}
function rocketAct(c, x0, t) {
  const y = x => 360 + 170 * Math.sin(x / 480), head = headX(t);
  backdrop(c, x0, t, () => 1);
  c.lineCap = 'butt';
  COLORS.forEach((color, k) => { // the ribbon stays behind and fades slowly
    c.strokeStyle = color; c.lineWidth = 17; c.globalAlpha = 0.85 * clamp(1.6 - since(t, x0 + W / 2) / 8); c.beginPath();
    for (let x = Math.max(x0 - 40, -W); x <= Math.min(x0 + W + 40, head - 120); x += 20) c.lineTo(x, y(x) + (k - 2.5) * 17 + 7 * Math.sin(x / 70 - t * 6)); c.stroke();
  });
  c.globalAlpha = 1; sparkles(c, x0, t, y, 60);
  at(c, head, y(head), Math.atan(170 / 480 * Math.cos(head / 480)), 1.25, () => rocket(c, t));
}
function waveAct(c, x0, t, n, seq) { // a stadium wave of giant characters, one per screen
  const beat = t * 2.4 - (seq - 1) * 0.55, up = Math.max(0, Math.sin(beat)), squash = beat < 0 ? 0 : up;
  backdrop(c, x0, t, () => 1);
  const cx = x0 + W / 2; c.save(); c.translate(cx, 480); c.rotate(t * 0.15); c.globalAlpha = 0.12 + 0.3 * squash;
  for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); poly(c, [[0, 0], [2200, -230], [2200, 230]], COLORS[(seq + i) % 6]); } c.restore();
  oval(c, cx, 832, 190 * (1 - squash * 0.4), 24, '#8fa3d466');
  c.save(); c.translate(cx, 835 - squash * 190); c.rotate(Math.sin(beat * 2) * 0.1 * squash); c.scale(2.3 * (1.06 - squash * 0.08), 2.3 * (0.93 + squash * 0.1));
  [() => gingerbread(c), () => penguin(c), () => snowman(c, seq, t * 1.4), () => { gift(c, 0, 0, 1.3, seq); at(c, 0, -78 - 12 * squash, 0, 0.9, () => santa(c)); }][(seq - 1) % 4]();
  c.restore();
  for (let i = 0; i < 46; i++) { const k = mod(t * 0.45 + rnd(i), 1); at(c, x0 + rnd(i + 4) * W, k * 960 - 30, t * 4 + i, 1, () => { c.fillStyle = COLORS[i % 6]; c.fillRect(-8, -5, 16, 10); }); }
}

const ACTS = [sleighAct, waveAct, snowballAct, trainAct, rocketAct];
export const actLength = (act, n) => act === waveAct ? 14 : (n + (act === trainAct ? 4 : 2.2)) * PACE;
export const funLength = n => ACTS.reduce((s, a) => s + actLength(a, n), 0);

export function snow(c, x0, t, count = 90) {
  c.globalAlpha = 0.8;
  for (let i = 0; i < count; i++) { const z = 0.4 + rnd(i), y = mod(rnd(i + 0.7) * 940 + t * 75 * z, 940) - 20; oval(c, x0 + mod(rnd(i + 0.1) * W + Math.sin(t * 0.7 + i) * 34, W), y, 3.2 * z, 3.2 * z, '#fff'); }
  c.globalAlpha = 1;
}
export function drawFun(c, seq, n, t) {
  t = mod(t, funLength(n));
  let act = ACTS[0]; for (act of ACTS) { const d = actLength(act, n); if (t < d) break; t -= d; }
  const x0 = (seq - 1) * W, left = actLength(act, n) - t;
  c.save(); c.translate(-x0, 0); act(c, x0, t, n, seq); snow(c, x0, t, 60); c.restore();
  const fade = 1 - Math.min(clamp(t / 0.4), clamp(left / 0.4));
  if (fade) { c.globalAlpha = fade; c.fillStyle = '#050a24'; c.fillRect(0, -4000, W, H + 4000); c.globalAlpha = 1; }
}
