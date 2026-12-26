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
