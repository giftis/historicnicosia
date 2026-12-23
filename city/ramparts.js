// Bastioned Venetian rampart (round 6): battered masonry scarp in thin courses over a dark base course, rounded stone cordon, low parapet.
// The earth terreplein (grass/earth top, sloping down to the city) and the ditch are in the terrain heightfield (fields.js); this file adds the
// masonry on top of that, plus the three gatehouses (arched passage) and the causeway bridge across the dry ditch.
import * as THREE from 'three';
import { hash } from './fields.js?v=2612232243';
import { buildGates, archBridge, earthBank } from './gates.js?v=2612232243';

const C = (h) => new THREE.Color(h);
function stations(pts, outward) { // mitred outward offset vectors per point
  const nl = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const segN = []; for (let i = 0; i < pts.length - 1; i++) { let n = nl(pts[i], pts[i + 1]); const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; if (!outward(m[0] + n[0] * 3, m[1] + n[1] * 3)) n = n; else n = [-n[0], -n[1]]; segN.push(n); }
  // outward() returns true when the probe is INSIDE the wall: then flip (handled above); stations average neighbours
  return pts.map((p, i) => {
    if (i === 0) return segN[0]; if (i === pts.length - 1) return segN[segN.length - 1];
    const n1 = segN[i - 1], n2 = segN[i], m = [n1[0] + n2[0], n1[1] + n2[1]], l2 = m[0] * m[0] + m[1] * m[1];
    if (l2 < 0.3) return n1; let k = 2 / l2; if (k * Math.sqrt(l2) > 1.6) k = 1.6 / Math.sqrt(l2); return [m[0] * k, m[1] * k];
  });
}
export function cutPiece(pts, c, R) { // the parts of a polyline outside the disc (c, R)
  const res = []; let cur = [pts[0]]; const ins = (p) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 < R * R; let curIn = ins(pts[0]); if (curIn) cur = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], a = dx * dx + dy * dy, b = 2 * (dx * (p[0] - c[0]) + dy * (p[1] - c[1])), cc = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 - R * R, disc = b * b - 4 * a * cc;
    const at = (t) => [p[0] + dx * t, p[1] + dy * t];
    if (disc <= 0 || a < 1e-9) { if (!curIn) cur.push(q); continue; }
    const sq = Math.sqrt(disc), t0 = (-b - sq) / (2 * a), t1 = (-b + sq) / (2 * a);
    if (t1 <= 0 || t0 >= 1) { if (!curIn) cur.push(q); continue; }
    if (t0 > 0) { cur.push(at(t0)); if (cur.length > 1) res.push(cur); cur = []; curIn = true; }
    if (t1 < 1) { cur = [at(t1), q]; curIn = false; } else curIn = true;
  }
  if (!curIn && cur.length > 1) res.push(cur);
  return res;
}

function splitAt(pts, c, R) { // the parts of a polyline inside the disc (c, R), as straight pieces
  const res = []; for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], a = dx * dx + dy * dy, b = 2 * (dx * (p[0] - c[0]) + dy * (p[1] - c[1])), cc = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 - R * R, disc = b * b - 4 * a * cc;
    if (a < 1e-9 || disc <= 0) continue; const sq = Math.sqrt(disc), t0 = Math.max(0, (-b - sq) / (2 * a)), t1 = Math.min(1, (-b + sq) / (2 * a)); if (t1 <= t0) continue;
    const A = [p[0] + dx * t0, p[1] + dy * t0], B = [p[0] + dx * t1, p[1] + dy * t1], l = res[res.length - 1];
    if (l && Math.hypot(l[l.length - 1][0] - A[0], l[l.length - 1][1] - A[1]) < 0.01) l.push(B); else res.push([A, B]);
  } return res;
}

const onRange = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), s = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l, d = Math.abs((p[0] - a[0]) * -dy + (p[1] - a[1]) * dx) / l; return d < 2.2 && s > -0.01 && s < l + 0.01; };
function rangeOf(pts, a, b) { // the parts of a polyline that lie on the straight stretch a to b, and the rest
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), S = (p) => ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L, D = (p) => Math.abs((p[0] - a[0]) * -dy + (p[1] - a[1]) * dx) / L, res = []; const add = (p, q, on) => { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.02) return; const l = res[res.length - 1]; if (l && l.on === on && Math.hypot(l.pts[l.pts.length - 1][0] - p[0], l.pts[l.pts.length - 1][1] - p[1]) < 0.05) l.pts.push(q); else res.push({ on, pts: [p, q] }); };
  for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1], s0 = S(p), s1 = S(q); if (D(p) > 2.2 || D(q) > 2.2 || Math.abs(s1 - s0) < 1e-6) { add(p, q, false); continue; } const T = [0, (0 - s0) / (s1 - s0), (L - s0) / (s1 - s0), 1].filter((t) => t >= 0 && t <= 1).sort((x, y) => x - y), P = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; for (let k = 0; k < T.length - 1; k++) { const m = (T[k] + T[k + 1]) / 2, s = s0 + (s1 - s0) * m; add(P(T[k]), P(T[k + 1]), s > 0 && s < L); } }
  return res; }

export function buildRamparts(W, bd, f, tAll, earth, bare, grass, plaster, tile) { const t = tAll;
  const TOP = W.TOP, DM = W.D_MOAT, MS = W.MID_S, MY = W.MID_Y, CR = W.CREST, sf = (y) => (y <= MY ? MS + (MY - y) / (MY + DM) * (W.TOE - MS) : MS + (y - MY) / (TOP - MY) * (CR - MS)); // outer face: s metres outwards at height y
  const cStone = C('#d9cdb4'), cBase = C('#a09578'), cCord = C('#e4d8bd'), cDark = C('#4f463a'); // warm mid-tones: the texture carries the courses, the sun must not burn them out
  const tint = (c, k) => c.clone().multiplyScalar(k);
  const GR = (g) => (g.hw || 8.2) - 0.8;
  let pieces = W.wallRuns.slice();
  for (const g of W.gates) pieces = pieces.flatMap((p) => cutPiece(p, [g.x, g.n], GR(g)));
  pieces = pieces.map((pts) => ({ pts, t: tAll }));
  for (const g of W.openings) pieces = pieces.flatMap((o) => cutPiece(o.pts, [g.x, g.n], g.r).map((pts) => ({ pts, t: o.t })).concat(splitAt(o.pts, [g.x, g.n], g.r).map((pts) => ({ pts, t: Math.min(o.t, g.f), open: 1 })))); // this stretch of wall stands until the opening is cut
  if (W.square) { const { a, b } = W.square.low; pieces = pieces.flatMap((o) => rangeOf(o.pts, a, b).map((q) => (q.on ? { pts: q.pts, t: Math.min(o.t, W.square.f), open: o.t <= W.square.f ? o.open : 2 } : { pts: q.pts, t: o.t, open: o.open }))); } // round 35: beside the new Eleftheria Square the wall is level with the street
  const inside = (x, y) => W.inWall(x, y);
  let nFaces = 0; const tops = [];
  const bankFace = (A, B, f0, f1) => { const y = (S) => [S.p[0], TOP + 0.02, -S.p[1]], g = (S) => [S.p[0] - S.a[0] * 2.4, -0.2, -(S.p[1] - S.a[1] * 2.4)]; (grass || earth).face([g(A), g(B), y(B), y(A)], [-A.a[0], 0.6, A.a[1]], null, C('#b8ad7e'), f0, f1); nFaces++; }; // the inner slope of the earth bank, towards the street
  const low = (S) => { const o = W.sample(S.p[0] - S.a[0] * 1.5, S.p[1] - S.a[1] * 1.5, 1, null, null, true); return o.h < TOP - 0.4; };
  for (const { pts: pc, t, open } of pieces) {
    if (pc.length < 2) continue;
    const st = stations(pc, inside);
    if (open && t < tAll) for (const e of [0, pc.length - 1]) { // the two cut faces of the wall, seen from the year of the opening
      if (open === 2 && Math.min(Math.hypot(pc[e][0] - W.square.low.a[0], pc[e][1] - W.square.low.a[1]), Math.hypot(pc[e][0] - W.square.low.b[0], pc[e][1] - W.square.low.b[1])) > 1.5) continue; const tAll = W.square && open === 1 && onRange(pc[e], W.square.low.a, W.square.low.b) ? W.square.f : 9999;
      const p = pc[e], a = st[e], o = pc[e ? e - 1 : 1], dir = [o[0] - p[0], 0, -(o[1] - p[1])], bk = W.bank(p, a), V = (s, y) => [p[0] + a[0] * s, y, -(p[1] + a[1] * s)];
      bd.face([V(W.TOE, -DM), V(MS, MY), V(CR, TOP), V(CR, -DM)], dir, null, tint(cStone, 0.86), t, tAll); bd.face([V(CR, TOP), V(CR, TOP + 1.1), V(CR - 0.5, TOP + 1.1), V(CR - 0.5, TOP)], dir, null, tint(cStone, 0.86), t, tAll);
      bd.face([V(CR, -0.4), V(CR, TOP), V(-bk, TOP), V(-bk - 2.4, -0.4)], dir, null, tint(cStone, 0.78), t, tAll);
    }
    { // earth top behind the parapet (drawn by the terrain material), as broad as the street behind it allows; its inner edge changes gently along the wall
      const S = []; for (let i = 0; i < pc.length - 1; i++) { const p = pc[i], q = pc[i + 1], a = st[i], b = st[i + 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5)); for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n, pp = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], aa = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; S.push({ pp, a: aa, bk: W.bank(pp, aa) }); } }
      for (let r = 0; r < 2; r++) { for (let i = 1; i < S.length; i++) S[i].bk = Math.min(S[i].bk, S[i - 1].bk + 1.6); for (let i = S.length - 2; i >= 0; i--) S[i].bk = Math.min(S[i].bk, S[i + 1].bk + 1.6); }
      for (const q of S) { q.p = [q.pp[0] - q.a[0] * q.bk, q.pp[1] - q.a[1] * q.bk]; q.o = [q.pp[0] + q.a[0] * (CR - 0.4), q.pp[1] + q.a[1] * (CR - 0.4)]; }
      for (let i = 1; i < S.length; i++) { const A = S[i - 1], B = S[i], qd = [A.o, B.o, B.p, A.p]; if (t < tAll) qd.t = t; tops.push(qd); if (low(A) || low(B)) bankFace(A, B, f, t); } /* round 94: with the terrain (before: f + 0.5) */
    }
    for (let i = 0; i < pc.length - 1; i++) {
      const p = pc[i], q = pc[i + 1], a = st[i], b = st[i + 1], len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < 0.05) continue;
      const jit = hash(p[0] * 0.31, p[1] * 0.17);
      const fS = 1571 + 29 * ((Math.atan2(p[1], p[0]) / Math.PI + 1) / 2); // round 11: the Venetians left bare earth (1567-1570); the stone facing is an Ottoman addition of unknown date, shown spreading round the ring from 1571 to 1600 (an estimate)
      const fE = f; // round 94: the earth faces come with the earth of the terrain, which grows in as a whole at 1567 (before: f + up to 1.6 years, so the tops stood there for a while without their sides, like an open shell)
      const Wv = (pp, aa, s, y) => [pp[0] + aa[0] * s, y, -(pp[1] + aa[1] * s)];
      const face = (s0, y0, s1, y1, col) => { // profile segment from (s0,y0) to (s1,y1), normal = left of travel in (s, y)
        const ds = s1 - s0, dy = y1 - y0, nl = Math.hypot(ds, dy) || 1, ns = -dy / nl, ny = ds / nl;
        bd.face([Wv(p, a, s0, y0), Wv(q, b, s0, y0), Wv(q, b, s1, y1), Wv(p, a, s1, y1)], [a[0] * ns, ny, -(a[1] * ns)], null, col, fS, t); nFaces++;
      };
      const eface = (s0, y0, s1, y1, col) => { // bare earth, before the stone: same profile, softer slope
        const ds = s1 - s0, dy = y1 - y0, nl = Math.hypot(ds, dy) || 1, ns = -dy / nl, ny = ds / nl;
        (bare || earth || bd).face([Wv(p, a, s0, y0), Wv(q, b, s0, y0), Wv(q, b, s1, y1), Wv(p, a, s1, y1)], [a[0] * ns, ny, -(a[1] * ns)], null, col, fE, fS);
      };
      // thin parapet on the edge, the sloping upper face, a cordon, the steep lower wall in thin courses (traversal: inside -> over the top -> down the outer face)
      const tj = 0.2 * (hash(p[0] * 0.53, p[1] * 0.29) - 0.5) + (hash(Math.floor(p[0] / 40), Math.floor(p[1] / 40)) < 0.12 ? -0.45 : 0); // slightly irregular, now and then a lower, damaged stretch
      face(CR - 0.5, TOP, CR - 0.5, TOP + 1.05 + tj, tint(cStone, 0.96)); face(CR - 0.5, TOP + 1.05 + tj, CR, TOP + 1.05 + tj, tint(cCord, 0.9)); face(CR, TOP + 1.05 + tj, CR, TOP, tint(cStone, 1.0));
      const worn = hash(Math.floor(p[0] / 34) + 3, Math.floor(p[1] / 34)) < 0.5, tW = 1700 + 120 * hash(Math.floor(p[0] / 34), Math.floor(p[1] / 34) + 9), up = (b2, c, f1, t1) => { const ds = CR - MS, dy = TOP - MY, nl = Math.hypot(ds, dy); b2.face([Wv(p, a, CR, TOP), Wv(q, b, CR, TOP), Wv(q, b, MS, MY + 0.18), Wv(p, a, MS, MY + 0.18)], [a[0] * dy / nl, -ds / nl, -(a[1] * dy / nl)], null, c, f1, t1); nFaces++; };
      if (worn && grass) { up(bd, tint(cStone, 0.95 + 0.06 * jit), fS, Math.min(t, tW)); if (t > tW) up(grass, tint(C('#b3a876'), 0.92 + 0.14 * jit), tW, t); } else up(bd, tint(cStone, 0.95 + 0.06 * jit), fS, t); // in places the facing has fallen and grass covers the slope (photograph of about 1900; which places: an illustration)
      const cp = [[MS, MY + 0.18], [MS + 0.3, MY + 0.12], [MS + 0.38, MY - 0.06], [MS + 0.3, MY - 0.24], [MS + 0.08, MY - 0.3]]; for (let k = 0; k < cp.length - 1; k++) face(cp[k][0], cp[k][1], cp[k + 1][0], cp[k + 1][1], tint(cCord, 0.97 - 0.04 * k));
      const yTop = MY - 0.3, yBase = -DM + 0.9, nC = 9;
      { const ce = new THREE.Color(1.0, 0.9, 0.78), ct = tint(ce, 0.88 + 0.24 * jit); // bare earth: low parapet bank, rough scarp, slumped toe
        eface(CR - 0.6, TOP, CR - 0.6, TOP + 0.7, ct); eface(CR - 0.6, TOP + 0.7, CR + 0.5, TOP + 0.7, tint(ce, 1.05)); eface(CR + 0.5, TOP + 0.7, MS + 0.4, MY, ct); eface(MS + 0.4, MY, W.TOE + 2.2, -DM + 1.2, tint(ce, 0.85)); }
      let yPrev = yTop;
      for (let k = 1; k <= nC; k++) { const y = yTop + (yBase - yTop) * k / nC, col = tint(cStone, 0.95 + 0.09 * hash(k * 1.7 + jit * 9, p[0] * 0.07)); face(sf(yPrev) + 0.05, yPrev, sf(y) + 0.05, y, col); yPrev = y; }
      face(sf(yPrev) + 0.05, yPrev, sf(-DM) + 0.25, -DM, tint(cBase, 0.85 + 0.2 * jit)); // dark base course, a little proud
    }
  }
  // ---- gatehouses and causeways
  const info = [];
  buildGates(W, bd, earth || bd, plaster || bd, tile || bd, grass || earth || bd);
  for (const g of W.gates) { // the way across the ditch: a stone bridge until the British period, then an earth bank
    const at = (v) => [g.x + g.nx * v, g.n + g.ny * v], v0 = g.id === 'kyrenia-gate' ? 8.8 : W.TOE - 0.3; let vEnd = 40; for (let v = v0 + 4; v < 70; v += 1) { const o = W.sample(at(v)[0], at(v)[1], 1); if (o.h > -0.5) { vEnd = v + 2.5; break; } vEnd = v + 3; }
    const road = g.road ? [at(v0)].concat(g.road.slice(1)) : [at(v0), at(vEnd)]; g.path = road; archBridge(W, bd, road, 2.5, 1567.8, 1880); earthBank(W, earth || bd, grass || earth || bd, road, 3.4, 1880, g.id === 'kyrenia-gate' ? 1931 : 9999); if (g.id === 'kyrenia-gate') earthBank(W, grass || bd, grass || bd, road, 19, 1931, 9999); // from 1931 the ground round the free-standing gate is level (photograph of about 1958)
    info.push({ id: g.id, x: Math.round(g.x), n: Math.round(g.n), nx: +g.nx.toFixed(2), ny: +g.ny.toFixed(2), vEnd: Math.round(vEnd) });
  }
  return { faces: nFaces, gates: info, tops, openings: W.openings.map((g) => [Math.round(g.x), Math.round(g.n), g.r, g.f]) };
}

// simple stone bridge for a road span over a river bed or the ditch: deck, parapets, piers
export function addBridge(bd, a, b, w, f, t, floorY) { // a, b: [x, north] ends of the span
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 3) return;
  const tx = dx / L, ty = dy / L, nx = -ty, ny = tx, hw = w / 2 + 0.7;
  const P = (s, u, y) => [a[0] + tx * s + nx * u, y, -(a[1] + ty * s + ny * u)], D = (ds, du, dy2) => [tx * ds + nx * du, dy2, -(ty * ds + ny * du)];
  const cS = C('#ffffff'), cB = C('#cfc4ac'), q = (pts, h, c) => bd.face(pts, h, null, c, f, t);
  q([P(0, -hw, 0.1), P(L, -hw, 0.1), P(L, hw, 0.1), P(0, hw, 0.1)], D(0, 0, 1), cS);
  q([P(0, -hw, -0.8), P(0, hw, -0.8), P(L, hw, -0.8), P(L, -hw, -0.8)], D(0, 0, -1), cB);
  for (const s of [-1, 1]) {
    q([P(0, s * hw, -0.8), P(L, s * hw, -0.8), P(L, s * hw, 0.95), P(0, s * hw, 0.95)], D(0, s, 0), cS);
    q([P(0, s * (hw - 0.55), 0.95), P(L, s * (hw - 0.55), 0.95), P(L, s * (hw - 0.55), 0.1), P(0, s * (hw - 0.55), 0.1)], D(0, -s, 0), cS);
    q([P(0, s * hw, 0.95), P(L, s * hw, 0.95), P(L, s * (hw - 0.55), 0.95), P(0, s * (hw - 0.55), 0.95)], D(0, 0, 1), cS);
  }
  const k = Math.max(1, Math.floor(L / 9));
  for (let i = 1; i <= k - 1 + (L > 14 ? 1 : 0); i++) {
    const s = L * i / (k + (L > 14 ? 1 : 0)), y0 = floorY - 0.4;
    for (const [du, nrm] of [[-hw, -1], [hw, 1]]) q([P(s - 0.8, du, y0), P(s + 0.8, du, y0), P(s + 0.8, du, -0.8), P(s - 0.8, du, -0.8)], D(0, nrm, 0), cB);
    for (const [ds, nrm] of [[-0.8, -1], [0.8, 1]]) q([P(s + ds, -hw, y0), P(s + ds, hw, y0), P(s + ds, hw, -0.8), P(s + ds, -hw, -0.8)], D(nrm, 0, 0), cB);
  }
}


// earth fill across a dry ditch: crowned top at road level (y 0.12), batters 1:1.4 down to the ditch floor; time window [f, t)
function earthFill(P, D, v0, v1, hw, W, bd, f, t, quad) {
  void quad; const up = [0, 1, 0], cTop = C('#e4d2a8').multiplyScalar(1.06), cSlope = C('#d6c294').multiplyScalar(1.08), step = 3, o = W.res();
  const rows = [];
  for (let v = v0; v < v1 + 0.01; v += step) {
    const vv = Math.min(v, v1), p = P(0, vv, 0); void p;
    // ground height at the centre line, from the world model (P returns [x, y, -north]: recover x and north)
    const q = P(0, vv, 0); W.sample(q[0], -q[2], 1, o); const hf = Math.min(0, o.h) - 0.25, run = (0.12 - hf) * 1.4;
    rows.push({ v: vv, hf, run });
  }
  const tint = (c, k) => c.clone().multiplyScalar(k);
  for (let i = 0; i < rows.length - 1; i++) {
    const A = rows[i], B = rows[i + 1];
    bd.face([P(-hw, A.v, 0.12), P(hw, A.v, 0.12), P(hw, B.v, 0.12), P(-hw, B.v, 0.12)], up, null, tint(cTop, 0.97 + 0.06 * hash(A.v, 1.1)), f, t);
    for (const s of [-1, 1]) bd.face([P(s * hw, A.v, 0.12), P(s * hw, B.v, 0.12), P(s * (hw + B.run), B.v, B.hf), P(s * (hw + A.run), A.v, A.hf)], D(s, 0, 0.72), null, tint(cSlope, 0.95 + 0.1 * hash(A.v, s)), f, t);
  }
}

// the same earth causeway for a road crossing the ditch away from the gates; a, b: [x, north] ends of the span, w: road width
export function addCauseway(bd, W, a, b, w, f, t) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 3) return;
  const tx = dx / L, ty = dy / L, nx = -ty, ny = tx;
  const P = (u, v, y) => [a[0] + nx * u + tx * v, y, -(a[1] + ny * u + ty * v)], D = (du, dv, dy2) => [nx * du + tx * dv, dy2, -(ny * du + ty * dv)];
  earthFill(P, D, -2, L + 2, Math.max(1.8, w / 2 + 0.4), W, bd, f, t);
}


