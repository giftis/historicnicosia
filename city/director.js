// Round 16: the director. It plays an event as a short sequence: camera moves, one sentence at a time in the card, labels with a thin line that point at
// things, and weather. Scenes are added with add(eventId, scene):
//   { dur, storm: 0..1, steps: [{ at, text, cam: { x, n, dist, height, heading }, labels: [{ x, n, h, title, sub }] }], play(p, t, dt), stop() }
//   p = progress 0..1 (from `keys`: [[seconds, p], ...]); x east, n north, in metres. Texts must follow from the event's sources.
const CSS = `body.dir-active #lm-labels,body.dir-active .ev-label{display:none!important}
#dir-labels{position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden}
.dl{position:absolute;left:0;top:0;opacity:0;transition:opacity .45s}.dl.on{opacity:1}
.dl i{position:absolute;left:0;bottom:0;width:1px;height:54px;background:linear-gradient(rgba(255,255,255,.95),rgba(255,255,255,.35))}.dl i::after{content:"";position:absolute;left:-3px;bottom:-3px;width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(255,255,255,.28)}
.dl div{position:absolute;left:0;bottom:54px;transform:translateX(-14px);background:rgba(255,255,255,.74);color:#2c4660;border-left:2px solid #46b4d8;padding:5px 11px 6px;border-radius:0;box-shadow:0 0 14px rgba(120,200,235,.4);width:max-content;max-width:250px}
.dl.side i{top:0;height:1px;width:auto;bottom:auto;transform-origin:0 0;background:rgba(255,255,255,.9)}.dl.side i::after{left:-3px;bottom:-3px}.dl.side div{left:0;bottom:auto;top:0;transform:none}
.dl b{display:block;text-transform:uppercase;letter-spacing:.1em;font:500 11px/1.35 "Segoe UI",system-ui,sans-serif}.dl small{display:block;font:400 11.5px/1.35 "Segoe UI",system-ui,sans-serif;color:#5a7890;margin-top:1px}
#dir-sky{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity 1.6s;mix-blend-mode:multiply;background:linear-gradient(#5d6a7c,#8b93a0 45%,#a8a39b)}
#dir-rain{position:fixed;inset:-30% -10%;pointer-events:none;z-index:2;opacity:0;transition:opacity 1.6s;overflow:hidden;transform:rotate(9deg)}
#dir-rain i{position:absolute;inset:-100% 0 0;background-repeat:repeat;animation:dirrain linear infinite;will-change:transform}
@keyframes dirrain{to{transform:translateY(50%)}}
.ev-card.dir-on>p{display:none}.ev-steps{margin:8px 0 2px;min-height:4.4em;border-top:1px solid var(--line);padding-top:8px;font-weight:600}.ev-dots{display:flex;gap:5px;margin-top:7px}.ev-dots button{flex:1;height:5px;padding:0;border:0;border-radius:3px;background:rgba(90,120,140,.28);cursor:pointer}.ev-dots button.on{background:#46b4d8}
@media (prefers-reduced-motion:reduce){#dir-rain{display:none}}`;
const rainTile = (n, len, op, seed) => { let r = seed, s = ''; const R = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; for (let i = 0; i < n; i++) { const x = R() * 400, y = R() * 400, l = len * (0.6 + R() * 0.8); s += `<line x1='${x.toFixed(0)}' y1='${y.toFixed(0)}' x2='${x.toFixed(0)}' y2='${(y + l).toFixed(0)}' stroke='white' stroke-opacity='${(op * (0.5 + R() * 0.5)).toFixed(2)}' stroke-width='1'/>`; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'>${s}</svg>`)}")`; };

export function createDirector({ THREE, camera, flyTo, groundAt, sun, hemi, drift, overview }) { // drift(dt): a slow turn round the place once the camera has arrived, so the picture is never frozen
  const el = (id, tag = 'div') => { const e = document.createElement(tag); e.id = id; document.body.appendChild(e); return e; };
  { const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  const sky = el('dir-sky'), rain = el('dir-rain'), box = el('dir-labels'), scenes = new Map(), V = new THREE.Vector3();
  for (const [n, len, op, size, dur] of [[70, 34, 0.5, 400, 0.85], [90, 20, 0.32, 260, 1.15]]) { const i = document.createElement('i'); i.style.backgroundImage = rainTile(n, len, op, n * 77 + 1); i.style.backgroundSize = size + 'px ' + size + 'px'; i.style.animationDuration = dur + 's'; i.style.animationPlayState = 'paused'; rain.appendChild(i); }
  const base = { sun: sun.intensity, hemi: hemi.intensity }; let cur = null, t = 0, step = -1, labels = [], cardEl = null, steps = null, dots = null, storm = 0, free = false, year = 0, raw = null, rawT = 0;
  const lerpKeys = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const a = K[i - 1], b = K[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return K[K.length - 1][1]; };
  let ready = null; // round 22: the event whose first camera is already on its way (Play sends it off while the years are still running)
  function shoot(c, ms) { if (!c || free) return; if (c.overview) { overview(cur ? cur.id : '', ms); return; } const h = c.heading * Math.PI / 180, gy = groundAt(c.x, -c.n, year); flyTo([c.x - Math.sin(h) * c.dist, gy + c.height, -(c.n - Math.cos(h) * c.dist)], [c.x, gy + (c.up || 2), -c.n], ms); }
  function setLabels(L, late) { // late (ms): wait until the camera has nearly arrived
    const old = labels; labels = (L || []).map((q) => { const e = document.createElement('div'); e.className = 'dl'; e.innerHTML = '<i></i><div><b></b><small></small></div>'; e.querySelector('b').textContent = q.title; const s = e.querySelector('small'); s.textContent = q.sub || ''; if (!q.sub) s.remove(); box.appendChild(e); setTimeout(() => e.classList.add('on'), late || 30); if (q.r) e.classList.add('side'); return { e, r: q.r || 0, off: q.off ? t + q.off : 1e9, line: e.querySelector('i'), box: e.querySelector('div'), p: new THREE.Vector3(q.x, groundAt(q.x, -q.n, year) + (q.h || 6) * (q.r ? 0.5 : 1), -q.n) }; }); for (const o of old) { o.e.classList.remove('on'); setTimeout(() => o.e.remove(), 500); } }
  function go(i, ms) { const S = cur.steps[i]; step = i; if (steps) steps.textContent = S.text; if (dots) [...dots.children].forEach((b, k) => b.classList.toggle('on', k <= i)); if (i === 0 && ready === cur.id) ready = null; else shoot(S.cam, ms); setLabels(S.labels, free ? 0 : Math.min(1700, ms * 0.8)); }
  const api = {
    /* the story plays a scene's water and weather with its own camera: fx(id, seconds) and fx(null) */ fx(id, sec) { const s = id && scenes.get(id); if (!s) { if (raw) { raw.stop && raw.stop(); raw = null; } return; } if (raw !== s) { if (raw && raw.stop) raw.stop(); raw = s; year = NaN; if (s.start) s.start(); } const d = Math.min(0.1, Math.max(0, sec - rawT)); rawT = sec; if (s.play) s.play(lerpKeys(s.keys || [[0, 0], [s.dur, 1]], sec), sec, d); },
    labels(L, yr) { if (yr != null) year = yr; const keep = t; if (!cur) t = 0; setLabels(L); if (cur) t = keep; },
    scenes, add(id, s) { scenes.set(id, s); }, has: (id) => scenes.has(id), holdFor: (e) => (scenes.has(e.id) ? scenes.get(e.id).dur : 0), get active() { return !!cur; }, get id() { return cur && cur.id; },
    recentre() { if (!cur) return false; free = false; shoot(cur.steps[Math.max(0, step)].cam, 1200); return true; },
    prepare(e, ms) { const s0 = scenes.get(e.id); if (!s0) return false; const st = typeof s0.steps === 'function' ? s0.steps() : s0.steps, c = st[0] && st[0].cam; if (!c) return false; free = false; year = e.show_year; if (c.overview) overview(e.id, ms, e.show_year); else shoot(c, ms); ready = e.id; return true; },
    release() { free = true; ready = null; }, // the visitor took the camera: texts and labels go on, the camera stays with them
    start(e, card) { api.stop(); const s0 = scenes.get(e.id); if (!s0) return false; year = e.show_year; const s = Object.assign({}, s0, { steps: typeof s0.steps === 'function' ? s0.steps() : s0.steps }); cur = Object.assign({ id: e.id }, s); document.body.classList.add('dir-active'); t = 0; free = false; year = e.show_year;
      if (card) { steps = document.createElement('div'); steps.className = 'ev-steps'; dots = document.createElement('div'); dots.className = 'ev-dots'; s.steps.forEach((q, i) => { const b = document.createElement('button'); b.type = 'button'; b.title = q.text; b.setAttribute('aria-label', 'Part ' + (i + 1) + ': ' + q.text); b.onclick = () => { t = q.at; free = false; go(i, 1600); }; dots.appendChild(b); }); const p = card.querySelector('p'); p.after(steps, dots); card.classList.add('dir-on'); cardEl = card; }
      if (s.start) s.start(); go(0, 2000); return true; },
    stop() { if (!cur) return; if (cur.stop) cur.stop(); if (cardEl) cardEl.classList.remove('dir-on'); cardEl = null; document.body.classList.remove('dir-active'); cur = null; step = -1; steps = dots = null; setLabels([]); },
    update(dt) {
      if (!cur) t += dt;
      const want = cur ? cur.storm || 0 : raw ? raw.storm || 0 : 0; if (Math.abs(storm - want) > 0.002) { storm += (want - storm) * Math.min(1, dt * 1.6); sun.intensity = base.sun * (1 - 0.6 * storm); hemi.intensity = base.hemi * (1 + 0.5 * storm); } else storm = want;
      const on = want > 0; if ((sky.dataset.on === '1') !== on) { sky.dataset.on = on ? '1' : '0'; sky.style.opacity = on ? 0.62 : 0; rain.style.opacity = on ? 0.75 : 0; for (const i of rain.children) i.style.animationPlayState = on ? 'running' : 'paused'; }
      if (cur) { t += dt; let i = cur.steps.length - 1; while (i > 0 && cur.steps[i].at > t) i--; if (i > step) go(i, 2600); if (t > cur.dur && cardEl) { cardEl.classList.remove('dir-on'); cardEl = null; } if (cur.play) cur.play(lerpKeys(cur.keys || [[0, 0], [cur.dur, 1]], t), t, dt);
        if (drift && !free && t < cur.dur + 1.5) drift(dt); }
      const w = innerWidth, h = innerHeight; for (const l of labels) { V.copy(l.p).project(camera); const ok = V.z < 1 && Math.abs(V.x) < 1.02 && Math.abs(V.y) < 1.02; l.e.style.display = ok ? '' : 'none'; if (t > l.off) l.e.classList.remove('on'); if (ok && l.r) { const R = Math.min(h * 0.42, l.r / Math.max(1, camera.position.distanceTo(l.p) * Math.tan(camera.fov * Math.PI / 360)) * h / 2), sx = (V.x * 0.5 + 0.5) * w, sd = sx + R + 300 > w ? -1 : 1, ax = sd * R * 0.8, ay = -R * 0.25, bx = sd * (R + 34), by = -R * 0.55 - 26, len = Math.hypot(bx - ax, by - ay); // the label stands beside the building, a thin line points at it
          l.line.style.width = len.toFixed(1) + 'px'; l.line.style.transform = 'translate(' + ax.toFixed(1) + 'px,' + ay.toFixed(1) + 'px) rotate(' + Math.atan2(by - ay, bx - ax).toFixed(3) + 'rad)'; l.box.style.transform = 'translate(' + (sd > 0 ? bx : bx - l.box.offsetWidth).toFixed(1) + 'px,' + (by - l.box.offsetHeight / 2).toFixed(1) + 'px)'; }
        if (ok) l.e.style.transform = 'translate(' + ((V.x * 0.5 + 0.5) * w).toFixed(1) + 'px,' + ((-V.y * 0.5 + 0.5) * h).toFixed(1) + 'px)'; }
      return !!cur || !!raw || storm > 0.01;
    } };
  return api;
}
