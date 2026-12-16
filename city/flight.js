// Round 16: one way of moving the camera for the whole app (events, landmarks, story, recentre).
// A pose is taken apart into what the eye understands: the point looked at, the distance, the direction and the height angle. These are blended, the turn
// takes the short way round, and a long trip rises first and comes down again, so the camera never cuts straight through the town.
export function splitPose(p, t, o = {}) { const x = p.x - t.x, y = p.y - t.y, z = p.z - t.z, d = Math.hypot(x, y, z) || 1; o.x = t.x; o.y = t.y; o.z = t.z; o.d = d; o.a = Math.atan2(x, z); o.e = Math.asin(Math.max(-1, Math.min(1, y / d))); return o; }
const A = {}, B = {};
export function blendPose(p0, t0, p1, t1, k, outP, outT) {
  splitPose(p0, t0, A); splitPose(p1, t1, B); let da = B.a - A.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const pan = Math.hypot(B.x - A.x, B.z - A.z), hop = Math.min(2.2, Math.max(0, pan / (A.d + B.d) - 0.25)) * 4 * k * (1 - k), d = Math.exp(Math.log(A.d) + (Math.log(B.d) - Math.log(A.d)) * k) * (1 + hop * 0.75);
  const a = A.a + da * k, e = A.e + (B.e - A.e) * k + Math.min(0.5, hop * 0.28) * Math.max(0, 0.9 - Math.max(A.e, B.e)), c = Math.cos(e);
  outT.set(A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k, A.z + (B.z - A.z) * k); outP.set(outT.x + Math.sin(a) * c * d, outT.y + Math.sin(e) * d, outT.z + Math.cos(a) * c * d);
}
/** How long a trip should take (seconds), so that near and far trips feel equally calm. */
export function tripTime(p0, t0, p1, t1, calm = 1) { /* calm 2: the story, where nobody is in a hurry */ splitPose(p0, t0, A); splitPose(p1, t1, B); let da = Math.abs(B.a - A.a) % (2 * Math.PI); if (da > Math.PI) da = 2 * Math.PI - da; const pan = Math.hypot(B.x - A.x, B.z - A.z); return Math.min(3.5 + 2.5 * calm, Math.max(1.6, 1.3 + (pan / Math.max(260, (A.d + B.d) * 0.55) + da * 1.5 + Math.abs(Math.log(B.d / A.d)) * 0.55) * calm)); }
export const glide = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * k * (k * (k * 6 - 15) + 10); }; // starts and ends at rest, without a jerk
