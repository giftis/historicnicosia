// Round 11, piece E: small reusable event effects for the 3D city. Standalone: no import from city.js.
//
// Every effect is created with a context  ctx = { THREE, scene, uYear, groundHeight, patchMaterial?, quality? }
//   uYear         the app's year uniform object ({ value })
//   groundHeight  (x, z, year) -> y in WORLD coordinates (z = -north), as city.js passes it to life.js
//   patchMaterial optional (shader, info) hook, e.g. the horizon edge patch; applied to the lit materials only
// All positions you give an effect are in DATA coordinates, as in events3d.json: x metres east, y metres NORTH (world z = -y).
//
// Every effect returns { obj, from, to, tris, calls, update(year, time) -> visible, dispose() }.
// obj is added to ctx.scene, hidden until update() finds the year inside [from, to + fadeOut]. Nothing is drawn and nothing is
// computed while hidden (update() is two comparisons). Solid effects materialise (scan line climbs, cyan edge, as in city.js) and
// dematerialise by the same rule; smoke, dust and water fade with their alpha.

export const mulberry = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-9))); return t * t * (3 - 2 * t); };
/** 0 before `from`, fades in over fi years, 1 until `to`, fades out over fo years. */
export const win = (y, from, to, fi, fo) => smooth(from, from + fi, y) * (1 - smooth(to, to + fo, y));

// ------------------------------------------------------------------ materials
/** Lit material with the app's materialise look. opts: { uYear, from, to, fadeIn, fadeOut, H (height scale in m), rev (per-vertex/instance
 *  attribute aRev = year at which that part is built), patchMaterial, instanceColors, roughness } */
export function makeEventMaterial(THREE, o) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: !!o.vertexColors, side: THREE.DoubleSide, color: new THREE.Color(1.3, 1.2, 1.0), roughness: 0.95, metalness: 0 }); // standard (not Lambert): the city is lit by an environment map as well as the sun
  mat.defines = {}; if (o.rev) mat.defines.USE_REV = ''; if (o.base) mat.defines.USE_BASE = '';
  const U = { uFrom: { value: o.from }, uTo: { value: o.to }, uFi: { value: o.fadeIn || 0.01 }, uFo: { value: o.fadeOut || 0.01 }, uH: { value: o.H || 5 }, uRevY: { value: o.revYears || 0.003 }, uGrain: { value: o.grain === undefined ? 0.22 : o.grain } };
  mat.userData.U = U;
  mat.customProgramCacheKey = () => 'evt-' + (o.rev ? 'r' : 'n') + (o.base ? 'b' : 'n');
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uYear = o.uYear; Object.assign(shader.uniforms, U);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vLy; varying vec3 vWp;\n#ifdef USE_REV\nattribute float aRev; varying float vRev;\n#endif\n#ifdef USE_BASE\nattribute float aBase;\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_BASE\nvLy = transformed.y - aBase;\n#else\nvLy = transformed.y;\n#endif\n#ifdef USE_REV\nvRev = aRev;\n#endif\n#ifdef USE_INSTANCING\nvWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uYear, uFrom, uTo, uFi, uFo, uH, uRevY; varying float vLy; varying vec3 vWp;\n#ifdef USE_REV\nvarying float vRev;\n#endif\nfloat evBorn, evDie, evCut; uniform float uGrain;\nfloat h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
evBorn = clamp((uYear - uFrom) / uFi, 0.0, 1.0); evDie = clamp((uYear - uTo) / uFo, 0.0, 1.0); evCut = evBorn * uH * 1.1;
if (vLy > evCut) discard;
if (evDie > 0.0) { float st = floor(vLy * 2.2); float keep = step(fract(vLy * 2.2), 0.2) * step(fract(sin(dot(vec2(st, floor(vWp.x * 0.4 + vWp.z * 0.7)), vec2(127.1, 311.7))) * 43758.5453), 1.0 - evDie * 0.9); if (vLy < evDie * uH * 1.1 && keep < 0.5) discard; }
#ifdef USE_REV
if (uYear < vRev) discard;
#endif`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (uGrain > 0.0) { vec2 gp = vWp.xz; float gn = n2(gp * 0.45) * 0.5 + n2(gp * 1.7) * 0.3 + n2(gp * 6.3) * 0.2; diffuseColor.rgb *= 1.0 + uGrain * (gn - 0.5) * 2.0; }')
      .replace('#include <opaque_fragment>', `{ vec3 cy = vec3(0.45, 0.95, 1.0);
  float gl = (1.0 - evBorn) * 0.55 + (evBorn < 1.0 ? exp(-(evCut - vLy) * 1.6) * 1.1 : 0.0) + evDie * 0.7;
  outgoingLight = mix(outgoingLight, cy * 0.8 + outgoingLight * 0.3, (1.0 - evBorn) * 0.6 + evDie * 0.6) + cy * gl * 0.5;
  #ifdef USE_REV
  outgoingLight += cy * 0.35 * exp(-max(uYear - vRev, 0.0) / uRevY * 0.9) * step(vRev, uYear);
  #endif
}
#include <opaque_fragment>`);
    if (o.patchMaterial) o.patchMaterial(shader, { kind: 'event' });
  };
  return mat;
}

// ------------------------------------------------------------------ geometry builder (merged, vertex coloured, optional per-vertex build year)
export class GeoBuilder {
  constructor(THREE) { this.T = THREE; this.p = []; this.c = []; this.r = []; this.b = []; this.i = []; this.ground = null; this._c = new THREE.Color(); this.rev = 0; }
  col(hex) { this._c.set(hex); return [this._c.r, this._c.g, this._c.b]; }
  v(x, y, z, c, rev) { const n = this.p.length / 3; this.p.push(x, y, z); this.c.push(c[0], c[1], c[2]); this.r.push(rev === undefined ? this.rev : rev); this.b.push(this.ground ? this.ground(x, z) : 0); return n; }
  /** triangle oriented so that its normal points away from the hint point */
  tri(a, b, c, h) {
    const p = this.p, ax = p[b * 3] - p[a * 3], ay = p[b * 3 + 1] - p[a * 3 + 1], az = p[b * 3 + 2] - p[a * 3 + 2], bx = p[c * 3] - p[a * 3], by = p[c * 3 + 1] - p[a * 3 + 1], bz = p[c * 3 + 2] - p[a * 3 + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const cx = (p[a * 3] + p[b * 3] + p[c * 3]) / 3 - h[0], cy = (p[a * 3 + 1] + p[b * 3 + 1] + p[c * 3 + 1]) / 3 - h[1], cz = (p[a * 3 + 2] + p[b * 3 + 2] + p[c * 3 + 2]) / 3 - h[2];
    if (nx * cx + ny * cy + nz * cz >= 0) this.i.push(a, b, c); else this.i.push(a, c, b);
  }
  quad(a, b, c, d, h) { this.tri(a, b, c, h); this.tri(a, c, d, h); }
  /** box standing on y = by (centre cx, cz), size sx*sy*sz, rotation rot about Y, optional lean (rx, rz about the base) and top scale */
  box(cx, by, cz, sx, sy, sz, rot, col, o) {
    o = o || {}; const rx = o.rx || 0, rz = o.rz || 0, ts = o.top === undefined ? 1 : o.top, tc = o.colTop || col, cr = Math.cos(rot), sr = Math.sin(rot);
    const cX = Math.cos(rx), sX = Math.sin(rx), cZ = Math.cos(rz), sZ = Math.sin(rz);
    const P = (lx, ly, lz) => { // lean about the base, then rotate about Y
      let x = lx, y = ly, z = lz; let t = x * cZ - y * sZ; y = x * sZ + y * cZ; x = t; t = y * cX - z * sX; z = y * sX + z * cX; y = t;
      return [cx + x * cr + z * sr, by + y, cz - x * sr + z * cr];
    };
    const hx = sx / 2, hz = sz / 2, k = ts, V = [];
    const cs = [[-hx, 0, -hz, col], [hx, 0, -hz, col], [hx, 0, hz, col], [-hx, 0, hz, col], [-hx * k, sy, -hz * k, tc], [hx * k, sy, -hz * k, tc], [hx * k, sy, hz * k, tc], [-hx * k, sy, hz * k, tc]];
    const ctr = P(0, sy / 2, 0), rv = o.rev;
    const faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
    for (const f of faces) { const ids = f.map((q) => { const w = P(cs[q][0], cs[q][1], cs[q][2]); return this.v(w[0], w[1], w[2], cs[q][3], rv); }); this.quad(ids[0], ids[1], ids[2], ids[3], ctr); }
  }
  /** tapered tube from p0 to p1 (arrays), radii r0 -> r1, seg sides, optional caps */
  tube(p0, p1, r0, r1, seg, col, o) {
    o = o || {}; const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2], L = Math.hypot(dx, dy, dz) || 1, ax = dx / L, ay = dy / L, az = dz / L;
    let ux = 0, uy = 1, uz = 0; if (Math.abs(ay) > 0.9) { ux = 1; uy = 0; }
    let bx = ay * uz - az * uy, by = az * ux - ax * uz, bz = ax * uy - ay * ux; const bl = Math.hypot(bx, by, bz); bx /= bl; by /= bl; bz /= bl;
    const cx2 = by * az - bz * ay, cy2 = bz * ax - bx * az, cz2 = bx * ay - by * ax;
    const A = [], B = [], mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], rv = o.rev, c1 = o.col1 || col;
    for (let s = 0; s < seg; s++) {
      const a = s / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), dxn = bx * ca + cx2 * sa, dyn = by * ca + cy2 * sa, dzn = bz * ca + cz2 * sa;
      A.push(this.v(p0[0] + dxn * r0, p0[1] + dyn * r0, p0[2] + dzn * r0, col, rv)); B.push(this.v(p1[0] + dxn * r1, p1[1] + dyn * r1, p1[2] + dzn * r1, c1, rv));
    }
    for (let s = 0; s < seg; s++) { const n = (s + 1) % seg; this.quad(A[s], A[n], B[n], B[s], mid); }
    if (o.caps !== false) {
      const t0 = this.v(p0[0], p0[1], p0[2], col, rv), t1 = this.v(p1[0], p1[1], p1[2], o.capCol || c1, rv);
      for (let s = 0; s < seg; s++) { const n = (s + 1) % seg; this.tri(t0, A[s], A[n], mid); this.tri(t1, B[s], B[n], mid); }
    }
  }
  /** copy another builder (a template) with rotation, scale, translation; col multiplies the vertex colours */
  stamp(t, x, y, z, rot, sc, mul, rev) {
    const cr = Math.cos(rot), sr = Math.sin(rot), n0 = this.p.length / 3; sc = sc || 1;
    for (let k = 0; k < t.p.length; k += 3) {
      const lx = t.p[k] * sc, ly = t.p[k + 1] * sc, lz = t.p[k + 2] * sc, j = k / 3;
      this.p.push(x + lx * cr + lz * sr, y + ly, z - lx * sr + lz * cr);
      this.c.push(t.c[k] * (mul ? mul[0] : 1), t.c[k + 1] * (mul ? mul[1] : 1), t.c[k + 2] * (mul ? mul[2] : 1)); this.r.push(rev === undefined ? t.r[j] : rev); this.b.push(t.b[j] + y);
    }
    for (let k = 0; k < t.i.length; k++) this.i.push(t.i[k] + n0);
  }
  get tris() { return this.i.length / 3; }
  build(useRev, useBase) {
    const T = this.T, g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    if (useRev) g.setAttribute('aRev', new T.Float32BufferAttribute(this.r, 1));
    if (useBase) g.setAttribute('aBase', new T.Float32BufferAttribute(this.b, 1));
    g.setIndex(this.i.length > 65535 ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1));
    g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
/** cheap value noise, 0..1 */
export const vnoise = (x, z) => { const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }; const ix = Math.floor(x), iz = Math.floor(z); let fx = x - ix, fz = z - iz; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz); return (h(ix, iz) * (1 - fx) + h(ix + 1, iz) * fx) * (1 - fz) + (h(ix, iz + 1) * (1 - fx) + h(ix + 1, iz + 1) * fx) * fz; };

/** resample a polyline of [x, z] points (world) every `step` metres; returns stations with tangent, left normal and mitre length */
export function stations(pts, step, closed) {
  const out = []; const P = closed ? pts.concat([pts[0]]) : pts; let carry = 0;
  out.push({ x: P[0][0], z: P[0][1], s: 0 }); let S = 0;
  for (let i = 1; i < P.length; i++) {
    const ax = P[i - 1][0], az = P[i - 1][1], bx = P[i][0], bz = P[i][1], L = Math.hypot(bx - ax, bz - az); if (L < 1e-6) continue;
    let d = step - carry; while (d <= L) { out.push({ x: ax + (bx - ax) * d / L, z: az + (bz - az) * d / L, s: S + d }); d += step; }
    carry = L - (d - step); S += L;
  }
  const last = P[P.length - 1], lo = out[out.length - 1]; if (Math.hypot(lo.x - last[0], lo.z - last[1]) > step * 0.3) out.push({ x: last[0], z: last[1], s: S }); else if (!closed) { lo.x = last[0]; lo.z = last[1]; }
  const n = out.length;
  for (let i = 0; i < n; i++) {
    const a = out[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = out[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; out[i].tx = tx; out[i].tz = tz; out[i].nx = -tz; out[i].nz = tx;
  }
  for (let i = 0; i < n; i++) { // mitre: scale of the offset at a corner
    const p = out[closed ? (i + n - 1) % n : Math.max(0, i - 1)], q = out[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], s0x = out[i].x - p.x, s0z = out[i].z - p.z, s1x = q.x - out[i].x, s1z = q.z - out[i].z;
    const l0 = Math.hypot(s0x, s0z) || 1, l1 = Math.hypot(s1x, s1z) || 1, n0x = -s0z / l0, n0z = s0x / l0, n1x = -s1z / l1, n1z = s1x / l1;
    let mx = n0x + n1x, mz = n0z + n1z; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml; const dt = Math.max(0.5, mx * n0x + mz * n0z);
    out[i].nx = mx; out[i].nz = mz; out[i].m = 1 / dt;
  }
  return out;
}
/** extrude a cross-section along stations. profile: [{o: lateral offset (+ = left), h: height above ground, c: [r,g,b]}]; g(x,z) ground; revFn(station) */
export function extrude(B, st, profile, g, revFn, closed, jit) {
  const rows = []; const J = jit || 0.12;
  for (const s of st) {
    const row = [], rv = revFn ? revFn(s) : B.rev;
    for (const q of profile) {
      const x = s.x + s.nx * q.o * s.m, z = s.z + s.nz * q.o * s.m, n = vnoise(x * 0.35, z * 0.35), k = 0.86 + 0.28 * n;
      row.push(B.v(x, g(x, z) + q.h * (1 + (n - 0.5) * 0.25) + (q.h > 0.1 ? (n - 0.5) * J : 0), z, [q.c[0] * k, q.c[1] * k, q.c[2] * k], rv));
    }
    rows.push(row);
  }
  const m = rows.length, np = profile.length;
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const A = rows[i], C = rows[(i + 1) % m], s = st[i];
    for (let j = 0; j < np - 1; j++) B.quad(A[j], A[j + 1], C[j + 1], C[j], [s.x, B.p[A[0] * 3 + 1] - 3, s.z]);
  }
}

// ------------------------------------------------------------------ billboard particles (smoke, dust, gun puffs): ONE draw call, GPU animated
const texCache = new WeakMap();
function puffTexture(THREE) {
  if (texCache.has(THREE)) return texCache.get(THREE);
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d'), R = mulberry(11);
  cx.clearRect(0, 0, S, S);
  for (let i = 0; i < 46; i++) { // lumpy cloud: many soft blobs inside a disc
    const a = R() * 6.283, d = Math.sqrt(R()) * 0.42 * S / 2 * 1.5, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, r = (0.14 + R() * 0.2) * S / 2 * 1.5;
    const gr = cx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.20)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.fill();
  }
  const id = cx.getImageData(0, 0, S, S), d = id.data; // fade to nothing at the rim
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const r = Math.hypot(x - S / 2 + 0.5, y - S / 2 + 0.5) / (S / 2); d[(y * S + x) * 4 + 3] *= 1 - Math.min(1, Math.max(0, (r - 0.55) / 0.45)); }
  cx.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.needsUpdate = true; texCache.set(THREE, t); return t;
}
const PV = `attribute vec3 aBase; attribute vec4 aA; attribute vec4 aB; attribute vec4 aC; attribute vec3 aCol; attribute vec2 aW;
uniform float uTime, uYear, uFade; uniform vec4 uInt; varying vec2 vUv; varying vec4 vCol;
void main() {
  float inten = uInt[int(aB.w + 0.5)];
  float t = mod(uTime + aA.z, aA.x), k = t / aA.y;
  float on = step(aW.x, uYear) * step(uYear, aW.y) * step(k, 1.0) * smoothstep(aA.w, aA.w + 0.15, inten);
  vec3 p = aBase + vec3(aB.y * t, aB.x * t * (1.0 - 0.35 * k), aB.z * t);
  p.x += sin(t * 0.7 + aA.z * 6.28) * 1.2 * k; p.z += cos(t * 0.6 + aA.z * 5.1) * 1.2 * k;
  float sz = mix(aC.x, aC.y, sqrt(k));
  p.y += sz * 0.25;
  float al = aC.z * smoothstep(0.0, 0.1, k) * (1.0 - smoothstep(0.3, 1.0, k)) * on * uFade * sqrt(inten);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  al *= smoothstep(1.5, 12.0, -mv.z);
  float an = aC.w + k * 0.5, ca = cos(an), sa = sin(an); vec2 c = position.xy;
  mv.xy += vec2(c.x * ca - c.y * sa, c.x * sa + c.y * ca) * sz;
  vUv = position.xy * 0.5 + 0.5; vCol = vec4(aCol * (0.92 + 0.16 * k), al);
  gl_Position = al > 0.002 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0);
}`;
const PF = `uniform sampler2D uTex; varying vec2 vUv; varying vec4 vCol;
void main() { float a = texture2D(uTex, vUv).a * vCol.a; if (a < 0.003) discard; vec3 c = vCol.rgb * (0.8 + 0.3 * vUv.y); gl_FragColor = vec4(c, a);
#include <colorspace_fragment>
}`;
/** items: [{x,y,z (world), period, life, phase, thr, rise, dx, dz, grp, s0, s1, a, rot, r,g,b (linear), w0, w1}] */
export function createParticleSystem(THREE, uYear, items) {
  const n = items.length, g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = (name, k) => { const a = new Float32Array(n * k); g.setAttribute(name, new THREE.InstancedBufferAttribute(a, k)); return a; };
  const aBase = A('aBase', 3), aA = A('aA', 4), aB = A('aB', 4), aC = A('aC', 4), aCol = A('aCol', 3), aW = A('aW', 2);
  items.forEach((it, i) => {
    aBase.set([it.x, it.y, it.z], i * 3); aA.set([it.period, it.life, it.phase, it.thr || 0], i * 4); aB.set([it.rise, it.dx, it.dz, it.grp || 0], i * 4);
    aC.set([it.s0, it.s1, it.a, it.rot || 0], i * 4); aCol.set([it.r, it.g, it.b], i * 3); aW.set([it.w0 === undefined ? -1e9 : it.w0, it.w1 === undefined ? 1e9 : it.w1], i * 2);
  });
  g.instanceCount = n;
  let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, minz = 1e9, maxz = -1e9;
  for (const it of items) { minx = Math.min(minx, it.x); maxx = Math.max(maxx, it.x); miny = Math.min(miny, it.y); maxy = Math.max(maxy, it.y + it.rise * it.life); minz = Math.min(minz, it.z); maxz = Math.max(maxz, it.z); }
  const U = { uTime: { value: 0 }, uYear, uFade: { value: 1 }, uInt: { value: new THREE.Vector4(1, 1, 1, 1) }, uTex: { value: puffTexture(THREE) } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 5;
  return { mesh, uniforms: U, count: n, tris: n * 2, calls: 1, dispose() { g.dispose(); mat.dispose(); } };
}
const lin = (THREE, hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
function finishEffect(ctx, obj, from, to, fi, fo, tris, calls, onUpdate, extraDispose) {
  obj.visible = false; ctx.scene.add(obj);
  const e = { obj, from, to, tris, calls, fadeIn: fi, fadeOut: fo, active: false };
  e.update = (year, time) => {
    const vis = year > from && year < to + fo;
    if (vis !== obj.visible) obj.visible = vis;
    e.active = vis; if (vis && onUpdate) onUpdate(year, time);
    return vis;
  };
  e.dispose = () => { ctx.scene.remove(obj); obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); if (extraDispose) extraDispose(); };
  return e;
}

/** Columns of smoke. spec: { points: [{x, y (north), size?, strength?}], from, to, fadeIn, fadeOut, n (particles per point), rise, life, size, alpha, dark (0..1), wind: [dx, dz], height (m above ground), seed, decay } */
export function createSmoke(ctx, spec) {
  const T = ctx.THREE, R = mulberry(spec.seed || 3), items = [], fi = spec.fadeIn || 0.01, fo = spec.fadeOut || 0.02, n = spec.n || 12, wind = spec.wind || [1.6, 0.4];
  const warm = lin(T, spec.color || 0x8a8680), dark = lin(T, spec.colorDark || 0x4a4640), life = spec.life || 14, rise = spec.rise || 3;
  for (const p of spec.points) {
    const st = p.strength === undefined ? 1 : p.strength, sz = (p.size || spec.size || 1), z = -p.y, y = ctx.groundHeight(p.x, z, spec.from) + (spec.height || 0);
    for (let i = 0; i < n; i++) {
      const d = R() < (spec.dark === undefined ? 0.35 : spec.dark) ? dark : warm, lf = life * (0.8 + R() * 0.4);
      items.push({ x: p.x + (R() - 0.5) * 4 * sz, y, z: z + (R() - 0.5) * 4 * sz, period: lf, life: lf, phase: R() * lf, thr: R() * (1 - 0.001), rise: rise * (0.8 + R() * 0.5), dx: wind[0] * (0.7 + R() * 0.6), dz: wind[1] * (0.7 + R() * 0.6),
        grp: 0, s0: (2 + R() * 2) * sz, s1: (9 + R() * 8) * sz, a: (spec.alpha || 0.3) * st * (0.7 + R() * 0.5), rot: R() * 6.28, r: d[0], g: d[1], b: d[2] });
    }
  }
  const ps = createParticleSystem(T, ctx.uYear, items);
  return finishEffect(ctx, ps.mesh, spec.from, spec.to, fi, fo, ps.tris, 1, (yr, time) => {
    ps.uniforms.uTime.value = time; ps.uniforms.uFade.value = win(yr, spec.from, spec.to, fi, fo);
    const inten = spec.decay ? 1 - 0.8 * smooth(spec.from, spec.to, yr) : 1; ps.uniforms.uInt.value.set(inten, inten, inten, inten);
  }, ps.dispose);
}
/** Dust clouds: lower, tan, spreading sideways. Same spec as createSmoke; points may carry a radius r. */
export function createDust(ctx, spec) {
  const T = ctx.THREE, R = mulberry(spec.seed || 5), items = [], fi = spec.fadeIn || 0.01, fo = spec.fadeOut || 0.05, n = spec.n || 14, life = spec.life || 8;
  const c0 = lin(T, spec.color || 0xcdbf9f), c1 = lin(T, spec.colorDark || 0xa8997a);
  for (const p of spec.points) {
    const sz = p.size || spec.size || 1, rad = p.r || 6 * sz, z = -p.y, y = ctx.groundHeight(p.x, z, spec.from) + (spec.height || 0.5);
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283, d = Math.sqrt(R()) * rad, c = R() < 0.5 ? c0 : c1, lf = life * (0.7 + R() * 0.6);
      items.push({ x: p.x + Math.cos(a) * d, y, z: z + Math.sin(a) * d, period: lf, life: lf, phase: R() * lf, thr: R(), rise: (spec.rise || 0.7) * (0.6 + R() * 0.8), dx: (spec.wind ? spec.wind[0] : 0.8) + Math.cos(a) * 0.6, dz: (spec.wind ? spec.wind[1] : 0.2) + Math.sin(a) * 0.6,
        grp: 0, s0: (2.5 + R() * 2) * sz, s1: (8 + R() * 9) * sz, a: (spec.alpha || 0.5) * (p.strength === undefined ? 1 : p.strength) * (0.7 + R() * 0.5), rot: R() * 6.28, r: c[0], g: c[1], b: c[2] });
    }
  }
  const ps = createParticleSystem(T, ctx.uYear, items);
  return finishEffect(ctx, ps.mesh, spec.from, spec.to, fi, fo, ps.tris, 1, (yr, time) => {
    ps.uniforms.uTime.value = time; ps.uniforms.uFade.value = win(yr, spec.from, spec.to, fi, fo);
    const inten = spec.decay === false ? 1 : 1 - 0.75 * smooth(spec.from, spec.to, yr); ps.uniforms.uInt.value.set(inten, inten, inten, inten);
  }, ps.dispose);
}

/** Scaffolding of timber poles, ledgers, braces and a few plank decks around a box. box: {x, y (north), w, d, h, rot (rad, about Y, 0 = w along east), sides: 'nswe' letters, levels}. */
export function createScaffold(ctx, box, o) {
  o = o || {}; const T = ctx.THREE, R = mulberry(o.seed || 7), fi = o.fadeIn || 0.02, fo = o.fadeOut || 0.05, sides = box.sides || 'nswe';
  const w = box.w, d = box.d, h = box.h, gap = 1.4, sp = o.spacing || 2.6, lv = box.levels || Math.max(2, Math.round(h / 2.6)), dh = h / lv;
  const mats = [], dummy = new T.Object3D(), put = (list, px, py, pz, sx, sy, sz, rx, ry, rz) => list.push([px, py, pz, sx, sy, sz, rx, ry, rz]);
  const L = []; // [px,py,pz,sx,sy,sz,rx,ry,rz] in the box frame (x along w, z along d, y up)
  const hw = w / 2 + gap, hd = d / 2 + gap;
  const run = (ax, az, bx, bz, face) => { // one scaffold face from a to b
    const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / sp)), ang = Math.atan2(-(bz - az), bx - ax);
    for (let i = 0; i <= n; i++) { const px = ax + (bx - ax) * i / n, pz = az + (bz - az) * i / n, top = h * (0.82 + 0.18 * R()); put(L, px, top / 2, pz, 0.16, top, 0.16, 0, 0, 0); }
    for (let l = 1; l <= lv; l++) { const y = l * dh * 0.96; put(L, (ax + bx) / 2, y, (az + bz) / 2, len, 0.12, 0.12, 0, ang, 0);
      if (R() < 0.6) put(L, (ax + bx) / 2 + (face === 'n' ? 0 : 0), y + 0.04, (az + bz) / 2, len * 0.98, 0.07, 1.1, 0, ang, 0); } // plank deck
    for (let i = 0; i < n; i++) { const l = 1 + Math.floor(R() * Math.max(1, lv - 1)), px = ax + (bx - ax) * (i + 0.5) / n, pz = az + (bz - az) * (i + 0.5) / n, bl = Math.hypot(sp, dh * 1.05); // diagonal brace
      put(L, px, (l - 0.5) * dh, pz, bl, 0.09, 0.09, 0, ang, (i % 2 ? 1 : -1) * Math.atan2(dh * 1.05, sp)); }
  };
  if (sides.includes('s')) run(-hw, hd, hw, hd, 's'); if (sides.includes('n')) run(-hw, -hd, hw, -hd, 'n');
  if (sides.includes('w')) run(-hw, -hd, -hw, hd, 'w'); if (sides.includes('e')) run(hw, -hd, hw, hd, 'e');
  const geo = new T.BoxGeometry(1, 1, 1), mat = makeEventMaterial(T, { uYear: ctx.uYear, from: box.from || o.from, to: box.to || o.to, fadeIn: fi, fadeOut: fo, H: h, patchMaterial: ctx.patchMaterial });
  const mesh = new T.InstancedMesh(geo, mat, L.length), col = new T.Color(), cr = Math.cos(box.rot || 0), sr = Math.sin(box.rot || 0), gy = ctx.groundHeight(box.x, -box.y, box.from || o.from);
  L.forEach((q, i) => {
    const wx = box.x + q[0] * cr + q[2] * sr, wz = -box.y - q[0] * sr + q[2] * cr;
    dummy.position.set(wx, gy + q[1], wz); dummy.rotation.set(q[6], (box.rot || 0) + q[7], q[8], 'YXZ'); dummy.scale.set(q[3], q[4], q[5]); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
    col.setHex(0x6b4f33).multiplyScalar(0.8 + R() * 0.45); mesh.setColorAt(i, col);
  });
  mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.computeBoundingSphere();
  return finishEffect(ctx, mesh, box.from || o.from, box.to || o.to, fi, fo, L.length * 12, 1, null);
}

/** Fallen stone: jittered blocks lying on the ground. points: [{x, y (north), r (spread radius), n}] or [[x, y], ...]. */
export function createRubble(ctx, points, o) {
  o = o || {}; const T = ctx.THREE, R = mulberry(o.seed || 9), fi = o.fadeIn || 0.02, fo = o.fadeOut || 0.05;
  const g = new T.BoxGeometry(1, 1, 1, 1, 1, 1), pa = g.attributes.position; // a chipped block: every corner jittered once, deterministically
  const jit = new Map(); for (let i = 0; i < pa.count; i++) { const k = pa.getX(i) + ',' + pa.getY(i) + ',' + pa.getZ(i); if (!jit.has(k)) jit.set(k, [(R() - 0.5) * 0.32, (R() - 0.5) * 0.32, (R() - 0.5) * 0.32]); const j = jit.get(k); pa.setXYZ(i, pa.getX(i) + j[0], pa.getY(i) + j[1], pa.getZ(i) + j[2]); }
  g.computeVertexNormals();
  const list = []; for (const p of points) { const q = Array.isArray(p) ? { x: p[0], y: p[1] } : p, n = q.n || 30, r = q.r || 8; for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.pow(R(), 0.7) * r; list.push([q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, d / r]); } }
  const mat = makeEventMaterial(T, { uYear: ctx.uYear, from: o.from, to: o.to, fadeIn: fi, fadeOut: fo, H: 1.6, patchMaterial: ctx.patchMaterial });
  const mesh = new T.InstancedMesh(g, mat, list.length), dummy = new T.Object3D(), col = new T.Color();
  list.forEach((q, i) => {
    const s = 0.35 + R() * 1.1, big = R() < 0.3 ? 1.5 : 1, z = -q[1], gy = ctx.groundHeight(q[0], z, o.from);
    dummy.position.set(q[0], gy + 0.12 * s, z); dummy.rotation.set((R() - 0.5) * 0.7, R() * 6.28, (R() - 0.5) * 0.7); dummy.scale.set(s * big * (0.8 + R() * 0.8), s * 0.55 * (0.7 + R() * 0.6), s * big * (0.7 + R() * 0.7)); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
    col.setHex(R() < 0.8 ? 0xb9ab8c : 0x9b8f78).multiplyScalar(0.8 + R() * 0.35); mesh.setColorAt(i, col);
  });
  mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.computeBoundingSphere();
  return finishEffect(ctx, mesh, o.from, o.to, fi, fo, list.length * 12, 1, null);
}

/** Muddy flood water along a polyline of [x, y (north)] points, `width` metres wide in all. o: { from, to, fadeIn, fadeOut, rise (m above the low plain, default 1.5) }
 *  round 15: a ground-following sheet: one flat water level per cross-section, depth = level - ground, so the low ground floods and higher ground (and houses' plots) stay dry. */
export function createFloodWater(ctx, polyline, width, o) {
  o = o || {}; const T = ctx.THREE, fi = o.fadeIn || 0.004, fo = o.fadeOut || 0.01, st = stations(polyline.map((p) => [p[0], -p[1]]), 9, false), half = width / 2, rise = o.rise || 1.5;
  const NC = 2 * Math.round(half / 6) + 1, pos = [], uv = [], aG = [], aL = [], idx = [], low = [];
  st.forEach((s) => { const gs = []; for (let j = 0; j < NC; j++) { const off = (j / (NC - 1) * 2 - 1) * half, x = s.x + s.nx * off, z = s.z + s.nz * off, g = ctx.groundHeight(x, z, o.from); pos.push(x, 0, z); uv.push(off / half, s.s); aG.push(g); if (Math.abs(off) > 14) gs.push(g); }
    gs.sort((a, b) => a - b); low.push(gs.length ? gs[Math.floor(gs.length * 0.3)] : 0); }); // the low plain beside the channel: 30th percentile of the ground
  const Ls = low.map((_, i) => { let a = 0, c = 0; for (let k = -3; k <= 3; k++) { const j = i + k; if (j >= 0 && j < low.length) { a += low[j]; c++; } } return a / c; });
  st.forEach((s, i) => { for (let j = 0; j < NC; j++) aL.push(Ls[i]); });
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < NC - 1; j++) { const a = i * NC + j, b = a + 1, c = a + NC, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aG', new T.Float32BufferAttribute(aG, 1)); g.setAttribute('aL', new T.Float32BufferAttribute(aL, 1)); g.setIndex(idx); g.computeBoundingSphere();
  const U = { uTime: { value: 0 }, uLevel: { value: 0 }, uRise: { value: rise } };
  const mat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute float aG; attribute float aL; varying vec2 vUv; varying float vD; varying vec3 vW; uniform float uLevel, uRise; void main() { vUv = uv; vec3 p = position; p.y = aL + uLevel * uRise; vD = p.y - aG; vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vUv; varying float vD; varying vec3 vW; uniform float uTime, uLevel;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main() {
  float e = abs(vUv.x), lim = 0.62 + 0.38 * (n(vec2(vUv.y * 0.03, 3.0)) * 0.6 + n(vec2(vUv.y * 0.13, 9.0)) * 0.4); // ragged outer limit
  float edge = (1.0 - smoothstep(lim - 0.12, lim, e)) * smoothstep(0.03, 0.3, vD);
  if (uLevel < 0.02 || edge < 0.01) discard;
  vec2 q = vW.xz;
  float rip = n(q * 0.35 + vec2(uTime * 0.25, -uTime * 0.18)) * 0.6 + n(q * 1.3 + vec2(-uTime * 0.5, uTime * 0.4)) * 0.4;
  vec3 mud = mix(vec3(0.075, 0.046, 0.025), vec3(0.15, 0.095, 0.052), smoothstep(0.25, 0.75, n(q * 0.05) * 0.5 + rip * 0.5)); // muddy brown, clearly darker than the dry ground
  mud += vec3(0.07, 0.055, 0.04) * smoothstep(0.62, 0.9, rip); // slow ripples catching the light
  mud = mix(mud, vec3(0.27, 0.19, 0.11), (1.0 - smoothstep(0.0, 0.45, vD)) * 0.8); // shallow edge: silt
  vec3 V = normalize(cameraPosition - vW); mud += vec3(0.11, 0.10, 0.085) * pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0); // sheen at low angles
  gl_FragColor = vec4(mud, edge * 0.93);
  #include <colorspace_fragment>
}` });
  const mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 3;
  return finishEffect(ctx, mesh, o.from, o.to, fi, fo, idx.length / 3, 1, (yr, time) => { U.uTime.value = time; U.uLevel.value = Math.min(1, win(yr, o.from, o.to, fi, fo) * 1.15); });
}

// ------------------------------------------------------------------ construction sites (earth carts, workers' huts, half-built banks)
export function cartTemplate(T) {
  const b = new GeoBuilder(T), wood = b.col(0x6a4d30), dark = b.col(0x3d2c1c), earth = b.col(0x8a6a48), rope = b.col(0x9a8458);
  b.box(0, 0.62, 0, 1.25, 0.16, 2.1, 0, wood);
  for (const s of [-1, 1]) { b.box(s * 0.62, 0.7, 0, 0.1, 0.45, 2.1, 0, wood); } b.box(0, 0.7, 1.0, 1.25, 0.45, 0.1, 0, wood); b.box(0, 0.7, -1.0, 1.25, 0.45, 0.1, 0, wood);
  b.box(0, 0.78, 0, 1.0, 0.34, 1.8, 0, earth, { top: 0.6 }); // the load of earth
  for (const s of [-1, 1]) { b.tube([s * 0.72, 0.48, 0.1], [s * 0.8, 0.48, 0.1], 0.48, 0.48, 9, dark); b.box(s * 0.8, 0.48, 0.1, 0.07, 0.07, 0.07, 0, wood); }
  b.box(0.3, 0.55, 1.9, 0.07, 0.07, 1.8, 0, wood, { rx: 0.1 }); b.box(-0.3, 0.55, 1.9, 0.07, 0.07, 1.8, 0, wood, { rx: 0.1 });
  b.box(0, 0.4, 0, 0.1, 0.1, 0.1, 0, rope);
  return b;
}
export function hutTemplate(T) { // a workers' hut: mud-brick walls, reed roof, a dark door; no flag-like or ornamental parts
  const b = new GeoBuilder(T), wall = b.col(0xa48b66), reed = b.col(0x9b8a54), door = b.col(0x2e2418), w = 1.7, l = 2.6, wh = 1.5, rh = 2.5, h = [0, 1, 0];
  const c = [[-w, 0, -l], [w, 0, -l], [w, 0, l], [-w, 0, l]].map((p) => b.v(p[0], 0, p[2], wall)), e = [[-w, wh, -l], [w, wh, -l], [w, wh, l], [-w, wh, l]].map((p) => b.v(p[0], wh, p[2], wall));
  for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; b.quad(c[i], c[n], e[n], e[i], [0, 0.7, 0]); }
  const r0 = b.v(0, rh, -l - 0.3, reed), r1 = b.v(0, rh, l + 0.3, reed), ea = [[-w - 0.3, wh - 0.1, -l - 0.3], [w + 0.3, wh - 0.1, -l - 0.3], [w + 0.3, wh - 0.1, l + 0.3], [-w - 0.3, wh - 0.1, l + 0.3]].map((p) => b.v(p[0], p[1], p[2], reed));
  b.quad(ea[0], r0, r1, ea[3], [-3, 0, 0]); b.quad(ea[1], r0, r1, ea[2], [3, 0, 0]); b.tri(ea[0], ea[1], r0, [0, 0, -9]); b.tri(ea[2], ea[3], r1, [0, 0, 9]);
  const dd = [b.v(-0.45, 0.02, l + 0.02, door), b.v(0.45, 0.02, l + 0.02, door), b.v(0.45, 1.25, l + 0.02, door), b.v(-0.45, 1.25, l + 0.02, door)]; b.quad(dd[0], dd[1], dd[2], dd[3], [0, 0.6, -9]);
  return b;
}
/** sites: [{x, y (north), ang (rad, direction the site faces; 0 = east)}], o: { from, to, fadeIn, fadeOut, seed, huts, carts, heaps } per site. */
export function createConstructionSite(ctx, sites, o) {
  const T = ctx.THREE, R = mulberry(o.seed || 21), fi = o.fadeIn || 0.1, fo = o.fadeOut || 0.15, B = new GeoBuilder(T), cart = cartTemplate(T), hut = hutTemplate(T); B.ground = (x, z) => ctx.groundHeight(x, z, o.from);
  const g = (x, z) => ctx.groundHeight(x, z, o.from), earth = B.col(0x8a6a48), earth2 = B.col(0x74583a);
  for (const s of sites) {
    const fx = Math.cos(s.ang || 0), fz = -Math.sin(s.ang || 0), px = -fz, pz = fx, X = s.x, Z = -s.y; // forward (outwards) and along-the-wall directions, world
    const nh = o.huts === undefined ? 3 : o.huts; for (let i = 0; i < nh; i++) { const a = (i - (nh - 1) / 2) * 7 + (R() - 0.5) * 2, f = 26 + R() * 6, x = X + fx * f + px * a, z = Z + fz * f + pz * a; B.stamp(hut, x, g(x, z), z, Math.atan2(px, pz) + (R() - 0.5) * 0.5, 1, [0.9 + R() * 0.2, 0.9 + R() * 0.2, 0.9 + R() * 0.15]); }
    const nc = o.carts === undefined ? 2 : o.carts; for (let i = 0; i < nc; i++) { const a = (R() - 0.5) * 30, f = 8 + R() * 10, x = X + fx * f + px * a, z = Z + fz * f + pz * a; B.stamp(cart, x, g(x, z), z, Math.atan2(fx, fz) + (R() - 0.5) * 1.2, 1); }
    // a half-built bank: a low windrow of raw earth along the wall, with its spoil heaps
    const bl = 38 + R() * 16, hw = 3.6, st = stations([[X + fx * 3 - px * bl / 2, Z + fz * 3 - pz * bl / 2], [X + fx * 3 + px * bl / 2, Z + fz * 3 + pz * bl / 2]], 4.5, false);
    extrude(B, st, [{ o: -hw, h: 0, c: earth2 }, { o: -hw * 0.55, h: 1.4, c: earth }, { o: hw * 0.1, h: 2.1 + R() * 0.4, c: earth }, { o: hw * 0.5, h: 1.0, c: earth2 }, { o: hw, h: 0, c: earth2 }], g, null, false);
    const nhp = o.heaps === undefined ? 3 : o.heaps; for (let i = 0; i < nhp; i++) { const a = (R() - 0.5) * 40, f = 14 + R() * 6, x = X + fx * f + px * a, z = Z + fz * f + pz * a, r = 2 + R() * 1.6; B.tube([x, g(x, z) - 0.1, z], [x, g(x, z) + r * 0.55, z], r, r * 0.25, 7, [earth[0] * (0.9 + R() * 0.2), earth[1] * 0.95, earth[2]], { caps: true }); }
  }
  const geo = B.build(false, true), mat = makeEventMaterial(T, { base: true, uYear: ctx.uYear, from: o.from, to: o.to, fadeIn: fi, fadeOut: fo, H: 4, vertexColors: true, patchMaterial: ctx.patchMaterial });
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false;
  return finishEffect(ctx, mesh, o.from, o.to, fi, fo, B.tris, 1, null);
}
