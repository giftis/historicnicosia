// Round 11, piece V: event scenes and the event UI for the 3D city. Standalone: no import from city.js.
//
// createEventScenes({ THREE, scene, data, groundHeight, uYear, patchMaterial, quality, oldRiver, stSophia, labelParent, domElement })
//   data       events3d.json;  oldRiver: array of polylines [[x, y(north)], ...] of the old Pedieos course (reconstruction)
//   stSophia   { x, y(north), w, d, h, rot } footprint of the cathedral (default: a box at the data point)
//   -> { update(year, time, camera), windows: { eventId: [from, to] }, stats(), dispose() }   call update() every frame
//   Builds the siege (siege.js) and the effects of effects.js: earthquakes 1267, 1303, 1491 at St Sophia; thin smoke 1373 and 1426;
//   the flood of 10 November 1330; the burning of Government House 1931; construction of the Venetian walls 1567-70.
//
// createEvents({ events, setYear, flyTo, getYear, onSelect, yearToPos, groundHeight?, windows? })
//   events     data.events;  yearToPos(year) -> 0..1 on the app's slider (nine eras of equal width)
//   setYear(y) moves the app to year y;  getYear() reads it
//   flyTo(posArr, targetArr, ms)  camera flight; both arrays are WORLD [x, y, z] (z = -north); wrap city.js flyTo to build THREE vectors
//   onSelect(ev)  called when the Sources button is pressed; open the app's sources panel for ev (ev.history_id || ev.id, ev.fact_ids)
//   -> { bar, card, nav, layout(), select(id), next(), prev(), clear(), tick(), selected() }
//   bar  : the marker track (give it the same left/right edges as the slider);  card: caption card;  nav: previous / next buttons
//   tick(): call from the app's year change; when the year has moved away from a selected event, the card closes.
import { createSiege, SIEGE_START, SIEGE_END } from './siege.js?v=2612251411';
import { createSmoke, createDust, createScaffold, createRubble, createFloodWater, createConstructionSite, mulberry } from './effects.js?v=2612251411';

export const SIEGE_LINE = 'All the eyewitness accounts we found come from the Venetian side.';

// ------------------------------------------------------------------ scenes
const QUAKEe = [{ id: 'ev-1267', y: 1267.5, rub: 4.5, scaf: 6 }, { id: 'ev-1303', y: 1303.5, rub: 4, scaf: 5 }, { id: 'ev-1491', y: 1491.5, rub: 3.5, scaf: 4 }];
export function createEventScenes({ THREE, scene, data, groundHeight, uYear, patchMaterial, quality, oldRiver, stSophia, labelParent, domElement, campPos }) {
  const ctx = { THREE, scene, uYear, groundHeight, patchMaterial, quality }, fx = [], windows = {}, R = mulberry(1373);
  const ev = (id) => data.events.find((e) => e.id === id);
  const S = Object.assign({ x: 36.4, y: 188, w: 62, d: 26, h: 20, rot: 0 }, stSophia || {});
  const add = (e) => { fx.push(e); return e; };
  for (const q of QUAKEe) {
    const e = ev(q.id), y = e ? e.show_year : q.y, c = Math.cos(S.rot), s = Math.sin(S.rot), at = (u, v) => ({ x: S.x + u * c - v * s, y: S.y + u * s + v * c });
    add(createDust(ctx, { points: [at(-S.w * 0.25, 0), at(S.w * 0.1, S.d * 0.5), at(S.w * 0.3, -S.d * 0.4), at(-S.w * 0.4, S.d * 0.3)].map((p) => Object.assign(p, { size: 1.5, r: 9 })), from: y - 0.002, to: y + 0.5, fadeIn: 0.004, fadeOut: 0.12, n: 16, seed: q.y, height: 1 }));
    add(createRubble(ctx, [at(-S.w * 0.3, S.d * 0.55), at(-S.w * 0.05, -S.d * 0.6), at(S.w * 0.35, S.d * 0.5), at(-S.w * 0.55, 0)].map((p) => Object.assign(p, { r: 9, n: 26 })), { from: y - 0.002, to: y + q.rub, fadeIn: 0.01, fadeOut: 0.3, seed: q.y }));
    add(createScaffold(ctx, { x: at(-S.w * 0.2, 0).x, y: at(-S.w * 0.2, 0).y, w: S.w * 0.55, d: S.d, h: S.h * 0.8, rot: S.rot, sides: 'sn', from: y + 0.004, to: y + q.scaf }, { fadeIn: 0.01, fadeOut: 0.3, seed: q.y }));
    windows[q.id] = [y - 0.002, y + q.scaf];
  }
  for (const [id, y0, seed] of [['ev-1373', 1373.5, 5], ['ev-1426', 1426.5, 8]]) { // at most a thin haze over the roofs
    const e = ev(id), y = e ? e.show_year : y0, pts = []; for (let i = 0; i < 9; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 520; pts.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, size: 0.8 }); }
    add(createSmoke(ctx, { points: pts, from: y - 0.02, to: y + 0.5, fadeIn: 0.02, fadeOut: 0.3, n: 7, alpha: 0.13, rise: 2, life: 16, height: 6, seed, color: 0x9a948a, dark: 0.15, decay: true })); windows[id] = [y - 0.02, y + 0.5];
  }
  // the floods of 1330 and 1859: city/flood.js and city/scenes.js (round 16)
  { const e = ev('ev-1931-fire'), y = e ? e.show_year : 1931.8, p = e && e.place && e.place.x != null ? e.place : { x: -1374, y: -1924 };
    add(createSmoke(ctx, { points: [{ x: p.x, y: p.y, size: 1.8 }, { x: p.x + 12, y: p.y - 6, size: 1.4 }, { x: p.x - 9, y: p.y + 8, size: 1.2 }], from: y - 0.005, to: y + 0.06, fadeIn: 0.006, fadeOut: 0.05, n: 20, alpha: 0.42, rise: 5, life: 16, dark: 0.55, height: 3, seed: 31, decay: true })); windows['ev-1931-fire'] = [y - 0.005, y + 0.11]; }
  const bs = data.siege1570 && data.siege1570.bastions;
  if (bs) { // construction of the Venetian walls: carts, huts and half-built banks round the ring
    const sites = [], n = bs.length;
    bs.forEach((b, i) => { const a = Math.atan2(b.outward[1], b.outward[0]); sites.push({ x: b.x + b.outward[0] * 30, y: b.y + b.outward[1] * 30, ang: a });
      const c = bs[(i + 1) % n], mx = (b.outward[0] + c.outward[0]) / 2, my = (b.outward[1] + c.outward[1]) / 2, ml = Math.hypot(mx, my); sites.push({ x: (b.x + c.x) / 2, y: (b.y + c.y) / 2, ang: Math.atan2(my / ml, mx / ml) }); });
    add(createConstructionSite(ctx, sites, { from: 1567.0, to: 1570.55, fadeIn: 0.12, fadeOut: 0.012, seed: 1567, huts: 2, carts: 1, heaps: 2 })); windows['ev-1567-works'] = [1567.0, 1570.55]; windows['ev-walls-unfinished'] = [1567.0, 1570.55];
  }
  const siege = data.siege1570 ? createSiege({ THREE, scene, data, groundHeight, uYear, patchMaterial, quality, labelParent, domElement, campPos }) : null;
  if (siege) for (const e of data.events) if (e.kind === 'siege' && e.year_from === 1570) windows[e.id] = [SIEGE_START, SIEGE_END]; // the siege of 1766 is another one
  let lastYear = NaN, any = false;
  function update(year, time, camera) {
    if (year === lastYear && !any && !(siege && siege.group.visible)) return false;
    lastYear = year; any = false;
    for (const e of fx) if (e.update(year, time)) any = true;
    if (siege && siege.update(year, time, camera)) any = true;
    return any;
  }
  const stats = () => { let tris = siege ? siege.stats().tris : 0, calls = siege ? siege.stats().drawCalls : 0; for (const e of fx) { tris += e.tris; calls += e.calls; } return { siege: siege && siege.stats(), tris, drawCalls: calls }; };
  // the nave of St Sophia was built 1319 to 1326 (Wikipedia, with the 1326 consecration): scaffolding on the west half until it was done\n  add(createScaffold(ctx, { x: S.x - Math.cos(S.rot) * S.w * 0.22, y: S.y - Math.sin(S.rot) * S.w * 0.22, w: S.w * 0.5, d: S.d, h: S.h * 0.85, rot: S.rot, sides: 'sn', from: 1319, to: 1326 }, { fadeIn: 0.5, fadeOut: 0.3, seed: 1319 })), windows['ev-1326'] = [1319, 1326.9];
  return { update, windows, siege, effects: fx, stats, active: () => any || (siege && siege.group.visible), dispose() { fx.forEach((e) => e.dispose()); if (siege) siege.dispose(); } };
}

// ------------------------------------------------------------------ UI
// round 24: the kind is always written beside its colour, in plain words; the colours are dark enough to be read as text on white
export const KIND = { construction: ['#96650a', 'Building', '#e2a024'], political: ['#2f5fb3', 'Politics', '#3f86ea'], culture: ['#17756b', 'City life', '#1fb5a2'], religion: ['#6a4bb0', 'Religion', '#9672ec'], disaster: ['#c0282d', 'Disaster', '#ea4a52'], siege: ['#9c3d1c', 'War', '#ea7434'], opening: ['#2b7a4b', 'Opening', '#46bd74'], trade: ['#7a661a', 'Trade', '#bda72c'], transport: ['#8a3c86', 'Transport', '#cf62c8'] };
const STATUS = { verified: 'Verified', 'single-source': 'One source', disputed: 'Sources disagree', unverified: 'Not yet sourced', conjectural: 'Reconstruction', reconstruction: 'Reconstruction' };
const fmtYear = (y) => { y = Math.floor(y + 1e-9); return y <= 0 ? (-y || 1) + ' BC' : 'AD ' + y; };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let uietyle = false;
function injectetyle() {
  if (uietyle) return; uietyle = true;
  const s = document.createElement('style');
  s.textContent = `.ev-bar{position:relative;height:22px;margin:2px 0}.ev-bar::before{content:"";position:absolute;left:0;right:0;top:10px;height:1px;background:var(--line,rgba(217,192,138,.28))}
.ev-m{position:absolute;top:4px;width:13px;height:13px;margin:0;padding:0;border-radius:50%;border:1.5px solid rgba(20,16,10,.85);background:var(--k,#d9a441);cursor:pointer;box-shadow:0 0 0 1px rgba(255,255,255,.35);font:700 8px/1 "Segoe UI",system-ui,sans-serif;color:#1c160e;display:flex;align-items:center;justify-content:center}
.ev-m.group{width:17px;height:17px;top:2px;border-radius:5px}.ev-m:hover,.ev-m:focus-visible,.ev-m.on{transform:scale(1.25);outline:2px solid #fff;outline-offset:1px;z-index:3}.ev-m.on{box-shadow:0 0 8px 2px var(--k,#d9a441)}
.ev-m::after{content:attr(data-label);position:absolute;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%);white-space:nowrap;pointer-events:none;opacity:0;background:rgba(28,22,14,.92);color:#f3ead6;border:1px solid rgba(217,192,138,.4);border-radius:3px;padding:2px 7px;font:400 12px/1.3 "Segoe UI",system-ui,sans-serif;transition:opacity .12s}
.ev-m:hover::after,.ev-m:focus-visible::after{opacity:1}
.ev-pop{position:absolute;bottom:26px;z-index:6;min-width:230px;max-width:320px;background:rgba(28,22,14,.94);border:1px solid rgba(217,192,138,.4);border-radius:4px;padding:4px;display:flex;flex-direction:column;gap:1px}
.ev-pop button{display:flex;gap:8px;align-items:center;text-align:left;background:none;border:0;color:#f3ead6;font:13px "Segoe UI",system-ui,sans-serif;padding:5px 7px;border-radius:3px;cursor:pointer}.ev-pop button:hover,.ev-pop button:focus-visible{background:rgba(217,192,138,.22);outline:none}
.ev-pop i{width:9px;height:9px;border-radius:50%;background:var(--k);flex:none}.ev-pop small{opacity:.7;margin-left:auto;padding-left:8px}
.ev-card{position:relative;max-width:430px;background:var(--glass,rgba(28,22,14,.78));color:var(--ink,#f3ead6);border:1px solid var(--line,rgba(217,192,138,.35));border-left:4px solid var(--k,#d9a441);border-radius:3px;padding:10px 14px 10px 12px;font:13px/1.45 "Segoe UI",system-ui,sans-serif}
.ev-card[hidden]{display:none}.ev-card h3{margin:0 24px 2px 0;font-size:15px;font-weight:600}.ev-card .ev-when{font-size:12px;color:var(--muted,#c7b992);margin-bottom:5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ev-card p{margin:5px 0}.ev-card .ev-line{font-style:italic;color:var(--muted,#c7b992)}.ev-badge{display:inline-block;font-size:11px;padding:1px 7px;border-radius:9px;border:1px solid currentColor}
.ev-b-verified{color:#1f7a45}.ev-b-single-source{color:#7d5c00}.ev-b-disputed{color:#b03a1a}.ev-b-unverified{color:#56677a}.ev-b-conjectural{color:#2f5fb3}body.day .ev-badge{color:#e0c060}
.ev-card .ev-x{position:absolute;right:6px;top:4px;background:none;border:0;color:inherit;font-size:18px;cursor:pointer;line-height:1;padding:2px 6px}
.ev-card .ev-row{display:flex;gap:8px;align-items:center;margin-top:8px}.ev-card .ev-row button{background:var(--btn,rgba(217,192,138,.18));color:inherit;border:1px solid var(--line,rgba(217,192,138,.35));border-radius:3px;padding:4px 10px;font:inherit;cursor:pointer}
.ev-card .ev-row button:hover,.ev-card .ev-row button:focus-visible{background:var(--btnh,rgba(217,192,138,.32))}.ev-card .ev-count{margin-left:auto;font-size:12px;color:var(--muted,#c7b992)}
.ev-card label{display:block;font-size:12px;color:var(--muted,#c7b992);margin-top:6px}.ev-card input[type=range]{width:100%;margin:2px 0}
.ev-nav{display:inline-flex;gap:4px;align-items:center}.ev-nav button{background:var(--btn,rgba(217,192,138,.16));color:var(--ink,#f3ead6);border:1px solid var(--line,rgba(217,192,138,.3));border-radius:3px;padding:2px 9px;font:12px "Segoe UI",system-ui,sans-serif;cursor:pointer}.ev-nav button:hover,.ev-nav button:focus-visible{background:var(--btnh,rgba(217,192,138,.3))}`;
  document.head.appendChild(s);
}

export function createEvents({ events, setYear, flyTo, getYear, onSelect, yearToPos, groundHeight, windows, extra, frag, records, director, where }) { // director (round 16): plays an event as a sequence and then moves the camera itself
  injectetyle(); windows = windows || {};
  const evs = events.slice().sort((a, b) => a.show_year - b.show_year), el = (tag, cls, attrs) => { const e = document.createElement(tag); if (cls) e.className = cls; if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const bar = el('div', 'ev-bar', { role: 'group', 'aria-label': 'Events on the timeline' }), card = el('div', 'ev-card', { role: 'region', 'aria-label': 'Event' }), nav = el('div', 'ev-nav');
  card.hidden = true;
  const bPrev = el('button', '', { type: 'button', 'aria-label': 'Previous event', title: 'Previous event' }), bNext = el('button', '', { type: 'button', 'aria-label': 'Next event', title: 'Next event' });
  bPrev.innerHTML = '&#9664; Previous'; bNext.innerHTML = 'Next &#9654;'; nav.append(bPrev, bNext);
  let sel = null, held = NaN, pop = null, sig = '', markers = [];
  const kc = (e) => (KIND[e.kind] || KIND.political)[0];
  const label = (e) => e.short || e.title;
  const closePop = () => { if (pop) { pop.remove(); pop = null; } };

  function layout() {
    const W = bar.clientWidth; if (!W) return;
    const items = evs.map((e) => ({ e, x: yearToPos(e.show_year) * W })), groups = [];
    for (const it of items) { const g = groups[groups.length - 1]; if (g && it.x - g.x0 < 14) { g.items.push(it); g.x = g.items.reduce((s, q) => s + q.x, 0) / g.items.length; } else groups.push({ items: [it], x0: it.x, x: it.x }); }
    const key = W + '|' + groups.map((g) => g.items.map((q) => q.e.id).join('+')).join(',') + '|' + (sel ? sel.id : '');
    if (key === sig) return; sig = key; closePop(); bar.textContent = ''; markers = [];
    const focusId = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.ids : null;
    for (const g of groups) {
      const b = el('button', 'ev-m' + (g.items.length > 1 ? ' group' : ''), { type: 'button' }), one = g.items[0].e;
      b.style.left = (g.x - (g.items.length > 1 ? 8.5 : 6.5)).toFixed(1) + 'px'; b.style.setProperty('--k', g.items.length > 1 ? '#e8dcc0' : kc(one)); b.dataset.ids = g.items.map((q) => q.e.id).join('+');
      if (g.items.length > 1) { b.textContent = g.items.length; b.dataset.label = g.items.length + ' events: ' + label(one) + ' ...'; b.setAttribute('aria-label', g.items.length + ' events around ' + fmtYear(one.show_year) + ', open the list'); b.setAttribute('aria-haspopup', 'true'); b.onclick = () => openPop(g, b); }
      else { b.dataset.label = label(one); b.setAttribute('aria-label', one.title + ', ' + fmtYear(one.show_year) + ', ' + (STATUS[one.status] || '')); b.onclick = () => select(one.id); }
      if (sel && g.items.some((q) => q.e.id === sel.id)) b.classList.add('on');
      b.onkeydown = (ev2) => { if (ev2.key === 'ArrowRight' || ev2.key === 'ArrowLeft') { const i = markers.indexOf(b), n = markers[i + (ev2.key === 'ArrowRight' ? 1 : -1)]; if (n) { n.focus(); ev2.preventDefault(); } } else if (ev2.key === 'Escape') closePop(); };
      bar.appendChild(b); markers.push(b); if (focusId && b.dataset.ids === focusId) b.focus();
    }
  }
  function openPop(g, anchor) {
    if (pop && pop._for === anchor) { closePop(); return; } closePop();
    pop = el('div', 'ev-pop', { role: 'menu' }); pop._for = anchor; pop.style.left = Math.max(0, Math.min(bar.clientWidth - 240, g.x - 110)) + 'px';
    for (const it of g.items) { const b = el('button', '', { type: 'button', role: 'menuitem' }); b.style.setProperty('--k', kc(it.e)); b.innerHTML = '<i></i><span>' + esc(label(it.e)) + '</span><small>' + esc(fmtYear(it.e.show_year)) + '</small>'; b.onclick = () => { closePop(); select(it.e.id); }; pop.appendChild(b); }
    pop.onkeydown = (ev2) => { const bs = [...pop.children], i = bs.indexOf(document.activeElement); if (ev2.key === 'ArrowDown') { (bs[i + 1] || bs[0]).focus(); ev2.preventDefault(); } else if (ev2.key === 'ArrowUp') { (bs[i - 1] || bs[bs.length - 1]).focus(); ev2.preventDefault(); } else if (ev2.key === 'Escape') { closePop(); anchor.focus(); } };
    bar.appendChild(pop); pop.firstChild.focus();
  }
  function fly(e) {
    let v = e.view; if (!v || !flyTo) return; if (Math.hypot(v.target[0], v.target[1]) > 1250) { const rr = Math.hypot(v.target[0], v.target[1]), k = 1150 / rr; v = { target: [v.target[0] * k, v.target[1] * k], heading_deg: Math.atan2(v.target[0], v.target[1]) * 180 / Math.PI, distance_m: 450, height_m: 300 }; } /* round 13: a place outside the modelled disc (Snake Hill) is looked at from inside, towards it */ const t = v.target, h = (v.heading_deg || 0) * Math.PI / 180, gy = groundHeight ? groundHeight(t[0], -t[1], e.show_year) : 0, d = v.distance_m;
    flyTo([t[0] - Math.sin(h) * d, gy + v.height_m, -(t[1] - Math.cos(h) * d)], [t[0], gy + 2, -t[1]], 2200);
  }
  // round 27: how strong the record is. Four marks: all lit = confirmed by independent sources; two = one source, or sources that disagree (second mark amber); one = a reconstruction or not yet verified
  const FID = { verified: [4, 'Confirmed by independent sources'], 'single-source': [2, 'Rests on one source'], disputed: [2, 'The sources disagree'], conjectural: [1, 'A reconstruction'], unverified: [1, 'Not yet verified'] };
  function fid(e) { const f = FID[e.status] || FID.unverified, n = records ? records(e) : 0; return '<span class="ev-fid' + (e.status === 'disputed' ? ' split' : '') + '" title="Strength of the record: ' + f[1].toLowerCase() + '">' + [0, 1, 2, 3].map((i) => '<i' + (i < f[0] ? ' class="on"' : '') + '></i>').join('') + (n ? '<em>' + n + (n === 1 ? ' record' : ' records') + '</em>' : '') + '</span>'; }
  function renderCard(e) {
    const idx = evs.indexOf(e), when = e.date_label || (fmtYear(e.year_from) + (e.year_to != null && Math.floor(e.year_to) > Math.floor(e.year_from) ? ' to ' + fmtYear(e.year_to) : ''));
    card.style.setProperty('--k', kc(e)); card.style.setProperty('--g', (KIND[e.kind] || KIND.political)[2]); card.hidden = false; document.body.classList.add('ev-open');
    const w = windows[e.id], scrub = w && w[1] - w[0] > 0.01;
    card.innerHTML = '<button type="button" class="ev-x" aria-label="Close">&times;</button><h3>' + esc(e.title) + '</h3><div class="ev-when"><span>' + esc(when) + '</span><span class="ev-kind">' + esc((KIND[e.kind] || KIND.political)[1]) + '</span><span class="ev-badge ev-b-' + esc(e.status) + '">' + esc(STATUS[e.status] || STATUS.unverified) + '</span>' + fid(e) + '</div><p>' + esc(e.text) + '</p>' + (where && where[e.id] ? '<div class="ev-where"><b>' + esc(where[e.id][0]) + '</b> ' + esc(where[e.id][1]) + '</div>' : '')
      + (e.id === 'ev-siege-fall' && !/Venetian/.test(e.text || '') ? '<p class="ev-line">' + esc(SIEGE_LINE) + '</p>' : '')
      + (scrub ? '<label>Move through the event<input type="range" aria-label="Move through the event" min="0" max="1000" value="' + Math.round(Math.min(1, Math.max(0, (held - w[0]) / (w[1] - w[0]))) * 1000) + '"></label>' : '')
      + '<div class="ev-row"><button type="button" class="ev-src">Sources</button><span class="ev-count">Memory ' + (idx + 1) + ' of ' + evs.length + '</span></div><div class="ev-srcs" hidden></div>';
    if (extra) { try { const n = extra(e); if (n) { card.querySelector('.ev-row').before(n); card.querySelector('.ev-src').textContent = 'Sources and pictures'; } } catch (err) { console.error('event pictures', err); } } // round 12: pictures for the siege events
    if (frag) { try { const n = frag(e); if (n) card.appendChild(n); } catch (err) { console.error('event fragments', err); } } // round 25: old pictures of the place, of about that time, beside the text
    card.onmouseenter = () => document.body.classList.add('ev-hold'); card.onmouseleave = () => document.body.classList.remove('ev-hold'); // round 30: the text waits while the pointer rests on it
    card.querySelector('.ev-x').onclick = () => clear(); card.querySelector('.ev-src').onclick = () => { const r = onSelect ? onSelect(e) : null; const box = card.querySelector('.ev-srcs'); if (typeof r === 'string') { box.innerHTML = r; box.hidden = !box.hidden; } };
    const r = card.querySelector('input[type=range]');
    if (r) r.oninput = () => { held = w[0] + (w[1] - w[0]) * r.value / 1000; setYear(held); };
  }
  function select(id) {
    const e = typeof id === 'string' ? evs.find((q) => q.id === id) : id; if (!e) return;
    wait = false; card.classList.remove('ev-wait'); sel = e; held = e.show_year; closePop(); setYear(held); if (!(director && director.has(e.id))) fly(e); renderCard(e); if (window.__cine) window.__cine.open(e); /* film edition: before the first sentence */ try { const L9 = window.__life; if (L9 && L9.year) L9.year(e.show_year); } catch (x) { /* people not loaded yet */ } if (director) director.start(e, card); if (window.__cine && !(director && director.has(e.id))) window.__cine.step({ text: e.text }); sig = ''; layout();
  }
  // round 31: on the way to the next memory the card stays where it is and already says what comes next; before, it vanished for two seconds and a new one jumped in
  let wait = false;
  function pass(e) { document.body.classList.remove('ev-hold'); sel = null; held = NaN; if (window.__cine) window.__cine.pass(e); if (director) director.stop(); closePop(); renderCard(e); card.classList.add('ev-wait'); wait = true; sig = ''; layout(); }
  function clear() { if (window.__cine) window.__cine.close(); wait = false; card.classList.remove('ev-wait'); document.body.classList.remove('ev-hold'); sel = null; held = NaN; card.hidden = true; document.body.classList.remove('ev-open'); if (director) director.stop(); closePop(); sig = ''; layout(); }
  function step(dir) {
    let i; if (sel) i = evs.indexOf(sel) + dir; else { const y = getYear(); i = dir > 0 ? evs.findIndex((q) => q.show_year > y + 1e-6) : evs.length - 1 - [...evs].reverse().findIndex((q) => q.show_year < y - 1e-6); if (dir > 0 && i < 0) i = 0; if (dir < 0 && i >= evs.length) i = evs.length - 1; }
    select(evs[(i + evs.length) % evs.length]);
  }
  bNext.onclick = () => step(1); bPrev.onclick = () => step(-1);
  function tick() { if (sel && Math.abs(getYear() - held) > 1e-4) clear(); } // the visitor moved the slider: the held year is released
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => layout()).observe(bar);
  document.addEventListener('keydown', (k) => { if (k.key === 'Escape' && sel && !pop) { /* Escape closes the pop-up first, the card on a second press */ } });
  document.addEventListener('pointerdown', (k) => { if (pop && !bar.contains(k.target)) closePop(); });
  layout();
  return { look: fly, bar, card, nav, layout, select, pass, waiting: () => wait, next: () => step(1), prev: () => step(-1), clear, tick, selected: () => sel, list: evs };
}
