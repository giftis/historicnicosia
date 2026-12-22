// Analytic ground model for the city view (round 6): rivers, the Venetian ditch and rampart fill, gentle undulation.
// Everything is a pure function of (x, north) and a "state" (0 = before 1567, 1 = from 1567), so the terrain mesh,
// the water ribbons, the ramparts and the scatter mask all agree. Units: metres; x east, n north (3D z = -n).
export const T_VENICE = 1567;
export const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-9))); return t * t * (3 - 2 * t); };
export function vn2(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
export function vn1(t, seed) { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return hash(i, seed) * (1 - u) + hash(i + 1, seed) * u; }
const pairs = (a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function laplace(pts, passes) { let p = pts; for (let k = 0; k < passes; k++) p = p.map((q, i) => (i === 0 || i === p.length - 1) ? q : [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4]); return p; }
export function catmull(pts, step) { // uniform Catmull-Rom through pts, resampled finely (about `step` m)
  const o = [], g = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), n = Math.max(1, Math.ceil(dist(p1, p2) / step));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); }
  }
  o.push(pts[pts.length - 1]); return o;
}
export function fillet(ring, r) { // round the corners of a closed ring (no repeated end point) with quadratic arcs of about radius r
  const n = ring.length, o = [];
  for (let i = 0; i < n; i++) {
    const p = ring[i], a = ring[(i + n - 1) % n], b = ring[(i + 1) % n];
    const ax = p[0] - a[0], ay = p[1] - a[1], bx = b[0] - p[0], by = b[1] - p[1], la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    if (la < 1e-6 || lb < 1e-6) continue;
    const cs = (ax * bx + ay * by) / (la * lb), th = Math.acos(Math.max(-1, Math.min(1, cs)));
    if (th < 0.3) { o.push(p); continue; }
    const t = Math.min(r * Math.tan(th / 2), 0.45 * Math.min(la, lb));
    const p1 = [p[0] - ax / la * t, p[1] - ay / la * t], p2 = [p[0] + bx / lb * t, p[1] + by / lb * t];
    for (let k = 0; k <= 5; k++) { const u = k / 5, w0 = (1 - u) * (1 - u), w1 = 2 * u * (1 - u), w2 = u * u; o.push([w0 * p1[0] + w1 * p[0] + w2 * p2[0], w0 * p1[1] + w1 * p[1] + w2 * p2[1]]); }
  }
  return o;
}
export function inPoly(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

// segment soup with a hashed grid: nearest(x, y, R) -> { d, s (arclength of the foot point), lat (signed, left of the direction of travel), seg }
export class SegIndex {
  constructor(segs, cell = 32) { // segs: { ax, ay, bx, by, s0, run }
    this.segs = segs; this.cell = cell; this.map = new Map(); this.coarse = new Set();
    segs.forEach((g, i) => {
      const x0 = Math.floor(Math.min(g.ax, g.bx) / cell) - 2, x1 = Math.floor(Math.max(g.ax, g.bx) / cell) + 2, y0 = Math.floor(Math.min(g.ay, g.by) / cell) - 2, y1 = Math.floor(Math.max(g.ay, g.by) / cell) + 2;
      for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) { const k = cx * 65536 + cy; let l = this.map.get(k); if (!l) this.map.set(k, l = []); l.push(i); }
    });
  }
  nearest(x, y, R) {
    const l = this.map.get(Math.floor(x / this.cell) * 65536 + Math.floor(y / this.cell)); if (!l) return null;
    let best = null, bd = R;
    for (let k = 0; k < l.length; k++) {
      const g = this.segs[l[k]], dx = g.bx - g.ax, dy = g.by - g.ay, L2 = dx * dx + dy * dy;
      let t = L2 > 1e-9 ? ((x - g.ax) * dx + (y - g.ay) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const fx = g.ax + dx * t, fy = g.ay + dy * t, d = Math.hypot(x - fx, y - fy);
      if (d < bd) { bd = d; best = { d, t, g, fx, fy, lat: ((x - g.ax) * -dy + (y - g.ay) * dx) / (Math.sqrt(L2) || 1) }; }
    }
    if (best) { best.s = best.g.s0 + best.t * Math.sqrt((best.g.bx - best.g.ax) ** 2 + (best.g.by - best.g.ay) ** 2); }
    return best;
  }
}
function soup(pts, run) { const segs = []; let s = 0; for (let i = 0; i < pts.length - 1; i++) { const l = dist(pts[i], pts[i + 1]); segs.push({ ax: pts[i][0], ay: pts[i][1], bx: pts[i + 1][0], by: pts[i + 1][1], s0: s, run }); s += l; } return segs; }
function joinChains(ch, tol) {
  const open = ch.slice();
  for (let guard = 0; guard < 50; guard++) {
    let hit = false;
    outer: for (let i = 0; i < open.length; i++) for (let j = 0; j < open.length; j++) {
      if (i === j) continue;
      if (dist(open[i][open[i].length - 1], open[j][0]) < tol) { open[i] = open[i].concat(open[j].slice(1)); open.splice(j, 1); hit = true; break outer; }
    }
    if (!hit) break;
  }
  return open;
}

// ---------------------------------------------------------------- the world model
export function makeWorld(city, opts = {}) {
  const W = { calmR: null, calmB: null, calmCell: 8, calmN: 0, calmO: 0 };
  // ---- rivers: per state, chains of the Pedieos (joined) plus the minor stream; each smoothed and clipped to the island
  const REACH = 2700;
  const MEDR = opts.med && opts.med.wall ? opts.med.wall : null; // round 10a: the medieval ring (inside it the old Pedieos is a narrow, embanked channel)
  const rivs = city.lines.filter((l) => l.kind === 'river');
  W.runs = []; W.riverIdx = [[], []];
  for (const st of [0, 1]) {
    const inState = rivs.filter((l) => (st === 0 ? (l.f < T_VENICE && l.t > -1000) : (l.t >= T_VENICE && (l.t > T_VENICE))));
    const sel = inState.filter((l) => l.n !== 'Waste Stream').map((l) => pairs(l.p));
    const stream = inState.filter((l) => l.n === 'Waste Stream').map((l) => pairs(l.p));
    const mk = (chains, kind) => {
      for (const ch of joinChains(chains, 2.5)) {
        const sm = catmull(laplace(ch, 3), 5);
        let cur = [];
        const flush = () => { if (cur.length > 8) W.runs.push(Object.assign(makeRun(cur, kind, st), {})); cur = []; };
        for (const p of sm) { if (Math.hypot(p[0], p[1]) < REACH) cur.push(p); else flush(); }
        flush();
      }
    };
    mk(sel, 'pedieos'); mk(stream, 'stream');
  }
  function makeRun(pts, kind, st) {
    const s = new Float32Array(pts.length); for (let i = 1; i < pts.length; i++) s[i] = s[i - 1] + dist(pts[i - 1], pts[i]);
    const seed = Math.round(Math.abs(pts[0][0] + pts[0][1] * 7)) % 997 * 0.37 + (kind === 'stream' ? 11 : 0);
    const big = kind === 'pedieos';
    const r = { st, kind, pts, s, big, seed };
    // round 10a: town fraction along the run (1 = inside the medieval ring, blurred over about 90 m): bed 10 m with embankments inside, 30 m outside
    const tfa = new Float32Array(pts.length); if (st === 0 && big && MEDR) { for (let i = 0; i < pts.length; i++) tfa[i] = inPoly(pts[i][0], pts[i][1], MEDR) ? 1 : 0; for (let pass = 0; pass < 3; pass++) { const c = tfa.slice(); for (let i = 0; i < pts.length; i++) { let a = 0, n = 0; for (let k = -6; k <= 6; k++) { const j = i + k; if (j >= 0 && j < pts.length) { a += c[j]; n++; } } tfa[i] = a / n; } } }
    r.town = (u) => { let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= u) lo = m; else hi = m; } return tfa[lo]; };
    r.wBed = (u) => big ? (24 + 5 * (2 * vn1(u / 240 + 3, seed) - 1)) * (1 - r.town(u)) + (17 + 1.5 * Math.sin(u / 40)) * r.town(u) : 8 + 2 * (2 * vn1(u / 200, seed) - 1); // round 15: rainy-season river: water fills the flat floor, 12 to 20 m bank to bank
    r.wWater = (u) => { const wb = r.wBed(u); return big ? wb * (0.55 + 0.37 * r.town(u)) : wb / 3; };
    r.depth = (u) => big ? (2.4 + 0.6 * vn1(u / 380 + 9, seed)) * (1 - 0.35 * r.town(u)) : 1.0;
    r.mer = (u) => { const wb = r.wBed(u), amp = Math.max(0, wb / 2 - r.wWater(u) / 2 - 1.0) * 0.5; return amp * Math.sin(u / 62 + 3.2 * vn1(u / 310, seed + 5)) * (0.65 + 0.35 * Math.sin(u / 170 + seed)); };
    r.reach = r.wBed(0) / 2 + 40;
    return r;
  }
  for (const r of W.runs) { r.idx = new SegIndex(soup(r.pts, r), 32); W.riverIdx[r.st].push(r); }

  // ---- the Venetian wall ring: joined, corner-rounded, duplicates and inner chords dropped
  const wl = city.lines.filter((l) => l.kind === 'wall' && l.e !== 2).map((l) => pairs(l.p));
  const loops = [], opn = [];
  for (const c of wl) (dist(c[0], c[c.length - 1]) < 1.5 ? loops.push(c.slice(0, -1)) : opn.push(c));
  for (const c of joinChains(opn, 2.5)) (dist(c[0], c[c.length - 1]) < 2.5 ? loops.push(c.slice(0, -1)) : loops.push(c));
  const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); };
  loops.sort((a, b) => area(b) - area(a));
  W.loops = loops.map((l) => fillet(l, opts.filletR || 7));
  let wallR2 = 0; for (const l of W.loops) for (const p of l) wallR2 = Math.max(wallR2, p[0] * p[0] + p[1] * p[1]); wallR2 *= 1.01; // round 41: nothing outside this circle is inside the walls
  let wallr2 = 1e12; for (const l of W.loops) for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dy) / (dx * dx + dy * dy || 1))); wallr2 = Math.min(wallr2, (a[0] + dx * t) ** 2 + (a[1] + dy * t) ** 2); } if (!W.loops.some((l) => inPoly(0, 0, l))) wallr2 = 0; wallr2 *= 0.99; // and everything inside this one is
  W.inWall = (x, y) => { const r2 = x * x + y * y; if (r2 > wallR2) return false; if (r2 < wallr2) return true; for (const l of W.loops) if (inPoly(x, y, l)) return true; return false; };
  const segsAll = [];
  W.wallRuns = []; // contiguous kept polylines (not closed) for the rampart mesh
  W.loops.forEach((lp, li) => {
    let cur = [];
    const keep = lp.map((p, i) => {
      const q = lp[(i + 1) % lp.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (dist(p, q) < 1e-6) return false;
      for (let lj = 0; lj < li; lj++) { // an earlier (bigger) ring: drop the segment if it lies inside it or on top of it
        const o = W.loops[lj]; let dm = 1e9;
        for (let k = 0; k < o.length; k++) { const a = o[k], b = o[(k + 1) % o.length], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((m[0] - a[0]) * dx + (m[1] - a[1]) * dy) / L2)); dm = Math.min(dm, Math.hypot(m[0] - a[0] - dx * t, m[1] - a[1] - dy * t)); }
        if (dm < 2.5 || inPoly(m[0], m[1], o)) return false;
      }
      return true;
    });
    const n = lp.length; let start = keep.findIndex((k) => !k); if (start < 0) start = 0;
    for (let c = 0; c < n; c++) {
      const i = (start + c) % n, p = lp[i], q = lp[(i + 1) % n];
      if (keep[i]) { if (!cur.length) cur.push(p); cur.push(q); } else if (cur.length) { W.wallRuns.push(cur); cur = []; }
    }
    if (cur.length) W.wallRuns.push(cur);
  });
  W.wallRuns = W.wallRuns.filter((r) => r.length > 1);
  for (const r of W.wallRuns) segsAll.push(...soup(r, r));
  W.wallIdx = new SegIndex(segsAll, 32);
  W.gates = [];
  W.sd = (x, y) => { const q = W.wallIdx.nearest(x, y, 60); if (!q) return 99; return W.inWall(x, y) ? -q.d : q.d; };
  W.addGate = (id, x, n) => { // x, n: landmark centre; snap to the wall line and take its tangent and the outward normal
    const q = W.wallIdx.nearest(x, n, 120); if (!q) return null;
    const g = q.g, L = Math.hypot(g.bx - g.ax, g.by - g.ay) || 1, tx = (g.bx - g.ax) / L, ty = (g.by - g.ay) / L;
    let nx = -ty, ny = tx; if (W.inWall(q.fx + nx * 3, q.fy + ny * 3)) { nx = -nx; ny = -ny; }
    const gt = { id, x: q.fx, n: q.fy, tx, ty, nx, ny }; W.gates.push(gt); return gt;
  };

  // openings cut through the rampart from 1879 on (city.json `openings`, made by scripts/build_today.py): { x, n, r (half width along the wall), f (year) }
  W.openings = [];
  W.addOpening = (op) => { const g = W.addGate('opening', op.x, op.n); if (!g) return; W.gates.pop(); W.openings.push(Object.assign(g, { r: op.r, f: op.f })); };
  // streets near the wall: the earth bank behind the parapet ends before them
  W.setStreets = (list) => { W.stIdx = new SegIndex(list.flatMap(([pts, w]) => soup(pts, w / 2)), 32); };
  W.streetD = (x, y) => { const q = W.stIdx && W.stIdx.nearest(x, y, 30); return q ? q.d - q.g.run : 30; };
  W.bank = (p, a) => { let s = 1.5; for (; s < 14; s += 0.5) if (W.streetD(p[0] - a[0] * (s + 0.5), p[1] - a[1] * (s + 0.5)) < 1.6) break; return Math.max(4.4, s); }; // p on the wall line, a outward

  // ---- profile numbers
  const D_MOAT = 6.0, TOP = 4.5, SCARP_H = TOP + D_MOAT, BATTER = Math.tan(15 * Math.PI / 180), TOE = 4.0, MID_S = 2.6, MID_Y = -0.8, CREST = -1.6; // round 19: foot of the wall, top of the steep stone wall (about half way up), edge of the top
  W.D_MOAT = D_MOAT; W.TOP = TOP; W.TOE = TOE; W.BATTER = BATTER; W.MID_S = MID_S; W.MID_Y = MID_Y; W.CREST = CREST; void SCARP_H;
  const moatW = (x, y) => ({ wf: 22 + 5 * vn2(x * 0.012 + 3, y * 0.012), bw: 9.5 });
  const terrW = (x, y) => 15 + 9 * vn2(x * 0.01 + 9, y * 0.01);

  // ---- calm grids (0 near buildings / roads: no undulation; river carve suppressed only near buildings)
  W.setCalm = (circles, roadList, extra) => {
    const c = W.calmCell, N = Math.ceil(2 * 2000 / c); W.calmN = N; W.calmO = -2000;
    const mk = () => new Float32Array(N * N).fill(1e3);
    const dB = mk(), dR = mk(), dB0 = mk(); // round 17: dB0 = only buildings that stood before 1567; today's houses must not fill the old river
    const stamp = (g, x, y, r) => { const i0 = Math.floor((x - r + 2000) / c), i1 = Math.floor((x + r + 2000) / c), j0 = Math.floor((y - r + 2000) / c), j1 = Math.floor((y + r + 2000) / c);
      for (let j = Math.max(0, j0); j <= Math.min(N - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) { const d = Math.hypot((i + 0.5) * c - 2000 - x, (j + 0.5) * c - 2000 - y) - r; if (d < g[j * N + i]) g[j * N + i] = d; } };
    for (const [x, y, r, f] of circles) { stamp(dB, x, y, Math.max(r, 4)); stamp(dR, x, y, Math.max(r, 4)); if (f != null && f < T_VENICE) stamp(dB0, x, y, Math.max(r, 4)); }
    for (const [pts, w] of roadList) for (let i = 0; i < pts.length - 1; i++) { const l = dist(pts[i], pts[i + 1]), k = Math.max(1, Math.ceil(l / 5)); for (let s = 0; s <= k; s++) stamp(dR, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * s / k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s / k, w / 2); }
    const chamfer = (g) => { // two-pass distance spreading (in metres)
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let v = g[j * N + i]; if (i > 0) v = Math.min(v, g[j * N + i - 1] + c); if (j > 0) { v = Math.min(v, g[(j - 1) * N + i] + c); if (i > 0) v = Math.min(v, g[(j - 1) * N + i - 1] + c * 1.41); if (i < N - 1) v = Math.min(v, g[(j - 1) * N + i + 1] + c * 1.41); } g[j * N + i] = v; }
      for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { let v = g[j * N + i]; if (i < N - 1) v = Math.min(v, g[j * N + i + 1] + c); if (j < N - 1) { v = Math.min(v, g[(j + 1) * N + i] + c); if (i < N - 1) v = Math.min(v, g[(j + 1) * N + i + 1] + c * 1.41); if (i > 0) v = Math.min(v, g[(j + 1) * N + i - 1] + c * 1.41); } g[j * N + i] = v; }
    };
    const dX = dR.slice(); // streets, houses and the paths, car parks and pitches of today: level ground
    for (const [pts, w] of extra || []) for (let i = 0; i < pts.length - 1; i++) { const l = dist(pts[i], pts[i + 1]), k = Math.max(1, Math.ceil(l / 5)); for (let s = 0; s <= k; s++) stamp(dX, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * s / k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s / k, w / 2); }
    chamfer(dB); chamfer(dR); chamfer(dB0); chamfer(dX);
    W.calmB = dB; W.calmR = dX; W.calmS = dR; W.calmOld = dB0;
  };
  const gridAt = (g, x, y) => { if (!g) return 1e3; const c = W.calmCell, fi = (x + 2000) / c - 0.5, fj = (y + 2000) / c - 0.5, i = Math.floor(fi), j = Math.floor(fj), N = W.calmN; if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return 1e3; const u = fi - i, v = fj - j;
    return (g[j * N + i] * (1 - u) + g[j * N + i + 1] * u) * (1 - v) + (g[(j + 1) * N + i] * (1 - u) + g[(j + 1) * N + i + 1] * u) * v; };
  W.undul = (x, y) => Math.max(-1.4, Math.min(1.4, 1.6 * (vn2(x / 150 + 40, y / 150 + 7) - 0.5) + 0.9 * (vn2(x / 52 + 5, y / 52 + 70) - 0.5) + 0.5 * (vn2(x / 520 + 3, y / 520 + 1) - 0.5) * 2));
  const RES = () => ({ h: 0, bed: 0, bank: 0, wet: 0, moat: 0, ramp: 0, carve: 0, sd: 99 });
  W.res = RES;

  // sample the ground at (x, y) for state st: height h and the masks (all 0..1)
  // yr: the year, for the openings (none when left out); mesh: the coarse ground mesh, where the bank near a street is drawn by ramparts.js instead
  W.sample = (x, y, st, o, yr, mesh) => {
    o = o || RES(); o.cutK = 0; o.bed = o.bank = o.wet = o.moat = o.ramp = o.carve = o.ditch = 0; o.sd = 99; if (x * x + y * y > 3204100) { o.h = o.base = 0; return o; } // round 41: beyond the detailed ground lies the flat plain
    const calm = sstep(14, 60, gridAt(W.calmR, x, y)), calmB0 = sstep(2, 26, gridAt(st === 0 ? W.calmOld : W.calmB, x, y));
    const base = W.undul(x, y) * calm; let h = base; o.base = base;
    for (const R of W.riverIdx[st]) {
      const q = R.idx.nearest(x, y, R.reach); if (!q) continue;
      const wb = R.wBed(q.s), hw = wb / 2, D = R.depth(q.s), a = Math.abs(q.lat), ww = R.wWater(q.s), m = R.mer(q.s), tw0 = R.big ? R.town(q.s) : 0, bw = 9 - 7.8 * tw0, calmB = calmB0 + (1 - calmB0) * tw0; // round 10a: the old bed is cut through the town
      if (a > hw + bw + 24) continue;
      const p = 1 - sstep(hw * (0.55 + 0.37 * tw0), hw + bw, a), da = Math.abs(q.lat - m);
      const th = R.big ? 0.7 * (1 - sstep(0, ww * 0.9, da)) * (1 - sstep(hw * 0.7, hw * 1.05, a)) : 0.3 * (1 - sstep(0, ww, da));
      const cv = (D * p + th) * calmB;
      h -= cv; o.carve = Math.max(o.carve, cv);
      if (R.big) { o.bed = Math.max(o.bed, (1 - sstep(hw * 0.82, hw * 1.12, a)) * calmB); o.wet = Math.max(o.wet, (1 - sstep(ww * 0.5, ww * 0.5 + 2.2, da)) * (1 - sstep(hw * 0.8, hw, a)) * calmB); }
      o.bank = Math.max(o.bank, sstep(hw * 0.85, hw + 2.5, a) * (1 - sstep(hw + bw + 8, hw + bw + 24, a)) * calmB);
    }
    if (st === 1) {
      const q = W.wallIdx.nearest(x, y, 60);
      if (q) {
        const sd = W.inWall(x, y) ? -q.d : q.d; o.sd = sd;
        const { wf, bw } = moatW(x, y), tw = terrW(x, y);
        // profile of the ditch and rampart fill as a function of the signed distance sd; the plateau edge is eroded by one cell width
        // (min over a window) so that linear interpolation between grid vertices never pokes through the masonry scarp
        const prof = (d) => {
          if (d >= TOE) { const u = d - TOE; if (u < wf) return -D_MOAT + 0.35 * vn2(x * 0.08, y * 0.08); if (u < wf + bw) { const t = (u - wf) / bw; return -D_MOAT * (1 - (t * t * (3 - 2 * t) * 0.55 + t * 0.45)); } return null; }
          if (d >= MID_S) return -D_MOAT + (TOE - d) / (TOE - MID_S) * (D_MOAT + MID_Y);
          if (d >= CREST) return MID_Y + (MID_S - d) / (MID_S - CREST) * (TOP - MID_Y);
          if (d > -tw) return TOP;
          if (d > -tw - 12) { const t = (-d - tw) / 12; return TOP * (1 - (t * t * (3 - 2 * t) * 0.7 + t * 0.3)); }
          return null;
        };
        let off = prof(sd); const o2 = prof(sd + 8); if (off !== null && o2 !== null && o2 < off) off = o2;
        if (sd >= TOE) { const u = sd - TOE; if (u < wf) o.moat = 1; else if (u < wf + bw) { const t = (u - wf) / bw; o.moat = 1 - sstep(0.7, 1.0, t) * 0.6; } else if (u < wf + bw + 3) o.moat = 0.4 * (1 - sstep(0, 3, u - wf - bw)); }
        else if (sd >= 0) o.ramp = 1; else if (sd > -tw) o.ramp = 1; else if (sd > -tw - 12) o.ramp = 1 - sstep(0.75, 1, (-sd - tw) / 12);        if (off !== null && sd < -1) { const dS = W.streetD(x, y); if (mesh || sd < -14 || dS < 1.2) { const cut = 1 - sstep(3, 9, Math.min(dS, gridAt(W.calmB, x, y) + 2)); off *= 1 - cut; if (sd < -14) o.ramp *= 1 - cut; } } // the earth bank ends before the streets and houses behind the wall
        if (off !== null) { h = base + off; }
        // gate cuttings: an open passage through the earth behind each gatehouse (the gatehouse masonry hides the first stretch)
        for (const g of W.gates) {
          const dx = x - g.x, dy = y - g.n; if (dx * dx + dy * dy > 3000) continue;
          const u = dx * g.tx + dy * g.ty, v = dx * g.nx + dy * g.ny;
          const k = (1 - sstep(5.5, 9.5, Math.abs(u - (g.fu && v < -6 ? g.fu * Math.min(1, (-6 - v) / 20) : 0)))) * sstep(-56 - (g.depth || 0) * 0.3, -44 - (g.depth || 0) * 0.3, v) * (1 - sstep(2, 5, v));
          if (k > 0 && h > 0) { h = h * (1 - k); o.ramp *= 1 - k * 0.7; o.cutK = Math.max(o.cutK, k); }
        }
        if (yr != null) for (const g of W.openings) { // level ground through an opening, from the year it was cut
          const dx = x - g.x, dy = y - g.n; if (yr < g.f || dx * dx + dy * dy > 3000) continue;
          const u = dx * g.tx + dy * g.ty, v = dx * g.nx + dy * g.ny, k = (1 - sstep(g.r + 1, g.r + 5, Math.abs(u))) * sstep(-52, -40, v) * (1 - sstep(4, 9, v));
          if (k > 0) { h *= 1 - k; o.ramp *= 1 - k; o.moat *= 1 - k; o.cutK = Math.max(o.cutK, k); o.openF = g.f; }
        }
      }
    }
    o.oldDip = 0; if (st === 1 && W.oldIdx) { const q = W.oldIdx.nearest(x, y, 24); if (q) { const ins = inPoly(x, y, W.medRing), half = ins ? 7.5 : 11; o.oldDip = (ins ? 0.9 : 1.3) * (1 - sstep(half * 0.5, half, q.d)) * (1 - Math.min(1, o.carve)); } } // round 15: shallow depression of the old river bed after the diversion (GPU, until it is covered in 1881)
    if (st === 0 && W.medDepth) { const dd = W.medDepth(x, y); if (dd > 0.01) { o.ditch = dd; o.moat = Math.max(o.moat, Math.min(1, dd / 1.3)); } } // round 10a: the medieval ditch (cut on the GPU while 1375 <= year < 1567)
    o.h = h; return o;
  };

  // ---- round 10a: the medieval ring: shallow 20 m ditch outside it, the citadel's moat on its town sides, causeways at the gates, the old river course as a segment index
  W.setMedieval = (med) => {
    const ring = med.wall, cit = med.citadel, ditchW = med.ditch_width_m || 20;
    W.medRing = ring; W.med = med;
    const closed = ring.concat([ring[0]]);
    W.medIdx = new SegIndex(soup(closed, 'med'), 32);
    const cr = cit.ring; W.citRing = cr;
    { const l = Math.hypot(cr[3][0] - cr[2][0], cr[3][1] - cr[2][1]), up = [cr[3][0] + (cr[3][0] - cr[2][0]) / l * 46, cr[3][1] + (cr[3][1] - cr[2][1]) / l * 46]; W.citEnd = up; W.citSide = (x, y) => { const q = W.oldIdx.nearest(x, y, 60); if (!q) return true; const l = Math.hypot(cr[3][0] - x, cr[3][1] - y), m = Math.ceil(l / 4); for (let k = 0; k <= m; k++) if (W.oldIdx.nearest(x + (cr[3][0] - x) * k / (m || 1), y + (cr[3][1] - y) * k / (m || 1), 4.5)) return false; return true; }; W.citIdx = new SegIndex(soup([cr[2], up], 'cit'), 32); } // east and north sides only: the west and south sides are the town wall itself
    const olds = city.lines.filter((l) => l.kind === 'river' && /^Old course/.test(l.n || '') && !/extension/.test(l.n || '')).map((l) => pairs(l.p));
    W.oldIdx = new SegIndex(olds.flatMap((c) => soup(c, 'old')), 32);
    W.inCit = (x, y) => inPoly(x, y, cr);
    W.medSd = (x, y) => { const q = W.medIdx.nearest(x, y, 60); if (!q) return inPoly(x, y, ring) ? -99 : 99; return inPoly(x, y, ring) ? -q.d : q.d; };
    W.medGates = []; // set by the builder (snapped to the ring): { x, n, tx, ty, nx, ny }
    W.oldBedHalf = (x, y) => (inPoly(x, y, ring) ? 11 : 22);
    W.inOldBed = (x, y, extra = 0) => { const q = W.oldIdx.nearest(x, y, 40); return !!q && q.d < W.oldBedHalf(x, y) + extra; };
    W.medWet = (x, y) => { const q = W.oldIdx.nearest(x, y, 260); if (q) return true; return Math.hypot(x - (cr[0][0] + cr[2][0]) / 2, y - (cr[0][1] + cr[2][1]) / 2) < 330; };
    W.medDepth = (x, y) => {
      let d = 0;
      const sd = W.medSd(x, y);
      if (sd > 2.5 && sd < ditchW + 12) {
        d = 2.6 * sstep(2.5, 7, sd) * (1 - sstep(ditchW + 2, ditchW + 8, sd));
        for (const g of W.medGates) { const dx = x - g.x, dy = y - g.n; if (dx * dx + dy * dy > 1900) continue; const u = dx * g.tx + dy * g.ty, v = dx * g.nx + dy * g.ny; const k = (1 - sstep(6, 10.5, Math.abs(u))) * sstep(-6, -2, v) * (1 - sstep(ditchW + 10, ditchW + 14, v)); d *= 1 - k; }
      }
      const q = W.citIdx.nearest(x, y, 50);
      if (q && !inPoly(x, y, cr) && inPoly(x, y, ring) && W.citSide(x, y) && (x - cr[3][0]) * (cr[3][1] - cr[2][1]) - (y - cr[3][1]) * (cr[3][0] - cr[2][0]) > -2) { const m = q.d; d = Math.max(d, 3.2 * sstep(3, 7, m) * (1 - sstep(cit.moat_towards_town_m - 2, cit.moat_towards_town_m + 3, m))); }
      return d;
    };
  };
  return W;
}








