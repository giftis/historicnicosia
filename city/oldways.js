// oldways.js (round 47): the ways of the town before 1567, put in order.
// 1. While the medieval wall and the citadel stand (1375 to 1567) no street runs through them or through their ditches: such a piece ends in 1375 and comes back in 1567.
//    Instead real ways lead through the gates of the wall and over the drawbridges of the citadel; people use them like any street.
// 2. No way ends in mid-river: what does not reach the other bank begins when the old bed is filled (1883).
// 3. Bridges over the river are joined from their pieces and reach from bank to bank: some of stone, some of wood (Martoni, 1394). Their places follow today's streets and are assumed.
import * as THREE from 'three';

const dense = (p, st = 3) => { const o = [[p[0], p[1]]]; for (let i = 2; i + 1 < p.length; i += 2) { const a = [p[i - 2], p[i - 1]], b = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / st)); for (let k = 1; k <= n; k++) o.push(k === n ? b : [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
// points that lie on a straight line are dropped again
const thin = (p) => { const Q = []; for (let i = 0; i + 1 < p.length; i += 2) Q.push([p[i], p[i + 1]]); const keep = new Uint8Array(Q.length); keep[0] = keep[Q.length - 1] = 1; const st = [[0, Q.length - 1]]; while (st.length) { const [a, b] = st.pop(), dx = Q[b][0] - Q[a][0], dy = Q[b][1] - Q[a][1], L = Math.hypot(dx, dy); let m = -1, md = 0.25; for (let i = a + 1; i < b; i++) { const d = L < 0.01 ? Math.hypot(Q[i][0] - Q[a][0], Q[i][1] - Q[a][1]) : Math.abs((Q[i][0] - Q[a][0]) * dy - (Q[i][1] - Q[a][1]) * dx) / L; if (d > md) { md = d; m = i; } } if (m > 0) { keep[m] = 1; st.push([a, m], [m, b]); } } return Q.filter((_, i) => keep[i]).flat(); };

// a bend from P (leaving in direction t0) to Q (arriving in direction t1), a point every 4 m
const bend = (P, t0, Q, t1, off = 0) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]), h = l * 0.5, nx = -(Q[1] - P[1]) / (l || 1) * off, ny = (Q[0] - P[0]) / (l || 1) * off, A = [P[0] + t0[0] * h + nx, P[1] + t0[1] * h + ny], B = [Q[0] - t1[0] * h + nx, Q[1] - t1[1] * h + ny], n = Math.max(8, Math.ceil(l / 2.5)), o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([0, 1].map((k) => u * u * u * P[k] + 3 * u * u * t * A[k] + 3 * u * t * t * B[k] + t * t * t * Q[k])); } return o; };
const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

export function orderOldWays(roads, world, MED, house = () => false) {
  const info = { shut: 0, gates: 0, river: 0, stubs: 0 }; if (!MED) return { roads, info };
  const F = MED.from || 1375, T = MED.to || 1567, K0 = 1211, cit = MED.citadel, mw = cit.moat_towards_town_m + 4, ring = MED.wall;
  const inPal = (x, y) => x > -934 && x < -854 && y > -156 && y < -72;
  const closed = (x, y) => { if (Math.abs(x) > 1250 || Math.abs(y) > 1300) return false; if (world.inCit(x, y)) return true; const sd = world.medSd(x, y); if (sd > -3 && sd < 31) return true; if (sd < 0) { const q = world.citIdx.nearest(x, y, 50); if (q && q.d < mw) return true; } return false; };
  // ---- 1. cut: zone 2 = the court of the palace (from 1211), zone 1 = wall, ditch and citadel (1375 to 1567). ca, cb: the year from which this end hangs in the air
  let out = [];
  for (const rd of roads) {
    if (rd.f >= T) { out.push(rd); continue; }
    const Q = dense(rd.p), n = Q.length - 1, c = []; for (let i = 0; i < n; i++) { const x = (Q[i][0] + Q[i + 1][0]) / 2, y = (Q[i][1] + Q[i + 1][1]) / 2; c.push(inPal(x, y) ? 2 : closed(x, y) ? 1 : 0); }
    if (!c.some(Boolean)) { out.push(rd); continue; } const from = (z) => (z === 2 ? K0 : F);
    for (let s = 0, i = 1; i <= n; i++) if (i === n || c[i] !== c[s]) { const p = thin(Q.slice(s, i + 1).flat()); if (!c[s]) out.push(Object.assign({}, rd, { p, ca: s > 0 ? from(c[s - 1]) : 0, cb: i < n ? from(c[i]) : 0 })); else { info.shut += (i - s) * 3; const t = from(c[s]); if (rd.f < t) out.push(Object.assign({}, rd, { p, t, ca: c[s] === 1 && s > 0 && c[s - 1] === 2 ? K0 : 0, cb: c[s] === 1 && i < n && c[i] === 2 ? K0 : 0 })); out.push(Object.assign({}, rd, { p, f: T })); } s = i; }
  }
  // ---- 2. what hangs in the air goes back to the last crossing; near a gate it is led to the gate in a bend
  const active = (r, Y) => r.f <= Y && (r.t || 9999) > Y, CELL = 24, key = (x, y) => Math.floor(x / CELL) * 8192 + Math.floor(y / CELL);
  let idx = null; const index = () => { idx = new Map(); out.forEach((r, i) => { if (r.f >= T || r.gone) return; const Q = dense(r.p, 3); for (const q of Q) { const k = key(q[0], q[1]); (idx.get(k) || idx.set(k, []).get(k)).push([q[0], q[1], i]); } }); };
  const meets = (x, y, me, Y, R = 3.2) => { for (const i of [-CELL, 0, CELL]) for (const j of [-CELL, 0, CELL]) for (const q of idx.get(key(x + i, y + j)) || []) if (q[2] !== me && !out[q[2]].gone && active(out[q[2]], Y) && Math.hypot(q[0] - x, q[1] - y) < R) return true; return false; };
  const split = (i, end, k, Q, Y) => { // the last k points of road i (seen from the hanging end) leave the years Y to 1567; Q: its points from that end
    const r = out[i], tail = thin(Q.slice(0, k + 1).flat()), rest = Q.slice(k); if (rest.length < 2) r.gone = true; const R2 = end === 'a' ? rest : rest.slice().reverse();
    const base = Object.assign({}, r, { ca: 0, cb: 0 }); delete base.gone; if (r.f < Y) out.push(Object.assign({}, base, { p: tail, t: Math.min(r.t || 9999, Y), tail: 1 })); if (!r.t) out.push(Object.assign({}, base, { p: tail, f: T, tail: 1 })); info.stubs += k * 1.5;
    if (!r.gone) out[i] = Object.assign({}, r, { p: thin(R2.flat()), ['c' + end]: 0 }); };
  const from = (i, end) => { const Q = dense(out[i].p, 1.5); return end === 'a' ? Q : Q.reverse(); };
  // every track belongs to a net: pieces that hang together and are shorter than `least` metres in all are not there before 1567
  const nets = (Y, least, keep) => { index(); const up = out.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; out.forEach((r, i) => { if (r.gone || !active(r, Y)) return; for (const q of dense(r.p, 4)) { const cx = key(q[0], q[1]); for (const a of [-CELL, 0, CELL]) for (const b of [-CELL, 0, CELL]) for (const z of idx.get(key(q[0] + a, q[1] + b)) || []) if (z[2] !== i && !out[z[2]].gone && active(out[z[2]], Y) && Math.hypot(z[0] - q[0], z[1] - q[1]) < 3.6) { const x = root(i), y = root(z[2]); if (x !== y) up[x] = y; } void cx; } }); const L = new Map(); out.forEach((r, i) => { if (r.gone || !active(r, Y)) return; let l = 0; for (let k = 2; k < r.p.length; k += 2) l += Math.hypot(r.p[k] - r.p[k - 2], r.p[k + 1] - r.p[k - 1]); const g = root(i), o = L.get(g) || { l: 0, far: false, way: false }; o.l += l; o.far = o.far || Math.hypot(r.p[0], r.p[1]) > 1150; o.way = o.way || !!r.way; L.set(g, o); }); const n = out.length; for (let i = 0; i < n; i++) { const r = out[i]; if (r.gone || !active(r, Y) || r.f >= T) continue; const o = L.get(root(i)); if (o.l >= least || (keep && o.way)) continue; r.gone = true; info.stubs += o.l > 0 ? 1 : 0; if (r.f < Math.min(Y, 1192)) out.push(Object.assign({}, r, { gone: false, t: Math.min(r.t || 9999, 1192), ca: 0, cb: 0 })); if (!r.t) out.push(Object.assign({}, r, { gone: false, f: T, ca: 0, cb: 0, tail: 1 })); } out = out.filter((r) => !r.gone); };
  nets(1400, 700); nets(1300, 500);
  const ways = [], add = (P, o) => ways.push(Object.assign({ c: 'major', w: 3.8, f: F, t: T, way: 1, p: thin(P.flat()) }, o));
  const hits = (P) => P.reduce((s, q, i) => s + (i > 1 && (house(q[0], q[1]) || world.inOldBed(q[0], q[1], 1.5)) ? 1 : 0), 0), free = (P) => !hits(P);
  const lead = (o, n, Y, o2 = {}, blocked = closed) => { // from the gate point o, outward direction n, to the streets of the year Y
    index(); let best = null; out.forEach((r, i) => { if (r.gone || !active(r, Y) || r.tail) return; for (const e of ['a', 'b']) { if (r['c' + e] !== Y) continue; const q = e === 'a' ? [r.p[0], r.p[1]] : [r.p[r.p.length - 2], r.p[r.p.length - 1]], d = Math.hypot(q[0] - o[0], q[1] - o[1]), v = (q[0] - o[0]) * n[0] + (q[1] - o[1]) * n[1]; if (d < 110 && v > -30 && (!best || d < best.d)) best = { i, e, d }; } });
    let Q = null, dir = null, k = 0; if (best) { const P = from(best.i, best.e); for (k = 2; k < P.length - 3; k++) { const q = P[k], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy); if (d > 46 && (dx * n[0] + dy * n[1]) / d > 0.55) break; if (k > 8 && d > 24 && (dx * n[0] + dy * n[1]) / d > 0.3 && meets(q[0], q[1], best.i, Y)) break; } const q = P[k], q2 = P[Math.min(P.length - 1, k + 3)]; if (((q[0] - o[0]) * n[0] + (q[1] - o[1]) * n[1]) > 8) { Q = q; dir = unit(q2[0] - q[0], q2[1] - q[1]); split(best.i, best.e, k, P, Y); } }
    if (!Q) { let bd = 420; out.forEach((r) => { if (r.gone || !active(r, Y) || r.c === 'foot' || r.tail) return; const P = dense(r.p, 4); for (let j = 1; j < P.length - 1; j++) { const q = P[j], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy), v = (dx * n[0] + dy * n[1]) / (d || 1); if (d < 26 || d * (1.6 - 0.6 * v) > bd || v < 0.35) continue; let bad = false; for (let s = 0.12; s < 1; s += 0.08) if (blocked(o[0] + dx * s, o[1] + dy * s) || world.inOldBed(o[0] + dx * s, o[1] + dy * s, 2)) { bad = true; break; } if (bad) continue; bd = d * (1.6 - 0.6 * v); const u = unit(P[j + 1][0] - P[j - 1][0], P[j + 1][1] - P[j - 1][1]), sg = u[0] * dx + u[1] * dy >= 0 ? 1 : -1; Q = q; dir = [u[0] * sg, u[1] * sg]; } }); }
    if (!Q) { Q = [o[0] + n[0] * 380, o[1] + n[1] * 380]; dir = n; } let W = null, wh = 1e9; for (const off of [0, 10, -10, 20, -20, 34, -34, 50, -50, 70, -70]) { const B = bend(o, n, Q, dir, off), h = hits(B); if (h < wh) { wh = h; W = B; } if (!h) break; } add(W, o2); info.gates++; };
  // the palace gate (1211 to 1375)
  lead([-845, -140], [1, 0], K0, { f: K0, t: F }, () => false); add([[-906, -97], [-898, -118], [-884, -134], [-866, -140], [-845, -140]], { f: K0, t: F, hid: 1 });
  for (const g of MED.gates || []) { const a = (g.angle || 0) * Math.PI / 180, n = [Math.cos(a), Math.sin(a)], at = (v) => [g.x + n[0] * v, g.y + n[1] * v]; add([at(-8), at(0), at(12), at(33)], {}); lead(at(33), n, F); lead(at(-8), [-n[0], -n[1]], F); }
  (cit.gates || []).forEach((g, i) => { const a = (g.angle || 0) * Math.PI / 180, n = [Math.cos(a), Math.sin(a)], at = (v) => [g.x + n[0] * v, g.y + n[1] * v], ln = cit.moat_towards_town_m + 4; add([at(-6), at(5), at(ln)], { hid: 1 }); lead(at(ln), n, F);
    if (i === 0) { add([at(-6), at(-28), [g.x - 33, g.y - 40], [g.x - 60, g.y - 78], [g.x - 88, g.y - 92]], { hid: 1 }); add([at(-28), [g.x - 34, g.y + 22], [g.x - 80, g.y + 40], [g.x - 110, g.y + 42]], { hid: 1 }); } else add([at(-6), at(-26), [g.x - 34, g.y + 12]], { hid: 1 }); });
  // every other end that hangs in the air: back to the last crossing
  for (let pass = 0; pass < 3; pass++) { index(); const n = out.length; for (let i = 0; i < n; i++) for (const e of ['a', 'b']) { const r = out[i], Y = r.gone ? 0 : r['c' + e]; if (!Y || r.f >= T) continue; const P = from(i, e); let k = 2; while (k < P.length - 1 && !meets(P[k][0], P[k][1], i, Y)) k++; split(i, e, k, P, Y); } }
  out = out.filter((r) => !r.gone && r.p.length > 3).concat(ways);
  // ---- 3a. bridges: where old streets cross the river, at a right angle to it; the streets bend to the bridgehead from both sides
  info.bridges = [];
  { const runs = world.riverIdx[0].filter((r) => r.big), X = [], nearR = (x, y, R = 34) => { let b = null; for (const run of runs) { const q = run.idx.nearest(x, y, R); if (q && (!b || q.d < b.q.d)) b = { run, q }; } return b; };
    const note = (x, y, r) => { const h = nearR(x, y, 12); if (h) X.push({ run: h.run, s: h.q.s, x: h.q.fx, y: h.q.fy, f: r.f, big: r.c === 'major' ? 1 : 0 }); }, ends = [];
    out.forEach((r, i) => { if (r.f >= T) return; const Q = dense(r.p, 1.5); let prev = null; Q.forEach((q, k) => { const h = nearR(q[0], q[1], 16); const lat = h ? h.q.lat : null; if (prev != null && lat != null && prev * lat < 0 && Math.abs(prev) < 7 && Math.abs(lat) < 7) note(q[0], q[1], r); prev = lat; if ((k === 0 || k === Q.length - 1) && lat != null && Math.abs(lat) < 11) ends.push({ x: q[0], y: q[1], lat, r, i }); }); });
    for (let i = 0; i < ends.length; i++) for (let j = i + 1; j < ends.length; j++) if (ends[i].i !== ends[j].i && ends[i].lat * ends[j].lat <= 0 && Math.hypot(ends[i].x - ends[j].x, ends[i].y - ends[j].y) < 4.5) note((ends[i].x + ends[j].x) / 2, (ends[i].y + ends[j].y) / 2, ends[i].r.f > ends[j].r.f ? ends[i].r : ends[j].r);
    const G = []; X.sort((a, b) => b.big - a.big || a.f - b.f).forEach((c) => { if (!G.some((g) => Math.hypot(g.x - c.x, g.y - c.y) < 42)) G.push(c); });
    for (const c of G) { const a = nearR(c.x, c.y), R = a.run; let j = 1; while (j < R.pts.length - 1 && R.s[j] < c.s) j++; const p = R.pts[j - 1], q = R.pts[j], t = unit(q[0] - p[0], q[1] - p[1]), n = [-t[1], t[0]], hw = R.wBed(c.s) / 2 + 1.7, RR = hw + 27, head = (sg) => [c.x + n[0] * hw * sg, c.y + n[1] * hw * sg], hang = [], removed = [];
      const N = out.length; for (let i = 0; i < N; i++) { const r = out[i]; if (r.gone || r.f >= T) continue; const Q = dense(r.p, 1.5), inn = Q.map((z) => Math.hypot(z[0] - c.x, z[1] - c.y) < RR); if (!inn.some(Boolean) || !Q.some((z, k) => inn[k] && world.inOldBed(z[0], z[1], -1))) continue;
        r.gone = true; for (let s = 0, k = 1; k <= Q.length; k++) if (k === Q.length || inn[k] !== inn[s]) { const part = Q.slice(Math.max(0, inn[s] ? s - 1 : s), Math.min(Q.length, k + (inn[s] ? 1 : 0))); if (inn[s]) { if (part.length > 1) { removed.push(...part); out.push(Object.assign({}, r, { gone: false, p: thin(part.flat()), f: Math.max(r.f, 1883), t: undefined })); } } else if (part.length > 1) { out.push(Object.assign({}, r, { gone: false, p: thin(part.flat()) })); if (s > 0) hang.push({ q: part[0], d: unit(part[Math.min(2, part.length - 1)][0] - part[0][0], part[Math.min(2, part.length - 1)][1] - part[0][1]), r }); if (k < Q.length) { const L = part.length - 1; hang.push({ q: part[L], d: unit(part[Math.max(0, L - 2)][0] - part[L][0], part[Math.max(0, L - 2)][1] - part[L][1]), r }); } } s = k; } }
      for (let i = 0; i < N; i++) { const r = out[i]; if (r.gone || r.f >= T) continue; const m = r.p.length; for (const [x, y, x2, y2] of [[r.p[0], r.p[1], r.p[2], r.p[3]], [r.p[m - 2], r.p[m - 1], r.p[m - 4], r.p[m - 3]]]) if (Math.hypot(x - c.x, y - c.y) < RR && removed.some((z) => Math.hypot(z[0] - x, z[1] - y) < 3.2)) hang.push({ q: [x, y], d: unit(x2 - x, y2 - y), r }); }
      const side = (h) => ((h.q[0] - c.x) * n[0] + (h.q[1] - c.y) * n[1] > 0 ? 1 : -1), S = [1, -1].map((sg) => hang.filter((h) => side(h) === sg)); if (!S[0].length || !S[1].length) continue;
      const f0 = Math.max(Math.min(...S[0].map((h) => h.r.f)), Math.min(...S[1].map((h) => h.r.f)), c.f);
      [1, -1].forEach((sg, z) => { const H = head(sg), n2 = [n[0] * sg, n[1] * sg], foot = [H[0] + n2[0] * 2, H[1] + n2[1] * 2]; for (const h of S[z]) { let W = null; for (const off of [0, 5, -5, 10, -10]) { const B = [H].concat(bend(foot, n2, h.q, h.d, off)); if (free(B)) { W = B; break; } if (!W) W = B; } out.push({ c: h.r.c, w: Math.min(h.r.w || 4, 4), f: Math.max(h.r.f, f0), t: 1883, p: thin(W.flat()) }); } });
      out.push({ c: 'major', w: 3.6, f: f0, t: 1883, hid: 1, p: [...head(1), ...head(-1)] }); info.bridges.push({ a: head(1), b: head(-1), w: 3.7, f: f0, t: 1881, fl: -2.2 }); }
    out = out.filter((r) => !r.gone); }
  // ---- 3b. no way ends in mid-river
  const cut = [];
  for (let pass = 0; pass < 6; pass++) {
    const V = []; out.forEach((r, i) => { if (r.f >= T) return; for (let k = 0; k + 1 < r.p.length; k += 2) if (world.inOldBed(r.p[k], r.p[k + 1], 3)) V.push([r.p[k], r.p[k + 1], i]); }); let n = 0;
    out.forEach((r, i) => { if (r.f >= T || r.done) return; for (const rev of [false, true]) { let Q = dense(r.p, 1.5); if (rev) Q.reverse(); const e = Q[0]; if (!world.inOldBed(e[0], e[1], -2) || V.some((v) => v[2] !== i && Math.hypot(v[0] - e[0], v[1] - e[1]) < 4.5)) continue;
      let k = 0; while (k < Q.length && world.inOldBed(Q[k][0], Q[k][1], 0.5)) k++; const tail = Q.slice(0, k + 1); if (tail.length > 1) cut.push(Object.assign({}, r, { f: 1883, t: undefined, p: thin(tail.flat()) })); n++; info.river += k * 1.5;
      if (Q.length - k < 4) { r.done = true; return; } Q = Q.slice(k); if (rev) Q.reverse(); r = out[i] = Object.assign({}, r, { p: thin(Q.flat()) }); } });
    out = out.filter((r) => !r.done); if (!n) break;
  }
  // a piece that begins and ends nowhere, or a stub of less than 240 m inside the town: back to the last crossing; it comes when its street is complete (1567)
  for (let pass = 0; pass < 3; pass++) { index(); const n = out.length; let m = 0; for (let i = 0; i < n; i++) for (const e of ['a', 'b']) { const r = out[i]; if (r.gone || r.f >= T || r.tail || r.hid || r.t) continue; const Q = from(i, e), q = Q[0], Y = Math.max(r.f, 1400); if (Math.hypot(q[0], q[1]) > 1050 || meets(q[0], q[1], i, Y, 4) || meets(q[0], q[1], i, r.f, 4)) continue; let k = 3; while (k < Q.length - 1 && k < 160 && !meets(Q[k][0], Q[k][1], i, Y)) k++; if (k >= 160) continue; const tail = thin(Q.slice(0, k + 1).flat()), rest = Q.slice(k); out.push(Object.assign({}, r, { p: tail, f: T, tail: 1 })); if (rest.length < 3) r.gone = true; else out[i] = Object.assign({}, r, { p: thin((e === 'a' ? rest : rest.slice().reverse()).flat()) }); info.stubs += k * 1.5; m++; } out = out.filter((r) => !r.gone); if (!m) break; }
  nets(1450, 160, true); nets(1300, 160, true);
  // ---- 4. what still ends in the open gets a soft end (streets.js): the track thins out
  index(); out.forEach((r, i) => { if (r.f >= T) return; const Y = Math.max(r.f, (r.t || T) - 1), n = r.p.length; r.e0 = !meets(r.p[0], r.p[1], i, Y, 4); r.e1 = !meets(r.p[n - 2], r.p[n - 1], i, Y, 4); });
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
  const c = C('#e2dccd'), c2 = C('#a79f8d'), q = (p, h, k) => bd.face(p, h, null, k, f, t), arches = L > 15 ? 2 : 1, pier = 1.7, edge = Math.min(2.2, L * 0.14), w1 = (L - edge * 2 - pier * (arches - 1)) / arches, N = 10, spring = Math.max(floor + 0.3, -1.7);
  const under = (e) => { for (let i = 0; i < arches; i++) { const c0 = edge + i * (w1 + pier) + w1 / 2, d = (e - c0) / (w1 / 2); if (Math.abs(d) < 1) return spring + (-0.38 - spring) * Math.sqrt(1 - d * d); } return floor; };
  const S = [0]; for (let i = 0; i < arches; i++) { const s0 = edge + i * (w1 + pier); S.push(s0 - 1e-3); for (let k = 0; k <= N; k++) S.push(s0 + w1 * (0.5 - 0.5 * Math.cos(Math.PI * k / N)) * 0.999 + 5e-4); S.push(s0 + w1 + 1e-3); } S.push(L);
  for (let i = 0; i < S.length - 1; i++) { const s0 = S[i], s1 = S[i + 1], y0 = under(s0), y1 = under(s1); for (const g of [-1, 1]) q([P(s0, g * hw, y0), P(s1, g * hw, y1), P(s1, g * hw, 0.85), P(s0, g * hw, 0.85)], D(0, g, 0), c); q([P(s0, -hw, y0), P(s0, hw, y0), P(s1, hw, y1), P(s1, -hw, y1)], D((y0 - y1) * 2, 0, -1), c2); }
  q([P(0, -hw, 0.12), P(L, -hw, 0.12), P(L, hw, 0.12), P(0, hw, 0.12)], [0, 1, 0], C('#cfc6b1'));
  for (const g of [-1, 1]) { q([P(0, g * (hw - 0.38), 0.12), P(L, g * (hw - 0.38), 0.12), P(L, g * (hw - 0.38), 0.85), P(0, g * (hw - 0.38), 0.85)], D(0, -g, 0), c); q([P(0, g * (hw - 0.42), 0.85), P(L, g * (hw - 0.42), 0.85), P(L, g * (hw + 0.05), 0.85), P(0, g * (hw + 0.05), 0.85)], [0, 1, 0], C('#f0eadc')); for (const [e, k] of [[0, -1], [L, 1]]) q([P(e, g * (hw - 0.38), 0.1), P(e, g * hw, 0.1), P(e, g * hw, 0.85), P(e, g * (hw - 0.38), 0.85)], D(k, 0, 0), c); }
}
