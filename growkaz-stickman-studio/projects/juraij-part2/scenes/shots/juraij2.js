// shots/juraij2.js — Kisah Juraij, Part 2 (p01–p12). Sensitive beats are symbolic only.
import { E, V, S, registerShot, veil, ease, prog, clamp, lerp, shake, glow, alpha, seg, circle, text, FONTS, wordTime, linGrad } from '/engine/core.js';
import { POSES, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { desert } from '../sets/desert.js';
import { person, bigPerson, sheep, GOLD } from '../lib/_costume.js';
import { SUJUD } from '../lib3/_army.js';
import { tower, cell } from '../lib11/_juraij.js';
import { JURAIJ, WARGA, WANITA, GEMBALA } from '../cast.js';

const wt = (w, after, info) => wordTime(w, after) - info.shot.start;
const HOLY = '#fff0c0', RED = '#ff5a4a';
const big = (g, s, y, c, a, size = V(96, 100)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 14, strokeColor: '#000', glow: 24, glowColor: alpha(c, 0.7), alpha: a });
const small = (g, s, y, c, a, size = V(52, 54)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 9, strokeColor: '#000', spacing: 3, alpha: a });
const fadeIn = (t, a, d = 0.4) => ease.out(prog(t, a, a + d));
const pop = (t, a) => ease.outBack(prog(t, a - 0.1, a + 0.3));
const STANDPRAY = { ...POSES.stand, eF: [16, -150], hF: [4, -136], eB: [12, -150], hB: [0, -140] };
const HOLDBABY = { ...POSES.stand, eF: [22, -140], hF: [30, -128], eB: [16, -142], hB: [24, -130] };
const FIST = { ...POSES.cheer, hF: [36, -250], hB: [-30, -240] };
const SKY = { day: ['#6a9ad8', '#a8c8e8', '#f0e0c0'], dusk: ['#3a2050', '#c86a4a', '#f8c890'] };
const P = (g, x, y, s, of, pose, o = {}) => person(g, { x, y, s, facing: o.f ?? 1, outfit: of, pose, expr: o.expr || 'neutral', talk: o.talk || 0, rot: o.rot, staff: o.staff, rim: o.rim, dim: o.dim });
const talk = (t, k = 0) => Math.max(0, 0.5 * Math.sin(t * 12 + k));
function baby(g, x, y, s) { g.fillStyle = '#f2ecdc'; g.beginPath(); g.ellipse(x, y, 34 * s, 22 * s, -0.3, 0, Math.PI * 2); g.fill(); circle(g, x + 20 * s, y - 10 * s, 13 * s, '#1a1410'); glow(g, x, y, 70 * s, '#fff0d0', 0.3); }
function crowd(g, t, x0, dx, y, s, n, o = {}) { for (let i = 0; i < n; i++) P(g, x0 + i * dx + (i % 2) * 12, y + (i % 2) * 18, s, WARGA[i % WARGA.length], breathe(o.pose ? o.pose(i) : POSES.stand, t, 1, i), { f: o.f ? o.f(i) : 1, expr: o.expr || 'neutral', talk: o.talk ? talk(t, i) : 0, rim: o.rim, dim: o.dim }); }
function towerAt(g, t, mood, o = {}) { const r = desert(g, t, { z: o.z ?? 1.05 }, { mood, sunX: o.sunX ?? V(-300, -220) }); const T = tower(g, E.W * (o.tx ?? 0.66), r.GY + V(120, 150), V(1.0, 1.15) * (o.ts ?? 1), o.lit ?? 1); return { ...r, T }; }

// p01 — title
registerShot('p01', { draw(g, t, info) {
  towerAt(g, t, 'night', { tx: 0.5, lit: 0.8 }); veil(g, '#200408', 0.4);
  UI.titleCard(g, t + 0.25, { lines: ['KISAH JURAIJ', 'PART 2'], dur: info.dur + 0.5, y: E.H * 0.2 });
  const a = fadeIn(t, 0.6, 0.4) * (1 - prog(t, info.dur - 0.25, info.dur));
  text(g, 'FITNAH YANG', E.W / 2, E.H * 0.2 + V(130, 150), { size: V(54, 52), color: RED, font: FONTS.title, glow: 22, glowColor: 'rgba(255,80,60,.6)', spacing: 3, alpha: a });
  text(g, 'MENGGUNCANG NEGERI', E.W / 2, E.H * 0.2 + V(195, 215), { size: V(54, 52), color: RED, font: FONTS.title, glow: 22, glowColor: 'rgba(255,80,60,.6)', spacing: 3, alpha: a });
} });
// p02 — "Kesalehan Juraij menjadi buah bibir di mana-mana."
registerShot('p02', { draw(g, t, info) {
  const { GY, M } = towerAt(g, t, 'golden', { tx: 0.85, ts: 0.6 });
  crowd(g, t, E.W * 0.1, E.W * 0.17, GY + V(230, 270), V(1.3, 1.35), 4, { f: (i) => (i % 2 ? -1 : 1), pose: (i) => (i % 2 ? POSES.talk : POSES.explain), expr: 'smile', talk: true, rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; text(g, ['Juraij…', 'ahli ibadah!', 'saleh…'][i], E.W * (0.2 + i * 0.25), E.H * (0.55 - p * 0.15), { size: V(36, 38), color: '#ffffff', font: FONTS.title, stroke: 7, strokeColor: '#000', alpha: Math.sin(p * Math.PI) }); }
  big(g, 'BUAH BIBIR', E.H * V(0.12, 0.12), GOLD(), pop(t, wt('buah', 5.5, info)), V(110, 116));
} });
// p03 — the woman of bad character boasts: "Kalau kalian mau… akan kugoda dia!"
registerShot('p03', { draw(g, t, info) {
  const q = wt('Kalau', 14.8, info);
  if (t < q - 0.2) { const { GY, M } = desert(g, t, { z: 1.08 }, { mood: 'dusk' }); P(g, E.W * 0.5, GY + V(240, 280), V(1.5, 1.55), WANITA, breathe(POSES.crossArms, t), { expr: 'smirk', rim: { color: M.rim, dir: [0, -1], w: 4 } }); crowd(g, t, E.W * 0.1, E.W * 0.6, GY + V(230, 270), V(1.3, 1.35), 2, { f: (i) => (i ? -1 : 1), pose: () => POSES.crossArms, expr: 'grin', rim: { color: M.rim, dir: [0, -1], w: 3 } }); small(g, 'BURUK PERANGAINYA', E.H * V(0.12, 0.12), RED, fadeIn(t, wt('buruk', 11.2, info) - 0.1), V(56, 58)); small(g, 'SOMBONG', E.H * V(0.18, 0.18), '#ffffff', fadeIn(t, wt('sombong,', 14, info) - 0.1), V(50, 52)); return; }
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a0a14', '#0a0206']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  bigPerson(g, E.W / 2, E.H * V(0.64, 0.62), V(270, 300), { outfit: WANITA, expr: 'smirk', talk: talk(t), rimColor: '#ff8aa0', rimSide: 1 });
  small(g, '"KALAU KALIAN MAU…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, q - 0.1), V(52, 54)); big(g, 'AKAN KUGODA DIA!"', E.H * V(0.17, 0.17), RED, pop(t, wt('kugoda', 16.3, info)), V(80, 84));
} });
// p04 — "mendatangi Juraij. Ia merayu… menggoda… Tapi Juraij sama sekali tidak menoleh."
registerShot('p04', { draw(g, t, info) {
  const tapi = wt('Tapi', 21.6, info);
  if (t < tapi - 0.2) { const { GY, M } = towerAt(g, t, 'dusk', { tx: 0.66 }); const k = Math.min(1, t / 1.6); P(g, lerp(E.W * 0.05, E.W * 0.38, ease.out(k)), GY + V(250, 290), V(1.35, 1.4), WANITA, k < 1 ? walkPose(t * 3.5) : breathe(POSES.explain, t), { expr: 'smirk', talk: k < 1 ? 0 : talk(t), rim: { color: M.rim, dir: [1, -0.4], w: 4 } }); small(g, 'MERAYU…', E.H * V(0.1, 0.1), '#ff8aa0', fadeIn(t, wt('merayu…', 20.3, info) - 0.1), V(56, 58)); small(g, 'MENGGODA…', E.H * V(0.16, 0.16), '#ff8aa0', fadeIn(t, wt('menggoda…', 21, info) - 0.1), V(56, 58)); return; }
  const { GY, CX } = cell(g, t, SKY.dusk, { sun: true });
  P(g, CX - 40, GY + V(170, 200), V(1.7, 1.8), JURAIJ, t < tapi + 0.8 ? breathe(STANDPRAY, t) : SUJUD, { rim: { color: HOLY, dir: [0, -1], w: 5 } });
  big(g, 'TIDAK MENOLEH', E.H * V(0.12, 0.12), HOLY, pop(t, wt('menoleh.', 23.6, info)), V(90, 96));
} });
// p05 — "Gagal menggoda Juraij… wanita itu menyimpan dendam."
registerShot('p05', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#3a0606', '#0a0202']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); glow(g, E.W / 2, E.H * 0.6, E.W * 0.6, RED, 0.2);
  bigPerson(g, E.W / 2, E.H * V(0.64, 0.62), V(270, 300), { outfit: WANITA, expr: t > wt('dendam.', 27.6, info) - 0.4 ? 'angry' : 'frown', rimColor: RED, rimSide: -1 });
  small(g, 'GAGAL', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1), V(60, 62)); big(g, 'DENDAM', E.H * V(0.17, 0.17), RED, pop(t, wt('dendam.', 27.6, info)), V(130, 140));
} });
// p06 — the shepherd near the tower; the sin itself is not shown (fade to black + text)
registerShot('p06', { draw(g, t, info) {
  const sin = wt('berbuat', 33.2, info);
  if (t < sin - 0.3) { const { GY, M } = towerAt(g, t, 'golden', { tx: 0.8, ts: 0.8 }); for (let i = 0; i < 4; i++) sheep(g, E.W * (0.12 + i * 0.12), GY + V(300, 340) + (i % 2) * 20, V(1.0, 1.0), 1, t, i, null); P(g, E.W * 0.6, GY + V(260, 300), V(1.3, 1.35), GEMBALA, breathe({ ...POSES.sit, head: [12, -168] }, t), { staff: true, rim: { color: M.rim, dir: [1, -0.4], w: 4 } }); const k = Math.min(1, t / 2); P(g, lerp(-E.W * 0.05, E.W * 0.38, ease.out(k)), GY + V(250, 290), V(1.3, 1.35), WANITA, k < 1 ? walkPose(t * 3.5) : breathe(POSES.stand, t), { expr: 'smirk', rim: { color: M.rim, dir: [1, -0.4], w: 4 } }); small(g, 'SEORANG PENGGEMBALA', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('penggembala', 29.4, info) - 0.1), V(52, 54)); veil(g, '#000', prog(t, sin - 0.9, sin - 0.3)); return; }
  g.fillStyle = '#000'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  big(g, 'BERBUAT DOSA', E.H * 0.47, RED, fadeIn(t, sin - 0.2, 0.5), V(100, 106));
} });
// p07 — "Waktu berlalu. Wanita itu hamil… lalu melahirkan seorang bayi."
registerShot('p07', { draw(g, t, info) {
  const b = wt('melahirkan', 38.6, info);
  if (t < b - 0.3) { g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#03050f', '#141a38']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); FX.stars(g, t, { count: 160 }); const ph = (t * 1.5) % 1; for (let i = 0; i < 5; i++) { const x = E.W * (0.12 + i * 0.19), r = V(44, 48); circle(g, x, E.H * 0.45, r, '#f4ecd8'); circle(g, x + r * (1.6 - (i + ph) * 0.32), E.H * 0.45, r, '#0a0e22'); } big(g, 'WAKTU BERLALU…', E.H * 0.6, '#ffffff', fadeIn(t, 0.1), V(70, 72)); return; }
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1a1008', '#0a0604']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); glow(g, E.W / 2, E.H * 0.52, 300, '#ffd8a0', 0.25);
  baby(g, E.W / 2, E.H * 0.52, V(3.2, 3.4) * (0.9 + 0.1 * ease.outBack(prog(t, b - 0.2, b + 0.3))));
  big(g, 'SEORANG BAYI', E.H * V(0.3, 0.3), '#ffffff', pop(t, wt('bayi.', 39.8, info)), V(84, 88));
} });
// p08 — "orang-orang bertanya siapa ayahnya… ia menjawab dengan lantang: Ini anak… Juraij!"
registerShot('p08', { draw(g, t, info) {
  const ans = wt('Ini', 45.1, info); const { GY, M } = desert(g, t, { z: 1.08 }, { mood: 'dusk' });
  crowd(g, t, E.W * 0.08, E.W * 0.15, GY + V(230, 270), V(1.25, 1.3), 3, { pose: () => POSES.shrug, expr: t > ans + 0.6 ? 'shocked' : 'thinking', talk: t < ans, rim: { color: M.rim, dir: [1, -0.4], w: 3 } });
  const wx = E.W * 0.72, wy = GY + V(250, 290), s = V(1.4, 1.45); P(g, wx, wy, s, WANITA, t > ans - 0.2 ? { ...POSES.point, hB: [24, -130], eB: [16, -142] } : breathe(HOLDBABY, t), { f: -1, expr: 'angry', talk: t > ans - 0.2 ? talk(t) : 0, rim: { color: M.rim, dir: [-1, -0.4], w: 4 } }); baby(g, wx - 30 * s, wy - 125 * s, s * 0.8);
  small(g, 'SIAPA AYAHNYA?', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('siapa', 42, info) - 0.1) * (1 - prog(t, ans - 0.4, ans - 0.1)), V(60, 62));
  small(g, '"INI ANAK…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, ans - 0.1), V(60, 62)); if (t > wt('Juraij!', 46.3, info) - 0.1) { const [qx] = shake(t, 5, 30); text(g, 'JURAIJ!"', E.W / 2 + qx, E.H * V(0.18, 0.18), { size: V(130, 140), color: RED, font: FONTS.title, stroke: 16, strokeColor: '#000', glow: 26, glowColor: alpha(RED, 0.7), alpha: pop(t, wt('Juraij!', 46.3, info)) }); }
} });
// p09 — "Seluruh negeri gempar! Orang-orang marah besar."
registerShot('p09', { draw(g, t, info) {
  const [qx, qy] = shake(t, 4, 20); g.translate(qx, qy); const { GY, M } = desert(g, t, { z: 1.12 }, { mood: 'pharaoh' }); veil(g, '#200004', 0.2);
  crowd(g, t, E.W * 0.08, E.W * 0.17, GY + V(230, 270), V(1.4, 1.45), 5, { pose: () => FIST, expr: 'angry', talk: true, rim: { color: RED, dir: [0, -1], w: 4 } });
  big(g, 'GEMPAR!', E.H * V(0.12, 0.12), '#ffffff', pop(t, wt('gempar!', 48.6, info)), V(130, 140)); small(g, 'MARAH BESAR', E.H * V(0.19, 0.19), RED, fadeIn(t, wt('marah', 50, info) - 0.1), V(60, 62));
} });
// p10 — "membawa kapak dan palu… dan menghancurkan tempat ibadah Juraij!"
registerShot('p10', { draw(g, t, info) {
  const smash = wt('menghancurkan', 54, info), f = ease.in(prog(t, smash + 0.3, smash + 1.8)), [qx, qy] = t > smash ? shake(t, 8 * (1 - prog(t, smash + 1.8, info.dur)), 26) : [0, 0]; g.translate(qx, qy);
  const { GY, M } = desert(g, t, { z: 1.05 }, { mood: 'pharaoh' }); veil(g, '#200004', 0.2);
  const bx = E.W * 0.66, by = GY + V(120, 150); g.save(); g.translate(bx + V(100, 110), by); g.rotate(f * 1.3); tower(g, -V(100, 110), 0, V(1.0, 1.15), 0.6 * (1 - f)); g.restore();
  if (f > 0.95) FX.dust(g, bx + 200, by, t - smash - 1.8, { count: 22, color: '#c8a880' });
  for (let i = 0; i < 4; i++) { const sw = Math.max(0, Math.sin(t * 7 + i * 1.5)); P(g, E.W * (0.1 + i * 0.13), GY + V(250, 290) + (i % 2) * 18, V(1.3, 1.35), WARGA[i], { ...POSES.point, hF: [lerp(-10, 70, sw), lerp(-270, -180, sw)], eF: [lerp(10, 50, sw), lerp(-220, -180, sw)] }, { expr: 'angry', rim: { color: RED, dir: [1, -0.4], w: 4 } }); const hx = E.W * (0.1 + i * 0.13) + lerp(-10, 70, sw) * V(1.3, 1.35), hy = GY + V(250, 290) + (i % 2) * 18 + lerp(-270, -180, sw) * V(1.3, 1.35); seg(g, [[hx, hy], [hx + 10, hy - 70]], 6, '#5a3a1a'); g.fillStyle = '#8a8a90'; g.fillRect(hx - 6, hy - 86, 34, 22); }
  small(g, 'KAPAK & PALU', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('kapak', 52.2, info) - 0.1) * (1 - prog(t, smash - 0.3, smash)), V(60, 62));
  big(g, 'DIHANCURKAN!', E.H * V(0.12, 0.12), RED, pop(t, smash), V(110, 116));
} });
// p11 — "Juraij diseret turun… dipukuli… dan dipermalukan di depan semua orang."  (non-graphic)
registerShot('p11', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.1 }, { mood: 'pharaoh' }); veil(g, '#1a0004', 0.3);
  const hit = wt('dipukuli…', 57.6, info), shame = wt('dipermalukan', 58.8, info);
  const drag = Math.min(1, t / (hit - 0.1)), jx = lerp(E.W * 0.75, E.W * 0.5, ease.out(drag));
  const flash = t > hit && t < shame && Math.sin(t * 14) > 0.6; if (flash) { const [qx, qy] = shake(t, 6, 30); g.translate(qx, qy); }
  crowd(g, t, E.W * 0.04, E.W * 0.15, GY + V(200, 240), V(1.2, 1.25), 2, { pose: () => (t > shame ? POSES.point : FIST), expr: t > shame ? 'grin' : 'angry', talk: true, dim: true, rim: { color: RED, dir: [0, -1], w: 3 } });
  crowd(g, t, E.W * 0.82, E.W * 0.13, GY + V(200, 240), V(1.2, 1.25), 2, { f: () => -1, pose: () => (t > shame ? POSES.point : FIST), expr: t > shame ? 'grin' : 'angry', talk: true, dim: true, rim: { color: RED, dir: [0, -1], w: 3 } });
  P(g, jx + V(120, 110), GY + V(270, 310), V(1.4, 1.45), WARGA[2], drag < 1 ? walkPose(t * 4) : POSES.point, { f: -1, expr: 'angry', rim: { color: RED, dir: [-1, -0.4], w: 4 } });
  P(g, jx, GY + V(280, 320), V(1.5, 1.55), JURAIJ, drag < 1 ? { ...POSES.fall } : POSES.kneel, { rot: drag < 1 ? -0.25 : 0, expr: 'sad', rim: { color: HOLY, dir: [0, -1], w: 4 } });
  if (flash) glow(g, jx, GY + V(120, 140), 200, '#ffffff', 0.25);
  [['DISERET', 'diseret', 56.5], ['DIPUKULI', 'dipukuli…', 57.6], ['DIPERMALUKAN', 'dipermalukan', 58.8]].forEach(([s, w, af], i) => small(g, s, E.H * V(0.08 + i * 0.06, 0.08 + i * 0.06), i === 1 ? RED : '#ffffff', fadeIn(t, wt(w, af, info) - 0.1, 0.2), V(58, 60)));
} });
// p12 — "Bagaimana ia bisa membuktikan bahwa dirinya tidak bersalah?"
registerShot('p12', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0a0608', '#1a1014']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); glow(g, E.W / 2, E.H * 0.6, E.W * 0.5, HOLY, 0.12);
  bigPerson(g, E.W / 2, E.H * V(0.64, 0.62), V(270, 300), { outfit: JURAIJ, expr: 'sad', look: [0, -0.3], rimColor: HOLY, rimSide: -1 });
  big(g, '?', E.H * V(0.12, 0.12), GOLD(), pop(t, 0.3), V(160, 170));
  small(g, 'BAGAIMANA MEMBUKTIKAN', E.H * V(0.2, 0.2), '#ffffff', fadeIn(t, wt('membuktikan', 61.9, info) - 0.1), V(48, 50)); big(g, 'TIDAK BERSALAH?', E.H * V(0.26, 0.26), HOLY, fadeIn(t, wt('tidak', 63, info) - 0.1), V(76, 80));
  small(g, 'BERSAMBUNG KE PART 3', E.H * V(0.94, 0.94), '#ffffff', fadeIn(t, info.dur - 1.6), V(44, 46));
} });
