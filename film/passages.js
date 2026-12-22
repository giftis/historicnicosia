// Film edition (22.12.2026, the owner: 'the architecture in places is completely unfunctional'): a road must not run into a blank wall.
// The houses and the roads come from the map of today, with dates that are partly estimated; in about a hundred places a road or path runs through a house in the same years.
// Rule 1: a house of estimated date that is older than the road ends when the road is made (the road is the newer fact; the house would not have stood in it).
// Rule 2: where a road runs through a house that stands in the same years, the wall is open there: a passage. Recorded: that the mapped path goes through. Assumed: the form of the opening.
export function createPassages({ THREE, scene, city }) {
  const B = city.b, R = city.roads, CELL = 20, G = new Map(), key = (i, j) => i * 8192 + j, num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  B.forEach((b, i) => { const r = b.r; if (!r || r.length < 6) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let q = 0; q < r.length; q += 2) { x0 = Math.min(x0, r[q]); x1 = Math.max(x1, r[q]); y0 = Math.min(y0, r[q + 1]); y1 = Math.max(y1, r[q + 1]); } b._bb9 = [x0, x1, y0, y1]; for (let u = Math.floor(x0 / CELL); u <= Math.floor(x1 / CELL); u++) for (let v = Math.floor(y0 / CELL); v <= Math.floor(y1 / CELL); v++) { const k = key(u, v); (G.get(k) || G.set(k, []).get(k)).push(i); } });
  const inside = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
  const pairs = new Map();
  R.forEach((rd, ri) => { const p = rd.p; if (!p || typeof p[0] !== 'number') return; const f = num(rd.f, -9999), t = num(rd.t, 9999); let prev = null;
    for (let s = 0; s + 3 < p.length; s += 2) { const x0 = p[s], y0 = p[s + 1], x1 = p[s + 2], y1 = p[s + 3], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.floor(L / 2)), dx = (x1 - x0) / (L || 1), dy = (y1 - y0) / (L || 1);
      for (let k = s ? 1 : 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, now = new Set();
        for (const bi of G.get(key(Math.floor(x / CELL), Math.floor(y / CELL))) || []) { const b = B[bi], bb = b._bb9; if (x < bb[0] || x > bb[1] || y < bb[2] || y > bb[3] || b.e === 2) continue; if (Math.min(t, num(b.t, 9999), 2030) - Math.max(f, num(b.f, -9999)) < 20) continue; if (inside(b.r, x, y)) now.add(bi); }
        const at = (bi) => { const k2 = bi + '|' + ri; return pairs.get(k2) || pairs.set(k2, { bi, ri, n: 0, cross: [] }).get(k2); };
        for (const bi of now) { const q = at(bi); q.n++; if (prev && !prev.in.has(bi)) q.cross.push([(x + prev.x) / 2, (y + prev.y) / 2, dx, dy]); }
        if (prev) for (const bi of prev.in) if (!now.has(bi)) at(bi).cross.push([(x + prev.x) / 2, (y + prev.y) / 2, dx, dy]);
        prev = { x, y, in: now }; } } });
  const items = []; let ended = 0, through = 0;
  for (const q of pairs.values()) { if (q.n < 3) continue; const b = B[q.bi], rd = R[q.ri], bf = num(b.f, -9999), rf = num(rd.f, -9999);
    if (b.e === 1 && !b.k && bf < rf - 2 && rf < Math.min(num(b.t, 9999), 2030)) { b.t = rf; ended++; continue; }
    through++; const w = Math.max(2.2, Math.min(5, num(rd.w, rd.c === 'foot' ? 2.2 : 3.6) * (rd.c === 'foot' ? 1 : 0.8))), h = rd.c === 'foot' ? 2.6 : 3.3;
    for (const c of q.cross) items.push({ x: c[0], y: c[1], dx: c[2], dy: c[3], w, h, f: Math.max(bf, rf), t: Math.min(num(b.t, 9999), num(rd.t, 9999)) }); }
  const api = { ended, through, openings: items.length, items, shown: 0 };
  const geo = new THREE.BoxGeometry(1, 1, 1), dark = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#17120d' }), Math.max(1, items.length)), stone = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#c9b48c', roughness: 0.95 }), Math.max(1, items.length));
  for (const m of [dark, stone]) { m.frustumCulled = false; m.visible = false; m.count = items.length; scene.add(m); }
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), Qn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0); let last = NaN;
  // An opening is shown only where, in this year, a house really stands on one side of the spot and open ground lies on the other (roofAt: what is drawn, not what the data lists;
  // before 1878 only a share of the houses of the data is drawn, and an opening without its house stood in the square as a black block).
  function update(year, heightAt, roofAt) { if (!items.length || !window.__fullDetail) return; const yk = Math.floor(year); if (yk === last) return; last = yk; dark.visible = stone.visible = true; let shown = 0;
    items.forEach((it, i) => { let on = year >= it.f && year < it.t, h = it.h; if (on) { const a = roofAt(it.x + it.dx * 1.7, it.y + it.dy * 1.7) || 0, b = roofAt(it.x - it.dx * 1.7, it.y - it.dy * 1.7) || 0, top = Math.max(a, b); on = (a > 2.2) !== (b > 2.2) && top > 2.9; h = Math.min(h, top - 0.6); }
      const g = on ? heightAt(it.x, it.y) || 0 : 0; if (on) shown++; Qn.setFromAxisAngle(UP, Math.atan2(it.dx, -it.dy));
      M.compose(P.set(it.x, g + h / 2, -it.y), Qn, on ? S.set(it.w, h, 0.5) : S.set(0, 0, 0)); dark.setMatrixAt(i, M);
      M.compose(P.set(it.x, g + h + 0.16, -it.y), Qn, on ? S.set(it.w + 0.5, 0.32, 0.66) : S.set(0, 0, 0)); stone.setMatrixAt(i, M); }); api.shown = shown;
    dark.instanceMatrix.needsUpdate = stone.instanceMatrix.needsUpdate = true; }
  api.update = update; return api;
}
