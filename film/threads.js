// Film edition (22.12.2026): what belongs together, so that a memory is told with what came before it.
// 1. Layers of a place: every memory that happened on the same spot (within 65 m of it), in order of time. Worked out from the places in the data.
// 2. Threads: memories about one thing across the town (the walls, the river, the crown ...). Chosen by hand from the memories' own titles and texts.
// 3. Notes: one sentence where a source ties two memories together; the source is named in the sentence.
// Nothing else is claimed: the words shown are the other memory's own year and title. The years 1955 to 1974 and 1821 are in no hand-made thread.
const T = [
  ['The hill of the lion', ['ev-e-1382-peter2-dies', 'ev-e-1385-cava', 'ev-1426', 'ev-n-1872-faneromeni']],
  ['St George of Mangana', ['ev-n-1453-mangana', 'ev-n-1567-mangana-demolished']],
  ['Latin and Greek church', ['ev-n-1196-cathedral-chapter', 'ev-e-1231-monks', 'ev-e-1329-archbishops-palace', 'ev-e-1457-james-chamberlain', 'ev-e-1596-dandini', 'ev-n-1668-council', 'ev-n-1754-firman']],
  ['The siege of 1570', ['ev-n-1565-savorgnano-report', 'ev-1567-works', 'ev-n-1567-dominic-demolished', 'ev-n-1567-mangana-demolished', 'ev-walls-unfinished', 'ev-siege-camp', 'ev-e-1570-village-camp', 'ev-siege-forts', 'ev-siege-sortie', 'ev-siege-trenches', 'ev-siege-fall', 'ev-n-1570-dandolo', 'ev-n-1570-selimiye-friday', 'ev-n-1570-armenian-grant']],
  ['The walls of the town', ['ev-n-1211-castle', 'ev-e-1368-margarita', 'ev-1375', 'ev-n-1460-otto-walls', 'ev-n-1565-savorgnano-report', 'ev-1567-works', 'ev-walls-unfinished', 'ev-siege-fall', 'ev-n-1769-bastion-garden', 'ev-1879-cutting', 'ev-n-1882-hajisavvas-opening', 'ev-e-1931-bus', 'ev-e-1944-municipal-offices', 'ev1969', 'ev-n-1980-famagusta-gate', 'ev2021']],
  ['The river', ['ev-1330', 'ev-1789', 'ev-1859', 'ev-1881-riverbed']],
  ['The crown', ['ev1192', 'ev-e-1225-henry1-crowned', 'ev-n-1267-hugh3-coronation', 'ev-e-1285-henry2-crowned', 'ev-e-1306-amalric-power', 'ev-n-1310-amalric-murder', 'ev-e-1310-henry2-returns', 'ev-n-1324-henry2-death', 'ev-e-1324-hugh4-crowned', 'ev-n-1359-peter1-crowned', 'ev-n-1369-peter1-murder', 'ev-e-1372-peter2-crowned', 'ev-e-1382-peter2-dies', 'ev-e-1385-james1-crowned', 'ev-n-1398-janus-crowned', 'ev-e-1442-helena-wedding', 'ev-e-1458-helena-dies', 'ev-e-1460-james2-claims', 'ev-n-1489-cornaro-departs', 'ev1489']],
  ['Earthquakes', ['ev-1267', 'ev-1303', 'ev-n-1480-quake', 'ev-1491', 'ev-n-1547-sophia-quake', 'ev-n-1564-sophia-restored', 'ev-n-1735-quake', 'ev-n-1741-quake', 'ev-e-1852-quake']],
  ['Plague and hunger', ['ev-n-1348-nuns-pestilence', 'ev-e-1393-plague-strovolos', 'ev-e-1419-epidemic', 'ev-e-1641-famine', 'ev-e-1668-locusts']],
  ['The Templars', ['ev-n-1192-templar-revolt', 'ev-e-1308-templars-arrested', 'ev-e-1313-templars-dissolved']],
  ['The last Byzantine governors', ['ev-e-1091-rhapsomates', 'ev-e-1123-governor', 'ev-n-1183-isaac-last-governor', 'ev-e-1185-isaac-crowned', 'ev1191']],
  ['After the conquest: old houses, new uses', ['ev-n-1570-selimiye-friday', 'ev-n-1571-omeriye', 'ev-e-1571-sarayonu', 'ev-e-1571-yeni-cami', 'ev-1572-han', 'ev-n-1573-bedesten', 'ev-e-1573-haydar-pasha', 'ev-n-1571-buyuk-hamam']],
  ['Markets and trades', ['ev-e-1300-dyers', 'ev-e-1491-cloth', 'ev-n-1573-bedesten', 'ev-n-1683-vanbruyn', 'ev-n-1769-mariti-bazaar', 'ev-e-1873-bazaars', 'ev-e-1928-awnings', 'ev-e-1932-market']],
  ['Travellers describe the town', ['ev-e-1211-ostrich', 'ev-n-1335-jacobus-verona', 'ev-n-1394-martoni', 'ev-n-1396-anglure', 'ev-n-1460-otto-walls', 'ev-n-1483-faber', 'ev-n-1518-le-saige', 'ev-n-1553-locke', 'ev-n-1599-cotovicus', 'ev-n-1610-sandys', 'ev-n-1631-stochove', 'ev-n-1738-pococke', 'ev-n-1750-drummond-gardens', 'ev-n-1801-clarke', 'ev-n-1806-alibey', 'ev-n-1814-kinneir-turner', 'ev-e-1873-salvator']],
  ['Governors and risings', ['ev-n-1680-boyaci', 'ev-n-1764-chil-osman', 'ev-n-1766-khalil-siege', 'ev-n-1804-turks-rising']],
  ['British rule', ['ev-1878-british', 'ev-1878-govhouse', 'ev-e-1879-census', 'ev-e-1881-kitchener', 'ev-1882-municipal', 'ev-n-1914-annexation', 'ev-n-1925-crown-colony', 'ev-1931-fire', 'ev-n-1937-government-house']],
  ['The museum', ['ev-n-1882-cyprus-museum-founde', 'ev-n-1908-cyprus-museum-buildi', 'ev-e-2023-museum']],
  ['Schools', ['ev-n-1812-hellenic-school', 'ev-n-1857-faneromeni-school', 'ev-n-1862-rusdiye', 'ev-e-1883-dometios-school', 'ev-n-1898-gymnasium-rebuilt', 'ev-n-1900-english-school', 'ev-e-1922-american-academy', 'ev-n-1924-melkonian', 'ev-e-1961-cyprus-college', 'ev-e-1968-hti', 'ev-e-1972-nareg', 'ev-n-1989-university-of-cyprus']],
  ['Wheels, rails and wings', ['ev-e-1890-bicycle', 'ev-1905-railway', 'ev-e-1931-bus', 'ev-e-1947-airport', 'ev-e-1951-last-train']],
  ['The town grows beyond its walls', ['ev-e-1815-villages', 'ev-e-1923-boundaries', 'ev-e-1926-villas', 'ev-e-1950-villages-grow', 'ev-e-1968-suburbs', 'ev-e-1986-municipalities']],
  ['Crossings', ['ev-2003', 'ev-n-2007-ledra-street-wall', 'ev-2008', 'ev-n-2011-home-for-cooperation', 'ev-n-2020-crossings-closed']],
  ['From village to capital', ['ev-e-485-village', 'ev-n-647-salamis-inland', 'ev965', 'ev-n-1196-cathedral-chapter']],
  ['War comes to the town', ['ev-e-1156-raid', 'ev-e-1229-ibelins-nicosia', 'ev-e-1232-agridi', 'ev-1373', 'ev-1426', 'ev-n-1427-alexis-executed']],
  ['Churches of the town', ['ev-e-1450-chrysaliniotissa', 'ev-e-1540-missirikou', 'ev-n-1662-st-john', 'ev-n-1695-trypiotis', 'ev-n-1720-st-john-archbishop', 'ev-e-1736-antonios', 'ev-e-1758-loukas', 'ev-e-1851-savvas', 'ev-n-1854-ay-kassianos', 'ev-n-1872-faneromeni', 'ev-e-2021-barnabas']],
  ['Mosques, lodges and schools of the Ottoman town', ['ev-n-1593-mevlevi', 'ev-e-1748-medrese', 'ev-e-1825-turunclu', 'ev-n-1826-iplik-pazari', 'ev-e-1826-tahtelkale', 'ev-n-1827-laleli', 'ev-e-1829-library', 'ev-n-1845-arab-ahmet', 'ev-e-1902-akkavuk']],
  ['Inns and houses', ['ev-1572-han', 'ev-n-1680-kumarcilar', 'ev-n-1793-kornesios', 'ev-n-1801-dervish-pasha', 'ev-e-1896-samanbahce', 'ev-e-1996-eaved-house']],
  ['The Armenians of Nicosia', ['ev-n-1570-armenian-grant', 'ev-n-1860-belfry', 'ev-e-1892-sourp-boghos', 'ev-n-1924-melkonian', 'ev-e-1972-nareg', 'ev-e-1992-armenian-monument']],
  ['Counting the town', ['ev-n-1723-count', 'ev-n-1831-census', 'ev-e-1879-census', 'ev-e-1881-kitchener']],
  ['Water, light and drains', ['ev-n-1803-silihtar', 'ev-e-1912-electric-light', 'ev-n-1971-sewerage-project']],
  ['Gardens, games and theatres', ['ev-e-1901-gardens', 'ev-e-1902-gsp', 'ev-e-1934-races', 'ev-e-1935-football', 'ev-n-1967-municipal-theatre', 'ev-e-1970-thoc', 'ev-e-1999-gsp-gone', 'ev-n-2012-state-theatre']],
];
// a sentence that a source gives for the tie between a memory and the one before it in its thread
const NOTES = {
  'ev-e-1385-cava': 'The hill is natural: layers of conglomerate and beds of sea-shells under a flat stratum of hard rock. Bronze Age tombs lie at its south end (Jeffery 1918)',
  'ev-1426': 'The convent at La Cava is sacked in this raid; the nuns come back to it later (Hill)',
  'ev-n-1872-faneromeni': 'Reported: about 1870 most of what still stood of La Cava was pulled down for the stone of this church (Aglandjia municipality; Jeffery 1918 writes of stone robbers)',
};
const yr = (e) => (e.show_year != null ? e.show_year : e.year), short = (y) => { y = Math.floor(y + 1e-9); return y <= 0 ? (-y || 1) + ' BC' : String(y); };

export function createThreads(list) {
  const find = (k) => list.find((e) => e.id === k) || list.find((e) => e.id.startsWith(k)), row = (e) => ({ id: e.id, y: yr(e), when: short(yr(e)), title: e.title });
  const threads = T.map(([name, ids]) => ({ name, ev: ids.map((k) => { const e = find(k); if (!e) console.warn('threads: no memory for ' + k); return e; }).filter(Boolean).sort((a, b) => yr(a) - yr(b)) }));
  const placed = list.filter((e) => e.place && e.place.x != null && e.place.certainty !== 'unknown');
  function of(e) {
    const out = { place: [], later: null, threads: [] }, P = e.place;
    if (P && P.x != null && P.certainty !== 'unknown') { const near = placed.filter((q) => q !== e && Math.hypot(q.place.x - P.x, q.place.y - P.y) < 65).sort((a, b) => yr(a) - yr(b)); out.place = near.filter((q) => yr(q) < yr(e)).map(row); const l = near.find((q) => yr(q) > yr(e)); out.later = l ? row(l) : null; }
    for (const t of threads) { const i = t.ev.indexOf(e); if (i < 0) continue; out.threads.push({ name: t.name, i: i + 1, n: t.ev.length, prev: i > 0 ? row(t.ev[i - 1]) : null, next: i < t.ev.length - 1 ? row(t.ev[i + 1]) : null, note: out.threads.length ? null : NOTES[e.id] || null }); if (out.threads.length >= (out.place.length ? 1 : 2)) break; } /* the note once; one thread beside the layers of a place, two where there are none */
    return out;
  }
  return { of, threads };
}
