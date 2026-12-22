// Round 52: "where are we?" A small glass map in the corner: the town of that year (houses, ways, river, wall), the place of the memory, the way from the last one,
// and the direction in which the camera looks. Below it, in words, how far it is from St Sophia. North is up. A click shows the whole town.
const CSS = `#loc{position:fixed;right:12px;top:54px;width:158px;padding:5px;background:rgba(255,255,255,.46);border:1px solid var(--line);z-index:4;cursor:pointer;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);color:var(--ink);font:inherit;text-align:left;letter-spacing:0;text-transform:none;box-shadow:none;border-radius:0;display:block}
#loc[hidden]{display:none}#loc:hover{background:rgba(255,255,255,.75);border-color:var(--cy)}
#loc canvas{display:block;width:146px;height:146px}#loc span{display:block;font-size:11px;line-height:1.3;margin:4px 2px 1px;min-height:1.3em}
body.storying #loc,body.day #loc,body.walking #loc{display:none}body:not(.ev-open):not(.chron-on) #side:not([hidden])~#loc,body.side-open:not(.ev-open):not(.chron-on) #loc{display:none}
@media(max-width:900px){#loc{width:104px;padding:4px;top:48px;right:8px}#loc canvas{width:94px;height:94px}#loc span{font-size:9.5px;margin-top:2px}}
@media(max-height:470px){#loc{width:88px}#loc canvas{width:78px;height:78px}#loc span{display:none}}`;
const DIR = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export function createLocator({ city, med, oldRiver, newRiver, stood, sophia, onClick }) {
  { const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  const box = document.createElement('button'); box.id = 'loc'; box.type = 'button'; box.title = 'Where we are. North is up. Click to see the whole town.'; const cv = document.createElement('canvas'), cap = document.createElement('span'); box.append(cv, cap); document.body.appendChild(box); box.onclick = onClick;
  const PX = 292, C = [-40, -20], base = document.createElement('canvas'); cv.width = cv.height = base.width = base.height = PX; const g = cv.getContext('2d'), b = base.getContext('2d');
  const houses = stood.map((h) => { let x = 0, n = 0, x0 = 1e9, x1 = -1e9, n0 = 1e9, n1 = -1e9; for (const p of h.r) { x += p[0]; n += p[1]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); n0 = Math.min(n0, p[1]); n1 = Math.max(n1, p[1]); } return { x: (x0 + x1) / 2, n: (n0 + n1) / 2, w: x1 - x0, d: n1 - n0, f: h.f, t: h.t, k: h.k }; });
  const walls = city.lines.filter((l) => l.kind === 'wall' && l.f >= 1567).map((l) => { const P = []; for (let i = 0; i + 1 < l.p.length; i += 2) P.push([l.p[i], l.p[i + 1]]); return P; });
  let R = 950, baseKey = '', key = '', now0 = 0, from = null, to = null, cur = null, move = 1, lastT = 0;
  const X = (x, r) => (x - C[0]) / r * PX / 2 + PX / 2, Y = (n, r) => PX / 2 - (n - C[1]) / r * PX / 2;
  const poly = (c, P, r, close) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(X(p[0], r), Y(p[1], r)) : c.moveTo(X(p[0], r), Y(p[1], r)))); if (close) c.closePath(); };
  function drawBase(year, r) {
    b.clearRect(0, 0, PX, PX); b.lineJoin = b.lineCap = 'round';
    const old = year < 1567; b.strokeStyle = 'rgba(70,160,205,.85)'; b.lineWidth = Math.max(2, 5 * 950 / r); for (const L of old ? oldRiver : newRiver) { poly(b, L, r); b.stroke(); }
    b.strokeStyle = 'rgba(96,120,142,.38)'; b.lineWidth = 1; b.beginPath(); for (const rd of city.roads) { if (rd.f > year || (rd.t != null && rd.t <= year)) continue; const p = rd.p; for (let i = 0; i + 1 < p.length; i += 2) { const x = X(p[i], r), y = Y(p[i + 1], r); if (i) b.lineTo(x, y); else b.moveTo(x, y); } } b.stroke();
    const s = PX / 2 / r; b.fillStyle = 'rgba(128,104,78,.62)'; for (const h of houses) { if (h.f > year || h.t <= year) continue; const w = Math.max(1.1, h.w * s), d = Math.max(1.1, h.d * s); b.fillRect(X(h.x, r) - w / 2, Y(h.n, r) - d / 2, w, d); }
    b.strokeStyle = '#4c6075'; b.lineWidth = 3; if (year >= 1567) for (const W of walls) { poly(b, W, r); b.stroke(); } else if (med && year >= med.from) { poly(b, med.wall, r, true); b.stroke(); }
    const so = sophia(); if (so) { const x = X(so.x, r), y = Y(so.n, r); b.fillStyle = '#2c4660'; b.fillRect(x - 4, y - 2.5, 8, 5); b.font = '600 15px system-ui, sans-serif'; b.lineWidth = 4; b.strokeStyle = 'rgba(255,255,255,.85)'; b.strokeText('St Sophia', x + 8, y - 6); b.fillText('St Sophia', x + 8, y - 6); }
    b.font = '700 15px system-ui, sans-serif'; b.fillStyle = '#5a7085'; b.fillText('N', PX - 18, 34); b.beginPath(); b.moveTo(PX - 13, 6); b.lineTo(PX - 18, 18); b.lineTo(PX - 8, 18); b.closePath(); b.fill();
    const m = r > 2500 ? 1000 : r > 1400 ? 500 : 200, w = m / r * PX / 2; b.fillRect(8, PX - 10, w, 2.5); b.font = '13px system-ui, sans-serif'; b.fillText(m >= 1000 ? m / 1000 + ' km' : m + ' m', 8, PX - 15);
  }
  const words = (p, year) => { const s = sophia(); if (!s || !p) return 'The whole town'; const x = p.x - s.x, n = p.n - s.n, d = Math.hypot(x, n), later = year < 1209 ? 'where St Sophia stands today' : 'St Sophia'; if (d < 45) return year < 1209 ? 'Where St Sophia stands today' : 'At St Sophia'; return (d < 1500 ? Math.round(d / (d < 300 ? 10 : 50)) * (d < 300 ? 10 : 50) + ' m ' : (d / 1000).toFixed(1) + ' km ') + DIR[(Math.round(Math.atan2(x, n) / (Math.PI / 4)) + 8) % 8] + ' of ' + later; };
  return { el: box, go(p, colour) { // the memory that is shown now: { x, n } or null when its place is not known
      if (p && to && Math.hypot(p.x - to.x, p.n - to.n) < 1 && to.c === colour) return; from = cur && to ? { x: cur.x, n: cur.n } : null; to = p ? { x: p.x, n: p.n, c: colour } : null; move = 0; key = ''; },
    update(t, year, cam, tgt) {
      if (t - now0 < 66) return; const dt = Math.min(0.2, (t - now0) / 1000); now0 = t; if (box.offsetParent === null && getComputedStyle(box).position !== 'fixed') return;
      const far = Math.max(950, to ? Math.max(Math.abs(to.x - C[0]), Math.abs(to.n - C[1])) * 1.18 : 0, 0), R1 = Math.abs(far - R) < 4 ? far : R + (far - R) * Math.min(1, dt * 2.2); if (R1 !== R) { R = R1; baseKey = ''; }
      if (move < 1) move = Math.min(1, move + dt / 2.4); const bk = Math.round(year * (year > 1850 ? 1 : 0.2)) + '|' + R.toFixed(0); if (bk !== baseKey && (t - lastT > 350 || baseKey === '')) { baseKey = bk; lastT = t; drawBase(year, R); }
      if (to) { const k = move * move * (3 - 2 * move); cur = from ? { x: from.x + (to.x - from.x) * k, n: from.n + (to.n - from.n) * k } : { x: to.x, n: to.n }; }
      const dx = tgt.x - cam.x, dz = tgt.z - cam.z, a = Math.atan2(dx, -dz); const nk = [bk, move.toFixed(2), cam.x.toFixed(0), cam.z.toFixed(0), a.toFixed(2), to ? to.x : '-'].join(); if (nk === key) return; key = nk;
      g.clearRect(0, 0, PX, PX); g.drawImage(base, 0, 0); const px = X(cam.x, R), py = Y(-cam.z, R), reach = Math.max(34, Math.hypot(dx, dz) / R * PX / 2 * 1.25), cx = Math.max(6, Math.min(PX - 6, px)), cy = Math.max(6, Math.min(PX - 6, py));
      const gr = g.createRadialGradient(cx, cy, 2, cx, cy, reach); gr.addColorStop(0, 'rgba(60,180,230,.62)'); gr.addColorStop(1, 'rgba(60,180,230,.06)'); g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, reach, a - Math.PI / 2 - 0.45, a - Math.PI / 2 + 0.45); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.strokeStyle = '#2f9cc8'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, 4.5, 0, 7); g.fill(); g.stroke();
      if (to && cur) { if (from && Math.hypot(from.x - to.x, from.n - to.n) > 30) { g.setLineDash([5, 5]); g.strokeStyle = to.c; g.globalAlpha = 0.75; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(from.x, R), Y(from.n, R)); g.lineTo(X(cur.x, R), Y(cur.n, R)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
        const x = X(cur.x, R), y = Y(cur.n, R); g.fillStyle = to.c; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.shadowColor = to.c; g.shadowBlur = 12; g.fillRect(-6, -6, 12, 12); g.shadowBlur = 0; g.strokeRect(-6, -6, 12, 12); g.restore(); }
      const w = to ? words(to, year) : 'The whole town'; if (cap.textContent !== w) cap.textContent = w;
    } };
}
