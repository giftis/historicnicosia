// Round 16: a building site in real time, at any building of the city, and gunfire for the siege.
// The city's own meshes are cut by a few uniforms (see SITE_GLSL, used in city.js): inside an oriented box nothing above the present course of stones is drawn.
// Everything else (scaffolding one level ahead of the walls, a timber crane with its tread wheel, stone heaps, dust) is drawn here and only while a site is open.
// How a building site looked is an illustration; the building, its place and its date come from the sources.
export const siteUniforms = (THREE) => ({ uBoxOn: { value: 0 }, uBox: { value: new THREE.Vector4() }, uBoxR: { value: new THREE.Vector2(1, 0) }, uBoxP: { value: new THREE.Vector3() } });
export const SITE_DECL = 'uniform float uBoxOn; uniform vec4 uBox; uniform vec2 uBoxR; uniform vec3 uBoxP;';
// uBox: centre x, z, half sizes; uBoxR: cos, sin; uBoxP: ground height, height of the finished walls, how rough the edge is (1 building, 2 broken by an earthquake)
export const SITE_GLSL = `
if (uBoxOn > 0.5) {
  vec2 bq = vWP.xz - uBox.xy; bq = vec2(bq.x * uBoxR.x + bq.y * uBoxR.y, -bq.x * uBoxR.y + bq.y * uBoxR.x);
  if (abs(bq.x) < uBox.z && abs(bq.y) < uBox.w) {
    float bh = vWP.y - uBoxP.x, course = floor(bh / 0.42);
    vec2 cell = floor(bq / 0.85 + 0.5 * mod(course, 2.0)); float ahead = (vn(bq * 0.09 + 3.0) - 0.5) * 3.4 * uBoxP.z, stoneN = h21(cell + course * 17.0) * 0.9 * uBoxP.z; // some parts of a wall are always further on than others; the edge follows single stones
    float top = uBoxP.y + ahead - stoneN;
    if (bh > max(0.25, top)) discard;
    float fresh = exp(-max(top - bh, 0.0) * 0.7); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.70, 0.52) * (0.86 + 0.28 * h21(cell + course * 5.0)), fresh * 0.55); // newly cut stone is paler
  }
}`;

const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rng = (a) => () => { a = (a * 16807) % 2147483647; return a / 2147483647; };

/** Soft round puffs that live on the graphics card: each has a birth time, a start, a velocity; used for dust and gun smoke. */
export function createPuffs(THREE, scene, N = 160) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(N * 3), V = new Float32Array(N * 3), B = new Float32Array(N * 4).fill(-99), C = new Float32Array(N * 4); let k = 0;
  const A = (a, n) => { const q = new THREE.BufferAttribute(a, n); q.setUsage(THREE.DynamicDrawUsage); return q; }; g.setAttribute('position', A(P, 3)); g.setAttribute('aV', A(V, 3)); g.setAttribute('aB', A(B, 4)); g.setAttribute('aC', A(C, 4));
  const U = { uT: { value: 0 }, uH: { value: 800 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute vec3 aV; attribute vec4 aB, aC; uniform float uT, uH; varying vec4 vC; varying float vS; void main(){ float a = (uT - aB.x) / aB.y; vS = fract(aB.x * 7.13); vC = aC; if (a < 0.0 || a > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
      float s = (uT - aB.x), slow = (1.0 - exp(-s * 1.4)) / 1.4; vec3 p = position + vec3(aV.x * slow, aV.y * slow + s * 0.35, aV.z * slow) + vec3(0.5, 0.0, 0.25) * s; vC.a *= smoothstep(0.0, 0.06, a) * pow(1.0 - a, 1.3); vec4 mv = viewMatrix * vec4(p, 1.0); gl_PointSize = min(420.0, mix(aB.z, aB.w, sqrt(a)) * uH / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec4 vC; varying float vS; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q), c = n(q * 2.2 + vS * 40.0) * 0.6 + n(q * 5.0 + vS * 90.0) * 0.4, a = smoothstep(1.0, 0.25, r + (c - 0.5) * 0.75); if (a < 0.01) discard; float lit = 0.80 + 0.34 * smoothstep(0.7, -0.7, q.y + q.x * 0.4) * c; gl_FragColor = vec4(vC.rgb * lit, vC.a * a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const mesh = new THREE.Points(g, m); mesh.frustumCulled = false; mesh.renderOrder = 7; mesh.visible = false; scene.add(mesh); let last = -99, dirty = false;
  return { mesh, add(t, x, y, z, vx, vy, vz, life, s0, s1, r, gg, b, a) { P.set([x, y, z], k * 3); V.set([vx, vy, vz], k * 3); B.set([t, life, s0, s1], k * 4); C.set([r, gg, b, a], k * 4); k = (k + 1) % N; last = Math.max(last, t + life); dirty = true; },
    update(t) { U.uT.value = t; U.uH.value = innerHeight * 1.1; mesh.visible = t < last; if (dirty) { for (const q of ['position', 'aV', 'aB', 'aC']) g.attributes[q].needsUpdate = true; dirty = false; } return mesh.visible; } };
}

export function createSites({ THREE, scene, U, groundAt, puffs, occupied }) {
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a5a38, roughness: 1 }), stone = new THREE.MeshStandardMaterial({ color: 0xcbb389, roughness: 1 }), tiles = new THREE.MeshStandardMaterial({ color: 0xa65a3c, roughness: 0.9 }), box = new THREE.BoxGeometry(1, 1, 1);
  let S = null; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), Pv = new THREE.Vector3(), Sc = new THREE.Vector3(), col = new THREE.Color();
  const mesh = (list, mat, R) => { const im = new THREE.InstancedMesh(box, mat, Math.max(1, list.length)); list.forEach((q, i) => { E.set(q[6] || 0, q[7] || 0, q[8] || 0, 'YXZ'); Q.setFromEuler(E); Pv.set(q[0], q[1], q[2]); Sc.set(q[3], q[4], q[5]); im.setMatrixAt(i, M.compose(Pv, Q, Sc)); im.setColorAt(i, col.setScalar(0.72 + R() * 0.5)); }); im.frustumCulled = false; return im; };
  /** b: { x, n, w, d, rot (radians, world y), h }, o: { mode: 'build' | 'rebuild' | 'quake', from: 0..1 } */
  function open(b, o = {}) {
    close(); const R = rng(Math.round(Math.abs(b.x * 13 + b.n * 7)) + 11), g = groundAt(b.x, -b.n), H = b.h, root = new THREE.Group(); root.position.set(b.x, g, -b.n); root.rotation.y = b.rot || 0; scene.add(root);
    const hw = b.w / 2 + 0.6, hd = b.d / 2 + 0.6, pad = o.pad || 0; U.uBox.value.set(b.x, -b.n, hw + 0.4 + pad, hd + 0.4 + pad); U.uBoxR.value.set(Math.cos(b.rot || 0), -Math.sin(b.rot || 0)); U.uBoxP.value.set(g, o.mode === 'build' || o.mode === 'rebuild' ? H * (o.from || 0) : H * 2, o.mode === 'quake' ? 2 : o.rough0 || 1); U.uBoxOn.value = 1; /* round 95: a building site cuts from its first frame (it opens before the camera comes, and opens again on arrival) */
    S = { b, o, g, H, root, dustAt: 0 };
    if (o.mass != null ? o.mass : (occupied && !occupied(b))) { S.mass = new THREE.Mesh(box, stone); S.mass.scale.set(b.w, 0.05, b.d); S.mass.position.y = 0.025; S.mass.castShadow = S.mass.receiveShadow = true; root.add(S.mass);
      { /* film edition (22.12.2026): where a building has no model of its own, the site showed a blank block growing inside the scaffold. Now walls stand there, course by course, with the
           openings of a door and of windows left free, and a flat roof at the end. Assumed: where the openings are */
        const T = 0.6, ch = 0.5, nC = Math.ceil(H / ch), st = H / Math.max(1, Math.round(H / 3.3)), C = [];
        const side = (len, mid, door) => { const nb = Math.max(1, Math.round(len / 3.4)), bw = len / nb, ww = Math.min(1.25, bw * 0.42), ys = mid - Math.floor(mid / st) * st, win = ys > 1.0 && ys < 2.45 && H - mid > 0.6, dr = door && mid < 2.35, out = []; if (!win && !dr) return [[0, len]]; let a = -len / 2;
          for (let k = 0; k < nb; k++) { const c0 = -len / 2 + k * bw + bw / 2, isD = dr && k === Math.floor(nb / 2), o = isD ? 1.5 : win && !(door && mid < 2.35 && k === Math.floor(nb / 2)) ? ww : 0; if (!o) continue; out.push([(a + c0 - o / 2) / 2, c0 - o / 2 - a]); a = c0 + o / 2; } out.push([(a + len / 2) / 2, len / 2 - a]); return out.filter((q) => q[1] > 0.05); };
        for (let i = 0; i < nC; i++) { const y0 = i * ch, y1 = Math.min(H, y0 + ch), mid = (y0 + y1) / 2, L = [];
          for (const sg of [1, -1]) { for (const [c, l] of side(b.w, mid, sg > 0)) L.push([c, mid, sg * (b.d / 2 - T / 2), l, y1 - y0, T, 0, 0, 0]); for (const [c, l] of side(b.d - 2 * T, mid, false)) L.push([sg * (b.w / 2 - T / 2), mid, c, T, y1 - y0, l, 0, 0, 0]); }
          const m = mesh(L, stone, R); m.visible = false; m.castShadow = m.receiveShadow = true; root.add(m); C.push({ y1, m }); }
        S.shell = C; if (!b.roof) { S.cap = new THREE.Mesh(box, stone); S.cap.scale.set(b.w + 0.3, 0.24, b.d + 0.3); S.cap.position.y = H + 0.12; S.cap.visible = false; S.cap.castShadow = true; root.add(S.cap); } } if (b.roof) { const v = [-0.5, 0, -0.5, 0.5, 1, 0, 0.5, 0, -0.5, -0.5, 0, -0.5, -0.5, 1, 0, 0.5, 1, 0, -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 1, 0, -0.5, 0, 0.5, 0.5, 1, 0, -0.5, 1, 0, -0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 1, 0, 0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 1, 0], rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); rg.computeVertexNormals(); rg.addGroup(0, 12, 0); rg.addGroup(12, 6, 1); S.roof = new THREE.Mesh(rg, [tiles, stone]); S.roof.scale.set(b.w * 1.02, H * 0.32, b.d * 1.08); S.roof.position.y = H * 0.68; S.roof.visible = false; S.roof.castShadow = true; root.add(S.roof); } } /* round 94: a church (the convent of St Dominic) has walls and a pitched roof, not a plain box */ /* round 81: where no building of the city stands in the box (a building of the scene only), the site raises or takes down its own plain stone mass, so the scaffolding is never empty */
    if (S.mass && b.merlons) { const L = [], m = (x, z) => L.push([x, H + 0.45, z, 0.7, 0.9, 0.7, 0, 0, 0]), nx = Math.max(2, Math.round(b.w / 1.5)), nz = Math.max(2, Math.round(b.d / 1.5)); for (let i = 0; i < nx; i++) { const x = -b.w / 2 + 0.35 + (b.w - 0.7) * i / (nx - 1); m(x, b.d / 2 - 0.35); m(x, -b.d / 2 + 0.35); } for (let i = 1; i < nz - 1; i++) { const z = -b.d / 2 + 0.35 + (b.d - 0.7) * i / (nz - 1); m(b.w / 2 - 0.35, z); m(-b.w / 2 + 0.35, z); } S.merl = mesh(L, stone, R); S.merl.visible = false; S.merl.castShadow = true; root.add(S.merl); } /* round 95: a tower of its own has its battlements once it is finished */
    if (o.mode === 'quake' || o.mode === 'ruin') { const L = []; for (let i = 0; i < 46; i++) { const side = R() < 0.5, s = R() < 0.5 ? -1 : 1, k = 0.5 + R() * 1.1; L.push([side ? s * (hw + 0.5 + R() * 4) : (R() - 0.5) * b.w, k * 0.35, side ? (R() - 0.5) * b.d : s * (hd + 0.5 + R() * 4), k * 1.3, k * 0.8, k, R(), R() * 6, R()]); } S.rubble = mesh(L, stone, R); root.add(S.rubble); return; }
    const L = [], lv = Math.max(2, Math.ceil(H / 2.3)), dh = 2.3, gap = 1.3, X = hw + gap, Z = hd + gap;
    const face = (ax, az, bx, bz) => { const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2.9)), a = Math.atan2(-(bz - az), bx - ax), ox = -(bz - az) / len * 1.1, oz = (bx - ax) / len * 1.1;
      for (let l = 0; l < lv; l++) { for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; L.push([x + (R() - 0.5) * 0.12, l * dh + dh / 2 + 0.15, z, 0.17, dh + 0.5, 0.17, (R() - 0.5) * 0.05, 0, (R() - 0.5) * 0.05]); }
        L.push([(ax + bx) / 2, l * dh + dh - 0.1, (az + bz) / 2, len, 0.13, 0.13, 0, a, 0]);
        for (let i = 0; i < n; i++) if (R() < 0.72) L.push([ax + (bx - ax) * (i + 0.5) / n - ox * 0.45, l * dh + dh + 0.02, az + (bz - az) * (i + 0.5) / n - oz * 0.45, len / n * 0.98, 0.08, 1.15, 0, a, 0]);
        for (let i = l % 2; i < n; i += 2) L.push([ax + (bx - ax) * (i + 0.5) / n, l * dh + dh / 2, az + (bz - az) * (i + 0.5) / n, Math.hypot(len / n, dh), 0.1, 0.1, 0, a, (l % 4 < 2 ? 1 : -1) * Math.atan2(dh, len / n)]); } };
    face(-X, Z, X, Z); face(X, Z, X, -Z); if (o.mode !== 'rebuild' && o.mode !== 'restore') { face(X, -Z, -X, -Z); face(-X, -Z, -X, Z); } // a repair has scaffolding on two sides only
    L.sort((p, q) => (p[1] - p[4] / 2) - (q[1] - q[4] / 2)); S.low = L.map((q) => q[1] - q[4] / 2); S.scaf = mesh(L, wood, R); S.scaf.count = 0; S.scaf.castShadow = false; root.add(S.scaf);
    // heaps of cut stone and timber on the open side
    const G = []; for (let h = 0; h < 3; h++) { const cx = X + 4 + R() * 3, cz = -Z + (h + 0.5) * (2 * Z / 3); [[4, 3], [3, 2], [2, 1]].forEach((rw, l) => { for (let i = 0; i < rw[0]; i++) for (let j = 0; j < rw[1]; j++) G.push([cx + (i - (rw[0] - 1) / 2) * 0.66 + (R() - 0.5) * 0.1, 0.17 + l * 0.33, cz + (j - (rw[1] - 1) / 2) * 0.5 + (R() - 0.5) * 0.08, 0.58 + R() * 0.08, 0.31, 0.4 + R() * 0.06, (R() - 0.5) * 0.06, (R() - 0.5) * 0.35, (R() - 0.5) * 0.06]); }); } /* round 94: loose piles of small cut stones (before: neat stacks of large blocks that looked like crates) */ S.heap = mesh(G, stone, R); root.add(S.heap);
    const T = []; for (let i = 0; i < 9; i++) T.push([-X - 4, 0.2 + Math.floor(i / 4) * 0.3, (i % 4) * 0.42 + Z * 0.3, 7, 0.26, 0.26, 0, 1.3 + (R() - 0.5) * 0.06, 0]); S.beams = mesh(T, wood, R); root.add(S.beams);
    // the crane: a mast with two stays, an arm, a tread wheel, a rope with a block of stone
    const C = new THREE.Group(), mh = H + 7, al = Math.min(hw, 14) + 5, c = (x, y, z, sx, sy, sz, rx, ry, rz) => { const q = new THREE.Mesh(box, wood); q.position.set(x, y, z); q.scale.set(sx, sy, sz); q.rotation.set(rx || 0, ry || 0, rz || 0); C.add(q); return q; };
    C.position.set(X + 3.2, 0, Z * 0.35); c(0, mh / 2, 0, 0.5, mh, 0.5); c(1.6, mh * 0.3, 0, 0.26, mh * 0.64, 0.26, 0, 0, 0.26); c(0, mh * 0.3, 1.6, 0.26, mh * 0.64, 0.26, -0.26); const arm = new THREE.Group(); arm.position.y = mh; C.add(arm);
    const ar = new THREE.Mesh(box, wood); ar.scale.set(al, 0.34, 0.34); ar.position.x = -al / 2 + 1.5; ar.rotation.z = -0.12; arm.add(ar); const wheel = new THREE.Group(), rim = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.12, 5, 22), wood), rim2 = rim.clone(); rim.position.z = -0.6; rim2.position.z = 0.6; wheel.add(rim, rim2); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, q = new THREE.Mesh(box, wood); q.scale.set(0.12, 0.3, 1.3); q.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0); q.rotation.z = a; wheel.add(q); } for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(box, wood); q.scale.set(3.7, 0.12, 0.12); q.rotation.z = i * 1.047; wheel.add(q); } wheel.position.set(2.1, 2.3, 0); C.add(wheel);
    const rope = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: 0x5b4a32, roughness: 1 })), load = new THREE.Mesh(box, stone); rope.scale.set(0.07, 1, 0.07); load.scale.set(1.3, 0.8, 1); arm.add(rope, load); root.add(C); Object.assign(S, { crane: C, arm, rope, load, wheel, al, mh });
  }
  function close() { if (!S) return; scene.remove(S.root); S.root.traverse((q) => { if (q.isInstancedMesh) q.dispose(); else if (q.geometry && q.geometry !== box) q.geometry.dispose(); }); U.uBoxOn.value = 0; S = null; }
  function update(p, t, dt) { // p 0..1: how far the work has come
    if (!S) return; const ms = (h) => { if (!S.mass) return; const y = Math.max(0.05, Math.min(S.H, h)), yw = S.roof ? Math.min(y, S.H * 0.68) : y; if (S.shell) { S.mass.scale.y = 0.12; S.mass.position.y = 0.06; for (const c of S.shell) c.m.visible = yw >= c.y1 - 0.03; if (S.cap) S.cap.visible = y > S.H * 0.985; } else { S.mass.scale.y = yw; S.mass.position.y = yw / 2; } if (S.roof) S.roof.visible = y > S.H * 0.97; if (S.merl) S.merl.visible = y > S.H * 0.97; }; /* round 94: the roof comes last and goes first */ const R = Math.random, b = S.b, o = S.o, cr = Math.cos(b.rot || 0), sr = Math.sin(b.rot || 0), W = (x, z) => [b.x + x * cr + z * sr, -b.n - x * sr + z * cr], edge = () => { const s = R() < 0.5; return s ? W((R() < 0.5 ? -1 : 1) * b.w / 2, (R() - 0.5) * b.d) : W((R() - 0.5) * b.w, (R() < 0.5 ? -1 : 1) * b.d / 2); };
    if (o.mode === 'quake') { const k = ease(0.05, 0.22, p); U.uBoxP.value.y = S.H * (1.25 - 0.47 * k); ms(S.H * (1 - 0.47 * k)); U.uBoxP.value.z = 2.2 * k; S.rubble.visible = p > 0.08; S.rubble.scale.y = 0.2 + 0.8 * ease(0.08, 0.2, p); S.dustAt -= dt; if (S.dustAt <= 0 && p < 0.45) { S.dustAt = 0.05; const q = edge(), big = p < 0.22 ? 1 : 0.5; puffs.add(t, q[0], S.g + (p < 0.22 ? R() * S.H : 1), q[1], (R() - 0.5) * 7, R() * 2, (R() - 0.5) * 7, 4 + R() * 3, 3, 15 * big + 5, 0.62, 0.53, 0.40, 0.5 * big); } return; }
    if (o.mode === 'ruin') { const k = ease(0.2, 1, p); U.uBoxP.value.y = S.H * (1.3 - 1.2 * k); ms(S.H * (1.3 - 1.2 * k)); U.uBoxP.value.z = 1.4; S.rubble.visible = p > 0.1; S.rubble.scale.y = 0.15 + 0.95 * k; S.dustAt -= dt; if (S.dustAt <= 0 && p < 0.95) { S.dustAt = 0.09; const q = edge(); puffs.add(t, q[0], S.g + Math.max(0.5, S.H * (1 - k) * R()), q[1], (R() - 0.5) * 4, R() * 1.5, (R() - 0.5) * 4, 3.5 + R() * 2.5, 2, 11, 0.66, 0.57, 0.44, 0.42); } return; } // taken down from the top, course by course
    const cut = o.mode !== 'restore', p0 = o.from || 0, q = ease(0.04, 0.82, p), lim = S.H * (p0 + (1.16 - p0) * q), up = ease(0.84, 1, p), done = p >= 0.84;
    U.uBoxP.value.y = done || !cut ? 1e4 : lim; U.uBoxP.value.z = o.rough0 ? o.rough0 + (1 - o.rough0) * Math.min(1, q * 2.5) : 1; /* round 95: a rebuilding after an earthquake starts from the broken edge it left */ ms(done || !cut ? S.H : lim); // finished: nothing is cut any more
    const top = done ? S.H * 1.1 * (1 - up) : lim + 1.2; let n = 0; while (n < S.low.length && S.low[n] < top) n++; S.scaf.count = n; // always a little ahead of the walls; at the end it comes down from the top
    const a = t * 0.55, sw = Math.sin(a * 0.9) * 0.75 - 0.2, cyc = (t * 0.11) % 1, y0 = -S.mh + 1, y1 = Math.min(-3, lim - S.mh + 2.5), ly = cyc < 0.6 ? y0 + (y1 - y0) * ease(0, 0.55, cyc) : y1 + (y0 - y1) * ease(0.72, 1, cyc);
    S.arm.rotation.y = sw; S.wheel.rotation.z = cyc < 0.6 ? cyc * 22 : 13 - cyc * 8; S.load.position.set(-S.al + 2.2, ly, 0); S.load.rotation.y = Math.sin(t) * 0.3; S.load.visible = cyc < 0.68; S.rope.position.set(-S.al + 2.2, ly / 2 + 0.3, 0); S.rope.scale.y = Math.max(0.5, -ly); S.crane.visible = p < 0.93 && !o.light; S.heap.visible = p < 0.95 && !o.light; S.heap.scale.y = 1 - 0.75 * q; S.beams.visible = p < 0.9; /* round 90: light: a house of timber, no stone crane, no heaps of cut stone */
    S.dustAt -= dt; if (S.dustAt <= 0 && !done) { S.dustAt = (cut ? 0.16 : 0.5) + R() * 0.2; const e = edge(); puffs.add(t, e[0], S.g + Math.max(0.5, lim) - 0.3, e[1], (R() - 0.5) * 2, 0.4, (R() - 0.5) * 2, 2.6 + R() * 2, 1, 6, 0.80, 0.71, 0.56, 0.30); }
  }
  return { open, close, update, get active() { return !!S; }, get window() { return [S && S.o.since != null ? S.o.since : -1e9, S && S.o.until != null ? S.o.until : 1e9]; } }; // the years in which the building stands: the city shown stays inside them while the site is open
}

/** Guns on the Ottoman forts: a flash, a bank of white smoke, and a moment later earth flying up at the rampart. Nobody is shown. */
export function createGuns({ THREE, scene, groundAt, puffs }) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(0.25, 'rgba(255,196,96,.9)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv), fl = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.visible = false; s.renderOrder = 8; scene.add(s); fl.push({ s, t: -9 }); }
  const hits = []; let next = 0, k = 0;
  return { update(t, pairs, rate = 1) { // pairs: [[fort x, n], [target x, n]]
      const R = Math.random; if (pairs && t > next) { next = t + (0.35 + R() * 1.1) / rate; const [a, b] = pairs[Math.floor(R() * pairs.length)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, un = (b[1] - a[1]) / l, off = (R() - 0.5) * 22, gx = a[0] + ux * 9 - un * off, gn = a[1] + un * 9 + ux * off, y = groundAt(gx, -gn) + 4;
        const f = fl[k++ % fl.length]; f.t = t; f.s.position.set(gx, y, -gn); for (let i = 0; i < 7; i++) puffs.add(t + i * 0.03, gx + ux * i * 1.2, y, -(gn + un * i * 1.2), ux * (10 - i) + (R() - 0.5) * 3, 0.8 + R(), -un * (10 - i) + (R() - 0.5) * 3, 5 + R() * 4, 2.5, 13 + R() * 5, 0.86, 0.85, 0.82, 0.6);
        hits.push({ t: t + l / 260, x: b[0] + (R() - 0.5) * 46, n: b[1] + (R() - 0.5) * 22 }); }
      for (let i = hits.length - 1; i >= 0; i--) if (t >= hits[i].t) { const q = hits.splice(i, 1)[0], y = groundAt(q.x, -q.n) + 1; for (let j = 0; j < 6; j++) puffs.add(t, q.x, y, -q.n, (R() - 0.5) * 6, 5 + R() * 6, (R() - 0.5) * 6, 2.6 + R() * 2, 1.4, 8 + R() * 4, 0.50, 0.39, 0.26, 0.62); }
      for (const f of fl) { const a = t - f.t; f.s.visible = a >= 0 && a < 0.14; if (f.s.visible) { const z = 9 + a * 40; f.s.scale.set(z, z, 1); f.s.material.opacity = 1 - a / 0.14; } } },
    stop() { for (const f of fl) f.s.visible = false; hits.length = 0; } };
}
