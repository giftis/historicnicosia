// Round 16: the scenes the director plays. Floods first; the siege and the building sites follow the same pattern.
// Every sentence here comes from the facts of its event (data/curated/facts_*.json). What is our estimate is said on the labels.
import { solveFlood, floodMesh, floodDebris } from './flood.js';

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
  if (gate) places.gate = [gate.x, gate.n];
  return { places, shows, prepare: () => shows.forEach((o) => o.get()), idle: (year, dt, t) => { let on = false; for (const o of shows) if (o.idle(year, dt, t)) on = true; return on; }, info: () => shows.map((o) => { const s = o.get(); return { id: o.id, tris: s.f.tris, verts: s.sol.pos.length / 3 }; }) };
}
