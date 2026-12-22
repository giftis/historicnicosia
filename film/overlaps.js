// Film edition (22.12.2026, the owner: 'even overlapping buildings?'): two buildings of the map data must not stand in each other in the same years.
// The outlines come from today's map and from older plans; 279 pairs overlap by more than a square metre while both stand (most by under 15% of the smaller one).
// Rule: the building that gives way is the one that is not a landmark, else the smaller. Its outline is drawn in towards its middle, step by step, until the two no longer overlap
// (at most to 70% of its size); if that is not enough, it stands only in the years in which the other does not. Shown sizes of such houses are therefore a little smaller than mapped.
export function fixOverlaps(city) {
  const B = city.b, CELL = 30, G = new Map(), key = (i, j) => i * 8192 + j, num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const area = (r) => { let a = 0; for (let i = 0; i < r.length; i += 2) { const j = (i + 2) % r.length; a += r[i] * r[j + 1] - r[j] * r[i + 1]; } return Math.abs(a) / 2; };
  const bbox = (r) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let q = 0; q < r.length; q += 2) { x0 = Math.min(x0, r[q]); x1 = Math.max(x1, r[q]); y0 = Math.min(y0, r[q + 1]); y1 = Math.max(y1, r[q + 1]); } return [x0, x1, y0, y1]; };
  const inside = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
  const over = (p, q, pb, qb) => { const x0 = Math.max(pb[0], qb[0]), x1 = Math.min(pb[1], qb[1]), y0 = Math.max(pb[2], qb[2]), y1 = Math.min(pb[3], qb[3]); if (x1 - x0 < 0.4 || y1 - y0 < 0.4) return 0; const st = Math.max(0.25, Math.min(1, Math.sqrt((x1 - x0) * (y1 - y0)) / 14)); let n = 0; for (let x = x0 + st / 2; x < x1; x += st) for (let y = y0 + st / 2; y < y1; y += st) if (inside(p, x, y) && inside(q, x, y)) n++; return n * st * st; };
  B.forEach((b, i) => { if (!b.r || b.r.length < 6 || b.e === 2) return; b._o9 = bbox(b.r); const o = b._o9; for (let u = Math.floor(o[0] / CELL); u <= Math.floor(o[1] / CELL); u++) for (let v = Math.floor(o[2] / CELL); v <= Math.floor(o[3] / CELL); v++) { const k = key(u, v); (G.get(k) || G.set(k, []).get(k)).push(i); } });
  const seen = new Set(), out = { pairs: 0, drawnIn: 0, years: 0, left: 0 };
  for (const L of G.values()) for (let a = 0; a < L.length; a++) for (let c = a + 1; c < L.length; c++) { const i = L[a], j = L[c], id = i * 65536 + j; if (seen.has(id)) continue; seen.add(id);
    const p = B[i], q = B[j]; if (Math.min(num(p.t, 9999), num(q.t, 9999), 2030) - Math.max(num(p.f, -9999), num(q.f, -9999)) < 10) continue; if (over(p.r, q.r, p._o9, q._o9) <= 1) continue; out.pairs++;
    const w = p.k && !q.k ? q : q.k && !p.k ? p : area(p.r) <= area(q.r) ? p : q, o = w === p ? q : p; if (w.k) { out.left++; continue; } /* two landmarks: left as they are */
    const m = w.r.length / 2; let cx = 0, cy = 0; for (let t = 0; t < w.r.length; t += 2) { cx += w.r[t] / m; cy += w.r[t + 1] / m; } const r0 = w.r.slice(); let done = false;
    for (const s of [0.94, 0.88, 0.82, 0.76, 0.7]) { const r = r0.map((v, t) => (t % 2 ? cy + (v - cy) * s : cx + (v - cx) * s)); if (over(r, o.r, bbox(r), o._o9) <= 0.5) { w.r = r; w._o9 = bbox(r); out.drawnIn++; done = true; break; } }
    if (!done) { const wf = num(w.f, -9999), of = num(o.f, -9999); if (wf < of) w.t = Math.min(num(w.t, 9999), of); else w.f = Math.max(wf, num(o.t, 9999)); out.years++; } }
  return out;
}

// Film edition: a house must not stand in a street. Where the middle line of a road of the same years (with a metre to either side) runs through the edge of a house, the outline of the
// house is drawn in towards its middle until the street is free (at most to 70%). A road that still runs through a house after that is left to passages.js (an opening, or the house ends).
export function clearRoads(city) {
  const B = city.b, R = city.roads || [], CELL = 30, G = new Map(), key = (i, j) => i * 8192 + j, num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d), out = { houses: 0, drawnIn: 0, left: 0 };
  const inside = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
  B.forEach((b, i) => { if (!b.r || b.r.length < 6 || b.e === 2 || b.k) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let q = 0; q < b.r.length; q += 2) { x0 = Math.min(x0, b.r[q]); x1 = Math.max(x1, b.r[q]); y0 = Math.min(y0, b.r[q + 1]); y1 = Math.max(y1, b.r[q + 1]); } b._c9 = [x0, x1, y0, y1]; for (let u = Math.floor(x0 / CELL); u <= Math.floor(x1 / CELL); u++) for (let v = Math.floor(y0 / CELL); v <= Math.floor(y1 / CELL); v++) { const k = key(u, v); (G.get(k) || G.set(k, []).get(k)).push(i); } });
  const hit = new Map();
  for (const rd of R) { const p = rd.p; if (!p || typeof p[0] !== 'number') continue; const f = num(rd.f, -9999), t = num(rd.t, 9999);
    for (let s = 0; s + 3 < p.length; s += 2) { const ax = p[s], ay = p[s + 1], bx = p[s + 2], by = p[s + 3], L = Math.hypot(bx - ax, by - ay); if (L < 0.01) continue; const n = Math.max(1, Math.ceil(L / 1.5)), px = -(by - ay) / L, py = (bx - ax) / L;
      for (let k = 0; k <= n; k++) { const cx = ax + (bx - ax) * k / n, cy = ay + (by - ay) * k / n; for (const o of [-1, 0, 1]) { const x = cx + px * o, y = cy + py * o; for (const bi of G.get(key(Math.floor(x / CELL), Math.floor(y / CELL))) || []) { const b = B[bi], c = b._c9; if (x < c[0] || x > c[1] || y < c[2] || y > c[3]) continue; if (Math.min(t, num(b.t, 9999), 2030) - Math.max(f, num(b.f, -9999)) < 10) continue; if (inside(b.r, x, y)) (hit.get(bi) || hit.set(bi, []).get(bi)).push(x, y); } } } } }
  for (const [bi, P] of hit) { out.houses++; const b = B[bi], m = b.r.length / 2; let cx = 0, cy = 0; for (let t = 0; t < b.r.length; t += 2) { cx += b.r[t] / m; cy += b.r[t + 1] / m; } const r0 = b.r; let done = false;
    for (const s of [0.95, 0.9, 0.85, 0.8, 0.75, 0.7]) { const r = r0.map((v, t) => (t % 2 ? cy + (v - cy) * s : cx + (v - cx) * s)); let any = false; for (let t = 0; t < P.length; t += 2) if (inside(r, P[t], P[t + 1])) { any = true; break; } if (!any) { b.r = r; out.drawnIn++; done = true; break; } }
    if (!done) out.left++; }
  return out;
}
