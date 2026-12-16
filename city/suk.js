// Round 31: the bazaar quarter south of the Bedesten, until the covered municipal market was built there in 1932.
// After Ludwig Salvator, who walked it in 1873: twenty-three bazaars, "a crosswork of little streets", shops with shutters that are pushed up and down, mats and linen over the lanes, projecting roofs,
// a regular roof over only "four and a half" of them (the Manufactures Bazaar, broadest and largest, with a gable roof and holes for light). Which lane was which trade is only partly stated:
// the silversmiths and slipper makers lay towards St Sophia, the Provision Bazaar towards the Famagusta Gate side. The exact lanes are our reconstruction inside the ground of the later market.
export const SUK = { f: 1573, t: 1931.5, deg: 92, lanes: [ // centre lines from south to north, width of the lane, cover: mats | gable | open, trade
  { a: [14.5, 34], b: [10.2, 111], w: 3.2, cover: 'mats', trade: 'Calico and rugs' }, { a: [25.6, 48], b: [24.2, 111], w: 4.6, cover: 'gable', trade: 'Manufactures' }, { a: [37, 50], b: [36.4, 110], w: 3, cover: 'mats', trade: 'Shoemakers' },
  { a: [49, 60], b: [48.6, 110], w: 3, cover: 'mats', trade: 'Silversmiths' }, { a: [61, 60], b: [61.4, 109], w: 3, cover: 'mats', trade: 'Copper' }, { a: [74, 64], b: [75, 109], w: 3.4, cover: 'mats', trade: 'Provisions' }, { a: [87.5, 70], b: [89, 108], w: 3.2, cover: 'open', trade: 'Vegetables and meat' }, { a: [100.5, 76], b: [102, 106], w: 3, cover: 'mats', trade: 'Halava and sweets' }] };
export const SUK_GROUND = { r: [[6, 30], [20, 28], [52, 52], [108, 72], [108, 110], [4, 114]], f: SUK.f, t: SUK.t };

export function buildSuk(B, C, { hash2, addBox, buildBazaar, free }) {
  const { f, t } = SUK, wall = [C('#e9d6b2'), C('#e2cba3'), C('#d9c29b'), C('#eadcc0')], roof = C('#d8c49c'), wood = C('#8a6844'), dark = C('#221a14'), cloth = ['#9c3b34', '#2f5f8a', '#c79a34', '#4d7a4c', '#7a4a78', '#d9cdb2'].map((c) => C(c)); let units = 0;
  const frame = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, un = (b[1] - a[1]) / L; return { L, p: (q, v, y) => [a[0] + ux * q - un * v, y, -(a[1] + un * q + ux * v)], nrm: (q, v) => [ux * q - un * v, 0, -(un * q + ux * v)] }; };
  SUK.lanes.forEach((ln, li) => {
    const fr = frame(ln.a, ln.b), P = fr.p, U = 3.1, D = 3.6, n = Math.floor(fr.L / U);
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { // a shop: a small room open to the lane, its shutter pushed up as a canopy, a counter with goods
      if (i % 9 === 8) continue; // a passage to the next lane
      const a0 = i * U + 0.05, a1 = a0 + U - 0.1, b0 = s * ln.w / 2, b1 = s * (ln.w / 2 + D), k = li * 100 + i * 7 + s, mid = P((a0 + a1) / 2, (b0 + b1) / 2, 0); if (!free(mid[0], -mid[2])) continue; units++;
      const h = 3 + 0.5 * hash2(k, 1.7), w = wall[Math.floor(hash2(k, 2.2) * 4)], lo = Math.min(b0, b1), hi = Math.max(b0, b1); addBox(B.wallMu, fr, a0, a1, lo, hi, 0, h, w, f, t, 1); addBox(B.roofF, fr, a0 - 0.05, a1 + 0.05, lo - 0.1, hi + 0.1, h, h + 0.14, roof, f, t, 1);
      const x = b0 - s * 0.04, N = fr.nrm(0, -s); B.wallMu.face([P(a0 + 0.35, x, 0.55), P(a1 - 0.35, x, 0.55), P(a1 - 0.35, x, 2.3), P(a0 + 0.35, x, 2.3)], N, [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], dark, f, t); // the open front
      const y0 = 2.32, o = b0 - s * 1.0; for (const d of [1, -1]) B.mats.face([P(a0 + 0.3, b0 - s * 0.05, y0 + 0.1), P(a1 - 0.3, b0 - s * 0.05, y0 + 0.1), P(a1 - 0.3, o, y0 - 0.12), P(a0 + 0.3, o, y0 - 0.12)], [0, d, 0], null, wood, f, t); // the shutter, pushed up
      addBox(B.wood, fr, a0 + 0.4, a1 - 0.4, Math.min(b0, b0 - s * 0.5), Math.max(b0, b0 - s * 0.5), 0.5, 0.62, wood, f, t, 1); for (let g = 0; g < 4; g++) { const q = a0 + 0.6 + g * 0.52, c = cloth[Math.floor(hash2(k + g * 3.3, 5.1) * 6)]; addBox(B.wood, fr, q, q + 0.38, Math.min(b0, b0 - s * 0.42), Math.max(b0, b0 - s * 0.42), 0.62, 0.8 + 0.22 * hash2(k + g, 8.8), c, f, t, 1); } }
    if (ln.cover === 'gable') { // the Manufactures Bazaar: a timber gable roof above the lane, with gaps to let in light
      const hw = ln.w / 2 + 0.5, y = 3.9, r = 1.7; for (let i = 0; i < n; i += 1) { if (i % 4 === 3) continue; const a0 = i * U, a1 = a0 + U; for (const s of [-1, 1]) { const N = fr.nrm(0, s); for (const d of [1, -1]) B.mats.face([P(a0, s * hw, y), P(a1, s * hw, y), P(a1, 0, y + r), P(a0, 0, y + r)], [N[0] * 0.6 * d, d, N[2] * 0.6 * d], null, C('#a98256'), f, t); } }
      for (let i = 0; i <= n; i++) for (const s of [-1, 1]) addBox(B.wood, fr, i * U - 0.08, i * U + 0.08, s * hw - 0.08, s * hw + 0.08, 3, y + 0.1, wood, f, t, 1); }
    else if (ln.cover === 'mats') { const pts = []; for (let i = 0; i <= 8; i++) pts.push([ln.a[0] + (ln.b[0] - ln.a[0]) * i / 8, ln.a[1] + (ln.b[1] - ln.a[1]) * i / 8]); buildBazaar(pts); }
  });
  return units;
}
