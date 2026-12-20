// "Before Ledra": the signs that float above a place. Line drawings, about one unit tall, that form line by line.
// They are symbols and are not to scale with the island (said so in every memory and under "How this is drawn").
// Inside one sign the proportions follow the record where there is one: the well is 8 rings deep (one per metre) beside a person;
// the communal building of Klimonas is 10 m across among dwellings; the houses of Khirokitia are round, of several sizes, behind a thick wall.
const TAU = Math.PI * 2;

export function buildGlyph(kind, THREE) {
  const seg = [], fills = [];
  const L = (a, b, c, d, e, f) => seg.push(a, b, c, d, e, f);
  const poly = (pts, close) => { for (let i = 0; i < pts.length - 1; i++) L(...pts[i], ...pts[i + 1]); if (close) L(...pts[pts.length - 1], ...pts[0]); };
  const ring = (x, y, z, r, n = 28, rz = r) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; L(x + Math.cos(a) * r, y, z + Math.sin(a) * rz, x + Math.cos(b) * r, y, z + Math.sin(b) * rz); } };
  const cyl = (x, z, r, y0, y1, nv = 6, fill = 1) => { ring(x, y0, z, r); ring(x, y1, z, r); for (let i = 0; i < nv; i++) { const a = i / nv * TAU + .4; L(x + Math.cos(a) * r, y0, z + Math.sin(a) * r, x + Math.cos(a) * r, y1, z + Math.sin(a) * r); } if (fill) fills.push(['c', x, z, r, y0, y1, fill]); };
  const box = (x0, y0, z0, x1, y1, z1, fill = 1) => {
    for (const y of [y0, y1]) poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) L(x, y0, z, x, y1, z);
    if (fill) fills.push(['b', x0, y0, z0, x1, y1, z1, fill]);
  };
  const flat2 = (pts, z, close = true) => poly(pts.map((p) => [p[0], p[1], z]), close); // an outline standing upright, facing the viewer
  const slab = (pts, t) => { flat2(pts, t); flat2(pts, -t); for (const p of pts) L(p[0], p[1], t, p[0], p[1], -t); };
  const person = (x, z, h = .2, y = 0) => { // a figure for scale: about 1.7 m
    L(x, y + h * .52, z, x, y + h * .86, z); L(x, y + h * .52, z, x - h * .12, y, z); L(x, y + h * .52, z, x + h * .12, y, z); L(x - h * .16, y + h * .62, z, x + h * .16, y + h * .62, z);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 1) / 10 * TAU, r = h * .07; L(x + Math.cos(a) * r, y + h * .93 + Math.sin(a) * r, z, x + Math.cos(b) * r, y + h * .93 + Math.sin(b) * r, z); }
  };

  if (kind === 'shelter') { // a rock overhang open to the sea, a hearth, bones on the floor
    const r = .46; ring(0, 0, 0, .62, 36);
    for (let k = 0; k <= 6; k++) { const ph = k / 6 * Math.PI, pts = []; for (let i = 0; i <= 10; i++) { const th = i / 10 * Math.PI / 2; pts.push([Math.cos(ph) * r * Math.sin(th), r * .8 * Math.cos(th), -Math.sin(ph) * r * Math.sin(th)]); } poly(pts); }
    for (const th of [Math.PI / 2, Math.PI / 3.2]) { const pts = []; for (let i = 0; i <= 14; i++) { const ph = i / 14 * Math.PI; pts.push([Math.cos(ph) * r * Math.sin(th), r * .8 * Math.cos(th), -Math.sin(ph) * r * Math.sin(th)]); } poly(pts); }
    L(-r, 0, 0, r, 0, 0);
    ring(.02, 0, .16, .06, 10); L(-.02, 0, .16, .02, .15, .16); L(.06, 0, .16, .02, .15, .16); L(.02, 0, .12, .02, .15, .16);
    for (const [x, z, a] of [[-.24, .2, .5], [-.3, .05, 2.2], [.26, .22, 1.2], [.3, .02, 2.8], [-.1, -.12, .2], [.12, -.16, 1.9]]) L(x, 0, z, x + Math.cos(a) * .09, 0, z + Math.sin(a) * .09);
    person(-.42, .34, .2); person(.4, .38, .2);
  } else if (kind === 'klimonas') { // one large round building (10 m), sunk a little, with small dwellings round it
    ring(0, 0, 0, .66, 40); cyl(0, 0, .3, -.05, .12, 8); ring(0, .12, 0, .22, 22); ring(0, 0, 0, .34, 30);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; cyl(Math.cos(a) * .5, Math.sin(a) * .5, .075 + (i % 3) * .012, 0, .09 + (i % 2) * .02, 5); }
    person(.37, .1, .11);
  } else if (kind === 'well') { // a core through the ground: a round shaft 8 m deep (one ring a metre), holds in its sides, water at the bottom
    const top = 1.0, m = .112, r = .085;
    poly([[-.4, top, -.3], [.4, top, -.3], [.4, top, .3], [-.4, top, .3]], true); ring(0, top, 0, r + .03, 18);
    for (let i = 0; i <= 8; i++) ring(0, top - i * m, 0, r, 16);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; L(Math.cos(a) * r, top, Math.sin(a) * r, Math.cos(a) * r, top - 8 * m, Math.sin(a) * r); }
    for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, y = top - (i + .5) * m; L(s * r, y, 0, s * (r + .035), y, 0); L(s * (r + .035), y, 0, s * (r + .035), y + .02, 0); }
    fills.push(['c', 0, 0, r, top - 8 * m, top, 1]); fills.push(['c', 0, 0, r * .98, top - 8 * m, top - 7.1 * m, 3]); ring(0, top - 7.1 * m, 0, r * .98, 16); ring(0, top - 7.1 * m, 0, r * .5, 12);
    for (const x of [-.4, .4]) for (const z of [-.3, .3]) L(x, top, z, x, top - .16, z); // the ground has thickness: a slab cut out of the land
    poly([[-.4, top - .16, -.3], [.4, top - .16, -.3], [.4, top - .16, .3], [-.4, top - .16, .3]], true);
    person(.22, .1, .19, top); // a person stands on the ground at the top: the shaft is more than four times their height
  } else if (kind === 'grave') { // a grave pit with a person lying curled, and a small pit beside it with a cat
    ring(0, 0, 0, .66, 40); ring(-.14, 0, 0, .3, 30, .2); ring(.36, 0, .05, .11, 18, .09);
    ring(-.3, 0, -.02, .04, 10); poly([[-.26, 0, -.01], [-.16, 0, .06], [-.04, 0, .08], [.04, 0, .03]]); poly([[.04, 0, .03], [-.04, 0, -.07], [.06, 0, -.11]]); poly([[-.2, 0, .03], [-.12, 0, -.05], [-.2, 0, -.09]]);
    const cat = [[-.10, 0], [-.12, .22], [-.10, .30], [-.17, .32], [-.20, .37], [-.17, .44], [-.16, .52], [-.12, .46], [-.07, .53], [-.04, .44], [0, .36], [.10, .24], [.15, .12], [.14, .02], [.24, .01], [.30, .06], [.31, .14], [.28, .08], [.22, .05], [.14, .06], [.12, 0]];
    poly(cat.map((p) => [.36 + p[0] * .8, p[1] * .8, .05]), true);
  } else if (kind === 'village') { // round houses of several sizes packed together, behind a thick wall
    ring(0, 0, 0, .68, 40);
    for (const [x, z, r, h] of [[0, .02, .16, .2], [-.3, .12, .11, .16], [.28, -.1, .12, .17], [.1, .32, .09, .14], [-.12, -.26, .1, .15], [.4, .22, .07, .12], [-.42, -.14, .08, .12], [.14, -.34, .07, .11], [-.2, .4, .06, .1]]) { cyl(x, z, r, 0, h, 5); ring(x, h, z, r * .78, 16); }
    const w = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * 1.05 + i / 12 * Math.PI * .9; w.push([Math.cos(a) * .6, Math.sin(a) * .6]); }
    for (const y of [0, .08]) { poly(w.map((p) => [p[0], y, p[1]])); poly(w.map((p) => [p[0] * .93, y, p[1] * .93])); }
    for (const i of [0, 4, 8, 12]) { L(w[i][0], 0, w[i][1], w[i][0], .08, w[i][1]); L(w[i][0] * .93, 0, w[i][1] * .93, w[i][0] * .93, .08, w[i][1] * .93); L(w[i][0], .08, w[i][1], w[i][0] * .93, .08, w[i][1] * .93); }
    person(.33, .42, .1);
  } else if (kind === 'pot') { // a jug turned on the hand, with combed wavy lines round its belly
    const pr = [[0, .04], [.13, .04], [.24, .16], [.3, .34], [.28, .52], [.19, .66], [.12, .74], [.13, .86], [.19, .93]];
    for (const [r, y] of pr) if (r > 0) ring(0, y, 0, r, 26);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; poly(pr.map(([r, y]) => [Math.cos(a) * r, y, Math.sin(a) * r])); }
    for (const y0 of [.3, .4]) { const pts = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, r = .3 - Math.abs(y0 - .36) * .12; pts.push([Math.cos(a) * r * 1.01, y0 + Math.sin(a * 9) * .025, Math.sin(a) * r * 1.01]); } poly(pts); }
    fills.push(['c', 0, 0, .26, .16, .56, 1]);
  } else if (kind === 'figure') { // a figure in the shape of a cross: long neck, arms held out, knees drawn up
    const h = [[-.06, 1.0], [.06, 1.0], [.07, .88], [.04, .83], [.04, .64], [.36, .64], [.36, .53], [.06, .53], [.07, .3], [.14, .22], [.11, .03], [.02, .03], [0, .17], [-.02, .03], [-.11, .03], [-.14, .22], [-.07, .3], [-.06, .53], [-.36, .53], [-.36, .64], [-.04, .64], [-.04, .83], [-.07, .88]];
    slab(h, .03); L(-.025, .95, .031, -.015, .95, .031); L(.015, .95, .031, .025, .95, .031); L(0, .93, .031, 0, .9, .031);
    ring(0, 0, 0, .3, 28);
  } else if (kind === 'houses') { // square-cornered rooms of mud brick round a yard
    ring(0, 0, 0, .7, 40);
    box(-.5, 0, -.32, -.1, .16, .04); box(-.1, 0, -.32, .22, .16, -.04); box(.26, 0, -.26, .56, .15, .1); box(-.46, 0, .16, -.14, .14, .46); box(.02, 0, .22, .3, .13, .46);
    box(-.1, 0, -.04, .22, .05, .22, 0); L(-.3, .16, -.32, -.3, .16, .04); L(.06, .16, -.32, .06, .16, -.04);
    person(.38, .3, .1);
  } else if (kind === 'town') { // a walled town with straight crossing streets, and above it an ingot of copper in the shape of an ox hide
    for (const o of [0, .035]) for (const y of [0, .07]) poly([[-.6 + o, y, -.5 + o], [.6 - o, y, -.5 + o], [.6 - o, y, .5 - o], [-.6 + o, y, .5 - o]], true);
    for (const [x, z] of [[-.6, -.5], [.6, -.5], [.6, .5], [-.6, .5]]) L(x, 0, z, x, .07, z);
    L(0, 0, -.46, 0, 0, .46); for (let i = -3; i <= 3; i++) L(-.56, 0, i * .13, .56, 0, i * .13);
    for (const [x, z] of [[-.4, -.3], [.3, -.17], [-.2, .09], [.42, .22], [-.44, .35], [.16, .35], [.2, -.42], [-.3, -.04]]) box(x - .09, 0, z - .045, x + .09, .06, z + .045);
    for (const [x, z] of [[0, -.5], [0, .5], [-.6, 0]]) box(x - .05, 0, z - .05, x + .05, .11, z + .05, 2);
    slab([[-.26, .9], [0, .84], [.26, .9], [.19, .74], [.26, .58], [0, .64], [-.26, .58], [-.19, .74]], .022);
  } else if (kind === 'tablet') { // a clay tablet covered in rows of wedge signs
    box(-.27, .08, -.035, .27, .92, .035, 1);
    for (let row = 0; row < 11; row++) { const y = .85 - row * .068; let x = -.22, k = row * 7 + 3; while (x < .2) { k = (k * 37 + 11) % 97; const w = .025 + (k % 5) * .008; for (const z of [.037, -.037]) { L(x, y, z, x + w, y, z); if (k % 3) L(x, y, z, x + .006, y + .022, z); if (k % 4 === 0) L(x + w, y, z, x + w, y - .02, z); } x += w + .018; } }
    ring(0, 0, 0, .3, 28);
  } else if (kind === 'ship') { // a ship of the time: curved hull, high posts fore and aft, one mast with its sail tied up
    const side = (z) => { const k = [], g = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * 2 - 1; k.push([t * .6, .16 + Math.pow(Math.abs(t), 2.6) * .34, z * (1 - t * t * .96)]); g.push([t * .6, .3 + Math.pow(Math.abs(t), 2.2) * .28, z * 1.25 * (1 - t * t * .96)]); } poly(k); poly(g); for (const i of [2, 5, 8, 10, 12, 15, 18]) L(...k[i], ...g[i]); return [k, g]; };
    side(.1); side(-.1); L(.6, .5, 0, .62, .66, 0); L(-.6, .5, 0, -.63, .7, 0);
    L(0, .2, 0, 0, .96, 0); L(-.36, .86, 0, .36, .86, 0); L(0, .96, 0, .6, .58, 0); L(0, .96, 0, -.6, .6, 0);
    for (let i = 0; i <= 6; i++) { const x = -.33 + i * .11; L(x, .86, 0, x + .02, .8, 0); } poly([[-.36, .86, 0], [-.3, .79, 0], [-.1, .77, 0], [.1, .77, 0], [.3, .79, 0], [.36, .86, 0]]);
    for (let i = 0; i < 9; i++) { const x = -.5 + i * .125; L(x - .06, .07, .001, x + .06, .07, .001); } // the water line
  } else if (kind === 'spit') { // a long bronze roasting spit; five signs are scratched near its socket
    const a = [-.5, .2], b = [.5, .86], d = [(b[0] - a[0]), (b[1] - a[1])], n = Math.hypot(d[0], d[1]), ux = d[0] / n, uy = d[1] / n, px = -uy, py = ux, P = (t, s) => [a[0] + d[0] * t + px * s, a[1] + d[1] * t + py * s];
    for (const z of [.012, -.012]) for (const s of [.012, -.012]) L(...P(0, s), z, ...P(1, s * .2), z);
    L(...P(0, .012), .012, ...P(0, -.012), .012); for (let i = 0; i < 12; i++) { const t0 = i / 12 * TAU, t1 = (i + 1) / 12 * TAU; L(...P(-.04 + Math.cos(t0) * .04, Math.sin(t0) * .04), 0, ...P(-.04 + Math.cos(t1) * .04, Math.sin(t1) * .04), 0); }
    const signs = [[[0, .05, 0, -.05], [-.02, 0, .02, 0]], [[-.02, .05, .02, .05], [0, .05, 0, -.05], [-.02, -.05, .02, -.05]], [[-.02, .05, 0, -.05], [0, -.05, .02, .05]], [[-.02, .04, .02, .04], [-.02, -.04, .02, -.04], [-.02, .04, -.02, -.04]], [[0, .05, 0, -.05], [0, 0, .025, .04], [0, 0, .025, -.04]]];
    signs.forEach((sg, i) => { for (const [t0, s0, t1, s1] of sg) L(...P(.12 + i * .07 + t0, s0 * 1.6 + .09), .013, ...P(.12 + i * .07 + t1, s1 * 1.6 + .09), .013); });
    ring(0, 0, 0, .3, 28);
  }

  const root = new THREE.Group(), spin = new THREE.Group(); spin.position.y = .34; root.add(spin);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0x0b4a68, transparent: true, opacity: 0, depthTest: false }), glowMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  const lines = new THREE.LineSegments(geo, lineMat); lines.renderOrder = 9; spin.add(lines);
  const halo = new THREE.LineSegments(geo, glowMat); halo.position.set(.004, -.004, 0); halo.renderOrder = 8; spin.add(halo); // a second, pale copy a hair aside: the lines stand out on dark ground
  const mats = { 1: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), 2: new THREE.MeshBasicMaterial({ color: 0x9ad6ee, transparent: true, opacity: 0, depthWrite: false }), 3: new THREE.MeshBasicMaterial({ color: 0x3aa3d6, transparent: true, opacity: 0, depthWrite: false }) };
  const base = { 1: .34, 2: .5, 3: .62 }, meshes = [];
  for (const f of fills) {
    let g; if (f[0] === 'c') { g = new THREE.CylinderGeometry(f[3], f[3], f[5] - f[4], 20); g.translate(f[1], (f[4] + f[5]) / 2, f[2]); } else if (f[0] === 'b') { g = new THREE.BoxGeometry(f[4] - f[1], f[5] - f[2], f[6] - f[3]); g.translate((f[1] + f[4]) / 2, (f[2] + f[5]) / 2, (f[3] + f[6]) / 2); } else continue;
    const me = new THREE.Mesh(g, mats[f[f.length - 1]] || mats[1]); me.renderOrder = 5; spin.add(me); meshes.push(me);
  }
  const bg = new THREE.BufferGeometry(); const bp = [0, 0, 0, 0, .34, 0]; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + 1) / 24 * TAU; bp.push(Math.cos(a) * .1, .004, Math.sin(a) * .1, Math.cos(b) * .1, .004, Math.sin(b) * .1); }
  bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); const beamMat = new THREE.LineBasicMaterial({ color: 0x1c84b8, transparent: true, opacity: 0, depthTest: false }); const beam = new THREE.LineSegments(bg, beamMat); beam.renderOrder = 6; root.add(beam);
  const total = seg.length / 3;
  return {
    root, spin,
    update(form, alpha) { const k = form * form * (3 - 2 * form); geo.setDrawRange(0, Math.floor(total * k / 2) * 2); lineMat.opacity = alpha; glowMat.opacity = alpha * .7; beamMat.opacity = alpha * .8; for (const key in mats) mats[key].opacity = base[key] * alpha * Math.max(0, k * 1.6 - .6); },
    dispose() { geo.dispose(); bg.dispose(); lineMat.dispose(); glowMat.dispose(); beamMat.dispose(); for (const me of meshes) me.geometry.dispose(); for (const key in mats) mats[key].dispose(); },
  };
}
