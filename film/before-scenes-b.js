// ISLAND FILM, second file of scenes (24.12.2026): the four kingdoms that were only a light on the map: Lapethos, Marion, Soloi, Chytroi.
// Written by the session that made the old island page; the scenes use the helpers of before-scenes.js and are added to its list. x east, z south, metres.
import { SCENES, hill9, axis9, water9, grove9, wood9, boxField9, tombs9, boat9, line9, lathe9 } from './before-scenes.js?v=2612241604';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const finer = (ax, a, b, s) => { const o = ax.slice(); for (let v = a; v <= b; v += s) o.push(v); o.sort((p, q) => p - q); return o.filter((v, i) => !i || v - o[i - 1] > .04); }; // a stretch of an axis with points close together
const rim = (a9, e) => (a9 > 0 ? a9 * sm(0, 130, e) : a9) - 1.2 * (1 - sm(0, 50, e)); // towards the edge of a scene the land sinks to the level of the map
function houses(K, n, gen, ok) { const hs = []; for (let i = 0; i < n * 30 && hs.length < n; i++) { const [x, z] = gen(); if (!ok(x, z)) continue; const a = 6 + K.rnd() * 4.6, b = 5 + K.rnd() * 2.4; if (hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < (Math.max(a, b) + Math.max(q[2], q[3])) / 2 + .9)) continue; hs.push([x, z, a, b, 3 + K.rnd() * .7, (K.rnd() - .5) * .3 + (K.rnd() < .5 ? 0 : Math.PI / 2)]); } return hs; }
// the film lays the shadows of a place on a flat sheet at the level of its ground; these places stand on hills and terraces, so their own ground takes the shadows and the sheet is put away
const ownShadow = (K, land) => { land.receiveShadow = true; return () => { for (const o of K.group.children) if (o.userData.noShadow && o.geometry && o.geometry.type === 'CircleGeometry') o.visible = false; }; };
const people = (K, y9, list) => { for (const [x, z, f, w] of list) K.person({ at: [x, z], y: y9(x, z), face: f, woman: !!w }); };

// LAPETHOS. Read whole (ancientcyprus.com, "Lapithos"): "On the north coast below the Kyrenia range ... where one of the range's two great springs rises"; "a narrow, fertile alluvial plain";
// "Kastros is the plateau of the old boys' school in the village centre, about 25 m below Ayia Anastasia"; "The Swedish expedition dug 28 tombs at Kastros"; "the site of its city has not been
// located with certainty"; "Several Kastros tombs, 412, 417, 420 and 422 ... held one to three bodies in the dromos, outside the sealed chamber and usually without offerings"; "It has no large
// natural harbour, but its shore is sheltered"; the Bronze Age cemetery by the sea "less than 2 km north of the Ayia Anastasia plateau". Wikipedia, "Swedish Cyprus Expedition": "The Iron age tombs
// were cut into the rock", "most of them are different kinds of dromos tombs", "family graves", "tomb 403 and 420, where women were buried carrying gold jewellery ... five gold plaques with
// figural representations, spindle whorls". Bryn Mawr review 2020.01.45: "The dead seem to have been laid out on the chamber floor with pots usually placed around the upper body".
SCENES.lapethos = function (K) {
  const T = K.THREE, P = [[-1080, -13], [-1030, -6], [-1004, -.4], [-985, 1.6], [-300, 25], [-262, 33], [-226, 34], [-190, 43], [-150, 44], [-104, 61], [-92, 62], [72, 62], [124, 86], [136, 87], [262, 89], [640, 200], [770, 214], [1120, 130]];
  const riv = (z) => 178 + Math.sin(z / 84) * 26 + Math.sin(z / 31) * 5, TX = 0, TZ = -24, DEEP = 2.4;
  const pit = (x, z) => Math.max(DEEP * sm(0, .3, Math.min(1.6 - Math.abs(x - TX), 1.4 - Math.abs(z - TZ))), z > TZ + 1.3 && z < TZ + 9 ? DEEP * (1 - (z - TZ - 1.3) / 7.7) * sm(0, .2, .8 - Math.abs(x - TX)) : 0);
  const alt = (x, z) => { const zz = z - 60 * Math.sin(x / 300) * sm(-500, -900, z), n = (Math.sin(x / 46) * Math.cos(z / 58) * .9 + Math.sin(x / 131 + z / 97) * 2.2) * sm(-960, -700, z) * (1 - sm(130, 60, Math.max(Math.abs(x) - 60, Math.abs(z + 10) - 30))); let h = line9(P, zz) + (zz > -990 ? n : 0) + sm(300, 700, z) * Math.sin(x / 150 + 1) * 22; if (z > 262) h = 89 + (h - 89) * sm(1090, 430, Math.abs(x)); if (z > -985 && z < 262) h -= 2.4 * (1 - sm(3, 15, Math.abs(x - riv(z)))) * sm(-990, -940, z); return h - pit(x, z); };
  const X0 = -1100, X1 = 1100, Z0 = -1160, Z1 = 1120, y9 = (x, z) => rim(alt(x, z), Math.min(x - X0, X1 - x, Z1 - z)), onK = (x, z) => Math.abs(x) < 100 && z > -96 && z < 76;
  const land9 = hill9(K, finer(axis9(X0, X1, -190, 260, 6, 26), TX - 4, TX + 4, .25), finer(axis9(Z0, Z1, -330, 300, 6, 26), TZ - 3, TZ + 10.5, .25), y9, 5, (x, z) => (onK(x, z) ? .1 : z < -300 ? .95 * sm(-1000, -940, z) : .55));
  { const w = []; for (let z = 262; z >= -1000; z -= 14) w.push([riv(z), y9(riv(z), z), z]); water9(K, w, 2.2, .45); }
  // the spring: the water comes out under a face of rock into a pool
  const SX = riv(262), SZ = 268, sy = y9(SX, SZ); K.mesh(new T.CircleGeometry(6, 28), K.plain(0x6f93a4, { rough: .4 }), SX, sy + .5, SZ - 2).rotation.x = -Math.PI / 2; for (let i = 0; i < 7; i++) { const r = K.mesh(new T.DodecahedronGeometry(3 + K.rnd() * 2.4, 0), K.mat('rubble', 4, 4, { tile: 3, color: 0xd9cfbc }), SX - 9 + i * 3 + K.rnd(), sy + 2 + K.rnd() * 2, SZ + 5 + K.rnd() * 2); r.rotation.set(K.rnd() * 3, K.rnd() * 3, 0); r.scale.y = 1.3; }
  // Kastros: the passages of the tombs, cut down into the rock of the plateau
  const tb = []; for (let i = 0; i < 400 && tb.length < 27; i++) { const x = -84 + K.rnd() * 168, z = -84 + K.rnd() * 146; if (Math.hypot(x - TX, z - TZ - 3) < 14 || tb.some((q) => Math.hypot(q[0] - x, q[1] - z) < 15)) continue; tb.push([x, z, (K.rnd() - .5) * .9, 5 + K.rnd() * 3]); } tombs9(K, tb, y9);
  // tomb 420, opened: the passage leads down to the chamber; the stone that closed it; the gifts on the floor
  const fy = 62 - DEEP, rockF = K.mat('mud', 2.6, 2.6, { tile: 1.8, color: 0xd9cdb4 }), gold = K.plain(0xe8b84a, { rough: .3, metal: .9 }), clay = [0xc9a078, 0xb98862, 0xd8c3a0].map((c) => K.plain(c, { rough: .85 }));
  K.mesh(new T.BoxGeometry(1.1, .16, 1.45), K.plain(0xddd2ba, { rough: 1 }), TX + 1.9, 62.1, TZ + 3.4).rotation.y = .2; /* the stone that closed the chamber, lifted out and laid beside the passage */ 
  { const fl = K.mesh(new T.PlaneGeometry(2.52, 2.02), rockF, TX, fy + .03, TZ); fl.rotation.x = -Math.PI / 2; const rp = K.mesh(new T.PlaneGeometry(1.02, Math.hypot(7.7, DEEP) + .3), rockF, TX, 62 - DEEP / 2 + .04, TZ + 1.3 + 3.85); rp.rotation.x = -Math.PI / 2 - Math.atan2(DEEP, 7.7); }
  const matG = K.mesh(new T.PlaneGeometry(.85, 1.95), K.plain(0xb9a57a, { rough: 1 }), TX + .35, fy + .06, TZ - .1); matG.rotation.x = -Math.PI / 2;
  const cloth = K.mesh(new T.SphereGeometry(.5, 20, 12), K.plain(0xd9cfb8, { rough: 1 }), TX + .35, fy + .08, TZ - .05); cloth.scale.set(.46, .13, 1.55); // the dead woman is not shown: a cloth lies over her place
  for (let i = 0; i < 5; i++) K.mesh(new T.BoxGeometry(.045, .004, .032), gold, TX + .19 + i * .08, fy + .135, TZ - .56); for (const e of [-1, 1]) K.mesh(new T.TorusGeometry(.014, .004, 8, 18), gold, TX + .35 + e * .11, fy + .075, TZ - .8).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) K.mesh(new T.CylinderGeometry(.006, .016, .014, 10), clay[1], TX + .08 + i * .04, fy + .07, TZ + .2);
  const jar = lathe9(T, [[0, 0], [.07, .01], [.15, .12], [.17, .22], [.12, .33], [.06, .38], [.065, .44], [.08, .46]], 20, 24), bowl = lathe9(T, [[0, 0], [.05, .01], [.11, .05], [.13, .09]], 18, 12), amph = lathe9(T, [[0, 0], [.09, .02], [.2, .25], [.22, .42], [.14, .6], [.07, .66], [.07, .78], [.1, .8]], 22, 30);
  [[-.9, -1, jar, 0, 1], [-.55, -1.1, bowl, 1, 1], [-.2, -1.15, jar, 2, .8], [-1.1, -.5, amph, 1, 1], [-.75, -.55, bowl, 2, 1.2], [1.1, -1.05, jar, 1, 1.1], [1.2, -.6, bowl, 0, 1], [-1.2, .1, jar, 2, .9], [-.85, .35, bowl, 1, .9], [1.25, -.1, amph, 0, .8], [-1.25, .8, jar, 0, 1.2]].forEach(([x, z, g, c, k]) => { K.mesh(g, clay[c], TX + x * .84, fy + .04, TZ + z * .74).scale.setScalar(k * .72); });
  people(K, y9, [[TX + 3.2, TZ + 1, 270, 1], [TX + 3.4, TZ - .6, 265, 0], [TX - 3.1, TZ - .4, 90, 1], [TX + 1.6, TZ + 10.6, 0, 0], [SX - 5, SZ - 7, 20, 1], [SX - 2, SZ - 8.5, 350, 1]]);
  grove9(K, wood9(K, 1300, -1040, 1040, -960, 300, y9, (x, z) => alt(x, z) > 2.5 && !onK(x, z) && Math.abs(x - riv(z)) > 6 && Math.hypot(x - SX, z - SZ) > 11 && !(Math.abs(x + 330) < 66 && Math.abs(z + 600) < 50), ['olive', 'bush', 'oak', 'pine', 'olive', 'bush']));
  grove9(K, wood9(K, 1100, -1000, 1000, 300, 1060, y9, () => true, ['pine', 'pine', 'oak', 'bush']));
  return {
    top: 90, yAt: y9, cut: null, shadowR: 420, shore: 4, landR: 2400, land: (x, z) => alt(x, z) > -2.4,
    labels: [[0, 78, -10, 'Kastros: some thirty tombs, cut into the rock', 'note', 2600], [0, 108, 200, 'The town itself has never been found', 'note', 2600], [SX, 104, SZ, 'One of the two great springs of the mountains', 'note', 2600], [120, 14, -1010, 'A sheltered shore, but no natural harbour', 'note', 2600],
      [TX - 1.2, 62.9, TZ - 1.2, 'Tomb 420: a woman buried with gold', 'note', 70], [TX, 62.7, TZ + 6.4, 'The passage down to the chamber', 'note', 70], [TX + 1.1, fy + .75, TZ - .8, 'Five small plaques of gold with figures, and earrings', 'note', 12], [TX - 1, fy + .9, TZ - .6, 'Vessels set round the head', 'note', 12]],
    note: { film: 'the light and the shadows.', recorded: 'a great spring and a narrow fertile plain under the mountains; on the plateau of Kastros 28 to 30 tombs of 1050 to 750 BC cut into the rock, family tombs used again and again; women with gold jewellery and five gold plaques in tombs 403 and 420; one to three bodies in the passage of four tombs; the town itself not found.', assumed: 'every height and the form of the slopes, the distance to the sea (the record gives less than 2 km for a cemetery by the shore), where each tomb lies on the plateau and which way it points, the size of tomb 420 and where its gifts lay, the people and the trees. The dead woman is not shown.' },
    update: ownShadow(K, land9) };
};

// MARION. Read (J. S. Smith, "The Changing Urban Landscape of Marion", books.openedition.org/efa/3001): "The Cypro-Geometric period marks the first concentrated and continuous settlement in the
// region."; "thus far Cypro-Geometric I-II tombs are dispersed south of the Peristeries and Petrerades settlement plateaus."; Evrethades "began with a cluster of six chamber tombs from the early
// Cypro-Geometric period.", "Two rows of tombs are within 25 meters of one another."; "easy access to the well-watered Chrysochou river valley"; "an easy land route near the ancient shoreline";
// "in the Iron Age just five kilometers to the east" (the mines). Princeton's page on its excavation: "the earliest architectural remains recovered so far date to around 1000 B.C.". Wikipedia,
// "Marion, Cyprus": "The kingdom was rich in gold and copper ore, mined chiefly in the nearby Limni Mines."; "Few remains of the city have been found."
SCENES.marion = function (K) {
  const T = K.THREE, SH = [[-900, -2000], [900, -2000]], shore = (x) => line9(SH, x), riv = (z) => -400 + Math.sin(z / 110) * 40 - z * .06;
  const pl = (x, z, cx, cz, a, b, h) => h * sm(1.22, .8, Math.hypot((x - cx) / a, (z - cz) / b) + Math.sin(Math.atan2(z - cz, x - cx) * 3 + cx) * .07), A = [170, -40, 200, 135, 22], B = [-190, 30, 150, 112, 19];
  const alt = (x, z) => { const d = z - shore(x), n = Math.sin(x / 52) * Math.cos(z / 44) * .6 + Math.sin(x / 140 + z / 120) * 1.4; let h = d < 0 ? -13 * sm(0, -50, d) - .4 : 1.2 + 2.4 * sm(0, 40, d) + .014 * d + n * sm(10, 90, d) + Math.max(pl(x, z, ...A), pl(x, z, ...B)) + 14 * sm(380, 900, z); if (d > 0) h = Math.min(h, .7 + 4 * sm(4, 26, Math.abs(x - riv(z))) + Math.max(0, Math.abs(x - riv(z)) - 26) * .4); return h; };
  const X0 = -820, X1 = 820, Z0 = -700, Z1 = 760, y9 = (x, z) => rim(alt(x, z), Math.min(x - X0, X1 - x, z - Z0, Z1 - z)), top = (x, z, q) => Math.hypot((x - q[0]) / q[2], (z - q[1]) / q[3]) < .74;
  const hs = houses(K, 170, () => [A[0] + (K.rnd() - .5) * 320, A[1] + (K.rnd() - .5) * 220], (x, z) => top(x, z, A)).concat(houses(K, 95, () => [B[0] + (K.rnd() - .5) * 250, B[1] + (K.rnd() - .5) * 190], (x, z) => top(x, z, B)));
  const land9 = hill9(K, axis9(X0, X1, -540, 400, 6, 26), axis9(Z0, Z1, -580, 320, 6, 26), y9, 5, (x, z) => (hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 15) ? .12 : sm(0, 50, z - shore(x)))); boxField9(K, hs, y9);
  { const w = []; for (let z = 700; z >= Z0 + 20; z -= 16) w.push([riv(z), y9(riv(z), z), z]); water9(K, w, 5, .5); }
  // the tombs south of the two plateaus: the six of Evrethades in two rows, and single ones
  const tb = [[236, 176, .1, 8], [248, 177, 0, 7], [260, 175, -.1, 8], [238, 198, .1, 7], [250, 199, 0, 8], [262, 197, -.1, 7], [-60, 236, .4, 7], [-44, 246, .2, 6], [60, 268, -.3, 7], [-250, 226, .2, 6], [380, 150, -.2, 6]]; tombs9(K, tb, y9);
  // copper from the mines in the east, and the boats on the shore
  const road = [[590, 70], [520, 84], [450, 60], [390, 30], [330, 0]]; for (const [w8, o] of [[0, 0], [-6, 3], [-13, -2], [-34, 1], [-41, -3]]) K.animal('donkey', { at: [590, 70 + o], h: 1.3, wait: w8, walk: road.map((q) => [q[0], q[1] + o]), speed: 1, yAt: y9 });
  people(K, y9, [[330, 4, 90, 0], [326, -3, 100, 1], [248, 186, 0, 0], [252, 188, 340, 1], [-180, 96, 180, 1]]);
  grove9(K, wood9(K, 1500, -760, 760, -500, 720, y9, (x, z) => z - shore(x) > 26 && Math.abs(x - riv(z)) > 12 && !hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 13) && !tb.some((q) => Math.hypot(q[0] - x, q[1] - z) < 10) && !(Math.abs(x + 20) < 66 && Math.abs(z + 300) < 50) && !road.some((q) => Math.hypot(q[0] - x, q[1] - z) < 60 && Math.abs(z - q[1]) < 12), ['olive', 'bush', 'oak', 'bush', 'pine', 'olive']));
  return {
    top: 30, yAt: y9, cut: null, shadowR: 430,
    labels: [[170, 40, -60, 'Marion: the first lasting town of the bay', 'note', 2400], [-190, 36, 20, 'A second quarter, on the next plateau', 'note', 2400], [250, 14, 196, 'Six chamber tombs in two rows', 'note', 2400], [riv(-240), 10, -240, 'The river Chrysochou', 'note', 2400], [470, 14, 60, 'Copper from the mines, 5 km to the east', 'note', 2400], [60, 12, -600, 'Down the valley lies the bay', 'note', 2400], [-40, 12, 250, 'More tombs, scattered south of the town', 'note', 2400]],
    note: { film: 'the light and the shadows.', recorded: 'the first concentrated and continuous settlement of the region in these centuries, on the plateaus of Peristeries and Petrerades at Polis; the earliest walls found of about 1000 BC; tombs of the same time scattered south of the plateaus, among them a cluster of six chamber tombs in two rows within 25 m of each other at Evrethades; the river valley of the Chrysochou, a land route near the old shoreline, and mines five kilometres to the east.', assumed: 'every house and street and their number, the form and height of the two plateaus, the place of each tomb, the path of the donkeys, the people and trees. The shore of the bay is not drawn: its place in these centuries was not on the pages read.' },
    update: ownShadow(K, land9) };
};

// SOLOI. Read (K. Nicolaou, Princeton Encyclopedia of Classical Sites, at topostext.org): "On archaeological evidence available today, the city site has been occupied since Geometric times";
// "The city extended on the summit of a hill, a little back from the coast"; "it also extended over a narrow strip of flat land below as far as the harbor."; "One of the tombs dates from the
// Cypro-Geometric period"; "The necropolis extends E and S, with the earliest tombs found in the E necropolis." Wikipedia, "Soli, Cyprus": "The Acropolis Hill was probably the first to be
// inhabited."; "cultivated plains to the east and Cyprus's richest copper district to the south."
SCENES.soloi = function (K) {
  const SH = [[-900, -300], [-250, -338], [150, -322], [900, -250]], shore = (x) => line9(SH, x), riv = (z) => -350 + Math.sin(z / 95) * 30 + z * .05;
  const alt = (x, z) => { const d = z - shore(x), r = Math.hypot(x / 235, (z - 10) / 170) + Math.sin(Math.atan2(z, x) * 3) * .06, n = Math.sin(x / 48) * Math.cos(z / 41) * .7 + Math.sin(x / 150 + z / 110) * 1.6; let h = d < 0 ? -13 * sm(0, -46, d) - .4 : 1.2 + 2.2 * sm(0, 34, d) + .01 * d + n * sm(10, 80, d) + 56 * sm(1.25, .72, r) + ((22 + Math.sin(x / 170) * 12) * sm(300, 520, z) + 46 * sm(480, 800, z)) * sm(820, 420, Math.abs(x)); if (d > 0) h = Math.min(h, .7 + 4 * sm(3, 22, Math.abs(x - riv(z))) + Math.max(0, Math.abs(x - riv(z)) - 22) * .5); return h; };
  const X0 = -820, X1 = 820, Z0 = -520, Z1 = 800, y9 = (x, z) => rim(alt(x, z), Math.min(x - X0, X1 - x, Z1 - z));
  const hs = houses(K, 130, () => [(K.rnd() - .5) * 300, 10 + (K.rnd() - .5) * 220], (x, z) => Math.hypot(x / 235, (z - 10) / 170) < .6);
  const land9 = hill9(K, axis9(X0, X1, -440, 420, 6, 26), axis9(Z0, Z1, -360, 250, 6, 26), y9, 5, (x, z) => (hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 15) ? .12 : sm(0, 40, z - shore(x)) * (x > 280 && z < 240 ? 1 : .7))); boxField9(K, hs, y9);
  { const w = []; for (let z = 740; z >= shore(riv(-330)) - 10; z -= 16) w.push([riv(z), y9(riv(z), z), z]); water9(K, w, 3.4, .5); }
  const tb = [[300, 70, -1.2, 8]]; tombs9(K, tb, y9);
  boat9(K, 30, .05, shore(30) - 24, 1.3, 13, { load: true }); boat9(K, 96, .25, shore(96) + 7, 1.8, 9, { mast: false });
  people(K, y9, [[304, 64, 200, 0], [308, 67, 230, 1], [296, 62, 150, 0], [84, shore(84) + 12, 0, 0], [-20, -170, 0, 1]]);
  grove9(K, wood9(K, 1500, -760, 760, -330, 760, y9, (x, z) => z - shore(x) > 22 && Math.abs(x - riv(z)) > 9 && !hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 13) && Math.hypot(x - 300, z - 70) > 14 && !(Math.abs(x - 560) < 66 && Math.abs(z + 80) < 50), ['olive', 'bush', 'oak', 'pine', 'pine', 'bush']));
  return {
    top: 60, yAt: y9, cut: null, shadowR: 420, shore: 4, landR: 2400, land: (x, z) => alt(x, z) > -2.4,
    labels: [[0, 76, 10, 'Soloi, on the summit of its hill', 'note', 2400], [300, 18, 70, 'One tomb of these centuries is known, east of the hill', 'note', 2400], [0, 12, -250, 'A narrow strip of flat land, down to the shore', 'note', 2400], [-240, 40, 300, 'Towards the copper hills', 'note', 2400], [riv(300), 44, 300, 'A small river', 'note', 2400]],
    note: { film: 'the light and the shadows.', recorded: 'a town on the summit of a hill a little back from the coast, lived in since these centuries, with a narrow strip of flat land below as far as the harbour; the hill probably the first part to be lived on; one tomb of these centuries, the earliest tombs lying east of the town; a small river; plains to the east and the richest copper of the island to the south.', assumed: 'every house and their number, the height and outline of the hill, the line of the shore, the course of the river, the place of the tomb, the boats, people and trees.' },
    update: ownShadow(K, land9) };
};

// CHYTROI. Read: "there is close to zero archaeological or epigraphical data" (M. Iacovou, the memory's source); "The small town was watered for millennia by the Kefalovrysos spring"
// (Wikipedia, "Kythrea"); "One of the two most important springs of the Kyrenia range rises at Lapithos (the other is at Kythrea)" (ancientcyprus.com, "Lapithos"); "A necropolis has been
// discovered." (Wikipedia, "Chytri"; no date given); no wall seen at Chytroi (C. Balandier, the source of the memory "walls").
SCENES.chytroi = function (K) {
  const T = K.THREE, riv = (z) => Math.sin(z / 92) * 34 + Math.sin(z / 37) * 6, SZ = -56;
  const alt = (x, z) => { const n = Math.sin(x / 50) * Math.cos(z / 46) * .7 + Math.sin(x / 150 + z / 120) * 1.6; let h = 13 - .012 * z + n * sm(-30, 60, z) + (130 * sm(-40, -500, z + Math.sin(x / 120) * 34) * (1 - .5 * sm(-540, -700, z)) + sm(-60, -300, z) * Math.sin(x / 90) * 12) * sm(760, 360, Math.abs(x)); if (z > SZ) h = Math.min(h, 13 - .012 * z - 2 + 5 * sm(3, 17, Math.abs(x - riv(z)))); return Math.min(h, 12.2 + 40 * sm(7, 26, Math.hypot(x - riv(SZ), z - SZ + 2))); };
  const X0 = -760, X1 = 760, Z0 = -700, Z1 = 760, y9 = (x, z) => rim(alt(x, z), Math.min(x - X0, X1 - x, z - Z0, Z1 - z)) - (alt(x, z) > 0 ? .2 : 0);
  const hs = houses(K, 150, () => [(K.rnd() - .5) * 300, 40 + K.rnd() * 250], (x, z) => Math.abs(x - riv(z)) > 13 && Math.abs(x - riv(z)) < 130 - z * .12);
  const land9 = hill9(K, axis9(X0, X1, -300, 300, 6, 26), axis9(Z0, Z1, -130, 420, 6, 26), y9, 5, (x, z) => (hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 15) ? .12 : z < -70 ? .5 : .55 + .45 * sm(120, 20, Math.abs(x - riv(z))))); boxField9(K, hs, y9);
  { const w = []; for (let z = SZ; z <= 720; z += 13) w.push([riv(z), y9(riv(z), z), z]); water9(K, w, 2.6, .5); }
  const px = riv(SZ), py = y9(px, SZ); K.mesh(new T.CircleGeometry(8, 30), K.plain(0x6f93a4, { rough: .4 }), px, py + .55, SZ - 1).rotation.x = -Math.PI / 2; for (let i = 0; i < 9; i++) { const r = K.mesh(new T.DodecahedronGeometry(3.4 + K.rnd() * 3, 0), K.mat('rubble', 4, 4, { tile: 3, color: 0xd9cfbc }), px - 13 + i * 3.2 + K.rnd(), py + 2.4 + K.rnd() * 3, SZ - 9 - K.rnd() * 3); r.rotation.set(K.rnd() * 3, K.rnd() * 3, 0); r.scale.y = 1.4; }
  const tb = [[-292, 214, .3, 7], [-306, 226, .1, 6], [-280, 232, .5, 6], [-316, 208, .2, 6]]; tombs9(K, tb, y9);
  people(K, y9, [[px - 6, SZ + 9, 10, 1], [px + 5, SZ + 10, 350, 1], [px + 8, SZ + 12, 320, 0], [riv(150) + 6, 150, 270, 1], [riv(240) - 7, 240, 90, 0]]);
  for (const [w8, o] of [[0, 0], [-9, 2]]) K.animal('donkey', { at: [riv(420) + 12 + o, 420], h: 1.3, wait: w8, walk: [[riv(420) + 12 + o, 420], [riv(300) + 12 + o, 300], [riv(160) + 12 + o, 160], [riv(40) + 10 + o, 40]], speed: .9, yAt: y9 });
  grove9(K, wood9(K, 1300, -700, 700, -30, 720, y9, (x, z) => Math.abs(x - riv(z)) > 6 && !hs.some((q) => Math.hypot(q[0] - x, q[1] - z) < 13) && !tb.some((q) => Math.hypot(q[0] - x, q[1] - z) < 10) && !(Math.abs(x - 380) < 66 && Math.abs(z - 200) < 50) && (Math.abs(x - riv(z)) < 60 || K.rnd() < .4), ['olive', 'oak', 'bush', 'olive', 'oak'])); grove9(K, wood9(K, 700, -700, 700, -640, -90, y9, () => true, ['pine', 'pine', 'bush', 'oak']));
  return {
    top: 40, yAt: y9, cut: null, shadowR: 420,
    labels: [[px, 34, SZ - 6, 'The other great spring of the mountains', 'note', 2400], [20, 26, 190, 'Chytroi: almost nothing of it has been dug', 'note', 2400], [-180, 20, 330, 'No town wall has been found', 'note', 2400], [-296, 16, 220, 'A burial ground is known; its age is not given', 'note', 2400], [riv(470), 12, 470, 'The water of the spring, on its way into the plain', 'note', 2400], [px, py + 5, SZ + 4, 'The water comes out under the rock', 'note', 120]],
    note: { film: 'the light and the shadows.', recorded: 'that close to nothing has been found or read of Chytroi; the great spring of Kythrea, one of the two most important of the Kyrenia range, which watered the town for millennia; a burial ground, without a date on the page read; that no town wall was seen here.', assumed: 'the whole picture of the town: every house and their number, where they stood along the stream, the form of the spring, the pool and the slope, the place of the burial ground, the people, animals and trees.' },
    update: ownShadow(K, land9) };
};
