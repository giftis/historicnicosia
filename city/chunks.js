// Piece P: spatial chunks and detail levels for the big merged meshes (buildings, roads, ground).
// Chunks share the original vertex attributes (no duplicated vertices); only the index buffers differ, so the look is unchanged.
//  - frustum culling per chunk (about 400 m cells)
//  - far detail level: chunks farther than about 120 m (street) .. 300 m (aerial) drop triangles whose longest edge is under FAR_EDGE metres
//    (parapets, beam ends, roof clutter, reveals, stalls, garden rows). Roads, bazaar mats, AO and ghost layers are never thinned.
//  - ground: 48x48-cell blocks drawn with every 2nd / 4th grid vertex wherever the surface is flat to within centimetres (fields), so no visible change.
const FAR_EDGE = 1.5, SKIP = /FIBRE|SIM_ROAD|SIM_AO|SIM_GHOST|K_GROUND|EARTHROAD/;

export function chunkScene(THREE, scene, { cell = 400, minTris = 15000, margin = 14, ground = null, grid = null, block = 64 } = {}) {
  let made = 0, src = 0; const spans = [], recs = [], groundMeshes = [], stats = { blocks: 0, ok: [0, 0, 0, 0], fail: {} };
  const mkGeom = (g, index, bb) => {
    const cg = new THREE.BufferGeometry();
    for (const k of Object.keys(g.attributes)) cg.setAttribute(k, g.attributes[k]);
    cg.setIndex(new THREE.BufferAttribute(index, 1)); cg.boundingBox = bb; cg.boundingSphere = bb.getBoundingSphere(new THREE.Sphere()); return cg;
  };
  const clone = (m, geo) => { const o = new THREE.Mesh(geo, m.material); o.castShadow = m.castShadow; o.receiveShadow = m.receiveShadow; o.renderOrder = m.renderOrder; o.customDepthMaterial = m.customDepthMaterial; o.customDistanceMaterial = m.customDistanceMaterial; o.name = m.name; o.frustumCulled = true; scene.add(o); made++; return o; };

  for (const m of scene.children.slice()) {
    if (!m.isMesh || m === ground || m.isInstancedMesh || m.isSkinnedMesh || Array.isArray(m.material)) continue;
    const g = m.geometry, idx = g && g.index, pos = g && g.attributes.position;
    if (!idx || !pos || idx.count / 3 < minTris || g.groups.length > 1 || m.position.lengthSq() > 0 || m.scale.x !== 1 || m.rotation.x || m.rotation.y || m.rotation.z) continue;
    const ia = idx.array, n = ia.length / 3, p = pos.array;
    const defs = m.material.defines ? Object.keys(m.material.defines).join('|') : '';
    const thin = !m.material.transparent && !SKIP.test(defs);
    const tm = g.attributes.aTime ? g.attributes.aTime.array : null; // round 20: also split by period, so that what stands in another century is not drawn at all
    const era = (v) => { if (!tm) return 0; const f = tm[v * 3], t = tm[v * 3 + 1]; return (t <= 1567 ? 1 : t <= 1961 ? 2 : 3) + (f >= 1878 ? 4 : 0); };
    const buckets = new Map();
    for (let t = 0; t < n; t++) {
      const a = ia[3 * t] * 3, b = ia[3 * t + 1] * 3, c = ia[3 * t + 2] * 3;
      const key = Math.floor((p[a] + p[b] + p[c]) / 3 / cell) * 4096 + Math.floor((p[a + 2] + p[b + 2] + p[c + 2]) / 3 / cell) + era(ia[3 * t]) * 1e8;
      let l = buckets.get(key); if (!l) buckets.set(key, l = []); l.push(t);
    }
    if (buckets.size < 2) continue;
    src++;  let first = true;
    for (const list of buckets.values()) {
      const arr = new ia.constructor(list.length * 3), far = thin ? new ia.constructor(list.length * 3) : null; let nf = 0;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let k = 0; k < list.length; k++) {
        const i0 = ia[3 * list[k]], i1 = ia[3 * list[k] + 1], i2 = ia[3 * list[k] + 2]; arr[3 * k] = i0; arr[3 * k + 1] = i1; arr[3 * k + 2] = i2;
        for (const vi of [i0, i1, i2]) { const o = vi * 3, x = p[o], y = p[o + 1], z = p[o + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        if (far) {
          const a = i0 * 3, b = i1 * 3, c = i2 * 3;
          const e = Math.max(Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]), Math.hypot(p[b] - p[c], p[b + 1] - p[c + 1], p[b + 2] - p[c + 2]), Math.hypot(p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]));
          if (e >= FAR_EDGE) { far[3 * nf] = i0; far[3 * nf + 1] = i1; far[3 * nf + 2] = i2; nf++; }
        }
      }
      const bb = new THREE.Box3(new THREE.Vector3(x0 - margin, y0 - 10, z0 - margin), new THREE.Vector3(x1 + margin, y1 + margin, z1 + margin));
      const full = mkGeom(g, arr, bb);
      const o = first ? m : clone(m, full); if (first) { m.geometry = full; m.frustumCulled = true; first = false; }
      if (tm) { let f0 = 1e9, t1 = -1e9; for (let k = 0; k < arr.length; k += 3) { const v = arr[k] * 3; if (tm[v] < f0) f0 = tm[v]; if (tm[v + 1] > t1) t1 = tm[v + 1]; } spans.push({ o, f: f0, t: t1 }); }
      if (far && nf < list.length * 0.85) {
        const sp = bb.getBoundingSphere(new THREE.Sphere());
        recs.push({ mesh: o, geos: [full, mkGeom(g, far.slice(0, nf * 3), bb)], c: sp.center, r: sp.radius, lvl: 0, th: [1] });
      }
    }
  }

  if (ground && grid && ground.geometry.index) chunkGround(ground, grid);
  function chunkGround(gm, gr) {
    const g = gm.geometry, ia = g.index.array, A = g.attributes, p = A.position.array, nx = gr.nx, ny = gr.ny, cells = gr.cells;
    const chk = [['position', 3, 1, 0.5], ['aHB', 1, 0, 0.5], ['normal', 3, 0, 0.15], ['aNB', 3, 0, 0.15], ['aMA', 4, 0, 0.2], ['aMB', 4, 0, 0.2], ['aRp', 1, 0, 0.2], ['aDt', 1, 0, 0.4], ['aDo', 1, 0, 0.4], ['aOp', 2, 0, 0.3], ['aPk', 1, 0, 0.3]].filter((q) => A[q[0]]); // tolerances for stride 2; stride 4 allows 1.6x
    const flat = (i0, i1, j0, j1, s) => {
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const ic = Math.min(i0 + Math.floor((i - i0) / s) * s, i1 - s), jc = Math.min(j0 + Math.floor((j - j0) / s) * s, j1 - s);
        const ka = jc * nx + ic, kb = jc * nx + ic + s, kc = (jc + s) * nx + ic, kd = (jc + s) * nx + ic + s, k = j * nx + i;
        const u = (p[k * 3] - p[ka * 3]) / (p[kb * 3] - p[ka * 3] || 1), v = (p[k * 3 + 2] - p[ka * 3 + 2]) / (p[kc * 3 + 2] - p[ka * 3 + 2] || 1);
        for (const [name, sz, off, th] of chk) {
          const arr = A[name].array, stp = sz;
          for (let q = off; q < (off ? off + 1 : sz); q++) {
            const va = arr[ka * stp + q], vb = arr[kb * stp + q], vc = arr[kc * stp + q], vd = arr[kd * stp + q];
            const e = (va * (1 - u) + vb * u) * (1 - v) + (vc * (1 - u) + vd * u) * v;
            if (Math.abs(e - arr[k * stp + q]) > th * (s > 4 ? 5 : s > 2 ? 2.4 : 1)) { stats.fail[name] = (stats.fail[name] || 0) + 1; return false; }
          }
        }
      }
      return true;
    };
    const mat = gm.material; let firstG = true;
    const addMesh = (geo) => { const o = firstG ? gm : clone(gm, geo); if (firstG) { gm.geometry = geo; gm.frustumCulled = true; firstG = false; } o.userData.fullMat = mat; groundMeshes.push(o); return o; };
    const hb = A.aHB ? A.aHB.array : null;
    for (let j0 = 0; j0 < ny - 1; j0 += block) for (let i0 = 0; i0 < nx - 1; i0 += block) {
      stats.blocks++; const i1 = Math.min(nx - 1, i0 + block), j1 = Math.min(ny - 1, j0 + block), geos = [];
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = (j * nx + i) * 3, y = p[k + 1], h = hb ? hb[j * nx + i] : y; x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 2]); z1 = Math.max(z1, p[k + 2]); y0 = Math.min(y0, y, h); y1 = Math.max(y1, y, h); }
      const bb = new THREE.Box3(new THREE.Vector3(x0, y0 - 6, z0), new THREE.Vector3(x1, y1 + 6, z1));
      for (const s of [1, 2, 4, 8]) {
        if (s > 1 && !((i1 - i0) % s === 0 && (j1 - j0) % s === 0 && flat(i0, i1, j0, j1, s))) { geos.push(null); continue; }
        const out = new Uint32Array(((i1 - i0) / s) * ((j1 - j0) / s) * 6); let q = 0;
        for (let j = j0; j < j1; j += s) for (let i = i0; i < i1; i += s) { const a = j * nx + i, c = a + s, b = a + s * nx, d = b + s; out[q++] = a; out[q++] = c; out[q++] = b; out[q++] = c; out[q++] = d; out[q++] = b; }
        geos.push(mkGeom(g, out, bb)); stats.ok[Math.log2(s)]++;
      }
      const o = addMesh(geos[0]); const sp = bb.getBoundingSphere(new THREE.Sphere());
      if (geos[1] || geos[2] || geos[3]) recs.push({ mesh: o, geos, c: sp.center, r: sp.radius, lvl: 0, th: [0, 200, 450, 900] });
    }
    if (ia.length > cells * 6) { // the earth strips behind the parapets
      const rest = ia.slice(cells * 6), bb = new THREE.Box3(new THREE.Vector3(-1e4, -200, -1e4), new THREE.Vector3(1e4, 400, 1e4)); bb.min.y = -200;
      const o = clone(gm, mkGeom(g, rest, bb)); o.frustumCulled = false; o.userData.fullMat = mat; groundMeshes.push(o);
    }
  }

  // per-frame level choice: distance from the camera to the chunk's sphere, with a 10% hysteresis so nothing flickers at the border
  const lod = {
    n: recs.length, recs, enabled: true,
    update(camera) {
      if (!this.enabled) return;
      const cp = camera.position, y = cp.y, D1 = Math.min(300, 120 + y * 0.5);
      for (const r of recs) {
        const d = Math.hypot(cp.x - r.c.x, cp.y - r.c.y, cp.z - r.c.z) - r.r; let l = 0;
        if (r.th.length === 1) { if (r.geos[1] && d > (r.lvl ? D1 * 0.9 : D1)) l = 1; }
        else for (let k = r.th.length - 1; k > 0; k--) if (r.geos[k] && d > r.th[k] * (r.lvl >= k ? 0.9 : 1)) { l = k; break; }
        if (l !== r.lvl) { r.lvl = l; r.mesh.geometry = r.geos[l]; }
      }
    },
    force(camera) { for (const r of recs) r.lvl = -1; this.update(camera); },
    reset() { for (const r of recs) if (r.lvl) { r.lvl = 0; r.mesh.geometry = r.geos[0]; } },
    // still picture: full detail everywhere (identical to the unsplit meshes); moving: detail levels by distance
    setStill(still, camera) { if (still) { this.enabled = false; this.reset(); } else if (!this.enabled) { this.enabled = true; this.force(camera); } },
  };  let groundFast = null;
  if (ground) { groundFast = ground.material.clone(); groundFast.onBeforeCompile = ground.material.onBeforeCompile; groundFast.defines = Object.assign({}, ground.material.defines, { TERR_FAST: 1 }); groundFast.needsUpdate = true; }
  const years = (y, gs) => { for (const q of spans) q.o.visible = q.f <= y + 0.01 && q.t + gs >= y - 0.01; };
  return { years, sources: src, extra: made, lod, groundMeshes, groundFast, lodChunks: recs.length, stats };
}
