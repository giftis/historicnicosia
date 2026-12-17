// oldways.js (round 47): the ways of the town before 1567, put in order.
// 1. While the medieval wall and the citadel stand (1375 to 1567) no street runs through them or through their ditches: such a piece ends in 1375 and comes back in 1567.
//    Instead real ways lead through the gates of the wall and over the drawbridges of the citadel; people use them like any street.
// 2. No way ends in mid-river: what does not reach the other bank begins when the old bed is filled (1883).
// 3. Bridges over the river are joined from their pieces and reach from bank to bank: some of stone, some of wood (Martoni, 1394). Their places follow today's streets and are assumed.
import * as THREE from 'three';

const dense = (p, st = 3) => { const o = [[p[0], p[1]]]; for (let i = 2; i + 1 < p.length; i += 2) { const a = [p[i - 2], p[i - 1]], b = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / st)); for (let k = 1; k <= n; k++) o.push(k === n ? b : [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
// points that lie on a straight line are dropped again
const thin = (p) => { const Q = []; for (let i = 0; i + 1 < p.length; i += 2) Q.push([p[i], p[i + 1]]); const keep = new Uint8Array(Q.length); keep[0] = keep[Q.length - 1] = 1; const st = [[0, Q.length - 1]]; while (st.length) { const [a, b] = st.pop(), dx = Q[b][0] - Q[a][0], dy = Q[b][1] - Q[a][1], L = Math.hypot(dx, dy); let m = -1, md = 0.25; for (let i = a + 1; i < b; i++) { const d = L < 0.01 ? Math.hypot(Q[i][0] - Q[a][0], Q[i][1] - Q[a][1]) : Math.abs((Q[i][0] - Q[a][0]) * dy - (Q[i][1] - Q[a][1]) * dx) / L; if (d > md) { md = d; m = i; } } if (m > 0) { keep[m] = 1; st.push([a, m], [m, b]); } } return Q.filter((_, i) => keep[i]).flat(); };
const inPoly = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

export function orderOldWays(roads, world, MED) {
  const info = { shut: 0, gates: 0, river: 0 }; if (!MED) return { roads, info };
  const F = MED.from || 1375, T = MED.to || 1567, cit = MED.citadel, mw = cit.moat_towards_town_m + 4;
  const closed = (x, y) => { if (Math.abs(x) > 1250 || Math.abs(y) > 1300) return false; if (world.inCit(x, y)) return true; const sd = world.medSd(x, y); if (sd > -3 && sd < 31) return true; if (sd < 0) { const q = world.citIdx.nearest(x, y, 50); if (q && q.d < mw) return true; } return false; };
  let out = [];
  for (const rd of roads) {
    if (rd.f >= T) { out.push(rd); continue; }
    const Q = dense(rd.p), n = Q.length - 1, c = []; for (let i = 0; i < n; i++) c.push(closed((Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2));
    if (!c.some(Boolean)) { out.push(rd); continue; }
    for (let a = 0, i = 1; i <= n; i++) if (i === n || c[i] !== c[a]) { const p = thin(Q.slice(a, i + 1).flat()); if (!c[a]) out.push(Object.assign({}, rd, { p })); else { info.shut += (i - a) * 3; if (rd.f < F) out.push(Object.assign({}, rd, { p, t: F })); out.push(Object.assign({}, rd, { p, f: T })); } a = i; }
  }
  // the palace by the river (from about 1211): no street through its court; its gate has a way to the town
  { const inPal = (x, y) => x > -934 && x < -854 && y > -156 && y < -72, o2 = []; for (const rd of out) { if (rd.f >= T) { o2.push(rd); continue; } const Q = dense(rd.p), n = Q.length - 1, c = []; for (let i = 0; i < n; i++) c.push(inPal((Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2)); if (!c.some(Boolean)) { o2.push(rd); continue; } for (let a = 0, i = 1; i <= n; i++) if (i === n || c[i] !== c[a]) { const p = thin(Q.slice(a, i + 1).flat()); if (!c[a]) o2.push(Object.assign({}, rd, { p })); else if (rd.f < 1211) o2.push(Object.assign({}, rd, { p, t: Math.min(rd.t || 9999, 1211) })); a = i; } } out = o2; }
  // ---- the ways through the gates
  const near = (x, y, ok, R) => { let b = null, bd = R; for (const r of out) { if (r.f >= F || r.t || r.c === 'foot') continue; for (let i = 0; i + 1 < r.p.length; i += 2) { const d = Math.hypot(r.p[i] - x, r.p[i + 1] - y); if (d < bd && ok(r.p[i], r.p[i + 1])) { bd = d; b = [r.p[i], r.p[i + 1]]; } } } return b; };
  const way = (P, o) => { const p = []; P.forEach((q, i) => { if (i) { const a = P[i - 1], l = Math.hypot(q[0] - a[0], q[1] - a[1]), n = Math.max(1, Math.ceil(l / 14)); for (let k = 1; k < n; k++) { const b = Math.sin(k / n * Math.PI) * Math.min(4, l * 0.04); p.push(a[0] + (q[0] - a[0]) * k / n - (q[1] - a[1]) / l * b, a[1] + (q[1] - a[1]) * k / n + (q[0] - a[0]) / l * b); } } p.push(q[0], q[1]); }); out.push(Object.assign({ c: 'major', w: 3.8, f: F, t: T, p }, o)); };
  const ring = MED.wall, add = [];
  for (const g of MED.gates || []) {
    const a = (g.angle || 0) * Math.PI / 180, nx = Math.cos(a), ny = Math.sin(a), at = (v) => [g.x + nx * v, g.y + ny * v], vOf = (x, y) => (x - g.x) * nx + (y - g.y) * ny;
    const s0 = at(-34), free = (x, y) => { const l = Math.hypot(x - s0[0], y - s0[1]), m = Math.ceil(l / 5); for (let k = 0; k <= m; k++) if (closed(s0[0] + (x - s0[0]) * k / (m || 1), s0[1] + (y - s0[1]) * k / (m || 1))) return false; return true; }; // not through the citadel
    const inn = near(g.x, g.y, (x, y) => vOf(x, y) < -15 && inPoly(x, y, ring) && free(x, y), 600), ex = near(...at(60), (x, y) => { const v = vOf(x, y), u = Math.abs((y - g.y) * nx - (x - g.x) * ny); return v > 36 && u < v * 1.3 && !inPoly(x, y, ring); }, 330);
    add.push([[at(0), at(-12), s0].concat(inn ? [inn] : []), {}], [[at(0), at(14), at(34)].concat(ex ? [ex] : [at(130), at(260), at(410)]), {}]); info.gates++;
  }
  (cit.gates || []).forEach((g, i) => {
    const a = (g.angle || 0) * Math.PI / 180, nx = Math.cos(a), ny = Math.sin(a), at = (v) => [g.x + nx * v, g.y + ny * v], ln = cit.moat_towards_town_m + 5, o = at(ln), ex = near(o[0], o[1], (x, y) => (x - g.x) * nx + (y - g.y) * ny > ln + 2 && inPoly(x, y, ring), 260);
    add.push([[at(-6), at(5)], {}], [[at(5), at(ln)], { hid: 1 }], [[o].concat(ex ? [ex] : [at(ln + 60)]), {}]); // the deck of the drawbridge lies over the moat: no earth on it
    if (i === 0) add.push([[at(-6), at(-28), [g.x - 30, g.y - 46], [g.x - 33, g.y - 78]], {}], [[at(-28), [g.x - 32, g.y + 26], [g.x - 72, g.y + 44]], {}]); else add.push([[at(-6), at(-26), [g.x - 34, g.y + 12]], {}]); info.gates++;
  });
  { const e = near(-846, -140, (x, y) => x > -840, 260); way([[-893, -114], [-886, -134], [-866, -140], [-846, -140]].concat(e ? [e] : [[-790, -140]]), { f: 1211, t: F }); }
  for (const [P, o] of add) way(P, o);
  // ---- no way ends in mid-river
  const cut = [];
  for (let pass = 0; pass < 6; pass++) {
    const V = []; out.forEach((r, i) => { if (r.f >= T) return; for (let k = 0; k + 1 < r.p.length; k += 2) if (world.inOldBed(r.p[k], r.p[k + 1], 3)) V.push([r.p[k], r.p[k + 1], i]); }); let n = 0;
    out.forEach((r, i) => { if (r.f >= T || r.done) return; for (const rev of [false, true]) { let Q = dense(r.p, 1.5); if (rev) Q.reverse(); const e = Q[0]; if (!world.inOldBed(e[0], e[1], -2) || V.some((v) => v[2] !== i && Math.hypot(v[0] - e[0], v[1] - e[1]) < 4.5)) continue;
      let k = 0; while (k < Q.length && world.inOldBed(Q[k][0], Q[k][1], 0.5)) k++; const tail = Q.slice(0, k + 1); if (tail.length > 1) cut.push(Object.assign({}, r, { f: 1883, t: undefined, p: thin(tail.flat()) })); n++; info.river += k * 1.5;
      if (Q.length - k < 4) { r.done = true; return; } Q = Q.slice(k); if (rev) Q.reverse(); r = out[i] = Object.assign({}, r, { p: thin(Q.flat()) }); } });
    out = out.filter((r) => !r.done); if (!n) break;
  }
  return { roads: out.concat(cut), info };
}

// points of old ways in and beside the bed: the river walls stay open there
export function crossings(roads, world) { const G = new Map(), K = (x, y) => Math.floor(x / 8) * 8192 + Math.floor(y / 8); for (const r of roads) if (r.f < 1567) for (const q of dense(r.p, 2)) if (world.inOldBed(q[0], q[1], 4)) { const k = K(q[0], q[1]); (G.get(k) || G.set(k, []).get(k)).push([q[0], q[1], Math.min(r.w || 4.5, 4.5) / 2 + 1.5]); }
  return (x, y) => { for (const i of [-8, 0, 8]) for (const j of [-8, 0, 8]) for (const q of G.get(K(x + i, y + j)) || []) if (Math.hypot(q[0] - x, q[1] - y) < q[2]) return true; return false; }; }

// spans over the river: { a, b, w, f, t, fl }; pieces of one bridge are joined, both ends go on to the bank
export function joinSpans(L, world) {
  L = L.map((s) => Object.assign({}, s)); const dir = (s) => Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]), D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  for (let go = true; go;) { go = false; for (let i = 0; i < L.length && !go; i++) for (let j = i + 1; j < L.length && !go; j++) { const s = L[i], q = L[j]; if (Math.min(s.t, q.t) <= Math.max(s.f, q.f)) continue;
    for (const [p, r, x, y] of [[s.b, q.a, s.a, q.b], [s.b, q.b, s.a, q.a], [s.a, q.a, s.b, q.b], [s.a, q.b, s.b, q.a]]) { if (D(p, r) > 7.5) continue; const n = { a: x, b: y, w: Math.max(s.w, q.w), f: Math.max(s.f, q.f), t: Math.min(s.t, q.t), fl: Math.min(s.fl, q.fl) }; if (D(x, y) > 2 && D(x, y) < Math.max(D(s.a, s.b), D(q.a, q.b)) * 0.8) continue; const big = D(s.a, s.b) > D(q.a, q.b) ? s : q; let da = Math.abs(dir(n) - dir(big)) % Math.PI; da = Math.min(da, Math.PI - da); if (D(big.a, big.b) > 4 && da > 0.75) continue; L[i] = n; L.splice(j, 1); go = true; break; } } }
  const o = world.res(); for (const s of L) { const l = D(s.a, s.b) || 1, u = [(s.b[0] - s.a[0]) / l, (s.b[1] - s.a[1]) / l], st = s.f < 1567 ? 0 : 1, out = (p, k) => { for (let d = 0; d <= 12; d += 0.75) { const x = p[0] + u[0] * k * d, y = p[1] + u[1] * k * d; world.sample(x, y, st, o); if (o.h > -0.3) return [x + u[0] * k * 1.2, y + u[1] * k * 1.2]; } return null; }; const a = out(s.a, -1), b = out(s.b, 1); s.ok = !!(a && b); if (a) s.a = a; if (b) s.b = b; }
  return L.filter((s) => s.ok && D(s.a, s.b) > 3);
}

const C = (h) => new THREE.Color(h);
// a bridge over the old river: level deck (people walk on it), one or two arches of stone, or timber on posts
export function riverBridge(bd, wood, s, kind) {
  const { a, b, f, t } = s, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), tx = dx / L, ty = dy / L, nx = -ty, ny = tx, hw = Math.min(s.w, 5) / 2 + 0.5, floor = s.fl - 0.4;
  const P = (q, u, y) => [a[0] + tx * q + nx * u, y, -(a[1] + ty * q + ny * u)], D = (ds, du, y) => [tx * ds + nx * du, y, -(ty * ds + ny * du)];
  if (kind === 'wood') {
    const c = C('#8a6b4c'), c2 = C('#75593e'), q = (p, h, k) => wood.face(p, h, null, k, f, t), n = Math.max(6, Math.round(L / 0.55));
    for (let i = 0; i < n; i++) { const s0 = L * i / n, s1 = L * (i + 0.93) / n, k = c.clone().multiplyScalar(0.86 + 0.28 * ((i * 37) % 10) / 10); q([P(s0, -hw, 0.13), P(s1, -hw, 0.13), P(s1, hw, 0.13), P(s0, hw, 0.13)], [0, 1, 0], k); }
    const beam = (s0, s1, u, y0, y1, r) => { for (const g of [-1, 1]) q([P(s0, u + g * r, y0), P(s1, u + g * r, y0), P(s1, u + g * r, y1), P(s0, u + g * r, y1)], D(0, g, 0), c2); q([P(s0, u - r, y1), P(s1, u - r, y1), P(s1, u + r, y1), P(s0, u + r, y1)], [0, 1, 0], c2); for (const [e, g] of [[s0, -1], [s1, 1]]) q([P(e, u - r, y0), P(e, u + r, y0), P(e, u + r, y1), P(e, u - r, y1)], D(g, 0, 0), c2); };
    for (const g of [-1, 1]) { beam(0, L, g * (hw - 0.25), -0.28, 0.08, 0.13); beam(0.2, L - 0.2, g * (hw - 0.1), 0.92, 1.02, 0.06); const m = Math.max(2, Math.round(L / 2.4)); for (let i = 0; i <= m; i++) { const e = 0.2 + (L - 0.4) * i / m, deep = i % 2 === 1 || m < 3 ? i > 0 && i < m : false; beam(e - 0.08, e + 0.08, g * (hw - 0.1), deep ? floor : -0.2, 1.02, 0.08); } }
    return;
  }
  const c = C('#d3c5a3'), c2 = C('#b9a987'), q = (p, h, k) => bd.face(p, h, null, k, f, t), arches = L > 15 ? 2 : 1, pier = 1.5, edge = Math.min(2.2, L * 0.14), w1 = (L - edge * 2 - pier * (arches - 1)) / arches, N = 10, spring = Math.max(floor + 0.3, -1.7);
  const under = (e) => { for (let i = 0; i < arches; i++) { const c0 = edge + i * (w1 + pier) + w1 / 2, d = (e - c0) / (w1 / 2); if (Math.abs(d) < 1) return spring + (-0.38 - spring) * Math.sqrt(1 - d * d); } return floor; };
  const S = [0]; for (let i = 0; i < arches; i++) { const s0 = edge + i * (w1 + pier); S.push(s0 - 1e-3); for (let k = 0; k <= N; k++) S.push(s0 + w1 * (0.5 - 0.5 * Math.cos(Math.PI * k / N)) * 0.999 + 5e-4); S.push(s0 + w1 + 1e-3); } S.push(L);
  for (let i = 0; i < S.length - 1; i++) { const s0 = S[i], s1 = S[i + 1], y0 = under(s0), y1 = under(s1); for (const g of [-1, 1]) q([P(s0, g * hw, y0), P(s1, g * hw, y1), P(s1, g * hw, 0.85), P(s0, g * hw, 0.85)], D(0, g, 0), c); q([P(s0, -hw, y0), P(s0, hw, y0), P(s1, hw, y1), P(s1, -hw, y1)], D((y0 - y1) * 2, 0, -1), c2); }
  q([P(0, -hw, 0.12), P(L, -hw, 0.12), P(L, hw, 0.12), P(0, hw, 0.12)], [0, 1, 0], C('#cbbb96'));
  for (const g of [-1, 1]) { q([P(0, g * (hw - 0.38), 0.12), P(L, g * (hw - 0.38), 0.12), P(L, g * (hw - 0.38), 0.85), P(0, g * (hw - 0.38), 0.85)], D(0, -g, 0), c); q([P(0, g * (hw - 0.42), 0.85), P(L, g * (hw - 0.42), 0.85), P(L, g * (hw + 0.05), 0.85), P(0, g * (hw + 0.05), 0.85)], [0, 1, 0], C('#dccfae')); for (const [e, k] of [[0, -1], [L, 1]]) q([P(e, g * (hw - 0.38), 0.1), P(e, g * hw, 0.1), P(e, g * hw, 0.85), P(e, g * (hw - 0.38), 0.85)], D(k, 0, 0), c); }
}
