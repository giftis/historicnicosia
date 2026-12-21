// One 2D scatter mask for ALL scattered objects (round 6). Built once at load from the ground model (river bed, ditch, rampart, by state) plus
// roads and building footprints. check() returns the year window in which a tree / shrub may stand at (x, north), or null.
import { T_VENICE, hash, vn1 } from './fields.js?v=2612211922';

export const F = { BEDA: 1, BEDB: 2, MOAT: 4, RAMP: 8, ROAD: 16, BLDG: 32 };

export function buildScatter(W, circles, roadList) {
  const CELL = 4, HALF = 1850, N = Math.ceil(2 * HALF / CELL);
  const fl = new Uint8Array(N * N), bFrom = new Int16Array(N * N).fill(32000);
  const ci = (v) => Math.floor((v + HALF) / CELL);
  const o = W.res();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * CELL - HALF, y = (j + 0.5) * CELL - HALF; let f = 0;
    W.sample(x, y, 0, o); if (o.carve > 0.45 || o.bed > 0.05) f |= F.BEDA;
    W.sample(x, y, 1, o); if (o.carve > 0.45 || o.bed > 0.05) f |= F.BEDB; if (o.moat > 0.05) f |= F.MOAT; if (o.ramp > 0.05) f |= F.RAMP;
    fl[j * N + i] = f;
  }
  { // grow the bed flags by one cell so rows of trees end at the bank, not in it
    const cp = fl.slice();
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { let f = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) f |= cp[(j + dj) * N + i + di] & (F.BEDA | F.BEDB | F.RAMP); fl[j * N + i] |= f; }
  }
  const stamp = (x, y, r, bit, from) => {
    for (let j = Math.max(0, ci(y - r)); j <= Math.min(N - 1, ci(y + r)); j++) for (let i = Math.max(0, ci(x - r)); i <= Math.min(N - 1, ci(x + r)); i++) {
      if (Math.hypot((i + 0.5) * CELL - HALF - x, (j + 0.5) * CELL - HALF - y) > r + 1.4) continue;
      fl[j * N + i] |= bit; if (from != null && from < bFrom[j * N + i]) bFrom[j * N + i] = from;
    }
  };
  for (const [x, y, r, f] of circles) stamp(x, y, r, F.BLDG, f);
  for (const [pts, w] of roadList) for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), k = Math.max(1, Math.ceil(l / 2)); for (let s = 0; s <= k; s++) stamp(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * s / k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s / k, w / 2 + 0.8, F.ROAD, null); }
  const at = (x, y) => { const i = ci(x), j = ci(y); return i < 0 || j < 0 || i >= N || j >= N ? 0 : fl[j * N + i]; };
  const S = { flags: at, N, stats: { bedCells: 0 } };
  for (let k = 0; k < fl.length; k++) if (fl[k] & (F.BEDA | F.BEDB)) S.stats.bedCells++;
  // year window [a, b) in which something wanted for [a, b) may stand at (x, y); null = never
  S.check = (x, y, a, b, moatOK, bedOK) => {
    const f = at(x, y); if (!f) return [a, b];
    if (f & (F.ROAD | F.RAMP)) return null;
    let lo = a, hi = b;
    if (!bedOK && (f & F.BEDA)) lo = Math.max(lo, T_VENICE);
    if (!bedOK && (f & F.BEDB)) hi = Math.min(hi, T_VENICE);
    if (f & F.MOAT) { if (!moatOK) hi = Math.min(hi, T_VENICE); else if (lo < T_VENICE) hi = Math.min(hi, T_VENICE); else lo = Math.max(lo, 1878); }
    if (f & F.BLDG) { const i = ci(x), j = ci(y), bf = bFrom[j * N + i]; if (bf <= lo) return null; hi = Math.min(hi, bf); }
    return hi > lo ? [lo, hi] : null;
  };
  const tmp = W.res();
  S.heightAt = (x, y, a) => { if (x * x + y * y > 3010000) { const q = W.hill ? W.hill(x, y) : null; return q == null ? 0 : q; } /* beyond the detailed ground lies the flat plain */ if (W.square && a >= W.square.f) { const q = W.square.y(x, y); if (q != null) return q; } /* round 35 */ const h = W.sample(x, y, a >= T_VENICE ? 1 : 0, tmp, a).h; if (h < -1 && a >= 1969 && W.fillY) { const q = W.fillY(x, y); if (q != null) return Math.max(h, q); } return h; }; /* round 32: from 1969 the ditch is filled (gardens, car parks): people and things stand on the fill, not under it */
  // reeds, scrub and denser trees along the banks of the Pedieos only. cb(x, north, type, from, to, size): type 0 tree, 3 shrub, 4 reed
  S.bankPoints = (rnd, cb) => {
    for (const R of W.runs) {
      const win = R.st === 0 ? [-9999, T_VENICE] : [T_VENICE, 9999], n = R.pts.length;
      for (let i = 1; i < n - 1; i += 1) {
        const p = R.pts[i], q = R.pts[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / L, ty = (q[1] - p[1]) / L, s = R.s[i];
        const wb = R.wBed(s), hw = wb / 2, m = R.mer(s), ww = wb / 3;
        const at2 = (lat) => [p[0] - ty * lat, p[1] + tx * lat];
        const patchy = vn1(s / 45, R.seed + 2);
        if (!R.big) { if (rnd() < 0.5) { const side = rnd() < 0.5 ? -1 : 1, d = hw + 2 + rnd() * 5, c = at2(side * d); cb(c[0], c[1], 3, win[0], win[1], 0.6 + rnd() * 0.5); } continue; }
        for (const side of [-1, 1]) {
          if (patchy > 0.38 && rnd() < 0.7) { const d = hw * 0.86 + rnd() * 5, c = at2(side * d); cb(c[0], c[1], 4, win[0], win[1], 0.8 + rnd() * 0.5, true); if (rnd() < 0.6) { const c2 = at2(side * (d + 1.5 + rnd() * 3)); cb(c2[0], c2[1], 4, win[0], win[1], 0.7 + rnd() * 0.5, true); } }
          if (rnd() < 0.55) { const d = hw + 2 + rnd() * 12, c = at2(side * d); cb(c[0], c[1], 3, win[0], win[1], 0.6 + rnd() * 0.6); }
          if (i % 2 === 0 && rnd() < 0.7 * (0.4 + patchy)) { const d = hw + 5 + rnd() * 24, c = at2(side * d); cb(c[0], c[1], 0, win[0], win[1], 0.8 + rnd() * 0.35); }
        }
        if (patchy > 0.55 && rnd() < 0.18) { const side = rnd() < 0.5 ? -1 : 1, c = at2(m + side * (ww / 2 + 1 + rnd() * 2.5)); cb(c[0], c[1], 4, win[0], win[1], 0.7 + rnd() * 0.4, true); } // reeds at the water's edge
      }
    }
  };
  void hash;
  return S;
}

