// Round 11, piece S: the siege of Nicosia, 26 July to 9 September 1570, as a standalone scene.
// createSiege({ THREE, scene, data, groundHeight, uYear, patchMaterial, quality, labelParent, domElement })
//   data          events3d.json (or its siege1570 block); positions are metres east / NORTH, world z = -north
//   groundHeight  (x, z, year) -> y in world coordinates
//   uYear         the app's year uniform ({ value })
// Returns { group, update(year, time, camera) -> visible, from, to, stats(), dispose() }.
// Budget: 7 draw calls (4 instanced tent meshes, 1 merged props mesh, 1 merged earthworks mesh, 1 particle quad mesh).
// Nothing is drawn and nothing but two comparisons runs while the year is outside the window.
// Never drawn: bodies, fighting figures, ladders, flags, standards, banners, blood. Positions marked unknown in the data are not drawn.
import { GeoBuilder, makeEventMaterial, createParticleSystem, mulberry, smooth, win, extrude, stations, vnoise, cartTemplate } from './effects.js?v=2612191527';

export const SIEGE_START = 1570 + 206 / 365; // 26 July (Julian year of 365 days, as the data uses)
export const SIEGE_END = 1570.71;            // the camp breaks up (data: camps year_to)
const FALL = 1570.688;                       // 9 September

let styleDone = false;
function labelStyle() {
  if (styleDone || typeof document === 'undefined') return; styleDone = true;
  const s = document.createElement('style');
  s.textContent = '.ev-label{position:fixed;left:0;top:0;pointer-events:none;z-index:4;font:12px/1.25 "Segoe UI",system-ui,sans-serif;color:#f3ead6;background:rgba(28,22,14,.72);border:1px solid rgba(217,192,138,.45);padding:3px 7px;border-radius:3px;white-space:nowrap;transform:translate(-50%,-100%);display:none}.ev-label small{display:block;font-size:10.5px;color:#d8c9a2;letter-spacing:.02em}';
  document.head.appendChild(s);
}

export function createSiege({ THREE: T, scene, data, groundHeight, uYear, patchMaterial, quality, labelParent, domElement, campPos }) {
  const S = data.siege1570 || data, LOW = quality === 'low', R = mulberry(1570);
  const g = (x, z) => groundHeight(x, z, 1570.6);
  const W = (p) => [p[0], -p[1]]; // data (east, north) -> world (x, z)
  const group = new T.Group(); group.visible = false; scene.add(group);
  const mk = new GeoBuilder(T); const C = (h) => mk.col(h);
  const col = { canvas: 0xcfc2a0, madder: 0xb08c7a, olive: 0x969c7c, earth: 0x8c6f4b, earthD: 0x6c533a, spoil: 0x9b7f59, floor: 0x3a2e21, wicker: 0xa88b52, timber: 0x6b4d2e, brush: 0x82703f, iron: 0x2b2b2d, dust: 0x85704f, dark: 0x3b3226 };
  const L = {}; for (const k in col) L[k] = C(col[k]);
  const bast = {}; for (const b of S.bastions) bast[b.name.replace(/[^a-z]/gi, '').toLowerCase()] = b;
  const camp = Object.assign({}, S.camps.find((c) => c.x != null), campPos || {}); // the indicative camp position may be moved inside the rendered island (it is unknown anyway)
  const out = { drawCalls: 0, tris: 0 };

  // ------------------------------------------------------------ tents
  const poly = (b, pts, c, h) => { const ids = pts.map((p) => b.v(p[0], p[1], p[2], c)); for (let i = 1; i < ids.length - 1; i++) b.tri(ids[0], ids[i], ids[i + 1], h); };
  function ridgeTent(stripe) {
    const b = new GeoBuilder(T), hw = 1.5, hl = 2.2, wh = 1.35, rh = 2.7, c = stripe ? L[stripe] : L.canvas, s = null, hint = [0, 1.2, 0], dk = c.map((v) => v * 0.4);
    for (const z of [-hl, hl]) poly(b, [[-hw, 0, z], [hw, 0, z], [hw, wh, z], [0, rh, z], [-hw, wh, z]], c, hint);
    poly(b, [[-hw, 0, -hl], [-hw, 0, hl], [-hw, wh, hl], [-hw, wh, -hl]], c, hint); poly(b, [[hw, 0, -hl], [hw, 0, hl], [hw, wh, hl], [hw, wh, -hl]], c, hint);
    const nb = 5; for (const sx of [-1, 1]) for (let i = 0; i < nb; i++) { const z0 = -hl + 2 * hl * i / nb, z1 = -hl + 2 * hl * (i + 1) / nb; poly(b, [[sx * hw * 1.12, wh - 0.1, z0], [0, rh, z0], [0, rh, z1], [sx * hw * 1.12, wh - 0.1, z1]], (s && i % 2 === 1) ? s : c, hint); }
    poly(b, [[-0.5, 0, hl + 0.02], [0.5, 0, hl + 0.02], [0.5, 1.15, hl + 0.02], [-0.5, 1.15, hl + 0.02]], dk, [0, 0.6, -9]);
    return b;
  }
  function roundTent(stripe) {
    const b = new GeoBuilder(T), n = 10, r = 2.1, wh = 1.4, ah = 3.4, c = stripe ? L[stripe] : L.canvas, s = null, hint = [0, 1.4, 0], dk = c.map((v) => v * 0.4);
    for (let i = 0; i < n; i++) {
      const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283, x0 = Math.cos(a0) * r, z0 = Math.sin(a0) * r, x1 = Math.cos(a1) * r, z1 = Math.sin(a1) * r, ro = 1.1;
      poly(b, [[x0, 0, z0], [x1, 0, z1], [x1, wh, z1], [x0, wh, z0]], c, hint);
      poly(b, [[x0 * ro, wh - 0.1, z0 * ro], [x1 * ro, wh - 0.1, z1 * ro], [0, ah, 0]], (s && i % 3 === 0) ? s : c, hint);
    }
    poly(b, [[r - 0.02, 0, -0.45], [r - 0.02, 0, 0.45], [r - 0.02, 1.15, 0.45], [r - 0.02, 1.15, -0.45]], dk, [0, 0.6, 0]);
    return b;
  }
  const N = LOW ? 165 : 220, tents = { ridge: [], red: [], round: [], green: [] };
  const blocks = [], nb = 10, rows = LOW ? 3 : 4;
  for (let i = 0; i < nb; i++) {
    const a = i / nb * 6.283 + (R() - 0.5) * 0.12, d = 100 + (i % 2) * 14 + R() * 6, bx = camp.x + Math.cos(a) * d, by = camp.y + Math.sin(a) * d, th = a + Math.PI / 2 + (R() - 0.5) * 0.15;
    blocks.push({ x: bx, z: -by, th, cols: 5 + (R() < 0.5 ? 1 : 0), d });
  }
  const pad = new GeoBuilder(T), props = new GeoBuilder(T), fires = []; pad.ground = g; props.ground = g;
  for (const bl of blocks) {
    const ux = Math.cos(bl.th), uz = -Math.sin(bl.th), vx = -uz, vz = ux, w = (bl.cols - 1) * 7.8, hgt = (rows - 1) * 9.6;
    const tRev = SIEGE_START + 0.002 + 0.03 * R() + R() * 0.008;
    for (let r = 0; r < rows; r++) for (let c = 0; c < bl.cols; c++) {
      const lx = (c - (bl.cols - 1) / 2) * 7.8 + (R() - 0.5) * 1.0, lz = (r - (rows - 1) / 2) * 9.6 + (R() - 0.5) * 1.2, x = bl.x + ux * lx + vx * lz, z = bl.z + uz * lx + vz * lz;
      const q = R(), type = q < 0.15 ? 'red' : q < 0.3 ? 'green' : q < 0.62 ? 'round' : 'ridge', rot = Math.atan2(ux, uz) + (type === 'ridge' ? Math.PI / 2 : 0) + (R() - 0.5) * 0.12;
      tents[type].push({ x, z, rot, rev: tRev + R() * 0.012, s: 1.05 + R() * 0.3, v: 0.84 + R() * 0.26 });
    }
    // trampled ground under the block (a slightly darker, flat patch that follows the terrain)
    const cells = 4, hw2 = w / 2 + 10, hh2 = hgt / 2 + 12, ids = [];
    for (let j = 0; j <= cells; j++) for (let i2 = 0; i2 <= cells; i2++) { const lx = (i2 / cells - 0.5) * 2 * hw2, lz = (j / cells - 0.5) * 2 * hh2, x = bl.x + ux * lx + vx * lz, z = bl.z + uz * lx + vz * lz, k = 0.85 + 0.3 * vnoise(x * 0.08, z * 0.08); ids.push(pad.v(x, g(x, z) + 0.12, z, L.dust.map((v) => v * k), tRev)); }
    for (let j = 0; j < cells; j++) for (let i2 = 0; i2 < cells; i2++) { const a0 = ids[j * (cells + 1) + i2]; pad.quad(a0, a0 + 1, a0 + cells + 2, a0 + cells + 1, [bl.x, -9, bl.z]); }
    // cooking fires at the ends of the rows, horses on a picket line behind, a few carts
    for (let k = 0; k < 2; k++) { const lx = (k ? 1 : -1) * (w / 2 + 6), x = bl.x + ux * lx, z = bl.z + uz * lx; fires.push({ x, z, rev: tRev });
      for (let s = 0; s < 6; s++) { const a = s / 6 * 6.283; props.box(x + Math.cos(a) * 0.55, g(x, z), z + Math.sin(a) * 0.55, 0.28, 0.2, 0.28, a, L.dark, { rev: tRev }); }
      props.tube([x, g(x, z) + 0.02, z], [x, g(x, z) + 0.05, z], 0.62, 0.62, 7, [0.05, 0.04, 0.03], { rev: tRev }); props.tube([x, g(x, z) + 0.25, z], [x, g(x, z) + 0.7, z], 0.38, 0.33, 7, L.iron, { rev: tRev }); }
  }
  // distribute: keep the requested count
  let total = 0; const order = ['ridge', 'red', 'round', 'green']; order.forEach((k) => (total += tents[k].length));
  while (total > N) { const k = order[Math.floor(R() * 4)]; if (tents[k].length > 5) { tents[k].pop(); total--; } }
  const tentMeshes = [], tentGeo = { ridge: ridgeTent(null), red: ridgeTent('madder'), round: roundTent(null), green: roundTent('olive') };
  const dummy = new T.Object3D(), cc = new T.Color();
  const tentMat = (rev) => makeEventMaterial(T, { uYear, from: SIEGE_START, to: SIEGE_END, fadeIn: 0.006, fadeOut: 0.012, H: 3.6, vertexColors: true, rev: true, revYears: 0.002, patchMaterial });
  for (const k of order) {
    const arr = tents[k]; if (!arr.length) continue; const geo = tentGeo[k].build(false); geo.setAttribute('aRev', new T.InstancedBufferAttribute(new Float32Array(arr.map((a) => a.rev)), 1));
    const m = new T.InstancedMesh(geo, tentMat(), arr.length);
    arr.forEach((a, i) => { dummy.position.set(a.x, g(a.x, a.z), a.z); dummy.rotation.set(0, a.rot, 0); dummy.scale.set(a.s, 1, a.s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); cc.setRGB(a.v, a.v * 0.99, a.v * 0.96); m.setColorAt(i, cc); });
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.frustumCulled = false; group.add(m); tentMeshes.push(m); out.tris += arr.length * geo.index.count / 3;
  }
  out.drawCalls += tentMeshes.length;

  // ------------------------------------------------------------ props: pavilion, horses, carts (one merged mesh)
  { // the commander's pavilion with its canvas screen
    const cx = camp.x, cz = -camp.y, hint = [cx, 2, cz], rv = SIEGE_START + 0.001; props.rev = rv;
    const c = L.canvas, wc = L.canvas.map((v) => v * 0.97);
    const gy = (x, z) => g(cx + x, cz + z);
    const base = (x, y, z) => [cx + x, gy(x, z) + y, cz + z];
    // the pavilion is a group of pole tents: a tall central one with lower peaks round it and a porch peak in front (no flat box, no ornaments)
    const peak = (ox, oz, r, wh, ah, n, roofCol, door) => {
      const hnt = [cx + ox, gy(ox, oz) + 1.2, cz + oz];
      for (let i = 0; i < n; i++) {
        const a0 = i / n * 6.283 + 0.3, a1 = (i + 1) / n * 6.283 + 0.3, x0 = ox + Math.cos(a0) * r, z0 = oz + Math.sin(a0) * r, x1 = ox + Math.cos(a1) * r, z1 = oz + Math.sin(a1) * r, ro = 1.12;
        poly(props, [base(x0, 0, z0), base(x1, 0, z1), base(x1, wh, z1), base(x0, wh, z0)], wc, hnt);
        poly(props, [base(ox + (x0 - ox) * ro, wh - 0.15, oz + (z0 - oz) * ro), base(ox + (x1 - ox) * ro, wh - 0.15, oz + (z1 - oz) * ro), base(ox, ah, oz)], i % 2 ? roofCol : roofCol.map((v) => v * 0.94), hnt);
      }
      if (door) poly(props, [base(ox - 0.9, 0, oz + r + 0.03), base(ox + 0.9, 0, oz + r + 0.03), base(ox + 0.9, 2.2, oz + r + 0.03), base(ox - 0.9, 2.2, oz + r + 0.03)], L.dark, [cx + ox, gy(ox, oz) + 1, cz + oz - 9]);
      props.tube(base(ox, ah - 0.1, oz), base(ox, ah + 0.9, oz), 0.1, 0.05, 5, L.timber, { rev: rv });
    };
    peak(0, 0, 6.4, 2.9, 9.6, 10, L.madder, false);
    for (const [ox, oz] of [[-8.6, 1.5], [8.6, 1.5], [0, -8.4], [-6.4, -6.6], [6.4, -6.6]]) peak(ox, oz, 3.7, 2.4, 6.4, 8, c, false);
    peak(0, 8.6, 3.2, 2.3, 5.4, 8, c, true);
    // the screen of canvas round the yard, with a gap in front
    const yw = 19, yd = 15, seg = [[-yw, -yd, yw, -yd], [yw, -yd, yw, yd], [yw, yd, 4, yd], [-4, yd, -yw, yd], [-yw, yd, -yw, -yd]];
    for (const s of seg) { const len = Math.hypot(s[2] - s[0], s[3] - s[1]), n = Math.ceil(len / 4); for (let i = 0; i < n; i++) { const x0 = s[0] + (s[2] - s[0]) * i / n, z0 = s[1] + (s[3] - s[1]) * i / n, x1 = s[0] + (s[2] - s[0]) * (i + 1) / n, z1 = s[1] + (s[3] - s[1]) * (i + 1) / n;
      poly(props, [base(x0, 0, z0), base(x1, 0, z1), base(x1, 1.9, z1), base(x0, 1.9, z0)], c.map((v) => v * 0.95), [cx, 1, cz]); props.tube(base(x0, 0, z0), base(x0, 2.1, z0), 0.06, 0.05, 4, L.timber, { rev: rv, caps: false }); } }
    // two smaller council tents by the pavilion
    const t1 = ridgeTent(null); props.stamp(t1, cx - 28, gy(-28, 0), cz + 2, 0.2, 1.5); props.stamp(t1, cx + 30, gy(30, 0), cz - 4, -0.15, 1.5);
  }
  props.rev = SIEGE_START + 0.004;
  { // horses: standing or grazing, picket lines behind the blocks and a loose herd
    const coats = [0x4e3220, 0x6a4326, 0x8c8a82, 0x1b1816, 0x927552];
    const horse = (hex, graze) => { const b = new GeoBuilder(T), c = b.col(hex), dk = c.map((v) => v * 0.55);
      b.box(0, 0.8, 0, 0.5, 0.62, 1.5, 0, c); b.box(0, 1.2, 0.72, 0.26, 0.75, 0.3, 0, c, { rx: graze ? 1.0 : 0.55, top: 0.8 }); b.box(0, graze ? 0.55 : 1.75, graze ? 1.45 : 1.16, 0.22, 0.2, 0.55, 0, c, { rx: graze ? 1.45 : 0.95 });
      for (const sx of [-0.17, 0.17]) for (const sz of [-0.58, 0.58]) b.box(sx, 0, sz, 0.12, 0.88, 0.12, 0, dk, { top: 1.5 });
      b.box(0, 0.7, -0.78, 0.1, 0.8, 0.12, 0, dk, { rx: -0.25 }); return b; };
    const hs = []; coats.forEach((h, i) => { hs.push(horse(h, false), horse(h, true)); });
    const nH = LOW ? 48 : 72; let placed = 0;
    for (const bl of blocks.slice(0, 7)) { const ux = Math.cos(bl.th), uz = -Math.sin(bl.th), vx = -uz, vz = ux, n = Math.min(10, nH / 7 | 0);
      for (let i = 0; i < n && placed < nH; i++, placed++) { const lx = (i - (n - 1) / 2) * 1.5, lz = -(rows * 6 + 12), x = bl.x + ux * lx + vx * lz, z = bl.z + uz * lx + vz * lz; props.stamp(hs[Math.floor(R() * 10)], x, g(x, z), z, Math.atan2(vx, vz) + (R() - 0.5) * 0.25, 0.95 + R() * 0.1, null, SIEGE_START + 0.006 + R() * 0.02); } }
    while (placed < nH) { const a = R() * 6.283, d = 60 + R() * 120, x = camp.x + 60 + Math.cos(a) * d * 1.3, z = -camp.y + 120 + Math.sin(a) * d; props.stamp(hs[Math.floor(R() * 10)], x, g(x, z), z, R() * 6.283, 1, null, SIEGE_START + 0.01 + R() * 0.02); placed++; }
    const cart = cartTemplate(T), nC = LOW ? 14 : 22;
    for (let i = 0; i < nC; i++) { const bl = blocks[i % blocks.length], a = R() * 6.283, d = 30 + R() * 25, x = bl.x + Math.cos(a) * d, z = bl.z + Math.sin(a) * d; props.stamp(cart, x, g(x, z), z, R() * 6.283, 1, null, SIEGE_START + 0.004 + R() * 0.02); }
  }
  props.stamp(pad, 0, 0, 0, 0, 1);
  { const pm = new T.Mesh(props.build(true, true), makeEventMaterial(T, { base: true, uYear, from: SIEGE_START, to: SIEGE_END, fadeIn: 0.006, fadeOut: 0.012, H: 4.5, vertexColors: true, rev: true, revYears: 0.002, patchMaterial }));
    // the trampled patches share the mesh: merge them in
    pm.frustumCulled = false; group.add(pm); out.tris += props.tris; out.drawCalls++; }

  // ------------------------------------------------------------ earthworks: forts, trenches, causeways, inner works (one merged mesh)
  const E = new GeoBuilder(T), puffs = []; E.ground = g;
  const noisy = (c, x, z, a) => { const k = 1 - a + 2 * a * vnoise(x * 0.3, z * 0.3); return [c[0] * k, c[1] * k, c[2] * k]; };
  const attacked = S.bastions.filter((b) => b.attacked_1570), podo = bast.podocattaro, cost = bast.costanza;
  function fort(f, target, big) {
    const X = f.x, Z = -f.y, tx = target[0] - X, tz = target[1] - Z, tl = Math.hypot(tx, tz), fx = tx / tl, fz = tz / tl, ux = -fz, uz = fx;
    const hu = big ? 19 : 12.5, hf = big ? 13 : 9, y0 = f.year_from, loc = (u, ff) => [X + ux * u + fx * ff, Z + uz * u + fz * ff];
    const path = [loc(-hu, -hf), loc(hu, -hf), loc(hu, hf), loc(-hu, hf)], st = stations(path, 3, true);
    const sgn = ((X - st[0].x) * st[0].nx + (Z - st[0].z) * st[0].nz) > 0 ? 1 : -1, ed = L.earthD, ea = L.earth;
    const prof = [{ o: -4.6, h: 0, c: ed }, { o: -1.7, h: 2.3, c: ea }, { o: 1.0, h: 2.35, c: L.spoil }, { o: 3.1, h: 0.5, c: ea }, { o: 4.0, h: 0.05, c: ed }].map((q) => ({ o: q.o * -sgn, h: q.h, c: q.c }));
    const n = st.length; extrude(E, st, prof, g, (s) => y0 + 0.003 + 0.012 * (st.indexOf(s) / n), true);
    // gabion facing on the front and the first metres of both sides, gaps for the guns
    const gabs = [], gaps = big ? [-10, 0, 10] : [-5, 5];
    const addG = (u, ff) => { const p = loc(u, ff); gabs.push(p); };
    for (let u = -hu + 1.2; u <= hu - 1.2; u += 1.05) if (!gaps.some((q) => Math.abs(u - q) < 1.35)) addG(u, hf - 0.9);
    for (let d = 1.0; d < 9; d += 1.05) { addG(-hu + 0.9, hf - 0.9 - d); addG(hu - 0.9, hf - 0.9 - d); }
    gabs.forEach((p, i) => { const rv = y0 + 0.004 + 0.012 * (i / gabs.length), y = g(p[0], p[1]) + 1.75; E.tube([p[0], y, p[1]], [p[0], y + 1.0, p[1]], 0.43, 0.43, 6, noisy(L.wicker, p[0], p[1], 0.12), { rev: rv, capCol: L.earthD }); });
    // timber planks lining the inside of the front bank, and cheeks at the gun openings
    for (let u = -hu + 2; u <= hu - 2; u += 0.95) if (!gaps.some((q) => Math.abs(u - q) < 1.7)) { const p = loc(u, hf - 1.5); E.box(p[0], g(p[0], p[1]) + 1.0, p[1], 0.85, 1.25, 0.12, Math.atan2(ux, uz) + Math.PI / 2, noisy(L.timber, p[0], p[1], 0.15), { rev: y0 + 0.012, rx: 0 }); }
    gaps.forEach((u, gi) => { const rv = y0 + 0.014 + gi * 0.001; for (const s of [-1, 1]) { const p = loc(u + s * 1.25, hf - 0.9); E.box(p[0], g(p[0], p[1]) + 1.75, p[1], 0.22, 1.2, 0.8, Math.atan2(fx, fz), L.timber, { rev: rv }); }
      const p0 = loc(u, hf - 2.4), p1 = loc(u, hf + 1.0), gy0 = g(p0[0], p0[1]) + 2.5, gy1 = g(p1[0], p1[1]) + 2.55;
      E.tube([p0[0], gy0, p0[1]], [p1[0], gy1, p1[1]], 0.22, 0.16, 6, L.iron, { rev: rv });
      const pc = loc(u, hf - 3.2); E.box(pc[0], g(pc[0], pc[1]) + 1.6, pc[1], 0.9, 0.45, 1.8, Math.atan2(fx, fz), L.timber, { rev: rv });
      const mp = loc(u, hf + 1.2); puffs.push({ x: mp[0], z: mp[1], y: gy1, f: [fx, fz], from: y0 + 0.016 }); });
    // trodden floor inside the fort, powder barrels, a pile of round shot
    { const cells = 3, hu2 = hu - 4.5, hf2 = hf - 4.5, ids = [], rv = y0 + 0.008;
      for (let j = 0; j <= cells; j++) for (let i2 = 0; i2 <= cells; i2++) { const p = loc((i2 / cells - 0.5) * 2 * hu2, (j / cells - 0.5) * 2 * hf2); ids.push(E.v(p[0], g(p[0], p[1]) + 0.07, p[1], noisy(L.dust, p[0], p[1], 0.25), rv)); }
      for (let j = 0; j < cells; j++) for (let i2 = 0; i2 < cells; i2++) { const a0 = ids[j * (cells + 1) + i2]; E.quad(a0, a0 + 1, a0 + cells + 2, a0 + cells + 1, [X, -9, Z]); }
      for (let i = 0; i < 4; i++) { const p = loc(-hu2 + 2 + i * 1.1, -hf2 + 1.5), y = g(p[0], p[1]); E.tube([p[0], y, p[1]], [p[0], y + 0.75, p[1]], 0.32, 0.32, 6, L.timber, { rev: rv + 0.001 }); }
      for (let r2 = 0, k = 0; r2 < 3; r2++) for (let c2 = 0; c2 < 3 - r2; c2++, k++) { const p = loc(hu2 - 3 + (c2 + r2 * 0.5) * 0.5, -hf2 + 2), y = g(p[0], p[1]) + 0.12 + r2 * 0.4; E.tube([p[0], y, p[1]], [p[0], y + 0.3, p[1]], 0.2, 0.2, 5, L.iron, { rev: rv + 0.002 }); } }
    // a heap of fascines behind the fort
    for (let i = 0; i < 7; i++) { const lv = i < 4 ? 0 : i < 6 ? 1 : 2, a = (i < 4 ? i : i < 6 ? i - 4 + 0.5 : 1.5) * 0.55, p = loc(-hu - 7 + a * 0.2, -hf + 2 + a * 1.2), y = g(p[0], p[1]) + 0.25 + lv * 0.42;
      E.tube([p[0] - ux * 1.2, y, p[1] - uz * 1.2], [p[0] + ux * 1.2, y, p[1] + uz * 1.2], 0.22, 0.22, 5, L.brush, { rev: y0 + 0.01 }); }
  }
  const forts = S.forts.filter((f) => f.x != null);
  const fortList = [];
  for (const f of forts) {
    let tgt, big = false;
    if (f.id.startsWith('fort-adv-')) { const b = bast[f.id.slice(9)]; tgt = W([b.x, b.y]); }
    else { big = true; tgt = f.id === 'fort-margheriti' ? [(W([podo.x, podo.y])[0] + W([cost.x, cost.y])[0]) / 2, (W([podo.x, podo.y])[1] + W([cost.x, cost.y])[1]) / 2] : W([podo.x, podo.y]); }
    fort(f, tgt, big); fortList.push(f);
  }
  // zigzag approach trenches from each advanced fort to the edge of the ditch, growing day by day; then the causeways
  const trenchStep = LOW ? 3.4 : 2.8, fasc = [];
  for (const t of S.trenches.filter((q) => q.id.startsWith('trench-approach-'))) {
    const a = W(t.polyline[0]), z = W(t.polyline[1]), len = Math.hypot(z[0] - a[0], z[1] - a[1]), dx = (z[0] - a[0]) / len, dz = (z[1] - a[1]) / len, px = -dz, pz = dx;
    const pts = [[a[0] + dx * 12, a[1] + dz * 12]]; let k = 0; // start just outside the fort
    for (let d = 20; d < len - 6; d += 17, k++) pts.push([a[0] + dx * d + px * (k % 2 ? 7.5 : -7.5), a[1] + dz * d + pz * (k % 2 ? 7.5 : -7.5)]);
    pts.push(z);
    const st = stations(pts, trenchStep, false), S0 = t.year_from, S1 = 1570.668, tot = st[st.length - 1].s || 1;
    const prof = [{ o: -3.3, h: 0, c: L.earthD }, { o: -1.9, h: 1.4, c: L.earth }, { o: -1.0, h: 1.45, c: L.brush }, { o: -0.85, h: 0.05, c: L.floor }, { o: 0.85, h: 0.05, c: L.floor }, { o: 1.1, h: 1.0, c: L.earth }, { o: 2.0, h: 1.15, c: L.spoil }, { o: 3.5, h: 0, c: L.earthD }].map((q) => ({ o: q.o * 0.62, h: q.h, c: q.c })); // round 12: narrower from the air
    extrude(E, st, prof, g, (s) => S0 + (S1 - S0) * s.s / tot, false);
    // brushwood bundles on the parapet and spoil heaps at the bends
    for (let i = 3; i < st.length - 1; i += 4) { const s = st[i], x = s.x + s.nx * -1.45, zz = s.z + s.nz * -1.45, y = g(x, zz) + 1.5, rv = S0 + (S1 - S0) * s.s / tot + 0.001;
      E.tube([x - s.tx * 1.1, y, zz - s.tz * 1.1], [x + s.tx * 1.1, y, zz + s.tz * 1.1], 0.2, 0.2, 5, noisy(L.brush, x, zz, 0.15), { rev: rv }); }
    for (let i = 5; i < st.length - 3; i += 9) { const s = st[i], x = s.x + s.nx * 4.6, zz = s.z + s.nz * 4.6, r = 1.8 + R() * 1.2, rv = S0 + (S1 - S0) * s.s / tot; E.tube([x, g(x, zz) - 0.1, zz], [x, g(x, zz) + r * 0.5, zz], r, r * 0.3, 6, noisy(L.spoil, x, zz, 0.12), { rev: rv }); }
    // causeway: from the end of the trench to the bastion, an earth bank filling the ditch (finished by September)
    const bn = bast[t.id.slice(16)], B = W([bn.x, bn.y]), cl = Math.hypot(B[0] - z[0], B[1] - z[1]), cx = (B[0] - z[0]) / cl, cz = (B[1] - z[1]) / cl, ce = [B[0] - cx * 12, B[1] - cz * 12];
    const cs = stations([z, ce], 3, false);
    extrude(E, cs, [{ o: -4.2, h: 0, c: L.earthD }, { o: -2.7, h: 1.05, c: L.earth }, { o: 0, h: 1.4, c: L.brush }, { o: 2.7, h: 1.05, c: L.earth }, { o: 4.2, h: 0, c: L.earthD }], g, (s) => 1570.664 + 0.022 * s.s / (cs[cs.length - 1].s || 1), false);
  }
  // the counter-ditch in front of the four attacked bastions (a sketch in the data): a lower, plainer trench
  { const t = S.trenches.find((q) => q.id === 'trench-counterfosse'); if (t) {
    const st = stations(t.polyline.map(W), LOW ? 9 : 7, false), tot = st[st.length - 1].s;
    extrude(E, st, [{ o: -2.2, h: 0, c: L.earthD }, { o: -0.9, h: 0.95, c: L.earth }, { o: -0.5, h: 0.04, c: L.floor }, { o: 0.5, h: 0.04, c: L.floor }, { o: 0.9, h: 0.85, c: L.earth }, { o: 2.2, h: 0, c: L.earthD }], g, (s) => t.year_from + 0.06 * s.s / tot, false); } }
  // the defenders' improvised inner works: a low earth bank across the gorge of each attacked bastion, with a row of stakes
  const reduits = [];
  attacked.forEach((b, i) => {
    const o = W([b.outward[0], b.outward[1]]), ox = o[0], oz = o[1], px = -oz, pz = ox, B = W([b.x, b.y]), y0 = 1570.60 + i * 0.012, pts = [];
    for (let t = -1; t <= 1.001; t += 0.125) pts.push([B[0] - ox * 28 + px * 22 * t + ox * 6 * (1 - t * t), B[1] - oz * 28 + pz * 22 * t + oz * 6 * (1 - t * t)]);
    const st = stations(pts, 3, false), tot = st[st.length - 1].s;
    extrude(E, st, [{ o: -3.4, h: 0, c: L.earthD }, { o: -1.3, h: 1.55, c: L.earth }, { o: 1.3, h: 1.6, c: L.spoil }, { o: 3.0, h: 0, c: L.earthD }], g, (s) => y0 + 0.03 * s.s / tot, false);
    for (let k = 2; k < st.length - 2; k += 2) { const s = st[k], x = s.x, z = s.z, rv = y0 + 0.03 * s.s / tot + 0.002; E.box(x, g(x, z) + 1.5, z, 0.16, 1.2, 0.16, 0, L.timber, { rev: rv, top: 0.35 }); }
    reduits.push(B);
  });
  const ge = E.build(true, true), em = new T.Mesh(ge, makeEventMaterial(T, { base: true, uYear, from: SIEGE_START, to: SIEGE_END, fadeIn: 0.006, fadeOut: 0.012, H: 4, vertexColors: true, rev: true, revYears: 0.002, patchMaterial }));
  em.frustumCulled = false; group.add(em); out.tris += E.tris; out.drawCalls++;

  // ------------------------------------------------------------ smoke and dust: one particle mesh, GPU animated
  const items = [], wind = [2.2, 0.7], front = [];
  const gray = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
  const gs = gray(0x8f8a82), gd = gray(0x4b4741), gt = gray(0xa89476), gt2 = gray(0x8a7a5e), fc = gray(0xb7b2a8);
  for (const f of fires) for (let i = 0; i < (LOW ? 3 : 5); i++) { const lf = 9 + R() * 3; items.push({ x: f.x, y: g(f.x, f.z) + 0.6, z: f.z, period: lf, life: lf, phase: R() * lf, thr: 0, grp: 1, rise: 1.5 + R() * 0.5, dx: wind[0] * 0.8, dz: wind[1] * 0.8, s0: 0.5, s1: 4 + R() * 2, a: 0.22, rot: R() * 6.28, r: fc[0], g: fc[1], b: fc[2], w0: f.rev, w1: 1e9 }); }
  for (const p of puffs) for (let i = 0; i < 2; i++) { const per = 10 + R() * 9, sm = i === 0;
    items.push({ x: p.x, y: p.y, z: p.z, period: per, life: sm ? 4.2 : 3.2, phase: R() * per, thr: R() * 0.5, grp: 0, rise: sm ? 1.1 : 0.2, dx: p.f[0] * (sm ? 1.6 : 2.4) + wind[0] * 0.5, dz: p.f[1] * (sm ? 1.6 : 2.4) + wind[1] * 0.5, s0: sm ? 1.2 : 1.6, s1: sm ? 7.5 : 8.5, a: sm ? 0.5 : 0.36, rot: R() * 6.28, r: (sm ? gs : gt)[0], g: (sm ? gs : gt)[1], b: (sm ? gs : gt)[2], w0: p.from, w1: 1e9 }); }
  { // over the south front: the four attacked bastions and the curtains between them
    const pts = attacked.map((b) => W([b.x, b.y])); const n0 = pts.length; for (let i = 0; i < n0 - 1; i++) pts.push([(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]);
    const nS = LOW ? 40 : 62, nD = LOW ? 22 : 34;
    for (const p of pts) { const y = g(p[0], p[1]) + 8;
      for (let i = 0; i < nS; i++) { const lf = 13 + R() * 6, d = R() < 0.4 ? gd : gs, a = R() * 6.28, rr = Math.sqrt(R()) * 40;
        items.push({ x: p[0] + Math.cos(a) * rr, y, z: p[1] + Math.sin(a) * rr, period: lf, life: lf, phase: R() * lf, thr: R(), grp: 2, rise: 2.4 + R() * 2.2, dx: wind[0] * (0.7 + R() * 0.7), dz: wind[1] * (0.7 + R() * 0.7), s0: 6 + R() * 4, s1: 22 + R() * 16, a: 0.3, rot: R() * 6.28, r: d[0], g: d[1], b: d[2], w0: 1570.60, w1: 1e9 }); }
      for (let i = 0; i < nD; i++) { const lf = 10 + R() * 5, d = R() < 0.5 ? gt : gt2, a = R() * 6.28, rr = Math.sqrt(R()) * 45;
        items.push({ x: p[0] + Math.cos(a) * rr, y: y - 5, z: p[1] + Math.sin(a) * rr, period: lf, life: lf, phase: R() * lf, thr: R(), grp: 3, rise: 0.9 + R() * 1.2, dx: wind[0] * (0.6 + R() * 0.8), dz: wind[1] * (0.6 + R() * 0.8), s0: 6 + R() * 4, s1: 20 + R() * 14, a: 0.27, rot: R() * 6.28, r: d[0], g: d[1], b: d[2], w0: 1570.60, w1: 1e9 }); }
    }
  }
  { // round 15: from the first day a few slow smoke columns over the southern front (they carry far, so a siege is seen from the default camera), a little more dust at the forts
    const cols = attacked.map((b) => W([b.x, b.y])); const nA = cols.length; for (let i = 0; i < nA - 1; i++) cols.push([(cols[i][0] + cols[i + 1][0]) / 2 + 20, (cols[i][1] + cols[i + 1][1]) / 2 + 18]);
    const nC = LOW ? 7 : 11;
    for (const p of cols) for (let i = 0; i < nC; i++) { const lf = 34 + R() * 8, d = R() < 0.35 ? gd : gs;
      items.push({ x: p[0] + (R() - 0.5) * 6, y: g(p[0], p[1]) + 5, z: p[1] + (R() - 0.5) * 6, period: lf, life: lf, phase: i / nC * lf + R() * 2, thr: 0, grp: 1, rise: 2.3 + R() * 0.5, dx: wind[0] * 0.55, dz: wind[1] * 0.55, s0: 4 + R() * 2, s1: 24 + R() * 8, a: 0.55, rot: R() * 6.28, r: d[0], g: d[1], b: d[2], w0: SIEGE_START + 0.004, w1: 1e9 }); }
    for (const f of fortList) for (let i = 0; i < (LOW ? 5 : 8); i++) { const lf = 11 + R() * 5, d = R() < 0.5 ? gt : gt2, a = R() * 6.28, rr = Math.sqrt(R()) * 16;
      items.push({ x: f.x + Math.cos(a) * rr, y: g(f.x, -f.y) + 2, z: -f.y + Math.sin(a) * rr, period: lf, life: lf, phase: R() * lf, thr: 0, grp: 1, rise: 0.7 + R() * 0.6, dx: wind[0] * 0.9, dz: wind[1] * 0.9, s0: 3 + R() * 2, s1: 13 + R() * 6, a: 0.34, rot: R() * 6.28, r: d[0], g: d[1], b: d[2], w0: f.year_from + 0.016, w1: 1e9 }); }
  }
  const ps = createParticleSystem(T, uYear, items); group.add(ps.mesh); out.tris += ps.tris; out.drawCalls++;
  const frontInt = (y) => smooth(1570.60, 1570.672, y) * 0.55 + smooth(1570.672, 1570.686, y) * 0.45 - 0.8 * smooth(1570.69, 1570.704, y);

  // ------------------------------------------------------------ labels (HTML, only while the siege is on)
  labelStyle(); const labels = [], parent = labelParent || (typeof document !== 'undefined' ? document.body : null), V = new T.Vector3();
  const addLabel = (title, sub, x, y, z, maxD, pin) => { if (!parent) return; const el = document.createElement('div'); el.className = 'ev-label'; el.innerHTML = '<b></b><small></small>'; el.firstChild.textContent = title; el.lastChild.textContent = sub; if (!sub) el.lastChild.style.display = 'none'; parent.appendChild(el); labels.push({ el, x, y, z, maxD, pin, title }); };
  // round 15: three overview labels that stay on screen (pinned to the edge with an arrow when the place is out of view), so the siege is seen from any camera
  addLabel('Ottoman camp (position not known)', '', camp.x, g(camp.x, -camp.y) + 14, -camp.y, 9000, true);
  if (fortList.length) { const cx = fortList.reduce((a, f) => a + f.x, 0) / fortList.length, cy = fortList.reduce((a, f) => a + f.y, 0) / fortList.length; addLabel('Ottoman forts', '', cx, g(cx, -cy) + 12, -cy, 9000, true); }
  { const tr = S.trenches.find((q) => q.id.startsWith('trench-approach-')); if (tr) { const a = W(tr.polyline[0]), z = W(tr.polyline[1]), mx = (a[0] + z[0]) / 2, mz = (a[1] + z[1]) / 2; addLabel('Siege trenches', '', mx, g(mx, mz) + 8, mz, 9000, true); } }
  for (const f of fortList) addLabel(f.name, 'Position from eyewitness accounts', f.x, g(f.x, -f.y) + 9, -f.y, f.id.startsWith('fort-adv') ? 450 : 900);

  let lastYear = NaN, shown = false;
  const info = { from: SIEGE_START, to: SIEGE_END, fortList, camp: { x: camp.x, y: camp.y }, pavilion: { x: camp.x, y: camp.y } };
  function update(year, time, camera) {
    const vis = year > SIEGE_START && year < SIEGE_END + 0.012;
    if (!vis) { if (group.visible) { group.visible = false; labels.forEach((l) => (l.el.style.display = 'none')); } return false; }
    if (!group.visible) group.visible = true;
    ps.uniforms.uTime.value = time;
    if (year !== lastYear) { lastYear = year; const fi = Math.max(0, Math.min(1, frontInt(year))), fade = win(year, SIEGE_START, SIEGE_END, 0.01, 0.012); ps.uniforms.uFade.value = fade; ps.uniforms.uInt.value.set(0.5 + 0.5 * fi, 1, fi, fi * 0.9); }
    if (camera && labels.length) { const w = domElement ? domElement.clientWidth : innerWidth, h = domElement ? domElement.clientHeight : innerHeight;
      for (const l of labels) { V.set(l.x, l.y, l.z); const d = camera.position.distanceTo(V); V.project(camera);
        if (l.pin) { let px = V.x, py = V.y; if (V.z > 1) { px = -px; py = -py; } const out = V.z > 1 || Math.abs(px) > 0.9 || py > 0.85 || py < -0.55, m = Math.max(Math.abs(px) / 0.9, 1e-6);
          if (out) { const k = Math.max(m, py > 0 ? py / 0.85 : -py / 0.55); px /= k; py /= k; if (V.z > 1) py = Math.min(py, -0.3); }
          const arrow = !out ? '' : (V.z > 1 ? '↓ ' : Math.abs(px) > 0.85 ? (px > 0 ? '→ ' : '← ') : py > 0.8 ? '↑ ' : '↓ ');
          l.el.firstChild.textContent = arrow + l.title; l.el.style.display = 'block'; l.el.style.transform = 'translate(' + ((px * 0.5 + 0.5) * w).toFixed(0) + 'px,' + ((-py * 0.5 + 0.5) * h).toFixed(0) + 'px) translate(-50%,-100%)'; continue; }
        const ok = V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1.05 && d < l.maxD;
        if (ok) { l.el.style.display = 'block'; l.el.style.transform = 'translate(' + ((V.x * 0.5 + 0.5) * w).toFixed(0) + 'px,' + ((-V.y * 0.5 + 0.5) * h).toFixed(0) + 'px) translate(-50%,-100%)'; } else l.el.style.display = 'none'; } }
    return true;
  }
  return { group, update, from: SIEGE_START, to: SIEGE_END, info, stats: () => ({ tris: out.tris, drawCalls: out.drawCalls }),
    dispose() { scene.remove(group); group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); labels.forEach((l) => l.el.remove()); } };
}
