// isles.js (round 41): a village beyond the known land (Strovolos, Aglandjia, the racecourse). In the years we can tell something about it opens as an island in the mist (city/horizon.js);
// in all other years only its wireframe floats there: thin blue lines round its houses and its church, a memory with data missing. The outlines are those of today's map.
export const KNOWN = { // the years with something on record: [from, to]
  'Strovolos': [[1305.8, 1307.2], [1323.6, 1325.4], [1392.6, 1394.2], [1764, 1767], [1818, 1821], [1975, 9999]], // Amalric and Henry II; the plague of 1393; Kyprianos; St George 1819; municipality (today's map)
  'Eylenja (Aglandjia)': [[1570.3, 1570.8], [1851.2, 1853.2], [1986, 9999]], // the camp; the church of 1852; municipality (today's map)
  'Nicosia Racecourse': [[1934, 1936], [2000, 9999]],
  'La Cava': [[1381.5, 1383.4], [1384.6, 1387], [1425.8, 1427.2], [1488.6, 1490.4]], // Peter II; James I builds the castle; the raid of the Mamluks; taken down by Venice
};
export const knownAt = (name, year) => (KNOWN[name] || [[-9999, 9999]]).some(([a, b]) => year >= a && year <= b);

export function createIsles({ THREE, scene, VIL, farFrom = 2900 }) {
  const list = [];
  for (const v of VIL.v) {
    if (Math.hypot(v.c[0], v.c[1]) < farFrom || !KNOWN[v.n]) continue;
    const pos = [], seg = (a, b) => pos.push(a[0], a[1], -a[2], b[0], b[1], -b[2]);
    for (const b of VIL.b) { // the old core and the churches; a modern suburb drawn as lines would be a knot
      if (!b.w && b.f > 1880 && v.f < 1900) continue; let x = 0, n = 0; const m = b.r.length / 2; for (let i = 0; i < b.r.length; i += 2) { x += b.r[i] / m; n += b.r[i + 1] / m; } if (Math.hypot(x - v.c[0], n - v.c[1]) > v.r) continue;
      const h = b.w ? 7 : Math.min(7, b.h); for (let i = 0; i < m; i++) { const p = [b.r[i * 2], b.r[i * 2 + 1]], q = [b.r[((i + 1) % m) * 2], b.r[((i + 1) % m) * 2 + 1]]; seg([p[0], 0, p[1]], [q[0], 0, q[1]]); seg([p[0], h, p[1]], [q[0], h, q[1]]); seg([p[0], 0, p[1]], [p[0], h, p[1]]); } }
    for (let k = 0; k < 3; k++) { const r = v.r * (0.62 + k * 0.19); for (let i = 0; i < 96; i++) { if (k === 1 && i % 4 > 1) continue; const a = i / 96 * 6.2832, b = (i + 1) / 96 * 6.2832; seg([v.c[0] + Math.cos(a) * r, 0, v.c[1] + Math.sin(a) * r], [v.c[0] + Math.cos(b) * r, 0, v.c[1] + Math.sin(b) * r]); } } // rings on the ground, as round a place the archive is still looking for
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const m = new THREE.LineBasicMaterial({ color: '#2f8fc0', transparent: true, opacity: 0, depthWrite: false, fog: false });
    const mesh = new THREE.LineSegments(g, m); mesh.renderOrder = 30; mesh.visible = false; mesh.position.y = 0.4; scene.add(mesh); list.push({ v, mesh, m });
  }
  let t = 0;
  // isle: THREE.Vector3 of the horizon (x, z, radius of the open island)
  const update = (dt, camera, year, isle, ready) => { t += dt; for (const q of list) { const d = Math.hypot(camera.position.x - q.v.c[0], camera.position.z + q.v.c[1]), open = isle && isle.z > 1 && Math.abs(isle.x - q.v.c[0]) < 1 ? Math.min(1, isle.z / (q.v.r + 100)) : 0, near = 1 - Math.min(1, Math.max(0, (d - 900) / 3200)), want = ready && year >= q.v.f ? (0.16 + 0.5 * near) * (1 - open) * (0.86 + 0.14 * Math.sin(t * 1.3 + q.v.c[0])) : 0; q.m.opacity += (want - q.m.opacity) * Math.min(1, dt * 2.5); q.mesh.visible = q.m.opacity > 0.01; } };
  return { update, list };
}
