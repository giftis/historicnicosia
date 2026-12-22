// Round 32: the town hall of 2018 (Irwin Kritioti Architecture) as separate blocks gathered round a glass hall, instead of plain boxes.
// Plan: outlines of OpenStreetMap, checked against a recent aerial view (two open roof courts on the entry block, a long metal roof over the hall, a low canopy with four skylights, a square block with a court).
// Faces after the architects' own description: ceramic ribs with tall windows on the long south fronts, a glass hall with a woven timber lining, a walkway on top of the entry block. Heights and the exact rhythm of the windows are estimates.
const O = [140.8, -112.8], U = [0.964, -0.266];
export function buildTownHall(B, C, { addBox, hash2, frame }, f, t) {
  const fr = frame({ cx: O[0], cn: O[1], ux: U[0], un: U[1], vx: -U[1], vn: U[0] }), P = fr.p ? fr.p : (q, v, y) => [O[0] + U[0] * q - U[1] * v, y, -(O[1] + U[1] * q + U[0] * v)];
  const cream = C('#efe6d3'), rib = [C('#f6efdf'), C('#e9dcc2'), C('#dccbaa')], glass = C('#2c3942'), pane = C('#7f98a3'), steel = C('#d9dcdc'), metal = C('#a9b0b1'), timber = [C('#c79a62'), C('#b98850'), C('#d4ab76')], deck = C('#cdbb98'), roof = C('#d6d2c6');
  const box = (a0, a1, b0, b1, y0, y1, c, bd = B.wallL) => addBox(bd, fr, a0, a1, b0, b1, y0, y1, c, f, t, 1);
  function front(side, at, out, m0, m1, h, kind, key) { // one face: side 'a' runs along the long axis at v = at, 'b' across it at q = at
    const put = (s0, s1, d0, d1, y0, y1, c) => { const x = at + out * d0, y = at + out * d1, lo = Math.min(x, y), hi = Math.max(x, y); if (side === 'a') box(s0, s1, lo, hi, y0, y1, c); else box(lo, hi, s0, s1, y0, y1, c); };
    const L = m1 - m0, fl = Math.max(1, Math.round(h / 3.7)), fh = h / fl, n = Math.max(2, Math.round(L / 1.35)), w = L / n;
    for (let i = 0; i < n; i++) for (let k = 0; k < fl; k++) { if (kind === 'ribs' && hash2(key + i * 3.7, k + 1.3) < 0.36) continue; put(m0 + i * w + 0.2, m0 + (i + 1) * w - 0.2, 0.01, 0.05, k * fh + 0.45, (k + 1) * fh - 0.55, kind === 'ribs' ? glass : pane); } // tall windows
    for (let i = 0; i <= n; i++) put(m0 + i * w - (kind === 'ribs' ? 0.13 : 0.05), m0 + i * w + (kind === 'ribs' ? 0.13 : 0.05), 0, kind === 'ribs' ? 0.34 : 0.16, 0.3, h, kind === 'ribs' ? rib[Math.floor(hash2(key + i, 4.4) * 3)] : steel);
    for (let k = 1; k < fl; k++) put(m0, m1, 0, kind === 'ribs' ? 0.12 : 0.2, k * fh - 0.16, k * fh + 0.1, kind === 'ribs' ? cream : steel);
  }
  function block(q0, q1, v0, v1, h, key, court, skip = '') { // a block with a flat roof, a parapet and, where the aerial view shows one, an open court
    if (court) { const [c0, c1, d0, d1] = court; box(q0, q1, v0, d0, 0, h, cream); box(q0, q1, d1, v1, 0, h, cream); box(q0, c0, d0, d1, 0, h, cream); box(c1, q1, d0, d1, 0, h, cream); box(c0, c1, d0, d1, 0, 0.3, deck); } else box(q0, q1, v0, v1, 0, h, cream);
    const r = 0.35; for (const [a0, a1, b0, b1] of [[q0, q1, v0, v0 + r], [q0, q1, v1 - r, v1], [q0, q0 + r, v0, v1], [q1 - r, q1, v0, v1]]) box(a0, a1, b0, b1, h, h + 1, rib[0]);
    if (!/s/.test(skip)) front('a', v0, -1, q0, q1, h, 'ribs', key); if (!/n/.test(skip)) front('a', v1, 1, q0, q1, h, 'glass', key + 20); if (!/w/.test(skip)) front('b', q0, -1, v0, v1, h, 'ribs', key + 40); if (!/e/.test(skip)) front('b', q1, 1, v0, v1, h, 'ribs', key + 60);
  }
  block(0, 15.6, -27.4, 0, 14.4, 3, [3.4, 12.2, -11.6, -3.4], ''); // the entry block, with its walkway above the city
  for (let i = 0; i < 5; i++) for (const q of [1.2, 14.4]) box(q - 0.12, q + 0.12, -2 - i * 5.8 - 0.12, -2 - i * 5.8 + 0.12, 14.4, 17.2, timber[1], B.wood); for (const q of [1.2, 14.4]) box(q - 0.14, q + 0.14, -25.4, -1.8, 17.1, 17.35, timber[0], B.wood); for (let i = 0; i < 5; i++) box(1.2, 14.4, -2 - i * 5.8 - 0.1, -2 - i * 5.8 + 0.1, 17.1, 17.3, timber[2], B.wood);
  block(12.3, 46.4, -50, -33.2, 11.4, 7, null, 'n'); for (let i = 0; i < 4; i++) box(19 + i * 6, 22.6 + i * 6, -43, -38.5, 11.4, 12.9, metal, B.roofC); // south block, machines on the roof
  block(59.4, 81.9, -44.9, -20.6, 12.6, 11, [62.6, 70.4, -37.9, -30.6]); // east block round a court
  { const q0 = 16.4, q1 = 51.8, v0 = -27.2, v1 = -12.2, h = 9.2; // the glass hall: steel posts, glass, and the woven timber lining seen through it
    box(q0, q1, v0, v1, 0, 0.5, deck); box(q0 + 1.6, q1 - 1.6, v0 + 1.6, v1 - 1.6, 0.5, h - 0.2, pane);
    const weave = (side, at, s0, s1) => { const n = Math.round((s1 - s0) / 1.1), w = (s1 - s0) / n; for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const d = (i + k) % 2 ? 0.1 : 0.28, a = s0 + i * w, c = timber[(i * 2 + k) % 3], y = 1.6 + k * 1.2, lo = at > (side === 'a' ? -19.7 : 34) ? at : at - d, hi = lo + d; if (side === 'a') box(a + 0.04, a + w - 0.04, lo, hi, y, y + 1.0, c, B.wood); else box(lo, hi, a + 0.04, a + w - 0.04, y, y + 1.0, c, B.wood); } };
    weave('a', v1 - 1.6, q0 + 1.6, q1 - 1.6); weave('a', v0 + 1.6, q0 + 1.6, q1 - 1.6); weave('b', q1 - 1.6, v0 + 1.6, v1 - 1.6);
    for (let i = 0; i <= 9; i++) { const q = q0 + (q1 - q0) * i / 9; for (const v of [v0, v1]) box(q - 0.12, q + 0.12, v - 0.12, v + 0.12, 0, h, steel); } for (let i = 1; i < 4; i++) { const v = v0 + (v1 - v0) * i / 4; box(q1 - 0.12, q1 + 0.12, v - 0.12, v + 0.12, 0, h, steel); }
    box(q0 - 0.4, q1 + 0.7, v0 - 0.5, v1 + 0.7, h, h + 0.7, steel); box(q0, q1 + 0.3, v0 - 0.1, v1 + 0.3, h + 0.7, h + 0.82, metal, B.roofC); for (let i = 1; i < 18; i++) box(q0 + i * 1.97 - 0.05, q0 + i * 1.97 + 0.05, v0, v1, h + 0.82, h + 0.92, steel, B.roofC); }
  box(12.3, 58.6, -33.1, -27.3, 5.2, 5.6, steel); for (let i = 0; i < 4; i++) box(20 + i * 8.6, 22.2 + i * 8.6, -31.4, -29.2, 5.6, 6.0, glass); for (let i = 0; i < 7; i++) box(14 + i * 7.2 - 0.14, 14 + i * 7.2 + 0.14, -30.3, -30, 0, 5.2, steel); // covered way with four skylights
  box(46.4, 59.4, -42, -39.6, 4.2, 4.6, steel); box(46.4, 59.4, -42, -41.9, 4.6, 5.6, pane); box(46.4, 59.4, -39.7, -39.6, 4.6, 5.6, pane); // a bridge between two blocks
  for (const [q0, q1, v0, v1, h] of [[0.4, 15.2, -27, -12, 14.4], [12.7, 46, -49.6, -33.6, 11.4]]) box(q0, q1, v0, v1, h, h + 0.05, roof, B.roofC);
  void P;
}
