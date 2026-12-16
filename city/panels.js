// Round 22: one drawer on the right, closed until it is asked for, so the city has the whole picture. Modes: place (a clicked monument), places (list), pics (old pictures), about (period, certainty, quality).
const $ = (id) => document.getElementById(id);
let mode = '';
const BTN = { places: 'lm-toggle', pics: 'pic-btn', about: 'about-btn' };
const listeners = [];
export const onDrawer = (f) => { listeners.push(f); };
export function drawer(m) { // drawer('') closes it
  const side = $('side'); if (!side) return; const was = mode; mode = m || '';
  side.hidden = !mode; side.dataset.m = mode; side.classList.toggle('pnl-off', !mode);
  for (const s of side.querySelectorAll('section')) s.hidden = s.dataset.s !== mode;
  for (const k of Object.keys(BTN)) { const b = $(BTN[k]); if (b) b.setAttribute('aria-pressed', k === mode ? 'true' : 'false'); }
  side.scrollTop = 0; for (const f of listeners) f(mode, was);
}
export const drawerMode = () => mode;
const toggle = (m) => drawer(mode === m ? '' : m);

export function initPanels(perf) {
  for (const k of Object.keys(BTN)) { const b = $(BTN[k]); if (b) b.onclick = () => toggle(k); }
  $('side-x').onclick = () => drawer('');
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && mode) drawer(''); });
  const q = document.createElement('button'); q.id = 'qual'; q.type = 'button'; q.title = 'Picture quality while moving. Auto adapts the resolution to your graphics card; the still picture is always sharp.';
  const names = { auto: 'Auto', high: 'High', low: 'Low' }, order = ['auto', 'high', 'low'], show = () => { q.textContent = 'Picture quality: ' + names[perf.mode]; };
  q.onclick = () => { perf.setMode(order[(order.indexOf(perf.mode) + 1) % 3]); show(); }; show(); $('qual-row').appendChild(q);
}
