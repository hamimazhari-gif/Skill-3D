// shots/juraij1.js — Kisah Juraij, Part 1 (n01–n13).
import { E, V, S, registerShot, veil, ease, prog, clamp, lerp, shake, glow, alpha, seg, circle, text, FONTS, wordTime, linGrad } from '/engine/core.js';
import { POSES, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { desert } from '../sets/desert.js';
import { person, bigPerson, palm, GOLD } from '../lib/_costume.js';
import { SUJUD, KNEEL_UP } from '../lib3/_army.js';
import { tower, cell } from '../lib11/_juraij.js';
import { JURAIJ, IBU, WARGA } from '../cast.js';

const wt = (w, after, info) => wordTime(w, after) - info.shot.start;
const HOLY = '#fff0c0', RED = '#ff6a5a';
const big = (g, s, y, c, a, size = V(96, 100)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 14, strokeColor: '#000', glow: 24, glowColor: alpha(c, 0.7), alpha: a });
const small = (g, s, y, c, a, size = V(52, 54)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 9, strokeColor: '#000', spacing: 3, alpha: a });
const fadeIn = (t, a, d = 0.4) => ease.out(prog(t, a, a + d));
const pop = (t, a) => ease.outBack(prog(t, a - 0.1, a + 0.3));
const STANDPRAY = { ...POSES.stand, eF: [16, -150], hF: [4, -136], eB: [12, -150], hB: [0, -140] };
const DUA = { ...KNEEL_UP, eF: [34, -150], hF: [40, -190], eB: [24, -150], hB: [28, -188] };
const CALL = { ...POSES.stand, eF: [26, -172], hF: [22, -200], eB: [20, -172], hB: [16, -198] };
const SKY = { day: ['#6a9ad8', '#a8c8e8', '#f0e0c0'], dusk: ['#3a2050', '#c86a4a', '#f8c890'], night: ['#03050f', '#141a38', '#2a2a4a'] };
const juraij = (g, t, x, y, s, pose, o = {}) => person(g, { x, y, s, facing: o.f ?? 1, outfit: JURAIJ, pose, expr: o.expr || 'neutral', talk: o.talk || 0, rim: o.rim || { color: '#ffc870', dir: [0, -1], w: 4 }, dim: o.dim });
const ibu = (g, t, x, y, s, pose, o = {}) => person(g, { x, y, s, facing: o.f ?? 1, outfit: IBU, pose, expr: o.expr || 'neutral', talk: o.talk || 0, rim: o.rim, dim: o.dim });
function towerScene(g, t, mood, o = {}) {
  const r = desert(g, t, { z: o.z ?? 1.0 }, { mood, sunX: o.sunX ?? V(-300, -220) });
  const T = tower(g, E.W * (o.tx ?? 0.62), r.GY + V(120, 150), V(1.0, 1.15) * (o.ts ?? 1), o.lit ?? 1);
  return { ...r, T };
}

// n01 — title
registerShot('n01', { draw(g, t, info) {
  towerScene(g, t, 'dusk', { tx: 0.5, ts: 1.0 }); veil(g, '#05030a', 0.35);
  UI.titleCard(g, t + 0.25, { lines: ['KISAH JURAIJ', 'PART 1'], dur: info.dur + 0.5, y: E.H * 0.2 });
  const a = fadeIn(t, 0.5, 0.4) * (1 - prog(t, info.dur - 0.25, info.dur));
  text(g, 'PANGGILAN IBU', E.W / 2, E.H * 0.2 + V(130, 150), { size: V(54, 52), color: GOLD(), font: FONTS.title, glow: 22, glowColor: 'rgba(255,200,80,.6)', spacing: 3, alpha: a });
  text(g, 'YANG TAK DIJAWAB', E.W / 2, E.H * 0.2 + V(195, 215), { size: V(54, 52), color: GOLD(), font: FONTS.title, glow: 22, glowColor: 'rgba(255,200,80,.6)', spacing: 3, alpha: a });
} });
// n02 — "Ada seorang lelaki… yang hidupnya hanya untuk beribadah. Namanya… Juraij."
registerShot('n02', { draw(g, t, info) {
  const { GY, CX } = cell(g, t, SKY.dusk, { sun: true });
  const p = t < wt('hanya', 4, info) ? breathe(STANDPRAY, t) : t < wt('beribadah.', 5, info) + 0.6 ? POSES.kneel : SUJUD;
  juraij(g, t, CX - 40, GY + V(170, 200), V(1.7, 1.8), p);
  small(g, 'HIDUP UNTUK BERIBADAH', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('hanya', 4, info) - 0.1) * (1 - prog(t, wt('Namanya…', 6.5, info) - 0.3, wt('Namanya…', 6.5, info))), V(50, 52));
  big(g, 'JURAIJ', E.H * V(0.1, 0.1), GOLD(), pop(t, wt('Juraij.', 7.2, info)), V(130, 140));
} });
// n03 — "Ia membangun sebuah tempat ibadah yang tinggi di tempat yang sepi."
registerShot('n03', { draw(g, t, info) {
  const k = ease.inOut(prog(t, 0, info.dur)); g.save(); g.translate(E.W / 2, E.H * 0.6); g.scale(1.25 - 0.25 * k, 1.25 - 0.25 * k); g.translate(-E.W / 2, -E.H * 0.6);
  towerScene(g, t, 'golden', { tx: 0.5, lit: 0.5 }); g.restore();
  small(g, 'TEMPAT IBADAH YANG TINGGI', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('ibadah', 9.4, info) - 0.2), V(48, 50));
  small(g, 'DI TEMPAT YANG SEPI', E.H * V(0.92, 0.92), GOLD(), fadeIn(t, wt('sepi.', 12, info) - 0.2), V(52, 54));
} });
// n04 — "Siang dan malam, ia hanya salat, berzikir, dan bermunajat kepada Allah."
registerShot('n04', { draw(g, t, info) {
  const night = t > wt('malam,', 13.2, info) - 0.2; const { GY, CX } = cell(g, t, night ? SKY.night : SKY.day, { stars: night, moon: night, sun: !night });
  const pose = t < wt('salat,', 14.3, info) ? breathe(STANDPRAY, t) : t < wt('berzikir,', 14.6, info) + 0.4 ? SUJUD : t < wt('bermunajat', 15.6, info) - 0.1 ? breathe({ ...POSES.sit, head: [12, -168] }, t) : breathe(DUA, t);
  juraij(g, t, CX - 40, GY + V(170, 200), V(1.7, 1.8), pose);
  small(g, night ? 'MALAM' : 'SIANG', E.H * V(0.08, 0.08), night ? '#bfd0ff' : GOLD(), fadeIn(t, 0.05), V(56, 58));
  [['SALAT', 'salat,', 14.3], ['ZIKIR', 'berzikir,', 14.6], ['MUNAJAT', 'bermunajat', 15.6]].forEach(([s, w, af], i) => small(g, s, E.H * V(0.88, 0.88), [HOLY, '#bfe0ff', GOLD()][i], fadeIn(t, wt(w, af, info) - 0.1, 0.2) * (i < 2 ? 1 - prog(t, wt([ 'berzikir,', 'bermunajat'][i], [14.6, 15.6][i], info) - 0.2, wt(['berzikir,', 'bermunajat'][i], [14.6, 15.6][i], info) - 0.05) : 1), V(68, 70)));
} });
// n05 — "Namanya dikenal di seluruh negeri sebagai ahli ibadah."
registerShot('n05', { draw(g, t, info) {
  const { GY, CX, M } = towerScene(g, t, 'golden', { tx: 0.82, ts: 0.75, z: 1.05 });
  for (let i = 0; i < 4; i++) person(g, { x: E.W * (0.1 + i * 0.16), y: GY + V(220, 260) + (i % 2) * 20, s: V(1.3, 1.35), facing: 1, outfit: WARGA[i], pose: breathe(i % 2 ? POSES.point : POSES.talk, t, 1, i), expr: 'smile', talk: Math.max(0, 0.4 * Math.sin(t * 10 + i)), rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  big(g, 'AHLI IBADAH', E.H * V(0.12, 0.12), GOLD(), pop(t, wt('ahli', 19.6, info)), V(110, 116)); small(g, 'DIKENAL DI SELURUH NEGERI', E.H * V(0.19, 0.19), '#ffffff', fadeIn(t, wt('seluruh', 18.5, info) - 0.1), V(46, 48));
} });
// n06 — "Suatu hari… ibunya datang. Dari bawah, ia memanggil: Wahai Juraij!"
registerShot('n06', { draw(g, t, info) {
  const { GY, CX, M, T } = towerScene(g, t, 'golden', { tx: 0.66, ts: 1.0, z: 1.05 });
  const call = wt('Wahai', 26.5, info), arrive = Math.min(1, t / 2.6);
  ibu(g, t, lerp(-E.W * 0.05, E.W * 0.36, ease.out(arrive)), GY + V(250, 290), V(1.35, 1.4), t < 2.6 ? walkPose(t * 3.5) : t > call - 0.2 ? CALL : breathe(POSES.stand, t), { expr: t > call - 0.2 ? 'sad' : 'smile', talk: t > call - 0.2 ? Math.max(0, 0.6 * Math.sin(t * 12)) : 0, rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  small(g, 'IBUNYA DATANG', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('ibunya', 22.8, info) - 0.1) * (1 - prog(t, call - 0.4, call - 0.1)), V(56, 58));
  if (t > call - 0.1) { FX.rings(g, E.W * 0.36, GY + V(-20, 0), t, { count: 3, r0: 30, r1: 160, color: '#ffffff', a: 0.4 }); big(g, '"WAHAI JURAIJ!"', E.H * V(0.1, 0.1), '#ffffff', pop(t, call), V(90, 96)); }
} });
// n07 — "Saat itu, Juraij sedang salat. Hatinya bimbang… Ya Allah… ibuku… atau salatku?"
registerShot('n07', { draw(g, t, info) {
  const bimbang = wt('Hatinya', 31.4, info);
  if (t < bimbang - 0.2) { const { GY, CX } = cell(g, t, SKY.day, { sun: true }); juraij(g, t, CX - 40, GY + V(170, 200), V(1.7, 1.8), breathe(STANDPRAY, t)); small(g, 'SEDANG SALAT', E.H * V(0.1, 0.1), HOLY, fadeIn(t, wt('salat.', 30.2, info) - 0.2), V(56, 58)); small(g, '"WAHAI JURAIJ!"', E.H * V(0.9, 0.9), alpha('#ffffff', 0.6), 0.5 + 0.5 * Math.sin(t * 6), V(40, 42)); return; }
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1a120c', '#0a0604']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  const look = t > wt('salatku?', 34.4, info) - 0.2 ? 0.6 : t > wt('ibuku…', 33.4, info) - 0.2 ? -0.6 : 0;
  bigPerson(g, E.W / 2, E.H * V(0.62, 0.6), V(280, 310), { outfit: JURAIJ, expr: 'worried', look: [look, 0.1], rimColor: '#ffc870', rimSide: -1 });
  big(g, 'IBUKU?', E.H * V(0.14, 0.14), RED, pop(t, wt('ibuku…', 33.4, info)), V(84, 88)); big(g, 'SALATKU?', E.H * V(0.92, 0.92), HOLY, pop(t, wt('salatku?', 34.4, info)), V(84, 88));
} });
// n08 — "Ia memilih melanjutkan salatnya. Ibunya pun pulang."
registerShot('n08', { draw(g, t, info) {
  const go = wt('Ibunya', 39.4, info);
  if (t < go - 0.3) { const { GY, CX } = cell(g, t, SKY.day, { sun: true }); juraij(g, t, CX - 40, GY + V(170, 200), V(1.7, 1.8), t < 1.6 ? breathe(STANDPRAY, t) : SUJUD); small(g, 'MELANJUTKAN SALAT', E.H * V(0.1, 0.1), HOLY, fadeIn(t, wt('melanjutkan', 37, info) - 0.2), V(52, 54)); return; }
  const { GY, M } = towerScene(g, t, 'dusk', { tx: 0.7, z: 1.05 }); const k = t - go + 0.3;
  ibu(g, t, E.W * 0.38 - k * 70, GY + V(250, 290), V(1.35, 1.4), walkPose(k * 2.5), { f: -1, expr: 'sad', rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  small(g, 'IBUNYA PULANG…', E.H * V(0.1, 0.1), '#ffd9a0', fadeIn(t, go - 0.1), V(56, 58));
} });
// n09 — day 2: comes again, calls, Juraij again chooses prayer
registerShot('n09', { draw(g, t, info) {
  const call = wt('Wahai', 45, info), again = wt('lagi-lagi…', 47, info);
  if (t < again - 0.2) { const { GY, M } = towerScene(g, t, 'golden', { tx: 0.66, z: 1.05 }); ibu(g, t, lerp(-E.W * 0.05, E.W * 0.36, ease.out(Math.min(1, t / 2.2))), GY + V(250, 290), V(1.35, 1.4), t < 2.2 ? walkPose(t * 3.5) : t > call - 0.2 ? CALL : breathe(POSES.stand, t), { expr: 'sad', talk: t > call - 0.2 ? Math.max(0, 0.6 * Math.sin(t * 12)) : 0, rim: { color: M.rim, dir: [1, -0.4], w: 4 } }); if (t > call - 0.1) big(g, '"WAHAI JURAIJ!"', E.H * V(0.18, 0.18), '#ffffff', pop(t, call), V(84, 88)); }
  else { const { GY, CX } = cell(g, t, SKY.day, { sun: true }); juraij(g, t, CX - 40, GY + V(170, 200), V(1.7, 1.8), SUJUD); small(g, 'LAGI-LAGI… SALAT', E.H * V(0.18, 0.18), HOLY, fadeIn(t, again - 0.1), V(56, 58)); }
  big(g, 'HARI KE-2', E.H * V(0.1, 0.1), GOLD(), fadeIn(t, 0.1), V(90, 96));
} });
// n10 — "Hari ketiga… hal yang sama terulang."
registerShot('n10', { draw(g, t, info) {
  const half = t > wt('hal', 52, info) - 0.2;
  if (!half) { const { GY, M } = towerScene(g, t, 'dusk', { tx: 0.66, z: 1.08 }); ibu(g, t, E.W * 0.36, GY + V(250, 290), V(1.35, 1.4), CALL, { expr: 'cry', talk: Math.max(0, 0.6 * Math.sin(t * 12)), rim: { color: M.rim, dir: [1, -0.4], w: 4 } }); }
  else { const { GY, CX } = cell(g, t, SKY.dusk, { sun: true }); juraij(g, t, CX - 40, GY + V(170, 200), V(1.7, 1.8), SUJUD); small(g, 'TERULANG…', E.H * V(0.18, 0.18), '#ffd9a0', fadeIn(t, wt('terulang.', 52.6, info) - 0.1), V(60, 62)); }
  big(g, 'HARI KE-3', E.H * V(0.1, 0.1), RED, pop(t, 0.2), V(90, 96));
} });
// n11 — "Hati sang ibu pun terluka. Ia mengangkat tangannya… dan berdoa:"
registerShot('n11', { draw(g, t, info) {
  const lift = wt('mengangkat', 56.3, info);
  if (t < lift - 0.3) { g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a1018', '#0a0408']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); bigPerson(g, E.W / 2, E.H * V(0.62, 0.6), V(280, 310), { outfit: IBU, expr: 'cry', look: [0, 0.3], rimColor: '#ff9a8a', rimSide: -1 }); small(g, 'HATI SANG IBU TERLUKA', E.H * V(0.12, 0.12), '#ffb0a0', fadeIn(t, wt('terluka.', 55, info) - 0.2), V(50, 52)); return; }
  const { GY, M } = desert(g, t, { z: 1.1 }, { mood: 'dusk', sunX: V(0, 0) });
  ibu(g, t, E.W / 2, GY + V(230, 270), V(1.8, 1.9), breathe(t > lift + 0.3 ? DUA : POSES.kneel, t), { expr: 'cry', rim: { color: M.rim, dir: [0, -1], w: 5 } });
  small(g, 'IA BERDOA…', E.H * V(0.12, 0.12), '#ffffff', fadeIn(t, wt('berdoa:', 58, info) - 0.2), V(58, 60));
} });
// n12 — the mother's prayer (text only, modest)
registerShot('n12', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0a0614', '#1a0c18', '#05030a']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  FX.stars(g, t, { count: 120, area: [0, 0, E.W, E.H * 0.5] });
  ibu(g, t, E.W / 2, E.H * 0.95, V(1.3, 1.4), breathe(DUA, t), { expr: 'cry', dim: true, rim: { color: '#ffb0c0', dir: [0, -1], w: 4 } });
  const L = [['"YA ALLAH…', 'Ya', 59.6, '#ffffff'], ['JANGAN ENGKAU MATIKAN DIA…', 'jangan', 60.2, '#ffffff'], ['SAMPAI IA MELIHAT', 'sampai', 63.2, '#ffd9a0'], ['WAJAH WANITA-WANITA', 'wajah', 64.2, RED], ['PEZINA."', 'pezina.', 65.3, RED]];
  L.forEach(([s, w, af, c], i) => text(g, s, E.W / 2, E.H * V(0.16, 0.16) + i * V(86, 90), { size: i === 1 ? V(48, 50) : V(60, 62), color: c, font: FONTS.title, stroke: 10, strokeColor: '#000', glow: 14, glowColor: alpha(c, 0.5), alpha: fadeIn(t, wt(w, af, info) - 0.15) }));
} });
// n13 — "Doa seorang ibu… dan Allah mendengarnya."  light from the sky only
registerShot('n13', { draw(g, t, info) {
  const { GY, M } = towerScene(g, t, 'night', { tx: 0.78, ts: 0.85, z: 1.05, lit: 0.8 }); const L = ease.out(prog(t, wt('Allah', 69, info) - 0.3, wt('Allah', 69, info) + 1.2));
  FX.godRays(g, E.W * 0.32, -E.H * 0.05, { count: 9, angle: Math.PI / 2, spread: 0.45, len: E.H * 1.2, color: HOLY, a: 0.14 * L, t }); glow(g, E.W * 0.32, GY + V(150, 180), 300, HOLY, 0.35 * L);
  ibu(g, t, E.W * 0.32, GY + V(250, 290), V(1.4, 1.5), breathe(DUA, t), { expr: 'cry', rim: { color: L > 0.2 ? HOLY : M.rim, dir: [0, -1], w: 4 } });
  big(g, 'DOA SEORANG IBU…', E.H * V(0.12, 0.12), '#ffffff', fadeIn(t, 0.1), V(76, 80));
  small(g, 'ALLAH MENDENGARNYA', E.H * V(0.19, 0.19), HOLY, fadeIn(t, wt('mendengarnya.', 69.3, info) - 0.1), V(58, 60));
  small(g, 'BERSAMBUNG KE PART 2', E.H * V(0.94, 0.94), '#ffffff', fadeIn(t, info.dur - 1.5), V(44, 46));
} });
