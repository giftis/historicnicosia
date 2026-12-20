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

export const SCENES = {
  // Khirokitia, about 7000 to 6000 BC. Recorded: round houses 2 to 9 m across, of stone and mud, packed close together; a village wall 2.5 m thick,
  // still 3 m high; the dead buried crouched under the house floors; no pottery yet. Assumed: flat roofs (as in the reconstruction at the site),
  // the heights, the doorways, where each house stands, level ground (the real village climbs a steep slope), the people.
  khirokitia(K) {
    const T = K.THREE, TAU = Math.PI * 2, stone = () => K.mat('rubble', 1, 1, { tile: 1.6 }), mud = () => K.mat('earth', 1, 1, { tile: 3.4, color: 0xeedcba }), roofM = () => K.mat('earth', 1, 1, { tile: 2.6, color: 0xcdb590 }), dark = K.plain(0x241c14, { rough: 1 });
    const lift = []; // the parts of the opened house that are taken away to look inside
    function house(x, z, d, open) {
      const r = d / 2, t = Math.min(.55, r * .3), hs = .9 + K.rnd() * .4, h = 2.3 + r * .12, parts = open ? [[0, Math.PI, 0], [Math.PI, TAU, 1]] : [[0, TAU, 0]];
      for (const [a0, a1, up] of parts) { const a = arcWall(K, r, t, 0, hs, a0, a1, stone(), x, z), b = arcWall(K, r - .04, t - .06, hs, h, a0, a1, mud(), x, z); if (up) lift.push(a, b); }
      const roof = K.mesh(new T.CylinderGeometry(r + .12, r + .08, .24, 30), roofM(), x, h + .12, z); if (open) lift.push(roof);
      const door = K.mesh(new T.BoxGeometry(.8, 1.35, .5), dark, x + Math.sin(.5) * (r - .2), .68, z + Math.cos(.5) * (r - .2)); door.rotation.y = .5; if (open) lift.push(door);
      K.mesh(new T.CircleGeometry(r - t, 26), K.mat('earth', d, d, { tile: 5, color: 0xf3e6cc, normal: false }), x, .04, z).rotation.x = -Math.PI / 2; // the floor, plastered with mud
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
    return {
      top: 3.2, cut: null,
      labels: [[-19.5, 3.4, 1, 'The village wall: 2.5 m thick', 'note'], [-6, 3.6, -2, 'Stone below, mud above', 'note'], [1, .5, 3.4, 'A grave under the floor', 'note']],
      note: { recorded: 'round houses 2 to 9 m across of stone and mud, close together; a wall 2.5 m thick and still 3 m high; graves under the house floors.', assumed: 'flat roofs (as rebuilt at the site), the heights, the doorways, where each house stands, level ground (the real village climbs a steep slope), the people. The grave is shown as its pit only.' },
      update(dt, form, step, cut) { for (const o of lift) o.visible = cut < .5; },
    };
  },

  // The well of Mylouthkia, about 8400 BC. Recorded: a round shaft through the limestone to the water at 8 m, with holds for hands and feet.
  // Assumed: the width of the shaft (0.9 m), the low ring of upcast stones at its mouth, the people, the baskets, the plants.
  well(K) {
    const T = K.THREE, D = 8, R = .45, W = 9, L = 30, F = 9.4; // depth of the shaft, its radius, half width and length of the opened ground, depth of the opening
    // the opened ground: three walls and a floor of the cut, in the pale local rock under a band of soil
    const rock = (w, h) => K.mat('earth', w, h, { tile: 4.2, color: 0xf2ead6, rough: 1 }), soil = (w) => K.mat('soil', w, .5, { tile: 1.6, color: 0xb89c78 }); // pale local rock (drawn with the dry-earth texture, lightened) under a band of soil
    const wall = (w, x, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; K.add(g); const a = new T.Mesh(new T.PlaneGeometry(w, F - .5), rock(w, F - .5)); a.position.y = -.5 - (F - .5) / 2; g.add(a); const b = new T.Mesh(new T.PlaneGeometry(w, .5), soil(w)); b.position.y = -.25; g.add(b); return g; };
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
    // people at the well (assumed): two at the mouth, one carrying a basket to and fro, one sitting
    K.person({ at: [-1.1, -.9], face: 60 }); K.person({ at: [1.0, -1.3], face: -40, woman: true });
    K.person({ at: [2.5, -2], woman: true, walk: [[1.6, -1.6], [5, -7], [10, -15], [14, -24]], speed: .95 });
    K.person({ at: [-3.2, -3.4], face: 110, clip: 'Sitting', y: .0 }); K.mesh(new T.DodecahedronGeometry(.34, 0), K.mat('rubble', .8, .8, { tile: 1 }), -3.2, .18, -3.42).scale.set(1.2, .75, 1); // he sits on a stone
    K.prop('wicker_basket_01', 1.7, -.7, 1.2, .4); K.prop('wicker_basket_01', -2.6, -2.9, 1.0, 1.9);
    for (const [x, z, s] of [[-7, -6, 1.6], [6.5, -9, 1.9], [-11, -15, 2.2], [12, -5, 1.4], [-4, -17, 1.8], [16, -19, 2.1], [-15, -3, 1.7], [3, -23, 2.3]]) K.prop(K.rnd() < .5 ? 'shrub_02' : 'shrub_04', x, z, s, K.rnd() * 6);
    return {
      top: 1.2, deep: F, cut: [-W, 0, W, L],
      labels: [[R + .9, -D / 2, .2, '8 m down to the water', 'note'], [-R - 1.1, -2.2, .2, 'Holds for hands and feet', 'note'], [R + .8, -D + .5, .2, 'Water', 'note']],
      note: { recorded: 'a round shaft through the limestone to the water at 8 m, with holds for hands and feet cut into its sides.', assumed: 'the width of the shaft (0.9 m), the ring of dug-out stone at its mouth, the people and their clothes, the baskets and the plants. The ground is shown opened so the shaft can be seen; nobody dug it open like this.' },
      update() {},
    };
  },
};
