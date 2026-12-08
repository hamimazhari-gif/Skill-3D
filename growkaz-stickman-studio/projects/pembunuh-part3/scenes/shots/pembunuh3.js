// shots/pembunuh3.js — Kisah Pembunuh 100 Orang, Part 3 (c01–c15).
// Allah: never depicted (light / earth moving only). Angels: men in robes, faces hidden by light, no wings. Death shown gently.
import { E, V, S, registerShot, veil, ease, prog, clamp, lerp, shake, glow, alpha, seg, circle, rr, poly, text, FONTS, wordTime, linGrad } from '/engine/core.js';
import { POSES, breathe, walkPose, headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { desert } from '../sets/desert.js';
import { person, bigPerson, GOLD } from '../lib/_costume.js';
import { tamu } from '../lib12/_pembunuh.js';
import { PEMBUNUH, WARGA } from '../cast.js';

const wt = (w, after, info) => wordTime(w, after) - info.shot.start;
const HOLY = '#fff0c0', RED = '#ff3a2a', HOPE = '#ffd27a', COLD = '#9ab0d8';
const AZAB = { top: 'dress', color: '#2a2a34', head: 'hood', headColor: '#3a3a48' };
const big = (g, s, y, c, a, size = V(96, 100)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 14, strokeColor: '#000', glow: 24, glowColor: alpha(c, 0.7), alpha: a });
const small = (g, s, y, c, a, size = V(52, 54)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 9, strokeColor: '#000', spacing: 3, alpha: a });
const fadeIn = (t, a, d = 0.4) => ease.out(prog(t, a, a + d));
const fadeOut = (t, a, d = 0.3) => 1 - prog(t, a - d, a);
const pop = (t, a) => ease.outBack(prog(t, a - 0.1, a + 0.3));
const bg = (g, a, b) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, [a, b]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); };
const P = (g, x, y, s, of, pose, o = {}) => person(g, { x, y, s, facing: o.f ?? 1, outfit: of, pose, expr: o.expr || 'neutral', talk: o.talk || 0, rot: o.rot, rim: o.rim, dim: o.dim });
const K = (g, x, y, s, pose, o = {}) => P(g, x, y, s, PEMBUNUH, pose, { expr: 'sad', rim: { color: '#c86a5a', dir: [0, -1], w: 4 }, ...o });
const lying = (g, x, y, s, o = {}) => K(g, x, y, s, { ...POSES.lie, eF: [30, -150], hF: [40, -200] }, { rot: Math.PI / 2, expr: o.expr || 'neutral', dim: o.dim, rim: o.rim });
function azab(g, o, k = 1) { person(g, { ...o, outfit: AZAB, expr: 'neutral', rim: { color: COLD, dir: [0, -1], w: 4 } }); const [hx, hy, r] = headPos(o); glow(g, hx, hy, r * 3.5 * k, COLD, 0.7); circle(g, hx, hy, r * 1.05, alpha('#dde6ff', 0.9 * Math.min(1, k))); }
// a land on the horizon: bad = dark red blocks, good = bright pale blocks with light
function land(g, x, GY, good, t, a = 1) { g.save(); g.globalAlpha = a; if (good) { glow(g, x, GY - 40, 240, HOPE, 0.4); g.fillStyle = '#f4e4b0'; } else { glow(g, x, GY - 40, 200, RED, 0.25); g.fillStyle = '#2a0a0a'; } for (let i = 0; i < 6; i++) g.fillRect(x - 130 + i * 44, GY - 40 - ((i * 37) % 70), 38, 40 + ((i * 37) % 70)); g.restore(); }
const pair = (g, t, xm, xa, y, s, d = 1) => { g.save(); g.globalAlpha = d; tamu(g, { x: xm, y, s, facing: 1, pose: breathe(POSES.stand, t) }); tamu(g, { x: xm + 110 * s, y: y + 10, s, facing: 1, pose: breathe(POSES.stand, t, 1, 1) }); azab(g, { x: xa, y: y + 10, s, facing: -1, pose: breathe(POSES.stand, t, 1, 2) }); azab(g, { x: xa + 110 * s, y, s, facing: -1, pose: breathe(POSES.stand, t, 1, 3) }); g.restore(); };

// c01 — hook: "Ia tidak pernah sampai ke negeri itu."  on-screen: "Nasibnya ditentukan oleh… sejengkal tanah"
registerShot('c01', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.08, x: t * 14 }, { mood: 'dusk' }); land(g, E.W * 0.95, GY, true, t, 0.6);
  K(g, E.W * 0.38, GY + V(280, 320), V(1.4, 1.45), walkPose(t * 2.6), { expr: 'neutral', rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  small(g, 'NASIBNYA DITENTUKAN OLEH…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.05, 0.25), V(48, 50));
  big(g, 'SEJENGKAL TANAH', E.H * V(0.17, 0.17), GOLD(), pop(t, 0.5), V(96, 100));
} });
// c02 — title + "Di tengah perjalanan… ajalnya tiba."
registerShot('c02', { draw(g, t, info) {
  const { GY } = desert(g, t, { z: 1.1 }, { mood: 'night' }); veil(g, '#000', 0.25); const aj = wt('ajalnya', 3.9, info), f = prog(t, aj - 0.2, aj + 0.9);
  const x = E.W * 0.45, y = GY + V(290, 330), s = V(1.5, 1.55);
  if (f < 0.5) K(g, x, y, s, t < aj - 0.2 ? walkPose(t * 2) : POSES.kneel, { expr: 'scared', rim: { color: '#a9b8ff', dir: [0, -1], w: 4 } }); else lying(g, x, y, s, { dim: true });
  UI.titleCard(g, t + 0.25, { lines: ['PEMBUNUH 100 ORANG', 'PART 3'], dur: aj, y: E.H * 0.26 });
  text(g, 'SEJENGKAL MENUJU SURGA', E.W / 2, E.H * 0.26 + V(130, 150), { size: V(50, 52), color: HOPE, font: FONTS.title, glow: 22, glowColor: 'rgba(255,200,100,.6)', spacing: 2, alpha: fadeIn(t, 0.3, 0.3) * fadeOut(t, aj) });
  small(g, 'DI TENGAH PERJALANAN…', E.H * V(0.2, 0.2), '#ffffff', fadeIn(t, aj - 0.1), V(50, 52)); big(g, 'AJALNYA TIBA', E.H * V(0.27, 0.27), '#c8d0ff', pop(t, wt('tiba.', 4.3, info)), V(88, 92));
} });
// c03 — "Tapi perhatikan apa yang ia lakukan di detik terakhirnya."
registerShot('c03', { draw(g, t, info) {
  const { GY } = desert(g, t, { z: 1.3 + t * 0.03 }, { mood: 'night' }); land(g, E.W * 1.0, GY, true, t, 0.8); veil(g, '#000', 0.2);
  lying(g, E.W * 0.42, GY + V(330, 380), V(1.9, 2.0), { expr: 'sad', rim: { color: HOPE, dir: [1, -0.3], w: 4 } });
  g.strokeStyle = alpha('#ffffff', 0.3); g.lineWidth = 10; g.strokeRect(24, 24, E.W - 48, E.H - 48);
  small(g, 'TAPI PERHATIKAN…', E.H * V(0.2, 0.2), '#ffffff', fadeIn(t, 0.1), V(58, 60)); big(g, 'DETIK TERAKHIRNYA', E.H * V(0.27, 0.27), HOPE, pop(t, wt('detik', 8.7, info)), V(80, 84));
} });
// c04 — "Dengan sisa tenaga… ia menyeret dadanya ke depan… mendekat… ke arah negeri tujuannya."
registerShot('c04', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.15 }, { mood: 'night' }); const st = wt('menyeret', 12.2, info), k = ease.inOut(prog(t, st, info.dur - 0.6));
  land(g, E.W * 0.98, GY, true, t, 0.7 + 0.3 * k); FX.godRays(g, E.W * 0.98, -E.H * 0.05, { count: 6, angle: Math.PI / 2 + 0.1, spread: 0.25, len: E.H * 1.1, color: HOLY, a: 0.1, t });
  const x = lerp(E.W * 0.3, E.W * 0.46, k), y = GY + V(320, 360), s = V(1.8, 1.9), w = Math.sin(t * 5) * 6 * (t > st && k < 1 ? 1 : 0);
  g.strokeStyle = alpha('#c8a880', 0.5); g.lineWidth = 8; g.beginPath(); g.moveTo(E.W * 0.12, y + 4); g.lineTo(x - 40, y + 4); g.stroke();
  K(g, x + w, y, s, { ...POSES.lie, eF: [30, -150], hF: [lerp(20, 60, (Math.sin(t * 5) + 1) / 2), -210] }, { rot: Math.PI / 2, expr: 'sad', rim: { color: HOPE, dir: [1, -0.3], w: 4 } });
  if (t > st) FX.dust(g, x + 120, y, (t - st) % 1, { count: 8, color: '#c8a880' });
  small(g, 'DENGAN SISA TENAGA…', E.H * V(0.2, 0.2), '#ffffff', fadeIn(t, 0.05) * fadeOut(t, wt('mendekat…', 14.6, info) - 0.1), V(52, 54));
  big(g, 'MENYERET DADANYA', E.H * V(0.27, 0.27), HOPE, pop(t, st) * fadeOut(t, wt('mendekat…', 14.6, info) - 0.1), V(82, 86));
  big(g, 'MENDEKAT…', E.H * V(0.22, 0.22), HOPE, pop(t, wt('mendekat…', 14.6, info)), V(100, 106)); small(g, 'KE NEGERI TUJUANNYA', E.H * V(0.3, 0.3), '#ffffff', fadeIn(t, wt('arah', 16.3, info) - 0.2), V(54, 56));
} });
// c05 — "Lalu langit terbuka. Turunlah malaikat rahmat… dan malaikat azab."
registerShot('c05', { draw(g, t, info) {
  bg(g, '#05040c', '#000'); FX.stars(g, t, { count: 140 }); const o = ease.inOut(prog(t, 0.2, wt('Turunlah', 20.5, info))), d1 = ease.out(prog(t, wt('rahmat…', 21.5, info) - 0.8, wt('rahmat…', 21.5, info) + 0.6)), d2 = ease.out(prog(t, wt('azab.', 22.6, info) - 0.8, wt('azab.', 22.6, info) + 0.6));
  glow(g, E.W / 2, 0, E.W * 0.6 * o, HOLY, 0.4 * o); FX.godRays(g, E.W / 2, -E.H * 0.05, { count: 11, angle: Math.PI / 2, spread: 0.5 * o, len: E.H * 1.2, color: HOLY, a: 0.16 * o, t });
  g.fillStyle = '#14121e'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(E.W * 0.1 + i * 80 - o * 300, E.H * 0.08 + (i % 2) * 40, 220, 80, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(E.W * 0.9 - i * 80 + o * 300, E.H * 0.08 + (i % 2) * 40, 220, 80, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#0a0a10'; g.fillRect(-E.W, E.H * 0.88, E.W * 3, E.H); lying(g, E.W / 2, E.H * 0.9, V(1.2, 1.25), { dim: true });
  const s = V(1.25, 1.3), y = E.H * 0.86;
  g.save(); g.globalAlpha = d1; tamu(g, { x: E.W * 0.12, y: y - E.H * 0.25 * (1 - d1), s, facing: 1, pose: POSES.stand }); tamu(g, { x: E.W * 0.28, y: y + 10 - E.H * 0.25 * (1 - d1), s, facing: 1, pose: POSES.stand }); g.restore();
  g.save(); g.globalAlpha = d2; azab(g, { x: E.W * 0.72, y: y + 10 - E.H * 0.25 * (1 - d2), s, facing: -1, pose: POSES.stand }); azab(g, { x: E.W * 0.88, y: y - E.H * 0.25 * (1 - d2), s, facing: -1, pose: POSES.stand }); g.restore();
  big(g, 'LANGIT TERBUKA', E.H * V(0.22, 0.22), HOLY, pop(t, wt('langit', 18.7, info)) * fadeOut(t, wt('Turunlah', 20.5, info) - 0.1), V(88, 92));
  text(g, 'MALAIKAT RAHMAT', E.W * 0.22, E.H * V(0.95, 0.95), { size: V(40, 42), color: HOPE, font: FONTS.title, stroke: 8, strokeColor: '#000', alpha: d1 });
  text(g, 'MALAIKAT AZAB', E.W * 0.8, E.H * V(0.95, 0.95), { size: V(40, 42), color: COLD, font: FONTS.title, stroke: 8, strokeColor: '#000', alpha: d2 });
} });
// c06 — "Malaikat azab berkata: Dia milik kami! Seumur hidupnya, ia tak pernah berbuat baik!"
registerShot('c06', { draw(g, t, info) {
  bg(g, '#0a0e1a', '#000'); glow(g, E.W * 0.7, E.H * 0.7, E.W * 0.6, COLD, 0.15); g.fillStyle = '#0a0a10'; g.fillRect(-E.W, E.H * 0.88, E.W * 3, E.H);
  lying(g, E.W * 0.32, E.H * 0.9, V(1.3, 1.35), { dim: true }); const s = V(1.6, 1.65);
  azab(g, { x: E.W * 0.62, y: E.H * 0.88, s, facing: -1, pose: t > wt('"Dia', 25.8, info) ? POSES.point : breathe(POSES.stand, t) }); azab(g, { x: E.W * 0.84, y: E.H * 0.87, s, facing: -1, pose: breathe(POSES.crossArms, t) });
  small(g, 'MALAIKAT AZAB:', E.H * V(0.1, 0.1), COLD, fadeIn(t, 0.05), V(52, 54));
  big(g, '"DIA MILIK KAMI!', E.H * V(0.17, 0.17), '#dde6ff', pop(t, wt('"Dia', 25.8, info)), V(84, 88));
  small(g, 'TAK PERNAH', E.H * V(0.25, 0.25), '#ffffff', fadeIn(t, wt('tak', 28.4, info) - 0.1), V(52, 54)); big(g, 'BERBUAT BAIK!"', E.H * V(0.32, 0.32), RED, pop(t, wt('berbuat', 29.1, info)), V(84, 88));
} });
// c07 — "Malaikat rahmat membalas: Tidak! Dia datang dengan hati yang bertobat!"
registerShot('c07', { draw(g, t, info) {
  bg(g, '#1a1408', '#000'); glow(g, E.W * 0.3, E.H * 0.7, E.W * 0.6, HOPE, 0.18); g.fillStyle = '#0a0a10'; g.fillRect(-E.W, E.H * 0.88, E.W * 3, E.H);
  lying(g, E.W * 0.68, E.H * 0.9, V(1.3, 1.35), { dim: true, rim: { color: HOPE, dir: [0, -1], w: 3 } }); const s = V(1.6, 1.65);
  tamu(g, { x: E.W * 0.16, y: E.H * 0.87, s, facing: 1, pose: breathe(POSES.stand, t) }); tamu(g, { x: E.W * 0.38, y: E.H * 0.88, s, facing: 1, pose: t > wt('"Tidak!', 32.6, info) ? POSES.explain : breathe(POSES.stand, t, 1, 1) });
  small(g, 'MALAIKAT RAHMAT:', E.H * V(0.1, 0.1), HOPE, fadeIn(t, 0.05), V(52, 54));
  big(g, '"TIDAK!', E.H * V(0.18, 0.18), '#ffffff', pop(t, wt('"Tidak!', 32.6, info)), V(110, 116));
  small(g, 'DIA DATANG DENGAN', E.H * V(0.26, 0.26), '#ffffff', fadeIn(t, wt('Dia', 33.6, info) - 0.1), V(52, 54)); big(g, 'HATI YANG BERTOBAT!"', E.H * V(0.33, 0.33), HOPE, pop(t, wt('hati', 34.6, info)), V(76, 80));
} });
// c08 — "Siapa yang benar?"
registerShot('c08', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, E.W, 0, ['#2a2008', '#0a0a10', '#0a1428']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.fillStyle = '#0a0a10'; g.fillRect(-E.W, E.H * 0.88, E.W * 3, E.H);
  lying(g, E.W / 2, E.H * 0.9, V(1.2, 1.25), { dim: true }); pair(g, t, E.W * 0.1, E.W * 0.7, E.H * 0.87, V(1.25, 1.3));
  big(g, 'SIAPA YANG BENAR?', E.H * 0.4, '#ffffff', pop(t, 0.1), V(90, 96));
} });
// c09 — "Datanglah malaikat lain dalam wujud manusia. Ukurlah jarak kedua negeri itu. Ke mana ia lebih dekat… dialah milik golongan itu."
registerShot('c09', { draw(g, t, info) {
  bg(g, '#0a0812', '#000'); g.fillStyle = '#0a0a10'; g.fillRect(-E.W, E.H * 0.88, E.W * 3, E.H); const a = ease.out(prog(t, 0.1, 1.2)), u = wt('"Ukurlah', 41.5, info), km = wt('Ke', 43.7, info);
  FX.godRays(g, E.W / 2, -E.H * 0.05, { count: 7, angle: Math.PI / 2, spread: 0.3, len: E.H * 1.2, color: HOLY, a: 0.12 * a, t });
  lying(g, E.W / 2, E.H * 0.92, V(1.1, 1.15), { dim: true }); pair(g, t, E.W * 0.04, E.W * 0.78, E.H * 0.87, V(1.05, 1.1), 0.7);
  g.save(); g.globalAlpha = a; tamu(g, { x: E.W / 2, y: E.H * 0.8 - 60 * (1 - a), s: V(1.5, 1.55), facing: 1, pose: t > u ? (t > km ? POSES.point : POSES.explain) : breathe(POSES.stand, t) }, 1.2); g.restore();
  small(g, 'MALAIKAT LAIN', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1) * fadeOut(t, u - 0.1), V(56, 58)); small(g, 'DALAM WUJUD MANUSIA', E.H * V(0.16, 0.16), HOLY, fadeIn(t, wt('wujud', 40, info) - 0.1) * fadeOut(t, u - 0.1), V(52, 54));
  small(g, '"UKURLAH JARAK', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, u - 0.1) * fadeOut(t, km - 0.1), V(56, 58)); big(g, 'KEDUA NEGERI', E.H * V(0.17, 0.17), GOLD(), pop(t, wt('kedua', 42.1, info)) * fadeOut(t, km - 0.1), V(92, 96));
  small(g, 'KE MANA IA LEBIH DEKAT…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, km - 0.1), V(50, 52)); big(g, 'DIALAH MILIKNYA"', E.H * V(0.17, 0.17), GOLD(), pop(t, wt('dialah', 45.4, info)), V(88, 92));
} });
// c10 — "Tapi sebelum diukur… Allah memerintahkan bumi: negeri yang buruk… menjauhlah. Negeri yang baik… mendekatlah."
registerShot('c10', { draw(g, t, info) {
  const al = wt('Allah', 49.4, info), bu = wt('menjauhlah.', 52.7, info), ba = wt('mendekatlah.', 55.2, info);
  const kb = ease.inOut(prog(t, bu - 0.8, bu + 0.9)), kg = ease.inOut(prog(t, ba - 0.8, ba + 0.9)), q = (t > bu - 0.8 && t < bu + 0.9) || (t > ba - 0.8 && t < ba + 0.9);
  if (q) { const [qx, qy] = shake(t, 4, 24); g.translate(qx, qy); }
  const { GY } = desert(g, t, { z: 1.0 }, { mood: 'golden' }); const L = fadeIn(t, al - 0.2, 0.8);
  FX.godRays(g, E.W / 2, -E.H * 0.05, { count: 9, angle: Math.PI / 2, spread: 0.5, len: E.H * 1.2, color: HOLY, a: 0.12 * L, t });
  land(g, lerp(E.W * 0.12, -E.W * 0.12, kb), GY, false, t); land(g, lerp(E.W * 0.88, E.W * 0.66, kg), GY, true, t);
  lying(g, E.W * 0.48, GY + V(300, 340), V(1.3, 1.35), { dim: true, rim: { color: HOPE, dir: [0, -1], w: 3 } });
  if (t > bu - 0.8) for (let i = 0; i < 3; i++) seg(g, [[E.W * (0.32 - i * 0.04), GY - 110 + i * 30], [E.W * (0.24 - i * 0.04), GY - 110 + i * 30]], 5, alpha(RED, 0.6 * (1 - kb)));
  if (t > ba - 0.8) for (let i = 0; i < 3; i++) seg(g, [[E.W * (0.62 + i * 0.04), GY - 110 + i * 30], [E.W * (0.54 + i * 0.04), GY - 110 + i * 30]], 5, alpha(HOPE, 0.8 * (1 - kg)));
  small(g, 'SEBELUM DIUKUR…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.05) * fadeOut(t, al - 0.1), V(56, 58));
  small(g, 'ALLAH MEMERINTAHKAN BUMI', E.H * V(0.1, 0.1), HOLY, fadeIn(t, al - 0.1), V(48, 50));
  small(g, 'NEGERI YANG BURUK…', E.H * V(0.17, 0.17), '#ffffff', fadeIn(t, wt('negeri', 51.4, info) - 0.1) * fadeOut(t, wt('Negeri', 53.9, info) - 0.1), V(54, 56)); big(g, 'MENJAUHLAH', E.H * V(0.24, 0.24), RED, pop(t, bu) * fadeOut(t, wt('Negeri', 53.9, info) - 0.1), V(96, 100));
  small(g, 'NEGERI YANG BAIK…', E.H * V(0.17, 0.17), '#ffffff', fadeIn(t, wt('Negeri', 53.9, info) - 0.1), V(54, 56)); big(g, 'MENDEKATLAH', E.H * V(0.24, 0.24), HOPE, pop(t, ba), V(96, 100));
} });
// c11 — "Jarak pun diukur… Dan hasilnya… ia lebih dekat ke negeri yang baik."
registerShot('c11', { draw(g, t, info) {
  const { GY } = desert(g, t, { z: 1.0 }, { mood: 'golden' }); veil(g, '#000', 0.15); const r = wt('lebih', 60.9, info), m = ease.inOut(prog(t, 0.2, 1.6));
  land(g, -E.W * 0.12, GY, false, t); land(g, E.W * 0.66, GY, true, t); const bx = E.W * 0.48, by = GY + V(300, 340);
  lying(g, bx, by, V(1.3, 1.35), { dim: true, rim: { color: HOPE, dir: [0, -1], w: 3 } });
  const ly = GY + V(40, 50), xl = lerp(bx, E.W * 0.02, m), xr = lerp(bx, E.W * 0.55, m), win = t > r - 0.1;
  g.setLineDash([18, 12]); seg(g, [[bx, ly], [xl, ly]], 12, alpha(RED, 0.9)); seg(g, [[bx, ly], [xr, ly]], 12, alpha(HOPE, 1)); g.setLineDash([]);
  circle(g, bx, ly, 16, '#ffffff'); text(g, 'JAUH', (bx + xl) / 2, ly - 50, { size: V(44, 46), color: RED, font: FONTS.title, stroke: 8, strokeColor: '#000', alpha: m }); text(g, 'DEKAT', (bx + xr) / 2, ly - 50, { size: V(44, 46), color: HOPE, font: FONTS.title, stroke: 8, strokeColor: '#000', alpha: m }); if (win) glow(g, (bx + xr) / 2, ly, 160, HOPE, 0.4);
  small(g, 'JARAK PUN DIUKUR…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.05) * fadeOut(t, wt('hasilnya…', 59.4, info) - 0.1), V(56, 58));
  small(g, 'DAN HASILNYA…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('hasilnya…', 59.4, info) - 0.1), V(56, 58));
  small(g, 'LEBIH DEKAT KE', E.H * V(0.17, 0.17), '#ffffff', fadeIn(t, r - 0.1), V(54, 56)); big(g, 'NEGERI YANG BAIK', E.H * V(0.24, 0.24), HOPE, pop(t, wt('baik.', 62.4, info)), V(88, 92));
} });
// c12 — "Hanya… sejengkal."
registerShot('c12', { draw(g, t, info) {
  bg(g, '#1a1408', '#050402'); const sj = wt('sejengkal.', 64.9, info), k = ease.outBack(prog(t, sj - 0.2, sj + 0.4));
  g.fillStyle = '#5a4428'; g.fillRect(-E.W, E.H * 0.62, E.W * 3, E.H); const gx0 = E.W * 0.36, gx1 = E.W * 0.64, gy = E.H * 0.62;
  seg(g, [[gx0, gy - 120], [gx0, gy + 40]], 10, '#c8b088'); seg(g, [[gx1, gy - 120], [gx1, gy + 40]], 10, HOPE); glow(g, gx1, gy - 40, 180, HOPE, 0.3 * k);
  g.save(); g.globalAlpha = k; seg(g, [[gx0, gy - 60], [gx1, gy - 60]], 8, HOPE); poly(g, [[gx0 + 6, gy - 60], [gx0 + 36, gy - 78], [gx0 + 36, gy - 42]], HOPE); poly(g, [[gx1 - 6, gy - 60], [gx1 - 36, gy - 78], [gx1 - 36, gy - 42]], HOPE); g.restore();
  big(g, 'HANYA…', E.H * V(0.22, 0.22), '#ffffff', pop(t, 0.1), V(90, 96));
  text(g, 'SEJENGKAL', E.W / 2, E.H * V(0.38, 0.38), { size: V(150, 160), color: GOLD(), font: FONTS.title, stroke: 16, strokeColor: '#000', glow: 34, glowColor: alpha(HOPE, 0.8), alpha: k });
} });
// c13 — "Seratus nyawa. Dan satu langkah tobat yang tulus… mengalahkan semuanya."  (balance scale)
registerShot('c13', { draw(g, t, info) {
  bg(g, '#0a0812', '#000'); const lg = wt('satu', 69.2, info), m = wt('mengalahkan', 71.6, info), tilt = lerp(-0.22, 0.26, ease.inOut(prog(t, m - 0.4, m + 0.8)));
  const cx = E.W / 2, cy = E.H * 0.5, L = V(340, 360); seg(g, [[cx, cy], [cx, E.H * 0.82]], 14, '#8a6a30'); poly(g, [[cx - 120, E.H * 0.84], [cx + 120, E.H * 0.84], [cx, E.H * 0.8]], '#8a6a30');
  const ax = cx - Math.cos(tilt) * L, ay = cy - Math.sin(tilt) * L, bx = cx + Math.cos(tilt) * L, by = cy + Math.sin(tilt) * L; seg(g, [[ax, ay], [bx, by]], 12, '#c8a050'); circle(g, cx, cy, 18, '#e0c070');
  for (const [x, y] of [[ax, ay], [bx, by]]) { seg(g, [[x, y], [x - 90, y + 160]], 3, '#c8a050'); seg(g, [[x, y], [x + 90, y + 160]], 3, '#c8a050'); g.fillStyle = '#8a6a30'; g.beginPath(); g.ellipse(x, y + 165, 110, 22, 0, 0, Math.PI * 2); g.fill(); }
  text(g, '100', ax, ay + 125, { size: V(90, 96), color: RED, font: FONTS.title, stroke: 10, strokeColor: '#000', glow: 18, glowColor: alpha(RED, 0.6), alpha: fadeIn(t, 0.05) });
  const la = fadeIn(t, lg - 0.1, 0.6); glow(g, bx, by + 120, 90, HOPE, 0.5 * la); circle(g, bx, by + 125, 26 * la, alpha('#fff6d8', 0.95));
  small(g, 'SERATUS NYAWA', E.H * V(0.1, 0.1), RED, fadeIn(t, 0.05) * fadeOut(t, lg - 0.1), V(58, 60));
  small(g, 'SATU LANGKAH TOBAT', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, lg - 0.1), V(54, 56)); small(g, 'YANG TULUS…', E.H * V(0.16, 0.16), HOPE, fadeIn(t, wt('tulus…', 70.7, info) - 0.1), V(54, 56));
  big(g, 'MENGALAHKAN SEMUANYA', E.H * V(0.24, 0.24), GOLD(), pop(t, m), V(70, 74));
} });
// c14 — "Jadi… kalau dia saja masih diterima tobatnya… bagaimana dengan kamu?"
registerShot('c14', { draw(g, t, info) {
  bg(g, '#0e0c14', '#030205'); glow(g, E.W / 2, E.H * 0.6, E.W * 0.5, HOPE, 0.1); const q = wt('bagaimana', 76.4, info);
  bigPerson(g, E.W / 2, E.H * V(0.68, 0.66), V(260, 290), { outfit: WARGA[1], expr: t > q ? 'thinking' : 'neutral', look: [0, 0.1], rimColor: HOPE, rimSide: -1 });
  small(g, 'KALAU DIA SAJA', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('kalau', 74.1, info) - 0.1), V(56, 58)); small(g, 'MASIH DITERIMA TOBATNYA…', E.H * V(0.16, 0.16), HOPE, fadeIn(t, wt('masih', 75.2, info) - 0.1), V(48, 50));
  big(g, 'BAGAIMANA', E.H * V(0.24, 0.24), '#ffffff', pop(t, q), V(90, 94)); big(g, 'DENGAN KAMU?', E.H * V(0.31, 0.31), GOLD(), pop(t, wt('kamu?', 77.2, info)), V(96, 100));
} });
// c15 — "Belum terlambat. Mulailah melangkah… hari ini."
registerShot('c15', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.05 + t * 0.01, x: t * 12 }, { mood: 'golden', sunX: V(300, 260) }); land(g, E.W * 0.92, GY, true, t, 0.8);
  const ml = wt('Mulailah', 80.3, info), k = ease.inOut(prog(t, ml - 0.3, info.dur));
  P(g, lerp(E.W * 0.3, E.W * 0.56, k), GY + V(280, 320), V(1.4, 1.45), WARGA[1], t > ml - 0.3 ? walkPose(t * 3) : breathe(POSES.stand, t), { expr: 'smile', rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  big(g, 'BELUM TERLAMBAT', E.H * V(0.12, 0.12), HOPE, pop(t, 0.1), V(92, 96));
  small(g, 'MULAILAH MELANGKAH…', E.H * V(0.2, 0.2), '#ffffff', fadeIn(t, ml - 0.1), V(56, 58)); big(g, 'HARI INI', E.H * V(0.27, 0.27), GOLD(), pop(t, wt('hari', 83.9, info)), V(110, 116));
} });
