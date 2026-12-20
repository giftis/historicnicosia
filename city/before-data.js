// "Before Ledra": the memories of the island before the name Ledra is written down (web/before.html, engine in before.js).
// Every sentence follows a source read on 2026-12-20; the quotes are copied. What is drawn but not recorded is named under "assumed".
// Rules: docs/SOURCING.md. Notes and open points: docs/BEFORE-LEDRA.md.
//
// year: negative = BC; deep time in years before today as a negative number below -100000 (shown as "... years ago").
// places: patches of the map that this memory unlocks (r in km). cam: lon, lat, distance (km), pitch (deg), heading (deg, 0 = north up).
// sea: metres against today's sea level. Values from 21,000 years ago on follow the global curve of Lambeck et al. 2014 (see SEA_NOTE).
// deep: 1 = the sketch of the island's making (hatched, mainland left out). drop: metres by which the northern range is held down in that sketch.

export const KINDS = {
  earth: ['#6f8fa8', 'The island'], crossing: ['#cf62c8', 'Crossing'], settle: ['#e2a024', 'Settlement'], life: ['#1fb5a2', 'Daily life'],
  trade: ['#bda72c', 'Trade'], disaster: ['#ea4a52', 'Disaster'], political: ['#3f86ea', 'Politics'], writing: ['#9672ec', 'Writing'], war: ['#ea7434', 'War'],
};
export const STATUS = {
  verified: [4, 'Verified', 'two independent sources agree'], 'single-source': [2, 'One source', 'one usable source'],
  disputed: [3, 'Sources disagree', 'the sources disagree: both views are given'], conjectural: [1, 'Reconstruction', 'known to have happened; the picture is a reconstruction'],
};
export const SEA_NOTE = 'Sea level: global average after Lambeck and others 2014 (134 m below today 21,000 years ago, as stated there; the later values are read from their rates of rise and are good to about 10 m). The sea floor round the island is from the European survey EMODnet (a point every 115 m). The island\'s own rise is small beside this, at most about 15 m in 125,000 years (Galili and others 2016), and is not counted.';
export const SKETCH_NOTE = 'A sketch, not a survey: today\'s relief with the sea raised, and the northern range held down until its own, later rise. The order and the dates are the geologists\'; the exact outline at each stage is not known.';

const c = (lon, lat, dist, pitch = 52, head = 0) => ({ lon, lat, dist, pitch, head });
const ISLE = c(33.25, 35.02, 400), WIDE = c(33.7, 35.25, 640, 56), WEST = c(31.5, 35.55, 700, 58);
const GSD = { title: 'Geology of Cyprus: introduction', by: 'Geological Survey Department, Republic of Cyprus', url: 'https://www.moa.gov.cy/moa/gsd/gsd.nsf/page45_en/page45_en?OpenDocument', tier: 3 };
const GSD2 = { title: 'Geological evolution of Cyprus', by: GSD.by, url: 'https://www.moa.gov.cy/moa/gsd/gsd.nsf/page46_en/page46_en?OpenDocument', tier: 3 };
const PR18 = { title: 'Pliocene-Pleistocene sedimentary-tectonic development of the Mesaoria (Mesarya) Basin', by: 'R. N. Palamakumbura, A. H. F. Robertson', year: 2018, where: 'Geological Magazine 155 (5), 997-1022', url: 'https://www.cambridge.org/core/journals/geological-magazine/article/pliocenepleistocene-sedimentarytectonic-development-of-the-mesaoria-mesarya-basin-in-an-incipient-diachronous-collisional-setting-facies-evidence-from-the-north-of-cyprus/C228AF9D8600C366EB886800A5E069F2', tier: 2 };
const LAMBECK = { title: 'Sea level and global ice volumes from the Last Glacial Maximum to the Holocene', by: 'K. Lambeck, H. Rouby, A. Purcell, Y. Sun, M. Sambridge', year: 2014, where: 'PNAS 111 (43), 15296-15303', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4217469/', tier: 2 };
const WP = (page, quote) => ({ title: page.replace(/_/g, ' '), by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/' + page, tier: 4, quote });
const SIGN = 'The sign above the place is a symbol, not to scale.';

export const ERAS = [
  { id: 'making', name: 'The making of the island' }, { id: 'ice', name: 'An island without people' }, { id: 'first', name: 'The first people' },
  { id: 'farmers', name: 'The first farmers' }, { id: 'copper', name: 'The Copper Age' }, { id: 'bronze', name: 'The Bronze Age' },
  { id: 'alashiya', name: 'The land of Alashiya' }, { id: 'kingdoms', name: 'The kingdoms' },
];

export const MEMORIES = [
  {
    id: 'sea-floor', year: -92e6, when: '92 million years ago', era: 'making', kind: 'earth', status: 'single-source',
    title: 'There is no island yet', short: 'No island yet',
    where: ['Under the sea', 'The dashed line shows where the coast of Cyprus is today. Nothing of it exists yet.'],
    steps: [
      { text: 'About 92 million years ago there is no island here, only sea.', cam: c(33.25, 35.02, 400, 52, -90), sea: 2600, deep: 1, labels: [[32.87, 34.93, 'Troodos, still to come', 'ghost']] },
      { text: 'The rock that will become the Troodos mountains is forming as ocean floor, several kilometres under the water.', cam: c(32.95, 34.95, 260, 48, -90), sea: 2600, deep: 1, labels: [[32.87, 34.93, 'Ocean floor forming, several km down', 'note']] },
      { text: 'Later this piece of ocean floor is torn loose and turns a quarter circle, against the clock, into the position it has now.', cam: ISLE, sea: 2600, deep: 1, labels: [[32.87, 34.93, 'The block turns a quarter circle', 'note']] },
    ],
    recorded: 'the age of the Troodos rock (about 92 million years), that it formed several kilometres below sea level, and that the block later turned 90 degrees against the clock.',
    assumed: 'nothing is drawn of the sea floor itself; the dashed outline is today\'s coast, for orientation. The picture turns with the block; when the turn happened is not dated in the source.',
    sources: [
      { ...GSD, quote: 'an ophiolite complex, which was formed 92 million years ago, several kilometers below sea level.' },
      { ...GSD2, quote: 'The detachment of the Troodos Ophiolite block and its subsequent 90o counterclockwise rotation' },
      WP('Geology_of_Cyprus', 'This slab of oceanic lithosphere was formed around 90 million years ago'),
    ],
  },
  {
    id: 'island-rises', year: -6e6, when: '23 million to 800,000 years ago', era: 'making', kind: 'earth', status: 'conjectural',
    title: 'The island comes up out of the sea, in two parts', short: 'The island rises',
    where: ['A sketch, not a survey', SKETCH_NOTE],
    steps: [
      { text: 'In the Miocene, between about 23 and 5 million years ago, Troodos comes up out of the sea. It is the first land.', when: '23 to 5 million years ago', cam: ISLE, sea: 1150, drop: 1500, deep: 1, labels: [[32.87, 34.93, 'Troodos', 'note']] },
      { text: 'Between 6 and 5.3 million years ago the Mediterranean is cut off from the ocean. Gypsum and salt settle out of the shrinking sea.', when: '6 to 5.3 million years ago', cam: ISLE, sea: 800, drop: 1500, deep: 1, salt: 1, labels: [[33.9, 34.45, 'Gypsum and salt', 'note']] },
      { text: 'Then the sea returns. For some three million years open sea lies north of Troodos and lays down the marl that is named after Nicosia. The northern range does not exist yet.', when: '5.3 to 2.6 million years ago', cam: c(33.36, 35.12, 300, 50), sea: 380, drop: 1500, deep: 1, labels: [[33.364, 35.175, 'Nicosia: under open sea', 'note']] },
      { text: 'In the early Ice Age the sea draws back. The open water turns into lagoons with river mouths, then into dry land with wind-blown sand, while the northern range begins to rise.', when: '2.6 million to 800,000 years ago', cam: c(33.36, 35.15, 280, 50), sea: 160, drop: 300, deep: 1, labels: [[33.364, 35.175, 'Nicosia: lagoons, then sand', 'note'], [33.3, 35.3, 'The northern range begins to rise', 'note']] },
      { text: 'Then the northern range, Pentadaktylos, shoots up out of the sea, and the island is one, in the shape we know.', when: 'The last 800,000 years', cam: ISLE, sea: 0, drop: 0, deep: 1, labels: [[32.87, 34.93, 'Troodos', 'note'], [33.3, 35.3, 'Pentadaktylos', 'note']] },
    ],
    recorded: 'the order: Troodos above the sea in the Miocene; gypsum and salt 6 to 5.3 million years ago; open-sea marl of the Nicosia Formation in the Pliocene; lagoons, river mouths and wind-blown sand in the Early Pleistocene beside a rising northern range; the fast rise of that range in the Middle to Late Pleistocene.',
    assumed: 'every outline in this memory. ' + SKETCH_NOTE + ' The sources differ on one date: the Geological Survey puts a sharp uplift of both ranges about 2 million years ago; the study of 2018 dates the rise of the northern range above the sea later.',
    sources: [
      { ...GSD2, quote: 'with the Troodos Mountain emerging from the sea in Miocene time.' },
      { ...GSD, quote: 'a significant geological event took place between 6-5.3 million years ago, known as Messinian Salinity Crisis (MSC)' },
      { ...PR18, quote: 'During Pliocene time, open-marine marls and chalks of the Nicosia (Lefkoşa) Formation accumulated in a shelf setting.' },
      { ...PR18, quote: 'the basin evolved from an open-marine shelf to semi-enclosed lagoons with deltaic deposits, and finally to a non-marine aeolian setting, flanked by the rising Kyrenia Range to the north.' },
      { ...PR18, quote: 'Rapid emergence to form the present Kyrenia Range took place during Middle to Late Pleistocene times' },
      { ...GSD, quote: 'Finally, an abrupt uplift of the Troodos and Pentadaktylos Ranges took place about 2 million years ago.' },
    ],
  },
  {
    id: 'small-giants', year: -21000, when: '21,000 years ago', era: 'ice', kind: 'crossing', status: 'verified',
    title: 'An island of small hippos and small elephants', short: 'Small hippos, small elephants',
    where: ['Always an island', 'The sea stands 134 m lower here. The coast is drawn from the surveyed sea floor; the dashed line is today\'s coast.'],
    steps: [
      { text: 'Cyprus is never joined to the mainland. Even now, with the sea at its lowest, about 60 km of open water lie between them.', cam: c(33.1, 35.6, 460, 56), sea: -134, gap: '-134' },
      { text: 'So every animal on it has crossed the sea. Elephants probably swim over from the south-east of Anatolia. How the hippos crossed is not known.', cam: WIDE, sea: -134, arrows: [{ from: [35.95, 36.3], to: [34.62, 35.72], bend: -0.12, label: 'Elephants, probably swimming: 60 km or more' }] },
      { text: 'Cut off, both grow small over the generations: the hippo about 70 cm tall and 130 kg, the elephant about 1 m and 200 kg.', cam: ISLE, sea: -134 },
      { text: 'This is the height of the last ice age. The sea stands about 134 m lower than today and the island is at its largest.', cam: ISLE, sea: -134, area: 1 },
    ],
    recorded: 'that Cyprus stayed an island at low sea level; the sizes of both animals; the swimming of the elephants as the likely way; the sea 134 m lower about 21,000 years ago.',
    assumed: 'the line of the arrow. The width of the water (about 60 km then, 70 km today) is measured on this map\'s own data, between Cape Kormakitis and Cape Anamur, and is good to a few kilometres.',
    sources: [
      { title: 'Cranial evidence for the presence of a second endemic elephant species on Cyprus', by: 'A. Athanassiou and others', year: 2015, where: 'Quaternary International 379, 47-57; as cited in Wikipedia, "Cyprus dwarf elephant"', url: 'https://en.wikipedia.org/wiki/Cyprus_dwarf_elephant', tier: 2, quote: 'Cyprus remained an island even during episodes of low sea level' },
      { title: 'If hippopotamuses cannot swim, how did they colonize islands: a reply to Mazza', by: 'A. van der Geer, G. Anastasakis, G. Lyras', year: 2015, where: 'Lethaia 48 (2), 147-150; as cited in Wikipedia, "Cypriot pygmy hippopotamus"', url: 'https://en.wikipedia.org/wiki/Cypriot_pygmy_hippopotamus', tier: 2, quote: 'Due to Cyprus never having been connected to the mainland' },
      { title: 'Mitochondrial sequences of the extinct Cypriot pygmy hippopotamus confirm its phylogenetic placement', by: 'N. Psonis and others', year: 2022, where: 'Zoological Journal of the Linnean Society 196 (3); as cited in Wikipedia', url: 'https://en.wikipedia.org/wiki/Cypriot_pygmy_hippopotamus', tier: 2, quote: 'estimated to have had a body mass of around 130 kilograms (290 lb)' },
      { ...LAMBECK, quote: 'a slow fall to −134 m from 29 to 21 ka BP' },
      { title: 'EMODnet Digital Bathymetry (the sea floor round the island)', by: 'EMODnet Bathymetry Consortium', url: 'https://emodnet.ec.europa.eu/en/bathymetry', tier: 1 },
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
    assumed: 'nothing is drawn of the camp itself. ' + SIGN,
    sources: [
      { title: 'Faunal Extinction in an Island Society: Pygmy Hippopotamus Hunters of Cyprus', by: 'A. H. Simmons (the excavator)', year: 1999, where: 'as summarised in Wikipedia, "Aetokremnos"', url: 'https://en.wikipedia.org/wiki/Aetokremnos', tier: 2, quote: 'a relatively short occupation of some 300 years centered around 11,775 years BP' },
      WP('Aetokremnos', 'The origin of the bones at the site is disputed.'),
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
    assumed: 'the exact spot within Ayios Tychonas and the line of the arrow. ' + SIGN,
    sources: [
      { title: 'First wave of cultivators spread to Cyprus at least 10,600 y ago', by: 'J.-D. Vigne, F. Briois, A. Zazzo and others', year: 2012, where: 'PNAS 109 (22), 8445-8449', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3365171', tier: 2, quote: 'established villagers were living on Cyprus between 11,100 and 10,600 y ago' },
      { title: 'the same', by: 'Vigne and others', year: 2012, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3365171', tier: 2, quote: 'meat was obtained by hunting the only ungulate living on the island, a small indigenous Cypriot wild boar' },
      { title: 'The oldest farming village in the Mediterranean islands is discovered in Cyprus', by: 'CNRS, press release', year: 2012, url: 'https://phys.org/news/2012-05-oldest-farming-village-mediterranean-islands.html', tier: 3 },
    ],
  },
  {
    id: 'asprokremnos', year: -8700, when: '8800 to 8600 BC', era: 'farmers', kind: 'life', status: 'single-source',
    title: 'Red ochre, and the oldest figure of a person', short: 'Ochre and a small figure',
    places: [{ name: 'Asprokremnos', lon: 33.383, lat: 35.017, r: 8 }], glyph: 'quern',
    where: ['Asprokremnos, Ayia Varvara', 'In the middle of the island, south of where Nicosia will stand. Placed here at the village of Ayia Varvara.'],
    steps: [
      { text: 'In the same years as Klimonas people camp inland at Asprokremnos, south of where Nicosia will one day stand.', cam: c(33.36, 35.1, 170, 54), sea: -50, labels: [[33.364, 35.175, 'Nicosia, far in the future', 'ghost']] },
      { text: 'They chip stone tools and grind red ochre into colour. It may have been a camp for part of the year, while Klimonas was a village.', cam: c(33.383, 35.04, 62, 50), sea: -50 },
      { text: 'Here lay a small stone figure of a woman, whole, beside two flat stones, one of them stained red. It is the oldest complete figure of a person found on the island.', cam: c(33.383, 35.04, 62, 50, 22), sea: -50 },
    ],
    recorded: 'the dates (8800 to 8600 BC), the working of flint and ochre, the complete female figurine with the two stone tools, one with red ochre on it.',
    assumed: 'the exact spot near Ayia Varvara. That the camp was seasonal is a suggestion of one study. ' + SIGN,
    sources: [
      { title: 'Archaeologists find oldest evidence of late Stone Age settlement on Cyprus', by: 'University of Toronto (excavators: C. McCartney, S. Manning, S. Stewart)', year: 2013, url: 'https://utoronto.ca/news/archaeologists-find-oldest-evidence-late-stone-age-settlement-cyprus', tier: 3 },
      { title: 'Elaborating Early Neolithic Cyprus (EENC): preliminary report on the 2007 field season', by: 'C. McCartney, S. W. Manning, S. Rosendahl, S. T. Stewart', year: 2008, where: 'Report of the Department of Antiquities, Cyprus 2008, 67-86 (not read by us)', tier: 1 },
      { title: 'Ayia Varvara Asprokremnos: new finds at 11,000-year-old settlement', by: 'Sci.News, after the Department of Antiquities', year: 2013, url: 'https://www.sci.news/archaeology/science-ayia-varvara-asprokremnos-01608.html', tier: 3 },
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
    assumed: 'the width of the shaft in the sign (about 1 m is not confirmed by a source we read). ' + SIGN,
    sources: [
      { title: 'East Mediterranean water wells of the 9th-7th millennium BC', by: 'E. Peltenburg', year: 2012, where: 'in F. Klimscha and others (eds), Wasserwirtschaftliche Innovationen im archäologischen Kontext; as cited in Wikipedia, "Well"', url: 'https://en.wikipedia.org/wiki/Well', tier: 2, quote: 'The oldest reliably dated well is from the pre-pottery neolithic (PPN) site of Kissonerga-Mylouthkia on Cyprus.' },
      WP('Well', 'At around 8400 BC a shaft (well 116) of circular diameter was driven through limestone to reach an aquifer at a depth of 8 metres (26 ft).'),
      { title: 'Agro-pastoralist colonization of Cyprus in the 10th millennium BP: initial assessments', by: 'E. Peltenburg, S. Colledge, P. Croft, A. Jackson, C. McCartney, M. A. Murray', year: 2000, where: 'Antiquity 74 (286), 844-853', url: 'https://www.cambridge.org/core/journals/antiquity/article/agropastoralist-colonization-of-cyprus-in-the-10th-millennium-bp-initial-assessments/5E40255F0586D194A3562B0277AA447F', tier: 2 },
      { title: 'Kissonerga-Mylouthkia, Cyprus 1976-1996 (excavation archive)', by: 'Lemba Archaeological Project', year: 2009, url: 'https://archaeologydataservice.ac.uk/archives/view/mylouthkia_ba_2009/overview.cfm', tier: 1 },
      { title: 'Stone Age well found in Cyprus', by: 'Associated Press (M. Hadjicostis), quoting the Department of Antiquities', year: 2009, url: 'https://www.nbcnews.com/id/wbna31525549', tier: 3, quote: 'the skeleton of a young woman at the bottom of it' },
    ],
  },
  {
    id: 'akanthou', year: -8000, when: '8200 to 7700 BC', era: 'farmers', kind: 'trade', status: 'single-source',
    title: 'Blades of black glass from across the sea', short: 'Obsidian from Anatolia',
    places: [{ name: 'Akanthou Arkosykos', lon: 33.75, lat: 35.395, r: 8 }], glyph: 'blade',
    where: ['Arkosykos, Akanthou (Tatlısu)', 'On the north coast, facing Anatolia. Placed here on the shore below the village of Akanthou.'],
    steps: [
      { text: 'On the north coast, at Akanthou, farmers leave behind more than 4,000 pieces of obsidian, a black volcanic glass that breaks to a razor edge. No other place in Cyprus has so many.', cam: c(33.7, 35.5, 190, 54), sea: -42 },
      { text: 'Cyprus has no obsidian. This comes from central Anatolia, and it arrives as finished blades: somebody brings them over the sea, again and again.', cam: c(33.7, 35.75, 330, 56), sea: -42, arrows: [{ from: [33.95, 36.3], to: [33.77, 35.45], bend: 0.06, label: 'Obsidian blades from central Anatolia' }] },
    ],
    recorded: 'the dates (8200 to 7700 BC), more than 4,000 pieces of obsidian (the largest number from any site in Cyprus), their origin in central Anatolia, and that they came as finished pieces.',
    assumed: 'the exact spot on the shore and the line of the arrow. ' + SIGN,
    sources: [
      { title: 'Akanthou-Arkosykos, a ninth millennium BC coastal settlement in Cyprus', by: 'M. Şevketoğlu, I. Hanson', year: 2015, where: 'Environmental Archaeology 20 (3), 225-238', url: 'https://ideas.repec.org/a/taf/yenvxx/v20y2015i3p225-238.html', tier: 2 },
      { title: 'Early settlements and procurement of raw materials: new evidence based on research at Akanthou-Arkosykos (Tatlısu-Çiftlikdüzü), northern Cyprus', by: 'M. Şevketoğlu', year: 2008, where: 'TÜBA-AR 11', url: 'https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Crete-Cyprus/Akanthou-Sevketoglu2008.pdf', tier: 2 },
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
    assumed: 'the exact spot near Parekklisha and the line of the arrow. ' + SIGN,
    sources: [
      { title: 'Early taming of the cat in Cyprus', by: 'J.-D. Vigne, J. Guilaine, K. Debue, L. Haye, P. Gérard', year: 2004, where: 'Science 304 (5668), 259; as cited in Wikipedia, "Shillourokambos"', url: 'https://doi.org/10.1126/science.1095335', tier: 2 },
      WP('Shillourokambos', 'The grave is estimated to be 9,500 years old.'),
      { title: 'First wave of cultivators spread to Cyprus at least 10,600 y ago', by: 'J.-D. Vigne and others', year: 2012, where: 'PNAS 109 (22)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3365171', tier: 2, quote: 'the only ungulate living on the island, a small indigenous Cypriot wild boar' },
      WP('Prehistoric_Cyprus', 'when they apparently died out in the course of the 8th millennium they were not reintroduced until the early Bronze Age'),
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
      { text: 'The dead are buried crouched under the floors of the houses. At Tenta a wall is painted with two people holding up their hands.', cam: c(33.335, 34.81, 58, 50, 22), sea: -18 },
      { text: 'About 6000 BC the village is left empty, and nobody knows why. The sources differ on how long it takes before new villages appear: from 500 to 1,500 years.', cam: c(33.3, 34.95, 260, 54), sea: -12 },
    ],
    recorded: 'the founding about 7000 BC (radiocarbon), the round houses of 2 to 9 m, the wall 2.5 m thick and still 3 m high, the burials under the floors, the wall painting at Tenta, the abandonment about 6000 BC.',
    assumed: SIGN + ' How long the island\'s villages lay empty is disputed (500 years in one account, 1,500 in another).',
    sources: [
      { title: 'Khirokitia', by: 'A. Le Brun (the excavator since 1977)', year: 1993, where: 'in Kinyras, p. 65; as cited in Wikipedia, "Khirokitia"', url: 'https://en.wikipedia.org/wiki/Khirokitia', tier: 2, quote: 'round structures huddled close together, called tholoi, between 2 and 9 m (6.6 and 29.5 ft) in diameter' },
      { title: 'The Archaeology of Cyprus', by: 'A. B. Knapp', year: 2013, where: 'Cambridge University Press, p. 125; as cited in Wikipedia, "Khirokitia"', url: 'https://en.wikipedia.org/wiki/Khirokitia', tier: 2, quote: 'a strong wall of stones 2.5 m (8.2 ft) thick and 3 m (9.8 ft) at its highest preserved level.' },
      { title: 'Choirokoitia (World Heritage List no. 848)', by: 'UNESCO', year: 1998, url: 'https://whc.unesco.org/en/list/848', tier: 3 },
      WP('Tenta,_Cyprus', 'painting depicting two human figures with upraised hands.'),
      WP('Sotira,_Limassol', 'there was a gap of about five hundred years between the fall of the Khirokitia and the first appearance of the Sotira.'),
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
      { text: 'By now the sea has almost reached today\'s level. Watch it come up once more from the coast of the ice age: each coloured line is a coast it leaves behind, 21,000, 12,000, 10,000 and 8,000 years ago.', cam: c(33.3, 35.0, 360, 60), sea: -4, shores: 1, rise: { from: -134, secs: 11 } },
      { text: 'Since the height of the ice age the island has lost about a fifth of its land to the sea, most of it in the wide bays of the east and the south.', cam: c(33.85, 34.98, 150, 62), sea: -4, shores: 1 },
    ],
    recorded: 'the Sotira villages of 5000 to 4000 BC, the combed pottery, the house shapes, the thirty villages; the sea levels of each date.',
    assumed: SIGN + ' The old coasts are the lines of equal depth on today\'s surveyed sea floor (a point every 115 m) for the sea level of each date; mud laid down since then is not taken away, and the sea levels are good to about 10 m.',
    sources: [
      { title: 'Archaeology in Cyprus, 1951', by: 'A. H. S. Megaw', year: 1952, where: 'Journal of Hellenic Studies 72, 113-117; as cited in Wikipedia, "Sotira, Limassol"', url: 'https://en.wikipedia.org/wiki/Sotira,_Limassol', tier: 2, quote: 'They ranged in form from circular to rectangular with rounded angles' },
      WP('Sotira,_Limassol', 'Sotira Culture (Ceramic Neolithic Period, 5000–4000 BCE) filled the gap left by the abandonment of Khirokitia Culture sites.'),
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
      { text: 'At Kissonerga, about 3000 BC, a set of clay figures is packed into a clay model of a round house and buried in a pit, with a large sea shell and a tiny stool. Nobody is buried with them.', cam: c(32.404, 34.84, 62, 50), sea: -2 },
      { text: 'And the first copper appears: a chisel found at Erimi is the oldest copper object known on the island.', cam: c(32.92, 34.72, 70, 50), sea: -2 },
      { text: 'Some time between 3000 and 2500 BC people also settle on a hill above a river in the middle of the island. That hill has an archive of its own: Nicosia.', cam: c(33.3, 35.08, 300, 54), sea: -2, labels: [[33.364, 35.165, 'Nicosia: its own memory begins', 'pin']] },
    ],
    recorded: 'the round houses without a wall, the cross-shaped picrolite figures in the Cyprus Museum, the Pomos figure on the euro coins, the buried hoard of Kissonerga (about 3000 BC) with figures inside a model of a building, the copper chisel from Erimi.',
    assumed: SIGN + ' What the figures meant is not known; one study reads them as a woman crouching with her arms spread. Why the hoard was buried is not known either.',
    sources: [
      { title: 'Stone Sculpture in Chalcolithic Cyprus', by: 'L. Vagnetti', year: 1991, where: 'Bulletin of the American Schools of Oriental Research 282/283, 139-151; as cited in Wikipedia, "Lempa, Cyprus"', url: 'https://en.wikipedia.org/wiki/Lempa,_Cyprus', tier: 2, quote: 'Chalcolithic cruciform figurines found in Lempa. These are made from picrolite and on display in Gallery 1 of the Cyprus Museum.' },
      WP('Idol_of_Pomos', 'was chosen to be displayed on the Cypriot euro coins of 1 and 2 euro.'),
      { title: 'A Cypriot model for prehistoric ritual', by: 'E. Peltenburg', year: 1988, where: 'Antiquity 62 (235), 289-293', url: 'https://www.cambridge.org/core/journals/antiquity/article/cypriot-model-for-prehistoric-ritual/476393D13453F093446AC58845A0C26C', tier: 2 },
      { title: 'The Colonisation and Settlement of Cyprus: Investigations at Kissonerga-Mylouthkia, 1976-1996', by: 'E. Peltenburg, D. Bolger', year: 2003, where: 'as cited in Wikipedia, "Kissonerga"', url: 'https://en.wikipedia.org/wiki/Kissonerga', tier: 2, quote: 'built of stone and mud and with no defensive walls' },
      WP('Prehistoric_Cyprus', 'In Erimi, a copper chisel has been found, this is the oldest copper find in Cyprus so far.'),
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
    assumed: 'the line of the arrow and the exact spot at Marki. ' + SIGN,
    sources: [
      { title: 'Marki Alonia: An Early and Middle Bronze Age Settlement in Cyprus. Excavations 1995-2000', by: 'D. Frankel, J. M. Webb', year: 2006, where: 'Studies in Mediterranean Archaeology CXXIII:2; as cited in Wikipedia, "Marki Alonia"', url: 'https://en.wikipedia.org/wiki/Marki_Alonia', tier: 2, quote: 'rectilinear buildings constructed using rectangular mould-made mud-bricks set on substantial stone foundations with associated open courtyards.' },
      WP('Prehistoric_Cyprus', 'Cattle were reintroduced, together with the donkey.'),
      WP('Philia_culture', 'is associated with an initial intrusion of autonomous groups from Anatolia into Cyprus'),
      { title: 'The Archaeology of Cyprus', by: 'A. B. Knapp', year: 2013, where: 'Cambridge University Press, pp. 281-284 (on Marki)', url: 'https://en.wikipedia.org/wiki/Marki_Alonia', tier: 2 },
    ],
  },
  {
    id: 'vounous', year: -2000, when: 'About 2000 BC', era: 'bronze', kind: 'life', status: 'single-source',
    title: 'A whole scene in a clay bowl', short: 'The bowl of Vounous',
    places: [{ name: 'Vounous', lon: 33.375, lat: 35.312, r: 8 }], glyph: 'bowl',
    where: ['Vounous, Bellapais', 'A cemetery between the northern range and the sea, dug in the 1930s. Placed here just east of Bellapais.'],
    steps: [
      { text: 'On the north coast, under the mountains, the people of Vounous bury their dead with fine red polished pots.', cam: c(33.37, 35.42, 170, 54), sea: 0 },
      { text: 'In one tomb lies a shallow clay bowl, 37 cm across, with a whole scene modelled inside it: eighteen people and four cattle in their pens, within a round wall.', cam: c(33.375, 35.335, 60, 50), sea: 0 },
      { text: 'One more figure stands outside and peers over the wall. Is it a ceremony, a funeral or a day in the village? Nobody can say. The bowl is in the Cyprus Museum in Nicosia.', cam: c(33.375, 35.335, 60, 50, 24), sea: 0 },
    ],
    recorded: 'the cemetery and its excavation in the 1930s, the bowl (37 cm across, 8 cm high) with 18 human figures and four cattle in pens, the figure looking over the wall, the open question of its meaning.',
    assumed: 'the exact spot near Bellapais. ' + SIGN,
    sources: [
      { title: 'Vounous Bowl: a 4,000-year-old basin holding 4 miniature cows and 18 people', by: 'Live Science', year: 2025, url: 'https://www.livescience.com/archaeology/vounous-bowl-a-4-000-year-old-basin-holding-4-miniature-cows-and-18-people-that-was-buried-for-mysterious-reasons-in-a-bronze-age-tomb-in-cyprus', tier: 3 },
      { title: 'Excavations at Vounous, Cyprus', by: 'J. R. Stewart', year: 1937, where: 'Antiquity 11 (43), 356; as cited in Wikipedia, "James Stewart (archaeologist)"', url: 'https://en.wikipedia.org/wiki/James_Stewart_(archaeologist)', tier: 1 },
      { title: 'Tomb group from Vounous (GR.5.1939)', by: 'Fitzwilliam Museum, Cambridge', url: 'https://fitzmuseum.cam.ac.uk/explore-our-collection/highlights/GR5Y1939', tier: 3 },
      WP('Prehistoric_Cyprus', 'Many cemeteries are known, including Bellapais Vounous on the north coast.'),
    ],
  },
  {
    id: 'copper-mine', year: -1900, when: 'About 1900 BC', era: 'bronze', kind: 'trade', status: 'single-source',
    title: 'The first copper mine we know', short: 'The first copper mine',
    places: [{ name: 'Ambelikou Aletri', lon: 32.8083, lat: 35.1208, r: 8 }, { name: 'Pyrgos', lon: 33.183, lat: 34.742, r: 6 }], glyph: 'mine',
    where: ['Aletri, Ambelikou', 'In the hills south of Morphou Bay, in the copper country of Troodos. Placed here at the village of Ambelikou.'],
    steps: [
      { text: 'In the hills above Morphou Bay, at Ambelikou, people dig copper ore out of the rock. Their pots and stone tools were found in the old mine galleries in 1942.', cam: c(32.85, 35.2, 180, 54), sea: 0 },
      { text: 'It is the earliest mining of the island\'s copper ore known so far. The village also has a potter\'s workshop; its kiln was left full of freshly fired jugs after a fire.', cam: c(32.808, 35.145, 62, 50), sea: 0 },
      { text: 'Copper workshops of the same age stand at Pyrgos on the south coast.', cam: c(33.0, 34.95, 190, 54), sea: 0 },
      { text: 'And far to the east, at Mari on the Euphrates, a clay tablet of the 1700s BC lists copper "from the mountain of Alashiya". The island\'s copper has entered writing.', cam: c(34.4, 35.2, 480, 56), sea: 0, arrows: [{ from: [34.0, 35.25], to: [36.3, 35.45], bend: -0.06, label: 'Copper, as far as Mari on the Euphrates (700 km east)' }] },
    ],
    recorded: 'the Bronze Age pottery and tools found in the mine in 1942, the dating to the first part of the Middle Bronze Age, the kiln with its last load, the workshops of Pyrgos, the Mari text.',
    assumed: 'the exact spots at Ambelikou and Pyrgos, and the line of the arrow. That Alashiya is Cyprus is the view of most scholars. ' + SIGN,
    sources: [
      { title: 'Ambelikou Aletri: Metallurgy and Pottery Production in Middle Bronze Age Cyprus', by: 'J. M. Webb, D. Frankel', year: 2013, where: 'Studies in Mediterranean Archaeology 138, Uppsala; as reviewed in Bryn Mawr Classical Review 2014.08.07', url: 'https://bmcr.brynmawr.edu/?p=30380', tier: 2 },
      { title: 'Review of Ambelikou Aletri', by: 'E. Herscher', year: 2015, where: 'American Journal of Archaeology 119 (4)', url: 'https://ajaonline.org/book-review/2507/', tier: 2 },
      WP('Prehistoric_Cyprus', 'The oldest copper workshops have been excavated at Pyrgos-Mavroraki'),
      { title: 'Ancient Cyprus: the copper trade', by: 'Ashmolean Museum, Oxford', url: 'https://cypruscopper.ashmus.ox.ac.uk/AncCyp-Cu-07.html', tier: 3 },
    ],
  },
  {
    id: 'forts', year: -1700, when: '1725 to 1450 BC', era: 'bronze', kind: 'war', status: 'verified',
    title: 'Forts appear', short: 'Forts appear',
    places: [{ name: 'Nitovikla', lon: 34.2831, lat: 35.4942, r: 7 }], glyph: 'fort',
    where: ['Nitovikla, Karpas', 'On the south coast of the Karpas peninsula, at the place of the Swedish excavation of 1929.'],
    steps: [
      { text: 'Towards the end of the Middle Bronze Age forts are built in several parts of the island. It is a sign of unrest; of what kind is not known.', cam: c(33.9, 35.35, 260, 54), sea: 0 },
      { text: 'One stands at Nitovikla on the Karpas coast, built of huge rough blocks, and is used from about 1725 to 1450 BC.', cam: c(34.283, 35.515, 62, 50), sea: 0 },
    ],
    recorded: 'the fort of Nitovikla, its walls of very large blocks, its use from Middle Cypriot III to Late Cypriot I (1725 to 1450 BC), its excavation by the Swedish Cyprus Expedition in 1929; that forts were built in several places at this time.',
    assumed: 'the plan of the fort in the sign. ' + SIGN,
    sources: [
      { title: 'The Swedish Cyprus Expedition, vol. 1', by: 'E. Gjerstad, J. Lindros, E. Sjöqvist, A. Westholm', year: 1935, where: 'as cited in Wikipedia, "Nitovikla"', url: 'https://en.wikipedia.org/wiki/Nitovikla', tier: 1, quote: 'The fort was used between the Middle Cypriot III and the Late Cypriot I (1725-1450 BC) periods.' },
      WP('Prehistoric_Cyprus', 'At the end of the Middle Bronze Age, fortresses were built in various places, an indication of unrest, although the cause is uncertain.'),
    ],
  },
  {
    id: 'enkomi', year: -1500, when: '1550 to 1200 BC', era: 'alashiya', kind: 'trade', status: 'verified',
    title: 'Enkomi, a town built on copper', short: 'Enkomi, town of copper',
    places: [{ name: 'Enkomi', lon: 33.8883, lat: 35.1597, r: 10 }], glyph: 'town',
    where: ['Enkomi', 'Near the east coast, north-west of Famagusta, at the place of the excavations.'],
    steps: [
      { text: 'From about 1550 BC a town grows at Enkomi, near the east coast. Copper is smelted here and shipped overseas.', cam: c(33.75, 35.2, 200, 54), sea: 0 },
      { text: 'In time it has a wall of huge stone slabs, some 3.5 m long, at least three gates, and streets that are thought to cross at right angles.', cam: c(33.888, 35.185, 62, 50), sea: 0 },
      { text: 'Here, about 1500 BC, someone writes three lines on clay in a script of the island. It is the oldest dated writing found in Cyprus.', cam: c(33.888, 35.185, 62, 50, -22), sea: 0 },
      { text: 'About 250 things with this writing are known, from all over the island and from Ugarit, Greece and Sicily. Nobody can read it yet.', cam: c(33.7, 35.2, 240, 54), sea: 0 },
    ],
    recorded: 'the town from about 1550 BC, the copper smelting, the wall with slabs up to 3.5 m long, the three gates, the tablet of about 1500 BC found in 1955, about 250 inscribed objects, the script undeciphered.',
    assumed: 'the streets at right angles are the excavators\' reading. ' + SIGN,
    sources: [
      { title: 'Enkomi. Excavations 1948-1958', by: 'P. Dikaios', year: 1969, where: 'as cited in Wikipedia, "Enkomi (archaeological site)"', url: 'https://en.wikipedia.org/wiki/Enkomi_(archaeological_site)', tier: 1, quote: 'From about the 16th to 12th centuries BC, it was an important trading center for copper, which was smelted at the site' },
      WP('Enkomi_(archaeological_site)', 'protected by a Cyclopean wall constructed of stone orthostat slabs up to 3.5 metres (11 ft) long'),
      { title: 'Linear B and Related Scripts', by: 'J. Chadwick', year: 1987, where: 'as cited in Wikipedia, "Cypro-Minoan script"', url: 'https://en.wikipedia.org/wiki/Cypro-Minoan_script', tier: 2, quote: 'dated to c. 1500 BC, and bore three lines of writing.' },
      WP('Cypro-Minoan_script', 'Discoveries have been made at various sites around Cyprus, as well as in the ancient city of Ugarit on the Syrian coast.'),
    ],
  },
  {
    id: 'hala-sultan', year: -1300, when: '1650 to 1150 BC', era: 'alashiya', kind: 'trade', status: 'single-source',
    title: 'A harbour town by the salt lake', short: 'The harbour by the salt lake',
    places: [{ name: 'Hala Sultan Tekke', lon: 33.61, lat: 34.8853, r: 8 }], glyph: 'harbour',
    where: ['Hala Sultan Tekke', 'On the shore of the salt lake of Larnaca, at the place of the Swedish excavations.'],
    steps: [
      { text: 'From about 1650 BC a town grows beside what is now the salt lake of Larnaca. In those days the lake is open to the sea: a sheltered harbour.', cam: c(33.6, 34.98, 170, 54), sea: 0 },
      { text: 'At its height, in the 1200s and 1100s BC, it covers at least 24 hectares and may hold about 11,000 people.', cam: c(33.61, 34.905, 60, 50), sea: 0 },
      { text: 'Copper goes out. Into its graves go things from Mycenaean Greece, Egypt, the Levant and Mesopotamia.', cam: c(33.61, 34.905, 60, 50, 22), sea: 0 },
      { text: 'About 1150 BC the town is destroyed by fire and left empty. Later the land rises and the harbour becomes a lake.', cam: c(33.6, 34.98, 170, 54), sea: 0 },
    ],
    recorded: 'the town from about 1650 BC, its peak in the 13th and 12th centuries BC, at least 60 acres, the estimate of 11,000 people, the lagoon as its harbour, the imports, copper as the main export, the fire about 1150 BC.',
    assumed: SIGN + ' The number of people is the excavator\'s estimate.',
    sources: [
      { title: 'The 13th/12th century BCE destructions and the abandonment of Hala Sultan Tekke, Cyprus', by: 'P. M. Fischer (New Swedish Cyprus Expedition)', year: 2017, where: 'as cited in Wikipedia, "Hala Sultan Tekke (archaeological site)"', url: 'https://en.wikipedia.org/wiki/Hala_Sultan_Tekke_(archaeological_site)', tier: 2, quote: 'being violently destroyed by fire c. 1150 BC' },
      WP('Hala_Sultan_Tekke_(archaeological_site)', 'acting as a protected harbor for the settlement until it was raised by tectonic processes.'),
      WP('Hala_Sultan_Tekke_(archaeological_site)', 'Many grave goods were imported from Mycenae area, Egypt, the Levant, and Mesopotamia.'),
    ],
  },
  {
    id: 'alashiya', year: -1350, when: 'About 1350 BC', era: 'alashiya', kind: 'writing', status: 'verified',
    title: 'The king of Alashiya writes to the king of Egypt', short: 'Letters to Egypt',
    places: [{ name: 'Kalavasos', lon: 33.3, lat: 34.757, r: 8 }, { name: 'Alassa', lon: 32.9275, lat: 34.7642, r: 8 }], glyph: 'tablet',
    where: ['Kalavasos or Alassa', 'Where the king sat is not known. The clay of his letters comes from the Troodos foothills, and these two places fit it best. Both are lit.'],
    steps: [
      { text: 'About 1350 BC a king of Alashiya writes to the king of Egypt on clay tablets, as one brother to another. Scholars place Alashiya on Cyprus.', cam: c(33.15, 34.88, 210, 54), sea: 0 },
      { text: 'He sends copper: "I herewith send to you 500 (talents) of copper."', cam: c(33.2, 34.5, 380, 56), sea: 0, arrows: [{ from: [33.2, 34.62], to: [32.5, 33.95], bend: -0.06, label: 'To Egypt: copper' }] },
      { text: 'And bad news: "Behold, the Hand of Nergal is now in my country; he has slain all the men of my country, and there is not a (single) copper-worker." Nergal is a god of plague.', cam: c(33.12, 34.84, 130, 52), sea: 0 },
      { text: 'In another letter he complains of raiders from the Lukka lands, on the coast of Anatolia to the north-west: "men of Lukki, year by year, seize villages in my own country."', cam: WEST, sea: 0, arrows: [{ from: [30.3, 36.25], to: [32.35, 35.1], bend: 0.1, label: 'Raiders from the Lukka lands, year by year' }] },
      { text: 'The clay of these letters was traced to the Troodos foothills, most likely near Kalavasos or Alassa. In the 1200s BC both have great buildings of cut stone: at Kalavasos a hall with more than fifty huge jars of olive oil, at Alassa a house of 1,410 m² with its own wine press.', cam: c(33.12, 34.84, 130, 52, 18), sea: 0 },
    ],
    recorded: 'the letters (Amarna letters EA 35 and EA 38, in the British Museum and Berlin) and their words in W. Moran\'s translation; the tracing of the clay; the buildings of Alassa (about 1340 to 1100 BC) and Kalavasos.',
    assumed: 'which of the two places, if either, was the king\'s seat; that the Lukka lands are Lycia, as most scholars hold; the line of the arrows. ' + SIGN,
    sources: [
      { title: 'The Amarna Letters: EA 35, "The Hand of Nergal"', by: 'translated by W. L. Moran', year: 1992, where: 'Johns Hopkins University Press, pp. 107-109; as given in Wikipedia, "Amarna letter EA 35"', url: 'https://en.wikipedia.org/wiki/Amarna_letter_EA_35', tier: 1, quote: 'Behold, the Hand of Nergal is now in my country; he has slain all the men of my country, and there is not a (single) copper-worker.' },
      { title: 'The Amarna Letters: EA 38, "A Brotherly Quarrel"', by: 'translated by W. L. Moran', year: 1992, where: 'pp. 111-112; as given in Wikipedia, "Amarna letter EA 38"', url: 'https://en.wikipedia.org/wiki/Amarna_letter_EA_38', tier: 1, quote: 'men of Lukki, year by year, seize villages in my own country.' },
      { title: 'The Location of Alashiya: New Evidence from Petrographic Investigation of Alashiyan Tablets from El-Amarna and Ugarit', by: 'Y. Goren, S. Bunimovitz, I. Finkelstein, N. Na\'aman', year: 2003, where: 'American Journal of Archaeology 107 (2), 233-255; as cited in Wikipedia, "Alashiya"', url: 'https://en.wikipedia.org/wiki/Alashiya', tier: 2, quote: 'indicate Kalavasos-Agios Dimitrios and Alassa as likely origins.' },
      { title: 'Aspects of regionalism in Late Cypriot architecture and the case of Alassa', by: 'S. Hadjisavvas', year: 2009, where: 'p. 129; as cited in Wikipedia, "Alassa"', url: 'https://en.wikipedia.org/wiki/Alassa', tier: 2, quote: 'a large “Π”-shaped building with an area of 1410m²' },
      { title: 'Kalavasos-Ayios Dhimitrios', by: 'Kalavasos and Maroni Built Environments Project (University of British Columbia)', url: 'https://kambe.amne.ubc.ca/?p=1', tier: 2 },
    ],
  },
  {
    id: 'uluburun', year: -1320, when: 'About 1320 BC', era: 'alashiya', kind: 'trade', status: 'verified',
    title: 'Ten tons of Cypriot copper on the sea floor', short: 'The copper ship',
    places: [{ name: 'Uluburun', lon: 29.686, lat: 36.129, r: 10 }, { name: 'Cape Gelidonya', lon: 30.41, lat: 36.19, r: 8 }], glyph: 'ingot',
    where: ['Uluburun, off Lycia', 'Two wrecks on the south coast of Anatolia, on the sea road from Cyprus to the Aegean, at the places where divers found them.'],
    steps: [
      { text: 'About 1320 BC a merchant ship sinks at Uluburun, on the coast of Lycia, some 230 km west of Cyprus.', cam: WEST, sea: 0, arrows: [{ from: [32.3, 35.05], to: [29.85, 36.05], bend: -0.1, label: 'A ship loaded with Cypriot copper' }] },
      { text: 'In its hold lie 354 ingots of copper, about ten tons, most of them cast in the shape of an ox hide with four handles. The copper comes from Cyprus.', cam: c(29.9, 36.0, 110, 50), sea: 0 },
      { text: 'About 1200 BC a second ship goes down close by, at Cape Gelidonya, with 34 whole ingots and scrap copper. In 1960 it becomes the first ancient wreck dug out completely under water.', cam: c(30.2, 36.05, 150, 52), sea: 0 },
    ],
    recorded: 'the wreck of Uluburun (late 14th century BC; tree rings and radiocarbon point to about 1320 BC), its 354 copper ingots of about ten tons and their Cypriot origin; the wreck of Cape Gelidonya (about 1200 BC), its 34 whole ingots, its excavation in 1960.',
    assumed: 'the course of the ship. ' + SIGN,
    sources: [
      { title: 'Uluburun (shipwreck)', by: 'C. Pulak', year: 2015, where: 'Reallexikon der Assyriologie XIV; as cited in Wikipedia, "Uluburun shipwreck"', url: 'https://en.wikipedia.org/wiki/Uluburun_shipwreck', tier: 2, quote: 'These are made of pure copper, originating from Cyprus, by far the main source of this metal in the Eastern Mediterranean at that time.' },
      WP('Uluburun_shipwreck', 'The total weight of the copper cargo is estimated at approximately 10 tons.'),
      { title: 'Cape Gelidonya: A Bronze Age Shipwreck', by: 'G. F. Bass and others', year: 1967, where: 'Transactions of the American Philosophical Society 57 (8); as cited in Wikipedia, "Oxhide ingot"', url: 'https://en.wikipedia.org/wiki/Oxhide_ingot', tier: 1, quote: '34 in full, five in half, 12 corners, and 75 kilograms (165 lb) of random fragments' },
      WP('Cape_Gelidonya', 'the first archaeological excavation of an underwater shipwreck in its entirety'),
    ],
  },
  {
    id: 'hittites', year: -1210, when: '1400 to 1200 BC', era: 'alashiya', kind: 'war', status: 'disputed',
    title: 'The Hittite king says the island is his', short: 'Hittite ships',
    where: ['The sea north of the island', 'The Hittite kingdom lies in Anatolia, to the north. Where the fleets met is not recorded, so no place is lit.'],
    steps: [
      { text: 'About 1400 BC the king of the Hittites, far inland in Anatolia, tells off a vassal: "The land of Alasiya is mine— recognize it as such!"', cam: c(33.2, 35.6, 520, 58), sea: 0, labels: [[33.3, 36.55, 'To Hattusa, the Hittite capital', 'note']] },
      { text: 'Two centuries later King Tudhaliya IV has a statue set up to mark his conquest of the land of Alasiya. About 1200 BC his son Suppiluliuma II takes it again.', cam: c(33.2, 35.6, 520, 58), sea: 0, arrows: [{ from: [33.6, 36.25], to: [33.3, 35.42], bend: 0.07, label: 'Hittite ships, about 1200 BC' }] },
      { text: 'Suppiluliuma\'s fleet beats an enemy fleet at sea. It is the first sea battle in recorded history. Whether the enemy were Cypriots or the raiders called the Sea Peoples is not clear.', cam: c(33.2, 35.75, 380, 56), sea: 0, arrows: [{ from: [33.6, 36.25], to: [33.3, 35.42], bend: 0.07, label: 'Hittite ships, about 1200 BC' }], labels: [[33.25, 35.85, 'A battle at sea. Where is not recorded', 'note']] },
    ],
    recorded: 'the Hittite king\'s words about Alasiya (about 1400 BC), the statue of Tudhaliya IV, the campaign of Suppiluliuma II and his victory at sea.',
    assumed: 'the line of the arrow and the place of the label: the texts do not say where the fleets met. Who the enemy was is read in two ways.',
    sources: [
      { title: 'The Ahhiyawa Texts', by: 'G. Beckman, T. Bryce, E. Cline', year: 2012, where: 'p. 95; as cited in Wikipedia, "Alashiya"', url: 'https://en.wikipedia.org/wiki/Alashiya', tier: 1, quote: 'The land of Alasiya is mine— recognize it as such!' },
      { title: 'The Hittite Conquest of Cyprus Reconsidered', by: 'H. G. Güterbock', year: 1967, where: 'Journal of Near Eastern Studies 26; as cited in Wikipedia, "Šuppiluliuma II"', url: 'https://en.wikipedia.org/wiki/%C5%A0uppiluliuma_II', tier: 2, quote: 'a fleet under the command of Šuppiluliuma II defeated either the Cypriots or a group of the so-called Sea Peoples' },
      WP('Tud%E1%B8%ABaliya_IV', 'a statue was set up by Tudḫaliya IV to commemorate his conquest of the Land of Alasiya (Cyprus?).'),
    ],
  },
  {
    id: 'collapse', year: -1200, when: '1220 to 1175 BC', era: 'alashiya', kind: 'disaster', status: 'verified',
    title: 'The old world breaks', short: 'The old world breaks',
    places: [{ name: 'Enkomi', lon: 33.8883, lat: 35.1597, r: 10 }, { name: 'Ugarit', lon: 35.782, lat: 35.602, r: 9 }], glyph: 'ship',
    where: ['Enkomi, Ugarit and the sea between', 'The destruction is recorded at Enkomi. The letters were found at Ugarit, on the coast opposite. The other words are carved on a temple wall in Egypt.'],
    steps: [
      { text: 'About 1200 BC the great kingdoms round the eastern Mediterranean fall, one after another. At Enkomi the excavators find a destruction of the whole town, about 1220 BC.', cam: c(33.75, 35.2, 210, 54), sea: 0 },
      { text: 'The king of Ugarit, the trading city on the coast opposite, writes to the king of Alashiya: "My father behold, the enemy\'s ships came (here); my cities(?) were burned, and they did evil things in my country."', cam: c(34.75, 35.4, 330, 56), sea: 0, arrows: [{ from: [35.72, 35.6], to: [34.05, 35.2], bend: 0.08, label: 'Letters between Ugarit and Alashiya' }] },
      { text: 'His own soldiers and ships are away. "The seven ships of the enemy that came here inflicted much damage upon us." Within a few years Ugarit is destroyed.', cam: c(35.5, 35.6, 150, 52), sea: 0 },
      { text: 'In Egypt, Ramesses III has it carved on his temple in his eighth year, about 1175 BC: "No land could stand before their arms, from Hatti, Kode, Carchemish, Arzawa, Alashiya on being cut off."', cam: WIDE, sea: 0 },
      { text: 'The carving does not say what happened on the island itself. Enkomi is rebuilt, and destroyed once more about 1125 BC.', cam: c(33.888, 35.185, 80, 50), sea: 0 },
    ],
    recorded: 'the destructions at Enkomi (about 1220 and 1125 BC), the letters from Ugarit and their words, the inscription of Ramesses III at Medinet Habu.',
    assumed: 'who the attackers were is not drawn, because the sources do not agree on it. ' + SIGN,
    sources: [
      { title: 'Ugaritica V, pp. 85-90 (letters of Ammurapi of Ugarit and the king of Alashiya)', by: 'J. Nougayrol, E. Laroche, C. Virolleaud', year: 1968, where: 'as given in Wikipedia, "Ammurapi"', url: 'https://en.wikipedia.org/wiki/Ammurapi', tier: 1, quote: 'My father behold, the enemy\'s ships came (here); my cities(?) were burned, and they did evil things in my country.' },
      WP('Ammurapi', 'the seven ships of the enemy that came here inflicted much damage upon us.'),
      { title: 'Inscription of year 8 of Ramesses III, Medinet Habu', by: 'as given in Wikipedia, "Sea Peoples" (translation after J. A. Wilson in Pritchard, Ancient Near Eastern Texts)', url: 'https://en.wikipedia.org/wiki/Sea_Peoples', tier: 1, quote: 'No land could stand before their arms, from Hatti, Kode, Carchemish, Arzawa, Alashiya on being cut off.' },
      { title: 'Enkomi. Excavations 1948-1958', by: 'P. Dikaios', year: 1969, where: 'as cited in Wikipedia, "Enkomi (archaeological site)"', url: 'https://en.wikipedia.org/wiki/Enkomi_(archaeological_site)', tier: 1, quote: 'covering the elaborate expansion of the 14th and 13th centuries and ending in a mass destruction c. 1220 BC' },
    ],
  },
  {
    id: 'strongholds', year: -1190, when: '1220 to 1150 BC', era: 'alashiya', kind: 'war', status: 'verified',
    title: 'Strongholds that last one lifetime', short: 'Short-lived strongholds',
    places: [{ name: 'Maa Palaeokastro', lon: 32.357, lat: 34.862, r: 7 }, { name: 'Pyla Kokkinokremos', lon: 33.72, lat: 34.985, r: 7 }], glyph: 'fort',
    where: ['Maa and Pyla', 'Maa is a headland of the west coast; Kokkinokremos a flat hilltop about 10 km east of Larnaca. Both are placed to within a kilometre or two.'],
    steps: [
      { text: 'In these same years new walled places appear in spots that are easy to defend. Maa stands on a headland of the west coast and is fortified.', cam: c(32.5, 34.95, 190, 54), sea: 0 },
      { text: 'It lasts only a few generations, from the late 1200s to the middle of the 1100s BC. Then it is left.', cam: c(32.357, 34.885, 62, 50), sea: 0 },
      { text: 'Pyla-Kokkinokremos, on a hilltop near Larnaca, lasts less than fifty years. Its people seem to have planned their leaving. They never came back.', cam: c(33.72, 35.01, 70, 50), sea: 0 },
    ],
    recorded: 'Maa: fortified, on a peninsula, lived in from the late 13th to the middle of the 12th century BC. Pyla-Kokkinokremos: a wall round the hilltop, a life of less than fifty years, an abandonment that looks planned.',
    assumed: 'who built them and whom they feared; the plan of the fort in the sign. ' + SIGN,
    sources: [
      { title: 'Pyla-Kokkinokremos: A late 13th-century B.C. fortified settlement in Cyprus', by: 'V. Karageorghis, A. Kanta', year: 2014, where: 'Studies in Mediterranean Archaeology 141; as cited in Wikipedia, "Pyla-Kokkinokremos"', url: 'https://en.wikipedia.org/wiki/Pyla-Kokkinokremos', tier: 1, quote: 'has a lifespan of less than fifty years' },
      { title: 'Pyla-Kokkinokremos, Maa-Palaeokastro and the settlement histories of Cyprus in the twelfth century BC (thesis)', by: 'A. Georgiou', year: 2012, where: 'Oxford; as cited in Wikipedia, "Maa Palaeokastro"', url: 'https://en.wikipedia.org/wiki/Maa_Palaeokastro', tier: 2, quote: 'The settlement was abandoned as part of the Late Bronze Age collapse after a few generations of habitation.' },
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
      { text: 'New towns take the place of the old. By the end of the century Salamis, on the coast, has replaced Enkomi. Legend says it was founded by Teucer, who could not go home after the war at Troy.', cam: c(33.5, 35.1, 330, 54), sea: 0 },
    ],
    recorded: 'the spit from Palaepaphos with a Greek personal name of the 11th century BC in syllabic script; Salamis in the place of Enkomi about the end of that century; the legend of Teucer.',
    assumed: 'the name Opheltas and the tomb (Skales, tomb 49) follow V. Karageorghis\'s publication of 1983, which we have not read ourselves. ' + SIGN,
    sources: [
      WP('Ten_city-kingdoms_of_Cyprus', 'An obelos from Palaepaphos bearing an 11th-century BC Greek personal name in syllabic script further corroborates a Greek presence on Cyprus'),
      { title: 'Palaepaphos-Skales: An Iron Age Cemetery in Cyprus', by: 'V. Karageorghis', year: 1983, where: 'Konstanz (not read by us)', tier: 1 },
      WP('Ten_city-kingdoms_of_Cyprus', 'Salamis and Kourion, for example, supplanted the major sites Enkomi and (possibly) Episkopi Bamboula around the end of the 11th century BC.'),
      WP('Salamis,_Cyprus', 'Teucer, son of Telamon, who could not return home after the Trojan War because he had failed to avenge his brother Ajax.'),
    ],
  },
  {
    id: 'kition', year: -850, when: '1200s to 800s BC', era: 'kingdoms', kind: 'settle', status: 'single-source',
    title: 'Kition: temples, ships and Phoenicians', short: 'Phoenicians at Kition',
    places: [{ name: 'Kition', lon: 33.6306, lat: 34.9233, r: 8 }], glyph: 'temple',
    where: ['Kition (Larnaca)', 'Under today\'s Larnaca, at the place of the excavations.'],
    steps: [
      { text: 'At Kition, where Larnaca is today, a town wall goes up in the 1200s BC, and temples of large cut blocks. Five have been found; the largest measures 35 by 22 m.', cam: c(33.63, 35.02, 170, 54), sea: 0 },
      { text: 'On the wall of one temple somebody scratches pictures of ships.', cam: c(33.63, 34.945, 60, 50), sea: 0 },
      { text: 'After about 850 BC settlers from Phoenicia, on the coast opposite, rebuild the temples for their own gods. One becomes a sanctuary of Astarte.', cam: c(34.5, 34.8, 420, 56), sea: 0, arrows: [{ from: [35.65, 34.05], to: [33.75, 34.88], bend: 0.09, label: 'Settlers from Phoenicia' }] },
    ],
    recorded: 'the defensive wall of the 13th century BC, the five temples, the ship pictures on the wall of temple 1, the Phoenician rebuilding after about 850 BC, the sanctuary of Astarte.',
    assumed: 'the line of the arrow. ' + SIGN,
    sources: [
      WP('Kition', 'Excavations have revealed part of a defensive wall, dating from the 13th century BC'),
      WP('Kition', 'Temple (1) has Late Bronze Age graffiti of ships on the façade of the south wall.'),
      WP('Kition', "After c. 850 BC, the city's sanctuaries were rebuilt and reused by Phoenician settlers."),
      { title: 'The Phoenician Period Necropolis of Kition, vol. I', by: 'S. Hadjisavvas', year: 2013, where: 'as cited in Wikipedia, "Kition"', url: 'https://en.wikipedia.org/wiki/Kition', tier: 2 },
    ],
  },
  {
    id: 'salamis', year: -700, when: 'The 700s and 600s BC', era: 'kingdoms', kind: 'political', status: 'single-source',
    title: 'Kings buried like the heroes of Homer', short: 'The royal tombs of Salamis',
    places: [{ name: 'Salamis', lon: 33.9, lat: 35.185, r: 8 }], glyph: 'chariot',
    where: ['Salamis', 'The tombs lie outside the town of Salamis, on the east coast north of Famagusta.'],
    steps: [
      { text: 'In the 700s and 600s BC the rulers of Salamis are buried in great tombs with rich gifts, some brought from Egypt and Syria.', cam: c(33.85, 35.25, 170, 54), sea: 0 },
      { text: 'The dead are brought to the grave on a chariot, and the horses are killed there in their honour.', cam: c(33.9, 35.21, 60, 50), sea: 0 },
      { text: 'In one tomb stand thrones decorated with ivory and a bronze cauldron ringed with the heads of griffins. These are the funerals that Homer describes.', cam: c(33.9, 35.21, 60, 50, 22), sea: 0 },
    ],
    recorded: 'the royal tombs with chariots and rich gifts, some from Egypt and Syria; the sacrifice of horses; the ivory furniture and the bronze cauldron of tomb 79; the likeness to the burials in Homer.',
    assumed: 'the form of the chariot in the sign. ' + SIGN,
    sources: [
      { title: 'Salamis in Cyprus: Homeric, Hellenistic and Roman', by: 'V. Karageorghis (the excavator)', year: 1969, where: 'as cited in Wikipedia, "Salamis, Cyprus"', url: 'https://en.wikipedia.org/wiki/Salamis,_Cyprus', tier: 1, quote: 'burial customs observed in the "royal tombs" of Salamis relate directly to Homeric rites, such as the sacrifice of horses in honor of the dead' },
      WP('Salamis,_Cyprus', 'the so-called royal-tombs, containing chariots and extremely rich grave gifts, including imports from Egypt and Syria.'),
      { title: 'Salamis, royal tombs: ivory', by: 'Livius.org', url: 'https://www.livius.org/pictures/cyprus/famagusta-salamis/salamis-royal-tombs/salamis-royal-tombs-ivory/', tier: 3 },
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
      { text: 'In 673 to 672 BC his grandson Esarhaddon lists ten: the kings of Idalion, Chytroi, Salamis, Paphos, Soloi, Kourion, Tamassos, the "New Town", Ledra and Nuria.', cam: c(33.6, 35.1, 470, 56), sea: 0, upto: 9, arrows: [{ from: [34.3, 35.35], to: [36.3, 35.9], bend: -0.08, label: 'To Assyria' }] },
      { text: 'The ninth is "Unasagusu, king of Lidir": Onasagoras of Ledra. It is the first time the place is written down.', cam: c(33.364, 35.2, 150, 52), sea: 0, upto: 9, labels: [[33.364, 35.172, 'Ledra', 'pin']] },
      { text: 'Ledra stands where Nicosia is now. Its own memory starts earlier, on a hill by the river. The archive returns there.', cam: c(33.364, 35.19, 60, 46), sea: 0, upto: 9, labels: [[33.364, 35.172, 'Ledra, later Nicosia', 'pin']] },
    ],
    recorded: 'the stone of Sargon II found at Larnaca in 1845 (now in Berlin); the list of ten kings on the prism of Esarhaddon from Nineveh, with Unasagusu of Lidir.',
    assumed: 'the size of each lit patch: the borders of the kingdoms are not known.',
    sources: [
      { title: 'Esarhaddon 1 (the Nineveh prism), column v, lines 54-73', by: 'J. Novotny, C. Grubbs (eds), Royal Inscriptions of the Neo-Assyrian Period, Oracc Q003230; as given in Wikipedia, "Ten city-kingdoms of Cyprus"', url: 'http://oracc.museum.upenn.edu/rinap/rinap4/Q003230/', tier: 1, quote: 'Ledra (Lidir), ruled by Onasagoras (Unasagusu)' },
      WP('Sargon_Stele', 'found in the autumn of 1845 in Cyprus on the site of the former city-kingdom of Kition'),
      WP('Ten_city-kingdoms_of_Cyprus', 'mentions the subjugation of seven kings of Cyprus ("Ya").'),
    ],
  },
];
