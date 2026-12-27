// ISLAND FILM, third file of scenes (26.12.2026): the towns of the kings as the excavations found them from later centuries, each at its own date.
// Owner, 26.12.2026: "these ancient sites have been found and analyzed, please reconstruct them as accurately as possible, for example Salamis had an amphitheatre and a
// gymnasium and baths and were all grand, same for the other sites". The scenes use the helpers of before-scenes.js and are added to its list. x east, z south, metres.
// First part of this file: the building blocks of a town of cut stone (columns, rows of columns, walls with real openings, roofs of tile, vaults, seats in a half circle).
// Every block stands on the height it is given: nothing here guesses a ground level, the scene passes it in.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SCENES, MORE9, hill9, axis9, water9, grove9, wood9, boxField9, boat9, line9, lathe9, wall9, in9, far9, ashlarMaker, ground9, tint9 } from './before-scenes.js?v=2612271230';
import { KITION_WALLS } from './before-plans.js?v=2612271230';
import { APOLLO_WALLS, APOLLO_ROOMS } from './before-plan-apollo.js?v=2612271230';
import { KCHURCH } from './before-plan-kchurch.js?v=2612271230';
import { EUSTOLIOS } from './before-plan-eustolios.js?v=2612271230';
import { VOUNI } from './before-plan-vouni.js?v=2612271230';
import { STOPS9, add9 } from './before-steps.js?v=2612271230';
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
  /* a floor of cut marble: squares of white, grey, red and yellow stone set in patterns */
  const sectT = cv(256, 256, (c) => { c.fillStyle = '#ece8de'; c.fillRect(0, 0, 256, 256); const cols = ['#cfcbc2', '#c9a08e', '#e0cd9c', '#b9c1c6', '#f1eee6']; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = k * 64, y = r * 64; c.fillStyle = cols[(r * 2 + k * 3) % 5]; c.fillRect(x + 5, y + 5, 54, 54); c.fillStyle = cols[(r + k * 2 + 2) % 5]; c.beginPath(); c.moveTo(x + 32, y + 13); c.lineTo(x + 51, y + 32); c.lineTo(x + 32, y + 51); c.lineTo(x + 13, y + 32); c.closePath(); c.fill(); c.fillStyle = '#f1eee6'; c.fillRect(x + 28, y + 28, 8, 8); } });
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
    sectile: (w, h) => std({ map: tex(sectT, w / 4, h / 4), roughness: .6 }), /* a floor of cut marble in colours */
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
  if (o.mats && o.mats.length) { const g9 = o.geo || col9(T, h, d, o.order || 'corinth'), parts9 = o.mats.map(() => []); list.forEach((q, i) => parts9[i % o.mats.length].push(q)); o.mats.forEach((m, i) => { if (parts9[i].length) many9(K, g9, m, parts9[i]); }); } /* (27.12.2026) o.mats: shafts of several marbles in turn */
  else many9(K, o.geo || col9(T, h, d, o.order || 'corinth'), o.mat || st.marble, list);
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
  const dg = new T.SphereGeometry(r, 28, 10, 0, Math.PI, 0, Math.PI / 2); dg.rotateY(Math.PI / 2); /* the half of a ball that three.js makes lies on +z, the wall on +x: turned to sit on its wall (until 26.12.2026, 17:30 every half dome stood a quarter turn off its wall) */ if (o.flat) dg.scale(1, o.flat, 1); const dm = new T.Mesh(dg, o.roof || st.mortar); dm.position.y = hw; G.add(dm); /* o.flat: a lower roof over the round end */
  { const bg = new T.CircleGeometry(r, 28, 0, Math.PI); if (o.flat) bg.scale(1, o.flat, 1); bg.rotateY(-Math.PI / 2); const bm = new T.Mesh(bg, st.wall); bm.position.set(-.03, hw, 0); G.add(bm); } /* the open face of the half dome is closed with masonry: it shows where the hall behind is lower than the round end */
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
  if (o.stairAt) for (const [deg, ra, rb] of o.stairAt) { const hy = (r) => (r - r0) / (r1 - r0) * rise, Ls = Math.hypot(rb - ra, hy(rb) - hy(ra)), piv = new T.Group(), m = new T.Mesh(new T.BoxGeometry(.7, .06, Ls), st.steps(Ls)); piv.rotation.y = a0 + span / 2 + deg * Math.PI / 180; m.position.set(0, (hy(ra) + hy(rb)) / 2 + .09, (ra + rb) / 2); m.rotation.x = -Math.atan2(hy(rb) - hy(ra), rb - ra); piv.add(m); G.add(piv); } /* (27.12.2026) o.stairAt: [[degrees from the middle line, from radius, to radius]]: stairways where a measured plan has them */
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
  const ww = o.wing || 4.4; /* (27.12.2026) o.wing: the width of the two side buildings; o.shafts: marbles for the column shafts, in turn */
  for (const q of [-1, 1]) box(q * (w / 2 - ww / 2), off + deep / 2 + .3, ww, wh * .82, deep + .6, 0, st.ash(deep, wh)); /* the two wings that close the stage at its ends */
  let yy = sh; for (const [h, d] of o.tiers || [[5.2, .62], [4.4, .52]]) { const pod = .5, a = F.p(-w / 2 + ww + 1, zb - .9), b = F.p(w / 2 - ww - 1, zb - .9); beam9(K, st.lime, a, b, y + yy, 1.5, pod, 1.2); const topY = colonnade9(K, st, a, b, o.n || 14, h, d, y + yy + pod, { order: 'corinth', mats: o.shafts }); yy = topY - y; beam9(K, st.lime, F.p(-w / 2 + ww + .2, zb - .55), F.p(w / 2 - ww - .2, zb - .55), y + yy - .05, 1.1, .12); }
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
  const top = (o.arch ? arcade9 : colonnade9)(K, st, a, b, n, h, d, y + (o.step || 0), o), wh = o.wh || h * 1.5; /* o.arch: the columns carry arches of stone, as in the towns rebuilt after AD 300 */ if (o.step) beam9(K, st.slab(len, Math.abs(deep) + d * 2.4), [a[0] + rx * deep / 2, a[1] + rz * deep / 2], [b[0] + rx * deep / 2, b[1] + rz * deep / 2], y, Math.abs(deep) + d * 2.4, o.step, d * 2); /* the raised floor of the walk is this one block: no second sheet lies on it */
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
// columns that carry arches of stone instead of a straight beam (the manner of the rebuilt towns after AD 300): n columns from a to b on the floor y, h high; over them a wall strip pierced by one round arch in every bay
function arcade9(K, st, a, b, n, h, d, y, o = {}) {
  const T = K.THREE, dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx), list = [], bay = len / (n - 1), ar = bay / 2 - d * .34, wh = ar + (o.over != null ? o.over : .9);
  for (let i = 0; i < n; i++) { const t = i / (n - 1); list.push([a[0] + dx * t, y, a[1] + dz * t, ry]); } many9(K, o.geo || col9(T, h, d, o.order || 'corinth'), o.mat || st.marble, list);
  const s = new T.Shape(); s.moveTo(-len / 2 - d * .6, 0); for (let i = 0; i < n - 1; i++) { const u = -len / 2 + (i + .5) * bay; s.lineTo(u - ar, 0); s.absarc(u, 0, ar, Math.PI, 0, true); } s.lineTo(len / 2 + d * .6, 0); s.lineTo(len / 2 + d * .6, wh); s.lineTo(-len / 2 - d * .6, wh); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d * .9, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -d * .45); const m = K.mesh(g, o.wall || st.wall, (a[0] + b[0]) / 2, y + h, (a[1] + b[1]) / 2); m.rotation.y = ry; return y + h + wh;
}
// a great half arch of cut blocks leaning against a wall to prop it, as at the baths of Salamis: a thick ring of stones that springs from the ground and curves up to the wall.
// Its foot stands at `at` ([x, z]) on y; it rises towards the wall along its own +x (turn ry) and meets it `reach` metres away at height `rise` (the underside); tk = thickness of the ring, w = its width
function prop9(K, st, at, ry, reach, rise, tk, w, y, mat) {
  const T = K.THREE, s = new T.Shape(), n = 18, pt = (k, o) => { const a = Math.PI / 2 * k / n; return [reach - (reach + o) * Math.cos(a), (rise + o) * Math.sin(a)]; };
  for (let k = 0; k <= n; k++) { const q = pt(k, tk); k ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1]); } s.lineTo(reach + .3, rise + tk); s.lineTo(reach + .3, rise); for (let k = n; k >= 0; k--) { const q = pt(k, 0); s.lineTo(q[0], q[1]); } s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); const m = K.mesh(g, mat || st.wall, at[0], y - .2, at[1]); m.rotation.y = ry; return m;
}
// a church of the time after AD 350 seen from outside: a high middle hall under a roof of two slopes, lower side halls under roofs of one slope, a round end (apse) on its own +x side, three doors on the other;
// o: at [x, z] (middle of the hall), ry, l, w, wn (width of the middle hall), hn (height of its walls), ha (height of the outer walls), y, porch (depth of a hall across the entrance, 0 = none), court (depth of an open court with covered walks before it, 0 = none)
function basilica9(K, st, o) {
  const T = K.THREE, F = frame9(o.at[0], o.at[1], o.ry || 0), y = o.y || 0, { l, w } = o, wn = o.wn || w * .42, hn = o.hn || 13, ha = o.ha || 6.5, hb = ha + 1.9, t = .9, W = st.wall, win = (len, k, sill, hh = 2.2) => { const out = []; for (let i = 0; i < k; i++) out.push([-len / 2 + (i + .5) * len / k, 1.1, hh, 1, sill]); return out; };
  wallAB9(K, W, F.p(-l / 2, -w / 2 + t / 2), F.p(l / 2, -w / 2 + t / 2), y, ha, t, [], win(l, Math.round(l / 6), 3)); wallAB9(K, W, F.p(l / 2, w / 2 - t / 2), F.p(-l / 2, w / 2 - t / 2), y, ha, t, [], win(l, Math.round(l / 6), 3));
  for (const q of [-1, 1]) { wallAB9(K, W, F.p(-l / 2, q * (wn / 2)), F.p(l / 2, q * (wn / 2)), y, hn, t, [], win(l, Math.round(l / 5), hb + .9, 1.9)); /* the wall of the middle hall with its row of windows above the side roof */
    for (const e of [-1, 1]) wallAB9(K, W, F.p(e * (l / 2 - t / 2), q * (wn / 2)), F.p(e * (l / 2 - t / 2), q * (w / 2)), y, ha, t, e < 0 ? [[0, 1.8, 3.4, 1]] : []);
    if (q < 0) slope9(K, st.tile(l, (w - wn) / 2), F.p(-l / 2, -w / 2), F.p(l / 2, -w / 2), (w - wn) / 2, y + ha, y + hb); else slope9(K, st.tile(l, (w - wn) / 2), F.p(l / 2, w / 2), F.p(-l / 2, w / 2), (w - wn) / 2, y + ha, y + hb); }
  for (const e of [-1, 1]) { const c = F.p(e * (l / 2 - t / 2), 0), m = K.mesh(end9(T, wn + t, hn, t, e < 0 ? [[0, 2.6, 4.6, 1]] : [], 'gable', wn * .2), W, c[0], y, c[1]); m.rotation.y = F.ry + Math.PI / 2; }
  gable9(K, st, [F.x, F.z], l + .8, wn + 1.4, y + hn, y + hn + wn * .2, F.ry, st.lime2);
  apse9(K, st, F.p(l / 2, 0), wn / 2 - .3, hn * .62, F.ry, y, 0, 0, 0, { wall: st.round(wn * 1.5, hn * .62) }); floor9(K, st.dark, [F.x, F.z], l - 1, w - 1, y + .05, F.ry);
  if (o.porch) { const pd = o.porch, a = F.p(-l / 2 - pd, -w / 2), b = F.p(-l / 2 - pd, w / 2); wallAB9(K, W, a, b, y, ha * .8, t, [[0, 2.6, 4, 1], [-w * .3, 2, 3.4, 1], [w * .3, 2, 3.4, 1]]); for (const q of [-1, 1]) wallAB9(K, W, F.p(-l / 2 - pd, q * (w / 2 - t / 2)), F.p(-l / 2, q * (w / 2 - t / 2)), y, ha * .8, t); slope9(K, st.tile(w, pd), a, b, -pd, y + ha * .8, y + ha * .8 + 1.6); floor9(K, st.dark, F.p(-l / 2 - pd / 2, 0), pd - .8, w - 1, y + .05, F.ry); }
  if (o.court) { const x1 = -l / 2 - (o.porch || 0) - .4, x0 = x1 - o.court, hw = w / 2 - 1, ch = 4.4; floor9(K, st.slab(o.court, w), F.p((x0 + x1) / 2, 0), o.court, w - 2, y + .05, F.ry);
    stoa9(K, st, F.p(x1, -hw + 4.6), F.p(x0 + 4.6, -hw + 4.6), Math.max(4, Math.round(o.court / 3.4)), ch, .5, 4.4, y, { step: .25, wh: 6 }); stoa9(K, st, F.p(x0 + 4.6, hw - 4.6), F.p(x1, hw - 4.6), Math.max(4, Math.round(o.court / 3.4)), ch, .5, 4.4, y, { step: .25, wh: 6 }); stoa9(K, st, F.p(x0 + 4.6, -hw + 4.6), F.p(x0 + 4.6, hw - 4.6), Math.max(4, Math.round((w - 11) / 3.4)), ch, .5, 4.4, y, { step: .25, wh: 6, doors: [[0, 2.4, 3.8, 1]] });
    pool9(K, st, F.p((x0 + x1) / 2 + 1, 0), 0, 0, F.ry, y + .05, { r: 1.7, rim: .7 }); }
}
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

// the gymnasium of Salamis with its baths, on the outline of its ruin (OpenStreetMap way 260786043, worked out in the block's own frame GY: x from the west end, -65, to the east end, +65.4, which
// looks to the sea; z from north to south). Read off that outline: the court of 50 by 38 m has its middle at x -33, z -1.85; rooms 10 m deep lie north and south of its walks; the east walk is a hall
// 54 m long with an annex at each end (north: x -10 to 6.7, z -41.5 to -31.5; south: x -8 to 5, z 22.4 to 38.9); the bath halls fill x 5 to 65.4, z -38.2 to 22.5, the north sweating room standing
// out to the north (its north wall runs from x 30.2 to 65.4 at z -38.2: the wall the three great arches lean on). late = 0: about AD 200 (court of sand, columns of stuccoed stone under straight
// beams, the northern pool round, statues in the walks); late = 1: after AD 342 (court of cut marble, re-used marble columns carrying arches, both pools square, a half-round hall behind the west
// walk, three great half arches against the north wall of the north sweating room). Gives back the places the scene needs for people, views and labels.
function salamisGym9(K, st, GY, G, late) {
  // Every part stands where the excavators' plans have it: the measured plan of BCH 94 (1970), p. 279, fig. 143 (scale bar: east end of the court, east hall, the two pool rooms, the cold rooms, the middle
  // sweating room, the furnaces) and, for the rest, the plan on the board of the site fitted to it (good to about 2.5 m). The block's own frame: x towards the sea, z towards the south.
  const T = K.THREE, PI = Math.PI, P = (u, w) => GY.p(u, w), gr = GY.ry, wx = -59.9, ex = -7.7, n0 = -20.7, s0 = 17.6, cw = ex - wx, cl = s0 - n0, cx = (wx + ex) / 2, cz = (n0 + s0) / 2, dN = 5.8, dS = 5.6, dW = 5.1, zN = n0 - dN, zS = s0 + dS, ch = late ? 5.4 : 6, cd = late ? .62 : .7, eh = late ? 7.6 : 8.4, wh = ch * 1.5, px = -40.2;
  const sto = late ? { mat: st.marble, order: 'corinth', step: .35, arch: true } : { mat: st.stucco, order: 'corinth', step: .35 }, nN = late ? 16 : 18, nW = late ? 12 : 13;
  const box = (x0, x1, z0, z1, y0, y1, m) => { const c = P((x0 + x1) / 2, (z0 + z1) / 2), e = K.mesh(new T.BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)), m, c[0], (y0 + y1) / 2, c[1]); e.rotation.y = gr; return e; };
  const tri = (a, b, y0, rise, t, m) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len, rise); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2); const e = K.mesh(g, m, a[0], y0, a[1]); e.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); return e; };
  /* the court, 52.2 by 38.3 m, and its walks on the north (5.8 m deep), west (5.1 m) and south (5.6 m) */
  floor9(K, late ? st.sectile(cw, cl) : st.sand, P(cx, cz), cw, cl, G + .05, gr);
  const tN = stoa9(K, st, P(ex, n0), P(wx, n0), nN, ch, cd, dN, G, { ...sto, doors: [[-18, 1.6, 3.2, 0], [-9, 1.6, 3.2, 0], [0, 1.6, 3.2, 0], [9, 1.6, 3.2, 0]] });
  stoa9(K, st, P(wx, n0), P(wx, s0), nW, ch, cd, dW, G, { ...sto, doors: late ? [[0, 3.4, 4.6, 1]] : [[-13, 1.6, 3.2, 0], [-6.5, 1.6, 3.2, 0], [0, 1.6, 3.2, 0], [6.5, 1.6, 3.2, 0], [13, 1.6, 3.2, 0]] });
  stoa9(K, st, P(wx, s0), P(ex, s0), nN, ch, cd, dS, G, { ...sto, doors: [[px - cx, 3.4, 4.4, 0], [2.6, 1.6, 3.2, 0], [7.8, 1.6, 3.2, 0], [13, 1.6, 3.2, 0], [18.1, 1.6, 3.2, 0], [23.3, 1.6, 3.2, 0]] });
  for (const [za, zb, q] of [[n0, zN, -1], [s0, zS, 1]]) { /* the two west corners: the back walls meet, the roof of the north (south) walk runs on over the corner */
    wallAB9(K, st.wall, P(wx + .35, zb), P(wx - dW - .35, zb), G, wh, .7); wallAB9(K, st.wall, P(wx - dW, zb), P(wx - dW, za), G, wh, .7);
    slope9(K, st.tile(dW, 6), P(wx, za), P(wx - dW, za), q < 0 ? dN + .2 : -dS - .2, tN, G + wh - .15, .18, .2); box(wx - dW, wx, za - .22, za + .22, tN - .5, G + wh - .3, st.wall);
    box(wx - dW - cd * 1.2, wx - cd, q < 0 ? zb - cd * 1.2 : za + cd, q < 0 ? za - cd : zb + cd * 1.2, G, G + .35, st.slab(dW, 6)); }
  /* rooms behind the north walk (x -48.5 to -10.4, 11 m deep) under a roof of tile */
  { const a = P(-10.4, -37.5), b = P(-48.5, -37.5); wallAB9(K, st.wall, a, b, G, 4.4, .7); for (const u of [-48.5, -10.4]) wallAB9(K, st.wall, P(u, zN), P(u, -37.5), G, 4.4, .7); slope9(K, st.tile(38, 11), a, b, -10.8, G + 4.3, G + 6.6); }
  /* behind the south walk (x -45.8 to -7.9, 10.3 m deep): the way in with its porch of four columns, and east of it the five rooms */
  { colonnade9(K, st, P(px - 5.5, zS + 4.2), P(px + 5.5, zS + 4.2), 4, 5.6, .66, G + .35, { mat: late ? st.marble : st.stucco }); gable9(K, st, P(px, zS + 2.3), 4.6, 12.6, G + 7.1, G + 9.2, gr + PI / 2, st.lime2); beam9(K, st.lime, P(px - 6.5, zS + 2.3), P(px + 6.5, zS + 2.3), G, 4.8, .35);
    const a = P(-33.4, 33.5), b = P(-7.9, 33.5); wallAB9(K, st.wall, a, b, G, 4.4, .7); wallAB9(K, st.wall, P(-33.4, zS), P(-33.4, 33.5), G, 4.4, .7); slope9(K, st.tile(26, 10.3), b, a, 10.1, G + 4.3, G + 6.6); }
  /* the east walk: eleven taller columns between two piers, 3.5 m from one another as on the measured plan; behind them a hall 49.7 m long and 11 m deep; its back wall, 2 m thick, holds the doors of the baths */
  const zn = zN, zs = zS, xb = 3.2, c0 = -22.9, c1 = 19.1, ew = 12.8, ed = late ? .9 : .96;
  const tE = stoa9(K, st, P(ex, c0), P(ex, c1), 13, eh, ed, ex - xb, G, { mat: late ? st.marble : st.stucco, order: 'corinth', step: .35, arch: !!late, wh: ew, wall: false });
  wallAB9(K, st.wall, P(xb + .2, zn), P(xb + .2, zs), G, ew, 2, [[-17.65, 2.4, 4.6, 1], [-5.55, 1.6, 3.2, 1], [4.35, 1.6, 3.2, 1], [12.45, 2.4, 4.6, 1]]);
  for (const [z, w, h] of [[-19.3, 2.4, 4.6], [-7.2, 1.6, 3.2], [2.7, 1.6, 3.2], [10.8, 2.4, 4.6]]) { const sh = new T.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - w / 2); sh.absarc(0, h - w / 2, w / 2, 0, PI, false); sh.lineTo(-w / 2, 0); const q = P(xb + .95, z), m = K.mesh(new T.ShapeGeometry(sh), st.dark, q[0], G + .3, q[1]); m.rotation.y = gr - PI / 2; m.userData.noShadow = 1; } /* the dark of the rooms behind the four doors (a lit wall seen through a door read as a black box at its foot) */
  for (const [z0, z1] of [[zn, c0], [c1, zs]]) { slope9(K, st.tile(Math.abs(z1 - z0), 12), P(ex, z0), P(ex, z1), ex - xb - .2, tE, G + ew - .15, .18, .2); box(ex - .45, ex + .45, z0, z1, tE - .8, tE - .02, st.lime); box(ex + cd, xb + 1.1, z0 < 0 ? z0 - .3 : z0 + ed, z0 < 0 ? z1 - ed : z1 + .3, G, G + .35, st.slab(11, 4)); }
  for (const z of [zn, zs]) { wallAB9(K, st.wall, P(ex - .35, z), P(xb + 1.2, z), G, tE - .1 - G, .7, [[-.8, 7.6, 6.6, 1]]); tri(P(ex - .35, z), P(xb + 1.2, z), tE - .1, G + ew - .15 - tE, .7, st.wall); } /* the two ends of the hall: a wide arch, steps up into the room of the pool */
  /* the two rooms with the pools, open to the sky: north 13.2 by 13.6 m (pool 5.7 by 7.7 m; round at first), south 14.0 by 14.3 m (pool 6.0 by 10.6 m) */
  for (const [q, x0, x1, za, zb, pc, pl, pw] of [[-1, -8.5, 4.7, zn, -40.1, P(-1.45, -33.05), 5.7, 7.7], [1, -8.4, 5.6, zs, 37.5, P(-1.6, 29.8), 6, 10.6]]) {
    wallAB9(K, st.wall, P(x0 + .35, za), P(x0 + .35, zb), G, 5.4, .7); wallAB9(K, st.wall, P(x0, zb - q * .35), P(x1, zb - q * .35), G, 5.4, .7); wallAB9(K, st.wall, P(x1 - .35, zb), P(x1 - .35, za - q * .4), G, 5.4, .7);
    box(x0 + .5, x1 - .5, za - q * .35, zb - q * .5, G, G + .8, late ? st.sectile(13, 13) : st.slab(13, 13)); box(-6.45, 1.25, za - q * .35, za - q * .8, G + .3, G + .58, st.lime);
    if (q < 0 && !late) pool9(K, st, pc, 0, 0, gr, G + .8, { r: 4.4, rim: .45 }); else pool9(K, st, pc, pl, pw, gr, G + .8, { rim: .45 }); }
  if (!late) for (const [u, w, f, wm] of [[cx - 15.6, n0 + 1.5, 0, 0], [cx - 6.2, n0 + 1.5, 0, 1], [cx + 3.2, n0 + 1.5, 0, 0], [cx + 12.6, n0 + 1.5, 0, 1], [ex - 1.6, cz - 9.5, 90, 0], [ex - 1.6, cz - 1.9, 90, 1], [ex - 1.6, cz + 5.7, 90, 0], [ex - 1.6, cz + 13.3, 90, 0]]) statue9(K, st, P(u, w), G + .06, f - gr * 180 / PI, 2.1, !!wm);
  if (late) apse9(K, st, P(wx - dW - .1, cz), 7, 4.9, gr + PI, G, 0, 0, 0, { flat: .4, roof: K.plain(0xb3623e, { rough: .9, side: T.DoubleSide }) }); /* the half-round hall behind the middle of the west walk, 14 m across: its tiled roof stays below the roof of the walk */
  /* the latrine at the south-west corner: a wall in a half circle 19.4 m across that bulges to the south, a ring of columns carrying its roof, seats for about 44 along the wall, a small open court of sand; its straight side, with the two ways in, looks to the walks */
  { const LF = frame9(...P(-55.5, 30.7), gr + PI), lc = [LF.x, LF.z], wallR = 9.7, colR = 6.2, pts = (r, a) => LF.p(Math.sin(a) * r, Math.cos(a) * r);
    ring9(K, st.wall, lc, wallR, LF.ry, PI / 2, PI, 12, G, 4.4, .7, 0, 0); const cl9 = []; for (let i = 0; i <= 10; i++) { const q = pts(colR, PI / 2 + PI * i / 10); cl9.push([q[0], G + .2, q[1], 0]); } many9(K, col9(T, 3.6, .46, 'doric'), st.stucco, cl9);
    const rp = [[colR - .5, 4], [wallR + .4, 4.7], [wallR + .4, 4.9], [colR - .5, 4.2]], rg = new T.LatheGeometry(rp.map((q) => new T.Vector2(q[0], q[1])), 30, PI / 2, PI), rm = K.mesh(rg, st.tile(30, 4), lc[0], G, lc[1]); rm.rotation.y = LF.ry; rm.material.side = T.DoubleSide;
    const bp = [[wallR - 1.25, 0], [wallR - 1.25, .5], [wallR - .5, .5]], bg = new T.LatheGeometry(bp.map((q) => new T.Vector2(q[0], q[1])), 30, PI / 2, PI), bm = K.mesh(bg, st.lime2, lc[0], G + .1, lc[1]); bm.rotation.y = LF.ry;
    const sg = new T.CircleGeometry(colR - .4, 30, 0, PI); sg.rotateX(-PI / 2); const sm2 = K.mesh(sg, st.sand, lc[0], G + .06, lc[1]); sm2.rotation.y = LF.ry + PI;
    wallAB9(K, st.wall, P(-65.35, 30.7), P(-45.45, 30.7), G, 4.4, .7, late ? [[8, 1.2, 2.4, 0]] : [[-5, 1.3, 2.4, 0], [5, 1.3, 2.4, 0]]); wallAB9(K, st.wall, P(-65, zS), P(-65, 30.7), G, 4.4, .7); wallAB9(K, st.wall, P(-45.8, zS), P(-45.8, 33.5), G, 4.4, .7); }
  // THE BATHS, from west to east. Against the east hall: the two cold rooms under domes (each 10 m square, an eight-sided basin in its floor) and between them the middle sweating room (11.9 by 18.1 m)
  domeRoom9(K, st, P(9.15, -17.25), 9.9, 8.8, gr, G, { d3: [[2.05, 2.4, 4.6, 1]] }); domeRoom9(K, st, P(9.35, 13.05), 10, 8.4, gr, G, { d3: [[2.25, 2.4, 4.6, 1]] });
  vault9(K, st, P(12.45, -2.05), 18.1, 11.9, 8.5, gr + PI / 2, G, { t: 1.2, doorsL: [[5.15, 1.6, 3.2, 1], [-4.75, 1.6, 3.2, 1]], doorsR: [[-1.65, 2, 3.6, 1]], doorsA: [[0, 1.6, 3.2, 1]], doorsB: [[0, 1.6, 3.2, 1]] });
  for (const [z0, z1, y0] of [[-12.35, -8, 0], [-8, -6.4, 3.2], [-6.4, 1.9, 0], [1.9, 3.5, 3.2], [3.5, 8.1, 0]]) box(4.3, 6.6, z0, z1, G + y0, G + 9, st.wall); /* the wall between hall and sweating room, 3 m thick, with its two passages */
  box(6.55, 14.2, -12.35, -11.05, G, G + 8.4, st.wall); box(6.55, 14.4, 6.95, 8.1, G, G + 8.4, st.wall); for (const [z0, z1, y0] of [[-8.6, -1.4, 0], [-1.4, .6, 3.6], [.6, 7.8, 0]]) box(18.3, 20.7, z0, z1, G + y0, G + 8.6, st.wall);
  domeRoom9(K, st, P(16.9, -20), 5.4, 5.2, gr, G, { d2: [[0, 1.3, 2.6, 1]] }); /* the small room with a marble-lined basin, under a dome */
  // further east three long halls under vaults, side by side: the north sweating room (29.40 by 10.80 m inside, its north wall 3 m thick, a round end to the sea), the hot hall (28.70 by 13.87 m, a half-round front to the sea), the south sweating room (21 by 8 m)
  vault9(K, st, P(44.9, -15.4), 33.6, 13.8, 9, gr, G, { t: 1.3 }); apse9(K, st, P(60.4, -15.4), 4.9, 9, gr, G, 3, 2.2, 4.8); box(28.1, 62, -24.1, -22.25, G, G + 9.4, st.wall);
  vault9(K, st, P(36.25, -.4), 31.3, 16.5, 10.6, gr, G, { t: 1.3, doorsA: [[0, 2, 3.6, 1]] }); apse9(K, st, P(50.6, -.4), 5.6, 10.6, gr, G, 3, 2.6, 5.6);
  vault9(K, st, P(40.5, 16), 23.6, 10.6, 7.6, gr, G, { t: 1.3 }); box(34.4, 44.2, 7.8, 10.75, G, G + 7.4, st.wall);
  for (const [c, a, b] of [[P(23.85, -18.85), 4.35, 3.55], [P(23, 20.35), 3.5, 3.25]]) { const F2 = frame9(c[0], c[1], gr); for (const [u0, w0, u1, w1] of [[-a, -b, a, -b], [a, -b, a, b], [a, b, -a, b], [-a, b, -a, -b]]) wallAB9(K, st.wall, F2.p(u0, w0), F2.p(u1, w1), G, 3.2, .7); floor9(K, st.dark, c, a * 2 - .8, b * 2 - .8, G + .05, gr); } /* the yards of the two furnaces */
  { const CF = frame9(...P(26.1, 38.95), gr + .5007); vault9(K, st, CF.p(0, 2.6), 23.2, 5.6, 2.6, CF.ry, G, { t: .6, floor: false }); vault9(K, st, CF.p(-6.5, -3.1), 8.7, 6, 2.6, CF.ry, G, { t: .6, floor: false }); } /* the two cisterns south of the baths, lying askew to them as on the plans */
  if (late) { for (const u of [31.8, 39.2, 46.2]) prop9(K, st, P(u, -34.4), gr - PI / 2, 10.3, 7.6, 1.5, 2.8, G); /* the three great half arches: 7.4 and 7.0 m from one another against the western half of the wall, their feet 10 m out from it */
    const dw = [P(28.6, -24.3), P(28.6, -31.1)]; wallAB9(K, st.wall, dw[0], dw[1], G, 3.4, 1.4); const dg = new T.CylinderGeometry(.46, .46, .14, 18), dl = []; dg.rotateZ(PI / 2); for (let i = 0; i < 9; i++) { const q = P(29.36, -25.4 - (i % 5) * 1.25); dl.push([q[0], G + 1 + Math.floor(i / 5) * 1.5 + (i % 2) * .5, q[1], gr]); } many9(K, dg, st.stucco, dl); } /* the wall beside them, built with drums of old columns */
  return { P, cx, cz, ex, wx, n0, s0, xb, px, zS };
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
  const GY = frame9(-333, -911, -.34), TH = [-391, -746], thR = PI * 1.25, TF = frame9(TH[0], TH[1], thR), AM = [-432, -832], RB = frame9(-543, -696, .07), FO = frame9(-678, 46, .227), GF = frame9(-550, -303, -.03);
  const inF = (F, x, z, hu, hw) => { const dx = x - F.x, dz = z - F.z, cs = Math.cos(F.ry), sn = Math.sin(F.ry), u = dx * cs - dz * sn, w = dx * sn + dz * cs; return Math.abs(u) < hu && Math.abs(w) < hw; };
  const busy = (x, z, m = 0) => inF(GY, x, z, 76 + m, 50 + m) || Math.hypot(x - TH[0], z - TH[1]) < 60 + m || inF(TF, x, z, 40 + m, 34 + m) || Math.hypot((x - AM[0]) / 1.477, z - AM[1]) < 47 + m || inF(RB, x, z, 52 + m, 50 + m) || inF(FO, x, z, 36 + m, 168 + m) || inF(GF, x, z, 60 + m, 18 + m) || (Math.abs(x + 505) < 9 + m && z > -676 - m && z < -606 + m);
  const AQ = [[-1540, -250], [-1250, -170], [-960, -98], [-708, -92]], nearAq = (x, z) => { let m = 1e9; for (let i = 0; i + 1 < AQ.length; i++) { const p = AQ[i], q = AQ[i + 1], ex2 = q[0] - p[0], ez = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * ex2 + (z - p[1]) * ez) / (ex2 * ex2 + ez * ez))); m = Math.min(m, Math.hypot(x - p[0] - ex2 * t, z - p[1] - ez * t)); } return m; };
  const town = (x, z) => dry(x, z) && shore(z) - x > 40 && cove(x, z) > 2 && x > -940 && z > -640 && z < 380 && nearAq(x, z) > 13;
  hill9(K, axis9(X0, X1, -980, 330, 10, 38), axis9(Z0, Z1, -1100, 440, 10, 38), y9, 5, (x, z) => (town(x, z) || busy(x, z, 30) ? .08 : .8) * sm(20, 70, shore(z) - x));
  // ---- THE THEATRE
  cavea9(K, st, { at: TH, y: G, ry: thR, r0: 13.75, r1: 48.2, rows: 52, rise: 20.8, stairs: 10, walk: [30, 2], top: 1.3, rail: 1.2, dark: 50.5 });
  ring9(K, st.wall, TH, 51.7, thR, PI / 2, PI, 16, G, 10.7, 2.5, 4.4, 7.8); ring9(K, st.wall, TH, 51.7, thR, PI / 2, PI, 16, G + 10.7, 11.3, 2.5, 4.4, 7.4);
  scaena9(K, st, { at: TH, y: G, ry: thR, w: 64, stage: 40, off: 3, deep: 5, sh: 2, wh: 22, n: 16, tiers: [[6.6, .72], [5.6, .6]], niches: [-25, -17.5, -8.5, 8.5, 17.5, 25], back: 9 });
  for (const q of [-1, 1]) vault9(K, st, TF.p(q * 33.2, .9), 38.6, 5.4, 4.4, thR, G, { t: .7, doorsA: [[0, 3.4, 4.6, 1]], doorsB: [[0, 3.4, 4.6, 1]], floor: false });
  for (const q of [-1, 1]) { const c = TF.p(q * 12.3, 1.4); K.mesh(new T.CylinderGeometry(.5, .56, .85, 18), st.granite, c[0], G + .46, c[1]); } /* the two round bases of grey marble at the edge of the round floor */
  // ---- THE GYMNASIUM AND ITS BATHS, on the outline of their ruin (salamisGym9)
  const GM = salamisGym9(K, st, GY, G, 0), P = GM.P, cx = GM.cx, cz = GM.cz, ex = GM.ex, hx = 30;
  // ---- THE AMPHITHEATRE between gymnasium and theatre: an oval of about 130 by 88 m, placed and sized as on the plan of the site by M. Yon (1993); dug so far: part of its outer east wall, 1.70 to 2 m thick, and some of the walls that run in towards the middle
  cavea9(K, st, { at: AM, y: G, ry: .125, r0: 17, r1: 39.8, rows: 30, rise: 12.6, span: Math.PI * 2, stairs: 16, top: 1.2, rail: 1.1, oval: [1.477, 1], floor: st.sand, dark: 42 });
  for (const [y0, h, aw, ah] of [[0, 6.6, 3.4, 5], [6.6, 7.4, 0, 0]]) { const cs = Math.cos(.125), sn = Math.sin(.125), Q = (a) => { const u = Math.sin(a) * 42.6 * 1.477, w = Math.cos(a) * 42.6; return [AM[0] + u * cs + w * sn, AM[1] - u * sn + w * cs]; }; for (let i = 0; i < 40; i++) { const p = Q(TAU * i / 40), q = Q(TAU * (i + 1) / 40), len = Math.hypot(q[0] - p[0], q[1] - p[1]); wallAB9(K, st.wall, q, p, G + y0, h, 1.8, aw ? [[0, Math.min(aw, len - 2), ah, 1]] : []); } }
  // ---- the baths south-west of the theatre, a short street of columns and a small reservoir beside it
  /* NOT BUILT since 26.12.2026, 20:05: only named in the reports and outlined on the map; neither their form nor their date is published */
  if (K.sw9) { vault9(K, st, RB.p(-6, -12), 40, 16, 9, RB.ry, G, { doorsA: [[0, 3, 5.2, 1]], doorsR: [[-9, 2.4, 4.4, 1], [9, 2.4, 4.4, 1]] }); vault9(K, st, RB.p(-8, 8), 34, 13, 8, RB.ry, G, { doorsA: [[0, 2.8, 4.8, 1]] }); domeRoom9(K, st, RB.p(24, -10), 15, 8.4, RB.ry, G, { d3: [[0, 2.6, 4.6, 1]] }); vault9(K, st, RB.p(24, 12), 14, 13, 7, RB.ry + PI / 2, G, { doorsA: [[0, 2.4, 4.4, 1]] });
  floor9(K, st.slab(7, 60), [-505.5, -640], 7, 60, G + .05, .07); colonnade9(K, st, [-511, -669], [-507, -611], 13, 5, .58, G + .05, { mat: st.stucco }); colonnade9(K, st, [-504, -669], [-500, -611], 13, 5, .58, G + .05, { mat: st.stucco }); vault9(K, st, [-512.5, -629], 26, 8, 3.2, PI / 2 - .04, G, { t: .7, floor: false }); }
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
  for (const [u, w, f, wk] of [[cx - 12, cz - 6, 90, 0], [cx - 4, cz + 4, 270, 0], [cx + 8, cz - 9, 180, 0], [cx + 14, cz + 8, 30, 0], [cx - 16, cz + 10, 120, 0], [ex + 5, cz, 200, 0]]) K.person({ at: P(u, w), y: G + (u > ex ? .4 : .08), face: f, clip: wk ? 'Walk' : 'Idle' });
  for (const [u, w, f, wm] of [[3, -40, 180, 0], [-6, -10, 20, 1], [8, 30, 200, 0], [-9, 62, 120, 1], [5, 80, 0, 0], [-2, -70, 90, 0]]) K.person({ at: FO.p(u, w), y: G + .08, face: f, woman: !!wm });
  boat9(K, 205, .05, -84, .6, 21, { sail: true, load: true }); boat9(K, 236, .05, -40, 1.5, 17, { load: true }); boat9(K, 170, .05, -118, 2.2, 15, {}); boat9(K, shore(-520) + 80, .05, -520, .4, 22, { sail: 0xd8b98a }); boat9(K, shore(120) + 60, .05, 120, 2, 16, {});
  grove9(K, wood9(K, 620, -1500, 320, -1500, 760, y9, (x, z) => dry(x, z) && shore(z) - x > 40 && !busy(x, z, 18) && !town(x, z) && cove(x, z) > 2.2, ['olive', 'bush', 'oak', 'olive', 'bush']));
  const B = (u, w) => P(u, w);
  return { top: 28, yAt: y9, cut: null, shadowR: 560, shore: 4, landR: 1600, land: (x, z) => alt(x, z) > -2.4,
    labels: [[TH[0], G + 30, TH[1], 'The theatre', 'note', 2600], [...((q) => [q[0], G + 21, q[1]])(B(-10, 0)), 'The gymnasium and its baths', 'note', 2600], [AM[0], G + 20, AM[1], 'The amphitheatre', 'note', 2600],
      [...((q) => [q[0], G + 17, q[1]])(TF.p(-31, -15)), 'Seats for about 15,000 people', 'note', 600], [...((q) => [q[0], G + 12, q[1]])(B(ex, cz)), 'Eleven tall columns on the east side', 'note', 420], [...((q) => [q[0], G + 9, q[1]])(B(-55.5, 33)), 'The latrine: about 44 seats', 'note', 420],
      [...((q) => [q[0], G + 17, q[1]])(B(40, -5)), 'The hot halls of the baths', 'note', 520], [FO.x, G + 16, FO.z, 'The forum: 217 m long', 'note', 1400], [...((q) => [q[0], G + 27, q[1]])(FO.p(0, 124)), 'The temple of Zeus', 'note', 1400],
      [...((q) => [q[0], G + 12, q[1]])(FO.p(0, -123)), 'The reservoir', 'note', 900], [-1040, G + 13, -118, 'Water from the spring of Chytroi, 56 km away', 'note', 1400]],
    note: { film: 'the light and the shadows.', bar: 'Salamis about AD 200, on the outlines of its ruins',
      say: { 'later-salamis 2': 'the theatre: 104 m across, over 50 rows of seats for about 15,000 people; the upper rows stood on walls and vaults, behind an outer wall with sixteen openings', 'later-salamis 3': 'the gymnasium: a court of 50 by 38 m, of sand about AD 200, with columns of stone coated in white stucco; the east walk larger, with taller columns', 'later-salamis 4': 'marble statues stood in the walks of the gymnasium; those grouped round the northern pool today come from other parts of it', 'later-salamis 5': 'the baths: a hot hall of 28.70 by 13.87 m with a half-round front to the sea, sweating rooms of 29.40 by 10.80 m and 21 by 8 m under vaults, cold rooms under domes', 'later-salamis 6': 'the forum: 217 by 60 m, with 46 to 48 columns a side, 8 m high; the temple of Zeus at its south end with six columns in front', 'later-salamis 7': 'the reservoir at the north end of the forum: 59.1 m long, a vault on 39 piers; the aqueduct came from the spring at Kythrea, some 56 km away' },
      recorded: 'every building on the outline of its ruin (OpenStreetMap); the gymnasium and its baths room by room on the excavators\' measured plan (Bulletin de correspondance hellenique 94, 1970, p. 279, fig. 143: the east end of the court, the east hall with the places of its columns, the two pool rooms, the cold rooms with their eight-sided basins, the middle sweating room, the furnaces) and, for the rest of the block, on the plan shown on the board of the site, fitted to it; theatre: 104 to 105 m across, over 50 rows, about 15,000 seats, nine wedges, ten stairways, orchestra 27.5 m, stage 40 by 5 m and 2 m high, a stage wall of two storeys with nine niches and three doors, the upper rows on walls and vaults behind an outer wall 3.5 to 3.8 m thick with sixteen openings, side passages 4 m wide under vaults, the seats to the south-east; gymnasium: court 50 by 38 m, of sand about AD 200, columns of stone drums coated with stucco, the east walk larger with taller fluted columns (once eleven), the entrance through the south walk with five rooms beside it, doors in the back wall of the west walk, pools in the north and south annexes of the east walk (the northern round at first), the latrine a half circle about 20 m across with about 44 seats; baths: hot hall 28.70 by 13.87 m with a half-round east front and four niches, sweating rooms 29.40 by 10.80 m (three arched openings) and 21 by 8 m under vaults, cold rooms under domes (one of 3 by 3 m), a furnace 7 by 6.5 m, two vaulted cisterns 22 by 4.40 and 7.50 by 4.8 m; amphitheatre: known from inscriptions of the Flavian time; dug: part of its curved outer east wall, 1.70 to 2 m thick, exactly between the theatre and the gymnasium, and some of the walls that run in from it; drawn as an oval on the plan of the site by M. Yon (1993); forum: 217 by 60 m, open middle 33.5 m, walks 9.5 m deep, 46 to 48 Corinthian columns a side 8.04 to 8.20 m high, shops behind; temple of Zeus: colonnade 29.3 by 21.9 m, room 15.8 by 15.2 m, six columns in front, a stair between two landings (plan and elevation of O. Callot); reservoir: 59.1 by 21.3 to 21.9 m, a vault on 39 piers in three rows, buttresses with half columns on its south side; aqueduct from the spring at Kythrea, some 56 km away; granite columns 5.5 to 5.8 m long; the great buildings of the north stood outside the built-up town; the land has sunk nearly 2 m, so the shore lay further east, with a harbour east of the later Campanopetra.',
      assumed: 'every height except that of the forum columns (walls of the baths about 9 m as they still stand, the stage wall as high as the seats, the temple columns after the excavator\'s elevation); the number of columns round the court; the amphitheatre: its size and exact place (about 130 by 88 m, read from the oval on M. Yon\'s plan of the site; no measured plan of it is published), its seats, arena and arches (only part of its outer east wall and some inner walls were dug), and that it still stood about AD 200 (the excavator leaves open whether it had by then given way to a running track built over its north side); in the baths: the three eastern halls stand as on the board of the site (good to about 2.5 m; the measured plan covers the western half), the south sweating room to about 3 m; the place of the way in among the rooms of the south side (the reports put five rooms east of it; no plan marks it); where each statue stood; whether the aqueduct already stood about AD 200 (one scholar dates its first building to the 7th century, the excavator of 1959 speaks of an original aqueduct under the later town wall); the square of granite columns (its outline is measured, its form is not published); the baths south-west of the theatre, the short street of columns and the small reservoir beside it are left out (they are outlined on the map, but no report gives their form or their date); the line of the aqueduct to the reservoir and the form of its arches; the roofs; every house and street of the town; the exact line of the shore and the form of the harbour; statues, ships, trees and people.' } };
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
  const TH = [171.5, 126.5], thR = -.6283, TF = frame9(TH[0], TH[1], thR), FO = frame9(-112.83, -99.89, .4433), EH = frame9(-72.2, 56.4, .75), STF = frame9(-887.2, -603.3, -.192), AG = [199, 212], GF = frame9(199, 212, 1.027), PG = [-300, -345], PF = frame9(-300, -345, 1.152);
  const NY = frame9(...FO.p(2, -94), FO.ry);
  /* ---- level platforms: each great building stands on level ground of the height its middle has; the ground comes back to the hill over `m` metres */
  const PL = [], plat = (F, u, w, hu, hw, m) => { const q = F.p(u, w); PL.push({ F: frame9(q[0], q[1], F.ry), hu, hw, m, L: yr(q[0], q[1]) }); return PL[PL.length - 1].L; };
  const GT = plat(TF, 0, -8, 36, 33, 24), GA = plat(FO, 2, -47.5, 30, 42, 24), GE = plat(EH, 0, 0, 22, 20, 18), GS = plat(STF, 4, 0, 125, 22, 44), GG = 0, GP = plat(PF, 0, 0, 20, 12, 16);
  /* a ramp up to the Amathus gate from the south-east: it falls one step in eight along the way (w axis of the gate frame) to the foot of the hill */
  const RL = 180, RA = GF.p(0, 5), RB = GF.p(0, 5 + RL), RE = yr(RB[0], RB[1]), RW = 7;
  /* ---- THE SCARP of the south-east cliff, shaped from the measured map (Glasgow project, General map of 1997, fitted to OpenStreetMap; scratchpad kres/kourion_plans/findings.md sections 1 and 3).
     x east, z south. The 34 red marks (tombs with arched niches) become 26 doors (marks closer than 4 m are one tomb). Along each run of doors a terrace is cut half way up the cliff: behind it a steep face of grey limestone rises to the plateau
     (13 to 15 m), in front of it the lower face falls to the fields. The ground is changed only below the plateau edge; the plateau, the theatre and the agora stay as they were. The ancient road: a ramp on the line [165,-180] to [245,-260] of the findings. */
  const FLD = 27.5, CE = [[125.9,226.9],[140.9,233.9],[143.6,218.9],[154.2,210.1],[161.2,185.4],[174.5,176.6],[205.4,166],[218.6,154.5],[234.5,146.6],[249.5,143],[260.9,138.6],[268.9,141.3],[275.9,147.4],[278.6,165.1],[287.4,150.1],[293.6,138.6],[322.7,135.1],[337.7,121],[355.4,112.2],[373,103.3],[388,91],[410.9,83.9],[419.8,61.9],[425.9,20.4],[425.9,8.9],[410.9,4.5],[381.8,0.1],[379.2,-8.7],[340.4,-17.6]];
  const CLS = { 1: [283, 156.3, 45], 2: [288.9, 148.8, 45], 5: [304.9, 142.7, 45], 6: [310.1, 142.4, 45], 7: [314.3, 143, 45], 8: [318.5, 144.3, 45], 9: [333.2, 141, 45], 10: [339.6, 145.7, 45], 11: [343, 156.3, 45], 12: [343.9, 149.2, 45], 13: [369.5, 136, 42.5], 14: [378.3, 100.2, 44], 15: [386.2, 93.2, 43.5], 16: [410.1, 83, 43],
    17: [418.4, 112.9, 40], 19: [424.9, 107.9, 40], 21: [428.1, 53.7, 41], 25: [429.5, 103.3, 39], 26: [436.1, 98.9, 39], 27: [439.2, 95.4, 39], 28: [447.4, 99.2, 39], 29: [453.7, 99.5, 39], 31: [468.7, 87.9, 37.5], 32: [494.5, 35.4, 36], 33: [498.7, 71.6, 36.5], 34: [505.4, 14.2, 35.5] };
  const outN = (x, z) => { let m = 1e9, o = [0, 1]; for (let i = 0; i + 1 < CE.length; i++) { const a = CE[i], b = CE[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], l2 = ex * ex + ez * ez, t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / l2)), d = Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); if (d < m) { m = d; const l = Math.sqrt(l2); let nx = ez / l, nz = -ex / l; if (nx * x + nz * (z - 40) < 0) { nx = -nx; nz = -nz; } o = [nx, nz]; } } return o; };
  const RUNS = [[1, 2, 5, 6, 7, 8, 9, 10, 12], [11], [13], [17, 19, 25, 26, 27, 28, 29, 31, 33], [14, 15, 16, 21], [32, 34]], PRE = [[165, 181, 46], [205, 172, 46], [245, 153, 45.5]];
  const RIBS = RUNS.map((run, ri) => { const tombs = run.map((k) => { const [x, z, ty] = CLS[k], o = outN(x, z); return { k, x, z, ty, ox: o[0], oz: o[1] }; });
    let P = tombs.map((c, i) => { const a = tombs[Math.max(0, i - 1)], b = tombs[Math.min(tombs.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); if (l < .5) return [c.x + c.ox * 4.5, c.z + c.oz * 4.5, c.ty]; let nx = dz / l, nz = -dx / l; if (nx * c.ox + nz * c.oz < 0) { nx = -nx; nz = -nz; } return [c.x + nx * 4.5, c.z + nz * 4.5, c.ty]; }); if (P.length === 1) { const c = tombs[0], dx = c.oz * 7, dz = -c.ox * 7; P = [[P[0][0] - dx, P[0][1] - dz, c.ty], P[0], [P[0][0] + dx, P[0][1] + dz, c.ty]]; } if (ri === 0) P = PRE.concat(P); return { P, tombs }; });
  const ribAt = (R, x, z) => { let best = 1e9, r = null; const P = R.P; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez), tr = ((x - a[0]) * ex + (z - a[1]) * ez) / (L * L), t = Math.max(0, Math.min(1, tr)), d = Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t);
      if (d < best) { best = d; r = { d, n: ((x - a[0]) * -ez + (z - a[1]) * ex) / L, ty: a[2] + (b[2] - a[2]) * t, e: i === 0 && tr < 0 ? -tr * L : (i === P.length - 2 && tr > 1 ? (tr - 1) * L : 0) }; } } return r; };
  /* n < 0: the rock side (left of the way east), n > 0: the fields side. The terrace lies between n = -4.5 (the foot of the face, the doors) and n = 3; the face rises 13.5 m in 3.2 m and then 2 m per metre; the lower face falls to the fields in 9 m */
  const scarpH = (x, z, h1) => { if (x < -20 || x > 690 || z < -170 || z > 440) return h1; /* far from the scarp nothing changes (and nothing is worked out) */ let dm = 1e9, sw = 0, sh = 0; const L = [];
    for (const R of RIBS) { const r = ribAt(R, x, z); if (r.d > 170) continue; let hs;
      if (r.n < -4.5) { const u = Math.max(0, -r.n - 4.5 - 3.8); hs = Math.min(h1, r.ty + 13.5 * sm(0, 3.2, u) + 2 * Math.max(0, u - 3.2) + .5 * sm(1.5, 4, u) * Math.sin(x * 1.9 + z * .7) * Math.sin(z * 1.6 - x * .5)); }
      else if (r.n <= 3) hs = r.ty;
      else if (r.n < 12) { const v = (r.n - 3) / 9; hs = FLD + (r.ty - FLD) * (1 - sm(0, 1, v)) + 1.1 * v * (1 - v) * 4 * Math.sin(x * 1.3 - z * 1.1) * Math.sin(z * .9 + x * .6); }
      else hs = FLD + (h1 - FLD) * sm(12, 130, r.n);
      L.push([r.d, h1 + (hs - h1) * (1 - sm(0, 35, r.e))]); dm = Math.min(dm, r.d); }
    if (!L.length) return h1; for (const [d, h] of L) { const w = Math.exp(-(d - dm) / 9); sw += w; sh += w * h; } return sh / sw; };
  const RA2 = [165, 181], RB2 = [245, 261], RLEN = Math.hypot(RB2[0] - RA2[0], RB2[1] - RA2[1]), RW2 = 7;
  const rampT = (x, z) => { const dx = RB2[0] - RA2[0], dz = RB2[1] - RA2[1], t = Math.max(0, Math.min(1, ((x - RA2[0]) * dx + (z - RA2[1]) * dz) / (RLEN * RLEN))); return [t, Math.hypot(x - RA2[0] - dx * t, z - RA2[1] - dz * t)]; };
  const GR = scarpH(RA2[0], RA2[1], yr(RA2[0], RA2[1])), RF = scarpH(RB2[0], RB2[1], yr(RB2[0], RB2[1]));
  const rampH = (x, z, hb) => { const [t, d] = rampT(x, z); if (d >= RW2 + 16) return hb; const lv = GR + (RF - GR) * t - .15 * (d / RW2) ** 2; return lv + (hb - lv) * sm(RW2, RW2 + 16, d); };
  const scarpD = (x, z) => { let m = rampT(x, z)[1]; for (const R of RIBS) m = Math.min(m, ribAt(R, x, z).d); return m; };
  const palePath = (x, z) => { if (x < 150 || x > 520 || z < 0 || z > 275) return false; if (rampT(x, z)[1] < RW2 - .8) return true; for (const R of RIBS) { const r = ribAt(R, x, z); if (r.e === 0 && Math.abs(r.n - .2) < 1.3) return true; } return false; };
  const yM = (x, z) => { let h = yr(x, z), best = 1e9; const h0 = h;
    for (const p of PL) { const dx = x - p.F.x, dz = z - p.F.z, cs = Math.cos(p.F.ry), sn = Math.sin(p.F.ry), u = dx * cs - dz * sn, w = dx * sn + dz * cs, d = Math.hypot(Math.max(0, Math.abs(u) - p.hu), Math.max(0, Math.abs(w) - p.hw)); if (d < p.m && d < best) { best = d; h = p.L + (h0 - p.L) * sm(0, p.m, d); } }
    h = rampH(x, z, scarpH(x, z, h));
    return h; };
  const fx9 = (ax, a, b, s) => { const o = ax.filter((v) => v < a || v > b); for (let v = a; v <= b; v += s) o.push(v); return o.sort((p, q) => p - q); };
  K.rock9 = (x, z) => (scarpD(x, z) < 45 ? [.58, .64, .74] : [1.06, 1.02, .9]); /* the hard grey limestone of the scarp */
  hill9(K, fx9(axis9(X0, X1, -1070, 520, 9, 50), 150, 515, 3), fx9(axis9(Z0, Z1, -720, 480, 8, 30), 5, 270, 3), yM, 6, (x, z) => (palePath(x, z) ? -.8 : sm(18, 52, sd(x, z)) * (in9(BL, x, z) ? .3 : .8)));
  const segD = (P, x, z) => { let m = 1e9; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
  const inF = (F, x, z, hu, hw) => { const dx = x - F.x, dz = z - F.z, cs = Math.cos(F.ry), sn = Math.sin(F.ry), u = dx * cs - dz * sn, w = dx * sn + dz * cs; return Math.abs(u) < hu && Math.abs(w) < hw; };
  const ROAD = [[199, 212], [150, 175], [115, 120], [61, 83], [19, 54]], ROADW = [[19, 54], [-60, 20], [-110, -40]];
  const busy = (x, z, m = 0) => inF(frame9(...TF.p(0, -8), TF.ry), x, z, 42 + m, 40 + m) || inF(frame9(...FO.p(2, -47.5), FO.ry), x, z, 36 + m, 46 + m) || inF(EH, x, z, 28 + m, 26 + m) || Math.hypot(x - AG[0], z - AG[1]) < 36 + m || Math.hypot(x - PG[0], z - PG[1]) < 30 + m || segD(ROAD, x, z) < 7 + m || segD(ROADW, x, z) < 6 + m;
  /* ---- THE THEATRE on the edge of the plateau: seats in a half circle, a stage building as high as the seating, a vaulted passage round the back */
  const rise = 10.4, orc = 8.6;
  cavea9(K, st, { at: TH, y: GT, ry: thR, r0: orc, r1: 23, rows: 25, rise, stairs: 6, walk: [19, 1.7], top: 4.4, rail: 1, floor: st.slab(17, 17) });
  ring9(K, st.wall, TH, 31.6, thR, PI / 2, PI, 14, GT, 5.4, 1.2, 0, 0);
  { const rp = [[28.1, 5.4], [32.2, 5.4], [32.2, 5.9], [28.1, 5.9]], rg = new T.LatheGeometry(rp.map((q) => new T.Vector2(q[0], q[1])), 40, PI / 2, PI), rm = K.mesh(rg, st.lime2, TH[0], GT, TH[1]); rm.rotation.y = thR; }
  for (const a of [PI * 1.14, PI * 1.28, PI * 1.43]) { const q = TF.p(Math.sin(a) * 31.6, Math.cos(a) * 31.6), m = K.mesh(new T.BoxGeometry(2, 3.6, 1.4), st.dark, q[0], GT + 1.8, q[1]); m.rotation.y = thR + a; m.userData.noShadow = 1; }
  { const cl = []; for (let i = 0; i <= 26; i++) { const a = PI / 2 + PI * i / 26, q = TF.p(Math.sin(a) * 25.4, Math.cos(a) * 25.4); cl.push([q[0], GT + rise + .05, q[1], 0]); } many9(K, col9(T, 3.6, .46, 'doric'), st.stucco, cl); ring9(K, st.lime, TH, 25.4, thR, PI / 2, PI, 26, GT + rise + 3.65, .5, .9, 0, 0); }
  scaena9(K, st, { at: TH, y: GT, ry: thR, w: 36, stage: 28, off: 3, deep: 4.5, sh: 1.2, wh: 12, n: 8, tiers: [[4.6, .5], [3.8, .42]], niches: [-9.5, -3.2, 3.2, 9.5], back: 2.6 });
  /* ---- THE AGORA, new: a court of slabs with porticoes of marble columns on its east, north and west sides, shops behind the east one. Its west edge follows the street on A. H. S. Megaw's measured plan of the bishop's precinct
     beside it, its south edge a mapped wall, its east edge the paved path of today, its length the published 65 m of the east portico (research of 26.12.2026, scratchpad kres/kourion_plans): long axis on bearing 334.6, 33 m wide.
     The fountain house and the baths at its north end are NOT built: no measured plan of them was found, and the signs on the site stand 35 m from where the description alone had put them. */
  const cu0 = -14.5, cu1 = 18.5, cw0 = -80, cw1 = -15, ph = 4.7, mk = { mat: st.marble, order: 'corinth', step: .35, wh: 7.6 };
  floor9(K, st.slab(cu1 - cu0, cw1 - cw0), FO.p((cu0 + cu1) / 2, (cw0 + cw1) / 2), cu1 - cu0, cw1 - cw0, GA + .05, FO.ry);
  { const sh = []; for (let i = 0; i < 12; i++) sh.push([-32 + i * 5.45, 2.4, 3.3, 0]);
    stoa9(K, st, FO.p(cu1, cw1), FO.p(cu1, cw0), 15, ph, .5, 4.5, GA, { ...mk, doors: sh });
    stoa9(K, st, FO.p(cu0, cw0), FO.p(cu0, cw1), 15, ph, .5, 4.5, GA, { ...mk, doors: [[-14, 2.4, 3.4, 0], [0, 2.4, 3.4, 0], [14, 2.4, 3.4, 0]] });
    stoa9(K, st, FO.p(cu1, cw0), FO.p(cu0, cw0), 10, ph, .5, 4.5, GA, { ...mk, doors: [[-12, 2.4, 3.6, 0], [0, 3, 4.2, 0], [12, 2.4, 3.6, 0]] }); }
  { const q = FO.p(cu1 + 4.5 + .35 + 2.6, -47.5); tileTown9(K, st, [[q[0], q[1], 65, 5.2, 4.8, FO.ry + PI / 2]], () => GA); const dk = []; for (let i = 0; i < 12; i++) { const p = FO.p(cu1 + 4.5 + .45, -47.5 - (-32 + i * 5.45)); dk.push([p[0], GA + 1.75, p[1], FO.ry, .5, 3.4, 2.4]); } many9(K, new T.BoxGeometry(1, 1, 1), st.dark, dk); }
  for (const [u, w, f] of [[-9, -70, 0], [14, -70, 0], [-9, -50, 270], [14, -34, 90], [0, -22, 0]]) statue9(K, st, FO.p(u, w), GA + .06, f - FO.ry * 180 / PI, 2.1, f === 270);
  /* the fountain house: a front wall with doors to the agora, a roofed room behind it, an open court with a long basin before a back wall with three niches */
  if (K.fount9) { const nl = 45, nw = 15, nh = 9, wl = (a, b, hh, t, d) => wallAB9(K, st.wall, NY.p(...a), NY.p(...b), GA, hh, t, d);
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
  /* (26.12.2026, owner: "what's these walls and doors in the middle of nowhere? are they factual?") The Amathus gate, its ramp, the chamber tombs of the scarp and the wall by the Paphos gate are recorded, but the place of each tomb is not published and the cliff is not yet built as a rock face: they looked like doors standing in open ground. They stay out (K.gate9 is never set) until they can stand at measured places on a real cliff. */
  if (K.gate9) {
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
  }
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
  if (K.gate9) { for (const [u, w, f] of [[3, 40, 180], [-3, 70, 0], [5, 110, 180]]) { const q = GF.p(u, w), ay = ((t) => GG + (RE - GG) * t)(Math.max(0, Math.min(1, (w - 5) / RL))); K.person({ at: q, y: ay + .2, face: f - GF.ry * 180 / PI }); } }
  /* ---- THE ROCK FACE AND THE TOMB DOORS. Along each run of tombs a face of grey limestone stands on the line of the measured marks, from the terrace up to the ground above; its top runs back as a ledge of rock to
     where the hill goes on. Each doorway (1.1 by 1.85 m) is set flush into that face at its mark: a dark opening in a plain frame of the same rock, a sill, a low marker stone beside it; all alike (the excavators
     describe neither frame nor marker). The ground behind the face is the terrace carried on under the rock, so nothing of the slope shows before the doors. */
  { const BX = new T.BoxGeometry(1, 1, 1), frm = [], sil = [], mrk = [], rockM = K.mat('earth', 6, 6, { tile: 6, color: 0xf4efe4, rough: 1, side: T.DoubleSide }), frameM = K.plain(0xcfc8b9, { rough: 1 }), FR = [0, .1, .2, .34, .52, .76, 1], BK = 7.8;
    const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (const R of RIBS) { const tb = R.tombs; if (!tb.length) continue;
      /* the line of the face: through the marks, carried on straight at both ends until the face has died away */
      let line = tb.map((c) => [c.x, c.z]); if (line.length === 1) { const c = tb[0]; line = [[c.x - c.oz * 6, c.z + c.ox * 6], [c.x + c.oz * 6, c.z - c.ox * 6]]; }
      { const a = line[0], b = line[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = line.length, c = line[n - 2], d = line[n - 1], l2 = Math.hypot(d[0] - c[0], d[1] - c[1]); line = [[a[0] - (b[0] - a[0]) / l * 16, a[1] - (b[1] - a[1]) / l * 16], ...line, [d[0] + (d[0] - c[0]) / l2 * 16, d[1] + (d[1] - c[1]) / l2 * 16]]; }
      const smp = []; let sAcc = 0; for (let i = 0; i + 1 < line.length; i++) { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.1)); for (let k = 0; k < n; k++) { const t = k / n; smp.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, s: sAcc + l * t }); } sAcc += l; if (i === line.length - 2) smp.push({ x: b[0], z: b[1], s: sAcc }); }
      const ref = tb[Math.floor(tb.length / 2)];
      smp.forEach((q, i) => { const a = smp[Math.max(0, i - 2)], b = smp[Math.min(smp.length - 1, i + 2)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; let ox = dz / l, oz = -dx / l; let near = ref, dm = 1e9; for (const c of tb) { const d = Math.hypot(c.x - q.x, c.z - q.z); if (d < dm) { dm = d; near = c; } } if (ox * near.ox + oz * near.oz < 0) { ox = -ox; oz = -oz; } q.ox = ox; q.oz = oz; q.dd = dm;
        q.yb = yM(q.x + ox * 1.6, q.z + oz * 1.6); q.yt = yM(q.x - ox * BK, q.z - oz * BK); q.Hf = Math.max(6.5, q.yt - q.yb) * sm(0, 12, q.s) * sm(0, 12, sAcc - q.s); q.ok = q.Hf > .5; });
      const pos = [], uv = [], ix = [], NR = FR.length + 2; let prev = -1;
      smp.forEach((q, i) => { if (!q.ok) { prev = -1; return; } const H = q.Hf + .5, lean = Math.min(.9, H * .07), base = pos.length / 3;
        FR.forEach((f, j) => { const h = H * f, flat = j === 0 || j === FR.length - 1 || (q.dd < 1.7 && h < 3.1), jt = flat ? 0 : (hash(i * .37 + j, j * 1.7 + i) - .5) * .7 * Math.min(1, q.Hf / 5), off = -lean * f * f + jt, y = q.yb - .5 + h; pos.push(q.x + q.ox * off, y, q.z + q.oz * off); uv.push(q.s / 6, y / 6); });
        { const tx = q.x - q.ox * 6.2, tz = q.z - q.oz * 6.2, bx2 = q.x - q.ox * 10.8, bz2 = q.z - q.oz * 10.8; pos.push(tx, Math.max(yM(tx, tz) + .06, q.yb + q.Hf - 1), tz, bx2, yM(bx2, bz2) - .7, bz2); uv.push(q.s / 6, (q.yb + q.Hf + 6) / 6, q.s / 6, (q.yb + q.Hf + 11) / 6); }
        if (prev >= 0) for (let j = 0; j + 1 < NR; j++) { const a = prev + j, b = prev + j + 1, c = base + j, d = base + j + 1; ix.push(a, c, b, b, c, d); }
        prev = base; });
      if (ix.length) { const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g0.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g0.setIndex(ix); const g = g0.toNonIndexed(); g.computeVertexNormals(); K.mesh(g, rockM, 0, 0, 0); }
      for (const c of tb) { /* the doorway at its mark, looking out from the face */
        let q = smp[0], dm = 1e9; for (const p of smp) { const d = Math.hypot(p.x - c.x, p.z - c.z); if (d < dm) { dm = d; q = p; } } const ox = q.ox, oz = q.oz, tx = oz, tz = -ox, ry = Math.atan2(ox, oz), y = yM(c.x + ox * 1.6, c.z + oz * 1.6), at = (a, b) => [c.x + ox * a + tx * b, c.z + oz * a + tz * b];
        let p = at(.05, 0); const dm2 = K.mesh(new T.PlaneGeometry(1.1, 1.85), st.dark, p[0], y + .925, p[1]); dm2.rotation.y = ry; dm2.userData.noShadow = 1;
        p = at(.1, -.66); frm.push([p[0], y + 1, p[1], ry, .22, 2.02, .2]); p = at(.1, .66); frm.push([p[0], y + 1, p[1], ry, .22, 2.02, .2]); p = at(.1, 0); frm.push([p[0], y + 1.98, p[1], ry, 1.66, .26, .2]);
        p = at(.75, 0); sil.push([p[0], y + .04, p[1], ry, 1.7, .08, 1.3]); p = at(1.1, 1.55); mrk.push([p[0], y + .5, p[1], ry, .34, 1, .22]); } }
    many9(K, BX, frameM, frm); many9(K, BX, st.lime, sil); many9(K, BX, st.lime, mrk); }
  { const dx = RB2[0] - RA2[0], dz = RB2[1] - RA2[1], fUp = Math.atan2(-dx, -dz) * 180 / PI, fDn = fUp + 180, at = (t, o) => { const x = RA2[0] + dx * t + (-dz / RLEN) * o, z = RA2[1] + dz * t + (dx / RLEN) * o; return [x, z, yM(x, z) + .03]; };
    for (const [t, o, f, wm] of [[.62, 1.8, fUp, 0], [.38, -2.2, fDn, 1], [.84, -1.6, fUp, 0]]) { const q = at(t, o); K.person({ at: [q[0], q[1]], y: q[2], face: f, woman: !!wm, clip: 'Walk', walk: 1 }); }
    { const q = at(.7, .4); K.animal('donkey', { at: [q[0], q[1]], h: 1.15, y: q[2], face: fUp }); }
    const P0 = RIBS[0].P; for (const [i, k] of [[6, .5], [9, .5]]) { const a = P0[i], b = P0[i + 1], x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k; K.person({ at: [x, z], y: yM(x, z) + .03, face: Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / PI, clip: 'Walk', walk: 1 }); } }
  boat9(K, -520, .05, 340, 1.2, 16, { sail: true, load: true }); boat9(K, -300, .05, 560, 1.9, 14, { sail: 0xd8b98a }); boat9(K, -640, .05, 250, .4, 13, {});
  const free = (x, z) => sd(x, z) > 28 && !in9(BL, x, z) && !tomb9(x, z) && Math.abs(yM(x + 5, z) - yM(x - 5, z)) + Math.abs(yM(x, z + 5) - yM(x, z - 5)) < 7 && segD([AG, [AG[0] + 150, AG[1] + 110]], x, z) > 18 && scarpD(x, z) > 14 && !inF(STF, x, z, 140, 40) && !inF(PF, x, z, 40, 40);
  function tomb9(x, z) { return false; }
  grove9(K, wood9(K, 420, -300, 1500, -700, 1100, yM, (x, z) => free(x, z) && far9(BL, x, z) > 40, ['olive', 'oak', 'bush', 'pine', 'bush']));
  const lab = (q, y, t, d) => [q[0], y, q[1], t, 'note', d];
  return { top: 100, yAt: yM, cut: null, shadowR: 760, shore: 4, landR: 2500, land: (x, z) => sd(x, z) > -6,
    labels: [lab(TF.p(0, -14), GT + 26, 'The theatre: about 3,500 seats', 900), lab(FO.p(3, -48), GA + 12, 'The agora, newly built', 900), lab(NY.p(0, 0), GA + 14, 'The fountain house, 45 m long', 500), lab(STF.p(-20, 0), GS + 12, 'The stadium: 217 m long', 1400),
      lab([205, 222], yM(205, 222) + 10, 'The road up from the fields: a broad ramp', 700), lab(EH.p(0, 0), GE + 12, 'A house of the town', 400), [0, 105, -110, 'Kourion on its bluff, nearly 100 m above the sea', 'note', 2800], lab(TF.p(0, 6), GT + 14, 'The stage wall stands as high as the seats', 300), lab([316, 143], yM(316, 143) + 5, 'Doors of tombs cut into the cliff', 700)],
    note: { film: 'the light and the shadows.', bar: 'Kourion about AD 200, on the outlines of its ruins',
      say: { 'later-kourion 1': 'the theatre as enlarged under Trajan: seating 62 m across, about 3,500 seats, the stage building raised to the height of the seating', 'later-kourion 2': 'the road up to the town: a broad ramp climbs from the fields to the place of the Amathus gate; half way up the cliff beside it, on a terrace, stand the doors of rock-cut tombs, each at its place on the map of the excavation', 'later-kourion 3': 'the agora, built in the late second or early third century: a paved court with colonnades on three sides, shops behind the east one, 65 m long', 'later-kourion 4': 'the stadium, built between AD 138 and 180: inside 217 by 17 m, seven rows of seats, for 6,000 to 7,000 people', 'later-kourion 8': 'the theatre about AD 200: its stage building stood as high as the seating; today only its foundations remain' },
      recorded: 'the bluff: a triangle about 860 m long and 520 m across, nearly 100 m high, cliffs to the south-west, south-east and north-east, a saddle to the north-west, the sea to the south-west (outline of the OpenStreetMap cliff lines, about 25 m); theatre: seating 62 m across, orchestra 17.2 m, 19 rows below and 6 above a walk, a vaulted passage round the back (outer wall 64 m across, inner wall radius 28 m, passage 3.5 to 4 m), about 3,500 seats, stage building as high as the seating, stage front redone in marble in the late 2nd century, on the edge of the plateau, audience looking to bearing 216; agora: porticoes of marble columns on the east (65 m long, 4.5 m deep, shops behind), north and west sides, built in the late 2nd or early 3rd century; earthquake house: 38.4 by 34.5 m, walls on bearing 47, rooms, an upper floor and a stable; the cemetery below the Amathus gate: the 34 red marks (tombs with arched burial niches) of the excavators\' General map of 1997, fitted to OpenStreetMap (about 5 m across and 10 m along the cliff, up to 25 m at the east corner), drawn as 26 doors (marks closer than 4 m are one tomb); the cliff edge of that map; the tombs in a line half way up the scarp, seen as doors and tomb markers from the plain; a chamber tomb about 8.0 by 3.5 m with a doorway and a rock-cut entrance platform on its south side; the ancient road running directly south-east from the Amathus gate down a broad and regular ramp to the fields; no tombs west of the gate; the cist graves of the map are later (4th to 6th century) and are not drawn; the Amathus gate: a stretch of wall about 3 m long and 1.6 m thick was found beside it (not built here: no plan of the gate exists); stadium: inside 217 by 17 m, seven rows of stone seats on a wall of dressed stone 6 m thick on the north, west and south, the curved end to the west, entrances in the middle of the north, south and west sides, a start line of two round posts, built about AD 138 to 180.',
      assumed: 'the cemetery below the Amathus gate: the height of the plateau edge is the scene\'s own (about 58 m); the terrace of the doors is put 13 to 15 m below it in Area B and lower further east (36 to 43 m), the fields at 27.5 m (the heights of the 30 m NASA grid are good to about 5 m only and no measured section of the cliff was found); the rock face stands on the line of the marks: where the hill behind it is high it reaches up to it, where the hill is low it is drawn as rock 6.5 m high; the terrace 7.5 m wide before the doors, the lower face falling in 9 m and the look of the rock are ours; the form of each door (a plain frame, a doorway 1.1 by 1.8 m, a slab before it, a low marker stone) is ours, all doors alike, because the excavators do not describe frame or marker; the doors look away from the cliff edge (the map gives no direction); four marks on the east face of the acropolis are one door; the gate itself is not built: the road passes through a gap in the scarp at its estimated place, good to about 20 m; the ramp is a straight line from there to [245, -260] (text only, good to about 20 m); the path runs along the terrace from the gate to the east (the road points of the map, 2 to 5 m south of the marks); the tombs of the ridge east of Area C stand on ground shaped only round their doors; the three people and the donkey on the ramp and the two on the path are ours; the stage building and the theatre are built to the published diameters; every height (the seating about 10 m, the stage wall 12 m, the columns of the top colonnade and of the stage front), the number of columns, the roofs and the colonnade on top of the seats (the sources say "probably") are ours, as are the three doors of the passage and the missing side passages; the ground under the theatre is level here, the real seats were cut into a slope and the gully lay in front; the agora: its west edge follows the street on A. H. S. Megaw\'s measured plan of the bishop\'s precinct beside it, its south edge a wall mapped on OpenStreetMap, its east edge the paved path of today, its length the published 65 m of the east portico; no plan of the agora itself is published where we could read it, so its width (33 m) and its north end are good to about 10 m only; the fountain house (45 by 15 m) and the public baths at its north end are left out until their plan is found; the earthquake house in its simpler early form: four wings round a court, its real plan of that time is not published; the line of the town wall is not published: only the two stretches that were found are drawn; the Amathus gate (a plain arched passage in the wall) and the Paphos gate; the ramp: its width and slope (the sources say a gentle ramp from the south-east); the number and places of the chamber tombs; the stadium banks (seat depth .86 m and height .42 m, the top walk 3 m wide, no stairs drawn); every house and street of the town (a street grid is not published, the houses fill the plateau round the great buildings only); the shore of that time (the beach of today); trees, ships and people.' }, update() {} };
};
// SALAMIS BUILT AGAIN (first state of 26.12.2026, 15:40: the baths; the churches, the villa and the house with the oil mill follow when their records are read). The same ground and the same outlines as salamisrome.
// After the earthquakes of AD 332 and 342 the gymnasium was rebuilt as public baths: columns of white marble taken from fallen buildings were set up round the court and carried arches of stone; the
// court was paved with cut marble in colours; great half arches were built against the north wall of the north sweating room to prop it.
// CAMPANOPETRA, the church by the sea, on the measured plan: G. Roux, Kinyras (1993), p. 200, fig. 3 (picture 1564 x 2272 px, scale bar 10.65 px per metre; the west front to the east wall of the east court is 152.8 m, published 152.10 m).
// From the plan: the place of every wall, row of columns, round end and room, written as (along, across) = metres east of the west front along bearing 79.5 and metres south of the north outer wall (scratchpad kres/salamis_plans/findings.json, checked on the picture).
// From the description (Roux 1993, p. 198 and p. 202): two storeys of Corinthian colonnades round the atrium with 66 rooms, a round canopy over the fountain, eleven columns a side in the nave, three apses, opus sectile in the narthex and the east court walks. Heights, roofs, the number of columns on the short sides and the doors in the long walls are ours.
// The room of the round marble floor is not marked on the plan: one plain room with an unroofed floor of 9 m is set in the free ground of the east rooms. The stair down to the baths is not built (the ground is level here).
function salamislateChurch9(K, st, G) {
  const T = K.THREE, PI = Math.PI, ry = (90 - 79.5) * PI / 180, F = frame9(-85.8, -69.7, ry), A = (a, c) => F.p(a, c), roofOn = !(typeof window !== 'undefined' && window.SLNOROOF);
  const unit = new T.BoxGeometry(1, 1, 1); unit.translate(0, .5, 0); const bx = [];
  /* a wall between two (along, across) points; doors and windows are given as [distance from the start of the wall, width, height, 1 = round top, sill] */
  const W = (p, q, h, t, doors, wins, mat) => { const a = A(p[0], p[1]), b = A(q[0], q[1]), len = Math.hypot(b[0] - a[0], b[1] - a[1]); return wallAB9(K, mat || st.wall, a, b, G, h, t || .7, (doors || []).map((d) => [d[0] - len / 2, d[1], d[2], d[3]]), (wins || []).map((d) => [d[0] - len / 2, d[1], d[2], d[3], d[4]])); };
  const PW = (p, q, h, t) => { const a = A(p[0], p[1]), b = A(q[0], q[1]); bx.push([(a[0] + b[0]) / 2, G, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), Math.hypot(b[0] - a[0], b[1] - a[1]), h, t || .45]); };
  const wins = (len, step, sill, h) => { const o = [], n = Math.max(1, Math.floor(len / step)); for (let i = 0; i < n; i++) o.push([(i + .5) * len / n, .8, h || 1.3, 1, sill]); return o; };
  const roof = (p, q, depth, y0, y1) => { if (!roofOn) return; const a = A(p[0], p[1]), b = A(q[0], q[1]); slope9(K, st.tile(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(depth, y1 - y0)), a, b, depth, G + y0, G + y1); };
  const flo = (m, a0, c0, a1, c1, y) => floor9(K, m, A((a0 + a1) / 2, (c0 + c1) / 2), a1 - a0, c1 - c0, G + (y || .05), ry);
  const cols = (p, q, n, h, d, y, o) => colonnade9(K, st, A(p[0], p[1]), A(q[0], q[1]), n, h, d, G + y, o || { mat: st.marble, beam: .3 });
  /* ---- the west court: a screen wall and a gate at its west front, a colonnade on the other three sides, walks roofed against the outer walls */
  flo(st.slab(33, 37), 0, 0, 30, 36, .05);
  W([-5, 4.7], [-5, 32], 3.4, .7, [[13.3, 2.6, 3.2, 1]]); W([-5, -.35], [-5, 1.5], 3.4, 1); W([-5, 34.5], [-5, 36.35], 3.4, 1);
  W([0, 4.7], [0, 15.6], 1.1, .5); W([0, 21.2], [0, 32], 1.1, .5); cols([0, 4.7], [0, 4.7], 1, 3.4, .5, .05, { mat: st.marble, beam: 0 }); cols([0, 31.5], [0, 31.5], 1, 3.4, .5, .05, { mat: st.marble, beam: 0 });
  stoa9(K, st, A(0, 5), A(30, 5), 11, 3.6, .4, -5, G, { step: .25, wh: 5.4, mat: st.marble });
  stoa9(K, st, A(0, 31.5), A(30, 31.5), 11, 3.6, .4, 4.5, G, { step: .25, wh: 5.4, mat: st.marble });
  cols([30, 5], [30, 13.7], 4, 3.6, .4, .25); cols([30, 17.3], [30, 31.5], 6, 3.6, .4, .25);
  roof([30, 31.5], [30, 5], 4.7, 4.3, 5.2);
  W([30, 36], [34.7, 36], 5.4, .7); W([34.7, 0], [34.7, 36], 7.4, .7, [[18.4, 2.2, 2.8, 1]]);
  /* ---- the atrium block: rooms of two floors on the west, the atrium with its two-storey porticoes and fountain, ten cells each on the north and the south */
  flo(st.slab(31, 26), 43.3, 4.2, 75.6, 30.2, .05);
  const por = (p, q, n, deep) => { const a = A(p[0], p[1]), b = A(q[0], q[1]), t1 = colonnade9(K, st, a, b, n, 3.6, .4, G + .25, { mat: st.marble, beam: .3 }), t2 = colonnade9(K, st, a, b, n, 2.8, .34, t1, { mat: st.marble, beam: .24 }), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), r = Math.atan2(-dz, dx), rx = Math.sin(r), rz = Math.cos(r);
    floor9(K, st.slab(l, Math.abs(deep)), [(a[0] + b[0]) / 2 + rx * deep / 2, (a[1] + b[1]) / 2 + rz * deep / 2], l, Math.abs(deep), t1 + .03, r); floor9(K, st.slab(l, Math.abs(deep)), [(a[0] + b[0]) / 2 + rx * deep / 2, (a[1] + b[1]) / 2 + rz * deep / 2], l, Math.abs(deep), G + .06, r);
    if (roofOn) slope9(K, st.tile(l, Math.hypot(deep, G + 8.4 - t2)), a, b, deep, t2, G + 8.25, .18, .5); };
  por([47.1, 7], [72.5, 7], 9, -2.8); por([72.5, 27.2], [47.1, 27.2], 9, -2.8); por([47.1, 27.2], [47.1, 7], 7, -2.8); por([72.5, 7], [72.5, 27.2], 7, -2.3);
  W([34.7, -.3], [75.6, -.3], 7.4, .7, [[24, 1.6, 2.8, 1]], wins(40.9, 3.2, 4.6, 1.2)); W([43.5, 4.2], [75.6, 4.2], 8.4, .6, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [1.6 + i * 3.2, 1.3, 2.5, 1]), wins(32, 3.2, 5.4, 1.2));
  W([34.7, 36], [75.6, 36], 7.4, .7, [[24, 1.6, 2.8, 1]], wins(40.9, 3.2, 4.6, 1.2)); W([43.5, 30.2], [75.6, 30.2], 8.4, .6, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [1.6 + i * 3.2, 1.3, 2.5, 1]), wins(32, 3.2, 5.4, 1.2));
  for (let i = 0; i <= 10; i++) { const a = 43.5 + i * 3.2; PW([a, -.3], [a, 4.2], 7.2, .45); PW([a, 30.2], [a, 36], 7.2, .45); }
  roof([34.7, -.3], [75.6, -.3], 4.5, 7.3, 8.3); roof([75.6, 36], [34.7, 36], 5.8, 7.3, 8.3);
  /* west rooms of the block, two floors */
  W([43.5, 4.2], [43.5, 30.2], 8.4, .6, [[10, 1.5, 2.6, 1], [26, 1.5, 2.6, 1]], wins(26, 3.5, 5.6, 1.2)); roof([34.7, 36], [34.7, -.3], 8.8, 7.3, 8.3);
  for (const c of [7.5, 11.7, 15, 20.7, 23.8, 27.7, 31]) PW([34.7, c], [43.5, c], 7.0, .45);
  flo(st.slab(9, 36), 34.7, -.3, 43.5, 36, .05);
  { const c0 = A(59.8, 17.4), cl8 = [], bsn = new T.CylinderGeometry(1.7, 1.8, .55, 8), ca = new T.ConeGeometry(3.3, 1.5, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, q = A(59.8 + Math.cos(a) * 2.35, 17.4 + Math.sin(a) * 2.35); cl8.push([q[0], G + .1, q[1], 0]); }
    many9(K, col9(T, 3.4, .36, 'corinth'), K.plain(0xc9a39a, { rough: .5 }), cl8); K.mesh(bsn, st.marble, c0[0], G + .3, c0[1]); K.mesh(new T.CylinderGeometry(1.4, 1.4, .05, 8), st.water(), c0[0], G + .58, c0[1]); K.mesh(ca, st.tile(8, 3), c0[0], G + 4.35, c0[1]).rotation.y = PI / 8; K.mesh(new T.CylinderGeometry(2.7, 2.7, .3, 8), st.lime, c0[0], G + 3.65, c0[1]); }
  /* ---- the narthex with a round end on each side; the walls of the church; the side corridors */
  flo(st.sectile(6, 31), 75.9, 4.2, 81.2, 29.8, .05);
  W([75.9, 4.2], [75.9, 29.8], 5.6, .7, [[3, 1.4, 2.6, 1], [12.8, 3, 3.6, 1], [22.6, 1.4, 2.6, 1]]); W([81.2, 4.2], [81.2, 29.8], 7.2, .7, [[5.6, 1.6, 2.8, 1], [12.8, 3.4, 4, 1], [20, 1.6, 2.8, 1]], wins(25.6, 4, 5.2, 1.2));
  for (const [c, ay] of [[4.2, PI / 2], [29.8, -PI / 2]]) { apse9(K, st, A(78.55, c), 2.65, 4.6, ry + ay, G, 1, 1.2, 2.6, { wall: st.round(8, 4.6) }); { const q = A(78.55, c), cg = new T.CircleGeometry(2.65, 20); cg.rotateX(-PI / 2); K.mesh(cg, st.sectile(5, 5), q[0], G + .06, q[1]); } }
  roof([75.9, 29.8], [75.9, 4.2], 5.3, 5.5, 7.0);
  /* the church: nave between colonnades at 12.5 and 21.4, eleven columns each, arches and a clerestory above; aisles; side walls at 7.0 and 26.3 */
  flo(st.slab(41, 20), 81.2, 7, 121.8, 26.3, .05);
  let tp = 0; for (const c of [12.5, 21.4]) { tp = arcade9(K, st, A(83, c), A(120, c), 11, 4.4, .46, G + .05, { mat: st.marble, wall: st.wall, over: .5 }) - G; W([81.2, c], [83, c], tp, .6); W([120, c], [121.8, c], tp, .6); W([81.2, c], [121.8, c], 2.4, .6, [], wins(40.6, 3.7, .8, 1.2)).position.y = G + tp; }
  if (roofOn) gable9(K, st, A(101.5, 16.95), 41.2, 9.8, G + tp + 2.4, G + tp + 5, ry, st.lime2);
  roof([81.2, 7], [121.8, 7], 5.5, 6.0, 8.6); roof([121.8, 26.3], [81.2, 26.3], 4.9, 6.0, 8.6);
  W([81.2, 7], [121.8, 7], 6.0, .7, [[10, 1.6, 2.8, 1], [31, 1.6, 2.8, 1]], wins(40.6, 5, 3.4, 1.3)); W([81.2, 26.3], [121.8, 26.3], 6.0, .7, [[10, 1.6, 2.8, 1], [22.6, 1.6, 2.8, 1], [31, 1.6, 2.8, 1]], wins(40.6, 5, 3.4, 1.3));
  flo(st.slab(36, 3.3), 86.8, 3.8, 121.8, 7, .05); flo(st.slab(36, 3.7), 86.8, 26.3, 121.8, 30, .05);
  W([81.2, 3.7], [118.8, 3.7], 4.8, .7, [[9, 1.5, 2.6, 1], [25, 1.5, 2.6, 1]], wins(37.6, 5, 3, 1)); W([118.8, 3.7], [131.5, 3.7], 5.5, .7, [[7, 2, 3, 1]]); W([131.5, 3.7], [152.6, 3.7], 4.8, .7, [[10, 1.5, 2.6, 1]], wins(21.1, 5, 3, 1));
  W([81.2, 29.9], [152.6, 29.9], 4.8, .7, [[12, 1.5, 2.6, 1], [26, 1.5, 2.6, 1], [47, 1.5, 2.6, 1], [63.9, 1.5, 2.6, 1], [68.8, 1.5, 2.6, 1]], wins(71.4, 5, 3, 1));
  roof([86.8, 3.8], [121.8, 3.8], 3.2, 4.7, 6.0); roof([121.8, 29.9], [86.8, 29.9], 3.6, 4.7, 6.0);
  W([86.8, -.3], [86.8, 3.7], 5.8, .7, [[2, 1.2, 2.4, 1]]); W([81.2, -.3], [81.2, 4.2], 5.8, .7); W([75.6, -.3], [86.8, -.3], 5.4, .7); W([81.2, 3.7], [86.8, 3.7], 5.8, .7); roof([81.2, -.3], [86.8, -.3], 4.0, 5.0, 6.0);
  W([86.8, 29.9], [86.8, 36], 5.8, .7, [[3, 1.2, 2.4, 1]]); W([81.2, 29.8], [81.2, 36], 5.8, .7); W([75.6, 36], [86.8, 36], 5.4, .7); roof([86.8, 36], [81.2, 36], 6.1, 5.0, 6.0);
  W([121.8, 3.8], [121.8, 7], 5.2, .7, [[1.6, 1.2, 2.4, 1]]); W([121.8, 26.3], [121.8, 30], 5.2, .7, [[1.8, 1.2, 2.4, 1]]);
  /* the three apses: the middle one 8.9 m across, one for each aisle, and a small one at the end of the south corridor */
  apse9(K, st, A(121.8, 16.95), 4.45, 7.6, ry, G, 2, 1.6, 3.2, { wall: st.round(14, 7.6) }); apse9(K, st, A(121.8, 9.85), 2.45, 5.8, ry, G, 1, 1.2, 2.6, { wall: st.round(8, 5.8) }); apse9(K, st, A(121.8, 23.85), 2.45, 5.8, ry, G, 1, 1.2, 2.6, { wall: st.round(8, 5.8) }); apse9(K, st, A(121.8, 28.15), 1.8, 3.8, ry, G, 0, 0, 0, { wall: st.round(6, 3.8) });
  flo(st.sectile(6, 9), 121.8, 12.5, 126.2, 21.4, .06);
  /* ---- the baptistery and the small rooms on the north side, with a round end on the east */
  W([110.8, -2.3], [118.8, -2.3], 4.6, .7); W([110.8, -2.3], [110.8, 3.7], 4.6, .7); W([115.5, -2.3], [115.5, 3.7], 4.6, .5, [[3, 1.1, 2.2, 1]]); W([118.8, -2.3], [118.8, 3.7], 4.6, .6, [[3, 1.1, 2.2, 1]]);
  W([118.8, -2.3], [131.5, -2.3], 5.6, .7); W([122.1, -2.3], [122.1, 3.7], 5.2, .5, [[3, 1.2, 2.4, 1]]);
  apse9(K, st, A(131.5, .7), 2.6, 4.6, ry, G, 0, 0, 0, { wall: st.round(8, 4.6) }); flo(st.sectile(14, 7), 118.8, -2.3, 131.5, 3.7, .05); flo(st.slab(8, 6), 110.8, -2.3, 118.8, 3.7, .05);
  for (const [a0, a1] of [[136.3, 142.7], [142.7, 147.9]]) { W([a0, 0], [a1, 0], 4.2, .6); W([a1, 0], [a1, 3.7], 4.2, .5, [[1.4, 1, 2.2, 0]]); }
  W([136.3, 0], [136.3, 3.7], 4.2, .6);
  if (roofOn) { for (const [a0, a1] of [[136.3, 142.7], [142.7, 147.9]]) slope9(K, st.tile(a1 - a0, 4), A(a0, 0), A(a1, 0), 3.8, G + 4.1, G + 4.9); slope9(K, st.tile(8, 6), A(110.8, -2.3), A(118.8, -2.3), 6, G + 4.55, G + 4.9); gable9(K, st, A(125.2, .7), 12.8, 6.4, G + 5.5, G + 7.4, ry, st.lime2); }
  /* ---- the east court: walks of columns on the north, south and east sides, a shrine against the east walk */
  flo(st.sectile(30, 26), 121.8, 3.7, 152.6, 29.9, .05);
  stoa9(K, st, A(125.8, 7.3), A(147.7, 7.3), 8, 3.6, .38, -3.6, G, { step: .25, wh: 5.0, mat: st.marble, wall: false, floor: false }); stoa9(K, st, A(125.8, 26.1), A(147.7, 26.1), 8, 3.6, .38, 3.8, G, { step: .25, wh: 5.0, mat: st.marble, wall: false, floor: false });
  cols([147.7, 7.3], [147.7, 10.4], 2, 3.6, .38, .25); cols([147.7, 22.4], [147.7, 26.1], 2, 3.6, .38, .25); roof([147.7, 26.1], [147.7, 7.3], 4.9, 4.3, 5.1);
  W([147.7 + .5, 13.1], [147.7 + .5, 20.9], 3.4, .6); W([143.6, 13.1], [145.4, 13.1], 3.2, .5); W([143.6, 20.9], [145.4, 20.9], 3.2, .5); cols([143.6, 13.1], [143.6, 20.9], 2, 3.2, .36, .05); flo(st.slab(5, 8), 143.6, 13.1, 148.2, 20.9, .06);
  W([152.6, 3.7], [152.6, 29.9], 5.1, .8, [[10.1, 1.6, 2.6, 1], [12.9, 2.2, 3, 1], [20, 1.6, 2.6, 1]]);
  /* ---- the rooms east of the east court: south rooms, two rooms on the east side, the dashed room, the room at the north-east end, and the plain room with the round floor */
  for (const [a0, a1] of [[140.8, 146], [146, 152.6]]) { W([a0, 35], [a1, 35], 4.4, .7); W([a1, 29.9], [a1, 35], 4.4, .6, [[2.5, 1.1, 2.2, 1]]); }
  W([140.8, 29.9], [140.8, 35], 4.4, .7); W([152.6, 35], [158.5, 35], 4.4, .7); W([158.5, 29.9], [158.5, 35], 4.4, .7); W([152.6, 29.9], [158.5, 29.9], 4.4, .7, [[2.4, 1.2, 2.3, 1]]);
  W([152.6, 20], [157.6, 20], 4.4, .7, [[2.5, 1.2, 2.3, 1]]); W([157.6, 20], [157.6, 28], 4.4, .7); W([157.6, 28], [152.6, 28], 4.4, .7);
  W([156.9, 4.2], [164.4, 4.2], 3.6, .6); W([164.4, 4.2], [164.4, 13.6], 3.6, .6); W([164.4, 13.6], [156.9, 13.6], 3.6, .6, [[3.6, 1.2, 2.3, 1]]); W([156.9, 13.6], [156.9, 4.2], 3.6, .6);
  W([168.4, .3], [174, .3], 4.2, .7); W([174, .3], [174, 8.9], 4.2, .7); W([174, 8.9], [168.4, 8.9], 4.2, .7, [[3, 1.2, 2.3, 1]]);
  W([160.5, 17], [171.5, 17], 4.4, .7, [[5.5, 1.4, 2.6, 1]]); W([171.5, 17], [171.5, 28], 4.4, .7); W([171.5, 28], [160.5, 28], 4.4, .7); W([160.5, 28], [160.5, 17], 4.4, .7, [[5.5, 1.6, 2.6, 1]]);
  flo(st.slab(10, 10), 160.5, 17, 171.5, 28, .04);
  if (roofOn) for (const [a0, c0, a1, c1, h] of [[141.15, 30.25, 158.15, 34.65, 4.4], [152.95, 20.35, 157.25, 27.65, 4.4], [157.2, 4.5, 164.1, 13.3, 3.6], [168.4, .65, 173.65, 8.55, 4.2]]) flo(K.plain(0xb3623e, { rough: .9 }), a0, c0, a1, c1, h - .15); /* flat roofs inside the wall heads; the room of the round floor is left open so that the floor is seen */
  { const q = A(166, 22.5), fg = new T.CircleGeometry(4.5, 40); fg.rotateX(-PI / 2); K.mesh(fg, st.sectile(9, 9), q[0], G + .08, q[1]); }
  many9(K, unit, st.lime, bx);
  const mid = A(76.4, 18.4);
  return { CP: frame9(mid[0], mid[1], ry), people: [[...A(14, 11), 0, 0], [...A(15, 25), 90, 1], [...A(52, 17.4), 200, 0], [...A(138, 16), 100, 1]] };
}
// THE RICH HOUSE ("Huilerie") of Salamis, wall by wall from the measured plan: G. Roux, Kinyras (1993), p. 196, fig. 1, state I of the 5th century (scale bar: 31.0 px per metre, north up, long axis on bearing 78.7).
// The thick black walls of the plan picture were traced by a program into the house's own frame (scratchpad hplan/planmask.py, rects.py: u along the long axis, w to the right of it, 0.2 m a cell) and are
// written here as measured: every wall, pier and door gap stands where the plan has it (to about 0.3 m inside the house; the house as a whole to about 8 m on the ground: its mapped outline is larger).
// From the plan: the wing in the north-west, two rooms on the west, the court with its piers and its corridors on the north, west and east, the room at the head of the east corridor, the great hall with its
// round end (inside radius 3.5 m), the paved hall across the south with its piers, four service rooms with a door each to the south, the rooms south of the great hall (a middle room, the long east room, the
// small room that stands out to the east, the stair), the yard with its basin and the wall on the south, a stretch of the wall of the court on the north.
// From the description (Roux 1993, p. 198; BCH 1973, p. 682): "toute la partie centrale portait un étage": two floors over the west rooms and over the corridors round the court. Ours: every height, the roofs,
// the windows, the look of the oil mill (its place in the round end after BCH 97 (1973), p. 683, fig. 116).
function salamislateHouse9(K, st, G) {
  const T = K.THREE, PI = Math.PI, ry = (90 - 78.7) * PI / 180, HU = frame9(-217.8, -224.9, ry), P = (u, w) => HU.p(u, w), hallRoof = new T.Group(), mill = new T.Group(); K.add(hallRoof); K.add(mill);
  const roofOn = !(typeof window !== 'undefined' && window.SLNOROOF), H2 = 7.4, HI = 6.6, H1 = 4.4, HG = 7.2, HS = 3.4, HB = 2.3, HE = 4.2, WM = st.wall;
  /* a wall along u at w, or along w at u; doors and windows are given by their place in the frame's own measure */
  const Wu = (w, u0, u1, h, t = .7, doors = [], wins = [], y = 0) => { const c = (u0 + u1) / 2; return wallAB9(K, WM, P(u0, w), P(u1, w), G + y, h, t, doors.map((d) => [d[0] - c, d[1], d[2], d[3]]), wins.map((d) => [d[0] - c, d[1], d[2], d[3], d[4]])); };
  const Ww = (u, w0, w1, h, t = .7, doors = [], wins = [], y = 0) => { const c = (w0 + w1) / 2; return wallAB9(K, WM, P(u, w0), P(u, w1), G + y, h, t, doors.map((d) => [d[0] - c, d[1], d[2], d[3]]), wins.map((d) => [d[0] - c, d[1], d[2], d[3], d[4]])); };
  const pier = (u, w, h, s = .7, y = 0) => { const q = P(u, w), m = K.mesh(new T.BoxGeometry(s, h, s), st.lime, q[0], G + y + h / 2, q[1]); m.rotation.y = ry; return m; };
  const bx = (u0, u1, w0, w1, y0, y1, m) => { const q = P((u0 + u1) / 2, (w0 + w1) / 2), e = K.mesh(new T.BoxGeometry(u1 - u0, y1 - y0, w1 - w0), m, q[0], G + (y0 + y1) / 2, q[1]); e.rotation.y = ry; return e; };
  const fl = (m, u0, w0, u1, w1, y = .05) => floor9(K, m, P((u0 + u1) / 2, (w0 + w1) / 2), u1 - u0, w1 - w0, G + y, ry);
  const shed = (a, b, depth, y0, y1) => (roofOn ? slope9(K, st.tile(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(depth, y1 - y0)), P(a[0], a[1]), P(b[0], b[1]), depth, G + y0, G + y1) : null);
  const W1 = (u, s) => [u, .8, 1.3, 1, s], D = (u, w = 1.1, h = 2.4) => [u, w, h, 1];
  // ---- the ground: one paving of stone slabs under the whole house, as the plan draws it; the corridors of the court with their patterned floors a little above it; sand in the yards
  fl(st.slab(33, 20), -17.85, -8.65, 14.85, 11.85, .05); fl(st.slab(21, 5), -16.65, -13.95, 4.1, -8.65, .05); fl(st.slab(11, 3), 4.1, -11.9, 14.85, -8.65, .05); fl(st.slab(1, 9), 14.85, -11.9, 15.5, -2.6, .05); fl(st.slab(12, 2), 2.6, 11.85, 14.85, 13.65, .05); fl(st.slab(7, 9), 14.85, 2.95, 17.85, 6.45, .05);
  { const q = P(15.5, -7.25), g = new T.CircleGeometry(3.9, 28, -PI / 2, PI); g.rotateX(-PI / 2); const m = K.mesh(g, st.slab(8, 8), q[0], G + .05, q[1]); m.rotation.y = ry; } /* the floor of the round end */
  for (const [u0, w0, u1, w1] of [[-10.15, -7.95, .55, -6.45], [-10.15, -6.45, -8.25, -1.45], [1.25, -13.25, 4.15, 5.9]]) bx(u0, u1, w0, w1, .05, .11, st.sectile(u1 - u0, w1 - w0));
  // ---- the wing in the north-west and the two rooms on the west; the west rooms and the corridors round the court carry an upper floor
  Wu(-12.5, -16.65, -12.25, H1, .7, [], [W1(-14.4, 2.6)]); Ww(-16.3, -12.5, -8.3, H1, .7, [], [W1(-10.4, 2.6)]); Ww(-12.6, -12.5, -8.3, H1);
  Wu(-8.3, -17.85, .9, H2, .7, [D(-14.8, 1.2, 2.5), D(-2.65, 1.4, 2.6)], [W1(-12, 5), W1(-9, 5), W1(-6, 5), W1(-.6, 5)]); Wu(-8.3, .9, 4.5, H2 - 3.4, .7, [], [], 3.4);
  Ww(-17.5, -8.65, -.75, H2, .7, [D(-2.7, 1.8, 2.8)], [W1(-6.4, 5), W1(-4.9, 1.9), W1(-6.9, 1.9)]); Ww(-17.5, -.75, 6.55, H1 + .2, .7, [], [W1(1.2, 2.6), W1(4.2, 2.6)]); Ww(-17.5, 6.55, 11.85, HS, .7, [], [W1(9.2, 2)]);
  Wu(-4.5, -17.15, -10.5, H2, .6, [D(-15.2, 1), D(-11.9, 1)]); Wu(-1.1, -17.85, -9.6, H2, .7, [D(-15.6, 1.6, 2.6), D(-12.1, 1)], [W1(-14, 5), W1(-11.4, 5)]);
  Ww(-10.5, -8.3, -.75, H2, .6, [D(-6.1, 1), D(-2.8, 1.6, 2.6)], [W1(-6.4, 5), W1(-3.2, 5)]);
  // ---- the court: piers where the plan has them; over them the walls of the upper corridors with their windows
  for (const [u, w] of [[-7.9, -6.1], [-4.8, -6.1], [-2, -6.1], [.9, -6.1], [.9, -9.2], [-7.9, -1.4], [1.3, 1.5]]) pier(u, w, 3.4);
  for (const [u, w] of [[-7.75, 1.5], [-5.75, 1.5], [-4.5, 1.5], [-1.5, 1.5], [-7.75, 3.6], [-1.5, 3.6]]) pier(u, w, H1);
  Wu(-6.1, -8.25, 1.25, HI - 3.4, .5, [], [[-6.3, 1.1, 1.7, 1, .9], [-3.4, 1.1, 1.7, 1, .9], [-.55, 1.1, 1.7, 1, .9]], 3.4);
  Ww(-7.9, -6.35, -.75, HI - 3.4, .5, [], [[-4.4, 1.1, 1.7, 1, .9], [-2.4, 1.1, 1.7, 1, .9]], 3.4); Wu(-.9, -10.5, -7.65, H2 - 3.4, .5, [], [], 3.4);
  Ww(.9, -6.35, 1.5, HI - 3.4, .5, [], [[-4.4, 1.1, 1.7, 1, .9], [-1.2, 1.1, 1.7, 1, .9]], 3.4); Wu(1.3, .65, 4.5, H2 - 3.4, .5, [], [], 3.4); Ww(4.5, -2.6, 1.55, H2 - HE, .7, [], [], HE);
  // ---- the room at the head of the east corridor, and the corridor's north bay
  Ww(-1.6, -13.6, -8.3, H1); Wu(-13.3, -1.95, .7, H1, .7, [], [W1(-.6, 2.6)]); Ww(.7, -13.6, -8.3, H1, .6, [D(-10.4, 1)]); Wu(-13.6, .7, 4.5, H1, .7, [], [W1(2.6, 2.6)]);
  // ---- THE GREAT HALL: 8.5 m across its walls, a door 2.2 m wide from the corridor, its round end to the east
  Wu(-11.5, 4.1, 15.5, HG, .8, [], [[7, .9, 1.5, 1, 4.2], [10, .9, 1.5, 1, 4.2], [13, .9, 1.5, 1, 4.2]]); Wu(-3, 4.1, 15.5, HG, .8, [], [[7, .9, 1.5, 1, 4.2], [10, .9, 1.5, 1, 4.2], [13, .9, 1.5, 1, 4.2]]);
  Ww(4.5, -13.95, -2.6, HG, .8, [D(-7.3, 2.2, 3.6)]); ring9(K, WM, P(15.5, -7.25), 4.25, ry, 0, PI, 14, G, HG, .8, 0, 0);
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const c = P(6.2 + i * 2.1, -7.25 + q * 3.82), pm = K.mesh(new T.BoxGeometry(.5, 4.6, .14), st.stucco, c[0], G + 2.3, c[1]); pm.rotation.y = ry; } /* the pilasters of white plaster along its walls */
  { const tm = st.tile(12, 5), add = (m) => { hallRoof.add(m); return m; }, c = P(9.8, -7.25), sl = Math.hypot(4.65, 2.2);
    if (roofOn) { for (const q of [-1, 1]) { const e = P(9.8, -7.25 + q * 2.325), m = new T.Mesh(new T.BoxGeometry(12.2, .18, sl + .5), tm); m.position.set(e[0], G + HG + 1.1 + .09, e[1]); m.rotation.order = 'YXZ'; m.rotation.y = ry; m.rotation.x = q * Math.atan2(2.2, 4.65); add(m); }
      const s = new T.Shape(); s.moveTo(-4.65, 0); s.lineTo(4.65, 0); s.lineTo(0, 2.2); s.closePath(); for (const [u, k] of [[4.1, -1], [15.5, 1]]) { const e = P(u, -7.25), m = new T.Mesh(new T.ShapeGeometry(s), st.lime2); m.position.set(e[0], G + HG, e[1]); m.rotation.y = ry + k * PI / 2; add(m); }
      const dg = new T.SphereGeometry(4.65, 28, 10, 0, PI, 0, PI / 2); dg.rotateY(PI / 2); dg.scale(1, .44, 1); const e = P(15.5, -7.25), dm = new T.Mesh(dg, st.mortar); dm.position.set(e[0], G + HG, e[1]); dm.rotation.y = ry; add(dm); }
    void c; }
  // ---- the rooms south of the great hall: the room along its wall, the middle room, the long east room, the small room that stands out to the east, the stair and the closets beside it
  Ww(14.5, -2.6, 13.65, HE, .7, [D(4.7, .9, 2.2), D(7.2, .9, 2.2)], [W1(-.6, 2.6), W1(10.6, 2.6)]); Wu(3.3, 14.5, 17.85, 3.4, .6); Ww(17.5, 3.3, 6.1, 3.4, .6, [], [W1(4.7, 2)]); Wu(6.1, 14.5, 17.85, 3.4, .6);
  Wu(13.3, 8.35, 14.85, HE, .7, [D(11.9, 1)]);
  Ww(4.9, -2.6, 5.95, HE, .7, [D(-.9, 1), D(2.3, 1)]); Wu(.8, 4.9, 10.7, HE, .6, [D(6.3, 1), D(9.6, .8, 2.2)]); Wu(5, 4.9, 11, HE, .6); Ww(10.7, .5, 11, HE, .6, [D(2.7, .7, 2.2), D(5.8, 1.1), D(8, .8, 2.2)]);
  Ww(5.2, 6.6, 9.6, HE, .7); Wu(7.1, 5.2, 9, HE, .6); Ww(6.8, 7.1, 9.4, HE, .5); Wu(9.3, 5.2, 7.4, HE, .6); Ww(8.7, 7.1, 12.4, HE, .6); Wu(12.1, 8.7, 10.7, HE, .6);
  { const q = P(5.95, 8.3); K.mesh(new T.CylinderGeometry(.62, .62, HE - .2, 14), st.lime, q[0], G + (HE - .2) / 2, q[1]); } /* the newel of the winding stair */
  // ---- the paved hall across the south with its piers, and the four service rooms, each with a door to the south
  Wu(6.2, -17.85, 2.6, H1 + .2, .7, [D(-11.9, 1), D(-8.9, 1.4, 2.6), D(-4.8, 1.2), D(.9, 1)]); bx(-8.1, 1.65, 1.25, 1.75, H1, H1 + .9, st.lime);
  Ww(-10.5, 6.2, 11.85, HS, .6, [D(7.3, 1.1, 2.2)]); Ww(-6.6, 6.2, 11.85, HS, .7); Ww(-2.8, 6.2, 11.85, HS, .7); Ww(2, 5.9, 11.85, HS + .6, 1.2);
  Wu(11.5, -17.85, 2.6, HS, .7, [D(-14, 1.2, 2.3), D(-8.6, 1.2, 2.3), D(-4.6, 1.2, 2.3), D(-.2, 1.2, 2.3)]);
  // ---- the yard on the south with its basin and its wall; a stretch of the wall of the court on the north
  Wu(15.9, -5.4, 10.4, HB, .6); Ww(10.1, 13.65, 15.9, HB, .6); wallAB9(K, WM, P(-13.2, -18.3), P(14.6, -21.3), G, HB, .6); wallAB9(K, WM, P(14.6, -21.3), P(14.7, -12.2), G, HB, .6);
  { const q = P(4, 14.9), b = K.mesh(new T.BoxGeometry(2.4, .5, 1.9), st.lime, q[0], G + .25, q[1]); b.rotation.y = ry; const wt = K.mesh(new T.BoxGeometry(1.9, .05, 1.4), st.water(), q[0], G + .52, q[1]); wt.rotation.y = ry; wt.userData.noShadow = 1; }
  // ---- roofs of tile: two slopes over the west rooms; one slope over each corridor of the court, falling towards it; one slope over each lower range
  if (roofOn) { gable9(K, st, P(-14, -4.7), 7.9, 8.1, G + H2, G + H2 + 1.6, ry, st.lime2);
    shed([.55, -5.85], [-10.4, -5.85], 2.75, HI, H2 + .1); shed([-7.65, -5.85], [-7.65, -.75], 2.9, HI, H2 + .1); shed([.65, 1.4], [.65, -8.3], 4.05, HI, H2 + .15);
    shed([-16.65, -12.85], [-12.25, -12.85], 4.5, H1, H1 + 1.3); shed([-1.95, -13.95], [4.9, -13.95], 5.6, H1, H1 + 1.4);
    shed([-8.2, 6.55], [-17.85, 6.55], 7.3, H1 + .2, H1 + 1.7); shed([1.65, 6.55], [-8.2, 6.55], 5.3, H1 + .2, H1 + 1.3);
    shed([2.6, 11.85], [-17.85, 11.85], 5.3, HS, HS + .9); shed([4.6, 11.85], [2.6, 11.85], 6, HS + .4, HS + 1.1); shed([1.6, 5.9], [1.6, 1.75], 3.3, HS + .2, HE);
    gable9(K, st, P(9.7, 5.5), 16.3, 10.3, G + HE, G + HE + 1.9, ry - PI / 2, st.lime2); shed([17.85, 2.95], [17.85, 6.45], 3.35, 3.4, HE - .1); }
  // ---- the oil mill set up in the round end after the ruin of the town (shown from the last sentence on): a round basin with its upright stone, three small round fittings, the bed of the press with its beam and weight
  { const add = (g, m, u, w, y, r2 = 0, rz = 0) => { const q = P(u, w), e = new T.Mesh(g, m); e.position.set(q[0], G + y, q[1]); e.rotation.set(0, ry + r2, rz); mill.add(e); return e; }, sn = st.lime, wd = st.wood, hol = K.plain(0x6a5642, { rough: 1 });
    add(new T.CylinderGeometry(.82, .9, .6, 24), sn, 17.4, -7.25, .38); add(new T.CylinderGeometry(.62, .62, .1, 24), hol, 17.4, -7.25, .66); add(new T.CylinderGeometry(.5, .5, .3, 20), st.granite, 17.55, -7.25, 1.02, 0, PI / 2); add(new T.BoxGeometry(.12, 1.5, .12), wd, 17.4, -7.25, 1.2); add(new T.BoxGeometry(1.5, .1, .1), wd, 17.4, -7.25, 1.08);
    for (const [u, w] of [[15.6, -9.3], [14.7, -7.7], [15.4, -5.6]]) add(new T.CylinderGeometry(.36, .4, .34, 18), sn, u, w, .25);
    add(new T.BoxGeometry(1.5, .32, 1.5), sn, 12.4, -6.1, .24); add(new T.CylinderGeometry(.48, .48, .06, 20), hol, 12.4, -6.1, .43); add(new T.BoxGeometry(4.4, .22, .22), wd, 10.7, -6.1, .9); add(new T.CylinderGeometry(.32, .36, .5, 14), sn, 8.7, -6.1, .33);
    const jar = lathe9(T, [[0, 0], [.2, 0], [.42, .3], [.5, .7], [.38, 1.05], [.24, 1.2], [.3, 1.3], [.22, 1.3], [.18, 1.18], [0, 1.1]], 20, 24); for (const [u, w] of [[6.2, -10.4], [7.4, -10.5], [6.4, -4.1]]) add(jar, K.plain(0xb7764f, { rough: .9 }), u, w, .08);
    mill.visible = false; }
  return { HU, hallRoof, mill, people: [[...P(-4.2, -3.2), 30, 0], [...P(-2, -4.4), 200, 1], [...P(-12, 3.4), 100, 0], [...P(3, 13.6), 20, 1]] };
}
SCENES.salamislate = function (K) {
  const T = K.THREE, st = stone9(K), G = 2.45, PI = Math.PI;
  const SX = [[-1500, -330], [-1100, -260], [-448, -81], [-136, 107], [-80, 140], [-17, 178], [2, 186], [52, 206], [136, 233], [227, 276], [324, 345], [600, 310], [903, 237], [1500, 150]], shore = (z) => line9(SX, z) + 20;
  const alt = (x, z) => { const d = shore(z) - x; return d < -50 ? -13 : -13 * (1 - sm(-44, 0, d)) + .3 + 2.6 * sm(0, 30, d); };
  const X0 = -1560, X1 = 820, Z0 = -1560, Z1 = 820, y9 = (x, z) => { const e = Math.min(x - X0, X1 - x, z - Z0, Z1 - z), a9 = alt(x, z) - .45; return (a9 > 0 ? a9 * sm(0, 130, e) : a9) - 1.2 * (1 - sm(0, 50, e)); }, dry = (x, z) => alt(x, z) > 2.6;
  const GY = frame9(-333, -911, -.34), TH = [-391, -746], thR = PI * 1.25, TF = frame9(TH[0], TH[1], thR), FO = frame9(-678, 46, .227);
  hill9(K, axis9(X0, X1, -980, 330, 10, 38), axis9(Z0, Z1, -1100, 440, 10, 38), y9, 5, (x, z) => .7 * sm(20, 70, shore(z) - x));
  // ---- THE BATHS (the former gymnasium) as rebuilt, on the outline of their ruin (salamisGym9)
  const GM = salamisGym9(K, st, GY, G, 1), P = GM.P, cx = GM.cx, cz = GM.cz, ex = GM.ex, cl = 38, hx = 30;
  // ---- the street from the baths to the theatre: 4.5 m wide, columns of marble and stone on both sides, taken from the stage wall of the theatre
  { const a = P(GM.px, GM.zS + 12), b = [TH[0] + 34, TH[1] - 44], dx = b[0] - a[0], dz = b[1] - a[1], ln = Math.hypot(dx, dz), nx = -dz / ln * 2.7, nz = dx / ln * 2.7; floor9(K, st.slab(4.5, ln), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 4.5, ln, G + .05, Math.atan2(dx, dz));
    colonnade9(K, st, [a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], Math.round(ln / 3.4), 4.6, .52, G + .05, { mat: st.marble, beam: .5 }); colonnade9(K, st, [a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], Math.round(ln / 3.4), 4.6, .52, G + .05, { mat: st.marble, beam: .5 }); }
  // ---- the theatre, left in ruins after the earthquakes and used as a quarry: its lower rows, a small stage for mimes, the stumps of its outer wall, a bank of earth where the upper rows stood
  cavea9(K, st, { at: TH, y: G, ry: thR, r0: 13.75, r1: 25, rows: 18, rise: 7.2, stairs: 10, top: 1.2, rail: .6 });
  { const rp = [[49.6, -.3], [49, 3.2], [40, 4.6], [30, 6.2], [27.2, 7.6], [27.2, -.3]], rg = new T.LatheGeometry(rp.map((q) => new T.Vector2(q[0], q[1])), 40, PI / 2, PI), rm = K.mesh(rg, K.mat('earth', 60, 20, { tile: 7, color: 0xe2d3b0, normal: false }), TH[0], G, TH[1]); rm.rotation.y = thR; rm.material.side = T.DoubleSide;
    ring9(K, st.wall, TH, 51.7, thR, PI / 2, PI, 16, G, 3.6, 2.5, 4.4, 2.9); const q = TF.p(0, 5.4), sb = K.mesh(new T.BoxGeometry(15, 2.05, 4.4), st.ash(15, 2), q[0], G + 1, q[1]); sb.rotation.y = thR; }
  // ---- THE CHURCH OF SAINT EPIPHANIUS (OpenStreetMap way: 96.9 by 45.8 m with its porch and court on the west, long side at bearing 71.6): built with seven aisles, the saint's tomb at its east end
  const EP = frame9(-550.1, -201.3, .3215); basilica9(K, st, { at: EP.p(18.2, 0), ry: EP.ry, l: 58, w: 42, wn: 13, hn: 15.5, ha: 7, y: G, porch: 6, court: 30 });
  // ---- THE CHURCH BY THE SEA (Campanopetra) on the measured plan of Roux 1993, p. 200 fig. 3 (salamislateChurch9)
  const { CP, people: CPpeople } = salamislateChurch9(K, st, G);
  // ---- THE RICH HOUSE near the shore (the "building with the oil mill") on the measured plan of Roux 1993, p. 196 fig. 1 (salamislateHouse9); the oil mill in the round end of the great hall shows from step 8
  const { HU, hallRoof, mill, people: HUpeople } = salamislateHouse9(K, st, G);
  // ---- THE HOUSE WITH THE MOSAIC south of the theatre (OpenStreetMap way: 22.6 by 11.2 m): two sweating rooms and a half-round room paved with a mosaic of animals in round frames
  /* NOT BUILT since 26.12.2026, 20:05: no plan of its rooms is published; the arrangement was ours and the half-round room stood without a roof so that its floor could be seen */
  if (K.mos9) { const VI = frame9(-433.6, -442.8, 0), V = (u, w) => VI.p(u, w), c = V(0, -5.4), cvs = document.createElement('canvas'); cvs.width = cvs.height = 512; const g2 = cvs.getContext('2d'); g2.fillStyle = '#ece6d6'; g2.fillRect(0, 0, 512, 512); g2.strokeStyle = '#7a4a3a'; g2.lineWidth = 5;
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = 64 + k * 128, y = 64 + r * 128; g2.beginPath(); g2.arc(x, y, 50, 0, TAU); g2.stroke(); g2.fillStyle = ['#5c4a3c', '#8a5a3c', '#44566a', '#6a5a2c'][(r + k) % 4]; g2.beginPath(); g2.ellipse(x, y + 6, 26, 14, 0, 0, TAU); g2.fill(); g2.beginPath(); g2.arc(x + 26, y - 8, 9, 0, TAU); g2.fill(); g2.fillRect(x - 16, y + 14, 5, 20); g2.fillRect(x + 10, y + 14, 5, 20); g2.fillStyle = '#b9853a'; g2.fillRect(x - 62, y - 62, 10, 10); }
    const mt = new T.CanvasTexture(cvs); mt.colorSpace = T.SRGBColorSpace; const mg = new T.CircleGeometry(4.4, 30, 0, PI); mg.rotateX(-PI / 2); const mm = K.mesh(mg, K.formed(new T.MeshStandardMaterial({ map: mt, roughness: .7 })), c[0], G + .07, c[1]); mm.rotation.y = 0; ring9(K, st.wall, c, 4.9, 0, PI / 2, PI, 9, G, 3.2, .7, 0, 0); /* the round wall closes the room on the north; it is open to the rooms on the south */
    vault9(K, st, V(-2.7, -2.6), 5, 5, 3, 0, G, { t: .6, doorsB: [[0, 1.2, 2.2, 1]] }); vault9(K, st, V(2.7, -2.6), 5, 5, 3, 0, G, { t: .6, doorsA: [[0, 1.2, 2.2, 1]] });
    wallAB9(K, st.wall, V(-5.6, .2), V(-5.6, 11.3), G, 4, .7); wallAB9(K, st.wall, V(-5.6, 11.3), V(5.6, 11.3), G, 4, .7, [[0, 1.6, 2.8, 1]]); wallAB9(K, st.wall, V(5.6, 11.3), V(5.6, .2), G, 4, .7); gable9(K, st, V(0, 5.8), 11.2, 12.2, G + 4, G + 6.2, PI / 2, st.lime2); }
  // ---- the reservoir at the head of the old forum, still in use; the temple of Zeus without its columns, a small church in its room; the old forum with what columns still stand
  { const L = 217, rc = FO.p(0, -L / 2 - 14.5), RF = frame9(rc[0], rc[1], FO.ry), RL = 59.1, RW = 21.6, rh = 5.6; wallAB9(K, st.wall, RF.p(-RL / 2, -RW / 2), RF.p(RL / 2, -RW / 2), G, rh, 2.4); wallAB9(K, st.wall, RF.p(RL / 2, RW / 2), RF.p(-RL / 2, RW / 2), G, rh, 2.4); wallAB9(K, st.wall, RF.p(RL / 2, -RW / 2), RF.p(RL / 2, RW / 2), G, rh, 3); wallAB9(K, st.wall, RF.p(-RL / 2, RW / 2), RF.p(-RL / 2, -RW / 2), G, rh, 2.4);
    for (let i = 0; i < 4; i++) { const g = new T.CylinderGeometry(RW / 8 + .25, RW / 8 + .25, RL + 1, 18, 1, false, 0, PI); g.rotateZ(PI / 2); const c = RF.p(0, -RW / 2 + RW / 8 + i * RW / 4), v = K.mesh(g, st.mortar, c[0], G + rh - .2, c[1]); v.rotation.y = FO.ry; }
    floor9(K, st.slab(33.5, L), [FO.x, FO.z], 33.5, L, G + .05, FO.ry); const cg = col9(T, 8.1, .86, 'corinth'), cls = []; for (const q of [-1, 1]) for (let i = 0; i < 47; i++) if ((i * 7 + (q > 0 ? 3 : 0)) % 5 < 2) { const c = FO.p(q * 16.75, -L / 2 + i * L / 46); cls.push([c[0], G + .9, c[1], FO.ry]); } many9(K, cg, st.stucco, cls); for (const q of [-1, 1]) beam9(K, st.lime, FO.p(q * 21, -L / 2), FO.p(q * 21, L / 2), G, 9.5, .9);
    const tc = FO.p(0, L / 2 + 15.2), TFz = frame9(tc[0], tc[1], FO.ry + PI), bx2 = (u, wz, lx, h, lz, yy, m) => { const q = TFz.p(u, wz), e = K.mesh(new T.BoxGeometry(lx, h, lz), m, q[0], G + yy + h / 2, q[1]); e.rotation.y = TFz.ry; return e; }; bx2(0, 0, 21.9, 3.3, 29.3, 0, st.ash(29, 3.3)); for (let i = 0; i < 12; i++) bx2(0, 29.3 / 2 + (12 - i - .5) * .36, 17, 3.3 * (i + 1) / 12, .36, 0, st.lime);
    basilica9(K, st, { at: TFz.p(0, -2), ry: TFz.ry + PI / 2, l: 15.8, w: 13, wn: 6.5, hn: 6.4, ha: 3.6, y: G + 3.3 }); }
  // ---- the houses of the town about its churches
  const inF = (F, x, z, hu, hw) => { const dx = x - F.x, dz = z - F.z, cs = Math.cos(F.ry), sn = Math.sin(F.ry), u = dx * cs - dz * sn, w = dx * sn + dz * cs; return Math.abs(u) < hu && Math.abs(w) < hw; };
  const busy = (x, z, m = 0) => inF(GY, x, z, 80 + m, 56 + m) || Math.hypot(x - TH[0], z - TH[1]) < 60 + m || inF(EP, x, z, 56 + m, 28 + m) || inF(CP, x, z, 94 + m, 30 + m) || inF(HU, x, z, 36 + m, 28 + m) || inF(FO, x, z, 36 + m, 170 + m) || Math.hypot(x + 433.6, z + 440) < 20 + m || (z < -770 && z > -880 && x > -400 && x < -330);
  const town = (x, z) => dry(x, z) && shore(z) - x > 40 && x > -900 && z > -640 && z < 300;
  tileTown9(K, st, blocks9(K, { c: [-400, -200], ry: .2, x0: -500, x1: 560, z0: -440, z1: 500, ok: (x, z, m) => town(x, z) && !busy(x, z, m + 5) }), y9);
  for (const [u, w, f] of [[cx - 10, cz - 4, 90], [cx + 6, cz + 6, 250], [ex + 5, cz - 6, 180], [GM.px + 3.4, GM.zS + 17, 0], [GM.px + 16, GM.zS + 37, 180], [35.6, -30, 200], [43, -35.5, 150]]) K.person({ at: P(u, w), y: G + (u > ex && u < 30 ? .4 : .08), face: f });
  for (const [x, z, f, w] of [[EP.p(-30, 3)[0], EP.p(-30, 3)[1], 90, 0], [EP.p(-34, -4)[0], EP.p(-34, -4)[1], 100, 1], ...CPpeople, ...HUpeople, [-433, -436, 180, 0]]) K.person({ at: [x, z], y: G + .08, face: f, woman: !!w });
  boat9(K, shore(-520) + 80, .05, -520, .4, 20, { sail: 0xd8b98a }); boat9(K, shore(-60) + 60, .05, -60, 2, 16, {});
  grove9(K, wood9(K, 520, -1500, 320, -1500, 760, y9, (x, z) => dry(x, z) && shore(z) - x > 40 && !busy(x, z, 18) && !town(x, z), ['olive', 'bush', 'oak', 'olive', 'bush']));
  const L9 = (q, h, t, d) => [q[0], G + h, q[1], t, 'note', d];
  return { top: 24, yAt: y9, cut: null, shadowR: 560, shore: 4, landR: 1600, land: (x, z) => alt(x, z) > -2.4,
    labels: [L9(P(39.2, -30), 12, 'Three great arches hold up the wall of the bath hall', 600), L9([-366, -838], 9, 'The street to the theatre, 4.5 m wide', 600), L9([-433.6, -448], 6, 'A floor of mosaic: animals in round frames', 260), L9(EP.p(18, 0), 22, 'The church of Saint Epiphanius', 900), L9(CP.p(16.8, 1), 19, 'The church by the sea, 152 m long', 900), L9(HU.p(10.1, -8.5), 11, 'The great hall with its round end', 500), L9(HU.p(16.8, -7.4), 4, 'The oil mill', 160)],
    note: { film: 'the light and the shadows.', bar: 'Salamis built again after the earthquakes of AD 332 and 342, about AD 600',
      say: { 'later-constantia 1': 'the baths, the former gymnasium: a court of 50 by 38 m paved with cut marble, marble columns saved from derelict buildings on all four sides, carrying arches of stone', 'later-constantia 2': 'three great half arches raised against the north wall of the baths to hold it up, built of stones taken from the old colonnade', 'later-constantia 3': 'a street 4.50 m wide, lined with columns of marble and stone taken from the stage wall of the theatre; the theatre used as a quarry', 'later-constantia 4': 'the church of Saint Epiphanius: seven aisles at first, a marble-lined tomb at its east end, a court on the west', 'later-constantia 5': 'the church called Campanopetra, 152.10 m long, on the excavators\' plan: the west court, the court with the fountain under eight columns, the church of three aisles with eleven columns a side and three round ends, the east court, and the bath rooms at the east end with a round floor of cut marble', 'later-constantia 6': 'a rich house of the last third of the 5th century on the excavators\' plan: the great hall with its round end, the corridor of four bays, the open court with corridors, the paved hall on the south and four service rooms open to the south', 'later-constantia 7': 'the oil mill set up in the round end of the great hall after the ruin of the town: a round basin with its upright stone, three small round fittings, the press bed and its beam; the house was used as a farm into the 8th century' },
      recorded: 'every building on the outline of its ruin (OpenStreetMap); the church of Campanopetra and the rich house wall by wall on the measured plans of G. Roux (Kinyras, 1993, p. 200 fig. 3 and p. 196 fig. 1: every wall, row of columns, round end and room, to about 1 m inside each building; the house as a whole to about 8 m on the ground), the place of the oil mill in the round end after Bulletin de correspondance hellenique 97 (1973), p. 683, fig. 116; the baths room by room on the excavators\' measured plan (Bulletin de correspondance hellenique 94, 1970, p. 279, fig. 143) and on the plan shown on the board of the site; the baths (the former gymnasium) as rebuilt after the earthquakes of AD 332 and 342: court 50 by 38 m paved with cut marble, re-used marble columns with Corinthian capitals on four sides carrying arches of stone, the east walk larger with taller columns (once eleven), a half-round hall 14 m across behind the west walk, two pools lined with marble, the latrine kept; three great half arches against the western half of the north wall of the north sweating room, 7.4 and 7.0 m from one another, their feet about 10 m out from the wall (the plan on the board of the site), built of materials from the old colonnade; a street 4.50 m wide from the baths to the theatre with columns from the theatre\'s stage wall; the theatre abandoned and quarried, a small stage for mimes; the church of Saint Epiphanius (seven aisles at first, five later; a marble-lined tomb at its east end; a court on the west); the church of Campanopetra (152.10 m long, 37.80 m wide in the west and 28.20 m in the east; a west court, a court with two storeys of columns and a fountain under eight columns, three aisles of eleven columns, three round ends, an east court, baths on the east with a round floor of cut marble); the rich house (last third of the 5th century): an inner court with corridors on the north, east and west, rooms of state with moulded and painted plaster, an upper floor, a hall of 13.40 by 8.30 m with a round end of 3.50 m radius and Corinthian pilasters of plaster; after the ruin of the town (the raid of AD 647) an oil mill in that round end; the reservoir standing; the temple of Zeus without its upper parts, a church in its room.',
      assumed: 'the single date (about AD 600: the excavators date the buildings one by one); every height; the number of columns round the court of the baths; the height and thickness of the three great arches (their place, number and reach are on the plan of the site board; no measured drawing of them is published); the place of the half-round hall along the west wall (the report says exactly behind the middle of the west walk; no plan shows it); how far the half-round hall and the latrine still stood; the eastern bath halls to about 2.5 m; the size of the church of Saint Epiphanius inside its outline; at Campanopetra and the rich house: every height and roof, the number of columns on the short sides and in the courts, the doors and windows, the canopy and basin of the fountain, the shapes of the oil mill\'s parts and their exact spots (to about 1.5 m); the room of the round floor of cut marble (the plan does not mark it: one plain room of 11 m with a floor 9 m across among the rooms east of the east court, left open so that the floor is seen); the stair down to the baths is not built (the ground is level here); the upper floor (the text says only that the middle part had one) over the west rooms and over the corridors of the court; the wall of the court on the north follows the stretch that was found and the lines the excavator continues it with; the house south of the theatre with two sweating rooms and a half-round room paved with a mosaic (5th century) is left out: no plan of its rooms is published; what still stood of the theatre and of the old forum; every house and street of the town; the shore; ships, trees and people.' },
    update(dt, form, step) { const m = step >= 7; mill.visible = m; hallRoof.visible = !m; } };
};
// NEW PAPHOS ABOUT AD 200, the capital of Roman Cyprus, as the excavations and the plans found it. Origin: the odeon, 34.7602502 N, 32.4071415 E (the middle of the box round OpenStreetMap way 217500352);
// x east, z south (z = minus north of the research's [east, north]). Read 26.12.2026 (scratchpad kres/paphos_roman/findings.md and findings.json; quotations checked against the saved pages).
// ODEON: "The diameter of the semicircular orchestra measures ca. 12 m. The lower course of the outside analemma is well preserved; the diameter of the cavea is ca. 47.7 m." (K. Nicolaou, Princeton
// Encyclopedia, 1976); "It is semicircular, 47.50 m across overall, with L-shaped side passages like those of the theatre at Soloi and a vaulted corridor behind the seating" (ancientcyprus.com after Maier and
// Karageorghis 1984); "The stage-building, constructed of large well-dressed stones, extended beyond the parodoi."; the Department of Antiquities: built early 2nd century AD, an odeon "was usually a smaller and roofed space".
// AGORA: "The agora is a square court of 95 by 95 m surrounded by colonnades raised on three steps."; "Its columns were of grey granite and its capitals Corinthian, in white marble, of the 2nd century AD".
// ASKLEPIEION (so called): "consists of an apsidal room between two square rooms with painted plaster, connected by a corridor to the odeion and by a gallery to the agora".
// THEATRE on Fabrika hill (J. R. Green, Sydney): "the structure measured some 90 metres across"; "The angle of rise of the seating is 26.5 degrees."; "The rise for each seat was about 35-36cm"; "only the central segment
// had all the seats carved out of the natural rock"; "The stage-building itself was two storeys high and clad with a marble veneer."; "columns with Corinthian capitals ... the capitals consistently of a grey-white variety
// imported from Prokonnesos"; "could seat more than 8500 spectators" (Chau Chak Wing Museum). The barrier wall and pink pool floor of about AD 250 are NOT built.
// HOUSE OF DIONYSOS: "belong to a luxurious residence built at the end of the 2nd century A.D."; "approximately 2000 sq.m."; "The three porticoes that run along the North, South and East sides of the atrium depict
// hunting scenes."; "It is an atrium-type house with an impluvium in the center." (Nicolaou); "The main entrance is at the SW, leading up from the S street."; bedrooms "around a smaller courtyard with a fishpond at its centre".
// VILLA OF THESEUS: "Its four wings surround a court of 46 by 38 m; the building measures over 120 m from east to west and over 80 m from north to south, covers about 9,600 m2"; "The monumental entrance was located
// to the east, at the end of a major road that connected it to the harbor." None of its famous mosaics is as early as AD 200. HOUSE OF ORPHEUS: "in its final form dates to the late 2nd to early 3rd century AD";
// "A bath complex is situated in the northwest corner of the house."
// TOWN WALL: "The North-West Gate was flanked by two rectangular towers and approached by a ramp cut in the rock, about 35 m long"; "Apparently there were towers at regular intervals all along the circuit." HARBOUR:
// "The breakwaters continued the line of the city walls, so that the harbour was enclosed and fortified; its entrance, between two towers, was 41.4 m wide."
// NOT built (later than AD 200 or a ruin by then): House of Aion, the "Hellenistic" House, Saranda Kolones, the basilicas, the harbour fort, the lighthouse (1887), the later barrier wall of the theatre.
// The outlines of wall, moles and shore are from the town plan redrawn at ancientcyprus.com after Mlynarczyk 2022 (good to about 35 m) and OpenStreetMap; the buildings stand on their OpenStreetMap outlines.

/* mosaic floor of a long portico: a band with a rope border and animals running to the right, drawn here from the description (lions, tigers, leopards, bears, moufflons) */
function paphosrome_mosaic9(K, len, wid) {
  const T = K.THREE, ppm = 56, W = Math.round(len * ppm), H = Math.round(wid * ppm), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#e9dcbc'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 8) for (let y = 0; y < H; y += 8) { const n = ((x * 7 + y * 13) % 5); g.fillStyle = n === 0 ? 'rgba(160,130,90,.10)' : n === 1 ? 'rgba(255,255,240,.10)' : 'rgba(0,0,0,0)'; g.fillRect(x, y, 8, 8); }
  const b = Math.round(H * .13); g.fillStyle = '#2c2420'; g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b);
  for (let x = 0; x < W; x += 14) { g.fillStyle = '#c9553a'; g.fillRect(x, b * .25, 7, b * .5); g.fillStyle = '#efe4c8'; g.fillRect(x + 7, b * .25, 7, b * .5); g.fillStyle = '#efe4c8'; g.fillRect(x, H - b * .75, 7, b * .5); g.fillStyle = '#c9553a'; g.fillRect(x + 7, H - b * .75, 7, b * .5); }
  g.strokeStyle = '#2c2420'; g.lineWidth = 3; g.strokeRect(b + 2, b + 2, W - 2 * b - 4, H - 2 * b - 4);
  const kinds = [['lion', '#c9983f', '#7a4a1c'], ['leopard', '#d9ad4e', '#3a2a18'], ['bear', '#5a3a26', '#3a2418'], ['tiger', '#cf8a35', '#2c2018'], ['moufflon', '#a79070', '#4a3a28'], ['lion', '#c9983f', '#7a4a1c'], ['leopard', '#d9ad4e', '#3a2a18']];
  const run = (x, y, s, k, i) => { const [nm, fur, dark] = k; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = fur; g.strokeStyle = dark; g.lineWidth = 2.4;
    const st = i % 2 ? 1 : -1; g.beginPath(); g.moveTo(-22, 6); g.lineTo(-22 - 7 * st, 22); g.moveTo(-14, 8); g.lineTo(-14 + 9 * st, 22); g.moveTo(16, 8); g.lineTo(16 + 10 * st, 22); g.moveTo(22, 6); g.lineTo(22 - 8 * st, 22); g.stroke();
    g.beginPath(); g.ellipse(0, 0, 26, 11, -.05, 0, TAU); g.fill(); g.beginPath(); g.ellipse(27, -8, 9, 7, .2, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-25, -3); g.quadraticCurveTo(-38, -14, -34, 2); g.stroke();
    if (nm === 'lion') { g.fillStyle = dark; g.beginPath(); g.arc(21, -7, 10, 0, TAU); g.fill(); g.fillStyle = fur; g.beginPath(); g.ellipse(29, -7, 7, 6, .2, 0, TAU); g.fill(); }
    if (nm === 'leopard') { g.fillStyle = dark; for (let j = 0; j < 9; j++) { g.beginPath(); g.arc(-18 + j * 5, -5 + (j % 3) * 5, 2, 0, TAU); g.fill(); } }
    if (nm === 'tiger') { g.strokeStyle = dark; g.lineWidth = 2; for (let j = 0; j < 6; j++) { g.beginPath(); g.moveTo(-18 + j * 7, -10); g.lineTo(-16 + j * 7, 8); g.stroke(); } }
    if (nm === 'moufflon') { g.strokeStyle = dark; g.lineWidth = 2.4; g.beginPath(); g.arc(24, -13, 7, Math.PI * 1.1, Math.PI * 2.1); g.stroke(); }
    g.fillStyle = '#1c1612'; g.beginPath(); g.arc(31, -10, 1.5, 0, TAU); g.fill(); g.restore(); };
  const n = Math.max(3, Math.round(len / 3.6)); for (let i = 0; i < n; i++) run(b * 2.2 + (W - b * 4.4) * (i + .5) / n, H * .54 + ((i * 5) % 3 - 1) * H * .04, H / 118 * 1.7, kinds[i % kinds.length], i);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return K.formed(new T.MeshStandardMaterial({ map: t, roughness: .8, metalness: 0 }));
}
/* columns with grey granite shafts and white capitals and bases: the shafts lie over the marble column and a little outside it */
function paphosrome_cols9(K, st, a, b, n, h, d, y, o = {}) {
  const T = K.THREE, top = colonnade9(K, st, a, b, n, h, d, y, { mat: st.marble, order: o.order || 'corinth', beam: o.beam, beamMat: o.beamMat, ends: o.ends }), dx = b[0] - a[0], dz = b[1] - a[1], ry = Math.atan2(-dz, dx), list = [];
  const hb = d * .5, hc = d * 1.1, ha = d * .14, hs = h - hb - hc - ha, r = d / 2 + .014, sh = new T.CylinderGeometry(r * .85, r, hs * .96, 16); sh.translate(0, hb + hs * .5, 0);
  for (let i = 0; i < n; i++) { if (o.ends === false && (i === 0 || i === n - 1)) continue; const t = n > 1 ? i / (n - 1) : .5; list.push([a[0] + dx * t, y, a[1] + dz * t, ry]); } many9(K, sh, st.granite, list); return top;
}
/* a covered walk like stoa9 but with granite shafts; the wall stands `deep` metres to the right of the way from a to b */
function paphosrome_stoa9(K, st, a, b, n, h, d, deep, y, o = {}) {
  const dx = b[0] - a[0], dz = b[1] - a[1], ry = Math.atan2(-dz, dx), rx = Math.sin(ry), rz = Math.cos(ry), wa = [a[0] + rx * deep, a[1] + rz * deep], wb = [b[0] + rx * deep, b[1] + rz * deep], len = Math.hypot(dx, dz);
  const top = paphosrome_cols9(K, st, a, b, n, h, d, y + (o.step || 0), { ends: o.ends }), wh = o.wh || h * 1.5; if (o.step) beam9(K, st.slab(len, Math.abs(deep) + d * 2.4), [a[0] + rx * deep / 2, a[1] + rz * deep / 2], [b[0] + rx * deep / 2, b[1] + rz * deep / 2], y, Math.abs(deep) + d * 2.4, o.step, d * 2);
  wallAB9(K, o.wallMat || st.wall, wa, wb, y, wh, .7, o.doors, o.wins);
  slope9(K, st.tile(len, Math.hypot(deep, wh - top)), a, b, deep + (deep < 0 ? -.2 : .2), top, y + wh - .15, .18, .7); return top;
}
/* a block of rooms: its walls (the sides in o.skip are left out), doors o.doors = { w0: [[where along u, width, height, round]], ... } in the frame's own u and w, windows the same with the sill as 5th value, and a roof of tiles with two slopes */
function paphosrome_block9(K, st, F, y, u0, u1, w0, w1, h, o = {}) {
  const sk = o.skip || [], dr = o.doors || {}, wn = o.wins || {}, t = o.t || .6, P = F.p, um = (u0 + u1) / 2, wm = (w0 + w1) / 2, mat = o.mat || st.stucco;
  const cv = (L, f) => (L || []).map((d) => [f(d[0]), ...d.slice(1)]);
  if (!sk.includes('w0')) wallAB9(K, mat, P(u0, w0), P(u1, w0), y, h, t, cv(dr.w0, (v) => v - um), cv(wn.w0, (v) => v - um));
  if (!sk.includes('w1')) wallAB9(K, mat, P(u1, w1), P(u0, w1), y, h, t, cv(dr.w1, (v) => um - v), cv(wn.w1, (v) => um - v));
  if (!sk.includes('u0')) wallAB9(K, mat, P(u0, w1), P(u0, w0), y, h, t, cv(dr.u0, (v) => wm - v), cv(wn.u0, (v) => wm - v));
  if (!sk.includes('u1')) wallAB9(K, mat, P(u1, w0), P(u1, w1), y, h, t, cv(dr.u1, (v) => v - wm), cv(wn.u1, (v) => v - wm));
  if (o.roof === false) return; const L = u1 - u0, W = w1 - w0, c = P(um, wm), along = o.ridge || (L >= W ? 'u' : 'w'), rise = o.rise != null ? o.rise : Math.min((along === 'u' ? W : L) * .2, 2.8);
  if (along === 'u') gable9(K, st, c, L + .5, W + .9, y + h, y + h + rise, F.ry, st.lime2); else gable9(K, st, c, W + .5, L + .9, y + h, y + h + rise, F.ry - Math.PI / 2, st.lime2);
}
/* a court with a colonnade round it (a peristyle): the outer rectangle u0..u1 by w0..w1, covered walks pw wide on its four sides, the walls of the walks at the outer edge are made by the walks themselves.
   o.mos = { n, s, e, w: [len, wid] } = which walks get the mosaic floor; o.skip, o.doors, o.wins: the walls on the outer edge, made as the walls of a block (paphosrome_block9) */
function paphosrome_peristyle9(K, st, F, y, u0, u1, w0, w1, pw, h, d, wh, o = {}) {
  const P = F.p, mat = o.mat || st.stucco, ord = o.order || 'ionic', cu0 = u0 + pw, cu1 = u1 - pw, cw0 = w0 + pw, cw1 = w1 - pw, nu = Math.max(3, Math.round((cu1 - cu0) / 3.1) + 1), nw = Math.max(3, Math.round((cw1 - cw0) / 3.1) + 1), opt = () => ({ mat, order: ord, wh, floor: false, wall: false });
  paphosrome_block9(K, st, F, y, u0, u1, w0, w1, wh, { roof: false, skip: o.skip, doors: o.doors, wins: o.wins, mat }); stoa9(K, st, P(cu0, cw0), P(cu1, cw0), nu, h, d, -pw, y, opt()); stoa9(K, st, P(cu0, cw1), P(cu1, cw1), nu, h, d, pw, y, opt()); stoa9(K, st, P(cu0, cw0), P(cu0, cw1), nw, h, d, pw, y, opt()); stoa9(K, st, P(cu1, cw0), P(cu1, cw1), nw, h, d, -pw, y, opt());
  const m = o.mos || {}, tile = st.slab(10, 10), fl = (k, c, l, w, ry) => floor9(K, m[k] ? paphosrome_mosaic9(K, m[k][0], m[k][1]) : tile, c, l, w, y + .05, ry);
  fl('n', P((cu0 + cu1) / 2, (w0 + cw0) / 2), cu1 - cu0 + 2 * pw - .3, pw - .1, F.ry); fl('s', P((cu0 + cu1) / 2, (w1 + cw1) / 2), cu1 - cu0 + 2 * pw - .3, pw - .1, F.ry);
  fl('w', P((u0 + cu0) / 2, (cw0 + cw1) / 2), cw1 - cw0 - .1, pw - .1, F.ry + Math.PI / 2); fl('e', P((u1 + cu1) / 2, (cw0 + cw1) / 2), cw1 - cw0 - .1, pw - .1, F.ry + Math.PI / 2);
  if (o.garden !== false) floor9(K, o.garden || st.sand, P((cu0 + cu1) / 2, (cw0 + cw1) / 2), cu1 - cu0 - .1, cw1 - cw0 - .1, y + .05, F.ry);
}
SCENES.paphosrome = function (K) {
  const T = K.THREE, st = stone9(K), G = 2.45, PI = Math.PI, tileD = (w, h) => { const m = st.tile(w, h); m.side = T.DoubleSide; return m; };
  const LAND = [[-69,-764],[-58,-713],[-49,-665],[-53,-626],[-49,-601],[-53,-563],[-62,-532],[-65,-503],[-68,-454],[-93,-387],[-108,-370],[-132,-352],[-151,-322],[-159,-308],[-167,-294],[-166,-281],[-179,-270],[-190,-254],[-200,-238],[-203,-217],[-223,-204],[-238,-203],[-264,-188],[-282,-175],[-305,-141],[-326,-90],[-355,-84],[-385,-84],[-405,-50],[-417,42],[-457,216],[-482,399],[-505,452],[-533,480],[-559,506],[-591,512],[-629,547],[-657,556],[-671,567],[-671,591],[-636,622],[-600,644],[-520,668],[-510,682],[-385,705],[-332,694],[-312,674],[-290,686],[-204,674],[-114,671],[-69,678],[-57,718],[-47,703],[-23,688],[-2,663],[15,629],[31,604],[46,589],[123,530],[126,519],[97,461],[91,443],[89,427],[94,398],[102,382],[109,370],[124,360],[132,360],[168,375],[176,375],[198,366],[216,363],[260,363],[276,367],[288,374],[297,383],[305,396],[311,412],[323,459],[334,472],[340,475],[354,473],[374,465],[415,443],[435,424],[470,384],[478,377],[519,361],[565,353],[611,354],[633,358],[652,365],[698,394],[720,414],[742,439],[757,461],[766,481],[768,498],[817,542],[842,610],[900,690],[1500,690],[1500,-900],[-69,-900]];
  const RING = [[-60,712],[-78,698],[-102,679],[-130,669],[-145,667],[-298,674],[-420,680],[-454,683],[-490,672],[-507,661],[-534,647],[-558,634],[-580,616],[-593,607],[-605,591],[-591,570],[-581,559],[-569,545],[-553,528],[-532,511],[-510,476],[-489,451],[-483,436],[-473,397],[-446,338],[-440,314],[-433,277],[-420,237],[-420,220],[-412,179],[-411,159],[-404,128],[-404,107],[-385,86],[-376,54],[-369,25],[-356,-11],[-339,-36],[-318,-56],[-291,-88],[-270,-114],[-266,-128],[-221,-158],[-190,-191],[-178,-198],[-175,-183],[-136,-157],[-98,-131],[-90,-144],[-75,-145],[-61,-157],[-37,-202],[-34,-226],[-16,-239],[2,-263],[17,-289],[21,-305],[40,-319],[46,-336],[61,-339],[74,-352],[89,-361],[113,-379],[129,-391],[142,-399],[159,-407],[172,-400],[172,-385],[190,-366],[214,-339],[227,-325],[240,-318],[261,-309],[287,-303],[305,-301],[318,-318],[342,-318],[358,-314],[378,-307],[394,-309],[410,-299],[429,-302],[443,-295],[453,-306],[464,-296],[480,-292],[497,-289],[513,-285],[529,-285],[543,-273],[560,-268],[586,-274],[603,-267],[624,-254],[651,-239],[674,-262],[690,-278],[705,-277],[720,-270],[728,-257],[743,-254],[746,-239],[744,-224],[736,-210],[734,-193],[727,-148],[720,-127],[715,-110],[709,-98],[709,-84],[697,-70],[711,-63],[702,-42],[699,-25],[700,-10],[705,5],[711,51],[729,68],[739,117],[744,135],[749,192],[744,212],[752,252],[760,271],[775,331],[788,371],[801,378],[793,406],[784,426],[775,462],[775,480],[774,502],[762,523]];
  const WALLS = [[[-60,712],[-79,688],[-89,679],[-120,662],[-131,660],[-141,667],[-147,667],[-152,662],[-448,673],[-452,680],[-456,682],[-462,682],[-466,670],[-510,660],[-541,645],[-569,624],[-583,612],[-596,594],[-603,591],[-604,585],[-593,584],[-574,562],[-571,557],[-574,551],[-570,543],[-560,546],[-536,520],[-500,485],[-495,477],[-490,449],[-474,423],[-466,407],[-454,354],[-414,261],[-411,237],[-413,224],[-420,219],[-419,214],[-414,211],[-398,143],[-396,126],[-403,119],[-401,110],[-395,107],[-398,101],[-406,105],[-410,113],[-410,122],[-403,128],[-404,142],[-420,206],[-424,209],[-427,215],[-428,223],[-420,228],[-418,237],[-421,259],[-461,352],[-472,404],[-480,420],[-497,447],[-502,474],[-506,481],[-541,515],[-561,537],[-574,537],[-581,551],[-579,556],[-596,577],[-604,576],[-611,581],[-612,589],[-609,596],[-601,600],[-588,617],[-574,630],[-545,651],[-512,666],[-473,676],[-472,681],[-466,688],[-455,690],[-447,685],[-444,680],[-155,669],[-150,674],[-139,674],[-129,667],[-123,669],[-93,685],[-84,693],[-68,717],[-61,719]],[[-392,106],[-378,64],[-351,-5],[-355,-14],[-350,-22],[-344,-22],[-312,-59],[-265,-108],[-268,-117],[-265,-124],[-252,-125],[-188,-184],[-186,-194],[-180,-195],[-180,-183],[-175,-178],[-149,-163],[-102,-126],[-86,-131],[-88,-140],[-79,-143],[-76,-135],[-60,-139],[-58,-157],[-29,-209],[-35,-217],[-32,-223],[-23,-219],[-10,-242],[10,-269],[26,-297],[24,-307],[35,-309],[52,-325],[46,-336],[40,-333],[43,-326],[32,-316],[21,-315],[17,-309],[18,-298],[4,-273],[-15,-246],[-26,-228],[-34,-232],[-44,-217],[-38,-208],[-64,-159],[-66,-145],[-71,-144],[-76,-150],[-87,-150],[-93,-146],[-95,-140],[-100,-134],[-145,-169],[-170,-184],[-172,-196],[-176,-201],[-182,-203],[-188,-202],[-193,-198],[-194,-187],[-255,-132],[-265,-133],[-270,-130],[-274,-124],[-275,-116],[-273,-110],[-317,-64],[-348,-29],[-361,-22],[-362,-13],[-358,-5],[-384,61],[-399,104]],[[47,-337],[54,-325],[68,-336],[67,-346],[75,-345],[103,-368],[131,-385],[134,-393],[140,-396],[147,-392],[160,-403],[168,-403],[168,-380],[194,-358],[219,-326],[229,-319],[246,-311],[274,-301],[305,-296],[318,-300],[320,-318],[326,-316],[338,-317],[357,-314],[377,-305],[403,-291],[418,-301],[428,-292],[443,-295],[444,-305],[437,-306],[437,-301],[430,-300],[419,-310],[403,-299],[380,-312],[359,-320],[338,-324],[328,-323],[324,-328],[318,-327],[313,-321],[312,-306],[304,-303],[275,-308],[249,-318],[233,-325],[224,-331],[199,-363],[175,-384],[176,-400],[174,-408],[165,-412],[157,-410],[146,-400],[141,-403],[134,-403],[128,-398],[125,-390],[99,-374],[74,-353],[68,-356],[62,-353],[60,-347],[60,-339],[56,-336],[53,-340]],[[453,-306],[452,-292],[468,-293],[467,-300],[460,-300],[460,-305]],[[480,-292],[503,-280],[512,-280],[523,-284],[530,-282],[536,-277],[539,-268],[547,-263],[558,-261],[580,-271],[588,-272],[599,-268],[642,-234],[654,-234],[665,-245],[686,-274],[696,-277],[712,-271],[724,-261],[728,-267],[716,-278],[696,-284],[682,-281],[660,-249],[651,-241],[645,-241],[602,-274],[589,-279],[579,-278],[557,-268],[549,-270],[545,-272],[542,-281],[533,-288],[523,-291],[511,-287],[505,-286],[483,-298]],[[728,-257],[737,-248],[746,-252],[748,-245],[739,-239],[737,-225],[744,-224],[745,-235],[754,-241],[756,-250],[754,-257],[745,-259],[738,-256],[733,-262]],[[736,-210],[730,-167],[723,-144],[709,-113],[715,-110],[730,-141],[737,-165],[743,-209]],[[706,-109],[702,-99],[709,-93],[707,-87],[699,-87],[697,-70],[710,-69],[710,-76],[705,-76],[710,-80],[714,-84],[717,-95],[711,-101],[713,-106]],[[711,-63],[698,-62],[698,-37],[705,-37],[705,-56],[712,-56]],[[699,-25],[705,50],[732,76],[736,71],[712,47],[706,-25]],[[737,79],[742,192],[749,192],[744,79]],[[744,212],[768,332],[775,331],[751,211]],[[788,371],[795,380],[802,382],[800,389],[792,388],[773,445],[770,470],[773,486],[772,497],[770,504],[756,519],[762,523],[776,507],[779,499],[780,486],[777,470],[779,447],[797,395],[803,396],[808,390],[811,381],[806,376],[799,374],[794,367]]];
  const MOLES = [[[-60,723],[-22,769],[17,797],[90,824],[90,841],[83,904],[93,905],[100,842],[100,817],[22,788],[-15,762],[-53,717],[-60,723]],[[96,835],[169,834],[306,804],[496,700],[694,572],[689,564],[491,691],[302,794],[168,824],[96,825],[96,835]]];
  /* the shore: distance to the edge of the land, plus where inside (the land polygon is made of today's shore from OpenStreetMap on the west and south, the redrawn plan's harbour basin on the south-east) */
  const sd = (x, z) => { let m = 1e9, c = false; for (let i = 0, n = LAND.length, j = n - 1; i < n; j = i++) { const a = LAND[i], b = LAND[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); m = Math.min(m, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t)); } return c ? m : -m; };
  const rd = (x, z) => { let m = 1e9, c = false; for (let i = 0, n = RING.length, j = n - 1; i < n; j = i++) { const a = RING[i], b = RING[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); m = Math.min(m, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t)); } return c ? m : -m; };
  const TC = [623, -95], TR0 = 14, TR1 = 45, TRISE = 15.4, TRIM = G + TRISE + 1; /* the theatre: middle of its straight side, orchestra radius, top row, rise of the seats */
  /* the hills: Fanari (150 by 80 m, 20 m above the sea, long side parallel to the shore) and Fabrika (rock rising to 26 m at the north-east edge of the town) */
  const hillF = (x, z) => { const px = x + 75, pz = z + 26, a = px * .292 - pz * .956, c = px * .956 + pz * .292; return (20 - G) * (1 - sm(.3, 1, Math.hypot(a / 78, c / 50))); };
  const hillB = (x, z) => (26 - G) * (1 - sm(.35, 1, Math.hypot((x - 580) / 215, (z + 240) / 160)));
  const shoulder = (x, z) => { const r = Math.hypot(x - TC[0], z - TC[1]); return z < TC[1] + 6 ? (TRIM - .9) * (1 - sm(50, 82, r)) : 0; };
  const alt = (x, z) => { const d = sd(x, z); return d < -50 ? -13 : -13 * (1 - sm(-26, 0, d)) + .3 + 2.6 * sm(0, 20, d); };
  /* the north-west gate: the direction out of the town at the wall nearest to it */
  const NWg = [35, -326], NWo = (() => { let bi = 0, bd = 1e9; for (let i = 0; i + 1 < RING.length; i++) { const m = [(RING[i][0] + RING[i + 1][0]) / 2, (RING[i][1] + RING[i + 1][1]) / 2], d = Math.hypot(m[0] - NWg[0], m[1] - NWg[1]); if (d < bd) { bd = d; bi = i; } } const a = RING[bi], b = RING[bi + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; return rd(NWg[0] + nx * 20, NWg[1] + nz * 20) < 0 ? [nx, nz] : [-nx, -nz]; })();
  const X0 = -900, X1 = 1300, Z0 = -800, Z1 = 1000;
  const y9 = (x, z) => { const e = Math.min(x - X0, X1 - x, z - Z0, Z1 - z), d = sd(x, z), a9 = (d < -50 ? -13 : -13 * (1 - sm(-26, 0, d)) + .3 + 2.6 * sm(0, 20, d)) - .45; let y = a9;
    if (d > 0) { const k = sm(8, 40, d); y = a9 + k * Math.max(hillF(x, z), hillB(x, z)); y = Math.max(y, k * shoulder(x, z) + (1 - k) * a9); const r = Math.hypot(x - TC[0], z - TC[1]); if (r < 46) y = z < TC[1] ? G - 1.3 : G - .2; const gx = x - NWg[0] - NWo[0] * 40, gz = z - NWg[1] - NWo[1] * 40; if (Math.hypot(gx, gz) < 60 && rd(x, z) < 0) y -= 4.2 * (1 - sm(16, 50, Math.hypot(gx, gz))); }
    return (y > 0 ? y * sm(0, 130, e) : y) - 1.2 * (1 - sm(0, 50, e)); };
  const flat = (x, z, m = 0) => sd(x, z) > 30 + m && Math.abs(y9(x, z) - (G - .45)) < .8;
  /* the great buildings, each on its outline with its own turn */
  const OD = [4.7, 0], odR = PI / 2, OF = frame9(OD[0], OD[1], odR), AG = [73, 1], AH = 40, AD = 7.5, AK = frame9(-5, -52, 0);
  const DF = frame9(-99, 228, -.297), TF = frame9(-224, 385, -.262), OR = frame9(-318, 402, -.297);
  const inF = (F, x, z, hu, hw) => { const dx = x - F.x, dz = z - F.z, cs = Math.cos(F.ry), sn = Math.sin(F.ry), u = dx * cs - dz * sn, w = dx * sn + dz * cs; return Math.abs(u) < hu && Math.abs(w) < hw; };
  const busy = (x, z, m = 0) => (x > -30 - m && x < 28 + m && z > -30 - m && z < 90 + m) || (Math.abs(x - AG[0]) < AH + AD + 3 + m && Math.abs(z - AG[1]) < AH + AD + 3 + m) || Math.hypot(x - TC[0], z - TC[1]) < 66 + m || (x > 570 - m && x < 680 + m && z > -105 - m && z < -60 + m)
    || inF(DF, x, z, 36 + m, 20 + m) || inF(TF, x, z, 70 + m, 56 + m) || inF(OR, x, z, 24 + m, 52 + m) || (x < -10 + m && x > -170 - m && z > -90 - m && z < 60 + m && hillF(x, z) > .3);
  const ground = hill9(K, axis9(X0, X1, -700, 920, 9, 40), axis9(Z0, Z1, -450, 930, 9, 40), y9, 5, (x, z) => (flat(x, z) || busy(x, z, 20) ? .08 : .8) * sm(20, 70, sd(x, z)));
  const n0 = K.group.children.length; /* everything made after the ground belongs to the town of AD 200; the last sentence shows only what visitors see today */
  // ---- THE ODEON: seats on the west in a half circle against the foot of Fanari hill, the stage house on the east; 47.7 m across the outside wall, orchestra 12 m, a roof of tiles over all
  { const r1 = 21.4, R = 23.85, wt = G + 12.4;
    cavea9(K, st, { at: OD, y: G, ry: odR, r0: 6, r1, rows: 22, rise: 9.2, stairs: 7, top: 1, rail: 1.4, floor: st.slab(12, 12) });
    ring9(K, st.wall, OD, R, odR, PI / 2, PI, 14, G, 6.8, 1.4, 2.4, 4.4); ring9(K, st.wall, OD, R, odR, PI / 2, PI, 14, G + 6.8, 5.6, 1.4, 0, 0);
    scaena9(K, st, { at: OD, y: G, ry: odR, w: 47.7, stage: 38, off: 6, deep: 4, sh: 1.3, wh: 12.4, tiers: [], back: 2.4, n: 12 });
    for (const q of [-1, 1]) wallAB9(K, st.wall, OF.p(q * R, 0), OF.p(q * R, 14), G, 12.4, 1.4, [[7, 3.2, 4.4, 1]]);
    const cg = new T.ConeGeometry(R + .9, 5, 40, 1, true, PI / 2, PI), tm = tileD(60, 28); const cone = K.mesh(cg, tm, OD[0], wt + 2.5, OD[1]); cone.rotation.y = odR;
    gable9(K, st, OF.p(0, 5.7), 11.4, 2 * (R + .9), wt, wt + 5, odR - PI / 2, st.lime2);
    for (const [u, w, f] of [[-3, 1.5, 200], [2, -2.5, 160], [6, 2, 20]]) K.person({ at: OF.p(u, w), y: G + .06, face: f });
  }
  /* what stands of the odeon today: the lower rows, put back by the Department of Antiquities (the last sentence) */
  { const g = cavea9(K, st, { at: OD, y: G, ry: odR, r0: 6, r1: 13.4, rows: 11, rise: 4.2, stairs: 7, top: .5, rail: 0, floor: st.slab(12, 12) }); g.userData.today = 1; g.visible = false; }
  // ---- THE AGORA east of the odeon: a square court of about 95 m, on three steps, four covered walks of grey granite columns with white capitals, shops behind
  { const h = AH, ys = G, sp = 3.33, hc = 6.2, dc = .62, step = .42, cA = [AG[0] + h, AG[1] - h], cB = [AG[0] - h, AG[1] - h], cC = [AG[0] - h, AG[1] + h], cD = [AG[0] + h, AG[1] + h];
    const dr = (L) => { const o = []; for (let i = 0; i < 13; i++) { const p = -L / 2 + 4 + i * (L - 8) / 12; o.push(Math.abs(p) < .5 ? [0, 4.4, 5.4, 1] : [p, 2.3, 3.3, 0]); } return o; };
    const o = { step, wh: 8.6, wallMat: st.stucco, doors: dr(2 * h), ends: false };
    floor9(K, st.slab(2 * h, 2 * h), AG, 2 * h - 2, 2 * h - 2, G + .04, 0);
    paphosrome_stoa9(K, st, cA, cB, 25, hc, dc, AD, ys, o); paphosrome_stoa9(K, st, cB, cC, 25, hc, dc, AD, ys, o); paphosrome_stoa9(K, st, cC, cD, 25, hc, dc, AD, ys, o); paphosrome_stoa9(K, st, cD, cA, 25, hc, dc, AD, ys, o);
    for (const c of [cA, cB, cC, cD]) paphosrome_cols9(K, st, c, c, 1, hc, dc, ys + step);
    for (const [a, b] of [[cA, cB], [cB, cC], [cC, cD], [cD, cA]]) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), lx = dz / L, lz = -dx / L; for (const [k, hh] of [[.55, .28], [1.1, .14]]) beam9(K, st.lime, [a[0] + lx * k, a[1] + lz * k], [b[0] + lx * k, b[1] + lz * k], ys, .5, hh, 0); }
  }
  // ---- THE SO-CALLED ASKLEPIEION south of the odeon, on its outline: three rooms under roofs of tile, the middle one with a round end, joined to the odeon by a passage
  { const AF = frame9(0, 0, 0), hh = 5.8; /* its own x east, z south */
    paphosrome_block9(K, st, AF, G, -19.2, 10.2, 23.6, 50.6, hh, { doors: { w0: [[-4, 2, 3.2, 1]], u1: [[37, 2, 3.2, 1]] }, mat: st.stucco });
    paphosrome_block9(K, st, AF, G, -9, 10.2, 50.6, 70.8, hh, { skip: ['w0', 'w1'], doors: { u1: [[60, 2, 3.2, 1]] }, mat: st.stucco });
    paphosrome_block9(K, st, AF, G, 10.2, 24.3, 57.9, 80.4, hh - .6, { skip: ['u0'], mat: st.stucco }); wallAB9(K, st.stucco, [10.2, 70.8], [10.2, 80.4], G, hh - .6, .6, [[4.8, 2, 3.2, 1]]);
    apse9(K, st, [.6, 70.8], 9.6, hh, -PI / 2, G, 3, 2, 3.6, { wall: st.round(30, hh), roof: tileD(20, 20), flat: .26 });
  }
  // ---- THE THEATRE on Fabrika hill: seats in a half circle (26.5 degrees, 35 cm a step, about 90 m across, white stucco), the middle cut in the rock, the sides on banks of earth; the stage house of two storeys in marble
  { const TFm = frame9(TC[0], TC[1], 0), rows = 43;
    cavea9(K, st, { at: TC, y: G, ry: 0, r0: TR0, r1: TR1, rows, rise: TRISE, stairs: 9, top: 1.3, rail: 1, mat: st.stucco, floor: st.slab(28, 28) });
    scaena9(K, st, { at: TC, y: G, ry: 0, w: 62, stage: 52, off: 3, deep: 8, sh: 1.4, wh: 13.5, n: 14, tiers: [[5.2, .56], [4.2, .46]], niches: [-20, -11, 11, 20], back: 7 });
    for (const q of [-1, 1]) vault9(K, st, TFm.p(q * 38, 8), 13, 5.6, 4.4, -PI / 2, G, { t: .8, doorsA: [[0, 3.2, 4, 1]], doorsB: [[0, 3.2, 4, 1]], floor: false });
    for (const [row, a, w] of [[4, .12, 0], [6, -.3, 1], [9, .5, 0], [12, -.2, 0], [15, .22, 1], [20, -.55, 0], [7, .1, 1], [25, .3, 0]]) { const r = TR0 + (row - .45) * (TR1 - TR0) / rows, q = TFm.p(Math.sin(PI + a) * r, Math.cos(PI + a) * r); K.person({ at: q, y: G + row * TRISE / rows - .34 + .05, face: a * 180 / PI, woman: !!w, clip: 'Sitting' }); }
  }
  // ---- THE HOUSE OF DIONYSOS: about 2000 square metres, 40 rooms; entrance from the south street at the south-west; the big dining room west of the court, the court with its basin and four covered walks (north, south and east with the hunting pictures), a smaller court with a fishpond in the east
  { const F = DF, y = G, hh = 5.2, P = F.p, ol = 25.7 - .3, mosN = [ol, 3.9];
    paphosrome_block9(K, st, F, y, -32, -23, -15.5, 15.5, hh - .9, { skip: ['u1'], doors: { w1: [[-27.5, 2.4, 3.4, 1]], w0: [[-27.5, 1.6, 2.6, 0]] }, wins: { u0: [[-4, .9, 1, 0, 2.2], [4, .9, 1, 0, 2.2]] } });
    paphosrome_block9(K, st, F, y, -23, -9, -15.5, 15.5, hh + 1.4, { skip: ['u1'], wins: { w0: [[-16, 1, 1.4, 1, 2.6]], w1: [[-16, 1, 1.4, 1, 2.6]] } });
    paphosrome_peristyle9(K, st, F, y, -9, 17, -15.5, 15.5, 4, 3.5, .42, hh, { skip: [], doors: { u0: [[0, 5, 4.4, 1]], u1: [[0, 2, 3, 1]] }, garden: st.slab(18, 23), mos: { n: [25.4, 3.9], s: [25.4, 3.9], e: [22.9, 3.9] } });
    pool9(K, st, P(4, 0), 5.6, 3.8, F.ry, y + .05, { rim: .3 });
    paphosrome_block9(K, st, F, y, 17, 32, -15.5, -6.5, hh, { skip: ['u0'], doors: { w1: [[22, 1.6, 2.6, 0], [28, 1.6, 2.6, 0]] }, wins: { w0: [[21, .9, 1, 0, 2.2], [27, .9, 1, 0, 2.2]] } });
    paphosrome_block9(K, st, F, y, 17, 32, 6.5, 15.5, hh, { skip: ['u0'], doors: { w0: [[22, 1.6, 2.6, 0], [28, 1.6, 2.6, 0]] }, wins: { w1: [[21, .9, 1, 0, 2.2], [27, .9, 1, 0, 2.2]] } });
    paphosrome_block9(K, st, F, y, 27, 32, -6.5, 6.5, hh - .5, { skip: ['w0', 'w1'], doors: { u0: [[0, 1.6, 2.6, 0]] } });
    floor9(K, st.slab(10, 13), P(22, 0), 10, 13, y + .05, F.ry); pool9(K, st, P(22, 0), 3.2, 2.2, F.ry, y + .05, { rim: .25 });
    for (const [u, w, f] of [[2, -9, 100], [10, 7.5, 280], [4.5, 2.4, 0], [22, 3, 200]]) K.person({ at: P(u, w), y: y + .06, face: f, woman: u === 10 });
  }
  // ---- THE VILLA OF THESEUS, begun in the second half of the 2nd century: four wings round a court of 46 by 38 m, over 120 m long, the public rooms in the south wing with an apsidal hall, the baths in its south-east corner, the monumental entrance on the east
  { const F = TF, y = G, P = F.p, hh = 6.4;
    paphosrome_block9(K, st, F, y, -64, 57, -36, -19.5, hh, { skip: ['w1'], doors: { w0: [[-40, 2.4, 3.6, 1], [-10, 2.4, 3.6, 1], [25, 2.4, 3.6, 1]] }, wins: { w0: [[-52, 1, 1.4, 1, 3], [0, 1, 1.4, 1, 3], [40, 1, 1.4, 1, 3]] } });
    paphosrome_block9(K, st, F, y, -64, 30, 27.5, 52, hh + 1, { skip: ['w0'], doors: { w1: [[-30, 2.4, 3.6, 1], [20, 2.4, 3.6, 1], [4, 14, 6.6, 0]] }, wins: { w1: [[-50, 1, 1.4, 1, 3], [-15, 1, 1.4, 1, 3]] } });
    paphosrome_block9(K, st, F, y, -62, -12, 52, 66.5, hh - 1, { skip: ['w0'], doors: { w1: [[-40, 2.4, 3.2, 1]] } });
    apse9(K, st, P(4, 52), 8, hh + 1, F.ry - PI / 2, y, 3, 2.4, 4.6, { wall: st.round(30, hh + 1), roof: tileD(20, 20), flat: .28 });
    vault9(K, st, P(43.5, 39.5), 26, 10, 4.6, F.ry, y, { roof: tileD(30, 10), t: .7, doorsA: [[0, 2.6, 3.6, 1]], winsL: [[-6, 1.2, 1.6, 1, 3], [0, 1.2, 1.6, 1, 3], [6, 1.2, 1.6, 1, 3]] });
    paphosrome_block9(K, st, F, y, -64, -25.5, -19.5, 27.5, hh - .4, { skip: ['w0', 'w1'], doors: { u1: [[-3, 3, 3.8, 1], [8, 3, 3.8, 1], [17, 3, 3.8, 1]] }, wins: { u0: [[-8, 1, 1.4, 1, 3], [12, 1, 1.4, 1, 3]] } });
    paphosrome_block9(K, st, F, y, 29.5, 57, -19.5, 27.5, hh - .4, { skip: ['w0', 'w1'], doors: { u0: [[-5, 3, 3.8, 1], [10, 3, 3.8, 1]], u1: [[4, 5.2, 5.6, 1]] } });
    paphosrome_peristyle9(K, st, F, y, -25.5, 29.5, -19.5, 27.5, 4.5, 4.4, .5, hh, { skip: ['u0', 'u1', 'w0', 'w1'], order: 'corinth', garden: st.sand });
    for (const [u, w] of [[-8, 0], [14, 12]]) K.mesh(new T.CylinderGeometry(.5, .5, 1.2, 12), st.lime, P(u, w)[0], y + .6, P(u, w)[1]);
    for (const [u, w, f] of [[-3, 4, 90], [8, -6, 250], [18, 10, 30]]) K.person({ at: P(u, w), y: y + .06, face: f });
  }
  // ---- THE HOUSE OF ORPHEUS: reception rooms in the north, a baths in the north-west corner, a court with a colonnade, rooms in the south; its final form of the late 2nd or early 3rd century
  { const F = OR, y = G, P = F.p, hh = 5.6;
    paphosrome_block9(K, st, F, y, -8.4, 14, -46, -30, hh + .6, { skip: [], doors: { w1: [[-2, 2.4, 3.6, 1], [8, 2.4, 3.6, 1]] }, wins: { w0: [[-1, 1, 1.4, 1, 2.8], [8, 1, 1.4, 1, 2.8]] } });
    vault9(K, st, P(-14.2, -38), 16, 11.4, 4.2, F.ry - PI / 2, y, { t: .7, doorsA: [[0, 2, 3.2, 1]], floor: false, roof: tileD(30, 12) });
    paphosrome_block9(K, st, F, y, -20, -16, -30, 6, hh - .8, { skip: ['w0'], doors: { u1: [[-12, 1.6, 2.6, 0], [-4, 1.6, 2.6, 0]] } });
    paphosrome_block9(K, st, F, y, 10, 14, -30, 6, hh - .8, { skip: ['w0'], doors: { u0: [[-12, 1.6, 2.6, 0], [-4, 1.6, 2.6, 0]] } });
    paphosrome_block9(K, st, F, y, -20, 13, 6, 17, hh - .4, { skip: [], doors: { w0: [[-9, 1.6, 2.6, 0], [0, 1.6, 2.6, 0], [8, 1.6, 2.6, 0]] } });
    paphosrome_peristyle9(K, st, F, y, -16, 10, -30, 6, 3.2, 3.4, .4, hh - .8, { skip: ['u0', 'u1', 'w0', 'w1'], order: 'ionic', garden: st.sand });
    for (const [u, w, f] of [[-3, -12, 60], [2, -5, 200]]) K.person({ at: P(u, w), y: y + .06, face: f, woman: u > 0 });
  }
  // ---- THE TOWN WALL on the found and restored stretches of the plan: a wall with square towers at regular intervals, four gates; the north-west gate flanked by two towers and reached by a ramp cut in the rock, about 35 m long
  { const H = 7.2, seg = [], tw = [], gates = [[35, -326], [399, -296], [670, -78], [741, 274]], near = (x, z) => gates.some((g) => Math.hypot(x - g[0], z - g[1]) < 10.5);
    let acc = 0, nextT = 20;
    for (let i = 0; i + 1 < RING.length; i++) { const a = RING[i], b = RING[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L > 80) continue; const ry = Math.atan2(-dz, dx);
      if (!near((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) { const ya = y9(a[0], a[1]), yb = y9(b[0], b[1]), y0 = Math.min(ya, yb) - 1.2, top = Math.max(ya, yb) + H; seg.push([(a[0] + b[0]) / 2, (y0 + top) / 2, (a[1] + b[1]) / 2, ry, L + .5, top - y0, 3.3]); seg.push([(a[0] + b[0]) / 2, top + .45, (a[1] + b[1]) / 2, ry, L + .5, .9, 3.9]); }
      while (nextT < acc + L) { const t = (nextT - acc) / L, x = a[0] + dx * t, z = a[1] + dz * t; if (!near(x, z) && sd(x, z) > 6) { const yy = y9(x, z); tw.push([x, yy - 1.2 + (H + 4.2) / 2 + 0, z, ry, 6.6, H + 4.2 + 1.2 * 0, 6.6]); tw.push([x, yy + H + 4.6, z, ry, 7.6, .9, 7.6]); } nextT += 46; } acc += L; }
    many9(K, new T.BoxGeometry(1, 1, 1), st.lime, seg); many9(K, new T.BoxGeometry(1, 1, 1), st.lime, tw);
    gates.forEach((g, gi) => { let bi = 0, bd = 1e9; for (let i = 0; i + 1 < RING.length; i++) { const m = [(RING[i][0] + RING[i + 1][0]) / 2, (RING[i][1] + RING[i + 1][1]) / 2], d = Math.hypot(m[0] - g[0], m[1] - g[1]); if (d < bd) { bd = d; bi = i; } }
      const a = RING[bi], b = RING[bi + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx), gy = y9(g[0], g[1]), F = frame9(g[0], g[1], ry), nx = -dz / L, nz = dx / L, out = rd(g[0] + nx * 20, g[1] + nz * 20) < 0 ? 1 : -1;
      paphosrome_block9(K, st, F, gy, -6, 6, -4.2, 4.2, H + 3, { roof: false, mat: st.lime, doors: { w0: [[0, 4.2, 5.4, 1]], w1: [[0, 4.2, 5.4, 1]] } }); K.mesh(new T.BoxGeometry(13.2, .9, 9.6), st.lime, g[0], gy + H + 3.45, g[1]).rotation.y = ry;
      for (const q of [-1, 1]) { const c = F.p(q * 11.5, 0); K.mesh(new T.BoxGeometry(7.4, H + 4.6, 8.2), st.lime, c[0], gy + (H + 4.6) / 2 - .2, c[1]).rotation.y = ry; K.mesh(new T.BoxGeometry(8.4, .9, 9.2), st.lime, c[0], gy + H + 4.7, c[1]).rotation.y = ry; }
      if (gi === 0) { /* the ramp cut in the rock outside the gate: 36 m long, sloping down */ const sh = new T.Shape(); sh.moveTo(0, -4); sh.lineTo(0, 0); sh.lineTo(36, -2.7); sh.lineTo(36, -4); sh.closePath(); const rg = new T.ExtrudeGeometry(sh, { depth: 5.6, bevelEnabled: false }); rg.translate(0, 0, -2.8); const rm = K.mesh(rg, st.lime, g[0], gy + .05, g[1]); rm.rotation.y = Math.atan2(-nz * out, nx * out); }
    });
  }
  // ---- THE HARBOUR: two long moles of cut stone that continue the line of the walls, an entrance 41.4 m wide between two towers, ships in the basin
  { const mp = (pts, k) => { const sh = new T.Shape(); pts.forEach((p, i) => (i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1]))); const g = new T.ExtrudeGeometry(sh, { depth: 5.2, bevelEnabled: false }); g.rotateX(-PI / 2); return K.mesh(g, st.wall, 0, -2.2, 0); };
    mp(MOLES[0].map((p) => [p[0], p[1]])); mp(MOLES[1].map((p) => [p[0] < 100 ? 141 : p[0], p[1]]));
    for (const [x, z] of [[96, 826], [146, 829]]) { K.mesh(new T.BoxGeometry(8, 9.5, 8), st.lime, x, 4.3, z); K.mesh(new T.BoxGeometry(9, .9, 9), st.lime, x, 9.5, z); }
    const ships = [[300, 700, .6, 22, 1], [250, 640, 1.9, 17, 0], [400, 640, .3, 15, 0], [520, 600, 1.2, 24, 1], [210, 560, 2.4, 14, 0], [340, 540, .9, 16, 0], [150, 600, 1.4, 20, 1], [450, 520, 2.6, 15, 0], [600, 520, .5, 17, 0], [180, 690, 2.9, 13, 0], [470, 720, 1.7, 18, 1], [90, 650, .2, 14, 0]];
    for (const [x, z, r, l, s] of ships) if (sd(x, z) < -30) boat9(K, x, .05, z, r, l, s ? { sail: true, load: true } : { load: true });
  }
  // ---- THE HOUSES of the town, in blocks along the streets of the grid: the south-west quarter on the 105 and 16 degree grid, the rest on the 91.5 and 1.5 degree grid; none on a monument, the hills, the wall or the shore
  const swq = (x, z) => { const N = -z, u = x * .966 - N * .259, thr = 71.9 + (N + 173) * 10.5 / 340; return N < -60 && u < thr; };
  const okH = (x, z, m) => sd(x, z) > 32 && rd(x, z) > 16 && Math.abs(y9(x, z) - (G - .45)) < .6 && !busy(x, z, m + 5);
  tileTown9(K, st, [].concat(blocks9(K, { c: [-150, 330], ry: -.262, x0: -520, x1: 520, z0: -430, z1: 430, ok: (x, z, m) => okH(x, z, m) && swq(x, z) }), blocks9(K, { c: [0, 0], ry: -.026, x0: -520, x1: 780, z0: -420, z1: 450, ok: (x, z, m) => okH(x, z, m) && !swq(x, z) })), y9);
  // ---- people about the town
  for (const [x, z, f, w] of [[40, -30, 90, 0], [55, 40, 200, 1], [88, 18, 300, 0], [100, -8, 20, 0], [66, 4, 150, 1], [112, 36, 250, 0], [60, -20, 90, 0], [95, 20, 200, 1], [40, 30, 10, 0], [120, -35, 270, 0], [75, 48, 120, 1], [-60, 100, 40, 0], [250, -70, 80, 0], [520, -150, 140, 1], [660, -130, 250, 0], [60, 700, 120, 0], [200, 790, 20, 1], [-40, 752, 90, 0]]) { const y = y9(x, z); if (y > -.2 && sd(x, z) > 4) K.person({ at: [x, z], y: y + .02, face: f, woman: !!w }); }
  grove9(K, wood9(K, 60, -700, 1100, -740, 640, y9, (x, z) => sd(x, z) > 40 && rd(x, z) < -30 && Math.abs(y9(x, z) - (G - .45)) < 2 && !busy(x, z, 18), ['olive', 'bush', 'oak', 'olive', 'bush']));
  const LABELS = [[OD[0], G + 17, OD[1], 'The odeon', 'note', 420], [AG[0], G + 11, AG[1], 'The market square', 'note', 420], [TC[0], G + 24, TC[1] - 30, 'The great theatre', 'note', 600], [-99, G + 9, 228, 'House of Dionysos', 'note', 200], [-224, G + 10, 385, 'Villa of Theseus', 'note', 500], [-318, G + 9, 402, 'House of Orpheus', 'note', 500], [300, 8, 650, 'The harbour', 'note', 2400], [NWg[0], G + 14, NWg[1], 'The town wall', 'note', 2400]];
  const SAY = { 'later-paphos 1': 'New Paphos on its headland: the wall, the two moles and the harbour of about 22 hectares, the odeon and the market square near the middle, the theatre at the north-east edge', 'later-paphos 2': 'the odeon, 47.7 m across with a vaulted corridor behind its seats, and the market square of 95 by 95 m with granite columns on three steps', 'later-paphos 3': 'the theatre on Fabrika hill: about 90 m across, seats rising at 26.5 degrees, more than 8,500 places, a stage building of two storeys with marble columns', 'later-paphos 4': 'the House of Dionysos: about 2,000 square metres, an atrium house with a basin in the court; the porticoes on the north, south and east of the court show hunting scenes', 'later-paphos 5': 'the Villa of Theseus, with its court of 46 by 38 m, and the House of Orpheus with its baths in the north-west corner', 'later-paphos 6': 'the odeon as visitors find it today: only the lower rows of seats, put back by the Department of Antiquities' };
  const RECORDED = 'every great building on the outline of its ruin (OpenStreetMap): odeon (cavea about 47.7 m across, orchestra 12 m, stage on the east, a vaulted corridor behind the seats, a roof), agora (a square court of about 95 by 95 m, colonnades on three steps, grey granite shafts, white Corinthian capitals of the 2nd century AD), the so-called Asklepieion (an apsidal room between two square rooms, joined to the odeon and the agora), the theatre on Fabrika hill (about 90 m across, rise 26.5 degrees, steps 35 to 36 cm, more than 8,500 seats, the middle cut in the rock, the sides on banks of earth, a stage building of two storeys faced with marble with Corinthian columns), the House of Dionysos (about 2,000 square metres, 40 rooms, 556 square metres of mosaic, an atrium with an impluvium and porticoes on four sides, the north, south and east porticoes with hunting scenes, bedrooms round a smaller court with a fishpond in the east, the entrance at the south-west, long axis at 107 degrees), the Villa of Theseus (four wings round a court of 46 by 38 m, over 120 m east to west, about 9,600 square metres, public rooms with an apsidal hall in the south wing, baths in its south-east corner, the monumental entrance on the east; none of its mosaics is as early as AD 200), the House of Orpheus (a colonnaded court, reception rooms in the north, baths in the north-west corner), the town wall on its found and restored stretches with towers and four gates (the north-west gate with two towers and a rock ramp of about 35 m), the harbour with two moles, an entrance 41.4 m wide between two towers, and a basin of about 22 hectares; the streets run at 105 and 16 degrees in the south-west quarter and at 91.5 and 1.5 degrees elsewhere; Fanari hill 150 by 80 m and 20 m high, Fabrika hill 26 m high. Not built because they are later than AD 200 or were ruins by then: the House of Aion, the Hellenistic House, Saranda Kolones, the basilicas, the harbour fort, the lighthouse of 1887, the barrier wall and pool floor of the theatre.';
  const ASSUMED = 'the heights of every wall, column and roof (none is published for these buildings); the form of the roof of the odeon (the sources say only that it was roofed: a half cone over the seats and a gable over the stage house is ours), the number of rows of the odeon (22; 12 were found) and of the theatre (43 from the rise and the step); the radius of the orchestra of the theatre (14 m), the width and depth of its stage house (62 m, 8 m deep) and the position of its side passages; the number, spacing and height of the columns of the agora (25 a side, 6.2 m), the width of its walks (7.5 m), the shops behind them, and that 95 m is its outside measure (the outline in OpenStreetMap is 90 by 92 m); the form of the Asklepieion (three blocks on its outline, a round end to the middle room: only its plan type is published); the rooms of the three houses (only the courts, the porticoes, the position of the baths and the main rooms are published; the division of the wings, doors and windows is ours); the pictures on the floors of the House of Dionysos are simplified pictures of our own making of its hunting frieze, not copies; the court of the Villa of Theseus is shown with the guide measure 46 by 38 m (Nicolaou gives 56 by 43 m for the court with its porticoes); the wall: its height (7.2 m), its thickness (3.3 m) and the places of the towers (every 46 m); the positions of the gates (measured on a sketch map, good to about 40 m, the east gate is not certain); the rock ramp as a causeway down into a hollow; the harbour: the height of the moles (about 3 m above the sea), the towers at the entrance, the opening of the entrance in the plan where the two moles meet, and the ships; the shore, the mole lines and the wall line are good to about 35 m; the shape of the ground (flat, with the two hills); the houses and every street between the monuments (the plan gives the directions of the streets; the houses, their sizes and roofs are ours); no temple is shown on Fanari hill; the amphitheatre north-west of the harbour is not built (known only as a hollow, with no excavation or date); people, trees and boats.';
  return { top: 28, yAt: y9, cut: null, shadowR: 420, shore: 4, landR: 1300, land: (x, z) => alt(x, z) > -2.4,
    update(dt, form, step) { const t = step === 6; K.group.children.forEach((o, i) => { if (i >= n0 && o.userData.today) o.visible = t; else if (i >= n0) o.visible = !t; }); },
    labels: LABELS,
    note: { film: 'the light and the shadows.', bar: 'New Paphos about AD 200, on the outlines of its ruins',
      say: SAY, recorded: RECORDED, assumed: ASSUMED } };
};
// THE TOMBS OF THE KINGS of New Paphos, about AD 200 (cemetery of the town's nobles, outside the wall, 1.6 to 2 km north of the odeon). Origin: Tomb 3, 34.775944667 N, 32.404943683 E (OpenStreetMap node "Tomb 3"
// at 201 m west and 1735.4 m north of the odeon reference of the scene paphosrome); x east, z south. The other tombs lie where OpenStreetMap puts them: Tomb 4 at (-31, -3.6), Tomb 5 at (-44, -100), Tomb 7 at (-16, -263),
// Tomb 8 at (+11.4, -63) (metres east, south of Tomb 3). Read 26.12.2026 (scratchpad kres/paphos_roman/findings.md, 19 to 25). The Department of Antiquities: "Most of the tombs are characterised by an underground,
// open aired, peristyled rectangular atrium completely carved into the natural rock." "Columns or pillars of the Doric style supported the porticoes, which surrounded the atrium." Tomb 3: "The atrium is surrounded
// by four porticoes of the Doric order. The simple columns in the Doric order do not have bases." Tomb 4: "The atrium is surrounded on three sides by porticoes supported by columns, while on the fourth side - where the
// entrance is located - the portico is supported by pillars" (columns 0.35 m across at about 1.60 m centres, a court about 3 m deep). Tomb 5: "Twelve large pillars support the porticoes that surround the atrium. Each side
// of the atrium including the porticoes is nearly fifteen meters long." (court 5.0 to 5.5 m deep, stair 2.8 m wide, a well in the middle). Tomb 7: "Four Doric columns originally supported each side of the porticoes. The entablature,
// especially the triglyphs and metopes, remains in excellent condition." Tomb 8: "Instead of featuring an open courtyard (atrium) at its centre, Tomb 8 incorporates a rectangular block of rock that is surrounded by four wings."
// (court 16 by 12 m, west wing 3.25 m wide, a built temple-like front, two stone falcons). All cut in the living rock (soft sandstone), plastered and painted. Tomb 6 (a 20 m stair into a vaulted corridor), Tomb 1, Tomb 2 and
// the great mound of the cemetery are not built here.
SCENES.paphostombs = function (K) {
  const T = K.THREE, st = stone9(K), PI = Math.PI, PL = 6, L = PL - .45;
  const shoreX = (z) => -205 + 12 * Math.sin(z / 37) + 8 * Math.sin(z / 91);
  const alt = (x, z) => { const d = x - shoreX(z); return d < -50 ? -13 : -13 * (1 - sm(-24, 0, d)) + .3 + (PL - .3) * sm(0, 18, d); };
  const X0 = -560, X1 = 360, Z0 = -700, Z1 = 380, y9 = (x, z) => { const e = Math.min(x - X0, X1 - x, z - Z0, Z1 - z), a9 = alt(x, z) - .45; return (a9 > 0 ? a9 * sm(0, 130, e) : a9) - 1.2 * (1 - sm(0, 50, e)); };
  const gm = hill9(K, axis9(X0, X1, -230, 150, 8, 30), axis9(Z0, Z1, -360, 90, 8, 30), y9, 5, () => -.3);
  const holes = [], rect = (x, z, w, h, on = 1) => holes.push([x, z, w, h, on]);
  const rock = K.plain(0xe9dcc0, { rough: .95, side: T.DoubleSide }), paint = (c) => K.plain(c, { rough: .95, side: T.DoubleSide }), dark = K.plain(0x120d0a, { rough: 1, side: T.DoubleSide }), floorM = K.mat('earth', 20, 20, { tile: 5, color: 0xd8c8a4, normal: false });
  const dk = (w, h, x, y, z, ry) => { const m = K.mesh(new T.PlaneGeometry(w, h), dark, x, y, z); m.rotation.y = ry; m.userData.noShadow = 1; return m; };
  /* a sunk court cut in the rock: the open court c = [x, z] of w by l metres, covered porticoes pw wide round it (their roof is the rock itself), D deep; the court sides are the wall with the openings of the porticoes, columns (or pillars) in the opening, the entablature with triglyphs above; stair = [side width] */
  function court(c, w, l, pw, D, o = {}) {
    const [x, z] = c, y0 = L - D, hOp = D - 1.05, mat = o.mat || rock, cols = o.cols || [5, 5, 5, 5], sq = o.sq || [0, 0, 0, 0], cd = o.d || .36, geo = col9(T, hOp, cd, 'doric', 12);
    rect(x - w / 2, z - l / 2, w, l); floor9(K, floorM, [x, z], w + 2 * pw, l + 2 * pw, y0 + .02, 0);
    /* the four sides: [centre u, centre v, length, normal x, normal z, along x, along z] */
    const S = [[x, z - l / 2, w, 0, -1, 1, 0], [x + w / 2, z, l, 1, 0, 0, 1], [x, z + l / 2, w, 0, 1, 1, 0], [x - w / 2, z, l, -1, 0, 0, 1]], tri = [], cl = [], sqs = [];
    S.forEach(([sx, sz, len, nx, nz, ax, az], i) => {
      const cx = sx + nx * pw / 2, cz = sz + nz * pw / 2, a = [cx - ax * len / 2, cz - az * len / 2], b = [cx + ax * len / 2, cz + az * len / 2];
      wallAB9(K, mat, a, b, y0, D - .06, pw, [[0, len - .9, hOp, 0]]);
      if (!(o.stair && i === 3)) dk(len - .9, hOp, sx + nx * (pw + .04), y0 + hOp / 2, sz + nz * (pw + .04), Math.atan2(nx, nz));
      const n = o.cols ? cols[i] : 5, ry = Math.atan2(-az, ax);
      for (let k = 0; k < n; k++) { const t = n > 1 ? -1 + 2 * k / (n - 1) : 0, px = sx + ax * t * (len / 2 - .7) + nx * .55, pz = sz + az * t * (len / 2 - .7) + nz * .55; if (sq[i]) sqs.push([px, y0 + .02 + hOp / 2, pz, ry]); else cl.push([px, y0 + .02, pz, ry]); }
      const nt = Math.round(len / .62); for (let k = 0; k < nt; k++) { const t = -len / 2 + (k + .5) * len / nt; tri.push([sx + ax * t - nx * .03, L - .45 + .02, sz + az * t - nz * .03, Math.atan2(-az, ax)]); }
      beam9(K, mat, [sx - ax * len / 2, sz - az * len / 2], [sx + ax * len / 2, sz + az * len / 2], L - .2, .5, .26, .2);
    });
    if (cl.length) many9(K, geo, st.stucco, cl); if (sqs.length) many9(K, new T.BoxGeometry(o.sqw || .8, hOp, o.sqw || .8), st.stucco, sqs); many9(K, new T.BoxGeometry(.2, .62, .08), K.plain(0x6a5440, { rough: 1 }), tri);
    if (o.well) { const q = o.well; K.mesh(new T.CylinderGeometry(.75, .82, .7, 18), mat, q[0], y0 + .37, q[1]); const d = K.mesh(new T.CircleGeometry(.58, 18), dark, q[0], y0 + .73, q[1]); d.rotation.x = -PI / 2; d.userData.noShadow = 1; }
    if (o.stair) { const [sw, run] = o.stair, ex = x - w / 2 - pw, sx0 = ex - run, n = Math.round(D / .24), tr = run / n; rect(sx0, z - sw / 2, run, sw);
      for (let i = 0; i < n; i++) K.mesh(new T.BoxGeometry(tr, (n - i) * D / n, sw), st.lime, sx0 + (i + .5) * tr, y0 + (n - i) * D / n / 2, z);
      for (const q of [-1, 1]) K.mesh(new T.BoxGeometry(run + .1, D - .06, .5), mat, sx0 + run / 2, y0 + (D - .06) / 2, z + q * (sw / 2 + .25));
    }
  }
  court([0, 0], 9, 9, 2.7, 3.6, { cols: [5, 5, 5, 5], d: .38, well: [-2.6, -2.6], stair: [2.2, 6.5] });
  court([-31, -3.6], 8.6, 8.6, 2.6, 3, { cols: [6, 6, 6, 3], sq: [0, 0, 0, 1], d: .35, sqw: .6, stair: [2.2, 6] });
  court([-44, -100], 9, 9, 3, 5.25, { cols: [3, 3, 3, 3], sq: [1, 1, 1, 1], sqw: 1, well: [0, 0], stair: [2.8, 9.5] });
  court([-16, -263], 9, 9, 2.8, 4, { cols: [4, 4, 4, 4], d: .45, stair: [2.2, 7.5] });
  /* tomb 8: no court; a block of rock left standing, four wings of 3.25 m round it, a built front like a temple on its west side, two stone falcons */
  { const c = [11.4, -63], D = 3.4, y0 = L - D, W = 16, Lz = 12, bw = W - 6.5, bl = Lz - 6.5, tint = paint(0xe6c9a0), flo = floorM;
    rect(c[0] - W / 2, c[1] - Lz / 2, W, Lz); rect(c[0] - bw / 2, c[1] - bl / 2, bw, bl, 0); floor9(K, flo, c, W, Lz, y0 + .02, 0);
    for (const [a, b] of [[[c[0] - W / 2, c[1] - Lz / 2], [c[0] + W / 2, c[1] - Lz / 2]], [[c[0] + W / 2, c[1] - Lz / 2], [c[0] + W / 2, c[1] + Lz / 2]], [[c[0] + W / 2, c[1] + Lz / 2], [c[0] - W / 2, c[1] + Lz / 2]], [[c[0] - W / 2, c[1] + Lz / 2], [c[0] - W / 2, c[1] - Lz / 2]]]) { const dx = b[0] - a[0], dz = b[1] - a[1], ln = Math.hypot(dx, dz), nx = dz / ln, nz = -dx / ln; wallAB9(K, tint, [a[0] - nx * .3, a[1] - nz * .3], [b[0] - nx * .3, b[1] - nz * .3], y0, D - .06, .6); }
    for (const [a, b] of [[[c[0] - bw / 2, c[1] - bl / 2], [c[0] + bw / 2, c[1] - bl / 2]], [[c[0] + bw / 2, c[1] - bl / 2], [c[0] + bw / 2, c[1] + bl / 2]], [[c[0] + bw / 2, c[1] + bl / 2], [c[0] - bw / 2, c[1] + bl / 2]]]) wallAB9(K, tint, a, b, y0, D - .06, .6);
    const fx = c[0] - bw / 2, fy = y0 + .02; wallAB9(K, tint, [fx, c[1] + bl / 2], [fx, c[1] - bl / 2], y0, D - .06, .6, [[0, 1.6, 2.4, 1]]); dk(1.6, 2.4, fx - .32, fy + 1.2, c[1], -PI / 2);
    const fcl = []; for (let i = 0; i < 4; i++) fcl.push([fx - 1.05, fy, c[1] - 2.1 + i * 1.4, PI / 2]); many9(K, col9(T, 2.5, .34, 'doric', 12), st.stucco, fcl); beam9(K, st.lime, [fx - 1.05, c[1] + 2.4], [fx - 1.05, c[1] - 2.4], fy + 2.5, .55, .4, .3);
    { const sh = new T.Shape(); sh.moveTo(-2.7, 0); sh.lineTo(2.7, 0); sh.lineTo(0, .85); sh.closePath(); const p = K.mesh(new T.ShapeGeometry(sh), st.stucco, fx - 1.05, fy + 2.9, c[1]); p.rotation.y = -PI / 2; p.material.side = T.DoubleSide; }
    for (const q of [-1, 1]) { const px = fx - 1.7, pz = c[1] + q * 3.4; K.mesh(new T.BoxGeometry(.6, .6, .6), st.lime, px, fy + .3, pz); const b = K.mesh(new T.SphereGeometry(.22, 10, 8), K.plain(0x8a7a66, { rough: 1 }), px, fy + .85, pz); b.scale.set(.8, 1.1, 1.5); const h = K.mesh(new T.SphereGeometry(.12, 10, 8), K.plain(0x8a7a66, { rough: 1 }), px - .02, fy + 1.12, pz + q * .1); void h; }
  }
  /* the hole in the ground over each court, a picture of the openings */
  { const x0 = -100, z0 = -310, size = 340, N = 2048, k = N / size, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
    for (const [x, z, w, h, on] of holes) { g.fillStyle = on ? '#fff' : '#000'; g.fillRect((x - x0) * k, (z - z0) * k, w * k, h * k); }
    const tx = new T.CanvasTexture(cv); tx.flipY = false; tx.generateMipmaps = false; tx.minFilter = tx.magFilter = T.LinearFilter; const ho = gm.material.userData.hole9; ho.t.value = tx; ho.b.value.set(x0, z0, 1 / size, 1 / size); }
  const LABELS = [[0, L + 4, 0, 'Tomb 3', 'note', 140], [-31, L + 4, -3.6, 'Tomb 4', 'note', 140], [-44, L + 5, -100, 'Tomb 5', 'note', 200], [11.4, L + 4, -63, 'Tomb 8', 'note', 140]];
  return { top: 20, yAt: y9, cut: null, shadowR: 300, shore: 4, landR: 900, land: (x, z) => alt(x, z) > -2.4, labels: LABELS,
    note: { film: 'the light and the shadows.', bar: 'The Tombs of the Kings at Paphos, on the points of OpenStreetMap', say: { 'later-paphos 5': 'the Tombs of the Kings: courts sunk in the rock, each with porticoes of Doric columns round it; Tombs 3 and 4 are seen here, with the stairs that lead down to them' },
      recorded: 'the positions of Tombs 3, 4, 5, 7 and 8 (OpenStreetMap); each court sunk in the living rock with covered porticoes round it, columns or pillars of the Doric order, a frieze of triglyphs and metopes; Tomb 3 with columns without bases and a covered stair in the north-west corner with a well; Tomb 4 with columns 0.35 m across at about 1.60 m centres on three sides and pillars on the entrance side, a court about 3 m deep; Tomb 5 with twelve large pillars, each side with the porticoes nearly 15 m, a court 5.0 to 5.5 m deep, a stair 2.8 m wide and a well in the middle; Tomb 7 with four Doric columns on each side; Tomb 8 without a court: a block of rock with four wings round it, the court 16 by 12 m, the west wing 3.25 m wide, a built front like a temple and two stone falcons; the rock plastered and painted',
      assumed: 'the size of the courts of Tombs 3, 4 and 7 (not published: about 14 m a side with the porticoes, like Tomb 5), the depth of Tombs 3, 7 and 8, the width of the porticoes, the number of columns of Tomb 3 and the size of the pillars; where the stairs lie and how long they are (only that of Tomb 5 is measured); the colour of the plaster; the line of the shore (taken from the boundary of the site; good to about 60 m) and the height of the rock terrace; the form of the temple front and the falcons of Tomb 8; Tombs 1, 2, 6 and 9, the great mound and the quarries are not built' } };
};
/* ===== (26.12.2026, night) WALLS FROM A PUBLISHED PLAN ===== A plan traced by program (before-plans.js) is set up as it is drawn: every outline is pushed up from y0 to y1.
   polys: [{ o: outline, h: [holes] }] in the plan's own metres; P(u, v) gives the place in the scene. The picture on the walls is laid in metres (uvk makes its stones larger or smaller). */
function planWalls9(K, polys, P, y0, y1, mat, uvk = 1) {
  const T = K.THREE, gs = [], V2 = (q) => { const p = P(q[0], q[1]); return new T.Vector2(p[0], -p[1]); };
  for (const q of polys) { const sh = new T.Shape(q.o.map(V2)); for (const h of q.h || []) sh.holes.push(new T.Path(h.map(V2))); const g = new T.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); gs.push(g); }
  if (!gs.length) return null; const g = gs.length > 1 ? mergeGeometries(gs) : gs[0]; if (uvk !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvk, uv.getY(i) * uvk); }
  return K.mesh(g, mat, 0, y0, 0);
}
/* ===== KITION, THE TEMPLE QUARTER AT KATHARI ABOUT 1200 BC, ON ITS MEASURED PLAN (26.12.2026; owner: "placement and design of all the findings has to be true to location") =====
   Walls: traced by program from the plan of Floor III (Braun, Barnes and Manolova 2026, fig. 3, after Karageorghis and Demas 1985, plans V and VII), set to the scale of the excavator's own plan
   (Karageorghis, CRAI 1973, fig. 1), because the printed scale bar of the plan of 2026 makes everything 16 per cent too large (scratchpad kres/kition/findings.md, section 6).
   Frame: u = metres along the long axis of Temple 1 from its west face (bearing 97 degrees), v = metres towards the town wall; the middle of Temple 1 is the middle of the scene.
   From the excavator's reports (read word for word in findings.md): Temple 1 is "une grande cour rectangulaire" with three entrances, its holy-of-holies a corridor in three compartments across the west end,
   "la seule piece couverte de l'edifice"; a basin of 4.60 by 1.80 m and 90 cm deep cut in the rock, a well before the holy-of-holies; the south front of great smooth blocks on a podium, with the ship pictures on
   its OUTER face (seven upright blocks, 1.4 to 1.5 m high and 2.4 to 3.1 m long; 19 pictures published in 1985, by block 1, 3, 5, 1, 4, 2, 3; most 18 to 40 cm long); Temple 2 with a hearth-altar and a table of offerings
   behind a low screen; Temples 4 and 5; Temenos A with its two altars; the workshops between Temple 1 and the town wall (Room 16 with three pillar bases and two doors into Temenos A: plan of 1973);
   the town wall, 2.40 m thick, rough stone to 1.25 m and sun-dried brick above; the wall turns south at the East Gate, Tower B on the south side of the gate.
   Ours (said in the Sources panel): every height; the flat roofs; the doors of the three rooms of the holy-of-holies (one in the middle of each); the form of the ships; the people. Left out, because no plan
   read gives their places: the pillars of the porticoes in Temples 2, 4 and 5, the benches, the pits in the court of Temple 1 (read as a garden by the excavator, doubted in the final report), the furnaces. */
MORE9.kition = function (K) {
  const T = K.THREE, PI = Math.PI, st = stone9(K), F = frame9(-15.5, -12.3, -7 * PI / 180), P = (u, v) => F.p(u, -v), ry = F.ry, Z = (...z) => KITION_WALLS.filter((q) => z.includes(q.z));
  const rub = K.mat('rubble', 1, 1, { tile: 3.2, color: 0xf0e8d8 }), brick = K.mat('mud', 1, 1, { tile: 4, color: 0xe9dcc0 }), ashK = ashlarMaker(K)(1, 1), roofM = K.mat('mud', 1, 1, { tile: 5, color: 0xdccaa4 }), rock = K.mat('earth', 1, 1, { tile: 6, color: 0xf4efe4, normal: false }), blockM = K.plain(0xece3cf, { rough: .85 });
  ashK.color.setHex(0xf6efe0);
  const slab = (pts, y0, y1, m) => planWalls9(K, [{ o: pts, h: [] }], P, y0, y1, m), box = (u, v, lu, lv, y, h, m) => { const q = P(u, v), b = K.mesh(new T.BoxGeometry(lu, h, lv), m, q[0], y + h / 2, q[1]); b.rotation.y = ry; return b; };
  /* made in three goes, so that the film does not stand still while the quarter is set up: the walls now, the rest when the maker calls more[0] and more[1] */
  /* the walls of the plan */
  planWalls9(K, Z('W', 'WZ'), P, 0, 1.25, rub); planWalls9(K, Z('W', 'WZ'), P, 1.25, 5.2, brick); const a1 = K.group.children.length, propsA = []; let aEnd = 0, onlyA = null, onlyB = [], state = 0, roofB = null, openB = false;
  planWalls9(K, Z('T1'), P, 0, 5.2, ashK, .42);
  planWalls9(K, Z('T2', 'T4', 'T5'), P, 0, 1.2, rub); planWalls9(K, Z('T2', 'T4', 'T5'), P, 1.2, 4.2, brick);
  planWalls9(K, Z('P2'), P, 0, 1.2, rub); planWalls9(K, Z('LO'), P, 0, .9, rub);
  planWalls9(K, Z('O'), P, 0, .8, rub); planWalls9(K, Z('O'), P, .8, 3.2, brick);
  /* Room 16 of the workshops after the plan of 1973: its east wall in three pieces with two doorways, its north wall, three pillar bases in a row */
  slab([[22.17, 10.88], [23.27, 10.88], [23.27, 9.13], [22.17, 9.13]], 0, 3.2, brick); slab([[22.46, 7.51], [23.32, 7.51], [23.32, 3.65], [22.46, 3.65]], 0, 3.2, brick); slab([[22.36, 1.86], [23.83, 1.86], [23.83, -.06], [22.36, -.06]], 0, 3.2, brick);
  slab([[23.34, 10.82], [23.48, 9.61], [16.11, 8.78], [15.97, 9.99]], 0, 3.2, brick);
  for (const [u, v] of [[19.65, 9.01], [19.87, 5.89], [19.77, 2.73]]) { box(u, v, .7, .7, 0, .3, blockM); const q = P(u, v); K.mesh(new T.CylinderGeometry(.17, .2, 2.9, 10), st.wood, q[0], 1.75, q[1]); }
  const part2 = () => {
  /* Temple 1: the floor of rock, the roof over the three rooms of the holy-of-holies with a lintel over each door, the basin, the well */
  slab([[-.1, 0], [30.8, .2], [30.7, -21.4], [-.2, -21.1]], 0, .05, rock);
  slab([[-.45, .3], [5.8, .25], [5.65, -20.5], [-.5, -21.5]], 5.2, 5.5, roofM);
  for (const v of [-4.35, -9.7, -14.9]) box(4.95, v, 1.9, 1.24, 2.3, 2.9, ashK);
  pool9(K, st, P(16.28, -6.1), 4.6, 1.8, ry, 0, { rim: .28 });
  const well = (u, v, r) => { const q = P(u, v), g = new T.CylinderGeometry(r + .22, r + .26, .5, 18, 1, true); K.mesh(g, st.lime2, q[0], .25, q[1]); const top = new T.RingGeometry(r, r + .22, 18); top.rotateX(-PI / 2); K.mesh(top, st.lime, q[0], .5, q[1]); const d = new T.CircleGeometry(r, 18); d.rotateX(-PI / 2); K.mesh(d, st.dark, q[0], .2, q[1]).userData.noShadow = 1; };
  well(9.22, -8.8, .45); well(7.24, 8.26, .4); well(7.86, 3.63, .4);
  box(4.66, 6.87, 1.4, 2.8, 0, .55, rub); /* the bench or pier in workshop 12 */
  /* workshop 12, not roofed, with benches along its east and west walls; remains of hearths, bellows, clay crucibles and copper slag mixed with ash lay on its floors (Karageorghis 1973, p. 527): one hearth, two crucibles and a heap of slag stand for them; where in the room they lay is not recorded */
  box(2.2, 5.2, .5, 7.6, 0, .45, rub); box(8.45, 7.2, .5, 4.6, 0, .45, rub);
  { const q = P(5.3, 2.9), fire = K.plain(0xff8a3a, { rough: 1 }); const ring = K.mesh(new T.CylinderGeometry(.55, .6, .28, 14, 1, true), st.lime2, q[0], .14, q[1]); const top = new T.RingGeometry(.4, .55, 14); top.rotateX(-PI / 2); K.mesh(top, st.lime, q[0], .28, q[1]); const coal = new T.CircleGeometry(.4, 14); coal.rotateX(-PI / 2); K.mesh(coal, fire, q[0], .2, q[1]).userData.noShadow = 1;
    for (const [u, v] of [[6.15, 3.3], [6.3, 2.6]]) { const b = P(u, v); K.mesh(new T.CylinderGeometry(.14, .09, .16, 10), K.plain(0xb9835c, { rough: 1 }), b[0], .08, b[1]); }
    let sd = 5; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, slag = K.plain(0x4a433e, { rough: 1 }), list = []; for (let i = 0; i < 26; i++) { const a = rn() * TAU, r = Math.sqrt(rn()) * .7, b = P(6.3 + Math.cos(a) * r, .95 + Math.sin(a) * r * .7), s = .1 + rn() * .14; list.push([b[0], s * .45 + (.7 - r) * .22, b[1], rn() * 3, s, s * .8, s]); } many9(K, new T.DodecahedronGeometry(1, 0), slag, list); }
  /* the south front: a podium, on it the seven upright blocks, and on their outer faces the ships, scratched small (most 18 to 40 cm long) */
  box(13, -20.86, 20.9, .7, 0, .3, blockM);
  { const ends = [2.94, 6.05, 9.08, 12.12, 15.09, 17.85, 20.27, 23.1], count = [1, 3, 5, 1, 4, 2, 3], PX = 200; let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 7; i++) { const u0 = ends[i] + .012, u1 = ends[i + 1] - .012, len = u1 - u0, um = (u0 + u1) / 2; box(um, -20.56, len, .5, .3, 1.45, blockM);
      const cv = document.createElement('canvas'); cv.width = Math.round(len * PX); cv.height = Math.round(1.45 * PX); const c = cv.getContext('2d'); c.fillStyle = '#ece3cf'; c.fillRect(0, 0, cv.width, cv.height);
      for (let k = 0; k < 260; k++) { c.fillStyle = 'rgba(' + (rnd() < .5 ? '120,100,70' : '255,250,235') + ',' + (.008 + rnd() * .02).toFixed(3) + ')'; c.beginPath(); c.arc(rnd() * cv.width, rnd() * cv.height, 3 + rnd() * 16, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(96,76,52,.9)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round';
      for (let n = 0; n < count[i]; n++) { const L = (.2 + rnd() * .22) * PX, H = L * (.42 + rnd() * .2), x = cv.width * (n + .5) / count[i] + (rnd() - .5) * 20, y = cv.height * (.38 + rnd() * .36);
        c.beginPath(); c.moveTo(x - L / 2, y - H * .5); c.quadraticCurveTo(x - L * .45, y, x - L * .22, y); c.lineTo(x + L * .24, y); c.quadraticCurveTo(x + L * .46, y - H * .04, x + L / 2, y - H * .62); c.stroke();
        c.beginPath(); c.moveTo(x - L * .3, y + H * .07); c.lineTo(x + L * .3, y + H * .07); c.stroke();
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - H); c.moveTo(x - L * .27, y - H * .9); c.lineTo(x + L * .27, y - H * .9); c.moveTo(x, y - H); c.lineTo(x - L * .44, y - H * .3); c.moveTo(x, y - H); c.lineTo(x + L * .44, y - H * .38); c.stroke();
        if (n < count[i] - 1) { c.fillStyle = 'rgba(96,76,52,.85)'; for (let d = 0; d < 5; d++) { c.beginPath(); c.arc(x + L * .62 + d * 9, y + H * .12, 1.7, 0, TAU); c.fill(); } } }
      const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const q = P(um, -20.815), m = K.mesh(new T.PlaneGeometry(len, 1.45), K.formed(new T.MeshStandardMaterial({ map: tx, roughness: .85, metalness: 0 })), q[0], .3 + .725, q[1]); m.rotation.y = ry; m.userData.noShadow = 1; } }
  /* the south-east entrance: two low steps up from the street and a sill; the threshold of the north-east entrance */
  box(27.05, -22.55, 4.2, .5, 0, .12, blockM); box(27.05, -22.05, 4.2, .5, 0, .24, blockM); box(27.15, -20.4, 4, 1.6, 0, .3, blockM); box(33.85, -3.4, .5, 3.7, 0, .07, rub);
  };
  const part3 = () => {
  /* Temple 2: the hearth-altar with its ashes and the table of offerings; Temple 5: the hearth-altar "in the central part" */
  box(36.07, -18.94, 1.3, 1.3, 0, .32, rub); box(36.07, -18.94, .9, .9, .32, .03, st.dark); box(37.36, -21.97, 1.1, .9, 0, .35, blockM);
  { const q = P(66.6, -22.4); K.mesh(new T.CylinderGeometry(.75, .8, .3, 20), rub, q[0], .15, q[1]); K.mesh(new T.CylinderGeometry(.55, .55, .03, 20), st.dark, q[0], .315, q[1]); }
  /* Temenos A: the oval altar for burnt offerings and the built altar of cut stone with the horns of consecration (plan of 1973) */
  { const q = P(28.19, 7.54), a = K.mesh(new T.CylinderGeometry(.75, .8, .3, 20), rub, q[0], .15, q[1]); a.scale.set(1.3, 1, .85); a.rotation.y = ry; const b = K.mesh(new T.CylinderGeometry(.5, .5, .03, 20), st.dark, q[0], .315, q[1]); b.scale.set(1.3, 1, .85); b.rotation.y = ry; }
  box(27.08, 4.17, 1.4, 1.1, 0, 1, blockM); box(27.08, 4.17, 1.6, 1.3, 1, .12, blockM); box(26.55, 4.17, .22, .9, 1.12, .5, blockM); box(27.61, 4.17, .22, .9, 1.12, .5, blockM); box(27.08, 4.17, .84, .9, 1.12, .16, blockM);
  /* flat roofs of earth where the plan has closed rooms: the workshops beside Temple 1, Room 35, the two buildings west of the temple, the holy-of-holies of Temples 4 and 5 */
  slab([[9.3, 10.75], [16.1, 11.2], [17.75, .15], [9.3, .15]], 3.2, 3.45, roofM); slab([[16.2, 10.1], [23.45, 10.95], [23.95, .1], [17.6, .1]], 3.2, 3.45, roofM);
  slab([[36.4, 10.3], [43.55, 8.0], [43.5, 3.9], [36.7, 4.8]], 3.2, 3.45, roofM);
  slab([[-8.4, 7.4], [-.3, 7.2], [-.2, .9], [-8.1, .9]], 3.2, 3.45, roofM); /* the small stores north-west of the temple */
  /* the court west of the temple (plan of 1973): a round kiln of sun-dried brick for bone ash, 3.6 m across, and a round pit of 2.2 m */
  { const q = P(-8.7, -.09), g = new T.CylinderGeometry(1.8, 1.8, 1.1, 28, 1, true), kb = K.mat('mud', 11, 1.1, { tile: 4, color: 0xe2d2b4, side: T.DoubleSide }); K.mesh(g, kb, q[0], .55, q[1]); const g2 = new T.CylinderGeometry(1.25, 1.25, 1.1, 28, 1, true); K.mesh(g2, kb, q[0], .55, q[1]); const top = new T.RingGeometry(1.25, 1.8, 28); top.rotateX(-PI / 2); K.mesh(top, K.mat('mud', 3.6, 3.6, { tile: 4, color: 0xe2d2b4 }), q[0], 1.1, q[1]); const ash = new T.CircleGeometry(1.25, 28); ash.rotateX(-PI / 2); K.mesh(ash, K.plain(0x8f887c, { rough: 1 }), q[0], .12, q[1]).userData.noShadow = 1;
    const r = P(-1.86, -1.17), rim = new T.RingGeometry(1.1, 1.3, 24); rim.rotateX(-PI / 2); K.mesh(rim, st.lime, r[0], .07, r[1]).userData.noShadow = 1; const pit = new T.CircleGeometry(1.1, 24); pit.rotateX(-PI / 2); K.mesh(pit, K.plain(0x6f685e, { rough: 1 }), r[0], .06, r[1]).userData.noShadow = 1; }
  slab([[-8.6, -4.8], [-.6, -4.5], [-.5, -9.15], [-8.7, -9.45]], 3.2, 3.45, roofM); slab([[-8.2, -13.1], [-1.4, -12.9], [-.9, -21.6], [-7.9, -21.95]], 3.2, 3.45, roofM);
  slab([[58.9, -15.0], [61.5, -15.8], [60.75, -24.3], [57.3, -25.1]], 4.2, 4.45, roofM);
  /* people: in the court by the basin, at the altars, in the street, and one who scratches a ship into the south front */
  const who = (u, v, face, o = {}) => K.person({ at: P(u, v), face, ...o });
  who(11.3, -21.5, 173, {}); who(16.4, -22.6, 160, { woman: true }); who(19.5, -9.2, 250, {}); who(21, -8.2, 110, { woman: true }); who(12, -4.2, 160, {});
  who(29.6, 6.6, 300, {}); who(30.4, 4.2, 280, { woman: true }); who(37.9, -19.6, 265, {}); who(4.4, 3.2, 110, {}); who(6.9, 5.6, 200, { woman: true }); who(64.5, -20.5, 100, { woman: true });
  K.person({ at: P(40, -29.5), walk: [P(52, -30.5), P(20, -27), P(-4, -24.5)], speed: .9 }); K.person({ at: P(56, -9), walk: [P(70, -16), P(84, -22.5), P(92, -24)], speed: .85, woman: true });
  propsA.push(K.prop('planter_pot_clay', ...P(3.2, 2.2), 1.5, 1), K.prop('planter_pot_clay', ...P(3.4, 3.6), 1.3, 2), K.prop('jug_01', ...P(36.4, -21.2), 1.4, .4), K.prop('wicker_basket_01', ...P(11.2, 1.4), 1, .6));
  };
  /* ===== THE SAME GROUND AFTER ABOUT 850 BC: THE PHOENICIAN TEMPLE OF ASTARTE (its first state, Floor 3), on the excavator's measured plans (Karageorghis, CRAI 1969, fig. 2, and BCH 94, 1970, fig. 101) =====
     "un grand edifice rectangulaire, mesurant 35 metres d'Est en Ouest sur 22 du Nord au Sud"; the Phoenicians kept the north and east walls of the old court, took out its inner south wall and made the old
     south front the south wall of one hall; "quatre rangees de colonnes de sept colonnes chacune", their stone bases of 90 by 75 cm with a socket for a wooden column (all 28 places measured); the holy room
     "18 m. 60 de longueur et 2 m. 50 de largeur" behind a wall with three openings reached "par trois montees d'escaliers", its floor about 1 m higher; two piers of 2.20 by 1.80 m beside the middle opening,
     about 1 m high as found; a slab with three holes (a table of offerings); "deux entrees": one on the east "comportant une sorte de propylee", one on the south with a ramp.
     Ours: the height of the walls and columns, the flat roof and its beams, the height of the piers above what was found. Temples 4 and 5 were rebuilt smaller at that time; no plan of that was read: not drawn. */
  const partB = () => { aEnd = K.group.children.length; const HB = 6.5, HP = 4.6, wall = (pts, h) => { const m = planWalls9(K, [{ o: pts, h: [] }], P, 0, h, ashK, .42); return m; };
    wall([[0, 0], [31.16, 0], [31.16, -1.79], [0, -1.79]], HB); wall([[0, -1.79], [1.95, -1.79], [1.95, -20.3], [0, -20.3]], HB); wall([[0, -20.3], [25.56, -20.3], [25.56, -21.99], [0, -21.99]], HB); wall([[29.05, -20.3], [31.16, -20.3], [31.16, -21.99], [29.05, -21.99]], HB);
    wall([[29.5, -5.73], [31.16, -5.73], [31.16, -20.3], [29.5, -20.3]], HB); wall([[31.16, 0], [34.16, 0], [34.16, -1.79], [31.16, -1.79]], HP); wall([[31.16, -5.73], [34.11, -5.73], [34.11, -7.13], [31.16, -7.13]], HP);
    for (const [v0, v1] of [[-1.79, -5.09], [-6.51, -10.49], [-11.8, -15.48], [-16.84, -20.3]]) wall([[4.47, v0], [5.9, v0], [5.9, v1], [4.47, v1]], HB);
    /* over each opening the wall goes on: the three doors of the holy room, the east door, the south door */
    for (const [v0, v1] of [[-5.09, -6.51], [-10.49, -11.8], [-15.48, -16.84]]) box(5.185, (v0 + v1) / 2, 1.43, v0 - v1, 3.5, HB - 3.5, ashK);
    box(30.33, -3.76, 1.66, 3.94, 4, HB - 4, ashK); box(27.305, -21.145, 3.49, 1.69, 4, HB - 4, ashK);
    /* floors: the hall, the holy room 1 m higher, three flights of four steps, the ramp before the south door */
    slab([[1.95, -1.79], [29.5, -1.79], [29.5, -20.3], [1.95, -20.3]], 0, .05, rock); slab([[1.95, -1.79], [4.47, -1.79], [4.47, -20.3], [1.95, -20.3]], 0, 1, blockM); slab([[25.56, -21.99], [29.05, -21.99], [29.73, -24.57], [24.94, -24.57]], 0, .08, rub);
    for (const [v0, v1] of [[-5.09, -6.51], [-10.49, -11.8], [-15.48, -16.84]]) { box(5.185, (v0 + v1) / 2, 1.43, v0 - v1, 0, 1, blockM); for (let k = 0; k < 3; k++) box(6.05 + k * .3, (v0 + v1) / 2, .3, v0 - v1, 0, .75 - k * .25, blockM); }
    /* the 28 wooden columns on their stone bases, four beams along the rows, the roof; the porch at the east door */
    const BASES = [8.55, 11.77, 15.01, 17.96, 20.96, 24.01, 27.03], ROWS = [-4.82, -8.28, -13.45, -17.03], cols = [], bases = [];
    for (const v of ROWS) for (const u of BASES) { const q = P(u, v); bases.push([q[0], .1, q[1], ry, .9, .2, .75]); cols.push([q[0], .2 + (HB - .55) / 2, q[1], 0, 1, HB - .55, 1]); }
    many9(K, new T.BoxGeometry(1, 1, 1), blockM, bases); many9(K, new T.CylinderGeometry(.19, .23, 1, 12), st.wood, cols);
    for (const v of ROWS) box(17.7, v, 23.6, .34, HB - .35, .35, st.wood);
    roofB = slab([[-.3, .3], [31.46, .3], [31.46, -22.29], [-.3, -22.29]], HB, HB + .4, roofM); slab([[31.3, .25], [34.45, .25], [34.4, -7.4], [31.3, -7.4]], HP, HP + .3, roofM);
    /* the two piers beside the middle opening (as high as they were found) and the slab with three holes */
    box(8.04, -9.36, 2.2, 1.8, 0, 1, ashK); box(8.02, -12.35, 2.2, 1.8, 0, 1, ashK); box(12.63, -12.02, 2.26, .78, 0, .3, blockM);
    for (const u of [11.95, 12.63, 13.31]) { const q = P(u, -12.02), d = new T.CircleGeometry(.13, 12); d.rotateX(-PI / 2); K.mesh(d, st.dark, q[0], .305, q[1]).userData.noShadow = 1; }
    onlyB = K.group.children.slice(aEnd); for (const o of onlyB) o.visible = false;
  };
  /* which state stands: 0 = about 1200 BC, 1 = the Phoenician temple (the town wall stays) */
  const show = (b, open) => { b = b ? 1 : 0; open = !!open; if (b === state && open === openB) return; if (b !== state) { state = b; if (!onlyA) onlyA = K.group.children.slice(a1, aEnd).filter((o) => o.isMesh).concat(propsA); for (const o of onlyA) o.visible = !b; for (const o of onlyB) o.visible = !!b; } openB = open; if (roofB) roofB.visible = !!state && !open; }; /* open: the roof of the hall is taken off, so that the columns can be seen from above (the beams stay) */
  const L = (u, v, y, text, far) => { const q = P(u, v); return [q[0], y, q[1], text, 'note', far]; };
  return { P, show, more: [part2, part3, partB], labels: [L(17, -8, 7.2, 'The largest temple: a walled court, 34 by 22 m', 3000), L(13, -20.9, 3.2, 'Ships scratched into the great blocks', 90), L(40, 6, 14, 'The temples, against the northern wall', 3000),
    L(16.3, -6.1, 2.2, 'A basin cut into the rock', 300), L(2.6, -10.5, 7.4, 'Three rooms for the god, under the only roof', 300), L(13, 6, 5.4, 'Workshops for copper', 300), L(86, -23, 8, 'The East Gate', 3000), L(32.6, -3.76, 6.4, 'The temple of Astarte: one hall of 35 by 22 m', 300), L(17, -6.5, 8.4, 'Four rows of seven wooden columns', 300), L(3.2, -11.1, 8.2, 'Three doorways lead up to the holy room', 300)] };
};
/* ===== (27.12.2026) TAMASSOS ABOUT 550 BC: THE TWO ROYAL TOMBS, FROM THEIR PUBLISHED SURVEYS =====
   H.-G. Buchholz, H. Matthaeus, K. Walcher, "The royal tombs of Tamassos. State of research and perspectives", Cahiers du Centre d'Etudes Chypriotes 32, 2002, figs 1 and 2 (plan and sections of Royal Tomb 12 and
   Royal Tomb 5 with every measure written in). "They are characterised by a stepped dromos and a rectangular chamber with a gabled roof."
   Tomb 5: a stair of 11 risers of 19.4 cm (3.78 m long, top at +2.14 m), a landing of 1.17 m, a porch of 0.78 m under a covering slab, a doorway 0.67 m deep and 1.38 m high, an antechamber of 3.19 by 2.80 m
   with a niche on each side, an inner doorway 0.70 m deep, a burial chamber of 3.17 by 2.80 m with a stone coffin of 2.42 by 1.26 m across the back; side walls 1.66 m, ridge 2.56 m; the ceiling carved as round logs.
   Tomb 12: 12 risers of 18.2 cm (3.95 m, top at +2.19 m), a landing of 1.00 m, a porch of 1.06 m and 1.88 m wide, a doorway 0.51 m deep and 0.86 m wide, one chamber of 3.54 by 2.64 m, side walls 1.21 m,
   ridge 2.33 m, a stone coffin of 2.22 by 1.14 by 0.83 m across the back. In both the stair widens downward (about 1.56 m at the top, 2.4 m at the foot) and a pilaster with a curled capital stands on each side of the porch.
   Places (scratchpad kres/tamassos/findings.md): Tomb 5 at 35.02985 N, 33.24486 E (about 4 m), Tomb 12 23.5 m east and 8.2 m north of it; the long axis of Tomb 12 runs 153 to 333 degrees.
   Ours (said in the Sources panel): the stair at the south-south-east end (probable, not settled by the survey), Tomb 5 parallel to Tomb 12, the low mounds of earth over the chambers, the width and height of the
   door of Tomb 12 above what is written, the form of the carving on pilasters and false windows (after the survey drawings, simplified), the people.
   Scene: x across (to the west-south-west), z along the tombs from the stair to the chamber (bearing 333); the middle of Tomb 5 is the middle of the scene. Lifted by 2.6 m: floors lie below the ground of the place. */
SCENES.tamassostombs = function (K) {
  const T = K.THREE, PI = Math.PI, st = stone9(K), cl = (v) => Math.max(0, Math.min(1, v)), L = 2.6;
  K.group.rotation.y = 207 * PI / 180;
  const ashT = ashlarMaker(K)(1, 1), slabM = K.plain(0xe9e0cc, { rough: .9 }), stoneM = K.plain(0xefe7d5, { rough: .85 }), stoneD = K.plain(0xefe7d5, { rough: .85, side: T.DoubleSide });
  ashT.color.setHex(0xf4ecdc);
  const Pid = (u, v) => [u, v], prism = (pts, y0, y1, m = ashT, k = .8) => planWalls9(K, [{ o: pts, h: [] }], Pid, y0, y1, m, k), bx = (x, y0, z, lx, h, lz, m) => K.mesh(new T.BoxGeometry(lx, h, lz), m, x, y0 + h / 2, z);
  const TOMBS = [{ x: 0, z0: -6.88, D: 2.14, n: 11, tread: .378, land: 1.17, porch: .78, pw: .94, ph: 1.75, door: [.67, .9, 1.38], rooms: [[3.19, 2.8, 1], [3.17, 2.8, 0]], inner: [.7, .9, 1.4], wallH: 1.66, ridge: 2.56, sarc: [2.42, 1.26, .89], mound: [10.6, 5.5, 4.3, 2] },
    { x: -24.66, z0: -8.54, D: 2.19, n: 12, tread: .359, land: 1, porch: 1.06, pw: .94, ph: 1.6, door: [.51, .86, 1.15], rooms: [[3.54, 2.64, 0]], inner: null, wallH: 1.21, ridge: 2.33, sarc: [2.22, 1.14, .83], mound: [8.7, 3.6, 4, 1.3] }];
  const HO = 1.75, y9 = (x, z) => { const e = 96 - Math.hypot(x + 12, z), q = cl(e / 62), n = Math.sin(x / 9) * Math.cos(z / 8) * .12 * cl((Math.min(Math.hypot(x, z), Math.hypot(x + 24.66, z + 3.36)) - 15) / 10); return (L + n) * q * q * (3 - 2 * q) - L - .8 * (1 - cl(e / 14)); };
  for (const o of TOMBS) { const Ls = (o.n - 1) * o.tread; o.s2 = Ls + o.land; o.s3 = o.s2 + o.porch; o.s4 = o.s3 + o.door[0]; let s = o.s4; o.rs = []; o.rooms.forEach((r, i) => { o.rs.push([s, s + r[0]]); s += r[0]; if (i < o.rooms.length - 1) s += o.inner[0]; }); o.sEnd = s + .3; o.HW = o.rooms[0][1] / 2 + .3; o.S = (v) => o.z0 + v; }
  /* the ground: a flat place with a little rise and fall; under each tomb, and beside Tomb 5 where the ground is opened for the last sentence, it is let down to the level of the floors; a sheet with the exact openings lies over that */
  const pitOf = (x, z) => { for (const o of TOMBS) if (Math.abs(x - o.x) < 2.7 && z > o.S(-1.2) && z < o.S(o.sEnd + 1.2)) return o.D + .16; const o = TOMBS[0]; return x >= 2.7 && x < 9.3 && z > o.S(o.s3 - 1.2) && z < o.S(o.sEnd + 2.2) ? o.D + .16 : 0; };
  const fine = (a, b, c, d) => { const q = []; for (let v = a; v < c; v += 6) q.push(v); for (let v = c; v < d; v += .6) q.push(v); for (let v = d; v < b; v += 6) q.push(v); q.push(b); return q; };
  const gr = (x, z) => .5 * cl((Math.min(Math.hypot(x, z), Math.hypot(x + 24.66, z + 3.36)) - 9) / 14);
  hill9(K, fine(-110, 86, -30, 11), fine(-98, 98, -12, 11), y9, 5, gr, pitOf);
  const o5 = TOMBS[0], flapZ = [o5.S(o5.s3 - .6), o5.S(o5.sEnd + 1.6)], gm = ground9(K, 1, 1, 5);
  const outline = (o) => [[-HO, o.S(-.35)], [HO, o.S(-.35)], [HO, o.S(o.s3)], [o.HW, o.S(o.s3)], [o.HW, o.S(o.sEnd)], [-o.HW, o.S(o.sEnd)], [-o.HW, o.S(o.s3)], [-HO, o.S(o.s3)]].map((q) => [q[0] + o.x, q[1]]);
  const sheet = (pts, holes) => { const sh = new T.Shape(pts.map((q) => new T.Vector2(q[0], -q[1]))); for (const h of holes) sh.holes.push(new T.Path(h.map((q) => new T.Vector2(q[0], -q[1])))); const g = new T.ShapeGeometry(sh); g.rotateX(-PI / 2); return K.mesh(tint9(g, gr), gm, 0, -.02, 0); };
  /* the sheet: one piece with the two openings; the opening of Tomb 5 takes in a strip beside it, which a second piece (flap) closes until the tomb is shown from the side */
  const FX = 9.9, hole5 = [[-HO, o5.S(-.35)], [HO, o5.S(-.35)], [HO, flapZ[0]], [FX, flapZ[0]], [FX, flapZ[1]], [o5.HW, flapZ[1]], [o5.HW, o5.S(o5.sEnd)], [-o5.HW, o5.S(o5.sEnd)], [-o5.HW, o5.S(o5.s3)], [-HO, o5.S(o5.s3)]];
  sheet([[-31, -12.5], [10.6, -12.5], [10.6, 11.5], [-31, 11.5]], [hole5, outline(TOMBS[1])]);
  const flap = sheet([[HO, flapZ[0]], [FX, flapZ[0]], [FX, flapZ[1]], [o5.HW, flapZ[1]], [o5.HW, o5.S(o5.s3)], [HO, o5.S(o5.s3)]], []);
  /* a pilaster with a curled capital, drawn as carved relief (after the survey drawings) */
  const reliefT = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.fillStyle = '#efe7d5'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(96,82,60,.9)'; c.lineWidth = 3; c.lineCap = 'round'; f(c); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return K.formed(new T.MeshStandardMaterial({ map: t, roughness: .85, metalness: 0 })); };
  const pilM = reliefT(192, 512, (c) => { c.fillStyle = 'rgba(255,252,240,.55)'; c.fillRect(66, 150, 60, 362); c.beginPath(); c.moveTo(66, 512); c.lineTo(66, 150); c.moveTo(126, 512); c.lineTo(126, 150); c.stroke();
    for (const d of [-1, 1]) { c.beginPath(); for (let a = 0; a <= 3.4 * PI; a += .12) { const r = 5 + a * 3.9, x = 96 + d * (44 - Math.cos(a) * r), y = 104 - Math.sin(a) * r; if (a === 0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.beginPath(); c.moveTo(96 + d * 30, 150); c.quadraticCurveTo(96 + d * 34, 128, 96 + d * 62, 132); c.stroke(); }
    c.beginPath(); c.moveTo(74, 150); c.lineTo(96, 96); c.lineTo(118, 150); c.stroke(); c.beginPath(); c.moveTo(20, 40); c.lineTo(172, 40); c.moveTo(20, 28); c.lineTo(172, 28); c.stroke(); });
  /* a false window: a frame, a sill and a low screen of crossed bars */
  const winM = reliefT(256, 256, (c) => { c.strokeRect(22, 22, 212, 212); c.strokeRect(40, 40, 176, 176); c.fillStyle = 'rgba(70,58,42,.5)'; c.fillRect(42, 42, 172, 98); c.beginPath(); c.moveTo(40, 140); c.lineTo(216, 140); c.stroke(); for (let i = 0; i < 4; i++) { const x = 40 + i * 44; c.beginPath(); c.moveTo(x, 140); c.lineTo(x + 44, 216); c.moveTo(x + 44, 140); c.lineTo(x, 216); c.stroke(); } });
  const once = { roofs: [], walls: [], mounds: [], all: [] };
  for (const o of TOMBS) { const D = o.D, r = D / o.n, X = o.x, S = o.S, hw = (s) => .78 + .42 * cl(s / o.s2);
    /* the stair, the landing, the porch, the doorway */
    bx(X, -D - .06, S(-.175), 2.5, D + .06, .35, slabM);
    for (let k = 0; k < o.n - 1; k++) { const top = -(k + 1) * r; bx(X, -D - .06, S((k + .5) * o.tread), 2.5, top + D + .06, o.tread + .004, slabM); }
    bx(X, -D - .2, S((o.s2 - o.land + o.s4) / 2), 2.5, .2, o.s4 - o.s2 + o.land, slabM);
    for (const d of [-1, 1]) { prism([[d * .78, S(-.35)], [d * HO, S(-.35)], [d * HO, S(o.s2)], [d * hw(o.s2), S(o.s2)]].map((q) => [q[0] + X, q[1]]), -D - .1, .04); prism([[d * o.pw, S(o.s2)], [d * HO, S(o.s2)], [d * HO, S(o.s3)], [d * o.pw, S(o.s3)]].map((q) => [q[0] + X, q[1]]), -D - .1, .04);
      const p = K.mesh(new T.PlaneGeometry(Math.min(.62, o.porch - .08), o.ph - .06), pilM, X + d * (o.pw - .012), -D + (o.ph - .06) / 2, S(o.s2 + o.porch / 2)); p.rotation.y = -d * PI / 2; p.userData.noShadow = 1; }
    bx(X, -D + o.ph, S(o.s2 + o.porch / 2), 2 * o.pw + .02, D - o.ph + .04, o.porch, stoneM);
    /* walls across the tomb, each with its gable: the front with the door, the wall between the rooms, the back */
    const gable = (z, depth, door) => { const HW = o.HW, sh = new T.Shape(); sh.moveTo(-HW, 0); if (door) { sh.lineTo(-door[1] / 2, 0); sh.lineTo(-door[1] / 2, door[2]); sh.lineTo(door[1] / 2, door[2]); sh.lineTo(door[1] / 2, 0); } sh.lineTo(HW, 0); sh.lineTo(HW, o.wallH); sh.lineTo(0, o.ridge + .26); sh.lineTo(-HW, o.wallH); sh.closePath(); const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 }); return K.mesh(g, ashT, X, -D, z); };
    gable(S(o.s3), o.door[0], o.door); o.rs.forEach((q, i) => { if (i) gable(S(q[0] - o.inner[0]), o.inner[0], o.inner); }); gable(S(o.sEnd - .3), .3, null);
    bx(X, -D - .2, S((o.s4 + o.sEnd) / 2), 2 * o.HW, .2, o.sEnd - o.s4, slabM);
    /* the long walls; in the antechamber of Tomb 5 a niche with a false window on each side */
    o.rs.forEach((q, i) => { const W = o.rooms[i][1], len = q[1] - q[0], zm = S((q[0] + q[1]) / 2); for (const d of [-1, 1]) { const xw = X + d * (W / 2 + .15), parts = [];
        if (!o.rooms[i][2]) parts.push(bx(xw, -D, zm, .3, o.wallH, len, ashT));
        else { const nw = 1.1, n0 = .42, nh = .92, e = (len - nw) / 2; parts.push(bx(xw, -D, S(q[0] + e / 2), .3, o.wallH, e, ashT), bx(xw, -D, S(q[1] - e / 2), .3, o.wallH, e, ashT), bx(xw, -D, zm, .3, n0, nw, stoneM), bx(xw, -D + n0 + nh, zm, .3, o.wallH - n0 - nh, nw, stoneM));
          parts.push(bx(X + d * (W / 2 + .46 + .08), -D + n0 - .1, zm, .16, nh + .2, nw + .3, stoneM), bx(X + d * (W / 2 + .3), -D + n0 - .1, zm, .34, .1, nw + .3, stoneM), bx(X + d * (W / 2 + .3), -D + n0 + nh, zm, .34, .1, nw + .3, stoneM), bx(X + d * (W / 2 + .3), -D + n0, zm - nw / 2 - .08, .34, nh, .16, stoneM), bx(X + d * (W / 2 + .3), -D + n0, zm + nw / 2 + .08, .34, nh, .16, stoneM));
          const w = K.mesh(new T.PlaneGeometry(nw, nh), winM, X + d * (W / 2 + .455), -D + n0 + nh / 2, zm); w.rotation.y = -d * PI / 2; w.userData.noShadow = 1; parts.push(w); }
        if (o === o5 && d > 0) once.walls.push(...parts); } });
    /* the roof: two slopes of stone slabs, their underside carved as round logs lying side by side */
    const z0 = S(o.s3), z1 = S(o.sEnd), y0 = -D + o.wallH, y1 = -D + o.ridge + .05, ang = Math.atan2(y1 - y0, o.HW), sl = Math.hypot(o.HW, y1 - y0);
    for (const d of [-1, 1]) { const m = d > 0 ? slope9(K, stoneM, [X + o.HW, z0], [X + o.HW, z1], o.HW, y0, y1, .26, .06) : slope9(K, stoneM, [X - o.HW, z1], [X - o.HW, z0], o.HW, y0, y1, .26, .06), gs = [];
      for (const q of o.rs) for (let z = S(q[0]) + .16; z < S(q[1]); z += .29) { const g = new T.CylinderGeometry(.13, .13, sl - .5, 10); g.rotateZ(d < 0 ? ang - PI / 2 : PI / 2 - ang); g.translate(X + d * o.HW / 2, (y0 + y1) / 2 - .02, z); gs.push(g); }
      const logs = K.mesh(mergeGeometries(gs), stoneM, 0, 0, 0); once.all.push(m, logs); if (o === o5 && d > 0) once.roofs.push(m, logs); }
    /* the stone coffin across the back */
    { const zc = S(o.sEnd - .3 - .14 - o.sarc[1] / 2), hb = o.sarc[2] - .13; bx(X, -D, zc, o.sarc[0], hb, o.sarc[1], stoneM); bx(X, -D + hb, zc, o.sarc[0] + .06, .13, o.sarc[1] + .06, slabM); }
    /* the low mound of earth over the chambers */
    { const [c, rz, rx, h] = o.mound, g = new T.SphereGeometry(1, 30, 10, 0, 2 * PI, 0, PI / 2); g.scale(rx, h, rz); const cc = new Float32Array(g.attributes.position.count * 3).fill(1); g.setAttribute('color', new T.BufferAttribute(cc, 3)); const m = K.mesh(g, ground9(K, 2 * rx, 2 * rz, 5), X, -.03, S(c)); once.all.push(m); if (o === o5) once.mounds.push(m); }
  }
  /* people: two at the head of the stair of Tomb 5, one on its landing, two by Tomb 12 */
  K.person({ at: [-2.2, o5.S(-1.2)], face: 60 }); K.person({ at: [-3, o5.S(-2)], face: 40, woman: true }); K.person({ at: [.2, o5.S(o5.s2 - .5)], y: -o5.D, face: 0 }); K.person({ at: [-23.6, TOMBS[1].S(-1.8)], face: 10 }); K.person({ at: [-26.4, TOMBS[1].S(-3)], face: 300, woman: true });
  grove9(K, [[7, y9(7, -16), -16, 5.2, 'olive'], [-9, y9(-9, 14), 14, 4.6, 'olive'], [-33, y9(-33, 9), 9, 5, 'olive'], [-38, y9(-38, -15), -15, 4.4, 'oak'], [14, y9(14, 6), 6, 4.2, 'olive'], [-14, y9(-14, -19), -19, 1.6, 'bush'], [5, y9(5, 17), 17, 1.5, 'bush']]);
  let open = -1; const show = (b) => { b = b ? 1 : 0; if (b === open) return; open = b; flap.visible = !b; for (const m of [...once.roofs, ...once.walls, ...once.mounds]) m.visible = !b; if (typeof window !== 'undefined' && window.SLNOROOF) for (const m of once.all) m.visible = false; }; show(0);
  return { top: 3, lift: L, yAt: y9, cut: null, shadowR: 60,
    labels: [[0, .9, o5.S(1.6), 'A stair of eleven steps, 2.14 m down', 'note', 300], [0, 2.4, o5.S(10), 'A low mound over the chambers', 'note', 300], [-24.66, 2, TOMBS[1].S(8), 'The second tomb: one chamber', 'note', 300],
      [-.94, -.25, o5.S(o5.s2 + .4), 'A pilaster with a curled capital, on each side', 'note', 40], [0, 1.2, o5.S(o5.s2 + .4), 'The porch, under one great slab', 'note', 40],
      [-1.5, .9, o5.S(8), 'A false window in each side wall', 'note', 60], [-1, 1.1, o5.S(11.6), 'The roof: stone carved like round logs', 'note', 60], [0, -.6, o5.S(12.6), 'The stone coffin', 'note', 60]],
    note: { say: { 'later-tamassos 1': 'the two royal tombs of Tamassos as surveyed: a stair between walls of cut stone leads down to each, and the chambers lie under the ground', 'later-tamassos 2': 'Royal Tomb 5: a stair of 11 steps, 3.78 m long and 2.14 m deep, widening downward, a landing, and a porch of 0.78 m under a covering slab with a carved pilaster on each side',
        'later-tamassos 3': 'Royal Tomb 5 opened along its side: an antechamber of 3.19 by 2.80 m with a false window in each side wall, a burial chamber of 3.17 by 2.80 m with a stone coffin of 2.42 by 1.26 m, side walls 1.66 m and ridge 2.56 m high, the ceiling carved as round logs' },
      film: 'the tone of the stone, the light and the shadows.', bar: 'the two royal tombs of Tamassos, built of cut stone and sunk into the ground, as surveyed (Buchholz, Matthaeus and Walcher 2002)',
      recorded: 'Royal Tomb 5 and Royal Tomb 12 of Tamassos after their published surveys (Buchholz, Matthaeus and Walcher 2002, figs 1 and 2): Tomb 5 with a stair of 11 risers of 19.4 cm (3.78 m long, 2.14 m deep), a landing of 1.17 m, a porch of 0.78 m under a covering slab, a doorway 0.67 m deep and 1.38 m high, an antechamber of 3.19 by 2.80 m with a niche on each side, an inner doorway 0.70 m deep, a burial chamber of 3.17 by 2.80 m and a stone coffin of 2.42 by 1.26 m across its back, side walls 1.66 m and ridge 2.56 m high, the ceiling carved as round logs; Tomb 12 with 12 risers of 18.2 cm (3.95 m, 2.19 m deep), a porch 1.88 m wide, a doorway 0.86 m wide, one chamber of 3.54 by 2.64 m, side walls 1.21 m and ridge 2.33 m, a stone coffin of 2.22 by 1.14 by 0.83 m; in both the stair widens downward and a pilaster with a curled capital stands on each side of the porch; the tombs lie 23.5 m apart, north of the town, beside a main road; their finds date them to about 625 to 480 BC.',
      assumed: 'which end the stair is at (the survey of Tomb 12 gives the long axis as 153 to 333 degrees; the stair is drawn at the south-south-east end, which is probable but not settled), that Tomb 5 lies parallel to Tomb 12, the low mounds of earth over the chambers, the height of the door of Tomb 12, the form of the carving on the pilasters and the false windows (after the survey drawings, simplified), the trees and the people. For the last picture the ground beside Tomb 5, its mound, one side wall and one slope of its roof are taken away, so that the inside can be seen. Tomb 4 and the destroyed Tomb 11 of the same burial ground, and the six stone lions and sphinxes found between the tombs in 1997, have no measured place and are not drawn.' },
    update(dt, form, step) { show(step >= 3); } };
};
/* ===== (27.12.2026) a tiled roof over a room given by its outline ([x, z] points): four slopes over the room's own rectangle, the ridge along its long side ===== */
function roofOver9(T, pts, y, o = {}) {
  const n = pts.length; let cx = 0, cz = 0; for (const p of pts) { cx += p[0] / n; cz += p[1] / n; } let sxx = 0, szz = 0, sxz = 0; for (const p of pts) { const dx = p[0] - cx, dz = p[1] - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
  const th = o.th != null ? o.th : .5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(th), uz = Math.sin(th); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const p of pts) { const dx = p[0] - cx, dz = p[1] - cz, a = dx * ux + dz * uz, b = -dx * uz + dz * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  const ov = o.over != null ? o.over : .55; a0 -= ov; a1 += ov; b0 -= ov; b1 += ov; const la = a1 - a0, lb = b1 - b0, long = la >= lb, hw = Math.min(la, lb) / 2, rise = o.rise != null ? o.rise : hw * .4, ma = (a0 + a1) / 2, mb = (b0 + b1) / 2;
  const W = (a, b, yy) => [cx + a * ux - b * uz, yy, cz + a * uz + b * ux], c = [W(a0, b0, y), W(a1, b0, y), W(a1, b1, y), W(a0, b1, y)], r0 = long ? W(a0 + hw, mb, y + rise) : W(ma, b0 + hw, y + rise), r1 = long ? W(a1 - hw, mb, y + rise) : W(ma, b1 - hw, y + rise);
  const tri = long ? [[c[0], c[1], r1], [c[0], r1, r0], [c[1], c[2], r1], [c[2], c[3], r0], [c[2], r0, r1], [c[3], c[0], r0]] : [[c[0], c[1], r0], [c[1], c[2], r1], [c[1], r1, r0], [c[2], c[3], r1], [c[3], c[0], r0], [c[3], r0, r1]], v = [];
  for (const t of tri) { const [p, q, r] = t, nx = (q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]), ny = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); const up = ny >= 0 ? [p, q, r] : [p, r, q]; for (const e of up) v.push(e[0], e[1], e[2]); }
  return v;
}
/* ===== KOURION, THE SANCTUARY OF APOLLO HYLATES ABOUT AD 200 (owner, 26.12.2026: the missing buildings of Kourion) =====
   Walls: traced by program from Plan I of G. H. McFadden, "Kourion: The Apollo Baths", University Museum Bulletin XIV no. 4, 1950 (before-plan-apollo.js). The sizes and parts below are read in the research
   (scratchpad kres/kourion_roman/findings.md, sections 2.6 to 2.17, every quotation checked there): the temple "13.50 metres long by 8.35 metres wide" with "a stairway of eleven steps" and four columns in front;
   the street of "some 74 metres" from the paved square to the temple; the South Building of "60 metres long by 18 metres wide", five halls completed in AD 102, behind a Doric portico that ran between the two gates
   (62 m on the plan); the north-west building of "35 by 15 metres", two naves, reached by a stair of fifteen steps; the gate on the Paphos road with the West Building of seven rooms; the priest's house round a court;
   the baths outside the wall on the east; the round monument of 18 m "for processions or dances around a grove of sacred trees" (its place and the seven tree pits after the site's own plan and OpenStreetMap);
   the old altar in the open court east of the street; the precinct wall as on the plan; the palaestra south-east, a court of 17.6 by 12.1 m with walks round it (outline of OpenStreetMap).
   Ours (said in the Sources panel): every height (no source gives one), the rise of the ground to the north (the sources say only that it rises), the hipped roofs of tiles (tiles are recorded for the South and West
   Buildings), the number of columns of the portico and of the palaestra, the plain capitals. Left out: the two columns of the gate's porch and the Kourion Gate (no measured place), the rooms inside the palaestra,
   the building with the marble floor west of the street (the plan of 1950 does not say what it is; the round monument was dug there later). */
SCENES.kourionapollo = function (K) {
  const T = K.THREE, PI = Math.PI, st = stone9(K), cl = (v) => Math.max(0, Math.min(1, v)), S = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, L = 3;
  const g = (x, z) => 3.2 * S(18, -70, z) + 1.4 * S(-40, -78, x) * S(15, -20, z), y9 = (x, z) => { const e = 240 - Math.hypot(x, z + 10), q = cl(e / 120), n = Math.sin(x / 17) * Math.cos(z / 19) * .25 * cl((Math.hypot(x, z + 10) - 110) / 40); return (L + g(x, z) + n) * q * q * (3 - 2 * q) - L - .8 * (1 - cl(e / 30)); };
  const ax = (a, b, c, d) => { const o = []; for (let v = a; v < c; v += 14) o.push(v); for (let v = c; v < d; v += 3) o.push(v); for (let v = d; v < b; v += 14) o.push(v); o.push(b); return o; };
  const inside = (x, z) => x > -84 && x < 64 && z > -100 && z < 62, far = (x, z) => Math.max(-84 - x, x - 64, -100 - z, z - 62);
  hill9(K, ax(-250, 250, -90, 70), ax(-260, 240, -106, 68), y9, 5, (x, z) => (inside(x, z) ? 0 : .75 * cl(far(x, z) / 30)));
  const plaster = K.mat('mud', 1, 1, { tile: 5, color: 0xf3ecdc }), tileM = K.plain(0xb3623e, { rough: .9, side: T.DoubleSide }), Pid = (u, v) => [u, v], Z = (...z) => APOLLO_WALLS.filter((q) => z.includes(q.z));
  const walls = (zone, y0, y1) => { planWalls9(K, Z(zone), Pid, y0, y1, plaster); planWalls9(K, Z(zone + 'L'), Pid, Math.max(y0, y1 - (y1 - y0 > 5 ? 2.4 : 1.7)), y1, plaster); };
  const roofs = [], roofOf = (pts, y, o) => roofs.push(...roofOver9(T, pts, y, o)), box = (F, u, w, lu, lw, y, h, m) => { const q = F.p(u, w), b = K.mesh(new T.BoxGeometry(lu, h, lw), m, q[0], y + h / 2, q[1]); b.rotation.y = F.ry; return b; };
  /* floors of the buildings above the paved square (0): north-west building 3 m (fifteen steps), the others on the ground where they stand */
  const FA = 3, FW = .5, FE = .5, FB = .4, HA = 5.5, HW = 5.6, HS = 5.5, HE = 4, HB = 4.6;
  walls('TA', -1, FA + HA); walls('WB', -1, FW + HW); walls('SB', -1, HS); walls('EC', -1, FE + HE); walls('BA', -1, FB + HB);
  const thOf = (b) => Math.atan2(-Math.cos(b * PI / 180), Math.sin(b * PI / 180)), TH = { WB: thOf(167.8), EC: thOf(6.4), BA: thOf(136.3) }; /* every roof lies along the walls of its own building */
  for (const r of APOLLO_ROOMS) { if (r.n === 9 || r.n === 12) continue; roofOf(r.o, r.z === 'WB' ? FW + HW : r.z === 'EC' ? FE + HE : FB + HB, { th: TH[r.z], over: .35 }); }
  /* the south building: five halls of 9.8 by 17.5 m with passages of 2.3 m between them; the long colonnade before it, whose back wall is the front of the halls (one main door and two smaller ones to each hall) */
  const SBF = frame9(-23, 36.5, -2.7 * PI / 180), hallU = [-24.2, -12.1, 0, 12.1, 24.2];
  for (const u of hallU) { roofOf([SBF.p(u - 4.9, -8.75), SBF.p(u + 4.9, -8.75), SBF.p(u + 4.9, 8.75), SBF.p(u - 4.9, 8.75)], HS, { over: .35 }); }
  for (let i = 0; i < 4; i++) box(SBF, (hallU[i] + hallU[i + 1]) / 2, 0, 2.5, 17.5, HS - 1.4, .3, K.plain(0xd9cdb6, { rough: 1 }));
  { const a = [-49.6, 20.5], b = [13.7, 24.5], doors = []; for (let k = -2; k <= 2; k++) { const c = -4.16 + k * 12.1; doors.push([c, 2.2, 3.3, 0], [c - 3.1, 1.2, 2.5, 0], [c + 3.1, 1.2, 2.5, 0]); }
    stoa9(K, st, a, b, 25, 4.3, .72, 4.9, 0, { order: 'doric', mat: st.stucco, wh: HS, doors, wallMat: plaster }); }
  /* the north-west building: two naves on a platform, a stair of fifteen steps across its south-south-east end */
  const AF = frame9(-50.3, -17.5, -77 * PI / 180), stepM = K.plain(0xe6dcc6, { rough: .9 });
  box(AF, 0, 0, 32.4, 15.9, -1, FA + 1, stepM); for (let i = 0; i < 15; i++) box(AF, 16.2 + (15 - i - .5) * .53, 0, .54, 15.7, -1, 1 + FA * (i + 1) / 15 - .0001, stepM);
  for (const w of [-3.95, 3.95]) roofOf([AF.p(-16.1, w - 3.85), AF.p(16.1, w - 3.85), AF.p(16.1, w + 3.85), AF.p(-16.1, w + 3.85)], FA + HA, { over: .3 });
  /* the temple of Apollo: 13.50 by 8.35 m on a high base, four columns in front, eleven steps down to the head of the street; the old altar stands on the paving before the stair */
  const TP = [19.5, -71.95], ty = g(16.9, -61.5); temple9(K, st, { at: TP, ry: -13.8 * PI / 180, y: ty, w: 8.35, l: 13.5, ph: 2.75, ch: 5.2, cd: .72, front: 4, order: 'doric' });
  /* the street: 74 m from the paved square up to the stair, 5.6 m wide, paved; the paved square itself */
  { const pts = [[-3.6, 11.7], [1.6, -5], [6.6, -21.1], [11.3, -34.1], [14.2, -47], [16.3, -58.2]], v = [], uv = [], ix = [], hw = 2.8; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * hw, nz = dx / l * hw; v.push(p[0] + nx, g(p[0], p[1]) + .05, p[1] + nz, p[0] - nx, g(p[0], p[1]) + .05, p[1] - nz); uv.push(0, i * 2, 1, i * 2); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(v, 3)); gg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gg.setIndex(ix); gg.computeVertexNormals(); const sm = st.slab(5.6, 74); sm.side = T.DoubleSide; K.mesh(gg, sm, 0, 0, 0);
    const sq = new T.Shape([[-41, 8.5], [-4, 6.5], [4, 20.5], [-47, 19.5]].map((q) => new T.Vector2(q[0], -q[1]))), sg = new T.ShapeGeometry(sq); sg.rotateX(-PI / 2); K.mesh(sg, st.slab(40, 12), 0, .04, 0); }
  { const q = [14.9, -52.6], a = K.mesh(new T.BoxGeometry(1.5, 1, 1.1), stepM, q[0], g(q[0], q[1]) + .5, q[1]); a.rotation.y = -13.8 * PI / 180; }
  /* the old altar in the open court east of the street: a round heap of rough stones with ash */
  { const q = [18.4, -33.5], yy = g(q[0], q[1]); K.mesh(new T.CylinderGeometry(1.5, 1.8, .7, 18), K.mat('rubble', 4, 1, { tile: 1.6, color: 0xe8dcc4 }), q[0], yy + .35, q[1]); K.mesh(new T.CylinderGeometry(1.2, 1.2, .04, 18), st.dark, q[0], yy + .72, q[1]).userData.noShadow = 1; }
  /* the round monument: a ring wall of 18 m with a paved walk inside it and seven trees in their pits */
  { const c = [-20.7, -30.4], yy = g(c[0], c[1]), ring = new T.CylinderGeometry(9, 9, 1.5, 48, 1, true), rm = K.mat('mud', 56, 1.5, { tile: 5, color: 0xf3ecdc, side: T.DoubleSide }); K.mesh(ring, rm, c[0], yy + .75, c[1]); const ri = new T.CylinderGeometry(8.4, 8.4, 1.5, 48, 1, true); K.mesh(ri, rm, c[0], yy + .75, c[1]); const top = new T.RingGeometry(8.4, 9, 48); top.rotateX(-PI / 2); K.mesh(top, plaster, c[0], yy + 1.5, c[1]);
    const walk = new T.RingGeometry(5.6, 8.4, 48); walk.rotateX(-PI / 2); K.mesh(walk, st.slab(17, 17), c[0], yy + .05, c[1]); const trees = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI + .3; trees.push([c[0] + Math.cos(a) * 3.6, yy, c[1] + Math.sin(a) * 3.6, 5.5, i % 2 ? 'olive' : 'oak']); } grove9(K, trees); }
  /* the precinct wall, as the plan draws it round the temple */
  { const P = [[-46, -35.4], [-36.3, -39.8], [4.8, -70.4], [8.5, -91.8], [44.1, -83], [38.2, -53.5], [38.7, -22.6], [27.3, -11.2], [25.3, -4.9]]; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], y0 = Math.min(g(a[0], a[1]), g(b[0], b[1])), y1 = Math.max(g(a[0], a[1]), g(b[0], b[1])); wallAB9(K, plaster, a, b, y0 - 1, y1 - y0 + 3.4, .7); } }
  /* the palaestra south-east: a court of 17.6 by 12.1 m with covered walks on its four sides, inside a block of 27.8 by 24 m */
  { const PF = frame9(20.7, 40.4, (90 - 13.3) * PI / 180), CF = frame9(23.2, 41.2, (90 - 13.3) * PI / 180), hl = 13.9, hw = 12; for (const [a, b] of [[PF.p(-hl, -hw), PF.p(hl, -hw)], [PF.p(hl, -hw), PF.p(hl, hw)], [PF.p(hl, hw), PF.p(-hl, hw)], [PF.p(-hl, hw), PF.p(-hl, -hw)]]) wallAB9(K, plaster, a, b, -1, 5.2, .7);
    const c = [CF.p(-8.8, -6.05), CF.p(8.8, -6.05), CF.p(8.8, 6.05), CF.p(-8.8, 6.05)], o = [PF.p(-hl, -hw), PF.p(hl, -hw), PF.p(hl, hw), PF.p(-hl, hw)], col = [7, 5, 7, 5];
    for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; colonnade9(K, st, a, b, col[i], 3.3, .5, .1, { order: 'doric', mat: st.stucco, beam: .3 }); const oa = o[i], ob = o[(i + 1) % 4], v = []; for (const t of [[oa, ob, b], [oa, b, a]]) for (const e of t) v.push(e[0], e === oa || e === ob ? 4.25 : 3.75, e[1]); const up = []; for (let k = 0; k < v.length; k += 9) { const p = v.slice(k, k + 3), q = v.slice(k + 3, k + 6), r = v.slice(k + 6, k + 9), ny = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); up.push(...(ny >= 0 ? [...p, ...q, ...r] : [...p, ...r, ...q])); } roofs.push(...up); }
    const fl = new T.Shape(c.map((q) => new T.Vector2(q[0], -q[1]))), fg = new T.ShapeGeometry(fl); fg.rotateX(-PI / 2); K.mesh(fg, st.sand, 0, .06, 0); }
  { const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(roofs, 3)); rg.computeVertexNormals(); const rm = K.mesh(rg, tileM, 0, 0, 0); if (typeof window !== 'undefined' && window.SLNOROOF) rm.visible = false; /* for the check from straight above (test pictures only) */ }
  /* the wood round the sanctuary (Apollo "of the woodland"), people on the street and in the colonnade */
  grove9(K, wood9(K, 520, -235, 235, -245, 225, y9, (x, z) => !inside(x, z) && Math.hypot(x, z + 10) < 228, ['pine', 'pine', 'oak', 'olive', 'bush']));
  const who = (x, z, face, o = {}) => K.person({ at: [x, z], y: g(x, z), face, ...o });
  who(13.6, -50.5, 190, {}); who(12.2, -44, 20, { woman: true }); who(-12, 15, 100, {}); who(-28, 22.6, 180, { woman: true }); who(-6, 22.4, 0, {}); who(-36, 13.5, 60, {}); who(17.2, -33, 270, { woman: true });
  K.person({ at: [-2, 8], walk: [[2.5, -8], [8.5, -27], [13.5, -45]], yAt: g, speed: .8 });
  return { top: 20, lift: L, yAt: y9, cut: null, shadowR: 150,
    labels: [[19.5, ty + 12.5, -72, 'The temple of Apollo: four columns, eleven steps', 'note', 900], [9, 6, -28, 'A paved street of 74 m', 'note', 900], [-20.7, 8, -30.4, 'A round wall of 18 m round the sacred trees', 'note', 900],
      [-18, 8.5, 22.5, 'A colonnade 62 m long', 'note', 900], [-23, 10, 40, 'Five halls, finished in AD 102', 'note', 900], [-60, 9.5, 18, 'The gate on the road from Paphos', 'note', 900], [-50, 12, -17, 'A hall of two naves, up fifteen steps', 'note', 900], [18.4, 4.5, -33.5, 'The old altar', 'note', 300], [42, 8, 1, 'The baths', 'note', 900]],
    note: { say: { 'later-kourion 5': 'the sanctuary of Apollo Hylates about AD 200, 2.5 km west of Kourion, as the excavations found it: the temple at the head of its street, the halls and the long colonnade on the south, the gate house on the west', 'later-kourion 6': 'the south side of the sanctuary: a Doric colonnade that ran between the two gates (62 m on the plan) and behind it the South Building, five halls 60 m long together, completed in AD 102',
        'later-kourion 7': 'the temple of Apollo, 13.50 by 8.35 m, with four columns in front and a stair of eleven steps, at the head of a paved street of about 74 m; west of the street the round monument of 18 m' },
      film: 'the tone of the plaster, the light and the shadows.', bar: 'the sanctuary of Apollo Hylates at Kourion about AD 200, wall by wall on the excavators\' plan of 1950',
      recorded: 'the walls of the sanctuary, traced from the measured plan of the excavators (McFadden 1950, Plan I) and set on the ground to about 0.3 m: the temple of 13.50 by 8.35 m with four columns in front and a stair of eleven steps; the street of about 74 m from the paved square; the South Building of 60 by 18 m with its five halls (completed AD 102) and the Doric colonnade before it; the north-west building of 35 by 15 m with two naves and a stair of fifteen steps; the gate on the Paphos road with the West Building; the priest\'s house round a court; the baths outside the wall; the precinct wall; the round monument of 18 m for the sacred trees (place after the site\'s own plan and OpenStreetMap); the old altar east of the street; the palaestra, a court of 17.6 by 12.1 m with walks round it (outline of OpenStreetMap); all walls were coated with lime plaster and the South and West Buildings had tiled roofs.',
      assumed: 'every height (no source gives one); how much the ground rises to the north (the sources say only that it does); the roofs of tiles with four slopes over each room (tiles are recorded for the South and West Buildings only); the number of columns of the colonnade and of the palaestra and their plain capitals; the trees of the wood and of the round monument; the people. Left out: the two columns of the gate\'s porch and the Kourion Gate (no measured place read), the rooms inside the palaestra, the fittings inside the halls (a raised floor on three sides and twelve columns in each), and the building with the marble floor west of the street, which the plan of 1950 does not name.' } };
};
/* ===== (27.12.2026) KOURION ABOUT AD 400: THE HOUSE OF EUSTOLIOS, wall by wall on the plan =====
   Walls: traced by program (before-plan-eustolios.js) from the plan of D. Christou's Kourion guide, set on the ground through the measured Plan IV of the excavators (Fales 1950): good to about 2 m.
   Read (kres/kourion_houses/findings.md): built at the end of the 4th century on the ruin of an older house ("in 364 A.D., the building was not yet built or else only in process of construction", Fales 1950);
   "It consists of more than 35 rooms, which are concentrated around two interior courtyards, and a bathing establishment of small dimensions." (official audio guide); "The outer entrance (8A) opened into a fore-court (9A)";
   "This vestibule opened onto the end of one side of a rectangular court in the middle of which was a garden (14A) and pond (15A)"; "The sound of running water was created by letting the water flow into the pond
   through three separate inlets." (Fales); three halls with mosaic floors round the court; a square room with a square mosaic on the east (the guide: dining hall); "The stairs from that side of the court without a mosaic
   led up to a long room (19A)" of the baths on the north; a great hall with a round end at the south-east (on the guide's plan); rooms on the cliff side whose south ends are lost.
   Measured on the plans: about 58 m from the outer entrance to the east wall; garden 10.3 by 11.0 m; pond about 4.2 by 2.1 m; the great hall about 10 m wide.
   Ours (said in the Sources panel): every height and every roof (tiles; the report names none), the number of the columns round the garden, the levels of the floors (the steps are drawn on the plans: three down into the
   west hall, a flight of about nine up to the baths), the south wall of the cliff-side rooms, the height of the round structure by the entrance, the plants and the people. Not drawn: the cliff south of the house and the ruined theatre west of it. */
/* the house itself, set up with the middle of its garden court at `at` ([x, z]) and its lower floors on height G. Corners are read on the traced plan (px of the guide's plan); PX turns them into metres. */
function eustolios9(K, st, at, G) {
  const T = K.THREE, PI = Math.PI, FT = EUSTOLIOS.fit, PX = (x, y) => [at[0] + FT[0] + FT[1] * x + FT[2] * y - FT[4], at[1] - (FT[3] + FT[2] * x - FT[1] * y - FT[5])], Q = (a) => a.map((q) => PX(q[0], q[1])), MV = (u, v) => [at[0] + u, at[1] + v];
  const HW = 4.4, UP = .5, BL = 2.2, HB = BL + 4, HH = 7.4, HC = 3.62, TH = .339, TB = .4136; /* walls of the house; the northern part three steps higher than the halls round the court; the baths a flight of nine steps higher still; the great hall; the beam of the walks; the two directions of the walls */
  const plaster = K.mat('mud', 1, 1, { tile: 5, color: 0xf3ecdc }), tileM = K.plain(0xb3623e, { rough: .9, side: T.DoubleSide }), floorM = K.plain(0xe4dccb, { rough: .95 }), earthM = K.mat('earth', 6, 6, { tile: 5, color: 0xe2cfa8, normal: false }), Z = (z, wide) => EUSTOLIOS.walls.filter((q) => q.z === z && (wide == null || (q.w > 1.35) === wide));
  plaster.polygonOffsetFactor = 0; /* (lesson of Vouni: the pull towards the eye lets a wall seen from above come through what lies on it) */
  const top = [], roofs = [], block = (pts, y, m, y0 = -1.5) => planWalls9(K, [{ o: pts, h: [] }], PX, G + y0, G + y, m), sheet = (pts, y, m) => { const sh = new T.Shape(Q(pts).map((q) => new T.Vector2(q[0], -q[1]))), g = new T.ShapeGeometry(sh); g.rotateX(-PI / 2); return K.mesh(g, m, 0, G + y, 0); };
  const roofOf = (pts, y, th, o) => roofs.push(...roofOver9(T, Q(pts), G + y, { over: .3, th, ...(o || {}) }));
  /* ---- the walls of the plan, and the wall above every doorway ---- */
  planWalls9(K, Z('W'), MV, G - 1.5, G + HW, plaster); planWalls9(K, Z('L', false), MV, G + 2.8, G + HW, plaster); planWalls9(K, Z('L', true), MV, G + 3.1, G + HW, plaster);
  planWalls9(K, Z('B'), MV, G - 1.5, G + HB, plaster); planWalls9(K, Z('LB'), MV, G + BL + 2.3, G + HB, plaster); planWalls9(K, Z('R'), MV, G - 1.5, G + BL + 1.3, plaster); planWalls9(K, Z('H'), MV, G - 1.5, G + HH, plaster); planWalls9(K, Z('LH'), MV, G + 3.1, G + HH, plaster);
  /* ---- the rooms on the cliff side: their walls carried on from where the plan stops to the south wall that is lost (as far out as the longest wall the plan shows, 7.4 m) ---- */
  const wall = (a, b, h, t = .5, d) => wallAB9(K, plaster, PX(...a), PX(...b), G - 1.5, h + 1.5, t, d);
  for (const [a, b] of [[[142, 670], [126, 747]], [[207, 676], [184, 773]], [[233, 690], [212, 786]], [[279, 725], [254, 805]], [[336, 768], [313, 832]], [[426, 826], [406, 874]], [[519, 873], [500, 916]], [[23, 702], [18, 700]], [[61, 712], [64, 719]]]) wall(a, b, HW - .03, .48);
  wall([14, 698], [503, 917], HW - .02, .55);
  wall([917, 466], [892, 530], HW - .03, .5); /* the room between the baths and the east wing: its east side */
  wall([105, 507], [68, 572], HW - .03, .5, [[0, 2.2, 2.8 + 1.5, 1]]); /* the west end of the long hall: a thin line on the plan, here a wall with a door */
  planWalls9(K, [{ o: [[1012, 581], [1037, 592], [1015, 643], [1002, 637], [1019, 600], [1008, 595]], h: [] }], PX, G - 1.5, G + HW - .02, plaster); /* the north-east corner of the east wing: it lies on the edge of the printed sheet, where the tracer stops */
  { const o = [], c = [718, 1103]; for (let i = 0; i <= 8; i++) { const a = (15 + 40 * i / 8) * PI / 180; o.push([c[0] + 87 * Math.cos(a), c[1] + 87 * Math.sin(a)]); } for (let i = 8; i >= 0; i--) { const a = (15 + 40 * i / 8) * PI / 180; o.push([c[0] + 73 * Math.cos(a), c[1] + 73 * Math.sin(a)]); } planWalls9(K, [{ o, h: [] }], PX, G - 1.5, G + HH - .02, plaster); } /* the round end of the great hall, closed where the plan has a lost stretch */
  /* ---- floors: the northern part (forecourt, vestibule, the walk on the north side of the court, the rooms beside them) three steps up; the baths on their terrace; the halls round the court and the wings below ---- */
  block([[185, 92], [458, 212], [453, 290], [507, 253], [690, 345], [672, 385], [747, 427], [772, 397], [845, 442], [830, 487], [812, 531], [790, 594], [628, 521], [572, 497], [420, 440], [400, 493], [95, 372], [122, 226]], UP, floorM);
  block([[542, 107], [592, 132], [715, 84], [797, 107], [882, 135], [912, 202], [911, 277], [897, 281], [882, 332], [862, 326], [820, 425], [772, 397], [747, 427], [672, 385], [690, 347], [640, 322], [652, 279], [597, 252], [615, 239], [495, 172]], BL, floorM);
  sheet([[95, 372], [400, 493], [420, 440], [572, 497], [463, 746], [66, 577], [107, 505], [52, 481]], .04, floorM); sheet([[572, 497], [628, 521], [546, 699], [709, 773], [790, 594], [866, 553], [732, 866], [463, 746]], .05, floorM); sheet([[868, 528], [1032, 597], [889, 936], [728, 866]], .045, floorM); sheet([[62, 577], [558, 800], [500, 914], [14, 696]], .04, floorM);
  sheet([[728, 866], [889, 936], [805, 1135], [632, 1098]], .04, floorM); { const q = PX(716, 1106), fl = new T.CircleGeometry(4.55, 32); fl.rotateX(-PI / 2); K.mesh(fl, floorM, q[0], G + .035, q[1]); }
  sheet([[650, 452], [676, 394], [745, 432], [772, 402], [838, 440], [826, 486], [808, 526], [666, 466]], UP + .03, earthM); /* the yard beside the baths, open to the sky: here the water came down from the cistern */
  /* steps: three down from the vestibule into the west hall, three down at the east end of the north walk (a line on the plan), the flight of nine up to the baths in its own small room (Plan IV of 1950), the threshold of the outer entrance */
  const flight = (a, b, n, y0, y1, w) => { const p = PX(...a), q = PX(...b), dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx); for (let i = 0; i < n; i++) { const t = (i + .5) / n, h = y0 + (y1 - y0) * (i + 1) / n, m = K.mesh(new T.BoxGeometry(len / n, h - y0 + .3, w), st.lime, p[0] + dx * t, G + y0 - .3 + (h - y0 + .3) / 2, p[1] + dz * t); m.rotation.y = ry; } };
  flight([590, 531], [600, 509], 2, .04, UP - .16, 3.2); flight([818, 575], [801, 567], 2, .04, UP - .16, 3.3); flight([593, 436], [616, 389], 9, UP, BL, 1.3); flight([99, 294], [115, 300], 3, -.1, UP, 2.6);
  /* ---- the roofs of tiles: four slopes over each wing; over the walks round the court one roof that falls towards the garden on all four sides ---- */
  roofOf([[185, 90], [460, 212], [453, 292], [420, 357], [120, 226]], HW, TH); roofOf([[507, 250], [692, 343], [640, 466], [452, 386]], HW, TH); roofOf([[95, 370], [400, 495], [345, 612], [50, 485]], HW, TH); roofOf([[420, 438], [570, 500], [497, 672], [330, 600]], HW, TH);
  roofOf([[392, 372], [600, 450], [572, 497], [372, 418]], HW, TH, { over: 0 }); roofOf([[107, 503], [495, 672], [463, 746], [62, 575]], HW, TH, { over: .1 }); roofOf([[868, 528], [1034, 597], [889, 938], [728, 868]], HW, TH + PI / 2); roofOf([[850, 428], [928, 463], [899, 536], [822, 500]], HW, TH, { over: .2 }); roofOf([[62, 575], [560, 800], [500, 918], [10, 700]], HW, TH, { over: .3 });
  { const O = Q([[599, 447], [866, 553], [732, 866], [463, 746]]), I0 = Q([[628, 521], [790, 594], [709, 773], [546, 699]]), m = [(I0[0][0] + I0[2][0]) / 2, (I0[0][1] + I0[2][1]) / 2], I = I0.map((q) => [m[0] + (q[0] - m[0]) * .95, m[1] + (q[1] - m[1]) * .95]);
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4, a = [O[i][0], G + HW + .12, O[i][1]], b = [O[k][0], G + HW + .12, O[k][1]], c = [I[k][0], G + HC, I[k][1]], d = [I[i][0], G + HC, I[i][1]]; roofs.push(...a, ...d, ...c, ...a, ...c, ...b); } }
  roofOf([[672, 385], [748, 428], [862, 226], [780, 178]], HB, TB + PI / 2, { over: .35 }); roofOf([[826, 236], [918, 280], [894, 342], [810, 296]], HB, TB, { over: .3 }); roofOf([[812, 291], [876, 326], [828, 434], [764, 398]], HB, TB + PI / 2, { over: .3 }); roofOf([[538, 102], [705, 188], [655, 272], [492, 178]], HB, TB, { over: .35 }); roofOf([[700, 195], [765, 232], [692, 352], [632, 318]], HB, TB + PI / 2, { over: .1 });
  { const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(roofs, 3)); rg.computeVertexNormals(); top.push(K.mesh(rg, tileM, 0, 0, 0)); }
  /* the great hall: a roof of two slopes and a half dome over its round end; the round end of the cold bath: a small half dome */
  { const c = PX(772, 985), k = K.group.children.length; gable9(K, st, c, 14.8, 10.9, G + HH, G + HH + 2.3, -1.903, st.lime2); top.push(...K.group.children.slice(k)); }
  for (const [x, y, r, h, ry] of [[718, 1112, 4.9, HH, -1.903], [822, 203, 2.55, HB, 1.161]]) { const g = new T.Group(), q = PX(x, y); g.position.set(q[0], G + h, q[1]); g.rotation.y = ry; K.add(g); const dg = new T.SphereGeometry(r, 28, 10, 0, PI, 0, PI / 2); dg.rotateY(PI / 2); dg.scale(1, .8, 1); g.add(new T.Mesh(dg, st.mortar)); top.push(g); }
  if (typeof window !== 'undefined' && window.SLNOROOF) for (const o of top) o.visible = false;
  /* ---- the garden court, 10.3 by 11.0 m. CT(u, v): a place in it, u from its west to its east side, v from north to south, as measured on Plan IV of 1950 ---- */
  const CO = [[628, 521], [790, 594], [709, 773], [546, 699]], CT = (u, v) => PX(CO[0][0] + u * (CO[1][0] - CO[0][0]) + v * (CO[3][0] - CO[0][0]), CO[0][1] + u * (CO[1][1] - CO[0][1]) + v * (CO[3][1] - CO[0][1]));
  const ctBox = (u0, v0, u1, v1, y0, y1, m) => planWalls9(K, [{ o: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], h: [] }], CT, G + y0, G + y1, m);
  { const list = [], E = [[0, 0], [1, 0], [1, 1], [0, 1]], k = .033, kerb = E.map(([u, v]) => [u ? 1 - k : k, v ? 1 - k : k]);
    for (let i = 0; i < 4; i++) { const a = CT(...kerb[i]), b = CT(...kerb[(i + 1) % 4]); beam9(K, st.lime, a, b, G - .6, .66, .88, .66); for (let n = 0; n < 4; n++) { const t = n / 4; list.push([a[0] + (b[0] - a[0]) * t, G + .28, a[1] + (b[1] - a[1]) * t, 0]); } beam9(K, st.lime, a, b, G + 3.18, .5, .42, .5); } /* a kerb of stone 0.66 m wide, the columns on it, the beam that carries the edge of the roof */
    many9(K, col9(T, 2.9, .42, 'doric'), st.marble, list);
    { const pts = [[.06, .06], [.94, .06], [.94, .94], [.06, .94]].map((q) => CT(...q)), sh = new T.Shape(pts.map((q) => new T.Vector2(q[0], -q[1]))), g = new T.ShapeGeometry(sh); g.rotateX(-PI / 2); K.mesh(g, K.mat('earth', 5, 5, { tile: 4, color: 0xb9b27e, normal: false }), 0, G + .06, 0); }
    /* the pond in the south-west corner: a basin of 4.2 by 1.3 m, a trough along its north side, three spouts from the trough into the pond; the second small basin in the south-east corner */
    const wat = st.water(), W9 = (...a) => { const m = ctBox(...a, wat); m.userData.noShadow = 1; return m; };
    ctBox(.055, .955, .515, .975, -.2, .42, st.lime); ctBox(.055, .837, .073, .955, -.2, .42, st.lime); ctBox(.488, .837, .515, .955, -.2, .42, st.lime); W9(.073, .845, .488, .955, .05, .3);
    ctBox(.055, .78, .53, .795, -.2, .66, st.lime); ctBox(.055, .83, .53, .845, -.2, .66, st.lime); ctBox(.055, .795, .073, .83, -.2, .66, st.lime); ctBox(.512, .795, .53, .83, -.2, .66, st.lime); W9(.073, .795, .512, .83, .05, .58);
    for (const u of [.163, .289, .418]) { ctBox(u - .014, .83, u + .014, .868, .56, .62, st.lime2); W9(u - .007, .864, u + .007, .871, .28, .61); const q = CT(u, .875); for (const r of [.16, .3]) { const rg = new T.RingGeometry(r, r + .025, 24); rg.rotateX(-PI / 2); const m = K.mesh(rg, K.plain(0xe8f6fa, { rough: .4, opacity: .75 }), q[0], G + .312, q[1]); m.userData.noShadow = 1; } }
    ctBox(.65, .752, .797, .772, -.2, .4, st.lime); ctBox(.65, .879, .797, .899, -.2, .4, st.lime); ctBox(.65, .772, .668, .879, -.2, .4, st.lime); ctBox(.779, .772, .797, .879, -.2, .4, st.lime); W9(.668, .772, .779, .879, .05, .28);
    /* the runnel that brings the water across the garden (its first two stretches are on Plan IV) */
    const run = (a, b) => { const p = CT(...a), q = CT(...b); beam9(K, st.lime2, p, q, G - .1, .34, .22, .1); const m = beam9(K, wat, p, q, G - .05, .16, .19, .1); if (m) m.userData.noShadow = 1; }; run([.82, .07], [.31, .29]); run([.31, .29], [.3, .785]);
    /* beds of low shrubs in rows */
    grove9(K, [[.13, .16, .8], [.13, .34, .7], [.13, .52, .75], [.13, .68, .65], [.45, .42, .7], [.45, .58, .75], [.6, .34, .8], [.6, .5, .7], [.75, .28, .75], [.75, .44, .8], [.75, .6, .7], [.88, .22, .75], [.88, .4, .8], [.88, .56, .7], [.5, .1, .6], [.32, .12, .65]].map(([u, v, h]) => { const q = CT(u, v); return [q[0], G + .05, q[1], h, 'bush']; })); }
  /* ---- the forecourt: its west wall with the outer entrance; the low round basin beside it, where the excavators found a drain and a fountain in the shape of a lion ---- */
  wall([131, 229], [97, 369], 3.4, .5, [[-1.1, 2.2, 2.6 + 1.5 + UP, 1]]);
  { const c = [62, 409], o = [], a0 = -46, a1 = -260, n = 28; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * PI / 180; o.push([c[0] + 64 * Math.cos(a), c[1] + 64 * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = (a0 + (a1 - a0) * i / n) * PI / 180; o.push([c[0] + 52 * Math.cos(a), c[1] + 52 * Math.sin(a)]); } planWalls9(K, [{ o, h: [] }], PX, G - 1.5, G + .8, st.lime); }
  /* ---- people ---- */
  const who = (x, y, h, face, o = {}) => K.person({ at: PX(x, y), y: G + h, face, ...o });
  who(250, 300, UP, 200); who(180, 300, UP, 90, { woman: true }); who(680, 510, UP, 200); K.person({ at: CT(.52, .72), y: G + .06, face: 215 }); K.person({ at: CT(.62, .2), y: G + .06, face: 190, woman: true }); K.person({ at: PX(300, 310), y: G + UP, walk: [PX(150, 290), PX(380, 345), PX(300, 310)], speed: .8, yAt: () => G + UP });
  return { PX, CT, top };
}
SCENES.eustolios = function (K) {
  const T = K.THREE, st = stone9(K), cl = (v) => Math.max(0, Math.min(1, v)), L = 2.2;
  const y9 = (x, z) => { const e = 170 - Math.hypot(x, z), q = cl(e / 80), n = Math.sin(x / 15) * Math.cos(z / 17) * .15 * cl((Math.hypot(x, z) - 62) / 30); return (L + n) * q * q * (3 - 2 * q) - L - .8 * (1 - cl(e / 26)); };
  const ax = (a, b, c, d) => { const o = []; for (let v = a; v < c; v += 12) o.push(v); for (let v = c; v < d; v += 4) o.push(v); for (let v = d; v < b; v += 12) o.push(v); o.push(b); return o; };
  hill9(K, ax(-180, 180, -60, 60), ax(-180, 180, -60, 60), y9, 5, (x, z) => (Math.hypot(x, z) < 56 ? 0 : .6 * cl((Math.hypot(x, z) - 56) / 30)));
  const H9 = eustolios9(K, st, [0, 0], 0), PX = H9.PX;
  grove9(K, wood9(K, 130, -165, 165, -165, 165, y9, (x, z) => Math.hypot(x, z) > 58 && Math.hypot(x, z) < 160, ['olive', 'olive', 'pine', 'bush']));
  const Lb = (x, y, h, text, far) => { const q = PX(x, y); return [q[0], h, q[1], text, 'note', far]; }, Cb = (u, v, h, text, far) => { const q = H9.CT(u, v); return [q[0], h, q[1], text, 'note', far]; };
  return { top: 13, lift: L, yAt: y9, cut: null, shadowR: 80,
    labels: [Lb(668, 648, 6.5, 'The garden with its pond', 900), Lb(260, 300, 6, 'The forecourt', 900), Lb(114, 300, 5, 'The outer entrance', 900), Lb(720, 250, 9.5, 'The baths', 900), Lb(900, 700, 8, 'A square hall with a mosaic floor', 900), Lb(740, 1000, 12, 'A great hall with a round end', 900),
      Lb(280, 170, 7.5, 'Rooms of the servants', 900), Lb(280, 750, 7, 'Rooms on the side of the cliff', 900), Cb(.29, .87, 1.1, 'Water runs in through three inlets', 300), Cb(.02, .3, 3.2, 'Covered walks round the garden', 300)],
    note: { say: { 'later-kourion-eustolios 1': 'the House of Eustolios about AD 400, every wall at its place on the plan: more than 35 rooms round a forecourt and a garden court, the baths on the north, a great hall with a round end on the south-east', 'later-kourion-eustolios 2': 'the garden court of 10.3 by 11.0 m with its covered walks, the pond with its three inlets and the small basin beside it, at the places the excavators measured' },
      film: 'the light and the shadows.', bar: 'the House of Eustolios at Kourion about AD 400, every wall at its place on the plan',
      recorded: 'the House of Eustolios as the University of Pennsylvania dug it (1934 to 1950) and as the plan of the Kourion guide draws it, set on the ground through the measured plan of 1950 (good to about 2 m): built at the end of the 4th century on the ruin of an older house, the baths on its north side in the first years of the 5th; more than 35 rooms round two courts; about 58 m from the outer entrance to the east wall; the outer entrance and the forecourt, the rooms of the servants north of it; a vestibule with a greeting in mosaic; steps down into the halls round the court; the garden of 10.3 by 11.0 m with columns round it; in its south-west corner the pond, 4.2 m long, with a trough and three inlets, and a second small basin beside it; halls with mosaic floors on three sides of the court; the mosaic inscription that names Eustolios the Kourian as the builder and says that he gave the baths to the town; a square room with a square mosaic on the east; a flight of about nine steps, 1.3 m wide, up to the baths (a long room with four mosaic panels, cold baths, a warm room and a hot room over heated floors), with a yard beside them where the water came down from a cistern; a great hall with a round end about 10 m wide at the south-east; rooms on the cliff side whose south ends have fallen; a round structure of about 6.3 m with a drain and a fountain by the entrance.',
      assumed: 'every height and every roof (the reports name none): tiles with four slopes over each wing, one roof falling towards the garden over the walks, a roof of two slopes and a half dome over the great hall, a half dome over the round end of the cold bath; the number and the places of the columns round the garden (the guide calls the court colonnaded; none are drawn on the plans and no report counts them); the levels of the floors (the steps are on the plans, their height is not printed); the last stretch of the runnel in the garden and the plants; the south wall of the rooms on the cliff side, set as far out as the longest wall the plan still shows (7.4 m), and the walls that run on to it; the east side of the room between the baths and the east wing; the wall and door at the west end of the long hall and the lost stretch of the round end of the great hall; the height of the wall of the forecourt, of the wall behind the baths and of the round structure; the people. The two plans differ by up to a tenth in their proportions: the arrangement follows the guide plan, the place on the ground, the pond and the stairs the measured plan. Not drawn: the cliff south of the house, the ruined theatre west of it, the cistern north of the baths, and the patterns of the mosaic floors.' }, update() {} };
};
/* ===== (27.12.2026) KOURION ABOUT AD 450: THE BISHOP'S CHURCH AND ITS PRECINCT, wall by wall on the excavator's restored plan =====
   A. H. S. Megaw, "Curium Basilica, Fig. Z, Restored Plan of Entire Complex" (Dumbarton Oaks; scale bar and 5 m grid): every wall and column traced by program (before-plan-kchurch.js). The plan names the parts:
   East Street, N.-E. Portico, chapel, outer and inner vestibule, forecourt, Treasury, East Court, south court, Baptistery, Chrismarion, Apodyterion, north alley, Atrium, Diakonikon, South-West Court and S-W Fountain.
   Read (kres/kourion_roman/findings.md): "Originally built in the beginning of the 5th century A.D." (Department of Antiquities); "a monoapsidal, three-aisled basilica"; twelve columns each side (the plan has them: 24 traced).
   Measured on the plan: the church 36 m long inside from the west wall to the chord of the round end, the nave 10.5 m between the two rows of columns, each aisle about 6.4 m, a corridor of 5 to 6 m outside each aisle.
   Ours (said in the Sources panel): every height, all roofs (the nave on two walls above the arcades, with the aisle and corridor roofs leaning against it; a half dome over the round end; tiled roofs over the rooms),
   arches over the columns, the form of the fountain's basin, the people. Not drawn: the town round the precinct and the cliff south-west of it (this scene shows the precinct alone). */
SCENES.kourionchurch = function (K) {
  const T = K.THREE, PI = Math.PI, st = stone9(K), cl = (v) => Math.max(0, Math.min(1, v)), L = 2.2, SC = 5 / 107, F = frame9(0, 0, -64.6 * PI / 180), P = (xd, yd) => F.p((xd - 1175) * SC, (yd - 960) * SC), M = (px) => px * SC;
  const y9 = (x, z) => { const e = 190 - Math.hypot(x, z), q = cl(e / 90), n = Math.sin(x / 15) * Math.cos(z / 17) * .15 * cl((Math.hypot(x, z) - 70) / 30); return (L + n) * q * q * (3 - 2 * q) - L - .8 * (1 - cl(e / 26)); };
  const ax = (a, b, c, d) => { const o = []; for (let v = a; v < c; v += 12) o.push(v); for (let v = c; v < d; v += 4) o.push(v); for (let v = d; v < b; v += 12) o.push(v); o.push(b); return o; }, near = (x, z) => Math.hypot(x, z) < 62;
  hill9(K, ax(-200, 200, -64, 64), ax(-200, 200, -64, 64), y9, 5, (x, z) => (near(x, z) ? 0 : .6 * cl((Math.hypot(x, z) - 62) / 30)));
  const plaster = K.mat('mud', 1, 1, { tile: 5, color: 0xf3ecdc }), tileM = K.plain(0xb3623e, { rough: .9, side: T.DoubleSide }), Pid = (u, v) => [u, v], Z = (...z) => KCHURCH.walls.filter((q) => z.includes(q.z));
  const HA = 7, HW = 4.6;
  planWalls9(K, Z('A'), Pid, -.5, HA, plaster); planWalls9(K, Z('LA'), Pid, 3, HA, plaster); planWalls9(K, Z('W'), Pid, -.5, HW, plaster); planWalls9(K, Z('L'), Pid, 2.5, HW, plaster); planWalls9(K, Z('F'), Pid, 0, .8, st.lime);
  const paved = (pts, m, y = .04) => { const sh = new T.Shape(pts.map((q) => new T.Vector2(q[0], -q[1]))), g = new T.ShapeGeometry(sh); g.rotateX(-PI / 2); return K.mesh(g, m, 0, y, 0); }, rect = (x0, y0, x1, y1) => [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
  paved([[690, 258], [1558, 258], [1558, 1790], [990, 1790], [990, 1798], [657, 1798], [657, 1650], [134, 1650], [134, 1108], [402, 1108], [402, 592], [690, 592]].map((q) => P(q[0], q[1])), st.slab(66, 72)); /* one floor of slabs inside the outline of the precinct */
  /* ---- the church: two rows of twelve columns under arches, a wall above each row, the roof of the nave on those walls ---- */
  const top = [], TH = Math.atan2(.9033, .4289), roofs = [], roofOf = (pts, y, o) => roofs.push(...roofOver9(T, pts, y, { th: TH, over: .3, ...(o || {}) }));
  let arcTop = 0; for (const x of [1060, 1284]) arcTop = arcade9(K, st, P(x, 588), P(x, 1336), 12, 4.6, .56, .05, { wall: plaster, over: 1 });
  const box = (xd, yd, lu, lw, y, h, m) => { const q = P(xd, yd), b = K.mesh(new T.BoxGeometry(lu, h, lw), m, q[0], y + h / 2, q[1]); b.rotation.y = F.ry; return b; }, HN = 11.4;
  for (const x of [1060, 1284]) top.push(box(x, 962, .7, M(1352 - 572) + .7, arcTop - .05, HN - arcTop + .05, plaster));
  for (const y of [572, 1352]) top.push(box(1172, y, M(224), .7, HA - .05, HN - HA + .05, plaster));
  { const n0 = roofs.length; const c = P(1172, 962), l = M(1352 - 572) + 1.2, w = M(224) + 1.5; const k = K.group.children.length; gable9(K, st, c, l, w, HN, HN + 2.1, 25.4 * PI / 180, st.lime2); top.push(...K.group.children.slice(k)); }
  /* the aisles lean on the nave, the outer corridors and the narthex lean on the aisles */
  slope9(K, st.tile(36, 7), P(925, 1352), P(925, 572), M(1060 - 925) + .2, HA, 8.7); slope9(K, st.tile(36, 7), P(1425, 572), P(1425, 1352), M(1425 - 1284) + .2, HA, 8.7);
  slope9(K, st.tile(36, 6), P(812, 1352), P(812, 572), M(925 - 812), HW, 5.9); slope9(K, st.tile(36, 6), P(1548, 572), P(1548, 1352), M(1548 - 1425), HW, 5.9); slope9(K, st.tile(34, 5), P(1548, 1446), P(812, 1446), M(1446 - 1356), HW, 5.9);
  /* the round end: the traced wall carries a half dome */
  { const G = new T.Group(), q = P(1175, 572), r = M(118); G.position.set(q[0], HA, q[1]); G.rotation.y = 25.4 * PI / 180; K.add(G); const dg = new T.SphereGeometry(r, 28, 10, 0, PI, 0, PI / 2); dg.rotateY(PI / 2); dg.scale(1, .82, 1); G.add(new T.Mesh(dg, st.mortar)); }
  /* ---- the court before the baptistery (atrium): its columns as traced, a beam on them, roofs leaning from the walls round it, the six-sided fountain ---- */
  { const list = []; for (const c of KCHURCH.cols) if (c[2] > 392 && c[2] < 692 && c[3] > 1182 && c[3] < 1490) list.push([c[0], .05, c[1], 0]); many9(K, col9(T, 3.4, .46, 'doric'), st.marble, list);
    const A = [P(403, 1196), P(678, 1196), P(678, 1476), P(403, 1476)]; for (let i = 0; i < 4; i++) beam9(K, st.lime, A[i], A[(i + 1) % 4], 3.45, .5, .3, .5);
    slope9(K, st.tile(13, 4), P(678, 1196), P(403, 1196), M(1196 - 1114), 3.75, HW - .1); slope9(K, st.tile(13, 4), P(403, 1196), P(403, 1476), M(403 - 327), 3.75, HW - .1); slope9(K, st.tile(13, 3), P(403, 1476), P(678, 1476), M(1518 - 1476), 3.75, HW - .1); slope9(K, st.tile(13, 4), P(678, 1476), P(678, 1196), M(750 - 678), 3.75, HW - .1);
    const q = P(560, 1340), hex = new T.CylinderGeometry(2.55, 2.55, .75, 6, 1, true), hm = K.plain(0xe9e1d0, { rough: .8, side: T.DoubleSide }); K.mesh(hex, hm, q[0], .375, q[1]); const hi = new T.CylinderGeometry(2.15, 2.15, .75, 6, 1, true); K.mesh(hi, hm, q[0], .375, q[1]); const rim = new T.RingGeometry(2.15, 2.55, 6); rim.rotateX(-PI / 2); K.mesh(rim, st.lime, q[0], .75, q[1]); const wat = new T.CircleGeometry(2.15, 6); wat.rotateX(-PI / 2); K.mesh(wat, st.water(), q[0], .6, q[1]).userData.noShadow = 1; K.mesh(new T.CylinderGeometry(.3, .36, 1.5, 12), st.marble, q[0], .75, q[1]); }
  /* the baptistery's own columns and those of the porch at the north-east corner */
  { const list = []; for (const c of KCHURCH.cols) if ((c[2] > 478 && c[2] < 620 && c[3] > 720 && c[3] < 990) || (c[3] < 275 && c[2] > 700 && c[2] < 900)) list.push([c[0], .05, c[1], 0]); many9(K, col9(T, 3.6, .46, 'doric'), st.marble, list); }
  /* ---- roofs over the rooms: every closed room of the trace (not the east court, not the north corridor), and the rooms whose walls the plan leaves open at a door wider than the trace closes ---- */
  for (const r of KCHURCH.rooms) { if (r.n === 7 || r.n === 9) continue; roofOf(r.o, HW); }
  for (const [x0, y0, x1, y1] of [[752, 1118, 806, 1522], [692, 352, 772, 452], [778, 352, 912, 472], [778, 480, 912, 576], [692, 262, 912, 346], [800, 1528, 986, 1602], [890, 1602, 986, 1760], [655, 1655, 800, 1790], [1300, 345, 1560, 432]]) roofOf(rect(x0, y0, x1, y1), HW);
  { const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(roofs, 3)); rg.computeVertexNormals(); const rm = K.mesh(rg, tileM, 0, 0, 0); if (typeof window !== 'undefined' && window.SLNOROOF) { rm.visible = false; for (const o of top) o.visible = false; } }
  /* trees round the precinct, people in the court and before the church */
  grove9(K, wood9(K, 150, -185, 185, -185, 185, y9, (x, z) => Math.hypot(x, z) > 66 && Math.hypot(x, z) < 180, ['olive', 'olive', 'pine', 'bush']));
  const who = (xd, yd, face, o = {}) => K.person({ at: P(xd, yd), face, ...o });
  who(540, 1300, 120, {}); who(600, 1392, 300, { woman: true }); who(470, 1250, 60, {}); who(1170, 1400, 64, {}); who(1230, 1408, 80, { woman: true }); who(1290, 1560, 200, {}); who(860, 300, 150, {});
  K.person({ at: P(1100, 300), walk: [P(950, 300), P(1380, 300), P(1100, 300)], speed: .8 });
  let open = -1; const show = (b) => { b = b ? 1 : 0; if (b === open) return; open = b; for (const o of top) o.visible = !b; }; show(0);
  const Lb = (xd, yd, y, text, far) => { const q = P(xd, yd); return [q[0], y, q[1], text, 'note', far]; };
  return { top: 16, lift: L, yAt: y9, cut: null, shadowR: 90,
    labels: [Lb(1172, 900, 15.5, 'The church: 36 m long, three halls side by side', 900), Lb(1175, 520, 11, 'The round end, under a half dome', 900), Lb(545, 860, 8.5, 'The baptistery', 900), Lb(560, 1340, 4.5, 'A court with a six-sided fountain', 900),
      Lb(1064, 1668, 8, 'The room of the deacons', 900), Lb(1300, 1640, 3.5, 'A second fountain', 900), Lb(1060, 960, 8, 'Twelve columns on each side', 300), Lb(1172, 1100, 3, 'The middle hall, 10.5 m wide', 300),
      Lb(716, 990, 7.5, 'Here they undress', 300), Lb(716, 700, 7.5, 'Here they are anointed', 300)],
    note: { say: { 'later-kourion-church 1': 'the bishop\'s church of Kourion and its precinct as the excavator restored them on plan: the church, the baptistery with its court, the room of the deacons, courts with two fountains and the rooms round them',
        'later-kourion-church 2': 'the church with the roof of its middle hall taken off: two rows of twelve columns, measured on the plan 3.2 m apart, a middle hall of 10.5 m, an aisle of about 6.4 m on each side, a round end; 36 m long inside',
        'later-kourion-church 3': 'the baptistery beside the court with the six-sided fountain; the plan names the rooms beside it Apodyterion (for undressing) and Chrismarion (for anointing)' },
      film: 'the tone of the plaster, the light and the shadows.', bar: 'the bishop\'s church of Kourion with its precinct, built at the beginning of the 400s AD, wall by wall on the excavator\'s restored plan',
      recorded: 'every wall and column of the bishop\'s precinct as A. H. S. Megaw restored it on plan (Curium Basilica, Fig. Z; traced by program, set on the ground to about 2 m): a church of three halls with one round end, twelve columns on each side, 36 m long inside, the middle hall 10.5 m wide; a corridor outside each aisle; on the plan are named the East Street, the N.-E. Portico, a chapel, outer and inner vestibule, Treasury, East Court, Baptistery with Chrismarion and Apodyterion, the Atrium, the Diakonikon and the South-West Court with its fountain; built at the beginning of the 5th century AD, altered in the 6th, destroyed in the 7th.',
      assumed: 'every height; all roofs (the middle hall on two walls above the columns with the aisles, corridors and narthex leaning against it, a half dome over the round end, tiled roofs with four slopes over the rooms); round arches over the columns; the basin of the six-sided fountain; the trees and the people. The town round the precinct and the cliff south-west of it are not drawn. In the third picture the roof of the middle hall and the walls that carry it are taken away, so that the columns can be seen.' },
    update(dt, form, step) { show(step === 2); } };
};
/* ===== (27.12.2026) AMATHUS ABOUT AD 150, ON THE HILL OF THE KINGS' AMATHUS =====
   The maker "amathus" of before-scenes.js makes the hill a second time for the scene "amathusrome" (the same shore, wall, roads and houses; the palace gone, the cove filled up and marshy) and calls this
   for what is new about AD 150. x east, z south of the middle of the temple of Aphrodite (34.71402 N, 33.14056 E).
   Research: scratchpad kres/amathus_roman/findings.md (every quotation checked there). Places read on the plans of the French School at Athens: the agora plan (Archives EFA 31188; set on the ground
   by five surveyed points, 0.35 m), the plan of the summit (EFA 42009; by its 5 m grid) and the town plan of 1996 (walls, street, contour lines).
   Market place: "un grand espace pave, d'une surface approchant 1200 m2"; the west stoa of the 3rd century BC, in its later state with "dix-sept colonnes et piliers" (colonnade 39.2 m, columns 0.56 to 0.58 m, 2.35 m apart),
   a doorway of about 2.55 m through its back wall; the south stoa of the mid 2nd century BC, 39.9 by about 6 m, 13 Doric columns, a great doorway in its back wall, roof tiles of Roman kind found; the north portico
   (36.5 m, 13 columns on the plan, three steps) and the east portico (13.1 m, 6 columns) laid with the paving, "not before Augustus"; the east temple of about 9.0 by 6.2 m on a podium (mid 1st to mid 2nd century AD);
   the square monument in the middle, a ring of 12 columns 7.4 m square round an inner square of 3 m (not dated); the fountain-reservoir at the north-west corner, 10.1 by 8.7 m (not dated); the round bath of 8.8 m
   in its square enclosure (Hellenistic); the street to Salamis along the south stoa (blue line of the town plan).
   Summit: the temple "mesure 31,87 x 15,12 m au niveau de la premiere assise de son soubassement (krepis), qui comportait trois degres", begun "dans le dernier quart du Ier s. apr. J.-C.", axis 131 degrees, front to the
   south-east; its four front columns at their measured places (3.6, 4.4 and 3.6 m apart, 1.4 m inside the edge of the base); the side walls 5.6 m either side of the axis, ending 2.4 m behind the columns; the wall with the
   door 5.2 m behind the columns (all read on the plan). Its look after the School's own restoration drawing (Archives EFA 23521): three steps all round, a narrow stair with low side walls in the middle of the front,
   columns with horned ("Nabataean") capitals, a pilaster with the same capital at each front corner of the walls, smooth ashlar, a tall door, a plain pediment, all of one pale local limestone ("aucune trace d'enduit peint").
   The "Maison Sud" of 10.7 by 8.6 m: a porch of five columns along its north-east side (3.8 m deep), two rooms behind it, doors as drawn. The small chapel (plan no. XI) 3.8 m from the north-east side of the temple:
   about 4.4 by 3.4 m, in line with the temple (read on the plan by me; the drawing shows it with a pediment of its own). The two great stone vases (made by the maker of the hill, as about 700 BC).
   Shore: the outer harbour of the end of the 4th century BC, in use "au plus tard jusqu'a la fin du IIIe s. av. J.-C.": its three moles at their measured lines, as rows of blocks.
   Ours (said in the Sources panel): every height (none is published; the temple's columns about ten times their thickness, after the drawing), the depth of the north and east porticoes (the plan gives their colonnades
   only), the two columns of the east temple's porch, what the square monument carried, the dome of the round bath, the roofs, how much of the moles showed above the water, the people.
   Left out: the baths north-east of the square (called late Roman), the court west of the west stoa (only pieces dug), the aqueduct from the north (its course is drawn as supposed, no height is published and the
   ground there is not surveyed in the scene), the Roman building against the north wall (no plan). */
/* ===== SOLOI ABOUT AD 200 (27.12.2026): the theatre on its measured plan, the town down to the shore, the two moles of the harbour =====
   Called by the maker of Soloi in before-scenes-b.js when it is asked for the scene "soloirome" (the same hill as in the kings' time). x east, z south of the point of that scene.
   THE THEATRE (The Swedish Cyprus Expedition III, 1937, pp. 548-582 and Plan XL; set on the ground through the outline of the rebuilt theatre in OpenStreetMap, good to about 1 m and 1.5 degrees):
   middle of the round floor 131.0 m east, 68.8 m north; it opens 15.5 degrees east of north. "The semicircle has a diameter of 17.0 m." (p. 563), lengthened towards the stage by a strip of 21.50 by 2.90 m;
   "The auditorium is semicircular with a diam. of 52.0 m." (p. 565, so printed), yet the same pages count "the lower circle contained 17 rows and the upper circle 13 rows" with seats "0.40 m. high and 0.40 m. wide" and 0.35 m more
   for the feet of the row above (p. 566): 30 rows of 0.75 m reach the outer wall, which Plan XL draws 29.9 to 31.3 m from the middle, as does the theatre rebuilt today; the seats are therefore set out to that wall (about 62 m across).
   "The diazoma is 0.55 m. wide" (p. 565); five stairs "dividing the auditorium in six" (p. 566), on the plan at 0, 35 and 70.5 degrees to each side; "there was room for about 3500 persons"; "The stage-building is a rectangular building, 36.15 m. long and 13.20 m. wide." (p. 567):
   stage 23.95 by 5.50 m on a rock platform about 2 m above the round floor, side buildings 3.55 m wide, a back building 6.00 m deep, ramps at the two ends; the front of the stage wall in two storeys of columns
   (lower shafts 2.96 m, upper about 2.68 m) of coloured marbles: greenish, light blue, light with red veins, dark blue, dark violet with white dots (p. 561); a roof of tiles (p. 562).
   THE HARBOUR (Plan XXXIII, good to about 50 m): two moles, the western 46 m and the eastern 82 m long, about 200 m apart; set at the shore of this scene. THE TOWN: no plan of its streets was found: houses in blocks along the main road. */
MORE9.soloiRome = function (K, E) {
  const T = K.THREE, st = stone9(K), { y9, alt0, shore, TH, GT, tx, tz } = E, thR = Math.atan2(tx, tz), F = frame9(TH[0], TH[1], thR), near = (x, z) => Math.hypot(x - TH[0], z - TH[1]);
  /* the edge of the town is not a straight line: it thins out towards the river in the west, the harbour in the east and the foot of the hill */
  const town = (x, z) => 1 - Math.pow((x - 115) / 290, 2) - Math.pow((z + 530) / 395, 2) + .2 * Math.sin(x / 41 + 1) * Math.cos(z / 33);
  const TL = blocks9(K, { c: [110, -530], ry: -.1745, x0: -290, x1: 290, z0: -400, z1: 400, cell: [44, 34], street: 6, ok: (x, z, m) => alt0(x, z) < 46 && z - shore(x) > 30 + m && x > -175 && z < -60 && near(x, z) > 74 && town(x, z) > K.rnd() * .34 });
  const occ = new Set(); for (const q of TL) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) occ.add((Math.round(q[0] / 12) + i) + ',' + (Math.round(q[1] / 12) + j));
  const built = (x, z) => occ.has(Math.round(x / 12) + ',' + Math.round(z / 12)) || near(x, z) < 47;
  const R1 = 30.6, t9 = (R1 - 8.5 - .55) / 30, rr = (i) => 8.5 + i * t9 + (i > 17 ? .55 : 0), seat = (i, deg) => { const r = rr(i) - t9 / 2, a = deg * Math.PI / 180, q = F.p(r * Math.sin(a), -r * Math.cos(a)); return [q, GT + i * .4]; };
  const part0 = () => {
    /* the seats as Plan XL draws them and as the report counts them: 30 rows, each about 0.72 m deep (the report: seat 0.40 m and 0.35 m for the feet of the row above), out to the outer wall 31.3 m from the middle;
       the walk between the two rings 0.55 m wide after the 17th row; five stairways in the lower ring at 0, 35 and 70.5 degrees to each side (measured on the plan), four more in the upper ring between them (the report: probable) */
    const rd = rr(17), ru = rd + .55; cavea9(K, st, { at: TH, y: GT, ry: thR, r0: 8.5, r1: R1, rows: 30, rise: 12, walk: [17, .55], top: 0, rail: 1, floor: st.slab(17, 17), stairAt: [[0, 8.5, rd], [35, 8.5, rd], [-35, 8.5, rd], [70.5, 8.5, rd], [-70.5, 8.5, rd], [17.5, ru, R1], [-17.5, ru, R1], [52.75, ru, R1], [-52.75, ru, R1]] });
    floor9(K, st.slab(21.5, 2.9), F.p(0, 1.45), 21.5, 2.9, GT + .045, F.ry); /* the strip that lengthens the round floor towards the stage */
    const mk = (hex) => K.plain(hex, { rough: .45 });
    scaena9(K, st, { at: TH, y: GT, ry: thR, w: 31.05, wing: 3.55, stage: 23.95, off: 2.9, deep: 5.5, sh: 2, wh: 12, n: 12, tiers: [[2.96, .53], [2.68, .48]], back: 6, shafts: [mk(0xb4c6ad), mk(0x414e6c), mk(0xe7d5cf), mk(0x5a4663), mk(0xa9b9c7)] });
    for (const s of [-1, 1]) { const q = F.p(s * (31.05 / 2 + 1.275), 2.9 + 2.75), e = K.mesh(new T.BoxGeometry(2.55, 2, 5.5), st.ash(5.5, 2), q[0], GT + 1, q[1]); e.rotation.y = F.ry; } /* the ramps at the two ends: with them the building is 36.15 m long */
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const hh = 2 - .4 * (i + 1), q = F.p(s * 7.2, 2.9 - .3 * (i + .5)), e = K.mesh(new T.BoxGeometry(1.3, hh, .3), st.lime, q[0], GT + hh / 2, q[1]); e.rotation.y = F.ry; } /* two small stairs from the stage down to the round floor */
  };
  const part1 = () => {
    for (const [i, deg] of [[3, -52], [3, -47], [5, 18], [5, 23], [8, -8], [8, -3], [11, 44], [14, -30], [14, -25], [20, 10], [24, -55], [24, 36]]) { const [q, y] = seat(i, deg); K.person({ at: q, y, face: 15, woman: (i + deg) % 3 === 0 }); }
    K.person({ at: F.p(-3, 5), y: GT + 2.08, face: 195 }); K.person({ at: F.p(1.5, 4.6), y: GT + 2.08, face: 200, woman: true }); K.person({ at: F.p(5.5, 5.4), y: GT + 2.08, face: 190 }); K.person({ at: F.p(-2, -3), y: GT + .05, face: 20 });
    tileTown9(K, st, TL, y9);
  };
  const part2 = () => { const mole = (x, d, len) => { const z0 = shore(x) + 8; beam9(K, st.ash(len, 4), [x, z0], [x + d[0] * (len + 8), z0 + d[1] * (len + 8)], -3.2, 6, 4.6); }; mole(341, [.423, -.906], 46); mole(545, [-.203, -.979], 82); };
  const sb = F.p(0, 13), se = F.p(-15, -15), co = F.p(0, 8.6);
  return { built, more: [part0, part1, part2],
    labels: [[TH[0], GT + 21, TH[1], 'The theatre: room for about 3,500', 'note', 2400], [sb[0], GT + 15.5, sb[1], 'The stage building, 36 m long', 'note', 500], [se[0], GT + 12, se[1], 'Seats in two rings: 17 rows and 13', 'note', 500], [445, 14, shore(445) - 40, 'The harbour between its two moles', 'note', 2400],
      [40, 34, -520, 'The town, down to the shore', 'note', 2400], [0, 82, 10, 'The hill where the town began', 'note', 2400], [co[0], GT + 10.5, co[1], 'Columns of coloured marble', 'note', 300]],
    note: { say: { 'later-soloi 1': 'Soloi about AD 200: the hill of the old town, the town down to the shore, the harbour with its two moles and the theatre in the north slope of the hill', 'later-soloi 2': 'the theatre of Soloi on its measured plan: a half circle of seats about 62 m across with its outer wall, cut into the slope, and the stage building before it', 'later-soloi 3': 'the seats in two rings (17 and 13 rows) and the front of the stage building with its two storeys of marble columns' },
      film: 'the light and the shadows.', bar: 'the theatre of Soloi about AD 200, on the plan of the Swedish Cyprus Expedition',
      recorded: 'the theatre as the Swedish Cyprus Expedition dug it in 1930 and drew it (Plan XL), built at the end of the 2nd or the beginning of the 3rd century AD: its middle 131.0 m east and 68.8 m north of the point of this scene (good to about 1 m), opening 15.5 degrees east of north; the round floor 17.0 m across with a strip of 21.50 by 2.90 m before the stage; the seats in a half circle cut in the rock and built up at the rim between two ring walls, the outer one 31.3 m from the middle on the plan (about 62 m across; the text of the report prints 52.0 m for the auditorium, but its 30 rows of 0.75 m reach the outer wall); 17 rows in the lower ring and 13 in the upper, seats 0.40 m high, a walk of 0.55 m between the rings, five stairs in the lower ring at the places the plan gives; room for about 3,500 people; the stage building 36.15 by 13.20 m with its ramps: stage 23.95 by 5.50 m about 2 m above the round floor, side buildings, a back building 6.00 m deep, three doors, two stairs to the round floor; the front of the stage wall in two storeys of columns, the lower shafts 2.96 m and the upper about 2.68 m long, of greenish, light blue, red-veined, dark blue and dark violet marble; a roof of tiles on the stage building; the harbour with two moles on the plan of the site (46 m and 82 m long), still working about AD 200; the hill, the shore and the river as in the scene of the kings (the same ground).',
      assumed: 'the height of the stage wall (12 m: the report prints this figure beside the stage without saying what it measures); the number of columns in each storey and their places; the four stairs of the upper ring (the report calls them probable); the top of the outer wall; the level of the round floor above the sea (37.5 m here; about 30 m by the contour lines of the site plan, which are good to 5 m) and the form of the cut in the slope; the vaults over the side entrances, the seats carried on over them and the boxes above them are not shown (the report: most probably); the two passages that entered at the level of the walk are not shown; the harbour moles are set at the shore of this scene, which lies up to 80 m north of the shore drawn in 1930 (their places are good to about 50 m); the houses of the town and their streets: no plan of them was found, they stand in blocks along the line of the main road, from the slope to the shore; the people and the trees. Left out because no measured plan or place was found: the market place, the street of columns, the fountain house; the temples at Cholades west of the town (their place is known to about 50 m only); the temple on the hill (whether it still stood is not recorded); the town wall (whether it was kept up is not recorded).' } };
};
MORE9.amathusRome = function (K, E) {
  const T = K.THREE, PI = Math.PI, st = stone9(K), y9 = E.y9, A = (e, n) => [e, -n], G = y9(299.9, 188.9), S = y9(0, 0);
  const plaster = K.mat('mud', 1, 1, { tile: 5, color: 0xf3ecdc }), sto = { order: 'doric', mat: st.stucco, wallMat: plaster }, over = (m, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -2 * k; m.polygonOffsetUnits = -40 * k; return m; };
  const poly = (pts, m, y) => { const sh = new T.Shape(pts.map((q) => new T.Vector2(q[0], -q[1]))), g = new T.ShapeGeometry(sh); g.rotateX(-PI / 2); return K.mesh(g, m, 0, y, 0); };
  const who = (e, n, y, face, o = {}) => K.person({ at: A(e, n), y, face, ...o });
  { const t0 = st.tile; st.tile = (w, h) => { const m = t0(w, h); m.userData.roof9 = 1; return m; }; } /* (the roofs can be taken off for a straight-down picture: window.SLNOROOF, see the end of part3) */
  /* the market place: the paved square between the three walks, open to the street on the south; the paved stretch of the street; the west walk (17 columns, 39.2 m, a doorway of 2.55 m in its back wall),
     the south walk (13 columns, 39.9 m, a great doorway in its back wall), the north and east walks */
  const part0 = () => {
    poly([A(279.1, -190.8), A(312.2, -169.5), A(319.2, -182.1), A(321.5, -197), A(318, -207.5), A(296.5, -218.2), A(296.9, -215.6)], over(st.slab(40, 40), 1), G + .12); /* 1,185 square metres, down to the street */
    poly([A(263.78, -242.16), A(327.77, -210.28), A(324.7, -204.1), A(260.7, -235.99)], over(st.slab(72, 7), 2), G + .3); /* the street, 7 m wide between the south end of the double hall and the south walk */
    /* the west walk is a double hall (plan: STOA DOUBLE): 17 columns and pillars toward the square (39.2 m), a middle wall 5.2 m behind them with a doorway of 2.55 m (23 m from the first column), and behind that wall a second hall
       0.8 m higher, with columns between end walls, open to the west; a closed room at the north end. s along the columns from the first one, t to the west */
    { const O = A(272.7, -181.8), a = [.580, .815], p = [-.815, .580], D = (s, t) => [O[0] + a[0] * s + p[0] * t, O[1] + a[1] * s + p[1] * t], y = G + .1, ry = Math.atan2(-a[1], a[0]), dor = { order: 'doric', mat: st.stucco };
      const top = colonnade9(K, st, D(0, 0), D(39.2, 0), 17, 4.2, .57, y, dor), hw = top - y;
      wallAB9(K, plaster, D(-6.8, 0), D(-.9, 0), y, hw, .6); wallAB9(K, plaster, D(40.1, 0), D(41.6, 0), y, hw, .6); wallAB9(K, plaster, D(-.6, .3), D(-.6, 5.2), y, hw, .5, [[0, 1.2, 2.4, 0]]);
      wallAB9(K, plaster, D(-6.8, 5.2), D(41.6, 5.2), y, hw + 1.45, .7, [[5.8, 2.55, 3.4, 0]]); wallAB9(K, plaster, D(-6.8, -.3), D(-6.8, 9.7), y, hw, .6); wallAB9(K, plaster, D(41.6, 9.7), D(41.6, -.3), y, hw, .6);
      beam9(K, st.slab(48.4, 4.35), D(-6.8, 7.72), D(41.6, 7.72), y - .3, 4.35, 1.1); beam9(K, st.lime, D(-6.8, 10.15), D(41.6, 10.15), y - .3, .5, .83); beam9(K, st.lime, D(-6.8, 10.65), D(41.6, 10.65), y - .3, .5, .56);
      wallAB9(K, plaster, D(-6.8, 9.4), D(2.2, 9.4), y, hw, .6); wallAB9(K, plaster, D(36.8, 9.4), D(41.6, 9.4), y, hw, .6); colonnade9(K, st, D(3.4, 9.4), D(35.6, 9.4), 15, 3.53, .5, y + .8, dor);
      floor9(K, over(st.slab(48.4, 5.2), 1), D(17.4, 2.6), 48.4, 5.2, y + .05, ry); gable9(K, st, D(17.4, 4.7), 48.7, 10.7, top, top + 1.75, ry, K.plain(0xf3ecdc, { rough: .95, side: T.DoubleSide })); }
    stoa9(K, st, A(276.4, -236.1), A(312.1, -218.3), 13, 4.2, .5, 6.1, G + .1, { ...sto, wh: 5.6, doors: [[-12.8, 2.1, 3.3, 0]] });
    stoa9(K, st, A(281.4, -189.2), A(311.5, -168.5), 13, 4, .5, -3.6, G + .1, { ...sto, wh: 5.3, step: .45 });
    stoa9(K, st, A(312.9, -170.6), A(319.2, -182.1), 6, 4, .5, -3.6, G + .1, { ...sto, wh: 5.3, step: .45 });
  };
  const part1 = () => {
    /* the little temple on the east side: about 9.0 by 6.2 m on a base, its front to the south-south-east (148 degrees) */
    temple9(K, st, { at: A(310.9, -180.4), ry: Math.atan2(.5299, .848), y: G + .1, w: 6.2, l: 9, ph: 1.1, ch: 4.2, cd: .5, front: 2, order: 'doric' });
    /* the square monument in the middle: an inner square of 3 m with four piers, in a ring of twelve columns 7.4 m square, on a low step */
    { const R = [A(300.5, -183.7), A(304.9, -189.6), A(299, -194), A(294.6, -188.1)], c = A(299.9, -188.9), ry = Math.atan2(-(R[1][1] - R[0][1]), R[1][0] - R[0][0]), base = K.mesh(new T.BoxGeometry(8.8, .3, 8.8), st.lime, c[0], G + .3, c[1]); base.rotation.y = ry;
      for (let i = 0; i < 4; i++) colonnade9(K, st, R[i], R[(i + 1) % 4], 4, 3.6, .46, G + .45, { order: 'doric', mat: st.stucco, beam: .32, ends: i % 2 === 0 });
      const inn = K.mesh(new T.BoxGeometry(3, .9, 3), st.lime, c[0], G + .9, c[1]); inn.rotation.y = ry; for (const q of [A(300.3, -186.8), A(301.9, -189.3), A(299.6, -190.9), A(297.8, -188.6)]) { const p = K.mesh(new T.BoxGeometry(.6, 2.4, .6), st.lime, q[0], G + 1.65, q[1]); p.rotation.y = ry; } }
    /* the fountain-reservoir at the north-west corner: thick walls round two basins */
    { const Q = [A(262.4, -159), A(266.4, -166.7), A(258.1, -172.5), A(253.2, -167.5)]; for (let i = 0; i < 4; i++) wallAB9(K, plaster, Q[i], Q[(i + 1) % 4], G - .3, 1.8, .8); const m0 = [(Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[1][1]) / 2], m1 = [(Q[2][0] + Q[3][0]) / 2, (Q[2][1] + Q[3][1]) / 2]; wallAB9(K, plaster, m0, m1, G - .3, 1.8, .6); poly(Q, st.water(), G + 1.1).userData.noShadow = 1; }
    /* the round bath behind the south walk, 8.8 m across, inside its square wall */
    { const c = A(307.4, -237.1), Q = [A(310.2, -231.2), A(314.1, -239.8), A(305.2, -243.9), A(301.5, -235.6)]; for (let i = 0; i < 4; i++) wallAB9(K, plaster, Q[i], Q[(i + 1) % 4], G - .3, 2.9, .5, i === 0 ? [[0, 1.2, 2.4, 0]] : []);
      const rm = K.mat('mud', 28, 3.5, { tile: 5, color: 0xf3ecdc, side: T.DoubleSide }); K.mesh(new T.CylinderGeometry(4.4, 4.4, 3.5, 40, 1, true), rm, c[0], G + 1.45, c[1]); const dg = new T.SphereGeometry(4.4, 32, 10, 0, 2 * PI, 0, PI / 2); dg.scale(1, .55, 1); K.mesh(dg, st.mortar, c[0], G + 3.2, c[1]);
      /* the round room stands in a square building: a flat roof between the outer walls and the dome; the door, with the dark of the room behind it */
      const ry = Math.atan2(-(Q[1][1] - Q[0][1]), Q[1][0] - Q[0][0]), slab = K.mesh(new T.BoxGeometry(9.9, .3, 9.9), st.mortar, c[0], G + 2.55, c[1]); slab.rotation.y = ry;
      const dm = [(Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[1][1]) / 2], dn = [c[0] - dm[0], c[1] - dm[1]], dl = Math.hypot(dn[0], dn[1]), dk = K.mesh(new T.BoxGeometry(1.2, 2.1, .12), st.dark, dm[0] + dn[0] / dl * .2, G + 1.05, dm[1] + dn[1] / dl * .2); dk.rotation.y = ry; }
    who(296, -200, G + .12, 60); who(305, -196, G + .12, 250, { woman: true }); who(291, -193, G + .12, 120); who(309, -207, G + .12, 20); who(286.5, -229.5, G + .32, 70, { woman: true }); who(303, -176, G + .12, 200);
    K.person({ at: A(270, -237), y: G + .32, walk: [A(300, -222), A(322, -211), A(270, -237)], speed: .85, yAt: () => G + .32 });
  };
  /* the temple of Aphrodite on the top: 31.87 by 15.12 m on three steps, its front to the south-east (131 degrees). Its own measure: u to the north-east, w to the front */
  const F = frame9(0, 0, Math.atan2(.7536, .6574)), lm = K.plain(0xeadfc2, { rough: .9 }), lm2 = K.plain(0xeadfc2, { rough: .9, side: T.DoubleSide }), wm = st.ash(1, 1), top = .78, tall = 10.4;
  wm.color.setHex(0xfff3d6);
  const box = (u, w, lu, h, lw, yy, m) => { const q = F.p(u, w), e = K.mesh(new T.BoxGeometry(lu, h, lw), m, q[0], S + yy + h / 2, q[1]); e.rotation.y = F.ry; return e; };
  const part2 = () => {
    for (let i = 0; i < 3; i++) box(0, 0, 15.12 - .66 * i, .26 * (i + 1) + .6, 31.87 - .66 * i, -.6, lm); /* the base of three steps */
    for (let j = 0; j < 6; j++) box(0, 15.275 + .3 * j + .15, 5.2, top - .13 * j + .6, .3, -.6, lm); for (const q of [-1, 1]) box(q * 2.78, 16.2, .36, 1.75, 1.95, -.6, lm); /* the narrow stair in the middle of the front, between low side walls */
    /* the four columns of the front at their measured places, with the horned capitals: a round bell, a square block that widens to nearly 2 m, a thin slab */
    const ncol = (h, d) => { const r = d / 2, rt = r * .86, y1 = h - 1.3, P = [[r * 1.36, 0], [r * 1.36, .16], [r * 1.22, .24], [r * 1.3, .38], [r * 1.1, .5], [r, .6]]; for (let i = 1; i <= 5; i++) { const t = i / 5; P.push([r + (rt - r) * t, .6 + (y1 - .6) * t]); } P.push([rt * 1.08, y1 + .12], [rt * 1.22, y1 + .5]);
      const fr = new T.CylinderGeometry(.95 * Math.SQRT2, rt * 1.22 * Math.SQRT2, .7, 4, 1); fr.rotateY(PI / 4); fr.translate(0, y1 + .85, 0); const ab = new T.BoxGeometry(1.96, .1, 1.96); ab.translate(0, h - .05, 0); return mergeGeometries([new T.LatheGeometry(P.map((q) => new T.Vector2(q[0], q[1])), 20), fr, ab]); };
    const cols = []; for (const u of [5.8, 2.2, -2.2, -5.8]) { const q = F.p(u, 14.5); cols.push([q[0], S + top, q[1], F.ry]); } many9(K, ncol(tall, 1.05), lm, cols);
    /* the walls of smooth ashlar: the two long walls end in pilasters with the same capital, 2.4 m behind the corner columns; the wall with the tall door stands 5.2 m behind the columns */
    const yb = S + top; wallAB9(K, wm, F.p(-5.6, -14.4), F.p(-5.6, 12.1), yb, tall, .9); wallAB9(K, wm, F.p(5.6, 12.1), F.p(5.6, -14.4), yb, tall, .9); wallAB9(K, wm, F.p(5.6, -13.95), F.p(-5.6, -13.95), yb, tall, .9); wallAB9(K, wm, F.p(-5.15, 9.3), F.p(5.15, 9.3), yb, tall, .9, [[0, 3.1, 7.4, 0]]);
    for (const q of [-1, 1]) { box(q * 5.6, 12.1, 1.15, tall - .8, 1.15, top, lm); const p = F.p(q * 5.6, 12.1), cap = new T.CylinderGeometry(.95 * Math.SQRT2, .6 * Math.SQRT2, .7, 4, 1); cap.rotateY(PI / 4); K.mesh(cap, lm, p[0], S + top + tall - .45, p[1]).rotation.y = F.ry; box(q * 5.6, 12.1, 1.96, .1, 1.96, top + tall - .1, lm); box(q * 1.72, 9.8, .34, 7.57, .14, top, lm); }
    box(0, 9.8, 3.78, .42, .18, top + 7.4, lm); box(0, 8.95, 3.3, 7.4, .1, top, st.dark);
    for (const q of [-1, 1]) for (const w of [-14.3, -8.6]) { box(q * 5.95, w, .5, tall - .8, 1.15, top, lm); box(q * 5.95, w, .9, .7, 1.6, top + tall - .8, lm); } /* pilasters at the back corners and on the long sides toward the back ("vers l'arriere des longs cotes") */
    /* the beam and the ledge with its row of small blocks; the plain pediments and the roof */
    const ye = top + tall, wc = .1, len = 29.9, wid = 12.75; box(0, wc, wid, 1.5, len, ye, lm); box(0, wc, wid + .7, .32, len + .7, ye + 1.5, lm);
    { const list = [], g = new T.BoxGeometry(.22, .2, .16); for (let v = -14.7; v <= 14.95; v += .5) for (const q of [-1, 1]) { const p = F.p(q * (wid / 2 + .08), v); list.push([p[0], S + ye + 1.38, p[1], F.ry + PI / 2]); } for (let u = -6.2; u <= 6.21; u += .5) for (const v of [-14.93, 15.13]) { const p = F.p(u, v); list.push([p[0], S + ye + 1.38, p[1], F.ry]); } many9(K, g, lm, list); }
    gable9(K, st, F.p(0, wc), len + .9, wid + .9, S + ye + 1.82, S + ye + 4.35, F.ry + PI / 2, lm2);
  };
  const part3 = () => {
    /* the house south of the temple front, 10.7 by 8.6 m (plan no. IX): a porch of five columns along its north-east side, two rooms behind; s along the columns, t into the house */
    { const P1 = [-3.5, 13.2], a = [.869, .495], d = [-.502, .864], H = (s, t) => [P1[0] + a[0] * s + d[0] * t, P1[1] + a[1] * s + d[1] * t], yh = S - .3, hw = 3.6, ry = Math.atan2(-a[1], a[0]);
      wallAB9(K, plaster, H(0, 0), H(0, 8.56), yh, hw, .5, [[-2.48, 1.4, 2.5, 0]]); wallAB9(K, plaster, H(0, 8.56), H(10.7, 8.56), yh, hw, .5); wallAB9(K, plaster, H(10.7, 8.56), H(10.7, 0), yh, hw, .5);
      wallAB9(K, plaster, H(0, 3.8), H(10.7, 3.8), yh, hw, .45, [[-3.65, .95, 2.4, 0], [2.07, .95, 2.4, 0]]); wallAB9(K, plaster, H(3.6, 3.8), H(3.6, 8.56), yh, hw, .45);
      const list = []; for (const s of [1.8, 3.49, 5.18, 6.87, 8.56]) { const q = H(s, .25); list.push([q[0], S, q[1], ry]); } many9(K, col9(T, 2.9, .4, 'doric'), st.stucco, list); beam9(K, st.lime, H(0, .25), H(10.7, .25), S + 2.9, .5, .4);
      floor9(K, over(st.slab(10.7, 3.8), 1), H(5.35, 1.9), 10.7, 3.8, S + .08, ry); gable9(K, st, H(5.35, 4.28), 11.4, 9.3, S + 3.3, S + 5, ry, K.plain(0xefe6d2, { rough: .95, side: T.DoubleSide })); }
    /* the small chapel beside the temple (plan no. XI): about 4.4 by 3.4 m, in line with the temple, 3.8 m from its north-east side; its door and pediment to the south-east, as in the School's drawing */
    { const c = [13.24, 9.12], yb = S - .3, hw = 3.9, W = (u0, w0, u1, w1, doors) => wallAB9(K, wm, F.p(c[0] + u0, c[1] + w0), F.p(c[0] + u1, c[1] + w1), yb, hw, .45, doors);
      W(-1.72, -2.18, -1.72, 2.18); W(1.72, 2.18, 1.72, -2.18); W(1.72, -2.18, -1.72, -2.18); W(-1.72, 2.18, 1.72, 2.18, [[0, 1.2, 2.7, 0]]); box(c[0], c[1] + 1.8, 1.4, 2.4, .1, 0, st.dark);
      box(c[0], c[1], 3.9, .3, 4.82, 3.6, lm); gable9(K, st, F.p(c[0], c[1]), 5, 4.1, S + 3.9, S + 4.7, F.ry + PI / 2, lm2); }
    /* the three moles of the harbour of about 300 BC, given up within a hundred years: rows of blocks along their measured lines, at the level of the water */
    { const list = [], g = new T.BoxGeometry(2.4, 1.1, 1.5); let k = 11; const rnd = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
      for (const [a, b] of [[[208, 442], [257, 546]], [[257, 546], [427, 491]], [[411, 300], [434, 469]]]) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(len / 2.6), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
        for (let i = 0; i <= n; i++) for (const side of [-1.6, 0, 1.6]) { if (rnd() < .3) continue; const t = i / n, x = a[0] + (b[0] - a[0]) * t + Math.sin(ry) * side + (rnd() - .5) * .8, z = a[1] + (b[1] - a[1]) * t + Math.cos(ry) * side + (rnd() - .5) * .8; list.push([x, Math.max(y9(x, z), -.25) + .1 + (rnd() - .5) * .3, z, ry + (rnd() - .5) * .25]); } }
      many9(K, g, K.mat('rubble', 2.4, 1.1, { tile: 2.4, color: 0xd9cfb8 }), list); }
    who(22, -14, S, 320); who(24.5, -11.5, S, 300, { woman: true }); who(30, -6, S, 250); who(14, -21, S, 30); who(36, 0, S, 220, { woman: true });
    if (typeof window !== 'undefined' && window.SLNOROOF) K.group.traverse((o) => { if (o.material && o.material.userData && o.material.userData.roof9) o.visible = false; });
  };
  const Lb = (x, z, y, text, far) => [x, y, z, text, 'note', far];
  return { more: [part0, part1, part2, part3],
    labels: [Lb(300, 200, G + 5.5, 'A paved square of about 1,200 square metres', 900), Lb(283, 198, G + 8, 'The west walk: 17 columns, 39 m', 900), Lb(295, 229, G + 8, 'The south walk: 13 columns, 40 m', 900), Lb(297, 178, G + 7.5, 'The north walk', 900),
      Lb(299.9, 188.9, G + 6.2, 'A monument in a ring of twelve columns', 300), Lb(310.9, 180.4, G + 9, 'A little temple, new about AD 100', 300), Lb(307.4, 237.1, G + 6.5, 'A round bath house, 8.8 m across', 300), Lb(259.5, 166, G + 4, 'A fountain with two basins', 300),
      Lb(0, 0, S + 17.5, 'The temple of Aphrodite: 32 m long, four columns', 900), Lb(32.3, 3, S + 3.6, 'Two stone vases of the old sanctuary, 1.9 m high', 300), Lb(-1, 19.5, S + 6.4, 'A house beside the temple', 300),
      Lb(0, 0, S + 26, 'The temple of Aphrodite on the top', 2400), Lb(300, 190, G + 18, 'The market place', 2400), Lb(9, 230, y9(9, 230) + 16, 'Here stood the palace of the kings', 2400), Lb(-163, 248, y9(-163, 248) + 13, 'The old wall round hill and town', 2400),
      Lb(300, 340, 7, 'The cove of the kings: marsh now', 2400), Lb(424, 392, 7, 'The moles of a harbour given up long ago', 2400), Lb(440, 160, y9(440, 160) + 12, 'The street to Salamis', 2400)],
    note: { say: { 'later-amathus 1': 'the hill of Amathus about AD 150: the temple of Aphrodite on the top, the empty terrace of the palace on the slope, the old wall round hill and town, the market place at the foot',
        'later-amathus 2': 'the shore of Amathus about AD 150: the filled cove, marsh now, behind the beach; the three moles of the harbour of about 300 BC at their measured lines; the street to Salamis through the lower town',
        'later-amathus 3': 'the market place of Amathus about AD 150 on the plan of the French School: a paved square of nearly 1,200 square metres between the west stoa (17 columns), the north and east porticoes and the street before the south stoa (13 columns)',
        'later-amathus 4': 'the middle and the east side of the square: the square monument, a ring of twelve columns 7.4 m square; the east temple of about 9.0 by 6.2 m on its base',
        'later-amathus 5': 'behind the south stoa the round bath of 8.8 m in its square enclosure, of the Hellenistic period',
        'later-amathus 6': 'the summit of Amathus about AD 150: the temple of Aphrodite, 31.87 by 15.12 m on three steps with four columns in front, begun in the last quarter of the 1st century AD; the two stone vases of the 7th century BC before it; the house and the small chapel beside it' },
      film: 'the tone of the stone and the plaster, the light and the shadows.', bar: 'Amathus about AD 150 on its hill, 88 m high: the market place at the foot and the temple of Aphrodite on the top, each building at its measured place on the plans of the French School at Athens',
      recorded: 'the hill of Amathus, 88 m high (261 by 395 m at the 50 m line), with the shore as it is today; the old wall round hill and town, standing but no longer kept as a defence in the Roman peace; the palace terrace empty since the palace burned between 296 and 294 BC; the cove behind the beach filled up by the end of the Hellenistic period, its ground still marshy; the outer harbour of the end of the 4th century BC, in use at the latest until the end of the 3rd, with its three moles at their measured lines; the street to Salamis through the lower town (town plan of 1996). The market place as dug (plan of the French School at Athens, set on the ground to about 0.4 m): a paved square of nearly 1,200 square metres; the west stoa of the 3rd century BC, a double hall, in its later state with 17 columns and pillars toward the square (colonnade 39.2 m), a middle wall with a doorway of about 2.55 m, and a second hall behind it at a higher level, open to the west through columns between end walls; the street, about 7 m wide, between its south end and the south stoa; the south stoa of the mid 2nd century BC, 39.9 by about 6 m, with 13 Doric columns and a great doorway in its back wall; the north portico (36.5 m, 13 columns) and the east portico (13.1 m, 6 columns), laid with the paving not before Augustus; the east temple of about 9.0 by 6.2 m on a base, of the mid 1st to mid 2nd century AD; the square monument in the middle, twelve columns in a ring 7.4 m square round an inner square of 3 m; the fountain-reservoir of 10.1 by 8.7 m; the round bath of 8.8 m in its square enclosure. The temple of Aphrodite on the summit: 31.87 by 15.12 m at the first course of its base of three steps (no podium), its long axis at 131 degrees with the front to the south-east, four columns in front at measured places (3.6, 4.4 and 3.6 m apart), pilasters at the corners, capitals of the kind called Nabataean, a pronaos, a cella and a back room; begun in the last quarter of the 1st century AD and given up about the middle of the 3rd; of bare local limestone without painted plaster; south of its front the Maison Sud of 10.7 by 8.6 m with five column bases along its north-east side; beside its north-east wall a small chapel; east of it the two great stone vases of the 7th century BC, 3.2 m across, the only things kept from the old sanctuary.',
      assumed: 'every height (none is published): the columns of the temple are drawn about ten times their thickness and its stair, door, ledge and pediment after the restoration drawing of the French School; the form of the capitals in detail; all roofs; how deep the north and east porticoes of the market place were (the plan gives only their rows of columns); the number of columns on the west side of the double hall and its roof in two slopes; where the paving of the square ended on the east; the two columns of the little temple\'s porch; what the square monument carried (its date is not published either); the dome of the round bath, whose last use is not known; the size of the small chapel (about 4.4 by 3.4 m, read on the plan by me) and its door; the rooms of the Maison Sud above their footings; how much of the moles showed above the water about AD 150; the street west and east of its dug stretch (the line of the town plan); every house of the town and the form of the wall, as in the scene of the kings\' Amathus; the marsh plants, the trees and the people. The place of the summit against the lower town is known to about 10 m. Left out: the baths north-east of the square (called late Roman by the excavators), the court west of the west stoa (only pieces of it are dug), the aqueduct that brought water from the north (its course is drawn as supposed and its height is not published), a Roman building against the north wall (no plan is published).' } };
};
/* ===== (27.12.2026) OLD PAPHOS ABOUT AD 150: THE SANCTUARY OF APHRODITE, THE OLD HOLY PLACE AND THE ROMAN HALLS =====
   Walls from the plan of the Department of Antiquities on the site board (photograph: Commons File:Sanctuary_of_Aphrodite,_Palaepaphos.jpg, 2836 x 1984 px, south at the top; scale bar 412 px = 30 m; three kinds of
   hatching: Late Bronze Age, Roman, Mediaeval), traced by program (scripts/plantrace/kouklia_trace.py, kouklia_lines.py): hatching closed over 4 px, thin lines opened away over 3 px; the faces of every long wall read
   from the traced pieces. x east, z south of the north end of the old west wall. The Roman halls have their own measure: u along the South Stoa to the west-north-west (bearing 298.3 degrees, the line through its
   seven hatched columns), v to the north, zero at the middle of the row of columns (44.93 m east, 19.13 m north of the wall end).
   SOUTH STOA: outer faces u -36.7 to 35.3 (72.0 m) and v -9.47 to 9.68 (19.15 m); outer walls 1.55 (south), 1.9 (north), 1.6 (east end), 1.8 m (west end) thick; inside, a low wall 1.05 m thick all round, its inner
   faces at v -5.3 and 5.3 and at u -31.1 and 30.8: the floor inside it 61.9 by 10.6 m (published: a mosaic of 56 by 11 m), the raised platform behind it about 2.5 m wide (published: 3.0 m); the row of columns
   down the middle: 15 drawn on the plan (7 hatched ones traced, 8 outlined ones read), 3 more where the row has gaps, about 3.2 m apart. On its south side a square room with walls about 2 m thick, 10.05 m wide
   outside (u -5.92 to 4.13) and standing out 7.9 m (to v -17.4), 5.7 m wide inside: the way down to the old court ("A ramp or stair led down from the middle of the South Stoa to the old temenos").
   EAST WING: a south block against the stoa (east face u -36.5 to -34.3, north face from -30.1 / 27.0 to -11.7 / 24.9, west face u -13.0 to -11.7; a wall along its middle) and a north block (south face from
   -32.4 / 33.0 to -11.3 / 30.9, west face from -11.3 / 30.9 to -8.8 / 51.1, an east wall drawn in outline from -33.7 / 36.1 to -31.1 / 46.8); between them the way in from the east, 5.8 m on the plan
   (published 5.50 m). NORTH SIDE: a wall along v 50.5 (traced from u -5.6 to 10.9), the south wall of the North Hall from -29 / 60.6 to 33 / 58.7, its north wall from 1 / 71.4 to 38 / 70.3, its west end wall at
   u 36.4 to 38.2 (published: hall 62 by 12.50 m; on the plan 12.5 m wide and kept for 67 m).
   OLD SANCTUARY (about 1200 BC, kept in use): the west wall from 4.9 W / 27.8 S to the zero point (28.1 m, bearing 9 to 10 degrees), a white block in its line 10 m from the north end (the entrance);
   the hall north-east of its end: south wall from 5.2 E / 1.3 S to 16.4 E / 5.1 S, north wall from 11.0 E / 21.2 N to 22.9 E / 17.2 N, a row of pier bases inside (15.5 / 9.2, 16.5 / 12.2, 17.6 / 15.6) and one along
   its east side (19.7 / 7.8, 20.8 / 11.1, 21.9 / 14.3), wall pieces along its west side.
   Ours (said in the Sources panel): every height, every roof, every door, how much lower the old court lay, how far the old court reached, the form of the stair. Left out: the two rows of square bases in
   the court (hatched as Mediaeval on the plan), the west side of the court (under modern houses), the cone-shaped stone and its shrine, whose place is not known. */
SCENES.oldpaphos = function (K) {
  const T = K.THREE, PI = Math.PI, st = stone9(K), ash = ashlarMaker(K), cl = (v) => Math.max(0, Math.min(1, v)), sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); }, L = 3, LOW = -.9; /* the old court lies three feet (0.9 m) below the Roman level: the rock was cut down to a level platform there (excavation of 1888) */
  const F = frame9(44.93, -19.13, 151.7 * PI / 180), P = (u, v) => F.p(u, v), UV = (x, z) => [(x - 44.93) * -.8805 + (-z - 19.13) * .4741, (x - 44.93) * .4741 + (-z - 19.13) * .8805], B = (e, n) => [e, -n];
  const y9 = (x, z) => { const v = UV(x, z)[1], r = Math.hypot(x - 45, z + 32), e = 200 - r, q = cl(e / 90), n = Math.sin(x / 19) * Math.cos(z / 23) * .4 * cl((r - 112) / 30); return (L + n + LOW * sm(-4.6, -8.4, v) * cl((132 - r) / 20)) * q * q * (3 - 2 * q) - L - .9 * (1 - cl(e / 26)); };
  hill9(K, axis9(-170, 260, -34, 124, 3, 11), axis9(-250, 180, -112, 44, 3, 11), y9, 5, (x, z) => .9 * cl((Math.hypot(x - 45, z + 32) + 16 * Math.sin(x / 27 + 1) * Math.cos(z / 33) + 9 * Math.sin((x - z) / 13) - 86) / 60));
  const plaster = K.mat('mud', 1, 1, { tile: 5, color: 0xf3ecdc }), plaster2 = K.plain(0xefe6d2, { rough: .95, side: T.DoubleSide }), tileM = K.plain(0xb3623e, { rough: .9, side: T.DoubleSide }), wm = st.wall, pm = K.plain(0xe9e0cc, { rough: .9 });
  const over = (m, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -2 * k; m.polygonOffsetUnits = -40 * k; return m; }, grab = (f) => { const n = K.group.children.length; f(); return K.group.children.slice(n); };
  const box = (u, v, lu, h, lv, y, m) => { const q = P(u, v), e = K.mesh(new T.BoxGeometry(lu, h, lv), m, q[0], y + h / 2, q[1]); e.rotation.y = F.ry; return e; };
  const W = (u0, v0, u1, v1, y, h, t, doors, m) => wallAB9(K, m || wm, P(u0, v0), P(u1, v1), y, h, t, doors);
  const hip = (pts, y, o) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(roofOver9(T, pts, y, o || {}), 3)); g.computeVertexNormals(); return K.mesh(g, tileM, 0, 0, 0); };
  const poly = (pts, m, y) => { const sh = new T.Shape(pts.map((q) => new T.Vector2(q[0], -q[1]))), g = new T.ShapeGeometry(sh); g.rotateX(-PI / 2); return K.mesh(g, m, 0, y, 0); };
  /* a floor of small stones in a pattern of squares and lozenges (the colours are ours) */
  const mosaic = (w, h) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e9e2d2'; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const X = k * 64, Y = r * 64; x.strokeStyle = '#4b4a48'; x.lineWidth = 3; x.strokeRect(X + 4, Y + 4, 56, 56); x.fillStyle = (r + k) % 2 ? '#9a4f3a' : '#5f6c78'; x.beginPath(); x.moveTo(X + 32, Y + 10); x.lineTo(X + 54, Y + 32); x.lineTo(X + 32, Y + 54); x.lineTo(X + 10, Y + 32); x.closePath(); x.fill(); x.fillStyle = '#e9e2d2'; x.fillRect(X + 26, Y + 26, 12, 12); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.repeat.set(w / 3.2, h / 3.2); return K.formed(new T.MeshStandardMaterial({ map: t, roughness: .7, metalness: 0 })); };
  /* ---- THE SOUTH STOA: outer walls, the platform with its low wall all round, the mosaic floor, eighteen columns down the middle, a roof in two slopes */
  const HW = 6.5, HC = 8.4, CU = [-28.61, -25.24, -22.35, -19.15, -15.85, -12.6, -9.25, -5.75, -2.2, 1.32, 4.31, 7.6, 10.7, 13.96, 17.1, 20.3, 23.56, 26.6];
  W(-36.7, -8.7, 35.3, -8.7, LOW - .3, HW - LOW + .3, 1.55, [[0, 5.74, 3.9 - LOW + .3, 0]]); W(-36.7, 8.74, 35.3, 8.74, -.3, HW + .3, 1.9, [[-3.8, 3.2, 4.4, 0]]); W(-35.9, -9.47, -35.9, 9.68, LOW - .3, HW - LOW + .3, 1.6); W(34.4, 9.68, 34.4, -9.47, LOW - .3, HW - LOW + .3, 1.8);
  /* the raised walk all round, one step high, and before it the low wall (0.6 m) that frames the floor */
  box(-.8, -6.62, 68.6, .3, 2.62, 0, pm); box(-.8, 6.55, 68.6, .3, 2.5, 0, pm); box(-33.1, 0, 4, .3, 10.6, 0, pm); box(32.15, 0, 2.7, .3, 10.6, 0, pm);
  box(-.15, -5.84, 63.3, .6, 1.07, 0, pm); box(-.15, 5.83, 63.3, .6, 1.07, 0, pm); box(-31.8, 0, 1.35, .6, 9.6, 0, pm); box(31.1, 0, .62, .6, 9.6, 0, pm);
  floor9(K, over(mosaic(61.9, 10.6), 1), P(-.15, 0), 61.9, 10.6, .06, F.ry);
  many9(K, col9(T, HC, .95, 'doric'), st.lime, CU.map((u) => { const q = P(u, 0); return [q[0], .05, q[1], F.ry]; })); beam9(K, st.lime, P(-33.5, 0), P(32.6, 0), HC, .9, .5);
  const roofS = grab(() => gable9(K, st, P(-.7, .1), 72.8, 20.4, HW, HW + 2.55, F.ry, plaster2));
  /* the square room on the south side: thick walls round the stair that comes down to the old court */
  W(-4.74, -9.47, -4.74, -17.4, LOW - .3, 5.6, 2.37); W(3.16, -17.4, 3.16, -9.47, LOW - .3, 5.6, 1.94); W(-5.92, -16.45, 4.13, -16.45, LOW - .3, 5.6, 1.9, [[.2, 2.6, 3.4, 0]]);
  for (let i = 0; i < 5; i++) box(-.68, -10 - 1.05 * i, 5.74, 1.3 - .2 * i, 1.05, LOW - .3, st.lime); box(-.68, -14.95, 5.74, .3, 1.1, LOW - .3, st.lime);
  const roofR = grab(() => gable9(K, st, P(-.9, -13.6), 8.6, 10.4, LOW - .3 + 5.6, LOW - .3 + 6.8, F.ry + PI / 2, plaster2));
  /* ---- THE EAST WING: two blocks of rooms; between them the way in from the east */
  const HE = 5;
  W(-35.7, 9.7, -33.5, 27, -.3, HE + .3, 1.6); W(-34.3, 26.3, -11.9, 24, -.3, HE + .3, 1.9); W(-13.55, 9.7, -12.65, 24.6, -.3, HE + .3, 1.3, [[-3.7, 1.3, 2.5, 0], [4.3, 1.3, 2.5, 0]]); W(-35, 18.9, -13.3, 17.4, -.3, HE + .3, 1.9);
  const roofE = [hip([P(-36.6, 9.6), P(-34.3, 27.5), P(-11.6, 25), P(-12.9, 9.6)], HE, { th: -F.ry, over: .5, rise: 2.2 })];
  W(-33.4, 33.9, -11.4, 31.8, -.3, HE + .3, 1.9); W(-12.25, 31, -9.75, 50.6, -.3, HE + .3, 1.9, [[1.5, 1.4, 2.5, 0]]); W(-34.2, 33.4, -31.6, 50.4, -.3, HE + .3, .9); W(-22, 33.6, -21.3, 37.6, -.3, HE + .3, 1.2);
  roofE.push(hip([P(-34.8, 33), P(-32, 51.3), P(-8.8, 51.3), P(-11.3, 30.9)], HE, { th: -F.ry, over: .5, rise: 2.2 }));
  /* ---- THE NORTH SIDE: a covered walk along the court and behind it the North Hall, 12.5 m wide */
  const HN = 6, V0 = (u) => 59.7 - (u + 29) * .0306, V1 = (u) => 71.6 - (u - 1) * .0297;
  W(-34.2, 50.5, 37.3, 50.5, -.3, 4.5, 1.7, [[-9.5, 2.2, 3.2, 0], [12, 2.2, 3.2, 0]]); /* (east of u -29 this wall is the north wall of the east wing's north block) */ W(-29, V0(-29), 36.4, V0(36.4), -.3, HN + .3, 1.8, [[.3, 2.2, 3.4, 0]]); W(-29, V1(-29), 38.2, V1(38.2), -.3, HN + .3, 1.4); W(37.3, 49.7, 37.3, 71, -.3, HN + .3, 1.8); W(-29, 49.7, -29, V1(-29) + .7, -.3, HN + .3, 1.6);
  const roofN = grab(() => { gable9(K, st, P(4.6, (V0(4.6) + V1(4.6)) / 2), 68.6, 14.2, HN, HN + 2, F.ry + .0301, plaster2); slope9(K, st.tile(67, 9), P(-29.6, 49.5), P(38.2, 49.5), 9.6, 4.2, HN - .25, .18, .5); });
  /* ---- THE OLD SANCTUARY: the west wall of great upright blocks with its entrance, the stub of the south wall, the hall with its two rows of piers */
  { const a = B(-4.9, -27.8), b = B(-.5, -.1), len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, ry = Math.atan2(-uz, ux), at = (s) => [a[0] + ux * s, a[1] + uz * s];
    const slab = (s0, s1) => { const c = at((s0 + s1) / 2), l = s1 - s0, m = K.mesh(new T.BoxGeometry(l - .06, 2, .62), K.mat('mud', l, 2, { tile: 3.4, color: 0xf0e6d0 }), c[0], LOW + 1.36, c[1]); m.rotation.y = ry; const f = K.mesh(new T.BoxGeometry(l - .02, .5, .95), ash(l, .5), c[0], LOW + .11, c[1]); f.rotation.y = ry; };
    for (let i = 0; i < 4; i++) slab(i * 4.19, (i + 1) * 4.19); slab(19.2, 23.65); slab(23.65, 28.1);
    { const c = at(17.97), th = K.mesh(new T.BoxGeometry(2.45, .3, 1.5), st.lime, c[0], LOW + .1, c[1]); th.rotation.y = ry; }
    const s0 = B(-4.9, -27.8), s1 = B(-.6, -28.7), sl = Math.hypot(s1[0] - s0[0], s1[1] - s0[1]), sc = [(s0[0] + s1[0]) / 2, (s0[1] + s1[1]) / 2], sm2 = K.mesh(new T.BoxGeometry(sl, 2, .62), K.mat('mud', sl, 2, { tile: 3.4, color: 0xf0e6d0 }), sc[0], LOW + 1.36, sc[1]); sm2.rotation.y = Math.atan2(-(s1[1] - s0[1]), s1[0] - s0[0]); }
  const hallTop = [];
  { const h = 3.2, wa = (p, q, t) => { const m = wallAB9(K, ash(1, 1), B(p[0], p[1]), B(q[0], q[1]), LOW - .2, h + .2, t); return m; };
    wa([5.0, -1.2], [16.5, -5.0], .9); wa([10.9, 21.3], [23.0, 17.2], .9); wa([4.6, -1.0], [11.2, 21.4], .9);
    const lime = K.mat('mud', 1, 1, { tile: 3, color: 0xf2e8d2 }), pier = (e, n) => { const q = B(e, n); for (const [w, hh, y] of [[1, .22, 0], [.6, 2.5, .22], [.74, .14, 2.72], [.94, .14, 2.86], [1.14, .2, 3]]) { const m = K.mesh(new T.BoxGeometry(w, hh, w), y > 2.7 ? lime : ash(w, hh), q[0], LOW + y + hh / 2, q[1]); m.rotation.y = -.3; } };
    /* the two rows of piers: the three bases drawn in each row at their places, the others on the same lines at the same distance (about 3.4 m); seven bases were counted in 1888 */
    /* the west row of piers was walled up in Roman times to make rooms (so the architect of the excavation of 1888): a wall on its line; the east row stands open */
    wa([12, -1.5], [18.4, 18], .8); for (const [e, n] of [[16.4, -2], [17.5, 1.3], [18.6, 4.5], [19.7, 7.8], [20.8, 11.1], [21.9, 14.3]]) pier(e, n);
    { const sh = new T.Shape([B(4.2, -.8), B(16.9, -5.3), B(23.6, 17.5), B(10.8, 21.9)].map((q) => new T.Vector2(q[0], -q[1]))), g = new T.ExtrudeGeometry(sh, { depth: .32, bevelEnabled: false }); g.rotateX(-PI / 2); hallTop.push(K.mesh(g, K.plain(0xe6dcc6, { rough: .95 }), 0, LOW + h, 0)); } }
  /* the old court, paved again in Roman times, from the old wall to beyond the foot of the stair (how far it reached is not known) */
  poly([B(-4.1, -27.6), B(0, -.6), B(4.6, -1.2), B(16.4, -5.2), B(22.8, 16.2), ...[P(15.8, -9.7), P(4.4, -9.7), P(4.4, -17.7), P(-6.2, -17.7), P(-6.2, -9.7), P(-10.4, -9.7)], B(50.8, -28.4)], over(st.slab(58, 30), 1), LOW + .1); /* its east edge is drawn at right angles to its south edge, 55 m from the old wall */
  /* the court of the Roman halls */
  poly([P(-12.2, 10), P(33, 10), P(33, 49.4), P(-9.2, 49.4), P(-11, 30.5), P(-34, 32.6), P(-34.6, 27.6), P(-11.2, 25.2)], over(K.mat('earth', 60, 40, { tile: 6, color: 0xf2e6cc, normal: false }), 1), .05);
  /* people: coming in from the east, in the court, at the old wall */
  const who = (q, y, face, o = {}) => K.person({ at: q, y, face, ...o });
  who(P(-20, 29), .05, 250); who(P(-17.5, 29.6), .05, 255, { woman: true }); who(P(2, 30), .05, 140, { woman: true }); who(P(4, 31.5), .05, 320); who(P(18, 22), .05, 200); who(P(-4, 14), .05, 20, { woman: true }); who(P(-1.5, 13.4), .05, 340);
  who(B(6, -14), LOW + .1, 330, { woman: true }); who(B(8.2, -15), LOW + .1, 300); who(B(20, -20), LOW + .1, 20); who(P(-.7, -19.5), LOW + .1, 180, { woman: true });
  K.person({ at: P(-40, 29.4), y: .05, walk: [P(-14, 29.2), P(0, 31), P(-40, 29.4)], speed: .8, yAt: () => .05 });
  grove9(K, wood9(K, 240, -160, 250, -240, 170, y9, (x, z) => Math.hypot(x - 45, z + 32) > 96, ['olive', 'olive', 'oak', 'bush', 'bush']));
  const NR = typeof window !== 'undefined' && !!window.SLNOROOF, roofs = [...roofS, ...roofR, ...roofE, ...roofN, ...hallTop], show = (open) => { for (const o of roofS) o.visible = !open && !NR; };
  if (NR) for (const o of roofs) o.visible = false; /* (roofs off for a picture from straight above, test only) */
  const Lb = (q, y, text, far) => [q[0], y, q[1], text, 'note', far];
  return { top: 12, lift: L, yAt: y9, cut: null, shadowR: 130,
    labels: [Lb(P(-.7, -4), 12, 'The south hall: about 70 m long, 19 m wide', 900), Lb(P(-24, 20), 9, 'Rooms', 900), Lb(P(-22, 29.4), 6, 'The way in, 5.5 m wide', 900), Lb(P(8, 62), 11, 'The north hall, 12.5 m wide', 900), Lb(P(10, 30), 4, 'The court', 900),
      Lb(B(-2.6, -14), LOW + 5.2, 'The old wall of great blocks, 28 m long', 900), Lb(B(14, 8), LOW + 6.2, 'The old hall', 900), Lb(P(-.8, -15), 7.2, 'The porch: the way down to the old court', 400),
      Lb(P(-.2, 0), 10.6, 'Eighteen columns down the middle', 400), Lb(P(12, -6.6), 3, 'A raised walk along the walls', 400), Lb(P(-14, 1.5), 3, 'A floor of small stones in patterns', 400)],
    note: { say: { 'later-oldpaphos 1': 'the sanctuary of Aphrodite at Old Paphos about AD 150 on the plan of the Department of Antiquities: the Roman south hall, the east wing in two blocks, the court and the north hall, with the old wall and hall of about 1200 BC beside them',
        'later-oldpaphos 2': 'the old holy place of about 1200 BC as kept in Roman times: the west wall of great upright blocks, 28 m long, with its entrance; the old hall; the court with its new floor of slabs; the porch on the south side of the Roman hall, from which a way came down to it',
        'later-oldpaphos 3': 'the Roman south hall, 72 by 19 m on the plan, with the porch on its south side',
        'later-oldpaphos 4': 'the south hall without its roof: the row of columns down the middle (15 are drawn on the plan), the floor inside its low wall, the raised walk along the walls',
        'later-oldpaphos 5': 'the way in from the east, 5.5 m wide, between the two blocks of the east wing; the open court; the north hall' },
      film: 'the tone of the stone and the plaster, the light and the shadows.', bar: 'the sanctuary of Aphrodite at Old Paphos about AD 150: the Roman halls round their court and the old holy place beside them, on the plan of the Department of Antiquities',
      recorded: 'the sanctuary of Aphrodite at Old Paphos (Kouklia) as the excavations of 1888 and of 1973 to 1995 found it, walls from the plan of the Department of Antiquities traced by program: the Roman sanctuary built after the earthquake of AD 76 or 77: a south hall of about 72 by 19 m on the plan (the reports give smaller figures) with outer walls 1.5 to 1.9 m thick, one row of Roman Doric columns down its middle (15 drawn, about 3.2 m apart), a floor of mosaic inside a low wall of about 0.6 m and a raised walk about 3 m wide behind it, probably for the meals of the cult; a square porch with walls 2 m thick on its south side, where a ramp or stair led down to the old court; an east wing of two blocks of rooms with the way in between them, 5.5 m wide; an open court; on the north a covered walk and a hall 12.5 m wide and at least 62 m long. The old sanctuary of about 1200 BC kept in use: its west wall of great upright blocks, 28 m long, with an entrance; its hall with two rows of square piers (seven bases counted in 1888, the first two restored and the west row walled up in Roman times); its court, lying 0.9 m below the Roman level, paved again with large reused slabs.',
      assumed: 'every height: none is published; all roofs (the south hall in two slopes on its middle row of columns; the old hall flat); every door, except the porch and the way in from the east; the three columns that fill the gaps of the row; the colours and pattern of the mosaic (published only as geometric); how far the old court reached to the east and south (no east wall was ever found: it is drawn 55 m wide); the east end of the north hall and the form of the covered walk before it; the rooms inside the two blocks of the east wing; the form of the porch above its footings; the plateau round the sanctuary; the trees and the people. NOT shown, because their places are not known: the cone-shaped stone of the goddess (found in 1888 set upside down into the floor of the south hall, where later builders had put it; now in the museum at Kouklia), her shrine as the Roman coins picture it, which matches none of the remains found, and the altar. Left out: the two rows of square bases in the court (of the medieval sugar works), the mosaic and raised walk of the north hall (later than AD 150), the west side of the court (under modern houses).' },
    update(dt, form, step, cut, id) { show(id === 'later-oldpaphos' && step === 4); } };
};
/* ===== (27.12.2026) THE PALACE OF VOUNI ABOUT 400 BC =====
   Walls, roofed parts and door lintels: before-plan-vouni.js, traced by program (scripts/plantrace/vouni_trace.py, vouni_grid.py, vouni_rooms.py, vouni_poly.py) from the analytical plan of the Swedish Cyprus
   Expedition (SCE III, 1937, fig. 119, two pages; walls of periods 1 to 4 printed as filled bands, removed and supposed walls as thin lines, which the trace leaves out). Set on the ground by the research's fit
   to the outline of the ruins in OpenStreetMap (rms 2.6 m; inside the palace the shape is good to 0.2 m). The palace's own measure: a to the south-east (bearing 132.6 degrees), b to the north-east, zero at the
   cistern mouth in the middle of the central court. Research: scratchpad kres/soloi_roman/findings.md (every quotation checked there).
   From the text of the excavators: "The central court is 17.80 m. long and 16.75 wide"; "The peristyle has three columns on the short side and four on the long sides" (nine columns, at their places on the plan);
   "a magnificent staircase of seven steps extending across the whole width of the court"; "the principal room of the state apartments (Room 52) measuring 9.40 m. in length and 7.25 m. in width";
   the new entrance of period 3 with "a staircase of nine steps, 7.70 m. in width" and a gate 3.10 m wide; "The roofs were constructed of a matting of reeds ceiled with earth and lime-mortar and resting on wooden beams";
   "The roofs have not been covered by terracotta tiles"; "In the 3rd period an upper story was added to the central part of the palace"; columns 0.47 m thick at the base, "The length of the shaft is unknown";
   the capital "a Cypriote variety of the Egyptian Hathor capital with a female head sculptured in relief on the two wide sides"; "At the beginning of the 4th Century B. C., about 380 B. C., the palace was
   destroyed by fire and not rebuilt".
   Ours (said in the Sources panel): every height (two storeys round the court, the hall of state higher, store-rooms 94 to 98 one storey: after the excavators' restored sketch, Plan XXVII), the floor levels except
   the two stairs (seven steps of about 0.23 m, nine of 0.2 m), the height of the columns, the form of the ground round the palace (only the 268 m top, the terrace and the fall to the north-east are recorded here),
   which spaces were open courts besides those the text names (47, 81 to 83, 66, 19, the temenos courts; the entrance court 7 is taken as open), the people.
   Left out: the temple of Athena on the top of the hill (its place is known to 15 m only), the rampart, the cult-house 101 (outside the traced sheet), rooms 78 to 80 (taken down before 400 BC). */
SCENES.vouni = function (K) {
  const T = K.THREE, PI = Math.PI, st = stone9(K), cl = (v) => Math.max(0, Math.min(1, v)), sm = (p, q, v) => { const t = cl((v - p) / (q - p)); return t * t * (3 - 2 * t); }, L = 36;
  const F = frame9(0, 0, -42.6 * PI / 180), P = (a, b) => F.p(a, -b), AB = (x, z) => [.7361 * x + .6769 * z, .6769 * x - .7361 * z];
  /* the ground, in metres above the floor of the central court: the top of the hill 132 m to the south (16 m higher), the terrace of the palace, the fall to the north-east past the temenos and over the cliff, the fall to the north-west */
  const inBox = (a, b, a0, a1, b0, b1, m) => 1 - sm(0, m, Math.hypot(Math.max(0, a0 - a, a - a1), Math.max(0, b0 - b, b - b1)));
  const g = (a, b) => { const d = Math.hypot(a - 83.75, b + 102.45), s = (a - 159) * .5 + (b - 3) * .867; let h = 16 * Math.exp(-((d / 55) ** 2)) - .05 - 1.8 * sm(15, 17.5, b) - .13 * cl((b - 17.5) / 30) * 30 - 20 * sm(0, 9, s) - 2 * sm(-18.3, -26, a) - .2 * cl((-a - 36) / 40) * 40;
    h += (0 - h) * inBox(a, b, -18.3, 47, -46, 14.95, 3); h += (-1.8 - .5 * cl((5 - b) / 8) - h) * inBox(a, b, -29.5, -18.9, -2.4, 5.9, .9); /* ramp 8: up to the gate from the lower ground on the north-west */ h += (-3.6 - h) * inBox(a, b, -17, 23.5, 22.5, 39.5, 4); /* the courts of the temenos lie level */ h += (1.6 - h) * inBox(a, b, -11.2, 8.4, -36.8, -13.75, .8); h += (-1.8 - h) * inBox(a, b, -23.8, -10.4, 2.5, 14.9, .6); return h; };
  /* the hill itself: the ground above stands on a rounded top whose sides go down to the foot of the scene all round (its middle between the palace and the summit) */
  const y9 = (x, z) => { const [a, b] = AB(x, z), dx = x - 16, dz = z - 62, r = Math.hypot(dx, dz), th = Math.atan2(dz, dx), R1 = 172 + 20 * Math.sin(2 * th + .7) + 11 * Math.sin(5 * th + 2), q = 1 - sm(R1, R1 + 86, r); return (g(a, b) - .25 + L) * q - L - 1.2 * sm(R1 + 60, R1 + 96, r); };
  hill9(K, axis9(-290, 320, -78, 82, 2.5, 13), axis9(-240, 370, -80, 80, 2.5, 13), y9, 5, (x, z) => { const [a, b] = AB(x, z); return .85 * (1 - inBox(a, b, -36, 60, -50, 44, 22)); });
  const plaster = K.mat('mud', 1, 1, { tile: 5, color: 0xf1e6cf }), roofM = K.plain(0xdccfb2, { rough: 1 }), floorM = K.plain(0xe8dfcb, { rough: .95 }), earthM = K.mat('earth', 30, 30, { tile: 6, color: 0xeadcbc, normal: false });
  plaster.polygonOffsetFactor = 0; roofM.polygonOffsetFactor = 0; /* (27.12.2026) the pull towards the eye that the kit gives every surface grows with the slant of the surface: a wall seen from straight above came through the roof lying on it as a hair-thin dark line */
  const over = (m, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -2 * k; m.polygonOffsetUnits = -40 * k; return m; }, grab = (f) => { const n = K.group.children.length; f(); return K.group.children.slice(n); };
  const box = (a, b, la, h, lb, y, m) => { const q = P(a, b), e = K.mesh(new T.BoxGeometry(la, h, lb), m, q[0], y + h / 2, q[1]); e.rotation.y = F.ry; return e; };
  const sheet = (pts, m, y) => { const sh = new T.Shape(pts.map((q) => { const p = P(q[0], q[1]); return new T.Vector2(p[0], -p[1]); })), ge = new T.ShapeGeometry(sh); ge.rotateX(-PI / 2); return K.mesh(ge, m, 0, y, 0); };
  /* ---- the walls of the plan, each to the height of its part of the palace; over every doorway of up to 1.6 m the wall goes on above 2.2 m */
  const top9 = (q) => q.y + (q.r ? g(q.c[0], q.c[1]) : 0), byTop = new Map();
  for (const q of VOUNI.walls) { const t = Math.round(top9(q) * 10) / 10; if (!byTop.has(t)) byTop.set(t, []); byTop.get(t).push(q); }
  for (const [t, list] of byTop) planWalls9(K, list, P, t - 13, t, plaster, .25);
  for (const q of VOUNI.lintels) { const t = top9(q), f = (q.r ? g(q.c[0], q.c[1]) : q.f) + 2.2; if (t - f > .3) planWalls9(K, [q], P, f, t, plaster, .25); }
  /* ---- the flat roofs of reeds and earth, lying on the walls */
  const roofs = [], store = []; for (const q of VOUNI.roofs) { const t = top9(q), m = planWalls9(K, [q], P, t - .02, t + .28, roofM); roofs.push(m); if (q.s && m) store.push(m); } /* store: the roofs of the seven store-rooms on the south-east, taken off while their sentence is told */
  /* ---- small square windows high in the outer walls of the parts with an upper floor (the excavators' restored sketch shows such) */
  { const list = []; for (const [a, b, y, deg] of VOUNI.windows) { const q = P(a, b), ua = Math.cos(deg * PI / 180), ub = Math.sin(deg * PI / 180); list.push([q[0], y, q[1], Math.atan2(-(.6769 * ua - .7361 * ub), .7361 * ua + .6769 * ub)]); } many9(K, new T.BoxGeometry(.45, .45, .7), st.dark, list); }
  /* ---- floors: the level of the court (cement), the hall of state 1.6 m above it, the entrance court 1.8 m below; the back court of earth */
  planWalls9(K, VOUNI.floors, P, -.6, .02, floorM); sheet([[-11.2, -36.8], [8.4, -36.8], [8.4, -13.75], [-11.2, -13.75]], over(floorM, 1), 1.62); sheet([[-23.2, 3.2], [-10.4, 3.2], [-10.4, 14.3], [-23.2, 14.3]], over(floorM, 1), -1.78);
  sheet([[15.9, -28], [31.6, -28], [31.6, 7.2], [15.9, 7.2]], over(earthM, 2), .05);
  /* ---- the central court: nine columns with their capitals, the covered walks on three sides, the cistern mouth, the great stair of seven steps up to the hall of state */
  { const COL = [[3.9, -9.86], [3.94, -5.61], [3.98, -1.37], [3.95, 2.95], [-1.15, 3.02], [-6.1, 3.09], [-6.07, -1.23], [-6.18, -5.54], [-6.21, -9.79]], HC = 3.2, list = [], caps = [];
    const face = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 192; const x = c.getContext('2d'); x.fillStyle = '#e8dec9'; x.fillRect(0, 0, 256, 192); x.lineWidth = 3; x.strokeStyle = '#b7a888'; /* (27.12.2026) drawn anew, tone on tone as carved in the stone: the first drawing read as the face of an animal */
      x.fillStyle = '#dbd0b6'; x.fillRect(86, 6, 84, 34); x.strokeRect(86, 6, 84, 34); x.fillStyle = '#c9bc9d'; x.fillRect(114, 14, 28, 26); /* the little shrine above the head */
      for (const s of [-1, 1]) { x.fillStyle = '#d2c5a8'; x.beginPath(); x.moveTo(128 + s * 30, 44); x.bezierCurveTo(128 + s * 78, 40, 128 + s * 84, 120, 128 + s * 70, 150); x.bezierCurveTo(128 + s * 60, 168, 128 + s * 46, 150, 128 + s * 44, 132); x.lineTo(128 + s * 40, 60); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.arc(128 + s * 66, 152, 13, 0, 6.3); x.stroke(); x.beginPath(); x.arc(128 + s * 66, 152, 5, 0, 6.3); x.stroke(); } /* the heavy hair, curled outwards at its ends */
      x.fillStyle = '#eee5d2'; x.beginPath(); x.ellipse(128, 100, 42, 54, 0, 0, 6.3); x.fill(); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#a99977';
      for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 18, 90, 11, 5, 0, 0, 6.3); x.stroke(); x.beginPath(); x.arc(128 + s * 18, 90, 2.5, 0, 6.3); x.stroke(); x.beginPath(); x.moveTo(128 + s * 6, 80); x.quadraticCurveTo(128 + s * 18, 72, 128 + s * 31, 80); x.stroke(); }
      x.beginPath(); x.moveTo(128, 88); x.lineTo(124, 114); x.lineTo(134, 114); x.stroke(); x.beginPath(); x.moveTo(114, 128); x.quadraticCurveTo(128, 136, 142, 128); x.stroke(); x.beginPath(); x.moveTo(118, 128); x.quadraticCurveTo(128, 123, 138, 128); x.stroke();
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return K.formed(new T.MeshStandardMaterial({ map: t, roughness: .9, metalness: 0 })); })();
    for (const [a, b] of COL) { const q = P(a, b); list.push([q[0], .05, q[1], F.ry]); const turn = F.ry + (Math.abs(b - 3) < .2 ? PI / 2 : 0), cap = K.mesh(new T.BoxGeometry(.52, .62, .86), st.lime, q[0], HC + .36, q[1]); cap.rotation.y = turn;
      for (const s of [-1, 1]) { const f = K.mesh(new T.PlaneGeometry(.8, .58), face, q[0] + Math.cos(turn) * .265 * s, HC + .36, q[1] - Math.sin(turn) * .265 * s); f.rotation.y = turn + s * PI / 2; } } /* the head on the two wide sides of each capital */
    many9(K, col9(T, HC, .47, 'doric'), st.lime, list);
    for (const [a0, b0, a1, b1] of [[3.95, -11.2, 3.95, 3], [3.95, 3, -6.1, 3], [-6.1, 3, -6.1, -11.2]]) beam9(K, st.lime, P(a0, b0), P(a1, b1), HC + .67, .5, .3, .5);
    const U = [[-9.55, -11.25], [-5.75, -11.25], [-5.75, 2.65], [3.6, 2.65], [3.6, -11.25], [7.15, -11.25], [7.15, 6.5], [-9.55, 6.5]].map((q) => { const p = P(q[0], q[1]); return new T.Vector2(p[0], -p[1]); }), ug = new T.ExtrudeGeometry(new T.Shape(U), { depth: .3, bevelEnabled: false }); ug.rotateX(-PI / 2); roofs.push(K.mesh(ug, roofM, 0, HC + .97, 0));
    const curb = K.mesh(new T.CylinderGeometry(.75, .8, .5, 24, 1, true), st.lime2, 0, .27, 0); const dark = K.mesh(new T.CircleGeometry(.72, 24), st.dark, 0, .2, 0); dark.rotation.x = -PI / 2;
    for (let i = 0; i < 7; i++) box(-1.2, -11.25 - .357 * (i + .5), 16.7, .229 * (i + 1) + .5, .357, -.5, st.lime);
    /* the open front of the hall of state, with one column in its middle */
    const q = P(-1.4, -15.2); many9(K, col9(T, 5.6, .62, 'doric'), st.lime, [[q[0], 1.62, q[1], F.ry]]); }
  /* ---- the way in at the north corner: nine steps, 7.7 m wide, from the entrance court up to the level of the central court */
  for (let i = 0; i < 9; i++) box(-13.2 + .333 * (i + .5), 10.35, .333, .2 * (i + 1) + .7, 7.7, -2.5, st.lime);
  /* ---- the gate at the head of the ramp: its threshold between the two jamb blocks of the plan (3.10 m in the report) */
  box(-20.75, 3.6, 2.9, .14, .8, -1.9, st.lime);
  /* ---- people */
  const who = (a, b, y, face, o = {}) => K.person({ at: P(a, b), y, face, ...o });
  who(-20.6, .4, g(-20.6, .4), 35); who(-3, -4, .03, 200); who(-1.2, -3.2, .03, 20, { woman: true }); who(4.9, 1, .03, 250); who(-7.6, -7, .03, 110, { woman: true }); who(1.5, -12.6, .9, 30); who(-16, 9, -1.78, 140); who(-18.5, 11, -1.78, 120, { woman: true }); who(24, -6, .05, 300); who(22, -14, .05, 60, { woman: true }); who(26, 2, .05, 200);
  K.person({ at: P(-20, 12), y: -1.78, walk: [P(-14.5, 10.5), P(-20, 12)], speed: .7, yAt: () => -1.78 });
  grove9(K, wood9(K, 520, -320, 320, -320, 320, y9, (x, z) => { const [a, b] = AB(x, z); return inBox(a, b, -40, 64, -54, 46, 10) < .02; }, ['pine', 'pine', 'olive', 'bush', 'bush', 'oak']));
  const noRoof = typeof window !== 'undefined' && window.SLNOROOF; if (noRoof) for (const o of roofs) if (o) o.visible = false;
  let open = 0; const show = (b) => { b = b ? 1 : 0; if (b === open) return; open = b; if (!noRoof) for (const o of store) o.visible = !b; };
  const Lb = (a, b, y, text, far) => { const q = P(a, b); return [q[0], y, q[1], text, 'note', far]; };
  return { top: 14, lift: L, yAt: y9, cut: null, shadowR: 150,
    labels: [Lb(-1.4, -24, 12.5, 'The hall of state', 900), Lb(-1.2, -2.5, 2.4, 'The court: 17.8 by 16.75 m', 900), Lb(39, -13, 7, 'Seven store-rooms in a row', 900), Lb(-17, 9, 3, 'The way in', 900), Lb(3, 31, 3, 'A sanctuary below the palace', 900), Lb(17, -39, 9.5, 'Kitchens', 900),
      Lb(-1.2, -12.5, 3.4, 'The great stair: seven steps, 16.7 m wide', 300), Lb(3.95, -3.5, 5, 'Columns with the head of a goddess', 300), Lb(-11.7, 10.35, 2, 'Nine steps, 7.7 m wide', 300), Lb(-29, -24, 7.5, 'Store-rooms with an upper floor', 900), Lb(11.5, 9, 9, 'Baths', 900), Lb(-20.75, 3.6, 1.2, 'The gate: 3.1 m wide', 300), Lb(-20.6, -.6, -.6, 'The ramp', 300)],
    note: { say: { 'later-vouni 1': 'the palace of Vouni about 400 BC with its outbuildings, every wall at its place on the plan of the Swedish Cyprus Expedition: about 91 by 84 m on a terrace below the top of the hill', 'later-vouni 2': 'the great stair of seven steps, 16.7 m wide, and the hall of state (megaron) at its head: its main room 9.4 by 7.25 m, the rooms beside it lower', 'later-vouni 3': 'the central court of 17.8 by 16.75 m seen from the head of the great stair, with its nine columns on three sides and the cistern mouth in the middle', 'later-vouni 4': 'the seven store-rooms on the south-east, each about 12 by 4.5 m, without their roofs', 'later-vouni 5': 'the entrance at the north corner: the ramp, the gate, the entrance court and the stair of nine steps, 7.7 m wide' },
      film: 'the tone of the plaster, the light and the shadows.', bar: 'the palace of Vouni about 400 BC, every wall at its place on the plan of the Swedish Cyprus Expedition',
      recorded: 'the palace of Vouni as the Swedish Cyprus Expedition (1927 to 1931) dug it and drew it (analytical plan, printed 1937): built about 500 BC, enlarged about 450 to 440 BC, burnt about 380 BC and not rebuilt; shown in its last state, with every wall of the four building periods that stood then (the walls marked as taken down are left out), traced from the plan by program; about 91 by 84 m with its outbuildings, on a terrace below the top of the hill (268 m above the sea); the central court of 17.80 by 16.75 m with nine columns on three sides and a cistern mouth in the middle; the great stair of seven steps across the whole width of the court; the hall of state with its main room of 9.40 by 7.25 m; rooms round the court, baths, kitchens; seven store-rooms in a row on the south-east and more on the north-west and north-east; the entrance of the third period at the north corner with a ramp, a gate 3.10 m wide and a stair of nine steps, 7.70 m wide, and roadside altars beside the ramp; a sanctuary with altar courts below the palace and small chapels round it; walls of mud brick on stone footings, flat roofs of reeds, earth and lime mortar on wooden beams, no roof tiles; an upper storey over the middle part from the third period on; columns 0.47 m thick with capitals that bear the head of a goddess on their two wide sides.',
      assumed: 'every height: the excavators print none; the parts are drawn after their own restored sketch (two storeys round the court, the hall of state higher, store-rooms 94 to 98 one storey); the height of the columns (their length is not known) and the drawing of the heads on the capitals; the levels of the floors, except that seven steps lead up to the hall of state and nine up from the entrance court; which spaces lay open besides the courts the report names (the entrance court and the ramp are drawn open); the straightening of the thin walls of the outbuildings (each wall is laid on the straight line through its traced cells); the height of the low walls of the roadside altars; the level of the ramp; the covered walks round the court as one storey; the form of the hill round the terrace (only its top, the terrace and the fall to the north-east are recorded here); the trees and the people. The place of the palace on the ground is good to about 3 m and its turn to about 3 degrees. Left out: the temple of Athena on the top of the hill, whose place is known to about 15 m only; the wall round the hilltop; one small cult-house south-east of the palace; the Athena temple\'s treasury; the places of the small windows high in the outer walls (the excavators\' sketch shows such windows; they are set at even distances here).' }, update(dt, form, step, cut, id) { show(id === 'later-vouni' && step === 4); } };
};
const read9 = (text) => eval(text); for (const k in SCENES) if (!had9.has(k)) SCENES[k].read9 = read9;
add9({ stone9, many9, colonnade9, cavea9, scaena9, stoa9, temple9, vault9, dome9, tileTown9, blocks9, ring9, aqueduct9, apse9, domeRoom9, arcade9, basilica9, salamisGym9 }, read9);
