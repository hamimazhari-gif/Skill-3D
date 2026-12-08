// shots/juraij3.js — Kisah Juraij, Part 3 (q01–q15). Allah is never depicted (light only).
import { E, V, S, registerShot, veil, ease, prog, clamp, lerp, shake, glow, alpha, seg, circle, text, FONTS, wordTime, linGrad } from '/engine/core.js';
import { POSES, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { desert } from '../sets/desert.js';
import { person, bigPerson, GOLD } from '../lib/_costume.js';
import { SUJUD, KNEEL_UP } from '../lib3/_army.js';
import { commentPrompt } from '../lib5/_yusuf.js';
import { tower } from '../lib11/_juraij.js';
import { JURAIJ, IBU, WARGA, WANITA, GEMBALA } from '../cast.js';

const wt = (w, after, info) => wordTime(w, after) - info.shot.start;
const HOLY = '#fff0c0', RED = '#ff5a4a', EARTH = '#9a7a54';
const big = (g, s, y, c, a, size = V(96, 100)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 14, strokeColor: '#000', glow: 24, glowColor: alpha(c, 0.7), alpha: a });
const small = (g, s, y, c, a, size = V(52, 54)) => text(g, s, E.W / 2, y, { size, color: c, font: FONTS.title, stroke: 9, strokeColor: '#000', spacing: 3, alpha: a });
const fadeIn = (t, a, d = 0.4) => ease.out(prog(t, a, a + d));
const pop = (t, a) => ease.outBack(prog(t, a - 0.1, a + 0.3));
const STANDPRAY = { ...POSES.stand, eF: [16, -150], hF: [4, -136], eB: [12, -150], hB: [0, -140] };
const HOLDBABY = { ...POSES.stand, eF: [22, -140], hF: [30, -128], eB: [16, -142], hB: [24, -130] };
const DUA = { ...KNEEL_UP, eF: [34, -150], hF: [40, -190], eB: [24, -150], hB: [28, -188] };
const TOUCH = { ...POSES.kneel, eF: [40, -96], hF: [70, -60], eB: [10, -100], hB: [14, -70] };
const FIST = { ...POSES.cheer, hF: [36, -250], hB: [-30, -240] };
const BOW = { ...POSES.kneel, head: [22, -150], sh: [12, -124] };
const P = (g, x, y, s, of, pose, o = {}) => person(g, { x, y, s, facing: o.f ?? 1, outfit: of, pose, expr: o.expr || 'neutral', talk: o.talk || 0, rot: o.rot, staff: o.staff, rim: o.rim, dim: o.dim });
const talk = (t, k = 0) => Math.max(0, 0.5 * Math.sin(t * 12 + k));
function baby(g, x, y, s, o = {}) {
  glow(g, x, y, 70 * s, '#fff0d0', 0.3 + (o.glow || 0)); g.fillStyle = '#f2ecdc'; g.beginPath(); g.ellipse(x, y, 34 * s, 22 * s, -0.3, 0, Math.PI * 2); g.fill();
  const hx = x + 20 * s, hy = y - 10 * s; circle(g, hx, hy, 13 * s, '#1a1410');
  if (o.face) { circle(g, hx - 4 * s, hy - 3 * s, 2 * s, '#fff'); circle(g, hx + 4 * s, hy - 3 * s, 2 * s, '#fff'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(hx, hy + 5 * s, 3 * s, (0.6 + 2.6 * (o.talk || 0)) * s, 0, 0, Math.PI * 2); g.fill(); }
}
function crowd(g, t, x0, dx, y, s, n, o = {}) { for (let i = 0; i < n; i++) P(g, x0 + i * dx + (i % 2) * 12, y + (i % 2) * 18, s, WARGA[(i + (o.k || 0)) % WARGA.length], breathe(o.pose ? o.pose(i) : POSES.stand, t, 1, i), { f: o.f ? o.f(i) : 1, expr: o.expr || 'neutral', talk: o.talk ? talk(t, i) : 0, rim: o.rim, dim: o.dim }); }
const sides = (g, t, GY, o) => { crowd(g, t, E.W * 0.04, E.W * 0.14, GY + V(200, 240), V(1.2, 1.25), 2, o); crowd(g, t, E.W * 0.82, E.W * 0.13, GY + V(200, 240), V(1.2, 1.25), 2, { ...o, k: 2, f: () => -1 }); };
const bg = (g, a, b) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, [a, b]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); };
const rays = (g, t, x, a) => FX.godRays(g, x, -E.H * 0.05, { count: 9, angle: Math.PI / 2, spread: 0.45, len: E.H * 1.2, color: HOLY, a: 0.14 * a, t });

// q01 — title over the angry crowd
registerShot('q01', { draw(g, t, info) {
  const { GY } = desert(g, t, { z: 1.1 }, { mood: 'pharaoh' }); veil(g, '#1a0004', 0.45);
  sides(g, t, GY, { pose: () => FIST, expr: 'angry', dim: true, rim: { color: RED, dir: [0, -1], w: 3 } });
  P(g, E.W / 2, GY + V(280, 320), V(1.5, 1.55), JURAIJ, POSES.kneel, { expr: 'sad', rim: { color: HOLY, dir: [0, -1], w: 4 } });
  UI.titleCard(g, t + 0.25, { lines: ['KISAH JURAIJ', 'PART 3'], dur: info.dur + 0.5, y: E.H * 0.18 });
  text(g, 'KEAJAIBAN SANG BAYI', E.W / 2, E.H * 0.18 + V(130, 150), { size: V(54, 52), color: HOLY, font: FONTS.title, glow: 22, glowColor: 'rgba(255,230,160,.6)', spacing: 3, alpha: fadeIn(t, 0.5, 0.4) });
} });
// q02 — "Juraij bertanya dengan tenang: Apa salahku?"
registerShot('q02', { draw(g, t, info) {
  const { GY } = desert(g, t, { z: 1.15 + t * 0.02 }, { mood: 'pharaoh' }); veil(g, '#1a0004', 0.3); const q = wt('"Apa', 4.3, info);
  sides(g, t, GY, { pose: () => FIST, expr: 'angry', talk: true, dim: true, rim: { color: RED, dir: [0, -1], w: 3 } });
  P(g, E.W / 2, GY + V(280, 320), V(1.6, 1.65), JURAIJ, breathe(POSES.kneel, t), { expr: 'neutral', talk: t > q ? talk(t) : 0, rim: { color: HOLY, dir: [0, -1], w: 5 } });
  small(g, 'DENGAN TENANG…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('tenang:', 3.1, info) - 0.2), V(52, 54));
  big(g, '"APA SALAHKU?"', E.H * V(0.17, 0.17), HOLY, pop(t, q), V(96, 100));
} });
// q03 — "Kau telah berbuat dosa dengan wanita ini! Dan inilah anakmu!"
registerShot('q03', { draw(g, t, info) {
  const [qx, qy] = shake(t, 3, 20); g.translate(qx, qy); bg(g, '#3a0606', '#0a0202'); glow(g, E.W / 2, E.H * 0.6, E.W * 0.6, RED, 0.2);
  bigPerson(g, E.W / 2, E.H * V(0.66, 0.64), V(270, 300), { outfit: WARGA[2], expr: 'angry', talk: talk(t), rimColor: RED, rimSide: -1 });
  small(g, '"KAU BERBUAT DOSA', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('"Kau', 6.2, info) - 0.1), V(56, 58));
  small(g, 'DENGAN WANITA INI!', E.H * V(0.16, 0.16), '#ffffff', fadeIn(t, wt('wanita', 8.2, info) - 0.1), V(56, 58));
  big(g, 'INILAH ANAKMU!"', E.H * V(0.24, 0.24), RED, pop(t, wt('inilah', 9.2, info)), V(92, 96));
} });
// q04 — "Juraij tidak membela diri. Ia hanya berkata: Izinkan aku salat sebentar."
registerShot('q04', { draw(g, t, info) {
  const q = wt('"Izinkan', 15.3, info); bg(g, '#14100c', '#050302'); glow(g, E.W / 2, E.H * 0.6, E.W * 0.5, HOLY, 0.14);
  bigPerson(g, E.W / 2, E.H * V(0.66, 0.64), V(270, 300), { outfit: JURAIJ, expr: 'neutral', look: [0, 0.1], talk: t > q ? talk(t) : 0, rimColor: HOLY, rimSide: -1 });
  small(g, 'TIDAK MEMBELA DIRI', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('tidak', 11.5, info) - 0.1) * (1 - prog(t, q - 0.4, q - 0.1)), V(56, 58));
  small(g, '"IZINKAN AKU', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, q - 0.1), V(56, 58));
  big(g, 'SALAT SEBENTAR."', E.H * V(0.17, 0.17), HOLY, pop(t, wt('salat', 16.1, info)), V(90, 94));
} });
// q05 — "Ia pun salat… memohon pertolongan kepada Allah."  (light only)
registerShot('q05', { draw(g, t, info) {
  const { GY } = desert(g, t, { z: 1.1 }, { mood: 'dusk' }); veil(g, '#0a0410', 0.35); const L = ease.out(prog(t, wt('Allah.', 21.1, info) - 0.6, wt('Allah.', 21.1, info) + 0.6));
  rays(g, t, E.W / 2, 0.4 + 0.6 * L); glow(g, E.W / 2, GY + V(170, 200), 320, HOLY, 0.2 + 0.25 * L);
  sides(g, t, GY, { pose: () => POSES.crossArms, expr: 'neutral', dim: true, rim: { color: '#c88a6a', dir: [0, -1], w: 3 } });
  P(g, E.W / 2, GY + V(280, 320), V(1.6, 1.65), JURAIJ, t < wt('memohon', 19.6, info) ? breathe(STANDPRAY, t) : SUJUD, { rim: { color: HOLY, dir: [0, -1], w: 5 } });
  small(g, 'IA PUN SALAT…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1), V(56, 58));
  small(g, 'MEMOHON PERTOLONGAN', E.H * V(0.16, 0.16), HOLY, fadeIn(t, wt('memohon', 19.6, info) - 0.1), V(54, 56));
  big(g, 'KEPADA ALLAH', E.H * V(0.22, 0.22), HOLY, fadeIn(t, wt('Allah.', 21.1, info) - 0.2), V(80, 84));
} });
// q06 — "meminta bayi itu dibawa ke hadapannya. Semua mata tertuju padanya."
registerShot('q06', { draw(g, t, info) {
  const m = wt('Semua', 26.8, info), z = 1.05 + 0.12 * ease.inOut(prog(t, m - 0.3, info.dur));
  const { GY, M } = desert(g, t, { z }, { mood: 'dusk' }); const rim = { color: M.rim, dir: [0, -1], w: 3 };
  crowd(g, t, E.W * 0.04, E.W * 0.13, GY + V(200, 240), V(1.2, 1.25), 2, { f: () => 1, expr: t > m ? 'shocked' : 'neutral', dim: true, rim });
  crowd(g, t, E.W * 0.84, E.W * 0.12, GY + V(200, 240), V(1.2, 1.25), 2, { k: 2, f: () => -1, expr: t > m ? 'shocked' : 'neutral', dim: true, rim });
  P(g, E.W * 0.32, GY + V(280, 320), V(1.5, 1.55), JURAIJ, breathe(POSES.kneel, t), { talk: t < wt('bayi', 24.2, info) && t > 0.5 ? talk(t) : 0, rim: { color: HOLY, dir: [0, -1], w: 4 } });
  const k = clamp(prog(t, wt('dibawa', 24.8, info) - 0.6, wt('hadapannya.', 25.4, info) + 0.4), 0, 1), s = V(1.45, 1.5), wx = lerp(E.W * 1.05, E.W * 0.66, ease.out(k)), wy = GY + V(270, 310);
  P(g, wx, wy, s, WANITA, k < 1 ? walkPose(t * 3.5) : breathe(HOLDBABY, t), { f: -1, expr: 'scared', rim: { color: M.rim, dir: [-1, -0.4], w: 4 } }); baby(g, wx - 30 * s, wy - 125 * s, s * 0.8);
  small(g, 'BAWA BAYI ITU!', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('bayi', 24.2, info) - 0.1) * (1 - prog(t, m - 0.4, m - 0.1)), V(58, 60));
  big(g, 'SEMUA MATA TERTUJU', E.H * V(0.12, 0.12), GOLD(), pop(t, m), V(76, 80));
} });
// q07 — Juraij touches the baby: "Wahai anak kecil… siapakah ayahmu?"
registerShot('q07', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.35 }, { mood: 'dusk' }); veil(g, '#0a0410', 0.25); const q = wt('"Wahai', 34.6, info);
  const s = V(2.0, 2.1), by = GY + V(330, 380); glow(g, E.W * 0.56, by - 20, 260, HOLY, 0.18);
  g.fillStyle = '#6a4a2a'; g.beginPath(); g.ellipse(E.W * 0.58, by + 14, 170, 30, 0, 0, Math.PI * 2); g.fill();
  baby(g, E.W * 0.56, by - 20, s * 1.5, { face: true });
  const touch = t > wt('menyentuh', 30.4, info) - 0.2; P(g, E.W * 0.28, by + 30, s, JURAIJ, touch ? TOUCH : breathe(POSES.kneel, t), { talk: t > q ? talk(t) : 0, rim: { color: HOLY, dir: [0, -1], w: 5 } });
  if (touch) glow(g, E.W * 0.5, by - 20, 140, HOLY, 0.25 + 0.1 * Math.sin(t * 4));
  small(g, 'MENYENTUH PERUT SANG BAYI', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.2) * (1 - prog(t, q - 0.4, q - 0.1)), V(46, 48));
  small(g, '"WAHAI ANAK KECIL…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, q - 0.1), V(56, 58));
  big(g, 'SIAPAKAH AYAHMU?"', E.H * V(0.17, 0.17), HOLY, pop(t, wt('siapakah', 36.3, info)), V(86, 90));
} });
// q08 — "Hening."
registerShot('q08', { draw(g, t, info) {
  bg(g, '#050306', '#000'); const p = 0.5 + 0.5 * Math.sin(t * 7); glow(g, E.W / 2, E.H * 0.55, 200 + 30 * p, HOLY, 0.12);
  big(g, 'HENING…', E.H * 0.46, '#ffffff', fadeIn(t, 0.1, 0.5) * (1 - prog(t, info.dur - 0.2, info.dur)), V(110, 116));
} });
// q09 — the baby speaks: "Ayahku… adalah si penggembala."
registerShot('q09', { draw(g, t, info) {
  const sp = wt('berbicara!', 42.8, info), ay = wt('"Ayahku…', 44.9, info), on = t > wt('membuka', 41, info);
  bg(g, '#1a1008', '#0a0604'); rays(g, t, E.W / 2, 0.3 + 0.5 * prog(t, sp - 0.3, sp + 0.5));
  const talking = t > ay - 0.05 && t < info.dur - 0.6 ? talk(t) : (on && t < sp + 0.6 ? 0.3 : 0);
  if (t > sp) { const [qx, qy] = shake(t, 3 * (1 - prog(t, sp, sp + 0.8)), 30); g.translate(qx, qy); }
  baby(g, E.W / 2 - V(60, 70), E.H * 0.56, V(6.0, 6.4), { face: true, talk: talking, glow: 0.2 * prog(t, sp - 0.3, sp + 0.5) });
  if (t > sp) for (let i = 0; i < 3; i++) { const p = (t * 1.2 + i / 3) % 1; g.strokeStyle = alpha(HOLY, 0.7 * (1 - p)); g.lineWidth = 6; g.beginPath(); g.arc(E.W / 2 + V(80, 90), E.H * 0.5, 60 + p * 180, -0.7, 0.4); g.stroke(); }
  small(g, 'LALU…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1) * (1 - prog(t, sp - 0.3, sp)), V(56, 58));
  big(g, 'BAYI ITU BERBICARA!', E.H * V(0.12, 0.12), GOLD(), pop(t, sp) * (1 - prog(t, ay - 0.4, ay - 0.1)), V(78, 82));
  small(g, '"AYAHKU…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, ay - 0.1), V(60, 62));
  big(g, 'SI PENGGEMBALA!"', E.H * V(0.17, 0.17), HOLY, pop(t, wt('penggembala."', 46.1, info)), V(92, 96));
  if (t > wt('penggembala."', 46.1, info)) { const a = fadeIn(t, wt('penggembala."', 46.1, info), 0.5); g.globalAlpha = a; P(g, E.W * 0.8, E.H * 0.9, V(1.3, 1.35), GEMBALA, POSES.stand, { staff: true, f: -1, dim: true, rim: { color: '#ffc870', dir: [0, -1], w: 3 } }); g.globalAlpha = 1; }
} });
// q10 — "Semua orang terpaku. Mereka menyesal… lalu berebut mencium Juraij dan meminta maaf."
registerShot('q10', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.1 }, { mood: 'golden' }); const fr = wt('terpaku.', 48.8, info), rg = wt('berebut', 51.4, info);
  if (t > fr - 0.1 && t < fr + 0.6) veil(g, '#ffffff', 0.15 * (1 - prog(t, fr, fr + 0.6)));
  const k = ease.inOut(prog(t, rg - 0.2, rg + 1.0)), rim = { color: M.rim, dir: [0, -1], w: 3 };
  P(g, E.W / 2, GY + V(280, 320), V(1.55, 1.6), JURAIJ, POSES.stand, { expr: 'smile', rim: { color: HOLY, dir: [0, -1], w: 5 } });
  const xs = [0.08, 0.22, 0.78, 0.92], tx = [0.3, 0.38, 0.62, 0.7];
  xs.forEach((x0, i) => { const f = i < 2 ? 1 : -1, x = E.W * lerp(x0, tx[i], k), pose = t < fr ? POSES.stand : (k < 0.05 ? POSES.handsOnHead : k < 1 ? walkPose(t * 4 + i) : (t > wt('meminta', 53.4, info) ? BOW : { ...POSES.reach })); P(g, x, GY + V(270, 310) + (i % 2) * 14, V(1.35, 1.4), WARGA[i], breathe(pose, t, 1, i), { f, expr: t < fr ? 'angry' : t < rg ? 'shocked' : 'cry', rim }); });
  small(g, 'TERPAKU', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, fr - 0.3) * (1 - prog(t, rg - 0.4, rg - 0.1)), V(66, 70));
  small(g, 'MENYESAL…', E.H * V(0.16, 0.16), '#ffd9a0', fadeIn(t, wt('menyesal…', 50.4, info) - 0.1) * (1 - prog(t, rg - 0.4, rg - 0.1)), V(58, 60));
  big(g, 'MEMINTA MAAF', E.H * V(0.12, 0.12), GOLD(), pop(t, wt('meminta', 53.4, info)), V(90, 94));
} });
// q11 — "Kami akan membangun kembali tempat ibadahmu… dari emas!"
registerShot('q11', { draw(g, t, info) {
  bg(g, '#1a1206', '#060402'); const e = wt('dari', 57.9, info), a = ease.out(prog(t, e - 0.3, e + 0.5));
  glow(g, E.W / 2, E.H * 0.55, E.W * 0.6, '#ffc840', 0.1 + 0.25 * a);
  g.save(); g.globalAlpha = 0.25 + 0.75 * a; tower(g, E.W / 2, E.H * 0.82, V(1.2, 1.3), 1, a > 0.3 ? '#d8a830' : '#6a5a44'); g.restore();
  if (a > 0.3) for (let i = 0; i < 14; i++) { const p = (t * 0.5 + i / 14) % 1; circle(g, E.W * (0.25 + ((i * 37) % 50) / 100), E.H * (0.8 - p * 0.5), 5, alpha('#ffe080', (1 - p) * a)); }
  small(g, '"KAMI BANGUN KEMBALI', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.2), V(54, 56));
  small(g, 'TEMPAT IBADAHMU…', E.H * V(0.16, 0.16), '#ffffff', fadeIn(t, wt('tempat', 57, info) - 0.1), V(54, 56));
  big(g, 'DARI EMAS!"', E.H * V(0.24, 0.24), GOLD(), pop(t, wt('emas!"', 58.3, info)), V(100, 106));
} });
// q12 — "Tidak. Bangunlah kembali dari tanah… seperti semula."
registerShot('q12', { draw(g, t, info) {
  const b = wt('Bangunlah', 62.3, info);
  if (t < b - 0.2) { bg(g, '#14100c', '#050302'); glow(g, E.W / 2, E.H * 0.6, E.W * 0.5, HOLY, 0.14); bigPerson(g, E.W / 2, E.H * V(0.66, 0.64), V(270, 300), { outfit: JURAIJ, expr: 'neutral', talk: t > wt('"Tidak.', 61.2, info) ? talk(t) : 0, rimColor: HOLY, rimSide: -1 }); small(g, 'JURAIJ MENJAWAB:', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, 0.1), V(52, 54)); big(g, '"TIDAK."', E.H * V(0.18, 0.18), HOLY, pop(t, wt('"Tidak.', 61.2, info)), V(130, 140)); return; }
  const { GY, M } = desert(g, t, { z: 1.05 }, { mood: 'golden' }), bx = E.W * 0.6, by = GY + V(120, 150), h = E.H * 0.62, k = ease.inOut(prog(t, b, info.dur - 0.8));
  g.save(); g.beginPath(); g.rect(-E.W, by - h * k - 10, E.W * 3, h * k + 200); g.clip(); tower(g, bx, by, V(1.0, 1.15), k > 0.95 ? 1 : 0, EARTH); g.restore();
  if (k < 1) FX.dust(g, bx, by - h * k, t * 0.5 % 1, { count: 10, color: '#c8a880' });
  P(g, E.W * 0.22, GY + V(270, 310), V(1.4, 1.45), JURAIJ, breathe(POSES.stand, t), { expr: 'smile', rim: { color: M.rim, dir: [1, -0.4], w: 4 } });
  small(g, '"BANGUNLAH DARI TANAH…', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, b - 0.1), V(52, 54));
  big(g, 'SEPERTI SEMULA."', E.H * V(0.17, 0.17), '#ffd9a0', pop(t, wt('seperti', 64.1, info)), V(84, 88));
} });
// q13 — Hikmah: "Doa seorang ibu tidak pernah sia-sia."
registerShot('q13', { draw(g, t, info) {
  bg(g, '#0a0614', '#05030a'); FX.stars(g, t, { count: 120, area: [0, 0, E.W, E.H * 0.5] }); rays(g, t, E.W / 2, 0.8);
  glow(g, E.W / 2, E.H * 0.72, 300, HOLY, 0.25);
  P(g, E.W / 2, E.H * 0.86, V(1.6, 1.7), IBU, breathe(DUA, t), { expr: 'cry', rim: { color: HOLY, dir: [0, -1], w: 5 } });
  big(g, 'HIKMAH', E.H * V(0.1, 0.1), GOLD(), pop(t, 0.2), V(100, 106));
  small(g, 'DOA SEORANG IBU', E.H * V(0.19, 0.19), '#ffffff', fadeIn(t, wt('Doa', 67, info) - 0.1), V(60, 62));
  big(g, 'TIDAK PERNAH SIA-SIA', E.H * V(0.26, 0.26), HOLY, pop(t, wt('sia-sia.', 69.2, info)), V(70, 74));
} });
// q14 — "Dan siapa yang menjaga kehormatannya karena Allah… Allah sendiri yang akan membelanya."
registerShot('q14', { draw(g, t, info) {
  const { GY, M } = desert(g, t, { z: 1.05 }, { mood: 'golden', sunX: V(-300, -220) }); const L = ease.out(prog(t, wt('Allah', 73.9, info) - 0.3, wt('Allah', 73.9, info) + 1));
  tower(g, E.W * 0.7, GY + V(120, 150), V(1.0, 1.15), 1, EARTH); rays(g, t, E.W * 0.3, 0.3 + 0.7 * L); glow(g, E.W * 0.3, GY + V(160, 190), 280, HOLY, 0.15 + 0.25 * L);
  P(g, E.W * 0.3, GY + V(270, 310), V(1.45, 1.5), JURAIJ, breathe(STANDPRAY, t), { rim: { color: HOLY, dir: [0, -1], w: 5 } });
  small(g, 'MENJAGA KEHORMATAN', E.H * V(0.1, 0.1), '#ffffff', fadeIn(t, wt('menjaga', 71.3, info) - 0.1), V(56, 58));
  small(g, 'KARENA ALLAH…', E.H * V(0.16, 0.16), HOLY, fadeIn(t, wt('karena', 72.6, info) - 0.1), V(56, 58));
  big(g, 'ALLAH MEMBELANYA', E.H * V(0.24, 0.24), GOLD(), pop(t, wt('membelanya.', 75.6, info)), V(84, 88));
} });
// q15 — CTA
registerShot('q15', { draw(g, t, info) {
  bg(g, '#0a0614', '#05030a'); FX.stars(g, t, { count: 140 });
  glow(g, E.W / 2, E.H * 0.45, E.W * 0.5, HOLY, 0.1);
  commentPrompt(g, t, ['IKUTI TERUS', 'KISAH MENAKJUBKAN', 'DALAM ISLAM!'], { y: E.H * 0.3 });
} });
