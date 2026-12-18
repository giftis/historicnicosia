// The covered market on the Long Market (round 8): many overlapping, sagging reed mats at different heights on crooked poles and cross-beams,
// spanning the street between the houses on both sides (light slips through the gaps), and low counters with baskets, jars, cloth rolls and sacks.
// Kinneir 1814: the bazaar was roofed with reeds and mats. The detail is illustrative.
import { hash } from './period.js?v=2612180955';

const MATS = [[0.16, 0.11, 0.06], [0.13, 0.095, 0.05], [0.20, 0.14, 0.07], [0.10, 0.075, 0.04], [0.15, 0.11, 0.055], [0.085, 0.065, 0.035]]; // round 13: dark brown reed, not pale sheets (drawing of 1881, photograph of 1927)
const GOODS = [[0.78, 0.46, 0.16], [0.72, 0.60, 0.30], [0.50, 0.58, 0.28], [0.62, 0.20, 0.16], [0.85, 0.80, 0.66], [0.36, 0.40, 0.55], [0.55, 0.30, 0.45]];
const CLOTH = [[0.19, 0.145, 0.08], [0.15, 0.12, 0.075], [0.21, 0.17, 0.10], [0.17, 0.15, 0.115], [0.13, 0.105, 0.07], [0.20, 0.155, 0.095]]; // round 13: faded ochre and brown only, each cloth one colour (no red, green, blue or white next to each other);

// path: [[x, north]] along the street; o: { bdPole, bdAwn, bdStall, bdGood, f, t, col(r,g,b) -> Color }
export function buildBazaar(path, o) {
  const col = o.col, f = o.f, t = o.t, bdG = o.bdMat || o.bdGood || o.bdStall;
  let n = 0, stalls = 0, mats = 0, carry = 0; const step = 3.6;
  const W = (x, y, nor) => [x, y, -nor]; // (x, height, north) -> world
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const quad = (bd, a, b, c, d, hint, c0) => bd.face([a, b, c, d], hint, null, c0, f, t);
  // a prism / cylinder between two points (seg sides), optional caps and taper
  function tube(bd, A, B, r0, r1, seg, c0, caps) {
    const ax = norm(sub(B, A)), ref = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = norm(cross(ax, ref)), v = cross(ax, u);
    const ringA = [], ringB = [], nr = [];
    for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2 + 0.4, d = add(add([0, 0, 0], u, Math.cos(a)), v, Math.sin(a)); nr.push(d); ringA.push(add(A, d, r0)); ringB.push(add(B, d, r1)); }
    for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; quad(bd, ringA[i], ringA[j], ringB[j], ringB[i], add(nr[i], nr[j]), c0); }
    if (caps) { bd.face(ringB.slice(), ax, null, c0, f, t); bd.face(ringA.slice().reverse(), [-ax[0], -ax[1], -ax[2]], null, c0, f, t); }
  }
  // surface of revolution about a vertical axis (jars, baskets): prof = [[r, y], ...] bottom to top
  function lathe(bd, x, nor, prof, seg, c0) {
    for (let k = 0; k + 1 < prof.length; k++) for (let i = 0; i < seg; i++) {
      const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
      const p = (r, y, a) => W(x + Math.cos(a) * r, y, nor + Math.sin(a) * r);
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1];
      quad(bd, p(r0, y0, a0), p(r0, y0, a1), p(r1, y1, a1), p(r1, y1, a0), [Math.cos((a0 + a1) / 2), (r0 - r1) / Math.max(0.05, y1 - y0) * 0.5, -Math.sin((a0 + a1) / 2)], c0);
    }
    const top = prof[prof.length - 1], ring = []; for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; ring.push(W(x + Math.cos(a) * top[0], top[1], nor + Math.sin(a) * top[0])); }
    bd.face(ring.reverse(), [0, 1, 0], null, c0.clone().multiplyScalar(0.8), f, t);
  }
  function box(bd, cx, cy, tx, ty, L, Wd, h0, h1, c0, c1) { // oriented box centred on (cx,cy) in (x,north), length L along (tx,ty)
    const nx = -ty, ny = tx, P = (a, b, h) => W(cx + tx * a + nx * b, h, cy + ty * a + ny * b);
    const A = [[-L / 2, -Wd / 2], [L / 2, -Wd / 2], [L / 2, Wd / 2], [-L / 2, Wd / 2]];
    for (let i = 0; i < 4; i++) { const a = A[i], b = A[(i + 1) % 4], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], hn = W(tx * m[0] + nx * m[1], 0, ty * m[0] + ny * m[1]); quad(bd, P(a[0], a[1], h0), P(b[0], b[1], h0), P(b[0], b[1], h1), P(a[0], a[1], h1), hn, c0); }
    bd.face([P(A[0][0], A[0][1], h1), P(A[1][0], A[1][1], h1), P(A[2][0], A[2][1], h1), P(A[3][0], A[3][1], h1)], [0, 1, 0], null, c1 || c0, f, t);
  }

  for (let i = 0; i < path.length - 1; i++) {
    const p = path[i], q = path[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.5) continue;
    const tx = (q[0] - p[0]) / L, ty = (q[1] - p[1]) / L, nx = -ty, ny = tx;
    let d = carry, dEnd = carry;
    for (; d < L; d += step, dEnd = d) {
      const k = n++, x0 = p[0] + tx * d, y0 = p[1] + ty * d;
      const w = 2.5 + 0.35 * hash(k, 1.1); // the mats reach over the street and lap onto the house walls
      const wood = col(0.34, 0.25, 0.17), wood2 = col(0.28, 0.21, 0.15);
      // thin crooked poles (kinked, leaning along and across the street) and a thin cross-pole carrying the mats; light timber, no thick beams
      const pt = [];
      for (const s of [-1, 1]) {
        const jx = (hash(k, s * 3 + 5) - 0.5) * 0.35, base = [x0 + nx * (w * 0.78 * s) + tx * jx, y0 + ny * (w * 0.78 * s) + ty * jx];
        const top = [base[0] + nx * (hash(k, s + 8) - 0.5) * 0.45 * s + tx * (hash(k, s + 9) - 0.5) * 0.4, base[1] + ny * (hash(k, s + 8) - 0.5) * 0.45 * s + ty * (hash(k, s + 9) - 0.5) * 0.4];
        const ph = 2.9 + 0.6 * hash(k, s + 6), mid = [(base[0] + top[0]) / 2 + (hash(k, s + 4) - 0.5) * 0.18, (base[1] + top[1]) / 2 + (hash(k, s + 3) - 0.5) * 0.18];
        const wp = col(0.36 + 0.08 * hash(k, s), 0.26 + 0.05 * hash(k, s + 1), 0.17);
        tube(o.bdWood || o.bdPole, W(base[0], 0, base[1]), W(mid[0], ph * 0.55, mid[1]), 0.05, 0.04, 4, wp, false); tube(o.bdWood || o.bdPole, W(mid[0], ph * 0.55, mid[1]), W(top[0], ph, top[1]), 0.04, 0.032, 4, wp, false); pt.push(W(top[0], ph, top[1]));
      }
      if (hash(k, 2.9) < 0.85) { const a = add(pt[0], [0, 0.04 + 0.1 * hash(k, 1.3), 0]), b = add(pt[1], [0, -0.05 + 0.12 * hash(k, 1.4), 0]); const mid = add(add(a, b, 0.5), [0, -0.1 - 0.12 * hash(k, 1.5), 0]); tube(o.bdWood || o.bdPole, a, mid, 0.03, 0.028, 4, col(0.32, 0.23, 0.15), false); tube(o.bdWood || o.bdPole, mid, b, 0.028, 0.03, 4, col(0.32, 0.23, 0.15), false); }
      // round 13: a wooden frame across the lane (cross-slats and three rafters along it) and vine leaves lying on it, so that the light falls through in dapples
      if (pt.length === 2) {
        const bdw = o.bdWood || o.bdPole, hm = (pt[0][1] + pt[1][1]) / 2, wr = col(0.30, 0.22, 0.14);
        for (const u of [-0.62, 0, 0.62]) { const A = [pt[0][0] + (pt[1][0] - pt[0][0]) * (0.5 + u * 0.5), hm + 0.04, pt[0][2] + (pt[1][2] - pt[0][2]) * (0.5 + u * 0.5)]; tube(bdw, A, add(A, [tx, 0, -ty], step), 0.045, 0.04, 4, wr, false); }
        for (let j = 1; j <= 3; j++) { const s = step * j / 4; tube(bdw, add(pt[0], [tx, 0, -ty], s), add(pt[1], [tx, 0, -ty], s), 0.035, 0.035, 4, wr, false); }
        if (false) for (let v = 0; v < 16; v++) { // vine leaves on top and a few trailing down
          const vu = (hash(k * 9 + v, 42.1) - 0.5) * 1.8 * w, vs = hash(k * 9 + v, 43.1) * step, vh = hm + 0.12 + 0.12 * hash(k * 9 + v, 44.1), gc2 = col(0.035 + 0.04 * hash(k + v, 45.1), 0.09 + 0.07 * hash(k + v, 46.1), 0.02);
          const cx0 = x0 + tx * vs + nx * vu, cy0 = y0 + ty * vs + ny * vu, r = 0.25 + 0.2 * hash(k * 9 + v, 47.1);
          const lf = [W(cx0 - r, vh, cy0 - r * 0.8), W(cx0 + r, vh, cy0 - r * 0.8), W(cx0 + r, vh, cy0 + r * 0.8), W(cx0 - r, vh, cy0 + r * 0.8)];
          bdG.face(lf, [0, 1, 0], null, gc2, f, t); bdG.face(lf.slice().reverse(), [0, -1, 0], null, gc2.clone().multiplyScalar(0.7), f, t);
          if (v % 6 === 0) { const tr = [W(cx0, vh, cy0), W(cx0 + 0.35, vh, cy0), W(cx0 + 0.25, vh - 0.5, cy0 + 0.1), W(cx0 - 0.05, vh - 0.45, cy0)]; bdG.face(tr, [0, 0, 1], null, gc2, f, t); bdG.face(tr.slice().reverse(), [0, 0, -1], null, gc2.clone().multiplyScalar(0.7), f, t); }
        }
      }
      // sagging mats and cloths: each its own height, sag, tilt, length and colour. A grid of small quads with a catenary sag across the street and a droop at the free end, ragged edges and holes, woven-fibre shader (uv = metres along, metres across)
      const nm = 3 + Math.floor(hash(k, 7.7) * 3);
      for (let m = 0; m < nm; m++) {
        const key = k * 17 + m, s0 = (hash(key, 1.2) - 0.35) * step * 1.1, len = 2.0 + 1.9 * hash(key, 2.2);
        const hEdge = 2.7 + 1.1 * hash(key, 3.3), sag = 0.45 + 0.7 * hash(key, 4.4), roll = (hash(key, 5.5) - 0.5) * 0.6, yaw = (hash(key, 6.6) - 0.5) * 0.5;
        const wm = w * (0.9 + 0.35 * hash(key, 8.8)), isCloth = hash(key, 13.1) < 0.28, cm = isCloth ? CLOTH[Math.floor(hash(key, 9.9) * CLOTH.length)] : MATS[Math.floor(hash(key, 9.9) * MATS.length)];
        const NU = 8, NV = 3, bdm = o.bdMat || o.bdAwn;
        const grid = [];
        for (let a = 0; a <= NU; a++) { grid.push([]); for (let b = 0; b <= NV; b++) {
          const u = -wm + 2 * wm * a / NU, v = len * b / NV;
          const rag = (a === 0 || a === NU || b === NV) ? (hash(key * 5 + a * 3 + b, 3.7) - 0.5) * 0.35 : 0;
          const ss = s0 + v + u * yaw + rag * (b === NV ? 1 : 0.3), uu = u + rag * (a === 0 ? -1 : a === NU ? 1 : 0.2);
          const h = hEdge - sag * (1 - (u / wm) * (u / wm)) + roll * u / wm - 0.28 * (v / len) * (v / len) + 0.05 * Math.sin(a * 2.3 + m + b);
          grid[a].push(W(x0 + tx * ss + nx * uu, h, y0 + ty * ss + ny * uu));
        } }
        const cc = col(cm[0] * (0.92 + 0.16 * hash(key, 3.1)), cm[1] * (0.92 + 0.16 * hash(key, 3.2)), cm[2] * (0.92 + 0.16 * hash(key, 3.3)));
        for (let a = 0; a < NU; a++) for (let b = 0; b < NV; b++) {
          if (hash(key * 13 + a * 5 + b, 4.4) < (b === NV - 1 ? 0.25 : 0.14) || (a % 4 === 2 && hash(key * 3 + b, 8.1) < 0.3)) continue; // ragged end and the odd hole: light falls through
          const q4 = [grid[a][b], grid[a + 1][b], grid[a + 1][b + 1], grid[a][b + 1]], un = norm(cross(sub(q4[1], q4[0]), sub(q4[3], q4[0]))), hint = un[1] < 0 ? [-un[0], -un[1], -un[2]] : un;
          const uvs = [[len * b / NV, 2 * wm * a / NU], [len * b / NV, 2 * wm * (a + 1) / NU], [len * (b + 1) / NV, 2 * wm * (a + 1) / NU], [len * (b + 1) / NV, 2 * wm * a / NU]];
          const kk = 0.86 + 0.24 * hash(key * 7 + a * 3 + b, 5.5);
          bdm.face(q4, hint, uvs, cc.clone().multiplyScalar(kk), f, t);
        }
        mats++;
      }
      // a few cloths hung from wall to wall over the street, well above the mats: a long sag, striped colours, lashed at the corners
      if (hash(k, 15.5) < 0.30) {
        const hs = 4.5 + 0.9 * hash(k, 16.5), sg = 0.7 + 0.5 * hash(k, 17.5), cl = CLOTH[Math.floor(hash(k, 18.5) * CLOTH.length)], cl2 = CLOTH[(Math.floor(hash(k, 19.5) * CLOTH.length) + 2) % CLOTH.length];
        const ww = w * 1.08, ln = 1.1 + 1.0 * hash(k, 20.5), NU = 10, bdm = o.bdMat || o.bdAwn, sl = (hash(k, 21.5) - 0.5) * 1.6;
        for (let a = 0; a < NU; a++) {
          const u0 = -ww + 2 * ww * a / NU, u1 = -ww + 2 * ww * (a + 1) / NU, hh = (u) => hs - sg * (1 - (u / ww) * (u / ww));
          const P = (u, s) => W(x0 + tx * (s + 0.4 * u / ww * sl) + nx * u, hh(u) - 0.35 * (s / ln) * (s / ln) * 0 + 0.04 * Math.sin(u * 4 + s), y0 + ty * (s + 0.4 * u / ww * sl) + ny * u);
          const q4 = [P(u0, 0), P(u1, 0), P(u1, ln), P(u0, ln)], cc2 = cl, kk = 0.9 + 0.2 * hash(k * 9 + a, 22.5);
          const uvs = [[0, 2 * ww * a / NU], [0, 2 * ww * (a + 1) / NU], [ln, 2 * ww * (a + 1) / NU], [ln, 2 * ww * a / NU]];
          bdm.face(q4, [0, 1, 0.0001], uvs, col(cc2[0] * kk, cc2[1] * kk, cc2[2] * kk), f, t);
        }
        mats++;
      }
      // low counters against the house fronts, with goods: baskets, jars, cloth rolls, sacks
      for (const s of [-1, 1]) {
        if (hash(k, 9 + s) > 0.72) continue;
        const kind = Math.floor(hash(k, 31 + s) * 4), off = (w * 0.62 + 0.25) * s, cx = x0 + tx * 1.4 + nx * off, cy = y0 + ty * 1.4 + ny * off, Ls = 1.7 + 0.5 * hash(k, 12 + s);
        const planks = col(0.42, 0.30, 0.19), top = col(0.50, 0.38, 0.25);
        box(o.bdWood || o.bdStall, cx, cy, tx, ty, Ls, 0.62, 0.0, 0.7, planks, top);
        const g = GOODS[Math.floor(hash(k, 20 + s) * GOODS.length)], gc = col(g[0], g[1], g[2]), wick = col(0.62, 0.50, 0.30);
        for (let j = 0; j < 4; j++) {
          const a = -Ls / 2 + 0.3 + j * (Ls - 0.6) / 3, gx = cx + tx * a, gy = cy + ty * a, r = hash(k * 5 + j, 2.2);
          if (kind === 0) { lathe(bdG, gx, gy, [[0.17, 0.7], [0.22, 0.74], [0.24, 0.9], [0.21, 0.96]], 7, wick); lathe(bdG, gx, gy, [[0.2, 0.95], [0.2, 0.99]], 7, col(g[0] * (0.8 + 0.4 * r), g[1] * (0.8 + 0.4 * r), g[2])); } // wicker baskets of fruit and grain
          else if (kind === 1) lathe(bdG, gx, gy, [[0.001, 0.7], [0.16, 0.72], [0.23, 0.92], [0.19, 1.1], [0.1, 1.22], [0.12, 1.3]], 8, col(0.55 + 0.2 * r, 0.34 + 0.1 * r, 0.22)); // jars
          else if (kind === 2) { const cc = CLOTH[Math.floor(hash(k * 3 + j, 4.1) * CLOTH.length)]; tube(bdG, W(gx - nx * 0.28, 0.82, gy - ny * 0.28 + 0), W(gx + nx * 0.28, 0.82, gy + ny * 0.28), 0.11, 0.11, 6, col(cc[0], cc[1], cc[2]), true); if (j % 2 === 0) tube(bdG, W(gx - nx * 0.25 + tx * 0.1, 0.99, gy - ny * 0.25), W(gx + nx * 0.25 + tx * 0.1, 0.99, gy + ny * 0.25), 0.09, 0.09, 6, col(CLOTH[(j + 2) % 6][0], CLOTH[(j + 2) % 6][1], CLOTH[(j + 2) % 6][2]), true); } // rolled cloth
          else lathe(bdG, gx + nx * 0.05, gy + ny * 0.05, [[0.2, 0.7], [0.2, 0.74], [0.23, 0.9], [0.12, 1.0], [0.04, 1.06]], 6, col(0.50 + 0.15 * r, 0.44 + 0.1 * r, 0.32)); // heaped produce
        }
        for (let j = 0; j < 2; j++) { // sacks on the ground beside the counter, tied at the neck
          const sx = cx + tx * (Ls / 2 + 0.35 + 0.35 * j) + nx * 0.15 * s, sy = cy + ty * (Ls / 2 + 0.35 + 0.35 * j) + ny * 0.15 * s;
          lathe(bdG, sx, sy, [[0.16, 0], [0.28, 0.12], [0.27, 0.4], [0.18, 0.58], [0.07, 0.66], [0.1, 0.72]], 6, col(0.62, 0.55, 0.40));
        }
        stalls++;
      }
    }
    carry = dEnd - L;
  }
  return { bays: n, stalls, mats };
}
