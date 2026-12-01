// All locations in one scene at different x offsets. Story: "Kenapa burung nggak kesetrum" (voltage difference, the highway, people and kites).
import * as THREE from 'three';
import {toon, box, cyl, ball, cone, at, sign, paintTex, pop, smooth, canvas, texFrom, INK} from './kit';
import {makeChar, setCharDesign} from './char';
import * as P from './props';
import * as FX from './vfx';
import {LOOK_PRESETS, MOODS} from './lighting';

export const LOC = {jalan: 0, kabel: 40, tol: 80};

export {LOOK_PRESETS, MOODS} from './lighting';

// Cast. Design: 'warm' (new for this video; round no-sleep face, fringe hair, thin brows).
export const CHAR_DESIGN = 'warm';
const CAST = {
  mas: {outfit: 'shirt', jacket: '#e8a83a', tie: '#3a5a8a', lower: '#3a4050', pocket: '#d8982a', hair: '#2b2326', hairStyle: 'fringe', hat: 'none'},
  anak: {outfit: 'tshirt', jacket: '#3fb06a', print: '#fff3df', print2: '#f2d24a', lower: '#3a4050', tie: '#3fb06a', hair: '#2b2326', hairStyle: 'tuft', hat: 'none'},
  pln: {outfit: 'shirt', jacket: '#3f7fc8', tie: '#f2d24a', lower: '#2a3448', pocket: '#2f6ab8', hair: '#2b2326', hairStyle: 'side', hat: 'cap', hatColor: '#f2d24a', hatColor2: '#d8a82a'},
};

const studio = {...LOOK_PRESETS.interiorCool, keyI: 1.9, hemiI: 0.95, fog: '#141824', grade: {sat: 1.05, contrast: 1.08, tintAmt: 0, vignette: 0.5}};
export const LOOK = {
  jalan: {keys: [{at: 0, ...LOOK_PRESETS.day}, {at: 'sayap', ...LOOK_PRESETS.overcast}, {at: 'zzzt', ...LOOK_PRESETS.overcast, ...MOODS.danger}, {at: 'manusia', ...LOOK_PRESETS.day}, {at: 'fatal', ...LOOK_PRESETS.day, ...MOODS.danger}, {at: 'cut9', ...LOOK_PRESETS.day}]},
  kabel: {...studio},
  tol: {...LOOK_PRESETS.day, ...MOODS.joyful},
};

const under = (g, color, size = 40) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon(paintTex(color, {seed: 3}))); m.rotation.x = -Math.PI / 2; m.position.y = -0.05; g.add(m); };

export function storyFx(T, EVt) {
  return {
    flashes: [{t: EVt.kesetrum, dur: 0.3, color: '#bfe4ff', strength: 0.3}, {t: EVt.persis, dur: 0.3, color: '#ffe9b0', strength: 0.25}, {t: EVt.zzzt, dur: 0.4, color: '#ffffff', strength: 0.6},
      {t: EVt.fatal, dur: 0.35, color: '#ff8a7a', strength: 0.35}, {t: EVt.mas, dur: 0.3, color: '#ffe9b0', strength: 0.3}],
    shakes: [{t: EVt.zzzt, dur: 0.45, amp: 0.025}, {t: EVt.fatal, dur: 0.35, amp: 0.015}],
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
  const WY = 4.0; // wire height
  const spark = (s = 1) => { const d = P.droplet(s); d.traverse((m) => { if (m.material && m.material.color && m.material.color.getHexString() === '7fc4e8') { m.material = m.material.clone(); m.material.color.set('#f2d24a'); } }); return d; };

  // ---------- the street: birds on the wire (1), feet (3), the big bird (6), people and kites (7-8), the pole (9-10), the question (11-12) ----------
  {
    const g = addLoc('jalan');
    under(g, '#8fae6a', 120);
    const grass = box(40, 0.03, 30, toon('#8fae6a', {paint: {seed: 1301, stains: 20}}), {edges: false}); at(grass, 0, -0.03, -8); g.add(grass);
    const road = box(40, 0.02, 3, toon('#5a5a62', {paint: {seed: 1302}}), {edges: false}); at(road, 0, -0.01, -1.5); g.add(road);
    for (let i = 0; i < 4; i++) { const h = P.house(3, 2.4, 3, {color: ['#e8c35a', '#7fc4e8', '#e0809a', '#f3efe6'][i], roof: '#b5543c', windows: 1, seed: 130 + i}); at(h, -6 + i * 4, 0, -8); g.add(h); }
    const poles = [-4.5, 4.5].map((x) => { const p = cyl(0.12, 0.15, WY + 0.6, toon('#9aa0a8', {paint: {seed: 1303}}), {hull: 0.01}); at(p, x, 0, -4); g.add(p); const arm = box(1.6, 0.1, 0.1, '#9aa0a8', {hull: 0.006}); at(arm, x, WY + 0.3, -4); g.add(arm); return p; });
    const wires = [-0.5, 0.5].map((dz, i) => { const w = cyl(0.025, 0.025, 9, '#2b2b33', {center: true, hull: 0}); at(w, 0, WY - i * 0.45, -4, 0, 0, Math.PI / 2); g.add(w); return w; });
    const birds = [-2.2, -1.2, -0.3, 0.6, 1.6, 2.6].map((x, i) => { const b = P.bird(['#4f8fc8', '#e8737a', '#f2a93a', '#7a5aa8', '#3fb06a', '#c9a06a'][i]); b.scale.setScalar(0.45); at(b, x, WY + 0.02, -4, i % 2 ? -0.3 : 0.3); g.add(b);
      updaters.push((t) => { const talk = (i === 1 || i === 2) && inShots(t, 1) ? Math.abs(Math.sin(t * 8)) * 0.06 : 0; b.position.y = WY + 0.02 + talk; const shake = (inShots(t, 10) || (inShots(t, 9) && t > E('kalau') + 0.8)) ? Math.sin(t * 14 + i) * 0.5 : 0; b.rotation.y = (i % 2 ? -0.3 : 0.3) + shake; b.visible = !(inShots(t, 6) && i === 3); }); return b; });
    const zz = sign('Zzz', 0.3, 0.16, {bg: '#2b2b33', fg: '#fbf6ea', frame: '#fbf6ea'}); popSign(g, zz, 1.75, WY + 0.55, -4, E('tidur') - 0.1, cut(2));
    const sp = P.phone(); sp.scale.setScalar(1.2); g.add(sp); updaters.push((t) => { sp.visible = inShots(t, 1); at(sp, 2.85, WY + 0.32, -3.9, 0, 0, 0.3); });
    label(g, L.high, -3.2, WY + 0.9, -4, E('tinggi0') - 0.1, cut(2), {w: 1.4, h: 0.36, bg: '#f2d24a'});
    const mas = ch('mas', {seed: 1}, g, 0.2, -2.2, 0);
    mas.act([{t: 0, pose: 'idle', expr: 'neutral'}, {t: E('lihat'), pose: 'pointUp', expr: 'surprised'}, {t: E('kok'), pose: 'headHold', expr: 'shocked'},
      {t: cut(6), pose: 'idle', expr: 'neutral'}, {t: cut(7), pose: 'give', expr: 'confused'}, {t: E('fatal') - 0.1, pose: 'idle', expr: 'grimace'},
      {t: cut(9), pose: 'carryBoth', expr: 'determined'}, {t: E('kalau') + 0.05, pose: 'carryBoth', expr: 'smug'}, {t: E('karena') - 0.1, pose: 'idle', expr: 'surprised'}, {t: E('mas') + 0.1, pose: 'facepalm', expr: 'nervous'},
      {t: cut(11), pose: 'shrug', expr: 'cheesy'}, {t: E('komentar') - 0.1, pose: 'point', expr: 'cheesy'}]);
    speak(mas, 23, [[0, 'smug', 'carryBoth']]);
    // the man climbs the pole (9) and stops (10)
    walkPath(mas, [[0, 0.2, -2.2], [cut(7) - 0.02, 0.2, -2.2], [cut(7), -0.6, -2.6], [cut(9) - 0.02, -0.6, -2.6], [cut(9), -4.25, -3.9], [cut(11) - 0.02, -4.25, -3.9], [cut(11), 0.2, -2.2]]);
    updaters.push((t) => { if (inShots(t, 9) || inShots(t, 10)) { const up = smooth((t - cut(9)) / 1.5) * (1 - smooth((t - E('mas') - 0.1) / 0.8)); mas.group.position.y = up * 1.4; } else mas.group.position.y = 0; });
    // feet (3): two voltage tags and "="
    label(g, L.v1, -0.65, WY + 0.5, -3.9, E('kiri') - 0.05, cut(4), {w: 0.6, h: 0.18, bg: '#f2d24a', vis: (t) => inShots(t, 3)});
    label(g, L.v2, 0.1, WY + 0.5, -3.9, E('kanan') - 0.05, cut(4), {w: 0.6, h: 0.18, bg: '#f2d24a', vis: (t) => inShots(t, 3)});
    label(g, L.same, -0.28, WY + 0.5, -3.88, E('persis') - 0.1, cut(4), {w: 0.35, h: 0.35, bg: '#3fb06a', fg: '#fff3df', frame: '#1f6a3a', vis: (t) => inShots(t, 3)});
    // the big bird (6): wings across two wires, ZZZT
    const BB = 0.6; const big = P.bird('#7a5aa8'); big.scale.setScalar(1.0); g.add(big);
    const wingL = ball(0.3, '#6a4a98', {sx: 2.6, sy: 0.25, sz: 0.8, hull: 0.01}), wingR = ball(0.3, '#6a4a98', {sx: 2.6, sy: 0.25, sz: 0.8, hull: 0.01}); g.add(wingL, wingR);
    updaters.push((t) => { const on = inShots(t, 6); big.visible = wingL.visible = wingR.visible = on; const spread = smooth((t - E('sayap')) / 0.6);
      at(big, BB, WY - 0.45 + 0.02, -4); at(wingL, BB - 0.2, WY - 0.05 + spread * 0.1, -4, 0, 0, 0.3 + spread * 1.0); at(wingR, BB + 0.6, WY + 0.0, -4, 0, 0, -0.3 - spread * 0.5);
      const fluff = t > E('zzzt') ? 1.15 + 0.1 * Math.sin(t * 40) : 1; big.scale.set(fluff, fluff, fluff); });
    const spikes = Array.from({length: 10}, (_, i) => { const s = cone(0.03, 0.22, '#7a5aa8', {hull: 0.004}); g.add(s); updaters.push((t) => { s.visible = inShots(t, 6) && t > E('zzzt'); const a = -1.2 + i * 0.27; at(s, BB + 0.3 + Math.sin(a) * 0.35, WY - 0.05 + Math.cos(a) * 0.35, -4, 0, 0, -a); }); return s; });
    fx(g, FX.lightning([BB - 0.4, WY + 0.1, -4], [BB + 0.4, WY - 0.45, -4], E('zzzt'), {seed: 6, dur: 0.5}));
    fx(g, FX.sparks([BB + 0.2, WY - 0.2, -4], E('zzzt'), {n: 40}));
    fx(g, FX.smoke([BB + 0.2, WY, -4], E('zzzt') + 0.1, {n: 10, every: 0.1, life: 1.2, size: 0.2, grow: 2, rise: 0.4, color: '#6a6a72', opacity: 0.5}));
    label(g, L.zzzt, BB + 0.3, WY + 1.0, -3.9, E('zzzt') - 0.05, cut(7), {w: 0.9, h: 0.36, bg: '#f2d24a'});
    // people (7-8): a man reaching up, a kite caught on the wire, a child pulling it
    const kite = P.kite('#d8413a'); kite.scale.setScalar(0.7); at(kite, 1.5, WY - 0.2, -4, 0, 0, 0.3); g.add(kite); showWhen(kite, (t) => t > cut(7) - 0.1);
    const str = cyl(0.006, 0.006, 3.4, '#fbfbf8', {center: true, hull: 0}); g.add(str); updaters.push((t) => { str.visible = (inShots(t, 7) || inShots(t, 8)) && t > E('layangan') - 0.1; at(str, 1.35, 2.2, -3.4, 0, -0.15, 0.08); });
    const anak = ch('anak', {seed: 2, scale: 0.75}, g, 1.2, -2.8, -0.2); showWhen(anak.group, (t) => (inShots(t, 7) || inShots(t, 8)) && t > E('layangan') - 0.2);
    anak.act([{t: 0, pose: 'pointUp', expr: 'determined'}, {t: E('fatal'), pose: 'idle', expr: 'shocked'}, {t: E('jangan'), pose: 'idle', expr: 'grimace'}]);
    const X = new THREE.Group(); for (const r of [0.8, -0.8]) { const b = box(1.8, 0.2, 0.05, new THREE.MeshBasicMaterial({color: '#d8312a'}), {hull: 0}); b.rotation.z = r; X.add(b); } g.add(X);
    updaters.push((t) => { X.visible = inShots(t, 7) && t > E('fatal') - 0.1; X.scale.setScalar(pop(t, E('fatal') - 0.1, 0.3)); at(X, -0.3, 2.0, -2.3); });
    const pln = ch('pln', {seed: 3}, g, 2.4, -2.8, -0.3); showWhen(pln.group, (t) => inShots(t, 8) && t > E('pln') - 0.3); pln.act([{t: 0, pose: 'wave', expr: 'happy'}]);
    label(g, L.pln, 2.4, 2.35, -2.7, E('pln') - 0.1, cut(9), {w: 1.4, h: 0.32, bg: '#3f7fc8', fg: '#fff3df', frame: '#1f4a8a'});
    const broken = cyl(0.025, 0.025, 1.6, '#2b2b33', {center: true, hull: 0}); g.add(broken); updaters.push((t) => { broken.visible = inShots(t, 8) && t > E('putus') - 0.1; at(broken, -2.6, WY - 1.0, -4, 0, 0, 0.5 + Math.sin(t * 3) * 0.05); });
    fx(g, FX.sparks([-2.2, WY - 1.7, -4], E('putus'), {n: 20}), (t) => inShots(t, 8));
    label(g, L.question, 0.2, 2.65, -2.1, E('fakta') - 0.1, 1e9, {w: 2.4, h: 0.38, fg: '#8a2a36', frame: '#8a2a36', vis: (t) => t >= cut(11)});
    label(g, L.comment, 0.2, 2.25, -2.05, E('komentar') - 0.1, 1e9, {w: 1.7, h: 0.32, bg: '#e0626e', fg: '#fff3df', frame: '#8a2a36', vis: (t) => t >= cut(11)});
    fx(g, FX.confetti([0.2, 3.0, -2.0], E('komentar') + 0.05, {seed: 21}), (t) => t >= cut(12));
  }

  // ---------- inside the wire: lazy electricity, water flows downhill (2) ----------
  {
    const g = addLoc('kabel');
    under(g, '#14161c');
    const fl0 = box(30, 0.04, 14, toon('#262a36', {paint: {seed: 1311}}), {edges: false}); at(fl0, 0, -0.03, -3); g.add(fl0);
    const wall = box(30, 9, 0.2, toon('#1e2840', {paint: {seed: 1312}}), {edges: false}); at(wall, 0, 0, -6.2); g.add(wall);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6, 24, 1, true), new THREE.MeshBasicMaterial({color: '#bfe4ff', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false})); at(pipe, 0, 2.1, -3.6, 0, 0, Math.PI / 2); g.add(pipe);
    const sparks = Array.from({length: 9}, (_, i) => { const s = spark(0.9); g.add(s); updaters.push((t) => { const moving = t > E('perbedaan'); const x = moving ? -3 + ((t * 1.2 + i * 0.66) % 6) : -2.6 + i * 0.65; at(s, x, 2.1 + (moving ? 0 : Math.abs(Math.sin(t * 2 + i)) * 0.05), -3.6, moving ? 0 : 0.4); s.rotation.z = moving ? 0 : Math.sin(t + i) * 0.3; }); return s; });
    const zz = sign('Zzz', 0.5, 0.24, {bg: '#2b2b33', fg: '#fbf6ea', frame: '#fbf6ea'}); popSign(g, zz, -1.2, 3.2, -3.4, E('pemalas') - 0.1, E('perbedaan'));
    // water analogy: a slope with water flowing down
    const ramp = box(4, 0.15, 1.2, toon('#8a8a90', {paint: {seed: 1313}})); at(ramp, 0, 0.6, -3.6, 0, 0, -0.25); g.add(ramp);
    const drops = Array.from({length: 6}, (_, i) => { const d = P.droplet(0.6); g.add(d); updaters.push((t) => { const u = ((t * 0.5 + i / 6) % 1); d.visible = t > E('air') - 0.2; at(d, -1.9 + u * 3.8, 1.18 - u * 0.95, -3.4); }); return d; });
  }

  // ---------- the highway (4-5): the wire is a toll road, the bird a bumpy lane ----------
  {
    const g = addLoc('tol');
    under(g, '#8fae6a', 120);
    const grass = box(40, 0.03, 30, toon('#8fae6a', {paint: {seed: 1321, stains: 20}}), {edges: false}); at(grass, 0, -0.03, -8); g.add(grass);
    const tolR = box(30, 0.04, 2.4, toon('#4a4a52', {paint: {seed: 1322, stripes: {n: 30, color: '#f3efe6'}}}), {edges: false}); at(tolR, 0, 0, -3.6); g.add(tolR);
    const lane = box(1.0, 0.03, 6, toon('#a8906a', {paint: {seed: 1323, stains: 30}}), {edges: false}); at(lane, 1.2, 0.01, -8); g.add(lane);
    for (let i = 0; i < 12; i++) { const r = ball(0.15 + (i % 3) * 0.05, '#8a8a90', {sy: 0.6, hull: 0.008}); at(r, 1.0 + (i % 3) * 0.2, 0.05, -5.5 - i * 0.4); g.add(r); }
    const bb = P.bird('#e8737a'); bb.scale.setScalar(2.2); at(bb, 1.2, 0, -10); g.add(bb);
    label(g, L.tol, -1.2, 1.5, -3.0, E('tol') - 0.1, cut(6), {w: 1.4, h: 0.4, bg: '#3fb06a', fg: '#fff3df', frame: '#1f6a3a'});
    label(g, L.kampung, 2.0, 1.5, -5.4, E('kampung') - 0.1, cut(6), {w: 1.6, h: 0.4, bg: '#c9a06a'});
    const runners = Array.from({length: 6}, (_, i) => { const s = spark(1.0); g.add(s); updaters.push((t) => { at(s, -4 + ((t * 2 + i * 1.3) % 8), 0.03, -3.6 + (i % 2) * 0.5, Math.PI / 2); }); return s; });
    const lead = spark(1.6); g.add(lead); updaters.push((t) => { at(lead, 0.6, 0.05 + Math.abs(Math.sin(t * 6)) * 0.05, -3.2, -0.6); lead.visible = inShots(t, 5); });
    label(g, L.permisi, 0.4, 1.1, -3.0, E('permisi') - 0.1, cut(6), {w: 2.0, h: 0.34, bg: '#fbfbf8', vis: (t) => inShots(t, 5)});
  }

  return {world, chars, locGroups, update(t, camPos) {
    for (const u of updaters) u(t);
    for (const c of chars) c.update(t, camPos);
    world.updateMatrixWorld(true);
  }};
}
