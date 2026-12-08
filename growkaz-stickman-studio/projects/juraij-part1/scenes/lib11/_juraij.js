// lib11/_juraij.js — the hermitage tower (sauma'ah) and its interior.
import { E, V, alpha, seg, circle, rr, linGrad, glow, poly } from '/engine/core.js';
// tower standing on y; s scale; lit = window glow 0..1
export function tower(g, x, y, s, lit = 1, c = '#8a7a64') {
  const w = 170 * s, h = 760 * s;
  g.fillStyle = c; g.beginPath(); g.moveTo(x - w * 0.62, y); g.lineTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w * 0.62, y); g.fill();
  g.fillStyle = alpha('#000', 0.22); g.beginPath(); g.moveTo(x + w * 0.1, y); g.lineTo(x + w * 0.12, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w * 0.62, y); g.fill();
  g.strokeStyle = alpha('#000', 0.15); g.lineWidth = 2 * s; for (let yy = y - 40 * s; yy > y - h; yy -= 44 * s) { g.beginPath(); g.moveTo(x - w * 0.6, yy); g.lineTo(x + w * 0.6, yy); g.stroke(); }
  g.fillStyle = c; g.fillRect(x - w * 0.7, y - h - 30 * s, w * 1.4, 34 * s); poly(g, [[x - w * 0.72, y - h - 30 * s], [x, y - h - 150 * s], [x + w * 0.72, y - h - 30 * s]], '#6a4a3a');
  const wx = x, wy = y - h + 110 * s; g.fillStyle = '#140c08'; g.beginPath(); g.moveTo(wx - 34 * s, wy + 50 * s); g.lineTo(wx - 34 * s, wy - 20 * s); g.arc(wx, wy - 20 * s, 34 * s, Math.PI, 0); g.lineTo(wx + 34 * s, wy + 50 * s); g.fill();
  if (lit > 0) { g.fillStyle = alpha('#ffc870', lit); g.beginPath(); g.moveTo(wx - 28 * s, wy + 46 * s); g.lineTo(wx - 28 * s, wy - 18 * s); g.arc(wx, wy - 18 * s, 28 * s, Math.PI, 0); g.lineTo(wx + 28 * s, wy + 46 * s); g.fill(); glow(g, wx, wy, 140 * s, '#ffc870', 0.35 * lit); }
  g.fillStyle = '#2a1a10'; rr(g, x - 30 * s, y - 110 * s, 60 * s, 110 * s, 26 * s); g.fill();
  return { wx, wy, top: y - h };
}
// stone cell interior with an arched window; skyCols = colours seen through it
export function cell(g, t, skyCols, o = {}) {
  const W = E.W, H = E.H, GY = H * V(0.8, 0.74);
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#1a120c', '#3a2a1e']); g.fillRect(-W, -H, W * 3, H * 3);
  g.strokeStyle = alpha('#000', 0.25); g.lineWidth = 3; for (let y = 60; y < GY; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 80 % 2) * 70; x < W; x += 140) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 80); g.stroke(); } }
  const ww = V(320, 300), wh = V(480, 520), wx = W / 2 - ww / 2 + (o.winX || 0), wy = H * V(0.2, 0.2);
  g.save(); g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx, wy + ww / 2); g.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(wx + ww, wy + wh); g.closePath(); g.clip();
  g.fillStyle = linGrad(g, 0, wy, 0, wy + wh, skyCols); g.fillRect(wx, wy, ww, wh); if (o.stars) for (let i = 0; i < 20; i++) circle(g, wx + (i * 97) % ww, wy + (i * 53) % (wh * 0.6), 2, alpha('#fff', 0.7)); if (o.moon) circle(g, wx + ww * 0.7, wy + wh * 0.3, 22, '#f4ecd8'); if (o.sun) { glow(g, wx + ww * 0.6, wy + wh * 0.45, 120, '#ffd27a', 0.6); circle(g, wx + ww * 0.6, wy + wh * 0.45, 32, '#fff3dc'); }
  g.fillStyle = '#2a2018'; g.beginPath(); g.moveTo(wx, wy + wh); for (let x = wx; x <= wx + ww; x += 20) g.lineTo(x, wy + wh * 0.82 - Math.sin(x * 0.02) * 20); g.lineTo(wx + ww, wy + wh); g.fill(); g.restore();
  g.fillStyle = alpha(skyCols[skyCols.length - 1], 0.12); g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx + ww, wy + wh); g.lineTo(wx + ww + 300, GY + 200); g.lineTo(wx - 300, GY + 200); g.fill();
  g.fillStyle = '#24180f'; g.fillRect(-W, GY, W * 3, H);
  if (o.lamp !== false) { const lx = W * 0.82, ly = GY - 10; g.fillStyle = '#8a6a3a'; g.fillRect(lx - 20, ly - 20, 40, 20); circle(g, lx, ly - 34, 9 + Math.sin(t * 9) * 1.5, '#ffd27a'); glow(g, lx, ly - 34, 220, '#ffb050', 0.3); }
  return { GY, CX: W / 2 };
}
