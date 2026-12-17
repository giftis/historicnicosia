// animals.js (round 48): a horse with a rounded body, neck, head, mane and four jointed legs, in the colours horses have; carts with spoked wheels. Built by code, no model file.
// Colours above 10 mean "coat": the shader gives each horse its own (bay, chestnut, dark, grey, dun). Pure white [1, 1, 1] means clothes: dyed per person.
const COAT = (s) => [10 + s, 10 + s, 10 + s], NOW = [0, 0, 0];
export function tube(g, P, seg, col) { // P: [x, y, z, half width, half height] along the limb; smooth shading
  const R = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let dy = b[1] - a[1], dz = b[2] - a[2]; const l = Math.hypot(dy, dz) || 1; dy /= l; dz /= l; return { p, v: [0, dz, -dy] }; });
  const at = (r, i) => { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), { p, v } = r; let n = [c / Math.max(0.01, p[3]), v[1] * s / Math.max(0.01, p[4]), v[2] * s / Math.max(0.01, p[4])]; const l = Math.hypot(...n) || 1; return [[p[0] + c * p[3], p[1] + v[1] * s * p[4], p[2] + v[2] * s * p[4]], n.map((q) => q / l)]; };
  const put = (q) => { g.p.push(...q[0]); g.n.push(...q[1]); g.c.push(...col); g.w.push(...NOW); };
  const tri = (a, b, c) => { const u = [0, 1, 2].map((k) => b[0][k] - a[0][k]), w = [0, 1, 2].map((k) => c[0][k] - a[0][k]), x = u[1] * w[2] - u[2] * w[1], y = u[2] * w[0] - u[0] * w[2], z = u[0] * w[1] - u[1] * w[0]; if (x * a[1][0] + y * a[1][1] + z * a[1][2] < 0) { put(a); put(c); put(b); } else { put(a); put(b); put(c); } };
  for (let k = 0; k + 1 < R.length; k++) for (let i = 0; i < seg; i++) { const a = at(R[k], i), b = at(R[k], i + 1), c = at(R[k + 1], i), d = at(R[k + 1], i + 1); tri(a, b, d); tri(a, d, c); }
  return g;
}
export function horse(g, z0 = 0, saddle = true) {
  const M = (A) => A.map((p) => [p[0], p[1], p[2] + z0, p[3], p[4]]), DARK = [0.055, 0.04, 0.032], T = (A, s, c) => tube(g, M(A), s, c);
  T([[0, 1.12, -0.88, 0.05, 0.06], [0, 1.17, -0.8, 0.2, 0.22], [0, 1.18, -0.56, 0.285, 0.3], [0, 1.12, -0.2, 0.285, 0.31], [0, 1.1, 0.12, 0.28, 0.32], [0, 1.14, 0.42, 0.26, 0.34], [0, 1.18, 0.62, 0.2, 0.29], [0, 1.2, 0.76, 0.09, 0.15]], 12, COAT(1));
  T([[0, 1.16, 0.46, 0.15, 0.3], [0, 1.36, 0.67, 0.13, 0.235], [0, 1.58, 0.85, 0.1, 0.175], [0, 1.76, 0.97, 0.085, 0.135], [0, 1.85, 1.01, 0.06, 0.08]], 10, COAT(1));
  T([[0, 1.88, 0.95, 0.05, 0.07], [0, 1.82, 1.07, 0.09, 0.125], [0, 1.71, 1.2, 0.078, 0.105], [0, 1.59, 1.33, 0.06, 0.072], [0, 1.53, 1.41, 0.06, 0.062]], 10, COAT(0.96)); T([[0, 1.535, 1.405, 0.061, 0.063], [0, 1.5, 1.455, 0.03, 0.032]], 8, DARK);
  for (const s of [-1, 1]) { T([[s * 0.052, 1.9, 0.97, 0.03, 0.02], [s * 0.06, 2.0, 0.99, 0.022, 0.014], [s * 0.062, 2.05, 0.995, 0.004, 0.004]], 6, COAT(0.85)); T([[s * 0.083, 1.8, 1.13, 0.012, 0.02], [s * 0.09, 1.785, 1.15, 0.006, 0.01]], 5, DARK); }
  T([[0, 1.98, 1.04, 0.018, 0.03], [0, 1.95, 0.92, 0.026, 0.06], [0, 1.76, 0.8, 0.028, 0.075], [0, 1.58, 0.64, 0.03, 0.08], [0, 1.44, 0.46, 0.02, 0.05]], 6, DARK);
  T([[0, 1.27, -0.84, 0.04, 0.05], [0, 1.14, -1.0, 0.055, 0.065], [0, 0.82, -1.08, 0.065, 0.065], [0, 0.5, -1.05, 0.02, 0.02]], 7, DARK);
  for (const s of [-1, 1]) {
    const f = s * 0.145, b = s * 0.15;
    T([[f, 1.08, 0.5, 0.085, 0.15], [f, 0.8, 0.52, 0.068, 0.088], [f, 0.54, 0.51, 0.05, 0.056], [f, 0.48, 0.515, 0.052, 0.058], [f, 0.24, 0.5, 0.034, 0.038]], 8, COAT(0.94)); T([[f, 0.26, 0.5, 0.035, 0.039], [f, 0.11, 0.5, 0.043, 0.046], [f, 0.07, 0.52, 0.055, 0.062], [f, 0, 0.53, 0.066, 0.074]], 8, DARK);
    T([[b, 1.14, -0.6, 0.12, 0.2], [b, 0.86, -0.56, 0.09, 0.135], [b, 0.62, -0.66, 0.054, 0.072], [b, 0.54, -0.7, 0.05, 0.058], [b, 0.26, -0.67, 0.035, 0.04]], 8, COAT(0.94)); T([[b, 0.28, -0.67, 0.036, 0.041], [b, 0.11, -0.64, 0.044, 0.047], [b, 0.07, -0.62, 0.056, 0.063], [b, 0, -0.61, 0.067, 0.075]], 8, DARK);
  }
  if (saddle) { T([[0, 1.2, -0.42, 0.297, 0.24], [0, 1.17, -0.15, 0.3, 0.275], [0, 1.16, 0.12, 0.296, 0.27]], 12, [0.36, 0.25, 0.17]); T([[0, 1.46, -0.34, 0.15, 0.05], [0, 1.45, -0.14, 0.16, 0.045], [0, 1.48, 0.08, 0.1, 0.05]], 8, [0.16, 0.09, 0.055]); }
  T([[0, 1.74, 1.17, 0.083, 0.108], [0, 1.715, 1.195, 0.083, 0.108]], 8, [0.1, 0.06, 0.04]); // bridle
  return g;
}
// a wheel that turns with the way it has gone: rim, hub and eight spokes
export function spoked(g, x, r, z, w, col) {
  const wh = [1, r, z], n = 16, q = (a, b, c, d, nn) => { g.tri(a, b, c, nn, col, wh); g.tri(a, c, d, nn, col, wh); }, P = (t, rr, dx) => [x + dx, r + Math.cos(t) * rr, z + Math.sin(t) * rr];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, m = (a + b) / 2, ri = r * 0.86; q(P(a, r, -w / 2), P(b, r, -w / 2), P(b, r, w / 2), P(a, r, w / 2), [0, Math.cos(m), Math.sin(m)]); q(P(a, ri, -w / 2), P(b, ri, -w / 2), P(b, ri, w / 2), P(a, ri, w / 2), [0, -Math.cos(m), -Math.sin(m)]); for (const s of [-1, 1]) q(P(a, ri, s * w / 2), P(b, ri, s * w / 2), P(b, r, s * w / 2), P(a, r, s * w / 2), [s, 0, 0]); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, t = 0.07; for (const s of [-1, 1]) q(P(a - t * 1.6, r * 0.14, s * w * 0.28), P(a + t * 1.6, r * 0.14, s * w * 0.28), P(a + t * 0.45, r * 0.88, s * w * 0.28), P(a - t * 0.45, r * 0.88, s * w * 0.28), [s, 0, 0]); }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = (i + 1) / 8 * Math.PI * 2; g.tri([x + s * w * 0.8, r, z], P(a, r * 0.17, s * w * 0.8), P(b, r * 0.17, s * w * 0.8), [s, 0, 0], col, wh); }
  return g;
}
// a farm cart on two wheels: floor of planks, sides of rails, two shafts to the horse
export function cart(g, z, L, W, wood) {
  const dk = wood.map((c) => c * 0.72), y = 0.86; for (let i = 0; i < 5; i++) g.box(-W / 2 + W * (i + 0.5) / 5, y, z, W / 5 - 0.02, 0.05, L, i % 2 ? wood : dk);
  for (const s of [-1, 1]) { for (const h of [0.24, 0.46]) g.box(s * W / 2, y + h, z, 0.05, 0.07, L, wood); for (let i = 0; i < 5; i++) g.box(s * W / 2, y, z - L / 2 + 0.05 + (L - 0.1) * i / 4, 0.05, 0.55, 0.06, dk); g.box(s * 0.36, y - 0.02, z + L / 2 + 0.9, 0.06, 0.07, 1.9, dk); spoked(g, s * (W / 2 + 0.12), 0.62, z - 0.05, 0.09, dk); }
  for (const e of [-1, 1]) for (const h of [0.24, 0.46]) if (e < 0) g.box(0, y + h, z + e * L / 2, W, 0.07, 0.05, wood); g.box(0, 0.57, z - 0.05, W + 0.2, 0.09, 0.09, dk); return g;
}
export function finish(geo, THREE) { // which part of a figure is dyed by what
  const c = geo.attributes.color.array, n = c.length / 3, a = new Float32Array(n); for (let i = 0; i < n; i++) if (c[i * 3] >= 9.5) { a[i] = 2; for (let k = 0; k < 3; k++) c[i * 3 + k] -= 10; } else if (c[i * 3] === 1 && c[i * 3 + 1] === 1 && c[i * 3 + 2] === 1) a[i] = 1;
  geo.setAttribute('aPart', new THREE.BufferAttribute(a, 1)); return geo;
}
