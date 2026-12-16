// Round 16: the scenes the director plays. Floods first; the siege and the building sites follow the same pattern.
// Every sentence here comes from the facts of its event (data/curated/facts_*.json). What is our estimate is said on the labels.
import { nameAt } from './names.js?v=2612161900';
import { solveFlood, floodMesh, floodDebris } from './flood.js?v=2612161900';

export function addFloodScenes({ THREE, scene, director, world, scat, F, blocks, hdrTex, sunDir, uTime, oldRiver, gates }) {
  const tmp = world.res(), hAt = (x, n, st) => world.sample(x, n, st, tmp).h;
  const bank = (P, i, st) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return Math.min(hAt(P[i][0] + nx * 17, P[i][1] + ny * 17, st), hAt(P[i][0] - nx * 17, P[i][1] - ny * 17, st)); };
  const nearestRun = (st, x, n, r) => { let best = null; for (const R of world.riverIdx[st]) R.pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - n); if (d < r && (!best || d < best.q.d)) best = { R, q: { d, s: R.s[i], fx: p[0], fy: p[1] } }; }); return best; };
  const gate = gates.find((g) => g.id === 'paphos-gate'), shows = [], places = {};
  const base = { world, F, flags: scat.flags, blocks };

  function wire(id, win, make) { // solved when first needed (or while the page idles), then kept
    let S = null, fall = 0; const get = () => { if (!S) { S = make(); S.f = floodMesh(THREE, S.sol, { hdrTex, sunDir, uTime }); S.d = floodDebris(THREE, S.sol, S.debris); scene.add(S.f.mesh, S.d.mesh); } return S; };
    const show = (p, t) => { const s = get(); s.f.mesh.visible = s.d.mesh.visible = true; s.f.U.uP.value = p; s.f.U.uFall.value = fall = 0; s.d.update(t, p); };
    const o = { id, get, playing: false, show, idle(year, dt, t) { // the slider stands on these days without the event being open, or the water runs off after it
      if (o.playing) return false; const inWin = year >= win[0] && year <= win[1]; if (inWin) { show(Math.min(1, (year - win[0]) / (win[1] - win[0]) * 1.4), t); return true; }
      if (!S || !S.f.mesh.visible) return false; fall += dt * 0.8; S.f.U.uFall.value = fall; S.d.mesh.visible = false; if (fall >= 1) S.f.mesh.visible = false; return true; } };
    shows.push(o); return o;
  }

  { // ---- 10 November 1330 (Leontios Machairas; the bridge: Leventis)
    const b = nearestRun(0, -246, -33, 400);
    if (b) {
      const P = b.R.pts, s = b.R.s, sB = b.q.s, down = P[P.length - 1][0] > P[0][0] ? 1 : -1, B = [b.q.fx, b.q.fy], up = []; // up: the river above the bridge, towards it
      P.forEach((p, i) => { const d = (sB - s[i]) * down; if (d > 0 && d < 620) up.push([d, p]); }); up.sort((x, y) => y[0] - x[0]); const U0 = up.length ? up[Math.floor(up.length * 0.45)][1] : B;
      places.bridge = B; const dir = up.length > 2 ? Math.atan2(B[0] - up[up.length - 3][1][0], B[1] - up[up.length - 3][1][1]) * 180 / Math.PI : 80;
      const fx = wire('ev-1330', [1330.84, 1330.9], () => {
        const seeds = []; P.forEach((p, i) => { const d = (sB - s[i]) * down; if (d > -520 && d < 760) seeds.push(d >= 0 ? { x: p[0], n: p[1], a: d * 0.055, s: bank(P, i, 0) + 0.25 + 0.85 * Math.exp(-d / 170) } : { x: p[0], n: p[1], a: 26 - d * 0.07, s: bank(P, i, 0) + 0.2 }); });
        const sol = solveFlood(Object.assign({}, base, { year: 1330.86, st: 0, box: [B[0] - 900, B[1] - 420, B[0] + 700, B[1] + 420], oldBed: () => false, seeds, max: 118, spread: () => 0.85 }));
        return { sol, debris: { jam: { n: 26, x: B[0] - 3 * Math.sin(dir * Math.PI / 180), n0: B[1] - 3 * Math.cos(dir * Math.PI / 180), ang: (90 - dir) * Math.PI / 180 + Math.PI / 2 }, drift: [up.map((q) => q[1]).concat([B])] } };
      });
      director.add('ev-1330', { dur: 27, storm: 1, keys: [[0, 0.02], [6, 0.16], [12, 0.42], [20, 1]], play: (p, t) => fx.show(p, t), start: () => { fx.playing = true; }, stop: () => { fx.playing = false; }, steps: [
        { at: 0, text: 'Rain falls through the night. The river comes down with great force and tears out trees.', cam: { x: U0[0], n: U0[1], dist: 250, height: 120, heading: dir }, labels: [{ x: U0[0], n: U0[1], h: 5, title: 'The Pedieos', sub: 'a small stream for most of the year' }] },
        { at: 6.5, text: 'The trees jam at the Bridge of the Seneschal, in the middle of the town, and block it.', cam: { x: B[0], n: B[1], dist: 92, height: 46, heading: dir + 28 }, labels: [{ x: B[0], n: B[1], h: 6, title: 'Bridge of the Seneschal', sub: 'about where Ledra and Hermes Street cross today' }] },
        { at: 13, text: 'The water cannot pass. It climbs over the banks and spreads through the streets. Many houses fall and many people drown.', cam: { x: B[0] - 60, n: B[1], dist: 290, height: 175, heading: dir - 24 }, labels: [{ x: B[0], n: B[1], h: 6, title: 'The blocked bridge' }] },
        { at: 20.5, text: 'A nail in the church of St George marked the height of the water. Every year, on 10 November, a procession remembered the dead.', cam: { x: B[0] - 40, n: B[1], dist: 560, height: 350, heading: dir - 50 }, labels: [{ x: B[0] - 120, n: B[1] + 20, h: 4, title: 'How far the water reached', sub: 'is our estimate: the chronicle does not say' }] }] });
    }
  }
  if (gate) { // ---- October 1859 (an eyewitness in Peristianis 1910; Ludwig Salvator 1873)
    let O = null; for (const pl of oldRiver) for (const q of pl) { if (q[0] > gate.x - 60) continue; const r = nearestRun(1, q[0], q[1], 60); if (r && r.R.big && (!O || r.q.d < O.r.q.d)) O = { p: [r.q.fx, r.q.fy], r }; }
    if (O) {
      const P = O.r.R.pts, s = O.r.R.s, G = [gate.x, gate.n], mid = [(O.p[0] + G[0]) / 2, (O.p[1] + G[1]) / 2], toG = Math.atan2(G[0] - O.p[0], G[1] - O.p[1]) * 180 / Math.PI;
      const old = oldRiver.reduce((a, b) => (b.length > a.length ? b : a), []), inner = old.filter((q) => q[0] > G[0] + 20 && world.inWall(q[0], q[1])).sort((a, b) => a[0] - b[0]), In = inner.length ? inner[Math.floor(inner.length * 0.4)] : [G[0] + 350, G[1]];
      const K = [[0, 0.02], [30, 1]];
      const fx = wire('ev-1859', [1859.8, 1859.86], () => {
        const seeds = []; P.forEach((p, i) => { const d = Math.abs(s[i] - O.r.q.s); if (d < 170) seeds.push({ x: p[0], n: p[1], a: d * 0.02, s: bank(P, i, 1) + 0.5 }); });
        const sol = solveFlood(Object.assign({}, base, { year: 1859.8, st: 1, box: [Math.min(O.p[0], G[0]) - 260, -620, 820, 620], oldBed: (x, n) => world.inOldBed(x, n, -1), gates: [{ x: G[0], n: G[1], nx: gate.nx, ny: gate.ny, len: 62, w: 7 }], seeds, max: 165, spread: (x, n) => (world.inWall(x, n) ? 0.8 : 1.9) }));
        const g = sol.at(G[0] - gate.nx * 50, G[1] - gate.ny * 50), g2 = sol.at(G[0] + gate.nx * 50, G[1] + gate.ny * 50), eG = Math.min(0.75, Math.max(g ? g.e : 0.4, g2 ? g2.e : 0.4)); K.splice(0, K.length, [0, 0.02], [7, eG * 0.45], [14.5, eG * 0.84], [17, eG * 0.98], [21, eG + (1 - eG) * 0.5], [27, 1]);
        return { sol, debris: { jam: { n: 0 }, drift: [[O.p].concat(old.filter((q) => q[0] > O.p[0] && q[0] < G[0] - 20).sort((a, b) => a[0] - b[0]), [G]), [G].concat(inner)] } };
      });
      director.add('ev-1859', { dur: 33, storm: 1, keys: K, play: (p, t) => fx.show(p, t), start: () => { fx.playing = true; fx.get(); }, stop: () => { fx.playing = false; }, steps: [
        { at: 0, text: 'October 1859. The swollen river carries trees, and they block a bridge. The water spills over the banks near the windmill.', cam: { x: O.p[0], n: O.p[1], dist: 300, height: 150, heading: toG }, labels: [{ x: O.p[0], n: O.p[1], h: 5, title: 'The river leaves its banks', sub: 'somewhere near the windmill; the exact place is not known' }] },
        { at: 7.5, text: 'It runs across the fields and stands against the walls.', cam: { x: mid[0] + 70, n: mid[1], dist: 330, height: 185, heading: toG - 18 }, labels: [{ x: G[0] - 45, n: G[1] - 70, h: 4, title: 'Water against the bastions' }] },
        { at: 14.5, text: 'The Paphos Gate has not been closed in time. The water bursts in.', cam: { x: G[0], n: G[1], dist: 125, height: 62, heading: toG + 22 }, labels: [{ x: G[0], n: G[1], h: 9, title: 'Paphos Gate', sub: 'left open, an old eyewitness remembered' }] },
        { at: 21, text: 'Inside, it follows the old riverbed through the town and wrecks houses and shops.', cam: { x: In[0], n: In[1], dist: 290, height: 170, heading: toG - 12 }, labels: [{ x: In[0], n: In[1], h: 5, title: 'The old riverbed', sub: 'still an open channel in 1859' }] },
        { at: 28, text: 'From then on the gate is shut whenever the river rises.', cam: { x: G[0] + 120, n: G[1], dist: 620, height: 400, heading: toG - 30 }, labels: [{ x: G[0] + 160, n: G[1] - 30, h: 4, title: 'How far the water reached', sub: 'is our estimate: no source says' }] }] });
    }
  }
  if (gate) { // ---- 7 November 1789: one handwritten line. Which bridge the river took is not said; shown where the road to Paphos crosses it, west of the walls
    const r = nearestRun(1, gate.x - 260, gate.n, 500); if (r) { const P = r.R.pts, s = r.R.s, C = [r.q.fx, r.q.fy], i0 = P.findIndex((p) => p[0] === C[0] && p[1] === C[1]), q = P[Math.min(P.length - 1, i0 + 6)], dir = Math.atan2(q[0] - C[0], q[1] - C[1]) * 180 / Math.PI;
      const fx = wire('ev-1789', [1789.83, 1789.87], () => { const seeds = []; P.forEach((p, i) => { const d = s[i] - r.q.s; if (Math.abs(d) < 420) seeds.push({ x: p[0], n: p[1], a: (d + 420) * 0.02, s: bank(P, i, 1) + 0.15 }); }); const sol = solveFlood(Object.assign({}, base, { year: 1789.85, st: 1, box: [C[0] - 420, C[1] - 420, C[0] + 420, C[1] + 420], oldBed: () => false, seeds, max: 60, spread: () => 1.4 })); return { sol, debris: { jam: { n: 0 }, drift: [P.filter((_, i) => Math.abs(s[i] - r.q.s) < 400)] } }; });
      director.add('ev-1789', { dur: 16, storm: 1, keys: [[0, 0.1], [11, 1]], play: (p, t) => fx.show(p, t), start: () => { fx.playing = true; }, stop: () => { fx.playing = false; }, steps: [
        { at: 0, text: '7 November 1789. ‘A great river came down and took the bridge of the city.’', cam: { x: C[0], n: C[1], dist: 130, height: 54, heading: dir + 40 }, labels: [{ x: C[0], n: C[1], h: 5, title: 'The Pedieos in flood', sub: 'shown west of the walls: an illustration' }] },
        { at: 8, text: 'One handwritten line by an unknown hand is all we have. It does not say which bridge.', cam: { x: C[0], n: C[1], dist: 330, height: 170, heading: dir + 70 }, labels: [] }] }); } }
  const fam = gates.find((g) => g.id === 'famagusta-gate');
  if (fam) { // ---- 2018: rain water at the Famagusta Gate
    const at = (v, u) => [fam.x + fam.nx * v + fam.tx * u, fam.n + fam.ny * v + fam.ty * u], hd = Math.atan2(-fam.nx, -fam.ny) * 180 / Math.PI;
    const fx = wire('ev-n-2018-famagusta-gate-flood', [2018.78, 2018.82], () => { const seeds = []; for (const v of [-38, -30, -22, -14]) for (const u of [-14, -7, 0, 7, 14]) { const q = at(v, u); seeds.push({ x: q[0], n: q[1], a: 4 + Math.abs(v) * 0.2, s: Math.max(0, hAt(q[0], q[1], 1)) + 0.45 }); } return { sol: solveFlood(Object.assign({}, base, { year: 2018.8, st: 1, box: [fam.x - 130, fam.n - 130, fam.x + 130, fam.n + 130], oldBed: () => false, gates: [{ x: fam.x, n: fam.n, nx: fam.nx, ny: fam.ny, len: 40, w: 7 }], seeds, max: 58, spread: () => 0.8 })), debris: { jam: { n: 0 }, drift: [] } }; });
    director.add('ev-n-2018-famagusta-gate-flood', { dur: 15, storm: 1, keys: [[0, 0.05], [10, 1]], play: (p, t) => fx.show(p, t), start: () => { fx.playing = true; }, stop: () => { fx.playing = false; }, steps: [
      { at: 0, text: 'Torrential rain floods the Famagusta Gate in 2018, and the cultural centre inside it has to close.', cam: { x: fam.x - fam.nx * 18, n: fam.n - fam.ny * 18, dist: 70, height: 34, heading: hd + 180 + 38 }, labels: [{ x: fam.x, n: fam.n, h: 10, title: 'Famagusta Gate', sub: 'how far the water stood is not recorded' }] },
      { at: 8.5, text: 'Restoration begins in February 2019.', cam: { x: fam.x - fam.nx * 18, n: fam.n - fam.ny * 18, dist: 92, height: 50, heading: hd + 180 + 60 }, labels: [] }] }); }
  if (gate) places.gate = [gate.x, gate.n];
  return { places, shows, prepare: () => shows.forEach((o) => o.get()), idle: (year, dt, t) => { let on = false; for (const o of shows) if (o.idle(year, dt, t)) on = true; return on; }, info: () => shows.map((o) => { const s = o.get(); return { id: o.id, tris: s.f.tris, verts: s.sol.pos.length / 3 }; }) };
}

// ---- events at a building, and all the others: the sentences of the event itself, one at a time, with a camera that keeps moving a little
const sentences = (s) => String(s).split(/(?<=[.!?])\s+(?=[A-Z0-9'"(])/);
function inParts(text, max) { const S = sentences(text); if (S.length <= max) return S; const out = [], per = text.length / max; let cur = ''; for (const s of S) { if (cur && out.length < max - 1 && cur.length + s.length * 0.5 > per) { out.push(cur); cur = s; } else cur = cur ? cur + ' ' + s : s; } out.push(cur); return out; }
const readTime = (s) => Math.max(4.2, 1.8 + s.split(/\s+/).length * 0.27);

// how each building event is shown: built from the ground, rebuilt from what was left, only scaffolded (a repair or an addition), or taken down
const BUILD = { 'ev1209': 0.02, 'ev-n-1211-castle': 0, 'ev-n-1308-tyre-rebuilt': 0.12, 'ev-n-1324-hugh4-dominican': 0, 'ev-n-1564-sophia-restored': 0.55, 'ev-1572-han': 0, 'ev-n-1593-mevlevi': 0, 'ev-n-1662-st-john': 0, 'ev-n-1680-kumarcilar': 0, 'ev-n-1695-trypiotis': 0, 'ev-n-1793-kornesios': 0, 'ev-n-1801-dervish-pasha': 0, 'ev-n-1812-hellenic-school': 0,
  'ev-e-1540-missirikou': 0, 'ev-e-1736-antonios': 0, 'ev-e-1758-loukas': 0, 'ev-e-1826-tahtelkale': 0, 'ev-e-1825-turunclu': 0, 'ev-e-1851-savvas': 0, 'ev-e-1892-sourp-boghos': 0, 'ev-e-1893-st-paul': 0, 'ev-e-1902-holy-cross-new': 0, 'ev-e-1902-akkavuk': 0, 'ev-e-2021-barnabas': 0,
  'ev-n-1826-iplik-pazari': 0, 'ev-n-1845-arab-ahmet': 0.1, 'ev-n-1854-ay-kassianos': 0.1, 'ev-n-1872-faneromeni': 0, 'ev-n-1898-gymnasium-rebuilt': 0, 'ev-n-1900-law-courts': 0, 'ev-n-1908-cyprus-museum-building': 0, 'ev-n-1937-government-house-1937': 0, 'ev-n-1939-general-hospital': 0, 'ev-n-1949-ledra-palace-hotel': 0, 'ev-n-1956-archbishops-palace': 0, 'ev-n-1967-municipal-theatre': 0, 'ev-n-2012-state-theatre': 0 };
const CONVENT = { box: { x: -911, n: -209, w: 50, d: 19, rot: 0 }, h: 16, f: 1340, t: 1567, info: { name: 'Convent of St Dominic' } };
const REPAIR = new Set(['ev-n-1821-gates', 'ev-n-1827-laleli', 'ev-n-1860-belfry', 'ev-n-1874-aziziye', 'ev-n-1980-famagusta-gate-restored', 'ev-n-2009-bedestan-restored']), DOWN = { 'ev-n-1904-saray-demolished': 'lusignan-palace', 'ev-n-1567-dominic-demolished': CONVENT, 'ev-e-2010-old-hospital': 'old-hospital', 'ev-e-1740-yeni-cami': 'yeni-cami-church' };
// works that are part of the city model itself: their own years pass while the scene is open: [from, to, how many years one part takes, where, distance, height, heading, label, note]
const GROW = { 'ev-e-1902-gsp': [1900.6, 1902.9, 1, [-742, -751], 230, 100, 20, 'The GSP stadium', 'its form is read off the aerial photo of 1963'], 'ev-e-1999-gsp-gone': [1998.3, 2000.6, 1, [-742, -751], 230, 100, 20, 'The old GSP stadium', 'pulled down in 1999'],
  'ev-1375': [1374.6, 1377.2, 1.6, [-330, 0], 1150, 560, 25, 'The medieval wall', 'its line is our reconstruction'], 'ev-1567-works': [1566.95, 1570.1, 0.9, [130, -470], 560, 250, 340, 'Banks of earth, one bastion after another', 'the order of the work is an illustration'], 'ev-1879-cutting': [1878.9, 1880, 0.8, [-676, -92], 120, 54, 62, 'The cutting beside the Paphos Gate', 'the old gate stands on the right'],
  'ev-n-1882-hajisavvas-opening': [1881.9, 1883, 0.8, [-465, -410], 150, 70, 20, 'Hajisavvas Opening', 'today Eleftheria Square'], 'ev-1881-riverbed': [1880.7, 1884.2, 1.2, [-120, -20], 210, 105, 75, 'The old riverbed', 'filled in: Hermes Street'], 'ev1969': [1968.6, 1970.6, 1.2, [-560, -345], 170, 84, 20, 'The municipal gardens', 'in the old ditch; their exact extent is an illustration'], 'ev-n-1769-bastion-garden': [1768.6, 1770.4, 1, [130, -624], 150, 70, 10, 'Costanza bastion', 'the garden is an illustration'] };

// events that happened outside the model: the city from above, looking towards the place
const OUT = { 'ev-1878-govhouse': [212, [-900, -1130], 'Government House', 'about 2.4 km from the centre, outside this model'], 'ev-1931-fire': [212, [-900, -1130], 'Government House', 'about 2.4 km from the centre, outside this model'], 'ev-n-1937-government-house-1937': [212, [-900, -1130], 'Government House', 'about 2.6 km from the centre, outside this model'], 'ev-n-1989-university-of-cyprus': [140, [880, -1120], 'University of Cyprus', 'about 2 km from the centre, outside this model'] };

export function addBuildingScenes({ bestView, heart, director, events, landmarks, sites, sightBlocked, groundAt, shake, reduced, acts, getLife, over }) {
  for (const e of events) {
    if (director.has(e.id)) continue; const P = e.place, known = P && P.x != null && P.certainty !== 'unknown' && Math.hypot(P.x, P.y) < 1300, parts = inParts(e.text, 3), at = []; let T = 0; for (const s of parts) { at.push(T); T += readTime(s); }
    const quake = e.fx === 'quake' || ['ev-1267', 'ev-1303', 'ev-1491'].includes(e.id), grow = GROW[e.id]; let L = null, mode = null, from = 0;
    const near = (tol) => { let b = null; for (const l of landmarks) { if (!l.box) continue; const dx = P.x - l.box.x, dn = P.y - l.box.n, c = Math.cos(l.box.rot), s = Math.sin(l.box.rot), d = Math.hypot(dx, dn), in_ = Math.abs(dx * c + dn * s) < l.box.w / 2 + 12 && Math.abs(-dx * s + dn * c) < l.box.d / 2 + 12; if ((d < 30 || in_) && l.f <= e.show_year + tol && l.t > e.show_year && (!b || d < b.d)) b = { d, l }; } return b && b.l; };
    if (DOWN[e.id]) { L = DOWN[e.id].box ? DOWN[e.id] : landmarks.filter((l) => l.id === DOWN[e.id] && l.box).sort((a, b) => b.r - a.r)[0]; mode = L ? 'ruin' : null; }
    else if (known && e.id in BUILD) { L = near(7); if (L) { mode = 'build'; from = BUILD[e.id]; if (e.id === 'ev1209') L = Object.assign({}, L, { h: 2.4 }); } else if (e.id === 'ev-n-1324-hugh4-dominican') { L = CONVENT; mode = 'build'; } else if (e.id === 'ev-n-1211-castle') { L = { box: { x: P.x, n: P.y, w: 52, d: 52, rot: 0 }, h: 13, f: 1211, t: 1375, info: { name: 'The castle' } }; mode = 'build'; } }
    else if (known && REPAIR.has(e.id)) { L = near(1); mode = L ? 'restore' : null; if (L && e.id === 'ev-n-1821-gates') L = Object.assign({}, L, { box: Object.assign({}, L.box, { w: 21, d: 13 }), h: 10 }); if (L && e.id === 'ev-n-1874-aziziye') { const b = L.box, c = Math.cos(b.rot), s = Math.sin(b.rot), q = c < 0 ? -1 : 1; L = { box: { x: b.x + c * q * (b.w / 2 + 3), n: b.n + s * q * (b.w / 2 + 3), w: 9, d: 9, rot: b.rot }, h: 7, f: L.f, t: L.t, info: { name: 'Aziziye Gate' } }; } } else if (known && quake) { L = near(1); mode = L ? 'quake' : null; } else if (known) L = near(1);
    const dur = Math.max(T, mode === 'build' ? 15 : grow ? 13 : 9); let A = null, t0 = 0;
    const act = () => (A = !grow && !mode && acts && acts.has(e.id) ? acts.get(e.id, e.show_year) : null);
    const cams = () => { // the side from which the thing is seen best
      const yr = e.show_year, l = A && A.l && !A.lab ? A.l : A ? null : L, Q = A && A.at ? A.at : grow ? grow[3] : l ? [l.box.x, l.box.n] : known ? [P.x, P.y] : null; if (!Q && OUT[e.id]) return parts.map((_, i) => (i ? null : { x: -60, n: 0, up: 2, dist: 900, height: 400, heading: OUT[e.id][0] })); if (!Q) { const H2 = parts.length > 1 && heart ? heart(e.id, yr) : null; return parts.map((_, i) => { if (!i) return { overview: true }; if (i > 1 || !H2) return null; const v = bestView({ x: H2.box.x, n: H2.box.n, yr, w: H2.box.w, d: H2.box.d, h: H2.h, rot: H2.box.rot, dist: Math.min(120, Math.max(70, Math.max(H2.box.w, H2.box.d) * 1.2 + 44)) }); return { x: H2.box.x, n: H2.box.n, up: 5, dist: v.dist, height: v.height, heading: v.heading }; }); } // round 22: first the town, then down into one of its quarters, beside a building that stood at the time // no known place: the whole city, one slow turn that goes on from event to event
      const x = Q[0], n = Q[1], size = e.id === 'ev1209' ? 36 : l ? Math.max(l.box.w, l.box.d, l.h * 1.5) : 24, g = groundAt(x, -n, yr);
      if (A && A.fix) return parts.map((_, i) => ({ x, n, up: 2.2, dist: A.dist * [1, 0.86, 1.2][i], height: A.height * [1, 0.9, 1.25][i], heading: A.heading + [0, -6, 7][i] })); // along a street: the houses on both sides leave one view
      if (A && A.dist > 200) return parts.map((_, i) => ({ x, n, up: 3, dist: A.dist * (1 + i * 0.08), height: A.height * (1 + i * 0.05), heading: (A.heading || 0) + [0, 20, 38][i] })); // a view of the whole town, on purpose
      if (grow) return parts.map((_, i) => ({ x, n, up: 3, dist: grow[4] * (1 + i * 0.1), height: grow[5] * (1 + i * 0.06), heading: grow[6] + [0, 22, 42][i] })); // works over a large area keep their wide view
      // round 22: first the whole thing from its best side, then closer from a little to the left or right, then a step back with the town round it
      const want = A && A.heading != null ? A.heading : null, d0 = A && A.full ? A.dist : A && A.dist ? Math.min(92, Math.max(38, A.dist * (A.dist <= 60 ? 0.94 : 0.68))) : Math.min(128, Math.max(42, size * 1.22 + 24)), out = []; let h = want;
      parts.forEach((_, i) => { const v = bestView({ x, n, yr, w: l ? l.box.w : 10, d: l ? l.box.d : 10, h: l ? (e.id === 'ev1209' ? 4 : l.h) : 4, rot: l ? l.box.rot : 0, dist: d0 * [1, 0.8, 1.3][i], want: h, hold: i ? 1 : 0 }); out.push({ x, n, up: l ? Math.min(l.h * 0.42, 9) : 2.2, dist: v.dist, height: v.height, heading: v.heading }); h = v.heading + (i % 2 ? -32 : 28); });
      return out; };
    const label = () => { const l = A && A.l ? A.l : A && A.at ? null : L, name = l ? (l.id ? nameAt(l.id, e.show_year, l.info && l.info.name) : String(l.info && l.info.name || e.short)) : e.short, sub = P && P.note ? P.note : e.id === 'ev1209' ? 'first the foundations; the east end stood by 1267, the whole church by 1326' : mode === 'build' ? 'how the site looked is an illustration' : mode === 'restore' ? 'the scaffolding is an illustration' : mode === 'quake' ? 'how much fell is our estimate' : mode === 'ruin' ? 'taken down' : '';
      if (A && (A.at || A.l)) return [{ x: A.lab ? A.lab[0] : A.at ? A.at[0] : l.box.x, n: A.lab ? A.lab[1] : A.at ? A.at[1] : l.box.n, h: A.l ? A.l.h : 9, r: A.l ? Math.max(l.box.w, l.box.d) * 0.55 : 0, title: A.label || name, sub: A.sub, off: 7.5 }]; if (grow) return [{ x: grow[3][0], n: grow[3][1], h: 10, title: grow[7], sub: grow[8], off: 7.5 }];
      if (OUT[e.id]) return [{ x: OUT[e.id][1][0], n: OUT[e.id][1][1], h: 8, title: OUT[e.id][2], sub: OUT[e.id][3], off: 9 }];
      return known || l ? [{ x: l ? l.box.x : P.x, n: l ? l.box.n : P.y, h: l ? l.h : 9, r: l ? Math.max(l.box.w, l.box.d) * 0.55 : 0, title: name, sub, off: 6.5 }] : []; };
    director.add(e.id, { dur, kind: mode || (grow ? 'grow' : acts && acts.has(e.id) ? 'act' : known ? 'view' : 'overview'), steps: () => { act(); const C = cams(), lb = label(); return parts.map((s, i) => ({ at: at[i], text: s, cam: C[i], labels: i === 0 ? lb : null })); },
      start: () => { t0 = 0; const Lf = getLife(); if (mode) { sites.open({ x: L.box.x, n: L.box.n, w: L.box.w, d: L.box.d, rot: L.box.rot, h: L.h * (L.box.k || 1) }, { mode, from, pad: /trypiotis|faneromeni$/.test(e.id) ? 6 : 0, since: L.f, until: mode === 'ruin' ? L.t : null }); if (mode === 'quake' && !reduced) shake(1.1); if (Lf && mode !== 'quake') Lf.stage(acts.workers({ x: L.box.x, n: L.box.n, w: L.box.w, d: L.box.d, rot: L.box.rot }, e.show_year)); } else if (Lf && A) Lf.stage(A.actors(), A.crowd); if (A && A.start) A.start(); },
      stop: () => { if (mode) sites.close(); if (grow) over(null); if (A && A.stop) A.stop(); const Lf = getLife(); if (Lf) Lf.stage(null); },
      play: (p, t, dt) => { t0 = t; if (mode) sites.update(Math.min(1, t / Math.min(dur, mode === 'quake' ? 9 : 14)), performance.now() / 1000, dt); if (grow) { const k = Math.min(1, Math.max(0, (t - 1) / 10.5)), gs = grow[2] * (1 - Math.pow(k, 6)) + 0.004; over(t > 13 ? null : { y: grow[0] + (grow[1] - grow[0]) * k, gs, ya: grow[0] }); } if (A && A.play) A.play(t, dt); } }); }
}

// ---- the siege, 26 July to 9 September 1570 (Calepio, Sozomeno, Paruta, Diedo in Excerpta Cypria; Jeffery). Places of the works: derived from the texts.
export function addSiegeScenes({ director, data, guns, campPos, getLife, acts }) {
  const s = data.siege1570; if (!s) return; const B = (n) => s.bastions.find((b) => b.name === n), F = (id) => s.forts.find((f) => f.id === id), bP = B('Podocattaro'), bC = B('Costanza'), bD = B("D'Avila"), bT = B('Tripoli'), sm = F('fort-santa-marina'), mg = F('fort-margheriti'), adv = ['podocattaro', 'costanza', 'davila', 'tripoli'].map((k) => F('fort-adv-' + k));
  const pairs = [[adv[0], bP], [adv[1], bC], [adv[2], bD], [adv[3], bT]].filter((q) => q[0] && q[1]).map(([a, b]) => [[a.x, a.y], [b.x, b.y]]), far = [[[sm.x, sm.y], [bP.x, bP.y]], [[mg.x, mg.y], [(bP.x + bC.x) / 2, (bP.y + bC.y) / 2]]];
  const gun = (P, rate) => (p, t) => guns.update(performance.now() / 1000, P, rate), off = () => guns.stop(), lab = (q, title, sub, h) => ({ x: q.x, n: q.y, h: h || 7, title, sub });
  const staged = { 'ev-siege-camp': () => acts.campLife([campPos.x, campPos.y], 1570), 'ev-siege-sortie': () => acts.sortie(1570.6) }; const add = (id, steps, play) => { let T = 0; for (const q of steps) { q.at = T; T += readTime(q.text) + 1.2; } director.add(id, { dur: T, steps, play, start: () => { const L = getLife(); if (L && staged[id]) L.stage(staged[id]()); }, stop: () => { off(); const L = getLife(); if (L) L.stage(null); } }); };
  const c = campPos, look = (q, dist, height, heading, up) => ({ x: q.x, n: q.y, dist, height, heading, up }), gateF = s.gates && s.gates.find((g) => /Famagusta|Giuliana/i.test(g.name || g.id || '')) || { x: 628, y: -44 };
  add('ev-siege-camp', [
    { text: 'The Ottoman army reaches Nicosia on 25 and 26 July 1570. It camps on the hills of Mandia, south-east of the walls.', cam: look(c, 190, 74, 25, 4), labels: [lab(c, 'Ottoman camp', 'its exact place is not known', 9)] },
    { text: 'The commander, Mustafa Pasha, has his pavilion here. The camp faces four bastions of the new walls.', cam: look(c, 130, 46, 300, 4), labels: [lab(c, 'The commander\u2019s pavilion', 'its look is an illustration', 10)] },
    { text: 'The walls in front of it are three years old: earth without its facing of stone, and a ditch that is not finished and has no water.', cam: look(bP, 250, 105, 300), labels: [lab(bP, 'Podocattaro bastion', 'bare earth, unfinished', 9)] }]);
  add('ev-siege-forts', [
    { text: 'By 30 July the Ottomans have raised their first fort of earth on the hill of Santa Marina.', cam: look(sm, 190, 74, 305), labels: [lab(sm, 'Santa Marina', '270 paces from the bastion (Sozomeno), 140 in Calepio', 8)] },
    { text: 'Three more follow on the hills around. They can only reach the houses, not break the main wall.', cam: look({ x: (sm.x + mg.x) / 2, y: (sm.y + mg.y) / 2 }, 440, 200, 335), labels: [lab(sm, 'Santa Marina'), lab(mg, 'Margheriti hill')] },
    { text: 'So they move closer: four new forts, one facing each of the bastions Podocattaro, Costanza, D\u2019Avila and Tripoli, only 80 paces from the ditch.', cam: look({ x: 60, y: -700 }, 640, 310, 8), labels: [lab(bP, 'Podocattaro'), lab(bC, 'Costanza'), lab(bD, 'D\u2019Avila'), lab(bT, 'Tripoli')] }], gun(far.concat(pairs), 0.8));
  add('ev-siege-sortie', [
    { text: '15 August, midday. The defenders come out through the gate towards Famagusta.', cam: look(gateF, 96, 34, 300), labels: [lab(gateF, 'Gate towards Famagusta', 'today\u2019s Famagusta Gate; the riders are an illustration', 10)] },
    { text: 'They take two of the Ottoman forts, but are driven back. Sozomeno and Calepio each count about a hundred men lost or taken.', cam: look(adv[0] || sm, 260, 110, 325), labels: [lab(adv[0] || sm, 'An Ottoman fort', 'which two were taken is not recorded', 7)] }], gun(pairs, 0.5));
  add('ev-siege-trenches', [
    { text: 'For four days the guns fire at the walls. It does little harm: the balls stick in the soft earth.', cam: look(bC, 230, 92, 338), labels: [lab(bC, 'Costanza bastion', 'its edges and parapets crumble', 9)] },
    { text: 'So the Ottomans dig. Trenches run in zigzags towards the edge of the ditch, then down into it.', cam: look({ x: (adv[1].x + bC.x) / 2, y: (adv[1].y + bC.y) / 2 }, 120, 70, 350), labels: [lab({ x: (adv[1].x + bC.x) / 2, y: (adv[1].y + bC.y) / 2 }, 'Siege trench', 'drawn after the accounts', 4)] },
    { text: 'They heap up banks of earth, 25 feet broad, to cross the ditch. Inside, the defenders build new walls behind the broken bastions.', cam: look(bP, 170, 84, 318), labels: [lab(bP, 'Podocattaro bastion', 'a second wall is built inside it', 9)] }], gun(pairs, 1.3));
  add('ev-siege-fall', [
    { text: '9 September 1570. From dawn the Ottomans attack four bastions at once.', cam: look({ x: 0, y: -640 }, 560, 230, 5), labels: [lab(bP, 'Podocattaro'), lab(bC, 'Costanza'), lab(bD, 'D\u2019Avila'), lab(bT, 'Tripoli')] },
    { text: 'Where they break in, the sources disagree: at the Podocattaro bastion (Sozomeno, Calepio) or at the Costanza (Diedo, Jeffery).', cam: look({ x: (bP.x + bC.x) / 2, y: (bP.y + bC.y) / 2 }, 330, 150, 335), labels: [lab(bP, 'Podocattaro', 'Sozomeno and Calepio'), lab(bC, 'Costanza', 'Diedo and Jeffery')] },
    { text: 'The city falls after about 45 days. All the eyewitness accounts we found come from the Venetian side.', cam: look({ x: 0, y: -120 }, 860, 420, 350), labels: [] }], gun(pairs, 1.8));
}
