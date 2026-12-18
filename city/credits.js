// Round 12: the "Credits" button. The bottom bar keeps one short line; this box lists everything that used to crowd it:
// the data credits (kept hidden in #credit-full in city.html, filled by city.js), the textures and HDRI (assets/manifest.json),
// the people and vehicle models (assets/life/manifest.json), the picture licences (data/photos.json) and the Sentinel text.
import { SOUND_CREDITS } from './sound.js?v=2612181046';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const link = (u, t) => (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + '</a>' : esc(t));

export function createCredits({ button, textsEl, manifest, lifeManifest, photos }) {
  let box = null;
  function build() {
    const m = manifest || {}, lm = lifeManifest || {}, ph = photos || [];
    let h = '<button type="button" class="cx" aria-label="Close">&times;</button><h2 style="margin:0 0 6px;font-size:17px">Credits</h2>';
    h += '<h3>Data and texts</h3><p style="margin:0">' + (textsEl ? textsEl.innerHTML : '') + '</p>';
    h += '<p style="margin:6px 0 0">Satellite vegetation in the buffer zone: contains modified Copernicus Sentinel data 2026 (Sentinel-2, tile 36SWD, 8 March and 9 September 2026). Map data (c) OpenStreetMap contributors, ODbL.</p>';
    h += '<h3>Textures and sky (' + esc(m.licence || 'CC0') + ', ' + link(m.source, 'Poly Haven') + ')</h3><ul>';
    for (const t of m.textures || []) h += '<li>' + link(t.source_url, t.name || t.id) + ' (' + esc(t.licence || m.licence || 'CC0') + ')</li>';
    for (const t of m.hdri || []) h += '<li>Sky: ' + link(t.source_url || t.url, t.name || t.id || t.file) + (t.licence ? ' (' + esc(t.licence) + ')' : '') + '</li>';
    h += '</ul><h3>3D models</h3><p style="margin:0 0 4px">' + esc(lm.note || '') + '</p><ul>';
    for (const x of lm.models || []) h += '<li>' + link(x.url, x.name) + ', ' + esc(x.author) + ' (' + esc(x.licence) + ')</li>';
    h += '</ul>' + (lm.own_geometry ? '<p style="margin:4px 0 0">Own geometry: ' + esc(lm.own_geometry) + '</p>' : '');
    h += '<h3>Music and sounds</h3><ul>'; for (const [w, by, u, l] of SOUND_CREDITS) h += '<li>' + esc(w) + ': ' + link(u, by) + ' (' + (l === 'CC BY 4.0' ? link('https://creativecommons.org/licenses/by/4.0/', l) : esc(l)) + ')</li>'; h += '</ul>';
    h += '<h3>Pictures (' + ph.length + ')</h3><ul>';
    for (const p of ph) h += '<li>' + link(p.source_url, p.title) + ', ' + esc(p.date_label || p.year_from) + '. ' + esc(p.author || 'author unknown') + ', ' + link(p.licence_url, p.licence) + '</li>';
    h += '</ul>';
    box = document.createElement('div'); box.id = 'credits-box'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Credits');
    box.innerHTML = '<div class="cb">' + h + '</div>';
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.cx')) close(); });
    document.body.appendChild(box);
  }
  function open() { if (box) box.remove(); build(); box.hidden = false; box.querySelector('.cx').focus(); }
  function close() { if (box) { box.hidden = true; button.focus(); } }
  button.addEventListener('click', open);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) { e.stopPropagation(); close(); } }, true);
  return { open, close };
}
