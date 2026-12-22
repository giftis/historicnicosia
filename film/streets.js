// Unpaved earth streets (round 7): a narrow, slightly uneven ribbon, worn lighter in the middle, with soft edges that fade into the plots.
// uv = (distance along, lateral -1..1); the material (EARTHROAD define in city.js) turns |lateral| into alpha and a worn centre.
import * as THREE from 'three';
import { hash } from './period.js?v=2612221556';

function stations(pts) {
  const nl = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  return pts.map((p, i) => {
    if (i === 0) return nl(p, pts[1]);
    if (i === pts.length - 1) return nl(pts[i - 1], p);
    const n1 = nl(pts[i - 1], p), n2 = nl(p, pts[i + 1]), m = [n1[0] + n2[0], n1[1] + n2[1]], l2 = m[0] * m[0] + m[1] * m[1];
    if (l2 < 0.3) return n1; let k = 2 / l2; if (k * Math.sqrt(l2) > 1.6) k = 1.6 / Math.sqrt(l2); return [m[0] * k, m[1] * k];
  });
}

const LAT = [-1, -0.5, 0.5, 1];
// bd: Builder (indexed), pts: [[x, north], ...], w: nominal width (m), c: base colour, y: height
export function earthRibbon(bd, pts, w, f, t, c, y, seed, soft) {
  if (pts.length < 2) return;
  // soft [start, end]: a track that leads to no other one thins out over its last metres, it is not cut off square
  const fade = new Map(); if (soft && (soft[0] || soft[1])) { const P = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = (soft[0] && i === 1) || (soft[1] && i === pts.length - 1) || l > 12 ? Math.max(1, Math.ceil(l / 1.5)) : 1; for (let k = 1; k <= n; k++) P.push(k === n ? b : [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } const run = (Q) => { let s = 0; for (let i = 0; i < Q.length && s < 9; i++) { if (i) s += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); const u = Math.min(1, s / 9); fade.set(Q[i], Math.min(fade.get(Q[i]) == null ? 1 : fade.get(Q[i]), 0.04 + 0.96 * Math.sqrt(1 - (1 - u) * (1 - u)))); } }; if (soft[0]) run(P); if (soft[1]) run(P.slice().reverse()); pts = P; }
  const st = stations(pts), up = [0, 1, 0], mid = c.clone().multiplyScalar(1.12), edge = c.clone().multiplyScalar(0.9);
  const rows = []; let u = 0;
  for (let i = 0; i < pts.length; i++) {
    if (i > 0) u += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const p = pts[i], a = st[i], wob = 1 + 0.16 * (hash(seed + i * 0.37, 2.2) - 0.5) * 2, ofs = 0.25 * (hash(seed + i * 0.21, 8.1) - 0.5);
    const row = LAT.map((l, k) => {
      const fd = fade.get(p) == null ? 1 : fade.get(p), s = (l * w * 0.5 * wob + ofs) * fd, col = k === 0 || k === 3 ? edge : mid;
      return bd.v(p[0] + a[0] * s, y, -(p[1] + a[1] * s), up, u, l, col, f, t);
    });
    rows.push(row);
  }
  for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < 3; k++) {
    const A0 = rows[i][k], B0 = rows[i + 1][k], B1 = rows[i + 1][k + 1], A1 = rows[i][k + 1];
    bd.idx.push(A0, B0, B1, A0, B1, A1);
  }
}

// split a polyline into runs by a predicate on the midpoint of each segment (true = keep)
export function splitRuns(pts, keep) {
  const runs = []; let cur = null;
  for (let i = 0; i < pts.length - 1; i++) {
    const ok = keep((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    if (ok) { if (!cur) { cur = [pts[i]]; } cur.push(pts[i + 1]); } else if (cur) { runs.push(cur); cur = null; }
  }
  if (cur) runs.push(cur);
  return runs;
}
export const _THREE = THREE;
