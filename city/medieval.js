// Round 10a: the medieval curtain wall of 1375 to 1567 (reconstruction), its towers, five gatehouses, the citadel and its court.
// Source of the plan: data/medieval.json (positions are guesses, see scripts/reconstruct_medieval.py). Everything is merged into one Builder
// (stone, pale and slightly desaturated, drawn with the "recon" material) plus one list of water quads for the wet stretches of the ditch.
// Coordinates: x east, n north; 3D z = -n. Cheap by design: no per-tower meshes, merlons are 5-face boxes, about 60k triangles in all.

import { buildRoyal } from './royal.js?v=2612242206';

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-9))); return t * t * (3 - 2 * t); };
const P3 = (x, y, n) => [x, y, -n];

export const MED_LABELS = { wall: 'Medieval walls (reconstruction)', citadel: 'Citadel (reconstruction)' };

export function buildMedieval({ med, world, bd, bdWood, C, hash2, tint }) {
  const F = med.from || 1375, T = med.to || 1567;
  const o = world.res();
  const gy = (x, n) => { world.sample(x, n, 0, o); return o.base; };
  const WALL_H = 8.6, THICK = 2.5, TOWER_H = WALL_H + 3.2, TOWER_R = 4.6;
  const stone = (x, n, k) => tint(C('#d9d5ca'), hash2(x * 0.13 + k, n * 0.17), 0.1);
  const dark = C('#6f6c66');
  let tris0 = bd.idx.length;
  const out = { gates: [], still: [], bridges: [], labelPts: {}, tris: 0, towers: 0, merlons: 0 };

  // ---- primitives -------------------------------------------------------------------------------------------------
  const face = (pts, hint, col, f, t, uvs) => bd.face(pts, hint, uvs || null, col, f, t);
  // oriented box: centre (cx, cn), unit axes a (along) and b (across) in (x, n); half sizes ha, hb; from y0 to y1. Four sides and the top.
  function box(cx, cn, a, b, ha, hb, y0, y1, col, f, t, noSides) {
    const p = (sa, sb, y) => P3(cx + a[0] * sa + b[0] * sb, y, cn + a[1] * sa + b[1] * sb);
    const sides = [[[1, 0], [-hb, hb]], [[-1, 0], [hb, -hb]], [[0, 1], [ha, -ha]], [[0, -1], [-ha, ha]]];
    void sides;
    face([p(ha, -hb, y0), p(ha, hb, y0), p(ha, hb, y1), p(ha, -hb, y1)], [a[0], 0, -a[1]], col, f, t);
    face([p(-ha, hb, y0), p(-ha, -hb, y0), p(-ha, -hb, y1), p(-ha, hb, y1)], [-a[0], 0, a[1]], col, f, t);
    face([p(ha, hb, y0), p(-ha, hb, y0), p(-ha, hb, y1), p(ha, hb, y1)], [b[0], 0, -b[1]], col, f, t);
    face([p(-ha, -hb, y0), p(ha, -hb, y0), p(ha, -hb, y1), p(-ha, -hb, y1)], [-b[0], 0, b[1]], col, f, t);
    if (!noSides) face([p(-ha, -hb, y1), p(ha, -hb, y1), p(ha, hb, y1), p(-ha, hb, y1)], [0, 1, 0], col, f, t);
  }
  const axes = (ang) => [[Math.cos(ang), Math.sin(ang)], [-Math.sin(ang), Math.cos(ang)]];
  // round tower: prism of `ns` sides, with a cap and merlons
  function tower(cx, cn, r, y0, y1, col, f, t, ns, mer) {
    const pts = [];
    for (let i = 0; i < ns; i++) { const an = (i / ns) * Math.PI * 2; pts.push([cx + Math.cos(an) * r, cn + Math.sin(an) * r]); }
    for (let i = 0; i < ns; i++) {
      const a = pts[i], b = pts[(i + 1) % ns], mx = (a[0] + b[0]) / 2 - cx, my = (a[1] + b[1]) / 2 - cn;
      face([P3(a[0], y0, a[1]), P3(b[0], y0, b[1]), P3(b[0], y1, b[1]), P3(a[0], y1, a[1])], [mx, 0, -my], col, f, t);
    }
    for (let i = 1; i < ns - 1; i++) face([P3(pts[0][0], y1, pts[0][1]), P3(pts[i][0], y1, pts[i][1]), P3(pts[i + 1][0], y1, pts[i + 1][1])], [0, 1, 0], col, f, t);
    if (mer) { // merlons round the rim
      const nm = Math.max(6, Math.round(ns * 0.75));
      for (let i = 0; i < nm; i++) {
        const an = (i + 0.25) / nm * Math.PI * 2, rr = r - 0.55, mx = cx + Math.cos(an) * rr, mn = cn + Math.sin(an) * rr, ax = axes(an + Math.PI / 2);
        box(mx, mn, ax[0], ax[1], r * 0.26, 0.45, y1, y1 + 1.15, col, f, t); out.merlons++;
      }
    }
  }

  // ---- ring bookkeeping ---------------------------------------------------------------------------------------------
  const ring = med.wall, n = ring.length;
  let area = 0; for (let i = 0; i < n; i++) { const p = ring[i], q = ring[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
  const ccw = area > 0; // for a CCW ring the outward normal of an edge (dx, dy) is (dy, -dx)
  const edgeNormal = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return ccw ? [dy / l, -dx / l] : [-dy / l, dx / l]; };
  function nearestOnRing(x, y) {
    let best = null;
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2));
      const fx = a[0] + dx * t, fy = a[1] + dy * t, d = Math.hypot(x - fx, y - fy);
      if (!best || d < best.d) best = { d, fx, fy, i, tx: dx / Math.sqrt(L2), ty: dy / Math.sqrt(L2), nrm: edgeNormal(a, b) };
    }
    return best;
  }

  // ---- gatehouse: block with a pointed-round arch, two drum towers, a merlon crown ------------------------------------
  function gatehouse(gx, gn, nx, ny, tx, ty, s, f, t, id) {
    const w = 7 * s, depthOut = 5.5 * s, depthIn = 4.5 * s, H = (WALL_H + 3.6) * s + (s < 1 ? 1 : 0), ar = 2.2 * s, spring = 3.6 * s, g0 = gy(gx, gn) - 1.5;
    const col = stone(gx, gn, 5), dcol = dark;
    const p = (u, v, y) => P3(gx + tx * u + nx * v, y, gn + ty * u + ny * v); // u across (along the wall), v outward
    const arcPts = []; for (let k = 0; k <= 6; k++) { const an = Math.PI * (1 - k / 6); arcPts.push([Math.cos(an) * ar, spring + Math.sin(an) * ar]); }
    for (const [v, sg] of [[depthOut, 1], [-depthIn, -1]]) { // front and back faces with the opening
      const hint = [nx * sg, 0, -ny * sg];
      face([p(-w, v, g0), p(-ar, v, g0), p(-ar, v, H), p(-w, v, H)], hint, col, f, t);
      face([p(ar, v, g0), p(w, v, g0), p(w, v, H), p(ar, v, H)], hint, col, f, t);
      for (let k = 0; k < 6; k++) face([p(arcPts[k][0], v, arcPts[k][1]), p(arcPts[k + 1][0], v, arcPts[k + 1][1]), p(arcPts[k + 1][0], v, H), p(arcPts[k][0], v, H)], hint, col, f, t);
    }
    for (const sg of [-1, 1]) face([p(sg * w, -depthIn, g0), p(sg * w, depthOut, g0), p(sg * w, depthOut, H), p(sg * w, -depthIn, H)], [tx * sg, 0, -ty * sg], col, f, t); // side faces
    face([p(-w, -depthIn, H), p(w, -depthIn, H), p(w, depthOut, H), p(-w, depthOut, H)], [0, 1, 0], col, f, t); // deck
    // tunnel: two walls and the vault (dark)
    for (const sg of [-1, 1]) face([p(sg * ar, -depthIn, g0), p(sg * ar, depthOut, g0), p(sg * ar, depthOut, spring), p(sg * ar, -depthIn, spring)], [-tx * sg, 0, ty * sg], dcol, f, t);
    for (let k = 0; k < 6; k++) { const a0 = arcPts[k], a1 = arcPts[k + 1]; face([p(a0[0], -depthIn, a0[1]), p(a0[0], depthOut, a0[1]), p(a1[0], depthOut, a1[1]), p(a1[0], -depthIn, a1[1])], [-(a0[0] + a1[0]) * tx, -((a0[1] + a1[1]) / 2 - spring) , (a0[0] + a1[0]) * ty], dcol, f, t); }
    // crown: merlons on the outer and sides, and a small gate-chamber block on the deck
    const nm = Math.floor(2 * w / 2.6);
    for (let k = 0; k < nm; k++) { const u = -w + (k + 0.5) * (2 * w / nm); box(gx + tx * u + nx * (depthOut - 0.5), gn + ty * u + ny * (depthOut - 0.5), [tx, ty], [nx, ny], 0.8, 0.45, H, H + 1.2, col, f, t); out.merlons++; }
    box(gx - nx * 0.2, gn - ny * 0.2, [tx, ty], [nx, ny], w * 0.55, 2.6 * s, H, H + 3.8 * s, col, f, t);
    // two drum towers
    for (const sg of [-1, 1]) {
      const cx = gx + tx * sg * (w + 2.4 * s) + nx * 1.5, cn = gn + ty * sg * (w + 2.4 * s) + ny * 1.5;
      tower(cx, cn, 4.9 * s, gy(cx, cn) - 1.5, (TOWER_H + 4.2) * s, col, f, t, 10, true); out.towers++;
    }
    out.gates.push({ id, x: gx, n: gn, nx, ny, tx, ty });
  }

  // ---- curtain wall along a polyline of (x, n) points: pieces of at most 5 m, mitred, with a stone skirt below ground and merlons outside
  // ---- round 75: the ring after 1460. Recorded: Duke Otto of the Palatinate finds crumbling ruins, useless for defence (Jeffery). Assumed: where and how far it
  // had fallen. Heights rise and fall along the wall, with breaches; merlons only where it still stands to full height; mounds of fallen stone at the low places.
  const RUIN = med.ruin_from || 1460, rh = (i) => { const q = Math.sin(i * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }, vn = (x, k) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return rh(i + k) * (1 - s) + rh(i + 1 + k) * s; };
  const ruinH = (d, H) => H * Math.min(1, Math.max(0.1, 0.42 + 0.8 * vn(d / 26, 0) - 0.85 * sstep(0.7, 0.92, vn(d / 47, 500))));
  function curtain(pts, closed, thick, H, f, t, skip, outward, ruin) {
    const m = pts.length, segs = closed ? m : m - 1; let acc = 0;
    // mitred normals per input vertex, then interpolated along each edge
    const nrm = pts.map((p, i) => {
      const pa = closed ? pts[(i + m - 1) % m] : pts[Math.max(0, i - 1)], pb = closed ? pts[(i + 1) % m] : pts[Math.min(m - 1, i + 1)];
      const n1 = pa === p ? outward(p, pb) : outward(pa, p), n2 = pb === p ? n1 : outward(p, pb), sx = n1[0] + n2[0], sy = n1[1] + n2[1], l2 = sx * sx + sy * sy || 1, k = Math.min(1.6, 2 / l2);
      return [sx * k, sy * k];
    });
    for (let e = 0; e < segs; e++) {
      const a = pts[e], b = pts[(e + 1) % m], na = nrm[e], nb = nrm[(e + 1) % m], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue;
      const k = Math.max(1, Math.ceil(L / 5)), nn = edgeN(a, b, outward);
      for (let s = 0; s < k; s++) {
        const t0 = s / k, t1 = (s + 1) / k, ax = a[0] + (b[0] - a[0]) * t0, ay = a[1] + (b[1] - a[1]) * t0, bx = a[0] + (b[0] - a[0]) * t1, by = a[1] + (b[1] - a[1]) * t1;
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        if (skip && skip(mx, my)) continue;
        const n0 = [na[0] + (nb[0] - na[0]) * t0, na[1] + (nb[1] - na[1]) * t0], n1 = [na[0] + (nb[0] - na[0]) * t1, na[1] + (nb[1] - na[1]) * t1];
        const h = thick / 2, ga = gy(ax, ay), gb = gy(bx, by), col = stone(mx, my, 1);
        const oa = [ax + n0[0] * h, ay + n0[1] * h], ob = [bx + n1[0] * h, by + n1[1] * h], ia = [ax - n0[0] * h, ay - n0[1] * h], ib = [bx - n1[0] * h, by - n1[1] * h];
        const y0a = ga - 1.5, y0b = gb - 1.5;
        const u0 = (e * 40 + s * 5), u1 = u0 + L / k, dA = acc + L * t0, dB = acc + L * t1;
        const piece = (f2, t2, hA, hB, mer) => { const y1a = ga + hA, y1b = gb + hB;
          face([P3(oa[0], y0a, oa[1]), P3(ob[0], y0b, ob[1]), P3(ob[0], y1b, ob[1]), P3(oa[0], y1a, oa[1])], [nn[0], 0, -nn[1]], col, f2, t2, [[u0, y0a], [u1, y0b], [u1, y1b], [u0, y1a]]);
          face([P3(ib[0], y0b, ib[1]), P3(ia[0], y0a, ia[1]), P3(ia[0], y1a, ia[1]), P3(ib[0], y1b, ib[1])], [-nn[0], 0, nn[1]], col, f2, t2, [[u1, y0b], [u0, y0a], [u0, y1a], [u1, y1b]]);
          face([P3(ia[0], y1a, ia[1]), P3(ib[0], y1b, ib[1]), P3(ob[0], y1b, ob[1]), P3(oa[0], y1a, oa[1])], [0, 1, 0], tint(col, 0.3, 0.06), f2, t2);
          // merlons on the outer edge: two per 5 m piece
          for (let q = 0; q < 2; q++) {
            if (mer !== true && !(mer && rh(dA * 0.37 + q * 3.1) > 0.3)) continue;
            const tt = (q + 0.5) / 2, cx = ax + (bx - ax) * tt, cy = ay + (by - ay) * tt, nx_ = n0[0] + (n1[0] - n0[0]) * tt, ny_ = n0[1] + (n1[1] - n0[1]) * tt, ll = Math.hypot(nx_, ny_) || 1;
            const nxu = [nx_ / ll, ny_ / ll], tg = [-nxu[1], nxu[0]], yb = ga + (gb - ga) * tt + hA + (hB - hA) * tt;
            box(cx + nxu[0] * (h - 0.4), cy + nxu[1] * (h - 0.4), tg, nxu, 0.78 * (L / k) / 5, 0.4, yb, yb + 1.15, col, f2, t2); out.merlons++;
          } };
        if (!ruin || RUIN <= f || RUIN >= t) { piece(f, t, H, H, true); continue; }
        piece(f, RUIN, H, H, true);
        const hA = ruinH(dA, H), hB = ruinH(dB, H), hm = (hA + hB) / 2; piece(RUIN, t, hA, hB, Math.min(hA, hB) > H * 0.93 ? 'some' : false);
        if (hm < H * 0.72) { // fallen stone heaped against both faces
          const mh = Math.min(2.4, (H - hm) * 0.32), w = 2.2 + mh * 1.6, rc = tint(col, 0.12, 0.14);
          face([P3(ia[0], ga + mh, ia[1]), P3(ib[0], gb + mh, ib[1]), P3(ib[0] - n1[0] * w, gb - 0.3, ib[1] - n1[1] * w), P3(ia[0] - n0[0] * w, ga - 0.3, ia[1] - n0[1] * w)], [-nn[0] * 0.6, 0.8, nn[1] * 0.6], rc, RUIN, t);
          face([P3(ob[0], gb + mh, ob[1]), P3(oa[0], ga + mh, oa[1]), P3(oa[0] + n0[0] * w, ga - 0.3, oa[1] + n0[1] * w), P3(ob[0] + n1[0] * w, gb - 0.3, ob[1] + n1[1] * w)], [nn[0] * 0.6, 0.8, -nn[1] * 0.6], rc, RUIN, t);
        }
      }
      acc += L;
    }
  }
  const edgeN = (a, b, outward) => outward(a, b);

  // ---- the ring ------------------------------------------------------------------------------------------------------
  // gates first: snap to the ring, so the ring pieces near them can be skipped
  const gatesSnap = [];
  for (const g of med.gates || []) {
    const q = nearestOnRing(g.x, g.y); if (!q) continue;
    let nrm = q.nrm; const ang = (g.angle || 0) * Math.PI / 180; if (nrm[0] * Math.cos(ang) + nrm[1] * Math.sin(ang) < 0) nrm = [-nrm[0], -nrm[1]];
    gatesSnap.push({ x: q.fx, n: q.fy, nx: nrm[0], ny: nrm[1], tx: -nrm[1], ty: nrm[0], name: g.name || null });
  }
  // the old river passes through the wall: leave a water gate there (a low arch over the channel)
  const oldQ = (x, y) => world.oldIdx.nearest(x, y, 30);
  const skipRing = (x, y) => { for (const g of gatesSnap) if (Math.hypot(x - g.x, y - g.n) < 8.2) return true; const q = oldQ(x, y); return !!q && q.d < 7; };
  curtain(ring, true, THICK, WALL_H, F, T, skipRing, (p, q) => edgeNormal(p, q), true);
  // water-gate lintels: where pieces were skipped for the river, close the top with a lintel so the wall reads as continuous
  for (let e = 0; e < n; e++) {
    const a = ring[e], b = ring[(e + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(L / 5));
    for (let s = 0; s < k; s++) {
      const mx = a[0] + (b[0] - a[0]) * (s + 0.5) / k, my = a[1] + (b[1] - a[1]) * (s + 0.5) / k, q = oldQ(mx, my);
      if (!q || q.d >= 7 || gatesSnap.some((g) => Math.hypot(mx - g.x, my - g.n) < 8.2)) continue;
      const nrm = edgeNormal(a, b), tg = [-nrm[1], nrm[0]], g0 = gy(mx, my);
      box(mx, my, tg, nrm, L / k / 2 + 0.2, THICK / 2, g0 + 3.2, g0 + WALL_H, stone(mx, my, 2), F, T);
      box(mx, my, tg, nrm, 0.7 * L / k / 5, 0.4, g0 + WALL_H, g0 + WALL_H + 1.15, stone(mx, my, 3), F, T);
    }
  }
  // towers on the list (skip those on the gates)
  for (const [x, y] of med.towers || []) {
    if (gatesSnap.some((g) => Math.hypot(x - g.x, y - g.n) < 22)) continue;
    const q = nearestOnRing(x, y); if (!q) continue;
    const cx = q.fx + q.nrm[0] * 0.5, cn = q.fy + q.nrm[1] * 0.5;
    const kk = rh(cx * 0.31 + cn * 0.17); tower(cx, cn, TOWER_R, gy(cx, cn) - 1.5, gy(cx, cn) + TOWER_H, stone(cx, cn, 7), F, RUIN, 9, true); tower(cx, cn, TOWER_R, gy(cx, cn) - 1.5, gy(cx, cn) + TOWER_H * (0.5 + 0.4 * kk), stone(cx, cn, 7), RUIN, T, 9, kk > 0.75); out.towers++;
  }
  for (const g of gatesSnap) gatehouse(g.x, g.n, g.nx, g.ny, g.tx, g.ty, 1, F, T, g.name || 'gate');
  world.medGates.push(...out.gates); world.still = out.still; world.stillWin = [F, T];

  // ---- the citadel: east and north sides are walled (west and south are the town wall), corner towers, court buildings ------------------
  const cit = med.citadel, cr = cit.ring;
  const cOut = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, cx = (cr[0][0] + cr[2][0]) / 2, cy = (cr[0][1] + cr[2][1]) / 2, nx = dy / l, ny = -dx / l, mx = (p[0] + q[0]) / 2 - cx, my = (p[1] + q[1]) / 2 - cy; return nx * mx + ny * my >= 0 ? [nx, ny] : [-nx, -ny]; };
  const citSkip = (x, y) => (cit.gates || []).some((g) => Math.hypot(x - g.x, y - g.y) < 6.2);
  curtain([cr[2], cr[3], cr[0]], false, 3.2, 11.5, F, T, citSkip, cOut);
  for (const [x, y] of cit.towers || []) {
    const corner = cr.some((c) => Math.hypot(c[0] - x, c[1] - y) < 3), r = corner ? 7.4 : 5.6, h = corner ? 18.5 : 15;
    tower(x, y, r, gy(x, y) - 1.5, gy(x, y) + h, stone(x, y, 9), F, T, 10, true); out.towers++;
  }
  for (const g of cit.gates || []) { // two gatehouses on the east side, each with a timber drawbridge over the moat
    const nx = Math.cos((g.angle || 0) * Math.PI / 180), ny = Math.sin((g.angle || 0) * Math.PI / 180), tx = -ny, ty = nx;
    gatehouse(g.x, g.y, nx, ny, tx, ty, 0.78, F, T, g.kind || 'citadel gate');
    if (g.drawbridge) { // deck across the moat, rails, two piers; a raised leaf is not drawn
      const g0 = gy(g.x, g.y), wood = C('#8a6b4c'), ln = cit.moat_towards_town_m + 5;
      const pp = (u, v, y) => P3(g.x + tx * u + nx * v, y, g.y + ty * u + ny * v);
      for (let v = 3, k = 0; v < ln; v += 0.6, k++) bdWood.face([pp(-2.3, v, g0 + 0.15), pp(2.3, v, g0 + 0.15), pp(2.3, v + 0.55, g0 + 0.15), pp(-2.3, v + 0.55, g0 + 0.15)], [0, 1, 0], null, wood.clone().multiplyScalar(0.84 + 0.3 * ((k * 37) % 10) / 10), F, T); // planks
      for (const sg of [-1, 1]) { const beam = (y0, y1) => { for (const k of [-1, 1]) bdWood.face([pp(sg * 2.2 + k * 0.07, 4.5, y0), pp(sg * 2.2 + k * 0.07, ln, y0), pp(sg * 2.2 + k * 0.07, ln, y1), pp(sg * 2.2 + k * 0.07, 4.5, y1)], [k * tx, 0, -k * ty], null, wood, F, T); bdWood.face([pp(sg * 2.2 - 0.07, 4.5, y1), pp(sg * 2.2 + 0.07, 4.5, y1), pp(sg * 2.2 + 0.07, ln, y1), pp(sg * 2.2 - 0.07, ln, y1)], [0, 1, 0], null, wood, F, T); }; beam(g0 - 0.25, g0 + 0.13); beam(g0 + 0.98, g0 + 1.1); beam(g0 + 0.55, g0 + 0.63); for (let v = 4.6; v <= ln; v += 2.4) for (const k of [-1, 1]) { bdWood.face([pp(sg * 2.2 + k * 0.08, v - 0.08, g0), pp(sg * 2.2 + k * 0.08, v + 0.08, g0), pp(sg * 2.2 + k * 0.08, v + 0.08, g0 + 1.1), pp(sg * 2.2 + k * 0.08, v - 0.08, g0 + 1.1)], [k * tx, 0, -k * ty], null, wood, F, T); bdWood.face([pp(sg * 2.2 - 0.08, v + k * 0.08, g0), pp(sg * 2.2 + 0.08, v + k * 0.08, g0), pp(sg * 2.2 + 0.08, v + k * 0.08, g0 + 1.1), pp(sg * 2.2 - 0.08, v + k * 0.08, g0 + 1.1)], [k * nx, 0, -k * ny], null, wood, F, T); } } // rails one can look through
      for (const v of [10, 17, 24]) box(g.x + nx * v, g.y + ny * v, [tx, ty], [nx, ny], 2, 0.35, g0 - 3.4, g0 + 0.1, wood, F, T);
      bdWood.face([pp(-1.6, 5.8, g0 + 0.2), pp(1.6, 5.8, g0 + 0.2), pp(1.6, 6.1, g0 + 5.4), pp(-1.6, 6.1, g0 + 5.4)], [nx, 0, -ny], null, wood, F, T); // the raised leaf against the gate
      out.bridges.push({ x: g.x + nx * 16, n: g.y + ny * 16 });
    }
  }
  // the palace, the abbey and the buildings of the citadel (round 49)
  buildRoyal({ bd, gy, C, tint, hash2, stone }, { F, T, tower });

  // ---- ditch water: wet stretches near the old river and the citadel. A wet stretch ends at a dam of masonry, never in the open; the moat of the citadel has a bank lined with stone; the river keeps its own bed
  { const st2 = (x, y) => tint(C('#cfc8b8'), hash2(x * 0.3, y * 0.3), 0.1), dam = (x, y, nx, ny, off, half) => { const g = gy(x, y); box(x + nx * off, y + ny * off, [nx, ny], [-ny, nx], half, 0.8, g - 3.6, g + 0.45, st2(x, y), F, T); };
    let wetPrev = false; for (let e = 0, wet = false, last = null; e < n; e++) {
      const a = ring[e], b = ring[(e + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(L / 10)), nn = edgeNormal(a, b);
      for (let s = 0; s < k; s++) {
        const t0 = s / k, t1 = (s + 1) / k, ax = a[0] + (b[0] - a[0]) * t0, ay = a[1] + (b[1] - a[1]) * t0, bx = a[0] + (b[0] - a[0]) * t1, by = a[1] + (b[1] - a[1]) * t1, mx = (ax + bx) / 2, my = (ay + by) / 2;
        const river = [5, 14, 24].some((v) => world.inOldBed(mx + nn[0] * v, my + nn[1] * v, -6)), on = !river && world.medWet(mx + nn[0] * 12, my + nn[1] * 12) && !gatesSnap.some((g) => Math.hypot(mx - g.x, my - g.n) < 18);
        if (on !== wet) { const q = on ? [ax, ay] : last; if (q) dam(q[0], q[1], nn[0], nn[1], 14.5, 13); wet = on; }
        if (on && s === 0 && wetPrev) { const pn = edgeNormal(ring[(e + n - 1) % n], a), a0 = Math.atan2(pn[1], pn[0]); let da = Math.atan2(nn[1], nn[0]) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 0.12 && (pn[0] * (b[0] - a[0]) + pn[1] * (b[1] - a[1])) < 0) { const m = Math.max(2, Math.ceil(Math.abs(da) / 0.22)); for (let z = 0; z < m; z++) { const u = a0 + da * z / m, v = a0 + da * (z + 1) / m; out.still.push([[a[0] + Math.cos(u) * 14.5, a[1] + Math.sin(u) * 14.5], [a[0] + Math.cos(v) * 14.5, a[1] + Math.sin(v) * 14.5], gy(a[0], a[1]) - 1.0, 13]); } } }
        wetPrev = on; last = [bx, by]; if (on) out.still.push([[ax + nn[0] * 14.5, ay + nn[1] * 14.5], [bx + nn[0] * 14.5, by + nn[1] * 14.5], Math.min(gy(ax, ay), gy(bx, by)) - 1.0, 13]);
      }
    }
    const mw = cit.moat_towards_town_m, yW = gy((cr[2][0] + cr[3][0]) / 2, (cr[2][1] + cr[3][1]) / 2) - 1.15, inRing = (x, y) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    // the outer bank: round the south corner, along the side towards the town, round the north corner, along the river side; only where it is not the river itself
    const bank = [], arcAt = (c, a0, a1, r) => { const m = Math.ceil(Math.abs(a1 - a0) * r / 3); for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; bank.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } }, n1 = cOut(cr[2], cr[3]), n2 = cOut(cr[3], cr[0]), A1 = Math.atan2(n1[1], n1[0]), A2 = Math.atan2(n2[1], n2[0]), rB = mw + 0.6;
    arcAt(cr[2], A1 - 1.75, A1, rB); bank.push([world.citEnd[0] + n1[0] * rB, world.citEnd[1] + n1[1] * rB]); void A2; void n2;
    const line = [bank[0]]; for (let i = 1; i < bank.length; i++) { const p = bank[i - 1], q = bank[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.ceil(l / 4)); for (let k = 1; k <= m; k++) line.push([p[0] + (q[0] - p[0]) * k / m, p[1] + (q[1] - p[1]) * k / m]); }
    for (let i = 1; i < line.length; i++) { const p = line[i - 1], q = line[i], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.2 || !inRing(mx, my) || !world.citSide(mx, my) || world.inOldBed(mx, my, -1.5) || (cit.gates || []).some((g) => { const a = (g.angle || 0) * Math.PI / 180; return Math.abs(-(mx - g.x) * Math.sin(a) + (my - g.y) * Math.cos(a)) < 3.2; })) continue; const g = gy(mx, my), t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; box(mx, my, t, [-t[1], t[0]], l / 2 + 0.12, 0.5, g - 3.6, g + 0.38, st2(mx, my), F, T); }
    // the water: in strips along both sides and round the corners
    const mid = (mw + 5) / 2, hw = mid - 1.5, put = (p, q) => { if (world.citSide((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) && !world.inOldBed((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.5)) out.still.push([p, q, yW, hw]); };
    const path = [], arc2 = (c, a0, a1) => { for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; path.push([c[0] + Math.cos(a) * mid, c[1] + Math.sin(a) * mid]); } }; arc2(cr[2], A1 - 1.6, A1); path.push([world.citEnd[0] + n1[0] * mid, world.citEnd[1] + n1[1] * mid]);
    for (let i = 1; i < path.length; i++) { const p = path[i - 1], q = path[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.ceil(l / 3)); for (let k = 0; k < m; k++) put([p[0] + (q[0] - p[0]) * k / m, p[1] + (q[1] - p[1]) * k / m], [p[0] + (q[0] - p[0]) * (k + 1) / m, p[1] + (q[1] - p[1]) * (k + 1) / m]); }
  }
  // label anchor points: wall (west gate side, for the aerial) and citadel centre
  out.labelPts.wall = { x: -1010, n: 400, h: WALL_H }; // a point on the western run of the ring
  { let best = null; for (const p of ring) if (!best || p[1] > best[1]) best = p; out.labelPts.wall = { x: best[0], n: best[1], h: WALL_H + 3 }; }
  out.labelPts.citadel = { x: (cr[0][0] + cr[2][0]) / 2, n: (cr[0][1] + cr[2][1]) / 2, h: 26 };
  out.tris = (bd.idx.length - tris0) / 3;
  void sstep;
  return out;
}

// gate roads before 1567: an earth track from each gate to the nearest pre-1567 street end inside, and a track outwards. Returns polylines { p: [[x, n]...], f, t }.
export function gateRoads(gates, roads, ring, fOpen, tClose) {
  const res = [];
  const inRing = (x, y) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  for (const g of gates) {
    // nearest pre-1567 street vertex at least 25 m inside
    let best = null, bd = 1e9;
    for (const r of roads) { if (r.f >= tClose || r.c === 'foot') continue; for (let i = 0; i + 1 < r.p.length; i += 2) { const x = r.p[i], y = r.p[i + 1]; if (!inRing(x, y)) continue; const d = Math.hypot(x - g.x, y - g.n), v = (x - g.x) * g.nx + (y - g.n) * g.ny; if (v > -15) continue; if (d < bd) { bd = d; best = [x, y]; } } }
    const gp = [g.x + g.nx * 12, g.y0 !== undefined ? g.y0 : g.n + g.ny * 12];
    const inner = [[g.x + g.nx * 12, g.n + g.ny * 12]];
    inner.push([g.x, g.n]);
    if (best) { const dx = best[0] - g.x, dy = best[1] - g.n, L = Math.hypot(dx, dy), steps = Math.max(2, Math.ceil(L / 25)); for (let k = 1; k <= steps; k++) { const t = k / steps, bend = Math.sin(t * Math.PI) * 0.05 * L; inner.push([g.x + dx * t - dy / L * bend, g.n + dy * t + dx / L * bend]); } }
    res.push({ p: inner.slice(0, 1).concat(inner.slice(1)), f: fOpen, t: tClose });
    const outp = []; for (let k = 0; k <= 16; k++) { const d = 12 + k * 25, bend = Math.sin(k * 0.45) * 6; outp.push([g.x + g.nx * d - g.ny * bend, g.n + g.ny * d + g.nx * bend]); }
    res.push({ p: outp, f: fOpen, t: tClose });
    void gp;
  }
  return res;
}


