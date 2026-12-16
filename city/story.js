// Story mode (round 9): a guided flight of about three minutes through the city, with smooth camera moves, year changes and short captions at the bottom.
// EVERYTHING you may want to edit is in SHOTS below (one table). Captions are never written here: they are looked up word for word in history.json (events, eras, lost)
// or voices.json (quotes) by id, shortened only by cutting whole sentences (`sent: [0, 1]`), and shown with their status label (and author and year for quotes).
// Positions: ['centre'|'sophia'|'bastion'|'buffer'|'ledra'|'mainroad'|'eleftheria', r, s, h] = anchor + r metres along the anchor's out-direction + s metres to its right
//   + h metres ABOVE THE GROUND (for the camera and for the point it looks at), or ['world', x, h, z]. Anchors are resolved by city.js (ctx.anchors).
// year: [[seconds, year], ...] smooth between points. form: the city assembles out of the void (like the intro) over the shot.
const A = (a, r, s, h) => [a, r, s, h], Wd = (x, h, z) => ['world', x, h, z];
import { blendPose, glide, tripTime } from './flight.js?v=2612161115';
export const SHOTS = [
  { id: 'before-ledra', title: 'Before Ledra: the hill', dur: 5, year: [[0, -2500]],
    path: [{ p: Wd(-1010, 80, 1290), t: Wd(-766, 4, 1028) }, { p: Wd(-930, 55, 1215), t: Wd(-766, 4, 1028) }],
    captions: [{ at: 0.3, dur: 4.4, ev3: 'ev-before-ledra' }] },
  { id: 'forming', title: 'The void, and the city forming', dur: 8, form: true, year: [[0, -672], [8, 1250]],
    path: [{ p: A('centre', 900, 300, 700), t: A('centre', 0, 0, 0) }, { p: A('centre', 520, 140, 300), t: A('centre', -40, -60, 10) }],
    captions: [{ at: 0.6, dur: 7, event: 'ev-672' }] },
  { id: 'flood1330', title: '1330: the river floods the town', dur: 17, year: [[0, 1330.86]], scene: 'ev-1330', sceneT: [[0, 4], [17, 22]], // the water, the trees and the rain of the event's own scene (city/scenes.js)
    path: [{ p: A('bridge', 190, 30, 85), t: A('bridge', -20, 0, 4) }, { p: A('bridge', 120, 85, 52), t: A('bridge', 0, 0, 4) }, { p: A('bridge', 240, 210, 150), t: A('bridge', 20, 0, 4) }],
    captions: [{ at: 1.6, dur: 8.2, event: 'ev-1330', sent: [0, 1] }, { at: 10, dur: 6.4, event: 'ev-1330', sent: [2] }] },
  { id: 'lusignan', title: 'The Lusignan city, about 1450', dur: 17, year: [[0, 1448], [17, 1456]],
    path: [{ at: 0, p: A('centre', -350, 950, 1500), t: A('centre', -300, 0, 0) }, { at: 0.4, p: A('sophia', 330, 220, 190), t: A('sophia', 0, 0, 10) }, { at: 1, p: A('sophia', 105, -70, 42), t: A('sophia', 0, 0, 16) }], // starts wide: a medieval wall wider than the Venetian circle must fit
    captions: [{ at: 0.4, dur: 5.6, event: 'ev1326' }, { at: 7, dur: 8.5, lost: 'lusignan-walls', sent: [0] }] },
  { id: 'venetian', title: '1567: the suburbs dissolve, the walls and the dry ditch appear', dur: 21, year: [[0, 1564.5], [2, 1564.5], [14, 1570.5], [21, 1570.5]],
    path: [{ at: 0, p: A('centre', -500, 800, 1350), t: A('centre', -350, 0, 0) }, { at: 0.38, p: A('bastion', 170, 80, 70), t: A('bastion', -40, 0, 8) }, { at: 0.68, p: A('bastion', 40, 12, 18), t: A('bastion', -150, 0, 8) }, { at: 1, p: A('bastion', -90, 0, 16), t: A('bastion', -300, 0, 10) }],
    captions: [{ at: 1.2, dur: 10.4, event: 'ev1567', sent: [0, 1], facts: ['fact-e-1567a', 'fact-e-1567b'] }, { at: 12.4, dur: 8, event: 'ev1567', sent: [2] }] },
  { id: 'siege', title: '1570: the siege, seen over the southern front', dur: 10, year: [[0, 1570.6], [9, 1570.69], [10, 1570.69]],
    path: [{ p: Wd(-420, 40, 1080), t: Wd(-250, 14, 650) }, { p: Wd(-40, 28, 1010), t: Wd(200, 14, 640) }, { p: Wd(380, 36, 930), t: Wd(520, 14, 480) }],
    captions: [{ at: 0.3, dur: 9.4, ev3: 'ev-siege-fall' }] },
  { id: 'garden', title: '1631: a garden of date palms', dur: 9, year: [[0, 1631]],
    path: [{ p: Wd(440, 3.5, -372), t: Wd(452, 1.6, -393) }, { p: Wd(446, 3.2, -382), t: Wd(455, 2.2, -404) }],
    captions: [{ at: 0.5, dur: 8, voice: { year: 1631, author: 'Stochove' } }] },
  { id: 'street1806', title: '1806: a street of mud brick and flat roofs', dur: 9, year: [[0, 1806]],
    path: [{ p: Wd(80.3, 2.6, 194.9), t: Wd(109.9, 2.6, 200.1) }, { p: Wd(100, 2.7, 198), t: Wd(130, 3.0, 203) }],
    captions: [{ at: 0.5, dur: 8, voice: { year: 1806, author: 'Ali Bey', topic: 'street-life' } }] },
  { id: 'flood1859', title: '1859: the river comes in through the gate', dur: 18, year: [[0, 1859.82]], scene: 'ev-1859', sceneT: [[0, 8], [18, 28]],
    path: [{ p: A('paphosGate', 330, -40, 160), t: A('paphosGate', 60, 0, 4) }, { p: A('paphosGate', 115, 42, 58), t: A('paphosGate', 0, 0, 6) }, { p: A('paphosGate', 60, 120, 150), t: A('paphosGate', -190, 0, 4) }],
    captions: [{ at: 1.8, dur: 8, event: 'ev-1859', sent: [0, 1] }, { at: 10, dur: 7.4, event: 'ev-1859', sent: [2, 3] }] },
  { id: 'suburbs', title: '1878 to 1930: the first suburbs', dur: 11, year: [[0, 1878], [10.5, 1930]],
    path: [{ p: A('centre', 1500, -900, 800), t: A('centre', 0, 0, 0) }, { p: A('centre', 1400, 900, 750), t: A('centre', 0, 0, 0) }],
    captions: [{ at: 0.4, dur: 5, event: 'ev1878' }, { at: 5.6, dur: 5, era: 'British rule', sent: [0] }] },
  { id: 'division', title: '1960 and 1974', dur: 29, year: [[0, 1960], [4.6, 1960.4], [6.4, 1974], [29, 1974]],
    path: [{ p: A('buffer', 700, -300, 380), t: A('buffer', 0, 0, 10) }, { p: A('buffer', 380, 120, 170), t: A('buffer', 0, 0, 10) }],
    captions: [{ at: 0.4, dur: 4.2, event: 'ev1960', sent: [0, 1] }, { at: 5.0, dur: 16.5, event: 'ev1974' }, { at: 21.9, dur: 6.6, era: 'Divided city', sent: [1] }] },
  { id: 'crossing-2003', title: '2003: the first crossing', dur: 9, year: [[0, 2003], [9, 2003.4]],
    path: [{ p: A('buffer', -420, 110, 95), t: A('buffer', 0, 0, 10) }, { p: A('buffer', 60, 100, 75), t: A('buffer', 0, 0, 10) }],
    captions: [{ at: 1.2, dur: 7.4, event: 'ev2003' }] },
  { id: 'crossing-2008', title: '2008: Ledra Street', dur: 9, year: [[0, 2008]],
    path: [{ p: A('ledra', 120, 14, 22), t: A('ledra', -30, 0, 3) }, { p: A('ledra', 40, 3, 3.2), t: A('ledra', -70, 0, 3) }],
    captions: [{ at: 1.6, dur: 7, event: 'ev2008' }] },
  { id: 'today', title: 'Today: movement is illustrative', dur: 8, year: [[0, 2026]],
    path: [{ p: A('mainroad', -30, 3, 2.4), t: A('mainroad', 40, 0, 2.8) }, { p: A('mainroad', 8, 3, 2.4), t: A('mainroad', 80, 0, 3) }],
    captions: [{ at: 0.4, dur: 7.2, event: 'ev2021' }] },
  { id: 'pullback', title: 'The whole city', dur: 11, year: [[0, 2026]],
    path: [{ p: A('centre', 260, 60, 120), t: A('centre', -60, 0, 8) }, { p: A('centre', 760, 420, 430), t: A('centre', -20, 0, 5) }, { p: A('centre', 1250, -120, 760), t: A('centre', 0, 0, 0) }], // ends over the middle of the city, not out in the fog
    captions: [{ at: 3, dur: 7.4, note: 'Click any landmark to see its sources. Dates of ordinary houses are estimates.' }] },
];
export const LEAVE_NOTE = 'Story ended';

const STATUS = { verified: 'Verified', 'single-source': 'One source', disputed: 'Sources disagree', conjectural: 'Reconstruction', unverified: 'Not yet sourced' };
const fmtYear = (y) => { y = y > 0 ? Math.floor(y + 1e-9) : Math.round(y); return y <= 0 ? (-y || 1) + ' BC' : 'AD ' + y; };
const sentences = (t) => String(t).split(/(?<=[.!?])\s+(?=[A-Z0-9'"(])/);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

// Resolve one caption reference against the data. Returns { label, status, text, by, quote } or null (and the reason in `miss`).
export function resolveCaption(c, data) {
  const { hist, voices, srcs } = data; data = data || {}; const pick = (txt) => c.sent ? c.sent.map((i) => sentences(txt)[i]).filter(Boolean).join(' ') : String(txt);
  if (c.event) { const e = (hist.events || []).find((x) => x.id === c.event); if (!e) return { miss: 'event ' + c.event };
    // acts: [...] on a caption = judge only the facts behind the sentences shown (weakest wins), not the whole event
    const RANK = ['verified', 'single-source', 'disputed', 'conjectural', 'unverified'];
    const es = c.facts && srcs ? c.facts.map((i) => (srcs[i] ? srcs[i].status : 'unverified')).sort((a, b) => RANK.indexOf(b) - RANK.indexOf(a))[0] : e.status;
    return { status: es, label: STATUS[es] || STATUS.unverified, text: pick(e.text), by: (e.date_label || fmtYear(e.year)), kind: 'event' }; }
  if (c.era) { const e = (hist.eras || []).find((x) => x.name === c.era); if (!e) return { miss: 'era ' + c.era };
    return { status: e.status, label: STATUS[e.status] || STATUS.unverified, text: pick(e.text), by: e.name + ', ' + fmtYear(e.from) + ' to ' + (e.to >= 2026 ? 'today' : fmtYear(e.to)), kind: 'era' }; }
  if (c.lost) { const e = (hist.lost || {})[c.lost] || (hist.lines || {})[c.lost]; if (!e) return { miss: 'lost ' + c.lost };
    return { status: e.status, label: STATUS[e.status] || STATUS.unverified, text: pick(e.text), by: e.name + (e.date_label ? ', ' + e.date_label : ''), kind: 'lost' }; }
  if (c.voice) { const v = (voices || []).find((x) => x.year === c.voice.year && x.author === c.voice.author && (!c.voice.topic || x.topic === c.voice.topic)); if (!v) return { miss: 'voice ' + JSON.stringify(c.voice) };
    const f = srcs && srcs[v.fact_id], st = f ? f.status : 'single-source'; // the quote's own record is not in sources.json: a single traveller's printed line is one source
    return { status: st, label: STATUS[st] || STATUS.unverified, text: pick(v.quote), by: v.author + ', ' + fmtYear(v.year) + (v.work ? ' (' + v.work + ')' : ''), kind: 'voice', quote: true }; }
  if (c.ev3) { const e = ((data.ev3 || []).find((x) => x.id === c.ev3)); if (!e) return { miss: 'event3d ' + c.ev3 }; return { status: e.status, label: STATUS[e.status] || STATUS.unverified, text: pick(e.text), by: e.date_label || fmtYear(e.year_from), kind: 'event' }; }
  if (c.note) return { status: null, label: 'Note', text: c.note, by: '', kind: 'note' };
  return { miss: 'caption' };
}

// ctx: { THREE, camera, controls, hist, voices, srcs, anchors, groundAt(x, z, year), setYear(y), setForm(k), wash(), reduced, onStart(), onEnd(), shots? }
export function createStory(ctx) {
  const { THREE, camera, controls } = ctx, shots = ctx.shots || SHOTS, reduced = !!ctx.reduced;
  const st = { active: false, paused: false, i: 0, t: 0, total: shots.reduce((a, s) => a + s.dur, 0), missing: [], caption: null };
  const V = THREE.Vector3, cur = { p: new V(), t: new V() }, from = { p: new V(), t: new V() }, tmp = { p: new V(), t: new V() };
  let root = null, el = {}, lastShot = -1, lastYear = NaN, linkT = 0, link0 = 0;
  const data = { hist: ctx.hist, voices: ctx.voices, srcs: ctx.srcs, ev3: ctx.ev3 };

  // ---- resolve a position spec to world coordinates; h is above the ground at that point
  const resolve = (spec, out, yr) => {
    if (spec[0] === 'world') { const g = ctx.groundAt ? ctx.groundAt(spec[1], spec[3], yr) : 0; return out.set(spec[1], g + spec[2], spec[3]); }
    const a = ctx.anchors[spec[0]] || ctx.anchors.centre, ox = a.ox, oz = a.oz, x = a.x + ox * spec[1] + oz * spec[2], z = a.z + oz * spec[1] - ox * spec[2];
    const g = ctx.groundAt ? ctx.groundAt(x, z, yr) : 0; return out.set(x, g + spec[3], z);
  };
  const spline = (pts, u, out) => { // Catmull-Rom through pts (V3 array), u in 0..1
    const n = pts.length; if (n === 1) return out.copy(pts[0]);
    const x = Math.min(0.9999, Math.max(0, u)) * (n - 1), i = Math.floor(x), f = x - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)], f2 = f * f, f3 = f2 * f;
    for (const k of ['x', 'y', 'z']) { const m1 = 0.22 * (p2[k] - p0[k]), m2 = 0.22 * (p3[k] - p1[k]); out[k] = (2 * f3 - 3 * f2 + 1) * p1[k] + (f3 - 2 * f2 + f) * m1 + (-2 * f3 + 3 * f2) * p2[k] + (f3 - f2) * m2; } // Hermite with a low tension: smooth, little overshoot
    return out;
  };
  const yearAt = (s, t) => { const tr = s.year; if (tr.length === 1) return tr[0][1];
    if (reduced) { let y = tr[0][1]; for (const q of tr) if (t >= q[0]) y = q[1]; return y; } // cuts: the last value reached
    if (t <= tr[0][0]) return tr[0][1]; for (let k = 0; k + 1 < tr.length; k++) if (t < tr[k + 1][0]) return tr[k][1] + (tr[k + 1][1] - tr[k][1]) * sm((t - tr[k][0]) / (tr[k + 1][0] - tr[k][0])); return tr[tr.length - 1][1]; };
  const poseAt = (s, t, p, tg) => { // camera pose at time t of shot s (reduced motion: the middle of the path, held)
    const yr = yearAt(s, t); let u = reduced ? 0.5 : ease(t / s.dur);
    if (s.path[0].at != null) { const at = s.path.map((k) => k.at); let j = 0; while (j + 2 < at.length && u >= at[j + 1]) j++; u = (j + Math.min(1, Math.max(0, (u - at[j]) / (at[j + 1] - at[j])))) / (at.length - 1); } // keys placed at chosen fractions of the shot
    const ps = s.path.map((k) => resolve(k.p, new V(), yr)), ts = s.path.map((k) => resolve(k.t, new V(), yr));
    spline(ps, u, p); spline(ts, u, tg); return yr;
  };

  // ---- interface
  function build() {
    if (root) return;
    root = document.createElement('div'); root.id = 'story'; root.hidden = true;
    root.innerHTML = '<div id="story-cap" aria-live="polite"><div class="sc-top"><span id="story-chip" class="sc-chip"></span><span id="story-title"></span></div><p id="story-text"></p><p id="story-by"></p></div>' +
      '<div id="story-ctl"><button id="story-prev" type="button" aria-label="Previous shot">&#9198;</button><button id="story-pause" type="button" aria-label="Pause">&#10074;&#10074;</button>' +
      '<button id="story-next" type="button" aria-label="Next shot">&#9197;</button><div id="story-prog"></div><button id="story-leave" type="button" aria-label="Leave the story">Leave &times;</button></div>';
    document.body.appendChild(root);
    for (const id of ['cap', 'chip', 'title', 'text', 'by', 'prev', 'pause', 'next', 'prog', 'leave']) el[id] = root.querySelector('#story-' + id);
    shots.forEach((s, k) => { const b = document.createElement('i'); b.title = s.title; b.onclick = () => seek(k, 0); el.prog.appendChild(b); });
    el.prev.onclick = () => seek(Math.max(0, st.i - (st.t > 2 ? 0 : 1)), 0); el.next.onclick = () => next();
    el.pause.onclick = () => pause(!st.paused); el.leave.onclick = () => stop();
  }
  function showCaption(c) {
    st.caption = c; if (!c) { el.cap.classList.remove('on'); return; }
    el.chip.textContent = c.label; el.chip.className = 'sc-chip st-' + (c.status || 'note');
    el.text.innerHTML = c.quote ? '&ldquo;' + esc(c.text) + '&rdquo;' : esc(c.text); el.by.textContent = c.by || ''; el.cap.classList.add('on');
  }
  function resolveAll() { st.missing = []; for (const s of shots) for (const c of s.captions) { c._r = resolveCaption(c, data); if (c._r.miss) st.missing.push(c._r.miss); } }
  function applyFrame() {
    const s = shots[st.i]; if (!s) return;
    if (st.i !== lastShot) { // new shot: remember where the camera is, start the blend, cut or wash
      from.p.copy(camera.position); from.t.copy(cur.t.lengthSq() ? cur.t : controls.target); lastShot = st.i; linkT = -1;
      if (!reduced && ctx.wash && !s.form) ctx.wash();
      el.title.textContent = s.title; [...el.prog.children].forEach((b, k) => { b.className = k < st.i ? 'done' : k === st.i ? 'now' : ''; });
    }
    const yr = poseAt(s, Math.max(0, st.t), tmp.p, tmp.t); if (linkT < 0) { linkT = reduced ? 0 : tripTime(from.p, from.t, tmp.p, tmp.t, 2); st.t = link0 = -Math.max(0, linkT - 1.2); } // round 16: the way to a shot takes as long as it needs and rises over the town (city/flight.js); the shot's own clock starts (0) when the camera has almost arrived
    if (linkT > 0 && st.t < link0 + linkT) blendPose(from.p, from.t, tmp.p, tmp.t, glide((st.t - link0) / linkT), cur.p, cur.t); else { cur.p.copy(tmp.p); cur.t.copy(tmp.t); }
    if (ctx.sceneFx) { if (s.scene) { const q = s.sceneT, x = Math.min(1, Math.max(0, st.t) / q[q.length - 1][0]); ctx.sceneFx(s.scene, q[0][1] + (q[q.length - 1][1] - q[0][1]) * x); } else ctx.sceneFx(null); }
    const g = ctx.groundAt ? ctx.groundAt(cur.p.x, cur.p.z, yr) : 0; if (cur.p.y < g + 1.7) cur.p.y = g + 1.7;
    camera.position.copy(cur.p); controls.target.copy(cur.t); camera.lookAt(cur.t);
    if (Math.abs(yr - lastYear) > 0.004 || !(lastYear === lastYear)) { lastYear = yr; ctx.setYear(yr); }
    if (ctx.setForm) ctx.setForm(s.form ? Math.min(1, Math.max(0, st.t) / (s.dur * 0.9)) : 1);
    let cap = null; for (const c of s.captions) if (st.t >= c.at && st.t < c.at + c.dur && c._r && !c._r.miss) cap = c._r;
    if (cap !== st.caption) showCaption(cap);
  }
  function start(i = 0, frac = 0) {
    build(); resolveAll();
    if (!st.active) { st.active = true; ctx.onStart && ctx.onStart(); root.hidden = false; document.body.classList.add('storying'); cur.t.copy(controls.target); lastShot = -1; lastYear = NaN; }
    st.paused = false; el.pause.innerHTML = '&#10074;&#10074;'; seek(i, frac);
  }
  function seek(i, frac) { st.i = Math.min(shots.length - 1, Math.max(0, i)); st.t = Math.min(shots[st.i].dur - 0.001, Math.max(0, frac * shots[st.i].dur)); if (frac > 0) { lastShot = st.i; linkT = 0; from.p.copy(camera.position); from.t.copy(controls.target); } st.caption = undefined; lastYear = NaN; applyFrame(); }
  function next() { if (st.i + 1 >= shots.length) return stop(); seek(st.i + 1, 0); }
  function pause(v) { st.paused = !!v; if (el.pause) { el.pause.innerHTML = st.paused ? '&#9654;' : '&#10074;&#10074;'; el.pause.setAttribute('aria-label', st.paused ? 'Play' : 'Pause'); } }
  function stop() {
    if (!st.active) return; st.active = false; root.hidden = true; document.body.classList.remove('storying'); showCaption(null);
    if (ctx.setForm) ctx.setForm(1); lastShot = -1; ctx.onEnd && ctx.onEnd();
  }
  function advance(dt) { // virtual time: used by update() and by scripted tests
    if (!st.active) return; st.t += dt;
    while (st.active && st.t >= shots[st.i].dur) { const over = st.t - shots[st.i].dur; if (st.i + 1 >= shots.length) { stop(); return; } st.i++; st.t = over; }
    applyFrame();
  }
  function update(dt) { if (st.active && !st.paused) advance(Math.min(dt, 0.1)); else if (st.active) applyFrame(); }
  // keys and wheel
  addEventListener('keydown', (e) => { if (!st.active) return; if (e.code === 'Escape') { e.preventDefault(); stop(); } else if (e.code === 'Space') { e.preventDefault(); pause(!st.paused); } else if (e.code === 'ArrowRight') next(); else if (e.code === 'ArrowLeft') seek(Math.max(0, st.i - (st.t > 2 ? 0 : 1)), 0); });
  addEventListener('wheel', () => { if (st.active) stop(); }, { passive: true, capture: true });
  const api = { get active() { return st.active; }, get paused() { return st.paused; }, get shot() { return st.i; }, get t() { return st.t; }, total: st.total, shots, start, stop, pause, next, prev: () => seek(Math.max(0, st.i - 1), 0), seek, advance, update, resolveAll,
    info: () => ({ active: st.active, paused: st.paused, shot: st.i, id: shots[st.i] && shots[st.i].id, t: +st.t.toFixed(2), total: st.total, year: lastYear, missing: st.missing, caption: st.caption ? { label: st.caption.label, text: st.caption.text, by: st.caption.by } : null }),
    captionsReport: () => { resolveAll(); return shots.map((s) => ({ id: s.id, dur: s.dur, caps: s.captions.map((c) => (c._r.miss ? 'MISSING ' + c._r.miss : c._r.label + ' | ' + c._r.text + ' | ' + c._r.by)) })); } };
  return api;
}

