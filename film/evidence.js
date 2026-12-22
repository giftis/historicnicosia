// Evidence in the city view (round 7): the landmark panel with the same wording as the 2D map (web/app.js), and the "Voices from the time" line.
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STATUS = { verified: 'Verified', 'single-source': 'One source', disputed: 'Sources disagree', unverified: 'Not yet sourced', conjectural: 'Reconstruction' };
const CLAIM = { built: 'Built', altered: 'Altered', converted: 'Converted', demolished: 'Demolished', event: 'Event', location: 'Location', extent: 'Extent', name: 'Name' };
export const fmtYear = (y) => { y = Math.round(y); return y <= 0 ? (-y || 1) + ' BC' : 'AD ' + y; };

export function badge(st) { const s = STATUS[st] ? st : 'unverified'; return '<span class="badge b-' + s + '">' + esc(STATUS[s]) + '</span>'; }

export function sourcesHtml(ids, srcs) {
  ids = ids || []; srcs = srcs || {};
  if (!ids.length) return '';
  let h = '<details class="srcs"><summary>Sources</summary>', any = false;
  for (const id of ids) {
    const f = srcs[id]; if (!f) continue; any = true;
    h += '<div class="fact"><div class="claim">' + badge(f.status) + ' <b>' + esc(CLAIM[f.claim] || f.claim) + ':</b> ' + esc(f.value) + '</div>';
    if (!(f.sources || []).length) h += '<div class="nosrc">No source found yet.</div>';
    h += '<ul>';
    for (const s of f.sources || []) {
      h += '<li class="src">' + esc(s.author || 'Unknown author') + ', <i>' + esc(s.title || '') + '</i>' + (s.year ? ' (' + esc(s.year) + ')' : '') + (s.locator ? ', ' + esc(s.locator) : '') +
        (s.lang ? ' [' + esc(s.lang) + ']' : '') + (s.perspective ? ' (' + esc(s.perspective) + ')' : '') + (s.quote ? '<div class="quote">&ldquo;' + esc(s.quote) + '&rdquo;</div>' : '') + (s.cites && s.cites.length ? '<div class="cites">' + (s.cites_at === 'sentence' ? 'Wikipedia names as its source: ' : 'Sources named in that paragraph of Wikipedia: ') + s.cites.map(esc).join(' &middot; ') + '</div>' : '') + '</li>';
    }
    h += '</ul>'; if (f.notes) h += '<div class="fnote">' + esc(f.notes) + '</div>'; h += '</div>';
  }
  return any ? h + '</details>' : '';
}

// the panel for a landmark: Greek and Turkish names when present, status badge, date_label, text, expandable Sources
export function landmarkHtml(info, l, srcs) {
  let h = '<button class="x" type="button" aria-label="Close">&times;</button><div class="name">' + esc(info.name) + '</div>';
  if (info.name_el || info.name_tr) {
    h += '<div class="altnames">' + (info.name_el ? 'Greek: <span lang="el">' + esc(info.name_el) + '</span>' : '') + (info.name_el && info.name_tr ? ' &middot; ' : '') +
      (info.name_tr ? 'Turkish: <span lang="tr">' + esc(info.name_tr) + '</span>' : '') + '</div>';
  }
  const from = info.from != null ? info.from : l.f, to = info.to != null ? info.to : l.t;
  h += '<div class="dates">' + badge(info.status) + ' ' + (info.date_label ? esc(info.date_label) + ' &middot; ' : '') + esc(fmtYear(from)) + ' to ' + (to >= 9999 ? 'present' : esc(fmtYear(to))) +
    (info.from_disputed ? ' (start year is the best-supported date; other versions are shown)' : '') + (info.conj ? ' &middot; conjectural' : l.e === 1 ? ' &middot; estimated' : '') + '</div>';
  if (info.status === 'disputed') h += '<div class="disagree">Sources disagree.</div>';
  h += '<p>' + esc(info.text || 'No further text yet.') + '</p>';
  return h + sourcesHtml(info.fact_ids, srcs);
}

// one voice for the year: the nearest one at or before it within 90 years, otherwise the nearest after it within 90 years
export function voiceFor(voices, year) {
  if (!voices || !voices.length) return null;
  let best = null, bd = 1e9;
  for (const v of voices) { const d = year - v.year, dd = d >= 0 ? d : -d * 1.5; if (dd < bd) { bd = dd; best = v; } }
  return bd <= 90 ? best : null;
}
export function voiceHtml(v) {
  if (!v) return '';
  const q = String(v.quote || '').length > 230 ? String(v.quote).slice(0, 227).replace(/\s+\S*$/, '') + '…' : v.quote;
  return '<span class="vh">Voices from the time</span> &ldquo;' + esc(q) + '&rdquo; <span class="va">' + esc(v.author) + (v.work ? ', <i>' + esc(v.work) + '</i>' : '') + ', ' + esc(fmtYear(v.year)) + '</span>';
}
