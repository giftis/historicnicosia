// Walled gardens and ruined plots (round 7). Plots come from data/gardens_1882.json ([x0, y0, x1, y1, t] metres from the centre; t = year built over)
// and from the houses thinned out before 1878. Output: low mud walls and beds into Builders, and tree specs ({x, y, sp, a, b, s}) for the scatter system.
import { hash, gardenSpecies, T_SPECIES_SHIFT, T_VENICE, T_BRITISH } from './period.js?v=2612180143';

const P3 = (x, y, h) => [x, h, -y];
export function wallBox(bd, A, B, th, h, c, f, t, h2) { // a low wall slab from A to B (x, north), thickness th, height h (h2 at B end if given)
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); if (l < 0.3) return;
  const dxn = dx / l, dyn = dy / l, nx = -dyn * th / 2, ny = dxn * th / 2, hb = h2 == null ? h : h2;
  const c0 = [A[0] - nx, A[1] - ny], c1 = [B[0] - nx, B[1] - ny], c2 = [B[0] + nx, B[1] + ny], c3 = [A[0] + nx, A[1] + ny];
  const H = (p) => (p === c0 || p === c3 ? h : hb);
  const side = (p, q, hint) => bd.face([P3(p[0], p[1], 0), P3(q[0], q[1], 0), P3(q[0], q[1], H(q)), P3(p[0], p[1], H(p))], hint, null, c, f, t);
  side(c0, c1, [dyn, 0, dxn]); // outward of the -n side
  side(c2, c3, [-dyn, 0, -dxn]);
  side(c1, c2, [dxn, 0, -dyn]);
  side(c3, c0, [-dxn, 0, dyn]);
  bd.face([P3(c0[0], c0[1], h), P3(c1[0], c1[1], hb), P3(c2[0], c2[1], hb), P3(c3[0], c3[1], h)], [0, 1, 0], null, c, f, t);
}

// plots: [[x0, y0, x1, y1, t]]; o: { bdWall, bdBed, bdBed2, roadNear(x, y, d), cWall, f0, rnd, wall(x, y) -> true if the wall may stand here }
export function buildPlots(plots, o) {
  const trees = []; let nWalls = 0, nBeds = 0;
  for (let pi = 0; pi < plots.length; pi++) {
    const [x0, y0, x1, y1, t] = plots[pi], w = x1 - x0, hh = y1 - y0; if (w < 3 || hh < 3) continue;
    const own = plots[pi][5], f = own != null ? own : Math.max(o.f0 || T_VENICE, 1550), seed = pi * 1.7;
    const tt = own != null ? t : Math.min(t, 1920 + 30 * hash(seed, 3.3)); // round 11: the mud garden walls of the 1882 plots do not stand today: they fall away between 1920 and 1950
    if (tt <= f) continue;
    // low mud walls round the plot (1.2 to 1.7 m), with a gap for a gate and gaps where a street passes
    const edges = [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]];
    const gateEdge = Math.floor(hash(seed, 3.3) * 4), wallH = 1.25 + 0.5 * hash(seed, 9.9);
    edges.forEach(([A, B], ei) => {
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / 6)); let run = null;
      const flush = () => { if (run) { const h0 = wallH * (0.88 + 0.2 * hash(seed + run[0][0], ei)), h1 = wallH * (0.88 + 0.2 * hash(seed + run[1][0], ei + 1)); wallBox(o.bdWall, run[0], run[1], 0.5, h0, o.cWall, f, tt, h1); nWalls++; run = null; } };
      for (let s = 0; s < n; s++) {
        const a = [A[0] + (B[0] - A[0]) * s / n, A[1] + (B[1] - A[1]) * s / n], b = [A[0] + (B[0] - A[0]) * (s + 1) / n, A[1] + (B[1] - A[1]) * (s + 1) / n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const gate = ei === gateEdge && s === Math.floor(n / 2), blocked = gate || o.roadNear(m[0], m[1], 3.4) || (o.wall && !o.wall(m[0], m[1]));
        if (blocked) flush(); else if (run) run[1] = b; else run = [a, b];
      }
      flush();
    });
    // beds: rows along the long axis in about half of the plots, the rest is orchard / open ground
    if (o.bdFloor) { const y = 0.12, ins = 0.35, q = [[x0 + ins, y0 + ins], [x1 - ins, y0 + ins], [x1 - ins, y1 - ins], [x0 + ins, y1 - ins]]; o.bdFloor.face(q.map((p) => P3(p[0], p[1], y)), [0, 1, 0], null, o.cFloor.clone().multiplyScalar(0.9 + 0.2 * hash(seed, 2.6)), f, tt); } // soft soil / dry grass inside the walls instead of the cracked ground
    const bedsHere = hash(seed, 5.5) < 0.6 && Math.min(w, hh) >= 9;
    const alongX = w >= hh;
    if (bedsHere) { // raised soil beds: a low ridge with an irregular edge, planted rows of small green tufts on top
      const inset = 2.0, span = alongX ? hh : w, rows = Math.min(9, Math.floor((span - 2 * inset) / 2.4));
      for (let r = 0; r < rows; r++) {
        const off = inset + 1.2 + r * 2.4 + (hash(seed, r) - 0.5) * 0.4; if (off > span - inset) break;
        const a0 = (alongX ? x0 : y0) + inset + hash(seed, r + 9) * 2, a1 = (alongX ? x1 : y1) - inset - hash(seed, r + 19) * 2;
        const P = alongX ? (a, b) => [a, y0 + b] : (a, b) => [x0 + b, a];
        const n = Math.max(2, Math.round((a1 - a0) / 1.6)); let prev = null;
        for (let i = 0; i <= n; i++) {
          const a = a0 + (a1 - a0) * i / n, hw = 0.5 + 0.28 * hash(seed + r * 3.1, i * 0.9), hy = 0.14 + 0.1 * hash(seed + r, i + 4.4), j = (hash(seed + r, i + 1.7) - 0.5) * 0.3;
          const cur = { L: P(a, off - hw + j), R: P(a, off + hw + j), T0: P(a, off - hw * 0.45 + j), T1: P(a, off + hw * 0.45 + j), hy };
          if (prev) {
            const q = (A, B, C2, D, ya, yb, hint, col) => o.bdBed.face([A, B, C2, D].map((p, k2) => P3(p[0], p[1], k2 === 0 || k2 === 3 ? ya : yb)), hint, null, col, f, tt);
            const soil = o.cBed.clone().multiplyScalar(0.9 + 0.2 * hash(seed + r, i)), ny = alongX ? [0, 0.7, -0.7] : [-0.7, 0.7, 0];
            const sl = alongX ? [0, 0.6, 0.8] : [-0.8, 0.6, 0], sr = alongX ? [0, 0.6, -0.8] : [0.8, 0.6, 0]; void ny;
            // left slope, flat top, right slope (hints decide the winding)
            o.bdBed.face([P3(prev.L[0], prev.L[1], 0.1), P3(cur.L[0], cur.L[1], 0.1), P3(cur.T0[0], cur.T0[1], cur.hy), P3(prev.T0[0], prev.T0[1], prev.hy)], alongX ? [0, 0.6, 0.8] : [-0.8, 0.6, 0], null, soil, f, tt);
            o.bdBed.face([P3(prev.T0[0], prev.T0[1], prev.hy), P3(cur.T0[0], cur.T0[1], cur.hy), P3(cur.T1[0], cur.T1[1], cur.hy), P3(prev.T1[0], prev.T1[1], prev.hy)], [0, 1, 0], null, soil.clone().multiplyScalar(1.05), f, tt);
            o.bdBed.face([P3(prev.T1[0], prev.T1[1], prev.hy), P3(cur.T1[0], cur.T1[1], cur.hy), P3(cur.R[0], cur.R[1], 0.1), P3(prev.R[0], prev.R[1], 0.1)], alongX ? [0, 0.6, -0.8] : [0.8, 0.6, 0], null, soil, f, tt);
            void q; void sl; void sr; nBeds++;
          }
          prev = cur;
        }
        // planted row: small tufts every metre along the crest
        for (let a = a0 + 0.5; a < a1 - 0.3; a += 0.7) {
          const c = P(a, off + (hash(seed + r, a) - 0.5) * 0.25), hy = 0.2, s = 0.13 + 0.09 * hash(seed + r, a * 1.3), gc = o.cLeaf.clone().multiplyScalar(0.85 + 0.3 * hash(a, r));
          const A = [c[0] - s, c[1] - s * 0.6], B = [c[0] + s, c[1] - s * 0.6], C3 = [c[0], c[1] + s], T = [c[0], c[1]];
          o.bdLeaf.face([P3(A[0], A[1], hy), P3(B[0], B[1], hy), P3(T[0], T[1], hy + 0.3)], [0, 0.4, -0.6], null, gc, f, tt);
          o.bdLeaf.face([P3(B[0], B[1], hy), P3(C3[0], C3[1], hy), P3(T[0], T[1], hy + 0.3)], [0.6, 0.4, 0.3], null, gc.clone().multiplyScalar(1.1), f, tt);
          o.bdLeaf.face([P3(C3[0], C3[1], hy), P3(A[0], A[1], hy), P3(T[0], T[1], hy + 0.3)], [-0.6, 0.4, 0.3], null, gc.clone().multiplyScalar(0.9), f, tt);
        }
        nBeds++;
      }
    }    // trees: loose rows, date palms dominant before 1700
    const area = w * hh, nT = Math.min(40, Math.floor(area / (bedsHere ? 150 : 95)));
    for (let k = 0; k < nT; k++) {
      const u = hash(seed + k * 0.77, 1.1), v = hash(seed + k * 0.77, 7.7), x = x0 + 1.8 + u * (w - 3.6), y = y0 + 1.8 + v * (hh - 3.6);
      pushTree(trees, x, y, f, tt, hash(seed + k, 2.9), hash(seed + k, 6.1), o.rnd);
    }
  }
  return { trees, nWalls, nBeds };
}

// round 52: gardens between the houses of the Byzantine and the Lusignan town. Recorded: "an open town among gardens and orchards"; Martoni (1394): the greater part of the city is gardens.
// Assumed: where each one lay. They lie on ground that was free in those years and end when a house is built there. Returns [x0, y0, x1, y1, until, from].
export function oldGardens({ stood, roads, widthOf, wet, keep, from = 700, to = 1567, count = 190, R = 520, centre = [10, -10] }) {
  const CELL = 40, G = new Map(), put = (x0, y0, x1, y1, o) => { for (let a = Math.floor(x0 / CELL); a <= Math.floor(x1 / CELL); a++) for (let b = Math.floor(y0 / CELL); b <= Math.floor(y1 / CELL); b++) { const k = a * 4096 + b; (G.get(k) || G.set(k, []).get(k)).push(o); } };
  for (const h of stood) { if (h.f >= to || h.t <= from) continue; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of h.r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } put(x0, y0, x1, y1, { x0: x0 - 2.5, y0: y0 - 2.5, x1: x1 + 2.5, y1: y1 + 2.5, f: h.f, t: h.t }); }
  for (const r of roads) { if (r.f >= to || (r.t != null && r.t <= from)) continue; const w = widthOf(r) / 2 + 1.2; for (let i = 0; i + 3 < r.p.length; i += 2) { const L = Math.hypot(r.p[i + 2] - r.p[i], r.p[i + 3] - r.p[i + 1]), n = Math.max(1, Math.ceil(L / 4)); for (let k = 0; k <= n; k++) { const x = r.p[i] + (r.p[i + 2] - r.p[i]) * k / n, y = r.p[i + 1] + (r.p[i + 3] - r.p[i + 1]) * k / n; put(x - w, y - w, x + w, y + w, { x0: x - w, y0: y - w, x1: x + w, y1: y + w, f: r.f, t: r.t == null ? 1e9 : r.t }); } } }
  const out = []; for (let i = 0; i < count * 30 && out.length < count; i++) { const a = hash(i, 1.3) * 6.283, d = 30 + Math.sqrt(hash(i, 2.7)) * (R - 30), w = 11 + hash(i, 4.1) * 15, h = 10 + hash(i, 5.9) * 13, x = centre[0] + Math.cos(a) * d, y = centre[1] + Math.sin(a) * d, q = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    if (out.some((o) => q[0] < o[2] + 3 && q[2] > o[0] - 3 && q[1] < o[3] + 3 && q[3] > o[1] - 3) || (keep || []).some((k) => Math.hypot(Math.max(0, Math.abs(k[0] - x) - w / 2), Math.max(0, Math.abs(k[1] - y) - h / 2)) < k[2])) continue;
    let bad = false; for (let u = 0; u <= 1 && !bad; u += 0.25) for (let v = 0; v <= 1 && !bad; v += 0.25) if (wet(q[0] + w * u, q[1] + h * v)) bad = true; if (bad) continue; let until = to; const seen = new Set();
    for (let a1 = Math.floor(q[0] / CELL); a1 <= Math.floor(q[2] / CELL) && !bad; a1++) for (let b1 = Math.floor(q[1] / CELL); b1 <= Math.floor(q[3] / CELL) && !bad; b1++) for (const o of G.get(a1 * 4096 + b1) || []) { if (seen.has(o)) continue; seen.add(o); if (q[0] >= o.x1 || q[2] <= o.x0 || q[1] >= o.y1 || q[3] <= o.y0) continue; if (o.f < 1180 && o.t > from) { bad = true; break; } until = Math.min(until, Math.max(o.f, from)); }
    if (!bad && until > 1180) out.push([...q, until, from]); }
  return out; }

function pushTree(trees, x, y, f, tt, u, u2, rnd) {
  const early = gardenSpecies(u, true), late = gardenSpecies(u2, false);
  if (f < T_SPECIES_SHIFT && tt > T_SPECIES_SHIFT && early !== late && u < 0.85) {
    trees.push({ x, y, sp: early, a: f, b: T_SPECIES_SHIFT, s: 0.9 + 0.3 * u2 }); trees.push({ x, y, sp: late, a: T_SPECIES_SHIFT, b: tt, s: 0.9 + 0.3 * u });
  } else trees.push({ x, y, sp: tt <= T_SPECIES_SHIFT || f >= T_SPECIES_SHIFT ? (f >= T_SPECIES_SHIFT ? late : early) : early, a: f, b: tt, s: 0.9 + 0.3 * u });
  void rnd;
}

// ruined plots from thinned houses: broken low mud walls along some edges, a few garden trees. ring: [[x, north]], window [f, T_BRITISH)
// round 8: a ruined house: irregular broken walls (a jagged top that rises and falls, gaps, a lean in plan), corner stubs standing higher, rubble heaps in the gaps and at the foot
export function buildRuin(ring, f, o, key) {
  const trees = [], tt = T_BRITISH; f = Math.max(f, 1570.7); if (tt <= f) return trees;
  const n = ring.length, rub = [];
  const tintC = (c, m) => c.clone().multiplyScalar(m);
  const best = ring[Math.floor(hash(key, 1.7) * n) % n]; let far = 1; for (const p of ring) far = Math.max(far, Math.hypot(p[0] - best[0], p[1] - best[1])); // round 39: walls broken at random looked like scraps of a fence
  const top = 2.6 + 0.9 * hash(key, 5.9), hAt = (x, y, k) => Math.max(0.22, top * Math.pow(Math.max(0, 1 - 0.92 * Math.hypot(x - best[0], y - best[1]) / far), 0.85) + (hash(key + k, 6.6) - 0.5) * 0.55);
  const wallLine = (a, b, k0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1.2) return; const m = Math.max(1, Math.round(l / 1.7)); let h0 = hAt(a[0], a[1], k0);
    for (let s = 0; s < m; s++) { const A = [a[0] + (b[0] - a[0]) * s / m, a[1] + (b[1] - a[1]) * s / m], B = [a[0] + (b[0] - a[0]) * (s + 1) / m, a[1] + (b[1] - a[1]) * (s + 1) / m], h1 = hAt(B[0], B[1], k0 + s + 1); if (h0 < 0.5 && h1 < 0.5 && hash(k0 + s, 8.8) < 0.4) rub.push([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]); else wallBox(o.bdWall, A, B, 0.52, h0, tintC(o.cWall, 0.86 + 0.2 * hash(k0 + s, 2.9)), f, tt, h1); h0 = h1; } };
  for (let i = 0; i < n; i++) wallLine(ring[i], ring[(i + 1) % n], key * 3.1 + i * 17);
  { const e = ring[(ring.indexOf(best) + 1) % n], w = ring[(ring.indexOf(best) + n - 1) % n], mid = [(best[0] + e[0]) / 2, (best[1] + e[1]) / 2], L = Math.hypot(w[0] - best[0], w[1] - best[1]), q = Math.min(1, 7 / (L || 1)); wallLine(mid, [mid[0] + (w[0] - best[0]) * q, mid[1] + (w[1] - best[1]) * q], key * 5.3 + 400); } // a wall between two rooms
  { let gx = 0, gy = 0; for (const p of ring) { gx += p[0] / n; gy += p[1] / n; } for (let k = 0; k < 4; k++) { const an = hash(key + k, 31) * 6.28, d = far * 0.16 * hash(key + k, 32), x = gx + Math.cos(an) * d, y = gy + Math.sin(an) * d, sz = Math.min(3.4, far * (0.12 + 0.12 * hash(key + k, 33))), t2 = hash(key + k, 34) * 3.14; wallBox(o.bdWall, [x - Math.cos(t2) * sz, y - Math.sin(t2) * sz], [x + Math.cos(t2) * sz, y + Math.sin(t2) * sz], sz * 1.3, 0.16 + 0.22 * hash(key + k, 35), tintC(o.cWall, 1.02 + 0.12 * hash(key + k, 36)), f, tt, 0.1 + 0.2 * hash(key + k, 37)); } }
  let cx = 0, cy = 0; for (const p of ring) { cx += p[0]; cy += p[1]; } cx /= n; cy /= n;
  for (let r = 0; r < Math.min(8, rub.length); r++) { const q = rub[r], k = 1 + Math.floor(hash(key, 80 + r) * 2); for (let m = 0; m < k; m++) { const ang = hash(key + r, 90 + m) * 6.28, d = 0.35 * hash(key + r, 95 + m), cxx = q[0] + Math.cos(ang) * d, cyy = q[1] + Math.sin(ang) * d, sx = 0.25 + 0.35 * hash(key + r, 100 + m), a2 = hash(key + r, 105 + m) * 3.14; wallBox(o.bdWall, [cxx - Math.cos(a2) * sx / 2, cyy - Math.sin(a2) * sx / 2], [cxx + Math.cos(a2) * sx / 2, cyy + Math.sin(a2) * sx / 2], 0.22 + 0.25 * hash(key + r, 110 + m), 0.12 + 0.3 * hash(key + r, 115 + m), tintC(o.cWall, 0.7 + 0.3 * hash(key + r, 120 + m)), f, tt); } } // rubble: small broken blocks
  if (hash(key, 12.1) < 0.65) { const k = hash(key, 13.3) < 0.5 ? 1 : 2; for (let i = 0; i < k; i++) pushTree(trees, cx + (hash(key, 20 + i) - 0.5) * 6, cy + (hash(key, 30 + i) - 0.5) * 6, f, tt, hash(key, 40 + i), hash(key, 50 + i)); }
  return trees;
}


