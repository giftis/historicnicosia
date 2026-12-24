// "Before Ledra": the close-up scenes. Each is built in metres round the place itself (x east, z south, y up) with the kit of before-kit.js.
// A scene returns { top (its height in m, for the forming), cut (a rectangle of ground to open, in m: [x0, z0, x1, z1], or null), labels,
// update(dt, t, step), note: { recorded, assumed } }. The engine (before.js) flies the camera, opens the ground and shows the labels.
// RULES (docs/SOURCING.md and the owner's standard for scenes): what a source gives is built as given; everything else is named as assumed
// in the note, which the card shows. No dead bodies. People are illustration: plain undyed cloth, bare legs.

// a curved wall with real thickness, standing on the ground: radius r (outer), thickness t, from height y0 to y1, between angles a0 and a1
// (angle 0 = east, 90 degrees = north, counted against the clock seen from above)
function arcWall(K, r, t, y0, y1, a0, a1, material, x = 0, z = 0) {
  const T = K.THREE, s = new T.Shape(); s.moveTo(Math.cos(a0) * r, Math.sin(a0) * r); s.absarc(0, 0, r, a0, a1, false); s.lineTo(Math.cos(a1) * (r - t), Math.sin(a1) * (r - t)); s.absarc(0, 0, r - t, a1, a0, true); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 28 }); g.rotateX(-Math.PI / 2);
  return K.mesh(g, material, x, y0, z);
}

// a square-cornered house: a stone footing, walls above it (mud brick, or cut stone), a flat roof of earth, a dark doorway on its south side
function boxHouse(K, x, z, w, d, h, o = {}) {
  const T = K.THREE, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = o.rot || 0; K.add(g);
  const put = (geo, m, y, dx = 0, dz = 0) => { const me = new T.Mesh(geo, m); me.position.set(dx, y, dz); g.add(me); };
  put(new T.BoxGeometry(w + .14, .5, d + .14), K.mat('rubble', w, .5, { tile: 1.6 }), .25);
  put(new T.BoxGeometry(w, h - .5, d), K.mat('mud', w, h - .5, { tile: 3.4, color: o.color || 0xeedcba }), .5 + (h - .5) / 2);
  // film edition: from above a house was a plain brown box. A flat roof of earth is built on beams: their ends show under the eaves; the earth lies inside a low rim; the door stands in a wooden frame (all assumed, as the flat roof is)
  const wood9 = K.plain(0x5b452f, { rough: 1 }), rimM = K.mat('mud', w, .3, { tile: 2.6, color: 0xbfa680 });
  put(new T.BoxGeometry(w + .3, .2, d + .3), K.mat('mud', w, d, { tile: 2.6, color: 0xc2aa84 }), h + .1);
  put(new T.BoxGeometry(w - .1, .06, d - .1), K.mat('mud', w, d, { tile: 4.4, color: 0xe2d2b0 }), h + .21);
  for (const s of [-1, 1]) { put(new T.BoxGeometry(w + .3, .16, .2), rimM, h + .28, 0, s * (d / 2 + .05)); put(new T.BoxGeometry(.2, .16, d - .1), rimM, h + .28, s * (w / 2 + .05), 0); }
  { const along = w >= d, L = along ? w : d, n = Math.max(2, Math.round(L / .85)), bg = new T.CylinderGeometry(.065, .065, (along ? d : w) + .62, 7); if (along) bg.rotateX(Math.PI / 2); else bg.rotateZ(Math.PI / 2);
    for (let i = 0; i < n; i++) { const u = -L / 2 + .3 + i * (L - .6) / (n - 1); put(bg, wood9, h - .1, along ? u : 0, along ? 0 : u); } }
  { const dx = o.door || 0, zf = d / 2; put(new T.BoxGeometry(.84, 1.5, .05), K.plain(0x1d1610, { rough: 1 }), .75, dx, zf + .005);
    for (const s of [-1, 1]) put(new T.BoxGeometry(.11, 1.62, .13), wood9, .81, dx + s * .47, zf + .03); put(new T.BoxGeometry(1.24, .13, .16), wood9, 1.63, dx, zf + .04);
    put(new T.BoxGeometry(1.1, .1, .34), K.mat('rubble', 1.1, .3, { tile: 1.2 }), .05, dx, zf + .16); }
  K.shadow(x, z, Math.max(w, d) * .8, .34);
}

// FILM EDITION: a round house (a wall of stone up to hs, mud above, a flat roof of earth with a rim, a dark doorway at the angle da). Returns its height.
function roundHouse(K, x, z, d, da, hs) {
  const T = K.THREE, TAU = Math.PI * 2, r = d / 2, t = Math.min(.5, r * .28), h = 2 + r * .13;
  arcWall(K, r, t, 0, Math.min(hs, h), 0, TAU, K.mat('rubble', 1, 1, { tile: 1.5 }), x, z); if (hs < h) arcWall(K, r - .04, t - .06, hs, h, 0, TAU, K.mat('mud', 1, 1, { tile: 3.4, color: 0xeedcba }), x, z);
  K.mesh(new T.CylinderGeometry(r + .1, r + .06, .22, 28), K.mat('mud', d, d, { tile: 3.6, color: 0xd6c4a0 }), x, h + .11, z);
  K.mesh(new T.TorusGeometry(r + .03, .09, 6, 28), K.mat('mud', d * 3, .6, { tile: 2.6, color: 0xbfa680 }), x, h + .2, z).rotation.x = Math.PI / 2;
  const dr = K.mesh(new T.BoxGeometry(.75, 1.3, .5), K.plain(0x1d1610, { rough: 1 }), x + Math.sin(da) * (r - .2), .65, z + Math.cos(da) * (r - .2)); dr.rotation.y = da; K.shadow(x, z, r * 1.45, .34); return h;
}
// FILM EDITION: a mass of rock: a ball of many faces, pushed in and out, stretched to sx, sy, sz
function rock(K, x, y, z, sx, sy, sz, seed, mat) {
  const T = K.THREE, g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), n = 1 + .17 * Math.sin(vx * 3.1 + seed) * Math.cos(vy * 2.7 + seed * 1.7) + .11 * Math.sin(vz * 5.3 + vx * 4.1 + seed * 2.3) + .06 * Math.cos(vy * 9.1 + vz * 7.7 + seed); p.setXYZ(i, vx * n, vy * n, vz * n); }
  g.computeVertexNormals(); const m = K.mesh(g, mat, x, y, z); m.scale.set(sx, sy, sz); return m;
}

// FILM EDITION (owner, 23.12.2026: "can house 11000 people, this piece of corner doesnt seem like it ... at least try to make it factual"): a whole town at its
// recorded extent. Blocks of flat-roofed houses between streets, drawn as three batches (walls, roofs, doors): each house is a plain box with a dark door; the detail
// stands in the part the camera goes close to. o: x0, x1, z0, z1 (m), bx, bz (block), st (street width), keep(x, z, r) = false where no house may stand, streets = false to draw none
function townField(K, o) {
  const T = K.THREE, list = [];
  for (let bz0 = o.z0; bz0 + o.bz <= o.z1 + .01; bz0 += o.bz + o.st) for (let bx0 = o.x0; bx0 + o.bx <= o.x1 + .01; bx0 += o.bx + o.st)
    for (const row of [0, 1]) { let x = bx0; const d = o.bz / 2 - .5; while (x < bx0 + o.bx - 3.5) { const w = Math.min(bx0 + o.bx - x, 6 + K.rnd() * 7), dd = d * (.62 + K.rnd() * .38), cz = row ? bz0 + o.bz - dd / 2 : bz0 + dd / 2, cx = x + w / 2; x += w + (K.rnd() < .22 ? 3 + K.rnd() * 3 : .3);
      if (w < 3.5 || K.rnd() < .07 || (o.keep && !o.keep(cx, cz, Math.max(w, dd) / 2))) continue; list.push([cx, cz, w - .3, dd, 2.9 + K.rnd() * .9 + (K.rnd() < .12 ? 2.4 : 0), row ? 1 : -1]); } }
  const n = list.length, walls = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('mud', 8, 3, { tile: 3.4, color: 0xeedcba }), n), roofs = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('mud', 8, 6, { tile: 2.6, color: 0xd6c4a0 }), n), doors = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.plain(0x1d1610, { rough: 1 }), n);
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), C = new T.Color();
  list.forEach(([x, z, w, d, h, sg], i) => { V.set(x, h / 2, z); S.set(w, h, d); M.compose(V, Q, S); walls.setMatrixAt(i, M); V.set(x, h + .11, z); S.set(w + .3, .22, d + .3); M.compose(V, Q, S); roofs.setMatrixAt(i, M);
    V.set(x + (K.rnd() - .5) * (w - 2), .75, z + sg * (d / 2 + .02)); S.set(.85, 1.5, .08); M.compose(V, Q, S); doors.setMatrixAt(i, M); const t = .88 + K.rnd() * .22; C.setRGB(t, t, t); walls.setColorAt(i, C); roofs.setColorAt(i, C); });
  for (const m of [walls, roofs, doors]) { m.frustumCulled = false; K.add(m); }
  if (o.streets !== false) { let k = 0; const pave = (w, d, x, z) => { K.mesh(new T.PlaneGeometry(w, d), K.mat('earth', w, d, { tile: 4, color: 0xd9cdb4, normal: false }), x, .026 + (k++ % 2) * .004, z).rotation.x = -Math.PI / 2; };
    for (let x = o.x0 + o.bx + o.st / 2; x < o.x1 - 1; x += o.bx + o.st) pave(o.st, o.z1 - o.z0, x, (o.z0 + o.z1) / 2); for (let z = o.z0 + o.bz + o.st / 2; z < o.z1 - 1; z += o.bz + o.st) pave(o.x1 - o.x0, o.st, (o.x0 + o.x1) / 2, z); }
  return list;
}
// FILM EDITION: cut stone, drawn (pale blocks in level courses half a metre high, each with a smooth margin round a rougher face). Returns a maker of such materials
// FILM EDITION (24.12.2026): the two bronze figures of Enkomi at their true size, modelled by eye from one museum photograph each (Wikimedia Commons,
// "Gehoernter Gott, Enkomi.jpg" and "Barren-Gott, Enkomi, 12. Jh. v. Chr. C.jpg": looked at, not shown). Plain turned shapes, not casts. Both face +z of the group.
// Read (Wikipedia "Enkomi (archaeological site)"): "The Horned God, measuring 0.55 metres (1.8 ft) in height, was found in a pit dug in the third phase of a very
// large tripartite ashlar building"; "A bronze figurine approximately 0.35 metres ... high, wearing a linen cuirass, a horned helmet, and greaves, was discovered near
// the entrance"; "The figure holds an oval shield in one hand and a spear in the other, standing on a base interpreted as a copper ingot."
function bronzeGods(K, x, y, z, ry) {
  const T = K.THREE, g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; K.add(g);
  const br = K.plain(0xc39650, { rough: .3, metal: .4 }), UP = new T.Vector3(0, 1, 0), A = new T.Vector3(), B = new T.Vector3();
  const part = (geo, px, py, pz, sc) => { const m = new T.Mesh(geo, br); m.position.set(px, py, pz); if (sc) m.scale.set(sc[0], sc[1], sc[2]); g.add(m); return m; };
  const limb = (a, b, r0, r1) => { A.set(a[0], a[1], a[2]); B.set(b[0], b[1], b[2]); const L = A.distanceTo(B), m = new T.Mesh(new T.CylinderGeometry(r1, r0, L, 14), br); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, B.sub(A).normalize()); g.add(m); return m; };
  const ball = (px, py, pz, rr, sc) => part(new T.SphereGeometry(rr, 16, 12), px, py, pz, sc);
  const lathe = (pts, seg = 20) => new T.LatheGeometry(pts.map((q) => new T.Vector2(q[0], q[1])), seg);
  // the god with the horned cap, 55 cm to the tips of the horns: a stout bare chest, belt and short kilt, the right forearm held out with the palm down, the left fist
  // on the chest, a knobbly cap with two long horns that curve up
  const hx = -.32, leg = lathe([[.014, .018], [.016, .04], [.023, .085], [.024, .105], [.02, .135], [.022, .15], [.031, .2], [.034, .24]], 14);
  for (const s of [-1, 1]) { part(leg, hx + s * .034, 0, 0); ball(hx + s * .034, .012, .018, .02, [.8, .55, 1.7]); ball(hx + s * .07, .39, 0, .026); ball(hx + s * .038, .46, 0, .009, [.5, 1, .8]); ball(hx + s * .015, .468, .034, .0055, [1.3, .7, .6]); }
  part(lathe([[0, .2], [.048, .212], [.056, .225], [.055, .285], [.05, .298], [.052, .305], [.045, .318], [.05, .34], [.062, .37], [.066, .39], [.058, .404], [.03, .414], [.02, .42], [.019, .44]], 24), hx, 0, 0, [1, 1, .66]);
  part(new T.CylinderGeometry(.0535, .0535, .012, 22), hx, .302, 0, [1, 1, .67]);
  ball(hx, .462, 0, .04, [.92, 1.1, .98]); ball(hx, .437, .014, .02, [1, .8, 1]); ball(hx, .456, .04, .0075, [.8, 1.5, 1]); part(new T.BoxGeometry(.016, .003, .004), hx, .443, .034);
  part(new T.SphereGeometry(.043, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), hx, .478, 0, [1, .9, 1]);
  for (let i = 0; i < 30; i++) { const a = i * 2.4, t = .2 + (i / 30) * 1.25; ball(hx + .043 * Math.sin(t) * Math.cos(a), .478 + .039 * Math.cos(t), .043 * Math.sin(t) * Math.sin(a), .0085); } /* the knobbly cap */
  for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([[.036, .482], [.066, .468], [.09, .488], [.088, .522], [.07, .5475]].map((q) => new T.Vector3(hx + s * q[0], q[1], 0))); part(new T.TubeGeometry(c, 20, .0062, 10, false), 0, 0, 0); ball(hx + s * .07, .5475, 0, .0062); }
  limb([hx - .074, .39, 0], [hx - .082, .3, .012], .022, .018); ball(hx - .082, .3, .012, .018); limb([hx - .082, .3, .012], [hx - .08, .287, .085], .017, .013); ball(hx - .08, .285, .1, .016, [.9, .38, 1.3]);
  limb([hx + .074, .39, 0], [hx + .088, .305, .018], .022, .018); ball(hx + .088, .305, .018, .018); limb([hx + .088, .305, .018], [hx + .02, .32, .052], .017, .014); ball(hx + .014, .321, .054, .0155);
  // the god on the ingot, 35 cm with his base: slim, in a long tight coat, horned helmet, greaves, a small shield held out, a spear raised
  const ix = .32, sh = new T.Shape(); [[-.3, .2], [0, .14], [.3, .2], [.22, 0], [.3, -.2], [0, -.14], [-.3, -.2], [-.22, 0]].forEach((q, n) => (n ? sh.lineTo(q[0] * .15, q[1] * .15) : sh.moveTo(q[0] * .15, q[1] * .15))); sh.closePath();
  const ig = new T.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: false }); ig.rotateX(-Math.PI / 2); ig.rotateY(Math.PI / 2); part(ig, ix, 0, 0);
  const leg2 = lathe([[.009, .014], [.012, .05], [.0135, .08], [.011, .1], [.013, .125]], 12);
  for (const s of [-1, 1]) { part(leg2, ix + s * .0115, 0, 0); ball(ix + s * .0115, .018, .01, .011, [.8, .5, 1.7]); part(new T.CylinderGeometry(.0142, .0136, .05, 12), ix + s * .0116, .058, 0); ball(ix + s * .038, .26, 0, .0135); part(new T.ConeGeometry(.004, .026, 8), ix + s * .021, .337, 0).rotation.z = -s * .5; }
  part(lathe([[0, .118], [.021, .122], [.026, .14], [.027, .17], [.0245, .195], [.023, .205], [.027, .225], [.035, .25], [.037, .262], [.03, .272], [.012, .278], [.009, .29]], 20), ix, 0, 0, [1, 1, .65]);
  part(new T.CylinderGeometry(.0255, .0255, .007, 16), ix, .203, 0, [1, 1, .66]);
  ball(ix, .303, 0, .02, [.9, 1.1, 1]); ball(ix, .3, .02, .004, [.8, 1.5, 1]); part(new T.ConeGeometry(.0215, .034, 16), ix, .332, 0);
  limb([ix - .04, .26, 0], [ix - .062, .285, .01], .011, .009); ball(ix - .062, .285, .01, .009); limb([ix - .062, .285, .01], [ix - .05, .318, .028], .009, .008); ball(ix - .05, .32, .03, .009);
  limb([ix - .075, .352, -.045], [ix - .012, .262, .14], .0028, .0028); limb([ix - .012, .262, .14], [ix - .005, .252, .1606], .005, .0004);
  limb([ix + .04, .26, 0], [ix + .058, .245, .03], .011, .009); ball(ix + .058, .245, .03, .009); limb([ix + .058, .245, .03], [ix + .07, .262, .065], .009, .008); ball(ix + .075, .266, .078, .03, [1, 1, .22]).rotation.y = .5; ball(ix + .079, .266, .0845, .007);
  return g;
}

// FILM EDITION (24.12.2026, owner: "I would like kids and people seeing this film to understand the scale of these villages"): a measure everybody knows, drawn
// beside a whole village or town as white lines on the ground: a football pitch, 105 by 68 m.
function pitch9(K, x, y, z, rot, yAt) {
  const T = K.THREE, g = new T.Group(), cs = Math.cos(rot || 0), sn = Math.sin(rot || 0); g.position.set(x, yAt ? 0 : y, z); g.rotation.y = rot || 0; K.add(g); const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -90, side: T.DoubleSide }); /* the kit's grounds are pulled towards the eye in depth so that they win against the land; the lines must be pulled further, or from afar the ground hides them */
  const lay = (geo, px, pz) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + px, w = -p.getY(i) + pz; p.setXYZ(i, u, yAt ? yAt(x + u * cs + w * sn, z - u * sn + w * cs) + .35 : 0, w); } const me = new T.Mesh(geo, m); me.renderOrder = 6; g.add(me); }; /* drawn after the ground it lies on */
  const LW = 1.5, bar = (w, d, px, pz) => lay(new T.PlaneGeometry(w, d, yAt ? Math.max(1, Math.round(w / 3)) : 1, yAt ? Math.max(1, Math.round(d / 3)) : 1), px, pz); /* the lines are drawn 1.5 m wide so that they can be seen from the distance of a whole village */
  for (const q of [-1, 1]) { bar(105 + LW, LW, 0, q * 34); bar(LW, 68, q * 52.5, 0); bar(LW, 40.3, q * 36, 0); bar(16.5, LW, q * 44.25, 20.15); bar(16.5, LW, q * 44.25, -20.15); } bar(LW, 68, 0, 0);
  lay(new T.RingGeometry(8.4, 9.9, 48), 0, 0); return g;
}
// FILM EDITION (24.12.2026): many round houses at once, as instances: units = [[x, z, diameter, door angle], ...], yAt(x, z) = the height of the ground
function roundField(K, units, yAt = () => 0) {
  const T = K.THREE, n = units.length, cyl = new T.CylinderGeometry(1, 1, 1, 20), box = new T.BoxGeometry(1, 1, 1), M = new T.Matrix4(), Q = new T.Quaternion(), Q0 = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0), C = new T.Color();
  const st = new T.InstancedMesh(cyl, K.mat('rubble', 4, 1.2, { tile: 1.6 }), n), md = new T.InstancedMesh(cyl, K.mat('mud', 4, 1.4, { tile: 3.4, color: 0xeedcba }), n), rf = new T.InstancedMesh(cyl, K.mat('mud', 5, 5, { tile: 3.6, color: 0xd6c4a0 }), n), dr = new T.InstancedMesh(box, K.plain(0x1d1610, { rough: 1 }), n);
  units.forEach(([x, z, d, da], i) => { const rr = d / 2, y = yAt(x, z), hs = .7 + K.rnd() * .4, h = 2.1 + rr * .13; V.set(x, y + hs / 2 - .6, z); S.set(rr, hs + 1.2, rr); M.compose(V, Q0, S); st.setMatrixAt(i, M); V.set(x, y + (hs + h) / 2, z); S.set(rr - .04, h - hs, rr - .04); M.compose(V, Q0, S); md.setMatrixAt(i, M);
    V.set(x, y + h + .12, z); S.set(rr + .12, .24, rr + .12); M.compose(V, Q0, S); rf.setMatrixAt(i, M); Q.setFromAxisAngle(Y, da); V.set(x + Math.sin(da) * (rr - .2), y + .68, z + Math.cos(da) * (rr - .2)); S.set(.7, 1.35, .5); M.compose(V, Q, S); dr.setMatrixAt(i, M);
    const t = .9 + K.rnd() * .18; C.setRGB(t, t, t); st.setColorAt(i, C); md.setColorAt(i, C); rf.setColorAt(i, C); });
  for (const m of [st, md, rf, dr]) { m.frustumCulled = false; K.add(m); }
}
// FILM EDITION (24.12.2026): the ground of a whole hill or terrace. The photograph repeats every few metres; from the distance of a whole village that showed as a
// regular pattern of dots. With distance this material goes over to the same photograph at a much larger, blurred scale, so nothing repeats.
function ground9(K, w, h, tile = 5) {
  const T = K.THREE, m = K.mat('grass', w, h, { tile, color: new T.Color(1.03, .97, .83), normal: false }), f = m.onBeforeCompile;
  m.onBeforeCompile = (sh, rd) => { f(sh, rd); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP
      { float d9 = smoothstep(.03, .16, length(vViewPosition)); vec3 a9 = texture2D(map, vMapUv).rgb, b9 = texture2D(map, vMapUv * .061 + .37, 3.).rgb, c9 = texture2D(map, vMapUv.yx * .023 + .11, 4.).rgb;
        diffuseColor.rgb *= mix(a9, b9 * .55 + c9 * .45, d9); }
    #endif`); };
  m.customProgramCacheKey = () => 'formed-ground9'; m.vertexColors = true; return m;
}
function tint9(g, green) { // steep ground shows its rock (greyer, darker), level ground the dry earth; and no two places have quite the same tone
  const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), st = Math.max(0, Math.min(1, (.93 - n.getY(i)) / .22)), v = 1 + .06 * Math.sin(x / 23 + Math.sin(z / 31) * 2) + .05 * Math.sin(z / 17 - x / 47); const gr = green ? Math.max(0, Math.min(1, green(x, z))) * (1 - st * .8) * (.62 + .24 * Math.sin(x / 41 + Math.cos(z / 53) * 1.7) + .2 * Math.sin(z / 29 + x / 67)) : 0; /* grass, scrub and fields: greener in patches, never on bare rock */ c[i * 3] = v * (1.02 - .4 * st) * (1 - .46 * gr); c[i * 3 + 1] = v * (1 - .33 * st) * (1 - .1 * gr); c[i * 3 + 2] = v * (.97 - .2 * st) * (1 - .5 * gr); }
  g.setAttribute('color', new p.constructor(c, 3)); return g;
}
function axis9(a, b, c, d, fine, coarse) { const o = []; for (let x = a; x < c; x += coarse) o.push(x); for (let x = c; x < d; x += fine) o.push(x); for (let x = d; x < b; x += coarse) o.push(x); o.push(b); return o; } // coordinates from a to b, close together between c and d
function hill9(K, xs, zs, y, tile, green) {
  const T = K.THREE, v = [], uv = [], ix = [], n = xs.length, w = xs[n - 1] - xs[0], h = zs[zs.length - 1] - zs[0];
  for (const z of zs) for (const x of xs) { v.push(x, y(x, z) - .03, z); uv.push((x - xs[0]) / w, 1 - (z - zs[0]) / h); } for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < n; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return K.mesh(tint9(g, green), ground9(K, w, h, tile), 0, 0, 0);
}
function water9(K, pts, half, up) { // a stream: a ribbon through points [x, y, z]
  const T = K.THREE, v = [], ix = []; pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * half, nz = dx / l * half; v.push(q[0] + nx, q[1] + up, q[2] + nz, q[0] - nx, q[1] + up, q[2] - nz); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return K.mesh(g, K.plain(0x6f93a4, { rough: .5, side: T.DoubleSide }), 0, 0, 0);
}
// ==== FILM EDITION (24.12.2026): what every town needs =====================================================================================
// Trees. Read (ancientcyprus.com, "Cyprus Before Humans"): the charcoal of the first villages is of "pistachio (Pistacia), olive (Olea europaea), deciduous oak, buckthorn", and
// pine is known from Aetokremnos. list = [[x, y, z, height in m, 'olive' | 'oak' | 'pine' | 'bush'], ...]
let LEAF9 = null;
function leaf9(T) {
  if (LEAF9) return LEAF9; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); let q = 5; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 54, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, v = 150 + rnd() * 105 - d * .5; c.save(); c.translate(x, y); c.rotate(rnd() * 6.283); c.fillStyle = 'rgb(' + (v * .93 | 0) + ',' + (v | 0) + ',' + (v * .78 | 0) + ')'; c.beginPath(); c.ellipse(0, 0, 8 + rnd() * 5, 2.6 + rnd() * 1.6, 0, 0, 7); c.fill(); c.restore(); }
  LEAF9 = new T.CanvasTexture(cv); LEAF9.colorSpace = T.SRGBColorSpace; return LEAF9;
}
function grove9(K, list) {
  if (!list.length) return; const T = K.THREE, N = 24, pos = [], nor = [], uv = [], ix = [], d = new T.Vector3(), n = new T.Vector3(), z1 = new T.Vector3(0, 0, 1), q = new T.Quaternion(), v = new T.Vector3();
  for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, rr = Math.sqrt(1 - y * y), a = i * 2.39996, R = .56 + K.rnd() * .32, h = .54 + K.rnd() * .18, t = K.rnd() * 6.283; d.set(Math.cos(a) * rr, y, Math.sin(a) * rr); n.set(d.x + (K.rnd() - .5) * .9, d.y + .2 + (K.rnd() - .5) * .9, d.z + (K.rnd() - .5) * .9).normalize(); q.setFromUnitVectors(z1, n);
    for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set((u * Math.cos(t) - w * Math.sin(t)) * h, (u * Math.sin(t) + w * Math.cos(t)) * h, 0).applyQuaternion(q); pos.push(v.x + d.x * R, v.y + d.y * R, v.z + d.z * R); const l = Math.hypot(d.x, d.y + .4, d.z); nor.push(d.x / l, (d.y + .4) / l, d.z / l); uv.push((u + 1) / 2, (w + 1) / 2); } const k = i * 4; ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = K.formed(new T.MeshStandardMaterial({ map: leaf9(T), alphaTest: .38, side: T.DoubleSide, roughness: 1, metalness: 0 })), f = m.onBeforeCompile; m.onBeforeCompile = (sh, rd) => { f(sh, rd); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); }; m.customProgramCacheKey = () => 'formed-leaf9'; // a leaf is lit the same on both sides
  const KIND = { olive: [.34, .3, 0x93a37a, .5, 1], oak: [.36, .36, 0x6d8a49, .42, 1.02], pine: [.27, .5, 0x587544, .36, .74], bush: [.6, .1, 0x869050, .5, .8] }, parts = []; // radius of the crown and height of the bare trunk as parts of the height; colour; how far the three parts of a crown stand apart; how round it is
  for (const [x, y, z, h, kind] of list) { const k = KIND[kind] || KIND.oak, R = h * k[0], a0 = K.rnd() * 6.283; for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094, o = i ? R * k[3] : R * k[3] * .4; parts.push([x + Math.cos(a) * o, y + h * k[1] + (h - h * k[1]) * (.5 + (i - 1) * .1), z + Math.sin(a) * o, R * (.74 + K.rnd() * .16), k[4], k[2]]); } }
  const cr = new T.InstancedMesh(g, m, parts.length), bd = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), K.plain(0xffffff, { rough: 1 }), parts.length), tr = new T.InstancedMesh(new T.CylinderGeometry(.55, 1, 1, 7), K.plain(0x6b5744, { rough: 1 }), list.length), M = new T.Matrix4(), S = new T.Vector3(), V = new T.Vector3(), C = new T.Color(), Y = new T.Vector3(0, 1, 0);
  parts.forEach(([x, y, z, R, k, c], i) => { q.setFromAxisAngle(Y, K.rnd() * 6.283); V.set(x, y, z); S.set(R, R * k, R); M.compose(V, q, S); cr.setMatrixAt(i, M); S.multiplyScalar(.7); M.compose(V, q, S); bd.setMatrixAt(i, M); const t = .86 + K.rnd() * .3; C.setHex(c).multiplyScalar(t * 2.5); cr.setColorAt(i, C); C.multiplyScalar(.5); bd.setColorAt(i, C); });
  list.forEach(([x, y, z, h, kind], i) => { const k = KIND[kind] || KIND.oak, th = h * k[1] + h * k[0] * .8; q.identity(); V.set(x, y + th / 2 - .15, z); S.set(h * .035, th + .3, h * .035); M.compose(V, q, S); tr.setMatrixAt(i, M); });
  for (const o of [bd, cr, tr]) { o.frustumCulled = false; K.add(o); }
}
// trees scattered over a piece of country: n tries inside the box, kept where ok(x, z) says so
function wood9(K, n, x0, x1, z0, z1, yAt, ok, kinds) { const L = []; for (let i = 0; i < n; i++) { const x = x0 + K.rnd() * (x1 - x0), z = z0 + K.rnd() * (z1 - z0), k = kinds[Math.floor(K.rnd() * kinds.length)]; if (!ok(x, z)) continue; L.push([x, yAt(x, z), z, k === 'bush' ? .9 + K.rnd() * 1.1 : k === 'olive' ? 3.4 + K.rnd() * 2 : k === 'pine' ? 7 + K.rnd() * 5 : 5.5 + K.rnd() * 3.5, k]); } return L; }
// flat-roofed houses that follow the ground: list = [[x, z, width, depth, height, turn], ...]
function boxField9(K, list, yAt, o = {}) {
  const T = K.THREE, n = list.length, box = new T.BoxGeometry(1, 1, 1), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0), C = new T.Color(), dark = K.plain(0x1d1610, { rough: 1 });
  const ft = [], wl = [], rf = [], dr = [], bm = [], yd = [], put = (a, x, y, z, sx, sy, sz, ry, c) => { Q.setFromAxisAngle(Y, ry); V.set(x, y, z); S.set(sx, sy, sz); a.push([new T.Matrix4().compose(V, Q, S), c]); };
  list.forEach(([x, z, a, b, h, ry]) => { const y = yAt(x, z), sn = Math.sin(ry), cs = Math.cos(ry), t = .88 + K.rnd() * .24, at = (arr, u, yy, w, sx, sy, sz, c) => put(arr, x + cs * u + sn * w, y + yy, z - sn * u + cs * w, sx, sy, sz, ry, c);
    at(ft, 0, -.4, 0, a + .12, 2, b + .12, t); at(wl, 0, .6 + (h - .6) / 2, 0, a, h - .6, b, t); at(rf, 0, h + .1, 0, a + .3, .22, b + .3, t); at(rf, 0, h + .27, b / 2 + .02, a + .3, .16, .24, t * .94); at(rf, 0, h + .27, -b / 2 - .02, a + .3, .16, .24, t * .94); // the wall, the roof and its low rim
    const du = (K.rnd() - .5) * (a - 1.9); at(dr, du, .8, b / 2 + .02, .85, 1.6, .1, 1); at(dr, du > 0 ? -a * .27 : a * .27, h - .8, b / 2 + .02, .42, .38, .1, 1); if (h > 4.4) at(dr, du > 0 ? a * .2 : -a * .2, h - .9, b / 2 + .02, .42, .5, .1, 1);
    if (o.beams !== false) for (let k = 0, m = Math.floor(a / 1.1); k < m; k++) at(bm, -a / 2 + (k + .5) * a / m, h - .16, b / 2 + .14, .13, .13, .36, 1);
    if (K.rnd() < .3 && a > 6.4) { const w = 2.6 + K.rnd() * 1.4, u = (K.rnd() < .5 ? -1 : 1) * (a / 2 - w / 2); at(wl, u, h + 1.15, -b * .08, w, 2.2, b * .72, t * 1.03); at(rf, u, h + 2.33, -b * .08, w + .3, .2, b * .72 + .3, t); at(dr, u + (u > 0 ? -1 : 1) * (w / 2 + .02), h + .95, -b * .08, .1, 1.5, .8, 1); } // a room on the roof
    if (o.yards !== false && K.rnd() < (o.yards || .42)) { const d = 3 + K.rnd() * 2.2, e = K.rnd() < .5 ? -1 : 1; at(yd, e * (a / 2 - .15), .45, b / 2 + d / 2, .3, 1.9, d, t); at(yd, -e * (a / 2 - .15), .45, b / 2 + d / 2, .3, 1.9, d, t); at(yd, e * a * .2, .45, b / 2 + d, a * .6, 1.9, .3, t); } }); // a walled yard before the door
  const lay = (a, m, tint) => { if (!a.length) return; const q = new T.InstancedMesh(box, m, a.length); a.forEach(([mm, c], i) => { q.setMatrixAt(i, mm); if (tint) { C.setRGB(c, c * .99, c); q.setColorAt(i, C); } }); q.frustumCulled = false; K.add(q); };
  lay(ft, K.mat('rubble', 6, 1.6, { tile: 2 })); lay(wl, K.mat('mud', 8, 3, { tile: 3.4, color: o.color || 0xf0dfbf }), 1); lay(rf, K.mat('mud', 8, 6, { tile: 2.6, color: 0xdac8a4 }), 1); lay(yd, K.mat('mud', 6, 1.6, { tile: 3, color: 0xe6d2ac }), 1); lay(dr, dark); lay(bm, K.plain(0x5d4632, { rough: 1 }));
}
function lathe9(T, pts, seg = 36, n = 40) { const c = new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(q[0], q[1], 0)), false, 'centripetal'); return new T.LatheGeometry(c.getPoints(n).map((q) => new T.Vector2(Math.max(0, q.x), q.y)), seg); } // a turned form with a smooth outline
// a town wall along a line of points, following the ground: o = { h, t, gates: [[x, z, half width], ...], tower: distance between towers, kind }
function wall9(K, pts, yAt, o = {}) {
  const T = K.THREE, h = o.h || 5, t = o.t || 2.6, G = o.gates || [], seg = [], tw = []; let run = (o.tower || 1e9) / 2;
  for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 4)), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let j = 0; j < n; j++) { const u = (j + .5) / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; run += len / n; if (G.some((g) => Math.hypot(x - g[0], z - g[1]) < g[2])) continue; seg.push([x, z, len / n, ry]); if (o.tower && run > o.tower) { run = 0; tw.push([x, z, ry]); } } }
  for (const g of G) for (const s of [-1, 1]) { let best = null, bd = 1e9; for (const q of seg) { const d = Math.hypot(q[0] - g[0], q[1] - g[1]), side = (q[0] - g[0]) * Math.cos(q[3]) - (q[1] - g[1]) * Math.sin(q[3]); if (side * s > 0 && d < bd) { bd = d; best = q; } } if (best) tw.push([best[0], best[1], best[3]]); } // a tower on either side of a gate
  const box = new T.BoxGeometry(1, 1, 1), st = new T.InstancedMesh(box, K.mat('rubble', 4, 2.6, { tile: 3.2, color: 0xf2ecdf }), seg.length), md = new T.InstancedMesh(box, K.mat('mud', 4, 3, { tile: 3.4, color: 0xeedcba }), seg.length), to = new T.InstancedMesh(box, K.mat('rubble', 6, 6, { tile: 3.2, color: 0xf2ecdf }), Math.max(1, tw.length)), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0), sh = h * .42;
  seg.forEach(([x, z, l, ry], i) => { const y = yAt(x, z); Q.setFromAxisAngle(Y, ry); V.set(x, y + sh / 2 - 1, z); S.set(l + .5, sh + 2, t); M.compose(V, Q, S); st.setMatrixAt(i, M); V.set(x, y + sh + (h - sh) / 2, z); S.set(l + .5, h - sh, t * .84); M.compose(V, Q, S); md.setMatrixAt(i, M); });
  tw.forEach(([x, z, ry], i) => { const y = yAt(x, z); Q.setFromAxisAngle(Y, ry); V.set(x, y + (h + 1.6) / 2 - 1, z); S.set(t * 2.3, h + 3.6, t * 2.3); M.compose(V, Q, S); to.setMatrixAt(i, M); }); if (!tw.length) to.count = 0;
  for (const m of [st, md, to]) { m.frustumCulled = false; K.add(m); }
}
// chamber tombs seen from above: the sloping passage (dromos) goes down into the dark; list = [[x, z, turn, length], ...]
function tombs9(K, list, yAt) {
  const T = K.THREE, cv = document.createElement('canvas'); cv.width = 16; cv.height = 64; const c = cv.getContext('2d'), gr = c.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#0e0a08'); gr.addColorStop(.35, '#2a1f17'); gr.addColorStop(1, '#8d7453'); c.fillStyle = gr; c.fillRect(0, 0, 16, 64); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
  const n = list.length, tr = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tx, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -90 }), n), eg = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('rubble', 5, .4, { tile: 1.6, color: 0xf0e7d4 }), n * 3), M = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0), F = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
  list.forEach(([x, z, a, l], i) => { const y = yAt(x, z), cs = Math.cos(a), sn = Math.sin(a); Q.setFromAxisAngle(Y, a); Q2.copy(Q).multiply(F); V.set(x, y + .1, z); S.set(1.3, l, 1); M.compose(V, Q2, S); tr.setMatrixAt(i, M); [[-.8, 0, .28, l], [.8, 0, .28, l], [0, -l / 2, 1.9, .5]].forEach(([u, w, sx, sz], j) => { V.set(x + cs * u + sn * w, y + .12, z - sn * u + cs * w); S.set(sx, j === 2 ? .7 : .34, sz); M.compose(V, Q, S); eg.setMatrixAt(i * 3 + j, M); }); });
  for (const m of [tr, eg]) { m.frustumCulled = false; K.add(m); }
}
// a sailing ship or a boat: hull from its ribs, one mast; o = { sail: true | false, load: true | false }
function boat9(K, x, y, z, ry, len, o = {}) {
  const T = K.THREE, g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; K.add(g); const wood = K.plain(0x7a5a3c, { rough: .9, side: T.DoubleSide }), dk = K.plain(0x94764f, { rough: 1 }), N = 20, W = 8, k = len / 15, pos = [], ix = [], put = (geo, m, px, py, pz, rx, rz) => { const e = new T.Mesh(geo, m); e.position.set(px, py, pz); e.rotation.set(rx || 0, 0, rz || 0); g.add(e); return e; };
  for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1, w = 2.3 * Math.pow(Math.max(0, 1 - t * t), .55), yg = 1.1 + 1.5 * Math.pow(Math.abs(t), 2.6), yk = -.7 + .9 * Math.pow(Math.abs(t), 4); for (let j = 0; j <= W; j++) { const u = j / W * 2 - 1, a = u * Math.PI / 2; pos.push(Math.sin(a) * w * k, (yk + (yg - yk) * (1 - Math.cos(a))) * k, t * 7.5 * k); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < W; j++) { const q = i * (W + 1) + j; ix.push(q, q + 1, q + W + 1, q + 1, q + W + 2, q + W + 1); } const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); hg.setIndex(ix); hg.computeVertexNormals(); g.add(new T.Mesh(hg, wood));
  put(new T.BoxGeometry(3.5 * k, .1 * k, 10 * k), dk, 0, .3 * k, 0); for (const e of [7.4, -7.4]) put(new T.BoxGeometry(.18 * k, 2.6 * k, .24 * k), wood, 0, 2.5 * k, e * k); for (let i = -2; i <= 2; i++) put(new T.BoxGeometry(4.2 * k, .1 * k, .3 * k), dk, 0, .95 * k, i * 2.1 * k);
  if (o.mast !== false) { put(new T.CylinderGeometry(.1 * k, .13 * k, 9 * k, 8), wood, 0, 4.6 * k, -.4 * k); put(new T.CylinderGeometry(.07 * k, .07 * k, 7.6 * k, 6), wood, 0, 8.4 * k, -.3 * k, 0, Math.PI / 2);
    if (o.sail) { const sg = new T.PlaneGeometry(7.2 * k, 5.6 * k, 10, 6), p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (3.6 * k), w = p.getY(i) / (2.8 * k); p.setZ(i, -(1 - u * u) * (1 - w * w * .6) * 1.1 * k); } sg.computeVertexNormals(); put(sg, K.plain(o.sail === true ? 0xeadfc6 : o.sail, { rough: 1, side: T.DoubleSide }), 0, 5.55 * k, -.55 * k); } else put(new T.CylinderGeometry(.24 * k, .24 * k, 6.8 * k, 8), K.plain(0xe6dcc4, { rough: 1 }), 0, 8.1 * k, -.3 * k, 0, Math.PI / 2); }
  if (o.load) for (let i = 0; i < 9; i++) { const j = put(new T.SphereGeometry(.42 * k, 10, 8), K.plain([0xb98a5c, 0xa9724a, 0xc7a27a][i % 3], { rough: .9 }), (i % 3 - 1) * .95 * k, .8 * k, (Math.floor(i / 3) - 1) * 1.1 * k + 2.4 * k); j.scale.y = 1.35; } return g;
}
// a line made smooth: heights given at some places, everything between follows
function line9(pts, v) { if (v <= pts[0][0]) return pts[0][1]; for (let i = 0; i + 1 < pts.length; i++) if (v <= pts[i + 1][0]) { const t = (v - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (t * .6 + t * t * (3 - 2 * t) * .4); } return pts[pts.length - 1][1]; }
const in9 = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])) c = !c; } return c; };
const far9 = (poly, x, z) => { let m = 1e9; for (let i = 0; i + 1 < poly.length; i++) { const a = poly[i], b = poly[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); m = Math.min(m, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t)); } return m; }; // the distance from a line of points
function ashlarMaker(K) {
  const T = K.THREE, cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#b6a98c'; c.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 6; r++) { let x = -((r * 67) % 90); while (x < 512) { const w = 72 + ((r * 31 + x * 7) % 78), t = 196 + ((r * 53 + x * 3) % 22); c.fillStyle = 'rgb(' + (t + 16) + ',' + (t + 5) + ',' + (t - 22) + ')'; c.fillRect(x + 1, r * 42.67 + 1, w - 2, 40.67); c.fillStyle = 'rgba(120,104,78,.16)'; c.fillRect(x + 5, r * 42.67 + 5, w - 10, 32.67); x += w; } }
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return (w, h) => { const m = tex.clone(); m.repeat.set(w / 6.4, h / 3.2); m.needsUpdate = true; return K.formed(new T.MeshStandardMaterial({ map: m, roughness: .9, metalness: 0 })); };
}

export const SCENES = {
  // Khirokitia, about 7000 to 6000 BC. Recorded: round houses 2 to 9 m across, of stone and mud, packed close together; a village wall 2.5 m thick,
  // still 3 m high; the dead buried crouched under the house floors; no pottery yet. Assumed: flat roofs (as in the reconstruction at the site),
  // the heights, the doorways, where each house stands, level ground (the real village climbs a steep slope), the people.
  khirokitia(K) {
    let gone9 = 0;
    const T = K.THREE, TAU = Math.PI * 2, stone = () => K.mat('rubble', 1, 1, { tile: 1.6 }), mud = () => K.mat('mud', 1, 1, { tile: 3.4, color: 0xeedcba }), roofM = () => K.mat('mud', 1, 1, { tile: 2.6, color: 0xcdb590 }), dark = K.plain(0x241c14, { rough: 1 });
    const lift = []; // the parts of the opened house that are taken away to look inside
    function house(x, z, d, open) {
      const r = d / 2, t = Math.min(.55, r * .3), hs = .9 + K.rnd() * .4, h = 2.3 + r * .12, parts = open ? [[0, Math.PI, 0], [Math.PI, TAU, 1]] : [[0, TAU, 0]];
      for (const [a0, a1, up] of parts) { const a = arcWall(K, r, t, 0, hs, a0, a1, stone(), x, z), b = arcWall(K, r - .04, t - .06, hs, h, a0, a1, mud(), x, z); if (up) lift.push(a, b); }
      const roof = K.mesh(new T.CylinderGeometry(r + .12, r + .08, .24, 30), K.mat('mud', d, d, { tile: 3.6, color: 0xd6c4a0 }), x, h + .12, z); if (open) lift.push(roof);
      { const rim = K.mesh(new T.TorusGeometry(r + .04, .1, 6, 30), K.mat('mud', d * 3, .6, { tile: 2.6, color: 0xbfa680 }), x, h + .22, z); rim.rotation.x = Math.PI / 2; if (open) lift.push(rim); } // film edition: a rounded rim of mud round the flat roof (assumed, as the roof is)
      const door = K.mesh(new T.BoxGeometry(.8, 1.35, .5), dark, x + Math.sin(.5) * (r - .2), .68, z + Math.cos(.5) * (r - .2)); door.rotation.y = .5; if (open) lift.push(door);
      K.mesh(new T.CircleGeometry(r - t, 26), K.mat('mud', d, d, { tile: 5, color: 0xf3e6cc, normal: false }), x, .04, z).rotation.x = -Math.PI / 2; // the floor, plastered with mud
      K.shadow(x, z, r * 1.45, .36);
    }
    house(2, 4, 6.4, true);
    for (const [x, z, d] of [[-6, -2, 8.6], [1, -6, 5.2], [8, -3, 7], [-3, 6, 4.4], [10, 5, 5.6], [-11, 6, 6], [4, -13, 6.8], [-5, -11, 4.8], [13, -10, 5], [-13, -7, 5.4], [16, 1, 4.2], [-9, 13, 5], [7, 12, 4.6]]) house(x, z, d, false);
    // inside the opened house: a hearth, and a grave under the floor, shown as the pit only
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.mesh(new T.DodecahedronGeometry(.11, 0), stone(), 2 + .9 + Math.cos(a) * .32, .1, 4 + .7 + Math.sin(a) * .32); }
    K.mesh(new T.CircleGeometry(.24, 12), K.plain(0x2b2019, { rough: 1 }), 2.9, .06, 4.7).rotation.x = -Math.PI / 2;
    const pit = K.mesh(new T.CircleGeometry(.7, 20), K.plain(0x3a2b1e, { rough: 1 }), 1, .055, 3.4); pit.rotation.x = -Math.PI / 2; pit.scale.set(1, .62, 1);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; K.mesh(new T.DodecahedronGeometry(.09, 0), stone(), 1 + Math.cos(a) * .78, .09, 3.4 + Math.sin(a) * .5); }
    // the village wall on the west side: 2.5 m thick, drawn 3 m high as it still stands; built in courses of rough stone, its top uneven
    for (let i = 0; i < 10; i++) { const h = 2.7 + K.rnd() * .5, s = K.mesh(new T.BoxGeometry(2.5 + K.rnd() * .16, h, 4.02), K.mat('rubble', 4, h, { tile: 2.8, color: 0xf2ece0 }), -19.5 + (i - 4.5) * .24, h / 2, 1 + (i - 4.5) * 4); s.rotation.y = .06; }
    K.shadow(-19.5, 1, 9, .25);
    // people (assumed): two walk between the houses, two stand talking, one sits at a grinding stone, one stands by the wall
    K.person({ at: [-1, 0], walk: [[-1, 0], [5, 1.2], [6, 8.2], [1, 10]], woman: true }); K.person({ at: [-7.5, 4.5], walk: [[-7.5, 4.5], [-6.5, 9.5], [-3, 11.5], [2, 10.5]], speed: .9 });
    K.person({ at: [4.5, -1], face: -120 }); K.person({ at: [3.5, -1.7], face: 55, woman: true });
    K.person({ at: [-1.5, 9.2], face: 160, clip: 'Sitting', woman: true }); K.mesh(new T.DodecahedronGeometry(.3, 0), stone(), -1.5, .16, 9.18).scale.set(1.2, .7, 1); K.mesh(new T.BoxGeometry(.6, .12, .34), stone(), -1.45, .08, 9.85); // her grinding stone
    K.person({ at: [-16.6, 3], face: 80 });
    K.prop('wicker_basket_01', 5.2, -.4, 1.1, .6); K.prop('wicker_basket_01', -.7, 9.9, 1, 2.1); K.prop('wicker_basket_01', 9.2, 1.4, 1.2, 1.2);
    for (const [x, z, s] of [[-26, -8, 2], [-28, 9, 1.7], [22, -14, 2.1], [24, 9, 1.8], [-2, -22, 2], [10, 21, 1.9], [-14, 22, 2.2], [20, 18, 1.6]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    // FILM EDITION (24.12.2026): the WHOLE village at its recorded size, on its hill, round the houses above (which stay as the part seen from close).
    // Read (ancientcyprus.com, "Khirokitia", word for word in fragments; the French, Italian, Spanish and German Wikipedia pages agree on the figures they give):
    // built-up area "About 1.5 ha over all phases", whole site "about 2.5 ha" (French page: 3 ha); "from the summit down to the foot of the slope over a distance of
    // more than 180 m"; "a small, steep-sided spur that pushes out into the valley of the Maroni river"; "The river wraps round it on the north, east and south-east";
    // "only the west side joins the higher ground behind, across a narrow saddle"; the long wall "exposed for about 185 m from the river cliff up the south slope and
    // across the saddle, up to 3.5 m wide and 2.5 m high as preserved": "From the river cliff on the south-east it runs 30 m from east to west at a gradient of 1 in
    // 3", "about 100 m north-west at no more than 1 in 4", "and then curves across the saddle and runs north"; a later wall "up to 2.50 m thick, preserved to more
    // than 3 m high and traced for more than 60 m" with, "Against the outer face", "a massive block of stone, 10 m long and 1.60 m deep" and "a stair only 0.80 m
    // wide" that "climbs in three flights at right angles"; houses with "external diameters ... from about 2.3 to 9.2 m"; "A household occupied several round
    // buildings": "Three or four buildings usually stand round the court with their doors facing inwards"; "The roofs were flat."; "between 300 and 600 inhabitants".
    // The scene is turned so that its "north" is the true north-west (the long leg of the wall). Assumed: the exact form of the hill (drawn from these sentences, not
    // from a survey), its height, where each household stands, how many there are (they fill the recorded built-up area at the recorded grouping), the line of the
    // later wall, the river's exact bed.
    K.group.rotation.y = Math.PI / 4;
    const L = 30, F = -L + .12, sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const hAt9 = (x, z) => { const pz = z > 70 ? -15.4 - (z - 70) * .5 : z > -30 ? -.22 * z : 6.6 + Math.min(2.6, (-30 - z) * .08), e = x > 25 ? -(x - 25) * .33 : 0, w = x < -52 ? -(-52 - x) * .25 * sm(-70, 10, z) : 0, n = z < -85 ? -(-85 - z) * .3 * sm(-40, 40, x) : 0;
      const R = Math.hypot(x, z + 10), cap = 9.2 - Math.max(0, R - 95) * .3; let h = pz + e + w + n; h = h > cap + 4 ? cap : h > cap - 4 ? h - (h - cap + 4) * (h - cap + 4) / 16 : h; /* the far ground comes down: rounded, no crease */
      const rc = Math.hypot(x, z); if (rc < 34) h *= sm(22, 34, rc); return R > 232 ? F - (R - 232) * .13 : Math.max(F, h); };
    { const g = new T.PlaneGeometry(640, 640, 160, 160); g.rotateX(-Math.PI / 2); const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, hAt9(pos.getX(i), pos.getZ(i)) - .03); g.computeVertexNormals();
      K.mesh(tint9(g), ground9(K, 640, 640, 4.6), 0, 0, 0); }
    // the river Maroni round the foot of the hill on the north, east and south-east: a ribbon of water on the valley floor
    { const pts = []; for (let a = -80; a <= 100; a += 3) { const t = a * Math.PI / 180; let rr = 30; while (rr < 215 && hAt9(Math.cos(t) * rr, Math.sin(t) * rr) > F + .05) rr += 2; pts.push([t, Math.min(rr + 13, 214)]); }
      const sr = pts.map((q, i) => { let u = 0, n = 0; for (let k = -3; k <= 3; k++) if (pts[i + k]) { u += pts[i + k][1]; n++; } return [q[0], u / n]; });
      const strip = (half, y, mat) => { const v = [], idx = []; sr.forEach(([t, rr], i) => { v.push(Math.cos(t) * (rr - half), y, Math.sin(t) * (rr - half), Math.cos(t) * (rr + half), y, Math.sin(t) * (rr + half)); if (i) { const b = i * 2; idx.push(b - 2, b, b - 1, b - 1, b, b + 1); } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); return K.mesh(g, mat, 0, 0, 0); };
      { const q = sr[sr.length - 1], ex = Math.cos(q[0]) * q[1], ez = Math.sin(q[0]) * q[1]; for (let k = 1; k <= 9; k++) { const x = ex - .707 * k * 9, z = ez + .5 * k * 9; sr.push([Math.atan2(z, x), Math.hypot(x, z)]); } } /* and on, towards the south and the sea */
      strip(9, F + .1, K.plain(0xcfc6ae, { rough: 1, side: T.DoubleSide })); strip(4.5, F + .17, K.plain(0x6f93a4, { rough: .5, side: T.DoubleSide }));
      var riverAt = [Math.cos(sr[30][0]) * sr[30][1], Math.sin(sr[30][0]) * sr[30][1]]; }
    // the lines of the two walls
    const WALL = [[2, 91], [-19.5, 70], [-19.5, -30], [-10, -53], [11, -74]], wallX = (z) => (z > 70 ? -19.5 + (z - 70) * 1.02 : z > -30 ? -19.5 : z > -53 ? -19.5 + (-30 - z) * .413 : -10 + (-53 - z)), W2 = [[-48, 42], [-47, -26]];
    const inV = (x, z) => Math.hypot(x, z) > 24.5 && hAt9(x, z) > F + 2.5 && ((z > -72 && z < 86 && x > wallX(z) + 4.5 && x < 52) || (x > -44.5 && x < -24 && z > -24 && z < 40));
    // the households: three or four round buildings round a small yard, doors to the yard
    const units = [], yards = []; for (let gz = -70; gz < 88; gz += 9.6) for (let gx = -46; gx < 54; gx += 9.6) { const cx = gx + (K.rnd() - .5) * 2.4, cz = gz + (K.rnd() - .5) * 2.4; if (!inV(cx, cz)) continue; const n = K.rnd() < .45 ? 4 : 3, a0 = K.rnd() * 6.28; let made = 0;
      for (let i = 0; i < n; i++) { const q = K.rnd(), d = q < .16 ? 2.3 + K.rnd() * .9 : q < .88 ? 3.3 + K.rnd() * 2.3 : 6 + K.rnd() * 3.2, an = a0 + i * 6.283 / n + (K.rnd() - .5) * .3, ux = cx + Math.cos(an) * (1.9 + d / 2), uz = cz + Math.sin(an) * (1.9 + d / 2);
        if (Math.hypot(ux, uz) < 22 + d / 2 || Math.abs(ux - wallX(uz)) < 3.2 + d / 2 || units.some((u) => Math.hypot(u[0] - ux, u[1] - uz) < (u[2] + d) / 2 + .25)) continue; units.push([ux, uz, d, Math.atan2(cx - ux, cz - uz)]); made++; }
      if (made) yards.push([cx, cz]); }
    { const cyl = new T.CylinderGeometry(1, 1, 1, 18), st = new T.InstancedMesh(cyl, K.mat('rubble', 4, 1.2, { tile: 1.6 }), units.length), md = new T.InstancedMesh(cyl, K.mat('mud', 4, 1.4, { tile: 3.4, color: 0xeedcba }), units.length), rf = new T.InstancedMesh(cyl, K.mat('mud', 5, 5, { tile: 3.6, color: 0xd6c4a0 }), units.length), dr = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), dark, units.length);
      const M = new T.Matrix4(), Q = new T.Quaternion(), Q0 = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0), C = new T.Color();
      units.forEach(([x, z, d, da], i) => { const rr = d / 2, y = hAt9(x, z), hs = .9 + K.rnd() * .4, h = 2.3 + rr * .12; V.set(x, y + hs / 2 - 1, z); S.set(rr, hs + 2, rr); M.compose(V, Q0, S); st.setMatrixAt(i, M); V.set(x, y + (hs + h) / 2, z); S.set(rr - .04, h - hs, rr - .04); M.compose(V, Q0, S); md.setMatrixAt(i, M);
        V.set(x, y + h + .12, z); S.set(rr + .12, .24, rr + .12); M.compose(V, Q0, S); rf.setMatrixAt(i, M); Q.setFromAxisAngle(Y, da); V.set(x + Math.sin(da) * (rr - .2), y + .68, z + Math.cos(da) * (rr - .2)); S.set(.6, 1.35, .5); M.compose(V, Q, S); dr.setMatrixAt(i, M);
        const t = .9 + K.rnd() * .18; C.setRGB(t, t, t); st.setColorAt(i, C); md.setColorAt(i, C); rf.setColorAt(i, C); });
      for (const m of [st, md, rf, dr]) { m.frustumCulled = false; K.add(m); } }
    // the long wall (185 m) and the later wall with its entrance: stretches of rough stone that follow the ground
    { const segs = [], run = (pts, wd, ht) => { for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 3)); for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (wd > 3 && x < -19 && z > -19.5 && z < 21.5) continue; segs.push([x, z, len / n, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), wd, ht + K.rnd() * .4]); } } };
      run(WALL, 3.2, 2.3); run(W2, 2.5, 2.8);
      const wm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('rubble', 3, 3, { tile: 2.8, color: 0xf2ece0 }), segs.length), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
      segs.forEach(([x, z, l, ry, wd, ht], i) => { Q.setFromAxisAngle(Y, ry); V.set(x, hAt9(x, z) + ht / 2 - 1.2, z); S.set(l + .5, ht + 2.4, wd); M.compose(V, Q, S); wm.setMatrixAt(i, M); }); wm.frustumCulled = false; K.add(wm);
      const ey = hAt9(-50, 6); K.mesh(new T.BoxGeometry(1.6, 4.6, 10), K.mat('rubble', 10, 4.6, { tile: 2.8, color: 0xf2ece0 }), -50.1, ey + .5, 6); for (let i = 0; i < 5; i++) K.mesh(new T.BoxGeometry(.8, .36 * (i + 1) + 2, .46), stone(), -51.3, ey - 2.6 + (.36 * (i + 1) + 2) / 2, 10.4 - i * .46); }
    pitch9(K, 176, F + .22, 4, Math.PI / 2);
    const y4 = yards.length ? yards[Math.floor(yards.length * .62)] : [30, 30];
    return {
      top: 14, lift: L, cut: null, shadowR: 240,
      labels: [[-19.5, 3.4, 1, 'The village wall: 2.5 m thick', 'note'], [-6, 3.6, -2, 'Stone below, mud above', 'note'], [1, .5, 3.4, 'A grave under the floor', 'note'], [0, 16, -4, 'About 6000 BC: left empty, and nobody knows why', 'note', 900],
        [18, 12, 42, 'The whole village: about 1.5 hectares, 300 to 600 people', 'note', 900], [-19.5, hAt9(-19.5, 50) + 5, 50, 'The long wall: 185 m, from the river cliff up to the top', 'note', 900],
        [-52, hAt9(-52, 6) + 5, 6, 'A later wall, as the village grew: its entrance is a stair hidden in a block of stone', 'note', 900], [riverAt[0], F + 6, riverAt[1], 'The river Maroni bends round the hill', 'note', 900],
        [y4[0], hAt9(y4[0], y4[1]) + 5, y4[1], 'One household: three or four round buildings round a small yard', 'note', 300], [176, F + 4, -68, 'For size: a football pitch, 105 by 68 m', 'note', 900]],
      note: { film: 'the rounded rims of the roofs, the tone of the mud, the light and the shadows.', recorded: 'round buildings about 2.3 to 9.2 m across, of stone below and mud above, with flat roofs, three or four of them round a small yard making one household, their doors to the yard; the built-up ground about 1.5 hectares, reaching more than 180 m from the top of a steep hill to its foot; the river round the hill on the north, east and south-east; a wall traced for about 185 m from the river cliff up the slope and across the saddle, up to 3.5 m wide; a later wall further out, with a stair of three flights hidden in a block of stone 10 m long; 300 to 600 inhabitants; graves under the house floors.', assumed: 'the exact form and height of the hill (drawn from descriptions, not from a survey), where each household stands and how many there are (they fill the recorded built-up ground at the recorded grouping), the line of the later wall, the bed of the river, the heights, the doorways, the people. The houses seen from close stand on a level shelf of the slope. The grave is shown as its pit only.' },
      update(dt, form, step, cut) { for (const o of lift) o.visible = cut < .5; gone9 = step >= 4 ? gone9 + dt : 0; K.quiet(gone9 > 2.5); }, // film edition: in the last sentence the village is left: the people go
    };
  },

  // Klimonas, 9100 to 8600 BC. Recorded: a round communal building 10 m across, sunk partly into the ground, with dwellings round it; no pottery.
  // Assumed: how deep it is sunk (1 m), its wall above ground, no roof is shown (not known), the size and form of the dwellings, the people.
  klimonas(K) {
    const T = K.THREE, TAU = Math.PI * 2, R = 5, dep = 1, mud = () => K.mat('mud', 1, 1, { tile: 3.2, color: 0xead8b6 }), stone = () => K.mat('rubble', 1, 1, { tile: 1.4 });
    arcWall(K, R + .5, .5, -dep, 1.0, .02, TAU - .02, mud());
    K.mesh(new T.CircleGeometry(R, 40), K.mat('mud', 10, 10, { tile: 4.4, color: 0xdcc7a2, normal: false }), 0, -dep + .02, 0).rotation.x = -Math.PI / 2;
    const plate = new T.Shape(); plate.moveTo(-5.7, -5.7); plate.lineTo(5.7, -5.7); plate.lineTo(5.7, 5.7); plate.lineTo(-5.7, 5.7); plate.closePath(); const hole = new T.Path(); hole.absarc(0, 0, R + .3, 0, TAU, true); plate.holes.push(hole);
    K.mesh(new T.ShapeGeometry(plate, 40), K.mat('grass', 1, 1, { tile: 7.3, color: new T.Color(1.03, .97, .83), normal: false }), 0, .015, 0).rotation.x = -Math.PI / 2; // the ground round the sunken room // film edition: in the photograph and tone of the land round it, so that the square of opened ground does not show as a patch
    for (const [x, z] of [[-1.6, .8], [1.9, -1.2]]) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.mesh(new T.DodecahedronGeometry(.12, 0), stone(), x + Math.cos(a) * .36, -dep + .1, z + Math.sin(a) * .36); } K.mesh(new T.CircleGeometry(.27, 12), K.plain(0x2b2019, { rough: 1 }), x, -dep + .05, z).rotation.x = -Math.PI / 2; }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .4, d = 3.2 + (i % 3) * .7, x = Math.cos(a) * 12.5, z = Math.sin(a) * 12.5, r = d / 2; arcWall(K, r, .3, 0, 1.9, .02, TAU - .02, mud(), x, z); K.mesh(new T.CylinderGeometry(r + .1, r + .06, .2, 24), K.mat('mud', d, d, { tile: 3.6, color: 0xd6c4a0 }), x, 2, z); K.mesh(new T.TorusGeometry(r + .03, .09, 6, 24), K.mat('mud', d * 3, .6, { tile: 2.6, color: 0xbfa680 }), x, 2.09, z).rotation.x = Math.PI / 2; const dr = K.mesh(new T.BoxGeometry(.7, 1.2, .4), K.plain(0x241c14, { rough: 1 }), x - Math.cos(a) * (r - .12), .6, z - Math.sin(a) * (r - .12)); dr.rotation.y = -a + Math.PI / 2; K.shadow(x, z, r * 1.5, .34); }
    K.person({ at: [-.6, -1.4], y: -dep, face: 30 }); K.person({ at: [.9, 1.5], y: -dep, face: 200, woman: true }); K.person({ at: [-2.6, 1.6], y: -dep, face: 100, clip: 'Sitting' });
    K.person({ at: [7, 3], walk: [[7, 3], [8.5, -5], [3, -9]], woman: true }); K.person({ at: [-8, -3], face: 70 }); K.person({ at: [-7.2, -3.9], face: -110, woman: true });
    K.prop('wicker_basket_01', -7.4, -2.6, 1.1, .5); K.prop('wicker_basket_01', 2.8, .6, 1, 1.4, -dep);
    for (const [x, z, s] of [[-20, -9, 2], [19, -12, 1.8], [-17, 14, 2.1], [21, 10, 1.7], [2, 21, 2], [-4, -21, 1.9]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return { top: 2.4, cut: [-5.6, -5.6, 5.6, 5.6], labels: [[0, 1.5, -5.4, 'The communal building: 10 m across, sunk into the ground', 'note'], [10.5, 2.6, 6.5, 'Dwellings round it', 'note']],
      note: { film: 'the flat roofs of the dwellings with their rims, the tone of the mud, the light and the shadows.', recorded: 'a round communal building 10 m across, sunk partly into the ground, with dwellings round it.', assumed: 'how deep the building is sunk, its wall above the ground, the size and shape of the dwellings, the hearths, the people. No roof is drawn on the large building: none is recorded.' }, update() {} };
  },
  // Marki, from about 2400 BC. Recorded: square-cornered buildings of mould-made mud brick on stone footings, with open yards; the loom with weights; the donkey.
  // Assumed: the plan, the heights, flat roofs, the people, the jars.
  marki(K) {
    const T = K.THREE, wood = K.plain(0x6d5136, { rough: 1 });
    boxHouse(K, -7, -3.5, 9, 5, 2.5); boxHouse(K, 3.6, -5.5, 6, 4.4, 2.4, { rot: .1 }); boxHouse(K, 9.5, 4, 5, 7, 2.5, { rot: -1.52, door: 1 }); boxHouse(K, -8.5, 7, 6, 4.6, 2.4, { rot: 3.1 });
    for (const [x, z, w, d] of [[-1.2, 1.6, .4, 6.4], [1.6, 4.8, 6, .4], [-11.8, 1.8, .4, 6], [4.8, 1.2, .4, 3]]) K.mesh(new T.BoxGeometry(w, 1.1, d), K.mat('mud', Math.max(w, d), 1.1, { tile: 3.4, color: 0xeedcba }), x, .55, z); // yard walls
    // the loom: two posts and a beam against the house wall, the threads held straight by clay weights
    for (const x of [-8.4, -6.8]) K.mesh(new T.CylinderGeometry(.05, .06, 2, 8), wood, x, 1, -.8); K.mesh(new T.CylinderGeometry(.05, .05, 1.8, 8), wood, -7.6, 1.95, -.8).rotation.z = Math.PI / 2;
    for (let i = 0; i < 11; i++) { const x = -8.3 + i * .14; K.mesh(new T.BoxGeometry(.012, 1.5, .012), K.plain(0xe9dfc8), x, 1.18, -.8); K.mesh(new T.SphereGeometry(.05, 8, 6), K.plain(0xb07a52, { rough: 1 }), x, .38, -.8); }
    K.person({ at: [-7.6, -.2], face: 180, woman: true }); K.person({ at: [.6, 3], face: 60, clip: 'Sitting' }); K.mesh(new T.DodecahedronGeometry(.3, 0), K.mat('rubble', .8, .8, { tile: 1 }), .6, .16, 2.98).scale.set(1.2, .7, 1);
    K.person({ at: [3, 1.5], face: -60, woman: true }); K.person({ at: [4.2, 9], walk: [[4.2, 9], [12, 13], [21, 11]], speed: .8 });
    K.animal('donkey', { at: [5.4, 9.8], h: 1.3, walk: [[5.4, 9.8], [13.2, 13.8], [22.2, 11.8]], speed: .8 });
    { const g = new T.Group(); g.position.set(6.2, 0, 4.6); g.rotation.y = .5; K.add(g); const b = (geo, x, y, z, rz) => { const m = new T.Mesh(geo, wood); m.position.set(x, y, z); m.rotation.z = rz || 0; g.add(m); }; b(new T.CylinderGeometry(.04, .05, 2.6, 7), .6, .42, 0, 1.25); b(new T.CylinderGeometry(.05, .06, 1, 7), -.55, .32, 0, -.5); b(new T.CylinderGeometry(.03, .03, .8, 6), -.8, .72, 0, .15); } // film edition: the sentence names the plough: a wooden one, lying in the yard (its form is assumed)
    K.prop('planter_pot_clay', -3.2, -.4, 1.6, .3); K.prop('jug_01', 2.4, -2.9, 1.5, 1); K.prop('planter_pot_clay', 6.4, 1.4, 1.4, 2); K.prop('wicker_basket_01', 1.4, 2.4, 1, .7);
    for (const [x, z, s] of [[-19, -10, 2], [18, -13, 1.8], [-18, 15, 2.1], [2, 20, 2], [24, 3, 1.7]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    // FILM EDITION (24.12.2026): the village at its two recorded sizes. Read (Wikipedia "Marki Alonia"): "The settlement began as a very small village which gradually
    // expanded as the population increased from a founding group of forty or fifty people in about 2400 BCE to some 400 inhabitants some 400 years later"; "household
    // compounds consisted of rectilinear buildings ... with associated open courtyards"; "a strong continuity of orientation and alignment of walls". The first
    // village: eight houses for the forty or fifty. In the last sentence of the memory ("such a village lasts for several centuries") the village as grown: houses
    // on one alignment for about 400 people. Assumed: the number of houses at each time (five or six people to a house), where they stand, the ground the village covers.
    boxHouse(K, -20, -4, 7, 4.6, 2.5, { rot: .05 }); boxHouse(K, 18.5, -5, 6, 4.4, 2.4, { rot: .1, door: -1 }); boxHouse(K, -21, 9.5, 6, 4.5, 2.4, { rot: 3.1 }); boxHouse(K, -2, -15, 7, 4.5, 2.5);
    const n0 = K.group.children.length, fld = townField(K, { x0: -60, x1: 60, z0: -50, z1: 50, bx: 36, bz: 22, st: 3.5, streets: false, keep: (x, z, rr) => !(Math.abs(x) < 27 + rr && Math.abs(z) < 21 + rr) }); pitch9(K, 112, .25, 0, Math.PI / 2);
    const late = K.group.children.slice(n0); for (const o of late) o.visible = false;
    return { top: 3, cut: null, shadowR: 150, labels: [[-7, 3.2, -3.5, 'Mud brick on stone footings', 'note'], [-7.6, 2.5, -.8, 'A loom with hanging weights', 'note'], [10, 1.9, 11, 'The donkey is new to the island', 'note'], [6.2, 1.1, 4.6, 'A plough', 'note'],
        [3.6, 3.7, -5.5, 'The first village: forty or fifty people', 'note', 120], [0, 12, -30, 'Some 400 years later: about 400 people', 'note', 600], [112, 5, -66, 'For size: a football pitch, 105 by 68 m', 'note', 600]],
      note: { film: 'the beams and rims of the roofs, the door frames, the tone of the mud, the light and the shadows.', recorded: 'square-cornered buildings of mould-made mud brick on stone footings, with open yards; the loom with weights; the donkey; a village that grew from a founding group of forty or fifty people to some 400 inhabitants about 400 years later, its walls keeping one alignment.', assumed: 'the plan of the houses and yards, their heights and flat roofs, the people, the jars; how many houses stood at each time (eight at first, ' + (fld.length + 8) + ' when grown: five or six people to a house), where they stood and how much ground they covered.' },
      update(dt, form, step) { const on = step >= 3; for (const o of late) o.visible = on; } }; // the grown village shows only in the last sentence
  },
  // Enkomi, 1550 to 1200 BC. Recorded: a town wall of huge stone slabs up to 3.5 m long, at least three gates, streets thought to cross at right angles, copper smelted in the town,
  // ingots in the shape of an ox hide. Assumed: the height of the wall, the form of the gate and of the houses, the furnace, the people.
  enkomi(K) {
    const T = K.THREE, cu = K.plain(0xb86a3c, { rough: .45, metal: .55 });
    for (let i = -7; i <= 7; i++) { if (i === 0) continue; const h = 1.7 + K.rnd() * .5; K.mesh(new T.BoxGeometry(3.4 + K.rnd() * .1, h, .85), K.mat('rubble', 3.4, h, { tile: 3.4, color: 0xf3ecdc }), i * 3.55, h / 2, -15); K.mesh(new T.BoxGeometry(3.5, 1.6, .7), K.mat('mud', 3.5, 1.6, { tile: 3.4, color: 0xeedcba }), i * 3.55, h + .8, -15); }
    for (const x of [-2.1, 2.1]) K.mesh(new T.BoxGeometry(.9, 4.4, 1.6), K.mat('rubble', 1.6, 4.4, { tile: 3, color: 0xf3ecdc }), x, 2.2, -15); // the jambs of the gate
    let pv9 = 0; const pave = (w, d, x, z) => { K.mesh(new T.PlaneGeometry(w, d), K.mat('earth', w, d, { tile: 4, color: 0xd9cdb4, normal: false }) /* film edition: a street of trodden earth; the photograph of gravel is so dark that the street lay there like tar */, x, .03 + (pv9++) * .006, z).rotation.x = -Math.PI / 2; }; /* (each street 6 mm higher than the one before: two streets at one height flickered where they cross) */ pave(3.4, 40, 0, 5); pave(36, 3.2, 0, 4);
    for (const [x, z, w, d, r] of [[-7.6, -7, 8, 9, 1.57], [7.6, -7, 8, 9, -1.57], [-7.6, 13, 9, 9, 1.57], [7.6, 16, 8, 9, -1.57], [-18, -7, 9, 7, 1.57], [-18, 13, 9, 8, 1.57], [18.5, -7, 9, 8, -1.57]]) boxHouse(K, x, z, w, d, 3 + K.rnd() * .5, { rot: r, color: 0xf0e2c6, door: (K.rnd() - .5) * 3 });
    // a yard where copper is worked: a small clay furnace with its fire, and ingots cast in the shape of an ox hide
    K.mesh(new T.CylinderGeometry(.42, .55, .9, 16), K.mat('mud', 2, .9, { tile: 1.6, color: 0xd9a680 }), 8.2, .45, 8.4); const fire = K.mesh(new T.CircleGeometry(.3, 14), new T.MeshBasicMaterial({ color: 0xff8a30 }), 8.2, .91, 8.4); fire.rotation.x = -Math.PI / 2;
    const ig = new T.Shape(); [[-.3, .2], [0, .14], [.3, .2], [.22, 0], [.3, -.2], [0, -.14], [-.3, -.2], [-.22, 0]].forEach((p, i) => (i ? ig.lineTo(p[0], p[1]) : ig.moveTo(p[0], p[1]))); ig.closePath(); const igGeo = new T.ExtrudeGeometry(ig, { depth: .05, bevelEnabled: false }); igGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 6; i++) K.mesh(igGeo, cu, 10.2 + (i % 2) * .04, .03 + i * .055, 9.6); for (let i = 0; i < 3; i++) K.mesh(igGeo, cu, 11.3, .03 + i * .055, 8.6).rotation.y = .5;
    K.person({ at: [7.3, 8.9], face: 60 }); K.person({ at: [9, 7.6], face: 200 }); K.person({ at: [0, -8], walk: [[.4, -12], [.4, 3], [.4, 20]], woman: true }); K.person({ at: [-6, 4], walk: [[-15, 4.4], [-2, 4.4], [12, 4.4]], speed: .9 }); K.person({ at: [-.8, 9], face: 40 }); K.person({ at: [-1, 10], face: 170, woman: true });
    K.prop('planter_pot_clay', 6.4, 9.6, 1.5, 1); K.prop('jug_01', -3, 6.6, 1.5, .4);
    // a tomb among the houses: the mouth of its shaft, ringed with stones, the covering slab drawn aside (recorded: the tombs lie inside the town; the form is assumed)
    K.mesh(new T.PlaneGeometry(1.5, .9), new T.MeshBasicMaterial({ color: 0x2b2622 }), -7, .05, -.3).rotation.x = -Math.PI / 2;
    for (const [w, d, x, z] of [[1.9, .22, -7, -.85], [1.9, .22, -7, .25], [.22, .9, -7.85, -.3], [.22, .9, -6.15, -.3]]) K.mesh(new T.BoxGeometry(w, .18, d), K.mat('rubble', w, .3, { tile: 2, color: 0xf3ecdc }), x, .09, z);
    K.mesh(new T.BoxGeometry(1.7, .14, 1.05), K.mat('rubble', 1.7, 1.05, { tile: 2.4, color: 0xe9e0cc }), -4.9, .1, -.1).rotation.y = .3;
    return { top: 4.6, cut: null, labels: [[-12, 4, -15, 'A wall of huge stone slabs, up to 3.5 m long', 'note'], [0, 1.2, 12, 'Straight streets (the excavators\' reading)', 'note'], [10.6, 1.1, 9.4, 'Copper cast in the shape of an ox hide', 'note'], [-7, 1.3, -.3, 'A tomb among the houses', 'note']],
      note: { film: 'the beams and rims of the roofs, the door frames, streets of trodden earth, the tone of mud and stone, the light and the shadows.', recorded: 'the town wall of stone slabs up to 3.5 m long, at least three gates, copper smelted in the town, ingots in the shape of an ox hide, tombs inside the town among the houses.', assumed: 'the height of the wall and the brickwork above the slabs, the form of the gate, the houses and their flat roofs, the furnace, the mouth of the tomb and its place, the people. That the streets cross at right angles is the excavators\' reading.' }, update() { fire.material.color.setHSL(.07, 1, .55 + Math.sin(performance.now() / 130) * .06); } };
  },
  // The royal tombs of Salamis, 700s and 600s BC. Recorded: chariots and horses in the tombs, horses killed in honour of the dead, thrones decorated with ivory and a bronze
  // cauldron with griffins' heads (tomb 79). Assumed: the form of the tomb and its approach, the chariot, the mourners. The dead and the killing are not shown.
  salamis(K) {
    const T = K.THREE, TAU = Math.PI * 2, wood = K.plain(0x6a4b30, { rough: .9 }), bronze = K.plain(0x9a7a3e, { rough: .4, metal: .7 }), ivory = K.plain(0xf3ecd9, { rough: .6 });
    K.mesh(new T.BoxGeometry(7, 3.4, 5), K.mat('rubble', 7, 3.4, { tile: 3.2, color: 0xf3ecdc }), 0, 1.7, -12.5); K.mesh(new T.BoxGeometry(7.6, .5, 5.6), K.mat('rubble', 7.6, 5.6, { tile: 3.2, color: 0xe9e0cc }), 0, 3.65, -12.5); K.mesh(new T.BoxGeometry(1.6, 2.2, .3), K.plain(0x1c1611, { rough: 1 }), 0, 1.1, -9.9); K.shadow(0, -12.5, 6.5, .3);
    for (const x of [-3.4, 3.4]) K.mesh(new T.BoxGeometry(.7, 1.3, 16), K.mat('rubble', 16, 1.3, { tile: 3, color: 0xf0e7d4 }), x, .65, -2); // the walled approach to the tomb
    // the chariot: two wheels with spokes, a box open at the back, a pole and a yoke for two horses
    for (const x of [-.85, .85]) { const w = K.mesh(new T.TorusGeometry(.55, .05, 8, 22), wood, x, .6, 1); w.rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) { const s = K.mesh(new T.BoxGeometry(.04, 1.06, .05), wood, x, .6, 1); s.rotation.x = i * Math.PI / 4; } }
    K.mesh(new T.CylinderGeometry(.04, .04, 1.9, 8), wood, 0, .6, 1).rotation.z = Math.PI / 2; K.mesh(new T.BoxGeometry(1.2, .08, 1.1), wood, 0, .72, 1); for (const [x, z, w, d] of [[-.58, 1, .05, 1.1], [.58, 1, .05, 1.1], [0, .47, 1.2, .05]]) K.mesh(new T.BoxGeometry(w, .6, d), wood, x, 1.05, z);
    K.mesh(new T.CylinderGeometry(.04, .04, 2.8, 8), wood, 0, .85, -.9).rotation.x = Math.PI / 2 - .08; K.mesh(new T.CylinderGeometry(.04, .04, 1.7, 8), wood, 0, 1.0, -2.2).rotation.z = Math.PI / 2; K.shadow(0, 1, 1.6, .3);
    K.animal('horse', { at: [-.62, -2.3], face: 180, h: 1.5, clip: 'Idle' }); K.animal('horse', { at: [.62, -2.3], face: 180, h: 1.5, clip: 'Idle_Eating' });
    // gifts set out before the tomb: a bronze cauldron on its stand, ringed with heads, and a throne covered in ivory
    const pts = [[.05, 0], [.3, .05], [.48, .3], [.5, .5], [.42, .62], [.46, .66]].map((p) => new T.Vector2(p[0], p[1])); K.mesh(new T.LatheGeometry(pts, 24), bronze, -2, 1.0, -7.4); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, l = K.mesh(new T.CylinderGeometry(.03, .03, 1.1, 6), bronze, -2 + Math.cos(a) * .3, .52, -7.4 + Math.sin(a) * .3); l.rotation.z = Math.cos(a) * .25; l.rotation.x = -Math.sin(a) * .25; }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.mesh(new T.ConeGeometry(.05, .2, 6), bronze, -2 + Math.cos(a) * .5, 1.72, -7.4 + Math.sin(a) * .5); }
    K.mesh(new T.BoxGeometry(.7, .1, .7), ivory, 2, .55, -7.4); K.mesh(new T.BoxGeometry(.7, 1.0, .08), ivory, 2, 1.05, -7.72); for (const [x, z] of [[1.7, -7.1], [2.3, -7.1], [1.7, -7.7], [2.3, -7.7]]) K.mesh(new T.BoxGeometry(.07, .55, .07), wood, x, .27, z); for (const x of [1.67, 2.33]) K.mesh(new T.BoxGeometry(.06, .3, .6), ivory, x, .78, -7.4);
    for (let i = 0; i < 6; i++) K.person({ at: [(i % 2 ? .9 : -.9), 4 + Math.floor(i / 2) * 1.5], face: 180, woman: i % 3 === 0 }); K.person({ at: [-1.6, -.4], face: 150 }); K.person({ at: [2.6, -5.6], face: 250 });
    // FILM EDITION (24.12.2026): the largest of the royal tombs beside it. Read (ancientcyprus.com, "Salamis"): "Tomb 3 lies under a great earth tumulus, about 60 m across at
    // the base and 10 m high"; "Tomb 47 has a dromos 20 m long". Assumed: where it lies from the tomb in front, how its approach looks.
    { const pf = [[30, -.4], [28.5, .25], [24, 2.3], [18, 5.2], [12, 7.7], [6, 9.4], [0, 10]].map((q) => new T.Vector2(q[0], q[1])), g = tint9(new T.LatheGeometry(pf, 72)); K.mesh(g, ground9(K, 188, 34, 5), 52, 0, -58); K.shadow(52, -58, 34, .3); for (const x of [-2.6, 2.6]) K.mesh(new T.BoxGeometry(.8, 1.9, 20), K.mat('rubble', 20, 1.9, { tile: 3, color: 0xf0e7d4 }), 52 + x, .95, -24.5); K.mesh(new T.BoxGeometry(6, 3.2, 3), K.mat('rubble', 6, 3.2, { tile: 3.2, color: 0xf3ecdc }), 52, 1.6, -34.6); K.mesh(new T.BoxGeometry(1.6, 2.2, .2), K.plain(0x1c1611, { rough: 1 }), 52, 1.1, -33.05);
      for (const [x, z, f, w] of [[47, -20, 180, 0], [56.6, -18, 200, 1], [58, -17, 160, 0], [44.5, -12, 190, 1]]) K.person({ at: [x, z], face: f, woman: !!w }); }
    return { top: 10.4, cut: null, shadowR: 95, labels: [[0, 2.1, 1, 'The chariot that brought the dead', 'note'], [-2, 2.2, -7.4, 'A bronze cauldron ringed with griffins\' heads', 'note'], [2.2, 1.9, -7.6, 'A throne covered in ivory', 'note'], [52, 12.2, -58, 'A mound of earth 60 m across and 10 m high over one tomb', 'note', 400], [46, 2.4, -20, 'At the entrance of the tomb', 'note', 400]],
      note: { film: 'the tone of the stone, the light and the shadows.', recorded: 'chariots and horses in the royal tombs, the thrones decorated with ivory and the bronze cauldron of tomb 79.', assumed: 'the form of the tomb and its walled approach, the chariot, the look of the cauldron and the throne, the mourners. The dead and the killing of the horses are not shown.' }, update() {} };
  },
  // Kition, 1200s BC. Recorded: temples of large cut blocks, the largest 35 by 22 m; pictures of ships scratched on the south wall of temple 1; a town wall of the 13th century BC.
  // Assumed: the height of the walls, the doorway, no roof and no inner rooms are drawn (not in the sources we read), the people.
  kition(K) {
    const T = K.THREE, ash = (w, h) => K.mat('rubble', w, h, { tile: 3.4, color: 0xf4eddc });
    for (const [x, z, w, d] of [[0, 11, 35, 1.1], [0, -11, 35, 1.1], [-17.5, 0, 1.1, 22], [17.5, -6.5, 1.1, 9], [17.5, 6.5, 1.1, 9]]) K.mesh(new T.BoxGeometry(w, 6, d), ash(Math.max(w, d), 6), x, 3, z);
    K.mesh(new T.PlaneGeometry(33.5, 21), K.mat('mud', 33, 21, { tile: 5, color: 0xe9dcc0, normal: false }), 0, .04, 0).rotation.x = -Math.PI / 2; K.shadow(0, 0, 24, .22);
    K.mesh(new T.BoxGeometry(70, 5, 2.4), K.mat('rubble', 70, 5, { tile: 4, color: 0xf0e8d8 }), 0, 2.5, -30); // the town wall behind
    // ships scratched on the outside of the south wall: thin dark lines
    const seg = [], ship = (x, y, s) => { const P = (u, v) => [x + u * s, y + v * s, 11.57]; const hull = [[-1, .5], [-.8, .12], [-.3, 0], [.4, 0], [.85, .15], [1.05, .62]]; for (let i = 0; i < hull.length - 1; i++) seg.push(...P(...hull[i]), ...P(...hull[i + 1])); seg.push(...P(0, 0), ...P(0, 1.1), ...P(-.5, .95), ...P(.5, .95), ...P(0, 1.1), ...P(.95, .5), ...P(0, 1.1), ...P(-.95, .45)); for (let i = -2; i <= 2; i++) seg.push(...P(i * .3, .05), ...P(i * .3 - .12, -.3)); };
    ship(-6, 1.5, .8); ship(-3.6, 1.9, .6); ship(-1.4, 1.4, .7);
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(seg, 3)); K.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x3a2f24 })));
    K.person({ at: [-4.4, 12.4], face: 180 }); K.person({ at: [-1.2, 13.4], face: 200, woman: true }); K.person({ at: [10, 14], walk: [[14, 14.5], [-2, 15], [-16, 14]], speed: .9 }); K.person({ at: [19.5, -.8], face: 90 }); K.person({ at: [20.3, .9], face: -70, woman: true }); K.person({ at: [24, 6], walk: [[24, 8], [22, -10]], woman: true });
    K.prop('planter_pot_clay', 19, 2.6, 1.6, 1); K.prop('jug_01', 19.2, -2.6, 1.5, .4);
    // FILM EDITION (24.12.2026): the ground of the whole town. Read word for word (ancientcyprus.com, "Kition" and "Late Bronze Age Towns and Buildings"): "Kition occupied a low
    // plateau about 600 x 1,500 m, less than 10 m above sea level"; the sacred quarter "lies against the northern city wall"; the wall of the end of the 13th to the 12th
    // century BC: "A stretch of 98 m has been uncovered", "two rows of large stones, 2.40 m thick throughout", "rectangular stone bastions"; "Outside the wall ran a street
    // 3 m wide"; "remains of five temples" (Wikipedia). Assumed: which way the long side of the plateau lies, the line of the wall away from the stretch uncovered, the other four temples'
    // sizes and places, every house and street, how closely the ground was built (only 6,000 square metres of the town have been dug).
    const L9 = 6, X0 = -270, X1 = 330, Z0 = -32, Z1 = 1468, sm9 = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const y9 = (x, z) => { const d = Math.max(X0 - x, x - X1, Z0 - z, z - Z1); return -(L9 - .1) * sm9(4, 46, d) - (d > 60 ? (d - 60) * .12 : 0); };
    hill9(K, axis9(X0 - 90, X1 + 90, X0 - 48, X0 - 47, 4, 14), axis9(Z0 - 90, Z1 + 90, Z0 - 48, Z0 + 4, 4, 16), y9, 5);
    { const seg = []; for (const [ax, az, bx, bz] of [[X0, Z0 + 2, -36, Z0 + 2], [36, Z0 + 2, X1, Z0 + 2], [X1, Z0, X1, Z1], [X1, Z1, X0, Z1], [X0, Z1, X0, Z0]]) { const len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 9), ry = Math.atan2(-(bz - az), bx - ax); for (let i = 0; i < n; i++) { const t = (i + .5) / n; seg.push([ax + (bx - ax) * t, az + (bz - az) * t, ry, len / n, i % 6 === 3 ? 1 : 0]); } }
      const wm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('rubble', 9, 5, { tile: 4, color: 0xf0e8d8 }), seg.length), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0); seg.forEach(([x, z, ry, l, b], i) => { Q.setFromAxisAngle(Y, ry); V.set(x, 2.5, z); S.set(b ? l * .8 : l + .1, b ? 5.8 : 5, b ? 6 : 2.4); M.compose(V, Q, S); wm.setMatrixAt(i, M); }); wm.frustumCulled = false; K.add(wm); }
    for (const [x, z, w, d] of [[-52, -10, 18, 12], [-56, 16, 16, 11], [44, -12, 17, 11], [48, 14, 20, 12]]) { K.mesh(new T.BoxGeometry(w, 4.4, d), ash(w, 4.4), x, 2.2, z); K.mesh(new T.BoxGeometry(w + .4, .3, d + .4), K.mat('mud', w, d, { tile: 2.6, color: 0xc2aa84 }), x, 4.55, z); }
    const fld = townField(K, { x0: X0 + 12, x1: X1 - 12, z0: Z0 + 14, z1: Z1 - 12, bx: 62, bz: 36, st: 5, streets: false, keep: (x, z, rr) => !(Math.abs(x) < 72 + rr && z < 34 + rr) && K.rnd() > .2 }); pitch9(K, 450, -L9 + .3, 300, Math.PI / 2);
    return { top: 6.4, lift: L9, cut: null, shadowR: 820, labels: [[6, 6.6, 11, 'A temple of large cut blocks, 35 by 22 m', 'note'], [-3.6, 3.2, 11.6, 'Pictures of ships scratched on the wall', 'note'],
        [0, 26, 0, 'The temples, against the northern wall', 'note', 3000], [30, 12, 700, 'The town of Kition: about 600 by 1,500 m', 'note', 3000], [X0, 14, 300, 'Massive walls round the town', 'note', 3000], [X1, 12, 1010, 'The harbour lay towards the sea', 'note', 3000], [450, 4, 236, 'For size: a football pitch, 105 by 68 m', 'note', 3000]],
      note: { film: 'the tone of the stone and of the floor, the light and the shadows.', recorded: 'the temple of large cut blocks, 35 by 22 m; the pictures of ships on its south wall; a town wall whose foundations of great stones are 2.4 m thick, uncovered for 98 m on the north; the low plateau of the town, about 600 by 1,500 m.', assumed: 'the height of the walls, the doorway, the people. No roof and no inner rooms are drawn: they are not in the sources we read. The ships are drawn after ships of the time, not copied from the wall. In the view of the whole town: which way the long side of the plateau lies, how far the wall ran on, the four smaller temples, every house and street. Only a small part of the town has been dug.' }, update() {} };
  },
  // The ship of Uluburun, about 1320 BC. Recorded: 354 copper ingots of about ten tons, most in the shape of an ox hide, stacked in rows in the middle of the ship and in its stern;
  // large Cypriot jars. Assumed: the ship itself (about 15 m long, one mast and sail), where each thing lay, the crew. It is shown afloat, before it sank.
  uluburun(K) {
    const T = K.THREE, wood = K.plain(0x7a5a3c, { rough: .9, side: T.DoubleSide }), cu = K.plain(0xb86a3c, { rough: .45, metal: .55 }), N = 22, M = 9, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1, w = 2.3 * Math.pow(Math.max(0, 1 - t * t), .55), yg = 1.1 + 1.5 * Math.pow(Math.abs(t), 2.6), yk = -.7 + .9 * Math.pow(Math.abs(t), 4); for (let j = 0; j <= M; j++) { const s = j / M * 2 - 1, a = s * Math.PI / 2; pos.push(Math.sin(a) * w, yk + (yg - yk) * (1 - Math.cos(a)), t * 7.5); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const k = i * (M + 1) + j; idx.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); }
    const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); hg.computeVertexNormals(); K.mesh(hg, wood);
    K.mesh(new T.BoxGeometry(3.6, .1, 10), K.plain(0x8a6a48, { rough: 1 }), 0, .05, 0); // the floor of the hold
    K.mesh(new T.CylinderGeometry(.11, .14, 9, 10), wood, 0, 4.5, -.6); K.mesh(new T.CylinderGeometry(.07, .07, 8.4, 8), wood, 0, 8.3, -.6).rotation.z = Math.PI / 2; K.mesh(new T.CylinderGeometry(.26, .26, 7.6, 10), K.plain(0xe6dcc4, { rough: 1 }), 0, 8.0, -.6).rotation.z = Math.PI / 2;
    for (const [x, z] of [[0, 7.4], [0, -7.4]]) K.mesh(new T.BoxGeometry(.18, 2.4, .22), wood, x, 2.6, z); for (const x of [-1.5, 1.5]) K.mesh(new T.BoxGeometry(.1, 3.4, .3), wood, x * 1.1, 1.2, 6.5).rotation.x = .5; // the posts fore and aft, the two steering oars
    const ig = new T.Shape(); [[-.3, .2], [0, .14], [.3, .2], [.22, 0], [.3, -.2], [0, -.14], [-.3, -.2], [-.22, 0]].forEach((p, i) => (i ? ig.lineTo(p[0], p[1]) : ig.moveTo(p[0], p[1]))); ig.closePath(); const igGeo = new T.ExtrudeGeometry(ig, { depth: .05, bevelEnabled: false }); igGeo.rotateX(-Math.PI / 2);
    for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 9; c2++) for (let l = 0; l < 4; l++) K.mesh(igGeo, cu, -1.2 + r * .8, .12 + l * .055, -3.6 + c2 * .56 + (l % 2) * .03); // rows of ingots amidships
    for (let c2 = 0; c2 < 4; c2++) for (let l = 0; l < 3; l++) K.mesh(igGeo, cu, -.4 + (c2 % 2) * .8, .12 + l * .055, 3.2 + Math.floor(c2 / 2) * .56); // and in the stern
    for (const [x, z] of [[-.9, 4.9], [.9, 4.9], [0, 5.6]]) K.prop('antique_ceramic_vase_01', x, z, 3.2, K.rnd() * 6, .1);
    K.person({ at: [0, -5.4], y: .1, face: 180 }); K.person({ at: [-1.2, -1.4], y: .34, face: 90 }); K.person({ at: [1.3, 1.2], y: .34, face: -80, woman: false }); K.person({ at: [.4, 6.3], y: .1, face: 170 });
    return { top: 9.5, cut: null, labels: [[0, 1.2, -1.2, '354 ingots of copper, about ten tons', 'note'], [1.2, 1.6, 5.2, 'Large jars from Cyprus', 'note'], [0, 9.6, -.6, 'The ship: about 15 m long', 'note']],
      note: { film: 'the surface of the sea and the light on it.', recorded: '354 copper ingots of about ten tons, most in the shape of an ox hide, stacked in rows in the middle of the ship and in its stern; large Cypriot jars.', assumed: 'the ship itself (about 15 m long, one mast, the sail tied up), where each thing lay, the crew. It is shown afloat, before it sank.' }, update() {} };
  },
  // The well of Mylouthkia, about 8400 BC. Recorded: a round shaft through the limestone to the water at 8 m, with holds for hands and feet.
  // Assumed: the width of the shaft (0.9 m), the low ring of upcast stones at its mouth, the people, the baskets, the plants.
  well(K) {
    const T = K.THREE, D = 8, R = .45, W = 9, L = 30, F = 9.4; // depth of the shaft, its radius, half width and length of the opened ground, depth of the opening
    // the opened ground: three walls and a floor of the cut, in the pale local rock under a band of soil
    const rock = (w, h) => K.mat('earth', w, h, { tile: 4.2, color: 0xf2ead6, rough: 1 }), soil = (w) => K.mat('soil', w, .5, { tile: 1.6, color: 0xb89c78 }); // pale local rock (drawn with the dry-earth texture, lightened) under a band of soil
    const wall = (w, x, z, ry) => { const g = new T.Group(); g.position.set(x, -.03, z); /* film edition: 3 cm under the surface: the top edge of the back wall showed as a thin line across the ground before the ground had opened */ g.rotation.y = ry; K.add(g); const a = new T.Mesh(new T.PlaneGeometry(w, F - .5), rock(w, F - .5)); a.position.y = -.5 - (F - .5) / 2; g.add(a); const b = new T.Mesh(new T.PlaneGeometry(w, .5), soil(w)); b.position.y = -.25; g.add(b); return g; };
    // the back wall (north side of the opening, facing south) is in two parts, left and right of the shaft
    wall(W - R, -(W + R) / 2, 0, 0); wall(W - R, (W + R) / 2, 0, 0); wall(L, -W, L / 2, Math.PI / 2); wall(L, W, L / 2, -Math.PI / 2); wall(2 * W, 0, L, Math.PI);
    const floor = K.mesh(new T.PlaneGeometry(2 * W, L), rock(2 * W, L), 0, -F, L / 2); floor.rotation.x = -Math.PI / 2;
    // under the shaft, between its foot and the floor of the opening, the rock goes on
    K.mesh(new T.PlaneGeometry(2 * R, F - D), rock(2 * R, F - D), 0, -D - (F - D) / 2, 0);
    // the shaft itself, cut in half by the opening: the half that remains in the rock, seen from the south
    const shaft = K.mesh(new T.CylinderGeometry(R, R, D, 28, 8, true, Math.PI / 2, Math.PI), K.mat('earth', Math.PI * R, D, { tile: 2.2, color: 0xd9cfb6, side: T.BackSide, rough: 1 }), 0, -D / 2, 0);
    shaft.userData.note = 'shaft';
    // holds for hands and feet: small notches, in two rows facing each other, every half metre
    const notch = K.plain(0x6f6656, { rough: 1 });
    for (let i = 0; i < 15; i++) { const y = -.45 - i * .5, a = (i % 2 ? .62 : -.62) + Math.PI; K.mesh(new T.BoxGeometry(.2, .1, .1), notch, Math.sin(a) * (R - .02), y, Math.cos(a) * (R - .02)).rotation.y = a; }
    // water at the bottom
    const water = K.mesh(new T.CircleGeometry(R * .98, 24, 0, Math.PI), K.plain(0x3f8fb0, { rough: .2, opacity: .88 }), 0, -D + .55, 0); water.rotation.x = -Math.PI / 2;
    K.mesh(new T.PlaneGeometry(2 * R, .55), K.plain(0x2f7a9c, { rough: .3, opacity: .8 }), 0, -D + .275, .005);
    // the mouth: a low ring of the stone that was dug out (assumed), the half behind the opening
    const ring = K.mesh(new T.TorusGeometry(R + .28, .2, 8, 22, Math.PI), K.mat('rubble', 3, .6, { tile: 1.2 }), 0, .1, 0); ring.rotation.x = -Math.PI / 2; ring.scale.z = .7;
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) / 9 * Math.PI, r = R + .3 + K.rnd() * .5; K.mesh(new T.DodecahedronGeometry(.13 + K.rnd() * .1, 0), K.mat('rubble', .5, .5, { tile: .9 }), Math.cos(a) * r, .08, Math.sin(a) * r * .9 - .1); }
    // while the ground is closed: the other half of the ring and the dark mouth of the shaft
    const ring2 = K.mesh(new T.TorusGeometry(R + .28, .2, 8, 22, Math.PI), K.mat('rubble', 3, .6, { tile: 1.2 }), 0, .1, 0); ring2.rotation.x = Math.PI / 2; ring2.scale.z = .7; ring2.userData.closedOnly = true;
    const mouth = K.mesh(new T.CircleGeometry(R, 24), K.plain(0x15120d, { rough: 1 }), 0, .04, 0); mouth.rotation.x = -Math.PI / 2; mouth.userData.closedOnly = true;
    K.shadow(0, -.4, 1.5, .3);
    // film edition: the last sentence tells of two more wells at this place: their mouths (where they lay is assumed)
    for (const [x, z] of [[11, -7], [-9, -12]]) { K.mesh(new T.TorusGeometry(R + .28, .2, 8, 22), K.mat('rubble', 3, .6, { tile: 1.2 }), x, .1, z).rotation.x = Math.PI / 2; K.mesh(new T.CircleGeometry(R, 24), K.plain(0x15120d, { rough: 1 }), x, .06, z).rotation.x = -Math.PI / 2; }
    // people at the well (assumed): two at the mouth, one carrying a basket to and fro, one sitting
    K.person({ at: [-1.1, -.9], face: 60 }); K.person({ at: [1.0, -1.3], face: -40, woman: true });
    K.person({ at: [2.5, -2], woman: true, walk: [[1.6, -1.6], [5, -7], [10, -15], [14, -24]], speed: .95 });
    K.person({ at: [-3.2, -3.4], face: 110, clip: 'Sitting', y: .0 }); K.mesh(new T.DodecahedronGeometry(.34, 0), K.mat('rubble', .8, .8, { tile: 1 }), -3.2, .18, -3.42).scale.set(1.2, .75, 1); // he sits on a stone
    K.prop('wicker_basket_01', 1.7, -.7, 1.2, .4); K.prop('wicker_basket_01', -2.6, -2.9, 1.0, 1.9);
    for (const [x, z, s] of [[-7, -6, 1.6], [6.5, -9, 1.9], [-11, -15, 2.2], [12, -5, 1.4], [-4, -17, 1.8], [16, -19, 2.1], [-15, -3, 1.7], [3, -23, 2.3]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 1.2, deep: F, cut: [-W, 0, W, L],
      labels: [[R + .9, -D / 2, .2, '8 m down to the water', 'note'], [-R - 1.1, -2.2, .2, 'Holds for hands and feet', 'note'], [R + .8, -D + .5, .2, 'Water', 'note'], [0, 1.2, 0, 'The first well: 8 m deep', 'note'], [11, 1.2, -7, 'A later well: 13 m deep', 'note'], [-9, 1.2, -12, 'The well found in 2009', 'note']],
      note: { film: 'the pale tone of the rock, the light and the shadows.', recorded: 'a round shaft through the limestone to the water at 8 m, with holds for hands and feet cut into its sides.', assumed: 'the width of the shaft (0.9 m), the ring of dug-out stone at its mouth, the people and their clothes, the baskets and the plants. The ground is shown opened so the shaft can be seen; nobody dug it open like this.' },
      update() {},
    };
  },
  // FILM EDITION (23.12.2026): a scene the film adds. Sotira, about 4500 BC. Read on 23.12.2026: A. H. S. Megaw, "Archaeology in Cyprus, 1951" (JHS 72), as cited in
  // Wikipedia "Sotira, Limassol"; Wikipedia "Prehistoric Cyprus" (Ceramic Neolithic).
  // Recorded: "a tightly packed group of house foundations of light construction. They ranged in form from circular to rectangular with rounded angles"; "the upper
  // parts of the walls were evidently of mud brick and the roofs of the rectangular houses probably flat"; hearths and post-holes; "nearly fifty houses, usually having
  // a single room that had its own hearth, benches, platforms and partitions"; "on the main free-standing, with relatively thin walls"; "bowls and jugs of the combed
  // ware", "monochrome vessels with combed decoration".
  // Assumed: every size and height, a footing of stone, flat roofs on the round houses too, the doors, where each house stands, level ground (the village lay on high
  // ground), the colour of the pots and the run of their combed lines, the people.
  sotira(K) {
    const T = K.THREE, TAU = Math.PI * 2, wood = K.plain(0x5b452f, { rough: 1 }), dark = K.plain(0x1d1610, { rough: 1 }), fade = [];
    const rr = (w, d, r) => { const s = new T.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
    const ring = (w, d, r, t) => { const s = rr(w, d, r); s.holes.push(rr(w - 2 * t, d - 2 * t, Math.max(.05, r - t))); return s; };
    const ext = (shape, depth) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); return g; };
    // one half of such a ring: sg = 1 the back (north) half, -1 the front (south) half
    const half = (w, d, r, t, sg) => { const s = new T.Shape(), x = w / 2, y = d / 2, xi = x - t, yi = y - t, ri = Math.max(.05, r - t);
      s.moveTo(-x, 0); s.lineTo(-x, sg * (y - r)); s.quadraticCurveTo(-x, sg * y, -x + r, sg * y); s.lineTo(x - r, sg * y); s.quadraticCurveTo(x, sg * y, x, sg * (y - r)); s.lineTo(x, 0);
      s.lineTo(xi, 0); s.lineTo(xi, sg * (yi - ri)); s.quadraticCurveTo(xi, sg * yi, xi - ri, sg * yi); s.lineTo(-xi + ri, sg * yi); s.quadraticCurveTo(-xi, sg * yi, -xi, sg * (yi - ri)); s.lineTo(-xi, 0); s.closePath(); return s; };
    // a house of one room, w x d metres (w = d and r = w / 2 gives a round one): thin walls on a low footing of stone, mud brick above, a flat roof of earth inside a rim, a door in a wooden frame
    function house(x, z, w, d, r, rot, open) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; K.add(g);
      const put = (geo, m, y, dx = 0, dz = 0) => { const me = new T.Mesh(geo, m); me.position.set(dx, y, dz); g.add(me); return me; };
      const t = .4, h = open ? 2.3 : 2.15 + K.rnd() * .3;
      put(ext(ring(w + .1, d + .1, r + .05, t + .05), .45), K.mat('rubble', 1, 1, { tile: 1.5 }), 0);
      if (open) { put(ext(half(w, d, r, t, 1), h - .45), K.mat('mud', 1, 1, { tile: 3.4, color: 0xeedcba }), .45); fade.push(put(ext(half(w, d, r, t, -1), h - .45), K.mat('mud', 1, 1, { tile: 3.4, color: 0xeedcba }), .45)); }
      else put(ext(ring(w, d, r, t), h - .45), K.mat('mud', 1, 1, { tile: 3.4, color: 0xeedcba }), .45);
      put(ext(rr(w - 2 * t, d - 2 * t, Math.max(.05, r - t)), .04), K.mat('mud', 1, 1, { tile: 5, color: 0xf3e6cc, normal: false }), .02);
      const roof = [put(ext(rr(w + .3, d + .3, r + .15), .2), K.mat('mud', 1, 1, { tile: 2.6, color: 0xc2aa84 }), h), put(ext(rr(w - .1, d - .1, Math.max(.05, r - .05)), .05), K.mat('mud', 1, 1, { tile: 4.4, color: 0xe2d2b0 }), h + .2), put(ext(ring(w + .3, d + .3, r + .15, .2), .16), K.mat('mud', 1, 1, { tile: 2.6, color: 0xbfa680 }), h + .2)];
      if (open) fade.push(...roof);
      const dk = open ? K.plain(0x1d1610, { rough: 1 }) : dark, wd = () => (open ? K.plain(0x5b452f, { rough: 1 }) : wood), door = [put(new T.BoxGeometry(.8, 1.45, .06), dk, .725, 0, d / 2 + .005), put(new T.BoxGeometry(.1, 1.56, .12), wd(), .78, -.45, d / 2 + .03), put(new T.BoxGeometry(.1, 1.56, .12), wd(), .78, .45, d / 2 + .03), put(new T.BoxGeometry(1.18, .12, .15), wd(), 1.57, 0, d / 2 + .04)];
      if (open) fade.push(...door);
      K.shadow(x, z, Math.max(w, d) * .75, .34);
    }
    const OX = 1.5, OZ = 4.5; house(OX, OZ, 6.4, 5, 1.3, 0, true); // the house whose roof is taken away to look inside
    for (const [x, z, w, d, r, rot] of [[-6.2, 3.2, 5.2, 4.4, 1.2, 1.2], [8.6, 2.4, 4.6, 4.6, 2.3, -.6], [-5.2, -3.4, 5.8, 4.6, 1.4, .1], [1.2, -3, 4.2, 4.2, 2.1, .5], [6.6, -4.2, 5.4, 4.2, 1.1, -.2], [-11.6, -1.6, 4.4, 4.4, 2.2, 1], [12.6, -2.6, 5, 4.2, 1.5, -1],
      [-10.4, 8.2, 5.6, 4.6, 1.3, 1.8], [-5.4, 12, 4, 4, 2, 2.6], [7, 12, 5.2, 4.4, 1.2, 3], [11.8, 7.6, 4.8, 4.2, 1.6, -1.4], [-1.6, -9.6, 5.4, 4.4, 1.2, .3], [5.6, -10.4, 4.4, 4.4, 2.2, 0], [-8.4, -9.4, 5, 4.2, 1.5, .8], [12.4, -9.2, 5.2, 4.4, 1.3, -.4]]) house(x, z, w, d, r, rot, false);
    // the rest of the village, to the "nearly fifty houses" of the record: round ones and square ones with rounded corners, close together (where each stands is assumed)
    { const placed = [[OX, OZ, 4.3], [-6.2, 3.2, 3.2], [8.6, 2.4, 2.9], [-5.2, -3.4, 3.5], [1.2, -3, 2.7], [6.6, -4.2, 3.3], [-11.6, -1.6, 2.8], [12.6, -2.6, 3.1], [-10.4, 8.2, 3.4], [-5.4, 12, 2.6], [7, 12, 3.2], [11.8, 7.6, 3], [-1.6, -9.6, 3.3], [5.6, -10.4, 2.8], [-8.4, -9.4, 3.1], [12.4, -9.2, 3.2]];
      let tries = 0; while (placed.length < 48 && tries++ < 900) { const a = K.rnd() * TAU, rad = 16 + K.rnd() * 27, x = Math.cos(a) * rad, z = Math.sin(a) * rad * .9 - 1, round = K.rnd() < .32, w = round ? 3.8 + K.rnd() * 1.4 : 4.6 + K.rnd() * 1.6, d = round ? w : 4 + K.rnd() * .9, rr = Math.max(w, d) / 2 + .5;
        if (z > 6.5 && x > -5.5 && x < 8.5) continue; if (placed.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + rr + .45)) continue; house(x, z, w, d, round ? w / 2 : 1.1 + K.rnd() * .5, K.rnd() * TAU, false); placed.push([x, z, rr]); } }
    // inside the opened house: a hearth, a bench along the back wall, a low platform, a partition, a post that carries the roof (post-holes are recorded)
    const stone = () => K.mat('rubble', .5, .5, { tile: .9 }), mudIn = (w, d) => K.mat('mud', w, d, { tile: 3, color: 0xe6d3ae });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; K.mesh(new T.DodecahedronGeometry(.11, 0), stone(), OX - .6 + Math.cos(a) * .36, .14, OZ + .3 + Math.sin(a) * .36); }
    K.mesh(new T.CircleGeometry(.28, 12), K.plain(0x2b2019, { rough: 1 }), OX - .6, .075, OZ + .3).rotation.x = -Math.PI / 2;
    K.mesh(new T.BoxGeometry(3.4, .42, .5), mudIn(3.4, .5), OX + .1, .27, OZ - 1.82); K.mesh(new T.BoxGeometry(1.5, .22, 1.2), mudIn(1.5, 1.2), OX + 1.95, .17, OZ + 1.2);
    K.mesh(new T.BoxGeometry(.14, 1.1, 1.5), mudIn(1.5, 1.1), OX + 1.15, .61, OZ - .82); K.mesh(new T.CylinderGeometry(.08, .09, 2.24, 8), wood, OX + .35, 1.18, OZ - .1);
    // pots of the combed ware: one colour, the lines drawn through the wet surface with a comb (the colour and the run of the lines are assumed)
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; { const c = cv.getContext('2d'); c.fillStyle = '#a4502e'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#e6d2a8'; c.lineWidth = 2.2;
      for (const y0 of [30, 64, 98]) for (let k = 0; k < 4; k++) { c.beginPath(); for (let x = 0; x <= 256; x += 4) { const y = y0 + k * 5 - 7 + Math.sin(x / 256 * TAU * 4) * 6; if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); } }
    const combed = new T.CanvasTexture(cv); combed.colorSpace = T.SRGBColorSpace; combed.wrapS = T.RepeatWrapping;
    const potM = () => K.formed(new T.MeshStandardMaterial({ map: combed, roughness: .78, metalness: 0, side: T.DoubleSide }));
    const lathe = (pts) => new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), 22), bowl = lathe([[0, 0], [.09, 0], [.16, .05], [.195, .11], [.2, .15]]), jug = lathe([[0, 0], [.07, 0], [.135, .08], [.15, .18], [.115, .27], [.062, .31], [.056, .37], [.072, .4]]);
    for (const [g, x, z, s] of [[jug, .5, 7.75, 1], [bowl, .95, 8.25, 1], [jug, 1.5, 7.9, 1.15], [bowl, 1.95, 8.35, .85], [bowl, .2, 8.6, 1.1], [jug, 2.35, 7.7, .9], [bowl, OX + 2.0, OZ + 1.0, .9], [jug, OX + 2.3, OZ + 1.45, .8]]) { const m = K.mesh(g, potM(), x, x > 3 ? .28 : .01, z); m.scale.setScalar(s); m.rotation.y = K.rnd() * TAU; }
    // people (assumed): a potter sitting on a stone before the door with her pots, two in the opened house, two talking in a lane, two walking between the houses
    K.person({ at: [-.55, 8.05], face: 115, clip: 'Sitting', woman: true }); K.mesh(new T.DodecahedronGeometry(.32, 0), stone(), -.55, .17, 8.03).scale.set(1.2, .72, 1);
    K.person({ at: [OX - 1.55, OZ + .55], face: 100, clip: 'Sitting' }); K.mesh(new T.DodecahedronGeometry(.3, 0), stone(), OX - 1.55, .2, OZ + .53).scale.set(1.2, .7, 1); K.person({ at: [OX + 1.5, OZ - .3], face: -70, woman: true });
    K.person({ at: [-4.6, 7.4], face: 75 }); K.person({ at: [-3.7, 7.75], face: -110, woman: true });
    K.person({ at: [-2.4, .5], walk: [[-2.4, .5], [3.8, .3], [9.6, -.9], [13.4, 2.2]], speed: .95 }); K.person({ at: [-8.6, -6.2], walk: [[-8.6, -6.2], [-9.2, .8], [-9.4, 4.6]], woman: true, speed: .85 });
    K.prop('wicker_basket_01', -5.2, 8.2, 1, .8); K.prop('wicker_basket_01', 3.4, .9, 1.1, 2.2);
    for (const [x, z, s] of [[-24, -10, 2], [22, -15, 1.8], [-22, 15, 2.1], [24, 12, 1.7], [-3, -24, 2], [9, 24, 1.9], [-15, 23, 2.2], [27, -2, 1.6]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 3, cut: null, shadowR: 62,
      labels: [[1.3, .2, 9.7, 'Bowls and jugs with combed patterns', 'note'], [9.4, 3.6, .6, 'From round to square with rounded corners', 'note', 400], [OX - .4, 3.5, OZ - 3, 'One room: hearth, bench, platform, partition', 'note', 400]],
      note: { film: 'the tone of the mud, the light and the shadows.', recorded: 'houses close together and mostly free-standing, from round to rectangular with rounded corners, thin walls with mud brick above, probably flat roofs on the rectangular ones; one room with hearth, benches, platforms and partitions; post-holes; bowls and jugs with combed patterns in one colour.', assumed: 'every size and height, the footing of stone, flat roofs on the round houses too, the doors, where each house stands (48 are drawn; the record says nearly fifty), level ground (the village lay on high ground), the colour of the pots and the run of their combed lines, the people. The roof and the front wall of one house are taken away to show its room.' },
      update(dt, form, step, cut) { const k = 1 - Math.min(1, Math.max(0, cut * 1.25)); for (const o of fade) { o.material.opacity = k; o.visible = k > .01; o.userData.noShadow = cut > .02 ? 1 : 0; o.castShadow = cut <= .02; } },
    };
  },
  // FILM EDITION (23.12.2026): a scene the film adds. The sanctuary of Agia Irini, 650 to 500 BC. Read on 23.12.2026: Wikipedia "Agia Eirini, Kyrenia" (after the
  // Swedish Cyprus Expedition). Recorded: "an open temenos of irregular shape surrounded by a peribolos wall of red earth"; "a new, rectangular pillar was erected as the
  // new altar"; "In the later temenos the cult object was an oval stone"; "Two buildings were erected in the south and seem to have been used as enclosures for sacred
  // trees"; "2000 figures"; "arranged around the altar in semicircles. The smallest ones were placed nearest the altar and the larger statutes in the back"; "the
  // biggest one is life-sized"; priests, warriors, ordinary people, chariots with horses, bulls, minotaurs.
  // Assumed: the size and outline of the enclosure, the height of its wall, the size of the altar, where the stone lay, to which side the half circles opened, the place
  // of each figure, the kind of tree, the people. The figures are plain turned shapes in one tone; bulls, chariots and minotaurs are not drawn.
  irini(K) {
    const T = K.THREE, TAU = Math.PI * 2, AX = 0, AZ = 3, red = (w, h) => K.mat('mud', w, h, { tile: 3, color: 0xe2a27e });
    // the wall of red earth round the sanctuary: an uneven oval, open towards the south-east
    const R = (a) => 1 + .07 * Math.sin(3 * a + .6) + .05 * Math.cos(5 * a), P = (a) => [Math.cos(a) * 14 * R(a), -1.5 + Math.sin(a) * 12 * R(a)], N = 64;
    for (let i = 0; i < N; i++) { if (i === 7 || i === 8) continue; const a = P(i / N * TAU), b = P((i + 1) / N * TAU), L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = 1.05 + K.rnd() * .14;
      const m = K.mesh(new T.BoxGeometry(L + .12, h, .6), red(L, h), (a[0] + b[0]) / 2, h / 2, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); }
    // the altar: a rectangular pillar, and beside it the oval stone that was the object of worship
    K.mesh(new T.BoxGeometry(.7, 1.15, .7), K.mat('rubble', .7, 1.15, { tile: 1.3, color: 0xf0e7d4 }), AX, .575, AZ); K.mesh(new T.BoxGeometry(1.1, .14, 1.1), K.mat('rubble', 1.1, 1.1, { tile: 1.3, color: 0xe6dcc6 }), AX, .07, AZ);
    const ov = K.mesh(new T.SphereGeometry(.3, 18, 12), K.plain(0x57534d, { rough: .6 }), AX + 1.1, .2, AZ + .25); ov.scale.set(1.25, .7, .9); K.shadow(AX + .3, AZ, 1.3, .3);
    // two enclosures in the south part, each for a tree
    const leaf = K.plain(0x5f7045, { rough: 1 }), bark = K.plain(0x5a4632, { rough: 1 });
    for (const sx of [-1, 1]) { const cx = sx * 9.2, cz = 5.6;
      for (const [w, d, dx, dz] of [[4.2, .4, 0, -1.7], [4.2, .4, 0, 1.7], [.4, 3, -1.9, 0], [.4, 3, 1.9, 0]]) { if (dz === -1.7 && false) continue; K.mesh(new T.BoxGeometry(w, .9, d), red(Math.max(w, d), .9), cx + dx, .45, cz + dz); }
      const tk = K.mesh(new T.CylinderGeometry(.1, .2, 1.5, 7), bark, cx, .75, cz); tk.rotation.z = sx * .08; for (const [dx, dy, dz, r] of [[0, 2.05, 0, .72], [.62, 1.85, .2, .55], [-.55, 1.9, -.3, .58], [.15, 2.5, -.25, .5], [-.2, 2.35, .45, .5], [.5, 2.3, -.5, .42], [-.6, 2.25, .3, .4]]) { const c = K.mesh(new T.IcosahedronGeometry(r, 1), K.plain([0x6d7a55, 0x62704c, 0x77845e][Math.floor(K.rnd() * 3)], { rough: 1 }), cx + dx, dy, cz + dz); c.scale.y = .72; c.rotation.set(K.rnd() * 3, K.rnd() * 3, 0); }
      K.shadow(cx, cz, 2.6, .3); }
    // the figures of clay: half circles round the altar on its north side, the smallest nearest, the life-size ones at the back. A figure is a turned shape (many of the
    // real ones have bodies thrown on the wheel); its head, arms and weapons are not drawn.
    const prof = [[.17, 0], [.125, .1], [.1, .46], [.135, .66], [.06, .73], [.085, .79], [.1, .86], [.075, .94], [0, .985]].map((p) => new T.Vector2(p[0], p[1]));
    const spots = (f) => { const out = []; let r = 1.25; while (r < 9.6) { const k = (r - 1.25) / 8.35, h = .13 + 1.6 * k * k, w = h * .3 + .05, n = Math.floor(Math.PI * .9 * r / (w * 1.18 * f)); for (let i = 0; i < n; i++) out.push([r, Math.PI * (.05 + .9 * (i + .5) / n), h]); r += w * 1.3 * f; } return out; };
    let sp = spots(1); for (let f = 1.05; sp.length > 2000; f += .05) sp = spots(f);
    const fig = new T.InstancedMesh(new T.LatheGeometry(prof, 10), K.formed(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9, metalness: 0 })), sp.length), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), C = new T.Color();
    sp.forEach(([r, a, h], i) => { const rr = r + (K.rnd() - .5) * .08, aa = a + (K.rnd() - .5) * .02, hh = h * (.85 + K.rnd() * .3); V.set(AX + Math.cos(aa) * rr, 0, AZ - Math.sin(aa) * rr); S.set(hh * (.9 + K.rnd() * .25), hh, hh * (.9 + K.rnd() * .25)); Q.setFromAxisAngle(new T.Vector3(0, 1, 0), K.rnd() * TAU); M.compose(V, Q, S); fig.setMatrixAt(i, M); const t = .84 + K.rnd() * .3; C.setRGB(.46 * t, .155 * t, .055 * t); fig.setColorAt(i, C); });
    fig.frustumCulled = false; K.add(fig);
    // people (assumed): one stands at the altar, two come in with a small figure to set down
    K.person({ at: [AX - .9, AZ + 1.2], face: 160 }); K.person({ at: [6, 8], walk: [[9.5, 4.6], [4.2, 5.4], [1.8, 4.6]], speed: .7, woman: true }); K.person({ at: [7, 8.6], walk: [[10.4, 5.2], [5.1, 6.1], [2.6, 5.4]], speed: .7, wait: .6 });
    for (const [x, z, s] of [[-22, -12, 2], [21, -14, 1.8], [-20, 14, 2.1], [23, 11, 1.7], [-3, -24, 2], [8, 22, 1.9]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 4.4, cut: null,
      labels: [[AX + .4, 1.9, AZ, 'The altar, a pillar, and the sacred oval stone', 'note'], [-4.5, 2.6, -5.6, 'About 2,000 figures of clay, the smallest nearest the altar', 'note'], [11.5, 1.8, -6.5, 'A wall of red earth round the open sanctuary', 'note'], [9.2, 3.5, 5.6, 'Enclosures for sacred trees', 'note']],
      note: { film: 'the light and the shadows.', recorded: 'an open sanctuary of irregular shape inside a wall of red earth; a rectangular pillar as altar and an oval stone as the object of worship; two enclosures in the south, read as holding sacred trees; about 2,000 clay figures round the altar in half circles, the smallest nearest and the largest, life-size, at the back.', assumed: 'the size and outline of the enclosure and the height of its wall, the size of the altar and where the stone lay, to which side the half circles opened, the place of each figure (' + sp.length.toLocaleString('en-GB') + ' are drawn), the kind of tree, the people. The figures are drawn as plain turned shapes in one tone: their heads, arms and weapons, and the bulls, chariots and minotaurs among them, are not drawn.' },
      update() {},
    };
  },

  // FILM EDITION (23.12.2026): a scene the film adds. The fort of Nitovikla, 1725 to 1450 BC. Read on 23.12.2026: Wikipedia "Nitovikla" (after the Swedish Cyprus
  // Expedition, 1929). Recorded: "a square shape with towers in three of the corners and flanking the entrance"; "Cyclopean masonry"; "an internal courtyard with a
  // water cistern"; "built on a hill that overlooked the plateau".
  // Assumed: its size, the thickness and height of walls and towers, which corner had no tower, which side the gate was on, the gate itself, the form of the cistern,
  // level ground, the people.
  nitovikla(K) {
    const T = K.THREE, A = 19, WT = 2.4, WH = 5, TW = 7, TH = 7.4, st = (w, h) => K.mat('rubble', w, h, { tile: 6.4, color: 0xf2ebdc });
    const box = (w, h, d, x, z) => { const m = K.mesh(new T.BoxGeometry(w, h, d), st(Math.max(w, d), h), x, h / 2, z); /* a breastwork along the top (assumed) */ const bw = (ww, dd, dx, dz) => K.mesh(new T.BoxGeometry(ww, .9, dd), st(Math.max(ww, dd), .9), x + dx, h + .45, z + dz); if (h > 6) { bw(w, .5, 0, -d / 2 + .25); bw(w, .5, 0, d / 2 - .25); bw(.5, d - 1, -w / 2 + .25, 0); bw(.5, d - 1, w / 2 - .25, 0); } else if (w > d) bw(w, .5, 0, (z < 0 ? -1 : 1) * (d / 2 - .25)); else bw(.5, d, (x < 0 ? -1 : 1) * (w / 2 - .25), 0); return m; };
    box(2 * A, WH, WT, 0, -A); box(WT, WH, 2 * A, -A, 0); box(WT, WH, 2 * A, A, 0); // north, west and east walls
    for (const sx of [-1, 1]) box(A - 4.6, WH, WT, sx * (A + 4.6) / 2, A); // the south wall, left and right of the gate
    for (const [x, z] of [[-A, -A], [A, -A], [-A, A]]) { box(TW, TH, TW, x, z); K.shadow(x, z, 6, .3); } // towers at three corners
    for (const sx of [-1, 1]) box(4.4, TH, 5.2, sx * 3.7, A + .6); // the two towers beside the entrance
    K.mesh(new T.BoxGeometry(3, .7, WT), st(3, .7), 0, 3.55, A); // the stone over the gateway
    const wood = K.plain(0x5b452f, { rough: 1 }); for (const sx of [-1, 1]) { const d = K.mesh(new T.BoxGeometry(1.45, 3.1, .12), wood, sx * 1.45, 1.55, A + 1.5); d.rotation.y = sx * 1.15; }
    // the cistern in the court: a round mouth lined with stone, water below
    K.mesh(new T.TorusGeometry(1.9, .3, 8, 26), K.mat('rubble', 6, .8, { tile: 1.4 }), 5, .16, -4).rotation.x = Math.PI / 2; K.mesh(new T.CircleGeometry(1.75, 26), K.plain(0x2b4a55, { rough: .25 }), 5, .1, -4).rotation.x = -Math.PI / 2;
    K.shadow(0, 0, 30, .16);
    // people (assumed): two on the wall, two at the cistern, one leading a donkey in at the gate
    K.person({ at: [-8, -A], y: WH, face: 0, walk: [[-12, -A], [10, -A]], speed: .6 }); K.person({ at: [A, 6], y: WH, face: 90 });
    K.person({ at: [3.2, -2.4], face: 60 }); K.person({ at: [7.2, -5.2], face: -120, woman: true });
    K.person({ at: [0, 30], walk: [[.5, 34], [.4, 22], [-2, 10]], speed: .8 }); K.animal('donkey', { at: [1, 31], h: 1.3, walk: [[1.5, 35.2], [1.4, 23.2], [-1, 11.2]], speed: .8 });
    for (const [x, z, s] of [[-34, -16, 2], [33, -20, 1.8], [-30, 24, 2.1], [34, 18, 1.7], [-6, -36, 2], [14, 38, 1.9], [-22, 36, 2.2]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 8, cut: null,
      labels: [[-A, TH + 1.2, -A, 'Towers at three corners and beside the gate', 'note'], [8, WH + 1, -A, 'Walls of huge rough blocks', 'note'], [5, 1.4, -4, 'A cistern in the court', 'note']],
      note: { film: 'the tone of the stone, the light and the shadows.', recorded: 'a square fort with towers at three of its corners and on both sides of the entrance, built of very large rough blocks, with an inner court and a cistern, on a hill above the plateau; in use from about 1725 to 1450 BC.', assumed: 'its size (38 m), the thickness and height of the walls and towers, which corner had no tower and on which side the gate was, the breastwork along the top, the wooden gate, the form of the cistern, level ground (the fort stood on a hill), the people.' },
      update() {},
    };
  },
  // FILM EDITION (23.12.2026): a scene the film adds. Shillourokambos, about 7500 BC. Read on 23.12.2026: Wikipedia "Shillourokambos" (the grave after Vigne and
  // others 2004). Recorded: "skeletons, of both a human and a cat, laid close together"; the cat eight months old; the grave 9,500 years old; in the middle and late
  // phases "circular stone houses"; "The site contains wells and cattle enclosures as well".
  // Assumed: how far the cat lay from the person (the page says only "close together"), the size and form of both pits, the houses' sizes, heights and flat roofs, the
  // form of the enclosure (posts and rails) and of the well's mouth, where each thing stands, the people. Nobody is shown in the grave: the two pits only.
  shillourokambos(K) {
    const T = K.THREE, TAU = Math.PI * 2, stone = () => K.mat('rubble', 1, 1, { tile: 1.5 }), wood = K.plain(0x5b452f, { rough: 1 }), dark = K.plain(0x1d1610, { rough: 1 });
    function house(x, z, d, da) { const r = d / 2, h = 1.9 + r * .1; arcWall(K, r, .45, 0, h, 0, TAU, stone(), x, z); K.mesh(new T.CylinderGeometry(r + .1, r + .06, .22, 28), K.mat('mud', d, d, { tile: 3.6, color: 0xd6c4a0 }), x, h + .11, z);
      K.mesh(new T.TorusGeometry(r + .03, .09, 6, 28), K.mat('mud', d * 3, .6, { tile: 2.6, color: 0xbfa680 }), x, h + .2, z).rotation.x = Math.PI / 2;
      const dr = K.mesh(new T.BoxGeometry(.75, 1.3, .5), dark, x + Math.sin(da) * (r - .2), .65, z + Math.cos(da) * (r - .2)); dr.rotation.y = da; K.shadow(x, z, r * 1.45, .34); }
    for (const [x, z, d, da] of [[-9, -6, 5.6, .6], [-2.5, -9.5, 4.4, .2], [4.5, -8, 6.2, -.3], [-12, 2, 4.8, 1.3], [10.5, -2.5, 4.6, -1], [-5.5, -2.5, 3.8, .9]]) house(x, z, d, da);
    // the grave: the pit of a person and, close beside it, the small pit of the cat. The dug-out earth lies in a low bank round each
    const pit = (x, z, a, b, rot) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; K.add(g); const f = new T.Mesh(new T.CircleGeometry(1, 28), K.plain(0x2c2118, { rough: 1 })); f.rotation.x = -Math.PI / 2; f.scale.set(a, b, 1); f.position.y = .035; g.add(f);
      const rim = new T.Mesh(new T.TorusGeometry(1, .09, 5, 30), K.mat('mud', 4, .6, { tile: 2, color: 0xd9c4a0 })); rim.rotation.x = Math.PI / 2; rim.scale.set(a + .12, b + .12, .28); rim.position.y = .02; g.add(rim); };
    pit(2.2, 4.2, .85, .5, .35); pit(3.25, 3.25, .3, .2, .35); K.shadow(2.5, 3.9, 1.6, .22);
    // a well: its round mouth, ringed with the stone that was dug out
    K.mesh(new T.TorusGeometry(.75, .2, 8, 22), K.mat('rubble', 3, .6, { tile: 1.2 }), -4.5, .1, 6.5).rotation.x = Math.PI / 2; K.mesh(new T.CircleGeometry(.6, 22), K.plain(0x15120d, { rough: 1 }), -4.5, .06, 6.5).rotation.x = -Math.PI / 2;
    // an enclosure for cattle: posts and two rails (its form is assumed), open on one side
    const EX = 13, EZ = 8.5, ER = 6.5; for (let i = 0; i < 44; i++) { const a = .35 + i / 44 * (TAU - .7); K.mesh(new T.CylinderGeometry(.055, .07, 1.25, 6), wood, EX + Math.cos(a) * ER, .62, EZ + Math.sin(a) * ER); }
    for (const y of [.45, .95]) { const r = K.mesh(new T.TorusGeometry(ER, .035, 5, 80, TAU - .7), wood, EX, y, EZ); r.rotation.x = Math.PI / 2; r.rotation.z = -.35; }
    // people (assumed): three stand at the grave, one draws water, one walks to the enclosure
    K.person({ at: [.4, 5.4], face: 60 }); K.person({ at: [1.5, 6.3], face: 25, woman: true }); K.person({ at: [4.4, 5.3], face: -55 });
    K.person({ at: [-5.5, 7.1], face: 130, woman: true }); K.person({ at: [-1, -4], walk: [[-1, -4], [5, 1], [8.6, 5.2]], speed: .8 });
    K.prop('wicker_basket_01', -3.7, 7.3, 1.1, .5);
    for (const [x, z, s] of [[-24, -12, 2], [22, -15, 1.8], [-22, 14, 2.1], [26, 2, 1.7], [-4, -22, 2], [6, 22, 1.9], [-14, 21, 2.2]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 3, cut: null,
      labels: [[2.6, 2.3, 2.6, 'The grave of a person; close beside it, a cat of eight months', 'note'], [4.5, 3.4, -8, 'Round houses of stone', 'note'], [EX, 1.9, EZ, 'An enclosure for cattle', 'note'], [-4.5, .9, 6.5, 'A well', 'note']],
      note: { film: 'the tone of stone and mud, the light and the shadows.', recorded: 'a person and a cat of eight months buried close together, about 9,500 years ago; round houses of stone in these centuries; wells and enclosures for cattle.', assumed: 'how far the cat lay from the person, the size and form of both pits, the size, height and flat roofs of the houses, the form of the enclosure and of the well\'s mouth, where each thing stands, the people. Nobody is shown in the grave: the two pits only.' },
      update() {},
    };
  },

  // FILM EDITION (23.12.2026): a scene the film adds. The great house of Alassa (Paliotaverna, Building II), 1200s BC. Read on 23.12.2026: Wikipedia "Alassa".
  // Recorded: "Building II is a large 'Π'-shaped building with an area of 1410m²"; "a square with distinct wings arranged around a large central courtyard"; "the central
  // courtyard with a portico on the inner eastern wall"; "Constructed using ashlar masonry"; "two ashlar blocks found served as column bases while one was robbed, and
  // two others remain missing" (five in all); "at least 16 large storage pithoi" in the north wing; "the two-storey structure".
  // Assumed: 37.5 m a side (the square of 1,410 m2), which side of the court was open, the depth of the wings, all heights, windows and doors, the flat roofs, wooden
  // posts on the five bases and the roof they carry, the size of the jars and how they stood, the people. The roof and upper floor of the north wing are taken away.
  alassa(K) {
    const T = K.THREE, A = 18.75, DP = 9.5, H = 6.6, wood = K.plain(0x5b452f, { rough: 1 }), fade = [];
    // cut stone: pale blocks in level courses half a metre high, each with a smooth margin round a rougher face (drafted margins are recorded; block sizes are not)
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; { const c = cv.getContext('2d'); c.fillStyle = '#b6a98c'; c.fillRect(0, 0, 512, 256); for (let r = 0; r < 6; r++) { let x = -((r * 67) % 90); while (x < 512) { const w = 72 + ((r * 31 + x * 7) % 78), t = 196 + ((r * 53 + x * 3) % 22); c.fillStyle = 'rgb(' + (t + 16) + ',' + (t + 5) + ',' + (t - 22) + ')'; c.fillRect(x + 1, r * 42.67 + 1, w - 2, 40.67); c.fillStyle = 'rgba(120,104,78,.16)'; c.fillRect(x + 5, r * 42.67 + 5, w - 10, 32.67); x += w; } } }
    const ashT = new T.CanvasTexture(cv); ashT.colorSpace = T.SRGBColorSpace; ashT.wrapS = ashT.wrapT = T.RepeatWrapping;
    const ash = (w, h) => { const m = ashT.clone(); m.repeat.set(w / 6.4, h / 3.2); m.needsUpdate = true; return K.formed(new T.MeshStandardMaterial({ map: m, roughness: .9, metalness: 0 })); };
    // a wing: four walls 0.9 m thick, a flat roof inside a rim; open = its roof can be taken away
    function wing(x, z, w, d, open) {
      const g = new T.Group(); g.position.set(x, 0, z); K.add(g); const put = (geo, m, y, dx = 0, dz = 0) => { const me = new T.Mesh(geo, m); me.position.set(dx, y, dz); g.add(me); return me; }, t = .9;
      put(new T.BoxGeometry(w, H, t), ash(w, H), H / 2, 0, -d / 2 + t / 2); const court = put(new T.BoxGeometry(w, H, t), ash(w, H), H / 2, 0, d / 2 - t / 2); if (open) { fade.push(court); put(new T.BoxGeometry(w, .5, t), ash(w, .5), .25, 0, d / 2 - t / 2); } put(new T.BoxGeometry(t, H, d - 2 * t), ash(d, H), H / 2, -w / 2 + t / 2, 0); put(new T.BoxGeometry(t, H, d - 2 * t), ash(d, H), H / 2, w / 2 - t / 2, 0);
      put(new T.BoxGeometry(w - 2 * t, .06, d - 2 * t), K.mat('mud', w, d, { tile: 5, color: 0xf3e6cc, normal: false }), .03);
      const roof = [put(new T.BoxGeometry(w + .4, .3, d + .4), K.mat('mud', w, d, { tile: 2.6, color: 0xc2aa84 }), H + .15), put(new T.BoxGeometry(w - .2, .06, d - .2), K.mat('mud', w, d, { tile: 4.4, color: 0xe2d2b0 }), H + .32)];
      for (const s of [-1, 1]) { roof.push(put(new T.BoxGeometry(w + .4, .18, .3), K.mat('mud', w, .3, { tile: 2.6, color: 0xbfa680 }), H + .39, 0, s * (d / 2 + .05)), put(new T.BoxGeometry(.3, .18, d - .2), K.mat('mud', d, .3, { tile: 2.6, color: 0xbfa680 }), H + .39, s * (w / 2 + .05), 0)); }
      if (open) fade.push(...roof); K.shadow(x, z, Math.max(w, d) * .62, .3);
    }
    wing(0, -A + DP / 2, 2 * A, DP, true); wing(0, A - DP / 2, 2 * A, DP, false); wing(A - DP / 2, 0, DP, 2 * A - 2 * DP, false); // north (opened), south, east
    // doors from the court into the wings (assumed): dark openings with stone lintels
    const dark = K.plain(0x1d1610, { rough: 1 }); for (const [x, z, ry] of [[-4, A - DP - .02, 0], [5, A - DP - .02, 0], [A - DP - .02, 3, Math.PI / 2]]) { const d = K.mesh(new T.BoxGeometry(1.3, 2.3, .08), dark, x, 1.15, z); d.rotation.y = ry; const l = K.mesh(new T.BoxGeometry(1.9, .32, .3), ash(1.9, .32), x, 2.46, z); l.rotation.y = ry; }
    // the portico on the east side of the court: five posts on their bases of cut stone, a lean-to roof
    const PX = A - DP - 2.6; for (let i = 0; i < 5; i++) { const z = -7 + i * 3.5; K.mesh(new T.BoxGeometry(.8, .35, .8), ash(.8, .35), PX, .175, z); K.mesh(new T.CylinderGeometry(.16, .19, 3.1, 10), wood, PX, 1.9, z); }
    K.mesh(new T.BoxGeometry(.24, .24, 15.4), wood, PX, 3.55, 0); const lean = K.mesh(new T.BoxGeometry(3.2, .16, 15.8), K.mat('mud', 3.2, 15.8, { tile: 2.6, color: 0xc9b48e }), PX + 1.35, 3.86, 0); lean.rotation.z = .1;
    // the storage jars of the north wing: sixteen, in two rows (how they stood is assumed)
    const jar = new T.LatheGeometry([[0, 0], [.2, 0], [.46, .3], [.6, .75], [.58, 1.15], [.42, 1.45], [.3, 1.55], [.33, 1.66], [.38, 1.7]].map((p) => new T.Vector2(p[0], p[1])), 18), jm = () => K.formed(new T.MeshStandardMaterial({ color: 0xa9724a, roughness: .85, metalness: 0, side: T.DoubleSide }));
    for (let i = 0; i < 16; i++) { const j = K.mesh(jar, jm(), -13 + Math.floor(i / 2) * 2.3, .05, -A + DP / 2 + (i % 2 ? 1.9 : -1.9)); j.scale.setScalar(.92 + K.rnd() * .16); K.shadow(j.position.x, j.position.z, .8, .3); }
    // people (assumed)
    K.person({ at: [-9, -A + DP / 2], face: 90 }); K.person({ at: [2, -A + DP / 2 + .4], face: -80, woman: true }); K.person({ at: [-3, 2], walk: [[-12, 4], [-2, 1], [6, -3]], speed: .8 }); K.person({ at: [PX - 1.5, 4], face: -90 }); K.person({ at: [PX - 2.3, 4.6], face: 80, woman: true });
    K.animal('donkey', { at: [-22, 6], h: 1.3, walk: [[-30, 8], [-14, 5], [-6, 2.5]], speed: .7 }); K.person({ at: [-23, 6.6], walk: [[-31, 8.7], [-15, 5.7], [-7, 3.2]], speed: .7 });
    for (const [x, z, s] of [[-36, -20, 2], [34, -24, 1.8], [-34, 26, 2.1], [36, 20, 1.7], [-8, -36, 2], [12, 36, 1.9]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 7.4, cut: null,
      labels: [[-6, 3.2, -A + DP / 2, 'Sixteen large storage jars in the north wing', 'note'], [PX, 5.4, 5, 'A portico on five bases of cut stone', 'note'], [-2, H + 2, A - DP / 2, 'Walls of cut stone, two storeys high', 'note']],
      note: { film: 'the tone of stone and mud, the light and the shadows.', recorded: 'a building of 1,410 m2 in the shape of the letter Π: wings round a large court, a portico on the east side of the court with five bases of cut stone (two found), walls of cut stone, two storeys, at least sixteen large storage jars in the north wing.', assumed: 'its side of 37.5 m, which side of the court was open, the depth of the wings, all heights, the doors, the flat roofs, the wooden posts and roof of the portico, the size of the jars and how they stood, the size of the blocks, the people. The roof, the upper floor and the court wall of the north wing are taken away to show the jars; windows are not drawn.' },
      update(dt, form, step, cut) { const k = 1 - Math.min(1, Math.max(0, cut * 1.25)); for (const o of fade) { o.material.opacity = k; o.visible = k > .01; o.userData.noShadow = cut > .02 ? 1 : 0; o.castShadow = cut <= .02; } },
    };
  },
  // FILM EDITION (23.12.2026): a scene the film adds. The harbour town by the salt lake (Hala Sultan Tekke), 1200s BC. Read on 23.12.2026: Wikipedia "Hala Sultan Tekke
  // (archaeological site)". Recorded: "laid out in a grid pattern with roads as wide as 4 metres"; city quarters; "a large building ... with a courtyard"; "An extensive
  // industry in copper production and coppersmithing"; "the production of purple-dyed textiles"; a well; the lagoon "acting as a protected harbor"; about 600 by 450 m;
  // "violently destroyed by fire c. 1150 BC".
  // Assumed: the plan, size and height of every house and yard, the flat roofs, the furnace, the vats and drying lines, where the shore ran, the people. One corner of one
  // quarter is drawn.
  halasultan(K) {
    const T = K.THREE, wood = K.plain(0x5b452f, { rough: 1 }), cu = K.plain(0xb86a3c, { rough: .45, metal: .55 }), mudW = (w, h) => K.mat('mud', w, h, { tile: 3.4, color: 0xeedcba });
    let pv9 = 0; const pave = (w, d, x, z) => { K.mesh(new T.PlaneGeometry(w, d), K.mat('earth', w, d, { tile: 4, color: 0xd9cdb4, normal: false }), x, .03 + (pv9++) * .006, z).rotation.x = -Math.PI / 2; };
    for (const x of [-13, 5]) pave(4, 62, x, 2); for (const z of [-7, 11]) pave(62, 4, -4, z); // the grid of streets, four metres wide
    const yard = (w, d, x, z) => K.mesh(new T.BoxGeometry(w, 1.7, d), mudW(Math.max(w, d), 1.7), x, .85, z);
    const X = [-22, -4, 14], Z = [-16, 2, 20], kinds = [['house', 'house', 'court'], ['house', 'well', 'copper'], ['house', 'house', 'dye']];
    let fire = null;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const cx = X[i], cz = Z[j], k = kinds[j][i];
      if (k === 'court') { boxHouse(K, cx, cz - 4.6, 13.6, 4.6, 3.5, { door: -2 }); boxHouse(K, cx - 4.5, cz + 2.2, 4.6, 9, 3.3, { rot: Math.PI / 2, door: 1 }); boxHouse(K, cx + 4.5, cz + 2.2, 4.6, 9, 3.3, { rot: -Math.PI / 2, door: -1 }); yard(1.6, .4, cx - 1.6, cz + 6.6); yard(1.6, .4, cx + 1.6, cz + 6.6); continue; }
      boxHouse(K, cx, cz - 4.2, 13.4, 5.2, 3.1 + K.rnd() * .5, { door: (K.rnd() - .5) * 7 });
      if (k === 'house') { boxHouse(K, cx - 3.9, cz + 3, 5.4, 7.4, 2.9 + K.rnd() * .4, { rot: Math.PI / 2, door: (K.rnd() - .5) * 3 }); yard(.4, 8, cx + 6.6, cz + 2.8); yard(7.4, .4, cx + 3, cz + 6.6); }
      else { yard(.4, 8, cx - 6.6, cz + 2.8); yard(.4, 8, cx + 6.6, cz + 2.8); yard(4.6, .4, cx - 4.4, cz + 6.6); yard(4.6, .4, cx + 4.4, cz + 6.6); }
      if (k === 'well') { K.mesh(new T.TorusGeometry(.8, .22, 8, 22), K.mat('rubble', 3, .6, { tile: 1.2 }), cx + 1, .12, cz + 3).rotation.x = Math.PI / 2; K.mesh(new T.CircleGeometry(.62, 22), K.plain(0x15120d, { rough: 1 }), cx + 1, .07, cz + 3).rotation.x = -Math.PI / 2; K.person({ at: [cx + 2.2, cz + 3.6], face: -110, woman: true }); K.prop('jug_01', cx + .2, cz + 4.2, 1.4, 1); }
      if (k === 'copper') { // a coppersmith's yard: a small clay furnace with its fire, ingots stacked, two smiths
        K.mesh(new T.CylinderGeometry(.42, .55, .9, 16), K.mat('mud', 2, .9, { tile: 1.6, color: 0xd9a680 }), cx - 1.5, .45, cz + 2.6); fire = K.mesh(new T.CircleGeometry(.3, 14), new T.MeshBasicMaterial({ color: 0xff8a30 }), cx - 1.5, .91, cz + 2.6); fire.rotation.x = -Math.PI / 2;
        const ig = new T.Shape(); [[-.3, .2], [0, .14], [.3, .2], [.22, 0], [.3, -.2], [0, -.14], [-.3, -.2], [-.22, 0]].forEach((p, n) => (n ? ig.lineTo(p[0], p[1]) : ig.moveTo(p[0], p[1]))); ig.closePath(); const igGeo = new T.ExtrudeGeometry(ig, { depth: .05, bevelEnabled: false }); igGeo.rotateX(-Math.PI / 2);
        for (let n = 0; n < 7; n++) K.mesh(igGeo, cu, cx + 1.6 + (n % 2) * .04, .03 + n * .055, cz + 3.6); for (let n = 0; n < 4; n++) K.mesh(igGeo, cu, cx + 2.7, .03 + n * .055, cz + 2.5).rotation.y = .5;
        K.person({ at: [cx - 2.5, cz + 3.2], face: 60 }); K.person({ at: [cx - .6, cz + 1.8], face: 200 }); }
      if (k === 'dye') { // a dyers' yard: four vats, and cloth hung to dry on lines (purple-dyed cloth is recorded; vats and lines are assumed)
        for (const [dx, dz] of [[-3.6, 1.2], [-1.8, 1.2], [-3.6, 3.2], [-1.8, 3.2]]) { K.mesh(new T.CylinderGeometry(.62, .55, .6, 18), K.mat('rubble', 3.6, .6, { tile: 1.2 }), cx + dx, .3, cz + dz); K.mesh(new T.CircleGeometry(.5, 18), K.plain(0x4a1d4f, { rough: .25 }), cx + dx, .56, cz + dz).rotation.x = -Math.PI / 2; }
        for (const dz of [1.4, 3.4]) { for (const dx of [.8, 5.6]) K.mesh(new T.CylinderGeometry(.05, .06, 2, 6), wood, cx + dx, 1, cz + dz); K.mesh(new T.CylinderGeometry(.015, .015, 4.8, 4), wood, cx + 3.2, 1.95, cz + dz).rotation.z = Math.PI / 2;
          for (let n = 0; n < 3; n++) { const c = K.mesh(new T.PlaneGeometry(1.3, 1.5), K.plain([0x6b2a6e, 0x853a80, 0x5a2360, 0x9a4d8e][(n + (dz > 2 ? 1 : 0)) % 4], { rough: .95, side: T.DoubleSide }), cx + 1.7 + n * 1.5, 1.18, cz + dz); c.rotation.y = .04 * (n - 1); } }
        K.person({ at: [cx - 2.7, cz + 4.6], face: 170, woman: true }); K.person({ at: [cx + 3.2, cz + 4.6], face: 180 }); }
    }
    // the whole town round this quarter, at the extent of the survey of 1971: about 600 m from east to west and 450 m from north to south, streets at right angles (the size of the blocks and every house in them are assumed)
    pitch9(K, 372, .25, 0, Math.PI / 2);
    const fld = townField(K, { x0: -300, x1: 300, z0: -225, z1: 225, bx: 44, bz: 30, st: 4, keep: (x, z, r) => !(x > -38 - r && x < 30 + r && z > -32 - r && z < 36 + r) });
    K.person({ at: [5, -20], walk: [[5, -24], [5, -7], [18, -7]], speed: .9 }); K.person({ at: [-13, 20], walk: [[-13, 26], [-13, 11], [-26, 11]], woman: true, speed: .85 }); K.person({ at: [-4, 11], walk: [[-20, 11], [3, 11]], speed: .8 });
    K.animal('donkey', { at: [8, 11], h: 1.3, walk: [[7, 11], [22, 11]], speed: .75 }); K.person({ at: [9, 11.8], walk: [[8, 11.8], [23, 11.8]], speed: .75 });
    for (const [x, z, s] of [[-40, -30, 2], [-42, 10, 1.8], [-38, 34, 2.1], [0, -40, 1.7], [10, 40, 2]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 6.4, cut: null, shadowR: 345,
      labels: [[0, 18, -205, 'The whole town: at least 24 hectares, about 11,000 people', 'note', 1400], [-4, 4.6, -7, 'Streets four metres wide, at right angles', 'note'], [14, 5.2, -16, 'A large house round a court', 'note'], [14, 2.4, 4.6, 'Copper is smelted and worked', 'note'], [17.2, 3, 22.4, 'Cloth dyed purple', 'note'], [372, 5, -70, 'For size: a football pitch, 105 by 68 m', 'note', 1500]],
      note: { film: 'the tone of mud and stone, the light and the shadows.', recorded: 'a town of about 600 by 450 m, laid out as a grid with roads up to 4 m wide; a large building with a courtyard; copper smelted and worked on a large scale; cloth dyed purple; a well; the lagoon as a sheltered harbour; the fire of about 1150 BC.', assumed: 'the size of the blocks between the streets, the plan, size and height of every house and yard, the flat roofs, the furnace, the vats and the drying lines, the people. The town is drawn at the extent the survey of 1971 gives, about 600 by 450 m; one quarter is drawn in detail and the rest as plain houses. The lagoon, its harbour, is not drawn in the close view.' },
      update() { if (fire) fire.material.color.setHSL(.07, 1, .55 + Math.sin(performance.now() / 130) * .06); },
    };
  },
  // FILM EDITION (23.12.2026): a scene the film adds. The stone of Sargon II at Kition, about 707 BC. Read on 23.12.2026: Wikipedia "Sargon Stele". Recorded: basalt,
  // "2.09 metres" high, "68 cm" wide; "erected around 707 BC"; found in 1845 "to the west of the old harbour of Kition"; "Cuneiform inscriptions on one of the sides";
  // now in Berlin. Assumed: its thickness, its rounded top, the base, where exactly it stood, the houses behind it, the people. The carving on its front and the
  // signs of the writing are not drawn.
  stele(K) {
    const T = K.THREE, sh = new T.Shape(); sh.moveTo(-.34, 0); sh.lineTo(.34, 0); sh.lineTo(.34, 1.75); sh.absarc(0, 1.75, .34, 0, Math.PI, false); sh.lineTo(-.34, 0);
    const geo = new T.ExtrudeGeometry(sh, { depth: .32, bevelEnabled: false, curveSegments: 16 }); geo.translate(0, 0, -.16);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; { const c = cv.getContext('2d'); c.fillStyle = '#3d3f42'; c.fillRect(0, 0, 256, 64); c.fillStyle = 'rgba(190,192,190,.5)'; for (let x = 3; x < 256; x += 6) for (let y = 4; y < 60; y += 5) if ((x * 7 + y * 13) % 5) c.fillRect(x, y, 2, 3); }
    const wr = new T.CanvasTexture(cv); wr.colorSpace = T.SRGBColorSpace; wr.wrapS = wr.wrapT = T.RepeatWrapping; wr.repeat.set(2, 3);
    K.mesh(geo, [K.plain(0x3d3f42, { rough: .62 }), K.formed(new T.MeshStandardMaterial({ map: wr, roughness: .62, metalness: 0 }))], 0, .3, 0);
    K.mesh(new T.BoxGeometry(1.2, .3, .8), K.mat('rubble', 1.2, .5, { tile: 1.3, color: 0xe6dcc6 }), 0, .15, 0); K.shadow(0, .1, 1.3, .36);
    boxHouse(K, -9, -13, 9, 5.5, 3.4, { door: 2 }); boxHouse(K, 2.5, -15, 7, 5, 3.2, { door: -1.5 }); boxHouse(K, 11.5, -12, 6, 6.4, 3.5, { rot: -.3, door: 1 });
    K.person({ at: [1.5, 2.1], face: 215 }); K.person({ at: [2.5, 2.8], face: 222, woman: true }); K.person({ at: [3.3, 1.7], face: 240 }); K.person({ at: [8, 5], walk: [[11, 8], [6.5, 4.6], [4.4, 3.2]], speed: .7 });
    for (const [x, z, s] of [[-18, 6, 2], [17, 9, 1.8], [-14, -24, 2.1], [20, -22, 1.7]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 3.6, cut: null,
      labels: [[.2, 3, 0, 'The stone of Sargon II: basalt, 2.09 m high', 'note'], [1.1, 1.3, 0, 'Writing in wedges on its side', 'note']],
      note: { film: 'the light and the shadows.', recorded: 'a stele of basalt, 2.09 m high and 68 cm wide, set up about 707 BC at Kition and found in 1845 west of the old harbour, with cuneiform writing on its side; now in Berlin.', assumed: 'its thickness and rounded top, the base, where exactly it stood, the houses behind it, the people. The carving on its front and the signs of the writing are not drawn.' },
      update() {},
    };
  },

  // FILM EDITION (23.12.2026): a scene the film adds. The round building on the hill of Ayios Georgios, Nicosia, 2800 to 2500 BC. Source: the memory's own (Cyprus Mail
  // 2015 with the excavator D. Pilides): "a circular building on the east bank of the river Pedieos"; "obsidian, tools and stone grinders that are earlier".
  // Assumed: everything about the building but its round plan (size, a footing of stone, mud above, a flat roof, the door), the hearth, the people. The river is not drawn.
  hillhouse(K) {
    const T = K.THREE, TAU = Math.PI * 2, stone = () => K.mat('rubble', .6, .6, { tile: 1 }); roundHouse(K, 0, 0, 6.6, .5, .95);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; K.mesh(new T.DodecahedronGeometry(.11, 0), stone(), -4.2 + Math.cos(a) * .36, .1, 3 + Math.sin(a) * .36); } K.mesh(new T.CircleGeometry(.28, 12), K.plain(0x2b2019, { rough: 1 }), -4.2, .05, 3).rotation.x = -Math.PI / 2;
    // a grinding stone: a flat slab, worn hollow, and the stone that is rubbed over it
    const q = K.mesh(new T.BoxGeometry(.7, .14, .4), stone(), 3.6, .07, 3.4); q.rotation.y = .4; K.mesh(new T.DodecahedronGeometry(.1, 0), stone(), 3.55, .19, 3.38).scale.set(1.5, .6, 1);
    K.person({ at: [3.2, 4], face: 150, clip: 'Sitting', woman: true }); K.mesh(new T.DodecahedronGeometry(.3, 0), stone(), 3.2, .17, 3.98).scale.set(1.2, .7, 1);
    K.person({ at: [-3.4, 3.6], face: -60 }); K.person({ at: [-5.2, 2.6], face: 70, woman: true }); K.person({ at: [8, -3], walk: [[14, -8], [6, -2], [2.4, 2.6]], speed: .8 });
    K.prop('wicker_basket_01', 4.4, 3.1, 1.1, .6); K.prop('jug_01', 2.2, 2.6, 1.3, 1.2);
    for (const [x, z, s] of [[-16, -8, 2], [15, -11, 1.8], [-14, 12, 2.1], [17, 9, 1.7], [-2, -18, 2], [5, 17, 1.9], [-21, 2, 2.2]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 3.2, cut: null,
      labels: [[0, 3.5, 0, 'A round building: the oldest found at Nicosia', 'note'], [3.6, .9, 3.4, 'Grinding stones, older still', 'note']],
      note: { film: 'the tone of stone and mud, the light and the shadows.', recorded: 'a round building on the east bank of the Pedieos; obsidian, tools and grinding stones from the same hill that are older.', assumed: 'everything about the building but its round plan: its size, the footing of stone with mud above, the flat roof, the door; the hearth, the people, the jar and the basket. The river below the hill is not drawn.' },
      update() {},
    };
  },

  // FILM EDITION (23.12.2026): a scene the film adds. A village of the west coast (Lemba and Kissonerga), 3800 to 2500 BC. Read on 23.12.2026: Wikipedia "Kissonerga":
  // "clusters of round houses ... built of stone and mud and with no defensive walls"; Wikipedia "Lempa, Cyprus": "cruciform female figurines, carved in stone", "made
  // from picrolite". Assumed: the size and number of the houses, their flat roofs, where they stand, the size and colour of the figures, the people.
  westcoast(K) {
    const T = K.THREE, stone = () => K.mat('rubble', .6, .6, { tile: 1 });
    for (const [x, z, d, da] of [[-8, -5, 7.4, .7], [-1, -9, 5, .2], [5.5, -6, 6.2, -.4], [-11, 3.5, 5.2, 1.2], [-4.6, 1.2, 4.2, 1], [11.5, 1, 5.6, -1.1], [4, 6.5, 8.6, -.2], [-6.5, 9.5, 5, 1.9], [13.5, 9, 4.6, -1.6]]) roundHouse(K, x, z, d, da, 1);
    // the carver: sits on a stone before the largest house; the cross-shaped figures lie on a flat stone beside him (plain crosses: their true forms are not drawn)
    const CX = 1.6, CZ = 12.2; K.person({ at: [CX, CZ], face: 12, clip: 'Sitting' }); K.mesh(new T.DodecahedronGeometry(.3, 0), stone(), CX, .17, CZ - .02).scale.set(1.2, .7, 1);
    const slab = K.mesh(new T.BoxGeometry(.9, .1, .6), K.plain(0xd8ccb2, { rough: 1 }), CX + .2, .05, CZ + 1.05); slab.rotation.y = .12; const pic = K.plain(0x86b39a, { rough: .5 });
    for (const [dx, dz, s, r] of [[-.22, -.1, 1, .2], [.02, .08, 1.3, -.3], [.24, -.08, .8, .9], [-.05, -.17, .7, 1.4], [.28, .14, 1.1, .1]]) { const g = new T.Group(); g.position.set(CX + .2 + dx, .11, CZ + 1.05 + dz); g.rotation.y = .12 + r; g.scale.setScalar(s * 1.3); K.add(g); const a = new T.Mesh(new T.BoxGeometry(.028, .014, .11), pic), b = new T.Mesh(new T.BoxGeometry(.075, .014, .026), pic); b.position.z = -.012; g.add(a, b); }
    K.person({ at: [CX + 2.6, CZ - 1.4], face: -150, woman: true }); K.person({ at: [-2, 4], walk: [[-2, 4], [1, -3], [9, -1.5]], speed: .85 }); K.person({ at: [-9.5, -.6], face: 40, woman: true }); K.person({ at: [-8.4, -1.2], face: -130 });
    K.prop('wicker_basket_01', -9.2, .3, 1, .8); K.prop('jug_01', 6.8, 10.4, 1.3, 2);
    for (const [x, z, s] of [[-24, -10, 2], [23, -14, 1.8], [-22, 16, 2.1], [25, 13, 1.7], [-3, -24, 2], [9, 25, 1.9], [-15, 24, 2.2]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    // FILM EDITION (24.12.2026): the whole village of Lemba. Read (ancientcyprus.com, "Lemba-Lakkous", word for word): "The site covers about 3 ha on an old sea terrace
    // ..., facing west towards the sea"; "Two ravines cut into the calcarenite of the marine terraces ... bound it to the north and south"; "Round houses in Area II
    // grouped round open yards"; its round buildings "faced south and south-east"; "Building 2 was the largest, about 8.5 m across"; one season uncovered "Nine
    // circular stone-based buildings" in "500 square metres"; about 3500 to 2400 BC. Assumed: the outline and height of the terrace, the depth of the ravines, how
    // many houses stood at one time (no page gives a number), where each stands.
    const H9 = 9, sm9 = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const y9 = (x, z) => { let h = -8.88 * sm9(-104, -138, x); const rv = (c) => { const d = Math.abs(z - c - Math.sin(x / 38) * 5); return -7.4 * (1 - sm9(3, 17, d)) * (1 - sm9(120, 190, x)); }; h = Math.min(h, h + rv(-96), h + rv(98)); const R = Math.hypot(x, z); return R > 205 ? Math.max(-14, h - (R - 205) * .24) : Math.max(-8.88, h); };
    { const g = new T.PlaneGeometry(560, 560, 150, 150); g.rotateX(-Math.PI / 2); const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, y9(pos.getX(i), pos.getZ(i)) - .03); g.computeVertexNormals(); K.mesh(tint9(g), ground9(K, 560, 560), 0, 0, 0); }
    const units = []; for (let gz = -66; gz <= 68; gz += 24) for (let gx = -92; gx <= 108; gx += 25) { const cx = gx + (K.rnd() - .5) * 9, cz = gz + (K.rnd() - .5) * 8; if (Math.hypot(cx, cz) < 34 || K.rnd() < .12) continue; const n = 2 + Math.floor(K.rnd() * 4), a0 = K.rnd() * 6.28;
      for (let i = 0; i < n; i++) { const d = i ? 3.6 + K.rnd() * 3 : 5.6 + K.rnd() * 2.9, an = a0 + i * 6.283 / n, x = cx + Math.cos(an) * (3.4 + d / 2), z = cz + Math.sin(an) * (3.4 + d / 2); if (Math.hypot(x, z) < 22 + d || y9(x, z) < -.4 || units.some((u) => Math.hypot(u[0] - x, u[1] - z) < (u[2] + d) / 2 + .8)) continue; units.push([x, z, d, .4 + (K.rnd() - .5) * .9]); } }
    roundField(K, units, y9); pitch9(K, 166, .3, 4, Math.PI / 2);
    return {
      top: 3.4, lift: H9, cut: null, shadowR: 190,
      labels: [[4, 3.9, 6.5, 'Round houses of stone and mud, with no wall round the village', 'note', 500], [CX + 1.5, .5, CZ + 1.3, 'Figures in the shape of a cross, carved from picrolite', 'note'],
        [-30, 9, -52, 'Lemba: about 3 hectares on an old sea terrace', 'note', 900], [30, -3, -98, 'A ravine on either side', 'note', 900], [166, 4, -62, 'For size: a football pitch, 105 by 68 m', 'note', 900]],
      note: { film: 'the tone of stone and mud, the light and the shadows.', recorded: 'at Lemba a village of about 3 hectares on an old sea terrace facing west, between two ravines, lived in from about 3500 to 2400 BC; round houses of stone and mud, the largest about 8.5 m across, in groups round open yards, their doors to the south and south-east; no wall round it; small cross-shaped figures carved from the stone picrolite.', assumed: 'how many houses stood at one time (no page read gives a number; ' + (units.length + 9) + ' are drawn), where each stands, their flat roofs, the outline of the terrace and the depth of the ravines, the size and colour of the figures (drawn as plain crosses), the people.' },
      update() {},
    };
  },

  // FILM EDITION (23.12.2026): a scene the film adds. The rock shelter of Aetokremnos, about 10,000 BC. Read on 23.12.2026: Wikipedia "Aetokremnos". Recorded: "situated
  // on a steep cliff site around 40 m above the Mediterranean Sea"; "Around 40 m2 have been excavated"; "hearth remains are found in the layer containing the bone
  // beds"; "over 370 individuals" of the small hippo, "at least 3" small elephants; "an unusually high frequency (30%) of burned bones"; "around 1,000 flints";
  // "much of the site had eroded into the Mediterranean". Assumed: the form and size of the rock and its overhang, where hearths and bones lay, the people. The
  // cliff below and the sea are not drawn.
  aetokremnos(K) {
    const T = K.THREE, TAU = Math.PI * 2, rk = () => K.plain([0xc9bb9c, 0xbfb092, 0xd0c3a6][Math.floor(K.rnd() * 3)], { rough: 1 }), stone = () => K.mat('rubble', .6, .6, { tile: 1 }); // (plain rock: the photograph of cracked ground made it look built of stones)
    rock(K, 0, 1.5, -5, 10.5, 3.6, 3.4, 1.3, rk(20, 7)); rock(K, -8.4, 1.2, -2.4, 3.6, 3, 4, 4.1, rk(8, 6)); rock(K, 8.2, 1.3, -2.6, 3.4, 3.2, 3.8, 7.7, rk(8, 6)); // the back of the shelter and its two sides
    rock(K, .2, 4.5, -3, 10.8, 1.25, 4.6, 2.9, rk(20, 9)); // the overhang
    rock(K, -12.5, .6, 2.5, 1.6, 1.1, 1.3, 5.5, rk(3, 2)); rock(K, 12, .5, 3.4, 1.3, .9, 1.5, 9.2, rk(3, 2)); K.shadow(0, -2, 11, .3);
    for (const [hx, hz] of [[-2, -.4], [2.4, -.9]]) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; K.mesh(new T.DodecahedronGeometry(.11, 0), stone(), hx + Math.cos(a) * .38, .1, hz + Math.sin(a) * .38); } K.mesh(new T.CircleGeometry(.3, 12), K.plain(0x2b2019, { rough: 1 }), hx, .05, hz).rotation.x = -Math.PI / 2; }
    // the bed of bones: drawn as a spread of pale pieces (no animal is drawn); three in ten are burnt dark
    const nb = 150, bones = new T.InstancedMesh(new T.CapsuleGeometry(.03, .2, 2, 6), K.formed(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8, metalness: 0 })), nb), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), C = new T.Color();
    for (let i = 0; i < nb; i++) { const a = K.rnd() * TAU, r = Math.sqrt(K.rnd()); V.set(.4 + Math.cos(a) * r * 3.6, .04 + K.rnd() * .05, 1 + Math.sin(a) * r * 1.3); E.set(Math.PI / 2 + (K.rnd() - .5) * .3, 0, K.rnd() * TAU); Q.setFromEuler(E); const k = .7 + K.rnd() * 1.3; S.set(k, k, k); M.compose(V, Q, S); bones.setMatrixAt(i, M); if (K.rnd() < .3) C.setRGB(.05, .045, .04); else C.setRGB(.8, .74, .58); bones.setColorAt(i, C); }
    bones.frustumCulled = false; K.add(bones);
    K.person({ at: [-2.9, .1], face: 80, clip: 'Sitting' }); K.mesh(new T.DodecahedronGeometry(.28, 0), stone(), -2.9, .16, .08).scale.set(1.2, .7, 1); K.person({ at: [-1.3, -1.3], face: -140, clip: 'Sitting', woman: true }); K.mesh(new T.DodecahedronGeometry(.28, 0), stone(), -1.3, .16, -1.32).scale.set(1.2, .7, 1);
    K.person({ at: [3.4, -.3], face: -100 }); K.person({ at: [6, 5], walk: [[9, 9], [5, 4], [3.2, 1.4]], speed: .7, woman: true });
    for (const [x, z, s] of [[-18, 8, 2], [17, 10, 1.8], [-20, -12, 2.1], [21, -10, 1.7], [-6, 18, 1.6], [8, 20, 1.9]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 6, cut: null,
      labels: [[-2, 1.5, -.4, 'Hearths', 'note'], [1.6, .7, 2.2, 'The bones of small hippos, three in ten of them burnt', 'note'], [0, 6.2, -3, 'A rock shelter on the cliff, about 40 m above the sea', 'note']],
      note: { film: 'the pale tone of the rock, the light and the shadows.', recorded: 'a rock shelter on a steep cliff about 40 m above the sea; hearths in the layer of the bones; the bones of more than 370 small hippos and at least 3 small elephants, three in ten of them burnt; about 1,000 flints; some 40 m2 dug; much of the place has fallen into the sea.', assumed: 'the form and size of the rock and of its overhang, where the hearths and the bones lay, the people. The cliff below and the sea are not drawn; the bones are drawn as plain pale pieces and the flints are too small to show.' },
      update() {},
    };
  },
  // FILM EDITION (23.12.2026): a scene the film adds. The camp of Asprokremnos, 8800 to 8600 BC. Read on 23.12.2026: Sci-News 9.12.2013 and University of Toronto news
  // 6.12.2013 (both quoting the excavators). Recorded: "a large semi-subterranean building"; "a simple dish-shaped pit structure furnished with a single post-hole that
  // could have supported only a comparatively light roof"; "a substantial cache of river stones and ground stone tools placed on the floor and used for the processing
  // of ochre"; "a complete female statuette ... found in a collection of igneous stone objects that also included two flat stone tools, one with extensive red ochre
  // residue"; the making of chipped stone tools.
  // Assumed: the size and depth of the pit, the post and the poles of its roof (the covering is not drawn), where the stones lay, the size of the figure (drawn as a
  // plain shape), the people.
  asprokremnos(K) {
    const T = K.THREE, TAU = Math.PI * 2, R = 3, wood = K.plain(0x6a5238, { rough: 1 }), stone = (c) => K.plain(c || [0x8d8676, 0x9a9282, 0x7c766a][Math.floor(K.rnd() * 3)], { rough: .85 });
    // the dish-shaped pit: a floor 60 cm down, its sides rising gently to the ground
    K.mesh(new T.LatheGeometry([[0, -.6], [2, -.6], [2.6, -.36], [R + .25, .01]].map((p) => new T.Vector2(p[0], p[1])), 40), K.mat('mud', 12, 3, { tile: 4, color: 0xdcc7a2, side: T.DoubleSide, normal: false }), 0, 0, 0);
    const plate = new T.Shape(); plate.moveTo(-3.7, -3.7); plate.lineTo(3.7, -3.7); plate.lineTo(3.7, 3.7); plate.lineTo(-3.7, 3.7); plate.closePath(); const hole = new T.Path(); hole.absarc(0, 0, R + .2, 0, TAU, true); plate.holes.push(hole);
    K.mesh(new T.ShapeGeometry(plate, 40), K.mat('grass', 1, 1, { tile: 7.3, color: new T.Color(1.03, .97, .83), normal: false }), 0, .015, 0).rotation.x = -Math.PI / 2;
    // the one post, and the poles of a light roof leaning on it (its covering is not drawn, so that the floor can be seen)
    K.mesh(new T.CylinderGeometry(.07, .09, 2.9, 8), wood, 0, .85, 0);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, L = Math.hypot(R + .3, 2.2), m = K.mesh(new T.CylinderGeometry(.03, .04, L, 6), wood, Math.cos(a) * (R + .3) / 2, 1.15, Math.sin(a) * (R + .3) / 2); m.rotation.y = -a; m.rotation.z = Math.atan2(R + .3, 2.2); }
    // on the floor: river stones and grinding stones for the red ochre, and the small figure beside two flat stones, one of them stained red
    for (let i = 0; i < 16; i++) { const a = K.rnd() * TAU, r = .5 + K.rnd() * 1.3, m = K.mesh(new T.DodecahedronGeometry(.09 + K.rnd() * .07, 1), stone(), -.5 + Math.cos(a) * r * .7, -.53, -.4 + Math.sin(a) * r * .6); m.scale.y = .6; }
    const FX = 1.05, FZ = .75; K.mesh(new T.CylinderGeometry(.17, .18, .05, 14), stone(0x8a8376), FX - .22, -.57, FZ); const redS = K.mesh(new T.CylinderGeometry(.16, .17, .05, 14), stone(0x8a8376), FX + .2, -.57, FZ + .06); K.mesh(new T.CircleGeometry(.12, 14), K.plain(0xa5361f, { rough: 1 }), FX + .2, -.54, FZ + .06).rotation.x = -Math.PI / 2;
    const fig = K.mesh(new T.CapsuleGeometry(.034, .11, 3, 8), stone(0xd2ccbc), FX, -.555, FZ - .3); fig.rotation.z = Math.PI / 2; fig.rotation.y = .4; K.mesh(new T.SphereGeometry(.032, 8, 6), stone(0xd2ccbc), FX + .095, -.555, FZ - .34);
    for (let i = 0; i < 5; i++) K.mesh(new T.DodecahedronGeometry(.04 + K.rnd() * .03, 0), K.plain(0xa5361f, { rough: 1 }), -1.3 + K.rnd() * .5, -.56, .9 + K.rnd() * .4);
    K.person({ at: [-1.3, .4], y: -.6, face: 120, clip: 'Sitting', woman: true }); K.mesh(new T.DodecahedronGeometry(.26, 0), stone(), -1.3, -.45, .38).scale.set(1.2, .7, 1);
    // outside: two sit and chip stone tools, flakes round them; one brings stones up from the river
    K.person({ at: [5.6, 2.6], face: -70, clip: 'Sitting' }); K.mesh(new T.DodecahedronGeometry(.28, 0), stone(), 5.6, .16, 2.58).scale.set(1.2, .7, 1); K.person({ at: [4.4, 4.2], face: 20, clip: 'Sitting' }); K.mesh(new T.DodecahedronGeometry(.28, 0), stone(), 4.4, .16, 4.18).scale.set(1.2, .7, 1);
    for (let i = 0; i < 40; i++) { const m = K.mesh(new T.TetrahedronGeometry(.035 + K.rnd() * .03, 0), stone(0x6e6a62), 4.9 + (K.rnd() - .5) * 2.2, .03, 3.5 + (K.rnd() - .5) * 2); m.rotation.set(K.rnd() * 3, K.rnd() * 3, 0); }
    K.person({ at: [-8, 6], walk: [[-14, 10], [-7, 5], [-4.2, 2.2]], speed: .75 }); K.person({ at: [-5.4, -3.4], face: 50, woman: true });
    K.prop('wicker_basket_01', -4.6, 2.9, 1.1, .5); K.shadow(0, 0, 4.4, .22);
    for (const [x, z, s] of [[-18, -9, 2], [17, -12, 1.8], [-16, 13, 2.1], [19, 10, 1.7], [-3, -19, 2], [6, 19, 1.9]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 2.6, cut: [-3.6, -3.6, 3.6, 3.6],
      labels: [[0, 2.5, 0, 'A shallow pit with one post for a light roof', 'note'], [FX + .9, -.2, FZ + .2, 'A small stone figure beside two flat stones, one stained red', 'note'], [5, .9, 3.4, 'Stone tools are chipped here', 'note']],
      note: { film: 'the light and the shadows.', recorded: 'a large building sunk partly into the ground: a dish-shaped pit with one post-hole for a light roof; river stones and grinding stones for red ochre on its floor; a whole stone figure of a woman among stones of the same kind, beside two flat stone tools, one stained with red ochre; the chipping of stone tools.', assumed: 'the size and depth of the pit, the post and the poles of the roof (its covering is not drawn), where the stones lay, the size of the figure (drawn as a plain shape), the people.' },
      update() {},
    };
  },

  // FILM EDITION (23.12.2026): a scene the film adds. Pyla-Kokkinokremos, about 1200 BC. Read on 23.12.2026: Wikipedia "Pyla-Kokkinokremos". Recorded: "the outer
  // perimeter 'casemate' wall is assumed to have encircled the entire hill top plateau"; "the entire plateau of around seven hectares was densely occupied"; "a
  // lifespan of less than fifty years"; "several hidden hoards of precious metals" never fetched; "the planned and organized abandonment of the settlement".
  // Assumed: the size and height of the rooms, their flat roofs and doors, the hiding place of a hoard. The whole plateau is drawn (owner, 23.12.2026: a picture must show the size
  // the text gives), after its people have left.
  pyla(K) {
    const T = K.THREE, TAU = Math.PI * 2, A = 170, B = 130; // the plateau: about seven hectares (pi x 170 x 130 m); its oval outline is assumed
    // the ring: rooms side by side all round the edge, their backs joined into the wall of the place; one opening (assumed)
    const n = 170, rooms = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('mud', 5, 3, { tile: 3.4, color: 0xeedcba }), n), tops = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('mud', 5, 5, { tile: 2.6, color: 0xd6c4a0 }), n), back = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('rubble', 5, 3.4, { tile: 3, color: 0xf0e7d4 }), n);
    const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0); let k = 0;
    for (let i = 0; i < n; i++) { if (i < 2) continue; const a = i / n * TAU, x = Math.cos(a) * A, z = Math.sin(a) * B, tx = -Math.sin(a) * A, tz = Math.cos(a) * B, tl = Math.hypot(tx, tz), nx = tz / tl, nz = -tx / tl, h = 2.9 + K.rnd() * .4; Q.setFromAxisAngle(Y, Math.atan2(-tz, tx));
      V.set(x - nx * 2.7, h / 2, z - nz * 2.7); S.set(5.3, h, 5); M.compose(V, Q, S); rooms.setMatrixAt(k, M); V.set(x - nx * 2.7, h + .11, z - nz * 2.7); S.set(5.5, .22, 5.2); M.compose(V, Q, S); tops.setMatrixAt(k, M); V.set(x + nx * .2, 1.75, z + nz * .2); S.set(5.7, 3.5, 1); M.compose(V, Q, S); back.setMatrixAt(k, M); k++; }
    for (const m of [rooms, tops, back]) { m.count = k; m.frustumCulled = false; K.add(m); }
    // inside: the plateau was "densely occupied": plain houses over the whole of it (how they stood is not recorded)
    pitch9(K, 232, .25, 0, Math.PI / 2);
    const fld = townField(K, { x0: -160, x1: 160, z0: -120, z1: 120, bx: 36, bz: 26, st: 5, streets: false, keep: (x, z, r) => (x / (A - 14 - r)) ** 2 + (z / (B - 14 - r)) ** 2 < 1 && !(Math.abs(x) < 14 + r && Math.abs(z - 2) < 12 + r) });
    // a hoard hidden under a floor slab before the leaving (that hoards were hidden and never fetched is recorded; this hiding place is assumed)
    boxHouse(K, -6, -4, 9, 5.2, 3, { door: 2 }); boxHouse(K, 7, 6, 7, 5.2, 3.1, { rot: Math.PI, door: -1 });
    K.mesh(new T.CircleGeometry(.42, 16), K.plain(0x241c14, { rough: 1 }), 3.4, .04, 1.2).rotation.x = -Math.PI / 2; K.mesh(new T.LatheGeometry([[0, 0], [.12, 0], [.2, .1], [.2, .22], [.13, .3], [.1, .34]].map((p) => new T.Vector2(p[0], p[1])), 14), K.plain(0xa9724a, { rough: .85, side: T.DoubleSide }), 3.4, -.12, 1.2);
    const slab = K.mesh(new T.BoxGeometry(1, .09, .8), K.mat('rubble', 1, .8, { tile: 1.6, color: 0xe6dcc6 }), 4.5, .05, 1.5); slab.rotation.y = .4;
    K.quiet(true); // "They never came back": the place stands empty
    return {
      top: 4.2, cut: null, shadowR: 215,
      labels: [[0, 9, -B, 'A ring of rooms round the whole plateau: their backs make its wall', 'note', 1100], [0, 9, 20, 'About seven hectares, closely built', 'note', 1100], [3.8, .9, 1.4, 'Hoards of metal were hidden, and never fetched', 'note'], [232, 5, -68, 'For size: a football pitch, 105 by 68 m', 'note', 1500]],
      note: { film: 'the tone of mud and stone, the light and the shadows.', recorded: 'a wall of rooms set side by side, taken to have run round the whole plateau of about seven hectares, which was densely built over; a life of less than fifty years; hoards of precious metal hidden and never fetched; a leaving that looks planned.', assumed: 'the oval outline of the plateau, the size and height of the rooms, the one opening in the ring, every house inside and where it stood, the flat roofs, the hiding place of the hoard. The place is drawn after its people have left; the hill itself is not drawn.' },
      update() {},
    };
  },

  // FILM EDITION (23.12.2026): a scene the film adds. The bowl of Vounous, about 2000 BC, at its true size. Read on 23.12.2026: Cyprus Mail 27.7.2025 ("The Vounous
  // bowl: a Bronze Age mystery in miniature") and the Vigla Archaeological Project's page at Reed College ("The Vounous Bowl"). Recorded: "just 37cm wide and 8cm deep";
  // "in the shape of an enclosed room with a doorway", "a mysterious rectangular doorway"; "18 human figures" (the other page: "nineteen human figures and four
  // cattle"); "Most of the figures are huddled into two inward-facing groups"; "seated individuals with crossed arms"; "The largest figure sits on four-legged chair
  // with a distinctive back made up of three large pillars"; "a kneeling figure in front of the shrine"; "four miniature cows in fenced pens"; "Several figures are
  // also tending to the cattle"; "one figure affixed to the outer edge of the bowl, peering into the scene inside".
  // Assumed: where each figure, the chair, the shrine and the pens stand inside the bowl, the form of the shrine and of the doorway, every figure's shape (plain
  // turned shapes), the stone it stands on. It lay in a tomb; here it stands in the light.
  vounous(K) {
    const T = K.THREE, TAU = Math.PI * 2, clay = () => K.plain(0x9a4a2d, { rough: .5 }), D0 = .3; // the doorway: a gap of D0 radians in the wall, towards the south
    K.mesh(new T.BoxGeometry(1.3, .12, 1), K.mat('rubble', 1.3, 1, { tile: .9, color: 0xe6dcc6 }), 0, .06, 0); K.shadow(0, 0, .5, .4);
    const Y = .12, wall = new T.LatheGeometry([[.0, 0], [.15, 0], [.186, .08], [.178, .082], [.146, .012], [0, .012]].map((p) => new T.Vector2(p[0], p[1])), 56, Math.PI / 2 + D0 / 2, TAU - D0);
    const cm = () => K.plain(0x9a4a2d, { rough: .5, side: T.DoubleSide }); K.mesh(wall, cm(), 0, Y, 0);
    K.mesh(new T.CylinderGeometry(.15, .15, .012, 40), clay(), 0, Y + .006, 0); // the floor of the bowl, also across the doorway
    for (const s of [-1, 1]) { const a = Math.PI / 2 + s * D0 / 2; K.mesh(new T.BoxGeometry(.012, .07, .014), clay(), Math.sin(a - Math.PI / 2) * .0 + Math.cos(a) * .168, Y + .045, Math.sin(a) * .168); } K.mesh(new T.BoxGeometry(.075, .012, .016), clay(), 0, Y + .084, .168); // the doorway: two jambs and a lintel (its form is assumed)
    // a figure: a small turned shape with a head; h = its height in metres
    const prof = [[.17, 0], [.125, .1], [.1, .46], [.135, .66], [.06, .73], [.085, .79], [.1, .86], [.075, .94], [0, .985]].map((p) => new T.Vector2(p[0], p[1])), fg = new T.LatheGeometry(prof, 8);
    const man = (x, z, h, lean) => { const m = K.mesh(fg, clay(), x, Y + .012, z); m.scale.set(h * .85, h, h * .85); if (lean) m.rotation.x = lean; return m; };
    // the largest figure, on a chair with a back of three pillars, at the far side from the doorway
    const TZ = -.1; K.mesh(new T.BoxGeometry(.034, .006, .03), clay(), 0, Y + .034, TZ); for (const [dx, dz] of [[-.014, -.012], [.014, -.012], [-.014, .012], [.014, .012]]) K.mesh(new T.CylinderGeometry(.003, .003, .022, 5), clay(), dx, Y + .023, TZ + dz);
    for (const dx of [-.014, 0, .014]) K.mesh(new T.CylinderGeometry(.004, .004, .05, 6), clay(), dx, Y + .06, TZ - .014); man(0, TZ + .002, .05).position.y = Y + .036;
    // the shrine-like thing beside it (three posts under a bar: its form is assumed), and the kneeling figure before it
    const SX = .07, SZ = -.085; for (const dx of [-.016, 0, .016]) K.mesh(new T.CylinderGeometry(.0035, .0035, .05, 6), clay(), SX + dx, Y + .037, SZ); K.mesh(new T.BoxGeometry(.046, .006, .008), clay(), SX, Y + .064, SZ); man(SX - .002, SZ + .032, .032, -.5);
    // two groups that face each other across the middle, seated along low benches (the benches are assumed)
    for (const sx of [-1, 1]) { K.mesh(new T.BoxGeometry(.012, .01, .1), clay(), sx * .062, Y + .017, .0); for (let i = 0; i < 6; i++) man(sx * (.062 + (i % 2) * .012), -.045 + i * .018, .034 + (i % 3) * .003).position.y = Y + (i % 2 ? .012 : .022); }
    // four cattle in two fenced pens, left and right of the doorway, with four people tending them
    const cow = (x, z, ry) => { const g = new T.Group(); g.position.set(x, Y + .012, z); g.rotation.y = ry; K.add(g); const b = (w, h, d, px, py, pz) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), clay()); m.position.set(px, py, pz); g.add(m); }; b(.04, .016, .016, 0, .022, 0); b(.014, .012, .012, .026, .03, 0); for (const [lx, lz] of [[-.014, -.005], [-.014, .005], [.014, -.005], [.014, .005]]) b(.004, .016, .004, lx, .008, lz); b(.003, .01, .003, .03, .04, -.006); b(.003, .01, .003, .03, .04, .006); };
    for (const sx of [-1, 1]) { K.mesh(new T.BoxGeometry(.006, .018, .07), clay(), sx * .055, Y + .021, .095); K.mesh(new T.BoxGeometry(.06, .018, .006), clay(), sx * .085, Y + .021, .062); cow(sx * .085, .085, sx * .4); cow(sx * .1, .112, sx * 1.2 + 1.2); man(sx * .12, .06, .034); man(sx * .045, .118, .033); }
    // the one outside, at the wall, looking in (where on the wall is assumed)
    man(-.2, -.02, .06).position.y = Y;
    return {
      top: .26, cut: null,
      labels: [[0, .29, TZ, 'The largest figure, on a chair with a back of three pillars', 'note'], [.12, .2, .1, 'Four cattle in fenced pens', 'note'], [-.24, .2, -.02, 'One figure outside, looking in', 'note'], [0, .15, .25, 'The doorway. The bowl is 37 cm across', 'note']],
      note: { film: 'the light.', recorded: 'a clay bowl 37 cm across and 8 cm deep, shaped as an enclosed room with a rectangular doorway; 18 or 19 people and four cattle inside (the two pages count differently); most of the people in two groups that face each other, some seated with crossed arms; the largest on a four-legged chair with a back of three pillars; a kneeling figure before a shrine; the cattle in fenced pens with people tending them; one figure on the outer edge, peering in.', assumed: 'where each figure, the chair, the shrine and the pens stand inside the bowl, the form of the shrine, of the benches and of the doorway, and every shape (plain turned figures, cattle of small blocks). The bowl lay in a tomb; here it stands on a stone in the light, at its true size.' },
      update() {},
    };
  },

  // FILM EDITION (23.12.2026): a scene the film adds. Maa-Palaeokastro, about 1200 BC. Read on 23.12.2026: Livius.org, "Maa-Palaiokastro". Recorded: the neck of the
  // peninsula "was fortified with a 'Cyclopean' wall of irregular boulders and rubble that was about seventy meters long and 3½ meters wide"; "There was a large gate
  // with a small postern gate next to it"; "several megaron houses (i.e., houses with a central hearth) on the promontory; some of them were made of well-cut blocks of
  // local sandstone"; a building with "many large jars" for storage; "destroyed by humans after about a quarter of a century".
  // Assumed: the height of the wall, where the two gates stood in it, the size, number and place of the houses, their flat roofs, the people. The sea round the
  // headland is not drawn.
  maa(K) {
    const T = K.THREE, big = (w, h) => K.mat('rubble', w, h, { tile: 5.6, color: 0xf0e7d4 }), WH = 4.2;
    for (const [x0, x1] of [[-35, -6.4], [-3.4, 4.6], [6.2, 35]]) K.mesh(new T.BoxGeometry(x1 - x0, WH + (x0 === -3.4 ? 0 : K.rnd() * .3), 3.5), big(x1 - x0, WH), (x0 + x1) / 2, WH / 2, 14); // the wall across the neck, with two openings
    K.mesh(new T.BoxGeometry(3.6, .8, 3.5), big(3.6, .8), -4.9, WH - .4, 14); K.mesh(new T.BoxGeometry(2, 1.6, 3.5), big(2, 1.6), 5.4, WH - .8, 14); // stone over the large gate and over the small one
    K.shadow(0, 14.5, 36, .14);
    // houses on the headland: long halls, one of cut sandstone; each has a hearth in the middle of its floor (recorded for these halls)
    boxHouse(K, -12, -2, 12, 6, 3.4, { door: 3 }); boxHouse(K, 6, -6, 10, 5.6, 3.3, { door: -2, color: 0xf6efdc }); boxHouse(K, 18, 3.5, 7, 5.4, 3.1, { rot: -1.2 }); boxHouse(K, -22, -14, 8, 5.2, 3.2, { rot: .3 }); boxHouse(K, -2, -19, 11, 5.8, 3.3, { door: 1 });
    // the house of storage: large jars before its door (that it held many large jars is recorded; they are set outside so that they can be seen)
    const jar = new T.LatheGeometry([[0, 0], [.2, 0], [.44, .3], [.56, .72], [.54, 1.1], [.4, 1.38], [.29, 1.48], [.32, 1.58], [.37, 1.62]].map((p) => new T.Vector2(p[0], p[1])), 16);
    for (const [x, z] of [[15.2, 8.2], [16.6, 8.8], [18, 8.3], [19.3, 9]]) K.mesh(jar, K.plain(0xa9724a, { rough: .85, side: T.DoubleSide }), x, .02, z).scale.setScalar(.9 + K.rnd() * .15);
    K.person({ at: [-4.9, 17], walk: [[-4.9, 24], [-4.9, 10], [-8, 4]], speed: .8 }); K.animal('donkey', { at: [-4, 18], h: 1.3, walk: [[-4, 25.2], [-4, 11.2], [-7.1, 5.2]], speed: .8 });
    K.person({ at: [0, 6], face: 150 }); K.person({ at: [1.2, 6.6], face: -140, woman: true }); K.person({ at: [16, 6.6], face: 20 }); K.person({ at: [-14, 3.4], walk: [[-14, 3.4], [-2, 4], [8, -1.6]], speed: .85, woman: true });
    for (const [x, z, s] of [[-40, 24, 2], [38, 26, 1.8], [-36, -24, 2.1], [34, -22, 1.7], [10, 30, 1.6]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    let left9 = 0;
    return {
      top: 4.8, cut: null, shadowR: 80, landR: 330, land: (x, z) => (z > 14 ? Math.abs(x) < 35 + (z - 14) * 1.6 : (x / 55) ** 2 + ((z + 32) / 60) ** 2 < 1), // the headland: sea on three sides, the wall across its neck (its outline is assumed)
      labels: [[14, WH + 1.2, 14, 'A wall of boulders and rubble across the neck: 70 m long, 3.5 m thick', 'note', 400], [-4.9, WH + 1.6, 15, 'The large gate; beside it a small one', 'note', 400], [6, 4.6, -6, 'Long houses with a hearth in the middle, some of cut sandstone', 'note', 400]],
      note: { film: 'the tone of stone and mud, the light and the shadows.', recorded: 'a wall of irregular boulders and rubble across the neck of the headland, about 70 m long and 3.5 m thick; a large gate with a small one beside it; several long houses with a central hearth, some of well-cut sandstone; a building of storage with many large jars; an end by violence after about a quarter of a century.', assumed: 'the height of the wall, where the two gates stood in it, the size, number and place of the houses and their flat roofs, the jars set outside, the people and the donkey, and the outline of the headland in the sea.' },
      update(dt, form, step) { left9 = step >= 1 ? left9 + dt : 0; K.quiet(left9 > 4.5); }, // "Then it is left": in the second sentence the people go
    };
  },

  // FILM EDITION (23.12.2026): a scene the film adds. The workshops of Erimi (Laonin tou Porakou), Middle Bronze Age. Read on 23.12.2026: Cyprus Mail 15.10.2021 and
  // 30.9.2022 (reports of the Department of Antiquities on the Italian excavation). Recorded: "the highest plateau on the eastern Kouris riverbank"; "a central working
  // open courtyard enclosed by three series of parallel closed building rooms to the North, West and South"; "equipped with large square basins"; "long drainage
  // channels"; "numerous large ceramic containers emplaced into the floor"; "mainly intended for the production of dyed textiles"; spindle whorls; "a small entrance
  // into a massive wall".
  // Assumed: every size, the number of rooms, their flat roofs, the colour of the dye and of the cloth, the drying lines, where basins, channels and jars lie, the
  // people.
  erimi(K) {
    const T = K.THREE, wood = K.plain(0x5b452f, { rough: 1 }), stone = (w, h) => K.mat('rubble', w, h, { tile: 1.4, color: 0xf0e7d4 });
    for (let i = 0; i < 4; i++) boxHouse(K, -9.6 + i * 6.4, -12.6, 6, 5, 2.9 + K.rnd() * .3, { door: (K.rnd() - .5) * 2 }); // the row of rooms on the north side
    for (let i = 0; i < 4; i++) boxHouse(K, -9.6 + i * 6.4, 12.6, 6, 5, 2.9 + K.rnd() * .3, { rot: Math.PI, door: (K.rnd() - .5) * 2 }); // on the south side
    for (let i = 0; i < 3; i++) boxHouse(K, -16.2, -6 + i * 6, 5, 5.6, 3 + K.rnd() * .3, { rot: Math.PI / 2, door: (K.rnd() - .5) * 2 }); // on the west side
    // the massive wall with its small entrance, on the open east side
    for (const [z0, z1] of [[-15.4, -1], [1, 15.4]]) K.mesh(new T.BoxGeometry(2.2, 3.2, z1 - z0), K.mat('rubble', z1 - z0, 3.2, { tile: 3.6, color: 0xf0e7d4 }), 16.4, 1.6, (z0 + z1) / 2); K.mesh(new T.BoxGeometry(2.2, 1.1, 2), K.mat('rubble', 2, 1.1, { tile: 3.6, color: 0xf0e7d4 }), 16.4, 2.65, 0); K.mesh(new T.PlaneGeometry(2.3, 30.9), K.mat('mud', 2.3, 30.9, { tile: 3.4, color: 0xd9c9a6 }), 16.4, 3.23, 0).rotation.x = -Math.PI / 2;
    // in the court: large square basins, long drainage channels, large jars set into the floor
    for (const [x, z, c] of [[-6, -4, 0x5a1f1c], [-1.6, -4, 0x6b2a24], [-6, .6, 0x4a2a1c], [-1.6, .6, 0x5a1f1c]]) { for (const [w, d, dx, dz] of [[2.6, .3, 0, -1.15], [2.6, .3, 0, 1.15], [.3, 2, -1.15, 0], [.3, 2, 1.15, 0]]) K.mesh(new T.BoxGeometry(w, .34, d), stone(Math.max(w, d), .34), x + dx, .17, z + dz); K.mesh(new T.PlaneGeometry(2, 2), K.plain(c, { rough: .2 }), x, .2, z).rotation.x = -Math.PI / 2; }
    for (const [x, z, w, d] of [[-3.8, 3.6, .3, 5], [-.4, 6.2, 7, .3], [3.2, 4, .3, 4.6]]) K.mesh(new T.PlaneGeometry(w, d), K.plain(0x3a2a20, { rough: 1 }), x, .035, z).rotation.x = -Math.PI / 2;
    const jar = new T.LatheGeometry([[.3, 0], [.5, .22], [.46, .5], [.3, .62], [.32, .7], [.37, .73]].map((p) => new T.Vector2(p[0], p[1])), 16); for (const [x, z] of [[6, -5.4], [7.6, -5], [9.2, -5.6], [6.6, -3.4], [8.4, -3.2]]) K.mesh(jar, K.plain(0xa9724a, { rough: .85, side: T.DoubleSide }), x, 0, z);
    // cloth hung to dry (dyed cloth is recorded; its colours and the lines are assumed)
    for (const z of [3.2, 5.4]) { for (const x of [5, 11]) K.mesh(new T.CylinderGeometry(.05, .06, 2, 6), wood, x, 1, z); K.mesh(new T.CylinderGeometry(.015, .015, 6, 4), wood, 8, 1.95, z).rotation.z = Math.PI / 2; for (let n = 0; n < 4; n++) K.mesh(new T.PlaneGeometry(1.2, 1.5), K.plain([0x9a3324, 0xb86a2a, 0x7a2a2a, 0xc48a3a][(n + (z > 4 ? 2 : 0)) % 4], { rough: .95, side: T.DoubleSide }), 5.9 + n * 1.4, 1.18, z); }
    K.person({ at: [-3.8, -1.7], face: 150, woman: true }); K.person({ at: [-7.6, .8], face: 80 }); K.person({ at: [7.4, 2.4], face: 10, woman: true }); K.person({ at: [2.6, -7.6], face: -30, clip: 'Sitting', woman: true }); K.mesh(new T.DodecahedronGeometry(.3, 0), stone(.6, .6), 2.6, .17, -7.62).scale.set(1.2, .7, 1);
    K.person({ at: [20, 0], walk: [[24, .4], [17, 0], [10, -1]], speed: .7 }); K.prop('wicker_basket_01', 4.2, 2.6, 1.1, .5);
    for (const [x, z, s] of [[-30, -20, 2], [30, -22, 1.8], [-28, 22, 2.1], [32, 20, 1.7], [0, 30, 2]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    // FILM EDITION (24.12.2026): the whole place on its hill. Read word for word (ancientcyprus.com, "Erimi", Laonin tou Porakou): "About 1.2 ha, on a hill 250 m above sea
    // level"; "Wall 1.60 to 1.70 m wide"; "a section of the circuit wall with a large monolithic stepped threshold and a ramp, which the excavators read as a gate"; the
    // houses on the terrace below, the tombs outside the walls; "the largest basins together held about 8,000 litres when full"; 1960 to 1650 BC. Assumed: the form of the
    // hill, the exact course of the two walls, where the houses and tombs stand and how many there are.
    const L9 = 25, sm9 = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, TAU9 = Math.PI * 2;
    const y9 = (x, z) => { const R = Math.hypot(x, z * 1.08), e = Math.min(200 - Math.abs(x), 200 - Math.abs(z)); return Math.max(-L9 + .12, -5.2 * sm9(33, 41, R) - 1.4 * sm9(41, 62, R) - 18.3 * sm9(62, 132, R)) - (e < 26 ? (26 - e) * .13 : 0); };
    hill9(K, axis9(-200, 200, -70, 70, 2, 9), axis9(-200, 200, -70, 70, 2, 9), y9, 5);
    { const seg = [], M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0); for (const [rr, n, gate] of [[31, 66, 0], [61.5, 128, .9]]) for (let i = 0; i < n; i++) { const an = i / n * TAU9, dg = Math.abs(Math.atan2(Math.sin(an - gate), Math.cos(an - gate))); if (dg < 2.2 / rr) continue; seg.push([Math.cos(an) * rr, Math.sin(an) * rr / 1.08, -an + Math.PI / 2, rr * TAU9 / n + .5]); }
      const wm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('rubble', 3, 3, { tile: 2.4, color: 0xf2ece0 }), seg.length); seg.forEach(([x, z, ry, l], i) => { Q.setFromAxisAngle(Y, ry); V.set(x, y9(x, z) + .35, z); S.set(l, 3.7 + K.rnd() * .3, 1.65); M.compose(V, Q, S); wm.setMatrixAt(i, M); }); wm.frustumCulled = false; K.add(wm); }
    const hs = []; for (const [rr, n] of [[45.5, 24], [54.2, 28]]) for (let i = 0; i < n; i++) { if (K.rnd() < .14) continue; const an = i / n * TAU9 + rr, x = Math.cos(an) * rr, z = Math.sin(an) * rr / 1.08; if (Math.abs(Math.atan2(Math.sin(an - .9), Math.cos(an - .9))) < .09) continue; hs.push([x, z, 5.4 + K.rnd() * 3.4, 4.2 + K.rnd() * 1.4, 2.7 + K.rnd() * .5, -an + Math.PI / 2]); }
    { const box = new T.BoxGeometry(1, 1, 1), n = hs.length, w = new T.InstancedMesh(box, K.mat('mud', 8, 3, { tile: 3.4, color: 0xeedcba }), n), rf = new T.InstancedMesh(box, K.mat('mud', 8, 6, { tile: 2.6, color: 0xd6c4a0 }), n), dr = new T.InstancedMesh(box, K.plain(0x1d1610, { rough: 1 }), n), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
      hs.forEach(([x, z, a, b, h, ry], i) => { const y = y9(x, z); Q.setFromAxisAngle(Y, ry); V.set(x, y + h / 2 - .4, z); S.set(a, h + .8, b); M.compose(V, Q, S); w.setMatrixAt(i, M); V.y = y + h + .1; S.set(a + .3, .22, b + .3); M.compose(V, Q, S); rf.setMatrixAt(i, M); V.set(x + Math.sin(ry) * (b / 2 + .02), y + .75, z + Math.cos(ry) * (b / 2 + .02)); S.set(.85, 1.5, .1); M.compose(V, Q, S); dr.setMatrixAt(i, M); }); for (const m of [w, rf, dr]) { m.frustumCulled = false; K.add(m); } }
    const tb = []; for (let i = 0; i < 26; i++) { const an = 1.5 + K.rnd() * 1.3, rr = 72 + K.rnd() * 22; tb.push([Math.cos(an) * rr, Math.sin(an) * rr]); } for (const [x, z] of tb) { const y = y9(x, z), m = K.mesh(new T.CylinderGeometry(.85, .85, .3, 14), K.mat('rubble', 2, .4, { tile: 1.4, color: 0xf3ecdc }), x, y + .1, z); void m; const h = K.mesh(new T.CircleGeometry(.62, 14), new T.MeshBasicMaterial({ color: 0x1c1613 }), x, y + .27, z); h.rotation.x = -Math.PI / 2; }
    pitch9(K, 172, -L9 + .3, 6, Math.PI / 2);
    return {
      top: 3.8, lift: L9, cut: null, shadowR: 130,
      labels: [[-3.8, 1.3, -1.7, 'Large square basins: cloth is dyed here', 'note'], [-9.6, 4.6, -12.6, 'Rows of rooms on three sides of a working court', 'note'], [16.4, 4.2, 0, 'A massive wall with a small entrance', 'note'], [7.6, 1.5, -4.4, 'Large jars set into the floor', 'note'],
        [0, 8, -8, 'On the top: the workshops', 'note', 800], [-50, 1, 14, 'Below them: the houses', 'note', 800], [-34, -10, 84, 'Outside the walls: the tombs', 'note', 800], [44, 2, -46, 'Two walls, 1.6 m wide: about 1.2 hectares inside', 'note', 800], [172, -L9 + 4, -62, 'For size: a football pitch, 105 by 68 m', 'note', 800]],
      note: { film: 'the tone of stone and mud, the light and the shadows.', recorded: 'a place of about 1.2 hectares on a hill, inside a wall 1.6 to 1.7 m wide with a gate of steps and a ramp, the houses on the terrace below the top and the tombs outside; workshops on the highest plateau above the east bank of the Kouris: a working court enclosed by rows of rooms on the north, west and south; large square basins; long drainage channels; many large jars set into the floor; the making of dyed cloth; spindle whorls; a small entrance in a massive wall.', assumed: 'every size, the number of rooms and their flat roofs, the colour of the dye and of the cloth, the drying lines, where the basins, channels and jars lie, the people. On the hill: its exact form, the course of the two walls, the number and places of the houses and tombs.' },
      update() {},
    };
  },
  // FILM EDITION (24.12.2026): Enkomi as a whole town (owner: "u say something about roads and walls and we see a very small city, is this factual or you didnt
  // bother?"; "So enkomi you made properly as it was?"). It takes the place of the seven-house corner in all three memories of Enkomi.
  // Read: ancientcyprus.com, "Late Bronze Age Towns and Buildings" (24.12.2026, word for word); Wikipedia "Enkomi (archaeological site)"; Livius.org "Enkomi"; the
  // page on C. Schaeffer at ancientcyprus.com (its wall and gate notes through a summary).
  // Recorded: the town "400 m north-south by 350 m east-west, about 140,000 m2"; "on a modular orthogonal plan oriented about 7 degrees west of north", "a single,
  // central north-south artery dissected by nine evenly spaced, east-west running streets, forming twenty blocks"; "A ring road seems to have run round the inside of
  // the wall"; the wall of "stone orthostat slabs up to 3.5 metres long", "a double row of blocks of natural stone, the space between them filled with rubble"; "at
  // least three gates at the north, west and south side", the west one of dog-leg plan where a cross street met the wall; the wall followed all round except on the
  // east; "Large buildings partly or wholly of ashlar stood on the central axes, among them Building 18" and the Ashlar Building, "approximately 32.5 by 28.5 metres",
  // "substantially larger than any other structure"; "At the north end of the site stood the building its excavators called the 'Fortress,' about 30 x 10 m, where
  // copper was worked on a large scale"; "two tombs lie directly in front of the Fortress entrance"; open ground between compounds used for chamber tombs.
  // (Wikipedia gives the walled area as 2.5 hectares; the first version of this scene, of 23.12., followed that and was five times too small.)
  // Assumed: the exact line of the wall (a rectangle), its height and the mud brick on its slabs, the east wall (not found by the excavators), the width of the streets,
  // every ordinary house and where it stood, the size of Building 18, which block the Ashlar Building, Building 18, the Fortress and the tombs stand in, all heights,
  // the people. The town is drawn as after its rebuilding (about 1200 BC).
  // (24.12.2026, later the same night) Three drawings on Wikimedia Commons were then looked at and the town drawn again after them: a sketch plan of the whole town
  // ("Plano de Enkomi": wall rounded on the west and south "con torres", a scarp on the east, the copper building at the north end and the sanctuary of the horned god
  // and the next building all WEST of the main street, a tower at the south gate east of the street's line); the plan of the Fortress in its first level ("Plan of the
  // fortress in Level 1A", with a scale: a block of about 38 by 15 m of many rooms, round furnaces in its western rooms, a round installation in the middle room, the
  // entrance in the south wall with two tombs before it); the plan of the sanctuary of the Ingot God (marked "5 E", scale 10 m: a hall of about 16 by 9 m).
  // The air photograph of 2019 ("Enkomi Flygfoto 2019") shows blocks filled wall to wall with rooms between straight streets.
  enkomi2(K) {
    const T = K.THREE, ash = ashlarMaker(K), cu = K.plain(0xb86a3c, { rough: .45, metal: .55 }), dark = K.plain(0x1d1610, { rough: 1 }), stone = (w, h) => K.mat('rubble', w, h, { tile: 3, color: 0xf3ecdc });
    K.group.rotation.y = 7 * Math.PI / 180; // the grid lies about 7 degrees west of north
    // the outline of the town, in metres from the middle of the main street (x east, z south): the north gate, the north wall westwards, the west wall, the rounded
    // south-west, the south wall with its gate, then the scarp of the east side (no wall was found there) and the north wall east of the gate
    const P = [[0, -200], [-20, -199], [-45, -199], [-90, -188], [-150, -170], [-172, -150], [-171, -100], [-167, -10], [-161, 45], [-140, 82], [-100, 114], [-64, 144], [-38, 166], [0, 180], [21, 183], [60, 180], [87, 173], [129, 166], [165, 148], [186, 130], [198, 95], [195, 30], [170, -30], [166, -103], [153, -164], [117, -191], [39, -203]];
    const NP = P.length, GATES = [[0, -200], [-167, -10], [87, 173]], seg = (i) => [P[i], P[(i + 1) % NP]];
    const inside = (x, z, mg) => { let c = false, dmin = 1e9; for (let i = 0; i < NP; i++) { const a = P[i], b = P[(i + 1) % NP]; if ((a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])) c = !c; const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))); dmin = Math.min(dmin, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t)); } return c && dmin >= mg; };
    const inward = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; if (nx * (0 - (a[0] + b[0]) / 2) + nz * (-10 - (a[1] + b[1]) / 2) < 0) { nx = -nx; nz = -nz; } return [nx, nz, L, Math.atan2(-(b[1] - a[1]), b[0] - a[0])]; };
    // the wall: big slabs on edge, mud brick above; openings for the three gates; along the Fortress its own north wall is the town wall
    const slabs = [], wallSeg = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3.5)), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (GATES.some((g) => Math.hypot(x - g[0], z - g[1]) < 3.4)) continue; slabs.push([x, z, ry, L / n, 1.7 + K.rnd() * .5]); } };
    for (let i = 2; i <= 18; i++) wallSeg(...seg(i)); for (let i = 24; i <= 26; i++) wallSeg(...seg(i));
    const sm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('rubble', 3.5, 2, { tile: 3.4, color: 0xf3ecdc }), slabs.length), bm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('mud', 3.5, 1.6, { tile: 3.4, color: 0xeedcba }), slabs.length), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
    slabs.forEach(([x, z, ry, l, h], i) => { Q.setFromAxisAngle(Y, ry); V.set(x, h / 2, z); S.set(l + .25, h, 2.4); M.compose(V, Q, S); sm.setMatrixAt(i, M); V.set(x, h + .8, z); S.set(l + .3, 1.6, 2); M.compose(V, Q, S); bm.setMatrixAt(i, M); });
    sm.frustumCulled = bm.frustumCulled = false; K.add(sm); K.add(bm);
    // towers along the west and south wall (the sketch plan: "walls with towers"; how many and where is assumed), and at the gates
    let acc = 22; for (let i = 5; i <= 18; i++) { const [a, b] = seg(i), [nx, nz, L, ry] = inward(a, b); for (; acc < L; acc += 46) { const t = acc / L, x = a[0] + (b[0] - a[0]) * t - nx * 1.6, z = a[1] + (b[1] - a[1]) * t - nz * 1.6; if (GATES.some((g) => Math.hypot(x - g[0], z - g[1]) < 14)) continue; K.mesh(new T.BoxGeometry(6, 5.6, 5), stone(6, 5.6), x, 2.8, z).rotation.y = ry; } acc -= L; }
    K.mesh(new T.BoxGeometry(1.5, 4.8, 3), stone(3, 4.8), 2.9, 2.4, -200); for (const s of [-1, 1]) K.mesh(new T.BoxGeometry(3, 4.8, 1.5), stone(3, 4.8), -167, 2.4, -10 + s * 2.9);
    K.mesh(new T.BoxGeometry(2.4, 4, 9), stone(9, 4), -160.5, 2, -3.5); // the west gate: a second wall inside it turns the way in (a dog-leg)
    K.mesh(new T.BoxGeometry(7, 6.5, 9), stone(9, 6.5), 80, 3.25, 169.5).rotation.y = .2; K.mesh(new T.BoxGeometry(1.5, 4.8, 3), stone(3, 4.8), 91, 2.4, 172.4).rotation.y = .2; // the tower at the south gate
    // the scarp of the east side: a low bank of earth
    for (let i = 19; i <= 23; i++) { const [a, b] = seg(i), [nx, nz, L, ry] = inward(a, b); K.mesh(new T.BoxGeometry(L + 2, 1.1, 5), K.mat('earth', L, 5, { tile: 4, color: 0xcbbd9f, normal: false }), (a[0] + b[0]) / 2, .25, (a[1] + b[1]) / 2).rotation.y = ry; }
    // the streets: one main street from north to south, nine evenly spaced streets across it (twenty blocks), a road round the inside of the wall
    const flat = (w, d, x, z, ang, lev) => { const m = K.mesh(new T.PlaneGeometry(w, d), K.mat('earth', w, d, { tile: 4, color: 0xd9cdb4, normal: false }), x, .03 + lev * .006, z); m.rotation.set(-Math.PI / 2, 0, ang); return m; };
    const span = (z, mg) => { let x0 = null, x1 = null; for (let x = -215; x <= 215; x += 1) if (inside(x, z, mg)) { if (x0 === null) x0 = x; x1 = x; } return [x0, x1]; };
    flat(5, 374, 0, -10, 0, 4); for (let k = 1; k <= 9; k++) { const z = -200 + 38 * k, [x0, x1] = span(z, 3); flat(x1 - x0, 4, (x0 + x1) / 2, z, 0, k % 2); }
    [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 24, 25].forEach((i, n) => { const [a, b] = seg(i), [nx, nz, L, ry] = inward(a, b); flat(L + 4, 5, (a[0] + b[0]) / 2 + nx * 5.5, (a[1] + b[1]) / 2 + nz * 5.5, ry, 2 + (n % 2)); });
    // the "Fortress" at the north end, west of the main street, after the plan of its first level: a block of about 38 by 15 m, its thick north wall the town wall,
    // rooms in two rows, round furnaces in the western rooms, a round installation in the middle room, the entrance in the south wall, two tombs before it.
    // Drawn without its roofs. F0 = its north-west corner; u runs east, v south.
    const F0X = -41.5, F0Z = -199, FH = 3.2, fw = (u0, u1, v0, v1, h, outer) => K.mesh(new T.BoxGeometry(u1 - u0, h, v1 - v0), outer ? ash(Math.max(u1 - u0, v1 - v0), h) : stone(Math.max(u1 - u0, v1 - v0), h), F0X + (u0 + u1) / 2, h / 2, F0Z + (v0 + v1) / 2);
    fw(0, 38.3, 0, 2.6, 3.9, 1); fw(0, 1.1, 2.6, 14.4, FH, 1); fw(0, 29.6, 13, 14.4, FH, 1); fw(31.7, 38.3, 13, 14.4, FH, 1); fw(37, 38.3, 2.6, 13, FH, 1);
    for (const u of [8, 12.6, 17.8, 27.4]) { fw(u, u + 1, 2.6, 5.2, FH); fw(u, u + 1, 6.4, 13, FH); }
    fw(1.1, 6.6, 8.3, 9.1, FH); fw(9, 11.4, 8.3, 9.1, FH); fw(13.6, 16.6, 8.3, 9.1, FH); fw(18.8, 25.8, 4.8, 5.9, FH); fw(33, 33.8, 2.6, 10.4, FH); fw(33.8, 37, 5.2, 5.9, FH); fw(33.8, 37, 8, 8.7, FH);
    fw(2.2, 3.2, 14.4, 19, FH, 1); fw(2.2, 11.3, 18, 19, FH, 1); fw(10.3, 11.3, 14.4, 18, FH, 1); fw(6.5, 7.3, 14.4, 18, FH);
    K.mesh(new T.PlaneGeometry(36, 10.6), K.mat('earth', 36, 10.6, { tile: 3, color: 0xcdbb9c, normal: false }), F0X + 19, .05, F0Z + 7.8).rotation.x = -Math.PI / 2; // the trodden floors
    let fire = null; const furnace = (u, v, r, h) => { K.mesh(new T.CylinderGeometry(r * .82, r, h, 20), K.mat('mud', 2, h, { tile: 1.6, color: 0xd9a680 }), F0X + u, h / 2, F0Z + v); const f = K.mesh(new T.CircleGeometry(r * .6, 16), new T.MeshBasicMaterial({ color: 0xff8a30 }), F0X + u, h + .01, F0Z + v); f.rotation.x = -Math.PI / 2; fire = fire || f; };
    furnace(11.2, 6.6, .85, 1); furnace(15.9, 6.7, 1.15, 1.1); furnace(4.9, 6, .38, .6);
    K.mesh(new T.CylinderGeometry(1.2, 1.25, .45, 24), K.mat('mud', 3, .5, { tile: 1.6, color: 0xd9a680 }), F0X + 23.9, .225, F0Z + 9.7); K.mesh(new T.CircleGeometry(.8, 20), K.plain(0x3a3a2e, { rough: 1 }), F0X + 23.9, .46, F0Z + 9.7).rotation.x = -Math.PI / 2; // the round installation of the middle room (its use is not said on the plan)
    for (const [u, v, r] of [[3, 4.4, 1], [15.4, 10.9, .8], [5.6, 11.2, .7]]) { const h9 = K.mesh(new T.SphereGeometry(r, 14, 8), K.plain(0x5a4c40, { rough: 1 }), F0X + u, 0, F0Z + v); h9.scale.y = .38; } /* heaps of slag */
    const igs = new T.Shape(); [[-.3, .2], [0, .14], [.3, .2], [.22, 0], [.3, -.2], [0, -.14], [-.3, -.2], [-.22, 0]].forEach((q, n) => (n ? igs.lineTo(q[0], q[1]) : igs.moveTo(q[0], q[1]))); igs.closePath(); const igGeo = new T.ExtrudeGeometry(igs, { depth: .05, bevelEnabled: false }); igGeo.rotateX(-Math.PI / 2);
    const IU = 30, IV = 9.2; for (let n = 0; n < 8; n++) K.mesh(igGeo, cu, F0X + IU + (n % 2) * .04, .06 + n * .055, F0Z + IV); for (let n = 0; n < 5; n++) K.mesh(igGeo, cu, F0X + IU + 1.1, .06 + n * .055, F0Z + IV - .8).rotation.y = .5; for (let n = 0; n < 6; n++) K.mesh(igGeo, cu, F0X + IU - 1.1, .06 + n * .055, F0Z + IV - .5).rotation.y = -.3;
    for (const [u, v, f] of [[10, 5.4, 70], [12, 7.6, -110], [14.5, 7.4, 60], [17, 4.6, -100], [5.8, 5.2, -80], [29.2, 8.2, 60], [22.2, 8.4, 100]]) K.person({ at: [F0X + u, F0Z + v], face: f });
    // the clay tablet of about 1500 BC (Wikipedia: found "in the north area of the site in room 103 of the Late Cypriote I building called the Fortress", "with only
    // the top portion remaining"; "23 total signs, 21 on the obverse and 2 on the edge"). Here whole, on a bench, with a stylus and a lump of clay beside it. Assumed:
    // its size, which room it lay in, the bench; the signs are plain strokes, the real ones are not copied.
    const WX = F0X + 32.2, WZ = F0Z + 6, clay9 = K.plain(0xc69a6c, { rough: .85 }); K.mesh(new T.BoxGeometry(1.1, .5, .6), K.mat('mud', 1.1, .5, { tile: 1.2, color: 0xeedcba }), WX, .25, WZ);
    const tcv = document.createElement('canvas'); tcv.width = 256; tcv.height = 192; const tc = tcv.getContext('2d'); tc.fillStyle = '#c69a6c'; tc.fillRect(0, 0, 256, 192); tc.strokeStyle = '#6a4628'; tc.lineWidth = 4; tc.lineCap = 'round';
    for (let row = 0; row < 3; row++) { tc.globalAlpha = .3; tc.beginPath(); tc.moveTo(14, 62 + row * 56); tc.lineTo(242, 62 + row * 56); tc.stroke(); tc.globalAlpha = 1; for (let i = 0; i < 7; i++) { const x = 30 + i * 33, y = 36 + row * 56, k = (row * 7 + i * 3) % 5; tc.beginPath(); tc.moveTo(x, y - 14); tc.lineTo(x, y + 14); if (k % 2) { tc.moveTo(x - 9, y - 4); tc.lineTo(x + 9, y - 4); } if (k > 2) { tc.moveTo(x - 8, y + 12); tc.lineTo(x + 8, y + 2); } if (k === 2) { tc.moveTo(x - 8, y - 12); tc.lineTo(x + 8, y + 10); } tc.stroke(); } }
    const ttex = new T.CanvasTexture(tcv); ttex.colorSpace = T.SRGBColorSpace; K.mesh(new T.BoxGeometry(.1, .014, .075), clay9, WX, .507, WZ + .05); K.mesh(new T.PlaneGeometry(.094, .069), K.formed(new T.MeshStandardMaterial({ map: ttex, roughness: .85, metalness: 0 })), WX, .5146, WZ + .05).rotation.x = -Math.PI / 2;
    K.mesh(new T.CylinderGeometry(.003, .0018, .12, 8), K.plain(0xece2c8, { rough: .6 }), WX + .13, .504, WZ + .09).rotation.z = Math.PI / 2; K.mesh(new T.SphereGeometry(.04, 12, 8), clay9, WX - .22, .515, WZ - .06).scale.y = .55;
    K.person({ at: [WX - .2, WZ - 1], face: 180 });
    const tomb = (x, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; K.add(g); const add = (geo, m, px, py, pz) => { const me = new T.Mesh(geo, m); me.position.set(px, py, pz); g.add(me); return me; };
      add(new T.PlaneGeometry(1.5, .9), new T.MeshBasicMaterial({ color: 0x2b2622 }), 0, .06, 0).rotation.x = -Math.PI / 2; for (const [w, d, px, pz] of [[1.9, .22, 0, -.55], [1.9, .22, 0, .55], [.22, .9, -.85, 0], [.22, .9, .85, 0]]) add(new T.BoxGeometry(w, .18, d), K.mat('rubble', w, .3, { tile: 2, color: 0xf3ecdc }), px, .09, pz); };
    tomb(F0X + 26.2, F0Z + 17.2, .2); tomb(F0X + 30.4, F0Z + 18, -.25);
    // the house of cut stone (the sanctuary of the horned god), west of the main street, in the fourth block from the north: 32.5 by 28.5 m, far larger than any other
    const BX = -3 - 16.25, BZ = -67, BH = 5.6; K.mesh(new T.BoxGeometry(32.5, BH, 28.5), ash(32.5, BH), BX, BH / 2, BZ); K.mesh(new T.BoxGeometry(32.9, .3, 28.9), K.mat('mud', 32, 28, { tile: 2.6, color: 0xc2aa84 }), BX, BH + .15, BZ); K.mesh(new T.BoxGeometry(32.3, .06, 28.3), K.mat('mud', 32, 28, { tile: 4.4, color: 0xe2d2b0 }), BX, BH + .32, BZ);
    for (const s of [-1, 1]) { K.mesh(new T.BoxGeometry(32.9, .2, .3), K.mat('mud', 32, .3, { tile: 2.6, color: 0xbfa680 }), BX, BH + .4, BZ + s * 14.3); K.mesh(new T.BoxGeometry(.3, .2, 28.3), K.mat('mud', 28, .3, { tile: 2.6, color: 0xbfa680 }), BX + s * 16.3, BH + .4, BZ); }
    K.mesh(new T.BoxGeometry(.1, 2.6, 1.6), dark, BX + 16.28, 1.3, BZ + 4); K.mesh(new T.BoxGeometry(.3, .36, 2.3), ash(2.3, .36), BX + 16.3, 2.8, BZ + 4); K.shadow(BX, BZ, 22, .26);
    // the two bronze gods, set side by side on a bench at the sunny south wall of the great house, so that they can be seen and compared (one lay in a pit inside
    // this house, the other stood in its own shrine east of the street)
    const GX = BX + 4, GZ = BZ + 14.25 + .27; K.mesh(new T.BoxGeometry(1.5, .45, .5), K.mat('mud', 1.5, .45, { tile: 1.3, color: 0xfaf5ea }), GX, .225, GZ); bronzeGods(K, GX, .45, GZ, 0);
    // the next building of cut stone to the south (Building 18): long, its front on the cross street (its size is assumed)
    const CX = -3 - 18, CZ = -18.5; K.mesh(new T.BoxGeometry(36, 4.6, 13), ash(36, 4.6), CX, 2.3, CZ); K.mesh(new T.BoxGeometry(36.4, .3, 13.4), K.mat('mud', 36, 13, { tile: 2.6, color: 0xc2aa84 }), CX, 4.75, CZ); K.mesh(new T.BoxGeometry(35.8, .06, 12.8), K.mat('mud', 36, 13, { tile: 4.4, color: 0xe2d2b0 }), CX, 4.92, CZ);
    for (let i = 0; i < 3; i++) K.mesh(new T.BoxGeometry(1.3, 2.3, .1), dark, CX - 12 + i * 12, 1.15, CZ + 6.53);
    // the shrine of the god on the ingot, east of the main street in the fifth block (the plan is marked "5 E"): a hall of about 16 by 9 m inside, of rubble walls,
    // with a small room at its north-east corner. Where in the block it stood is assumed; it is drawn closed, from outside.
    const IX = 15.1, IZ = -29; K.mesh(new T.BoxGeometry(18.2, 4.2, 11.1), stone(18.2, 4.2), IX, 2.1, IZ); K.mesh(new T.BoxGeometry(18.6, .3, 11.5), K.mat('mud', 18, 11, { tile: 2.6, color: 0xc2aa84 }), IX, 4.35, IZ); K.mesh(new T.BoxGeometry(18, .06, 10.9), K.mat('mud', 18, 11, { tile: 4.4, color: 0xe2d2b0 }), IX, 4.52, IZ);
    K.mesh(new T.BoxGeometry(4.6, 3.6, 4), stone(4.6, 3.6), IX + 6.8, 1.8, IZ - 7.5); K.mesh(new T.BoxGeometry(5, .26, 4.4), K.mat('mud', 5, 4, { tile: 2.6, color: 0xc2aa84 }), IX + 6.8, 3.73, IZ - 7.5); K.mesh(new T.BoxGeometry(1.4, 2.3, .1), dark, IX - 7, 1.15, IZ + 5.58);
    // tombs in open ground among the houses: the mouths of their shafts, ringed with stones, one covering slab drawn aside
    const TX = -42, TZ = 47; boxHouse(K, TX - 9, TZ - 10, 13, 5.4, 3.2, { door: 2 }); boxHouse(K, TX + 9, TZ - 9.6, 10, 5.2, 3, { door: -1 }); boxHouse(K, TX - 10, TZ + 10, 11, 5.4, 3.1, { rot: Math.PI, door: 1 }); boxHouse(K, TX + 9.5, TZ + 10, 9, 5.2, 3.3, { rot: Math.PI, door: -2 });
    tomb(TX - 4, TZ - 1, .2); tomb(TX + 3.5, TZ + 1.2, -.3); tomb(TX - 9, TZ + 2.4, 1.2); tomb(TX + 9, TZ - 1.6, .6);
    K.mesh(new T.BoxGeometry(1.7, .14, 1.05), K.mat('rubble', 1.7, 1.05, { tile: 2.4, color: 0xe9e0cc }), TX - 1.8, .1, TZ - .8).rotation.y = .3;
    K.person({ at: [TX + 1, TZ + 3.4], face: 200 }); K.person({ at: [TX + 2, TZ + 4], face: 160, woman: true });
    // the gifts of a tomb, set out on a mat beside a shaft (no dead are shown). Read (Wikipedia): "Some had diadems on their foreheads decorated with geometric
    // ornaments, floral motifs or figures, and gold tin over their mouths"; "robes fastened by gold pins"; "Grave goods of gold, silver, faience, and ivory";
    // "Ceramic and bronze vessels contained food and drink offerings"; a "Necklace with gold beads and carnelian beads" from Enkomi; a "Mycenaean amphoroid krater
    // found at Enkomi"; the "ivory game board found at Enkomi ... made on Cyprus or in Syria (British Museum)"; for the game: "a quadrant of 3 x 4 squares ... and a
    // row or 'arm' of 8 squares projecting from the central row of the quadrant. It has five rosettes." Looked at (Wikimedia Commons): "Game board.jpg" (a long box,
    // the squares on its lid, a hunt with a chariot carved on its long side), "Mouthpiece Gold Enkomi Cyprus Neues Museum" (a pointed oval sheet of gold, embossed, a
    // hole at each end). Assumed: every size, the form of each vessel, that they were ever set out like this.
    const MX = TX + 5.6, MZ = TZ + 3.2, gold = K.plain(0xdcb548, { rough: .34, metal: .45 }), silver = K.plain(0xd3d6d8, { rough: .3, metal: .5 }), ivory = K.plain(0xece1bd, { rough: .6 });
    K.mesh(new T.BoxGeometry(1.8, .02, 1.1), K.plain(0xb49a72, { rough: 1 }), MX, .05, MZ); const MY = .06, lat = (pts, seg = 24) => new T.LatheGeometry(pts.map((q) => new T.Vector2(q[0], q[1])), seg);
    { const b = K.mesh(new T.BoxGeometry(.24, .002, .032), gold, MX - .55, MY + .001, MZ - .3); b.rotation.y = .12; for (let i = 0; i < 11; i++) K.mesh(new T.SphereGeometry(.0045, 8, 6), gold, MX - .55 + (i - 5) * .02 * Math.cos(.12), MY + .002, MZ - .3 - (i - 5) * .02 * Math.sin(.12)).scale.y = .5; } /* the band for the forehead */
    { const sh = new T.Shape(); sh.moveTo(-.056, 0); sh.quadraticCurveTo(0, .034, .056, 0); sh.quadraticCurveTo(0, -.034, -.056, 0); const g9 = new T.ExtrudeGeometry(sh, { depth: .0015, bevelEnabled: false }); g9.rotateX(-Math.PI / 2); K.mesh(g9, gold, MX - .2, MY, MZ - .32); for (let i = -4; i <= 4; i++) for (let j = -1; j <= 1; j++) if (Math.abs(i) + Math.abs(j) * 2 < 6) K.mesh(new T.SphereGeometry(.0032, 6, 5), gold, MX - .2 + i * .01, MY + .0016, MZ - .32 + j * .008).scale.y = .5; } /* the sheet for the mouth */
    for (let i = 0; i < 3; i++) { const pn = K.mesh(new T.CylinderGeometry(.0018, .0008, .1, 6), gold, MX - .62 + i * .03, MY + .002, MZ + .06); pn.rotation.set(Math.PI / 2, 0, .25 - i * .22); K.mesh(new T.SphereGeometry(.0042, 8, 6), gold, MX - .62 + i * .03 + Math.sin(.25 - i * .22) * .05, MY + .003, MZ + .06 - Math.cos(.25 - i * .22) * .05); } /* pins */
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; K.mesh(new T.SphereGeometry(i % 2 ? .0052 : .006, 8, 6), i % 2 ? K.plain(0xa8321e, { rough: .35 }) : gold, MX - .25 + Math.cos(a) * .07, MY + .005, MZ + .1 + Math.sin(a) * .055); } /* beads of gold and carnelian */
    const bowl = (r, d, m, x, z) => { const g9 = lat([[0, 0], [r * .45, .004], [r * .85, d * .55], [r, d], [r * .96, d], [r * .8, d * .6], [r * .42, .012], [0, .01]]); const me = K.mesh(g9, m, x, MY, z); me.material.side = T.DoubleSide; return me; };
    bowl(.075, .04, silver, MX + .15, MZ - .28); bowl(.06, .014, K.plain(0x3fa7a0, { rough: .4 }), MX + .4, MZ - .3); bowl(.09, .05, K.plain(0xb07a45, { rough: .4, metal: .45 }), MX + .62, MZ + .12);
    K.mesh(lat([[0, 0], [.06, 0], [.05, .03], [.1, .1], [.14, .18], [.135, .24], [.09, .29], [.085, .32], [.11, .36], [.1, .36], [.078, .32], [0, .32]], 28), K.plain(0xe3d2ad, { rough: .7 }), MX + .7, MY, MZ - .28);
    for (const [yy, rr] of [[.13, .123], [.2, .142], [.3, .089]]) K.mesh(new T.CylinderGeometry(rr, rr, .012, 28, 1, true), K.plain(0x7a2a1c, { rough: .7, side: T.DoubleSide }), MX + .7, MY + yy, MZ - .28); /* painted bands */
    // the ivory game box: twenty squares on its lid (a block of three by four and an arm of eight), five of them with rosettes; a hunt on its long side
    const GBX = MX + .08, GBZ = MZ + .3; K.mesh(new T.BoxGeometry(.29, .08, .075), ivory, GBX, MY + .04, GBZ);
    { const cv = document.createElement('canvas'); cv.width = 580; cv.height = 150; const c = cv.getContext('2d'); c.fillStyle = '#ece1bd'; c.fillRect(0, 0, 580, 150); c.strokeStyle = '#8a744a'; c.lineWidth = 3; const cell = 46, ox = 14, oy = 6;
      const sq = (i, j) => { c.strokeRect(ox + i * cell, oy + j * cell, cell, cell); }; for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) if (j === 1 || i < 4) sq(i, j);
      for (const [i, j] of [[0, 0], [0, 2], [3, 1], [7, 1], [11, 1]]) { const x = ox + (i + .5) * cell, y = oy + (j + .5) * cell; c.lineWidth = 2; for (let k = 0; k < 8; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * Math.PI / 4) * 9, y + Math.sin(k * Math.PI / 4) * 9, 7, 3.4, k * Math.PI / 4, 0, 7); c.stroke(); } c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.stroke(); c.lineWidth = 3; }
      const tx9 = new T.CanvasTexture(cv); tx9.colorSpace = T.SRGBColorSpace; K.mesh(new T.PlaneGeometry(.288, .0745), K.formed(new T.MeshStandardMaterial({ map: tx9, roughness: .6, metalness: 0 })), GBX, MY + .0806, GBZ).rotation.x = -Math.PI / 2;
      const cs = document.createElement('canvas'); cs.width = 580; cs.height = 160; const d = cs.getContext('2d'); d.fillStyle = '#e4d8b2'; d.fillRect(0, 0, 580, 160); d.strokeStyle = '#a8966c'; d.fillStyle = '#d8cba2'; d.lineWidth = 2.4; /* low relief: faint lines */ d.strokeRect(6, 6, 568, 148);
      const beast = (x, y, s, horn) => { d.beginPath(); d.ellipse(x, y, 26 * s, 10 * s, -.12, 0, 7); d.fill(); d.stroke(); d.beginPath(); d.moveTo(x - 18 * s, y + 6 * s); d.lineTo(x - 32 * s, y + 22 * s); d.moveTo(x - 10 * s, y + 8 * s); d.lineTo(x - 2 * s, y + 24 * s); d.moveTo(x + 14 * s, y + 6 * s); d.lineTo(x + 30 * s, y + 20 * s); d.moveTo(x + 20 * s, y + 4 * s); d.lineTo(x + 38 * s, y + 12 * s); d.moveTo(x - 24 * s, y - 6 * s); d.lineTo(x - 38 * s, y - 16 * s); if (horn) { d.moveTo(x - 38 * s, y - 16 * s); d.lineTo(x - 30 * s, y - 30 * s); d.moveTo(x - 38 * s, y - 16 * s); d.lineTo(x - 46 * s, y - 28 * s); } d.stroke(); };
      beast(70, 52, 1, 1); beast(150, 104, 1, 0); beast(230, 54, .9, 1); beast(300, 108, 1, 1); beast(380, 70, 1.1, 0);
      d.beginPath(); d.arc(520, 112, 26, 0, 7); d.stroke(); for (let k = 0; k < 4; k++) { d.beginPath(); d.moveTo(520 - Math.cos(k * Math.PI / 4) * 26, 112 - Math.sin(k * Math.PI / 4) * 26); d.lineTo(520 + Math.cos(k * Math.PI / 4) * 26, 112 + Math.sin(k * Math.PI / 4) * 26); d.stroke(); } d.strokeRect(492, 60, 60, 30); d.beginPath(); d.moveTo(492, 86); d.lineTo(420, 80); d.moveTo(524, 60); d.lineTo(524, 28); d.arc(524, 22, 7, 1.57, 7.85); d.moveTo(524, 40); d.lineTo(486, 34); d.stroke();
      const ts9 = new T.CanvasTexture(cs); ts9.colorSpace = T.SRGBColorSpace; K.mesh(new T.PlaneGeometry(.288, .078), K.formed(new T.MeshStandardMaterial({ map: ts9, roughness: .6, metalness: 0 })), GBX, MY + .04, GBZ + .0378); }
    pitch9(K, 268, .25, -10, Math.PI / 2);
    // every other house of the town: plain boxes in the twenty blocks, inside the line of the wall
    const EX = [[-47, -1, -200, -176], [-38.5, -2, -84, -50], [-42, -2, -28, -9], [4, 27, -40, -20], [-62, -22, 30, 64], [-167, -150, -18, -2]];
    const keep = (x, z, r) => inside(x, z, 8 + r) && !EX.some((e) => x > e[0] - r && x < e[1] + r && z > e[2] - r && z < e[3] + r);
    let count = 4; for (let k = 0; k < 10; k++) for (const [x0, x1] of [[-176, -3.5], [3.5, 202]]) count += townField(K, { x0, x1, z0: -200 + 38 * k + 2.5, z1: -200 + 38 * (k + 1) - 2.5, bx: x1 - x0, bz: 33, st: 0, streets: false, keep }).length;
    K.person({ at: [.6, 40], walk: [[.6, 160], [.6, 20], [.4, -60]], speed: .9 }); K.person({ at: [-.8, -50], walk: [[-.8, -180], [-.6, -60], [-20, -48]], speed: .85, woman: true }); K.person({ at: [-30, 28], walk: [[-150, 28], [-60, 28], [-2, 28.4]], speed: .8 });
    K.animal('donkey', { at: [1.2, 60], h: 1.3, walk: [[1.2, 172], [1.2, 80], [1, 6]], speed: .8 }); K.person({ at: [2.2, 61], walk: [[2.2, 173], [2.2, 81], [2, 7]], speed: .8 });
    for (const [x, z, s] of [[-230, -120, 2], [246, -80, 1.8], [-226, 150, 2.1], [240, 170, 1.7], [-40, -250, 2], [60, 252, 1.9]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 6.6, cut: null, shadowR: 400,
      labels: [[-169, 9, -70, 'The town wall, with towers: stone slabs up to 3.5 m long', 'note', 1500], [-167, 10, -10, 'Gates on the north, west and south', 'note', 1500], [0, 7, 110, 'One main street, nine streets across it: twenty blocks', 'note', 1500], [BX, BH + 3, BZ - 24, 'A house of cut stone, 32.5 by 28.5 m: far the largest', 'note', 900],
        [F0X + 19, 5.5, F0Z - 2, 'The "Fortress": copper is worked here', 'note', 300], [F0X + IU, 1.6, F0Z + IV - .4, 'Copper cast in the shape of an ox hide', 'note'], [TX, 2.4, TZ, 'Tombs in open ground among the houses', 'note', 300], [0, 22, -130, 'The whole town: about 400 by 350 m', 'note', 1500], [0, 22, 60, 'A town, not a burial ground: the tombs lie among its houses', 'note', 1500],
        [GX - .32, 1.16, GZ, 'Lay in a pit inside this house: 55 cm tall', 'note'], [GX + .36, .9, GZ, 'Stood in another shrine: 35 cm, on a small ingot', 'note'], [GX - .66, .5, GZ, '', 'note'],
        [WX, .52, WZ - .1, 'Three lines on clay, found in a room of this building', 'note'], [WX + .15, .52, WZ + .13, '', 'note'],
        [182, 8, 10, 'No wall was found on the east side', 'note', 1500], [IX + 4, 9, IZ - 12, 'The shrine of the god on the ingot', 'note', 900],
        [MX - .42, .2, MZ - .36, 'Gold: a band for the forehead, a sheet for the mouth, pins, beads', 'note'], [MX + .5, .5, MZ - .3, 'Silver, faience, bronze and painted pottery', 'note'], [MX - .5, .1, MZ + .42, '', 'note'], [GBX, .2, GBZ - .02, 'The ivory game box: twenty squares on its lid, a hunt on its side', 'note'], [TX, 7, TZ - 8, 'About 100 tombs opened in 1896, 28 more in 1930', 'note', 300], [268, 5, -75, 'For size: a football pitch, 105 by 68 m', 'note', 1500]],
      note: { film: 'the tone of stone and mud, the light and the shadows.', recorded: 'a town about 400 m from north to south and 350 m from east to west, on a grid turned about 7 degrees west of north: one main street crossed by nine evenly spaced streets, twenty blocks, a road round the inside of the wall; a wall of stone slabs up to 3.5 m long, with towers, rounded on the west and south, none found on the east; gates on the north, west and south; the buildings of cut stone west of the main street, the great house 32.5 by 28.5 m and far the largest; at the north end the building where copper was worked, of many rooms with round furnaces, with two tombs before its entrance; the shrine of the god on the ingot east of the street, a hall of about 16 by 9 m; about 2,000 tombs, most of them chambers, in open ground between the houses; in them gold bands for the forehead, gold over the mouth, gold pins, beads of gold and carnelian, gifts of gold, silver, faience and ivory, vessels of pottery and bronze, and an ivory game box for the game of twenty squares, with a hunt carved on its side; a bronze figure 55 cm tall found in a pit in the great house, and one of about 35 cm with a horned helmet, greaves, an oval shield and a spear, standing on a copper ingot; a clay tablet of 1525 to 1425 BC found in a room of the building at the north end, only its top part left, with 21 signs on its face and 2 on its edge.', assumed: 'the exact line of the wall (after a sketch plan), its height and the mud brick on its slabs, the number and places of its towers, the width of the streets, which cross street leads to the west gate, every ordinary house and where it stood, the size of the second building of cut stone, where in its block the shrine stood, all heights, the people. The rooms of the building at the north end follow a plan of its first level; it is drawn without its roofs, and the use of the round installation in its middle room is not known to us. The two bronze figures are modelled by eye from one museum photograph each, in the colour of new bronze (today both are green); they stand side by side on a bench outside the great house only so that they can be seen and compared. The gifts of a tomb are set out on a mat beside a shaft only for the picture (in the tombs they lay round the dead, who are not shown); their sizes and the forms of the vessels are assumed, and the hunt on the game box is only sketched. The clay tablet is drawn whole; its size, the bench and which room it lay in are assumed, and its signs are plain strokes, not the real ones. The town is drawn as after its rebuilding of about 1200 BC; the lagoon beside it is not drawn.' },
      update() { if (fire) fire.material.color.setHSL(.07, 1, .55 + Math.sin(performance.now() / 130) * .06); },
    };
  },
  // FILM EDITION (24.12.2026): the bronze pieces with the dedication of the "Governor of the New City" (memory "Tyre, the New City and Assyria", second sentence).
  // Read (Wikipedia "Baal Lebanon inscription"): "found in Limassol, Cyprus in eight bronze fragments in the 1870s"; "purchased in 1874-75 by a Limassol merchant
  // named Laniti" "from a scrap metal dealer, who did not know of their previous provenance"; Renan's title speaks of "huit fragments de pateres de bronze" (pieces of
  // shallow bowls); kept in the "Cabinet des Medailles, Paris"; "Phoenician inscription from the 8th century BC"; six pieces were joined by Renan into one line,
  // two have "no certain placement".
  // Shown: the drawing of the joined pieces published in 1883 (I. Taylor, The Alphabet; public domain, file on Wikimedia Commons "Baal Lebanon inscription
  // reconstructed.png"), laid on shapes of bronze traced from it, so the letters are the real ones. Assumed: the size (about 36 cm across all six: my estimate from
  // Renan's plate of 1877, which is marked natural size), the thickness, the colour of the bronze, the cloth and the stone under them.
  bronzebowl(K) {
    const T = K.THREE, W = 670, H = 311, sc = .36 / W;
    K.mesh(new T.BoxGeometry(.9, .1, .6), K.mat('rubble', .9, .6, { tile: 1, color: 0xe6dcc6 }), 0, .05, 0); K.mesh(new T.BoxGeometry(.52, .006, .3), K.plain(0x3d2f2a, { rough: 1 }), 0, .103, 0); K.shadow(0, 0, .5, .3);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.fillStyle = '#b89152'; c.fillRect(0, 0, W, H);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; const im = new Image(); im.onload = () => { c.globalCompositeOperation = 'multiply'; c.drawImage(im, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; tex.needsUpdate = true; }; im.src = 'film/img/baal-lebanon-1883.png';
    const mat = K.formed(new T.MeshStandardMaterial({ map: tex, roughness: .5, metalness: .3 }));
    const pieces = [[[22, 186], [133, 100], [188, 160], [197, 185], [75, 213], [45, 212]], [[133, 100], [203, 61], [206, 120], [206, 178], [160, 128]], [[203, 61], [255, 47], [313, 55], [323, 98], [300, 150], [278, 197], [207, 178]], [[313, 55], [380, 61], [453, 91], [441, 139], [395, 119], [350, 100], [323, 98]], [[453, 91], [505, 111], [554, 140], [521, 171], [500, 151], [455, 136], [441, 139]], [[554, 140], [600, 165], [636, 196], [629, 209], [560, 197], [512, 187], [521, 171]], [[199, 211], [367, 211], [367, 241], [199, 241]], [[385, 211], [537, 213], [537, 243], [385, 241]]];
    pieces.forEach((pts, n) => { const sh = new T.Shape(); pts.forEach((q, i) => { const x = (q[0] - W / 2) * sc, y = (H / 2 - q[1]) * sc; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }); sh.closePath();
      const g = new T.ExtrudeGeometry(sh, { depth: .0025, bevelEnabled: false }), pos = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (sc * W) + .5, pos.getY(i) / (sc * H) + .5); uv.needsUpdate = true; g.rotateX(-Math.PI / 2);
      K.mesh(g, mat, 0, .1065 + (n % 2) * .0004, n > 5 ? .012 : 0); });
    return {
      top: .3, cut: null,
      labels: [[0, .11, -.145, 'Eight pieces of bronze bowls, with Phoenician letters under the rim', 'note'], [.1, .11, .07, 'Two more pieces: where they belong is not certain', 'note'], [-.13, .11, .115, 'The letters read: "Governor of the New City, servant of Hiram"', 'note']],
      note: { film: 'the light.', recorded: 'eight pieces of bronze bowls bought in 1874 to 1875 by a merchant of Limassol from a dealer in scrap metal who did not know where they came from; Phoenician letters of the 8th century BC; six pieces joined into one line by the scholar who published them, two of no certain place; kept in Paris.', assumed: 'the size of the pieces (about 36 cm across the six, our estimate from the plate of 1877), their thickness and the colour of the bronze, the cloth and the stone. The letters are those of the drawing published in 1883.' },
      update() {},
    };
  },
  // FILM EDITION (24.12.2026): Idalion, the walled settlement on its western hill (memory "Two towns by the copper hills", second sentence).
  // Read (Wikipedia "Swedish Cyprus Expedition", section Idalion, word for word): "The acropolis was fortified with a rampart made of mud-brick on a stone foundation.
  // The fortification followed the natural formation of the hill and was therefore curved. It had three gates, The north, west, and west side gate."; "The houses were
  // made of mud-brick walls on a rubble foundation. The floors were rammed earth and the roofs were probably made of reed and mud."; rooms "rectangular in Late Cypriote
  // III B and C"; "the houses were not built as a complex although separate rooms with a cult house in the center, surrounded by storehouses and a house for the priest
  // and chief of the city, was recognized. Inside the cult room, the archaeologists found a small altar and a deposit of carbonized vegetables, terracotta bulls,
  // terracotta jugs that were probably used for libations". Wikipedia "Idalion": the "complete excavation of the upper portion of the West Acropolis (Ambelleri)";
  // "Periods 1-3 were dated to the Late Cypriote III (1200-1050 BC)". Looked at: the expedition's photograph "Akropolen fran oster" (a table hill with steep sides).
  // Assumed: the height of the hill and the size of its top (no page read gives them; the expedition's photographs name squares G to L and 4 to 8, so the dug top is
  // at least six squares by five), the height and thickness of the wall, where its gates stand, the number of houses, their sizes and places, every height.
  idalion(K) {
    const T = K.THREE, H = 24, A = 36, B = 28, dark = K.plain(0x1d1610, { rough: 1 });
    const hill = K.mesh(tint9(new T.LatheGeometry([[A + 64, -1.2], [A + 40, H - 23.5], [A + 28, H - 19], [A + 16, H - 11], [A + 4, H - 2.5], [A, H - .05], [0, H - .05]].map((q) => new T.Vector2(q[0], q[1])), 72)), ground9(K, 380, 76, 9), 0, 0, 0); hill.scale.z = B / A;
    const topG = K.mesh(new T.CircleGeometry(A - .4, 64), K.mat('earth', 2 * A, 2 * A, { tile: 5, color: 0xd9cdb4, normal: false }), 0, H + .02, 0); topG.rotation.x = -Math.PI / 2; topG.scale.y = B / A;
    // the curved wall: mud brick on a stone foundation, three gates (north, west, and one more on the west side)
    const a = A - 2.6, b = B - 2.6, N = 76, segs = [], gates = [-Math.PI / 2, Math.PI, Math.PI - .62], P = (t) => [a * Math.cos(t), b * Math.sin(t)];
    for (let i = 0; i < N; i++) { const t0 = i / N * Math.PI * 2, t1 = (i + 1) / N * Math.PI * 2, tm = (t0 + t1) / 2; if (gates.some((g) => Math.abs(Math.atan2(Math.sin(tm - g), Math.cos(tm - g))) < .05)) continue; const p0 = P(t0), p1 = P(t1); segs.push([(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), Math.atan2(-(p1[1] - p0[1]), p1[0] - p0[0])]); }
    const st = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('rubble', 3, 1, { tile: 2.4, color: 0xf3ecdc }), segs.length), mb = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('mud', 3, 2.6, { tile: 3.4, color: 0xeedcba }), segs.length), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
    segs.forEach(([x, z, l, ry], i) => { Q.setFromAxisAngle(Y, ry); V.set(x, H + .5, z); S.set(l + .3, 1, 2.6); M.compose(V, Q, S); st.setMatrixAt(i, M); V.set(x, H + 2.3, z); S.set(l + .3, 2.6, 2.1); M.compose(V, Q, S); mb.setMatrixAt(i, M); });
    st.frustumCulled = mb.frustumCulled = false; K.add(st); K.add(mb);
    for (const g of gates) for (const s of [-1, 1]) { const t = g + s * .085, q = P(t); K.mesh(new T.BoxGeometry(2.6, 4.4, 2.6), K.mat('mud', 2.6, 4.4, { tile: 3.4, color: 0xe6d3b0 }), q[0], H + 2.2, q[1]).rotation.y = -t; }
    // separate one-room houses of mud brick on rubble footings, flat roofs of reed and mud
    const house = (x, z, w, d, h, rot, col) => { const g = new T.Group(); g.position.set(x, H, z); g.rotation.y = rot; K.add(g); const put = (geo, m, px, py, pz) => { const me = new T.Mesh(geo, m); me.position.set(px, py, pz); g.add(me); return me; };
      put(new T.BoxGeometry(w + .16, .5, d + .16), K.mat('rubble', w, .5, { tile: 1.6 }), 0, .25, 0); put(new T.BoxGeometry(w, h - .5, d), K.mat('mud', w, h, { tile: 3.4, color: col || 0xeedcba }), 0, .5 + (h - .5) / 2, 0);
      put(new T.BoxGeometry(w + .3, .2, d + .3), K.mat('mud', w, d, { tile: 2.6, color: 0xcdb98f }), 0, h + .1, 0); put(new T.BoxGeometry(w - .2, .05, d - .2), K.mat('mud', w, d, { tile: 4.4, color: 0xdccba6 }), 0, h + .22, 0); put(new T.BoxGeometry(.8, 1.5, .1), dark, w * .16, .78, d / 2 + .03); };
    house(0, 0, 6.6, 4.6, 3.3, 0, 0xf2e2c2); house(-7.2, -5.2, 4, 3.2, 2.6, .3); house(7.6, -4.6, 3.8, 3.4, 2.6, -.4); house(6.2, 6.6, 4.2, 3, 2.6, 2.8); house(-10.5, 6, 9, 5.6, 3.4, .15);
    let count = 5; for (let i = 0; i < 17; i++) { const t = i / 17 * Math.PI * 2 + .2, rr = i % 2 ? .72 : .5, x = (A - 6) * rr * Math.cos(t), z = (B - 6) * rr * Math.sin(t); if (Math.hypot(x, z) < 13 || (Math.abs(x + 10.5) < 7.5 && Math.abs(z - 6) < 5.5) || gates.some((g) => Math.hypot(x - P(g)[0], z - P(g)[1]) < 9)) continue; house(x, z, 4.8 + K.rnd() * 1.8, 3.6 + K.rnd(), 2.6 + K.rnd() * .5, -t + Math.PI / 2 + (K.rnd() - .5) * .6); count++; }
    K.mesh(new T.BoxGeometry(.7, .55, .55), K.mat('rubble', .7, .55, { tile: 1, color: 0xf3ecdc }), 1.2, H + .28, 3.6); // an altar stone is also drawn before the door, so that the cult house can be told apart (the recorded altar stood inside)
    for (const [x, z, f, w] of [[2.4, 4.6, 200, 0], [-.6, 4.2, 150, 1], [-12, -1, 60, 0], [10, 1.5, -80, 1], [-3, -12, 20, 0], [14, -8, 250, 1], [-20, 4, 90, 0]]) K.person({ at: [x, z], y: H, face: f, woman: !!w });
    K.person({ at: [0, -B + 8], y: H, walk: [[0, -B + 6], [-3, -10], [2, 6]], speed: .8 });
    for (const [x, z, s] of [[-120, -30, 2], [118, -50, 1.8], [-110, 60, 2.1], [112, 70, 1.7], [-20, -105, 2], [40, 108, 1.9]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: H + 6, cut: null, shadowR: 150,
      labels: [[0, H + 6.5, -2, 'The cult house in the middle: inside, a small altar, clay bulls and jugs', 'note', 400], [-A + 1, H + 5.5, 2, 'A curved wall of mud brick on stone, with three gates', 'note', 400], [15, H + 5, 12, 'Separate houses of mud brick; roofs probably of reed and mud', 'note', 400], [-A - 20, 13, -8, '', 'note', 400]],
      note: { film: 'the tone of the mud, the light and the shadows.', recorded: 'on the western hill of Idalion (Ambelleri) a settlement that began towards the end of the Bronze Age; a curved rampart of mud brick on a stone foundation that follows the hill, with three gates (north, west, and a side gate on the west); houses of mud brick on rubble foundations, floors of rammed earth, roofs probably of reed and mud, standing apart from each other; in the middle a cult house with a small altar, burnt plants, bulls and jugs of fired clay, and round it storehouses and a house for the priest and chief.', assumed: 'the height of the hill and the size of its top, the height and thickness of the wall and where exactly its gates stand, the number of houses (' + count + ' are drawn), their sizes and places, all heights, the people. The altar stone before the door of the cult house is ours: the recorded altar stood inside.' },
      update() {},
    };
  },
  // FILM EDITION (24.12.2026): the large limestone figure of Lemba where it was found. Read (ancientcyprus.com, "Lemba-Lakkous", word for word): "The figure is of
  // limestone and 36 cm high"; "It is flat, with outstretched arms, a long neck and a tilted oval head with eyes in relief, a rectangular nose and an incised hairline";
  // "its splayed base cannot hold it upright"; "The Lemba Lady lay on its back against the wall in the earth-floored part of the building, behind storage jars, one of
  // which had fallen over it"; Building 1: about 6 or 7 m across, "probably circular", only its eastern part survives; "A radiating groove lined with pebbles divided
  // the surviving part into two"; "On one side the floor was earth; on the other it was paved with a thick plaster"; "a cache of stone axes".
  // Assumed: which stretch of the wall, the number and form of the jars, the height of the wall as drawn, that the building is shown open and whole.
  lembalady(K) {
    const T = K.THREE, TAU = Math.PI * 2, R = 3.4, stone = () => K.mat('rubble', 1, 1, { tile: 1.4 }), mud = () => K.mat('mud', 1, 1, { tile: 3, color: 0xeedcba }), lime = K.plain(0xe3dac3, { rough: .95 });
    arcWall(K, R, .5, 0, .5, .35, TAU - 1.5, stone()); arcWall(K, R - .04, .42, .5, 1.15, .5, TAU - 1.7, mud());
    const half = (a0, a1, m, y) => { K.mesh(new T.CircleGeometry(R - .5, 40, a0, a1 - a0), m, 0, y, 0).rotation.x = -Math.PI / 2; }; half(0, TAU, K.mat('mud', 6, 6, { tile: 4, color: 0xa88b62, normal: false }), .035); half(-.55, 1.35, K.mat('mud', 6, 6, { tile: 4, color: 0xf6efdc, normal: false }), .05);
    for (let i = 0; i < 26; i++) { const t = .5 + i * .092; K.mesh(new T.DodecahedronGeometry(.05 + K.rnd() * .02, 0), stone(), Math.cos(1.35) * t, .06, -Math.sin(1.35) * t); } // the groove with its pebbles
    // the figure, 36 cm, flat on its back, head to the wall
    const g = new T.Group(); g.position.set(-1.5, .05, -1.72); g.rotation.y = .72; K.add(g); const sh = new T.Shape();
    [[-.052, 0], [-.05, .018], [-.04, .05], [-.05, .1], [-.062, .14], [-.05, .185], [-.045, .205], [-.115, .212], [-.12, .236], [-.05, .25], [-.02, .258], [-.017, .3], [-.03, .318], [-.034, .338], [-.022, .357], [0, .36], [.022, .357], [.034, .338], [.03, .318], [.017, .3], [.02, .258], [.05, .25], [.12, .236], [.115, .212], [.045, .205], [.05, .185], [.062, .14], [.05, .1], [.04, .05], [.05, .018], [.052, 0]].forEach((q, i) => (i ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]))); sh.closePath();
    const bg = new T.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelThickness: .008, bevelSize: .006, bevelSegments: 3 }); bg.rotateX(-Math.PI / 2); g.add(new T.Mesh(bg, lime));
    const bit = (geo, x, y, z) => { const m = new T.Mesh(geo, lime); m.position.set(x, y, z); g.add(m); }; for (const q of [-1, 1]) { const e = new T.SphereGeometry(.0055, 10, 8); bit(e, q * .012, .038, -.336); const b = new T.SphereGeometry(.013, 12, 8); b.scale(1, .5, 1); bit(b, q * .02, .036, -.226); } bit(new T.BoxGeometry(.007, .009, .02), 0, .04, -.33); bit(new T.BoxGeometry(.003, .004, .09), 0, .037, -.05);
    // the storage jars in front of it, one fallen across
    const jar = new T.LatheGeometry([[0, 0], [.1, 0], [.21, .12], [.25, .28], [.2, .44], [.11, .52], [.12, .6], [.1, .6], [.09, .52], [0, .5]].map((q) => new T.Vector2(q[0], q[1])), 26), jm = () => K.plain(0xe0cda6, { rough: .8, side: T.DoubleSide }), red = K.plain(0x8a3520, { rough: .8, side: T.DoubleSide });
    for (const [x, z, k] of [[-.62, -2.44, .92], [-2.3, -.92, 1], [-.02, -2.5, .85], [-2.5, -.3, .9]]) { K.mesh(jar, jm(), x, .04, z).scale.setScalar(k); for (const [yy, rr] of [[.2, .236], [.3, .252], [.4, .217]]) K.mesh(new T.CylinderGeometry(rr * k, rr * k, .018, 26, 1, true), red, x, .04 + yy * k, z); }
    const fj = K.mesh(jar, jm(), -.8, .23, -1.78); fj.scale.setScalar(.86); fj.rotation.order = 'YXZ'; fj.rotation.set(0, .22, Math.PI / 2);
    for (let i = 0; i < 7; i++) { const a = K.mesh(new T.CapsuleGeometry(.022, .07, 4, 10), K.plain([0x5d6a5a, 0x6b6e66, 0x4e5a52][i % 3], { rough: .5 }), 1.2 + (i % 3) * .1, .075, -1.55 - Math.floor(i / 3) * .1); a.rotation.set(Math.PI / 2, 0, .3 + i * .5); a.scale.z = .6; } // the stone axes
    K.person({ at: [1.7, .7], face: 235 });
    for (const [x, z, k] of [[-9, -6, 2], [8, -8, 1.8], [-10, 7, 2]]) K.prop('shrub_04', x, z, k, K.rnd() * 6);
    return { top: 2, cut: null, shadowR: 45,
      labels: [[-1.72, .34, -2.02, 'Limestone, 36 cm high: found lying on its back', 'note'], [-.6, .78, -2.36, 'Storage jars stood before it; one had fallen over it', 'note'], [1.4, .3, -1.7, 'A store of stone axes', 'note'], [.3, 1.5, -3.3, 'A round building, 6 or 7 m across', 'note']],
      note: { film: 'the light and the shadows.', recorded: 'a figure of limestone 36 cm high, flat, with outstretched arms, a long neck and a tilted oval head, found lying on its back against the wall of a building, behind storage jars, one of them fallen over it; the building probably round, 6 or 7 m across, its floor half earth and half plaster, divided by a groove lined with pebbles; a store of stone axes. It stood apart, about 100 m from the houses.', assumed: 'which stretch of the wall it lay at, the number, form and painting of the jars, the height of the wall. Only the eastern part of the building survives; it is drawn whole and open. The figure is modelled from the description, not from a cast. The person gives the scale.' }, update() {} };
  },
  // FILM EDITION (24.12.2026): the buried hoard of Kissonerga. Read (ancientcyprus.com, "Kissonerga", word for word): "a pit 1 by 1.5 m and 0.36 m deep, Unit 1015",
  // beneath "the floor of Building 994"; "Against its south side stood a stack of vessels, and in and around the lowest of them lay figurines and other objects"; "a
  // model of a round building, with its doorway, a door that could be taken out, a central hearth and low ridges on the floor"; "Its walls were painted inside, but
  // ... covered with an unfired buff slip"; "ten limestone figures and nine of pottery"; "a large triton shell, a model stool with four legs, a pierced clay cone,
  // pestles, pounders, rubbing stones ..."; about 3000 BC. Assumed: the size of the model and of the figures, their forms (plain shapes), where each lay.
  hoard(K) {
    const T = K.THREE, TAU = Math.PI * 2, U = .7, clay = (c = 0xc08a5c) => K.plain(c, { rough: .85, side: T.DoubleSide }), lime = () => K.plain(0xe3dac3, { rough: .95 }), dirt = () => K.mat('earth', 1.6, 1.6, { tile: 1.2, color: 0xb89c74, normal: false });
    const fl = new T.Shape(); fl.absarc(0, 0, 3.1, 0, TAU, false); const ho = new T.Path(); ho.moveTo(-.75, -.5); ho.lineTo(-.75, .5); ho.lineTo(.75, .5); ho.lineTo(.75, -.5); ho.closePath(); fl.holes.push(ho);
    const fg = new T.ShapeGeometry(fl, 48); K.mesh(fg, K.mat('mud', 1, 1, { tile: 2.6, color: 0xf3ead4, normal: false }), 0, 0, 0).rotation.x = -Math.PI / 2; // the plastered floor of the later building, opened over the pit
    const sl = K.mesh(new T.CylinderGeometry(3.5, 7.5, U, 48, 1, true), K.mat('grass', 34, 4, { tile: 4, color: new T.Color(1.03, .97, .83), normal: false }), 0, -U / 2, 0); void sl;
    arcWall(K, 3.5, .45, -.05, .55, .2, TAU - 2.2, K.mat('rubble', 1, 1, { tile: 1.4 }));
    for (const [w, h, x, z, ry] of [[1.5, .36, 0, -.5, 0], [1.5, .36, 0, .5, Math.PI], [1, .36, -.75, 0, Math.PI / 2], [1, .36, .75, 0, -Math.PI / 2]]) K.mesh(new T.PlaneGeometry(w, h), dirt(), x, -h / 2, z).rotation.y = ry; K.mesh(new T.PlaneGeometry(1.5, 1), dirt(), 0, -.355, 0).rotation.x = -Math.PI / 2;
    // the model of a round house: a low clay ring with a doorway, its door beside it, a hearth and ridges
    const BX = -.08, BZ = .16, BY = -.35, D0 = .5, wall = new T.LatheGeometry([[0, 0], [.17, 0], [.215, .1], [.225, .17], [.213, .17], [.2, .1], [.158, .014], [0, .014]].map((q) => new T.Vector2(q[0], q[1])), 60, D0 / 2, TAU - D0); K.mesh(wall, clay(0xd2ae7c), BX, BY, BZ).rotation.y = Math.PI; K.mesh(new T.CylinderGeometry(.165, .165, .014, 40), clay(0xd2ae7c), BX, BY + .007, BZ);
    const dr = K.mesh(new T.BoxGeometry(.09, .012, .13), clay(0xb9925f), BX + .33, BY + .012, BZ - .02); dr.rotation.y = .4; K.mesh(new T.CylinderGeometry(.03, .034, .012, 4), clay(0x9a5a34), BX, BY + .02, BZ); for (const a of [.7, 2.4]) { const rd = K.mesh(new T.BoxGeometry(.11, .012, .012), clay(0xb9925f), BX + Math.cos(a) * .1, BY + .02, BZ + Math.sin(a) * .1); rd.rotation.y = -a; }
    const fig = new T.LatheGeometry([[0, 0], [.02, .002], [.022, .016], [.013, .04], [.017, .062], [.02, .072], [.009, .082], [.0075, .1], [.011, .108], [.01, .12], [0, .126]].map((q) => new T.Vector2(q[0], q[1])), 14), arm = new T.CapsuleGeometry(.005, .05, 3, 8);
    const man = (x, y, z, k, ry, lie, m) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(lie ? -1.45 : 0, ry, 0, 'YXZ'); g.scale.setScalar(k); const b = new T.Mesh(fig, m); g.add(b); const a = new T.Mesh(arm, m); a.position.y = .07; a.rotation.z = Math.PI / 2; g.add(a); K.add(g); };
    let nf = 0; for (let i = 0; i < 12; i++) { const a = i * 2.4, rr = .035 + (i % 4) * .032, pot = i % 2; man(BX + Math.cos(a) * rr, BY + .03 + (i % 3) * .022, BZ + Math.sin(a) * rr, .8 + (i % 5) * .1, a, i % 4 !== 1, pot ? clay(0xb5764a) : lime()); nf++; }
    for (const [x, z, a, pot] of [[.34, .3, .3, 1], [.42, .1, 1.4, 0], [-.42, .28, 2.2, 0], [-.46, .02, .8, 1], [.2, -.14, 2.7, 0], [-.2, -.16, 1.1, 1], [.5, .34, .1, 0]]) { man(x, BY + .02, z, 1.1, a, 1, pot ? clay(0xb5764a) : lime()); nf++; }
    // the tiny stool, the triton shell, the pierced cone, rubbing stones, the stack of bowls against the south side
    { const g = new T.Group(); g.position.set(-.33, BY, -.26); g.rotation.y = .5; K.add(g); const m = clay(0xa9683f); const t = new T.Mesh(new T.BoxGeometry(.075, .012, .06), m); t.position.y = .045; g.add(t); for (const x of [-1, 1]) for (const z of [-1, 1]) { const l = new T.Mesh(new T.CylinderGeometry(.006, .005, .042, 7), m); l.position.set(x * .029, .021, z * .022); g.add(l); } }
    { const g = new T.Group(); g.position.set(.3, BY + .06, -.27); g.rotation.set(0, -.35, 0); K.add(g); const m = K.plain(0xd9b489, { rough: .45 }); for (let i = 0; i < 9; i++) { const rr = .062 * Math.pow(.76, i), b = new T.Mesh(new T.SphereGeometry(rr, 16, 12), m); b.scale.set(.8, 1, 1); b.position.x = -.06 + .27 * (1 - Math.pow(.78, i)); g.add(b); } const mo = new T.Mesh(new T.SphereGeometry(.04, 14, 10), K.plain(0xe9c7a4, { rough: .4 })); mo.scale.set(1.25, .6, .85); mo.position.set(-.085, -.01, .034); g.add(mo); }
    K.mesh(new T.ConeGeometry(.025, .07, 14), clay(0xa9683f), .03, BY + .035, -.33); for (const [x, z, k] of [[-.58, -.3, 1], [-.6, .4, .8], [.6, -.12, .9], [.1, -.4, .7]]) K.mesh(new T.SphereGeometry(.045 * k, 14, 10), K.plain(0x7d7a70, { rough: .8 }), x, BY + .028, z).scale.set(1.5, .7, 1);
    const bw = new T.LatheGeometry([[0, 0], [.07, 0], [.15, .05], [.19, .13], [.182, .13], [.143, .056], [.066, .01], [0, .01]].map((q) => new T.Vector2(q[0], q[1])), 34); for (let i = 0; i < 4; i++) K.mesh(bw, clay([0xe0cda6, 0xa7492e, 0xd8bf94, 0x9c4028][i]), .55, BY + i * .062, .3).scale.setScalar(.72 - i * .03);
    K.person({ at: [-1.6, -1.1], face: 40 }); for (const [x, z, k] of [[-12, -8, 2], [12, -9, 1.8]]) K.prop('shrub_04', x, z, k, K.rnd() * 6, -U);
    return { top: 1.4, lift: U, cut: null, shadowR: 45,
      labels: [[BX - .02, -.1, BZ - .24, 'A clay model of a round house, packed with figures', 'note'], [.36, -.1, -.4, 'A large sea shell', 'note'], [-.42, -.16, -.4, 'A tiny stool', 'note'], [.62, .02, .42, 'The pit: 1 by 1.5 m, 36 cm deep', 'note']],
      note: { film: 'the light and the shadows.', recorded: 'a pit 1 by 1.5 m and 36 cm deep under the floor of a building; in it a stack of vessels and a clay model of a round building with its doorway, a door that can be taken out, a hearth and ridges on its floor; ten figures of limestone and nine of pottery, a large triton shell, a model stool with four legs, a pierced clay cone, pestles and rubbing stones; about 3000 BC.', assumed: 'the size of the model (45 cm as drawn) and of the figures, their forms (plain shapes, not copies), where in the pit each thing lay. The model was painted inside and the painting covered over before it was buried; it is drawn plain.' }, update() {} };
  },
  // FILM EDITION (24.12.2026): Souskiou, the village of the figure makers. Read word for word (preview of E. Peltenburg, D. Bolger, L. Crewe (eds), Figurine Makers of
  // Prehistoric Cyprus, Oxbow 2019, at everand.com; a press report of the dig of 2007 at megalithic.co.uk; P. Croft's chapter 17 at the Archaeology Data Service):
  // "The 1 km long narrow ridge, flanked by the Dhiarizos and Vathyrkakas rivers" "terminates in a spur at the confluence of the two"; "with precipitous falls of 100 m
  // down to the valley floor" (Dhiarizos side); "a 1.4 ha ... settlement"; "settlement is confined to the crown and gentler slopes facing away from, and so hidden from,
  // the Dhiarizos"; "A declivity, the Saddle ... neatly divides it into two sections"; "The Laona cemetery existed on the Laona ridge some 280 m NE of the settlement";
  // "Another three were placed on the other side of the Vathyrkakas gorge"; "carved series of terraces on which to place their houses"; "multiple inhumations were
  // interred in deep rock-cut tombs"; "people chose to found a new settlement at Souskiou about 3400 BC"; waste of the figures lay "throughout the settlement".
  // The ridge runs from north-east to south-west: the scene is turned so (+x = north-east, +z = south-east, the side of the Vathyrkakas).
  // Assumed: the exact form of the ridge and of the gorge, how deep the Saddle is, the number of houses and tombs and where each stood, round houses of the size known
  // from Lemba and Kissonerga (one curved and one straight wall are recorded here), the size of the tomb mouths; how deep the shafts are is not said on a page read.
  souskiou(K) {
    const T = K.THREE, L = 100, F = -L + .12, X0 = -560, X1 = 760, Z0 = -230, Z1 = 500, sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    K.group.rotation.y = Math.PI / 4;
    const y9 = (x, z) => { const zz = z - Math.sin(x / 90) * 6, crest = -9 * Math.exp(-(((x - 150) / 42) ** 2)) - 5 * sm(300, 560, x) - 3 * sm(-150, -380, x); let h = crest;
      if (zz < -14) { const d = -zz - 14; h -= d < 22 ? d * .4 : 8.8 + (d - 22) * 1.28; } else if (zz > 14) { const d = zz - 14; h -= d < 92 ? d * .28 : 25.8 + (d - 92) * .74; h = Math.max(h, z > 176 ? Math.min(-62, -88 + Math.max(0, z - 206) * .6) - Math.max(0, z - 372) * .5 : -88); }
      if (x < -390) h -= (-390 - x) * 1.05; if (x > 560) h -= (x - 560) * .62;
      const q = sm(-128, -104, x) * (1 - sm(104, 128, x)) * sm(8, 16, zz) * (1 - sm(92, 104, zz)); if (q > 0) { const st = 2.3, t = (h - crest) / st, f = Math.floor(t), rr = t - f; h += (crest + st * (f + sm(.02, .3, rr) ) - h) * q; }
      const e = Math.min(x - X0, X1 - x, z - Z0, Z1 - z); return Math.max(F, h) - (e < 30 ? (30 - e) * .12 : 0); };
    hill9(K, axis9(X0, X1, -132, 132, 2.4, 13), axis9(Z0, Z1, 0, 112, 1.3, 9), y9, 5);
    { const a = [], b = []; for (let x = X0 + 34; x <= X1 - 34; x += 14) { a.push([x, F, -168 + Math.sin(x / 70) * 12]); if (x > -430 && x < 640) b.push([x, Math.max(F, y9(x, 197 + Math.sin(x / 60) * 4)), 197 + Math.sin(x / 60) * 4]); } water9(K, a, 6, .2); water9(K, b, 2.6, .35); }
    // the houses, on the terraces and along the crown
    const units = []; for (let gz = -4; gz <= 92; gz += 8.1) for (let gx = -100; gx <= 100; gx += 11.5) { const x = gx + (K.rnd() - .5) * 5, d = K.rnd() < .2 ? 7 + K.rnd() * 1.4 : 4 + K.rnd() * 2.4, z = gz + (K.rnd() - .5) * 1.6 + Math.sin(x / 90) * 6; if (K.rnd() < .42 || units.some((u) => Math.hypot(u[0] - x, u[1] - z) < (u[2] + d) / 2 + .9)) continue; units.push([x, z, d, (K.rnd() - .5) * .8]); }
    roundField(K, units, y9);
    // the cemetery on the same ridge, about 280 m to the north-east: the mouths of the tombs in the rock
    const CX = 285, mouths = []; for (let i = 0; i < 90 && mouths.length < 44; i++) { const x = CX + (K.rnd() - .5) * 74, z = Math.sin(x / 90) * 6 + (K.rnd() - .5) * 24; if (Math.hypot(x - CX, z - 2) < 4.2 || mouths.some((q) => Math.hypot(q[0] - x, q[1] - z) < 3.4)) continue; mouths.push([x, z, K.rnd() * 3.1, .8 + K.rnd() * .4]); } mouths.push([CX - 1.4, 2.6, .3, 1.05]);
    { const ho = new T.InstancedMesh(new T.CircleGeometry(.62, 22), new T.MeshBasicMaterial({ color: 0x1c1613, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -90 }), mouths.length), rim = new T.InstancedMesh(new T.TorusGeometry(.7, .1, 6, 22), K.mat('rubble', 4, .4, { tile: 1.4, color: 0xf3ecdc }), mouths.length), sl = new T.InstancedMesh(new T.CylinderGeometry(.72, .76, .16, 9), K.mat('rubble', 2, 2, { tile: 1.8, color: 0xe9e0cc }), mouths.length);
      const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), E = new T.Euler(); mouths.forEach(([x, z, a, k], i) => { const y = y9(x, z); E.set(-Math.PI / 2, 0, a); Q.setFromEuler(E); S.set(k * 1.25, k, k); V.set(x, y + .07, z); M.compose(V, Q, S); ho.setMatrixAt(i, M); V.y = y + .05; M.compose(V, Q, S); rim.setMatrixAt(i, M); E.set(0, a, 0); Q.setFromEuler(E); S.set(k * 1.2, 1, k); V.set(x + Math.cos(a) * 1.7 * k, y9(x + Math.cos(a) * 1.7 * k, z - Math.sin(a) * 1.7 * k) + .08, z - Math.sin(a) * 1.7 * k); M.compose(V, Q, S); sl.setMatrixAt(i, M); });
      for (const m of [ho, rim, sl]) { m.frustumCulled = false; K.add(m); } }
    // beside one tomb: small cross figures of picrolite on a flat stone, before they are laid with the dead
    const cy = y9(CX, 0), pic = K.plain(0x86b39a, { rough: .5 }); const sb = K.mesh(new T.BoxGeometry(.9, .12, .55), K.plain(0xd8ccb2, { rough: 1 }), CX + .6, cy + .06, 1); sb.rotation.y = .5;
    for (const [dx, dz, k, a] of [[-.24, -.06, 1.2, .2], [0, .1, 1.5, -.3], [.24, -.04, 1, .8], [.02, -.15, .8, 1.3]]) { const g = new T.Group(); g.position.set(CX + .6 + dx, cy + .13, 1 + dz); g.rotation.y = .5 + a; g.scale.setScalar(k * 1.3); K.add(g); const u = new T.Mesh(new T.BoxGeometry(.028, .014, .11), pic), w = new T.Mesh(new T.BoxGeometry(.075, .014, .026), pic); w.position.z = -.012; g.add(u, w); }
    for (const [x, z, f, w] of [[CX + 1.9, .2, 260, 1], [CX - 2.6, .6, 90, 0], [CX - 3.2, 1.9, 60, 1]]) K.person({ at: [x, z], y: y9(x, z), face: f, woman: !!w });
    for (const [x, z, f, w] of [[-20, 3, 120, 0], [-17, 4, 200, 1], [30, 2, 40, 0]]) K.person({ at: [x, z], y: y9(x, z), face: f, woman: !!w });
    pitch9(K, 330, -61.8, 262, 0);
    return {
      top: 5, lift: L, cut: null, shadowR: 330,
      labels: [[0, 13, 30, 'Souskiou: about 1.4 hectares of houses on terraces', 'note', 1400], [CX, 12, 0, 'The cemetery, about 280 m along the same ridge', 'note', 1400], [-210, 9, 0, 'A narrow ridge, 1 km long', 'note', 1400], [430, -40, -70, 'On this side the rock falls 100 m to the river Dhiarizos', 'note', 1400], [330, -52, 214, 'For size: a football pitch, 105 by 68 m', 'note', 1400],
        [CX - 1.4, cy + 1.1, 2.6, 'The mouth of a tomb: several people were buried in each', 'note', 200], [CX + .7, cy + .75, .8, 'Cross figures were laid beside the dead', 'note', 200], [0, 12, 10, 'The village, on the other side of the Saddle', 'note', 600]],
      note: { film: 'the light and the shadows.', recorded: 'a village founded about 3400 BC on a narrow ridge 1 km long between two rivers, its rock falling 100 m on the side of the Dhiarizos; finds spread over 1.4 hectares, only on the crown and on the gentler slopes that face away from the river; houses on terraces cut into the hillside; waste from the making of picrolite figures all over the village; a cemetery about 280 m to the north-east on the same ridge and three more across the gorge; several people buried in each of the deep tombs cut into the rock.', assumed: 'the exact form of the ridge and the gorge, how many houses stood at one time (' + units.length + ' are drawn) and where, round houses of the size known from Lemba, their flat roofs, how many tombs there were (' + mouths.length + ' mouths are drawn) and how wide, the slabs beside them. How deep the shafts go is not said on a page we read. The three cemeteries across the gorge are not drawn, nor are the dead.' }, update() {} };
  },
  // FILM EDITION (24.12.2026): Tenta, the small village beside the large one. Read word for word (ancientcyprus.com, "Kalavasos-Tenta"; Wikipedia "Tenta, Cyprus"): "a small
  // natural hill on the west side of the lower Vasilikos valley"; its summit "about 20 m above the valley floor beside it"; "The Vasilikos river runs about 100 m to the
  // east"; "The excavated village covers only about 0.26 ha"; "About 60 (Period 4) rising to about 120, at most 150"; "approximately 40 to 45 structures were excavated";
  // houses "round or oval", inner diameters "about 3.5 m in Structure 55 and 2.5 m in Structure 27", walls 25 to 75 cm; "quite dense, with narrow passageways";
  // Structure 14: "three concentric walls with an outer diameter of 12.32 m, a central space about 4.2 m across", at the summit, "A ring wall round it enclosed an open
  // yard with an entrance on the south-east"; "In Period 4 the village was enclosed by a wall"; "Outside it on the south a ditch ... about 1.65 m deep".
  // Assumed: where each house stands, the course and height of the wall, the form of the hill, flat roofs ("Whether the roofs were flat or sometimes domed is uncertain").
  tenta(K) {
    const T = K.THREE, TAU = Math.PI * 2, L = 20, F = -L + .12, sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const y9 = (x, z) => { const R = Math.hypot(x, z * 1.05), east = sm(0, 60, x); let h = -.6 * sm(3, 13, R) - 6.2 * sm(12, 34, R) - 13.2 * sm(30 + 4 * (1 - east), 84 - 14 * east, R); const an = Math.atan2(z, x), so = sm(.35, .7, an) * (1 - sm(2.5, 2.9, an)); h -= 1.65 * so * sm(34, 35.2, R) * (1 - sm(37.4, 38.8, R)); const e = Math.min(170 - Math.abs(x), 170 - Math.abs(z)); return Math.max(F, h) - (e < 24 ? (24 - e) * .13 : 0); };
    hill9(K, axis9(-170, 170, -42, 42, 1.4, 8), axis9(-170, 170, -42, 42, 1.4, 8), y9, 5);
    { const w = []; for (let z = -152; z <= 152; z += 9) w.push([116 + Math.sin(z / 40) * 7, F, z]); water9(K, w, 3.4, .16); }
    const stone = (a, b) => K.mat('rubble', a || 1, b || 1, { tile: 1.6, color: 0xf0e7d4 }), mud = () => K.mat('mud', 1, 1, { tile: 3.4, color: 0xeedcba });
    // the building at the top: three walls one inside the other
    for (const [rr, t, h] of [[6.16, .7, 2.3], [4.55, .55, 2.9], [2.7, .6, 3.6]]) { arcWall(K, rr, t, -.9, .9, 0, TAU, stone()); arcWall(K, rr - .03, t - .06, .9, h, 0, TAU, mud()); }
    for (const [rr, h] of [[6.22, 2.3], [4.6, 2.9], [2.76, 3.6]]) K.mesh(new T.CylinderGeometry(rr, rr, .2, 36), K.mat('mud', rr * 2, rr * 2, { tile: 3.6, color: 0xd6c4a0 }), 0, h + .1, 0); K.mesh(new T.BoxGeometry(.8, 1.4, .5), K.plain(0x1d1610, { rough: 1 }), 4.1, .3, 4.35).rotation.y = Math.PI / 4 + .05; K.shadow(0, 0, 9, .3);
    arcWall(K, 11.2, .55, -1.6, .75, -.62, TAU - .98, stone()); // the ring wall of its yard, open to the south-east
    const units = []; for (const [rr, n] of [[15.6, 13], [21.2, 18], [26.8, 21]]) for (let i = 0; i < n; i++) { if (units.length >= 43 || K.rnd() < .1) continue; const an = i / n * TAU + rr, d = K.rnd() < .22 ? 4.8 + K.rnd() * .9 : 3.2 + K.rnd() * 1.3, q = rr + (K.rnd() - .5) * 1.2, x = Math.cos(an) * q, z = Math.sin(an) * q; if (units.some((u) => Math.hypot(u[0] - x, u[1] - z) < (u[2] + d) / 2 + .15)) continue; units.push([x, z, d, Math.atan2(x, z) + (K.rnd() - .5) * 1.6]); }
    roundField(K, units, y9);
    // the village wall, on the south and east as far as it was traced, and round the rest as assumed
    { const seg = [], n = 74, M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0); for (let i = 0; i < n; i++) { const an = i / n * TAU; if (Math.abs(an - 1.1) < .07) continue; seg.push(an); } const wm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), K.mat('rubble', 3, 3, { tile: 2.4, color: 0xf2ece0 }), seg.length);
      seg.forEach((an, i) => { const x = Math.cos(an) * 32, z = Math.sin(an) * 31; Q.setFromAxisAngle(Y, -an + Math.PI / 2); V.set(x, y9(x, z) + .1, z); S.set(3, 3.2 + K.rnd() * .3, 1.2); M.compose(V, Q, S); wm.setMatrixAt(i, M); }); wm.frustumCulled = false; K.add(wm); }
    for (const [x, z, f, w] of [[8.4, 5, 120, 0], [7.6, 6.2, 200, 1], [-8.6, 3, 40, 1], [2, 13.2, 180, 0], [21, 34, 220, 0]]) K.person({ at: [x, z], y: y9(x, z), face: f, woman: !!w });
    pitch9(K, -112, F + .2, 30, Math.PI / 2);
    return { top: 5, lift: L, cut: null, shadowR: 120,
      labels: [[0, 7, 0, 'At the top: a building of three walls, one inside the other, 12 m across', 'note', 700], [14, 1, 26, 'The whole village: about a quarter of a hectare', 'note', 700], [30, 0, -14, 'A wall round the village', 'note', 700], [116, F + 5, -10, 'The river Vasilikos', 'note', 700], [-112, F + 4, -36, 'For size: a football pitch, 105 by 68 m', 'note', 700]],
      note: { film: 'the light and the shadows.', recorded: 'a village of about a quarter of a hectare on a small hill 20 m above the valley floor; 40 to 45 round or oval buildings dug, close together with narrow passages, most only 2.5 to 3.5 m across inside; at the top a building of three walls one inside the other, 12.3 m across, in a walled yard; a wall round the village and a ditch on the south; 60 people at first, later 120, never more than 150.', assumed: 'where each house stands, the course of the wall except on the south and east, its height, the exact form of the hill, flat roofs (whether they were flat or domed is not certain), the people.' }, update() {} };
  },
  // FILM EDITION (24.12.2026): the first sanctuary of Aphrodite at Old Paphos. Read word for word (ancientcyprus.com, "Paphos"): "The first monumental sanctuary had two parts:
  // an open court, the temenos, and a covered hall beside it", about 1200 BC; "The west wall survives for its whole length of 28.0 m, the south wall for 4.50 m"; upright
  // blocks "up to 5.0 m long and 2.0 m high"; the hall "measured 23.80 by 11.50 m". Wikipedia "Paphos (ancient city-state)": "an open courtyard (temenos) enclosed by a
  // perimeter wall of massive ashlar blocks", "a hall that held a central conical baetyl which is thought to have symbolized the goddess".
  // Assumed: the breadth of the court, on which side of it the hall stands, its doors, pillars and height (drawn open, without its roof), the size of the stone, the people.
  paphos(K) {
    const T = K.THREE, ash = ashlarMaker(K), W = 21, D = 28, floor = (w, d, x, z, c) => { K.mesh(new T.PlaneGeometry(w, d), K.mat('mud', w, d, { tile: 4, color: c, normal: false }), x, .045, z).rotation.x = -Math.PI / 2; };
    floor(W, D, 0, 3, 0xe2d3b2); floor(23, 11, 0, -17.2, 0xf1e6cc);
    const slab = (x, z, l, ry) => { const m = K.mesh(new T.BoxGeometry(l - .06, 2, .62), K.plain(0xe0d2b2, { rough: .92 }), x, 1, z); m.rotation.y = ry; K.mesh(new T.BoxGeometry(l - .02, .36, .9), ash(l, .36), x, .18, z).rotation.y = ry; };
    for (let i = 0; i < 6; i++) slab(-W / 2, 3 - D / 2 + (i + .5) * D / 6, D / 6, Math.PI / 2); for (let i = 0; i < 6; i++) slab(W / 2, 3 - D / 2 + (i + .5) * D / 6, D / 6, Math.PI / 2); for (const x of [-8.3, -4.1, 4.1, 8.3]) slab(x, 3 + D / 2, 4.2, 0);
    const HX = 23.8, HZ = 11.5, cz = -17.2, h = 3.1; for (const [w, d, x, z] of [[HX, .9, 0, cz - HZ / 2 + .45], [.9, HZ - 1.8, -HX / 2 + .45, cz], [.9, HZ - 1.8, HX / 2 - .45, cz], [9.6, .9, -7.1, cz + HZ / 2 - .45], [9.6, .9, 7.1, cz + HZ / 2 - .45]]) K.mesh(new T.BoxGeometry(w, h, d), ash(Math.max(w, d), h), x, h / 2, z);
    for (const x of [-8.5, -4.6, 4.6, 8.5]) for (const z of [-1.9, 1.9]) { K.mesh(new T.BoxGeometry(.62, 2.7, .62), ash(.62, 2.7), x, 1.35, cz + z); K.mesh(new T.BoxGeometry(.95, .3, .95), ash(.95, .3), x, 2.85, cz + z); }
    K.mesh(new T.CylinderGeometry(.95, 1.1, .4, 28), ash(4, .4), 0, .2, cz - .6); K.mesh(new T.LatheGeometry([[.42, 0], [.4, .25], [.31, .7], [.2, 1.05], [.09, 1.2], [0, 1.23]].map((q) => new T.Vector2(q[0], q[1])), 26), K.plain(0x4d5148, { rough: .5 }), 0, .4, cz - .6);
    K.shadow(0, cz, 15, .25); K.shadow(0, 3, 17, .16);
    for (const [x, z, f, w] of [[-1.2, cz + 1.8, 170, 1], [1.3, cz + 2.1, 195, 0], [-5, 2, 30, 1], [-3.8, 2.7, 210, 0], [5.6, 8, -40, 1], [2, 21, 180, 0], [3.1, 21.6, 180, 1]]) K.person({ at: [x, z], face: f, woman: !!w }); K.person({ at: [0, 12], walk: [[0, 14], [.4, 2], [-.5, -8]], speed: .7, woman: true });
    K.prop('planter_pot_clay', -1.9, cz - .4, 1.5, .4); K.prop('jug_01', 1.8, cz - .2, 1.4, 1); for (const [x, z, k] of [[-26, -14, 2], [27, -20, 1.8], [-24, 18, 2.1], [25, 20, 1.9]]) K.prop('shrub_04', x, z, k, K.rnd() * 6);
    return { top: 3.6, cut: null, shadowR: 60,
      labels: [[-W / 2, 2.4, 10, 'The court: upright blocks up to 5 m long and 2 m high', 'note', 200], [9, 5.4, cz - 7, 'The hall: 23.8 by 11.5 m', 'note', 200], [.4, .2, cz + 5.2, 'In the hall: a stone in the shape of a cone stood for the goddess', 'note', 200]],
      note: { film: 'the light and the shadows.', recorded: 'a sanctuary of about 1200 BC in two parts: an open court walled with upright cut blocks up to 5 m long and 2 m high, its west wall 28 m long, and a covered hall of 23.8 by 11.5 m beside it; a stone in the shape of a cone, thought to have stood for the goddess.', assumed: 'the breadth of the court, on which side of it the hall stood, the doors, pillars and height of the hall, the size of the stone and its base, the people.' }, update() {} };
  },
  // FILM EDITION (24.12.2026; owner: "Why didnt you do Amathus? Any source you have that you could reproduce you should do that"): Amathus about 700 BC.
  // Read whole (ancientcyprus.com, "Amathus", after A. Hermary 1993 and M. Iacovou): a hill "88 m high at its top, which slopes gently down towards the sea"; the summit plateau "about 85 m",
  // "protected by limestone cliffs on three sides"; "Already in the Archaic period houses probably spread over the ground between the south-east foot of the acropolis and the shore";
  // cemeteries "to the east, north and west"; the harbour of the early city "a little inland, opposite the later agora" (Hermary's suggestion); at the highest point "a small rock-cut
  // tomb with a dromos"; the stone vase in the Louvre "1.87 m high and 3.19 m across at its widest, with a mouth 1.17 m wide", "about 13 tonnes", four handles with bulls, 7th century BC,
  // one of two in the entrance court; pierced stones round holes "to hold aniconic offerings such as stelae or posts". The French School at Athens (efa.gr; baefe/16874): the palace of the
  // end of the 9th or the beginning of the 8th century BC "below the summit of the hill", at 56 to 59 m above the sea; "La muraille faisait le tour de la ville - acropole et ville basse",
  // built between the second half of the 8th and the 7th century BC, with a west and an east gate. Looked at: the plan on the first page (after Hermary 1993, fig. 2) for the form of the
  // hill, the shore and where each thing lies: 1.8 m to a point of that picture, summit = [0, 0], x east, z south.
  amathus(K) {
    const T = K.THREE, ash = ashlarMaker(K), dark = K.plain(0x1d1610, { rough: 1 }), sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const SH = [[-1500, 640], [-900, 560], [-560, 505], [-360, 477], [-150, 455], [9, 441], [126, 409], [180, 373], [261, 315], [360, 252], [468, 216], [540, 175], [648, 144], [900, 96], [1500, 20]], shore = (x) => line9(SH, x);
    const HA = [[-170, 14], [-120, 30], [-81, 42], [-45, 62], [-27, 80], [-10, 87], [0, 88], [30, 86], [72, 80], [130, 70], [186, 60], [196, 57.4], [234, 56.6], [246, 45], [262, 40], [330, 30], [405, 17], [430, 6], [446, -6], [476, -13]], DR = [[0, 0], [7, 4], [20, 25], [45, 44], [75, 60], [125, 76], [180, 92]];
    const basin = (x, z) => Math.hypot((x - 238) / 40, (z - 306) / 30); // the inner harbour
    const alt = (x, z) => { const d = shore(x) - z; if (d < -40) return -13; const g = -13 * (1 - sm(-34, 0, d)) + .2 + 2.6 * sm(0, 24, d) + .026 * Math.max(0, d), xc = z < 120 ? 14 : 14 - 20 * sm(120, 330, z), w = line9([[-60, 26], [-10, 44], [80, 47], [200, 43], [300, 35], [390, 22]], z);
      const u = Math.abs(x - xc) - w, h1 = line9(HA, z) - line9(DR, Math.max(0, u) * (x < xc ? .92 : 1.08)), h2 = 43 - 26 * (((x - 212) / 92) ** 2 + ((z + 78) / 60) ** 2), h3 = 47 - 30 * (((x + 392) / 130) ** 2 + ((z - 150) / 170) ** 2), h4 = 62 - 34 * (((x - 760) / 170) ** 2 + ((z + 150) / 150) ** 2), n = Math.sin(x / 37) * Math.cos(z / 29) * 1.1;
      let h = Math.max(g, h1, h2 + n, h3 + n, h4 + n); const near = Math.max(h1, h2, h3, h4) - g; if (near > -5 && near < 5) h += (5 - Math.abs(near)) ** 2 / 34; const b = basin(x, z); if (b < 1.35) h = Math.min(h, -9 + 13 * sm(.78, 1.3, b)); if (Math.abs(x - 262) < 11 && d < 34 && d > -40) h = Math.min(h, -6); return h; };
    const X0 = -1180, X1 = 1240, Z0 = -520, Z1 = 700, y9 = (x, z) => { const e = Math.min(x - X0, X1 - x, z - Z0, Z1 - z); return (alt(x, z) - 4) * sm(0, 150, e) - 1.2 * (1 - sm(0, 60, e)); };
    const WALL = [[-92, 446], [-112, 392], [-116, 330], [-104, 262], [-92, 190], [-74, 110], [-60, 40], [-44, -16], [-6, -34], [42, -34], [82, -6], [112, 48], [146, 96], [222, 84], [306, 78], [402, 98], [470, 140], [478, 196]], SEA = [[478, 196], [380, 226], [292, 278]], SEA2 = [[214, 336], [126, 396], [10, 428], [-92, 446]]; const TOWN = WALL.concat(SEA.slice(1), SEA2);
    hill9(K, axis9(X0, X1, -190, 500, 6.2, 27), axis9(Z0, Z1, -110, 462, 5.2, 24), y9, 5, (x, z) => (far9(TOWN, x, z) < 6 ? 0 : in9(TOWN, x, z) ? .3 : 1) * sm(16, 46, shore(x) - z));
    // the wall round the hill and the lower town, a gate in the west and one in the east
    wall9(K, WALL, y9, { h: 6, t: 3, tower: 62, gates: [[-116, 330, 4.5], [474, 166, 4.5]] }); wall9(K, SEA, y9, { h: 5, t: 2.6, tower: 58 }); wall9(K, SEA2, y9, { h: 5, t: 2.6, tower: 58 });
    // the houses: thick between the foot of the hill and the shore, thinner up the slope
    const hs = [], PX = 4, PZ = 214; for (let i = 0; i < 2600 && hs.length < 330; i++) { const x = -96 + K.rnd() * 566, z = 74 + K.rnd() * 350, low = x > 108 || z > 330; if (!in9(TOWN, x, z) || far9(TOWN, x, z) < 8 || basin(x, z) < 1.75 || (!low && K.rnd() < .72) || (Math.abs(x - PX) < 40 && Math.abs(z - PZ) < 33) || Math.abs(z - (216 + (x - 300) * -.28)) < 4 && x > 120) continue; const st = Math.hypot(y9(x + 5, z) - y9(x - 5, z), y9(x, z + 5) - y9(x, z - 5)); if (st > 5.2) continue;
      const a = 6 + K.rnd() * 5.5, b = 5 + K.rnd() * 2.6; if (hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < (Math.max(a, b) + Math.max(q[2], q[3])) / 2 + .6)) continue; const gx = y9(x + 4, z) - y9(x - 4, z), gz = y9(x, z + 4) - y9(x, z - 4), ry = x > 118 ? -.42 + (K.rnd() - .5) * .16 : Math.atan2(-gx, -gz) + (K.rnd() - .5) * .3; hs.push([x, z, a, b, K.rnd() < .2 ? 5.2 : 3 + K.rnd() * .6, ry]); }
    boxField9(K, hs, y9);
    // the palace on its terrace, 57 m above the sea: rooms and storerooms round a court, a strong wall closing the terrace on the south
    const py = 53, bl = (w, h, d, x, z, m) => K.mesh(new T.BoxGeometry(w, h, d), m || ash(Math.max(w, d), h), PX + x, py + h / 2 - .6, PZ + z), rf = (w, d, x, z, h) => { K.mesh(new T.BoxGeometry(w + .5, .3, d + .5), K.mat('mud', w, d, { tile: 2.6, color: 0xc9b48e }), PX + x, py + h - .45, PZ + z); };
    for (const [w, h, d, x, z] of [[46, 6.4, 8, 0, -10], [8, 5.6, 17, -19, 2.5], [8, 5.6, 17, 19, 2.5], [14, 4.6, 6, -16, 13.5], [14, 4.6, 6, 16, 13.5]]) { bl(w, h, d, x, z); rf(w, d, x, z, h); } bl(16, 9, 9, 0, -10); rf(16, 9, 0, -10, 9); K.mesh(new T.PlaneGeometry(30, 17), K.mat('mud', 30, 17, { tile: 4, color: 0xe6d8b6, normal: false }), PX, py + .12, PZ + 2.5).rotation.x = -Math.PI / 2;
    for (const x of [-9, -3, 3, 9]) { K.mesh(new T.CylinderGeometry(.42, .48, 3.4, 14), ash(2, 3.4), PX + x, py + 1.7, PZ - 4.4); K.mesh(new T.BoxGeometry(1.5, .4, 1.1), ash(1.5, .4), PX + x, py + 3.6, PZ - 4.4); } K.mesh(new T.BoxGeometry(22, .4, 2.6), K.mat('mud', 22, 2.6, { tile: 2.6, color: 0xc9b48e }), PX, py + 4, PZ - 4.7); K.mesh(new T.BoxGeometry(2, 2.8, .2), dark, PX, py + 1.4, PZ - 5.5);
    for (let i = 0; i < 9; i++) K.mesh(new T.BoxGeometry(.7, .8, .15), dark, PX - 20 + i * 5, py + 4.6, PZ - 5.95); wall9(K, [[-60, 238], [-24, 243], [30, 243], [62, 236]], y9, { h: 5.4, t: 2.8, tower: 40, gates: [[PX, 243, 3.2]] });
    // the sanctuary of Aphrodite on the summit: a court, two great stone vases, an altar, standing posts, the old tomb at the highest point
    const VX = 14, VZ = 46, vy = y9(VX, VZ), lime = K.plain(0xd9ccac, { rough: .95 }); wall9(K, [[-14, 62], [44, 62], [44, 18], [-14, 18], [-14, 62]], y9, { h: 1.9, t: .8, gates: [[VX, 62, 3.4]] });
    const vase = lathe9(T, [[0, 0], [.66, 0], [.98, .14], [1.38, .5], [1.57, .86], [1.595, 1.05], [1.52, 1.27], [1.26, 1.5], [.86, 1.64], [.7, 1.7], [.68, 1.8], [.74, 1.87], [.585, 1.87], [.56, 1.72], [.7, 1.56], [0, 1.45]], 56, 70);
    for (const [x, z] of [[VX - 3.6, VZ], [VX + 3.6, VZ + .4]]) { const g = new T.Group(); g.position.set(x, y9(x, z), z); K.add(g); g.add(new T.Mesh(vase, lime)); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, hd = new T.Group(); hd.rotation.y = a; g.add(hd); const t = new T.Mesh(new T.TorusGeometry(.34, .075, 9, 20, Math.PI), lime); t.position.set(0, 1.17, 1.5); t.rotation.x = .25; hd.add(t); const bu = (w, h, d, x2, y2, z2) => { const e = new T.Mesh(new T.BoxGeometry(w, h, d), lime); e.position.set(x2, y2, z2); hd.add(e); }; bu(.34, .15, .06, 0, 1.13, 1.575); bu(.1, .11, .07, .21, 1.2, 1.56); for (const q of [-.14, -.08, .08, .14]) bu(.035, .16, .05, q, 1.0, 1.59); } K.shadow(x, z, 2.2, .3).position.y = y9(x, z) + .03; }
    K.mesh(new T.BoxGeometry(3.4, 1.1, 2), ash(3.4, 1.1), VX, y9(VX, 34) + .5, 34); for (const [x, z] of [[24, 30], [25.4, 31.2], [23.2, 32.4], [26.4, 29.4]]) K.mesh(new T.CylinderGeometry(.17, .22, 1.7, 10), lime, x, y9(x, z) + .85, z); K.mesh(new T.BoxGeometry(12, 3.6, 7), ash(12, 3.6), -2, y9(-2, 26) + 1.6, 26); K.mesh(new T.BoxGeometry(12.5, .3, 7.5), K.mat('mud', 12, 7, { tile: 2.6, color: 0xc9b48e }), -2, y9(-2, 26) + 3.5, 26); K.mesh(new T.BoxGeometry(1.4, 2.3, .15), dark, -2, y9(-2, 26) + 1.1, 29.55);
    tombs9(K, [[10, -6, .3, 5]], y9);
    // the cemeteries: east, north and west of the town
    const tb = []; for (const [x0, x1, z0, z1, n] of [[540, 760, -30, 118, 34], [90, 300, -190, -30, 26], [-330, -170, 330, 440, 24]]) for (let i = 0; i < n * 5 && tb.filter((q) => q[0] > x0 && q[0] < x1 && q[1] > z0 && q[1] < z1).length < n; i++) { const x = x0 + K.rnd() * (x1 - x0), z = z0 + K.rnd() * (z1 - z0); if (shore(x) - z < 26 || tb.some((q) => Math.hypot(q[0] - x, q[1] - z) < 9)) continue; tb.push([x, z, K.rnd() * 6.283, 4 + K.rnd() * 3.5]); } tombs9(K, tb, y9);
    // ships in the harbour and off the shore, trees and fields inland
    boat9(K, 232, -3.9, 312, .7, 13, {}); boat9(K, 251, -3.9, 300, 1.2, 11, { load: true }); boat9(K, 226, -3.9, 296, 2.3, 9, {}); boat9(K, 330, -3.9, 372, .9, 16, { sail: true, load: true }); boat9(K, 80, -3.9, 560, 1.9, 15, { sail: 0xd8b98a }); boat9(K, 470, -3.9, 420, -.5, 14, { sail: true });
    const free = (x, z) => !in9(TOWN, x, z) && far9(TOWN, x, z) > 9 && shore(x) - z > 24 && !tb.some((q) => Math.hypot(q[0] - x, q[1] - z) < 6); grove9(K, wood9(K, 950, -640, 900, -340, 440, y9, (x, z) => free(x, z) && !(Math.abs(x - 600) < 62 && Math.abs(z - 40) < 46), ['olive', 'olive', 'oak', 'bush', 'pine', 'bush']).concat(wood9(K, 90, -90, 460, 80, 420, y9, (x, z) => in9(TOWN, x, z) && basin(x, z) > 1.7 && !hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 7.5) && (Math.abs(x - PX) > 42 || Math.abs(z - PZ) > 34), ['olive', 'bush', 'oak'])));
    for (const [x, z, f, w] of [[VX - .4, VZ - 2.6, 20, 1], [VX + 1.3, VZ + 3.2, 190, 0], [VX - 6.6, VZ + 1.8, 120, 1], [VX + 6.6, VZ + 2.2, 250, 0], [VX, 36, 0, 1], [PX - 3, PZ + 4, 40, 0], [PX - 1.6, PZ + 5, 220, 1], [PX + 8, PZ + 9, 180, 0], [212, 276, 60, 0], [214, 278, 240, 1], [204, 282, 120, 0]]) K.person({ at: [x, z], y: Math.abs(x - PX) < 14 && Math.abs(z - PZ) < 12 ? py + .12 : y9(x, z), face: f, woman: !!w });
    pitch9(K, 600, 0, 40, -.18, y9);
    return {
      top: 95, yAt: y9, cut: null, shadowR: 620, shore: 4, landR: 1300, land: (x, z) => shore(x) - z > -6 && basin(x, z) > .95,
      labels: [[14, 97, 40, 'The sanctuary of Aphrodite on the summit, 88 m above the sea', 'note', 2400], [PX - 30, 76, PZ - 30, 'The palace of the kings', 'note', 2400], [330, 18, 180, 'Houses from the foot of the hill to the shore', 'note', 2400], [-104, 60, 230, 'A wall round the hill and the town', 'note', 2400], [240, 6, 318, 'The harbour', 'note', 2400], [650, 16, -40, 'Tombs outside the walls', 'note', 2400],
        [VX - 3.6, vy + 2.7, VZ, 'Cut from one block of stone: 3.2 m across, 13 tonnes', 'note', 120], [VX + 3.6, vy + 2.4, VZ, 'It held water for the rites', 'note', 120],
        [600, 14, 84, 'For size: a football pitch, 105 by 68 m', 'note', 2400], [PX, 65, PZ - 6, 'The palace, begun about 800 BC', 'note', 400], [PX + 34, 61, 243, 'A strong wall closes its terrace', 'note', 400], [14, 90, 44, 'The sanctuary of Aphrodite', 'note', 400]],
      note: { film: 'the light and the shadows.', recorded: 'a town founded on empty ground in the 11th century BC, on a hill 88 m high with cliffs on three sides that slopes down to the sea; the palace of its kings below the summit from about 800 BC; a wall round the hill and the lower town from between 750 and 600 BC, with a gate in the west and one in the east; the sanctuary of Aphrodite on the summit with two stone vases, one of them 1.87 m high, 3.19 m across and about 13 tonnes; houses between the foot of the hill and the shore; cemeteries to the east, north and west.', assumed: 'every house and street, the plan of the palace, its height and its court, the towers and the height of the wall, the buildings of the sanctuary, the place and form of the first harbour (a suggestion of the excavator), the trees, the ships and the people.' }, update() {} };
  },
  // FILM EDITION (24.12.2026): Kourion. Read whole (ancientcyprus.com, "Kourion"; Wikipedia "Kourion"): "the top of a steep-sided plateau that rises from the coastal plain of Episkopi, with
  // cliffs to the south and west falling to the sea and the beach"; "almost 1,300 yards (about 1,190 m) long and about 550 yards (about 500 m) across"; "a limestone promontory nearly 100
  // metres high"; "The plain below, watered by the Kouris river, holds the cemeteries"; Kaloriziki: tombs from the 11th century BC; Tomb 40: "the gold and enamel sceptre ..., a short gold tube
  // topped by a globe with two birds of prey, together with two bronze tripods and a bronze cauldron that held a cremation". x east, z south.
  kourion(K) {
    const T = K.THREE, sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const BL = [[-640, -40], [-520, -190], [-280, -262], [60, -250], [330, -190], [540, -70], [572, 60], [430, 168], [160, 196], [-160, 186], [-430, 140], [-600, 66], [-640, -40]], SH = [[-1600, -420], [-1050, -160], [-800, 130], [-620, 330], [-300, 402], [80, 420], [500, 470], [900, 560], [1600, 640]], shore = (x) => line9(SH, x);
    const alt = (x, z) => { const d = shore(x) - z, g = -13 * (1 - sm(-40, 0, d)) + .2 + 2.4 * sm(0, 26, d) + .02 * Math.max(0, d), inb = in9(BL, x, z), f = far9(BL, x, z), top = 88 - (x + 640) * .016 + Math.sin(x / 60) * 1.6 + Math.sin(z / 44) * 1.2, north = sm(40, -200, z); let h;
      if (inb) h = top - 5 * (1 - sm(0, 34, f)); else h = top - 5 - (f < 14 ? f * 3.4 : f < 46 ? 47.6 + (f - 14) * .9 : 76.4 + (f - 46) * .26) * (1 - north * .72) - north * f * .12; const back = 74 - 30 * (((x + 240) / 700) ** 2 + ((z + 620) / 330) ** 2); return d < -46 ? -13 : Math.max(g, h, back + Math.sin(x / 50) * 2); };
    const X0 = -1340, X1 = 1420, Z0 = -720, Z1 = 760, y9 = (x, z) => { const e = Math.min(x - X0, X1 - x, z - Z0, Z1 - z); return (alt(x, z) - 4) * sm(0, 170, e) - 1.2 * (1 - sm(0, 60, e)); };
    const river = (z) => 1010 + Math.sin(z / 150) * 46, hs = [], tb = [], cs = { x: 742, z: 150 };
    hill9(K, axis9(X0, X1, -680, 960, 11, 30), axis9(Z0, Z1, -290, 480, 7.6, 26), y9, 6, (x, z) => sm(18, 52, shore(x) - z) * (in9(BL, x, z) && x > 60 ? .35 : .95));
    { const w = []; for (let z = -660; z <= 640; z += 22) w.push([river(z), Math.max(-4.1, y9(river(z), z)), z]); water9(K, w, 9, .5); }
    for (let i = 0; i < 1500 && hs.length < 210; i++) { const x = 70 + K.rnd() * 460, z = -190 + K.rnd() * 350; if (!in9(BL, x, z) || far9(BL, x, z) < 26) continue; const a = 6 + K.rnd() * 5, b = 5 + K.rnd() * 2.6; if (hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < (Math.max(a, b) + Math.max(q[2], q[3])) / 2 + 2.4)) continue; hs.push([x, z, a, b, 3 + K.rnd() * .7, -.2 + (K.rnd() - .5) * .3]); } boxField9(K, hs, y9);
    for (let i = 0; i < 400 && tb.length < 44; i++) { const x = 670 + K.rnd() * 210, z = 40 + K.rnd() * 210; if (Math.hypot(x - cs.x, z - cs.z) < 9 || tb.some((q) => Math.hypot(q[0] - x, q[1] - z) < 10)) continue; tb.push([x, z, 1.2 + K.rnd() * .9, 5 + K.rnd() * 4]); } tb.push([cs.x - 4.2, cs.z - 3, .5, 7]); tombs9(K, tb, y9);
    // the finds of one tomb, set on a cloth beside it: the sceptre of gold and enamel, a bronze tripod and the cauldron
    const cy = y9(cs.x, cs.z), gold = K.plain(0xe0b43c, { rough: .28, metal: .5 }), bronze = K.plain(0xa77a3c, { rough: .36, metal: .5 }), blue = K.plain(0x2f5fa8, { rough: .4 }), white = K.plain(0xf1ead8, { rough: .5 }), green = K.plain(0x3f8a5c, { rough: .4 });
    K.mesh(new T.BoxGeometry(2.6, .5, 1.5), K.mat('rubble', 2.6, 1.5, { tile: 1.6, color: 0xeee4cf }), cs.x, cy + .2, cs.z); K.mesh(new T.BoxGeometry(2.3, .02, 1.25), K.plain(0x6e2a2a, { rough: 1 }), cs.x, cy + .46, cs.z);
    { const g = new T.Group(); g.position.set(cs.x - .28, cy + .49, cs.z + .22); g.rotation.set(0, .42, 0); K.add(g); const put = (geo, m, x, y, z, rx, ry, rz) => { const e = new T.Mesh(geo, m); e.position.set(x, y, z); e.rotation.set(rx || 0, ry || 0, rz || 0); g.add(e); return e; }; // 16.5 cm long as it is in the museum's cases: lying on the cloth
      put(new T.CylinderGeometry(.0085, .0085, .1, 18), gold, 0, .02, .03, Math.PI / 2); for (const z of [-.018, .0, .076]) put(new T.TorusGeometry(.0092, .0016, 8, 20), gold, 0, .02, z); put(new T.SphereGeometry(.019, 26, 18), white, 0, .021, -.036); for (let i = 0; i < 3; i++) put(new T.TorusGeometry(.0193, .0012, 7, 30), gold, 0, .021, -.036, 0, i * Math.PI / 3, 0); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + r * .26, b = -1 + r * .62; put(new T.SphereGeometry(.0034, 8, 6), [blue, green, blue, white][(i + r) % 4], Math.cos(a) * Math.cos(b) * .0185, .021 + Math.sin(b) * .0185, -.036 + Math.sin(a) * Math.cos(b) * .0185).scale.setScalar(.9); }
      for (const q of [-1, 1]) { const b = new T.Group(); b.position.set(q * .0105, .021, -.066); b.rotation.set(-Math.PI / 2 + .1, 0, q * .12); g.add(b); const bp = (geo, m, x, y, z, rz) => { const e = new T.Mesh(geo, m); e.position.set(x, y, z); e.rotation.z = rz || 0; b.add(e); return e; }; bp(new T.SphereGeometry(.0085, 14, 10), gold, 0, .002, 0).scale.set(.85, 1.5, .8); bp(new T.SphereGeometry(.0052, 12, 9), gold, q * .001, .0165, 0); bp(new T.ConeGeometry(.0022, .006, 8), bronze, q * .0062, .0163, 0, q * -1.6); for (const w of [-1, 1]) for (let i = 0; i < 4; i++) bp(new T.BoxGeometry(.0024, .0125, .0016), i % 2 ? blue : white, w * .0068, .001 - i * .0012, .001 + i * .0016 - .0024, w * .16); } }
    { const g = new T.Group(); g.position.set(cs.x + .62, cy + .47, cs.z - .06); K.add(g); const put = (geo, m, x, y, z, rx, rz) => { const e = new T.Mesh(geo, m); e.position.set(x, y, z); e.rotation.set(rx || 0, 0, rz || 0); g.add(e); return e; }; put(new T.TorusGeometry(.17, .014, 8, 34), bronze, 0, .34, 0, Math.PI / 2); put(new T.TorusGeometry(.165, .009, 8, 34), bronze, 0, .28, 0, Math.PI / 2); for (let i = 0; i < 3; i++) { const a = i * 2.094; put(new T.CylinderGeometry(.011, .015, .35, 8), bronze, Math.cos(a) * .185, .17, Math.sin(a) * .185, Math.sin(a) * -.1, Math.cos(a) * .1); put(new T.SphereGeometry(.022, 8, 6), bronze, Math.cos(a) * .2, .008, Math.sin(a) * .2); } put(new T.LatheGeometry([[0, .19], [.09, .2], [.15, .26], [.165, .34], [.158, .4], [.175, .415], [.165, .418], [.148, .4], [.15, .34], [0, .22]].map((q) => new T.Vector2(q[0], q[1])), 34), bronze, 0, 0, 0); }
    for (const [dx, dz, rr] of [[-.86, -.3, .1], [-.62, -.42, .075], [-.94, .2, .085]]) K.mesh(lathe9(T, [[0, 0], [.4, 0], [.86, .5], [1, 1.1], [.62, 1.75], [.42, 2], [.6, 2.3], [.5, 2.3], [.34, 2], [0, 1.9]].map((q) => [q[0] * rr, q[1] * rr])), K.plain(0xe4d4b0, { rough: .75, side: T.DoubleSide }), cs.x + dx, cy + .47, cs.z + dz);
    for (const [x, z, f, w] of [[cs.x - 1.9, cs.z - 1.4, 40, 1], [cs.x + 1.9, cs.z - 1.2, 310, 0], [cs.x - 3.4, cs.z + 1, 80, 0]]) K.person({ at: [x, z], y: y9(x, z), face: f, woman: !!w });
    boat9(K, 120, -3.9, 512, 1.2, 16, { sail: true, load: true }); boat9(K, 430, -3.9, 528, 1.9, 14, { sail: 0xd8b98a }); boat9(K, -260, -3.9, 470, .4, 13, {}); boat9(K, 250, -3.7, 443, 2.7, 11, {}); boat9(K, 286, -3.7, 449, 2.6, 10, {});
    const free = (x, z) => shore(x) - z > 28 && Math.abs(x - river(z)) > 14 && !hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 8) && !tb.some((q) => Math.hypot(q[0] - x, q[1] - z) < 7) && Math.hypot(x - cs.x, z - cs.z) > 8 && Math.abs(y9(x + 5, z) - y9(x - 5, z)) + Math.abs(y9(x, z + 5) - y9(x, z - 5)) < 7;
    grove9(K, wood9(K, 760, -900, 1200, -480, 500, y9, (x, z) => free(x, z) && !(Math.abs(x + 230) < 60 && Math.abs(z + 30) < 42), ['olive', 'oak', 'bush', 'pine', 'bush']).concat(wood9(K, 110, 930, 1100, -460, 480, y9, (x, z) => Math.abs(x - river(z)) > 13 && Math.abs(x - river(z)) < 46, ['oak', 'olive', 'bush']))); pitch9(K, -230, 0, -30, .1, y9);
    return {
      top: 100, yAt: y9, cut: null, shadowR: 760, shore: 4, landR: 1500, land: (x, z) => shore(x) - z > -6,
      labels: [[210, 104, -190, 'The bluff of Kourion: about 1,200 by 500 m, nearly 100 m high', 'note', 2800], [770, 14, 210, 'The first tombs, on the plain below', 'note', 2800], [1010, 12, 300, 'The river Kouris', 'note', 2800], [-230, 98, -84, 'For size: a football pitch, 105 by 68 m', 'note', 2800],
        [cs.x - .28, cy + .64, cs.z + .12, 'A sceptre of gold and enamel, with two birds of prey', 'note', 60], [cs.x + .62, cy + 1, cs.z - .1, 'A bronze cauldron on its stand', 'note', 60]],
      note: { film: 'the light and the shadows.', recorded: 'a plateau of about 1,190 by 500 m with cliffs to the south and west, nearly 100 m high; cemeteries on the plain below, watered by the river Kouris, the oldest from the 11th century BC; from one of them a sceptre of gold and enamel, topped by a globe with two birds of prey, two bronze tripods and a bronze cauldron.', assumed: 'the houses on the plateau (the town of the kings has never been found), the exact form of the plateau and the shore, where each tomb lies, the forms of the finds in detail, the trees, ships and people.' }, update() {} };
  },
  // FILM EDITION (24.12.2026): the first Salamis. Read whole (ancientcyprus.com, "Salamis"; Wikipedia "Salamis, Cyprus"): "on the north side of the mouth of the Pedieos river where it enters
  // Famagusta Bay"; "the town was confined to a rather small area around the harbour" in the 11th century BC; "The main harbour lay at the river mouth and silted up over time"; "The early town
  // had a sanctuary of a male god, with clay bull protomes, found by the French mission near the shore"; "a rich chamber tomb, T.I", about 250 vases, gold, of about 1075 BC. x east, z south.
  salamistown(K) {
    const T = K.THREE, sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, ash = ashlarMaker(K);
    const SX = [[-1500, 420], [-700, 330], [-260, 236], [-80, 214], [60, 206], [150, 236], [420, 300], [1500, 380]], shore = (z) => line9(SX, z), riv = (x) => 206 + Math.sin(x / 120) * 22 + (x > 120 ? (x - 120) * .12 : 0), bay = (x, z) => Math.hypot((x - 176) / 74, (z - 150) / 58);
    const alt = (x, z) => { const d = shore(z) - x, rd = Math.abs(z - riv(x)), n = Math.sin(x / 46) * Math.cos(z / 58) * .7; let h = -13 * (1 - sm(-44, 0, d)) + .3 + 2.6 * sm(0, 30, d) + .013 * Math.max(0, d) + n; h = Math.min(h, -4.6 + 8 * sm(9 + Math.max(0, x - 40) * .42, 34 + Math.max(0, x - 40) * .5, rd)); h = Math.min(h, -8 + 13 * sm(.8, 1.32, bay(x, z))); return d < -50 ? -13 : h; };
    const X0 = -900, X1 = 760, Z0 = -720, Z1 = 760, y9 = (x, z) => { const e = Math.min(x - X0, X1 - x, z - Z0, Z1 - z); return (alt(x, z) - 4) * sm(0, 130, e) - 1.2 * (1 - sm(0, 50, e)); }, dry = (x, z) => alt(x, z) > 1.6;
    const hs = []; for (let i = 0; i < 2600 && hs.length < 175; i++) { const a0 = K.rnd() * 6.283, rr = Math.sqrt(K.rnd()) * 175, x = 78 + Math.cos(a0) * rr * .82, z = 24 + Math.sin(a0) * rr; if (!dry(x, z) || bay(x, z) < 1.55 || shore(z) - x < 24 || Math.hypot(x - 168, z + 62) < 25 || Math.abs(x - 60 + (z - 20) * .1) < 3 || Math.abs(z - 8 - (x - 60) * .12) < 3) continue; const a = 6 + K.rnd() * 5, b = 5 + K.rnd() * 2.6; if (hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < (Math.max(a, b) + Math.max(q[2], q[3])) / 2 + .7)) continue; hs.push([x, z, a, b, K.rnd() < .14 ? 5.2 : 3 + K.rnd() * .6, .1 + (K.rnd() - .5) * .16 + (K.rnd() < .5 ? 0 : Math.PI / 2)]); }
    hill9(K, axis9(X0, X1, -150, 330, 6, 26), axis9(Z0, Z1, -190, 300, 6, 26), y9, 5, (x, z) => sm(20, 70, shore(z) - x) * (hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 16) ? .12 : 1)); boxField9(K, hs, y9);
    // the sanctuary near the shore: a walled court with an altar and masks of bulls in clay on posts
    const CX = 168, CZ = -62, cy = y9(CX, CZ); wall9(K, [[CX - 15, CZ + 13], [CX + 15, CZ + 13], [CX + 15, CZ - 13], [CX - 15, CZ - 13], [CX - 15, CZ + 13]], y9, { h: 2.2, t: .8, gates: [[CX, CZ + 13, 2.4]] }); K.mesh(new T.BoxGeometry(9, 3.6, 6), ash(9, 3.6), CX, cy + 1.6, CZ - 7.6); K.mesh(new T.BoxGeometry(9.5, .3, 6.5), K.mat('mud', 9, 6, { tile: 2.6, color: 0xd0bc96 }), CX, cy + 3.5, CZ - 7.6); K.mesh(new T.BoxGeometry(1.4, 2.3, .15), K.plain(0x1d1610, { rough: 1 }), CX, cy + 1.1, CZ - 4.55); K.mesh(new T.BoxGeometry(2.6, 1, 1.6), ash(2.6, 1), CX, cy + .5, CZ + 2);
    const clay = K.plain(0xb4683c, { rough: .85 }); for (const q of [-4, -2, 2, 4]) { K.mesh(new T.CylinderGeometry(.09, .11, 2, 8), K.plain(0x6b5038, { rough: 1 }), CX + q, cy + 1, CZ - .6); const h = K.mesh(new T.SphereGeometry(.24, 12, 9), clay, CX + q, cy + 2.2, CZ - .5); h.scale.set(.85, 1.15, .8); for (const e of [-1, 1]) K.mesh(new T.ConeGeometry(.055, .42, 8), clay, CX + q + e * .3, cy + 2.45, CZ - .5).rotation.z = -e * .75; }
    tombs9(K, [[-128, 96, 1.5, 11], [-150, 120, 1.7, 6], [-112, 128, 1.3, 6], [-166, 84, 1.6, 5], [-140, 150, 1.4, 5]], y9);
    boat9(K, 176, -3.9, 146, .5, 15, { load: true }); boat9(K, 198, -3.9, 168, .8, 13, {}); boat9(K, 154, -3.9, 160, .3, 11, {}); boat9(K, 330, -3.9, 120, 1.7, 17, { sail: true, load: true }); boat9(K, 400, -3.9, -60, 1.3, 15, { sail: 0xd8b98a }); boat9(K, 128, -3.6, 118, 2.4, 9, { mast: false }); boat9(K, 120, -3.6, 126, 2.3, 8, { mast: false });
    for (const [x, z, f, w] of [[122, 112, 90, 0], [124, 108, 70, 1], [116, 104, 110, 0], [CX - 1.4, CZ + 5, 180, 1], [CX + 1.2, CZ + 5.6, 170, 0], [CX, CZ + 15, 180, 0]]) K.person({ at: [x, z], y: y9(x, z), face: f, woman: !!w });
    grove9(K, wood9(K, 700, -640, 260, -480, 560, y9, (x, z) => dry(x, z) && shore(z) - x > 30 && Math.abs(z - riv(x)) > 20 && !hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 13) && Math.hypot(x - CX, z - CZ) > 24 && !(Math.abs(x + 260) < 60 && Math.abs(z + 40) < 44), ['olive', 'bush', 'bush', 'oak', 'olive'])); pitch9(K, -260, 0, -40, .1, y9);
    return {
      top: 9, yAt: y9, cut: null, shadowR: 420, shore: 4, landR: 1000, land: (x, z) => alt(x, z) > -2.4,
      labels: [[60, 14, -20, 'Salamis: a small town round its harbour', 'note', 1800], [176, 9, 156, 'The harbour, at the mouth of the river', 'note', 1800], [-300, 6, 214, 'The river Pedieos', 'note', 1800], [CX, 9, CZ - 8, 'A sanctuary near the shore, with masks of bulls', 'note', 1800], [-130, 8, 100, 'The first tombs: one held 250 vases and gold', 'note', 1800], [-260, 8, -84, 'For size: a football pitch, 105 by 68 m', 'note', 1800]],
      note: { film: 'the light and the shadows.', recorded: 'a town founded in the 11th century BC, a few kilometres from Enkomi, kept to a small area round its harbour at the mouth of the river Pedieos; a sanctuary of a male god near the shore, with heads of bulls in clay; a chamber tomb of the first half of the century with some 250 vases, gold rings, earrings and pendants.', assumed: 'every house and street, the outline of the shore and the harbour, the plan of the sanctuary, the trees, ships and people.' }, update() {} };
  },
  // FILM EDITION (24.12.2026): Tamassos. Read whole (ancientcyprus.com, "Tamassos"): "on the left bank of the Pediaios river", "in the copper-bearing foothills of the Troodos"; the sanctuary of
  // Aphrodite-Astarte: "a walled court, a vestibule and a cella, with the entrance on the north"; "West of the sanctuary ... lay a metalworking quarter": "furnaces, slag heaps and casting equipment";
  // the wall, "the first Cypro-Archaic"; "The tombs therefore lay just outside the inhabited area, to the north"; "old adits and slag heaps on the hill of Kokkinorotsos, 3 km south-west"; "Wooden
  // props found in the galleries"; "a slag heap 27.5 m long and 10 m high". x east, z south.
  tamassos(K) {
    const T = K.THREE, ash = ashlarMaker(K), sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, riv = (z) => 236 + Math.sin(z / 90) * 26, wood = K.plain(0x6a4d33, { rough: 1 }), dark = K.plain(0x17110d, { rough: 1 }), slagM = K.plain(0x4c403a, { rough: 1 }), cu = K.plain(0xb86a3c, { rough: .4, metal: .5 });
    const y9 = (x, z) => { const n = Math.sin(x / 34) * Math.cos(z / 41) * 1.5 + Math.sin(x / 71 + z / 63) * 1.8, h1 = 46 - 40 * (((x + 210) / 170) ** 2 + ((z - 250) / 150) ** 2), h2 = 58 - 46 * (((x + 40) / 200) ** 2 + ((z - 390) / 150) ** 2), h3 = 40 - 34 * (((x + 380) / 190) ** 2 + ((z - 60) / 180) ** 2), lvl = sm(230, 120, Math.hypot(x * .9, z)); let h = Math.max(n * (1 - lvl) + .4, h1 + n, h2 + n, h3 + n); h = Math.min(h, -2.4 + 5 * sm(5, 26, Math.abs(x - riv(z))) + Math.max(0, Math.abs(x - riv(z)) - 26) * .5); const e = Math.min(x + 640, 560 - x, z + 460, 640 - z); return h * sm(0, 130, e) - 1.4 * (1 - sm(0, 50, e)); };
    const WL = [[-122, -78], [-20, -104], [84, -92], [150, -40], [160, 40], [112, 108], [10, 130], [-92, 108], [-140, 30], [-122, -78]], hs = [], WX = -34, WZ = 34;
    hill9(K, axis9(-640, 560, -170, 260, 5, 22), axis9(-460, 640, -120, 330, 5, 22), y9, 5, (x, z) => (in9(WL, x, z) ? .08 : 1)); { const w = []; for (let z = -440; z <= 620; z += 16) w.push([riv(z), y9(riv(z), z), z]); water9(K, w, 4.4, .5); }
    for (let i = 0; i < 4200 && hs.length < 270; i++) { const x = -132 + K.rnd() * 286, z = -96 + K.rnd() * 220; if (!in9(WL, x, z) || far9(WL, x, z) < 8 || (Math.abs(x - 10) < 27 && Math.abs(z - WZ) < 27) || (Math.abs(x - WX - 4) < 30 && Math.abs(z - WZ) < 28)) continue; const a = 6 + K.rnd() * 5, b = 5 + K.rnd() * 2.4; if (hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < (Math.max(a, b) + Math.max(q[2], q[3])) / 2 + .8)) continue; hs.push([x, z, a, b, 3 + K.rnd() * .7, .16 + (K.rnd() - .5) * .14 + (K.rnd() < .5 ? 0 : Math.PI / 2)]); } boxField9(K, hs, y9);
    wall9(K, WL, y9, { h: 5.4, t: 2.8, tower: 58, gates: [[-20, -104, 4.4], [-140, 30, 4.4]] });
    // the sanctuary: a walled court, a vestibule and the room of the goddess, the way in on the north; the altar in the court
    const SX = 14, SZ = WZ; wall9(K, [[SX - 13, SZ - 17], [SX + 13, SZ - 17], [SX + 13, SZ + 17], [SX - 13, SZ + 17], [SX - 13, SZ - 17]], y9, { h: 2.6, t: .8, gates: [[SX, SZ - 17, 2.2]] }); for (const [w, h, d, z] of [[11, 4.4, 7.4, 11], [11, 3.6, 4, 5.2]]) { K.mesh(new T.BoxGeometry(w, h, d), ash(w, h), SX, y9(SX, SZ + z) + h / 2 - .2, SZ + z); K.mesh(new T.BoxGeometry(w + .5, .3, d + .5), K.mat('mud', w, d, { tile: 2.6, color: 0xd0bc96 }), SX, y9(SX, SZ + z) + h - .05, SZ + z); } K.mesh(new T.BoxGeometry(1.6, 2.4, .2), dark, SX, y9(SX, SZ + 3) + 1.2, SZ + 3.15); K.mesh(new T.BoxGeometry(2.4, 1, 1.5), ash(2.4, 1), SX, y9(SX, SZ - 4) + .5, SZ - 4);
    // the copper workshops west of it: sheds on posts, furnaces, a heap of slag, moulds and ingots
    const fires = []; for (const [x, z] of [[-13, -7], [-7, -6.6], [-1, -6.8], [-5, 9.4], [3, 9.8]]) { const X = WX + x, Z = WZ + z, y = y9(X, Z); K.mesh(new T.CylinderGeometry(.5, .72, 1.25, 18), K.mat('mud', 2, 1.2, { tile: 1.6, color: 0xc99a78 }), X, y + .6, Z); const f = K.mesh(new T.CircleGeometry(.36, 16), new T.MeshBasicMaterial({ color: 0xff8a30 }), X, y + 1.235, Z); f.rotation.x = -Math.PI / 2; fires.push(f); const b = K.mesh(new T.CircleGeometry(.17, 12), f.material, X, y + .24, Z + .725); void b; K.mesh(new T.SphereGeometry(.3, 12, 8), K.plain(0x7b5a3e, { rough: 1 }), X + 1.05, y + .2, Z + .3).scale.set(1.3, .6, .8); K.mesh(new T.CylinderGeometry(.035, .05, .8, 7), wood, X + .72, y + .25, Z + .3).rotation.z = 1.3; }
    for (const [x, z, w, d] of [[-6, -11, 21, 7.4], [0, 5.4, 15, 6.4]]) { for (const u of [-1, -.33, .33, 1]) for (const v of [-1, 1]) K.mesh(new T.CylinderGeometry(.1, .13, 3, 7), wood, WX + x + u * (w / 2 - .4), y9(WX + x, WZ + z) + 1.5, WZ + z + v * (d / 2 - .3)); K.mesh(new T.BoxGeometry(w + .9, .16, d + .7), K.mat('mud', w, d, { tile: 2.2, color: 0xbfa67a }), WX + x, y9(WX + x, WZ + z) + 3.08, WZ + z); }
    { const hp = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), slagM, 260), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), E = new T.Euler(); for (let i = 0; i < 260; i++) { const a = K.rnd() * 6.283, d = Math.sqrt(K.rnd()), X = WX - 20 + Math.cos(a) * d * 8, Z = WZ + 14 + Math.sin(a) * d * 5, k = .3 + K.rnd() * .55; E.set(a, d * 5, i); Q.setFromEuler(E); V.set(X, y9(X, Z) + (1 - d * d) * 3.1, Z); S.set(k * 1.2, k * .7, k); M.compose(V, Q, S); hp.setMatrixAt(i, M); } hp.frustumCulled = false; K.add(hp); }
    const ig = new T.CylinderGeometry(.2, .15, .09, 16); for (let i = 0; i < 26; i++) K.mesh(ig, cu, WX + 11 + (i % 6) * .46, y9(WX + 12, WZ - 2) + .06 + Math.floor(i / 12) * .1, WZ - 3 + Math.floor((i % 12) / 6) * .5);
    // a mine in the hill behind the town: the gallery with its wooden props, spoil before it, donkeys on the way down
    const MX = -148, MZ = 166, my = y9(MX, MZ); K.mesh(new T.BoxGeometry(4.6, 4.2, 3), K.mat('rubble', 4.6, 4.2, { tile: 2.6, color: 0xd9b998 }), MX, my + 1.4, MZ + 1.6); K.mesh(new T.BoxGeometry(1.9, 2.4, .3), dark, MX, my + 1.2, MZ + .02); for (const u of [-1.05, 1.05]) K.mesh(new T.CylinderGeometry(.13, .15, 2.6, 8), wood, MX + u, my + 1.3, MZ - .1); K.mesh(new T.CylinderGeometry(.13, .13, 2.7, 8), wood, MX, my + 2.6, MZ - .1).rotation.z = Math.PI / 2;
    for (const [x, z, k, c] of [[-10, -7, 4, 0xa2763f], [7, -9, 3, 0x8f6d3e], [-3, -16, 3.4, 0x9a7f58]]) { const h = K.mesh(new T.ConeGeometry(k, k * .5, 18), K.plain(c, { rough: 1 }), MX + x, y9(MX + x, MZ + z) + k * .2, MZ + z); void h; }
    const way = (p) => p.map((q) => [q[0], q[1]]); for (const [w8, x] of [[0, 0], [-7, 3], [-15, -2]]) K.animal('donkey', { at: [-96 + x, 60], h: 1.3, wait: w8, walk: way([[-138 + x, 142], [-128 + x, 108], [-96 + x, 62], [-70, 34], [-58, 26]]), speed: .9, yAt: y9 });
    for (const [x, z, f, w] of [[WX - 11.4, WZ - 5.6, 235, 0], [WX - 5.4, WZ - 5.2, 235, 0], [WX + .6, WZ - 5.4, 235, 0], [WX - 3.4, WZ + 10.8, 235, 0], [WX + 4.7, WZ + 11.2, 235, 0], [WX + 11, WZ - 4.6, 10, 0], [WX + 13.4, WZ - 4, 330, 1], [SX, SZ - 8, 0, 1], [SX + 1.6, SZ - 7.4, 350, 1], [MX - 2.6, MZ - 3, 120, 0], [MX + 2.2, MZ - 4, 260, 0]]) K.person({ at: [x, z], y: y9(x, z), face: f, woman: !!w });
    const tb = [[-70, -150, .2, 9], [-46, -158, .1, 9], [-20, -150, 0, 7], [6, -160, -.1, 8], [32, -152, .1, 7], [-96, -160, .2, 6], [58, -166, 0, 6]]; tombs9(K, tb, y9);
    grove9(K, wood9(K, 1150, -520, 460, -360, 540, y9, (x, z) => !in9(WL, x, z) && far9(WL, x, z) > 8 && Math.abs(x - riv(z)) > 9 && Math.hypot(x - MX, z - MZ + 6) > 24 && !tb.some((q) => Math.hypot(q[0] - x, q[1] - z) < 9) && !(Math.abs(x - 330) < 58 && Math.abs(z + 40) < 42) && !(x < -50 && x > -150 && z > 40 && z < 150 && Math.abs(x + 96 + (z - 62) * .5) < 12), ['pine', 'pine', 'oak', 'bush', 'olive'])); pitch9(K, 340, 0, -40, Math.PI / 2, y9);
    return {
      top: 48, yAt: y9, cut: null, shadowR: 330,
      labels: [[60, 15, -40, 'Tamassos', 'note', 1500], [WX - 4, 9, WZ - 12, 'Copper is melted and worked here', 'note', 1500], [SX, 9.5, SZ + 12, 'The sanctuary of the goddess', 'note', 1500], [MX, my + 8, MZ, 'A mine in the hill of copper', 'note', 1500], [riv(-150), 6, -150, 'The river Pediaios', 'note', 1500], [340, 8, -100, 'For size: a football pitch, 105 by 68 m', 'note', 1500], [WX - 3, 3.6, WZ - 11, 'Furnaces: the copper is melted with charcoal', 'note', 140], [WX + 12, 2, WZ - 3, 'Copper, cast and ready to go', 'note', 140]],
      note: { film: 'the light and the shadows.', recorded: 'a town on the left bank of the Pediaios, in the copper hills; a sanctuary of Aphrodite-Astarte with a walled court, a vestibule and a room of the goddess; beside it, on the west, furnaces, heaps of slag and casting equipment; a town wall; built tombs to the north; mines a few kilometres off, with wooden props in their galleries dated from the 9th century BC on.', assumed: 'every house and street, the line of the wall, the plan of the workshops, the mine so near the town, the form of the hills, the trees, animals and people.' },
      update() { const v = .55 + Math.sin(performance.now() / 130) * .06; for (const f of fires) f.material.color.setHSL(.07, 1, v); } };
  },
};
