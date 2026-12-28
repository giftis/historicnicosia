// FILM EDITION of "Before Ledra" (web/filmbefore.html; a copy of city/before.js made on 23.12.2026: the page before.html and its code are not changed by anything here).
// "Before Ledra": the island of Cyprus before the name Ledra is written down, as a memory that is mostly locked.
// The whole island is drawn in white lines; only round the places where something was found and recorded does the land take its colours.
// The sea level follows the time (real sea-floor data), so the coast moves. Memories and sources: before-data.js. Notes: docs/BEFORE-LEDRA.md.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { MEMORIES, KINDS, STATUS, ERAS, SEA_NOTE } from '../city/before-data.js?v=2612281548';
import { buildGlyph } from './before-glyphs.js?v=2612281548'; // film edition: its own copy, with signs of their own for memories that shared one
import { createKit, PHOTOS9, used9, early9, bare9 } from './before-kit.js?v=2612281548';
import { SCENES, make9, samples9 } from './before-scenes.js?v=2612281548';
import { STOPS9, add9, slice9 } from './before-steps.js?v=2612281548'; // work that can stop in the middle
import './before-scenes-b.js?v=2612281548'; // Lapethos, Marion, Soloi, Chytroi (second file of scenes)
import './before-scenes-c.js?v=2612281548'; // film edition (26.12.2026): the towns of the kings in their great days (third file of scenes)
import './before-scenes-f.js?v=2612281548'; // film edition (27.12.2026): Idalion, the hill of Athena (sixth file of scenes)
import { LATER, LATER_ERA } from './before-later.js?v=2612281548'; // memories of the film's own, after the last of the shared story
import { createLook } from './before-look.js?v=2612281548'; // the line of time, and looking around in a place (28.12.2026)
import { createCinema } from './before-cinema.js?v=2612281548';
import { FILM_SOURCES } from './before-sources.js?v=2612281548';

const Q0 = new URLSearchParams(location.search);
ERAS.push(LATER_ERA); MEMORIES.push(...LATER); /* film edition (26.12.2026): the towns of the kings in their great days follow the list of the ten kings */
// film edition: true-size scenes that the film adds to memories of the shared data (city/before-data.js is not changed: the memory is given its scene and the
// close views of single sentences here, in this page only). step: [metres east, metres south, distance m, pitch, heading, height looked at, opened]
// which of a scene's labels stand in the picture of which sentence (by their place in the scene's list); a sentence not named here shows them all
const FILM_LABELS = { klimonas: { 1: [0, 1, 2, 6], 2: [3, 4, 5] }, wells: { 0: [], 1: [3], 2: [1], 3: [4, 9] }, philia: { 1: [1, 2, 3, 4] }, };
// a view: [metres east, metres south, distance m, pitch, heading, height looked at, opened ground (1), the labels that belong to this sentence]
// film edition (24.12.2026, owner: "please make sure the cities shapes and sizes to be historic ... we have a lot of references and excavation sites and they need to match"): the shared data
// puts some places a good way from the real site. The film corrects its own copy of the data (the file city/before-data.js is not changed), so the name on the map, the lit ground, the sign and
// the scene stand together at the site. Read: the coordinates on the site pages of ancientcyprus.com (Enkomi 35°09'57" N 33°52'13" E; Tamassos 35°01'45" N 33°14'38" E; Ayia Varvara-Asprokremnos
// 34°59'46" N 33°20'22" E; Maroni 34°44'46" N 33°22'53" E; Bellapais-Vounous 35°18'54" N 33°22'26" E); Maa-Palaeokastro from OpenStreetMap (the site museum at 34.8528 N 32.3621 E, its entrance at
// 34.8548 N 32.3634 E). How far the data was off: Asprokremnos 4.6 km, Enkomi 1.8 km, Maroni 1.1 km, Maa 1 km, Tamassos 850 m, Vounous 330 m.
const PLACEFIX9 = { 'Enkomi': [33.87028, 35.16583], 'Tamassos': [33.24389, 35.02917], 'Asprokremnos': [33.33944, 34.99611], 'Maroni': [33.38139, 34.74611], 'Maa Palaeokastro': [32.3628, 34.8538], 'Vounous': [33.37389, 35.315] };
for (const m of MEMORIES) for (const p of m.places || []) { const f = PLACEFIX9[p.name] || PLACEFIX9[String(p.name).split(':')[0]]; if (f) { p.lon = f[0]; p.lat = f[1]; } } /* also 'Tamassos: king Admetos' */
const PLACE9 = { hittiteships: { lon: 33.3, lat: 35.95 }, medinet: { lon: 32.6, lat: 25.72 } }; /* by scene name: for a scene that must stand somewhere else than its memory's place */
Object.assign(PLACE9, { idalionlate: { lon: 33.423984, lat: 35.014075 } /* (27.12.2026) the sanctuary on the western hill of Idalion */, paphosgate: { lon: 32.581031, lat: 34.711562 } /* (27.12.2026) the north-east gate of Old Paphos: a point on the berm between gate and tower */, kourionfountain: { lon: 32.884248, lat: 34.667161 }, kourionquake: { lon: 32.88598, lat: 34.66526 }, kourionglad: { lon: 32.88598, lat: 34.66526 }, kourionlate: { lon: 32.88598, lat: 34.66526 } /* (27.12.2026) the hill of Kourion about AD 400: the same point as the scene of AD 200 */, soloirome: { lon: 32.8105, lat: 35.1391 } /* (27.12.2026) Soloi about AD 200: the same point as the scene of the kings' time */, vouni: { lon: 32.773192, lat: 35.159349 } /* (27.12.2026) the middle of the central court of the palace of Vouni (the research's reference point and fit, good to about 3 m) */, oldpaphos: { lon: 32.5736, lat: 34.7068 } /* (27.12.2026) the sanctuary of Aphrodite at Kouklia: the marker of OpenStreetMap inside the fenced site (the wall end itself is not mapped; within about 60 m) */, amathusrome: { lon: 33.14056, lat: 34.71402 } /* (27.12.2026) the hill of Amathus about AD 150: the very place of the kings' Amathus */, kourionapollo: { lon: 32.863459, lat: 34.672922 } /* (27.12.2026) the middle of the sanctuary of Apollo, 2.06 km west and 0.85 km north of the middle of Kourion (research: outlines of OpenStreetMap) */, kition: { lon: 33.63032, lat: 34.9232 } /* (26.12.2026) the middle of Temple 1: the outline of the excavation pit laid on the footpath round it in OpenStreetMap, good to about 4 m */, maa: { lon: 32.36357, lat: 34.8542 }, idalion: { lon: 33.4244, lat: 35.0142 }, amathus: { lon: 33.14056, lat: 34.71402 }, kourion: { lon: 32.88598, lat: 34.66526 }, erimi: { lon: 32.9235, lat: 34.7121 }, souskiou: { lon: 32.5872, lat: 34.72724 }, souskioutomb: { lon: 32.58988, lat: 34.72855 } /* the cemetery of Laona, 285 m along the ridge from the village */, westcoast: { lon: 32.4059, lat: 34.8131 }, halasultan: { lon: 33.6045, lat: 34.8867 }, pyla: { lon: 33.7134, lat: 34.99 }, klimonas: { lon: 33.1436, lat: 34.7318 }, alassa: { lon: 32.9219, lat: 34.7583 }, nitovikla: { lon: 34.2905, lat: 35.4879 }, vrysi: { lon: 33.42244, lat: 35.33239 }, vrysihouse: { lon: 33.42244, lat: 35.33239 }, sotira: { lon: 32.8568, lat: 34.7131 }, salamistown: { lon: 33.9068, lat: 35.1781 }, salamis: { lon: 33.892193, lat: 35.176297 }, opheltas: { lon: 32.5835, lat: 34.7 }, irini: { lon: 32.9595, lat: 35.2977 }, lapethos: { lon: 33.172, lat: 35.339 }, marion: { lon: 32.4331, lat: 35.0416 }, soloi: { lon: 32.8105, lat: 35.1391 }, chytroi: { lon: 33.4942, lat: 35.2518 } }); // the true map points of the scenes (reviews of 24.12.2026 against the excavation records)
const FILM_SCENES = {
  walls: { scene: 'citywall', place: 1, near: { 1: [86, -4, 56, 17, 172, [3], 0, [8, 9, 10]] } },
  'copper-roads': { scene: 'coppermine', near: {} },
  klimonas: { scene: 'klimonas', near: { 1: [0, 2, 56, 42, 215, 0, 1, [0, 1, 2, 6]], 2: [11, -4, 22, 36, 24, .4, 1, [3, 4, 5]] } },
  khirokitia: { scene: 'khirokitia', near: { 1: [52, 36, 300, 39, -25, 16, 0, [4, 5]], 2: [1.05, 3.45, 3.4, 62, -20, 32, 1, [2, 10, 1, 0]], 3: [30, 20, 310, 43, -100, 14, 0, [7, 6]] } },
  'copper-mine': { scene: 'ambelikou', near: { 0: [-6.4, -10, 11, 7, -8, 3.4, 0, [1, 2]], 1: [44.4, 23.4, 14.5, 36, -12, 3, 0, [4, 5]] } },
  'small-giants': { scene: 'dwarfs', at: { lon: 33.25, lat: 35.0 }, near: { 2: [.3, -.6, 9.6, 9, -5, 3.35, 0, [0, 1]] } },
  wenamun: { scene: 'wenamun', at: { lon: 33.62, lat: 34.905 }, by: { 1: ['wenamunstorm', 0] }, near: { 1: [0, 0, 40, 20, -28, 3.5, 0, [0]], 2: [.2, 1.6, 25, 27, 12, [1.1], 0, [0, 1, 3, 4, 5]] } },
  'small-giants': { scene: 'dwarfs', at: { lon: 33.25, lat: 35.0 }, near: { 2: [.3, -.6, 9.6, 9, -5, 3.35, 0, [0, 1]] } },
  roudias: { scene: 'roudias', near: { 1: [-.3, 1.2, 12, 27, -12, [.3], 0, [0, 1, 2]] } },
  akanthou: { scene: 'akanthou', near: { 0: [-2.95, 100.03, .92, 50, -5, [.07], 0, [4, 5, 6, 7, 8, 9]] } },
  vrysi: { scene: 'vrysi', near: { 0: [95, 64, 300, 38, 35, 8, 0, [0, 1, 2, 4]], 1: [-.4, -.5, 27, 12, -5, 5.4, 0, [0, 1, 2, 3, 4]] }, by: { 1: ['vrysihouse', 0] } },
  'two-towns': { scene: 'idalion', near: { 1: [-12, 8, 75, 38, -135, 24, 0, [0, 1, 2, 4]] } }, /* (26.12.2026) Tamassos is told from the map here: the sanctuary of Aphrodite-Astarte, the workshops beside it, the town wall and the royal tombs are all of the 600s BC and later (Buchholz's reports), and no plan of them could be read; the scene 'tamassos' is no longer used */
  philia: { scene: 'marki', near: { 1: [-1.5, 4.5, 20, 24, 8, 3.5, 0, [1, 2, 3, 4]], 3: [4, 0, 215, 40, -18, 2.5, 0, [6, 7, 8]] } },
  kition: { scene: 'kition', near: { 1: [-5.1, 9.9, 8.5, 5, 7, 7.15, 0, [1]] } },
  kingdoms: { scene: 'paphos', near: { 1: [1, -9, 60, 41, -36, 3, 0, [0, 1, 2]] } },
  tyre: { scene: 'bronzebowl', place: 1, near: { 1: [0, .02, .7, 56, 0, .1, 0, [0, 1, 2]] } },
  sotira: { scene: 'sotira', near: { 0: [1.35, 8.62, 2.7, 25, -8, 3.2, 0, [0]], 1: [-3, -2, 84, 45, 10, 3.5, 1, [1, 2, 3]] } },
  enkomi: { scene: 'enkomi2', near: { 1: [60, 320, 1050, 33, 0, 0, 0, [7, 22, 23]], 2: [49, 226.5, 36, 14, -4, 2.4, 0, [0, 1]], 3: [-9.305, -178.938, .33, 52, -6, .503, 0, [12, 13]], 4: [-215.02, 20.06, .6, 47, 0, .005, 0, [30]], 5: [-22.5, -177, 36, 50, 4, .5, 0, [4, 5, 24, 25]] } },
  'enkomi-tombs': { scene: 'enkomi2', near: { 0: [-59, 47.25, 7.6, 43, 0, -1.2, 1, [26, 27]], 1: [-58.09, 45.98, 2.75, 40, 0, -2.3, 1, [16, 17]], 2: [-57.83, 46.235, .35, 27, 0, -2.362, 1, [19]], 3: [-42, 46, 24, 46, 18, .2, 1, [28, 29]], 4: [-46, 48, 100, 55, 12, 0, 0, [28]] } },
  'enkomi-end': { scene: 'enkomi2', near: { 0: [-8, -42, 300, 48, -14, 0, 0, [2, 3]], 1: [-12.74, -50.3, 1.55, 11, -4, .71, 0, [9, 10]], 2: [-198.5, 95, 4.9, 21, 158, .62, 0, [31, 32]] } },
  wells: { scene: 'well', near: { 2: [0, .3, 9, 14, 0, -2.2, 1, [1]], 3: [-3.5, .3, 44, 9, 0, -9.6, 1, [4, 9]] } },
  'kingdom-ties': { scene: 'irini', near: { 1: [3.6, .6, 27, 32, 128, .7, 0, [0, 1, 4, 5]] } },
  forts: { scene: 'nitovikla', near: { 1: [-12, -16, 115, 15, 143, [4], 0, [0, 1, 3]], 2: [84, 92, 760, 31, -19, 14, 0, [0, 1, 2, 3, 4, 5]] }, by: { 2: ['nikolidhes', 1] } },
  salamis: { scene: 'salamis', near: { 1: [1, 9, 26, 30, -116, 3.1, 0, [0, 1, 2]], 2: [3.95, -.62, 5.2, 24, -45, 2.05, 0, [3, 4, 15, 16]] } },
  maroni: { scene: 'maroni', near: { 1: [-3, 3, 66, 34, -34, [2], 0, [0, 3, 9]], 2: [428, 325, 290, 25, -41, [2], 0, [4, 6, 7]] } },
  opheltas: { scene: 'opheltas', near: { 0: [-.35, -2.0, 2.6, 22, 45, 1.15, 0, [0, 1]], 1: [-.76, -1.925, .165, 4, 315, 1.464, 0, [3, 4, 5, 6, 7, 8]] } },
  cat: { scene: 'shillourokambos', near: { 1: [2.75, 4.06, 3.5, 56, -35, .1, 0, [0, 1]], 2: [34, 20, 230, 38, 14, 0, 0, [2, 3, 5, 6, 7]], 3: [31, 13, 36, 30, 40, .5, 0, [3]] } },
  alashiya: { scene: 'alassa', place: 1, by: { 0: ['letter', 1] }, near: { 0: [.005, .068, .36, 56, 8, .775, 0, [0, 1]], 4: [16, 0, 150, 40, 270, 2, 1, [3, 1]] } },
  'hala-sultan': { scene: 'halasultan', near: { 1: [-29, -60, 1250, 35, 45, 10, 0, [0, 5, 6, 13]], 2: [-49.47, -128.92, 1.68, 27, 13, 10.155, 0, [7, 8, 9, 10, 11]], 3: [690, 330, 2330, 41, 14, 10, 0, [6, 12]] } },
  'later-tamassos': { scene: 'tamassostombs', near: { 1: [-13.5, -2, 66, 30, 320, 2.6, 0, [0, 1, 2]], 2: [-.7, -2.6, 9.5, 27, 15, 1.46, 0, [0, 3, 4]], 3: [0, 3.32, 12, 15, 63, 1.61, 0, [5, 6, 7]] } }, /* the scene is turned (its z runs along the tombs): the places of the views are given in the scene's own x and z, the headings stay compass headings */
  'later-kourion-fountain': { scene: 'kourionfountain', near: { 1: [2, -7, 106, 38, -80, -5, 1, [0, 1, 2, 3, 9]], 2: [-9.9, -34.2, 16.5, 15, -17, 2.5, 0, [4]], 3: [.2, .9, 15.5, 27, 163, 1.8, 0, [5, 6]], 4: [16.6, 25.6, 21, 46, 58, -1.7, 1, [7, 8]] } },
  'later-kourion': { scene: 'kourionrome', near: { 1: [171.5, 126.5, 118, 19, 216, [9], 0, [0]], 2: [268, 176, 195, 10, -30, 44, 0, [4, 8]], 3: [-131.4, -143.65, 105, 30, -25.4, [3], 0, [1]], 4: [-930, -612, 130, 28, 15, [3], 0, [3]], 5: [-6, 8, 250, 36, 320, 4, 0, [0, 2, 4, 5]], 6: [-22, 26, 95, 24, 175, 5, 0, [3, 4, 5]], 7: [17.5, 20.2, 33, 33, -66, 3.6, 0, [9]], 8: [13, -50, 62, 14, 14, 8, 0, [0, 1, 2]], 9: [171, 127, 44, 17, 216, [4], 0, [7]] }, by: { 5: ['kourionapollo', 0], 6: ['kourionapollo', 0], 7: ['kourionapollo', 0], 8: ['kourionapollo', 0] } },
  'later-constantia': { scene: 'salamislate', near: { 1: [-362, -904, 125, 30, 78, 3, 0, []], 2: [-286.2, -925.7, 46, 13, 250, 3.5, 0, [0]], 3: [-368, -838, 120, 28, 190, 3, 0, [1]], 4: [-548, -203, 150, 27, 52, 6, 0, [3]], 5: [0, -52, 200, 52, 0, 0, 0, [4]], 6: [-217, -226, 95, 58, 10, 3, 0, [5]], 7: [-203.4, -235.4, 22, 62, 100, .5, 0, [6]] } },
  'later-kourion-gladiators': { scene: 'kourionglad', near: { 1: [-264.6, -308.2, 66, 42, 36, [3], 0, [0, 1, 2]], 2: [-263.92, -302.81, 8.6, 78, 140, [.1], 0, [3, 4]], 3: [-268.26, -299.5, 9, 78, 140, [.1], 0, [5, 6]] } },
  'later-kourion-quake': { scene: 'kourionquake', near: { 1: [-71.7, 59.2, 38, 40, 285, [1.5], 0, [0, 1, 2, 3]], 2: [-74.9, 56.5, 7.2, 42, 285, [.6], 0, [4]], 3: [-76.9, 61.2, 13, 46, 350, [1.3], 0, [6, 7, 8]], 4: [-72.5, 60.4, 36, 36, 285, [.8], 0, [9]], 5: [-65.757, 50.905, .17, 50, 232, [.67], 0, []] } },
  'later-kourion-eustolios': { scene: 'kourionlate', near: { 1: [226, 134, 172, 23, 335, [4], 0, [0, 1, 4]], 2: [249.9, 119.05, 15, 33, 203, [3.5], 0, [7, 8]], 3: [257.9, 114.65, 13.6, 49, 199.4, [.6], 0, [9, 10]], 4: [253, 101, 74, 36, 226, [4], 0, [3, 1, 6]], 5: [256.75, 94.2, 8.2, 45, 21, [2.6], 0, [11, 12]] } },
  'later-kourion-church': { scene: 'kourionchurch', near: { 1: [-7.3, -5.6, 135, 38, 30, 4.2, 0, [0, 2, 3, 4]], 2: [5.4, -2.7, 74, 42, 50, 4.2, 0, [6, 7, 1]], 3: [-23.1, -19.3, 72, 50, 40, 4.2, 0, [2, 3, 8, 9]] } },
  'later-soloi': { scene: 'soloirome', near: { 1: [300, -610, 1150, 27, 220, 10, 0, [3, 4, 0, 5]], 2: [131, -74, 200, 16, 22, 44, 0, [0, 1]], 3: [133, -62, 70, 23, 52, 43, 0, [2, 6]] } },
  'later-siege': { scene: 'paphosgate', near: { 2: [-6.35, -8.0, 105, 26, 214, [2], 0, [0, 1, 2, 3, 4]], 3: [15.0, 0.12, 84, 27, 208, [3], 0, [5]], 4: [12.2, 1.58, 62, 16, 196, [4], 0, []], 5: [10.12, 7.91, 37, 16, 164, 2.3, 0, [7, 8, 9, 10]], 6: [34.81, -6.36, 2.5, 33, 55, 6.88, 0, [11, 12, 13]], 7: [4.96, -8.19, 135, 36, 222, [2], 0, [5, 6]] } }, // (27.12.2026) the north-east gate of Old Paphos and the siege of 498 BC; the first two sentences are told over the map
  'later-idalion': { scene: 'idalionlate', near: { 1: [-16, -14, 165, 19, 62, 27, 0, [2, 3, 4]], 2: [-21, 3, 62, 22, 52, 37, 0, [0, 1, 10]], 3: [-8.2, 18.2, 21, 47, -128, 35.2, 0, [5, 6]], 4: [-1.4, .8, 24, 55, -38, 35.4, 0, [7, 8, 9]], 5: [2.2, 2.6, 7.4, 14, -30, 35.8, 0, []], 6: [1.456, 2.551, .54, 4, 147, 36.19, 0, []], 7: [-3, 0, 58, 32, -24, 36, 0, []] } }, // (27.12.2026) the hill of Athena at Idalion about 500 to 470 BC; the first sentence is told over the map
  'later-vouni': { scene: 'vouni', near: { 1: [.5, 11.3, 250, 36, 215, 39, 0, [0, 1, 2, 4]], 2: [-9.8, 8.7, 58, 26, 236, 40, 0, [0, 6]], 3: [-.07, -1.55, 16, 28, 42.6, 36.5, 0, [1, 7]], 4: [20.1, 36, 64, 52, 312.6, 38, 0, [2]], 5: [-9.2, -16.6, 50, 56, 96, 36, 0, [12, 11, 8]], 6: [-1.7, 122.5, 88, 32, 215, 50, 0, [13, 14, 15, 16]], 7: [-23.03, 137.4, 1.25, 7, 161.5, 52.1, 0, [17, 18]] } }, // (27.12.2026) the palace of Vouni about 400 BC, with the temple of Athena on the top of the hill
  'later-oldpaphos': { scene: 'oldpaphos', near: { 1: [45, -32, 250, 38, 335, 6, 0, [0, 3, 5]], 2: [5, 11, 74, 24, 322, 4.6, 0, [5, 6, 7]], 3: [43, -14, 150, 28, 345, 6, 0, [0]], 4: [44.9, -19.1, 135, 55, 300, 4, 0, [8, 9, 10]], 5: [84, -31, 105, 22, 298, 6, 0, [2, 1, 4, 3]] } }, // (27.12.2026, draft) Old Paphos about AD 150
  'later-amathus': { scene: 'amathusrome', near: { 1: [120, 150, 1000, 17, 18, 40, 0, [11, 12, 13, 14]], 2: [300, 400, 520, 28, 350, 5, 0, [15, 16, 12, 17]], 3: [303, 203, 125, 40, 320, 9.8, 0, [0, 1, 2, 3]], 4: [305.5, 186, 78, 33, 322, 9.8, 0, [4, 5]], 5: [306.5, 236, 62, 30, 310, 9.8, 0, [6, 2]], 6: [22, 4, 84, 21, 262, 88.5, 0, [8, 9, 10]] } }, // (27.12.2026) on the hill of the kings' Amathus, made a second time for about AD 150: 1 the whole hill as in the kings' time, 2 the shore, 3 to 5 the market place, 6 the temple on the top
  'later-paphos-villa': { scene: 'paphoslate', near: { 1: [-222.8, 392, 168, 36, 232, 4, 0, [0, 1, 2, 3]], 2: [-180.4, 398.5, 47, 54, 101, [1], 0, [0, 4, 5, 6]], 3: [-232.6, 422.2, 27, 50, 194, [2], 0, [7]], 4: [-199.97, 419.08, 8.3, 78, 104, [.1], 0, [8, 9, 10, 11, 12]], 5: [-199.4, 419.25, 13, 80, 104, [.1], 0, []], 6: [-199.6, 433.5, 36, 62, 12, [1], 0, [13, 14, 15]], 7: [-147, 401, 46, 40, 330, 3, 0, [16]], 8: [-157.98, 397.31, 11.6, 80, 285, [.1], 0, [17, 18, 19, 20, 21]] } },
  'later-paphos': { scene: 'paphosrome', by: { 9: ['paphostombs', 1] }, near: { 1: [250, 480, 1000, 30, 0, 6, 0, [6, 7]], 2: [40, 10, 160, 32, 120, 6, 0, [0, 1]], 3: [623, -108, 210, 50, 180, 6, 0, [2]], 4: [-89.6, 233.5, 82, 45, 330, 3, 0, [3]], 5: [-99.93, 229.25, 8.4, 77, 285, [.1], 0, [8, 9, 10]], 6: [-87.57, 231.34, 9.8, 76, 105, [.1], 0, [11, 12]], 7: [-315.5, 386, 80, 47, 222, 3, 0, [5, 16, 17]], 8: [-320.93, 369.4, 12.4, 80, 285, [.1], 0, [15]], 9: [-15, -3, 46, 50, 20, 2.5, 0, [0, 1]], 10: [6, 0, 46, 26, 255, 3, 0, []] } },
  'later-salamis': { scene: 'salamisrome', near: { 1: [-385, -838, 360, 27, 262, 6, 0, [0, 1, 2]], 2: [-392.4, -747.4, 104, 25, 315, 9, 0, [3]], 3: [-366, -902, 135, 32, 78, 3, 0, [4, 5]], 4: [-346.1, -922, 42, 12, 85, 3, 0, []], 5: [-293.6, -902.4, 118, 20, 286, 6, 0, [6]], 6: [-669, 85, 96, 3, 167, 5.5, 0, [8]], 7: [-722, -92, 185, 21, 258, 5, 0, [9, 10]], 8: [-337.6, -919, 36, 7, 78, 4.5, 0, []] } },
  'ten-kings': { scene: 'stele', near: { 0: [.1, 0, 5.3, 7, 25, 3.2, 0, [0, 1]], 4: [-6, 0, 90, 16, -100, 7, 0, [0, 2]] }, by: { 4: ['hillhouse', 8] } }, /* (25.12.2026) the film ends on the hill by the river, where the story of the town begins */
  'nicosia-hill': { scene: 'hillhouse', near: { 0: [-14, 0, 135, 33, -80, 7, 0, [2]], 1: [-2, 1.5, 30, 20, -80, 7.2, 0, [0, 1, 2]], 2: [.15, .12, 3.5, 30, 4, 2.5, 0, [0, 1, 2]], 3: [0, 0, 44, 23, 40, 7, 0, []] }, by: { 2: ['paraskevi', 1] } },
  crosses: { scene: 'westcoast', near: { 0: [-25, -25, 400, 32, -82, 0, 0, [2, 3, 4, 5, 0]], 1: [1.93, 13.76, .47, 30, -90, 9.15, 0, [1]], 2: [.0, .016, .2, 46, -8, .074, 0, [0]] }, by: { 2: ['erimichisel', 1] } },
  'figure-makers': { scene: 'souskiou', near: { 0: [90, 96, 760, 43, -62, 56, 0, [0, 1, 2, 3, 4, 8]], /* (27.12.2026) steep enough to look down into the valley: with the far plateau at its true height the stream lay hidden behind its edge */ 1: [0, -.2, 5.2, 28, 0, -1.03, 1, [0, 1, 2, 3]], 2: [-1.57, -1.87, .86, 60, -14, .07, 0, [0, 1]], 3: [-.05, .1, .86, 57, 168, .47, 0, [0, 1, 7, 8]] }, by: { 1: ['souskioutomb', 0], 2: ['lembalady', 1], 3: ['hoard', 1] } },
  aetokremnos: { scene: 'aetokremnos', near: { 1: [0, -1.5, 19, 32, 45, 43.3, 0, [0, 1, 3]], 2: [2, -1.5, 34, 20, 95, 43.6, 0, [1, 2]] } },
  asprokremnos: { scene: 'asprokremnos', near: { 1: [1, 4, 24, 40, -16, .2, 1, [2, 0, 3]], 2: [.95, 1.74, 1.02, 42, 6, .0, 1, [1]] } },
  strongholds: { scene: 'maa', near: { 0: [80, -80, 460, 30, 326, 6, 0, [0, 1, 2, 6]], 1: [20, -40, 170, 30, 236, 6, 0, []], 2: [20, 0, 720, 32, 18, 0, 0, [4, 1, 2, 3]] }, by: { 2: ['pyla', 1] } },
  uluburun: { scene: 'uluburun', by: { 2: ['gelidonya', 1] }, near: { 0: [0, 0, 36, 17, 52, 2.1, 0, [3]], 1: [1.35, -.4, 15, 40, 38, .92, 0, [0, 1, 4]], 2: [.5, .8, 8.5, 22, 0, -26.5, 0, [0, 1, 2]] } },
  hittites: { scene: 'hittiteships', near: { 2: [0, 0, 105, 19, 0, 4.5, 0, [0, 1]] } },
  collapse: { scene: 'enkomifall', by: { 3: ['ugarit', 1], 4: ['medinet', 0] }, near: { 0: [-12, 6, 32, 21, 12, 1.5, 0, [0, 1]], 3: [-112, 0, 68, 9, -90, 7, 0, [0]], 4: [0, -3, 15.5, 5, 0, 5.1, 0, [1, 2, 3]] } },
  vounous: { scene: 'vounous', near: { 0: [-60, -105, 2300, 12, 165, [20], 0, [0, 1, 3, 4]], 1: [.0, -.025, .69, 40, 209, 2.67, 0, [0, 2, 3, 6]], 2: [.01, .045, .63, 33, 352, 2.675, 0, [1, 4, 5]] }, by: { 0: ['vounouscem', 0] } },
'erimi-workshop': { scene: 'erimi', near: { 1: [45, 42, 235, 40, 0, 12, 0, [4, 5, 6, 7, 8]] } } };
// film edition (owner, 23.12.2026: the cat of the cat's grave stood over the tombs of Enkomi; "every piece of grafic needs to be unique not repeating"): no two memories carry the same sign
const FILM_GLYPHS = { 'small-giants': 'giants', 'enkomi-tombs': 'tombs', 'figure-makers': 'model', 'erimi-workshop': 'workshop', strongholds: 'headland', 'two-towns': 'hillwall', 'enkomi-end': 'grid', maroni: 'press' };
for (const m of MEMORIES) if (FILM_GLYPHS[m.id]) m.glyph = FILM_GLYPHS[m.id];
{ const m = MEMORIES.find((q) => q.id === 'nicosia-hill'); if (m) { /* the cemetery of Ayia Paraskevi, south-east of the hill (the sentence names it), and the river of the first sentence: the Pedieos "originates in the Machairas Forest in the Troodos Mountains ... and flows northeast across the Mesaoria plains, through the capital city Nicosia" (Wikipedia, "Pedieos") */ if (m.places.length < 2) m.places.push({ name: 'Ayia Paraskevi', lon: 33.375, lat: 35.145, r: 6 }); if (!m.steps[0].arrows) m.steps[0].arrows = [{ from: [33.27, 34.97], to: [33.35, 35.15], bend: -.06, label: 'The river Pedieos' }]; } }
{ const m = MEMORIES.find((q) => q.id === 'small-giants'); if (m) m.glyphAt = { lon: 33.25, lat: 35.0 }; } // (a memory without a place of its own: its sign floats over the middle of the island)
{ const seen9 = new Map(); for (const m of MEMORIES) if (m.glyph) { if (seen9.has(m.glyph)) console.error('two memories carry the sign ' + m.glyph + ': ' + seen9.get(m.glyph) + ', ' + m.id); seen9.set(m.glyph, m.id); } }
for (const m of MEMORIES) { const f = FILM_SCENES[m.id]; if (!f || Q0.get('filmscenes') === '0') continue; m.scene = f.scene; if (f.at) m.sceneAt = f.at; /* a scene of a memory that has no place of its own on the map */ if (f.place) m.scenePlace = f.place; if (f.by) { m.sceneBy = f.by; m.scene0 = [f.scene, f.place || 0]; } for (const k in f.near) { const v = f.near[k], st = m.steps[k]; if (!st) continue; st.cam = { near: [v[0], v[1]], dist: v[2] / 1000, pitch: v[3], head: v[4], look: v[5] }; if (v[6]) st.cut = v[6] > 0 ? 1 : 0; if (v[7]) st.lab9 = v[7]; } }
for (const m of MEMORIES) { const f = FILM_LABELS[m.id]; if (f) for (const k in f) if (m.steps[k]) m.steps[k].lab9 = f[k]; }
// film edition (24.12.2026, owner: "this 'I was working on a pre-conceived idea' doesnt make much sense as we dont know what the Swedish team meant"): the shared
// sentence gives the quotation without the idea it speaks of. The page read (Wikipedia, Enkomi) goes on: "Since burial-grounds and settlements were topographically
// separated, as far as was known, during the whole Bronze Age in Cyprus, there was no reason to suppose that there were other habits in Enkomi", and before it: "As
// they assumed that burial and settlement areas were separated the excavators used a pit digging technique that ended up destroying settlement remains". The film
// says so. (The shared data file is the other session's: it keeps its wording until that session changes it.)
// film edition (24.12.2026, owner: "people know what u are doing are fillers, the idea is to understand history ... i hope the film doesnt broadcast that these are fillers please
// remove it"): the film no longer says in the picture, in the labels or in the lower bar what is assumed, drawn or placed by us. All of it stays in the Sources panel of each
// memory (fillCard), which opens on a click.
const FILM_WHERE = { 'island-rises': ['The sea round Troodos', 'Troodos rises first, the northern mountains later.'], 'ten-kings': ['The kingdoms of the island', 'Nine of the ten towns can be placed. The tenth, "Nuria", is read differently by different scholars.'] }; /* (25.12.2026) ten-kings: without the words "is not drawn" */
{ const m = MEMORIES.find((q) => q.id === 'ten-kings'); if (m && m.places[0] && /New Town/.test(m.places[0].name)) m.places[0].name = m.places[0].name.replace('New Town', 'New City'); if (m) for (const p9 of m.places) p9.name = p9.name.replace(': king ', ': '); /* (26.12.2026) shorter names, so that all nine fit on the map at once: the sentence itself says that these are kings */ } /* (25.12.2026) one name for one place: the sentences here and in the memory before say "New City" */ for (const id in FILM_WHERE) { const m = MEMORIES.find((q) => q.id === id); if (m) { m.whereAll9 = m.where && m.where.join('. '); m.where = FILM_WHERE[id]; } }
for (const m of MEMORIES) if (m.where && m.where[1]) { m.whereAll = m.where[1]; const own = /\b(placed|drawn|ours|are lit|excavation report|not known|not recorded|does not name|no place|not a survey|sketch|beyond the|no road of|different scholars|to within)\b/i; m.where = [m.where[0], m.where[1].replace(/ and is not drawn/, '').split(/(?<=\.)\s+/).map((x) => { const q = x.split(/;\s+/); return own.test(q[0]) ? '' : q.filter((y) => !own.test(y)).join('; ').replace(/[^.]$/, '$&.'); }).filter(Boolean).join(' ')]; }
  // the same fault in three more sentences (all quotations of the film were read through, 24.12.2026): whose "arms" (Wikipedia "Sea Peoples": the inscription "narrates a
  // contemporary great movement of peoples in the eastern Mediterranean"; "a group of tribes who raided Egypt and other Eastern Mediterranean regions around 1200 BC");
  // who Hiram was (Wikipedia "Hiram II": "the Phoenician king of Tyre from 737 to 729 BC"; which Hiram the bronze means is not agreed); whose words "events we know
  // nothing about" are (C. Balandier, the study of the walls the memory cites).
  // Ambelikou (Webb and Frankel 2013, as read on ancientcyprus.com, "Pottery, Kilns and Firing"): the 39 jugs stood in the room beside the kiln (Unit I); the kiln itself (Unit II) was empty.
  // the Report of Wenamon in E. F. Wente's translation: he pushes through the townsmen to the ruler, met between two of her houses; somebody near her understands Egyptian; only then does she answer him
const FILM_TEXT = { // the film's own wording, by memory and shared sentence (24.12.2026: read through as a visitor of twelve would; what the scholars leave open stands in the Sources panel)
  "island-rises": { 2: "Then the sea returns. For some three million years open sea lies north of Troodos and lays down a soft, chalky mud, the marl that is named after Nicosia. The mountains of the north coast do not exist yet." },
  "small-giants": { 1: "So every animal on it has crossed the sea. Elephants can swim far, and most likely came over from the south-east of Anatolia. How the heavy hippos came is a riddle to this day." },
  "wells": { 3: "A later well at the same place goes 13 m deep." },
  "roudias": { 0: "The first people do not stay on the shore. Between 10,000 and 9500 BC hunters camp inland at Roudias, by a river in the foothills of Troodos." },
  "klimonas": { 0: "From about 9100 to 8600 BC villagers live at Klimonas, above the south coast. It is the earliest village known on Cyprus.", 2: "They grow cereals brought from the Levant, the coast to the east, and hunt the island's only large animal, a small wild boar. Cats and small dogs have come with them from the mainland." },
  "vrysi": { 1: "Its houses stand wall to wall in big hollows of the ground, each about 14 m\u00b2. They are rebuilt on the same spot again and again, until the oldest floors lie more than 5 m down." },
  "khirokitia": { 1: "Its houses are round, 2 to 9 m across, of stone and mud, packed close together over the whole hill, behind a stone wall 3 m thick.", 3: "About 6000 BC Khirokitia is left empty, and nobody knows why. The sources differ on how long it takes before new villages appear: from 500 to 1,500 years." },
  "figure-makers": { 2: "At Lemba a much larger figure, of limestone and 36 cm high, was found lying on its back against the wall of a building, behind the storage jars.", 3: "Then its painting is smeared over with clay, parts of it are broken off, and it goes into a pit, packed and surrounded with nineteen figures of stone and clay, a large sea shell and a tiny stool. Nobody is buried with them." },
  "nicosia-hill": { 1: "It is the oldest building found at Nicosia. Tools, grinding stones and obsidian, the black glass from Anatolia, are older still on this hill.", 3: "On this hill begins the story of Nicosia. It has an archive of its own, which opens when this one ends." },
  "philia": { 1: "At the same time come the plough, the loom with hanging weights, the donkey, and cattle again after five thousand years without them." },
  "erimi-workshop": { 0: "In the Middle Bronze Age a community lives on a hilltop above the Kouris river at Erimi. A wall about 1.6 metres thick closes the settlement on the west and below the houses.", 1: "On the top stand the workshops, below them the houses, and outside the wall the tombs: three parts of one planned place." },
  "vounous": { 1: "In one tomb lies a shallow clay bowl, 37 cm across, with a whole scene modelled inside it: some twenty people and four animals, among them two bulls in pens, within a round wall 8 cm high." },
  "copper-mine": { 1: "It is the earliest mining of the island's copper ore known so far. The village also has a potter's workshop. It was destroyed suddenly, and the last load of its kiln, 39 jugs, was left where it stood.", 3: "Far to the east, at Mari on the Euphrates, a clay tablet of the 1700s BC lists copper \"from the mountain of Alashiya\". Alashiya is the name by which the kings of the East know Cyprus: the island's copper has entered writing." },
  "cat": { 0: "From about 8300 BC farmers live at Shillourokambos, near the south coast, a little east of where Limassol stands today. The island has no sheep, goats, cattle or deer of its own, so these animals arrive by boat, with people." },
  "forts": { 0: "Towards the end of the Middle Bronze Age, about 1700 BC, forts are built in several parts of the island: a sign of troubled times.", 1: "One stands at Nitovikla, above the south shore of the Karpas, the long peninsula in the north-east. It is built of huge rough blocks and is used from about 1725 to 1450 BC.", 2: "In the middle of the island four forts stand on the cliffs of Ayios Sozomenos, south-east of where Nicosia will be, above a settlement by the river. This is the largest. Later it is strengthened with a tower of cut stone." },
  "enkomi": { 0: "From about 1550 BC, or a century earlier by another account, a town grows at Enkomi, near the east coast, on ground nobody had built on. Copper from the hills of Troodos is smelted here and shipped overseas.", 1: "It stands beside a lagoon at the mouth of the Pedieos, the river that flows past the place where Nicosia will stand. Ships come in to it from the sea. Today the lagoon is filled with silt and is dry land.", 2: "In time it has a wall of huge stone slabs, some 3.5 m long, at least three gates, and straight streets that cross at right angles." },
  "enkomi-tombs": { 4: "The Swedish archaeologists dig pits to reach the tombs, and the pits destroy remains of the town. They did not look for houses here: as far as anyone then knew, the people of Bronze Age Cyprus always buried their dead away from where they lived. One of them wrote afterwards: \"I made the worst kind of mistake a scholar can make: I was working on a pre-conceived idea.\"" },
  "maroni": { 0: "In the valley where the Maroni river reaches the south coast, a cluster of rich places grows between about 1650 and 1200 BC: a great house, a storehouse and a harbour.", 1: "On a low rise 500 m from the sea, at the place called Vournes, stands a great building of white cut stone, two floors high. Its core, 12 by 21.5 m, is about as large as a tennis court.", 2: "Down at the shore lies its harbour. The ground there is called Tsaroukkas: two large buildings stand above an open beach, and ships lie at anchor off it." },
  "alashiya": { 1: "He sends copper: \"I herewith send to you 500 talents of copper.\" That is probably about twelve tons.", 2: "And bad news: \"Behold, the Hand of Nergal is now in my country; he has slain all the men of my country, and there is not a single copper-worker.\" Nergal is a god of plague.", 3: "In another letter he complains of raiders from Lukka, on the coast of Anatolia to the north-west: \"men of Lukki, year by year, seize villages in my own country.\"", 4: "The clay of these letters was traced to the foothills of Troodos, most likely near Kalavasos or Alassa. At Alassa, in the 1200s BC, stands a great house of cut stone with its own wine press: 1,410 square metres, as large as five tennis courts." },
  "uluburun": { 1: "It carries 354 ingots of copper, about ten tons, most of them cast in the shape of an ox hide with four handles. The copper comes from Cyprus." },
  "hittites": { 0: "About 1400 BC a lord under the king of the Hittites raids the island. The king, far inland in Anatolia, tells him off: \"The land of Alasiya is mine— recognize it as such!\"" },
  "collapse": { 0: "About 1200 BC the great kingdoms round the eastern Mediterranean fall, one after another. Enkomi is destroyed too, the whole town, about 1220 BC.", 2: "The king of Ugarit, the trading city on the coast opposite, answers his \"father\" on Alashiya: \"My father behold, the enemy's ships came here; my cities were burned, and they did evil things in my country.\"", 3: "His soldiers are in the land of the Hittites and his ships on the coast of Lukka. \"The seven ships of the enemy that came here inflicted much damage upon us.\" Within a few years Ugarit is destroyed.", 4: "In Egypt, Ramesses III has it carved on his temple, about 1175 BC, of the raiders today called the Sea Peoples: \"No land could stand before their arms, from Hatti, Kode, Carchemish, Arzawa, Alashiya on being cut off.\" The last land on his list is Cyprus.", 5: "Enkomi is rebuilt, and destroyed once more about 1125 BC." },
  "wenamun": { 0: "A papyrus tells: about 1075 BC an Egyptian priest, Wenamun, is sent to Byblos, on the coast of Phoenicia, to buy cedar logs for the sacred boat of the god Amun.", 2: "The people of the town come out to kill him. He pushes his way through them to their ruler, a woman he calls Hatbi, just as she walks from one of her houses to the other." },
  "two-towns": { 0: "Inland, where the foothills of Troodos hold the copper, two towns grow. Idalion stands in the valley of the Yialias, close to the mines." },
  "opheltas": { 2: "Later legend gives the new towns Greek founders. Salamis, it says, was founded by Teucer, a Greek hero who could not go home after the war at Troy." },
  "kingdoms": { 0: "After the old trading towns fall, new towns rise, most of them in the 1000s BC. Later each will have a king of its own. Here they are, the oldest first." },
  "kingdoms-1000s": { 0: "In the 1000s BC people of the island itself, from the valleys of Kalavasos and Maroni, found Amathus on a hill where nobody lived before. People of the Kouris valley make Kourion their harbour town.", 2: "Two inland towns appear last. Tamassos has tombs and copper works from the Bronze Age. Of Chytroi almost nothing has been found: only its name on a later list of kings, and a legend of a founder called Chytros." },
  "kition": { 0: "At Kition, where Larnaca is today, a town wall goes up in the 1200s BC, and temples of large cut blocks. Five have been found. Four of them stand together about 1200 BC; the largest measures 34 by 22 m.", 1: "On the outer face of its south wall people scratch small pictures of ships into the great blocks, most of them 20 to 40 cm long. Nineteen were published in 1985; a study of 2026 counts more.", 2: "After about 850 BC settlers from Phoenicia, on the coast opposite, rebuild the temples for their own gods. One becomes a sanctuary of Astarte, the great goddess of the Phoenicians." },
  "copper-roads": { 0: "The copper lies inland, in the foothills of Troodos, and two kingdoms sit on it: Tamassos and Idalion. The Greek poet Homer names a market for copper called Temese; that is probably Tamassos.", 2: "As Enkomi fades, its wide lands in the east lie open. The inland towns Ledra and Tamassos seem to reach for them, and Idalion, rising beside the ore, takes from Kition the richest copper ground it had." },
  "salamis": { 0: "Salamis, which took the place of Enkomi, has grown rich. In the 700s and 600s BC its rulers are buried in great tombs with rich gifts, some brought from Egypt and Syria.", 1: "The dead come to the grave on a hearse. A war chariot goes with them, and the horses are killed there in their honour.", 2: "In one tomb stand thrones decorated with ivory and a bronze cauldron ringed with the heads of griffins. These are the funerals that Homer, the poet of the war at Troy, describes." },
  "kingdom-ties": { 2: "In the copper hills, near Vavla, stands another one, perhaps where the lands of Amathus, Idalion, Kition and Tamassos met." },
  "walls": { 0: "Then walls go up again. Before 750 BC Salamis, Idalion and Kition are walled. About 750 BC almost every capital is; Paphos follows before 700 BC. Chytroi and Lapethos seem to have none.", 1: "About 700 BC Salamis and Idalion, and perhaps Kition, are violently destroyed. No text says by whom. It may have been the kingdoms themselves, attacking each other." },
  "tyre": { 1: "Pieces of bronze found at Limassol in the 1870s carry a dedication of the 700s BC to the god Baal of Lebanon. The giver calls himself \"Governor of the New City, servant of Hiram, the King of the Sidonians\". Hiram is a name of the kings of Tyre. The pieces are in Paris now.", 2: "The \"New City\" has long been taken for Kition. Other scholars find no sign that Tyre ever ruled Kition: it had its own king, and Tyre kept on good terms with it to reach the copper of Tamassos." },
  "ten-kings": { 4: "Ledra stands where Nicosia is now. Its own story starts earlier, on the hill by the river where the round house stood. Before the archive returns there, a look ahead to the great days of the kings' towns." } }; /* (26.12.2026) the towns in their great days follow (before-later.js) */
const FILM_FIND = [['two-towns', 'The stone of Sargon', "Each of the two has a king of its own. In 673 BC both stand on a list made for the king of Assyria, the great empire in the east: the list with which this story will end."]]; for (const [id, w, t] of FILM_FIND) for (const st of (MEMORIES.find((m) => m.id === id) || { steps: [] }).steps) if (st.text.startsWith(w)) st.text = t;
for (const m of MEMORIES) for (const st of m.steps) { st.text = st.text.replace('the "New Town"', 'the "New City"'); for (const l of st.labels || []) l[2] = l[2].replace(/^Which town of Alashiya is not recorded$/, '').replace('A battle at sea. Where is not recorded', 'A battle at sea').replace(/New Town, probably Kition/, 'New City, probably Kition'); if (st.labels) st.labels = st.labels.filter((l) => l[2]); for (const r of st.arrows || []) if (r.label) r.label = r.label.replace('Elephants, probably swimming: 60 km or more', 'Elephants swim over: 60 km or more'); }
for (const m of MEMORIES) { const f = FILM_TEXT[m.id]; if (f) for (const k in f) if (m.steps[k]) m.steps[k].text = f[k]; }
// film edition (24.12.2026, owner: "I would like kids and people seeing this film to understand the scale of these villages"): sentences of the film's own, put in after a
// sentence of the shared story: { memory: [after which sentence, text, view as in FILM_SCENES, [scene, place]] }. Put in last, so that all numbers above mean the shared story.
const FILM_STEPS = {
  uluburun: [[1, 'Each ingot weighs about 24 kg, as much as a child of eight. They lie in four rows across the ship, up to eleven layers deep, and overlap like roof tiles.', [-3.9, -.2, 3.7, 38, 74, .87, 0, [2]], null, 'The ship of Uluburun', 'About 1320 BC'],
    [1, 'Behind the copper stand ten large jars from Cyprus, some of them packed with bowls and jugs for sale, and about 150 jars from the Levant, most of them full of resin.', [4.35, .1, 6.3, 42, 62, .87, 0, [1, 5]], null, 'The ship of Uluburun', 'About 1320 BC'],
    [1, 'In 1982 a sponge diver sees ingots on the sea floor. The ship lies 44 to 52 m down, on a steep rocky slope. The ingots still lie in their four rows, and jars and anchors are scattered round them.', [.9, -.5, 13, 36, 350, -48.0, 0, [0, 1, 2]], ['uluburunfloor', 0], 'Uluburun, under the sea', 'About 1320 BC']],
  crosses: [2, 'Copper will make the island rich.', [-.01, .02, 1.1, 38, -25, .07, 0, [0]], ['erimichisel', 1], 'Erimi'],
  walls: [[0, 'A town wall is as high as a house of two floors and as thick as a small room is wide. At Idalion the wall of the lower town is 4.25 m thick, with a bastion 8.25 m across, and on the west terrace it still stands 7.8 m high.', [-38, -4, 48, 11, 180, [4], 0, [0, 1, 2, 3]], ['citywall', 1], 'Idalion', 'The walls of the kingdoms'],
    [0, 'The builders first lay a foot of two faces of big stones with rubble between. On it they build with bricks of mud and straw, dried in the sun, course on course. At Kition such a wall, 2.4 m thick, carried three courses of brick that are still there.', [16, -6, 40, 21, 160, 3, 0, [4, 5, 6, 7]], ['citywall', 1], 'Idalion', 'The walls of the kingdoms']],
  'copper-roads': [[0, 'In the hills the miners follow the ore through narrow galleries, held up with wooden props. Beside one mine, Kokkinoyia, the waste of the furnaces has piled into a heap 27 m long and 10 m high, with pottery of the 700s to 300s BC in its layers.', [-50, -24, 72, 3, 86, 14.5, 0, [0, 1, 8]], ['coppermine', 0], 'Kokkinoyia, near Mitsero', 'The 700s BC and later'],
    [0, 'The ore is melted in small furnaces of clay, fed with pine charcoal and blown with bellows. The oldest workshop dug on the island, of about 1500 BC, had furnaces 43 cm across. Its whole life gave only 300 to 350 kg of copper.', [15, -6.3, 9.6, 22, 0, 5.8, 0, [2, 3, 4]], ['coppermine', 0], 'The copper hills', 'Furnaces of about 1500 BC'],
    [1, 'From the mines the copper goes down to the coast by road, 10 to 15 km to Idalion, where the metal is worked again. Donkeys, which have lived on the island since the Early Bronze Age, can carry the loads.', [-28, -3.9, 24.5, 9, 97, [7.2], 0, [0, 1]], ['copperroad', 2], 'Idalion', 'The 700s BC and later'],
    [1, 'From Idalion the road runs on to the port of Kition, a harbour town since the 1200s BC. There the copper is put on ships.', [213.4, 241.3, 38, 17, 42, 1.5, 0, [7, 8, 9]], ['kition', 5], 'Kition', 'The 700s BC and later']],
  vounous: [[0, 'Between 1931 and 1938 archaeologists open 164 tombs on the north slope of the hill. A second group lies about 460 m to the east.', [158, -100, 850, 26, 172, [8], 0, [0, 1, 2]], ['vounouscem', 0], 'Vounous', 'About 2000 BC'],
    [0, 'Each tomb is a room cut into the soft rock. A passage leads down to a low door, shut with a slab, and behind it lies a round chamber. Pots, daggers and pins were set beside the dead, and the passage was filled with earth again after each burial.', [0, 2.5, 5.7, 20, -90, 2.45, 0, [0, 1, 2, 3, 4]], ['vounoustomb', 0], 'Vounous', 'About 2000 BC'],
    [2, 'Robbers left one more clay scene in another tomb: two pairs of oxen, yoked and pulling ploughs, each pair followed by a person, and two more people swinging a trough. The table under them is 41 cm long.', [.0, .02, .6, 36, 340, .17, 0, [1, 2]], ['vounousplough', 0], 'Vounous', 'About 2000 BC']],
  khirokitia: [[2, 'Tenta, 6 km away, is far smaller: some forty buildings on a low hill, for 150 people at most.', [-55, 8, 230, 24, -22, 16, 0, [0, 1, 2, 3]], ['tenta', 1], 'Tenta'],
    [2, 'Inside one of its houses, a pillar carries the only wall painting of its time known in Cyprus: two people in red paint on cream plaster, their arms raised. The better kept of the two is about 40 cm tall.', [-2.2, 14.4, 2.9, 17, -90, 20.3, 0, [5]], ['tenta', 1], 'Tenta']],
  'erimi-workshop': [1, 'In the open court of the workshops basins are cut into the rock. The largest together held about 8,000 litres, as much as fifty bathtubs. Cloth was dyed here.', [5, -11, 52, 47, -20, 26, 0, [0, 1, 9]], null, 'Erimi'],
  kition: [[0, 'The temples stand against the northern town wall. North of the wall, at that time, lay a bay of the sea.', [23, 2, 165, 33, 0, 6, 0, [2, 13]], null, 'Kition'],
    [0, 'Behind them lies the town on its low plateau: its wall runs about 1,900 m from end to end and the town is up to 900 m wide.', [-150, 850, 2300, 62, 90, 0, 0, [3, 4, 5, 6]], null, 'Kition'],
    [0, 'The largest temple is a walled court, open to the sky, with a basin cut into the rock. Only the three small rooms at its west end, the place of the god, have a roof.', [-1.7, -1.5, 50, 32, 285, 6, 0, [0, 10, 11]], null, 'Kition', 'About 1200 BC'],
    [0, 'Between this temple and the town wall stand three workshops. Hearths, bellows, clay crucibles and copper slag were found in them, and a wide door leads from the temple court straight into the largest.', [-8, -15.9, 50, 52, 187, 6, 0, [12]], null, 'Kition', 'About 1200 BC'],
    [2, 'On the walls of the largest temple they build a new one for Astarte: one hall of 35 by 22 m under one roof, entered through a kind of porch at its north-east corner.', [14.8, -4.8, 34, 10, 277, 8.2, 0, [14]], null, 'Kition', 'The 800s to 700s BC'],
    [2, 'Inside, four rows of seven wooden columns carry the roof, taken off here to show them. At the far end three doorways with steps lead up to the holy room.', [-4.4, 0.1, 50, 36, 285, 6, 0, [15, 16]], null, 'Kition', 'The 800s to 700s BC']],
  'kingdom-ties': [1, 'They stand as they were found, all of them facing the altar: the smallest in front, the largest, as tall as a person, at the back.', [2, 3, 7.6, 13, 146, 2.72, 0, [2, 3]], null, 'Agia Irini', 'About 600 BC'],
  wenamun: [2, 'He asks: "Is there no one among you who understands Egyptian?" One man does. Through him Wenamun puts himself under her protection, and she tells him: "Be at rest."', [.6, .4, 12.5, 19, -24, [1.15], 0, [0, 1, 2]], null, 'A town of Alashiya'],
  wells: [3, 'In another, found close by in 2009, the skeleton of a young woman lay at the bottom, among flints, beads and bones thrown in when the well had dried up.', [5.2, .15, 2.6, 26, 0, -4.85, 1, [6, 7, 8]], null, 'Mylouthkia'],
  'figure-makers': [[1, 'In one tomb a person lay whole at one end, with arms and legs drawn up. On the other side lay the bones of five who had been buried earlier, four grown and one young, in two stacks.', [0, -.45, 2.9, 44, 0, -1.4, 1, [5, 6, 7, 8, 9, 10, 11]], ['souskioutomb', 0], 'Souskiou'],
    [2, 'At Kissonerga somebody makes a whole house of clay, 37 cm across: a doorway with a door that turns on a pivot, a hearth in the middle, ridges on the floor, and walls painted inside.', [.0, .0, 1.02, 47, 12, .8, 0, [0, 1, 2]], ['hoardhouse', 1], 'Kissonerga']],
  akanthou: [[1, 'Akanthou may have covered 210 by 200 m: groups of round houses, close together on a floor of white plaster, their walls painted. A long ditch closes the village on the south.', [0, -30, 380, 25, 70, 8, 0, [0, 1, 3, 10, 11]], null, 'Akanthou', 'About 8000 BC'],
    [1, 'Six of its houses have been dug out, each five to six metres across, leaning on one another beside the ditch. They were built one after the other; here two still wait for their roofs, which rested on wooden posts.', [.9, 97.2, 35, 43, -62, [1], 0, [12, 13, 14, 15, 18]], null, 'Akanthou', 'About 8000 BC'],
    [1, 'Close up, the walls are plastered and painted in red, brown and black. Between the houses the ground is a clean floor of white plaster, with pits lined in the same way.', [-2.2, 94.5, 9.8, 28, 150, [.7], 0, [16, 17]], null, 'Akanthou', 'About 8000 BC']],
  'nicosia-hill': [2, 'Six pots from these graves are in Vienna today: a jug with a long beak and a second spout, a ring on three legs, a box with its lid tied on, two small black jugs and a horn.', [.14, 1.04, .76, 33, 3, 2.545, 0, [3, 4, 5, 6, 7, 8]], ['paraskevi', 1], 'Ayia Paraskevi', 'About 2000 to 1650 BC'],
  'copper-mine': [1, 'Copper is melted here in a small cup of clay and poured into a mould in the shape of an axe. Almost no finished metal was found in the village: it was made to be sent away.', [46.36, 28.52, 1.32, 47, 6, 2.42, 0, [6, 7, 8, 9]], null, 'Ambelikou'],
  alashiya: [[4, 'Kalavasos is a planned town of about 11 hectares, for perhaps a thousand people. Its main street leads up to the great building of cut stone.', [0, 88, 125, 20, -25, 3.5, 0, [0, 1, 2, 5]], ['kalavasos', 0], 'Kalavasos', 'The 1200s BC'],
    [4, 'The jars in its hall stand as tall as a man. Together they held about 33,500 litres of olive oil.', [-9, .4, 25, 33, 40, 7, 0, [3, 4]], ['kalavasos', 0], 'Kalavasos', 'The 1200s BC']],
  'kingdoms-1000s': [[0, 'Amathus grows. By about 700 BC it has a palace on the slope of its hill and houses down to the sea. A wall goes up round hill and town: between 750 and 600 BC by one reading of the remains, after 550 BC by another.', [120, 150, 1000, 17, 18, 40, 0, [0, 1, 3, 4, 2]], ['amathus', 3], 'Amathus', 'About 700 BC'],
    [0, 'The coast road comes in by a gate beside the sea, in the south-west, and climbs past the palace to the goddess on the top.', [-20, 300, 1100, 32, 345, 40, 0, [5, 12, 1, 13]], ['amathus', 3], 'Amathus', 'About 700 BC'],
    [0, 'On a terrace below the top, 57 m above the sea, stands the palace of its kings, begun about 800 BC: the oldest palace known from the kingdoms of the island. The diggers found its last form, of after 500 BC: storerooms with 34 great jars.', [6, 233, 40, 58, 2, 56.5, 0, [6, 7, 8]], ['amathus', 3], 'Amathus', 'After 500 BC'],
    [0, 'On the top lies the sanctuary of Aphrodite, under the open sky: a cave, places of offering and two great stone vases. One of them is now in Paris: cut from a single block, 3.2 m across, it weighs 13 tonnes.', [31, 7, 34, 34, 280, 86, 0, [9, 10, 11]], ['amathus', 3], 'Amathus', 'About 700 BC'],
    [0, 'Kourion lies on a bluff shaped like a triangle, about 900 m long and 500 m across, that rises nearly 100 m above the sea.', [0, 0, 1150, 19, -42, 40, 0, [0, 3]], ['kourion', 4], 'Kourion'],
    [0, 'Its first tombs, of the 1000s BC, are cut on the plain below the bluff.', [500, 330, 150, 13, -50, [6], 0, [1]], ['kourion', 4], 'Kourion'],
    [0, 'In one of them lay a sceptre of gold and enamel: a globe with two birds of prey, on a tube of gold.', [519.674, 330.186, .245, 45, 352, [.485], 0, [4]], ['kourion', 4], 'Kourion'],
    [1, 'Salamis begins as a small town by the sea, inside a wall of mud brick, just north of the mouth of the river Pedieos.', [0, -30, 520, 21, 200, 0, 0, [0, 1, 2, 3, 4, 8]], ['salamistown', 5], 'Salamis'],
    [1, 'Lapethos lies on the north coast, on a narrow plain under the mountains, where a great spring rises. Its town has never been found.', [40, 150, 720, 13, 0, [20], 0, [1, 2, 3]], ['lapethos', 6], 'Lapethos', 'From about 1050 BC'],
    [1, 'What is known are its tombs: some thirty of them, cut into the rock of a small plateau from about 1050 BC on.', [0, -10, 260, 32, 172, 75, 0, [0, 4]], ['lapethos', 6], 'Lapethos', 'From about 1050 BC'],
    [1, 'They are family tombs, opened again for each burial. In two of them women lay with gold. In four, one to three people lay in the passage, outside the sealed chamber and without gifts; some scholars think they had to follow the dead.', [-.9, -24.4, 21, 78, 0, 71.8, 0, [5, 6, 7, 8]], ['lapethos', 6], 'Lapethos', 'From about 1050 BC'],
    [1, 'Later Greeks said that Praxandros, a man of Laconia, founded Lapethos after the war of Troy. The Assyrian list of ten kings, of 673 BC, does not name it.', [0, -1000, 1300, 22, -8, 10, 0, [3]], ['lapethos', 6], 'Lapethos', 'From about 1050 BC'],
    [1, 'Marion, in the west, is the first lasting town of its region, from about 1000 BC: houses on a low plateau above a river valley, less than a kilometre from the sea. Its copper comes from mines five kilometres to the east.', [-250, 60, 1000, 22, -20, 15, 0, [0, 3, 4, 5]], ['marion', 8], 'Marion', 'About 1000 BC'],
    [1, 'Its first tombs lie apart from the houses, to the east: six chamber tombs in two rows, close together on a low hill of their own. Other early tombs lie scattered south of the town.', [650, -44, 62, 27, 250, [1], 0, [2]], ['marion', 8], 'Marion', 'About 1000 BC'],
    [1, 'In one of the six, tomb 69, the dead were laid inside large jars, not beside them.', [642.95, -61.3, 4.6, 48, 270, [.85], 0, [8]], ['marion', 8], 'Marion', 'About 1000 BC'],
    [1, 'Soloi stands on a hill a little back from the coast, beside a river and a natural harbour, with the richest copper of the island in the hills inland.', [0, -20, 520, 19, 355, [15], 0, [0, 2, 4, 5]], ['soloi', 7], 'Soloi', 'From about 1100 BC'],
    [1, 'Its story begins about 1100 BC, and so far only its tombs tell it: round chambers cut into the rock, each reached by a passage. Later Greeks said that Akamas of Athens, a son of Theseus, founded the town.', [323, 170.5, 22, 22, 109, [1.5], 0, [1, 6]], ['soloi', 7], 'Soloi', 'From about 1100 BC'],
    [2, 'Why a town stood at Chytroi, the ground itself tells: the largest spring of the island comes out of the rock about 1.6 km to the north-west and waters the plain. No wall has been found round the town.', [-860, -1300, 150, 12, 147, [-92.7], 0, [0, 2, 3]], ['chytroi', 11], 'Chytroi', 'After 1000 BC'],
    [2, 'South-west of today\'s Kythrea, about 2 km from the old town, lie tombs of the 800s BC. They may also belong to early Chytroi.', [-1597, 998, 34, 12, 58, [-36.9], 0, [3, 7]], ['chytroi', 11], 'Chytroi', 'The 800s BC'],
    [2, 'In one of them stood nearly 125 vases, and a dead person lay among them.', [-1600, 1000.7, 10, 78, 0, [-37.24], 0, [9, 11]], ['chytroi', 11], 'Chytroi', 'The 800s BC'],
    [2, 'The dead person of that tomb wore two brooches of bronze, one at each shoulder, to pin the dress.', [-1600.63, 1000.0, 1.9, 76, 0, [-37.28], 0, [10]], ['chytroi', 11], 'Chytroi', 'The 800s BC']],
  /*maroni*/maroni: [[1, 'In its east wing olive oil is pressed and stored in great jars. Four jars found here carry signs of a writing that nobody can read today. Across the street stands a storehouse of the same size.', [5.2, 6, 22, 40, -62, [1], 0, [1, 2, 10]], null, 'Vournes'],
    [2, 'The ships are held by anchors of stone: slabs with a hole for the rope. Divers have counted 41 of them on the sea floor here, and some were left half made.', [428.9, 294.9, 5.6, 30, 24, [.3], 0, [11, 12]], null, 'Tsaroukkas'],
    [2, 'In the low bank beside the harbour lie the tombs of the town, cut into the rock. At least 26 of them were opened in 1897.', [358, 346, 54, 17, -41, [2], 0, [6]], null, 'Tsaroukkas'],
    [2, 'Their gifts came from far away: more than 90 painted vases from Greece, one of them with fish, a flask from Crete, glass and gold, and two small boats of clay.', [352.1, 369.4, 2.5, 40, 4, [.2], 0, [13, 14, 15, 16, 17]], null, 'Tsaroukkas']],
  'hala-sultan': [2, 'The seal came more than 1,000 km and was already old: cut in Mesopotamia soon after 1800 BC, laid in a grave here some 400 years later. Beside it lies a lotus flower of gold, from Egypt.', [-49.404, -128.819, .125, 63, 15, 10.056, 0, [14, 15, 16]], null, 'Hala Sultan Tekke', 'Buried in the 1300s BC'],
  /*/maroni*//*forts*/forts: [1, 'The fort is a square of 40 by 36 m round a court. Its gate lies between two towers, and whoever comes in must turn to the left. One tower holds a cistern more than 7 m deep; inside are a kitchen with its hearth and rooms along the walls.', [2, -4, 64, 44, 150, [3], 0, [1, 2, 3, 4]], null, 'Nitovikla'],
  /*/forts*/salamis: [[0, 'Their burial ground lies on the flat plain west of the town. When a funeral is over, the passage to the tomb is filled in and a mound of earth is raised over it.', [-8, -14, 125, 26, -105, 0, 0, [5, 6, 7, 8]], null, 'Salamis', 'About 700 BC'],
    [1, 'The diggers found the horses where they fell. In the passage of the next tomb lay the skeletons of two horses, still side by side under their yoke. Half a metre higher lay six more, from a second funeral.', [-21.1, -71.9, 15.6, 34, 72, [.6], 0, [9, 10]], null, 'Salamis', 'As the diggers found it'],
    [2, 'In the same tomb lay a bed covered with plaques of ivory. Its headboard is carved with rows of figures in the style of Egypt.', [3.05, -2.6, 2.3, 24, -22, 1.42, 0, [15]], null, 'Salamis', 'About 700 BC'],
    [2, 'A hundred years later one king is buried under a mound of earth 60 m across and 10 m high, as high as a house of three floors.', [-110, -176, 115, 14, -137, 3, 0, [11, 12]], null, 'Salamis', 'About 600 BC'],
    [2, 'Inside the mound, above the porch of the tomb, the builders raised a dome of sun-dried brick shaped like a beehive, 9.4 m across.', [-128, -198, 36, 24, 8, 2.5, 0, [13, 14]], null, 'Salamis', 'About 600 BC']] };
{ const m = MEMORIES.find((q) => q.id === 'copper-roads'); /* (26.12.2026) the mine of the film's first two sentences is Kokkinoyia near Mitsero, 12.5 km west-north-west of Tamassos (Kassianidou 2004: 'located 12 km north-west of Tamassos'; a mapped adit of the Mitsero mines). It becomes the first place of the memory in the film, so that the scene stands there on opened ground; the sign of the memory stays over Tamassos */
  if (m && m.places[0].name !== 'Kokkinoyia mine') { m.places.unshift({ name: 'Kokkinoyia mine', lon: 33.10796, lat: 35.04299, r: 5 }); for (const st of m.steps) if (st.upto != null) st.upto++; m.glyphAt = m.glyphAt || { lon: 33.25, lat: 35.035 }; m.tie9 = m.places[1]; } }
for (const m of MEMORIES) { const F = FILM_STEPS[m.id]; if (!F) continue; const list = Array.isArray(F[0]) ? F : [F]; // one or several; the last first, so that every number still means the shared story
  for (const f of list.slice().reverse()) { const [k, text, v, sc] = f, st = { text, cam: { near: [v[0], v[1]], dist: v[2] / 1000, pitch: v[3], head: v[4], look: v[5] }, sea: m.steps[k].sea, upto: m.steps[k].upto, lab9: v[7], kick: f[4], when: f[5] || m.steps[k].when, own: 1 }; if (v[6] > 0) st.cut = 1; /* (26.12.2026) a sentence of the film's own may open the ground too */
    const by = {}; for (const j in m.sceneBy || {}) by[+j > k ? +j + 1 : +j] = m.sceneBy[j]; if (sc) by[k + 1] = sc; m.scene0 = m.scene0 || [m.scene, m.scenePlace || 0]; m.sceneBy = by; m.steps.splice(k + 1, 0, st); } }
{ const v9 = Q0.get('v9'), m9 = v9 && MEMORIES.find((q) => q.id === Q0.get('m')), st9 = m9 && m9.steps[+Q0.get('s')]; if (st9 && st9.cam && st9.cam.near) { const a9 = v9.split(',').map(Number); st9.cam = { near: [a9[0], a9[1]], dist: a9[2] / 1000, pitch: a9[3], head: a9[4], look: a9[6] ? [a9[5]] : a9[5] }; st9.lab9 = []; } } // for checking only (27.12.2026): ?v9=x,z,distance,pitch,heading,look shows the sentence of the address from another place, without labels (a straight-down picture to lay beside the published plan)
// film edition (24.12.2026, a second reading of the pictures): the signs and names of some map views, and a sentence without its sign
{ const get = (id) => MEMORIES.find((q) => q.id === id), put = (id, k, o) => { const m = get(id); if (m && m.steps[k]) Object.assign(m.steps[k], o); };
  { const m = get('hala-sultan'); if (m) m.glyphAt = { lon: 33.72, lat: 35.14 }; } /* the sign used to hang over the salt lake itself */
  put('hala-sultan', 0, { labels: [[33.655, 34.86, 'The salt lake of Larnaca', 'pin']] });
  put('two-towns', 0, { labels: [[33.364, 35.31, 'Ledra', 'pin'], [32.5742, 34.7075, 'Paphos', 'ghost'], [33.72, 34.985, 'Pyla', 'ghost'], [33.9, 35.185, 'Salamis', 'ghost']] });
  put('enkomi-end', 3, { cam: { lon: 33.894, lat: 35.176, dist: 14, pitch: 50, head: -72 }, noGlyph: 1 }); /* the arrow from Enkomi to Salamis, 3.5 km, seen from 14 km: Enkomi on the left, Salamis on the right, no sign over them */
  put('two-towns', 2, { labels: [[33.20846, 35.01111, 'Kokkinorotsos: ore and furnace waste, from about 830 BC', 'pin'], [33.1456, 35.04437, 'Agrokipia: mining waste of 1010 to 780 BC', 'pin'], [33.364, 35.175, 'Ledra', 'ghost']] }); /* (26.12.2026) Tamassos 'lives from its mines': two dated workings near it (Kassianidou 2004) stand on the map; places good to about 500 m */
  { const m = get('copper-roads'), st = m && m.steps.find((q) => /port of Kition/.test(q.text)); if (st) st.upto = 6; } /* (26.12.2026) the sentence at the harbour of Kition opens Kition's own patch (the sixth place of the memory in the film) */
  put('kition', 6, { labels: [[33.6306, 34.86, 'Astarte: the great goddess of the Phoenicians', 'pin']] }); /* (26.12.2026) the sentence on the Phoenicians is the seventh since the film's own four stand before it */
  put('ten-kings', 2, { cam: { lon: 33.35, lat: 34.84, dist: 205, pitch: 56, head: 0 }, arrows: [] }); put('ten-kings', 3, { labels: [] }); /* (26.12.2026) the list of the ten kings: the island fills the picture, so that all nine names stand at their towns (from 470 km only six fitted); in the next sentence the name of Ledra carries its king (a second label 'Ledra' hid it) */
}
{ const g9 = (id) => MEMORIES.find((m) => m.id === id); /* 24.12.2026: the notes follow the excavation records now followed by the scenes */
  const k9 = g9('khirokitia'); if (k9) k9.recorded = k9.recorded.replace('the wall 2.5 m thick and still 3 m high', 'the first wall 3 m thick and up to 4 m high (a later wall 2.5 m thick), the village of about 2.5 hectares over the whole hill (2.3 when the later wall stood)');
  const v9 = g9('vrysi'); if (v9) { v9.recorded = 'the village on a small headland of the north coast 9 km east of Kyrenia, its date (4400 to 3800 BC), houses of about 14 m2 on average, wall to wall in deep hollows of the headland, each rebuilt on the same spot again and again until the deposit is up to 5.4 m deep, an early wall of about 20 m with a ditch 5 m deep, the excavation by E. Peltenburg in 1969 to 1973 (plan: Mantzourani 2003, fig. 4).'; v9.assumed = v9.assumed.replace('the exact spot on the coast.', 'the cliff the sea has eaten since, the height of the wall, how many houses the undug part of the headland held and where each stood.'); v9.where = ['Vrysi, Ayios Epiktitos', 'On a small headland of the north coast, 9 km east of Kyrenia, at the mapped point Vrysi (35.3324 N, 33.4224 E).']; }
  const s9 = g9('sotira'); if (s9) { s9.recorded = s9.recorded.replace('the Sotira villages of 5000 to 4000 BC,', 'the Sotira villages of 5000 to 4000 BC, the village of Teppes on the flat top (about 2,000 m2) of a small steep hill, with the houses inside 35 by 45 m,'); s9.where = ['Sotira-Teppes', 'On the flat top of a small hill, 333 m above the sea, in the hills west of Limassol (34.7131 N, 32.8568 E).']; } }
// film edition: where the film has rebuilt a scene whose shared note still describes the old one (Khirokitia: "level ground"), that part of the note gives way to the scene's own
{ const m9 = MEMORIES.find((m) => m.id === 'khirokitia'); if (m9) m9.assumed = m9.assumed.replace(/^in the close view:[^.]*\.\s*(The grave is shown as its pit only\.\s*)?/i, ''); }
{ const m = MEMORIES.find((q) => q.id === 'hittites'); if (m && m.steps[2]) { m.steps[2].labels = [[33.25, 35.85, 'A battle at sea', 'note']]; m.steps[2].arrows = []; } } /* (the shared map arrows lay across the scene of the fleets) */
window.__beforeBoot = true; { const e9 = document.getElementById('errors'); if (e9 && /could not be shown/.test(e9.textContent)) { e9.hidden = true; e9.innerHTML = ''; } } /* film edition: the page was only slow: the notice that it did not start goes */
const $ = (id) => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
let RATE = clamp(+Q.get('rate') || 1, 1, 8), realDt = 0, cine = null, cineArr = false, cineWait = 0, open9 = null, hold9 = 0, drift = { t: 0, a: 0, k: 0 }; // film edition: speed of Play, the words in the picture (film/before-cinema.js), the slow move of the camera while a sentence is read
const EX = 2.5, NP = 48, SEEN_KEY = 'cyprus-before-seen', TODAY_KM2 = 9251;
// The line between the Troodos side and the northern (Kyrenia, Pentadaktylos) range, west to east: in the sketch of the island's making
// the northern range is held down until its own, later rise (uDropN). Lon, lat of the foot of the range.
const DIVIDE = [[32.55, 35.27], [33.2, 35.245], [33.7, 35.265], [34.0, 35.31], [34.75, 35.53]];
// The coasts of earlier times, drawn as lines the way a map shows them: years before today, sea level then (m, after Lambeck 2014), colour.
const SHORES = [[21000, -134, '#6a4bb0'], [12000, -62, '#2f5fb3'], [10000, -40, '#12a3c8'], [8000, -13, '#2b9a6b']];
const status = (t, p) => { $('load-status').textContent = t; if (p != null) $('load-bar').style.width = Math.round(p * 100) + '%'; };
const fail = (e) => { console.error(e); const b = $('errors'); b.hidden = false; b.innerHTML = '<b>The island could not be shown.</b><br>' + esc(e && e.message || e) + '<br><a href="film.html">Back to Nicosia</a>'; $('loading').classList.add('done'); };

let META, HI, HR, X0, Z0; // relief grids and projection
const toX = (lon) => (lon - META.lon0) * META.kmPerDegLon, toZ = (lat) => -(lat - META.lat0) * META.kmPerDegLat;
function grid(g, a, lon, lat) {
  const fx = (lon - g.lonW) / g.dLon, fy = (g.latN - lat) / g.dLat; if (fx < 0 || fy < 0 || fx > g.w - 1.001 || fy > g.h - 1.001) return null;
  const x = Math.floor(fx), y = Math.floor(fy), tx = fx - x, ty = fy - y, k = y * g.w + x;
  return (a[k] * (1 - tx) + a[k + 1] * tx) * (1 - ty) + (a[k + g.w] * (1 - tx) + a[k + g.w + 1] * tx) * ty;
}
const hAt = (lon, lat) => { const v = grid(META.island, HI, lon, lat); if (v != null) return v; const w = grid(META.region, HR, lon, lat); return w == null ? -2000 : w; };

// ---- the picture ---------------------------------------------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
// A graphics card that cannot keep up gets a smaller picture, stretched to the window: fewer dots to colour, and the story keeps a steady pace
// (governor, called every frame). ?pr=1 fixes the size, for tests.
const PR_TOP = Math.min(devicePixelRatio || 1, 1.5), PR_FIX = +Q.get('pr') || 0; let prNow = PR_FIX || PR_TOP, prSlow = 0, prFast = 0, prHold = 4;
renderer.setPixelRatio(prNow);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; // film edition: in a close scene the sun throws real shadows (see SUN below)
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xeef4fa);
const camera = new THREE.PerspectiveCamera(35, 1, 1, 4000);
const U = {
  uSea: { value: 0 }, uSalt: { value: 0 }, uTime: { value: 0 }, uDeep: { value: 0 }, uEx: { value: EX },
  // the unlocked blocks as a small picture (one dot per block, see buildMask), the ring of a memory that unlocks, the ring round the place the camera comes down to
  uMask: { value: null }, uMaskBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uScan: { value: new THREE.Vector4(0, 0, 0, 0) }, uRing: { value: new THREE.Vector4(0, 0, 1, 0) },
  uCamP: { value: new THREE.Vector3() }, uFog: { value: new THREE.Vector2(400, 1200) },
  uDropN: { value: 0 }, uDiv: { value: DIVIDE.map(() => new THREE.Vector2()) },
  uLandK: { value: 30 }, uShoreOn: { value: 0 }, uShoreLv: { value: SHORES.map((s) => s[1]) }, uShoreCol: { value: SHORES.map((s) => new THREE.Color(s[2])) },
  // close to the ground: the land levelled at an open scene (x, z in km, height in m, strength), a rectangle of ground opened for a section (x0, z0, x1, z1 in km),
  // how near the camera is (0..1), and two ground textures of the city (dry grass, dry earth)
  uLand: { value: null }, uLandBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uLandOn: { value: 0 }, /* film edition: the outline of land and sea round a close scene (a headland, a shore), as a small picture */
  uFlat: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlatR: { value: new THREE.Vector2(.7, 2.4) }, uCut: { value: new THREE.Vector4(1, 1, 0, 0) }, uNear: { value: 0 }, uG1: { value: null }, uG2: { value: null },
};
const NORTH = /* glsl */`
uniform float uDropN; uniform vec2 uDiv[5];
float northOf(vec2 p) { // 1 on the northern range, 0 south of its foot
  float z = uDiv[0].y;
  for (int i = 0; i < 4; i++) { if (p.x >= uDiv[i].x) z = mix(uDiv[i].y, uDiv[i + 1].y, clamp((p.x - uDiv[i].x) / (uDiv[i + 1].x - uDiv[i].x), 0., 1.)); }
  return smoothstep(-2.5, 2.5, z - p.y) * step(uDiv[0].x - 30., p.x);
}`;
const VERT = /* glsl */`
attribute float aH; uniform float uSea, uEx; uniform vec4 uFlat, uLandBox; uniform vec2 uFlatR; uniform float uLandOn; uniform vec3 uCamP; varying vec3 vW; varying float vH; varying vec2 vUv, vN9;
${NORTH}
void main() { vUv = uv; vH = aH; vec3 p = position;
#ifdef ISLAND
  float hh = aH - uDropN * northOf(position.xz);
  float fk9 = uFlat.w * (1. - smoothstep(uFlatR.x, uFlatR.y, distance(position.xz, uFlat.xy)));
  if (uLandOn > .5 && aH < uSea) { vec2 b9 = abs((position.xz - uLandBox.xy) * uLandBox.zw - .5); if (max(b9.x, b9.y) > .44) fk9 = 0.; } // film edition: the sea beyond the shore of the scene stays sea (levelled up to the ground of the place it came out of the water as a white band)
  hh = mix(hh, uFlat.z, fk9);
  p.y = max(hh, uSea) * uEx * 0.001;
#else
  p.y = max(aH, uSea) * uEx * 0.001;
#endif
  vW = p; vN9 = (p.xz - uFlat.xy) * 1000.; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * (p - uCamP), 1.0); }`; // film edition: measured from the camera (uCamP is the camera's place). With the whole island's coordinates in one number of 7 digits the land's depth jumped by up to a centimetre from picture to picture once the camera kept moving, and the sheet of ground shadows 2 cm above it flickered
const FRAG = /* glsl */`
precision highp float;
uniform float uSea, uSalt, uTime, uDeep; uniform sampler2D uMask; uniform vec4 uMaskBox, uRing; uniform vec4 uScan; uniform vec3 uCamP; uniform vec2 uFog; uniform vec4 uHole, uEdge;
uniform float uShoreOn; uniform float uShoreLv[4]; uniform vec3 uShoreCol[4];
uniform vec4 uFlat, uCut; uniform vec2 uFlatR; uniform float uNear; uniform sampler2D uG1, uG2; uniform sampler2D uLand; uniform vec4 uLandBox; uniform float uLandOn, uLandK;
varying vec3 vW; varying float vH; varying vec2 vUv, vN9;
#ifdef ISLAND
uniform sampler2D uHt; uniform vec2 uTexel; uniform vec2 uCell;
#endif
${NORTH}
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return vnoise(p) * .5 + vnoise(p * 2.03 + 3.1) * .3 + vnoise(p * 4.1 + 7.7) * .2; }
// 1 on the lines at every multiple of "period"; w = width in pixels; g0 = how much v changes from one dot of the screen to the next (fwidth).
// Fades where the lines would crowd or where the ground is level. The slope is handed in, so the lines can be drawn inside a branch:
// a slope taken inside a branch makes the graphics card work out both sides of it.
#if __VERSION__ >= 300
#define TEXG(s, uv, dx, dy) textureGrad(s, uv, dx, dy)
#else
#define TEXG(s, uv, dx, dy) texture2D(s, uv)
#endif
float lineG(float v, float g0, float period, float w) {
  float g = max(g0, 1e-6), f = abs(fract(v / period - .5) - .5) * period;
  return (1. - smoothstep(g * w * .5, g * (w * .5 + 1.), f)) * (1. - smoothstep(period / 7., period / 3., g)) * smoothstep(period * .0004, period * .002, g);
}
void main() {
  float h, h0; vec2 g;
#ifdef ISLAND
  h0 = texture2D(uHt, vUv).r; h = h0 - uDropN * northOf(vW.xz);
  g = vec2((texture2D(uHt, vUv + vec2(uTexel.x, 0.)).r - texture2D(uHt, vUv - vec2(uTexel.x, 0.)).r) / (2. * uCell.x),
           (texture2D(uHt, vUv + vec2(0., uTexel.y)).r - texture2D(uHt, vUv - vec2(0., uTexel.y)).r) / (2. * uCell.y));
  if (vW.x > uCut.x && vW.x < uCut.z && vW.z > uCut.y && vW.z < uCut.w) discard; // the ground is opened here: the scene shows what lies below
  float fl = uFlat.w * (1. - smoothstep(uFlatR.x, uFlatR.y, distance(vW.xz, uFlat.xy))); if (uLandOn > .5 && h0 < uSea) { vec2 b9 = abs((vW.xz - uLandBox.xy) * uLandBox.zw - .5); if (max(b9.x, b9.y) > .44) fl = 0.; } h = mix(h, uFlat.z, fl); g *= 1. - fl;
#else
  if (vW.x > uHole.x && vW.x < uHole.z && vW.z > uHole.y && vW.z < uHole.w) discard;
  #ifdef REGION
  h = mix(vH, -3000., uDeep); h0 = h; // the sketch of the island's making says nothing about the mainland: it is left out
  vec2 dx = dFdx(vW.xz), dy = dFdy(vW.xz); float hx = dFdx(vH), hy = dFdy(vH), det = dx.x * dy.y - dx.y * dy.x;
  g = abs(det) > 1e-9 ? vec2(hx * dy.y - hy * dx.y, hy * dx.x - hx * dy.x) / det * .001 * (1. - uDeep) : vec2(0.);
  #else
  h = -3000.; h0 = h; g = vec2(0.);
  #endif
#endif
  float wb9 = uLandOn > .5 ? (.05 * vnoise(vN9 / 310.) + .024 * vnoise(vN9 / 95. + 3.) + .01 * vnoise(vN9 / 31.)) * smoothstep(1.1, 2.1, 1. / uLandBox.z) : 0.; // film edition (28.12.2026): the outline of a place ends in an uneven line; as a square it cut the coast along a ruler where it differs from the coast of the map
  if (uLandOn > .5) { vec2 lu9 = (vW.xz - uLandBox.xy) * uLandBox.zw; if (lu9.x > 0. && lu9.x < 1. && lu9.y > 0. && lu9.y < 1.) { float ed9 = min(min(lu9.x, 1. - lu9.x), min(lu9.y, 1. - lu9.y)); h = mix(h, mix(uSea - 7., h, smoothstep(.42, .58, texture2D(uLand, lu9).r)), smoothstep(wb9, .05 + wb9, ed9)); } } // film edition: where the scene says sea, the levelled ground is sea
  vec3 n = normalize(vec3(-g.x * 6., 1., -g.y * 6.));
  float shade = clamp(dot(n, normalize(vec3(-.52, .72, -.46))), 0., 1.);
  // every slope of the picture is taken here, before the branches below
  float fwH = fwidth(h), fwH0 = fwidth(h0), fwX = fwidth(vW.x), fwZ = fwidth(vW.z), fwD = fwidth(vW.x + vW.z);
#ifdef ISLAND
  vec2 gm = vN9, gmx = dFdx(gm), gmy = dFdy(gm);
#endif
  float land = h - uSea, gw = max(fwH, 1e-3), isLand = smoothstep(-gw * .75, gw * .75, land), depth = max(-land, 0.), cd = abs(land) / gw, sf9 = 1.;
  if (uLandOn > .5) { vec2 l9 = (vW.xz - uLandBox.xy) * uLandBox.zw; float b9 = min(min(l9.x, 1. - l9.x), min(l9.y, 1. - l9.y)); if (b9 > .06 + wb9 || (b9 > .004 && (texture2D(uLand, l9).r < .5) == (h0 < uSea))) { float t9 = texture2D(uLand, l9).r, s9 = (t9 - .5) * uLandK, q9 = max(1e-4, (fwX + fwZ) * 620.), a9 = smoothstep(.40, .49, abs(t9 - .5)); isLand = mix(smoothstep(-.8, .8, s9 / q9), step(.5, t9), a9); cd = mix(abs(s9) / q9, 40., a9); sf9 = 1. - smoothstep(1.2, 5., abs(s9)); } } /* (a9: away from the shore the small picture says land or sea outright; measured against a dot of the screen that covers 50 m of ground it came out half sea) */
  vec3 mist = vec3(.933, .957, .980), cyan = vec3(.27, .70, .86);

  // which blocks of the picture are unlocked: one dot of a small picture per block of 0.7 km (kept up to date by stepPatches)
  const float CS = .7; float m = texture2D(uMask, (floor(vW.xz / CS) - uMaskBox.xy + .5) * uMaskBox.zw).r;
  if (uNear > .002) { vec2 p9 = vW.xz / CS - .5, i9 = floor(p9) - uMaskBox.xy + .5, f9 = fract(p9); f9 = f9 * f9 * (3. - 2. * f9); // film edition (28.12.2026): seen from a place the opened land passes softly into the mist (at the horizon its blocks stood as square tiles)
    m = mix(m, mix(mix(texture2D(uMask, i9 * uMaskBox.zw).r, texture2D(uMask, (i9 + vec2(1., 0.)) * uMaskBox.zw).r, f9.x), mix(texture2D(uMask, (i9 + vec2(0., 1.)) * uMaskBox.zw).r, texture2D(uMask, (i9 + 1.) * uMaskBox.zw).r, f9.x), f9.y), uNear); }
  float gr = max(lineG(vW.x, fwX, 20., 1.), lineG(vW.z, fwZ, 20., 1.)) * .55 + max(lineG(vW.x, fwX, 100., 1.3), lineG(vW.z, fwZ, 100., 1.3)) * .7;
  vec3 lk = vec3(0.), un = vec3(0.); // each of the two is worked out only where it shows

  if (m < .998) {
  // locked: white land with fine height lines, a pale sea with a grid, the coast as a line of light
  vec3 lockLand = mix(vec3(.74, .83, .91), vec3(1.), .30 + .70 * shade);
  float c1 = lineG(h, fwH, 100., 1.), c5 = lineG(h, fwH, 500., 1.5);
  lockLand = mix(lockLand, vec3(.40, .68, .85), clamp(.36 * c1 + .55 * c5, 0., .6));
  lockLand = mix(lockLand, mix(mist, vec3(.62, .80, .92), lineG(vW.x + vW.z, fwD, 3., 1.) * .8), uDeep * .45);
  vec3 lockSea = mix(vec3(.885, .928, .966), vec3(.948, .968, .988), smoothstep(0., 320., depth));
  lockSea = mix(lockSea, vec3(.52, .76, .90), clamp(gr, 0., 1.) * .42);
  float crack = 1. - smoothstep(.0, .035, abs(vnoise(vW.xz * .16) - .5)) ;
  lockSea = mix(lockSea, mix(vec3(.975, .96, .925), vec3(.80, .78, .72), crack * .6), uSalt);
  lk = mix(lockSea, lockLand, isLand);
  lk = mix(lk, vec3(.45, .80, .93), exp(-cd * .2) * (1. - isLand) * .5);
  lk = mix(lk, vec3(.13, .52, .73), (1. - smoothstep(.7, 1.9, cd)) * .95);
  }

  if (m > .002) {
  // unlocked: the land in its colours (height and slope; the plants are illustration), the sea blue, a white line of surf
  float nz = fbm(vW.xz * .9), nz2 = fbm(vW.xz * 4.3 + 7.), slope = length(g);
  vec3 col = mix(vec3(.76, .71, .50), vec3(.55, .62, .36), smoothstep(.25, .75, nz + land * .0012));
  col = mix(col, vec3(.33, .47, .27), smoothstep(120., 520., land + nz * 220.));
  col = mix(col, vec3(.23, .36, .24), smoothstep(700., 1400., land + nz * 200.));
  col = mix(col, vec3(.69, .65, .58), smoothstep(.30, .60, slope + nz2 * .12) * .75);
  col = mix(col, vec3(.87, .83, .69), (1. - smoothstep(0., 9., land)) * .8);
#ifndef FAR9
  { // film edition: between the map and the place the land was one smooth colour. Finer grain comes in as the camera comes down: clumps of trees and scrub on the green, bare streaks on the slopes.
    // Each grain shows only where a dot of the screen is smaller than it (an illustration, like the colours themselves)
    float px9 = fwX + fwZ, f1 = 1. - smoothstep(.02, .06, px9), f2 = 1. - smoothstep(.004, .014, px9);
    float green9 = smoothstep(.02, .14, col.g - col.r * .88), c1 = vnoise(vW.xz * 9.3 + 1.7) * vnoise(vW.xz * 21. + 5.1), c2 = vnoise(vW.xz * 47. + 2.3) * vnoise(vW.xz * 93. + 8.9);
    col *= 1. - f1 * (.07 + .07 * green9) * smoothstep(.04, .62, c1) - f2 * (.06 + .08 * green9) * smoothstep(.04, .6, c2); // (soft: with hard edges and three times this strength the land between the map and the place lay in dark and light patches like camouflage)
    col = mix(col, vec3(.74, .69, .58), f1 * .3 * smoothstep(.62, .86, vnoise(vW.xz * 6.1 + 13.)) * smoothstep(.12, .4, slope)); }
#endif
  col *= (.9 + .2 * nz2) * (.50 + .74 * shade);
#if defined(ISLAND) && !defined(FAR9)
  // close to the ground the colour comes from two photographed ground textures of the city (dry grass, dry earth), mixed in patches
  float nearK = uNear * (1. - smoothstep(1.2, 6., length(vW - uCamP)));
  if (nearK > .002) {
    mat2 R9 = mat2(.7986, -.6018, .6018, .7986); vec2 gr9 = R9 * gm, grx9 = R9 * gmx, gry9 = R9 * gmy;
    float w9 = smoothstep(.3, .7, vnoise(gm / 11.3 + 3.7)), big = fbm(gm / 46.) * .62 + fbm(gm / 173. + 9.1) * .38;
    vec3 t1 = mix(TEXG(uG1, gm / 7.3, gmx / 7.3, gmy / 7.3).rgb, TEXG(uG1, gr9 / 9.7 + .31, grx9 / 9.7, gry9 / 9.7).rgb, w9), t2 = mix(TEXG(uG2, gm / 2.9 + .37, gmx / 2.9, gmy / 2.9).rgb, TEXG(uG2, gr9 / 3.7 + .13, grx9 / 3.7, gry9 / 3.7).rgb, 1. - w9); // (the photograph of cracked ground at half its size: at 5 m its cracks read as paving stones)
    float px9 = max(length(gmx), length(gmy)), fine9 = 1. - smoothstep(.12, .5, px9); // fine grain only where a dot of the screen is smaller than the grain: from higher up it broke into a pattern of squares
    float mk9 = mix(smoothstep(.3, .7, vnoise(gm / 21.) * .65 + vnoise(gm / 2.7) * .35 * fine9 + .175 * (1. - fine9)), .5, smoothstep(.06, .45, px9)); // from higher up the two photographs run into one tone: as patches they read as a camouflage pattern
    vec3 det = mix(t1, t2, mk9) * (.9 + .2 * big);
    det *= 1. - .14 * fine9 * smoothstep(.62, .9, vnoise(gm / 1.7 + 11.)) * smoothstep(.4, .7, vnoise(gm / 9.));
    col = mix(col, det * vec3(1.06, 1.0, .9) * (.74 + .34 * shade), nearK);
  }
#endif
  vec3 sea = mix(vec3(.43, .75, .79), vec3(.14, .38, .57), smoothstep(0., 260., depth));
  sea = mix(sea, vec3(.09, .27, .47), smoothstep(260., 1500., depth));
  sea += .035 * sin(vW.x * 2.3 + vW.z * 1.7 + uTime * .8 + nz * 9.) * (1. - smoothstep(0., 400., depth));
  { vec2 q9 = vW.xz * 1.9; float t9 = uTime * .22; vec2 sw9 = vec2(vnoise(q9 + vec2(t9, t9 * .6)) - vnoise(q9 + vec2(.9 - t9 * .7, .4 + t9)), vnoise(q9 * 1.7 + vec2(-t9, 3.1)) - vnoise(q9 * 1.7 + vec2(2.3, t9 * .8)));
    vec3 nw9 = normalize(vec3(sw9.x * .22, 1., sw9.y * .22)), vd9 = normalize(uCamP - vW), hv9 = normalize(vd9 + normalize(vec3(-.6, .6, .52)));
    sea = mix(sea, vec3(.80, .90, .96), pow(max(dot(nw9, hv9), 0.), 90.) * .5) + vec3(.02, .035, .04) * (sw9.x + sw9.y); }
  if (uNear > .002 && isLand < .98) { // film edition (28.12.2026): the sea along a coast seen from the height of a town: deep blue-green, darker and lighter where the wind goes over it, and light over the sand only close to the shore (eight looks at the outline of the land, 50 and 115 m away). Until then the whole bay was one flat turquoise
    vec2 q9 = vN9; float w9 = vnoise(q9 / 470. + uTime * .004) * .5 + vnoise(q9 / 150. + 7.3 - uTime * .006) * .32 + vnoise(q9 / 41. + vec2(uTime * .02, 3.)) * .18, sh9 = 0.;
    if (uLandOn > .5) { vec2 u9 = (vW.xz - uLandBox.xy) * uLandBox.zw; for (int i = 0; i < 8; i++) { float a9 = float(i) * .7854 + .3; vec2 v9 = u9 + vec2(cos(a9), sin(a9)) * (mod(float(i), 2.) < .5 ? .05 : .115) * uLandBox.zw, i9 = abs(v9 - .5); if (max(i9.x, i9.y) < .44) sh9 += texture2D(uLand, v9).r; } sh9 = smoothstep(.02, .55, sh9 / 8.); }
    vec3 mc9 = mix(vec3(.105, .335, .435), vec3(.155, .415, .505), smoothstep(.25, .75, w9)); mc9 = mix(mc9, vec3(.075, .265, .40), smoothstep(25., 420., depth)); mc9 = mix(mc9, vec3(.33, .64, .665), sh9 * .8);
    float up9 = max(normalize(uCamP - vW).y, 0.); mc9 = mix(mc9, vec3(.72, .83, .91), (.03 + .97 * pow(1. - up9, 5.)) * .75);
    sea = mix(sea, mc9, uNear);
  }
#ifndef FAR9
  { // film edition: water seen from close by (the ship off Lycia, a harbour): waves that run, the sky in the water where the eye looks along it, the sun's glint. An illustration: no record of the sea on a day
    float nk9 = uNear * (1. - smoothstep(.25, 2.6, length(vW - uCamP)));
    if (nk9 > .002 && isLand < .98) {
      vec2 p9 = vN9, s9 = vec2(0.); float tw9 = uTime, jt9 = 5. * vnoise(p9 / 31.) + 3. * vnoise(p9 / 9.7 + 4.2), am9 = .4 + .6 * (1. - smoothstep(.12, .7, (fwX + fwZ) * 1000.)); // (each train of waves is bent by a slow unevenness and made flatter with distance: from 150 m they were ruled stripes)
      s9 += vec2(.94, .34) * cos(dot(p9, vec2(.94, .34)) * .698 + tw9 * 2.6 + jt9) * .075 * am9;
      s9 += vec2(.77, -.64) * cos(dot(p9, vec2(.77, -.64)) * 1.142 + tw9 * 3.3 - jt9 * .7) * .07 * am9;
      s9 += vec2(.98, -.17) * cos(dot(p9, vec2(.98, -.17)) * 2.027 + tw9 * 4.5 + 1.3 + jt9 * 1.3) * .06 * am9;
      s9 += vec2(.5, .87) * cos(dot(p9, vec2(.5, .87)) * 3.696 + tw9 * 5.9 + 2.1 - jt9) * .05 * am9;
      float fp9 = 1. - smoothstep(.08, .4, (fwX + fwZ) * 1000.);
      s9 += (vec2(vnoise(p9 * 1.9 + vec2(tw9 * .9, 0.)), vnoise(p9 * 1.9 + vec2(7.3, tw9 * .8))) - .5) * .24 * fp9;
      vec3 n9 = normalize(vec3(-s9.x * .6, 1., -s9.y * .6)), e9 = normalize(uCamP - vW);
      float fr9 = .03 + .97 * pow(1. - max(dot(n9, e9), 0.), 5.);
      vec3 wc9 = mix(vec3(.042, .185, .295), vec3(.054, .243, .345), smoothstep(-.2, .24, s9.x + s9.y));
      wc9 = mix(wc9, vec3(.80, .88, .95), fr9) + vec3(1., .95, .85) * pow(max(dot(n9, normalize(e9 + normalize(vec3(-.6, .6, .52)))), 0.), 200.) * .6;
      sea = mix(sea, wc9, nk9);
    } }
#endif
  un = mix(sea, col, isLand);
  un = mix(un, vec3(.98), (1. - smoothstep(.5, 2.4, cd)) * (1. - isLand * .5) * .8 * sf9);
  }

  vec3 colr = mix(mix(lk, mist, uNear), un, m);
  float bl = max(lineG(vW.x, fwX, CS, 1.), lineG(vW.z, fwZ, CS, 1.)) * smoothstep(0., .12, m) * (1. - smoothstep(.85, 1., m)) * (1. - uNear);
  colr = mix(colr, cyan, bl * .55);

  // today's coast as a dashed line while the sea stands at another level
  float dash = abs(step(.5, fract(vW.x / 2.6)) - step(.5, fract(vW.z / 2.6)));
  colr = mix(colr, vec3(.10, .40, .58), (1. - smoothstep(.5, 1.7, abs(h0) / max(fwH0, 1e-3))) * dash * smoothstep(2., 6., abs(uSea) + uDropN) * .9);

#ifdef ISLAND
  // the coasts of earlier times as lines, each in its colour (only round the island, where the sea floor is surveyed finely)
  if (uShoreOn > .01) { float gs = max(fwH0, 1e-3); for (int i = 0; i < 4; i++) colr = mix(colr, uShoreCol[i], (1. - smoothstep(.7, 1.9, abs(h0 - uShoreLv[i]) / gs)) * uShoreOn * .95 * smoothstep(-1.5, 1.5, uSea - uShoreLv[i])); } // a line shows once the sea has passed that coast
#endif
#ifdef REGION
  // the mainland does not end at an edge: towards the border of the data it dissolves into the empty grid
  float ed = min(min(vW.x - uEdge.x, uEdge.z - vW.x), min(vW.z - uEdge.y, uEdge.w - vW.z));
  colr = mix(mix(vec3(.948, .968, .988), vec3(.52, .76, .90), clamp(gr, 0., 1.) * .42), colr, smoothstep(0., 60., ed));
#endif
  float ds = distance(vW.xz, uScan.xy), ring = exp(-pow((ds - uScan.z) / (.5 + uScan.z * .05), 2.)) * uScan.w;
  colr = mix(colr, vec3(.34, .82, .97), clamp(ring, 0., 1.) * .85);
  // the ring round the place the camera is coming down to, or climbing away from: a thin line of the same light, with a little glow
  float rd = distance(vW.xz, uRing.xy), rg = max(fwidth(rd), 1e-6);
  float lr = (1. - smoothstep(rg * .8, rg * 2.2, abs(rd - uRing.z))) + .28 * exp(-abs(rd - uRing.z) / (uRing.z * .10 + 1e-6));
  colr = mix(colr, vec3(.34, .82, .97), clamp(lr, 0., 1.) * uRing.w * .9);
  colr = mix(colr, mist, smoothstep(uFog.x, uFog.y, length(vW - uCamP)));
  gl_FragColor = vec4(colr, 1.);
}`;
function terrainMat(defs, extra) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: { NP, ...defs }, uniforms: { ...U, uHole: { value: new THREE.Vector4(1, 1, 0, 0) }, uEdge: { value: new THREE.Vector4(-1e5, -1e5, 1e5, 1e5) }, ...extra } }); }
const breath9 = () => new Promise((r) => setTimeout(r, 0)); // film edition: the page takes a breath between two pieces of work, so that the opening picture keeps moving
// film edition: the program of the land is long, and on a first visit the browser worked 7 to 10 seconds on it while the page stood still. The parts of it that show nothing until the
// camera is low (each is multiplied by a number that is 0 up there) are left out of a second, shorter one: with that the page starts, the whole one is worked out beside the film.
const LAND9 = [];
function land9() { const low = cam.dist < Math.max(8, .09 * renderer.domElement.height); for (const q of LAND9) { const m = low && q.ok ? q.near : q.far; if (q.mesh.material !== m) q.mesh.material = m; } } // (.09 km for every line of dots: from there up the fine grain of the land is 0)
function* landNear9() { // the whole programs, one after the other; each draws one point nobody sees before it is used
  const dot = new THREE.BufferGeometry(); dot.setAttribute('position', new THREE.Float32BufferAttribute([0, -90, 0, 0, -90, 0, 0, -90, 0], 3)); dot.setAttribute('uv', new THREE.Float32BufferAttribute(6, 2)); dot.setAttribute('aH', new THREE.Float32BufferAttribute(3, 1));
  const M = LAND9.map((q) => { const m = new THREE.Mesh(dot, q.near); m.frustumCulled = false; renderer.compile(m, camera, scene); return m; }); keep9();
  for (const [i, q] of LAND9.entries()) { const p = renderer.properties.get(q.near).currentProgram; while (!p.isReady()) yield; scene.add(M[i]); yield; scene.remove(M[i]); q.ok = true; yield; }
}
function gridMesh(g, a, step, mat) {
  const cols = Math.floor((g.w - 1) / step) + 1, rows = Math.floor((g.h - 1) / step) + 1, n = cols * rows;
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), aH = new Float32Array(n), idx = new Uint32Array((cols - 1) * (rows - 1) * 6);
  const xs = Array.from({ length: cols }, (_, i) => toX(g.lonW + i * step * g.dLon));
  for (let j = 0, k = 0; j < rows; j++) { const gj = j * step, z = toZ(g.latN - gj * g.dLat), v = (gj + .5) / g.h; for (let i = 0; i < cols; i++, k++) {
    const gi = i * step; pos[k * 3] = xs[i]; pos[k * 3 + 2] = z;
    aH[k] = a[gj * g.w + gi]; uv[k * 2] = (gi + .5) / g.w; uv[k * 2 + 1] = v;
  } }
  for (let j = 0, q = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const k = j * cols + i; idx[q++] = k; idx[q++] = k + cols; idx[q++] = k + 1; idx[q++] = k + 1; idx[q++] = k + cols; idx[q++] = k + cols + 1; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('aH', new THREE.BufferAttribute(aH, 1)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3((pos[0] + pos[(cols - 1) * 3]) * .5, 0, (pos[2] + pos[(n - 1) * 3 + 2]) * .5), 2000); // (given: three.js would go through half a million points to find it, and it is not used)
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; return m;
}
async function buildTerrain() {
  const I = META.island, R = META.region;
  const half = new Uint16Array(I.w * I.h); { let lo = 0, hi = 0; for (let i = 0; i < half.length; i++) { const h = HI[i]; if (h < lo) lo = h; else if (h > hi) hi = h; } const T9 = new Uint16Array(hi - lo + 1); for (let h = lo; h <= hi; h++) T9[h - lo] = THREE.DataUtils.toHalfFloat(h); for (let i = 0; i < half.length; i++) half[i] = T9[HI[i] - lo]; } await breath9();
  const tex = new THREE.DataTexture(half, I.w, I.h, THREE.RedFormat, THREE.HalfFloatType); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true;
  // film edition: in this order, because equal depths are drawn in the order of the programs: the island before the country round it, that before the sheet of open sea
  const uI = { uHt: { value: tex }, uTexel: { value: new THREE.Vector2(1 / I.w, 1 / I.h) }, uCell: { value: new THREE.Vector2(I.dLon * META.kmPerDegLon * 1000, I.dLat * META.kmPerDegLat * 1000) } }, iF = terrainMat({ ISLAND: 1, FAR9: 1 }, uI), iN = terrainMat({ ISLAND: 1 }, uI), rF = terrainMat({ REGION: 1, FAR9: 1 }), rN = terrainMat({ REGION: 1 }); rN.uniforms.uHole = rF.uniforms.uHole; rN.uniforms.uEdge = rF.uniforms.uEdge;
  const isl = gridMesh(I, HI, 2, iF); await breath9();
  const reg = gridMesh(R, HR, 1, rF); await breath9();
  LAND9.push({ mesh: isl, far: iF, near: iN, ok: false }, { mesh: reg, far: rF, near: rN, ok: false });
  const e = .6; reg.material.uniforms.uHole.value.set(toX(I.lonW) + e, toZ(I.latN) + e, toX(I.lonW + (I.w - 1) * I.dLon) - e, toZ(I.latN - (I.h - 1) * I.dLat) - e);
  const pg = new THREE.PlaneGeometry(9000, 9000); pg.rotateX(-Math.PI / 2); pg.setAttribute('aH', new THREE.BufferAttribute(new Float32Array(4).fill(-3000), 1));
  const plane = new THREE.Mesh(pg, terrainMat({ FAR9: 1 })); plane.frustumCulled = false;
  plane.material.uniforms.uHole.value.set(toX(R.lonW) + 1.5, toZ(R.latN) + 1.5, toX(R.lonW + (R.w - 1) * R.dLon) - 1.5, toZ(R.latN - (R.h - 1) * R.dLat) - 1.5);
  reg.material.uniforms.uEdge.value.set(toX(R.lonW), toZ(R.latN), toX(R.lonW + (R.w - 1) * R.dLon), toZ(R.latN - (R.h - 1) * R.dLat));
  scene.add(plane, reg, isl);
}

// ---- the camera: a point looked at, a distance, a pitch and a heading; flights between such views ------------------------------
const cam = { x: 0, z: 0, dist: 400, pitch: 52, head: 0 };
let look = null, cardD = 1, cardL = 1; // look: the line of time and the looking around; cardD, cardL: how far the view makes room for the card (not while somebody looks around)
let flight = null, free = false, seaNow = 0, closeup = null, ghost = null; // closeup: the close-up scene that is open, if any; ghost: the one just left, sinking back into white
const ex = () => U.uEx.value; // heights are drawn 2.5 times too high from far away and true to scale close to the ground
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// the ground as it is drawn: near an open scene the land is levelled to the height of the place (uFlat), so the scene stands on it
const flat = { x: 0, z: 0, h: 0, on: 0, own: null }, lift = { now: 0, want: 0, t: 0 };
function groundH(lon, lat) { const h = hAt(lon, lat); if (flat.on <= 0) return h; const d = Math.hypot(toX(lon) - flat.x, toZ(lat) - flat.z); return lerp(h, flat.h, flat.on * (1 - smooth((d - U.uFlatR.value.x) / (U.uFlatR.value.y - U.uFlatR.value.x)))); }
// a view: far ones name a place on the map (lon, lat, distance in km); close ones (near) are given in metres from the place of the open scene
for (const m of MEMORIES) if (FILM_SOURCES[m.id]) m.sources = (m.sources || []).concat(FILM_SOURCES[m.id]); // film edition: the records behind the film's own sentences and scenes, after those of the shared story
// film edition: every close view of the film into a scene ({ scene: [{ x, z, dist (m), pitch, head }] }), so that the scene plants no tree between the eye and what it looks at
const SIGHT9 = {}; for (const m of MEMORIES) if (m.scene || m.sceneBy) m.steps.forEach((st, i) => { if (!st.cam || !st.cam.near) return; const k = m.sceneBy && m.sceneBy[i] ? m.sceneBy[i][0] : m.scene0 ? m.scene0[0] : m.scene; (SIGHT9[k] = SIGHT9[k] || []).push({ x: st.cam.near[0], z: st.cam.near[1], dist: st.cam.dist * 1000, pitch: st.cam.pitch, head: st.cam.head }); });
const kit9 = (key) => { const K = createKit(); K.sight = SIGHT9[key] || []; K.key9 = key; /* (27.12.2026) a maker that serves two scenes reads which one it is making (the hill of Amathus about 700 BC and about AD 150) */ return K; };
const turn9 = (c9, dx, dz) => { const th = c9.K.group.rotation.y, cs = Math.cos(th), sn = Math.sin(th); return [dx * cs + dz * sn, -dx * sn + dz * cs]; }; // film edition: a scene may lie turned against north (the grid of Enkomi): places inside it are turned with it
const view = (c) => (c.near && closeup ? { x: toX(closeup.lon) + turn9(closeup, c.near[0], c.near[1])[0] / 1000, z: toZ(closeup.lat) + turn9(closeup, c.near[0], c.near[1])[1] / 1000, dist: c.dist, pitch: c.pitch, head: c.head, look: (Array.isArray(c.look) ? (closeup.S.yAt ? closeup.S.yAt(c.near[0], c.near[1]) : 0) + c.look[0] : c.look || 0) / 1000 }
  : { x: toX(c.lon), z: toZ(c.lat), dist: c.dist, pitch: c.pitch, head: c.head, look: 0 });
function flyTo(v, dur) {
  const a = { ...cam }, travel = Math.hypot(v.x - a.x, v.z - a.z), zoom = Math.abs(Math.log(v.dist / a.dist)), dive = zoom > 2.5;
  let dh = ((v.head - a.head) % 360 + 540) % 360 - 180;
  const d = dur != null ? dur : clamp(2.4 + travel / 85 + Math.min(zoom, 2.2) * 1.9 + Math.max(0, zoom - 2.2) * .9 + Math.abs(dh) / 30, 2.4, dive ? 12 : 10);
  if (travel < Math.min(.5, a.dist * .02) && zoom < .02 && Math.abs(dh) < .5 && Math.abs(v.pitch - a.pitch) < .5) { flight = null; return 0; }
  const hop = dive ? 0 : Math.max(0, travel * 1.25 - Math.max(a.dist, v.dist)); // a far place: rise a little on the way, never dive and climb again
  flight = { a, b: { ...v, head: a.head + dh }, t: 0, d, hop, dive, travel }; free = false; return d;
}
/* (27.12.2026) AN UPRIGHT PHONE. Every view of the film is composed for a wide window; an upright one showed only a narrow strip of its middle, and what the sentence tells lay outside it (test pictures at 390 by 844: Theseus, Orpheus and the first wine drinkers
   were not to be seen). The camera stays where it is (moved back it would stand behind walls or roofs) and opens its eye instead, until the middle half of the wide picture fits the width. narrow9 = by how much (1: a wide window, nothing changes) */
const narrow9 = () => { const a = innerWidth / innerHeight; return a >= 1.6 ? 1 : Math.max(1, lerp(.52, .727, clamp((a - .46) / 1.14, 0, 1)) * 2.2 / a); };
function stepCamera(dt) {
  if (look && look.on) look.step(realDt); { const lk = look && look.on ? 0 : 1, kk = Math.min(1, realDt * 4); cardD += (lk - cardD) * kk; cardL += (lk - cardL) * kk; }
  if (flight) {
    flight.t = Math.min(1, flight.t + dt / flight.d); const t = flight.t, k = ease(t), { a, b } = flight; let kp = k, dist;
    if (flight.dive) {
      // down to a place, or up and away from one: the whole flight is used, at an even pace (the height changes by the same factor each second).
      // The ground is covered while the camera is high, and the camera stays high enough for the place it goes to, or leaves, to be in the
      // picture: nothing whips past close to the ground, and the screen is never an empty piece of land
      // (going down the camera first sets off towards the place and then descends; going up it is at its full height four fifths of the way)
      const down = b.dist < a.dist, curve = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), down ? smooth((t - .1) / .9) : smooth(t / .8)));
      kp = down ? smooth(t / .55) : smooth((t - .45) / .55);
      const keep = down ? 1.6 * flight.travel * (1 - kp) * smooth(t / .15) : Math.min(1.6 * flight.travel * kp, .7 * b.dist);
      dist = Math.pow(curve ** 8 + keep ** 8, 1 / 8);
    } else dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)) + flight.hop * Math.sin(Math.PI * k);
    cam.x = lerp(a.x, b.x, kp); cam.z = lerp(a.z, b.z, kp); cam.pitch = lerp(a.pitch, b.pitch, k); cam.head = lerp(a.head, b.head, k); cam.look = lerp(a.look || 0, b.look || 0, k);
    cam.dist = dist;
    if (flight.t >= 1) { cam.dist = b.dist; flight = null; }
  }
  if (flight) { drift.t = 0; drift.a = 0; drift.k = 0; }
  else if (cine && cine.on && playing && !free && !cine.head && drift.a < 16) { // film edition: the picture is never quite still: a slow turn and a slow approach, the same way for a whole memory
    drift.t += realDt; const v = smooth(drift.t / 2.5) * realDt, sg = mi % 2 ? -1 : 1;
    cam.head += sg * .42 * v; drift.a += .42 * v; if (drift.k < .13) { cam.dist *= Math.exp(-.0045 * v); drift.k += .0045 * v; }
  }
  U.uEx.value = 1 + (EX - 1) * smooth((cam.dist - 2.5) / 22);
  // the levelled ground belongs to the place the camera is at: it changes hands only where it does not show (camera high) or once the camera has stopped
  const fo = 1 - smooth((cam.dist - 6) / 8);
  if (closeup && flat.own !== closeup && (fo <= 0 || !flat.own || !flight)) { flat.x = closeup.fx; flat.z = closeup.fz; flat.h = closeup.h; flat.own = closeup; const lv9 = closeup.S && closeup.S.level; U.uFlatR.value.set(lv9 ? lv9[0] : .7, lv9 ? lv9[1] : 2.4); }
  if (!closeup && flat.own && fo <= 0) flat.own = null;
  flat.on = flat.own ? fo : Math.max(0, flat.on - .05); U.uFlat.value.set(flat.x, flat.z, flat.h, flat.on); U.uNear.value = 1 - smooth((cam.dist - 1.5) / 5);
  // a ring of light on the ground round that place, always the same size in the picture: between the map (above 10 km) and the place itself
  // (below 350 m) the picture would otherwise be bare ground, and the ring says where the place is
  U.uRing.value.set(flat.x, flat.z, cam.dist * .11, flat.own ? smooth((cam.dist - .95) / .5) * (1 - smooth((cam.dist - 5) / 5)) * (!flight && mi >= 0 && MEMORIES[mi].steps[si] && MEMORIES[mi].steps[si].cam.near ? 0 : 1) : 0); /* film edition: the ring marks the place only from above a kilometre: nearer, where whole towns are now drawn, it lay as a blue circle across the houses */
  const lon = cam.x / META.kmPerDegLon + META.lon0, lat = -cam.z / META.kmPerDegLat + META.lat0;
  const ty = Math.max(groundH(lon, lat), seaNow) * ex() * .001 + (cam.look || 0), p = cam.pitch * Math.PI / 180, hd = cam.head * Math.PI / 180;
  const cin9 = !!(cine && cine.on), fwd = new THREE.Vector3(Math.sin(hd), 0, -Math.cos(hd)), drop = cardOpen ? cam.dist * (cin9 ? .04 : .075) * cardD : 0; // the card covers the lower part: look a little "below" the place
  const tx = cam.x - fwd.x * drop, tz = cam.z - fwd.z * drop; look9.set(tx, ty, tz);
  camera.position.set(tx - fwd.x * cam.dist * Math.cos(p), ty + cam.dist * Math.sin(p), tz - fwd.z * cam.dist * Math.cos(p));
  camera.lookAt(tx, ty - (cardOpen && !cin9 ? cam.dist * .14 * (1 - smooth(cam.pitch / 34)) * cardL : 0), tz); // in a low, level view the card would cover the subject: look a little lower, so it sits higher in the picture
  camera.near = Math.min(Math.max(.0004, cam.dist * .02), Math.max(.00008, cam.dist * .3)); /* film edition: things as small as a sign on a spit are looked at from half a metre */ camera.far = cam.dist < 6 ? 420 : cam.dist * 6 + 2500;
  // on a phone the card covers the lower half of the window: the picture is moved up, so the middle of the view comes to lie three quarters
  // of the way down the part left free (not half way: many views are already aimed below their place, to clear the card of a wide screen)
  const op9 = narrow9(); camera.fov = op9 === 1 ? 35 : 2 * Math.atan(Math.tan(17.5 * Math.PI / 180) * op9) * 180 / Math.PI;
  if (innerWidth <= 560 || (cin9 && innerWidth < innerHeight * 1.2)) { /* the film has no card: the subject, which the views put a little above the middle of a wide picture (.1776 of its half height), comes into the middle of the window that the text leaves free */
    if ((lift.t -= dt) <= 0) { lift.t = .3; if (cin9) { const q = cine.free; lift.want = innerHeight / 2 - (q[0] + q[1]) / 2 - .1776 / op9 * innerHeight / 2; } else { const r = $('card').getBoundingClientRect(); lift.want = Math.max(0, innerHeight / 2 - (95 + .75 * (Math.min(r.top || innerHeight, innerHeight) - 95))); } }
    lift.now += (lift.want - lift.now) * Math.min(1, dt * 3); camera.setViewOffset(innerWidth, innerHeight, 0, Math.round(lift.now), innerWidth, innerHeight);
  } else if (lift.now) { lift.now = 0; camera.clearViewOffset(); }
  camera.updateProjectionMatrix();
  U.uCamP.value.copy(camera.position); { const n9 = U.uNear.value; U.uFog.value.set(lerp(cam.dist * 1.15 + 40, cam.dist * 1.2 + 2.6, n9), lerp(cam.dist * 2.7 + 160, cam.dist * 1.7 + 8, n9)); } /* film edition: haze over the far country in the close views */
}
function bindPointer() {
  const el = renderer.domElement, pts = new Map(); let pinch = 0;
  const userMove = () => { flight = null; free = true; };
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button }); pinch = 0; });
  el.addEventListener('pointerup', (e) => { pts.delete(e.pointerId); pinch = 0; }); el.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); pinch = 0; });
  el.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) { userMove(); cam.dist = clamp(cam.dist * pinch / d, closeup ? .02 : 25, 1100); } pinch = d; return; }
    if (look && look.on) { look.drag(p, dx, dy, e); return; } if (look && look.may()) { p.m = (p.m || 0) + Math.abs(dx) + Math.abs(dy); if (p.m > 5) { if (cine && cine.on) { cardD = .53; cardL = 0; } look.enter(true); } return; } // whoever takes hold of a place looks around in it
    userMove();
    if (p.b === 2 || e.shiftKey) { const s = cam.dist / innerHeight * .75, hd = cam.head * Math.PI / 180; cam.x -= (dx * Math.cos(hd) - dy * Math.sin(hd)) * s; cam.z -= (dx * Math.sin(hd) + dy * Math.cos(hd)) * s; cam.x = clamp(cam.x, -420, 290); cam.z = clamp(cam.z, -200, 140); }
    else { cam.head -= dx * .25; cam.pitch = clamp(cam.pitch + dy * .2, closeup && cam.dist < 1 ? 4 : 18, 88); }
  });
  el.addEventListener('dblclick', (e) => { if (look && (look.on || look.may())) { if (!look.on) look.enter(true); look.dbl(e); } });
  el.addEventListener('wheel', (e) => { e.preventDefault(); if (look && (look.on || look.may())) { if (!look.on) { if (cine && cine.on) { cardD = .53; cardL = 0; } look.enter(true); } look.wheel(e); return; } userMove(); cam.dist = clamp(cam.dist * Math.exp(e.deltaY * .0012), closeup ? .02 : 25, 1100); }, { passive: false });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

// ---- names and notes over the island -------------------------------------------------------------------------------------------
const labels = []; const V = new THREE.Vector3();
function addLabel(lon, lat, text, cls, group, onclick) {
  const el = document.createElement('div'); el.className = 'lb ' + (cls || '') + ' off'; el.textContent = text; $('labels').appendChild(el);
  const L = { el, lon, lat, x: toX(lon), z: toZ(lat), group, w: 0, h: 0, pr: cls === 'pin' ? 0 : cls === 'arrow' ? 1 : cls === 'note' ? 2 : 3, dead: false, lift: 0 };
  if (onclick) el.onclick = onclick;
  labels.push(L); if (!fresh9.length) requestAnimationFrame(() => { for (const q of fresh9) { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; } for (const q of fresh9) q.el.classList.remove('off'); fresh9.length = 0; }); fresh9.push(L); return L; // film edition: all new labels are measured first and shown then: one by one, each made the browser lay out the page again
}
const fresh9 = [];
function dropLabels(group) { for (const L of labels) if (L.group === group && !L.dead) { L.dead = true; L.el.classList.add('off'); setTimeout(() => L.el.remove(), 600); } for (let i = labels.length - 1; i >= 0; i--) if (labels[i].dead) labels.splice(i, 1); }
function placeLabels() {
  const W = innerWidth, H = innerHeight, used = [];
  if (mini.box && mini.box.width) used.push({ x: mini.box.left, y: mini.box.top, w: mini.box.width, h: mini.box.height }); // film edition: labels keep clear of the small map (measured with the map, five times a second: asked in every picture, the browser laid out the page each time)
  const ord9 = (L) => (L.place ? .5 : L.pr); /* the names of places first: the label of an arrow gives way */
  for (const L of labels.slice().sort((a, b) => ord9(a) - ord9(b))) { L.shown = false;
    // a label of the map hangs over its place; a label of a close-up scene (L.world, in km) hangs at a point of the scene and shows only from close by
    if (L.world) V.copy(L.world); else V.set(L.x, Math.max(groundH(L.lon, L.lat), seaNow) * ex() * .001 + L.lift, L.z);
    V.project(camera);
    let x = (V.x * .5 + .5) * W, y = (-V.y * .5 + .5) * H; const out = V.z > 1 || x < -40 || x > W + 40 || y < (cine && cine.on ? cine.bar + 4 : 0) || y > cardTop - 26;
    if (out || (look && look.on && (look.sites ? L.group !== 'look' : false)) || L.hide || (L.world && !L.at[3]) || (L.world && /football pitch/.test(L.at[3])) || /* film edition: no football pitch in the pictures (owner: "why football fields everywhere"); with its label hidden the pitch itself stays out too */ (!L.world && closeup && cam.dist < 1.2) || (L.place && closeup && closeup.form >= 1 && closeup.lab9 && closeup.lab9.length && cam.dist < 2.6) || /* a town seen from close carries the labels of its picture, not its name a second time */ (L.world && closeup && closeup.lab9 && !closeup.lab9.includes(L.i9)) || (L.world ? cam.dist > (L.at && L.at[5] ? L.at[5] / 1000 : .25) || !closeup || closeup.form < 1 || !(closeup.showLabels || (closeup.S.closedLabels && L.at && L.at[1] >= 0)) : cam.dist < (L.place && closeup && L.lon === closeup.lon && L.lat === closeup.lat ? 1 : 3) && L.pr >= 3)) { L.el.style.visibility = 'hidden'; continue; } // the name of the place the camera comes down to stays until the place itself can be seen
    x = Math.round(x - L.w / 2); if (L.world) x = clamp(x, 8, Math.max(8, W - L.w - 8)); /* film edition: a label of a scene is never cut by the edge of the picture */ else if (L.w && (x < 6 || x + L.w > W - 6)) { L.el.style.visibility = 'hidden'; continue; } /* nor is a name of the map: it stays out until it fits whole */ y = Math.round(y + (L.pr === 1 ? -L.h - 13 : L.pr === 4 ? -L.h / 2 : 9)); const y9 = y;
    if (L.pr < 4) for (let tries = 0; tries < 5; tries++) { const hit = used.find((r) => x < r.x + r.w + 4 && x + L.w + 4 > r.x && y < r.y + r.h + 2 && y + L.h + 2 > r.y); if (!hit) break; y = hit.y + hit.h + 3; }
    if ((!L.world && L.pr < 4 && (x < 5 || x + L.w > W - 5)) || y + L.h > cardTop - 30 || (y - y9 > 34 && (L.place || L.pr === 0 || L.pr === 3))) { L.el.style.visibility = 'hidden'; continue; } /* half a label, a label under the words, a name pushed away from its place: rather none */
    if (look && look.on && look.hits(x, y, L.w, L.h)) { L.el.style.visibility = 'hidden'; continue; }
    L.shown = true;
    used.push({ x, y, w: L.w, h: L.h }); L.el.style.visibility = ''; L.el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
}

// ---- arrows: from where something came -----------------------------------------------------------------------------------------
const arrows = [];
const ARROW_MAT = () => new THREE.ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uGrow: { value: 0 }, uFade: { value: 1 }, uLen: { value: 1 } },
  vertexShader: 'attribute float aU; varying float vU; varying vec2 vS; void main(){ vU = aU; vS = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float uTime, uGrow, uFade, uLen; varying float vU; varying vec2 vS; void main(){ if (vU > uGrow) discard; float e = 1. - smoothstep(.55, 1., abs(vS.x)); float d = .62 + .38 * step(.5, fract(vU * uLen / 9. - uTime * .35)); gl_FragColor = vec4(.10, .46, .64, e * d * uFade * .88); }',
});
function addArrow(a, group) {
  const A = new THREE.Vector2(toX(a.from[0]), toZ(a.from[1])), B = new THREE.Vector2(toX(a.to[0]), toZ(a.to[1])), len = A.distanceTo(B), dir = B.clone().sub(A).normalize(), nrm = new THREE.Vector2(-dir.y, dir.x);
  const C = A.clone().add(B).multiplyScalar(.5).add(nrm.clone().multiplyScalar(len * (a.bend || 0))), N = 56, w = clamp(len * .018, Math.min(1.6, len * .06), 5), /* film edition: a short arrow (Enkomi to Salamis, 3.5 km) is slim, not 3 km wide */ pos = [], uv = [], aU = [], idx = [];
  const at = (t) => new THREE.Vector2((1 - t) * (1 - t) * A.x + 2 * t * (1 - t) * C.x + t * t * B.x, (1 - t) * (1 - t) * A.y + 2 * t * (1 - t) * C.y + t * t * B.y);
  const yAt = (p) => Math.max(hAt(p.x / META.kmPerDegLon + META.lon0, -p.y / META.kmPerDegLat + META.lat0), seaTarget) * EX * .001 + .5;
  const headT = 1 - Math.min(.3, w * 3.4 / len); let top9 = 0; for (let i = 0; i <= 40; i++) top9 = Math.max(top9, yAt(at(i / 40))); const y09 = yAt(at(0)), y19 = yAt(at(1)), flat9 = (t) => { const b = y09 + (y19 - y09) * t; return b + (top9 + .35 - b) * Math.min(1, Math.sin(Math.PI * Math.max(.0, Math.min(1, t))) * 2.2); }; /* it followed every hill and came out in pieces */
  for (let i = 0; i <= N; i++) {
    const t = i / N * headT, p = at(t), q = at(Math.min(1, t + .01)), d = q.sub(p).normalize(), s = new THREE.Vector2(-d.y, d.x), y = flat9(t);
    pos.push(p.x + s.x * w, y, p.y + s.y * w, p.x - s.x * w, y, p.y - s.y * w); uv.push(1, t, -1, t); aU.push(t, t);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const p = at(headT), d = at(1).sub(p).normalize(), s = new THREE.Vector2(-d.y, d.x), k = pos.length / 3, y = flat9(headT);
  pos.push(p.x + s.x * w * 2.5, y, p.y + s.y * w * 2.5, p.x - s.x * w * 2.5, y, p.y - s.y * w * 2.5, B.x, y, B.y); uv.push(.4, headT, -.4, headT, 0, 1); aU.push(headT, headT, 1); idx.push(k, k + 1, k + 2);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('aU', new THREE.Float32BufferAttribute(aU, 1)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, ARROW_MAT()); mesh.material.uniforms.uLen.value = len; mesh.renderOrder = 6; mesh.frustumCulled = false; scene.add(mesh);
  const mid = at(.5), lab = a.label ? addLabel(mid.x / META.kmPerDegLon + META.lon0, -mid.y / META.kmPerDegLat + META.lat0, a.label, 'arrow', group) : null;
  arrows.push({ mesh, group, grow: 0, out: false, lab });
}
function dropArrows(group) { for (const a of arrows) if (a.group === group) a.out = true; }
function stepArrows(dt) {
  for (let i = arrows.length - 1; i >= 0; i--) {
    const a = arrows[i], u = a.mesh.material.uniforms; if (!flight || flight.t > .72 || a.grow > 0) a.grow = Math.min(1, a.grow + dt / 2.2); u.uGrow.value = ease(a.grow); // film edition: an arrow is drawn once the camera is nearly there: seen from a camera still low over a place, its head was a blue wedge across the picture
    if (a.out) { u.uFade.value -= dt / .7; if (u.uFade.value <= 0) { scene.remove(a.mesh); a.mesh.geometry.dispose(); a.mesh.material.dispose(); arrows.splice(i, 1); } }
  }
}

// ---- patches of unlocked memory ------------------------------------------------------------------------------------------------
const patches = []; let seen = new Set(); try { seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch (e) { /* private window: nothing is kept */ }
function buildPatches() {
  MEMORIES.forEach((m, mi) => (m.places || []).forEach((p, pi) => {
    let P = patches.find((q) => Math.abs(q.lon - p.lon) < .02 && Math.abs(q.lat - p.lat) < .02);
    if (!P) { P = { lon: p.lon, lat: p.lat, x: toX(p.lon), z: toZ(p.lat), r: p.r, w: 0, target: 0, wait: 0, mems: [] }; patches.push(P); }
    P.r = Math.max(P.r, p.r); P.mems.push({ mi, pi, name: p.name }); p.patch = P;
  }));
  buildMask();
  for (const P of patches) { const first = Math.min(...P.mems.map((k) => k.mi)), L = addLabel(P.lon, P.lat, '', 'lock', 'lock', () => go(first, 0)); L.lock = P; L.hide = true; L.pr = 4; L.el.title = 'A locked memory'; }
}
// The unlocked blocks are kept as a small picture, one dot per block of 0.7 km. The fragment program reads one dot of it, where it used to go
// through every patch for every dot of the screen. A dot is worked out again only while a patch that reaches it opens or closes.
const CSK = .7, mask = { x0: 0, z0: 0, w: 1, h: 1, data: null, tex: null }, fr = Math.fround, fract = (v) => v - Math.floor(v);
function cellHash(ix, iz) { // hash() of the fragment program, in the same single-precision steps
  let a = fr(fract(fr(ix * fr(123.34)))), b = fr(fract(fr(iz * fr(456.21))));
  const d = fr(fr(a * fr(a + fr(45.32))) + fr(b * fr(b + fr(45.32)))); a = fr(a + d); b = fr(b + d); return fract(fr(a * b));
}
function buildMask() {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; // a patch reaches 1.18 times its radius (the ragged edge)
  for (const P of patches) { const R = P.r * 1.2 + CSK; x0 = Math.min(x0, P.x - R); x1 = Math.max(x1, P.x + R); z0 = Math.min(z0, P.z - R); z1 = Math.max(z1, P.z + R); }
  mask.x0 = Math.floor(x0 / CSK) - 1; mask.z0 = Math.floor(z0 / CSK) - 1; mask.w = Math.floor(x1 / CSK) + 2 - mask.x0; mask.h = Math.floor(z1 / CSK) + 2 - mask.z0;
  mask.data = new Uint8Array(mask.w * mask.h);
  mask.tex = new THREE.DataTexture(mask.data, mask.w, mask.h, THREE.RedFormat, THREE.UnsignedByteType); mask.tex.magFilter = mask.tex.minFilter = THREE.NearestFilter; mask.tex.needsUpdate = true;
  U.uMask.value = mask.tex; U.uMaskBox.value.set(mask.x0, mask.z0, 1 / mask.w, 1 / mask.h);
  for (const P of patches) { P.drawn = 0; P.near = patches.filter((q) => Math.abs(q.x - P.x) < (q.r + P.r) * 1.2 + CSK && Math.abs(q.z - P.z) < (q.r + P.r) * 1.2 + CSK); } // P itself is among them
}
function paintPatch(P) { // the blocks this patch can reach: each gets the strongest of the patches that reach it
  const R0 = P.r * 1.2 + CSK, act = P.near.filter((q) => q.w > .001);
  const i0 = Math.max(0, Math.floor((P.x - R0) / CSK) - mask.x0), i1 = Math.min(mask.w - 1, Math.floor((P.x + R0) / CSK) - mask.x0);
  const j0 = Math.max(0, Math.floor((P.z - R0) / CSK) - mask.z0), j1 = Math.min(mask.h - 1, Math.floor((P.z + R0) / CSK) - mask.z0);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const ix = i + mask.x0, iz = j + mask.z0, cx = (ix + .5) * CSK, cz = (iz + .5) * CSK, hc = cellHash(ix, iz); let m = 0;
    for (const q of act) {
      const R = q.r * (.3 + .7 * q.w), d = Math.hypot(cx - q.x, cz - q.z) + (hc - .5) * R * .36; if (d >= R) continue;
      const v = (1 - smooth((d - R * .72) / (R * .28))) * smooth((q.w - hc * .55) / .3); if (v > m) m = v;
    }
    mask.data[j * mask.w + i] = Math.round(m * 255);
  }
  P.drawn = P.w;
}
function setPatchTargets(cur, upto) {
  let order = 0;
  for (const P of patches) {
    let on = false, mine = null; for (const k of P.mems) { if (k.mi < cur && seen.has(MEMORIES[k.mi].id)) on = true; if (k.mi === cur) mine = k; }
    if (mine) { const show = upto == null || mine.pi < upto; if (show && !on && P.target < 1) { P.w = 0; P.wait = .15 + order++ * .5; } on = on || show; } // a patch of this memory opens now, one after the other
    P.target = on ? 1 : 0;
  }
}
let scanFrom = null, scanT = -1;
function stepPatches(dt) {
  patches.forEach((P, i) => {
    if (P.wait > 0) { P.wait -= dt; if (P.wait <= 0 && P.target > P.w) { scanFrom = P; scanT = 0; } }
    else P.w = P.target > P.w ? Math.min(P.target, P.w + dt / 2.6) : Math.max(P.target, P.w - dt / 1.2);
  });
  let dirty = false; for (const P of patches) if (P.w !== P.drawn && (Math.abs(P.w - P.drawn) > .003 || P.w === P.target)) { paintPatch(P); dirty = true; }
  if (dirty) mask.tex.needsUpdate = true;
  if (scanT >= 0 && scanFrom) { scanT += dt; const k = scanT / 2.4; U.uScan.value.set(scanFrom.x, scanFrom.z, scanFrom.r * 2.4 * k, Math.max(0, 1 - k)); if (k >= 1) { scanT = -1; scanFrom = null; U.uScan.value.w = 0; } }
}

// ---- the sign above a place (a symbol, not to scale) ---------------------------------------------------------------------------
const glyphs = [];
function setGlyph(m) {
  const cur = glyphs.find((g) => !g.out); if (cur && cur.id === (m && m.id)) return;
  if (cur) cur.out = true;
  if (!m || !m.glyph || !(m.places || m.glyphAt)) return;
  const p = m.glyphAt || m.places[0], g = buildGlyph(m.glyph, THREE, { LineSegments2, LineSegmentsGeometry, LineMaterial }); g.id = m.id; g.lon = p.lon; g.lat = p.lat; g.t = -1.6; g.out = false; g.fade = 0; g.root.position.set(toX(p.lon), 0, toZ(p.lat)); g.update(0, 0); scene.add(g.root); glyphs.push(g);
}
function stepGlyphs(dt) {
  for (let i = glyphs.length - 1; i >= 0; i--) {
    // the sign forms once the camera is close; from far away it would cover its own patch
    const g = glyphs[i], near = 1 - clamp((cam.dist - 470) / 70, 0, 1); /* film edition (owner, 23.12.2026): the sign floats over its place during the opening sentence of a memory. It used to show only nearer than 140 km, and the opening views stand at 170 to 260 km: it was seen for a moment on the way down and gone again */
    if (near > .5) g.t += dt; g.sh = g.sh == null ? 1 : g.sh; g.sh += ((shoresStep ? 0 : 1) - g.sh) * (1 - Math.exp(-dt / .5));
    if (g.out) g.fade += dt / .8;
    if (g.fade >= 1) { scene.remove(g.root); g.dispose(); glyphs.splice(i, 1); continue; }
    g.root.scale.setScalar(clamp(cam.dist * .13, 3, 44)); g.root.position.y = Math.max(groundH(g.lon, g.lat), seaNow) * ex() * .001;
    g.spin.rotation.y = -cam.head * Math.PI / 180 + Math.sin(g.t * .45) * .55; g.setRes(innerWidth, innerHeight); // the sign keeps its face towards the viewer and sways a little, so it is never seen edge-on
    { const st9 = MEMORIES[mi] && MEMORIES[mi].steps[si]; g.hid = clamp((g.hid || 0) + dt / .8 * (st9 && st9.noGlyph ? 1 : -1), 0, 1); } /* film edition: a sentence can ask for the sign to go (step.noGlyph) */
    g.update(clamp(g.t / 2.6, 0, 1), (1 - g.fade) * (1 - g.hid) * g.sh * near * near * (3 - 2 * near) * smooth((cam.dist - 4) / 10)); // close to the ground the sign gives way to the scene itself
  }
}

const LAND0 = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat, THREE.UnsignedByteType); LAND0.needsUpdate = true; U.uLand.value = LAND0;
const SUN_DIR = new THREE.Vector3(-.6, .6, .52).normalize(), sunFit = { x: 0, z: 0, r: .075, own: null }; let SUN = null;
// ---- a close-up scene: the place itself at true size, with people (before-scenes.js, before-kit.js) ------------------------------
// It belongs to one memory. Seen from far away it does not exist; when the camera comes down to the place the land is levelled there,
// the scene forms out of white from the ground up, then its people appear. Where a scene asks for it, a rectangle of ground is opened.
// FILM EDITION (24.12.2026, owner: the film stops for a moment at every change of scene). What stopped it (measured): making a town in one go (0.2 to 1 s), waiting for the drawing
// programs of the new scene, which were thrown away with the old one and made again each time (0.3 to 2 s), unpacking the same photographs for every scene (0.2 to 0.5 s), and drawing
// hundreds of new things for the first time in one picture. Now a scene is made ready in small pieces, a few thousandths of a second in each picture of the sentences before:
// its things, the outline of land and sea, its drawing programs (worked out beside the film), its photographs, and a first drawing of a few things at a time, too small to be seen.
// Programs and photographs, once made, are kept for all later scenes.
let ready9 = null, warm9 = null, late9 = null, work9 = 0, near9 = null, idle9 = null, spare9 = null; // the scene that comes next; the open scene; the memory whose scene is still being made while its title stands; the time spent on all this in one picture (ms)
const look9 = new THREE.Vector3(), cost9 = { draw: 6 }; // where the camera looks (km); how long a picture takes to draw (ms, a slow average)
function keep9() { const P = renderer.info.programs; if (P.length !== keep9.n) { for (const p of P) if (!p.kept9) { p.kept9 = 1; p.usedTimes++; } keep9.n = P.length; } } // three.js throws a program away with the last thing that uses it: counted once more, it stays
const here9 = (t) => !!t.image && t.image.complete !== false && !!(t.image.width || t.image.data);
let shot9 = 0; function photo9(wait = 90) { const n = performance.now(); if (n - shot9 < wait) return; for (const t of PHOTOS9) if (!t.done9 && here9(t)) { t.done9 = 1; shot9 = n; renderer.initTexture(t); return; } } // one photograph at a time, ten in a second
// one thing's program, and the program that draws its shadow
const waits9 = new Set(), shades9 = new Map(), dark9 = new THREE.WebGLRenderTarget(1, 1), SHADE9 = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };
function program9(o) { const n = renderer.info.programs.length; renderer.compile(o, camera, scene); keep9(); for (const m of [].concat(o.material)) { const P = renderer.properties.get(m).programs; if (P) for (const p of P.values()) waits9.add(p); } return renderer.info.programs.length > n; }
// (three.js draws all shadows with one material and looks its program up again whenever a single thing follows a group of things or a figure: a tenth of the work of a picture. Here each kind has its own)
function shade9(o) {
  const m = [].concat(o.material)[0]; if (!o.castShadow || !m) return false; const cut = m.alphaTest > 0 && !!m.map, k = [o.isInstancedMesh ? (o.instanceColor ? 2 : 1) : 0, o.isSkinnedMesh ? 1 : 0, cut ? 1 : 0].join(); let q = shades9.get(k);
  if (q) { if (!cut) o.customDepthMaterial = q.d; waits9.add(q.p); return false; }
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), was = o.material; d.side = m.shadowSide != null ? m.shadowSide : SHADE9[m.side]; if (cut) { d.alphaTest = m.alphaTest; d.map = m.map; }
  o.material = d; renderer.setRenderTarget(dark9); const made = program9(o); renderer.setRenderTarget(null); q = { d, p: renderer.properties.get(d).currentProgram }; shades9.set(k, q); o.material = was; if (cut) { d.map = null; d.dispose(); } else o.customDepthMaterial = d; return made;
}
// the outline of land and sea round a scene, as a small picture (the text stood in openScene; it can stop in the middle now)
function shore9(q) { const S = q.S, K = q.K, closeup = { fx: 0, fz: 0 };
  if (S.land) { // the line between land and water runs where the ground of the scene comes out of the water. A coarse picture first; then, near the line, every dot is measured at 16 points (as yes or no for each dot the shore came out in steps, and a few metres off the beach)
    const R9 = S.landR || 320, N9 = R9 > 600 ? 512 : 256, c9 = N9 / 2, px = 2 * R9 / N9, at = (i) => (i + .5) * px - R9, th = K.group.rotation.y, cs = Math.cos(th), sn = Math.sin(th), turn = (f) => (f && th ? (x, z) => f(x * cs - z * sn, x * sn + z * cs) : f), L = turn(S.land), Y = turn(S.yAt), /* a town that lies turned against north has its shore turned with it (the river of Enkomi ran partly under the ground) */ co = new Uint8Array(c9 * c9), nr = new Uint8Array(c9 * c9), w = Math.max(1, Math.ceil(13 / (px * 2)));
    const dry = (x, z) => L(x, z) && !(Y && Y(x, z) < -.22 && (!L(x + 13, z) || !L(x - 13, z) || !L(x, z + 13) || !L(x, z - 13) || !L(x + 9, z + 9) || !L(x - 9, z - 9) || !L(x + 9, z - 9) || !L(x - 9, z + 9)));
    for (let j = 0; j < c9; j++) for (let i = 0; i < c9; i++) co[j * c9 + i] = L(at(i * 2 + .5), at(j * 2 + .5)) ? 255 : 0;
    for (let j = 0; j < c9; j++) for (let i = 0; i < c9; i++) { const k = j * c9 + i; if ((i + 1 < c9 && co[k + 1] !== co[k]) || (j + 1 < c9 && co[k + c9] !== co[k])) for (let v = -w; v <= w + 1; v++) for (let u = -w; u <= w + 1; u++) { const x = i + u, y = j + v; if (x >= 0 && y >= 0 && x < c9 && y < c9) nr[y * c9 + x] = 1; } }
    let d9 = new Uint8Array(N9 * N9); for (let j = 0; j < N9; j++) for (let i = 0; i < N9; i++) { const k = (j >> 1) * c9 + (i >> 1); if (!nr[k]) { d9[j * N9 + i] = co[k]; continue; } const x = at(i), z = at(j); let n = 0; for (let v = -1.5; v < 2; v++) for (let u = -1.5; u < 2; u++) if (dry(x + u * px / 4, z + v * px / 4)) n++; d9[j * N9 + i] = Math.round(n * 255 / 16); }
    { const e9 = new Uint8Array(N9 * N9); for (let j = 0; j < N9; j++) for (let i = 0; i < N9; i++) { if (!nr[(j >> 1) * c9 + (i >> 1)]) { e9[j * N9 + i] = d9[j * N9 + i]; continue; } let a9 = 0, n9 = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const x9 = i + u, y9 = j + v; if (x9 >= 0 && y9 >= 0 && x9 < N9 && y9 < N9) { a9 += d9[y9 * N9 + x9]; n9++; } } e9[j * N9 + i] = a9 / n9; } d9 = e9; }
    const t9 = new THREE.DataTexture(d9, N9, N9, THREE.RedFormat, THREE.UnsignedByteType); t9.magFilter = t9.minFilter = THREE.LinearFilter; t9.needsUpdate = true; closeup.landTex = t9; closeup.landK = px / .33; closeup.landBox = [closeup.fx - R9 / 1000, closeup.fz - R9 / 1000, 500 / R9, 500 / R9]; }
  const { fx, fz, ...o } = closeup; return o;
}
add9({ shore9 }, (text) => eval(text));
function sheet9(K, S) { const closeup = {};
  { // film edition: the ground of the place takes the shadows of what stands on it (the land itself is drawn by its own program and cannot): a sheet that shows nothing but shadow, and not over opened ground
    const sm = new THREE.ShadowMaterial({ opacity: 0, transparent: true, depthWrite: false, depthTest: false }); // (no depth test: it lies on the land by definition; everything of the scene is drawn after it and covers it)
    sm.onBeforeCompile = (sh) => { sh.uniforms.uCut = U.uCut; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp9;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp9 = (modelMatrix * vec4(position, 1.0)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp9; uniform vec4 uCut;').replace('void main() {', 'void main() {\n if (vWp9.x > uCut.x && vWp9.x < uCut.z && vWp9.z > uCut.y && vWp9.z < uCut.w) discard;'); };
    const g9 = new THREE.Mesh(new THREE.CircleGeometry(S.shadowR || 74, 64), sm); g9.rotation.x = -Math.PI / 2; g9.position.y = .022; g9.receiveShadow = true; g9.userData.noShadow = 1; g9.renderOrder = -10; K.group.add(g9); closeup.shG = g9;
  }
  return closeup.shG;
}
// A thing seen from both sides is drawn by three.js in two goes, first its back, then its front. For that it turns the material round twice in every picture and looks its program up
// again each time: a quarter of the work of a picture in a close scene (measured). Here the two goes are two things with a material each, drawn in the same order: the same picture, less work.
function sides9(o, pairs) {
  const m = o.material; if (!o.isMesh || Array.isArray(m) || !m.transparent || m.side !== THREE.DoubleSide || m.forceSinglePass || m.userData.wait9 > 0) return null; let p = pairs.get(m);
  if (!p) { p = [THREE.BackSide, THREE.FrontSide].map((side) => { const c = m.clone(); c.side = side; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; if (m.color) c.color = m.color; return c; }); pairs.set(m, p);
    if (p[0].shadowSide == null) p[0].shadowSide = THREE.DoubleSide; Object.defineProperty(p[1], 'opacity', { get: () => p[0].opacity, set: (v) => { p[0].opacity = v; } }); }
  const f = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, p[1], 0) : o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, p[1]) : new THREE.Mesh(o.geometry, p[1]); o.material = p[0]; f.renderOrder = o.renderOrder; f.frustumCulled = o.frustumCulled; f.receiveShadow = o.receiveShadow; f.userData.noShadow = 1; if (o.geometry.userData.n9) used9(p[1], o.geometry);
  if (o.isInstancedMesh) { f.instanceMatrix = o.instanceMatrix; f.instanceColor = o.instanceColor; f.count = o.count; } else if (o.isSkinnedMesh) f.bind(o.skeleton, o.bindMatrix);
  if (o.boundingSphere !== undefined) Object.defineProperty(f, 'boundingSphere', { get: () => { if (!o.boundingSphere) o.computeBoundingSphere(); return o.boundingSphere; }, set: () => {} }); /* both lie equally far from the eye */ o.add(f); return f; // (the shadow is thrown by the first of the two, from both sides, as before)
}
// everything a scene needs before it can be shown, in this order. "yield" = a good place to stop, "yield 1" = the rest has to wait for the next picture
/* (27.12.2026) A scene forms from the ground up to a given height (S.top), and what lies above that height is not drawn at all. Where the number was too low the tops of the hills were cut away, and the houses on them, which are drawn as copies and
   not cut, stood in the air (Idalion on the copper road). The highest point of everything that can be cut is therefore measured once, when the scene is made; the part above S.top forms in the last part of the same time (before-kit.js, uHigh). */
function high9(K) {
  const T = THREE, inv = new T.Matrix4(), M = new T.Matrix4(), b = new T.Box3(); let hi = 0; K.group.updateMatrixWorld(true); inv.copy(K.group.matrixWorld).invert();
  K.group.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry || !o.geometry.attributes.position || o.geometry.attributes.position.count < 3) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); if (b.max.y > hi && b.max.y < 400) hi = b.max.y; });
  return hi;
}
function* steps9(r) {
  const K = r.K, S = r.S || (yield* make9(K, r.key)); r.S = S; if (STOPS9.now()) yield;
  if (S.land) { r.shore = yield* shore9.it({ S, K }); renderer.initTexture(r.shore.landTex); }
  r.sheet = sheet9(K, S); K.group.traverse(cast9); K.high9 = Q0.get('high') === '0' ? 0 : high9(K); r.made = true; yield 1;
  const done = new Set(), pairs = new Map();
  for (;;) {
    while (K.waiting) { K.work(); yield; } // its people and plants, one at a time
    const list = [], late = K.fresh.splice(0); for (const q of late) q.visible = false; // (they are not shown before they are ready; what comes from the network when the scene is already open goes the same way)
    K.group.traverse((o) => { if (o.material && !done.has(o)) { done.add(o); list.push(o); cast9(o); } });
    if (!list.length) { r.done = true; yield 1; continue; } r.done = false; for (const o of list.slice()) { const f = sides9(o, pairs); if (f) { done.add(f); list.push(f); } }
    for (const t = performance.now(); performance.now() - t < 8000 && list.some((o) => [].concat(o.material).some((m) => m.userData.wait9 > 0));) yield 1; // a photograph that is still on its way changes the program of its surface: it is waited for
    for (const o of list) yield program9(o) ? 1 : 0;
    for (const o of list) yield shade9(o) ? 1 : 0;
    const need = [...waits9]; waits9.clear(); for (const t = performance.now(); performance.now() - t < 25000 && need.some((p) => !p.isReady());) yield 1; // the programs are worked out beside the film; nothing is drawn with them before they are there
    for (const p of need) if (!p.asked9) { p.asked9 = 1; p.getUniforms(); yield 1; } // (asking for the names in a new program waits for the graphics card: one in a picture)
    const pics = new Set(); for (const o of list) { for (const m of [].concat(o.material)) { for (const k in m) if (m[k] && m[k].isTexture) pics.add(m[k]); const h = m.userData.hole9; if (h && h.t.value) pics.add(h.t.value); } yield; }
    for (const t of pics) if (here9(t)) { const n = renderer.info.memory.textures; renderer.initTexture(t); yield renderer.info.memory.textures > n ? 1 : 0; }
    for (const o of list) if (!r.live && first9(o)) { r.show = [o]; yield 1; } // the first thing that uses a program is drawn alone: the graphics card finishes the program only then
    for (let i = 0, n = 4; i < list.length && !r.live;) { r.show = list.slice(i, i + n); i += r.show.length; r.cost = 0; const t = performance.now(); yield 1; const c = Math.max(r.cost, (performance.now() - t - 1000 / Math.max(5, fps)) * .5); n = Math.max(2, Math.min(18, Math.round(n * Math.max(.12, Math.min(1.5, 8 / Math.max(1, c)))))); } r.show = null; // as many at a time as the machine takes without a stop
    for (const q of late) { q.visible = true; if (r.live) yield 1; }
  }
}
// is this the first thing to be drawn with one of its programs
function first9(o) { let n = 0; const P = o.castShadow && o.customDepthMaterial ? [renderer.properties.get(o.customDepthMaterial).currentProgram] : []; for (const m of [].concat(o.material)) P.push(...(renderer.properties.get(m).programs || new Map()).values()); for (const p of P) if (p && !p.drawn9) { p.drawn9 = 1; n++; } return n > 0; }
const begin9 = (key) => { const K = kit9(key); K.slow(true); const r = { key, K, S: null, made: false, done: false, live: false, show: null, shore: null }; r.it = steps9(r); return r; };
const drop9 = (r) => { if (!r) return; scene.remove(r.K.group); bin9.push(r.K); if (r.shore) r.shore.landTex.dispose(); };
const bin9 = []; function tidy9() { const K = bin9[0]; if (!K.left9) { K.left9 = []; K.group.traverse((o) => { if (o.geometry) K.left9.push(o); }); } for (let n = 12 * bin9.length; n > 0 && K.left9.length; n--) K.drop(K.left9.pop()); if (!K.left9.length) bin9.shift(); } // what is no longer needed is given back a few things at a time
function run9(r, ms, need) { // works on it for about ms; need: until everything stands, however long that takes (somebody has jumped to a place that was not made yet)
  const t = performance.now(); slice9(need && !r.made ? 1e9 : ms); try { do { const q = r.it.next(); if (q.value === 1 && !(need && !r.made)) break; } while (need ? !r.made : performance.now() - t < ms); }
  catch (e) { console.warn('scene ' + r.key + ' is made in one go:', e); r.made = r.S ? r.made : false; r.bad = true; r.done = true; r.show = null; r.it = (function* () { for (;;) yield 1; })(); }
  work9 += performance.now() - t;
}
// the next scene of the story that is not the one now open, up to four sentences ahead
function ahead9() {
  let i = mi, s = si; if (i < 0) return null; for (let n = 0; n < 4; n++) {
    if (++s >= MEMORIES[i].steps.length) { s = 0; if (++i >= MEMORIES.length) return null; } const m = MEMORIES[i], sb = m.sceneBy ? m.sceneBy[s] || m.scene0 : [m.scene, m.scenePlace || 0], q = m.sceneAt || (m.places && m.places[sb[1]]), p = q && typeof PLACE9 === 'object' && PLACE9[sb[0]] ? { ...q, ...PLACE9[sb[0]] } : q;
    if (sb[0] && SCENES[sb[0]] && p && !(closeup && closeup.key === sb[0] && closeup.lon === p.lon && closeup.lat === p.lat)) return { key: sb[0], in: n }; } return null;
}
// The programs that most scenes share. They are asked for while the opening picture still stands, and those that are there in time are used once behind it (start); the others follow during
// the first memories, which show no place from close. It gives 2 while it is asking, 1 when there is something to draw, 0 while it waits
function* common9() {
  early9();
  for (const photos of [false, true]) {
    if (photos) for (const t = performance.now(); performance.now() - t < 60000 && PHOTOS9.some((p) => !p.done9);) yield 0;
    const K = createKit(), left = samples9(K, photos).map((o) => ({ o, need: [] }));
    for (const q of left) { if (!q.o.userData.shadow && !q.o.userData.floor9 && !q.o.userData.noShadow) q.o.castShadow = true; for (const f of [program9, shade9]) { f(q.o); q.need.push(...waits9); waits9.clear(); yield 2; } }
    while (left.length) {
      const i = left.findIndex((q) => q.need.every((p) => p.isReady())); if (i < 0) { yield 0; continue; } const { o, need } = left.splice(i, 1)[0];
      for (const p of need) if (!p.asked9) { p.asked9 = 1; p.getUniforms(); yield 0; }
      if (first9(o)) { spare9 = { K, show: [o] }; yield 1; spare9 = null; }
    }
    K.dispose();
  }
}
const turn8 = (it) => { try { return it.next().done ? null : it; } catch (e) { console.error(e); return null; } };
function prepare9(dt) {
  if (near9) near9 = turn8(near9); if (mi < 0) return; if (bin9.length) tidy9(); photo9();
  const slice = clamp(350 / Math.max(5, fps), 7, 26); // (a third of the time of a picture at most: the film goes on at its pace)
  if (warm9 && warm9 !== (closeup && closeup.r9)) { warm9.show = null; warm9 = null; }
  if (warm9) { warm9.live = closeup.shown; if (warm9.live) warm9.show = null; if (!warm9.done || warm9.K.waiting) { run9(warm9, slice); if (!warm9.done) return; } } // the open scene: the rest of its first drawing, before it is seen, and what arrives later
  if (late9) { if (ready9 && !ready9.bad) run9(ready9, slice); if (!ready9 || ready9.bad || ready9.made) lateOpen9(); return; } // its title stands meanwhile
  if (playing) {
    const n = ahead9(); if (ready9 && (!n || ready9.key !== n.key)) { drop9(ready9); ready9 = null; }
    if (!ready9 && n && !flight && waitCam <= 0) ready9 = begin9(n.key);
    if (ready9 && !ready9.done) { run9(ready9, !ready9.made && !n.in && stepDur - stepT < 3 * RATE ? slice * 2 : slice); return; }
  }
  if (idle9) idle9 = turn8(idle9);
}
// some of the new things are drawn once, too small to be seen, just before the picture is taken: their shapes, pictures and programs reach the graphics card now, not in the flight
function tiny9(r) {
  const g = r.K.group, was = [], out = g.parent !== scene, now = new Set(r.show); if (out) scene.add(g); const p = g.position.clone(), s = g.scale.x, v = g.visible;
  g.traverse((o) => { if (o === g) return; was.push(o, o.visible, o.layers.mask, o.frustumCulled); o.visible = true; if (o.material) { if (now.has(o)) o.frustumCulled = false; else o.layers.mask = 0; } });
  g.position.copy(look9); g.scale.setScalar(1e-10); g.visible = true;
  return () => { for (let i = 0; i < was.length; i += 4) { const o = was[i]; o.visible = was[i + 1]; o.layers.mask = was[i + 2]; o.frustumCulled = was[i + 3]; } g.position.copy(p); g.scale.setScalar(s); g.visible = v; if (out) scene.remove(g); };
}
function draw9() {
  const r = [warm9, ready9, spare9].find((q) => q && q.show), back = r ? tiny9(r) : null, t = performance.now(); renderer.render(scene, camera); const c = performance.now() - t;
  if (back) { back(); r.cost = Math.max(0, c - cost9.draw); work9 += r.cost; } else cost9.draw += (Math.min(c, 60) - cost9.draw) * .05; keep9();
}
function openScene(m, may) { // may: the story can wait for the scene (a title and the drawing over the place come first, or the sentence is told from the map); it is made in small pieces meanwhile (late9)
  const p0 = m.sceneAt || (m.places && m.places[m.scenePlace || 0]), p = PLACE9[m.scene] ? { ...(p0 || {}), ...PLACE9[m.scene] } : p0, want = !!(m.scene && SCENES[m.scene] && p); // (film edition: a scene may stand at another of the memory's places than the first)
  if (closeup && want && closeup.key === m.scene && closeup.lon === p.lon && closeup.lat === p.lat) { closeup.id = m.id; return; } // the next memory is at the same place: the place stays as it is
  leaveScene(); late9 = null; if (!want) return;
  if (ready9 && ready9.key !== m.scene) { drop9(ready9); ready9 = null; } if (!ready9) { ready9 = begin9(m.scene); if (!may) ready9.S = SCENES[m.scene](ready9.K); } // (nothing of it is there and nobody can wait: in one go, that is the quickest)
  if (!ready9.made && !ready9.bad) { if (may) { late9 = m; return; } run9(ready9, 0, true); }
  let r = ready9; ready9 = null; if (!r.made) { drop9(r); const K0 = kit9(m.scene); r = { key: m.scene, K: K0, S: SCENES[m.scene](K0), made: false, done: false, live: false, show: null, shore: null }; r.it = steps9(r); run9(r, 0, true); } // (it could not be made in pieces: in one go)
  const K = r.K, S = r.S, h0 = hAt(p.lon, p.lat), sea0 = m.steps[0].sea || 0, h = S.shore != null ? sea0 + S.shore : h0 < sea0 - 3 ? sea0 : Math.max(h0, sea0 + 4); // (film edition: a town by the sea gives its own height above the water, S.shore) a scene at sea floats on the water; a place on land stands at least 4 m above it (film edition: ground at the very level of the sea was drawn as white surf: the town by the salt lake stood on a white floor)
  K.group.scale.setScalar(.001); K.group.visible = false; scene.add(K.group);
  closeup = { swift: !!ghost && cam.dist < 2.5, id: m.id, key: m.scene, lon: p.lon, lat: p.lat, fx: toX(p.lon), fz: toZ(p.lat), h, K, S, form: 0, cut: 0, cutOn: false, showLabels: false, labels: [], ...r.shore, shG: r.sheet, r9: r, held: 0, shown: false }; warm9 = r;
  if (r.shore) closeup.landBox = [closeup.fx + r.shore.landBox[0], closeup.fz + r.shore.landBox[1], r.shore.landBox[2], r.shore.landBox[3]];
  for (const l of S.labels || []) { const L = addLabel(p.lon, p.lat, l[3], l[4] || 'note', 'scene'); L.world = new THREE.Vector3(); L.at = l; L.i9 = closeup.labels.length; closeup.labels.push(L); }
}
// The place is left: it is not taken away at once. Its people fade, its ground closes, it sinks back into white (stepScene), and then it goes.
function leaveScene() {
  if (!closeup) return; dropScene(ghost); ghost = closeup; closeup = null; ghost.si = si; dropLabels('scene');
  ghost.d0 = Math.max(cam.dist * 2.5, .15); ghost.d1 = 2.4; // it sinks while the camera climbs from d0 to d1 (km): seen going, until it is too small to see
}
function dropScene(c) { if (!c) return; if (c === ghost) ghost = null; scene.remove(c.K.group); bin9.push(c.K); if (c.landTex) { if (U.uLand.value === c.landTex) { U.uLandOn.value = 0; U.uLand.value = LAND0; } c.landTex.dispose(); } }
const V9 = new THREE.Vector3(), cast9 = (o) => { if (!o.isMesh || o.userData.noShadow || o.userData.shadow) return; o.receiveShadow = true; if (o.userData.floor9 == null) o.userData.floor9 = floor9(o) ? 1 : 0; o.castShadow = !o.userData.floor9; };
function floor9(o) { // a floor or a path made as one thin sheet that is drawn from both sides: it lies on the ground, so it throws no shadow (on itself it threw one, in fine stripes)
  const m = [].concat(o.material)[0], g = o.geometry; if (!m || m.side !== THREE.DoubleSide || o.isInstancedMesh || o.isSkinnedMesh || !g || !g.attributes.normal) return false; const n = g.attributes.normal, st = Math.max(1, Math.floor(n.count / 80)); let y = 0, k = 0; for (let i = 0; i < n.count; i += st) { V9.fromBufferAttribute(n, i).applyQuaternion(o.quaternion); y += Math.abs(V9.y); if (Math.abs(V9.y) < .8) return false; k++; } if (y / k < .95) return false; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; return (o.rotation.x ? 0 : b.max.y) * o.scale.y + o.position.y < .5 && Math.max(b.max.x - b.min.x, b.max.z - b.min.z, b.max.y - b.min.y) > 1; }
function drawScene(c, dt) {
  const y0 = (c.h + (c.S.lift || 0)) * ex() * .001, near = cam.dist < 2.5 && (c !== closeup || c.shown); // film edition: a scene on a hill of its own (Khirokitia) stands lifted by the height of that hill (S.lift, metres); the land round it stays levelled at the scene's foot (c.h), and its views give their heights from that foot
  c.K.group.position.set(c.fx, y0, c.fz); c.K.group.visible = near; c.K.form.uBase.value = y0; c.K.form.uTop.value = c.S.top || 4; c.K.form.uHigh.value = Math.max(c.S.top || 4, (c.K.high9 || 0) + .5);
  c.cut = clamp(c.cut + (c.cutOn && c.form >= 1 ? dt / 1.8 : -dt / 1.2), 0, 1); // the ground opens after the place has formed, and closes again
  c.K.form.uFade.value = 1; c.K.update(realDt, c.form); if (c.S.update) c.S.update(realDt, c.form, c.si != null ? c.si : si, c.cut, c.id);
  if ((c.look9 = (c.look9 || 0) - 1) < 0) { c.look9 = 9; c.cut9 = []; c.K.group.traverse((o) => { if (o.userData.below || o.userData.closedOnly) c.cut9.push(o); if (o.isMesh && !o.castShadow && !o.userData.shadow && !o.userData.noShadow && !o.userData.floor9) cast9(o); }); }
  for (const o of c.cut9) o.visible = o.userData.below ? c.cut > .02 : c.cut <= .02;
  if (c.shG) c.shG.material.opacity = .56 * smooth(c.form * 1.2 - .2); if (SUN && (c === closeup || !closeup)) { const f9 = sunFit.own === c ? sunFit : null, r9 = f9 ? f9.r : .075, ld9 = Math.max(.3, r9 * 1.6 + .1); SUN.target.position.set(f9 ? f9.x : c.fx, y0 + (f9 && f9.y || 0), f9 ? f9.z : c.fz); SUN.position.copy(SUN.target.position).addScaledVector(SUN_DIR, ld9);
    if (SUN.userData.r9 !== r9) { SUN.userData.r9 = r9; const sc = SUN.shadow.camera, tx9 = 2 * r9 / 2048; sc.left = sc.bottom = -r9; sc.right = sc.top = r9; sc.near = Math.max(.005, ld9 - r9 * 1.5 - .03); sc.far = ld9 + r9 * 1.5 + .03; sc.updateProjectionMatrix(); SUN.shadow.normalBias = tx9 * .6; SUN.shadow.bias = -tx9 * .18 / (sc.far - sc.near); } } // what lies under the ground shows only while it is open
  { if (!c.pit9) { c.pit9 = []; c.K.group.traverse((o) => { if (o.userData.pitch) c.pit9.push(o); }); c.pw9 = 0; } if (c.pit9.length) { const on9 = c.labels.some((L) => L.shown && /football pitch/.test(L.at[3])); c.pw9 = clamp(c.pw9 + (on9 ? dt / .5 : -dt / .35), 0, 1); for (const o of c.pit9) { o.visible = c.pw9 > .02; o.traverse((q) => { if (q.isMesh) q.material.opacity = .82 * c.pw9; }); } } }
  for (const L of c.labels) { const r9 = turn9(c, L.at[0], L.at[2]); L.world.set(c.fx + r9[0] / 1000, y0 + L.at[1] / 1000, c.fz + r9[1] / 1000); }
  return near && c.S.cut && c.cut > 0;
}
function stepScene(dt) {
  { const c9 = closeup && closeup.landTex ? closeup : ghost && ghost.landTex ? ghost : null; if (c9 && cam.dist < 9) { U.uLand.value = c9.landTex; U.uLandBox.value.set(c9.landBox[0], c9.landBox[1], c9.landBox[2], c9.landBox[3]); U.uLandK.value = c9.landK || 30; U.uLandOn.value = 1; } else U.uLandOn.value = 0; }
  let open = null; // the one rectangle of opened ground: the place being left keeps it until it has closed
  if (ghost) { // by the camera's height while it flies away; by the clock if the camera stays
    const g = ghost, k = Math.min(1 - smooth(Math.log(cam.dist / g.d0) / Math.log(g.d1 / g.d0)), closeup && flight ? 1 - smooth((flight.t - .03) / .3) : 1); /* (28.12.2026) when another place is waiting, this one sinks in the first third of the flight. Until then a low flight kept it to the end,
      and the new place formed only after that: the words stood over bare ground for up to seven seconds */
    if (k < 1 || !flight) g.cutOn = false; // its opened ground stays open until it starts to sink
    g.form = Math.max(0, Math.min(flight ? g.form : g.form - dt / 1.6, k)); if (drawScene(g, dt)) open = g;
  }
  if (closeup) {
    { const low = cam.dist < (closeup.swift ? 14 : 2.5); if (low && warm9 && warm9 === closeup.r9 && !warm9.done) closeup.held += realDt; else if (low) closeup.held = 9; closeup.shown = low && !ghost && closeup.held >= 2.5; } // film edition: it begins to form when its first drawing is finished (as a rule long before the camera comes; two and a half seconds later at most)
    if (closeup.shown && (closeup.swift || cam.dist < 2.4)) closeup.form = Math.min(1, closeup.form + dt / (closeup.swift ? 2.1 : 3.6)); // it forms as the camera comes down to it, from the moment it can be seen
    if (drawScene(closeup, dt) && !open) open = closeup;
    closeup.showLabels = !closeup.S.cut || closeup.cut > .9;
  }
  if (open) { const c = open, [x0, z0, x1, z1] = c.S.cut, k = smooth(c.cut), xm = (x0 + x1) / 2; U.uCut.value.set(c.fx + lerp(xm, x0, k) / 1000, c.fz + z0 / 1000, c.fx + lerp(xm, x1, k) / 1000, c.fz + lerp(z0, z1, k) / 1000); } else U.uCut.value.set(1, 1, 0, 0);
  if (ghost && (ghost.form <= 0 || cam.dist >= 2.5)) dropScene(ghost);
}

// ---- the story -----------------------------------------------------------------------------------------------------------------
let mi = -1, si = 0, playing = false, stepT = 0, stepDur = 8, waitCam = 0, cardOpen = false, seaTarget = 0, deepTarget = 0, saltTarget = 0, dropTarget = 0, leaving = false, started = false;
const fmtArea = (lvl) => { const t = META.areaKm2, ks = Object.keys(t).map(Number).sort((a, b) => a - b); let i = 0; while (i < ks.length - 2 && ks[i + 1] < lvl) i++; const a = lerp(t[ks[i]], t[ks[i + 1]], clamp((lvl - ks[i]) / (ks[i + 1] - ks[i]), 0, 1)) * TODAY_KM2 / t['0']; return Math.round(a / 50) * 50; };
const nf = (n) => n.toLocaleString('en-GB');
function buildTicks() {
  const box = $('ticks'); let era = null;
  MEMORIES.forEach((m, i) => {
    if (era && era !== m.era) { const s = document.createElement('span'); s.className = 'era'; box.appendChild(s); } era = m.era;
    const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--g', KINDS[m.kind][0]); b.dataset.t = m.when + ': ' + m.short; b.setAttribute('aria-label', b.dataset.t); b.onclick = () => { go(i, 0); }; box.appendChild(b); m.tick = b;
  });
}
function paintTicks() { MEMORIES.forEach((m, i) => { m.tick.classList.toggle('seen', seen.has(m.id)); m.tick.classList.toggle('now', i === mi); }); $('unlocked').textContent = 'Memories unlocked ' + MEMORIES.filter((m) => seen.has(m.id)).length + ' of ' + MEMORIES.length; if (look) look.paint(seen); }
function fillCard(m) {
  const c = $('card'), k = KINDS[m.kind], st = STATUS[m.status];
  document.body.style.setProperty('--g', k[0]);
  c.querySelector('.c-when').textContent = m.when; c.querySelector('.c-kind').textContent = k[1];
  const s = c.querySelector('.c-status'); s.textContent = st[1]; s.className = 'c-status s-' + m.status; s.title = st[2];
  c.querySelector('.c-fid').innerHTML = [0, 1, 2, 3].map((i) => '<i' + (i < st[0] ? ' class="on"' : '') + '></i>').join('') + '<em>' + m.sources.length + ' records</em>';
  c.querySelector('h3').textContent = m.title; c.querySelector('.c-count').textContent = 'Memory ' + (MEMORIES.indexOf(m) + 1) + ' of ' + MEMORIES.length;
  c.querySelector('.c-steps').innerHTML = m.steps.map((x, i) => '<span data-i="' + i + '">' + esc(x.text) + '</span>').join(' ');
  c.querySelector('.c-bars').innerHTML = m.steps.map(() => '<i><b></b></i>').join('');
  for (const sp of c.querySelectorAll('.c-steps span')) sp.onclick = () => go(mi, +sp.dataset.i);
  const sn = (closeup && closeup.id === m.id && closeup.S.note && !/close view/.test(m.assumed) ? ' In the close view: ' + closeup.S.note.assumed : '') // what a scene adds of its own is said too
    + (closeup && closeup.id === m.id && closeup.S.note && closeup.S.note.film ? ' In the film also: ' + closeup.S.note.film : ''); // and what the film edition adds to a scene
  m.sceneNote = sn; m.sceneRec = closeup && closeup.id === m.id && closeup.S.note ? closeup.S.note.recorded : ''; m.recNear = m.sceneRec;
  let h = '<h4>What is recorded, what is assumed</h4><p><b>Recorded:</b> ' + esc(m.recorded) + ' <b>Assumed:</b> ' + esc(m.assumed + sn) + '</p>' + (m.whereAll ? '<p><b>The place:</b> ' + esc(m.whereAll) + '</p>' : '') + '<h4>Sources</h4><ol>';
  for (const x of m.sources) h += '<li>' + (x.url ? '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.title) + '</a>' : esc(x.title)) + '. ' + esc(x.by || '') + (x.year ? ', ' + x.year : '') + (x.where ? '. <small>' + esc(x.where) + '</small>' : '') + (x.quote ? '<q>' + esc(x.quote) + '</q>' : '') + '</li>';
  h += '</ol>' + (m.steps.some((x) => x.sea && !x.deep) ? '<p><small>' + esc(SEA_NOTE) + '</small></p>' : '');
  c.querySelector('.c-srcs').innerHTML = h; c.hidden = false; cardOpen = true;
  const w = $('where'); if (m.where) { w.hidden = false; w.querySelector('b').textContent = m.where[0]; w.querySelector('span').textContent = m.where[1]; } else w.hidden = true;
}
// film edition: what a sentence sets in the open scene; on its own, because a scene may be ready only after its title has come (lateOpen9)
function paint9() { const m = MEMORIES[mi], st = m.steps[si];
  if (closeup) { closeup.cutOn = !!st.cut; closeup.lab9 = st.lab9 || null; }
  { const nt9 = closeup && closeup.id === m.id && closeup.S.note; const own9 = st.cam.near && nt9 && nt9.say ? nt9.say[m.id + ' ' + si] : ''; m.sceneRec = st.cam.near && nt9 ? short9(own9 || (nt9.say && nt9.say[m.id]) || nt9.bar || nt9.recorded) : ''; m.sceneRecOwn = !!own9; /* (26.12.2026) only a line written for this very sentence is headed 'In this picture'; what is recorded of the whole place is headed 'Recorded here' (it stood under 'In this picture' beside pictures of one detail) */ } /* a scene may say what is recorded of one memory, or of one sentence of it (note.say) */ /* 'In this picture' stood over the map too, and ran to three lines */
  const spans = $('card').querySelectorAll('.c-steps span'), bars = $('card').querySelectorAll('.c-bars b'); spans.forEach((x, k) => x.classList.toggle('on', k === si)); bars.forEach((b, k) => { b.style.width = k < si ? '100%' : '0'; }); see9();
}
// the card of the paused film shows five lines at most: the sentence that is told stands in their middle, the others are reached by scrolling (28.12.2026)
function see9() { if (mi < 0) return; const b = $('card').querySelector('.c-steps'), o = b.querySelector('span.on'); if (o && b.clientHeight) { const h = parseFloat(getComputedStyle(b).lineHeight) || 21; b.scrollTop = Math.ceil(Math.round((o.offsetTop - Math.max(0, (b.clientHeight - o.offsetHeight) / 2)) / h) * h); } }
function sun9(st, v9) {
  if (closeup) { const R9 = (closeup.S.shadowR || 75) / 1000, nr9 = !!st.cam.near; sunFit.x = nr9 ? v9.x : closeup.fx; sunFit.z = nr9 ? v9.z : closeup.fz; sunFit.r = nr9 ? clamp(v9.dist * 1.3, .045, R9) : R9; sunFit.y = !nr9 ? 0 : closeup.S.yAt ? closeup.S.yAt(st.cam.near[0], st.cam.near[1]) / 1000 : Math.max(0, (+st.cam.look || 0) - (closeup.S.lift || 0)) / 1000; /* (24.12.2026) a summit 88 m up lay outside the box of the sun at the foot of its hill: nothing on it threw a shadow */ sunFit.own = closeup; }
}
// the scene that was being made while its title stood is ready: it opens as if it had been there from the start
function lateOpen9() { const m = late9, st = m.steps[si]; openScene(m); fillCard(m); paint9(); sun9(st, st.cam.near ? view(st.cam) : null); }
// the next sentence of this memory is told at another place, which is not made yet: this one stands a moment longer (five seconds at most) instead of the film standing still
function unready9() { const m = MEMORIES[mi], sb = m.sceneBy && si < m.steps.length - 1 ? m.sceneBy[si + 1] || m.scene0 : null; return !!(sb && ready9 && ready9.key === sb[0] && !ready9.made && !ready9.bad); }
function go(i, s, opt) {
  if (leaving) return; open9 = null; i = clamp(i, 0, MEMORIES.length - 1); const m = MEMORIES[i], newMem = i !== mi; s = clamp(s || 0, 0, m.steps.length - 1); const st = m.steps[s];
  if (m.sceneBy) { const sb = m.sceneBy[s] || m.scene0; if (m.scene !== sb[0] || (m.scenePlace || 0) !== sb[1]) { m.scene = sb[0]; m.scenePlace = sb[1]; if (!newMem) { openScene(m); fillCard(m); } } } // film edition: a memory that tells of two places has a scene at each (Maa, then Pyla)
  if (late9 && !newMem && st.cam.near) { openScene(m); fillCard(m); } /* a sentence told from close is asked for while the scene is still being made: it is finished at once */
  if (newMem) { dropLabels('mem'); mi = i; openScene(m, !st.cam.near || (!s && cine && cine.on && m.places && m.places[m.scenePlace || 0])); fillCard(m); setGlyph(m); for (const p of m.places || []) addLabel(p.lon, p.lat, p.name, '', 'mem').place = 1; $('card').querySelector('.c-srcs').hidden = true; }
  si = s; dropLabels('step'); dropArrows('step');
  seaTarget = st.sea || 0; deepTarget = st.deep ? 1 : 0; saltTarget = st.salt || 0; dropTarget = st.drop || 0; shoresStep = !!st.shores;
  setPatchTargets(mi, st.upto);
  for (const L of labels) if (L.place) L.hide = st.upto != null && m.places.findIndex((p) => p.name === L.el.textContent) >= st.upto;
  for (const L of labels) if (L.lock) L.hide = (cine && cine.on) || !!st.deep || seaTarget > 50 || L.lock.mems.some((k) => k.mi <= mi || seen.has(MEMORIES[k.mi].id)); // places whose memory is still locked show as an empty diamond
  for (const l of st.labels || []) { addLabel(l[0], l[1], l[2], l[3] || 'note', 'step'); for (const L of labels) if (L.place && Math.hypot(L.lon - l[0], L.lat - l[1]) < .03) L.hide = true; }
  if (st.area) addLabel(33.1, 35.02, 'About ' + nf(fmtArea(seaTarget)) + ' km² of land. Today: ' + nf(TODAY_KM2) + ' km²', 'note', 'step');
  if (st.gap && META.gapKm && META.gapKm[st.gap]) { // the narrowest water to the mainland at this sea level, measured on the map's own data (scripts/build_cyprus.py)
    const g = META.gapKm[st.gap], t = META.gapKm['0'];
    addArrow({ from: g.mainland, to: g.island, bend: 0, label: 'Narrowest water: about ' + Math.round(g.km / 5) * 5 + ' km (today ' + t.km + ' km)' }, 'step');
  }
  for (const a of st.arrows || []) addArrow(a, 'step');
  $('year').textContent = st.when || m.when; $('era-name').textContent = (ERAS.find((e) => e.id === m.era) || {}).name || '';
  rise = st.rise ? { from: st.rise.from, secs: st.rise.secs, t: 0, label: st.when || m.when } : null;
  paint9();
  // a sentence stays for its reading time, counted from the camera's arrival; half of the flight (3 s at most) counts as reading, the text is already there
  const v9 = late9 && st.cam.near ? null : view(st.cam); sun9(st, v9); /* film edition: the sun's shadows are fitted to what this sentence shows: a whole town from far, one yard from close */
  const same9 = !newMem && lastView && cine && cine.on && ['x', 'z', 'dist', 'pitch', 'head', 'look'].every((k) => Math.abs((v9[k] || 0) - (lastView[k] || 0)) < 1e-6); // film edition: the next sentence in the same view: the camera goes on with its slow move, it does not jump back
  // film edition (24.12.2026, owner: "when u present the topic ... you dont see that line drawing ... this issue exists everywhere in all starting topics"): a memory whose
  // first sentence is told from close opens on the map over its place: the title, then the drawing in clear view for three seconds, and only then down to the place
  const p9 = newMem && !s && cine && cine.on && st.cam.near && m.places && m.places[m.scenePlace || 0]; if (p9) open9 = v9 || 1; /* 1: worked out when the scene is there */
  const w9 = p9 ? { x: toX(p9.lon), z: toZ(p9.lat), dist: 150, pitch: 52, head: 0, look: 0 } : v9;
  waitCam = same9 ? 0 : flyTo(w9, opt && opt.fast ? 1.2 : null); lastView = w9; stepT = 0; stepDur = Math.max(4.5, clamp(2.2 + st.text.split(/\s+/).length * .31, 5.5, 13.5) + (newMem && m.places ? 1.5 : 0) - Math.min(3, waitCam * .5)) + (st.rise ? st.rise.secs : 0) + (st.cam.near ? (late9 || (closeup && closeup.form < 1) ? 4 : 1) + (st.cut && !(closeup && closeup.cut > .9) ? 2 : 0) : 0); // a scene needs time to form, and the ground to open (not when it is open already)
  if (cine && cine.on) { // film edition: a new memory is announced by its title while the camera flies; its first sentence comes once the title has left, and is read in full from then
    if (newMem) { stepDur += Math.min(3, waitCam * .5); cine.pass(m); cineArr = true; cineWait = Math.max(waitCam, 3.4); subAt = 0; }
    else if (waitCam > 3.5) { cine.close(); subAt = 2.2; stepDur += Math.min(3, waitCam * .5) - 1.1; } // a long flight inside a memory (down to the place, or up and away): the next sentence waits until the camera is nearly there. Before, it stood for ten seconds over a picture of something else
    else { subAt = 0; cine.step(subOf()); }
  }
  seen.add(m.id); try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); } catch (e) { /* nothing kept */ } paintTicks(); mini.dirty = true;
}
let lastView = null, subAt = 0;
const short9 = (t) => { let o = ''; for (const c of (t || '').split(/;\s+/)) { if (o && o.length + c.length > 185) break; o += (o ? '; ' : '') + c; } return o; }; // the first whole clauses, up to about 185 letters; everything stands in the Sources panel
const subOf = () => { const m = MEMORIES[mi], st = m.steps[si]; return { text: st.text, kick: (st.kick ? st.kick : m.where ? m.where[0] : m.places && m.places[0] ? m.places[0].name : '') + (st.when && st.when !== m.when ? '  \u00b7  ' + st.when : ''), /* a sentence that tells of another time says when */ long: stepDur >= 9 ? stepDur / RATE : 0, own: !!st.own }; };
function next() { const m = MEMORIES[mi]; if (si < m.steps.length - 1) go(mi, si + 1); else if (mi < MEMORIES.length - 1) go(mi + 1, 0); else toNicosia(); }
function prev() { if (si > 0) go(mi, si - 1); else if (mi > 0) go(mi - 1, MEMORIES[mi - 1].steps.length - 1); }
function setPlaying(p) { if (p && look && look.on) look.off(); playing = p; if (cine) { cine.playing(p); if (p && mi >= 0) { cine.pass(MEMORIES[mi]); cineArr = true; cineWait = Math.max(waitCam, 2.6); } } const b = $('play'); b.classList.toggle('on', p); b.querySelector('.ic').innerHTML = p ? '&#10074;&#10074;' : '&#9654;'; b.querySelector('.tx').textContent = p ? 'Pause' : 'Play'; if (!p) for (const t of [30, 500]) setTimeout(see9, t); }
function stepStory(dt) {
  if (mi < 0) return; const bar = $('card').querySelectorAll('.c-bars b')[si];
  if (waitCam > 0) { waitCam -= dt; cineWait -= dt; if (subAt && waitCam <= subAt) { subAt = 0; if (cine && cine.on && !cineArr) cine.step(subOf()); } return; }
  if (subAt) { subAt = 0; if (cine && cine.on && !cineArr) cine.step(subOf()); }
  if (cineArr) { if (cine && cine.on && (cineWait -= dt) > 0) return; cineArr = false; if (cine && cine.on) { cine.open(MEMORIES[mi]); if (open9) hold9 = 4.2; else { cine.step(subOf()); stepT = -1.6; } } }
  if (open9) { if ((hold9 -= dt) > 0 || late9 || (hold9 > -12 * RATE && !LAND9[0].ok)) return; /* (film edition: the drawing stands until the place and the program of its ground are ready) */ const v = open9 === 1 ? view(MEMORIES[mi].steps[si].cam) : open9; open9 = null; lastView = v; waitCam = flyTo(v); subAt = 2.2; return; } // the drawing has been seen: down to the place, the sentence comes as the camera arrives
  void 0; // the title stands for as long as the flight, and three seconds at least
  if (!playing || hover || !$('about').hidden || !$('card').querySelector('.c-srcs').hidden) return; // the story waits while somebody reads
  stepT += dt; if (bar) bar.style.width = Math.min(100, stepT / stepDur * 100) + '%';
  if (stepT >= stepDur && !(stepT < stepDur + 5 * RATE && unready9())) next();
}
function toNicosia() {
  if (leaving) return; leaving = true; if (cine && cine.on) { playing = false; cine.close(); } else setPlaying(false); // (the film's bars stay while the white veil closes)
  const v = $('veil'); v.querySelector('b').textContent = 'Returning to'; v.querySelector('span').textContent = 'Nicosia'; v.classList.add('on');
  setTimeout(() => { location.href = 'film.html?from=before'; }, 1500);
}

// ---- the small map: where on the island we are ---------------------------------------------------------------------------------
const mini = { dirty: true, img: null, sea: 1e9 };
function drawMini() {
  const cv = $('mini-c'), g = cv.getContext('2d'), W = cv.width, H = cv.height, I = META.island, clon = cam.x / META.kmPerDegLon + META.lon0;
  const show = cam.dist < 160 && mi >= 0 && clon > I.lonW && clon < I.lonW + I.w * I.dLon; $('mini').hidden = !show; if (!show) return; // the small map shows the island only
  if (!mini.img || Math.abs(mini.sea - seaNow) > 1.5) {
    mini.img = g.createImageData(W, H); mini.sea = seaNow; const d = mini.img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const h = HI[Math.min(I.h - 1, Math.floor((y + .5) / H * I.h)) * I.w + Math.min(I.w - 1, Math.floor((x + .5) / W * I.w))], k = (y * W + x) * 4; if (h > seaNow) { d[k] = 255; d[k + 1] = 255; d[k + 2] = 255; d[k + 3] = 225; } else { d[k] = 110; d[k + 1] = 170; d[k + 2] = 205; d[k + 3] = h > seaNow - 200 ? 70 : 34; } }
  }
  g.putImageData(mini.img, 0, 0);
  const px = (lon) => (lon - I.lonW) / (I.w * I.dLon) * W, py = (lat) => (I.latN - lat) / (I.h * I.dLat) * H;
  g.fillStyle = 'rgba(70,180,216,.55)'; for (const P of patches) if (P.w > .05) { g.beginPath(); g.arc(px(P.lon), py(P.lat), Math.max(2.5, P.r / (I.w * I.dLon * META.kmPerDegLon) * W), 0, 6.3); g.fill(); }
  const lon = cam.x / META.kmPerDegLon + META.lon0, lat = -cam.z / META.kmPerDegLat + META.lat0, x = px(lon), y = py(lat);
  g.strokeStyle = '#1c84b8'; g.lineWidth = 1.5; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 6, y); g.lineTo(x, y + 6); g.lineTo(x - 6, y); g.closePath(); g.fill(); g.stroke();
  const m = MEMORIES[mi], q9 = m.steps[si]; $('mini-t').textContent = (q9 && q9.kick) || (m.where ? m.where[0] : '');
}

// ---- frame ---------------------------------------------------------------------------------------------------------------------
let hover = false, cardTop = 1e4, last = performance.now(), roT = 0, shoresStep = false, shoresUser = false, rise = null, fps = 30;
// years before today for a sea level, read back from the same curve as the memories (SEA_NOTE): for the running date while the sea comes up
const SEA_YEARS = [[-134, 21000], [-62, 12000], [-40, 10000], [-13, 8000], [-4, 6500], [0, 2500]];
const yearsAt = (lv) => { let i = 0; while (i < SEA_YEARS.length - 2 && SEA_YEARS[i + 1][0] < lv) i++; const a = SEA_YEARS[i], b = SEA_YEARS[i + 1]; return lerp(a[1], b[1], clamp((lv - a[0]) / (b[0] - a[0]), 0, 1)); };
function frame(now) {
  requestAnimationFrame(frame); const real = (now - last) / 1000, dt = Math.min(.25, real) * RATE; last = now; realDt = Math.min(.25, real); U.uTime.value += realDt; if (cine) cine.tick(); // on a slow machine the story keeps real time (up to 4 pictures a second)
  if (real > 0 && real < 2) fps = fps * .95 + .05 / Math.max(.005, real - work9 / 1000); work9 = 0; /* (film edition: the time spent on making the next scene ready does not count: the size of the picture is judged by the drawing) */
  if (!PR_FIX && started && !document.hidden && real > 0 && real < 1) { // under 27 pictures a second for 1.5 s: a fifth smaller, down to 0.6; over 50 for 6 s: larger again, but not for 30 s after a step down
    prHold -= real; prSlow = fps < 27 ? prSlow + real : 0; prFast = fps > 50 ? prFast + real : 0; let next = prNow;
    if (prSlow > 1.5 && prHold <= 26 && prNow > .6) { next = Math.max(.6, prNow * .8); prHold = 30; } else if (prFast > 6 && prHold <= 0 && prNow < PR_TOP) { next = Math.min(PR_TOP, prNow * 1.15); prHold = 6; }
    if (next !== prNow) { prNow = next; prSlow = prFast = 0; renderer.setPixelRatio(prNow); }
  }
  if (rise) { // the sea is shown coming up again from an earlier coast: first back to that coast, then slowly up, the date running with it
    rise.t += dt; const k = clamp((rise.t - 1.6) / rise.secs, 0, 1);
    seaNow = rise.t < 1.6 ? lerp(seaNow, rise.from, 1 - Math.exp(-dt / .3)) : lerp(rise.from, seaTarget, k * k * (3 - 2 * k));
    $('year').textContent = nf(Math.round(yearsAt(seaNow) / 100) * 100) + ' years ago'; if (cine) cine.when($('year').textContent);
    if (k >= 1) { $('year').textContent = rise.label; if (cine) cine.when(rise.label); rise = null; }
  } else { const ks = 1 - Math.exp(-dt / (Math.abs(seaTarget - seaNow) > 300 ? 1.6 : 1.1)); seaNow = Math.abs(seaTarget - seaNow) < .05 ? seaTarget : lerp(seaNow, seaTarget, ks); }
  U.uSea.value = seaNow; U.uDeep.value = lerp(U.uDeep.value, deepTarget, 1 - Math.exp(-dt / .8)); U.uSalt.value = lerp(U.uSalt.value, saltTarget, 1 - Math.exp(-dt / 1.2));
  U.uDropN.value = Math.abs(dropTarget - U.uDropN.value) < .5 ? dropTarget : lerp(U.uDropN.value, dropTarget, 1 - Math.exp(-dt / 1.5));
  const shores = (shoresStep || shoresUser) && deepTarget < .5 ? 1 : 0; U.uShoreOn.value = lerp(U.uShoreOn.value, shores, 1 - Math.exp(-dt / .7)); $('shores').hidden = !shores;
  stepStory(dt); stepCamera(dt); land9(); stepScene(dt); stepPatches(dt); stepArrows(dt); stepGlyphs(dt); placeLabels();
  if ((roT += dt) > .2) { roT = 0; readout(); drawMini(); mini.box = $('mini').hidden ? null : $('mini').getBoundingClientRect(); cardTop = cine && cine.on ? cine.free[1] + 26 : look && look.on ? $('timeline').getBoundingClientRect().top : cardOpen ? $('card').getBoundingClientRect().top : innerHeight; if (look) look.tick(pos9()); }
  prepare9(dt); draw9();
}
const pos9 = () => (mi < 0 ? 0 : (mi + (si + clamp(stepT / stepDur, 0, 1)) / MEMORIES[mi].steps.length) / MEMORIES.length); // how far the film has come, from 0 to 1
function readout() {
  const lon = cam.x / META.kmPerDegLon + META.lon0, lat = -cam.z / META.kmPerDegLat + META.lat0; let t = lat.toFixed(2) + '° N  ' + lon.toFixed(2) + '° E  ·  ' + (cam.dist < 1 ? Math.round(cam.dist * 1000) + ' m' : Math.round(cam.dist) + ' km');
  if (U.uDeep.value > .5) t += ''; else if (Math.abs(seaNow) >= 1) t += '\nSea ' + Math.round(Math.abs(seaNow)) + ' m ' + (seaNow < 0 ? 'below' : 'above') + ' today\'s  ·  island about ' + nf(fmtArea(seaNow)) + ' km²';
  $('readout').textContent = t; if (cine) cine.note(t.indexOf('\n') > 0 ? t.slice(t.indexOf('\n') + 1) : '');
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); for (const L of labels) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; } }
function bindUi() {
  $('play').onclick = () => { if (look && look.on) { look.back(); return; } if (mi === MEMORIES.length - 1 && si === MEMORIES[mi].steps.length - 1 && !playing) go(0, 0); setPlaying(!playing); };
  $('next').onclick = () => next(); $('prev').onclick = () => prev(); $('return').onclick = () => toNicosia();
  $('recentre').onclick = () => flyTo(view({ lon: 33.25, lat: 35.02, dist: 400, pitch: 52, head: 0 }));
  const sb = $('shores-btn'); sb.onclick = () => { shoresUser = !shoresUser; sb.setAttribute('aria-pressed', shoresUser ? 'true' : 'false'); };
  $('shores').innerHTML = '<b>The coast through time</b>' + SHORES.map((s) => '<span><i style="background:' + s[2] + '"></i>' + nf(s[0]) + ' years ago <em>sea ' + (-s[1]) + ' m lower</em></span>').join('') + '<span><i class="dash"></i>today</span>';
  const card = $('card'); card.querySelector('.c-src').onclick = () => { const b = card.querySelector('.c-srcs'); b.hidden = !b.hidden; };
  card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; }); card.addEventListener('pointerleave', () => { hover = false; });
  const about = $('about'); $('about-btn').onclick = () => { about.hidden = false; }; about.addEventListener('click', (e) => { if (e.target === about || e.target.closest('.ax')) about.hidden = true; });
  $('ab-relief').textContent = META.attribution + ' The land is from a survey by radar from space (about 30 m, shown here at about 230 m).'; $('ab-sea').textContent = SEA_NOTE;
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if (look && look.key(e)) return;
    if (e.key === ' ') { e.preventDefault(); $('play').click(); } else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); else if (e.key === 'c' || e.key === 'C' || e.key === 'Home') $('recentre').click();
    else if (e.key === 'f' || e.key === 'F') act9('full');
    else if (e.key === 'Escape') { if (cine && cine.on) setPlaying(false); else if (!about.hidden) about.hidden = true; else if (!card.querySelector('.c-srcs').hidden) card.querySelector('.c-src').click(); }
  });
  addEventListener('resize', resize);
}
// film edition: what the controls in the picture do
function act9(k) {
  if (k === 'pause') setPlaying(false);
  else if (k === 'prev') { if (mi > 0) go(mi - 1, 0); }
  else if (k === 'next') { if (mi < MEMORIES.length - 1) go(mi + 1, 0); else toNicosia(); }
  else if (k === 'speed') { RATE = RATE >= 4 ? 1 : RATE * 2; cine.speed(RATE > 1 ? 'Speed \u00d7' + RATE : 'Speed'); }
  else if (k === 'look') { if (cine && cine.on) { cardD = .53; cardL = 0; } look.enter(); }
  else if (k === 'sources') { setPlaying(false); $('card').querySelector('.c-srcs').hidden = false; }
  else if (k === 'full') { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* not allowed here */ } }
}

// ---- music: the piece the city plays for its oldest period. A finished recording, nothing computed; named under "How this is drawn".
// Button and key M; the choice is the one remembered by the city page (nicosia-sound); ?sound=0 leaves it out.
function bindSound() {
  if (Q.get('sound') === '0') return;
  const btn = $('snd'); btn.hidden = false; let on = true, vol = 0, going = false; try { on = localStorage.getItem('nicosia-sound') !== 'off'; } catch (e) { /* nothing kept */ }
  // film edition (owner, 23.12.2026: "put the music of 2026 for this cyprus film"): the two pieces the city plays for its newest years, one after the other (film/sound.js, the period after 1960)
  const LIST9 = ['skyward.mp3', 'hiraeth.mp3']; let li9 = 0; const a = new Audio('assets/sound/' + LIST9[0]); a.loop = false; a.preload = 'none'; a.volume = 0;
  a.addEventListener('ended', () => { li9 = (li9 + 1) % LIST9.length; a.src = 'assets/sound/' + LIST9[li9]; if (on && going) a.play().catch(() => { going = false; }); });
  const paint = () => { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.title = on ? 'Music is on (M)' : 'Music is off (M)'; };
  const tryPlay = () => { if (on && !going) a.play().then(() => { going = true; }).catch(() => { /* the browser waits for a first click */ }); };
  setInterval(() => { const target = on && going && !leaving ? .3 : 0; vol += clamp(target - vol, -.02, .008); a.volume = clamp(vol, 0, 1); if (!on && vol <= 0 && going) { a.pause(); going = false; } }, 100);
  btn.onclick = () => { on = !on; try { localStorage.setItem('nicosia-sound', on ? 'on' : 'off'); } catch (e) { /* nothing kept */ } paint(); tryPlay(); };
  addEventListener('pointerdown', tryPlay); addEventListener('keydown', (e) => { if (e.key === 'm' || e.key === 'M') btn.click(); else tryPlay(); });
  paint(); tryPlay();
}

async function start() {
  status('Reading the relief of the island', .08);
  META = await (await fetch('data/cyprus_relief.json?v=2612281548')).json(); status('Reading the sea floor', .25);
  const buf = await (await fetch('data/cyprus_relief.bin?v=' + META.built)).arrayBuffer(), I = META.island, R = META.region;
  if (buf.byteLength < (I.w * I.h + R.w * R.h) * 2) throw new Error('The relief file is incomplete.');
  HI = new Int16Array(buf, 0, I.w * I.h); HR = new Int16Array(buf, I.w * I.h * 2, R.w * R.h);
  status('Drawing the island in white lines', .55); await new Promise((r) => setTimeout(r, 30));
  await buildTerrain(); buildPatches(); await breath9(); buildTicks(); bindPointer(); bindUi(); bindSound(); await breath9(); resize();
  DIVIDE.forEach((p, i) => U.uDiv.value[i].set(toX(p[0]), toZ(p[1])));
  // for the close-up scenes: two ground textures of the city, and light on the things that stand there (the land itself is drawn by its own shader)
  for (const [u, f] of [['uG1', 'ground_dry_grass/withered_grass_diffuse_1k.jpg'], ['uG2', 'ground_dry_earth/dry_ground_01_diffuse_1k.jpg']]) { const t = bare9(f); U[u].value = t; PHOTOS9.push(t); } // film edition: the kit has these two photographs already
  // film edition: a lower, warmer sun that throws shadows over the place the camera is at (a square of 150 m), and less light from the sky, so that a shadow is a shadow
  scene.add(new THREE.HemisphereLight(0xf4f8ff, 0xb9a98a, 1.25)); const sun = new THREE.DirectionalLight(0xffe9c8, 2.6); sun.position.copy(SUN_DIR); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); { const sc = sun.shadow.camera; sc.left = sc.bottom = -.075; sc.right = sc.top = .075; sc.near = .02; sc.far = .6; sc.updateProjectionMatrix(); } sun.shadow.bias = -.00002; sun.shadow.normalBias = .00004; SUN = sun;
  Object.assign(cam, view({ lon: 33.25, lat: 35.02, dist: 560, pitch: 60, head: -90 })); seaNow = seaTarget = 2600; U.uDeep.value = deepTarget = 1;
  { const m0 = Q.has('m') ? MEMORIES.find((m) => m.id === Q.get('m')) : null, s0 = m0 ? m0.steps[clamp(+Q.get('s') || 0, 0, m0.steps.length - 1)] : null; if (s0) { seaNow = seaTarget = s0.sea || 0; U.uDeep.value = deepTarget = s0.deep ? 1 : 0; } } // film edition: a page opened at a memory starts with that memory's sea (it began under 2,600 m of water and drained in the first seconds)
  cine = createCinema({ KINDS, STATUS, ERAS, list: MEMORIES, act: act9, getPos: pos9, rate: () => RATE }); if (RATE > 1) cine.speed('Speed \u00d7' + RATE);
  look = createLook({ MEMORIES, KINDS, ERAS, cam, camera, go, setPlaying, flyTo, view, addLabel, dropLabels, short: short9, labels: () => labels, get mi() { return mi; }, get si() { return si; }, get playing() { return playing; }, get closeup() { return closeup; }, get flight() { return flight; },
    stopFlight: () => { flight = null; free = true; }, hurry: (s) => { if (flight) flight.d = Math.min(flight.d, s); }, wait: (s) => { waitCam = s; stepT = 0; }, lastView: () => lastView, sources: () => { $('card').querySelector('.c-srcs').hidden = false; },
    groundY: (x, z) => Math.max(groundH(x / META.kmPerDegLon + META.lon0, -z / META.kmPerDegLat + META.lat0), seaNow) * ex() * .001,
    toScene: (x, z) => { const th = closeup.K.group.rotation.y, cs = Math.cos(th), sn = Math.sin(th), wx = (x - closeup.fx) * 1000, wz = (z - closeup.fz) * 1000; return [wx * cs - wz * sn, wx * sn + wz * cs]; },
    worldOf: (L) => { const r = turn9(closeup, L.at[0], L.at[2]); return new THREE.Vector3(closeup.fx + r[0] / 1000, (closeup.h + (closeup.S.lift || 0) + L.at[1]) * .001, closeup.fz + r[1] / 1000); } });
  // film edition: the programs of the land, of the sign over a place and of the arrows, and those most scenes share, are worked out beside the page while the opening picture moves. Whatever is
  // ready soon after the land (at most two and a half seconds on a first visit, half of that later) is also used once, with the photographs that have come, still behind the opening picture: each first use stops the picture for a moment
  { const m0 = MEMORIES[Math.max(0, MEMORIES.findIndex((m) => m.id === Q.get('m')))], g0 = buildGlyph(m0.glyph || 'fort', THREE, { LineSegments2, LineSegmentsGeometry, LineMaterial }), a0 = new THREE.Mesh(new THREE.BufferGeometry(), ARROW_MAT());
    scene.add(g0.root, a0); await breath9(); const land = renderer.compileAsync(scene, camera); keep9(); scene.remove(g0.root, a0); // (this sign and this arrow are not shown and not thrown away: with the last of its kind three.js forgets the program, and the next arrow would wait for it again)
    idle9 = common9(); const step = () => { try { const r = idle9.next(); if (r.done) idle9 = null; return r.value; } catch (e) { console.error(e); idle9 = null; return 0; } };
    while (idle9 && step() === 2) await breath9(); near9 = landNear9(); near9.next(); const t0 = performance.now(); await land; const most = performance.now() - t0 > 1200 ? 2500 : 1200; stepCamera(0); draw9(); await breath9();
    for (const t = performance.now(); idle9 && performance.now() - t < most; await breath9()) { photo9(0); if (step() === 1) draw9(); } }
  $('mini-c').getContext('2d'); status('Ready', 1); paintTicks(); last = performance.now(); requestAnimationFrame(frame);
  window.__beforeStarted = true;
  window.__before = { go, next, prev, setPlaying, state: () => ({ form: closeup ? closeup.form : -1, old: ghost ? ghost.form : -1, place: closeup ? closeup.key : '', next9: ready9 ? ready9.key + (ready9.made ? ' made' : '') : '', words: !!(cine && cine.on) && !subAt && !cineArr, mi, si, playing, stepT, stepDur, waitCam, sea: seaNow, dist: cam.dist, labels: labels.length, arrows: arrows.length, patches: patches.filter((p) => p.w > .5).length, flight: !!flight, drop: Math.round(U.uDropN.value), shores: +U.uShoreOn.value.toFixed(2), fps: Math.round(fps), pr: +prNow.toFixed(2) }), cam, MEMORIES, renderer, U, get look() { return look; } };
  const first = Math.max(0, MEMORIES.findIndex((m) => m.id === Q.get('m')));
  // for building scenes: ?m=<memory>&scene=<name> shows that scene at the memory's place; then __before.near(dx, dz, distance m, pitch, heading, look m, open ground 0/1) sets a close view
  if (Q.get('scene')) MEMORIES[first].scene = Q.get('scene');
  window.__before.near = (dx, dz, dist, pitch, head, look, cut) => { if (closeup) closeup.cutOn = !!cut; flyTo(view({ near: [dx, dz], dist: dist / 1000, pitch, head: head || 0, look: look || 0 }), 2.5); return closeup ? closeup.form : -1; };
  window.__before.sceneState = () => (closeup ? { form: closeup.form, cut: closeup.cut, dist: cam.dist } : null);
  window.__before.dbg = () => { const c = closeup || ghost, o = { sun: SUN ? [SUN.intensity, SUN.visible, SUN.castShadow, SUN.position.toArray().map((v) => +v.toFixed(4)), SUN.target.position.toArray().map((v) => +v.toFixed(4))] : null, scene: c ? [c.key, +c.form.toFixed(2), +c.cut.toFixed(2), c.K.group.visible, c.K.group.position.toArray().map((v) => +v.toFixed(4)), c.K.group.scale.x] : null, ex: U.uEx.value, lights: scene.children.filter((x) => x.isLight).map((x) => [x.type, x.intensity, x.visible]) }; return o; }; // for tests
  window.__before.y9 = (x, z) => (closeup ? closeup.S.yAt(x, z) : null); // for tests: the height of the ground of the open scene
  window.__before.K9 = () => (closeup ? closeup.K : null); window.__before.camera9 = camera;
  window.__before.top9 = () => { if (!closeup) return null; const K = closeup.K, T = K.THREE, inv = K.group.matrixWorld.clone().invert(), v = new T.Vector3(), M = new T.Matrix4(), over = []; let hi = -1e9; const top = K.form.uHigh.value, given = closeup.S.top || 4; K.group.updateMatrixWorld(true);
    K.group.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o === closeup.shG || o.userData.shadow || !o.geometry || !o.geometry.attributes.position || o.isSkinnedMesh) return; const m = [].concat(o.material)[0]; if (!m || !m.customProgramCacheKey || !/formed/.test(String(m.customProgramCacheKey()))) return; const p = o.geometry.attributes.position; M.multiplyMatrices(inv, o.matrixWorld); let y = -1e9, n = 0; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); if (v.y > y) y = v.y; if (v.y > top + 2) n++; } if (y > hi) hi = y; if (n) over.push([+y.toFixed(1), n, p.count, o === K.ground9 ? 'GROUND' : o.geometry.type, o.visible ? 1 : 0]); });
    over.sort((x, y) => y[0] - x[0]); return { top: +top.toFixed(1), given, highest: +hi.toFixed(1), cut: over.length, at: over.slice(0, 5) }; }; /* for tests: what of the open scene lies above its top and is therefore never drawn (things drawn as copies stay and hang in the air) */
 window.__before.key9 = () => (closeup ? closeup.key : null); window.__before.memories = () => MEMORIES.map((m) => ({ id: m.id, near: m.steps.map((st) => !!(st.cam && st.cam.near)) })); /* for the tests */ window.__before.town9 = () => { const L = closeup && closeup.K.town9 || [], bad = []; let worst = 0, off = 0, plain = 0; for (const [x, z, l, w, h, ry, y, y0, yAt, yF] of L) { if (yAt === yF) plain++; else off = Math.max(off, Math.abs(yAt(x, z) - yF(x, z))); const cs = Math.cos(ry), sn = Math.sin(ry); let lo = 1e9, hi = -1e9; for (let a = -.5; a <= .5; a += .125) for (let b = -.5; b <= .5; b += .125) { const g = yAt(x + cs * a * l + sn * b * w, z - sn * a * l + cs * b * w); if (g < lo) lo = g; if (g > hi) hi = g; } if (y0 > lo + .02) { bad.push([Math.round(x), Math.round(z), +(y0 - lo).toFixed(2)]); worst = Math.max(worst, y0 - lo); } } bad.sort((p, q) => q[2] - p[2]); return { houses: L.length, hanging: bad.length, worst: +worst.toFixed(2), at: bad.slice(0, 6), drawn_off: +off.toFixed(2), not_on_a_net: plain }; }; // for tests: houses of the open scene whose walls end above the lowest ground under them
  window.__before.tog = (k) => { const c = closeup || ghost; if (!c) return -1; let n = 0; c.K.group.traverse((o) => { if (k === 'sheet' && o === c.shG) { o.visible = !o.visible; n++; } if (k === 'blob' && o.userData.shadow) { o.material.visible = !o.material.visible; n++; } if (k === 'recv' && o.isMesh && o !== c.shG && !o.userData.shadow) { o.receiveShadow = !o.receiveShadow; for (const mm of [].concat(o.material)) mm.needsUpdate = true; n++; } if (k === 'ao' && o.isMesh) for (const mm of [].concat(o.material)) if (mm.aoMap) { mm.aoMapIntensity = mm.aoMapIntensity ? 0 : 1.15; n++; } }); return n; }; // for tests
  setTimeout(() => { $('loading').classList.add('done'); go(first, +Q.get('s') || 0, { fast: Q.has('m') }); started = true; renderer.debug.checkShaderErrors = false; if (Q.get('play') !== '0') setPlaying(true); }, 500); // (the map is drawn by now: reading back the log of each later drawing program made the page wait for it)
}
start().catch(fail);
