// ISLAND FILM, third file of scenes (26.12.2026): the towns of the kings as the excavations found them from later centuries, each at its own date.
// Owner, 26.12.2026: "these ancient sites have been found and analyzed, please reconstruct them as accurately as possible, for example Salamis had an amphitheatre and a
// gymnasium and baths and were all grand, same for the other sites". The scenes use the helpers of before-scenes.js and are added to its list. x east, z south, metres.
// First part of this file: the building blocks of a town of cut stone (columns, rows of columns, walls with real openings, roofs of tile, vaults, seats in a half circle).
// Every block stands on the height it is given: nothing here guesses a ground level, the scene passes it in.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SCENES, hill9, axis9, water9, grove9, wood9, boxField9, boat9, line9, lathe9, wall9, in9, far9, ashlarMaker } from './before-scenes.js?v=2612261522';
import { STOPS9, add9 } from './before-steps.js?v=2612261522';
const had9 = new Set(Object.keys(SCENES)); // the scenes of the files before this one
const TAU = Math.PI * 2, sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// the stones, roofs and floors of such a town, made once for a scene
function stone9(K) {
  const T = K.THREE, ash0 = ashlarMaker(K), ash = (w, h) => { const m = ash0(w, h); m.color.setHex(0xf7e3ba); return m; }; /* the warm yellow-brown limestone of the island's ruins */
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  /* roof tiles: flat tiles with a raised round tile over each joint, seen as light and dark stripes down the slope */
  const tileT = cv(256, 256, (c) => { c.fillStyle = '#b3623e'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { c.fillStyle = '#c8774d'; c.fillRect(i * 32 + 3, 0, 11, 256); c.fillStyle = '#8c482b'; c.fillRect(i * 32 + 15, 0, 3, 256); c.fillStyle = '#a65636'; c.fillRect(i * 32 + 19, 0, 12, 256); } for (let j = 0; j < 8; j++) { c.fillStyle = 'rgba(70,35,20,.3)'; c.fillRect(0, j * 32, 256, 2); } });
  /* paving: large slabs of pale stone in rows */
  const slabT = cv(512, 512, (c) => { c.fillStyle = '#cfc6b0'; c.fillRect(0, 0, 512, 512); let k = 7; for (let r = 0; r < 16; r++) { let x = -((r * 37) % 40); while (x < 512) { k = (k * 16807) % 2147483647; const w = 34 + (k % 34), t = 214 + ((k >> 8) % 11); c.fillStyle = 'rgb(' + (t + 7) + ',' + (t + 1) + ',' + (t - 15) + ')'; c.fillRect(x + 1, r * 32 + 1, w - 1.5, 30.5); x += w; } } });
  /* small steps seen from above: for the stairways between the wedges of seats */
  const stepT = cv(64, 64, (c) => { c.fillStyle = '#cfc5ae'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#a89d85'; c.fillRect(0, 0, 64, 9); c.fillStyle = '#e2d9c4'; c.fillRect(0, 9, 64, 6); });
  const tex = (t, u, v) => { const m = t.clone(); m.repeat.set(u, v); m.needsUpdate = true; return m; }, std = (o) => K.formed(new T.MeshStandardMaterial({ roughness: .9, metalness: 0, ...o }));
  return {
    ash, /* ash(w, h): a wall of cut blocks, w by h metres */
    wall: ash(1, 1), /* the same for walls whose texture is laid in metres (face9) */
    round: (w, h) => { const m = ash(w, h); m.side = T.DoubleSide; return m; }, /* for a wall bent round, seen from both sides */
    marble: K.plain(0xf1eee5, { rough: .5 }), lime: K.plain(0xe7ddc8, { rough: .9 }), lime2: K.plain(0xe7ddc8, { rough: .9, side: T.DoubleSide }), granite: K.plain(0x9d9b97, { rough: .55 }), dark: K.plain(0x17120e, { rough: 1 }),
    dark2: K.plain(0x1b1510, { rough: 1, side: T.DoubleSide }), stucco: K.plain(0xf4f1e8, { rough: .8 }), sand: K.mat('earth', 30, 30, { tile: 7, color: 0xf0e2c2, normal: false }),
    mortar: K.plain(0xd2c4ab, { rough: .95, side: T.DoubleSide }), brick: K.plain(0xb98a68, { rough: .95, side: T.DoubleSide }), wood: K.plain(0x6a4b30, { rough: .9 }),
    tile: (w, h) => std({ map: tex(tileT, w / 2.6, h / 2.6) }), slab: (w, h) => std({ map: tex(slabT, w / 7, h / 7), roughness: .82 }), steps: (l) => std({ map: tex(stepT, 1, l / .7), color: 0xf2ead8 }),
    water: () => std({ color: 0x4b96aa, roughness: .12, opacity: .92 }), paint: (c) => K.plain(c, { rough: .95 }),
  };
}
// many equal things in one go: list of [x, y, z, turn, sx, sy, sz]
function many9(K, geo, mat, list) { const T = K.THREE, m = new T.InstancedMesh(geo, mat, Math.max(1, list.length)), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0); list.forEach(([x, y, z, ry = 0, sx = 1, sy = 1, sz = 1], i) => { Q.setFromAxisAngle(Y, ry); V.set(x, y, z); S.set(sx, sy, sz); M.compose(V, Q, S); m.setMatrixAt(i, M); }); m.count = list.length; m.frustumCulled = false; return K.add(m); }
// a block of stone lying from a to b ([x, z]) on height y: w wide, h high
function beam9(K, mat, a, b, y, w, h, more = 0) { const T = K.THREE, len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = K.mesh(new T.BoxGeometry(len + more, h, w), mat, (a[0] + b[0]) / 2, y + h / 2, (a[1] + b[1]) / 2); m.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); return m; }
// a column of stone standing on y = 0: base, a shaft a little thinner at the top, capital and its square plate. h = height, d = thickness at the foot; order 'doric' | 'ionic' | 'corinth'
function col9(T, h, d, order = 'corinth', seg = 16) {
  const r = d / 2, rt = r * .85, hb = order === 'doric' ? 0 : d * .5, hc = order === 'corinth' ? d * 1.1 : d * .5, ha = order === 'corinth' ? d * .14 : d * .2, hs = h - hb - hc - ha, P = [];
  if (hb) P.push([r * 1.36, 0], [r * 1.36, hb * .28], [r * 1.22, hb * .36], [r * 1.3, hb * .56], [r * 1.14, hb * .72], [r * 1.2, hb * .86], [r, hb]); else P.push([r, 0]);
  for (let i = 1; i <= 5; i++) { const t = i / 5; P.push([r + (rt - r) * (t * .5 + t * t * .5), hb + hs * t]); }
  const y = hb + hs;
  if (order === 'corinth') P.push([rt * 1.1, y + hc * .04], [rt * 1.04, y + hc * .1], [rt * 1.24, y + hc * .4], [rt * 1.12, y + hc * .48], [rt * 1.36, y + hc * .78], [rt * 1.62, y + hc]);
  else if (order === 'ionic') P.push([rt * 1.06, y + hc * .2], [rt * 1.22, y + hc * .7], [rt * 1.22, y + hc]);
  else P.push([rt, y + hc * .1], [rt * 1.1, y + hc * .25], [rt * 1.42, y + hc * .9], [rt * 1.42, y + hc]);
  const w = rt * (order === 'ionic' ? 2.5 : order === 'corinth' ? 3.3 : 2.95), ab = new T.BoxGeometry(w, ha, w); ab.translate(0, h - ha / 2, 0); const parts = [new T.LatheGeometry(P.map((q) => new T.Vector2(q[0], q[1])), seg), ab];
  if (order === 'ionic') for (const q of [-1, 1]) { const v = new T.CylinderGeometry(hc * .52, hc * .52, w * 1.02, 12); v.rotateX(Math.PI / 2); v.translate(q * rt * 1.28, y + hc * .5, 0); parts.push(v); }
  return mergeGeometries(parts);
}
// a row of n columns from a to b ([x, z]) on the floor y, carrying a beam of stone with a ledge on top. o: order, mat, geo (a column made before), beam (its height; 0 = none), beamMat, ends (false: no column at the two ends). Gives the height of the top of the ledge.
function colonnade9(K, st, a, b, n, h, d, y, o = {}) {
  const T = K.THREE, dx = b[0] - a[0], dz = b[1] - a[1], ry = Math.atan2(-dz, dx), list = [];
  for (let i = 0; i < n; i++) { if (o.ends === false && (i === 0 || i === n - 1)) continue; const t = n > 1 ? i / (n - 1) : .5; list.push([a[0] + dx * t, y, a[1] + dz * t, ry]); }
  many9(K, o.geo || col9(T, h, d, o.order || 'corinth'), o.mat || st.marble, list);
  const hb = o.beam != null ? o.beam : h * .16; if (hb > 0) { beam9(K, o.beamMat || st.lime, a, b, y + h, d * 1.2, hb, d * 1.5); beam9(K, o.beamMat || st.lime, a, b, y + h + hb, d * 1.7, hb * .24, d * 2.1); }
  return y + h + hb * 1.24;
}
// a roof of tiles in one slope: its low edge runs from a to b ([x, z]) at height y0; it rises to the right of that way (seen from above, going from a to b) over `depth` metres to height y1
function slope9(K, mat, a, b, depth, y0, y1, th = .18, over = .5) {
  const T = K.THREE, dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx), rx = Math.sin(ry), rz = Math.cos(ry), sl = Math.hypot(depth, y1 - y0), k = over / sl;
  const m = K.mesh(new T.BoxGeometry(len + over * 2, th, sl + over), mat, (a[0] + b[0]) / 2 + rx * depth * (.5 - k / 2), (y0 + y1) / 2 - (y1 - y0) * k / 2 + th / 2, (a[1] + b[1]) / 2 + rz * depth * (.5 - k / 2));
  m.rotation.order = 'YXZ'; m.rotation.y = ry; m.rotation.x = -Math.atan2(y1 - y0, depth); return m;
}
// a roof of tiles with two slopes: middle c = [x, z], l long along its ridge, w wide, eaves at y0, ridge at y1, turn ry; the two triangles at its ends in mat2
function gable9(K, st, c, l, w, y0, y1, ry, mat2) {
  const T = K.THREE, ux = Math.cos(ry), uz = -Math.sin(ry), rx = Math.sin(ry), rz = Math.cos(ry), A = [c[0] - ux * l / 2, c[1] - uz * l / 2], B = [c[0] + ux * l / 2, c[1] + uz * l / 2], tm = st.tile(l, Math.hypot(w / 2, y1 - y0));
  slope9(K, tm, [A[0] - rx * w / 2, A[1] - rz * w / 2], [B[0] - rx * w / 2, B[1] - rz * w / 2], w / 2, y0, y1); slope9(K, tm, [B[0] + rx * w / 2, B[1] + rz * w / 2], [A[0] + rx * w / 2, A[1] + rz * w / 2], w / 2, y0, y1);
  const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, y1 - y0); s.closePath(); const g = new T.ShapeGeometry(s);
  for (const P of [A, B]) { const m = K.mesh(g, mat2 || st.lime2, P[0], y0, P[1]); m.rotation.y = ry - Math.PI / 2; }
}
// a wall with real openings, standing on its own y = 0 from x = -len/2 to len/2, t thick. doors: [[middle along the wall, width, height, 1 = round top]] reach the ground; wins: the same with a 5th value, the height of the sill
function face9(T, len, h, t, doors = [], wins = []) {
  const s = new T.Shape(), D = doors.slice().sort((p, q) => p[0] - q[0]); s.moveTo(-len / 2, 0);
  for (const [u, w, hh, arch] of D) { s.lineTo(u - w / 2, 0); if (arch) { s.lineTo(u - w / 2, hh - w / 2); s.absarc(u, hh - w / 2, w / 2, Math.PI, 0, true); } else { s.lineTo(u - w / 2, hh); s.lineTo(u + w / 2, hh); } s.lineTo(u + w / 2, 0); }
  s.lineTo(len / 2, 0); s.lineTo(len / 2, h); s.lineTo(-len / 2, h); s.closePath();
  for (const [u, w, hh, arch, sill] of wins) { const p = new T.Path(); p.moveTo(u - w / 2, sill); p.lineTo(u + w / 2, sill); if (arch) { p.lineTo(u + w / 2, sill + hh - w / 2); p.absarc(u, sill + hh - w / 2, w / 2, 0, Math.PI, false); } else { p.lineTo(u + w / 2, sill + hh); p.lineTo(u - w / 2, sill + hh); } p.closePath(); s.holes.push(p); }
  const g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -t / 2); return g;
}
// that wall set up from a to b ([x, z]) on height y
function wallAB9(K, mat, a, b, y, h, t, doors, wins) { const T = K.THREE, len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = K.mesh(face9(T, len, h, t, doors, wins), mat, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); m.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); return m; }
// a floor: a flat sheet over a rectangle, middle c = [x, z], l by w, turned ry, at height y
function floor9(K, mat, c, l, w, y, ry = 0) { const T = K.THREE, g = new T.PlaneGeometry(l, w); g.rotateX(-Math.PI / 2); const m = K.mesh(g, mat, c[0], y, c[1]); m.rotation.y = ry; return m; }
// a place inside a scene with its own turn: F.p(u, w) gives [x, z] of the point u metres along its own x and w metres along its own z; F.ry is its turn (for the blocks above)
const frame9 = (cx, cz, ry) => { const cs = Math.cos(ry), sn = Math.sin(ry); return { ry, x: cx, z: cz, p: (u, w) => [cx + u * cs + w * sn, cz - u * sn + w * cs] }; };
// an end wall: like face9, but its top is 'round' (a half circle over the whole width) or 'gable' (a triangle rising by `rise`)
function end9(T, w, hw, t, doors = [], kind = 'round', rise = 0) {
  const s = new T.Shape(), D = doors.slice().sort((p, q) => p[0] - q[0]); s.moveTo(-w / 2, 0);
  for (const [u, dw, hh, arch] of D) { s.lineTo(u - dw / 2, 0); if (arch) { s.lineTo(u - dw / 2, hh - dw / 2); s.absarc(u, hh - dw / 2, dw / 2, Math.PI, 0, true); } else { s.lineTo(u - dw / 2, hh); s.lineTo(u + dw / 2, hh); } s.lineTo(u + dw / 2, 0); }
  s.lineTo(w / 2, 0); s.lineTo(w / 2, hw); if (kind === 'round') s.absarc(0, hw, w / 2, 0, Math.PI, false); else { s.lineTo(0, hw + rise); s.lineTo(-w / 2, hw); } s.lineTo(-w / 2, 0);
  const g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -t / 2); return g;
}
// a hall under a round vault of masonry: middle c = [x, z], l long, w wide (outside), walls hw high and t thick, turned ry (its length runs along its own x), floor at y.
// o.doorsA / o.doorsB: openings of the two end walls, o.doorsL / o.doorsR: of the two long walls (as in face9), o.winsL / o.winsR: windows, o.wall: material of the walls
function vault9(K, st, c, l, w, hw, ry, y, o = {}) {
  const T = K.THREE, F = frame9(c[0], c[1], ry), t = o.t || .9, wm = o.wall || st.wall;
  wallAB9(K, wm, F.p(-l / 2, -w / 2 + t / 2), F.p(l / 2, -w / 2 + t / 2), y, hw, t, o.doorsL, o.winsL); wallAB9(K, wm, F.p(-l / 2, w / 2 - t / 2), F.p(l / 2, w / 2 - t / 2), y, hw, t, o.doorsR, o.winsR);
  for (const [u, d] of [[-l / 2 + t / 2, o.doorsA], [l / 2 - t / 2, o.doorsB]]) { const m = K.mesh(end9(T, w, hw, t, d || []), wm, ...((q) => [q[0], y, q[1]])(F.p(u, 0))); m.rotation.y = ry + Math.PI / 2; }
  const g = new T.CylinderGeometry(w / 2, w / 2, l, 28, 1, true, 0, Math.PI); g.rotateZ(Math.PI / 2); const v = K.mesh(g, o.roof || st.mortar, c[0], y + hw, c[1]); v.rotation.y = ry;
  if (o.floor !== false) floor9(K, o.floor || st.slab(l, w), c, l - t, w - t, y + .04, ry);
  return y + hw + w / 2;
}
// a round or many-sided room under a dome: middle c, radius r, walls hw high, n sides (0 = round); o.door: [turn of the door seen from the middle, width, height]
function dome9(K, st, c, r, hw, y, n = 0, o = {}) {
  const T = K.THREE, seg = n || 32, wl = K.mesh(new T.CylinderGeometry(r, r, hw, seg, 1, true), o.wall || st.lime2, c[0], y + hw / 2, c[1]); wl.rotation.y = o.turn || 0;
  const d = new T.SphereGeometry(r, seg, 12, 0, TAU, 0, Math.PI / 2); d.scale(1, o.flat || .78, 1); const dm = K.mesh(d, o.roof || st.mortar, c[0], y + hw, c[1]); dm.rotation.y = o.turn || 0;
  if (o.door) { const [a, dw, dh] = o.door, s = new T.Shape(); s.moveTo(-dw / 2, 0); s.lineTo(dw / 2, 0); s.lineTo(dw / 2, dh - dw / 2); s.absarc(0, dh - dw / 2, dw / 2, 0, Math.PI, false); s.lineTo(-dw / 2, 0); const k = (n ? r * Math.cos(Math.PI / n) : r) + .03, m = K.mesh(new T.ShapeGeometry(s), st.dark, c[0] + Math.sin(a) * k, y, c[1] + Math.cos(a) * k); m.rotation.y = a; m.userData.noShadow = 1; }
  floor9(K, o.floor || st.slab(r * 2, r * 2), c, r * 1.3, r * 1.3, y + .04, 0); return y + hw + r * (o.flat || .78);
}
// the rounded end of a hall: a wall in a half circle of radius r, hw high, under a half dome; it bulges along the place's own +x from c = [x, z] (turn ry). n arched openings of width aw and height ah
function apse9(K, st, c, r, hw, ry, y, n = 3, aw = 2.4, ah = 5, o = {}) {
  const T = K.THREE, G = new T.Group(); G.position.set(c[0], y, c[1]); G.rotation.y = ry; K.add(G);
  const wg = new T.CylinderGeometry(r, r, hw, 28, 1, true, 0, Math.PI), wl = new T.Mesh(wg, o.wall || st.round(r * Math.PI, hw)); wl.position.y = hw / 2; G.add(wl);
  const dg = new T.SphereGeometry(r, 28, 10, 0, Math.PI, 0, Math.PI / 2), dm = new T.Mesh(dg, o.roof || st.mortar); dm.position.y = hw; G.add(dm);
  const s = new T.Shape(); s.moveTo(-aw / 2, 0); s.lineTo(aw / 2, 0); s.lineTo(aw / 2, ah - aw / 2); s.absarc(0, ah - aw / 2, aw / 2, 0, Math.PI, false); s.lineTo(-aw / 2, 0); const ag = new T.ShapeGeometry(s);
  for (let i = 0; i < n; i++) { const a = Math.PI * (i + 1) / (n + 1), m = new T.Mesh(ag, st.dark); m.position.set(Math.sin(a) * (r + .04), 0, Math.cos(a) * (r + .04)); m.rotation.y = a; m.userData.noShadow = 1; G.add(m); }
  return G;
}
// a square room under a dome: middle c, side a, walls hw high, turned ry; doors as in face9 for its four walls (o.d0: the wall on its own -z side, o.d1: +x, o.d2: +z, o.d3: -x)
function domeRoom9(K, st, c, a, hw, ry, y, o = {}) {
  const T = K.THREE, F = frame9(c[0], c[1], ry), h = a / 2, t = .8; wallAB9(K, o.wall || st.wall, F.p(-h, -h + t / 2), F.p(h, -h + t / 2), y, hw, t, o.d0); wallAB9(K, o.wall || st.wall, F.p(h - t / 2, -h), F.p(h - t / 2, h), y, hw, t, o.d1); wallAB9(K, o.wall || st.wall, F.p(h, h - t / 2), F.p(-h, h - t / 2), y, hw, t, o.d2); wallAB9(K, o.wall || st.wall, F.p(-h + t / 2, h), F.p(-h + t / 2, -h), y, hw, t, o.d3);
  const rf = K.mesh(new T.BoxGeometry(a + .3, .35, a + .3), st.lime, c[0], y + hw + .17, c[1]); rf.rotation.y = ry; const d = new T.SphereGeometry(h * .93, 28, 12, 0, TAU, 0, Math.PI / 2); d.scale(1, .8, 1); K.mesh(d, st.mortar, c[0], y + hw + .3, c[1]); floor9(K, st.dark, c, a - 1, a - 1, y + .05, ry);
}
// seats of stone in a half circle (or more, or all the way round), rising in steps from the round floor in the middle. o: at [x, z], y, ry (the open side looks along the place's own +z),
// r0 (radius of the floor), r1 (radius of the top row), rows, rise (height of the top row), span (angle of the seats, Math.PI = a half circle), stairs (how many stairways), top (width of the
// walk behind the top row), rail (height of the wall behind it), oval [sx, sz] (stretches the round into an oval). The back of the seats is a wall of masonry down to the ground.
function cavea9(K, st, o) {
  const T = K.THREE, { r0, r1, rows, rise } = o, y = o.y || 0, span = o.span || Math.PI, top = o.top != null ? o.top : 2, rail = o.rail != null ? o.rail : 1, R = r1 + top + .7, wk = o.walk || [1e9, 0], t = (r1 - r0 - wk[1]) / rows, s = rise / rows, P = [], rr = (i) => r0 + i * t + (i > wk[0] ? wk[1] : 0); /* o.walk = [after which row, width]: a level walk between the lower and the upper seats */
  P.push([R, -.5], [R, rise + rail], [r1 + top, rise + rail], [r1 + top, rise]); for (let i = rows; i > 0; i--) { P.push([rr(i), i * s]); P.push([rr(i - 1) + (i - 1 === wk[0] ? wk[1] : 0) * 0, i * s]); } P.push([r0, 0]);
  const full = span > TAU - .01, a0 = Math.PI - span / 2, G = new T.Group(); G.position.set(o.at[0], y, o.at[1]); G.rotation.y = o.ry || 0; if (o.oval) G.scale.set(o.oval[0], 1, o.oval[1]); K.add(G);
  const g = new T.LatheGeometry(P.map((q) => new T.Vector2(q[0], q[1])), Math.max(24, Math.round(span / TAU * 96)), a0, span).toNonIndexed(); g.computeVertexNormals(); G.add(new T.Mesh(g, o.mat || st.lime));
  if (!full) { const sh = new T.Shape(); P.forEach((q, i) => (i ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]))); sh.lineTo(r0, -.5); sh.closePath(); const cg = new T.ShapeGeometry(sh); for (const a of [a0, a0 + span]) { const m = new T.Mesh(cg, st.lime2); m.rotation.y = a - Math.PI / 2; G.add(m); } }
  const n = o.stairs || 0, L = Math.hypot(r1 - r0, rise), sg = new T.BoxGeometry(.95, .06, L), sm9 = n ? st.steps(L) : null;
  for (let k = 0; k < n; k++) { const a = full ? k / n * TAU : a0 + span * (n > 1 ? k / (n - 1) : .5) * .985 + span * .0075, piv = new T.Group(), m = new T.Mesh(sg, sm9); piv.rotation.y = a; m.position.set(0, rise / 2 + .09, (r0 + r1) / 2); m.rotation.x = -Math.atan2(rise, r1 - r0); piv.add(m); G.add(piv); }
  const fl = new T.CircleGeometry(r0, 48); fl.rotateX(-Math.PI / 2); const fm = new T.Mesh(fl, o.floor || st.slab(r0 * 2, r0 * 2)); fm.position.y = .04; G.add(fm);
  if (o.dark) { const dg = new T.CylinderGeometry(o.dark, o.dark, rise + rail, 48, 1, true, a0, span), dm = new T.Mesh(dg, st.dark2); dm.position.y = (rise + rail) / 2; dm.userData.noShadow = 1; G.add(dm); } /* the dark of the passages behind the arches of an outer wall */
  return G;
}
// the stage of a theatre and the tall wall behind it, with tiers of columns. It stands across the open side of the seats: o.at, o.y, o.ry as for cavea9; w = its length, off = how far its front edge
// lies from the middle of the round floor, deep = depth of the stage, sh = height of the stage, wh = height of the wall, tiers = [[height of the columns, thickness], ...] from below, n = columns in a tier
function scaena9(K, st, o) {
  const T = K.THREE, F = frame9(o.at[0], o.at[1], o.ry || 0), y = o.y || 0, w = o.w, off = o.off, deep = o.deep || 6, sh = o.sh || 1.3, wh = o.wh || 14, tw = 1.4, zb = off + deep;
  const box = (u, wz, lx, h, lz, yy, m) => { const q = F.p(u, wz), e = K.mesh(new T.BoxGeometry(lx, h, lz), m, q[0], y + yy + h / 2, q[1]); e.rotation.y = F.ry; return e; };
  const sw = o.stage || w - 9; box(0, off + deep / 2, sw, sh, deep, 0, st.ash(sw, sh)); box(0, off + deep / 2, sw - .4, .08, deep - .4, sh, st.wood); /* the stage: a front of stone, boards on top */
  const doors = [[0, 3.2, 5.2, 1], [-w * .27, 2.2, 4, 1], [w * .27, 2.2, 4, 1]]; wallAB9(K, st.wall, F.p(-w / 2, zb + tw / 2), F.p(w / 2, zb + tw / 2), y, wh, tw, doors.map((d) => [d[0], d[1], d[3] ? d[2] + sh : d[2], d[3]]));
  for (const q of [-1, 1]) box(q * (w / 2 - 2.2), off + deep / 2 + .3, 4.4, wh * .82, deep + .6, 0, st.ash(deep, wh)); /* the two wings that close the stage at its ends */
  let yy = sh; for (const [h, d] of o.tiers || [[5.2, .62], [4.4, .52]]) { const pod = .5, a = F.p(-w / 2 + 5.4, zb - .9), b = F.p(w / 2 - 5.4, zb - .9); beam9(K, st.lime, a, b, y + yy, 1.5, pod, 1.2); const topY = colonnade9(K, st, a, b, o.n || 14, h, d, y + yy + pod, { order: 'corinth' }); yy = topY - y; beam9(K, st.lime, F.p(-w / 2 + 4.6, zb - .55), F.p(w / 2 - 4.6, zb - .55), y + yy - .05, 1.1, .12); }
  { const ns = new T.Shape(), nw = 1.9, nh = 3.6; ns.moveTo(-nw / 2, 0); ns.lineTo(nw / 2, 0); ns.lineTo(nw / 2, nh - nw / 2); ns.absarc(0, nh - nw / 2, nw / 2, 0, Math.PI, false); ns.lineTo(-nw / 2, 0); const ng = new T.ShapeGeometry(ns); /* niches for statues between the doors, in both storeys */
    for (const u of o.niches || []) for (const hh of [sh + 1.1, sh + 8.2]) { const q = F.p(u, zb - .03), m = K.mesh(ng, st.dark, q[0], y + hh, q[1]); m.rotation.y = F.ry + Math.PI; m.userData.noShadow = 1; } }
  const bd = o.back || 8; wallAB9(K, st.wall, F.p(w / 2, zb + tw + bd), F.p(-w / 2, zb + tw + bd), y, wh * .62, .9, [[0, 2.6, 4.6, 1], [-w * .3, 2.2, 4, 1], [w * .3, 2.2, 4, 1]], [[-w * .15, 1.3, 2, 1, 6.4], [w * .15, 1.3, 2, 1, 6.4], [-w * .43, 1.3, 2, 1, 6.4], [w * .43, 1.3, 2, 1, 6.4]]);
  for (const q of [-1, 1]) wallAB9(K, st.wall, F.p(q * (w / 2 - .45), zb + tw), F.p(q * (w / 2 - .45), zb + tw + bd), y, wh * .62, .9); floor9(K, st.dark, F.p(0, zb + tw + bd / 2), w - 1.4, bd - .6, y + .05, F.ry);
  slope9(K, st.tile(w, bd + 1), F.p(w / 2, zb + tw + bd + .3), F.p(-w / 2, zb + tw + bd + .3), bd + .5, y + wh * .62, y + wh * .86); /* the rooms behind the wall, under a roof of tiles */
  return zb + tw + bd;
}
// a covered walk: a row of columns before a wall, a roof of tiles in one slope from the wall down to the beam. a, b = the line of the columns ([x, z]); the wall stands `deep` metres to the right of the way from a to b
function stoa9(K, st, a, b, n, h, d, deep, y, o = {}) {
  const dx = b[0] - a[0], dz = b[1] - a[1], ry = Math.atan2(-dz, dx), rx = Math.sin(ry), rz = Math.cos(ry), wa = [a[0] + rx * deep, a[1] + rz * deep], wb = [b[0] + rx * deep, b[1] + rz * deep], len = Math.hypot(dx, dz);
  const top = colonnade9(K, st, a, b, n, h, d, y + (o.step || 0), o), wh = o.wh || h * 1.5; if (o.step) beam9(K, st.slab(len, Math.abs(deep) + d * 2.4), [a[0] + rx * deep / 2, a[1] + rz * deep / 2], [b[0] + rx * deep / 2, b[1] + rz * deep / 2], y, Math.abs(deep) + d * 2.4, o.step, d * 2); /* the raised floor of the walk is this one block: no second sheet lies on it */
  if (o.wall !== false) wallAB9(K, o.wallMat || st.wall, wa, wb, y, wh, .7, o.doors, o.wins);
  slope9(K, st.tile(len, Math.hypot(deep, wh - top)), a, b, deep + (deep < 0 ? -.2 : .2), top, y + wh - .15, .18, .7);
  if (o.floor !== false && !o.step) floor9(K, st.slab(len, Math.abs(deep)), [(a[0] + wb[0]) / 2, (a[1] + wb[1]) / 2], len, Math.abs(deep), y + .05, ry);
  return top;
}
// a temple on a high base with steps in front: o.at, o.ry (its front looks along its own +z), w, l (base), ph (height of the base), front (columns across the front), side (columns along each side, 0 = none),
// ch, cd (columns), order, cella [w, l] (the closed room, set back from the front)
function temple9(K, st, o) {
  const T = K.THREE, F = frame9(o.at[0], o.at[1], o.ry || 0), y = o.y || 0, { w, l } = o, ph = o.ph || 2.6, ch = o.ch || 9, cd = o.cd || .95, geo = col9(T, ch, cd, o.order || 'corinth');
  const box = (u, wz, lx, h, lz, yy, m) => { const q = F.p(u, wz), e = K.mesh(new T.BoxGeometry(lx, h, lz), m, q[0], y + yy + h / 2, q[1]); e.rotation.y = F.ry; return e; };
  box(0, 0, w, ph, l, 0, st.ash(l, ph)); box(0, 0, w + .5, .25, l + .5, ph, st.lime); const ns = Math.max(3, Math.round(ph / .26)), sw = w * .8; for (let i = 0; i < ns; i++) box(0, l / 2 + (ns - i - .5) * .36, sw, ph * (i + 1) / ns, .36, 0, st.lime);
  const y1 = ph + .25, inx = w / 2 - cd * .9, zf = l / 2 - cd * .9, nf = o.front || 4; colonnade9(K, st, F.p(-inx, zf), F.p(inx, zf), nf, ch, cd, y + y1, { geo, beam: 0 });
  if (o.side) for (const q of [-1, 1]) colonnade9(K, st, F.p(q * inx, zf), F.p(q * inx, -zf), o.side, ch, cd, y + y1, { geo, beam: 0, ends: false }); if (o.side) colonnade9(K, st, F.p(-inx, -zf), F.p(inx, -zf), nf, ch, cd, y + y1, { geo, beam: 0 });
  const cw = o.cella ? o.cella[0] : w - (o.side ? cd * 5 : .8), cl = o.cella ? o.cella[1] : l * .62, cz = -l / 2 + cl / 2 + (o.side ? cd * 2.4 : .4), hw = ch; /* the closed room */
  wallAB9(K, st.wall, F.p(-cw / 2, cz + cl / 2), F.p(cw / 2, cz + cl / 2), y + y1, hw, .8, [[0, cw * .34, hw * .72, 0]]); wallAB9(K, st.wall, F.p(-cw / 2, cz - cl / 2), F.p(cw / 2, cz - cl / 2), y + y1, hw, .8);
  for (const q of [-1, 1]) wallAB9(K, st.wall, F.p(q * (cw / 2 - .4), cz - cl / 2), F.p(q * (cw / 2 - .4), cz + cl / 2), y + y1, hw, .8);
  const eb = ch * .2, yt = y1 + ch; box(0, 0, w - cd * .3, eb, l - cd * .3, yt, st.lime); box(0, 0, w + .5, eb * .25, l + .5, yt + eb, st.lime);
  gable9(K, st, [F.x, F.z], l + .6, w + .6, y + yt + eb * 1.25, y + yt + eb * 1.25 + w * .2, F.ry + Math.PI / 2, st.lime2);
  return y + yt + eb * 1.25 + w * .2;
}
// a basin of water with a rim of stone: middle c, l by w, turned ry, rim rh high above y; round: r instead of l and w
function pool9(K, st, c, l, w, ry, y, o = {}) {
  const T = K.THREE, F = frame9(c[0], c[1], ry), rh = o.rim != null ? o.rim : .5, t = .45, wm = st.water();
  if (o.r) { const g = new T.CylinderGeometry(o.r + t, o.r + t, rh, 36, 1, true); K.mesh(g, st.lime2, c[0], y + rh / 2, c[1]); const top = new T.RingGeometry(o.r, o.r + t, 36); top.rotateX(-Math.PI / 2); K.mesh(top, st.lime, c[0], y + rh, c[1]); const wg = new T.CircleGeometry(o.r, 36); wg.rotateX(-Math.PI / 2); K.mesh(wg, wm, c[0], y + rh - .12, c[1]).userData.noShadow = 1; return; }
  for (const [u, v, lx, lz] of [[0, -w / 2, l + t, t], [0, w / 2, l + t, t], [-l / 2, 0, t, w - t], [l / 2, 0, t, w - t]]) { const q = F.p(u, v), m = K.mesh(new T.BoxGeometry(lx, rh, lz), st.lime, q[0], y + rh / 2, q[1]); m.rotation.y = ry; }
  floor9(K, wm, c, l - t, w - t, y + rh - .12, ry).userData.noShadow = 1;
}

// a wall of arches round part of a circle: middle c = [x, z], radius r, from angle a0 over `span` (angles as in cavea9: seen from the middle, in the place's own turn ry), in n straight pieces, each with one arch
function ring9(K, mat, c, r, ry, a0, span, n, y, h, t, aw, ah) {
  const cs = Math.cos(ry), sn = Math.sin(ry), P = (a) => { const u = Math.sin(a) * r, w = Math.cos(a) * r; return [c[0] + u * cs + w * sn, c[1] - u * sn + w * cs]; };
  for (let i = 0; i < n; i++) { const p = P(a0 + span * i / n), q = P(a0 + span * (i + 1) / n), len = Math.hypot(q[0] - p[0], q[1] - p[1]); wallAB9(K, mat, q, p, y, h, t, aw ? [[0, Math.min(aw, len - 1.4), ah, 1]] : []); }
}
// water carried on arches along a line of points [x, z]: the channel runs level at height `top`; the ground under it comes from yAt. Piers every `bay` metres.
function aqueduct9(K, st, pts, yAt, top, o = {}) {
  const bay = o.bay || 5.2, t = o.t || 1.6, T = K.THREE;
  for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / bay)), g = Math.min(yAt(a[0], a[1]), yAt(b[0], b[1]), yAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) - .4, h = top - g, ah = h - 1.3, doors = [];
    if (ah > 1.6) for (let i = 0; i < n; i++) doors.push([-len / 2 + (i + .5) * len / n, len / n - 1.5, ah, 1]);
    wallAB9(K, o.mat || st.wall, a, b, g, h, t, doors); beam9(K, st.lime, a, b, top, t * .7, .5); }
}
// a statue of white marble on its base: at [x, z], standing on y, looking `face` degrees (0 = south), h = its height
function statue9(K, st, at, y, face, h = 1.9, woman = false) { const T = K.THREE; K.mesh(new T.BoxGeometry(.8, 1, .8), st.marble, at[0], y + .5, at[1]); K.mesh(new T.BoxGeometry(.95, .12, .95), st.marble, at[0], y + 1.04, at[1]); return K.person({ at, y: y + 1.1, face, h, woman, stone: 0xedeae0 }); }
// the houses of a town of this time, all in one go: walls of stone under plaster, a door, a roof of tiles with two slopes. list: [x, z, l (along its turn), w, h (walls), turn]; each stands on yAt(x, z)
function tileTown9(K, st, list, yAt) {
  const T = K.THREE, n = list.length; if (!n) return; const box = new T.BoxGeometry(1, 1, 1), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0), C = new T.Color();
  /* a roof of two slopes as one shape: 1 long (its own x), 1 wide, 1 high, eaves at y = 0 */
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, -.5, .5, 0, -.5, .5, 1, 0, -.5, 1, 0, -.5, 1, 0, .5, 1, 0, .5, 0, .5, -.5, 0, .5, -.5, 0, -.5, -.5, 1, 0, -.5, 0, .5, .5, 0, .5, .5, 1, 0, .5, 0, -.5], 3));
  rg.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, .1, .1, .2, 0, 0, 0, .1, .1, .2, 0], 2)); rg.setIndex([0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6, 8, 10, 9, 11, 13, 12]); rg.computeVertexNormals();
  const wl = new T.InstancedMesh(box, K.mat('mud', 8, 4, { tile: 3.4, color: 0xf8f0df }), n), rf = new T.InstancedMesh(rg, st.tile(11, 5.5), n), dr = new T.InstancedMesh(box, st.dark, n * 2);
  list.forEach(([x, z, l, w, h, ry], i) => { const y = yAt(x, z), cs = Math.cos(ry), sn = Math.sin(ry), t = .86 + K.rnd() * .2; Q.setFromAxisAngle(Y, ry);
    V.set(x, y + h / 2 - .3, z); S.set(l, h + .6, w); M.compose(V, Q, S); wl.setMatrixAt(i, M); C.setRGB(t, t * .97, t * .9); wl.setColorAt(i, C);
    V.set(x, y + h, z); S.set(l + .7, Math.min(w * .22, 2.2), w + .7); M.compose(V, Q, S); rf.setMatrixAt(i, M);
    const du = (K.rnd() - .5) * (l - 2.4); V.set(x + cs * du + sn * (w / 2 + .02), y + 1, z - sn * du + cs * (w / 2 + .02)); S.set(1, 2, .1); M.compose(V, Q, S); dr.setMatrixAt(i * 2, M);
    V.set(x + cs * (du > 0 ? -l * .3 : l * .3) + sn * (w / 2 + .02), y + h - .9, z - sn * (du > 0 ? -l * .3 : l * .3) + cs * (w / 2 + .02)); S.set(.6, .7, .1); M.compose(V, Q, S); dr.setMatrixAt(i * 2 + 1, M); });
  for (const m of [wl, rf, dr]) { m.frustumCulled = false; K.add(m); } (K.keep9 = K.keep9 || []).push(...list.map((q) => [q[0], q[1], Math.max(q[2], q[3]) / 2 + 2.6]));
}
// the houses of a town laid out in blocks between straight streets: o = { x0, x1, z0, z1 (the ground they fill, in the town's own turned frame round c), c: [x, z], ry, cell: [l, w] (one block with its street),
// street (width), ok(x, z) (false where something else stands) }. Gives the list for tileTown9.
function blocks9(K, o) {
  const F = frame9(o.c[0], o.c[1], o.ry || 0), [bl, bw] = o.cell || [38, 30], sw = o.street || 5, hs = [];
  for (let u = o.x0; u + bl <= o.x1; u += bl) for (let v = o.z0; v + bw <= o.z1; v += bw) { const il = bl - sw, iw = bw - sw, rows = iw > 20 ? 2 : 1, d = iw / rows; let a = 0;
    while (a < il - 6) { const l = Math.min(il - a, 8 + K.rnd() * 7); for (let r = 0; r < rows; r++) { if (K.rnd() < .08) continue; const w = d - .8 - K.rnd() * 1.6, q = F.p(u + sw / 2 + a + l / 2, v + sw / 2 + r * d + d / 2); if (o.ok && !o.ok(q[0], q[1], Math.max(l, w) / 2 + 1)) continue; const up = K.rnd() < .24 ? 2.7 : 0, h = 3.1 + K.rnd() * 1.1 + up; if (w > 9 && K.rnd() < .3) { const q2 = F.p(u + sw / 2 + a + l / 2 - (l - .7) / 2 + 2.6, v + sw / 2 + r * d + d / 2), wing = F.p(u + sw / 2 + a + l / 2 + 1.3, v + sw / 2 + r * d + d / 2 + (r ? 1 : -1) * (w / 2 - 2.6)); hs.push([q2[0], q2[1], w, 5.2, h, F.ry + Math.PI / 2]); hs.push([wing[0], wing[1], l - 6.2, 5.2, h - up, F.ry]); } else hs.push([q[0], q[1], l - .7, w, h, F.ry]); } a += l; } }
  return hs;
}

// SALAMIS ABOUT AD 200, as the excavations found it, whole. Origin: the early sanctuary by the shore, 35.1781 N, 33.9068 E (the same as the scene salamistown); x east, z south.
// Read 26.12.2026 (scratchpad kres/salamis_roman/findings.md, 76 quotations checked against the saved texts): V. Karageorghis, Chronique des fouilles a Chypre, BCH 84 (1960) to 99 (1975);
// Munro and Tubbs, Excavations in Cyprus 1890: Salamis, JHS 12 (1891); M. Yon, La ville de Salamine (1993), with O. Callot's plan and elevation of the temple of Zeus; K. Nicolaou, Salamis,
// Princeton Encyclopedia of Classical Sites (1976); theatrum.de. Every building stands on the outline of its ruin in OpenStreetMap (ways 260786043 gymnasium and baths, 309627004 theatre,
// 309627000 forum, 1584520996 temple of Zeus, 309626998 reservoir, 1298183097 granite forum, 309627003 baths south-west of the theatre).
// THEATRE: "measuring 104 m in diameter, consisted originally of over 50 rows of seats with a capacity of about 15,000 spectators" (PECS); nine wedges, ten stairways, seats 0.40 m high and 0.62 m
// deep, orchestra 27.5 m, stage 40 m long, 5 m deep, 2 m high, stage wall of two storeys with nine niches and three doors, seven rooms behind; no hill: the upper rows on radial walls and vaults,
// an outer wall 3.5 to 3.8 m thick with sixteen openings; side passages 4 m wide and 40 m long under vaults; seats to the south-east, stage to the north-west.
// GYMNASIUM: "The central court, the palaistra, measuring 50 X 38 m" (PECS); about AD 200 its court was of sand and its columns were stone drums coated with stucco (BCH 1965, 287-289); "The E portico
// is larger and furnished with fluted columns higher than those along the other three sides of the court" (PECS), once eleven; entrance through the south portico; pools in the north and south
// annexes of the east portico, the north one round at first; latrine: "Cette construction a une vingtaine de metres de diametre", "il devait y avoir environ 44 sieges" (BCH 1965, 287).
// BATHS: central hot hall 28.70 by 13.87 m with a half-round east front and four niches, north sweating room 29.40 by 10.80 m with three arched openings, south sweating room 21 by 8 m, all under
// vaults; cold rooms under domes; a furnace 7 by 6.5 m; two vaulted cisterns 22 by 4.40 and 7.50 by 4.8 m on the south side.
// FORUM: 217 by 60 m, open middle 33.5 m, walks 9.5 m deep, 46 to 48 Corinthian columns a side, 8.04 m high (8.20 m in PECS), limestone drums with fluting in stucco, shops behind; TEMPLE OF ZEUS at its
// south end: colonnade 29.3 by 21.9 m, room 15.8 by 15.2 m, six columns in front, a stair between two landings facing the forum (Callot); RESERVOIR at its north end: 59.1 by 21.3 to 21.9 m, a
// vault on 39 piers in three rows, great buttresses on its south side; AQUEDUCT "from the spring at Kythrea some 56 km away" (PECS). The land has sunk nearly 2 m since: the shore lay further east.
SCENES.salamisrome = function (K) {
  const T = K.THREE, st = stone9(K), G = 2.45, PI = Math.PI;
  const SX = [[-1500, -330], [-1100, -260], [-448, -81], [-136, 107], [-80, 140], [-17, 178], [2, 186], [52, 206], [136, 233], [227, 276], [324, 345], [600, 310], [903, 237], [1500, 150]], shore = (z) => line9(SX, z) + 110, cove = (x, z) => ((x - 205) / 105) ** 2 + ((z + 74) / 84) ** 2;
  const alt = (x, z) => { let d = shore(z) - x; const c = cove(x, z); if (c < 1.7) d = Math.min(d, (c - 1) * 64); return d < -50 ? -13 : -13 * (1 - sm(-44, 0, d)) + .3 + 2.6 * sm(0, 30, d); };
  const X0 = -1560, X1 = 820, Z0 = -1560, Z1 = 820, y9 = (x, z) => { const e = Math.min(x - X0, X1 - x, z - Z0, Z1 - z), a9 = alt(x, z) - .45; return (a9 > 0 ? a9 * sm(0, 130, e) : a9) - 1.2 * (1 - sm(0, 50, e)); }, dry = (x, z) => alt(x, z) > 2.6;
  /* the places of the great buildings, each with its own turn (measured on the outlines) */
  const GY = frame9(-333, -911, -.34), TH = [-391, -746], thR = PI * 1.25, TF = frame9(TH[0], TH[1], thR), AM = [-400, -832], RB = frame9(-543, -696, .07), FO = frame9(-678, 46, .227), GF = frame9(-550, -303, -.03);
  const inF = (F, x, z, hu, hw) => { const dx = x - F.x, dz = z - F.z, cs = Math.cos(F.ry), sn = Math.sin(F.ry), u = dx * cs - dz * sn, w = dx * sn + dz * cs; return Math.abs(u) < hu && Math.abs(w) < hw; };
  const busy = (x, z, m = 0) => inF(GY, x, z, 76 + m, 50 + m) || Math.hypot(x - TH[0], z - TH[1]) < 60 + m || inF(TF, x, z, 40 + m, 34 + m) || Math.hypot((x - AM[0]) / 1.6, z - AM[1]) < 30 + m || inF(RB, x, z, 52 + m, 50 + m) || inF(FO, x, z, 36 + m, 168 + m) || inF(GF, x, z, 60 + m, 18 + m) || (Math.abs(x + 505) < 9 + m && z > -676 - m && z < -606 + m);
  const AQ = [[-1540, -250], [-1250, -170], [-960, -98], [-708, -92]], nearAq = (x, z) => { let m = 1e9; for (let i = 0; i + 1 < AQ.length; i++) { const p = AQ[i], q = AQ[i + 1], ex2 = q[0] - p[0], ez = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * ex2 + (z - p[1]) * ez) / (ex2 * ex2 + ez * ez))); m = Math.min(m, Math.hypot(x - p[0] - ex2 * t, z - p[1] - ez * t)); } return m; };
  const town = (x, z) => dry(x, z) && shore(z) - x > 40 && cove(x, z) > 2 && x > -940 && z > -640 && z < 380 && nearAq(x, z) > 13;
  hill9(K, axis9(X0, X1, -980, 330, 10, 38), axis9(Z0, Z1, -1100, 440, 10, 38), y9, 5, (x, z) => (town(x, z) || busy(x, z, 30) ? .08 : .8) * sm(20, 70, shore(z) - x));
  // ---- THE THEATRE
  cavea9(K, st, { at: TH, y: G, ry: thR, r0: 13.75, r1: 48.2, rows: 52, rise: 20.8, stairs: 10, walk: [30, 2], top: 1.3, rail: 1.2, dark: 50.5 });
  ring9(K, st.wall, TH, 51.7, thR, PI / 2, PI, 16, G, 10.7, 2.5, 4.4, 7.8); ring9(K, st.wall, TH, 51.7, thR, PI / 2, PI, 16, G + 10.7, 11.3, 2.5, 4.4, 7.4);
  scaena9(K, st, { at: TH, y: G, ry: thR, w: 64, stage: 40, off: 3, deep: 5, sh: 2, wh: 22, n: 16, tiers: [[6.6, .72], [5.6, .6]], niches: [-25, -17.5, -8.5, 8.5, 17.5, 25], back: 9 });
  for (const q of [-1, 1]) vault9(K, st, TF.p(q * 33.2, .9), 38.6, 5.4, 4.4, thR, G, { t: .7, doorsA: [[0, 3.4, 4.6, 1]], doorsB: [[0, 3.4, 4.6, 1]], floor: false });
  for (const q of [-1, 1]) { const c = TF.p(q * 12.3, 1.4); K.mesh(new T.CylinderGeometry(.5, .56, .85, 18), st.granite, c[0], G + .46, c[1]); } /* the two round bases of grey marble at the edge of the round floor */
  // ---- THE GYMNASIUM (its own x runs from its west end, -65, to its east end, +65, which looks to the sea; its own z from the north side, -38, to the south side, +38)
  const P = (u, w) => GY.p(u, w), gr = GY.ry, cw = 50, cl = 38, cx = -32, wx = cx - cw / 2, ex = cx + cw / 2, ch = 6, cd = .7, eh = 8.4, sto = { mat: st.stucco, order: 'corinth', step: .35 };
  floor9(K, st.sand, P(cx, 0), cw, cl, G + .05, gr);
  stoa9(K, st, P(ex, -cl / 2), P(wx, -cl / 2), 17, ch, cd, 6.5, G, sto); stoa9(K, st, P(wx, -cl / 2), P(wx, cl / 2), 13, ch, cd, 6.5, G, { ...sto, doors: [[-13, 1.6, 3.2, 0], [-6.5, 1.6, 3.2, 0], [0, 1.6, 3.2, 0], [6.5, 1.6, 3.2, 0], [13, 1.6, 3.2, 0]] });
  stoa9(K, st, P(wx, cl / 2), P(ex, cl / 2), 17, ch, cd, 6.5, G, { ...sto, doors: [[-2, 3.4, 4.4, 0], [8, 1.6, 3.2, 0], [13, 1.6, 3.2, 0], [18, 1.6, 3.2, 0], [23, 1.6, 3.2, 0]] });
  /* the way in through the south walk: a porch of four columns; five rooms east of it under roofs of tile */
  { const py = cl / 2 + 6.5; colonnade9(K, st, P(cx - 7.5, py + 4.2), P(cx + 3.5, py + 4.2), 4, 5.6, .66, G + .35, { mat: st.stucco }); gable9(K, st, P(cx - 2, py + 2.3), 4.6, 12.6, G + 7.1, G + 9.2, gr + PI / 2, st.lime2); beam9(K, st.lime, P(cx - 8.5, py + 2.3), P(cx + 4.5, py + 2.3), G, 4.8, .35);
    const a = P(cx + 5.5, py + 5.2), b = P(ex + 2, py + 5.2); wallAB9(K, st.wall, a, b, G, 4.4, .7, [[-9, 1.4, 2.6, 0], [-4.5, 1.4, 2.6, 0], [0, 1.4, 2.6, 0], [4.5, 1.4, 2.6, 0], [9, 1.4, 2.6, 0]]); slope9(K, st.tile(22, 5.6), b, a, 5.4, G + 4.3, G + 6.2); }
  /* the east walk: eleven taller columns; behind them the doors of the baths; an annex with a pool at each end, the northern pool round */
  stoa9(K, st, P(ex, -cl / 2), P(ex, cl / 2), 11, eh, .96, -9.5, G, { mat: st.stucco, order: 'corinth', step: .35, wh: 12.6, doors: [[0, 3.4, 6.4, 1], [-12, 2.6, 5.2, 1], [12, 2.6, 5.2, 1]] });
  for (const q of [-1, 1]) { const c = P(ex + 4.75, q * (cl / 2 + 7.5)), a = 5.2, b = 6.8; for (const [u0, w0, u1, w1, dr] of [[-a, -b, a, -b, q > 0 ? [[0, 7.8, 4.1, 0]] : []], [a, -b, a, b, []], [a, b, -a, b, q < 0 ? [[0, 7.8, 4.1, 0]] : []], [-a, b, -a, -b, [[0, 2.4, 3.4, 1]]]]) { const F2 = frame9(c[0], c[1], gr); wallAB9(K, st.wall, F2.p(u0, w0), F2.p(u1, w1), G, 4.6, .7, dr); }
    floor9(K, st.slab(10, 13), c, 9.6, 12.8, G + .35, gr); if (q < 0) pool9(K, st, c, 0, 0, gr, G + .35, { r: 3.3, rim: .45 }); else pool9(K, st, c, 5.4, 8.6, gr, G + .35, { rim: .45 }); }
  /* statues of marble in the walks: before the columns of the north walk and between the tall columns of the east walk, where the sun reaches them */
  for (const [u, w, f, wm] of [[cx - 15.6, -cl / 2 + 1.5, 0, 0], [cx - 6.2, -cl / 2 + 1.5, 0, 1], [cx + 3.2, -cl / 2 + 1.5, 0, 0], [cx + 12.6, -cl / 2 + 1.5, 0, 1], [ex - 1.6, -9.5, 90, 0], [ex - 1.6, -1.9, 90, 1], [ex - 1.6, 5.7, 90, 0], [ex - 1.6, 13.3, 90, 0]]) statue9(K, st, P(u, w), G + .06, f - gr * 180 / PI, 2.1, !!wm);
  /* the latrine at the south-west corner: a wall in a half circle 20 m across, a ring of columns carrying its roof, seats for about 44 along the wall, a small open court of sand */
  { const LF = frame9(...P(-53.5, 30), gr + PI * .75), lc = [LF.x, LF.z], wallR = 10, colR = 6.4, pts = (r, a) => LF.p(Math.sin(a) * r, Math.cos(a) * r);
    ring9(K, st.wall, lc, wallR, LF.ry, PI / 2, PI, 12, G, 4.4, .7, 0, 0); const cl9 = []; for (let i = 0; i <= 10; i++) { const q = pts(colR, PI / 2 + PI * i / 10); cl9.push([q[0], G + .2, q[1], 0]); } many9(K, col9(T, 3.6, .46, 'doric'), st.stucco, cl9);
    const rp = [[colR - .5, 4], [wallR + .4, 4.7], [wallR + .4, 4.9], [colR - .5, 4.2]], rg = new T.LatheGeometry(rp.map((q) => new T.Vector2(q[0], q[1])), 30, PI / 2, PI), rm = K.mesh(rg, st.tile(30, 4), lc[0], G, lc[1]); rm.rotation.y = LF.ry; rm.material.side = T.DoubleSide;
    const bp = [[wallR - 1.25, 0], [wallR - 1.25, .5], [wallR - .5, .5]], bg = new T.LatheGeometry(bp.map((q) => new T.Vector2(q[0], q[1])), 30, PI / 2, PI), bm = K.mesh(bg, st.lime2, lc[0], G + .1, lc[1]); bm.rotation.y = LF.ry;
    const sg = new T.CircleGeometry(colR - .4, 30, 0, PI); sg.rotateX(-PI / 2); const sm2 = K.mesh(sg, st.sand, lc[0], G + .06, lc[1]); sm2.rotation.y = LF.ry + PI; }
  // ---- THE BATHS behind the east walk: cold rooms under domes and the middle sweating room, then three long halls under vaults whose round ends look to the sea
  const bx = ex + 9.5, bw = 8.8;
  vault9(K, st, P(bx + 6, 0), 11.4, 11.6, bw, gr, G, { doorsA: [[0, 3, 5.4, 1]], doorsB: [[0, 3, 5.4, 1]] });
  domeRoom9(K, st, P(bx + 6, -12.4), 11.6, bw, gr, G, { d3: [[0, 2.4, 4.6, 1]] }); domeRoom9(K, st, P(bx + 6, 12.4), 11.6, bw, gr, G, { d3: [[0, 2.4, 4.6, 1]] }); domeRoom9(K, st, P(bx + 3.4, -21.2), 4.6, 5.2, gr, G, { d2: [[0, 1.3, 2.6, 1]] });
  const hx = bx + 12.2; /* the west end of the three long halls */
  vault9(K, st, P(hx + 14.35, 0), 28.7, 13.87, 10.4, gr, G, { t: 1.1, doorsA: [[0, 3.2, 5.6, 1]], winsL: [[-9, 2.2, 3.4, 1, 4.6], [-3, 2.2, 3.4, 1, 4.6], [3, 2.2, 3.4, 1, 4.6], [9, 2.2, 3.4, 1, 4.6]] }); apse9(K, st, P(hx + 28.7, 0), 6.9, 10.4, gr, G, 3, 2.6, 5.6);
  vault9(K, st, P(hx + 14.7, -13.5), 29.4, 10.8, bw, gr, G, { t: 1, doorsA: [[0, 2.6, 4.8, 1]] }); apse9(K, st, P(hx + 29.4, -13.5), 5.4, bw, gr, G, 3, 2.2, 4.8);
  vault9(K, st, P(hx + 10.5, 12.1), 21, 8, 7.4, gr, G, { t: .9, doorsA: [[0, 2.2, 4.2, 1]], doorsB: [[0, 2.2, 4.2, 1]] });
  { const c = P(hx + 25, 12.4), F2 = frame9(c[0], c[1], gr); for (const [u0, w0, u1, w1] of [[-3.5, -3.25, 3.5, -3.25], [3.5, -3.25, 3.5, 3.25], [3.5, 3.25, -3.5, 3.25], [-3.5, 3.25, -3.5, -3.25]]) wallAB9(K, st.wall, F2.p(u0, w0), F2.p(u1, w1), G, 3.2, .7, u0 < 0 && u1 > 0 && w0 > 0 ? [] : []); floor9(K, st.dark, c, 6.2, 5.7, G + .05, gr); } /* the yard of the furnace */
  vault9(K, st, P(22, 37), 22, 4.4, 2.6, gr, G, { t: .6, floor: false }); vault9(K, st, P(38.5, 37), 7.5, 4.8, 2.6, gr, G, { t: .6, floor: false }); /* the two cisterns on the south side */
  // ---- THE AMPHITHEATRE between gymnasium and theatre (only the east end of its outer wall has been dug)
  cavea9(K, st, { at: AM, y: G, ry: .125, r0: 12, r1: 25, rows: 15, rise: 6.8, span: Math.PI * 2, stairs: 12, top: 1.2, rail: 1.1, oval: [1.6, 1], floor: st.sand });
  // ---- the baths south-west of the theatre, a short street of columns and a small reservoir beside it
  vault9(K, st, RB.p(-6, -12), 40, 16, 9, RB.ry, G, { doorsA: [[0, 3, 5.2, 1]], doorsR: [[-9, 2.4, 4.4, 1], [9, 2.4, 4.4, 1]] }); vault9(K, st, RB.p(-8, 8), 34, 13, 8, RB.ry, G, { doorsA: [[0, 2.8, 4.8, 1]] }); domeRoom9(K, st, RB.p(24, -10), 15, 8.4, RB.ry, G, { d3: [[0, 2.6, 4.6, 1]] }); vault9(K, st, RB.p(24, 12), 14, 13, 7, RB.ry + PI / 2, G, { doorsA: [[0, 2.4, 4.4, 1]] });
  floor9(K, st.slab(7, 60), [-505.5, -640], 7, 60, G + .05, .07); colonnade9(K, st, [-511, -669], [-507, -611], 13, 5, .58, G + .05, { mat: st.stucco }); colonnade9(K, st, [-504, -669], [-500, -611], 13, 5, .58, G + .05, { mat: st.stucco }); vault9(K, st, [-512.5, -629], 26, 8, 3.2, PI / 2 - .04, G, { t: .7, floor: false });
  // ---- THE FORUM: a long sunk square between two walks of 47 columns, shops behind them; the temple of Zeus at its south end, the reservoir across its north end
  { const L = 217, hw = 16.75, n = 47, dp = 9.5, fy = G + .95; floor9(K, st.slab(33.5, L), [FO.x, FO.z], 33.5, L, G + .05, FO.ry);
    for (const q of [-1, 1]) { const a = FO.p(q * hw, q * L / 2), b = FO.p(q * hw, -q * L / 2), dr = []; for (let i = 0; i < 23; i++) dr.push([-L / 2 + 5 + i * 9.4, 2.2, 3.4, 0]);
      stoa9(K, st, a, b, n, 8.1, .86, dp, G, { mat: st.stucco, order: 'corinth', step: .9, wh: 11.6, doors: dr }); /* the wall with the shop doors stands on the outer side of each walk */ const wa = FO.p(q * (hw + dp), q * L / 2), wb = FO.p(q * (hw + dp), -q * L / 2), oa = FO.p(q * (hw + dp + 4.6), q * L / 2), ob = FO.p(q * (hw + dp + 4.6), -q * L / 2);
      wallAB9(K, st.wall, oa, ob, G, 5.2, .7); slope9(K, st.tile(L, 5), ob, oa, 4.9, G + 5.1, G + 7.4); void wa; void wb; void fy; }
    /* the temple of Zeus on its high base, after the plan and elevation of O. Callot: six columns in front, a stair between two landings, looking north along the forum */
    temple9(K, st, { at: FO.p(0, L / 2 + 15.2), y: G, ry: FO.ry + PI, w: 21.9, l: 29.3, ph: 3.3, front: 6, side: 7, ch: 12.4, cd: 1.3, cella: [15.2, 15.8] });
    for (const q of [-1, 1]) statue9(K, st, FO.p(q * 7.6, L / 2 - 1.2), G + 1.6, FO.ry * -180 / PI, 2.3, false);
    /* the reservoir: a hall of great blocks under four long vaults, buttresses with half columns on its south side */
    const rc = FO.p(0, -L / 2 - 14.5), RF = frame9(rc[0], rc[1], FO.ry), RL = 59.1, RW = 21.6, rh = 5.6; wallAB9(K, st.wall, RF.p(-RL / 2, -RW / 2), RF.p(RL / 2, -RW / 2), G, rh, 2.4); wallAB9(K, st.wall, RF.p(RL / 2, RW / 2), RF.p(-RL / 2, RW / 2), G, rh, 2.4); wallAB9(K, st.wall, RF.p(RL / 2, -RW / 2), RF.p(RL / 2, RW / 2), G, rh, 3); wallAB9(K, st.wall, RF.p(-RL / 2, RW / 2), RF.p(-RL / 2, -RW / 2), G, rh, 2.4);
    for (let i = 0; i < 4; i++) { const g = new T.CylinderGeometry(RW / 8 + .25, RW / 8 + .25, RL + 1, 18, 1, false, 0, PI); g.rotateZ(PI / 2); const c = RF.p(0, -RW / 2 + RW / 8 + i * RW / 4), v = K.mesh(g, st.mortar, c[0], G + rh - .2, c[1]); v.rotation.y = FO.ry; }
    for (let i = 0; i < 7; i++) { const c = RF.p(-RL / 2 + 4.5 + i * 8.35, RW / 2 + 2); const b = K.mesh(new T.BoxGeometry(3, rh + .4, 2.6), st.ash(3, rh), c[0], G + rh / 2, c[1]); b.rotation.y = FO.ry; const hc = RF.p(-RL / 2 + 4.5 + i * 8.35, RW / 2 + 3.3); K.mesh(col9(T, rh, .9, 'doric', 12), st.lime, hc[0], G, hc[1]); }
    /* the aqueduct: water from the spring of Chytroi, carried on arches to the reservoir */
    aqueduct9(K, st, AQ.slice(0, 3).concat([RF.p(-RL / 2 - 1, 0)]), y9, G + rh + .9, { bay: 5.4, t: 1.5 }); }
  // ---- the forum of granite columns
  floor9(K, st.slab(108, 24), [GF.x, GF.z], 108, 24, G + .05, GF.ry); colonnade9(K, st, GF.p(-52, -11), GF.p(52, -11), 24, 6.6, .84, G + .05, { mat: st.granite }); colonnade9(K, st, GF.p(-52, 11), GF.p(52, 11), 24, 6.6, .84, G + .05, { mat: st.granite });
  // ---- the houses of the town, south of the great buildings of the north quarter, in blocks along straight streets
  const ok = (x, z, m) => town(x, z) && !busy(x, z, m + 5);
  tileTown9(K, st, [].concat(blocks9(K, { c: [-505, -470], ry: .05, x0: -440, x1: 620, z0: -175, z1: 245, ok: (x, z, m) => ok(x, z, m) && z < -215 }), blocks9(K, { c: [FO.x, FO.z], ry: FO.ry, x0: -270, x1: 900, z0: -270, z1: 340, ok: (x, z, m) => ok(x, z, m) && z >= -215 })), y9);
  // ---- people: in the theatre, in the court of the gymnasium, in the forum, by the harbour
  for (const [row, a, w] of [[4, .12, 0], [4, -.1, 1], [6, .3, 0], [6, -.34, 0], [9, .05, 1], [9, .5, 0], [12, -.2, 0], [14, .22, 1], [3, -.45, 0], [7, .7, 0]]) { const r = 13.75 + (row - .45) * .625, q = TF.p(Math.sin(PI + a) * r, Math.cos(PI + a) * r); K.person({ at: q, y: G + row * .4 - .34, face: (thR + a) * 180 / PI, woman: !!w, clip: 'Sitting' }); }
  for (const [u, w, f] of [[-6, 5.5, 0], [0, 5.2, 20], [5, 5.8, -30]]) { const q = TF.p(u, w); K.person({ at: q, y: G + 2.1, face: (thR + PI) * 180 / PI + f }); }
  for (const [u, w, f, wk] of [[cx - 12, -6, 90, 0], [cx - 4, 4, 270, 0], [cx + 8, -9, 180, 0], [cx + 14, 8, 30, 0], [cx - 16, 10, 120, 0], [ex + 5, 0, 200, 0]]) K.person({ at: P(u, w), y: G + (u > ex ? .4 : .08), face: f, clip: wk ? 'Walk' : 'Idle' });
  for (const [u, w, f, wm] of [[3, -40, 180, 0], [-6, -10, 20, 1], [8, 30, 200, 0], [-9, 62, 120, 1], [5, 80, 0, 0], [-2, -70, 90, 0]]) K.person({ at: FO.p(u, w), y: G + .08, face: f, woman: !!wm });
  boat9(K, 205, .05, -84, .6, 21, { sail: true, load: true }); boat9(K, 236, .05, -40, 1.5, 17, { load: true }); boat9(K, 170, .05, -118, 2.2, 15, {}); boat9(K, shore(-520) + 80, .05, -520, .4, 22, { sail: 0xd8b98a }); boat9(K, shore(120) + 60, .05, 120, 2, 16, {});
  grove9(K, wood9(K, 620, -1500, 320, -1500, 760, y9, (x, z) => dry(x, z) && shore(z) - x > 40 && !busy(x, z, 18) && !town(x, z) && cove(x, z) > 2.2, ['olive', 'bush', 'oak', 'olive', 'bush']));
  const B = (u, w) => P(u, w);
  return { top: 28, yAt: y9, cut: null, shadowR: 560, shore: 4, landR: 1600, land: (x, z) => alt(x, z) > -2.4,
    labels: [[TH[0], G + 30, TH[1], 'The theatre', 'note', 2600], [...((q) => [q[0], G + 21, q[1]])(B(-10, 0)), 'The gymnasium and its baths', 'note', 2600], [AM[0], G + 14, AM[1], 'The amphitheatre', 'note', 2600],
      [...((q) => [q[0], G + 17, q[1]])(TF.p(-31, -15)), 'Seats for about 15,000 people', 'note', 600], [...((q) => [q[0], G + 12, q[1]])(B(ex, 0)), 'Eleven tall columns on the east side', 'note', 420], [...((q) => [q[0], G + 9, q[1]])(B(-53.5, 30)), 'The latrine: about 44 seats', 'note', 420],
      [...((q) => [q[0], G + 17, q[1]])(B(hx + 26, 0)), 'The hot halls of the baths', 'note', 520], [FO.x, G + 16, FO.z, 'The forum: 217 m long', 'note', 1400], [...((q) => [q[0], G + 27, q[1]])(FO.p(0, 124)), 'The temple of Zeus', 'note', 1400],
      [...((q) => [q[0], G + 12, q[1]])(FO.p(0, -123)), 'The reservoir', 'note', 900], [-1040, G + 13, -118, 'Water from the spring of Chytroi, 56 km away', 'note', 1400]],
    note: { film: 'the light and the shadows.', bar: 'Salamis about AD 200, on the outlines of its ruins',
      say: { 'later-salamis 2': 'the theatre: 104 m across, over 50 rows of seats for about 15,000 people; the upper rows stood on walls and vaults, behind an outer wall with sixteen openings', 'later-salamis 3': 'the gymnasium: a court of 50 by 38 m, of sand about AD 200, with columns of stone coated in white stucco; the east walk larger, with taller columns', 'later-salamis 4': 'marble statues stood in the walks of the gymnasium; those grouped round the northern pool today come from other parts of it', 'later-salamis 5': 'the baths: a hot hall of 28.70 by 13.87 m with a half-round front to the sea, sweating rooms of 29.40 by 10.80 m and 21 by 8 m under vaults, cold rooms under domes', 'later-salamis 6': 'the forum: 217 by 60 m, with 46 to 48 columns a side, 8 m high; the temple of Zeus at its south end with six columns in front', 'later-salamis 7': 'the reservoir at the north end of the forum: 59.1 m long, a vault on 39 piers; the aqueduct came from the spring at Kythrea, some 56 km away' },
      recorded: 'every building on the outline of its ruin (OpenStreetMap); theatre: 104 to 105 m across, over 50 rows, about 15,000 seats, nine wedges, ten stairways, orchestra 27.5 m, stage 40 by 5 m and 2 m high, a stage wall of two storeys with nine niches and three doors, the upper rows on walls and vaults behind an outer wall 3.5 to 3.8 m thick with sixteen openings, side passages 4 m wide under vaults, the seats to the south-east; gymnasium: court 50 by 38 m, of sand about AD 200, columns of stone drums coated with stucco, the east walk larger with taller fluted columns (once eleven), the entrance through the south walk with five rooms beside it, doors in the back wall of the west walk, pools in the north and south annexes of the east walk (the northern round at first), the latrine a half circle about 20 m across with about 44 seats; baths: hot hall 28.70 by 13.87 m with a half-round east front and four niches, sweating rooms 29.40 by 10.80 m (three arched openings) and 21 by 8 m under vaults, cold rooms under domes (one of 3 by 3 m), a furnace 7 by 6.5 m, two vaulted cisterns 22 by 4.40 and 7.50 by 4.8 m; amphitheatre: known from inscriptions of the Flavian time, between theatre and gymnasium; forum: 217 by 60 m, open middle 33.5 m, walks 9.5 m deep, 46 to 48 Corinthian columns a side 8.04 to 8.20 m high, shops behind; temple of Zeus: colonnade 29.3 by 21.9 m, room 15.8 by 15.2 m, six columns in front, a stair between two landings (plan and elevation of O. Callot); reservoir: 59.1 by 21.3 to 21.9 m, a vault on 39 piers in three rows, buttresses with half columns on its south side; aqueduct from the spring at Kythrea, some 56 km away; granite columns 5.5 to 5.8 m long; the great buildings of the north stood outside the built-up town; the land has sunk nearly 2 m, so the shore lay further east, with a harbour east of the later Campanopetra.',
      assumed: 'every height except that of the forum columns (walls of the baths about 9 m as they still stand, the stage wall as high as the seats, the temple columns after the excavator\'s elevation); the number of columns round the court; the form of the amphitheatre (only the east end of its outer wall was dug; the excavator leaves open whether it still stood about AD 200 or had given way to a running track built over its north side); how the cold rooms and the sweating room between them were set (no plan with a scale was found: the split of the outline into court and baths is ours); the baths south-west of the theatre and the square of granite columns (their outlines are measured, their form is not published); the line of the aqueduct to the reservoir and the form of its arches; the roofs; every house and street of the town; the exact line of the shore and the form of the harbour; statues, ships, trees and people.' } };
};
// KOURION ABOUT AD 200, as the excavations found it. Origin: the middle of the plateau, 34.66526 N, 32.88598 E (the same as the scene kourion); x east, z south (z = minus the north of the research's [east, north]).
// Read 26.12.2026 (scratchpad kres/kourion_roman/findings.md, quotations checked against the saved texts): theatrum.de (Stillwell 1961, Sear, Isler); K. Nicolaou, Kourion, Princeton Encyclopedia of Classical Sites (1976);
// D. C. Fales, Kourion: the Amusement Area, University Museum Bulletin XIV no. 4 (1950, Plan IV); Dept. of Antiquities page Kourion; University of Glasgow, Kourion Amathous Gate Cemetery project (D. A. Parks, M. Given), page Phases;
// W. D. Schram, romanaqueducts.info; Wikipedia Kourion (after Christou, Iacovou, Wright 1992, Stillwell 1961, Soren); OpenStreetMap outlines (ways 37180336 theatre, 630237491 earthquake house, 633840566 stadium, cliffs 423931013/4).
// THEATRE: "Dm cavea 52 m (augusteisch); 62 m (trajanisch)", "Dm orchestra 15 m (hell.); 17,2 m (traj.)", "die ima cavea 19 Sitzreihen in 5 kerkides, die summa cavea 6 Reihen in 6 kerkides", "Unter der summa cavea bzw. ihrer porticus verlaeuft ein gewoelbter Umgang ...
// ueber drei Eingaenge von der Westseite der cavea-Ummauerung" (theatrum.de); "The stage only preserves its foundations but it originally rose to the full height of the auditorium" (Dept. of Antiquities); about 3,500 seats; stage front of
// limestone, marble from the late 2nd century; AD 214 to 217 turned into an arena (NOT built here: about AD 200 it is still a theatre). Plan IV: outer wall of the passage 64 m, inner wall radius 28 m, inner edge of the top colonnade zone radius 23 m, passage 3.5 to 4 m,
// stage building foundations about 36 by 10 m. Orchestra centre [171.5, -126.5] east/north, the audience looks to bearing 216.
// AGORA: "The forum of Kourion ... was constructed in the late second or early third centuries"; "consisted of a central pavement with colonnaded porticoes set along its east, north and western sides"; "The eastern portico measured 65 m in length and 4.5 m wide, with a
// colonnade facing the courtyard, and a wall forming frontage of shops"; "The Agora is surrounded on both sides by porticos with marble columns" (Dept. of Antiquities). NYMPHAEUM: Trajanic, 45 by 15 m, a court and a south room with an apsed fountain and rectangular basins; first phase a fountain of
// three apses in the north wall flowing into a long basin. EARTHQUAKE HOUSE: "likely constructed in the late first or early second centuries", rooms, an upper floor, a stable; OSM outline 38.4 by 34.5 m, walls bearing 47.
// WALL AND GATE: "a stretch of what seems to be a fortification wall c. 3m long and 1.6m wide", the entrance "some 15m to the southwest"; "the ascent to the Amathus gate was along a board ramp ascending gradually from the southeast"; "a row of chamber tombs was cut into the upper and lower
// faces of the eastern cliffs"; "the line of chamber tombs visible halfway up the scarp, appearing as a series of doors and tomb markers" (Glasgow); chamber tomb about 8.0 by 3.5 m with a doorway and a rock-cut entrance platform. The smooth cut cliff face is LATE (6th century or later): not drawn.
// STADIUM: built about AD 138 to 180; "seven rows of stone seats ... on a wall of dressed stone 6 m thick"; inside 217 by 17 m, total 233 by 36 m (PECS); curved end to the west; entrances in the middle of the north, south and west sides; a start line of two round stone posts; about 6,000 seats.
// Not built (later than AD 200): House of Eustolios, House of Achilles, House of the Gladiators, the basilicas, the cut cliff face, the arena fittings of the theatre.
function kourionromeBank(K, st, F, u0, u1, side, y) {
  /* a bank of seven stone rows on a thick wall, outward from the edge of the track; side -1: north of the track, +1: south of it */
  const T = K.THREE, s = new T.Shape(); s.moveTo(0, -1.2); s.lineTo(0, 0);
  for (let i = 0; i < 7; i++) { s.lineTo(i * .86, (i + 1) * .42); s.lineTo((i + 1) * .86, (i + 1) * .42); }
  s.lineTo(9, 2.94); s.lineTo(9, -1.2); s.closePath();
  const m = K.mesh(new T.ExtrudeGeometry(s, { depth: u1 - u0, bevelEnabled: false }), st.lime2, ...((q) => [q[0], y, q[1]])(F.p(u0, side * 8.5)));
  m.rotation.y = F.ry + Math.PI / 2; m.scale.x = -side; return m;
}
function kourionromeTomb(K, st, list, yAt) {
  /* chamber tombs in the scarp: a rock-cut doorway, a platform in front, a marker beside it. list: [x, z, turn (the way the door looks)] */
  const T = K.THREE, plat = [], door = [], mark = [], lint = [];
  for (const [x, z, ry] of list) { const y = yAt(x, z), cs = Math.sin(ry), sn = Math.cos(ry);
    plat.push([x + cs * 1.4, y - 1.4, z + sn * 1.4, ry, 5, 2.8, 3.4]); door.push([x - cs * .1, y + 1.1, z - sn * .1, ry, 1.6, 2.2, .5]); lint.push([x + cs * .08, y + 2.45, z + sn * .08, ry, 2.7, .4, .6]); lint.push([x + cs * .08 + sn * 1.05, y + 1.2, z + sn * .08 - cs * 1.05, ry, .4, 2.4, .6]); lint.push([x + cs * .08 - sn * 1.05, y + 1.2, z + sn * .08 + cs * 1.05, ry, .4, 2.4, .6]);
    mark.push([x + cs * 1.2 + sn * 1.7, y + .75, z + sn * 1.2 - cs * 1.7, ry, .45, 1.5, .45]); }
  const b = new T.BoxGeometry(1, 1, 1); many9(K, b, K.mat('earth', 4, 3, { tile: 2, color: 0xe6d0a2, normal: false }), plat); many9(K, b, st.dark, door); many9(K, b, st.marble, lint); many9(K, b, st.marble, mark);
}
SCENES.kourionrome = function (K) {
  const T = K.THREE, st = stone9(K), PI = Math.PI;
  /* ---- the ground: the hill of the scene kourion (same outline of the cliffs, same height function); only the hill behind the town is eased to the west so that the stadium lies on level ground */
  const BL = [[-510, -485], [-446, -269], [-412, -198], [-377, -127], [-350, -77], [-335, -31], [-313, 43], [-284, 99], [-266, 143], [-242, 177], [-191, 148], [-137, 126], [3, 119], [16, 117], [32, 71], [80, 26], [106, 27], [135, 21], [159, 8], [205, -9], [226, -31], [226, -60], [199, -72], [162, -84], [127, -100], [85, -117], [39, -134], [-42, -167], [-145, -206], [-225, -281], [-257, -356], [-290, -429], [-426, -441], [-510, -485]].map((p) => [p[0] + 175, p[1] + 118]);
  const C = [[-1500, -490], [-1035, -192], [-840, -67], [-612, 102], [-380, 313], [117, 794], [579, 1346], [852, 1736], [1033, 1965], [1300, 2400]], SEAP = C.concat([[-2500, 2400], [-2500, -490]]), sd = (x, z) => { const f = far9(C, x, z); return in9(SEAP, x, z) ? -f : f; };
  const top0 = (x, z) => { const t = -(x * .67 + z * .74); return 71 + (t > 0 ? 15 * sm(0, 430, t) : -9 * sm(0, 330, -t)) + Math.sin(x / 60) * 1.4 + Math.sin(z / 44) * 1.1; };
  const alt = (x, z) => { const d = sd(x, z); if (d < -46) return -13; const g = -13 * (1 - sm(-40, 0, d)) + .2 + 2.4 * sm(0, 26, d) + Math.min(55, .045 * Math.max(0, d)), inb = in9(BL, x, z), f = far9(BL, x, z), tp = top0(x, z); let h;
    if (inb) h = tp - 4 * (1 - sm(0, 40, f)); else { const M = f < 12 ? 1 - .5 * (f / 12) : .5 * (1 - sm(12, 150, f)); h = g + (tp - 4 - g) * M; }
    const xe = x < -650 ? -650 + (x + 650) * .3 : x, back = 105 - 60 * (((xe + 420) / 600) ** 2 + ((z + 560) / 420) ** 2); return Math.max(g, h, back + Math.sin(x / 50) * 2); };
  const X0 = -1300, X1 = 2950, Z0 = -950, Z1 = 1500, yr = (x, z) => { const e = Math.min(x - X0, X1 - x, z - Z0, Z1 - z); const a9 = alt(x, z) - .45; return (a9 > 0 ? a9 * sm(0, 170, e) : a9) - 1.2 * (1 - sm(0, 60, e)); };
  /* ---- the places of the great buildings: turns measured on the outlines (the turn of a frame: its own x axis looks along bearing 90 - turn in degrees' sense of frame9) */
  const TH = [171.5, 126.5], thR = -.6283, TF = frame9(TH[0], TH[1], thR), FO = frame9(-126.1, -139.8, .28), EH = frame9(-72.2, 56.4, .75), STF = frame9(-887.2, -603.3, -.192), AG = [199, 212], GF = frame9(199, 212, 1.027), PG = [-300, -345], PF = frame9(-300, -345, 1.152);
  const NY = frame9(...FO.p(2, -94), FO.ry);
  /* ---- level platforms: each great building stands on level ground of the height its middle has; the ground comes back to the hill over `m` metres */
  const PL = [], plat = (F, u, w, hu, hw, m) => { const q = F.p(u, w); PL.push({ F: frame9(q[0], q[1], F.ry), hu, hw, m, L: yr(q[0], q[1]) }); return PL[PL.length - 1].L; };
  const GT = plat(TF, 0, -8, 36, 33, 24), GA = plat(FO, 3, -56, 36, 49, 24), GE = plat(EH, 0, 0, 22, 20, 18), GS = plat(STF, 4, 0, 125, 22, 44), GG = plat(GF, 0, 0, 22, 14, 16), GP = plat(PF, 0, 0, 20, 12, 16);
  /* a ramp up to the Amathus gate from the south-east: it falls one step in eight along the way (w axis of the gate frame) to the foot of the hill */
  const RL = 180, RA = GF.p(0, 5), RB = GF.p(0, 5 + RL), RE = yr(RB[0], RB[1]), RW = 7;
  const yM = (x, z) => { let h = yr(x, z), best = 1e9; const h0 = h;
    for (const p of PL) { const dx = x - p.F.x, dz = z - p.F.z, cs = Math.cos(p.F.ry), sn = Math.sin(p.F.ry), u = dx * cs - dz * sn, w = dx * sn + dz * cs, d = Math.hypot(Math.max(0, Math.abs(u) - p.hu), Math.max(0, Math.abs(w) - p.hw)); if (d < p.m && d < best) { best = d; h = p.L + (h0 - p.L) * sm(0, p.m, d); } }
    { const dx = RB[0] - RA[0], dz = RB[1] - RA[1], t = Math.max(0, Math.min(1, ((x - RA[0]) * dx + (z - RA[1]) * dz) / (RL * RL))), d = Math.hypot(x - RA[0] - dx * t, z - RA[1] - dz * t); if (d < RW + 10 && d < best) { best = d; const lv = GG + (RE - GG) * t; h = lv + (h0 - lv) * sm(RW, RW + 10, d); } }
    return h; };
  hill9(K, axis9(X0, X1, -1070, 520, 9, 50), axis9(Z0, Z1, -720, 480, 8, 30), yM, 6, (x, z) => sm(18, 52, sd(x, z)) * (in9(BL, x, z) ? .3 : .8));
  const segD = (P, x, z) => { let m = 1e9; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
  const inF = (F, x, z, hu, hw) => { const dx = x - F.x, dz = z - F.z, cs = Math.cos(F.ry), sn = Math.sin(F.ry), u = dx * cs - dz * sn, w = dx * sn + dz * cs; return Math.abs(u) < hu && Math.abs(w) < hw; };
  const ROAD = [[199, 212], [150, 175], [115, 120], [61, 83], [19, 54]], ROADW = [[19, 54], [-60, 20], [-110, -40]];
  const busy = (x, z, m = 0) => inF(frame9(...TF.p(0, -8), TF.ry), x, z, 42 + m, 40 + m) || inF(frame9(...FO.p(3, -56), FO.ry), x, z, 42 + m, 55 + m) || inF(EH, x, z, 28 + m, 26 + m) || Math.hypot(x - AG[0], z - AG[1]) < 36 + m || Math.hypot(x - PG[0], z - PG[1]) < 30 + m || segD(ROAD, x, z) < 7 + m || segD(ROADW, x, z) < 6 + m;
  /* ---- THE THEATRE on the edge of the plateau: seats in a half circle, a stage building as high as the seating, a vaulted passage round the back */
  const rise = 10.4, orc = 8.6;
  cavea9(K, st, { at: TH, y: GT, ry: thR, r0: orc, r1: 23, rows: 25, rise, stairs: 6, walk: [19, 1.7], top: 4.4, rail: 1, floor: st.slab(17, 17) });
  ring9(K, st.wall, TH, 31.6, thR, PI / 2, PI, 14, GT, 5.4, 1.2, 0, 0);
  { const rp = [[28.1, 5.4], [32.2, 5.4], [32.2, 5.9], [28.1, 5.9]], rg = new T.LatheGeometry(rp.map((q) => new T.Vector2(q[0], q[1])), 40, PI / 2, PI), rm = K.mesh(rg, st.lime2, TH[0], GT, TH[1]); rm.rotation.y = thR; }
  for (const a of [PI * 1.14, PI * 1.28, PI * 1.43]) { const q = TF.p(Math.sin(a) * 31.6, Math.cos(a) * 31.6), m = K.mesh(new T.BoxGeometry(2, 3.6, 1.4), st.dark, q[0], GT + 1.8, q[1]); m.rotation.y = thR + a; m.userData.noShadow = 1; }
  { const cl = []; for (let i = 0; i <= 26; i++) { const a = PI / 2 + PI * i / 26, q = TF.p(Math.sin(a) * 25.4, Math.cos(a) * 25.4); cl.push([q[0], GT + rise + .05, q[1], 0]); } many9(K, col9(T, 3.6, .46, 'doric'), st.stucco, cl); ring9(K, st.lime, TH, 25.4, thR, PI / 2, PI, 26, GT + rise + 3.65, .5, .9, 0, 0); }
  scaena9(K, st, { at: TH, y: GT, ry: thR, w: 36, stage: 28, off: 3, deep: 4.5, sh: 1.2, wh: 12, n: 8, tiers: [[4.6, .5], [3.8, .42]], niches: [-9.5, -3.2, 3.2, 9.5], back: 2.6 });
  /* ---- THE AGORA, new: a court of slabs with porticoes of marble columns on its east, north and west sides, shops behind the east one; the fountain house closes its north-west end */
  const cu0 = -20, cu1 = 24, cw0 = -80, cw1 = -15, ph = 4.7, mk = { mat: st.marble, order: 'corinth', step: .35, wh: 7.6 };
  floor9(K, st.slab(cu1 - cu0, cw1 - cw0), FO.p((cu0 + cu1) / 2, (cw0 + cw1) / 2), cu1 - cu0, cw1 - cw0, GA + .05, FO.ry);
  { const sh = []; for (let i = 0; i < 12; i++) sh.push([-32 + i * 5.45, 2.4, 3.3, 0]);
    stoa9(K, st, FO.p(cu1, cw1), FO.p(cu1, cw0), 15, ph, .5, 4.5, GA, { ...mk, doors: sh });
    stoa9(K, st, FO.p(cu0, cw0), FO.p(cu0, cw1), 15, ph, .5, 4.5, GA, { ...mk, doors: [[-14, 2.4, 3.4, 0], [0, 2.4, 3.4, 0], [14, 2.4, 3.4, 0]] });
    stoa9(K, st, FO.p(cu1, cw0), FO.p(cu0, cw0), 10, ph, .5, 4.5, GA, { ...mk, doors: [[-12, 2.4, 3.6, 0], [0, 3, 4.2, 0], [12, 2.4, 3.6, 0]] }); }
  { const q = FO.p(cu1 + 4.5 + .35 + 2.6, -47.5); tileTown9(K, st, [[q[0], q[1], 65, 5.2, 4.8, FO.ry + PI / 2]], () => GA); const dk = []; for (let i = 0; i < 12; i++) { const p = FO.p(cu1 + 4.5 + .45, -47.5 - (-32 + i * 5.45)); dk.push([p[0], GA + 1.75, p[1], FO.ry, .5, 3.4, 2.4]); } many9(K, new T.BoxGeometry(1, 1, 1), st.dark, dk); }
  for (const [u, w, f] of [[-9, -70, 0], [14, -70, 0], [-9, -50, 270], [14, -34, 90], [0, -22, 0]]) statue9(K, st, FO.p(u, w), GA + .06, f - FO.ry * 180 / PI, 2.1, f === 270);
  /* the fountain house: a front wall with doors to the agora, a roofed room behind it, an open court with a long basin before a back wall with three niches */
  { const nl = 45, nw = 15, nh = 9, wl = (a, b, hh, t, d) => wallAB9(K, st.wall, NY.p(...a), NY.p(...b), GA, hh, t, d);
    wl([-nl / 2, nw / 2], [nl / 2, nw / 2], nh, .9, [[-13, 2.4, 4.4, 1], [0, 3.4, 5.2, 1], [13, 2.4, 4.4, 1]]); wl([nl / 2, nw / 2], [nl / 2, -nw / 2], nh, 1.1); wl([-nl / 2, -nw / 2], [-nl / 2, nw / 2], nh, 1.1); wl([nl / 2, -nw / 2 + .6], [-nl / 2, -nw / 2 + .6], nh, 1.2);
    wl([-nl / 2 + .5, nw / 2 - 5], [nl / 2 - .5, nw / 2 - 5], nh * .8, .7, [[-13, 2.4, 3.8, 1], [0, 3.2, 4.4, 1], [13, 2.4, 3.8, 1]]);
    gable9(K, st, NY.p(0, nw / 2 - 2.5), nl + .6, 6, GA + nh * .8, GA + nh * .8 + 2.2, NY.ry, st.lime2);
    floor9(K, st.slab(nl - 2, nw - 6.4), NY.p(0, -1.2), nl - 2, nw - 6.4, GA + .05, NY.ry); pool9(K, st, NY.p(0, -nw / 2 + 3.5), 34, 3.4, NY.ry, GA + .05, { rim: .6 });
    const ns = new T.Shape(), nW = 3.6, nH = 6.2; ns.moveTo(-nW / 2, 0); ns.lineTo(nW / 2, 0); ns.lineTo(nW / 2, nH - nW / 2); ns.absarc(0, nH - nW / 2, nW / 2, 0, PI, false); ns.lineTo(-nW / 2, 0); const ng = new T.ShapeGeometry(ns);
    for (const u of [-11, 0, 11]) { const q = NY.p(u, -nw / 2 + 1.25), m = K.mesh(ng, st.dark, q[0], GA + 1.2, q[1]); m.rotation.y = NY.ry; m.userData.noShadow = 1; } }
  /* ---- THE EARTHQUAKE HOUSE: four wings round a court of stone, an upper floor on two of them */
  { const lst = [], wing = (u, w, l, d, h, t) => { const q = EH.p(u, w); lst.push([q[0], q[1], l, d, h, EH.ry + t]); };
    wing(0, -14.1, 38.4, 6.4, 6.2, 0); wing(0, 14.1, 38.4, 6.4, 6.2, 0); wing(16, 0, 21.8, 6.4, 3.8, PI / 2); wing(-16, 0, 21.8, 6.4, 3.8, PI / 2);
    floor9(K, st.slab(25, 21), EH.p(0, 0), 25, 21, GE + .05, EH.ry); tileTown9(K, st, lst, () => GE); }
  /* ---- THE WALL where it is proven, and the AMATHUS GATE: a wall 1.6 m thick across the foot of the gully, a passage in it, the ramp climbing to it from the south-east */
  { const A = (u, w) => GF.p(u, w); wallAB9(K, st.wall, A(-18, 0), A(18, 0), GG, 6, 1.6, [[0, 4, 4.6, 1]]); wallAB9(K, st.wall, A(-18, 0), A(-18, 10), GG, 6, 1.6); wallAB9(K, st.wall, A(18, 0), A(18, -8), GG, 6, 1.6);
    beam9(K, st.lime, A(-17, 0), A(17, 0), GG + 6, 2.2, .45); const dr = ((q) => K.mesh(new T.BoxGeometry(4.2, 5, .3), st.dark, q[0], GG + 2.5, q[1]))(A(0, -.9)); dr.rotation.y = GF.ry; dr.userData.noShadow = 1;
    const dx = RB[0] - RA[0], dz = RB[1] - RA[1], ln = Math.hypot(dx, dz), sl = Math.atan2(RE - GG, ln), rm = K.mesh(new T.BoxGeometry(2 * RW - 1, 6, ln), K.mat('earth', 13, ln, { tile: 6, color: 0xeadbb8, normal: false }), (RA[0] + RB[0]) / 2, (GG + RE) / 2 - 2.8, (RA[1] + RB[1]) / 2); /* a road of beaten earth, not a white slab */
    rm.rotation.order = 'YXZ'; rm.rotation.y = Math.atan2(dx, dz); rm.rotation.x = -sl; }
  /* the wall by the Paphos gate of the town, of the same make */
  { const A = (u, w) => PF.p(u, w); wallAB9(K, st.wall, A(-16, 0), A(16, 0), GP, 5.2, 1.6, [[0, 3.6, 4.2, 1]]); wallAB9(K, st.wall, A(-16, 0), A(-16, 9), GP, 5.2, 1.6); wallAB9(K, st.wall, A(16, 0), A(16, 9), GP, 5.2, 1.6); }
  /* the chamber tombs in the scarp of the east cliff, outside the gate: doors and markers half way up */
  { const tl = [], E = [[207, 189], [281, 145], [334, 126], [401, 87]];
    for (let tier = 0; tier < 2; tier++) for (let s = 20 + tier * 5; s < 190; s += 10) { let d = s, a, b; for (let i = 0; i + 1 < E.length; i++) { const l = Math.hypot(E[i + 1][0] - E[i][0], E[i + 1][1] - E[i][1]); if (d <= l || i === E.length - 2) { a = E[i]; b = E[i + 1]; break; } d -= l; }
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = d / l, px = a[0] + (b[0] - a[0]) * t, pz = a[1] + (b[1] - a[1]) * t; let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; if (in9(BL, px + nx * 5, pz + nz * 5)) { nx = -nx; nz = -nz; }
      const off = tier ? 14 : 7; tl.push([px + nx * off, pz + nz * off, Math.atan2(nx, nz)]); }
    kourionromeTomb(K, st, tl, yM); }
  /* ---- THE STADIUM west of the town: seven rows of stone seats on a thick wall on three sides, the curved end to the west; entrances in the middle of the north and south banks */
  { const gy = GS, Fs = STF, uc = -100;
    cavea9(K, st, { at: Fs.p(uc, 0), y: gy, ry: Fs.ry + PI / 2, r0: 8.5, r1: 14.5, rows: 7, rise: 2.94, top: 2.3, rail: 0, floor: K.mat('earth', 30, 30, { tile: 7, color: 0xf7e8cc, normal: false }) });
    for (const s of [-1, 1]) { kourionromeBank(K, st, Fs, uc, -3, s, gy); kourionromeBank(K, st, Fs, 3, 108.5, s, gy); }
    floor9(K, K.mat('earth', 30, 30, { tile: 7, color: 0xf7e8cc, normal: false }), Fs.p(4.25, 0), 208.5, 17, gy + .08, Fs.ry);
    for (const q of [-1, 1]) { const c = Fs.p(88, q * 2.4); K.mesh(new T.CylinderGeometry(.34, .38, 1, 14), st.lime, c[0], gy + .58, c[1]); }
    for (const [u, w, f] of [[-62, -3, 90], [-58, 1, 90], [-54, 4, 90], [-50, -2, 90], [-47, 2.5, 90]]) K.person({ at: Fs.p(u, w), y: gy + .08, face: 90 - Fs.ry * 180 / PI + f - 90, clip: 'Walk', walk: 1 });
    for (const [u, row, s, wm] of [[-84, 2, -1, 0], [-78, 2, -1, 1], [-70, 4, -1, 0], [-66, 3, 1, 0], [-72, 3, 1, 1], [-80, 5, 1, 0], [-90, 3, -1, 1], [-96, 2, 1, 0]]) { const w = s * (8.5 + (row + .45) * .86), q = Fs.p(u, w); K.person({ at: q, y: gy + (row + 1) * .42 - .34, face: -s * 90 - Fs.ry * 180 / PI + 180, woman: !!wm, clip: 'Sitting' }); } }
  /* ---- the houses of the town: stone under plaster, roofs of tile, in blocks between streets, round the great buildings and off the cliffs' edge */
  { const hz = (x, z, m) => in9(BL, x, z) && far9(BL, x, z) > 30 + m * .3 && !busy(x, z, m + 5) && Math.hypot(x + 40, z + 30) < 330 && x > -300;
    tileTown9(K, st, blocks9(K, { c: [-20, -30], ry: FO.ry, x0: -420, x1: 440, z0: -300, z1: 330, cell: [44, 34], street: 6, ok: hz }), yM); }
  /* ---- people in the agora and on the road, a mule at the gate */
  for (const [u, w, f, wm] of [[-6, -62, 20, 0], [4, -52, 200, 1], [10, -40, 90, 0], [-10, -30, 0, 0], [16, -56, 250, 1], [0, -72, 180, 0], [-14, -48, 60, 0], [8, -25, 100, 1]]) K.person({ at: FO.p(u, w), y: GA + .08, face: f - FO.ry * 180 / PI, woman: !!wm });
  for (const [u, row, a, wm] of [[0, 4, .12, 0], [0, 4, -.15, 1], [0, 8, .45, 0], [0, 11, -.3, 0], [0, 15, .1, 1], [0, 18, -.5, 0]]) { const r = orc + (row - .45) * .58 + (row > 19 ? 1.7 : 0), q = TF.p(Math.sin(PI + a) * r, Math.cos(PI + a) * r); K.person({ at: q, y: GT + row * .416 - .34 + (row > 19 ? 0 : 0), face: (thR + a) * 180 / PI, woman: !!wm, clip: 'Sitting' }); void u; }
  for (const [u, w, f] of [[-3, 4, 20], [0, 5, 0], [3, 4.5, -30]]) K.person({ at: TF.p(u, w), y: GT + 1.3, face: (thR + PI) * 180 / PI + f });
  for (const [u, w, f] of [[3, 40, 180], [-3, 70, 0], [5, 110, 180]]) { const q = GF.p(u, w), ay = ((t) => GG + (RE - GG) * t)(Math.max(0, Math.min(1, (w - 5) / RL))); K.person({ at: q, y: ay + .2, face: f - GF.ry * 180 / PI }); }
  { const q = GF.p(-2, 26), t = 21 / RL; K.animal('donkey', { at: q, h: 1.15, y: GG + (RE - GG) * t + .2, face: 200 }); }
  boat9(K, -520, .05, 340, 1.2, 16, { sail: true, load: true }); boat9(K, -300, .05, 560, 1.9, 14, { sail: 0xd8b98a }); boat9(K, -640, .05, 250, .4, 13, {});
  const free = (x, z) => sd(x, z) > 28 && !in9(BL, x, z) && !tomb9(x, z) && Math.abs(yM(x + 5, z) - yM(x - 5, z)) + Math.abs(yM(x, z + 5) - yM(x, z - 5)) < 7 && segD([AG, [AG[0] + 150, AG[1] + 110]], x, z) > 18 && !inF(STF, x, z, 140, 40) && !inF(PF, x, z, 40, 40);
  function tomb9(x, z) { return false; }
  grove9(K, wood9(K, 420, -300, 1500, -700, 1100, yM, (x, z) => free(x, z) && far9(BL, x, z) > 40, ['olive', 'oak', 'bush', 'pine', 'bush']));
  const lab = (q, y, t, d) => [q[0], y, q[1], t, 'note', d];
  return { top: 100, yAt: yM, cut: null, shadowR: 760, shore: 4, landR: 2500, land: (x, z) => sd(x, z) > -6,
    labels: [lab(TF.p(0, -14), GT + 26, 'The theatre: about 3,500 seats', 900), lab(FO.p(3, -48), GA + 12, 'The agora, newly built', 900), lab(NY.p(0, 0), GA + 14, 'The fountain house, 45 m long', 500), lab(STF.p(-20, 0), GS + 12, 'The stadium: 217 m long', 1400),
      lab(GF.p(0, 0), GG + 14, 'The Amathus gate and the ramp up to it', 700), lab(EH.p(0, 0), GE + 12, 'A house of the town', 400), [0, 105, -110, 'Kourion on its bluff, nearly 100 m above the sea', 'note', 2800], lab(TF.p(0, 6), GT + 14, 'The stage wall stands as high as the seats', 300)],
    note: { film: 'the light and the shadows.', bar: 'Kourion about AD 200, on the outlines of its ruins',
      say: { 'later-kourion 1': 'outside the Amathus gate: a broad ramp up to the gate, and half way up the scarp a line of chamber tombs, seen as doors and tomb markers', 'later-kourion 2': 'the theatre as enlarged under Trajan: seating 62 m across, about 3,500 seats, the stage building raised to the height of the seating', 'later-kourion 3': 'the agora, built in the late second or early third century: a paved court with colonnades on three sides, shops behind the east one, 65 m long', 'later-kourion 4': 'the fountain house of the time of Trajan: 45 by 15 m, with an inner court and basins', 'later-kourion 5': 'the stadium, built between AD 138 and 180: inside 217 by 17 m, seven rows of seats, for 6,000 to 7,000 people', 'later-kourion 6': 'the theatre about AD 200: its stage building stood as high as the seating; today only its foundations remain' },
      recorded: 'the bluff: a triangle about 860 m long and 520 m across, nearly 100 m high, cliffs to the south-west, south-east and north-east, a saddle to the north-west, the sea to the south-west (outline of the OpenStreetMap cliff lines, about 25 m); theatre: seating 62 m across, orchestra 17.2 m, 19 rows below and 6 above a walk, a vaulted passage round the back (outer wall 64 m across, inner wall radius 28 m, passage 3.5 to 4 m), about 3,500 seats, stage building as high as the seating, stage front redone in marble in the late 2nd century, on the edge of the plateau, audience looking to bearing 216; agora: porticoes of marble columns on the east (65 m long, 4.5 m deep, shops behind), north and west sides, built in the late 2nd or early 3rd century; fountain house: 45 by 15 m with a court, a south room with an apsed fountain and rectangular basins; earthquake house: 38.4 by 34.5 m, walls on bearing 47, rooms, an upper floor and a stable; the wall: a stretch 1.6 m thick at the Amathus gate (entrance about 15 m south-west of it), a ramp rising gently from the south-east, chamber tombs about 8.0 by 3.5 m with doors and markers in the east scarp, a stretch of wall of the same make by the Paphos gate; stadium: inside 217 by 17 m, seven rows of stone seats on a wall of dressed stone 6 m thick on the north, west and south, the curved end to the west, entrances in the middle of the north, south and west sides, a start line of two round posts, built about AD 138 to 180.',
      assumed: 'the stage building and the theatre are built to the published diameters; every height (the seating about 10 m, the stage wall 12 m, the columns of the top colonnade and of the stage front), the number of columns, the roofs and the colonnade on top of the seats (the sources say "probably") are ours, as are the three doors of the passage and the missing side passages; the ground under the theatre is level here, the real seats were cut into a slope and the gully lay in front; the width of the agora (45 by 65 m, after the 65 m of the east portico and the 45 m of the fountain house) and its place (a point of OpenStreetMap, 20 m) and its turn (inferred from the fountain house); the inside of the fountain house after its description only; the baths beside it are left out (their date is in dispute); the earthquake house in its simpler early form: four wings round a court, its real plan of that time is not published; the line of the town wall is not published: only the two stretches that were found are drawn; the Amathus gate (a plain arched passage in the wall) and the Paphos gate; the ramp: its width and slope (the sources say a gentle ramp from the south-east); the number and places of the chamber tombs; the stadium banks (seat depth .86 m and height .42 m, the top walk 3 m wide, no stairs drawn); every house and street of the town (a street grid is not published, the houses fill the plateau round the great buildings only); the shore of that time (the beach of today); trees, ships and people.' }, update() {} };
};
const read9 = (text) => eval(text); for (const k in SCENES) if (!had9.has(k)) SCENES[k].read9 = read9;
add9({ stone9, many9, colonnade9, cavea9, scaena9, stoa9, temple9, vault9, dome9, tileTown9, blocks9, ring9, aqueduct9, apse9, domeRoom9 }, read9);
