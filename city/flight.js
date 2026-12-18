// Round 16: one way of moving the camera for the whole app (events, landmarks, story, recentre).
// A pose is taken apart into what the eye understands: the point looked at, the distance, the direction and the height angle.
// Round 52: the path follows "Smooth and efficient zooming and panning" (van Wijk and Nuij, 2003). Between places that are near each other the camera glides
// along without climbing; on a long way it climbs until both places are in the picture, travels there, and comes down again. Before, it climbed for 100 metres and stayed too low for 600.
export function splitPose(p, t, o = {}) { const x = p.x - t.x, y = p.y - t.y, z = p.z - t.z, d = Math.hypot(x, y, z) || 1; o.x = t.x; o.y = t.y; o.z = t.z; o.d = d; o.a = Math.atan2(x, z); o.e = Math.asin(Math.max(-1, Math.min(1, y / d))); return o; }
const A = {}, B = {}, turn = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
const CEIL = 1300; // metres: above this the town is lost in the mist
function zoomPan(w0, w1, pan, k, o) { // o.u: how much of the way is done (0..1), o.w: distance of the camera
  const lin = Math.exp(Math.log(w0) + (Math.log(w1) - Math.log(w0)) * k); if (pan < 1) { o.u = k; o.w = lin; return o; }
  const q = Math.max(0, Math.min(1, (pan / ((w0 + w1) / 2) - 1.5) / 5)), r2 = Math.min(0.12 + 0.8 * q * q * (3 - 2 * q), 2 * CEIL / pan), /* round 78: rises only on long trips */ rho = Math.sqrt(r2), r4 = r2 * r2;
  const b0 = (w1 * w1 - w0 * w0 + r4 * pan * pan) / (2 * w0 * r2 * pan), b1 = (w1 * w1 - w0 * w0 - r4 * pan * pan) / (2 * w1 * r2 * pan), s0 = -Math.asinh(b0), s1 = -Math.asinh(b1), S = (s1 - s0) / rho, s = S * k;
  o.u = Math.max(0, Math.min(1, w0 / r2 * (Math.cosh(s0) * Math.tanh(rho * s + s0) - Math.sinh(s0)) / pan)); o.w = w0 * Math.cosh(s0) / Math.cosh(rho * s + s0); if (k >= 1) { o.u = 1; o.w = w1; } return o;
}
const Z = {};
export function blendPose(p0, t0, p1, t1, k, outP, outT) {
  splitPose(p0, t0, A); splitPose(p1, t1, B); const pan = Math.hypot(B.x - A.x, B.z - A.z); zoomPan(A.d, B.d, pan, k, Z);
  const lin = Math.exp(Math.log(A.d) + (Math.log(B.d) - Math.log(A.d)) * k), up = Math.max(0, Math.log(Z.w / lin)), e0 = A.e + (B.e - A.e) * k, e = e0 + Math.min(0.42, up * 0.22) * Math.max(0, Math.min(1, (0.95 - e0) / 0.5)), a = A.a + turn(A.a, B.a) * k, c = Math.cos(e), u = Z.u;
  outT.set(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u, A.z + (B.z - A.z) * u); outP.set(outT.x + Math.sin(a) * c * Z.w, outT.y + Math.sin(e) * Z.w, outT.z + Math.cos(a) * c * Z.w);
}
/** How long a trip should take (seconds): measured by how much the picture changes, so that near and far trips feel equally calm. */
export function tripTime(p0, t0, p1, t1, calm = 1) { /* calm 2: the story, where nobody is in a hurry */
  splitPose(p0, t0, A); splitPose(p1, t1, B); const pan = Math.hypot(B.x - A.x, B.z - A.z), o = {}; let L = 0, u = 0, w = A.d; for (let i = 1; i <= 20; i++) { zoomPan(A.d, B.d, pan, i / 20, o); L += Math.hypot((o.u - u) * pan * 1.2 / ((o.w + w) / 2), Math.log(o.w / w)); u = o.u; w = o.w; }
  return Math.min(3.8 + 2.6 * calm, Math.max(1.6, 1.3 + (L * 0.78 + Math.abs(turn(A.a, B.a)) * 1.1) * calm)); }
export const glide = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * k * (k * (k * 6 - 15) + 10); }; // starts and ends at rest, without a jerk
