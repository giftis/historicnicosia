// cutaway.js (round 39): a building of the map opens for a scene that happened inside it. Its roof and the walls on the visitor's side come down stone by stone
// along a line of light; fine lines keep showing where they stood; when the scene is over they go up again. One test in the building shader does it for every
// building and for its shadow, so nothing is added to the map and nothing of it is replaced.
const V = () => ({ value: [0, 0, 0, 0] });
export const CUT_U = { uCa0: V(), uCb0: V(), uCc0: V(), uCd0: V(), uCa1: V(), uCb1: V(), uCc1: V(), uCd1: V() };
export const CUT_DECL = 'uniform vec4 uCa0, uCb0, uCc0, uCd0, uCa1, uCb1, uCc1, uCd1;';
// a: middle x, z, cos, sin. b: half width, half depth, height of the walls that stay, height of the walls that go. c: how far open, where the cut begins (metres towards the visitor), over how many metres, ground. d: direction of the visitor (2), top, how thick a wall is (further in everything goes)
const one = (i) => `if (uCc${i}.x > 0.001) { vec2 d_ = vWP.xz - uCa${i}.xy; float u_ = d_.x * uCa${i}.z - d_.y * uCa${i}.w, v_ = -d_.x * uCa${i}.w - d_.y * uCa${i}.z, e_ = min(uCb${i}.x - abs(u_), uCb${i}.y - abs(v_));
  if (e_ > 0.0) { float y_ = vWP.y - uCc${i}.w, lim_ = mix(uCb${i}.z, uCb${i}.w, smoothstep(uCc${i}.y, uCc${i}.y + uCc${i}.z, u_ * uCd${i}.x + v_ * uCd${i}.y)); if (e_ > uCd${i}.w) lim_ = min(lim_, 0.03);
    float now_ = mix(uCd${i}.z, lim_, uCc${i}.x) + (fract(sin(floor(vWP.x / 0.8) * 12.9898 + floor(vWP.z / 0.8) * 39.425 + floor(vWP.y / 0.45) * 78.233) * 43758.5453) - 0.5) * 6.0 * uCc${i}.x * (1.0 - uCc${i}.x);
    if (y_ > now_) discard; cutLine = max(cutLine, exp(min(0.0, y_ - now_) * 6.0) * step(now_, uCd${i}.z - 0.4)); } }`;
export const CUT_TEST = `float cutLine = 0.0;
#if defined(K_TIMED) && !defined(SIM_WATER) && !defined(GROUND) && !defined(SIM_GHOST)
${one(0)}
${one(1)}
#endif
`;
// for shaders that know only the ground place of a pixel (trees, palms): nothing grows inside an opened room
export const CUT_PLANTS = (p) => [0, 1].map((i) => `if (uCc${i}.x > 0.25) { vec2 d_ = ${p} - uCa${i}.xy; if (abs(d_.x * uCa${i}.z - d_.y * uCa${i}.w) < uCb${i}.x - 0.6 && abs(-d_.x * uCa${i}.w - d_.y * uCa${i}.z) < uCb${i}.y - 0.6) discard; }`).join('\n');
const BLUE9 = new URLSearchParams(location.search).get('cutblue') !== '0'; /* the city page's blue cut edge and blue box round an opened room: back in the film on 23.12.2026, chosen by the owner from before/after pictures (council 1668, St Sophia 1359). ?cutblue=0 shows the film without it */
export const CUT_GLOW = BLUE9 ? 'simEmit += vec3(0.42, 0.80, 1.0) * cutLine; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.97, 1.0), cutLine * 0.7);' : 'simEmit += vec3(0.30, 0.27, 0.22) * cutLine; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.93, 0.88), cutLine * 0.6);'; // film edition: the cut edge is pale stone, not blue light

export function createCutter({ THREE, scene, dirty }) {
  const S = [0, 1].map((i) => ({ i, k: 0, to: 0, key: null, box: null, group: null, born: 0, started: false })), now = () => performance.now() / 1000;
  const lines = (b) => { // the outline of what has been taken away
    const c = Math.cos(b.rot), s = Math.sin(b.rot), W = (u, v, y) => [b.x + u * c - v * s, b.y0 + y, -(b.n + u * s + v * c)], w = b.w / 2, d = b.d / 2, h = b.h, Q = [[-w, -d], [w, -d], [w, d], [-w, d]], P = []; for (let i = 0; i < 4; i++) { const p = Q[i], q = Q[(i + 1) % 4]; P.push(...W(p[0], p[1], h), ...W(q[0], q[1], h), ...W(p[0], p[1], 0), ...W(p[0], p[1], h)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const L = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#9fdcf3', transparent: true, opacity: 0 })); L.userData.line = true; L.renderOrder = 4; return L; };
  const put = (q) => { const e = q.k * q.k * (3 - 2 * q.k); CUT_U['uCc' + q.i].value[0] = e; if (q.group) { q.group.visible = q.k > 0.01; for (const m of q.group.children) if (m.userData.line) m.material.opacity = (BLUE9 ? 0.55 : 0.0) * e; /* film edition: the blue box round the opened room, as on the city page (see BLUE9) */ } };
  const drop = (q) => { if (q.group) { scene.remove(q.group); q.group.traverse((m) => { if (m.userData.line) { m.geometry.dispose(); m.material.dispose(); } }); } q.group = null; q.key = null; q.box = null; q.k = 0; q.to = 0; put(q); dirty(); };
  return {
    open(key, b, build) { // b: { x, n, rot, w, d, h, y0, front: [u, v], start, ramp, far, low, wall }
      for (const q of S) if (q.key === key) { q.to = 1; return; } const q = S.find((o) => !o.key) || S.slice().sort((a, c) => a.to - c.to || a.born - c.born)[0]; if (q.key) drop(q); for (const o of S) if (o !== q && o.key) o.to = 0;
      Object.assign(q, { key, box: b, to: 1, k: 0, born: now(), started: false }); const m = b.margin == null ? 1.2 : b.margin, U = (n, v) => { CUT_U[n + q.i].value = v; };
      U('uCa', [b.x, -b.n, Math.cos(b.rot), Math.sin(b.rot)]); U('uCb', [b.w / 2 + m, b.d / 2 + m, b.far == null ? b.h + 2 : b.far, b.low == null ? 0.5 : b.low]); U('uCc', [0, b.start || 0, b.ramp || 0.5, b.y0]); U('uCd', [b.front[0], b.front[1], b.h + 3, b.wall == null ? m + 0.7 : b.wall > 100 ? 1e4 : m + b.wall]);
      q.group = build(); q.group.add(lines(b)); scene.add(q.group); put(q); dirty(); },
    start(key) { for (const q of S) if (q.key === key) { q.started = true; q.to = 1; } },
    close(key) { for (const q of S) if (q.key && (key == null || q.key === key)) q.to = 0; },
    extra: null, // a building that is about to open: looked through when the best side is chosen
    /* film edition (23.12.2026): does this point lie inside a building that is open or opening? (m: margin in metres). For the things an earlier sentence put up on the very spot where a room now opens */ covers(x, z, m = 0.3) { for (const q of S) if (q.key && q.to) { const b = q.box, c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dn = -z - b.n; if (Math.abs(dx * c + dn * s) < b.w / 2 + m && Math.abs(-dx * s + dn * c) < b.d / 2 + m) return true; } return false; },
    hides(x, z) { const X = this.extra; if (X) { const c = Math.cos(X.rot), s = Math.sin(X.rot), dx = x - X.x, dn = -z - X.n; if (Math.abs(dx * c + dn * s) < X.w / 2 + 3 && Math.abs(-dx * s + dn * c) < X.d / 2 + 3) return true; } for (const q of S) if (q.key && q.to) { const b = q.box, c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dn = -z - b.n; if (Math.abs(dx * c + dn * s) < b.w / 2 + 3 && Math.abs(-dx * s + dn * c) < b.d / 2 + 3) return true; } return false; },
    update(dt) { let on = false; for (const q of S) { if (!q.key) continue; if (q.to && !q.started && now() - q.born > 12) q.to = 0; const k0 = q.k; q.k = Math.max(0, Math.min(1, q.k + (q.to ? dt / 1.7 : -dt / 1.1))); if (q.k !== k0) { on = true; put(q); dirty(); } if (!q.to && q.k <= 0) drop(q); } return on; },
    state: () => S.map((q) => [q.key, q.k, q.to]),
  };
}
