// Round 10a: today's vegetation (Sentinel-2 NDVI cells and OpenStreetMap, data/greenery_today.json) and the buffer-zone overgrowth.
//   * a 10 m ground mask texture (R grass/park, G buffer zone: 1 old city / 0.5 elsewhere, B tree density, A ruin proximity), sampled by the terrain,
//     the street materials (weeds break the streets up) and the house walls and roofs (derelict look inside the zone);
//   * instanced tree entries at the measured tree cells, from 1974 on; in the zone they grow in three stages (weeds, shrubs, trees).
// The growth between 1974 and 2026 is an ESTIMATE (docs/GREENERY.md); only 2026 is measured.
import * as THREE from 'three';

export const GREEN_U = { tGreen: { value: null } };

export const GREEN_GLSL = `
uniform sampler2D tGreen;
vec4 gzAt(vec3 wp){ vec2 uv = (vec2(wp.x, -wp.z) + 1600.0) / 3200.0; if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0); return texture2D(tGreen, uv); }
float gzZone(vec4 z){ if (z.g < 0.1) return 0.0; float st = z.g > 0.75 ? 1964.0 : 1974.0; return clamp((uYear - st) / (2026.0 - st), 0.0, 1.0); }
`;

// terrain fragment: green ground at the measured grass cells, parks, under the trees; weedy ground in the zone
export const GREEN_GROUND = `
{ vec4 z_ = gzAt(vWP); float md_ = smoothstep(1974.0, 2026.0, uYear), za_ = gzZone(z_);
  float nG_ = 0.75 + 0.5 * fbm(vWP.xz * 0.11 + 2.0), nH_ = vn(vWP.xz * 0.45), nP_ = fbm(vWP.xz * 0.06 + 11.0), nF_ = vn(vWP.xz * 1.7);
  vec3 grn_ = mix(vec3(0.18, 0.26, 0.08), vec3(0.30, 0.34, 0.12), nH_) * nG_;
  vec3 dry_ = mix(vec3(0.42, 0.35, 0.18), vec3(0.50, 0.42, 0.25), nH_) * (0.8 + 0.4 * nF_); // late summer: dry yellow-brown grass and weeds
  float patchG_ = smoothstep(0.58, 0.72, nP_ + 0.15 * nF_);   // green only in patches
  vec3 cov_ = mix(dry_, grn_, patchG_ * 0.85);
  float gm_ = max(clamp(z_.r * 1.1, 0.0, 0.85), z_.b * 0.45) * md_;
  g = mix(g, cov_, gm_ * (1.0 - 0.7 * bed));
  float zw_ = za_ * smoothstep(0.1, 0.9, z_.g * 2.0) * (0.75 + 0.9 * nH_);
  vec3 bare_ = vec3(0.46, 0.38, 0.28) * (0.8 + 0.4 * nF_), rub_ = vec3(0.36, 0.34, 0.31);
  vec3 wd_ = mix(dry_, bare_, smoothstep(0.55, 0.8, nF_ + 0.2 * nH_)); wd_ = mix(wd_, rub_, 0.35 * smoothstep(0.78, 0.9, nH_)); wd_ = mix(wd_, mix(vec3(0.20, 0.24, 0.09), vec3(0.28, 0.30, 0.12), nH_) * nG_, 0.78 * smoothstep(0.26, 0.5, nP_ + 0.25 * nF_ + 0.25 * za_)); /* round 12: by 2026 most of the zone is green scrub, with dry and bare patches */
  g = mix(g, wd_, clamp(zw_ * 1.15, 0.0, 0.95)); }`;

// street materials: weeds first break the surface up; the ground below is already weedy
export const GREEN_ROAD = `
#if defined(SIM_ROAD) && !defined(INUSE)
{ vec4 zr_ = gzAt(vWP); float za_ = gzZone(zr_); if (za_ > 0.001) { float nz_ = 0.25 + 0.75 * vn(vWP.xz * 0.6 + 4.0) * (0.7 + 0.5 * vn(vWP.xz * 2.3)) + 0.22 * (vn(vWP.xz * 7.0 + 1.0) - 0.5) + 0.12 * (vn(vWP.xz * 19.0) - 0.5); /* film edition: ragged edges where plants break the surface (the smooth blobs read as camouflage) */ if (za_ * 0.8 > nz_) discard; /* round 12: more of the cracked asphalt is covered */ } }
#endif
`;

// houses: faded plaster, grime, missing shutters (see modern.js AGE_SHUTTER). dz_ is the derelict amount 0..1 for this house (zone cells only).
export const GREEN_WALL = `
  float dz_ = 0.0;
  #ifdef AGE
  if (vRen > 0.0) { vec4 zw_ = gzAt(vWP); dz_ = gzZone(zw_) * step(0.1, zw_.g) * smoothstep(0.0, 0.5, vWP.y + 3.0);
  if (dz_ > 0.004) {
    float dn_ = 0.75 + 0.5 * vn(vMet * vec2(0.9, 0.7) + vRen * 31.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50, 0.47, 0.41) * dn_ * 0.62, dz_ * 0.85); // faded, grimy plaster (round 12: stronger; bare patches below)
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.26, 0.22) * dn_, dz_ * 0.6 * smoothstep(0.55, 0.8, vn(vMet * vec2(1.6, 1.1) + vRen * 53.0))); // bare brick and stained plaster where the render has fallen
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.19, 0.24, 0.12) * dn_, dz_ * 0.8 * smoothstep(4.2, 0.3, vMet.y - 2.6 * vn(vec2(vMet.x * 0.35, vRen * 7.0))) * smoothstep(0.42, 0.62, vn(vMet * vec2(0.9, 0.35) + vRen * 7.0))); // climbers on the walls. film edition: they grow up from the foot of a wall in tongues (before: green blots over whole fronts, which read as camouflage paint)
    diffuseColor.rgb *= 1.0 - 0.5 * dz_ * smoothstep(0.5, 0.85, vn(vMet * vec2(0.4, 1.3) + vRen * 17.0)); /* soot and damp streaks */ diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.09, 0.07, 0.05), dz_ * 0.55 * smoothstep(0.62, 0.8, vn(vMet * vec2(2.2, 0.35) + vRen * 29.0))); } }
  #endif
`;
export const GREEN_ROOF = `
#ifdef AGE
{ if (vRen > 0.0) { vec4 zq_ = gzAt(vWP); float dq_ = gzZone(zq_) * step(0.1, zq_.g) * step(0.35, zq_.a); float ru_ = zq_.a; /* round 20: only the houses marked as ruins: the photo of 2014 shows whole roofs on the others */ if (dq_ > 0.004) { /* round 12: about a third of the houses in the zone have lost part of the roof, the marked ruins most */
    float hole_ = smoothstep(0.46, 0.56, vn(vWP.xz * 0.28 + vRen * 13.0) + 0.25 * vn(vWP.xz * 1.1)); // roofs partly gone on the houses marked as ruins
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.06, 0.05), hole_ * ru_ * dq_ * 0.9);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.8, 0.82, 0.7), dq_ * 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.3, 0.1) * (0.7 + 0.6 * vn(vWP.xz * 1.7)), dq_ * 0.7 * smoothstep(0.5, 0.7, vn(vWP.xz * 0.45 + vRen * 5.0))); /* plants on the roofs */ } } }
#endif
`;

const inPoly = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

// builds the mask texture and the lookup helpers
export function prepareGreenery(G, world) {
  const N = 320, data = new Uint8Array(N * N * 4), cell = 10, X0 = -1600;
  const idx = (x, y) => { const i = Math.floor((x - X0) / cell), j = Math.floor((y - X0) / cell); return (i < 0 || j < 0 || i >= N || j >= N) ? -1 : j * N + i; };
  for (const [x, y, s] of G.grass || []) { const k = idx(x, y); if (k >= 0) data[k * 4] = Math.max(data[k * 4], Math.round(Math.min(1, 0.55 + s * 0.4) * 255)); }
  for (const [x, y, d] of G.trees || []) { const k = idx(x, y); if (k >= 0) { data[k * 4 + 2] = Math.round(Math.min(1, d) * 255); data[k * 4] = Math.max(data[k * 4], 90); } }
  // parks and gardens (moat gardens are among them)
  for (const gp of G.green_polys || []) {
    const r = gp.ring; if (!r || r.length < 3) continue;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(X0, Math.floor(y0 / cell) * cell); y <= Math.min(1590, y1); y += cell) for (let x = Math.max(X0, Math.floor(x0 / cell) * cell); x <= Math.min(1590, x1); x += cell) {
      if (!inPoly(x + cell / 2, y + cell / 2, r)) continue; const k = idx(x + 1, y + 1); if (k >= 0) data[k * 4] = Math.max(data[k * 4], gp.kind === 'park' || gp.kind === 'garden' ? 255 : 170);
    }
  }
  // the buffer zone: 1.0 inside the Venetian ring (old city), 0.5 elsewhere
  const zr = G.zone && G.zone.rings && G.zone.rings[0];
  let zoneCells = 0;
  if (zr) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of zr) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0 / cell) * cell; y <= y1; y += cell) for (let x = Math.floor(x0 / cell) * cell; x <= x1; x += cell) {
      if (!inPoly(x + cell / 2, y + cell / 2, zr)) continue; const k = idx(x + 1, y + 1); if (k < 0) continue;
      data[k * 4 + 1] = world.inWall(x + cell / 2, y + cell / 2) ? 255 : 128; zoneCells++;
    }
  }
  { // round 12: the houses around the zone (within about 20 m) share its neglect: a faint fringe of the zone mask (0.4 of the full value, so the 1974 schedule applies)
    const z0 = new Uint8Array(N * N); for (let k = 0; k < N * N; k++) z0[k] = data[k * 4 + 1];
    for (let j = 2; j < N - 2; j++) for (let i = 2; i < N - 2; i++) { const k = j * N + i; if (z0[k]) continue; let m = 0; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) m = Math.max(m, z0[k + dj * N + di]); if (m) data[k * 4 + 1] = m > 200 ? 100 : 80; }
  }
  for (const r of G.ruins || []) { // proximity of a ruin object: 14 m
    for (let dy = -14; dy <= 14; dy += cell) for (let dx = -14; dx <= 14; dx += cell) { const k = idx(r.x + dx, r.y + dy); if (k >= 0) data[k * 4 + 3] = Math.max(data[k * 4 + 3], Math.round(255 * (1 - Math.min(1, Math.hypot(dx, dy) / 20)))); }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true; tex.colorSpace = THREE.NoColorSpace;
  GREEN_U.tGreen.value = tex;
  const zoneAt = (x, y) => { const k = idx(x, y); return k < 0 ? 0 : data[k * 4 + 1] / 255; };
  return { tex, zoneAt, zoneCells };
}

// tree entries: add(x, y, type, a, b, s, opt) is the add() of city.js (it applies the scatter mask and cuts windows against buildings).
// type: 0 round crown, 1 cypress, 2 palm, 3 shrub, 4 reed. Returns counts. `items` are the existing entries: the random modern trees end at about 1990.
export function addMeasuredTrees(G, items, add, { hash2, rnd, quality, zoneAt, riverD }) {
  const LOW = quality === 'low', stat = { replaced: 0, cells: 0, zone: 0, entries: 0 };
  for (const q of items) { if (q.to > 2000 && Math.hypot(q.x, q.z) < 1590 && q.type !== 4 && q.type !== 3 || (q.a >= 1878 && q.to > 2000 && Math.hypot(q.x, q.z) < 1590)) { q.to = 1976 + 28 * hash2(q.x * 0.31, q.z * 0.47); stat.replaced++; } }
  const before = () => 0; void before;
  const trees = G.trees || [];
  trees.forEach(([x, y, d], i) => {
    if (LOW && i % 3) return;
    const h = hash2(x * 0.173 + 3, y * 0.291 + 1), h2 = hash2(x * 0.57, y * 0.43 + 9), h3 = hash2(y * 0.77, x * 0.19 + 5);
    if (d < 0.9 && h > d * 1.25) return; // density decides how many cells carry a tree
    const n = d >= 0.99 && h2 > 0.55 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const px = x + (hash2(x + k * 7.1, y) - 0.5) * 8, py = y + (hash2(y + k * 3.3, x) - 0.5) * 8;
      const rv = riverD ? riverD(px, py) : 999;
      let sp, type, s;
      const u = hash2(px * 0.9, py * 1.3);
      if (d < 0.5 || u < 0.12) { sp = 'shrub'; type = 3; s = 0.8 + 0.4 * h3; }
      else if (rv < 70 || u < 0.45) { sp = 'broad'; type = 0; s = 0.95 + 0.45 * h3; }
      else if (u < 0.65) { sp = 'olive'; type = 0; s = 0.72 + 0.2 * h3; }
      else if (u < 0.78) { sp = 'citrus'; type = 0; s = 0.7 + 0.2 * h3; }
      else if (u < 0.9) { sp = 'cypress'; type = 1; s = 0.9 + 0.3 * h3; }
      else { sp = 'datepalm'; type = 2; s = 0.9 + 0.3 * h3; }
      const z = zoneAt ? zoneAt(px, py) : 0;
      if (z > 0) { const uz = hash2(px * 1.7, py * 0.9); if (uz < 0.55) { sp = 'shrub'; type = 3; s = 0.9 + 0.5 * h3; } else if (uz < 0.92) { sp = 'broad'; type = 0; s = 0.55 + 0.3 * h3; } else { sp = 'broad'; type = 0; s = 1.2 + 0.2 * h3; } } // scrub, self-seeded young trees, a few old ones in former yards
      stat.cells++;
      if (z > 0) { // buffer zone: weeds, then shrubs, then the tree itself (estimate)
        stat.zone++;
        const start = z > 0.75 ? 1964 : 1974, span = 2026 - start, t1 = start + 3 + span * (0.04 + 0.22 * h), t2 = t1 + span * (0.18 + 0.2 * h2), t3 = t2 + span * (0.2 + 0.25 * h3);
        if (type === 3) { add(px, py, 4, t1, t2, 0.9, { sp: 'reed' }); add(px, py, 3, t2, 9999, s, { sp: 'shrub' }); stat.entries += 2; }
        else { add(px, py, 4, t1, t2, 0.95, { sp: 'reed' }); add(px, py, 3, t2, t3, 0.85, { sp: 'shrub' }); add(px, py, type, t3, 9999, s, { sp }); add(px + 3, py - 2, 3, t2 + 4, 9999, 0.85, { sp: 'shrub' }); stat.entries += 4; }
      } else {
        const from = 1976 + 40 * hash2(px * 0.21, py * 0.33);
        add(px, py, type, from, 9999, s, { sp }); stat.entries++;
      }
    }
  });
  // round 12: dense, uneven growth over the whole zone (shrubs, young self-seeded trees, thickets and clearings), independent of the 10 m tree cells; growth staged between the zone's start and 2026
  if (zoneAt) {
    const zs = { cells: 0, shrubs: 0, trees: 0 }, n0 = items.length;
    for (let y = -1580; y < 1580; y += 8) for (let x = -1580; x < 1580; x += 8) {
      const z = zoneAt(x + 4, y + 4); if (z <= 0) continue;
      zs.cells++;
      const pa = hash2(Math.floor(x / 34) * 1.3 + 7, Math.floor(y / 34) * 0.9 + 2), pb = hash2(Math.floor(x / 11) * 0.7, Math.floor(y / 11) * 1.1 + 5), dens = Math.min(1, 0.25 + 0.9 * pa * pa + 0.35 * pb) * (z > 0.75 ? 1 : 0.8);
      const hh = hash2(x * 0.37 + 1, y * 0.53 + 3), start = z > 0.75 ? 1964 : 1974, span = 2026 - start;
      if (hh > dens) continue;
      const px = x + hash2(x, y * 1.7) * 8, py = y + hash2(y, x * 2.1) * 8, h2 = hash2(px * 0.9, py * 1.1), h3 = hash2(py * 0.6, px * 0.4 + 9);
      const t1 = start + 4 + span * (0.1 + 0.3 * h2), t2 = t1 + span * (0.2 + 0.3 * h3);
      add(px, py, 3, t1, 9999, 1.1 + 1.0 * h3 + 0.6 * pa, { sp: 'shrub' }); zs.shrubs++;
      if (dens > 0.55) for (let q = 1; q <= (dens > 0.85 ? 3 : 1); q++) { const qa = hash2(px * q, py + q) * 6.28; add(px + Math.cos(qa) * 3.2, py + Math.sin(qa) * 3.2, 3, t1 + 3 * q, 9999, 1.0 + 0.9 * hash2(py * q, px), { sp: 'shrub' }); zs.shrubs++; } // thickets
      if (hh < dens * 0.3 && !LOW) { add(px + 2, py + 1.5, 0, t2, 9999, 0.42 + 0.4 * h2 + 0.25 * pa, { sp: 'broad' }); zs.trees++; }
    }
    for (const r of G.ruins || []) { // inside roofless houses: shrubs and a young tree
      const n = LOW ? 2 : 5;
      for (let k = 0; k < n; k++) { const h = hash2(r.x * 0.7 + k, r.y * 0.3 + k * 3), a = h * 6.28, d = 1 + 5 * hash2(r.y + k, r.x); add(r.x + Math.cos(a) * d, r.y + Math.sin(a) * d, k === 0 ? 0 : 3, 1985 + 20 * h, 9999, k === 0 ? 0.55 : 0.7 + 0.5 * h, { sp: k === 0 ? 'broad' : 'shrub' }); zs.shrubs++; }
    }
    zs.accepted = items.length - n0; stat.extra = zs;
  }
  return stat;
}




