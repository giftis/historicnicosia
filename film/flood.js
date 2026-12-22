// Round 16: floods that behave like water. The water starts at a source, spreads over a 5 m grid (cheapest path first: the river bed and the ditch carry it
// fast, streets faster than open ground, slopes slow it down, houses stand in its way and the ramparts let it through only at a gate). Every cell knows
// when the water arrives, how deep it gets and which way it flows; the shader plays that back: a ragged front, flowing mud, foam at the edge and round the houses.
//   1330: trees block the Bridge of the Seneschal, the river backs up and runs into the streets (Machairas).
//   1859: the river leaves its banks, crosses the fields, stands against the walls, enters by the open Paphos Gate and follows the old bed (Peristianis, Salvator).
// The source gives these places, not the extent of the water: how far it reaches is our estimate.
const CELL = 5;
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };

class Heap { // smallest key first
  constructor() { this.k = []; this.v = []; }
  push(k, v) { const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v); while (i > 0) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = k; V[i] = v; }
  pop() { const K = this.k, V = this.v, r = V[0], k = K.pop(), v = V.pop(), n = K.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = k; V[i] = v; } return r; }
  get size() { return this.k.length; }
}

/** o: { world, flags(x, n), F, blocks: [[x, z, r, h, from, to]], year, st, box: [x0, n0, x1, n1], gates: [{x, n, r}], oldBed(x, n) -> bool, seeds: [{x, n, a, s}], max, spread } */
export function solveFlood(o) {
  const [X0, Y0, X1, Y1] = o.box, nx = Math.ceil((X1 - X0) / CELL) + 1, ny = Math.ceil((Y1 - Y0) / CELL) + 1, n = nx * ny;
  const G = new Float32Array(n), C = new Uint8Array(n), A = new Float32Array(n).fill(1e9), S = new Float32Array(n), r = o.world.res();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { // 0 open, 1 street, 2 house, 3 rampart, 4 bed, 5 ditch
    const x = X0 + i * CELL, y = Y0 + j * CELL, q = o.world.sample(x, y, o.st, r), k = j * nx + i; G[k] = q.h;
    const f = o.flags(x, y); let c = f & o.F.ROAD ? 1 : 0;
    if (q.ramp > 0.05) c = 3; else if (q.moat > 0.3) c = 5; else if (q.carve > 0.35 || q.bed > 0.2 || o.oldBed(x, y)) c = 4;
    C[k] = c;
  }
  for (const [bx, bz, br, , f, t] of o.blocks) { if (f > o.year || t <= o.year) continue; const by = -bz, i0 = Math.ceil((bx - br - X0) / CELL), i1 = Math.floor((bx + br - X0) / CELL), j0 = Math.ceil((by - br - Y0) / CELL), j1 = Math.floor((by + br - Y0) / CELL);
    for (let j = Math.max(0, j0); j <= Math.min(ny - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(nx - 1, i1); i++) { const k = j * nx + i; if (C[k] !== 4 && Math.hypot(X0 + i * CELL - bx, Y0 + j * CELL - by) <= br) C[k] = 2; } }
  for (const g of o.gates || []) { // the passage through the earth rampart: a level way from the foot of the wall outside to the street inside
    const gr = (s) => o.world.sample(g.x + g.nx * s, g.n + g.ny * s, o.st, r).h, lo = Math.min(gr(g.len), gr(-g.len));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const dx = X0 + i * CELL - g.x, dy = Y0 + j * CELL - g.n, al = dx * g.nx + dy * g.ny, ac = Math.abs(dx * -g.ny + dy * g.nx); if (Math.abs(al) <= g.len && ac <= g.w) { const k = j * nx + i; C[k] = 4; G[k] = Math.min(G[k], lo + 0.1); } } }
  const COST = [1.0, 0.5, 0, 0, 0.05, 0.22], WANT = [0.5, 0.6, 0, 0, 1.5, 2.2], hp = new Heap();
  for (const s of o.seeds) { const i = Math.round((s.x - X0) / CELL), j = Math.round((s.n - Y0) / CELL); if (i < 0 || j < 0 || i >= nx || j >= ny) continue; const k = j * nx + i; if (s.a < A[k]) { A[k] = s.a; S[k] = s.s; hp.push(s.a, k); } }
  const done = new Uint8Array(n), DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1];
  while (hp.size) {
    const k = hp.pop(); if (done[k]) continue; done[k] = 1; if (A[k] > o.max * 1.12) continue;
    const i = k % nx, j = (k / nx) | 0;
    for (let d = 0; d < 8; d++) {
      const a = i + DI[d], b = j + DJ[d]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const q = b * nx + a, c = C[q]; if (done[q] || c === 2 || c === 3) continue;
      const L = CELL * (d < 4 ? 1 : 1.4142), dep = S[k] - G[k], up = Math.max(0, G[q] - S[k] + 0.1);
      const cost = COST[c] * L * (c < 4 ? (0.65 + 0.8 * vn((X0 + a * CELL) / 34, (Y0 + b * CELL) / 34)) * o.spread(X0 + a * CELL, Y0 + b * CELL) : 1) * (1 + 14 * up);
      const na = A[k] + cost; if (na >= A[q]) continue;
      A[q] = na; S[q] = Math.max(G[q] + 0.14, S[k] - 0.004 * L - Math.max(0, dep - WANT[c]) * 0.03 * L); hp.push(na, q);
    }
  }
  const wet = (k) => A[k] <= o.max * 1.1;
  for (let pass = 0; pass < 10; pass++) { const T = S.slice(); for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (!wet(k)) continue; let s = T[k] * 2, w = 2; for (let d = 0; d < 4; d++) { const q = (j + DJ[d]) * nx + i + DI[d]; if (wet(q)) { s += T[q]; w++; } } S[k] = Math.max(s / w, G[k] + 0.1); } }
  // houses stand in the water: their cells take the level around them, so the surface goes on to the walls
  const HA = new Float32Array(n), near = new Float32Array(n);
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; let s = 0, a = 0, w = 0, b = 0; for (let d = 0; d < 8; d++) { const q = (j + DJ[d]) * nx + i + DI[d]; if (wet(q)) { s += S[q]; a += A[q]; w++; } if (C[q] === 2 || C[q] === 3) b++; } near[k] = b / 8; if (!wet(k) && C[k] === 2 && w) { HA[k] = 1; S[k] = s / w; G[k] = Math.min(G[k], S[k] - 0.3); near[k] = 1; A[k] = a / w; } }
  const id = new Int32Array(n).fill(-1), pos = [], aw = [], fl = [], idx = []; let m = 0;
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (!wet(k)) continue; id[k] = m++;
    let gx = 0, gy = 0; for (let d = 0; d < 4; d++) { const q = (j + DJ[d]) * nx + i + DI[d]; if (wet(q)) { gx += DI[d] * (A[q] - A[k]); gy += DJ[d] * (A[q] - A[k]); } } const l = Math.hypot(gx, gy) || 1, sp = C[k] === 4 ? 1 : C[k] === 1 ? 0.75 : 0.4;
    const e = A[k] / o.max, dep = Math.max(0.1, S[k] - G[k]) * (1 - Math.min(1, Math.max(0, (e - 0.75) / 0.3)) * 0.8);
    pos.push(X0 + i * CELL, G[k], -(Y0 + j * CELL)); aw.push(e, dep, near[k]); fl.push(gx / l * sp, -gy / l * sp); }
  for (let j = 1; j < ny - 2; j++) for (let i = 1; i < nx - 2; i++) { const k = j * nx + i, a = id[k], b = id[k + 1], c = id[k + nx], d = id[k + nx + 1]; if (a >= 0 && b >= 0 && c >= 0) idx.push(a, b, c); if (b >= 0 && d >= 0 && c >= 0) idx.push(b, d, c); }
  return { pos, aw, fl, idx, at: (x, y) => { const i = Math.round((x - X0) / CELL), j = Math.round((y - Y0) / CELL); if (i < 0 || j < 0 || i >= nx || j >= ny) return null; const k = j * nx + i; return { e: A[k] / o.max, s: S[k], g: G[k], c: C[k] }; } };
}

export function floodMesh(THREE, sol, { hdrTex, sunDir, uTime }) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sol.pos, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(sol.aw, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(sol.fl, 2)); g.setIndex(sol.idx); g.computeBoundingSphere();
  const U = { uP: { value: 0 }, uFall: { value: 0 }, uStorm: { value: 1 }, uTime, tHdr: { value: hdrTex }, uSun: { value: sunDir.clone().normalize() } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    vertexShader: `attribute vec3 aW; attribute vec2 aF; uniform float uP, uFall; varying vec3 vW, vA; varying vec2 vF; varying float vD;
void main(){ float q = smoothstep(aW.x - 0.01, aW.x + 0.14, uP * 1.16); vD = aW.y * q * (1.0 - uFall); vA = aW; vF = aF; vec3 p = position; p.y += vD + 0.18; vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `precision highp float; uniform float uP, uFall, uTime, uStorm; uniform sampler2D tHdr; uniform vec3 uSun; varying vec3 vW, vA; varying vec2 vF; varying float vD;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
float waves(vec2 p){ return n(p * 0.16) * 0.5 + n(p * 0.43 + 7.0) * 0.32 + n(p * 1.15 + 3.0) * 0.18; }
void main(){
  vec2 q = vW.xz; float rag = (n(q * 0.11) - 0.5) * 0.075 + (n(q * 0.37) - 0.5) * 0.04;
  float lead = uP * 1.16 - vA.x + rag, rim = 1.0 - vA.x + rag * 1.3 - uFall * 1.05; // behind the moving front; inside the furthest edge
  float body = smoothstep(0.0, 0.028, lead) * smoothstep(0.0, 0.035, rim), damp = smoothstep(-0.05, 0.01, lead) * smoothstep(-0.07, 0.0, rim);
  if (damp < 0.01) discard;
  vec2 fl = vF * 9.0; float t0 = fract(uTime * 0.16), t1 = fract(t0 + 0.5), w = abs(t0 * 2.0 - 1.0); // two copies of the pattern, moved by the current, faded into each other
  vec2 qa = q - fl * t0, qb = q - fl * t1 + 31.0; float e = 1.4;
  float a = mix(waves(qa), waves(qb), w), ax = mix(waves(qa + vec2(e, 0.0)), waves(qb + vec2(e, 0.0)), w), az = mix(waves(qa + vec2(0.0, e)), waves(qb + vec2(0.0, e)), w);
  float dist = length(cameraPosition - vW), amp = 1.5 / (1.0 + dist / 260.0);
  vec3 N = normalize(vec3((a - ax) * amp, 1.0, (a - az) * amp)), V = normalize(cameraPosition - vW);
  float F = 0.05 + 0.95 * pow(1.0 - max(dot(N, V), 0.0), 4.0); vec3 R = reflect(-V, N); R.y = abs(R.y);
  vec3 sky = min(texture2D(tHdr, vec2(atan(R.z, R.x) * 0.15915494 + 0.5, asin(clamp(R.y, -1.0, 1.0)) * 0.31830989 + 0.5)).rgb, vec3(1.6)) * mix(1.0, 0.62, uStorm);
  float deep = smoothstep(0.15, 1.7, vD), streak = n(vec2(dot(qa, normalize(vF + 1e-4)) * 0.05, dot(qa, normalize(vec2(-vF.y, vF.x) + 1e-4)) * 0.55));
  vec3 mud = mix(vec3(0.43, 0.315, 0.195), vec3(0.235, 0.175, 0.115), deep); mud *= 0.82 + 0.36 * a; mud = mix(mud, vec3(0.50, 0.40, 0.28), smoothstep(0.62, 0.9, streak) * 0.35);
  sky = mix(sky, vec3(dot(sky, vec3(0.333))) * vec3(1.03, 1.0, 0.97), 0.35); // a muddy river mirrors a grey sky, not a blue one
  float far = smoothstep(120.0, 620.0, dist); // from afar water is told from earth by its shine: more sky, larger and slower patterns
  mud = mix(mud, vec3(0.47, 0.43, 0.375) * (0.8 + 0.42 * smoothstep(0.3, 0.75, n(qa * 0.045) * 0.6 + n(qb * 0.11) * 0.4)), far * 0.62);
  vec3 col = mix(mud, sky, clamp(F * 0.85 + 0.07 + 0.12 * far, 0.0, 0.75)) + vec3(1.0, 0.9, 0.75) * pow(max(dot(R, uSun), 0.0), 90.0) * (1.0 - 0.8 * uStorm);
  float bub = n(qa * 0.9) * 0.6 + n(qb * 2.1) * 0.4; // foam: at the moving front, at the shore, and where the current meets a wall
  float foam = (1.0 - smoothstep(0.0, 0.05, lead)) * 0.9 + (1.0 - smoothstep(0.0, 0.045, rim)) * 0.45 + smoothstep(0.1, 0.75, vA.z) * 0.5 * smoothstep(0.1, 0.5, vD);
  col = mix(col, vec3(0.66, 0.58, 0.46), clamp(foam * smoothstep(0.38, 0.75, bub) * 1.2, 0.0, 0.8));
  float al = body * mix(0.80, 0.97, smoothstep(0.1, 0.8, vD)); // shallow water lets the ground through
  vec3 wet = vec3(0.12, 0.085, 0.05); float wa = damp * (1.0 - body) * 0.42; // a band of wet earth round the water
  gl_FragColor = vec4(mix(wet, col, al / max(al + wa, 1e-3)), clamp(al + wa, 0.0, 1.0));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 5; mesh.frustumCulled = false; mesh.visible = false;
  return { mesh, U, tris: sol.idx.length / 3 };
}

/** Trees carried by the river: a jam at the bridge and single trunks that drift with the water. All positions [x, north]. */
export function floodDebris(THREE, sol, { jam, drift, color = 0x4d3a26 }) {
  const geo = new THREE.CylinderGeometry(0.28, 0.42, 1, 6); geo.rotateZ(Math.PI / 2); const br = [];
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 1 }), N = jam.n + drift.length * 7, im = new THREE.InstancedMesh(geo, mat, N * 3); im.frustumCulled = false; im.visible = false; im.castShadow = false;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3(); let seed = 5; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < jam.n; i++) { const a = jam.ang + (R() - 0.5) * 1.5; br.push({ jam: 1, x: jam.x + (R() - 0.5) * 9, n: jam.n0 + (R() - 0.5) * 13, up: R() * 2.4, yaw: a, tilt: (R() - 0.5) * 0.9, L: 7 + R() * 8, th: 0.8 + R() * 0.9, at: R() * 0.12 }); }
  for (const path of drift) for (let i = 0; i < 7; i++) br.push({ path, u0: R(), off: (R() - 0.5) * 9, yaw: R() * 6.28, spin: (R() - 0.5) * 0.4, L: 5 + R() * 7, th: 0.6 + R() * 0.8, v: 0.016 + R() * 0.012 });
  const put = (k, x, y, z, yaw, tilt, L, th) => { E.set(0, yaw, tilt, 'YXZ'); Q.setFromEuler(E); P.set(x, y, z); Sc.set(L, th, th); im.setMatrixAt(k, M.compose(P, Q, Sc)); };
  return { mesh: im, update(t, p) { let k = 0;
    for (const b of br) { let x, n, up = 0, yaw = b.yaw, show;
      if (b.jam) { x = b.x; n = b.n; up = b.up * Math.min(1, p * 6); show = p > b.at * 0.5; } else { const u = (b.u0 + t * b.v) % 1, s = u * (b.path.length - 1), i = Math.min(b.path.length - 2, Math.floor(s)), f = s - i, A = b.path[i], B = b.path[i + 1]; x = A[0] + (B[0] - A[0]) * f; n = A[1] + (B[1] - A[1]) * f; const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; x += -(B[1] - A[1]) / l * b.off; n += (B[0] - A[0]) / l * b.off; yaw += t * b.spin; show = true; }
      const c = sol.at(x, n), on = show && c && c.e < p * 1.1, y = c ? c.s + 0.15 + up + Math.sin(t * 1.3 + b.yaw * 5) * 0.08 : 0, L = on ? b.L : 1e-4, th = on ? b.th : 1e-4;
      put(k++, x, y, -n, yaw, b.tilt || 0, L, th); put(k++, x + Math.cos(yaw) * L * 0.3, y + 0.5 * th, -n - Math.sin(yaw) * L * 0.3, yaw + 0.8, 0.5, L * 0.35, th * 0.5); put(k++, x + Math.cos(yaw) * L * 0.38, y + 0.3 * th, -n - Math.sin(yaw) * L * 0.38, yaw - 0.7, 0.35, L * 0.3, th * 0.45); }
    im.instanceMatrix.needsUpdate = true; } };
}
