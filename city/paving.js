// Round 9: which streets are the pedestrian streets of the old centre (Ledra Street, Onasagorou Street): pale stone paving from 1990. Other streets: asphalt with pavements.
// The two centre lines are the same approximate ones life.js uses for pedestrian-only streets (lon, lat). They are an approximation, not a survey.
const PED_LL = [[[33.3609, 35.1722], [33.3613, 35.1746]], [[33.3600, 35.1729], [33.3640, 35.1727]]];
export const T_PEDESTRIAN = 1990;
export const T_ASPHALT_MINOR = 1950;
export const PAVEMENT_FROM = 1950;

export function makePedTest(centre) {
  const lon0 = centre[0], lat0 = centre[1], KX = 111320.0 * Math.cos(lat0 * Math.PI / 180), KY = 110574.0;
  const segs = PED_LL.map((s) => s.map((p) => [(p[0] - lon0) * KX, (p[1] - lat0) * KY])); // (x, north)
  const dSeg = (px, py, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], l2 = vx * vx + vy * vy; let t = l2 > 0 ? ((px - a[0]) * vx + (py - a[1]) * vy) / l2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - a[0] - vx * t, py - a[1] - vy * t); };
  return (pts) => { let n = 0; for (const p of pts) for (const s of segs) if (dSeg(p[0], p[1], s[0], s[1]) < 12) { n++; break; } return pts.length > 1 && n >= pts.length * 0.5; };
}
