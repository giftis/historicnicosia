// Film edition of "Before Ledra" (28.12.2026, owner: "there is no slider if u pause the film", "there isnt an easy way to actually inspect the sites u ve build with so much detail"):
// a line of time that can be dragged (in the paused page, and in the film while the mouse moves), and LOOK AROUND: the film stops, the words step back, and the place can be turned,
// walked through and looked at from close by. On its left stands what is there to see; ALL PLACES lists every place of the film and shows them on the island.
// Nothing is added to the texts: the names are the labels of the scenes, the sentences and the records are those of the memories.
import * as THREE from 'three';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180;

const CSS = `
.sl{--m:rgba(70,130,175,.38);--t:#5a7085;position:relative;flex:1 1 auto;min-width:120px;height:36px;margin:0 10px;cursor:pointer;touch-action:none;outline:0;user-select:none;-webkit-user-select:none}
.sl-tr{position:absolute;left:0;right:0;top:12px;height:2px;background:var(--m)}.sl-tr i{display:block;height:100%;width:0;background:var(--g);box-shadow:0 0 8px var(--g)}
.sl-mk i{position:absolute;top:7px;width:2px;height:12px;margin-left:-1px;background:var(--c);opacity:.5;transition:opacity .3s,top .15s,height .15s}.sl-mk i.seen{opacity:1}.sl-mk i.at{top:3px;height:20px;opacity:1;box-shadow:0 0 6px var(--c)}
.sl-yr span{position:absolute;top:22px;transform:translateX(-50%);font-size:10px;line-height:13px;letter-spacing:.04em;font-weight:400;color:var(--t);white-space:nowrap;font-variant-numeric:tabular-nums;pointer-events:none}
.sl-h{position:absolute;top:13px;left:0;width:13px;height:13px;margin:-7px 0 0 -7px;background:#fff;border:2px solid var(--g);transform:rotate(45deg);box-shadow:0 0 12px var(--g);transition:width .15s,height .15s,margin .15s;pointer-events:none}
.sl:hover .sl-h,.sl.dr .sl-h{width:17px;height:17px;margin:-9px 0 0 -9px}.sl:focus-visible .sl-h{outline:2px solid #1c84b8;outline-offset:3px}
.sl-fl{position:absolute;bottom:calc(100% + 5px);left:0;transform:translateX(-50%);background:rgba(255,255,255,.96);border:1px solid var(--cy,#46b4d8);box-shadow:0 0 14px rgba(100,200,235,.5);padding:5px 14px 7px;text-align:center;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .18s;z-index:9;color:#2c4660}
.sl:hover .sl-fl,.sl.dr .sl-fl,.sl:focus-visible .sl-fl{opacity:1}
.sl-fl b{display:block;font-size:19px;font-weight:300;letter-spacing:.03em;line-height:1.25;font-variant-numeric:tabular-nums}.sl-fl span{display:block;font-size:12.5px;line-height:1.35;font-weight:400;color:#3d5873}
#ticks{display:none !important}
#cine .cn-sl{position:absolute;left:3.2vw;right:3.2vw;bottom:0;height:var(--bar);display:flex;align-items:center;opacity:0;transition:opacity .4s;pointer-events:none}
#cine.ctl-on .cn-sl{opacity:1;pointer-events:auto}#cine.ctl-on .cn-ev{opacity:0}
#cine .cn-sl .sl{--m:rgba(255,255,255,.34);--t:rgba(255,255,255,.82);margin:0}#cine .cn-sl .sl-fl{background:rgba(8,14,20,.9);color:#fff;text-shadow:none}#cine .cn-sl .sl-fl span{color:rgba(255,255,255,.85)}
#lookb[aria-pressed=true]{background:var(--cy) !important;color:#fff;box-shadow:0 0 14px rgba(100,200,235,.6)}#lookb{border-color:var(--cy) !important}
#lk,#lks,#lk-to{position:fixed;z-index:6;background-color:rgba(255,255,255,.78);background-image:linear-gradient(rgba(70,150,200,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(70,150,200,.06) 1px,transparent 1px);background-size:34px 34px;border:1px solid rgba(255,255,255,.75);box-shadow:0 0 0 1px rgba(255,255,255,.5) inset,0 6px 30px rgba(70,130,175,.15);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);color:var(--ink)}
#lk{left:12px;top:12px;width:min(332px,calc(100vw - 24px));max-height:calc(100vh - 122px);display:flex;flex-direction:column;border-left:4px solid var(--g)}
#lk[hidden],#lks[hidden],#lk-to[hidden]{display:none}
.lk-t{padding:9px 14px 8px}.lk-t small{display:block;font-size:9.5px;letter-spacing:.3em;text-transform:uppercase;color:var(--evc);font-weight:500}.lk-t small::before{content:"\\25C6\\00A0";color:var(--cy)}
.lk-t b{display:block;font-size:24px;font-weight:200;letter-spacing:.03em;line-height:1.2;margin:1px 0 2px}.lk-t span{display:block;font-size:12.5px;line-height:1.4;color:var(--text2);font-weight:400}
#lk h4,#lks h4{margin:0;padding:7px 14px 5px;font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;font-weight:500;color:var(--evc);border-top:1px solid var(--line)}
.lk-l{overflow:auto;padding-bottom:6px;scrollbar-width:thin}
.lk-l button,#lks .r{display:block;width:100%;text-align:left;border:0;border-left:3px solid transparent;background:none;padding:5px 12px 6px 11px;font-size:13px;line-height:1.35;font-weight:400;color:var(--ink)}
.lk-l button:hover,.lk-l button:focus-visible,#lks .r:hover,#lks .r:focus-visible{background:rgba(255,255,255,.8);border-left-color:var(--cy);outline:0}
.lk-l button.on{background:rgba(255,255,255,.9);border-left-color:var(--g);font-weight:600}
.lk-x{padding:2px 14px 9px 14px;font-size:12.5px;line-height:1.45;color:var(--text2);font-weight:400;background:rgba(255,255,255,.9);border-left:3px solid var(--g)}.lk-x p{margin:0 0 5px}.lk-x p b{font-weight:600;color:var(--ink)}
.lk-x button{width:auto !important;display:inline-block !important;border:1px solid var(--line) !important;padding:3px 9px !important;font-size:10px !important;letter-spacing:.13em;text-transform:uppercase}
#lks{left:12px;top:12px;bottom:108px;width:min(452px,calc(100vw - 24px));display:flex;flex-direction:column;z-index:7}
#lks header{display:flex;align-items:center;gap:10px;padding:9px 12px 8px 14px}#lks header b{flex:1;font-size:20px;font-weight:200;letter-spacing:.03em}#lks header button{border:0;background:none;font-size:20px;line-height:1;padding:2px 6px;color:var(--ink)}
#lks .ls{overflow:auto;padding-bottom:8px;scrollbar-width:thin}#lks h4{position:sticky;top:0;background:rgba(244,249,253,.97);z-index:1}
#lks .r{display:grid;grid-template-columns:128px 1fr;gap:0 10px;padding-top:4px;padding-bottom:5px}#lks .r i{font-style:normal;font-size:11.5px;color:var(--muted);font-variant-numeric:tabular-nums;padding-top:1px}#lks .r b{font-weight:500}#lks .r span{grid-column:2;font-size:12px;color:var(--text2)}#lks .r.at{border-left-color:var(--g);background:rgba(255,255,255,.75)}
#lks.pick .r{opacity:.32}#lks.pick .r.hit{opacity:1}
#lks .ls[hidden]{display:none}#lks-q{margin:0 12px 10px 14px;padding:7px 10px 8px;border:1px solid var(--line);border-radius:0;background:rgba(255,255,255,.86);font:inherit;font-size:13.5px;font-weight:400;color:var(--ink);outline:0}#lks-q::placeholder{color:var(--muted)}#lks-q:focus{border-color:var(--cy);box-shadow:0 0 12px rgba(100,200,235,.4)}#lks .no{padding:10px 14px;font-size:13px;color:var(--text2)}#lks .r mark{background:rgba(110,205,240,.38);color:inherit;padding:0}
#lk-to{left:50%;top:45%;transform:translate(-50%,-50%);padding:10px 22px 11px;font-size:13px;letter-spacing:.06em}
#lk-hint{display:none;gap:22px;flex-wrap:wrap;margin-top:6px;font-size:11.5px;letter-spacing:.02em;color:var(--text2);font-weight:400}#lk-hint b{font-weight:600;color:var(--ink)}
body.look9 #hud,body.look9 #where,body.look9 #card,body.look9 #readout,body.look9 #shores,body.look9 #shores-btn,body.look9 #recentre{visibility:hidden !important;pointer-events:none !important}
body.look9 #prev,body.look9 #next,body.look9 #return,body.look9 #credit{display:none}body.look9 #lk-hint{display:flex}
body.look9 #gl{cursor:grab}body.look9.grab9 #gl{cursor:grabbing}
body.look9 .lb.note{pointer-events:auto;cursor:pointer}body.look9 .lb.note:hover{background:#fff}.lb.sel{background:#fff !important;box-shadow:0 0 14px var(--cy) !important;z-index:2}
.lb.go9{pointer-events:auto;cursor:pointer}.lb.go9:hover{background:#eaf8fe}
@media (max-width:900px){.sl{min-width:90px}#sitesb,#lookb{padding:0 7px !important}}
@media (max-width:560px){#controls .sl{order:5;flex-basis:100%;margin:0 4px}#lk{max-height:38vh}#lk-hint{display:none !important}}`;

// the names of the places in the list, by scene (or by memory and scene): where a memory has several places, or its own words name a whole region
const NAMES = { dwarfs: 'The small hippos and elephants', westcoast: 'Lemba and Kissonerga, the villages', erimichisel: 'Erimi, the chisel', souskiou: 'Souskiou, the figure makers', souskioutomb: 'Souskiou, a grave', lembalady: 'Lemba, the Lady', hoard: 'Kissonerga, the buried things', hoardhouse: 'Kissonerga, the clay house', vrysihouse: 'Vrysi, a house', 'nicosia-hill/hillhouse': 'Ayios Georgios hill, Nicosia', paraskevi: 'Ayia Paraskevi, the graves',
  vounouscem: 'Vounous, the burial ground', vounoustomb: 'Vounous, inside a tomb', vounous: 'Vounous, the bowl', vounousplough: 'Vounous, the ploughing scene', 'enkomi-tombs/enkomi2': 'Enkomi, the graves', letter: 'A letter from Alashiya', uluburun: 'The ship of Uluburun', uluburunfloor: 'The wreck of Uluburun', gelidonya: 'The wreck of Cape Gelidonya', enkomifall: 'Enkomi, burnt down', medinet: 'Medinet Habu, Egypt', wenamunstorm: 'The ship of Wenamun', wenamun: 'The town of Hatbi',
  idalion: 'Idalion, the first town', opheltas: 'Old Paphos, the spit of Opheltas', paphos: 'Old Paphos, the first sanctuary', copperroad: 'Idalion, the copper road', 'copper-roads/kition': 'Kition, the harbour', salamis: 'Salamis, the royal tombs', irini: 'Agia Irini, the clay army', citywall: 'Idalion, a town wall', bronzebowl: 'Limassol, the bronze bowl', stele: 'Kition, the stone of Sargon', 'ten-kings/hillhouse': 'Ledra', tamassostombs: 'Tamassos, the royal tombs', paphosgate: 'Old Paphos, the siege', idalionlate: 'Idalion, the hill of Athena', vouni: 'Vouni, the palace',
  salamisrome: 'Salamis under Rome', salamislate: 'Salamis, built again', kourionfountain: 'Kourion, the fountain house', kourionrome: 'Kourion, the town', kourionapollo: 'Kourion, the sanctuary of Apollo', kourionglad: 'Kourion, House of the Gladiators', kourionquake: 'Kourion, the Earthquake House', kourionlate: 'Kourion, House of Eustolios', kourionchurch: 'Kourion, the great church', amathusrome: 'Amathus under Rome', paphosrome: 'New Paphos, the town', paphoslate: 'New Paphos, the Villa of Theseus', oldpaphos: 'Old Paphos, the sanctuary' };

export function createLook(A) {
  { const s = el('style'); s.textContent = CSS; document.head.appendChild(s); }
  const M = A.MEMORIES, N = M.length, $ = (id) => document.getElementById(id), colour = (m) => (A.KINDS[m.kind] || A.KINDS.life)[0];
  let on = false, sites = false, want = null, resume = null, boxes = [], sel = null; const held = new Set();

  // ---- the places of the film: every memory by the scenes its close sentences are told at ----------------------------------------
  const keyOf = (m, k) => { const b = (m.sceneBy && m.sceneBy[k]) || m.scene0 || [m.scene, m.scenePlace || 0]; return b[0] + '@' + (b[1] || 0); }, groups = [];
  M.forEach((m, i) => { const by = new Map(); m.steps.forEach((st, k) => { if (!st.cam || !st.cam.near) return; const q = keyOf(m, k); if (!by.has(q)) { const p = (m.places || [])[+q.split('@')[1]] || (m.places || [])[0], g = { i, k, key: q, steps: [], name: st.kick || '', when: st.when && /\d/.test(st.when) ? st.when : m.when, p: p || null }; by.set(q, g); groups.push(g); } by.get(q).steps.push(k); });
    for (const g of by.values()) { const q = g.key.split('@')[0]; g.name = NAMES[m.id + '/' + q] || NAMES[q] || g.name; }
    for (const g of by.values()) if (!g.name) g.name = (by.size > 1 && g.p ? g.p.name.split(':')[0] : '') || (m.where ? m.where[0] : g.p ? g.p.name : m.title); });
  const ofMem = (i) => groups.filter((g) => g.i === i), here = () => { const m = M[A.mi]; return m ? groups.find((g) => g.i === A.mi && g.steps.includes(A.si)) || null : null; };

  // ---- the line of time ------------------------------------------------------------------------------------------------------------
  const yearText = (m) => { const y = m.year, a = y > 0 && /AD \d+/.exec(m.when); return a ? a[0] : (y <= -1e6 ? Math.round(-y / 1e6) + ' million years ago' : y <= -15000 ? (-y).toLocaleString('en-GB') + ' years ago' : y < 0 ? Math.round(-y).toLocaleString('en-GB').replace(/^(\d),(\d{3})$/, '$1$2') + ' BC' : 'AD ' + Math.round(y)); };
  const lines = [];
  function line(host, before) {
    const sl = el('div', 'sl'), tr = el('div', 'sl-tr'), fill = el('i'), mk = el('div', 'sl-mk'), yr = el('div', 'sl-yr'), h = el('div', 'sl-h'), fl = el('div', 'sl-fl'), fb = el('b'), fs = el('span'); tr.append(fill); fl.append(fb, fs); sl.append(tr, mk, yr, h, fl);
    sl.tabIndex = 0; sl.setAttribute('role', 'slider'); sl.setAttribute('aria-label', 'Time: go to a memory'); sl.setAttribute('aria-valuemin', '1'); sl.setAttribute('aria-valuemax', String(N));
    const marks = M.map((m, i) => { const e = el('i'); e.style.left = (i + .5) / N * 100 + '%'; e.style.setProperty('--c', colour(m)); mk.append(e); return e; });
    const at = (x) => { const r = sl.getBoundingClientRect(); return clamp(Math.floor((x - r.left) / Math.max(1, r.width) * N), 0, N - 1); };
    const show = (i, x) => { const m = M[i]; fb.textContent = m.when; fs.textContent = m.short + (m.where && !m.short.includes(m.where[0].split(',')[0]) ? '  ·  ' + m.where[0] : ''); const r = sl.getBoundingClientRect(), w = fl.offsetWidth / 2, c = (i + .5) / N * r.width; fl.style.left = clamp(c, w - r.left + 8, innerWidth - r.left - w - 8) + 'px'; marks.forEach((e, k) => e.classList.toggle('at', k === i)); if (x != null) h.style.left = clamp(x - r.left, 0, r.width) + 'px'; };
    let drag = -1;
    sl.addEventListener('pointerdown', (e) => { if (e.button) return; e.stopPropagation(); sl.setPointerCapture(e.pointerId); drag = at(e.clientX); sl.classList.add('dr'); show(drag, e.clientX); });
    sl.addEventListener('pointermove', (e) => { const i = at(e.clientX); if (drag >= 0) drag = i; show(i, drag >= 0 ? e.clientX : null); });
    const drop = (e) => { if (drag < 0) return; const i = at(e.clientX); drag = -1; sl.classList.remove('dr'); marks.forEach((q) => q.classList.remove('at')); to(i); };
    sl.addEventListener('pointerup', drop); sl.addEventListener('pointercancel', () => { drag = -1; sl.classList.remove('dr'); }); sl.addEventListener('pointerleave', () => { if (drag < 0) marks.forEach((q) => q.classList.remove('at')); });
    sl.addEventListener('focus', () => { if (A.mi >= 0) show(A.mi); });
    sl.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0; if (!d) return; e.preventDefault(); e.stopPropagation(); const i = clamp(A.mi + d, 0, N - 1); show(i); to(i); });
    const years = () => { // the dates under the line: as many as have room, each later than the one before
      yr.textContent = ''; const W = sl.clientWidth; if (!W) return; let end = -9, last = -1e12, said = ''; M.forEach((m, i) => { if (m.year <= last || m.year % 1) return; const t = yearText(m); if (t === said) return; const w = t.length * 5.6 + 6, x = (i + .5) / N * W; if (x - w / 2 < end + 14 || x - w / 2 < -8 || x + w / 2 > W + 8) return; const s = el('span', '', t); s.style.left = x + 'px'; yr.append(s); end = x + w / 2; last = m.year; said = t; }); sl._w = W; };
    host.insertBefore(sl, before || null); const L = { sl, set(f) { if (drag >= 0) return; const p = (clamp(f, 0, 1) * 100).toFixed(2) + '%'; if (L.p !== p) { L.p = p; fill.style.width = p; h.style.left = p; } if (A.mi !== L.i && A.mi >= 0) { L.i = A.mi; sl.style.setProperty('--g', colour(M[A.mi])); sl.setAttribute('aria-valuenow', String(A.mi + 1)); sl.setAttribute('aria-valuetext', M[A.mi].when + ': ' + M[A.mi].short); } if (sl._w !== sl.clientWidth) years(); }, paint(seen) { marks.forEach((e, i) => e.classList.toggle('seen', seen.has(M[i].id))); } };
    lines.push(L); return L;
  }
  line($('controls'), $('ticks')); { const box = el('div', 'cn-sl'); $('cine').append(box); line(box); }
  function to(i) { // a date has been chosen on the line
    if (!on) { A.go(i, 0); return; } if (sites) openSites(false); const g = ofMem(i)[0]; if (g) place(g); else { A.go(i, 0); fill(); } }

  // ---- the buttons and the panels ----------------------------------------------------------------------------------------------------
  const btn = (id, text, tip, f) => { const b = el('button', '', text); b.type = 'button'; b.id = id; b.title = tip; b.onclick = () => { b.blur(); f(); }; return b; };
  const bLook = btn('lookb', 'Look around', 'Stop the film and look at this place from all sides (L)', () => (on ? leave() : enter())), bSites = btn('sitesb', 'All places', 'Every place of the film, in a list and on the island', () => { if (!on) enter(true); openSites(!sites); }), bBack = btn('lkback', 'Back to where I stopped', 'Go on with the film where it was stopped', () => back(true));
  bLook.setAttribute('aria-pressed', 'false'); bBack.hidden = true; $('controls').insertBefore(bLook, $('controls').querySelector('.sl')); $('controls').insertBefore(bSites, $('return')); $('controls').insertBefore(bBack, bSites);
  const hint = el('div'); hint.id = 'lk-hint'; for (const [a, b] of [['Drag', 'turn'], ['Wheel', 'closer or further'], ['Right button', 'move sideways'], ['Arrow keys or W A S D', 'walk'], ['Double click', 'go to that spot'], ['Esc', 'back']]) { const s = el('span'); s.append(el('b', '', a), ' ' + b); hint.append(s); } $('timeline').append(hint);
  const panel = el('div'), pt = el('div', 'lk-t'), pl = el('div', 'lk-l'); panel.id = 'lk'; panel.hidden = true; panel.append(pt, pl); document.body.append(panel);
  const list = el('div'), toast = el('div'); list.id = 'lks'; list.hidden = true; toast.id = 'lk-to'; toast.hidden = true; document.body.append(list, toast);
  const label = (L) => (L && L.at && L.at[3] && !/football pitch/.test(L.at[3]) ? L.at[3] : '');
  function fill() { // what stands in the panel: the place, what is there, and the other places of the same memory
    const m = M[A.mi], g = here(), c = A.closeup; if (!m) return; pt.textContent = ''; pl.textContent = ''; pt.append(el('small', '', 'Looking around'), el('b', '', g ? g.name : m.where ? m.where[0] : m.title), el('span', '', (g ? g.when : m.when) + '  ·  ' + m.title)); panel.style.setProperty('--g', colour(m));
    if (g && c) { const seen = new Map(); for (const k of g.steps) { const la = m.steps[k].lab9; c.labels.forEach((L, i) => { const t = label(L); if (!t || t.length < 4 || (la && la.length && !la.includes(i))) return; /* (single signs of writing are not things to go to) */ const n = la && la.length ? la.length : 99, was = seen.get(t); if (!was) seen.set(t, [k, i, n]); else if (n < was[2]) { was[0] = k; was[1] = i; was[2] = n; } /* the sentence that names the fewest things tells of this one */ }); }
      if (seen.size) { pl.append(el('h4', '', 'What is here')); for (const [t, [k, i]] of seen) { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { b.blur(); pick(k, i); }; b._k = k; b._i = i; pl.append(b); } } }
    const other = ofMem(A.mi).filter((q) => q !== g); if (other.length) { pl.append(el('h4', '', 'Also in this memory')); for (const q of other) { const b = el('button', '', q.name); b.type = 'button'; b.onclick = () => { b.blur(); place(q); }; pl.append(b); } }
    mark(); moved();
  }
  function mark() { // the thing chosen: its line opens and says the sentence and what is recorded
    for (const x of pl.querySelectorAll('.lk-x')) x.remove(); for (const L of A.labels()) L.el.classList.toggle('sel', !!(sel && L.world && L.i9 === sel.i)); for (const b of pl.querySelectorAll('button')) b.classList.toggle('on', !!(sel && b._k === sel.k && b._i === sel.i)); if (!sel) return; const b = pl.querySelector('button.on'); if (!b) return;
    const m = M[A.mi], c = A.closeup, nt = c && c.S.note, x = el('div', 'lk-x'), rec = nt ? (nt.say && nt.say[m.id + ' ' + sel.k]) || nt.bar || nt.recorded || '' : '', p = el('p', '', m.steps[sel.k].text); x.append(p); if (rec) { const q = el('p'); q.append(el('b', '', 'Recorded: '), A.short(rec)); x.append(q); }
    const s = el('button', '', 'Sources'); s.type = 'button'; s.onclick = () => { leave(); A.sources(); }; x.append(s); b.after(x); b.scrollIntoView({ block: 'nearest' }); x.scrollIntoView({ block: 'nearest' });
  }
  function moved() { bBack.hidden = !(on && resume && (resume.mi !== A.mi)); const t = $('play').querySelector('.tx'); if (on) t.textContent = resume && resume.mi !== A.mi ? 'Play from here' : 'Back to the film'; }
  function say(t) { toast.hidden = !t; toast.textContent = t || ''; }
  function place(g, then) { // to another place of the film: it is made while the page says so
    sel = null; say('Going to ' + g.name); setTimeout(() => { A.go(g.i, g.k); A.hurry(5.5); want = null; say(''); fill(); if (then) then(); }, 40); }
  function thing(g, k, i) { // to one thing at a place: first the place, then as soon as it stands there the thing
    const go9 = (n) => { if (!on || sites) return; const c = A.closeup; if (here() && here().i === g.i && c && c.labels[i] && c.shown && c.form >= .98 && !A.flight) pick(k, i); else if (n) setTimeout(() => go9(n - 1), 120); }; if (here() === g && A.closeup) go9(40); else place({ ...g, k }, () => go9(130)); } /* (the camera's way to a thing is measured on the place as it stands: before it has formed there is nothing to measure) */

  // ---- the camera's place for a view, and a closer one straight along the line from the eye to a thing ------------------------------------
  const eye = (v) => { const y = A.groundY(v.x, v.z) + (v.look || 0), p = v.pitch * RAD, h = v.head * RAD; return new THREE.Vector3(v.x - Math.sin(h) * v.dist * Math.cos(p), y + v.dist * Math.sin(p), v.z + Math.cos(h) * v.dist * Math.cos(p)); };
  function pick(k, i) {
    const m = M[A.mi], st = m.steps[k]; if (!st) return; if (k !== A.si) A.go(A.mi, k); const c = A.closeup, L = c && c.labels[i]; sel = { k, i }; if (!L) { fill(); return; }
    { const la = st.lab9, w = A.view(st.cam); if (w.dist < .0065 && la && la.length && la.length < 4) { A.flyTo({ ...w, dist: w.dist * .9 }, 1.9); want = null; if (!pl.querySelector('button')) fill(); else mark(); return; }
      if (w.dist < .0065) { const Q = A.worldOf(L), y = Q.y - w.dist * .15; A.flyTo({ ...w, x: Q.x, z: Q.z, dist: Math.max(.00035, w.dist * .6), look: y - A.groundY(Q.x, Q.z) }, 1.9); want = null; if (!pl.querySelector('button')) fill(); else mark(); return; } } /* (28.12.2026) among many small things lying close together: straight to the spot under the name */ // a small thing has a picture of its own already
    // in the picture of the sentence a thing lies right under its name: the first surface there, seen from the eye of that picture, is what the camera goes to, halfway along the same line
    const v = A.view(st.cam), e = eye(v), Q = A.worldOf(L).sub(e), D0 = Q.length(), head = Math.atan2(Q.x, -Q.z) / RAD, down0 = Math.asin(clamp(-Q.y / D0, -1, 1)) / RAD, pitch = clamp(down0 + 3.4, 4, 86), dir = new THREE.Vector3(Math.sin(head * RAD) * Math.cos(pitch * RAD), -Math.sin(pitch * RAD), -Math.cos(head * RAD) * Math.cos(pitch * RAD)), D1 = along(e, dir) || D0, D = D1 < D0 * .72 ? (dir.copy(Q).normalize(), D0) : Math.min(D1, D0 * 1.6) /* (something that stands before it, a roof or a tree, is not what the name means) */, P = e.clone().addScaledVector(dir, D), n = clamp(D * (D < .004 ? .62 : .5), .0007, 1.5);
    A.flyTo({ x: P.x, z: P.z, dist: n, pitch, head, look: P.y - A.groundY(P.x, P.z) }, 1.9); want = null; if (!pl.querySelector('button')) fill(); else mark();
  }

  // ---- moving about --------------------------------------------------------------------------------------------------------------------------
  const sceneY = (x, z) => { const c = A.closeup; if (!c || sites) return A.groundY(x, z); let y = 0; if (c.S.yAt) { const q = A.toScene(x, z), v = c.S.yAt(q[0], q[1]); y = Number.isFinite(v) ? v : 0; } return (c.h + (c.S.lift || 0) + y) * .001; };
  const sync = () => { const c = A.cam; want = { x: c.x, z: c.z, dist: c.dist, pitch: c.pitch, head: c.head, y: A.groundY(c.x, c.z) + (c.look || 0) }; };
  function hands() { if (A.flight) { A.stopFlight(); want = null; } if (!want) sync(); if (sel) { sel = null; mark(); } }
  function shift(dx, dz) { // the point looked at moves over the ground and follows its rise and fall
    const g0 = sceneY(want.x, want.z); want.x += dx; want.z += dz; const c = A.closeup; if (c && !sites) { const ax = want.x - c.fx, az = want.z - c.fz, r = Math.hypot(ax, az); if (r > 1.3) { want.x = c.fx + ax / r * 1.3; want.z = c.fz + az / r * 1.3; } } want.y += sceneY(want.x, want.z) - g0; }
  const ahead = (f, s) => { const h = want.head * RAD; shift(Math.sin(h) * f + Math.cos(h) * s, -Math.cos(h) * f + Math.sin(h) * s); };
  const rc = new THREE.Raycaster(), ms = new THREE.Vector2(), aim = (x, y) => { ms.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); rc.setFromCamera(ms, A.camera); return rc.ray; };
  function step(dt) {
    if (!on) return; if (A.flight) { want = null; return; } if (!want) sync(); const c = A.cam, k = held; let f = 0, s = 0, t = 0, z = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) f++; if (k.has('KeyS') || k.has('ArrowDown')) f--; if (k.has('KeyD')) s++; if (k.has('KeyA')) s--; if (k.has('ArrowLeft') || k.has('KeyQ')) t--; if (k.has('ArrowRight') || k.has('KeyE')) t++; if (k.has('Equal') || k.has('NumpadAdd') || k.has('PageUp')) z++; if (k.has('Minus') || k.has('NumpadSubtract') || k.has('PageDown')) z--;
    const q = k.has('ShiftLeft') || k.has('ShiftRight') ? 2.4 : 1; if (f || s) { const v = Math.max(.0011, want.dist * .62) * q * dt, l = Math.hypot(f, s); ahead(f / l * v, s / l * v); } if (t) want.head += t * 62 * dt; if (z) want.dist *= Math.exp(-z * 1.3 * dt); if ((f || s || t || z) && sel) { sel = null; mark(); }
    const far = sites || !A.closeup; want.dist = clamp(want.dist, far ? 6 : .0008, far ? 700 : 2.3); want.pitch = clamp(want.pitch, !far && want.dist < 1 ? 2 : 18, 88);
    const e = 1 - Math.exp(-dt * 12), y = A.groundY(c.x, c.z) + (c.look || 0) + (want.y - A.groundY(c.x, c.z) - (c.look || 0)) * e; c.x += (want.x - c.x) * e; c.z += (want.z - c.z) * e; c.dist *= Math.pow(want.dist / c.dist, e); c.pitch += (want.pitch - c.pitch) * e; c.head += (want.head - c.head) * e; let y1 = y;
    if (A.closeup && c.dist < 1.5) { // the eye never goes under the ground (it may go down into a grave or a pit that is looked into)
      const pit = want.y < sceneY(want.x, want.z) - .0007, p = c.pitch * RAD, h = c.head * RAD, gx = c.x - Math.sin(h) * c.dist * Math.cos(p), gz = c.z + Math.cos(h) * c.dist * Math.cos(p), low = sceneY(gx, gz) + .0005 - y1, up = c.dist * Math.sin(p);
      if (!pit && up < low) { if (low < c.dist * .97) { const a = Math.asin(low / c.dist) / RAD; c.pitch = Math.max(c.pitch, a); want.pitch = Math.max(want.pitch, a); } else { y1 += low - up; want.y += low - up; } } }
    c.look = y1 - A.groundY(c.x, c.z);
  }
  function drag(p, dx, dy, e) { hands(); document.body.classList.add('grab9'); if (p.b === 2 || p.b === 1 || e.shiftKey) { const s = .63 * want.dist / innerHeight; ahead(dy * s / Math.max(.35, Math.sin(want.pitch * RAD)), -dx * s); } else { want.head -= dx * .24; want.pitch += dy * .2; } }
  function wheel(e) { hands(); const f = Math.exp(clamp(e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), -260, 260) * .0013), r = aim(e.clientX, e.clientY); if (r.direction.y < -.03) { const t = (want.y - r.origin.y) / r.direction.y, x = r.origin.x + r.direction.x * t, z = r.origin.z + r.direction.z * t; if (t > 0 && Math.hypot(x - want.x, z - want.z) < want.dist * 2.5) shift((x - want.x) * (1 - f), (z - want.z) * (1 - f)); } want.dist *= f; }
  function along(from, dir) { rc.ray.origin.copy(from); rc.ray.direction.copy(dir); rc.camera = A.camera; const b = first(rc.ray); return b ? b.d : 0; }
  function spot(x, y) { return first(aim(x, y)); }
  function first(r) { // the nearest thing on a line of sight that can be seen
    const c = A.closeup; let best = null; const out = []; if (!c) return null; c.K.group.updateMatrixWorld();
    const walk = (o) => { if (!o.visible) return; if (o.isMesh && o.geometry && !o.userData.shadow && o !== c.shG) { const m = [].concat(o.material)[0]; if (m && m.visible !== false && !(m.transparent && m.opacity < .2)) { out.length = 0; try { o.raycast(rc, out); } catch (q) { /* a shape that cannot be asked */ } for (const h of out) if (!best || h.distance < best.d) best = { d: h.distance, p: h.point.clone() }; } } for (const k of o.children) walk(k); }; walk(c.K.group);
    if (!best && r.direction.y < -.02) { const t = (sceneY(want ? want.x : c.fx, want ? want.z : c.fz) - r.origin.y) / r.direction.y; if (t > 0) best = { d: t, p: r.origin.clone().addScaledVector(r.direction, t) }; } return best; }
  function dbl(e) { if (!want) sync(); const h = spot(e.clientX, e.clientY); if (!h) return; if (sel) { sel = null; mark(); } A.flyTo({ x: h.p.x, z: h.p.z, dist: clamp(h.d * .36, .0014, 1.2), pitch: clamp(A.cam.pitch, 9, 64), head: A.cam.head, look: h.p.y - A.groundY(h.p.x, h.p.z) }, 1.3); want = null; }

  // ---- all places of the film ---------------------------------------------------------------------------------------------------------------
  let made = false, pins = [], THINGS = null, box = null, found = null, all = null;
  const shut = () => { sites = false; list.hidden = true; panel.hidden = false; bSites.setAttribute('aria-pressed', 'false'); document.body.classList.remove('sites9'); A.dropLabels('look'); pins = []; list.classList.remove('pick'); };
  const plain = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /* the search field (28.12.2026): names of things, names of places, and the words of the sentences; every word typed must be there, and a word that begins with it counts more than one that only holds it */
  function find(v) {
    const w = plain(v).split(/[^a-z0-9]+/).filter(Boolean), no = plain(v).trim().length < 2 || !w.length; found.hidden = no; all.hidden = !no; if (no) return; found.textContent = ''; found.scrollTop = 0;
    const has = (t) => w.every((q) => t.includes(q)), rank = (t) => (w.every((q) => new RegExp('(^|[^a-z0-9])' + q).test(t)) ? 0 : 1), T = [], P = [], S = [];
    if (THINGS) for (const [id, key, L] of THINGS) { const g = groups.find((q) => q.key === key && M[q.i].id === id); if (!g) continue; for (const [t, k, i] of L) { const a = plain(t), b = plain(g.name + ' ' + M[g.i].title); if (has(a)) T.push([rank(a), T.length, t, g, k, i]); else if (has(a + ' ' + b) && w.some((q) => a.includes(q))) T.push([2 + rank(a + ' ' + b), T.length, t, g, k, i]); } }
    for (const g of groups) { const a = plain(g.name + ' ' + M[g.i].title); if (has(a)) P.push([rank(a), P.length, g]); } for (const g of groups) for (const k of g.steps) { const t = M[g.i].steps[k].text, a = plain(t); if (has(a) && !rank(a)) S.push([0, S.length, t, g, k]); }
    const up = (a, b) => a[0] - b[0] || a[1] - b[1], row = (when, name, below, g, f) => { const r = el('button', 'r'); r.type = 'button'; r._g = g; r.append(el('i', '', when), el('b', '', name), el('span', '', below)); r.onclick = () => { shut(); f(); }; found.append(r); };
    if (P.length) { found.append(el('h4', '', 'Places')); for (const [, , g] of P.sort(up).slice(0, 12)) row(g.when, g.name, M[g.i].title, g, () => place(g)); }
    if (T.length) { found.append(el('h4', '', 'Things')); for (const [, , t, g, k, i] of T.sort(up).slice(0, 40)) row(g.when, t, g.name, g, () => thing(g, k, i)); }
    if (S.length) { found.append(el('h4', '', 'In the words of the film')); for (const [, , t, g, k] of S.slice(0, 14)) { const at = plain(t).indexOf(w[0]), a = Math.max(0, t.lastIndexOf(' ', Math.max(0, at - 34)) + 1), cutT = (a ? '\u2026 ' : '') + t.slice(a, a + 104).replace(/\s+\S*$/, '') + (a + 104 < t.length ? ' \u2026' : ''); row(g.when, g.name, cutT, g, () => place({ ...g, k })); } }
    if (!found.firstChild) found.append(el('div', 'no', THINGS ? 'Nothing found. Try a shorter word.' : 'One moment ...'));
  }
  function openSites(v) {
    if (v === sites) return; sites = v; list.hidden = !v; panel.hidden = v || !on; bSites.setAttribute('aria-pressed', v ? 'true' : 'false'); document.body.classList.toggle('sites9', v); if (!v) { A.dropLabels('look'); pins = []; list.classList.remove('pick'); if (on && A.cam.dist > 3) { const g = here() || ofMem(A.mi)[0]; if (g) place(g); } return; }
    if (!made) { made = true; const hd = el('header'), x = el('button', '', '×'), ls = el('div', 'ls'); x.type = 'button'; x.title = 'Close the list'; x.onclick = () => openSites(false); hd.append(el('b', '', 'All places'), x); all = ls; found = el('div', 'ls'); found.hidden = true; box = el('input'); box.type = 'search'; box.id = 'lks-q'; box.placeholder = 'Find something: throne, theatre, ship'; box.autocomplete = 'off'; box.spellcheck = false; box.setAttribute('aria-label', 'Find a place or a thing');
      box.oninput = () => find(box.value); box.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') { const b = found.querySelector('.r'); if (b && !found.hidden) b.click(); } else if (e.key === 'Escape') { e.preventDefault(); if (box.value) { box.value = ''; find(''); } else { box.blur(); openSites(false); } } }; box.onkeyup = (e) => e.stopPropagation();
      import('./before-things.js?v=2612281515').then((q) => { THINGS = q.THINGS; if (box.value) find(box.value); }).catch((q) => console.warn('things', q)); list.append(hd, box, found, ls); let era = null;
      for (const g of groups) { const m = M[g.i]; if (m.era !== era) { era = m.era; ls.append(el('h4', '', (A.ERAS.find((q) => q.id === era) || {}).name || 'After the kings')); } const r = el('button', 'r'); r.type = 'button'; r._g = g; r.append(el('i', '', g.when), el('b', '', g.name), el('span', '', m.title)); r.onclick = () => { shut(); place(g); }; r.onpointerenter = () => pins.forEach((q) => q.el.classList.toggle('sel', same(q, g.p))); ls.append(r); } }
    if (box.value) { box.value = ''; find(''); } const cur = here(); for (const r of list.querySelectorAll('.r')) { r.classList.toggle('at', r._g === cur); r.classList.remove('hit'); }
    const c = list.querySelector('.r.at'); if (c) c.scrollIntoView({ block: 'center' });
    for (const g of groups) if (g.p && !pins.some((q) => same(q, g.p))) { const L = A.addLabel(g.p.lon, g.p.lat, g.p.name.split(':').pop().trim(), 'pin go9', 'look', () => { list.classList.add('pick'); let first = null; for (const r of list.querySelectorAll('.r')) { const h = !!(r._g.p && same(L, r._g.p)); r.classList.toggle('hit', h); if (h && !first) first = r; } if (first) first.scrollIntoView({ block: 'center' }); const only = groups.filter((q) => q.p && same(L, q.p)); if (only.length === 1) first.click(); }); pins.push(L); }
    want = null; A.flyTo(A.view({ lon: 32.62, lat: 34.98, dist: 330, pitch: 56, head: 0 }), A.cam.dist < 3 ? 4.5 : 1.6);
  }
  const same = (a, b) => !!b && Math.abs(a.lon - b.lon) < .012 && Math.abs(a.lat - b.lat) < .012;

  // ---- in and out -------------------------------------------------------------------------------------------------------------------------------
  const near = () => !!(A.closeup && A.closeup.shown && A.cam.dist < 2.4);
  function enter(quiet) {
    if (on || A.mi < 0) return; resume = { mi: A.mi, si: A.si }; if (A.playing) A.setPlaying(false); on = true; sel = null; want = null; held.clear(); document.body.classList.add('look9'); bLook.setAttribute('aria-pressed', 'true'); panel.hidden = false; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); fill();
    if (quiet) return; if (!near() || !here()) { const g = here() || ofMem(A.mi)[0]; if (g) place(g); else openSites(true); } else if (A.flight) A.hurry(2);
  }
  function off() { if (!on) return; if (sites) { sites = false; list.hidden = true; document.body.classList.remove('sites9'); A.dropLabels('look'); pins = []; bSites.setAttribute('aria-pressed', 'false'); } on = false; want = null; sel = null; held.clear(); for (const L of A.labels()) L.el.classList.remove('sel'); document.body.classList.remove('look9', 'grab9'); bLook.setAttribute('aria-pressed', 'false'); bBack.hidden = true; panel.hidden = true; say(''); $('play').querySelector('.tx').textContent = 'Play'; }
  function leave() { if (!on) return; off(); const v = A.lastView(); if (v) A.flyTo(v, 1.6); resume = null; }
  function back(old) { // on with the film: where it was stopped, or from the place looked at
    const r = resume; off(); resume = null; if (old && r && r.mi !== A.mi) { A.go(r.mi, r.si); A.setPlaying(true); return; } if (r && r.mi === A.mi && r.si !== A.si) { A.go(r.mi, r.si); A.hurry(3); A.setPlaying(true); return; } if (r && r.mi !== A.mi) { A.go(A.mi, 0); A.setPlaying(true); return; } const v = A.lastView(); A.wait(v ? A.flyTo(v, 2.4) : 0); A.setPlaying(true); }
  const WALK = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract', 'PageUp', 'PageDown', 'ShiftLeft', 'ShiftRight']);
  function key(e) {
    if (e.target && e.target.tagName === 'INPUT') return true; if (e.ctrlKey || e.metaKey || e.altKey) return false; if (!on) { if (e.code === 'KeyL') { enter(); return true; } return false; }
    if (e.key === ' ') { e.preventDefault(); back(); return true; } if (e.key === 'Escape') { if (sites) openSites(false); else leave(); return true; } if (e.code === 'KeyL') { leave(); return true; }
    if (WALK.has(e.code)) { if (/^(Page|Arrow)/.test(e.code)) e.preventDefault(); if (A.flight && !/^Shift/.test(e.code)) A.stopFlight(); held.add(e.code); return true; } return e.key !== 'f' && e.key !== 'F' && e.key !== 'm' && e.key !== 'M'; }
  addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear()); addEventListener('pointerup', () => document.body.classList.remove('grab9'));
  $('labels').addEventListener('click', (e) => { if (!on || sites) return; const L = A.labels().find((q) => q.el === e.target); if (!L || !L.world) return; const m = M[A.mi], g = here(), k = g ? [A.si, ...g.steps].find((s) => { const la = m.steps[s].lab9; return !la || !la.length || la.includes(L.i9); }) : A.si; pick(k == null ? A.si : k, L.i9); });
  return {
    get on() { return on; }, get sites() { return sites; }, may: near, enter, leave, off, back, step, drag, wheel, dbl, key, fill: () => { if (on) fill(); },
    tick(pos, seen) { for (const L of lines) L.set(pos); if (seen) for (const L of lines) L.paint(seen); if (on) boxes = [panel, list].filter((p) => !p.hidden).map((p) => p.getBoundingClientRect()); }, // five times a second
    paint(seen) { for (const L of lines) L.paint(seen); }, hits: (x, y, w, h) => boxes.some((r) => x < r.right + 4 && x + w + 4 > r.left && y < r.bottom + 2 && y + h + 2 > r.top),
    test: { groups, pick, place, thing, find, openSites, get want() { return want; }, get sel() { return sel; }, spot, sceneY },
  };
}
