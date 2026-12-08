// shots/pembunuh1.js — Kisah Pembunuh 100 Orang, Part 1 (a01–a14).
// Killings are never shown (counter, shadows, flashes only). Allah: light only. Rasulullah SAW: text + sky only. Angels: white robes, faces hidden by light.
import { E, V, S, registerShot, veil, ease, prog, clamp, lerp, shake, glow, alpha, seg, circle, text, FONTS, wordTime, linGrad } from '/engine/core.js';
import { POSES, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { desert } from '../sets/desert.js';
import { city as egyptCity } from '../sets/egypt.js';
import { person, bigPerson, GOLD } from '../lib/_costume.js';
import { KNEEL_UP } from '../lib3/_army.js';
import { tamu, sword, ghostFace, house, room } from '../lib12/_pembunuh.js';
import { PEMBUNUH, ABID } from '../cast.js';

const city = (g, t, cam, o = {}) => egyptCity(g, t, cam, { ...o, noEgypt: true });
const wt = (w, after, info) => wordTime(w, after) - info.shot.start;
const HOLY = '#fff0c0', RED = '#ff3a2a', BLOOD = '#c81e1e';
const big = (g, s, y, c, a, size = V(96, 100)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 14, strokeColor: '#000', glow: 24, glowColor: alpha(c, 0.7), alpha: a });
const small = (g, s, y, c, a, size = V(52, 54)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 9, strokeColor: '#000', spacing: 3, alpha: a });
const fadeIn = (t, a, d = 0.4) => ease.out(prog(t, a, a + d));
const fadeOut = (t, a, d = 0.3) => 1 - prog(t, a - d, a);
const pop = (t, a) => ease.outBack(prog(t, a - 0.1, a + 0.3));
const talk = (t, k = 0) => Math.max(0, 0.5 * Math.sin(t * 12 + k));
const bg = (g, a, b) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, [a, b]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); };
const P = (g, x, y, s, of, pose, o = {}) => person(g, { x, y, s, facing: o.f ?? 1, outfit: of, pose, expr: o.expr || 'neutral', talk: o.talk || 0, rot: o.rot, rim: o.rim, dim: o.dim });
const HOLDSW = { ...POSES.stand, eF: [26, -150], hF: [34, -116] };
const PLEAD = { ...KNEEL_UP };
const SHIVER = (t) => ({ ...POSES.crossArms, head: [4 + Math.sin(t * 40) * 1.5, -205] });
const KILLER = (g, x, y, s, pose, o = {}) => { const op = { x, y, s, facing: o.f ?? 1, outfit: PEMBUNUH, pose, expr: o.expr || 'angry', talk: o.talk || 0, rot: o.rot, rim: o.rim || { color: RED, dir: [0, -1], w: 4 }, dim: o.dim }; person(g, op); if (o.sword) sword(g, op, o.ang ?? 1.2, o.glint || 0); };
const counter = (g, n, y, a, c = RED, size = V(220, 240)) => text(g, String(n), E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 16, strokeColor: '#000', glow: 30, glowColor: alpha(c, 0.7), alpha: a });

// a01 — hook: "Lelaki ini membunuh seratus orang…"  on-screen: "Dia membunuh 100 orang… lalu masuk surga?"
registerShot('a01', { draw(g, t, info) {
  const { GY } = desert(g, t, { z: 1.12 + t * 0.03 }, { mood: 'pharaoh' }); veil(g, '#0a0000', 0.35);
  KILLER(g, E.W / 2, GY + V(290, 330), V(1.8, 1.9), breathe(HOLDSW, t), { sword: true, glint: 0.4 + 0.3 * Math.sin(t * 3), rim: { color: RED, dir: [0, -1], w: 5 }, dim: true });
  small(g, 'DIA MEMBUNUH', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.05, 0.25), V(62, 64));
  counter(g, Math.round(lerp(1, 100, ease.out(prog(t, 0.3, 1.3)))), E.H * V(0.22, 0.22), fadeIn(t, 0.2, 0.2)); small(g, 'ORANG…', E.H * V(0.31, 0.31), '#ffffff', fadeIn(t, 1.2), V(56, 58));
  big(g, 'LALU MASUK SURGA?', E.H * V(0.42, 0.42), GOLD(), pop(t, wt('dan', 1.7, info) + 0.2), V(78, 82));
} });
// a02 — "…dan yang menjemput nyawanya… adalah malaikat rahmat. Bagaimana mungkin?"
registerShot('a02', { draw(g, t, info) {
  bg(g, '#0a0c18', '#020206'); FX.stars(g, t, { count: 120 }); const L = ease.out(prog(t, 0, 1.2)), q = wt('Bagaimana', 5.1, info);
  FX.godRays(g, E.W / 2, -E.H * 0.05, { count: 11, angle: Math.PI / 2, spread: 0.5, len: E.H * 1.2, color: HOLY, a: 0.18 * L, t }); glow(g, E.W / 2, E.H * 0.7, 380, HOLY, 0.3 * L);
  const y = E.H * 0.86 - 40 * (1 - L); g.save(); g.globalAlpha = L; tamu(g, { x: E.W * 0.36, y, s: V(1.6, 1.7), facing: 1, pose: breathe(POSES.stand, t) }); tamu(g, { x: E.W * 0.64, y, s: V(1.6, 1.7), facing: -1, pose: breathe(POSES.stand, t, 1, 2) }); g.restore();
  big(g, 'MALAIKAT RAHMAT', E.H * V(0.12, 0.12), HOLY, fadeIn(t, wt('malaikat', 3.7, info) - 0.15) * fadeOut(t, q - 0.05), V(90, 94));
  big(g, 'BAGAIMANA MUNGKIN?', E.H * V(0.12, 0.12), GOLD(), pop(t, q), V(80, 84));
} });
// a03 — title + "Ini bukan dongeng."
registerShot('a03', { draw(g, t, info) {
  const { GY } = desert(g, t, { z: 1.05 }, { mood: 'night' }); veil(g, '#000', 0.35);
  KILLER(g, E.W / 2, GY + V(300, 340), V(1.5, 1.55), breathe(POSES.stand, t), { dim: true, rim: { color: '#a9b8ff', dir: [0, -1], w: 3 } });
  UI.titleCard(g, t + 0.25, { lines: ['PEMBUNUH 100 ORANG', 'PART 1'], dur: info.dur + 0.5, y: E.H * 0.24 });
  text(g, '"TIDAK ADA AMPUNAN UNTUKMU"', E.W / 2, E.H * 0.24 + V(130, 150), { size: V(44, 46), color: RED, font: FONTS.title, glow: 22, glowColor: 'rgba(255,60,40,.6)', spacing: 2, alpha: fadeIn(t, 0.3, 0.3) });
  small(g, 'BUKAN DONGENG', E.H * V(0.48, 0.48), '#ffffff', fadeIn(t, wt('bukan', 6.8, info) - 0.1, 0.3), V(56, 58));
} });
// a04 — "Ini kisah yang diceritakan langsung oleh Rasulullah SAW."  (sky + text only)
registerShot('a04', { draw(g, t, info) {
  bg(g, '#030614', '#0e1838'); FX.stars(g, t, { count: 200 }); FX.moon(g, E.W * 0.7, E.H * 0.3, V(60, 66));
  FX.godRays(g, E.W / 2, E.H * 0.9, { count: 7, angle: -Math.PI / 2, spread: 0.4, len: E.H * 0.6, color: '#c8d8ff', a: 0.06, t });
  small(g, 'KISAH YANG DICERITAKAN', E.H * V(0.42, 0.42), '#ffffff', fadeIn(t, 0.1), V(54, 56));
  small(g, 'LANGSUNG OLEH', E.H * V(0.48, 0.48), '#ffffff', fadeIn(t, wt('langsung', 9.6, info) - 0.1), V(54, 56));
  big(g, 'RASULULLAH SAW', E.H * V(0.56, 0.56), GOLD(), fadeIn(t, wt('Rasulullah', 10.4, info) - 0.1, 0.5), V(92, 96));
} });
// a05 — "Dahulu, di kalangan Bani Israil… hidup seorang lelaki dengan tangan berlumur darah."
registerShot('a05', { draw(g, t, info) {
  const d = wt('tangan', 15.1, info);
  if (t < d - 0.3) { const { GY, M } = city(g, t, { z: 1.08, x: t * 6 }, { mood: 'dusk' }); const k = Math.min(1, t / 3); KILLER(g, lerp(-E.W * 0.05, E.W * 0.5, ease.out(k)), GY + V(250, 300), V(1.5, 1.55), k < 1 ? walkPose(t * 3.2) : breathe(HOLDSW, t), { sword: true, ang: 1.25, rim: { color: M.rim, dir: [1, -0.4], w: 4 } }); small(g, 'DAHULU…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1), V(52, 54)); big(g, 'BANI ISRAIL', E.H * V(0.17, 0.17), GOLD(), pop(t, wt('Bani', 13.1, info)), V(96, 100)); return; }
  bg(g, '#2a0404', '#080000'); glow(g, E.W / 2, E.H * 0.6, E.W * 0.6, BLOOD, 0.25);
  bigPerson(g, E.W / 2, E.H * V(0.66, 0.64), V(270, 300), { outfit: PEMBUNUH, expr: 'angry', rimColor: RED, rimSide: -1 });
  small(g, 'TANGAN', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, d - 0.1), V(56, 58)); big(g, 'BERLUMUR DARAH', E.H * V(0.17, 0.17), RED, pop(t, wt('berlumur', 15.4, info)), V(88, 92));
} });
// a06 — "Sembilan puluh sembilan nyawa… telah ia habisi."  (counter only)
registerShot('a06', { draw(g, t, info) {
  bg(g, '#1a0202', '#000'); const n = Math.round(lerp(1, 99, ease.inOut(prog(t, 0, wt('nyawa…', 17.8, info))))), tick = (t * 24) % 1 < 0.5;
  for (let i = 0; i < 99; i++) { if (i >= n) break; const c = i % 11, r = Math.floor(i / 11); seg(g, [[E.W * 0.14 + c * E.W * 0.066, E.H * 0.58 + r * 46], [E.W * 0.14 + c * E.W * 0.066 + 8, E.H * 0.58 + r * 46 + 32]], 6, alpha(RED, 0.8)); }
  counter(g, n, E.H * V(0.36, 0.36), 1, n === 99 ? RED : '#ffffff', V(260, 280)); if (n < 99 && tick) glow(g, E.W / 2, E.H * 0.34, 200, RED, 0.08);
  big(g, 'NYAWA', E.H * V(0.46, 0.46), RED, fadeIn(t, wt('nyawa…', 17.8, info) - 0.1), V(80, 84));
  small(g, 'TELAH IA HABISI', E.H * V(0.12, 0.12), '#ffffff', fadeIn(t, wt('telah', 18.4, info) - 0.1), V(56, 58));
} });
// a07 — "Tapi suatu malam… ia tak bisa tidur. Wajah-wajah korbannya terus terbayang."
registerShot('a07', { draw(g, t, info) {
  const { GY, CX } = room(g, t, { z: 1.1 }, { lamp: 0.6 }); veil(g, '#060818', 0.2); const gf = wt('Wajah-wajah', 22.6, info);
  g.fillStyle = '#4a3424'; g.fillRect(CX - 330, GY - 60, 660, 60);
  KILLER(g, CX + 30, GY + 120, V(2.0, 2.1), POSES.lie, { rot: -Math.PI / 2, expr: t > gf ? 'scared' : 'neutral', rim: { color: '#8a9ad8', dir: [0, -1], w: 3 } });
  if (t > gf - 0.3) for (let i = 0; i < 7; i++) { const a = fadeIn(t, gf - 0.3 + i * 0.25, 0.6) * (0.7 + 0.3 * Math.sin(t * 2 + i)); ghostFace(g, E.W * (0.15 + ((i * 41) % 70) / 100) + Math.sin(t + i) * 20, E.H * (0.2 + ((i * 23) % 30) / 100) + Math.cos(t * 0.8 + i) * 16, V(60, 66) * (0.8 + (i % 3) * 0.2), a); }
  small(g, 'SUATU MALAM…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1) * fadeOut(t, gf - 0.1), V(52, 54));
  small(g, 'TAK BISA TIDUR', E.H * V(0.16, 0.16), '#c8d0ff', fadeIn(t, wt('tidur.', 21.8, info) - 0.2) * fadeOut(t, gf - 0.1), V(58, 60));
  big(g, 'WAJAH-WAJAH KORBAN', E.H * V(0.92, 0.9), '#c8d0e8', fadeIn(t, gf), V(66, 70));
} });
// a08 — "Dan untuk pertama kalinya… ia takut. Bukan takut manusia. Tapi takut… kepada Allah."
registerShot('a08', { draw(g, t, info) {
  const tk = wt('takut.', 26.9, info), bk = wt('Bukan', 28.1, info), al = wt('Tapi', 29.5, info), L = ease.out(prog(t, al, wt('Allah.', 30.9, info) + 0.4));
  bg(g, '#0a0c18', '#020206'); FX.godRays(g, E.W / 2, -E.H * 0.05, { count: 9, angle: Math.PI / 2, spread: 0.45, len: E.H * 1.2, color: HOLY, a: 0.16 * L, t }); glow(g, E.W / 2, E.H * 0.6, E.W * 0.5, HOLY, 0.06 + 0.12 * L);
  const [qx] = t > tk ? shake(t, 2, 40) : [0, 0];
  bigPerson(g, E.W / 2 + qx, E.H * V(0.66, 0.64), V(270, 300), { outfit: PEMBUNUH, expr: t > tk - 0.3 ? 'scared' : 'thinking', look: t > al ? [0, -0.6] : [0, 0.2], rimColor: L > 0.2 ? HOLY : '#8a9ad8', rimSide: -1 });
  small(g, 'UNTUK PERTAMA KALINYA…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1) * fadeOut(t, bk - 0.1), V(48, 50)); big(g, 'IA TAKUT', E.H * V(0.17, 0.17), '#c8d0ff', pop(t, tk) * fadeOut(t, bk - 0.1), V(100, 106));
  small(g, 'BUKAN TAKUT MANUSIA', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, bk - 0.1), V(52, 54));
  small(g, 'TAPI TAKUT…', E.H * V(0.16, 0.16), HOLY, fadeIn(t, al - 0.1), V(54, 56)); big(g, 'KEPADA ALLAH', E.H * V(0.23, 0.23), HOLY, fadeIn(t, wt('kepada', 30.5, info) - 0.1, 0.5), V(92, 96));
} });
// a09 — "Ia mencari orang yang paling saleh di negerinya. Lalu bertanya dengan suara gemetar:"
registerShot('a09', { draw(g, t, info) {
  const { GY, CX, M } = house(g, t, { z: 1.05, x: -t * 4 }, { mood: 'night', dx: V(200, 160) }); const k = Math.min(1, t / 2.8);
  KILLER(g, lerp(-E.W * 0.05, E.W * 0.42, ease.out(k)), GY + V(250, 290), V(1.4, 1.45), k < 1 ? walkPose(t * 3) : breathe(SHIVER(t), t), { expr: 'scared', rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  small(g, 'MENCARI ORANG', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1), V(54, 56)); big(g, 'PALING SALEH', E.H * V(0.17, 0.17), HOLY, pop(t, wt('paling', 33, info)), V(92, 96));
  small(g, 'SUARA GEMETAR…', E.H * V(0.24, 0.24), '#c8d0ff', fadeIn(t, wt('gemetar:', 35.6, info) - 0.2), V(50, 52));
} });
// a10 — "Aku telah membunuh 99 orang… apakah Allah masih mau menerima tobatku?"
registerShot('a10', { draw(g, t, info) {
  const { GY, CX, M } = room(g, t, { z: 1.1 }, { lampX: 0 }); const q = wt('apakah', 39.2, info);
  P(g, E.W * 0.26, GY + V(40, 60), V(1.5, 1.55), ABID, breathe(POSES.sit, t), { expr: 'neutral', rim: { color: M.practical, dir: [1, -0.4], w: 4 } });
  KILLER(g, E.W * 0.72, GY + V(40, 60), V(1.5, 1.55), breathe(PLEAD, t), { f: -1, expr: 'cry', talk: talk(t), rim: { color: M.practical, dir: [-1, -0.4], w: 4 } });
  small(g, '"AKU TELAH MEMBUNUH', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1) * fadeOut(t, q - 0.1), V(52, 54)); big(g, '99 ORANG…', E.H * V(0.17, 0.17), RED, pop(t, wt('sembilan', 37.5, info)) * fadeOut(t, q - 0.1), V(100, 106));
  small(g, 'APAKAH ALLAH MASIH MAU', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, q - 0.1), V(50, 52)); big(g, 'MENERIMA TOBATKU?"', E.H * V(0.17, 0.17), HOLY, pop(t, wt('menerima', 40.2, info)), V(76, 80));
} });
// a11 — "Orang itu menatapnya… lalu menjawab dengan satu kata: Tidak."
registerShot('a11', { draw(g, t, info) {
  const no = wt('"Tidak."', 45.2, info); if (t > no) { const [qx, qy] = shake(t, 6 * (1 - prog(t, no, no + 0.6)), 30); g.translate(qx, qy); }
  bg(g, t > no ? '#2a0606' : '#14100c', '#050302'); glow(g, E.W / 2, E.H * 0.6, E.W * 0.5, t > no ? RED : '#ffd28a', 0.14);
  bigPerson(g, E.W / 2, E.H * V(0.66, 0.64), V(270, 300), { outfit: ABID, expr: t > no - 0.3 ? 'angry' : 'neutral', talk: t > no && t < no + 0.4 ? talk(t) : 0, rimColor: t > no ? RED : '#ffd28a', rimSide: -1 });
  small(g, 'IA MENATAPNYA…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1) * fadeOut(t, no - 0.1), V(54, 56)); small(g, 'SATU KATA:', E.H * V(0.16, 0.16), '#ffffff', fadeIn(t, wt('satu', 44.1, info) - 0.1) * fadeOut(t, no - 0.1), V(54, 56));
  big(g, '"TIDAK."', E.H * V(0.16, 0.16), RED, pop(t, no), V(170, 180));
} });
// a12 — "Tapi tunggu… jawaban itu justru membuat semuanya jadi lebih buruk. Karena detik itu juga… korban keseratus… jatuh."
registerShot('a12', { draw(g, t, info) {
  const kr = wt('Karena', 50.3, info), k100 = wt('korban', 51.8, info), fall = wt('jatuh.', 52.5, info);
  if (t < kr - 0.1) { const { GY, CX, M } = room(g, t, { z: 1.1 }, { lampX: 0 }); P(g, E.W * 0.26, GY + V(40, 60), V(1.5, 1.55), ABID, POSES.sit, { rim: { color: M.practical, dir: [1, -0.4], w: 4 } }); KILLER(g, E.W * 0.72, GY + V(40, 60), V(1.5, 1.55), PLEAD, { f: -1, expr: 'shocked', rim: { color: M.practical, dir: [-1, -0.4], w: 4 } }); veil(g, '#1a1010', 0.45); g.strokeStyle = alpha('#ffffff', 0.25); g.lineWidth = 10; g.strokeRect(24, 24, E.W - 48, E.H - 48);
    big(g, 'TAPI TUNGGU…', E.H * V(0.12, 0.12), '#ffffff', pop(t, 0.15), V(90, 94)); small(g, 'SEMUANYA JADI', E.H * V(0.2, 0.2), '#ffffff', fadeIn(t, wt('membuat', 48, info) - 0.1), V(52, 54)); big(g, 'LEBIH BURUK', E.H * V(0.27, 0.27), RED, pop(t, wt('buruk.', 49.2, info)), V(88, 92)); return; }
  if (t < k100 - 0.1) { bg(g, '#2a0404', '#080000'); glow(g, E.W / 2, E.H * 0.6, E.W * 0.6, BLOOD, 0.3); const [qx] = shake(t, 3, 30); bigPerson(g, E.W / 2 + qx, E.H * V(0.66, 0.64), V(270, 300), { outfit: PEMBUNUH, expr: 'angry', rimColor: RED, rimSide: 1 }); small(g, 'DETIK ITU JUGA…', E.H * V(0.12, 0.12), '#ffffff', fadeIn(t, kr), V(58, 60)); return; }
  // the 100th: lamp blown out, a dim figure on the floor, a red flash, the counter hits 100
  const { GY, CX } = room(g, t, { z: 1.1 }, { lampX: 0, lamp: 1 - prog(t, k100, fall) }); veil(g, '#000', 0.4);
  if (t > fall - 0.1) P(g, E.W * 0.32, GY + V(20, 30), V(1.5, 1.55), ABID, POSES.lie, { rot: Math.PI / 2, dim: true });
  if (t > fall - 0.1 && t < fall + 0.35) veil(g, BLOOD, 0.45 * (1 - prog(t, fall - 0.1, fall + 0.35)));
  KILLER(g, E.W * 0.7, GY + V(40, 60), V(1.5, 1.55), breathe(HOLDSW, t), { f: -1, sword: true, ang: 1.6, dim: true });
  counter(g, t < fall - 0.1 ? 99 : 100, E.H * V(0.2, 0.2), 1, RED, V(240, 260)); small(g, 'KORBAN KE-', E.H * V(0.08, 0.08), '#ffffff', 1, V(50, 52));
  if (t > fall) small(g, 'JATUH.', E.H * V(0.3, 0.3), RED, fadeIn(t, fall), V(66, 70));
} });
// a13 — "Kalau pintu tobat sudah tertutup… lalu bagaimana ia bisa berakhir di tangan malaikat rahmat?"
registerShot('a13', { draw(g, t, info) {
  bg(g, '#0a0812', '#020104'); const pd = wt('pintu', 54.5, info), cl = ease.inOut(prog(t, wt('tertutup…', 55.7, info) - 0.2, wt('tertutup…', 55.7, info) + 0.8)), ang = wt('malaikat', 58.4, info);
  const dx = E.W / 2, dy = E.H * 0.7, dw = V(300, 320), dh = V(560, 600);
  glow(g, dx, dy - dh / 2, dw * 1.4, HOLY, 0.35 * (1 - cl * 0.8)); g.fillStyle = alpha('#fff6d8', 0.9 * (1 - cl * 0.85)); g.fillRect(dx - dw / 2 * (1 - cl * 0.95), dy - dh, dw * (1 - cl * 0.95), dh);
  g.fillStyle = '#3a2618'; g.fillRect(dx - dw / 2 - (dw / 2) * (1 - cl), dy - dh, dw / 2, dh); g.fillRect(dx + (dw / 2) * (1 - cl), dy - dh, dw / 2, dh); g.strokeStyle = '#1a1008'; g.lineWidth = 14; g.strokeRect(dx - dw / 2 - 10, dy - dh - 10, dw + 20, dh + 10);
  KILLER(g, dx, E.H * 0.9, V(1.3, 1.35), breathe(PLEAD, t), { expr: 'cry', dim: true, rim: { color: HOLY, dir: [0, -1], w: 3 } });
  if (t > ang - 0.4) { const a = fadeIn(t, ang - 0.4, 0.6); glow(g, E.W * 0.85, E.H * 0.6, 200, HOLY, 0.4 * a); g.save(); g.globalAlpha = a; tamu(g, { x: E.W * 0.85, y: E.H * 0.8, s: V(1.1, 1.15), facing: -1, pose: POSES.stand }); g.restore(); }
  small(g, 'KALAU PINTU TOBAT', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, pd - 0.2) * fadeOut(t, wt('lalu', 56.3, info) - 0.1), V(52, 54)); big(g, 'TERTUTUP…', E.H * V(0.17, 0.17), RED, pop(t, wt('tertutup…', 55.7, info)) * fadeOut(t, wt('lalu', 56.3, info) - 0.1), V(92, 96));
  small(g, 'BAGAIMANA IA BERAKHIR DI', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('lalu', 56.3, info) - 0.1), V(46, 48)); big(g, 'TANGAN MALAIKAT RAHMAT?', E.H * V(0.17, 0.17), HOLY, fadeIn(t, wt('tangan', 58.1, info) - 0.2), V(62, 66));
} });
// a14 — "Jawabannya… ada di part dua."
registerShot('a14', { draw(g, t, info) {
  bg(g, '#0a0812', '#020104'); FX.stars(g, t, { count: 120 }); glow(g, E.W / 2, E.H * 0.5, E.W * 0.5, HOLY, 0.1);
  small(g, 'JAWABANNYA…', E.H * V(0.4, 0.4), '#ffffff', fadeIn(t, 0.05), V(60, 62));
  big(g, 'ADA DI PART 2', E.H * V(0.48, 0.48), GOLD(), pop(t, wt('ada', 60.4, info)), V(100, 106));
  small(g, 'BERSAMBUNG…', E.H * V(0.94, 0.94), '#ffffff', fadeIn(t, info.dur - 1.2), V(44, 46));
} });
