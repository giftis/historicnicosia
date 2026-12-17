// Story mode (round 18): a guided flight through the city, scene by scene. A shot with `ev` plays the scene of that event (the same one that opens when the event is chosen in the
// timeline): its camera places, its sentences, its building site, flood or people. So what the caption says is what the camera shows. A shot with `path` has its own camera:
// positions ['world', x, height above ground, z] (z = minus north). Captions are never written here: they come word for word from the events, eras or voices by id.
// year: [[seconds, year], ...]; without it the year of the event. The city follows the year as a short time-lapse (moveYear in city.js).
const Wd = (x, h, z) => ['world', x, h, z];
import { blendPose, glide, tripTime } from './flight.js?v=2612172249';
export const SHOTS = [
  { id: 'ledra', title: 'Before Nicosia: the hill of Ledra', ev: 'ev-ledra-prism', dur: 15, year: [[0, -2500], [5, -2500], [10, -672]], captions: [{ at: 0, dur: 6.8, ev3: 'ev-before-ledra', sent: [0] }, { at: 7, dur: 7.8, ev3: 'ev-ledra-prism', sent: [0] }] },
  { id: 'capital', title: 'A town by the river becomes the capital', dur: 12, year: [[0, 330], [10, 1050]],
    path: [{ p: Wd(-260, 300, 560), t: Wd(-40, 0, -20) }, { p: Wd(60, 190, 360), t: Wd(-30, 0, -60) }], captions: [{ at: 0.2, dur: 11.4, event: 'ev965' }] },
  { id: 'lusignan', title: '1192: the Lusignan kings', ev: 'ev1192' }, // round 25: five more chapters, so that no period is left out
  { id: 'cathedral', title: '1209 to 1326: St Sophia', ev: 'ev-1326', dur: 17, year: [[0, 1208], [2, 1210], [4.5, 1262], [8, 1270], [9.5, 1320], [13, 1326.9]], captions: [{ at: 0, dur: 7.4, event: 'ev1209' }, { at: 7.6, dur: 9.2, event: 'ev1326' }] },
  { id: 'flood1330', title: '1330: the river floods the town', ev: 'ev-1330' },
  { id: 'wall1375', title: 'About 1375: a wall round the city', ev: 'ev-1375', dur: 13 },
  { id: 'venice1489', title: '1489: Venice takes over', ev: 'ev1489' },
  { id: 'walls1567', title: '1567: Venice builds new walls', ev: 'ev-1567-works', dur: 14 },
  { id: 'siege', title: '1570: the siege', ev: 'ev-siege-trenches' },
  { id: 'fall', title: '9 September 1570', ev: 'ev-siege-fall' },
  { id: 'mosque1570', title: '1570: the cathedral becomes a mosque', ev: 'ev-n-1570-selimiye-friday' },
  { id: 'han', title: '1572: the B\u00fcy\u00fck Han', ev: 'ev-1572-han', dur: 14.5 },
  { id: 'square1631', title: '1631: the square before the palace', ev: 'ev-n-1631-stochove', dur: 11 },
  { id: 'bazaar1769', title: '1769: the bazaar', ev: 'ev-n-1769-mariti-bazaar', dur: 11 },
  { id: 'flood1859', title: '1859: the river comes in through the gate', ev: 'ev-1859' },
  { id: 'british1878', title: '1878: the British arrive', ev: 'ev-1878-british' },
  { id: 'cutting', title: '1879: a way through the walls', ev: 'ev-1879-cutting', dur: 13 },
  { id: 'railway', title: '1905: the railway from Famagusta', ev: 'ev-1905-railway', dur: 14 },
  { id: 'suburbs', title: '1905 to 1955: the city grows beyond its walls', dur: 12, year: [[0, 1906], [10.5, 1955]],
    path: [{ p: Wd(-900, 640, 1150), t: Wd(-250, 0, 150) }, { p: Wd(-250, 560, 1250), t: Wd(-150, 0, 150) }], captions: [{ at: 0.2, dur: 11.4, era: 'British rule', sent: [1, 3] }] },
  { id: 'independence', title: '1960: independence', ev: 'ev-1960' },
  { id: 'line1963', title: '1963: a line across the city', ev: 'ev-1963' },
  { id: 'zone1974', title: '1974', ev: 'ev-1974' },
  { id: 'crossing2003', title: '2003: the first crossing', ev: 'ev-2003', dur: 10 },
  { id: 'crossing2008', title: '2008: Ledra Street', ev: 'ev-2008', dur: 10 },
  { id: 'eleftheria', title: '2021: Eleftheria Square', ev: 'ev2021', dur: 11 },
  { id: 'today', title: 'Today', dur: 11, year: [[0, 2026]],
    path: [{ p: Wd(-560, 150, 760), t: Wd(-380, 0, 250) }, { p: Wd(-330, 360, 1010), t: Wd(-130, 0, 40) }, { p: Wd(-80, 440, 1040), t: Wd(-110, 0, -30) }], captions: [{ at: 0.6, dur: 10, note: 'Click any landmark to see its sources. Dates of ordinary houses are estimates.' }] },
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
  const st = { active: false, paused: false, i: 0, t: 0, total: shots.reduce((a, s) => a + (s.dur || 20), 0), missing: [], caption: null };
  const V = THREE.Vector3, cur = { p: new V(), t: new V() }, from = { p: new V(), t: new V() }, tmp = { p: new V(), t: new V() };
  let root = null, el = {}, lastShot = -1, lastYear = NaN, linkT = 0, link0 = 0, first = false, labelled = false, liftL = null, liftS = null;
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
  const yearAt = (s, t) => { const tr = s.year || [[0, s._y]]; if (tr.length === 1) return tr[0][1];
    if (reduced) { let y = tr[0][1]; for (const q of tr) if (t >= q[0]) y = q[1]; return y; } // cuts: the last value reached
    if (t <= tr[0][0]) return tr[0][1]; for (let k = 0; k + 1 < tr.length; k++) if (t < tr[k + 1][0]) return tr[k][1] + (tr[k + 1][1] - tr[k][1]) * sm((t - tr[k][0]) / (tr[k + 1][0] - tr[k][0])); return tr[tr.length - 1][1]; };
  // ---- a shot that plays the scene of an event
  const toPose = (c, yr, turn, p, t) => { const h = (c.heading + turn) * Math.PI / 180, g = ctx.groundAt ? ctx.groundAt(c.x, -c.n, yr) : 0; t.set(c.x, g + (c.up || 2), -c.n); p.set(c.x - Math.sin(h) * c.dist, g + c.height, -(c.n - Math.cos(h) * c.dist)); };
  const qa = { p: new V(), t: new V() }, qb = { p: new V(), t: new V() };
  function evPose(s, t, p, tg) { // the camera places of the scene, one after the other, with a slow turn all the time
    const S = s._steps, yr = yearAt(s, t); let i = S.length - 1; while (i > 0 && S[i].at > t) i--; let a = i; while (a > 0 && !S[a].cam) a--; const turn = reduced ? 0 : 1.3 * Math.max(0, t), T = 3.4; toPose(S[a].cam, yr, turn, p, tg);
    if (a === i && i > 0 && t < S[i].at + T && !reduced) { let b = i - 1; while (b > 0 && !S[b].cam) b--; toPose(S[b].cam, yr, turn, qa.p, qa.t); qb.p.copy(p); qb.t.copy(tg); blendPose(qa.p, qa.t, qb.p, qb.t, glide((t - S[i].at) / T), p, tg); }
    return yr; }
  const HOME = { x: -110, n: 30, dist: 1010, height: 440, heading: 2 };
  function prepare(s) { // asks the scene for its steps (that also decides who appears), once per start of the shot
    if (!s.ev) return; const d = ctx.director && ctx.director.scenes.get(s.ev), e = (ctx.ev3 || []).find((q) => q.id === s.ev); if (!d || !e) { st.missing.push('scene ' + s.ev); s._steps = [{ at: 0, text: '', cam: HOME }]; s.dur = s.dur || 8; s._y = 2026; return; }
    s._y = e.show_year; if (ctx.setYear) { lastYear = yearAt(s, 0); ctx.setYear(lastYear); } const S = (typeof d.steps === 'function' ? d.steps() : d.steps).filter((q, i) => i === 0 || !s.dur || q.at < s.dur - 2.5); s._steps = S.map((q) => Object.assign({}, q, { cam: q.cam && !q.cam.overview ? q.cam : q.cam ? HOME : null })); if (!s._steps[0].cam) s._steps[0].cam = HOME; s.dur = s.dur || d.dur; s._labels = S[0].labels;
    if (!s.captions || s._auto) { s._auto = true; s.captions = S.map((q, i) => ({ at: q.at, dur: (i + 1 < S.length ? S[i + 1].at : s.dur) - q.at - 0.15, _r: { status: e.status, label: STATUS[e.status] || STATUS.unverified, text: q.text, by: e.date_label || fmtYear(e.year_from), kind: 'event' } })); }
  }
  const poseAt = (s, t, p, tg) => { if (s.ev) return evPose(s, t, p, tg); // camera pose at time t of shot s (reduced motion: the middle of the path, held)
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
  function resolveAll() { st.missing = []; for (const s of shots) if (!s._auto) for (const c of s.captions || []) { c._r = resolveCaption(c, data); if (c._r.miss) st.missing.push(c._r.miss); } }
  function applyFrame() {
    const s = shots[st.i]; if (!s) return;
    if (st.i !== lastShot) { // new shot: remember where the camera is, start the blend, cut or wash
      from.p.copy(camera.position); from.t.copy(cur.t.lengthSq() ? cur.t : controls.target); lastShot = st.i; linkT = -1; labelled = false; prepare(s); st.total = shots.reduce((a, q) => a + (q.dur || 20), 0);
      el.title.textContent = s.title; [...el.prog.children].forEach((b, k) => { b.className = k < st.i ? 'done' : k === st.i ? 'now' : ''; });
    }
    const yr = poseAt(s, Math.max(0, st.t), tmp.p, tmp.t); if (linkT < 0) { linkT = reduced ? 0 : first ? Math.min(3.2, tripTime(from.p, from.t, tmp.p, tmp.t)) : tripTime(from.p, from.t, tmp.p, tmp.t, 1.4); first = false; st.t = link0 = -Math.max(0, linkT - 1.2);
      const a0 = from.p.clone(), a1 = from.t.clone(), b0 = tmp.p.clone(), b1 = tmp.t.clone(), o = new V(), z = new V(); liftL = ctx.liftPath && linkT > 0 ? ctx.liftPath((u, out) => { blendPose(a0, a1, b0, b1, u, o, z); out.copy(o); }, yr) : null; liftS = ctx.liftPath ? ctx.liftPath((u, out) => { poseAt(s, u * s.dur, o, z); out.copy(o); }, yr) : null; } // round 16: the way to a shot takes as long as it needs and rises over the town (city/flight.js); the shot's own clock starts (0) when the camera has almost arrived
    if (liftS) tmp.p.y += liftS(Math.max(0, st.t) / s.dur);
    if (linkT > 0 && st.t < link0 + linkT) { const k = glide((st.t - link0) / linkT); blendPose(from.p, from.t, tmp.p, tmp.t, k, cur.p, cur.t); if (liftL) cur.p.y += liftL(k) * Math.sin(Math.PI * k); } else { cur.p.copy(tmp.p); cur.t.copy(tmp.t); }
    if (ctx.sceneFx) ctx.sceneFx(s.ev && ctx.director.scenes.has(s.ev) ? s.ev : null, Math.max(0, st.t));
    if (ctx.director) { const want = !!(s.ev && s._labels && st.t > -0.6 && st.t < 7); if (want !== labelled) { labelled = want; ctx.director.labels(want ? s._labels : null, yr); } }
    const g = ctx.groundAt ? ctx.groundAt(cur.p.x, cur.p.z, yr) : 0; if (cur.p.y < g + 1.7) cur.p.y = g + 1.7;
    camera.position.copy(cur.p); controls.target.copy(cur.t); camera.lookAt(cur.t);
    if (Math.abs(yr - lastYear) > 0.004 || !(lastYear === lastYear)) { lastYear = yr; ctx.setYear(yr); }
    let cap = null; for (const c of s.captions) if (st.t >= (c.at > 0 ? c.at : -1.2) && st.t < c.at + c.dur && c._r && !c._r.miss) cap = c._r;
    if (cap !== st.caption) showCaption(cap);
  }
  function start(i = 0, frac = 0) {
    build(); resolveAll();
    if (!st.active) { st.active = true; ctx.onStart && ctx.onStart(); root.hidden = false; document.body.classList.add('storying'); cur.t.copy(controls.target); lastShot = -1; lastYear = NaN; first = true; }
    st.paused = false; el.pause.innerHTML = '&#10074;&#10074;'; seek(i, frac);
  }
  function seek(i, frac) { st.i = Math.min(shots.length - 1, Math.max(0, i)); if (frac > 0) { prepare(shots[st.i]); } st.t = Math.min((shots[st.i].dur || 20) - 0.001, Math.max(0, frac * (shots[st.i].dur || 20))); if (frac > 0) { lastShot = st.i; linkT = 0; from.p.copy(camera.position); from.t.copy(controls.target); } st.caption = undefined; lastYear = NaN; applyFrame(); }
  function next() { if (st.i + 1 >= shots.length) return stop(); seek(st.i + 1, 0); }
  function pause(v) { st.paused = !!v; if (el.pause) { el.pause.innerHTML = st.paused ? '&#9654;' : '&#10074;&#10074;'; el.pause.setAttribute('aria-label', st.paused ? 'Play' : 'Pause'); } }
  function stop() {
    if (!st.active) return; st.active = false; root.hidden = true; document.body.classList.remove('storying'); showCaption(null);
    if (ctx.sceneFx) ctx.sceneFx(null); if (ctx.director) ctx.director.labels(null); labelled = false; lastShot = -1; ctx.onEnd && ctx.onEnd();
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
    captionsReport: () => { resolveAll(); return shots.map((s) => ({ id: s.id, dur: s.dur, caps: (s.captions || []).map((c) => (c._r.miss ? 'MISSING ' + c._r.miss : c._r.label + ' | ' + c._r.text + ' | ' + c._r.by)) })); } };
  return api;
}

