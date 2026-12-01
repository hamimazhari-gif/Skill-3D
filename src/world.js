// All locations in one scene at different x offsets. Story: "Kenapa pesawat bisa terbang" (weight, four forces, the wing, the paper test, takeoff speed).
import * as THREE from 'three';
import {toon, box, cyl, ball, cone, at, sign, paintTex, pop, smooth, canvas, texFrom, INK} from './kit';
import {makeChar, setCharDesign} from './char';
import * as P from './props';
import * as FX from './vfx';
import {LOOK_PRESETS, MOODS} from './lighting';

export const LOC = {kabin: 0, bandara: 40, lab: 100, rumah: 140};

export {LOOK_PRESETS, MOODS} from './lighting';

// Cast. Design: 'breeze' (new for this video; round no-sleep face, tuft hair, thick brows).
export const CHAR_DESIGN = 'breeze';
const CAST = {
  emak: {hairStyle: 'hijab', hijab: '#e8737a', brooch: '#e8c35a', hat: 'none', hair: '#3a2a26', outfit: 'batik', jacket: '#7a5aa8', print: '#f2d24a', print2: '#3a2a4a', lower: '#7a5aa8', tie: '#7a5aa8', round: true},
  anak: {outfit: 'tshirt', jacket: '#3f8ad8', print: '#fff3df', print2: '#f2d24a', lower: '#3a3a48', tie: '#3f8ad8', hair: '#2b2326', hairStyle: 'tuft', hat: 'none'},
};

const studio = {...LOOK_PRESETS.interiorCool, keyI: 1.9, hemiI: 0.95, fog: '#141824', grade: {sat: 1.05, contrast: 1.08, tintAmt: 0, vignette: 0.5}};
const cabinL = {...LOOK_PRESETS.interiorWarm, keyI: 2.2, hemiI: 1.3};
export const LOOK = {
  kabin: {keys: [{at: 0, ...cabinL, ...MOODS.tense}, {at: 'cut10', ...cabinL, ...MOODS.joyful}]},
  bandara: {...LOOK_PRESETS.day, near: 60, far: 260},
  lab: {...studio},
  rumah: {...LOOK_PRESETS.interiorWarm, keyI: 2.4, hemiI: 1.3},
};

const under = (g, color, size = 40) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon(paintTex(color, {seed: 3}))); m.rotation.x = -Math.PI / 2; m.position.y = -0.05; g.add(m); };

export function storyFx(T, EVt) {
  return {
    flashes: [{t: EVt.besi, dur: 0.3, color: '#ffffff', strength: 0.25}, {t: EVt.ton, dur: 0.3, color: '#ffe9b0', strength: 0.3}, {t: EVt.angkat, dur: 0.35, color: '#bfe4ff', strength: 0.35},
      {t: EVt.terdorong, dur: 0.35, color: '#bfe4ff', strength: 0.35}, {t: EVt.naik, dur: 0.3, color: '#ffe9b0', strength: 0.3}, {t: EVt.terangkat, dur: 0.35, color: '#ffffff', strength: 0.35}, {t: EVt.komentar, dur: 0.35, color: '#ffe9b0', strength: 0.4}],
    shakes: [{t: EVt.ampun, dur: 0.6, amp: 0.015}, {t: EVt.ton, dur: 0.35, amp: 0.02}, {t: EVt.landasan, dur: 2.5, amp: 0.008}],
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

  // ---------- the cabin: Emak prays at the window (1), asleep above the clouds (10-12) ----------
  {
    const g = addLoc('kabin');
    under(g, '#2a2228');
    g.add(P.room(5, 2.6, 5, {wall: '#e8e4dc', floor: '#6a6a7a', wain: '#9aa8b4', tiles: true}));
    const win = sign('', 0.6, 0.85, {bg: '#9cc6e6', frame: '#c9ccd0', wear: false}); at(win, 0.9, 1.3, -3.86); g.add(win);
    const sky = new THREE.Group(); win.add(sky);
    const rw = box(0.56, 0.2, 0.01, '#5a5a62', {hull: 0}); at(rw, 0, -0.3, 0.04); win.add(rw);
    const cl = [0, 1, 2].map((i) => { const c = P.cloud(0.08, 3 + i); at(c, -0.2 + i * 0.2, -0.25, 0.05); win.add(c); return c; });
    updaters.push((t) => { const up = t > cut(10); rw.visible = !up; rw.position.y = -0.3 - smooth(t / 3.5) * 0.4; cl.forEach((c, i) => { c.visible = up; c.position.x = -0.25 + ((t * 0.08 + i * 0.25) % 0.55); }); });
    for (const x of [-0.9, 0.2]) { const seat = box(0.8, 0.5, 0.7, toon('#3f5f8a', {paint: {seed: 1411}})); at(seat, x, 0, -3.1); g.add(seat); const back = box(0.8, 1.1, 0.18, toon('#3f5f8a', {paint: {seed: 1412}})); at(back, x, 0.4, -3.5); g.add(back); }
    const emak = ch('emak', {seed: 1}, g, 0.2, -3.1, 0.15, 0.2);
    emak.act([{t: 0, pose: 'beg', expr: 'scream'}, {t: E('besi'), pose: 'beg', expr: 'grimace'}, {t: E('terbang0'), pose: 'beg', expr: 'cry'},
      {t: cut(10), pose: 'beg', expr: 'worried'}, {t: E('sepuluh'), pose: 'hold', expr: 'sleep'}, {t: E('pulas'), pose: 'hold', expr: 'sleep'}, {t: cut(11), pose: 'hold', expr: 'sleep'}]);
    emak.act([{t: 0, action: 'tremble', dur: 3.8}, {t: cut(10), action: 'tremble', dur: 1.2}]);
    speak(emak, 0, [[0, 'scream', 'beg'], [0.4, 'grimace', 'beg']]);
    const bag = P.shopBag('#f2a93a'); bag.scale.setScalar(0.8); held(emak, bag, {y: -0.35, z: 0.2}); showWhen(bag, (t) => t > E('sepuluh') - 0.3);
    const zz = sign('Zzz', 0.4, 0.2, {bg: '#2b2b33', fg: '#fbf6ea', frame: '#fbf6ea'}); popSign(g, zz, 0.6, 1.95, -2.9, E('pulas') - 0.1, 1e9);
    label(g, L.question, -0.2, 2.25, -2.8, E('pernah') - 0.1, 1e9, {w: 2.0, h: 0.32, fg: '#8a2a36', frame: '#8a2a36', vis: (t) => t >= cut(11)});
    label(g, L.comment, -0.2, 1.9, -2.75, E('komentar') - 0.1, 1e9, {w: 1.6, h: 0.3, bg: '#e0626e', fg: '#fff3df', frame: '#8a2a36', vis: (t) => t >= cut(11)});
    fx(g, FX.confetti([-0.2, 2.4, -2.6], E('komentar') + 0.05, {seed: 21}), (t) => t >= cut(12));
  }

  // ---------- the airport: takeoff (1), the scale and the elephants (2), four forces (4), takeoff run (8-9) ----------
  {
    const g = addLoc('bandara');
    under(g, '#8fae6a', 400);
    const grass = box(300, 0.03, 120, toon('#8fae6a', {paint: {seed: 1421, stains: 20}}), {edges: false}); at(grass, 0, -0.03, -30); g.add(grass);
    const runway = box(240, 0.04, 8, toon('#4a4a52', {paint: {seed: 1422, stripes: {n: 60, color: '#f3efe6'}}}), {edges: false}); at(runway, 60, 0, -14); g.add(runway);
    const plane = P.airliner(); g.add(plane);
    const px = (t) => { if (t < cut(2)) return -6 + 8 * smooth(t / cut(2)); if (inShots(t, 8) || inShots(t, 9)) return -10 + 80 * Math.pow(smooth((t - cut(8)) / (cut(10) - cut(8))), 1.4); return 0; };
    const py = (t) => { if (t < cut(2)) return 1.0 + 3.0 * smooth((t - 0.8) / 3.0); if (inShots(t, 8) || inShots(t, 9)) return 1.0 + 6 * smooth((t - E('terangkat')) / 3.0); if (inShots(t, 2)) return 1.9; if (inShots(t, 4)) return 2.6; return 1.0; };
    updaters.push((t) => { plane.visible = !inShots(t, 4) || true; at(plane, px(t), py(t), -14, 0, 0, (t < cut(2) ? 0.12 : 0) + (t > E('terangkat') && (inShots(t, 8) || inShots(t, 9)) ? 0.15 : 0)); });
    // the scale and elephants (2)
    const sc = P.bigScale(12); sc.traverse((m) => { if (m.isMesh && m.material && m.material.color && m.geometry.type === 'BoxGeometry' && m.scale.x === 1 && !m.material.side) {} }); const plat = box(12.4, 0.9, 4.4, toon('#f2c23a', {paint: {seed: 1402}}), {hull: 0.02}); sc.add(plat); at(sc, 0, 0, -14); g.add(sc); showWhen(sc, (t) => inShots(t, 2)); updaters.push((t) => { sc.userData.needle.rotation.z = -2.5 * smooth((t - E('ton') + 0.3) / 0.8); });
    label(g, L.ton, 2, 5.2, -12, E('ton') - 0.1, cut(3), {w: 3.0, h: 0.9, bg: '#f2d24a', vis: (t) => inShots(t, 2)});
    const herd = []; for (let i = 0; i < 30; i++) { const e = P.elephant(1.3); at(e, 8 + (i % 6) * 2.0, 0, -9 - Math.floor(i / 6) * 2.2, -0.3); g.add(e); herd.push(e); }
    updaters.push((t) => herd.forEach((e, i) => { const t0 = E('gajah') - 0.3 + i * 0.03; e.visible = inShots(t, 2) && t > t0; e.scale.setScalar(1.3 * pop(t, t0, 0.3)); }));
    // four forces (4): arrows around the plane
    const forces = [['angkat', L.lift, 0, 5.5, Math.PI / 2 * 0, '#3fb06a', [0, 1]], ['berat', L.weight, 0, -3.5, Math.PI, '#d8312a', [0, -1]], ['mesin', L.thrust, 7.5, 1.0, -Math.PI / 2, '#3f7fc8', [1, 0]], ['hambatan', L.drag, -7.5, 1.0, Math.PI / 2, '#f2a93a', [-1, 0]]];
    forces.forEach(([k, lb, x, y, rz, col]) => { const a = P.arrow(x ? 3 : 1.7, col, 0.25); g.add(a); updaters.push((t) => { a.visible = inShots(t, 4) && t > E(k) - 0.1; const tug = Math.sin(t * 6) * 0.15; at(a, x * 0.55 + (x ? Math.sign(x) * tug : 0), (y > 2 ? 3.4 : y < 0 ? 1.8 : 2.6) + (x ? 0 : Math.sign(y) * tug), -12.5, 0, 0, rz); a.scale.setScalar(pop(t, E(k) - 0.1, 0.35)); });
      label(g, lb, x * 0.75, y > 2 ? 5.6 : y < 0 ? 0.6 : 3.6, -12.4, E(k) - 0.05, cut(5), {w: 2.2, h: 0.7, bg: col, fg: '#fff3df', frame: '#351f22', vis: (t) => inShots(t, 4)}); });
    // the takeoff run (8-9)
    const speeds = ['0', '80', '160', '250', '300'];
    speeds.forEach((v, i) => { const b = P.digitalBoard(v + ' KM/JAM', 3.6, 1.0, {color: '#5aff8a'}); g.add(b); const span = (E('terangkat') - E('landasan')) / speeds.length; const t0 = E('landasan') + i * span;
      updaters.push((t) => { b.visible = (inShots(t, 8) || inShots(t, 9)) && t >= t0 && (i === speeds.length - 1 || t < t0 + span); at(b, px(t) + 1, 4.8, -10); }); });
    fx(g, FX.dust([0, 0.1, -14], E('landasan'), {n: 14}), (t) => inShots(t, 8));
    for (let i = 0; i < 6; i++) { const c = P.cloud(2.0, 10 + i); at(c, -20 + i * 18, 24 + (i % 2) * 4, -60); g.add(c); }
  }

  // ---------- the lab: the wing cross-section (5-6) ----------
  {
    const g = addLoc('lab');
    under(g, '#14161c');
    const fl0 = box(30, 0.04, 14, toon('#262a36', {paint: {seed: 1431}}), {edges: false}); at(fl0, 0, -0.03, -3); g.add(fl0);
    const wall = box(30, 9, 0.2, toon('#1e2840', {paint: {seed: 1432}}), {edges: false}); at(wall, 0, 0, -6.2); g.add(wall);
    const af = P.airfoil(3); at(af, 0, 1.6, -3.6, 0, 0, 0.12); g.add(af);
    updaters.push((t) => { af.rotation.z = 0.05 + 0.1 * smooth((t - E('miring')) / 0.6); af.position.y = 1.6 + 0.4 * smooth((t - E('terdorong')) / 0.8); });
    const streams = []; for (let k = 0; k < 7; k++) { const above = k < 4; const m = new THREE.MeshBasicMaterial({color: above ? '#7fc4e8' : '#bfd8f0'}); const s = []; for (let i = 0; i < 5; i++) { const d = ball(0.06, m, {hull: 0}); g.add(d); s.push(d); } streams.push([s, above, k]); }
    updaters.push((t) => streams.forEach(([s, above, k]) => s.forEach((d, i) => { const sp = above ? 2.2 : 1.1; const u = ((t * sp * 0.25 + i / 5) % 1); const x = -2.6 + u * 5.2; const rel = (x + 1.5) / 3;
      const bump = rel > 0 && rel < 1 ? 0.45 * 4 * rel * (1 - rel) : 0; const y = above ? 1.75 + (k * 0.22) + bump * (1 - k * 0.2) : 1.35 - ((k - 4) * 0.2) - (x > 1.2 ? (x - 1.2) * 0.35 : 0);
      d.visible = inShots(t, 5) || inShots(t, 6); d.position.set(x, y + (af.position.y - 1.6), -3.5); })));
    label(g, L.fast, 0, 3.2, -3.4, E('cepat') - 0.1, cut(6), {w: 2.6, h: 0.42, bg: '#7fc4e8'});
    label(g, L.slow, 0, 0.55, -3.3, E('tinggi') - 0.1, cut(6), {w: 2.0, h: 0.42, bg: '#bfd8f0'});
    const dn = P.arrow(1.2, '#3f7fc8', 0.1); g.add(dn); updaters.push((t) => { dn.visible = inShots(t, 5) && t > E('membelokkan') - 0.1; at(dn, 1.9, 1.3, -3.4, 0, 0, Math.PI + 0.5); });
    const upA = P.arrow(1.6, '#3fb06a', 0.16); g.add(upA); updaters.push((t) => { upA.visible = inShots(t, 6) && t > E('terdorong') - 0.1; upA.scale.setScalar(pop(t, E('terdorong') - 0.1, 0.35)); at(upA, 0, 2.3 + af.position.y - 1.6, -3.4); });
  }

  // ---------- the paper test at home (7) ----------
  {
    const g = addLoc('rumah');
    under(g, '#2a2228');
    g.add(P.room(7, 3, 6, {wall: '#f0e0c8', floor: '#a8784a', wain: '#7fb0c8'}));
    const anak = ch('anak', {seed: 2}, g, 0, -3.0, 0);
    anak.act([{t: 0, pose: 'present', expr: 'happy'}, {t: E('kertas') - 0.1, pose: 'hold', expr: 'thinking'}, {t: E('tiup') - 0.05, pose: 'hold', expr: 'surprised'}, {t: E('naik'), pose: 'hold', expr: 'excited'}]);
    const paper = box(0.18, 0.005, 0.32, '#fbfbf8', {hull: 0.003}); g.add(paper);
    updaters.push((t) => { const lift = smooth((t - E('tiup') - 0.2) / 0.6); const flutter = t > E('tiup') ? Math.sin(t * 20) * 0.04 : 0; at(paper, 0.0, 1.43, -2.72 + 0.16, 0, -1.1 + 1.0 * lift + flutter); paper.visible = inShots(t, 7); });
    const puff = FX.smoke([0, 1.55, -2.65], E('tiup'), {n: 10, every: 0.06, life: 0.6, size: 0.08, grow: 2, rise: 0, drift: 0.6, color: '#dff4ff', opacity: 0.6}); fx(g, puff, (t) => inShots(t, 7));
  }

  return {world, chars, locGroups, update(t, camPos) {
    for (const u of updaters) u(t);
    for (const c of chars) c.update(t, camPos);
    world.updateMatrixWorld(true);
  }};
}
