// Piece L: movement through the city. Self-contained ES module; three.js is passed in by the caller.
// World axes follow city.js: x = east (metres from city.centre), y = up, z = -north. city.json points are [x, north, ...].
// Models: CC0 Quaternius glTF files in web/assets/life (see manifest.json), baked at load time to vertex-animation poses
// so that InstancedMesh still draws whole crowds. Three levels of detail: model (< 60 m), simple (< 200 m), impostor box.
import { STREET_WIDTH_EARTH, STREET_WIDTH_OUT } from './period.js?v=2612251506';
import { horse as horseInto, cart as cartInto, spoked, finish } from './animals.js?v=2612251506';
import { createPoses } from './poses.js?v=2612251506';
const CLS = ['major', 'minor', 'foot'];
export const LIFE_NOTE = 'Movement: illustrative in every era.';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ramp = (y, a, b) => clamp((y - a) / (b - a), 0, 1);

const WROBE = 0, WMOD = 1, DONKEY = 2, CAMEL = 3, RIDER = 4, HCART = 5, CARRIAGE = 6, BIKE = 7, CAROLD = 8, CAR = 9, VAN = 10, BUS = 11, MOTO = 12;
const NK = 13;
const VEHICLE = new Set([HCART, CARRIAGE, CAROLD, CAR, VAN, BUS, MOTO]);
const ANIMAL = new Set([DONKEY, CAMEL, RIDER]);
const LANED = new Set([DONKEY, CAMEL, RIDER, HCART, CARRIAGE, BIKE, CAROLD, CAR, VAN, BUS, MOTO]); // keep to a lane, follow the one ahead
const NAMES = ['walker (robe)', 'walker', 'donkey/mule', 'camel', 'rider', 'horse cart', 'carriage', 'bicycle', 'early car', 'car', 'van', 'bus', 'motorcycle'];
const LEN = [0.5, 0.5, 1.6, 2.2, 2.0, 4.6, 4.2, 1.8, 3.8, 4.1, 5.2, 10.5, 2.0]; // body length used for following distance
const WHEELR = [0, 0, 0, 0, 0, 0.5, 0.45, 0.33, 0.35, 0.33, 0.38, 0.5, 0.3];
const IMP = [[0.5, 1.7, 0.35], [0.5, 1.7, 0.35], [0.5, 1.2, 1.5], [0.7, 2.2, 2.2], [0.7, 2.1, 1.6], [1.4, 1.9, 4.2], [1.3, 2.0, 4.2], [0.4, 1.5, 1.7], [1.6, 1.5, 3.8], [1.8, 1.4, 4.1], [1.9, 1.9, 5.2], [2.5, 3.0, 10.5], [0.5, 1.5, 2.0]];

const BUFFER_LL = [[33.3535, 35.1782], [33.3547, 35.1776], [33.3585, 35.1760], [33.3605, 35.1748], [33.36125, 35.17445], [33.3640, 35.1740], [33.3665, 35.1741], [33.3700, 35.1736], [33.3735, 35.1732], [33.3780, 35.1725]];
const XING_LEDRA_LL = [33.3613, 35.1744], XING_PALACE_LL = [33.3547, 35.1776];
const PEDONLY_LL = [[[33.3609, 35.1722], [33.3613, 35.1746]], [[33.3600, 35.1729], [33.3640, 35.1727]]];
const MARKET_LL = [33.3641, 35.1761]; // Bedesten

export function createLife(opts) {
  const { THREE, scene, city } = opts;
  const groundHeight = opts.groundHeight || (() => 0);
  const q = opts.quality;
  const MAXN = typeof q === 'number' ? (q > 10 ? Math.floor(q) : q < 0.5 ? 400 : 1500) : (q === 'low' ? 400 : 1500);
  const R = MAXN <= 400 ? 400 : 500;
  const CAP0 = MAXN <= 400 ? 70 : 220; // detailed-model instances per kind
  const lon0 = city.centre[0], lat0 = city.centre[1];
  const KX = 111320.0 * Math.cos(lat0 * Math.PI / 180), KY = 110574.0;
  const ll = (p) => [(p[0] - lon0) * KX, -(p[1] - lat0) * KY];
  const uT = { value: 0 };
  let enabled = true;

  // ---------------------------------------------------------------- road graph
  const nodes = [], nodeCells = new Map();
  const nkey = (cx, cz) => cx * 65536 + cz;
  function nodeAt(x, z) {
    const cx = Math.floor(x / 3), cz = Math.floor(z / 3);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const l = nodeCells.get(nkey(cx + i, cz + j));
      if (l) for (const id of l) { const n = nodes[id]; if ((n.x - x) ** 2 + (n.z - z) ** 2 < 6.25) return id; }
    }
    const id = nodes.length; nodes.push({ x, z, adj: [] });
    const k = nkey(cx, cz); let l = nodeCells.get(k); if (!l) nodeCells.set(k, l = []); l.push(id);
    return id;
  }
  const bufPoly = BUFFER_LL.map(ll), xingL = ll(XING_LEDRA_LL), xingP = ll(XING_PALACE_LL), market = ll(MARKET_LL);
  const pedSegs = PEDONLY_LL.map((s) => [ll(s[0]), ll(s[1])]);
  function dSeg(px, pz, ax, az, bx, bz) {
    const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz;
    let t = l2 > 0 ? ((px - ax) * vx + (pz - az) * vz) / l2 : 0; t = clamp(t, 0, 1);
    return Math.hypot(px - ax - vx * t, pz - az - vz * t);
  }
  function dPoly(px, pz, poly) { let d = 1e9; for (let i = 0; i < poly.length - 1; i++) d = Math.min(d, dSeg(px, pz, poly[i][0], poly[i][1], poly[i + 1][0], poly[i + 1][1])); return d; }

  // rampart: segments, an inside-the-walls test by bearing, and the Paphos-Famagusta "Long Market" line
  const WS = [];
  for (const ln of city.lines || []) {
    if (ln.kind !== 'wall') continue;
    const p = ln.p;
    for (let i = 0; i + 3 < p.length; i += 2) WS.push({ ax: p[i], az: -p[i + 1], bx: p[i + 2], bz: -p[i + 3], f: ln.f, t: ln.t });
  }
  let wcx = 0, wcz = 0; for (const s of WS) { wcx += s.ax; wcz += s.az; } if (WS.length) { wcx /= WS.length; wcz /= WS.length; }
  const NB_ = 90, wrad = new Float32Array(NB_).fill(0);
  for (const s of WS) { for (const [x, z] of [[s.ax, s.az], [s.bx, s.bz]]) { const b = Math.floor((Math.atan2(z - wcz, x - wcx) + Math.PI) / (2 * Math.PI) * NB_) % NB_; wrad[b] = Math.max(wrad[b], Math.hypot(x - wcx, z - wcz)); } }
  for (let pass = 0; pass < 6; pass++) for (let b = 0; b < NB_; b++) if (wrad[b] === 0) { const a = wrad[(b + NB_ - 1) % NB_], c = wrad[(b + 1) % NB_]; if (a && c) wrad[b] = (a + c) / 2; else if (a || c) wrad[b] = a || c; }
  const insideWalls = (x, z) => { if (!WS.length) return true; const b = Math.floor((Math.atan2(z - wcz, x - wcx) + Math.PI) / (2 * Math.PI) * NB_) % NB_; return Math.hypot(x - wcx, z - wcz) < (wrad[b] || 1e9) * 0.97; };
  let mkA = [wcx - 500, wcz], mkB = [wcx + 500, wcz];
  { let w = null, e = null; for (const s of WS) for (const [x, z] of [[s.ax, s.az], [s.bx, s.bz]]) if (Math.abs(z - market[1]) < 350) { if (!w || x < w[0]) w = [x, z]; if (!e || x > e[0]) e = [x, z]; } if (w && e) { mkA = w; mkB = e; } }
  const distWall = (x, z) => { let d = 1e9; for (const s of WS) d = Math.min(d, dSeg(x, z, s.ax, s.az, s.bx, s.bz)); return d; };

  // UN buffer zone: city.json 'greenline' polylines are its north and south edges; a point is inside when a ray to the north crosses an odd number of edges
  const GL = []; for (const g of city.greenline || []) for (let i = 0; i + 3 < g.p.length; i += 2) GL.push([g.p[i], g.p[i + 1], g.p[i + 2], g.p[i + 3], g.f]);
  function zoneF(x, z) { // returns the zone's start year at this point, or 0 when outside
    if (!GL.length) return dPoly(x, z, bufPoly) < 38 ? 1974 : 0;
    const north = -z; let n = 0, f = 1e9;
    for (const s of GL) { const x0 = s[0], x1 = s[2]; if ((x0 > x) === (x1 > x)) continue; const yy = s[1] + (s[3] - s[1]) * (x - x0) / (x1 - x0); if (yy > north) { n++; f = Math.min(f, s[4]); } }
    return n & 1 ? f : 0;
  }
  const E = [], egrid = new Map();
  const ekey = (x, z) => Math.floor(x / 60) * 4096 + Math.floor(z / 60);
  const CW = [3, 1.15, 0.7];
  city.roads.forEach((rd, ri) => {
    const p = rd.p, cls = rd.c === 'major' ? 0 : rd.c === 'minor' ? 1 : 2, rw = rd.w || [6.4, 5, 5][cls];
    let prev = -1;
    for (let i = 0; i < p.length; i += 2) {
      const id = nodeAt(p[i], -p[i + 1]);
      if (prev >= 0 && id !== prev) {
        const a = nodes[prev], b = nodes[id], dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
        if (len > 0.3) {
          const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
          const e = { a: prev, b: id, x0: a.x, z0: a.z, x1: b.x, z1: b.z, ux: dx / len, uz: dz / len, len, nv: [], np: 0, f: rd.f, t: rd.t || 99999, cls, buf: false, xing: 0, ped: false, w0: CW[cls], mk: 1, inW: insideWalls(mx, mz), gate: false, th: -1, tc: null, td: 1,
            w: rw, ow: rd.o || 0, nar: cls !== 2 && !rd.o && rw < 4.2 ? (ri & 1 ? 1 : -1) : 0, ln: rd.l || 0, shut: !!rd.x, use: !!rd.u, pz: rd.pz || 0 }; // width, one-way direction, lanes: OpenStreetMap; nar: too narrow for two cars to pass, so cars take it in one direction
          const dm = Math.hypot(mx - market[0], mz - market[1]), dl = dSeg(mx, mz, mkA[0], mkA[1], mkB[0], mkB[1]);
          e.mk = 1 + 2.2 * Math.exp(-((dm / 260) ** 2)) + 2.0 * Math.exp(-((dl / 45) ** 2));
          e.gate = distWall(mx, mz) < 90;
          e.bufF = 0;
          for (let t = 0; t <= len + 11; t += 12) { const tt = Math.min(t, len); for (const o of [0, 6, -6]) { const f = zoneF(a.x + e.ux * tt - e.uz * o, a.z + e.uz * tt + e.ux * o); if (f) { e.buf = true; e.bufF = e.bufF ? Math.min(e.bufF, f) : f; } } }
          if (e.buf) { if (Math.hypot(mx - xingL[0], mz - xingL[1]) < 90) e.xing = 1; else if (Math.hypot(mx - xingP[0], mz - xingP[1]) < 90) e.xing = 2; }
          for (const s of pedSegs) if (dSeg(mx, mz, s[0][0], s[0][1], s[1][0], s[1][1]) < 16) e.ped = true;
          const ei = E.length; E.push(e); a.adj.push(ei); b.adj.push(ei);
          for (let t = 0; t <= len + 29; t += 30) {
            const tt = Math.min(t, len), k = ekey(a.x + e.ux * tt, a.z + e.uz * tt);
            let l = egrid.get(k); if (!l) egrid.set(k, l = []); if (l[l.length - 1] !== ei) l.push(ei);
          }
        }
      }
      prev = id;
    }
  });
  let MKMAX = 1; for (const e of E) MKMAX = Math.max(MKMAX, e.w0 * (1 + 2 * (e.mk - 1)));
  // ---- where on the street: lateral place in metres left of the centre line (seen in the direction of travel)
  const T_ONEWAY = 1970, T_PAVE = 1950; // one-way streets are those of today, shown from about 1970 (estimate); pavements from 1950
  const widthAt = (e, Y) => (Y < 1878 ? Math.min(e.w || 99, (e.inW ? STREET_WIDTH_EARTH : STREET_WIDTH_OUT)[CLS[e.cls]]) : e.w);
  const dirOf = (e, Y) => (e.ow && Y >= T_ONEWAY ? e.ow : Y >= 1878 ? e.nar : 0); // the only direction vehicles may take, or 0
  const lanesOf = (e, Y) => (e.ow && Y >= T_ONEWAY ? Math.max(1, e.ln || (e.w > 6 ? 2 : 1)) : dirOf(e, Y) ? 1 : Math.max(1, Math.floor(e.ln / 2)));
  const dirOk = (e, dir, k, Y) => { if (!VEHICLE.has(k)) return true; const d = dirOf(e, Y); return !d || d === dir; };
  function placeOn(a, e, Y) { const r9 = placeOn0(a, e, Y); if (VEHICLE.has(a.k)) return r9; const m9 = edgeSafe(e, Y); return Math.max(-m9, Math.min(m9, r9)); } /* round 91: people walk only as far from the middle of a lane as the houses leave room */
  function edgeSafe(e, Y) { const b = Math.floor(Y / 10); if (!e._sf) e._sf = {}; if (e._sf[b] != null) return e._sf[b]; const W = widthAt(e, Y); let r = 0; for (const off of [W / 2 + 0.8, W / 2 - 0.1, W * 0.36, W * 0.22, 0.5]) { if (off <= 0) continue; let hit = false; for (let s = 1; s < e.len - 1 && !hit; s += 1.2) for (const g of [-1, 1]) { const v = g * (off + 0.25); if (inBuilding(e.x0 + e.ux * s - e.uz * v, e.z0 + e.uz * s + e.ux * v, Y, null, null, true)) { hit = true; break; } } if (!hit) { r = off; break; } } return (e._sf[b] = r); }
  function placeOn0(a, e, Y) {
    const W = widthAt(e, Y), k = a.k;
    if (VEHICLE.has(k)) { const n = lanesOf(e, Y), lw = dirOf(e, Y) ? W / n : W / 2 / n; return W / 2 - ((a.id % n) + 0.5) * lw; } // the middle of a lane; they drive on the left
    if (k === BIKE) return W / 2 - 0.55;
    if (LANED.has(k)) return W * 0.25;
    const sg = a.side === -1 ? 1 : -1;
    if (e.cls === 2 || Y < 1878 || !vehEra || (e.ped && Y >= 1990)) return a.u * 0.42 * W; // streets without vehicles: anywhere
    if (Y >= T_PAVE) { const ps = paveSafe(e, Y); return sg * (ps === 2 ? W / 2 + 0.35 + (a.um - 0.85) * 1.6 : ps === 1 ? W / 2 - 0.45 - 0.3 * a.um : W * 0.2 * (0.5 + 0.5 * a.um)); } /* round 91: where the houses stand at the edge of the street, people walk along its edge, not inside the walls */
    return sg * (W / 2 * (0.5 + 0.4 * a.um)); // before 1950 along the edge of the street
  }
  function paveSafe(e, Y) { const b = Math.floor(Y / 10); if (!e._pv) e._pv = {}; if (e._pv[b] != null) return e._pv[b]; const W = widthAt(e, Y); let r = 2; for (const off of [W / 2 + 0.75, W / 2 - 0.1]) { let hit = false; for (let s = 1; s < e.len - 1 && !hit; s += 1.5) for (const g of [-1, 1]) { const v = g * off; if (inBuilding(e.x0 + e.ux * s - e.uz * v, e.z0 + e.uz * s + e.ux * v, Y, null, null, true)) { hit = true; break; } } if (!hit) break; r--; } return (e._pv[b] = r); }

  // ---------------------------------------------------------------- obstacles
  const BC = 16, bkey = (cx, cz) => (cx + 512) * 2048 + (cz + 512);
  const bgrid = new Map(), B = [];
  for (const b of (opts.drawn ? opts.drawn.map((q) => ({ r: q.r.flat(), f: q.f, t: q.t, k: q.k })) : city.b)) { /* round 81: the buildings as city.js draws them (split plots, later houses), not the raw list */
    const r = b.r, n = r.length >> 1; if (n < 3) continue;
    const poly = new Float32Array(n * 2); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) { const x = r[i * 2], z = -r[i * 2 + 1]; poly[i * 2] = x; poly[i * 2 + 1] = z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const bi = B.length; B.push({ poly, f: b.f, t: b.t, x0, x1, z0, z1, k: b.k });
    for (let cx = Math.floor(x0 / BC); cx <= Math.floor(x1 / BC); cx++) for (let cz = Math.floor(z0 / BC); cz <= Math.floor(z1 / BC); cz++) {
      const k = bkey(cx, cz); let l = bgrid.get(k); if (!l) bgrid.set(k, l = []); l.push(bi);
    }
  }
  function bAll(x, z, Y) { const l = bgrid.get(bkey(Math.floor(x / BC), Math.floor(z / BC))); if (!l) return []; return l.filter((i) => inBuilding(x, z, Y, null, i)); } /* round 91: every outline here (a building may be drawn as two) */
  function bIdx(x, z, Y) { /* round 90: which building (index) stands here, or -1 */ const l = bgrid.get(bkey(Math.floor(x / BC), Math.floor(z / BC))); if (!l) return -1; for (let i = 0; i < l.length; i++) if (inBuilding(x, z, Y, null, l[i])) return l[i]; return -1; }
  function inBuilding(x, z, Y, skip, only, open) {
    const l = only != null ? [only] : bgrid.get(bkey(Math.floor(x / BC), Math.floor(z / BC))); if (!l) return false;
    for (let i = 0; i < l.length; i++) {
      if (skip && skip.indexOf(l[i]) >= 0) continue; const b = B[l[i]]; if (open && b.k && OPENK.has(b.k)) continue; /* round 90: a gate is passed through, an open court is walked in */
      if (b.f > Y || Y >= b.t || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
      const p = b.poly, n = p.length >> 1; let c = false;
      for (let a = 0, j = n - 1; a < n; j = a++) {
        const zi = p[a * 2 + 1], zj = p[j * 2 + 1];
        if ((zi > z) !== (zj > z) && x < (p[j * 2] - p[a * 2]) * (z - zi) / (zj - zi) + p[a * 2]) c = !c;
      }
      if (c) return true;
    }
    return false;
  }
  const wgrid = new Map();
  WS.forEach((s, si) => {
    const L = Math.hypot(s.bx - s.ax, s.bz - s.az);
    for (let t = 0; t <= L + 8; t += 8) {
      const u = L > 0 ? Math.min(t, L) / L : 0, x = s.ax + (s.bx - s.ax) * u, z = s.az + (s.bz - s.az) * u;
      for (let i2 = -1; i2 <= 1; i2++) for (let j = -1; j <= 1; j++) {
        const k = bkey(Math.floor(x / BC) + i2, Math.floor(z / BC) + j); let l = wgrid.get(k); if (!l) wgrid.set(k, l = []); if (l[l.length - 1] !== si) l.push(si);
      }
    }
  });
  function nearWall(x, z, Y, d) {
    const l = wgrid.get(bkey(Math.floor(x / BC), Math.floor(z / BC))); if (!l) return false;
    for (const o of city.openings || []) if (Y >= o.f && Math.hypot(x - o.x, z + o.n) < o.r + 6) return false; // through an opening in the wall
    for (let i = 0; i < l.length; i++) { const s = WS[l[i]]; if (s.f <= Y && Y < s.t && dSeg(x, z, s.ax, s.az, s.bx, s.bz) < d) return true; }
    return false;
  }

  // ---------------------------------------------------------------- traffic cameras (years >= 2020)
  const cams = [];
  if (opts.traffic && opts.traffic.cameras) {
    for (const c of opts.traffic.cameras) {
      const h = new Array(24).fill(null); let tot = 0;
      for (const k in c.hours) { const v = c.hours[k]; h[+k] = Float32Array.from(v); tot += v.reduce((a, b) => a + b, 0); }
      if (tot < 50) continue;
      for (let i = 0; i < 24; i++) if (!h[i]) h[i] = new Float32Array(6);
      const [x, z] = ll([c.lon, c.lat]); cams.push({ x, z, h });
    }
  }
  const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
  const medVec = [], medTot = [];
  for (let h = 0; h < 24; h++) {
    const v = new Float32Array(6);
    for (let t = 0; t < 6; t++) v[t] = med(cams.map((c) => c.h[h][t]));
    medVec.push(v); medTot.push(med(cams.map((c) => c.h[h].reduce((a, b) => a + b, 0))));
  }
  const maxMedTot = Math.max(1, ...medTot);
  let hourCache = { t: 0, h: 12 };
  function localHour() {
    if (typeof opts.localHour === 'function') return opts.localHour();
    if (typeof opts.localHour === 'number') return opts.localHour;
    const n = Date.now();
    if (n - hourCache.t > 5000) {
      let h; try { h = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Nicosia' }).format(new Date()) % 24; } catch (e) { h = new Date().getHours(); }
      hourCache = { t: n, h };
    }
    return hourCache.h;
  }
  function edgeTraffic(e, h) {
    if (e.th === h) return e.tc;
    const mx = (e.x0 + e.x1) / 2, mz = (e.z0 + e.z1) / 2, acc = new Float32Array(6), mv = medVec[h];
    let ws = 0; const w0 = 1 / (450 * 450);
    for (const c of cams) { const d2 = (c.x - mx) ** 2 + (c.z - mz) ** 2; if (d2 > 900 * 900) continue; const w = 1 / (d2 + 2500); ws += w; const v = c.h[h]; for (let t = 0; t < 6; t++) acc[t] += v[t] * w; }
    let tot = 0; for (let t = 0; t < 6; t++) { acc[t] = (acc[t] + mv[t] * w0) / (ws + w0); tot += acc[t]; }
    e.th = h; e.tc = acc; e.td = clamp((tot + 5) / (medTot[h] + 5), 0.15, 3.5);
    return acc;
  }

  // ---------------------------------------------------------------- era mix
  function eraWeights(Y) {
    const w = new Float32Array(NK), old = Y < 1878;
    w[WROBE] = 3.2 * (1 - ramp(Y, 1890, 1950));
    w[WMOD] = 2.2 * ramp(Y, 1890, 1950);
    w[DONKEY] = (old ? 0.55 : 1.5) * (1 - ramp(Y, 1930, 1965));
    w[CAMEL] = Y < 1878 ? 0.18 : Y < 1935 ? 0.5 * (1 - ramp(Y, 1900, 1935)) : 0; // outside the walls only (see edgeOk)
    w[RIDER] = (old ? 0.12 : 0.3) * (1 - ramp(Y, 1920, 1950));
    w[HCART] = Y < 1770 || Y > 1955 ? 0 : old ? 0.22 : 0.35 * ramp(Y, 1878, 1890) * (1 - ramp(Y, 1930, 1955)); // before 1878: outside and at the gates only
    w[CARRIAGE] = Y < 1878 || Y > 1940 ? 0 : 0.25 * ramp(Y, 1878, 1890) * (1 - ramp(Y, 1915, 1940));
    w[BIKE] = Y < 1895 ? 0 : 0.9 * ramp(Y, 1895, 1925) * (1 - 0.6 * ramp(Y, 1960, 2000));
    w[CAROLD] = Y < 1910 || Y > 1972 ? 0 : (0.2 + 1.0 * ramp(Y, 1925, 1955)) * (1 - ramp(Y, 1950, 1972));
    w[CAR] = Y < 1948 ? 0 : 3.2 * ramp(Y, 1948, 1975);
    w[VAN] = Y < 1955 ? 0 : 0.5 * ramp(Y, 1955, 1975);
    w[BUS] = Y < 1935 ? 0 : 0.35 * ramp(Y, 1935, 1960);
    w[MOTO] = Y < 1950 ? 0 : 0.6 * ramp(Y, 1950, 1965);
    return w;
  }
  const popFactor = (Y) => 0.35 + 0.65 * ramp(Y, 1700, 1990);

  // ---------------------------------------------------------------- procedural geometry (own models and distant LODs)
  function G() { this.p = []; this.n = []; this.c = []; this.w = []; }
  const FACES = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  const NOW = [0, 0, 0];
  G.prototype.tri = function (a, b, c, n, col, wh) {
    const cx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), cy = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), cz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (cx * n[0] + cy * n[1] + cz * n[2] < 0) { const t = b; b = c; c = t; }
    for (const v of [a, b, c]) { this.p.push(v[0], v[1], v[2]); this.n.push(n[0], n[1], n[2]); this.c.push(col[0], col[1], col[2]); this.w.push(wh[0], wh[1], wh[2]); } };
  G.prototype.box = function (cx, y0, cz, w, h, d, col, top, bot) {
    top = top == null ? 1 : top; bot = bot == null ? 1 : bot;
    const cs = [];
    for (let i = 0; i < 8; i++) { const sx = i & 1 ? 1 : -1, sy = i & 2 ? 1 : 0, sz = i & 4 ? 1 : -1, s = sy ? top : bot; cs.push([cx + sx * w / 2 * s, y0 + sy * h, cz + sz * d / 2 * s]); }
    for (const f of FACES) {
      let [a, b, c, d2] = f.map((i) => cs[i]);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const fc = [(a[0] + c[0]) / 2 - cx, (a[1] + c[1]) / 2 - (y0 + h / 2), (a[2] + c[2]) / 2 - cz];
      if (nx * fc[0] + ny * fc[1] + nz * fc[2] < 0) { [b, d2] = [d2, b]; nx = -nx; ny = -ny; nz = -nz; }
      const l = Math.hypot(nx, ny, nz) || 1, n = [nx / l, ny / l, nz / l];
      this.tri(a, b, c, n, col, NOW); this.tri(a, c, d2, n, col, NOW);
    }
    return this;
  };
  // tapered cylinder: axis 'y' (from cy up), 'z' (from cz forward) or 'x' (wheel, centred, rotates with the wheel angle when wheel=true)
  G.prototype.cyl = function (axis, cx, cy, cz, r0, r1, len, col, seg, wheel) {
    seg = seg || 10; const wh = wheel ? [1, cy, cz] : NOW;
    const pt = (i, t, r) => { const a = i / seg * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r;
      return axis === 'y' ? [cx + c, cy + t * len, cz + s] : axis === 'z' ? [cx + c, cy + s, cz + t * len] : [cx + (t - 0.5) * len, cy + c, cz + s]; };
    const nrm = (i) => { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return axis === 'y' ? [c, 0, s] : axis === 'z' ? [c, s, 0] : [0, c, s]; };
    for (let i = 0; i < seg; i++) {
      const a0 = pt(i, 0, r0), a1 = pt(i + 1, 0, r0), b0 = pt(i, 1, r1), b1 = pt(i + 1, 1, r1), n = nrm(i + 0.5);
      this.tri(a0, a1, b1, n, col, wh); this.tri(a0, b1, b0, n, col, wh);
      const c0 = axis === 'y' ? [cx, cy, cz] : axis === 'z' ? [cx, cy, cz] : [cx - len / 2, cy, cz], c1 = axis === 'y' ? [cx, cy + len, cz] : axis === 'z' ? [cx, cy, cz + len] : [cx + len / 2, cy, cz];
      const nb = axis === 'y' ? [0, -1, 0] : axis === 'z' ? [0, 0, -1] : [-1, 0, 0], nt = [-nb[0], -nb[1], -nb[2]];
      this.tri(c0, a1, a0, nb, col, wh); this.tri(c1, b0, b1, nt, col, wh);
    }
    return this;
  };
  // round 8: lofted shell through elliptical rings [y, rx, rz, cz, foldAmp] (bottom to top), with a few vertical folds; and a tube between two points (sleeves)
  G.prototype.loft = function (rings, seg, col, folds) {
    const pt = (i, r) => { const a = i / seg * Math.PI * 2, f = 1 + r[4] * Math.cos(a * (folds || 6) + r[0] * 2.5); return [Math.cos(a) * r[1] * f, r[0], r[3] + Math.sin(a) * r[2] * f]; };
    for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < seg; i++) {
      const a0 = pt(i, rings[k]), a1 = pt(i + 1, rings[k]), b0 = pt(i, rings[k + 1]), b1 = pt(i + 1, rings[k + 1]), am = (i + 0.5) / seg * Math.PI * 2, nl = Math.hypot(Math.cos(am), 0.25, Math.sin(am));
      const n = [Math.cos(am) / nl, 0.25 / nl, Math.sin(am) / nl];
      this.tri(a0, a1, b1, n, col, NOW); this.tri(a0, b1, b0, n, col, NOW);
    }
    return this;
  };
  G.prototype.tubeAB = function (A, B, r0, r1, col, seg) {
    seg = seg || 7; const ax = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(ax[0], ax[1], ax[2]) || 1, d = [ax[0] / l, ax[1] / l, ax[2] / l], ref = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]]; const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const ring = (P, r, i) => { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [P[0] + (u[0] * c + v[0] * s) * r, P[1] + (u[1] * c + v[1] * s) * r, P[2] + (u[2] * c + v[2] * s) * r]; };
    for (let i = 0; i < seg; i++) { const am = (i + 0.5) / seg * Math.PI * 2, c = Math.cos(am), s = Math.sin(am), n = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s];
      const a0 = ring(A, r0, i), a1 = ring(A, r0, i + 1), b0 = ring(B, r1, i), b1 = ring(B, r1, i + 1); this.tri(a0, a1, b1, n, col, NOW); this.tri(a0, b1, b0, n, col, NOW); }
    return this;
  };
  G.prototype.wheel = function (x, r, z, wd, col) { return this.cyl('x', x, r, z, r, r, wd, col, 12, true); };
  G.prototype.build = function () {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aWh', new THREE.Float32BufferAttribute(this.w, 3));
    return g;
  };
  const W = [1, 1, 1], DK = [0.09, 0.09, 0.1], SK = [0.85, 0.66, 0.52], WOOD = [0.5, 0.36, 0.22], GLASS = [0.12, 0.17, 0.22], LEG = [0.32, 0.32, 0.38];
  function person(g, y, z, seated) {
    g.cyl('y', 0, y, z, 0.2, 0.17, 0.55, W, 8).cyl('y', 0, y + 0.55, z, 0.07, 0.07, 0.08, SK, 6).cyl('y', 0, y + 0.62, z, 0.1, 0.09, 0.22, SK, 8);
    if (seated) for (const s of [-1, 1]) g.cyl('y', s * 0.14, y - 0.5, z, 0.07, 0.06, 0.52, LEG, 6);
  }
  function quad(g, bodyCol, len, h, leg, zc) { // rounded four-legged body with neck and head; legs end at y=0
    const z0 = zc || 0, dk = bodyCol.map((c) => c * 0.8);
    g.cyl('z', 0, leg + h * 0.28, z0 - len / 2, h * 0.3, h * 0.3, len, bodyCol, 10);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.cyl('y', sx * 0.15, 0, z0 + sz * len * 0.36, 0.045, 0.06, leg + h * 0.15, dk, 6);
    g.cyl('y', 0, leg + h * 0.35, z0 + len * 0.5, 0.11, 0.08, h * 0.55, bodyCol, 8).cyl('z', 0, leg + h * 0.85, z0 + len * 0.45, 0.09, 0.06, 0.4, bodyCol, 8);
    g.cyl('y', 0, leg - 0.05, z0 - len * 0.55, 0.03, 0.02, h * 0.55, dk, 5);
  }
  function wagon(g, z, l, wid, wcol) { // open cart bed on spoke-less wheels
    g.box(0, 0.75, z, wid, 0.12, l, wcol).box(-wid / 2, 0.85, z, 0.07, 0.35, l, wcol).box(wid / 2, 0.85, z, 0.07, 0.35, l, wcol).box(0, 0.85, z - l / 2, wid, 0.35, 0.07, wcol);
    for (const s of [-1, 1]) g.wheel(s * (wid / 2 + 0.08), 0.5, z - 0.1, 0.08, DK);
  }
  const HAIR = [0.16, 0.11, 0.08]; function upper(g) { // round 52: shoulders, arms with hands, neck, a round head with hair: before, people far away were blocks like skittles
    g.cyl('y', 0, 1.28, 0, 0.19, 0.075, 0.13, W, 10).cyl('y', 0, 1.39, 0, 0.05, 0.05, 0.08, SK, 6).cyl('y', 0, 1.45, 0.01, 0.062, 0.098, 0.1, SK, 8).cyl('y', 0, 1.55, 0.005, 0.098, 0.09, 0.07, SK, 8).cyl('y', 0, 1.62, 0, 0.092, 0.04, 0.06, HAIR, 8).cyl('y', 0, 1.49, -0.055, 0.07, 0.085, 0.16, HAIR, 7);
    for (const s of [-1, 1]) g.cyl('y', s * 0.235, 0.84, 0.03, 0.04, 0.058, 0.5, W, 6).cyl('y', s * 0.235, 0.74, 0.035, 0.032, 0.036, 0.11, SK, 5); }
  const builders = {
    [WMOD]() { const g = new G(); for (const s of [-1, 1]) g.cyl('y', s * 0.1, 0, 0, 0.06, 0.07, 0.85, LEG, 6); g.cyl('y', 0, 0.82, 0, 0.15, 0.19, 0.46, W, 8); upper(g); return g; },
    [WROBE]() { const g = new G(); for (const s of [-1, 1]) g.box(s * 0.08, 0, 0.04, 0.11, 0.12, 0.24, [0.3, 0.22, 0.15]); g.cyl('y', 0, 0.1, 0, 0.25, 0.15, 0.82, W, 10).cyl('y', 0, 0.9, 0, 0.158, 0.158, 0.06, [0.3, 0.2, 0.12], 10).cyl('y', 0, 0.95, 0, 0.15, 0.19, 0.34, W, 10); upper(g); return g; },
    [DONKEY]() { const g = new G(); quad(g, [0.55, 0.5, 0.45], 1.0, 0.7, 0.62); g.cyl('y', -0.3, 0.8, 0, 0.17, 0.15, 0.5, [0.85, 0.7, 0.45], 8).cyl('y', 0.3, 0.8, 0, 0.17, 0.15, 0.5, [0.85, 0.7, 0.45], 8).box(0, 1.15, 0, 0.4, 0.2, 0.6, [0.7, 0.55, 0.35]); return g; },
    [CAMEL]() { const g = new G(), T = [0.78, 0.62, 0.4], D = [0.7, 0.55, 0.36];
      g.cyl('z', 0, 1.35, -0.85, 0.36, 0.36, 1.7, T, 12).cyl('y', 0, 1.6, -0.15, 0.24, 0.14, 0.5, D, 8).cyl('y', 0, 1.6, 0.35, 0.2, 0.12, 0.4, D, 8);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.cyl('y', sx * 0.2, 0, sz * 0.6, 0.06, 0.09, 1.3, D, 6);
      g.cyl('y', 0, 1.4, 0.8, 0.13, 0.09, 0.95, T, 8).cyl('z', 0, 2.3, 0.8, 0.1, 0.07, 0.5, T, 8).cyl('y', 0, 1.35, -0.9, 0.035, 0.02, 0.7, D, 5);
      g.box(0, 1.75, -0.05, 0.75, 0.3, 0.5, [0.6, 0.35, 0.3]).box(0, 1.9, -0.05, 0.45, 0.28, 0.45, [0.8, 0.7, 0.45]); return g; },
    [RIDER]() { const g = new G(); horseInto(g); person(g, 1.5, -0.1, true); return g; },
    [HCART]() { const g = new G(); horseInto(g, 1.5, false); cartInto(g, -1.0, 2.3, 1.25, WOOD); for (const [x, z, h, c] of [[-0.25, -1.5, 0.42, [0.72, 0.58, 0.36]], [0.28, -1.35, 0.5, [0.62, 0.5, 0.33]], [0, -0.8, 0.36, [0.76, 0.64, 0.42]]]) g.cyl('y', x, 0.9, z, 0.27, 0.2, h, c, 9); person(g, 1.36, -0.1, true); return g; },
    [CARRIAGE]() { const g = new G(); horseInto(g, 1.6, false); g.box(0, 0.7, -0.9, 1.15, 1.2, 1.7, [0.85, 0.85, 0.85]).box(0, 1.9, -0.9, 1.3, 0.1, 1.9, DK).box(0, 1.2, -0.9, 1.17, 0.5, 1.2, GLASS); for (const s of [-1, 1]) { spoked(g, s * 0.68, 0.42, -0.2, 0.07, DK); spoked(g, s * 0.68, 0.5, -1.6, 0.07, DK); } g.box(0, 0.95, 0.35, 0.5, 0.15, 0.4, WOOD); person(g, 1.1, 0.35, true); return g; },
    [BIKE]() { const g = new G(); g.wheel(0, 0.32, 0.5, 0.04, DK).wheel(0, 0.32, -0.5, 0.04, DK); g.box(0, 0.45, 0, 0.04, 0.05, 1.0, DK).box(0, 0.45, -0.1, 0.04, 0.4, 0.05, DK).box(0, 0.95, 0.42, 0.45, 0.04, 0.04, DK); g.cyl('y', -0.1, 0.45, -0.1, 0.06, 0.05, 0.45, LEG, 6).cyl('y', 0.1, 0.45, 0.05, 0.06, 0.05, 0.45, LEG, 6); person(g, 0.88, -0.12, false); return g; },
    [CAROLD]() { const g = new G(); g.box(0, 0.28, 0, 1.45, 0.5, 3.4, W).box(0, 0.5, 1.2, 1.2, 0.5, 1.1, W, 0.9, 1).box(0, 0.78, -0.35, 1.3, 0.9, 1.5, GLASS, 0.9, 1).box(0, 1.65, -0.35, 1.38, 0.07, 1.6, W).box(0, 1.05, -0.35, 1.34, 0.7, 1.4, W, 0.93, 1); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { g.wheel(sx * 0.72, 0.35, sz * 1.15, 0.16, DK); g.box(sx * 0.78, 0.5, sz * 1.15, 0.2, 0.08, 0.7, DK); } return g; },
    [CAR]() { const g = new G(); g.box(0, 0.3, 0, 1.78, 0.52, 4.2, W).box(0, 0.78, -0.2, 1.58, 0.5, 2.3, GLASS, 0.85, 1).box(0, 1.27, -0.2, 1.4, 0.06, 1.8, W); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.wheel(sx * 0.86, 0.31, sz * 1.3, 0.2, DK); return g; },
    [VAN]() { const g = new G(); g.box(0, 0.4, -0.3, 1.95, 1.7, 4.2, W).box(0, 0.4, 2.0, 1.9, 0.9, 1.1, W, 0.95, 1).box(0, 1.05, 2.1, 1.85, 0.5, 0.8, GLASS, 0.9, 1); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.wheel(sx * 0.92, 0.36, sz * 1.5, 0.22, DK); return g; },
    [BUS]() { const g = new G(); g.box(0, 0.5, 0, 2.5, 2.4, 10.5, W).box(0, 1.5, 0, 2.54, 0.75, 9.6, GLASS); for (const sx of [-1, 1]) for (const sz of [-3.4, 3.2]) g.wheel(sx * 1.1, 0.5, sz, 0.25, DK); return g; },
    busOld() { const g = new G(); /* round 84: a bus before about 1968 as in Cyprus: a truck chassis with a bonnet in front, a wooden body built on the island, goods on the roof, a ladder at the back (Stroumbi Bedford bus, Paphos Life; Cyprus Scene 2018) */
      g.box(0, 0.42, -0.5, 1.6, 0.2, 7.6, DK).box(0, 0.62, -0.85, 2.3, 1.95, 6.3, W).box(0, 1.5, -0.85, 2.34, 0.62, 6.0, GLASS); for (let z = -3.75; z <= 2.15; z += 0.82) g.box(0, 1.5, z, 2.36, 0.64, 0.1, W);
      g.box(0, 2.57, -0.85, 2.4, 0.1, 6.4, W); for (const s of [-1, 1]) g.box(s * 1.08, 2.67, -0.85, 0.05, 0.22, 5.8, DK); g.box(-0.4, 2.67, -2.4, 0.8, 0.45, 1.1, WOOD).box(0.45, 2.67, -0.9, 0.7, 0.38, 0.9, [0.6, 0.55, 0.45]).box(-0.3, 2.67, 0.5, 0.9, 0.3, 0.8, [0.5, 0.42, 0.3]);
      g.box(0, 1.55, 2.33, 2.2, 0.6, 0.06, GLASS).box(0, 0.75, 3.05, 1.2, 0.95, 1.5, W).box(0, 0.8, 3.82, 1.05, 0.85, 0.08, DK); for (const s of [-1, 1]) g.box(s * 0.78, 0.95, 2.95, 0.45, 0.1, 1.3, DK).box(s * 0.55, 1.2, 3.75, 0.2, 0.2, 0.15, [0.9, 0.9, 0.85]).box(s * 1.2, 0.45, 1.6, 0.25, 0.06, 1.2, DK);
      for (const s of [-1, 1]) { g.wheel(s * 0.98, 0.48, 3.0, 0.22, DK); g.wheel(s * 1.0, 0.48, -2.6, 0.3, DK); } g.box(0.75, 0.6, -4.02, 0.4, 2.0, 0.05, DK); return g; },
    [MOTO]() { const g = new G(); g.wheel(0, 0.3, 0.6, 0.1, DK).wheel(0, 0.3, -0.6, 0.1, DK); g.box(0, 0.35, 0, 0.22, 0.35, 1.1, DK).box(0, 0.7, 0.4, 0.55, 0.05, 0.05, DK); g.cyl('y', -0.13, 0.45, 0, 0.06, 0.05, 0.4, LEG, 6).cyl('y', 0.13, 0.45, 0, 0.06, 0.05, 0.4, LEG, 6); person(g, 0.75, -0.1, false); return g; },
  };
  const gaitDefs = { [WMOD]: [1, 0.82, 0.3, -99, 0], [WROBE]: [1, 0.2, 0.1, -99, 0], [DONKEY]: [2, 0.62, 0.3, -99, 0], [CAMEL]: [2, 1.3, 0.35, -99, 0], [RIDER]: [2, 0.8, 0.36, -99, 0], [HCART]: [2, 0.8, 0.34, 0.5, 1.5], [CARRIAGE]: [2, 0.8, 0.36, 0.6, 1.6] }, PARTS = new Set([RIDER, HCART, CARRIAGE]);

  // material: optional baked vertex animation (BAKED), procedural leg swing (GAIT 1/2), turning wheels (aWh), bird wings (3)
  const poseUni = {};
  function lifeMat(o) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.defines = {}; if (o.baked) m.defines.BAKED = 1; if (o.tint) m.defines.TINT = 1; if (o.gait) m.defines.GAIT = o.gait; m.defines.WHEELS = 1; if (o.part) m.defines.PART = 1;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = uT; sh.uniforms.uLeg = { value: o.leg || 0 }; sh.uniforms.uAmp = { value: o.amp || 0 }; sh.uniforms.uZmin = { value: o.zmin == null ? -99 : o.zmin }; sh.uniforms.uZmid = { value: o.zmid || 0 };
      if (o.baked) { sh.uniforms.uPose = { value: o.baked.tex }; sh.uniforms.uP = { value: o.baked.P }; sh.uniforms.uRows = { value: o.baked.rows }; }
      sh.vertexShader = `attribute vec3 aG; attribute vec3 aWh; varying float vDis; varying vec3 vOP9;
#ifdef TINT
attribute float aTint; attribute vec2 aSk;
#endif
#ifdef PART
attribute float aPart;
#endif
#ifdef BAKED
attribute float aVid; uniform sampler2D uPose; uniform float uP; uniform int uRows;
#endif
uniform float uT, uLeg, uAmp, uZmin, uZmid;\n` + sh.vertexShader.replace('#include <color_vertex>', `
#ifdef TINT
vColor = vec3(color);
if (aTint > 0.75) { float lu = dot(vColor, vec3(0.3, 0.55, 0.15)); vColor = instanceColor.xyz * clamp(0.5 + 1.2 * lu, 0.0, 1.5); }
else if (aTint > 0.4) vColor = mix(vec3(0.60, 0.38, 0.27), vec3(0.17, 0.095, 0.06), aSk.x);
else if (aTint > 0.15) vColor = aSk.y < 0.08 ? vec3(0.30) : mix(vec3(0.012, 0.01, 0.008), vec3(0.17, 0.09, 0.045), (aSk.y - 0.08) / 0.92);
#elif defined(PART)
vColor = vec3(color);
if (aPart > 1.5) { float hc = fract(aG.x * 1.37); vColor *= hc < 0.34 ? vec3(0.175, 0.092, 0.052) : hc < 0.56 ? vec3(0.25, 0.135, 0.075) : hc < 0.74 ? vec3(0.085, 0.055, 0.042) : hc < 0.88 ? vec3(0.37, 0.275, 0.175) : vec3(0.52, 0.49, 0.45); }
else if (aPart > 0.5) vColor *= instanceColor.xyz;
#else
#include <color_vertex>
#endif`).replace('#include <begin_vertex>', `
vec3 transformed = vec3(position); vOP9 = position;
float gp = uT * aG.y + aG.x;
vDis = floor(aG.z / 7.0) / 16.0; float wa = aG.z - 7.0 * floor(aG.z / 7.0);
#ifdef BAKED
{ float f = fract(gp / 6.2831853) * uP; float i0 = floor(f); float i1 = mod(i0 + 1.0, uP); int vi = int(aVid + 0.5);
  int w9 = textureSize(uPose, 0).x; ivec2 t0 = ivec2(vi % w9, int(i0) * uRows + vi / w9), t1 = ivec2(vi % w9, int(i1) * uRows + vi / w9);
  transformed = mix(texelFetch(uPose, t0, 0).xyz, texelFetch(uPose, t1, 0).xyz, f - i0); }
#endif
#if defined(GAIT) && GAIT == 1
if (position.y < uLeg) { float k = (uLeg - position.y) / uLeg; transformed.z += sin(gp) * uAmp * k * (position.x > 0.0 ? 1.0 : -1.0); }
#elif defined(GAIT) && GAIT == 2
if (position.y < uLeg && position.z > uZmin) { float k = (uLeg - position.y) / uLeg; float ph = gp + (((position.x > 0.0) == (position.z > uZmid)) ? 0.0 : 3.14159); transformed.z += sin(ph) * uAmp * k; transformed.y += max(0.0, cos(ph)) * 0.05 * k; }
#elif defined(GAIT) && GAIT == 3
transformed.y += sin(gp) * abs(position.x) * 0.9;
#endif
if (aWh.x > 0.5) { float c = cos(wa), s = sin(wa); float yy = position.y - aWh.y, zz = position.z - aWh.z; transformed.y = aWh.y + yy * c - zz * s; transformed.z = aWh.z + yy * s + zz * c; }
`);
    };
    // round 9: lit like the scene: the same sky and bounce lift the buildings get (Lambert does not see the environment map), stronger in the shade
    const ob = m.onBeforeCompile;
    { // film edition: people, animals and vehicles cast shadows: the same movement of the limbs, drawn into the sun's depth picture
      const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.defines = Object.assign({}, m.defines);
      d.onBeforeCompile = (sh) => { ob(sh); sh.fragmentShader = 'varying float vDis;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', 'if (vDis > 0.5) discard;\n#include <clipping_planes_fragment>'); };
      d.customProgramCacheKey = () => 'lifeD' + (o.baked ? 'B' : '') + (o.part ? 'P' : '') + (o.tint ? 'T' : '') + (o.gait || 0); /* film edition: leg length and body split are uniforms, the shader text is the same: one program per kind of movement (before, a new program was built for every leg length: a frozen frame when a new kind of figure came) */ m.userData.depth = d; }
    m.onBeforeCompile = (sh) => {
      ob(sh);
      /* round 88: people and vehicles fade in and out (fine screen pattern) instead of growing out of the ground or shrinking into it */
      /* film edition (22.12.2026, the owner: 'not realistic enough'): clothes in the colours of plant dyes, not of paint (pure red, blue, yellow and green made the figures look like toys), and cloth that falls in folds */
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float l9 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(l9), diffuseColor.rgb, 0.66) * 0.95;
#if defined(TINT) || (defined(GAIT) && GAIT == 1)
  float f9 = sin(vOP9.x * 34.0 + vOP9.z * 27.0 + 1.9 * sin(vOP9.y * 4.6)); diffuseColor.rgb *= 0.93 + 0.09 * f9 * smoothstep(1.5, 0.2, vOP9.y); diffuseColor.rgb *= 0.90 + 0.10 * smoothstep(0.0, 0.55, vOP9.y);
#endif
}`);
      sh.fragmentShader = 'varying float vDis; varying vec3 vOP9;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', 'if (vDis > 0.001) { float h9 = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); /* film edition (23.12.2026): an even screen (interleaved gradient noise) for the fade of a figure; random points clumped into blotches and a fading person wore a leopard skin */ if (h9 < vDis) discard; }\n#include <clipping_planes_fragment>');
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec3 nWo = inverseTransformDirection(normal, viewMatrix);
  vec3 skyL = vec3(0.50, 0.62, 0.82) * (0.5 + 0.5 * nWo.y), grdL = vec3(0.70, 0.55, 0.38) * (0.5 - 0.5 * nWo.y);
  float lit = clamp(dot(reflectedLight.directDiffuse, vec3(0.333)) / max(1e-4, dot(material.diffuseColor, vec3(0.333)) * 0.5), 0.0, 1.0);
  reflectedLight.indirectDiffuse += material.diffuseColor * (skyL + grdL) * (1.5 * (1.0 - 0.6 * lit) * RECIPROCAL_PI); }`);
    };
    m.customProgramCacheKey = () => 'life' + (o.baked ? 'B' : '') + (o.part ? 'P' : '') + (o.gait || 0);
    return m;
  }

  const group = new THREE.Group(); group.name = 'life'; scene.add(group);
  function mkMesh(geo, mat, cap) {
    const m = new THREE.InstancedMesh(geo, mat, cap);
    m.frustumCulled = false; m.count = 0; m.visible = false; if (mat.userData && mat.userData.depth) { m.customDepthMaterial = mat.userData.depth; m.castShadow = true; }
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aG', new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage));
    group.add(m); if (window.__kitWarm) { try { window.__kitWarm(m); } catch (e) { /* the film plays without it */ } } /* film edition: a model that arrives after loading hands its geometry and program to the graphics chip at once, not at the first figure of its kind */ return m;
  }
  const triCount = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
  // lod[k] = [model mesh (null until loaded), simple mesh, impostor mesh]
  const lod = [], lists = [], tris = [[], [], []];
  for (let k = 0; k < NK; k++) {
    const gd = gaitDefs[k], simple = builders[k]().build(); if (PARTS.has(k)) finish(simple, THREE);
    const mat = lifeMat({ gait: gd ? gd[0] : 0, leg: gd && gd[1], amp: gd && gd[2], zmin: gd && gd[3], zmid: gd && gd[4], part: PARTS.has(k) });
    const imp = new G().box(0, 0, 0, IMP[k][0], IMP[k][1], IMP[k][2], [0.85, 0.85, 0.85]).build();
    lod.push([null, mkMesh(simple, mat, MAXN), mkMesh(imp, lifeMat({}), MAXN)]); lists.push([]);
    tris[1][k] = triCount(simple); tris[2][k] = 12; tris[0][k] = tris[1][k];
  }
  const busNewG = lod[BUS][1].geometry, busOldG = builders.busOld().build(); busOldG.setAttribute('aG', busNewG.attributes.aG); const busEra = (Y) => { const m = lod[BUS][1], gg = Y < 1968 ? busOldG : busNewG; if (m.geometry !== gg) m.geometry = gg; }; /* round 84: the bus of its time */
  const steed = mkMesh(finish(horseInto(new G()).build(), THREE), lifeMat({ gait: 2, leg: 0.8, amp: 0.36, zmin: -99, zmid: 0, part: true }), 320); let steedN = 0; // round 48: the horse under a person of a scene
  // birds
  const NBIRD = MAXN <= 400 ? 24 : 60;
  const birdGeo = (() => { const g = new G(); g.box(0, 0, 0, 0.1, 0.1, 0.3, [0.25, 0.25, 0.28]); g.box(-0.3, 0.04, 0, 0.5, 0.012, 0.14, [0.3, 0.3, 0.32]).box(0.3, 0.04, 0, 0.5, 0.012, 0.14, [0.3, 0.3, 0.32]); return g.build(); })();
  const birdMesh = mkMesh(birdGeo, lifeMat({ gait: 3 }), NBIRD); birdMesh.visible = true; birdMesh.count = NBIRD;
  const birds = [];
  { const col = new THREE.Color(), pal = ['#d9d9dc', '#666a72', '#8c8478', '#ececec'];
    for (let i = 0; i < NBIRD; i++) {
      const b = B[(Math.random() * B.length) | 0], cx = b ? (b.x0 + b.x1) / 2 : 0, cz = b ? (b.z0 + b.z1) / 2 : 0, r = 40 + Math.random() * 110;
      birds.push({ cx, cz, r, a: Math.random() * 6.283, w: (7 + Math.random() * 7) / r * (Math.random() < 0.5 ? 1 : -1), y: 45 + Math.random() * 90 });
      col.set(pal[i % 4]); birdMesh.setColorAt(i, col); birdGeo.attributes.aG.setXYZ(i, Math.random() * 6, 13 + Math.random() * 4, 0);
    }
    birdGeo.attributes.aG.needsUpdate = true; birdMesh.instanceColor.needsUpdate = true; }

  // ---------------------------------------------------------------- CC0 models: load, bake poses, build the detailed LOD
  const ready = new Array(NK).fill(false), animInfo = {}; let modelsLoaded = 0, modelsFailed = 0;
  const base = opts.assetBase || new URL('../assets/life/', import.meta.url).href;
  const lin = (r, g, b) => new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
  function imgPixels(map) {
    try {
      const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0); return { d: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, flip: map.flipY };
    } catch (e) { return null; }
  }
  // Collect world-space geometry of a loaded glTF: parts with positions per pose, indices, colours. wheels flagged by node name.
  function bakeGltf(gltf, o) {
    const root = gltf.scene, clip = o.clip ? gltf.animations.find((a) => a.name.endsWith(o.clip)) : null, P = clip ? o.poses : 1;
    root.updateMatrixWorld(true);
    const meshes = []; root.traverse((n) => { if (n.isMesh) meshes.push(n); });
    const verts = []; // {pos:[P arrays], col, idx}
    let mixer = null; if (clip) { mixer = new THREE.AnimationMixer(root); mixer.clipAction(clip).play(); } const hands = [], hand = o.hands ? (() => { let h = null; root.traverse((n) => { if (!h && o.hands.includes(n.name)) h = n; }); return h; })() : null, heads = [], head = o.hands ? (() => { let h = null; root.traverse((n) => { if (!h && n.isBone && n.name === 'Head') h = n; }); return h; })() : null; // round 37: where the right hand is in each pose
    const parts = meshes.map((m) => {
      const pa = m.geometry.attributes.position, n = pa.count, mats = Array.isArray(m.material) ? m.material : [m.material];
      const col = new Float32Array(n * 3), tint = new Float32Array(n), uv = m.geometry.attributes.uv, tc = new THREE.Color(), vm = new Array(n).fill(mats[0]);
      if (Array.isArray(m.material)) for (const gr of m.geometry.groups) for (let i = gr.start; i < gr.start + gr.count; i++) vm[m.geometry.index ? m.geometry.index.getX(i) : i] = mats[gr.materialIndex];
      const pixes = new Map();
      for (let i = 0; i < n; i++) {
        const mat = vm[i]; let pix = null; if (mat.map) { if (!pixes.has(mat)) pixes.set(mat, imgPixels(mat.map)); pix = pixes.get(mat); }
        if (pix && uv) { let u = uv.getX(i) - Math.floor(uv.getX(i)), v = uv.getY(i) - Math.floor(uv.getY(i)); if (pix.flip) v = 1 - v; const px = Math.min(pix.w - 1, Math.floor(u * pix.w)), py = Math.min(pix.h - 1, Math.floor(v * pix.h)), o2 = (py * pix.w + px) * 4; tc.copy(lin(pix.d[o2], pix.d[o2 + 1], pix.d[o2 + 2])); }
        else tc.copy(mat.color);
        col[i * 3] = tc.r; col[i * 3 + 1] = tc.g; col[i * 3 + 2] = tc.b;
        const nm = mat.name || ''; tint[i] = /^skin/i.test(nm) ? 0.5 : /hair|mousta/i.test(nm) ? 0.25 : o.recolor && o.recolor.test(nm) ? 1 : 0;
      }
      const idx = m.geometry.index ? Array.from(m.geometry.index.array) : Array.from({ length: n }, (_, i) => i);
      return { m, n, col, tint, idx, pos: [], wheel: /wheel/i.test(m.name) || (m.parent && /wheel/i.test(m.parent.name)) };
    });
    const v = new THREE.Vector3();
    for (let p = 0; p < P; p++) {
      let undo = null; if (mixer) { mixer.setTime(p / P * clip.duration); root.updateMatrixWorld(true); if (o.tweak) undo = o.tweak(p / P * 2 * Math.PI); } if (hand) hands.push(hand.matrixWorld.clone()); if (head) heads.push(head.matrixWorld.clone());
      for (const pt of parts) {
        if (pt.m.isSkinnedMesh) pt.m.skeleton.update();
        const arr = new Float32Array(pt.n * 3), pa = pt.m.geometry.attributes.position;
        for (let i = 0; i < pt.n; i++) { v.fromBufferAttribute(pa, i); if (pt.m.isSkinnedMesh) pt.m.applyBoneTransform(i, v); v.applyMatrix4(pt.m.matrixWorld); arr[i * 3] = v.x; arr[i * 3 + 1] = v.y; arr[i * 3 + 2] = v.z; }
        pt.pos.push(arr);
      } if (undo) undo();
    }
    // normalise: scale to the requested height or length, stand on y = 0, centred in x/z
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const pt of parts) for (let i = 0; i < pt.n; i++) for (let a = 0; a < 3; a++) { const val = pt.pos[0][i * 3 + a]; mn[a] = Math.min(mn[a], val); mx[a] = Math.max(mx[a], val); }
    const nm = o.norm, sc = nm ? nm.sc : o.height ? o.height / (mx[1] - mn[1]) : o.length / (mx[2] - mn[2]), cx = nm ? nm.cx : (mn[0] + mx[0]) / 2, cz = nm ? nm.cz : (mn[2] + mx[2]) / 2, fl = o.flip ? -1 : 1; if (nm) mn[1] = nm.mn;
    for (const pt of parts) for (const arr of pt.pos) for (let i = 0; i < pt.n; i++) { arr[i * 3] = (arr[i * 3] - cx) * sc * fl; arr[i * 3 + 1] = (arr[i * 3 + 1] - mn[1]) * sc; arr[i * 3 + 2] = (arr[i * 3 + 2] - cz) * sc * fl; }
    return { parts, P, dur: clip ? clip.duration : 1, scale: sc, norm: { sc, cx, cz, mn: mn[1] }, hands, heads };
  }
  // Assemble baked parts plus optional static extras (a G geometry) into one instanced-ready geometry + pose texture.
  function assemble(bk, extra) {
    let nv = 0; for (const pt of bk.parts) nv += pt.n; const nx = extra ? extra.p.length / 3 : 0, N = nv + nx, P = bk.P;
    const W9 = Math.min(2048, Math.max(16, N)), rows = Math.ceil(N / W9), data = new Float32Array(W9 * rows * P * 4); /* round 59: a table no wider than needed; a hat took as much memory as a man */
    const pos0 = new Float32Array(N * 3), col = new Float32Array(N * 3), vid = new Float32Array(N), wh = new Float32Array(N * 3), tn = new Float32Array(N), idx = [];
    let o = 0;
    for (const pt of bk.parts) {
      for (let i = 0; i < pt.n; i++) {
        for (let p = 0; p < P; p++) { const t = ((p * rows + Math.floor((o + i) / W9)) * W9 + (o + i) % W9) * 4; data[t] = pt.pos[p][i * 3]; data[t + 1] = pt.pos[p][i * 3 + 1]; data[t + 2] = pt.pos[p][i * 3 + 2]; }
        pos0.set(pt.pos[0].subarray(i * 3, i * 3 + 3), (o + i) * 3); col.set(pt.col.subarray(i * 3, i * 3 + 3), (o + i) * 3); vid[o + i] = o + i; tn[o + i] = pt.tint[i];
        if (pt.wheel) { let cy = 0, cz = 0; /* filled below */ }
      }
      if (pt.wheel) { // axle centre from the part's own bounding box
        let y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < pt.n; i++) { y0 = Math.min(y0, pt.pos[0][i * 3 + 1]); y1 = Math.max(y1, pt.pos[0][i * 3 + 1]); z0 = Math.min(z0, pt.pos[0][i * 3 + 2]); z1 = Math.max(z1, pt.pos[0][i * 3 + 2]); }
        // front wheels (left/right) are separate parts, back wheels one part: split by x sign gives the right centre only for the pair; the pair shares y and z
        for (let i = 0; i < pt.n; i++) { wh[(o + i) * 3] = 1; wh[(o + i) * 3 + 1] = (y0 + y1) / 2; wh[(o + i) * 3 + 2] = (z0 + z1) / 2; }
      }
      for (const ii of pt.idx) idx.push(ii + o);
      o += pt.n;
    }
    for (let i = 0; i < nx; i++) {
      for (let p = 0; p < P; p++) { const t = ((p * rows + Math.floor((o + i) / W9)) * W9 + (o + i) % W9) * 4; const ep = extra.pp ? extra.pp[p] : extra.p; data[t] = ep[i * 3]; data[t + 1] = ep[i * 3 + 1]; data[t + 2] = ep[i * 3 + 2]; }
      pos0.set(extra.p.slice(i * 3, i * 3 + 3), (o + i) * 3); col.set(extra.c.slice(i * 3, i * 3 + 3), (o + i) * 3); vid[o + i] = o + i; wh.set(extra.w.slice(i * 3, i * 3 + 3), (o + i) * 3); tn[o + i] = 1; idx.push(o + i);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos0, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aVid', new THREE.BufferAttribute(vid, 1)); g.setAttribute('aWh', new THREE.BufferAttribute(wh, 3)); g.setAttribute('aTint', new THREE.BufferAttribute(tn, 1));
    g.setIndex(idx); g.computeVertexNormals();
    // extras are flat shaded triangle soup: give them their own normals
    if (nx) { const nn = g.attributes.normal.array; for (let i = 0; i < nx; i++) nn.set(extra.n.slice(i * 3, i * 3 + 3), (nv + i) * 3); }
    const tex = new THREE.DataTexture(data, W9, rows * P, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.needsUpdate = true;
    return { geo: g, baked: { tex, P, rows } };
  }
  function installModel(k, geo, mat, extraTris) {
    const mesh = mkMesh(geo, mat, CAP0); lod[k][0] = mesh; ready[k] = true; tris[0][k] = triCount(geo);
  }
  const GR = [0.36, 0.36, 0.36];
  // round 8: the long robe. It starts at the collarbone (a sloped shoulder line, not a tube up to the chin), has sleeves down to the wrists, a flared hem with a few folds, and an optional belt.
  const ROBE = (H, cover) => { const g = new G(), s = H / 1.78, Y = (y) => y * s, k = H < 1.7 ? 0.93 : 1;
    g.loft([[Y(0.05), 0.31 * k, 0.28 * k, 0, 0.07], [Y(0.30), 0.265 * k, 0.235 * k, 0, 0.045], [Y(0.62), 0.225 * k, 0.185 * k, 0, 0.03], [Y(0.98), 0.20 * k, 0.16 * k, 0, 0.012], [Y(1.22), 0.215 * k, 0.15 * k, 0, 0.004], [Y(1.37), 0.235 * k, 0.135 * k, 0, 0], [Y(1.44), 0.185 * k, 0.11 * k, 0, 0], [Y(1.47), 0.10 * k, 0.085 * k, 0, 0]], 14, GR, 6);
    g.s0 = g.p.length / 3; for (const sx of [-1, 1]) g.tubeAB([sx * 0.215 * k, Y(1.37), 0], [sx * 0.285 * k, Y(0.84), 0.02], 0.088 * k, 0.062 * k, GR, 7).tubeAB([sx * 0.285 * k, Y(0.86), 0.02], [sx * 0.30 * k, Y(0.78), 0.02], 0.062 * k, 0.078 * k, GR, 7); // sleeves, a flared cuff at the wrist
    g.s1 = g.p.length / 3; if (cover === 'cap') { g.loft([[Y(0.93), 0.213 * k, 0.172 * k, 0, 0], [Y(1.03), 0.213 * k, 0.172 * k, 0, 0]], 14, [0.2, 0.2, 0.2]); g.cyl('y', 0, H - 0.09, 0, 0.115, 0.105, 0.07, [0.45, 0.45, 0.45], 10); } // belt (sash) and cap
    else if (cover === 'cloth') { g.cyl('y', 0, H - 0.15, -0.015, 0.118, 0.1, 0.11, [0.55, 0.55, 0.55], 10); g.cyl('y', 0, H * 0.8, -0.1, 0.075, 0.1, H * 0.14, [0.55, 0.55, 0.55], 8); }
    return g; };  // person variants (Quaternius CC0): each is its own instanced mesh; the era picks which are used
  const pvar = []; // {kind, key, mesh, dur}
  const PV = (kind, key) => { pvar.push({ kind, key, mesh: null, dur: 1 }); return pvar.length - 1; };
  const V = { wcasual: PV(WMOD, 'wcasual'), wtank: PV(WMOD, 'wtank'), woman: PV(WMOD, 'woman'), casual: PV(WMOD, 'casual'), biz: PV(WMOD, 'biz'), man: PV(WMOD, 'man'), wdress: PV(WMOD, 'wdress'), farmer: PV(WMOD, 'farmer'),
    rman: PV(WROBE, 'man'), rmancap: PV(WROBE, 'man'), rdress: PV(WROBE, 'wdress'), rcasual: PV(WROBE, 'wcasual') };
  function personJob(file, height, recolor, variants) { return [file, { clip: 'Walk', poses: 12, height, recolor }, (bk) => { for (const [vi, extra] of variants) { const r = assemble(bk, extra); const m = mkMesh(r.geo, lifeMat({ baked: r.baked, tint: true }), CAP0); const pv = pvar[vi]; pv.mesh = m; pv.dur = bk.dur; pv.tris = triCount(r.geo); r.geo.setAttribute('aSk', new THREE.InstancedBufferAttribute(new Float32Array(CAP0 * 2), 2).setUsage(THREE.DynamicDrawUsage)); } poses.register(file, lastGl, bk.norm, height, recolor, variants); for (const [vi] of variants) poses.get(vi, 'idle'); }]; }
  let lastGl = null; const poses = createPoses({ THREE, bake: bakeGltf, assemble, mkMesh, lifeMat, G, triCount });
  const LOADS = () => { const g = new G(); g.cyl('y', -0.28, 0.85, -0.05, 0.16, 0.13, 0.42, [0.85, 0.7, 0.45], 8).cyl('y', 0.28, 0.85, -0.05, 0.16, 0.13, 0.42, [0.85, 0.7, 0.45], 8).box(0, 1.1, -0.05, 0.5, 0.14, 0.7, [0.7, 0.55, 0.35]); return g; };
  (async () => {
    let GLTFLoader; try { GLTFLoader = (await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader; } catch (e) { modelsFailed = 99; return; }
    const loader = new GLTFLoader(), load = (f) => new Promise((res, rej) => loader.load(base + f, res, undefined, rej));
    const jobs = [
      personJob('man.glb', 1.78, /^shirt$/i, [[V.man, null], [V.rman, ROBE(1.78, null)], [V.rmancap, ROBE(1.78, 'cap')]]),
      personJob('wdress.glb', 1.66, /^dress$/i, [[V.wdress, null], [V.rdress, ROBE(1.66, 'cloth')]]),
      personJob('wcasual.glb', 1.66, /^shirt$/i, [[V.wcasual, null], [V.rcasual, ROBE(1.66, 'cloth')]]),
      personJob('wtank.glb', 1.66, /^shirt$/i, [[V.wtank, null]]),
      personJob('woman.glb', 1.68, /^(shirt|lightjacket|jacket)$/i, [[V.woman, null]]),
      personJob('casual.glb', 1.78, /^(white|red_dark|lightbrown)$/i, [[V.casual, null]]),
      personJob('biz.glb', 1.8, /^suit$/i, [[V.biz, null]]),
      personJob('farmer.glb', 1.74, /^(beige|lightblue)$/i, [[V.farmer, null]]),
      ['donkey.glb', { clip: 'Walk', poses: 12, height: 1.18 }, (bk) => { const r = assemble(bk, LOADS()); installModel(DONKEY, r.geo, lifeMat({ baked: r.baked })); animInfo[DONKEY] = bk.dur; }],
      ['car.glb', { length: 4.1 }, (bk) => { const r = assemble(bk, null); installModel(CAR, r.geo, lifeMat({ baked: r.baked })); }],
      ['pickup.glb', { length: 5.2 }, (bk) => { const r = assemble(bk, null); installModel(VAN, r.geo, lifeMat({ baked: r.baked })); }],
    ];
    const sure = async (f) => { for (let i = 0; ; i++) try { return await Promise.race([load(f), new Promise((_, no) => setTimeout(() => no(new Error('too slow')), 20000 * (i + 1)))]); } catch (e) { if (i > 2) throw e; } }; // round 52: side by side; before, one request that hung left the whole town without real figures
    let line = Promise.resolve(); await Promise.all(jobs.map(([f, o, fin]) => sure(f).then((gl) => (line = line.then(() => { lastGl = gl; fin(bakeGltf(gl, o)); modelsLoaded++; return new Promise((r) => setTimeout(r, 0)); }).catch((e) => { modelsFailed++; console.warn('life: model ' + f + ' failed', e); })), (e) => { modelsFailed++; console.warn('life: model ' + f + ' did not come', e); })));
  })();

  // ---------------------------------------------------------------- agents
  const PAL = {
    robe: ['#cdbd9e', '#9a7a58', '#ddd5c4', '#7f8f9c', '#b0683f', '#6e8068', '#d2b070', '#9a6a5a', '#efe9dc', '#566a80', '#c0ab78', '#8a7a68'],
    mod: ['#f0ece4', '#5b79a6', '#d86f5a', '#6fa081', '#efca62', '#a4a6ae', '#d79ab5', '#4e5260', '#8cbcdc', '#e2d4b4', '#b8523e', '#3f6f66', '#f4a45c', '#8a76b0'],
    donkey: ['#c8c0b4', '#a89478', '#d0c4b0', '#8a8076', '#b3a08a'], camel: ['#d8bc8c', '#c8a878', '#e0c8a0'], horse: ['#e0d0c0', '#b89878', '#8a6a4a', '#c8b08a', '#6a5040'],
    cart: ['#b89a6a', '#8a6a44', '#6a7a60'], carOld: ['#1c1c1e', '#2c3a30', '#3a3a3c', '#6a2a24', '#c8b898'], car: ['#f0f0f0', '#b9bcc2', '#5a5b60', '#d04a4a', '#4a6aba', '#d8d4c0', '#7a8a7a', '#a8a8ae'],
    van: ['#f2f2f2', '#c8c8cc', '#4a6aba', '#e0e0e4'], bus: ['#f0f0f0', '#d8b02a', '#2a5a9a', '#3a8a5a'], moto: ['#4a4a4c', '#a02a2a', '#c8c8cc', '#2a4a8a'], bike: ['#e8e4dc', '#3a4a66', '#a84a3a', '#4f7a5a', '#6a6a72'],
  };
  const palFor = { [WROBE]: PAL.robe, [WMOD]: PAL.mod, [DONKEY]: PAL.donkey, [CAMEL]: PAL.camel, [RIDER]: PAL.robe, [HCART]: PAL.robe, [CARRIAGE]: PAL.robe, [BIKE]: PAL.bike, [CAROLD]: PAL.carOld, [CAR]: PAL.car, [VAN]: PAL.van, [BUS]: PAL.bus, [MOTO]: PAL.moto };
  const palC = {}; for (const k in palFor) palC[k] = palFor[k].map((h) => new THREE.Color(h));
  const SPEED = { [WROBE]: [0.8, 1.6], [WMOD]: [0.9, 1.9], [DONKEY]: [0.9, 1.3], [CAMEL]: [0.9, 1.1], [RIDER]: [2.2, 3.5], [HCART]: [1.8, 2.8], [CARRIAGE]: [2.5, 3.5], [BIKE]: [3.0, 5.0], [CAROLD]: [3.5, 6.0], [CAR]: [5.0, 9.0], [VAN]: [4.5, 8.0], [BUS]: [4.5, 7.0], [MOTO]: [5.5, 9.0] };
  const REFSPD = { [WROBE]: 1.3, [WMOD]: 1.4, [DONKEY]: 1.1, [CAMEL]: 1.0, [RIDER]: 1.8, [HCART]: 1.8, [CARRIAGE]: 2.0 };
  const GAITRATE = { [WROBE]: 4.2, [WMOD]: 4.2, [DONKEY]: 3.4, [CAMEL]: 3.0, [RIDER]: 2.6, [HCART]: 2.4, [CARRIAGE]: 2.4 };
  const BOOST = { [DONKEY]: 1.8 };
  let kw = eraWeights(0), Yc = -9999, popF = 1, vehEra = false;
  let focusX = 0, focusZ = 0, camX = 0, camZ = 0, camY = 0, frame = 0, nextId = 0, cpuMs = 0, total = 0;
  const tmpC = new THREE.Color(), _dirV = new THREE.Vector3();

  function walled(e, Y) { /* round 90: a lane of the map whose middle runs through a house of that year: people of a scene do not walk it */ const b = Math.floor(Y / 10); if (!e._w) e._w = {}; if (e._w[b] != null) return e._w[b]; let hit = 0; for (let s = 1.5; s < e.len - 1.5 && !hit; s += 1) if (inBuilding(e.x0 + e.ux * s, e.z0 + e.uz * s, Y, null, null, true)) hit++; return (e._w[b] = hit >= 1); }
  function tight(e, Y) { // round 33: an old lane whose line on the map touches a house: no car, cart or bus may use it, they would drive through the wall
    if (e.gate) return false; const b = Math.floor(Y / 10); if (!e._t) e._t = {}; if (e._t[b] != null) return e._t[b]; const W = widthAt(e, Y) * 0.24; let hit = false;
    for (let s = 2; s < e.len - 1.5 && !hit; s += 2.5) for (const v of [-W, 0, W]) if (inBuilding(e.x0 + e.ux * s - e.uz * v, e.z0 + e.uz * s + e.ux * v, Y)) { hit = true; break; } return (e._t[b] = hit); }
  function edgeOk(e, k, Y) {
    if (e.f > Y || e.t <= Y) return false;
    if (VEHICLE.has(k) && tight(e, Y)) return false; if (!VEHICLE.has(k) && walled(e, Y)) return false; /* round 91: nobody walks a lane that runs through a house (before, people went into the wall and came out again) */
    if (e.pz && Y >= e.pz && k !== WMOD) return false; // round 33: Eleftheria Square, no cars since the works of 2012
    if (e.shut && Y >= 1974 && (VEHICLE.has(k) || k === BIKE)) return false;
    if (e.buf && !e.use && Y >= e.bufF) { if (!((e.xing === 1 && Y >= 2008) || (e.xing === 2 && Y >= 2003))) return false; if (k !== WMOD) return false; }
    if (e.cls === 2 && (VEHICLE.has(k) || ANIMAL.has(k) || k === BIKE)) return false;
    if (e.ped && Y >= 1995 && k !== WMOD) return false;
    if (k === BUS && e.cls !== 0) return false;
    if (Y < 1878) {
      if (k === CAMEL && (e.inW || e.cls !== 0)) return false; // caravans: Larnaca road and outside the gates only
      if (k === HCART && e.inW && !e.gate) return false; // occasional carts outside and at the gates
    } else if (k === CAMEL && (e.inW || e.cls !== 0)) return false;
    return true;
  }
  function hasCont9(ei, dir, k) { const e1 = E[ei], nd = nodes[dir > 0 ? e1.b : e1.a]; for (const ej of nd.adj) { if (ej === ei) continue; const e2 = E[ej]; if (!edgeOk(e2, k, Yc)) continue; const d2 = e2.a === (dir > 0 ? e1.b : e1.a) ? 1 : -1; if (dirOk(e2, d2, k, Yc)) return true; } return false; } /* round 93d: does a road go on after this one (a vehicle sees a dead end coming) */
  function pickNext(a) {
    const ed = E[a.e], node = nodes[a.dir > 0 ? ed.b : ed.a];
    if (a.leader) { const r = a.grp.route[a.gi]; if (r && edgeOk(E[r.e], a.k, Yc)) return r; return null; }
    let best = null, tw = 0; const cands = [];
    for (const ei of node.adj) {
      if (ei === a.e) continue;
      const e2 = E[ei]; if (!edgeOk(e2, a.k, Yc)) continue;
      const dir = e2.a === (a.dir > 0 ? ed.b : ed.a) ? 1 : -1; if (!dirOk(e2, dir, a.k, Yc)) continue;
      const cosA = e2.ux * dir * ed.ux * a.dir + e2.uz * dir * ed.uz * a.dir;
      const w = e2.w0 * (1 + (e2.mk - 1)) * (0.25 + Math.max(0, cosA + 0.3) ** 2) * (LANED.has(a.k) && !hasCont9(ei, dir, a.k) ? 0.03 : 1); /* round 94: a road that leads on before one that ends */
      cands.push([ei, dir, w]); tw += w;
    }
    if (!cands.length) { if (a.grp) a.grp.route[a.gi] = null; return null; }
    let r = Math.random() * tw;
    for (const c of cands) { r -= c[2]; if (r <= 0) { best = c; break; } }
    if (!best) best = cands[cands.length - 1];
    const res = { e: best[0], dir: best[1] };
    if (a.grp) a.grp.route[a.gi] = res;
    return res;
  }
  function occ(e, a, d) {
    if (LANED.has(a.k)) { if (d > 0) e.nv.push(a); else { const i = e.nv.indexOf(a); if (i >= 0) e.nv.splice(i, 1); } } else e.np += d;
  }
  function addAgent(k, ei, dir, s, sp, grp, leader, ph, extra) {
    const lst = lists[k]; if (lst.length >= MAXN) return null;
    const pal = palC[k]; tmpC.copy(pal[(Math.random() * pal.length) | 0]); const j = 0.9 + Math.random() * 0.2;
    const a = { k, e: ei, dir, s, sp, v: sp, grp, leader, gi: 0, side: LANED.has(k) ? -1 : (Math.random() < 0.5 ? 1 : -1), u: Math.random() * 2 - 1, um: 0.85 + Math.random() * 0.3, latU: 1, f: 0, fr: 1.2, dying: false, hide: false, px: 0, pz: 0, hd: 0, hoff: 0,
      ph: ph == null ? Math.random() * 6.28 : ph, nxt: null, nxtSet: false, id: nextId++, sc: (k <= WMOD ? 0.93 + Math.random() * 0.14 : 0.97 + Math.random() * 0.06), ini: false, dist: Math.random() * 6, stand: false, cr: tmpC.r * j, cg: tmpC.g * j, cb: tmpC.b * j };
    if (extra) Object.assign(a, extra);
    if (k <= WMOD) { a.vr = pickVariant(k, E[ei].inW); a.sc = 0.92 + Math.random() * 0.16; a.wx = 0.9 + Math.random() * 0.2; a.sk = Math.pow(Math.random(), 1.5) * 0.85; a.hr = Math.random(); }
    a.nxt = a.leader ? null : pickNext(a); a.nxtSet = !a.leader;
    lst.push(a); total++; occ(E[ei], a, 1);
    return a;
  }
  function pickVariant(k, inW) {
    const Y = Yc, m = ramp(Y, 1945, 1975); let w;
    if (k === WROBE) w = [[V.rman, 0.25], [V.rmancap, 0.2], [V.rdress, 0.3], [V.rcasual, 0.25]];
    else w = [[V.wcasual, m], [V.wtank, m * 0.9], [V.woman, m], [V.casual, m], [V.biz, m * 0.6 + (1 - m) * 0.25], [V.man, 1.4 * (1 - m) + m], [V.wdress, 1.5 * (1 - m) + 0.5 * m], [V.farmer, (1 - m) * (inW ? 0.02 : 0.35)]];
    let t = 0; for (const x of w) t += x[1]; let r = Math.random() * t;
    for (const x of w) { r -= x[1]; if (r <= 0) return x[0]; }
    return w[0][0];
  }
  function chooseKind(e, Y, h) {
    const w = new Float32Array(NK);
    if (Y >= 2020 && cams.length) { const c = edgeTraffic(e, h); w[WMOD] = c[0] + 3; w[BIKE] = c[1]; w[CAR] = c[2] * 0.88; w[VAN] = c[2] * 0.12 + c[5]; w[MOTO] = c[3]; w[BUS] = c[4] * 1.5; }
    else w.set(kw);
    let t = 0; for (let k = 0; k < NK; k++) { if (w[k] > 0 && !edgeOk(e, k, Y)) w[k] = 0; t += w[k]; }
    if (t <= 0) return -1;
    let r = Math.random() * t; for (let k = 0; k < NK; k++) { r -= w[k]; if (r <= 0) return k; }
    return -1;
  }
  function clearAhead(e, k, dir, s) { // a spawn point must not overlap a vehicle in the same lane
    for (const o of e.nv) if (o.dir === dir && Math.abs(o.s - s) < (LEN[k] + LEN[o.k]) / 2 + 3) return false;
    return true;
  }
  function trySpawn(Y, h, fr) {
    const r = R * Math.random(), th = Math.random() * 6.2832, x = focusX + Math.cos(th) * r, z = focusZ + Math.sin(th) * r;
    const cell = egrid.get(ekey(x, z)); if (!cell) return false;
    const ei = cell[(Math.random() * cell.length) | 0], e = E[ei];
    if (e.f > Y || e.t <= Y) return false;
    const old = Y < 1878; let acc = e.w0 * ((old ? 0.4 : 1) + (e.mk - 1) * (old ? 1.6 : 1)) / MKMAX;
    if (old && !e.inW) acc *= 0.5; // thin outside the market and beyond the walls
    if (Y >= 2020 && cams.length) { edgeTraffic(e, h); acc *= clamp(0.55 * e.td, 0.05, 1.5); }
    if (Math.random() > Math.min(1, acc * 1.8)) return false;
    const s9 = Math.random() * e.len; if (old && !e.inW) { let near = 0; const qx = e.x0 + e.ux * s9, qz = e.z0 + e.uz * s9; for (const kk of [WROBE, DONKEY, CAMEL, RIDER, HCART]) for (const a of lists[kk] || []) if (Math.abs((a.ini ? a.px : qx) - qx) < 40 && Math.abs((a.ini ? a.pz : qz) - qz) < 40 && ++near > 3) return false; } // round 47: a country road is not a queue
    const k = chooseKind(e, Y, h); if (k < 0) return false;
    const lane = LANED.has(k), dir = (VEHICLE.has(k) && dirOf(e, Y)) || (Math.random() < 0.5 ? 1 : -1), s = s9;
    if (lane ? (e.nv.length >= 1 + e.len / 11 || !clearAhead(e, k, dir, s)) : e.np >= 2 + e.len / 2.2) return false; if (lane && (dir > 0 ? e.len - s : s) < 60 && !hasCont9(ei, dir, k)) return false; /* round 94: not on a road that ends just ahead */
    const sp = SPEED[k][0] + Math.random() * (SPEED[k][1] - SPEED[k][0]);
    if (k === CAMEL) {
      const grp = { route: [] }, n = 3 + ((Math.random() * 2) | 0), ph0 = Math.random() * 6;
      for (let i = 0; i < n; i++) { const a = addAgent(k, ei, dir, s - i * 5.5, sp, grp, i > 0, ph0 + i * 0.7); if (!a) break; a.fr = fr; if (i > 0) a.nxtSet = false; }
      return true;
    }
    if (k === WMOD || k === WROBE) {
      const mx = (e.x0 + e.x1) / 2, mz = (e.z0 + e.z1) / 2, nearMk = Math.hypot(mx - market[0], mz - market[1]) < 150;
      if (nearMk && Math.random() < 0.16) { const a = addAgent(k, ei, dir, s, 0, null, false); if (a) { a.fr = fr; a.stand = true; a.hoff = (Math.random() - 0.5) * 2.4; a.v = 0; } return true; } // standing about
      const r2 = Math.random(), n = r2 < 0.62 ? 1 : r2 < 0.9 ? 2 : 3 + ((Math.random() * 2) | 0);
      const grp = n > 1 ? { route: [] } : null, lead = addAgent(k, ei, dir, s, sp, grp, false); if (!lead) return true; lead.fr = fr;
      for (let i = 1; i < n; i++) { const b = addAgent(k, ei, dir, s - i * (0.7 + Math.random() * 0.5), sp * (0.97 + Math.random() * 0.06), grp, true, lead.ph + i * 1.7, { u: clamp(lead.u + (i % 2 ? 1 : -1) * (0.25 + 0.1 * i), -1, 1), side: lead.side, um: clamp(lead.um + i * 0.1, 0.85, 1.3) }); if (b) { b.fr = fr; b.nxtSet = false; } }
      return true;
    }
    const a = addAgent(k, ei, dir, s, sp, null, false); if (a) a.fr = fr;
    return true;
  }
  // round 9: at street level (camera below 9 m) at least 4 people are in view between 10 and 40 m on ordinary streets, 10 near the bazaar; spawned on the street graph in front of the camera
  function ensureNear(Y, h) {
    if (camY > 9) return;
    const need = Math.hypot(camX - market[0], camZ - market[1]) < 190 ? 10 : 4, k = ((Y >= 2020 && cams.length) || kw[WMOD] >= kw[WROBE]) ? WMOD : WROBE;
    let have = 0, guards = 0;
    for (const kk of [WROBE, WMOD]) for (const a of lists[kk]) { if (a.guard) guards++; if (a.dying || a.hide || a.wait || !a.ini || a.f < 0.3) continue; const dx = a.px - camX, dz = a.pz - camZ, d2 = dx * dx + dz * dz; if (d2 > 64 && d2 < 2025) have++; }
    if (have >= need || guards > 70) return;
    const cand = [], cx = Math.floor(camX / 60), cz = Math.floor(camZ / 60);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = egrid.get((cx + i) * 4096 + (cz + j)); if (l) for (const ei of l) cand.push(ei); }
    if (!cand.length) return;
    const fl = Math.hypot(_dirV.x, _dirV.z) || 1, fx = _dirV.x / fl, fz = _dirV.z / fl;
    let made = 0;
    for (let t = 0; t < 40 && made < Math.min(3, need - have); t++) {
      const ei = cand[(Math.random() * cand.length) | 0], e = E[ei]; if (e.f > Y || e.t <= Y || !edgeOk(e, k, Y)) continue;
      const s = Math.random() * e.len, px = e.x0 + e.ux * s, pz = e.z0 + e.uz * s, dx = px - camX, dz = pz - camZ, d = Math.hypot(dx, dz);
      if (d < 10 || d > 38 || (dx * fx + dz * fz) / d < 0.3 || e.np >= 2 + e.len / 2.2) continue;
      const a = addAgent(k, ei, Math.random() < 0.5 ? 1 : -1, s, SPEED[k][0] + Math.random() * (SPEED[k][1] - SPEED[k][0]), null, false, null, { guard: true });
      if (a) { a.fr = 1.6; made++; }
    }
  }  function removeAgent(k, i) {
    const lst = lists[k], a = lst[i]; occ(E[a.e], a, -1);
    lst[i] = lst[lst.length - 1]; lst.pop(); total--;
  }
  function writeM(arr, i, x, y, z, hd, S, wx) {
    wx = wx || 1; const c = Math.cos(hd) * S * wx, s = Math.sin(hd) * S * wx, o = i * 16;
    arr[o] = c; arr[o + 1] = 0; arr[o + 2] = -s; arr[o + 3] = 0; arr[o + 4] = 0; arr[o + 5] = S; arr[o + 6] = 0; arr[o + 7] = 0;
    arr[o + 8] = s; arr[o + 9] = 0; arr[o + 10] = c; arr[o + 11] = 0; arr[o + 12] = x; arr[o + 13] = y; arr[o + 14] = z; arr[o + 15] = 1;
  }
  function gapAhead(a, e, Y) { // distance (bumper to bumper) to the vehicle ahead in this lane, looking into the next edge near the end
    let best = 1e9; const half = LEN[a.k] / 2;
    const nl = lanesOf(e, Y); for (const o of e.nv) if (o !== a && o.dir === a.dir && o.s > a.s && (nl === 1 || (o.id - a.id) % nl === 0)) { const g = o.s - a.s - half - LEN[o.k] / 2; if (g < best) { best = g; a.lead = o; } }
    if (best > 1e8 && a.nxt && e.len - a.s < 30) { const e2 = E[a.nxt.e]; for (const o of e2.nv) if (o.dir === a.nxt.dir) { const g = e.len - a.s + o.s - half - LEN[o.k] / 2; if (g < best) { best = g; a.lead = o; } } }
    return best;
  }
  const _lodN = [0, 0, 0];
  // position and heading on the street, with round corners: near a junction the path follows a curve between the two lanes (or pavements) it joins
  const _tp = [0, 0, 0, 1];
  function corner(e1, d1, l1, e2, d2, l2, c, t) {
    const ax = e1.ux * d1, az = e1.uz * d1, bx = e2.ux * d2, bz = e2.uz * d2, nx = d1 > 0 ? e1.x1 : e1.x0, nz = d1 > 0 ? e1.z1 : e1.z0, mx = d2 > 0 ? e2.x0 : e2.x1, mz = d2 > 0 ? e2.z0 : e2.z1;
    const p0x = nx - ax * c + az * l1, p0z = nz - az * c - ax * l1, p2x = mx + bx * c + bz * l2, p2z = mz + bz * c - bx * l2, den = ax * bz - az * bx;
    let p1x = (p0x + p2x) / 2, p1z = (p0z + p2z) / 2;
    if (Math.abs(den) > 0.17) { const r = ((p2x - p0x) * bz - (p2z - p0z) * bx) / den, qx = p0x + ax * r, qz = p0z + az * r; if (r > 0 && Math.hypot(qx - nx, qz - nz) < 12) { p1x = qx; p1z = qz; } }
    const u = 1 - t; _tp[0] = u * u * p0x + 2 * u * t * p1x + t * t * p2x; _tp[1] = u * u * p0z + 2 * u * t * p1z + t * t * p2z;
    let hx = u * (p1x - p0x) + t * (p2x - p1x), hz = u * (p1z - p0z) + t * (p2z - p1z); const l = Math.hypot(hx, hz); if (l < 0.05 || hx * (ax + bx) + hz * (az + bz) < 0) { hx = ax + bx; hz = az + bz; }
    const m = Math.hypot(hx, hz) || 1; _tp[2] = hx / m; _tp[3] = hz / m; return _tp;
  }
  function place(a, e, Y, laned) {
    const rad = laned ? 6 : 4.5;
    if (a.nxt && a.nxtSet) { const e2 = E[a.nxt.e], l2 = placeOn(a, e2, Y), c = Math.min(Math.max(rad, Math.abs(a.lat) + 1.5, Math.abs(l2) + 1.5), e.len / 2, e2.len / 2); if (e.len - a.s < c) return corner(e, a.dir, a.lat, e2, a.nxt.dir, l2, c, (c - (e.len - a.s)) / (2 * c)); }
    if (a.pe != null) { const e1 = E[a.pe], c = Math.min(Math.max(rad, Math.abs(a.lat) + 1.5, Math.abs(a.plat) + 1.5), e1.len / 2, e.len / 2); if (a.s < c) return corner(e1, a.pdir, a.plat, e, a.dir, a.lat, c, 0.5 + a.s / (2 * c)); a.pe = null; }
    const ux = e.ux * a.dir, uz = e.uz * a.dir; _tp[0] = (a.dir > 0 ? e.x0 : e.x1) + ux * a.s + uz * a.lat; _tp[1] = (a.dir > 0 ? e.z0 : e.z1) + uz * a.s - ux * a.lat; _tp[2] = ux; _tp[3] = uz; return _tp;
  }
  function update(dt, camera, year) {
    camRef = camera; window.__yr = year; if (!enabled) return;
    const t0 = performance.now();
    dt = Math.min(dt, 0.1); frame++;
    const Y = year != null ? year : (opts.yearUniform ? opts.yearUniform.value : 2026);
    const snap = Math.abs(Y - Yc) > 3; // round 11: after a jump in time, people of the wrong era vanish at once instead of fading over a second
    if (Math.abs(Y - Yc) > 0.2) { Yc = Y; busEra(Y); kw = eraWeights(Y); popF = popFactor(Y); vehEra = kw[CAR] + kw[CAROLD] + kw[HCART] + kw[CARRIAGE] + kw[BUS] + kw[VAN] + kw[MOTO] > 0.2; }
    uT.value += dt;
    const h = localHour();
    camera.getWorldDirection(_dirV);
    const cp = camera.position, ht = Math.max(cp.y, 1);
    camX = cp.x; camZ = cp.z; camY = cp.y;
    const dist = _dirV.y < -0.03 ? Math.min(ht / -_dirV.y, 700) : 60;
    focusX = cp.x + _dirV.x * dist; focusZ = cp.z + _dirV.z * dist;
    crowdNow += ((stage ? stage.crowd : 1) - crowdNow) * Math.min(1, dt * 1.4); let target = MAXN * popF * crowdNow * (Math.hypot(camera.position.x, camera.position.z) > 1650 ? 0.1 : 1); /* round 41: a village has few people on its lanes */ if (stage && stage.crowd < 1) for (let k = 0; k < 2; k++) for (const a of lists[k]) if (total > target + 2 && !a.dying && Math.random() < dt * 0.8 && (stage.crowd < 0.05 || !a.ini || !seen(a.px, a.pz))) { a.dying = true; if (!a.ini || !seen(a.px, a.pz)) a.f = 0; } /* round 88: a scene thins the street crowd only where the camera does not look (scenes without people still clear at once, fading) */
    if (Y >= 2020 && cams.length) target *= clamp(medTot[h] / maxMedTot, 0.25, 1);
    target = Math.floor(target);
    const deficit = target - total;
    if (deficit > 0) {
      const tries = deficit > 80 ? 500 : deficit > 20 ? 120 : 30, fr = deficit > 80 ? 5 : 1.2;
      let made = 0; for (let i = 0; i < tries && made < (deficit > 80 ? 160 : 12); i++) if (trySpawn(Y, h, fr)) made++;
    }
    ensureNear(Y, h);
    const R2 = (R * 1.2) ** 2, c0 = [0, 0, 0];
    // per-kind LOD write pointers
    const cnt = []; for (let k = 0; k < NK; k++) cnt.push([0, 0, 0]);
    const pvCnt = pvar.map(() => 0);
    for (let k = 0; k < NK; k++) {
      const clear = !!stage && stage.crowd < 0.05, lst = lists[k], laned = LANED.has(k), killKind = Y >= 2020 && cams.length ? false : kw[k] === 0, cn = cnt[k];
      const m0 = lod[k][0], arrs = [m0 && m0.instanceMatrix.array, lod[k][1].instanceMatrix.array, lod[k][2].instanceMatrix.array];
      const cols = [m0 && m0.instanceColor.array, lod[k][1].instanceColor.array, lod[k][2].instanceColor.array];
      const gs = [m0 && m0.geometry.attributes.aG.array, lod[k][1].geometry.attributes.aG.array, lod[k][2].geometry.attributes.aG.array];
      const rate0 = GAITRATE[k] ? (6.2832 / (animInfo[k] || 1)) / REFSPD[k] : 0;
      for (let i = lst.length - 1; i >= 0; i--) {
        const a = lst[i], ed = E[a.e];
        if (!a.dying && (killKind || !edgeOk(ed, k, Y) || ((focusX - a.px) ** 2 + (focusZ - a.pz) ** 2 > R2 && a.ini) || (total > target + 40 && (i & 7) === 0 && (clear || !a.ini || !seen(a.px, a.pz))))) { a.dying = true; if (!a.ini || !seen(a.px, a.pz)) { a.f = 0; a.vv = 0; } else if (snap && (killKind || !edgeOk(ed, k, Y))) a.f = 0; } /* round 93: who is in sight fades gently, out of sight goes at once */ /* round 88: who goes out of sight goes at once, who is seen fades */
        if (a.dying) { a.f -= dt * 1.5; if (a.f <= 0 && !(a.vv > 0.03)) { removeAgent(k, i); continue; } } /* round 92: taken away only when the fade has ended (before, the last third vanished at once) */
        else if (a.f < 1) a.f = Math.min(1, a.f + dt * a.fr);
        let e = ed, lod_ = 2;
        const fdx = a.px - camX, fdz = a.pz - camZ, far = a.ini && fdx * fdx + fdz * fdz > 22500 && ((a.id + frame) % 3) !== 0; // beyond 150 m: simulate every third frame
        let dtS = dt;
        if (far) { a.acc = (a.acc || 0) + dt; a.px += Math.sin(a.hd) * a.v * dt; a.pz += Math.cos(a.hd) * a.v * dt; a.dist += a.v * dt; dtS = 0; } else { dtS = dt + (a.acc || 0); a.acc = 0; }
        if (!far) {
        // speed: lane followers keep a gap to the vehicle ahead; others walk at their own pace
        let vt = a.sp;
        if (laned) {
          let gap = gapAhead(a, ed, Y), lv0 = a.lead ? a.lead.v : 0; if (a.fo9 != null && a.rm9 != null && a.rm9 + 2 < gap) { gap = a.rm9 + 2; lv0 = 0; } /* round 93d: slows to a stop at a dead end */ const want = 2.2 + a.v * 0.9;
          if (gap < want + 6) { const lv = lv0; vt = clamp(Math.min(a.sp, lv + (gap - 2.0) * 0.9), 0, a.sp); if (gap < 1.2) vt = 0; }
          a.v += clamp(vt - a.v, -7 * dtS, 2.5 * dtS);
        } else a.v = a.stand ? 0 : a.sp;
        a.s += a.v * dtS; a.dist += a.v * dtS;
        let guard = 0;
        while (a.s >= ed.len && guard++ < 4) {
          const nx = a.nxtSet ? a.nxt : pickNext(a);
          if (!nx || !edgeOk(E[nx.e], k, Y)) { if (!laned && edgeOk(ed, k, Y)) { a.dir = -a.dir; a.s = Math.max(0, ed.len - Math.min(a.s, ed.len)); if (a.lat != null) a.lat = -a.lat; a.goal = null; a.pe = null; a.nxt = null; a.nxtSet = false; a.grp = null; a.leader = false; break; } a.s = Math.min(a.s, ed.len); if (!laned || a.v < 0.2 || !(a.vv > 0.05)) a.dying = true; else a.s = ed.len; break; } /* round 93c: a faded vehicle at a road end is taken away (before: one could stand there) */ // round 47: at the end of a way people turn round
          if (laned && !clearEntry(a, nx)) { a.s = Math.min(a.s, ed.len - 0.01); a.v = 0; break; }
          a.pe = a.e; a.pdir = a.dir; a.plat = a.lat; a.lat = null; a.s -= E[a.e].len; occ(E[a.e], a, -1); a.e = nx.e; a.dir = nx.dir; a.gi++; occ(E[a.e], a, 1);
          a.nxt = pickNext(a); a.nxtSet = true;
          break;
        }
        e = E[a.e];
        if (!a.nxtSet) { a.nxt = pickNext(a); a.nxtSet = true; }
        if (a.s < 0) a.hide = true; else {
          // the place on the street, checked every other frame: free ground, not a wall or a house
          const want = placeOn(a, e, Y);
          if (a.lat == null) a.lat = want;
          if (a.goal == null || a.gE !== a.e || ((a.id + frame) & 1) === 0) {
            a.gE = a.e; const sx = a.dir > 0 ? e.x0 : e.x1, sz = a.dir > 0 ? e.z0 : e.z1, ux = e.ux * a.dir, uz = e.uz * a.dir, bx = sx + ux * a.s, bz = sz + uz * a.s, W2 = widthAt(e, Y) / 2;
            const ok = (l) => !(nearWall(bx + uz * l, bz - ux * l, Y, 2.5) || inBuilding(bx + uz * l, bz - ux * l, Y)), walks = !laned && e.cls !== 2 && vehEra && !(e.ped && Y >= 1990);
            const side = Math.sign(want) || 1; let g = null;
            for (const l of laned ? [want, want * 0.5, 0] : walks ? [want, side * (W2 + 0.3), side * (W2 - 0.2), -side * (W2 + 0.45), -side * (W2 - 0.2)] : [want, want * 0.6, want * 0.25, 0]) if (ok(l)) { g = l; break; }
            a.wait = g == null && !a.guard && walks; a.goal = g == null ? 0 : g;
            if (walks && g != null && g * want < 0 && !a.grp) a.side = -a.side; // no room on this side: cross over
          }
          { const d = a.goal - a.lat, m = (laned ? 1.2 : 0.8) * dtS; a.lat = a.ini ? a.lat + clamp(d, -m, m) : a.goal; }
          const tp = place(a, e, Y, laned), ux = tp[2], uz = tp[3], tx = tp[0], tz = tp[1];
          if (!a.ini) { a.px = tx; a.pz = tz; a.hd = Math.atan2(ux, uz) + a.hoff; a.ini = true; if (!seen(tx, tz)) { a.f = 1; a.vv = 1; } else a.fr = Math.min(a.fr, 1.5); } /* round 88: who starts out of sight is simply there */
          else { const kf = 1 - Math.exp(-(k === BUS ? 9 : 12) * dtS); a.px += (tx - a.px) * kf; a.pz += (tz - a.pz) * kf; }
          if (!a.stand) { let dh = Math.atan2(ux, uz) - a.hd; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); a.hd += dh * Math.min(1, 7 * dtS); }
          { const ddx = a.px - camX, ddz = a.pz - camZ; a.up = Math.abs(a.lat) > widthAt(e, Y) / 2 && Y >= T_PAVE; if (ddx * ddx + ddz * ddz < 40000 || ((a.id + frame) & 1) === 1) { const hl = k === BUS ? 5 : k === VAN ? 2.5 : k === HCART || k === CARRIAGE || k === CAR || k === CAROLD ? 1.9 : 0, sx = Math.sin(a.hd) * hl, sz = Math.cos(a.hd) * hl; a.hide = inBuilding(a.px, a.pz, Y) || (hl > 0 && (inBuilding(a.px + sx, a.pz + sz, Y) || inBuilding(a.px - sx, a.pz - sz, Y))) || (!!stage && stage.veh && VEHICLE.has(k) && (a.px - stage.cx) ** 2 + (a.pz - stage.cz) ** 2 < 3600); } }
        }
        }
        let tv = a.hide || a.wait || !a.ini ? 0 : Math.max(0, Math.min(1, a.f));
        { if (laned) { if (a.dc9 !== a.nxt) { a.dc9 = a.nxt; a.dl9 = a.nxt && edgeOk(E[a.nxt.e], k, Y) && !hasCont9(a.nxt.e, a.nxt.dir, k) ? E[a.nxt.e].len : -1; } const dead9 = a.nxtSet && (!a.nxt || !edgeOk(E[a.nxt.e], k, Y)), rem9 = dead9 ? e.len - a.s : a.dl9 >= 0 ? e.len - a.s + a.dl9 : 1e9; a.rm9 = rem9; if (a.fo9 == null && a.ini && !a.dying && rem9 < Math.max(3, a.sp * 1.6)) a.fo9 = 1; if (a.fo9 != null) { a.fo9 = Math.max(0, a.fo9 - dt / 1.6); tv *= a.fo9; if (a.fo9 <= 0 && !a.dying) a.dying = true; } } else if (tv > 0 && !a.dying && !a.nxt && e.len - a.s < 3) tv *= Math.max(0, (e.len - a.s) / 3); if (a.dying && a.vv != null && tv > a.vv) tv = a.vv; } /* round 93d: a vehicle sees a dead end one road ahead and fades out over 1.6 s by the clock, slowing to a stop (93c faded by distance: on the short last pieces it still blinked); who is going never brightens again */
        a.vv = a.vv == null ? tv : a.vv + (tv - a.vv) * Math.min(1, dt * (tv > a.vv ? 1.4 : a.hide || a.dying ? 1.6 : 5)); /* round 93: who brushes a house dims softly and comes back, never blinks out */ /* round 91: who comes into the picture fades in over about 1.5 s */ /* round 88: fade, never shrink, never blink */
        const S = a.ini && a.vv > 0.02 ? a.sc : 0;
        const py = a.ini ? Math.max(a.up ? 0.27 : 0.14, groundHeight(a.px, a.pz, Y)) : 0; // the street surface, or the pavement
        const dx = a.px - camX, dz = a.pz - camZ, d2 = dx * dx + dz * dz + (camY * camY) * 0.25;
        const pc = k <= WMOD; let m0 = lod[k][0]; if (pc) { const pv = pvar[a.vr]; m0 = pv && pv.mesh; }
        lod_ = d2 < 2500 && m0 && (pc ? pvCnt[a.vr] : cn[0]) < CAP0 ? 0 : d2 < 40000 ? 1 : 2;
        let arr, col, g, c;
        if (lod_ === 0) { arr = m0.instanceMatrix.array; col = m0.instanceColor.array; g = m0.geometry.attributes.aG.array; c = pc ? pvCnt[a.vr]++ : cn[0]++; if (pc) { const sa = m0.geometry.attributes.aSk.array; sa[c * 2] = a.sk; sa[c * 2 + 1] = a.hr; } }
        else { arr = arrs[lod_]; col = cols[lod_]; g = gs[lod_]; c = cn[lod_]++; }
        let bob = 0; if (pc && lod_ === 1) bob = Math.abs(Math.sin(uT.value * rate0 * a.v * 0.5 + a.ph)) * 0.03;
        writeM(arr, c, a.px, py + bob, a.pz, a.hd, S, pc ? a.wx : 1);
        const bs = lod_ === 0 ? (BOOST[k] || 1) : 1;
        col[c * 3] = a.cr * bs; col[c * 3 + 1] = a.cg * bs; col[c * 3 + 2] = a.cb * bs;
        const rt = pc && lod_ === 0 ? 6.2832 / pvar[a.vr].dur / REFSPD[k] : rate0, gi = c * 3; g[gi] = a.ph; g[gi + 1] = rt ? rt * a.v : (GAITRATE[k] || 0) * a.v / ((SPEED[k][0] + SPEED[k][1]) / 2); g[gi + 2] = (a.dist / (WHEELR[k] || 1)) % 6.2832 + DZ(a.vv);
        if (lod_ === 2) { /* impostor stands on the ground: half height offset is built into the box base */ }
      }
    }
    poses.begin(); steedN = 0; if (stage) playStage(dt, Y, cnt, pvCnt); const poseTris = poses.end(); steed.count = steedN; steed.visible = steedN > 0; if (steedN) { steed.instanceMatrix.needsUpdate = true; steed.geometry.attributes.aG.needsUpdate = true; }
    for (let k = 0; k < NK; k++) for (let l = 0; l < 3; l++) {
      const m = lod[k][l]; if (!m) continue; const n = cnt[k][l];
      m.count = n; m.visible = n > 0;
      if (n > 0) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, n * 3); m.instanceColor.needsUpdate = true; const ga = m.geometry.attributes.aG; ga.clearUpdateRanges(); ga.addUpdateRange(0, n * 3); ga.needsUpdate = true; }
    }
    pvar.forEach((pv, i) => { const m = pv.mesh; if (!m) return; const n = pvCnt[i]; m.count = n; m.visible = n > 0; if (n > 0) { for (const at of [m.instanceMatrix, m.instanceColor, m.geometry.attributes.aG, m.geometry.attributes.aSk]) { const w = at === m.instanceMatrix ? 16 : at === m.geometry.attributes.aSk ? 2 : 3; at.clearUpdateRanges(); at.addUpdateRange(0, n * w); at.needsUpdate = true; } } });
    lastPv = pvCnt.reduce((s, n, i) => s + n * (pvar[i].tris || 0), 0) + poseTris;
    const ba = birdMesh.instanceMatrix.array;
    for (let i = 0; i < NBIRD; i++) {
      const b = birds[i]; b.a += b.w * dt;
      const x = b.cx + Math.cos(b.a) * b.r, z = b.cz + Math.sin(b.a) * b.r, hd = Math.atan2(-Math.sin(b.a) * b.w, Math.cos(b.a) * b.w);
      writeM(ba, i, x, b.y + Math.sin(b.a * 3 + i) * 3, z, hd, 1.3);
    }
    birdMesh.instanceMatrix.needsUpdate = true;
    cpuMs += (performance.now() - t0 - cpuMs) * 0.05;
    lastCnt = cnt;
  }
  let lastCnt = null, lastPv = 0;
  // ---- round 18: actors. A scene gives a list of people, animals and vehicles with a path each; they use the same models as the street life.
  // { k: kind, path: [[x, n], ...], v: m/s, at: metres behind the start, side: metres to the left, wait: s, loop, back (walk to and fro), hold (stand at the end), face: [x, n], big }
  let stage = null, crowdNow = 1;
  const KINDS = { person: -1, robe: WROBE, modern: WMOD, donkey: DONKEY, camel: CAMEL, rider: RIDER, cart: HCART, carriage: CARRIAGE, bike: BIKE, oldcar: CAROLD, car: CAR, van: VAN, bus: BUS };
  // round 52: people come walking from the streets round about instead of standing there from the first moment
  /* round 77: nobody walks through a house or a thing put up for the scene (window.__obst, from acts.js); a walker steps round it or waits */
  function blocked(x, z, Y, inside) { if (inBuilding(x, z, Y, Array.isArray(inside) ? inside : null, null, true) && !(inside === true)) return true; /* round 90: one who comes out of a house or goes into one may cross that house only, not the others on the way */ const O = window.__obst; if (O && O.length) for (const b of O) { if (b.roof) continue; const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > b.r2) continue; const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; if (Math.abs(lx) < b.hw && Math.abs(lz) < b.hd) return true; } return false; }
  function freeNear(x, z, Y, inside) { if (!blocked(x, z, Y, inside)) return [x, z]; for (let r = 0.6; r <= 4.2; r += 0.6) for (let k = 0; k < 12; k++) { const a = k * 0.5236 + r, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (!blocked(px, pz, Y, inside)) return [px, pz]; } return null; }
  function comeIn(list, Y, skip, short) { let cx = 0, cn = 0, m = 0; for (const q of list) if (q.stand) { cx += q.stand[0]; cn += q.stand[1]; m++; } if (!m) return list; cx /= m; cn /= m; const bad = (x, n) => inBuilding(x, -n, Y) || nearWall(x, -n, Y, 3);
    return list.map((q, qi) => { if ((skip && skip[qi]) || !q.stand || q.still || q.path || (q.k && !['person', 'robe', 'modern'].includes(q.k)) || (q.pose && !['idle', 'clap', 'talk', 'cheer', 'point', 'strike'].includes(q.pose)) || Math.random() < 0.18) return q; const [x, n] = q.stand, a0 = Math.atan2(x - cx, n - cn) + (Math.random() - 0.5) * 0.9;
      for (const d of short ? [9, 6, 4] : [26, 17, 10]) for (const o of [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2]) { const a = a0 + o, L = d * (0.8 + Math.random() * 0.4), ux = Math.sin(a), un = Math.cos(a); let ok = true; for (let s = 1; s <= L + 1 && ok; s += 1.5) if (bad(x + ux * s, n + un * s)) ok = false; if (ok) { const r = Object.assign({}, q, { path: [[x + ux * L, n + un * L], [x, n]], hold: true, v: 1.25 + Math.random() * 0.5, wait: Math.random() * 3.2, at: 0, gait: q.gait, face: q.face }); delete r.stand; return r; } }
      return q; }); }
  let drive9 = null; const dropDrive9 = () => { if (!drive9) return; scene.remove(drive9); drive9.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); drive9 = null; };
  function setStage(list, crowd, opt) {
    dropDrive9(); if (!list) { stage = null; return; } const Y = Yc, tC = new THREE.Color();
      /* nor does anybody of a story stand inside a closed house, where nobody can see him (a house of the map that stands on the place the scene was written for): such a figure steps out to the nearest open ground, at most 14 m.
         Views into opened buildings keep their people inside; courts and yards are open ground */
      { const roof9 = window.__roofAt, wet9 = window.__wet, MOT = ['bus', 'van', 'car', 'oldcar']; if (roof9 && !(opt && opt.indoor)) list = list.map((q) => { if (!q || !q.stand || q.path || MOT.includes(q.k) || (q.y || 0) > 0.4 || q.inside) return q; const x = q.stand[0], n = q.stand[1]; if (!(roof9(x, -n, 0.3, Y) > 1.6 && inBuilding(x, -n, Y, null, null, true))) return q;
        for (let r = 1.5; r <= 14; r += 1.5) for (let a = 0; a < 6.2; a += 0.52) { const x2 = x + Math.cos(a) * r, n2 = n + Math.sin(a) * r; if (!(roof9(x2, -n2, 0.6, Y) > 1.6) && !inBuilding(x2, -n2, Y, null, null, true) && !(wet9 && wet9(x2, n2, Y))) { window.__out9 = (window.__out9 || 0) + 1; return Object.assign({}, q, { stand: [x2, n2], face: q.face }); } } return q; }); }
    /* round 77: the next sentence of the same memory: who stands where somebody already stands is that same person (same clothes, no growing out of the ground); the others walk off, and newcomers walk in */
    const T9 = stage ? stage.t : 0, going = stage && opt && opt.keep ? stage.L.filter((a) => a.leave && a.ini && a.f > 0.3 && T9 >= a.wait && (T9 - a.wait) * a.v0 - a.at < a.len - 0.5) : []; /* round 85: who is still walking off keeps walking off when the next sentence comes; before, they vanished at once */
    const old = stage && opt && opt.keep ? stage.L.filter((a) => a.ini && a.f > 0.3 && !a.leave && !((a.into || !a.inside) && blocked(a.x, a.z, Y, null))) : [] /* round 93d: who has gone into a house is not the same person in the next sentence */, took = new Set(), twin = (q) => { if (!old.length || (q.wait || 0) > 0.5) return null; const p = q.stand || (q.path && q.path[0]); if (!p) return null; const x = p[0], z = -p[1], hq = !!(q.horse || q.k === 'rider'), vq = ['bus', 'van', 'car', 'oldcar', 'cart', 'carriage'].includes(q.k); let best = null, bd = vq ? 36 : 1.44; for (const a of old) { if (took.has(a) || !!a.horse !== hq || VEHICLE.has(a.k) !== vq) continue; const d = (a.x - x) ** 2 + (a.z - z) ** 2; if (d < bd) { bd = d; best = a; } } if (best) took.add(best); return best; };
    let pre = list.slice(0, 260).map(twin);
    if (old.length) { list = list.slice(); for (let i = 0; i < Math.min(260, list.length); i++) { if (pre[i]) continue; const q = list[i]; if (!q || !q.stand || q.path || q.col || q.horse || (q.k && !['person', 'robe', 'modern'].includes(q.k)) || (q.wait || 0) > 0.5) continue; const x = q.stand[0], z = -q.stand[1]; let best = null, bd = 18 * 18; for (const a of old) { if (took.has(a) || a.horse || a.k > WMOD) continue; if (q.sex && (q.sex === 'w') !== WOMEN.includes(a.vr)) continue; const d = (a.x - x) ** 2 + (a.z - z) ** 2; if (d < bd) { bd = d; best = a; } } if (best) { took.add(best); pre[i] = best; const r = Object.assign({}, q, { path: [[best.x, -best.z], q.stand], hold: true }); delete r.stand; list[i] = r; } } } /* round 85: one cast for the memory: who is needed in the next sentence walks there from where they stand */ const near0 = (() => { if (!old.length) return false; let ox = 0, oz = 0, nx = 0, nz = 0, k = 0; for (const a of old) { ox += a.x; oz += a.z; } ox /= old.length; oz /= old.length; for (const q of list) { const p = q.stand || (q.path && q.path[0]); if (p) { nx += p[0]; nz -= p[1]; k++; } } return !k || Math.hypot(nx / k - ox, nz / k - oz) < 45; })();
    if (opt && opt.enter) list = comeIn(list, Y); else if (old.length && near0) list = comeIn(list, Y, pre, true);
    { /* film edition (22.12.2026, the owner: 'cars and buses on the dirt and not in the road'): a motor vehicle of a story keeps to the roads of its year. Its way is laid along the street network between the
         two ends it was given, if a road lies within 45 m of each end and the way is no long detour; otherwise it stays as written (a forecourt, a field track). Carts and carriages may cross open ground */
      const MOT = ['bus', 'van', 'car', 'oldcar']; let n9 = 0; list = list.map((q) => { if (!q || !MOT.includes(q.k) || !q.path || q.path.length < 2 || q.offroad) return q; const P = q.path, a = P[0], b = P[P.length - 1]; let r = null; try { r = route(a[0], a[1], b[0], b[1], Y); } catch (e) { r = null; } if (!r || r.length < 2) return q;
        let s = 0; for (let i = 1; i < r.length; i++) s += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); const d = Math.hypot(b[0] - a[0], b[1] - a[1]), e0 = Math.hypot(r[0][0] - a[0], r[0][1] - a[1]), e1 = Math.hypot(r[r.length - 1][0] - b[0], r[r.length - 1][1] - b[1]); if (s < 8 || s > 2.5 * d + 60 || e0 > 45 || e1 > 45) return q; n9++; return Object.assign({}, q, { path: r, onRoad: true }); }); window.__motor9 = (window.__motor9 || 0) + n9;
      /* where no road of that year lies near (a hotel forecourt, a villa, a field at the edge of the town), the vehicle gets a drive under its wheels: an earth track before 1935, a metalled one after. Assumed, like the vehicle itself */
      const near9 = window.__roadNear; for (const q of list) { if (!q || !MOT.includes(q.k) || q.onRoad || !q.path || q.path.length < 2) continue; let far9 = false; if (near9) for (const p of q.path) if (near9(p[0], p[1], Y - 10, Y + 10) > 6) { far9 = true; break; } if (!far9 && near9) continue;
        const P = [], N = []; for (let i = 0; i + 1 < q.path.length; i++) { const a = q.path[i], b = q.path[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 3)); for (let k = i ? 1 : 0; k <= n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
        const v = [], ix = [], hw = 2.7; for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; for (const sg of [-1, 1]) { const x = P[i][0] + nx * hw * sg, n = P[i][1] + ny * hw * sg; v.push(x, (groundHeight(x, -n, Y) || 0) + 0.07, -n); } if (i) { const o = (i - 1) * 2; ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
        const g9 = new THREE.BufferGeometry(); g9.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g9.setIndex(ix); g9.computeVertexNormals(); const m9 = new THREE.Mesh(g9, new THREE.MeshStandardMaterial({ color: Y < 1935 ? '#b39c74' : '#6f6b64', roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m9.receiveShadow = true; m9.renderOrder = 1; if (!drive9) { drive9 = new THREE.Group(); scene.add(drive9); } drive9.add(m9); window.__drive9 = (window.__drive9 || 0) + 1; }
      /* nobody of a story stands in the river or in the wet ditch: such a figure is moved to the nearest dry ground (at most 16 m) */
      const wet9 = window.__wet; if (wet9) list = list.map((q) => { if (!q || !q.stand || q.path || q.boat || MOT.includes(q.k)) return q; const x = q.stand[0], n = q.stand[1]; if (!(wet9(x, n, Y) && (window.__wetWhy === 'river' || window.__wetWhy === 'medditch'))) return q; for (let r = 2; r <= 16; r += 2) for (let a = 0; a < 6.2; a += 0.52) { const x2 = x + Math.cos(a) * r, n2 = n + Math.sin(a) * r; if (!wet9(x2, n2, Y)) { window.__dry9 = (window.__dry9 || 0) + 1; return Object.assign({}, q, { stand: [x2, n2] }); } } return q; }); }
    const ends = new Map(); let fixN = 0, rwN = 0; stage = { t: 0, crowd: crowd == null ? 0.3 : crowd, /* film edition: a story that does not ask for a street crowd keeps a third of the passers-by (they walked through processions and funerals in their own directions) */ L: list.slice(0, 260).map((q, i) => {
      if (q.k === 'rider') q = Object.assign({ horse: 1, sex: 'm' }, q, { k: Y < 1890 ? 'robe' : 'modern' }); if ((q.k === 'car' || q.k === 'van') && Y < 1962) q = Object.assign({}, q, { k: 'oldcar' }); /* film edition: a story before 1962 gets the old car, not the car or pickup of today (the hospital of 1939, the hotel of 1949, the last train of 1951) */ const k = KINDS[q.k] === -1 || q.k == null ? (Math.random() < ramp(Y, 1890, 1950) ? WMOD : WROBE) : KINDS[q.k], pal = palC[k]; tC.copy(q.col ? new THREE.Color(q.col) : pal[(Math.random() * pal.length) | 0]); const j = 0.9 + Math.random() * 0.2, P = (q.path || [q.stand]).map((p) => [p[0], -p[1]]), S = [0]; let goes = q.hold === false && !q.loop && !q.back && P.length > 1, into = false;
      if (goes) { const e = P[P.length - 1], b = P[P.length - 2], l = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1, u = [(e[0] - b[0]) / l, (e[1] - b[1]) / l]; into = [1.5, 3, 5].some((d) => inBuilding(e[0] + u[0] * d, e[1] + u[1] * d, Y)); if (into) P.push([e[0] + u[0] * 6, e[1] + u[1] * 6]); // through the door
        else { const key = Math.round(e[0] / 4) + ',' + Math.round(e[1] / 4), big = k > WMOD ? 3.2 : 1.15; let n = ends.get(key) || 0, p = null; for (let t = 0; t < 14 && !p; t++) { n++; const a = n * 2.399, r = big * Math.sqrt(n) + 0.4, x = e[0] + Math.cos(a) * r, z = e[1] + Math.sin(a) * r; if (!inBuilding(x, z, Y)) p = [x, z]; } ends.set(key, n); if (p) P.push(p); goes = false; } } if (P.length > 1 && !window.__noPathFix) for (const e9 of [0, P.length - 1]) { if (into && e9 === P.length - 1) continue; const p9 = P[e9], i9 = bIdx(p9[0], p9[1], Y); if (i9 < 0 || (B[i9].k && (P.length > 1 || OPENK.has(B[i9].k)))) continue; let o9 = null; for (let r = 1; r <= (P.length > 1 ? 14 : 32) && !o9; r += 1) for (let k9 = 0; k9 < 16; k9++) { const a9 = k9 * 0.3927 + r * 0.7, x = p9[0] + Math.cos(a9) * r, z = p9[1] + Math.sin(a9) * r; if (!inBuilding(x, z, Y, null, null, true)) { o9 = [x, z]; break; } } if (o9) P[e9] = o9; } /* round 91: a way that begins or ends inside an ordinary house begins or ends on the open ground next to it */ if (!window.__noPathFix && !(into)) { const e9 = P.length - 1, p9 = P[e9]; if (blocked(p9[0], p9[1], Y, true)) { const f9 = freeNear(p9[0], p9[1], Y, true); if (f9) P[e9] = f9; } } /* and not inside a thing of the scene where the walker stops */ if (P.length > 1 && fixN < (window.__fixMax || 320) && !window.__noPathFix) { { const D = [P[0]]; for (let m = 1; m < P.length; m++) { const A = P[m - 1], B = P[m], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.floor(l / 30); for (let t = 1; t <= n; t++) if (l - t * 30 > 5) D.push([A[0] + (B[0] - A[0]) * t * 30 / l, A[1] + (B[1] - A[1]) * t * 30 / l]); D.push(B); } if (D.length > P.length) { P.length = 0; for (const q9 of D) P.push(q9); } } /* long stretches in pieces of 30 m (same way, same length) */ const cr = (A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); let h = 0; for (let u = 0.8; u < l - 0.8; u += 1) if (inBuilding(A[0] + (B[0] - A[0]) * u / l, A[1] + (B[1] - A[1]) * u / l, Y, null, null, true)) h++; return h; }; const out = [P[0]]; let ch = false, sd9 = 0; const bk9 = q.back || q.loop, sA9 = bk9 ? 0 : Math.max(0, -(q.at || 0)) - 2, sB9 = bk9 ? 1e9 : sA9 + (q.v || 1.3) * Math.max(4, 26 - (q.wait || 0)) + 4; for (let m = 1; m < P.length; m++) { const A = P[m - 1], B = P[m], lm9 = Math.hypot(B[0] - A[0], B[1] - A[1]), walk9 = sd9 + lm9 >= sA9 && sd9 <= sB9; sd9 += lm9; const h = (into && m === P.length - 1) || !walk9 ? 0 : cr(A, B); /* only the stretch walked in the scene is changed: the others keep their places along the way */ if (h >= 2 && fixN < (window.__fixMax || 320)) { fixN++; /* round 93: big crowds too (was 120) */ const key9 = Math.round(A[0]) + ',' + Math.round(A[1]) + '>' + Math.round(B[0]) + ',' + Math.round(B[1]) + '@' + Math.floor(Y); let Q = RC.get(key9); if (Q === undefined) { const r = route(A[0], -A[1], B[0], -B[1], Y); Q = r && r.length >= 2 ? r.map((q) => [q[0], -q[1]]) : null; RC.set(key9, Q); } if (Q) { let hq = cr(A, Q[0]) + cr(Q[Q.length - 1], B), lq = Math.hypot(Q[0][0] - A[0], Q[0][1] - A[1]) + Math.hypot(B[0] - Q[Q.length - 1][0], B[1] - Q[Q.length - 1][1]); for (let t = 1; t < Q.length; t++) { hq += cr(Q[t - 1], Q[t]); lq += Math.hypot(Q[t][0] - Q[t - 1][0], Q[t][1] - Q[t - 1][1]); } if (hq < h && lq < 3 * Math.hypot(B[0] - A[0], B[1] - A[1]) + 120) { for (const q of Q) out.push(q); ch = true; Q = 'used'; } } if (Q !== 'used') { const kd = 'd' + key9; let D9 = RC.get(kd); if (D9 === undefined) { D9 = detour(A, B, Y); RC.set(kd, D9); } if (D9) { for (const q of D9.slice(1, -1)) out.push(q); ch = true; } } } out.push(B); } if (ch) { P.length = 0; for (const q of out) P.push(q); } } /* round 90: a scene's way that runs through a house goes along the streets instead (before, the walker stopped at the wall, or went through it) */ if (P.length > 1 && !window.__noPathFix) { const own = bAll(P[0][0], P[0][1], Y).concat(bAll(P[P.length - 1][0], P[P.length - 1][1], Y)), bk = q.back || q.loop, sA = bk ? 0 : Math.max(0, -(q.at || 0)); let sd = 0, cut9 = -1; for (let m = 1; m < P.length && cut9 < 0; m++) { const A = P[m - 1], Bp = P[m], l = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]); for (let u = 0; u < l; u += 0.6) { const sx = sd + u; if (sx < sA - 0.01) continue; if (into && m === P.length - 1) break; const x = A[0] + (Bp[0] - A[0]) * u / l, z = A[1] + (Bp[1] - A[1]) * u / l; if (inBuilding(x, z, Y, own, null, true)) { cut9 = sx; break; } } sd += l; } if (cut9 >= 0) { const end = Math.max(Math.min(sA, cut9), cut9 - 1.5); const Q9 = [P[0]]; let s9 = 0; for (let m = 1; m < P.length; m++) { const A = P[m - 1], Bp = P[m], l = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]); if (s9 + l >= end) { const k = l > 0 ? (end - s9) / l : 0; Q9.push([A[0] + (Bp[0] - A[0]) * k, A[1] + (Bp[1] - A[1]) * k]); break; } Q9.push(Bp); s9 += l; } P.length = 0; for (const q9 of Q9) P.push(q9); if (P.length > 1 && Math.hypot(P[P.length - 1][0] - P[0][0], P[P.length - 1][1] - P[0][1]) < 0.3) P.length = 1; into = false; } } /* round 91: what is still in the way after all that: the walker stops a step before the house (or stands), never walks into the wall */ for (let m = 1; m < P.length; m++) S.push(S[m - 1] + Math.hypot(P[m][0] - P[m - 1][0], P[m][1] - P[m - 1][1]));
      let room = null; if (P.length > 1 && Math.abs(q.side || 0) > 0.3 && !window.__noPathFix && rwN < 14000) { const bk = q.back || q.loop, sA = bk ? 0 : Math.max(0, -(q.at || 0)) - 4, sB = bk ? 1e9 : sA + (q.v || 1.3) * Math.max(6, 40 - (q.wait || 0)) + 8; room = []; for (let m = 1; m < P.length; m++) { if (S[m] < sA || S[m - 1] > sB) { room.push(null); continue; } const A = P[m - 1], B = P[m], key = Math.round(A[0] * 2) + ',' + Math.round(A[1] * 2) + '>' + Math.round(B[0] * 2) + ',' + Math.round(B[1] * 2) + '@' + Math.floor(Y); let r = RW.get(key); if (r === undefined && rwN < 14000) { const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l; r = [0, 0]; for (const sg of [1, -1]) { let o = 0; for (const t of [0.4, 0.8, 1.2, 1.6, 2, 2.5, 3.2]) { let ok = true; for (let u = Math.min(0.5, l / 2); u <= l - Math.min(0.5, l / 2) + 0.01 && ok; u += 2) { rwN++; if (inBuilding(A[0] + ux * u + uz * t * sg, A[1] + uz * u - ux * t * sg, Y, null, null, true)) ok = false; } if (!ok) break; o = t; } r[sg > 0 ? 0 : 1] = o; } RW.set(key, r); } room.push(r || null); } } /* round 92: who walks beside the way (in a column, four abreast) keeps inside the lane: the room to each side of every stretch, measured once */
      // round 31: from 1950 the people of a scene keep to the pavement too; before, they walked down the middle of streets with cars
      let offs = null; if (k <= WMOD && Y >= T_PAVE && P.length > 1) offs = P.slice(1).map((b, m) => { const a = P[m], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; let best = null, bd = 25; for (const ei of egrid.get(ekey(x, z)) || []) { const e = E[ei], u = Math.max(0, Math.min(e.len, (x - e.x0) * e.ux + (z - e.z0) * e.uz)), d = (x - e.x0 - e.ux * u) ** 2 + (z - e.z0 - e.uz * u) ** 2; if (e.f <= Y && e.t > Y && d < bd) { bd = d; best = e; } } return best && best.cls !== 2 && !(best.ped && Y >= 1990) && !best.shut ? best.w / 2 + 0.7 + ((i * 37) % 10) / 12 : null; });
      return { offs, room, k, P, S, len: S[S.length - 1], v0: q.v == null ? (k <= WMOD ? 1.15 + Math.random() * 0.2 : 1.1) : q.v, at: q.at || 0, side: q.side || 0, wait: q.wait || 0, ...((o9) => ({ loop: q.loop && !o9, back: q.back || (q.loop && o9) }))(P.length > 1 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) > 3), hold: !into, /* round 92: a loop whose ends do not meet is walked there and back: before, the walker flew from its end back to its start, through the houses */ into, face: q.face ? [q.face[0], -q.face[1]] : null, cr: tC.r * j, cg: tC.g * j, cb: tC.b * j, ph: Math.random() * 6.28, sc: k <= WMOD ? 0.93 + Math.random() * 0.14 : 1, wx: 0.9 + Math.random() * 0.2, sk: Math.pow(Math.random(), 1.5) * 0.85, hr: Math.random(), vr: k <= WMOD ? actorVariant(k, q) : 0, pose: q.pose, alive: !q.firm && !q.pose, turnT: 0, tool: q.tool ? [].concat(q.tool) : null, gait: q.gait, tag: q.tag || null, y: q.y || 0, size: q.size || 1, firm: !!q.firm, horse: !!q.horse, hd: Math.random() * 6.28, dist: 0, f: 0, ini: false, inside: (() => { const q = bAll(P[0][0], P[0][1], Y).concat(bAll(P[P.length - 1][0], P[P.length - 1][1], Y)); return q.length ? q : false; })() }; }) };
    stage.L.forEach((a, i) => { const o = pre[i], q = list[i] || {}; if (!o || !(o.k === a.k || (o.k <= WMOD && a.k <= WMOD)) || (q.sex && (q.sex === 'w') !== WOMEN.includes(o.vr) && o.k <= WMOD)) return; const need = [a.pose, a.gait].filter(Boolean); a.x = o.x; a.z = o.z; a.hd = o.hd; a.ini = true; a.tw9 = 1; a.f = 1; a.ph = o.ph; a.sc = o.sc; a.wx = o.wx; a.sk = o.sk; a.hr = o.hr; if (!q.col) { a.cr = o.cr; a.cg = o.cg; a.cb = o.cb; } if (!(poses.ready() > 5) || need.every((p) => poses.can(o.vr, p))) { a.k = o.k; a.vr = o.vr; } });
    { let cx = 0, cz = 0, m = 0, v = false; for (const a of stage.L) { if (a.leave) continue; cx += a.P[0][0]; cz += a.P[0][1]; m++; if (VEHICLE.has(a.k)) v = true; } stage.cx = m ? cx / m : 0; stage.cz = m ? cz / m : 0; stage.veh = v; } /* round 79: street vehicles keep away from a scene that has its own */
    for (const a of stage.L) if (!a.ini && a.len < 0.5 && a.y < 0.5) { const p = freeNear(a.P[0][0], a.P[0][1], Y, a.inside); if (p) { a.P[0] = p; } else a.f = -1e9; } /* who would stand inside a wall stands beside it */
    if (old.length) { let cx = 0, cz = 0; for (const a of stage.L) { cx += a.P[0][0]; cz += a.P[0][1]; } if (stage.L.length) { cx /= stage.L.length; cz /= stage.L.length; } else { cx = old[0].x; cz = old[0].z; } const stay0 = near0 && stage.L.length > 0, NW = stage.L.filter((a) => a.P.length > 1), onWay = (x, z) => NW.some((a) => a.P.some((p, m) => { if (!m) return false; const q = a.P[m - 1], vx = p[0] - q[0], vz = p[1] - q[1], l2 = vx * vx + vz * vz || 1, u = Math.max(0, Math.min(1, ((x - q[0]) * vx + (z - q[1]) * vz) / l2)); return (q[0] + vx * u - x) ** 2 + (q[1] + vz * u - z) ** 2 < 2.2; })), spots = stage.L.map((a) => a.P[0]); let kept9 = 0;
      for (const o of old) { if (took.has(o) || stage.L.length >= 480) continue; if ((o.into || !o.inside) && blocked(o.x, o.z, Y, null)) continue; /* round 93: who has gone into a house stays inside */ if (stay0 && kept9 < 40 && o.k <= WMOD && !o.horse && !blocked(o.x, o.z, Y, null) && !spots.some((p) => (p[0] - o.x) ** 2 + (p[1] - o.z) ** 2 < 2.6) && !onWay(o.x, o.z)) { kept9++; stage.L.push(Object.assign({}, o, { P: [[o.x, o.z]], S: [0], len: 0, at: 0, wait: 0, side: 0, offs: null, room: null, sdc: null, loop: false, back: false, hold: true, into: false, face: [cx, cz], pose: null, alive: true, turnT: 0, firm: false, leave: false, nudged: 0, dg: 0, lx: null, gait: null })); continue; } /* round 88: the same place: who was there stays and watches what happens next, unless they stand in the way */ let dx = o.x - cx, dz = o.z - cz, l = Math.hypot(dx, dz); if (l < 0.5 || VEHICLE.has(o.k) || o.horse) { dx = Math.sin(o.hd); dz = Math.cos(o.hd); l = 1; } dx /= l; dz /= l; const vh = VEHICLE.has(o.k), L0 = vh ? 60 : 40; let L = L0; { const a0 = Math.atan2(dx, dz); let best = -1, bd = [dx, dz]; for (const r of (vh || o.horse ? [0] : [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, 3.14])) { const ux = Math.sin(a0 + r), uz = Math.cos(a0 + r); let f = 0; for (let m = 1; m <= L0; m += 1) { if (blocked(o.x + ux * m, o.z + uz * m, Y, o.inside)) break; f = m; } if (f > best) { best = f; bd = [ux, uz]; } if (f >= L0) break; } dx = bd[0]; dz = bd[1]; if (best < L0) L = Math.max(0, best - 1); } /* round 93: a way off free of walls all along (before: tested at 4 points), else shortened to the wall */ stage.L.push(Object.assign({}, o, { P: L < 0.5 ? [[o.x, o.z]] : [[o.x, o.z], [o.x + dx * L, o.z + dz * L]], S: L < 0.5 ? [0] : [0, L], len: L < 0.5 ? 0 : L, v0: vh ? 4.5 : o.horse ? 1.6 : 1.25, at: 0, wait: Math.random() * 0.8, side: 0, offs: null, room: null, sdc: null, loop: false, back: false, hold: false, into: false, face: null, pose: null, alive: false, firm: false, leave: true, hold: true, dg: 0, lx: null, gait: o.k <= WMOD ? null : o.gait })); } } for (const a of going) { if (stage.L.length >= 520) break; const done = Math.max(0, (T9 - a.wait) * a.v0 - a.at); let m0 = 1; while (m0 < a.S.length - 1 && a.S[m0] <= done) m0++; const P9 = [[a.x, a.z]].concat(a.P.slice(m0)), S9 = [0]; for (let j = 1; j < P9.length; j++) S9.push(S9[j - 1] + Math.hypot(P9[j][0] - P9[j - 1][0], P9[j][1] - P9[j - 1][1])); stage.L.push(Object.assign({}, a, { P: P9, S: S9, len: S9[S9.length - 1], at: 0, wait: 0, room: null, sdc: null, offs: null, dg: 0, ht9: 0 })); /* round 93: who walks on follows the rest of the way (already led round the houses), not a straight line through them */ }
  }
  const WOMEN = [V.rdress, V.rcasual, V.wdress, V.wcasual, V.woman, V.wtank];
  function actorVariant(k, q) { if (q.model && V[q.model] != null) return V[q.model]; if (q.horse) return q.sex === 'w' ? (k === WROBE ? V.rdress : V.wdress) : k === WROBE ? (Math.random() < 0.5 ? V.rman : V.rmancap) : V.man; // round 37: man or woman where the scene says so; only models that know the movement asked for
    const need = [q.pose, q.gait].filter(Boolean); for (let i = 0; i < 40; i++) { const v = pickVariant(k, true); if (q.sex && (q.sex === 'w') !== WOMEN.includes(v)) continue; if (poses.ready() > 5 && need.some((p) => !poses.can(v, p))) continue; return v; } return k === WROBE ? (q.sex === 'w' ? V.rdress : V.rman) : q.sex === 'w' ? V.wdress : V.man; }
  /* round 81: a check for the tests: how many people or vehicles of the scene stand in a wall now */
  let camRef = null; const whichB = (x, z, Y) => { const l = bgrid.get(bkey(Math.floor(x / BC), Math.floor(z / BC))) || []; for (const i of l) { const b = B[i]; if (b.f > Y || Y >= b.t || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue; const p = b.poly, n = p.length >> 1; let c = false; for (let u = 0, j = n - 1; u < n; j = u++) { const zi = p[u * 2 + 1], zj = p[j * 2 + 1]; if ((zi > z) !== (zj > z) && x < (p[j * 2] - p[u * 2]) * (z - zi) / (zj - zi) + p[u * 2]) c = !c; } if (c) return (OPENK.has(b.k) ? 'open:' : 'b') + (b.k || i) + ':' + b.f + '-' + b.t; } return 'o'; }; const OPENK = new Set(['lusignan-castle-1211', 'st-dominic', 'old-gsp', 'famagusta-gate', 'kyrenia-gate', 'paphos-gate']); /* drawn by their own modules round open courts */
  window.__inB = (x, n, Y) => inBuilding(x, -n, Y, null, null, true); window.__bInfo = (x, n, Y) => { const i = bIdx(x, -n, Y); return i < 0 ? null : [B[i].k || '', Math.round(B[i].f), Math.round(B[i].t)]; }; /* for the tests */ window.__streetCheck = () => { let n = 0; const ex = []; for (let k = 0; k < NK; k++) for (const a of lists[k]) { if (!a.ini || !(a.vv > 0.05) || a.hide || a.dying) continue; if (inBuilding(a.px, a.pz, Yc, null, null, true)) { n++; if (ex.length < 3) ex.push([k, Math.round(a.px), Math.round(-a.pz)]); } } let st = 0, hid = 0; if (stage) for (const a of stage.L) { if (a.f < -1000) hid++; else if (a.ini && a.f > 0.5 && a.lx != null && a.len > 0.5 && !a.leave && blocked(a.x, a.z, Yc, a.inside)) st++; } return [n, ex, st, hid]; }; /* for the tests */ window.__stageSet = (L) => setStage(L, 0.4, {}); window.__lifeRoute = (a, b, Y) => route(a[0], a[1], b[0], b[1], Y); window.__lifeYc = () => Yc; window.__bIdx = (x, n, Y) => bIdx(x, -n, Y); window.__stagePaths = () => (stage ? stage.L.map((a) => [a.k, Array.isArray(a.inside) ? a.inside : a.inside ? 1 : 0, a.into ? 1 : 0, +a.len.toFixed(1), a.P.map((p) => [+p[0].toFixed(1), +(-p[1]).toFixed(1)]), a.at || 0, a.v0, (a.back || a.loop) ? 1 : 0, a.wait || 0, +(a.side || 0).toFixed(2), a.room ? a.room.filter(Boolean).length : -1, a.offs ? 1 : 0, a.leave ? 1 : 0]) : []); /* for the tests */ window.__stageL = () => (stage ? stage.L : null); window.__stageCheck = () => { const cp = camRef ? [+camRef.position.x.toFixed(1), +camRef.position.y.toFixed(1), +camRef.position.z.toFixed(1)] : null; if (!stage) return { n: 0, wall: 0, v: 0, cp }; let n = 0, w = 0, vis = 0; const at = []; for (const a of stage.L) if (a.ini && a.f >= 0.5 && (a.hv == null || a.hv > 0.5)) vis++; for (const a of stage.L) { if (!a.ini || a.dr9 !== stage.t || a.f < 0.5 || a.y >= 0.5 || a.leave || (a.into && a.dist > a.len - 8)) continue; n++; /* round 93: only who was drawn in the last frame */ if (blocked(a.x, a.z, Yc, a.inside)) { const why = (inBuilding(a.x, a.z, Yc, Array.isArray(a.inside) ? a.inside : null, null, true) ? whichB(a.x, a.z, Yc) : 'o') + (a.inside ? '+in' : '') + (a.len > 0.5 ? '+walk' : '') + (a.firm ? '+firm' : '') + (a.pose ? '+' + a.pose : ''); if (why.startsWith('open:')) continue; w++; if (at.length < 3) { const e = [+a.x.toFixed(1), +(-a.z).toFixed(1), a.k, why + '|lag' + (a.tx9 != null ? Math.hypot(a.x - a.tx9, a.z - a.tz9).toFixed(1) : '?') + '|dg' + (a.dg || 0).toFixed(1) + '|sd' + (a.sdc != null ? a.sdc.toFixed(1) : '-') + '|side' + (a.side || 0).toFixed(1) + '|offs' + (a.offs ? 1 : 0) + '|room' + (a.room ? 1 : 0) + '|twin' + (a.tw9 ? 1 : 0) + '|stk' + (a.stk ? 1 : 0)]; if (camRef) { const v = new THREE.Vector3(a.x, 1, a.z).project(camRef); e.push(Math.round((v.x + 1) * 640), Math.round((1 - v.y) * 340), v.z < 1 ? 1 : 0); } at.push(e); } } } return { n, wall: w, at, v: vis, cp, tot: stage.L.length, lv: stage.L.filter((a) => a.leave).length, ini: stage.L.filter((a) => a.ini).length, t: +stage.t.toFixed(2) }; };
  /* round 88: in sight or not (from the camera; beyond 180 m a person is a few pixels), and the fade written into the instance (aG.z: 7 x steps of 1/16 + wheel angle) */
  const _pv = new THREE.Vector3(), seen = (x, z, r = 400) => { if (!camRef) return true; const dx = x - camRef.position.x, dz = z - camRef.position.z; if (dx * dx + dz * dz + camRef.position.y * camRef.position.y > r * r) return false; /* round 92: 400 m (a person is 2 or 3 pixels there); with 180 m a camera high above the town counted everybody as out of sight, and they went at once */ _pv.set(x, 1, z).project(camRef); return _pv.z < 1 && Math.abs(_pv.x) < 1.08 && Math.abs(_pv.y) < 1.08; }, DZ = (v) => 7 * Math.round(16 * (1 - Math.max(0, Math.min(1, v)))); window.__seen = seen;
  window.__popProbe = () => { const o = []; if (!camRef) return o; for (let k = 0; k < NK; k++) for (const a of lists[k]) { if (!a.ini || !(a.vv > 0.05)) continue; _pv.set(a.px, 1, a.pz).project(camRef); if (_pv.z < 1 && Math.abs(_pv.x) < 1 && Math.abs(_pv.y) < 1 && (a.px - camRef.position.x) ** 2 + (a.pz - camRef.position.z) ** 2 < 32400) o.push([a.id, +_pv.x.toFixed(2), +_pv.y.toFixed(2), +a.vv.toFixed(2), a.dying ? 1 : 0]); } return o; }; /* for the tests: street people in sight */ window.__popProbe2 = () => { const o = []; if (!camRef) return o; for (let k = 0; k < NK; k++) for (const a of lists[k]) { if (!a.ini) continue; _pv.set(a.px, 1, a.pz).project(camRef); const d2 = (a.px - camRef.position.x) ** 2 + (a.pz - camRef.position.z) ** 2; if (_pv.z < 1 && Math.abs(_pv.x) < 1.15 && Math.abs(_pv.y) < 1.15 && d2 < 62500) o.push([a.id, +_pv.x.toFixed(2), +_pv.y.toFixed(2), +(a.vv || 0).toFixed(2), a.dying ? 1 : 0, Math.round(Math.sqrt(d2)), a.hide ? 1 : 0, k]); } return o; }; /* for the tests: wider, with distance, hidden and kind */
  function playStage(dt, Y, cnt, pvCnt) {
    stage.t += dt; const T = stage.t;
    for (const a of stage.L) {
      let s = (T - a.wait) * a.v0 - a.at, v = a.v0, S = 1, x, z, hd = a.hd; if (T < a.wait) continue;
      if (a.len < 0.5) { if (!a.nudged && T > 0.3) { a.nudged = 1; const q9 = freeNear(a.P[0][0], a.P[0][1], Y, a.inside); if (q9 && (q9[0] !== a.P[0][0] || q9[1] !== a.P[0][1])) { a.P = [[q9[0], q9[1]]]; a.x = q9[0]; a.z = q9[1]; } } /* round 81: the props of the scene exist now: who stands in one steps out */ x = a.P[0][0]; z = a.P[0][1]; v = 0; if (a.face) hd = Math.atan2(a.face[0] - x, a.face[1] - z) + (a.firm ? 0 : Math.sin(a.ph * 9 + T * 0.25) * 0.35); }
      else { let dir = 1; if (a.back) { const c = ((s % (2 * a.len)) + 2 * a.len) % (2 * a.len); if (c > a.len) { s = 2 * a.len - c; dir = -1; } else s = c; } else if (a.loop) s = ((s % a.len) + a.len) % a.len; else if (s >= a.len) { if (a.hold) { s = a.len; v = 0; } else continue; } let pre = 0; if (s < 0) { if (s < -160) continue; pre = -s; s = 0; } // round 47: who has not reached the way yet walks towards it
        let m = 1; while (m < a.S.length - 1 && a.S[m] < s) m++; const p = a.P[m - 1], q = a.P[m], l = a.S[m] - a.S[m - 1] || 1, u = (s - a.S[m - 1]) / l, ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; let sd = (a.offs && a.offs[m - 1] != null ? (a.side < 0 ? -1 : 1) * a.offs[m - 1] : a.side) * dir; if (a.room) { const r0 = a.room[m - 1], r1 = a.S[m] - s < 3 ? a.room[m] : null; if (r0 || r1) { const rp = Math.min(r0 ? r0[0] : 9, r1 ? r1[0] : 9), rn = Math.min(r0 ? r0[1] : 9, r1 ? r1[1] : 9); sd = sd > 0 ? Math.min(sd, rp) : Math.max(sd, -rn); } a.sdc = a.sdc == null ? sd : a.sdc + (sd - a.sdc) * Math.min(1, dt * 3); sd = a.sdc; } /* round 92: kept inside the lane, closing in smoothly before a narrow stretch */ const cx9 = p[0] + (q[0] - p[0]) * u, cz9 = p[1] + (q[1] - p[1]) * u; x = cx9 + uz * sd; z = cz9 - ux * sd; if (sd && a.y < 0.5) { const sk9 = Array.isArray(a.inside) ? a.inside : null; if (inBuilding(x, z, Y, sk9, null, true)) { for (const f of [0.75, 0.5, 0.25, 0]) { const s2 = sd * f; if (f === 0 || !inBuilding(cx9 + uz * s2, cz9 - ux * s2, Y, sk9, null, true)) { x = cx9 + uz * s2; z = cz9 - ux * s2; a.sdc = s2; const r9 = a.room && a.room[m - 1]; if (r9) { const j9 = sd > 0 ? 0 : 1; r9[j9] = Math.min(r9[j9], Math.abs(s2)); } break; } } } } /* round 92: a place beside the way that is in a house moves in towards the middle, and the stretch remembers it for everybody */ if (pre) { x -= ux * pre; z -= uz * pre; if (inBuilding(x, z, Y)) continue; }
        if (v && a.y < 0.5) { const fin9 = a.into && s > a.len - 8, px = uz * dir, pz = -ux * dir, ah = a.k === BUS ? 5.2 : a.k === VAN ? 2.7 : a.k === CAR || a.k === CAROLD ? 2.1 : a.k === HCART || a.k === CARRIAGE ? 2.2 : a.horse || a.k === RIDER || a.k === CAMEL ? 1.3 : a.k > WMOD ? 0.9 : 0, ins9 = fin9 ? true : a.inside, bl = (X, Z) => blocked(X, Z, Y, ins9) || (ah && (blocked(X + ux * dir * ah, Z + uz * dir * ah, Y, ins9) || blocked(X - ux * dir * ah, Z - uz * dir * ah, Y, ins9))); /* round 91: going in at a door, the house is no obstacle, the things of the scene still are */ const cf = (X, Z) => !bl(X, Z); let d0 = a.dg || 0, ok = cf(x + px * d0, z + pz * d0); if (!ok) { const cand = [0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.2, -3.2, 4.2, -4.2, -d0].filter((k) => Math.abs(k) <= 4.2 && Math.abs(d0 + k) <= 6).map((k) => d0 + k).sort((p9, q9) => Math.abs(p9) - Math.abs(q9) || Math.abs(p9 - d0) - Math.abs(q9 - d0)); for (const o of cand) if (cf(x + px * o, z + pz * o) && (Math.abs(o - d0) < 1.6 || !blocked(x + px * (o + d0) / 2, z + pz * (o + d0) / 2, Y, ins9))) { d0 = o; ok = true; break; } } /* round 93: a step aside stays within 6 m of the way, leans back to it, never to the far side of a wall */ else if (d0) { const d = d0 * 0.97; if (cf(x + px * d, z + pz * d)) d0 = Math.abs(d) < 0.05 ? 0 : d; } if (ok) { a.dg = d0; x += px * d0; z += pz * d0; a.lx = x; a.lz = z; a.ht9 = 0; } else if (a.lx != null) { a.ht9 = (a.ht9 || 0) + dt; if (a.ht9 > 1.5 && !window.__noStand9 && !fin9 && !blocked(a.lx, a.lz, Y, Array.isArray(a.inside) ? a.inside : null)) { a.P = [[a.lx, a.lz]]; a.S = [0]; a.len = 0; a.face = [a.lx + ux * dir * 5, a.lz + uz * dir * 5]; a.hold = true; a.back = false; a.loop = false; a.into = false; a.nudged = 1; a.ht9 = 0; window.__fadeJ = (window.__fadeJ || 0) + 1; } x = a.lx; z = a.lz; v = 0; window.__holdN = (window.__holdN || 0) + 1; } /* round 93: who cannot get past a thing waits; after 1.5 s stops there and stands, looking on */ else { const f9 = freeNear(x, z, Y, ins9); if (f9) { x = f9[0]; z = f9[1]; a.lx = x; a.lz = z; v = 0; } else if (a.leave) { a.gone = 1; continue; } } } /* round 91: one who would start in a wall starts on the open ground next to it */ /* round 77: round a wall, never through it */ hd = v ? Math.atan2(ux * dir, uz * dir) : a.face ? Math.atan2(a.face[0] - x, a.face[1] - z) : a.hd; }
      a.tx9 = x; a.tz9 = z; a.dr9 = T; if (!a.ini) { a.x = x; a.z = z; a.hd = hd; a.ini = true; if (a.f > -1 && !seen(x, z)) a.f = 1; } else if (!a.stk && !a.jo && (x - a.x) ** 2 + (z - a.z) ** 2 > 144) { if (a.f > 0.05 && (seen(a.x, a.z) || seen(x, z))) { a.jo = 1; window.__jumpN = (window.__jumpN || 0) + 1; } else { a.x = x; a.z = z; } } /* round 93: a far jump in sight fades out first */ /* round 92: whose place jumps far does not fly there through the houses: fades in at the new place */ /* round 88: who starts out of sight is simply there */ if (a.jo) v = 0; else { const ox9 = a.x, oz9 = a.z, kf = 1 - Math.exp(-6 * dt); a.x += (x - a.x) * kf; a.z += (z - a.z) * kf; if (!a.stk && a.y < 0.5 && !(a.into && a.dist > a.len - 8) && (a.x - ox9) ** 2 + (a.z - oz9) ** 2 > 2.5e-5 && blocked(a.x, a.z, Y, a.inside) && !blocked(ox9, oz9, Y, a.inside)) { a.x = ox9; a.z = oz9; v = 0; window.__wallStop = (window.__wallStop || 0) + 1; a.ws9 = (a.ws9 || 0) + dt; if (a.ws9 > 1.5 && !window.__noStand9 && !a.leave && !a.into && !blocked(a.x, a.z, Y, Array.isArray(a.inside) ? a.inside : null)) { a.P = [[a.x, a.z]]; a.S = [0]; a.len = 0; a.lx = a.x; a.lz = a.z; a.face = [a.x + Math.sin(a.hd) * 5, a.z + Math.cos(a.hd) * 5]; a.hold = true; a.back = false; a.loop = false; a.into = false; a.nudged = 1; a.ws9 = 0; window.__fadeJ = (window.__fadeJ || 0) + 1; } } else a.ws9 = 0; } /* round 93: the drawn place never steps from open ground into a wall or a thing */ if (a.stk) { a.x = a.lx; a.z = a.lz; v = 0; } else if (a.y < 0.5 && ((frame + ((a.ph * 97) | 0)) & 3) === 0) { if (blocked(a.x, a.z, Y, a.inside) && !(a.into && a.dist > a.len - 8)) { if (!blocked(x, z, Y, a.inside)) { a.x = x; a.z = z; a.bt = 0; } else { a.bt = (a.bt || 0) + dt * 4; if (a.bt > 0.3) { const f9 = freeNear(a.x, a.z, Y, a.inside); if (f9) { a.x = a.lx = f9[0]; a.z = a.lz = f9[1]; a.stk = 1; } a.bt = 0; } } } else a.bt = 0; } /* round 91: never drawn in a wall; who is still in one after a second steps to the open ground next to it and stays there */ let dh = hd - a.hd; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); a.hd += dh * Math.min(1, 4 * dt); a.dist += v * dt; if (a.jo) { a.f -= dt * 2.5; if (a.f <= 0.02) { a.f = 0; a.x = a.tx9; a.z = a.tz9; a.jo = 0; } } else if (!a.leave) a.f = Math.min(1, a.f + dt * 1.2); S *= a.sc * a.size; let vis = Math.max(0, Math.min(1, a.f)); if (a.leave && camRef) { const p9 = new THREE.Vector3(a.x, 1, a.z).project(camRef); if (p9.z > 1 || Math.abs(p9.x) > 1.15 || Math.abs(p9.y) > 1.15) { a.gone = 1; } if (a.gone) continue; } /* round 86: nobody shrinks; who walks off is taken away only out of sight */ /* round 81: who walks out of the scene fades over the last steps, never vanishes at once */ if (a.k <= WMOD && !a.horse) { const inW = a.y < 0.5 && !(a.into && s > a.len - 8) && blocked(a.x, a.z, Y, a.inside), h0 = a.hv == null ? 1 : a.hv; a.hv = h0 + ((inW ? 0 : 1) - h0) * Math.min(1, dt * 7); vis *= a.hv; } /* round 84: whoever stands in a wall or a thing of the scene is not shown there */ if (a.into && s > a.len - 2.5) vis *= Math.max(0, (a.len - s) / 2.5); if (S <= 0.01 || vis <= 0.02) continue; const DZ9 = DZ(vis);
      const k = a.k, pc = k <= WMOD, dx = a.x - camX, dz = a.z - camZ, d2 = dx * dx + dz * dz + camY * camY * 0.25; let m0 = lod[k][0]; if (pc) { const pv = pvar[a.vr]; m0 = pv && pv.mesh; }
      if (pc && d2 < 22500) { // round 37: who stands still rests, sits, claps or works; who walks may carry something
        if (a.alive && v === 0 && T > a.turnT) { a.turnT = T + 3 + Math.random() * 6; const r = Math.random(); a.pose = r < 0.56 ? 'idle' : r < 0.9 ? 'talk' : 'point'; } /* round 52: nobody in a crowd stands still for long */ const pose = a.horse ? 'sit' : v === 0 ? a.pose || 'idle' : a.gait || (a.tool ? 'walk' : null), M9 = pose && poses.get(a.vr, pose); if (M9 && M9.mesh && M9.n < 150) { const put = (Q, up = 0, hc = null) => { const c = Q.n++, g = Q.mesh.geometry.attributes, G3 = g.aG.array, C3 = Q.mesh.instanceColor.array; if (Q.skin) { g.aSk.array[c * 2] = a.sk; g.aSk.array[c * 2 + 1] = a.hr; C3[c * 3] = hc ? hc.r : a.cr; C3[c * 3 + 1] = hc ? hc.g : a.cg; C3[c * 3 + 2] = hc ? hc.b : a.cb; } else C3[c * 3] = C3[c * 3 + 1] = C3[c * 3 + 2] = 1; writeM(Q.mesh.instanceMatrix.array, c, a.x, Math.max(0.14, groundHeight(a.x, a.z, Y)) + a.y + up * S, a.z, a.hd, S, a.wx); G3[c * 3] = a.ph; G3[c * 3 + 1] = 6.2832 / Q.dur * (v === 0 ? (pose === 'work' ? 0.62 : pose === 'clap' ? 0.9 : 1) * (0.85 + a.sk * 0.3) : v / (pose === 'run' ? 3.4 : 1.35)); G3[c * 3 + 2] = DZ9; }; const up = a.horse ? 0.93 + (v ? Math.abs(Math.sin(uT.value * 3.4 + a.ph)) * 0.03 : 0) : 0; if (a.horse && steedN < 320) { const c = steedN++, G3 = steed.geometry.attributes.aG.array; writeM(steed.instanceMatrix.array, c, a.x, Math.max(0.14, groundHeight(a.x, a.z, Y)) + a.y, a.z, a.hd, S, 1); G3[c * 3] = a.ph; G3[c * 3 + 1] = v ? Math.min(9, 2.1 + v * 1.15) : 0; G3[c * 3 + 2] = DZ9; } put(M9, up); if (a.tool) for (const tl of a.tool) { const T9 = poses.get(a.vr, pose, tl); if (T9 && T9.mesh && T9.n < 150) put(T9, up); } continue; } }
      if (a.horse) { const M = lod[RIDER][1], c = cnt[RIDER][1]++; if (c < M.instanceMatrix.count) { const g = M.geometry.attributes.aG.array, col = M.instanceColor.array; writeM(M.instanceMatrix.array, c, a.x, Math.max(0.14, groundHeight(a.x, a.z, Y)) + a.y, a.z, a.hd, S, 1); col[c * 3] = a.cr; col[c * 3 + 1] = a.cg; col[c * 3 + 2] = a.cb; g[c * 3] = a.ph; g[c * 3 + 1] = v ? Math.min(9, 2.1 + v * 1.15) : 0; g[c * 3 + 2] = DZ9; } continue; }
      const l0 = d2 < 6400 && m0 && (pc ? pvCnt[a.vr] : cnt[k][0]) < CAP0 ? 0 : 1, M = l0 === 0 ? m0 : lod[k][1], c = l0 === 0 ? (pc ? pvCnt[a.vr]++ : cnt[k][0]++) : cnt[k][1]++; if (c >= M.instanceMatrix.count) continue;
      if (l0 === 0 && pc) { const sa = m0.geometry.attributes.aSk.array; sa[c * 2] = a.sk; sa[c * 2 + 1] = a.hr; }
      const rate0 = GAITRATE[k] ? (6.2832 / (animInfo[k] || 1)) / REFSPD[k] : 0, bs = l0 === 0 ? (BOOST[k] || 1) : 1, bob = pc && l0 === 1 ? Math.abs(Math.sin(uT.value * rate0 * v * 0.5 + a.ph)) * 0.03 : 0, g = M.geometry.attributes.aG.array, col = M.instanceColor.array;
      writeM(M.instanceMatrix.array, c, a.x, Math.max(0.14, groundHeight(a.x, a.z, Y)) + bob + a.y, a.z, a.hd, S, pc ? a.wx : 1); col[c * 3] = a.cr * bs; col[c * 3 + 1] = a.cg * bs; col[c * 3 + 2] = a.cb * bs;
      const rt = pc && l0 === 0 ? 6.2832 / pvar[a.vr].dur / REFSPD[k] : rate0; g[c * 3] = a.ph; g[c * 3 + 1] = rt ? rt * v : (GAITRATE[k] || 0) * v / ((SPEED[k][0] + SPEED[k][1]) / 2); g[c * 3 + 2] = (a.dist / (WHEELR[k] || 1)) % 6.2832 + DZ9;
    }
  }
  const RC = new Map(), RW = new Map(); function detour(A, B, Y) { /* round 90: where no street leads round a house, a way round it on a fine grid (world x, z), then straightened */
    const cs = 1.5, pad = 24, x0 = Math.min(A[0], B[0]) - pad, z0 = Math.min(A[1], B[1]) - pad, W = Math.ceil((Math.abs(A[0] - B[0]) + 2 * pad) / cs) + 1, H = Math.ceil((Math.abs(A[1] - B[1]) + 2 * pad) / cs) + 1; if (W * H > 16000) return null;
    const ix = (i, j) => j * W + i, blk = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) blk[ix(i, j)] = inBuilding(x0 + i * cs, z0 + j * cs, Y, null, null, true) ? 1 : 0;
    const si = Math.round((A[0] - x0) / cs), sj = Math.round((A[1] - z0) / cs), ti = Math.round((B[0] - x0) / cs), tj = Math.round((B[1] - z0) / cs), S0 = ix(si, sj), T0 = ix(ti, tj); blk[S0] = 0; blk[T0] = 0;
    const prev = new Int32Array(W * H).fill(-1), q = new Int32Array(W * H); let h = 0, t = 0; q[t++] = S0; prev[S0] = S0; const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    while (h < t) { const c = q[h++]; if (c === T0) break; const ci = c % W, cj = (c / W) | 0; for (const [di, dj] of N8) { const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue; const nc = ix(ni, nj); if (prev[nc] >= 0 || blk[nc]) continue; if (di && dj && (blk[ix(ci + di, cj)] || blk[ix(ci, cj + dj)])) continue; prev[nc] = c; q[t++] = nc; } }
    if (prev[T0] < 0) return null; const pts = []; for (let c = T0; ; c = prev[c]) { pts.push([x0 + (c % W) * cs, z0 + ((c / W) | 0) * cs]); if (c === S0) break; } pts.reverse(); pts[0] = A; pts[pts.length - 1] = B;
    const clear = (U, V) => { const l = Math.hypot(V[0] - U[0], V[1] - U[1]); for (let u = 0.5; u < l - 0.5; u += 0.7) if (inBuilding(U[0] + (V[0] - U[0]) * u / l, U[1] + (V[1] - U[1]) * u / l, Y, null, null, true)) return false; return true; };
    const out = [pts[0]]; let k = 0; while (k < pts.length - 1) { let m = pts.length - 1; while (m > k + 1 && !clear(pts[k], pts[m])) m--; out.push(pts[m]); k = m; } let L = 0; for (let i = 1; i < out.length; i++) L += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); return L < 3 * Math.hypot(B[0] - A[0], B[1] - A[1]) + 60 ? out : null; }
  function route(x0, n0, x1, n1, Y) { const r = route0(x0, n0, x1, n1, Y, true); return r || route0(x0, n0, x1, n1, Y, false); } /* round 90: first without the lanes that run through houses */
  function route0(x0, n0, x1, n1, Y, clean) { // the way along the streets of that year; [[x, n], ...] or null
    const near = (x, z) => { let b = -1, bd = 1e9; nodes.forEach((q, i) => { if (!q.adj.some((e) => E[e].f <= Y && E[e].t > Y)) return; const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }, a = near(x0, -n0), b = near(x1, -n1); if (a < 0 || b < 0) return null;
    const D = new Map([[a, 0]]), prev = new Map(), open = new Set([a]), done = new Set(); let guard = 0;
    while (open.size && guard++ < 6000) { let u = -1, bd = 1e9; for (const q of open) { const h = D.get(q) + Math.hypot(nodes[q].x - nodes[b].x, nodes[q].z - nodes[b].z); if (h < bd) { bd = h; u = q; } } if (u === b) break; open.delete(u); done.add(u);
      for (const ei of nodes[u].adj) { const e = E[ei]; if (e.f > Y || e.t <= Y || (e.buf && Y >= e.bufF && !e.use && !e.xing) || (clean && walled(e, Y))) continue; const w = e.a === u ? e.b : e.a; if (done.has(w)) continue; const d = D.get(u) + e.len; if (d < (D.has(w) ? D.get(w) : 1e9)) { D.set(w, d); prev.set(w, u); open.add(w); } } }
    if (!D.has(b)) return null; const R = []; for (let q = b; q != null; q = prev.get(q)) { R.push([nodes[q].x, -nodes[q].z]); if (q === a) break; } return R.reverse();
  }
  function clearEntry(a, nx) { // do not drive into a junction onto a vehicle that has barely entered the next edge in the same lane
    for (const o of E[nx.e].nv) if (o !== a && o.dir === nx.dir && o.s < (LEN[a.k] + LEN[o.k]) / 2 + 2.5) return false;
    return true;
  }
  return {
    update, stageDump: () => (stage ? stage.L.map((a) => [Math.round(a.x), Math.round(-a.z), +(a.f || 0).toFixed(2), a.k, a.pose || '', +(a.y || 0).toFixed(1)]) : null), who: (tag) => { if (!stage || !tag) return null; const a = stage.L.find((q) => q && q.tag === tag && q.f > 0.2); return a ? [a.x, (groundHeight(a.x, a.z, Yc) || 0) + (a.y || 0), a.z] : null; }, /* film edition: a label can follow the figure it names */ year: (Y) => { if (typeof Y !== 'number' || Math.abs(Y - Yc) < 0.2) return; Yc = Y; busEra(Y); kw = eraWeights(Y); popF = popFactor(Y); vehEra = kw[CAR] + kw[CAROLD] + kw[HCART] + kw[CARRIAGE] + kw[BUS] + kw[VAN] + kw[MOTO] > 0.2; }, /* film edition: a memory opened by a jump (a click on its card, Previous or Next in the film) dresses its people for its own year; before, they came in the clothes of the year the visitor came from (shorts at the joust of 1340) */ stage: setStage, route,
    // round 60: what can be heard round a place: people, horses, cars, beasts, cheering, work
    heard(x, z) { const h = { people: 0, riders: 0, run: 0, cars: 0, beasts: 0, cheer: 0, clap: 0, work: 0 }; if (stage) for (const a of stage.L) { if (!a.ini || a.f < 0.3) continue; const d = (a.x - x) ** 2 + (a.z - z) ** 2; if (d > 8100) continue; if (a.horse || a.k === RIDER) h.riders++; else if (a.k <= WMOD) h.people++; else if (a.k === DONKEY || a.k === CAMEL) h.beasts++; else if (VEHICLE.has(a.k)) h.cars++; if (a.gait === 'run') h.run++; if (a.pose === 'cheer') h.cheer++; else if (a.pose === 'clap') h.clap++; else if (a.pose === 'work' || a.pose === 'strike') h.work++; }
      for (let k = 0; k < NK; k++) for (const a of lists[k]) { if (!a.ini || a.hide || (a.px - x) ** 2 + (a.pz - z) ** 2 > 4900) continue; if (k <= WMOD) h.people += 0.6; else if (k === DONKEY || k === CAMEL) h.beasts++; else if (k === RIDER || k === CARRIAGE) h.riders += 0.5; else if (k !== BIKE) h.cars++; } return h; }, free: (x, n, Y) => !inBuilding(x, -n, Y) && !nearWall(x, -n, Y, 5),
    setEnabled(b) { enabled = !!b; group.visible = enabled; },
    stats() {
      const by = {}; for (let k = 0; k < NK; k++) if (lists[k].length) by[NAMES[k]] = lists[k].length;
      let tr = 0, d = [0, 0, 0]; if (lastCnt) for (let k = 0; k < NK; k++) for (let l = 0; l < 3; l++) { tr += lastCnt[k][l] * tris[l][k]; d[l] += lastCnt[k][l]; } tr += lastPv;
      return { enabled, agents: total, max: MAXN, byKind: by, lodCounts: d, trianglesDrawn: Math.round(tr), cpuMs: +cpuMs.toFixed(2), edges: E.length, nodes: nodes.length, cameras: cams.length, hour: localHour(), year: Yc, birds: NBIRD, modelsLoaded, modelsFailed };
    },
    _debug: {
      band: bufPoly, inZone: (x, z) => zoneF(x, z) > 0, zoneEdges: () => E.filter((e) => e.buf).length,
      agents() { const o = []; for (let k = 0; k < NK; k++) for (const a of lists[k]) if (a.ini && !a.hide && !a.wait && !a.dying && a.f > 0.5 && a.s >= 0) o.push({ id: a.id, k, x: a.px, z: a.pz, v: a.v, e: a.e, dir: a.dir, s: a.s, lat: a.lat, hd: a.hd }); return o; },
      stage: () => stage && { t: stage.t, n: stage.L.length, first: stage.L.slice(0, 4).map((a) => [a.k, a.vr, a.ini, a.f, a.x, a.z, a.P.slice(0, 3), a.len]) },
      edge: (i) => E[i], kindName: (k) => NAMES[k],
    },
  };
}
