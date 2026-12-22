// Round 29: fights drawn the way a history atlas draws them. An arrow grows along the way an army took; a ring pulses where the fighting was.
// Both are painted over the picture (no depth test), so they read as the archive's own marks on its reconstruction, not as things that stood in the town.
// Never drawn: killing, the dead, flags. Colours: amber = the side that attacks or comes in, cyan = the side that holds the place or goes out; the scene's label says who is who.
export const AMBER = '#f2a22e', CYAN = '#46b4d8', PALE = '#e9eef2';

export function createBattle({ THREE, scene, groundAt }) {
  const G = new THREE.Group(); scene.add(G); const items = [];
  const VS = 'attribute float aU; attribute float aV; varying float vU; varying float vV; void main(){ vU = aU; vV = aV; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const FS = 'varying float vU; varying float vV; uniform float uK, uT, uDash; uniform vec3 uCol; void main(){ if (vU > uK) discard; if (uDash > 0.5 && fract(vU * 11.0) > 0.62) discard; float edge = smoothstep(uK - 0.12, uK, vU), side = smoothstep(0.6, 1.0, abs(vV)), ch = step(0.5, fract(vU * 16.0 - uT * 0.7 - abs(vV) * 0.45)); vec3 c = mix(uCol, vec3(1.0), 0.16 * ch + 0.5 * edge + 0.45 * side); gl_FragColor = vec4(c, 0.42 + 0.2 * ch + 0.3 * edge + 0.3 * side); }';
  const smooth = (P, step = 9) => { // Catmull-Rom through the points, about every `step` metres
    if (P.length < 3) { const [a, b] = P, n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)), o = []; for (let i = 0; i <= n; i++) o.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); return o; }
    const o = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); } }
    o.push(P[P.length - 1]); return o; };
  // arrow(path, { col, w (width in metres), at (second it starts), dur (seconds it takes to grow), dash (an account that is one of several), lift })
  let dry = null; // round 48: the points of everything that will be drawn, so that the camera has all of it in the picture
  const collect = (draw) => { dry = []; try { draw(); } finally { const d = dry; dry = null; return d; } };
  function arrow(P, o = {}) {
    if (dry) { for (const p of smooth(P, 40)) dry.push([p[0], p[1], 4]); return null; }
    const pts = smooth(P), w = o.w || 12, lift = o.lift == null ? 5 : o.lift, S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = S[S.length - 1] || 1, head = Math.min(L * 0.4, w * 2.4), pos = [], aU = [], aV = [], idx = [];
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = S[i] / L, d = L - S[i];
      const hw = d < head ? w * 1.15 * (d / head) : w * 0.5 * (0.5 + 0.5 * Math.min(1, S[i] / (L - head || 1))), y = groundAt(pts[i][0], pts[i][1]) + lift;
      pos.push(pts[i][0] + nx * hw, y, -(pts[i][1] + ny * hw), pts[i][0] - nx * hw, y, -(pts[i][1] - ny * hw)); aU.push(u, u); aV.push(1, -1); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(aU, 1)); g.setAttribute('aV', new THREE.Float32BufferAttribute(aV, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: VS, fragmentShader: FS, uniforms: { uK: { value: 0 }, uT: { value: 0 }, uDash: { value: o.dash ? 1 : 0 }, uCol: { value: new THREE.Color(o.col || AMBER) } } });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 30; G.add(mesh);
    const t0 = o.at || 0, dur = o.dur || 3.5; items.push({ mesh, set: (t) => { m.uniforms.uK.value = Math.min(1, Math.max(0, (t - t0) / dur)); m.uniforms.uT.value = t; } }); return mesh;
  }
  // ring(x, north, radius, { col, at }): where the fighting was
  function ring(x, n, r, o = {}) {
    if (dry) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dry.push([x + a * r, n + b * r, 4]); return null; }
    const m = new THREE.MeshBasicMaterial({ color: o.col || PALE, transparent: true, opacity: 0, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), mesh = new THREE.Mesh(new THREE.RingGeometry(r * 0.8, r, 56), m);
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, groundAt(x, n) + 6, -n); mesh.frustumCulled = false; mesh.renderOrder = 31; G.add(mesh);
    const t0 = o.at || 0; items.push({ mesh, set: (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 0.8)), p = 0.5 + 0.5 * Math.sin((t - t0) * 3.2); m.opacity = k * (0.45 + 0.4 * p); mesh.scale.setScalar(0.85 + 0.2 * p); } }); return mesh;
  }
  const update = (t) => { for (const it of items) it.set(t); };
  const clear = () => { for (const it of items) { G.remove(it.mesh); it.mesh.geometry.dispose(); it.mesh.material.dispose(); } items.length = 0; };
  return { arrow, ring, update, clear, collect };
}
