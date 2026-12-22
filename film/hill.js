// hill.js (round 51): Leondari Vouno, the flat-topped hill 6 km south-east of the town, and the castle of La Cava on its narrow neck.
// The hill: real heights (NASA SRTM, data/lacava.json); the cliffs, which that grid of 30 m softens, are made steeper again ("inaccessible on all sides except the south by precipitous cliffs", Jeffery).
// The castle after Jeffery 1918, pp. 207-208: a curtain wall of about 80 feet between two great square towers, the western one with a vaulted hall, a doorway in the angle beside it, a dry ditch cut into
// the rock on the south side, a few houses behind it, cisterns, and in the middle of the plateau the great shaft (12 by 14 feet) that gave the place its name. Peter II began a house here, James I built the castle about 1385.
const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const CAVA = [4200, -4379];

export function makeHill(D) {
  const H = D.h, R = H.length, C = H[0].length, BASE = 141, at = (i, j) => H[Math.min(R - 1, Math.max(0, i))][Math.min(C - 1, Math.max(0, j))];
  const cub = (p0, p1, p2, p3, t) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
  const raw = (x, n) => { const u = (x - D.x0) / D.dx, v = (D.n0 - n) / D.dn, j = Math.floor(u), i = Math.floor(v), q = []; for (let k = -1; k <= 2; k++) q.push(cub(at(i + k, j - 1), at(i + k, j), at(i + k, j + 1), at(i + k, j + 2), u - j)); return cub(q[0], q[1], q[2], q[3], v - i); };
  // metres above the plain; null outside
  return (x, n) => { const dx = x - CAVA[0], dn = n - CAVA[1], r = Math.hypot(dx, dn); if (r > 1080) return null; let h = raw(x, n); const t = (h - 158) / 28; if (t > 0) { const u = Math.min(1, t), p9 = u < 0.44 ? 0.44 * u / 0.44 * 0.96 : u < 0.66 ? 0.4224 + 0.5476 * sst(0.44, 0.66, u) : 0.97 + 0.03 * (u - 0.66) / 0.34; /* 14:45: the cliff a little less steep, so that the 6 m ground mesh can carry it (seen from above it broke into a net of facets) */ h = 158 + 28 * p9 + Math.max(0, h - 186) * 0.25; } /* film edition: 'a perfectly flat stratum of hard rock ... precipitous cliffs' (Jeffery 1918): a slope of fallen stone, then the cliff of the cap, then the level top; the 30 m height grid had rounded it into a dune */ let y = Math.max(0, h - BASE) * (1 - sst(820, 1070, r)); const trench = Math.abs(dn + 14) < 4.5 && Math.abs(dx - 2) < 44 && y > 24 ? 3.2 * (1 - sst(2.6, 4.5, Math.abs(dn + 14))) : 0; y -= trench; return y; };
}

export function hillMesh({ THREE, scene, height, patch }) {
  const S = 6, N = 2 * Math.round(1080 / S) + 1, pos = [], col = [], idx = [], id = new Int32Array(N * N).fill(-1), c = new THREE.Color(), A = new THREE.Color('#c8b98f'), TOP = new THREE.Color('#d3c59d'), SCR = new THREE.Color('#9a9560'), ROCK = new THREE.Color('#c2a878'), ROCK2 = new THREE.Color('#dccba2'), DRY = new THREE.Color('#bca671'), h2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = CAVA[0] - 1080 + j * S, n = CAVA[1] + 1080 - i * S, y = height(x, n); if (y == null) continue; id[i * N + j] = pos.length / 3; pos.push(x, y + 0.02, -n);
    const gx = ((height(x + 6, n) || 0) - (height(x - 6, n) || 0)) / 12, gn = ((height(x, n + 6) || 0) - (height(x, n - 6) || 0)) / 12, sl = Math.hypot(gx, gn), v = h2(i, j), w = h2(Math.floor(i / 7), Math.floor(j / 7));
    c.copy(y < 4 ? DRY : A).lerp(SCR, (y < 34 ? 0.42 : 0.16) * (0.4 + w) * (1 - sst(0.35, 0.7, sl))); if (y > 36) c.lerp(TOP, 0.6); const rk = sst(0.34, 0.7, sl); if (rk > 0) c.lerp(Math.sin(y * 1.9) > 0.1 ? ROCK : ROCK2, rk * 0.92); c.multiplyScalar(0.9 + 0.2 * v); col.push(c.r, c.g, c.b); }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) { const a = id[i * N + j], b = id[i * N + j + 1], d = id[(i + 1) * N + j], e = id[(i + 1) * N + j + 1]; if (a < 0 || b < 0 || d < 0 || e < 0) continue; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); if (patch) m.onBeforeCompile = (s) => { patch(s); s.vertexShader = 'varying float vHy9;\n' + s.vertexShader.replace('void main() {', 'void main() {\nvHy9 = position.y;'); s.fragmentShader = 'varying float vHy9;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ vec2 w = vHzXZ; float a = hzVN(w * 0.035), b = hzVN(w * 0.17 + 5.0), c2 = hzVN(w * 0.9 + 2.0), d2 = hzVN(w * 3.4), g = smoothstep(0.52, 0.72, a * 0.6 + b * 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.29, 0.13), g * 0.42); diffuseColor.rgb *= 0.62 + 0.30 * b + 0.28 * c2 + 0.22 * d2; float st = step(0.80, hzVN(w * 0.55 + 9.0)) * step(0.45, c2); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.57, 0.46), st * 0.55);' +
    /* film edition: what the hill is made of, after Jeffery 1918: layers of conglomerate and beds of sea-shells, covered by a flat stratum of hard rock. Shown on the steep faces; the thickness of each bed is assumed */
    ' vec3 nW9 = inverseTransformDirection(normalize(vNormal), viewMatrix); float st9 = 1.0 - smoothstep(0.62, 0.93, nW9.y); float bed9 = vHy9 + 1.7 * hzVN(w * 0.09) + 0.6 * hzVN(w * 0.55 + 4.0);' +
    ' vec3 cong9 = mix(vec3(0.46, 0.36, 0.24), vec3(0.70, 0.60, 0.43), hzVN(vec2(bed9 * 0.8, 3.0))) * (0.8 + 0.4 * hzVN(w * 1.3 + bed9)); float sh9 = smoothstep(0.74, 0.86, hzVN(vec2(bed9 * 0.5, 11.0))); cong9 = mix(cong9, vec3(0.88, 0.85, 0.77), sh9 * 0.85);' +
    ' float cap9 = smoothstep(36.5, 38.5, vHy9); vec3 capc9 = vec3(0.83, 0.77, 0.63) * (0.80 + 0.32 * hzVN(vec2(w.x + w.y, vHy9 * 2.2) * 0.5)); capc9 *= 1.0 - 0.2 * smoothstep(0.78, 0.92, fract(bed9 * 0.45)); ' +
    ' vec3 rock9 = mix(cong9, capc9, cap9); rock9 *= 1.0 - 0.38 * smoothstep(34.0, 36.6, vHy9) * (1.0 - cap9); diffuseColor.rgb = mix(diffuseColor.rgb, rock9, st9 * 0.94); }'); }; const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh);
  // scrub on the slopes, vines and fruit trees at the western foot ("gardens and vineyard", Hill)
  const G = new THREE.IcosahedronGeometry(1, 1), L = { scrub: ['#6f7546', []], vine: ['#5c7a37', []], tree: ['#57703a', []] };
  const put = (x, n, s, sy, kind) => { const y = height(x, n); if (y != null) L[kind][1].push([x, y + s * sy * (kind === 'scrub' ? 0.25 : 0.55), -n, s, s * sy]); };
  for (let i = 0; i < 560; i++) { const a = h2(i, 1) * 6.283, r = 60 + Math.sqrt(h2(i, 2)) * 780, x = CAVA[0] + Math.cos(a) * r, n = CAVA[1] + Math.sin(a) * r; put(x, n, 0.4 + h2(i, 3) * 0.75, 0.5, 'scrub'); } /* film edition: low cushions of thorn scrub, 0.8 to 2.3 m across (they were balls of up to 4.4 m; one lay before the camera at the shaft like a boulder) */
  for (let i = 0; i < 15; i++) for (let j = 0; j < 18; j++) put(CAVA[0] - 300 + i * 6, CAVA[1] + 20 + j * 4.2, 0.62 + 0.2 * h2(i, j), 1.2, 'vine');
  for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) put(CAVA[0] - 320 - i * 11, CAVA[1] + 24 + j * 9, 1.9 + 0.8 * h2(i, j + 7), 1.05, 'tree');
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), P = new THREE.Vector3(), Z = new THREE.Vector3(), E = new THREE.Euler();
  for (const [hex, A2] of Object.values(L)) { const mt = new THREE.MeshLambertMaterial({ color: hex }); if (patch) mt.onBeforeCompile = (s) => { patch(s); s.vertexShader = s.vertexShader.replace('modelMatrix * vec4(transformed, 1.0)).xz', 'modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xz'); }; const I = new THREE.InstancedMesh(G, mt, A2.length); A2.forEach((b, n) => { q.setFromEuler(E.set(h2(n, 1) * 3, h2(n, 2) * 6, 0)); I.setMatrixAt(n, M.compose(P.set(b[0], b[1], b[2]), q, Z.set(b[3], b[4], b[3]))); }); I.castShadow = true; I.frustumCulled = false; scene.add(I); }
  return { mesh };
}

// the castle, in the masonry of city/royal.js. M: makeMason with the heights of the hill
export function buildCava(M, kit) {
  const [X, N] = CAVA, f = 1385.2, t = 1489.6, { gy } = kit, col = M.colors, W = -22, E = 22; // about 80 feet of wall between the towers
  const tower = (u, r, h, f0, t0) => { M.keep(X + u, N + 1, r, h, f0, t0); };
  tower(W, 7.6, 19, f, 1870); tower(E, 6.8, 16.5, f, t); // the larger one stood as a powder magazine until 1870
  const F = M.frame(X, N + 2, 0); M.box(F, W + 7.6, E - 6.8, -1.5, 1.5, -2, 9.4, col.STONE, f, t); M.merlons(F, (E - W - 14.4) / 2, 1.5, 9.4, col.STONE, f, t, 2.2); M.portal(M.side(F, 0, 1.5), W + 11, 2, 3.4, f, t); for (const s of [-3, 5, 12]) M.flat(M.side(F, 0, 1.5), s - 0.14, s + 0.14, 3, 5, 0.08, col.DARK, f, t);
  { const B = M.frame(X + W + 11, N - 12, 0); M.box(B, -1.5, 1.5, -6, 12, 0.02, 0.3, col.DOOR, f, t, col.DOOR); } // a timber bridge over the ditch
  M.range(X - 6, N + 34, 0.12, 22, 9, 8, f, t, { arcade: [0] }); for (const [u, v, w, d, r] of [[24, 30, 9, 6, 0.3], [30, 46, 8, 6, -0.2], [-28, 44, 10, 6, 0.1]]) M.range(X + u, N + v, r, w, d, 4.4, f, t); // the king's house and a few small ones
  { const S = M.frame(X + 12, N + 120, 0.2); for (const [a, b, c, d] of [[-2.6, 2.6, -2.9, -2.1], [-2.6, 2.6, 2.1, 2.9], [-2.6, -1.8, -2.1, 2.1], [1.8, 2.6, -2.1, 2.1]]) M.box(S, a, b, c, d, -1, 0.9, col.STONE, f, 1870); kit.bd.face([S.p(-1.8, -2.1, 0.12), S.p(1.8, -2.1, 0.12), S.p(1.8, 2.1, 0.12), S.p(-1.8, 2.1, 0.12)], [0, 1, 0], null, col.DARK.clone().multiplyScalar(0.25), f, 1870); } // "La Cava": the great shaft
  M.range(X - 4, N + 33, 0.12, 14, 8, 4, 1378, f); void gy; // the house that Peter II began
}
