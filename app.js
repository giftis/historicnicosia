(function () {
'use strict';

var SAMPLE = new URLSearchParams(location.search).get('sample') === '1';
var BASE = SAMPLE ? 'data-sample/' : 'data/';
var STONE = '#b3a893', STONE_LIGHT = '#e4dccb';
var CONJ_COLOUR = '#7d93b0';
var SLIDER_MAX = 10000;
// colour of an event marker by kind (history.json events[].kind)
var KIND_COLOUR = { religion: '#6a55a0', culture: '#2b8a80', trade: '#a0762a', construction: '#8a6a3a', disaster: '#b5342a', political: '#3d6a94', siege: '#7a4e7a', transport: '#2f7d6b', opening: '#4f7f3a' };
var KIND_NAME = { religion: 'Religion', culture: 'Life in the city', trade: 'Trade', construction: 'Building or works', disaster: 'Disaster', political: 'Political', siege: 'Siege of 1570', transport: 'Transport', opening: 'Opening' };
var HILL_YEAR_MAX = 330; // before this year the map looks at the Agios Georgios hill (eras Before Ledra and Ledra)

var $ = function (id) { return document.getElementById(id); };
var errors = [];
function showError(msg) {
  if (errors.indexOf(msg) < 0) errors.push(msg);
  var el = $('errors');
  el.hidden = false;
  el.innerHTML = '<b>Some data could not be loaded.</b><br>' + errors.map(esc).join('<br>') +
    (SAMPLE ? '' : '<br>The data files are made by scripts/build_data.py. Try <a href="?sample=1">?sample=1</a> for the small sample.');
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

function load(name, empty) {
  return fetch(BASE + name + '?v=2612221840').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).catch(function (e) {
    showError('Could not load ' + BASE + name + ' (' + e.message + ').');
    return empty;
  });
}
var EMPTY_FC = { type: 'FeatureCollection', features: [] };

Promise.all([
  load('history.json', null),
  load('buildings.geojson', EMPTY_FC),
  load('roads.geojson', EMPTY_FC),
  load('lines.geojson', EMPTY_FC),
  load('places.geojson', EMPTY_FC),
  load('sources.json', {}),
  SAMPLE ? Promise.resolve([]) : load('voices.json', []),
  SAMPLE ? Promise.resolve([]) : load('photos.json', []),
  SAMPLE ? Promise.resolve({}) : load('photo-views.json', {})
]).then(function (d) {
  if (!d[0] || !d[0].eras || !d[0].eras.length) {
    showError('Without history.json the timeline cannot be built.');
    return;
  }
  start(d[0], { buildings: d[1], roads: d[2], lines: d[3], places: d[4], sources: d[5] || {}, voices: d[6] || [], photos: d[7] || [], pviews: d[8] || {} });
});

// Review wording for each fact status (docs/REVIEW-2026-12-15.md)
var STATUS = {
  'verified': 'Verified', 'single-source': 'One source', 'disputed': 'Sources disagree',
  'unverified': 'Not yet sourced', 'conjectural': 'Reconstruction'
};
var STATUS_ORDER = ['verified', 'single-source', 'disputed', 'unverified', 'conjectural'];
function badge(st) {
  var s = STATUS[st] ? st : 'unverified';
  return '<span class="badge b-' + s + '">' + esc(STATUS[s]) + '</span>';
}
var CLAIM = { built: 'Built', altered: 'Altered', converted: 'Converted', demolished: 'Demolished', event: 'Event',
  location: 'Location', extent: 'Extent', name: 'Name' };
// Expandable "Sources" list: per fact its claim, and per source author, title, year, locator and the quote.
function sourcesHtml(ids, srcs) {
  ids = ids || [];
  if (!ids.length) return '';
  var h = '<details class="srcs"><summary>Sources</summary>';
  ids.forEach(function (id) {
    var f = srcs[id];
    if (!f) return;
    h += '<div class="fact"><div class="claim">' + badge(f.status) + ' <b>' + esc(CLAIM[f.claim] || f.claim) + ':</b> ' + esc(f.value) + '</div>';
    if (!f.sources.length) h += '<div class="nosrc">No source found yet.</div>';
    h += '<ul>';
    f.sources.forEach(function (s) {
      h += '<li class="src">' + esc(s.author || 'Unknown author') + ', <i>' + esc(s.title || '') + '</i>' +
        (s.year ? ' (' + esc(s.year) + ')' : '') + (s.locator ? ', ' + esc(s.locator) : '') +
        (s.lang ? ' [' + esc(s.lang) + ']' : '') + (s.perspective ? ' (' + esc(s.perspective) + ')' : '') +
        (s.quote ? '<div class="quote">&ldquo;' + esc(s.quote) + '&rdquo;</div>' : '') + (s.cites && s.cites.length ? '<div class="cites">' + (s.cites_at === 'sentence' ? 'Wikipedia names as its source: ' : 'Sources named in that paragraph of Wikipedia: ') + s.cites.map(esc).join(' &middot; ') + '</div>' : '') + '</li>';
    });
    h += '</ul>';
    if (f.notes) h += '<div class="fnote">' + esc(f.notes) + '</div>';
    h += '</div>';
  });
  return h + '</details>';
}

function fmtYear(y) {
  y = y >= 1 ? Math.floor(y) : Math.round(y);
  return y <= 0 ? (-y || 1) + ' BC' : 'AD ' + y;
}

function mix(a, b, t) {
  var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), out = 0;
  for (var s = 16; s >= 0; s -= 8) {
    var ca = (pa >> s) & 255, cb = (pb >> s) & 255;
    out = (out << 8) | Math.round(ca + (cb - ca) * t);
  }
  return '#' + ('000000' + out.toString(16)).slice(-6);
}

function start(hist, data) {
  var eras = hist.eras, N = eras.length;
  var centre = hist.centre || [33.364, 35.1747];
  var lm = hist.landmarks || {};
  var lost = hist.lost || {};
  var srcs = data.sources || {};
  var events = (hist.events || []).slice().sort(function (a, b) {
    return a.year - b.year || (a.show_year != null ? a.show_year : a.year) - (b.show_year != null ? b.show_year : b.year);
  });
  var hillInfo = lost['ledra-site'] && lost['ledra-site'].polygon ? lost['ledra-site'] : null;
  var qs = new URLSearchParams(location.search);
  var y0 = parseFloat(qs.get('year'));
  var startOnHill = !!hillInfo && (isNaN(y0) ? eras[0].from + 1 : y0) < HILL_YEAR_MAX;

  // summary line: counts of items by status
  (function () {
    var n = {}, total = 0;
    function add(it) { var s = STATUS[it.status] ? it.status : 'unverified'; n[s] = (n[s] || 0) + 1; total++; }
    eras.forEach(add); events.forEach(add);
    [lm, lost, hist.lines || {}].forEach(function (g) { Object.keys(g).forEach(function (k) { add(g[k]); }); });
    $('summary').innerHTML = STATUS_ORDER.filter(function (s) { return n[s]; }).map(function (s) {
      return '<span class="cnt">' + badge(s) + ' ' + n[s] + '</span>';
    }).join(' ') + '<div class="small">' + total + ' items (eras, events, buildings, lost places, lines).</div>';
  })();

  function itemHtml(info, q, id) {
    var html = '<div class="name">' + esc(info.name) + '</div>';
    if (info.name_el || info.name_tr) {
      html += '<div class="altnames">' + (info.name_el ? 'Greek: <span lang="el">' + esc(info.name_el) + '</span>' : '') +
        (info.name_el && info.name_tr ? ' &middot; ' : '') +
        (info.name_tr ? 'Turkish: <span lang="tr">' + esc(info.name_tr) + '</span>' : '') + '</div>';
    }
    var from = info.from, to = info.to;
    html += '<div class="dates">' + badge(info.status) + ' ' + (info.date_label ? esc(info.date_label) + ' &middot; ' : '') +
      esc(rangeText(from, to)) + (info.from_disputed ? ' (start year is the best-supported date; other versions are shown)' : '') +
      (q ? ' &middot; ' + esc(CERT[q.e] || '') : '') + '</div>';
    if (info.text) html += '<p>' + esc(info.text) + '</p>';
    return html + (id ? picsHtml(landmarkPics(id), 'Pictures of this place, oldest first') : '') + sourcesHtml(info.fact_ids, srcs);
  }

  // piecewise-linear scale: each era gets equal width; an era may carry its own `scale` ([[0..1, year], ...]), see merge_facts.py
  function knots(e) { return e.scale || [[0, e.from], [1, e.to]]; }
  function lerpK(K, a, b, v) {
    for (var j = 1; j < K.length; j++) if (v <= K[j][a] || j === K.length - 1) {
      var p = K[j - 1], q = K[j];
      return p[b] + (q[b] - p[b]) * Math.min(1, Math.max(0, (v - p[a]) / ((q[a] - p[a]) || 1)));
    }
    return K[0][b];
  }
  // an era is as wide as its events need (`w`); EP = where each era begins, 0..1
  var EP = [0], epTot = eras.reduce(function (s, e) { return s + (e.w || 1); }, 0);
  eras.forEach(function (e) { EP.push(EP[EP.length - 1] + (e.w || 1) / epTot); });
  EP[N] = 1;
  function posToYear(p) {
    var x = Math.min(Math.max(p, 0), 1), i = 0;
    while (i < N - 1 && x >= EP[i + 1]) i++;
    return lerpK(knots(eras[i]), 0, 1, (x - EP[i]) / (EP[i + 1] - EP[i]));
  }
  function eraIndex(y) {
    for (var i = 0; i < N; i++) if (y < eras[i].to) return i;
    return N - 1;
  }
  function yearToPos(y) {
    var i = eraIndex(y);
    return EP[i] + lerpK(knots(eras[i]), 1, 0, y) * (EP[i + 1] - EP[i]);
  }

  // timeline ticks
  var ticks = $('ticks');
  eras.forEach(function (e, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.style.setProperty('--c', e.colour);
    b.title = e.name + ' (' + fmtYear(e.from) + ' to ' + fmtYear(e.to) + ')' + (e.land_note ? '. ' + e.land_note : '');
    b.innerHTML = esc(e.name) + '<br><span style="color:#7a7160">' + esc(fmtYear(e.from)) + '</span>';
    b.addEventListener('click', function () { stop(); setPos(e.land != null ? yearToPos(e.land) : EP[i] + 1e-5); });
    b.style.flex = (e.w || 1) + ' 1 0';
    ticks.appendChild(b);
  });
  var tickBtns = ticks.children;
  $('today').textContent = 'Today ' + eras[N - 1].to;
  $('today').addEventListener('click', function () { stop(); setPos(1); });

  var map = new maplibregl.Map({
    container: 'map',
    style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#f1e8d2' } }] },
    center: startOnHill ? [hillInfo.lon, hillInfo.lat] : centre, zoom: startOnHill ? 16.2 : 14.5, pitch: 55, bearing: 0,
    maxPitch: 75, attributionControl: false
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: 'OpenStreetMap contributors, Wikidata, Wikipedia' }), 'top-left');
  map.on('error', function (ev) {
    var m = ev && ev.error && ev.error.message;
    if (m) { console.warn(m); }
  });

  var pos = 0, year = eras[0].from, eraI = -1, G = 1, pending = false, ready = false;
  var evKey = '';

  function exprHeight(y, g) {
    var up = ['max', 0, ['min', 1, ['/', ['-', y, ['get', 'f']], g]]];
    var down = ['max', 0, ['min', 1, ['/', ['-', ['+', ['get', 't'], g], y], g]]];
    return ['*', ['get', 'h'], ['min', up, down]];
  }
  function exprColour(y, g, accent) {
    var age = ['-', y, ['get', 'f']], span = g * 1.5;
    return ['case', ['==', ['get', 'e'], 0],
      ['interpolate', ['linear'], age, 0, mix(accent, '#ffffff', 0.55), span, accent],
      ['interpolate', ['linear'], age, 0, STONE_LIGHT, span, STONE]];
  }

  function apply() {
    pending = false;
    var y = year;
    var e = eras[eraI];
    if (!ready) return;
    var built = ['all', ['<=', ['get', 'f'], y], ['<', y, ['+', ['get', 't'], G]]];
    map.setFilter('bld', ['all', ['<', ['get', 'e'], 2], built]);
    map.setFilter('bld-conj', ['all', ['==', ['get', 'e'], 2], built]);
    var hgt = exprHeight(y, G);
    map.setPaintProperty('bld', 'fill-extrusion-height', hgt);
    map.setPaintProperty('bld-conj', 'fill-extrusion-height', hgt);
    map.setPaintProperty('bld', 'fill-extrusion-color', exprColour(y, G, e.colour));
    map.setFilter('roads', ['<=', ['get', 'f'], y]);
    var live = ['all', ['<=', ['get', 'f'], y], ['<', y, ['get', 't']]];
    map.setFilter('lines', ['all', ['!=', ['get', 'e'], 2], live]);
    map.setFilter('lines-conj', ['all', ['==', ['get', 'e'], 2], live]);
    map.setFilter('places', ['any', ['!', ['has', 'y']], ['==', ['get', 'y'], null], ['<=', ['get', 'y'], y]]);
    updateHill();
  }

  // The Agios Georgios hill: its outline (OpenStreetMap, archaeological site) and a label, from the start of the map to AD 400.
  var hillLabel = null;
  function updateHill() {
    if (!hillInfo || !ready) return;
    var on = year <= hillInfo.to;
    ['hill-fill', 'hill-line'].forEach(function (id) { map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); });
    if (hillLabel) {
      hillLabel.hidden = !on;
      hillLabel.textContent = year < eras[1].from
        ? 'Agios Georgios hill: occupied from the Chalcolithic; layout unknown'
        : 'Ledra: reconstruction, no source describes the layout';
    }
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(apply); }
  }

  // "Voices from the time": the latest dated quote at or before the year, if within 120 years (all quotes of that year)
  var voices = (data.voices || []).slice().sort(function (a, b) { return a.year - b.year; });
  var voiceKey = null;
  function updateVoices() {
    var box = $('voices'), best = null, i;
    for (i = 0; i < voices.length; i++) if (voices[i].year <= year) best = voices[i].year;
    var show = best !== null && year - best <= 120 ? best : null;
    if (show === voiceKey) return;
    voiceKey = show;
    if (show === null) { box.hidden = true; box.innerHTML = ''; return; }
    var h = '<h3>Voices from the time</h3>';
    voices.forEach(function (v) {
      if (v.year !== show) return;
      h += '<blockquote>&ldquo;' + esc(v.quote) + '&rdquo;<footer>' + esc(v.author) + ', ' + esc(v.year) +
        ' <span class="vwork">(' + esc(v.work) + ')</span></footer></blockquote>';
    });
    box.innerHTML = h;
    box.hidden = false;
  }

  function updateText() {
    var i = eraIndex(year), e = eras[i];
    $('year').textContent = fmtYear(year);
    if (i !== eraI) {
      eraI = i;
      G = Math.max(1, 0.04 * (e.to - e.from));
      $('era-name').textContent = e.name;
      $('era-text').textContent = e.text;
      $('era-meta').innerHTML = badge(e.status) + (e.status === 'disputed' ? ' <span class="disagree">(sources disagree)</span>' : '') +
        sourcesHtml(e.fact_ids, srcs);
      document.documentElement.style.setProperty('--accent', e.colour);
      for (var k = 0; k < tickBtns.length; k++) tickBtns[k].classList.toggle('on', k === i);
    }
    focusArea();
    updateVoices();
    updatePics();
    updatePlan();
    var n = 0;
    while (n < events.length && evYear(events[n]) <= year + 1e-3) n++;
    var key = n + ':' + eraI;
    if (key !== evKey) {
      evKey = key;
      var html = '';
      for (var j = n - 1; j >= Math.max(0, n - 5); j--) {
        var ev = events[j];
        html += '<li><b>' + esc(ev.date_label || fmtYear(ev.year)) + '</b> ' + badge(ev.status) + ' ' + esc(ev.text) +
          (ev.status === 'disputed' ? ' <span class="disagree">(sources disagree)</span>' : '') + sourcesHtml(ev.fact_ids, srcs) + '</li>';
      }
      $('events').innerHTML = html || '<li class="none">No events recorded yet.</li>';
    }
  }

  // Before Ledra and Ledra: the map looks at the hill; later it returns to the town centre
  var hillFocus = null;
  function focusArea() {
    if (!hillInfo) return;
    var want = year < HILL_YEAR_MAX;
    if (want === hillFocus) return;
    var first = hillFocus === null;
    hillFocus = want;
    if (first) return;  // the first view is set by the map constructor
    map.easeTo(want ? { center: [hillInfo.lon, hillInfo.lat], zoom: 16.2, duration: 900 } : { center: centre, zoom: 14.5, duration: 900 });
  }

  function setPos(p) {
    pos = Math.min(Math.max(p, 0), 1);
    year = posToYear(pos);
    $('slider').value = Math.round(pos * SLIDER_MAX);
    updateText();
    schedule();
  }

  $('slider').addEventListener('input', function () {
    stop();
    pos = this.value / SLIDER_MAX;
    year = posToYear(pos);
    updateText();
    schedule();
  });

  // play / pause
  var playing = false, last = 0, SECONDS = Math.max(70, events.length * 1.6);
  function frame(ts) {
    if (!playing) return;
    var dt = Math.min((ts - last) / 1000, 0.1);
    last = ts;
    var p = pos + dt / SECONDS;
    if (p >= 1) { setPos(1); stop(); return; }
    setPos(p);
    requestAnimationFrame(frame);
  }
  function stop() {
    playing = false;
    $('play').innerHTML = '&#9654;';
    $('play').setAttribute('aria-label', 'Play');
  }
  $('play').addEventListener('click', function () {
    if (playing) { stop(); return; }
    if (pos >= 1) setPos(0);
    playing = true;
    last = performance.now();
    this.innerHTML = '&#10074;&#10074;';
    this.setAttribute('aria-label', 'Pause');
    requestAnimationFrame(frame);
  });

  // side panel
  function showSelection(html) {
    var s = $('selection');
    s.innerHTML = '<button type="button" aria-label="Close">&times;</button><h3>Selected</h3>' + html;
    s.hidden = false;
    s.querySelector('button').addEventListener('click', function () { s.hidden = true; });
    wirePics(s);
    s.scrollIntoView({ block: 'nearest' });
  }
  var CERT = ['Dated from a source.', 'Estimated date.', 'Conjectural: position or shape is uncertain.'];
  function rangeText(f, t) {
    return fmtYear(f) + (t != null && t < 9999 ? ' to ' + fmtYear(t) : ' to present');
  }

  function init() {
    map.addSource('buildings', { type: 'geojson', data: data.buildings });
    map.addSource('roads', { type: 'geojson', data: data.roads });
    map.addSource('lines', { type: 'geojson', data: data.lines });
    map.addSource('places', { type: 'geojson', data: data.places });
    if (hillInfo) {
      var ring = hillInfo.polygon.slice();
      if (ring[0][0] !== ring[ring.length - 1][0] || ring[0][1] !== ring[ring.length - 1][1]) ring.push(ring[0]);
      map.addSource('hill', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } } });
      map.addLayer({ id: 'hill-fill', type: 'fill', source: 'hill', layout: { visibility: 'none' }, paint: { 'fill-color': '#8a8f72', 'fill-opacity': 0.22 } });
      map.addLayer({ id: 'hill-line', type: 'line', source: 'hill', layout: { visibility: 'none' },
        paint: { 'line-color': '#6b7058', 'line-width': 2, 'line-dasharray': [3, 2] } });
      var el = document.createElement('div');
      el.className = 'hilllabel';
      el.hidden = true;
      hillLabel = el;
      var top = ring.reduce(function (a, c) { return c[1] > a[1] ? c : a; }, ring[0]);  // the label sits above the northern end of the outline
      new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -4] }).setLngLat(top).addTo(map);
    }

    var e0 = eras[0];
    map.addLayer({
      id: 'lines', type: 'line', source: 'lines', filter: ['==', ['get', 'f'], null],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': lineColour(), 'line-width': lineWidth() }
    });
    map.addLayer({
      id: 'lines-conj', type: 'line', source: 'lines', filter: ['==', ['get', 'f'], null],
      layout: { 'line-join': 'round' },
      paint: { 'line-color': lineColour(), 'line-width': lineWidth(), 'line-dasharray': [2, 2], 'line-opacity': 0.8 }
    });
    map.addLayer({
      id: 'roads', type: 'line', source: 'roads', filter: ['==', ['get', 'f'], null],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#c9b995',
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, ['match', ['get', 'c'], 'major', 1.5, 'minor', 0.8, 0.4],
          17, ['match', ['get', 'c'], 'major', 9, 'minor', 5, 2]]
      }
    }, 'lines');
    map.addLayer({
      id: 'bld', type: 'fill-extrusion', source: 'buildings', filter: ['==', ['get', 'f'], null],
      paint: { 'fill-extrusion-color': e0.colour, 'fill-extrusion-height': 0, 'fill-extrusion-opacity': 0.95 }
    });
    map.addLayer({
      id: 'bld-conj', type: 'fill-extrusion', source: 'buildings', filter: ['==', ['get', 'f'], null],
      paint: { 'fill-extrusion-color': CONJ_COLOUR, 'fill-extrusion-height': 0, 'fill-extrusion-opacity': 0.35 }
    });
    map.addLayer({
      id: 'places', type: 'circle', source: 'places', filter: ['==', ['get', 'f'], null],
      layout: { visibility: 'none' },
      paint: { 'circle-radius': 6, 'circle-color': '#fff', 'circle-stroke-color': '#2e2a24', 'circle-stroke-width': 2.5 }
    });
    ready = true;
    apply();
    updatePlan();

    map.on('click', function (ev) {
      var pad = 3, box = [[ev.point.x - pad, ev.point.y - pad], [ev.point.x + pad, ev.point.y + pad]];
      var pl = map.getLayer('places') && map.getLayoutProperty('places', 'visibility') === 'visible'
        ? map.queryRenderedFeatures(ev.point, { layers: ['places'] }) : [];
      if (pl.length) {
        var p = pl[0].properties;
        var h = '<div class="name">' + esc(p.n || 'Unnamed') + '</div>';
        if (p.d) h += '<div class="dates">' + esc(p.d) + '</div>';
        if (p.y != null && p.y !== 'null' && p.y !== '') h += '<div class="dates">Inception: ' + esc(fmtYear(+p.y)) + '</div>';
        if (p.x) h += '<p>' + esc(p.x) + '</p>';
        if (p.u && p.u !== 'null') h += '<p><a href="' + esc(p.u) + '" target="_blank" rel="noopener">Read on Wikipedia</a></p>';
        showSelection(h);
        return;
      }
      var bl = map.queryRenderedFeatures(box, { layers: ['bld', 'bld-conj'] });
      if (!bl.length) return;
      var f = bl.filter(function (x) { return x.properties.k; })[0] || bl[0], q = f.properties;
      if (q.g === 'ledra' && hillInfo) { showSelection(itemHtml(hillInfo, q)); return; }
      var info = q.k ? (lm[q.k] || lost[q.k]) : null;
      if (info) { showSelection(itemHtml(info, q, q.k)); return; }
      var html = '<div class="name">' + esc(q.n || 'Building') + '</div>';
      html += '<div class="dates">' + esc(rangeText(q.f, q.t)) + ' &middot; ' + esc(CERT[q.e] || '') + '</div>';
      html += '<p>Footprint from OpenStreetMap. Built about ' + esc(fmtYear(q.f)) + (q.e === 1 ? ' (estimate).' : '.') + '</p>';
      showSelection(html);
    });
    map.on('mousemove', function (ev) {
      var hit = map.queryRenderedFeatures(ev.point, { layers: ['places', 'bld', 'bld-conj'] }).some(function (x) {
        return x.layer.id === 'places' || x.properties.k;
      });
      map.getCanvas().style.cursor = hit ? 'pointer' : '';
    });
  }

  // ---- events on the timeline: small markers, grouped when close, colour by kind
  var evBox = $('evmarks'), evTip = $('evtip'), selEvId = null;
  function evYear(ev) { return ev.show_year != null ? ev.show_year : ev.year; }
  function evDate(ev) {
    return ev.date_label || (fmtYear(ev.year) + (ev.year_to != null && ev.year_to > ev.year + 1 ? ' to ' + fmtYear(ev.year_to) : ''));
  }
  function eventHtml(ev) {
    var html = '<div class="name">' + esc(ev.title || ev.short || ev.id) + '</div>';
    html += '<div class="dates">' + badge(ev.status) + ' ' + esc(evDate(ev)) +
      (ev.lon == null ? ' &middot; place not known' : '') + '</div>';
    html += '<p>' + esc(ev.text) + '</p>';
    var ep = eventPics(ev);
    if (ep.list.length) html += picsHtml(ep.list, ep.head);
    return html + sourcesHtml(ev.fact_ids, srcs);
  }
  function selectEvent(ev) {
    stop();
    selEvId = ev.id;
    setPos(yearToPos(evYear(ev)));
    if (ev.lon != null) map.easeTo({ center: [ev.lon, ev.lat], duration: 900 });
    showSelection(eventHtml(ev));
    markSelected();
  }
  function markSelected() {
    Array.prototype.forEach.call(evBox.querySelectorAll('.evm'), function (b) {
      var on = (b.getAttribute('data-ids') || '').split(' ').indexOf(selEvId) >= 0;
      b.classList.toggle('sel', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function showTip(b, text) {
    evTip.textContent = text;
    evTip.hidden = false;
    var w = evTip.offsetWidth, x = b.offsetLeft + b.offsetWidth / 2 - w / 2;
    evTip.style.left = Math.max(0, Math.min(x, evBox.clientWidth - w)) + 'px';
  }
  function hideTip() { evTip.hidden = true; }
  function groupColour(g) {
    var k = g[0].kind;
    return g.every(function (e) { return e.kind === k; }) ? (KIND_COLOUR[k] || '#666') : '#555b66';
  }
  function buildEventMarkers() {
    var inset = 9, w = Math.max(1, evBox.clientWidth - 2 * inset), items = events.map(function (e) {
      return { e: e, x: inset + yearToPos(evYear(e)) * w };
    }).sort(function (a, b) { return a.x - b.x; });
    var groups = [];
    items.forEach(function (it) {
      var g = groups[groups.length - 1];
      if (g && it.x - g.x0 < 15) { g.items.push(it); } else groups.push({ x0: it.x, items: [it] });
    });
    evBox.querySelectorAll('.evm').forEach(function (b) { b.remove(); });
    groups.forEach(function (g) {
      var evs = g.items.map(function (i) { return i.e; });
      var x = g.items.reduce(function (a, i) { return a + i.x; }, 0) / g.items.length;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'evm' + (evs.length > 1 ? ' multi' : '');
      b.style.left = x + 'px';
      b.style.setProperty('--k', groupColour(evs));
      b.setAttribute('data-ids', evs.map(function (e) { return e.id; }).join(' '));
      var tip;
      if (evs.length === 1) {
        tip = (evs[0].short || evs[0].title) + ' (' + evDate(evs[0]) + ')';
        b.setAttribute('aria-label', 'Event: ' + (evs[0].title || evs[0].short) + ', ' + evDate(evs[0]));
      } else {
        b.textContent = String(evs.length);
        tip = evs.length + ' events: ' + evs.slice(0, 4).map(function (e) { return e.short || e.title; }).join('; ') + (evs.length > 4 ? '; and ' + (evs.length - 4) + ' more' : '');
        b.setAttribute('aria-label', evs.length + ' events close together: ' + evs.map(function (e) { return e.short || e.title; }).join(', '));
      }
      b.addEventListener('mouseenter', function () { showTip(b, tip); });
      b.addEventListener('focus', function () { showTip(b, tip); });
      b.addEventListener('mouseleave', hideTip);
      b.addEventListener('blur', hideTip);
      b.addEventListener('click', function () {
        if (evs.length === 1) { selectEvent(evs[0]); return; }
        stop();
        setPos(yearToPos(evYear(evs[0])));
        var h = '<div class="name">' + evs.length + ' events close together</div><ul class="evlist">';
        evs.forEach(function (e) { h += '<li><button type="button" data-id="' + esc(e.id) + '">' + esc(e.short || e.title) + ' <span class="when">' + esc(evDate(e)) + '</span></button></li>'; });
        showSelection(h + '</ul>');
        Array.prototype.forEach.call($('selection').querySelectorAll('.evlist button'), function (lb) {
          lb.addEventListener('click', function () {
            selectEvent(events.filter(function (x) { return x.id === lb.getAttribute('data-id'); })[0]);
          });
        });
        var first = $('selection').querySelector('.evlist button');
        if (first) first.focus();
      });
      evBox.appendChild(b);
    });
    markSelected();
  }

  function lineColour() {
    return ['match', ['get', 'kind'], 'wall', '#6b5a43', 'river', '#6f9bb5', 'oldriver', '#7aa6bd', 'greenline', '#b5342a', '#888'];
  }
  function lineWidth() {
    return ['interpolate', ['linear'], ['zoom'], 12, ['match', ['get', 'kind'], 'river', 2, 'oldriver', 2, 'greenline', 2.5, 1.5],
      17, ['match', ['get', 'kind'], 'river', 7, 'oldriver', 6, 'greenline', 5, 4]];
  }

  $('places-toggle').addEventListener('change', function () {
    if (ready) map.setLayoutProperty('places', 'visibility', this.checked ? 'visible' : 'none');
  });

  // ---- Pictures (piece PV): previews at their places, landmark and event panels, the 1882 plan. The viewer is the shared module city/photos.js.
  var PIC_YEARS = 60, PLAN_FROM = 1860, PLAN_TO = 1920;
  var photos = (data.photos || []).slice(), pById = {};
  photos.forEach(function (p) { pById[p.id] = p; });
  var pvMod = null;
  function pvLoad() {
    return pvMod || (pvMod = import('./city/photos.js?v=2612221840').catch(function (e) { showError('The picture viewer could not be loaded (' + e.message + ').'); throw e; }));
  }
  function picDate(p) {
    var d = String(p.date_label || p.year_from);
    if (p.certainty === 'circa' && !/^(about|circa|c\.)/i.test(d)) d = 'about ' + d;
    if (p.certainty === 'range') d = d.replace(/\s*[-\u2013]\s*/, ' to ');
    return d;
  }
  function gapOf(p, y) { return y < p.year_from ? p.year_from - y : y > p.year_to ? y - p.year_to : 0; }
  function placedPic(p) { return !(p.x === 0 && p.y === 0); }
  function landmarkPics(id) {
    return photos.filter(function (p) { return p.landmark_id === id; }).sort(function (a, b) { return a.year_from - b.year_from; });
  }
  function picsHtml(list, head) {
    if (!list.length) return '';
    return '<div class="pics"><h4>' + esc(head) + '</h4><ul class="pvs">' + list.map(function (p) {
      return '<li><button type="button" class="pvs-b" data-pic="' + esc(p.id) + '" aria-label="Open picture: ' + esc(p.title + ', ' + picDate(p) + (p.modern ? ' (modern photo)' : '')) + '">' +
        '<img loading="lazy" decoding="async" alt="" src="' + esc(p.thumb) + '"><span class="pvs-t">' + esc(picDate(p)) + (p.modern ? ' <em>modern</em>' : '') + '</span></button></li>';
    }).join('') + '</ul></div>';
  }
  function openPic(p, opener, list) {
    pvLoad().then(function (m) { m.openViewer({ list: list || m.related(photos, p), photo: p, opener: opener || document.activeElement }); }).catch(function () {});
  }
  function wirePics(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-pic]'), function (b) {
      b.addEventListener('click', function () {
        var ul = b.closest('ul'), list = Array.prototype.map.call(ul.querySelectorAll('[data-pic]'), function (x) { return pById[x.getAttribute('data-pic')]; });
        openPic(pById[b.getAttribute('data-pic')], b, list);
      });
    });
  }
  // event panels: the siege of 1570 gets the plans and the view drawn soon after (1570 to 1574); other events get dated pictures of the same
  // years within 250 m of the event, if any
  var SIEGE_IDS = ['map-camocio-1570', 'map-atlas-1571-a', 'map-atlas-1571-b', 'view-siege-1574'];
  function eventPics(ev) {
    var list = [];
    if (ev.kind === 'siege') {
      list = SIEGE_IDS.map(function (id) { return pById[id]; }).filter(Boolean);
      return { list: list, head: 'Plans and views of the siege, drawn 1570 to 1574 (not eyewitness pictures of this moment)' };
    }
    if (ev.lon != null) {
      var mx = 111320 * Math.cos(centre[1] * Math.PI / 180), ex = (ev.lon - centre[0]) * mx, ey = (ev.lat - centre[1]) * 110574;
      list = photos.filter(function (p) { return placedPic(p) && Math.abs(p.year_from - ev.year) <= 3 && Math.hypot(p.x - ex, p.y - ey) < 250; }).slice(0, 4);
    }
    return { list: list, head: 'Pictures of this time and place' };
  }

  var picsOn = false, picsAny = false, pins = null, pinsBuilding = false, citySec = $('citypics'), cityKey = '';
  function buildPins(m) {
    pins = m.clusterPhotos(photos).map(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'picpin off';
      b.innerHTML = '<img loading="lazy" decoding="async" alt="" src=""><span class="n" hidden></span>';
      var mk = new maplibregl.Marker({ element: b, anchor: 'bottom' }).setLngLat([c.lon, c.lat]).addTo(map);
      var pin = { c: c, el: b, img: b.firstChild, n: b.lastChild, rep: null, key: '', marker: mk };
      b.addEventListener('click', function (ev) { ev.stopPropagation(); if (pin.rep) openPic(pin.rep, b, m.related(photos, pin.rep)); });
      return pin;
    });
  }
  function updatePics() {
    if (!picsOn) return;
    if (!pins) {
      if (!pinsBuilding) { pinsBuilding = true; pvLoad().then(function (m) { buildPins(m); updatePics(); }).catch(function () {}); }
      return;
    }
    pins.forEach(function (pin) {
      var vis = pin.c.members.filter(function (p) { return picsAny || gapOf(p, year) <= PIC_YEARS; });
      var rep = null;
      vis.forEach(function (p) { if (!rep || gapOf(p, year) < gapOf(rep, year)) rep = p; });
      var key = rep ? rep.id + ':' + vis.length + ':' + (gapOf(rep, year) > 30 ? 1 : 0) : '';
      if (key === pin.key) return;
      pin.key = key; pin.rep = rep;
      pin.el.classList.toggle('off', !rep);
      if (!rep) return;
      pin.el.classList.toggle('faint', gapOf(rep, year) > 30);
      pin.img.src = rep.thumb;
      pin.n.hidden = vis.length < 2; pin.n.textContent = String(vis.length);
      pin.el.setAttribute('aria-label', 'Open picture: ' + rep.title + ', ' + picDate(rep) + (rep.modern ? ', modern photo' : '') + (vis.length > 1 ? ' (and ' + (vis.length - 1) + ' more at this place)' : ''));
    });
    // views and maps of the whole city have no place on the map: listed in the side panel
    var cl = photos.filter(function (p) { return !placedPic(p) && (picsAny || gapOf(p, year) <= PIC_YEARS); }).sort(function (a, b) { return a.year_from - b.year_from; });
    var ck = cl.map(function (p) { return p.id; }).join(',');
    if (ck !== cityKey) {
      cityKey = ck;
      citySec.innerHTML = cl.length ? picsHtml(cl, 'Views and maps of the whole city' + (picsAny ? '' : ' (within ' + PIC_YEARS + ' years)')) : '';
      citySec.hidden = !cl.length;
      wirePics(citySec);
    }
  }
  function setPics(on) {
    picsOn = on;
    $('pics-toggle').checked = on;
    $('pics-any').disabled = !on;
    if (pins) pins.forEach(function (p) { p.el.style.display = on ? '' : 'none'; });
    if (!on) { citySec.hidden = true; cityKey = ''; } else { if (pins) pins.forEach(function (p) { p.key = ''; }); updatePics(); }
  }
  $('pics-toggle').addEventListener('change', function () { setPics(this.checked); });
  $('pics-any').addEventListener('change', function () { picsAny = this.checked; if (pins) pins.forEach(function (p) { p.key = ''; }); cityKey = '\u0000'; updatePics(); });

  // The 1882 plan on the ground (data/curated/georef_1882.json, warped once to assets/photos/overlay-1882.jpg), available 1860 to 1920
  var OV = (data.pviews || {}).overlay_1882, planOn = false, planAdded = false, planShown = false;
  function updatePlan() {
    var cb = $('plan-toggle'), op = $('plan-op'), note = $('plan-note');
    if (!OV) { $('plan-row').hidden = true; return; }
    var avail = year >= (OV.year_from || PLAN_FROM) && year <= (OV.year_to || PLAN_TO);
    cb.disabled = !avail; op.disabled = !(avail && planOn);
    var show = avail && planOn;
    if (show && ready && !planAdded) {
      planAdded = true;
      map.addSource('plan1882', { type: 'image', url: OV.file, coordinates: OV.corners });
      map.addLayer({ id: 'plan1882', type: 'raster', source: 'plan1882', paint: { 'raster-opacity': op.value / 100, 'raster-fade-duration': 0 } }, 'roads');
    }
    if (planAdded) map.setLayoutProperty('plan1882', 'visibility', show ? 'visible' : 'none');
    if (ready && planShown !== show) { planShown = show; map.setPaintProperty('bld', 'fill-extrusion-opacity', show ? 0.2 : 0.95); }  // the plan must be seen through the buildings
    note.hidden = !(show || !avail);
    note.innerHTML = !avail ? 'Plan of 1882: available from ' + (OV.year_from || PLAN_FROM) + ' to ' + (OV.year_to || PLAN_TO) + '.' :
      esc(OV.title) + '. ' + esc(OV.author) + '. <a href="' + esc(OV.licence_url) + '" target="_blank" rel="noopener">' + esc(OV.licence) + '</a>, <a href="' + esc(OV.source_url) +
      '" target="_blank" rel="noopener">Wikimedia Commons</a>. Photograph of a wall copy, fitted to the map; features can be 10 to 20 m off.'; note.title = OV.note;
  }
  // the real town from the air: photos of 1963, 1993 and 2014 (Department of Lands and Surveys, CC BY 4.0), nine sheets a year, loaded only when asked for
  var airYear = '', airHas = {};
  function setAir(y) {
    var KX = 111320 * Math.cos(35.1747 * Math.PI / 180), KY = 110574, i, j, id;
    Object.keys(airHas).forEach(function (k) { airHas[k].forEach(function (q) { map.setLayoutProperty(q, 'visibility', k === y ? 'visible' : 'none'); }); });
    if (y && !airHas[y]) {
      airHas[y] = [];
      for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
        id = 'air' + y + i + j; var w = 33.364 + (-1500 + i * 1000) / KX, e = 33.364 + (-500 + i * 1000) / KX, s = 35.1747 + (-1500 + j * 1000) / KY, n = 35.1747 + (-500 + j * 1000) / KY;
        map.addSource(id, { type: 'image', url: 'assets/air/' + y + '_' + i + '_' + j + '.jpg', coordinates: [[w, n], [e, n], [e, s], [w, s]] });
        map.addLayer({ id: id, type: 'raster', source: id, paint: { 'raster-fade-duration': 0, 'raster-brightness-min': y === '1963' ? 0.1 : 0, 'raster-contrast': y === '1963' ? 0.35 : 0 } }, 'roads'); airHas[y].push(id);
      }
    }
    airYear = y;
    map.setPaintProperty('bld', 'fill-extrusion-opacity', y ? 0.18 : planShown ? 0.2 : 0.95);
    map.setPaintProperty('roads', 'line-opacity', y ? 0.25 : 1);
    $('air-note').hidden = !y;
    $('air-note').innerHTML = 'Photo taken from a plane in ' + (y === '1963' ? 'September 1963' : y) + '. Department of Lands and Surveys, Republic of Cyprus, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Our own buildings of that year are drawn over it, see-through, so you can compare.';
    if (y) { stop(); setPos(yearToPos(+y)); }
  }
  $('air').addEventListener('change', function () { if (ready) setAir(this.value); else this.value = ''; });
  $('plan-toggle').addEventListener('change', function () { planOn = this.checked; updatePlan(); });
  $('plan-op').addEventListener('input', function () { if (planAdded) map.setPaintProperty('plan1882', 'raster-opacity', this.value / 100); });
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get('any') === '1') { picsAny = true; $('pics-any').checked = true; }
    if (q.get('plan') === '1') { planOn = true; $('plan-toggle').checked = true; }
    if (q.get('pics') === '1' || q.get('photo')) setPics(true); else $('pics-any').disabled = true;
    var ph = q.get('photo');
    if (ph && pById[ph]) openPic(pById[ph], null);
  })();
  // initial era state (before the map loads)
  setPos(yearToPos(isNaN(y0) ? eras[0].from + 1 : y0));
  buildEventMarkers();
  window.addEventListener('resize', buildEventMarkers);
  // ?open=<landmark, lost-item, line or event id> opens its panel
  var openId = qs.get('open');
  var openInfo = openId && (lm[openId] || lost[openId] || (hist.lines || {})[openId]);
  if (openInfo) showSelection(itemHtml(openInfo, null, openId));
  else if (openId) { var oe = events.filter(function (x) { return x.id === openId; })[0]; if (oe) selectEvent(oe); }
  map.on('load', init);
}
})();


