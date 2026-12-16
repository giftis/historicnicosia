// Bastioned Venetian rampart (round 6): battered masonry scarp in thin courses over a dark base course, rounded stone cordon, low parapet.
// The earth terreplein (grass/earth top, sloping down to the city) and the ditch are in the terrain heightfield (fields.js); this file adds the
// masonry on top of that, plus the three gatehouses (arched passage) and the causeway bridge across the dry ditch.
import * as THREE from 'three';
import { hash } from './fields.js?v=2612161205';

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

export function buildRamparts(W, bd, f, tAll, earth, bare) { const t = tAll;
  const TOP = W.TOP, DM = W.D_MOAT, BT = W.BATTER, sf = (y) => (TOP - y) * BT;
  const cStone = C('#d9cdb4'), cBase = C('#a09578'), cCord = C('#e4d8bd'), cDark = C('#4f463a'); // warm mid-tones: the texture carries the courses, the sun must not burn them out
  const tint = (c, k) => c.clone().multiplyScalar(k);
  const GR = (g) => (g.hw || 8.2) - 0.8;
  let pieces = W.wallRuns.slice();
  for (const g of W.gates) pieces = pieces.flatMap((p) => cutPiece(p, [g.x, g.n], GR(g)));
  pieces = pieces.map((pts) => ({ pts, t: tAll }));
  for (const g of W.openings) pieces = pieces.flatMap((o) => cutPiece(o.pts, [g.x, g.n], g.r).map((pts) => ({ pts, t: o.t })).concat(splitAt(o.pts, [g.x, g.n], g.r).map((pts) => ({ pts, t: Math.min(o.t, g.f), open: 1 })))); // this stretch of wall stands until the opening is cut
  const inside = (x, y) => W.inWall(x, y);
  let nFaces = 0; const tops = [];
  const bankFace = (A, B, f0, f1) => { if (!earth) return; const y = (p) => [p[0], TOP + 0.02, -p[1]], g = (p) => [p[0], -0.25, -p[1]]; earth.face([g(A.p), g(B.p), y(B.p), y(A.p)], [-A.a[0], 0, A.a[1]], null, C('#b49d74'), f0, f1); nFaces++; };
  const low = (S) => { const o = W.sample(S.p[0] - S.a[0] * 1.5, S.p[1] - S.a[1] * 1.5, 1, null, null, true); return o.h < TOP - 0.4; };
  for (const { pts: pc, t, open } of pieces) {
    if (pc.length < 2) continue;
    const st = stations(pc, inside);
    if (open && t < tAll) for (const e of [0, pc.length - 1]) { // the two cut faces of the wall, seen from the year of the opening
      const p = pc[e], a = st[e], o = pc[e ? e - 1 : 1], dir = [o[0] - p[0], 0, -(o[1] - p[1])], bk = W.bank(p, a), V = (s, y) => [p[0] + a[0] * s, y, -(p[1] + a[1] * s)];
      bd.face([V(sf(-DM), -DM), V(sf(0), 0), V(0.05, TOP + 1.2), V(-1.1, TOP + 1.2), V(-1.1, -DM)], dir, null, tint(cStone, 0.86), t, tAll);
      bd.face([V(-1.1, -0.4), V(-1.1, TOP), V(-bk, TOP), V(-bk, -0.4)], dir, null, tint(cStone, 0.78), t, tAll);
    }
    for (let i = 0; i < pc.length - 1; i++) {
      const p = pc[i], q = pc[i + 1], a = st[i], b = st[i + 1], len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < 0.05) continue;
      const jit = hash(p[0] * 0.31, p[1] * 0.17);
      const fS = 1571 + 29 * ((Math.atan2(p[1], p[0]) / Math.PI + 1) / 2); // round 11: the Venetians left bare earth (1567-1570); the stone facing is an Ottoman addition of unknown date, shown spreading round the ring from 1571 to 1600 (an estimate)
      const fE = f + 1.6 * Math.pow(hash(Math.floor(p[0] / 30), Math.floor(p[1] / 30)), 0.8); // the earth banks are raised section by section, some still unfinished in 1570
      { const n = Math.max(1, Math.ceil(len / 6)); let P0 = null; // earth top behind the parapet (drawn by the terrain material), as broad as the street behind it allows
        for (let k = 0; k <= n; k++) {
          const u = k / n, pp = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], aa = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], bk = W.bank(pp, aa), S = { p: [pp[0] - aa[0] * bk, pp[1] - aa[1] * bk], a: aa, o: [pp[0] - aa[0] * 1.1, pp[1] - aa[1] * 1.1] };
          if (P0) { const qd = [P0.o, S.o, S.p, P0.p]; if (t < tAll) qd.t = t; tops.push(qd); if (low(P0) || low(S)) bankFace(P0, S, f + 0.5, t); }
          P0 = S;
        } }
      const Wv = (pp, aa, s, y) => [pp[0] + aa[0] * s, y, -(pp[1] + aa[1] * s)];
      const face = (s0, y0, s1, y1, col) => { // profile segment from (s0,y0) to (s1,y1), normal = left of travel in (s, y)
        const ds = s1 - s0, dy = y1 - y0, nl = Math.hypot(ds, dy) || 1, ns = -dy / nl, ny = ds / nl;
        bd.face([Wv(p, a, s0, y0), Wv(q, b, s0, y0), Wv(q, b, s1, y1), Wv(p, a, s1, y1)], [a[0] * ns, ny, -(a[1] * ns)], null, col, fS, t); nFaces++;
      };
      const eface = (s0, y0, s1, y1, col) => { // bare earth, before the stone: same profile, softer slope
        const ds = s1 - s0, dy = y1 - y0, nl = Math.hypot(ds, dy) || 1, ns = -dy / nl, ny = ds / nl;
        (bare || earth || bd).face([Wv(p, a, s0, y0), Wv(q, b, s0, y0), Wv(q, b, s1, y1), Wv(p, a, s1, y1)], [a[0] * ns, ny, -(a[1] * ns)], null, col, fE, fS);
      };
      // parapet, then the scarp downward (traversal: inside -> over the top -> down the outer face)
      const tj = 0.22 * (hash(p[0] * 0.53, p[1] * 0.29) - 0.5) + (hash(Math.floor(p[0] / 40), Math.floor(p[1] / 40)) < 0.12 ? -0.35 : 0); // slightly irregular top, now and then a lower, damaged stretch
      face(-1.1, TOP, -1.1, TOP + 1.25 + tj, tint(cStone, 0.96)); face(-1.1, TOP + 1.25 + tj, 0.05, TOP + 1.25 + tj, tint(cCord, 0.9)); face(0.05, TOP + 1.25 + tj, 0.05, TOP, tint(cStone, 1.0));
      face(0.05, TOP, sf(3.75), 3.75, tint(cStone, 0.97 + 0.06 * jit));
      const cp = [[sf(3.75), 3.75], [sf(3.55) + 0.26, 3.6], [sf(3.3) + 0.42, 3.36], [sf(3.05) + 0.34, 3.12], [sf(2.95) + 0.05, 2.98]]; // rounded cordon
      for (let k = 0; k < cp.length - 1; k++) face(cp[k][0], cp[k][1], cp[k + 1][0], cp[k + 1][1], tint(cCord, 0.97 - 0.04 * k));
      const yTop = 2.98, yBase = -DM + 1.8, nC = 14;
      { const ce = new THREE.Color(1.0, 0.9, 0.78), ct = tint(ce, 0.88 + 0.24 * jit); // bare earth: low parapet bank, rough scarp, slumped toe
        eface(-1.1, TOP, -1.1, TOP + 0.8, ct); eface(-1.1, TOP + 0.8, 0.6, TOP + 0.8, tint(ce, 1.05)); eface(0.6, TOP + 0.8, sf(1.0) + 1.5, 1.0, ct); eface(sf(1.0) + 1.5, 1.0, sf(-DM) + 3.5, -DM + 1.8, tint(ce, 0.85)); }
      let yPrev = yTop;
      for (let k = 1; k <= nC; k++) { // thin courses: alternating tone, a little random variation
        const y = yTop + (yBase - yTop) * k / nC, col = tint(cStone, 0.96 + 0.08 * hash(k * 1.7 + jit * 9, p[0] * 0.07)); // the courses themselves come from the texture at its real scale
        face(sf(yPrev) + (yPrev < yTop ? 0 : 0.05), yPrev, sf(y) + 0.05, y, col); yPrev = y;
      }
      face(sf(yPrev) + 0.05, yPrev, sf(-DM) + 0.28, -DM + 0.0, tint(cBase, 0.85 + 0.2 * jit)); // dark base course, a little proud
    }
  }
  // ---- gatehouses and causeways
  const info = [];
  for (const g of W.gates) {
    const P = (u, v, y) => [g.x + g.tx * u + g.nx * v, y, -(g.n + g.ty * u + g.ny * v)];
    const D = (du, dv, dy) => [g.tx * du + g.nx * dv, dy, -(g.ty * du + g.ny * dv)];
    const quad = (pts, hint, col) => bd.face(pts, hint, null, col, f, t);
    const HW = g.hw || 8.2, V0 = -13, V1 = 6.5, TY = 9.0, AW = 2.3, SP = 2.4, cs = tint(cStone, 0.98), cd = cDark;
    const Hn = D(0, 1, 0), Hb = D(0, -1, 0);
    for (const [v, hint] of [[V1, Hn], [V0, Hb]]) { // front (outside) and back faces, each with an arched opening
      quad([P(-HW, v, -DM), P(-AW, v, -DM), P(-AW, v, TY), P(-HW, v, TY)], hint, cs);
      quad([P(AW, v, -DM), P(HW, v, -DM), P(HW, v, TY), P(AW, v, TY)], hint, cs);
      quad([P(-AW, v, -DM), P(AW, v, -DM), P(AW, v, 0), P(-AW, v, 0)], hint, tint(cBase, 0.9));
      const K = 12;
      for (let k = 0; k < K; k++) {
        const u0 = -AW + 2 * AW * k / K, u1 = -AW + 2 * AW * (k + 1) / K, y0 = SP + Math.sqrt(Math.max(0, AW * AW - u0 * u0)), y1 = SP + Math.sqrt(Math.max(0, AW * AW - u1 * u1));
        quad([P(u0, v, y0), P(u1, v, y1), P(u1, v, TY), P(u0, v, TY)], hint, cs);
        // voussoir ring: a pale band round the arch
        const r0 = AW + 0.55, y0o = SP + Math.sqrt(Math.max(0, r0 * r0 - (u0 * r0 / AW) ** 2)), y1o = SP + Math.sqrt(Math.max(0, r0 * r0 - (u1 * r0 / AW) ** 2));
        void y0o; void y1o;
      }
    }
    for (const s of [-1, 1]) quad([P(s * HW, V0, -DM), P(s * HW, V1, -DM), P(s * HW, V1, TY), P(s * HW, V0, TY)], D(s, 0, 0), tint(cStone, 0.9));
    quad([P(-HW, V0, TY), P(HW, V0, TY), P(HW, V1, TY), P(-HW, V1, TY)], D(0, 0, 1), tint(cStone, 0.88));
    const I = 1.3, T2 = 10.3; // upper stage with a cornice step
    for (const [u0, v0, u1, v1, h] of [[-HW + I, V1 - I, HW - I, V1 - I, Hn], [-HW + I, V0 + I, HW - I, V0 + I, Hb]]) quad([P(u0, v0, TY), P(u1, v1, TY), P(u1, v1, T2), P(u0, v0, T2)], h, cs);
    for (const s of [-1, 1]) quad([P(s * (HW - I), V0 + I, TY), P(s * (HW - I), V1 - I, TY), P(s * (HW - I), V1 - I, T2), P(s * (HW - I), V0 + I, T2)], D(s, 0, 0), cs);
    quad([P(-HW + I, V0 + I, T2), P(HW - I, V0 + I, T2), P(HW - I, V1 - I, T2), P(-HW + I, V1 - I, T2)], D(0, 0, 1), tint(cStone, 0.9));
    for (const v of [V1 + 0.02]) if (HW > 7) for (const s of [-1, 1]) quad([P(s * (AW + 0.9), v, 5.2), P(s * (AW + 2.6), v, 5.2), P(s * (AW + 2.6), v, 7.6), P(s * (AW + 0.9), v, 7.6)], Hn, tint(cDark, 0.8)); // slit windows
    // tunnel: floor, side walls, barrel vault (dark)
    quad([P(-AW, V0, 0.06), P(AW, V0, 0.06), P(AW, V1, 0.06), P(-AW, V1, 0.06)], D(0, 0, 1), tint(cBase, 0.7));
    for (const s of [-1, 1]) quad([P(s * AW, V0, 0.06), P(s * AW, V1, 0.06), P(s * AW, V1, SP), P(s * AW, V0, SP)], D(-s, 0, 0), tint(cd, 0.9));
    for (let k = 0; k < 10; k++) {
      const a0 = Math.PI * k / 10, a1 = Math.PI * (k + 1) / 10, u0 = -AW * Math.cos(a0), u1 = -AW * Math.cos(a1), y0 = SP + AW * Math.sin(a0), y1 = SP + AW * Math.sin(a1), am = (a0 + a1) / 2;
      quad([P(u0, V0, y0), P(u0, V1, y0), P(u1, V1, y1), P(u1, V0, y1)], D(AW * Math.cos(am), 0, -AW * Math.sin(am)), tint(cd, 0.75));
    }
    // causeway: before 1878 a low earth fill across the dry ditch, the road entering the vaulted passage at road level; low stone kerbs from 1878
    let vEnd = 40;
    for (let v = V1 + 4; v < 70; v += 1) { const o = W.sample(g.x + g.nx * v, g.n + g.ny * v, 1); if (o.h > -0.5) { vEnd = v + 2.5; break; } vEnd = v + 3; }
    earthFill((u, v, y) => P(u, v, y), D, V1, vEnd, 3.0, W, earth || bd, f, 9999, quad);
    for (const s of [-1, 1]) { // kerb walls (British period): low masonry either side of the road
      const kf = 1878, kt = 9999, w0 = 3.0, w1 = 3.5, yb = 0.1, yt = 0.85;
      bd.face([P(s * w1, V1, yb), P(s * w1, vEnd, yb), P(s * w1, vEnd, yt), P(s * w1, V1, yt)], D(s, 0, 0), null, tint(cStone, 0.95), kf, kt);
      bd.face([P(s * w0, V1, yb), P(s * w0, vEnd, yb), P(s * w0, vEnd, yt), P(s * w0, V1, yt)], D(-s, 0, 0), null, tint(cStone, 0.9), kf, kt);
      bd.face([P(s * w0, V1, yt), P(s * w1, V1, yt), P(s * w1, vEnd, yt), P(s * w0, vEnd, yt)], D(0, 0, 1), null, tint(cCord, 0.95), kf, kt);
    }    info.push({ id: g.id, x: Math.round(g.x), n: Math.round(g.n), nx: +g.nx.toFixed(2), ny: +g.ny.toFixed(2), vEnd: Math.round(vEnd) });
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


