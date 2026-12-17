// ledra.js (round 61): the houses of ancient Ledra on the hill of Ayios Georgios. Before, they were plain boxes.
// Recorded (excavations since 1996): houses in blocks, streets, yards with workshops and ovens. How a single house looked is a reconstruction after the usual house of
// ancient Cyprus: a footing of field stones, mud-brick walls, a flat roof of beams, reeds and earth, one door to the yard, small windows high up.
export function ledraBuilder({ B, C, addBox, tint, hash2, revolve, setHeight, rings }) {
  const WALL = ['#cfd6e0', '#e9eef6', '#bcc2ca', '#dcdcd8', '#f7faff', '#d8d2c6'], REED = C('#7d725c'), EARTH = ['#c4bda9', '#b3ac9a', '#d2cab6'], DARK = C('#1d1712'), WOODC = ['#7a5c3e', '#6b4f34', '#84684a'], FOOT = C('#cfc5ae'), CLAY = C('#b0683f');
  const inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  return function house(o, h, f, t, k) {
    const all = rings(), h1 = (n) => hash2(k * 1.31 + n * 7.7, n * 3.1 + 0.5);
    // the front: a side with open ground or a street before it, the longest first
    const S = [[o.vx, o.vn, o.W, o.ux, o.un, o.L], [-o.vx, -o.vn, o.W, o.ux, o.un, o.L], [o.ux, o.un, o.L, o.vx, o.vn, o.W], [-o.ux, -o.un, o.L, o.vx, o.vn, o.W]].map((s) => {
      const open = [-0.3, 0, 0.3].every((m) => { const p = [o.cx + s[0] * (s[2] / 2 + 1.1) + s[3] * s[5] * m, o.cn + s[1] * (s[2] / 2 + 1.1) + s[4] * s[5] * m]; return !all.some((b) => b.f < t && b.t > f && Math.abs(b.r[0][0] - p[0]) < 16 && Math.abs(b.r[0][1] - p[1]) < 16 && inside(p, b.r)); });
      return { s, open, v: (open ? 100 : 0) + s[5] + hash2(s[0] * 9 + k, s[1] * 9) * 3 }; }).sort((a, b) => b.v - a.v)[0].s;
    const [nx, nn, D, ux, un, L] = S, fr = { p: (a, b, y) => [o.cx + ux * a + nx * b, y, -(o.cn + un * a + nn * b)], nrm: (a, b) => [ux * a + nx * b, 0, -(un * a + nn * b)] };
    const x = L / 2, z = D / 2, c = tint(C(WALL[Math.floor(h1(1) * WALL.length)]), h1(2), 0.14), roof = tint(C(EARTH[Math.floor(h1(3) * 3)]), h1(4), 0.16), wd = tint(C(WOODC[Math.floor(h1(5) * 3)]), h1(6), 0.2), kind = D < 4.6 || h1(7) < 0.16 ? 2 : h1(7) < 0.42 ? 1 : 0, m = h1(8) < 0.5 ? -1 : 1;
    setHeight(h + 0.5);
    const wall = (a0, a1, b0, b1, y) => { addBox(B.wallMu, fr, a0, a1, b0, b1, 0, y, c, f, t, 1); addBox(B.wallS, fr, a0 - 0.05, a1 + 0.05, b0 - 0.05, b1 + 0.05, 0, 0.42, FOOT, f, t, 1); };
    const roofOn = (a0, a1, b0, b1, y) => { addBox(B.roofF, fr, a0 - 0.2, a1 + 0.2, b0 - 0.2, b1 + 0.2, y, y + 0.1, REED, f, t); addBox(B.roofF, fr, a0 - 0.12, a1 + 0.12, b0 - 0.12, b1 + 0.12, y + 0.1, y + 0.3, roof, f, t); };
    const beams = (a0, a1, b, y) => { const n = Math.min(7, Math.max(2, Math.round((a1 - a0) / 0.95))); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n; addBox(B.wood, fr, a - 0.07, a + 0.07, b - 0.05, b + 0.3, y - 0.2, y - 0.06, wd, f, t); } };
    const hole = (a, b, w, y0, y1, leaf) => { addBox(B.wallL, fr, a - w / 2, a + w / 2, b - 0.03, b + 0.015, y0, y1, DARK, f, t); addBox(B.wood, fr, a - w / 2 - 0.16, a + w / 2 + 0.16, b - 0.05, b + 0.05, y1, y1 + 0.14, wd, f, t); if (leaf) addBox(B.wood, fr, a - w / 2, a - w / 2 + w * 0.72, b - 0.02, b + 0.05, y0 + 0.03, y1 - 0.03, wd, f, t); };
    const jar = (a, b, r, y = 0) => { const p = fr.p(a, b, 0); revolve(B.wallL, p[0], p[2], [[0.02, y], [r * 0.5, y + 0.02], [r, y + r * 1.1], [r * 0.45, y + r * 2], [r * 0.55, y + r * 2.25]], 8, CLAY, f, t); };
    if (kind === 2) { // one block: the street door is the house door
      wall(-x, x, -z, z, h); roofOn(-x, x, -z, z, h); beams(-x + 0.3, x - 0.3, z, h); hole(m * x * 0.3, z, 1, 0, 1.95, h1(9) < 0.6); hole(-m * x * 0.45, z, 0.5, 1.6, 2.1); if (h1(10) < 0.5) jar(m * x * 0.3 + 1.1, z + 0.35, 0.26); return;
    }
    const y1 = 1.35 + h1(11) * 0.4, b1 = -z + D * (0.52 + h1(12) * 0.12); // rooms at the back, yard in front
    wall(-x, x, -z, b1, h); roofOn(-x, x, -z, b1, h); beams(-x + 0.3, x - 0.3, b1, h); const dA = m * x * (0.1 + h1(13) * 0.25); hole(dA, b1, 0.95, 0, 1.95, h1(9) < 0.6); hole(dA - m * Math.min(1.9, x * 0.7), b1, 0.46, 1.6, 2.05);
    const g0 = kind === 1 ? -m * x * 0.3 : -m * x * 0.42, w = 0.34; let a0 = -x, a1 = x;
    if (kind === 1) { const s0 = m > 0 ? x - L * 0.36 : -x, s1 = m > 0 ? x : -x + L * 0.36, hl = h - 0.45; wall(s0, s1, b1, z, hl); roofOn(s0, s1, b1 + 0.22, z, hl); hole((s0 + s1) / 2, z, 0.46, 1.5, 1.95); if (m > 0) a1 = s0; else a0 = s1; }
    const gate = Math.max(a0 + 0.8, Math.min(a1 - 0.8, g0));
    addBox(B.wallMu, fr, a0, gate - 0.55, z - w, z, 0, y1, c, f, t, 1); addBox(B.wallMu, fr, gate + 0.55, a1, z - w, z, 0, y1, c, f, t, 1); // the yard wall with its gate
    if (a0 === -x) addBox(B.wallMu, fr, -x, -x + w, b1, z - w, 0, y1, c, f, t, 1); if (a1 === x) addBox(B.wallMu, fr, x - w, x, b1, z - w, 0, y1, c, f, t, 1);
    const yd = z - b1; if (yd > 1.6) { const e = gate > 0 ? a0 + 0.95 : a1 - 0.95, p = fr.p(e, z - 1, 0); if (h1(14) < 0.6) { revolve(B.wallMu, p[0], p[2], [[0.55, 0], [0.55, 0.35], [0.42, 0.72], [0.16, 0.92], [0.02, 0.95]], 10, c, f, t); } jar(e + (e < 0 ? 1 : -1), b1 + 0.45, 0.27); if (h1(15) < 0.6) jar(e + (e < 0 ? 0.4 : -0.4), b1 + 0.4, 0.2);
      if (kind === 0 && yd > 2 && h1(16) < 0.65) { const q0 = dA > 0 ? x - L * 0.38 : -x + 0.3, q1 = dA > 0 ? x - 0.3 : -x + L * 0.38, bq = b1 + Math.min(1.7, yd * 0.7); for (const a of [q0 + 0.1, q1 - 0.1]) addBox(B.wood, fr, a - 0.06, a + 0.06, bq - 0.12, bq, 0, 2.15, wd, f, t); addBox(B.roofF, fr, q0 - 0.1, q1 + 0.1, b1, bq + 0.15, 2.15, 2.3, REED, f, t); } } // a roof of branches over a corner of the yard
  };
}
