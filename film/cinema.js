// Film edition (22.12.2026): Play as a film. While Play runs the interface steps back and the page's own words stand inside the picture:
// the year that runs during the flight, the title of the memory that comes, then one sentence at a time with what is recorded. What is assumed stands in the Sources box, not in the picture.
// The words come from the memory itself (the card of events.js, the sentences and notes of director.js), in the film's own wording where film/words.js gives one.
// Pause, the mouse or Esc bring the interface back.
import { KIND } from './events.js?v=2612252355';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const yearParts = (y) => { y = Math.floor(y + 1e-9); return y <= 0 ? [String(-y || 1), 'BC'] : [String(y), 'AD']; };
const RECORD = { verified: 'confirmed by independent sources', 'single-source': 'rests on one source', disputed: 'the sources disagree', conjectural: 'a reconstruction', unverified: 'not yet verified' };

const CSS = `
#cine{position:fixed;inset:0;z-index:7;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .9s,visibility 0s .9s;font-family:'Segoe UI',system-ui,-apple-system,'Helvetica Neue',sans-serif;color:#fff;--bar:9vh;--g:#46b4d8;overflow:hidden}
body.cine #cine{opacity:1;visibility:visible;transition:opacity .9s}
#cine .cn-bar{position:absolute;left:0;right:0;height:var(--bar);background:#000;transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
#cine .cn-top{top:0;transform:translateY(-101%)}#cine .cn-bot{bottom:0;transform:translateY(101%)}
body.cine #cine .cn-bar{transform:none}
#cine .cn-shade{position:absolute;left:0;right:0;bottom:var(--bar);height:30vh;background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,.34) 62%,rgba(0,0,0,.6) 100%);opacity:0;transition:opacity .8s}
#cine.sub-on .cn-shade{opacity:1}
#cine .cn-head{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);width:min(1100px,90vw);text-align:center;opacity:0;transition:opacity .28s;text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 28px rgba(0,0,0,.6)}
#cine.head-on .cn-head{opacity:1;transition:opacity .7s .5s}
#cine .cn-era{display:block;font-size:clamp(10px,.82vw,13px);font-weight:400;letter-spacing:.56em;text-transform:uppercase;opacity:.9;margin-right:-.56em}
#cine .cn-year{display:block;font-size:clamp(54px,9.4vw,168px);font-weight:200;line-height:1.02;letter-spacing:.06em;font-variant-numeric:tabular-nums;margin:.04em 0 .02em}
#cine .cn-year small{font-size:.2em;font-weight:300;letter-spacing:.3em;margin-left:.5em;opacity:.85;vertical-align:.9em}
#cine .cn-name{display:block;font-size:clamp(19px,2.3vw,38px);font-weight:300;letter-spacing:.03em;line-height:1.2;opacity:0;transform:translateY(8px);transition:opacity .9s .15s,transform .9s .15s}
#cine .cn-meta{display:block;margin-top:1.1em;font-size:clamp(9.5px,.78vw,12px);font-weight:400;letter-spacing:.3em;text-transform:uppercase;opacity:0;transition:opacity .9s .5s}
#cine .cn-meta i{display:inline-block;width:.62em;height:.62em;border-radius:50%;background:var(--g);box-shadow:0 0 10px var(--g);margin-right:.9em;vertical-align:.05em}
#cine.name-on .cn-name{opacity:1;transform:none}#cine.name-on .cn-meta{opacity:.86}
#cine .cn-link{display:block;margin-top:1.3em;font-size:clamp(12px,1.02vw,17px);font-weight:400;letter-spacing:.03em;opacity:0;transition:opacity .9s .9s}#cine.name-on .cn-link{opacity:.95}
#cine .cn-link b{font-weight:600;font-variant-numeric:tabular-nums;margin:0 .5em 0 .3em}#cine .cn-link small{display:block;margin-top:.35em;font-size:.72em;letter-spacing:.26em;text-transform:uppercase;opacity:.78}
#cine .cn-str{position:absolute;left:3.2vw;top:calc(var(--bar) + 4.5vh);width:min(31vw,400px);opacity:0;transition:opacity 1.3s;text-shadow:0 1px 2px #000,0 0 3px rgba(0,0,0,.9),0 0 14px rgba(0,0,0,.7);font-size:clamp(10.5px,.84vw,13.5px);line-height:1.5}
#cine.str-on .cn-str,#cine.ctl-on.str-has .cn-str{opacity:1}
#cine .cn-str h4{margin:0 0 .4em;font-size:.8em;font-weight:600;letter-spacing:.3em;text-transform:uppercase;opacity:.8}
#cine .cn-str ol{list-style:none;margin:0 0 1.1em;padding:0 0 0 .9em;border-left:1px solid rgba(255,255,255,.42)}
#cine .cn-str li{position:relative;opacity:.74;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cine .cn-str li b{display:inline-block;min-width:4.3em;font-weight:600;font-variant-numeric:tabular-nums}
#cine .cn-str li.now{opacity:1;overflow:visible}#cine .cn-str li.now::before{content:'';position:absolute;left:calc(-.9em - 4px);top:.55em;width:7px;height:7px;border-radius:50%;background:var(--g);box-shadow:0 0 8px var(--g)}
#cine .cn-str li.then{opacity:.6}#cine .cn-str li i{font-style:normal;opacity:.7;margin-right:.5em}
#cine .cn-str p{margin:-.6em 0 1.1em .9em;white-space:normal;opacity:.9}
@media (max-aspect-ratio:1/1){#cine .cn-str{display:none}}
#cine .cn-slug{position:absolute;left:3.2vw;right:3.2vw;top:0;height:var(--bar);display:flex;align-items:center;justify-content:space-between;gap:3vw;font-size:clamp(9.5px,.8vw,12px);letter-spacing:.3em;text-transform:uppercase;opacity:0;transition:opacity .9s;white-space:nowrap}
#cine.slug-on .cn-slug{opacity:.82}
#cine .cn-slug span{overflow:hidden;text-overflow:ellipsis;min-width:0}#cine .cn-slug em{flex:none}
#cine .cn-slug b{font-weight:600;letter-spacing:.24em;margin-right:1.2em}
#cine .cn-slug i{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--g);box-shadow:0 0 8px var(--g);margin-right:1em}
#cine .cn-slug em{font-style:normal;opacity:.75}
#cine .cn-sub{position:absolute;left:50%;bottom:calc(var(--bar) + 2.2vh);transform:translateX(-50%);width:min(980px,88vw);text-align:center;opacity:0;transition:opacity .45s;text-shadow:0 1px 2px #000,0 0 3px rgba(0,0,0,.9),0 0 18px rgba(0,0,0,.75)}
#cine.sub-on .cn-sub{opacity:1}
#cine .cn-kick{display:block;font-size:clamp(9.5px,.8vw,12px);font-weight:600;letter-spacing:.34em;text-transform:uppercase;color:var(--g);margin-bottom:.5em;filter:brightness(1.25)}
#cine .cn-sub p{margin:0;font-size:clamp(17px,1.72vw,27px);font-weight:400;line-height:1.34;letter-spacing:.012em;text-wrap:balance}
#cine .cn-ev{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(1240px,94vw);height:var(--bar);display:flex;align-items:center;justify-content:center;flex-wrap:wrap;align-content:center;text-align:center;font-size:clamp(11px,.92vw,14.5px);line-height:1.35;font-weight:400;opacity:0;transition:opacity .45s}
#cine.sub-on .cn-ev{opacity:.9}
#cine .cn-ev b{font-weight:600;font-size:.82em;letter-spacing:.24em;text-transform:uppercase;margin-right:.7em;opacity:.8}
#cine .cn-ev span{margin:0 .9em;white-space:normal}#cine .cn-ev span.as{font-style:italic}
#cine .cn-pic{position:absolute;right:3.2vw;top:50%;margin:0;width:min(27vw,46vh);transform:translateY(-52%);opacity:0;transition:opacity 1.4s;filter:drop-shadow(0 6px 22px rgba(0,0,0,.55))}
#cine.pic-on .cn-pic{opacity:1}
#cine .cn-pic div{overflow:hidden;border:1px solid rgba(255,255,255,.62);background:#000;line-height:0}
#cine .cn-pic img{display:block;width:100%;max-height:44vh;object-fit:cover;transform:scale(1.0);transition:transform 14s linear}
#cine.pic-on .cn-pic img{transform:scale(1.07)}
#cine .cn-pic figcaption{margin-top:8px;font-size:clamp(10px,.78vw,12px);line-height:1.4;text-shadow:0 1px 2px #000,0 0 10px rgba(0,0,0,.85)}
#cine .cn-pic figcaption b{display:block;font-weight:600;letter-spacing:.26em;text-transform:uppercase;font-size:.86em}
#cine .cn-pic figcaption small{display:block;opacity:.8;font-size:.92em}
@media (max-aspect-ratio:1/1){#cine .cn-pic{width:44vw;top:calc(var(--bar) + 12px);transform:none}}
#cine .cn-prog{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.09)}
#cine .cn-prog i{display:block;height:100%;width:0;background:var(--g);box-shadow:0 0 8px var(--g);transition:width .6s linear,background .8s}
#cine .cn-ctl{position:absolute;right:2.4vw;top:calc(var(--bar) + 12px);display:flex;gap:6px;opacity:0;transition:opacity .5s;pointer-events:none}
#cine.ctl-on .cn-ctl{opacity:1;pointer-events:auto}
#cine .cn-ctl button{font:400 10.5px/1 'Segoe UI',system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#fff;background:rgba(8,14,20,.5);border:1px solid rgba(255,255,255,.3);padding:8px 12px 7px;cursor:pointer;backdrop-filter:blur(6px)}
#cine .cn-ctl button:hover,#cine .cn-ctl button:focus-visible{background:rgba(255,255,255,.16);border-color:#fff;outline:0}
#cine .cn-key{position:absolute;left:3.2vw;top:calc(var(--bar) + 16px);font-size:10px;letter-spacing:.2em;text-transform:uppercase;opacity:0;transition:opacity .5s;text-shadow:0 1px 2px #000,0 0 10px rgba(0,0,0,.8)}
#cine .cn-key i{font-style:italic;text-transform:none;letter-spacing:.06em;font-size:12px}
#cine.ctl-on .cn-key{opacity:.8}
body.cine #hud,body.cine #timeline,body.cine #evcard,body.cine #dir-note,body.cine #frame,body.cine #readout,body.cine #recentre,body.cine #snd,body.cine #small-note,body.cine #lm-labels{opacity:0 !important;pointer-events:none !important;transition:opacity .6s}
body.cine #loc{top:calc(var(--cbar,9vh) + 14px) !important;right:2.4vw !important;transform:scale(.72);transform-origin:100% 0;filter:invert(1) hue-rotate(180deg) brightness(1.15);opacity:.0;transition:opacity 1.2s}
body.cine.cine-where #loc{opacity:.78}
body.cine.cine-ctl #loc{opacity:0}
body.cine{cursor:none}body.cine.cine-ctl{cursor:auto}
@media (max-aspect-ratio:1/1){#cine .cn-slug em{display:none}#cine .cn-ev{font-size:10.5px}}
@media (prefers-reduced-motion:reduce){#cine .cn-bar,#cine .cn-name{transition:none}}`;

export function createCinema({ eras, getYear, getPos, records, where, total, indexOf, act, pics, links, rate }) {
  { const s = el('style'); s.textContent = CSS; document.head.appendChild(s); }
  const root = el('div'); root.id = 'cine'; root.setAttribute('aria-live', 'polite');
  const top = el('div', 'cn-bar cn-top'), bot = el('div', 'cn-bar cn-bot'), shade = el('div', 'cn-shade');
  const head = el('div', 'cn-head'), era = el('span', 'cn-era'), yr = el('span', 'cn-year'), name = el('span', 'cn-name'), meta = el('span', 'cn-meta'), link = el('span', 'cn-link'), str = el('div', 'cn-str'); head.append(era, yr, name, meta, link);
  // what came before: on this spot, and in the longer story the memory belongs to (film/threads.js). Only years and titles of other memories, and a sourced note where there is one
  function ties(e) { link.textContent = ''; str.textContent = ''; const L = links ? links(e) : null; if (!L) return; const y = e.show_year != null ? e.show_year : e.year, gap = (q) => { const n = Math.round(y - q.y); return n < 1 ? 'the same year' : n + (n === 1 ? ' year' : ' years') + ' before'; }, li = (q, cls, mark) => { const r = el('li', cls || ''); if (mark) r.appendChild(el('i', '', mark)); r.appendChild(el('b', '', q.when)); r.append(q.title); return r; }, me = { when: (() => { const p = yearParts(y); return p[1] === 'BC' ? p[0] + ' BC' : p[0]; })(), title: e.title };
    const last = L.place.length ? L.place[L.place.length - 1] : null, t0 = L.threads[0]; if (last) { link.append('\u2190'); link.appendChild(el('b', '', last.when)); link.append(last.title); link.appendChild(el('small', '', 'the same place, ' + gap(last))); } else if (t0 && t0.prev) { link.append('\u2190'); link.appendChild(el('b', '', t0.prev.when)); link.append(t0.prev.title); link.appendChild(el('small', '', t0.name + ', ' + gap(t0.prev))); }
    if (L.place.length || L.later) { str.appendChild(el('h4', '', 'The same place')); const ol = el('ol'); if (L.place.length > 4) ol.appendChild(el('li', '', '\u2026 ' + (L.place.length - 4) + ' earlier')); for (const q of L.place.slice(-4)) ol.appendChild(li(q)); ol.appendChild(li(me, 'now')); if (L.later) ol.appendChild(li(L.later, 'then', 'then')); str.appendChild(ol); }
    for (const t of L.threads) { str.appendChild(el('h4', '', t.name + ' \u00b7 ' + t.i + ' of ' + t.n)); const ol = el('ol'); if (t.prev) ol.appendChild(li(t.prev)); ol.appendChild(li(me, 'now')); if (t.next) ol.appendChild(li(t.next, 'then', 'then')); str.appendChild(ol); if (t.note) str.appendChild(el('p', '', t.note)); } }
  const slug = el('div', 'cn-slug'), slugL = el('span'), slugR = el('em'); slug.append(slugL, slugR);
  const sub = el('div', 'cn-sub'), kick = el('span', 'cn-kick'), line = el('p'), ev = el('div', 'cn-ev'); sub.append(kick, line);
  const pic = el('figure', 'cn-pic'), picBox = el('div'), picImg = el('img'), picCap = el('figcaption'); picImg.alt = ''; picBox.append(picImg); pic.append(picBox, picCap); let picFor = null, picT = 0;
  const KINDS = { photo: 'Photograph', engraving: 'Engraving', map: 'Plan', drawing: 'Drawing', painting: 'Painting' };
  // a picture of the place made near that time (the same choice as beside the card): the source stands next to the reconstruction, with its date, author and licence
  function picture(e) { clearTimeout(picT); set('pic-on', false); picFor = null; const L = pics ? pics(e) : []; if (!L.length) return; const p = L[0]; picFor = p; picImg.onload = () => { p.ok = true; }; picImg.src = p.file; picImg.alt = p.title; picCap.textContent = ''; picCap.append(el('b', '', (KINDS[p.kind] || 'Picture') + ', ' + p.when), el('span', '', p.title), el('small', '', [p.author, p.licence].filter(Boolean).join(' \u00b7 ')), el('small', '', p.d > 1e8 ? 'Nicosia in those years' : p.d > 30 ? 'About ' + Math.round(p.d / 10) * 10 + ' m from this place' : 'This place')); }
  function showPic(delay) { if (!picFor || root.classList.contains('pic-on')) return; clearTimeout(picT); picT = setTimeout(() => { if (picFor && picFor.ok) set('pic-on', true); }, delay); }
  const prog = el('div', 'cn-prog'), bar = el('i'); prog.append(bar);
  const ctl = el('div', 'cn-ctl');
  for (const [k, t, tip] of [['prev', '\u25c0 Previous', 'The memory before this one'], ['pause', 'Pause', 'Pause and bring the interface back (Space or Esc)'], ['next', 'Next \u25b6', 'The next memory'], ['speed', 'Speed', 'Speed of Play'], ['sources', 'Sources', 'Pause and show the sources of this memory'], ['full', 'Full screen', 'Full screen on or off (F)']]) { const b = el('button', '', t); b.type = 'button'; b.title = tip; b.dataset.k = k; b.onclick = () => { act(k); wake(); }; ctl.append(b); }
  root.append(top, bot, shade, pic, str, head, slug, sub, ev, ctl, prog); document.body.appendChild(root);
  const fit = () => { const w = innerWidth, h = innerHeight, b = w / h < 1 ? Math.round(h * 0.075) : Math.round(Math.min(h * 0.14, Math.max(h * 0.085, (h - w / 2.2) / 2))); root.style.setProperty('--bar', b + 'px'); document.documentElement.style.setProperty('--cbar', b + 'px'); return b; };
  let barH = fit(); addEventListener('resize', () => { barH = fit(); });

  let on = false, cur = null, shownYear = null, subT = 0, headT = 0, whereT = 0, ctlT = 0, lastKey = '';
  const set = (c, v) => root.classList.toggle(c, !!v);
  const kindOf = (e) => KIND[e.kind] || KIND.political;
  function drawYear(y) { const p = yearParts(y), k = p[0] + p[1]; if (k === shownYear) return; shownYear = k; yr.textContent = p[0]; const s = el('small', '', p[1]); yr.appendChild(s); }
  function eraOf(e) { let i = eras.findIndex((r) => e.show_year < r.to); if (i < 0) i = eras.length - 1; return eras[i]; }
  function metaOf(e) { const n = records ? records(e) : 0, parts = [kindOf(e)[1], RECORD[e.status] || RECORD.unverified]; if (n) parts.push(n + (n === 1 ? ' record' : ' records')); return parts; }
  // the memory that comes: the year runs in large figures, the title stands under it while the camera is on its way
  function announce(e) {
    cur = e; root.style.setProperty('--g', kindOf(e)[2]); clearTimeout(headT); clearTimeout(subT); set('sub-on', false); set('slug-on', false);
    set('str-on', false); set('str-has', false); clearTimeout(window.__strT9); ties(e); era.textContent = eraOf(e).name; name.textContent = e.title; meta.textContent = ''; meta.appendChild(el('i')); meta.append(metaOf(e).join('  \u00b7  '));
    drawYear(getYear()); set('head-on', true); requestAnimationFrame(() => set('name-on', true));
  }
  // arrived: the title steps up into the bar, the sentences begin
  function arrive(e) {
    if (cur !== e || !root.classList.contains('head-on')) { announce(e); }
    drawYear(e.show_year); const w = where && where[e.id], p = yearParts(e.show_year), i = indexOf ? indexOf(e) : -1;
    slugL.textContent = ''; slugL.appendChild(el('i')); slugL.appendChild(el('b', '', (p[1] === 'AD' ? 'AD ' + p[0] : p[0] + ' BC'))); slugL.append(e.title);
    slugR.textContent = i >= 0 ? 'Memory ' + (i + 1) + ' of ' + total : ''; void w;
    clearTimeout(headT); headT = setTimeout(() => { set('head-on', false); set('name-on', false); set('slug-on', true); set('str-on', str.childElementCount > 0); set('str-has', str.childElementCount > 0); clearTimeout(window.__strT9); window.__strT9 = setTimeout(() => set('str-on', false), Math.max(3200, 6500 / Math.max(1, rate ? rate() : 1))); /* film edition: the list of ties stands for some seconds and then leaves the picture to the scene (it lay over the houses for the whole memory); it comes back with the controls, on a mouse move */ if (pending) { const q = pending; pending = null; show(q); } }, Math.max(500, (link.textContent ? 2000 : 1200) / Math.max(1, rate ? rate() : 1))); /* the title is read during the flight; after the arrival it stays only a moment (shorter at speed x2 and x4: at x4 three short memories never reached their sentence) */
    picture(e); document.body.classList.add('cine-where'); clearTimeout(whereT); whereT = setTimeout(() => document.body.classList.remove('cine-where'), 9000);
  }
  let pending = null;
  function evidence(text) { // "Recorded: ... Assumed: ..." -> the recorded part; any other note stays as it is
    ev.textContent = ''; if (!text) return; const re = /(Recorded[^:.]{0,32}|Assumed|The sources disagree|Found)\s*:\s*/g; let m, last = 0, lab = null; const parts = [];
    while ((m = re.exec(text))) { if (lab != null || m.index > last) parts.push([lab, text.slice(last, m.index)]); lab = m[1]; last = re.lastIndex; } parts.push([lab, text.slice(last)]);
    for (const [l, t] of parts) { const s = t.trim().replace(/[.;]\s*$/, ''); if (!s || /^Assumed/.test(l || '')) continue; /* what is assumed is not said in the picture (owner, 24.12.2026: "i hope the film doesnt broadcast that these are fillers please remove it"); it stays with the sources */ const q = el('span', l && /^Assumed/.test(l) ? 'as' : ''); if (l) q.appendChild(el('b', '', l)); q.append(s); ev.appendChild(q); }
  }
  function show(q) { // q = { text, note }
    if (root.classList.contains('head-on')) { pending = q; return; }
    const k = q.text + '|' + (q.note ? q.note.join('|') : ''); if (k === lastKey && root.classList.contains('sub-on')) return; lastKey = k;
    if (q.n != null && (q.i >= 1 || q.n === 1)) showPic(q.n === 1 ? 4200 : 900); set('sub-on', false); clearTimeout(subT); subT = setTimeout(() => { kick.textContent = q.note && q.note[0] ? q.note[0] : ''; kick.style.display = kick.textContent ? '' : 'none'; line.textContent = q.text || ''; evidence(q.note && q.note[1]); set('sub-on', !!q.text); }, 380);
  }
  function wake() { if (!on) return; set('ctl-on', true); document.body.classList.add('cine-ctl'); clearTimeout(ctlT); ctlT = setTimeout(() => { set('ctl-on', false); document.body.classList.remove('cine-ctl'); }, 2800); }
  addEventListener('pointermove', (e) => { if (on && (Math.abs(e.movementX) + Math.abs(e.movementY) > 1 || e.pointerType === 'touch')) wake(); }, { passive: true }); addEventListener('pointerdown', wake, { passive: true });
  const api = {
    get on() { return on; }, get bar() { return on ? barH : 0; },
    // the part of the window that the picture keeps free for what the camera shows: [top, bottom] in pixels
    get free() { return [barH + 8, innerHeight - barH - Math.min(innerHeight * 0.16, (sub.offsetHeight || 70) + innerHeight * 0.022)]; },
    playing(v) { if (v === on) return; on = v; document.body.classList.toggle('cine', on); if (!on) { for (const c of ['head-on', 'name-on', 'slug-on', 'sub-on', 'ctl-on', 'pic-on', 'str-on', 'str-has']) set(c, false); clearTimeout(picT); picFor = null; document.body.classList.remove('cine-ctl', 'cine-where'); clearTimeout(headT); clearTimeout(subT); cur = null; pending = null; lastKey = ''; shownYear = null; } },
    pass(e) { if (on) { pending = null; lastKey = ''; clearTimeout(picT); set('pic-on', false); picFor = null; announce(e); } },
    open(e) { if (on) arrive(e); },
    step(q) { if (on) show(q); },
    close() { if (on) { set('sub-on', false); set('pic-on', false); clearTimeout(picT); pending = null; lastKey = ''; } },
    speed(t) { const b = ctl.querySelector('[data-k=speed]'); if (b) b.textContent = t; },
    tick() { if (!on) return; const n9 = performance.now(); if (n9 - (api._t || 0) < 240) return; api._t = n9; /* four times a second is enough: every write to the page costs a layout */ if (root.classList.contains('head-on')) drawYear(getYear()); const w9 = (getPos() * 100).toFixed(2) + '%'; if (w9 !== api._w) { api._w = w9; bar.style.width = w9; } },
  };
  return api;
}
