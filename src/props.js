// Shared procedural props: facade/house, stall, sack, crate, barrel, tree, goat, chicken, fish, coin, etc.
import * as THREE from 'three';
import {INK, toon, ink, box, cyl, ball, cone, at, sign, signTex, paintTex, canvas, texFrom, rng, shade, decal, gradientMap} from './kit';

// Extruded wall with window reveals + sills, door as a notch (not a hole touching the edge), cornice, interior backdrop.
export function facade(w, h, o = {}) {
  const {color = '#e6c99a', door = true, windows = 2, depth = 0.25, seed = 1, trim = '#8a5a3a'} = o;
  const g = new THREE.Group();
  const s = new THREE.Shape();
  const dw = 0.9, dh = 1.9, dx = o.doorX ?? 0;
  s.moveTo(-w / 2, 0);
  if (door) { s.lineTo(dx - dw / 2, 0); s.lineTo(dx - dw / 2, dh); s.lineTo(dx + dw / 2, dh); s.lineTo(dx + dw / 2, 0); }
  s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  const wins = [];
  const ww = 0.7, wh = 0.85;
  for (let i = 0; i < windows; i++) {
    const wx = windows === 1 ? (door ? w / 4 : 0) : -w / 2 + w * (i + 0.5) / windows;
    if (door && Math.abs(wx - dx) < 0.9) continue;
    const wy = Math.min(h - wh - 0.4, 1.1);
    const hole = new THREE.Path();
    hole.moveTo(wx - ww / 2, wy); hole.lineTo(wx + ww / 2, wy); hole.lineTo(wx + ww / 2, wy + wh); hole.lineTo(wx - ww / 2, wy + wh); hole.lineTo(wx - ww / 2, wy);
    s.holes.push(hole); wins.push([wx, wy]);
  }
  const geo = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: false});
  geo.translate(0, 0, -depth);
  g.add(ink(geo, toon(color, {paint: {seed, stains: 14, chips: 20, scratches: 10}}), {hull: 0}));
  // backdrop behind openings (interior)
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), toon('#5a3d33', {wear: false}));
  back.position.set(0, h / 2, -depth - 0.5); g.add(back);
  for (const [wx, wy] of wins) {
    const sill = box(ww + 0.2, 0.08, 0.18, trim); at(sill, wx, wy - 0.08, 0.05); g.add(sill);
    const lintel = box(ww + 0.16, 0.1, 0.08, trim); at(lintel, wx, wy + wh, 0.02); g.add(lintel);
    const shL = box(0.32, wh, 0.05, o.shutter || '#5f8a6a'); at(shL, wx - ww / 2 - 0.2, wy, 0.03); g.add(shL);
    const shR = box(0.32, wh, 0.05, o.shutter || '#5f8a6a'); at(shR, wx + ww / 2 + 0.2, wy, 0.03); g.add(shR);
    if (o.bars !== false) { const bar = box(0.04, wh, 0.04, trim); at(bar, wx, wy, -depth / 2); g.add(bar); }
  }
  if (door) {
    const d = box(dw - 0.04, dh - 0.04, 0.06, o.doorColor || '#7a4a32'); at(d, dx, 0, -depth + 0.06); g.add(d);
    const p1 = box(dw * 0.3, dh * 0.35, 0.04, shade(o.doorColor || '#7a4a32', -0.15)); at(p1, dx - dw * 0.2, dh * 0.5, -depth + 0.1); g.add(p1);
    const p2 = box(dw * 0.3, dh * 0.35, 0.04, shade(o.doorColor || '#7a4a32', -0.15)); at(p2, dx + dw * 0.2, dh * 0.5, -depth + 0.1); g.add(p2);
    const step = box(dw + 0.3, 0.12, 0.4, '#9a8a7a'); at(step, dx, 0, 0.15); g.add(step);
  }
  const cor = box(w + 0.3, 0.18, depth + 0.25, trim); at(cor, 0, h, -depth / 2 + 0.06); g.add(cor);
  return g;
}

export function gableRoof(w, d, h, color) {
  const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.3, 0); s.lineTo(w / 2 + 0.3, 0); s.lineTo(0, h); s.lineTo(-w / 2 - 0.3, 0);
  const geo = new THREE.ExtrudeGeometry(s, {depth: d + 0.5, bevelEnabled: false}); geo.translate(0, 0, -(d + 0.5) / 2);
  return ink(geo, toon(color, {paint: {planks: 10, seed: 9}}), {hull: 0.03});
}

export function house(w, h, d, o = {}) {
  const g = new THREE.Group();
  const body = box(w, h, d, o.color || '#e6c99a'); at(body, 0, 0, -d / 2 - 0.25); g.add(body);
  const f = facade(w, h, o); g.add(f);
  const roof = gableRoof(w, d, 1.3, o.roof || '#b5543c'); at(roof, 0, h + 0.18, -d / 2); g.add(roof);
  const ch = box(0.4, 1.2, 0.4, '#9a6a52'); at(ch, w / 3, h + 0.3, -d / 2); g.add(ch);
  return g;
}

export function sack(label, o = {}) {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.3, 20, 14);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const k = y > 0 ? 1 - (y / 0.3) * 0.45 : 1 + Math.min(0, y / 0.3) * -0.05;
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.75);
    p.setY(i, y * 1.25 + (y < -0.2 ? (y + 0.2) * -0.6 : 0));
  }
  geo.computeVertexNormals(); geo.translate(0, 0.36, 0);
  g.add(ink(geo, toon(o.color || '#d8bf8a', {paint: {grain: 120, seed: 31}}), {edges: false, hull: 0.02}));
  const tie = cyl(0.07, 0.09, 0.12, '#8a6a3a'); at(tie, 0, 0.66, 0); g.add(tie);
  if (label) {
    const t = signTex(label, {w: 512, h: 256, bg: o.color || '#d8bf8a', border: false, wear: true});
    const d = decal(t, 0.42, 0.21); d.position.set(0, 0.34, 0.235); g.add(d);
  }
  g.scale.setScalar(o.scale || 1);
  return g;
}

export function crate(w = 0.7, h = 0.5, d = 0.6, label, color = '#b08454') {
  const g = new THREE.Group();
  g.add(box(w, h, d, toon(color, {paint: {planks: 5, seed: 12}})));
  if (label) { const s = sign(label, w * 0.8, h * 0.45, {depth: 0.02, frame: color, bg: shade(color, 0.3), border: false}); at(s, 0, h / 2, d / 2 + 0.012); g.add(s); }
  return g;
}

export function barrel(o = {}) {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.3, 0.3, 0.8, 20, 6);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 1 + 0.12 * Math.cos(y / 0.4 * Math.PI / 2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  geo.computeVertexNormals(); geo.translate(0, 0.4, 0);
  g.add(ink(geo, toon(o.color || '#a0703f', {paint: {planks: 0, grain: 80, seed: 41}}), {edges: false}));
  for (const y of [0.15, 0.65]) { const r = cyl(0.335, 0.335, 0.05, '#5a4a44', {hull: 0.01}); at(r, 0, y, 0); g.add(r); }
  return g;
}

export function tree(o = {}) {
  const g = new THREE.Group(); const r = rng(o.seed || 5);
  const h = o.h || 2.4;
  g.add(cyl(0.12, 0.18, h, '#7a5236'));
  for (let i = 0; i < 4; i++) {
    const b = ball(0.7 + r() * 0.4, o.leaf || '#6f9a4f', {seg: 10});
    at(b, (r() - 0.5) * 0.9, h + (r() - 0.2) * 0.8, (r() - 0.5) * 0.9); g.add(b);
  }
  return g;
}

export function goat(o = {}) {
  const g = new THREE.Group(); const c = o.color || '#efe6d6';
  const body = ball(0.32, c, {sx: 1.5, sy: 0.85, sz: 0.85}); at(body, 0, 0.62, 0); g.add(body);
  const head = ball(0.17, c, {sx: 1.3, sy: 1, sz: 0.9}); at(head, 0.5, 0.92, 0); g.add(head);
  const beard = cone(0.05, 0.14, c); at(beard, 0.62, 0.72, 0, 0, Math.PI); g.add(beard);
  for (const s of [-1, 1]) {
    const horn = cone(0.035, 0.2, '#8a7a6a'); at(horn, 0.42, 1.05, s * 0.07, 0, 0, 0.6); g.add(horn);
    const ear = ball(0.07, c, {sx: 1.6, sy: 0.6, sz: 0.6}); at(ear, 0.42, 0.97, s * 0.16); g.add(ear);
    const eye = ball(0.025, INK); at(eye, 0.62, 0.97, s * 0.09); g.add(eye);
  }
  for (const [x, z] of [[-0.3, -0.15], [-0.3, 0.15], [0.3, -0.15], [0.3, 0.15]]) { const l = cyl(0.04, 0.035, 0.4, c, {hull: 0.012}); at(l, x, 0, z); g.add(l); }
  const tail = cone(0.04, 0.12, c); at(tail, -0.5, 0.75, 0, 0, 0, 0.9); g.add(tail);
  return g;
}

export function chicken() {
  const g = new THREE.Group();
  const b = ball(0.16, '#fbf6ec', {sx: 1.2, sy: 1, sz: 0.9}); at(b, 0, 0.2, 0); g.add(b);
  const h = ball(0.09, '#fbf6ec'); at(h, 0.14, 0.37, 0); g.add(h);
  const comb = ball(0.045, '#d8413a', {sx: 1.4, sy: 0.9, sz: 0.4}); at(comb, 0.14, 0.47, 0); g.add(comb);
  const beak = cone(0.03, 0.07, '#e8a83a'); at(beak, 0.24, 0.37, 0, 0, 0, -Math.PI / 2); g.add(beak);
  const tail = ball(0.08, '#fbf6ec', {sx: 0.6, sy: 1.3, sz: 0.5}); at(tail, -0.18, 0.32, 0, 0, 0, 0.4); g.add(tail);
  for (const s of [-1, 1]) { const e = ball(0.015, INK); at(e, 0.2, 0.39, s * 0.06); g.add(e); }
  return g;
}

export function cage() {
  const g = new THREE.Group();
  g.add(crate(0.8, 0.45, 0.6, null, '#a07a4a'));
  const top = box(0.8, 0.05, 0.6, '#c9a462'); at(top, 0, 1.05, 0); g.add(top);
  for (let i = 0; i <= 6; i++) for (const z of [-0.28, 0.28]) { const b = cyl(0.012, 0.012, 0.6, '#c9a462', {hull: 0.006}); at(b, -0.38 + i * 0.127, 0.45, z); g.add(b); }
  for (const x of [-0.38, 0.38]) for (let i = 0; i <= 4; i++) { const b = cyl(0.012, 0.012, 0.6, '#c9a462', {hull: 0.006}); at(b, x, 0.45, -0.28 + i * 0.14); g.add(b); }
  const ch = chicken(); at(ch, 0, 0.45, 0, 0.3); g.add(ch);
  g.userData.chicken = ch;
  return g;
}

export function fish(color = '#7aa3b8') {
  const g = new THREE.Group();
  const b = ball(0.12, color, {sx: 1.8, sy: 0.75, sz: 0.45}); g.add(b);
  const t = cone(0.08, 0.12, color); at(t, -0.27, 0, 0, 0, 0, Math.PI / 2); g.add(t);
  const e = ball(0.018, INK); at(e, 0.14, 0.03, 0.05); g.add(e);
  return g;
}

export function basket(color = '#b8925a', fishCount = 3) {
  const g = new THREE.Group();
  g.add(cyl(0.3, 0.24, 0.32, toon(color, {paint: {stripes: {n: 14, color: shade(color, -0.12)}, seed: 21}})));
  for (let i = 0; i < fishCount; i++) { const f = fish(); at(f, (i - 1) * 0.15, 0.36, (i % 2) * 0.08 - 0.04, i * 0.8, 0, 0.3); g.add(f); }
  return g;
}

export function stall(label, o = {}) {
  const g = new THREE.Group();
  const w = o.w || 2.2, d = o.d || 1.0;
  const table = box(w, 0.85, d, toon('#a8784a', {paint: {planks: 4, seed: 17}})); g.add(table);
  for (const x of [-w / 2 + 0.08, w / 2 - 0.08]) for (const z of [-d / 2 - 0.1, d / 2 + 0.05]) {
    const p = cyl(0.05, 0.05, z < 0 ? 2.6 : 2.3, '#7a5236'); at(p, x, 0, z); g.add(p);
  }
  const aw = new THREE.BoxGeometry(w + 0.4, 0.06, d + 0.8);
  const awn = ink(aw, toon(o.awning || '#d9774a', {paint: {stripes: {n: 8, color: '#f3e3c3'}, seed: 5}}), {hull: 0.02});
  at(awn, 0, 2.45, -0.05, 0, -0.18); g.add(awn);
  if (label) { const s = sign(label, 1.4, 0.42, {bg: o.signBg || '#f1dcae'}); at(s, 0, 2.05, d / 2 + 0.1); g.add(s); }
  return g;
}

export function coinTex(o = {}) {
  const c = canvas(256, 256), x = c.getContext('2d');
  x.fillStyle = o.color || '#d9b44a'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill();
  x.strokeStyle = shade(o.color || '#d9b44a', -0.35); x.lineWidth = 8; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.stroke();
  // stylised lion head (mane + face), as on early Lydian coins
  x.fillStyle = shade(o.color || '#d9b44a', -0.25);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; x.beginPath(); x.ellipse(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 52, 22, 13, a, 0, 7); x.fill(); }
  x.fillStyle = shade(o.color || '#d9b44a', 0.15); x.beginPath(); x.arc(128, 128, 48, 0, 7); x.fill();
  x.fillStyle = INK; x.beginPath(); x.arc(110, 118, 6, 0, 7); x.arc(146, 118, 6, 0, 7); x.fill();
  x.beginPath(); x.moveTo(118, 140); x.lineTo(138, 140); x.lineTo(128, 152); x.fill();
  x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.arc(128, 150, 16, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke();
  return texFrom(c);
}

export function coin(r = 0.06, o = {}) {
  const geo = new THREE.CylinderGeometry(r, r, r * 0.22, 28);
  const face = toon(o.tex || coinTex(o));
  const edge = toon(o.color || '#c99a3a', {wear: false});
  const m = new THREE.Mesh(geo, [edge, face, face]); m.castShadow = true;
  const g = new THREE.Group(); g.add(m);
  const hull = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide}));
  hull.scale.set(1 + 0.012 / r, 1.25, 1 + 0.012 / r); g.add(hull);
  return g;
}

export function coinPile(n = 10, seed = 3) {
  const g = new THREE.Group(); const r = rng(seed); const t = coinTex();
  for (let i = 0; i < n; i++) { const c = coin(0.045, {tex: t}); at(c, (r() - 0.5) * 0.25, 0.01 + i * 0.012, (r() - 0.5) * 0.2, r() * 6, (r() - 0.5) * 0.3); g.add(c); }
  return g;
}

export function shells(n = 7, seed = 4) {
  const g = new THREE.Group(); const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const s = ball(0.05, i % 2 ? '#f6ead8' : '#f0d6c8', {sx: 1.3, sy: 0.6, sz: 0.9});
    at(s, (r() - 0.5) * 0.32, 0.03, (r() - 0.5) * 0.25, r() * 6); g.add(s);
  }
  return g;
}

export function chalkboard(w, h, o = {}) {
  const g = new THREE.Group();
  const frame = box(w + 0.1, h + 0.1, 0.05, '#7a5236', {center: true}); g.add(frame);
  const c = canvas(1024, Math.round(1024 * h / w)), x = c.getContext('2d');
  x.fillStyle = '#2f3f3a'; x.fillRect(0, 0, c.width, c.height);
  const r = rng(o.seed || 2);
  for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,0.04)'; x.beginPath(); x.ellipse(r() * c.width, r() * c.height, 60 + r() * 100, 20 + r() * 40, r() * 3, 0, 7); x.fill(); }
  if (o.text) {
    x.fillStyle = '#f4efe2'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let fs = c.height * 0.3; x.font = `800 ${fs}px "Inter Display"`;
    while (x.measureText(o.text).width > c.width * 0.85) { fs -= 4; x.font = `800 ${fs}px "Inter Display"`; }
    x.fillText(o.text, c.width / 2, o.textY ? c.height * o.textY : c.height / 2);
  }
  if (o.draw) o.draw(x, c.width, c.height);
  const surf = decal(texFrom(c), w, h); surf.position.z = 0.03; g.add(surf);
  return g;
}

// Chalk doodle on transparent canvas (shoe, goat, check...)
export function chalkDoodle(kind, w = 0.5, h = 0.4) {
  const c = canvas(512, Math.round(512 * h / w)), x = c.getContext('2d');
  x.strokeStyle = '#f4efe2'; x.lineWidth = 14; x.lineCap = 'round'; x.lineJoin = 'round';
  const W = c.width, H = c.height;
  x.beginPath();
  if (kind === 'shoe') {
    x.moveTo(W * 0.3, H * 0.15); x.lineTo(W * 0.3, H * 0.6); x.lineTo(W * 0.15, H * 0.75); x.lineTo(W * 0.15, H * 0.85);
    x.lineTo(W * 0.85, H * 0.85); x.quadraticCurveTo(W * 0.88, H * 0.62, W * 0.6, H * 0.58); x.lineTo(W * 0.55, H * 0.15); x.closePath();
    x.moveTo(W * 0.15, H * 0.92); x.lineTo(W * 0.85, H * 0.92);
  } else if (kind === 'goat') {
    x.ellipse(W * 0.45, H * 0.5, W * 0.25, H * 0.17, 0, 0, 7);
    x.moveTo(W * 0.68, H * 0.42); x.lineTo(W * 0.8, H * 0.28); x.lineTo(W * 0.9, H * 0.33); x.lineTo(W * 0.78, H * 0.46);
    x.moveTo(W * 0.8, H * 0.28); x.lineTo(W * 0.76, H * 0.12); x.moveTo(W * 0.84, H * 0.29); x.lineTo(W * 0.86, H * 0.13);
    for (const lx of [0.3, 0.38, 0.52, 0.6]) { x.moveTo(W * lx, H * 0.63); x.lineTo(W * lx, H * 0.88); }
    x.moveTo(W * 0.2, H * 0.45); x.lineTo(W * 0.12, H * 0.36);
  } else if (kind === 'check') {
    x.moveTo(W * 0.2, H * 0.55); x.lineTo(W * 0.42, H * 0.78); x.lineTo(W * 0.82, H * 0.25);
  }
  x.stroke();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: texFrom(c), transparent: true, depthWrite: false}));
  return m;
}

export function signpost(labels, o = {}) {
  const g = new THREE.Group();
  g.add(cyl(0.07, 0.08, 2.7, '#7a5236'));
  labels.forEach((l, i) => {
    const s = sign(l.text, 1.25, 0.32, {bg: '#efd9a8'});
    const piv = new THREE.Group(); piv.position.y = 2.35 - i * 0.42; piv.rotation.y = l.angle;
    s.position.x = 0.62 * (l.dir || 1); piv.add(s);
    const tip = new THREE.Shape(); tip.moveTo(0, -0.16); tip.lineTo(0.2, 0); tip.lineTo(0, 0.16);
    const tg = new THREE.ExtrudeGeometry(tip, {depth: 0.06, bevelEnabled: false}); tg.translate(0, 0, -0.03);
    const tm = ink(tg, toon('#efd9a8'), {hull: 0.015}); tm.position.x = 1.24 * (l.dir || 1); if ((l.dir || 1) < 0) tm.rotation.y = Math.PI;
    piv.add(tm);
    g.add(piv);
  });
  return g;
}

export function banner(text, w = 2.6, h = 0.7, o = {}) {
  const g = new THREE.Group();
  const ph = o.poleH || 3.2;
  for (const s of [-1, 1]) { const p = cyl(0.09, 0.11, ph, '#7a5236'); at(p, s * (w / 2 + 0.12), 0, 0); g.add(p); const k = ball(0.13, '#c9a462'); at(k, s * (w / 2 + 0.12), ph + 0.05, 0); g.add(k); }
  const s = sign(text, w, h, {bg: o.bg || '#d9774a', fg: o.fg || '#fff3df', frame: o.frame || '#8a3f2a'});
  at(s, 0, ph - h / 2 - 0.15, 0); g.add(s);
  return g;
}

export function boat() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-1.6, 0.5); s.quadraticCurveTo(-1.5, -0.1, -0.9, -0.2); s.lineTo(1.0, -0.2); s.quadraticCurveTo(1.6, -0.1, 1.9, 0.6); s.lineTo(-1.6, 0.5);
  const geo = new THREE.ExtrudeGeometry(s, {depth: 1.0, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2});
  geo.translate(0, 0, -0.5);
  g.add(ink(geo, toon('#4f7fa6', {paint: {planks: 6, seed: 51}}), {hull: 0.03, edgeAngle: 50}));
  const rim = box(3.3, 0.1, 1.15, '#e9d6a8'); at(rim, 0.1, 0.48, 0); g.add(rim);
  const inside = box(3.0, 0.05, 0.9, '#7a5236'); at(inside, 0.1, 0.35, 0); g.add(inside);
  const mast = cyl(0.05, 0.06, 3.0, '#7a5236'); at(mast, 0.2, 0.4, 0); g.add(mast);
  const sail = box(0.25, 1.8, 0.25, '#f1e4c8'); at(sail, 0.2, 1.2, 0, 0, 0, 0); g.add(sail);
  const net = ball(0.3, '#8a9a7a', {sx: 1.4, sy: 0.5, sz: 1}); at(net, -0.8, 0.5, 0); g.add(net);
  return g;
}

export function waterTex() {
  const c = canvas(512, 512), x = c.getContext('2d');
  x.fillStyle = '#5f9fb8'; x.fillRect(0, 0, 512, 512);
  const r = rng(77);
  x.strokeStyle = 'rgba(240,248,250,0.45)'; x.lineWidth = 4; x.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const px = r() * 512, py = r() * 512, l = 20 + r() * 40; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py - 6, px + l, py); x.stroke(); }
  return texFrom(c, [8, 8]);
}

export function anvil() {
  const g = new THREE.Group();
  g.add(cyl(0.22, 0.28, 0.5, '#7a5236'));
  const b = box(0.3, 0.2, 0.22, '#5a5a62'); at(b, 0, 0.5, 0); g.add(b);
  const top = box(0.6, 0.12, 0.26, '#6a6a74'); at(top, 0.05, 0.7, 0); g.add(top);
  const horn = cone(0.1, 0.3, '#6a6a74'); at(horn, 0.35, 0.76, 0, 0, 0, -Math.PI / 2); g.add(horn);
  return g;
}

export function hammer() {
  const g = new THREE.Group();
  const h = cyl(0.02, 0.02, 0.36, '#8a5a3a', {hull: 0.008}); at(h, 0, -0.2, 0); g.add(h);
  const hd = box(0.18, 0.08, 0.08, '#5a5a62', {center: true}); at(hd, 0, -0.22, 0); g.add(hd);
  return g;
}

export function phone() {
  const g = new THREE.Group();
  g.add(box(0.09, 0.17, 0.015, '#2b2b33', {center: true, hull: 0.006}));
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.145), new THREE.MeshBasicMaterial({color: '#8fd0e0'}));
  sc.position.z = 0.009; g.add(sc);
  return g;
}

export function room(w, h, d, o = {}) {
  const g = new THREE.Group();
  const floor = box(w, 0.1, d, toon(o.floor || '#b08454', {paint: {planks: o.tiles ? 0 : 12, seed: 61, ...(o.floorPaint || {})}}), {edges: false});
  at(floor, 0, -0.1, -d / 2 + 1); g.add(floor);
  const wallMat = toon(o.wall || '#e7d2b0', {paint: {bricks: !!o.bricks, seed: 62, stains: 16}});
  const back = box(w, h, 0.2, wallMat); at(back, 0, 0, -d + 1); back.traverse((m) => { m.castShadow = false; }); g.add(back);
  for (const s of [-1, 1]) {
    const side = box(0.2, h, d, wallMat); at(side, s * w / 2, 0, -d / 2 + 1); side.traverse((m) => { m.castShadow = false; }); g.add(side);
  }
  const wain = box(w - 0.2, 0.9, 0.06, o.wain || '#9a6a4a'); at(wain, 0, 0, -d + 1.12); g.add(wain);
  const ceil = box(w, 0.15, d, '#6a4a3a'); at(ceil, 0, h, -d / 2 + 1); ceil.traverse((m) => { m.castShadow = false; }); g.add(ceil);
  for (let i = 0; i < 4; i++) { const b = box(w, 0.18, 0.2, '#5a3a2a'); at(b, 0, h - 0.18, -d + 1.5 + i * d / 4); b.traverse((m) => { m.castShadow = false; }); g.add(b); }
  return g;
}

export function boot(color = '#6b3f2a') {
  const g = new THREE.Group();
  const leg = box(0.1, 0.22, 0.12, color); at(leg, -0.04, 0.06, 0); g.add(leg);
  const foot = box(0.22, 0.08, 0.12, color); at(foot, 0.02, 0, 0); g.add(foot);
  const sole = box(0.24, 0.025, 0.13, '#2b2326'); at(sole, 0.02, -0.02, 0); g.add(sole);
  return g;
}

export function hills(color = '#8fb36a') {
  const g = new THREE.Group(); const r = rng(9);
  for (let i = 0; i < 6; i++) { const h = ball(8 + r() * 6, color, {sx: 1.6, sy: 0.5, sz: 1, seg: 14, hull: 0.08}); at(h, -40 + i * 16, -1.5, -38 - r() * 8); g.add(h); }
  return g;
}

export function jiaoziTex() {
  const c = canvas(400, 720), x = c.getContext('2d');
  x.fillStyle = '#e8d9b4'; x.fillRect(0, 0, 400, 720);
  x.strokeStyle = '#3a2f4a'; x.lineWidth = 10; x.strokeRect(20, 20, 360, 680);
  x.lineWidth = 3; x.strokeRect(40, 40, 320, 640);
  for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(60 + (i % 9) * 35, i < 9 ? 70 : 650, 10, 0, 7); x.stroke(); }
  x.fillStyle = '#3a2f4a'; x.font = '700 96px "IPAGothic"'; x.textAlign = 'center';
  x.fillText('交子', 200, 220);
  for (let i = 0; i < 9; i++) { x.fillRect(80, 290 + i * 26, 240 * (0.5 + ((i * 37) % 50) / 100), 8); }
  x.fillStyle = 'rgba(200,50,40,0.85)'; x.fillRect(140, 540, 120, 90);
  x.fillStyle = '#e8d9b4'; x.fillRect(160, 560, 80, 50);
  return texFrom(c);
}

export function skyDome() {
  const geo = new THREE.SphereGeometry(400, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {top: {value: new THREE.Color('#9fc8e8')}, bottom: {value: new THREE.Color('#f3e7d3')}},
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = smoothstep(-0.05, 0.6, vP.y); gl_FragColor = vec4(mix(bottom, top, h), 1.0);\n#include <colorspace_fragment>\n}',
  });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = -10; m.frustumCulled = false;
  return m;
}

// Glowing moon disc (place far away, e.g. [x, 40, -120]); a halo sprite makes it read through fog.
export function moon(r = 6) {
  const g = new THREE.Group();
  const c = canvas(256, 256), x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,250,225,0.9)'); gr.addColorStop(0.35, 'rgba(255,245,210,0.35)'); gr.addColorStop(1, 'rgba(255,245,210,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map: texFrom(c), transparent: true, depthWrite: false, fog: false}));
  halo.scale.setScalar(r * 5); g.add(halo);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({color: '#fff6dc', fog: false}));
  g.add(disc);
  g.userData.faceCamera = true;
  return g;
}

// ================= Banana story props =================
// Curved, five-sided, tapered banana (centred on its bounding box). len = tip-to-tip chord length.
const _bgeo = new Map();
export function bananaGeo(len = 0.22) {
  if (_bgeo.has(len)) return _bgeo.get(len);
  const R = len * 0.95, A = 0.6;
  const curve = new THREE.CatmullRomCurve3(Array.from({length: 9}, (_, i) => { const a = -A + 2 * A * i / 8; return new THREE.Vector3(R * Math.sin(a), R * (1 - Math.cos(a)), 0); }));
  const TS = 24, RS = 5;
  const geo = new THREE.TubeGeometry(curve, TS, len * 0.13, RS, false);
  const p = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= TS; i++) {
    const u = i / TS; curve.getPointAt(u, c);
    const k = 0.22 + 0.78 * Math.pow(Math.sin(Math.PI * u), 0.55);
    for (let j = 0; j <= RS; j++) { const ix = i * (RS + 1) + j; v.fromBufferAttribute(p, ix).sub(c).multiplyScalar(k).add(c); p.setXYZ(ix, v.x, v.y, v.z); }
  }
  geo.computeVertexNormals(); geo.center();
  _bgeo.set(len, geo);
  return geo;
}

export function banana(o = {}) {
  const len = o.len || 0.22;
  const g = new THREE.Group();
  g.add(ink(bananaGeo(len), toon(o.color || '#f2cf3e', {paint: {seed: 7, stains: 4, chips: 2, scratches: 0}}), {hull: 0.008, edges: false, cast: o.cast !== false}));
  const R = len * 0.95, A = 0.6, yOff = R * (1 - Math.cos(A)) / 2;
  const stem = cyl(len * 0.03, len * 0.04, len * 0.14, '#8a7a3a', {hull: 0.005, center: true}); at(stem, -R * Math.sin(A) - len * 0.03, yOff + len * 0.05, 0, 0, 0, 0.9); g.add(stem);
  const tip = ball(len * 0.03, '#4a3a2a', {hull: 0.004}); at(tip, R * Math.sin(A) + len * 0.005, yOff + len * 0.01, 0); g.add(tip);
  return g;
}

export function bunch(n = 5, o = {}) {
  const g = new THREE.Group(); const len = o.len || 0.22;
  const crown = cyl(0.03 * len / 0.22, 0.035 * len / 0.22, 0.08 * len / 0.22, '#7d8a4a', {hull: 0.005}); g.add(crown);
  for (let i = 0; i < n; i++) {
    const piv = new THREE.Group(); piv.rotation.y = (i - (n - 1) / 2) * 0.32; g.add(piv);
    const b = banana({len, cast: o.cast}); at(b, len * 0.5, 0.02 + (i % 2) * 0.012, 0, 0, 0, -0.15); piv.add(b);
  }
  return g;
}

// Instanced bananas (piles, avalanches, mountains): set(i, [x,y,z], [rx,ry,rz], scale) then done().
export function bananaInstances(n, o = {}) {
  const geo = bananaGeo(o.len || 0.22);
  const m = new THREE.InstancedMesh(geo, toon(o.color || '#f2cf3e', {paint: {seed: 7, stains: 4, chips: 2, scratches: 0}}), n);
  const hull = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide}), n);
  m.castShadow = !!o.cast; m.receiveShadow = true; m.frustumCulled = false; hull.frustumCulled = false;
  const g = new THREE.Group(); g.add(m, hull);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const hk = 1 + (o.hull ?? 0.09);
  return {obj: g,
    set(i, p, r, sc) { e.set(r[0], r[1], r[2]); q.setFromEuler(e); v.set(p[0], p[1], p[2]); s.setScalar(Math.max(1e-4, sc)); M4.compose(v, q, s); m.setMatrixAt(i, M4); s.setScalar(Math.max(1e-4, sc * hk)); M4.compose(v, q, s); hull.setMatrixAt(i, M4); },
    done() { m.instanceMatrix.needsUpdate = true; hull.instanceMatrix.needsUpdate = true; }};
}

export function bananaTree(o = {}) {
  const r = rng(o.seed || 3); const g = new THREE.Group(); const h = o.h || 2.6;
  g.add(cyl(0.1, 0.17, h, toon('#8a9a52', {paint: {stripes: {n: 9, color: '#76864a'}, seed: 13}})));
  const n = o.leaves || 8;
  for (let i = 0; i < n; i++) {
    const piv = new THREE.Group(); piv.position.y = h - 0.05; piv.rotation.y = i / n * Math.PI * 2 + r() * 0.4; g.add(piv);
    const tilt = new THREE.Group(); tilt.rotation.z = 0.15 + r() * 0.55 - (i % 3 === 0 ? 0.6 : 0); piv.add(tilt);
    const leaf = ball(0.5, i % 2 ? '#6fae4a' : '#5f9e42', {sx: 2.5, sy: 0.07, sz: 0.62, seg: 12, hull: 0.014}); at(leaf, 1.1, 0, 0, 0, 0, -0.18); tilt.add(leaf);
    const rib = box(2.4, 0.03, 0.03, '#a8c46a', {center: true, edges: false, hull: 0}); at(rib, 1.1, 0.04, 0, 0, 0, -0.18); tilt.add(rib);
  }
  if (o.bunch !== false) {
    const stalk = cyl(0.025, 0.025, 0.5, '#7d8a4a', {hull: 0.006}); at(stalk, 0.22, h - 0.55, 0.12); g.add(stalk);
    for (let k = 0; k < 3; k++) { const b = bunch(6, {len: 0.2}); at(b, 0.22, h - 0.25 - k * 0.14, 0.12, k * 1.1); g.add(b); }
    const fl = cone(0.07, 0.2, '#7a2a4a', {hull: 0.008}); at(fl, 0.22, h - 0.78, 0.12, 0, Math.PI); g.add(fl);
  }
  return g;
}

// Yellow radiation warning sign (trefoil + label), standing on a post or hung on a wall.
export function radSign(text, w = 0.9, h = 1.15) {
  const c = canvas(512, Math.round(512 * h / w)), x = c.getContext('2d'); const W = c.width, H = c.height;
  x.fillStyle = '#f2c73a'; x.fillRect(0, 0, W, H);
  x.strokeStyle = INK; x.lineWidth = 22; x.strokeRect(16, 16, W - 32, H - 32);
  const cx = W / 2, cy = H * 0.4, R = W * 0.33;
  x.fillStyle = INK;
  for (const a0 of [-Math.PI / 2 - Math.PI / 6 - Math.PI / 3, -Math.PI / 2 + Math.PI / 6, Math.PI / 2 - Math.PI / 6]) {
    x.beginPath(); x.moveTo(cx + Math.cos(a0) * R * 0.28, cy + Math.sin(a0) * R * 0.28); x.arc(cx, cy, R, a0, a0 + Math.PI / 3); x.arc(cx, cy, R * 0.28, a0 + Math.PI / 3, a0, true); x.fill();
  }
  x.beginPath(); x.arc(cx, cy, R * 0.18, 0, 7); x.fill();
  let fs = H * 0.13; x.font = `900 ${fs}px "Inter Display"`; while (x.measureText(text).width > W * 0.84) { fs -= 3; x.font = `900 ${fs}px "Inter Display"`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cx, H * 0.83);
  const geo = new THREE.BoxGeometry(w, h, 0.05);
  const side = toon('#c99a2a');
  const m = new THREE.Mesh(geo, [side, side, side, side, toon(texFrom(c)), side]); m.castShadow = true;
  const g = new THREE.Group(); g.add(m);
  const hull = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide})); hull.scale.set(1 + 0.04 / w, 1 + 0.04 / h, 1.4); g.add(hull);
  return g;
}

// Geiger counter on a table: body + dial + needle (returns {group, needle}); needle.rotation.z = -1.1 .. 1.1.
export function geiger() {
  const g = new THREE.Group();
  g.add(box(0.38, 0.22, 0.24, toon('#e0b84f', {paint: {seed: 44, stains: 8, chips: 10}})));
  for (const s of [-1, 1]) { const p = box(0.03, 0.08, 0.03, '#3a3a40'); at(p, s * 0.11, 0.22, 0); g.add(p); }
  const hd = box(0.28, 0.04, 0.05, '#3a3a40'); at(hd, 0, 0.29, 0); g.add(hd);
  const c = canvas(512, 300), x = c.getContext('2d');
  x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, 512, 300);
  const cx = 256, cy = 270, R = 210;
  const segs = [['#6abf5a', 0, 0.45], ['#e8c33a', 0.45, 0.75], ['#d8513a', 0.75, 1]];
  for (const [col, a, b] of segs) { x.strokeStyle = col; x.lineWidth = 34; x.beginPath(); x.arc(cx, cy, R - 20, Math.PI + 0.45 + a * (Math.PI - 0.9), Math.PI + 0.45 + b * (Math.PI - 0.9)); x.stroke(); }
  x.strokeStyle = INK; x.lineWidth = 6;
  for (let i = 0; i <= 10; i++) { const a = Math.PI + 0.45 + i / 10 * (Math.PI - 0.9); x.beginPath(); x.moveTo(cx + Math.cos(a) * (R - 45), cy + Math.sin(a) * (R - 45)); x.lineTo(cx + Math.cos(a) * (R + 2), cy + Math.sin(a) * (R + 2)); x.stroke(); }
  x.fillStyle = INK; x.font = '800 44px "Inter Display"'; x.textAlign = 'center'; x.fillText('µSv/h', cx, 200);
  x.lineWidth = 12; x.strokeRect(6, 6, 500, 288);
  const dial = decal(texFrom(c), 0.3, 0.176); dial.position.set(0, 0.112, 0.122); g.add(dial);
  const needle = new THREE.Group(); needle.position.set(0, 0.04, 0.126); g.add(needle);
  const nd = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.115), new THREE.MeshBasicMaterial({color: INK})); nd.position.y = 0.0575; needle.add(nd);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(0.012, 16), new THREE.MeshBasicMaterial({color: INK})); hub.position.z = 0.001; needle.add(hub);
  const probe = cyl(0.03, 0.03, 0.24, '#4a4a52', {center: true, hull: 0.006}); at(probe, 0.3, 0.05, 0.06, 0.3, 0, Math.PI / 2); g.add(probe);
  const cable = cyl(0.008, 0.008, 0.16, INK, {center: true, hull: 0}); at(cable, 0.2, 0.06, 0.04, 0, 0, Math.PI / 2); g.add(cable);
  return {group: g, needle};
}

// Atom: glowing nucleus + three ink orbits with electrons. update(t) spins electrons.
export function atom(o = {}) {
  const g = new THREE.Group(); const r = rng(o.seed || 8); const R = o.r || 0.3;
  const nuc = new THREE.Group(); g.add(nuc);
  for (let i = 0; i < 11; i++) {
    const col = i % 2 ? '#7ad66a' : '#c9cbd6';
    const b = ball(R * 0.15, toon(col, {wear: false, emissive: i % 2 ? '#5fd04a' : undefined, emissiveIntensity: 0.5}), {hull: 0.006});
    const a = r() * 6.28, e = r() * 3.14; at(b, Math.cos(a) * Math.sin(e) * R * 0.17, Math.cos(e) * R * 0.17, Math.sin(a) * Math.sin(e) * R * 0.17); nuc.add(b);
  }
  const els = [];
  for (let k = 0; k < 3; k++) {
    const piv = new THREE.Group(); piv.rotation.set(k === 0 ? Math.PI / 2 : 1.2, k * 1.05, k === 2 ? 0.9 : 0.2); g.add(piv);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.025, 6, 72), new THREE.MeshBasicMaterial({color: INK})); piv.add(ring);
    const el = ball(R * 0.09, toon('#4f9fe0', {wear: false}), {hull: 0.005}); piv.add(el); els.push({el, ph: k * 2.1, w: 2.6 + k * 0.7});
  }
  return {group: g, update(t) { for (const q of els) q.el.position.set(Math.cos(t * q.w + q.ph) * R, Math.sin(t * q.w + q.ph) * R, 0); nuc.rotation.y = t * 0.6; }};
}

export function magnifier() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 40), toon('#3a3a40', {wear: false})); g.add(ring);
  const ringH = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.032, 10, 40), new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide})); g.add(ringH);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.16, 40), new THREE.MeshBasicMaterial({color: '#cfeef6', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide})); g.add(glass);
  const hd = cyl(0.025, 0.025, 0.26, '#8a5a3a', {center: true, hull: 0.008}); at(hd, 0.2, -0.2, 0, 0, 0, 0.78); g.add(hd);
  return g;
}

// Floating "K" potassium token (sprite) for showing potassium leaving the body.
export function kToken(label = 'K') {
  const c = canvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#9a6fb0'; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.fill();
  x.strokeStyle = INK; x.lineWidth = 16; x.stroke();
  x.fillStyle = '#fff3df'; x.font = '900 120px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 128, 136);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: texFrom(c), transparent: true, depthWrite: false}));
  return s;
}

export function heart(color = '#d8413a') {
  const s = new THREE.Shape();
  s.moveTo(0, -0.25); s.bezierCurveTo(-0.05, -0.18, -0.3, -0.05, -0.3, 0.1); s.bezierCurveTo(-0.3, 0.25, -0.12, 0.32, 0, 0.18);
  s.bezierCurveTo(0.12, 0.32, 0.3, 0.25, 0.3, 0.1); s.bezierCurveTo(0.3, -0.05, 0.05, -0.18, 0, -0.25);
  const geo = new THREE.ExtrudeGeometry(s, {depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3}); geo.translate(0, 0, -0.05);
  return ink(geo, toon(color, {wear: false}), {hull: 0.015, edges: false});
}

export function plane() {
  const g = new THREE.Group();
  const fus = new THREE.CapsuleGeometry(0.85, 7.5, 8, 24); fus.rotateZ(Math.PI / 2); fus.translate(0, 1.6, 0);
  g.add(ink(fus, toon('#f4f1ea', {paint: {seed: 5, stains: 6, chips: 4}}), {hull: 0.03, edges: false}));
  const band = new THREE.CylinderGeometry(0.862, 0.862, 7.4, 28, 1, true, Math.PI * 0.1, Math.PI * 0.8); band.rotateZ(Math.PI / 2); band.translate(0, 1.6, 0);
  const bm = new THREE.Mesh(band, toon('#4f7fa6', {wear: false})); bm.scale.set(1, 1, 1); bm.position.y = -0.05; g.add(bm);
  for (let i = 0; i < 13; i++) { const w = ball(0.075, '#2f4f6a', {sy: 1.35, sz: 0.4, hull: 0.008}); at(w, -3.0 + i * 0.5, 1.82, 0.8); g.add(w); }
  for (const s of [-1, 1]) { const cw = box(0.3, 0.16, 0.25, '#2f4f6a', {center: true, hull: 0.01}); at(cw, 4.15, 1.95, s * 0.38, 0, 0, 0.35); g.add(cw); }
  const door = box(0.55, 1.1, 0.05, '#dfe4e8', {center: true}); at(door, 3.0, 1.55, 0.82); g.add(door);
  const wing = box(2.2, 0.12, 9.2, toon('#d8dde2', {paint: {seed: 6}})); at(wing, 0.2, 1.05, 0, 0, 0, 0); g.add(wing);
  for (const s of [-1, 1]) {
    const eng = cyl(0.32, 0.28, 1.2, '#b8c0c8', {center: true}); at(eng, 0.8, 0.72, s * 2.3, 0, 0, Math.PI / 2); g.add(eng);
    const intake = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), new THREE.MeshBasicMaterial({color: '#2b2b33'})); intake.position.set(1.41, 0.72, s * 2.3); intake.rotation.y = Math.PI / 2; g.add(intake);
  }
  const fin = box(1.4, 1.7, 0.12, '#4f7fa6'); at(fin, -4.0, 2.2, 0, 0, 0, 0.35); g.add(fin);
  const stab = box(1.1, 0.08, 3.4, '#d8dde2'); at(stab, -4.1, 1.95, 0); g.add(stab);
  for (const [x, z] of [[3.2, 0], [0.4, 0.6], [0.4, -0.6]]) { const st = cyl(0.05, 0.05, 0.6, '#5a5a62'); at(st, x, 0.2, z); g.add(st); const wh = cyl(0.2, 0.2, 0.14, '#2b2b33', {center: true}); at(wh, x, 0.2, z, 0, Math.PI / 2); g.add(wh); }
  return g;
}

export function suitcase(color = '#c75b5b') {
  const g = new THREE.Group();
  g.add(box(0.42, 0.55, 0.2, toon(color, {paint: {seed: 9}})));
  const hd = box(0.16, 0.06, 0.04, '#3a3a40'); at(hd, 0, 0.55, 0); g.add(hd);
  for (const s of [-1, 1]) { const w = cyl(0.04, 0.04, 0.04, '#2b2b33', {center: true}); at(w, s * 0.15, 0.02, 0.1, 0, Math.PI / 2); g.add(w); }
  return g;
}

export function ctScanner(label = 'CT') {
  const g = new THREE.Group();
  const base = box(2.2, 0.4, 1.0, toon('#cdd6da', {paint: {seed: 3}})); at(base, 0, 0, 0); g.add(base);
  const tg = new THREE.TorusGeometry(0.85, 0.4, 18, 48); tg.scale(1, 1, 1.25); tg.translate(0, 1.35, 0);
  g.add(ink(tg, toon('#eef3f5', {paint: {seed: 4, stains: 4}}), {hull: 0.03, edges: false}));
  const acc = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.045, 8, 48), toon('#4f9fb0', {wear: false})); acc.position.set(0, 1.35, 0.5); g.add(acc);
  const lb = sign(label, 0.5, 0.18, {bg: '#eef3f5', border: false}); at(lb, 0, 2.38, 0.42, 0, -0.25); g.add(lb);
  const ped = box(0.5, 0.7, 0.7, '#cdd6da'); at(ped, 0, 0, 1.7); g.add(ped);
  const bed = box(0.56, 0.1, 2.8, toon('#f6f8f8', {paint: {seed: 5}})); at(bed, 0, 0.8, 0.95); g.add(bed);
  const pil = ball(0.16, '#dfeaf0', {sx: 1.4, sy: 0.4, sz: 0.8}); at(pil, 0, 0.93, 2.1); g.add(pil);
  return g;
}

export function flask(color = '#7ad66a', h = 0.3) {
  const g = new THREE.Group();
  const geo = new THREE.LatheGeometry([[0.001, 0], [0.11, 0.0], [0.12, 0.05], [0.12, 0.12], [0.05, 0.2], [0.04, h], [0.05, h + 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
  g.add(ink(geo, new THREE.MeshToonMaterial({color: '#dff2f6', transparent: true, opacity: 0.45, gradientMap: gradientMap()}), {hull: 0.008, edges: false}));
  const liq = cyl(0.105, 0.115, 0.1, toon(color, {wear: false, emissive: color, emissiveIntensity: 0.25}), {hull: 0}); at(liq, 0, 0.005, 0); g.add(liq);
  return g;
}

// ---------- "7 hari tanpa tidur" props ----------
// Bed (foot toward +z). The sleeper stands inside it at local (0, -0.35, -0.55) so the blanket hides the legs.
export function bed(o = {}) {
  const g = new THREE.Group(); const c = o.color || '#8a5a3a', sheet = o.sheet || '#7fa6c9';
  const frame = box(1.3, 0.38, 2.1, toon(c, {paint: {planks: 3, seed: 81}})); at(frame, 0, 0, 0); g.add(frame);
  const mat = box(1.2, 0.16, 2.0, '#f3ece0'); at(mat, 0, 0.38, 0); g.add(mat);
  const head = box(1.4, 1.15, 0.1, toon(c, {paint: {planks: 4, seed: 82}})); at(head, 0, 0, -1.05); g.add(head);
  const foot = box(1.4, 0.6, 0.08, toon(c, {paint: {planks: 3, seed: 83}})); at(foot, 0, 0, 1.05); g.add(foot);
  const pil = ball(0.28, '#f6f1e6', {sx: 1.6, sy: 0.45, sz: 0.8}); at(pil, 0, 0.62, -0.82); g.add(pil);
  if (!o.noBlanket) { // made bed (leave it out when a character lies in it)
    const blanket = box(1.26, 0.3, 1.45, toon(sheet, {paint: {seed: 84, stains: 4}})); at(blanket, 0, 0.5, 0.25); g.add(blanket);
    const fold = box(1.28, 0.08, 0.3, '#f3ece0'); at(fold, 0, 0.78, -0.4); g.add(fold);
  }
  return g;
}

// Wall clock with moving hands: returns {group, set(hours, minutes)}.
export function wallClock(r = 0.32, o = {}) {
  const g = new THREE.Group();
  const rim = cyl(r, r, 0.08, o.rim || '#c75b5b', {center: true, hull: 0.012}); rim.rotation.x = Math.PI / 2; g.add(rim);
  const c = canvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#fbf6ea'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill();
  x.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.save(); x.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); x.rotate(a); x.fillRect(-5, -14, 10, i % 3 ? 16 : 28); x.restore(); }
  const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 32), new THREE.MeshBasicMaterial({map: texFrom(c)})); face.position.z = 0.045; g.add(face);
  const mk = (len, w) => { const p = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({color: INK})); m.position.y = len / 2 - 0.02; p.add(m); p.position.z = 0.05; g.add(p); return p; };
  const hh = mk(r * 0.5, 0.035), mh = mk(r * 0.78, 0.022);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), new THREE.MeshBasicMaterial({color: INK})); dot.position.z = 0.055; g.add(dot);
  return {group: g, set(h, m) { mh.rotation.z = -m / 60 * Math.PI * 2; hh.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; }};
}

export function desk(o = {}) {
  const g = new THREE.Group();
  const top = box(1.8, 0.06, 0.85, toon(o.color || '#c9a27a', {paint: {planks: 4, seed: 85}})); at(top, 0, 0.74, 0); g.add(top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = box(0.06, 0.74, 0.06, '#5a4a42'); at(l, sx * 0.84, 0, sz * 0.36); g.add(l); }
  const dr = box(0.5, 0.45, 0.75, toon('#b08454', {paint: {seed: 86}})); at(dr, 0.6, 0.29, 0); g.add(dr);
  return g;
}

export function monitor(screen = '#8fd0e0') {
  const g = new THREE.Group();
  const st = box(0.06, 0.25, 0.06, '#3a3a40'); g.add(st);
  const ft = box(0.28, 0.02, 0.18, '#3a3a40'); g.add(ft);
  const sc = box(0.62, 0.4, 0.04, '#2b2b33'); at(sc, 0, 0.22, 0); g.add(sc);
  const c = canvas(256, 160), x = c.getContext('2d');
  x.fillStyle = screen; x.fillRect(0, 0, 256, 160); x.fillStyle = 'rgba(53,31,34,0.35)';
  for (let i = 0; i < 6; i++) x.fillRect(20, 20 + i * 22, 80 + ((i * 53) % 130), 9);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({map: texFrom(c)})); s.position.set(0, 0.42, 0.022); g.add(s);
  return g;
}

export function mug(color = '#f3e7d3') {
  const g = new THREE.Group();
  g.add(cyl(0.055, 0.05, 0.12, color, {hull: 0.008}));
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 12), toon(color)); h.position.set(0.06, 0.06, 0); g.add(h);
  return g;
}

// Small open-top car facing +z. The driver stands at local (0.28, -0.25, -0.15).
export function car(color = '#c75b5b') {
  const g = new THREE.Group();
  const body = box(1.7, 0.55, 3.6, toon(color, {paint: {seed: 87, stains: 6, chips: 6}})); at(body, 0, 0.28, 0); g.add(body);
  const hood = box(1.66, 0.14, 1.2, toon(color, {paint: {seed: 88}})); at(hood, 0, 0.83, 1.15); g.add(hood);
  const trunk = box(1.66, 0.14, 0.9, toon(color, {paint: {seed: 89}})); at(trunk, 0, 0.83, -1.35); g.add(trunk);
  for (const s of [-1, 1]) { const side = box(0.1, 0.2, 1.4, toon(color)); at(side, s * 0.8, 0.83, -0.2); g.add(side); }
  const seat = box(1.4, 0.55, 0.25, '#5a3a2a'); at(seat, 0, 0.6, -0.75); g.add(seat);
  const ws = box(1.6, 0.4, 0.04, new THREE.MeshBasicMaterial({color: '#cfe8f6', transparent: true, opacity: 0.22, depthWrite: false}), {hull: 0, edges: true}); at(ws, 0, 0.97, 0.5, 0, -0.35); g.add(ws);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 20), toon('#2b2b33')); wheel.position.set(0.28, 0.98, 0.42); wheel.rotation.x = -1.0; g.add(wheel);
  const wheels = [];
  for (const sx of [-1, 1]) for (const sz of [-1.15, 1.15]) {
    const w = cyl(0.34, 0.34, 0.26, '#2b2b33', {center: true, seg: 20}); at(w, sx * 0.83, 0.34, sz, 0, 0, Math.PI / 2); g.add(w); wheels.push(w);
    const hub = cyl(0.14, 0.14, 0.28, '#c9ccd0', {center: true}); at(hub, sx * 0.83, 0.34, sz, 0, 0, Math.PI / 2); g.add(hub);
  }
  for (const s of [-1, 1]) {
    const hl = ball(0.12, new THREE.MeshBasicMaterial({color: '#fff3b0'}), {hull: 0.015}); at(hl, s * 0.6, 0.66, 1.8); g.add(hl);
    const tl = box(0.25, 0.1, 0.04, new THREE.MeshBasicMaterial({color: '#ff5a4a'})); at(tl, s * 0.6, 0.6, -1.8); g.add(tl);
  }
  // soft headlight beams
  const beamMat = new THREE.MeshBasicMaterial({color: '#fff1b0', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide});
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.9, 6, 20, 1, true), beamMat); b.rotation.x = -Math.PI / 2; b.position.set(s * 0.6, 0.55, 4.8); g.add(b); }
  g.userData.wheels = wheels;
  return g;
}

export function streetLamp() {
  const g = new THREE.Group();
  g.add(cyl(0.06, 0.08, 3.6, '#4a5058'));
  const arm = box(0.9, 0.06, 0.06, '#4a5058'); at(arm, -0.42, 3.55, 0); g.add(arm);
  const hd = box(0.4, 0.1, 0.22, '#4a5058'); at(hd, -0.82, 3.45, 0); g.add(hd);
  const bulb = ball(0.12, new THREE.MeshBasicMaterial({color: '#ffd98a'}), {sy: 0.5, hull: 0}); at(bulb, -0.82, 3.42, 0); g.add(bulb);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), new THREE.MeshBasicMaterial({color: '#ffcf7a', transparent: true, opacity: 0.16, depthWrite: false}));
  pool.rotation.x = -Math.PI / 2; pool.position.set(-0.82, 0.03, 0); g.add(pool);
  return g;
}

export function sofa(color = '#6a7fb0') {
  const g = new THREE.Group();
  const base = box(2.2, 0.42, 0.9, toon(color, {paint: {seed: 90, stains: 8}})); g.add(base);
  const back = box(2.2, 0.55, 0.22, toon(color, {paint: {seed: 91}})); at(back, 0, 0.42, -0.34); g.add(back);
  for (const s of [-1, 1]) { const arm = box(0.22, 0.32, 0.9, toon(shade(color, -0.08))); at(arm, s * 1.0, 0.42, 0); g.add(arm); }
  for (const s of [-0.5, 0.5]) { const cu = box(0.9, 0.12, 0.66, shade(color, 0.08)); at(cu, s, 0.42, 0.08); g.add(cu); }
  return g;
}

// TV with a flickering screen: returns {group, update(t, on)}.
export function tv() {
  const g = new THREE.Group();
  const stand = box(1.4, 0.5, 0.45, toon('#7a5236', {paint: {planks: 3, seed: 92}})); g.add(stand);
  const set = box(1.1, 0.68, 0.12, '#2b2b33'); at(set, 0, 0.58, 0); g.add(set);
  const c = canvas(128, 96), x = c.getContext('2d'); const tex = texFrom(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.58), new THREE.MeshBasicMaterial({map: tex})); scr.position.set(0, 0.92, 0.065); g.add(scr);
  let last = -1;
  return {group: g, update(t) {
    const f = Math.floor(t * 12); if (f === last) return; last = f; const r = rng(f + 1);
    for (let i = 0; i < 96; i += 4) for (let j = 0; j < 128; j += 4) { const v = 120 + Math.floor(r() * 120); x.fillStyle = `rgb(${v - 20},${v},${v + 30})`; x.fillRect(j, i, 4, 4); }
    tex.needsUpdate = true;
  }};
}

export function goalPost() {
  const g = new THREE.Group(); const y = '#f2d24a';
  g.add(cyl(0.12, 0.14, 3.0, y));
  const cross = cyl(0.08, 0.08, 5.6, y, {center: true}); at(cross, 0, 3.0, 0, 0, 0, Math.PI / 2); g.add(cross);
  for (const s of [-1, 1]) { const up = cyl(0.07, 0.07, 4.2, y); at(up, s * 2.8, 3.0, 0); g.add(up); }
  return g;
}

export function footballBall() {
  const g = new THREE.Group();
  g.add(ball(0.11, '#8a4a2a', {sx: 1, sy: 1, sz: 1.65, hull: 0.012}));
  const lace = box(0.012, 0.012, 0.12, '#f6f1e6', {center: true, hull: 0}); at(lace, 0, 0.11, 0); g.add(lace);
  return g;
}

export function bleachers(w = 10, rows = 4) {
  const g = new THREE.Group();
  for (let i = 0; i < rows; i++) { const s = box(w, 0.45, 0.8, toon(i % 2 ? '#8a9aa8' : '#9aaab8', {paint: {seed: 93 + i}})); at(s, 0, 0, -i * 0.8); s.scale.y = 1 + i; g.add(s); }
  return g;
}

// Floating "Z" letters / big glyphs as camera-facing sprites.
export function glyph(text, size = 0.3, color = '#fff3df') {
  const c = canvas(256, 256), x = c.getContext('2d');
  x.font = '900 200px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 28; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText(text, 128, 138); x.fillStyle = color; x.fillText(text, 128, 138);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: texFrom(c), transparent: true, depthWrite: false}));
  s.scale.set(size, size, 1);
  return s;
}

// ================= Earth-stops-spinning story props =================
// Painted Earth globe. Returns {group, spin (rotating part), setStop(u)}: u 0 = today's Earth, 1 = stopped Earth
// (oceans pooled at both poles, one giant continent around the equator). Equirectangular canvas texture.
export function globe(R = 3, o = {}) {
  const g = new THREE.Group();
  const W = 1024, H = 512;
  const c = canvas(W, H), x = c.getContext('2d'); const tex = texFrom(c);
  const r0 = rng(o.seed || 41);
  // continent blobs (lon, lat, size) roughly Earth-like
  const land = [[-100, 45, 70], [-60, -15, 55], [15, 50, 55], [20, 5, 60], [90, 45, 80], [130, -25, 40], [-40, 72, 28]];
  const blobs = [];
  for (const [lo, la, s] of land) for (let i = 0; i < 9; i++) blobs.push([lo + (r0() - 0.5) * s, la + (r0() - 0.5) * s * 0.55, s * (0.18 + r0() * 0.22)]);
  const P = (lo, la) => [(lo + 180) / 360 * W, (90 - la) / 180 * H];
  let last = -1;
  function draw(u) {
    const q = Math.round(u * 24) / 24; if (q === last) return; last = q;
    x.fillStyle = '#4f8fc8'; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(240,248,255,0.25)'; x.lineWidth = 3;
    for (let i = 0; i < 70; i++) { const px = (i * 137) % W, py = (i * 71) % H; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 14, py - 5, px + 28, py); x.stroke(); }
    x.globalAlpha = 1 - q;
    for (const [lo, la, s] of blobs) {
      const [px, py] = P(lo, la); x.fillStyle = Math.abs(la) > 30 && lo > 60 ? '#a8b86a' : (la < 25 && la > -25 && lo > -20 && lo < 60 ? '#d8b878' : '#7fae5a');
      x.beginPath(); x.ellipse(px, py, s / 360 * W, s / 180 * H * 0.8, 0, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
    // polar ice
    x.fillStyle = '#f4f8fb'; x.fillRect(0, 0, W, H * 0.045); x.fillRect(0, H * 0.955, W, H * 0.045);
    if (q > 0) {
      // stopped Earth: land band around the equator with wobbly coasts, oceans at the poles
      const band = q * 0.2 * H;
      x.fillStyle = '#c9a86a'; x.beginPath(); x.moveTo(0, H / 2 - band);
      for (let i = 0; i <= 64; i++) x.lineTo(i / 64 * W, H / 2 - band + Math.sin(i * 1.7) * 10 * q);
      for (let i = 64; i >= 0; i--) x.lineTo(i / 64 * W, H / 2 + band + Math.sin(i * 2.3) * 10 * q);
      x.fill();
      x.fillStyle = '#7fae5a'; x.globalAlpha = q;
      for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse((i * 97) % W, H / 2 + Math.sin(i * 1.9) * band * 0.6, 40, 16, 0, 0, 7); x.fill(); }
      x.globalAlpha = 1;
    }
    tex.needsUpdate = true;
  }
  draw(0);
  const spin = new THREE.Group(); g.add(spin);
  const body = ink(new THREE.SphereGeometry(R, 64, 40), toon(tex), {hull: 0.05, edges: false});
  body.traverse((m) => { m.castShadow = false; }); spin.add(body);
  // thin cloud shell
  const clouds = new THREE.Group(); spin.add(clouds);
  for (let i = 0; i < 9; i++) {
    const a = r0() * 6.28, la = (r0() - 0.5) * 1.3;
    const cl = ball(0.35 + r0() * 0.3, '#ffffff', {sy: 0.35, hull: 0.01, seg: 10});
    cl.position.set(Math.cos(la) * Math.cos(a) * (R + 0.08), Math.sin(la) * (R + 0.08), Math.cos(la) * Math.sin(a) * (R + 0.08));
    cl.lookAt(0, 0, 0); cl.rotateX(Math.PI / 2); cl.traverse((m) => { m.castShadow = false; }); clouds.add(cl);
  }
  return {group: g, spin, clouds, setStop: draw};
}

// Starfield on a sphere around a point (space background).
export function stars(n = 500, r = 70, seed = 9) {
  const rr = rng(seed); const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = rr() * 6.28, z = rr() * 2 - 1, s = Math.sqrt(1 - z * z); pos.set([Math.cos(a) * s * r, z * r, Math.sin(a) * s * r], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({color: '#fff6dc', size: 2.2, sizeAttenuation: false, fog: false}));
  p.frustumCulled = false; return p;
}

// Glowing sun ball with halo (place far away).
export function sunBall(r = 3, color = '#ffd760') {
  const g = new THREE.Group();
  const c = canvas(256, 256), x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,240,180,0.9)'); gr.addColorStop(0.35, 'rgba(255,210,110,0.4)'); gr.addColorStop(1, 'rgba(255,200,100,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map: texFrom(c), transparent: true, depthWrite: false, fog: false})); halo.scale.setScalar(r * 5); g.add(halo);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshBasicMaterial({color, fog: false})));
  return g;
}

export function cactus(h = 1.6) {
  const g = new THREE.Group(); const m = '#6f9a4f';
  const t = cyl(0.18, 0.2, h, toon(m, {paint: {seed: 66, stains: 4}})); g.add(t);
  const cap = ball(0.18, m); at(cap, 0, h, 0); g.add(cap);
  for (const s of [-1, 1]) {
    const a = cyl(0.11, 0.12, 0.45, m); at(a, s * 0.3, h * 0.45, 0); g.add(a);
    const j = box(0.32, 0.18, 0.18, m, {center: true}); at(j, s * 0.16, h * 0.45, 0); g.add(j);
    const k = ball(0.11, m); at(k, s * 0.3, h * 0.45 + 0.45, 0); g.add(k);
  }
  return g;
}

export function iceBlock(w = 0.9, h = 0.7, d = 0.8) {
  return box(w, h, d, new THREE.MeshToonMaterial({color: '#cfeaf6', gradientMap: gradientMap(), transparent: true, opacity: 0.42, depthWrite: false}), {hull: 0.02, edges: true});
}

export function telescope() {
  const g = new THREE.Group();
  for (const a of [0, 2.1, 4.2]) { const l = cyl(0.025, 0.03, 1.2, '#5a3a2a'); at(l, Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25, 0, Math.cos(a) * 0.22, -Math.sin(a) * 0.22); g.add(l); }
  const tube = cyl(0.09, 0.13, 1.1, '#c9a462', {center: true}); at(tube, 0, 1.25, 0, 0, 0, -1.0); g.add(tube);
  const lens = cyl(0.14, 0.14, 0.08, '#3a3a40', {center: true}); lens.position.set(0.47, 1.55, 0); lens.rotation.z = -1.0; g.add(lens);
  return g;
}

// ================= Brain-energy story props =================
// Brain mascot: two wrinkled pink hemispheres with a cartoon face. Returns {group, setFace(kind)} kind: 'sly'|'happy'|'shock'|'sleep'.
export function brainMascot(o = {}) {
  const g = new THREE.Group();
  const c = canvas(512, 256), x = c.getContext('2d');
  x.fillStyle = o.color || '#f2a3b3'; x.fillRect(0, 0, 512, 256);
  x.strokeStyle = 'rgba(150,60,90,0.65)'; x.lineWidth = 7; x.lineCap = 'round';
  const r = rng(o.seed || 23);
  for (let i = 0; i < 34; i++) { let px = r() * 512, py = r() * 256; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.3) * 40; py += (r() - 0.5) * 34; x.quadraticCurveTo(px - 10, py + 12, px, py); } x.stroke(); }
  const tex = texFrom(c);
  for (const s of [-1, 1]) {
    const h = ink(new THREE.SphereGeometry(0.5, 32, 22), toon(tex), {hull: 0.025, edges: false});
    h.scale.set(0.58, 0.72, 0.95); h.position.set(s * 0.27, 0, 0); h.traverse((m) => { m.castShadow = true; }); g.add(h);
  }
  const stem = cyl(0.09, 0.12, 0.3, '#e88aa0'); at(stem, 0.05, -0.62, -0.1, 0, 0.3); g.add(stem);
  // face decal
  const faces = {};
  const mk = (kind) => {
    const fc = canvas(256, 192), f = fc.getContext('2d'); f.lineCap = 'round'; f.lineJoin = 'round'; f.strokeStyle = INK;
    for (const s of [-1, 1]) {
      const ex = 128 + s * 46, ey = 70;
      if (kind === 'sleep') { f.lineWidth = 9; f.beginPath(); f.arc(ex, ey, 20, 0.15 * Math.PI, 0.85 * Math.PI); f.stroke(); continue; }
      f.fillStyle = '#fff'; f.lineWidth = 8; f.beginPath(); f.ellipse(ex, ey, kind === 'shock' ? 30 : 26, kind === 'shock' ? 34 : 30, 0, 0, 7); f.fill(); f.stroke();
      f.fillStyle = INK; f.beginPath(); f.arc(ex + (kind === 'sly' ? 8 : 0), ey + 4, kind === 'shock' ? 8 : 12, 0, 7); f.fill();
      if (kind === 'sly') { f.fillStyle = o.color || '#f2a3b3'; f.fillRect(ex - 32, ey - 38, 64, 30); f.lineWidth = 8; f.beginPath(); f.moveTo(ex - 30, ey - 8 + s * 6); f.lineTo(ex + 30, ey - 8 - s * 6); f.stroke(); }
    }
    f.lineWidth = 8;
    if (kind === 'sly') { f.beginPath(); f.moveTo(86, 140); f.quadraticCurveTo(140, 168, 178, 128); f.stroke(); }
    else if (kind === 'happy') { f.fillStyle = '#5a2328'; f.beginPath(); f.moveTo(88, 128); f.quadraticCurveTo(128, 186, 168, 128); f.closePath(); f.fill(); f.stroke(); f.fillStyle = '#fffdf6'; f.fillRect(96, 128, 64, 12); }
    else if (kind === 'shock') { f.fillStyle = '#5a2328'; f.beginPath(); f.ellipse(128, 145, 18, 24, 0, 0, 7); f.fill(); f.stroke(); }
    else { f.beginPath(); f.moveTo(110, 145); f.lineTo(146, 145); f.stroke(); }
    return texFrom(fc);
  };
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshBasicMaterial({transparent: true, depthWrite: false}));
  face.position.set(0, -0.02, 0.5); g.add(face);
  const setFace = (k) => { if (!faces[k]) faces[k] = mk(k); face.material.map = faces[k]; face.material.needsUpdate = true; };
  setFace('sly');
  return {group: g, setFace};
}

// Pie chart on a standing board: draw(slices, u) with slices [{frac, color, label}], u = reveal 0..1 of the highlighted (first) slice.
export function pieChart(R = 0.9, o = {}) {
  const g = new THREE.Group();
  const W = 512, c = canvas(W, W), x = c.getContext('2d'); const tex = texFrom(c);
  let key = '';
  function draw(slices, u = 1) {
    const k = JSON.stringify(slices) + Math.round(u * 30); if (k === key) return; key = k;
    x.clearRect(0, 0, W, W); const cx = W / 2, cy = W / 2, rr = W * 0.46;
    let a = -Math.PI / 2; const n = slices.length;
    slices.forEach((sl, i) => {
      let span = sl.frac * Math.PI * 2;
      if (i === 0) span *= u; if (i === n - 1) span += slices[0].frac * Math.PI * 2 * (1 - u);
      if (span <= 0.0001) return;
      x.fillStyle = sl.color; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, rr, a, a + span); x.closePath(); x.fill();
      x.strokeStyle = INK; x.lineWidth = 10; x.stroke();
      if (sl.label && span > 0.35) {
        const m = a + span / 2; x.fillStyle = sl.fg || '#fffdf6'; x.font = `900 ${sl.size || 64}px "Inter Display"`; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.lineWidth = 12; x.strokeStyle = INK; x.strokeText(sl.label, cx + Math.cos(m) * rr * 0.58, cy + Math.sin(m) * rr * 0.58); x.fillText(sl.label, cx + Math.cos(m) * rr * 0.58, cy + Math.sin(m) * rr * 0.58);
      }
      a += span;
    });
    x.strokeStyle = INK; x.lineWidth = 14; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.stroke();
    tex.needsUpdate = true;
  }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({map: tex, transparent: true}));
  disc.position.z = 0.04; g.add(disc);
  const back = cyl(R + 0.05, R + 0.05, 0.06, o.rim || '#f3e7d3', {center: true, hull: 0.015}); back.rotation.x = Math.PI / 2; g.add(back);
  return {group: g, draw};
}

// Light bulb with a screw base: returns {group, set(on 0..1)}.
export function bulb(s = 1) {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshBasicMaterial({color: '#fff6c8', transparent: true, opacity: 0.55});
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.28 * s, 24, 18), glassMat); glass.position.y = 0.42 * s; g.add(glass);
  const hullB = new THREE.Mesh(new THREE.SphereGeometry(0.29 * s, 24, 18), new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide})); hullB.position.y = 0.42 * s; g.add(hullB);
  const neck = cyl(0.12 * s, 0.13 * s, 0.22 * s, '#b8bcc4'); at(neck, 0, 0.0, 0); g.add(neck);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13 * s, 0.015 * s, 6, 20), toon('#8a8e96')); r.rotation.x = Math.PI / 2; r.position.y = 0.05 * s + i * 0.06 * s; g.add(r); }
  const fil = new THREE.Mesh(new THREE.TorusGeometry(0.07 * s, 0.012 * s, 6, 16, Math.PI), new THREE.MeshBasicMaterial({color: '#6a4a2a'})); fil.position.y = 0.42 * s; g.add(fil);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex(), transparent: true, depthWrite: false, opacity: 0, color: '#ffe08a'})); halo.scale.setScalar(1.6 * s); halo.position.y = 0.42 * s; g.add(halo);
  const light = new THREE.PointLight('#ffd98a', 0, 7, 1.6); light.position.y = 0.45 * s; g.add(light);
  return {group: g, set(on) { glassMat.color.set(on > 0.5 ? '#fff3a0' : '#e8eef2'); glassMat.opacity = 0.5 + on * 0.45; fil.material.color.set(on > 0.5 ? '#fffbe0' : '#6a4a2a'); halo.material.opacity = on * 0.9; light.intensity = on * 4; }};
}
let _glow;
function glowTex() {
  if (_glow) return _glow;
  const c = canvas(128, 128), x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  _glow = texFrom(c); return _glow;
}
export function glowSprite(color = '#ffe08a', size = 0.3) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); s.scale.setScalar(size); return s;
}

// Bathroom scale with a dial; returns {group, set(kg)}.
export function bathScale(label = 'KG') {
  const g = new THREE.Group();
  const base = box(0.62, 0.1, 0.62, '#eef0ee'); g.add(base);
  const top = box(0.56, 0.02, 0.56, '#c9ccd0', {hull: 0.006}); at(top, 0, 0.1, 0); g.add(top);
  const c = canvas(256, 128), x = c.getContext('2d'); const tex = texFrom(c);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({map: tex})); face.rotation.x = -Math.PI / 2.6; face.position.set(0, 0.13, 0.22); g.add(face);
  let last = null;
  return {group: g, set(v) { const t = Math.round(v * 10) / 10; if (t === last) return; last = t; x.fillStyle = '#1f2a28'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#7dff9a'; x.font = '900 70px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${t.toFixed(1)} ${label}`, 128, 66); tex.needsUpdate = true; }};
}

// Toy block with a letter.
export function toyBlock(letter, color, s = 0.32) {
  const c = canvas(128, 128), x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 128, 128); x.strokeStyle = INK; x.lineWidth = 10; x.strokeRect(8, 8, 112, 112);
  x.fillStyle = '#fffdf6'; x.font = '900 84px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(letter, 64, 70);
  return box(s, s, s, toon(texFrom(c)), {hull: 0.012});
}

export function lungs() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const l = ball(0.22, '#f0909a', {sy: 1.4, sz: 0.7}); at(l, s * 0.2, 0, 0); g.add(l); }
  const tr = cyl(0.04, 0.05, 0.3, '#e8c8c0'); at(tr, 0, 0.18, 0); g.add(tr);
  return g;
}
export function eyeball() {
  const g = new THREE.Group(); g.add(ball(0.2, '#fbf8f2'));
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), new THREE.MeshBasicMaterial({color: '#4f7fa6'})); iris.position.z = 0.201; g.add(iris);
  const pup = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), new THREE.MeshBasicMaterial({color: INK})); pup.position.z = 0.203; g.add(pup);
  return g;
}
export function plate() {
  const g = new THREE.Group(); const p = cyl(0.2, 0.16, 0.03, '#fbf8f2', {hull: 0.008}); g.add(p);
  const rice = ball(0.1, '#fbf6ea', {sy: 0.5}); at(rice, -0.05, 0.03, 0); g.add(rice);
  const egg = cyl(0.06, 0.06, 0.02, '#f2d24a'); at(egg, 0.07, 0.03, 0.02); g.add(egg);
  const veg = ball(0.05, '#6f9a4f'); at(veg, 0.05, 0.05, -0.07); g.add(veg);
  return g;
}
export function waterGlass() {
  const g = new THREE.Group();
  const gl = cyl(0.06, 0.05, 0.16, new THREE.MeshBasicMaterial({color: '#dff2fb', transparent: true, opacity: 0.6}), {hull: 0.006}); g.add(gl);
  const w = cyl(0.052, 0.045, 0.1, '#8fd0ef', {hull: 0}); at(w, 0, 0.01, 0); g.add(w);
  return g;
}
export function bookStack(n = 4, seed = 3) {
  const g = new THREE.Group(); const r = rng(seed); let y = 0;
  for (let i = 0; i < n; i++) { const h = 0.05 + r() * 0.03; const b = box(0.32 + r() * 0.06, h, 0.24, ['#c75b5b', '#4f7fa6', '#e8c35a', '#5a9a8a', '#9a6fb0'][i % 5], {hull: 0.008}); at(b, (r() - 0.5) * 0.04, y, 0, (r() - 0.5) * 0.3); g.add(b); y += h; }
  return g;
}

// ---------- money printing story props ----------
// Banknote texture: our own design (not a real note) with a big value and a small caption.
export function noteTex(value = '100', o = {}) {
  const {color = '#7fb36a', dark = '#3f6a3a', sub = '', seed = 3} = o;
  const c = canvas(512, 256), x = c.getContext('2d'); const r = rng(seed);
  x.fillStyle = color; x.fillRect(0, 0, 512, 256);
  x.strokeStyle = INK; x.lineWidth = 12; x.strokeRect(0, 0, 512, 256);
  x.strokeStyle = dark; x.lineWidth = 10; x.strokeRect(20, 20, 472, 216);
  x.lineWidth = 2; for (let i = 0; i < 26; i++) { x.globalAlpha = 0.25; x.beginPath(); x.arc(256, 128, 30 + i * 9, 0, 7); x.stroke(); } x.globalAlpha = 1;
  x.fillStyle = shade(color, 0.25); x.beginPath(); x.ellipse(110, 128, 62, 78, 0, 0, 7); x.fill();
  x.strokeStyle = dark; x.lineWidth = 5; x.stroke();
  // crown emblem in the oval
  x.fillStyle = '#e8c04a'; x.beginPath(); x.moveTo(72, 150); x.lineTo(72, 100); x.lineTo(92, 122); x.lineTo(110, 92); x.lineTo(128, 122); x.lineTo(148, 100); x.lineTo(148, 150); x.closePath(); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke();
  x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle';
  const big = value.length > 6 ? 46 : value.length > 4 ? 62 : 92;
  x.font = `900 ${big}px "Inter Display"`; x.fillText(value, 345, sub ? 110 : 128);
  if (sub) { x.font = '900 34px "Inter Display"'; x.fillText(sub, 345, 178); }
  x.font = '900 30px "Inter Display"'; x.fillText(value.length > 4 ? '' : value, 455, 50);
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(40,30,20,${0.03 + r() * 0.05})`; x.beginPath(); x.arc(r() * 512, r() * 256, 4 + r() * 14, 0, 7); x.fill(); }
  return texFrom(c);
}
export function banknote(value = '100', o = {}) {
  const w = o.w || 0.32, h = w / 2;
  const tex = o.tex || noteTex(value, o);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: tex, side: THREE.DoubleSide}));
  const g = new THREE.Group(); g.add(m);
  return g;
}
// A stack (brick) of notes.
export function noteStack(n = 6, o = {}) {
  const g = new THREE.Group(); const tex = noteTex(o.value || '100', o);
  const side = toon(o.color || '#7fb36a', {wear: false}); const top = toon(tex);
  const w = o.w || 0.34, d = w / 2;
  const geo = new THREE.BoxGeometry(w, 0.022, d); geo.translate(0, 0.011, 0);
  for (let i = 0; i < n; i++) { const b = ink(geo, [side, side, top, side, side, side], {hull: 0.008}); at(b, (i % 2) * 0.012, i * 0.024, 0, (i % 3 - 1) * 0.06); g.add(b); }
  return g;
}
// Money printing press: a chunky machine with rollers, a lever, a chute and a glowing lamp.
export function printingPress(label = 'MONEY', o = {}) {
  const g = new THREE.Group(); const col = o.color || '#5a6a7a';
  const body = box(1.7, 1.25, 1.1, toon(col, {paint: {seed: 61, stains: 14, chips: 10}})); g.add(body);
  const top = box(1.9, 0.18, 1.25, toon(shade(col, -0.2))); at(top, 0, 1.25, 0); g.add(top);
  for (const z of [-0.22, 0.22]) { const rl = cyl(0.16, 0.16, 1.5, '#b8b0a0'); rl.rotation.z = Math.PI / 2; at(rl, 0.75, 1.62, z); g.add(rl); }
  const chute = box(0.9, 0.06, 0.7, toon('#3a3a42')); at(chute, 0, 0.55, 0.75, 0, 0.35); g.add(chute);
  const s = sign(label, 1.2, 0.36, {bg: '#e8c04a', frame: '#8a6a2a'}); at(s, 0, 0.92, 0.56); g.add(s);
  const gear = cyl(0.3, 0.3, 0.1, '#c9a462'); gear.rotation.x = Math.PI / 2; at(gear, -0.6, 0.95, 0.58); g.add(gear);
  const leverBase = box(0.16, 0.2, 0.16, '#3a3a42'); at(leverBase, 0.98, 0.9, 0.2); g.add(leverBase);
  const lever = new THREE.Group(); at(lever, 0.98, 1.05, 0.2); g.add(lever);
  const stick = cyl(0.035, 0.035, 0.55, '#3a3a42'); lever.add(stick);
  const knob = ball(0.08, '#d8413a'); at(knob, 0, 0.58, 0); lever.add(knob);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({color: '#6fd06a'})); at(lamp, 0.55, 1.42, 0.62); g.add(lamp);
  return {group: g, lever, gear, lamp};
}
// Throne: high-backed gold chair with a red cushion.
export function throne() {
  const g = new THREE.Group();
  const seat = box(1.0, 0.55, 0.8, toon('#d8a83a', {paint: {seed: 71}})); g.add(seat);
  const cush = box(0.86, 0.12, 0.7, toon('#b8323a')); at(cush, 0, 0.55, 0.02); g.add(cush);
  const back = box(1.0, 1.7, 0.18, toon('#d8a83a', {paint: {seed: 72}})); at(back, 0, 0.55, -0.35); g.add(back);
  const pad = box(0.7, 1.2, 0.06, toon('#b8323a')); at(pad, 0, 0.85, -0.24); g.add(pad);
  for (const s of [-1, 1]) { const k = ball(0.12, '#e8c04a'); at(k, s * 0.44, 2.35, -0.35); g.add(k); const arm = box(0.14, 0.28, 0.8, toon('#c9982f')); at(arm, s * 0.46, 0.55, 0); g.add(arm); }
  const crest = cone(0.2, 0.32, '#e8c04a'); at(crest, 0, 2.25, -0.35); g.add(crest);
  return g;
}
// Bread loaf.
export function loaf(s = 1) {
  const g = new THREE.Group();
  const b = ball(0.16 * s, toon('#d89a4a', {paint: {seed: 81, stains: 6}}), {sx: 1.6, sy: 0.75, sz: 1, hull: 0.012}); at(b, 0, 0.1 * s, 0); g.add(b);
  for (let i = -1; i <= 1; i++) { const c = box(0.03 * s, 0.012, 0.2 * s, '#f3d9a0', {hull: 0}); at(c, i * 0.09 * s, 0.2 * s, 0, 0.5); g.add(c); }
  return g;
}
// Wheelbarrow.
export function wheelbarrow(color = '#6a8aa8') {
  const g = new THREE.Group();
  const tub = box(0.9, 0.35, 0.6, toon(color, {paint: {seed: 91, chips: 8}})); at(tub, 0, 0.32, 0); g.add(tub);
  const wh = cyl(0.2, 0.2, 0.08, '#3a3a42'); wh.rotation.z = Math.PI / 2; at(wh, 0, 0.2, 0.45); wh.rotation.set(0, 0, Math.PI / 2); at(wh, 0.55, 0.2, 0); g.add(wh);
  for (const z of [-0.22, 0.22]) { const h = cyl(0.025, 0.025, 0.9, '#7a5236'); h.rotation.z = Math.PI / 2 - 0.25; at(h, -0.75, 0.55, z); g.add(h); const lg = cyl(0.025, 0.025, 0.3, '#7a5236'); at(lg, -0.3, 0, z); g.add(lg); }
  return g;
}
// Picture frame for a collector's note.
export function noteFrame(value, o = {}) {
  const g = new THREE.Group(); const w = o.w || 1.3, h = w / 2;
  const fr = box(w + 0.2, h + 0.2, 0.06, toon('#c9982f', {paint: {seed: 93}}), {center: true}); g.add(fr);
  const n = banknote(value, {...o, w}); n.position.z = 0.035; g.add(n);
  return g;
}

// ---------- living-to-500 story props ----------
// Birthday cake with a number plaque and candles; returns {group, flames}.
export function cake(label = '250', o = {}) {
  const g = new THREE.Group(); const flames = [];
  const t1 = cyl(0.42, 0.42, 0.28, toon(o.color || '#f3c8d8', {wear: false}), {hull: 0.012, seg: 32}); g.add(t1);
  const ic1 = cyl(0.44, 0.44, 0.05, toon('#fff3df', {wear: false}), {hull: 0.01, seg: 32}); at(ic1, 0, 0.26, 0); g.add(ic1);
  const t2 = cyl(0.3, 0.3, 0.24, toon(o.color2 || '#c97aa8', {wear: false}), {hull: 0.012, seg: 32}); at(t2, 0, 0.3, 0); g.add(t2);
  const ic2 = cyl(0.32, 0.32, 0.05, toon('#fff3df', {wear: false}), {hull: 0.01, seg: 32}); at(ic2, 0, 0.52, 0); g.add(ic2);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, x = Math.cos(a) * 0.2, z = Math.sin(a) * 0.2;
    const c = cyl(0.018, 0.018, 0.14, ['#4f8fc8', '#f2d24a', '#7fa35a'][i % 3], {hull: 0.006}); at(c, x, 0.56, z); g.add(c);
    const f = ball(0.03, new THREE.MeshBasicMaterial({color: '#ffcf5a'}), {sy: 1.6, hull: 0}); at(f, x, 0.74, z); g.add(f); flames.push(f);
  }
  const pl = sign(label, 0.42, 0.2, {bg: '#fff3df', frame: '#c97aa8'}); at(pl, 0, 0.06, 0.43); g.add(pl);
  return {group: g, flames};
}

// Wall progress bar board: label, bar filled to `frac`, percentage. set(frac) redraws.
export function lifeBar(label, w = 1.6, h = 0.55) {
  const c = canvas(1024, Math.round(1024 * h / w)), x = c.getContext('2d'); const tex = texFrom(c); const H = c.height;
  let last = -1;
  const set = (f) => {
    const q = Math.round(f * 100); if (q === last) return; last = q;
    x.fillStyle = '#fff3df'; x.fillRect(0, 0, 1024, H); x.strokeStyle = INK; x.lineWidth = 18; x.strokeRect(12, 12, 1000, H - 24);
    x.font = '900 110px "Inter Display"'; x.fillStyle = INK; x.textBaseline = 'middle'; x.fillText(label, 50, H * 0.3);
    x.textAlign = 'right'; x.fillText(q + '%', 975, H * 0.3); x.textAlign = 'left';
    x.fillStyle = '#e7dcc8'; x.fillRect(50, H * 0.55, 925, H * 0.3);
    x.fillStyle = q < 30 ? '#d8413a' : '#7fc06a'; x.fillRect(50, H * 0.55, 925 * q / 100, H * 0.3);
    x.lineWidth = 12; x.strokeRect(50, H * 0.55, 925, H * 0.3); tex.needsUpdate = true;
  };
  set(0.5);
  const g = new THREE.Group(); const back = box(w + 0.06, h + 0.06, 0.05, '#7a5236', {center: true}); g.add(back);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: tex})); face.position.z = 0.03; g.add(face);
  return {group: g, set};
}

// A book standing upright, very thick (the thesis). Spine faces +z with the title.
export function bigBook(label, w = 0.9, h = 1.9, d = 1.5, color = '#3f5f8a') {
  const g = new THREE.Group();
  const pages = box(w * 0.94, h * 0.97, d * 0.96, toon('#f6efdf', {paint: {stripes: {n: 40, color: '#e2d6bd'}, seed: 91}})); at(pages, 0.02, h * 0.015, 0); g.add(pages);
  for (const s of [-1, 1]) { const cv = box(0.05, h, d, color); at(cv, s * w / 2, 0, 0); g.add(cv); }
  const sp = box(w, h, 0.08, color); at(sp, 0, 0, d / 2); g.add(sp);
  const t = sign(label, w * 0.8, 0.32, {bg: '#e8c35a', frame: '#8a6a2a'}); at(t, 0, h * 0.72, d / 2 + 0.06); g.add(t);
  for (const y of [0.2, 0.9]) { const b = box(w + 0.01, 0.05, 0.02, '#e8c35a', {hull: 0}); at(b, 0, h * y, d / 2 + 0.045); g.add(b); }
  return g;
}

// Wardrobe with two doors and knobs.
export function wardrobe(color = '#9a6a4a', w = 1.0, h = 1.9, d = 0.6) {
  const g = new THREE.Group();
  g.add(box(w, h, d, toon(color, {paint: {planks: 3, seed: 92}})));
  for (const s of [-1, 1]) {
    const door = box(w / 2 - 0.06, h - 0.2, 0.03, toon(color, {paint: {seed: 93 + s}})); at(door, s * w / 4, 0.12, d / 2 + 0.01); g.add(door);
    const k = ball(0.035, '#e8c35a'); at(k, s * 0.06, h * 0.52, d / 2 + 0.05); g.add(k);
  }
  const top = box(w + 0.08, 0.08, d + 0.06, color); at(top, 0, h, 0); g.add(top);
  return g;
}

// Time clock on a post (clock-in machine): returns {group, card}.
export function timeClock(label) {
  const g = new THREE.Group();
  const post = cyl(0.04, 0.06, 1.1, '#5a5a62'); g.add(post);
  const bx = box(0.5, 0.55, 0.3, '#c9ccd2'); at(bx, 0, 1.1, 0); g.add(bx);
  const clk = wallClock(0.15, {rim: '#5a5a62'}); at(clk.group, 0, 1.47, 0.16); clk.set(9, 20); g.add(clk.group);
  const s = sign(label, 0.42, 0.13, {bg: '#d8413a', fg: '#fff3df', frame: '#8a2a2a'}); at(s, 0, 1.22, 0.16); g.add(s);
  const card = box(0.12, 0.18, 0.01, '#fff3df', {hull: 0.004}); at(card, 0.1, 1.68, 0.05); g.add(card);
  return {group: g, card, clock: clk};
}

// Tray of fried snacks.
export function snackTray(n = 7, seed = 5) {
  const g = new THREE.Group(); const r = rng(seed);
  const tray = cyl(0.36, 0.32, 0.04, '#c9ccd2', {hull: 0.008, seg: 24}); g.add(tray);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, rr = r() * 0.22;
    const p = ball(0.07 + r() * 0.02, toon(['#d9a04a', '#c98a3a', '#e3b25a'][i % 3], {paint: {grain: 120, seed: 50 + i}}), {sx: 1.5, sy: 0.6, hull: 0.008});
    at(p, Math.cos(a) * rr, 0.06 + (i % 3) * 0.03, Math.sin(a) * rr, r() * 3); g.add(p);
  }
  return g;
}

// Tiny simple person (for crowds on the globe): body + head, coloured.
export function tinyPerson(color = '#4f8fc8', s = 0.12) {
  const g = new THREE.Group();
  const b = cyl(s * 0.35, s * 0.45, s * 1.1, color, {hull: 0.006, seg: 10}); g.add(b);
  const h = ball(s * 0.32, '#f5dcc6', {hull: 0.006, seg: 10}); at(h, 0, s * 1.4, 0); g.add(h);
  return g;
}

// ================= Knocker-upper story props =================
// Two-storey brick terraced house. Front face at z=0; upper windows centred at y = h1 + 1.1 + 0.425, x = ±w/4.
// Returns {group, upper: [[x, y], ...], lit: [planes]} — lit planes sit just behind the upper window openings.
export function terrace(w = 3.2, o = {}) {
  const g = new THREE.Group(); const h1 = 2.6, h2 = 2.4;
  const col = o.color || '#b5654a';
  const low = facade(w, h1, {color: col, windows: 2, doorX: o.doorX ?? w / 4, seed: o.seed || 1, trim: o.trim || '#e8dcc0', shutter: o.shutter || '#3f5a4a', doorColor: o.door || '#3a4a5a'});
  g.add(low);
  const up = facade(w, h2, {color: col, windows: 2, door: false, bars: false, seed: (o.seed || 1) + 7, trim: o.trim || '#e8dcc0', shutter: o.shutter || '#3f5a4a'});
  up.position.y = h1; g.add(up);
  const body = box(w, h1 + h2, 3, toon(col, {paint: {bricks: true, seed: o.seed || 1}})); at(body, 0, 0, -0.85 - 1.5); g.add(body);
  const roof = gableRoof(w, 3.3, 1.2, o.roof || '#5a4a52'); at(roof, 0, h1 + h2 + 0.18, -1.6); g.add(roof);
  const ch = box(0.45, 1.1, 0.45, '#8a4a3a'); at(ch, w / 3, h1 + h2 + 0.4, -1.4); g.add(ch);
  const pot = cyl(0.09, 0.09, 0.25, '#6a3a2a'); at(pot, w / 3, h1 + h2 + 1.5, -1.4); g.add(pot);
  const lit = [], upper = [];
  for (const sx of [-1, 1]) {
    const x = sx * w / 4, y = h1 + 1.1 + 0.425;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.95), new THREE.MeshBasicMaterial({color: '#2a2436'}));
    p.position.set(x, y, -0.7); g.add(p); lit.push(p); upper.push([x, y]);
  }
  return {group: g, upper, lit, h1};
}

// Brick mill with tall chimneys, big windows and a gate. Front face at z=0.
export function factory(w = 9, h = 5, o = {}) {
  const g = new THREE.Group();
  const f = facade(w, h, {color: o.color || '#a85a44', windows: 5, doorX: 0, seed: 77, trim: '#d8ccb0', shutter: '#4a4a52', doorColor: '#4a3a32'});
  g.add(f);
  const up = facade(w, 2.6, {color: o.color || '#a85a44', windows: 6, door: false, seed: 78, trim: '#d8ccb0', shutter: '#4a4a52'}); up.position.y = h; g.add(up);
  const body = box(w, h + 2.6, 6, toon(o.color || '#a85a44', {paint: {bricks: true, seed: 79}})); at(body, 0, 0, -0.9 - 3); g.add(body);
  const roof = box(w + 0.4, 0.3, 6.4, '#4a4048'); at(roof, 0, h + 2.6, -3.9); g.add(roof);
  const tops = [];
  for (const [x, z, hh] of [[-w / 2 + 1.2, -2.5, 6.5], [w / 2 - 1.6, -4.5, 8]]) {
    const c = cyl(0.55, 0.75, hh, toon('#8a4a3a', {paint: {bricks: true, seed: 80}})); at(c, x, h + 2.6, z); g.add(c);
    const rim = cyl(0.65, 0.65, 0.3, '#5a3a32'); at(rim, x, h + 2.6 + hh - 0.3, z); g.add(rim);
    tops.push([x, h + 2.6 + hh + 0.1, z]);
  }
  return {group: g, tops};
}

// Twin-bell alarm clock. Returns {group, set(h, m), ring(t, amount)}: ring shakes it (amount 0..1).
export function alarmClock(r = 0.16, o = {}) {
  const g = new THREE.Group(); const inner = new THREE.Group(); g.add(inner);
  const wc = wallClock(r, {rim: o.color || '#d8413a'}); wc.group.position.y = r + 0.05; inner.add(wc.group);
  for (const s of [-1, 1]) {
    const b = ball(r * 0.42, toon(o.bell || '#e8c04a', {wear: false}), {sy: 0.8}); at(b, s * r * 0.62, r * 2.0 + 0.05, -0.02); b.rotation.z = -s * 0.5; inner.add(b);
    const leg = cyl(0.012, 0.016, 0.07, INK); at(leg, s * r * 0.6, 0, 0, 0, 0, s * 0.35); inner.add(leg);
  }
  const hm = cyl(0.012, 0.012, r * 0.35, INK); at(hm, 0, r * 2.0 + 0.05, 0); inner.add(hm);
  wc.set(5, 0);
  return {group: g, set: wc.set, ring(t, a) { inner.rotation.z = a * 0.14 * Math.sin(t * 60); inner.position.y = a * 0.01 * Math.abs(Math.sin(t * 45)); }};
}

// ================= "A banknote's day" story props =================
// ATM booth, front at z=0. Returns {group, slot: [x, y, z] (cash slot mouth), screen (mesh, set its map/color)}.
export function atmBooth(label = 'ATM', o = {}) {
  const g = new THREE.Group(); const col = o.color || '#3f6fa8';
  const back = box(1.5, 2.6, 1.0, toon(col, {paint: {seed: 91, stains: 8, chips: 6}})); at(back, 0, 0, -0.55); g.add(back);
  const roof = box(1.7, 0.18, 1.2, toon(shade(col, -0.25))); at(roof, 0, 2.6, -0.5); g.add(roof);
  const s = sign(label, 1.2, 0.36, {bg: o.signBg || '#f2d24a', frame: '#8a6a2a'}); at(s, 0, 2.32, -0.02); g.add(s);
  const panel = box(1.1, 1.3, 0.12, toon('#d8dde4', {paint: {seed: 92, stains: 4}})); at(panel, 0, 0.6, -0.02); g.add(panel);
  const c = canvas(256, 192), x = c.getContext('2d');
  x.fillStyle = '#7fc4e8'; x.fillRect(0, 0, 256, 192); x.fillStyle = '#fff6e0'; x.fillRect(24, 24, 208, 30);
  x.fillStyle = 'rgba(53,31,34,0.4)'; for (let i = 0; i < 3; i++) x.fillRect(40, 80 + i * 30, 120 + i * 20, 14);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.4), new THREE.MeshBasicMaterial({map: texFrom(c)})); screen.position.set(0, 1.55, 0.05); g.add(screen);
  const bezel = box(0.66, 0.5, 0.04, '#2b2b33'); at(bezel, 0, 1.3, 0.02); g.add(bezel);
  const pad = box(0.34, 0.26, 0.08, '#4a4a52'); at(pad, -0.18, 1.0, 0.06, 0, 0.5); g.add(pad);
  for (let i = 0; i < 12; i++) { const k = box(0.06, 0.04, 0.03, i === 11 ? '#6fb06a' : i === 9 ? '#d8413a' : '#e8e8ea', {hull: 0.004}); at(k, -0.28 + (i % 3) * 0.1, 1.04 + Math.floor(i / 3) * 0.05, 0.12 - Math.floor(i / 3) * 0.025, 0, 0.5); g.add(k); }
  const slotBox = box(0.4, 0.09, 0.1, '#5a5a62'); at(slotBox, 0.2, 0.86, 0.06); g.add(slotBox);
  const slit = box(0.32, 0.025, 0.02, '#151518', {hull: 0}); at(slit, 0.2, 0.892, 0.11); g.add(slit);
  const ledge = box(1.0, 0.06, 0.35, toon('#9aa0a8')); at(ledge, 0, 0.7, 0.12); g.add(ledge);
  return {group: g, slot: [0.2, 0.9, 0.12], screen};
}

// Motor scooter facing +x (side view along the street). Rider/seat top at about y 0.78.
export function scooter(color = '#d8413a') {
  const g = new THREE.Group();
  const body = box(1.1, 0.42, 0.42, toon(color, {paint: {seed: 93, stains: 4}})); at(body, -0.1, 0.3, 0); g.add(body);
  const seat = box(0.6, 0.1, 0.36, '#2b2b33'); at(seat, -0.25, 0.72, 0); g.add(seat);
  const front = box(0.22, 0.75, 0.42, toon(color)); at(front, 0.5, 0.2, 0, 0, 0, -0.18); g.add(front);
  const floor = box(0.4, 0.06, 0.4, '#3a3a40'); at(floor, 0.2, 0.25, 0); g.add(floor);
  const stem = cyl(0.03, 0.03, 0.5, '#5a5a62'); at(stem, 0.6, 0.85, 0, 0, 0, -0.18); g.add(stem);
  const bar = cyl(0.025, 0.025, 0.6, '#2b2b33', {center: true}); at(bar, 0.68, 1.3, 0, 0, Math.PI / 2); g.add(bar);
  const lamp = ball(0.09, new THREE.MeshBasicMaterial({color: '#fff3b0'}), {hull: 0.01}); at(lamp, 0.72, 1.18, 0); g.add(lamp);
  for (const x of [-0.5, 0.62]) {
    const w = cyl(0.22, 0.22, 0.14, '#2b2b33', {center: true, seg: 20}); at(w, x, 0.22, 0, 0, Math.PI / 2); g.add(w);
    const hub = cyl(0.1, 0.1, 0.16, '#c9ccd0', {center: true}); at(hub, x, 0.22, 0, 0, Math.PI / 2); g.add(hub);
  }
  return g;
}

// Trendy café counter piece: an espresso machine.
export function espressoMachine() {
  const g = new THREE.Group();
  const b = box(0.7, 0.5, 0.45, toon('#c9ccd0', {wear: false})); g.add(b);
  const top = box(0.74, 0.06, 0.48, '#2b2b33'); at(top, 0, 0.5, 0); g.add(top);
  for (const s of [-0.18, 0.18]) { const pf = cyl(0.05, 0.05, 0.08, '#2b2b33'); at(pf, s, 0.22, 0.25); g.add(pf); const hd = box(0.03, 0.03, 0.16, '#2b2b33'); at(hd, s, 0.24, 0.36); g.add(hd); }
  const gauge = cyl(0.06, 0.06, 0.02, '#fbf6ea', {center: true}); at(gauge, 0, 0.38, 0.23, 0, Math.PI / 2); g.add(gauge);
  return g;
}

// Takeaway iced coffee with a dome lid, whipped cream and a straw.
export function fancyCup(o = {}) {
  const g = new THREE.Group();
  g.add(cyl(0.07, 0.05, 0.2, toon(o.color || '#c9935a', {wear: false}), {hull: 0.008}));
  const band = cyl(0.071, 0.066, 0.06, toon('#f3e7d3', {wear: false}), {hull: 0.004}); at(band, 0, 0.07, 0); g.add(band);
  const cream = ball(0.065, '#fffaf0', {sy: 0.7, hull: 0.008}); at(cream, 0, 0.21, 0); g.add(cream);
  const drizzle = ball(0.03, '#8a5a3a', {sy: 0.6, hull: 0.004}); at(drizzle, 0, 0.255, 0); g.add(drizzle);
  const straw = cyl(0.008, 0.008, 0.22, '#d8413a', {hull: 0.004}); at(straw, 0.02, 0.2, 0, 0, 0, -0.2); g.add(straw);
  return g;
}

// Angkot (Indonesian minibus) facing +x. Returns the group; door side faces +z.
export function minibus(color = '#5aa8a0', label = 'ANGKOT') {
  const g = new THREE.Group();
  const body = box(3.4, 1.45, 1.6, toon(color, {paint: {seed: 95, stains: 8, chips: 8}})); at(body, 0, 0.35, 0); g.add(body);
  const hood = box(0.7, 0.55, 1.56, toon(color)); at(hood, 1.95, 0.35, 0); g.add(hood);
  const win = box(2.5, 0.5, 1.62, '#2a3a4a', {hull: 0}); at(win, -0.35, 1.15, 0); g.add(win);
  const ws = box(0.06, 0.5, 1.4, '#8fc0d8', {hull: 0}); at(ws, 1.62, 1.12, 0, 0, 0, 0.2); g.add(ws);
  const stripe = box(3.42, 0.1, 1.62, '#f2d24a', {hull: 0}); at(stripe, 0, 0.82, 0); g.add(stripe);
  const roofS = sign(label, 1.2, 0.3, {bg: '#fff3df', frame: '#8a6a2a'}); at(roofS, 0.2, 1.85, 0.0, 0); roofS.rotation.y = 0; g.add(roofS);
  const door = box(0.75, 1.2, 0.02, '#1f2a36', {hull: 0}); at(door, -1.2, 0.4, 0.8); g.add(door);
  for (const x of [-1.1, 1.5]) for (const z of [-0.8, 0.8]) {
    const w = cyl(0.3, 0.3, 0.22, '#2b2b33', {center: true, seg: 20}); at(w, x, 0.3, z, 0, Math.PI / 2); g.add(w);
    const hub = cyl(0.13, 0.13, 0.24, '#c9ccd0', {center: true}); at(hub, x, 0.3, z, 0, Math.PI / 2); g.add(hub);
  }
  const hl = ball(0.1, new THREE.MeshBasicMaterial({color: '#fff3b0'}), {hull: 0.01}); at(hl, 2.3, 0.75, 0.5); g.add(hl);
  return g;
}

// Vegetable heap on a cart table: cabbages, carrots, tomatoes, chillies.
export function vegPile(seed = 5) {
  const g = new THREE.Group(); const r = rng(seed);
  for (let i = 0; i < 18; i++) {
    const k = i % 4, x = (r() - 0.5) * 1.6, z = (r() - 0.5) * 0.6, y = 0.86 + r() * 0.08;
    const m = k === 0 ? ball(0.11, '#7fb35a', {hull: 0.008}) : k === 1 ? cyl(0.03, 0.012, 0.2, '#e8823a', {hull: 0.006, center: true}) : k === 2 ? ball(0.06, '#d8413a', {hull: 0.006}) : cyl(0.012, 0.006, 0.12, '#c8302a', {hull: 0.004, center: true});
    at(m, x, y + (k === 0 ? 0.08 : 0.03), z, r() * 3, 0, k % 2 ? Math.PI / 2 : 0); g.add(m);
  }
  return g;
}

// Chicken piggy bank (celengan ayam): painted clay chicken with a slot on its back. Faces +z.
export function piggyChicken(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const clay = toon(paintTex('#e8823a', {seed: 97, stains: 6, chips: 4}));
  const body = ball(0.3, clay, {sx: 1.25, sy: 1.0, sz: 1.0}); at(body, 0, 0.3, 0); g.add(body);
  const head = ball(0.15, clay); at(head, 0.32, 0.6, 0); g.add(head);
  const comb = ball(0.08, '#d8302a', {sx: 0.5, sy: 1.0, sz: 1.2}); at(comb, 0.32, 0.77, 0); g.add(comb);
  const beak = cone(0.05, 0.12, '#f2c94c'); at(beak, 0.48, 0.6, 0, 0, 0, -Math.PI / 2); g.add(beak);
  const wattle = ball(0.04, '#d8302a', {sy: 1.4}); at(wattle, 0.42, 0.5, 0); g.add(wattle);
  const tail = ball(0.16, '#d8302a', {sx: 0.5, sy: 1.2, sz: 0.9}); at(tail, -0.38, 0.5, 0, 0, 0, 0.4); g.add(tail);
  for (const z of [-0.08, 0.08]) { const e = ball(0.022, INK, {hull: 0}); at(e, 0.42, 0.65, z * 1.3); g.add(e); }
  for (const [y, c] of [[0.3, '#f2d24a'], [0.22, '#4f8fc8']]) { const st = cyl(0.302, 0.302, 0.03, c, {center: true, hull: 0, seg: 32}); st.scale.set(1.25, 1, 1); at(st, 0, y + 0.08, 0); g.add(st); }
  const slot = box(0.2, 0.03, 0.04, '#2a1a14', {hull: 0}); at(slot, -0.02, 0.6, 0); g.add(slot);
  const foot = cyl(0.18, 0.22, 0.06, clay); at(foot, 0, 0, 0); g.add(foot);
  return {group: g, slot: [-0.02 * s, 0.61 * s, 0]};
}

// Wallet: returns {group, open(u)} (u 0 closed .. 1 open flat).
export function wallet(color = '#6a4a3a') {
  const g = new THREE.Group();
  const a = box(0.22, 0.13, 0.02, toon(color, {paint: {seed: 98, stains: 4}}), {center: true, hull: 0.006}); at(a, -0.11, 0, 0); 
  const L = new THREE.Group(); L.add(a); g.add(L);
  const b = box(0.22, 0.13, 0.02, toon(color, {paint: {seed: 99, stains: 4}}), {center: true, hull: 0.006}); at(b, 0.11, 0, 0);
  const R = new THREE.Group(); R.add(b); g.add(R);
  const inner = box(0.2, 0.11, 0.005, '#3a2a22', {center: true, hull: 0}); at(inner, 0.11, 0, 0.012); R.add(inner);
  return {group: g, open(u) { L.rotation.y = -Math.PI / 2 * (1 - u) * 0.98; R.rotation.y = 0; L.position.z = 0.0; }};
}

// Shoe box with a painted label and a sneaker on the lid.
export function shoeBox(color = '#e8a83a', label = '') {
  const g = new THREE.Group();
  const b = box(0.5, 0.22, 0.3, toon(color, {wear: false})); g.add(b);
  const lid = box(0.52, 0.06, 0.32, toon(shade(color, -0.15), {wear: false})); at(lid, 0, 0.22, 0); g.add(lid);
  if (label) { const s = sign(label, 0.42, 0.12, {bg: '#fff3df', frame: shade(color, -0.3), depth: 0.01}); at(s, 0, 0.06, 0.155); g.add(s); }
  return g;
}

// Open notebook with ruled lines and a heading; pencil on top.
export function notebook(label = '', o = {}) {
  const g = new THREE.Group();
  const cover = box(0.9, 0.03, 0.62, toon(o.cover || '#4f7fa6', {wear: false})); g.add(cover);
  const c = canvas(512, 360), x = c.getContext('2d');
  x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 512, 360); x.strokeStyle = '#9ab8d8'; x.lineWidth = 3;
  for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(20, 80 + i * 32); x.lineTo(492, 80 + i * 32); x.stroke(); }
  x.strokeStyle = '#d88a8a'; x.beginPath(); x.moveTo(256, 0); x.lineTo(256, 360); x.stroke();
  x.fillStyle = INK; x.font = '900 34px "Inter Display"'; x.textAlign = 'center'; x.fillText(label, 128, 50);
  x.font = '700 24px "Inter Display"'; x.textAlign = 'left';
  (o.lines || []).forEach((l, i) => x.fillText(l, 22, 104 + i * 32));
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.58), toon(texFrom(c))); page.rotation.x = -Math.PI / 2; page.position.y = 0.032; g.add(page);
  const pencil = cyl(0.012, 0.012, 0.42, '#f2c94c', {center: true, hull: 0.004}); at(pencil, 0.2, 0.05, 0.05, 0.6, 0, Math.PI / 2); g.add(pencil);
  return g;
}

// ================= "Gaji lima juta" story props =================
// Coconut palm: a gently curved ringed trunk, long fronds and coconuts. Returns {group, top: [x, y, z]} (crown point).
export function coconutPalm(o = {}) {
  const g = new THREE.Group(); const h = o.h || 6; const lean = o.lean ?? 0.5; const r = rng(o.seed || 7);
  const segs = 8; let x = 0, y = 0;
  const mat = toon('#9a7a52', {paint: {stripes: {n: 14, color: '#7a5a3a'}, seed: 15}});
  for (let i = 0; i < segs; i++) {
    const u = i / segs, dx = lean * (Math.pow((i + 1) / segs, 2) - Math.pow(u, 2)), dy = h / segs;
    const len = Math.hypot(dx, dy), ang = Math.atan2(dx, dy);
    const c = cyl(0.13 - 0.04 * u, 0.15 - 0.04 * u, len + 0.02, mat, {hull: 0.012}); at(c, x, y, 0, 0, 0, -ang); g.add(c);
    x += dx; y += dy;
  }
  const n = 9;
  for (let i = 0; i < n; i++) {
    const ay = i / n * Math.PI * 2 + r() * 0.3;
    if (o.open && -Math.sin(ay) > 0.45) continue; // leave the camera side open
    const piv = new THREE.Group(); piv.position.set(x, y, 0); piv.rotation.y = ay; g.add(piv);
    const tilt = new THREE.Group(); tilt.rotation.z = -0.35 - r() * 0.35; piv.add(tilt);
    const leaf = ball(0.5, i % 2 ? '#5f9e42' : '#4f8e3a', {sx: 3.2, sy: 0.05, sz: 0.38, seg: 12, hull: 0.014}); at(leaf, 1.45, 0, 0, 0, 0, -0.25); tilt.add(leaf);
  }
  for (let k = 0; k < 4; k++) { const c = ball(0.13, '#6a8a3a', {hull: 0.01}); at(c, x + Math.cos(k * 1.7) * 0.18, y - 0.2, Math.sin(k * 1.7) * 0.18); g.add(c); }
  return {group: g, top: [x, y, 0]};
}

// Glass office tower with a lit window grid. Front at z = d/2.
export function tower(w = 3, h = 12, d = 3, o = {}) {
  const c = canvas(256, 512), x = c.getContext('2d');
  x.fillStyle = o.color || '#6a8aa8'; x.fillRect(0, 0, 256, 512);
  const r = rng(o.seed || 3);
  for (let j = 0; j < 24; j++) for (let i = 0; i < 6; i++) { x.fillStyle = r() < (o.lit ?? 0.25) ? '#ffe9a8' : (o.glass || '#a8c8e0'); x.fillRect(12 + i * 40, 10 + j * 21, 30, 14); }
  const tex = texFrom(c); const m = toon(tex);
  const side = toon(shade(o.color || '#6a8aa8', -0.2), {wear: false});
  const geo = new THREE.BoxGeometry(w, h, d); geo.translate(0, h / 2, 0);
  return ink(geo, [side, side, side, side, m, side], {hull: 0.03});
}

// Instant noodle bowl with noodles, egg and chopsticks.
export function noodleBowl() {
  const g = new THREE.Group();
  g.add(cyl(0.16, 0.1, 0.12, '#f3efe6', {hull: 0.008}));
  const band = cyl(0.161, 0.15, 0.03, '#d8413a', {hull: 0}); at(band, 0, 0.07, 0); g.add(band);
  const soup = cyl(0.15, 0.15, 0.01, '#e8b85a', {hull: 0}); at(soup, 0, 0.11, 0); g.add(soup);
  for (let i = 0; i < 5; i++) { const n = new THREE.Mesh(new THREE.TorusGeometry(0.04 + i * 0.015, 0.006, 4, 16), toon('#f2d98a', {wear: false})); n.rotation.x = Math.PI / 2; n.position.set(0.01 * i, 0.122, 0); g.add(n); }
  for (const s of [-1, 1]) { const st = cyl(0.006, 0.006, 0.36, '#c9935a', {hull: 0.003}); at(st, 0.05 + s * 0.02, 0.1, 0, 0, 0, -0.5); g.add(st); }
  return g;
}

// Nasi bungkus: rice wrapped in brown paper on a banana leaf.
export function nasiBungkus() {
  const g = new THREE.Group();
  const leaf = ball(0.18, '#5f9e42', {sx: 1.4, sy: 0.06, sz: 1.0, seg: 12, hull: 0.008}); g.add(leaf);
  const rice = ball(0.1, '#fbf6ea', {sy: 0.55, hull: 0.008}); at(rice, 0, 0.03, 0); g.add(rice);
  const paper = box(0.2, 0.012, 0.16, '#c9a272', {hull: 0.004}); at(paper, -0.12, 0.0, 0.08, 0.5, 0, 0.6); g.add(paper);
  const egg = ball(0.035, '#f2c94c', {sy: 0.5, hull: 0.004}); at(egg, 0.06, 0.06, 0.03); g.add(egg);
  return g;
}

// Angkringan: a wooden street-food cart with a tarp roof, kettles and two oil lamps. Front at z ~ 0.45.
// Returns {group, lamps: [[x, y, z], ...]} (flame positions, location-local offsets from the cart origin).
export function angkringan(label = '', o = {}) {
  const g = new THREE.Group();
  const body = box(2.0, 0.95, 0.9, toon('#8a5a3a', {paint: {planks: 5, seed: 101}})); g.add(body);
  const top = box(2.1, 0.06, 1.0, '#6a4a32'); at(top, 0, 0.95, 0); g.add(top);
  for (const x of [-0.95, 0.95]) for (const z of [-0.4, 0.4]) { const p = cyl(0.035, 0.035, 1.25, '#5a3a2a'); at(p, x, 0.95, z); g.add(p); }
  const tarp = box(2.5, 0.05, 1.5, toon(o.tarp || '#d8642a', {paint: {stripes: {n: 6, color: '#e8a83a'}, seed: 102}}), {hull: 0.015}); at(tarp, 0, 2.2, 0, 0, -0.08); g.add(tarp);
  for (const [x, c] of [[-0.6, '#3a3a40'], [-0.25, '#4a4a52']]) { const k = cyl(0.11, 0.13, 0.22, c, {hull: 0.008}); at(k, x, 1.0, -0.1); g.add(k); const sp = cyl(0.015, 0.02, 0.12, c, {hull: 0}); at(sp, x + 0.12, 1.12, -0.1, 0, 0, -0.9); g.add(sp); }
  for (let i = 0; i < 6; i++) { const b = ball(0.06, '#c9a272', {sx: 1.3, sy: 0.7, hull: 0.005}); at(b, 0.15 + (i % 3) * 0.16, 1.02, 0.05 + Math.floor(i / 3) * 0.16); g.add(b); }
  for (let i = 0; i < 4; i++) { const sk = cyl(0.008, 0.008, 0.24, '#c9935a', {hull: 0}); at(sk, 0.72 + (i % 2) * 0.06, 1.0, -0.15 + i * 0.06, 0, 0.2); g.add(sk); }
  if (label) { const s = sign(label, 1.4, 0.32, {bg: '#f3e7d3', fg: '#5a2a1a', frame: '#5a3a2a'}); at(s, 0, 1.8, 0.5); g.add(s); }
  const lamps = [];
  for (const x of [-0.85, 0.85]) { const l = cyl(0.04, 0.05, 0.14, '#4a4a52', {hull: 0.005}); at(l, x, 1.6, 0.45); g.add(l); lamps.push([x, 1.8, 0.45]); }
  const bench = box(2.0, 0.42, 0.3, toon('#7a5236', {paint: {planks: 2, seed: 103}})); at(bench, 0, 0, 1.15); g.add(bench);
  return {group: g, lamps};
}

// Wooden village house on short stilts with a palm-leaf roof.
export function villageHouse(o = {}) {
  const g = new THREE.Group();
  for (const x of [-1.3, 1.3]) for (const z of [-1.0, 0.8]) { const p = cyl(0.08, 0.08, 0.5, '#5a3a2a'); at(p, x, 0, z - 1.2); g.add(p); }
  const body = box(3.0, 2.0, 2.2, toon(o.color || '#b8865a', {paint: {planks: 9, seed: 104}})); at(body, 0, 0.5, -1.3); g.add(body);
  const roof = gableRoof(3.0, 2.2, 1.2, o.roof || '#8a6a3a'); at(roof, 0, 2.5, -1.3); g.add(roof);
  const door = box(0.7, 1.4, 0.06, '#5a3a2a'); at(door, 0.6, 0.5, -0.17); g.add(door);
  const win = box(0.7, 0.6, 0.06, '#3a2a22'); at(win, -0.7, 1.3, -0.17); g.add(win);
  const steps = box(0.8, 0.25, 0.4, '#7a5236'); at(steps, 0.6, 0, 0.05); g.add(steps);
  return g;
}

// Vegetable bed rows (garden): returns a group of soil rows with leafy plants.
export function gardenRows(n = 4, len = 4, seed = 9) {
  const g = new THREE.Group(); const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const row = box(len, 0.18, 0.5, toon('#6a4a32', {paint: {seed: 105 + i}}), {edges: false}); at(row, 0, 0, i * 0.85); g.add(row);
    for (let k = 0; k < len / 0.45; k++) { const pl = ball(0.13 + r() * 0.05, ['#6fae4a', '#5f9e42', '#8ac45a'][k % 3], {sy: 0.8, seg: 10, hull: 0.008}); at(pl, -len / 2 + 0.25 + k * 0.45, 0.25, i * 0.85); g.add(pl); if (k % 4 === 1) { const t = ball(0.05, '#d8413a', {hull: 0.005}); at(t, -len / 2 + 0.3 + k * 0.45, 0.33, i * 0.85 + 0.1); g.add(t); } }
  }
  return g;
}

// ================= "Misi beli telur" story props =================
// A supermarket shelf run along +x (front at z=0): three shelf boards packed with colourful product boxes.
export function shelfRow(len = 6, o = {}) {
  const g = new THREE.Group(); const r = rng(o.seed || 21);
  const back = box(len, 2.1, 0.5, toon(o.color || '#e8e4dc', {wear: false})); at(back, len / 2, 0, -0.25); g.add(back);
  const cols = o.colors || ['#d8413a', '#f2d24a', '#4f8fc8', '#7fa35a', '#e8823a', '#9a6fb0', '#e0626e', '#5ab8b0'];
  for (const y of [0.05, 0.6, 1.15, 1.7]) {
    const b = box(len, 0.05, 0.55, '#b8bcc4', {edges: false}); at(b, len / 2, y, -0.02); g.add(b);
    let x = 0.1;
    while (x < len - 0.25) {
      const w = 0.16 + r() * 0.16, h = 0.25 + r() * 0.25, c = cols[Math.floor(r() * cols.length)];
      const p = o.bags ? ball(w * 0.6, c, {sx: 1, sy: h / w * 1.1, sz: 0.5, seg: 10, hull: 0.006}) : box(w, h, 0.3, c, {hull: 0.006, edges: false});
      at(p, x + w / 2, y + 0.05 + (o.bags ? h * 0.5 : 0), -0.05); g.add(p); x += w + 0.03;
    }
  }
  return g;
}

// Price tag texture with a big "49" and small ".900" (charm pricing).
export function priceTag(big = 'Rp49', small = '.900', o = {}) {
  const c = canvas(1024, 512), x = c.getContext('2d');
  x.fillStyle = o.bg || '#f2d24a'; x.fillRect(0, 0, 1024, 512); x.strokeStyle = INK; x.lineWidth = 24; x.strokeRect(12, 12, 1000, 488);
  x.fillStyle = '#d8413a'; x.fillRect(12, 12, 1000, 90); x.fillStyle = '#fff3df'; x.font = '900 70px "Inter Display"'; x.textAlign = 'center'; x.fillText(o.head || 'PROMO!', 512, 82);
  x.fillStyle = INK; x.textAlign = 'right'; x.font = '900 300px "Inter Display"'; x.fillText(big, 700, 420);
  x.textAlign = 'left'; x.font = '900 110px "Inter Display"'; x.fillText(small, 712, 280);
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(1.2, 0.6, 0.04);
  const m = new THREE.Mesh(geo, [toon('#c9a040'), toon('#c9a040'), toon('#c9a040'), toon('#c9a040'), toon(texFrom(c)), toon('#c9a040')]); g.add(m);
  return g;
}

// Shopping bag (paper/plastic) with handles.
export function shopBag(color = '#f3efe6', o = {}) {
  const g = new THREE.Group();
  g.add(box(0.36, 0.42, 0.2, toon(color, {wear: false}), {hull: 0.008}));
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 16, Math.PI), toon(o.handle || '#5a4a3a', {wear: false})); h.position.y = 0.42; g.add(h);
  for (let i = 0; i < 3; i++) { const p = box(0.1, 0.12, 0.08, ['#d8413a', '#f2d24a', '#4f8fc8'][i], {hull: 0.004}); at(p, -0.1 + i * 0.1, 0.42, 0); g.add(p); }
  return g;
}

// Egg tray with eggs.
export function eggTray(n = 10) {
  const g = new THREE.Group();
  g.add(box(0.5, 0.05, 0.22, '#c9b48a', {hull: 0.006}));
  for (let i = 0; i < n; i++) { const e = ball(0.035, '#f3e3c8', {sy: 1.25, hull: 0.004}); at(e, -0.2 + (i % 5) * 0.1, 0.08, -0.05 + Math.floor(i / 5) * 0.1); g.add(e); }
  return g;
}

// Sausage tester: a small plate with sausage bites on toothpicks.
export function sausagePlate() {
  const g = new THREE.Group();
  g.add(cyl(0.18, 0.16, 0.03, '#fbf6ea', {hull: 0.006}));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const s = cyl(0.025, 0.025, 0.06, '#c85a3a', {hull: 0.004, center: true}); at(s, Math.cos(a) * 0.1, 0.06, Math.sin(a) * 0.1, 0, 0, Math.PI / 2); g.add(s); const tp = cyl(0.003, 0.003, 0.08, '#e8d8a8', {hull: 0}); at(tp, Math.cos(a) * 0.1, 0.08, Math.sin(a) * 0.1); g.add(tp); }
  return g;
}

// Checkout candy rack: short shelves of chocolate bars and lollipops.
export function candyRack() {
  const g = new THREE.Group();
  g.add(box(0.9, 1.2, 0.35, toon('#4f8fc8', {wear: false})));
  for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const b = box(0.11, 0.2, 0.04, ['#6a3a2a', '#d8413a', '#f2d24a', '#9a6fb0'][(i + k) % 4], {hull: 0.004}); at(b, -0.32 + i * 0.13, 0.3 + k * 0.32, 0.19, 0, -0.2); g.add(b); }
  for (let i = 0; i < 5; i++) { const st = cyl(0.006, 0.006, 0.22, '#fbf6ea', {hull: 0}); at(st, -0.3 + i * 0.15, 1.2, 0.05); g.add(st); const l = ball(0.05, ['#e0626e', '#f2d24a', '#7fc4e8', '#7fa35a', '#e8823a'][i], {sz: 0.4, hull: 0.005}); at(l, -0.3 + i * 0.15, 1.45, 0.05); g.add(l); }
  return g;
}

// ---------- "Menjual Menara Eiffel" (Paris 1925) ----------
// Lattice texture for iron girders: bronze base with darker cross bracing; `alpha` cuts holes between the bars.
function latticeTex(o = {}) {
  const c = canvas(128, 256), x = c.getContext('2d');
  const base = o.color || '#8a6a50', dark = o.dark || '#4a3428';
  if (!o.alpha) { x.fillStyle = base; x.fillRect(0, 0, 128, 256); }
  x.strokeStyle = o.alpha ? base : dark; x.lineWidth = o.alpha ? 9 : 6;
  for (let j = 0; j < 4; j++) { const y = j * 64; x.beginPath(); x.moveTo(0, y); x.lineTo(128, y + 64); x.moveTo(128, y); x.lineTo(0, y + 64); x.stroke(); }
  x.lineWidth = o.alpha ? 12 : 8; x.strokeStyle = o.alpha ? base : shade(base, -0.25);
  x.strokeRect(0, 0, 128, 256); for (let j = 1; j < 4; j++) { x.beginPath(); x.moveTo(0, j * 64); x.lineTo(128, j * 64); x.stroke(); }
  if (o.alpha) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = 'rgba(0,0,0,0)'; }
  const t = texFrom(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// The Eiffel Tower (stylised, about h metres tall): four lattice legs, the big arches, two platforms, the tapering
// upper section and the top deck with its spire.
export function eiffelTower(h = 30, o = {}) {
  const g = new THREE.Group(); const col = o.color || '#8a6a50';
  const solid = (rep) => { const t = latticeTex({color: col}); t.repeat.set(1, rep); return new THREE.MeshToonMaterial({map: t, gradientMap: gradientMap()}); };
  const open = (rep) => { const t = latticeTex({color: col, alpha: true}); t.repeat.set(2, rep); return new THREE.MeshToonMaterial({map: t, gradientMap: gradientMap(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}); };
  const beam = (a, b, r0, r1, mat) => { // square lattice beam from a to b
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
    const geo = new THREE.CylinderGeometry(r1, r0, L, 4, 1); geo.rotateY(Math.PI / 4);
    const m = ink(geo, mat, {hull: Math.max(0.03, h * 0.0016), edgeAngle: 30});
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(m); return m;
  };
  const s0 = h * 0.19, h1 = h * 0.17, s1 = h * 0.105, h2 = h * 0.36, s2 = h * 0.06, h3 = h * 0.86, s3 = h * 0.014;
  const C = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (const [sx, sz] of C) {
    beam([sx * s0, 0, sz * s0], [sx * s1, h1, sz * s1], h * 0.05, h * 0.032, solid(4));
    beam([sx * s1 * 0.92, h1, sz * s1 * 0.92], [sx * s2, h2, sz * s2], h * 0.03, h * 0.02, solid(4));
  }
  // the big arches between the legs, just under the first platform
  const archMat = toon(shade(col, -0.05), {wear: false});
  for (let i = 0; i < 4; i++) {
    const c = h1 * 0.22, rx = s0 - (s0 - s1) * c / h1 - h * 0.02, ry = h1 * 0.93 - c;
    const geo = new THREE.TorusGeometry(rx, h * 0.011, 6, 28, Math.PI); geo.scale(1, ry / rx, 1);
    const a = ink(geo, archMat, {hull: 0.03, edges: false}); a.position.y = c; a.rotation.y = i * Math.PI / 2;
    a.translateZ(s0 - (s0 - s1) * 0.45); g.add(a);
  }
  // platforms with a railing band
  const deck = (y, half, th) => {
    const d = box(half * 2, th, half * 2, toon(shade(col, -0.1), {paint: {seed: 71}})); at(d, 0, y - th / 2, 0); g.add(d);
    const rail = box(half * 2 + 0.1, th * 0.6, half * 2 + 0.1, solid(1)); at(rail, 0, y + th * 0.5, 0); g.add(rail);
  };
  deck(h1, s1 + h * 0.025, h * 0.03); deck(h2, s2 + h * 0.022, h * 0.024);
  // upper section: an open lattice shaft that tapers to the top deck
  const up = new THREE.CylinderGeometry(s3 * 1.414, s2 * 1.414, h3 - h2, 4, 1, true); up.rotateY(Math.PI / 4); up.translate(0, (h2 + h3) / 2, 0);
  const upM = new THREE.Mesh(up, open(10)); upM.castShadow = true; g.add(upM);
  for (const [sx, sz] of C) beam([sx * s2, h2, sz * s2], [sx * s3, h3, sz * s3], h * 0.012, h * 0.006, solid(8));
  const top = box(s3 * 2 + h * 0.03, h * 0.03, s3 * 2 + h * 0.03, toon(shade(col, -0.1))); at(top, 0, h3, 0); g.add(top);
  const cap = cyl(h * 0.01, h * 0.016, h * 0.04, shade(col, -0.15)); at(cap, 0, h3 + h * 0.03, 0); g.add(cap);
  const spire = cyl(h * 0.002, h * 0.005, h - h3 - h * 0.07, '#5a4a40', {hull: 0.02}); at(spire, 0, h3 + h * 0.07, 0); g.add(spire);
  return g;
}

// A 1925 newspaper held open: masthead, a big headline and a smaller line, columns of grey text.
export function newspaper(head, sub, o = {}) {
  const c = canvas(768, 540), x = c.getContext('2d');
  x.fillStyle = '#efe6d0'; x.fillRect(0, 0, 768, 540);
  x.fillStyle = INK; x.textAlign = 'center'; x.font = '900 54px "Inter Display"'; x.fillText(o.mast || 'LE JOURNAL', 384, 66);
  x.fillRect(30, 84, 708, 6); x.font = '700 22px "Inter Display"'; x.fillText(o.date || 'PARIS — 1925', 384, 116); x.fillRect(30, 128, 708, 3);
  x.fillStyle = '#b8323a'; x.font = '900 64px "Inter Display"';
  const words = head.split(' '); let line = '', y = 200; const lines = [];
  for (const w of words) { if (x.measureText(line + w).width > 680) { lines.push(line.trim()); line = ''; } line += w + ' '; } lines.push(line.trim());
  lines.forEach((l) => { x.fillText(l, 384, y); y += 70; });
  x.fillStyle = INK; x.font = '800 32px "Inter Display"'; x.fillText(sub, 384, y + 6);
  x.fillStyle = 'rgba(53,31,34,0.35)'; for (let col = 0; col < 3; col++) for (let i = 0; i < 6; i++) x.fillRect(40 + col * 236, y + 40 + i * 22, 200 - (i % 3) * 30, 8);
  // tower sketch in the corner
  x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(660, 520); x.lineTo(700, 400); x.lineTo(740, 520); x.moveTo(672, 480); x.lineTo(728, 480); x.stroke();
  const tex = texFrom(c);
  const w = o.w || 0.62, hgt = w * 540 / 768;
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), new THREE.MeshToonMaterial({map: tex, gradientMap: gradientMap(), side: THREE.DoubleSide}));
  g.add(m); const hull = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.02, hgt + 0.02), new THREE.MeshBasicMaterial({color: INK, side: THREE.DoubleSide})); hull.position.z = -0.003; g.add(hull);
  return g;
}

// Green Paris newspaper kiosk with a domed roof, a sign band and stacked papers.
export function kiosk(label = 'KORAN') {
  const g = new THREE.Group();
  const body = cyl(0.75, 0.75, 2.3, toon('#3f6a52', {paint: {seed: 77, stains: 10}}), {seg: 10}); g.add(body);
  const band = cyl(0.8, 0.8, 0.4, '#2f5040', {seg: 10}); at(band, 0, 2.3, 0); g.add(band);
  const dome = ball(0.82, '#2f5040', {sy: 0.55, seg: 10}); at(dome, 0, 2.7, 0); g.add(dome);
  const fin = cone(0.08, 0.4, '#e8c35a'); at(fin, 0, 3.1, 0); g.add(fin);
  const s = sign(label, 1.1, 0.3, {bg: '#e8c35a', fg: '#2f3a30', frame: '#2f5040', depth: 0.03}); at(s, 0, 2.5, 0.8); g.add(s);
  for (let i = 0; i < 6; i++) { const p = box(0.36, 0.03, 0.26, i % 2 ? '#efe6d0' : '#e4d8bc', {hull: 0.006}); at(p, -0.25 + (i % 2) * 0.5, 0.9 + Math.floor(i / 2) * 0.035, 0.85, (i - 2) * 0.05); g.add(p); }
  const shelf = box(1.2, 0.08, 0.4, '#2f5040'); at(shelf, 0, 0.82, 0.8); g.add(shelf);
  return g;
}

// Small round cafe table with two bentwood chairs.
export function cafeTable(o = {}) {
  const g = new THREE.Group();
  const top = cyl(0.36, 0.36, 0.04, o.top || '#e8e0cc'); at(top, 0, 0.74, 0); g.add(top);
  g.add(cyl(0.03, 0.03, 0.74, '#3a3a40', {hull: 0.01}));
  const foot = cyl(0.2, 0.22, 0.03, '#3a3a40'); g.add(foot);
  for (const s of [-1, 1]) {
    const ch = new THREE.Group(); const seat = cyl(0.2, 0.2, 0.04, '#7a4a32'); at(seat, 0, 0.46, 0); ch.add(seat);
    for (const k of [[0.13, 0.13], [-0.13, 0.13], [0.13, -0.13], [-0.13, -0.13]]) { const l = cyl(0.018, 0.018, 0.46, '#5a3a2a', {hull: 0.008}); at(l, k[0], 0, k[1]); ch.add(l); }
    const back = box(0.38, 0.4, 0.04, '#7a4a32', {hull: 0.01}); at(back, 0, 0.48, -0.18); ch.add(back);
    at(ch, s * 0.55, 0, 0, s * -Math.PI / 2); g.add(ch);
  }
  if (o.cup !== false) { const cup = cyl(0.05, 0.04, 0.08, '#fbf6ea', {hull: 0.006}); at(cup, 0.1, 0.76, 0.05); g.add(cup); }
  return g;
}

// Striped shop awning (pull-out canvas) with a valance.
export function awning(w = 3, o = {}) {
  const g = new THREE.Group();
  const tex = paintTex(o.color || '#b8323a', {stripes: {n: 12, color: o.stripe || '#f3ece0'}, seed: 5});
  const m = box(w, 0.06, 1.2, toon(tex)); m.rotation.x = 0.35; at(m, 0, 0, 0.55); g.add(m);
  const val = box(w, 0.22, 0.04, toon(tex)); at(val, 0, -0.42, 1.12); g.add(val);
  return g;
}

// Crystal chandelier: a gold ring with candle bulbs and a warm glow.
export function chandelier(o = {}) {
  const g = new THREE.Group();
  const rod = cyl(0.015, 0.015, 0.8, '#c9982f', {hull: 0.006}); at(rod, 0, -0.8, 0); g.add(rod);
  const ring = new THREE.TorusGeometry(0.45, 0.03, 6, 24); ring.rotateX(Math.PI / 2);
  const rm = ink(ring, toon('#e8c04a', {wear: false}), {hull: 0.01, edges: false}); rm.position.y = -0.8; g.add(rm);
  const bowl = ball(0.18, '#e8c04a', {sy: 0.7}); at(bowl, 0, -0.85, 0); g.add(bowl);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, px = Math.cos(a) * 0.45, pz = Math.sin(a) * 0.45;
    const cd = cyl(0.025, 0.025, 0.12, '#fbf6ea', {hull: 0.005}); at(cd, px, -0.78, pz); g.add(cd);
    const fl = ball(0.035, new THREE.MeshBasicMaterial({color: '#ffe29a'}), {hull: 0}); at(fl, px, -0.63, pz); g.add(fl);
    const cr = ball(0.03, '#dff0fa', {sy: 1.8, hull: 0.004}); at(cr, px * 0.8, -0.98, pz * 0.8); g.add(cr);
  }
  const glow = glowSprite('#ffd890', 1.8); glow.position.y = -0.7; g.add(glow);
  return g;
}

// Painter's easel with a drawing board (custom canvas texture via `tex`, or a sign).
export function easel(board) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const l = box(0.05, 1.9, 0.05, '#7a5236', {hull: 0.01}); l.rotation.z = s * 0.12; at(l, s * 0.3, 0, 0, 0, 0, s * 0.12); g.add(l); }
  const back = box(0.05, 1.8, 0.05, '#7a5236', {hull: 0.01}); at(back, 0, 0, -0.35, 0, -0.2); g.add(back);
  const ledge = box(0.9, 0.05, 0.12, '#7a5236'); at(ledge, 0, 0.75, 0.06); g.add(ledge);
  if (board) { at(board, 0, 1.22, 0.06, 0, -0.08); g.add(board); }
  return g;
}

// A drawing of the tower with "for scrap" words, for the easel (returns a sign-like board).
export function towerPlan(title, sub) {
  const c = canvas(768, 900), x = c.getContext('2d');
  x.fillStyle = '#f6efdc'; x.fillRect(0, 0, 768, 900);
  x.strokeStyle = '#2f4f7a'; x.lineWidth = 6;
  x.beginPath(); x.moveTo(200, 700); x.quadraticCurveTo(330, 520, 370, 160); x.lineTo(398, 160); x.quadraticCurveTo(438, 520, 568, 700);
  x.moveTo(250, 640); x.lineTo(518, 640); x.moveTo(318, 470); x.lineTo(450, 470); x.moveTo(384, 160); x.lineTo(384, 90); x.stroke();
  x.beginPath(); x.ellipse(384, 700, 120, 80, 0, Math.PI, 2 * Math.PI); x.stroke();
  x.lineWidth = 3; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(230 + i * 14, 690 - i * 50); x.lineTo(538 - i * 14, 690 - i * 50); x.stroke(); }
  x.fillStyle = '#b8323a'; x.textAlign = 'center'; x.font = '900 86px "Inter Display"'; x.fillText(title, 384, 800);
  x.fillStyle = INK; x.font = '800 44px "Inter Display"'; x.fillText(sub, 384, 862);
  x.strokeStyle = '#b8323a'; x.lineWidth = 14; x.beginPath(); x.moveTo(170, 120); x.lineTo(600, 600); x.stroke();
  const tex = texFrom(c);
  const geo = new THREE.BoxGeometry(0.8, 0.94, 0.03); const side = toon('#c9a27a'); const front = toon(tex);
  return ink(geo, [side, side, side, side, front, side], {hull: 0.012});
}

// Rubber stamp (handle + block) and an ink pad.
export function rubberStamp() {
  const g = new THREE.Group();
  const block = box(0.12, 0.05, 0.08, '#7a4a32', {hull: 0.006}); g.add(block);
  const red = box(0.12, 0.012, 0.08, '#b8323a', {hull: 0}); at(red, 0, -0.012, 0); g.add(red);
  const st = cyl(0.015, 0.015, 0.08, '#5a3a2a', {hull: 0.005}); at(st, 0, 0.05, 0); g.add(st);
  const knob = ball(0.035, '#3a2a26', {hull: 0.005}); at(knob, 0, 0.14, 0); g.add(knob);
  return g;
}

// Old train carriage with windows, a door and a destination board; `loco` adds a steam engine in front.
export function trainCar(label, o = {}) {
  const g = new THREE.Group(); const col = o.color || '#3f5a4a';
  const body = box(6, 2.1, 2.4, toon(col, {paint: {seed: 88, planks: 6, stains: 12}})); at(body, 0, 0.6, 0); g.add(body);
  const roof = cyl(1.3, 1.3, 6.1, shade(col, -0.35), {seg: 16}); roof.scale.set(0.35, 1, 1); at(roof, 0, 2.62, 0, 0, 0, Math.PI / 2); g.add(roof);
  for (let i = 0; i < 5; i++) { if (i === 2) continue; const w = box(0.7, 0.62, 0.04, new THREE.MeshBasicMaterial({color: '#ffe2a8'}), {hull: 0.01}); at(w, -2.4 + i * 1.2, 1.55, 1.21); g.add(w); }
  const door = box(0.8, 1.7, 0.05, toon(shade(col, -0.2))); at(door, 0, 0.62, 1.22); g.add(door);
  for (const s of [-2.2, 2.2]) for (const z of [-0.9, 0.9]) { const wh = cyl(0.45, 0.45, 0.12, '#2b2b33', {seg: 16}); wh.rotation.x = Math.PI / 2; at(wh, s, 0.45, z, 0, Math.PI / 2); g.add(wh); }
  const step = box(0.9, 0.12, 0.4, '#3a3a40'); at(step, 0, 0.45, 1.35); g.add(step);
  if (label) { const s = sign(label, 2.4, 0.42, {bg: '#f3ece0', fg: '#2f3a30', frame: '#2f3a30', depth: 0.04}); at(s, 0, 2.35, 1.25); g.add(s); }
  return g;
}

// ---------- "Kalau emak-emak jadi presiden" ----------
// Red-and-white flag on a pole (cloth waves via update(t)).
export function flag(h = 2.6, o = {}) {
  const g = new THREE.Group();
  g.add(cyl(0.03, 0.035, h, '#c9c2b0', {hull: 0.01}));
  const knob = ball(0.06, '#e8c35a', {hull: 0.008}); at(knob, 0, h + 0.02, 0); g.add(knob);
  const c = canvas(256, 170), x = c.getContext('2d'); x.fillStyle = o.top || '#d8312a'; x.fillRect(0, 0, 256, 85); x.fillStyle = o.bottom || '#fbf6ea'; x.fillRect(0, 85, 256, 85);
  const geo = new THREE.PlaneGeometry(0.9, 0.6, 12, 1); geo.translate(0.45, 0, 0);
  const base = geo.attributes.position.array.slice();
  const cloth = new THREE.Mesh(geo, new THREE.MeshToonMaterial({map: texFrom(c), gradientMap: gradientMap(), side: THREE.DoubleSide}));
  cloth.position.set(0.03, h - 0.35, 0); cloth.castShadow = true; g.add(cloth);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.9, 0.6)), new THREE.LineBasicMaterial({color: INK})); edge.position.set(0.48, h - 0.35, 0); g.add(edge);
  return {group: g, update(t) { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const u = base[i] / 0.9; a[i + 2] = Math.sin(t * 4 + base[i] * 6 + (o.phase || 0)) * 0.06 * u; } geo.attributes.position.needsUpdate = true; edge.visible = false; }};
}

// Speaker's podium with a microphone and a front plate.
export function podium(label, o = {}) {
  const g = new THREE.Group();
  const body = box(0.9, 1.1, 0.55, toon(o.color || '#7a4a32', {paint: {planks: 4, seed: 101}})); g.add(body);
  const top = box(1.0, 0.06, 0.65, shade(o.color || '#7a4a32', -0.2)); at(top, 0, 1.1, 0.03, 0, -0.15); g.add(top);
  if (label) { const s = sign(label, 0.7, 0.3, {bg: o.plate || '#e8c35a', fg: INK, frame: '#8a6a1a', depth: 0.03}); at(s, 0, 0.62, 0.29); g.add(s); }
  const st = cyl(0.012, 0.012, 0.3, '#3a3a40', {hull: 0.005}); at(st, 0.15, 1.12, 0.1, 0, 0.35); g.add(st);
  const mic = ball(0.04, '#2b2b33', {sy: 1.4, hull: 0.006}); at(mic, 0.15, 1.42, 0.2); g.add(mic);
  return g;
}

// Presentation screen with a tangled, going-round-in-circles chart.
export function muterScreen(title) {
  const c = canvas(1024, 640), x = c.getContext('2d');
  x.fillStyle = '#f6f8fa'; x.fillRect(0, 0, 1024, 640);
  x.fillStyle = INK; x.textAlign = 'center'; x.font = '900 56px "Inter Display"'; x.fillText(title, 512, 80);
  x.strokeStyle = '#4f7fa6'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath();
  for (let i = 0; i <= 400; i++) { const t = i / 400, a = t * Math.PI * 11; const px = 130 + t * 760 + Math.cos(a) * 70 * Math.sin(t * Math.PI), py = 360 + Math.sin(a) * 120 * Math.sin(t * Math.PI) + Math.sin(t * 13) * 30; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke();
  x.fillStyle = '#d8413a'; x.beginPath(); x.moveTo(900, 330); x.lineTo(940, 360); x.lineTo(900, 390); x.fill();
  x.font = '800 36px "Inter Display"'; x.fillStyle = '#7a6a6c'; x.fillText('SLIDE 1 / 87', 860, 600);
  const g = new THREE.Group();
  const frame = box(2.3, 1.45, 0.06, '#2b2b33'); g.add(frame);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 1.32), new THREE.MeshBasicMaterial({map: texFrom(c)})); m.position.set(0, 0.725, 0.035); g.add(m);
  return g;
}

// Market stall piled with red chillies and a price board (returns {group, setPrice(text)}).
export function chiliStall(o = {}) {
  const g = new THREE.Group();
  const table = box(1.8, 0.8, 0.9, toon('#8a6a4a', {paint: {planks: 4, seed: 111}})); g.add(table);
  for (let i = 0; i < 3; i++) { const tray = box(0.5, 0.06, 0.6, '#d8c8a0'); at(tray, -0.58 + i * 0.58, 0.8, 0); g.add(tray); }
  const r = rng(o.seed || 7); const chilis = new THREE.Group();
  const chGeo = new THREE.CapsuleGeometry(0.018, 0.09, 3, 6); const red = toon('#d8312a', {wear: false}), grn = toon('#3f8a3a', {wear: false}), org = toon('#e8823a', {wear: false});
  for (let i = 0; i < 240; i++) { const k = i % 3, m = new THREE.Mesh(chGeo, k === 2 && i % 2 ? org : (k === 1 && i % 5 === 0 ? grn : red)); const tx = -0.58 + Math.floor(i / 80) * 0.58;
    m.position.set(tx + (r() - 0.5) * 0.44, 0.86 + r() * 0.1 * (1 - Math.abs(r() - 0.5)), (r() - 0.5) * 0.5); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true; chilis.add(m); }
  g.add(chilis);
  const roof = box(2.2, 0.08, 1.4, toon('#2f7a52', {paint: {stripes: {n: 10, color: '#f3ece0'}}})); at(roof, 0, 2.3, 0.1); g.add(roof);
  for (const s of [-1, 1]) { const p = cyl(0.04, 0.04, 2.3, '#6a4a32', {hull: 0.01}); at(p, s * 1.0, 0, 0.6); g.add(p); }
  const boards = {};
  const make = (txt) => { if (!boards[txt]) { const b = sign(txt, 0.8, 0.38, {bg: '#fff3df', fg: '#b8232a', frame: '#351f22', sub: o.sub || 'CABAI / KG'}); at(b, -0.5, 1.2, 0.62, 0.25); b.visible = false; g.add(b); boards[txt] = b; } return boards[txt]; };
  return {group: g, setPrice(txt) { make(txt); for (const k in boards) boards[k].visible = k === txt; }, board: make};
}

// Round biscuit tin with a lid; open(u) lifts the lid and shows the bank notes inside.
export function biscuitTin(o = {}) {
  const g = new THREE.Group();
  const c = canvas(512, 128), x = c.getContext('2d'); x.fillStyle = '#2f5f9a'; x.fillRect(0, 0, 512, 128);
  x.fillStyle = '#e8c35a'; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(32 + i * 64, 64, 22, 0, 7); x.fill(); }
  x.fillStyle = '#fbf6ea'; x.font = '900 34px "Inter Display"'; x.textAlign = 'center'; x.fillText(o.label || 'BISKUIT', 256, 76);
  const side = new THREE.MeshToonMaterial({map: texFrom(c), gradientMap: gradientMap()});
  const bodyGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.16, 32, 1, true); bodyGeo.translate(0, 0.08, 0);
  g.add(ink(bodyGeo, side, {hull: 0.008, edges: false}));
  const bottom = cyl(0.2, 0.2, 0.01, '#2f5f9a', {hull: 0}); g.add(bottom);
  const money = noteStack(5, {value: o.value || '100.000', color: '#e0808a', w: 0.2}); at(money, -0.05, 0.02, 0); g.add(money);
  const money2 = noteStack(5, {value: o.value || '100.000', color: '#e0808a', w: 0.2}); at(money2, 0.06, 0.02, 0.05, 0.6); g.add(money2);
  const lid = new THREE.Group(); const lt = cyl(0.21, 0.21, 0.035, '#2f5f9a', {hull: 0.008}); lid.add(lt);
  const emb = cyl(0.12, 0.12, 0.01, '#e8c35a', {hull: 0}); at(emb, 0, 0.035, 0); lid.add(emb);
  at(lid, 0, 0.16, 0); g.add(lid);
  return {group: g, open(u) { lid.position.set(0.18 * u, 0.16 + 0.22 * Math.sin(Math.min(1, u) * Math.PI / 2), -0.05 * u); lid.rotation.z = -1.1 * u; money.visible = money2.visible = u > 0.05; }};
}

// School exercise book with a cartoon on the cover (a smiling cat) and a title.
export function cartoonBook(title, o = {}) {
  const c = canvas(512, 700), x = c.getContext('2d');
  x.fillStyle = o.cover || '#7fc4e8'; x.fillRect(0, 0, 512, 700);
  x.fillStyle = '#fbf6ea'; x.fillRect(40, 470, 432, 190); x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(40, 470, 432, 190);
  x.fillStyle = INK; x.textAlign = 'center'; x.font = '900 52px "Inter Display"'; title.split('\n').forEach((l, i) => x.fillText(l, 256, 545 + i * 60));
  // cartoon cat
  x.fillStyle = '#f2b24a'; x.beginPath(); x.arc(256, 250, 130, 0, 7); x.fill(); x.lineWidth = 8; x.stroke();
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(256 + s * 120, 190); x.lineTo(256 + s * 100, 80); x.lineTo(256 + s * 40, 140); x.closePath(); x.fill(); x.stroke(); }
  x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(256 + s * 48, 235, 14, 22, 0, 0, 7); x.fill(); }
  x.beginPath(); x.arc(256, 290, 30, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
  x.fillStyle = '#e0626e'; x.beginPath(); x.arc(256, 268, 10, 0, 7); x.fill();
  x.strokeStyle = INK; x.lineWidth = 5; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { x.beginPath(); x.moveTo(256 + s * 60, 280 + k * 12); x.lineTo(256 + s * 140, 270 + k * 24); x.stroke(); }
  x.fillStyle = '#ffd84a'; for (const [px, py] of [[80, 70], [440, 400], [430, 90]]) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, rr = i % 2 ? 12 : 30; x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.fill(); }
  const tex = texFrom(c); const side = toon('#fbf6ea', {wear: false}); const front = toon(tex);
  const geo = new THREE.BoxGeometry(0.42, 0.03, 0.58); geo.translate(0, 0.015, 0);
  return ink(geo, [side, side, front, side, side, side], {hull: 0.008});
}

// Plastic shopping bag folded into a neat triangle.
export function foldedBag(color = '#f3efe6') {
  const s = new THREE.Shape(); s.moveTo(-0.07, -0.06); s.lineTo(0.07, -0.06); s.lineTo(0, 0.08); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {depth: 0.025, bevelEnabled: false});
  return ink(geo, toon(color, {wear: false}), {hull: 0.006});
}

// Wall calendar: a month grid; `crossed` draws a red X on every day; title on top.
export function calendar(title, o = {}) {
  const c = canvas(512, 600), x = c.getContext('2d');
  x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 512, 600);
  x.fillStyle = '#d8413a'; x.fillRect(0, 0, 512, 110); x.fillStyle = '#fbf6ea'; x.font = '900 56px "Inter Display"'; x.textAlign = 'center'; x.fillText(title, 256, 76);
  x.font = '800 30px "Inter Display"'; x.fillStyle = INK;
  for (let i = 0; i < 35; i++) { const cx = 40 + (i % 7) * 72, cy = 160 + Math.floor(i / 7) * 88; if (i < 31) x.fillText(String(i + 1), cx + 20, cy + 20);
    if (o.crossed && i < 31) { x.strokeStyle = '#d8312a'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx - 4, cy - 14); x.lineTo(cx + 44, cy + 36); x.moveTo(cx + 44, cy - 14); x.lineTo(cx - 4, cy + 36); x.stroke(); } }
  const tex = texFrom(c); const side = toon('#d8413a', {wear: false}); const front = toon(tex);
  const geo = new THREE.BoxGeometry(0.6, 0.7, 0.02);
  return ink(geo, [side, side, side, side, front, side], {hull: 0.008});
}

// Cooking pot with a lid and a ladle.
export function cookPot(color = '#8a9aa8') {
  const g = new THREE.Group();
  g.add(cyl(0.2, 0.18, 0.24, color, {hull: 0.01}));
  const lid = cyl(0.21, 0.21, 0.025, shade(color, -0.15), {hull: 0.008}); at(lid, 0, 0.24, 0); g.add(lid);
  const kn = ball(0.035, '#3a3a40', {hull: 0.005}); at(kn, 0, 0.28, 0); g.add(kn);
  for (const s of [-1, 1]) { const h = box(0.08, 0.025, 0.04, '#3a3a40', {hull: 0.005}); at(h, s * 0.24, 0.18, 0); g.add(h); }
  return g;
}

// TV remote control.
export function remote() {
  const g = new THREE.Group();
  g.add(box(0.06, 0.025, 0.2, '#2b2b33', {hull: 0.006}));
  const b = box(0.02, 0.01, 0.02, '#d8413a', {hull: 0}); at(b, 0, 0.025, -0.07); g.add(b);
  for (let i = 0; i < 6; i++) { const k = box(0.012, 0.008, 0.012, '#c9ccd0', {hull: 0}); at(k, -0.013 + (i % 2) * 0.026, 0.025, -0.02 + Math.floor(i / 2) * 0.03); g.add(k); }
  return g;
}

// Soup ladle (sendok sayur).
export function ladle() {
  const g = new THREE.Group();
  const h = cyl(0.012, 0.012, 0.32, '#c9ccd0', {hull: 0.005, center: true}); h.position.y = 0.06; g.add(h);
  const cup = ball(0.055, '#c9ccd0', {sy: 0.6, hull: 0.006}); cup.position.y = -0.12; g.add(cup);
  return g;
}
// Pocket calculator with a display and a key grid.
export function calculator() {
  const g = new THREE.Group();
  g.add(box(0.16, 0.025, 0.24, '#3a3a40', {hull: 0.006}));
  const d = box(0.12, 0.006, 0.05, '#b8d8a8', {hull: 0}); at(d, 0, 0.025, -0.08); g.add(d);
  for (let i = 0; i < 12; i++) { const k = box(0.025, 0.008, 0.025, i % 4 === 3 ? '#e8823a' : '#e8e4dc', {hull: 0}); at(k, -0.045 + (i % 4) * 0.03, 0.025, -0.02 + Math.floor(i / 4) * 0.035); g.add(k); }
  return g;
}
// Kitchen counter with a two-burner stove.
export function stoveCounter(w = 1.6) {
  const g = new THREE.Group();
  g.add(box(w, 0.86, 0.7, toon('#e8e0cc', {paint: {seed: 171}})));
  const top = box(w + 0.06, 0.05, 0.74, '#8a7a6a'); at(top, 0, 0.86, 0); g.add(top);
  for (const s of [-1, 1]) { const b = cyl(0.13, 0.13, 0.03, '#2b2b33', {hull: 0.006}); at(b, s * 0.32, 0.91, 0); g.add(b); }
  const fl = P_glow('#7fb0ff', 0.35); fl.position.set(0.32, 0.95, 0); g.add(fl);
  return g;
}
function P_glow(c, sz) { return glowSprite(c, sz); }

// ---------- "Pizza Bitcoin" ----------
// Round pizza: crust, sauce, cheese, sausage slices. `slice` cuts one wedge out.
export function pizza(r = 0.2, o = {}) {
  const c = canvas(512, 512), x = c.getContext('2d'); const rr = rng(o.seed || 9);
  x.fillStyle = '#d89a4a'; x.beginPath(); x.arc(256, 256, 254, 0, 7); x.fill();
  x.fillStyle = '#c8402a'; x.beginPath(); x.arc(256, 256, 222, 0, 7); x.fill();
  x.fillStyle = '#f6d46a'; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(256 + (rr() - 0.5) * 340, 256 + (rr() - 0.5) * 340, 50 + rr() * 30, 40 + rr() * 30, rr() * 3, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,240,180,0.6)'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc(256 + (rr() - 0.5) * 380, 256 + (rr() - 0.5) * 380, 6 + rr() * 10, 0, 7); x.fill(); }
  for (let i = 0; i < 12; i++) { const a = rr() * 6.28, d = rr() * 170; const px = 256 + Math.cos(a) * d, py = 256 + Math.sin(a) * d;
    x.fillStyle = '#a8322a'; x.beginPath(); x.arc(px, py, 24, 0, 7); x.fill(); x.strokeStyle = '#6a1a1a'; x.lineWidth = 4; x.stroke(); x.fillStyle = 'rgba(255,200,180,0.5)'; x.beginPath(); x.arc(px - 7, py - 7, 6, 0, 7); x.fill(); }
  x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.stroke();
  const top = new THREE.MeshToonMaterial({map: texFrom(c), gradientMap: gradientMap()});
  const side = toon('#c8823a', {wear: false});
  const th0 = o.wedge ? -0.35 : o.slice ? Math.PI * 0.2 : 0, th = o.wedge ? 0.7 : o.slice ? Math.PI * 1.75 : Math.PI * 2;
  const geo = new THREE.CylinderGeometry(r, r, r * 0.12, 40, 1, false, th0, th); geo.translate(0, r * 0.06, 0);
  return ink(geo, [side, top, side], {hull: Math.max(0.006, r * 0.03), edges: false});
}
// A single slice (wedge) of pizza to hold.
export function pizzaSlice(r = 0.16) { return pizza(r, {wedge: true, seed: 4}); }
// Cardboard pizza box; open(u) lifts the lid and shows the pizza.
export function pizzaBox(o = {}) {
  const g = new THREE.Group(); const w = o.w || 0.42, col = o.color || '#e8dcc0';
  g.add(box(w, 0.05, w, toon(col, {paint: {seed: 181}}), {hull: 0.008}));
  const pz = pizza(w * 0.44); at(pz, 0, 0.02, 0); g.add(pz);
  const lidP = new THREE.Group(); at(lidP, 0, 0.05, -w / 2); g.add(lidP);
  const lid = box(w, 0.012, w, toon(col, {paint: {seed: 182}}), {hull: 0.008}); at(lid, 0, 0, w / 2); lidP.add(lid);
  const logo = sign(o.label || 'PIZZA', w * 0.7, w * 0.3, {bg: '#d8312a', fg: '#fff3df', frame: '#d8312a', depth: 0.004, border: false}); at(logo, 0, 0.012, w / 2, 0, -Math.PI / 2); lidP.add(logo);
  return {group: g, open(u) { lidP.rotation.x = -1.9 * u; pz.visible = u > 0.05; }};
}
// Museum pedestal with a glass dome and a spotlight glow.
export function glassDome(r = 0.45) {
  const g = new THREE.Group();
  g.add(cyl(r * 1.1, r * 1.25, 1.0, toon('#e8e4dc', {paint: {seed: 191}}), {seg: 32}));
  const top = cyl(r * 1.2, r * 1.2, 0.05, '#c9a25a', {seg: 32}); at(top, 0, 1.0, 0); g.add(top);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({color: '#dff4ff', transparent: true, opacity: 0.22, depthWrite: false}));
  dome.position.y = 1.05; g.add(dome);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 40), new THREE.MeshBasicMaterial({color: INK})); rim.rotation.x = Math.PI / 2; rim.position.y = 1.05; g.add(rim);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(r * 1.002, 16, 8, 0.5, 0.5, 0.35, 0.5), new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide})); hl.position.y = 1.05; g.add(hl);
  return g;
}
// Gold bar (trapezoid block).
export function goldBar() {
  const s = new THREE.Shape(); s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.lineTo(0.1, 0.07); s.lineTo(-0.1, 0.07); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {depth: 0.1, bevelEnabled: false}); geo.translate(0, 0, -0.05);
  return ink(geo, toon('#e8c04a', {emissive: '#6a4a00', emissiveIntensity: 0.25}), {hull: 0.006});
}
// Old CRT monitor with a canvas screen (a forum post), on a beige case.
export function crtMonitor(lines, o = {}) {
  const g = new THREE.Group();
  const body = box(0.62, 0.52, 0.5, toon('#d8d0bc', {paint: {seed: 201}})); at(body, 0, 0.06, 0); g.add(body);
  const back = box(0.42, 0.36, 0.3, toon('#c8c0ac', {paint: {seed: 202}})); at(back, 0, 0.14, -0.35); g.add(back);
  const st = box(0.3, 0.06, 0.26, '#c8c0ac'); g.add(st);
  const c = canvas(640, 480), x = c.getContext('2d');
  x.fillStyle = '#e8eef4'; x.fillRect(0, 0, 640, 480); x.fillStyle = '#3a5a8a'; x.fillRect(0, 0, 640, 56);
  x.fillStyle = '#fff'; x.font = '800 30px "Inter Display"'; x.fillText(o.title || 'FORUM BITCOIN', 20, 38);
  x.fillStyle = '#d8e2ec'; x.fillRect(20, 76, 600, 384); x.strokeStyle = '#3a5a8a'; x.lineWidth = 3; x.strokeRect(20, 76, 600, 384);
  x.fillStyle = '#3a5a8a'; x.font = '800 24px "Inter Display"'; x.fillText(o.user || 'laszlo · 2010', 40, 112);
  x.fillStyle = INK; x.font = '800 34px "Inter Display"'; lines.forEach((l, i) => x.fillText(l, 40, 170 + i * 52));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), new THREE.MeshBasicMaterial({map: texFrom(c)})); scr.position.set(0, 0.32, 0.252); g.add(scr);
  return g;
}
// Bar chart on a stand: n bars whose heights grow on show(u) (0..1), last bars can crash.
export function barChart(heights, o = {}) {
  const g = new THREE.Group(); const n = heights.length, w = o.w || 3.6, bw = w / n * 0.7;
  const base = box(w + 0.3, 0.06, 0.4, '#2b2b33'); g.add(base);
  const bars = heights.map((h, i) => { const b = box(bw, 1, 0.25, toon(o.color || '#3fb06a', {wear: false}), {hull: 0.01}); at(b, -w / 2 + (i + 0.5) * w / n, 0.06, 0); g.add(b); return b; });
  return {group: g, bars, show(u, crash = 0) { bars.forEach((b, i) => { const k = Math.max(0, Math.min(1, u * n - i)); let h = heights[i] * k; if (crash > 0 && i >= n - (o.crashN || 4)) h *= 1 - 0.8 * crash; b.scale.y = Math.max(0.001, h); b.visible = k > 0; }); }};
}
// Cartoon rocket with fins and a flame.
export function rocket(o = {}) {
  const g = new THREE.Group();
  g.add(cyl(0.18, 0.18, 0.8, o.color || '#f3efe6', {seg: 20}));
  const nose = cone(0.18, 0.4, '#d8413a', {seg: 20}); at(nose, 0, 0.8, 0); g.add(nose);
  const win = cyl(0.08, 0.08, 0.03, '#7fc4e8', {hull: 0.006}); at(win, 0, 0.5, 0.18, 0, Math.PI / 2); g.add(win);
  for (let i = 0; i < 3; i++) { const f = box(0.04, 0.3, 0.22, '#d8413a', {hull: 0.008}); const p = new THREE.Group(); at(f, 0, -0.05, 0.22); p.add(f); p.rotation.y = i * Math.PI * 2 / 3; g.add(p); }
  const fl = cone(0.13, 0.4, new THREE.MeshBasicMaterial({color: '#ffb03a'}), {hull: 0}); fl.rotation.x = Math.PI; fl.position.y = 0.02; g.add(fl);
  const glow = glowSprite('#ffb03a', 1.0); glow.position.y = -0.25; g.add(glow);
  return g;
}
// One piece of gorengan (fried snack): bakwan disk, tempe block or pisang goreng capsule.
export function gorengan(kind = 0) {
  if (kind === 0) return cyl(0.12, 0.13, 0.05, toon('#c8822a', {paint: {seed: 211}}), {hull: 0.008});
  if (kind === 1) return box(0.22, 0.04, 0.14, toon('#d89a3a', {paint: {seed: 212}}), {hull: 0.008});
  const geo = new THREE.CapsuleGeometry(0.05, 0.16, 4, 10); geo.rotateZ(Math.PI / 2);
  return ink(geo, toon('#e0a84a', {paint: {seed: 213}}), {hull: 0.008, edges: false});
}
// Puffy cartoon cloud.
export function cloud(s = 1, seed = 3, color = '#fbfbf8') {
  const g = new THREE.Group(); const r = rng(seed);
  for (let i = 0; i < 6; i++) { const b = ball((0.6 + r() * 0.5) * s, color, {seg: 12, hull: 0.03 * s}); at(b, (i - 2.5) * 0.55 * s, (r() - 0.3) * 0.4 * s, (r() - 0.5) * 0.4 * s); g.add(b); }
  return g;
}

// ---------- "Tidak bisa bohong 24 jam" ----------
// Gingham (taplak meja) texture: white with crossed colour stripes.
export function ginghamTex(color = '#d8413a', o = {}) {
  const c = canvas(256, 256), x = c.getContext('2d'); const n = o.n || 8, s = 256 / n;
  x.fillStyle = o.bg || '#fbf6ea'; x.fillRect(0, 0, 256, 256);
  x.globalAlpha = 0.55; x.fillStyle = color;
  for (let i = 0; i < n; i += 2) { x.fillRect(i * s, 0, s, 256); x.fillRect(0, i * s, 256, s); }
  x.globalAlpha = 1; const t = texFrom(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (o.repeat) t.repeat.set(o.repeat, o.repeat); return t;
}
// Table with a gingham tablecloth hanging down the sides.
export function clothTable(o = {}) {
  const g = new THREE.Group(); const w = o.w || 1.2, d = o.d || 0.8, h = o.h || 0.74;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = box(0.05, h, 0.05, '#7a4a32'); at(l, sx * (w / 2 - 0.08), 0, sz * (d / 2 - 0.08)); g.add(l); }
  const cl = box(w + 0.1, 0.3, d + 0.1, toon(ginghamTex(o.color || '#d8413a', {repeat: 3}), {wear: false}), {hull: 0.01}); at(cl, 0, h - 0.28, 0); g.add(cl);
  return g;
}
// Watermelon: whole (striped) or a cut half showing red flesh and seeds.
let _melon;
export function watermelon(r = 0.22, o = {}) {
  if (!_melon) { const c = canvas(256, 128), x = c.getContext('2d'); x.fillStyle = '#4f9a3a'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#2f6a2a';
    for (let i = 0; i < 12; i++) { x.beginPath(); for (let y = 0; y <= 128; y += 8) x.lineTo(i * 21.3 + Math.sin(y * 0.2 + i) * 4, y); for (let y = 128; y >= 0; y -= 8) x.lineTo(i * 21.3 + 9 + Math.sin(y * 0.2 + i) * 4, y); x.fill(); }
    _melon = texFrom(c); }
  const g = new THREE.Group();
  if (!o.cut) { const b = ball(r, toon(_melon, {wear: false}), {sy: 0.85, hull: 0.01}); b.position.y = r * 0.85; g.add(b); return g; }
  const geo = new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); const sh = ink(geo, toon(_melon, {wear: false}), {hull: 0.01, edges: false}); sh.rotation.x = Math.PI; sh.position.y = r; sh.scale.y = 0.85; g.add(sh);
  const face = cyl(r * 0.98, r * 0.98, 0.012, '#e8433a', {seg: 24, hull: 0.006}); at(face, 0, r - 0.006, 0); g.add(face);
  const rind = new THREE.Mesh(new THREE.RingGeometry(r * 0.86, r * 0.98, 32), new THREE.MeshBasicMaterial({color: '#f3f0d0'})); rind.rotation.x = -Math.PI / 2; rind.position.y = r + 0.008; g.add(rind);
  const rr = rng(o.seed || 4); for (let i = 0; i < 12; i++) { const a = rr() * 6.28, d = r * (0.2 + rr() * 0.5); const s = ball(0.012, INK, {sy: 0.5, hull: 0}); at(s, Math.cos(a) * d, r + 0.01, Math.sin(a) * d); g.add(s); }
  return g;
}
// Plain chair (seat, back, four legs).
export function chair(color = '#4f6a7a') {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = box(0.04, 0.45, 0.04, '#3a3a40', {hull: 0.005}); at(l, sx * 0.19, 0, sz * 0.19); g.add(l); }
  const seat = box(0.46, 0.06, 0.46, color, {hull: 0.008}); at(seat, 0, 0.45, 0); g.add(seat);
  const back = box(0.46, 0.5, 0.05, color, {hull: 0.008}); at(back, 0, 0.5, -0.21); g.add(back);
  return g;
}
// Smartphone held big: a group chat with bubbles (lines: [[text, mine], ...]) and a title bar.
export function chatPhone(title, lines, o = {}) {
  const g = new THREE.Group(); const w = o.w || 0.5, h = w * 1.9;
  g.add(box(w, h, 0.04, '#2b2b33', {center: true, hull: 0.01}));
  const c = canvas(500, 950), x = c.getContext('2d');
  x.fillStyle = '#efe6d8'; x.fillRect(0, 0, 500, 950); x.fillStyle = '#2f8a5a'; x.fillRect(0, 0, 500, 110);
  x.fillStyle = '#fff'; x.font = '800 38px "Inter Display"'; x.fillText(title, 28, 72);
  if (o.badge) { x.fillStyle = '#d8312a'; x.beginPath(); x.arc(440, 56, 34, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '900 30px "Inter Display"'; x.textAlign = 'center'; x.fillText(o.badge, 440, 67); x.textAlign = 'left'; }
  let y = 150; for (const [t, mine] of lines) { x.font = '700 30px "Inter Display"'; const tw = Math.min(400, x.measureText(t).width + 40); const bx = mine ? 470 - tw : 30;
    x.fillStyle = mine ? '#c8f0b0' : '#ffffff'; x.beginPath(); x.roundRect(bx, y, tw, 64, 18); x.fill(); x.strokeStyle = 'rgba(53,31,34,0.25)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = INK; x.fillText(t, bx + 20, y + 42); y += 82; }
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.92), new THREE.MeshBasicMaterial({map: texFrom(c)})); scr.position.z = 0.022; g.add(scr);
  return g;
}
// Wedding backdrop (pelaminan): a panel with a carved gold frame, flower bunches and a low stage.
export function pelaminan(o = {}) {
  const g = new THREE.Group(); const w = o.w || 4.2;
  const st = box(w, 0.3, 2.0, toon('#8a2a36', {paint: {seed: 251}})); g.add(st);
  const back = box(w, 2.8, 0.12, toon(o.color || '#f3e3c8', {paint: {seed: 252}})); at(back, 0, 0.3, -0.95); g.add(back);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.06, 8, 40, Math.PI), toon('#d8a83a')); arch.position.set(0, 1.55, -0.86); g.add(arch);
  for (const s of [-1, 1]) { const col = cyl(0.08, 0.08, 1.25, '#d8a83a', {hull: 0.01}); at(col, s * 1.25, 0.3, -0.86); g.add(col); }
  const rr = rng(9); for (let i = 0; i < 26; i++) { const a = rr() * Math.PI, side = i % 2 ? 1 : -1;
    const f = ball(0.09 + rr() * 0.05, ['#e8737a', '#fbf6ea', '#f2d24a', '#e8a0b8'][i % 4], {seg: 10, hull: 0.008}); const big = i < 14;
    if (big) at(f, Math.cos(a) * 1.25, 1.55 + Math.sin(a) * 1.25, -0.8); else at(f, side * (w / 2 - 0.25 - rr() * 0.3), 0.4 + rr() * 2.2, -0.82); g.add(f); }
  const bench = box(1.6, 0.45, 0.55, toon('#d8a83a', {paint: {seed: 253}})); at(bench, 0, 0.3, -0.5); g.add(bench);
  const cush = box(1.5, 0.12, 0.5, '#8a2a36'); at(cush, 0, 0.75, -0.48); g.add(cush);
  return g;
}
// Big digital countdown board: dark panel with glowing digits.
export function digitalBoard(text, w = 2.4, h = 0.8, o = {}) {
  const g = new THREE.Group(); g.add(box(w + 0.16, h + 0.16, 0.12, '#2b2b33', {center: true, hull: 0.012}));
  const c = canvas(1024, Math.round(1024 * h / w)), x = c.getContext('2d'); x.fillStyle = '#111318'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = o.color || '#ff5a4a'; x.shadowColor = o.color || '#ff5a4a'; x.shadowBlur = 30; x.font = `800 ${Math.round(c.height * 0.72)}px "JetBrains Mono", monospace`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 512, c.height * 0.55);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: texFrom(c)})); scr.position.z = 0.065; g.add(scr);
  return g;
}

// ---------- "Roy Sullivan, disambar petir 7 kali" ----------
// Fire lookout tower: four legs with cross braces, a cabin with windows and a pyramid roof, stairs.
export function lookoutTower(h = 4.2) {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = box(0.14, h, 0.14, toon('#7a5236', {paint: {seed: 261}})); at(l, sx * 0.9, 0, sz * 0.9); g.add(l); }
  for (let k = 0; k < 3; k++) for (const [rx, rz, ry] of [[0, -0.9, 0], [0, 0.9, 0], [-0.9, 0, Math.PI / 2], [0.9, 0, Math.PI / 2]]) {
    const b = box(2.4, 0.07, 0.07, '#8a6242', {hull: 0.006}); const y = 0.5 + k * h / 3; at(b, rx, y, rz, ry, 0, k % 2 ? 0.6 : -0.6); g.add(b); }
  const floor = box(2.4, 0.15, 2.4, toon('#8a6242', {paint: {planks: 6, seed: 262}})); at(floor, 0, h, 0); g.add(floor);
  const cab = box(2.0, 1.4, 2.0, toon('#e8dcc0', {paint: {seed: 263}})); at(cab, 0, h + 0.15, -0.0); g.add(cab);
  for (const [x, z, ry] of [[0, 1.01, 0], [1.01, 0, Math.PI / 2], [-1.01, 0, Math.PI / 2]]) { const w = box(1.3, 0.6, 0.03, '#9cc6e6', {hull: 0.006}); at(w, x, h + 0.75, z, ry); g.add(w); }
  const roof = cone(1.7, 0.9, toon('#5a6a4a', {paint: {seed: 264}}), {seg: 4}); roof.rotation.y = Math.PI / 4; roof.position.set(0, h + 1.55, 0); g.add(roof);
  const rod = cyl(0.02, 0.02, 0.8, '#3a3a40', {hull: 0.004}); at(rod, 0, h + 2.35, 0); g.add(rod);
  return g;
}
// Metal bucket full of water.
export function bucket(o = {}) {
  const g = new THREE.Group(); const c = o.color || '#9aa8b4';
  g.add(cyl(0.16, 0.12, 0.3, toon(c, {paint: {seed: 265}}), {seg: 20, hull: 0.008}));
  const w = cyl(0.15, 0.15, 0.01, new THREE.MeshBasicMaterial({color: '#7fc4e8'}), {seg: 20, hull: 0}); at(w, 0, 0.26, 0); g.add(w);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 5, 20, Math.PI), new THREE.MeshBasicMaterial({color: INK})); h.position.y = 0.3; g.add(h);
  return g;
}
// Cartoon brown bear on four legs (or standing up with o.stand).
export function bear(o = {}) {
  const g = new THREE.Group(); const c = o.color || '#6a4a32', m = toon(c, {paint: {seed: 266}});
  const body = ball(0.55, m, {sx: 1.4, sy: 0.95, sz: 0.9, hull: 0.02}); at(body, 0, 0.75, 0); g.add(body);
  const head = ball(0.32, m, {hull: 0.015}); at(head, 0.75, 1.05, 0); g.add(head);
  const snout = ball(0.14, '#c9a27a', {sx: 1.3, sy: 0.9, hull: 0.008}); at(snout, 1.02, 1.0, 0); g.add(snout);
  const nose = ball(0.05, INK, {hull: 0}); at(nose, 1.17, 1.04, 0); g.add(nose);
  for (const sz of [-1, 1]) { const ear = ball(0.09, m, {hull: 0.006}); at(ear, 0.68, 1.33, sz * 0.2); g.add(ear); const eye = ball(0.035, INK, {hull: 0}); at(eye, 0.98, 1.15, sz * 0.12); g.add(eye); }
  const legs = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.13, 0.12, 0.55, m, {hull: 0.01}); at(l, sx * 0.45, 0, sz * 0.28); g.add(l); legs.push(l); }
  return {group: g, legs};
}
// Fishing rod with a line hanging from the tip (rod along +y, tip at the top).
export function fishingRod(len = 1.8) {
  const g = new THREE.Group();
  const rod = cyl(0.012, 0.02, len, '#3a3a40', {hull: 0.004}); g.add(rod);
  const reel = cyl(0.04, 0.04, 0.04, '#c9a25a', {hull: 0.004, center: true}); reel.rotation.z = Math.PI / 2; reel.position.set(0.03, 0.3, 0); g.add(reel);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 1.2, 4), new THREE.MeshBasicMaterial({color: '#fbf6ea'})); line.position.set(0, len - 0.6, 0); g.add(line);
  return g;
}
// 3D park-ranger campaign hat (for the museum case); o.burnt adds soot and holes.
export function rangerHat(o = {}) {
  const g = new THREE.Group(); const c = o.burnt ? '#8a7050' : '#c9a26a';
  const brim = cyl(0.3, 0.3, 0.02, toon(c, {paint: {seed: 267, stains: o.burnt ? 30 : 4}}), {seg: 28, hull: 0.008}); g.add(brim);
  const crown = cone(0.17, 0.2, toon(c, {paint: {seed: 268, stains: o.burnt ? 30 : 4}}), {seg: 4}); crown.rotation.y = Math.PI / 4; crown.position.y = 0.12; g.add(crown);
  const band = cyl(0.165, 0.165, 0.04, '#5a3a26', {seg: 4, hull: 0.004}); band.rotation.y = Math.PI / 4; band.position.y = 0.02; g.add(band);
  if (o.burnt) for (let i = 0; i < 4; i++) { const h = cyl(0.035, 0.035, 0.025, '#2b2326', {hull: 0}); at(h, Math.cos(i * 1.7) * 0.22, 0.004, Math.sin(i * 1.7) * 0.22); g.add(h); }
  return g;
}

// ---------- "Kalau semua serangga punah" ----------
const wingMat = () => new THREE.MeshBasicMaterial({color: '#e8f6ff', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false});
const wingPlane = (w, h, mat) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 16), mat); m.scale.set(w, h, 1); return m; };
// Insects, about 1 unit long at scale 1 (scale them down in the scene). Each returns {group, wings} — flap the wings with flap(t).
function insect(parts, wings) { const g = new THREE.Group(); parts.forEach((p) => g.add(p)); wings.forEach((w) => g.add(w)); return {group: g, wings, flap(t) { wings.forEach((w, i) => { w.rotation.x = (i % 2 ? -1 : 1) * (0.4 + Math.sin(t * 40) * 0.5) + (w.userData.rx || 0); }); }}; }
let _beeTex;
export function bee() {
  if (!_beeTex) { const c = canvas(128, 64), x = c.getContext('2d'); x.fillStyle = '#f2c23a'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#2b2326'; for (let i = 0; i < 4; i++) x.fillRect(20 + i * 26, 0, 12, 64); _beeTex = texFrom(c); }
  const body = ball(0.3, toon(_beeTex, {wear: false}), {sx: 1.5, sy: 1, sz: 1, hull: 0.02}); body.rotation.y = Math.PI / 2;
  const head = ball(0.2, '#2b2326', {hull: 0.015}); at(head, 0, 0.02, 0.45);
  const eyes = [-1, 1].map((s) => { const e = ball(0.07, '#fbfbf8', {hull: 0}); at(e, s * 0.1, 0.08, 0.6); return e; });
  const st = cone(0.06, 0.18, '#2b2326', {hull: 0.006}); st.rotation.x = -Math.PI / 2; st.position.z = -0.42;
  const m = wingMat(); const wings = [-1, 1].map((s) => { const w = new THREE.Group(); const p = wingPlane(0.32, 0.18, m); p.position.set(s * 0.3, 0, 0); p.rotation.x = Math.PI / 2; w.add(p); w.position.set(0, 0.25, 0.05); w.rotation.z = s * 0.3; return w; });
  const r = insect([body, head, ...eyes, st], wings); r.flap = (t) => wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.3 + Math.sin(t * 50) * 0.6); }); return r;
}
export function butterfly(color = '#e8737a') {
  const body = ball(0.08, '#2b2326', {sx: 1, sy: 1, sz: 5, hull: 0.01});
  const wings = [-1, 1].map((s) => { const w = new THREE.Group(); const m = toon(color, {wear: false}); m.side = THREE.DoubleSide;
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), m); a.position.set(s * 0.3, 0, 0.15); a.rotation.x = -Math.PI / 2; w.add(a);
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), m); b.position.set(s * 0.22, 0, -0.22); b.rotation.x = -Math.PI / 2; w.add(b);
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), new THREE.MeshBasicMaterial({color: '#fbf6ea', side: THREE.DoubleSide})); d.position.set(s * 0.32, 0.005, 0.15); d.rotation.x = -Math.PI / 2; w.add(d);
    return w; });
  const r = insect([body], wings); r.flap = (t) => wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (Math.sin(t * 14) * 0.7 + 0.2); }); return r;
}
export function ant(color = '#3a2a26') {
  const parts = [[0, 0.22, 0.13], [0.0, 0.16, 0.1], [-0.33, 0.2, 0.17]].map(([z, r], i) => { const b = ball(r, color, {hull: 0.012}); at(b, 0, 0.25, [0.38, 0.05, -0.33][i]); return b; });
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = 0.12 - Math.floor(i / 2) * 0.12; const l = cyl(0.015, 0.015, 0.32, color, {hull: 0}); at(l, s * 0.1, 0.0, z, 0, 0, s * 0.7); parts.push(l); }
  for (const s of [-1, 1]) { const a = cyl(0.012, 0.012, 0.3, color, {hull: 0}); at(a, s * 0.05, 0.35, 0.48, 0, 0.6, s * 0.4); parts.push(a); }
  return insect(parts, []);
}
export function mosquito() {
  const body = ball(0.07, '#4a4048', {sx: 1, sy: 1, sz: 5, hull: 0.008});
  const head = ball(0.07, '#4a4048', {hull: 0.006}); at(head, 0, 0.02, 0.38);
  const nose = cyl(0.008, 0.008, 0.3, '#2b2326', {hull: 0}); at(nose, 0, 0.0, 0.42, 0, Math.PI / 2 + 0.3);
  const legs = []; for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; const l = cyl(0.008, 0.008, 0.5, '#4a4048', {hull: 0}); at(l, s * 0.05, -0.02, 0.15 - Math.floor(i / 2) * 0.15, 0, 0, s * 2.4); legs.push(l); }
  const m = wingMat(); const wings = [-1, 1].map((s) => { const w = new THREE.Group(); const p = wingPlane(0.3, 0.1, m); p.position.set(s * 0.3, 0, 0); p.rotation.x = Math.PI / 2; w.add(p); w.position.set(0, 0.06, 0.05); return w; });
  const r = insect([body, head, nose, ...legs], wings); r.flap = (t) => wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (Math.sin(t * 60) * 0.5); }); return r;
}
export function beetle(color = '#3a5a3a') {
  const shell = ball(0.3, toon(color, {emissive: '#203020', emissiveIntensity: 0.2}), {sx: 1, sy: 0.6, sz: 1.25, hull: 0.015}); at(shell, 0, 0.2, 0);
  const line = box(0.01, 0.2, 0.7, INK, {hull: 0}); at(line, 0, 0.2, 0); 
  const head = ball(0.14, '#2b2326', {hull: 0.01}); at(head, 0, 0.18, 0.4);
  const parts = [shell, line, head]; for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = 0.15 - Math.floor(i / 2) * 0.15; const l = cyl(0.02, 0.02, 0.3, '#2b2326', {hull: 0}); at(l, s * 0.25, 0.0, z, 0, 0, s * 0.8); parts.push(l); }
  return insect(parts, []);
}
// A tiny cape (for hero insects).
export function cape(color = '#d8413a') { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.5), new THREE.MeshBasicMaterial({color, side: THREE.DoubleSide})); m.position.set(0, 0.25, -0.35); m.rotation.x = -0.9; return m; }
// Simple cartoon animals.
export function bird(color = '#4f8fc8') {
  const g = new THREE.Group(); const b = ball(0.3, color, {sx: 1.2, sy: 1, sz: 1, hull: 0.015}); at(b, 0, 0.35, 0); g.add(b);
  const h = ball(0.2, color, {hull: 0.012}); at(h, 0.3, 0.62, 0); g.add(h);
  const bk = cone(0.07, 0.18, '#f2a93a', {hull: 0.006}); bk.rotation.z = -Math.PI / 2; bk.position.set(0.48, 0.62, 0); g.add(bk);
  for (const s of [-1, 1]) { const e = ball(0.04, INK, {hull: 0}); at(e, 0.42, 0.7, s * 0.1); g.add(e); const w = ball(0.16, shade(color, -0.1), {sx: 1.3, sy: 0.5, sz: 0.6, hull: 0.01}); at(w, -0.05, 0.4, s * 0.25); g.add(w); }
  for (const s of [-1, 1]) { const l = cyl(0.015, 0.015, 0.2, '#f2a93a', {hull: 0}); at(l, 0, 0.0, s * 0.1); g.add(l); }
  return g;
}
export function frog(color = '#6abf4f') {
  const g = new THREE.Group(); const b = ball(0.3, color, {sx: 1.2, sy: 0.75, sz: 1, hull: 0.015}); at(b, 0, 0.22, 0); g.add(b);
  for (const s of [-1, 1]) { const e = ball(0.11, color, {hull: 0.01}); at(e, s * 0.16, 0.46, 0.12); g.add(e); const p = ball(0.06, '#fbfbf8', {hull: 0}); at(p, s * 0.16, 0.5, 0.2); g.add(p); const q = ball(0.03, INK, {hull: 0}); at(q, s * 0.16, 0.51, 0.25); g.add(q);
    const leg = ball(0.13, shade(color, -0.1), {sx: 1, sy: 0.5, sz: 1.4, hull: 0.01}); at(leg, s * 0.28, 0.08, -0.05); g.add(leg); }
  const m = box(0.3, 0.02, 0.02, INK, {hull: 0}); at(m, 0, 0.26, 0.29); g.add(m);
  return g;
}
export function lizard(color = '#8ab04a') {
  const g = new THREE.Group(); const b = ball(0.18, color, {sx: 2.4, sy: 0.6, sz: 0.9, hull: 0.012}); at(b, 0, 0.12, 0); g.add(b);
  const h = ball(0.13, color, {sx: 1.4, sy: 0.8, sz: 1, hull: 0.01}); at(h, 0.5, 0.15, 0); g.add(h);
  const tail = cone(0.08, 0.6, color, {hull: 0.008}); tail.rotation.z = Math.PI / 2; tail.position.set(-0.38, 0.12, 0); g.add(tail);
  for (const s of [-1, 1]) { const e = ball(0.035, INK, {hull: 0}); at(e, 0.58, 0.22, s * 0.08); g.add(e); for (const x of [-0.2, 0.25]) { const l = cyl(0.025, 0.025, 0.14, color, {hull: 0.004}); at(l, x, 0.0, s * 0.15, 0, s * 0.6); g.add(l); } }
  return g;
}
// Cacao tree: a trunk with big ridged pods growing straight from it, a leafy crown.
export function cacaoTree(o = {}) {
  const g = new THREE.Group(); const h = o.h || 2.4;
  g.add(cyl(0.14, 0.2, h, toon('#7a5236', {paint: {seed: 401}})));
  const rr = rng(o.seed || 7);
  for (let i = 0; i < 5; i++) { const c = ball(0.7 + rr() * 0.3, '#4f8a4a', {seg: 12, hull: 0.03}); at(c, (rr() - 0.5) * 1.2, h + (rr() - 0.3) * 0.5, (rr() - 0.5) * 0.8); g.add(c); }
  const pods = []; for (let i = 0; i < (o.pods ?? 6); i++) { const a = i * 2.1, y = 0.6 + (i % 3) * 0.45; const p = ball(0.1, ['#e8a83a', '#c95a2a', '#d8c03a'][i % 3], {sx: 0.8, sy: 1.6, sz: 0.8, hull: 0.008}); at(p, Math.cos(a) * 0.2, y, Math.sin(a) * 0.2); g.add(p); pods.push(p); }
  g.userData.pods = pods; return g;
}
// Fruit: apple, mango, tomato (small balls with a leaf).
export function fruit(kind = 'apple') {
  const g = new THREE.Group(); const c = {apple: '#d8413a', mango: '#f2a93a', tomato: '#e8433a', melon: '#4f9a3a'}[kind];
  const s = {apple: [1, 0.95, 1], mango: [0.8, 1.15, 0.8], tomato: [1, 0.8, 1], melon: [1.3, 1, 1]}[kind];
  const b = ball(0.12, c, {sx: s[0], sy: s[1], sz: s[2], hull: 0.008}); at(b, 0, 0.12, 0); g.add(b);
  const lf = ball(0.04, '#4f8a4a', {sx: 1.6, sy: 0.4, sz: 0.8, hull: 0.004}); at(lf, 0.03, 0.25, 0); g.add(lf);
  return g;
}
// A pile of dry leaves (grows with scale.y), a brown poop swirl, green stink waves.
export function leafPile(r = 0.8, seed = 3) {
  const g = new THREE.Group(); const rr = rng(seed);
  for (let i = 0; i < 26; i++) { const l = ball(0.12, ['#c9822a', '#a8642a', '#d8a83a', '#8a5a2a'][i % 4], {sx: 1.6, sy: 0.25, sz: 1, seg: 8, hull: 0.006}); const a = rr() * 6.28, d = rr() * r; at(l, Math.cos(a) * d, rr() * 0.5 * (1 - d / r) + 0.05, Math.sin(a) * d, rr() * 6, (rr() - 0.5) * 0.6); g.add(l); }
  return g;
}
export function poop() {
  const g = new THREE.Group(); [[0.16, 0], [0.12, 0.09], [0.07, 0.17]].forEach(([r, y]) => { const b = ball(r, '#7a4a2a', {sy: 0.55, hull: 0.008}); at(b, 0, y + r * 0.4, 0); g.add(b); }); return g;
}
// Mosquito coil (obat nyamuk) on a small stand.
export function mosquitoCoil() {
  const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 6, r = 0.04 + i / 80 * 0.14; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.012, 5), toon('#3a7a4a', {wear: false})); tube.position.y = 0.03; g.add(tube);
  const st = cyl(0.2, 0.2, 0.02, '#9aa8b4', {hull: 0.005}); g.add(st); return g;
}
// Food-chain tower: labelled blocks stacked bottom to top; fall(u) knocks them over once the bottom one is gone.
export function chainTower(labels, o = {}) {
  const g = new THREE.Group(); const cols = ['#e8a83a', '#6abf4f', '#8ab04a', '#4f8fc8', '#c95a2a'];
  const blocks = labels.map((t, i) => { const b = sign(t, 1.2, 0.5, {bg: cols[i % cols.length], fg: '#351f22', frame: '#351f22', depth: 0.5}); at(b, 0, 0.25 + i * 0.52, 0); g.add(b); return b; });
  return {group: g, blocks, fall(u) { blocks.forEach((b, i) => { if (i === 0) { b.visible = u <= 0; return; } const k = Math.max(0, Math.min(1, u * 1.4 - i * 0.08)); b.position.set(k * (0.5 + i * 0.35), Math.max(0.25, 0.25 + i * 0.52 - k * k * (i * 0.52 + 0.3)), k * 0.3 * (i % 2 ? 1 : -1)); b.rotation.z = -k * (0.6 + i * 0.25); }); }};
}

// ---------- "Kalau suhu Bumi turun 30 derajat" ----------
// Monas: a tapering white obelisk on a square base cup, topped by a gold flame.
export function monas(h = 9) {
  const g = new THREE.Group();
  const base = box(4.2, 0.6, 4.2, toon('#e8e0d0', {paint: {seed: 601}})); g.add(base);
  const cup = cyl(1.3, 1.7, 1.4, toon('#f3efe6', {paint: {seed: 602}}), {seg: 4}); cup.rotation.y = Math.PI / 4; at(cup, 0, 0.6, 0); g.add(cup);
  const cup2 = cyl(1.8, 1.25, 0.25, toon('#e8e0d0', {paint: {seed: 603}}), {seg: 4}); cup2.rotation.y = Math.PI / 4; at(cup2, 0, 2.0, 0); g.add(cup2);
  const shaft = cyl(0.35, 0.6, h, toon('#f6f2ea', {paint: {seed: 604}}), {seg: 4}); shaft.rotation.y = Math.PI / 4; at(shaft, 0, 2.25, 0); g.add(shaft);
  const top = cyl(0.55, 0.4, 0.35, '#c9a25a', {seg: 4}); top.rotation.y = Math.PI / 4; at(top, 0, 2.25 + h, 0); g.add(top);
  const flame = ball(0.45, toon('#f2c23a', {emissive: '#c98a1a', emissiveIntensity: 0.5}), {sy: 1.5, hull: 0.02}); at(flame, 0, 2.25 + h + 0.9, 0); g.add(flame);
  const tip = cone(0.25, 0.6, toon('#f2c23a', {emissive: '#c98a1a', emissiveIntensity: 0.5})); at(tip, 0, 2.25 + h + 1.4, 0); g.add(tip);
  return g;
}
// Big thermometer with a red column; set(v) shows v degrees (−40..40) and the label.
export function thermometer(h = 2.0) {
  const g = new THREE.Group();
  const tube = cyl(0.12, 0.12, h, new THREE.MeshBasicMaterial({color: '#f3f6f8', transparent: true, opacity: 0.35, depthWrite: false}), {hull: 0.012}); at(tube, 0, 0.2, 0); g.add(tube);
  const bulb = ball(0.22, '#d8312a', {hull: 0.012}); at(bulb, 0, 0.18, 0); g.add(bulb);
  const col = cyl(0.07, 0.07, 1, '#d8312a', {hull: 0}); at(col, 0, 0.2, 0.02); g.add(col);
  for (let i = 0; i <= 8; i++) { const tk = box(0.1, 0.015, 0.01, INK, {hull: 0}); at(tk, 0.1, 0.3 + i * (h - 0.25) / 8, 0.12); g.add(tk); }
  const red = new THREE.MeshBasicMaterial({color: '#d8312a'}); const fill = (o) => o.traverse((m) => { if (m.isMesh && !(m.material && m.material.side === THREE.BackSide)) m.material = red; }); fill(col); fill(bulb);
  return {group: g, set(v) { const u = Math.max(0.02, Math.min(1, (v + 40) / 80)); col.scale.y = u * (h - 0.1); red.color.set(v < 5 ? '#4f8fc8' : '#d8312a'); }};
}
// Rice cooker (magic com): white round body, a domed lid with a handle, a small orange lamp.
export function riceCooker(s = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.22, 0.2, 0.28, toon('#fbfbf8', {wear: false}), {seg: 24, hull: 0.01}));
  const lid = ball(0.22, toon('#fbfbf8', {wear: false}), {sy: 0.45, hull: 0.01}); at(lid, 0, 0.28, 0); g.add(lid);
  const hd = box(0.14, 0.04, 0.05, '#7a8a9a', {hull: 0.005}); at(hd, 0, 0.38, 0); g.add(hd);
  const band = cyl(0.225, 0.225, 0.04, '#e0626e', {seg: 24, hull: 0}); at(band, 0, 0.12, 0); g.add(band);
  const lamp = ball(0.025, new THREE.MeshBasicMaterial({color: '#ffa53a'}), {hull: 0}); at(lamp, 0, 0.18, 0.21); g.add(lamp);
  const glow = glowSprite('#ffb86a', 0.6); glow.position.y = 0.25; g.add(glow);
  g.scale.setScalar(s); return g;
}
// Electric fan (kipas angin) on a stand.
export function fan() {
  const g = new THREE.Group(); g.add(cyl(0.2, 0.22, 0.04, '#7fc4e8', {hull: 0.006}));
  const pole = cyl(0.025, 0.025, 1.0, '#c9ccd0', {hull: 0.004}); g.add(pole);
  const head = new THREE.Group(); head.position.set(0, 1.05, 0); g.add(head);
  const cage = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 6, 24), new THREE.MeshBasicMaterial({color: '#7fc4e8'})); head.add(cage);
  const blades = new THREE.Group(); head.add(blades); for (let i = 0; i < 3; i++) { const b = ball(0.09, '#7fc4e8', {sx: 1, sy: 2, sz: 0.15, hull: 0.004}); const p = new THREE.Group(); b.position.y = 0.1; p.add(b); p.rotation.z = i * 2.09; blades.add(p); }
  g.userData.blades = blades; return g;
}
// Rice plants in a row (green), frozen(u) turns them pale blue and white tipped.
export function paddy(n = 8, o = {}) {
  const g = new THREE.Group(); const mats = []; const rr = rng(o.seed || 5);
  for (let i = 0; i < n; i++) { const m = toon('#6abf4f', {wear: false}); mats.push(m); const cl = new THREE.Group();
    for (let k = 0; k < 5; k++) { const l = cone(0.02, 0.45 + rr() * 0.15, m, {hull: 0.004}); l.rotation.z = (k - 2) * 0.18; cl.add(l); }
    at(cl, (i - (n - 1) / 2) * 0.3, 0, 0); g.add(cl); }
  return {group: g, freeze(u) { mats.forEach((m) => m.color.set(new THREE.Color('#6abf4f').lerp(new THREE.Color('#cfe6f2'), u))); }};
}
// Sun ball with a ring of rays.
export function sunRays(r = 0.8) {
  const g = new THREE.Group(); const s = ball(r, new THREE.MeshBasicMaterial({color: '#ffd24a'}), {hull: 0.03}); g.add(s);
  g.add(glowSprite('#ffd86a', r * 5));
  return g;
}
// An arrow (shaft + head) along +y, length L.
export function arrow(L = 1, color = '#f2c23a', w = 0.06) {
  const g = new THREE.Group(); const sh = cyl(w, w, L * 0.75, color, {hull: 0.006}); g.add(sh);
  const hd = cone(w * 2.6, L * 0.25, color, {hull: 0.006}); hd.position.y = L * 0.75; g.add(hd); return g;
}

// ---------- "Permen karet tertelan" ----------
// A piece of chewing gum with a cartoon face: pink lumpy blob, eyes, a mouth that can open (mouth.scale.y).
export function gum(o = {}) {
  const g = new THREE.Group(); const c = o.color || '#f28ab0';
  const b = ball(0.3, toon(c, {wear: false}), {sx: 1.25, sy: 0.9, sz: 0.85, hull: 0.02}); at(b, 0, 0.27, 0); g.add(b);
  for (const [x, y, r] of [[-0.25, 0.42, 0.12], [0.22, 0.45, 0.1], [0.05, 0.5, 0.11]]) { const k = ball(r, toon(c, {wear: false}), {hull: 0.012}); at(k, x, y, 0.05); g.add(k); }
  const eyes = [-1, 1].map((s) => { const w = ball(0.075, '#fbfbf8', {hull: 0.006}); at(w, s * 0.11, 0.36, 0.25); g.add(w); const p = ball(0.035, INK, {hull: 0}); at(p, s * 0.11, 0.36, 0.32); g.add(p); return p; });
  const mouth = ball(0.06, '#8a2a3a', {sx: 1.4, sy: 1, sz: 0.4, hull: 0.004}); at(mouth, 0, 0.2, 0.26); g.add(mouth);
  return {group: g, mouth, eyes, body: b};
}
// A stomach set: a big curved pink wall (half a sphere seen from inside), a pool of green acid with bubbles.
export function stomachSet(r = 4) {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), toon(paintTex('#e8808a', {seed: 701, stains: 30}), {}));
  wall.material.side = THREE.BackSide; wall.position.y = -0.3; g.add(wall);
  for (let i = 0; i < 14; i++) { const fold = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, 0.06, 6, 48, Math.PI * 0.5), toon('#d8606e', {wear: false})); fold.rotation.set(Math.PI / 2 - 0.25 - (i % 3) * 0.2, 0, i * 0.45); fold.position.y = 0.6 + (i % 4) * 0.5; g.add(fold); }
  const acid = cyl(r * 0.8, r * 0.8, 0.06, toon('#9ad04a', {wear: false, emissive: '#4a7a1a', emissiveIntensity: 0.25}), {seg: 32, hull: 0.02}); acid.position.y = 0; g.add(acid);
  return g;
}
// A straight stretch of intestine: a pink tube cut open on the near side, with travelling squeeze rings (update(t)).
export function gutTube(len = 14, r = 1.3) {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28, 1, true, Math.PI * 0.25, Math.PI * 1.5), toon(paintTex('#e8808a', {seed: 702, stains: 30}), {}));
  tube.material.side = THREE.DoubleSide; tube.rotation.z = Math.PI / 2; tube.position.y = r; g.add(tube);
  const floor = box(len, 0.04, r * 1.6, toon('#d8707e', {wear: false}), {edges: false}); at(floor, 0, 0.05, 0); g.add(floor);
  const rings = []; for (let i = 0; i < 6; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, 0.12, 8, 32, Math.PI * 1.5), toon('#c95a6a', {wear: false})); ring.rotation.set(0, Math.PI / 2, Math.PI * 1.25); g.add(ring); rings.push(ring); }
  return {group: g, update(t) { rings.forEach((rg, i) => { const x = ((t * 1.6 + i * len / 6) % len) - len / 2; rg.position.set(x, r, 0); rg.scale.setScalar(0.85 + 0.15 * Math.sin(t * 6 + i)); }); }};
}

// ---------- "Tes umur" (90s nostalgia) ----------
// Dusty cardboard box with open flaps and a marker label.
export function cardboardBox(label = '', o = {}) {
  const g = new THREE.Group(); const w = o.w || 0.8, h = o.h || 0.5, d = o.d || 0.55, c = '#c9a06a';
  g.add(box(w, h, d, toon(c, {paint: {seed: 801, stains: 20}})));
  for (const [x, z, rz, rx] of [[-w / 2, 0, 0.5, 0], [w / 2, 0, -0.5, 0], [0, -d / 2, 0, -0.5], [0, d / 2, 0, 0.5]]) { const f = box(x ? 0.02 : w, 0.02, x ? d : 0.02, c, {hull: 0.004}); const fl = box(x ? 0.3 : w * 0.96, 0.01, x ? d * 0.96 : 0.3, toon('#d8b07a', {wear: false}), {hull: 0.004}); fl.position.set(x * 1.0 + (x ? Math.sign(x) * 0.13 : 0), h + 0.08, z + (z ? Math.sign(z) * 0.13 : 0)); fl.rotation.set(rx, 0, rz); g.add(fl); }
  if (label) { const s = sign(label, w * 0.9, 0.16, {bg: '#d8b07a', fg: '#351f22', frame: '#c9a06a', depth: 0.005, wear: false}); at(s, 0, h * 0.5, d / 2 + 0.01); g.add(s); }
  return g;
}
// Audio cassette: dark shell, label, two reels, a loop of loose tape.
export function cassette(s = 1) {
  const g = new THREE.Group(); g.add(box(0.4, 0.25, 0.04, '#2b2b33', {center: true, hull: 0.006}));
  const lb = box(0.34, 0.12, 0.005, '#f2d24a', {center: true, hull: 0}); lb.position.set(0, 0.04, 0.022); g.add(lb);
  for (const x of [-0.08, 0.08]) { const r = cyl(0.035, 0.035, 0.01, '#fbf6ea', {center: true, hull: 0}); r.rotation.x = Math.PI / 2; r.position.set(x, -0.03, 0.024); g.add(r); }
  const tape = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.006, 4, 20), new THREE.MeshBasicMaterial({color: '#4a2a1a'})); tape.position.set(0.05, -0.16, 0.0); tape.scale.y = 1.6; g.add(tape);
  g.scale.setScalar(s); return g;
}
export function pencil() { const g = new THREE.Group(); const b = cyl(0.012, 0.012, 0.28, '#f2c23a', {hull: 0.003, seg: 6}); g.add(b); const t = cone(0.012, 0.04, '#e8d0a8', {hull: 0.002, seg: 6}); t.position.y = 0.28; g.add(t); const e = cyl(0.013, 0.013, 0.03, '#e8737a', {hull: 0.002}); e.position.y = -0.03; g.add(e); return g; }
// Old CRT TV on a stand; the screen shows static ("semut") that can clear: setClear(u).
export function crtTV() {
  const g = new THREE.Group(); const stand = box(0.8, 0.5, 0.5, toon('#7a5236', {paint: {planks: 3, seed: 802}})); g.add(stand);
  const body = box(0.75, 0.6, 0.6, toon('#4a4a52', {paint: {seed: 803}})); at(body, 0, 0.5, 0); g.add(body);
  const texs = [0, 1, 2].map((k) => { const c = canvas(128, 96), x = c.getContext('2d'); const r = rng(k + 3); for (let i = 0; i < 128 * 96 / 4; i++) { const v = Math.floor(r() * 255); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect((i % 64) * 2, Math.floor(i / 64) * 2, 2, 2); } return texFrom(c); });
  const clean = (() => { const c = canvas(128, 96), x = c.getContext('2d'); x.fillStyle = '#7fc4e8'; x.fillRect(0, 0, 128, 96); x.fillStyle = '#3fb06a'; x.fillRect(0, 60, 128, 36); x.fillStyle = '#f2d24a'; x.beginPath(); x.arc(96, 28, 14, 0, 7); x.fill(); return texFrom(c); })();
  const mat = new THREE.MeshBasicMaterial({map: texs[0]}); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.44), mat); scr.position.set(0, 0.8, 0.305); g.add(scr);
  for (const s of [-1, 1]) { const a = cyl(0.008, 0.008, 0.5, '#9aa8b4', {hull: 0}); at(a, s * 0.08, 1.1, 0, 0, 0, s * 0.5); g.add(a); }
  let clear = 0; return {group: g, update(t) { mat.map = clear > 0.5 ? clean : texs[Math.floor(t * 15) % 3]; }, setClear(u) { clear = u; }};
}
// Roof antenna: a pole with crossbars.
export function antenna() { const g = new THREE.Group(); g.add(cyl(0.025, 0.025, 2.0, '#9aa8b4', {hull: 0.005})); for (let i = 0; i < 4; i++) { const b = cyl(0.012, 0.012, 1.0 - i * 0.18, '#9aa8b4', {hull: 0.004}); at(b, 0, 1.4 + i * 0.15, 0, 0, Math.PI / 2, 0); b.rotation.set(Math.PI / 2, 0, 0); b.position.set(0, 1.4 + i * 0.15, -(1.0 - i * 0.18) / 2); g.add(b); } return g; }
// Rotary home phone on a small table.
export function homePhone(color = '#c9353a') {
  const g = new THREE.Group(); const t = box(0.5, 0.75, 0.4, toon('#8a5a3a', {paint: {planks: 3, seed: 804}})); g.add(t);
  const b = box(0.26, 0.1, 0.22, color, {hull: 0.006}); at(b, 0, 0.75, 0); g.add(b);
  const dial = cyl(0.07, 0.07, 0.015, '#fbf6ea', {hull: 0.004}); at(dial, 0, 0.86, 0.03, 0, -0.5); g.add(dial);
  const hs = box(0.3, 0.05, 0.07, color, {hull: 0.006}); at(hs, 0, 0.87, -0.05); g.add(hs); g.userData.handset = hs; return g;
}
// Wartel booth: a wooden booth with a glass door and a WARTEL sign.
export function wartelBooth() {
  const g = new THREE.Group(); const c = toon('#e8dcc0', {paint: {seed: 805}});
  const back = box(1.2, 2.3, 0.08, c); at(back, 0, 0, -0.55); g.add(back);
  for (const s of [-1, 1]) { const side = box(0.08, 2.3, 1.1, c); at(side, s * 0.6, 0, 0); g.add(side); }
  const roof = box(1.3, 0.1, 1.2, '#4f6a7a'); at(roof, 0, 2.3, 0); g.add(roof);
  const ph = box(0.22, 0.32, 0.12, '#2b2b33', {hull: 0.006}); at(ph, 0.3, 1.25, -0.48); g.add(ph);
  return g;
}
// Mosque: square hall, green dome, a minaret with a speaker.
export function mosque() {
  const g = new THREE.Group(); const hall = box(4, 2.6, 4, toon('#f3efe6', {paint: {seed: 806}})); g.add(hall);
  const dome = ball(1.6, toon('#3f8a5a', {wear: false}), {sy: 0.9, hull: 0.03}); at(dome, 0, 2.6, 0); g.add(dome);
  const tip = cone(0.12, 0.6, '#e8c35a'); at(tip, 0, 4.0, 0); g.add(tip);
  const mn = cyl(0.3, 0.35, 6, toon('#f3efe6', {paint: {seed: 807}})); at(mn, 2.6, 0, 1.4); g.add(mn);
  const mt = cone(0.4, 0.9, '#3f8a5a'); at(mt, 2.6, 6, 1.4); g.add(mt);
  const sp = cone(0.15, 0.25, '#9aa8b4'); sp.rotation.z = Math.PI / 2; at(sp, 2.9, 5.2, 1.4, 0, 0, -Math.PI / 2); g.add(sp);
  return g;
}
// Diamond kite with a bow tail.
export function kite(color = '#d8413a') {
  const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(0, 0.45); s.lineTo(0.32, 0.05); s.lineTo(0, -0.5); s.lineTo(-0.32, 0.05); s.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), toon(color, {wear: false})); m.material.side = THREE.DoubleSide; g.add(m);
  const st = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({color: INK, wireframe: true})); g.add(st);
  for (let i = 0; i < 5; i++) { const b = box(0.08, 0.04, 0.01, ['#f2d24a', '#fbf6ea'][i % 2], {hull: 0}); at(b, Math.sin(i) * 0.05, -0.55 - i * 0.14, 0); g.add(b); }
  return g;
}

// ---------- "Tubuhmu bukan tubuh yang sama" ----------
// A body cell with a cartoon face: a soft ball with a darker nucleus spot, eyes and a smile; o.tired adds droopy lids.
export function cell(color = '#f2a0b0', o = {}) {
  const g = new THREE.Group(); const b = ball(0.25, toon(color, {wear: false}), {sy: 0.9, hull: 0.015}); b.position.y = 0.23; g.add(b);
  const nu = ball(0.08, shade(color, -0.25), {hull: 0}); at(nu, 0.1, 0.36, 0.17); g.add(nu);
  for (const s of [-1, 1]) { const w = ball(0.05, '#fbfbf8', {hull: 0.004}); at(w, s * 0.08, 0.27, 0.21); g.add(w); const p = ball(0.025, INK, {hull: 0}); at(p, s * 0.08, 0.27, 0.255); g.add(p);
    if (o.tired) { const lid = box(0.11, 0.03, 0.02, shade(color, -0.1), {hull: 0}); at(lid, s * 0.08, 0.29, 0.26); g.add(lid); } }
  const m = box(0.08, 0.015, 0.01, INK, {hull: 0}); at(m, 0, 0.17, 0.235); g.add(m);
  return g;
}
// Conveyor belt with rollers; update(t) moves the stripes.
export function conveyor(len = 5, w = 0.8) {
  const g = new THREE.Group(); const frame = box(len, 0.7, w, toon('#5a6a7a', {paint: {seed: 901}})); g.add(frame);
  const c = canvas(256, 32), x = c.getContext('2d'); x.fillStyle = '#2b2b33'; x.fillRect(0, 0, 256, 32); x.fillStyle = '#4a4a52'; for (let i = 0; i < 8; i++) x.fillRect(i * 32, 0, 14, 32);
  const tex = texFrom(c); tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(len / 0.6, 1);
  const belt = new THREE.Mesh(new THREE.PlaneGeometry(len, w * 0.9), new THREE.MeshBasicMaterial({map: tex})); belt.rotation.x = -Math.PI / 2; belt.position.y = 0.705; g.add(belt);
  return {group: g, update(t) { tex.offset.x = -t * 0.4; }};
}
// A skin cross-section: layered slab (top layer flakes off).
export function skinSlab(w = 3, d = 1.4) {
  const g = new THREE.Group();
  [['#c95a5a', 0.5], ['#f0b8a0', 0.35], ['#f6d0b8', 0.12]].reduce((y, [c, h]) => { const l = box(w, h, d, toon(c, {paint: {seed: 902 + y * 10}})); at(l, 0, y, 0); g.add(l); return y + h; }, 0);
  return g;
}
// A big cartoon bone (shaft with knobbed ends), lying along x.
export function bone(len = 2.4, r = 0.18) {
  const g = new THREE.Group(); const m = toon('#f3efe0', {paint: {seed: 903, stains: 6}});
  const sh = cyl(r, r, len, m, {center: true}); sh.rotation.z = Math.PI / 2; g.add(sh);
  for (const s of [-1, 1]) for (const z of [-1, 1]) { const k = ball(r * 1.35, m, {hull: 0.015}); at(k, s * len / 2, 0, z * r * 0.9); g.add(k); }
  return g;
}
export function hardHat(color = '#f2c23a') { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(color, {wear: false})); g.add(d); const br = cyl(0.15, 0.15, 0.015, color, {hull: 0.004}); g.add(br); return g; }
export function trafficCone() { const g = new THREE.Group(); const c = cone(0.14, 0.45, '#f2753a', {hull: 0.008}); g.add(c); const s = cyl(0.09, 0.11, 0.06, '#fbf6ea', {hull: 0}); at(s, 0, 0.18, 0); g.add(s); const b = box(0.34, 0.04, 0.34, '#f2753a', {hull: 0.004}); g.add(b); return g; }
export function broom() { const g = new THREE.Group(); const st = cyl(0.02, 0.02, 1.3, '#c9a06a', {hull: 0.004}); g.add(st); const hd = cone(0.16, 0.35, '#e8c35a', {hull: 0.006}); hd.rotation.z = Math.PI; hd.position.y = 0.05; g.add(hd); return g; }
// Red blood cell: a red disc with a dimple.
export function redCell(r = 0.25) { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(r * 0.7, r * 0.35, 12, 24), toon('#d8312a', {wear: false})); g.add(t); const c = cyl(r * 0.7, r * 0.7, r * 0.25, '#b8221a', {center: true, hull: 0}); c.rotation.x = Math.PI / 2; g.add(c); return g; }
export function partyHat(color = '#7a5aa8') { const g = new THREE.Group(); const c = cone(0.09, 0.24, color, {hull: 0.006}); g.add(c); const p = ball(0.03, '#f2d24a', {hull: 0}); p.position.y = 0.25; g.add(p); return g; }

// ---------- "Kalau HP bisa ngomong jujur" ----------
// A giant smartphone character: the screen shows a face (mood: 'neutral' | 'angry' | 'sad' | 'dying' | 'soft'), the mouth opens while it talks.
export function talkPhone(o = {}) {
  const g = new THREE.Group(); const w = o.w || 0.8, h = w * 1.95;
  const body = box(w, h, 0.09, '#2b2b33', {center: true, hull: 0.015}); g.add(body);
  const cam = ball(0.025, '#4a4a52', {hull: 0}); at(cam, 0, h / 2 - 0.06, 0.046); g.add(cam);
  const faces = {};
  const draw = (mood, open) => { const c = canvas(300, 580), x = c.getContext('2d');
    const bg = {neutral: ['#7fc4e8', '#bfe4ff'], angry: ['#e8737a', '#ffb0a0'], sad: ['#7a8ab0', '#b8c4e0'], dying: ['#5a2a2a', '#a84a3a'], soft: ['#e8c89a', '#fff0d0']}[mood];
    const gr = x.createLinearGradient(0, 0, 0, 580); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); x.fillStyle = gr; x.fillRect(0, 0, 300, 580);
    x.fillStyle = '#fbfbf8'; x.font = '700 22px "Inter Display"'; x.fillText('21:47', 16, 32);
    const bw = mood === 'dying' ? 4 : 30; x.strokeStyle = '#fbfbf8'; x.lineWidth = 3; x.strokeRect(236, 14, 44, 20); x.fillStyle = mood === 'dying' ? '#ff3a3a' : '#fbfbf8'; x.fillRect(239, 17, bw, 14);
    x.fillStyle = '#351f22'; x.strokeStyle = '#351f22'; x.lineWidth = 10; x.lineCap = 'round';
    for (const s of [-1, 1]) { const ex = 150 + s * 60, ey = 250;
      if (mood === 'dying') { x.beginPath(); x.moveTo(ex - 18, ey - 18); x.lineTo(ex + 18, ey + 18); x.moveTo(ex + 18, ey - 18); x.lineTo(ex - 18, ey + 18); x.stroke(); }
      else { x.beginPath(); x.arc(ex, ey, mood === 'soft' ? 14 : 20, 0, 7); x.fill(); x.fillStyle = '#fbfbf8'; x.beginPath(); x.arc(ex - 6, ey - 6, 6, 0, 7); x.fill(); x.fillStyle = '#351f22'; }
      if (mood === 'angry') { x.beginPath(); x.moveTo(ex - s * 30, ey - 28); x.lineTo(ex + s * 22, ey - 52); x.stroke(); }
      if (mood === 'sad' || mood === 'soft') { x.beginPath(); x.moveTo(ex - s * 26, ey - 46); x.lineTo(ex + s * 24, ey - 32); x.stroke(); } }
    x.fillStyle = '#5a1a2a';
    if (open) { x.beginPath(); x.ellipse(150, 350, mood === 'angry' ? 44 : 32, mood === 'angry' ? 36 : 24, 0, 0, 7); x.fill(); x.stroke(); }
    else if (mood === 'sad' || mood === 'dying') { x.beginPath(); x.arc(150, 375, 34, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
    else if (mood === 'soft') { x.beginPath(); x.moveTo(125, 350); x.lineTo(175, 350); x.stroke(); }
    else { x.beginPath(); x.moveTo(115, 345); x.lineTo(185, 345); x.stroke(); }
    return texFrom(c); };
  const mat = new THREE.MeshBasicMaterial({map: draw('neutral', false)}); const scr = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.93), mat); scr.position.z = 0.047; g.add(scr);
  return {group: g, set(mood, open) { const k = mood + (open ? 1 : 0); if (!faces[k]) faces[k] = draw(mood, open); if (mat.map !== faces[k]) { mat.map = faces[k]; mat.needsUpdate = true; } }};
}
// A grid of tiny selfie tiles (all the same face, tilted by a few degrees).
export function selfieGrid(cols = 6, rows = 8) {
  const c = canvas(600, 800), x = c.getContext('2d'); x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, 600, 800);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const cx = 50 + i * 100, cy = 50 + j * 100; x.save(); x.translate(cx, cy); x.rotate(((i + j) % 3 - 1) * 0.04);
    x.fillStyle = '#9cc6e6'; x.fillRect(-46, -46, 92, 92); x.fillStyle = '#f2d6bc'; x.beginPath(); x.arc(0, 4, 26, 0, 7); x.fill(); x.fillStyle = '#2b2326'; x.beginPath(); x.arc(0, -6, 27, Math.PI, 0); x.fill();
    x.fillStyle = '#351f22'; x.beginPath(); x.arc(-9, 6, 3, 0, 7); x.arc(9, 6, 3, 0, 7); x.fill(); x.beginPath(); x.arc(0, 14, 7, 0, Math.PI); x.fill(); x.restore(); }
  return new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshBasicMaterial({map: texFrom(c)}));
}
// A shopping cart piled with parcels.
export function cart() {
  const g = new THREE.Group(); const m = '#9aa8b4';
  const basket = box(0.8, 0.45, 0.5, new THREE.MeshBasicMaterial({color: m, wireframe: true}), {hull: 0}); at(basket, 0, 0.45, 0); g.add(basket);
  const base = box(0.8, 0.03, 0.5, m, {hull: 0.004}); at(base, 0, 0.45, 0); g.add(base);
  for (const x of [-0.32, 0.32]) for (const z of [-0.2, 0.2]) { const wh = cyl(0.05, 0.05, 0.03, '#2b2b33', {center: true, hull: 0}); wh.rotation.x = Math.PI / 2; at(wh, x, 0.05, z); g.add(wh); const lg = box(0.02, 0.4, 0.02, m, {hull: 0}); at(lg, x, 0.05, z); g.add(lg); }
  const hd = box(0.04, 0.04, 0.5, m, {hull: 0}); at(hd, -0.45, 1.0, 0); g.add(hd);
  for (let i = 0; i < 9; i++) { const p = box(0.22 + (i % 3) * 0.05, 0.18, 0.2, ['#f2a93a', '#d8413a', '#3f8ad8', '#3fb06a'][i % 4], {hull: 0.005}); at(p, -0.25 + (i % 3) * 0.25, 0.5 + Math.floor(i / 3) * 0.19, (i % 2 - 0.5) * 0.2, i * 0.4); g.add(p); }
  return g;
}

// ---------- "Kenapa laut asin" ----------
// A cute salt crystal (white cube) and a water droplet, both with faces.
function cuteFace(g, y, z, s = 1) { for (const k of [-1, 1]) { const e = ball(0.035 * s, INK, {hull: 0}); at(e, k * 0.07 * s, y, z); g.add(e); } const m = new THREE.Mesh(new THREE.TorusGeometry(0.04 * s, 0.01 * s, 4, 12, Math.PI), new THREE.MeshBasicMaterial({color: INK})); at(m, 0, y - 0.03 * s, z); g.add(m); }
export function saltCrystal(s = 1) { const g = new THREE.Group(); const b = box(0.3 * s, 0.3 * s, 0.3 * s, toon('#fbfbf8', {wear: false}), {hull: 0.012}); b.rotation.y = 0.3; g.add(b); cuteFace(g, 0.18 * s, 0.17 * s, s); return g; }
export function droplet(s = 1) { const g = new THREE.Group(); const b = ball(0.16 * s, toon('#7fc4e8', {wear: false}), {sy: 1.1, hull: 0.01}); b.position.y = 0.16 * s; g.add(b); const tip = cone(0.1 * s, 0.16 * s, toon('#7fc4e8', {wear: false}), {hull: 0.01}); tip.position.y = 0.27 * s; g.add(tip); cuteFace(g, 0.18 * s, 0.15 * s, s * 0.9); return g; }
// A mountain (cone with a snow cap) and a volcano with a glowing top.
export function mountain(h = 4, r = 3, o = {}) { const g = new THREE.Group(); g.add(cone(r, h, toon(o.color || '#7a8a6a', {paint: {seed: o.seed || 951}}), {seg: 9})); if (!o.volcano) { const cap = cone(r * 0.32, h * 0.32, '#f3f6f8', {seg: 9}); cap.position.y = h * 0.68; g.add(cap); } else { const gl = glowSprite('#ff8a3a', r); gl.position.y = h; g.add(gl); } return g; }
export function raft() { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const l = cyl(0.08, 0.08, 1.2, '#a8784a', {center: true, hull: 0.006}); l.rotation.z = Math.PI / 2; at(l, 0, 0.08, -0.32 + i * 0.16); g.add(l); } return g; }

// ---------- "Mata kedutan" ----------
// A big eye model: eyeball, an upper lid (skin half shell) that can close (setLid(u)), a red lid muscle band and a nerve wire.
export function eyeModel(o = {}) {
  const g = new THREE.Group(); const eye = eyeball(); eye.scale.setScalar(o.s || 3); g.add(eye); const R = 0.2 * (o.s || 3);
  const lidM = toon(o.skin || '#f4d8c2', {wear: false}); lidM.side = THREE.DoubleSide;
  const lid = new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), lidM); const lp = new THREE.Group(); lp.add(lid); g.add(lp);
  const muscle = new THREE.Mesh(new THREE.TorusGeometry(R * 1.08, R * 0.08, 8, 32, Math.PI), toon('#d8413a', {wear: false})); muscle.rotation.z = 0; g.add(muscle);
  const pts = [new THREE.Vector3(R * 1.1, 0, 0), new THREE.Vector3(R * 1.8, R * 0.4, -0.2), new THREE.Vector3(R * 2.4, -R * 0.2, -0.3), new THREE.Vector3(R * 3.2, R * 0.2, -0.5)];
  const nerve = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, R * 0.04, 6), toon('#f2d24a', {wear: false})); g.add(nerve);
  return {group: g, nerveEnd: pts[1], setLid(u) { lp.rotation.x = -0.6 + 2.1 * u; }};
}
// A stack of paper files.
export function fileStack(n = 8) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const p = box(0.34, 0.05, 0.25, i % 3 ? '#fbf6ea' : '#f2d24a', {hull: 0.004}); at(p, (i % 2) * 0.02, i * 0.052, 0, (i % 3 - 1) * 0.08); g.add(p); } return g; }

// ---------- "Gali lubang tembus Bumi" ----------
// A cut-away Earth facing +z: crust, mantle (swirling like dodol), outer core (flowing), inner core (glowing); update(t) turns the swirls.
function swirlTex(c1, c2, seed) { const c = canvas(512, 512), x = c.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 512, 512); const r = rng(seed);
  for (let i = 0; i < 40; i++) { x.strokeStyle = c2; x.globalAlpha = 0.35; x.lineWidth = 6 + r() * 10; x.beginPath(); const a0 = r() * 6.28, rad = 60 + r() * 190; x.arc(256, 256, rad, a0, a0 + 0.6 + r()); x.stroke(); } x.globalAlpha = 1; return texFrom(c); }
export function earthCut(R = 12) {
  const g = new THREE.Group();
  const layer = (r0, r1, mat, z) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 96), mat); m.position.z = z; g.add(m); return m; };
  const crust = layer(R * 0.9, R, toon(paintTex('#8a6a4a', {seed: 1201, stains: 30}), {}), 0.03);
  const grassRing = new THREE.Mesh(new THREE.RingGeometry(R * 0.985, R * 1.01, 96), toon('#6abf4f', {wear: false})); grassRing.position.z = 0.04; g.add(grassRing);
  const mantle = layer(R * 0.55, R * 0.9, new THREE.MeshBasicMaterial({map: swirlTex('#d8602a', '#ff9a3a', 7)}), 0.02);
  const outer = layer(R * 0.2, R * 0.55, new THREE.MeshBasicMaterial({map: swirlTex('#f2a93a', '#ffe08a', 9)}), 0.01);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(R * 0.2, 64), new THREE.MeshBasicMaterial({color: '#fff6c8'})); g.add(inner);
  const glow = glowSprite('#ffe08a', R * 0.9); glow.position.z = 0.05; g.add(glow);
  const rim = new THREE.Mesh(new THREE.RingGeometry(R, R * 1.025, 96), new THREE.MeshBasicMaterial({color: INK})); rim.position.z = 0.045; g.add(rim);
  for (const r of [R * 0.9, R * 0.55, R * 0.2]) { const l = new THREE.Mesh(new THREE.RingGeometry(r - 0.03, r + 0.03, 96), new THREE.MeshBasicMaterial({color: INK})); l.position.z = 0.05; g.add(l); }
  const back = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24, Math.PI, Math.PI), toon('#3f8ac8', {wear: false})); g.add(back);
  return {group: g, update(t) { mantle.rotation.z = t * 0.05; outer.rotation.z = -t * 0.2; glow.material.opacity = 0.8 + 0.2 * Math.sin(t * 3); }};
}
export function shovel() { const g = new THREE.Group(); const st = cyl(0.025, 0.025, 1.1, '#a8784a', {hull: 0.004}); g.add(st); const bl = box(0.22, 0.28, 0.03, '#9aa8b4', {hull: 0.006}); bl.position.y = -0.1; g.add(bl); const hd = box(0.18, 0.04, 0.04, '#2b2b33', {hull: 0}); hd.position.y = 1.1; g.add(hd); return g; }

// ---------- "Kenapa pesawat bisa terbang" ----------
// A big cartoon airliner along +x (nose at +x): fuselage, windows, wings, tail, two engines. ~10 m long at scale 1.
export function airliner(o = {}) {
  const g = new THREE.Group(); const c = o.color || '#fbfbf8', acc = o.accent || '#3f7fc8';
  const body = cyl(0.75, 0.75, 8, toon(c, {wear: false}), {center: true, seg: 24, hull: 0.03}); body.rotation.z = Math.PI / 2; g.add(body);
  const nose = ball(0.75, toon(c, {wear: false}), {sx: 1.5, hull: 0.03}); nose.position.x = 4; g.add(nose);
  const tailCone = cone(0.75, 1.8, toon(c, {wear: false}), {seg: 24, hull: 0.03}); tailCone.rotation.z = Math.PI / 2; tailCone.position.x = -4; g.add(tailCone);
  const stripe = cyl(0.76, 0.76, 8, new THREE.MeshBasicMaterial({color: acc}), {center: true, seg: 24, hull: 0}); stripe.rotation.z = Math.PI / 2; stripe.scale.set(1, 1, 0.12); stripe.position.y = -0.15; g.add(stripe);
  for (let i = 0; i < 14; i++) { const w = ball(0.1, '#3a5a8a', {sy: 1.3, sz: 0.3, hull: 0}); at(w, -3 + i * 0.48, 0.2, 0.72); g.add(w); }
  const cockpit = box(0.5, 0.25, 1.0, '#3a5a8a', {hull: 0.006}); at(cockpit, 4.3, 0.25, 0); g.add(cockpit);
  for (const s of [-1, 1]) { const wing = box(2.4, 0.15, 5.0, toon(c, {wear: false}), {hull: 0.02}); at(wing, 0.3, -0.25, s * 2.9, s * 0.35); g.add(wing);
    const eng = cyl(0.35, 0.35, 1.2, toon('#9aa8b4', {wear: false}), {center: true, hull: 0.01}); eng.rotation.z = Math.PI / 2; at(eng, 0.8, -0.75, s * 2.2, 0, 0, Math.PI / 2); g.add(eng);
    const st = box(1.2, 0.1, 1.8, toon(c, {wear: false}), {hull: 0.01}); at(st, -4.3, 0.1, s * 1.0, s * 0.3); g.add(st); }
  const fin = box(1.3, 1.8, 0.12, new THREE.MeshBasicMaterial({color: acc}), {hull: 0.01}); at(fin, -4.4, 0.6, 0, 0, 0, 0.35); g.add(fin);
  return g;
}
// An airfoil cross-section (curved top, flat bottom) facing +z, chord along x.
export function airfoil(chord = 3, o = {}) {
  const s = new THREE.Shape(); const h = chord * 0.14; s.moveTo(-chord / 2, 0);
  for (let i = 0; i <= 30; i++) { const u = i / 30; const x = -chord / 2 + u * chord; const y = h * 4 * u * (1 - u) * (1 - 0.35 * u) + (u < 0.15 ? h * 0.4 * Math.sqrt(u / 0.15) - h * 0.4 * u / 0.15 : 0); s.lineTo(x, y); }
  for (let i = 30; i >= 0; i--) { const u = i / 30; const x = -chord / 2 + u * chord; s.lineTo(x, -h * 0.25 * Math.sin(u * Math.PI) * (1 - u)); }
  const geo = new THREE.ExtrudeGeometry(s, {depth: 0.4, bevelEnabled: false}); geo.translate(0, 0, -0.2);
  return ink(geo, toon(o.color || '#c9ccd0', {wear: false}), {hull: 0.02});
}
// A big scale platform with a dial.
export function bigScale(w = 12) { const g = new THREE.Group(); g.add(box(w, 0.5, 4, toon('#5a6a7a', {paint: {seed: 1401}}))); const dial = cyl(1.1, 1.1, 0.2, '#fbfbf8', {center: true, hull: 0.02}); dial.rotation.x = Math.PI / 2; at(dial, 0, 1.0, 2.1); g.add(dial); const nd = box(0.06, 0.9, 0.04, new THREE.MeshBasicMaterial({color: '#d8312a'}), {hull: 0}); nd.position.set(0, 1.0, 2.25); g.add(nd); g.userData.needle = nd; return g; }
// A cartoon elephant (grey, big ears, trunk).
export function elephant(s = 1) { const g = new THREE.Group(); const m = toon('#9aa0a8', {wear: false}); const b = ball(0.5, m, {sx: 1.3, sy: 0.95, hull: 0.02}); at(b, 0, 0.75, 0); g.add(b);
  const h = ball(0.32, m, {hull: 0.015}); at(h, 0.6, 1.05, 0); g.add(h); const tr = cyl(0.08, 0.06, 0.55, m, {hull: 0.008}); at(tr, 0.85, 0.5, 0, 0, 0, 0.3); g.add(tr);
  for (const z of [-1, 1]) { const ear = ball(0.25, '#8a9098', {sx: 0.3, sy: 1.1, hull: 0.01}); at(ear, 0.45, 1.1, z * 0.3); g.add(ear); const e = ball(0.03, INK, {hull: 0}); at(e, 0.82, 1.15, z * 0.12); g.add(e); }
  for (const x of [-0.35, 0.35]) for (const z of [-0.22, 0.22]) { const l = cyl(0.12, 0.12, 0.45, m, {hull: 0.008}); at(l, x, 0, z); g.add(l); }
  g.scale.setScalar(s); return g; }
