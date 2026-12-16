// Period rules for the city view (round 7): what the sources say about conditions before and after 1878. Pure functions and constants, no three.js.
// Sources: docs/REVIEW-2026-12-15.md, "Addendum: monuments and period conditions".

export const T_BRITISH = 1878;          // before this: unpaved earth streets, mud-brick houses, flat roofs
export const T_ASPHALT = 1930;          // asphalt on main streets from about here
export const T_OTTOMAN = 1570;
export const T_VENICE = 1567;
// Share of the non-landmark e=1 (estimated) houses inside the walls that are hidden before 1878, so the city reads as full of gardens, open
// ground and ruins as the travellers describe it. One named constant; the choice per house is a stable hash, not random per load.
export const HOUSE_THIN_SHARE = 0.30;
export const THIN_NOTE = "House density before 1878 reduced to match travellers' accounts; individual plots are illustrative.";
export const STREET_WIDTH_EARTH = { major: 4.5, minor: 3.2, foot: 1.8 }; // metres, before 1878 inside the walls (sources: 10 to 15 feet at most)
export const STREET_WIDTH_OUT = { major: 5.0, minor: 3.6, foot: 2.0 };   // dirt tracks outside the walls before 1878

export const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const stableHash = (b) => hash(b.r[0] * 0.713 + 11.3, b.r[1] * 0.397 + 5.9); // per building, independent of array order

// ---- landmark form -> model. The old id-based rule stays as fallback when `form` is missing.
const NEW_FORMS = new Set(['column', 'hammam', 'aqueduct', 'monument', 'school', 'government', 'theatre', 'square']);
const OLD_ID = { 'st-sophia': 'gothic', 'haydar-pasha': 'gothic', 'armenian-church': 'gothic', 'bedesten': 'gothic', 'chrysaliniotissa': 'orthodox', 'trypiotis': 'orthodox',
  'faneromeni': 'orthodox', 'st-john': 'orthodox', 'omeriye': 'gothic', 'arab-ahmet': 'mosque', 'bayraktar': 'mosque', 'mevlevi-tekke': 'tekke', 'famagusta-gate': 'gate',
  'kyrenia-gate': 'gate', 'paphos-gate': 'gate', 'buyuk-han': 'han', 'kumarcilar-han': 'han' };
const FORM_FALLBACK = { cathedral: 'gothic', 'gothic-church': 'gothic', church: 'orthodox', mosque: 'mosque', han: 'han', gate: 'gate', market: 'gothic' };
export function landmarkModel(id, name, form) {
  if (id === 'bandabuliya') return 'hall'; if (id === 'archbishops-palace') return 'arcaded'; if (id === 'cyprus-museum') return 'government'; // round 17: a market hall of 1932, a palace of 1960 with arcades, a museum with a portico
  if (form && NEW_FORMS.has(form)) return form;
  if (OLD_ID[id]) return OLD_ID[id];
  const nm = String(name || '');
  if (/mosque|camii/i.test(nm)) return 'mosque'; if (/cathedral|church|monastery/i.test(nm)) return 'orthodox';
  if (/\bhan\b|inn/i.test(nm)) return 'han'; if (/gate/i.test(nm)) return 'gate';
  return FORM_FALLBACK[form] || null;
}

// ---- house walls before 1878: mostly mud brick and earth plaster; stone bases; better stone houses near the centre (about 1 in 6)
export function earlyWallClass(r, distCentre) {
  if (distCentre < 330 && r < 1 / 6) return 'S';
  const q = hash(r * 97.3, 4.1);
  return q < 0.60 ? 'E' : q < 0.84 ? 'P' : 'R';
}

// ---- species in gardens: date palms dominate before 1700, citrus / olive / mulberry after (Stochove 1631, Hurtrel 1670, 1750-1815 accounts)
export function gardenSpecies(u, early) {
  if (early) return u < 0.68 ? 'datepalm' : u < 0.80 ? 'cypress' : u < 0.90 ? 'citrus' : u < 0.96 ? 'mulberry' : 'olive';
  return u < 0.34 ? 'citrus' : u < 0.58 ? 'olive' : u < 0.80 ? 'mulberry' : u < 0.90 ? 'datepalm' : 'cypress';
}
export const T_SPECIES_SHIFT = 1700;

// ---- road lookup grid: is (x, y) within d metres of a road centre line?
export function roadGrid(roads, cell = 8) {
  const m = new Map(), key = (x, y) => Math.floor(x / cell) + ',' + Math.floor(y / cell);
  for (const rd of roads) {
    const p = rd.p, w = rd.c === 'major' ? 9 : 5.5;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(l / 3));
      for (let s = 0; s <= n; s++) { const x = p[i] + dx * s / n, y = p[i + 1] + dy * s / n, k = key(x, y); (m.get(k) || m.set(k, []).get(k)).push([x, y, rd.c === 'major' ? 1 : 0, w]); }
    }
  }
  return {
    near(x, y, d, majorOnly) {
      const r = Math.ceil(d / cell);
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
        const l = m.get((Math.floor(x / cell) + i) + ',' + (Math.floor(y / cell) + j)); if (!l) continue;
        for (const q of l) if ((!majorOnly || q[2]) && Math.hypot(q[0] - x, q[1] - y) < d) return true;
      }
      return false;
    },
  };
}

// ---- the Long Market: route Paphos Gate -> (near the Bedesten) -> Famagusta Gate through the existing street geometry; returns the stretch of path near the Bedesten
export function longMarket(roads, paphos, famagusta, bedesten, halfLen = 120) {
  const snap = 4, nodes = [], idx = new Map(), key = (x, y) => Math.round(x / snap) + ',' + Math.round(y / snap);
  const node = (x, y) => { const k = key(x, y); let i = idx.get(k); if (i == null) { i = nodes.length; idx.set(k, i); nodes.push({ x, y, e: [] }); } return i; };
  for (const rd of roads) {
    if (rd.f > 1700) continue; // only streets that exist in the period of the bazaar
    const p = rd.p; let prev = -1;
    for (let i = 0; i + 1 < p.length; i += 2) {
      const a = node(p[i], p[i + 1]);
      if (prev >= 0 && prev !== a) { const l = Math.hypot(nodes[a].x - nodes[prev].x, nodes[a].y - nodes[prev].y), w = rd.c === 'major' ? 0.6 : rd.c === 'foot' ? 1.6 : 1; nodes[prev].e.push([a, l * w, l]); nodes[a].e.push([prev, l * w, l]); }
      prev = a;
    }
  }
  const nearest = (q) => { let b = -1, bd = 1e12; nodes.forEach((n, i) => { const d = (n.x - q[0]) ** 2 + (n.y - q[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  const dij = (s, t) => {
    const d = new Float64Array(nodes.length).fill(1e15), pr = new Int32Array(nodes.length).fill(-1), done = new Uint8Array(nodes.length); d[s] = 0;
    for (;;) { let u = -1, ub = 1e14; for (let i = 0; i < nodes.length; i++) if (!done[i] && d[i] < ub) { ub = d[i]; u = i; } if (u < 0 || u === t) break; done[u] = 1;
      for (const [v, w] of nodes[u].e) if (d[u] + w < d[v]) { d[v] = d[u] + w; pr[v] = u; } }
    if (d[t] > 1e14) return null; const path = []; for (let v = t; v >= 0; v = pr[v]) path.push(v); return path.reverse();
  };
  if (!nodes.length) return null;
  const a = nearest(paphos), m = nearest(bedesten), z = nearest(famagusta);
  const p1 = dij(a, m), p2 = dij(m, z);
  let pts;
  if (p1 && p2) pts = p1.concat(p2.slice(1)).map((i) => [nodes[i].x, nodes[i].y]);
  else if (p1) pts = p1.map((i) => [nodes[i].x, nodes[i].y]); else if (p2) pts = p2.map((i) => [nodes[i].x, nodes[i].y]); else return null;
  // cumulative length; keep the stretch within +-halfLen of the point nearest the Bedesten
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  let ib = 0, bd = 1e12; pts.forEach((q, i) => { const d = (q[0] - bedesten[0]) ** 2 + (q[1] - bedesten[1]) ** 2; if (d < bd) { bd = d; ib = i; } });
  const out = []; for (let i = 0; i < pts.length; i++) if (Math.abs(cum[i] - cum[ib]) <= halfLen) out.push(pts[i]);
  return out.length > 1 ? { pts: out, whole: pts } : null;
}
