// Film edition of "Before Ledra" (23.12.2026): Play as a film, in the same hand as the film of the city (film/cinema.js).
// While Play runs the interface steps back and the page's own words stand inside the picture: the date and the title of the memory that
// comes, then one sentence at a time, and in the lower bar what is recorded, what the picture shows and where the place lies.
// Nothing is added to the texts: every word comes from the memory itself (city/before-data.js). What is assumed is not said here (owner, 24.12.2026): it stands in the Sources panel.
// Pause, the mouse or Esc bring the interface back.
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const RECORD = { verified: 'confirmed by independent sources', 'single-source': 'rests on one source', disputed: 'the sources disagree', conjectural: 'read from the rocks' };

const CSS = `
#cine{position:fixed;inset:0;z-index:7;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .9s,visibility 0s .9s;font-family:'Segoe UI',system-ui,-apple-system,'Helvetica Neue',sans-serif;color:#fff;--bar:9vh;--g:#46b4d8;overflow:hidden}
body.cine #cine{opacity:1;visibility:visible;transition:opacity .9s}
#cine .cn-bar{position:absolute;left:0;right:0;height:var(--bar);background:#000;transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
#cine .cn-top{top:0;transform:translateY(-101%)}#cine .cn-bot{bottom:0;transform:translateY(101%)}
body.cine #cine .cn-bar{transform:none}
#cine .cn-shade{position:absolute;left:0;right:0;bottom:var(--bar);height:32vh;background:linear-gradient(180deg,rgba(6,16,26,0) 0%,rgba(6,16,26,.42) 58%,rgba(6,16,26,.72) 100%);opacity:0;transition:opacity .8s}
#cine.sub-on .cn-shade{opacity:1}
#cine .cn-dim{position:absolute;left:0;right:0;top:var(--bar);bottom:var(--bar);background:linear-gradient(180deg,rgba(7,18,30,.5) 0%,rgba(7,18,30,.6) 50%,rgba(7,18,30,.5) 100%);opacity:0;transition:opacity .5s}
#cine.head-on .cn-dim{opacity:1;transition:opacity .9s .2s}
#cine .cn-head{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);width:min(1100px,90vw);text-align:center;opacity:0;transition:opacity .28s;text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 28px rgba(0,0,0,.6)}
#cine.head-on .cn-head{opacity:1;transition:opacity .7s .5s}
#cine .cn-era{display:block;font-size:clamp(10px,.82vw,13px);font-weight:400;letter-spacing:.56em;text-transform:uppercase;opacity:.9;margin-right:-.56em}
#cine .cn-year{display:block;font-size:clamp(40px,6.4vw,120px);font-weight:200;line-height:1.08;letter-spacing:.04em;font-variant-numeric:tabular-nums;margin:.1em 0 .08em}
#cine .cn-year.long{font-size:clamp(34px,5vw,92px)}#cine .cn-year.vlong{font-size:clamp(26px,3.6vw,66px)}
#cine .cn-name{display:block;font-size:clamp(19px,2.3vw,38px);font-weight:300;letter-spacing:.03em;line-height:1.2;opacity:0;transform:translateY(8px);transition:opacity .9s .15s,transform .9s .15s}
#cine .cn-meta{display:block;margin-top:1.1em;font-size:clamp(9.5px,.78vw,12px);font-weight:400;letter-spacing:.3em;text-transform:uppercase;opacity:0;transition:opacity .9s .5s}
#cine .cn-meta i{display:inline-block;width:.62em;height:.62em;border-radius:50%;background:var(--g);box-shadow:0 0 10px var(--g);margin-right:.9em;vertical-align:.05em}
#cine.name-on .cn-name{opacity:1;transform:none}#cine.name-on .cn-meta{opacity:.86}
#cine .cn-link{display:block;margin-top:1.3em;font-size:clamp(12px,1.02vw,17px);font-weight:400;letter-spacing:.03em;opacity:0;transition:opacity .9s .9s}#cine.name-on .cn-link{opacity:.95}
#cine .cn-link b{font-weight:600;font-variant-numeric:tabular-nums;margin:0 .5em 0 .3em}#cine .cn-link small{display:block;margin-top:.35em;font-size:.72em;letter-spacing:.26em;text-transform:uppercase;opacity:.78}
#cine .cn-slug{position:absolute;left:3.2vw;right:3.2vw;top:0;height:var(--bar);display:flex;align-items:center;justify-content:space-between;gap:3vw;font-size:clamp(9.5px,.8vw,12px);letter-spacing:.3em;text-transform:uppercase;opacity:0;transition:opacity .9s;white-space:nowrap}
#cine.slug-on .cn-slug{opacity:.82}
#cine .cn-slug span{overflow:hidden;text-overflow:ellipsis;min-width:0}#cine .cn-slug em{flex:none;font-style:normal;opacity:.75}
#cine .cn-slug b{font-weight:600;letter-spacing:.24em;margin-right:1.2em}
#cine .cn-slug i{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--g);box-shadow:0 0 8px var(--g);margin-right:1em}
#cine .cn-slug u{text-decoration:none;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;letter-spacing:.2em;opacity:.9}
#cine .cn-sub{position:absolute;left:50%;bottom:calc(var(--bar) + 2.2vh);transform:translateX(-50%);width:min(980px,88vw);text-align:center;opacity:0;transition:opacity .45s;text-shadow:0 1px 2px #000,0 0 3px rgba(0,0,0,.9),0 0 18px rgba(0,0,0,.75)}
#cine.sub-on .cn-sub{opacity:1}
#cine .cn-kick{display:block;font-size:clamp(9.5px,.8vw,12px);font-weight:600;letter-spacing:.34em;text-transform:uppercase;color:#fff;opacity:.92;margin-bottom:.55em}
#cine .cn-kick::before{content:'';display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--g);box-shadow:0 0 8px var(--g);margin-right:.9em;vertical-align:.02em}
#cine .cn-sub p{margin:0;font-size:clamp(17px,1.72vw,27px);font-weight:400;line-height:1.34;letter-spacing:.012em;text-wrap:balance}
#cine .cn-ev{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(1240px,94vw);height:var(--bar);display:flex;align-items:center;justify-content:center;text-align:center;font-size:clamp(10.5px,.88vw,14px);line-height:1.33;font-weight:400;opacity:0;transition:opacity .45s}
#cine.ev-on .cn-ev{opacity:.92}
#cine .cn-ev span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;max-height:calc(var(--bar) - 6px)}
#cine .cn-ev b{font-weight:600;font-size:.82em;letter-spacing:.24em;text-transform:uppercase;margin-right:.7em;opacity:.8;font-style:normal}
#cine .cn-ev span.as{font-style:italic}
#cine .cn-prog{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.09)}
#cine .cn-prog i{display:block;height:100%;width:0;background:var(--g);box-shadow:0 0 8px var(--g);transition:width .6s linear,background .8s}
#cine .cn-ctl{position:absolute;right:2.4vw;top:calc(var(--bar) + 12px);display:flex;gap:6px;opacity:0;transition:opacity .5s;pointer-events:none}
#cine.ctl-on .cn-ctl{opacity:1;pointer-events:auto}
#cine .cn-ctl button{font:400 10.5px/1 'Segoe UI',system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#fff;background:rgba(8,14,20,.5);border:1px solid rgba(255,255,255,.3);padding:8px 12px 7px;cursor:pointer;backdrop-filter:blur(6px)}
#cine .cn-ctl button:hover,#cine .cn-ctl button:focus-visible{background:rgba(255,255,255,.16);border-color:#fff;outline:0}
#cine .cn-key{position:absolute;left:3.2vw;top:calc(var(--bar) + 16px);font-size:10px;letter-spacing:.2em;text-transform:uppercase;opacity:0;transition:opacity .5s;text-shadow:0 1px 2px #000,0 0 10px rgba(0,0,0,.8)}
#cine .cn-key i{font-style:italic;text-transform:none;letter-spacing:.06em;font-size:12px}
#cine.ctl-on .cn-key{opacity:.8}
body.cine #hud,body.cine #timeline,body.cine #card,body.cine #where,body.cine #tools,body.cine #frame,body.cine #readout{opacity:0 !important;pointer-events:none !important;transition:opacity .6s}
body.cine #mini{top:calc(var(--cbar,9vh) + 12px);right:2.4vw;transform:scale(.78);transform-origin:100% 0;transition:opacity .8s}
body.cine.cine-ctl #mini{opacity:0}
body.cine #shores{top:calc(var(--cbar,9vh) + 12px);left:2.4vw}
#labels,#mini,#shores{transition:opacity .5s}body.cine-head #labels,body.cine-head #mini,body.cine-head #shores{opacity:0}
body.cine{cursor:none}body.cine.cine-ctl{cursor:auto}
@media (max-aspect-ratio:1/1){#cine .cn-slug em,#cine .cn-slug u{display:none}#cine .cn-ev{font-size:10px}body.cine #mini{display:none}}
@media (prefers-reduced-motion:reduce){#cine .cn-bar,#cine .cn-name{transition:none}}`;

export function createCinema({ KINDS, STATUS, ERAS, list, act, getPos, rate }) {
  { const s = el('style'); s.textContent = CSS; document.head.appendChild(s); }
  const root = el('div'); root.id = 'cine'; root.setAttribute('aria-live', 'polite');
  const top = el('div', 'cn-bar cn-top'), bot = el('div', 'cn-bar cn-bot'), shade = el('div', 'cn-shade'), dim = el('div', 'cn-dim');
  const head = el('div', 'cn-head'), era = el('span', 'cn-era'), yr = el('span', 'cn-year'), name = el('span', 'cn-name'), meta = el('span', 'cn-meta'), link = el('span', 'cn-link'); head.append(era, yr, name, meta, link);
  const slug = el('div', 'cn-slug'), slugL = el('span'), slugM = el('u'), slugR = el('em'); slug.append(slugL, slugM, slugR);
  const sub = el('div', 'cn-sub'), kick = el('span', 'cn-kick'), line = el('p'), ev = el('div', 'cn-ev'); sub.append(kick, line);
  const prog = el('div', 'cn-prog'), bar = el('i'); prog.append(bar);
  const ctl = el('div', 'cn-ctl');
  for (const [k, t, tip] of [['prev', '\u25c0 Previous', 'The memory before this one'], ['pause', 'Pause', 'Pause and bring the interface back (Space or Esc)'], ['next', 'Next \u25b6', 'The next memory'], ['look', 'Look around', 'Stop the film and look at this place from all sides (L)'], ['speed', 'Speed', 'Speed of Play'], ['sources', 'Sources', 'Pause and show the sources of this memory'], ['full', 'Full screen', 'Full screen on or off (F)']]) { const b = el('button', '', t); b.type = 'button'; b.title = tip; b.dataset.k = k; b.onclick = () => { act(k); wake(); }; ctl.append(b); }
  root.append(top, bot, shade, dim, head, slug, sub, ev, ctl, prog); document.body.appendChild(root);
  const fit = () => { const w = innerWidth, h = innerHeight, b = w / h < 1 ? Math.round(h * 0.075) : Math.round(Math.min(h * 0.14, Math.max(h * 0.085, (h - w / 2.2) / 2))); root.style.setProperty('--bar', b + 'px'); document.documentElement.style.setProperty('--cbar', b + 'px'); return b; };
  let barH = fit(); addEventListener('resize', () => { barH = fit(); });

  let on = false, cur = null, subT = 0, headT = 0, ctlT = 0, evT = 0, lastKey = '', pending = null, pages = [], page = 0;
  const set = (c, v) => { root.classList.toggle(c, !!v); if (c === 'head-on') document.body.classList.toggle('cine-head', !!v); }; // while the title stands, the names on the map step back
  const kindOf = (m) => KINDS[m.kind] || KINDS.life;
  // the memory before this one at the same place (the same patch of the map): only its date and its title
  function tie(m) {
    link.textContent = ''; const p = m.tie9 || (m.places && m.places[0]); if (!p) return; /* (26.12.2026) m.tie9: the place that ties a memory to the one before it, where that is not its first place */ const i = list.indexOf(m); let q = null;
    for (let k = i - 1; k >= 0; k--) if ((list[k].places || []).some((r) => Math.abs(r.lon - p.lon) < .02 && Math.abs(r.lat - p.lat) < .02)) { q = list[k]; break; }
    if (!q) return; link.append('\u2190'); link.appendChild(el('b', '', q.when)); link.append(q.title); link.appendChild(el('small', '', 'the same place'));
  }
  function when(t) { yr.textContent = t; yr.classList.toggle('long', t.length > 14 && t.length <= 22); yr.classList.toggle('vlong', t.length > 22); }
  // the memory that comes: its date in large figures, its title under it, while the camera is on its way
  function announce(m) {
    cur = m; root.style.setProperty('--g', kindOf(m)[0]); clearTimeout(headT); clearTimeout(subT); clearTimeout(evT); set('sub-on', false); set('ev-on', false); set('slug-on', false);
    tie(m); era.textContent = (ERAS.find((e) => e.id === m.era) || {}).name || ''; when(m.when); name.textContent = m.title;
    meta.textContent = ''; meta.appendChild(el('i')); meta.append([kindOf(m)[1], RECORD[m.status] || '', m.sources.length + (m.sources.length === 1 ? ' record' : ' records')].filter(Boolean).join('  \u00b7  '));
    pages = []; page = 0; const add = (l, t, as) => { t = String(t || '').trim(); if (t) pages.push([l, t.replace(/[.;]\s*$/, ''), as]); };
    add('Recorded', m.recorded); pages.push(['In this picture', m.sceneRec || '']); if (m.where && m.where[1]) add('The place', m.where[1]);
    set('head-on', true); requestAnimationFrame(() => set('name-on', true));
  }
  // arrived: the title steps up into the bar, the sentences begin
  function arrive(m) {
    if (cur !== m || !root.classList.contains('head-on')) announce(m);
    const i = list.indexOf(m); slugL.textContent = ''; slugL.appendChild(el('i')); slugL.appendChild(el('b', '', m.when)); slugL.append(m.title); slugR.textContent = 'Memory ' + (i + 1) + ' of ' + list.length;
    clearTimeout(headT); headT = setTimeout(() => { set('head-on', false); set('name-on', false); set('slug-on', true); if (pending) { const q = pending; pending = null; show(q); } }, Math.max(450, 1200 / Math.max(1, rate ? rate() : 1)));
  }
  function evidence() { // one of: what is recorded, what the picture shows, where the place lies. The next one with every sentence
    ev.textContent = ''; if (!pages.length) { set('ev-on', false); return; } let [l, t] = pages[page % pages.length]; page++;
    if (l === 'In this picture') t = cur && cur.sceneRec ? cur.sceneRec.replace(/[.;]\s*$/, '') : ''; if (!t) { [l, t] = pages[page % pages.length]; page++; } // a memory may have two scenes: the note is that of the scene now shown
    const s = el('span'); s.appendChild(el('b', '', l === 'In this picture' && cur && !cur.sceneRecOwn ? 'Recorded here' : l)); s.append(t); ev.appendChild(s); set('ev-on', true);
  }
  function show(q) { // q = { text, kick, long }
    if (root.classList.contains('head-on')) { pending = q; return; }
    const k = q.text; if (k === lastKey && root.classList.contains('sub-on')) return; lastKey = k;
    set('sub-on', false); set('ev-on', false); clearTimeout(subT); clearTimeout(evT);
    subT = setTimeout(() => { kick.textContent = q.kick || ''; kick.style.display = kick.textContent ? '' : 'none'; line.textContent = q.text || ''; set('sub-on', !!q.text); if (q.own) { const i = pages.findIndex((p) => p[0] === 'In this picture'); if (i >= 0) page = i; } evidence(); /* a sentence of the film's own is about the place in view: its line comes first */
      if (q.long && pages.length > 1 && !q.own) evT = setTimeout(() => { set('ev-on', false); setTimeout(evidence, 420); }, q.long * 500); /* a long sentence: the second half of its time shows the next of the three */ }, 380);
  }
  function wake() { if (!on) return; set('ctl-on', true); document.body.classList.add('cine-ctl'); clearTimeout(ctlT); ctlT = setTimeout(() => { set('ctl-on', false); document.body.classList.remove('cine-ctl'); }, 2800); }
  addEventListener('pointermove', (e) => { if (on && (Math.abs(e.movementX) + Math.abs(e.movementY) > 1 || e.pointerType === 'touch')) wake(); }, { passive: true }); addEventListener('pointerdown', wake, { passive: true });
  const api = {
    get on() { return on; }, get bar() { return on ? barH : 0; }, get head() { return root.classList.contains('head-on'); },
    // the part of the window that the picture keeps free for what the camera shows: [top, bottom] in pixels
    get free() { return [barH + 8, innerHeight - barH - Math.min(innerHeight * 0.2, (sub.offsetHeight || 70) + innerHeight * 0.03)]; },
    playing(v) { if (v === on) return; on = v; document.body.classList.toggle('cine', on); if (!on) { for (const c of ['head-on', 'name-on', 'slug-on', 'sub-on', 'ev-on', 'ctl-on']) set(c, false); document.body.classList.remove('cine-ctl'); clearTimeout(headT); clearTimeout(subT); clearTimeout(evT); cur = null; pending = null; lastKey = ''; } },
    pass(m) { if (on) { pending = null; lastKey = ''; announce(m); } },
    open(m) { if (on) arrive(m); },
    step(q) { if (on) show(q); },
    when(t) { if (on && slugL.children[1]) slugL.children[1].textContent = t; },
    note(t) { if (slugM.textContent !== t) slugM.textContent = t; },
    close() { if (on) { set('sub-on', false); set('ev-on', false); pending = null; lastKey = ''; } },
    speed(t) { const b = ctl.querySelector('[data-k=speed]'); if (b) b.textContent = t; },
    tick() { if (!on) return; const n9 = performance.now(); if (n9 - (api._t || 0) < 240) return; api._t = n9; const w9 = (getPos() * 100).toFixed(2) + '%'; if (w9 !== api._w) { api._w = w9; bar.style.width = w9; } },
  };
  return api;
}
