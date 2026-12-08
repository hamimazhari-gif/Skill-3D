// lib12/_pembunuh.js — shared helpers for Kisah Pembunuh 100 Orang. Violence is never shown, only implied.
import { E, V, mood, layer, glow, alpha, seg, circle, rr, poly, linGrad, shake } from '/engine/core.js';
import { headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { camp } from '../sets/madyan.js';
import { person, flame, pt } from '../lib/_costume.js';
import { TAMU } from '../cast.js';
const HOLY = '#fff0c0';
// angel in human form: white robe, face hidden by light, no wings
export function tamu(g, o, k = 1) { person(g, { ...o, outfit: TAMU, expr: 'neutral', rim: { color: HOLY, dir: [0, -1], w: 5 } }); const [hx, hy, r] = headPos(o); glow(g, hx, hy, r * 4 * k, '#ffffff', 0.9); circle(g, hx, hy, r * 1.05, alpha('#fffbe8', 0.95 * Math.min(1, k))); }
// a sheathed/held sword drawn from the front hand (no blood)
export function sword(g, o, ang = -1.2, glint = 0) { const [hx, hy] = pt(o, 'hF'), s = o.s || 1, L = 150 * s, dx = Math.cos(ang) * L, dy = Math.sin(ang) * L;
  seg(g, [[hx - Math.cos(ang) * 22 * s, hy - Math.sin(ang) * 22 * s], [hx, hy]], 9 * s, '#2a1a10'); seg(g, [[hx - Math.sin(ang) * 18 * s, hy + Math.cos(ang) * 18 * s], [hx + Math.sin(ang) * 18 * s, hy - Math.cos(ang) * 18 * s]], 7 * s, '#8a6a30');
  seg(g, [[hx, hy], [hx + dx, hy + dy]], 8 * s, '#b8bcc8'); if (glint) glow(g, hx + dx * 0.7, hy + dy * 0.7, 40 * s, '#ffffff', glint); }
// ghost face of a victim — a faint pale circle with hollow eyes
export function ghostFace(g, x, y, r, a) { glow(g, x, y, r * 2.4, '#a0b0d0', 0.25 * a); circle(g, x, y, r, alpha('#c8d0e8', 0.35 * a)); circle(g, x - r * 0.32, y - r * 0.1, r * 0.14, alpha('#05060c', 0.8 * a)); circle(g, x + r * 0.32, y - r * 0.1, r * 0.14, alpha('#05060c', 0.8 * a)); g.fillStyle = alpha('#05060c', 0.7 * a); g.beginPath(); g.ellipse(x, y + r * 0.42, r * 0.12, r * 0.2, 0, 0, Math.PI * 2); g.fill(); }
// a village house at night with a lit doorway
export function house(g, t, cam, o = {}) {
  const { GY, CX, M } = camp(g, t, cam, { mood: o.mood || 'night', stars: true, fire: false }), hx = CX + (o.dx || 0);
  layer(g, cam, 0.9, (g) => { const w = V(520, 480), h = V(380, 420); g.fillStyle = '#2a2236'; g.fillRect(hx - w / 2, GY - h, w, h); poly(g, [[hx - w / 2 - 30, GY - h], [hx, GY - h - 120], [hx + w / 2 + 30, GY - h]], '#1a1626'); g.fillStyle = M.practical; g.fillRect(hx - 60, GY - 200, 120, 200); glow(g, hx, GY - 100, 260, M.practical, 0.4 * (o.lit ?? 1)); });
  return { GY, CX, M };
}
// mud-brick room with an oil lamp (o.lamp 0..1 dims it)
export function room(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = E.H * V(0.8, 0.68), CX = E.W / 2, lamp = o.lamp ?? 1;
  layer(g, cam, 0.4, (g) => { g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#1a120c', '#3a2618', '#2a1a10']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); for (let r = 0; r < 24; r++) for (let c = 0; c < 12; c++) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(-E.W * 0.3 + c * 180 + (r % 2) * 90, GY - r * 60 - 60, 180, 60); } });
  layer(g, cam, 0.85, (g) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, ['#3a2416', '#120804']); g.fillRect(-E.W, GY, E.W * 3, E.H * 2); });
  const lx = CX + (o.lampX ?? -V(380, 300)); layer(g, cam, 1, (g) => { rr(g, lx - 30, GY - 130, 60, 20, 8); g.fillStyle = '#8a6a30'; g.fill(); seg(g, [[lx, GY - 110], [lx, GY]], 8, '#2a1a10'); if (lamp > 0.05) { g.save(); g.globalAlpha = lamp; flame(g, lx + 20, GY - 140, 0.25, t, 2); FX.pool(g, lx, GY + 20, 480, 70, M.practical, 0.3); g.restore(); } });
  if (lamp < 1) { g.fillStyle = alpha('#000', 0.7 * (1 - lamp)); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); }
  return { GY, CX, M };
}
