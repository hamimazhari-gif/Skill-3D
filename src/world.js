// All locations in one scene at different x offsets. Story: "Gali lubang tembus Bumi" (crust, mantle, core, a 42-minute fall, Colombia).
import * as THREE from 'three';
import {toon, box, cyl, ball, cone, at, sign, paintTex, pop, smooth, canvas, texFrom, INK} from './kit';
import {makeChar, setCharDesign} from './char';
import * as P from './props';
import * as FX from './vfx';
import {LOOK_PRESETS, MOODS} from './lighting';

export const LOC = {halaman: 0, bumi: 40, terowongan: 100, hutan: 140};

export {LOOK_PRESETS, MOODS} from './lighting';

// Cast. Design: 'bright' (new for this video; round no-sleep face, side hair, thick brows).
export const CHAR_DESIGN = 'bright';
const DIKA = {outfit: 'hoodie', jacket: '#3f8ad8', hood: '#2f6ab8', lower: '#3a3a48', tie: '#3f8ad8', hair: '#2b2326', hairStyle: 'side', hat: 'none'};
const CAST = {
  dika: DIKA,
  dikaT: {...DIKA, outfit: 'tshirt', jacket: '#f2d24a', print: '#d8413a', print2: '#fff3df', tie: '#f2d24a'},
  dikaB: {...DIKA, outfit: 'tshirt', jacket: '#f3d4b8', print: null, tie: '#f3d4b8'},
  dikaS: {...DIKA, outfit: 'hoodie', jacket: '#c9ccd0', hood: '#b0b4b8', lower: '#c9ccd0', tie: '#c9ccd0', hat: 'cap', hatColor: '#c9ccd0', hatColor2: '#9aa0a8'},
  emak: {hairStyle: 'hijab', hijab: '#e0809a', brooch: '#e8c35a', hat: 'none', hair: '#3a2a26', outfit: 'batik', jacket: '#4f8a6a', print: '#f2d24a', print2: '#2a4a3a', lower: '#4f8a6a', tie: '#4f8a6a', round: true},
  lokal: {outfit: 'hawaii', jacket: '#f2d24a', lower: '#3f5f8a', tie: '#f2d24a', pocket: '#f2d24a', hair: '#2b2326', hairStyle: 'side', hat: 'bowler', hatColor: '#c9a06a', mustache: 'thick'},
  lokal2: {outfit: 'tshirt', jacket: '#d8413a', print: '#f2d24a', print2: '#3f5f8a', lower: '#3a3a48', tie: '#d8413a', hair: '#2b2326', hairStyle: 'bun', hat: 'none'},
};

const studio = {...LOOK_PRESETS.interiorCool, keyI: 1.9, hemiI: 0.95, fog: '#0c0f18', grade: {sat: 1.08, contrast: 1.08, tintAmt: 0, vignette: 0.5}};
export const LOOK = {
  halaman: {...LOOK_PRESETS.day},
  bumi: {...studio},
  terowongan: {keys: [{at: 0, ...LOOK_PRESETS.underground, keyI: 2.2, hemiI: 1.1}, {at: 'oven', ...LOOK_PRESETS.underground, keyI: 2.2, hemiI: 1.1, ...MOODS.danger}]},
  hutan: {...LOOK_PRESETS.day, ...MOODS.joyful, near: 20, far: 90},
};

const under = (g, color, size = 40) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon(paintTex(color, {seed: 3}))); m.rotation.x = -Math.PI / 2; m.position.y = -0.05; g.add(m); };

export function storyFx(T, EVt) {
  return {
    flashes: [{t: EVt.tiket, dur: 0.3, color: '#ffe9b0', strength: 0.25}, {t: EVt.duaBelas, dur: 0.3, color: '#ffffff', strength: 0.25}, {t: EVt.oven, dur: 0.35, color: '#ff8a5a', strength: 0.4},
      {t: EVt.padat, dur: 0.35, color: '#fff4d6', strength: 0.45}, {t: EVt.melompat, dur: 0.3, color: '#ffffff', strength: 0.3}, {t: EVt.hola, dur: 0.35, color: '#ffe9b0', strength: 0.35}],
    shakes: [{t: EVt.gali, dur: 0.3, amp: 0.012}, {t: EVt.oven, dur: 0.35, amp: 0.015}, {t: EVt.hola - 0.6, dur: 0.4, amp: 0.02}],
  };
}

export function buildWorld(lang, T, EVt, L) {
  setCharDesign(CHAR_DESIGN);
  const world = new THREE.Group();
  const chars = [];
  const updaters = [];
  const locGroups = {};
  const addLoc = (name) => { const g = new THREE.Group(); g.position.x = LOC[name]; world.add(g); locGroups[name] = g; return g; };
  const ch = (name, o, parent, x, z, yaw = 0, y = 0) => { const c = makeChar('hero', {yaw, ...(CAST[name] || {}), ...o}); at(c.group, x, y, z); parent.add(c.group); chars.push(c); return c; };
  const E = (k) => EVt[k];
  const cut = (k) => T.CUTS[k - 1];
  const inShots = (t, a, b = a) => t >= cut(a) && t < cut(b + 1);
  const speak = (c, si, exprs = [], from = -1) => {
    const S = T.S[si]; const at0 = (f) => S.start + f * (S.end - S.start);
    const segs = (S.voiced || [[S.start, S.end]]).map(([a, b]) => [Math.max(a, from - 0.05), b]).filter(([a, b]) => b - a > 0.05);
    c.act([...segs.map(([a, b]) => ({t: a, action: 'talk', dur: b - a})), ...exprs.map(([f, e, p]) => ({t: at0(f), expr: e, ...(p ? {pose: p} : {})}))]);
  };
  const fx = (g, f, vis) => { g.add(f.obj); updaters.push((t) => { f.update(t); if (vis && !vis(t)) f.obj.visible = false; }); return f; };
  const held = (c, obj, o = {}) => { at(obj, o.x ?? 0.02, o.y ?? -0.04, o.z ?? 0.05, o.ry ?? 0, o.rx ?? 0, o.rz ?? 0); obj.traverse((m) => { m.castShadow = false; }); c.hand(o.hand ?? 1).add(obj); return obj; };
  const walkPath = (c, keys, action = 'walk') => {
    const rest = c.state.yaw0;
    for (let i = 0; i < keys.length - 1; i++) { const [a, x0, z0] = keys[i], [b, x1, z1] = keys[i + 1]; if (b - a > 0.05 && Math.hypot(x1 - x0, z1 - z0) > 0.2) c.act([{t: a, action, dur: b - a}]); }
    updaters.push((t) => {
      let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
      const [a, x0, z0] = keys[i], [b, x1, z1] = keys[Math.min(i + 1, keys.length - 1)];
      const u = b > a ? Math.max(0, Math.min(1, (t - a) / (b - a))) : 1;
      c.group.position.x = x0 + (x1 - x0) * u; c.group.position.z = z0 + (z1 - z0) * u;
      const moving = b - a > 0.05 && t > a && t < b && Math.hypot(x1 - x0, z1 - z0) > 0.2;
      const dir = Math.max(-1.1, Math.min(1.1, Math.atan2(x1 - x0, Math.abs(z1 - z0) + 0.001)));
      const ramp = moving ? Math.min(1, (t - a) / 0.2, (b - t) / 0.2) : 0;
      c.state.yaw0 = rest + (dir - rest) * ramp;
    });
  };
  const popSign = (g, s, x, y, z, t0, t1 = 1e9, vis = () => true) => { at(s, x, y, z); g.add(s); updaters.push((t) => { s.visible = vis(t) && t > t0 && t < t1; s.scale.setScalar(pop(t, t0, 0.35)); s.position.y = y + Math.sin(t * 2.4 + x) * 0.02; }); return s; };
  const showWhen = (obj, f) => updaters.push((t) => { obj.visible = f(t); });
  const seat = (c, y0) => updaters.push(() => { c.group.position.y = y0; }); // seated behind a table: body lowered
  // the clock motif: a small digital board with the hour, popping in on its word
  const clock = (g, txt, x, y, z, word, vis = () => true) => popSign(g, P.digitalBoard(txt, 0.9, 0.32, {color: '#ffcf4a'}), x, y, z, E(word) - 0.1, 1e9, vis);


  const label = (g, txt, x, y, z, t0, t1, o = {}) => popSign(g, sign(txt, o.w || 1.3, o.h || 0.32, {bg: o.bg || '#fff3df', fg: o.fg || '#351f22', frame: o.frame || '#351f22', ...(o.sub ? {sub: o.sub} : {})}), x, y, z, t0, t1, o.vis);

  // ---------- the yard: "I'll dig through the Earth!" (1-2) ----------
  {
    const g = addLoc('halaman');
    under(g, '#8fae6a', 120);
    const grass = box(40, 0.03, 30, toon('#8fae6a', {paint: {seed: 1211, stains: 20}}), {edges: false}); at(grass, 0, -0.03, -8); g.add(grass);
    const hs = P.house(5, 2.8, 4, {color: '#e8dcc0', roof: '#b5543c', windows: 2, doorX: 1.2, seed: 12}); at(hs, -0.6, 0, -5.4); g.add(hs);
    const emak = ch('emak', {seed: 2, scale: 0.8}, g, -1.85, -5.0, 0.1, 0.55);
    emak.act([{t: 0, pose: 'hips', expr: 'confused'}, {t: E('tiket') + 0.2, pose: 'facepalm', expr: 'tired'}]);
    label(g, L.ask, -1.85, 2.75, -4.9, -1, E('gali'), {w: 1.2, h: 0.3});
    const dika = ch('dika', {seed: 1}, g, 0.4, -2.6, -0.1);
    const sh = P.shovel(); held(dika, sh, {y: -0.4, z: 0.1, rz: 0.2});
    dika.act([{t: 0, pose: 'hold', expr: 'excited'}, {t: E('gali'), pose: 'hammerUp', expr: 'determined'}, {t: E('tiket') - 0.2, pose: 'hammerDown', expr: 'cheesy'}, {t: E('jenius'), pose: 'hips', expr: 'proud'}, {t: E('bawah'), pose: 'hold', expr: 'thinking'}]);
    speak(dika, 0, [[0, 'excited', 'hold'], [0.4, 'cheesy', 'hammerDown']]);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), new THREE.MeshBasicMaterial({color: '#2b1e16'})); hole.rotation.x = -Math.PI / 2; g.add(hole);
    updaters.push((t) => { const u = smooth((t - E('gali')) / 2.5); hole.visible = u > 0.01; hole.scale.setScalar(u); at(hole, 1.2, 0.01, -2.4); });
    fx(g, FX.dust([1.2, 0.1, -2.4], E('tiket'), {n: 12}));
  }

  // ---------- the cut-away Earth: crust (3-4), mantle (6), core (7), the fall (8-9), Indonesia to Colombia (10) ----------
  {
    const g = addLoc('bumi');
    const bgw = box(120, 80, 0.2, toon('#0c0f18', {wear: false}), {edges: false}); at(bgw, 0, -40, -32); g.add(bgw);
    const st = P.stars(); at(st, 0, 0, -30); g.add(st);
    const R = 12; const ec = P.earthCut(R); at(ec.group, 0, 0, -14); g.add(ec.group); updaters.push((t) => ec.update(t));
    const shaft = box(0.7, R * 2, 0.02, new THREE.MeshBasicMaterial({color: '#1a120e'}), {hull: 0}); at(shaft, 0, -R, -13.92); g.add(shaft);
    updaters.push((t) => { const u = smooth((t - cut(3)) / (cut(8) - cut(3) + 3)); shaft.scale.y = Math.max(0.01, t > E('andaikan') ? 1 : u); shaft.position.y = R - shaft.scale.y * R * 2; });
    // the digger: small, going down the shaft
    const dg = ch('dika', {seed: 3, scale: 0.9}, g, 0, -13.5, 0); const dgS = ch('dikaS', {seed: 4, scale: 0.9}, g, 0, -13.5, 0);
    const dsh = P.shovel(); held(dg, dsh, {y: -0.3, z: 0.1});
    const dy = (t) => { if (t < cut(6)) return R - 0.4 - (R * 0.12) * smooth((t - cut(3)) / (cut(5) - cut(3))); if (t < cut(7)) return R * 0.85 - R * 0.25 * smooth((t - cut(6)) / (cut(7) - cut(6))); return R * 0.6 - R * 0.3 * smooth((t - cut(7)) / (cut(8) - cut(7))); };
    updaters.push((t) => { const fall = t > E('melompat') - 0.1 && t < cut(10); const y = fall ? R - 2 * R * smooth((t - E('melompat')) / (E('bandara') - E('melompat'))) : dy(t);
      for (const c of [dg, dgS]) { c.group.position.y = y - 0.6; c.group.rotation.z = fall ? t * 3 : 0; } dg.group.visible = (inShots(t, 2) || inShots(t, 3) || inShots(t, 4)) && !fall; dgS.group.visible = (inShots(t, 6) || inShots(t, 7) || fall); });
    dg.act([{t: 0, pose: 'hammerUp', expr: 'determined'}]); dg.act([{t: cut(3), action: 'tremble', dur: 8}]);
    dgS.act([{t: 0, pose: 'hold', expr: 'worried'}, {t: E('inti'), pose: 'headHold', expr: 'shocked'}, {t: E('melompat'), pose: 'armsUp', expr: 'scream'}, {t: E('bandara'), pose: 'cheer', expr: 'cheesy'}]);
    label(g, L.crust, -7, 9.5, -13.8, E('kerak') - 0.1, cut(8), {w: 1.6, h: 0.5, bg: '#c9a06a'});
    label(g, L.mantle, -6, 4.5, -13.8, E('mantel') - 0.1, cut(8), {w: 1.6, h: 0.5, bg: '#ff9a3a'});
    label(g, L.outer, 3.8, -1.5, -13.8, E('cair') - 0.1, cut(8), {w: 1.8, h: 0.5, bg: '#ffe08a'});
    label(g, L.inner, 0, -3.3, -13.8, E('padat') - 0.1, cut(8), {w: 1.8, h: 0.5, bg: '#fff6c8'});
    label(g, L.km5, 3.2, 12.4, -13.8, E('lima') - 0.1, cut(4), {w: 1.9, h: 0.4, bg: '#7fc4e8'});
    label(g, L.km40, 3.2, 11.8, -13.8, E('pegunungan') - 0.1, cut(4), {w: 2.2, h: 0.4, bg: '#bfd8b0'});
    const arr = P.arrow(1.4, '#d8312a', 0.1); g.add(arr); updaters.push((t) => { arr.visible = inShots(t, 4) && t > E('duaBelas') - 0.1; at(arr, 0.9, R - 0.1, -13.8, 0, 0, Math.PI); });
    label(g, L.record, 2.9, R - 1.0, -13.8, E('duaBelas') - 0.1, E('dihentikan'), {w: 2.6, h: 0.45, bg: '#f2d24a'});
    const sun = P.sunRays(1.0); g.add(sun); updaters.push((t) => { sun.visible = inShots(t, 7) && t > E('limaRibu') - 0.2; sun.scale.setScalar(pop(t, E('limaRibu') - 0.2, 0.4)); at(sun, 5.6, 3.4, -1.0); });
    label(g, L.c6000, 0, 1.4, -13.7, E('limaRibu') - 0.1, cut(8), {w: 1.6, h: 0.45, bg: '#d8312a', fg: '#fff3df', frame: '#8a1a1a'});
    // the fall timer
    const steps = ['00:00', '07:00', '14:00', '21:00', '28:00', '35:00', '42:00'];
    steps.forEach((s, i) => { const b = P.digitalBoard(s, 2.2, 0.7, {color: '#5aff8a'}); g.add(b); const span = (E('bandara') - E('melompat')) / steps.length; const t0 = E('melompat') + i * span;
      updaters.push((t) => { b.visible = (inShots(t, 8) || inShots(t, 9)) && t >= t0 && (i === steps.length - 1 || t < t0 + span); const cam = 0; at(b, 1.6, 3.2, -8.5); }); });
    label(g, L.fall, -1.2, 2.2, -8.5, E('bandara') - 0.3, cut(10), {w: 3.0, h: 0.6, bg: '#5aff8a'});
    label(g, L.airport, -1.2, 1.4, -8.5, E('bandara') - 0.1, cut(10), {w: 3.0, h: 0.6, bg: '#fbfbf8'});
    // Indonesia to Colombia (10): a globe with a straight line through the middle
    const GX = 30;
    const gl = P.globe(4); at(gl.group, GX, 0, -14); g.add(gl.group); updaters.push((t) => { gl.group.rotation.y = 0.2; });
    const line = cyl(0.06, 0.06, 9.6, new THREE.MeshBasicMaterial({color: '#d8312a'}), {center: true, hull: 0}); line.rotation.z = 0.35; g.add(line); updaters.push((t) => { const u = smooth((t - E('indonesia')) / 1.5); line.scale.y = Math.max(0.01, u); at(line, GX, 0, -9.8, 0, 0, 0.35); line.visible = inShots(t, 10); });
    label(g, L.indo, GX + 2.0, 4.0, -9.6, E('indonesia') - 0.1, cut(11), {w: 3.0, h: 0.8, bg: '#fbfbf8', fg: '#d8312a'});
    label(g, '✕ ' + L.usa, GX - 1.8, 5.2, -9.6, E('serikat') - 0.1, cut(11), {w: 3.8, h: 0.8, bg: '#fbfbf8', fg: '#8a8a90'});
    label(g, L.col, GX - 2.0, -4.0, -9.6, E('kolombia') - 0.1, cut(11), {w: 3.0, h: 0.8, bg: '#f2d24a'});
  }

  // ---------- the hot tunnel (4-5): the jacket comes off, then the shirt ----------
  {
    const g = addLoc('terowongan');
    under(g, '#2a1a12');
    g.add(P.room(7, 3, 6, {wall: '#6a4a32', floor: '#5a3a26', wain: '#8a5a3a', floorPaint: {planks: 0}}));
    for (let i = 0; i < 8; i++) { const r = ball(0.3 + (i % 3) * 0.1, toon('#7a5a42', {paint: {seed: 1221 + i}}), {sy: 0.7, hull: 0.01}); at(r, -3 + i * 0.9, 0, -4.6 + (i % 2) * 0.4); g.add(r); }
    const lava = P.glowSprite('#ff7a2a', 3); at(lava, 0, 0.6, -4.6); g.add(lava);
    const th = P.thermometer(1.8); at(th.group, 1.3, 0, -3.3); g.add(th.group);
    updaters.push((t) => th.set(-40 + 80 * smooth((t - E('panas') + 0.3) / (E('oven') + 0.3 - E('panas')))));
    label(g, L.c180, 1.3, 2.25, -3.2, E('seratus') - 0.1, cut(6), {w: 0.9, h: 0.36, bg: '#d8312a', fg: '#fff3df', frame: '#8a1a1a'});
    const O1 = E('seratus') - 0.4, O2 = E('baru') + 0.2;
    const d1 = ch('dika', {seed: 5}, g, -0.3, -3.0, 0.15), d2 = ch('dikaT', {seed: 6}, g, -0.3, -3.0, 0.15), d3 = ch('dikaB', {seed: 7}, g, -0.3, -3.0, 0.15);
    showWhen(d1.group, (t) => t < O1); showWhen(d2.group, (t) => t >= O1 && t < O2); showWhen(d3.group, (t) => t >= O2);
    d1.act([{t: 0, pose: 'hammerUp', expr: 'determined'}, {t: E('dihentikan'), pose: 'idle', expr: 'nervous'}]); d2.act([{t: 0, pose: 'presentBoth', expr: 'grimace'}]); d3.act([{t: 0, pose: 'headHold', expr: 'scream'}]);
    for (const d of [d1, d2, d3]) d.act([{t: E('panas'), action: 'tremble', dur: 6}]);
    speak(d3, 7, [[0, 'scream', 'headHold']]);
    const jk = box(0.5, 0.55, 0.15, toon('#3f8ad8', {wear: false}), {hull: 0.01}); g.add(jk); updaters.push((t) => { const u = smooth((t - O1) / 0.6); jk.visible = t > O1; at(jk, -0.3 - u * 1.1, 1.2 - u * 1.15, -2.9, 0, 0, u * 1.8); });
    const ts = box(0.45, 0.45, 0.12, toon('#f2d24a', {wear: false}), {hull: 0.01}); g.add(ts); updaters.push((t) => { const u = smooth((t - O2) / 0.6); ts.visible = t > O2; at(ts, -0.3 + u * 1.0, 1.2 - u * 1.12, -2.9, 0, 0, -u * 1.8); });
    fx(g, FX.smoke([-0.3, 1.9, -3.0], E('panas'), {n: 30, every: 0.15, life: 1.2, size: 0.2, grow: 2, rise: 0.6, color: '#fff2d0', opacity: 0.35}));
  }

  // ---------- the Colombian jungle (11-12) ----------
  {
    const g = addLoc('hutan');
    under(g, '#5a8a4a', 120);
    const grass = box(40, 0.03, 30, toon('#5a8a4a', {paint: {seed: 1231, stains: 20}}), {edges: false}); at(grass, 0, -0.03, -8); g.add(grass);
    for (let i = 0; i < 12; i++) { const tr = i % 3 ? P.tree({seed: 1240 + i, h: 3 + (i % 3)}) : P.coconutPalm({seed: 1240 + i}).group; at(tr, -6 + i * 1.1, 0, -4.5 - (i % 3) * 1.3); g.add(tr); }
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), new THREE.MeshBasicMaterial({color: '#1a120e'})); hole.rotation.x = -Math.PI / 2; at(hole, 0, 0.01, -2.8); g.add(hole);
    fx(g, FX.dust([0, 0.1, -2.8], cut(11) + 0.1, {n: 14}));
    const pop1 = ch('dikaS', {seed: 8}, g, 0, -2.8, 0);
    updaters.push((t) => { pop1.group.position.y = -1.6 + 1.6 * smooth((t - cut(11)) / 0.6); });
    pop1.act([{t: 0, pose: 'armsUp', expr: 'excited'}, {t: E('hola') + 0.3, pose: 'idle', expr: 'surprised'}, {t: E('lho'), pose: 'shrug', expr: 'confused'}, {t: cut(12), pose: 'point', expr: 'cheesy'}]);
    speak(pop1, 21, [[0, 'confused', 'shrug']]);
    const lk = ch('lokal', {seed: 9}, g, -1.3, -3.0, 0.4), lk2 = ch('lokal2', {seed: 10}, g, 1.3, -3.3, -0.4);
    lk.act([{t: 0, pose: 'wave', expr: 'happy'}, {t: E('lho') + 0.2, pose: 'shrug', expr: 'confused'}]); speak(lk, 20, [[0, 'cheesy', 'wave']]);
    lk2.act([{t: 0, pose: 'wave', expr: 'laugh'}]);
    label(g, '"¡HOLA, AMIGO!"', -0.7, 2.4, -2.9, E('hola') - 0.05, cut(12), {w: 1.6, h: 0.34, bg: '#f2d24a'});
    label(g, L.question, 0, 2.6, -2.9, E('kalau') - 0.1, 1e9, {w: 2.1, h: 0.38, fg: '#8a2a36', frame: '#8a2a36', vis: (t) => inShots(t, 12)});
    fx(g, FX.confetti([0, 2.9, -2.6], E('negara'), {seed: 21}), (t) => inShots(t, 12));
  }

  return {world, chars, locGroups, update(t, camPos) {
    for (const u of updaters) u(t);
    for (const c of chars) c.update(t, camPos);
    world.updateMatrixWorld(true);
  }};
}
