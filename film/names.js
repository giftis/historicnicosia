// Round 19: what a place was called in each period. [from year, name]. Sources: the facts of the landmark; Selimiye: renamed by the Mufti on 13 August 1954 (Wikipedia, Selimiye Mosque and Ayia Sophia quarter).
const NAMES = {
  'st-sophia': [[1209, 'Cathedral of St Sophia'], [1570.7, 'St Sophia Mosque (Ayasofya)'], [1954.62, 'Selimiye Mosque (St Sophia)']],
  omeriye: [[1300, 'Augustinian church of St Mary'], [1571, '\u00d6meriye Mosque']],
  'haydar-pasha': [[1300, 'St Catherine'], [1570.7, 'Haydar Pasha Mosque']],
  'armenian-church': [[1308, 'Notre Dame de Tyre'], [1570.9, 'Armenian church (Notre Dame de Tyre)']],
  bedesten: [[500, 'St Nicholas'], [1573, 'Bedesten (St Nicholas)']],
  'lusignan-palace': [[1427, 'Royal palace'], [1489, 'Governor\u2019s palace'], [1571, 'Saray (governor\u2019s palace)']],
  'presidential-palace': [[1937, 'Government House'], [1960.6, 'Presidential Palace']],
  'pancyprian-gymnasium': [[1812, 'Hellenic School'], [1898.5, 'Pancyprian Gymnasium']],
};
export function nameAt(id, year, full) { const N = NAMES[id]; if (!N) return String(full || '').split(/ \/ | \(/)[0].replace('reconstructed house', 'house'); /* film edition */ let n = N[0][1]; for (const q of N) if (year >= q[0]) n = q[1]; return n; }
