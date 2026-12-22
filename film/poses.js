// poses.js: people of a scene who do something: rest, sit, clap, work with a tool, run, and hold things in the hand.
// The CC0 models already carry these movements; each is baked once, when a scene first asks for it, one per frame.
// A robe (a still shape made in life.js) follows the body: every point of it moves with the nearest points of the body.
export function createPoses({ THREE, bake, assemble, mkMesh, lifeMat, G, triCount }) {
  const CLIP = { idle: ['Idle'], sit: ['Sitting'], clap: ['Clapping'], work: ['SwordSlash', 'Sword_Slash'], run: ['_Run', 'Run'], walk: ['_Walk', 'Walk'], strike: ['Punch', 'Punch_Right'] };
  // ---- round 52: gestures. They start from the resting (or walking) movement; then single bones are turned. Angles in radians round the axes of the standing person:
  // x: forward and down (+) or up (-), y: to the side, z: outwards. t runs from 0 to 2 pi once per cycle.
  const S = Math.sin, GEST = {
    talk: ['idle', (B, t) => { B.arm('R', -0.3 - 0.22 * S(t), 0.12, -1.3 - 0.5 * S(t + 1)); B.x('Head', 0.05 * S(t * 2)); B.y('Head', 0.16 * S(t)); }],
    point: ['idle', (B, t) => { B.arm('R', -1.42 + 0.06 * S(t), 0.12, -0.1); }],
    cheer: ['idle', (B, t) => { for (const s of 'LR') B.arm(s, -2.5 + 0.28 * S(t * 2 + (s === 'L' ? 0 : 0.9)), 0.35, -0.35); B.up(0.05 * Math.abs(S(t * 2))); }],
    pray: ['idle', (B, t) => { for (const s of 'LR') B.arm(s, -0.52, -0.42, -2.25); B.x('Head', 0.34 + 0.05 * S(t)); B.x('Torso', 0.08); }], /* film edition: hands together before the breast (the forearms pointed straight ahead) */
    bow: ['idle', (B, t) => { const k = 0.82 + 0.18 * S(t); B.x('Abdomen', 0.42 * k); B.x('Torso', 0.3 * k); B.x('Head', 0.3 * k); B.arm('R', -0.5 * k, 0, -0.9 * k); }],
    kneel: ['idle', (B, t) => { B.leg('L', -1.5, 1.5); B.leg('R', 0.12, 1.5); B.up(-0.43); B.x('Torso', 0.14); B.x('Head', 0.26 + 0.04 * S(t)); B.arm('L', -0.5, 0, -0.9); }],
    beg: ['idle', (B, t) => { for (const s of 'LR') { B.leg(s, 0.08, 1.55); B.arm(s, -0.95 + 0.1 * S(t), -0.2, -0.95); } B.up(-0.46); B.x('Torso', 0.12 + 0.05 * S(t)); }],
    weep: ['idle', (B, t) => { for (const s of 'LR') B.arm(s, -0.95, -0.18, -1.75); B.x('Head', 0.46); B.x('Torso', 0.2 + 0.05 * S(t * 2)); }],
    carry: ['idle', (B) => { for (const s of 'LR') B.arm(s, -0.5, -0.05, -0.95); }],
    bear: ['walk', (B) => { for (const s of 'LR') B.arm(s, -0.5, -0.05, -0.95, true); }],
    bound: ['walk', (B) => { for (const s of 'LR') B.arm(s, 0.38, -0.2, -0.45, true); B.x('Head', 0.22); }], /* film edition: a captive walks with the hands behind the back and the head down (with 'bear' and nothing to carry the arms pointed ahead) */
    drink: ['idle', (B, t) => { const k = 0.5 + 0.5 * S(t); B.arm('R', -0.45 - 0.5 * k, -0.1, -1.0 - 0.85 * k); B.x('Head', -0.16 * k); }],
    dance: ['idle', (B, t) => { for (const s of 'LR') B.arm(s, -0.12, 1.35, -0.12); B.up(0.07 * Math.abs(S(t * 2))); B.leg('L', -0.5 * Math.max(0, S(t * 2)), 0.6 * Math.max(0, S(t * 2))); B.leg('R', -0.5 * Math.max(0, -S(t * 2)), 0.6 * Math.max(0, -S(t * 2))); }],
  };
  for (const k in GEST) CLIP[k] = CLIP[GEST[k][0]];
  function tweak(pose, root, norm) { // returns f(t): turns the bones and gives back a function that puts them back
    const g = GEST[pose]; if (!g) return null; const N = {}; root.traverse((n) => { if (n.isBone) N[n.name.replace('.', '')] = n; }); const q = new THREE.Quaternion(), p = new THREE.Quaternion(), ax = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) }, v = new THREE.Vector3(), v2 = new THREE.Vector3(), old = new Map(), keep = (b) => { if (!old.has(b)) old.set(b, [b.position.clone(), b.quaternion.clone()]); };
    const turn = (name, a, ang) => { const b = N[name]; if (!b || !ang) return; keep(b); b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(p); q.setFromAxisAngle(ax[a], ang); b.quaternion.premultiply(q.premultiply(p.clone().invert()).multiply(p)); b.updateMatrixWorld(true); };
    const lift = (b, d) => { if (!b) return; keep(b); b.parent.updateWorldMatrix(true, false); b.getWorldPosition(v); v.y += d / norm.sc; b.position.copy(b.parent.worldToLocal(v)); b.updateMatrixWorld(true); };
    const B = { x: (n, a) => turn(n, 'x', a), y: (n, a) => turn(n, 'y', a), z: (n, a) => turn(n, 'z', a), up: (d) => lift(N.Body && N.Body.parent && N.Body.parent.isBone ? N.Body : N.Hips, d),
      arm: (s, up, out, bend) => { const b = N['UpperArm' + s]; if (!b) return; b.getWorldPosition(v); const c = N.Torso ? N.Torso.getWorldPosition(v2).x : 0, d = v.x > c ? 1 : -1; turn('UpperArm' + s, 'z', d * out); turn('UpperArm' + s, 'x', up); turn('LowerArm' + s, 'x', bend); },
      leg: (s, a, k) => { const U = N['UpperLeg' + s], L = N['LowerLeg' + s], F = N['Foot' + s]; if (!U || !L) return; const free = F && F.parent !== L; let fp = null, fq = null; if (free) { keep(F); L.updateWorldMatrix(true, false); fp = L.worldToLocal(F.getWorldPosition(new THREE.Vector3())); fq = L.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(F.getWorldQuaternion(new THREE.Quaternion())); } turn('UpperLeg' + s, 'x', a); turn('LowerLeg' + s, 'x', k); if (free) feet.push([F, L, fp, fq]); } };
    let feet = []; return (t) => { old.clear(); feet = []; root.updateMatrixWorld(true); g[1](B, t); for (const [F, L, fp, fq] of feet) { L.updateWorldMatrix(true, false); const w = L.localToWorld(fp.clone()), wq = L.getWorldQuaternion(new THREE.Quaternion()).multiply(fq); F.parent.updateWorldMatrix(true, false); F.position.copy(F.parent.worldToLocal(w)); F.quaternion.copy(F.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wq)); } root.updateMatrixWorld(true); return () => { for (const [b, [a, c]] of old) { b.position.copy(a); b.quaternion.copy(c); } }; };
  }
  const files = {}, variants = {}, made = new Map(), queue = [], HAND = ['Palm.R', 'Wrist.R', 'PalmR', 'WristR'];
  const WOOD = [0.36, 0.25, 0.15], IRON = [0.3, 0.32, 0.34], GOLD = [0.85, 0.66, 0.25], WHITE = [0.92, 0.9, 0.84];
  // things in the right hand, drawn round the hand at 0,0,0 for a person standing at rest. rigid: turns with the hand; else it only moves with it and stays upright
  const TOOLS = {
    pick: { rigid: true, make: (g) => g.cyl('y', 0, -0.12, 0.02, 0.022, 0.022, 0.95, WOOD, 6).box(0, 0.86, 0.02, 0.05, 0.07, 0.56, IRON) },
    hoe: { rigid: true, make: (g) => g.cyl('y', 0, -0.12, 0.02, 0.02, 0.02, 1.15, WOOD, 6).box(0, 1.02, 0.13, 0.2, 0.03, 0.22, IRON) },
    hammer: { rigid: true, make: (g) => g.cyl('y', 0, -0.06, 0.02, 0.016, 0.016, 0.42, WOOD, 6).box(0, 0.36, 0.02, 0.07, 0.08, 0.17, IRON) },
    sword: { rigid: true, make: (g) => g.box(0, 0.45, 0.02, 0.035, 0.85, 0.012, [0.75, 0.78, 0.8]).box(0, 0.05, 0.02, 0.17, 0.03, 0.04, GOLD) },
    spear: { make: (g) => g.cyl('y', 0.05, -0.85, 0.12, 0.018, 0.018, 2.5, WOOD, 6).cyl('y', 0.05, 1.65, 0.12, 0.035, 0.002, 0.26, IRON, 6) },
    staff: { make: (g) => g.cyl('y', 0.05, -0.85, 0.12, 0.02, 0.022, 1.9, WOOD, 6) },
    crozier: { make: (g) => { g.cyl('y', 0.05, -0.85, 0.12, 0.018, 0.02, 1.85, GOLD, 6); for (let i = 0; i < 9; i++) { const a = i * 0.6; g.box(0.05 + 0.1 - Math.cos(a) * 0.1, 1.02 + Math.sin(a) * 0.12, 0.12, 0.05, 0.05, 0.035, GOLD); } return g; } },
    cross: { make: (g) => g.cyl('y', 0.05, -0.85, 0.12, 0.02, 0.022, 2.5, WOOD, 6).box(0.05, 1.63, 0.12, 0.06, 0.74, 0.05, GOLD).box(0.05, 2.1, 0.12, 0.42, 0.06, 0.05, GOLD) }, /* film edition, 22.12.2026 (the owner: 'upside down crosses'): box() measures from the foot of a part, so the cross-bar sat near the foot of the upright; now it sits two thirds up, and the upright starts at the end of the staff */
    rifle: { make: (g) => g.cyl('y', 0.02, -0.15, 0.1, 0.016, 0.016, 1.25, IRON, 6).box(0.02, -0.02, 0.1, 0.05, 0.5, 0.09, WOOD) },
    torch: { make: (g) => g.cyl('y', 0.04, -0.2, 0.12, 0.02, 0.028, 0.8, WOOD, 6).cyl('y', 0.04, 0.6, 0.12, 0.06, 0.01, 0.3, [1, 0.62, 0.2], 7) },
    candle: { make: (g) => g.cyl('y', 0.03, -0.05, 0.1, 0.014, 0.014, 0.42, WHITE, 6).cyl('y', 0.03, 0.37, 0.1, 0.018, 0.002, 0.07, [1, 0.75, 0.3], 6) },
    pennon: { make: (g) => g.cyl('y', 0.05, -0.85, 0.12, 0.02, 0.02, 2.9, WOOD, 6).box(0.05, 1.75, -0.24, 0.02, 0.46, 0.7, [0.82, 0.85, 0.88]) }, // plain cloth: no arms, no flag
    rod: { make: (g) => { for (let i = 0; i < 6; i++) g.box(0.05, -0.65 + i * 0.5, 0.12, 0.05, 0.5, 0.03, i % 2 ? [0.15, 0.17, 0.2] : WHITE); return g; } },
    bundle: { make: (g) => g.cyl('y', -0.12, 0.02, 0.06, 0.2, 0.16, 0.34, [0.72, 0.62, 0.45], 8).box(-0.12, 0.34, 0.06, 0.12, 0.08, 0.12, [0.6, 0.5, 0.36]) },
    jar: { make: (g) => g.cyl('y', -0.1, -0.12, 0.08, 0.07, 0.15, 0.2, [0.68, 0.38, 0.25], 9).cyl('y', -0.1, 0.08, 0.08, 0.15, 0.06, 0.2, [0.68, 0.38, 0.25], 9).cyl('y', -0.1, 0.28, 0.08, 0.06, 0.08, 0.07, [0.6, 0.33, 0.22], 9) },
    book: { make: (g) => g.box(-0.06, 0.02, 0.13, 0.3, 0.05, 0.22, [0.36, 0.16, 0.12]).box(-0.06, 0.05, 0.13, 0.28, 0.02, 0.2, WHITE) },
    cloth: { make: (g) => g.box(-0.1, -0.22, 0.1, 0.5, 0.5, 0.05, [0.85, 0.85, 0.85]) },
  };
  function register(name, gltf, norm, height, recolor, list) { files[name] = { gltf, norm, height, recolor, baked: new Map(), ref: null }; for (const [vi, extra, kind] of list) variants[vi] = { file: name, extra, kind }; }
  const has = (f, pose) => CLIP[pose].find((c) => f.gltf.animations.some((a) => a.name.endsWith(c)));
  const can = (vi, pose) => !!(variants[vi] && has(files[variants[vi].file], pose));
  function body(f, pose) { if (!f.baked.has(pose)) f.baked.set(pose, bake(f.gltf, { clip: has(f, pose), poses: pose === 'idle' ? 8 : 12, recolor: f.recolor, norm: f.norm, hands: HAND, tweak: tweak(pose, f.gltf.scene, f.norm) })); return f.baked.get(pose); }
  function reference(f) { if (f.ref) return f.ref; f.ref = bake(f.gltf, { clip: has(f, 'idle'), poses: 1, recolor: f.recolor, norm: f.norm, hands: HAND });
    for (const pt of f.ref.parts) { const g = pt.m.geometry.attributes, B = pt.m.skeleton && pt.m.skeleton.bones; pt.arm = new Uint8Array(pt.n); if (!B || !g.skinIndex) continue; for (let i = 0; i < pt.n; i++) { let b = 0, w = -1; for (let j = 0; j < 4; j++) { const v = g.skinWeight.getComponent(i, j); if (v > w) { w = v; b = g.skinIndex.getComponent(i, j); } } pt.arm[i] = B[b] && /arm|palm|hand|finger|thumb|wrist/i.test(B[b].name) ? 1 : 0; } }
    return f.ref; }
  function wrap(ex, f, bk) { // the robe moves with the body
    const ref = reference(f).parts, B = [], src = [], arm = []; ref.forEach((p, pi) => { for (let i = 0; i < p.n; i++) { B.push(p.pos[0][i * 3], p.pos[0][i * 3 + 1], p.pos[0][i * 3 + 2]); src.push(pi, i); arm.push(p.arm[i]); } });
    const n = ex.p.length / 3, pp = Array.from({ length: bk.P }, () => new Float32Array(n * 3)), seen = new Map(), K = 10, kept = ex._W || (ex._W = new Array(n));
    for (let i = 0; i < n; i++) {
      const x = ex.p[i * 3], y = ex.p[i * 3 + 1], z = ex.p[i * 3 + 2], sl = i >= ex.s0 && i < ex.s1, key = Math.round(x * 500) + '_' + Math.round(y * 500) + '_' + Math.round(z * 500) + sl; let W = kept[i] || seen.get(key);
      if (!W) { const best = []; for (let j = 0; j < B.length; j += 3) { if (arm[j / 3] ? !sl : sl && y < 1.2) continue; /* the gown follows trunk and legs, the sleeve the arm */ const d = (B[j] - x) ** 2 + (B[j + 1] - y) ** 2 * 1.6 + (B[j + 2] - z) ** 2; if (best.length < K || d < best[best.length - 1][0]) { best.push([d, j / 3]); best.sort((a, b) => a[0] - b[0]); if (best.length > K) best.pop(); } } let s = 0; W = best.map(([d, j]) => { const w = 1 / (d + 0.004); s += w; return [w, j]; }); for (const q of W) q[0] /= s; seen.set(key, W); }
      kept[i] = W; for (let p = 0; p < bk.P; p++) { let dx = 0, dy = 0, dz = 0; for (const [w, j] of W) { const pt = bk.parts[src[j * 2]], a = pt.pos[p], o = src[j * 2 + 1] * 3; dx += w * (a[o] - B[j * 3]); dy += w * (a[o + 1] - B[j * 3 + 1]); dz += w * (a[o + 2] - B[j * 3 + 2]); } pp[p][i * 3] = x + dx; pp[p][i * 3 + 1] = Math.max(0.02, y + dy); pp[p][i * 3 + 2] = z + dz; }
    }
    return Object.assign(new G(), { p: ex.p, n: ex.n, c: ex.c, w: ex.w, pp });
  }
  function buildBody(vi, pose) { const v = variants[vi], f = files[v.file], bk = body(f, pose), r = assemble(bk, v.extra ? wrap(v.extra, f, bk) : null), m = mkMesh(r.geo, lifeMat({ baked: r.baked, tint: true }), 150); r.geo.setAttribute('aSk', new THREE.InstancedBufferAttribute(new Float32Array(300), 2).setUsage(THREE.DynamicDrawUsage)); return { mesh: m, tex: r.baked.tex, t: performance.now(), dur: bk.dur, n: 0, skin: true, tris: triCount(r.geo) }; }
  // things on the head, drawn where the head of a standing man of 1.78 m is
  const RED = [0.55, 0.1, 0.1], DARK = [0.1, 0.1, 0.11], STRAW = [0.62, 0.5, 0.32];
  const HEADS = {
    crown: (g) => { g.cyl('y', 0, 1.7, 0, 0.118, 0.125, 0.07, GOLD, 12); for (let i = 0; i < 6; i++) { const a = i * 1.047; g.box(Math.cos(a) * 0.118, 1.76, Math.sin(a) * 0.118, 0.035, 0.07, 0.035, GOLD, 0.4); } return g; },
    mitre: (g) => g.box(0, 1.69, 0, 0.23, 0.3, 0.16, WHITE, 0.25).box(0, 1.69, 0.06, 0.05, 0.26, 0.06, GOLD, 0.4),
    cowl: (g) => g.cyl('y', 0, 1.66, -0.01, 0.125, 0.12, 0.2, DARK, 10).cyl('y', 0, 1.36, -0.1, 0.09, 0.11, 0.34, DARK, 8), // the tall hat and veil of an Orthodox monk
    hood: (g) => g.cyl('y', 0, 1.46, -0.06, 0.13, 0.13, 0.18, [0.3, 0.24, 0.18], 9).cyl('y', 0, 1.64, -0.05, 0.135, 0.05, 0.18, [0.3, 0.24, 0.18], 9),
    turban: (g) => g.cyl('y', 0, 1.68, 0, 0.15, 0.17, 0.08, WHITE, 12).cyl('y', 0, 1.76, 0, 0.17, 0.11, 0.07, WHITE, 12).cyl('y', 0, 1.83, 0, 0.07, 0.04, 0.06, RED, 8),
    fez: (g) => g.cyl('y', 0, 1.7, 0, 0.115, 0.09, 0.15, RED, 12),
    helmet: (g) => g.cyl('y', 0, 1.66, 0, 0.128, 0.11, 0.12, IRON, 10).cyl('y', 0, 1.78, 0, 0.11, 0.02, 0.09, IRON, 10),
    sunhelmet: (g) => g.cyl('y', 0, 1.7, 0, 0.19, 0.13, 0.04, WHITE, 12).cyl('y', 0, 1.74, 0, 0.13, 0.06, 0.12, WHITE, 12),
    hat: (g) => g.cyl('y', 0, 1.72, 0, 0.2, 0.2, 0.02, STRAW, 12).cyl('y', 0, 1.74, 0, 0.11, 0.09, 0.11, STRAW, 10),
    cap: (g) => g.cyl('y', 0, 1.71, 0, 0.115, 0.1, 0.07, [0.2, 0.22, 0.26], 10),
  };
  function buildHead(vi, pose, tool) {
    const v = variants[vi], f = files[v.file], bk = body(f, pose), ref = reference(f), g = HEADS[tool](new G()), n = g.p.length / 3, s = f.height / 1.78, pp = Array.from({ length: bk.P }, () => new Float32Array(n * 3)), N = f.norm, M = new THREE.Matrix4(), q = new THREE.Vector3(), at = (m) => { const e = m.elements; return [(e[12] - N.cx) * N.sc, (e[13] - N.mn) * N.sc, (e[14] - N.cz) * N.sc]; }, h0 = at(ref.heads[0]), rot0 = new THREE.Matrix4().extractRotation(ref.heads[0]).invert();
    let top = 0, tx = 0, tz = 0, tn = 0; for (const pt of ref.parts) for (let i = 0; i < pt.n; i++) top = Math.max(top, pt.pos[0][i * 3 + 1]); for (const pt of ref.parts) for (let i = 0; i < pt.n; i++) if (pt.pos[0][i * 3 + 1] > top - 0.12) { tx += pt.pos[0][i * 3]; tz += pt.pos[0][i * 3 + 2]; tn++; } tx /= tn || 1; tz /= tn || 1;
    for (let p = 0; p < bk.P; p++) { const h = at(bk.heads[p]); M.extractRotation(bk.heads[p]).multiply(rot0); for (let i = 0; i < n; i++) { q.set(g.p[i * 3] * s + tx - h0[0], g.p[i * 3 + 1] - 1.78 + top - h0[1], g.p[i * 3 + 2] * s + tz - h0[2]).applyMatrix4(M); pp[p][i * 3] = h[0] + q.x; pp[p][i * 3 + 1] = h[1] + q.y; pp[p][i * 3 + 2] = h[2] + q.z; } }
    const r = assemble({ parts: [], P: bk.P }, { p: Array.from(pp[0]), n: g.n, c: g.c, w: g.w, pp }), m = mkMesh(r.geo, lifeMat({ baked: r.baked }), 150); return { mesh: m, tex: r.baked.tex, t: performance.now(), dur: bk.dur, n: 0, tris: triCount(r.geo) };
  }
  function buildTool(vi, pose, tool) {
    if (HEADS[tool]) return buildHead(vi, pose, tool);
    const v = variants[vi], f = files[v.file], bk = body(f, pose), ref = reference(f), T = TOOLS[tool], g = T.make(new G()), n = g.p.length / 3, pp = Array.from({ length: bk.P }, () => new Float32Array(n * 3)), N = f.norm, M = new THREE.Matrix4(), q = new THREE.Vector3(), at = (m) => { const e = m.elements; return [(e[12] - N.cx) * N.sc, (e[13] - N.mn) * N.sc, (e[14] - N.cz) * N.sc]; }, h0 = at(ref.hands[0]);
    const rot0 = new THREE.Matrix4().extractRotation(ref.hands[0]).invert();
    for (let p = 0; p < bk.P; p++) { const h = at(bk.hands[p]); M.extractRotation(bk.hands[p]).multiply(rot0); for (let i = 0; i < n; i++) { q.set(g.p[i * 3], g.p[i * 3 + 1], g.p[i * 3 + 2]); if (T.rigid) q.applyMatrix4(M); pp[p][i * 3] = h[0] + q.x; pp[p][i * 3 + 1] = h[1] + q.y; pp[p][i * 3 + 2] = h[2] + q.z; } }
    void h0; const r = assemble({ parts: [], P: bk.P }, { p: Array.from(pp[0]), n: g.n, c: g.c, w: g.w, pp }), m = mkMesh(r.geo, lifeMat({ baked: r.baked }), 150); return { mesh: m, tex: r.baked.tex, t: performance.now(), dur: bk.dur, n: 0, tris: triCount(r.geo) };
  }
  function get(vi, pose, tool) { // the mesh, or null while it is being made
    const key = vi + '|' + pose + '|' + (tool || ''); if (made.has(key)) { const m = made.get(key); if (m) m.t = now; return m; } made.set(key, null); queue.push([key, vi, pose, tool]); return null; }
  function step() { const q = queue.shift(); if (!q) return; const [key, vi, pose, tool] = q; try { made.set(key, tool ? buildTool(vi, pose, tool) : buildBody(vi, pose)); } catch (e) { console.warn('poses: ' + key, e); made.set(key, { failed: true }); } }
  let now = 0, swept = 0; // round 59: every gesture with every tool for every kind of person would fill the memory of the graphics card: what nobody has used for a while goes
  function sweep() { const L = [...made.entries()].filter(([, m]) => m && m.mesh).sort((a, b) => (a[1].t || 0) - (b[1].t || 0)); let over = L.length - 80; for (const [key, m] of L) { if (over <= 0 || now - (m.t || 0) < 9000) break; over--; if (m.mesh.parent) m.mesh.parent.remove(m.mesh); const u = m.mesh.material.userData, x = m.tex; if (x) x.dispose(); m.mesh.geometry.dispose(); m.mesh.material.dispose(); m.mesh.dispose(); made.delete(key); void u; } for (const k in files) { const b = files[k].baked; for (const p of [...b.keys()]) { if (b.size <= 8) break; if (p !== 'idle' && p !== 'walk' && p !== 'run') b.delete(p); } } }
  function begin() { now = performance.now(); if (now - swept > 2500) { swept = now; sweep(); } for (const m of made.values()) if (m && m.mesh) m.n = 0; const t0 = now; step(); const d = performance.now() - t0; if (d > 1) { stat.n++; stat.ms += d; stat.max = Math.max(stat.max, d); } }
  const stat = { n: 0, ms: 0, max: 0, get kept() { return made.size; } }; window.__pstat = stat;
  function end() { let t = 0; for (const m of made.values()) { if (!m || !m.mesh) continue; const g = m.mesh.geometry.attributes, n = m.n; m.mesh.count = n; m.mesh.visible = n > 0; if (!n) continue; t += n * m.tris; for (const [a, w] of [[m.mesh.instanceMatrix, 16], [m.mesh.instanceColor, 3], [g.aG, 3], [g.aSk, 2]]) if (a) { a.clearUpdateRanges(); a.addUpdateRange(0, n * w); a.needsUpdate = true; } } return t; }
  return { register, can, get, begin, end, ready: () => Object.keys(files).length, pending: () => queue.length };
}
