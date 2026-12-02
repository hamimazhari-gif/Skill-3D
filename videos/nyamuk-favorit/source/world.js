// All locations in one scene at different x offsets. Story: "Kenapa cuma aku yang digigit nyamuk" (myth, female mosquitoes, three radars, 3M Plus).
import * as THREE from 'three';
import {toon, box, cyl, ball, cone, at, sign, paintTex, pop, smooth, canvas, texFrom, INK} from './kit';
import {makeChar, setCharDesign} from './char';
import * as P from './props';
import * as FX from './vfx';
import {LOOK_PRESETS, MOODS} from './lighting';

export const LOC = {teras: 0, lab: 40, mandi: 80};

export {LOOK_PRESETS, MOODS} from './lighting';

// Cast. Design: 'sprout' (new for this video; round no-sleep face, side hair, thin brows).
export const CHAR_DESIGN = 'sprout';
const RAKA = {outfit: 'tshirt', jacket: '#f2a93a', print: '#fff3df', print2: '#d8413a', lower: '#3a4050', tie: '#f2a93a', hair: '#2b2326', hairStyle: 'side', hat: 'none'};
const CAST = {
  raka: RAKA,
  rakaHot: {...RAKA, jacket: '#ff5a2a', lower: '#ffb02a', print: '#fff06a', print2: '#ff2a2a', tie: '#ff5a2a', hair: '#d8312a'},
  rakaL: {...RAKA, outfit: 'hoodie', jacket: '#3f8a6a', hood: '#2f7a5a', tie: '#3f8a6a'},
  dodi: {outfit: 'shirt', jacket: '#7fb0d8', tie: '#3a5a8a', lower: '#3a3a48', pocket: '#6a9ac4', hair: '#2b2326', hairStyle: 'fringe', hat: 'none', glasses: true},
  sari: {hairStyle: 'hijab', hijab: '#3fb06a', brooch: '#e8c35a', hat: 'none', hair: '#3a2a26', outfit: 'tshirt', jacket: '#e0809a', print: '#fff3df', print2: '#7a5aa8', lower: '#3a4050', tie: '#e0809a'},
  bimo: {outfit: 'hoodie', jacket: '#7a5aa8', hood: '#6a4a98', lower: '#3a3a48', tie: '#7a5aa8', hair: '#2b2326', hairStyle: 'tuft', hat: 'none'},
  nenek: {hairStyle: 'bun', hair: '#e8e4dc', hat: 'none', outfit: 'batik', jacket: '#8a4a6a', print: '#f2d24a', print2: '#3a2a3a', lower: '#5a4a5a', tie: '#8a4a6a', round: true, glasses: true},
};

const studio = {...LOOK_PRESETS.interiorCool, keyI: 1.9, hemiI: 0.95, fog: '#141824', grade: {sat: 1.05, contrast: 1.08, tintAmt: 0, vignette: 0.5}};
const nightL = {...LOOK_PRESETS.night, keyI: 1.6, hemiI: 1.0};
export const LOOK = {
  teras: {...nightL},
  lab: {...studio},
  mandi: {...LOOK_PRESETS.interiorCool, keyI: 2.3, hemiI: 1.3},
};

const under = (g, color, size = 40) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toon(paintTex(color, {seed: 3}))); m.rotation.x = -Math.PI / 2; m.position.y = -0.05; g.add(m); };

export function storyFx(T, EVt) {
  return {
    flashes: [{t: EVt.mitos, dur: 0.35, color: '#ff8a7a', strength: 0.35}, {t: EVt.betina, dur: 0.3, color: '#ffe9b0', strength: 0.25}, {t: EVt.iklan, dur: 0.3, color: '#ffe9b0', strength: 0.3},
      {t: EVt.favorit, dur: 0.3, color: '#ffffff', strength: 0.25}, {t: EVt.lho, dur: 0.35, color: '#ff8a7a', strength: 0.35}, {t: EVt.tag, dur: 0.35, color: '#ffe9b0', strength: 0.4}],
    shakes: [{t: EVt.kenapa, dur: 0.4, amp: 0.012}, {t: EVt.lho, dur: 0.4, amp: 0.015}],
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
  // a swarm of mosquitoes circling a moving target {x, y, z} (target(t) returns [x, y, z] or null to hide)
  const swarm = (g, n, s, target, seed = 1) => Array.from({length: n}, (_, i) => { const m = P.mosquito(); m.group.scale.setScalar(s); g.add(m.group);
    const r0 = 0.25 + ((i * 37 + seed) % 10) * 0.035, ph = i * 2.3 + seed, sp = 3 + (i % 4) * 0.7;
    updaters.push((t) => { const tg = target(t); m.group.visible = !!tg; if (!tg) return; const a = t * sp + ph; m.group.position.set(tg[0] + Math.cos(a) * r0, tg[1] + Math.sin(a * 1.7) * 0.18, tg[2] + Math.sin(a) * r0 * 0.7); m.group.rotation.y = -a; m.flap(t); }); return m; });

  // ---------- the terrace at night: only Raka gets bitten (1-2), destined (7), the swarm moves to Dodi (9-10), the question (11-12) ----------
  {
    const g = addLoc('teras');
    under(g, '#2a2228');
    const floor = box(10, 0.1, 6, toon('#a8784a', {paint: {planks: 10, seed: 1501}}), {edges: false}); at(floor, 0, -0.1, -3); g.add(floor);
    const wall = box(10, 3.2, 0.2, toon('#e8d8b8', {paint: {seed: 1502}})); at(wall, 0, 0, -5.4); g.add(wall);
    const lamp = P.glowSprite('#ffe2a0', 1.4); at(lamp, 0, 2.7, -5.0); g.add(lamp); const bulb = ball(0.08, new THREE.MeshBasicMaterial({color: '#fff6c8'}), {hull: 0}); at(bulb, 0, 2.7, -5.1); g.add(bulb);
    const fl = FX.fireLight([0, 2.4, -3.8], {intensity: 2.0, dist: 6}); g.add(fl.obj); updaters.push((t) => fl.update(t));
    const tbl = box(1.6, 0.45, 0.8, toon('#7a5236', {paint: {planks: 3, seed: 1503}})); at(tbl, 0, 0, -3.6); g.add(tbl);
    const raka = ch('raka', {seed: 1}, g, -0.2, -3.0, 0);
    const pals = [['dodi', 1.0, -3.0, -0.2], ['sari', -1.4, -3.1, 0.25], ['bimo', 2.0, -3.3, -0.35]].map(([k, x, z, y], i) => { const c = ch(k, {seed: 2 + i}, g, x, z, y); return c; });
    const [dodi, sari, bimo] = pals;
    const nenek = ch('nenek', {seed: 6}, g, -2.4, -3.5, 0.4); showWhen(nenek.group, (t) => inShots(t, 2) || inShots(t, 1));
    nenek.act([{t: 0, pose: 'idle', expr: 'happy'}, {t: E('darahmu') - 0.1, pose: 'point', expr: 'smug'}, {t: E('mitos'), pose: 'idle', expr: 'confused'}]); speak(nenek, 3, [[0, 'smug', 'point']]);
    const rakaVis = (t) => !inShots(t, 8);
    showWhen(raka.group, rakaVis);
    raka.act([{t: 0, pose: 'idle', expr: 'happy'}, {t: E('digigit') - 0.1, pose: 'headHold', expr: 'grimace'}, {t: E('kenapa') - 0.05, pose: 'armsUp', expr: 'cry'}, {t: E('darahmu'), pose: 'headHold', expr: 'confused'},
      {t: cut(7), pose: 'shrug', expr: 'sad'}, {t: E('favorit'), pose: 'facepalm', expr: 'cry'}, {t: cut(9), pose: 'cheer', expr: 'cheesy'}, {t: E('lho'), pose: 'hips', expr: 'smug'}, {t: cut(11), pose: 'point', expr: 'cheesy'}]);
    raka.act([{t: E('digigit'), action: 'tremble', dur: 8}, {t: cut(7), action: 'tremble', dur: 3}]);
    speak(raka, 2, [[0, 'cry', 'armsUp']]); speak(raka, 22, [[0, 'sad', 'shrug'], [0.5, 'cry', 'facepalm']]);
    const lotion = cyl(0.05, 0.05, 0.18, '#7fd0a0', {hull: 0.006}); held(raka, lotion, {hand: 0, y: 0.0, z: 0.08}); showWhen(lotion, (t) => t > cut(9));
    dodi.act([{t: 0, pose: 'idle', expr: 'happy'}, {t: E('digigit'), pose: 'drink', expr: 'smug'}, {t: E('pindah'), pose: 'idle', expr: 'surprised'}, {t: E('lho') - 0.1, pose: 'headHold', expr: 'scream'}, {t: cut(11), pose: 'headHold', expr: 'grimace'}]);
    dodi.act([{t: E('lho'), action: 'tremble', dur: 6}]); speak(dodi, 27, [[0, 'scream', 'headHold']]);
    sari.act([{t: 0, pose: 'idle', expr: 'laugh'}, {t: E('lho'), pose: 'facepalm', expr: 'laugh'}]); bimo.act([{t: 0, pose: 'hips', expr: 'happy'}, {t: E('lho'), pose: 'point', expr: 'toothy'}]);
    const mv = (t) => smooth((t - E('pindah') + 0.3) / 1.4);
    swarm(g, 10, 0.18, (t) => (inShots(t, 8) ? null : [-0.2 + 1.2 * mv(t), 1.9, -2.9]));
    const X = new THREE.Group(); for (const r of [0.8, -0.8]) { const b = box(1.4, 0.18, 0.05, new THREE.MeshBasicMaterial({color: '#d8312a'}), {hull: 0}); b.rotation.z = r; X.add(b); } g.add(X);
    updaters.push((t) => { X.visible = inShots(t, 2) && t > E('mitos') - 0.1; X.scale.setScalar(pop(t, E('mitos') - 0.1, 0.3)); at(X, -2.4, 2.5, -3.2); });
    label(g, L.question, 0.2, 2.75, -2.7, E('siapa') - 0.1, 1e9, {w: 2.4, h: 0.38, fg: '#8a2a36', frame: '#8a2a36', vis: (t) => t >= cut(11)});
    label(g, L.comment, 0.2, 2.33, -2.65, E('tag') - 0.1, 1e9, {w: 1.5, h: 0.32, bg: '#e0626e', fg: '#fff3df', frame: '#8a2a36', vis: (t) => t >= cut(11)});
    fx(g, FX.confetti([0.2, 3.0, -2.6], E('tag'), {seed: 21}), (t) => t >= cut(12));
  }

  // ---------- the lab: female vs male (3), the CO2 trail (4), the thermal camera (5), skin smell (6) ----------
  {
    const g = addLoc('lab');
    under(g, '#14161c');
    const fl0 = box(70, 0.04, 14, toon('#262a36', {paint: {seed: 1511}}), {edges: false}); at(fl0, 15, -0.03, -3); g.add(fl0);
    const wall = box(70, 9, 0.2, toon('#1e2840', {paint: {seed: 1512}}), {edges: false}); at(wall, 15, 0, -6.2); g.add(wall);
    // 3: a flower and a relaxed male mosquito, a female in commando gear
    const st = cyl(0.04, 0.04, 1.2, '#4f8a4a', {hull: 0.006}); at(st, 1.3, 0, -3.4); g.add(st);
    for (let i = 0; i < 6; i++) { const p = ball(0.16, '#e8737a', {sy: 0.4, hull: 0.008}); at(p, 1.3 + Math.cos(i) * 0.18, 1.22, -3.4 + Math.sin(i) * 0.18); g.add(p); } const ctr = ball(0.1, '#f2d24a', {hull: 0.006}); at(ctr, 1.3, 1.27, -3.4); g.add(ctr);
    const male = P.mosquito(); male.group.scale.setScalar(1.1); g.add(male.group); updaters.push((t) => { at(male.group, 1.3, 1.5 + Math.sin(t * 2) * 0.03, -3.2, -0.6); male.flap(t); });
    const fem = P.mosquito(); fem.group.scale.setScalar(1.5); g.add(fem.group); const band = cyl(0.075, 0.075, 0.05, '#d8312a', {hull: 0}); band.rotation.x = Math.PI / 2; band.position.set(0, 0.05, 0.38); fem.group.add(band);
    updaters.push((t) => { at(fem.group, -1.0, 1.6 + Math.sin(t * 3) * 0.05, -3.2, 0.5); fem.flap(t); });
    label(g, L.betina, -1.0, 2.5, -3.2, E('betina') - 0.1, cut(4), {w: 1.2, h: 0.36, bg: '#e8737a', fg: '#fff3df', frame: '#8a2a36'});
    label(g, L.jantan, 1.3, 2.5, -3.2, E('jantan') - 0.1, cut(4), {w: 1.2, h: 0.36, bg: '#7fc4e8'});
    const egg = [0, 1, 2].map((i) => { const e = ball(0.06, '#fbf6ea', {sy: 1.3, hull: 0.004}); g.add(e); updaters.push((t) => { e.visible = t > E('telur') - 0.1 && inShots(t, 3); at(e, -1.2 + i * 0.15, 0.9, -3.1); }); return e; });
    // 4: Raka breathes out a coloured trail; mosquitoes from far away follow it
    const BX = 10;
    const r4 = ch('raka', {seed: 7}, g, BX - 1.2, -3.0, 0.4); r4.act([{t: 0, pose: 'idle', expr: 'neutral'}, {t: E('karbon'), pose: 'idle', expr: 'surprised'}]);
    fx(g, FX.smoke([BX - 0.9, 1.95, -2.8], E('napas'), {n: 40, every: 0.1, life: 3.0, size: 0.25, grow: 2.2, rise: 0.1, drift: 0.8, color: '#9ad0ff', opacity: 0.6}), (t) => inShots(t, 4));
    label(g, L.co2, BX + 0.2, 2.5, -3.0, E('karbon') - 0.1, cut(5), {w: 0.8, h: 0.4, bg: '#9ad0ff'});
    const far = (t) => smooth((t - E('jejak')) / 2.5);
    swarm(g, 6, 0.2, (t) => (inShots(t, 4) ? [BX + 3.0 - 3.4 * far(t), 1.9, -3.0] : null), 5);
    // 5: thermal camera — dark room, Raka glows red after exercise; the billboard
    const TX = 20;
    const r5 = ch('rakaHot', {seed: 8}, g, TX, -3.0, 0); r5.act([{t: 0, pose: 'cheer', expr: 'happy'}, {t: E('iklan'), pose: 'hips', expr: 'nervous'}]); r5.act([{t: E('olahraga'), action: 'jump', dur: 0.5}]);
    const hg = P.glowSprite('#ff5a2a', 2.6); at(hg, TX, 1.4, -3.2); g.add(hg);
    fx(g, FX.fall([TX, -3.0, 0.8, 0.4], {n: 30, h: 1.4, speed: 0.6, color: '#bfe4ff', size: 0.05, from: E('olahraga'), to: cut(6)}));
    const bb = sign(L.makan, 1.8, 0.5, {bg: '#d8312a', fg: '#fff3df', frame: '#f2d24a'}); popSign(g, bb, TX, 2.55, -3.0, E('iklan') - 0.1, cut(6));
    swarm(g, 8, 0.2, (t) => (inShots(t, 5) && t > E('panas') ? [TX + 2.5 * (1 - smooth((t - E('panas')) / 2)), 1.9, -2.8] : null), 9);
    // 6: skin smell — green wavy aroma, a mosquito holds a menu
    const SX = 30;
    const r6 = ch('raka', {seed: 9}, g, SX - 0.6, -3.0, 0.3); r6.act([{t: 0, pose: 'idle', expr: 'confused'}, {t: E('menarik'), pose: 'shrug', expr: 'nervous'}]);
    fx(g, FX.smoke([SX - 0.6, 1.2, -2.9], E('bau'), {n: 40, every: 0.1, life: 2.5, size: 0.18, grow: 2, rise: 0.6, drift: 0.5, color: '#9ad04a', opacity: 0.45}), (t) => inShots(t, 6));
    const chef = P.mosquito(); chef.group.scale.setScalar(1.2); g.add(chef.group); updaters.push((t) => { at(chef.group, SX + 0.7, 1.8 + Math.sin(t * 3) * 0.05, -3.0, -0.6); chef.flap(t); });
    const menu = sign(L.menu, 1.3, 0.5, {bg: '#fbf6ea', fg: '#351f22', frame: '#8a5a3a'}); popSign(g, menu, SX + 0.1, 2.5, -2.9, E('penelitian') - 0.1, cut(7));
    const bac = Array.from({length: 8}, (_, i) => { const b = ball(0.05, ['#7fd0a0', '#9ad04a'][i % 2], {sx: 1.6, hull: 0.004}); g.add(b); updaters.push((t) => { b.visible = inShots(t, 6) && t > E('bakteri') - 0.2; at(b, SX - 0.9 + (i % 4) * 0.2, 1.0 + Math.floor(i / 4) * 0.3 + Math.sin(t * 2 + i) * 0.03, -2.7, t + i); }); return b; });
  }

  // ---------- the bathroom: lotion, long sleeves, 3M Plus (8) ----------
  {
    const g = addLoc('mandi');
    under(g, '#2a2228');
    g.add(P.room(6, 3, 5, {wall: '#cfe4ee', floor: '#9ab0bc', wain: '#7fb0c8', tiles: true}));
    const tub = box(1.6, 0.9, 0.9, toon('#e8eef4', {paint: {seed: 1521}})); at(tub, 1.5, 0, -3.6); g.add(tub);
    const water = box(1.45, 0.02, 0.75, new THREE.MeshBasicMaterial({color: '#7fc4e8'}), {hull: 0}); g.add(water); updaters.push((t) => { const u = smooth((t - E('menguras')) / 1.0); water.visible = u < 0.98; at(water, 1.5, 0.85 - u * 0.7, -3.6); });
    const lid = box(1.7, 0.06, 1.0, '#3f7fc8', {hull: 0.006}); g.add(lid); updaters.push((t) => { const u = smooth((t - E('menutup')) / 0.6); at(lid, 1.5 + (1 - u) * 1.5, 0.92 + (1 - u) * 0.6, -3.6, 0, 0, (1 - u) * 1.2); });
    const bottles = [0, 1, 2].map((i) => { const b = cyl(0.07, 0.07, 0.3, '#9ad04a', {hull: 0.005}); g.add(b); updaters.push((t) => { const u = smooth((t - E('mendaur') - i * 0.15) / 0.6); at(b, -1.9 + i * 0.18, 0.4 * (1 - u) + 0.0, -3.4 + u * 0.1); }); return b; });
    const bin = cyl(0.25, 0.22, 0.5, '#3fb06a', {hull: 0.008}); at(bin, -1.7, 0, -3.5); g.add(bin);
    const rl = ch('rakaL', {seed: 10}, g, -0.2, -2.9, 0.1);
    rl.act([{t: 0, pose: 'idle', expr: 'happy'}, {t: E('lotion'), pose: 'drink', expr: 'proud'}, {t: E('lengan'), pose: 'flex', expr: 'determined'}, {t: E('menguras'), pose: 'point', expr: 'happy'}, {t: E('demam'), pose: 'cheer', expr: 'cheesy'}]);
    const lo = cyl(0.05, 0.05, 0.18, '#7fd0a0', {hull: 0.006}); held(rl, lo, {y: 0.0, z: 0.08});
    [[L.guras, 'menguras'], [L.tutup, 'menutup'], [L.daur, 'mendaur']].forEach(([tx, k], i) => label(g, '✓ ' + tx, 0.25, 2.65 - i * 0.36, -2.8, E(k) - 0.1, cut(9), {w: 1.5, bg: '#fbfbf8', fg: '#1f6a3a'}));
  }

  return {world, chars, locGroups, update(t, camPos) {
    for (const u of updaters) u(t);
    for (const c of chars) c.update(t, camPos);
    world.updateMatrixWorld(true);
  }};
}
