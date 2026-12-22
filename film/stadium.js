// Round 20: the old GSP stadium (1902-1999), read off the aerial photo of September 1963 (Department of Lands and Surveys, CC BY 4.0):
// pitch, running track, the long stand on the north side and the curved terraces at the west end. Heights are estimates; before about 1934 only the ground is shown.
const O = [-1000, -550], S = 500 / 1200; // crop of the photo: west / north edge, metres per pixel
const P = (x, y) => [O[0] + x * S, O[1] - y * S];
const F = 1902.4, T = 1999, STANDS = 1934;

export function buildStadium(B, C, P3) {
  const c0 = P(497, 492), c1 = P(717, 378), c2 = P(783, 517), c3 = P(563, 628); // corners of the pitch
  const mx = (c0[0] + c1[0] + c2[0] + c3[0]) / 4, my = (c0[1] + c1[1] + c2[1] + c3[1]) / 4;
  const L = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]), W = Math.hypot(c3[0] - c0[0], c3[1] - c0[1]);
  const u = [(c1[0] - c0[0]) / L, (c1[1] - c0[1]) / L], v = [-u[1], u[0]]; // along the pitch, and to its left (north-west)
  const at = (a, b) => [mx + u[0] * a + v[0] * b, my + u[1] * a + v[1] * b];
  const oval = (a, r, n = 18) => { const o = []; for (let s = 0; s < 2; s++) for (let k = 0; k <= n; k++) { const t = (s ? Math.PI / 2 : -Math.PI / 2) + Math.PI * k / n, d = s ? -a : a; o.push(at(d + Math.cos(t) * r, Math.sin(t) * r)); } return o; };
  const flat = (bd, ring, y, col, f = F, t = T) => { const c = [0, 0]; for (const p of ring) { c[0] += p[0] / ring.length; c[1] += p[1] / ring.length; } for (let i = 0; i < ring.length; i++) bd.face([P3(c, y), P3(ring[i], y), P3(ring[(i + 1) % ring.length], y)], [0, 1, 0], null, col, f, t); };
  const half = L / 2 - 14, r = W / 2 + 13;
  flat(B.fillBE, oval(half, r + 7), 0.20, C('#b9774f')); // cinder track
  flat(B.fillBG, oval(half, r), 0.25, C('#8fae5e'));
  const line = (a0, b0, a1, b1, w = 0.14) => { const l = Math.hypot(a1 - a0, b1 - b0) || 1, px = -(b1 - b0) / l * w, py = (a1 - a0) / l * w; B.wallW.face([P3(at(a0 + px, b0 + py), 0.31), P3(at(a1 + px, b1 + py), 0.31), P3(at(a1 - px, b1 - py), 0.31), P3(at(a0 - px, b0 - py), 0.31)], [0, 1, 0], null, C('#ffffff'), F, T); };
  const A = L / 2, H = W / 2; line(-A, -H, A, -H); line(-A, H, A, H); line(-A, -H, -A, H); line(A, -H, A, H); line(0, -H, 0, H);
  for (const s of [-1, 1]) { line(s * A, -20, s * (A - 16.5), -20); line(s * A, 20, s * (A - 16.5), 20); line(s * (A - 16.5), -20, s * (A - 16.5), 20); }
  for (let k = 0; k < 24; k++) { const t0 = k / 24 * 6.2832, t1 = (k + 1) / 24 * 6.2832; line(Math.cos(t0) * 9.15, Math.sin(t0) * 9.15, Math.cos(t1) * 9.15, Math.sin(t1) * 9.15, 0.1); }
  // stands: steps going up and back. path = points along the front edge, out = direction away from the pitch at each of them
  const steps = (path, out, n, col) => { for (let i = 0; i < path.length - 1; i++) for (let k = 0; k < n; k++) {
    const q = (j, d) => [path[j][0] + out[j][0] * d, path[j][1] + out[j][1] * d], y0 = k * 0.42, y1 = y0 + 0.42, d0 = k * 0.85, d1 = d0 + 0.85, a = q(i, d0), b = q(i + 1, d0), a1 = q(i, d1), b1 = q(i + 1, d1);
    B.wallMu.face([P3(a, y0), P3(b, y0), P3(b, y1), P3(a, y1)], [-out[i][0], 0, out[i][1]], null, col, STANDS, T); B.wallMu.face([P3(a, y1), P3(b, y1), P3(b1, y1), P3(a1, y1)], [0, 1, 0], null, col, STANDS, T);
    if (k === n - 1) B.wallMu.face([P3(a1, 0), P3(b1, 0), P3(b1, y1 + 1), P3(a1, y1 + 1)], [out[i][0], 0, -out[i][1]], null, col, STANDS, T); } };
  const g = C('#c9c4b8'), b0 = r + 11;
  steps([at(half * 0.9, b0), at(-half * 1.05, b0)], [v, v], 15, g); // north side: the long stand
  { const path = [], out = []; for (let k = 0; k <= 10; k++) { const t = Math.PI * (0.98 + 0.42 * k / 10), d = [u[0] * Math.cos(t) + v[0] * Math.sin(t), u[1] * Math.cos(t) + v[1] * Math.sin(t)]; path.push([at(-half, 0)[0] + d[0] * (r + 11), at(-half, 0)[1] + d[1] * (r + 11)]); out.push(d); } steps(path, out, 9, g); } // west end: curved terraces
  return { x: mx, n: my, r: half + r };
}
// round 31: the ground of the stadium (a generous rectangle round pitch, track and stands) for everything that must keep off it, trees first of all
export const STADIUM_GROUND = { r: (() => { const K = [P(497, 492), P(717, 378), P(783, 517), P(563, 628)], m = [0, 1].map((k) => (K[0][k] + K[1][k] + K[2][k] + K[3][k]) / 4); return K.map((p) => [m[0] + (p[0] - m[0]) * 1.62, m[1] + (p[1] - m[1]) * 1.62]); })(), f: F, t: T };
