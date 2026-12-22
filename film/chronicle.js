// Round 14: the chronicle. A strip with every event in order (one card each), small marks on the slider, and Play from event to event:
// time runs to the next event, the camera flies to its place, its card stays open long enough to be read, then time runs on.
import { KIND } from './events.js?v=2612222222';
const fmtYear = (y) => { y = Math.floor(y + 1e-9); return y <= 0 ? (-y || 1) + ' BC' : 'AD ' + y; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const TRAVEL = 1.5, SPEEDS = [1, 2, 4, 0.5], SPEED_NAME = ['\u00d71', '\u00d72', '\u00d74', '\u00d7\u00bd'];
export const holdSeconds = (e) => Math.min(40, Math.max(8, 3 + 0.42 * String(e.text || '').split(/\s+/).length)); // about five words a second, and time for the flight

export function createChronicle({ list, eras, yearToPos, getPos, getYear, setPos, select, clear, selected, onEnd, holdFor, prepare, pass, holding, left }) { let extra9 = 0;
  const colour = (e) => (KIND[e.kind] || KIND.political)[0], glow = (e) => (KIND[e.kind] || KIND.political)[2];
  // ---- marks under the slider
  const ticks = el('div'); ticks.id = 'evticks'; ticks.setAttribute('aria-hidden', 'true');
  const marks = new Map(); let seen = new Set(); try { seen = new Set(JSON.parse(localStorage.getItem('film-seen') || '[]')); } catch (err) { /* private window */ }
  for (const e of list) { const i = el('i'); i.style.left = (yearToPos(e.show_year) * 100).toFixed(3) + '%'; i.style.setProperty('--g', glow(e)); if (seen.has(e.id)) i.className = 'seen'; ticks.appendChild(i); marks.set(e.id, i); }
  // ---- the strip
  const row = el('div'); row.id = 'chron'; const lab = el('span', 'rowlab'), count = el('small'); lab.append('Memories', count); const showCount = () => { let n = 0; for (const e of list) if (seen.has(e.id)) n++; count.textContent = n + ' of ' + list.length + ' seen'; }; showCount();
  const strip = el('div', 'ch-strip'); strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'All events in order'); row.append(strip);
  const cards = []; let era = -1;
  list.forEach((e) => {
    let i = eras.findIndex((r) => e.show_year < r.to); if (i < 0) i = eras.length - 1;
    while (era < i) { era++; const n = list.filter((q) => q.show_year >= eras[era].from && q.show_year < eras[era].to).length, h = el('span', 'ch-era'); h.style.setProperty('--c', eras[era].colour); h.append(el('b', '', eras[era].name), el('small', '', n + (n === 1 ? ' event' : ' events'))); strip.appendChild(h); }
    const b = el('button', 'ch-c'); b.type = 'button'; b.style.setProperty('--k', colour(e)); b.style.setProperty('--g', glow(e)); { const t = el('b', '', fmtYear(e.show_year).replace(/^AD /, '') + ' \u00b7 '); t.appendChild(el('em', '', (KIND[e.kind] || KIND.political)[1])); b.append(t, el('span', '', e.title)); } // round 24: year, kind in words, the whole title b.title = e.title + ' (' + (e.date_label || fmtYear(e.year_from)) + ')';
    b.onclick = () => { state.free = false; select(e.id); }; strip.appendChild(b); cards.push(b);
  });
  // ---- what the colours mean (round 52). A click on a kind shows only the memories of that kind
  const legend = el('div'); legend.id = 'evlegend'; let kind = null; legend.setAttribute('role', 'group'); legend.setAttribute('aria-label', 'Kinds of memories');
  for (const k in KIND) { const n = list.filter((e) => e.kind === k).length; if (!n) continue; const b = el('button', '', KIND[k][1]); b.type = 'button'; b.style.setProperty('--k', KIND[k][0]); b.style.setProperty('--g', KIND[k][2]); b.title = n + ' memories: ' + KIND[k][1] + '. Click to see only these.'; b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { kind = kind === k ? null : k; for (const q of legend.children) q.setAttribute('aria-pressed', String(q === b && kind != null)); list.forEach((e, i) => { const off = kind != null && e.kind !== kind; cards[i].hidden = off; marks.get(e.id).classList.toggle('dim', off); }); legend.classList.toggle('one', kind != null); const c = cur; cur = -2; touched = -1e9; sync(list[Math.max(0, c)].show_year); };
    legend.appendChild(b); }
  let touched = -1e9, cur = -2;
  for (const t of ['pointerdown', 'wheel', 'touchstart']) strip.addEventListener(t, () => { touched = performance.now(); }, { passive: true });
  strip.addEventListener('wheel', (w) => { if (Math.abs(w.deltaY) > Math.abs(w.deltaX)) { strip.scrollLeft += w.deltaY; w.preventDefault(); } }, { passive: false });
  strip.addEventListener('keydown', (k) => { const d = k.key === 'ArrowRight' ? 1 : k.key === 'ArrowLeft' ? -1 : 0, i = cards.indexOf(document.activeElement); if (d && i >= 0 && cards[i + d]) { cards[i + d].focus(); k.preventDefault(); } });
  function sync(year) { // the card of the last event that has happened is marked and kept in the middle
    let n = -1; while (n + 1 < list.length && list[n + 1].show_year <= year + 1e-3) n++;
    if (n === cur) return;
    const from = Math.max(0, Math.min(cur, n)), to = Math.max(cur, n);
    for (let i = from; i <= to && i < cards.length; i++) { cards[i].classList.toggle('past', i < n); cards[i].classList.toggle('now', i === n); }
    cur = n;
    if (performance.now() - touched < 2500 && !state.playing) return;
    let c = cards[Math.max(0, n)]; if (c && c.hidden) c = cards.slice(0, n + 1).reverse().find((q) => !q.hidden) || cards.find((q) => !q.hidden); if (c) strip.scrollTo({ left: n < 0 ? 0 : c.offsetLeft - strip.clientWidth / 2 + c.offsetWidth / 2, behavior: state.playing ? 'smooth' : 'auto' });
  }
  // ---- Play
  const speedBtn = el('button', '', 'Speed ×1'); speedBtn.type = 'button'; speedBtn.id = 'speed'; speedBtn.title = 'Speed of Play';
  let nowMark = null; const markSeen = (id) => { const m = marks.get(id); if (!m) return; if (nowMark) nowMark.classList.remove('now'); m.classList.add('seen', 'now'); nowMark = m; if (!seen.has(id)) { seen.add(id); try { localStorage.setItem('film-seen', JSON.stringify([...seen])); } catch (err) { /* private window */ } showCount(); } };
  const state = { get rate() { return SPEEDS[sp]; }, lab, seen: markSeen, only: null, playing: false, free: false, arriving: false, ticks, legend, row, speedBtn, sync };
  let sp = 0, phase = 'idle', k = 0, dur = 1, p0 = 0, p1 = 0, next = -1, hold = 0;
  speedBtn.onclick = () => { sp = (sp + 1) % SPEEDS.length; speedBtn.textContent = 'Speed ' + SPEED_NAME[sp]; };
  function goNext() {
    const y = getYear(); next = list.findIndex((e) => e.show_year > y + 1e-6 && (!state.only || state.only.has(e.id)));
    p0 = getPos(); p1 = next < 0 ? 1 : yearToPos(list[next].show_year); k = 0; phase = 'run';
    dur = Math.min(3.2, 1.5 + (p1 - p0) * 60); if (next < 0 || state.free || !pass) { if (selected()) clear(); } else pass(list[next]);
    if (next >= 0 && prepare && !state.free) { dur = Math.max(dur, 2.1); const rr = Math.min(TRAVEL, SPEEDS[sp]), ms = prepare(list[next], (dur + 0.5) * 1000 / rr); if (ms) dur = Math.max(dur, (ms / 1000 - 0.5) * rr); } // round 22: the camera travels while the years pass and arrives with the event
  }
  state.play = () => { state.playing = true; document.body.classList.add('chron-on'); state.free = false; goNext(); };
  // film edition: one memory on or back while Play runs; Play goes on from there
  state.jump = (dir) => { if (!state.playing) return; const ok = (e) => !state.only || state.only.has(e.id), s = selected(); let i = s ? list.indexOf(s) : phase === 'run' && next >= 0 ? next - (dir > 0 ? 1 : 0) : list.findIndex((e) => e.show_year > getYear() + 1e-6) - 1; i += dir; while (i >= 0 && i < list.length && !ok(list[i])) i += dir; if (i < 0 || i >= list.length) return; if (window.__perf && window.__perf.dissolve) window.__perf.dissolve(500); state.free = false; next = i; if (pass) pass(list[i]); state.arriving = true; try { select(list[i].id); } finally { state.arriving = false; } phase = 'hold'; hold = Math.max(holdSeconds(list[i]), holdFor ? holdFor(list[i]) : 0); extra9 = 0; };
  state.pause = () => { state.playing = false; document.body.classList.remove('chron-on'); phase = 'idle'; };
  state.update = (dt) => {
    if (!state.playing) return; dt *= phase === 'run' ? Math.min(TRAVEL, SPEEDS[sp]) : SPEEDS[sp]; // round 46: at x2 and x4 the texts get shorter, the journey does not: before, the card was gone when the camera arrived
    
    if (phase === 'hold') { if (document.body.classList.contains('ev-hold') || (holding && holding())) return; /* round 88: the story waits while the camera is still on its way */ hold -= dt; if (hold <= 0) { if (left && left() > 0.3 && extra9 < 15) { extra9 += dt; return; } extra9 = 0; goNext(); } return; } /* round 91: Play goes on only when the last sentence has had its time (the first one may have waited for the camera) */ // round 30: Play waits while the pointer rests on the text
    if (phase !== 'run') return;
    k = Math.min(1, k + dt / dur); setPos(p0 + (p1 - p0) * ease(k));
    if (k < 1) return;
    if (next < 0) { state.pause(); onEnd(); return; }
    state.arriving = true; try { select(list[next].id); } finally { state.arriving = false; }
    phase = 'hold'; hold = Math.max(holdSeconds(list[next]), holdFor ? holdFor(list[next]) : 0);
  };
  return state;
}
