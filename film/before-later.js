// ISLAND FILM (26.12.2026): memories of the film's own, told after the last memory of the shared story (city/before-data.js is not changed).
// Owner, 26.12.2026: "these ancient sites have been found and analyzed, please reconstruct them as accurately as possible, for example Salamis had an amphitheatre and a gymnasium and
// baths and were all grand, same for the other sites"; "try to reconstruct these sites to their old glory days ... so people can dream while looking at them".
// Each town is shown as the excavations found it, whole, at the date of its great buildings, never beside the scenes of an earlier century.
const c = (lon, lat, dist, pitch = 52, head = 0) => ({ lon, lat, dist, pitch, head });
export const LATER_ERA = { id: 'later', name: 'The towns of the kings in their great days' };
export const LATER = [
  {
    id: 'later-salamis', year: 200, when: 'About AD 200', era: 'later', kind: 'settle', status: 'verified',
    title: 'Salamis in its great days', short: 'Salamis under Rome',
    places: [{ name: 'Salamis', lon: 33.9068, lat: 35.1781, r: 6 }],
    where: ['Salamis', 'On the east coast, north of today\'s Famagusta.'],
    steps: [
      { text: 'Nine hundred years after the kings with their chariots, Salamis is a town of the Roman empire. This is how its ruins stood when they were whole.', cam: c(33.78, 35.13, 110, 50), sea: 0, upto: 1 },
      { text: 'At the northern edge of the town stand its great buildings: the gymnasium with its baths, the amphitheatre and the theatre.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'The theatre is built up from flat ground on walls and vaults: more than fifty rows of seats for about 15,000 people, before a stage wall two storeys high.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'In the gymnasium the young men train in a court of sand, 50 m long, ringed by columns. The tallest stand on the east side, with a pool at each end of their walk.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'Statues of marble stand along its walks. The diggers found many of them, and set them up round the northern pool, where visitors see them today.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'Behind them are the baths: long halls under vaults, heated from below the floor, their round ends turned to the sea.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'In the town itself the forum runs for 217 m between two rows of columns 8 m high, with shops behind them, up to the temple of Zeus.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'Water comes on an aqueduct from the great spring of Chytroi, 56 km away, into a vaulted reservoir at the head of the forum.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'In AD 332 and 342 earthquakes throw these buildings down. The town is built again, and the columns of white marble that stand in the gymnasium today are set up then.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
    ],
    recorded: 'the gymnasium with its baths, the theatre, the amphitheatre, the forum with the temple of Zeus, the reservoir and the aqueduct of Roman Salamis, as excavated since 1890; the earthquakes of AD 332 and 342 and the rebuilding after them.',
    assumed: 'in the close views: see the notes of the scene (heights, roofs, houses and streets, the form of the amphitheatre).',
    sources: [],
  },
  {
    id: 'later-constantia', year: 600, when: 'About AD 600', era: 'later', kind: 'settle', status: 'verified',
    title: 'Salamis built again', short: 'Salamis built again',
    places: [{ name: 'Salamis', lon: 33.9068, lat: 35.1781, r: 6 }],
    where: ['Salamis', 'On the east coast, north of today\'s Famagusta.'],
    steps: [
      { text: 'In AD 332 and 342 earthquakes throw Salamis down. The town is built again and becomes Christian. This is the Salamis whose ruins visitors walk through today, as it stood about AD 600.', cam: c(33.78, 35.13, 110, 50), sea: 0, upto: 1 },
      { text: 'The old gymnasium is now the baths of the town. Columns of white marble taken from fallen buildings stand round its court and carry arches; the floor is of cut marble in colours.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'Against the north hall of the baths three great half arches are built to hold up its wall, of stones from the old colonnade. They stand to this day.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'A street 4.5 m wide runs from the baths to the theatre, between columns taken from the theatre\'s stage wall. The theatre itself is left as a ruin and a quarry.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'The greatest church of the town is that of Saint Epiphanius, built with seven aisles. A tomb lined with marble at its east end is taken to be the saint\'s.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'By the sea stands another church with its courts, 152 m long from end to end: a fountain under eight columns, three aisles, and small baths with a round floor of cut marble.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'Near the shore stands a rich house of the late 400s: an inner court, rooms on two floors with hunting scenes in white plaster, and a great hall with a round end.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1 },
      { text: 'When the town is ruined in the 600s, the house becomes a farm, and an oil mill is set up in the round end of its great hall. That is why visitors know the ruin as the building with the oil mill.', cam: c(33.9068, 35.1781, 60, 46), sea: 0, upto: 1, when: 'After AD 647' },
    ],
    recorded: 'the baths with their marble columns and their three great arches, the street of columns, the ruined theatre, the churches of Saint Epiphanius and of Campanopetra, the rich house and its later oil mill, as excavated at Salamis since 1882.',
    assumed: 'in the close views: see the notes of the scene (heights, the sizes of the arches, the look of the oil mill, houses and streets).',
    sources: [],
  },
  {
    id: 'later-kourion', year: 200, when: 'About AD 200', era: 'later', kind: 'settle', status: 'verified',
    title: 'Kourion in its great days', short: 'Kourion under Rome',
    places: [{ name: 'Kourion', lon: 32.88598, lat: 34.66526, r: 6 }],
    where: ['Kourion', 'On the south coast, near today\'s Episkopi, on a hill above the sea.'],
    steps: [
      { text: 'About AD 200 Kourion is a town of the Roman empire on the south coast of Cyprus. It stands on top of a flat hill nearly 100 m high, with cliffs down to the sea.', cam: c(32.9, 34.5, 110, 50), sea: 0, upto: 1 },
      { text: 'On the edge of the hill, above the sea, stands the theatre: seats in a half circle 62 m across, for about 3,500 people. The wall behind the stage rises as high as the seats.', cam: c(32.88598, 34.66526, 60, 46), sea: 0, upto: 1 },
      { text: 'The way up to the town from the south-east is a broad ramp that climbs from the fields. Half way up the cliff beside it, the doors of tombs cut into the rock look down on the road.', cam: c(32.88598, 34.66526, 60, 46), sea: 0, upto: 1 },
      { text: 'In the middle of the town is the agora, which has just been built: a court of stone slabs with columns of marble on three sides, and shops behind the long east walk.', cam: c(32.88598, 34.66526, 60, 46), sea: 0, upto: 1 },
      { text: 'Almost a kilometre west of the town, beside the road to the sanctuary of Apollo, lies the stadium: a track 217 m long, with seven rows of stone seats on a thick wall, for about 6,000 people.', cam: c(32.88598, 34.66526, 60, 46), sea: 0, upto: 1 },
      { text: 'Today the seats of the theatre have been rebuilt and only the foundations of its stage are left, so visitors look out over the sea. About AD 200 the stage wall closed that view.', cam: c(32.88598, 34.66526, 60, 46), sea: 0, upto: 1 },
    ],
    recorded: 'the theatre, the road up from the fields with the rock-cut tombs beside it, the agora with its porticoes and the stadium of Roman Kourion, as excavated.',
    assumed: 'in the close views: see the notes of the scene (heights, roofs, the line of the town wall, houses and streets).',
    sources: [],
  },
  {
    id: 'later-paphos', year: 200, when: 'About AD 200', era: 'later', kind: 'settle', status: 'verified',
    title: 'Paphos in its great days', short: 'New Paphos under Rome',
    places: [{ name: 'New Paphos', lon: 32.4071415, lat: 34.7602502, r: 6 }, { name: 'Tombs of the Kings', lon: 32.4049437, lat: 34.7759447, r: 5 }],
    where: ['New Paphos', 'On the south-west coast, in today\'s Kato Paphos.'],
    steps: [
      { text: 'At the end of the 4th century BC a new town is founded on the coast of Paphos, with a wall, straight streets and a harbour. About AD 200 it is the capital of the Roman island.', cam: c(32.55, 34.86, 110, 50), sea: 0, upto: 2 },
      { text: 'The town lies on a low headland by the sea. A wall runs round it, and two long stone moles close its harbour.', cam: c(32.4071415, 34.7602502, 60, 46), sea: 0, upto: 2 },
      { text: 'At its heart stand the odeon, a small theatre under a roof, 47 m across, and beside it the market square: 95 m on each side, ringed by walks of grey granite columns with white capitals.', cam: c(32.4071415, 34.7602502, 60, 46), sea: 0, upto: 2 },
      { text: 'On the hill at the north-east edge of town the great theatre is cut into the rock: about 90 m across, more than 8,500 seats, and a stage building of two storeys faced with marble.', cam: c(32.4071415, 34.7602502, 60, 46), sea: 0, upto: 2 },
      { text: 'The rich live in the south-west. The House of Dionysos, just finished, covers about 2,000 square metres round a court of columns, and its floors show hunting scenes in coloured stone.', cam: c(32.4071415, 34.7602502, 60, 46), sea: 0, upto: 2 },
      { text: 'Outside the wall, on the rock by the sea north of the town, lie the Tombs of the Kings: courts sunk into the stone, each ringed by porticoes of Doric columns.', cam: c(32.4049437, 34.7759447, 60, 46), sea: 0, upto: 2 },
      { text: 'In the 4th century earthquakes throw these buildings down. At Kato Paphos today the lower rows of the odeon stand again: the Department of Antiquities has put them back.', cam: c(32.4071415, 34.7602502, 60, 46), sea: 0, upto: 2 },
    ],
    recorded: 'the odeon, the agora, the theatre on Fabrika hill, the House of Dionysos, the Villa of Theseus and the House of Orpheus, the town wall and the harbour of New Paphos and the Tombs of the Kings, as excavated and surveyed since the 1960s; the earthquakes of the 4th century AD.',
    assumed: 'in the close views: see the notes of the scene (heights, roofs, houses and streets, the pictures of the floors).',
    sources: [],
  },
  {
    id: 'later-return', year: 201, when: 'After the kings', era: 'later', kind: 'political', status: 'verified',
    title: 'Back to Ledra', short: 'Back to Ledra',
    places: [{ name: 'Ledra', lon: 33.364, lat: 35.172, r: 7 }],
    where: ['Ledra', 'Where Nicosia stands today.'],
    steps: [
      { text: 'From the great days of the kings\' towns the archive now returns to one of them: Ledra, the town that became Nicosia.', cam: c(33.364, 35.19, 60, 46), sea: 0, upto: 1, labels: [[33.364, 35.172, 'Ledra, later Nicosia', 'pin']] },
    ],
    recorded: 'that Ledra, named on the list of the ten kings, stood where Nicosia stands today.',
    assumed: 'the size of the lit patch.',
    sources: [],
  },
];
