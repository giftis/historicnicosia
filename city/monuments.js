// Simple but recognisable monument models (round 7), chosen by the landmark `form`: column, hammam, aqueduct, monument, school, government, theatre.
// (square = paving only: handled in city.js.) Frame o: centre (cx, cn), long axis (ux, un), short axis (vx, vn), half-extents L, W (full lengths).
// ctx: { stone: Builder, plaster: Builder, roof: Builder, f, t, c: {stone, granite, white, dark, glass, wood}, h }
import { hash } from './period.js?v=2612200824';

const frame = (o) => ({ p: (a, b, y) => [o.cx + o.ux * a + o.vx * b, y, -(o.cn + o.un * a + o.vn * b)], n: (a, b) => [o.ux * a + o.vx * b, 0, -(o.un * a + o.vn * b)] });
function box(bd, fr, a0, a1, b0, b1, y0, y1, c, f, t, noTop) {
  const P = fr.p, N = fr.n, q = (pts, h) => bd.face(pts, h, null, c, f, t);
  q([P(a0, b0, y0), P(a1, b0, y0), P(a1, b0, y1), P(a0, b0, y1)], N(0, -1));
  q([P(a1, b0, y0), P(a1, b1, y0), P(a1, b1, y1), P(a1, b0, y1)], N(1, 0));
  q([P(a1, b1, y0), P(a0, b1, y0), P(a0, b1, y1), P(a1, b1, y1)], N(0, 1));
  q([P(a0, b1, y0), P(a0, b0, y0), P(a0, b0, y1), P(a0, b1, y1)], N(-1, 0));
  if (!noTop) q([P(a0, b0, y1), P(a1, b0, y1), P(a1, b1, y1), P(a0, b1, y1)], [0, 1, 0]);
}
function boxW(bd, fr, a0, a1, b0, b1, y0, y1, c, f, t) { // walls with uv in metres (u along the face, v up): the house-front shader puts windows and doors on them
  const P = fr.p, N = fr.n, q = (pts, h, l) => bd.face(pts, h, [[0, y0], [l, y0], [l, y1], [0, y1]], c, f, t);
  q([P(a0, b0, y0), P(a1, b0, y0), P(a1, b0, y1), P(a0, b0, y1)], N(0, -1), a1 - a0);
  q([P(a1, b0, y0), P(a1, b1, y0), P(a1, b1, y1), P(a1, b0, y1)], N(1, 0), b1 - b0);
  q([P(a1, b1, y0), P(a0, b1, y0), P(a0, b1, y1), P(a1, b1, y1)], N(0, 1), a1 - a0);
  q([P(a0, b1, y0), P(a0, b0, y0), P(a0, b0, y1), P(a0, b1, y1)], N(-1, 0), b1 - b0);
}
function lathe(bd, x, z, prof, seg, c, f, t) { // [[r, y], ...] bottom to top about a vertical axis at (x, z)
  const nrm = prof.map((p, i) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; });
  const rows = prof.map((p, i) => { const row = []; for (let s = 0; s <= seg; s++) { const an = s / seg * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an); row.push(bd.v(x + ca * p[0], p[1], z + sa * p[0], [ca * nrm[i][0], nrm[i][1], sa * nrm[i][0]], an * Math.max(p[0], 0.5), p[1], c, f, t)); } return row; });
  for (let i = 0; i < prof.length - 1; i++) for (let s = 0; s < seg; s++) { const a = rows[i][s], b = rows[i][s + 1], d = rows[i + 1][s], e = rows[i + 1][s + 1]; bd.idx.push(a, d, b, b, d, e); }
}
const dome = (R, H, y0, n = 7) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([Math.max(0.001, R * Math.cos(a)), y0 + H * Math.sin(a)]); } return p; };
const sphere = (r, y0, n = 8) => { const p = []; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; p.push([Math.max(0.001, r * Math.cos(a)), y0 + r + r * Math.sin(a)]); } return p; };
function archRun(bd, fr, a0, a1, b0, b1, piers, spanW, pierW, yTop, yBase, c, f, t) { // arcade: piers, arches, a deck on top
  const P = fr.p, N = fr.n, K = 8, n = piers.length - 1;
  void spanW;
  for (const a of piers) box(bd, fr, a - pierW / 2, a + pierW / 2, b0, b1, yBase, yTop - 1.0, c, f, t, true);
  for (let i = 0; i < n; i++) {
    const aL = piers[i] + pierW / 2, aR = piers[i + 1] - pierW / 2, mid = (aL + aR) / 2, R = (aR - aL) / 2, sp = yBase + (yTop - 1.0 - yBase) * 0.55;
    for (const [b, hint] of [[b1, N(0, 1)], [b0, N(0, -1)]]) for (let k = 0; k < K; k++) {
      const u0 = -R + 2 * R * k / K, u1 = -R + 2 * R * (k + 1) / K, y0 = sp + Math.sqrt(Math.max(0, R * R - u0 * u0)) * 0.9, y1 = sp + Math.sqrt(Math.max(0, R * R - u1 * u1)) * 0.9;
      bd.face([P(mid + u0, b, y0), P(mid + u1, b, y1), P(mid + u1, b, yTop - 1.0), P(mid + u0, b, yTop - 1.0)], hint, null, c, f, t);
    }
    for (let k = 0; k < K; k++) { // soffit
      const u0 = -R + 2 * R * k / K, u1 = -R + 2 * R * (k + 1) / K, y0 = sp + Math.sqrt(Math.max(0, R * R - u0 * u0)) * 0.9, y1 = sp + Math.sqrt(Math.max(0, R * R - u1 * u1)) * 0.9;
      bd.face([P(mid + u0, b0, y0), P(mid + u1, b0, y1), P(mid + u1, b1, y1), P(mid + u0, b1, y0)], [0, -1, 0], null, c.clone().multiplyScalar(0.8), f, t);
    }
  }
  box(bd, fr, a0, a1, b0 - 0.15, b1 + 0.15, yTop - 1.0, yTop, c, f, t); // deck with the water channel
}

function columnModel(o, x) {
  const fr = frame(o), { stone, c, f, t } = x, g = c.granite, P0 = fr.p(0, 0, 0), cx = P0[0], cz = P0[2];
  box(stone, fr, -2.2, 2.2, -2.2, 2.2, 0, 0.35, c.stone, f, t); box(stone, fr, -1.8, 1.8, -1.8, 1.8, 0.35, 0.7, c.stone, f, t); box(stone, fr, -1.4, 1.4, -1.4, 1.4, 0.7, 1.05, c.stone, f, t);
  box(stone, fr, -0.95, 0.95, -0.95, 0.95, 1.05, 2.3, c.stone, f, t); // plinth
  const H = 5.6; // shaft: a single granite monolith with a slight taper
  lathe(stone, cx, cz, [[0.62, 2.3], [0.66, 2.5], [0.55, 2.5 + 0.3], [0.5, 2.3 + H], [0.58, 2.3 + H + 0.05], [0.7, 2.3 + H + 0.45], [0.7, 2.3 + H + 0.62]], 16, g, f, t);
  lathe(stone, cx, cz, sphere(0.55, 2.3 + H + 0.62, 10), 14, g.clone().multiplyScalar(1.05), f, t); // a plain ball (the lion on top is lost)
  return 2.3 + H + 1.8;
}
function hammamModel(o, x) {
  const fr = frame(o), { plaster, roof, c, f, t } = x, L = o.L, W = o.W, hb = 4.2;
  box(plaster, fr, -L / 2, L / 2, -W / 2, W / 2, 0, hb, c.stone, f, t);
  const nD = Math.max(2, Math.floor(L / 5.5)), R = Math.min(W / 2 - 0.35, 3.0);
  for (let i = 0; i < nD; i++) {
    const a = -L / 2 + (i + 0.5) * L / nD, big = i === Math.floor(nD / 2), r = big ? Math.min(W / 2 - 0.2, 3.6) : R * 0.82, hh = r * 0.8, p = fr.p(a, big ? 0 : (i % 2 ? 1 : -1) * (W / 2 - r - 0.2) * 0.5, 0);
    lathe(roof, p[0], p[2], [[r, hb], [r, hb + 0.5], ...dome(r * 0.98, hh, hb + 0.5, 7)], 14, c.stone.clone().multiplyScalar(0.98), f, t);
    const ne = big ? 8 : 5; // small glass eyes (elephant eyes) in the dome
    for (let k = 0; k < ne; k++) { const an = k / ne * Math.PI * 2 + i, el = 0.5 + 0.3 * hash(i, k), rr = r * Math.cos(el), yy = hb + 0.5 + hh * Math.sin(el);
      lathe(roof, p[0] + Math.cos(an) * rr * 0.97, p[2] + Math.sin(an) * rr * 0.97, sphere(0.2, yy - 0.2, 4), 6, c.glass, f, t); }
  }
  return hb + 4.5;
}
function aqueductModel(o, x) {
  const fr = frame(o), { stone, c, f, t } = x, L = Math.max(o.L, 26), nsp = Math.max(4, Math.min(8, Math.floor(L / 5))), pw = 1.4, sw = 3.8, piers = [];
  const tot = nsp * (sw + pw) + pw; for (let i = 0; i <= nsp; i++) piers.push(-tot / 2 + pw / 2 + i * (sw + pw));
  archRun(stone, fr, -tot / 2, tot / 2, -0.9, 0.9, piers, sw, pw, 6.2, 0, c.stone.clone().multiplyScalar(0.95), f, t);
  return 6.8;
}
function monumentModel(o, x) { // an abstract memorial: stepped base, a stone pylon and a low group of figures
  const fr = frame(o), { stone, c, f, t } = x, P0 = fr.p(0, 0, 0);
  box(stone, fr, -4, 4, -3, 3, 0, 0.4, c.stone, f, t); box(stone, fr, -3.4, 3.4, -2.5, 2.5, 0.4, 0.8, c.stone, f, t); box(stone, fr, -2.6, 2.6, -1.8, 1.8, 0.8, 1.2, c.stone, f, t);
  box(stone, fr, -1.0, 1.0, -0.8, 0.8, 1.2, 6.8, c.stone.clone().multiplyScalar(0.95), f, t);
  lathe(stone, P0[0], P0[2], [[1.0, 6.8], [1.25, 6.85], [0.8, 7.6], [0.001, 8.0]], 8, c.stone, f, t);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, p = fr.p(Math.cos(a) * 1.9, Math.sin(a) * 1.4, 0); lathe(stone, p[0], p[2], [[0.35, 1.2], [0.3, 2.5], [0.34, 2.8], [0.2, 3.0], [0.001, 3.3]], 6, c.granite, f, t); } // schematic figures
  return 8.2;
}
function neoModel(o, x, kind) { // columned neoclassical front: pedimented portico on a plain block (school adds a bell cupola)
  const fr = frame(o), { stone, roof, c, f, t } = x, L = o.L, W = o.W, P = fr.p;
  const h = kind === 'school' ? 8.4 : Math.max(8.4, Math.min(x.h || 11, 12.4)); // round 8: real storey heights (about 4 m): a school is two storeys, a government building up to three
  const south = -W / 2; // front faces -b
  boxW(x.plaster || stone, fr, -L / 2, L / 2, -W / 2, W / 2, 0, h, c.stone, f, t);
  box(stone, fr, -L / 2 - 0.25, L / 2 + 0.25, -W / 2 - 0.25, W / 2 + 0.25, h, h + 0.5, c.stone.clone().multiplyScalar(1.03), f, t); // cornice and flat roof
  const nc = kind === 'government' ? 4 : 6, span = Math.min(L * 0.6, nc * 2.6), dep = 3.0, ch = kind === 'school' ? 4.9 : h - 1.2;
  box(stone, fr, -span / 2 - 0.8, span / 2 + 0.8, south - dep - 0.4, south, 0, 0.5, c.stone, f, t); // portico platform
  for (let i = 0; i < nc; i++) { const a = -span / 2 + span * i / (nc - 1), p = P(a, south - dep + 0.3, 0); lathe(stone, p[0], p[2], [[0.5, 0.5], [0.42, 0.8], [0.38, 1.4], [0.34, ch - 0.5], [0.42, ch - 0.3], [0.55, ch]], 10, c.white, f, t); }
  box(stone, fr, -span / 2 - 0.5, span / 2 + 0.5, south - dep - 0.2, south + 0.1, ch, ch + 0.8, c.stone, f, t); // entablature
  const pe = 1.9, ya = ch + 0.8, a0 = -span / 2 - 0.5, a1 = span / 2 + 0.5;
  stone.face([P(a0, south - dep - 0.2, ya), P(a1, south - dep - 0.2, ya), P(0, south - dep - 0.2, ya + pe)], fr.n(0, -1), null, c.stone, f, t);
  const fz = south - dep - 0.2, bz = south + 0.1;
  roof.face([P(a0, fz, ya), P(0, fz, ya + pe), P(0, bz, ya + pe), P(a0, bz, ya)], [fr.n(-0.4, 0)[0], 1, fr.n(-0.4, 0)[2]], null, c.white, f, t);
  roof.face([P(a1, fz, ya), P(0, fz, ya + pe), P(0, bz, ya + pe), P(a1, bz, ya)], [fr.n(0.4, 0)[0], 1, fr.n(0.4, 0)[2]], null, c.white, f, t);
  if (kind === 'school') { const p = P(0, 0, 0); lathe(roof, p[0], p[2], [[1.2, h + 0.5], [1.2, h + 2.3], [1.45, h + 2.5], ...dome(1.3, 1.2, h + 2.5, 6)], 10, c.white, f, t); }
  return h + 3.5;
}
function theatreModel(o, x) { // fly tower behind a rounded auditorium front with a canopy
  const fr = frame(o), { stone, roof, c, f, t } = x, L = Math.max(o.L, 22), W = Math.max(o.W, 14), h = Math.max(10, Math.min(x.h || 12, 15)), P = fr.p;
  box(stone, fr, -L / 2, L * 0.12, -W / 2, W / 2, 0, h, c.stone, f, t); // auditorium
  box(stone, fr, L * 0.12, L / 2, -W * 0.4, W * 0.4, 0, h * 1.5, c.stone.clone().multiplyScalar(0.96), f, t); // fly tower
  const R = W / 2, n = 10, aE = -L / 2; // rounded foyer at the front (-a)
  for (let i = 0; i < n; i++) { const th0 = Math.PI / 2 + Math.PI * i / n, th1 = Math.PI / 2 + Math.PI * (i + 1) / n, p0 = [aE + R * 0.9 * Math.cos(th0), R * Math.sin(th0)], p1 = [aE + R * 0.9 * Math.cos(th1), R * Math.sin(th1)], hh = h * 0.6, m = (th0 + th1) / 2;
    stone.face([P(p0[0], p0[1], 0), P(p1[0], p1[1], 0), P(p1[0], p1[1], hh), P(p0[0], p0[1], hh)], fr.n(Math.cos(m), Math.sin(m)), null, c.stone, f, t);
    roof.face([P(p0[0], p0[1], hh), P(p1[0], p1[1], hh), P(aE, 0, hh)], [0, 1, 0], null, c.white, f, t);
    if (i % 2 === 0) { const p = P(aE + (R * 0.9 + 1.2) * Math.cos(th0), (R * 0.9 + 1.2) * Math.sin(th0), 0); lathe(stone, p[0], p[2], [[0.3, 0], [0.26, hh * 0.9], [0.34, hh * 0.9 + 0.2]], 8, c.white, f, t); }
  }
  return h * 1.5 + 1;
}

export const MONUMENT_FORMS = ['column', 'hammam', 'aqueduct', 'monument', 'school', 'government', 'theatre'];
export const MONUMENT_MIN = { column: [6, 6], hammam: [16, 10], aqueduct: [28, 4], monument: [8, 6], school: [24, 14], government: [22, 13], theatre: [26, 16] };
export function buildMonument(form, o, x) {
  switch (form) {
    case 'column': return columnModel(o, x);
    case 'hammam': return hammamModel(o, x);
    case 'aqueduct': return aqueductModel(o, x);
    case 'monument': return monumentModel(o, x);
    case 'school': case 'government': return neoModel(o, x, form);
    case 'theatre': return theatreModel(o, x);
    default: return 0;
  }
}
