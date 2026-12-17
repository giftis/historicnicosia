// Round 10a: the Pedieos made readable. Low stone embankments where the old course runs through the town (1375 to 1567, reconstruction),
// a green band of reeds, willows and planes along every bank (old course before 1567, present course from 1567 and where it was always there),
// and label anchor points. Everything is merged: one box strip per bank, tree entries go to the shared tree list.
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-9))); return t * t * (3 - 2 * t); };

export function buildRiverFx({ world, bd, C, tint, hash2, F, T, quality, onWay }) {
  const o = world.res();
  const out = { trees: [], labels: [], embankTris: 0, bankTrees: 0 };
  const t0 = bd.idx.length;
  const cS = C('#d6d2c6');
  // embankments: both banks of the old run, only where it is inside the ring (town fraction above one half)
  for (const R of world.riverIdx[0]) {
    if (!R.big) continue;
    const pts = R.pts, n = pts.length; let last = R.s[0], li = 0;
    for (let i = 1; i < n; i++) {
      const s = R.s[i]; if (s - last < 3.5) continue; const j = li; last = s; li = i; // round 47: from the last point to this one, without gaps
      if (R.town(s) < 0.5) continue;
      const a = pts[j], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
      const hwa = R.wBed(R.s[j]) / 2 + 0.55, hwb = R.wBed(s) / 2 + 0.55;
      for (const sg of [-1, 1]) {
        const pa = [a[0] - ty * sg * hwa, a[1] + tx * sg * hwa], pb = [b[0] - ty * sg * hwb, b[1] + tx * sg * hwb];
        if (onWay && onWay((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2)) continue; // a way or a bridge comes down here
        world.sample(pa[0], pa[1], 0, o); const ya = o.base; world.sample(pb[0], pb[1], 0, o); const yb = o.base;
        const wa = [pa[0] + ty * sg * 0.8, pa[1] - tx * sg * 0.8], wb = [pb[0] + ty * sg * 0.8, pb[1] - tx * sg * 0.8]; // outer edge of the 0.8 m coping
        const dp = R.depth(R.s[j]) + 0.4, col = tint(cS, hash2(a[0] * 0.1, a[1] * 0.1), 0.08);
        const Y = (y) => y;
        // inner face (faces the river), top, outer face is buried
        bd.face([[pa[0], ya - dp, -pa[1]], [pb[0], yb - dp, -pb[1]], [pb[0], yb + 0.5, -pb[1]], [pa[0], ya + 0.5, -pa[1]]], [ty * sg, 0, tx * sg], null, col, F, T);
        bd.face([[pa[0], Y(ya + 0.5), -pa[1]], [pb[0], Y(yb + 0.5), -pb[1]], [wb[0], Y(yb + 0.5), -wb[1]], [wa[0], Y(ya + 0.5), -wa[1]]], [0, 1, 0], null, tint(cS, 0.3, 0.05), F, T);
      }
    }
  }
  out.embankTris = (bd.idx.length - t0) / 3;

  // bank vegetation: along every run, in both states. Reeds at the water, shrubs a little back, willows and planes on the bank; denser along the present course.
  const LOW = quality === 'low', step = LOW ? 22 : 13;
  for (const st of [0, 1]) for (const R of world.riverIdx[st]) {
    if (!R.big) continue;
    const from = st === 0 ? -9999 : 1567, to = st === 0 ? 1567 : 9999, n = R.pts.length; let last = -99;
    for (let i = 1; i < n; i++) {
      const s = R.s[i]; if (s - last < step) continue; last = s;
      const a = R.pts[i - 1], b = R.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
      if (Math.hypot(b[0], b[1]) > 1650) continue;
      const hw = R.wBed(s) / 2, town = R.town(s);
      for (const sg of [-1, 1]) {
        const h = hash2(s * 0.37, sg * 5.1), h2 = hash2(s * 0.71, sg * 2.3);
        // a willow or plane on the bank edge, a reed clump at the water, a shrub between
        const dW = hw + 3 + 6 * h, px = b[0] - ty * sg * dW, py = b[1] + tx * sg * dW;
        if (town < 0.5 || h < 0.35) out.trees.push({ species: 'broad', x: px, y: 0, z: -py, scale: 0.95 + 0.45 * h2, rotation: h * 6.28, from, to, bankY: true });
        const dR = hw * 0.8 + 1 + 3 * h2;
        out.trees.push({ species: 'reed', x: b[0] - ty * sg * dR, y: 0, z: -(b[1] + tx * sg * dR), scale: 0.8 + 0.3 * h, rotation: h2 * 6.28, from, to, bankY: true });
        if (town < 0.5) out.trees.push({ species: 'shrub', x: b[0] - ty * sg * (hw + 1.5 + 2.5 * h2), y: 0, z: -(b[1] + tx * sg * (hw + 1.5 + 2.5 * h2)), scale: 0.8 + 0.3 * h, rotation: h * 6.28, from, to, bankY: true });
      }
    }
  }
  out.bankTrees = out.trees.length;
  void sstep;
  return out;
}

