// Round 31: large monuments built part by part from their own plans, read off the official air photo of 2014 (10 cm, Department of Lands and Surveys): every wing, roof ridge, corner pavilion and yard.
// Places are metres east / north of the centre of the model. A part is b: [x, n, length, width, turn in degrees of its long side from east], h: height of the walls, roof, rise, col.
// Heights: the official survey where it covers the building, otherwise estimates. Windows, arches and balconies are counted from photographs where we have them and otherwise plainly repeated.
const TILE = '#f4d6c0', OLD = '#e6d3bb', GREY = '#a8a7a2', PALE = '#e7e4dc', METAL = '#c9d0d4';
const local = (O, deg) => (a, b, L, W, turn = 0) => { const r = deg * Math.PI / 180; return [O[0] + Math.cos(r) * a - Math.sin(r) * b, O[1] + Math.sin(r) * a + Math.cos(r) * b, L, W, deg + turn]; };
const mus = local([-752, -322], -17.4), law = local([-318.4, 411.8], -14.8), led = local([-838.9, 351.7], 74.5);

export const PLANS = {
  // Municipal market (1932): long tiled halls side by side, an east wing that bends, a small domed building in the yard
  'bandabuliya': [
    { b: [12.2, 72.8, 84.5, 10.4, 95.7], h: 5.2, roof: 'gable', rise: 2.5, col: TILE, win: [1, 16, 1.3, 1.3] }, { b: [24.8, 89.2, 45, 8.8, 91.4], h: 5.2, roof: 'gable', rise: 2.5, col: TILE }, { b: [36, 86, 42, 8, 89], h: 5.2, roof: 'gable', rise: 2.4, col: TILE }, { b: [42.9, 93, 37, 7, 85.6], h: 5.2, roof: 'gable', rise: 2.1, col: TILE, win: [1, 7, 1.2, 1.2] },
    { b: [55.2, 81.1, 27.6, 10, -7.2], h: 5.4, roof: 'gable', rise: 2.5, col: TILE, win: [1, 5, 1.2, 1.2], arc: [-1, 5, 3.4] }, { b: [89.6, 85.2, 44, 10, 15.4], h: 5.4, roof: 'gable', rise: 2.5, col: TILE, win: [1, 8, 1.2, 1.2], arc: [-1, 8, 3.4] },
    { b: [99, 101, 18, 13, -6], h: 5, roof: 'hip', rise: 3, col: TILE, win: [1, 4, 1, 1.3] }, { b: [77, 103, 24, 9, 1], h: 4.4, roof: 'gable', rise: 1.6, col: OLD }, { b: [53.6, 101, 17, 13.4, 88], h: 5.6, roof: 'hip', rise: 3, col: OLD, win: [1, 4, 1, 1.4] },
    { b: [34.3, 62.5, 27, 8, -4], h: 4.8, roof: 'gable', rise: 2.1, col: TILE }, { b: [30, 47.5, 15, 10, 88], h: 4.8, roof: 'hip', rise: 2.3, col: TILE, win: [1, 3, 1, 1.2] }, { b: [57, 62.6, 22, 6.6, -14], h: 4.6, roof: 'gable', rise: 1.8, col: TILE }, { b: [68, 53, 21, 6.8, -62], h: 4.6, roof: 'gable', rise: 1.8, col: TILE },
    { b: [56.6, 53, 7, 7, 0], h: 3.6, roof: 'flat', col: PALE, dome: [3, 2.4] }, { b: [12.8, 120, 22, 8, -8], h: 5.4, roof: 'hip', rise: 2.6, col: TILE, win: [1, 4, 1.6, 2], arc: [1, 3, 3.6] }],
  // Cyprus Museum (from 1908): one storey of yellow stone round a yard, pavilions with pyramid roofs at the corners, a marble portico in the west
  'cyprus-museum': [
    { b: mus(0, 16.5, 46, 8.6), h: 6.4, roof: 'gable', rise: 2.3, col: OLD, pil: 10 }, { b: mus(0, -16.5, 46, 8.6), h: 6.4, roof: 'gable', rise: 2.3, col: OLD, pil: 10 }, { b: mus(23.4, 0, 25, 8.6, 90), h: 6.4, roof: 'gable', rise: 2.2, col: OLD, pil: 6 }, { b: mus(-22.6, 2, 24, 9, 90), h: 6.6, roof: 'hip', rise: 2.6, col: OLD, pil: 5 },
    { b: mus(-21.5, 16.4, 10.4, 10.4), h: 7.2, roof: 'hip', rise: 3.4, col: TILE, win: [1, 1, 1.4, 2.6] }, { b: mus(-21.5, -16.4, 10.4, 10.4), h: 7.2, roof: 'hip', rise: 3.4, col: TILE, win: [1, 1, 1.4, 2.6] }, { b: mus(23, 16.4, 10.4, 10.4), h: 7.2, roof: 'hip', rise: 3.4, col: TILE }, { b: mus(23, -16.4, 10.4, 10.4), h: 7.2, roof: 'hip', rise: 3.4, col: TILE },
    { b: mus(-10.6, 0, 25, 11, 90), h: 7, roof: 'gable', rise: 2.6, col: '#d6bfae' }, { b: mus(0.6, 0, 25, 8, 90), h: 5.4, roof: 'flat', col: PALE, para: 0.4 }, { b: mus(10.6, -1, 21, 10, 90), h: 6, roof: 'gable', rise: 2, col: '#d6bfae' }, { b: mus(-28.2, 2, 11, 5.2, 90), h: 7.4, roof: 'portico', rise: 2.5, col: OLD, cols: 4 }],
  // Law Courts (1900 to 1904): two storeys of yellow stone, a long hipped range with arches towards the square, cross ranges behind, chimneys
  'law-courts': [
    { b: law(0, 0, 33, 12), h: 9.4, roof: 'hip', rise: 4.2, col: TILE, win: [2, 9, 1.2, 2], arc: [-1, 9, 3.6], chim: 3 }, { b: law(-8.5, 9.5, 11, 12, 90), h: 8.8, roof: 'hip', rise: 3.6, col: OLD, win: [2, 3, 1, 1.8], chim: 1 }, { b: law(2.6, 10.5, 12, 12, 90), h: 8.8, roof: 'hip', rise: 3.8, col: OLD, win: [2, 3, 1, 1.8], chim: 1 }, { b: law(13, 9, 9, 8.4, 90), h: 8.2, roof: 'hip', rise: 2.8, col: TILE, win: [2, 2, 1, 1.8] },
    { b: law(-1, 18.8, 30, 5), h: 5.2, roof: 'gable', rise: 1.5, col: OLD, win: [1, 8, 1, 1.6] }, { b: law(-17.5, 14, 8, 9), h: 5.6, roof: 'hip', rise: 2, col: TILE, win: [1, 2, 1, 1.6] }],
  // Ledra Palace Hotel (1949): a long slab of stone with balconies to the west, a red hipped block at each end, low wings
  'ledra-palace': [
    { b: led(0, 0, 57, 18), h: 16.2, roof: 'gable', rise: 1.6, col: METAL, plain: true, win: [4, 14, 1.3, 1.8], balc: [1, 13, 4], arc: [1, 13, 3.4] }, { b: [-828.6, 387, 25, 11, -14], h: 16.8, roof: 'hip', rise: 3, col: '#eab7a4', win: [4, 5, 1.2, 1.8], arc: [-1, 5, 3.4] }, { b: [-850.9, 321.7, 24, 11, -14], h: 16.8, roof: 'hip', rise: 3, col: '#eab7a4', win: [4, 5, 1.2, 1.8], arc: [-1, 5, 3.4] },
    { b: [-817, 401, 46, 26, -14], h: 8.2, roof: 'flat', col: PALE, para: 0.8, win: [2, 9, 1.3, 1.8] }, { b: [-851, 388, 22, 14, -14], h: 6, roof: 'flat', col: PALE, para: 0.7, win: [1, 4, 1.4, 1.9] }, { b: [-869, 328.6, 17, 13, -14], h: 7.6, roof: 'flat', col: PALE, para: 0.8, win: [2, 3, 1.3, 1.8] }],
};

export function planBuilder({ B, C, addBox, openings, revolve, domeProfile, tint, hash2, setHeight }) {
  const FUV = [0.1, 0.07], UP = [0, 1, 0], stone = C('#f3e7c9'), trim = C('#fbf6ea'), dark = C('#1d1a18'), glass = C('#31383f');
  const frameOf = (b) => { const a = b[4] * Math.PI / 180, ux = Math.cos(a), un = Math.sin(a); return { p: (q, v, y) => [b[0] + ux * q - un * v, y, -(b[1] + un * q + ux * v)], nrm: (q, v) => [ux * q - un * v, 0, -(un * q + ux * v)] }; };
  function roofs(S, fr, A, H, h, f, t) { // A, H: half length, half width
    const P = fr.p, e = 0.45, col = C(S.col), bd = S.plain || S.col === GREY || S.col === PALE || S.col === METAL ? B.roofC : B.roofT, r = S.rise || 0;
    if (S.roof === 'flat') { B.roofC.face([P(-A, -H, h + 0.03), P(A, -H, h + 0.03), P(A, H, h + 0.03), P(-A, H, h + 0.03)], UP, null, col, f, t); return; }
    const a = A + e, b = H + e, F = (pts, na, nb) => { const n = fr.nrm(na, nb); bd.face(pts, [n[0] * r, H, n[2] * r], null, col, f, t); };
    if (S.roof === 'gable' || S.roof === 'portico') { for (const s of [-1, 1]) F([P(-a, s * b, h - 0.08), P(a, s * b, h - 0.08), P(a, 0, h + r), P(-a, 0, h + r)], 0, s); for (const s of [-1, 1]) B.wallL.face([P(s * A, -H, h), P(s * A, H, h), P(s * A, 0, h + r - 0.06)], fr.nrm(s, 0), [FUV, FUV, FUV], stone, f, t); return; }
    const L = Math.max(0, A - H), W = Math.max(0, H - A); if (A >= H) { F([P(-a, -b, h), P(a, -b, h), P(L, 0, h + r), P(-L, 0, h + r)], 0, -1); F([P(a, b, h), P(-a, b, h), P(-L, 0, h + r), P(L, 0, h + r)], 0, 1); F([P(a, -b, h), P(a, b, h), P(L, 0, h + r)], 1, 0); F([P(-a, b, h), P(-a, -b, h), P(-L, 0, h + r)], -1, 0); }
    else { F([P(a, -b, h), P(a, b, h), P(0, W, h + r), P(0, -W, h + r)], 1, 0); F([P(-a, b, h), P(-a, -b, h), P(0, -W, h + r), P(0, W, h + r)], -1, 0); F([P(-a, -b, h), P(a, -b, h), P(0, -W, h + r)], 0, -1); F([P(a, b, h), P(-a, b, h), P(0, W, h + r)], 0, 1); }
  }
  function rect(fr, side, at, m, y, w, h, c, off, f, t) { const P = fr.p, g = Math.sign(at) * off, q = (d, yy) => (side === 'a' ? P(m + d, at + g, yy) : P(at + g, m + d, yy)); B.wallL.face([q(-w / 2, y), q(w / 2, y), q(w / 2, y + h), q(-w / 2, y + h)], side === 'a' ? fr.nrm(0, Math.sign(at)) : fr.nrm(Math.sign(at), 0), [FUV, FUV, FUV, FUV], c, f, t); }
  function part(S, f, t) {
    const b = S.b, fr = frameOf(b), A = b[2] / 2, H = b[3] / 2, h = S.h, wc = tint(stone, hash2(b[0], b[1]), 0.06), P = fr.p; setHeight(h + (S.rise || 0) + 1);
    if (S.roof === 'portico') { // columns under a pediment
      addBox(B.wallL, fr, -A, A, -H, H, 0, 0.7, trim, f, t, 1); addBox(B.wallL, fr, -A, A, H - 0.9, H, 0.7, h, wc, f, t, 1); for (let i = 0; i < S.cols; i++) { const q = P(-A + 0.9 + (2 * A - 1.8) * i / (S.cols - 1), -H + 0.8, 0); revolve(B.wallL, q[0], q[2], [[0.62, 0.7], [0.62, 0.95], [0.44, 1.05], [0.38, h - 1.5], [0.6, h - 1.35], [0.6, h - 1.1]], 14, trim, f, t); }
      addBox(B.wallL, fr, -A, A, -H, H, h - 1.1, h, trim, f, t, 1); openings(fr, 'a', H - 0.95, -1.4, 1.4, 1, 0.7, 2.2, 4, f, t, { out: -1 }); const fr2 = frameOf([b[0], b[1], b[3], b[2], b[4] + 90]); roofs({ roof: 'gable', rise: S.rise, col: S.col }, fr2, H, A, h, f, t); return; }
    addBox(B.wallL, fr, -A, A, -H, H, 0, h, wc, f, t, 1); roofs(S, fr, A, H, h, f, t); addBox(B.wallL, fr, -A - 0.14, A + 0.14, -H - 0.14, H + 0.14, h - 0.32, h - 0.05, trim, f, t, 1); // cornice
    if (S.para) { const w = 0.3, y0 = h, y1 = h + S.para; for (const [a0, a1, b0, b1] of [[-A, A, -H, -H + w], [-A, A, H - w, H], [-A, -A + w, -H, H], [A - w, A, -H, H]]) addBox(B.wallL, fr, a0, a1, b0, b1, y0, y1, trim, f, t, 1); }
    if (S.win) { const [rows, n, w, hh] = S.win, fl = h / rows, m = Math.max(1, Math.round(n * H / A)); for (let r = 0; r < rows; r++) { const y = r * fl + (fl - hh) * 0.5 + 0.1; for (const s of [-1, 1]) { if (!(r === 0 && S.arc && S.arc[0] === s)) for (let i = 0; i < n; i++) { const x = -A + 2 * A * (i + 0.5) / n; rect(fr, 'a', s * H, x, y - 0.12, w + 0.34, hh + 0.28, trim, 0.05, f, t); rect(fr, 'a', s * H, x, y, w, hh, glass, 0.09, f, t); } for (let i = 0; i < m; i++) { const x = -H + 2 * H * (i + 0.5) / m; rect(fr, 'b', s * A, x, y - 0.12, w + 0.34, hh + 0.28, trim, 0.05, f, t); rect(fr, 'b', s * A, x, y, w, hh, glass, 0.09, f, t); } } } }
    if (S.arc) openings(fr, 'a', S.arc[0] * H, -A + 0.3, A - 0.3, S.arc[1], 0, 2 * A / S.arc[1] * 0.64, S.arc[2], f, t); // an arcade along one long side
    if (S.balc) { const [s, n, rows] = S.balc, fl = h / rows; for (let r = 1; r < rows; r++) for (let i = 0; i < n; i++) { const x = -A + 2 * A * (i + 0.5) / n, w = 2 * A / n * 0.36; const b0 = s > 0 ? H : -H - 1.3, b1 = s > 0 ? H + 1.3 : -H; addBox(B.wallL, fr, x - w, x + w, b0, b1, r * fl - 0.08, r * fl + 0.1, trim, f, t, 1); addBox(B.wallL, fr, x - w, x + w, s > 0 ? b1 - 0.08 : b0, s > 0 ? b1 : b0 + 0.08, r * fl + 0.1, r * fl + 0.95, wc, f, t, 1); } }
    if (S.pil) for (const s of [-1, 1]) for (let i = 0; i <= S.pil; i++) { const x = -A + 2 * A * i / S.pil; addBox(B.wallL, fr, x - 0.3, x + 0.3, s > 0 ? H : -H - 0.16, s > 0 ? H + 0.16 : -H, 0, h - 0.3, trim, f, t, 1); } // flat pilasters on a wall without windows
    if (S.chim) for (let i = 0; i < S.chim; i++) { const x = -A * 0.6 + 1.2 * A * (S.chim === 1 ? 0.5 : i / (S.chim - 1)); addBox(B.wallL, fr, x - 0.45, x + 0.45, 0.4, 1.3, h + (S.rise || 0) * 0.4, h + (S.rise || 0) + 1.1, wc, f, t, 1); }
    if (S.dome) { const q = P(0, 0, 0); revolve(B.roofC, q[0], q[2], domeProfile(S.dome[0], S.dome[1], h, 0.5), 18, C(PALE), f, t); }
    void dark;
  }
  return (id, f, t) => { const L = PLANS[id]; if (!L) return false; for (const S of L) part(S, Math.max(f, S.f || f), Math.min(t, S.t || t)); return true; };
}
