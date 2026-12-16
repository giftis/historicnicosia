// Round 31: the Silihtar aqueduct (1801 to 1803; one account says 18th century). Two stretches of about 50 m still stand: their lines are taken from the map and checked on the air photo of 2014
// (by the Podocattaro bastion, and beside the Famagusta Gate). They lie in one line along the inside of the walls, so the stretch between them is drawn too, until about 1900: that part is a reconstruction.
// The further run to the Kyrenia Gate is only known from one sentence and is not drawn. Height and width of the arches are estimates.
export const SOUTH = [[520.4, -306], [534, -281.7], [547.4, -262.9]], NORTH = [[660.2, -17], [673.1, 17.8], [680.3, 26.9], [680.6, 31.3]], LINK = [[547.4, -262.9], [585, -190], [622, -108], [660.2, -17]];
export function buildAqueduct(B, C, f, t) {
  const wall = C('#e9dcc0'), top = C('#d8cbb0'), W = 1.0, H = 4.7, BAY = 4.4, HALF = 1.45, SPR = 1.9, RISE = 1.75, N = 6;
  const run = (P, f, t) => {
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1], n = Math.max(1, Math.round(L / BAY)), bay = L / n;
    const at = (s) => { let i = 1; while (i < P.length - 1 && S[i] < s) i++; const l = S[i] - S[i - 1] || 1, u = (s - S[i - 1]) / l, dx = (P[i][0] - P[i - 1][0]) / l, dn = (P[i][1] - P[i - 1][1]) / l; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, dx, dn]; };
    const V = (s, side, y) => { const q = at(s); return [q[0] - q[3] * side * W / 2, y, -(q[1] + q[2] * side * W / 2)]; }, nor = (s, side) => { const q = at(s); return [-q[3] * side, 0, -(q[2] * side)]; };
    const arch = (u) => SPR + RISE * Math.pow(Math.max(0, 1 - Math.abs(u)), 0.62); // pointed, u = -1..1 across the opening
    for (let b = 0; b < n; b++) { const s0 = b * bay, c = s0 + bay / 2, a0 = c - HALF, a1 = c + HALF, s1 = s0 + bay;
      for (const side of [-1, 1]) { const quad = (x0, x1, y00, y01, y1) => B.wallL.face([V(x0, side, y00), V(x1, side, y01), V(x1, side, y1), V(x0, side, y1)], nor((x0 + x1) / 2, side), [[x0, y00], [x1, y01], [x1, y1], [x0, y1]], wall, f, t);
        quad(s0, a0, 0, 0, H); quad(a1, s1, 0, 0, H); for (let i = 0; i < N; i++) { const u0 = -1 + 2 * i / N, u1 = -1 + 2 * (i + 1) / N; quad(c + u0 * HALF, c + u1 * HALF, arch(u0), arch(u1), H); } }
      for (const [x, d] of [[a0, 1], [a1, -1]]) { const q = at(x); B.wallL.face([V(x, -1, 0), V(x, 1, 0), V(x, 1, SPR), V(x, -1, SPR)], [q[2] * d, 0, -q[3] * d], [[0, 0], [W, 0], [W, SPR], [0, SPR]], wall, f, t); } // the inner sides of the piers
      for (let i = 0; i < N; i++) { const u0 = -1 + 2 * i / N, u1 = -1 + 2 * (i + 1) / N, x0 = c + u0 * HALF, x1 = c + u1 * HALF; B.wallL.face([V(x0, -1, arch(u0)), V(x1, -1, arch(u1)), V(x1, 1, arch(u1)), V(x0, 1, arch(u0))], [0, -1, 0], [[x0, 0], [x1, 0], [x1, W], [x0, W]], top, f, t); }
      const o = (s, side, y) => { const q = at(s); return [q[0] - q[3] * side * (W / 2 + 0.12), y, -(q[1] + q[2] * side * (W / 2 + 0.12))]; }; B.roofF.face([o(s0, -1, H + 0.22), o(s1, -1, H + 0.22), o(s1, 1, H + 0.22), o(s0, 1, H + 0.22)], [0, 1, 0], null, top, f, t); for (const side of [-1, 1]) B.wallL.face([o(s0, side, H - 0.06), o(s1, side, H - 0.06), o(s1, side, H + 0.22), o(s0, side, H + 0.22)], nor(c, side), [[s0, 0], [s1, 0], [s1, 0.28], [s0, 0.28]], top, f, t); } // the water channel: a slightly wider course on top
  };
  run(SOUTH, f, t); run(NORTH, f, t); run(LINK, f, 1900);
}
