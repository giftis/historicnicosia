// The ditch silting up (round 7): Pococke 1738 ("no fossee"), Leake 1800 (filled up), Clarke 1801 (dry or swamp), Kinneir 1814 (dry, shallow, yielding corn).
// Overlay patches on the ditch floor: from 1700 a low silt fill in patches, from 1800 a higher fill with crop strips. The terrain itself stays 6 m deep
// (1570 to 1700 the ditch is deep and clear). Built into four Builders (grass-coloured and earth-coloured, early and late) that use instant materials.
import * as THREE from 'three';
import { hash } from './period.js?v=2612230908';

const vn1 = (t, seed) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return hash(i, seed) * (1 - u) + hash(i + 1, seed) * u; };
const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const T_SILT = 1700, T_SHALLOW = 1800, T_PARK = 1969; // the crop strips end in 1969, when the municipal gardens are laid out in the ditch (the year of the event; for the rest of the ditch an estimate): today it holds lawns, sports grounds and car parks (OpenStreetMap)

export function buildMoatFill(W, bd, pieces, opts = {}) {
  const o = W.res(), up = [0, 1, 0], NB = 4, ST = []; let nq = 0;
  W.fillY = (x, y) => { let best = null, bd2 = 3.5; for (const s of ST) { const dx = x - s.x, dy = y - s.y, v = dx * s.nx + dy * s.ny; if (v < s.u0 || v > s.u1) continue; const u = Math.abs(dx * s.ny - dy * s.nx); if (u < bd2) { bd2 = u; best = s.h; } } return best; }; // height of the fill in the ditch today, or null
  const cols = { g: new THREE.Color(0.92, 1.0, 0.86), g2: new THREE.Color(0.8, 0.9, 0.7), p: new THREE.Color(0.86, 0.97, 0.76), e: new THREE.Color(1.0, 0.95, 0.74), e2: new THREE.Color(0.94, 0.9, 0.68) };
  pieces.forEach((pc, pi) => {
    if (pc.length < 2) return;
    // stations every ~5 m with outward normal
    const pts = []; let s = 0;
    for (let i = 0; i < pc.length - 1; i++) {
      const a = pc[i], b = pc[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue;
      let nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (W.inWall(mx + nx * 3, my + ny * 3)) { nx = -nx; ny = -ny; }
      const n = Math.max(1, Math.round(L / 5));
      for (let k = 0; k < n; k++) { pts.push({ x: a[0] + (b[0] - a[0]) * k / n, y: a[1] + (b[1] - a[1]) * k / n, nx, ny, s: s + L * k / n }); }
      s += L;
    }
    if (pts.length < 3) return;
    const seed = pi * 3.7 + 1.3;
    for (const layer of [0, 1, 2]) { // 0: 1700 to 1800, low silt; 1: from 1800, higher with crop strips; 2 (round 11): 1567 to 1570, the shallow, unfinished Venetian ditch
      const F = layer === 2 ? 3.7 : layer ? 4.1 : 2.5, f = layer === 2 ? (opts.f0 || 1567) : layer ? T_SHALLOW : T_SILT, t = layer === 2 ? 1570.55 : layer ? 9999 : T_SHALLOW;
      const rows = pts.map((p) => {
        const w = layer === 2 ? sst(0.06, 0.16, vn1(p.s / 70, seed + 23)) : sst(layer ? 0.30 : 0.42, layer ? 0.44 : 0.56, vn1(p.s / 55, seed + layer * 11));
        if (w < 0.03) return null;
        const yF = -W.D_MOAT + F * w, u0 = W.TOE - 1.4; let u1 = u0 + 6;
        for (let u = u0 + 4; u < 46; u += 1.5) { W.sample(p.x + p.nx * u, p.y + p.ny * u, 1, o); u1 = u; if (o.h > yF + 0.2 || o.sd < 0) break; } if (o.sd >= 0) u1 += 2.5; // the fill runs into the bank on both sides, so its edge is where it meets the ground
        const r = []; for (let k = 0; k <= NB; k++) { const u = u0 + (u1 - u0) * k / NB; r.push([p.x + p.nx * u, p.y + p.ny * u]); }
        if (layer === 1) ST.push({ x: p.x, y: p.y, nx: p.nx, ny: p.ny, u0, u1, h: yF + 0.04 });
        return { r, y: yF + 0.04 };
      });
      for (let i = 0; i < rows.length - 1; i++) {
        const A = rows[i], B = rows[i + 1]; if (!A || !B) continue;
        for (let k = 0; k < NB; k++) {
          const crop = layer === 1 && (k % 2 === 0 || hash(pi, k + 5) < 0.3), col = crop ? (k % 4 === 0 ? cols.g : cols.g2) : (k % 3 === 0 ? cols.e : cols.e2);
          const bb = layer === 2 ? bd.A_E : layer === 1 ? bd.B_G : bd.A_G; // strips of corn and stubble (Kinneir 1814), not bare red earth
          const q = [[A.r[k], A.y], [B.r[k], B.y], [B.r[k + 1], B.y], [A.r[k + 1], A.y]].map(([p, y]) => [p[0], y, -p[1]]);
          const m = [(A.r[k][0] + B.r[k + 1][0]) / 2, (A.r[k][1] + B.r[k + 1][1]) / 2], tq = layer === 1 && W.square && W.square.inPark(m[0], m[1]) ? W.square.f : t; // round 35: dug out again for the new square
          if (layer === 1) { bb.face(q, up, null, col, f, T_PARK); bd.B_G.face(q, up, null, k % 2 ? cols.g : cols.p, T_PARK, tq); } else bb.face(q, up, null, col, f, t);
          nq++;
        }
      }
    }
  });
  return { quads: nq };
}
