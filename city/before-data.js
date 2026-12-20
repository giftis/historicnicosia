// "Before Ledra": the memories of the island before the name Ledra is written down (web/before.html, engine in before.js).
// Every sentence follows a source read on 2026-12-20; the quotes are copied. What is drawn but not recorded is named under "assumed".
// Rules: docs/SOURCING.md. Notes and open points: docs/BEFORE-LEDRA.md.
//
// year: negative = BC; deep time in years before today as a negative number below -100000 (shown as "... years ago").
// places: patches of the island that this memory unlocks (r in km). cam: lon, lat, distance (km), pitch (deg), heading (deg, 0 = north up).
// sea: metres against today's sea level. Values from 21,000 years ago on follow the global curve of Lambeck et al. 2014 (see SEA_NOTE).

export const KINDS = {
  earth: ['#6f8fa8', 'The island'], crossing: ['#cf62c8', 'Crossing'], settle: ['#e2a024', 'Settlement'], life: ['#1fb5a2', 'Daily life'],
  trade: ['#bda72c', 'Trade'], disaster: ['#ea4a52', 'Disaster'], political: ['#3f86ea', 'Politics'], writing: ['#9672ec', 'Writing'],
};
export const STATUS = {
  verified: [4, 'Verified', 'two independent sources agree'], 'single-source': [2, 'One source', 'one usable source'],
  disputed: [3, 'Sources disagree', 'the sources disagree: both views are given'], conjectural: [1, 'Reconstruction', 'known to have happened; the picture is a reconstruction'],
};
export const SEA_NOTE = 'Sea level: global average after Lambeck and others 2014 (134 m below today 21,000 years ago, as stated there; the later values are read from their rates of rise and are good to about 10 m). The sea floor comes from 1.8 km data, so drowned coasts are approximate. Land movement is not counted.';
export const SKETCH_NOTE = 'Sketch only: today\'s relief with the sea raised. The true outline of the land at that time is not known in detail.';

const c = (lon, lat, dist, pitch = 52, head = 0) => ({ lon, lat, dist, pitch, head });
const ISLE = c(33.25, 35.02, 400), WIDE = c(33.7, 35.25, 640, 56);
const GSD = { title: 'Geology of Cyprus: introduction', by: 'Geological Survey Department, Republic of Cyprus', url: 'https://www.moa.gov.cy/moa/gsd/gsd.nsf/page45_en/page45_en?OpenDocument', tier: 3 };
const LAMBECK = { title: 'Sea level and global ice volumes from the Last Glacial Maximum to the Holocene', by: 'K. Lambeck, H. Rouby, A. Purcell, Y. Sun, M. Sambridge', year: 2014, where: 'PNAS 111 (43), 15296-15303', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4217469/', tier: 2 };

export const ERAS = [
  { id: 'making', name: 'The making of the island' }, { id: 'ice', name: 'An island without people' }, { id: 'first', name: 'The first people' },
  { id: 'farmers', name: 'The first farmers' }, { id: 'copper', name: 'The age of copper' }, { id: 'bronze', name: 'The Bronze Age' }, { id: 'kingdoms', name: 'The kingdoms' },
];

export const MEMORIES = [
  {
    id: 'sea-floor', year: -92e6, when: '92 million years ago', era: 'making', kind: 'earth', status: 'single-source',
    title: 'There is no island yet', short: 'No island yet',
    where: ['Under the sea', 'The dashed line shows where the coast of Cyprus is today. Nothing of it exists yet.'],
    steps: [
      { text: 'About 92 million years ago there is no island here, only sea.', cam: ISLE, sea: 2600, deep: 1, labels: [[32.87, 34.93, 'Troodos, still to come', 'ghost']] },
      { text: 'The rock that will become the Troodos mountains is forming as ocean floor, several kilometres under the water.', cam: c(32.95, 34.95, 250, 48), sea: 2600, deep: 1, labels: [[32.87, 34.93, 'Ocean floor forming, several km down', 'note']] },
    ],
    recorded: 'the age of the Troodos rock (about 92 million years) and that it formed several kilometres below sea level.',
    assumed: 'nothing is drawn of the sea floor itself; the dashed outline is today\'s coast, for orientation.',
    sources: [
      { ...GSD, quote: 'an ophiolite complex, which was formed 92 million years ago, several kilometers below sea level.' },
      { title: 'Geology of Cyprus', by: 'Wikipedia, citing the Geological Survey Department', url: 'https://en.wikipedia.org/wiki/Geology_of_Cyprus', tier: 4, quote: 'This slab of oceanic lithosphere was formed around 90 million years ago' },
    ],
  },
  {
    id: 'island-rises', year: -6e6, when: '23 to 2 million years ago', era: 'making', kind: 'earth', status: 'conjectural',
    title: 'The island comes up out of the sea', short: 'The island rises',
    where: ['A sketch, not a map', SKETCH_NOTE],
    steps: [
      { text: 'In the Miocene, between about 23 and 5 million years ago, Troodos comes up out of the sea.', when: '23 to 5 million years ago', cam: ISLE, sea: 900, deep: 1, labels: [[32.87, 34.93, 'Troodos', 'note']] },
      { text: 'Between 6 and 5.3 million years ago the Mediterranean is cut off from the ocean. Gypsum and salt settle out of the shrinking sea.', when: '6 to 5.3 million years ago', cam: ISLE, sea: 450, deep: 1, salt: 1, labels: [[33.9, 34.45, 'Gypsum and salt', 'note']] },
      { text: 'Then the sea returns. Until about 2 million years ago it lays down the marl that is named after Nicosia: the ground the city stands on was sea floor.', when: '5.3 to 2 million years ago', cam: c(33.36, 35.12, 300, 50), sea: 230, deep: 1, labels: [[33.364, 35.175, 'Nicosia: under the sea', 'note']] },
      { text: 'About 2 million years ago Troodos and the Pentadaktylos range are pushed up sharply, and the island takes the shape we know.', when: '2 million years ago', cam: ISLE, sea: 0, deep: 1, labels: [[32.87, 34.93, 'Troodos', 'note'], [33.3, 35.3, 'Pentadaktylos', 'note']] },
    ],
    recorded: 'the order and the dates: Troodos above the sea in the Miocene; gypsum and salt 6 to 5.3 million years ago; the Nicosia marl 5.33 to about 2 million years ago; a sharp uplift of both ranges about 2 million years ago.',
    assumed: 'every outline in this memory. ' + SKETCH_NOTE,
    sources: [
      { title: 'Geological evolution of Cyprus', by: GSD.by, url: 'https://www.moa.gov.cy/moa/gsd/gsd.nsf/page46_en/page46_en?OpenDocument', tier: 3, quote: 'the Troodos Mountain emerging from the sea in Miocene time.' },
      { ...GSD, quote: 'a significant geological event took place between 6-5.3 million years ago, known as Messinian Salinity Crisis (MSC)' },
      { ...GSD, quote: 'marls and calcarenites of the Nicosia Formation (5.33 to approximately 2 million years ago)' },
      { ...GSD, quote: 'Finally, an abrupt uplift of the Troodos and Pentadaktylos Ranges took place about 2 million years ago.' },
    ],
  },
  {
    id: 'small-giants', year: -21000, when: '21,000 years ago', era: 'ice', kind: 'crossing', status: 'verified',
    title: 'An island of small hippos and small elephants', short: 'Small hippos, small elephants',
    where: ['Always an island', 'Even with the sea 134 m lower, deep water lies between Cyprus and the mainland. The dashed line is today\'s coast.'],
    steps: [
      { text: 'Cyprus is never joined to the mainland. Every animal on it has crossed the sea.', cam: WIDE, sea: -134 },
      { text: 'Elephants probably swim over from the south-east of Anatolia, 60 km at the least. How the hippos crossed is not known.', cam: WIDE, sea: -134, arrows: [{ from: [35.95, 36.3], to: [34.62, 35.72], bend: -0.12, label: 'Elephants, probably swimming: 60 km or more' }] },
      { text: 'Cut off, both grow small over the generations: the hippo about 70 cm tall and 130 kg, the elephant about 1 m and 200 kg.', cam: ISLE, sea: -134 },
      { text: 'This is the height of the last ice age. The sea stands about 134 m lower than today and the island is at its largest.', cam: ISLE, sea: -134, area: 1 },
    ],
    recorded: 'that Cyprus stayed an island at low sea level; the sizes of both animals; the swimming of the elephants as the likely way; the sea 134 m lower about 21,000 years ago.',
    assumed: 'the line of the arrow. The coast at low sea level is drawn from sea-floor data and is approximate.',
    sources: [
      { title: 'Cranial evidence for the presence of a second endemic elephant species on Cyprus', by: 'A. Athanassiou and others', year: 2015, where: 'Quaternary International 379, 47-57; as cited in Wikipedia, "Cyprus dwarf elephant"', url: 'https://en.wikipedia.org/wiki/Cyprus_dwarf_elephant', tier: 2, quote: 'Cyprus remained an island even during episodes of low sea level' },
      { title: 'If hippopotamuses cannot swim, how did they colonize islands: a reply to Mazza', by: 'A. van der Geer, G. Anastasakis, G. Lyras', year: 2015, where: 'Lethaia 48 (2), 147-150; as cited in Wikipedia, "Cypriot pygmy hippopotamus"', url: 'https://en.wikipedia.org/wiki/Cypriot_pygmy_hippopotamus', tier: 2, quote: 'Due to Cyprus never having been connected to the mainland' },
      { title: 'Mitochondrial sequences of the extinct Cypriot pygmy hippopotamus confirm its phylogenetic placement', by: 'N. Psonis and others', year: 2022, where: 'Zoological Journal of the Linnean Society 196 (3); as cited in Wikipedia', url: 'https://en.wikipedia.org/wiki/Cypriot_pygmy_hippopotamus', tier: 2, quote: 'estimated to have had a body mass of around 130 kilograms (290 lb)' },
      { ...LAMBECK, quote: 'a slow fall to −134 m from 29 to 21 ka BP' },
    ],
  },
  {
    id: 'aetokremnos', year: -10000, when: 'About 10,000 BC', era: 'first', kind: 'crossing', status: 'disputed',
    title: 'The first people we know of', short: 'The first people',
    places: [{ name: 'Akrotiri Aetokremnos', lon: 32.9906, lat: 34.5706, r: 11 }], glyph: 'shelter',
    where: ['Aetokremnos, Akrotiri', 'A collapsed rock shelter on the southern cliffs of the Akrotiri peninsula, at the place the excavators recorded.'],
    steps: [
      { text: 'About 12,000 years ago people camp under a rock shelter on the cliffs of Akrotiri. They are the first people known on the island, and they can only have come by boat.', cam: c(33.0, 34.72, 190, 54), sea: -62, labels: [[33.6, 34.3, 'By boat. From where is not recorded', 'note']] },
      { text: 'They leave hearths and about 1,000 flint tools, in the same layers as the bones of more than 370 small hippos.', cam: c(32.99, 34.6, 70, 50), sea: -62 },
      { text: 'Did they hunt the last hippos? The excavators say so. Others answer that no bone shows a cut mark and that the bones piled up on their own.', cam: c(32.99, 34.6, 70, 50, 25), sea: -62 },
      { text: 'Either way, the small hippos and elephants die out about this time.', cam: c(33.05, 34.8, 230, 54), sea: -60 },
    ],
    recorded: 'the place, the hearths, about 1,000 flints, the bones of over 370 hippos, a short stay about 11,775 years before present, and the dispute.',
    assumed: 'nothing is drawn of the camp itself; the sign above the place is a symbol, not to scale.',
    sources: [
      { title: 'Faunal Extinction in an Island Society: Pygmy Hippopotamus Hunters of Cyprus', by: 'A. H. Simmons (the excavator)', year: 1999, where: 'as summarised in Wikipedia, "Aetokremnos"', url: 'https://en.wikipedia.org/wiki/Aetokremnos', tier: 2, quote: 'a relatively short occupation of some 300 years centered around 11,775 years BP' },
      { title: 'Aetokremnos', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Aetokremnos', tier: 4, quote: 'The origin of the bones at the site is disputed.' },
      { title: 'Direct Dating and Physico-Chemical Analyses Cast Doubts on the Coexistence of Humans and Dwarf Hippos in Cyprus', by: 'A. Zazzo and others', year: 2015, where: 'PLOS ONE 10 (8), e0134429', url: 'https://doi.org/10.1371/journal.pone.0134429', tier: 2 },
      { title: 'Small populations of Palaeolithic humans in Cyprus hunted endemic megafauna to extinction', by: 'C. Bradshaw, F. Saltré, S. Crabtree, C. Reepmeyer, T. Moutsiou', year: 2024, where: 'Proceedings of the Royal Society B 291', url: 'https://doi.org/10.1098/rspb.2024.0967', tier: 2 },
    ],
  },
  {
    id: 'klimonas', year: -8850, when: '9100 to 8600 BC', era: 'farmers', kind: 'settle', status: 'single-source',
    title: 'The first village', short: 'The first village',
    places: [{ name: 'Klimonas', lon: 33.145, lat: 34.735, r: 9 }], glyph: 'klimonas',
    where: ['Klimonas, Ayios Tychonas', 'Above the south coast east of Limassol. The village name is from the excavation report; the exact spot is placed by us within the village lands.'],
    steps: [
      { text: 'Between 11,100 and 10,600 years ago villagers live at Klimonas, above the south coast. It is the earliest village known on Cyprus.', cam: c(33.15, 34.86, 170, 54), sea: -52 },
      { text: 'In its middle stands a round building 10 m across, sunk partly into the ground, for the whole community. The dwellings stand round it.', cam: c(33.145, 34.76, 62, 50), sea: -52 },
      { text: 'They grow cereals brought from the Levant and hunt the island\'s only large animal, a small wild boar. Cats and small dogs have come with them from the mainland.', cam: c(34.5, 34.9, 440, 56), sea: -52, arrows: [{ from: [35.85, 34.55], to: [33.3, 34.66], bend: 0.1, label: 'Cereals from the Levant; cats and small dogs' }] },
    ],
    recorded: 'the dates, the 10 m communal building, the cereals from the Levant, the wild boar, the cats and small dogs.',
    assumed: 'the exact spot within Ayios Tychonas and the line of the arrow. The sign above the place is a symbol, not to scale.',
    sources: [
      { title: 'First wave of cultivators spread to Cyprus at least 10,600 y ago', by: 'J.-D. Vigne, F. Briois, A. Zazzo and others', year: 2012, where: 'PNAS 109 (22), 8445-8449', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3365171', tier: 2, quote: 'established villagers were living on Cyprus between 11,100 and 10,600 y ago' },
      { title: 'the same', by: 'Vigne and others', year: 2012, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3365171', tier: 2, quote: 'meat was obtained by hunting the only ungulate living on the island, a small indigenous Cypriot wild boar' },
      { title: 'The oldest farming village in the Mediterranean islands is discovered in Cyprus', by: 'CNRS, press release', year: 2012, url: 'https://phys.org/news/2012-05-oldest-farming-village-mediterranean-islands.html', tier: 3 },
    ],
  },
  {
    id: 'wells', year: -8400, when: 'About 8400 BC', era: 'farmers', kind: 'life', status: 'single-source',
    title: 'The oldest wells', short: 'The oldest wells',
    places: [{ name: 'Kissonerga Mylouthkia', lon: 32.393, lat: 34.832, r: 9 }], glyph: 'well',
    where: ['Mylouthkia, Kissonerga', 'On the west coast north of Paphos. The spot is placed by us just north of Kissonerga village, as the reports describe it.'],
    steps: [
      { text: 'About 8400 BC farmers at Mylouthkia, by the west coast, cut a round shaft 8 m down through the limestone until they reach water.', cam: c(32.55, 34.86, 170, 54), sea: -45 },
      { text: 'It is the oldest well in the world with a reliable date. Holds for hands and feet are cut into its sides, to climb down and up.', cam: c(32.393, 34.855, 60, 50), sea: -45 },
      { text: 'A later well at the same place goes 13 m deep. In another, found close by in 2009, the skeleton of a young woman lay at the bottom, among flints, beads and bones thrown in when the well had dried up.', cam: c(32.393, 34.855, 60, 50, -20), sea: -44 },
    ],
    recorded: 'well 116 (about 8400 BC, 8 m, to the water in the limestone), well 2070 (13 m), the hand and foot holds, the well of 2009 with the skeleton.',
    assumed: 'the width of the shaft in the sign (about 1 m is not confirmed by a source we read). The sign is a symbol, not to scale.',
    sources: [
      { title: 'East Mediterranean water wells of the 9th-7th millennium BC', by: 'E. Peltenburg', year: 2012, where: 'in F. Klimscha and others (eds), Wasserwirtschaftliche Innovationen im archäologischen Kontext; as cited in Wikipedia, "Well"', url: 'https://en.wikipedia.org/wiki/Well', tier: 2, quote: 'The oldest reliably dated well is from the pre-pottery neolithic (PPN) site of Kissonerga-Mylouthkia on Cyprus.' },
      { title: 'Well', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Well', tier: 4, quote: 'At around 8400 BC a shaft (well 116) of circular diameter was driven through limestone to reach an aquifer at a depth of 8 metres (26 ft).' },
      { title: 'Agro-pastoralist colonization of Cyprus in the 10th millennium BP: initial assessments', by: 'E. Peltenburg, S. Colledge, P. Croft, A. Jackson, C. McCartney, M. A. Murray', year: 2000, where: 'Antiquity 74 (286), 844-853', url: 'https://www.cambridge.org/core/journals/antiquity/article/agropastoralist-colonization-of-cyprus-in-the-10th-millennium-bp-initial-assessments/5E40255F0586D194A3562B0277AA447F', tier: 2 },
      { title: 'Kissonerga-Mylouthkia, Cyprus 1976-1996 (excavation archive)', by: 'Lemba Archaeological Project', year: 2009, url: 'https://archaeologydataservice.ac.uk/archives/view/mylouthkia_ba_2009/overview.cfm', tier: 1 },
      { title: 'Stone Age well found in Cyprus', by: 'Associated Press (M. Hadjicostis), quoting the Department of Antiquities', year: 2009, url: 'https://www.nbcnews.com/id/wbna31525549', tier: 3, quote: 'the skeleton of a young woman at the bottom of it' },
    ],
  },
  {
    id: 'cat', year: -7500, when: 'About 7500 BC', era: 'farmers', kind: 'life', status: 'single-source',
    title: 'A cat is buried beside a person', short: 'The cat in the grave',
    places: [{ name: 'Shillourokambos', lon: 33.16, lat: 34.745, r: 9 }], glyph: 'grave',
    where: ['Shillourokambos, Parekklisha', 'Near Parekklisha, about 6 km east of Limassol; the exact spot is placed by us near the village.'],
    steps: [
      { text: 'From about 8300 BC farmers live at Shillourokambos. The island has no sheep, goats, cattle or deer of its own, so these animals arrive by boat, with people.', cam: c(34.5, 34.9, 440, 56), sea: -36, arrows: [{ from: [35.8, 34.75], to: [33.32, 34.68], bend: 0.1, label: 'Sheep, goats, cattle and deer, by boat' }] },
      { text: 'About 9,500 years ago a person is buried here, and an eight-month-old cat is laid close beside them.', cam: c(33.16, 34.77, 60, 50), sea: -33 },
      { text: 'It is the earliest sign found so far of a cat that lived with people.', cam: c(33.16, 34.77, 60, 50, 20), sea: -33 },
      { text: 'The cattle do not last. They die out on the island within about a thousand years, and none are brought again for five thousand years.', cam: c(33.2, 34.9, 220, 54), sea: -30 },
    ],
    recorded: 'the dates, the cattle, the hunted fallow deer, the grave with the person and the cat, its age (9,500 years) and the cat\'s (eight months); that cattle died out in the 8th millennium BC and came back in the Bronze Age.',
    assumed: 'the exact spot near Parekklisha and the line of the arrow. The sign is a symbol, not to scale.',
    sources: [
      { title: 'Early taming of the cat in Cyprus', by: 'J.-D. Vigne, J. Guilaine, K. Debue, L. Haye, P. Gérard', year: 2004, where: 'Science 304 (5668), 259; as cited in Wikipedia, "Shillourokambos"', url: 'https://doi.org/10.1126/science.1095335', tier: 2 },
      { title: 'Shillourokambos', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Shillourokambos', tier: 4, quote: 'The grave is estimated to be 9,500 years old.' },
      { title: 'First wave of cultivators spread to Cyprus at least 10,600 y ago', by: 'J.-D. Vigne and others', year: 2012, where: 'PNAS 109 (22)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3365171', tier: 2, quote: 'the only ungulate living on the island, a small indigenous Cypriot wild boar' },
      { title: 'Prehistoric Cyprus', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Prehistoric_Cyprus', tier: 4, quote: 'when they apparently died out in the course of the 8th millennium they were not reintroduced until the early Bronze Age' },
    ],
  },
  {
    id: 'khirokitia', year: -7000, when: '7000 to about 6000 BC', era: 'farmers', kind: 'settle', status: 'verified',
    title: 'Khirokitia, a village of round houses', short: 'Khirokitia',
    places: [{ name: 'Khirokitia', lon: 33.3437, lat: 34.7967, r: 10 }, { name: 'Tenta', lon: 33.3031, lat: 34.7525, r: 6 }], glyph: 'village',
    where: ['Khirokitia', 'On a steep hillside inland from the south coast, where the houses still stand as ruins. A World Heritage Site since 1998.'],
    steps: [
      { text: 'About 7000 BC a village grows on a steep hillside inland from the south coast: Khirokitia. Another stands 6 km away at Tenta.', cam: c(33.34, 34.9, 170, 54), sea: -26 },
      { text: 'Its houses are round, 2 to 9 m across, of stone and mud, packed close together behind a stone wall 2.5 m thick.', cam: c(33.335, 34.81, 58, 50), sea: -22 },
      { text: 'The dead are buried crouched under the floors of the houses.', cam: c(33.335, 34.81, 58, 50, 22), sea: -18 },
      { text: 'About 6000 BC the village is left empty, and nobody knows why. The sources differ on how long it takes before new villages appear: from 500 to 1,500 years.', cam: c(33.3, 34.95, 260, 54), sea: -12, fade: 1 },
    ],
    recorded: 'the founding about 7000 BC (radiocarbon), the round houses of 2 to 9 m, the wall 2.5 m thick and still 3 m high, the burials under the floors, the abandonment about 6000 BC.',
    assumed: 'the sign above the place is a symbol, not to scale. How long the island\'s villages lay empty is disputed (500 years in one account, 1,500 in another).',
    sources: [
      { title: 'Khirokitia', by: 'A. Le Brun (the excavator since 1977)', year: 1993, where: 'in Kinyras, p. 65; as cited in Wikipedia, "Khirokitia"', url: 'https://en.wikipedia.org/wiki/Khirokitia', tier: 2, quote: 'round structures huddled close together, called tholoi, between 2 and 9 m (6.6 and 29.5 ft) in diameter' },
      { title: 'The Archaeology of Cyprus', by: 'A. B. Knapp', year: 2013, where: 'Cambridge University Press, p. 125; as cited in Wikipedia, "Khirokitia"', url: 'https://en.wikipedia.org/wiki/Khirokitia', tier: 2, quote: 'a strong wall of stones 2.5 m (8.2 ft) thick and 3 m (9.8 ft) at its highest preserved level.' },
      { title: 'Choirokoitia (World Heritage List no. 848)', by: 'UNESCO', year: 1998, url: 'https://whc.unesco.org/en/list/848', tier: 3 },
      { title: 'Sotira, Limassol', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Sotira,_Limassol', tier: 4, quote: 'there was a gap of about five hundred years between the fall of the Khirokitia and the first appearance of the Sotira.' },
    ],
  },
  {
    id: 'sotira', year: -4500, when: 'About 4500 BC', era: 'farmers', kind: 'life', status: 'single-source',
    title: 'New villages, and the first pots', short: 'The first pots',
    places: [{ name: 'Sotira', lon: 32.8631, lat: 34.7122, r: 9 }], glyph: 'pot',
    where: ['Sotira', 'In the hills west of Limassol. The site, Teppes, gave its name to this whole way of life; it is placed here at the village.'],
    steps: [
      { text: 'After the empty centuries new villages appear. At Sotira, in the hills above the south coast, people make pottery: bowls and jugs with combed patterns.', cam: c(32.95, 34.85, 180, 54), sea: -5 },
      { text: 'Their houses stand close together, some round, some square with rounded corners. About thirty villages of this kind are known.', cam: c(32.863, 34.735, 60, 50), sea: -4 },
      { text: 'By now the sea has almost reached today\'s level, and the coast is nearly the one we know.', cam: ISLE, sea: -4, area: 1 },
    ],
    recorded: 'the Sotira villages of 5000 to 4000 BC, the combed pottery, the house shapes, the thirty villages.',
    assumed: 'the sign above the place is a symbol, not to scale.',
    sources: [
      { title: 'Archaeology in Cyprus, 1951', by: 'A. H. S. Megaw', year: 1952, where: 'Journal of Hellenic Studies 72, 113-117; as cited in Wikipedia, "Sotira, Limassol"', url: 'https://en.wikipedia.org/wiki/Sotira,_Limassol', tier: 2, quote: 'They ranged in form from circular to rectangular with rounded angles' },
      { title: 'Sotira, Limassol', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Sotira,_Limassol', tier: 4, quote: 'Sotira Culture (Ceramic Neolithic Period, 5000–4000 BCE) filled the gap left by the abandonment of Khirokitia Culture sites.' },
      LAMBECK,
    ],
  },
  {
    id: 'crosses', year: -3200, when: '3800 to 2500 BC', era: 'copper', kind: 'life', status: 'single-source',
    title: 'Stone figures and the first copper', short: 'Figures and first copper',
    places: [{ name: 'Lemba and Kissonerga', lon: 32.404, lat: 34.818, r: 9 }, { name: 'Erimi', lon: 32.92, lat: 34.677, r: 7 }, { name: 'Pomos', lon: 32.555, lat: 35.162, r: 6 }], glyph: 'figure',
    where: ['Lemba, Kissonerga, Erimi, Pomos', 'Villages of the west and south coasts where these things were found. Each patch is placed at today\'s village of that name.'],
    steps: [
      { text: 'From about 3800 BC villages of round houses stand along the west coast, at Lemba and Kissonerga, with no wall round them.', cam: c(32.5, 34.92, 190, 54), sea: -2 },
      { text: 'People carve small figures in the shape of a cross from the stone picrolite. The best known, from Pomos, is on the 1 and 2 euro coins of Cyprus today.', cam: c(32.48, 34.99, 120, 52), sea: -2 },
      { text: 'And the first copper appears: a chisel found at Erimi is the oldest copper object known on the island.', cam: c(32.92, 34.72, 70, 50), sea: -2 },
      { text: 'Some time between 3000 and 2500 BC people also settle on a hill above a river in the middle of the island. That hill has an archive of its own: Nicosia.', cam: c(33.3, 35.08, 300, 54), sea: -2, labels: [[33.364, 35.165, 'Nicosia: its own memory begins', 'pin']] },
    ],
    recorded: 'the round houses without a wall, the cross-shaped picrolite figures in the Cyprus Museum, the Pomos figure on the euro coins, the copper chisel from Erimi.',
    assumed: 'the sign above the place is a symbol, not to scale. What the figures meant is not known; one study reads them as a woman crouching with her arms spread.',
    sources: [
      { title: 'Stone Sculpture in Chalcolithic Cyprus', by: 'L. Vagnetti', year: 1991, where: 'Bulletin of the American Schools of Oriental Research 282/283, 139-151; as cited in Wikipedia, "Lempa, Cyprus"', url: 'https://en.wikipedia.org/wiki/Lempa,_Cyprus', tier: 2, quote: 'Chalcolithic cruciform figurines found in Lempa. These are made from picrolite and on display in Gallery 1 of the Cyprus Museum.' },
      { title: 'Idol of Pomos', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Idol_of_Pomos', tier: 4, quote: 'was chosen to be displayed on the Cypriot euro coins of 1 and 2 euro.' },
      { title: 'The Colonisation and Settlement of Cyprus: Investigations at Kissonerga-Mylouthkia, 1976-1996', by: 'E. Peltenburg, D. Bolger', year: 2003, where: 'as cited in Wikipedia, "Kissonerga"', url: 'https://en.wikipedia.org/wiki/Kissonerga', tier: 2, quote: 'built of stone and mud and with no defensive walls' },
      { title: 'Prehistoric Cyprus', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Prehistoric_Cyprus', tier: 4, quote: 'In Erimi, a copper chisel has been found, this is the oldest copper find in Cyprus so far.' },
    ],
  },
  {
    id: 'philia', year: -2400, when: 'About 2400 BC', era: 'bronze', kind: 'crossing', status: 'verified',
    title: 'Ploughs, cattle and square houses', short: 'Ploughs and cattle',
    places: [{ name: 'Marki Alonia', lon: 33.315, lat: 35.02, r: 9 }], glyph: 'houses',
    where: ['Marki, south of Nicosia', 'A village of this time dug by archaeologists between 1990 and 2000. It is placed here at today\'s village of Marki.'],
    steps: [
      { text: 'About 2400 BC life on the island changes quickly. Houses are now square-cornered, of mud brick on stone footings, with yards between them.', cam: c(33.3, 35.12, 200, 54), sea: -1 },
      { text: 'With them come the plough, the loom with hanging weights, the donkey, and cattle again after five thousand years without them.', cam: c(33.315, 35.045, 62, 50), sea: -1 },
      { text: 'Most archaeologists link all this to newcomers from Anatolia. They soon move towards the copper in the foothills of Troodos.', cam: c(33.2, 35.5, 420, 56), sea: -1, arrows: [{ from: [33.4, 36.25], to: [33.1, 35.4], bend: 0.08, label: 'Newcomers from Anatolia' }] },
      { text: 'At Marki, a short way south of Nicosia, such a village lasts for several centuries.', cam: c(33.33, 35.08, 110, 52), sea: -1, labels: [[33.364, 35.175, 'Nicosia', 'pin']] },
    ],
    recorded: 'the new house form, plough, loom, donkey and the return of cattle; the link to Anatolia; Marki lived in from about 2400 BC well into the Middle Bronze Age.',
    assumed: 'the line of the arrow and the exact spot at Marki. The sign is a symbol, not to scale.',
    sources: [
      { title: 'Marki Alonia: An Early and Middle Bronze Age Settlement in Cyprus. Excavations 1995-2000', by: 'D. Frankel, J. M. Webb', year: 2006, where: 'Studies in Mediterranean Archaeology CXXIII:2; as cited in Wikipedia, "Marki Alonia"', url: 'https://en.wikipedia.org/wiki/Marki_Alonia', tier: 2, quote: 'rectilinear buildings constructed using rectangular mould-made mud-bricks set on substantial stone foundations with associated open courtyards.' },
      { title: 'Prehistoric Cyprus', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Prehistoric_Cyprus', tier: 4, quote: 'Cattle were reintroduced, together with the donkey.' },
      { title: 'Philia culture', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Philia_culture', tier: 4, quote: 'is associated with an initial intrusion of autonomous groups from Anatolia into Cyprus' },
      { title: 'The Archaeology of Cyprus', by: 'A. B. Knapp', year: 2013, where: 'Cambridge University Press, pp. 281-284 (on Marki)', url: 'https://en.wikipedia.org/wiki/Marki_Alonia', tier: 2 },
    ],
  },
  {
    id: 'enkomi', year: -1500, when: '1550 to 1200 BC', era: 'bronze', kind: 'trade', status: 'verified',
    title: 'Enkomi, a town built on copper', short: 'Enkomi, town of copper',
    places: [{ name: 'Enkomi', lon: 33.8883, lat: 35.1597, r: 10 }], glyph: 'town',
    where: ['Enkomi', 'Near the east coast, north-west of Famagusta, at the place of the excavations.'],
    steps: [
      { text: 'From about 1550 BC a town grows at Enkomi, near the east coast. Copper is smelted here and shipped overseas.', cam: c(33.75, 35.2, 200, 54), sea: 0 },
      { text: 'In time it has a wall of huge stone slabs, some 3.5 m long, at least three gates, and streets that are thought to cross at right angles.', cam: c(33.888, 35.185, 62, 50), sea: 0 },
      { text: 'Here, about 1500 BC, someone writes on clay in a script of the island. It is the oldest dated writing found in Cyprus, and nobody can read it yet.', cam: c(33.888, 35.185, 62, 50, -22), sea: 0 },
    ],
    recorded: 'the town from about 1550 BC, the copper smelting, the wall with slabs up to 3.5 m long, the three gates, the inscription of about 1500 BC found in 1955.',
    assumed: 'the streets at right angles are the excavators\' reading. The sign is a symbol, not to scale.',
    sources: [
      { title: 'Enkomi. Excavations 1948-1958', by: 'P. Dikaios', year: 1969, where: 'as cited in Wikipedia, "Enkomi (archaeological site)"', url: 'https://en.wikipedia.org/wiki/Enkomi_(archaeological_site)', tier: 1, quote: 'From about the 16th to 12th centuries BC, it was an important trading center for copper, which was smelted at the site' },
      { title: 'Enkomi (archaeological site)', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Enkomi_(archaeological_site)', tier: 4, quote: 'protected by a Cyclopean wall constructed of stone orthostat slabs up to 3.5 metres (11 ft) long' },
      { title: 'Cypriot syllabary', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Cypriot_syllabary', tier: 4, quote: 'The earliest dated inscription from Cyprus was discovered at Enkomi in 1955.' },
    ],
  },
  {
    id: 'alashiya', year: -1350, when: 'About 1350 BC', era: 'bronze', kind: 'writing', status: 'verified',
    title: 'The king of Alashiya writes to the king of Egypt', short: 'A letter to Egypt',
    places: [{ name: 'Kalavasos', lon: 33.3, lat: 34.757, r: 8 }, { name: 'Alassa', lon: 32.925, lat: 34.763, r: 8 }], glyph: 'tablet',
    where: ['Kalavasos or Alassa', 'Where the king sat is not known. The clay of his letters comes from the Troodos foothills, and these two places fit it best. Both are lit.'],
    steps: [
      { text: 'About 1350 BC a king of Alashiya writes to the king of Egypt on a clay tablet, as one brother to another. Scholars place Alashiya on Cyprus.', cam: c(33.15, 34.88, 210, 54), sea: 0 },
      { text: 'He sends copper: "I herewith send to you 500 (talents) of copper."', cam: c(33.2, 34.5, 380, 56), sea: 0, arrows: [{ from: [33.2, 34.62], to: [32.5, 33.95], bend: -0.06, label: 'To Egypt: copper' }] },
      { text: 'And bad news: "Behold, the Hand of Nergal is now in my country; he has slain all the men of my country, and there is not a (single) copper-worker." Nergal is a god of plague.', cam: c(33.12, 34.84, 130, 52), sea: 0 },
      { text: 'The tablet is in the British Museum. The clay of the Alashiya letters was traced to the Troodos foothills, most likely near Kalavasos or Alassa.', cam: c(33.12, 34.84, 130, 52, 18), sea: 0 },
    ],
    recorded: 'the letter (Amarna letter EA 35, British Museum 29788) and its words, in W. Moran\'s translation; the tracing of the clay.',
    assumed: 'which of the two places, if either, was the king\'s seat. The sign is a symbol, not to scale.',
    sources: [
      { title: 'The Amarna Letters: EA 35, "The Hand of Nergal"', by: 'translated by W. L. Moran', year: 1992, where: 'Johns Hopkins University Press, pp. 107-109; as given in Wikipedia, "Amarna letter EA 35"', url: 'https://en.wikipedia.org/wiki/Amarna_letter_EA_35', tier: 1, quote: 'Behold, the Hand of Nergal is now in my country; he has slain all the men of my country, and there is not a (single) copper-worker.' },
      { title: 'The Location of Alashiya: New Evidence from Petrographic Investigation of Alashiyan Tablets from El-Amarna and Ugarit', by: 'Y. Goren, S. Bunimovitz, I. Finkelstein, N. Na\'aman', year: 2003, where: 'American Journal of Archaeology 107 (2), 233-255; as cited in Wikipedia, "Alashiya"', url: 'https://en.wikipedia.org/wiki/Alashiya', tier: 2, quote: 'indicate Kalavasos-Agios Dimitrios and Alassa as likely origins.' },
      { title: 'Alashiya', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Alashiya', tier: 4, quote: 'Scholarship strongly indicates that Alashiya was on Cyprus.' },
    ],
  },
  {
    id: 'collapse', year: -1200, when: '1220 to 1175 BC', era: 'bronze', kind: 'disaster', status: 'verified',
    title: 'The old world breaks', short: 'The old world breaks',
    places: [{ name: 'Enkomi', lon: 33.8883, lat: 35.1597, r: 10 }], glyph: 'ship',
    where: ['Enkomi and the sea round the island', 'The destruction is recorded at Enkomi. The words about Alashiya are carved on a temple wall in Egypt.'],
    steps: [
      { text: 'About 1200 BC the great kingdoms round the eastern Mediterranean fall, one after another. At Enkomi the excavators find a destruction of the whole town, about 1220 BC.', cam: c(33.75, 35.2, 210, 54), sea: 0 },
      { text: 'In Egypt, Ramesses III has it carved on his temple in his eighth year, about 1175 BC: "No land could stand before their arms, from Hatti, Kode, Carchemish, Arzawa, Alashiya on being cut off."', cam: WIDE, sea: 0 },
      { text: 'The carving does not say what happened on the island itself. Enkomi is rebuilt, and destroyed once more about 1125 BC.', cam: c(33.888, 35.185, 80, 50), sea: 0 },
    ],
    recorded: 'the destructions at Enkomi (about 1220 and 1125 BC) and the inscription of Ramesses III at Medinet Habu.',
    assumed: 'who the attackers were is not drawn, because the sources do not agree on it. The sign is a symbol, not to scale.',
    sources: [
      { title: 'Inscription of year 8 of Ramesses III, Medinet Habu', by: 'as given in Wikipedia, "Sea Peoples" (translation after J. A. Wilson in Pritchard, Ancient Near Eastern Texts)', url: 'https://en.wikipedia.org/wiki/Sea_Peoples', tier: 1, quote: 'No land could stand before their arms, from Hatti, Kode, Carchemish, Arzawa, Alashiya on being cut off.' },
      { title: 'Enkomi. Excavations 1948-1958', by: 'P. Dikaios', year: 1969, where: 'as cited in Wikipedia, "Enkomi (archaeological site)"', url: 'https://en.wikipedia.org/wiki/Enkomi_(archaeological_site)', tier: 1, quote: 'covering the elaborate expansion of the 14th and 13th centuries and ending in a mass destruction c. 1220 BC' },
    ],
  },
  {
    id: 'opheltas', year: -1050, when: 'The 1000s BC', era: 'kingdoms', kind: 'writing', status: 'single-source',
    title: 'A Greek name on a bronze spit', short: 'A Greek name',
    places: [{ name: 'Palaepaphos', lon: 32.5742, lat: 34.7075, r: 9 }, { name: 'Salamis', lon: 33.9, lat: 35.185, r: 8 }], glyph: 'spit',
    where: ['Palaepaphos (Kouklia)', 'The spit lay in a tomb of the cemetery at Skales, beside Old Paphos, today\'s Kouklia.'],
    steps: [
      { text: 'In the 1000s BC a bronze roasting spit is laid in a tomb at Old Paphos. Scratched into it, in the syllable signs of the island, is a man\'s name: Opheltas.', cam: c(32.65, 34.83, 180, 54), sea: 0 },
      { text: 'The name is Greek. It is the earliest Greek writing found on Cyprus: Greek speakers are living here now.', cam: c(32.574, 34.73, 60, 50), sea: 0 },
      { text: 'New towns take the place of the old. By the end of the century Salamis, on the coast, has replaced Enkomi.', cam: c(33.5, 35.1, 330, 54), sea: 0 },
    ],
    recorded: 'the spit from Palaepaphos with a Greek personal name of the 11th century BC in syllabic script; Salamis in the place of Enkomi about the end of that century.',
    assumed: 'the name Opheltas and the tomb (Skales, tomb 49) follow V. Karageorghis\'s publication of 1983, which we have not read ourselves. The sign is a symbol, not to scale.',
    sources: [
      { title: 'Ten city-kingdoms of Cyprus', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ten_city-kingdoms_of_Cyprus', tier: 4, quote: 'An obelos from Palaepaphos bearing an 11th-century BC Greek personal name in syllabic script further corroborates a Greek presence on Cyprus' },
      { title: 'Palaepaphos-Skales: An Iron Age Cemetery in Cyprus', by: 'V. Karageorghis', year: 1983, where: 'Konstanz (not read by us)', tier: 1 },
      { title: 'Ten city-kingdoms of Cyprus', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ten_city-kingdoms_of_Cyprus', tier: 4, quote: 'Salamis and Kourion, for example, supplanted the major sites Enkomi and (possibly) Episkopi Bamboula around the end of the 11th century BC.' },
    ],
  },
  {
    id: 'ten-kings', year: -673, when: '707 to 672 BC', era: 'kingdoms', kind: 'political', status: 'verified',
    title: 'Ten kings, and the name Ledra', short: 'Ten kings and Ledra', last: 1,
    places: [
      { name: 'The "New Town", probably Kition', lon: 33.63, lat: 34.923, r: 6 }, // first: the stone of Sargon stood here; the others follow in the order of the prism
      { name: 'Idalion', lon: 33.42, lat: 35.016, r: 6 }, { name: 'Chytroi', lon: 33.48, lat: 35.25, r: 6 }, { name: 'Salamis', lon: 33.9, lat: 35.185, r: 6 },
      { name: 'Paphos', lon: 32.5742, lat: 34.7075, r: 6 }, { name: 'Soloi', lon: 32.813, lat: 35.14, r: 6 }, { name: 'Kourion', lon: 32.8877, lat: 34.6642, r: 6 },
      { name: 'Tamassos', lon: 33.245, lat: 35.025, r: 6 }, { name: 'Ledra', lon: 33.364, lat: 35.172, r: 7 },
    ],
    where: ['The kingdoms of the island', 'Nine of the ten towns can be placed. The tenth, "Nuria", is read differently by different scholars and is not drawn.'],
    steps: [
      { text: 'By the 700s BC the island is divided among small kingdoms, each with its town and its king. About 707 BC the Assyrian king Sargon II has a stone set up at Kition that tells of seven kings of Cyprus bowing to him.', cam: c(33.45, 35.0, 300, 54), sea: 0, upto: 1, labels: [[33.63, 34.923, 'Kition: the stone of Sargon II', 'pin']] },
      { text: 'In 673 to 672 BC his grandson Esarhaddon lists ten: the kings of Idalion, Chytroi, Salamis, Paphos, Soloi, Kourion, Tamassos, the "New Town", Ledra and Nuria.', cam: ISLE, sea: 0, upto: 9, arrows: [{ from: [34.3, 35.35], to: [36.3, 35.9], bend: -0.08, label: 'To Assyria' }] },
      { text: 'The ninth is "Unasagusu, king of Lidir": Onasagoras of Ledra. It is the first time the place is written down.', cam: c(33.364, 35.2, 150, 52), sea: 0, upto: 9, labels: [[33.364, 35.172, 'Ledra', 'pin']] },
      { text: 'Ledra stands where Nicosia is now. Its own memory starts earlier, on a hill by the river. The archive returns there.', cam: c(33.364, 35.19, 60, 46), sea: 0, upto: 9, labels: [[33.364, 35.172, 'Ledra, later Nicosia', 'pin']] },
    ],
    recorded: 'the stone of Sargon II found at Larnaca in 1845 (now in Berlin); the list of ten kings on the prism of Esarhaddon from Nineveh, with Unasagusu of Lidir.',
    assumed: 'the size of each lit patch: the borders of the kingdoms are not known.',
    sources: [
      { title: 'Esarhaddon 1 (the Nineveh prism), column v, lines 54-73', by: 'J. Novotny, C. Grubbs (eds), Royal Inscriptions of the Neo-Assyrian Period, Oracc Q003230; as given in Wikipedia, "Ten city-kingdoms of Cyprus"', url: 'http://oracc.museum.upenn.edu/rinap/rinap4/Q003230/', tier: 1, quote: 'Ledra (Lidir), ruled by Onasagoras (Unasagusu)' },
      { title: 'Sargon Stele', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Sargon_Stele', tier: 4, quote: 'found in the autumn of 1845 in Cyprus on the site of the former city-kingdom of Kition' },
      { title: 'Ten city-kingdoms of Cyprus', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ten_city-kingdoms_of_Cyprus', tier: 4, quote: 'mentions the subjugation of seven kings of Cyprus ("Ya").' },
    ],
  },
];
