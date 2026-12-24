// Round 12: the "Credits" button. The bottom bar keeps one short line; this box lists everything that used to crowd it:
// the data credits (kept hidden in #credit-full in city.html, filled by city.js), the textures and HDRI (assets/manifest.json),
// the people and vehicle models (assets/life/manifest.json), the picture licences (data/photos.json) and the Sentinel text.
import { SOUND_CREDITS } from './sound.js?v=2612240224';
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
    // a quiet way into the older memory: the island before Ledra (filmbefore.html, its film edition). It ends by coming back here.
    h += '<p style="margin:22px 0 2px;text-align:center"><button type="button" class="cbb" style="border:0;background:none;cursor:pointer;color:inherit;font:inherit;font-size:11px;letter-spacing:.3em;text-transform:uppercase;opacity:.62;padding:6px 12px">&#9671;&nbsp; See what happened before?</button></p>';
    box = document.createElement('div'); box.id = 'credits-box'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Credits');
    box.innerHTML = '<div class="cb">' + h + '</div>';
    const bb = box.querySelector('.cbb'); bb.onmouseenter = bb.onfocus = () => { bb.style.opacity = '1'; bb.style.textShadow = '0 0 12px #46b4d8'; }; bb.onmouseleave = bb.onblur = () => { bb.style.opacity = '.62'; bb.style.textShadow = ''; };
    bb.onclick = () => {
      const v = document.createElement('div'); v.style.cssText = 'position:fixed;inset:0;z-index:5000;background:#f1f6fb;opacity:0;transition:opacity 1.1s ease;display:flex;align-items:center;justify-content:center;text-align:center;color:#35516b;font-family:"Segoe UI",system-ui,sans-serif';
      v.innerHTML = '<div><b style="display:block;font-size:11px;letter-spacing:.5em;font-weight:400;color:#4a8fb0">SYNCHRONISING OLDER MEMORY</b><span style="display:block;font-size:34px;font-weight:200;letter-spacing:.4em;margin-top:8px">CYPRUS</span></div>';
      try { sessionStorage.setItem('nicosia-before', '1'); } catch (e) { /* private window */ } // the older memory opens only with this mark: the button is the one way in
      document.body.appendChild(v); requestAnimationFrame(() => { v.style.opacity = '1'; }); setTimeout(() => { location.href = 'filmbefore.html'; }, 1300); // film edition: the island's story as a film too (23.12.2026); the city page's door still opens before.html
    };
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.cx')) close(); });
    document.body.appendChild(box);
  }
  function open() { if (box) box.remove(); build(); box.hidden = false; box.querySelector('.cx').focus(); }
  function close() { if (box) { box.hidden = true; button.focus(); } }
  button.addEventListener('click', open);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) { e.stopPropagation(); close(); } }, true);
  // coming back from the older memory (city.html?from=before): the history plays on by itself, from its beginning
  if (new URLSearchParams(location.search).get('from') === 'before') {
    const t = setInterval(() => { const l = document.getElementById('loading'), p = document.getElementById('play'); if (!l || !p || !l.classList.contains('done')) return; clearInterval(t); setTimeout(() => { if (!document.body.classList.contains('chron-on')) p.click(); }, 2600); }, 400);
  }
  return { open, close };
}
