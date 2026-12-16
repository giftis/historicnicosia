// The streets of today in detail (data/today.json, made by scripts/build_today.py from OpenStreetMap, ODbL): raised pavements with kerbs, pedestrian streets paved
// from house to house, crossings, lane lines, footpaths, car parks, sports grounds, bus stops, traffic lights. Mapped: positions. Estimated: the width of pavements,
// and pavements themselves where the map says nothing. Pavements follow their street (from 1950), everything else is drawn from T.from (2000).
export const Y_ROAD = 0.14, Y_PAVE = 0.27;

// shader parts for the two street surfaces (defines SURF_ASPHALT / SURF_PAVER, see patch() in city.js); vMet = metres along / across the street
export const SURF_GLSL = `
#ifdef SURF_ASPHALT
{ float dc_ = length(cameraPosition - vWP); // sun-bleached asphalt: large worn and patched areas, fine grain close by
  diffuseColor.rgb *= 0.84 + 0.22 * vn(vWP.xz * 0.09) + 0.16 * (vn(vWP.xz * 0.5 + 7.0) - 0.5) + 0.22 * (vn(vWP.xz * 11.0) - 0.5) * (1.0 - smoothstep(25.0, 80.0, dc_)); }
#endif
#ifdef SURF_PAVER
{ float dc_ = length(cameraPosition - vWP), fd_ = 1.0 - smoothstep(22.0, 70.0, dc_);
  vec2 pq_ = vMet / 0.6, pf_ = abs(fract(pq_) - 0.5);
  float jl_ = smoothstep(0.455, 0.49, max(pf_.x, pf_.y));
  diffuseColor.rgb *= (0.88 + 0.2 * vn(vWP.xz * 0.35 + 3.0)) * (1.0 + fd_ * (0.14 * (h21(floor(pq_)) - 0.5) - 0.3 * jl_)); }
#endif
`;

export function drawToday({ T, city, B, C, addCap, heightAt, pavementFrom }) {
  const up = [0, 1, 0], t0 = T.from, END = 9999, n0 = B.pave.idx.length + B.asph.idx.length + B.mark.idx.length + B.wood.idx.length;
  const cP = C('#b3aea3'), cKerb = C('#d9d5ca'), cPed = C('#d3c6ae'), cLine = C('#f1eee6'), cPath = C('#c9c1b0'), cCyc = C('#a9786a'), cTrack = C('#c2ab84');
  const K = [[0.15, 0.15], [0.15, 0.15], [0.15, 0.15], [0.15, 0.15]]; // a spot without joints
  for (const [ri, , a] of T.pave) { // stations: inner point, outer point
    const f = pavementFrom(city.roads[ri]), bd = city.roads[ri].u ? B.paveU : B.pave; let s = 0;
    for (let i = 0; i + 7 < a.length; i += 4) {
      const ix = a[i], iy = a[i + 1], ox = a[i + 2], oy = a[i + 3], jx = a[i + 4], jy = a[i + 5], px = a[i + 6], py = a[i + 7];
      const l = Math.hypot(jx - ix, jy - iy), w0 = Math.hypot(ox - ix, oy - iy) || 1, w1 = Math.hypot(px - jx, py - jy) || 1; if (l < 0.05) continue;
      const k0 = Math.min(0.2 / w0, 0.5), k1 = Math.min(0.2 / w1, 0.5), kx = ix + (ox - ix) * k0, ky = iy + (oy - iy) * k0, lx = jx + (px - jx) * k1, ly = jy + (py - jy) * k1;
      bd.face([[kx, Y_PAVE, -ky], [lx, Y_PAVE, -ly], [px, Y_PAVE, -py], [ox, Y_PAVE, -oy]], up, [[s, 0.2], [s + l, 0.2], [s + l, w1], [s, w0]], cP, f, END);
      bd.face([[ix, Y_PAVE, -iy], [jx, Y_PAVE, -jy], [lx, Y_PAVE, -ly], [kx, Y_PAVE, -ky]], up, K, cKerb, f, END);
      bd.face([[ix, 0.02, -iy], [jx, 0.02, -jy], [jx, Y_PAVE, -jy], [ix, Y_PAVE, -iy]], [ix - ox, 0, -(iy - oy)], K, cKerb, f, END);
      s += l;
    }
  }
  for (const [ri, a] of T.ped) { // pedestrian streets: pale stone slabs from 1990
    const f = Math.max(1990, city.roads[ri].f), bd = city.roads[ri].u ? B.paveU : B.pave; let s = 0;
    for (let i = 0; i + 7 < a.length; i += 4) {
      const l = Math.hypot(a[i + 4] - a[i], a[i + 5] - a[i + 1]), w0 = Math.hypot(a[i + 2] - a[i], a[i + 3] - a[i + 1]), w1 = Math.hypot(a[i + 6] - a[i + 4], a[i + 7] - a[i + 5]);
      bd.face([[a[i], 0.16, -a[i + 1]], [a[i + 4], 0.16, -a[i + 5]], [a[i + 6], 0.16, -a[i + 7]], [a[i + 2], 0.16, -a[i + 3]]], up, [[s, 0], [s + l, 0], [s + l, w1], [s, w0]], cPed, f, END); s += l;
    }
  }
  // a flat strip: centre (x, n), direction a, length along a, width across
  const bar = (x, y, a, len, wid, h, c) => { const ux = Math.cos(a) * len / 2, uy = Math.sin(a) * len / 2, vx = -Math.sin(a) * wid / 2, vy = Math.cos(a) * wid / 2;
    B.mark.face([[x - ux - vx, h, -(y - uy - vy)], [x + ux - vx, h, -(y + uy - vy)], [x + ux + vx, h, -(y + uy + vy)], [x - ux + vx, h, -(y - uy + vy)]], up, null, c, t0, END); };
  for (let i = 0; i + 2 < T.dash.length; i += 3) { const a = T.dash[i + 2]; bar(T.dash[i] + Math.cos(a) * 1.5, T.dash[i + 1] + Math.sin(a) * 1.5, a, 3, 0.16, Y_ROAD + 0.02, cLine); }
  for (const [x, y, a, w, sig] of T.zebra) {
    const nx = -Math.sin(a), ny = Math.cos(a), ux = Math.cos(a), uy = Math.sin(a);
    if (sig) { for (const s of [-1.5, 1.5]) bar(x + ux * s, y + uy * s, a, 0.3, w - 0.5, Y_ROAD + 0.02, cLine); continue; } // crossing with lights: two lines across the street
    const n = Math.max(2, Math.floor((w - 0.3) / 1.1)); for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * 1.1; bar(x + nx * o, y + ny * o, a, 3.0, 0.55, Y_ROAD + 0.02, cLine); }
  }
  for (const [kind, p] of T.paths) { // footpaths and cycle tracks, laid on the ground (some run along the floor of the old ditch)
    const c = kind === 1 ? cCyc : kind === 2 ? cTrack : cPath, hw = kind === 1 ? 1.1 : 0.9, q = [];
    for (let i = 0; i + 3 < p.length; i += 2) { const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), n = Math.max(1, Math.ceil(l / 4)); for (let s = i ? 1 : 0; s <= n; s++) q.push([p[i] + (p[i + 2] - p[i]) * s / n, p[i + 1] + (p[i + 3] - p[i + 1]) * s / n]); }
    let s = 0, pa = null;
    for (let i = 0; i < q.length; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * hw, ny = (b[0] - a[0]) / l * hw, h = heightAt(q[i][0], q[i][1]);
      const cur = { L: [q[i][0] + nx, h + 0.17, -(q[i][1] + ny)], R: [q[i][0] - nx, h + 0.17, -(q[i][1] - ny)], s: i ? s += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) : 0, h };
      if (pa && Math.abs(pa.h - cur.h) < 3.2) B.pave.face([pa.L, cur.L, cur.R, pa.R], up, [[pa.s, 0], [cur.s, 0], [cur.s, hw * 2], [pa.s, hw * 2]], c, t0, END);
      pa = cur;
    }
  }
  const cCar = C('#8d8a84'), cCourt = C('#6f8f86'), cGrass = C('#7c9a52'), cSq = C('#cbbfa9'), order = { 4: 0, 2: 1, 1: 2, 3: 3 };
  for (const [kind, p] of T.areas) {
    const r = []; for (let i = 0; i < p.length; i += 2) r.push([p[i], p[i + 1]]);
    const hs = r.map((q) => heightAt(q[0], q[1])).sort((a, b) => a - b), med = hs[hs.length >> 1], y = (Math.abs(med) < 0.6 ? Math.max(0, Math.min(0.3, med)) : med + 0.2) + 0.08 + 0.01 * order[kind];
    addCap(kind === 3 ? B.pave : B.asph, r, y, kind === 1 ? cCar : kind === 2 ? cCourt : kind === 4 ? cGrass : cSq, t0, END);
  }
  // ---- things on the pavement
  const box = (x, y, a, du, dv, l, w, y0, y1, c) => { // a box turned by a, its centre moved by (du along, dv across)
    const ca = Math.cos(a), sa = Math.sin(a), X = x + ca * du - sa * dv, Y = y + sa * du + ca * dv, P = [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]].map(([u, v]) => [X + ca * u - sa * v, Y + sa * u + ca * v]);
    for (let i = 0; i < 4; i++) { const p = P[i], q = P[(i + 1) % 4], mx = (p[0] + q[0]) / 2 - X, my = (p[1] + q[1]) / 2 - Y; B.wood.face([[p[0], y0, -p[1]], [q[0], y0, -q[1]], [q[0], y1, -q[1]], [p[0], y1, -p[1]]], [mx, 0, -my], null, c, t0, END); }
    B.wood.face(P.map((p) => [p[0], y1, -p[1]]), up, null, c, t0, END);
  };
  const cMetal = C('#6f7478'), cDark = C('#25272a'), cGlass = C('#9fb4bd'), cBlue = C('#2d5f9e'), cBench = C('#8a6a48'), cStone = C('#d2c9b6');
  for (const [x, y, a, sd, shelter, sh] of T.stops) {
    const ox = x - Math.sin(a) * sd * sh, oy = y + Math.cos(a) * sd * sh;
    box(ox, oy, a, 0, 0, 0.09, 0.09, 0.2, 2.7, cMetal); box(ox, oy, a, 0, 0, 0.5, 0.07, 2.2, 2.75, cBlue);
    if (shelter) { const v = sd * 0.9; box(ox, oy, a, 2.6, v, 3.8, 1.5, 2.45, 2.58, cMetal); box(ox, oy, a, 2.6, v + sd * 0.6, 3.6, 0.06, 0.35, 2.4, cGlass); for (const u of [0.85, 4.35]) box(ox, oy, a, u, v + sd * 0.6, 0.1, 0.1, 0.2, 2.45, cMetal); box(ox, oy, a, 2.6, v + sd * 0.3, 2.4, 0.4, 0.6, 0.68, cBench); }
  }
  for (const [x, y, a] of T.signals) { box(x, y, a, 0, 0, 0.12, 0.12, 0.2, 3.3, cMetal); box(x, y, a, 0, 0, 0.3, 0.36, 2.3, 3.35, cDark); [['#e04a38', 3.02], ['#e0a838', 2.7], ['#3fae5a', 2.38]].forEach(([c, h]) => box(x, y, a, -0.16, 0, 0.04, 0.2, h, h + 0.2, C(c))); }
  for (const [x, y] of T.bench) { const h = heightAt(x, y); box(x, y, 0.4, 0, 0, 1.6, 0.5, h + 0.5, h + 0.58, cBench); box(x, y, 0.4, 0, 0, 1.2, 0.3, h, h + 0.5, cMetal); }
  for (const [x, y] of T.fountain) { const h = heightAt(x, y); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; box(x, y, a, 2.2, 0, 0.35, 1.85, h, h + 0.65, cStone); } box(x, y, 0, 0, 0, 3.4, 3.4, h, h + 0.4, C('#7fa9b5')); box(x, y, 0, 0, 0, 0.5, 0.5, h, h + 1.5, cStone); }
  return (B.pave.idx.length + B.asph.idx.length + B.mark.idx.length + B.wood.idx.length - n0) / 3;
}
