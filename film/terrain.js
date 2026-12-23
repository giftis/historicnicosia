// Heightfield ground (round 6): ~5 m cells over the island, coarser beyond. Two height sets (before / from 1567) are mixed on the GPU by uYear,
// so the diverted river channel and the dry moat grow in at the 1567 era change with the same effect timing as the buildings.
import * as THREE from 'three';
import { T_VENICE } from './fields.js?v=2612230815';
import { GREEN_GROUND } from './greenery.js?v=2612230815'; // round 10a

function axis(fmin, fmax, h, hm, far) {
  const a = []; for (let v = fmin; v <= fmax + 1e-6; v += h) a.push(v);
  let v = fmin, st = hm; do { v -= st; a.unshift(v); if (v < -1900) st *= 1.4; } while (v > -far);
  v = fmax; st = hm; do { v += st; a.push(v); if (v > 1900) st *= 1.4; } while (v < far);
  return a;
}

export function buildTerrain(W, opts = {}) {
  const h = opts.cell || 5, far = 6500;
  const xs = axis(-1500, 1100, h, h * 2.4, far), ns = axis(-760, 1500, h, h * 2.4, far);
  const nx = xs.length, ny = ns.length, N = nx * ny;
  const HA = new Float32Array(N), HB = new Float32Array(N), MA = new Float32Array(N * 4), MB = new Float32Array(N * 4), RP = new Float32Array(N), DT = new Float32Array(N), DO = new Float32Array(N); // round 10a: DT = depth of the medieval ditch (before 1567)
  const PK = new Float32Array(N).fill(99); // round 35: height of the ground from the new Eleftheria Square on (99: unchanged)
  const OP = new Float32Array(N * 2); // height and year where an opening is cut through the rampart (from 1879)
  const o = W.res();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = xs[i], n = ns[j];
    W.sample(x, n, 0, o); DT[k] = o.ditch || 0; HA[k] = o.h; MA[k * 4] = o.bed; MA[k * 4 + 1] = o.bank; MA[k * 4 + 2] = o.wet; MA[k * 4 + 3] = o.moat;
    W.sample(x, n, 1, o, null, true); DO[k] = o.oldDip || 0; HB[k] = o.h; MB[k * 4] = o.bed; MB[k * 4 + 1] = o.bank; MB[k * 4 + 2] = o.wet; MB[k * 4 + 3] = o.moat; RP[k] = o.ramp;
    if (W.square) PK[k] = W.square.ground(x, n);
    OP[k * 2 + 1] = 99999; if (W.openings.some((g) => Math.abs(x - g.x) < 60 && Math.abs(n - g.n) < 60)) { o.openF = 0; W.sample(x, n, 1, o, 5000, true); if (o.openF) { OP[k * 2] = o.h; OP[k * 2 + 1] = o.openF; } }
  }
  const strips = opts.strips || [], NS = strips.length * 4, NT = N + NS;
  const pos = new Float32Array(NT * 3), nA = new Float32Array(NT * 3), nB = new Float32Array(NT * 3), uv = new Float32Array(NT * 2);
  const normals = (H, out) => {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, i0 = Math.max(0, i - 1), i1 = Math.min(nx - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(ny - 1, j + 1);
      const dhdx = (H[j * nx + i1] - H[j * nx + i0]) / (xs[i1] - xs[i0]), dhdn = (H[j1 * nx + i] - H[j0 * nx + i]) / (ns[j1] - ns[j0]);
      const l = Math.hypot(dhdx, 1, dhdn); out[k * 3] = -dhdx / l; out[k * 3 + 1] = 1 / l; out[k * 3 + 2] = dhdn / l; // z = -north
    }
  };
  normals(HA, nA); normals(HB, nB);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; pos[k * 3] = xs[i]; pos[k * 3 + 1] = HA[k]; pos[k * 3 + 2] = -ns[j]; uv[k * 2] = xs[i]; uv[k * 2 + 1] = ns[j]; }
  const HBf = new Float32Array(NT), MAf = new Float32Array(NT * 4), MBf = new Float32Array(NT * 4), RPf = new Float32Array(NT);
  const DTf = new Float32Array(NT), DOf = new Float32Array(NT), OPf = new Float32Array(NT * 2), PKf = new Float32Array(NT).fill(99); PKf.set(PK); OPf.set(OP); DOf.set(DO); DTf.set(DT); HBf.set(HB); MAf.set(MA); MBf.set(MB); RPf.set(RP);
  const idx = new Uint32Array((nx - 1) * (ny - 1) * 6 + strips.length * 6); let q = 0;
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, c = a + 1, b = a + nx, d = b + 1;
    idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = c; idx[q++] = d; idx[q++] = b;
  }
  // earth top behind each parapet: flat quads at the terreplein height from the rampart era on (below the ground before it); same material, so it blends in
  const TOPY = W.TOP + 0.03;
  strips.forEach((qd, si) => {
    const base = N + si * 4;
    for (let k = 0; k < 4; k++) { const v = base + k; W.sample(qd[k][0], qd[k][1], 1, o); const bs = o.base; pos[v * 3] = qd[k][0]; pos[v * 3 + 1] = bs - 6; pos[v * 3 + 2] = -qd[k][1]; nA[v * 3 + 1] = 1; nB[v * 3 + 1] = 1; uv[v * 2] = qd[k][0]; uv[v * 2 + 1] = qd[k][1]; HBf[v] = bs + TOPY; RPf[v] = 1; OPf[v * 2] = bs - 0.7; OPf[v * 2 + 1] = qd.t || 99999; }
    // winding: make the quad face up (+y) whatever the orientation of the strip
    const ax = qd[1][0] - qd[0][0], an = qd[1][1] - qd[0][1], bx = qd[3][0] - qd[0][0], bn = qd[3][1] - qd[0][1], cr = ax * bn - an * bx; // z = -north flips the sign
    if (cr > 0) { idx[q++] = base; idx[q++] = base + 1; idx[q++] = base + 2; idx[q++] = base; idx[q++] = base + 2; idx[q++] = base + 3; }
    else { idx[q++] = base; idx[q++] = base + 2; idx[q++] = base + 1; idx[q++] = base; idx[q++] = base + 3; idx[q++] = base + 2; }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nA, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('aHB', new THREE.BufferAttribute(HBf, 1)); g.setAttribute('aNB', new THREE.BufferAttribute(nB, 3));
  g.setAttribute('aMA', new THREE.BufferAttribute(MAf, 4)); g.setAttribute('aMB', new THREE.BufferAttribute(MBf, 4)); g.setAttribute('aRp', new THREE.BufferAttribute(RPf, 1)); g.setAttribute('aDt', new THREE.BufferAttribute(DTf, 1)); g.setAttribute('aDo', new THREE.BufferAttribute(DOf, 1)); g.setAttribute('aOp', new THREE.BufferAttribute(OPf, 2)); g.setAttribute('aPk', new THREE.BufferAttribute(PKf, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 9000);
  return { geometry: g, tris: idx.length / 3, grid: { nx, ny, cells: (nx - 1) * (ny - 1) } }; // piece P: grid layout for the chunk detail levels (city/chunks.js)
}

const FRAG = `
#ifdef TERR_FAST
#define fbm(q) vn(q)
#endif
{ // round 19: between the houses of today the ground is paved (yards, car parks, squares), not bare earth: from about 1935 inside the walls, later outside (how much: an illustration)
  float tr = length(p - vec2(-10.0, -60.0)), inT = smoothstep(1935.0, 1990.0, uYear) * (1.0 - smoothstep(640.0, 730.0, tr)), outT = smoothstep(1955.0, 2005.0, uYear) * smoothstep(640.0, 730.0, tr) * (1.0 - smoothstep(1050.0, 1500.0, tr)) * 0.6;
  float patch_ = smoothstep(0.30, 0.52, fbm(p * 0.035 + 11.0)); vec3 paved = vec3(0.43, 0.39, 0.33) * (0.86 + 0.28 * vn(p * 0.7)) * (0.94 + 0.12 * vn(p * 5.0));
  g = mix(g, paved, (inT + outT) * mix(0.35, 0.82, patch_)); }
{ // round 52: the open ground between the old houses: weeds and dry grass in patches, trodden darker earth between them; it fades when the yards are paved in the 20th century
  float tr9 = min(length(p - vec2(0.0, -20.0)), length(p - vec2(-766.0, 1028.0)) + 200.0), old9 = (1.0 - smoothstep(1905.0, 1945.0, uYear)) * (1.0 - smoothstep(820.0, 1080.0, tr9)), n1 = fbm(p * 0.021 + 3.0), n2 = fbm(p * 0.10 + 7.0), n3 = vn(p * 1.7);
  vec3 gc9 = texture2D(tGrass, p / 2.6).rgb * uGainG * vec3(0.76, 0.90, 0.46) * (0.78 + 0.4 * n2);
  g = mix(g, g * vec3(0.86, 0.80, 0.72), old9 * 0.55 * smoothstep(0.60, 0.36, n1));
  g = mix(g, gc9, old9 * (uYear < 1567.0 ? 0.82 : 0.5) * smoothstep(0.43, 0.60, n1 * 0.6 + n2 * 0.4 + 0.10 * (n3 - 0.5))); }
{ // ---- terrain blend (round 6): river gravel, bank grass, dry moat floor, rampart earth; masks come per vertex and are mixed by era
  vec4 mk = mix(vMA, vMB, vTt); float bed = mk.x, bank = mk.y, wet = mk.z, moat = mk.w, rp = vRp * vTt;
  bed = max(bed, vMA.x * vTt * (1.0 - smoothstep(1881.0, 1883.0, uYear)) * 0.85); // round 15: the old bed stays an open, dry, dirty channel until it is covered in 1881
  float slope = 1.0 - vWN.y;
  float nA = fbm(p * 0.08 + 4.0), nB = vn(p * 0.7), nC = vn(p * 4.3), nD = fbm(p * 0.03 + 9.0);
  vec3 grassC = texture2D(tGrass, p / 2.6).rgb * uGainG * vec3(0.84, 0.96, 0.56) * (0.8 + 0.4 * nA);
  vec3 gravel = mix(vec3(0.62, 0.57, 0.46), vec3(0.82, 0.78, 0.67), smoothstep(0.35, 0.75, nD)) * (0.78 + 0.44 * nA) * (0.86 + 0.28 * nB) * (0.88 + 0.24 * nC);
  gravel = mix(gravel, vec3(0.30, 0.27, 0.22), 0.55 * smoothstep(0.72, 0.9, nB * nC * 1.6)); // dark cobbles
  gravel *= mix(1.0, 0.55, wet);
  vec3 bankC = mix(earth * 0.9, grassC * vec3(0.80, 0.93, 0.92), 0.82 + 0.18 * smoothstep(0.3, 0.7, nA + 0.25 * nB - 0.12)); // round 10a: a green band along the banks
  g = mix(g, bankC, clamp(bank * (0.75 + 0.5 * nB), 0.0, 1.0));
  { vec3 crackC = texture2D(tCrack, p / 4.0).rgb * uGainC * (0.7 + 0.2 * nA); gravel = mix(gravel, crackC, 0.7 * (1.0 - wet) * smoothstep(0.3, 0.6, bed)); } // cracked mud: the dry river bed only
  g = mix(g, gravel, smoothstep(0.12, 0.8, bed + (nB - 0.5) * 0.25 * (1.0 - abs(bed * 2.0 - 1.0))));
  { float ob = max(vMA.x - vMB.x, 0.0) * vTt * (1.0 - smoothstep(1881.0, 1883.0, uYear)); // round 15: the old bed after the diversion: cracked, dirty, weedy, with dark rubbish-like patches
    if (ob > 0.02) { float inb = smoothstep(0.25, 0.75, ob);
      g = mix(g, mix(vec3(0.36, 0.29, 0.21), vec3(0.50, 0.42, 0.31), nB) * (0.8 + 0.3 * nA), inb * 0.5);
      g = mix(g, vec3(0.19, 0.15, 0.11), inb * 0.75 * smoothstep(0.55, 0.75, vn(p * 1.1 + 11.0) * (0.5 + nA)));
      g = mix(g, vec3(0.30, 0.40, 0.16) * (0.8 + 0.4 * nC), inb * 0.6 * smoothstep(0.62, 0.78, vn(p * 0.8 + 31.0)));
    } }
  vec3 moatC = mix(earth * 0.82, grassC * 0.92, smoothstep(0.30, 0.62, nD + 0.2 * nB));
  moatC *= 0.9 + 0.2 * nC;
  g = mix(g, moatC, smoothstep(0.15, 0.7, moat));
  vec3 rampC = mix(grassC * 0.88, earth * 0.95, smoothstep(0.40, 0.72, fbm(p * 0.045 + 3.0)));
  g = mix(g, rampC, smoothstep(0.1, 0.6, rp));
  g = mix(g, earth * 0.62 * (0.85 + 0.3 * nC), smoothstep(0.30, 0.65, slope) * max(max(moat, rp), bed * 0.5)); // steep earth faces: bare and darker
  ${GREEN_GROUND}
}
#ifdef TERR_FAST
#undef fbm
#endif`;

export function patchTerrain(mat) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh) => {
    prev(sh);
    const V = 'varying vec2 vMet; varying vec3 vWP;';
    sh.vertexShader = sh.vertexShader
      .replace(V, V + '\nattribute float aHB; attribute vec3 aNB; attribute vec4 aMA; attribute vec4 aMB; attribute float aRp; attribute float aDt; attribute float aDo; attribute vec2 aOp; attribute float aPk; varying vec4 vMA; varying vec4 vMB; varying float vRp; varying float vTt; uniform sampler2D tCrack; uniform vec3 uGainC;')
      .replace('#include <beginnormal_vertex>', `float tT = uSim > 0.5 && uYa < ${T_VENICE}.0 ? smoothstep(0.0, 1.0, clamp((uYear - ${T_VENICE}.0) / max(uGs, 1.0), 0.0, 1.0)) : step(${T_VENICE}.0, uYear);
vTt = tT;
float pkn = step(aPk, 50.0) * step(2021.3, uYear), opn = max(step(aOp.y, uYear), pkn);
vec3 objectNormal = normalize(mix(mix(normal, aNB, tT), vec3(0.0, 1.0, 0.0), opn * 0.85));
#ifdef USE_TANGENT
  vec3 objectTangent = vec3( tangent.xyz );
#endif`)
      .replace('#include <begin_vertex>\nvMet = uv;', '#include <begin_vertex>\nfloat medOn = uSim > 0.5 && uYa < 1375.0 ? smoothstep(0.0, 1.0, clamp((uYear - 1375.0) / max(uGs, 1.0), 0.0, 1.0)) : step(1375.0, uYear);\ntransformed.y = mix(position.y, aHB, tT) - aDt * medOn * (1.0 - tT) - aDo * tT * (1.0 - smoothstep(1881.0, 1883.0, uYear)); vMA = vec4(aMA.xyz, aMA.w * medOn); vMB = aMB; vRp = aRp * (1.0 - opn); if (opn > 0.5) { transformed.y = pkn > 0.5 ? aPk : aOp.x; vMB = vec4(aMB.xyz, 0.0); }\nvMet = uv;')
      .replace('abs(wn0.y) > 0.985 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), wn0))', 'vec3(1.0, 0.0, 0.0)');
    sh.fragmentShader = sh.fragmentShader
      .replace(V, V + '\nvarying vec4 vMA; varying vec4 vMB; varying float vRp; varying float vTt; uniform sampler2D tCrack; uniform vec3 uGainC;')
      .replace('g *= 0.82 + 0.36 * fbm(p * 0.03);', 'g *= 0.82 + 0.36 * fbm(p * 0.03);' + FRAG);
  };
  return mat;
}





