// "Before Ledra": the close-up scenes. Each is built in metres round the place itself (x east, z south, y up) with the kit of before-kit.js.
// A scene returns { top (its height in m, for the forming), cut (a rectangle of ground to open, in m: [x0, z0, x1, z1], or null), labels,
// update(dt, t, step), note: { recorded, assumed } }. The engine (before.js) flies the camera, opens the ground and shows the labels.
// RULES (docs/SOURCING.md and the owner's standard for scenes): what a source gives is built as given; everything else is named as assumed
// in the note, which the card shows. No dead bodies. People are illustration: plain undyed cloth, bare legs.

export const SCENES = {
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
