// Piece PV: period photographs, engravings and maps. One ES module used by the 2D map (app.js, dynamic import) and the 3D city.
//   - openViewer(): the shared light box (plain JavaScript, no library, injects its own stylesheet photos.css)
//   - clusterPhotos(), related(), dateText(), picUrl(): helpers shared by both maps
//   - createPhotos({THREE, photos, camera, groundHeight, uYear, container, onOpen, ...}): the 3D module (preview cards + Compare)
// Data: web/data/photos.json (records) and web/data/photo-views.json (camera positions, 1882 overlay). Paths in the records are relative to web/.
const HERE = import.meta.url;
export const WEB = new URL('../', HERE).href;           // .../web/
let cssDone = false;
function ensureCss() {
  if (cssDone || typeof document === 'undefined') return;
  cssDone = true;
  if (document.querySelector('link[data-pv]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = new URL('./photos.css', HERE).href; l.setAttribute('data-pv', '1');
  document.head.appendChild(l);
}
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const picUrl = (rel) => new URL(rel, WEB).href;
export const isPlaced = (p) => !(p.x === 0 && p.y === 0);
export const altText = (p) => p.title + (p.caption ? '. ' + p.caption : '');

export async function loadJson(rel) {
  const r = await fetch(new URL(rel, WEB).href);
  if (!r.ok) throw new Error('HTTP ' + r.status + ' for ' + rel);
  return r.json();
}

// "about 1570", "1927 to 1931", "autumn 1878"
export function dateText(p) {
  let d = String(p.date_label || p.year_from);
  if (p.certainty === 'circa' && !/^(about|circa|c\.)/i.test(d)) d = 'about ' + d;
  if (p.certainty === 'range') d = d.replace(/\s*[-–]\s*/, ' to ');
  return d;
}
export const certText = (p) => ({ exact: 'dated', circa: 'approximate date', range: 'somewhere in this range' }[p.certainty] || '');
// how far (in years) a year lies from the picture's date range
export const yearGap = (p, year) => (year < p.year_from ? p.year_from - year : year > p.year_to ? year - p.year_to : 0);

// Several pictures at one place: greedy clusters, radius in metres (x, y of the records). Unplaced pictures (0, 0) are left out.
export function clusterPhotos(photos, radius = 25) {
  const out = [];
  photos.filter(isPlaced).forEach((p) => {
    let c = null;
    if (p.landmark_id) c = out.find((k) => k.landmark === p.landmark_id);
    if (!c) c = out.find((k) => !k.landmark && Math.hypot(k.x - p.x, k.y - p.y) < radius);
    if (!c) { c = { x: p.x, y: p.y, lon: p.lon, lat: p.lat, landmark: p.landmark_id || null, members: [] }; out.push(c); }
    c.members.push(p);
  });
  out.forEach((c) => c.members.sort((a, b) => a.year_from - b.year_from || a.id.localeCompare(b.id)));
  return out;
}
// Pictures of the same place or of nearby years (for previous / next in the viewer)
export function related(all, p) {
  const isMap = (q) => q.kind === 'map';
  let set = all.filter((q) => q.id === p.id || (p.landmark_id && q.landmark_id === p.landmark_id) ||
    (isPlaced(p) && isPlaced(q) && Math.hypot(q.x - p.x, q.y - p.y) < 90));
  if (set.length < 4) {
    const extra = all.filter((q) => !set.includes(q) && isMap(q) === isMap(p) && Math.abs(q.year_from - p.year_from) <= 40)
      .sort((a, b) => Math.abs(a.year_from - p.year_from) - Math.abs(b.year_from - p.year_from)).slice(0, 4 - set.length);
    set = set.concat(extra);
  }
  return set.sort((a, b) => a.year_from - b.year_from || a.id.localeCompare(b.id));
}
// Small clickable strip of previews (landmark panels). Returns an element, or null if there are none.
export function previewStrip(list, onPick) {
  if (!list.length) return null;
  ensureCss();
  const ul = el('ul', 'pvs');
  list.forEach((p, i) => {
    const li = el('li');
    const b = el('button', 'pvs-b');
    b.type = 'button';
    b.setAttribute('aria-label', 'Open picture: ' + p.title + ', ' + dateText(p) + (p.modern ? ' (modern photo)' : ''));
    b.innerHTML = '<img loading="lazy" decoding="async" alt="" src="' + esc(picUrl(p.thumb)) + '"><span class="pvs-t">' + esc(dateText(p)) + (p.modern ? ' <em>modern</em>' : '') + '</span>';
    b.addEventListener('click', () => onPick(p, i, b));
    li.appendChild(b); ul.appendChild(li);
  });
  return ul;
}

// ------------------------------------------------------------------------------------------------ the viewer
let V = null;
function buildViewer() {
  ensureCss();
  const root = el('div', 'pvx');
  root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'pvx-title'); root.setAttribute('aria-describedby', 'pvx-cap');
  root.innerHTML =
    '<div class="pvx-shade"></div>' +
    '<div class="pvx-box">' +
    '<div class="pvx-stage" tabindex="0" aria-label="Picture. Plus and minus zoom, arrow keys move it when zoomed, zero resets."><img class="pvx-img" alt="" draggable="false"><div class="pvx-busy" hidden>Loading the full picture</div></div>' +
    '<div class="pvx-side">' +
    '<div class="pvx-tools"><button type="button" class="pvx-zo" aria-label="Zoom out">&minus;</button><button type="button" class="pvx-zi" aria-label="Zoom in">+</button><button type="button" class="pvx-z0" aria-label="Reset zoom">1:1</button><span class="pvx-hint">Wheel or buttons zoom, drag to move</span><button type="button" class="pvx-x" aria-label="Close (Esc)">&times;</button></div>' +
    '<h2 id="pvx-title" class="pvx-title"></h2>' +
    '<p class="pvx-date"><time class="pvx-time"></time> <span class="pvx-cert"></span> <span class="pvx-modern" hidden>Modern photo</span> <span class="pvx-kind"></span></p>' +
    '<p id="pvx-cap" class="pvx-cap"></p>' +
    '<dl class="pvx-meta"><dt>Author</dt><dd class="pvx-au"></dd><dt>Licence</dt><dd class="pvx-li"></dd><dt>Source</dt><dd class="pvx-so"></dd></dl>' +
    '<div class="pvx-cmp" hidden><button type="button" class="pvx-cmpb">Compare with the city here</button></div>' +
    '<div class="pvx-nav"><button type="button" class="pvx-pv" aria-label="Previous picture">&larr; Earlier</button><span class="pvx-pos"></span><button type="button" class="pvx-nx" aria-label="Next picture">Later &rarr;</button></div>' +
    '<div class="pvx-live" aria-live="polite" role="status"></div>' +
    '</div></div>';
  document.body.appendChild(root);
  const q = (s) => root.querySelector(s);
  V = { root, stage: q('.pvx-stage'), img: q('.pvx-img'), busy: q('.pvx-busy'), list: [], i: 0, s: 1, tx: 0, ty: 0, opener: null, opts: {}, token: 0, open: false };
  q('.pvx-shade').addEventListener('click', closeViewer);
  q('.pvx-x').addEventListener('click', closeViewer);
  q('.pvx-pv').addEventListener('click', () => step(-1));
  q('.pvx-nx').addEventListener('click', () => step(1));
  q('.pvx-zi').addEventListener('click', () => zoomBy(1.4));
  q('.pvx-zo').addEventListener('click', () => zoomBy(1 / 1.4));
  q('.pvx-z0').addEventListener('click', () => { V.s = 1; V.tx = V.ty = 0; applyT(); });
  q('.pvx-cmpb').addEventListener('click', () => { const p = V.list[V.i], f = V.opts.onCompare; closeViewer(true); if (f) f(p); });
  // zoom and drag
  const st = V.stage;
  st.addEventListener('wheel', (e) => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.25 : 1 / 1.25, e.clientX, e.clientY); }, { passive: false });
  let drag = null;
  st.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, tx: V.tx, ty: V.ty, id: e.pointerId }; st.setPointerCapture(e.pointerId); st.classList.add('drag'); });
  st.addEventListener('pointermove', (e) => { if (!drag || V.s <= 1.001) return; V.tx = drag.tx + e.clientX - drag.x; V.ty = drag.ty + e.clientY - drag.y; applyT(); });
  const end = () => { drag = null; st.classList.remove('drag'); };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  st.addEventListener('dblclick', (e) => { if (V.s > 1.001) { V.s = 1; V.tx = V.ty = 0; applyT(); } else zoomBy(2.5, e.clientX, e.clientY); });
  // keyboard: captured before the page's own handlers (city.js walk keys, Esc) while the box is open
  document.addEventListener('keydown', onKey, true);
}
function onKey(e) {
  if (!V || !V.open) return;
  const k = e.key;
  if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeViewer(); return; }
  if (k === 'Tab') {
    const f = [...V.root.querySelectorAll('button:not([hidden]):not([disabled]), [tabindex="0"], a[href]')].filter((n) => !n.closest('[hidden]'));
    if (!f.length) return;
    const a = document.activeElement, first = f[0], last = f[f.length - 1];
    if (!V.root.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    e.stopPropagation();
    return;
  }
  const onBtn = document.activeElement && document.activeElement.tagName === 'BUTTON' && (k === 'Enter' || k === ' ');
  if (!onBtn) {
    if (k === '+' || k === '=') { zoomBy(1.4); e.preventDefault(); }
    else if (k === '-' || k === '_') { zoomBy(1 / 1.4); e.preventDefault(); }
    else if (k === '0') { V.s = 1; V.tx = V.ty = 0; applyT(); e.preventDefault(); }
    else if (k.startsWith('Arrow')) {
      if (V.s > 1.001) { const d = 60; if (k === 'ArrowLeft') V.tx += d; else if (k === 'ArrowRight') V.tx -= d; else if (k === 'ArrowUp') V.ty += d; else V.ty -= d; applyT(); }
      else if (k === 'ArrowLeft') step(-1); else if (k === 'ArrowRight') step(1);
      e.preventDefault();
    }
  }
  e.stopPropagation(); // the page behind must not see keys (WASD, Space, Esc) while the box is open
}
function applyT() {
  const r = V.stage.getBoundingClientRect(), s = V.s;
  const mx = (r.width * (s - 1)) / 2 + 40, my = (r.height * (s - 1)) / 2 + 40;
  V.tx = Math.max(-mx, Math.min(mx, V.tx)); V.ty = Math.max(-my, Math.min(my, V.ty));
  V.img.style.transform = 'translate(' + V.tx + 'px,' + V.ty + 'px) scale(' + s + ')';
  V.stage.classList.toggle('zoomed', s > 1.001);
}
function zoomBy(f, cx, cy) {
  const r = V.stage.getBoundingClientRect(), s0 = V.s, s1 = Math.max(1, Math.min(8, s0 * f));
  if (cx == null) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
  // keep the point under the cursor fixed: offsets are relative to the stage centre
  const px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2), k = s1 / s0;
  V.tx = px - (px - V.tx) * k; V.ty = py - (py - V.ty) * k; V.s = s1;
  if (s1 === 1) V.tx = V.ty = 0;
  applyT();
}
function step(d) {
  const n = V.i + d;
  if (n < 0 || n >= V.list.length) return;
  V.i = n; show();
  const btn = V.root.querySelector(d < 0 ? '.pvx-pv' : '.pvx-nx');
  if (btn.disabled) V.stage.focus();
}
function show() {
  const p = V.list[V.i], root = V.root, q = (s) => root.querySelector(s);
  const tok = ++V.token;
  V.s = 1; V.tx = V.ty = 0; applyT();
  q('.pvx-title').textContent = p.title;
  const t = q('.pvx-time'); t.textContent = dateText(p); t.setAttribute('datetime', String(p.year_from));
  q('.pvx-cert').textContent = '(' + certText(p) + ')';
  q('.pvx-modern').hidden = !p.modern;
  q('.pvx-kind').textContent = { photo: 'Photograph', engraving: 'Engraving', map: 'Map or plan', painting: 'Painting' }[p.kind] || '';
  q('.pvx-cap').textContent = p.caption || '';
  q('.pvx-au').textContent = p.author || 'Unknown';
  q('.pvx-li').innerHTML = p.licence_url ? '<a href="' + esc(p.licence_url) + '" target="_blank" rel="noopener">' + esc(p.licence) + '</a>' : esc(p.licence);
  q('.pvx-so').innerHTML = p.source_url ? '<a href="' + esc(p.source_url) + '" target="_blank" rel="noopener">Page of the picture (Wikimedia Commons)</a>' : '';
  const cmp = q('.pvx-cmp'), can = V.opts.onCompare && (!V.opts.canCompare || V.opts.canCompare(p));
  cmp.hidden = !can;
  q('.pvx-pv').disabled = V.i === 0; q('.pvx-nx').disabled = V.i === V.list.length - 1;
  q('.pvx-pos').textContent = (V.i + 1) + ' of ' + V.list.length;
  q('.pvx-live').textContent = 'Picture ' + (V.i + 1) + ' of ' + V.list.length + ': ' + p.title + ', ' + dateText(p) + (p.modern ? ', modern photo' : '');
  // the small preview is already in the browser cache; the full picture loads only now
  V.img.alt = altText(p);
  V.img.src = picUrl(p.thumb);
  V.img.classList.add('lowres');
  V.busy.hidden = false;
  const full = new Image();
  full.onload = () => { if (tok !== V.token) return; V.img.src = full.src; V.img.classList.remove('lowres'); V.busy.hidden = true; };
  full.onerror = () => { if (tok !== V.token) return; V.busy.textContent = 'The full picture could not be loaded.'; };
  V.busy.textContent = 'Loading the full picture';
  full.src = picUrl(p.file);
}
// opts: {list, index | photo, opener, onClose, onCompare(photo), canCompare(photo)}
export function openViewer(opts) {
  if (!V) buildViewer();
  V.opts = opts;
  V.list = opts.list && opts.list.length ? opts.list : [opts.photo];
  V.i = Math.max(0, opts.photo ? V.list.indexOf(opts.photo) : (opts.index || 0));
  V.opener = opts.opener || document.activeElement;
  V.root.hidden = false; V.open = true;
  document.documentElement.classList.add('pvx-open');
  show();
  V.root.querySelector('.pvx-x').focus();
}
export function closeViewer(keepFocus) {
  if (!V || !V.open) return;
  V.open = false; V.root.hidden = true; V.token++;
  V.img.removeAttribute('src');
  document.documentElement.classList.remove('pvx-open');
  const o = V.opener, cb = V.opts.onClose;
  if (!keepFocus && o && o.isConnected && o.focus) o.focus();
  if (cb) cb();
}
export const isViewerOpen = () => !!(V && V.open);

// ------------------------------------------------------------------------------------------------ the 3D module
// createPhotos({THREE, photos, camera, groundHeight, uYear, container, onOpen, views, flyTo, controls, setYear, far, maxCards, enabled})
//   groundHeight(x, z, year): world height at world x, z (z = -y of the records). uYear is the year uniform ({value}); update(year) is called by the city each frame.
//   views: contents of photo-views.json (views[id] = {x, y, eye, direction, fov, sure, note}); flyTo(pos, target, ms): the city's own flight (optional);
//   setYear(year): moves the city's year (optional). Returns {update(year, state), setEnabled(bool), setWalking(bool), forLandmark(id), landmarkStrip(id), open(id), dispose()}.
export function createPhotos(o) {
  ensureCss();
  const { THREE, camera, groundHeight, container, onOpen } = o;
  const photos = o.photos || [];
  const viewsDoc = o.views || {}, VIEWS = viewsDoc.views || viewsDoc;
  const far = o.far || 1800, MAXC = o.maxCards || 12, FPS_MIN = 25;
  const viewOf = (p) => {
    const v = VIEWS[p.id];
    if (v && v.x != null && v.direction != null) return v;
    return null;
  };
  const clusters = clusterPhotos(photos);
  const byId = new Map(photos.map((p) => [p.id, p]));
  let enabled = o.enabled !== false, walking = false, forced = false, suspended = false;
  let fps = 60, lastT = 0, lastYear = NaN, lastCheck = 0, lastCalc = 0;
  const lastM = new Float32Array(16);
  const v3 = new THREE.Vector3();
  let layer = null;
  const cards = new Map();           // cluster -> {btn, shown}
  const asRect = () => (container === document.body || container === document.documentElement) ? { w: innerWidth, h: innerHeight } : { w: container.clientWidth, h: container.clientHeight };

  function getLayer() {
    if (layer) return layer;
    layer = el('div', 'pvl');
    if (container === document.body || container === document.documentElement) layer.classList.add('pvl-fixed');
    else if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
    container.appendChild(layer);
    return layer;
  }
  const effective = () => enabled && !suspended;
  function hideAll() { cards.forEach((c) => { if (c.shown) { c.btn.style.display = 'none'; c.shown = false; } }); }

  function weight(p, year) {
    const d = yearGap(p, year);
    return d <= 10 ? 1 : d >= 60 ? 0 : 1 - (d - 10) / 50;
  }
  function cardFor(c) {
    let k = cards.get(c);
    if (k) return k;
    const b = el('button', 'pvc');
    b.type = 'button';
    b.innerHTML = '<img loading="lazy" decoding="async" alt=""><span class="pvc-y"></span><span class="pvc-n" hidden></span>';
    b.addEventListener('click', () => openFor(c.cur || c.members[0], b));
    getLayer().appendChild(b);
    k = { btn: b, img: b.firstChild, y: b.children[1], n: b.children[2], shown: false, pid: '', op: -1, tx: '' };
    cards.set(c, k);
    return k;
  }

  function update(year, st) {
    if (st && st.walking !== undefined && st.walking !== walking) setWalking(st.walking);
    if (!enabled) return;                       // disabled: nothing else runs
    const now = performance.now();
    if (lastT) { const dt = now - lastT; if (dt > 0 && dt < 250) fps += (1000 / dt - fps) * 0.05; }
    lastT = now;
    if (walking && now - lastCheck > 1000) { lastCheck = now; if (!forced && !suspended && fps < FPS_MIN) { suspended = true; hideAll(); if (o.onNotice) o.onNotice('Picture cards are off while walking: the frame rate is below ' + FPS_MIN + '.'); } }
    if (suspended) return;
    if (year == null) year = uYear ? uYear.value : 0;
    // nothing moved: leave the cards as they are (checked about twice a second)
    camera.updateMatrixWorld();
    const m = camera.matrixWorld.elements;
    let same = year === lastYear && now - lastCalc < 500;
    if (same) for (let i = 0; i < 16; i++) if (Math.abs(m[i] - lastM[i]) > 1e-5) { same = false; break; }
    if (same) return;
    lastYear = year; for (let i = 0; i < 16; i++) lastM[i] = m[i];
    lastCalc = now;
    const { w, h } = asRect(), cand = [];
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    for (const c of clusters) {
      let best = null, bw = 0;
      for (const p of c.members) { const wt = weight(p, year); if (wt > bw || (wt === bw && wt > 0 && best && yearGap(p, year) < yearGap(best, year))) { bw = wt; best = p; } }
      if (!best) continue;
      const z = -c.y, gy = groundHeight ? groundHeight(c.x, z, year) : 0;
      v3.set(c.x, (isFinite(gy) ? gy : 0) + 14, z);
      const dist = camera.position.distanceTo(v3);
      if (dist > far) continue;
      if (o.occluded && camera.position.y < 160 && o.occluded(camera.position.x, camera.position.y, camera.position.z, c.x, v3.y, z)) continue; // round 12: a building in the way hides the card
      v3.project(camera);
      if (v3.z > 1 || v3.z < -1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05) continue;     // behind the camera or off screen
      cand.push({ c, best, wt: bw * Math.min(1, (far - dist) / (far * 0.25)), dist, sx: (v3.x * 0.5 + 0.5) * w, sy: (-v3.y * 0.5 + 0.5) * h });
    }
    cand.sort((a, b) => a.dist - b.dist);
    const acc = [];
    for (const k of cand) {
      if (acc.length >= MAXC) break;
      if (acc.some((a) => Math.abs(a.sx - k.sx) < 58 && Math.abs(a.sy - k.sy) < 50)) continue;   // crowded
      acc.push(k);
    }
    const on = new Set(acc.map((a) => a.c));
    cards.forEach((k, c) => { if (!on.has(c) && k.shown) { k.btn.style.display = 'none'; k.shown = false; } });
    for (const a of acc) {
      const k = cardFor(a.c);
      a.c.cur = a.best;
      if (!k.shown) { k.btn.style.display = ''; k.shown = true; }
      if (k.pid !== a.best.id) {
        k.pid = a.best.id; k.img.src = picUrl(a.best.thumb);
        k.y.textContent = a.best.year_from + (a.best.modern ? ' *' : '');
        const vis = a.c.members.filter((p) => weight(p, year) > 0).length;
        k.n.hidden = vis < 2; k.n.textContent = '+' + (vis - 1);
        k.btn.setAttribute('aria-label', 'Open picture: ' + a.best.title + ', ' + dateText(a.best) + (a.best.modern ? ', modern photo' : '') + (vis > 1 ? ' (and ' + (vis - 1) + ' more here)' : ''));
      }
      const tx = 'translate(' + Math.round(a.sx) + 'px,' + Math.round(a.sy) + 'px) translate(-50%,-100%)';
      if (k.tx !== tx) { k.tx = tx; k.btn.style.transform = tx; }
      const op = Math.round(a.wt * 100) / 100;
      if (k.op !== op) { k.op = op; k.btn.style.opacity = op; k.btn.style.pointerEvents = op < 0.25 ? 'none' : ''; }
    }
  }

  function openFor(p, opener) {
    if (onOpen) onOpen(p);
    openViewer({ list: related(photos, p), photo: p, opener, onCompare: compare, canCompare: (q) => !!viewOf(q) });
  }

  // ---- Compare: fly to the place, look the same way, show the old picture over the city with an opacity slider
  let cmp = null, anim = 0;
  function endCompare() {
    if (!cmp) return;
    cancelAnimationFrame(anim);
    cmp.ov.remove(); cmp.panel.remove();
    removeEventListener('keydown', cmp.key, true);
    if (cmp.fov0 != null) { camera.fov = cmp.fov0; camera.updateProjectionMatrix(); }
    if (cmp.polar0 != null && o.controls) o.controls.maxPolarAngle = cmp.polar0;
    cmp = null;
  }
  function compare(p) {
    const v = viewOf(p);
    if (!v) return;
    endCompare();
    if (o.setYear) o.setYear(Math.round((p.year_from + p.year_to) / 2));
    const z = -v.y, gy = groundHeight ? groundHeight(v.x, z, p.year_from) : 0;
    const pos = new THREE.Vector3(v.x, (isFinite(gy) ? gy : 0) + (v.eye || 1.7), z);
    const h = v.direction * Math.PI / 180, pitch = (v.pitch || 0) * Math.PI / 180;
    const tgt = pos.clone().add(new THREE.Vector3(Math.sin(h) * Math.cos(pitch), Math.sin(pitch), -Math.cos(h) * Math.cos(pitch)).multiplyScalar(40));
    const ov = el('div', 'pvo'), img = el('img'), panel = el('div', 'pvo-panel');
    img.alt = altText(p); img.src = picUrl(p.file); ov.appendChild(img);
    ov.style.opacity = '0.5';
    panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', 'Compare the old picture with the city');
    panel.innerHTML = '<b></b><label>Old picture <input type="range" min="0" max="100" value="50" aria-label="Opacity of the old picture"></label>' +
      '<button type="button" class="pvo-o">Details</button><button type="button" class="pvo-x">Close compare</button><span class="pvo-n"></span>';
    panel.firstChild.textContent = p.title + ' (' + dateText(p) + ')';
    panel.querySelector('.pvo-n').textContent = v.sure ? 'Camera position: ' + v.sure + ' certainty' + (v.fov ? '; the width of the view is a guess' : '') : '';
    const rng = panel.querySelector('input');
    rng.addEventListener('input', () => { ov.style.opacity = String(rng.value / 100); });
    panel.querySelector('.pvo-x').addEventListener('click', endCompare);
    panel.querySelector('.pvo-o').addEventListener('click', (e) => openFor(p, e.currentTarget));
    const key = (e) => { if (e.key === 'Escape' && !isViewerOpen()) { endCompare(); } };
    addEventListener('keydown', key, true);
    document.body.appendChild(ov); document.body.appendChild(panel);
    cmp = { ov, panel, key, fov0: null, polar0: null };
    if (o.controls && pitch > 0) { cmp.polar0 = o.controls.maxPolarAngle; o.controls.maxPolarAngle = Math.PI; }   // the orbit controls would lift the camera above the target (no upward look)
    // match the width of the view to the old picture (guess), so that the overlay lines up better
    if (v.fov && camera.isPerspectiveCamera) {
      const asp = innerWidth / innerHeight, pa = p.w / p.h, dispH = Math.min(innerHeight, innerWidth / pa);
      const vf = 2 * Math.atan(Math.tan(v.fov * Math.PI / 360) / pa);
      cmp.fov0 = camera.fov;
      camera.fov = 2 * Math.atan(Math.tan(vf / 2) * innerHeight / dispH) * 180 / Math.PI;
      camera.aspect = asp; camera.updateProjectionMatrix();
    }
    if (o.flyTo) o.flyTo(pos, tgt, 2000);
    else {
      const p0 = camera.position.clone(), t0 = o.controls ? o.controls.target.clone() : camera.position.clone().add(new THREE.Vector3(0, 0, -40)), s = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - s) / 1600), e = k * k * (3 - 2 * k);
        camera.position.lerpVectors(p0, pos, e);
        const tt = new THREE.Vector3().lerpVectors(t0, tgt, e);
        if (o.controls) { o.controls.target.copy(tt); o.controls.update(); } else camera.lookAt(tt);
        if (k < 1 && cmp) anim = requestAnimationFrame(tick);
      };
      anim = requestAnimationFrame(tick);
    }
    panel.querySelector('input').focus();
  }

  function setEnabled(b) {
    enabled = !!b;
    if (walking && enabled) { forced = true; suspended = false; }
    if (!enabled) { hideAll(); lastYear = NaN; if (layer) layer.hidden = true; }
    else { if (layer) layer.hidden = false; lastYear = NaN; lastT = 0; }
  }
  function setWalking(w) {
    walking = !!w;
    if (!walking) { suspended = false; forced = false; lastYear = NaN; }
    else { lastCheck = performance.now(); }
  }
  const forLandmark = (id) => photos.filter((p) => p.landmark_id === id).sort((a, b) => a.year_from - b.year_from);
  function landmarkStrip(id) {
    const list = forLandmark(id);
    return previewStrip(list, (p, i, b) => openViewer({ list, photo: p, opener: b, onCompare: compare, canCompare: (q) => !!viewOf(q) }));
  }
  function stripFor(list) { // round 12: preview strip for any list of pictures (event cards)
    list = list.filter(Boolean);
    return list.length ? previewStrip(list, (p, i, b) => openViewer({ list, photo: p, opener: b, onCompare: compare, canCompare: (q) => !!viewOf(q) })) : null;
  }
  function open(id) { const p = byId.get(id); if (p) openFor(p, document.activeElement); }
  function dispose() {
    endCompare(); closeViewer();
    if (layer) layer.remove();
    cards.clear(); layer = null; enabled = false;
  }
  return { update, setEnabled, setWalking, forLandmark, landmarkStrip, stripFor, byId, open, compare, dispose, get enabled() { return enabled; }, get suspended() { return suspended; }, get fps() { return fps; }, visibleCount: () => [...cards.values()].filter((k) => k.shown).length };
}
