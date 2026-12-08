// shots/pembunuh2.js — Kisah Pembunuh 100 Orang, Part 2 (b01–b14).
// No violence shown. Allah: light only. Angels: men in robes, faces hidden by light, no wings.
import { E, V, S, registerShot, veil, ease, prog, clamp, lerp, shake, glow, alpha, seg, circle, rr, text, FONTS, wordTime, linGrad } from '/engine/core.js';
import { POSES, breathe, walkPose, headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { desert } from '../sets/desert.js';
import { city as egyptCity } from '../sets/egypt.js';
import { person, bigPerson, GOLD } from '../lib/_costume.js';
import { KNEEL_UP } from '../lib3/_army.js';
import { tamu, ghostFace, room } from '../lib12/_pembunuh.js';
import { PEMBUNUH, ALIM, WARGA } from '../cast.js';

const city = (g, t, cam, o = {}) => egyptCity(g, t, cam, { ...o, noEgypt: true });
const wt = (w, after, info) => wordTime(w, after) - info.shot.start;
const HOLY = '#fff0c0', RED = '#ff3a2a', HOPE = '#ffd27a', COLD = '#9ab0d8';
const AZAB = { top: 'dress', color: '#2a2a34', head: 'hood', headColor: '#3a3a48' };
const big = (g, s, y, c, a, size = V(96, 100)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 14, strokeColor: '#000', glow: 24, glowColor: alpha(c, 0.7), alpha: a });
const small = (g, s, y, c, a, size = V(52, 54)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 9, strokeColor: '#000', spacing: 3, alpha: a });
const fadeIn = (t, a, d = 0.4) => ease.out(prog(t, a, a + d));
const fadeOut = (t, a, d = 0.3) => 1 - prog(t, a - d, a);
const pop = (t, a) => ease.outBack(prog(t, a - 0.1, a + 0.3));
const talk = (t, k = 0) => Math.max(0, 0.5 * Math.sin(t * 12 + k));
const bg = (g, a, b) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, [a, b]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); };
const P = (g, x, y, s, of, pose, o = {}) => person(g, { x, y, s, facing: o.f ?? 1, outfit: of, pose, expr: o.expr || 'neutral', talk: o.talk || 0, rot: o.rot, rim: o.rim, dim: o.dim });
const K = (g, x, y, s, pose, o = {}) => P(g, x, y, s, PEMBUNUH, pose, { expr: 'sad', rim: { color: '#c86a5a', dir: [0, -1], w: 4 }, ...o });
const SHIVER = (t) => ({ ...KNEEL_UP, head: [10 + Math.sin(t * 40) * 1.5, -170] });
// angel of punishment: dark robe, face hidden by a cold pale light (no wings)
function azab(g, o, k = 1) { person(g, { ...o, outfit: AZAB, expr: 'neutral', rim: { color: COLD, dir: [0, -1], w: 4 } }); const [hx, hy, r] = headPos(o); glow(g, hx, hy, r * 3.5 * k, COLD, 0.7); circle(g, hx, hy, r * 1.05, alpha('#dde6ff', 0.9 * Math.min(1, k))); }
function scrolls(g, x, y) { g.fillStyle = '#2a1a10'; g.fillRect(x - 130, y - 220, 260, 14); g.fillRect(x - 130, y - 120, 260, 14); for (let i = 0; i < 6; i++) { rr(g, x - 120 + i * 40, y - 262, 30, 42, 8); g.fillStyle = ['#d8c8a0', '#c8b088', '#e0d4b0'][i % 3]; g.fill(); rr(g, x - 116 + i * 40, y - 162, 34, 42, 8); g.fillStyle = ['#c8b088', '#e0d4b0', '#b89870'][i % 3]; g.fill(); } }
// alim's study: room + scroll shelf + lamp in the middle
const study = (g, t, o = {}) => { const r = room(g, t, { z: o.z ?? 1.1 }, { lampX: 0 }); scrolls(g, E.W * 0.13, r.GY - V(140, 160)); return r; };

// b01 — hook: "Seratus nyawa. Seharusnya hatinya sudah mati."  on-screen: "Satu kalimat ini mengubah hidup seorang pembunuh"
registerShot('b01', { draw(g, t, info) {
  bg(g, '#1a0202', '#000'); glow(g, E.W / 2, E.H * 0.65, E.W * 0.6, RED, 0.18);
  bigPerson(g, E.W / 2, E.H * V(0.72, 0.7), V(250, 280), { outfit: PEMBUNUH, expr: 'sad', look: [0, 0.3], rimColor: RED, rimSide: -1 });
  small(g, 'SATU KALIMAT INI', E.H * V(0.08, 0.08), '#ffffff', fadeIn(t, 0.05, 0.25), V(54, 56));
  big(g, 'MENGUBAH HIDUP', E.H * V(0.14, 0.14), GOLD(), pop(t, 0.3), V(84, 88));
  small(g, 'SEORANG PEMBUNUH', E.H * V(0.2, 0.2), RED, fadeIn(t, 0.55, 0.3), V(54, 56));
  text(g, '100 NYAWA', E.W / 2, E.H * V(0.33, 0.33), { size: V(76, 80), color: RED, font: FONTS.title, stroke: 12, strokeColor: '#000', glow: 20, glowColor: alpha(RED, 0.6), alpha: fadeIn(t, 0.1) });
  small(g, 'HATINYA SUDAH MATI?', E.H * V(0.4, 0.4), '#c8c8d0', fadeIn(t, wt('Seharusnya', 1.6, info) - 0.1), V(48, 50));
} });
// b02 — title + "Tapi anehnya… ia masih ingin bertobat."
registerShot('b02', { draw(g, t, info) {
  const { GY } = desert(g, t, { z: 1.05 }, { mood: 'night' }); veil(g, '#000', 0.3); const w = wt('ia', 5.1, info), h = fadeIn(t, w - 0.2, 0.8);
  K(g, E.W / 2, GY + V(290, 330), V(1.6, 1.65), breathe(KNEEL_UP, t), { rim: { color: h > 0.1 ? HOPE : '#a9b8ff', dir: [0, -1], w: 4 } });
  glow(g, E.W / 2 + 10, GY + V(290, 330) - V(1.6, 1.65) * 140, 60 + 30 * Math.sin(t * 5), HOPE, 0.5 * h);
  UI.titleCard(g, t + 0.25, { lines: ['PEMBUNUH 100 ORANG', 'PART 2'], dur: w + 0.2, y: E.H * 0.3 });
  text(g, 'SATU KALIMAT YANG', E.W / 2, E.H * 0.3 + V(130, 150), { size: V(46, 48), color: HOPE, font: FONTS.title, glow: 22, glowColor: 'rgba(255,200,100,.6)', spacing: 2, alpha: fadeIn(t, 0.3, 0.3) * fadeOut(t, w) });
  text(g, 'MENGUBAH SEGALANYA', E.W / 2, E.H * 0.3 + V(190, 210), { size: V(46, 48), color: HOPE, font: FONTS.title, glow: 22, glowColor: 'rgba(255,200,100,.6)', spacing: 2, alpha: fadeIn(t, 0.3, 0.3) * fadeOut(t, w) });
  small(g, 'TAPI ANEHNYA…', E.H * V(0.2, 0.2), '#ffffff', fadeIn(t, w - 0.1), V(54, 56)); big(g, 'IA MASIH INGIN BERTOBAT', E.H * V(0.27, 0.27), HOPE, pop(t, wt('bertobat.', 6, info)), V(64, 68));
} });
// b03 — "Ia kembali mencari. Kali ini bukan ahli ibadah…"
registerShot('b03', { draw(g, t, info) {
  const { GY, M } = city(g, t, { z: 1.08, x: t * 10 }, { mood: 'dusk' });
  K(g, E.W * 0.45, GY + V(250, 300), V(1.5, 1.55), walkPose(t * 3.2), { rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  small(g, 'IA KEMBALI MENCARI', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1), V(54, 56));
  small(g, 'BUKAN AHLI IBADAH…', E.H * V(0.16, 0.16), '#c8c8d0', fadeIn(t, wt('bukan', 8.9, info) - 0.1), V(54, 56));
} });
// b04 — "tapi seorang alim. Orang yang benar-benar berilmu."
registerShot('b04', { draw(g, t, info) {
  const { GY, M } = study(g, t, { z: 1.12 - t * 0.01 });
  FX.stool(g, E.W * 0.6, GY + V(40, 60), 1.6, '#3a2418'); P(g, E.W * 0.6, GY + V(40, 60), V(1.6, 1.65), ALIM, breathe(POSES.sit, t), { f: -1, expr: 'smile', rim: { color: M.practical, dir: [-1, -0.4], w: 4 } });
  small(g, 'TAPI SEORANG', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.05), V(54, 56)); big(g, 'ALIM', E.H * V(0.18, 0.18), HOPE, pop(t, wt('alim.', 11, info)), V(140, 150));
  small(g, 'BENAR-BENAR BERILMU', E.H * V(0.26, 0.26), '#ffffff', fadeIn(t, wt('benar-benar', 12.5, info) - 0.1), V(52, 54));
} });
// b05 — "Aku telah membunuh 100 orang… masih adakah tobat untukku?"
registerShot('b05', { draw(g, t, info) {
  const { GY, M } = study(g, t); const q = wt('masih', 17.9, info);
  FX.stool(g, E.W * 0.32, GY + V(40, 60), 1.5, '#3a2418'); P(g, E.W * 0.32, GY + V(40, 60), V(1.5, 1.55), ALIM, breathe(POSES.sit, t), { expr: 'neutral', rim: { color: M.practical, dir: [1, -0.4], w: 4 } });
  K(g, E.W * 0.72, GY + V(40, 60), V(1.5, 1.55), breathe(KNEEL_UP, t), { f: -1, expr: 'cry', talk: t > 1.4 ? talk(t) : 0, rim: { color: M.practical, dir: [-1, -0.4], w: 4 } });
  small(g, 'PERTANYAANNYA MASIH SAMA:', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.05) * fadeOut(t, wt('"Aku', 16, info) - 0.1), V(46, 48));
  small(g, '"AKU TELAH MEMBUNUH', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('"Aku', 16, info) - 0.1) * fadeOut(t, q - 0.1), V(52, 54)); big(g, '100 ORANG…', E.H * V(0.17, 0.17), RED, pop(t, wt('seratus', 16.9, info)) * fadeOut(t, q - 0.1), V(100, 106));
  small(g, 'MASIH ADAKAH', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, q - 0.1), V(54, 56)); big(g, 'TOBAT UNTUKKU?"', E.H * V(0.17, 0.17), HOLY, pop(t, wt('tobat', 18.7, info)), V(88, 92));
} });
// b06 — "Semua orang di sekitar menahan napas. Kalau jawabannya 'tidak' lagi… akan ada korban ke-101?"
registerShot('b06', { draw(g, t, info) {
  const k = wt('Kalau', 22.2, info), kr = wt('korban', 24.4, info);
  const { GY, M } = study(g, t, { z: 1.0 + 0.1 * ease.inOut(prog(t, 0, info.dur)) }); veil(g, '#100008', 0.2 + 0.35 * prog(t, k, kr));
  FX.stool(g, E.W * 0.32, GY + V(40, 60), 1.5, '#3a2418'); P(g, E.W * 0.32, GY + V(40, 60), V(1.5, 1.55), ALIM, POSES.sit, { rim: { color: M.practical, dir: [1, -0.4], w: 4 } });
  K(g, E.W * 0.72, GY + V(40, 60), V(1.5, 1.55), KNEEL_UP, { f: -1, expr: 'sad', rim: { color: M.practical, dir: [-1, -0.4], w: 4 } });
  for (let i = 0; i < 3; i++) P(g, E.W * (0.05 + i * 0.09), GY + V(10, 20) + (i % 2) * 14, V(1.15, 1.2), WARGA[i], POSES.handsOnHead, { expr: 'scared', dim: true });
  for (let i = 0; i < 2; i++) P(g, E.W * (0.9 + i * 0.09), GY + V(10, 20) + (i % 2) * 14, V(1.15, 1.2), WARGA[i + 3], POSES.handsOnHead, { f: -1, expr: 'scared', dim: true });
  small(g, 'SEMUA MENAHAN NAPAS…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.05) * fadeOut(t, k - 0.1), V(52, 54));
  small(g, 'KALAU JAWABANNYA', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, k - 0.1), V(54, 56)); small(g, '"TIDAK" LAGI…', E.H * V(0.16, 0.16), RED, fadeIn(t, wt('"tidak"', 23, info) - 0.1), V(60, 62));
  if (t > kr - 0.1) { const [qx] = shake(t, 3, 30); text(g, '101?', E.W / 2 + qx, E.H * V(0.3, 0.3), { size: V(200, 220), color: RED, font: FONTS.title, stroke: 16, strokeColor: '#000', glow: 30, glowColor: alpha(RED, 0.7), alpha: pop(t, kr) }); small(g, 'KORBAN KE-', E.H * V(0.22, 0.22), '#ffffff', fadeIn(t, kr - 0.1), V(48, 50)); }
} });
// b07 — "Tapi orang alim itu justru tersenyum… dan mengucapkan satu kalimat yang mengubah segalanya:"
registerShot('b07', { draw(g, t, info) {
  bg(g, '#1a120a', '#060402'); const sm = wt('tersenyum…', 27.9, info); glow(g, E.W / 2, E.H * 0.6, E.W * 0.55, HOPE, 0.1 + 0.12 * prog(t, sm - 0.3, sm + 0.6));
  bigPerson(g, E.W / 2, E.H * V(0.66, 0.64), V(270, 300), { outfit: ALIM, expr: t > sm - 0.4 ? 'smile' : 'neutral', rimColor: HOPE, rimSide: -1 });
  small(g, 'IA JUSTRU', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('justru', 27.5, info) - 0.2), V(54, 56)); big(g, 'TERSENYUM…', E.H * V(0.17, 0.17), HOPE, pop(t, sm), V(96, 100));
  small(g, 'SATU KALIMAT YANG', E.H * V(0.24, 0.24), '#ffffff', fadeIn(t, wt('satu', 29.7, info) - 0.1), V(48, 50)); small(g, 'MENGUBAH SEGALANYA', E.H * V(0.29, 0.29), GOLD(), fadeIn(t, wt('mengubah', 30.6, info) - 0.1), V(54, 56));
} });
// b08 — "Siapa yang bisa menghalangi antara dirimu… dan tobat?"
registerShot('b08', { draw(g, t, info) {
  bg(g, '#14100a', '#040302'); FX.godRays(g, E.W / 2, -E.H * 0.05, { count: 9, angle: Math.PI / 2, spread: 0.45, len: E.H * 1.2, color: HOLY, a: 0.12, t }); glow(g, E.W / 2, E.H * 0.45, E.W * 0.6, HOPE, 0.14);
  bigPerson(g, E.W / 2, E.H * V(0.8, 0.78), V(220, 240), { outfit: ALIM, expr: 'smile', talk: talk(t), rimColor: HOPE, rimSide: -1 });
  const L = [['"SIAPA YANG BISA', '"Siapa', 32.4, '#ffffff', V(60, 62)], ['MENGHALANGI', 'menghalangi', 33.4, GOLD(), V(96, 100)], ['ANTARA DIRIMU…', 'antara', 34.0, '#ffffff', V(60, 62)], ['DAN TOBAT?"', 'tobat?"', 35.4, HOLY, V(110, 116)]];
  L.forEach(([s, w, af, c, sz], i) => text(g, s, E.W / 2, E.H * V(0.13, 0.13) + i * V(110, 116), { size: sz, color: c, font: FONTS.title, stroke: 12, strokeColor: '#000', glow: 20, glowColor: alpha(c, 0.6), alpha: (i === 1 || i === 3 ? pop : fadeIn)(t, wt(w, af, info) - (i === 1 || i === 3 ? 0 : 0.1)) }));
} });
// b09 — "Lelaki itu terpaku. Untuk pertama kalinya… ada harapan."
registerShot('b09', { draw(g, t, info) {
  const h = wt('ada', 39.2, info), L = ease.out(prog(t, h - 0.4, h + 0.6)); bg(g, '#0a0608', '#020102'); glow(g, E.W / 2, E.H * 0.6, E.W * 0.6, HOPE, 0.05 + 0.22 * L);
  bigPerson(g, E.W / 2, E.H * V(0.66, 0.64), V(270, 300), { outfit: PEMBUNUH, expr: t > h - 0.3 ? 'cry' : 'shocked', look: [0, -0.2], rimColor: L > 0.3 ? HOPE : '#c86a5a', rimSide: -1 });
  small(g, 'TERPAKU', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1) * fadeOut(t, h - 0.2), V(62, 64)); small(g, 'UNTUK PERTAMA KALINYA…', E.H * V(0.16, 0.16), '#ffffff', fadeIn(t, wt('Untuk', 38.2, info) - 0.1) * fadeOut(t, h - 0.2), V(48, 50));
  small(g, 'UNTUK PERTAMA KALINYA…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, h - 0.2) * 0.9, V(48, 50)); big(g, 'ADA HARAPAN', E.H * V(0.17, 0.17), HOPE, pop(t, wt('harapan.', 39.4, info)), V(96, 100));
} });
// b10 — "Tinggalkan negerimu. Pergilah ke negeri di sana… tempat orang-orang yang menyembah Allah. Dan jangan pernah kembali."
registerShot('b10', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.05 }, { mood: 'golden', sunX: V(300, 260) }); const go = wt('Pergilah', 41.5, info), L = fadeIn(t, go - 0.2, 1);
  g.save(); g.globalAlpha = 0.85; g.fillStyle = '#2a0a0a'; for (let i = 0; i < 6; i++) g.fillRect(E.W * (0.0 + i * 0.05), GY - 40 - ((i * 37) % 60), E.W * 0.045, 40 + ((i * 37) % 60)); g.restore(); glow(g, E.W * 0.12, GY - 30, 160, RED, 0.2);
  glow(g, E.W * 0.9, GY - 40, 260, HOPE, 0.25 + 0.35 * L); g.fillStyle = alpha('#f4e4b0', 0.5 + 0.4 * L); for (let i = 0; i < 5; i++) g.fillRect(E.W * (0.8 + i * 0.04), GY - 30 - ((i * 29) % 40), E.W * 0.032, 30 + ((i * 29) % 40));
  FX.godRays(g, E.W * 0.9, -E.H * 0.05, { count: 7, angle: Math.PI / 2 + 0.15, spread: 0.3, len: E.H * 1.1, color: HOLY, a: 0.12 * L, t });
  P(g, E.W * 0.38, GY + V(270, 310), V(1.45, 1.5), ALIM, t > go - 0.2 ? POSES.point : breathe(POSES.explain, t), { expr: 'smile', talk: talk(t), rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  K(g, E.W * 0.62, GY + V(270, 310), V(1.45, 1.5), breathe(POSES.stand, t), { f: t > go ? 1 : -1, expr: 'sad', rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  const j = wt('Dan', 45.8, info);
  small(g, '"TINGGALKAN NEGERIMU', E.H * V(0.1, 0.1), RED, fadeIn(t, 0.05) * fadeOut(t, go - 0.1), V(56, 58));
  small(g, 'PERGILAH KE NEGERI DI SANA…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, go - 0.1) * fadeOut(t, j - 0.1), V(48, 50));
  small(g, 'TEMPAT ORANG-ORANG', E.H * V(0.16, 0.16), '#ffffff', fadeIn(t, wt('tempat', 43.3, info) - 0.1) * fadeOut(t, j - 0.1), V(48, 50)); big(g, 'YANG MENYEMBAH ALLAH', E.H * V(0.22, 0.22), HOLY, fadeIn(t, wt('menyembah', 44.8, info) - 0.1) * fadeOut(t, j - 0.1), V(64, 68));
  big(g, 'JANGAN PERNAH KEMBALI."', E.H * V(0.14, 0.14), GOLD(), pop(t, wt('jangan', 46.1, info)), V(68, 72));
} });
// b11 — "Ia langsung berangkat. Tanpa bekal. Tanpa menoleh."
registerShot('b11', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.08, x: t * 40 }, { mood: 'golden', sunX: V(300, 260) });
  K(g, E.W * 0.42, GY + V(270, 310), V(1.5, 1.55), walkPose(t * 4.2), { expr: 'neutral', rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  small(g, 'IA LANGSUNG BERANGKAT', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.05), V(52, 54));
  big(g, 'TANPA BEKAL', E.H * V(0.17, 0.17), HOPE, pop(t, wt('Tanpa', 49.6, info)), V(84, 88)); big(g, 'TANPA MENOLEH', E.H * V(0.24, 0.24), HOPE, pop(t, wt('Tanpa', 50.8, info)), V(84, 88));
} });
// b12 — "Tapi… ia tidak pernah sampai."
registerShot('b12', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.0, x: t * 20 }, { mood: 'dusk', sunX: V(300, 260) }); glow(g, E.W * 0.92, GY - 30, 160, HOPE, 0.3);
  K(g, E.W * 0.3, GY + V(270, 310), V(1.1, 1.15), walkPose(t * 3), { expr: 'neutral', rim: { color: M.rim, dir: [1, -0.4], w: 3 } });
  const s = wt('sampai.', 54.4, info); veil(g, '#000', 0.4 * prog(t, s - 0.3, s + 0.5));
  big(g, 'TAPI…', E.H * V(0.12, 0.12), '#ffffff', pop(t, 0.1) * fadeOut(t, wt('ia', 53.1, info) - 0.1), V(100, 106));
  small(g, 'IA TIDAK PERNAH', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('ia', 53.1, info) - 0.1), V(56, 58)); big(g, 'SAMPAI', E.H * V(0.18, 0.18), RED, pop(t, s), V(120, 128));
} });
// b13 — "Di tengah jalan… sesuatu terjadi."  (non-graphic: he stumbles, the screen goes dark)
registerShot('b13', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.12 }, { mood: 'night' }); const st = wt('sesuatu', 56.1, info), f = prog(t, st, st + 0.8);
  const x = E.W * 0.5, y = GY + V(280, 320), s = V(1.5, 1.55);
  if (f < 0.5) K(g, x, y, s, t < st ? walkPose(t * 2.6) : POSES.kneel, { expr: 'scared', rim: { color: '#a9b8ff', dir: [0, -1], w: 4 } });
  else K(g, x, y, s, POSES.lie, { rot: Math.PI / 2, dim: true, expr: 'neutral', rim: { color: '#a9b8ff', dir: [0, -1], w: 3 } });
  veil(g, '#000', 0.55 * prog(t, st + 0.4, info.dur));
  small(g, 'DI TENGAH JALAN…', E.H * V(0.2, 0.2), '#ffffff', fadeIn(t, 0.05), V(56, 58)); big(g, 'SESUATU TERJADI', E.H * V(0.27, 0.27), RED, pop(t, wt('terjadi.', 56.8, info)), V(84, 88));
} });
// b14 — "Dan dua golongan malaikat turun… memperebutkan jiwanya."
registerShot('b14', { draw(g, t, info) {
  bg(g, '#05040c', '#000'); FX.stars(g, t, { count: 140 }); const d = ease.out(prog(t, 0.1, 1.4)), y = E.H * 0.86 - E.H * 0.25 * (1 - d);
  FX.godRays(g, E.W * 0.28, -E.H * 0.05, { count: 7, angle: Math.PI / 2, spread: 0.3, len: E.H * 1.2, color: HOLY, a: 0.14 * d, t });
  FX.godRays(g, E.W * 0.72, -E.H * 0.05, { count: 7, angle: Math.PI / 2, spread: 0.3, len: E.H * 1.2, color: COLD, a: 0.12 * d, t });
  g.fillStyle = '#0a0a10'; g.fillRect(-E.W, E.H * 0.88, E.W * 3, E.H); K(g, E.W / 2, E.H * 0.9, V(1.2, 1.25), POSES.lie, { rot: Math.PI / 2, dim: true, expr: 'neutral' });
  g.save(); g.globalAlpha = d; tamu(g, { x: E.W * 0.17, y, s: V(1.3, 1.35), facing: 1, pose: breathe(POSES.stand, t) }); tamu(g, { x: E.W * 0.33, y: y + 10, s: V(1.3, 1.35), facing: 1, pose: breathe(POSES.reach, t, 1, 1) });
  azab(g, { x: E.W * 0.67, y: y + 10, s: V(1.3, 1.35), facing: -1, pose: breathe(POSES.reach, t, 1, 2) }); azab(g, { x: E.W * 0.83, y, s: V(1.3, 1.35), facing: -1, pose: breathe(POSES.stand, t, 1, 3) }); g.restore();
  small(g, 'DUA GOLONGAN MALAIKAT', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('dua', 57.8, info) - 0.1), V(52, 54));
  big(g, 'MEMPEREBUTKAN JIWANYA', E.H * V(0.17, 0.17), GOLD(), pop(t, wt('memperebutkan', 59.5, info)), V(66, 70));
  small(g, 'BERSAMBUNG KE PART 3', E.H * V(0.95, 0.95), '#ffffff', fadeIn(t, info.dur - 1.0), V(42, 44));
} });
