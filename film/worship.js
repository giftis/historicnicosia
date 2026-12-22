// Churches and mosques drawn one by one from evidence (round 23). Outline, kind of roof, domes, towers and minarets: read off the official air photo of 2014 (10 cm, Department of Lands and Surveys);
// heights of eaves and tops: the official survey of buildings where it covers them, elsewhere estimates. What a photo from above cannot show (windows, doors, the shape of a tower's top) is a plain illustration.
// Places are metres east / north of the centre of the model. A box is [x, n, length, width, turn in degrees of its long side from east]. Without a box the outline of the map is used.
// roof: gable | hip | cross (rows x bays of small pyramids over groin vaults) | barrel (rows of vaults) | flat | greek (a cross of gables with low corners)
// TILE, OLD: tints of the tile texture (new and weathered tiles); DTILE, DOLD: the same on a plain surface (tiled domes, flat roofs)
const TILE = '#f6dac6', OLD = '#e8d6bf', DTILE = '#a9866c', DOLD = '#a3957f', LEAD = '#9ba1a3', WHITE = '#e9e6de';
export const WORSHIP = {
  // round 41: village churches. Outline: map of today; what is told of their shape (barrel vault, porch, two small towers, dome): Jeffery 1918 and photographs; heights and the rest are plain illustrations
  'v-chryseleousa': { box: [-2141.5, -3148.4, 24, 11.5, -21.3], h: 5.8, roof: 'gable', rise: 2.6, col: OLD, ap: 2.6, win: 4, dome: [[-2139.4, -3149.2, 2.7, 11.4, DOLD, 8]] },
  'v-strov-georgios': { h: 4.4, roof: 'barrel', rows: 1, rise: 2.3, col: WHITE, ap: 2, win: 2 },
  'v-dometios': { h: 4.4, roof: 'barrel', rows: 1, rise: 2.3, col: DOLD, ap: 2.1, win: 2, butt: 3 },
  'v-engomi': { parts: [{ box: [-2906.3, -980.7, 18, 8, -177.3], t: 1960, h: 4.6, roof: 'gable', rise: 2.2, col: TILE, ap: 2.1, win: 3 }, { f: 1960, h: 7, roof: 'gable', rise: 2.8, col: TILE, ap: 3, win: 5 }] },
  'v-prokopios': { h: 6.2, roof: 'gable', rise: 2.8, col: TILE, ap: 2.4, win: 4, tower: [[-2232.8, -1419.9, 2.9, 13.4, 'open'], [-2235.9, -1427.9, 2.6, 10.4, 'open']] },
  'v-eylenja': { parts: [{ box: [2591.7, -2099.5, 20, 8.6, 0.6], t: 1970, h: 5, roof: 'barrel', rows: 1, rise: 2.6, col: WHITE, ap: 2.3, win: 3 }, { f: 1970, h: 8, roof: 'gable', rise: 3, col: TILE, ap: 3.4, win: 6 }] },
  'v-kaim-archangel': { trim: [0, 6], h: 4.4, roof: 'barrel', rows: 1, rise: 2.3, col: DOLD, ap: 2, win: 2, nar: [5.6, 3.8, 1.5, OLD] },
  'v-kaim-barbara': { h: 9, roof: 'gable', rise: 3.4, col: TILE, ap: 3.4, win: 7, dome: [[1404.5, 1397.9, 4.4, 21, DTILE, 8]] },
  'v-omorphita': { h: 5.4, roof: 'gable', rise: 2.4, col: OLD, ap: 2.3, win: 3 }, 'v-trachonas': { h: 4.8, roof: 'barrel', rows: 1, rise: 2.4, col: DOLD, ap: 2.2, win: 3 }, 'v-pallouriotissa': { h: 5.6, roof: 'gable', rise: 2.6, col: OLD, ap: 2.4, win: 4 },
  'v-kk-mosque': { h: 5, roof: 'hip', rise: 2, col: OLD, win: 3, min: [[658.4, 1404.6, 15]] }, 'v-ortakeuy': { h: 4.8, roof: 'hip', rise: 1.8, col: OLD, win: 3, min: [[-2294.6, 2873.6, 14]] },
  'faneromeni': { trim: [4.5, 4], h: 9, roof: 'cross', rows: 4, bays: 7, rise: 2.3, col: OLD, ap: 3.6, win: 7, front: [4.5, 6.4, WHITE], dome: [[-133.4, -134.8, 3.6, 18, DTILE, 8]], tower: [[-120.5, -149.3, 5.4, 24.3, 'open']] },
  'trypiotis': { parts: [{ trim: [0, 2.5], h: 6.6, roof: 'barrel', rows: 3, rise: 1.7, col: WHITE, ap: 3, win: 5, butt: 4, dome: [[-122.6, -376.8, 3, 12.7, WHITE, 8]] }, { box: [-128.7, -385.8, 18, 5.8, -20.5], h: 4.4, roof: 'flat', col: WHITE, win: 4 }] },
  'st-john': { trim: [0, 2.6], h: 5.9, roof: 'barrel', rows: 1, rise: 3.4, col: '#a39c90', ap: 2.4, win: 6, butt: 6, nar: [8.6, 5.6, 2, OLD], tower: [[368, -159.4, 2.5, 16.7, 'open', 1850]] },
  'ay-antonios': { box: [358.2, -330.1, 25, 8.4, -11.7], h: 5.9, roof: 'barrel', rows: 1, rise: 2.8, col: '#aea491', ap: 2.6, win: 6, butt: 6, nar: [5, 5.1, 1.6, OLD], tower: [[343.6, -325.6, 3.1, 17.4, 'open']] },
  'ay-kassianos': { h: 5.6, roof: 'gable', rise: 3.2, dorm: 4, col: OLD, ap: 2.6, win: 5 },
  'chrysaliniotissa': { parts: [{ box: [519, 182.3, 20.6, 9.4, -2], h: 5.6, roof: 'flat', col: DOLD, ap: 2.6, win: 4, dome: [[512.6, 180.8, 2.5, 8.7, DOLD, 12], [522.8, 180.8, 2.5, 8.7, DOLD, 12]] }, { box: [519.6, 170.8, 11.6, 13.6, -2], h: 4.6, roof: 'barrel', rows: 3, rise: 1, col: DOLD, win: 3 }] },
  'turunclu-mosque': { h: 6, roof: 'gable', rise: 2.1, col: TILE, win: 4, side: [3.6, 4.1, TILE, 4], min: [[-261, 137, 18]] },
  'arab-ahmet': { parts: [{ box: [-546.3, 259.1, 14, 14, 14], h: 8, roof: 'flat', col: '#b9b2a4', win: 3, dome: [[-546.3, 259.1, 6, 14.5, '#a9a599', 24]], min: [[-555.1, 263.7, 20]] }, { box: [-548.4, 267.8, 15, 4.6, 14], h: 5, roof: 'flat', col: '#b9b2a4', arc: 3, dome: [[-543.7, 268.7, 1.9, 6.6, '#a9a599', 12], [-548.2, 267.5, 1.9, 6.6, '#a9a599', 12], [-553, 266.3, 1.9, 6.6, '#a9a599', 12]] }] },
  'bayraktar': { box: [128.6, -625.5, 14.6, 12, 74], h: 4.4, roof: 'gable', rise: 1.5, col: '#efd2bd', win: 3, side: [3.2, 3.4, OLD, 3, 'a+'], cube: [[135.9, -622.8, 3.4, 3.2, 1.5]], min: [[138, -627.7, 17.4, null, 1821]] },
  'taht-el-kale': { box: [457.3, 41.5, 16.4, 13, 84.4], h: 5.5, roof: 'gable', rise: 1.5, col: OLD, win: 4, side: [3.4, 4, OLD, 4, 'a+'], min: [[465.9, 46.9, 17]] },
  'yeni-cami': { box: [205.3, 431.7, 19.6, 17, -14.5], h: 5.2, roof: 'hip', rise: 3.2, col: '#eed3bc', win: 4, cube: [[216.4, 439.2, 4.6, 4, 2], [221.7, 426.7, 4.6, 3.6, 2]], min: [[195.2, 441.7, 18]] },
  'iplik-pazari-mosque': { h: 5.6, roof: 'hip', rise: 2, col: '#dfbba6', win: 3, min: [[-184.3, 261.6, 16]] },
  'sarayonu-mosque': { parts: [{ box: [-301.5, 319, 15.8, 10.6, 16], t: 1900.05, h: 6, roof: 'hip', rise: 2, col: OLD, win: 3, min: [[-310.5, 315.8, 17]] }, { box: [-301.5, 319, 15.8, 10.6, 16], f: 1903, h: 8, roof: 'hip', rise: 1.7, col: TILE, para: 0.9, win: 4, min: [[-310.5, 315.8, 20]] }, { box: [-304, 326.8, 15.8, 4.6, 16], f: 1903, h: 6, roof: 'flat', col: DOLD, para: 0.8, arc: 5 }] },
  'laleli-mosque': { box: [-114.8, 422.5, 14.8, 9.6, 13], h: 5, roof: 'gable', rise: 2, col: OLD, win: 3, min: [[-120.3, 430.1, 15, null, 1827]] },
  'arablar-mosque': { box: [-82.4, -114.9, 11.6, 10, -8], h: 4.9, roof: 'flat', col: WHITE, ap: 2.1, win: 2, butt: 3, dome: [[-83.9, -115.7, 3.1, 8.6, WHITE, 8]], min: [[-77, -114.7, 8.4, 0.42, 1571]] },
  'mevlevi-tekke': { parts: [{ box: [-189.6, 682.8, 19, 14.6, -8], h: 5.6, roof: 'hip', rise: 2.6, col: OLD, win: 4 }, { box: [-200.2, 660.8, 27, 4.8, 78.4], h: 3.6, roof: 'flat', col: WHITE, win: 6, dome: [0, 1, 2, 3, 4, 5].map((i) => [-198 - 0.92 * i, 672.2 - 4.48 * i, 2, 5.5, WHITE, 12]) }] },
  'st-paul': { box: [-850.6, -557.2, 20, 8.8, 3], h: 4.7, roof: 'gable', rise: 5.2, col: TILE, win: 5, butt: 5, chan: [5.5, 5.2, 3.6], tower: [[-846, -553, 2.9, 12.6, 'crown']] },
  'holy-cross': { h: 9.6, roof: 'gable', rise: 3.4, col: TILE, win: 8, tower: [[-606.6, -35.6, 4.9, 24.5, 'pyramid']] },
  'haroutiun': { trim: [0, 2], h: 4.2, roof: 'gable', rise: 2, col: OLD, ap: 2.1, win: 2 },
  'ay-savvas': { trim: [0, 3.4], h: 5.8, roof: 'cross', rows: 2, bays: 4, rise: 2.2, col: TILE, ap: 4, win: 4, tower: [[-43, -370.1, 2.5, 14.8, 'open', 1900]] },
  'ay-loukas': { box: [114.4, 610, 16.8, 12.6, -12], h: 5.8, roof: 'cross', rows: 2, bays: 4, rise: 1.7, col: LEAD, win: 4, butt: 5 },
  'akkavuk': { h: 5, roof: 'gable', rise: 1.8, col: OLD, win: 3 },
  'yeni-cami-church': { trim: [0, 2], h: 11, roof: 'flat', col: '#cfc6b4', ap: 4, win: 5, butt: 5 },
  'fountain': { kiosk: 8 },
  // round 31: the two churches found under the new town hall (rescue excavation 2002 to 2008): Church B, one aisle, about 1100; Church A, two small single-aisled churches side by side, 12th century and about 1200. Only foundations were found: what stands above them is an illustration
  'dem-church-b': { box: [201.5, -103.5, 12, 6.4, -7], h: 4.6, roof: 'gable', rise: 1.7, col: OLD, ap: 2, win: 2 },
  'dem-church-a': { parts: [{ box: [166.2, -101.3, 9, 4.2, -9], h: 3.8, roof: 'gable', rise: 1.3, col: OLD, ap: 1.4, win: 2 }, { box: [165.6, -105.6, 10, 4.2, -9], f: 1200, h: 4, roof: 'gable', rise: 1.3, col: OLD, ap: 1.4, win: 2 }] },
  'ledra-church': { trim: [0, 1.8], h: 4.6, roof: 'gable', rise: 1.8, col: OLD, ap: 2.6, win: 3 },
  'panagia-east': { trim: [0, 2.6], h: 6, roof: 'cross', rows: 2, bays: 4, rise: 2.2, col: OLD, ap: 3.3, win: 4 },
  'ay-spyridon': { parts: [{ box: [-41.6, -1251.3, 13.4, 13.2, 0], h: 5.2, roof: 'gable', rise: 2.4, col: OLD, win: 3 }, { box: [-28.2, -1250.9, 13.4, 9.4, 0], h: 5.2, roof: 'gable', rise: 2.2, col: OLD, ap: 2.4, win: 2, dome: [[-27.7, -1250.7, 3.2, 11.2, DOLD, 12]] }] },
  'panagia-tinou': { parts: [{ box: [982.1, 371.3, 17.6, 7.6, 11], h: 5, roof: 'barrel', rows: 1, rise: 3.5, col: WHITE, ap: 2.6, win: 3 }, { box: [983.4, 371.5, 12.4, 5.6, 101], h: 4.6, roof: 'barrel', rows: 1, rise: 2.6, col: WHITE }] },
  'lady-of-graces': { box: [-560.9, -99.5, 28.8, 17.6, 92], h: 10, roof: 'flat', col: LEAD, para: 0.5, slit: 8 },
  'ap-barnabas': { box: [226, -219.6, 33, 30, -26], h: 11, roof: 'greek', col: '#efcdb7', win: 3, ap: 4.5, dome: [[226, -219.6, 7, 25, '#a9866c', 20]], tower: [[208.2, -224.6, 3.6, 18.5, 'open'], [233.0, -236.7, 3.6, 18.5, 'open'], [243.8, -214.6, 3.6, 18.5, 'open'], [219.0, -202.5, 3.6, 18.5, 'open']] },
};

export function worshipBuilder({ THREE, B, obb, addBox, boxG, openings, revolve, domeProfile, apse, tint, C, cStone, hash2, setHeight }) {
  const FUV = [0.1, 0.07], UP = [0, 1, 0]; let plain = B.roofF; // plain roofs: white or grey ones on the pale surface, the others on the earth-coloured one
  const pale = (c) => (c === WHITE || c === LEAD ? B.roofC : B.roofF);
  const frameOf = (x, n, deg) => { const a = deg * Math.PI / 180, ux = Math.cos(a), un = Math.sin(a), vx = -un, vn = ux; return { p: (q, b, y) => [x + ux * q + vx * b, y, -(n + un * q + vn * b)], nrm: (q, b) => [ux * q + vx * b, 0, -(un * q + vn * b)], x, n, deg }; };
  const boxOf = (S, ring) => { if (S.box) return S.box; const o = obb(ring), t = S.trim || [0, 0]; let ux = o.ux, un = o.un; if (ux < 0) { ux = -ux; un = -un; } const s = (t[0] - t[1]) / 2; return [o.cx + ux * s, o.cn + un * s, o.L - t[0] - t[1], o.W, Math.atan2(un, ux) * 180 / Math.PI]; };
  const slope = (P, pts, n, c, f, t, bd) => bd.face(pts, n, null, c, f, t);
  function gable(fr, a0, a1, b0, b1, y, rise, c, wc, f, t) {
    const P = fr.p, e = 0.35, m = (b0 + b1) / 2, hw = (b1 - b0) / 2;
    for (const s of [-1, 1]) { const n = fr.nrm(0, s), b = s < 0 ? b0 - e : b1 + e; slope(P, [P(a0 - e, b, y - 0.1), P(a1 + e, b, y - 0.1), P(a1 + e, m, y + rise), P(a0 - e, m, y + rise)], [n[0] * rise, hw, n[2] * rise], c, f, t, B.roofT); }
    for (const [a, d] of [[a0, -1], [a1, 1]]) B.wallG.face([P(a, b0, y), P(a, b1, y), P(a, m, y + rise - 0.05)], fr.nrm(d, 0), [FUV, FUV, FUV], wc, f, t);
  }
  function hip(fr, a0, a1, b0, b1, y, rise, c, f, t, e = 0.3, bd = B.roofT) {
    const P = fr.p; a0 -= e; a1 += e; b0 -= e; b1 += e; const L = a1 - a0, W = b1 - b0, am = (a0 + a1) / 2, bm = (b0 + b1) / 2, k = Math.max(0, (L - W) / 2), q = Math.max(0, (W - L) / 2), R0 = L >= W ? P(am - k, bm, y + rise) : P(am, bm - q, y + rise), R1 = L >= W ? P(am + k, bm, y + rise) : P(am, bm + q, y + rise), hw = Math.min(L, W) / 2;
    const F = (pts, na, nb) => { const n = fr.nrm(na, nb); bd.face(pts, [n[0] * rise, hw, n[2] * rise], null, c, f, t); };
    if (L >= W) { F([P(a0, b0, y), P(a1, b0, y), R1, R0], 0, -1); F([P(a1, b1, y), P(a0, b1, y), R0, R1], 0, 1); F([P(a1, b0, y), P(a1, b1, y), R1], 1, 0); F([P(a0, b1, y), P(a0, b0, y), R0], -1, 0); }
    else { F([P(a1, b0, y), P(a1, b1, y), R1, R0], 1, 0); F([P(a0, b1, y), P(a0, b0, y), R0, R1], -1, 0); F([P(a0, b0, y), P(a1, b0, y), R0], 0, -1); F([P(a1, b1, y), P(a0, b1, y), R1], 0, 1); }
  }
  function barrel(fr, a0, a1, b0, b1, y, rise, rows, c, wc, f, t) {
    const P = fr.p, w = (b1 - b0) / rows, N = rows > 1 ? 6 : 10;
    for (let r = 0; r < rows; r++) { const m = b0 + w * (r + 0.5), h = w / 2, at = (i) => { const u = Math.PI * i / N; return [m - h * Math.cos(u), y + rise * Math.sin(u), -Math.cos(u) / h, Math.sin(u) / rise]; };
      for (let i = 0; i < N; i++) { const p = at(i), q = at(i + 1), n = fr.nrm(0, (p[2] + q[2]) / 2); plain.face([P(a0 - 0.15, p[0], p[1]), P(a1 + 0.15, p[0], p[1]), P(a1 + 0.15, q[0], q[1]), P(a0 - 0.15, q[0], q[1])], [n[0], (p[3] + q[3]) / 2, n[2]], null, c, f, t); }
      for (const [a, d] of [[a0, -1], [a1, 1]]) { const pts = []; for (let i = 0; i <= N; i++) { const p = at(i); pts.push(P(a, p[0], p[1])); } B.wallG.face(pts, fr.nrm(d, 0), pts.map(() => FUV), wc, f, t); } }
  }
  function cross(fr, a0, a1, b0, b1, y, rise, rows, bays, c, f, t, bd) { const da = (a1 - a0) / bays, db = (b1 - b0) / rows; for (let i = 0; i < bays; i++) for (let j = 0; j < rows; j++) hip(fr, a0 + da * i, a0 + da * (i + 1), b0 + db * j, b0 + db * (j + 1), y, rise, tint(c, hash2(i * 3.1 + fr.x, j * 7.3), 0.12), f, t, 0.04, bd); }
  function flat(fr, a0, a1, b0, b1, y, c, f, t) { const P = fr.p; plain.face([P(a0, b0, y), P(a1, b0, y), P(a1, b1, y), P(a0, b1, y)], UP, null, c, f, t); }
  function parapet(fr, a0, a1, b0, b1, y, h, wc, f, t) { const w = 0.35; addBox(B.wallL, fr, a0, a1, b0, b0 + w, y, y + h, wc, f, t, 1); addBox(B.wallL, fr, a0, a1, b1 - w, b1, y, y + h, wc, f, t, 1); addBox(B.wallL, fr, a0, a0 + w, b0, b1, y, y + h, wc, f, t, 1); addBox(B.wallL, fr, a1 - w, a1, b0, b1, y, y + h, wc, f, t, 1); }
  function tower(T, deg, wc, f, t) { // [x, n, side, top, kind, since]
    const [x, n, s, H, kind, since] = T, fr = frameOf(x, n, deg), h = s / 2, f0 = Math.max(f, since || f), P = fr.p, yt = kind === 'pyramid' ? H - s * 1.15 : kind === 'crown' ? H - 0.8 : H - s * 0.75, bh = Math.min(5, s * 1.1), yb = yt - bh - 0.5; setHeight(H);
    boxG(B.wallG, fr, -h, h, -h, h, 0, yt, wc, f0, t, { flat: true, top: wc }); for (const y of [yb - 0.5, yt - 0.35]) addBox(B.wallL, fr, -h - 0.16, h + 0.16, -h - 0.16, h + 0.16, y, y + 0.35, wc, f0, t, 1); // two string courses
    for (const [sd, at] of [['a', -h], ['a', h], ['b', -h], ['b', h]]) openings(fr, sd, at, -h * 0.8, h * 0.8, s > 4 ? 2 : 1, yb, s > 4 ? 1.1 : s * 0.36, bh, f0, t);
    if (kind === 'pyramid') hip(fr, -h, h, -h, h, yt, H - yt, C('#c9ae9a'), f0, t, 0.3);
    else if (kind === 'crown') parapet(fr, -h, h, -h, h, yt, H - yt, wc, f0, t);
    else { const q = P(0, 0, 0); revolve(B.roofF, q[0], q[2], domeProfile(h * 0.78, H - yt - 0.3, yt, 0.3), 10, wc, f0, t); } // a small dome of stone
  }
  function minaret(M, f, t) { const [x, n, H, k, since] = M, s = k || Math.min(1, Math.max(0.6, H / 20)), f0 = Math.max(f, since || f, 1571), b = H * 0.62; setHeight(H); // drum, shaft, one balcony, pointed cap
    revolve(B.wallL, x, -n, [[1.75, 0], [1.75, H * 0.2], [1.2, H * 0.24], [1.05, b], [1.85, b + 0.5 * s], [1.85, b + 1.5 * s], [1.1, b + 1.55 * s], [1, H * 0.8], [1.22, H * 0.81]].map(([r, y]) => [r * s, y]), 14, C('#ece4d4'), f0, t); revolve(B.roofF, x, -n, [[1.25 * s, H * 0.81], [0.75 * s, H * 0.9], [0, H]], 12, C('#8f9698'), f0, t); }
  function one(S, ring, f, t) {
    f = Math.max(f, S.f || f); t = Math.min(t, S.t || t); if (t <= f) return; const bx = boxOf(S, ring), fr = frameOf(bx[0], bx[1], bx[4]), a1 = bx[2] / 2, a0 = -a1, b1 = bx[3] / 2, b0 = -b1, h = S.h, wc = tint(cStone, hash2(bx[0], bx[1]), 0.1), col = C(S.col || OLD), P = fr.p; setHeight(h + (S.rise || 2) + 1); plain = pale(S.col);
    if (S.kiosk) { // a fountain house: posts under a tented roof round a basin
      const r = Math.max(1.6, Math.min(bx[2], bx[3]) / 2), x = bx[0], z = -bx[1], N = S.kiosk; setHeight(5); revolve(B.wallL, x, z, [[r * 0.5, 0], [r * 0.5, 1.1], [r * 0.42, 1.1], [0, 1.2]], N, wc, f, t); for (let i = 0; i < N; i++) { const q = i / N * Math.PI * 2; revolve(B.wallL, x + Math.cos(q) * r * 0.86, z + Math.sin(q) * r * 0.86, [[0.16, 0], [0.16, 2.9]], 6, wc, f, t); } revolve(B.roofF, x, z, [[r * 0.9, 2.85], [r * 1.12, 2.9], [r * 0.5, 3.7], [0, 4.2]], N, C('#8f9698'), f, t); return; }
    addBox(B.wallL, fr, a0, a1, b0, b1, 0, h, wc, f, t, 1);
    if (S.roof === 'gable') { gable(fr, a0, a1, b0, b1, h, S.rise, col, wc, f, t); if (S.dorm) for (let i = 0; i < S.dorm; i++) for (const s of [-1, 1]) { const a = a0 + (a1 - a0) * (i + 0.6) / (S.dorm + 0.2), w = (a1 - a0) / S.dorm * 0.36, B0 = s * (b1 + 0.34), top = P(a, s * b1 * 0.25, h + S.rise * 0.76), n = fr.nrm(0, s), pl = P(a - w, B0, h), pr = P(a + w, B0, h), pk = P(a, B0, h + S.rise * 0.72); for (const [q, d] of [[pl, -1], [pr, 1]]) { const m = fr.nrm(d, 0); B.roofT.face([q, pk, top], [m[0], 0.6, m[2]], null, col, f, t); } B.wallG.face([pl, pr, pk], n, [FUV, FUV, FUV], wc, f, t); } }
    else if (S.roof === 'hip') hip(fr, a0 + (S.para ? 0.6 : 0), a1 - (S.para ? 0.6 : 0), b0 + (S.para ? 0.6 : 0), b1 - (S.para ? 0.6 : 0), h, S.rise, col, f, t, S.para ? 0 : 0.35);
    else if (S.roof === 'cross') cross(fr, a0, a1, b0, b1, h, S.rise, S.rows, S.bays, col, f, t, S.col === LEAD ? B.roofC : B.roofT);
    else if (S.roof === 'barrel') barrel(fr, a0, a1, b0, b1, h, S.rise, S.rows, col, wc, f, t);
    else if (S.roof === 'greek') { const w = bx[3] * 0.23, H = h + 3.5; flat(fr, a0, a1, b0, b1, h + 0.04, col, f, t); addBox(B.wallL, fr, a0 - 0.2, a1 + 0.2, -w, w, h, H, wc, f, t, 1); addBox(B.wallL, fr, -w, w, b0 - 0.2, b1 + 0.2, h, H, wc, f, t, 1); gable(fr, a0 - 0.2, a1 + 0.2, -w, w, H, 2.6, col, wc, f, t); gable(frameOf(bx[0], bx[1], bx[4] + 90), b0 - 0.2, b1 + 0.2, -w, w, H, 2.6, col, wc, f, t); }
    else flat(fr, a0, a1, b0, b1, h + 0.04, col, f, t);
    if (S.para) parapet(fr, a0, a1, b0, b1, h, S.para, wc, f, t);
    if (S.win) for (const s of [-1, 1]) openings(fr, 'a', s * b1, a0 + 0.8, a1 - 0.8, S.win, h * 0.42, Math.min(1.1, 0.5 + h * 0.07), h * 0.34, f, t);
    if (S.win) { openings(fr, 'b', a0, -1.4, 1.4, 1, 0, 1.9, Math.min(3.6, h * 0.62), f, t); if (bx[3] > 9) openings(fr, 'b', a0, b0 + 1, b1 - 1, 3, h * 0.66, 0.9, h * 0.2, f, t); }
    if (S.slit) for (const s of [-1, 1]) openings(fr, 'a', s * b1, a0 + 1, a1 - 1, S.slit, 2.4, 0.8, h - 4, f, t);
    if (S.arc) openings(fr, 'a', b1, a0 + 0.5, a1 - 0.5, S.arc, 0, (a1 - a0) / S.arc * 0.66, h * 0.76, f, t);
    if (S.butt) for (const s of [-1, 1]) for (let i = 0; i < S.butt; i++) { const a = a0 + (a1 - a0) * (i + 0.5 / S.butt) / (S.butt - 1 + 1 / S.butt); addBox(B.wallL, fr, a - 0.42, a + 0.42, s > 0 ? b1 : b0 - 0.9, s > 0 ? b1 + 0.9 : b0, 0, h * 0.82, wc, f, t, 1); }
    if (S.ap) apse(fr, a1 - 0.05, Math.min(S.ap, b1), h * 0.84, wc, col, f, t, 10, S.roof === 'flat' || S.roof === 'barrel' ? plain : B.roofT);
    if (S.chan) { addBox(B.wallL, fr, a1, a1 + S.chan[0], -S.chan[1] / 2, S.chan[1] / 2, 0, S.chan[2], wc, f, t, 1); gable(fr, a1, a1 + S.chan[0], -S.chan[1] / 2, S.chan[1] / 2, S.chan[2], 2.8, col, wc, f, t); }
    if (S.front) { addBox(B.wallL, fr, a0 - S.front[0], a0, b0 + 0.4, b1 - 0.4, 0, S.front[1], wc, f, t, 1); flat(fr, a0 - S.front[0], a0, b0 + 0.4, b1 - 0.4, S.front[1] + 0.04, C(S.front[2]), f, t); openings(fr, 'b', a0 - S.front[0], b0 + 1.4, b1 - 1.4, 5, 0, 2.2, S.front[1] * 0.72, f, t); }
    if (S.nar) { const [d, H, r, c] = S.nar; addBox(B.wallL, fr, a0 - d, a0, b0 - 0.5, b1 + 0.5, 0, H, wc, f, t, 1); hip(fr, a0 - d, a0, b0 - 0.5, b1 + 0.5, H, r, C(c), f, t, 0.2); openings(fr, 'b', a0 - d, b0 + 0.6, b1 - 0.6, 3, 0, 2, H * 0.68, f, t); for (const s of [-1, 1]) openings(fr, 'a', s * (b1 + 0.5), a0 - d + 0.5, a0 - 0.5, d > 7 ? 2 : 1, 0, 2, H * 0.68, f, t); }
    if (S.side) { // a low porch along one side, under a lean-to roof
      const [d, H, c, n, end] = S.side, F = end === 'a+' ? frameOf(bx[0], bx[1], bx[4] - 90) : fr, w = end === 'a+' ? b1 : a1, e = end === 'a+' ? a1 : b1, G = F.p, nn = F.nrm(0, 1); addBox(B.wallL, F, -w, w, e, e + d, 0, H - 0.7, wc, f, t, 1); B.roofT.face([G(-w - 0.2, e + d + 0.3, H - 0.75), G(w + 0.2, e + d + 0.3, H - 0.75), G(w + 0.2, e, H + 0.4), G(-w - 0.2, e, H + 0.4)], [nn[0] * 1.1, d, nn[2] * 1.1], null, C(c), f, t); openings(F, 'a', e + d, -w + 0.4, w - 0.4, n, 0, Math.min(2.4, w * 2 / n * 0.66), H * 0.68, f, t); }
    for (const D of S.dome || []) { const [x, n, r, top, c, seg] = D, H = Math.min(r * 0.82, top - h - 0.4), drum = Math.max(0.3, top - h - H); setHeight(top); revolve(B.wallL, x, -n, [[r, h - 0.2], [r, h + drum], [r * 1.05, h + drum], [r * 1.05, h + drum + 0.2]], seg, wc, f, t); revolve(pale(c), x, -n, domeProfile(r * 1.03, H, h + drum + 0.2, 0), seg, C(c), f, t);
      if (drum > 1.2) for (let i = 0; i < 8; i++) { const an = (i + 0.5) / 8 * Math.PI * 2 + (seg === 8 ? 0 : 0.1), q = frameOf(x, n, an * 180 / Math.PI); openings(q, 'b', r * (seg === 8 ? 0.925 : 0.985), -r * 0.2, r * 0.2, 1, h + drum * 0.25, Math.min(0.9, r * 0.2), drum * 0.6, f, t); } }
    for (const Q of S.cube || []) { const [x, n, w, H, r] = Q, q = frameOf(x, n, bx[4]); setHeight(H + r); addBox(B.wallL, q, -w / 2, w / 2, -w / 2, w / 2, 0, H, wc, f, t, 1); revolve(B.roofF, x, -n, domeProfile(r, r * 0.85, H, 0.2), 14, C('#b4b8b8'), f, t); openings(q, 'a', -w / 2, -0.6, 0.6, 1, 0, 1, 2, f, t); }
    for (const T of S.tower || []) tower(T, bx[4], wc, f, t);
    for (const M of S.min || []) minaret(M, f, t);
  }
  return (id, ring, f, t) => { const S = WORSHIP[id]; if (!S) return false; for (const q of S.parts || [S]) one(q, ring, f, t); return true; };
}
