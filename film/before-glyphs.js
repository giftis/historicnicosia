// FILM EDITION copy of city/before-glyphs.js (23.12.2026), with seven more signs at the end of the list. The city's file is not changed.
// "Before Ledra": the signs that float above a place. Line drawings, about one unit tall, that form line by line.
// They are symbols and are not to scale with the island (said so in every memory and under "How this is drawn").
// Inside one sign the proportions follow the record where there is one: the well is 8 rings deep (one per metre) beside a person;
// the communal building of Klimonas is 10 m across among dwellings; the houses of Khirokitia are round, of several sizes, behind a thick wall.
const TAU = Math.PI * 2;

export function buildGlyph(kind, THREE, FAT) {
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

  const ringV = (x, y, z, r, n = 20) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; L(x + Math.cos(a) * r, y + Math.sin(a) * r, z, x + Math.cos(b) * r, y + Math.sin(b) * r, z); } }; // a ring standing upright
  const flatH = (pts, y, close = true) => poly(pts.map((p) => [p[0], y, p[1]]), close); // an outline lying flat
  const ship = (ox, oy, s) => { // a ship of the time: curved hull, high posts fore and aft, one mast with its sail tied up
    const side = (z) => { const k = [], g = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * 2 - 1; k.push([ox + t * .6 * s, oy + (.16 + Math.pow(Math.abs(t), 2.6) * .34) * s, z * s * (1 - t * t * .96)]); g.push([ox + t * .6 * s, oy + (.3 + Math.pow(Math.abs(t), 2.2) * .28) * s, z * s * 1.25 * (1 - t * t * .96)]); } poly(k); poly(g); for (const i of [2, 5, 8, 10, 12, 15, 18]) L(...k[i], ...g[i]); };
    side(.1); side(-.1); const P = (x, y) => [ox + x * s, oy + y * s, 0];
    L(...P(.6, .5), ...P(.62, .66)); L(...P(-.6, .5), ...P(-.63, .7)); L(...P(0, .2), ...P(0, .96)); L(...P(-.36, .86), ...P(.36, .86)); L(...P(0, .96), ...P(.6, .58)); L(...P(0, .96), ...P(-.6, .6));
    for (let i = 0; i <= 6; i++) { const x = -.33 + i * .11; L(...P(x, .86), ...P(x + .02, .8)); }
    poly([P(-.36, .86), P(-.3, .79), P(-.1, .77), P(.1, .77), P(.3, .79), P(.36, .86)]);
    for (let i = 0; i < 9; i++) { const x = -.5 + i * .125; L(...P(x - .06, .07), ...P(x + .06, .07)); } // the water line
  };
  const cow = (x, z, a, s = 1) => { // a head of cattle, a few strokes: back, four legs, head and horns
    const cx = Math.cos(a), sz = Math.sin(a), P = (u, y) => [x + cx * u * s, y * s, z + sz * u * s];
    L(...P(-.04, .05), ...P(.04, .05)); for (const u of [-.035, -.02, .02, .035]) L(...P(u, .05), ...P(u, 0)); L(...P(.04, .05), ...P(.06, .065)); L(...P(.06, .065), ...P(.055, .09)); L(...P(.06, .065), ...P(.072, .088));
  };
  const INGOT = [[-.3, .2], [0, .14], [.3, .2], [.22, 0], [.3, -.2], [0, -.14], [-.3, -.2], [-.22, 0]]; // a slab of copper cast in the shape of an ox hide

  if (kind === 'camp') { // a hunters' camp: a fire, a windbreak of branches, worked flints on the ground, two people
    ring(0, 0, 0, .64, 40); ring(0, 0, .05, .08, 12); for (const [x, z] of [[-.05, .05], [.05, .05], [0, 0]]) L(x, 0, z + .05, 0, .2, .05);
    for (let i = 0; i <= 8; i++) { const a = Math.PI * 1.15 + i / 8 * Math.PI * .7; L(Math.cos(a) * .4, 0, Math.sin(a) * .4, Math.cos(a) * .3, .34, Math.sin(a) * .3); if (i) L(Math.cos(a) * .35, .17, Math.sin(a) * .35, Math.cos(a - Math.PI * .0875) * .35, .17, Math.sin(a - Math.PI * .0875) * .35); }
    for (const [x, z, a] of [[.3, .2, .4], [.38, .05, 1.5], [.22, .34, 2.4], [.42, .28, .9], [-.36, .3, 2.0]]) { const c2 = Math.cos(a), s2 = Math.sin(a), P = (u, v) => [x + c2 * u - s2 * v, .002, z + s2 * u + c2 * v]; poly([P(-.05, 0), P(0, .018), P(.05, 0), P(0, -.018)], true); }
    person(-.2, .16, .2); person(.16, .12, .2);
  } else if (kind === 'pithouse') { // a house dug down into the ground: the pit, the wall standing in it, a roof of branches over part of it
    ring(0, 0, 0, .66, 40); ring(0, 0, 0, .34, 28); ring(0, -.26, 0, .31, 26); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; L(Math.cos(a) * .34, 0, Math.sin(a) * .34, Math.cos(a) * .31, -.26, Math.sin(a) * .31); }
    ring(0, -.26, 0, .12, 14); L(0, -.26, 0, 0, .12, 0); for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; L(0, .12, 0, Math.cos(a) * .36, .02, Math.sin(a) * .36); }
    person(.2, .08, .19, -.26); person(.48, .1, .19);
    fills.push(['c', 0, 0, .31, -.262, -.25, 2]);
  } else if (kind === 'roundhouse') { // one round house of stone and mud with a flat roof, a doorway, a yard wall
    ring(0, 0, 0, .64, 40); cyl(0, 0, .27, 0, .26, 8); ring(0, .26, 0, .22, 22); L(-.05, 0, .268, -.05, .15, .268); L(.05, 0, .268, .05, .15, .268); L(-.05, .15, .268, .05, .15, .268);
    const w = []; for (let i = 0; i <= 10; i++) { const a = -.5 + i / 10 * 2.2; w.push([Math.cos(a) * .5, Math.sin(a) * .5]); } for (const y of [0, .07]) poly(w.map((p) => [p[0], y, p[1]])); for (const i of [0, 5, 10]) L(w[i][0], 0, w[i][1], w[i][0], .07, w[i][1]);
    person(.38, .34, .15); person(-.36, .3, .15);
  } else if (kind === 'quern') { // a grinding slab with its hand stone, a heap of red ochre, and a small figure of a person
    ring(0, 0, 0, .66, 40);
    for (const y of [0, .05]) ring(0, y, 0, .3, 26, .17); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; L(Math.cos(a) * .3, 0, Math.sin(a) * .17, Math.cos(a) * .3, .05, Math.sin(a) * .17); }
    for (const y of [.055, .1]) ring(.04, y, 0, .1, 16, .07); ring(0, .052, 0, .2, 20, .1);
    ring(.44, 0, .1, .09, 14); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; L(.44 + Math.cos(a) * .09, 0, .1 + Math.sin(a) * .09, .44, .11, .1); }
    slab([[-.05, 0], [.05, 0], [.075, .15], [.045, .24], [.065, .3], [.045, .39], [0, .42], [-.045, .39], [-.065, .3], [-.045, .24], [-.075, .15]].map((p) => [p[0] - .44, p[1]]), .02);
    person(.2, .4, .11);
  } else if (kind === 'blade') { // long blades of obsidian, struck from one core
    ring(0, 0, 0, .5, 32);
    for (let k = 0; k < 5; k++) { const a = (k - 2) * .32, w = .045, P = (u, v) => [Math.sin(a) * v + Math.cos(a) * u + (k - 2) * .04, Math.cos(a) * v - Math.sin(a) * u + .04]; slab([P(-w, 0), P(w, 0), P(w * 1.1, .6), P(0, .84), P(-w * 1.1, .6)], .008); L(...P(0, 0), .009, ...P(0, .84), .009); }
  } else if (kind === 'bowl') { // the bowl of Vounous: a round wall with a doorway, 18 people and four cattle in pens inside, one figure looking in over the wall
    const r = .5; for (const y of [0, .13]) { for (let i = 2; i < 40; i++) { const a = i / 40 * TAU + Math.PI / 2, b = (i + 1) / 40 * TAU + Math.PI / 2; if (i < 39) L(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(b) * r, y, Math.sin(b) * r); } }
    for (let i = 2; i <= 39; i += 3) { const a = i / 40 * TAU + Math.PI / 2; L(Math.cos(a) * r, 0, Math.sin(a) * r, Math.cos(a) * r, .13, Math.sin(a) * r); }
    ring(0, 0, 0, r * .96, 36); box(-.1, 0, -.44, .1, .1, -.38, 2); // the bench or shrine against the far wall
    for (let i = 0; i < 6; i++) { const a = Math.PI * 1.25 + i / 5 * Math.PI * .5; person(Math.cos(a) * .36, Math.sin(a) * .36, .1); if (i) L(Math.cos(a) * .36, .062, Math.sin(a) * .36, Math.cos(a - Math.PI * .1) * .36, .062, Math.sin(a - Math.PI * .1) * .36); } // six with linked arms before the shrine
    for (const [x, z] of [[-.12, -.1], [0, -.14], [.12, -.1], [-.2, .05], [-.05, .04], [.08, .06], [.22, .04], [.3, -.12]]) person(x, z, .1);
    for (const [x, z] of [[.02, .22], [.14, .26], [.26, .2], [-.3, -.14]]) person(x, z, .1);
    box(-.4, 0, .1, -.12, .05, .36, 0); L(-.26, 0, .1, -.26, .05, .1); L(-.26, 0, .1, -.26, 0, .36); L(-.26, .05, .1, -.26, .05, .36);
    cow(-.33, .17, 1.3); cow(-.33, .29, 1.6); cow(-.19, .17, 1.8); cow(-.19, .29, 1.4);
    person(.4, .44, .16); // the one outside, looking over the wall
    fills.push(['c', 0, 0, r, 0, .012, 1]);
  } else if (kind === 'mine') { // a slice through the hill: a sloping gallery cut into the rock, props across it, ore at the end, a person at the mouth
    const top = 1.0; poly([[-.5, top, -.3], [.5, top, -.3], [.5, top, .3], [-.5, top, .3]], true); poly([[-.5, top - .14, -.3], [.5, top - .14, -.3], [.5, top - .14, .3], [-.5, top - .14, .3]], true); for (const x of [-.5, .5]) for (const z of [-.3, .3]) L(x, top, z, x, top - .14, z);
    const A = [-.3, top], B = [.3, .16], d = [B[0] - A[0], B[1] - A[1]], n = Math.hypot(d[0], d[1]), px = -d[1] / n * .055, py = d[0] / n * .055;
    for (const z of [-.05, .05]) for (const s of [-1, 1]) L(A[0] + px * s, A[1] + py * s, z, B[0] + px * s, B[1] + py * s, z);
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = A[0] + d[0] * t, y = A[1] + d[1] * t; poly([[x + px, y + py, -.05], [x + px, y + py, .05], [x - px, y - py, .05], [x - px, y - py, -.05]], true); }
    for (const [x, y, z] of [[.34, .12, 0], [.4, .17, .04], [.3, .08, -.03], [.38, .08, .02]]) { L(x - .03, y, z, x, y + .03, z); L(x, y + .03, z, x + .03, y, z); L(x + .03, y, z, x, y - .03, z); L(x, y - .03, z, x - .03, y, z); }
    person(-.42, .12, .19, top); L(-.36, top + .1, .12, -.3, top + .16, .12); L(-.33, top + .17, .12, -.27, top + .13, .12); // and a pick
    fills.push(['b', -.5, top - .14, -.3, .5, top, .3, 1]);
  } else if (kind === 'fort') { // a walled stronghold: thick walls, towers at the corners and at the gate, long rooms inside
    box(-.5, 0, -.36, .5, .12, .36, 0); box(-.44, 0, -.3, .44, .12, .3, 0);
    for (const [x, z] of [[-.5, -.36], [.5, -.36], [.5, .36], [-.5, .36]]) box(x - .08, 0, z - .08, x + .08, .22, z + .08, 2);
    box(-.09, 0, .3, .09, .2, .42, 2); L(-.03, 0, .42, -.03, .1, .42); L(.03, 0, .42, .03, .1, .42); L(-.03, .1, .42, .03, .1, .42);
    box(-.4, 0, -.26, -.05, .08, -.1); box(.05, 0, -.26, .4, .08, -.1); box(-.4, 0, .02, -.2, .08, .24);
    person(.2, .12, .1); ring(0, 0, 0, .72, 40);
  } else if (kind === 'harbour') { // a ship at the quay of a harbour town, store houses behind
    ship(-.12, .0, .62); poly([[-.6, .07, .16], [.55, .07, .16], [.55, .07, .5], [-.6, .07, .5]], true); for (const x of [-.6, .55]) L(x, 0, .16, x, .07, .16);
    box(-.5, .07, .24, -.2, .2, .42); box(-.12, .07, .24, .16, .18, .42); box(.24, .07, .24, .5, .22, .42);
    person(-.16, .19, .09, .07); person(.2, .19, .09, .07);
  } else if (kind === 'ingot') { // copper in the shape of an ox hide: one slab upright, a stack lying on the sea floor
    slab(INGOT.map((p) => [p[0] * .95, p[1] * .95 + .66]), .03);
    for (let i = 0; i < 5; i++) flatH(INGOT.map((p) => [p[0] * .8 + (i % 2) * .03, p[1] * .8]), .02 + i * .04); for (const p of INGOT) L(p[0] * .8, .02, p[1] * .8, p[0] * .8, .18, p[1] * .8);
    for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 24; i++) pts.push([-.6 + i * .05, .98 + Math.sin(i * .9 + k) * .012, -.2 + k * .2]); poly(pts); } // the surface of the sea, far above
    ring(0, 0, 0, .5, 32);
  } else if (kind === 'temple') { // a temple of large cut blocks: a hall with two rows of pillars, a small inner room, a court in front; ships are scratched on its wall
    box(-.45, 0, -.28, .45, .22, .28, 1); L(-.24, 0, -.28, -.24, .22, -.28); L(-.24, 0, .28, -.24, .22, .28); L(-.24, 0, -.28, -.24, 0, .28); L(-.24, .22, -.28, -.24, .22, .28);
    for (let i = 0; i < 5; i++) for (const z of [-.1, .1]) cyl(-.14 + i * .13, z, .018, 0, .22, 4, 0);
    box(.45, 0, -.28, .7, .07, .28, 0); L(.45, 0, -.06, .45, .14, -.06); L(.45, 0, .06, .45, .14, .06); L(.45, .14, -.06, .45, .14, .06);
    const g = (u, v) => [-.1 + u * .2, .06 + v * .2, .283]; poly([g(-.5, .2), g(-.3, .05), g(.3, .05), g(.55, .25)]); L(...g(0, .05), ...g(0, .55)); L(...g(-.25, .45), ...g(.25, .45)); L(...g(-.5, .2), ...g(-.55, .4)); // a ship, as scratched on the south wall
    person(.58, .14, .1);
  } else if (kind === 'chariot') { // a two-wheeled chariot with its pole and yoke, and a horse
    const o = -.2; for (const z of [-.15, .15]) { ringV(o - .1, .17, z, .17, 22); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; L(o - .1, .17, z, o - .1 + Math.cos(a) * .17, .17 + Math.sin(a) * .17, z); } }
    L(o - .1, .17, -.15, o - .1, .17, .15); box(o - .2, .2, -.1, o, .36, .1, 1); L(o, .22, 0, o + .46, .32, 0); L(o + .46, .32, -.13, o + .46, .32, .13);
    const H = [[-.30, 0], [-.28, .18], [-.33, .34], [-.30, .50], [-.05, .47], [.10, .52], [.24, .70], [.25, .76], [.29, .70], [.38, .60], [.39, .56], [.33, .55], [.26, .58], [.18, .40], [.17, .30], [.18, .16], [.17, 0], [.13, 0], [.12, .28], [-.05, .27], [-.20, .30], [-.22, .18], [-.25, 0]];
    for (const z of [-.13, .13]) { flat2(H.map((p) => [p[0] * .78 + o + .4, p[1] * .78]), z); poly([[-.31, .48], [-.40, .40], [-.42, .22]].map((p) => [p[0] * .78 + o + .4, p[1] * .78, z])); }
    ring(0, 0, 0, .74, 40);
  } else if (kind === 'shelter') { // a rock overhang open to the sea, a hearth, bones on the floor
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
  } else if (kind === 'grave') { // a grave pit, and a small pit beside it with a cat
    ring(0, 0, 0, .66, 40); ring(-.14, 0, 0, .3, 30, .2); ring(.36, 0, .05, .11, 18, .09);
    ring(-.14, -.09, 0, .25, 26, .16); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; L(-.14 + Math.cos(a) * .3, 0, Math.sin(a) * .2, -.14 + Math.cos(a) * .25, -.09, Math.sin(a) * .16); } /* film edition: the pit, empty */
    const cat = [[-.10, 0], [-.12, .22], [-.10, .30], [-.17, .32], [-.20, .37], [-.17, .44], [-.16, .52], [-.12, .46], [-.07, .53], [-.04, .44], [0, .36], [.10, .24], [.15, .12], [.14, .02], [.24, .01], [.30, .06], [.31, .14], [.28, .08], [.22, .05], [.14, .06], [.12, 0]];
    poly(cat.map((p) => [.4 + p[0] * 1.3, p[1] * 1.3, .05]), true); L(.4 - .2 * 1.3, .37 * 1.3, .05, .4 - .26 * 1.3, .36 * 1.3, .05); L(.4 - .2 * 1.3, .37 * 1.3, .05, .4 - .26 * 1.3, .39 * 1.3, .05); // the cat, with its whiskers
  } else if (kind === 'village') { // round houses of several sizes packed together, behind a thick wall
    ring(0, 0, 0, .68, 40);
    for (const [x, z, r, h] of [[0, .02, .16, .2], [-.3, .12, .11, .16], [.28, -.1, .12, .17], [.1, .32, .09, .14], [-.12, -.26, .1, .15], [.4, .22, .07, .12], [-.42, -.14, .08, .12], [.14, -.34, .07, .11], [-.2, .4, .06, .1]]) { cyl(x, z, r, 0, h, 5); ring(x, h, z, r * .78, 16); }
    const w = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * 1.05 + i / 12 * Math.PI * .9; w.push([Math.cos(a) * .6, Math.sin(a) * .6]); }
    for (const y of [0, .08]) { poly(w.map((p) => [p[0], y, p[1]])); poly(w.map((p) => [p[0] * .93, y, p[1] * .93])); }
    for (const i of [0, 4, 8, 12]) { L(w[i][0], 0, w[i][1], w[i][0], .08, w[i][1]); L(w[i][0] * .93, 0, w[i][1] * .93, w[i][0] * .93, .08, w[i][1] * .93); L(w[i][0], .08, w[i][1], w[i][0] * .93, .08, w[i][1] * .93); }
    person(.33, .42, .1);
  } else if (kind === 'pot') { // a jug turned on the hand: its outline, its rim and foot, and three combed bands round its belly (nothing else)
    let pr = [[.13, .04], [.24, .16], [.3, .34], [.28, .52], [.19, .66], [.12, .74], [.13, .86], [.19, .93]];
    for (let it = 0; it < 2; it++) { const q = [pr[0]]; for (let i = 0; i + 1 < pr.length; i++) { const a = pr[i], b = pr[i + 1]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } q.push(pr[pr.length - 1]); pr = q; }
    poly(pr.map(([r, y]) => [-r, y, 0]).reverse().concat([[-pr[0][0], pr[0][1], 0], [pr[0][0], pr[0][1], 0]]).concat(pr.map(([r, y]) => [r, y, 0])));
    ring(0, .04, 0, .13, 26); ring(0, .93, 0, .19, 26);
    for (const y0 of [.3, .4, .5]) { const pts = [], rr = (y) => { for (let i = 0; i + 1 < pr.length; i++) if (y <= pr[i + 1][1]) return pr[i][0] + (pr[i + 1][0] - pr[i][0]) * (y - pr[i][1]) / (pr[i + 1][1] - pr[i][1]); return .2; }; for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, r = rr(y0 + Math.sin(a * 6) * .02); pts.push([Math.cos(a) * r * 1.01, y0 + Math.sin(a * 6) * .02, Math.sin(a) * r * 1.01]); } poly(pts); }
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
  } else if (kind === 'ship') {
    ship(0, 0, 1);
  } else if (kind === 'spit') { // a long bronze roasting spit; five signs are scratched near its socket
    const a = [-.5, .2], b = [.5, .86], d = [(b[0] - a[0]), (b[1] - a[1])], n = Math.hypot(d[0], d[1]), ux = d[0] / n, uy = d[1] / n, px = -uy, py = ux, P = (t, s) => [a[0] + d[0] * t + px * s, a[1] + d[1] * t + py * s];
    for (const z of [.012, -.012]) for (const s of [.012, -.012]) L(...P(0, s), z, ...P(1, s * .2), z);
    L(...P(0, .012), .012, ...P(0, -.012), .012); for (let i = 0; i < 12; i++) { const t0 = i / 12 * TAU, t1 = (i + 1) / 12 * TAU; L(...P(-.04 + Math.cos(t0) * .04, Math.sin(t0) * .04), 0, ...P(-.04 + Math.cos(t1) * .04, Math.sin(t1) * .04), 0); }
    const signs = [[[0, .05, 0, -.05], [-.02, 0, .02, 0]], [[-.02, .05, .02, .05], [0, .05, 0, -.05], [-.02, -.05, .02, -.05]], [[-.02, .05, 0, -.05], [0, -.05, .02, .05]], [[-.02, .04, .02, .04], [-.02, -.04, .02, -.04], [-.02, .04, -.02, -.04]], [[0, .05, 0, -.05], [0, 0, .025, .04], [0, 0, .025, -.04]]];
    signs.forEach((sg, i) => { for (const [t0, s0, t1, s1] of sg) L(...P(.12 + i * .07 + t0, s0 * 1.6 + .09), .013, ...P(.12 + i * .07 + t1, s1 * 1.6 + .09), .013); });
    ring(0, 0, 0, .3, 28);
  }
  // ---- FILM EDITION (23.12.2026): signs of their own for the memories that shared one with another memory (owner: "every piece of graphic needs to be unique not repeating")
  else if (kind === 'tombs') { // Enkomi, the dead beneath the town: houses on the ground, under them a shaft and a chamber with gifts set down in it (nobody is drawn)
    flat2([[-.62, .56], [.62, .56]], 0, false); box(-.52, .56, -.1, -.16, .8, .1); box(.14, .56, -.1, .5, .77, .1); L(-.04, .56, 0, -.04, .36, 0); L(.06, .56, 0, .06, .36, 0);
    for (let i = 0; i < 26; i++) { const p = i / 26 * TAU, q = (i + 1) / 26 * TAU; L(.02 + Math.cos(p) * .32, .2 + Math.sin(p) * .16, 0, .02 + Math.cos(q) * .32, .2 + Math.sin(q) * .16, 0); }
    for (const [x, r] of [[-.14, .04], [0, .032], [.14, .042]]) { ringV(x, .1 + r, 0, r, 12); L(x - r * .5, .1 + r * 2, 0, x + r * .5, .1 + r * 2, 0); } L(-.2, .27, 0, .22, .27, 0); ring(0, 0, 0, .66, 36);
  } else if (kind === 'model') { // the figure makers: a clay model of a round building with small figures inside, and beside it one large figure of stone
    ring(-.14, 0, 0, .34); ring(-.14, .26, 0, .34); for (let i = 0; i < 7; i++) { const p = i / 7 * TAU + 1.2; L(-.14 + Math.cos(p) * .34, 0, Math.sin(p) * .34, -.14 + Math.cos(p) * .34, .26, Math.sin(p) * .34); }
    L(-.2, 0, .34, -.2, .18, .34); L(-.08, 0, .34, -.08, .18, .34); L(-.2, .18, .34, -.08, .18, .34); person(-.24, -.04, .15); person(-.06, .06, .13); person(-.14, -.14, .12); person(.02, -.06, .12);
    person(.52, 0, .46); L(.4, .3, 0, .64, .3, 0); ring(0, 0, 0, .7, 36);
  } else if (kind === 'workshop') { // Erimi: rows of rooms on three sides of a working court, square basins in the court, cloth on a line
    box(-.6, 0, -.5, .6, .14, -.32); box(-.6, 0, .32, .6, .14, .5); box(-.6, 0, -.32, -.42, .14, .32); for (const x of [-.3, 0, .3]) { L(x, 0, -.5, x, .14, -.5); L(x, 0, .5, x, .14, .5); }
    for (const [x, z] of [[-.26, -.14], [-.02, -.14], [-.26, .08], [-.02, .08]]) flatH([[x, z], [x + .16, z], [x + .16, z + .14], [x, z + .14]], .012);
    L(.2, 0, .1, .2, .24, .1); L(.52, 0, .1, .52, .24, .1); L(.2, .24, .1, .52, .24, .1); for (const x of [.24, .34, .44]) flat2([[x, .24], [x + .07, .24], [x + .07, .08], [x, .08]], .1); ring(0, 0, 0, .74, 36);
  } else if (kind === 'headland') { // strongholds: a headland in the sea, a thick wall across its neck with a gate, long houses behind the wall
    flatH([[-.3, .5], [-.36, .2], [-.3, -.2], [-.12, -.5], [.12, -.52], [.32, -.22], [.36, .2], [.3, .5]], 0, false);
    box(-.36, 0, .2, -.07, .16, .29, 2); box(.07, 0, .2, .36, .16, .29, 2); L(-.07, .16, .245, .07, .16, .245); box(-.2, 0, -.14, .12, .09, -.02); box(-.06, 0, -.36, .2, .09, -.24);
    for (const z of [-.62, -.7]) for (let i = 0; i < 5; i++) { const x = -.5 + i * .25; L(x, 0, z, x + .08, .03, z); L(x + .08, .03, z, x + .16, 0, z); } ring(0, 0, 0, .78, 36);
  } else if (kind === 'hillwall') { // two towns by the copper hills: one hill with a flat top, seen from the side, a wall along its top with a gate in the wall
    slab([[-.7, 0], [-.5, .12], [-.32, .24], [-.2, .3], [.2, .3], [.32, .24], [.5, .12], [.7, 0]], .12);
    box(-.22, .3, -.1, -.06, .46, .1, 2); box(.06, .3, -.1, .22, .46, .1, 2); box(-.06, .4, -.1, .06, .46, .1, 2); L(-.2, .3, .1, -.2, .46, .1); L(.2, .3, .1, .2, .46, .1); ring(.05, 0, 0, .8, 36);
  } else if (kind === 'grid') { // Enkomi rebuilt: straight streets and square blocks, one house of cut stone far larger than the others, and the god with the horned cap that lay in it
    poly([[-.6, 0, -.5], [.6, 0, -.5], [.6, 0, .5], [-.6, 0, .5]], true); L(0, 0, -.5, 0, 0, .5); for (let i = -2; i <= 2; i++) L(-.6, 0, i * .2, .6, 0, i * .2);
    for (let i = -2; i <= 2; i++) for (const x of [-.44, -.2, .22, .46]) { if (i === 0 && x === .22) continue; box(x - .09, 0, i * .2 - .07, x + .09, .05, i * .2 + .07); }
    box(.06, 0, -.09, .4, .13, .09, 2); person(.23, 0, .3, .2); L(.2, .49, 0, .16, .56, 0); L(.26, .49, 0, .3, .56, 0); ring(0, 0, 0, .8, 36);
  } else if (kind === 'giants') { // the small elephant (1 m) and the small hippo (70 cm), both to one scale: the outlines of the bodies modelled for the scene (scratch tool gly.py)
    flat2([[-0.72, 0.003], [-0.658, 0.003], [-0.636, 0.016], [-0.632, 0.037], [-0.645, 0.068], [-0.621, 0.203], [-0.596, 0.286], [-0.575, 0.291], [-0.471, 0.278], [-0.347, 0.292], [-0.32, 0.286], [-0.313, 0.275], [-0.301, 0.203], [-0.294, 0.027], [-0.274, 0.004], [-0.202, 0.004], [-0.191, 0.009], [-0.179, 0.027], [-0.195, 0.078], [-0.187, 0.337], [-0.168, 0.389], [-0.135, 0.451], [-0.091, 0.514], [-0.067, 0.528], [-0.036, 0.527], [0.057, 0.499], [0.078, 0.477], [0.104, 0.358], [0.109, 0.265], [0.136, 0.151], [0.149, 0.13], [0.213, 0.069], [0.233, 0.071], [0.243, 0.089], [0.192, 0.176], [0.179, 0.286], [0.185, 0.4], [0.169, 0.545], [0.109, 0.688], [0.047, 0.774], [0.006, 0.804], [-0.036, 0.81], [-0.067, 0.803], [-0.146, 0.741], [-0.171, 0.732], [-0.264, 0.734], [-0.378, 0.703], [-0.481, 0.707], [-0.606, 0.692], [-0.699, 0.7], [-0.74, 0.694], [-0.782, 0.669], [-0.813, 0.632], [-0.834, 0.629], [-0.849, 0.617], [-0.889, 0.337], [-0.873, 0.337], [-0.844, 0.454], [-0.834, 0.466], [-0.803, 0.4], [-0.74, 0.308], [-0.727, 0.223], [-0.746, 0.037], [-0.739, 0.016]], 0);
    flat2([[0.083, 0.004], [0.154, 0.003], [0.163, 0.009], [0.168, 0.021], [0.155, 0.047], [0.158, 0.065], [0.172, 0.097], [0.19, 0.118], [0.332, 0.105], [0.456, 0.119], [0.474, 0.116], [0.489, 0.092], [0.501, 0.011], [0.51, 0.003], [0.581, 0.003], [0.595, 0.021], [0.577, 0.056], [0.587, 0.145], [0.614, 0.181], [0.66, 0.219], [0.705, 0.244], [0.758, 0.258], [0.909, 0.24], [0.936, 0.251], [0.952, 0.269], [0.961, 0.305], [0.949, 0.34], [0.936, 0.354], [0.887, 0.376], [0.859, 0.403], [0.82, 0.436], [0.74, 0.456], [0.723, 0.471], [0.705, 0.455], [0.687, 0.454], [0.554, 0.482], [0.421, 0.466], [0.314, 0.474], [0.19, 0.463], [0.101, 0.468], [0.048, 0.454], [0.008, 0.42], [-0.028, 0.358], [-0.054, 0.252], [-0.041, 0.242], [-0.023, 0.263], [0.003, 0.216], [0.068, 0.145], [0.077, 0.092], [0.072, 0.021]], .16);
    flat2([[-.07, .72], [-.17, .66], [-.15, .52], [-.06, .55]], 0, false); L(.03, .58, .02, .2, .46, .06); L(.2, .46, .06, .3, .52, .06); L(.05, .655, 0, .062, .65, 0); L(.812, .42, .16, .824, .415, .16); ring(0, 0, 0, .98, 40);
  } else if (kind === 'press') { // Maroni: a house of cut stone, and in it a press for olive oil and the jars that hold the oil
    box(-.56, 0, -.3, .16, .3, .3, 0); for (const y of [.1, .2]) { L(-.56, y, .3, .16, y, .3); L(.16, y, .3, .16, y, -.3); }
    cyl(.42, .05, .15, 0, .07, 6, 2); L(.42, .07, .2, .42, .07, .32); cyl(.42, .05, .05, .07, .26, 4, 0); L(.2, .3, .05, .64, .3, .05);
    for (const x of [-.4, -.2, 0]) { ringV(x, .14, .34, .08, 14); L(x - .04, .22, .34, x + .04, .22, .34); } ring(0, 0, 0, .74, 36);
  }

  const root = new THREE.Group(), spin = new THREE.Group(); spin.position.y = .34; root.add(spin);
  // lines with a real width (2.4 pixels, dark) over a wider white copy: the sign reads on white ground and on coloured ground alike
  const geo = new FAT.LineSegmentsGeometry(); geo.setPositions(seg);
  const lineMat = new FAT.LineMaterial({ color: 0x0b4a68, linewidth: 2.4, transparent: true, opacity: 0, depthTest: false }), glowMat = new FAT.LineMaterial({ color: 0xffffff, linewidth: 5.6, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  const halo = new FAT.LineSegments2(geo, glowMat); halo.renderOrder = 8; spin.add(halo);
  const lines = new FAT.LineSegments2(geo, lineMat); lines.renderOrder = 9; spin.add(lines);
  const mats = { 1: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), 2: new THREE.MeshBasicMaterial({ color: 0x9ad6ee, transparent: true, opacity: 0, depthWrite: false }), 3: new THREE.MeshBasicMaterial({ color: 0x3aa3d6, transparent: true, opacity: 0, depthWrite: false }) };
  const base = { 1: .34, 2: .5, 3: .62 }, meshes = [];
  for (const f of fills) {
    let g; if (f[0] === 'c') { g = new THREE.CylinderGeometry(f[3], f[3], f[5] - f[4], 20); g.translate(f[1], (f[4] + f[5]) / 2, f[2]); } else if (f[0] === 'b') { g = new THREE.BoxGeometry(f[4] - f[1], f[5] - f[2], f[6] - f[3]); g.translate((f[1] + f[4]) / 2, (f[2] + f[5]) / 2, (f[3] + f[6]) / 2); } else continue;
    const me = new THREE.Mesh(g, mats[f[f.length - 1]] || mats[1]); me.renderOrder = 5; spin.add(me); meshes.push(me);
  }
  const bg = new THREE.BufferGeometry(); const bp = [0, 0, 0, 0, .34, 0]; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + 1) / 24 * TAU; bp.push(Math.cos(a) * .1, .004, Math.sin(a) * .1, Math.cos(b) * .1, .004, Math.sin(b) * .1); }
  bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); const beamMat = new THREE.LineBasicMaterial({ color: 0x1c84b8, transparent: true, opacity: 0, depthTest: false }); const beam = new THREE.LineSegments(bg, beamMat); beam.renderOrder = 6; root.add(beam);
  const total = seg.length / 6; // line pieces
  return {
    root, spin,
    setRes(w, h) { lineMat.resolution.set(w, h); glowMat.resolution.set(w, h); },
    update(form, alpha) { const k = form * form * (3 - 2 * form); geo.instanceCount = Math.floor(total * k); lineMat.opacity = alpha; glowMat.opacity = alpha * .85; beamMat.opacity = alpha * .8; for (const key in mats) mats[key].opacity = base[key] * alpha * Math.max(0, k * 1.6 - .6); },
    dispose() { geo.dispose(); bg.dispose(); lineMat.dispose(); glowMat.dispose(); beamMat.dispose(); for (const me of meshes) me.geometry.dispose(); for (const key in mats) mats[key].dispose(); },
  };
}
