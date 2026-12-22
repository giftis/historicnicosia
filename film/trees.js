// Piece T: realistic vegetation for the three.js city view. Standalone: createTrees({THREE, renderer, scene, sunDirection, quality, uYear, patchMaterial}).
// Own leaf-card generator (ez-tree was rejected: needs three >= 0.167, only oak/pine/aspen/ash, 10-50k triangles a tree). Textures: one 2048 atlas,
// bark = Poly Haven CC0 photos (assets/trees), leaf / frond / reed sprites painted procedurally at load (own work, no licence issue). See assets/trees/LICENCES.md.
// LOD0 full geometry (<= ~80 m, only these cast shadows), LOD1 simplified cards (<= ~250 m), LOD2 camera-facing impostors baked at load from the real models.
const ATL = 2048;
const mulberry = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const ALIAS = { mulberry: 'broad', fig: 'broad', carob: 'broad', plane: 'broad', eucalypt: 'eucalyptus', scrub: 'shrub', bush: 'shrub', orange: 'citrus', date: 'palm', 'date palm': 'palm', reeds: 'reed' };
export const SPECIES = { palm: 3, cypress: 2, olive: 2, citrus: 2, broad: 2, eucalyptus: 2, shrub: 2, reed: 2 };

// sprite / region rectangles on the atlas, in pixels [x, y, w, h]
const PX = {
  barkA: [0, 0, 512, 512], barkB: [0, 512, 512, 512], palmTrunk: [512, 0, 256, 1024],
  broad: [768, 0, 256, 256], citrus: [1024, 0, 256, 256], fruit: [1280, 0, 256, 256], olive: [1536, 0, 256, 256], cypress: [1792, 0, 256, 256],
  euc: [768, 256, 256, 256], shrub: [1024, 256, 256, 256], reedG: [1280, 256, 256, 256], reedD: [1536, 256, 256, 256], dates: [1792, 256, 256, 256],
  frond: [768, 512, 512, 256], frondB: [1280, 512, 512, 256], broadB: [768, 768, 256, 256], shrubB: [1024, 768, 256, 256], oliveB: [1280, 768, 256, 256],
};
const SPRITES = ['broad', 'citrus', 'fruit', 'olive', 'cypress', 'euc', 'shrub', 'reedG', 'reedD', 'dates', 'frond', 'frondB', 'broadB', 'shrubB', 'oliveB'];
const RECT = {};
for (const k in PX) { const [x, y, w, h] = PX[k], p = 1.2; RECT[k] = { u0: (x + p) / ATL, u1: (x + w - p) / ATL, v0: 1 - (y + h - p) / ATL, v1: 1 - (y + p) / ATL }; }

// ---------------------------------------------------------------- atlas painting
function rgbs(c, k = 1) { return `rgb(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0})`; }
function drawLeaf(g, x, y, len, wid, ang, c1, c2, veins) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const gr = g.createLinearGradient(0, -wid * 0.7, 0, wid * 0.7); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.2, -wid * 0.8, len * 0.7, -wid * 0.65, len, 0); g.bezierCurveTo(len * 0.7, wid * 0.65, len * 0.2, wid * 0.8, 0, 0); g.closePath();
  g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(8,18,4,0.38)'; g.lineWidth = 1; g.stroke();
  g.strokeStyle = 'rgba(235,240,200,0.42)'; g.lineWidth = Math.max(1, wid * 0.07); g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.92, 0); g.stroke();
  if (veins) { g.strokeStyle = 'rgba(235,240,200,0.17)'; g.lineWidth = 0.8; for (let k = 1; k <= veins; k++) { const t = k / (veins + 1) * 0.85; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(len * t, 0); g.lineTo(len * (t + 0.14), s * wid * 0.55 * (1 - t * 0.5)); g.stroke(); } } }
  g.restore();
}
function clipCell(g, ox, oy, w, h) { g.save(); g.beginPath(); g.rect(ox + 2, oy + 2, w - 4, h - 4); g.clip(); }
function line(g, x0, y0, x1, y1, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }

function paintSprite(g, name, ox, oy, rnd) {
  clipCell(g, ox, oy, name.startsWith('frond') ? 512 : 256, 256);
  const R = rnd;
  if (name === 'broad' || name === 'broadB' || name === 'citrus' || name === 'fruit' || name === 'olive' || name === 'oliveB') {
    const TW = [[128, 252, -1.57, 175], [96, 252, -1.95, 150], [160, 252, -1.2, 150], [62, 252, -2.35, 110], [194, 252, -0.8, 110]];
    const kind = name.startsWith('broad') ? 0 : name === 'citrus' || name === 'fruit' ? 1 : 2, sil = name === 'oliveB';
    for (const [tx, ty, ta, L] of TW) line(g, ox + tx, oy + ty, ox + tx + Math.cos(ta) * L, oy + ty + Math.sin(ta) * L, kind === 2 ? 2.4 : 3, '#4b3b24');
    const count = [40, 50, 96][kind];
    for (let k = 0; k < count; k++) {
      const [tx, ty, ta, L] = TW[k % 5], t = 0.12 + R() * 0.88, bx = tx + Math.cos(ta) * L * t, by = ty + Math.sin(ta) * L * t, side = R() < 0.5 ? -1 : 1, sh = 0.8 + R() * 0.4;
      if (kind === 0) { const col = name === 'broad' ? [[96, 150, 62], [52, 102, 40]] : [[128, 166, 70], [76, 120, 46]], len = 42 + R() * 24; drawLeaf(g, ox + bx, oy + by, len, len * 0.7, ta + side * (0.35 + R() * 0.9), rgbs(col[0], sh), rgbs(col[1], sh), 3); }
      else if (kind === 1) { const len = 30 + R() * 14; drawLeaf(g, ox + bx, oy + by, len, len * 0.48, ta + side * (0.4 + R() * 0.9), rgbs([74, 138, 58], sh), rgbs([34, 88, 36], sh), 0); }
      else { const dk = R() < (sil ? 0.8 : 0.5), len = 26 + R() * 14; drawLeaf(g, ox + bx, oy + by, len, len * 0.22, ta + side * (0.3 + R() * 0.5), dk ? '#8d9a82' : '#6f8059', dk ? '#aab59b' : '#4f6446', 0); }
    }
    if (name === 'fruit') for (const [fx, fy] of [[84, 150], [164, 122], [126, 190], [192, 172], [60, 200]]) {
      const gr = g.createRadialGradient(ox + fx - 4, oy + fy - 5, 2, ox + fx, oy + fy, 14); gr.addColorStop(0, '#ffc15a'); gr.addColorStop(0.5, '#f28a14'); gr.addColorStop(1, '#b24c06');
      g.fillStyle = gr; g.beginPath(); g.arc(ox + fx, oy + fy, 13, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,200,0.55)'; g.beginPath(); g.ellipse(ox + fx - 4, oy + fy - 5, 3.5, 2.2, -0.6, 0, 7); g.fill();
    }  } else if (name === 'cypress') {
    const cone = (w) => { g.fillStyle = '#1c2a22'; g.beginPath(); g.moveTo(ox + 128, oy + 8); g.lineTo(ox + 128 + w, oy + 252); g.lineTo(ox + 128 - w, oy + 252); g.fill(); };
    cone(86);
    for (let k = 0; k < 260; k++) { const t = R(), y = 12 + t * 238, half = 6 + t * 88, x = 128 + (R() * 2 - 1) * half * (R() < 0.5 ? 1 : 0.95), sh = 0.7 + R() * 0.7; g.fillStyle = rgbs([40, 66, 52], sh); g.beginPath(); g.ellipse(ox + x, oy + y, 9 + R() * 8, 5 + R() * 4, (R() - 0.5) * 1.6, 0, 7); g.fill(); }
    for (let k = 0; k < 22; k++) { const t = k / 22, y = 245 - t * 225, len = (1 - t) * 78 + 14; for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * (0.9 - t * 0.3); line(g, ox + 128, oy + y, ox + 128 + Math.cos(a) * len, oy + y + Math.sin(a) * len * 0.6, 4, '#222f27'); line(g, ox + 128, oy + y, ox + 128 + Math.cos(a) * len, oy + y + Math.sin(a) * len * 0.6 - 2, 1.5, '#3a5444'); } }
  } else if (name === 'euc') {
    for (const [tx, ty, ta] of [[40, 30, 0.45], [128, 14, 1.25], [214, 30, 1.8], [84, 16, 0.85], [172, 16, 1.5]]) {
      const L = 200; line(g, ox + tx, oy + ty, ox + tx + Math.cos(ta) * L, oy + ty + Math.sin(ta) * L, 2.5, '#6a5a48');
      for (let k = 0; k < 11; k++) { const t = 0.08 + k / 11 * 0.92, bx = tx + Math.cos(ta) * L * t, by = ty + Math.sin(ta) * L * t; const s = k % 2 ? 1 : -1, sh = 0.85 + R() * 0.3;
        g.save(); g.translate(ox + bx, oy + by); g.rotate(ta + s * 0.5); const len = 54 + R() * 22, wid = 8;
        const gr = g.createLinearGradient(0, -wid, 0, wid); gr.addColorStop(0, rgbs([150, 178, 156], sh)); gr.addColorStop(1, rgbs([92, 128, 108], sh));
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.3, -wid * 1.1, len * 0.75, -wid * 0.4 + 6, len, 9); g.bezierCurveTo(len * 0.7, wid * 0.4, len * 0.3, wid * 0.8, 0, 0); g.fill();
        g.strokeStyle = 'rgba(225,238,218,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, 1, len * 0.98, 8); g.stroke(); g.restore(); }
    }  } else if (name === 'shrub' || name === 'shrubB') {
    const cs = name === 'shrub' ? [[128, 142, 88], [90, 106, 66]] : [[170, 160, 92], [128, 118, 66]];
    for (const [tx, ty, ta] of [[128, 250, -1.57], [120, 250, -2.2], [136, 250, -0.9], [110, 250, -2.7], [146, 250, -0.45]]) line(g, ox + tx, oy + ty, ox + tx + Math.cos(ta) * 150, oy + ty + Math.sin(ta) * 150, 2.5, '#5b4b34');
    for (let k = 0; k < 64; k++) { const ta = [-1.57, -2.2, -0.9, -2.7, -0.45][k % 5], t = 0.2 + R() * 0.8, bx = [128, 120, 136, 110, 146][k % 5] + Math.cos(ta) * 150 * t, by = 250 + Math.sin(ta) * 150 * t, sh = 0.78 + R() * 0.45;
      drawLeaf(g, ox + bx, oy + by, 30 + R() * 16, 14 + R() * 5, ta + (R() - 0.5) * 2.2, rgbs(cs[0], sh), rgbs(cs[1], sh), 0); }
  } else if (name === 'reedG' || name === 'reedD') {
    const dry = name === 'reedD', cA = dry ? [[210, 190, 110], [168, 140, 70]] : [[132, 164, 66], [76, 112, 44]];
    for (let k = 0; k < 17; k++) {
      const x0 = 128 + (R() - 0.5) * 70, tipx = x0 + (R() - 0.5) * 150, tipy = 12 + R() * 90, w0 = 7 + R() * 5, sh = 0.75 + R() * 0.5, mx = x0 + (tipx - x0) * 0.2, my = 140;
      const gr = g.createLinearGradient(ox + x0, oy + 250, ox + tipx, oy + tipy); gr.addColorStop(0, rgbs(cA[1], sh)); gr.addColorStop(1, rgbs(cA[0], sh));
      g.fillStyle = gr; g.beginPath(); g.moveTo(ox + x0 - w0, oy + 254); g.quadraticCurveTo(ox + mx - w0 * 0.6, oy + my, ox + tipx, oy + tipy); g.quadraticCurveTo(ox + mx + w0 * 0.6, oy + my, ox + x0 + w0, oy + 254); g.fill();
      g.strokeStyle = 'rgba(230,235,190,0.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ox + x0, oy + 250); g.quadraticCurveTo(ox + mx, oy + my, ox + tipx, oy + tipy); g.stroke();
    }
    if (!dry) for (let k = 0; k < 3; k++) { const x = 100 + k * 28, y = 14 + R() * 30; g.fillStyle = '#7b5a3a'; g.beginPath(); g.ellipse(ox + x, oy + y + 20, 6, 24, (R() - 0.5) * 0.3, 0, 7); g.fill(); }
  } else if (name === 'dates') {
    line(g, ox + 128, oy + 4, ox + 128, oy + 70, 6, '#7a5a30');
    for (let k = 0; k < 16; k++) { const a = (k / 15 - 0.5) * 2.2, x0 = 128, y0 = 66, x1 = 128 + Math.sin(a) * 100, y1 = 66 + Math.cos(a) * 150; line(g, ox + x0, oy + y0, ox + x1, oy + y1, 2, '#8a6a38');
      for (let m = 0; m < 9; m++) { const t = 0.2 + m / 9 * 0.8, fx = x0 + (x1 - x0) * t + (R() - 0.5) * 8, fy = y0 + (y1 - y0) * t; const gr = g.createRadialGradient(ox + fx - 2, oy + fy - 2, 1, ox + fx, oy + fy, 8); gr.addColorStop(0, '#e0883a'); gr.addColorStop(1, '#8a3a10'); g.fillStyle = gr; g.beginPath(); g.ellipse(ox + fx, oy + fy, 6, 9, 0, 0, 7); g.fill(); } }
  } else if (name === 'frond' || name === 'frondB') {
    const dry = name === 'frondB', yc = 128, cB = dry ? [[100, 128, 62], [150, 172, 92]] : [[44, 92, 40], [112, 156, 62]];
    line(g, ox + 8, oy + yc, ox + 506, oy + yc, 5, dry ? '#7d7a3e' : '#667a36'); line(g, ox + 8, oy + yc - 1.5, ox + 506, oy + yc - 1.5, 1.5, 'rgba(230,235,160,0.5)');
    const NP = 104;
    for (let i = 0; i < NP; i++) {
      const t = (i + 0.5) / NP, x = 12 + t * 480, env = Math.min(1, (t - 0.04) / 0.22) * (1 - 0.72 * Math.pow(t, 1.8)), L = 116 * env + 4;
      if (t < 0.05) { line(g, ox + x, oy + yc, ox + x + 8, oy + yc - 16, 2, '#6a6a38'); continue; }
      for (const s of [-1, 1]) for (const grp of [0, 1]) {
        const ang = (0.62 + grp * 0.18 + (R() - 0.5) * 0.14) , len = L * (0.82 + R() * 0.3) * (grp ? 0.9 : 1), x1 = x + Math.cos(ang) * len * 0.62, y1 = yc + s * Math.sin(ang) * len * 0.96 + s * len * 0.12;
        const gr = g.createLinearGradient(ox + x, oy + yc, ox + x1, oy + y1), sh = 0.8 + R() * 0.35; gr.addColorStop(0, rgbs(cB[0], sh)); gr.addColorStop(1, rgbs(cB[1], sh));
        g.strokeStyle = gr; g.lineCap = 'round'; g.lineWidth = 3.8 - t * 1.4; g.beginPath(); g.moveTo(ox + x, oy + yc + s * 2); g.quadraticCurveTo(ox + x + (x1 - x) * 0.45, oy + yc + s * len * 0.62, ox + x1, oy + y1); g.stroke();
      }
    }
  }
  g.restore();
}
function paintPalmTrunk(g, ox, oy, rnd) {
  const W = 256, H = 1024; let gr = g.createLinearGradient(0, oy, 0, oy + H); gr.addColorStop(0, '#6e5a40'); gr.addColorStop(0.5, '#9a8460'); gr.addColorStop(1, '#a8926a');
  g.fillStyle = gr; g.fillRect(ox, oy, W, H);
  for (let k = 0; k < 900; k++) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '30,22,12' : '170,150,108'},${0.08 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 2; const x = ox + rnd() * W, y = oy + rnd() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y + 10 + rnd() * 22); g.stroke(); }
  g.save(); g.beginPath(); g.rect(ox, oy, W, H); g.clip();
  const SW = 52, SH = 30;
  for (let row = 0; row * (SH * 0.62) < H + SH; row++) {
    const cy = oy + row * SH * 0.62, off = (row % 2) * SW / 2;
    for (let col = -1; col <= 5; col++) {
      const cx = ox + col * SW + off + (rnd() - 0.5) * 3, hy = SH / 2 * (0.9 + rnd() * 0.2);
      for (const wrap of [-W, 0, W]) { const x = cx + wrap; if (x < ox - SW || x > ox + W + SW) continue;
        g.fillStyle = `rgb(${128 + rnd() * 30 | 0},${112 + rnd() * 22 | 0},${86 + rnd() * 16 | 0})`; g.beginPath(); g.moveTo(x, cy - hy); g.lineTo(x + SW * 0.5, cy); g.lineTo(x, cy + hy); g.lineTo(x - SW * 0.5, cy); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(28,20,10,0.75)'; g.lineWidth = 2; g.stroke();
        g.strokeStyle = 'rgba(190,170,125,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - SW * 0.5, cy); g.lineTo(x, cy - hy); g.lineTo(x + SW * 0.5, cy); g.stroke(); }
    }
  }
  g.restore();
}

async function loadImg(url) { return new Promise((res) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = url; }); }

async function makeAtlas(THREE, renderer, base) {
  const cv = document.createElement('canvas'); cv.width = cv.height = ATL; const g = cv.getContext('2d', { willReadFrequently: true });
  const rnd = mulberry(1234);
  const [ia, ib] = await Promise.all([loadImg(base + 'bark_brown_02.jpg'), loadImg(base + 'bark_willow.jpg')]);
  const bark = (im, r, c1, c2) => { if (im) g.drawImage(im, r[0], r[1], r[2], r[3]); else { g.fillStyle = c1; g.fillRect(r[0], r[1], r[2], r[3]); for (let k = 0; k < 600; k++) { g.strokeStyle = c2; g.globalAlpha = 0.2; g.lineWidth = 2 + rnd() * 4; const x = r[0] + rnd() * r[2], y = r[1] + rnd() * r[3]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 8, y + 30 + rnd() * 60); g.stroke(); } g.globalAlpha = 1; } };
  bark(ia, PX.barkA, '#5b4631', '#2b2016'); bark(ib, PX.barkB, '#8a8272', '#4b453c');
  paintPalmTrunk(g, PX.palmTrunk[0], PX.palmTrunk[1], rnd);
  for (const s of SPRITES) paintSprite(g, s, PX[s][0], PX[s][1], rnd);
  // colour bleed: transparent texels take the cell's average colour so mip-maps and bilinear edges carry no black halo
  const img = g.getImageData(0, 0, ATL, ATL), d = img.data;
  for (const s of SPRITES) {
    const [x0, y0, w, h] = PX[s]; let r = 0, gg = 0, b = 0, n = 0;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * ATL + x) * 4; if (d[i + 3] > 200) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } }
    if (!n) continue; r = r / n | 0; gg = gg / n | 0; b = b / n | 0;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * ATL + x) * 4; if (d[i + 3] < 24) { d[i] = r; d[i + 1] = gg; d[i + 2] = b; } }
  }
  const tex = new THREE.DataTexture(new Uint8Array(d.buffer), ATL, ATL, THREE.RGBAFormat);
  tex.flipY = true; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); tex.needsUpdate = true;
  return { tex, canvas: cv, barkLoaded: !!(ia && ib) };
}

// ---------------------------------------------------------------- shader snippets
const COMMON_VS = `#include <common>
uniform float uTreeTime; uniform float uTreeYear; uniform float uWindAmp; uniform vec4 uFreeA; uniform vec4 uFreeB;
float gap_(vec2 q){ vec2 d = uFreeB.xy - uFreeA.xy; float l = max(dot(d, d), 0.01), u = clamp(dot(q - uFreeA.xy, d) / l, 0.0, 1.0), s = distance(q, uFreeA.xy + d * u), r = uFreeA.z + (uFreeB.z - uFreeA.z) * u; return 1.0 - uFreeB.w * (1.0 - smoothstep(r * 0.82, r * 1.12, s)); }
attribute vec2 aTWin; attribute vec2 aWind;`;
const WIND_VS = `
 vec3 ip_ = vec3(instanceMatrix[3]); float ph_ = ip_.x * 0.11 + ip_.z * 0.17; float tt_ = uTreeTime;
 float g1_ = sin(tt_ * 1.05 + ph_) * 0.65 + sin(tt_ * 1.9 + ph_ * 1.7 + 0.8) * 0.35;
 float g2_ = cos(tt_ * 0.85 + ph_ * 1.3) * 0.7 + sin(tt_ * 1.6 + ph_) * 0.3;
 transformed.x += aWind.x * uWindAmp * g1_ * 0.30; transformed.z += aWind.x * uWindAmp * g2_ * 0.22;
 transformed *= aTWin.x < -1.5e5 ? 1.0 : gap_(ip_.xz); // round 52: a tree that stands in front of what is told draws back softly; round 69: not one a scene planted
 transformed += aWind.y * uWindAmp * 0.05 * vec3(sin(tt_ * 4.7 + position.x * 5.0 + position.y * 3.0 + ph_), sin(tt_ * 3.9 + position.z * 6.0 + ph_ * 2.0) * 0.6, cos(tt_ * 4.3 + position.y * 5.0 + position.x * 3.0));
 transformed *= step(aTWin.x, uTreeYear) * step(uTreeYear, aTWin.y);`;
const IMP_COMMON = `#include <common>
uniform float uTreeYear; attribute vec2 aTWin; attribute float aRot; attribute vec4 aImpUV; attribute vec3 aImpSize; uniform vec4 uFreeA; uniform vec4 uFreeB;
float gap_(vec2 q){ vec2 d = uFreeB.xy - uFreeA.xy; float l = max(dot(d, d), 0.01), u = clamp(dot(q - uFreeA.xy, d) / l, 0.0, 1.0), s = distance(q, uFreeA.xy + d * u), r = uFreeA.z + (uFreeB.z - uFreeA.z) * u; return 1.0 - uFreeB.w * (1.0 - smoothstep(r * 0.82, r * 1.12, s)); }`;
const IMP_UV = `#include <uv_vertex>
 vec3 ipB_ = vec3(instanceMatrix[3]); vec3 toCam_ = cameraPosition - ipB_;
 float az_ = atan(toCam_.x, toCam_.z) - aRot; float tile_ = floor(mod(az_ / 6.2831853 * 4.0 + 0.5, 4.0));
 #ifdef USE_MAP
 vMapUv = vec2(aImpUV.x + (tile_ + uv.x) * aImpUV.z, aImpUV.y + uv.y * aImpUV.w);
 #endif`;
const IMP_BEGIN = `#include <begin_vertex>
 vec2 rgt_ = normalize(vec2(toCam_.z, -toCam_.x));
 transformed = vec3(rgt_.x * position.x * aImpSize.x, position.y * aImpSize.y + aImpSize.z, rgt_.y * position.x * aImpSize.x) * (aTWin.x < -1.5e5 ? 1.0 : gap_(ipB_.xz));
 transformed *= step(aTWin.x, uTreeYear) * step(uTreeYear, aTWin.y);`;
const NORMAL_FIX = `#include <normal_fragment_begin>
 #ifndef FLAT_SHADED
 normal = normalize(vNormal);
 #endif`;

export async function createTrees({ THREE, renderer, scene, sunDirection, quality = 'high', uYear, patchMaterial, assetBase }) {
  const tStart = performance.now();
  const LOWQ = quality === 'low';
  const base = assetBase || new URL('../assets/trees/', import.meta.url).href;
  const yearU = uYear && typeof uYear === 'object' ? uYear : { value: typeof uYear === 'number' ? uYear : 0 };
  const timeU = { value: 0 }, windU = { value: 1 }, freeA = { value: new THREE.Vector4(0, 0, 8, 0) }, freeB = { value: new THREE.Vector4(0, 0, 5, 0) };
  const V3 = THREE.Vector3, Col = THREE.Color;
  const sunDir = (sunDirection ? sunDirection.clone() : new V3(0.5, 0.7, 0.4)).normalize();
  const atlas = await makeAtlas(THREE, renderer, base);

  // ------------------------------------------------------------ geometry builder
  function Builder() {
    const P = [], N = [], U = [], C = [], W = [], I = [];
    return {
      vert(p, n, u, v, c, sw, fl) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push(u, v); C.push(c[0], c[1], c[2]); W.push(sw, fl); return P.length / 3 - 1; },
      quad(a, b, c, d) { I.push(a, b, c, a, c, d); },
      get tris() { return I.length / 3; },
      build() {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
        g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aWind', new THREE.Float32BufferAttribute(W, 2)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox();
        return g;
      },
    };
  }
  const lin = (hex, k = 1) => { const c = new Col(hex); return [c.r * k, c.g * k, c.b * k]; };
  const swayAt = (y, H, k = 0.9) => Math.min(1, Math.pow(Math.max(0, y) / H, 2) * k);

  function tube(b, pts, radii, seg, rect, col, o) {
    const n = pts.length, len = [0]; for (let i = 1; i < n; i++) len[i] = len[i - 1] + pts[i].distanceTo(pts[i - 1]);
    const total = len[n - 1] || 1, vSpan = o.full ? 1 : Math.min(1, total / (Math.PI * 2 * radii[0] * 3.0)), vs = o.full ? 0 : o.rng() * (1 - vSpan);
    let nrm = null; const rings = [];
    for (let i = 0; i < n; i++) {
      const t = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
      if (!nrm) nrm = (Math.abs(t.y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0)).cross(t).normalize(); else nrm.sub(t.clone().multiplyScalar(nrm.dot(t))).normalize();
      const bin = t.clone().cross(nrm), ring = [];
      for (let j = 0; j <= seg; j++) {
        const a = j / seg * Math.PI * 2, dir = nrm.clone().multiplyScalar(Math.cos(a)).addScaledVector(bin, Math.sin(a)), p = pts[i].clone().addScaledVector(dir, radii[i]);
        const v = rect.v0 + (rect.v1 - rect.v0) * (vs + vSpan * len[i] / total), sw = o.H ? swayAt(p.y, o.H, o.swayK ?? 0.7) : 0;
        const c = o.colFn ? o.colFn(i / (n - 1), j / seg) : col;
        ring.push(b.vert(p, dir, rect.u0 + (rect.u1 - rect.u0) * j / seg, v, c, sw, 0));
      }
      rings.push(ring);
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) b.quad(rings[i][j], rings[i][j + 1], rings[i + 1][j + 1], rings[i + 1][j]);
  }
  function limb(rng, start, dir, length, steps, bend, wob) { // a curved path: dir drifts, bend adds a constant pull (negative y = droop)
    const pts = [start.clone()], d = dir.clone().normalize(), p = start.clone();
    for (let i = 1; i <= steps; i++) { d.x += (rng() - 0.5) * wob; d.z += (rng() - 0.5) * wob; d.y += (rng() - 0.5) * wob * 0.5 + bend / steps; d.normalize(); p.addScaledVector(d, length / steps); pts.push(p.clone()); }
    return pts;
  }
  const taper = (n, r0, r1, wob, rng, lumps) => { const r = []; for (let i = 0; i < n; i++) { const t = i / (n - 1); r.push((r0 + (r1 - r0) * Math.pow(t, 0.8)) * (1 + (lumps ? lumps * Math.sin(t * 15 + rng() * 0.4) : 0) + (rng() - 0.5) * wob)); } return r; };

  // one leaf card; position p, outward = unit vector from the crown centre, shade-normals follow the crown (soft volumetric lighting)
  function card(b, rng, p, out, w, h, rect, col, ctx) {
    const rv = new V3(rng() - 0.5, rng() - 0.5, rng() - 0.5);
    const nrm = out.clone().multiplyScalar(0.55).addScaledVector(new V3(0, 1, 0), ctx.faceUp ?? 0.15).addScaledVector(rv, 0.7).normalize();
    const upH = new V3(0, ctx.upHint ?? 0.55, 0).addScaledVector(out, 0.3).addScaledVector(rv, -0.8); upH.addScaledVector(nrm, -upH.dot(nrm));
    if (upH.lengthSq() < 1e-4) upH.set(1, 0, 0).addScaledVector(nrm, -nrm.x); const u = upH.normalize(), r = u.clone().cross(nrm).normalize();
    const hw = w / 2, hh = h / 2, cs = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]], ids = [];
    for (const [sx, sy, uu, vv] of cs) {
      const q = p.clone().addScaledVector(r, sx * hw).addScaledVector(u, sy * hh);
      const sn = ctx.nrmAt ? ctx.nrmAt(q, nrm) : out.clone().multiplyScalar(0.75).addScaledVector(nrm, 0.25).normalize();
      const k = sy < 0 ? 0.82 : 1.0;
      ids.push(b.vert(q, sn, uu ? rect.u1 : rect.u0, vv ? rect.v1 : rect.v0, [col[0] * k, col[1] * k, col[2] * k], swayAt(q.y, ctx.H, 0.9), ctx.flutter ?? 1));
    }
    b.quad(ids[0], ids[1], ids[2], ids[3]);
  }
  // fill an ellipsoidal crown with cards
  function crown(b, rng, o) {
    const [rx, ry, rz] = o.R; let made = 0, guard = 0;
    while (made < o.n && guard++ < o.n * 6) {
      const dir = new V3(rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1); const l2 = dir.lengthSq(); if (l2 > 1 || l2 < 0.05) continue; dir.normalize();
      if (o.minDirY != null && dir.y < o.minDirY) { dir.y = o.minDirY + rng() * 0.2; dir.normalize(); }
      const s = 1 - (o.hollow ?? 0.5) * Math.pow(rng(), 2), p = o.C.clone().add(new V3(dir.x * rx * s, dir.y * ry * s, dir.z * rz * s));
      if (o.minY != null && p.y < o.minY) continue;
      made++;
      const out = new V3(dir.x / rx, dir.y / ry, dir.z / rz).normalize();
      const ao = o.ao[0] + (o.ao[1] - o.ao[0]) * Math.pow(s, 1.6) * (0.7 + 0.3 * (dir.y * 0.5 + 0.5)) * (0.92 + rng() * 0.16);
      const sz = o.size * (0.78 + rng() * 0.5), rect = o.rects[(rng() < (o.altP ?? 0) ? 1 : 0) % o.rects.length];
      const jit = 0.9 + rng() * 0.2, col = [o.base[0] * ao * jit, o.base[1] * ao * (0.94 + rng() * 0.12), o.base[2] * ao * jit];
      card(b, rng, p, out, sz, sz, rect, col, { H: o.H, upHint: o.upHint, faceUp: o.faceUp, flutter: o.flutter, nrmAt: (q, nrm) => { const d = new V3((q.x - o.C.x) / rx, (q.y - o.C.y) / ry, (q.z - o.C.z) / rz).normalize(); return d.multiplyScalar(0.8).addScaledVector(nrm, 0.2).normalize(); } });
    }
  }

  // ------------------------------------------------------------ species
  function frond(b, rng, base, az, elev, droop, L, hw, rect, col, segs, H) {
    const side = new V3(-Math.sin(az), 0, Math.cos(az)), pts = [], p = base.clone();
    for (let i = 0; i <= segs; i++) { pts.push(p.clone()); const f = i / segs, th = elev - droop * Math.pow(f, 1.25); p.x += Math.cos(az) * Math.cos(th) * L / segs; p.z += Math.sin(az) * Math.cos(th) * L / segs; p.y += Math.sin(th) * L / segs; }
    const Lr = [], Cr = [], Rr = [], twist = (rng() - 0.5) * 0.9;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs, t = pts[Math.min(segs, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); let nrm = side.clone().cross(t); if (nrm.y < 0) nrm.negate(); nrm.normalize();
      const sd = side.clone().multiplyScalar(Math.cos(twist * f)).addScaledVector(nrm, Math.sin(twist * f)), nn = nrm.clone().multiplyScalar(Math.cos(twist * f)).addScaledVector(side, -Math.sin(twist * f));
      const u = rect.u0 + (rect.u1 - rect.u0) * f, sw = swayAt(pts[i].y, H, 0.8), fl = 0.3 + 0.7 * f, k = 0.9 + 0.1 * f, c = [col[0] * k, col[1] * k, col[2] * k], w = hw * (0.55 + 0.45 * Math.sin(Math.min(1, f * 3.2 + 0.1) * Math.PI / 2));
      const pl = pts[i].clone().addScaledVector(sd, -w).addScaledVector(nn, w * 0.28), pr = pts[i].clone().addScaledVector(sd, w).addScaledVector(nn, w * 0.28);
      Lr.push(b.vert(pl, nn.clone().addScaledVector(sd, -0.5).normalize(), u, rect.v0, c, sw, fl)); Cr.push(b.vert(pts[i], nn, u, (rect.v0 + rect.v1) / 2, c, sw, fl)); Rr.push(b.vert(pr, nn.clone().addScaledVector(sd, 0.5).normalize(), u, rect.v1, c, sw, fl));
    }
    for (let i = 0; i < segs; i++) { b.quad(Lr[i], Cr[i], Cr[i + 1], Lr[i + 1]); b.quad(Cr[i], Rr[i], Rr[i + 1], Cr[i + 1]); }
  }
  const Q0 = LOWQ ? 0.6 : 1;
  const SPEC = {
    palm(vi, lod, rng) {
      const P = [{ H: 10.5, fr: 36, L: 5.4, lean: 0.55, dates: 0 }, { H: 7.2, fr: 30, L: 4.8, lean: 1.2, dates: 1 }, { H: 4.6, fr: 26, L: 4.2, lean: 0.3, dates: 0 }][vi], b = Builder();
      const rings = lod ? 7 : 20, seg = lod ? 6 : 9, pts = [];
      for (let i = 0; i <= rings; i++) { const t = i / rings; pts.push(new V3(Math.sin(t * 2.3 + vi) * P.lean * t, P.H * t, Math.cos(t * 1.6) * P.lean * 0.35 * t)); }
      const radii = []; for (let i = 0; i <= rings; i++) { const t = i / rings; radii.push(0.3 * (1 + 0.45 * Math.pow(1 - t, 7)) * (1 + 0.05 * Math.sin(t * 17 + vi)) * (t > 0.92 ? 1 + (t - 0.92) * 2.2 : 1)); }
      tube(b, pts, radii, seg, RECT.palmTrunk, [1.5, 1.4, 1.25], { full: true, H: P.H + 2, swayK: 0.5, rng });
      const top = pts[rings].clone();
      tube(b, [top.clone().add(new V3(0, -0.5, 0)), top.clone().add(new V3(0, 0.3, 0)), top.clone().add(new V3(0, 1.0, 0))], [0.33, 0.3, 0.14], lod ? 5 : 7, RECT.barkA, [1.25,1.25,0.8], { rng, H: P.H + 2, swayK: 0.7 });
      const nf = Math.round(P.fr * (lod ? 0.55 : Q0)), segs = lod ? 4 : 8;
      for (let i = 0; i < nf; i++) {
        const f = (i + 0.5) / nf, az = i * 2.39996 + rng() * 0.3, elev = (80 - f * 92) * Math.PI / 180 + (rng() - 0.5) * 0.2, droop = 0.4 + f * 1.45 + rng() * 0.2;
        const L = P.L * (0.85 + rng() * 0.3) * (f < 0.15 ? 0.78 : 1), bp = top.clone().add(new V3(Math.cos(az) * 0.2, 0.5 - f * 1.3, Math.sin(az) * 0.2)), sh = 0.78 + f * 0.1 + rng() * 0.25;
        frond(b, rng, bp, az, elev, droop, L, 0.85 * (L / 5), i % 4 === 3 ? RECT.frondB : RECT.frond, [sh, sh, sh * 0.95], segs, P.H + 2);
      }
      if (P.dates && !lod) for (let k = 0; k < 4; k++) { const a = k * 1.7 + 0.4, p = top.clone().add(new V3(Math.cos(a) * 0.9, -0.5, Math.sin(a) * 0.9)); card(b, rng, p, new V3(Math.cos(a), 0, Math.sin(a)), 0.8, 1.1, RECT.dates, [1, 0.95, 0.9], { H: P.H + 2, upHint: -0.2, flutter: 0.3 }); }
      return { b, H: P.H + 4 };
    },
    cypress(vi, lod, rng) {
      const P = [{ H: 12.5, R: 1.05, n: 170 }, { H: 8.5, R: 1.3, n: 140 }][vi], b = Builder(), n = Math.round(P.n * (lod ? 0.26 : Q0)), sz0 = lod ? 2.3 : 1.45;
      const prof = (t) => t < 0.34 ? P.R * (0.55 + 0.45 * Math.sin(Math.PI / 2 * t / 0.34)) : P.R * Math.max(0.05, 1 - Math.pow((t - 0.34) / 0.66, 1.45));
      tube(b, [new V3(0, 0, 0), new V3(0, 1.2, 0), new V3(0, P.H * 0.5, 0)], [0.16, 0.12, 0.05], 5, RECT.barkA, [0.9,0.8,0.7], { rng, H: P.H });
      for (let i = 0; i < n; i++) {
        const t = 0.03 + Math.pow(rng(), 0.85) * 0.96, a = rng() * 6.283, r = prof(t) * (0.45 + 0.55 * Math.sqrt(rng())), p = new V3(Math.cos(a) * r, t * P.H, Math.sin(a) * r), out = new V3(Math.cos(a), 0.18, Math.sin(a)).normalize();
        const sz = sz0 * (0.7 + 0.5 * prof(t) / P.R) * (0.85 + rng() * 0.3), ao = 0.8 + 0.4 * (r / Math.max(0.1, prof(t))) * (0.75 + 0.25 * t), j = 0.9 + rng() * 0.2;
        const nr = new V3(Math.cos(a), 0.12, Math.sin(a)).normalize(), u = new V3(0, 1, 0).addScaledVector(out, 0.12 + rng() * 0.2).normalize(), rr = u.clone().cross(nr).normalize(), hw = sz * 0.55, hh = sz * 0.62, ids = [];
        for (const [sx, sy, uu, vv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) { const q = p.clone().addScaledVector(rr, sx * hw).addScaledVector(u, sy * hh), sn = new V3(q.x, 0.25 * (q.y / P.H - 0.4), q.z).normalize(); ids.push(b.vert(q, sn, uu ? RECT.cypress.u1 : RECT.cypress.u0, vv ? RECT.cypress.v1 : RECT.cypress.v0, [ao * j * (sy < 0 ? 0.85 : 1), ao * j * 1.05, ao * j * 0.95], swayAt(q.y, P.H, 0.9), 0.5)); }
        b.quad(ids[0], ids[1], ids[2], ids[3]);
      }
      return { b, H: P.H };
    },
    olive(vi, lod, rng) {
      const b = Builder(), H = 5.2, nt = vi === 0 ? 1 : 3, seg = lod ? 5 : 8;
      const rect = RECT.barkB, bcol = vi ? [2.2,2.1,1.85] : [2,1.8,1.5];
      const tips = [];
      for (let t = 0; t < nt; t++) {
        const a0 = rng() * 6.283, off = new V3(Math.cos(a0) * 0.3 * (t > 0), 0, Math.sin(a0) * 0.3 * (t > 0)), h = 1.3 + rng() * 0.9, steps = lod ? 4 : 9, pts = [];
        const lean = new V3(Math.cos(a0 + 1), 0, Math.sin(a0 + 1)).multiplyScalar(0.25 + rng() * 0.35);
        for (let i = 0; i <= steps; i++) { const u = i / steps, tw = a0 + u * 3.4; pts.push(off.clone().add(new V3(Math.cos(tw) * 0.2 * Math.sin(u * 3.0) + lean.x * u, u * h, Math.sin(tw) * 0.2 * Math.sin(u * 3.0) + lean.z * u))); }
        tube(b, pts, taper(steps + 1, 0.3 * (1 - t * 0.12), 0.19, 0.12, rng, 0.14), seg, rect, bcol, { rng, H, swayK: 0.5 });
        const top = pts[steps], nl = lod ? 3 : 5;
        for (let k = 0; k < nl; k++) {
          const a = a0 + k / nl * 6.283 + rng(), dir = new V3(Math.cos(a) * 0.9, 0.8 + rng() * 0.5, Math.sin(a) * 0.9), lp = limb(rng, top, dir, 1.7 + rng() * 1.0, lod ? 3 : 6, -0.25, 0.4);
          tube(b, lp, taper(lp.length, 0.15, 0.04, 0.2, rng, 0.1), lod ? 4 : 6, rect, bcol, { rng, H, swayK: 0.9 });
          const e = lp[lp.length - 1], d2 = e.clone().sub(lp[lp.length - 2]).normalize(); tips.push(e);
          if (!lod) for (let m = 0; m < 2; m++) { const tw = limb(rng, lp[Math.floor(lp.length * 0.6)], d2.clone().add(new V3((rng() - 0.5) * 1.4, 0.2, (rng() - 0.5) * 1.4)), 0.9, 3, -0.1, 0.5); tube(b, tw, [0.04, 0.025, 0.012, 0.006], 4, rect, bcol, { rng, H, swayK: 1 }); tips.push(tw[3]); }
        }
      }
      const n = Math.round(150 * (lod ? 0.3 : Q0)), size = lod ? 1.55 : 0.98;
      crown(b, rng, { C: new V3(0, 3.5, 0), R: [2.9, 1.85, 2.9], n, size, rects: [vi ? RECT.oliveB : RECT.olive, RECT.olive], altP: 0.35, base: vi ? [1.1,1.12,1.05] : [0.98,1.02,0.94], ao: [0.74, 1.12], hollow: 0.85, minY: 1.8, H, upHint: 0.2, faceUp: 0.1, flutter: 1 });
      for (const t of tips) for (let k = 0; k < (lod ? 1 : 2); k++) card(b, rng, t.clone().add(new V3((rng() - 0.5) * 0.5, 0.1, (rng() - 0.5) * 0.5)), new V3(t.x, 0.3, t.z).normalize(), size * 0.9, size * 0.9, RECT.olive, [0.95+rng()*0.2,1,0.92], { H, upHint: 0.2, flutter: 1 });
      return { b, H };
    },
    citrus(vi, lod, rng) {
      const b = Builder(), H = 4.4, seg = lod ? 5 : 7;
      const pts = limb(rng, new V3(0, 0, 0), new V3(0.08, 1, 0.05), 1.15, 4, 0, 0.15);
      tube(b, pts, taper(5, 0.15, 0.11, 0.1, rng, 0.05), seg, RECT.barkA, [2.2,1.9,1.6], { rng, H });
      for (let k = 0; k < (lod ? 3 : 4); k++) { const a = k * 1.9 + rng(), lp = limb(rng, pts[4], new V3(Math.cos(a) * 0.7, 1, Math.sin(a) * 0.7), 1.3, 4, 0, 0.3); tube(b, lp, taper(lp.length, 0.08, 0.03, 0.1, rng), 5, RECT.barkA, [2,1.7,1.45], { rng, H }); }
      crown(b, rng, { C: new V3(0, 2.45, 0), R: [1.95, 1.55, 1.95], n: Math.round(260 * (lod ? 0.28 : Q0)), size: lod ? 1.3 : 0.88, rects: [RECT.citrus, RECT.fruit], altP: vi ? 0.4 : 0.14, base: [1,1.06,0.95], ao: [0.72, 1.08], hollow: 0.35, minY: 0.95, H, upHint: 0.5, faceUp: 0.1, flutter: 0.7 });
      return { b, H };
    },
    broad(vi, lod, rng) {
      const b = Builder(), H = vi ? 9.5 : 10.5, seg = lod ? 5 : 8, rect = RECT.barkA, bcol = vi ? [2.1,1.9,1.7] : [1.9,1.7,1.5];
      const pts = limb(rng, new V3(0, 0, 0), new V3(0.06, 1, 0.03), 3.0, lod ? 4 : 7, 0, 0.12);
      tube(b, pts, taper(pts.length, 0.42, 0.28, 0.1, rng, 0.06), seg, rect, bcol, { rng, H, swayK: 0.4 });
      const top = pts[pts.length - 1], nl = lod ? 4 : 6;
      for (let k = 0; k < nl; k++) { const a = k / nl * 6.283 + rng() * 0.5, lp = limb(rng, top, new V3(Math.cos(a) * (vi ? 1.3 : 0.9), 1.0 + rng() * 0.3, Math.sin(a) * (vi ? 1.3 : 0.9)), 3.2 + rng(), lod ? 3 : 6, -0.2, 0.3);
        tube(b, lp, taper(lp.length, 0.2, 0.06, 0.12, rng, 0.05), lod ? 4 : 6, rect, bcol, { rng, H, swayK: 0.8 });
        if (!lod) for (let m = 0; m < 2; m++) { const f = lp[Math.floor(lp.length * (0.5 + m * 0.2))], tw = limb(rng, f, new V3(Math.cos(a + (m ? 0.8 : -0.8)), 0.7, Math.sin(a + (m ? 0.8 : -0.8))), 1.8, 4, -0.1, 0.4); tube(b, tw, taper(5, 0.07, 0.02, 0.1, rng), 4, rect, bcol, { rng, H, swayK: 1 }); } }
      crown(b, rng, { C: new V3(0, 6.2, 0), R: vi ? [4.6, 2.6, 4.6] : [4.0, 3.0, 4.0], n: Math.round(210 * (lod ? 0.26 : Q0)), size: lod ? 2.7 : 1.65, rects: [RECT.broad, RECT.broadB], altP: 0.45, base: vi ? [1.12,1.1,0.9] : [1,1.02,0.95], ao: [0.7, 1.1], hollow: 0.55, minY: 3.3, H, upHint: 0.45, faceUp: 0.1, flutter: 1 });
      return { b, H };
    },
    eucalyptus(vi, lod, rng) {
      const b = Builder(), H = vi ? 17 : 23, seg = lod ? 5 : 8, rect = RECT.barkB, bcol = vi ? [2.4,2.3,2.15] : [2.7,2.6,2.45];
      const steps = lod ? 6 : 14, pts = limb(rng, new V3(0, 0, 0), new V3(0.1, 1, 0.05), H * 0.78, steps, 0, 0.1);
      tube(b, pts, taper(pts.length, 0.38, 0.09, 0.08, rng, 0.03), seg, rect, bcol, { rng, H, swayK: 0.9 });
      const nl = lod ? 3 : 6;
      for (let k = 0; k < nl; k++) { const f = pts[Math.floor(steps * (0.5 + 0.1 * k))], a = k * 2.4 + rng(), lp = limb(rng, f, new V3(Math.cos(a), 0.8, Math.sin(a)), 4 + rng() * 2, lod ? 3 : 7, -0.2, 0.7); tube(b, lp, taper(lp.length, 0.12, 0.03, 0.1, rng), 5, rect, bcol, { rng, H, swayK: 1 }); }
      crown(b, rng, { C: new V3(pts[steps].x, H * 0.7, pts[steps].z), R: vi ? [3.8, 3.4, 3.8] : [3.6, 4.8, 3.6], n: Math.round(135 * (lod ? 0.3 : Q0)), size: lod ? 3.6 : 2.3, rects: [RECT.euc], base: vi ? [1.02,1.08,1.04] : [0.96,1.04,1.0], ao: [0.74, 1.1], hollow: 0.7, minY: H * 0.42, H, upHint: -0.7, faceUp: 0.3, flutter: 1.2 });
      return { b, H: H * 1.05 };
    },
    shrub(vi, lod, rng) {
      const b = Builder(), H = 1.6, R = vi ? [1.25, 0.8, 1.25] : [0.95, 0.65, 0.95];
      for (let k = 0; k < (lod ? 3 : 7); k++) { const a = k * 0.9 + rng(), lp = limb(rng, new V3((rng() - 0.5) * 0.2, 0, (rng() - 0.5) * 0.2), new V3(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5), 0.75 + rng() * 0.4, 3, 0, 0.3); tube(b, lp, [0.03, 0.022, 0.015, 0.008], 4, RECT.barkA, [1.5,1.3,1.05], { rng, H }); }
      crown(b, rng, { C: new V3(0, R[1] * 0.85, 0), R, n: Math.round(62 * (lod ? 0.28 : Q0)), size: lod ? 0.85 : 0.55, rects: [vi ? RECT.shrubB : RECT.shrub], base: vi ? [1.15,1.08,0.9] : [1.02,1.08,0.95], ao: [0.74, 1.1], hollow: 0.4, minY: 0.12, H, upHint: 0.5, faceUp: 0.1, flutter: 1 });
      return { b, H };
    },
    reed(vi, lod, rng) {
      const b = Builder(), H = 2.7, n = lod ? 5 : Math.round(13 * Math.max(0.7, Q0));
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + rng() * 0.5, r = 0.1 + rng() * 0.4, h = 1.9 + rng() * 0.9, w = h * 0.78, p = new V3(Math.cos(a) * r, h / 2, Math.sin(a) * r), lean = 0.15 + rng() * 0.25;
        const tan = new V3(-Math.sin(a), 0, Math.cos(a)), up = new V3(Math.cos(a) * lean, 1, Math.sin(a) * lean).normalize(), out = new V3(Math.cos(a), 0.2, Math.sin(a)).normalize(), rect = vi ? RECT.reedD : RECT.reedG, k = 0.75 + rng() * 0.45, ids = [];
        for (const [sx, sy, uu, vv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) { const q = p.clone().addScaledVector(tan, sx * w / 2).addScaledVector(up, sy * h / 2); ids.push(b.vert(q, out, uu ? rect.u1 : rect.u0, vv ? rect.v1 : rect.v0, [k * (sy < 0 ? 0.8 : 1), k * (sy < 0 ? 0.8 : 1), k * (sy < 0 ? 0.8 : 1)], Math.pow(q.y / H, 1.4), 0.4)); }
        b.quad(ids[0], ids[1], ids[2], ids[3]);
      }
      return { b, H };
    },
  };

  // ------------------------------------------------------------ variants, geometry
  const variants = []; const vid = {};
  for (const sp of Object.keys(SPECIES)) for (let vi = 0; vi < SPECIES[sp]; vi++) {
    const g0r = SPEC[sp](vi, 0, mulberry(100 + vi * 31 + sp.length * 7)), g1r = SPEC[sp](vi, 1, mulberry(900 + vi * 17));
    const geo0 = g0r.b.build(), geo1 = g1r.b.build(), bb = geo0.boundingBox;
    let rad = 0; const pa = geo0.attributes.position; for (let i = 0; i < pa.count; i++) rad = Math.max(rad, Math.hypot(pa.getX(i), pa.getZ(i)));
    const v = { sp, vi, id: variants.length, geo0, geo1, tri0: g0r.b.tris, tri1: g1r.b.tris, H: Math.max(bb.max.y, 0.5), rad: Math.max(rad, 0.3), minY: Math.min(0, bb.min.y), cnt: 0 };
    variants.push(v); vid[sp + vi] = v.id;
  }

  // ------------------------------------------------------------ materials (per species; one atlas)
  const info = (sp, lod, kind) => ({ species: sp, lod, kind, foliage: kind !== 'depth' ? true : true });
  function hook(mat, sp, lod, kind, extra) {
    mat.customProgramCacheKey = () => 'tree-' + kind;
    mat.onBeforeCompile = (shader, rend) => {
      shader.uniforms.uTreeTime = timeU; shader.uniforms.uTreeYear = yearU; shader.uniforms.uWindAmp = windU; shader.uniforms.uFreeA = freeA; shader.uniforms.uFreeB = freeB;
      extra(shader);
      if (patchMaterial) patchMaterial(shader, info(sp, lod, kind), rend);
    };
    return mat;
  }
  const matColor = {}, matDepth = {};
  const mkColor = (sp) => matColor[sp] || (matColor[sp] = hook(new THREE.MeshStandardMaterial({ map: atlas.tex, vertexColors: true, alphaTest: 0.38, side: THREE.DoubleSide, roughness: 0.88, metalness: 0 }), sp, 0, 'color', (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', COMMON_VS).replace('#include <begin_vertex>', '#include <begin_vertex>' + WIND_VS);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', NORMAL_FIX).replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= mix(0.68, 1.0, smoothstep(2.0, 24.0, length(vViewPosition))); // round 12: leaves right next to the camera were too pale');
  }));
  const mkDepth = (sp) => matDepth[sp] || (matDepth[sp] = hook(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlas.tex, alphaTest: 0.38, side: THREE.DoubleSide }), sp, 0, 'depth', (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', COMMON_VS).replace('#include <begin_vertex>', '#include <begin_vertex>' + WIND_VS);
  }));

  // ------------------------------------------------------------ impostor atlas, rendered once from the real models
  const impRows = Math.ceil(variants.length / 2), IW = 1536, IH = impRows * 256, CELLW = 192, CELLH = 256;
  const rt = new THREE.WebGLRenderTarget(IW, IH, { colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: true });
  rt.texture.anisotropy = 4;
  {
    const bs = new THREE.Scene(), sunL = new THREE.DirectionalLight(0xfff0d8, 3.0), hemi = new THREE.HemisphereLight(0xbcd2f2, 0x6e6246, 1.15);
    bs.add(sunL, sunL.target, hemi);
    const bm = new THREE.MeshStandardMaterial({ map: atlas.tex, vertexColors: true, alphaTest: 0.38, side: THREE.DoubleSide, roughness: 0.88 });
    bm.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', NORMAL_FIX); }; bm.customProgramCacheKey = () => 'tree-bake';
    const prevRT = renderer.getRenderTarget(), prevAuto = renderer.autoClear, prevCol = renderer.getClearColor(new Col()), prevA = renderer.getClearAlpha(), prevTM = renderer.toneMapping;
    renderer.autoClear = false; renderer.setClearColor(0x55663a, 0); rt.scissorTest = false; rt.viewport.set(0, 0, IW, IH); renderer.setRenderTarget(rt); renderer.clear();
    const elev = 18 * Math.PI / 180, sunEl = Math.asin(Math.max(0.2, Math.min(0.95, sunDir.y)));
    for (const v of variants) {
      const mesh = new THREE.Mesh(v.geo0, bm); bs.add(mesh);
      const wN = v.rad * 2 * 1.04, hN = (v.H - v.minY) * Math.cos(elev) + wN * Math.sin(elev) * 0.5, pxm = Math.min(CELLW / wN, CELLH / hN), cw = CELLW / pxm, ch = CELLH / pxm, cy = (v.H + v.minY) / 2;
      const cam = new THREE.OrthographicCamera(-cw / 2, cw / 2, ch / 2, -ch / 2, 0.1, 400), col = v.id % 2, row = Math.floor(v.id / 2), py = IH - (row + 1) * 256;
      for (let i = 0; i < 4; i++) {
        const az = i * Math.PI / 2, toCam = new V3(Math.sin(az), 0, Math.cos(az)), right = new V3(Math.cos(az), 0, -Math.sin(az));
        cam.position.set(toCam.x * 100 * Math.cos(elev), cy + Math.sin(elev) * 100 * 0.4 + 0, toCam.z * 100 * Math.cos(elev)); cam.position.y = cy + 100 * Math.sin(elev); cam.lookAt(0, cy, 0); cam.updateMatrixWorld();
        const L = toCam.clone().multiplyScalar(0.55 * Math.cos(sunEl)).addScaledVector(right, -0.85 * Math.cos(sunEl)); L.y = Math.sin(sunEl); sunL.position.copy(L.normalize().multiplyScalar(50)); sunL.target.position.set(0, cy, 0);
        rt.viewport.set(col * 768 + i * CELLW, py, CELLW, CELLH); rt.scissor.copy(rt.viewport); rt.scissorTest = true;
        renderer.setRenderTarget(rt); renderer.render(bs, cam);
      }
      bs.remove(mesh);
      v.imp = { uv: [col * 768 / IW, py / IH, CELLW / IW, CELLH / IH], size: [cw, ch, cy] };
    }
    rt.scissorTest = false; renderer.setRenderTarget(prevRT); renderer.autoClear = prevAuto; renderer.setClearColor(prevCol, prevA); renderer.toneMapping = prevTM; bm.dispose();
  }
  const impMat = hook(new THREE.MeshBasicMaterial({ map: rt.texture, alphaTest: 0.4, side: THREE.DoubleSide, vertexColors: true }), 'all', 2, 'impostor', (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', IMP_COMMON).replace('#include <uv_vertex>', IMP_UV).replace('#include <begin_vertex>', IMP_BEGIN);
  });
  const impTint = new Col(1.7, 1.75, 1.55); impMat.color = impTint; // round 12: distant trees (flat impostors) were near-black specks: lifted
  const quadGeo = new THREE.PlaneGeometry(1, 1); quadGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12).fill(1), 3));

  // ------------------------------------------------------------ instances
  let inst = { n: 0 }; let group = new THREE.Group(); group.name = 'trees'; scene.add(group);
  const slots = { lod0: [], lod1: [], imp: null }; // slots.lodX[variantId] = { mesh, cap, n }
  const st = { instances: 0, lod0: 0, lod1: 0, lod2: 0, tris: 0, r0: 0, r1: 0, drawCalls: 0 };
  const cfg = { r0: LOWQ ? 55 : 80, r1: LOWQ ? 170 : 250, budget: 1.2e6 * 0.9, share0: 0.6, yearMargin: 30 };
  let dirty = true, lastCam = new V3(1e9, 0, 0), lastYear = 1e9, sinceBuild = 1e9, shadowsOn = !LOWQ;
  const _m = new THREE.Matrix4();

  function disposeMeshes() {
    for (const k of ['lod0', 'lod1']) for (const s of slots[k]) if (s) { group.remove(s.mesh); s.mesh.dispose(); }
    if (slots.imp) { group.remove(slots.imp.mesh); slots.imp.mesh.dispose(); }
    slots.lod0 = []; slots.lod1 = []; slots.imp = null;
  }
  function instAttrs(geo, cap, extra) { // per-instance attributes living on the geometry
    const a = {}; for (const [name, size] of extra) { a[name] = new THREE.InstancedBufferAttribute(new Float32Array(cap * size), size); a[name].setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a[name]); } return a;
  }
  function mkMesh(geo, mat, cap, extra) {
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, cap)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, cap) * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false; m.count = 0; m.visible = false; const at = instAttrs(geo, Math.max(1, cap), extra); group.add(m); return { mesh: m, cap, n: 0, at };
  }
  const SC = []; /* round 69: hidden trees kept for the scenes, [index, species] */
  function sceneTrees(list) { if (!inst.n) return 0; for (const [i] of SC) { inst.from[i] = 1e6; inst.to[i] = 1e6 + 1; } const used = new Set(); let n = 0; for (const q of list) { const k = SC.find(([i, sp]) => sp === q.species && !used.has(i)); if (!k) continue; const i = k[0]; used.add(i); inst.x[i] = q.x; inst.y[i] = q.y || 0; inst.z[i] = q.z; inst.s[i] = q.scale || 1; inst.rot[i] = (q.x * 1.7 + q.z * 0.3) % 6.283; inst.from[i] = -2e5; inst.to[i] = 1e5; n++; } dirty = true; return n; }
  function setInstances(list) {
    disposeMeshes();
    const arr = []; for (const q of list) { let sp = ALIAS[q.species] || q.species; if (!SPECIES[sp]) continue; arr.push([q, sp]); }
    const N = arr.length; SC.length = 0; inst = { n: N, x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), s: new Float32Array(N), rot: new Float32Array(N), from: new Float32Array(N), to: new Float32Array(N), tint: new Float32Array(N * 3), v: new Uint8Array(N), dist: new Float32Array(N) };
    for (const v of variants) v.cnt = 0;
    arr.forEach(([q, sp], i) => {
      const h = hash2(q.x, q.z), vi = q.variant != null ? q.variant % SPECIES[sp] : Math.floor(h * SPECIES[sp] * 0.9999), v = variants[vid[sp + vi]]; v.cnt++;
      inst.x[i] = q.x; inst.y[i] = q.y || 0; inst.z[i] = q.z; inst.s[i] = q.scale ?? 1; inst.rot[i] = q.rotation ?? h * 6.283; inst.from[i] = sp === 'eucalyptus' ? Math.max(q.from ?? -1e5, 1880) : (q.from ?? -1e5); inst.to[i] = q.to ?? 1e5; inst.v[i] = v.id; if (q.scene) SC.push([i, sp]);
      const h2 = hash2(q.z * 1.7, q.x * 0.9), k = 0.84 + 0.3 * h2, dh = (hash2(q.x * 0.3, q.z * 1.3) - 0.5) * 0.24;
      inst.tint[i * 3] = k * (1 + dh); inst.tint[i * 3 + 1] = k * (1 + dh * 0.15); inst.tint[i * 3 + 2] = k * (1 - dh * 0.9);
    });
    for (const v of variants) if (v.cnt) {
      const cap = v.cnt;
      slots.lod0[v.id] = mkMesh(v.geo0.clone(), mkColor(v.sp), cap, [['aTWin', 2]]); slots.lod1[v.id] = mkMesh(v.geo1.clone(), mkColor(v.sp), cap, [['aTWin', 2]]);
      const s0 = slots.lod0[v.id].mesh, s1 = slots.lod1[v.id].mesh; s0.castShadow = shadowsOn; s0.receiveShadow = true; s1.receiveShadow = true; if (shadowsOn) s0.customDepthMaterial = mkDepth(v.sp);
    }
    slots.imp = mkMesh(quadGeo.clone(), impMat, N, [['aTWin', 2], ['aRot', 1], ['aImpUV', 4], ['aImpSize', 3]]);
    st.instances = N; dirty = true; sinceBuild = 1e9;
  }

  const hist0 = new Float64Array(400), hist1 = new Float64Array(400), histN = new Float64Array(400);
  function rebucket(cam) {
    const N = inst.n, cx = cam.x, cy = cam.y, cz = cam.z, year = yearU.value, M = cfg.yearMargin; hist0.fill(0); hist1.fill(0); histN.fill(0); let vis = 0;
    for (let i = 0; i < N; i++) {
      if (inst.from[i] - M > year || inst.to[i] + M < year) { inst.dist[i] = -1; continue; }
      const dx = inst.x[i] - cx, dy = inst.y[i] - cy, dz = inst.z[i] - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz); inst.dist[i] = d; vis++;
      const b = Math.min(399, d | 0), v = variants[inst.v[i]]; hist0[b] += v.tri0 ; hist1[b] += v.tri1; histN[b]++;
    }
    // radii from the triangle budget
    let acc = 0, R0 = 0; const lim0 = cfg.budget * cfg.share0, r0b = Math.min(399, cfg.r0 | 0), r1b = Math.min(399, cfg.r1 | 0);
    for (let b = 0; b < r0b; b++) { if (acc + hist0[b] > lim0) break; acc += hist0[b]; R0 = b + 1; }
    let total = 0, farN = 0; for (let b = 0; b < 400; b++) farN += histN[b];
    let c = acc, nIn = 0; for (let b = 0; b < R0; b++) nIn += histN[b]; let R1 = R0;
    for (let b = R0; b < r1b; b++) { const nb = c + hist1[b] + 2 * (farN - nIn - histN[b]); if (nb > cfg.budget) break; c += hist1[b]; nIn += histN[b]; R1 = b + 1; }
    // fill
    for (const k of ['lod0', 'lod1']) for (const s of slots[k]) if (s) s.n = 0; const imp = slots.imp; imp.n = 0;
    let n0 = 0, n1 = 0, n2 = 0, tris = 0;
    for (let i = 0; i < N; i++) {
      const d = inst.dist[i]; if (d < 0) continue; const v = variants[inst.v[i]], s = inst.s[i], rot = inst.rot[i], cs = Math.cos(rot) * s, sn = Math.sin(rot) * s;
      let slot = d < R0 ? slots.lod0[v.id] : d < R1 ? slots.lod1[v.id] : null; let lod = d < R0 ? 0 : d < R1 ? 1 : 2;
      if (slot && slot.n >= slot.cap) { slot = null; lod = 2; }
      if (lod < 2) {
        const m = slot.mesh, k = slot.n++, a = m.instanceMatrix.array, o = k * 16;
        a[o] = cs; a[o + 1] = 0; a[o + 2] = -sn; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = s; a[o + 6] = 0; a[o + 7] = 0; a[o + 8] = sn; a[o + 9] = 0; a[o + 10] = cs; a[o + 11] = 0; a[o + 12] = inst.x[i]; a[o + 13] = inst.y[i]; a[o + 14] = inst.z[i]; a[o + 15] = 1;
        const ca = m.instanceColor.array; ca[k * 3] = inst.tint[i * 3]; ca[k * 3 + 1] = inst.tint[i * 3 + 1]; ca[k * 3 + 2] = inst.tint[i * 3 + 2];
        const w = slot.at.aTWin.array; w[k * 2] = inst.from[i]; w[k * 2 + 1] = inst.to[i];
        if (lod === 0) { n0++; tris += v.tri0; } else { n1++; tris += v.tri1; }
      } else {
        const m = imp.mesh, k = imp.n++, a = m.instanceMatrix.array, o = k * 16;
        a[o] = s; a[o + 1] = 0; a[o + 2] = 0; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = s; a[o + 6] = 0; a[o + 7] = 0; a[o + 8] = 0; a[o + 9] = 0; a[o + 10] = s; a[o + 11] = 0; a[o + 12] = inst.x[i]; a[o + 13] = inst.y[i]; a[o + 14] = inst.z[i]; a[o + 15] = 1;
        const ca = m.instanceColor.array; ca[k * 3] = inst.tint[i * 3]; ca[k * 3 + 1] = inst.tint[i * 3 + 1]; ca[k * 3 + 2] = inst.tint[i * 3 + 2];
        const w = imp.at.aTWin.array; w[k * 2] = inst.from[i]; w[k * 2 + 1] = inst.to[i]; imp.at.aRot.array[k] = rot;
        const u = imp.at.aImpUV.array, sz = imp.at.aImpSize.array; for (let j = 0; j < 4; j++) u[k * 4 + j] = v.imp.uv[j]; for (let j = 0; j < 3; j++) sz[k * 3 + j] = v.imp.size[j];
        n2++; tris += 2;
      }
    }
    for (const kk of ['lod0', 'lod1']) for (const s of slots[kk]) if (s) { s.mesh.count = s.n; s.mesh.visible = s.n > 0; s.mesh.instanceMatrix.needsUpdate = true; s.mesh.instanceColor.needsUpdate = true; s.at.aTWin.needsUpdate = true; }
    imp.mesh.count = imp.n; imp.mesh.visible = imp.n > 0; imp.mesh.instanceMatrix.needsUpdate = true; imp.mesh.instanceColor.needsUpdate = true; for (const a of Object.values(imp.at)) a.needsUpdate = true;
    st.lod0 = n0; st.lod1 = n1; st.lod2 = n2; st.tris = tris; st.r0 = R0; st.r1 = R1; st.visible = vis;
    lastCam.copy(cam); lastYear = year; dirty = false; sinceBuild = 0;
  }
  function update(dt, camera) {
    timeU.value += dt || 0; sinceBuild += dt || 0; if (!inst.n || !slots.imp) return;
    camera.updateMatrixWorld(); const p = camera.getWorldPosition(new V3());
    if (dirty || (sinceBuild > 0.12 && (p.distanceToSquared(lastCam) > 4 || Math.abs(yearU.value - lastYear) > 4))) rebucket(p);
  }
  function stats() { st.drawCalls = renderer.info.render.calls; return Object.assign({ loadMs: Math.round(loadMs), variants: variants.length, triPerVariant: variants.map((v) => `${v.sp}${v.vi}:${v.tri0}/${v.tri1}`) }, st); }
  const loadMs = performance.now() - tStart;
  return {
    setInstances, sceneTrees, update, stats, variants, atlasTexture: atlas.tex, impostorTexture: rt.texture, barkLoaded: atlas.barkLoaded, group,
    /* from (x, z) with radius R to (bx, bz) with radius r, k: 0 all trees stand, 1 free */ clearing(x, z, R, bx, bz, r, k) { freeA.value.set(x, z, R, 0); freeB.value.set(bx, bz, r, k); }, clearK(k) { freeB.value.w = k; return k; },
    setWind(a) { windU.value = a; }, setImpostorTint(c) { impTint.set(c); }, setShadows(on) { shadowsOn = !!on; for (const s of slots.lod0) if (s) { s.mesh.castShadow = shadowsOn; if (shadowsOn) s.mesh.customDepthMaterial = mkDepth(variants[slots.lod0.indexOf(s)].sp); } },
    setRanges(r0, r1) { cfg.r0 = r0; cfg.r1 = r1; dirty = true; }, setBudget(t) { cfg.budget = t; dirty = true; },
  };
}







