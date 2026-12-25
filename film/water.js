// The Pedieos stream (round 6): a narrow meandering ribbon of animated water inside the broad gravel bed (the bed is in the terrain).
// Custom shader: scrolling multi-octave ripple normals, fresnel reflection of the HDRI sky, slight transparency, soft foam / wet edge.
import * as THREE from 'three';
import { T_VENICE, sstep } from './fields.js?v=2612252355';

export function buildWater(W, U, hdrTex, sunDir, glsl) {
  // round 15: the river is shown in the RAINY SEASON: full water over the flat floor of the channel, bank to bank (the edge is found by walking out
  // from the centre line until the ground is higher than the water). mode 0 = water, 1 = thin trickle in the old bed (1567 to 1881), 2 = soft pulse that
  // points out the new course in 1567 to 1600.
  const pos = [], uvA = [], dir = [], win = [], hwA = [], modeA = [], idx = [];
  const COLS = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1], COLS_T = [-1, 0, 1], COLS_P = [-1, -0.5, 0, 0.5, 1];
  const strip = (P, cols, mode, w0, flow, hwOf, yOf, open) => { // P: points {cx, cy, tx, ty, s, ok}; hwOf(q, side) half width; yOf(q)
    let runOpen = false;
    for (const q of P) {
      if (!q.ok) { runOpen = false; continue; }
      for (const u of cols) { const hw = hwOf(q, u < 0 ? -1 : 1); pos.push(q.cx - q.ty * u * hw, yOf(q), -(q.cy + q.tx * u * hw)); uvA.push(u * hw, q.s); dir.push(q.tx, -q.ty); win.push(w0[0], w0[1]); hwA.push(hw || 1); modeA.push(mode, flow); }
      const cur = pos.length / 3 - cols.length;
      if (runOpen) { const prev = cur - cols.length; for (let k = 0; k < cols.length - 1; k++) { const a = prev + k, b = prev + k + 1, c = cur + k, d = cur + k + 1; idx.push(a, c, b, b, c, d); } }
      runOpen = true;
    }
    void open;
  };
  for (const R of W.runs) {
    const win0 = R.st === 0 ? [-9999, T_VENICE] : [T_VENICE, 9999], n = R.pts.length, o = W.res();
    const flow = R.pts[n - 1][0] >= R.pts[0][0] ? 1 : -1; // the Pedieos runs east to the sea: that is downstream
    const P = [];
    for (let i = 0; i < n; i++) {
      const a = R.pts[Math.max(0, i - 1)], b = R.pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
      const s = R.s[i], ww = R.wWater ? R.wWater(s) : R.wBed(s) / 3, m = R.mer(s), cx = R.pts[i][0] - ty * m, cy = R.pts[i][1] + tx * m;
      W.sample(cx, cy, R.st, o);
      const D = R.depth(s), th = R.big ? 0.7 : 0.3, full = (D * 1.0 + th), ok = (R.big ? o.carve > 0.28 : o.carve > full * 0.8) && Math.hypot(cx, cy) < 1900;
      P.push({ cx, cy, tx, ty, s, hw: ww / 2, y: R.big ? Math.max(o.base - D + 0.32, o.h + 0.22) : /* round 17: where the channel is shallow (a ford, a crossing) the water goes on, only less deep */ o.base - D - th + 0.3, ok, eL: 0, eR: 0 });
    }
    for (let i = 0; i < n; i++) { let acc = 0, c = 0; for (let k = -14; k <= 14; k++) { const j = i + k; if (j >= 0 && j < n) { acc += P[j].y; c++; } } P[i].ys = acc / c; }
    if (R.big) { // bank to bank: walk out on each side until the ground is above the water (at most 10 m, so the channel stays 12 to 20 m wide)
      for (const q of P) { if (!q.ok) continue; for (const sg of [-1, 1]) { let d = 1.5; for (; d < 10; d += 0.75) { W.sample(q.cx - q.ty * sg * d, q.cy + q.tx * sg * d, R.st, o); if (o.h > q.ys - 0.04) break; } q[sg < 0 ? 'eL' : 'eR'] = Math.max(2.5, d - 0.4); } }
      for (let pass = 0; pass < 2; pass++) for (const k of ['eL', 'eR']) { const c = P.map((q) => q[k]); for (let i = 0; i < n; i++) { let a = 0, m = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { a += c[j]; m++; } P[i][k] = a / m; } }
    } else for (const q of P) { q.eL = q.eR = q.hw; }
    strip(P, COLS, 0, win0, flow, (q, sg) => (sg < 0 ? q.eL : q.eR), (q) => q.ys);
    if (R.st === 0 && R.big && W.oldIdx) { // the old bed after the diversion: a thin brown trickle in the shallow depression until it is covered (1881)
      const T = [];
      for (const q of P) { const near = W.oldIdx.nearest(q.cx, q.cy, 6); if (!near) { T.push({ ok: false }); continue; } const m2 = Math.sin(q.s / 23) * 1.1; const cx = q.cx - q.ty * m2, cy = q.cy + q.tx * m2; W.sample(cx, cy, 1, o); T.push({ cx, cy, tx: q.tx, ty: q.ty, s: q.s, ok: o.oldDip > 0.5, y: o.base - o.oldDip + 0.07 }); }
      strip(T, COLS_T, 1, [T_VENICE, 1881], flow, (q) => 0.7, (q) => q.y);
    }
    if (R.st === 1 && R.big) { // 1567 to 1600: a soft pulse along the new course only (not where the river was always there)
      const Q = P.map((q) => ({ cx: q.cx, cy: q.cy, tx: q.tx, ty: q.ty, s: q.s, ys: q.ys, ok: q.ok && !W.riverIdx[0].some((r0) => r0.idx.nearest(q.cx, q.cy, 40)) }));
      strip(Q, COLS_P, 2, [1567, 1600], flow, () => 24, (q) => q.ys + 0.12, null);
    }
  }
  for (const [a, b, y, hw] of W.still || []) { // round 47: standing water in the moat and the wet stretches of the medieval ditch; the ground is its edge
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
    const e = 0.6; strip([{ cx: a[0] - tx * e, cy: a[1] - ty * e, tx, ty, s: a[0] * tx + a[1] * ty, ys: y, ok: true }, { cx: b[0] + tx * e, cy: b[1] + ty * e, tx, ty, s: a[0] * tx + a[1] * ty + L, ys: y, ok: true }], COLS, 0.2, W.stillWin, 1, () => hw, (q) => q.ys);
  }
  if (!idx.length) return null;  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aUV', new THREE.Float32BufferAttribute(uvA, 2));
  g.setAttribute('aDir', new THREE.Float32BufferAttribute(dir, 2)); g.setAttribute('aWin', new THREE.Float32BufferAttribute(win, 2)); g.setAttribute('aHW', new THREE.Float32BufferAttribute(hwA, 1)); g.setAttribute('aM', new THREE.Float32BufferAttribute(modeA, 2));
  g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 9000);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), { uYear: U.uYear, uGs: U.uGs, uSim: U.uSim, uTime: U.uTime, uRad: U.uRad, uWash: U.uWash, uVoidAll: U.uVoidAll, sunDir: { value: sunDir }, tHdr: { value: hdrTex }, uDry: (U.uDry = U.uDry || { value: 0 }) }),
    vertexShader: `attribute vec2 aUV; attribute vec2 aDir; attribute vec2 aWin; attribute float aHW; attribute vec2 aM; varying vec2 vUv; varying vec2 vDir; varying vec2 vWin; varying float vHW; varying vec3 vWp; varying vec2 vM;
#include <fog_pars_vertex>
void main(){ vUv = aUV; vDir = aDir; vWin = aWin; vHW = aHW; vM = aM; vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `uniform float uYear, uGs, uSim, uTime, uRad, uWash, uVoidAll, uDry; uniform vec3 sunDir; uniform sampler2D tHdr; varying vec2 vUv; varying vec2 vDir; varying vec2 vWin; varying float vHW; varying vec3 vWp; varying vec2 vM;
#include <fog_pars_fragment>
${glsl}
float hf(float a, float c, float t){ return 0.5 * vn(vec2(a * 0.22 - t * 1.6, c * 0.5)) + 0.3 * vn(vec2(a * 0.6 - t * 2.4 + 7.0, c * 1.2)) + 0.2 * vn(vec2(a * 1.7 - t * 3.2, c * 2.6 + 3.0)); }
void main(){
  float win = smoothstep(vWin.x, vWin.x + max(uGs, 1.0), uYear) * (1.0 - smoothstep(vWin.y, vWin.y + max(uGs, 1.0), uYear));
  if (uSim < 0.5) win = step(vWin.x, uYear) * step(uYear, vWin.y);
  float a = vUv.y, c = vUv.x, t = uTime * (vM.x > 0.1 && vM.x < 0.4 ? 0.22 : 1.0), edge = clamp(abs(c) / vHW, 0.0, 1.0);
  if (vM.x > 1.5) { // round 15: the pulse that points out the new course, 1567 to 1600 (light blue, travelling downstream, fading out by 1600)
    float w2 = smoothstep(1567.0, 1568.5, uYear) * (1.0 - smoothstep(1585.0, 1600.0, uYear)); if (w2 < 0.01) discard;
    float ph = 0.5 + 0.5 * sin(6.2831853 * (a * vM.y / 320.0 - t * 0.07)), pf = ph * ph * ph;
    float al = pf * (1.0 - smoothstep(0.0, 1.0, edge)) * 0.5 * w2; if (al < 0.01) discard;
    gl_FragColor = vec4(vec3(0.45, 0.78, 1.0), al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
    return;
  }
  if (win < 0.01) discard;
  if (vM.x > 0.5) { // the trickle in the old bed: thin, brown, dirty
    float w3 = (1.0 - smoothstep(0.55, 1.0, edge + 0.25 * (vn(vec2(a * 0.5, 2.0)) - 0.5))) * (0.55 + 0.45 * vn(vec2(a * 0.08, 7.0)));
    gl_FragColor = vec4(vec3(0.20, 0.145, 0.085) + 0.05 * vn(vec2(a * 0.8 - t * 0.3, c * 2.0)), 0.8 * w3 * win);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
    return;
  }
  if (uDry > 0.99) discard;
  float e = 0.4, h0 = hf(a, c, t), dA = hf(a + e, c, t) - h0, dC = hf(a, c + e, t) - h0;
  vec3 T = normalize(vec3(vDir.x, 0.0, vDir.y)), Cx = vec3(-T.z, 0.0, T.x);
  float amp = 0.5 / (1.0 + length(cameraPosition - vWp) / 110.0); // calmer ripples with distance (no shimmer)
  vec3 N = normalize(T * (-dA / e * amp) + Cx * (-dC / e * amp) + vec3(0.0, 1.0, 0.0));
  vec3 V = normalize(cameraPosition - vWp);
  float F = 0.10 + 0.90 * pow(1.0 - max(dot(N, V), 0.0), 3.6); // film edition: seen from above, water shows its own dull green-brown; the sky lies on it only at a flat angle (it was a pale blue sheet)
  vec3 R = reflect(-V, N); R.y = abs(R.y);
  vec2 suv = vec2(atan(R.z, R.x) * 0.15915494 + 0.5, asin(clamp(R.y, -1.0, 1.0)) * 0.31830989 + 0.5);
  vec3 sky = min(texture2D(tHdr, suv).rgb, vec3(1.3)) * 0.8; /* film edition: the sky in the water is not whiter than the sky */
  float deep = 1.0 - smoothstep(0.0, 0.95, edge);
  vec3 body = mix(vec3(0.27, 0.27, 0.15), vec3(0.15, 0.27, 0.25), deep); // muddy blue-green, light
  body *= 0.85 + 0.3 * vn(vec2(a * 0.12, c * 0.3));
  float spec = pow(max(dot(R, normalize(sunDir)), 0.0), 160.0) * 3.0;
  float glint = smoothstep(0.78, 0.92, hf(a * 1.4 + 3.0, c * 1.6, t * 1.3)) * 0.14 / (1.0 + length(cameraPosition - vWp) / 400.0); // moving glints (film edition: faint; they read as white rings)
  vec3 col = body * (1.0 - F) + sky * F + vec3(1.0, 0.88, 0.7) * (spec + glint);
  float foam = smoothstep(0.62, 0.95, edge) * (0.3 + 0.7 * vn(vec2(a * 1.6 - t * 0.5, c * 3.1))) + 0.3 * smoothstep(0.9, 0.99, edge);
  col = mix(col, vec3(0.58, 0.55, 0.45), clamp(foam, 0.0, 0.55));
  float alpha = mix(0.86, 0.95, deep) * (1.0 - smoothstep(0.86, 1.0, edge));
  alpha = clamp(alpha, 0.0, 0.95) * win * (1.0 - uDry);
  float vAmt = voidAmt(vWp.xz); col = mix(col, vec3(0.78, 0.88, 0.96), vAmt);
  gl_FragColor = vec4(col, alpha);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 4; mesh.frustumCulled = false;
  return { mesh, tris: idx.length / 3 };
}
void sstep;


